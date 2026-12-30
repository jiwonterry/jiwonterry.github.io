// 배송 지도 테마: 상단은 벤더 → 라벨링 파트너 → 바이어로 가는 길, 의사결정은 정류장 일곱 곳을 지나는 길
(() => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GO = 'var(--m)', KRAFT = 'var(--p)', INK = 'var(--k)', LAND = 'var(--land)', HILL = 'var(--hill)', EDGE = 'var(--e)', ROAD = 'oklch(0.975 0.012 var(--h))', WALL = '#ffffff', SIDE = 'var(--g3)';
  const make = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.append(g); return g; };
  const ease = t => (1 - Math.cos(Math.PI * t)) / 2;

  /* ---------- 상단 지도 ---------- */
  const box = document.querySelector('.route-map'), svg = box.querySelector('svg'), cards = [...box.querySelectorAll('.stop-card')], steps = [...box.querySelectorAll('.steps li')], btn = box.querySelector('button');
  const wheel = (x, r) => `<circle cx="${x}" cy="${-r}" r="${r}" fill="${INK}"/><circle cx="${x}" cy="${-r}" r="${r * .4}" fill="${SIDE}"/>`;
  // 바닥 가운데가 (0,0), 오른쪽을 본다
  const truck = `<rect x="-42" y="-46" width="56" height="38" rx="2.5" fill="${GO}"/><path d="M-42-15h56v7h-56z" fill="#0002"/><path d="M-32-35h20M-32-27h12" stroke="#fff" stroke-width="3" opacity=".75"/><path d="M17-37h14l12 15v14H17z" fill="var(--pl)"/><path d="M22-32h7l8 10H22z" fill="${INK}"/><path d="M-44-9h88v3h-88z" fill="${INK}"/>${wheel(-27, 7)}${wheel(30, 7)}`;
  const van = `<path d="M-32-8v-24q0-6 6-6H8q5 0 8 4l9 12 7 3q3 2 3 6v5z" fill="${KRAFT}"/><path d="M6-33h4q2 0 4 3l6 8H6z" fill="${INK}"/><path d="M-32-15h67v7h-67z" fill="#0002"/><path d="M-22-29h13v10h-13z" fill="#fff" opacity=".8"/><path d="M-20-26h9M-20-23h6" stroke="${INK}" stroke-width="1.2"/>${wheel(-18, 6)}${wheel(20, 6)}`;
  const box1 = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-9-14H9V0H-9z" fill="${KRAFT}"/><path d="M-2-14h4v6h-4z" fill="var(--pl)"/></g>`;
  const warehouse = `<path d="M-62 0v-46L0-72 62-46V0z" fill="${WALL}"/><path d="M-68-43 0-73 68-43v-7L0-82-68-50z" fill="oklch(0.66 0.11 var(--h))"/><path d="M-46 0v-32h36V0zM10 0v-32h36V0z" fill="oklch(0.6 0.07 var(--h))"/><path d="M-46-24h36M-46-16h36M-46-8h36M10-24h36M10-16h36M10-8h36" stroke="oklch(0.7 0.07 var(--h))" stroke-width="1"/><circle cy="-52" r="6" fill="${GO}"/>${box1(76, 0)}${box1(95, 0, .8)}`;
  const studio = `<path d="M-52 0v-58H52V0z" fill="${WALL}"/><path d="M-56-58H56v-7H-56z" fill="oklch(0.66 0.11 var(--h))"/><path d="M-40-46h30v18h-30zM10-46h30v18H10z" fill="oklch(0.6 0.07 var(--h))"/><path d="M-12 0v-24h24V0z" fill="oklch(0.6 0.07 var(--h))"/><path d="M-22-92h30l12 11-12 11h-30z" fill="${KRAFT}"/><circle cx="8" cy="-81" r="2.6" fill="${LAND}"/><path d="M-15-84h14M-15-78h9" stroke="${INK}" stroke-width="1.6"/><path d="M-6-70v6" stroke="oklch(0.66 0.11 var(--h))" stroke-width="3"/>${box1(-68, 0)}${box1(-68, -14, .8)}`;
  const shop = `<path d="M-50 0v-62H50V0z" fill="${WALL}"/><path d="M-54-62H54v-7H-54z" fill="oklch(0.66 0.11 var(--h))"/><path d="M-38 0v-32h22V0zM-8-6v-26h46v26z" fill="oklch(0.6 0.07 var(--h))"/><g>${[0, 1, 2, 3, 4, 5].map(i => `<path d="M${-54 + i * 18}-52h18v12q-9 9-18 0z" fill="${i % 2 ? 'var(--pl)' : GO}"/>`).join('')}</g><path d="M8-6v-14q7-6 14 0v14z" fill="${KRAFT}"/>`;
  const tree = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-1.2-9h2.4V0h-2.4z" fill="oklch(0.78 0.06 var(--h))"/><path d="M0-40 11-8H-11z" fill="#73bf88"/><path d="M0-40 11-8H1z" fill="#5cad74"/></g>`;

  let legs = [], movers = [], W = 0;
  const draw = () => {
    W = box.clientWidth; const H = box.clientHeight, small = innerWidth <= 960;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const X = small ? [.2, .5, .8] : [.18, .5, .82], base = small ? 372 : 470, s = small ? .62 : 1, x = X.map(v => v * W);
    const y = small ? [base + 34, base + 78, base + 34] : [base + 40, base + 62, base + 34], d = (x[1] - x[0]);
    const ground = [base, small ? base + 42 : base + 20, base - 4];
    if (small) ground[1] = base + 44;
    if (!small) cards.forEach((c, i) => { c.style.left = X[i] * 100 + '%'; });
    const coast = o => `M${-20} ${base - 128 + o}C${W * .1} ${base - 176 + o} ${W * .2} ${base - 120 + o} ${W * .32} ${base - 150 + o}S${W * .48} ${base - 188 + o} ${W * .6} ${base - 150 + o}S${W * .8} ${base - 196 + o} ${W * .9} ${base - 160 + o}S${W} ${base - 170 + o} ${W + 20} ${base - 176 + o}`;
    const a = `M${x[0]} ${y[0]}C${x[0] + d * .34} ${y[0] - 6} ${x[0] + d * .3} ${y[1] + (small ? 20 : 62)} ${x[0] + d * .56} ${y[1] + (small ? 18 : 50)}S${x[1] - d * .22} ${y[1]} ${x[1]} ${y[1]}`;
    const b = `M${x[1]} ${y[1]}C${x[1] + d * .3} ${y[1]} ${x[1] + d * .3} ${y[2] - (small ? 26 : 70)} ${x[1] + d * .56} ${y[2] - (small ? 22 : 54)}S${x[2] - d * .2} ${y[2]} ${x[2]} ${y[2]}`;
    const inn = `M-30 ${y[0] + 40}C${x[0] * .3} ${y[0] + 44} ${x[0] * .5} ${y[0] + 4} ${x[0]} ${y[0]}`, out = `M${x[2]} ${y[2]}C${x[2] + (W - x[2]) * .4} ${y[2]} ${x[2] + (W - x[2]) * .6} ${y[2] + 50} ${W + 30} ${y[2] + 46}`;
    const w = small ? 11 : 17, all = [inn, a, b, out], rx = x[1] + d * .47; // 강이 지나는 자리
    const river = `M${rx + 30} ${base - 180}C${rx - 40} ${base - 90} ${rx + 34} ${base - 20} ${rx} ${base + 60}S${rx - 60} ${H - 40} ${rx - 30} ${H + 30}`;
    svg.innerHTML = `<clipPath id="land"><path d="${coast(0)}V${H + 20}H-20z"/></clipPath><path d="${coast(0)}V${H + 20}H-20z" fill="${LAND}"/>
      <path d="${coast(0)}" fill="none" stroke="${EDGE}" stroke-width=".8"/>
      <path d="${coast(-13)}" fill="none" stroke="${EDGE}" stroke-width=".6" opacity=".5"/><path d="${coast(-28)}" fill="none" stroke="${EDGE}" stroke-width=".6" opacity=".25"/>
      <path d="M${W * .22} ${H + 10}Q${W * .3} ${H - 90} ${W * .46} ${H - 66}T${W * .6} ${H + 10}zM${W * .02} ${base - 60}Q${W * .08} ${base - 110} ${W * .16} ${base - 86} ${W * .1} ${base - 40} ${W * .02} ${base - 60}z" fill="${HILL}"/>
      <g clip-path="url(#land)"><path d="${river}" fill="none" stroke="${EDGE}" stroke-width="${small ? 25.5 : 53.5}"/><path d="${river}" fill="none" stroke="var(--river)" stroke-width="${small ? 24 : 52}"/></g>
      <g fill="none" stroke="#ffffff" stroke-width="1" stroke-linecap="round" opacity=".7">${(small ? [[2, 100]] : [[-4, -70], [8, 96], [-34, 140]]).map(([ox, oy]) => `<path d="M${rx + ox - 8} ${base + oy}q4-4 8 0t8 0"/>`).join('')}</g>
      <g fill="none" stroke-linecap="round">${all.map(p => `<path d="${p}" stroke="oklch(0.78 0.06 var(--h))" stroke-width="${w + 2}"/>`).join('')}${all.map(p => `<path d="${p}" stroke="${ROAD}" stroke-width="${w}"/>`).join('')}${all.map(p => `<path d="${p}" stroke="var(--e)" stroke-width="1" stroke-dasharray="7 9" stroke-linecap="butt"/>`).join('')}</g>
      <g id="bridge"></g>
      ${small ? '' : [[.035, 440, .9], [.052, 452, 1.1], [.3, 420, 1], [.318, 432, .8], [.385, 455, 1], [.57, 590, 1.1], [.585, 602, .85], [.93, 425, 1], [.948, 438, .85], [.36, 632, 1]].map(([tx, ty, ts]) => tree(tx * W, ty, ts)).join('')}
      ${small ? '' : x.map((v, i) => `<path d="M${v} 228V${ground[i] - 92}" stroke="${EDGE}" stroke-width=".8" stroke-dasharray="3 4"/>`).join('')}
      ${[warehouse, studio, shop].map((h, i) => `<g transform="translate(${x[i]} ${small && i === 1 ? base + 36 : ground[i] + (i === 1 && !small ? 10 : 0)}) scale(${s})">${h}</g>`).join('')}
      ${x.map((v, i) => `<circle cx="${v}" cy="${y[i]}" r="${small ? 4 : 5.5}" fill="#fff" stroke="var(--d)" stroke-width="1.5"/>`).join('')}`;
    legs = [a, b].map(p => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', p); return { e, l: e.getTotalLength() }; });
    // 강을 건너는 자리에는 다리 난간
    const { e, l } = legs[1], hw = small ? 17 : 33, mid = Array.from({ length: 101 }, (_, i) => e.getPointAtLength(l * i / 100)), span = mid.filter(p => Math.abs(p.x - (rx + (small ? 2 : 4))) < hw);
    svg.querySelector('#bridge').innerHTML = [-1, 1].map(k => `<path d="M${span.map(p => `${p.x} ${p.y + k * (w / 2 + 2.5)}`).join('L')}" fill="none" stroke="#ffffff" stroke-width="${small ? 1.6 : 2.4}" stroke-linecap="round"/>`).join('');
    movers = [truck, van].map(h => { const g = make(svg, h); g.s = small ? .62 : 1; return g; });
    place();
  };
  const put = (i, f, o) => {
    const { e, l } = legs[i], p = e.getPointAtLength(l * f), q = e.getPointAtLength(Math.max(0, l * f - 14)), r = e.getPointAtLength(Math.min(l, l * f + 14));
    const deg = Math.max(-20, Math.min(20, Math.atan2(r.y - q.y, r.x - q.x) * 180 / Math.PI));
    movers[i].setAttribute('transform', `translate(${p.x} ${p.y + 3}) rotate(${deg}) scale(${movers[i].s})`); movers[i].setAttribute('opacity', o);
  };
  // 한 바퀴: 벤더에서 대기, 파트너까지, 파트너에서 라벨 작업, 바이어까지, 도착
  const T = [3, 10, 3.6, 10, 4.4], SUM = T.reduce((p, c) => p + c);
  let clock = 0, paused = false, last = 0, shown = '';
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  const moving = () => !calm.matches && !paused;
  const place = () => {
    let t = clock % SUM, k = 0; while (t > T[k]) t -= T[k++];
    const f = t / T[k], fade = v => Math.max(0, Math.min(1, v));
    put(0, k === 0 ? 0 : k === 1 ? ease(f) : 1, k === 0 ? fade(t / 1) : k === 1 ? 1 : k === 2 ? fade((2.2 - t) / 1.2) : 0);
    put(1, k < 3 ? 0 : k === 3 ? ease(f) : 1, k < 2 ? 0 : k === 2 ? fade((t - 2.2) / 1.2) : k === 3 ? 1 : fade((T[4] - t) / 1));
    const at = k === 0 || (k === 1 && f < .5) ? 0 : k === 1 || k === 2 || (k === 3 && f < .5) ? 1 : 2, done = k < 2 ? 0 : k === 2 ? 1 : k === 3 ? 2 : 3, key = at + '-' + done;
    if (key !== shown) { shown = key; cards.forEach((c, i) => c.classList.toggle('now', i === at)); steps.forEach((s, i) => s.classList.toggle('on', i < done)); }
  };
  let near = true;
  const tick = ms => {
    if (!moving() || !near) { last = 0; return; }
    clock += last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; place(); requestAnimationFrame(tick);
  };
  const go = () => { btn.hidden = calm.matches; btn.textContent = paused ? 'Resume motion' : 'Pause motion'; if (!last) requestAnimationFrame(tick); };
  btn.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('map-paused', paused ? '1' : '0'); } catch (e) { /* 저장을 막은 브라우저 */ } go(); });
  if (calm.matches || paused) clock = 21; // 멈춘 상태에서는 바이어에게 가는 중인 장면
  new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }).observe(box);
  draw(); go();

  /* ---------- 의사결정의 길 ---------- */
  const body = document.querySelector('.c-decisions .body'), stops = [...body.querySelectorAll('.decision')], road = document.createElementNS(NS, 'svg');
  road.setAttribute('aria-hidden', 'true'); body.prepend(road);
  // 위에서 본 트럭. 아래쪽을 향한다
  const top = `<rect x="-9" y="-25" width="18" height="32" rx="2" fill="${GO}"/><path d="M-9-19H9M-9-9H9M-9 1H9" stroke="#0002" stroke-width="1.2"/><path d="M-8 9H8v9q0 5-5 5h-6q-5 0-5-5z" fill="var(--pl)"/><path d="M-6 14H6l-1 5H-5z" fill="${INK}"/><path d="M-11 12h3M8 12h3" stroke="var(--pl)" stroke-width="2"/>`;
  let path, done, car, len = 0, table = [], pos = null, busy = false;
  const lay = () => {
    const o = body.getBoundingClientRect().top, small = innerWidth <= 640, cx = small ? 20 : 20, amp = small ? 4 : 9;
    const ys = stops.map(s => s.querySelector('header').getBoundingClientRect().top - o + 21), end = body.clientHeight - 10, start = Math.max(20, ys[0] - 90);
    let d = `M${cx} ${start}`, y = start, n = 0;
    const span = (end - start) / Math.round((end - start) / 420);
    while (y < end - 1) { const s = n++ % 2 ? -1 : 1; d += `C${cx + amp * s * 1.6} ${y + span * .33} ${cx + amp * s * 1.6} ${y + span * .67} ${cx} ${y + span}`; y += span; }
    road.innerHTML = `<g fill="none" stroke-linecap="round"><path d="${d}" stroke="var(--e)" stroke-width="${small ? 14 : 20}"/><path d="${d}" stroke="${ROAD}" stroke-width="${small ? 12.6 : 18.6}"/><path d="${d}" stroke="var(--e)" stroke-width="1" stroke-dasharray="8 11" stroke-linecap="butt"/><path class="done" d="${d}" stroke="${GO}" stroke-width="1.6"/></g>${small ? '' : ys.map(v => `<path d="M${cx + 10} ${v}H45" stroke="var(--e)" stroke-width="1"/>`).join('')}`;
    path = road.querySelector('path'); done = road.querySelector('.done'); len = path.getTotalLength(); done.setAttribute('stroke-dasharray', len);
    table = Array.from({ length: 201 }, (_, i) => path.getPointAtLength(len * i / 200).y);
    car = make(road, `<g transform="scale(${small ? .68 : .95})">${top}</g>`); pos = null; aim();
  };
  const aim = () => { if (!busy) { busy = true; requestAnimationFrame(drive); } };
  const drive = () => {
    busy = false;
    const y = innerHeight * .42 - body.getBoundingClientRect().top;
    let i = table.findIndex(v => v >= y); if (i < 0) i = 200;
    const f = i ? (i - 1 + Math.max(0, Math.min(1, (y - table[i - 1]) / (table[i] - table[i - 1] || 1)))) / 200 : 0, want = len * f;
    pos = pos === null || !moving() || Math.abs(want - pos) > innerHeight * 2 ? want : pos + (want - pos) * .1;
    const p = path.getPointAtLength(pos), q = path.getPointAtLength(Math.min(len, pos + 6)), r = path.getPointAtLength(Math.max(0, pos - 6));
    car.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI - 90})`);
    done.setAttribute('stroke-dashoffset', len - pos);
    const o = body.getBoundingClientRect().top;
    stops.forEach(s => s.classList.toggle('passed', s.getBoundingClientRect().top - o <= p.y + 24));
    if (Math.abs(want - pos) > .4) aim();
  };
  addEventListener('scroll', aim, { passive: true });
  let wait; const relay = () => { clearTimeout(wait); wait = setTimeout(() => { if (box.clientWidth !== W) draw(); lay(); }, 120); };
  addEventListener('resize', relay); new ResizeObserver(relay).observe(body);
  calm.addEventListener('change', go); lay();
})();
