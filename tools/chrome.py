"""설치 없이 이 Mac의 Chrome을 화면 없이 띄워 확인하는 도구. 연 Chrome은 끝날 때 스스로 닫습니다."""
import base64, json, os, select, subprocess, tempfile, time

APP = "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"


class Chrome:
    def __enter__(self):
        self.dir = os.path.join(tempfile.gettempdir(), "flow-chrome-" + os.environ.get("FLOW_PROFILE", "main"))  # 다시 쓰는 임시 프로필
        r3, self.out = os.pipe()
        self.inp, w4 = os.pipe()

        def fds():
            a, b = os.dup(r3), os.dup(w4)
            os.dup2(a, 3), os.dup2(b, 4)
        self.p = subprocess.Popen([APP, "--headless=new", "--remote-debugging-pipe", "--no-first-run", "--no-default-browser-check", "--disable-extensions",
                                   "--allow-file-access-from-files", "--disable-sync", "--mute-audio", "--hide-scrollbars", f"--user-data-dir={self.dir}", "about:blank"],
                                  preexec_fn=fds, close_fds=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        os.close(r3), os.close(w4)
        self.buf, self.n, self.events, self.logs = b"", 0, [], []
        t = self.cmd("Target.createTarget", url="about:blank", session=None)["targetId"]
        self.sid = self.cmd("Target.attachToTarget", targetId=t, flatten=True, session=None)["sessionId"]
        for d in ("Page", "Runtime"):
            self.cmd(d + ".enable")
        return self

    def __exit__(self, *_):
        try:
            self.cmd("Browser.close", session=None, timeout=5)
        except Exception:
            self.p.terminate()
        try:
            self.p.wait(10)
        except Exception:
            self.p.kill()

    def _read(self, wait):
        while b"\0" not in self.buf:
            if not select.select([self.inp], [], [], wait)[0]:
                return None
            b = os.read(self.inp, 1 << 20)
            if not b:
                raise RuntimeError("Chrome이 닫혔습니다")
            self.buf += b
        m, self.buf = self.buf.split(b"\0", 1)
        m = json.loads(m)
        if m.get("method") == "Runtime.exceptionThrown":
            d = m["params"]["exceptionDetails"]
            self.logs.append((d.get("exception") or {}).get("description", d.get("text", ""))[:300])
        return m

    def cmd(self, method, session=1, timeout=60, **params):
        self.n += 1
        msg = {"id": self.n, "method": method, "params": params}
        if session:
            msg["sessionId"] = self.sid
        os.write(self.out, json.dumps(msg).encode() + b"\0")
        end = time.time() + timeout
        while time.time() < end:
            m = self._read(end - time.time())
            if m is None:
                break
            if m.get("id") == self.n:
                if "error" in m:
                    raise RuntimeError(m["error"]["message"])
                return m["result"]
            self.events.append(m.get("method"))
        raise TimeoutError(method)

    def size(self, w, h, scale=1, mobile=False):
        self.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=scale, mobile=mobile)

    def go(self, url, wait=1.0):
        self.events = []
        self.cmd("Page.navigate", url=url)
        end = time.time() + 40
        while "Page.loadEventFired" not in self.events and time.time() < end:
            m = self._read(1)
            if m:
                self.events.append(m.get("method"))
        time.sleep(wait)

    def js(self, code, timeout=120):
        r = self.cmd("Runtime.evaluate", expression=code, awaitPromise=True, returnByValue=True, timeout=timeout)
        if "exceptionDetails" in r:
            d = r["exceptionDetails"]
            raise RuntimeError((d.get("exception") or {}).get("description", d["text"]))
        return r["result"].get("value")

    def shot(self, path, clip=None, quality=80):
        kw = {"clip": {**clip, "scale": clip.get("scale", 1)}, "captureBeyondViewport": False} if clip else {}
        d = self.cmd("Page.captureScreenshot", format="jpeg", quality=quality, **kw)["data"]
        with open(path, "wb") as f:
            f.write(base64.b64decode(d))
