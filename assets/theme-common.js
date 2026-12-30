// 케이스 스터디 테마가 함께 쓰는 부분: 상단 장면의 시계와 멈추기 버튼, 의사결정 옆을 따라 내려가는 표시
const CT = (() => {
  const NS = 'http://www.w3.org/2000/svg', calm = matchMedia('(prefers-reduced-motion: reduce)');
  const make = (p, html = '') => { const g = document.createElementNS(NS, 'g'); g.innerHTML = html; p.append(g); return g; };
  const ease = t => (1 - Math.cos(Math.PI * t)) / 2, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), part = (t, from, len) => clamp((t - from) / len);
  let paused = false;
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  const moving = () => !calm.matches && !paused;

  // start: 처음 시각, still: 멈춘 상태에서 보여 줄 시각
  const stage = (box, { start, still, draw, place }) => {
    const btn = box.querySelector('.map-toggle');
    let clock = moving() ? start : still, last = 0, near = true, W = 0;
    const redraw = () => { W = box.clientWidth; draw({ W, H: box.clientHeight, small: innerWidth <= 960 }); place(clock); };
    const tick = ms => {
      if (!moving() || !near) { last = 0; return; }
      clock += last ? Math.min(.05, (ms - last) / 1000) : 0; last = ms; place(clock); requestAnimationFrame(tick);
    };
    const go = () => { btn.hidden = calm.matches; btn.textContent = paused ? 'Resume motion' : 'Pause motion'; if (!last) requestAnimationFrame(tick); };
    btn.addEventListener('click', () => { paused = !paused; try { localStorage.setItem('map-paused', paused ? '1' : '0'); } catch (e) { /* 저장을 막은 브라우저 */ } go(); });
    new IntersectionObserver(([e]) => { near = e.isIntersecting; go(); }).observe(box);
    let wait; addEventListener('resize', () => { clearTimeout(wait); wait = setTimeout(() => { if (box.clientWidth !== W) redraw(); }, 120); });
    calm.addEventListener('change', go); redraw(); go();
  };

  // draw: 세로로 이어진 배경, move: 지금 읽는 높이(pos)에 표시를 옮김
  const gutter = ({ draw, move }) => {
    const body = document.querySelector('.c-decisions .body'), stops = [...body.querySelectorAll('.decision')], svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('aria-hidden', 'true'); body.prepend(svg);
    let c = {}, pos = null, busy = false, wait;
    const aim = () => { if (!busy) { busy = true; requestAnimationFrame(step); } };
    const step = () => {
      busy = false;
      const want = clamp(innerHeight * .42 - body.getBoundingClientRect().top, c.top, c.end - 8);
      pos = pos === null || !moving() || Math.abs(want - pos) > innerHeight * 2 ? want : pos + (want - pos) * .1;
      move(svg, pos, c); stops.forEach((s, i) => s.classList.toggle('passed', c.ys[i] <= pos + 24));
      if (Math.abs(want - pos) > .4) aim();
    };
    const lay = () => {
      const o = body.getBoundingClientRect().top, small = innerWidth <= 640, ys = stops.map(e => e.querySelector('header').getBoundingClientRect().top - o + (small ? 14 : 21));
      c = { small, ys, top: Math.max(20, ys[0] - 90), end: body.clientHeight - 10 }; svg.innerHTML = ''; draw(svg, c); pos = null; aim();
    };
    addEventListener('scroll', aim, { passive: true });
    const again = () => { clearTimeout(wait); wait = setTimeout(lay, 120); };
    addEventListener('resize', again); new ResizeObserver(again).observe(body); lay();
  };
  return { make, ease, clamp, part, stage, gutter };
})();
