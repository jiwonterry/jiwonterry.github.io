// 옷걸이 레일 테마: FashionGo 상품 하나의 옵션 6개가 레일을 타고 Shopify 상품 두 개로 나뉘어 연결된다
(() => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const GO = 'var(--m)', KRAFT = 'var(--p)', INK = 'var(--k)', WALL = 'var(--g2)', FLOOR = 'oklch(0.85 0.07 var(--h))', EDGE = 'var(--e)', RAIL = 'oklch(0.56 0.1 var(--h))';
  const make = (p, html) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.append(g); return g; };
  const ease = t => (1 - Math.cos(Math.PI * t)) / 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- 상단 레일 ---------- */
  const box = document.querySelector('.rail-map'), svg = box.querySelector('svg'), btn = box.querySelector('button'), $ = s => box.querySelector(s);
  // 옵션 6개는 hero.html 의 <variant> 줄에서 온다: [색상, 사이즈, Shopify SKU, FASHIONGO SKU]
  const V = JSON.parse(box.dataset.variants);
  const BODY = 'M-10 15-26 21Q-31 24-33 32L-41 82-31 85-25 52V116H25V52L31 85 41 82 33 32Q31 24 26 21L10 15Q0 24-10 15z';
  const HANGER = `<path d="M-24 22 0 11 24 22M0 11V6.500a3.800 3.800 0 1 0-3.800-3.800" fill="none" stroke="${RAIL}" stroke-width="1.300" stroke-linecap="round"/>`;
  // 레일에 걸리는 자리가 (0,0)
  const shirt = i => `${HANGER}<path d="${BODY}" fill="${i < 3 ? '#ffffff' : 'url(#stripe)'}" stroke="var(--k)" stroke-width=".8"/><path d="M-25 52-28 34M25 52 28 34M0 28V116" stroke="var(--e)" stroke-width=".8" fill="none"/>
    <path d="M-10 15-14 19-6 32 0 25 6 32 14 19 10 15Q0 24-10 15z" fill="${i < 3 ? 'var(--g)' : 'var(--pl)'}" stroke="var(--e)" stroke-width=".7"/><g fill="var(--e)">${[42, 60, 78, 96].map(y => `<circle cx="0" cy="${y}" r="1.300"/>`).join('')}</g>
    <path d="M-13 58V66" stroke="${INK}" stroke-width=".8"/><path d="M-21 70-13 65-5 70V88H-21z" fill="${KRAFT}"/><text x="-13" y="83" text-anchor="middle" font-size="11" font-weight="600" fill="${INK}">${V[i][1]}</text>`;
  const empty = `<path d="${BODY}" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="3 4"/>`;
  const carton = (x, y, w, h) => `<g transform="translate(${x} ${y})"><path d="M0 0V${-h}H${w}V0z" fill="#e3bd8e"/><path d="M${w * .42} ${-h}h${w * .16}v${h * .34}h${-w * .16}z" fill="#eed3ac"/></g>`;

  let W = 0, path, src = [], dst = [], used = [], slots = [], movers = [], scale = 1, flat = 0;
  const draw = () => {
    W = box.clientWidth; const H = box.clientHeight, small = innerWidth <= 960;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    let d, sx, tx, y1, y2, floor, stage;
    const awning = (x, y, w, h, n) => Array.from({ length: n }, (_, i) => `<path d="M${x + i * w / n} ${y}h${w / n}v${h}q${-w / n / 2} ${w / n * .36} ${-w / n} 0z" fill="${i % 2 ? '#ffffff' : 'var(--p)'}"/>`).join('');
    const shop = (x, y, w, bottom, wins, aw) => `<path d="M${x} ${bottom}V${y}H${x + w}V${bottom}z" fill="var(--pl)"/><path d="M${x - 6} ${y}h${w + 12}v-7h${-w - 12}z" fill="oklch(0.66 0.11 var(--h))"/>
      ${wins.map(([a, b]) => `<path d="M${a} ${y + aw + 8}H${b}V${bottom - 24}H${a}z" fill="oklch(0.975 0.01 var(--h))" stroke="oklch(0.66 0.11 var(--h))" stroke-width="1"/><path d="M${a - 5} ${bottom - 24}H${b + 5}v5H${a - 5}z" fill="oklch(0.66 0.11 var(--h))"/>`).join('')}${awning(x, y, w, aw, Math.max(10, Math.round(w / 34)))}`;
    if (!small) {
      scale = clamp(W / 1440, .7, 1.1); y1 = y2 = 306; floor = 512;
      const step = Math.min(.052 * W, 80 * scale), at = c => [-1, 0, 1].map(k => c * W + k * step * 1.050);
      sx = [-2.5, -1.5, -.5, .5, 1.5, 2.5].map(k => .185 * W + k * step); tx = [...at(.69), ...at(.875)];
      const l = sx[0] - 62 * scale, r = sx[5] + 62 * scale, half = step * 1.050 + 50 * scale;
      const a = r + 6, b = .69 * W - half - 30, c = (a + b) / 2, q = (b - a) / 4; // 두 곳 사이에서 가운데가 살짝 처진다
      d = `M${l} ${y1}H${a}C${a + q} ${y1} ${c - q} ${y1 + 34} ${c} ${y1 + 34}S${b - q} ${y1} ${b} ${y1}H${.875 * W + half - 4}`;
      const wins = [[.69 * W - half, .69 * W + half], [.875 * W - half, .875 * W + half]];
      stage = `<path d="M${l - 26} ${floor}V${y1 - 40}H${r + 26}V${floor}z" fill="${WALL}"/>${shop(wins[0][0] - 24, 252, wins[1][1] - wins[0][0] + 48, floor, wins, 26)}
        <path d="M-10 ${floor}H${W + 10}V${H + 10}H-10z" fill="${FLOOR}"/><path d="M-10 ${floor}H${W + 10}" stroke="${EDGE}" stroke-width=".8"/>
        <g stroke="${RAIL}" stroke-width="2.400" stroke-linecap="round" fill="none"><path d="M${l + 8} ${y1}V${floor - 8}M${r - 8} ${y1}V${floor - 8}M${l + 8} ${floor - 34}H${r - 8}M${l - 8} ${floor - 8}h32M${r - 24} ${floor - 8}h32"/></g>
        <g fill="${INK}" stroke="${RAIL}">${[l - 6, l + 22, r - 22, r + 6].map(x => `<circle cx="${x}" cy="${floor - 4}" r="4"/>`).join('')}</g>
        ${carton(sx[0] - 6, floor - 36, 56 * scale, 32 * scale)}${carton(sx[1] + 8, floor - 36, 44 * scale, 24 * scale)}`;
      // 레일을 매단 줄
      stage += `<path d="M${c} ${y1 + 34}V${y1 - 96}" stroke="${EDGE}" stroke-width=".8"/>`;
    } else {
      const step = Math.min(84, (W - 104) / 5); scale = clamp(step / 82, .6, 1); y1 = 196; y2 = y1 + 118 * scale + 92; floor = y2 + 118 * scale + 46;
      sx = [0, 1, 2, 3, 4, 5].map(k => W / 2 - 14 + (k - 2.5) * step);
      const mid = W / 2 - 8, half = Math.min(150, (W / 2 - 28) / 1.9), at = c => [-1, 0, 1].map(k => c + k * half * .56);
      const turn = Math.min(W - 48, sx[5] + step * .5); tx = [...at(mid - half * .96), ...at(mid + half * .96)];
      d = `M${sx[0] - 34} ${y1}H${turn}C${turn + 32} ${y1} ${turn + 32} ${y2} ${turn} ${y2}H${tx[0] - 30}`;
      const wins = [[mid - half * 1.900, mid - 7], [mid + 7, mid + half * 1.900]];
      stage = `${shop(wins[0][0] - 8, y2 - 34, wins[1][1] - wins[0][0] + 16, floor, wins, 14)}<path d="M-10 ${floor}H${W + 10}V${H + 10}H-10z" fill="${FLOOR}"/><path d="M-10 ${floor}H${W + 10}" stroke="${EDGE}" stroke-width=".8"/>`;
    }
    svg.innerHTML = `<defs><pattern id="stripe" width="7" height="10" patternUnits="userSpaceOnUse"><path d="M0 0h7v10H0z" fill="#ffffff"/><path d="M0 0h2.600v10H0z" fill="var(--m)"/></pattern></defs>${stage}<path id="rail" d="${d}" fill="none" stroke="${RAIL}" stroke-width="2" stroke-linecap="round"/>`;
    path = $('#rail'); const len = path.getTotalLength(), pts = Array.from({ length: 1201 }, (_, i) => path.getPointAtLength(len * i / 1200));
    const near = (x, from, to) => { let b = from; for (let i = from; i <= to; i++) if (Math.abs(pts[i].x - x) < Math.abs(pts[b].x - x)) b = i; return len * b / 1200; };
    // 모바일에서는 레일이 한 번 접히므로 위아래를 나눠 찾는다
    const split = small ? pts.findIndex(p => p.y > (y1 + y2) / 2) : 600;
    src = sx.map(x => near(x, 0, split)); dst = tx.map(x => near(x, split, 1200)); flat = len;
    const fix = (x, y) => `translate(${x} ${y}) scale(${scale})`;
    used = sx.map(x => { const g = make(svg, empty); g.setAttribute('transform', fix(x, y1)); return g; });
    slots = tx.map(x => { const g = make(svg, empty); g.setAttribute('transform', fix(x, y2)); return g; });
    movers = V.map((_, i) => make(svg, shirt(i))); shown = ''; place();
  };

  // 옵션 하나: 추천을 확인하고(HOLD) 레일을 타고 간다(GLIDE). 여섯 개가 끝나면 잠시 두었다가 처음으로
  const HOLD = 2.6, GLIDE = 6.8, ONE = HOLD + GLIDE, END = 6, SUM = ONE * 6 + END;
  let clock = ONE * 2, paused = false, last = 0, shown = '';
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  const moving = () => !calm.matches && !paused;
  const place = () => {
    const t = clock % SUM, now = Math.min(5, Math.floor(t / ONE)), over = t >= ONE * 6, f = over ? 1 : clamp((t - now * ONE - HOLD) / GLIDE), linked = over || t - now * ONE >= HOLD;
    // 끝에서만 천천히 사라졌다가 처음 자리에 다시 걸린다
    const fade = over ? clamp((SUM - t) / 1.2) : clamp(t / 1.2);
    movers.forEach((g, i) => {
      const k = i < now ? 1 : i > now ? 0 : f, p = path.getPointAtLength(src[i] + (dst[i] - src[i]) * ease(k)), dir = dst[i] > src[i] ? 1 : -1;
      const turn = innerWidth <= 960 && ease(k) > .5 ? -1 : 1, tilt = k > 0 && k < 1 ? Math.sin(Math.PI * k) * 5 * dir * turn : 0;
      g.setAttribute('transform', `translate(${p.x} ${p.y}) scale(${scale}) rotate(${tilt})`); g.setAttribute('opacity', fade);
    });
    const n = now + (linked ? 1 : 0), landed = over ? 6 : now, key = now + '-' + n + '-' + (f > .5) + over;
    if (key === shown) return; shown = key;
    // 이미 쓴 옵션은 행거에 회색 자리로 남고, 다음에 갈 자리는 밝은 점선이 된다
    used.forEach((g, i) => { g.style.color = 'var(--e)'; g.style.transition = 'opacity 1.2s'; g.style.opacity = i < n ? .9 : 0; });
    slots.forEach((g, i) => { g.style.transition = 'opacity 1.2s, color 1.2s'; g.style.color = i === now ? GO : 'var(--e)'; g.style.opacity = i < landed ? 0 : i === now ? 1 : .6; });
    const [color, size, shop, fg] = V[now], odd = shop !== fg;
    $('.link .status').textContent = linked ? 'Linked' : 'Suggested'; $('.link .status').className = 'tag status ' + (linked ? 'green' : 'cyan');
    box.querySelectorAll('.link .name').forEach(b => { b.textContent = color + ' / ' + size; });
    $('.link .fg').textContent = fg; $('.link .sku').textContent = shop; $('.link .sku').classList.toggle('odd', odd);
    box.querySelectorAll('.linked-n').forEach(c => { c.textContent = n + ' of 6 variants linked'; });
    $('.from').classList.toggle('now', !linked); $('.link').classList.add('now');
    $('.white').classList.toggle('now', now < 3 && f > .5); $('.blue').classList.toggle('now', now > 2 && f > .5);
  };
  let near = true;
  const tick = ms => {
    if (!moving() || !near) { last = 0; return; }
    clock += last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; place(); requestAnimationFrame(tick);
  };
  const go = () => { btn.hidden = calm.matches; btn.textContent = paused ? 'Resume motion' : 'Pause motion'; if (!last) requestAnimationFrame(tick); };
  btn.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('map-paused', paused ? '1' : '0'); } catch (e) { /* 저장을 막은 브라우저 */ } go(); });
  if (calm.matches || paused) clock = ONE * 2 + HOLD + GLIDE * .5; // 멈춘 상태에서는 세 번째 셔츠가 가는 중인 장면
  new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }).observe(box);
  draw(); go();

  /* ---------- 의사결정의 박음질 ---------- */
  const body = document.querySelector('.c-decisions .body'), stops = [...body.querySelectorAll('.decision')], seam = document.createElementNS(NS, 'svg');
  seam.setAttribute('aria-hidden', 'true'); body.prepend(seam);
  const needle = `<path d="M0 26Q-2.600 6-2.600-14-2.600-22 0-22T2.600-14Q2.600 6 0 26z" fill="var(--d)"/><path d="M0-18V-10" stroke="var(--k)" stroke-width="1.600" stroke-linecap="round"/>`;
  let line, clip, pin, len = 0, table = [], pos = null, busy = false;
  const lay = () => {
    const o = body.getBoundingClientRect().top, small = innerWidth <= 640, cx = 20, amp = small ? 4 : 10;
    const ys = stops.map(s => s.querySelector('header').getBoundingClientRect().top - o + 21), end = body.clientHeight - 10, start = Math.max(20, ys[0] - 90);
    let d = `M${cx} ${start}`, y = start, n = 0;
    const span = (end - start) / Math.max(1, Math.round((end - start) / 420));
    while (y < end - 1) { const s = n++ % 2 ? -1 : 1; d += `C${cx + amp * s * 1.6} ${y + span * .33} ${cx + amp * s * 1.6} ${y + span * .67} ${cx} ${y + span}`; y += span; }
    seam.innerHTML = `<clipPath id="sewn"><rect x="-20" y="0" width="120" height="0"/></clipPath><g fill="none" stroke-linecap="round" stroke-dasharray="9 8"><path d="${d}" stroke="var(--e)" stroke-width="1.200"/><path d="${d}" stroke="${GO}" stroke-width="2.200" clip-path="url(#sewn)"/></g>`;
    line = seam.querySelector('g path'); clip = seam.querySelector('rect'); len = line.getTotalLength();
    table = Array.from({ length: 201 }, (_, i) => line.getPointAtLength(len * i / 200).y);
    // 가격표를 박음질에 잇는 짧은 실
    if (!small) make(seam, ys.map(v => { const i = clamp(table.findIndex(t => t >= v), 0, 200), p = line.getPointAtLength(len * i / 200); return `<path d="M${p.x} ${v - 5}Q${(p.x + 49) / 2} ${v + 5} 49 ${v}" fill="none" stroke="var(--e)" stroke-width=".9"/>`; }).join(''));
    pin = make(seam, `<g transform="scale(${small ? .8 : 1})">${needle}</g>`); pos = null; aim();
  };
  const aim = () => { if (!busy) { busy = true; requestAnimationFrame(sew); } };
  const sew = () => {
    busy = false;
    const y = innerHeight * .42 - body.getBoundingClientRect().top;
    let i = table.findIndex(v => v >= y); if (i < 0) i = 200;
    const f = i ? (i - 1 + clamp((y - table[i - 1]) / (table[i] - table[i - 1] || 1))) / 200 : 0, want = len * f;
    pos = pos === null || !moving() || Math.abs(want - pos) > innerHeight * 2 ? want : pos + (want - pos) * .1;
    const p = line.getPointAtLength(pos), q = line.getPointAtLength(Math.min(len, pos + 6)), r = line.getPointAtLength(Math.max(0, pos - 6));
    pin.setAttribute('transform', `translate(${p.x} ${p.y}) rotate(${Math.atan2(q.y - r.y, q.x - r.x) * 180 / Math.PI - 90})`);
    clip.setAttribute('height', Math.max(0, p.y - 16));
    const o = body.getBoundingClientRect().top;
    stops.forEach(s => s.classList.toggle('passed', s.getBoundingClientRect().top - o <= p.y + 24));
    if (Math.abs(want - pos) > .4) aim();
  };
  addEventListener('scroll', aim, { passive: true });
  let wait; const again = () => { clearTimeout(wait); wait = setTimeout(() => { if (box.clientWidth !== W) draw(); lay(); }, 120); };
  addEventListener('resize', again); new ResizeObserver(again).observe(body);
  calm.addEventListener('change', go); lay();
})();
