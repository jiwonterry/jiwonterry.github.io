#!/usr/bin/env python3
"""UX Project Documentation 생성기. 추가 설치 없이 Python 3.9 이상에서 실행됩니다.

    python3 build.py

content/<프로젝트>/index.md 를 읽어 dist/ 에 정적 사이트를 만듭니다. 작성법은 README.md 참고.
"""
import base64, html
import math
import json
import re
import shutil
import sys
from pathlib import Path
from urllib.parse import quote

ROOT = Path(__file__).resolve().parent
CONTENT, DIST = ROOT / "content", ROOT / "dist"
SOURCE_ROOT = ROOT.parent  # source: 링크의 기준 폴더

SITE = "Terry Park"
# 제목 -> 앵커 id. 완료된 프로젝트에 이 챕터가 없으면 빌드할 때 알려 줍니다.
CHAPTERS = {
    "Overview": "overview", "Background": "background", "Constraints": "constraints",
    "Process": "process", "Design decisions": "decisions", "Other decisions": "more-decisions", "Key outputs": "outcomes",
    "What we learned": "learnings",
}
# 프로젝트가 속한 서비스. Background 맨 앞에 소개 한 줄과 작은 링크로 나온다
SERVICES = {
    "FashionGo": ("FashionGo is an online wholesale marketplace for fashion. Retailers, called buyers here, order from brands, called vendors.", "https://www.fashiongo.net"),
    "Shopcord": ("Shopcord is where brands, called vendors here, send linesheets to their own buyers and manage the orders that come in.", ""),  # 첫 화면이 로그인이라 링크를 두지 않는다
}
STATUS = {"published": "Documented", "draft": "In progress", "planned": "Coming soon"}
D_STATUS = {"kept": "Kept", "revised": "Revised", "open": "In review"}
D_PARTS = ["Situation", "Decision", "Why"]
HELPS = ["Automatic", "Suggestions", "Ask less", "Next step", "Tell early", "Avoid mistakes"]  # 유저를 돕는 방식
TOPICS = ["Shipping", "Payment", "Coupons", "Matching", "Importing", "Status", "Errors", "Layout", "Edit or undo", "Page editor", "Setup", "AI"]  # 무엇에 관한 결정인지. 의사결정 페이지에서 앞에 나온다. 새 이름은 여기에 추가한 뒤에 쓴다
warnings, todos = [], []
made = set()
esc = lambda s: html.escape(str(s), quote=True)


def put(dst, src=None, text=None):
    """dist에 파일 하나를 쓰고 기록합니다. src가 있으면 복사, text가 있으면 저장."""
    dst.parent.mkdir(parents=True, exist_ok=True)
    made.add(dst)
    if text is not None:
        dst.write_text(text, encoding="utf-8")
    elif not dst.exists() or dst.stat().st_mtime < src.stat().st_mtime or dst.stat().st_size != src.stat().st_size:
        shutil.copy2(src, dst)


def image_size(f):
    """로딩 중 화면이 밀리지 않도록 jpg, png의 크기를 읽습니다. 모르는 형식이면 빈 값."""
    b = f.read_bytes()
    w = h = 0
    if b[:8] == b"\x89PNG\r\n\x1a\n":
        w, h = int.from_bytes(b[16:20], "big"), int.from_bytes(b[20:24], "big")
    elif b[:2] == b"\xff\xd8":
        i = 2
        while i + 9 < len(b) and b[i] == 0xFF:
            if 0xC0 <= b[i + 1] <= 0xCF and b[i + 1] not in (0xC4, 0xC8, 0xCC):
                h, w = int.from_bytes(b[i + 5:i + 7], "big"), int.from_bytes(b[i + 7:i + 9], "big")
                break
            i += 2 + int.from_bytes(b[i + 2:i + 4], "big")
    return f' width="{w}" height="{h}"' if w else ""


# 목업 원본의 스크립트 오류. 원본은 두고 사본에서만 고친다
MEND = [
    ("document.getElementById('demo-toggle').addEventListener(", "document.getElementById('demo-toggle')?.addEventListener("),  # 없는 버튼을 찾다가 멈춰 뒤의 코드가 실행되지 않음
    ("f.srcdoc=REAL_HTML[k]", "f.srcdoc=(window.REAL_HTML||{})[k]||''"),  # 실제 화면 데이터를 싣지 않는 페이지에서 멈춤
    ("f.srcdoc=REAL_HTML.list", "f.srcdoc=(window.REAL_HTML||{}).list||''"),
    ("f.srcdoc=REAL_HTML.sm", "f.srcdoc=(window.REAL_HTML||{}).sm||''"),
]


def tidy(text):
    """목업 사본의 스크립트 오류를 고치고, 화면에서 TBD 표시를 뺀다. 상태 이름("...-(TBD)")은 코드가 쓰므로 둔다."""
    text = text.replace(" (TBD)", "")
    for old, new in MEND:
        text = text.replace(old, new)
    if 'class="tbd"' in text and "</head>" in text:
        text = text.replace("</head>", "<style>.tbd{display:none!important}</style></head>", 1)
    return text


HANGUL, PIECE = re.compile("[\uac00-\ud7a3\u3131-\u318e]"), re.compile(r"""([<>'"`{}$\\|])""")
_words = {}


def words():
    """content/mockup-words.tsv. 목업 원본의 한국어를 사이트에서 영어로 보이게 하는 말과 파일 이름."""
    f = CONTENT / "mockup-words.tsv"
    if not _words and f.is_file():
        _words.update(ln.split("\t") for ln in f.read_text(encoding="utf-8").splitlines() if ln.count("\t") == 1 and not ln.startswith("# "))
    return _words


def english(text, name):
    """목업 사본에 보이는 한국어를 영어로 바꾼다. 원본과 주석은 그대로 두고, 빠진 말은 점검에 알린다."""
    if not HANGUL.search(text):
        return text
    lines, left = text.split("\n"), []
    for i, ln in enumerate(lines):
        if HANGUL.search(ln):
            ps = PIECE.split(ln)
            for k, p in enumerate(ps):
                if HANGUL.search(p) and p.strip() in words():
                    ps[k] = p.replace(p.strip(), words()[p.strip()])
            lines[i] = "".join(ps)
    text = "\n".join(lines)
    seen = re.sub(r"<!--.*?-->|/\*.*?\*/", "\n", text, flags=re.S)
    left = [ln for ln in seen.split("\n") if HANGUL.search(ln) and HANGUL.search(re.sub(r"(^|[\s;{}),])//.*$", "", ln))]
    if left:
        warnings.append(f"{name}: 영어로 바뀌지 않은 한국어 {len(left)}줄 (content/mockup-words.tsv에 추가) - {re.sub('.*?(.{0,20}[가-힣].{0,40}).*', chr(92) + '1', left[0].strip())[:70]}")
    return text


def put_copy(dst, src):
    """목업을 복사한다. TBD 표시나 한국어가 보이는 파일만 고쳐서 넣는다. 가이드 문서는 원본 그대로 둔다."""
    if src.suffix in (".html", ".js") and "guide" not in src.name:
        text = src.read_text(encoding="utf-8", errors="surrogateescape")
        new = english(tidy(text), src.name)
        if new != text:
            dst.parent.mkdir(parents=True, exist_ok=True)
            made.add(dst)
            dst.write_text(new, encoding="utf-8", errors="surrogateescape")
            return
    put(dst, src)


def put_folder(src, dst, skip=(), flow=False):
    for f in src.rglob("*"):
        # 쉐어용: 플로우가 쓰지 않는 목업 첫 화면과 개발용 폴더는 넣지 않는다
        if flow and ((f.parent == src and f.suffix == ".html") or f.relative_to(src).parts[0] == "dev"):
            continue
        hidden = any(x.startswith(".") for x in f.relative_to(src).parts)
        if f.is_file() and not hidden and f.suffix not in skip:
            put_copy(dst / f.relative_to(src), f)


# ---------- 읽기 ----------
def fields(lines):
    out = {}
    for ln in lines:
        if ":" in ln:
            k, v = ln.split(":", 1)
            out[k.strip()] = v.strip()
    return out


def split_list(v):
    return [x.strip() for x in (v or "").split(",") if x.strip()]


class Project:
    def __init__(self, folder):
        self.dir, self.slug = folder, folder.name
        text = (folder / "index.md").read_text(encoding="utf-8")
        m = re.match(r"---\n(.*?)\n---\n?(.*)", text, re.S)
        if not m:
            sys.exit(f"[오류] {self.slug}/index.md 맨 위에 --- 로 감싼 정보가 없습니다.")
        # 쉐어용: 출처([^1])는 원고에만 남기고 사이트에는 넣지 않는다
        self.meta, self.body = fields(m[1].splitlines()), re.sub(r"\[\^\d+\]", "", re.sub(r"^\[\^\d+\]:.*\n?", "", m[2], flags=re.M))
        # [? ]는 본문에서 빼고, 페이지 맨 뒤의 주석으로 모은다
        self.later, chapter = [], ""
        for ln in m[1].splitlines() + m[2].splitlines():
            if ln.startswith("## "):
                chapter = ln[3:].strip()
            self.later += [(chapter or "Role", x) for x in re.findall(r"\[\?\s*(.+?)\]", ln)]
        self.meta = {k: re.sub(r"\s*\[\?.+?\]", "", v) for k, v in self.meta.items()}
        self.body = re.sub(r"[ \t]*\[\?.+?\]", "", self.body)
        todos.extend(f"{self.meta.get('title', self.slug)}: {x}" for _, x in self.later)
        for k in ("title", "product", "status", "summary", "color"):
            if not self.meta.get(k):
                sys.exit(f"[오류] {self.slug}: '{k}' 값이 필요합니다.")
        if self.meta["status"] not in STATUS:
            sys.exit(f"[오류] {self.slug}: status는 {', '.join(STATUS)} 중 하나여야 합니다.")
        if not re.fullmatch(r"#[0-9a-fA-F]{6}", self.meta["color"]):
            sys.exit(f"[오류] {self.slug}: color는 #RRGGBB 형식이어야 합니다.")
        self.decisions, self.notes, self.briefs = [], [], []
        f = folder / "flows.json"  # 눌러 보는 플로우
        try:
            self.flows = json.loads(f.read_text(encoding="utf-8")) if f.is_file() else {"apps": {}, "flows": {}}
        except ValueError as e:
            sys.exit(f"[오류] {self.slug}/flows.json: {e}")

    @property
    def live(self):
        return self.meta["status"] != "planned"

    def __getattr__(self, k):
        if k.startswith("__") or k == "meta":
            raise AttributeError(k)
        return self.meta.get(k, "")


