// 상단의 Projects 메뉴: 위에서 아래로 열리고, 바깥을 누르거나, Esc를 누르거나, 초점이 나가면 올라가며 닫힌다
(() => {
  const menu = document.querySelector('.menu');
  if (!menu) return;
  const button = menu.firstElementChild, sheet = menu.querySelector('.menu-list');
  let wait = 0;
  const done = () => { clearTimeout(wait); menu.classList.remove('closing'); menu.open = false; };
  const close = () => { if (!menu.open || menu.classList.contains('closing')) return; menu.classList.add('closing'); wait = setTimeout(done, 300); };
  sheet.addEventListener('animationend', e => { if (e.animationName === 'menu-up') done(); });
  button.addEventListener('click', e => {
    if (!menu.open) return;
    e.preventDefault();
    if (menu.classList.contains('closing')) { clearTimeout(wait); menu.classList.remove('closing'); } else close();
  });
  addEventListener('pointerdown', e => { if (e.target === menu || !menu.contains(e.target)) close(); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && menu.open) { close(); button.focus(); } });
  menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) close(); });
  addEventListener('pageshow', done); // 뒤로 가기로 돌아왔을 때 열린 채로 남지 않게
})();

// 큰 제목이 상단 바 밑으로 들어가면 Projects 자리에 지금 읽는 프로젝트 이름이 올라온다
(() => {
  const top = document.querySelector('.top'), h1 = document.querySelector('.project .hero h1');
  if (!h1 || !top.querySelector('.here')) return;
  new IntersectionObserver(([e]) => top.classList.toggle('in', !e.isIntersecting && e.boundingClientRect.top < 100), { rootMargin: `-${top.offsetHeight}px 0px 0px` }).observe(h1);
})();

// 챕터 레일: 지금 읽는 챕터와 그 챕터를 읽은 정도
(() => {
  const links = [...document.querySelectorAll('.rail a')];
  if (!links.length) return;
  const rail = document.querySelector('.rail');
  const secs = links.map(a => document.getElementById(decodeURIComponent(a.hash.slice(1))));
  const items = [...document.querySelectorAll('.rails a')];
  const narrow = matchMedia('(max-width: 960px)');
  // 의사결정을 읽는 동안에는 몇 번째 결정인지 함께 보인다
  const stops = [...document.querySelectorAll('.c-decisions .decision')], tab = links[secs.findIndex(s => s?.id === 'decisions')];
  const nth = tab && stops.length > 1 ? tab.appendChild(document.createElement('span')) : null;
  if (nth) { nth.className = 'nth'; nth.setAttribute('aria-hidden', 'true'); }
  let current = -1, queued = false;
  const update = () => {
    queued = false;
    // 메뉴를 눌러 도착하는 높이를 기준으로 잰다. 도착하면 0%, 다음 챕터가 그 자리에 오면 100%
    const line = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) + 2;
    let i = 0;
    secs.forEach((s, n) => { if (s.getBoundingClientRect().top <= line) i = n; });
    if (innerHeight + scrollY >= document.documentElement.scrollHeight - 2) i = secs.length - 1;
    const now = secs[i].getBoundingClientRect(), read = Math.min(1, Math.max(0, (line - 2 - now.top) / now.height));
    links[i].style.setProperty('--read', read.toFixed(4));
    const edge = rail.getBoundingClientRect().bottom;
    const d = document.getElementById('decisions')?.getBoundingClientRect();
    const bar = !!d && d.top <= edge && d.bottom > edge;
    rail.classList.toggle('on-ground', bar);
    // 왼쪽 목록은 줄마다, 휴대폰의 가로 메뉴는 통째로 지나는 배경에 맞춘다
    const on = items.map(e => { if (narrow.matches) return bar; const b = e.getBoundingClientRect(), y = (b.top + b.bottom) / 2; return !!d && d.top <= y && d.bottom > y; });
    items.forEach((e, n) => e.classList.toggle('lit', on[n]));
    if (nth) { const at = links[i] === tab ? Math.max(1, stops.filter(s => s.getBoundingClientRect().top <= innerHeight * .45).length) : 0, t = at ? `${at}/${stops.length}` : ''; if (nth.textContent !== t) nth.textContent = t; }
    if (i === current) return;
    current = i;
    links.forEach((a, n) => n === i ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (rail.scrollWidth > rail.clientWidth) rail.scrollTo({ left: links[i].offsetLeft - 20 });
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask);
  update();
})();

// 상단 카드 조합의 움직임. 첫 화면에서 멈춘 사람과 움직임을 줄인 기기에서는 켜지 않는다
(() => {
  const board = document.querySelector('.board'), calm = matchMedia('(prefers-reduced-motion: reduce)');
  if (!board) return;
  let paused = false;
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) {}
  const set = () => board.classList.toggle('playing', !calm.matches && !paused);
  calm.addEventListener('change', set);
  set();
})();

/* 결정 링크로 처음 열면 글꼴과 그림이 늦게 들어와 자리가 밀린다. 다 들어온 뒤, 아직 움직이지 않았으면 그 자리로 다시 맞춘다 */
(() => {
  let at = null; try { at = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); } catch (e) {}
  if (!at || performance.getEntriesByType('navigation')[0]?.type === 'back_forward') return;
  let moved = false; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(t => addEventListener(t, () => { moved = true; }, { once: true, passive: true }));
  const fix = () => moved || at.scrollIntoView({ block: 'start', behavior: 'instant' });
  addEventListener('load', () => document.fonts.ready.then(() => requestAnimationFrame(fix)));
})();
