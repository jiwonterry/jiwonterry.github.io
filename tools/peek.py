#!/usr/bin/env python3
"""목업을 화면 없이 열어 선택자와 순서를 찾아보는 도구. 원본은 고치지 않습니다.

    python3 tools/peek.py "../Projects/폴더/목업.html" --size 1280x800 --out /tmp/x  '#주소'  'js:표현식'  'click:선택자'  'type:선택자=>글자'  'pick:선택자=>선택지'  'hover:선택자'  'wait:600'  'find:선택자'  'shot'  'shot:0.6'  'upload:그림.jpg'

순서대로 실행하고 js, find의 결과를 보여 줍니다. shot은 --out 폴더에 01.jpg, 02.jpg …로 저장합니다.
파일에는 원본 목업이나, 빌드한 사본(dist/flows/…/프로젝트--앱.html)을 줍니다. 사본은 flows.json의 css, replace까지 적용된 상태입니다.
선택자는 flows.json과 같습니다: css, css|글자, |글자, 끝에 @2. js 안에서 값을 받으려면 return을 씁니다.
"""
import json, sys, time
from pathlib import Path
from urllib.parse import quote
sys.path.insert(0, str(Path(__file__).parent))
from chrome import Chrome

args = sys.argv[1:]
opt = lambda k, d: args.pop(args.index(k) + 1) if k in args else d
size, out = opt("--size", "1280x800"), Path(opt("--out", "/tmp/peek"))
args = [a for a in args if a not in ("--size", "--out")]
w, h = map(int, size.split("x"))
f, acts = Path(args[0]).resolve(), args[1:]
hash_ = acts.pop(0) if acts and acts[0].startswith(("#", "?")) else ""
out.mkdir(parents=True, exist_ok=True)
agent = (Path(__file__).parent.parent / "assets" / "flow-agent.js").read_text(encoding="utf-8")
n = 0
with Chrome() as c:
    c.size(w, h)
    c.go("file://" + quote(str(f)) + hash_, 1.2)
    if not c.js('!!window.__flow'):  # 빌드한 사본에는 이미 들어 있다
        c.js(agent)
    for a in acts:
        k, _, v = a.partition(":")
        try:
            if k == "upload":  # upload:그림파일
                import base64
                c.js(f"__flow.doors.upload({{text:{json.dumps('data:image/jpeg;base64,' + base64.b64encode(Path(v).read_bytes()).decode())}}})")
                time.sleep(.6)
            elif k == "wait":
                time.sleep(int(v) / 1000)
            elif k == "js":
                print("js>", json.dumps(c.js(f"__flow.doors.js({{code:{json.dumps(v)}}})"), ensure_ascii=False)[:6000])
            elif k == "find":
                print("find>", v, c.js(f"(()=>{{const e=__flow.find({json.dumps(v)});if(!e)return '없음';const r=e.getBoundingClientRect();return e.outerHTML.slice(0,260)+' ['+[r.left,r.top,r.width,r.height].map(Math.round)+']'}})()"))
            elif k == "shot":
                n += 1
                c.shot(out / f"{n:02d}.jpg", {"x": 0, "y": 0, "width": w, "height": h, "scale": float(v or .6)})
                print("shot>", out / f"{n:02d}.jpg")
            else:
                sel, _, text = v.partition("=>")
                c.js(f"(async()=>{{await __flow.doors.measure({{at:{json.dumps(sel)}}});await __flow.doors.{k}({{at:{json.dumps(sel)},text:{json.dumps(text)},fast:1}})}})()")
                time.sleep(.45)
        except Exception as e:
            print("실패>", a, "->", str(e)[:300])
            break
    if n > 1:  # 찍은 화면을 한 장에 모은다
        from PIL import Image
        ims = [Image.open(out / f"{i:02d}.jpg") for i in range(1, n + 1)]
        cols = 2 if n > 2 else n
        W, H = max(i.width for i in ims), max(i.height for i in ims)
        sheet = Image.new("RGB", (W * cols, H * -(-n // cols)), "#888")
        for i, im in enumerate(ims):
            sheet.paste(im, (i % cols * W, i // cols * H))
        sheet.save(out / "all.jpg", quality=80)
    if c.logs:
        print("목업 오류>", *c.logs[:5], sep="\n  ")