# ---------- 마크다운 (필요한 문법만) ----------
class Renderer:
    copied = set()

    def __init__(self, p):
        self.p, self.chapter, self.spot = p, "", 0

    def at(self):
        """검색에서 바로 찾아갈 자리. passages()가 같은 순서로 센다."""
        self.spot += 1
        return f' id="{self.chapter}-{self.spot}"' if self.chapter else ""

    def href(self, u):
        if u.startswith("source:"):
            rel = u[7:]
            src = (SOURCE_ROOT / rel).resolve()
            if SOURCE_ROOT.resolve() not in src.parents or not src.is_file():
                warnings.append(f"{self.p.slug}: 원본 파일을 찾을 수 없음 - {rel}")
                return "#"
            name = words().get(src.name, src.name)
            put_copy(DIST / "files" / self.p.slug / name, src)
            return "../files/" + quote(f"{self.p.slug}/{name}")
        if u.startswith("bundle:"):  # 여러 파일로 된 목업: 폴더째 복사하고 그 안의 파일을 엶
            rel, _, entry = u[7:].partition("::")
            src = (SOURCE_ROOT / rel).resolve()
            if SOURCE_ROOT.resolve() not in src.parents or not (src / entry).is_file():
                warnings.append(f"{self.p.slug}: 원본 폴더나 파일을 찾을 수 없음 - {rel}::{entry}")
                return "#"
            put_folder(src, DIST / "files" / self.p.slug / src.name, skip=(".py", ".md", ".command", ".sh"))
            return "../files/" + quote(f"{self.p.slug}/{src.name}/{entry}")
        if u.startswith("project:"):  # 다른 케이스 스터디
            f = CONTENT / u[8:] / "index.md"
            if not f.is_file() or re.search(r"^status: planned", f.read_text(encoding="utf-8"), re.M):
                warnings.append(f"{self.p.slug}: 연결할 케이스 스터디가 없음 - {u[8:]}")
                return "#"
            return f"{u[8:]}.html"
        if re.match(r"(https?://|#|mailto:)", u):
            return u
        warnings.append(f"{self.p.slug}: 지원하지 않는 링크 - {u}")
        return "#"

    def inline(self, s):
        s = esc(s)
        s = re.sub(r"`([^`]+)`", r"<code>\1</code>", s)
        s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)

        s = re.sub(r"\[\^(\d+)\]", r'<a class="ref" href="#note-\1" aria-label="Source \1">[\1]</a>', s)

        def link(m):
            u = self.href(html.unescape(m[2]))
            ext = "" if u.startswith("#") or m[2].startswith("project:") else ' target="_blank" rel="noopener"'
            return f'<a href="{esc(u)}"{ext}>{m[1]}</a>'
        return re.sub(r"\[([^\]]+)\]\(((?:[^()]|\([^()]*\))+)\)", link, s)

    def image(self, name, alt):
        if not (self.p.dir / "images" / name).is_file():
            warnings.append(f"{self.p.slug}: 이미지가 없음 - images/{name}")
            return ""
        if not alt:
            warnings.append(f"{self.p.slug}: 이미지 설명이 비어 있음 - {name}")
        return (f'<figure class="shot"><a href="../media/{self.p.slug}/{quote(name)}" target="_blank" '
                f'aria-label="View larger: {esc(alt)}"><img src="../media/{self.p.slug}/{quote(name)}" '
                f'alt="{esc(alt)}"{image_size(self.p.dir / "images" / name)} loading="lazy"></a><figcaption>{self.inline(alt)}</figcaption></figure>')

    def blocks(self, text):
        out, lines, i = [], text.strip("\n").splitlines(), 0
        special = re.compile(r"(:::|### |- |\d+\. |\||!\[|\[\^\d+\]:)")
        while i < len(lines):
            ln = lines[i]
            if not ln.strip():
                i += 1
            elif ln.startswith(":::"):
                kind, j = ln[3:].strip(), i + 1
                while j < len(lines) and lines[j].strip() != ":::":
                    j += 1
                if j == len(lines):
                    sys.exit(f"[오류] {self.p.slug}: '::: {kind}' 블록을 닫는 ::: 이 없습니다.")
                fn = getattr(self, "b_" + kind, None)
                if not fn:
                    sys.exit(f"[오류] {self.p.slug}: 알 수 없는 블록 '{kind}'")
                out.append(fn(lines[i + 1:j]))
                i = j + 1
            elif ln.startswith("### "):
                out.append(f"<h3>{self.inline(ln[4:])}</h3>")
                i += 1
            elif (m := re.match(r"\[\^(\d+)\]:\s*(.+)", ln)):
                self.p.notes.append((m[1], self.inline(m[2])))
                i += 1
            elif (m := re.match(r"!\[(.*?)\]\((.+?)\)\s*$", ln)):
                out.append(self.image(m[2], m[1]))
                i += 1
            elif re.match(r"- |\d+\. ", ln):
                tag = "ul" if ln.startswith("- ") else "ol"
                items = []
                while i < len(lines) and re.match(r"- |\d+\. ", lines[i]):
                    items.append("<li>" + self.inline(re.sub(r"^(- |\d+\. )", "", lines[i])) + "</li>")
                    i += 1
                out.append(f"<{tag}>{''.join(items)}</{tag}>")
            elif ln.startswith("|"):
                rows = []
                while i < len(lines) and lines[i].startswith("|"):
                    rows.append([c.strip() for c in lines[i].strip().strip("|").split("|")])
                    i += 1
                body = [r for r in rows[1:] if not all(re.fullmatch(r":?-+:?", c) for c in r)]
                th = "".join(f'<th scope="col">{self.inline(c)}</th>' for c in rows[0])
                tb = "".join("<tr>" + "".join(f"<td>{self.inline(c)}</td>" for c in r) + "</tr>" for r in body)
                out.append(f'<div class="table"><table><thead><tr>{th}</tr></thead><tbody>{tb}</tbody></table></div>')
            else:
                para = []
                while i < len(lines) and lines[i].strip() and not (para and special.match(lines[i])):
                    para.append(lines[i].strip())
                    i += 1
                out.append(f"<p>{self.inline(' '.join(para))}</p>")
        return "\n".join(out)

    # ::: timeline   시점 | 제목 | 설명
    def b_timeline(self, lines):
        out = []
        for ln in lines:
            if ln.strip():
                c = [x.strip() for x in ln.split("|", 2)] + ["", ""]
                out.append(f'<li{self.at()}><span class="when">{self.inline(c[0])}</span><div><h3>{self.inline(c[1])}</h3>'
                           f"<p>{self.inline(c[2])}</p></div></li>")
        return f'<ol class="timeline">{"".join(out)}</ol>'

    # ::: cards   제목 | 설명
    def b_cards(self, lines):
        rows = [ln.split("|", 1) for ln in lines if "|" in ln]
        return '<div class="cards">' + "".join(
            f"<div{self.at()}><h3>{self.inline(a.strip())}</h3><p>{self.inline(b.strip())}</p></div>" for a, b in rows) + "</div>"

    # ::: gallery   파일 | 설명
    def b_gallery(self, lines):
        rows = [ln.split("|", 1) for ln in lines if "|" in ln]
        return '<div class="gallery">' + "".join(self.image(a.strip(), b.strip()) for a, b in rows) + "</div>"

    # ::: decision
    def b_decision(self, lines):
        k = next((n for n, ln in enumerate(lines) if ln.startswith("### ")), len(lines))
        f = fields(lines[:k])
        for need in ("id", "title", "status"):
            if not f.get(need):
                sys.exit(f"[오류] {self.p.slug}: decision 블록에 '{need}' 값이 필요합니다.")
        if f["status"] not in D_STATUS:
            sys.exit(f"[오류] {self.p.slug}/{f['id']}: status는 {', '.join(D_STATUS)} 중 하나여야 합니다.")
        shot = f"flow-{f.get('flow')}.jpg"
        if f.get("flow") and (self.p.dir / "images" / shot).is_file():
            f["image"], f["alt"] = shot, f.get("alt") or f["title"]
        parts, cur = {}, None
        for ln in lines[k:]:
            if ln.startswith("### "):
                cur = ln[4:].strip()
                parts[cur] = []
            else:
                parts[cur].append(ln)
        for d in D_PARTS:
            if d not in parts:
                warnings.append(f"{self.p.slug}/{f['id']}: '{d}' 항목이 없음")
        n = len(self.p.decisions) + 1
        d = {"n": n, "id": f["id"], "title": f["title"], "status": f["status"],
             "tags": split_list(f.get("tags")), "image": f.get("image", ""), "choice": " ".join(parts.get("Decision", [])).strip(),
             "alt": f.get("alt", ""), "parts": parts, "lead": f.get("lead", ""), "flow": f.get("flow", "")}
        if d["id"] in {x["id"] for x in self.p.decisions}:
            sys.exit(f"[오류] {self.p.slug}: decision id '{d['id']}'가 중복됩니다.")
        self.p.decisions.append(d)
        self.check_tags(d["id"], d["tags"])
        secs = []
        for name, body in parts.items():
            inner = self.trail(body) if name == "Options considered" else self.blocks("\n".join(body))
            cls = {"Decision": " choice", "Options considered": " options"}.get(name, "")
            secs.append(f'<section class="part{cls}"><h4>{esc(name)}</h4><div>{inner}</div></section>')
        # 플로우가 있으면 캡처 대신 플로우를 보여 준다. image는 첫 화면의 작은 그림에만 쓴다
        img = self.flow(f["flow"], f["title"]) if f.get("flow") else self.image(f["image"], f.get("alt", "")) if f.get("image") else ""
        if f.get("lead"):
            img = f'<p class="lead">{self.inline(f["lead"])}</p>' + img
        tags = "".join(f"<li>{esc(t)}</li>" for t in d["tags"])
        return (f'<article class="decision" id="{esc(d["id"])}"><header><p class="num">{n:02d}</p>'
                f'<h3>{esc(d["title"])}</h3>'
                + ("" if d["status"] != "open" else f'<p class="meta"><span>{D_STATUS[d["status"]]}</span></p>') +
                f'<ul class="tags">{tags}</ul></header>{img}<div class="parts">{"".join(secs)}</div></article>')

    # 눌러 보는 플로우. 목업을 통째로 복사하고, 사본에만 도우미(flow-agent.js)를 넣는다
    def app(self, name):
        app = self.p.flows["apps"][name]
        src = (SOURCE_ROOT / app["src"]).resolve()
        if SOURCE_ROOT.resolve() not in src.parents or not src.is_file():
            warnings.append(f"{self.p.slug}: 플로우의 목업을 찾을 수 없음 - {app['src']}")
            return None
        base = (SOURCE_ROOT / app["folder"]).resolve() if app.get("folder") else None  # 여러 파일로 된 목업
        key = re.sub(r"[^A-Za-z0-9]+", "-", base.relative_to(SOURCE_ROOT.resolve()).as_posix() if base else self.p.slug).strip("-").lower()
        home = DIST / "flows" / key
        if base and key not in Renderer.copied:
            put_folder(base, home, skip=(".py", ".md", ".command", ".sh", ".pdf"), flow=True)
            Renderer.copied.add(key)
        rel = src.relative_to(base).as_posix() if base else src.name
        out = home / (Path(rel).parent / f"{self.p.slug}--{name}.html")
        if out not in made:
            # 실제 마우스 클릭만 받는 목업도, 도우미가 누를 때는 받게 한다
            text = re.sub(r"\b(\w+)\.isTrusted\b", r"(\1.isTrusted||window.__flowPress)", tidy(src.read_text(encoding="utf-8")))
            for a, b in app.get("replace", []):  # 사본에서만 바꿀 글자
                if a not in text:
                    warnings.append(f"{self.p.slug}: 목업에서 바꿀 글자를 찾지 못함 - {a[:60]}")
                text = text.replace(a, b)
            text = english(text, src.name)
            head = "".join(f"<script>{x}</script>" for x in [(ROOT / "assets" / "flow-head.js").read_text(encoding="utf-8"), (ROOT / "assets" / "flow-rush.js").read_text(encoding="utf-8").replace("RUSH", str(app.get("rush"))) if app.get("rush") else "", english(app.get("pre", ""), src.name)] if x) + (f'<style>{app["css"]}</style>' if app.get("css") else "")
            text = re.sub(r"<head[^>]*>", lambda m: m[0] + head, text, count=1)
            agent = (ROOT / "assets" / "flow-agent.js").read_text(encoding="utf-8")
            tail = (f'<style>{app["css"]}</style>' if app.get("css") else "") + f"<script>{agent}</script>"
            cut = text.rfind("</body>")
            put(out, text=text[:cut] + tail + text[cut:] if cut >= 0 else text + tail)
        return out

    def flow(self, fid, title):
        spec = self.p.flows["flows"].get(fid)
        if not spec:
            warnings.append(f"{self.p.slug}: flows.json에 플로우가 없음 - {fid}")
            return ""
        app, out = self.p.flows["apps"][spec["app"]], self.app(spec["app"])
        if not out:
            return ""
        steps = [{**s, "say": self.inline(s["say"])} for s in spec["steps"]]
        for s in steps:
            if s.get("upload"):  # images 폴더의 그림을 올리는 단계
                raw = (CONTENT / self.p.slug / "images" / s["upload"]).read_bytes()
                s["name"], s["upload"] = Path(s["upload"]).name, "data:image/jpeg;base64," + base64.b64encode(raw).decode()
        data = {"id": fid, "title": title, "size": spec.get("size") or app["size"], "hash": spec.get("hash", ""),
                "setup": app.get("setup", []) + spec.get("setup", []), "steps": steps}
        for k in ("phone", "rush", "poster"):
            if k in spec or k in app:
                data[k] = spec.get(k, app.get(k))
        if (self.p.dir / "images" / f"start-{fid}.jpg").is_file():  # 불러오는 동안 보일 첫 화면
            data["cover"] = f"../media/{self.p.slug}/start-{fid}.jpg"
        data = json.dumps(data, ensure_ascii=False).replace("</", "<" + chr(92) + "/")
        lis = "".join(f"<li>{s['say']}</li>" for s in steps)
        return (f'<div class="flow" id="flow-{esc(fid)}" data-src="../{quote(out.relative_to(DIST).as_posix())}" role="group" aria-label="Interactive flow: {esc(title)}">'
                f'<script type="application/json">{data}</script><noscript><ol>{lis}</ol></noscript></div>')

    def check_tags(self, did, tags):
        if not tags or tags[0] not in HELPS or not any(t in TOPICS for t in tags) or any(t not in HELPS + TOPICS for t in tags):
            warnings.append(f"{self.p.slug}/{did}: tags는 유저를 돕는 방식, 주제 순서로 README에 있는 이름만 적습니다 - {', '.join(tags) or '없음'}")

    # ::: brief   id | 제목 | 태그 | 결정 | 이유 | 상태(선택)      짧은 목록으로 둘 결정
    # 예전 형식(id | 제목 | 설명 | 상태)도 읽지만, 태그와 이유가 없어 검색에서 덜 찾아진다
    def b_brief(self, lines):
        out = []
        for ln in lines:
            if not ln.strip():
                continue
            c = [x.strip() for x in ln.split("|")]
            c = c + [""] if len(c) == 5 else [c[0], c[1], "", c[2], "", *c[3:], ""][:6] if len(c) in (3, 4) else c
            if len(c) != 6 or c[0] in {x["id"] for x in self.p.decisions + self.p.briefs} or (c[5] and c[5] not in D_STATUS):
                sys.exit(f"[오류] {self.p.slug}: brief 줄의 형식이나 id를 확인하세요 - {ln}")
            self.p.briefs.append({"n": 0, "id": c[0], "title": c[1], "status": c[5] or "kept", "tags": split_list(c[2]), "image": "", "choice": f"{c[3]} {c[4]}".strip(), "alt": "",
                                  "parts": {"Decision": [c[3]], **({"Why": [c[4]]} if c[4] else {})}})
            self.check_tags(c[0], split_list(c[2]))
            st = f'<span class="st">{D_STATUS[c[5]]}</span>' if c[5] == "open" else ""
            out.append(f'<li id="{esc(c[0])}"><h3>{esc(c[1])}{st}</h3><p>{self.inline(f"{c[3]} {c[4]}".strip())}</p></li>')
        return f'<ul class="brief">{"".join(out)}</ul>'

    # - [ ] 시점 | 대안 | 왜 접었나      - [x] 시점 | 최종안 | 왜 골랐나
    def trail(self, lines):
        out = []
        for ln in lines:
            m = re.match(r"- \[( |x)\] (.+)", ln)
            if not m:
                if ln.strip():
                    out.append(f"<li>{self.inline(ln.lstrip('- '))}</li>")
                continue
            c = [x.strip() for x in m[2].split("|")] + ["", ""]
            on = m[1] == "x"
            out.append(f'<li class="{"on" if on else "off"}"><span class="when">{self.inline(c[0])}</span>'
                       f'<div><strong>{self.inline(c[1])}</strong><em>{"Chosen" if on else "Dropped"}</em>'
                       f"<p>{self.inline(c[2])}</p></div></li>")
        return f'<ol class="trail">{"".join(out)}</ol>'


