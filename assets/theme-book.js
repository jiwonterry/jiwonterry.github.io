// 책과 교정지 테마: 책장을 넘기다가 사진 속 상품을 골라 바로 주문한다
(() => {
  const { make, ease, clamp, part } = CT, GO = 'var(--m)', EDGE = 'var(--e)';
  const box = document.querySelector('.book-map'), svg = box.querySelector('svg'), $ = s => box.querySelector(s), book = $('.book'), leaf = $('.leaf');
  const imgs = [...box.querySelectorAll('.stock img')].map(i => i.src), rows = [...box.querySelectorAll('.list .u-row')], thumbs = [...box.querySelectorAll('.bag .th')], pins = [...box.querySelectorAll('.pin')];
  // 펼침면 셋: 마지막 면의 오른쪽 사진에서 주문한다
  const S = [[0, 1], [2, 3], [4, 5]], HOLD = [3.4, 3.4, 12.5], FLIP = 3.6, SUM = HOLD.reduce((p, c) => p + c) + FLIP * 3;
  let lines = [], shown = '', small;
  const draw = ctx => {
    const { W } = ctx; small = ctx.small;
    const pw = small ? Math.min((W - 56) / 2, 230) : Math.min(300, W * .205), ph = pw * 4 / 3, cx = small ? W / 2 : W * .355, top = small ? 26 : 44, list = $('.list-card'), bag = $('.bag-card');
    book.style.cssText = `left:${cx - pw}px;top:${top}px;width:${pw * 2}px;height:${ph}px`;
    if (small) { list.style.top = top + ph + 34 + 'px'; bag.style.top = top + ph + 34 + list.offsetHeight + 12 + 'px'; box.style.height = top + ph + 34 + list.offsetHeight + bag.offsetHeight + 84 + 'px'; }
    else { list.style.top = top + 4 + 'px'; bag.style.top = top + 4 + list.offsetHeight + 18 + 'px'; box.style.height = top + ph + 96 + 'px'; }
    const H = box.clientHeight, l = cx - pw, r = cx + pw, b = top + ph, g = 9, n = small ? 12 : 22;
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
    const reg = (x, y) => `<g transform="translate(${x} ${y})"><circle r="5.500"/><path d="M-9 0H9M0-9V9"/></g>`;
    // 재단선, 맞춤표, 색 막대
    svg.innerHTML = `<g fill="none" stroke="${EDGE}" stroke-width=".9">${[[l, top, -1, -1], [r, top, 1, -1], [l, b, -1, 1], [r, b, 1, 1]].map(([x, y, i, j]) => `<path d="M${x + i * g} ${y}h${i * n}M${x} ${y + j * g}v${j * Math.min(n, 15)}"/>`).join('')}${small ? '' : reg(cx, top - 18) + reg(l - 26, top + ph / 2)}</g>${small ? '' : ['#90cdf1', GO, '#f3de90', '#95cf96', '#c5b3ea'].map((f, i) => `<rect x="${cx - 40 + i * 16}" y="${b + 20}" width="16" height="9" fill="${f}"/>`).join('')}`;
    const o = box.getBoundingClientRect();
    lines = small ? [] : pins.map((p, i) => {
      const x = cx + pw * parseFloat(p.style.left) / 100, y = top + ph * parseFloat(p.style.top) / 100, q = rows[i].getBoundingClientRect(), ex = q.left - o.left - 8, ey = q.top - o.top + q.height / 2;
      const e = make(book.over || (book.over = $('.over')), `<path d="M${x + 11} ${y}C${x + 90} ${y} ${ex - 90} ${ey} ${ex} ${ey}" fill="none" stroke="${GO}" stroke-width="1.300"/><circle cx="${ex}" cy="${ey}" r="3" fill="${GO}"/>`); return e;
    });
    if (book.over) { book.over.setAttribute('viewBox', `0 0 ${W} ${H}`); book.over.replaceChildren(...lines); }
    lines.forEach(e => { const p = e.firstChild; p.len = p.getTotalLength(); p.setAttribute('stroke-dasharray', p.len); }); shown = '';
  };
  const place = clock => {
    let t = clock % SUM, n = 0, f = 0; for (; n < 3; n++) { if (t < HOLD[n]) break; t -= HOLD[n]; if (t < FLIP) { f = Math.max(1e-4, t / FLIP); break; } t -= FLIP; }
    n = Math.min(n, 2); const next = (n + 1) % 3, e = ease(ease(f)), key = n + (f ? 'f' : '');
    if (key !== shown) {
      shown = key; const put = (s, i) => { if ($(s).src !== imgs[i]) $(s).src = imgs[i]; };
      put('.left', S[n][0]); put('.right', f ? S[next][1] : S[n][1]); leaf.hidden = !f; if (f) { put('.front', S[n][1]); put('.back', S[next][0]); }
    }
    leaf.style.transform = `rotateY(${-180 * e}deg)`; leaf.style.setProperty('--shade', Math.sin(Math.PI * e) * .34); book.style.setProperty('--cast', f ? Math.sin(Math.PI * e) * .22 : 0);
    // 사진 속 상품, 상품 목록, 장바구니 순서로
    const on = n === 2 && !f, u = on ? t : -1, gone = on ? part(t, HOLD[2] - 1, .9) : 1;
    pins.forEach((p, i) => { p.style.opacity = on ? part(u, .6 + i * .9, .7) * (1 - gone) : 0; });
    lines.forEach((l, i) => { const v = part(u, 1.1 + i * .9, 1.3); l.firstChild.setAttribute('stroke-dashoffset', l.firstChild.len * (1 - ease(v))); l.lastChild.setAttribute('opacity', v >= 1 ? 1 : 0); l.setAttribute('opacity', 1 - gone); });
    rows.forEach((r, i) => r.classList.toggle('hit', on && u > 2 + i * .9)); thumbs.forEach((r, i) => r.classList.toggle('in', on && u > 5.4 + i * .8));
    $('.list-card').classList.toggle('now', on && u > 1.6); $('.bag-card').classList.toggle('now', on && u > 5.2); $('.bag .u-btn').classList.toggle('ready', on && u > 8);
  };
  CT.stage(box, { start: HOLD[0] + FLIP + 1.4, still: HOLD[0] + HOLD[1] + FLIP * 2 + 9.5, draw, place });
  document.fonts && document.fonts.ready.then(() => dispatchEvent(new Event('resize')));

  /* 의사결정: 책갈피 끈이 읽은 만큼 내려온다 */
  CT.gutter({
    draw: (s, { ys, top, end, small }) => {
      const x = small ? 16 : 20;
      s.innerHTML = `<path d="M${x} ${top}V${end}" stroke="var(--e)" stroke-width="1"/>${ys.map(y => `<path d="M${x - 9} ${y}H${small ? x + 9 : 44}" stroke="${EDGE}" stroke-width=".9"/>`).join('')}<path class="run" fill="${GO}" d=""/>`;
    },
    move: (s, p, { top, small }) => { const x = small ? 16 : 20, w = small ? 3.5 : 5; s.querySelector('.run').setAttribute('d', `M${x - w} ${top}H${x + w}V${p + 12}L${x} ${p + 5}L${x - w} ${p + 12}z`); },
  });
})();
