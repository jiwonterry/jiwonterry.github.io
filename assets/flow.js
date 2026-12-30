/* 눌러 보는 플로우. 표시된 자리나 "Next"를 누르면 목업이 실제로 움직인다.
   단계는 content/<프로젝트>/flows.json 에 적는다. 목업 안의 도우미는 flow-agent.js */
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)'), narrow = matchMedia('(max-width: 760px)');
  const el = (tag, cls, html = '') => { const e = document.createElement(tag); if (cls) e.className = cls; e.innerHTML = html; return e; };
  const nap = ms => new Promise(r => setTimeout(r, ms));
  const LOADING = '<p>Loading the screen<i></i></p>';
  const players = [];
  let big = false; // 휴대폰: 화면 전체를 줄여 보이다가(기본), 크게 보기를 누르면 누를 자리를 당겨 보인다. 한 번 고르면 모든 플로우에 이어진다
  let seq = 0;
  addEventListener('message', e => { if (e.data?.flow === 1) players.find(p => p.frame?.contentWindow === e.source)?.hear(e.data); });

  class Flow {
    constructor(root) {
      this.root = root; this.data = JSON.parse(root.querySelector('script').textContent); this.steps = this.data.steps;
      this.n = 0; this.turn = 0; this.waiting = new Map(); this.busy = false; this.fast = false; this.want = this.failed = this.opening = false;
      [this.W, this.H] = this.data.size;
      const [pw, ph] = this.data.phone || this.data.size; this.phone = [pw, ph];
      root.classList.toggle('tall', this.H > this.W); root.style.setProperty('--w', this.W); root.style.setProperty('--h', this.H);
      this.stage = el('div', 'flow-stage'); this.cam = el('div', 'flow-cam'); this.shield = el('div', 'flow-shield');
      this.cover = el('div', 'flow-cover', LOADING); if (this.data.cover) this.cover.style.setProperty('--p', `url("${this.data.cover}")`);
      this.spot = el('button', 'flow-spot'); this.spot.type = 'button'; this.spot.hidden = true;
      this.stage.append(this.cam, this.shield, this.spot, this.cover);
      this.bar = el('div', 'flow-bar'); this.say = el('div', 'flow-say'); this.say.setAttribute('aria-live', 'polite');
      const ctl = el('div', 'flow-ctl'), btn = (t, f, c = '') => { const b = el('button', c, t); b.type = 'button'; b.onclick = f; ctl.append(b); return b; };
      this.back = btn('Back', () => this.go(this.n - 1)); this.play = btn('Try it yourself', () => this.free()); this.next = btn('Next', () => this.forward(), 'main');
      this.dots = el('div', 'flow-dots', this.steps.map(() => '<i></i>').join('')); this.dots.setAttribute('aria-hidden', 'true');
      this.count = el('p', 'flow-count'); this.count.setAttribute('aria-hidden', 'true');
      this.lens = el('button', 'flow-lens'); this.lens.type = 'button'; this.lens.onclick = () => this.resize(!big); this.bar.append(this.count, this.lens, this.say, ctl, this.dots); root.append(this.stage, this.bar);
      this.spot.onclick = () => this.forward();
      this.shield.onclick = () => { if (this.root.classList.contains('whole')) return this.resize(true); if (this.spot.hidden) return; this.spot.animate?.([{ transform: 'scale(1)' }, { transform: 'scale(1.06)' }, { transform: 'scale(1)' }], 320); };
      this.slide(); this.fit(); this.paint();
      new ResizeObserver(() => { clearTimeout(this.rt); this.rt = setTimeout(() => this.ready && this.aim(true), 120); }).observe(this.stage);
    }
    // 휴대폰에서 전체를 줄여 보일지, 크게 당겨 보일지
    fit() {
      const [w, h] = this.view || (this.data.phone && narrow.matches ? this.phone : [this.W, this.H]);
      this.root.classList.toggle('whole', narrow.matches && !big); this.root.style.setProperty('--vw', w); this.root.style.setProperty('--vh', h);
      this.lens.textContent = big ? 'Whole screen' : 'Zoom in';
    }
    resize(v) { // 누른 버튼이 손가락 밑에 그대로 있게 한다
      const y = this.lens.getBoundingClientRect().top; big = v; players.forEach(p => { p.fit(); if (p.ready && !p.busy) { p.paint(); p.aim(true); } });
      scrollBy({ top: this.lens.getBoundingClientRect().top - y, behavior: 'instant' });
    }
    // ---------- 목업과 주고받기 ----------
    load() {
      if (this.frame) return this.loading;
      this.root.classList.remove('failed'); if (this.data.cover) new Image().src = this.data.cover; // 불러오지 못했을 때 보일 그림
      this.cover.innerHTML = LOADING; this.cover.hidden = false; this.ready = this.failed = false; this.error = null;
      this.frame = el('iframe'); this.frame.title = this.data.title; this.frame.tabIndex = -1; this.frame.setAttribute('aria-hidden', 'true');
      this.view = this.data.phone && narrow.matches ? this.phone : [this.W, this.H];
      this.fit(); this.cam.style.width = this.view[0] + 'px'; this.cam.style.height = this.view[1] + 'px';
      const turn = ++this.turn; this.fresh = true; this.rushing = !!this.data.rush;
      return this.loading = (async () => {
        await new Promise((r, no) => { this.hello = r; setTimeout(() => no(new Error(turn === this.turn ? 'Took too long to load' : 'stale')), 45000); this.frame.src = this.root.dataset.src + (this.data.hash || ''); this.cam.replaceChildren(this.frame); });
        for (const code of this.data.setup) { await this.ask('js', { code }); await this.ask('calm'); }
        if (turn !== this.turn) throw new Error('stale');
        this.ready = true;
      })();
    }
    unload() { this.turn++; this.frame?.remove(); this.frame = this.loading = null; this.ready = this.busy = false; this.waiting.clear(); this.root.classList.remove('free'); this.spot.hidden = true; }
    hear(m) { if (m.ready) return this.hello?.(); const w = this.waiting.get(m.re); if (!w) return; this.waiting.delete(m.re); m.ok ? w[0](m.value) : w[1](new Error(m.error)); }
    ask(what, q = {}) {
      return new Promise((ok, no) => {
        const id = ++seq; this.waiting.set(id, [ok, no]); this.frame.contentWindow.postMessage({ flow: 1, id, do: what, ...q }, '*');
        setTimeout(() => this.waiting.delete(id) && no(new Error('No response: ' + what)), 15000);
      });
    }
    // ---------- 단계 ----------
    act(s) { return s.click ? ['click', s.click] : s.type ? ['type', s.type[0], s.type[1]] : s.pick ? ['pick', s.pick[0], s.pick[1]] : s.hover ? ['hover', s.hover] : null; }
    async perform(s) {
      const a = this.act(s); if (a) await this.ask(a[0], { at: a[1], text: a[2], enter: s.enter, fast: this.fast });
      if (s.upload) { await nap(200); await this.ask('upload', { text: s.upload, name: s.name }); }
      if (s.run) await this.ask('js', { code: s.run });
      if (s.wait != null) await (this.rushing ? this.ask('calm', { max: s.wait }) : nap(s.wait)); else if (a || s.run) await (this.fast ? this.ask('calm', { max: 450 }) : nap(450)); // 되감을 때는 바뀐 것이 끝나는 대로 다음으로
    }
    paint() {
      const s = this.steps[this.n], a = this.act(s), last = this.n === this.steps.length - 1;
      const hint = a ? { click: 'Click the highlighted spot.', type: 'Click the highlighted field to fill it in.', pick: 'Click the highlighted field to choose.', hover: 'Click the highlighted spot.' }[a[0]] : '';
      this.say.innerHTML = s.say + (hint ? `<span>${hint}</span>` : '');
      this.count.textContent = `Step ${this.n + 1} of ${this.steps.length}`;
      this.play.disabled = false; this.play.hidden = !last; this.back.disabled = this.n === 0; this.next.textContent = this.failed ? 'Try again' : last ? 'Restart' : 'Next';
      [...this.dots.children].forEach((d, i) => d.classList.toggle('on', i <= this.n));
    }
    async aim(still) {
      const s = this.steps[this.n], a = this.act(s), turn = this.turn, n = this.n;
      const zoom = s.view && s.view !== 'all' ? s.view : null; // view: "all"이나 없으면 화면 전체, 선택자면 그곳을 크게
      const m = await this.ask('measure', { at: a?.[1] ?? s.look, view: zoom, scroll: s.scroll, near: narrow.matches ? s.phone : null, font: narrow.matches });
      if (turn !== this.turn || n !== this.n) return;
      const L = a ? null : m.at; if (!a) m.at = null;
      const sw = this.stage.clientWidth, sh = this.stage.clientHeight, [w, h] = this.view;
      const cover = Math.max(sw / w, sh / h), whole = Math.min(sw / w, sh / h);
      let k = cover, t = m.view || m.at || L;
      if (m.view) { const pad = narrow.matches ? 20 : 48; k = Math.max(cover, Math.min(sw / (t.w + pad * 2), sh / (t.h + pad * 2), narrow.matches ? .95 : Math.max(1.05, whole * 1.7))); }
      if (narrow.matches && !m.view && (m.at || L)) k = Math.max(cover, Math.min(.8, sw / ((m.at || L).w + 40)));
      const cx = t ? t.x + t.w / 2 : w / 2, cy = t ? t.y + t.h / 2 : h / 2;
      let x = Math.min(0, Math.max(sw - w * k, sw / 2 - cx * k)), y = Math.min(0, Math.max(sh - h * k, sh / 2 - cy * k));
      if (m.at || L) { // 표시할 자리는 반드시 보이게
        const o = 18, r = m.at || L; if (r.w * k < sw - 2 * o) { x = Math.min(x, sw - o - (r.x + r.w) * k); x = Math.max(x, o - r.x * k); } if (r.h * k < sh - 2 * o) { y = Math.min(y, sh - o - (r.y + r.h) * k); y = Math.max(y, o - r.y * k); }
        x = Math.min(0, Math.max(sw - w * k, x)); y = Math.min(0, Math.max(sh - h * k, y));
      }
      const all = this.root.classList.contains('whole');
      if (all) { k = whole; x = (sw - w * k) / 2; y = (sh - h * k) / 2; }
      if (!all && narrow.matches && (m.font || 13) * k < 9.5) { // 휴대폰에서 글자가 너무 작으면 읽을 만큼 당기고, 표시할 자리를 가운데에 둔다
        k = Math.max(k, Math.min(1, 10.5 / (m.font || 13)));
        const v = m.view, f = m.at || L || m.near || v || { x: 0, y: 0, w, h };
        const put = (p, d, size, full) => { // 자리가 화면보다 크면 앞쪽부터, 모달처럼 정해진 곳(view)이 있으면 그 안에서
          const o = 14, room = size / k; let a = f[d] + 2 * o > room ? f[p] - o : f[p] + f[d] / 2 - room / 2;
          if (v && f !== v) a = v[d] + 2 * o > room ? Math.max(v[p] - o, Math.min(v[p] + v[d] + o - room, a)) : v[p] + v[d] / 2 - room / 2;
          return Math.min(0, Math.max(size - full * k, -a * k));
        };
        x = put('x', 'w', sw, w); y = put('y', 'h', sh, h);
        const wide = v || f; // 옆이 잘렸을 때만 밀 수 있다고 알린다
        if ((x + wide.x * k < -12 || x + (wide.x + wide.w) * k > sw + 12) && !this.say.querySelector('.more')) { const t = this.say.querySelector('span') || this.say.appendChild(el('span')); t.append(el('i', 'more', ' Slide sideways for more.')); }
      }
      if (still || this.fast) this.cam.style.transition = 'none';
      this.cam.style.transform = `translate(${x}px, ${y}px) scale(${k})`;
      if (still || this.fast) { this.cam.offsetWidth; this.cam.style.transition = ''; }
      const r = m.at || L; this.k = k;
      this.at = { x, y, k, r, hit: !!m.at }; this.spot.hidden = true;
      if (!r) return;
      this.mark();
      if (!still && !this.fast && !calm.matches) await nap(620);
      if (turn === this.turn && n === this.n) this.spot.hidden = false;
    }
    // 누를 자리에 표시를 놓는다
    mark() {
      const { x, y, k, r, hit } = this.at, sw = this.stage.clientWidth, sh = this.stage.clientHeight, p = hit ? 4 : 6, q = { l: Math.max(3, x + r.x * k - p), t: Math.max(3, y + r.y * k - p) };
      Object.assign(this.spot.style, { left: q.l + 'px', top: q.t + 'px', width: Math.min(sw - 3, x + (r.x + r.w) * k + p) - q.l + 'px', height: Math.min(sh - 3, y + (r.y + r.h) * k + p) - q.t + 'px' });
      this.spot.style.setProperty('--hit', Math.min(0, (Math.min(parseFloat(this.spot.style.width), parseFloat(this.spot.style.height)) - 40) / 2) + 'px'); // 줄여 보여도 손가락으로 누를 만큼
      this.spot.classList.toggle('look', !hit); this.spot.tabIndex = hit ? 0 : -1; this.spot.setAttribute('aria-label', hit ? 'Click the highlighted spot: ' + this.say.textContent : ''); this.spot.toggleAttribute('aria-hidden', !hit);
    }
    // 휴대폰에서는 화면을 옆으로 밀어 잘린 곳을 본다. 위아래로 밀면 페이지가 움직인다
    slide() {
      let from = null, moved = false;
      this.stage.addEventListener('pointerdown', e => { moved = false; from = narrow.matches && big && this.at && !this.busy && !this.root.classList.contains('free') ? { id: e.pointerId, px: e.clientX, x: this.at.x } : null; });
      this.stage.addEventListener('pointermove', e => {
        if (!from || e.pointerId !== from.id) return;
        const d = e.clientX - from.px; if (!moved && Math.abs(d) < 8) return;
        if (!moved) { moved = true; this.stage.setPointerCapture(e.pointerId); this.cam.style.transition = 'none'; }
        this.at.x = Math.min(0, Math.max(this.stage.clientWidth - this.view[0] * this.at.k, from.x + d));
        this.cam.style.transform = `translate(${this.at.x}px, ${this.at.y}px) scale(${this.at.k})`; if (this.at.r) this.mark();
      });
      const end = () => { if (moved) { this.cam.offsetWidth; this.cam.style.transition = ''; } from = null; };
      this.stage.addEventListener('pointerup', end); this.stage.addEventListener('pointercancel', end);
      this.stage.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true); // 민 것은 누른 것이 아니다
    }
    async show(n) { this.n = n; this.paint(); const s = this.steps[n];  if (s.before) { await this.ask('js', { code: s.before }); await (this.cover.hidden ? nap(300) : this.ask('calm', { max: 600 })); }
      if (this.rushing) { // 목업의 타이머까지 모두 끝난 뒤에 보인다
        const w = this.act(s)?.[1] || s.look; if (w) await this.ask('js', { code: `await __flow.until(${JSON.stringify(w)})` });
        await this.ask('calm');
      }
      if (this.fresh) { await this.ask('calmed'); this.fresh = this.rushing = false; }
      await this.aim(this.fast || !this.cover.hidden); this.cover.hidden = true; } // 처음 열 때는 커서를 기다리지 않고 바로 보인다
    async forward() {
      if (this.failed) return this.go(this.n); // Try again
      if (this.opening || !this.frame) { this.want = true; return this.open(); } // 불러오는 중에 누른 것은 기억했다가, 준비되면 넘어간다
      if (this.busy || !this.ready) return;
      if (this.root.classList.contains('free') || this.n === this.steps.length - 1) return this.go(0);
      this.busy = true; const turn = this.turn, n = this.n;
      try { this.spot.hidden = true; await this.perform(this.steps[this.n]); if (turn === this.turn) await this.show(this.n + 1); }
      catch (e) { if (turn === this.turn) { console.warn('Flow', this.data.id, n + 1, e.message); return this.go(n + 1); } } // 한 번은 새 목업에서 스스로 다시 해 본다
      if (turn === this.turn) this.busy = false;
    }
    // 이전으로, 처음으로: 새 목업에서 앞 단계를 빠르게 다시 밟는다
    async go(n) {
      this.unload(); this.busy = true;
      try { const p = this.load(), turn = this.turn; this.n = 0; this.paint(); await p; this.fast = true; for (let i = 0; i < n; i++) { if (this.steps[i].before) await this.ask('js', { code: this.steps[i].before }); await this.perform(this.steps[i]); if (turn !== this.turn) return; } this.fast = false; await this.show(n); } catch (e) { if (e.message !== 'stale') { this.n = n; this.fail(e); } } finally { this.fast = false; this.busy = false; }
    }
    fail(e) { if (e.message === 'stale') return; this.error = e.message; console.warn('Flow', this.data.id, this.n + 1, e.message); this.failed = true; this.root.classList.add('failed'); this.ready = false; this.spot.hidden = true; this.cover.innerHTML = '<p>This screen did not load. Press Try again.</p>'; this.cover.hidden = false; this.paint(); }
    // 마지막 단계에서 목업을 직접 눌러 보게 한다
    free() {
      if (!this.ready || this.busy) return;
      this.spot.hidden = true; this.root.classList.add('free'); this.play.disabled = true; this.frame.tabIndex = 0; this.frame.removeAttribute('aria-hidden');
      this.say.innerHTML = 'You can now click around the mockup freely.<span>To start over, use the button on the right.</span>';
    }
    // 넘어가거나 불러오는 동안 Next에 진행 표시를 보인다
    get busy() { return this._busy; }
    set busy(v) { this._busy = v; this.root.classList.toggle('busy', v); this.next?.setAttribute('aria-busy', v); }
    async open() {
      if (this.frame) return;
      this.opening = this.busy = true;
      try { this.n = 0; await this.load(); await this.show(0); } catch (e) { this.fail(e); }
      this.opening = this.busy = false;
      if (this.want) { this.want = false; if (this.ready) return this.forward(); }
    }
  }
  document.querySelectorAll('.flow').forEach(r => { const p = new Flow(r); players.push(p); r.flow = p; });
  if (!players.length) return;
  narrow.addEventListener('change', () => players.forEach(p => { p.fit(); if (p.ready && !p.busy) p.aim(true); }));
  // 가까이 오면 미리 불러오고, 최근에 본 네 개까지는 하던 자리 그대로 남겨 둔다
  if (!/[?&]flow-test/.test(location.search)) {
    const KEEP = 4, close = new Set(); let used = 0, working = false;
    const reset = p => { p.unload(); p.n = 0; p.paint(); p.cover.hidden = false; };
    const room = () => { const open = players.filter(p => p.frame).sort((a, b) => a.used - b.used); for (const p of open) { if (players.filter(x => x.frame).length <= KEEP) break; if (!close.has(p) && !p.busy) reset(p); } };
    const gap = p => { const r = p.root.getBoundingClientRect(); return Math.max(0, r.top - innerHeight, -r.bottom); };
    // 보이는 것은 바로, 다가오는 것은 가까운 순서로 하나씩
    const preload = async () => {
      if (working) return; working = true;
      for (let p; (p = [...close].filter(x => !x.frame).sort((a, b) => gap(a) - gap(b))[0]);) { await p.open(); room(); }
      working = false;
    };
    const near = new IntersectionObserver(es => { es.forEach(e => { const p = e.target.flow; if (e.isIntersecting) { p.used = ++used; close.add(p); } else close.delete(p); }); preload(); }, { rootMargin: '1400px 0px' });
    const seen = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.flow.used = ++used; e.target.flow.open().then(room); } }));
    players.forEach(p => { near.observe(p.root); seen.observe(p.root); });
  }
  window.Flows = players;
})();