# ---------- 페이지 ----------
# 케이스 스터디의 밝은 색. 이름: (바탕의 밝기, 채도, 색조), 짝꿍 색조, 제목(밝기, 채도, 색조), 글자 색조
# 노랑, 연두, 살구는 같은 색조의 진한 글자가 탁해 보여서 제목과 글자를 짝꿍 색 쪽으로 옮겼다
TONES = {
    "라벤더": ((0.92, 0.05, 300), 88, (0.45, 0.17, 298), 300),
    "딸기우유": ((0.925, 0.048, 0), 135, (0.48, 0.17, 4), 0),
    "버터": ((0.95, 0.075, 95), 28, (0.5, 0.16, 30), 35),
    "민트": ((0.925, 0.058, 158), 55, (0.43, 0.1, 160), 158),
    "하늘": ((0.925, 0.045, 212), 15, (0.45, 0.09, 220), 212),
    "살구": ((0.925, 0.055, 58), 255, (0.44, 0.15, 262), 265),
    "연파랑": ((0.92, 0.045, 262), 75, (0.44, 0.16, 264), 262),
    "연두": ((0.94, 0.055, 128), 310, (0.44, 0.15, 305), 300),
}


def oklch(L, C, h):
    """#RRGGBB로 바꾼다. 화면이 낼 수 없는 색이면 채도를 조금씩 낮춘다."""
    while True:
        a, b = C * math.cos(math.radians(h)), C * math.sin(math.radians(h))
        l, m, s = (L + .3963377774 * a + .2158037573 * b) ** 3, (L - .1055613458 * a - .0638541728 * b) ** 3, (L - .0894841775 * a - 1.291485548 * b) ** 3
        rgb = (4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s,
               -.0041960863 * l - .7034186147 * m + 1.707614701 * s)
        if C <= 0 or all(-.001 <= c <= 1.001 for c in rgb):
            lin = [min(1, max(0, c)) for c in rgb]
            return "#" + "".join(f"{round(255 * (12.92 * c if c <= .0031308 else 1.055 * c ** (1 / 2.4) - .055)):02x}" for c in lin)
        C -= .002


