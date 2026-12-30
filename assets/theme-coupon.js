// 쿠폰 테마: 뜯은 쿠폰이 벤더별 상자 위에서 기다리다가, 한 벤더가 기준선에 닿으면 붙는다. 상자가 빠지면 떨어져 고리에 걸린다
(() => {
  const { make, ease, clamp, part } = CT, GO = 'var(--p)', INK = 'var(--pd)', POST = '#e5b562';
  const box = document.querySelector('.coupon-map'), svg = box.querySelector('svg'), cards = [...box.querySelectorAll('.coupon-card')], state = box.querySelector('.state');
  const BW = 84, BH = 42, CW = 96, CH = 44;
  // 쿠폰 한 장. 가운데가 (0,0)
  const ticket = (text, fill = GO) => `<path d="M${-CW / 2} ${-CH / 2}H${CW / 2}V-6A6 6 0 0 0 ${CW / 2} 6V${CH / 2}H${-CW / 2}V6A6 6 0 0 0 ${-CW / 2}-6z" fill="${fill}" stroke="${INK}" stroke-width=".9"/><path d="M${CW / 2 - 20} ${-CH / 2 + 5}V${CH / 2 - 5}" stroke="${INK}" stroke-width="1" stroke-dasharray="3 3"/><text x="-9" y="5" text-anchor="middle" font-size="15" font-weight="600" fill="var(--k)">${text}</text>`;
  // 벤더 상자. 아래 가운데가 (0,0)
  const parcel = name => `<path d="M${-BW / 2} ${-BH}H${BW / 2}V0H${-BW / 2}z" fill="#ace7cc" stroke="#459173" stroke-width=".9"/><path d="M-7 ${-BH}H7V${-BH + 12}H-7z" fill="#81cdac"/><text x="${-BW / 2 + 9}" y="-9" font-size="13" font-weight="600" fill="var(--k)">${name}</text>`;
  // 뜯기, 기다리기, 상자 담기, 적용, 상자 빼기, 고리에 걸기
  const TEAR = 1.4, FLY = 2.2, ADD = 5.2, ON = 8.2, OFF = 13.2, HANG = 15, BACK = 21.4, SUM = 23.6;
  let k, base, view, c, world, coupon, last, third, limit, gap, shown;

  const draw = ({ W, H, small }) => {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); view = W; k = small ? 1 : clamp(W / 1280, .8, 1.2); base = small ? 410 : 452;
    c = small ? [W * .5, W * 1.5, W * 2.5] : [.185 * W, .5 * W, .815 * W]; const end = small ? 3 * W : W; gap = 104 * k;
    const at = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`, top = base - (3 * BH - 5) * k;
    svg.innerHTML = '';
    world = make(svg, `<path d="M-10 ${base}H${end + 10}V${H + 10}H-10z" fill="var(--g2)"/><path d="M-10 ${base}H${end + 10}V${base + 8}H-10z" fill="var(--g3)"/>
      ${at(c[0], base, `<path d="M0 0V-196M-34 0H34" stroke="${POST}" stroke-width="5" stroke-linecap="round"/><path d="M-54-196H54" stroke="${POST}" stroke-width="6" stroke-linecap="round"/>`)}
      ${at(c[2], base, `<path d="M58 0V-176H-28M24 0H92" fill="none" stroke="${POST}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M-20-176V-134" stroke="var(--e)" stroke-width="1.2"/>`)}`);
    // 쿠폰첩: 보유한 쿠폰은 두 장이고 아래 장을 뜯는다
    make(world, at(c[0], base - 172 * k, ticket('$75 Off', 'var(--pl)')));
    last = make(world, at(c[0], base - (172 - CH) * k, ticket('$50 Off')));
    const pile = (n, x, count) => Array.from({ length: count }, (_, i) => at(x, base - i * BH * k, parcel(n))).join('');
    make(world, pile('A', c[1] - gap, 2) + pile('B', c[1], 2) + pile('C', c[1] + gap, 1));
    third = make(world, `<g transform="scale(${k})">${parcel('A')}</g>`);
    const l = c[1] - gap - 58 * k, r = c[1] + gap + 58 * k;
    limit = make(world, `<path class="limit" d="M${l} ${top}H${r}" stroke="oklch(0.62 0.1 var(--h))" stroke-width="1.4" stroke-dasharray="6 5"/><text class="limit-text" x="${r}" y="${top - 9}" text-anchor="end" font-size="13" fill="var(--s)">$300 Minimum Order</text>`);
    coupon = make(world, `<g transform="scale(${k})">${ticket('$50 Off')}</g>`); shown = '';
  };
  const set = (g, [x, y], o = 1, r = 0) => { g.setAttribute('transform', `translate(${x} ${y}) rotate(${r})`); g.setAttribute('opacity', o); };
  const mix = (p, q, f, up = 0) => [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f - Math.sin(Math.PI * f) * up];
  const place = clock => {
    const t = clock % SUM, ax = c[1] - gap, home = [c[0], base - (172 - CH) * k], loose = [home[0] + 10 * k, home[1] + 20 * k], wait = [ax, base - 200 * k], stuck = [ax, base - (3 * BH + CH / 2) * k], hook = [c[2] - 20 * k, base - 112 * k];
    const tear = ease(part(t, TEAR, .8)), fly = ease(part(t, FLY, 2.6)), on = ease(part(t, ON, 1.1)), off = ease(part(t, OFF, 1.1)), hang = ease(part(t, HANG, 3.2)), fade = part(t, BACK, 1.2);
    // 뜯은 자리는 마지막에 새 쿠폰으로 채워진다
    last.setAttribute('opacity', t < TEAR ? 1 : fade);
    let p = mix(home, loose, tear), r = 9 * tear;
    if (fly > 0) { p = mix(loose, wait, fly, 24 * k); r = 9 * (1 - fly); }
    if (fly === 1 && on === 0) p = [wait[0], wait[1] + Math.sin((t - FLY - 2.6) * 1.6) * 2.5 * k];
    if (on > 0) p = mix(wait, stuck, on);
    if (off > 0) p = mix(stuck, wait, off);
    if (hang > 0) p = mix(wait, hook, hang, 26 * k);
    set(coupon, p, t < TEAR ? 0 : 1 - fade, r);
    // A의 세 번째 상자: 왼쪽에서 들어오고, 뺄 때 같은 길로 나간다
    const come = ease(part(t, ADD, 2.4)), leave = ease(part(t, OFF + .7, 2.2)), f = come * (1 - leave);
    set(third, mix([ax - 130 * k, base - 2 * BH * k - 14 * k], [ax, base - 2 * BH * k], f), clamp(f * 1.8));
    const met = t > ADD + 2.3 && t < OFF + .8, now = t < FLY + 1.3 ? 0 : t < HANG + 1.2 ? 1 : t < BACK + 1.4 ? 2 : 0, applied = t > ON + .9 && t < OFF + .3;
    // 모바일에서는 쿠폰을 따라 옆으로 간다
    const x = t < HANG ? c[0] + (c[1] - c[0]) * fly : t < BACK + 1 ? c[1] + (c[2] - c[1]) * hang : c[2] + (c[0] - c[2]) * ease(part(t, BACK + 1, 1.2));
    world.setAttribute('transform', `translate(${innerWidth <= 960 ? view / 2 - x : 0} 0)`);
    const key = [met, now, applied].join(); if (key === shown) return; shown = key;
    limit.classList.toggle('met', met); state.textContent = applied ? 'Coupon Applied!' : 'You have 2 coupons';
    cards.forEach((e, i) => e.classList.toggle('now', i === now));
  };
  CT.stage(box, { start: 0, still: 11, draw, place });

  /* 의사결정: 절취선. 가위가 읽는 곳까지 자르며 내려간다 */
  CT.gutter({
    draw: (s, { top, end, small }) => {
      const x = small ? 14 : 20;
      s.innerHTML = `<path class="rest" stroke="var(--e)" stroke-width="1.6" stroke-dasharray="6 6" d=""/><path class="run" stroke="${GO}" stroke-width="1.2" fill="none" d=""/>`;
      const half = d => `<g class="half"><path d="M0 0 ${d * 1.5} 19" stroke="var(--d)" stroke-width="3" stroke-linecap="round"/><path d="M0 0 ${-d * 4}-9" stroke="var(--d)" stroke-width="2.4"/><circle cx="${-d * 6}" cy="-14" r="5" fill="none" stroke="var(--d)" stroke-width="2.2"/></g>`;
      s.car = make(s, half(1) + half(-1) + `<circle r="1.8" fill="var(--pd)"/>`); s.cut = x;
    },
    move: (s, p, { top, end }) => {
      const x = s.cut, a = 9 + 7 * Math.sin(p / 26), h = s.car.querySelectorAll('.half');
      s.car.setAttribute('transform', `translate(${x} ${p})`); h[0].setAttribute('transform', `rotate(${-a})`); h[1].setAttribute('transform', `rotate(${a})`);
      s.querySelector('.rest').setAttribute('d', `M${x} ${p + 22}V${end}`); s.querySelector('.run').setAttribute('d', p - top > 30 ? `M${x - 3} ${top}V${p - 26}L${x} ${p}L${x + 3} ${p - 26}V${top}` : '');
    },
  });
})();
