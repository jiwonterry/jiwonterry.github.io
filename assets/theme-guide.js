// 매장 안내원 테마: 안내원(AI)이 서는 자리가 다른 방 세 곳을 바이어가 차례로 지나간다. 의사결정은 복도의 문 일곱 개
(() => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GO = 'var(--m)', KRAFT = 'var(--p)', INK = 'var(--k)', EDGE = 'var(--e)', BOT = '#2f5f5a';
  const make = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.append(g); return g; };
  const ease = t => (1 - Math.cos(Math.PI * t)) / 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- 상단: 방 세 곳 ---------- */
  const box = document.querySelector('.room-map'), svg = box.querySelector('svg'), btn = box.querySelector('button'), cards = [...box.querySelectorAll('.room-card')];
  let W = 0, small = false, u = 0, legs = [], world, rooms = [], buyer, span = 0;

  const draw = () => {
    W = box.clientWidth; const H = box.clientHeight; small = innerWidth <= 960;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    u = small ? Math.min((W - 24) / 10.4, 44) : clamp(W * .0272, 24, 42);
    const D = small ? Math.min(W, 540) : W * .315, y0 = small ? 186 + 2.4 * u : 318, c = [0, 1, 2].map(i => W / 2 + (small ? i : i - 1) * D);
    span = small ? 2 * D : 0;
    // 방 안의 좌표(x, y, 높이 z)를 화면 좌표로
    const at = (cx, x, y, z = 0) => [cx + (x - y) * .866 * u, y0 + (x + y) * .5 * u - z * u], P = p => p.map(v => v.toFixed(1)).join(' ');
    const poly = (cx, pts, fill, more = '') => `<path d="M${pts.map(p => P(at(cx, ...p))).join('L')}z" fill="${fill}" ${more}/>`;
    const cube = (cx, x, y, z, a, b, h, [top, left, right], more = '') => `<g ${more}>${poly(cx, [[x, y + b, z], [x + a, y + b, z], [x + a, y + b, z + h], [x, y + b, z + h]], left)}${poly(cx, [[x + a, y, z], [x + a, y + b, z], [x + a, y + b, z + h], [x + a, y, z + h]], right)}${poly(cx, [[x, y, z + h], [x + a, y, z + h], [x + a, y + b, z + h], [x, y + b, z + h]], top)}</g>`;
    const WOOD = ['oklch(0.86 0.08 var(--h))', 'oklch(0.79 0.1 var(--h))', 'oklch(0.74 0.11 var(--h))'], LIGHT = ['#ffffff', 'var(--pl)', 'oklch(0.86 0.085 var(--ph))'], h = 2.1;
    // 뒷벽 두 면에 붙는 판. right: 오른쪽 뒷벽(y=0), left: 왼쪽 뒷벽(x=0)
    const right = (cx, x1, x2, z1, z2, fill, more) => poly(cx, [[x1, .02, z1], [x2, .02, z1], [x2, .02, z2], [x1, .02, z2]], fill, more);
    const left = (cx, y1, y2, z1, z2, fill, more) => poly(cx, [[.02, y1, z1], [.02, y2, z1], [.02, y2, z2], [.02, y1, z2]], fill, more);
    const shell = cx => cube(cx, 0, 0, -.22, 6, 6, .22, ['oklch(0.975 0.012 var(--h))', 'oklch(0.83 0.08 var(--h))', 'oklch(0.78 0.095 var(--h))'])
      + poly(cx, [[0, 0, 0], [6, 0, 0], [6, 0, h], [0, 0, h]], 'oklch(0.94 0.055 var(--ph))') + poly(cx, [[0, 0, 0], [0, 6, 0], [0, 6, h], [0, 0, h]], 'oklch(0.89 0.06 var(--h))')
      + `<path d="M${P(at(cx, 0, 6, h))}L${P(at(cx, 0, 0, h))}L${P(at(cx, 6, 0, h))}M${P(at(cx, 0, 0, h))}L${P(at(cx, 0, 0, 0))}" fill="none" stroke="${EDGE}" stroke-width=".9"/>`
      + `<g stroke="${EDGE}" stroke-width=".5" opacity=".35">${[1, 2, 3, 4, 5].map(k => `<path d="M${P(at(cx, k, 0))}L${P(at(cx, k, 6))}M${P(at(cx, 0, k))}L${P(at(cx, 6, k))}"/>`).join('')}</g>`
      + poly(cx, [[0, 0, 0], [6, 0, 0], [6, 6, 0], [0, 6, 0]], GO, 'class="lamp"');
    const guide = (cx, x, y, s = 1) => { const [a, b] = at(cx, x + .3, y + .3, .75 * s); return cube(cx, x, y, 0, .6, .6, .75 * s, LIGHT)
      + `<g transform="translate(${a} ${b - .5 * u * s}) scale(${u / 39 * s})"><circle class="glow" r="31" fill="#8fc4bb"/><rect x="-18" y="-18" width="36" height="35" rx="11" fill="${BOT}" stroke="#9cc3bd" stroke-width="1"/><path d="M-6-4V4M6-4V4" stroke="#fff" stroke-width="3.600" stroke-linecap="round"/><path d="M0-18V-24" stroke="#9cc3bd" stroke-width="1.500"/><circle cy="-26" r="2.500" fill="#9cc3bd"/>
        <g class="think"><path d="M20-46h34a8 8 0 0 1 8 8v8a8 8 0 0 1-8 8H30l-8 7v-7h-2a8 8 0 0 1-8-8v-8a8 8 0 0 1 8-8z" fill="#ffffff"/><g fill="var(--e)"><circle cx="27" cy="-34" r="2.500"/><circle cx="37" cy="-34" r="2.500"/><circle cx="47" cy="-34" r="2.500"/></g></g></g>`; };
    const dress = (cx, x, y, z) => { const [a, b] = at(cx, x, y, z); return `<g transform="translate(${a} ${b}) scale(${u / 39})"><path d="M0 0V-20" stroke="var(--e)" stroke-width="3"/><ellipse rx="13" ry="5" fill="var(--e)"/><path d="M-9-84Q-12-66-10-56-18-34-19-12 0-4 19-12 18-34 10-56 12-66 9-84L4-88Q0-80-4-88z" fill="${KRAFT}"/><path d="M-10-56Q0-52 10-56" fill="none" stroke="var(--pd)" stroke-width="1.200"/><path d="M-3-50-7-12M4-50 8-12" stroke="var(--pd)" stroke-width=".7" opacity=".7"/></g>`; };
    const mini = (cx, y) => { const p = (dy, z) => P(at(cx, .03, y + dy, z)); return left(cx, y, y + 1, .55, 1.75, '#ffffff', `stroke="${EDGE}" stroke-width=".6"`) + `<path class="alike" d="M${p(.62, 1.55)}L${p(.38, 1.55)}L${p(.38, 1.2)}L${p(.22, .72)}L${p(.78, .72)}L${p(.62, 1.2)}z" fill="${KRAFT}"/>`; };

    const full = cx => shell(cx) + right(cx, .7, 5.3, .35, 1.85, '#ffffff') + right(cx, 1.3, 4.7, 1.15, 1.5, '#fff', `stroke="${BOT}" stroke-width="1.200"`) + [1.3, 2.2, 3.1, 4].map(x => right(cx, x, x + .7, .72, .92, 'oklch(0.85 0.05 var(--h))')).join('')
      + poly(cx, [[1.5, .7, 0], [4.5, .7, 0], [4.5, 2.3, 0], [1.5, 2.3, 0]], 'none', `stroke="${GO}" stroke-width=".9" opacity=".6"`) + guide(cx, 2.7, 1.1, 1.15);
    const pick = [1, 5, 6]; // 아홉 스타일 중 Lace & ruffles 로 남는 셋
    const filter = cx => shell(cx) + right(cx, 3.7, 5.6, .35, 1.85, '#ffffff') + [1.5, 1.15, .8].map((z, i) => right(cx, 3.95, 3.95 + [1.3, 1, 1.15][i], z - .14, z + .08, i ? 'oklch(0.85 0.05 var(--h))' : BOT)).join('')
      + [0, 1, 2].map(k => cube(cx, .4, .45 + k * 1.75, 0, 2.1, .55, .8, WOOD) + [0, 1, 2].map(j => cube(cx, .5 + j * .68, .54 + k * 1.75, .8, .5, .36, .38, LIGHT, pick.includes(k * 3 + j) ? 'class="keep"' : 'class="drop"')).join('')).join('') + guide(cx, 4.4, 1.1, .95);
    const helper = cx => shell(cx) + [.5, 2.1, 3.7].map(y => mini(cx, y)).join('') + cube(cx, 1.35, 1, 0, 1.3, 1.3, .3, WOOD) + dress(cx, 2, 1.65, .3) + guide(cx, 4, 1.1, .8);

    // 바이어가 걷는 길: 왼쪽 앞으로 들어가 방 가운데에 섰다가 오른쪽 앞으로 나온다
    const E = c.map(v => at(v, 3, 6)), S = c.map(v => at(v, 3, 3)), X = c.map(v => at(v, 6, 3)), k = u * 1.5, r = u * .5;
    const into = i => `L${P([S[i][0] - r * .866, S[i][1] + r * .5])}Q${P(S[i])} ${P(S[i])}`, outof = i => `M${P(S[i])}L${P(X[i])}`;
    const join = (a, b) => { const q = Math.min(k, (b[0] - a[0]) * .55); return `C${P([a[0] + q * .866, a[1] + q * .5])} ${P([b[0] - q * .866, b[1] + q * .5])} ${P(b)}`; };
    const from = [small ? -40 : -30, E[0][1] + u * 1.1], to = [(small ? c[2] + W / 2 : W) + 40, X[2][1] + u * 1.1];
    const d = [`M${P(from)}${join([from[0], from[1] - u * .4], E[0])}${into(0)}`, `${outof(0)}${join(X[0], E[1])}${into(1)}`, `${outof(1)}${join(X[1], E[2])}${into(2)}`, `${outof(2)}C${P([X[2][0] + k * .866, X[2][1] + k * .5])} ${P([to[0] - k, to[1]])} ${P(to)}`];

    svg.innerHTML = ''; world = make(svg, small ? '' : c.map(v => `<path d="M${v} 208V${y0 - h * u - 10}" stroke="${EDGE}" stroke-width=".8" stroke-dasharray="3 4"/>`).join(''));
    rooms = [full, filter, helper].map((f, i) => { const g = make(world, f(c[i])); g.setAttribute('class', 'room'); return g; });
    make(world, d.map(p => `<path d="${p}" fill="none" stroke="var(--d)" stroke-width="1.300" stroke-dasharray="2 7" stroke-linecap="round" opacity=".7"/>`).join(''));
    legs = d.map(p => { const e = document.createElementNS(NS, 'path'); e.setAttribute('d', p); return { e, l: e.getTotalLength() }; });
    buyer = make(world, `<g transform="scale(${u / 39})"><ellipse rx="13" ry="5.500" fill="#0002"/><path d="M-11-3Q-13-30-7-38-3-42 0-42T7-38Q13-30 11-3 0 3-11-3z" fill="#f59693"/><path d="M-6-37Q0-31 6-37" fill="none" stroke="#ffffff" stroke-width="1.200"/><circle cy="-51" r="8" fill="${KRAFT}"/><path d="M-8-52Q-8-61 0-61T8-52Q3-56-8-52z" fill="${INK}"/><path d="M8-26 12-14" stroke="${KRAFT}" stroke-width="1.500"/><path d="M7-15h11v12H7z" fill="${GO}"/></g>`);
    shown = ''; place();
  };

  // 걷기와 대화를 번갈아. 대화는 물어보고(THINK) 답을 듣는다
  const T = [6, 6.4, 8.5, 6.4, 8.5, 6.4, 6.5], SUM = T.reduce((p, q) => p + q), THINK = 2;
  let clock = 5, paused = false, last = 0, shown = '';
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  const moving = () => !calm.matches && !paused;
  const place = () => {
    let t = clock % SUM, k = 0; while (t > T[k]) t -= T[k++];
    const talk = k % 2, f = t / T[k], n = k >> 1, leg = legs[n], p = talk ? leg.e.getPointAtLength(leg.l) : leg.e.getPointAtLength(leg.l * ease(f));
    buyer.setAttribute('transform', `translate(${p.x} ${p.y})`);
    // 모바일에서는 바이어를 따라 화면이 옆으로 간다. 처음으로 돌아갈 때만 살짝 어두워진다
    world.setAttribute('transform', `translate(${-clamp(p.x - W / 2, 0, span)} 0)`);
    world.setAttribute('opacity', small ? Math.min(clamp(k === 0 ? t / 1.2 : 1), clamp(k === 6 ? (T[6] - t) / 1.2 : 1)) : 1);
    const on = talk ? n : -1, card = talk ? n : k === 0 ? 0 : k === 6 ? 2 : f < .5 ? n - 1 : n, key = [on, card, talk && t < THINK].join();
    if (key === shown) return; shown = key;
    rooms.forEach((r, i) => { r.classList.toggle('on', i === on); r.classList.toggle('wait', i === on && t < THINK); r.classList.toggle('done', i === on && t >= THINK); });
    cards.forEach((r, i) => r.classList.toggle('now', i === card));
  };
  let near = true;
  const tick = ms => {
    if (!moving() || !near) { last = 0; return; }
    clock += last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; place(); requestAnimationFrame(tick);
  };
  const go = () => { btn.hidden = calm.matches; btn.textContent = paused ? 'Resume motion' : 'Pause motion'; if (!last) requestAnimationFrame(tick); };
  btn.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('map-paused', paused ? '1' : '0'); } catch (e) { /* 저장을 막은 브라우저 */ } go(); });
  if (calm.matches || paused) clock = 10; // 멈춘 상태에서는 첫 번째 방에서 답을 듣는 장면
  new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }).observe(box);
  draw(); go();

  /* ---------- 의사결정의 복도 ---------- */
  const body = document.querySelector('.c-decisions .body'), stops = [...body.querySelectorAll('.decision')], hall = document.createElementNS(NS, 'svg');
  hall.setAttribute('aria-hidden', 'true'); body.prepend(hall);
  let walk, person, ys = [], top = 0, end = 0, pos = null, busy = false;
  const lay = () => {
    const o = body.getBoundingClientRect().top, s = innerWidth <= 640, a = s ? 8 : 5, b = s ? 28 : 33, m = (a + b) / 2, g = s ? 13 : 17;
    ys = stops.map(e => e.querySelector('header').getBoundingClientRect().top - o + (s ? 14 : 21)); end = body.clientHeight - 10; top = Math.max(20, ys[0] - 90);
    // 평면도: 벽 두 줄, 결정마다 문이 하나. 지나가면 문이 열린다
    let wall = `M${a} ${top}V${end}M${b} ${top}`; ys.forEach(y => { wall += `V${y - g}M${b} ${y + g}`; }); wall += `V${end}`;
    hall.innerHTML = `<path d="M${a} ${top}H${b}V${end}H${a}z" fill="#ffffff"/><path d="${wall}" fill="none" stroke="var(--e)" stroke-width="1.400"/><path d="M${m} ${top}V${end}" stroke="var(--e)" stroke-width="1" stroke-dasharray="1 7" stroke-linecap="round"/><path class="walked" d="M${m} ${top}V${top}" stroke="${GO}" stroke-width="1.800" stroke-dasharray="1 7" stroke-linecap="round"/>
      ${ys.map(y => `<g class="door" style="transform-origin:${b}px ${y - g}px"><path d="M${b} ${y - g}V${y + g}" stroke="var(--d)" stroke-width="2" stroke-linecap="round"/></g>${s ? '' : `<path d="M${b} ${y + g}A${2 * g} ${2 * g} 0 0 0 ${b + 2 * g * .94} ${y - g + 2 * g * .34}" fill="none" stroke="var(--e)" stroke-width=".7" stroke-dasharray="2 3"/>`}`).join('')}`;
    walk = hall.querySelector('.walked'); walk.m = m;
    // 위에서 본 바이어: 어깨와 머리
    person = make(hall, `<g transform="scale(${s ? .75 : 1})"><ellipse rx="10" ry="5.500" fill="#f59693"/><circle r="4.600" fill="${KRAFT}"/><path d="M-4.600 0A4.600 4.600 0 0 1 4.600 0Q0-2-4.600 0z" fill="${INK}"/></g>`);
    pos = null; aim();
  };
  const aim = () => { if (!busy) { busy = true; requestAnimationFrame(step); } };
  const step = () => {
    busy = false;
    const want = clamp(innerHeight * .42 - body.getBoundingClientRect().top, top, end - 8);
    pos = pos === null || !moving() || Math.abs(want - pos) > innerHeight * 2 ? want : pos + (want - pos) * .1;
    person.setAttribute('transform', `translate(${walk.m} ${pos})`); walk.setAttribute('d', `M${walk.m} ${top}V${pos}`);
    stops.forEach((s, i) => { const on = ys[i] <= pos + 24; s.classList.toggle('passed', on); hall.querySelectorAll('.door')[i].classList.toggle('open', on); });
    if (Math.abs(want - pos) > .4) aim();
  };
  addEventListener('scroll', aim, { passive: true });
  let wait; const again = () => { clearTimeout(wait); wait = setTimeout(() => { if (box.clientWidth !== W) draw(); lay(); }, 120); };
  addEventListener('resize', again); new ResizeObserver(again).observe(body);
  calm.addEventListener('change', go); lay();
})();