def tone(p):
    """index.md의 tone에 맞는 색 한 벌. 이름의 뜻은 assets/case-light.css 맨 위에 있습니다."""
    if p.tone not in TONES:
        sys.exit(f"[오류] {p.slug}: tone은 {', '.join(TONES)} 중 하나여야 합니다.")
    (L, C, h), ph, title, ink = TONES[p.tone]
    warm = 85 < h < 140  # 노랑, 연두는 어두워지면 흙빛이 되므로 덜 진하게
    c = {"bg": oklch(.988, .008, h), "g": oklch(L, C, h), "g2": oklch(L - (.03 if warm else .05), C * (1.2 if warm else 1.35), h),
         "g3": oklch(L - (.055 if warm else .09), C * 1.4, h), "e": oklch(.71, .09, h), "m": oklch(.84 if warm else .76, .13, h),
         "d": oklch(*title), "k": oklch(.27, .05, ink), "s": oklch(.44, .045, ink),
         "p": oklch(.85 if 70 < ph < 100 else .8, .12, ph), "pl": oklch(.91, .065, ph), "pd": oklch(.6, .13, ph), "h": h, "ph": ph}
    sky = p.tone == "하늘"  # 배송 지도의 땅과 강. 바탕이 하늘색이면 땅은 모래색
    return {**c, "land": oklch(.95, .05, 98) if sky else c["g2"], "hill": oklch(.925, .062, 100) if sky else c["g3"],
            "river": oklch(.8, .075, 240) if sky else oklch(.87, .055, 235)}


COMMON_THEMES = ("line", "file", "book", "coupon")  # assets/theme-common.* 을 함께 쓰는 테마


def page(title, body, depth=0, cls="", desc="", color="#14171c", theme="", tones=None, menu=""):
    up = "../" * depth
    has_flow = 'class="flow"' in body
    parts = (["common"] if theme in COMMON_THEMES else []) + ([theme] if theme else [])
    skin = "".join(f'\n<link rel="stylesheet" href="{up}assets/theme-{t}.css">' for t in parts)
    if tones:  # 케이스 스터디
        skin += f'\n<link rel="stylesheet" href="{up}assets/case-light.css">\n<link rel="stylesheet" href="{up}assets/deck.css">'
    if tones:
        skin += f'\n<link rel="stylesheet" href="{up}assets/flow.css">'
    look = "".join(f"--{k}:{v};" for k, v in tones.items()) if tones else f"--ground:{color}"
    motion = "".join(f'\n<script src="{up}assets/theme-{t}.js"></script>' for t in parts) + (f'\n<script src="{up}assets/deck.js"></script>' if tones else "") + (f'\n<script src="{up}assets/flow.js"></script>' if has_flow else "")
    find = '\n<script src="assets/search-index.js"></script>\n<script src="assets/search.js"></script>' if cls == "index" else ""
    nav = lambda href, label, on: f'<a href="{up}{href}"{" aria-current=page" if on else ""}>{label}</a>'
    return f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Mono:wght@400;500&family=IBM+Plex+Sans:wght@400;500;600&display=swap">
