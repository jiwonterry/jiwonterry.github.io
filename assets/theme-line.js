// 검수대 테마: Shopify에서 온 상품을 검사하고, 고칠 것이 있으면 옆 라인에서 고친 뒤 판매로 보낸다
(() => {
  const { make, ease, clamp, part } = CT, GO = 'var(--m)', INK = '#7cbd89', EDGE = 'var(--e)', LIGHT = 'oklch(0.62 0.11 var(--ph))', OK = '#4ebe7d', NO = '#ed7668';
  const box = document.querySelector('.line-map'), svg = box.querySelector('svg'), $ = s => box.querySelector(s);
  // hero.html의 <item>: 이름, 옵션, 문제, 고칠 곳, 고친 뒤 옵션
  const ITEMS = JSON.parse(box.dataset.items);
  const ICON = ['M-7-12V-6Q-11-3-10 4L-9 13H9L10 4Q11-3 7-6V-12M-7-6Q0 0 7-6', 'M-10-3H10L9 13H-9zM-5-3V-7Q-5-12 0-12T5-7V-3', 'M-6-12H6L11 13H-11zM-6-8H6M-2-8-4 13M3-8 5 13', 'M-5-12-13-7-14 8-9 8-8-2V13H8V-2L9 8 14 8 13-7 5-12 0-6zM0-6V13'];
  const carton = i => `<path d="M-36-54H36V0H-36z" fill="#e3bd8e"/><path d="M-36-54-30-62H30L36-54z" fill="#eed3ac"/><path d="M-36-54H36" stroke="#c39465" stroke-width="1"/><rect x="-20" y="-47" width="40" height="40" rx="2" fill="#ffffff"/><path d="${ICON[i]}" transform="translate(0 -27.500)" fill="none" stroke="var(--k)" stroke-width="1.500" stroke-linejoin="round" stroke-linecap="round"/>
    <g class="mark" transform="translate(33 -56)"><circle class="c" r="10"/><path class="v" d="M-4 0-1 3.500 5-3.500"/><path class="x" d="M0-5V1M0 4.500V5"/></g>`;
  // 시간표: 들어오기 2.4, 검사 2.6, 통과 5 / 내려가기 4.6, 고치기 3.6, 올라가기 6.4
  const IN = 2.4, SCAN = 2.6, PASS = 5, DOWN = 4.6, FIX = 3.6, UP = 6.4, at = []; let sum = 0;
  ITEMS.forEach(v => { at.push(sum); sum += IN + SCAN + (v[2] ? DOWN + FIX : 0); }); const SUM = sum + UP + 5;
  let V, world, xs, step, yb, down, ups = [], boxes = [], done = [], lamps, beam, tool, shown, span, view, k;

  const draw = ({ W, H, small }) => {
    svg.setAttribute('viewBox', `0 0 ${W} ${H}`); V = small ? 1000 : W; view = W; span = V - W; k = small ? .82 : clamp(W / 1440, .74, 1.1);
    yb = small ? 356 : 396; const yd = yb + (small ? 130 : 156 * k), f = v => v * V; xs = f(.36); step = f(.085);
    done = [.945, .875, .805, .735].map(f); const J = f(.425), b = f(.56), a1 = f(.5), a2 = f(.62), R = f(.695);
    const dive = `M${J} ${yb}C${J + (a1 - J) * .6} ${yb} ${a1 - (a1 - J) * .6} ${yd} ${a1} ${yd}`, rise = `M${a2} ${yd}C${a2 + (R - a2) * .6} ${yd} ${R - (R - a2) * .6} ${yb} ${R} ${yb}`;
    const belts = [`M-30 ${yb}H${V + 30}`, `${dive}H${a2}${rise.replace(/^M[^C]+/, '')}`];
    const lamp = x => `<g class="lamp"><path d="M${x} ${yb - 170 * k}V${yb - 150 * k}" stroke="${EDGE}" stroke-width="1"/><path d="M${x - 14 * k} ${yb - 134 * k}Q${x - 12 * k} ${yb - 150 * k} ${x} ${yb - 150 * k}T${x + 14 * k} ${yb - 134 * k}z" fill="var(--p)"/><path class="ray" d="M${x - 12 * k} ${yb - 133 * k}H${x + 12 * k}L${x + 42 * k} ${yb - 8}H${x - 42 * k}z" fill="${GO}"/></g>`;
    const shelfL = done[3] - f(.034), shelfR = done[0] + f(.034);
    svg.innerHTML = ''; world = make(svg, `
      <path d="M${shelfL} ${yb - 170 * k}H${shelfR}V${yb + 8}H${shelfL}z" fill="var(--g2)"/><path d="M${shelfL} ${yb + 8}V${yb - 170 * k}H${shelfR}V${yb + 8}" fill="none" stroke="${EDGE}" stroke-width=".9"/>${done.map(lamp).join('')}
      <g fill="none" stroke-linecap="round">${belts.map(d => `<path d="${d}" stroke="${EDGE}" stroke-width="15"/>`).join('')}${belts.map(d => `<path d="${d}" stroke="${INK}" stroke-width="13"/>`).join('')}${belts.map(d => `<path d="${d}" stroke="#d1f2d7" stroke-width="5" stroke-dasharray="0 14"/>`).join('')}</g>
      <g stroke="${EDGE}" stroke-width="1.500">${[.05, .2, .3].map(v => `<path d="M${f(v)} ${yb + 9}V${yd + 46}"/>`).join('')}${[.76, .92].map(v => `<path d="M${f(v)} ${yb + 9}V${yd + 46}"/>`).join('')}<path d="M${a1 + 14} ${yd + 9}V${yd + 46}M${a2 - 14} ${yd + 9}V${yd + 46}"/></g><path d="M-10 ${yd + 46}H${V + 10}" stroke="${EDGE}" stroke-width=".8"/>
      <path d="M${b - 66 * k} ${yd - 8}V${yd - 126 * k}H${b + 66 * k}V${yd - 8}" fill="none" stroke="${EDGE}" stroke-width="1.200" stroke-dasharray="3 4"/>`);
    lamps = [...world.querySelectorAll('.lamp')];
    ups = done.map(x => { const e = make(world); e.innerHTML = `<path d="M${b} ${yd}H${a2}${rise.replace(/^M[^C]+/, '')}H${x}" fill="none"/>`; return e.firstChild; });
    down = make(world, `<path d="M${xs} ${yb}H${J}${dive.replace(/^M[^C]+/, '')}H${b}" fill="none"/>`).firstChild;
    boxes = ITEMS.map((_, i) => make(world, carton(i)));
    tool = make(world, `<path d="M0-20V0" stroke="${LIGHT}" stroke-width="5" stroke-linecap="round"/><path d="M-9 14Q-13 4-4 0H4Q13 4 9 14L4 9H-4z" fill="${LIGHT}"/>`); tool.x = b; tool.y = yd - 116 * k;
    // 검사 문: 상자가 지나가도록 상자 위에 그린다
    const h = 118 * k, w = 56 * k; make(world, `<path d="M${xs - w - 8} ${yb + 8}V${yb - h}Q${xs - w - 8} ${yb - h - 12} ${xs - w + 4} ${yb - h - 12}H${xs + w - 4}Q${xs + w + 8} ${yb - h - 12} ${xs + w + 8} ${yb - h}V${yb + 8}H${xs + w}V${yb - h + 6}H${xs - w}V${yb + 8}z" fill="${LIGHT}"/><circle class="eye" cx="${xs}" cy="${yb - h - 3}" r="4.500"/>`);
    beam = make(world, `<path d="M${xs - w} 0H${xs + w}" stroke="${GO}" stroke-width="2"/><path d="M${xs - w} 0H${xs + w}V-14H${xs - w}z" fill="${GO}" opacity=".15"/>`);
    shown = '';
  };

  const place = clock => {
    const t = clock % SUM, fade = Math.min(part(t, 0, 1.2), part(SUM - t, 0, 1.2)); let cur = 0, state = '', eye = '';
    const entered = at.reduce((p, a) => p + ease(part(t, a, IN)), 0); let focus = xs;
    boxes.forEach((g, i) => {
      const bad = !!ITEMS[i][2], u = t - at[i], seen = u > IN + SCAN * .55; let x = xs - step * Math.max(0, i + 1 - entered), y = yb, fixed = !bad;
      if (u >= 0) { cur = i; state = seen ? (bad ? 'no' : 'ok') : ''; }
      if (u > IN + SCAN) {
        const v = u - IN - SCAN;
        if (!bad) x = xs + (done[i] - xs) * ease(part(v, 0, PASS));
        else if (v < DOWN + FIX) { const p = down.getPointAtLength(down.getTotalLength() * ease(part(v, 0, DOWN))); x = p.x; y = p.y; fixed = v > DOWN + FIX * .75; }
        else { const e = ups[i], p = e.getPointAtLength(e.getTotalLength() * ease(part(v, DOWN + FIX, UP))); x = p.x; y = p.y; fixed = true; }
        if (u >= 0 && cur === i && fixed) state = 'ok';
      }
      g.setAttribute('transform', `translate(${x} ${y - 8}) scale(${k})`); g.setAttribute('opacity', fade);
      const cls = !seen ? '' : fixed ? 'ok' : 'no'; if (g.className.baseVal !== cls) g.setAttribute('class', cls);
      lamps[i].classList.toggle('on', Math.abs(x - done[i]) < 2 && fade > .5);
      if (i === cur) focus = u < IN + SCAN + (bad ? DOWN + FIX : 0) || i === 3 ? x : focus;
    });
    const u = t - at[cur], s = u > IN && u < IN + SCAN; eye = u > IN && u < IN + SCAN + 1 ? state : '';
    beam.setAttribute('opacity', s ? .9 : 0); beam.setAttribute('transform', `translate(0 ${yb - 16 - 84 * k * (.5 - .5 * Math.cos((u - IN) / SCAN * Math.PI * 2))})`);
    const fx = ITEMS[cur][2] ? part(u, IN + SCAN + DOWN, FIX) : 0;
    tool.setAttribute('transform', `translate(${tool.x + 0} ${tool.y + (fx > 0 && fx < 1 ? 26 * k * Math.sin(Math.PI * fx) : 0)}) rotate(${fx > 0 && fx < 1 ? 22 * Math.sin(fx * Math.PI * 4) : 0}) scale(${k})`);
    // 모바일에서는 지금 검사하는 상품을 따라간다
    world.cam = world.cam === undefined ? focus : world.cam + (focus - world.cam) * .04; world.setAttribute('transform', `translate(${-clamp(world.cam - view / 2, 0, Math.max(0, span))} 0)`);
    const land = lamps.some(l => l.classList.contains('on')), key = [cur, state, eye, land].join(); if (key === shown) return; shown = key;
    const [name, opt, why, fix, after] = ITEMS[cur], ok = state === 'ok';
    svg.querySelector('.eye').setAttribute('fill', eye === 'ok' ? OK : eye === 'no' ? NO : '#d1f2d7');
    $('.check .name').textContent = name; $('.check .opt').textContent = (ok && after) || opt; const st = $('.check .st');
    st.className = 'st ' + state; st.innerHTML = ok ? 'Ready to activate' : state ? `${why}<u>${fix}</u>` : ''; $('.check .u-btn').classList.toggle('off', !ok);
    $('.check').classList.add('now'); $('.from').classList.toggle('now', !state); $('.to').classList.toggle('now', land && ok);
  };
  CT.stage(box, { start: 1.2, still: at[1] + IN + SCAN + DOWN + 1, draw, place });

  /* 의사결정: 벨트를 타고 내려가는 상자 */
  CT.gutter({
    draw: (s, { ys, top, end, small }) => {
      const m = 19, w = small ? 9 : 13;
      s.innerHTML = `<path d="M${m - w} ${top}V${end}H${m + w}V${top}z" fill="${INK}"/><path d="M${m - w} ${top}V${end}M${m + w} ${top}V${end}" stroke="${EDGE}" stroke-width="1.200"/><path d="M${m} ${top + 8}V${end}" stroke="#9fd3a9" stroke-width="${2 * w - 6}" stroke-dasharray="1.500 12"/><path class="run" stroke="${GO}" stroke-width="${2 * w - 6}" stroke-dasharray="1.500 12" d=""/>${small ? '' : ys.map(y => `<path d="M${m + w} ${y}H44" stroke="${EDGE}" stroke-width="1"/>`).join('')}`;
      s.car = make(s, `<g transform="scale(${small ? .7 : 1})"><rect x="-11" y="-11" width="22" height="22" rx="1.500" fill="#e3bd8e"/><path d="M-11-2H11V2H-11z" fill="#ffffff"/></g>`);
    },
    move: (s, p, { top }) => { s.car.setAttribute('transform', `translate(19 ${p})`); s.querySelector('.run').setAttribute('d', `M19 ${top + 8}V${p}`); },
  });
})();
