// 서류함 테마: 주문서를 확정하고, 배송으로 나누어 배송마다 탭이 있는 서류철에 넣는다
(() => {
  const { make, ease, clamp, part } = CT, GO = 'var(--m)', EDGE = 'oklch(0.76 0.09 var(--h))', PAPER = '#ffffff', LINE = 'oklch(0.86 0.05 var(--h))', TRAY = 'var(--p)';
  const box = document.querySelector('.file-map'), svg = box.querySelector('svg'), $ = s => box.querySelector(s), cards = [...box.querySelectorAll('.file-card')];
  // 주문서 한 장. 아래 가운데가 (0,0)
  const slip = `<path d="M-44-112H34L44-102V0H-44z" fill="${PAPER}" stroke="oklch(0.55 0.08 var(--h))" stroke-width=".8"/><path d="M34-112V-102H44z" fill="var(--g3)"/><path d="M-34-98H2" stroke="var(--p)" stroke-width="3.500"/><g stroke="${LINE}" stroke-width="2">${[0, 1, 2, 3].map(i => `<path d="M-34 ${-80 + i * 15}H${[14, 20, 8, 16][i]}M28 ${-80 + i * 15}H34"/>`).join('')}</g><g class="stamp" transform="translate(14 -66) rotate(-12)"><circle r="17" fill="none" stroke="#dc5d63" stroke-width="2"/><path d="M-7 0-2 6 8-6" fill="none" stroke="#dc5d63" stroke-width="2.600" stroke-linecap="round" stroke-linejoin="round"/></g>`;
  const strip = `<path d="M-19-62H19V0H-19z" fill="${PAPER}" stroke="oklch(0.55 0.08 var(--h))" stroke-width=".8"/><path d="M-12-52H6" stroke="var(--p)" stroke-width="3"/><path d="M-12-40H12M-12-31H8" stroke="${LINE}" stroke-width="2"/>`;
  const TABS = ['SHP-1', 'SHP-2', 'SHP-3', 'SHP-6'];
  // 확정, 옮기기, 나누기, 넣기, 새 주문
  const A = 3, B = 5, C = 2.4, D = 6.5, E = 5, SUM = A + B + C + D + E;
  let k, c, base, view, world, a, b, strips, shown, cam;

  const draw = ({ W, H, small }) => {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); view = W; k = small ? 1.05 : clamp(W / 1280, .8, 1.2); base = small ? 402 : 440;
    c = small ? [W * .5, W * 1.5, W * 2.5] : [.185 * W, .5 * W, .815 * W]; const end = small ? 3 * W : W, dw = small ? W / 2 : W / 6;
    const tray = x => `<path d="M${x - 66 * k} ${base}V${base - 40 * k}H${x + 66 * k}V${base}z" fill="${TRAY}"/><path d="M${x - 66 * k} ${base - 40 * k}H${x + 66 * k}" stroke="var(--pd)" stroke-width="1.500"/><rect x="${x - 20 * k}" y="${base - 27 * k}" width="${40 * k}" height="${13 * k}" rx="2" fill="#ffffff"/>`;
    const back = x => `<path d="M${x - 66 * k} ${base}V${base - 66 * k}H${x + 66 * k}V${base}z" fill="var(--pd)"/>`;
    svg.innerHTML = ''; world = make(svg, `<path d="M-10 ${base}H${end + 10}V${H + 10}H-10z" fill="var(--g2)"/><path d="M-10 ${base}H${end + 10}V${base + 9}H-10z" fill="var(--g3)"/>
      <g fill="none" stroke="${EDGE}" stroke-width=".7">${Array.from({ length: Math.ceil(end / dw) }, (_, i) => `<rect x="${i * dw + 9}" y="${base + 24}" width="${dw - 18}" height="${H - base + 20}" rx="3"/><rect x="${(i + .5) * dw - 24}" y="${base + 42}" width="48" height="16" rx="2"/><path d="M${(i + .5) * dw - 17} ${base + 74}h34" stroke-width="3" stroke-linecap="round"/>`).join('')}</g>${back(c[0])}`);
    a = [3, 2, 1, 0].map(() => make(world, `<g transform="scale(${k})">${slip}</g>`)).reverse(); make(world, tray(c[0]) + back(c[1]));
    b = [4, 3, 2, 1, 0].map(() => make(world, `<g transform="scale(${k})">${slip}</g>`)).reverse(); make(world, tray(c[1]));
    // 서류철: 뒤에서 앞으로, 탭은 왼쪽에서 오른쪽으로 어긋나게
    strips = []; [3, 2, 1, 0].forEach(i => {
      const x = c[2] - 92 * k, y = base - i * 27 * k, tx = x + (6 + i * 44) * k; strips[i] = make(world, `<g transform="scale(${k})">${strip}</g>`); strips[i].to = [tx + 20 * k, y - 62 * k];
      make(world, `<g class="folder"><path d="M${x} ${y}V${y - 92 * k}H${tx - 4 * k}L${tx} ${y - 108 * k}H${tx + 40 * k}L${tx + 44 * k} ${y - 92 * k}H${x + 184 * k}V${y}z" fill="${['#ffc2c9', '#f7e59f', '#b1e7c2', '#d7c8f6'][i]}" stroke="oklch(0.55 0.08 var(--h))" stroke-width=".9"/><text x="${tx + 20 * k}" y="${y - 95 * k}" text-anchor="middle" font-size="${10.5 * k}" font-weight="600" fill="var(--k)">${TABS[i]}</text></g>`);
    });
    shown = ''; cam = undefined;
  };
  // 서류함 안의 자리: 0이 맨 앞
  const slot = (n, i) => [c[n] + (i * 5 - 8) * k, base - (8 + i * 11) * k];
  const set = (g, [x, y], o = 1, r = 0) => { g.setAttribute('transform', `translate(${x} ${y}) rotate(${r})`); g.setAttribute('opacity', o); };
  const fly = (p, q, f, up) => [p[0] + (q[0] - p[0]) * ease(f), p[1] + (q[1] - p[1]) * ease(f) - Math.sin(Math.PI * ease(f)) * up];
  const place = clock => {
    const t = clock % SUM, t1 = A, t2 = A + B, t3 = t2 + C, t4 = t3 + D, go = part(t, t1, B), shift1 = ease(part(t, t1 + 1.5, 2.5)), out = part(t, t3, 3), shift2 = ease(part(t, t3 + 1, 2.5));
    // 1단계: 맨 앞 주문서에 확정 도장을 찍고 다음 함으로 보낸다. 빈자리에는 새 주문이 들어온다
    a.forEach((g, i) => { if (i === 0) set(g, slot(0, 0), go > 0 ? 0 : 1); else if (i < 3) set(g, slot(0, i - shift1)); else set(g, fly([-80, base - 40], slot(0, 2), part(t, t4, 4), 60 * k), t > t4 ? 1 : 0); });
    const st = part(t, 1.3, .5), s0 = a[0].querySelector('.stamp'); s0.setAttribute('transform', `translate(14 -66) rotate(-12) scale(${1.6 - .6 * ease(st)})`); s0.setAttribute('opacity', st); a.slice(1).forEach(g => g.querySelector('.stamp').setAttribute('opacity', 0));
    // 2단계: 맨 앞 주문서를 들어 올려 배송 네 개로 나눈다
    const lift = ease(part(t, t2 + .4, 1.4)) * 74 * k, cut = part(t, t2 + 1.6, .8);
    b.forEach((g, i) => { if (i === 0) { const p = slot(1, 0); set(g, [p[0], p[1] - lift], cut >= 1 ? 0 : 1 - cut); } else if (i < 4) set(g, slot(1, i - shift2)); else set(g, go < 1 ? fly(slot(0, 0), slot(1, 4), go, 120 * k) : slot(1, 4 - shift2), go > 0 ? 1 : 0, Math.sin(go * Math.PI * 2) * 3); });
    const o = slot(1, 0);
    strips.forEach((g, i) => { const f = part(t, t3 + i * .9, 3.4), from = [o[0] + (-31.5 + i * 21) * k + (i - 1.5) * 22 * k * ease(cut), o[1] - lift - 40 * k]; set(g, fly(from, g.to, f, 90 * k), cut * (1 - part(t, SUM - 1.6, 1.2)) * (i > 3 ? 0 : 1)); });
    // 모바일에서는 일하는 자리를 따라 옆으로 간다
    const x = t < t1 ? c[0] : t < t2 ? c[0] + (c[1] - c[0]) * ease(go) : t < t3 ? c[1] : t < t4 ? c[1] + (c[2] - c[1]) * ease(part(t, t3, 4)) : c[2] + (c[0] - c[2]) * ease(part(t, t4 + .8, 2.4));
    world.setAttribute('transform', `translate(${innerWidth <= 960 ? view / 2 - x : 0} 0)`);
    const n1 = t < t1 ? 3 : t < t4 + 4 ? 2 : 3, n2 = t < t2 ? 4 : t < t3 ? 5 : 4, now = t < t1 + B * .5 ? 0 : t < t3 + 1.6 ? 1 : t < t4 + 2 ? 2 : 0, key = [n1, n2, now].join();
    if (key === shown) return; shown = key; $('.n1').textContent = n1; $('.n2').textContent = n2; cards.forEach((e, i) => e.classList.toggle('now', i === now));
  };
  CT.stage(box, { start: 0, still: A + B * .5, draw, place });

  /* 의사결정: 서류철의 옆면. 클립이 읽는 곳을 따라간다 */
  CT.gutter({
    draw: (s, { ys, top, end, small }) => {
      const x = small ? 14 : 20;
      s.innerHTML = `<path d="M${x} ${top}V${end}" stroke="var(--g3)" stroke-width="7"/><path class="run" stroke="${GO}" stroke-width="7" d=""/><path d="M${x + 6} ${top}V${end}M${x + 10} ${top}V${end}" stroke="var(--g3)" stroke-width="1"/>${small ? '' : ys.map(y => `<path d="M${x + 10} ${y}H44" stroke="${EDGE}" stroke-width="1"/>`).join('')}`;
      s.car = make(s, `<path d="M${x - 9}-8V12A6 6 0 0 0 ${x + 3} 12V-14A9 9 0 0 0 ${x - 15 + 0}-14V10" transform="translate(4 0) scale(1)" fill="none" stroke="var(--d)" stroke-width="2" stroke-linecap="round"/>`);
    },
    move: (s, p, { top, small }) => { s.car.setAttribute('transform', `translate(0 ${p})`); s.querySelector('.run').setAttribute('d', `M${small ? 14 : 20} ${top}V${p}`); },
  });
})();