<link rel="stylesheet" href="{up}assets/style.css">{skin}
</head>
<body class="{cls}" style="{look}">
<a class="skip" href="#main">Skip to content</a>
<header class="top"><a class="brand" href="{up}index.html">{SITE}</a>
<nav aria-label="Main menu">{menu}{nav("decisions.html", '<span class="long">Search&nbsp;</span>decisions', cls == "index")}</nav></header>
<main id="main">
{body}
</main>
<script src="{up}assets/app.js"></script>{motion}{find}
</body>
</html>
"""


# 페이지 끝 카드의 그림(120 x 120). theme의 이름으로 고르고, index.md의 icon으로 바꿀 수 있다. 바탕이 흰색이라 흰 물건은 옅은 색(--g)으로 칠한다
D, M, P, W = "var(--d)", "var(--m)", "var(--p)", "#fff"
ICONS = {
    'guide': f'<path d="M60 26V14" stroke="{D}" stroke-width="4" stroke-linecap="round"/><circle cx="60" cy="12" r="6" fill="{P}"/><rect x="20" y="26" width="80" height="72" rx="24" fill="{M}"/><rect x="31" y="40" width="58" height="40" rx="16" fill="{W}"/><path d="M49 54v11M71 54v11" stroke="{D}" stroke-width="7" stroke-linecap="round"/>',
    'book': f'<path d="M60 30Q38 16 10 22V92Q38 86 60 100z" fill="var(--g)"/><path d="M60 30Q82 16 110 22V92Q82 86 60 100z" fill="{M}"/><path d="M22 38Q36 36 48 42M22 52Q36 50 48 56" fill="none" stroke="{M}" stroke-width="5" stroke-linecap="round"/><circle cx="85" cy="54" r="13" fill="{P}"/>',
    'coupon': f'<g transform="rotate(-10 60 60)"><path d="M8 32H112V50a10 10 0 0 0 0 20V88H8V70a10 10 0 0 0 0-20z" fill="{P}"/><path d="M82 40V82" stroke="{W}" stroke-width="4" stroke-dasharray="6 6"/><path d="M30 74 58 46" stroke="{D}" stroke-width="5" stroke-linecap="round"/><circle cx="33" cy="49" r="6" fill="{D}"/><circle cx="56" cy="71" r="6" fill="{D}"/></g>',
    'ship': f'<rect x="6" y="28" width="66" height="54" rx="7" fill="{M}"/><path d="M76 42H94L114 62V82H76z" fill="{P}"/><path d="M84 50h8l11 12H84z" fill="{W}"/><path d="M18 44h26M18 56h16" stroke="{W}" stroke-width="5" stroke-linecap="round"/><g fill="{D}"><circle cx="32" cy="86" r="12"/><circle cx="92" cy="86" r="12"/></g><g fill="{W}"><circle cx="32" cy="86" r="4.500"/><circle cx="92" cy="86" r="4.500"/></g>',
    'tag': f'<g transform="rotate(-14 60 60)"><path d="M12 38a8 8 0 0 1 8-8H78L108 60 78 90H20a8 8 0 0 1-8-8z" fill="{P}"/><circle cx="84" cy="60" r="7" fill="{W}"/><path d="M28 50h34M28 64h22" stroke="{D}" stroke-width="5" stroke-linecap="round"/></g>',
    'file': f'<rect x="32" y="12" width="60" height="66" rx="5" fill="var(--g)" transform="rotate(5 60 45)"/><path d="M44 28h32M44 40h22" stroke="{M}" stroke-width="5" stroke-linecap="round"/><path d="M10 44a7 7 0 0 1 7-7H42l9 11H103a7 7 0 0 1 7 7V96a7 7 0 0 1-7 7H17a7 7 0 0 1-7-7z" fill="{P}"/><rect x="24" y="80" width="28" height="11" rx="3" fill="{W}"/>',
    'rack': f'<path d="M42 38 60 27 78 38M60 27V20a6 6 0 1 0-6-6" stroke-linejoin="round" fill="none" stroke="{D}" stroke-width="4" stroke-linecap="round"/><path d="M44 28 12 44 22 68 32 63V106H88V63L98 68 108 44 76 28Q60 42 44 28z" fill="var(--g)"/><path d="M43 30V106M60 38V106M77 30V106" stroke="{M}" stroke-width="7"/><path d="M36 74l10-7 10 7v20H36z" fill="{P}"/>',
    'line': f'<path d="M14 42 26 24H94L106 42z" fill="#eed3ac"/><rect x="14" y="42" width="92" height="62" rx="4" fill="#e3bd8e"/><path d="M50 24h20l3 18v14H47V42z" fill="{M}"/><circle cx="84" cy="82" r="19" fill="{M}"/><path d="M75 82l7 7 12-13" fill="none" stroke="{D}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>',
    # 테마가 없을 때
    '': f'<rect x="26" y="12" width="68" height="96" rx="8" fill="var(--g)"/><path d="M40 34h40M40 50h40M40 66h24" stroke="{M}" stroke-width="6" stroke-linecap="round"/><circle cx="80" cy="88" r="16" fill="{P}"/>',
}


def deck(rest):
    """케이스 스터디의 끝. 다음 프로젝트부터 차례로 놓인 카드 줄. 움직임은 assets/deck.js"""
    rows = ""
    for q in rest:
        look = "".join(f"--{k}:{v};" for k, v in tone(q).items() if k in ("g", "m", "d", "p"))
        if q.icon and q.icon not in ICONS:
            sys.exit(f"[오류] {q.slug}: icon은 {', '.join(k for k in ICONS if k)} 중 하나여야 합니다.")
        rows += (f'<li style="{look}"><a href="{esc(q.slug)}.html"><svg viewBox="0 0 120 120" aria-hidden="true"><g>{ICONS.get(q.icon or q.theme, ICONS[""])}</g></svg>'
                 f'<strong>{esc(q.title)}</strong></a></li>')
    arrow = lambda label, d: f'<button type="button" aria-label="{label}"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="{d}"/></svg></button>'
    return (f'<nav class="deck" aria-label="Other projects"><ul>{rows}</ul><div class="deck-nav">{arrow("Previous card", "M12.500 4 6.500 10l6 6")}'
            f'<a href="../index.html">See all</a>{arrow("Next card", "M7.500 4l6 6-6 6")}</div><p class="say" aria-live="polite"></p></nav>')


def project_menu(live, up="", now=None, home=False):
    """상단의 Projects. 누르면 상단이 아래로 열리며 첫 화면과 같은 묶음의 목록이 나오고, 고르면 케이스 스터디로 바로 간다. 여닫는 동작은 assets/app.js"""
    every = "" if home else f'<a class="all" href="{up}index.html">See all</a>'  # 첫 화면이 전체 보기라서 거기서는 뺀다
    cols = ""
    for g in home_map()[0]:
        rows = "".join(f'<li><a href="{up}projects/{esc(q.slug)}.html"{" aria-current=page" if q is now else ""}>{esc(q.title)}</a></li>'
                       for q in live if q.group == g["name"])
        cols += f'<section><h2>{esc(g["name"])}</h2><ul>{rows}</ul></section>' if rows else ""
    return (f'<details class="menu"><summary>Projects</summary><div class="menu-list">{cols}{every}</div></details>')


def related(p, live):
    """content/home.md 의 연결선으로 이어진 프로젝트. 상단 정보의 Related 줄"""
    ends = [x["to"] if x["from"] == p.slug else x["from"] for x in home_map()[1] if p.slug in (x["from"], x["to"])]
    return ", ".join(f'<a href="{esc(q.slug)}.html">{esc(q.title)}</a>' for s in ends for q in live if q.slug == s)


def project_page(p, live):
    r = Renderer(p)
    for name in p.flows["apps"]:
        r.app(name)
    chunks = re.split(r"^## (.+)$", p.body, flags=re.M)
    secs, rail = [], []
    for title, body in zip(chunks[1::2], chunks[2::2]):
        title = title.strip()
        cid = CHAPTERS.get(title) or "s-" + re.sub(r"\W+", "-", title).strip("-")
        r.chapter, r.spot = cid, 0
        inner = r.blocks(body)
        if cid == "background" and p.product in SERVICES:
            about, url = SERVICES[p.product]
            link = f' <a href="{url}" target="_blank" rel="noopener">Visit {esc(p.product)} ↗</a>' if url else ""
            inner = f'<p class="service">{esc(about)}{link}</p>' + inner
        rail.append((cid, title))
        secs.append(f'<section class="chapter c-{esc(cid)}" id="{esc(cid)}" aria-labelledby="h-{esc(cid)}">'
                    f'<h2 id="h-{esc(cid)}">{esc(title)}</h2><div class="body">{inner}</div></section>')
    if p.status == "published":
        for t, cid in CHAPTERS.items():
            if cid not in {c for c, _ in rail}:
                warnings.append(f"{p.slug}: '{t}' 챕터가 없음")
    ids = {n for n, _ in p.notes}
    for ref in sorted(set(re.findall(r'href="#note-(\d+)"', "".join(secs))) - ids):
        warnings.append(f"{p.slug}: 출처 [^{ref}]의 내용이 없음")
    if p.notes:
        rail.append(("sources", "Sources"))
        li = "".join(f'<li id="note-{n}"><span>[{n}]</span><p>{t}</p></li>' for n, t in p.notes)
        later = "".join(f"<li><span>{esc(c)}</span><p>{r.inline(t)}</p></li>" for c, t in p.later)
        if later:  # 아직 확인하지 못한 내용
            later = f'<h3>Not confirmed yet</h3><ul class="notes later">{later}</ul>'
        secs.append('<section class="chapter c-sources" id="sources" aria-labelledby="h-sources">'
                    f'<h2 id="h-sources">Sources</h2><div class="body"><ol class="notes">{li}</ol>{later}</div></section>')
    facts = "".join(f"<div><dt>{k}</dt><dd>{r.inline(v)}</dd></div>" for k, v in (
        ("Status", p.stage), ("Result", p.result), ("Product", p.product), ("Period", p.period), ("Role", p.role), ("Scope", p.scope)) if v)
    if near := related(p, live):
        facts += f"<div><dt>Related</dt><dd>{near}</dd></div>"
    links = "".join(f'<a href="#{esc(c)}">{esc(t)}</a>' for c, t in rail)
    hero = ""
    route = {"ship": route_map, "rack": rail_map, "guide": room_map, "line": stage_map, "file": stage_map, "book": stage_map, "coupon": stage_map}.get(p.theme, lambda _: None)(p)
    board = route or cover(p)
    if p.theme and not route:
        warnings.append(f"{p.slug}: theme '{p.theme}'을 적용하지 못함 - README의 '케이스 스터디 테마'에서 필요한 파일과 형식을 확인")
    if p.cover and not board:
        hero = r.image(p.cover, p.cover_alt).replace(' loading="lazy"', "")
    # 끝까지 읽으면 다른 프로젝트가 카드 줄로 펼쳐진다. 읽는 중에는 상단의 Projects로 옮겨 간다
    at = live.index(p)
    rest = live[at + 1:] + live[:at]
    more = deck(rest) if rest else ""
    body = (f'<header class="hero{" has-board" if board and not route else ""}"><div class="hero-text"><h1>{esc(p.title)}</h1><p>{esc(p.summary)}</p></div>'
            f'<dl class="facts">{facts}</dl>{board or ""}</header>{"" if board else f"""<div class="cover">{hero}</div>"""}'
            f'<div class="layout"><div class="rails"><nav class="rail" aria-label="Chapters">{links}</nav></div><div class="chapters">'
            f'{"".join(secs)}</div></div>{more}')
    return page(f"{p.title} | {SITE}", body, 1, "project", p.summary, p.color, p.theme if route else "", tone(p), project_menu(live, "../", p))


def scenes_of(p, up=""):
    """scenes.html 의 장면 목록: 제목, 설명, 결정 id, 넓은 칸 여부, UI 조각. 첫 화면과 케이스 스터디 상단이 함께 씁니다."""
    f, items = p.dir / "scenes.html", []
    if f.is_file():
        for m in re.finditer(r"<scene\b(.*?)>(.*?)</scene>", re.sub(r"<!--.*?-->", "", f.read_text(encoding="utf-8"), flags=re.S), re.S):
            a = dict(re.findall(r'(\w+)="(.*?)"', m[1]))
            ui = m[2].replace('src="@/', f'src="{up}media/{p.slug}/').replace("<img ", '<img alt="" loading="lazy" ')
            for name in re.findall(r'src="@/(.+?)"', m[2]):
                w = f"{p.slug}: 장면 이미지가 없음 - images/{name}"
                if not (p.dir / "images" / name).is_file() and w not in warnings:
                    warnings.append(w)
            items.append((a.get("title", ""), a.get("text", ""), a.get("link", ""), " wide" if re.search(r"\bwide\b", re.sub(r'".*?"', "", m[1])) else "", ui))
    return items


def cover(p):
    """케이스 스터디 상단. 장면의 UI 조각 2~3개를 나란히 놓습니다. 장면이 없으면 None"""
    ui = [x[4] for x in scenes_of(p, "../")]
    order = [int(n) for n in (p.cover_scenes or "2 1 3").split()] if len(ui) > 2 else range(1, len(ui) + 1)
    ui = [x.replace(' loading="lazy"', "").strip() for x in ui]
    cols = "".join(f'<div class="ui">{ui[n - 1]}</div>' for n in order if n <= len(ui))
    return f'<div class="board n{min(3, len(ui))}" aria-hidden="true">{cols}</div>' if ui else None


def route_map(p):
    """배송 지도 테마의 상단. relay 안에 있는 카드 3개를 길 위의 정류장으로 놓습니다. hero.html 이 없으면 scenes.html 에서 찾고, 없으면 None"""
    f = p.dir / "hero.html"
    hero = [re.sub(r"<!--.*?-->", "", f.read_text(encoding="utf-8"), flags=re.S)] if f.is_file() else []
    for ui in hero + [x[4] for x in scenes_of(p, "../")]:
        if m := re.fullmatch(r'<div class="relay">(.*)</div>', ui.strip(), re.S):
            cards = [c.strip().replace("u-card fl", "u-card") for c in m[1].split('<i class="way"></i>')]
            if len(cards) == 3:
                stops = "".join(f'<div class="ui stop-card" aria-hidden="true">{c}</div>' for c in cards)
                return f'<div class="route-map"><svg aria-hidden="true"></svg>{stops}<button type="button" class="map-toggle" hidden>Pause motion</button></div>'
    return None


def rail_map(p):
    """옷걸이 레일 테마의 상단. hero.html 의 옵션 6개가 셔츠가 되고, 카드 4개가 그 위에 놓입니다. 없으면 None"""
    f = p.dir / "hero.html"
    if not f.is_file():
        return None
    text = re.sub(r"<!--.*?-->", "", f.read_text(encoding="utf-8"), flags=re.S)
    rows = [[html.unescape(x.strip()) for x in v.split("|")] for v in re.findall(r"<variant>(.*?)</variant>", text)]
    cards = re.sub(r"<variant>.*?</variant>\s*", "", text).strip()
    if len(rows) != 6 or any(len(r) != 4 for r in rows) or any(f'rack-card {c}' not in cards for c in ("from", "link", "white", "blue")):
        return None
    return (f'<div class="rail-map" data-variants="{esc(json.dumps(rows, ensure_ascii=False))}"><svg aria-hidden="true"></svg>{cards}'
            '<button type="button" class="map-toggle" hidden>Pause motion</button></div>')


def room_map(p):
    """매장 안내원 테마의 상단. hero.html 의 카드 3개가 방 세 곳 위에 놓입니다. 없으면 None"""
    f = p.dir / "hero.html"
    if not f.is_file():
        return None
    cards = re.sub(r"<!--.*?-->", "", f.read_text(encoding="utf-8"), flags=re.S).strip()
    if any(f"room-card {c}" not in cards for c in "abc"):
        return None
    return (f'<div class="room-map"><svg aria-hidden="true"></svg>{cards}'
            '<button type="button" class="map-toggle" hidden>Pause motion</button></div>')


def stage_map(p):
    """검수대, 서류함, 책, 쿠폰 테마의 상단. hero.html 을 그대로 놓고, 검수대는 <item> 4개를 상자로 넘깁니다. 형식이 다르면 None"""
    f = p.dir / "hero.html"
    if not f.is_file():
        return None
    text = re.sub(r"<!--.*?-->", "", f.read_text(encoding="utf-8"), flags=re.S)
    need = {"line": ("hero-card from", "hero-card check", "hero-card to"), "file": ("file-card a", "file-card b", "file-card c"),
            "book": ('class="stock"', 'class="book"', "hero-card list-card", "hero-card bag-card"),
            "coupon": ("coupon-card a", "coupon-card b", "coupon-card c", 'class="state"')}[p.theme]
    data = ""
    if p.theme == "line":
        rows = [[html.unescape(x.strip()) for x in v.split("|")] for v in re.findall(r"<item>(.*?)</item>", text)]
        if len(rows) != 4 or any(len(r) not in (2, 4, 5) for r in rows):
            return None
        text = re.sub(r"<item>.*?</item>\s*", "", text)
        data = f' data-items="{esc(json.dumps(rows, ensure_ascii=False))}"'
    if any(x not in text for x in need) or (p.theme == "book" and (text.count('class="pin"') != 3 or text.count('src="@/') != 12)):
        return None
    for name in re.findall(r'src="@/(.+?)"', text):
        if not (p.dir / "images" / name).is_file():
            warnings.append(f"{p.slug}: hero.html의 이미지가 없음 - {name}")
    ui = text.strip().replace('src="@/', f'src="../media/{p.slug}/')
    return (f'<div class="{p.theme}-map"{data}><svg aria-hidden="true"></svg>{ui}'
            '<button type="button" class="map-toggle" hidden>Pause motion</button></div>')


def scene_cards(p):
    """첫 화면에 펼쳐 보일 핵심 장면. scenes.html 이 없으면 이미지가 있는 앞의 결정 4개로 대신합니다."""
    items = scenes_of(p)
    for x in items:
        if x[2] and x[2] not in {d["id"] for d in p.decisions + p.briefs}:
            warnings.append(f"{p.slug}: 장면이 가리키는 결정이 없음 - {x[2]}")
    if not items:
        items = [(d["title"], "", d["id"], "", f'<img class="ui-shot" alt="" loading="lazy" src="media/{p.slug}/{quote(d["image"])}">')
                 for d in p.decisions if d["image"]][:4]
    out = []
    for title, text, link, wide, ui in items:
        more = (f'<a class="why" href="projects/{p.slug}.html#{esc(link)}" aria-label="{title}, see why">See why</a>') if link else ""
        out.append(f'<article class="sc{wide}"><div class="sc-text"><i class="nd" aria-hidden="true"></i><h3>{title}</h3>'
                   f'{f"<p>{text}</p>" if text else ""}{more}</div><div class="ui" aria-hidden="true">{ui.strip()}</div></article>')
    return "".join(out)


LINK_KIND = {"same": "Shared orders", "rule": "Shared rule", "topic": "Same topic"}


def pair(v, p=None):
    """지도 위의 자리 '-.4 .6'. 비어 있으면 None"""
    if not v:
        return None
    try:
        x, y = (float(n) for n in v.split())
        return [x, y]
    except ValueError:
        sys.exit(f"[오류] {p or 'home.md'}: map은 '-.4 .6'처럼 숫자 두 개로 적습니다.")


def home_map():
    """content/home.md 의 묶음과 연결선"""
    src = CONTENT / "home.md"
    blocks = re.findall(r"^::: (group|link)\n(.*?)^:::$", src.read_text(encoding="utf-8") if src.is_file() else "", re.S | re.M)
    groups, links = [], []
    for kind, block in blocks:
        f = fields(block.splitlines())
        for need in ("name", "hue", "map", "aside") if kind == "group" else ("from", "to", "kind", "why"):
            if not f.get(need):
                sys.exit(f"[오류] home.md: {kind} 블록에 '{need}' 값이 필요합니다.")
        if kind == "link" and f["kind"] not in LINK_KIND:
            sys.exit(f"[오류] home.md: kind는 {', '.join(LINK_KIND)} 중 하나여야 합니다.")
        (groups if kind == "group" else links).append(f)
    return groups, links


def titles_only(p):
    """준비 중인 프로젝트의 결정: 제목과 태그만 읽어 첫 화면에 씁니다."""
    for n, block in enumerate(re.findall(r"^::: decision\n(.*?)(?=^### |^:::$)", p.body, re.S | re.M), 1):
        f = fields(block.splitlines())
        p.decisions.append({"n": n, "id": f.get("id", ""), "title": f.get("title", ""), "tags": split_list(f.get("tags")), "image": ""})


def home_page(ps):
    groups, links = home_map()
    names = [g["name"] for g in groups]
    # 묶음이 있는 프로젝트는 준비 중이어도 첫 화면에 나온다. 묶음 순서대로, 그 안에서는 order 순서대로
    for p in ps:
        if p.group not in names and (p.live or p.group):
            sys.exit(f"[오류] {p.slug}: group은 content/home.md에 있는 묶음 이름이어야 합니다. ({', '.join(names)})")
    shown = sorted((p for p in ps if p.group), key=lambda p: names.index(p.group))
    wait = [p for p in ps if not p.group]
    groups = [g for g in groups if any(p.group == g["name"] for p in shown)]
    index = {p.slug: i for i, p in enumerate(shown)}
    for x in links:
        for s in (x["from"], x["to"]):
            if not (CONTENT / s / "index.md").is_file():
                warnings.append(f"home.md: 연결할 프로젝트가 없음 - {s}")
    links = [x for x in links if x["from"] in index and x["to"] in index]
    listing, jump, scenes = {g["name"]: [] for g in groups}, [], []
    for p in shown:
        url = f"projects/{p.slug}.html"
        to = url if p.live else f"#p-{esc(p.slug)}"  # 이름은 어디서나 케이스 스터디로 바로 간다
        ds = "".join((f'<li><a href="{url}#{esc(d["id"])}">' if p.live else "<li><a>") + f'{esc(d["title"])}</a></li>' for d in p.decisions[:3])
        demo = ""
        if p.demo:
            demo = (f'<a class="button line" href="{esc(Renderer(p).href(p.demo).replace("../", "", 1))}" target="_blank" rel="noopener" '
                    f'aria-label="{esc(p.title)} mockup, opens in a new tab">Open mockup</a>')
        near = [(shown[index[x["to"] if x["from"] == p.slug else x["from"]]], x) for x in links if p.slug in (x["from"], x["to"])]
        kin = "".join(f'<li><a href="{f"projects/{q.slug}.html" if q.live else f"#p-{esc(q.slug)}"}">{esc(q.title)}</a><p>{LINK_KIND[x["kind"]]}. {esc(x["why"])}</p></li>' for q, x in near)
        kin = f'<section class="note near"><h3>Related projects</h3><ul>{kin}</ul></section>' if kin else ""
        title = f'<a href="{url}">{esc(p.title)}</a>' if p.live else esc(p.title)
        go = (f'<a class="button" href="{url}" aria-label="{esc(p.title)} case study">Read the case study</a>{demo}' if p.live
              else f'<span class="soon">Case study coming soon</span>{demo}')
        g = next(i for i, x in enumerate(groups) if x["name"] == p.group)
        if not listing[p.group]:
            jump.append(f'<span class="g" data-g="{g}" style="color:hsl({esc(groups[g]["hue"])} 34% 76%)"><span>{esc(p.group)}</span></span>')
        listing[p.group].append(f'<li><a href="{to}"><strong>{esc(p.title)}</strong><i aria-hidden="true"></i></a></li>')
        jump.append(f'<a href="{to}" data-g="{g}"><span>{esc(p.title)}</span></a>')
        scenes.append(
            f'<section class="scene" id="p-{esc(p.slug)}" style="--ground:{p.color}" aria-labelledby="t-{esc(p.slug)}">'
            f'<div class="scene-head"><p class="mono">{esc(p.group)} / {esc(p.product)}, {esc(p.period)}</p>'
            f'<h2 id="t-{esc(p.slug)}">{title}</h2></div>'
            f'<div class="scene-lead"><p class="lead">{esc(p.summary)}</p>'
            f'<div class="go">{go}</div></div>'
            f'<div class="scene-body"><div class="scs">{scene_cards(p)}</div>'
            f'<div class="side">{kin}<section class="note"><h3>Key decisions</h3><ol>{ds}</ol></section></div></div></section>')
    # 입장 화면의 지도: index.md의 결정과 태그에서 그대로 만든다
    data = json.dumps({
        "groups": [{"name": g["name"], "hue": float(g["hue"]), "at": pair(g["map"]), "edge": pair(g["aside"])} for g in groups],
        "links": [{"a": index[x["from"]], "b": index[x["to"]], "kind": x["kind"], "why": x["why"]} for x in links],
        "projects": [{"slug": p.slug, "title": p.title, "line": p.line, "at": pair(p.map, p.slug), "url": f"projects/{p.slug}.html" if p.live else "",
                      "group": next(i for i, g in enumerate(groups) if g["name"] == p.group), "decisions": [
                          {"id": d["id"], "title": d["title"], "tags": d["tags"],
                           "image": f"media/{p.slug}/{quote(d['image'])}" if d.get("image") else ""} for d in p.decisions]} for p in shown]}, ensure_ascii=False)
    listed = "".join(f'<section><h2 style="color:hsl({esc(g["hue"])} 34% 76%)">{esc(g["name"])}</h2><ol>{"".join(listing[g["name"]])}</ol></section>' for g in groups)
    legend = "".join(f'<span><svg viewBox="0 0 30 6" aria-hidden="true"><path d="M0 3H30" {a}/></svg>{t}</span>' for a, t in (
        ('stroke-width="2.2"', "Handle the same orders"), ('stroke-width="1"', "Share a rule"), ('stroke-width="1" stroke-dasharray="3 4"', "Same topic")))
    rows = "".join(
        f'<li style="--ground:{p.color}"><i aria-hidden="true"></i><h3>{esc(p.title)}</h3><p>{esc(p.summary)}</p>'
        f'<span class="mono">{esc(p.product)}</span></li>' for p in wait)
    queue = f'<section class="queue"><h2>{STATUS["planned"]}</h2><ul>{rows}</ul></section>' if wait else ""
    # 화면 높이가 달라지는 클래스는 내용보다 먼저 넣어야 새로고침, 뒤로 가기, 바로가기 주소의 위치가 맞는다
    early = ("<script>document.documentElement.className = 'map-on' + "
             "(matchMedia('(prefers-reduced-motion: reduce)').matches ? '' : ' motion')</script>")
    body = (early + '<canvas id="map" aria-hidden="true"></canvas>'
            '<header class="enter" id="enter"><div class="enter-text"><h1>Less about what we made,<br>more about why.</h1>'
            f"<p>{len(shown)} UX projects, with the options we considered and why we chose each one.</p>"
            f'<div class="enter-list">{listed}</div></div>'
            '<button class="enter-more" id="enter-more" type="button" aria-label="Show the projects"><svg viewBox="0 0 22 12" aria-hidden="true"><path d="M1 1l10 10L21 1"/></svg></button>'
            '<div class="map-panel" id="map-panel"><div class="map-tip" id="map-tip" aria-hidden="true" hidden><img alt="" hidden><strong></strong><span></span></div>'
            f'<p class="map-note" id="map-note">{legend}</p>'
            '<button type="button" class="map-stop" id="map-stop" hidden>Pause motion</button></div></header>'
            f'<nav class="jump" aria-labelledby="jump-t"><h2 id="jump-t"><span>Projects</span></h2>{"".join(jump)}</nav>'
            f'<div class="scenes">{"".join(scenes)}</div>{queue}'
            f'<script type="application/json" id="map-data">{data.replace("</", "<" + chr(92) + "/")}</script>'
            '<script src="assets/home.js" defer></script>')
    return page(SITE, body, 0, "home", "UX projects at FashionGo and Shopcord, with the options considered and why each one was chosen",
                menu=project_menu([p for p in shown if p.live], home=True))


def plain(s):
    """각주, TBD, 굵게 표시를 뺀 글."""
    return re.sub(r"\s+", " ", re.sub(r"\[\^\d+\]|\[\?.*?\]|\*\*|`", "", s)).strip()


def ask_section(ps):
    """의사결정 페이지 맨 위에서 결정 하나를 예로 보여 주는 화면. 질문은 content/ask.md, 답은 그 결정의 글에서 가져옵니다."""
    src = CONTENT / "ask.md"
    if not src.is_file():
        return ""
    by = {p.slug: p for p in ps}

    def picture(slug, name):
        if not (by[slug].dir / "images" / name).is_file():
            warnings.append(f"ask.md: 이미지가 없음 - {slug}/{name}")
            return ""
        return f"media/{slug}/{quote(name)}"

    def known(slug):  # --only 빌드나 준비 중인 프로젝트는 조용히 건너뜀
        if slug not in by and not (CONTENT / slug / "index.md").is_file():
            warnings.append(f"ask.md: 프로젝트가 없음 - {slug}")
        return slug in by

    def tried(d):
        options = []
        for ln in d["parts"].get("Options considered", []):
            m = re.match(r"- \[( |x)\] (.+)", ln)
            if m:
                c = [plain(x) for x in m[2].split("|")] + ["", ""]
                options.append({"when": c[0], "name": c[1], "why": c[2], "final": "Chosen" if m[1] == "x" else ""})
            elif ln.strip():  # 검토 중인 결정의 "- `현재` 안. 설명"
                name, _, why = plain(ln.lstrip("- ").replace("`Now`", "")).partition(". ")
                options.append({"when": "Now", "name": name, "why": why, "final": "In review"})
        return options

    # 직접 물었을 때 쓰는 답. 의사결정 전체를 그 글 그대로 담는다
    def answers():
        out = {}
        for p in ps:
            pics = [x for x in dict.fromkeys(d["image"] for d in p.decisions) if x and (p.dir / "images" / x).is_file()]
            for d in p.decisions + p.briefs:
                at = pics.index(d["image"]) if d["image"] in pics else 0
                text = lambda name: bare(" ".join(re.sub(r"^- ", "", ln) for ln in d["parts"].get(name, []) if ln.strip()))
                lead = bare(d["lead"]) if d.get("lead") else text("Decision")
                out[f"projects/{p.slug}.html#{d['id']}"] = {
                    "title": bare(d["title"]), "lead": lead, "project": p.title, "color": f"color-mix(in srgb, {p.color} 45%, #fff)",
                    "pic": d["image"] in pics, "around": [f"media/{p.slug}/{quote(x)}" for x in pics[at:] + pics[:at]], "options": tried(d),
                    "choice": "" if lead == text("Decision") else text("Decision"), "why": text("Why"), "open": d["status"] == "open"}
        return out

    questions, idle = [], []
    for kind, block in re.findall(r"^::: (ask|idle)\n(.*?)^:::$", src.read_text(encoding="utf-8"), re.S | re.M):
        lines = [ln.strip() for ln in block.splitlines() if ln.strip()]
        if kind == "idle":
            idle += [picture(*ln.split("/", 1)) for ln in lines if known(ln.split("/", 1)[0])]
            continue
        f = fields(lines)
        for need in ("decision", "question", "lead", "color", "images"):
            if not f.get(need):
                sys.exit(f"[오류] ask.md: ask 블록에 '{need}' 값이 필요합니다.")
        slug, _, did = f["decision"].partition("/")
        if not known(slug):
            continue
        p = by[slug]
        d = next((x for x in p.decisions if x["id"] == did), None)
        around = [x for x in (picture(slug, n) for n in split_list(f["images"])) if x]
        if not d or not around:
            warnings.append(f"ask.md: 질문에 쓸 결정이나 이미지가 없음 - {f['decision']}")
            continue
        options = tried(d)
        questions.append({
            "ask": f["question"], "lead": f["lead"], "color": f["color"], "project": p.title, "href": f"projects/{slug}.html#{did}",
            "steps": [("Open the project doc", "1"), ("Find the decision", f"1 of {len(p.decisions)}"),
                      ("Compare dropped options", f"{sum(not o['final'] for o in options)}")],
            "around": around, "caption": d["alt"], "options": options, "choice": plain(d["choice"])})
    if not questions:
        return ""
    data = json.dumps({"questions": questions, "idle": [x for x in idle if x] or questions[0]["around"], "answers": answers()}, ensure_ascii=False)
    rows = "".join(f'<li style="--c:{esc(q["color"])}"><button type="button">{esc(q["ask"])}</button>'
                   f'<a href="{esc(q["href"])}"><span>See the full decision in {esc(q["project"])}</span></a></li>' for q in questions)
    return f"""<noscript><style>.askp {{ display: none; }}</style></noscript>
