// Ask the projects. 시각(clock) 하나로 모든 장면이 정해지는 재생 화면이라 멈추고, 건너뛰고, 되돌릴 수 있다.
(() => {
  const root = document.querySelector('.askp');
  if (!root) return;
  const $ = s => root.querySelector(s), $$ = s => [...root.querySelectorAll(s)];
  const DATA = JSON.parse($('.ask-data').textContent), QS = DATA.questions, ALL = DATA.answers, OWN = QS.length + 1; // OWN: 직접 물은 질문의 그림 자리
  const stage = $('.ask-stage'), win = $('.askw'), view = $('.win-view'), thread = $('.thread'), txt = $('.txt'), bar = $('.write'), svg = $('.ask-lines'), flyer = $('.flyer'), follow = $('.follow'), stop = $('.ask-stop'), field = $('.ask-in'), said = $('.ask-say');
  const rows = $$('.ask-list li'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part = (t, a, d) => clamp((t - a) / d), ease = v => v < .5 ? 4 * v ** 3 : 1 - (-2 * v + 2) ** 3 / 2, mix = (a, b, v) => a + (b - a) * v;
  const esc = s => s.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])), words = s => s.split(' ').map((w, i) => `<w style="--n:${i}">${esc(w)}</w>`).join(' ');

  // 장면의 시각(초). 보내기 전이 대기 화면이고, 그 사이 질문이 입력된다
  const SEND = 5.4, HI = SEND + 1, STEPS = SEND + 2, STEP = 1.25, ANS = STEPS + .9 + STEP * 3 + .5, FLY = ANS + 2.2, FLYT = 1.5, OPT = FLY + FLYT + .9, OPTGAP = 1.5;
  let q = 0, now = QS[0], asking = false, fast = false, clock = 0, items = [], END = 40, scroll = 0, last = 0, near = false, paused = false, held = false, W = 0, H = 0, small = false, box = {}, mouse = null, at = null;
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  const moving = () => !calm.matches && !paused;

  // 둘레의 자리: 가로, 세로(무대 비율), 너비(px), 떠다니는 박자
  const WIDE = [[.795, .075, 270], [.90, .36, 260], [.775, .60, 236], [.895, .80, 250], [.325, .055, 206], [.30, .42, 236], [.352, .76, 206]];
  const SLIM = [[.62, .0, 190], [-.14, .015, 180], [.3, .795, 190], [.78, .78, 170], [-.2, .77, 170]];
  const caps = WIDE.map((_, i) => {
    const e = document.createElement('div'); e.className = 'cap'; e.setAttribute('aria-hidden', 'true');
    e.innerHTML = [DATA.idle, ...QS.map(v => v.around)].map((l, j) => `<img alt="" ${j ? 'data-src' : 'src'}="${l[i % l.length]}">`).join('') + '<img alt="">'; stage.insertBefore(e, svg); return { e, img: [...e.children], line: svg.appendChild(document.createElementNS('http://www.w3.org/2000/svg', 'path')) };
  });

  // n은 준비된 질문의 번호. 직접 물은 질문은 v로 받고 번호는 -1이다
  const load = (n, v = QS[n]) => {
    q = n; now = v;
    // 그림은 지금 질문과 다음 질문의 것만 미리 받는다
    if (n < 0) caps.forEach((c, i) => { const m = c.img[OWN]; if (v.around.length) m.src = v.around[i % v.around.length]; else m.removeAttribute('src'); });
    else caps.forEach(c => [n, (n + 1) % QS.length].forEach(k => { const m = c.img[k + 1]; if (m.dataset.src) { m.src = m.dataset.src; delete m.dataset.src; } })); root.style.setProperty('--go', v.color); $('.win-top span').textContent = v.project; scroll = 0;
    const tick = '<svg viewBox="0 0 20 20"><circle cx="10" cy="10" r="7.500"/><path d="M5.500 10.500l3 3 6-7"/></svg>';
    thread.innerHTML = `<p class="mine">${esc(v.ask)}</p><p class="reply">${words('Let me check the docs.')}</p>
      <ul class="finds">${v.steps.map(([a, b]) => `<li>${tick}<span>${esc(a)}</span><em>${esc(b)}</em></li>`).join('')}</ul>
      ${v.note ? `<p class="near">${esc(v.note)}</p>` : ''}<div class="reply lead2">${v.title ? `<b>${esc(v.title)}</b><p>${esc(v.lead)}</p>` : words(v.lead)}</div>
      <figure class="shot2"${v.pic === false ? ' hidden' : ''}><div>${v.pic === false ? '' : `<img alt="" src="${v.around[0]}">`}</div>${v.caption ? `<figcaption>${esc(v.caption)}</figcaption>` : ''}</figure>
      <ol class="trail2"${v.options.length ? '' : ' hidden'}>${v.options.map(o => `<li${o.final ? ' class="fin"' : ''}><small>${esc(o.when)}</small><b>${o.final ? esc(o.name) : `<s>${esc(o.name)}</s>`}<em>${o.final || 'Dropped'}</em></b><p>${esc(o.why)}</p></li>`).join('')}</ol>
      <div class="why2"${v.choice || v.why ? '' : ' hidden'}>${v.choice ? `<small>${v.open ? 'In review' : 'Decision'}</small><p>${esc(v.choice)}</p>` : ''}${v.why ? `<small>Why</small><p>${esc(v.why)}</p>` : ''}</div>
      ${v.href && n < 0 ? `<a class="ask-full" href="${v.href}">${esc(v.link)}</a>` : ''}${v.more && v.more.length ? `<div class="also"><small>Similar decisions</small>${v.more.map(m => `<button type="button" data-u="${m.u}">${esc(m.t)}</button>`).join('')}</div>` : ''}`;
    const c = ['.mine', '.reply', '.finds', '.lead2', '.shot2', '.trail2', '.why2'].map(s => thread.querySelector(s)), o = [...c[5].children], tail = OPT + o.length * OPTGAP + .4;
    items = [[c[0], SEND + .15], [c[1], HI], [c[2], STEPS], [c[3], ANS], [c[4], FLY + FLYT], [c[5], OPT], ...o.map((e, i) => [e, OPT + i * OPTGAP]), [c[6], tail], ...[...thread.querySelectorAll('.near, .ask-full, .also')].map(e => [e, tail])];
    // 화면이 따라 내려갈 기준: 지금 나온 것의 아래 끝(그림은 날아오는 동안 미리 자리를 비운다)
    items.stops = items.map(([e, s]) => [e, e === c[4] ? FLY - .6 : s]).filter(([e]) => e !== c[5]); items.fig = c[4].firstChild; items.steps = [...c[2].children]; END = tail + 6;
    flyer.innerHTML = v.around[0] ? `<img alt="" src="${v.around[0]}">` : '';
    rows.forEach((r, i) => { r.classList.toggle('cur', i === n); r.querySelector('button').setAttribute('aria-pressed', i === n); if (i !== n) r.style.setProperty('--p', 0); });
  };

  const measure = () => {
    W = stage.clientWidth; H = stage.clientHeight; small = innerWidth <= 1100; const w = win.offsetWidth, h = small ? win.offsetHeight : Math.min(740, H - 72);
    if (!small) root.style.setProperty('--h', h + 'px'); box = { w, h, x: small ? (W - w) / 2 : W * .555 - w / 2, y: (H - h) / 2 };
    caps.forEach((c, i) => { const s = (small ? SLIM : WIDE)[i]; c.e.hidden = !s; if (!s) { c.w = 0; return; } c.w = small ? s[2] * clamp(W / 420, .8, 1.5) : s[2] * clamp(W / 1440, .74, 1.2); c.x = s[0] * W; c.y = s[1] * H; c.e.style.width = c.w + 'px'; });
    flyer.style.width = caps[0].w + 'px'; flyer.style.height = caps[0].w / 1.6 + 'px'; svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  };

  const draw = dt => {
    const t = clock, v = now, sent = t >= SEND, live = t >= STEPS - .4, out = part(t, END - 1.1, 1);
    // 입력
    const n = Math.round(part(t, 1, v.ask.length * .075) * v.ask.length), s = sent ? '' : v.ask.slice(0, n), h = s ? esc(s) : `<span class="ph">${sent ? '' : 'Ask a question'}</span>`;
    if (txt.dataset.s !== s + sent) { txt.dataset.s = s + sent; txt.innerHTML = h; }
    bar.classList.toggle('armed', field.value.trim() !== '' || (!asking && !sent && n === v.ask.length)); bar.classList.toggle('press', t > SEND - .25 && t < SEND + .1);
    win.classList.toggle('sent', sent); win.classList.toggle('live', sent); stage.classList.toggle('idle', !sent && !calm.matches);
    // 창: 묻기 전에는 조금 작게 있다가 답을 찾으면서 다가온다
    const zoom = ease(part(t, STEPS - .6, 2.2)) * (1 - ease(out)), k = mix(small ? .93 : .8, 1, zoom);
    win.style.transform = `translate(${box.x}px, ${box.y}px) scale(${k})`; thread.style.opacity = 1 - out;
    // 답
    items.forEach(([e, s]) => e.classList.toggle('here', t >= s));
    items.steps.forEach((e, i) => { const a = STEPS + .9 + i * STEP; e.classList.toggle('did', t >= a + STEP * .8); e.classList.toggle('doing', t >= a && t < a + STEP * .8); });
    let low = 0; items.stops.forEach(([e, s]) => { if (t >= s) low = Math.max(low, e.offsetTop + e.offsetHeight + (e.parentNode === thread ? 0 : 0)); });
    const goal = Math.max(0, low + 40 - view.clientHeight); scroll = held ? 0 : dt === null ? goal : scroll + (goal - scroll) * (1 - Math.exp(-dt * 2.6)); thread.style.transform = `translateY(${-scroll}px)`;
    // 둘레의 화면
    const drift = moving() ? 1 : 0, find = STEPS + .9 + STEP, picked = t >= find + STEP * .8;
    caps.forEach((c, i) => {
      if (!c.w) return; const own = t >= STEPS + .5 + i * .16 && t < END - 1 + i * .06, near2 = zoom * (small ? 0 : 1), side = c.x > W / 2 ? 1 : -1;
      c.px = c.x + near2 * side * 14 + Math.sin(beat * .23 + i * 1.9) * 6 * drift; c.py = c.y + Math.cos(beat * .19 + i * 2.3) * 7 * drift; c.e.style.transform = `translate(${c.px}px, ${c.py}px)`;
      c.img.forEach((m, j) => m.classList.toggle('vis', j === (own ? (q < 0 ? OWN : q + 1) : 0)));
      const use = picked && i < 3 && t < END - 1; c.e.classList.toggle('lit', use && (i === 0 ? t < FLY : held || t < OPT)); c.e.classList.toggle('dim', picked && t < END - 1 && !c.e.classList.contains('lit')); c.e.classList.toggle('gone', i === 0 && t >= FLY && t < END - 1);
      // 찾은 화면과 창을 잇는 얇은 선
      const g = i < 3 && !small ? ease(part(t, find + STEP * .8 + i * .25, 1.2)) * (1 - ease(part(t, (i ? OPT : FLY) - .1, .9))) : 0; c.line.style.opacity = g ? 1 : 0;
      if (g) { const x = box.x + box.w - 2, y = clamp(c.py + c.w * .31, box.y + 90, box.y + box.h - 90), ex = c.px, d = ex - x; c.line.setAttribute('d', `M${ex} ${c.py + c.w * .31}C${ex - d * .5} ${c.py + c.w * .31} ${x + d * .5} ${y} ${x} ${y}`); c.line.setAttribute('pathLength', 1); c.line.setAttribute('stroke-dasharray', `${g} 1`); }
    });
    // 고른 화면이 답 속으로 들어간다
    const f = part(t, FLY, FLYT); flyer.style.opacity = f > 0 && f < 1 ? 1 : 0;
    if (f > 0 && f < 1) { const o = stage.getBoundingClientRect(), r = items.fig.getBoundingClientRect(), e = ease(f), c = caps[0], x = mix(c.px, r.left - o.left, e), y = mix(c.py, r.top - o.top, e) - Math.sin(Math.PI * e) * 26; flyer.style.transform = `translate(${x}px, ${y}px) scale(${mix(1, r.width / c.w, e)})`; }
    // 안내
    const show = !sent && !asking && t > .5 && !calm.matches, home = { x: box.x + box.w / 2 - (small ? 62 : 74), y: box.y + box.h * .62 }, to = mouse && show ? mouse : home;
    follow.classList.toggle('vis', show); at = !at || dt === null ? { ...to } : { x: at.x + (to.x - at.x) * (1 - Math.exp(-dt * 7)), y: at.y + (to.y - at.y) * (1 - Math.exp(-dt * 7)) }; follow.style.transform = `translate(${at.x}px, ${at.y}px)`;
    if (rows[q]) rows[q].style.setProperty('--p', part(t, SEND, END - SEND));
  };

  let beat = 0;
  const tick = ms => {
    if (!near || !moving()) { last = 0; return; }
    const dt = last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; beat += dt; if (fast || (!held && !asking)) clock += dt * (fast ? 3 : 1);
    if (fast && clock >= ANS) { fast = false; reveal(); }
    if (clock >= END) { clock = 0; load((q + 1) % QS.length); }
    draw(dt); requestAnimationFrame(tick);
  };
  const wake = () => { stop.hidden = calm.matches; stop.textContent = held && !paused ? 'Play demo' : paused ? 'Resume motion' : 'Pause motion'; root.classList.toggle('paused', !moving()); if (!last && near && moving()) requestAnimationFrame(tick); };
  // 질문을 고르면 완성된 답을 바로 보여 주고, 읽는 동안 다음 질문으로 넘어가지 않는다
  const hold = on => { held = on; root.classList.toggle('held', on); thread.toggleAttribute('inert', !on); view.scrollTop = 0; };
  const still = () => { clock = END - 1.2; draw(null); };
  rows.forEach((r, i) => r.querySelector('button').addEventListener('click', () => { fast = false; keep(null); hold(true); load(i); still(); wake(); }));

  // 직접 묻기: 의사결정 85개에서 찾아(search.js) 그 글로 답한다
  const keep = v => { try { history.replaceState({ ...history.state, ask: v }, ''); } catch (e) { /* 상태를 남기지 못해도 답은 나온다 */ } };
  const reveal = () => { hold(true); still(); wake(); if (moving() && thread.animate) thread.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 350 }); };
  const answer = (text, u) => { // u를 주면 비슷한 결정에서 고른 것
    const r = window.UXASK ? UXASK(text) : { hits: [] }, hits = r.hits.filter(h => ALL[h.u]), top = u && ALL[u] ? { u } : hits[0];
    const base = top ? ALL[top.u] : { title: 'We have no decision about that.', lead: 'Try fewer words, such as undo, coupon, or shipping fee.', project: '', color: '#b9b5ae', around: DATA.idle, pic: false, options: [], choice: '', why: '' };
    const n = hits.length, dropped = base.options.filter(o => !o.final).length;
    return { ...base, ask: text, note: top && !u && (r.partial || (top.met < top.of && (top.like < .5 || r.nowhere > 0))) ? 'This may not be what you asked. It is the closest decision we have.' : '', href: top ? top.u : '#all', link: top ? 'See the full decision in ' + base.project : 'Browse all decisions',
      more: top ? hits.filter(h => h.u !== top.u).slice(0, 2) : [], steps: [[`Search ${Object.keys(ALL).length} decisions`, n ? n + ' found' : 'None'], ...(top ? [['Open the project doc', base.project]] : []), ...(dropped ? [['Compare dropped options', String(dropped)]] : [])] };
  };
  const put = (text, u, quick) => {
    const v = answer(text, u); keep({ text, u: u || '' }); load(-1, v); said.textContent = v.title + ' ' + v.lead;
    if (quick || !moving()) { fast = false; reveal(); } else { hold(false); fast = true; clock = SEND; draw(null); wake(); }
  };
  const typing = () => { asking = document.activeElement === field || field.value !== ''; root.classList.toggle('asking', asking); draw(moving() ? 0 : null); };
  ['focus', 'blur', 'input'].forEach(e => field.addEventListener(e, typing));
  bar.addEventListener('submit', e => { e.preventDefault(); const text = field.value.trim(); if (!text) { field.focus(); return; } field.value = ''; if (matchMedia('(pointer: coarse)').matches) field.blur(); typing(); put(text); });
  thread.addEventListener('click', e => { const b = e.target.closest('.also button'); if (b) { put(now.ask, b.dataset.u, true); view.focus({ preventScroll: true }); } });
  stage.addEventListener('click', e => { if (!held && !fast && clock < SEND && !e.target.closest('.write')) field.focus({ preventScroll: true }); });
  stage.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse') return; const o = stage.getBoundingClientRect(); mouse = { x: e.clientX - o.left, y: e.clientY - o.top }; });
  stage.addEventListener('pointerleave', () => { mouse = null; });
  stop.addEventListener('click', () => { const first = () => { fast = false; keep(null); hold(false); if (q < 0) load(0); clock = 0; }; if (held && !paused) { first(); draw(null); wake(); return; } if (held) first(); paused = !paused; try { localStorage.setItem('map-paused', paused ? '1' : '0'); } catch (e) { /* 저장을 막은 브라우저 */ } wake(); });
  new IntersectionObserver(([e]) => { near = e.isIntersecting; wake(); }, { threshold: .25 }).observe(stage);
  new ResizeObserver(() => { measure(); draw(null); }).observe(root);
  calm.addEventListener('change', () => { wake(); if (calm.matches) { hold(true); still(); } });
  load(0); measure(); if (moving()) draw(null); else { hold(true); still(); } wake();
  // 결정을 보고 뒤로 왔을 때 물어본 것과 답을 그대로 되살린다
  const was = history.state && history.state.ask; if (was && was.text) { const back = () => put(was.text, was.u, true); if (window.UXASK) back(); else addEventListener('load', back); }
})();
