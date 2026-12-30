/* AIBA · 시안 3 도우미형 (Faire · Macy's style; stored as option "d"). UX proposal, not yet agreed with PM
   Research: Macy's "Ask Macy's" (2026-12-18). The AI Buying Agent entry next to the header search box (aiba/gnb-entry.js) opens a panel
   on the right; the page stays where it was, dimmed behind it.
   - Panel: header band (name · BETA · Clear chat · full page · close), terms line, greeting, suggestion chips,
     input at the bottom with the beta note and questions left.
   - Answers stay in the panel: short text, a few product cards with Add, "See all N styles", and refine chips.
     Chips are filters (no question used); typed text uses a question. Same data and filters as 시안 C (aiba/agent-c.js).
   - Search box focus (D only): "AI Buying Agent" chips at the top of the search dropdown open the panel.
   - "See all" / full-page icon open the agent page with this same thread (C layout).
   Also: asks about this style under Add to Bag on the product page, and "Find similar" on product cards (Faire).
   Shown when the prototype option is 3 and the buyer is in the beta.
   시안 2 (오른쪽 드로어형, 'c') opens the same panel for general browsing: home module and category strip chips, and a round
   button at the bottom right (Walmart). No product-page asks, Find similar, preview or docking there. */
(function () {
  const A = window.AIBA;
  if (!A || !A._cx) return;
  const X = A._cx;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (p, s) => '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const mark = s => A.mark ? A.mark(s) : '';
  const P = id => byId[id];
  const isD = () => { try { return localStorage.getItem('aibaHomeVariant') === 'd'; } catch (e) { return false; } };
  const on = () => isD() && A.isBetaBuyer !== false;
  // 시안 2 (stored as 'c') uses the same panel for general browsing (Walmart): opened from the home module, the category
  // strip and a round button at the bottom right. Product-page asks, Find similar and docking stay 시안 3 only.
  const isC = () => { try { return localStorage.getItem('aibaHomeVariant') === 'c'; } catch (e) { return false; } };
  const panelOn = () => (isD() || isC()) && A.isBetaBuyer !== false;
  const leftQ = () => (A._questionsLeft ? A._questionsLeft() : 20);
  const TREND_Q = 'What’s trending this week?';
  const CHIPS = X.POP.map(p => p.q).concat(TREND_Q);

  let chat = null, busy = false;

  // The header entry next to the search box (aiba/gnb-entry.js) opens this panel when the option is D.
  const btn = A.gnbEntry || document.createElement('a');

  // ---------- panel ----------
  const ov = document.createElement('div'); ov.className = 'aiba-dov'; ov.hidden = true;
  const dr = document.createElement('aside');
  dr.className = 'aiba-dr'; dr.hidden = true;
  dr.setAttribute('role', 'dialog'); dr.setAttribute('aria-modal', 'true'); dr.setAttribute('aria-label', 'AI Buying Agent');
  // Same look as the 필터형 conversation column (aiba/agent-c.js): warm off-white, quiet header, serif headline, outline chips
  dr.innerHTML = '<div class="aiba-dr-hd"><span class="aiba-dr-name">' + mark(16) + 'AI Buying Agent<sup>BETA</sup></span>' +
    '<button type="button" class="aiba-dr-ic" data-d-clear aria-label="New chat" title="New chat">' + svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 16) + '</button>' +
    '<button type="button" class="aiba-dr-ic" data-d-full aria-label="Open the full page" title="Open the full page">' + svg('<path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/>', 16) + '</button>' +
    '<button type="button" class="aiba-dr-ic" data-d-close aria-label="Close" title="Close">' + svg('<path d="M6 6l12 12M18 6 6 18"/>', 16) + '</button></div>' +
    '<div class="aiba-dr-body" tabindex="-1"></div>' +
    '<div class="aiba-dr-foot"><p class="aiba-dr-ctx" hidden>' + svg('<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', 14) + 'Viewing <b></b></p><form class="aiba-dr-in" data-d-ask><label for="aiba-dq" style="position:absolute;left:-9999px">Ask AI Buying Agent</label>' +
    '<input id="aiba-dq" autocomplete="off" placeholder="Ask about styles, prices or ship dates"><button type="submit" aria-label="Send">' + svg('<path d="M12 19V5M6 11l6-6 6 6"/>', 16) + '</button></form>' +
    '<p class="aiba-dr-note"></p></div>';
  document.body.appendChild(ov); document.body.appendChild(dr);
  const body = dr.querySelector('.aiba-dr-body'), note = dr.querySelector('.aiba-dr-note'), input = dr.querySelector('#aiba-dq'), ctx = dr.querySelector('.aiba-dr-ctx');

  const noteH = () => leftQ() + ' of 20 questions left today · Suggestions and filters are free<br>Beta · Suggestions use FASHIONGO data and may not always be accurate. By using it, you agree to the <a href="#home" onclick="return false">Terms of Use</a> and <a href="#home" onclick="return false">Privacy Policy</a>.';
  const chipH = (q, i) => '<button type="button" class="aiba-dr-chip" data-d-q="' + i + '">' + esc(q) + '</button>';
  const onItem = () => (location.hash || '#home').slice(1) === 'item' && P(st.item);
  function startH() {
    const p = isD() && onItem();
    if (p) return '<div class="aiba-dr-start"><div class="aiba-cit aiba-dr-it"><img src="' + p.img + '" alt=""><div><small>' + esc(p.vendor) + '</small><b>' + esc(p.name) + '</b><span>$' + p.price.toFixed(2) + (p.ship ? ' · ' + esc(p.ship) : '') + '</span></div></div>' +
      '<h2 class="aiba-dr-hi">What would you like to know about <em>this style</em>?</h2>' +
      '<div class="aiba-dr-sec"><span>Ask about this style</span><div class="aiba-dr-chips">' + X.ITEM_ASK(p).map(a => '<button type="button" class="aiba-dr-chip" data-d-ia="' + a[0] + '">' + esc(a[1]) + '</button>').join('') + '</div></div></div>';
    return '<div class="aiba-dr-start"><h2 class="aiba-dr-hi">What are you stocking for <em>spring</em>?</h2>' +
      '<p class="aiba-dr-sub">Ask in your own words, or start from what buyers search most this week.</p>' +
      '<div class="aiba-dr-sec"><span>Popular with buyers this week</span><div class="aiba-dr-chips">' + CHIPS.map(chipH).join('') + '</div></div></div>';
  }
  const meH = t => '<div class="aiba-dr-me">' + esc(t) + '</div>';
  // Same product card as the base PLP (index.html card()) and the same hover Add to Bag as 시안 C
  // Options 2 and 3: the button opens Quick Shop (color · pack) because FASHIONGO styles come in many colors and packs
  const cardH = p => '<div class="aiba-cc">' + window.card(p, 1, 9).replace('loading="lazy"></div>', 'loading="lazy"><button type="button" class="aiba-cadd" data-d-add="' + p.id + '">Quick Shop' + '</button></div>') + '</div>';
  function turnH(s, i, live) {
    const tu = s.turns[i], items = X.apply(s, tu.fl);
    const cs = live ? X.chips(s, tu.fl, items) : [];
    return '<div class="aiba-dr-turn" data-d-t="' + i + '">' + (i ? meH(tu.label) : '') +
      '<div class="aiba-dr-ai"><span class="aiba-dr-mk">' + mark(18) + '</span><p>' + X.say(s, i) + '</p></div>' +
      (tu.fl.length ? '<div class="aiba-dr-fl">' + tu.fl.map(k => '<span>' + esc(X.f(k)[0]) + '</span>').join('') + '</div>' : '') +
      (items.length ? '<div class="aiba-dr-cards">' + items.slice(0, 4).map(cardH).join('') + '</div>' +
        (items.length > 4 ? '<button type="button" class="aiba-dr-all" data-d-full>See all ' + items.length + ' styles' + svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 14) + '</button>' : '') : '') +
      (live && s.item && !cs.length ? '<div class="aiba-dr-ref"><span>Ask more about this style</span>' + X.ITEM_ASK(P(s.item)).filter(x => x[0] !== s.ik).map(x => '<button type="button" class="aiba-cchip" data-d-ia="' + x[0] + '">' + esc(x[1]) + '</button>').join('') + '</div>' : '') +
      (cs.length ? '<div class="aiba-dr-ref"><span>Narrow it down</span>' + cs.map(c => '<button type="button" class="aiba-cchip" data-d-f="' + c[0] + '">' + esc(X.f(c[0])[0]) + ' <small>' + c[1] + '</small></button>').join('') + '</div>' : '') +
      '</div>';
  }
  const fbH = () => '<div class="aiba-dr-fb">Was this helpful? <button type="button" data-d-fb aria-label="Helpful">' + svg('<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.3 20H7"/>', 15) + '</button><button type="button" data-d-fb aria-label="Not helpful">' + svg('<path d="M17 13V4h3v9zM17 13l-4 7a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.3l1.2-6A2 2 0 0 1 6.7 4H17"/>', 15) + '</button></div>';
  function threadH() {
    const s = chat.c, last = s.turns.length - 1;
    return meH(chat.text) + s.turns.map((tu, i) => turnH(s, i, i === last)).join('') + (s.turns.length > 1 ? fbH() : '');
  }
  const thH = inner => '<div class="aiba-dr-th">' + inner + '</div>';
  const cur = () => { const a = body.querySelectorAll('.aiba-dr-th'); return a[a.length - 1] || body; }; // the live thread
  const viewH = p => '<div class="aiba-dr-view"><span>Viewing <b>' + esc(p.name) + '</b></span></div>' +
    '<div class="aiba-dr-try"><span>Try asking</span><div class="aiba-dr-chips">' + X.ITEM_ASK(p).map(a => '<button type="button" class="aiba-dr-chip" data-d-ia="' + a[0] + '">' + esc(a[1]) + '</button>').join('') + '</div></div>';
  function paintBody() {
    body.innerHTML = chat ? thH(threadH()) : startH();
    note.innerHTML = noteH();
    dr.querySelector('[data-d-full]').hidden = !chat;
    dr.querySelector('[data-d-clear]').hidden = !chat;
  }
  const status = steps => '<div class="aiba-dr-wait"><div class="aiba-dr-ai"><span class="aiba-dr-mk">' + mark(18) + '</span><p class="aiba-dr-step">' + esc(steps[0]) + '…</p></div><div class="aiba-dr-cards sk"><i></i><i></i><i></i><i></i></div></div>';
  function wait(steps, done, into) {
    busy = true;
    const host = into || body;
    host.insertAdjacentHTML('beforeend', status(steps));
    const w = host.lastElementChild, st = w.querySelector('.aiba-dr-step');
    w.scrollIntoView({ behavior: 'smooth', block: 'start' });
    steps.slice(1).forEach((t, k) => setTimeout(() => { st.textContent = t + '…'; }, 380 * (k + 1)));
    setTimeout(() => { w.remove(); busy = false; done(); }, 380 * steps.length + 200);
  }

  // ---------- flows ----------
  // append: keep the earlier conversation above and start the new thread under it (docked panel, follow-up asks)
  function begin(text, c, append) {
    if (busy) return;
    chat = c || { text: text, from: 'd', kw: '', svc: '' };
    text = chat.text;
    chat.page = pageKey();
    X.init(chat);
    if (append && body.querySelector('.aiba-dr-th')) {
      body.querySelectorAll('.aiba-dr-ref,.aiba-dr-fb,.aiba-dr-try').forEach(e => e.remove());
      body.insertAdjacentHTML('beforeend', thH(meH(text)));
      const th = cur();
      th.scrollIntoView({ behavior: 'smooth', block: 'start' });
      wait(['Checking FASHIONGO vendors', 'Ranking by wholesale orders'], () => { th.innerHTML = threadH(); th.scrollIntoView({ behavior: 'smooth', block: 'start' }); showTools(); }, th);
    } else {
      body.innerHTML = thH(meH(text));
      note.innerHTML = noteH();
      wait(['Checking FASHIONGO vendors', 'Ranking by wholesale orders'], () => { paintBody(); body.scrollTop = 0; }, cur());
    }
  }
  const pageKey = () => location.hash + (location.hash === '#item' ? ':' + st.item : '');
  const showTools = () => { note.innerHTML = noteH(); dr.querySelector('[data-d-full]').hidden = !chat; dr.querySelector('[data-d-clear]').hidden = !chat; };
  function refine(fl, label, noteText, lead) {
    if (busy || !chat) return;
    const s = chat.c, th = cur();
    body.querySelectorAll('.aiba-dr-ref,.aiba-dr-fb,.aiba-dr-try').forEach(e => e.remove());
    th.insertAdjacentHTML('beforeend', meH(label));
    const me = th.lastElementChild;
    wait(['Checking FASHIONGO vendors', 'Applying ' + label], () => {
      s.turns.push({ fl: fl, label: label, note: noteText, lead: lead });
      me.remove();
      const i = s.turns.length - 1;
      th.insertAdjacentHTML('beforeend', turnH(s, i, true) + fbH());
      const all = th.querySelectorAll('[data-d-t="' + i + '"]'); all[all.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, th);
  }
  const lastFl = () => chat.c.turns[chat.c.turns.length - 1].fl;

  // On a product page (desktop) the panel docks beside the page like Faire: no dim, the page stays usable and makes room.
  // Elsewhere it opens over a dimmed page like Macy's.
  const wide = () => window.matchMedia('(min-width:601px)').matches;
  let hideT = 0, docked = false;
  function open(text) {
    if (!panelOn()) return;
    hidePeek();
    const wasDocked = !dr.hidden && docked && dr.classList.contains('in');
    clearTimeout(hideT);
    docked = isD() && !!onItem() && wide();
    dr.classList.toggle('dock', docked);
    dr.setAttribute('aria-modal', String(!docked));
    ov.hidden = docked; dr.hidden = false;
    requestAnimationFrame(() => { if (!docked) ov.classList.add('in'); dr.classList.add('in'); });
    document.body.classList.toggle('aiba-dopen', !docked);
    document.body.classList.toggle('aiba-ddock', docked);
    btn.setAttribute('aria-expanded', 'true');
    fab.classList.add('off');
    // A thread started on another page gives way to this page's start (e.g. the product page asks)
    if (wasDocked) { if (text) begin(text, null, !!chat); return; } // already beside the page: keep the conversation
    if (!text && chat && isD() && chat.page !== pageKey()) chat = null; // 시안 2 keeps the thread across pages
    if (text) begin(text); else paintBody();
    ctx.hidden = !(isD() && onItem()); if (!ctx.hidden) ctx.querySelector('b').textContent = onItem().name;
    if (!docked) setTimeout(() => input.focus(), 250);
  }
  function close(keepFocus) {
    ov.classList.remove('in'); dr.classList.remove('in');
    document.body.classList.remove('aiba-dopen', 'aiba-ddock');
    btn.setAttribute('aria-expanded', 'false');
    fab.classList.remove('off');
    hideT = setTimeout(() => { ov.hidden = true; dr.hidden = true; }, 220);
    if (keepFocus !== true && btn.focus) btn.focus();
  }
  A.dOpen = open;
  // 시안 2: home module / category strip chips start a thread in the panel (c = a chat object, as A.openChat takes)
  A.panelChat = c => { if (!panelOn()) return false; open(); begin('', c); return true; };
  // Option switched (aiba/agent-home.js A.setVariant): drop the conversation and close, so the new option starts clean
  A._dReset = () => { chat = null; busy = false; if (!dr.hidden) close(true); try { sessionStorage.removeItem('aibaDPeekOff'); } catch (e) { /* storage blocked */ } };

  ov.addEventListener('click', close);
  const PEEK_OFF = 'aibaDPeekOff'; // closed by the buyer: no preview, no auto panel on product pages for this session
  const peekOff = () => { try { return sessionStorage.getItem(PEEK_OFF) === '1'; } catch (e) { return false; } };
  const setPeekOff = () => { try { sessionStorage.setItem(PEEK_OFF, '1'); } catch (e) { /* storage blocked */ } };
  const userClose = () => { if (docked) setPeekOff(); close(); };
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !dr.hidden) userClose(); });
  dr.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-d-close]')) { userClose(); if (isC()) fab.focus(); return; }
    if (t.closest('[data-d-clear]')) { chat = null; paintBody(); input.focus(); return; }
    if (t.closest('[data-d-full]')) { if (chat && A.openChat) { const c = chat; close(); A.openChat(c); } return; }
    const q = t.closest('[data-d-q]'); if (q) { begin(CHIPS[+q.dataset.dQ]); return; }
    const ia = t.closest('[data-d-ia]'); if (ia && onItem()) { begin('', A._itemChat(st.item, ia.dataset.dIa), !!chat); return; }
    const fch = t.closest('[data-d-f]'); if (fch) { const k = fch.dataset.dF; refine(lastFl().concat(k), X.f(k)[0]); return; }
    const add = t.closest('[data-d-add]'); if (add) { e.stopPropagation(); if (A.quickShop) A.quickShop(add.dataset.dAdd); else X.addPack(P(add.dataset.dAdd), add); return; } // options 2 and 3: Quick Shop
    if (t.closest('[data-item]') && !t.closest('[data-fav]') && !docked) close(true); // the base opens the product page; there the panel docks again
    const fb = t.closest('[data-d-fb]'); if (fb) { fb.parentNode.textContent = 'Thanks for the feedback.'; }
  });
  dr.addEventListener('submit', e => {
    e.preventDefault();
    const text = input.value.trim();
    if (!text || busy) return;
    if (!A._useQuestion || !A._useQuestion()) { input.value = ''; input.placeholder = 'You’ve used today’s 20 questions. Chips still work.'; note.innerHTML = noteH(); return; }
    input.value = '';
    if (!chat) { begin(text); return; }
    const r = X.parse(text);
    if (r.fl.length) {
      const s = chat.c, price = k => /^(max|u\d)/.test(k), base = r.fl.some(price) ? lastFl().filter(k => !price(k)) : lastFl();
      const all = Array.from(new Set(base.concat(r.fl)));
      if (X.apply(s, all).length) refine(all, text);
      else refine(Array.from(new Set(s.turns[0].fl.concat(r.fl))), text, undefined, 'Nothing matched all of your filters, so I kept only <b>' + esc(r.fl.map(k => X.f(k)[0]).join(', ')) + '</b>.');
    } else begin(text, null, true);
    note.innerHTML = noteH();
  });

  // ---------- search dropdown block (D only) ----------
  const drop = document.getElementById('sdrop');
  const sd = document.createElement('div'); sd.className = 'aiba-dsd'; sd.hidden = true;
  sd.innerHTML = '<p class="aiba-dsd-h">' + mark(16) + 'Ask AI Buying Agent <sup>BETA</sup></p><div class="aiba-dsd-row"><button type="button" class="aiba-dr-chip hot" data-d-open>Let’s chat</button>' + CHIPS.map(chipH).join('') + '</div>';
  if (drop) drop.prepend(sd);
  sd.addEventListener('mousedown', e => e.preventDefault()); // keep the dropdown open until the click lands
  sd.addEventListener('click', e => {
    const q = e.target.closest('[data-d-q]'), o = e.target.closest('[data-d-open]');
    if (!q && !o) return;
    document.getElementById('q') && document.getElementById('q').blur();
    if (window.closeAll) window.closeAll();
    open(q ? CHIPS[+q.dataset.dQ] : '');
  });

  // ---------- product page: asks about this style under Add to Bag (Faire) → the panel ----------
  A.dAsk = c => { if (!on()) return; const keep = !dr.hidden && docked; open(); begin('', c, keep && !!chat); };
  // Mobile: Add to Bag is the sticky bar at the bottom, so the asks sit under the price (one row that scrolls sideways)
  // and show in the first screen after the photos, instead of under the color list.
  function pdpAsk() {
    const old = document.getElementById('aiba-cpdp'); if (old) old.remove();
    const row = document.querySelector('#pdp .addrow'), p = P(st.item);
    if (!row || !p || !on()) return;
    setTimeout(itemPage, 0);
    const at = (!wide() && document.querySelector('#pdp .buy .price')) || row;
    at.insertAdjacentHTML('afterend', '<div class="aiba-cpdp" id="aiba-cpdp"><p>' + mark(16) + '<b>Ask AI Buying Agent</b><sup>BETA</sup><span>about this style</span></p><div>' +
      X.ITEM_ASK(p).map(a => '<button type="button" class="aiba-cchip" data-d-pia="' + a[0] + '">' + esc(a[1]) + '</button>').join('') + '</div></div>');
  }
  A.after('renderItem', pdpAsk);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('#aiba-cpdp [data-d-pia]'); if (!b) return;
    A.dAsk(A._itemChat(st.item, b.dataset.dPia));
  });

  // ---------- product page: a small preview slides in, the panel stays open across products once opened ----------
  // 1. Panel already open beside the page: it stays, the input shows "Viewing {style}", and a "Viewing" line + "Try asking"
  //    for the new style is added under the conversation (Faire).
  // 2. Otherwise, after a moment a small preview slides up at the bottom right: two asks and "Ask anything". Nothing moves on the page.
  // 3. Closing the panel or the preview turns both off for the session. The header entry and the asks under Add to Bag still open it.
  const pk = document.createElement('div');
  pk.className = 'aiba-dpk'; pk.hidden = true; pk.setAttribute('role', 'complementary'); pk.setAttribute('aria-label', 'AI Buying Agent suggestions');
  document.body.appendChild(pk);
  let pkT = 0;
  function hidePeek() { clearTimeout(pkT); pk.classList.remove('in'); setTimeout(() => { if (!pk.classList.contains('in')) pk.hidden = true; }, 220); }
  function showPeek() {
    const p = onItem();
    if (!p || !on() || !wide() || peekOff() || !dr.hidden) return;
    pk.innerHTML = '<button type="button" class="aiba-dpk-x" data-pk-x aria-label="Dismiss">' + svg('<path d="M6 6l12 12M18 6 6 18"/>', 14) + '</button>' +
      '<p class="aiba-dpk-h">' + mark(16) + 'AI Buying Agent<sup>BETA</sup></p>' +
      '<p class="aiba-dpk-q">Questions about <em>this style</em>?</p>' +
      '<div class="aiba-dpk-c"><button type="button" class="aiba-dr-chip" data-pk-ia="sim">Similar styles</button><button type="button" class="aiba-dr-chip" data-pk-ia="info">Pack, minimum and shipping</button></div>' +
      '<button type="button" class="aiba-dpk-open" data-pk-open>Ask anything' + svg('<path d="M5 12h14M13 6l6 6-6 6"/>', 14) + '</button>';
    pk.hidden = false; requestAnimationFrame(() => pk.classList.add('in'));
  }
  function itemPage() {
    if (!on() || (location.hash || '') !== '#item' || !onItem()) return;
    const p = onItem();
    if (!dr.hidden && docked && dr.classList.contains('in')) {
      ctx.querySelector('b').textContent = p.name;
      if (chat) {
        body.querySelectorAll('.aiba-dr-ref,.aiba-dr-try').forEach(e => e.remove());
        body.insertAdjacentHTML('beforeend', viewH(p));
        const v = body.querySelectorAll('.aiba-dr-view'); v[v.length - 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
      } else paintBody();
      return;
    }
    clearTimeout(pkT); pkT = setTimeout(showPeek, 1200);
  }
  pk.addEventListener('click', e => {
    if (e.target.closest('[data-pk-x]')) { setPeekOff(); hidePeek(); return; }
    const ia = e.target.closest('[data-pk-ia]'); if (ia) { A.dAsk(A._itemChat(st.item, ia.dataset.pkIa)); return; }
    if (e.target.closest('[data-pk-open]')) open();
  });
  A.onRoute(r => { if (r !== 'item') hidePeek(); });

  // ---------- product cards: "Find similar" on hover (Faire) → the panel ----------
  // Added to a card the first time the pointer reaches it, on every product grid of the site (not inside AIBA views).
  const fsH = '<button type="button" class="aiba-dfs" aria-label="Find similar styles">' + mark(15) + 'Find similar</button>';
  document.addEventListener('mouseover', e => {
    if (!on()) return;
    const pc = e.target.closest && e.target.closest('.pc[data-item]');
    if (!pc || pc.querySelector('.aiba-dfs') || pc.closest('#v-aiba,.aiba-dr,.sdrop')) return;
    const im = pc.querySelector('.im'); if (im) im.insertAdjacentHTML('beforeend', fsH);
  });
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.aiba-dfs'); if (!b) return;
    e.preventDefault(); e.stopPropagation(); // the card itself would open the product page
    const pc = b.closest('.pc[data-item]'); if (pc) A.dAsk(A._itemChat(pc.dataset.item, 'sim'));
  }, true);

  // ---------- show / hide with the prototype option ----------
  if ((location.hash || '') === '#item') setTimeout(pdpAsk, 0); // opened or reloaded straight on a product page
  function dPaint() {
    if (A.gnbPaint) A.gnbPaint();
    const v = on();
    document.body.classList.toggle('aiba-isd3', v);
    if (!v) { const m = document.getElementById('aiba-cpdp'); if (m) m.remove(); }
    document.body.classList.toggle('aiba-isd', v);
    sd.hidden = !v;
    if (v) btn.setAttribute('aria-haspopup', 'dialog'); else { btn.removeAttribute('aria-haspopup'); btn.removeAttribute('aria-expanded'); }
    if (!panelOn() && !dr.hidden) close();
    if (A._fabPaint) A._fabPaint();
  }
  A.dPaint = dPaint;
  A.onRoute(r => { dPaint(); if (!dr.hidden && r !== 'item') close(true); });

  // ---------- 시안 2: round button at the bottom right on every page (Walmart) ----------
  const fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'aiba-dfab'; fab.hidden = true;
  fab.setAttribute('aria-label', 'Ask AI Buying Agent (beta)'); fab.setAttribute('aria-haspopup', 'dialog');
  fab.innerHTML = mark(22) + '<span>Ask AI Buying Agent</span>';
  document.body.appendChild(fab);
  fab.addEventListener('click', () => open());
  const fabPaint = () => { fab.hidden = !(isC() && A.isBetaBuyer !== false && (location.hash || '#home') !== '#aiba'); };
  A._fabPaint = fabPaint;
  A.onRoute(fabPaint);
  (A._variantHooks = A._variantHooks || []).push(fabPaint);

  const css = `
.aiba-dov{position:fixed;inset:0;z-index:90;background:rgba(20,24,24,.28);opacity:0;transition:opacity .2s}
.aiba-dov.in{opacity:1}.aiba-dov[hidden]{display:none}
body.aiba-dopen{overflow:hidden}
.aiba-dr{--g:Geist,-apple-system,"Segoe UI",Roboto,sans-serif;--s:Newsreader,"Iowan Old Style",Georgia,serif;position:fixed;top:0;right:0;bottom:0;z-index:91;display:flex;flex-direction:column;width:min(460px,100vw);
  background:#f8f6f2;border-left:1px solid #eeebe5;box-shadow:-24px 0 48px -24px rgba(0,0,0,.18);transform:translateX(100%);transition:transform .24s cubic-bezier(.2,.8,.2,1);
  font-family:var(--g);color:#171717;-webkit-font-smoothing:antialiased}
.aiba-dr.in{transform:none}.aiba-dr[hidden]{display:none}
/* Docked beside a product page (Faire): a floating card inset from the window edges, with a gutter, so nothing of the page sits under it */
.aiba-dr.dock{top:12px;right:12px;bottom:12px;width:400px;border:1px solid #e6e3dd;border-radius:16px;overflow:hidden;box-shadow:0 10px 30px -14px rgba(0,0,0,.18);transform:translateX(calc(100% + 24px))}
.aiba-dr.dock.in{transform:none}
body.aiba-ddock{padding-right:436px}
body.aiba-ddock #pdp{padding-right:28px}
body.aiba-ddock #pdp .cols{grid-template-columns:minmax(0,1fr) minmax(300px,380px);gap:40px} /* the gallery gives up width so the buy column stays whole */
.aiba-dr-th{display:flex;flex-direction:column;gap:14px}
.aiba-dr-view{display:flex;align-items:center;gap:10px;margin:8px 0 0;font-size:12px;color:#8a8a8a}
.aiba-dr-view::before,.aiba-dr-view::after{content:"";flex:1;height:1px;background:#e6e3dd}
.aiba-dr-view b{font-weight:500;color:#404040}
.aiba-dr-try > span{display:block;margin:0 0 8px;font-size:12px;color:#8a8a8a}
.aiba-dpk{position:fixed;right:24px;bottom:24px;z-index:60;width:300px;padding:16px 16px 14px;border:1px solid #e6e3dd;border-radius:16px;background:#f8f6f2;
  box-shadow:0 14px 34px -16px rgba(0,0,0,.25);font-family:Geist,Roboto,sans-serif;color:#171717;opacity:0;transform:translateY(16px);transition:opacity .25s,transform .3s cubic-bezier(.2,.8,.2,1)}
.aiba-dpk.in{opacity:1;transform:none}.aiba-dpk[hidden]{display:none}
.aiba-dpk-x{position:absolute;top:10px;right:10px;display:grid;place-items:center;width:26px;height:26px;border:0;border-radius:7px;background:none;color:#737373;cursor:pointer}
.aiba-dpk-x:hover{background:#efece6}
.aiba-dpk-h{display:flex;align-items:center;gap:6px;margin:0 0 8px;font:500 12.5px Geist,Roboto,sans-serif;color:var(--aiba-ink)}
.aiba-dpk-h sup{align-self:flex-start;margin:-2px 0 0 -2px;font:500 9px/1 Geist,Roboto,sans-serif;color:var(--aiba)}
.aiba-dpk-q{margin:0 0 12px;font:450 21px/1.2 Newsreader,"Iowan Old Style",Georgia,serif;letter-spacing:-.4px}
.aiba-dpk-q em{font-style:italic;color:var(--aiba-ink)}
.aiba-dpk-c{display:flex;flex-wrap:wrap;gap:6px}
.aiba-dpk .aiba-dr-chip{padding:7px 12px;font:500 12.5px Geist,Roboto,sans-serif}
.aiba-dpk-open{display:inline-flex;align-items:center;gap:6px;margin-top:12px;padding:2px 0;border:0;background:none;font:500 13px Geist,Roboto,sans-serif;color:var(--aiba-ink);cursor:pointer}
.aiba-dpk-open:hover{text-decoration:underline;text-underline-offset:3px}
@media (prefers-reduced-motion:reduce){.aiba-dpk{transition:none}}
.aiba-dr-ctx{display:flex;align-items:center;gap:6px;margin:0 4px 8px;font-size:12px;color:#737373;white-space:nowrap;overflow:hidden}
.aiba-dr-ctx[hidden]{display:none}
.aiba-dr-ctx b{font-weight:500;color:#404040;overflow:hidden;text-overflow:ellipsis}
.aiba-dr-hd{flex:none;display:flex;align-items:center;gap:2px;height:52px;padding:0 10px 0 16px;border-bottom:1px solid #eeebe5}
.aiba-dr-name{flex:1;display:flex;align-items:center;gap:6px;font:500 13px var(--g);color:var(--aiba-ink)}
.aiba-dr-name sup{align-self:flex-start;margin:-2px 0 0 -2px;font:500 9px/1 var(--g);letter-spacing:.2px;color:var(--aiba)}
.aiba-dr-ic{display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:8px;background:none;color:#404040;cursor:pointer}
.aiba-dr-ic:hover{background:#efece6}.aiba-dr-ic[hidden]{display:none}
.aiba-dr-ic:focus-visible{outline:2px solid var(--aiba);outline-offset:1px}
.aiba-dr-body{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:14px;padding:20px 18px 20px;scroll-padding-top:12px}
.aiba-dr-start{display:flex;flex-direction:column;gap:14px;padding:18px 4px 0}
.aiba-dr-hi{margin:0;font:450 30px/1.14 var(--s);letter-spacing:-.8px;color:#0a0a0a}
.aiba-dr-hi em{font-style:italic;color:var(--aiba-ink);padding-right:.1em}
.aiba-dr-sub{margin:-4px 0 4px;font-size:13.5px;line-height:1.5;color:#737373}
.aiba-dr-sec > span{display:block;margin:0 0 8px;font-size:12px;color:#8a8a8a}
.aiba-dr-chips,.aiba-dsd-row{display:flex;flex-wrap:wrap;gap:8px}
.aiba-dr-chip{padding:8px 14px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 13px var(--g);color:#262626;text-align:left;cursor:pointer;transition:border-color .15s,background-color .15s}
.aiba-dr-chip:hover{border-color:#bfe3e2;background:#f3faf9}
.aiba-dr-chip:focus-visible,.aiba-cchip:focus-visible{outline:2px solid var(--aiba);outline-offset:2px}
.aiba-dr-it{margin:0;max-width:none}
.aiba-dr-me{align-self:flex-end;max-width:86%;padding:10px 14px;border-radius:16px 16px 4px 16px;background:#123f40;color:#fff;font-size:14px;line-height:1.4;width:max-content}
.aiba-dr-turn{display:flex;flex-direction:column;gap:12px}
.aiba-dr-turn + .aiba-dr-turn{padding-top:4px}
.aiba-dr-ai{display:flex;gap:10px;align-items:flex-start}
.aiba-dr-mk{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:#fff;border:1px solid #e6e3dd}
.aiba-dr-ai p{margin:3px 0 0;font-size:14px;line-height:1.5;color:#262626}.aiba-dr-ai p b{font-weight:600}
.aiba-dr-step{color:var(--aiba-ink)!important}
.aiba-dr-fl,.aiba-dr-cards,.aiba-dr-all,.aiba-dr-ref,.aiba-dr-fb{margin-left:38px}
.aiba-dr-fl{display:flex;flex-wrap:wrap;gap:6px}
.aiba-dr-fl span{padding:5px 10px;border-radius:999px;background:#123f40;color:#fff;font:500 12px var(--g)}
.aiba-dr-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:24px 12px;padding:14px;border:1px solid #eeebe5;border-radius:14px;background:#fff}
.aiba-dr-cards .pc .nm{font-size:13.5px}
.aiba-dr-cards .pc .pr{font-size:16px}
.aiba-dr-all{align-self:flex-start;display:inline-flex;align-items:center;gap:6px;margin-top:-2px;padding:2px 0;border:0;background:none;color:var(--aiba-ink);font:500 13px var(--g);cursor:pointer}
.aiba-dr-all:hover{text-decoration:underline;text-underline-offset:3px}
.aiba-dr-ref{display:flex;flex-wrap:wrap;gap:6px}
.aiba-dr-ref > span{flex:0 0 100%;font-size:12px;color:#8a8a8a}
.aiba-dr-fb{display:flex;align-items:center;gap:4px;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #eeebe5;font-size:12px;color:#737373}
.aiba-dr-fb button{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:8px;background:none;color:#737373;cursor:pointer}.aiba-dr-fb button:first-of-type{margin-left:auto}
.aiba-dr-fb button:hover{background:#f3faf9;color:var(--aiba-ink)}
.aiba-dr-cards.sk{border:0;background:none;padding:0}
.aiba-dr-cards.sk i{display:block;aspect-ratio:2/3.9;border-radius:10px;background:linear-gradient(90deg,#efece6,#e8e4dc,#efece6);background-size:200% 100%;animation:aibaDsk 1.1s linear infinite}
@keyframes aibaDsk{to{background-position:-200% 0}}
.aiba-dr-foot{flex:none;padding:10px 12px 0}
.aiba-dr-in{display:flex;align-items:center;gap:8px;padding:6px 6px 6px 14px;border:1px solid #e2ded6;border-radius:16px;background:#fff;transition:border-color .15s,box-shadow .15s}
.aiba-dr-in:focus-within{border-color:#9fd3d1;box-shadow:0 0 0 4px rgba(60,176,180,.12)}
.aiba-dr-in input{flex:1;min-width:0;height:36px;border:0;outline:0;font:14px var(--g);color:#171717;background:none}
.aiba-dr-in button{flex:none;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:50%;background:#171717;color:#fff;cursor:pointer}
.aiba-dr-in button:hover{background:var(--aiba-ink)}
.aiba-dr-note{margin:8px 6px 12px;font-size:11px;line-height:1.5;color:#9a9a9a;text-align:center}
.aiba-dr-note a{color:#737373;text-underline-offset:2px}
.aiba-cpdp{margin:18px 0 4px;padding:14px 16px 16px;border:1px solid #eeebe5;border-radius:12px;background:#f8f6f2}
.aiba-cpdp p{display:flex;align-items:center;gap:6px;margin:0 0 10px;font:500 13px Geist,Roboto,sans-serif;color:var(--aiba-ink)}
.aiba-cpdp p sup{align-self:flex-start;margin:-2px 0 0 -3px;font:500 9px/1 Geist,Roboto,sans-serif;letter-spacing:.2px;color:var(--aiba)}
.aiba-cpdp p span{color:#8a8a8a;font-weight:400}
.aiba-cpdp > div{display:flex;flex-wrap:wrap;gap:6px}
@media (max-width:600px){.aiba-cpdp{margin:-4px 0 20px;padding:12px 0 12px 14px}.aiba-cpdp p{margin-bottom:8px;padding-right:14px}.aiba-cpdp > div{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none;padding-right:14px}.aiba-cpdp > div::-webkit-scrollbar{display:none}.aiba-cpdp .aiba-cchip{flex:none;white-space:nowrap}} /* mobile: under the price, one row of asks that scrolls sideways */
.aiba-cpdp .aiba-cchip,.aiba-dr .aiba-cchip{font-family:Geist,Roboto,sans-serif}
.pc .im{position:relative}
.aiba-dfs{position:absolute;left:10px;bottom:10px;display:inline-flex;align-items:center;gap:6px;height:30px;padding:0 12px 0 8px;border:1px solid rgba(0,0,0,.06);border-radius:999px;background:rgba(255,255,255,.95);
  box-shadow:0 4px 14px -6px rgba(0,0,0,.25);font:500 12.5px Geist,Roboto,sans-serif;color:#171717;cursor:pointer;opacity:0;transform:translateY(4px);transition:opacity .15s,transform .15s,color .15s}
.pc:hover .aiba-dfs,.aiba-dfs:focus-visible{opacity:1;transform:none}
.aiba-dfs:hover{color:var(--aiba-ink)}
body:not(.aiba-isd3) .aiba-dfs{display:none}
body.aiba-isd3 #aiba-mt{display:none} /* option 3 shows AIBA only where the buyer asks: no main page ranking */
/* 시안 2 round button (Walmart): mark + label that opens on hover */
.aiba-dfab{position:fixed;right:24px;bottom:24px;z-index:60;display:flex;align-items:center;gap:0;height:56px;padding:0 17px;border:1px solid #e6e3dd;border-radius:999px;background:#f8f6f2;
  box-shadow:0 12px 30px -12px rgba(0,0,0,.3);font:500 14px Geist,Roboto,sans-serif;color:var(--aiba-ink);cursor:pointer;transition:gap .2s,padding .2s,opacity .2s,transform .2s}
.aiba-dfab span{max-width:0;overflow:hidden;white-space:nowrap;transition:max-width .25s}
.aiba-dfab:hover,.aiba-dfab:focus-visible{gap:8px;padding:0 20px 0 17px}.aiba-dfab:hover span,.aiba-dfab:focus-visible span{max-width:180px}
.aiba-dfab:focus-visible{outline:2px solid var(--aiba);outline-offset:2px}
.aiba-dfab.off{opacity:0;transform:translateY(8px);pointer-events:none}.aiba-dfab[hidden]{display:none}
@media (max-width:600px){.aiba-dfab{display:none}} /* mobile 시안 2 has no floating entry */
.aiba-dsd{margin:-2px -2px 16px;padding:0 0 16px;border-bottom:1px solid #f0f0f0}
.aiba-dsd[hidden]{display:none}
.aiba-dsd-h{display:flex;align-items:center;gap:6px;margin:0 0 10px;font:500 13px/1 Geist,Roboto,sans-serif;color:var(--aiba-ink)}
.aiba-dsd-h sup{font:500 9px/1 Geist,Roboto,sans-serif;letter-spacing:.2px;color:var(--aiba);margin:-6px 0 0 -2px}
.aiba-dsd .aiba-dr-chip{padding:7px 12px;font:500 12.5px Geist,Roboto,sans-serif}
.aiba-dsd .aiba-dr-chip.hot{border-color:#123f40;background:#123f40;color:#fff}
.aiba-dsd .aiba-dr-chip.hot:hover{background:#0b2c2d}
@media (max-width:600px){.aiba-dr{width:100vw;border:0}.aiba-dr-body{padding:16px 14px}.aiba-dr-hi{font-size:26px}.aiba-dr-fl,.aiba-dr-cards,.aiba-dr-ref,.aiba-dr-all,.aiba-dr-fb{margin-left:0}}
@media (prefers-reduced-motion:reduce){.aiba-dr,.aiba-dov{transition:none}.aiba-dr-cards.sk i{animation:none}}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-agent-d">' + css + '</style>');
})();