<section class="askp" id="ask" aria-labelledby="ask-t">
<div class="ask-head"><h2 id="ask-t">Why we<br>chose it</h2><p>Ask your own question, or pick one below. You see the reason and the options we dropped.</p><a class="ask-skip" href="#all">Go to all decisions</a></div>
<div class="ask-list"><p class="ask-try" id="ask-try">Example questions</p><ol aria-labelledby="ask-try">{rows}</ol><div class="ask-foot"><span>Answers come from the project docs, not AI.</span><button type="button" class="ask-stop">Pause motion</button></div></div>
<div class="ask-stage"><svg class="ask-lines" aria-hidden="true"></svg>
<div class="askw"><div class="win-top"><i></i>Project docs<span></span></div><div class="win-view"><p class="hello" aria-hidden="true">Ask why we<br>chose something.</p><div class="thread"></div></div>
<form class="write"><div class="txt" aria-hidden="true"></div><input class="ask-in" type="text" maxlength="140" autocomplete="off" enterkeyhint="search" aria-label="Ask your own question" placeholder="Ask your own question"><button class="send" aria-label="Ask"><svg viewBox="0 0 16 16"><path d="M8 13V3M3.500 7.500L8 3l4.500 4.500"/></svg></button></form></div>
<p class="ask-say" role="status"></p><div class="flyer" aria-hidden="true"></div><div class="follow" aria-hidden="true"><i></i><span>Click to ask</span></div></div>
<script type="application/json" class="ask-data">{data.replace("</", "<" + chr(92) + "/")}</script></section>
"""


def bare(s):
    """검색에 쓸 글. 각주, TBD, 강조, 링크 주소를 뺀다."""
    s = re.sub(r"\[\^\d+\]|\[\?.*?\]|\*\*|`", "", s)
    s = re.sub(r"\[([^\]]+)\]\((?:[^()]|\([^()]*\))+\)", r"\1", s)
    return re.sub(r"\s+", " ", s).strip()


def passages(p):
    """의사결정이 아닌 챕터의 글을 검색할 수 있는 토막으로 나눈다. (자리, 챕터, 제목, 글)"""
    out = []
    chunks = re.split(r"^## (.+)$", p.body, flags=re.M)
    for title, body in zip(chunks[1::2], chunks[2::2]):
        title = title.strip()
        cid = CHAPTERS.get(title) or "s-" + re.sub(r"\W+", "-", title).strip("-")
        if cid in ("decisions", "more-decisions"):
            continue
        spot, head, text, kind = 0, title, [], ""

        def flush():
            if bare(" ".join(text)):
                out.append((cid, title, head, bare(" ".join(text))))
            text.clear()
        for ln in body.splitlines():
            if ln.startswith(":::"):
                kind = ln[3:].strip()
            elif re.match(r"\[\^\d+\]:|\|[-:| ]+\|$", ln) or not ln.strip():
                continue
            elif kind in ("cards", "timeline") and (kind == "timeline" or "|" in ln):
                spot += 1
                c = [bare(x) for x in ln.split("|", 2 if kind == "timeline" else 1)] + ["", ""]
                out.append((f"{cid}-{spot}", title, c[1] if kind == "timeline" else c[0], f"{c[0]}. {c[2]}" if kind == "timeline" else c[1]))
            elif ln.startswith("### "):
                flush()
                head = bare(ln[4:])
            else:
                ln = re.sub(r"^(- |\d+\. )", "", ln)
                ln = re.sub(r"^!\[(.*?)\]\(.*\)$", r"\1", ln)
                if kind == "gallery":
                    ln = ln.split("|", 1)[-1]
                ln = " · ".join(x.strip() for x in ln.strip("|").split("|") if x.strip())
                if ln := bare(ln):
                    text.append(ln if ln.endswith((".", "!", "?")) else ln + ".")
        flush()
    return out


def questions(ps):
    """content/questions.md. 결정마다 붙인 실무 질문. 화면에는 나오지 않고 검색에만 쓴다."""
    src, out, slug = CONTENT / "questions.md", {}, ""
    for ln in src.read_text(encoding="utf-8").splitlines() if src.is_file() else []:
        if ln.startswith("## "):
            slug = ln[3:].strip()
        elif "|" in ln and not ln.startswith("#"):
            did, *qs = [x.strip() for x in ln.split("|")]
            out[f"{slug}/{did}"] = [q for q in qs if q]
    ids = {f"{p.slug}/{d['id']}" for p in ps for d in p.decisions + p.briefs}
    for k in sorted(ids - set(out)):
        warnings.append(f"questions.md: 실무 질문이 없음 - {k}")
    for k in sorted(k for k in set(out) - ids if k.split("/")[0] in {p.slug for p in ps}):
        warnings.append(f"questions.md: 없는 결정 - {k}")
    return out


def search_index(ps):
    """assets/search-index.js. 파일을 더블클릭해 열어도 읽히도록 json이 아니라 스크립트로 둔다."""
    docs, asks = [], questions(ps)
    for p in ps:
        notes = {n: html.unescape(re.sub(r"<[^>]+>", "", t)) for n, t in p.notes}
        for d in p.decisions + p.briefs:
            parts = [["Lead", bare(d["lead"])]] if d.get("lead") else []
            for name in ("Decision", "Why", "Situation", "Options considered", "Impact"):
                body = [re.sub(r"^- (\[[ x]\] )?", "", ln) for ln in d["parts"].get(name, [])]
                parts.append([name, bare(" ".join(body).replace(" | ", ". "))])
            steps = p.flows["flows"].get(d.get("flow"), {}).get("steps", [])
            parts.append(["Flow", bare(" ".join(x["say"] for x in steps))])
            cited = sorted({n for body in d["parts"].values() for n in re.findall(r"\[\^(\d+)\]", "\n".join(body))}, key=int)
            parts.append(["Sources", bare(". ".join(notes[n] for n in cited if n in notes))])
            docs.append({"u": f"projects/{p.slug}.html#{d['id']}", "p": f"{p.title} | {p.product} | {p.group}", "t": bare(d["title"]), "g": d["tags"] + ([D_STATUS[d["status"]]] if d["status"] == "open" else []), "q": asks.get(f"{p.slug}/{d['id']}", []), "x": [x for x in parts if x[1]]})
        about = " · ".join(bare(x) for x in (p.summary, p.scope, p.period, p.role) if bare(x))
        for spot, chapter, head, text in [("main", "About", p.title, about)] + passages(p):
            docs.append({"u": f"projects/{p.slug}.html#{spot}", "p": p.title, "c": p.color, "t": head, "k": chapter, "x": [["", text]]})
    src = CONTENT / "search-words.md"  # 같은 뜻으로 볼 말. 없으면 적힌 그대로만 찾는다
    lines = src.read_text(encoding="utf-8").splitlines() if src.is_file() else []
    words = [split_list(ln) for ln in lines if ln.strip() and not ln.startswith("#")]
    return "window.UXDOCS=" + json.dumps({"docs": docs, "words": words}, ensure_ascii=False, separators=(",", ":")) + ";\n"


def decisions_page(ps):
    all_d = [(p, d) for p in ps for d in p.decisions] + [(p, d) for p in ps for d in p.briefs]  # 크게 실은 결정이 먼저
    tags = {t for _, d in all_d for t in d["tags"]}
    tags = [t for t in TOPICS + HELPS if t in tags] + sorted(tags - set(TOPICS + HELPS))
    r = {p.slug: re.compile(r"\[\^\d+\]|\*\*|`|\s*\[\?[^\]]*\]") for p in ps}
    chips = '<button type="button" data-tag="" aria-pressed="true">All</button>' + "".join(
        f'<button type="button" data-tag="{esc(t)}" aria-pressed="false">{esc(t)}</button>' for t in tags)
    rows = "".join(
        f'<li data-u="projects/{p.slug}.html#{esc(d["id"])}" data-tags="{esc("|".join(d["tags"]))}" style="--ground:{p.color}"><a href="projects/{p.slug}.html#{esc(d["id"])}">'
        f'<h2>{esc(d["title"])}</h2><p>{esc(bare(d.get("lead") or d["choice"]))}</p>'
        f'<span class="mono"><i aria-hidden="true"></i>{esc(p.title)}{esc(": " + p.line if p.line else "")}</span>'
        f'<span class="mono">{esc(", ".join(d["tags"]))}</span></a></li>' for p, d in all_d)
    ask = ask_section(ps)
    body = (ask + '<header class="intro dlist-top" id="all"><h1>Decisions</h1><p>'
            f"{len(all_d)} design decisions from {len(ps)} projects. Search by problem, or filter by topic.</p></header>"
            '<div class="tools"><label for="q">Search decisions</label><input id="q" type="search" placeholder="e.g. undo, shipping fee, should we block or warn?">'
            f'<div class="chips" role="group" aria-label="Topic">{chips}</div></div><p class="count" role="status" id="count"></p>'
            f'<ul class="dlist" id="dlist">{rows}</ul>'
            '<p class="empty" id="empty" hidden>No matching decisions. Try fewer words or set the topic to All.</p>')
    return page(f"Decisions | {SITE}", body, 0, "index", "Design decisions from every project", theme="ask" if ask else "", menu=project_menu(ps))


def main():
    global DIST
    args = sys.argv[1:]
    opt = lambda k: args[args.index(k) + 1] if k in args else None
    only, out = opt("--only"), opt("--out")  # 한 프로젝트만 다른 폴더에 시험 빌드
    if out:
        DIST = Path(out).resolve()
    folders = [d for d in CONTENT.iterdir() if (d / "index.md").is_file() and not d.name.startswith("_") and only in (None, d.name)]
    ps = sorted((Project(d) for d in folders), key=lambda p: int(p.order or 999))
    put_folder(ROOT / "assets", DIST / "assets")
    live = [p for p in ps if p.live]
    for p in live:
        put(DIST / "projects" / f"{p.slug}.html", text=project_page(p, live))
    for p in ps:
        if not p.live:
            titles_only(p)
    put(DIST / "index.html", text=home_page(ps))
    put(DIST / "decisions.html", text=decisions_page(live))
    put(DIST / "assets" / "search-index.js", text=search_index(live))
    # 쉐어용: 화면에서 실제로 쓰는 이미지만 넣는다
    seen = "".join(f.read_text(encoding="utf-8") for f in made if f.suffix == ".html" and "flows" not in f.relative_to(DIST).parts)
    for p in live:
        for f in sorted((p.dir / "images").glob("*")):
            if f"media/{p.slug}/{quote(f.name)}" in seen or f"media/{p.slug}/{f.name}" in seen:
                put(DIST / "media" / p.slug / f.name, src=f)
    stale = [str(f.relative_to(DIST)) for f in sorted(DIST.rglob("*"))
             if f.is_file() and f not in made and not f.name.startswith(".")]
    print(f"완료: 프로젝트 {len(ps)}개(공개 {len(live)}개), 의사결정 {sum(len(p.decisions + p.briefs) for p in live)}개 -> {DIST}/index.html")
    for label, items in (("점검", warnings), ("TBD", todos), ("남은 파일", stale)):
        if items:
            print(f"\n[{label}] {len(items)}건")
            for x in items:
                print("  -", x)


if __name__ == "__main__":
    main()
