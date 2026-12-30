/* 목업 안에서 도는 작은 도우미. build.py가 목업 사본에만 넣습니다(원본은 그대로).
   바깥의 플레이어(flow.js)가 보내는 말을 듣고, 자리를 재고, 누르고, 적습니다. */
(() => {
  const vis = e => { const r = e.getBoundingClientRect(); return r.width > 1 && r.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
  const all = (root = document, out = []) => { // 열린 shadow DOM까지
    for (const e of root.querySelectorAll('*')) { out.push(e); if (e.shadowRoot) all(e.shadowRoot, out); }
    return out;
  };
  // 고르는 법: "css", "css|글자"(글자가 든 요소), "|글자"(그 글자만 가진 가장 안쪽 요소). 끝에 "@2"를 붙이면 두 번째
  const find = sel => {
    let n = 1, m = sel.match(/^(.*)@(\d+)$/s);
    if (m) { sel = m[1]; n = +m[2]; }
    const cut = sel.indexOf('|'), css = (cut < 0 ? sel : sel.slice(0, cut)).trim(), text = cut < 0 ? '' : sel.slice(cut + 1).trim();
    const flat = e => (e.innerText ?? e.textContent ?? '').replace(/\s+/g, ' ').trim() || e.getAttribute?.('aria-label') || '';
    let list = css ? [...document.querySelectorAll(css)] : [];
    if (css && !list.length) list = all().filter(e => e.matches(css));
    if (!css) list = all().filter(e => !/^(SCRIPT|STYLE|HTML|BODY|HEAD)$/.test(e.tagName));
    list = list.filter(vis);
    if (text) {
      const exact = list.filter(e => flat(e) === text);
      list = exact.length ? exact : list.filter(e => flat(e).includes(text));
      if (!css) list = list.filter(e => !list.some(x => x !== e && e.contains(x)));
    }
    return list[n - 1] || null;
  };
  const box = e => { const r = e.getBoundingClientRect(); return { x: r.left, y: r.top, w: r.width, h: r.height }; };
  // 그 자리의 글자 크기(가운데 값). 글자가 없는 체크박스나 아이콘이면 글자가 있는 바깥 요소까지 올라간다. 휴대폰에서 얼마나 당길지 정할 때 쓴다
  const letters = e => {
    for (let up = 0; e && up < 6; up++, e = e.parentElement || e.getRootNode().host) {
      const sizes = [];
      for (const x of [e, ...all(e), ...(e.shadowRoot ? all(e.shadowRoot) : [])]) {
        const n = [...x.childNodes].reduce((n, c) => n + (c.nodeType === 3 ? c.data.trim().length : 0), 0) || (x.matches('input,textarea') ? (x.value || x.placeholder || '').length : 0);
        if (n && (vis(x) || x.assignedSlot)) for (let i = Math.min(n, 60); i--;) sizes.push(parseFloat(getComputedStyle(x).fontSize));
      }
      if (sizes.length > 1) return sizes.sort((a, b) => a - b)[sizes.length >> 1];
    }
    return null;
  };
  const union = rs => { const x = Math.min(...rs.map(r => r.x)), y = Math.min(...rs.map(r => r.y)); return { x, y, w: Math.max(...rs.map(r => r.x + r.w)) - x, h: Math.max(...rs.map(r => r.y + r.h)) - y }; };
  const list = v => v == null ? [] : Array.isArray(v) ? v : [v];
  const frames = n => new Promise(r => { const t = setTimeout(r, 40 * n); let k = n; const f = () => --k > 0 ? requestAnimationFrame(f) : (clearTimeout(t), r()); requestAnimationFrame(f); });
  const deep = (x, y) => { let e = document.elementFromPoint(x, y); while (e?.shadowRoot) { const i = e.shadowRoot.elementFromPoint(x, y); if (!i || i === e) break; e = i; } return e; };
  const fire = (e, type, o, K = MouseEvent) => e.dispatchEvent(new K(type, { bubbles: true, cancelable: true, composed: true, view: window, ...o }));
  const press = e => {
    const r = e.getBoundingClientRect(), o = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2, button: 0 };
    let t = deep(o.clientX, o.clientY);
    if (!t || !(e.contains(t) || t.contains(e) || e.shadowRoot?.contains(t))) t = e;
    if (t.contains(e) && t !== e) t = e;
    fire(t, 'pointerover', o, PointerEvent); fire(t, 'mouseover', o);
    fire(t, 'pointerdown', o, PointerEvent); fire(t, 'mousedown', { ...o, buttons: 1 });
    (e.matches('input,textarea,select,button,a') ? e : t).focus?.({ preventScroll: true });
    fire(t, 'pointerup', o, PointerEvent); fire(t, 'mouseup', o);
    t.click ? t.click() : fire(t, 'click', o);
  };
  const inner = e => e.matches('input,textarea,select,[contenteditable]') ? e : e.querySelector('input,textarea,select') || (e.shadowRoot && all(e.shadowRoot).find(x => x.matches('input,textarea,select'))) || e;
  const put = (e, v) => {
    const i = inner(e);
    if (i.isContentEditable) i.textContent = v;
    else { const d = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(i), 'value'); d?.set ? d.set.call(i, v) : (i.value = v); }
    if (i !== e && 'value' in e) e.value = v;
    for (const x of new Set([i, e])) fire(x, 'input', {}, Event);
    return i;
  };
  let fileIn = null; // 마지막으로 열려던 파일 칸
  addEventListener('click', e => { const t = e.composedPath()[0]; if (t?.matches?.('input[type=file]')) { e.preventDefault(); fileIn = t; } }, true);
  const need = sel => { const e = find(sel); if (!e) throw new Error('Not found: ' + sel); return e; };
  const rush = window.__flowRush, later = ms => new Promise(r => setTimeout(r, ms));
  // 화면이 잠잠해질 때까지: 바뀌는 것도, 끝이 있는 움직임도 없이 still(ms)이 지나면 돌아온다. 길어도 max(ms)
  let touched = performance.now();
  new MutationObserver(() => { touched = performance.now(); }).observe(document, { subtree: true, childList: true, attributes: true, characterData: true });
  let preparing = true; // 첫 화면을 보이기 전. 가려져 있어 보이지 않는 등장 움직임은 바로 끝낸다
  const moving = () => { const on = document.getAnimations().filter(a => a.playState === 'running' && isFinite(a.effect?.getComputedTiming().endTime ?? 0)); if (preparing) on.forEach(a => { try { a.finish(); } catch (e) {} }); return on.length > 0; };
  const calm = async (still = 100, max = 1500) => { const end = performance.now() + max; for (;;) { if (moving() || (rush?.on && rush.left > 0)) touched = performance.now(); if (performance.now() - touched >= still || performance.now() > end) return; await later(25); } };
  // 필요한 것이 나타날 때까지: 고르는 법(글자)이나 참을 돌려주는 함수
  const until = async (what, max = 6000) => { const end = performance.now() + max; for (;;) { let ok; try { ok = typeof what === 'function' ? what() : find(what); } catch (e) { ok = null; } if (ok) return calm(); if (performance.now() > end) throw new Error('Waited too long: ' + what); await later(25); } };
  const run = code => (0, eval)('(async()=>{' + code + '\n})()');
  const doors = {
    async js(q) { const v = await run(q.code); await frames(2); return v === undefined ? null : JSON.parse(JSON.stringify(v)); },
    // 누를 자리(at)와 보여 줄 자리(view)를 잰다. 화면 밖이면 목업을 먼저 스크롤한다
    async measure(q) {
      for (const x of [q.at, ...list(q.view)]) if (x && !find(x)) await until(x); // 아직 만들어지는 중이면 나타날 때까지
      const at = q.at ? need(q.at) : null, views = list(q.view).map(need);
      const near = q.near ? find(q.near) : null; // 휴대폰에서만 쓰는 자리. 없어도 멈추지 않는다
      const lead = at || near || views[0];
      if (lead) {
        const r = lead.getBoundingClientRect();
        const over = [[.5, .5], [.5, .9]].some(([a, b]) => { const x = r.left + r.width * a, y = r.top + r.height * b, t = deep(x, y); return r.height < innerHeight * .6 && (!t || !(lead.contains(t) || t.contains(lead) || lead.shadowRoot?.contains(t) || t.getRootNode().host === lead)); }); // 고정된 띠에 가려짐
        if (q.scroll !== false && (over || r.top < 8 || r.left < 0 || r.right > innerWidth || (r.bottom > innerHeight - 8 && !(r.top < innerHeight * .35)))) {
          lead.scrollIntoView({ block: r.height > innerHeight * .8 ? 'start' : 'center', inline: 'nearest', behavior: 'instant' });
          await frames(3);
        }
      }
      if (lead) for (let i = 0, was = ''; i < 12; i++) { // 나타나는 중이면 멈출 때까지 기다린다
        const now = JSON.stringify(box(lead)); if (now === was) break;
        was = now; await new Promise(r => setTimeout(r, 60));
      }
      return { at: at && box(at), view: views.length ? union(views.map(box)) : null, near: near && box(near), font: q.font && lead ? letters(lead) : null, w: innerWidth, h: innerHeight };
    },
    async click(q) { if (!find(q.at)) await until(q.at); window.__flowPress = true; try { press(need(q.at)); } finally { window.__flowPress = false; } await frames(1); },
    async hover(q) { const e = need(q.at), r = e.getBoundingClientRect(), o = { clientX: r.left + r.width / 2, clientY: r.top + r.height / 2 }; for (const t of ['pointerover', 'mouseover', 'mouseenter', 'mousemove']) fire(e, t, o); },
    async type(q) {
      const e = need(q.at), text = String(q.text); press(e);
      if (!q.fast) for (let i = 1; i < text.length; i++) { put(e, text.slice(0, i)); await new Promise(r => setTimeout(r, 38)); }
      const i = put(e, text); fire(i, 'change', {}, Event); if (i !== e) fire(e, 'change', {}, Event);
      if (q.enter) for (const t of ['keydown', 'keypress', 'keyup']) fire(i, t, { key: 'Enter', code: 'Enter', keyCode: 13, which: 13 }, KeyboardEvent);
    },
    async pick(q) { // 고르는 상자(select)
      const e = need(q.at), i = inner(e), o = [...i.options].find(o => o.textContent.trim().startsWith(q.text) || o.value === q.text);
      if (!o) throw new Error('No such option: ' + q.text);
      i.value = o.value; if (i !== e) e.value = o.value;
      for (const x of new Set([i, e])) { fire(x, 'input', {}, Event); fire(x, 'change', {}, Event); }
    },
    async upload(q) { // 파일 고르기 창 대신, 준비한 그림(data:)을 올린 것처럼 넣는다
      const i = (q.at && inner(need(q.at))) || fileIn || document.querySelector('input[type=file]'); if (!i) throw new Error('No file field');
      const [head, b64] = q.text.split(','), type = head.match(/:(.*?);/)[1], b = Uint8Array.from(atob(b64), c => c.charCodeAt(0));
      const d = new DataTransfer(); d.items.add(new File([b], q.name || 'photo.jpg', { type })); i.files = d.files;
      fire(i, 'input', {}, Event); fire(i, 'change', {}, Event);
    },
    async calm(q) { await calm(q.still, q.max); },
    async calmed() { preparing = false; if (rush) rush.on = false; }, // 준비 끝: 타이머를 원래 빠르기로
    async ping() { return { w: innerWidth, h: innerHeight }; }
  };
  addEventListener('message', async e => {
    const q = e.data;
    if (!q || q.flow !== 1 || !doors[q.do]) return;
    let out; try { out = { ok: true, value: await doors[q.do](q) }; } catch (err) { out = { ok: false, error: String(err.message || err) }; }
    e.source.postMessage({ flow: 1, re: q.id, ...out }, '*');
  });
  // 목업이 흐름 밖으로 나가지 않게 한다
  window.open = () => null; window.alert = () => {}; window.confirm = () => true; window.print = () => {};
  addEventListener('click', e => { const a = e.composedPath().find(x => x.tagName === 'A'); if (a && /^(https?:|mailto:|tel:)/.test(a.getAttribute('href') || '')) e.preventDefault(); }, true);
  window.__flow = { find, all, doors, calm, until };
  const hello = () => parent !== window && parent.postMessage({ flow: 1, ready: true }, '*');
  // 목업의 그림을 다 받지 못해도(사내 서버의 그림 등) 화면이 만들어졌으면 시작한다
  if (document.readyState === 'complete') hello();
  else {
    addEventListener('load', hello);
    const soon = () => setTimeout(hello, 1000);
    document.readyState === 'loading' ? addEventListener('DOMContentLoaded', soon) : soon();
  }
})();
