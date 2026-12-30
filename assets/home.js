// 첫 화면. 처음에는 우주에 묶음 행성 셋과 프로젝트 위성만 보이고, 행성을 고르면 그 안의 프로젝트와 결정이 펼쳐진다.
// 스크롤하면 행성이 사라지고 위성은 왼쪽 목록의 동그라미가 된 뒤, 프로젝트가 차례로 이어진다. 바탕은 처음부터 끝까지 같은 우주색이다.
(() => {
  const $ = id => document.getElementById(id), list = (q, e = document) => [...e.querySelectorAll(q)];
  const all = JSON.parse($('map-data').textContent);
  const canvas = $('map'), ctx = canvas.getContext('2d'), root = document.documentElement, body = document.body;
  const enter = $('enter'), panel = $('map-panel'), tip = $('map-tip'), stop = $('map-stop'), note = $('map-note');
  const scenes = list('.scene'), jump = document.querySelector('.jump'), jumpLinks = list('a', jump), jumpItems = list('[data-g]', jump), jumpHead = jump.querySelector('h2');
  const sections = list('.enter-list section'), rows = list('.enter-list li a');
  const grids = scenes.map(s => s.querySelector('.scs')), marks = scenes.map(s => list('.nd', s)), cards = scenes.map(s => list('.note', s));
  const risers = scenes.map(s => list('.scene-lead, .sc, .note, .rise', s));
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const NIGHT = '#1b1c21', FONT = '"IBM Plex Sans", sans-serif', TAU = Math.PI * 2;
  const clamp = v => Math.max(0, Math.min(1, v)), mix = (a, b, t) => a + (b - a) * t;
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

  const groups = all.groups.map((g, i) => ({ ...g, i, lit: `hsl(${g.hue} 34% 71%)`, open: 0, o: 0, warm: 0, x: 0, y: 0 }));
  const hubs = all.projects.map((p, i) => ({ ...p, i, g: groups[p.group], hue: groups[p.group].hue, lit: groups[p.group].lit, warm: 0, x: 0, y: 0 }));
  groups.forEach(g => { g.hubs = hubs.filter(h => h.g === g); });
  // 자리를 적지 않은 프로젝트는 묶음 둘레에 고르게 놓는다
  groups.forEach(g => g.hubs.forEach((h, n) => { const a = n / g.hubs.length * Math.PI * 2 - 2.2; h.at = h.at || [Math.cos(a) * .5, Math.sin(a) * .58]; }));
  const dots = hubs.flatMap(h => h.decisions.map((d, n) => ({ ...d, hub: h, n, x: 0, y: 0, seed: h.i * 7.3 + n * 2.1 })));
  hubs.forEach(h => { h.dots = dots.filter(d => d.hub === h); });
  const links = all.links.map(l => ({ ...l, a: hubs[l.a], b: hubs[l.b], warm: 0 }));
  const linked = (h, o) => links.some(l => (l.a === h && l.b === o) || (l.b === h && l.a === o));
  const LOOK = { same: [3.6, .85], rule: [1.6, .55], topic: [1.4, .45, [3, 6]] };
  // 스크롤이 멈추는 자리. 장면은 프로젝트와 같은 순서로 놓인다
  const stops = hubs;

  let W = 0, H = 0, small = false, mid = { x: 0, y: 0 }, area = {}, rx = 0, ry = 0, unit = 0, orbit = 0;
  let grow = 1, clock = 0, picked = null, hotHub = null, hot = null, now = -2, paused = false, queued = false, looping = false, last = 0, leave = 1;
  try { paused = localStorage.getItem('map-paused') === '1'; } catch (e) { /* 저장을 막은 브라우저 */ }
  const moving = () => !calm.matches && !paused;

  // ---------- 우주: 첫 화면에는 행성 셋과 위성 여덟. 스크롤하면 행성이 사라지고 위성은 왼쪽 목록의 동그라미가 된다 ----------
  const SPACE = [27, 28, 33], GROUND = [27, 28, 33]; // 첫 화면과 목록의 바탕은 같은 색
  const SKY = [ // at: 자리, edge: 다른 행성이 펼쳐졌을 때 물러나는 자리, size: 반지름, tilt: 궤도의 기울기
    { at: [-.44, -.4], phone: [-.62, -.66], edge: [-.8, -.66], size: .088, tilt: -.42, flat: .3, kind: 'rock' },
    { at: [.18, -.12], phone: [-.1, -.02], edge: [.84, -.7], size: .142, tilt: .2, flat: .27, kind: 'gas' },
    { at: [.63, .4], phone: [.05, .64], edge: [.86, .56], size: .068, tilt: -.3, flat: .34, kind: 'ice' },
  ];
  const sky = g => SKY[g.i] || { ...SKY[g.i % 3], at: g.at, edge: g.edge, phone: g.at };
  const more = $('enter-more'), text = document.querySelector('.enter-text');
  let fly = 0, ground = 'rgb(27 28 33)', groundRgb = '27 28 33';
  const rand = (seed => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; })(4127);
  const stars = Array.from({ length: 230 }, () => ({ x: rand(), y: rand(), far: rand(), a: .28 + .6 * Math.pow(rand(), 2), r: .55 + .8 * Math.pow(rand(), 4) }));

  // 행성 표면. 가로로 이어지는 무늬를 만들어 공에 두르고, 왼쪽 위에서 빛을 비춘다
  const TW = 768, TH = 256;
  const noise = (() => {
    const v = Array.from({ length: 4096 }, rand), at = (x, y, w) => v[(((x % w) + w) % w + y * 67) & 4095], s = t => t * t * (3 - 2 * t);
    const one = (x, y, w) => { const i = Math.floor(x), j = Math.floor(y), a = s(x - i), b = s(y - j); return mix(mix(at(i, j, w), at(i + 1, j, w), a), mix(at(i, j + 1, w), at(i + 1, j + 1, w), a), b); };
    return (u, y, w, n) => { let r = 0, k = .5; for (let o = 0; o < n; o++) { r += k * one(u * w, y * w * .5 + o * 9, w); w *= 2; k *= .5; } return r / (1 - Math.pow(.5, n)); };
  })();
  const skin = kind => {
    const t = new Float32Array(TW * TH);
    for (let y = 0; y < TH; y++) for (let x = 0; x < TW; x++) {
      const u = x / TW, v = y / TH; let c;
      if (kind === 'gas') { const w = v + (noise(u, v, 6, 4) - .5) * .07; c = .5 + .26 * Math.sin(w * 31) + .16 * Math.sin(w * 73 + 1) + (noise(u, v * 5, 5, 4) - .5) * .3; }
      else if (kind === 'ice') c = .62 + .16 * Math.sin((v + (noise(u, v, 4, 3) - .5) * .12) * 17) + (noise(u, v, 6, 4) - .5) * .3;
      else { const n = noise(u, v, 8, 5); c = .5 + (n - .5) * 1.9 - .3 * Math.pow(clamp((noise(u + .37, v, 14, 3) - .56) * 5), 2); }
      t[y * TW + x] = clamp(c);
    }
    return t;
  };
  const hsl = (h, s, l) => { const f = n => { const k = (n + h / 30) % 12; return 255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1))); }; return [f(0), f(8), f(4)]; };
  const build = g => {
    const s = sky(g), dpr = Math.min(devicePixelRatio || 1, 2), R = unit * s.size * (small ? .95 : 1), S = Math.ceil(R * dpr) * 2 + 4, n = S * S;
    if (g.ball && g.ball.S === S) return;
    const c = document.createElement('canvas'); c.width = c.height = S;
    const p = g.ball = { S, R, c, x: c.getContext('2d'), u: new Float32Array(n), v: new Int32Array(n), k: new Float32Array(n), a: new Uint8Array(n), skin: g.ball ? g.ball.skin : skin(s.kind) };
    p.img = p.x.createImageData(S, S); p.dark = hsl(g.hue, .3, .24); p.pale = hsl(g.hue, .4, .77);
    const r = S / 2 - 2, ct = Math.cos(s.tilt), st = Math.sin(s.tilt);
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const i = y * S + x, X = (x + .5 - S / 2) / r, Y = (y + .5 - S / 2) / r, q = X * X + Y * Y;
      p.a[i] = 255 * clamp((1 - Math.sqrt(q)) * r + .5);
      if (!p.a[i]) continue;
      const Z = Math.sqrt(Math.max(0, 1 - q)), a = X * ct + Y * st, b = Y * ct - X * st;
      p.u[i] = (Math.atan2(a, Z) / TAU + 1) * TW; p.v[i] = Math.min(TH - 1, (Math.asin(Math.max(-1, Math.min(1, b))) / Math.PI + .5) * TH | 0) * TW;
      const sun = Math.max(0, -.6 * X - .48 * Y + .64 * Z);
      p.k[i] = .045 + .96 * Math.pow(sun, .9) * (.72 + .28 * Z);
    }
    paint(g);
  };
  const paint = g => {
    const p = g.ball, d = p.img.data, spin = clock * [2.1, 3, 1.6][g.i % 3], [r0, g0, b0] = p.dark, [r1, g1, b1] = p.pale;
    for (let i = 0, j = 0; i < p.a.length; i++, j += 4) {
      if (!p.a[i]) continue;
      const f = p.u[i] + spin, x = Math.floor(f), t = f - x, a = p.skin[p.v[i] + x % TW], c = a + (p.skin[p.v[i] + (x + 1) % TW] - a) * t, k = p.k[i];
      // 그늘은 검정이 아니라 바탕색으로 잠긴다
      d[j] = (r0 + (r1 - r0) * c) * k + 20 * (1 - k); d[j + 1] = (g0 + (g1 - g0) * c) * k + 21 * (1 - k); d[j + 2] = (b0 + (b1 - b0) * c) * k + 25 * (1 - k); d[j + 3] = p.a[i];
    }
    p.x.putImageData(p.img, 0, 0);
  };
  const ball = (g, x, y, r, a) => { if (a < .01 || r < .5) return; const p = g.ball, s = r / (p.S / 2 - 2) * p.S; ctx.globalAlpha = a; ctx.drawImage(p.c, x - s / 2, y - s / 2, s, s); };
  const oval = (g, x, y, r, from, to, a, w = .6) => { if (a < .01) return; const s = sky(g); ctx.globalAlpha = a; ctx.strokeStyle = g.lit; ctx.lineWidth = w; ctx.beginPath(); ctx.ellipse(x, y, r, r * s.flat, s.tilt, from, to); ctx.stroke(); };
  const size = g => g.ball.R * (1 - .52 * g.aside);
  const orbitOf = (g, n) => size(g) * (g.i === 2 ? 2.3 : 1.72) + size(g) * n * (small ? .42 : .5);

  // 바탕과 별. 별은 깜빡이거나 흐르지 않고, 스크롤할 때만 깊이에 따라 조금씩 밀린다
  const space = () => {
    const v = small ? ease(clamp((scrollY / H - .55) / .5)) : ease(clamp(fly * 1.1));
    groundRgb = SPACE.map((c, i) => Math.round(mix(c, GROUND[i], v))).join(' '); ground = `rgb(${groundRgb})`;
    body.style.setProperty('--now', ground);
    ctx.globalAlpha = 1; ctx.fillStyle = ground; ctx.fillRect(0, 0, W, H);
    const seen = 1 - clamp(fly * 1.5);
    if (seen > .01) stars.forEach(s => {
      const y = ((s.y * H * 1.15 - scrollY * (.03 + .1 * s.far)) % (H * 1.15) + H * 1.15) % (H * 1.15);
      disc(s.x * W, y, s.r, '#e9ecf4', s.a * seen * clamp(grow * 2) * (W < 600 && s.far > .55 ? 0 : 1));
    });
  };

  // 목록의 동그라미 자리. 위성은 차례로 조금씩 늦게 떠난다
  const arrive = i => ease(clamp((fly - i * .035) / (1 - hubs.length * .035)));
  const settle = () => {
    hubs.forEach((h, i) => {
      h.q = small || calm.matches ? 0 : arrive(i); h.px = sx(h); h.py = sy(h);
      if (!h.q) return;
      const r = jumpLinks[i].getBoundingClientRect(), tx = r.right - 3, ty = r.top + r.height / 2, bow = Math.sin(Math.PI * h.q);
      h.px = mix(h.px, tx, h.q); h.py = mix(h.py, ty, h.q) + bow * (i % 2 ? 26 : -26);
    });
  };
  const moon = (h, A) => {
    const g = h.g, near = 1 + .16 * (h.deep || 0) * (1 - g.o), r = mix(mix((small ? 4.4 : 7.2) * (1 - .4 * g.aside) * near, small ? 8 : 14, g.o), 3, h.q) * clamp(grow * 1.6 - g.i * .2) + h.warm * 2;
    const a = h.q ? 1 - clamp((h.q - .93) / .07) : A;
    if (a < .01) return;
    const dim = h.on === false && g.o > .5 ? .35 : 1;
    disc(h.px, h.py, r * 2.3, g.lit, .07 * g.o * a * dim);
    ball(g, h.px, h.py, r, a * dim);
  };
  const planet = (g, A) => {
    const x = sx(g), y = sy(g), far = (1 - g.o) * A, show = ease(clamp(grow * 1.5 - g.i * .22)), R = size(g) * show * mix(.72, 1, A) * (1 - .25 * g.o), late = clamp(grow * 2 - 1);
    const arc = (from, to, a) => {
      g.hubs.forEach((h, n) => oval(g, x, y, orbitOf(g, n) * mix(.72, 1, A), from, to, a * late * far * (1 - .5 * g.aside)));
      if (g.i === 2) for (let i = 0; i < 9; i++) oval(g, x, y, R * (1.4 + i * .055), from, to, (i === 5 ? .06 : .34) * far, 1.6);
    };
    arc(Math.PI, TAU, .17);
    g.hubs.forEach(h => { if (h.deep < 0 && g.o < .5) moon(h, A); });
    // 빛을 받는 쪽 가장자리에 얇은 대기
    if (far > .01) { const e = ctx.createRadialGradient(x - R * .1, y - R * .08, R * .9, x - R * .1, y - R * .08, R * 1.32); e.addColorStop(0, `hsl(${g.hue} 45% 70% / .2)`); e.addColorStop(1, `hsl(${g.hue} 45% 70% / 0)`); ctx.globalAlpha = far; ctx.fillStyle = e; ctx.beginPath(); ctx.arc(x, y, R * 1.4, 0, TAU); ctx.fill(); }
    ball(g, x, y, R, far);
    arc(0, Math.PI, .34);
  };
  const slide = () => {
    const want = calm.matches || small ? clamp(scrollY / (H * .6)) : jump.contains(document.activeElement) && document.activeElement.matches(':focus-visible') ? 1 : clamp(scrollY / (H * .58)), d = want - fly;
    fly = !moving() || small || Math.abs(d) < .002 ? want : fly + d * .12;
    const listed = calm.matches ? want > .6 : fly > .7;
    body.classList.toggle('listed', listed);
    if (small) { [jumpHead, ...jumpItems].forEach(e => e.style.removeProperty('--q')); text.style.opacity = ''; }
    else {
      [jumpHead, ...jumpItems].forEach(e => { const i = e === jumpHead ? 0 : jumpLinks.indexOf(e.tagName === 'A' ? e : e.nextElementSibling); e.style.setProperty('--q', calm.matches ? +listed : clamp((arrive(i) - .62) / .38).toFixed(3)); });
      text.style.opacity = calm.matches ? +!listed : clamp(1 - fly * 2.6);
    }
    jump.style.pointerEvents = small || listed ? '' : 'none';
    const rest = clamp(1 - fly * 3); stop.style.opacity = small ? '' : rest;
    more.style.opacity = rest * (1 - clamp(Math.max(...groups.map(g => g.open)) * 3)); more.inert = fly > .3; // 선 설명이 나오면 화살표는 비킨다
    if (fly > .12 && picked) clear();
  };

  const layout = () => {
    small = innerWidth <= 960;
    W = canvas.clientWidth; H = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.width = W * dpr; canvas.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const p = panel.getBoundingClientRect(), top = p.top + scrollY, h = p.height - (small ? 90 : 56); // 아래는 설명과 버튼 자리
    area = { left: p.left, right: p.right, top, bottom: top + h };
    mid = { x: p.left + p.width / 2, y: top + h / 2 };
    rx = p.width / 2 - 24; ry = h / 2 - 24; unit = Math.min(p.width, h); orbit = unit * (small ? .13 : .13);
    groups.forEach(build);
  };

  // 자리 잡기. j: 0이면 첫 화면, 1이면 스크롤로 들어간 뒤. 들어간 뒤에는 묶음이 아래로 차례로 놓인다
  const pose = j => {
    const t = clock * .5, m = small ? .5 : 1, away = Math.max(...groups.map(g => ease(g.open)));
    groups.forEach(g => {
      const open = ease(g.open), aside = away - open > 0 ? away * (1 - open) : 0;
      const at = n => mix(mix(small ? sky(g).phone[n] : sky(g).at[n], (small ? g : sky(g)).edge[n], aside), small ? n ? .02 : 0 : [.16, -.2][n], open);
      g.o = mix(open, 1, j); g.aside = aside * (1 - j);
      g.cx = mix(mid.x + at(0) * rx, mid.x, j); g.cy = mix(mid.y + at(1) * ry, mid.y + g.i * H * 1.3, j);
      g.x = g.cx + Math.sin(t * .31 + g.i * 1.9) * 7 * m; g.y = g.cy + Math.cos(t * .27 + g.i * 2.7) * 6 * m;
      const wide = small ? rx : Math.min(rx, unit * .66), s = sky(g);
      g.hubs.forEach((h, n) => {
        const b = n / g.hubs.length * TAU + [4.4, .5, 2.5][g.i % 3] + clock * .05 / (1 + n * .35), q = orbitOf(g, n), ex = Math.cos(b) * q, ey = Math.sin(b) * q * s.flat;
        h.deep = Math.sin(b);
        h.x = mix(g.x + ex * Math.cos(s.tilt) - ey * Math.sin(s.tilt), g.cx + h.at[0] * wide * .84 + Math.sin(t * .29 + h.i * 1.7) * 7 * m, g.o);
        h.y = mix(g.y + ex * Math.sin(s.tilt) + ey * Math.cos(s.tilt), g.cy + h.at[1] * ry * (small ? .84 : mix(.6, .84, j)) + Math.cos(t * .23 + h.i * 2.3) * 7 * m, g.o);
        h.dots.forEach(d => {
          const b = d.n / h.dots.length * TAU + h.i * .7 + Math.sin(t * .16 + h.i) * .3 + Math.sin(t * .53 + d.seed) * .07;
          const q = orbit * (.66 + ((d.n * 7 + h.i * 3) % 5) * .11) * (1 + Math.sin(t * .62 + d.seed * 1.7) * .07) * g.o;
          d.x = h.x + Math.cos(b) * q; d.y = h.y + Math.sin(b) * q;
        });
      });
    });
  };

  const view = k => {
    // 좁은 화면에서는 첫 화면의 글과 함께 별도 올라간다
    if (k < 0) return { fx: mid.x, fy: mid.y, ax: mid.x, ay: mid.y - (small ? scrollY : 0), z: 1 };
    const s = stops[k];
    return { fx: s.x, fy: s.y, ax: W * (small ? .7 : .76), ay: H * .3, z: small ? 1.1 : 1.25 };
  };
  let cam = { fx: 0, fy: 0, ax: 0, ay: 0, z: 1 };
  const sx = p => (p.x - cam.fx) * cam.z + cam.ax, sy = p => (p.y - cam.fy) * cam.z + cam.ay;

  const line = (x, y, x2, y2, style, alpha, width = 1) => {
    if (alpha < .01) return;
    ctx.globalAlpha = alpha; ctx.strokeStyle = style; ctx.lineWidth = width * .6;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x2, y2); ctx.stroke();
  };
  const disc = (x, y, r, style, alpha) => { if (alpha < .01) return; ctx.globalAlpha = alpha; ctx.fillStyle = style; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.fill(); };
  const ring = (x, y, r, style, alpha) => { ctx.globalAlpha = alpha; ctx.strokeStyle = style; ctx.lineWidth = .6; ctx.beginPath(); ctx.arc(x, y, Math.max(0, r), 0, TAU); ctx.stroke(); };
  const node = (x, y) => { ctx.globalAlpha = 1; ctx.fillStyle = '#fff'; ctx.fillRect(x - 3, y - 3, 6, 6); };
  const curve = (a, b, t) => { const u = 1 - t, c = a.x + (b.x - a.x) * .55, e = b.x - (b.x - a.x) * .35; return { x: u * u * u * a.x + 3 * u * u * t * c + 3 * u * t * t * e + t * t * t * b.x, y: u * u * u * a.y + 3 * u * u * t * a.y + 3 * u * t * t * b.y + t * t * t * b.y }; };
  const thread = (a, b, style, alpha) => {
    if (alpha < .01) return;
    ctx.globalAlpha = alpha; ctx.strokeStyle = style; ctx.lineWidth = .6; ctx.beginPath(); ctx.moveTo(a.x, a.y);
    for (let i = 1; i <= 26; i++) { const p = curve(a, b, i / 26); ctx.lineTo(p.x, p.y); }
    ctx.stroke();
  };

  // 번지는 색: 바탕은 그대로 두고, 묶음 색을 가장자리가 없는 옅은 빛으로 얹는다
  const bloom = (h, x, y, r, a) => {
    if (a < .004) return;
    const g = ctx.createRadialGradient(x, y, 0, x, y, Math.max(0, r));
    for (let i = 0; i <= 10; i++) { const v = i / 10; g.addColorStop(v, `hsl(${h.hue} 48% 54% / ${Math.pow((1 + Math.cos(Math.PI * v)) / 2, 1.15)})`); }
    ctx.globalAlpha = a; ctx.fillStyle = g; ctx.fillRect(x - r, y - r, r * 2, r * 2); // 옅기는 마지막에 곱한다. 색에 미리 곱하면 Safari에서 띠가 생긴다
    ctx.globalAlpha = 1;
  };
  const wash = (k, v) => {
    const h = stops[k], m = Math.max(W, H);
    bloom(h, sx(h) + Math.sin(clock * .09) * 40, sy(h) + Math.cos(clock * .07) * 30, m * .62, .13 * v);
    bloom(h, W * .1 + Math.sin(clock * .06 + 2) * 60, H * .95, m * .52, .075 * v);
    veil(v);
  };
  // 위쪽 메뉴에 닿기 전에 색이 바탕으로 잦아든다
  const veil = v => {
    const top = W <= 960 && scrollY > H * .5 ? 104 : 60, g = ctx.createLinearGradient(0, top, 0, top + H * .3);
    for (let i = 0; i <= 8; i++) { const q = i / 8; g.addColorStop(q, `rgb(${groundRgb} / ${v * (1 + Math.cos(Math.PI * q)) / 2})`); }
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, top + H * .3);
  };

  const boxes = [];
  const label = (text, x, y, o = {}) => {
    if ((o.alpha ?? 1) < .02) return;
    ctx.font = `${o.weight || 400} ${o.size || 13}px ${FONT}`;
    const w = ctx.measureText(text).width, gap = o.gap || 11, half = (o.size || 13) * .85, right = x + gap + Math.max(w, o.room || 0) + 14 < W;
    const lx = Math.max(10, Math.min(W - w - 14, right ? x + gap : x - gap - w)), b = [lx - 5, y - half, lx + w + 5, y + half];
    if (!o.force && boxes.some(q => b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1])) return;
    boxes.push(b);
    ctx.globalAlpha = (o.alpha ?? 1) * (o.solid ?? .28); ctx.fillStyle = ground; ctx.fillRect(b[0], b[1], b[2] - b[0], half * 2);
    ctx.globalAlpha = o.alpha ?? 1; ctx.fillStyle = o.color || '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(text, lx, y + .5);
    if (o.count) { ctx.font = `400 11px ${FONT}`; ctx.globalAlpha *= .7; ctx.fillText(o.count, lx + w + 5, y - half * .45); }
    return b;
  };

  // 묶음 하나. g.o가 0이면 가운데 별과 프로젝트 점, 1이면 프로젝트가 큰 별이 되고 결정이 나온다
  const cluster = (g, A, named) => {
    if (A < .01) return;
    const o = g.o, far = 1 - o, busy = hotHub && hotHub.g === g, inKin = d => d === hot || (d.hub.g === g && d.tags.some(t => hot.tags.includes(t)));
    const show = clamp(grow * 1.6 - g.i * .2), late = clamp(o * 1.7 - .7);
    g.hubs.forEach(h => { h.on = (!busy || h === hotHub || linked(h, hotHub)) && (!hot || hot.hub === h || h.dots.some(inKin)); });
    g.hubs.forEach(h => { h.on = h.on !== false; });
    g.hubs.forEach(h => h.dots.forEach(d => line(sx(h), sy(h), sx(d), sy(d), g.lit, (h.on ? .5 + h.warm * .2 : .14) * o * A)));
    if (hot && hot.hub.g === g) h2(hot, inKin, A);
    const names = [];
    g.hubs.forEach(h => {
      const x = sx(h), y = sy(h), r = mix(4.6 * (1 - .4 * g.aside), small ? 7.5 : 11, o) * show + Math.sin(clock * .45 + h.i * 1.1) * .3 * o + h.warm * 1.5;
      // 올린 프로젝트에는 이름 아래에 한 줄 설명이 나온다. 이름과 설명은 같은 쪽에 둔다
      const told = small ? 0 : ease(clamp(h.warm)), up = late * (h.on ? 1 : .35) * A * named;
      ctx.font = `400 15px ${FONT}`; const room = small ? 0 : ctx.measureText(h.line).width;
      const b = label(h.title, x + 4, y - (small ? 16 : mix(23, 36, told)), { force: true, weight: 500, size: small ? 14 : mix(18, 21, told), gap: small ? 7 : mix(11, 20, told), solid: mix(.28, 0, told), alpha: up, room });
      if (b) names.push(b);
      const c = told > .02 && label(h.line, x + 4, y - 10, { force: true, size: 15, gap: 20, solid: 0, alpha: up * told });
      if (c) names.push(c);
    });
    g.hubs.forEach(h => h.dots.forEach(d => {
      const x = sx(d), y = sy(d), a = (hot ? (inKin(d) ? 1 : .2) : h.on ? 1 : .2) * o * A, s = (small ? 22 : 38) + (d === hot ? 12 : 0);
      const under = d !== hot && names.some(b => x + s / 2 + 2 > b[0] && x - s / 2 - 2 < b[2] && y + s * .36 + 2 > b[1] && y - s * .36 - 2 < b[3]);
      d.hide = moving() ? mix(d.hide || 0, under ? 1 : 0, .12) : +under;
      if (d.thumb && d.hide < .97 && o > .3) {
        const w = s * (1 - d.hide * .6), h1 = w * .72;
        ctx.globalAlpha = a * (1 - d.hide) * .92; ctx.drawImage(d.thumb, x - w / 2, y - h1 / 2, w, h1);
        ctx.globalAlpha = a * (1 - d.hide); ctx.strokeStyle = d === hot ? '#fff' : g.lit; ctx.lineWidth = d === hot ? 1.2 : .6; ctx.strokeRect(x - w / 2 - 1.5, y - h1 / 2 - 1.5, w + 3, h1 + 3);
      } else { disc(x, y, (d === hot ? 6 : small ? 2.6 : 3.6) * (under ? .7 : 1), g.lit, a * (1 - d.hide * mix(.5, 1, small ? 0 : h.warm))); if (d === hot) ring(x, y, 11, '#fff', .8 * A); }
    }));
    // 가운데 별과 묶음 이름. 펼쳐지면 프로젝트에 자리를 내준다
    const R = g.ball.R * (1 - .52 * g.aside);
    const size = mix(small ? 15 : 22, small ? 13 : 15, g.aside);
    label(g.name, sx(g) + R * .8, sy(g) - R * .8 - size * .7, { force: true, weight: 500, size, gap: 6, color: '#fff', alpha: clamp(1 - o * 2.4) * mix(1, .75, g.aside) * show * A });
  };
  const h2 = (d0, inKin, A) => dots.forEach(d => { if (d !== d0 && inKin(d)) line(sx(d0), sy(d0), sx(d), sy(d), '#fff', .6 * A); });

  // 프로젝트를 잇는 선. 같은 묶음 안의 선은 묶음이 펼쳐질 때, 묶음 사이의 선은 언제나 보인다
  const bonds = A => links.forEach(l => {
    const [w, a, dash] = LOOK[l.kind], cross = l.a.g !== l.b.g;
    const v = cross ? .75 * clamp(grow * 2 - 1) * (1 - .7 * Math.min(l.a.g.aside, l.b.g.aside)) : clamp(l.a.g.o * 1.6 - .6), on = !hotHub || l.a === hotHub || l.b === hotHub;
    ctx.setLineDash(dash || []);
    line(sx(l.a), sy(l.a), sx(l.b), sy(l.b), '#e4e4e4', a * v * A * (on && !hot ? 1 : .3), w);
    ctx.setLineDash([]);
  });
  const reasons = A => links.forEach(l => {
    l.warm = mix(l.warm, hotHub && (l.a === hotHub || l.b === hotHub) ? 1 : 0, moving() ? .06 : 1);
    if (l.warm < .05 || small) return;
    ctx.font = `400 14px ${FONT}`;
    const w = ctx.measureText(l.why).width, y = (sy(l.a) + sy(l.b)) / 2;
    const x = Math.max(area.left, Math.min(area.right - w, (sx(l.a) + sx(l.b)) / 2 - w / 2));
    ctx.globalAlpha = l.warm * .95 * A; ctx.fillStyle = NIGHT; ctx.fillRect(x - 8, y - 14, w + 16, 28);
    ctx.globalAlpha = l.warm * A; ctx.fillStyle = '#fff'; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText(l.why, x, y + .5);
  });

  const drawNight = j => {
    space(); settle();
    boxes.length = 0;
    const away = Math.max(...groups.map(g => g.open));
    groups.forEach(g => bloom(g, sx(g), sy(g), unit * mix(.62, 1, g.o) * (1 + .05 * Math.sin(clock * .25 + g.i * 1.7)), (.1 + .05 * g.o) * (1 - .7 * g.aside) * clamp(grow * 1.5) * (g.i ? 1 - j : 1) * (small ? 1 : 1 - .8 * clamp(fly * 1.3))));
    veil(1);
    const gone = small ? clamp(1.5 - fly * 1.5) : 1 - ease(clamp(fly * 1.7));
    bonds(gone * Math.max(...groups.map(g => g.o)) * (1 - clamp(j * 3)));
    // 고르지 않은 묶음부터 그려 펼친 묶음이 위에 온다
    [...groups].sort((a, b) => a.open - b.open).forEach(g => { const A = gone * mix(1, .7, g.aside) * (small ? clamp((sy(g) - 70) / 90) : 1); planet(g, A); g.hubs.forEach(h => { if (!(h.deep < 0 && g.o < .5)) moon(h, A); }); cluster(g, A * (1 - clamp(j * 3)), 1); });
    reasons(gone * (1 - clamp(j * 3)));
    ctx.globalAlpha = 1;
    if (note.dataset.open !== String(away > .3)) note.dataset.open = away > .3;
  };

  const rgba = (hex, a) => `rgba(${[1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)).join(',')},${a})`;
  // 전환: 다음 별의 둘레에서 바탕이 번지며 앞 화면을 덮는다
  const flood = (k, t) => {
    const x = sx(stops[k]), y = sy(stops[k]), far = Math.hypot(Math.max(x, W - x), Math.max(y, H - y));
    const core = clamp((t - .3) / .7), a = clamp((t - .05) * 2.3), g = ctx.createRadialGradient(x, y, 0, x, y, far * (.42 + .6 * t));
    for (let i = 0; i <= 10; i++) { const v = i / 10, f = (1 + Math.cos(Math.PI * v)) / 2; g.addColorStop(core + (1 - core) * v, rgba(NIGHT, a * mix(f, 1, core * core * core))); }
    ctx.globalAlpha = 1; ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    wash(k, t); bloom(stops[k], x, y, Math.max(W, H) * (.2 + .55 * t), .09 * Math.sin(Math.PI * t));
  };

  // over: 배경을 칠하지 않고 앞 화면 위에 겹쳐 그린다
  const drawInside = (k, dim, over) => {
    const s = stops[k];
    if (!over) { fly = small ? fly : Math.max(fly, .999); groundRgb = GROUND.join(' '); ground = NIGHT; body.style.setProperty('--now', NIGHT); ctx.globalAlpha = 1; ctx.fillStyle = NIGHT; ctx.fillRect(0, 0, W, H); wash(k, 1); }
    boxes.length = 0;
    const prev = stops[k - 1];
    if (over && prev && prev.g === s.g && linked(prev, s)) line(sx(prev), sy(prev), sx(s), sy(s), '#fff', .5 * Math.sin(Math.PI * dim), 1.6);
    s.dots.forEach(d => {
      const x = sx(d), y = sy(d);
      line(sx(s), sy(s), x, y, '#fff', .5 * dim);
      if (d.thumb && !small && dim > .3) { ctx.globalAlpha = dim; ctx.drawImage(d.thumb, x - 19, y - 13.5, 38, 27); ctx.strokeStyle = '#fff'; ctx.lineWidth = .6; ctx.strokeRect(x - 21, y - 15.5, 42, 31); }
      else disc(x, y, 3.4, '#fff', dim * .85);
    });
    disc(sx(s), sy(s), 6.4 + Math.sin(clock * .45 + s.i) * .3, '#fff', dim * .9);
    ctx.globalAlpha = 1;
    if (!over && !small && now === k) wires(k);
    ctx.globalAlpha = 1;
  };

  // 왼쪽 바로가기에서 보고 있는 장면으로, 장면에서 장면으로, 오른쪽 카드로 이어지는 선
  const wires = k => {
    const at = e => { const b = e.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2 }; };
    const run = (a, b, w) => line(a.x, a.y, b.x, b.y, '#fff', w);
    const b = jumpLinks[k].getBoundingClientRect(), from = { x: b.right - 3, y: b.top + b.height / 2 }, pts = marks[k].map(at), seen = Math.max(0, pts.findLastIndex(p => p.y < H * .55));
    ring(from.x, from.y, 7 + Math.sin(clock * .6) * .6, '#fff', .45);
    if (!pts.length) return;
    if (pts[0].y < H) {
      const y = pts[seen].y, to = pts.find(p => p.y === y) || pts[seen];
      thread(from, to, '#fff', .5);
      if (moving()) { const u = (clock * .12) % 1, p = curve(from, to, u); disc(p.x, p.y, 1.5, '#fff', .6 * Math.sin(Math.PI * u)); }
    }
    const column = pts.filter(p => Math.abs(p.x - pts[0].x) < 4);
    column.slice(1).forEach((p, i) => run(column[i], p, .28));
    pts.forEach(p => { if (p.x - pts[0].x > 4) line(p.x - 42, p.y, p.x, p.y, '#fff', .5); });
    if (innerWidth > 1240) {
      const g = grids[k].getBoundingClientRect(), a = { x: g.right, y: Math.max(g.top + 36, 104) };
      if (a.y < g.bottom) cards[k].forEach(c => { const r = c.getBoundingClientRect(), e = { x: r.left, y: r.top + 24 }; run(a, e, .5); node(a.x, a.y); node(e.x, e.y); });
    }
  };

  const setNow = k => {
    if (k === now) return;
    now = k;
    scenes.forEach((s, n) => s.classList.toggle('playing', n === k && moving()));
    body.classList.toggle('inside', k >= 0);
    if (small) jump.inert = k < 0;
    jumpLinks.forEach((a, n) => n === k ? a.setAttribute('aria-current', 'true') : a.removeAttribute('aria-current'));
    if (k >= 0 && jump.scrollWidth > jump.clientWidth) jump.scrollTo({ left: jumpLinks[k].offsetLeft - 20 });
    const g = k >= 0 && stops[k].g;
    jumpItems.forEach(e => e.classList.toggle('out', !!g && groups[e.dataset.g] !== g));
    if (k >= 0) clear();
  };

  // 묶음이 펼쳐지고 접히는 정도
  const breathe = dt => {
    groups.forEach(g => { const to = g === picked ? 1 : 0; g.open = dt === null ? to : to > g.open ? Math.min(1, g.open + dt / 1.1) : Math.max(0, g.open - dt / .9); });
    hubs.forEach(h => { h.warm = mix(h.warm, h === (hot ? hot.hub : hotHub) ? 1 : 0, dt === null ? 1 : Math.min(1, dt * 4)); });
  };

  const render = () => {
    queued = false;
    if (!moving()) { breathe(null); }
    slide();
    const tops = scenes.map(s => s.getBoundingClientRect().top);
    if (calm.matches) {
      pose(0); cam = view(-1); cam.ay = mid.y - scrollY;
      drawNight(0);
      let k = -1; tops.forEach((t, n) => { if (t <= 60) k = n; });
      return setNow(k);
    }
    // 섹션이 화면 아래에 있는 동안 전환을 끝낸다. 글자는 그 뒤에 들어온다.
    const goal = tops.map((t, n) => small ? clamp((H * 1.05 - t) / (H * .4)) : n ? clamp((H * 1.62 - t) / (H * .84)) : clamp((scrollY - H * .4) / (H * .5))), far = !render.y && render.y !== 0 || Math.abs(scrollY - render.y) > H * 1.5;
    render.y = scrollY;
    const ts = render.ts = goal.map((g, n) => { const v = render.ts?.[n] ?? g, d = g - v; return far || !moving() || Math.abs(d) < .003 ? g : v + d * .14; });
    let k = -1; ts.forEach((t, n) => { if (t > 0) k = n; });
    const t = k < 0 ? 0 : ease(ts[k]), j = k < 0 ? 0 : k === 0 ? t : 1;
    pose(j);
    if (k < 0) cam = view(-1);
    else {
      const from = view(k - 1), to = view(k), m = {};
      for (const key of ['fx', 'fy', 'ax', 'ay']) m[key] = mix(from[key], to[key], t);
      m.z = Math.exp(mix(Math.log(from.z), Math.log(to.z), t));
      cam = m;
      if (k) {
        // 프로젝트에서 프로젝트로: 별은 앞뒤 글 사이의 빈 곳을 지난다
        m.z *= 1 - .3 * Math.sin(Math.PI * t); m.ay += Math.sin(Math.PI * t) * H * (small ? .26 : .18);
        const pull = ease(clamp(t * 6)) * (1 - ease(clamp((t - .6) / .4))), x = sx(stops[k]), y = sy(stops[k]);
        m.ax += (Math.min(W * .84, Math.max(W * .3, x)) - x) * pull; m.ay += (Math.min(H * .8, Math.max(H * .3, y)) - y) * pull;
      }
    }
    // 좁은 화면에서는 별이 앞 프로젝트의 글을 지나지 않게, 두 글 사이의 빈 곳에 두고 함께 움직인다
    if (small && k >= 0) cam.ay = mix(cam.ay, tops[k] - 6, ease(clamp(t / .4)));
    // 글이 올라오면 별은 물러난다.
    const quiet = n => mix(1, small ? 0 : .12, ease(clamp((H * .62 - tops[n]) / (H * .4))));
    leave = small ? clamp((tops[0] - H * .4) / (H * .35)) : clamp(1 - (k === 0 ? ts[0] * 2.6 : k > 0 ? 1 : 0)); // 좁은 화면은 목록을 다 읽은 뒤에 사라진다
    if (k >= 0 && t < 1) {
      if (k) drawInside(k - 1, quiet(k - 1)); else drawNight(j);
      flood(k, t);
      drawInside(k, ease(clamp((t - .45) / .55)), true);
    } else if (k < 0) drawNight(0); else drawInside(k, quiet(k));
    enter.style.opacity = leave; enter.style.visibility = leave ? '' : 'hidden';
    setNow(k >= 0 && t > .5 ? k : Math.max(-1, k - 1));
    scenes.forEach((s, n) => {
      if (tops[n] > H * 1.2 || tops[n] < -s.offsetHeight) return;
      s.style.setProperty('--fill', clamp((H * .74 - tops[n]) / (H * .34)));
      const at = risers[n].map(e => e.offsetParent ? e.getBoundingClientRect().top - (1 - (e.rise ?? 1)) * 72 : 0);
      risers[n].forEach((e, i) => { const v = ease(clamp((H * 1.02 - at[i]) / (H * .26))); if (v !== e.rise) { e.rise = v; e.style.setProperty('--rise', v); } });
    });
  };
  const ask = () => { if (!queued && !looping) { queued = true; requestAnimationFrame(render); } };

  let turn = 0;
  more.addEventListener('click', () => scrollTo({ top: innerHeight * .62, behavior: calm.matches ? 'auto' : 'smooth' }));
  jump.addEventListener('focusin', () => ask()); jump.addEventListener('focusout', () => ask());
  const tick = ms => {
    if (!moving()) { looping = false; render(); return; }
    const gap = (ms - last) / 1000 || .016, dt = Math.min(.05, gap); last = ms;
    clock += dt;
    if (grow < 1) grow = Math.min(1, grow + Math.min(.3, Math.max(0, gap)) / 2.6);
    requestAnimationFrame(tick); // 한 장면에서 오류가 나도 다음 장면은 이어서 그린다
    breathe(dt);
    if (now < 0 && fly < .8) paint(groups[turn = (turn + 1) % groups.length]);
    render();
  };
  const run = () => { if (moving() && !looping) { looping = true; last = performance.now(); requestAnimationFrame(tick); } else ask(); };

  const mark = () => {
    const h = hot ? hot.hub : hotHub;
    sections.forEach((s, i) => { s.classList.toggle('open', picked === groups[i]); s.classList.toggle('rest', !!picked && picked !== groups[i]); });
    rows.forEach((a, i) => a.classList.toggle('on', hubs[i] === h));
  };
  const pick = (g, h = null, d = null) => {
    if (g === picked && h === hotHub && d === hot) return;
    picked = g; hotHub = h; hot = d; mark();
    tip.hidden = !hot;
    if (hot) {
      const img = tip.querySelector('img');
      img.hidden = !hot.image; if (hot.image) img.src = hot.image;
      tip.querySelector('strong').textContent = hot.title;
      tip.querySelector('span').textContent = hot.tags.join(', ');
      const b = panel.getBoundingClientRect(), x = sx(hot) - b.left, y = sy(hot) - b.top, w = tip.offsetWidth, hh = tip.offsetHeight;
      tip.style.left = Math.max(0, Math.min(b.width - w, x + 26 + w > b.width ? x - w - 26 : x + 26)) + 'px';
      tip.style.top = Math.max(0, Math.min(b.height - hh, y - 24)) + 'px';
    }
    ask();
  };
  const clear = () => { panel.style.cursor = ''; pick(null); };
  const near = (e, l, r) => l.map(p => [Math.hypot(sx(p) - e.clientX, sy(p) - e.clientY), p]).filter(v => v[0] < r).sort((a, b) => a[0] - b[0])[0]?.[1];
  const hit = e => {
    if (picked && picked.open > .7) {
      const hub = near(e, picked.hubs, 28); if (hub) return { hub };
      const dot = near(e, picked.hubs.flatMap(h => h.dots), 18); if (dot) return { dot };
    }
    const group = groups.filter(g => g !== picked && Math.hypot(sx(g) - e.clientX, sy(g) - e.clientY) < size(g) * (small ? 1.7 : 1.5)).sort((a, b) => b.i - a.i)[0];
    return group ? { group } : {};
  };
  // 한 번 펼친 묶음은 다른 묶음에 닿거나 지도를 벗어날 때까지 그대로 둔다
  panel.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch' || now >= 0 || fly > .12) return;
    const h = hit(e);
    panel.style.cursor = h.hub || h.dot || h.group ? 'pointer' : '';
    if (h.group) { if (!picked || picked.open > .7) pick(h.group); }
    else pick(picked, h.hub || null, h.dot || null);
  });
  panel.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') clear(); });
  panel.addEventListener('click', e => {
    if (e.target.closest('button') || now >= 0 || (!small && fly > .12)) return;
    const h = hit(e);
    if (h.hub && h.hub.url) location.href = h.hub.url;
    else if (h.hub) location.hash = 'p-' + h.hub.slug;
    else if (h.dot && h.dot.hub.url) location.href = `${h.dot.hub.url}#${h.dot.id}`;
    else if (h.dot) location.hash = 'p-' + h.dot.hub.slug;
    else pick(h.group || null); // 손가락으로는 눌러서 펼치고, 빈 곳을 누르면 접는다
  });
  sections.forEach((s, i) => {
    s.addEventListener('pointerenter', e => { if (e.pointerType !== 'touch') pick(groups[i]); });
    s.addEventListener('pointerleave', clear);
    s.addEventListener('focusin', () => pick(groups[i])); s.addEventListener('focusout', clear);
  });
  rows.forEach((a, n) => {
    const on = e => { if (e.pointerType !== 'touch') pick(hubs[n].g, hubs[n]); };
    a.addEventListener('pointerenter', on); a.addEventListener('focus', on);
    a.addEventListener('pointerleave', () => pick(hubs[n].g));
  });
  const name = () => { stop.hidden = calm.matches; stop.textContent = paused ? 'Resume motion' : 'Pause motion'; };
  stop.addEventListener('click', () => {
    paused = !paused; grow = 1;
    try { localStorage.setItem('map-paused', paused ? '1' : '0'); } catch (e) { /* 저장을 막은 브라우저 */ }
    scenes.forEach((e, n) => e.classList.toggle('playing', n === now && !paused));
    name(); run();
  });

  // 결정 화면을 작은 그림으로 줄여 점 자리에 둔다. 프로젝트마다 하나만 쓴다
  const thumbs = () => hubs.forEach(h => {
    const d = h.dots.find(q => q.image);
    if (!d) return;
    const im = new Image();
    im.onload = () => {
      const c = document.createElement('canvas'), s = Math.max(112 / im.width, 80 / im.height); c.width = 112; c.height = 80;
      const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(im, (112 - im.width * s) / 2, 0, im.width * s, im.height * s);
      d.thumb = c; ask();
    };
    im.src = d.image;
  });

  const start = () => { root.classList.toggle('motion', !calm.matches); name(); layout(); render(); run(); };
  if (moving() && scrollY < 10 && !location.hash) grow = 0;
  start();
  const land = () => { if (/^#p-/.test(location.hash) && scrollY < 10) $(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView(); };
  land();
  addEventListener('load', () => { land(); render(); thumbs(); setTimeout(() => root.classList.add('smooth'), 100); });
  document.fonts?.ready.then(() => { layout(); ask(); });
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', () => { layout(); ask(); });
  calm.addEventListener('change', () => { enter.removeAttribute('style'); start(); });
})();
