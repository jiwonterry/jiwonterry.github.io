// 페이지 끝의 카드 줄. 가운데가 다음 프로젝트이고 오른쪽으로 그다음이 이어진다. 끝없이 돌며, 처음 보일 때만 섞였다가 펼쳐진다
(() => {
  const root = document.querySelector('.deck'); if (!root) return;
  const list = root.querySelector('ul'), say = root.querySelector('.say'), cards = [...list.children], n = cards.length, calm = matchMedia('(prefers-reduced-motion: reduce)');
  let pos = 0, goal = 0, raf = 0, lean = 0, intro = 1, drag = null, dragged = false;
  const mod = v => ((v % n) + n) % n, clamp = v => Math.max(0, Math.min(1, v)), ease = v => { v = clamp(v); return v * v * (3 - 2 * v); };
  const front = () => mod(Math.round(goal));
  const small = () => innerWidth <= 640, gap = () => small() ? 194 : 244;
  // i번째 카드가 가운데에서 몇 칸 떨어져 있는지 (-n/2 ~ n/2)
  const off = i => mod(i - pos + n / 2) - n / 2;
  const draw = () => cards.forEach((e, i) => {
    const o = off(i), d = Math.abs(o), near = Math.min(d, 1), side = i % 2 ? 1 : -1;
    // 처음: 둘로 갈라졌다 합쳐지고(cut), 안쪽부터 한 장씩 펼쳐진다(out)
    const cut = Math.sin(Math.PI * clamp((intro - i * .012) / .42)), out = ease((intro - .4 - d * .05) / .42);
    const mid = small() ? (1 - out) * (innerWidth / 2 - 92 - parseFloat(getComputedStyle(root).paddingLeft)) : 0;
    const x = o * gap() * out + side * cut * (small() ? 62 : 118) + mid, y = near * 8 * out - cut * i * 2 - Math.sin(Math.PI * out) * 16;
    const r = (i % 2 ? 1.6 : -1.6) * out + side * cut * 7 + lean;
    e.style.transform = `translate(${x.toFixed(2)}px, ${y.toFixed(2)}px) rotate(${r.toFixed(2)}deg) scale(${(1 - near * .06 * out).toFixed(4)})`;
    e.style.zIndex = Math.round(20 - d * 2); e.style.opacity = clamp((n / 2 - d) / .45).toFixed(3); // 양 끝에서 자리를 바꿀 때는 흐려진다
  });
  const tick = () => {
    const gone = goal - pos; pos += gone * .11; lean += (Math.max(-4, Math.min(4, -gone * 3)) - lean) * .16;
    if (!drag && Math.abs(gone) < .001 && Math.abs(lean) < .02) { pos = goal = mod(Math.round(goal)); lean = 0; raf = 0; draw(); return; }
    draw(); raf = requestAnimationFrame(tick);
  };
  const wake = () => { if (calm.matches) { pos = goal; lean = 0; draw(); } else if (!raf && intro >= 1) raf = requestAnimationFrame(tick); };
  const go = (to, quiet) => { goal = to; if (!quiet) say.textContent = cards[front()].textContent.trim(); wake(); };
  const turn = way => go(Math.round(goal) + way);

  const [prev, next] = root.querySelectorAll('button'); prev.addEventListener('click', () => turn(-1)); next.addEventListener('click', () => turn(1));
  root.addEventListener('keydown', ev => {
    const way = { ArrowRight: 1, ArrowLeft: -1 }[ev.key]; if (!way) return; ev.preventDefault();
    const inCard = list.contains(document.activeElement); turn(way); if (inCard) cards[front()].firstElementChild.focus({ preventScroll: true });
  });
  // 키보드로 옮겨 간 카드는 가운데로 데려온다
  list.addEventListener('focusin', ev => { if (!ev.target.matches(':focus-visible')) return; const o = mod(cards.indexOf(ev.target.closest('li')) - goal + n / 2) - n / 2; if (Math.abs(o) > .01) go(goal + o, true); });
  // 줄 전체를 옆으로 끌 수 있다
  list.addEventListener('dragstart', ev => ev.preventDefault());
  list.addEventListener('pointerdown', ev => { dragged = false; if (ev.button || intro < 1) return; drag = { x: ev.clientX, id: ev.pointerId, from: goal, d: 0 }; });
  addEventListener('pointermove', ev => { if (!drag || ev.pointerId !== drag.id) return; drag.d = ev.clientX - drag.x; if (Math.abs(drag.d) > 6) dragged = true; if (dragged) { goal = drag.from - drag.d / gap(); wake(); } });
  const drop = ev => {
    if (!drag || ev.pointerId !== drag.id) return; const { d, from } = drag; drag = null; if (!dragged) return;
    const k = d / gap(); go(ev.type === 'pointercancel' ? from : from - (Math.abs(k) > .2 ? Math.sign(k) * Math.max(1, Math.round(Math.abs(k))) : 0)); setTimeout(() => { dragged = false; }, 0);
  };
  addEventListener('pointerup', drop); addEventListener('pointercancel', drop);
  list.addEventListener('click', ev => { if (dragged) { ev.preventDefault(); dragged = false; } }, true);
  addEventListener('resize', draw);

  let paused = false; try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  root.classList.add('on');
  if (!calm.matches && !paused) {
    intro = 0;
    new IntersectionObserver(([e], o) => {
      if (!e.isIntersecting) return; o.disconnect(); let t0 = 0;
      const deal = t => { t0 = t0 || t; intro = Math.min(1, (t - t0) / 1900); draw(); if (intro < 1) requestAnimationFrame(deal); else wake(); }; requestAnimationFrame(deal);
    }, { threshold: .5 }).observe(list);
  }
  draw();
})();
