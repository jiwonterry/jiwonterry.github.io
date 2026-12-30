#!/usr/bin/env python3
"""플로우를 처음부터 끝까지 눌러 보고, 단계마다 찍은 화면을 한 장에 모읍니다. build.py를 먼저 실행하세요.

    python3 tools/check_flows.py shopcord-linesheet --out /tmp/x            모든 플로우를 PC 화면에서
    python3 tools/check_flows.py shopcord-linesheet --phone --out /tmp/x    휴대폰 화면에서
    python3 tools/check_flows.py shopcord-linesheet --poster                결정마다 쓸 그림과 불러오는 동안 보일 첫 화면도 새로 저장
    python3 tools/check_flows.py shopcord-linesheet relink                  고른 플로우만

build.py --out 다른폴더로 만들었다면 --dist 다른폴더를 붙입니다. 세 묶음으로 나눠 동시에 돌립니다. 실패가 있으면 1로 끝납니다.
"""
import os, re, subprocess, sys, time
from pathlib import Path
from urllib.parse import quote
from PIL import Image
sys.path.insert(0, str(Path(__file__).parent))
from chrome import Chrome

args = sys.argv[1:]
phone = "--phone" in args
poster = "--poster" in args  # content/…/images/에 저장: flow-이름.jpg(결정을 대표하는 작은 그림), start-이름.jpg(불러오는 동안 보이는 첫 화면)
out = Path(args.pop(args.index("--out") + 1) if "--out" in args else "/tmp/flows")
dist = Path(args.pop(args.index("--dist") + 1)).resolve() if "--dist" in args else Path(__file__).resolve().parent.parent / "dist"
args = [a for a in args if not a.startswith("--")]
slug, only = args[0], args[1:]
page = dist / "projects" / f"{slug}.html"
out.mkdir(parents=True, exist_ok=True)
if "--worker" not in sys.argv:  # 세 묶음으로 나눠 동시에 돌린다
    ids = [x for x in re.findall(r'id="flow-([\w-]+)"', page.read_text(encoding="utf-8")) if not only or x in only]
    jobs = [subprocess.Popen([sys.executable, __file__, slug, *ids[k::3], "--out", str(out), "--dist", str(dist), "--worker", *(["--phone"] if phone else []), *(["--poster"] if poster else [])],
                             env={**os.environ, "FLOW_PROFILE": f"{slug}{'-m' if phone else ''}-{k}"}) for k in range(min(3, len(ids)))]
    codes = [j.wait() for j in jobs]
    print(f"{slug}{' 휴대폰' if phone else ''}: 플로우 {len(ids)}개,", "모두 끝까지 눌림" if not any(codes) else "실패 있음")
    sys.exit(any(codes))
W, H = (390, 800) if phone else (1440, 1000)
bad = 0
with Chrome() as c:
    c.size(W, H, 1, phone)
    c.go("file://" + quote(str(page)) + "?flow-test", .8)
    ids = c.js("Flows.map(f=>f.data.id)")
    for i, fid in enumerate(ids):
        if only and fid not in only:
            continue
        shots, err, t = [], None, time.time()
        c.js(f"window.F=Flows[{i}];F.root.scrollIntoView({{block:'start'}});scrollBy(0,-{60 if phone else 80});null")
        c.js("F.fast=true;F.open().then(()=>null)")
        total = c.js("F.steps.length")
        for n in range(total):
            time.sleep(.3)
            err = c.js("F.error||null")
            if err:
                break
            at = c.js("F.n")
            r = c.js("(()=>{const r=F.root.getBoundingClientRect();return{x:Math.max(0,r.x),y:Math.max(0,r.y),width:r.width,height:Math.min(r.height,innerHeight-Math.max(0,r.y))}})()")
            f = out / f"_{slug}-{os.getpid()}.jpg"
            c.shot(f)
            im = Image.open(f).crop((int(r["x"]), int(r["y"]), int(r["x"] + r["width"]), int(r["y"] + r["height"])))
            shots.append(im if phone else im.resize((int(im.width * .62), int(im.height * .62)), Image.LANCZOS))
            pick = c.js("F.data.poster ?? null") if poster else None
            for kind in [k for k, step in (("start", 0), ("flow", total - 1 if pick is None else pick)) if poster and n == step]:
                c.js("F.spot.style.visibility='hidden';null")
                r = c.js("(()=>{const r=F.stage.getBoundingClientRect();return[r.left,r.top,r.right,r.bottom]})()")
                c.shot(f, quality=95)
                img = Image.open(f).crop(tuple(int(x) for x in r))
                img.save(Path(__file__).resolve().parent.parent / "content" / slug / "images" / f"{kind}-{fid}.jpg", quality=84)
                c.js("F.spot.style.visibility='';null")
            if at != n:
                err = f"{n + 1}단계로 넘어가지 않음"
                break
            if n < total - 1:
                c.js("F.forward().then(()=>null)")
        bad += bool(err)
        print(("실패 " if err else "좋음 ") + f"{fid}: {len(shots)}/{total}단계, {time.time() - t:.0f}초" + (f" - {err}" if err else ""))
        if shots:
            cols = 4 if phone else 2 if len(shots) < 5 else 3
            w, h = max(s.width for s in shots), max(s.height for s in shots)
            sheet = Image.new("RGB", ((w + 8) * cols, (h + 8) * -(-len(shots) // cols)), "#555")
            for k, s in enumerate(shots):
                sheet.paste(s, (k % cols * (w + 8), k // cols * (h + 8)))
            sheet.save(out / f"{fid}{'-phone' if phone else ''}.jpg", quality=78)
        c.js("F.unload();null")
    if c.logs:
        print("화면 오류:", *dict.fromkeys(c.logs), sep="\n  ")
sys.exit(bool(bad))
