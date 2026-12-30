/* AIBA · 시안 C "필터형" (Etsy gift assistant style, research 2026-12-18). UX proposal, not agreed with the PM.
   - Main page: a seasonal module in the middle of the home (after the first product rows): heading, an input and
     the searches buyers run most this week. Shown only when 시안 C is picked (prototype panel on the agent page);
     it then takes the place of the main page trending ranking.
   - Chips and typed asks from the home module and the category strip open the right panel (aiba/agent-d.js A.panelChat),
     like Walmart's drawer; the full page below is what "See all" in the panel opens.
   - Agent: left a narrow conversation, right the results. Refine chips under each answer narrow the results
     (price, shipping, ready to ship, sale, style details). Each refinement adds a new results section BELOW the
     previous one and scrolls to it; the page is never redrawn. Chips run as catalog filters, so they don't use
     the buyer's daily questions (cheaper to run); only typed questions do.
   - Trust: every section says how it is ranked and how many vendors it covers, chips show how many styles they
     leave, and the cards are the regular FASHIONGO product cards (vendor, minimum, rating, FG Free Shipping).
   All products and numbers are sample data from the base. */
(function () {
  const A = window.AIBA;
  if (!A) return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const svg = (p, s) => '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const UP = '<path d="M12 19V5M5 12l7-7 7 7"/>';
  const mark = s => A.mark ? A.mark(s) : '';
  const P = id => byId[id];
  const PRE = () => (A._ui && A._ui.PREORDER) || new Set();
  const isC = () => { try { return localStorage.getItem('aibaHomeVariant') === 'c'; } catch (e) { return false; } };

  // Searches buyers run most this week (sample). Each starts from a ranked pool, so it runs as a catalog search
  // and does not use a question. "base" filters are already in the search words.
  const POP = [
    { q: 'Spring tops under $20', t: 'Spring Tops', ids: ['hq2', 'hq9', 'hq11', 'pd2', 'hq3', 'sp1', 'ev3', 'hq1', 'edit3', 'rv2', 'hq4', 'pd4'], base: ['u20'], pref: ['lace', 'stripe', 'u16', 'free', 'ready', 'sale'] },
    { q: 'Polka dot styles under $20', t: 'Polka Dot Styles', ids: ['pd2', 'pd1', 'pd4', 'pd3', 'hero_p2', 'tp6', 'lp6', 'tp2'], base: ['u20'], pref: ['knit', 'u16', 'free', 'ready', 'sale'] },
    { q: 'Lounge sets that ship now', t: 'Lounge Sets', ids: ['ls1', 'ls2', 'hq6', 'hq5', 'lp4', 'rv3', 'rv5', 'lp2', 'ev1', 'st2', 'st6', 'st3'], base: ['ready'], pref: ['stripe', 'u20', 'free', 'knit', 'sale'] },
    { q: 'Mini dresses for spring events', t: 'Mini Dresses', ids: ['hd1', 'hd2', 'hd4', 'spot2', 'spot4', 'hero_p2', 'ev2', 'hd3', 'lp3', 'dr6', 'dr4', 'hq13'], pref: ['shine', 'u20', 'free', 'ready', 'sale'] }
  ];
  const F = {
    u16: ['Under $16 / pc', p => p.price < 16],
    u20: ['Under $20 / pc', p => p.price < 20],
    free: ['FG Free Shipping', p => !!p.ship],
    ready: ['Ready to ship', p => !PRE().has(p.id)],
    sale: ['On sale', p => !!p.was],
    lace: ['Lace & ruffles', p => /lace|ruffle|scallop/i.test(p.name)],
    stripe: ['Stripes', p => /strip/i.test(p.name)],
    knit: ['Knits', p => /knit|sweater|cardigan|rib/i.test(p.name)],
    dots: ['Polka dots', p => /polka|dot/i.test(p.name)],
    shine: ['Metallic & sequin', p => /metallic|sequin|shimmer|gold|glitter|satin/i.test(p.name)],
    red: ['Red & pink', p => /red|pink|burgundy/i.test(p.name)]
  };
  const f = k => { const m = /^max(\d+)$/.exec(k); return m ? ['Under $' + m[1] + ' / pc', p => p.price <= +m[1]] : F[k]; };
  const ORDER = ['u16', 'u20', 'free', 'ready', 'sale', 'lace', 'stripe', 'knit', 'dots', 'shine', 'red'];
  // Typed words → filters and a category (prototype parser; the real agent would read the question)
  function parse(text) {
    const t = text.toLowerCase(), fl = [];
    const m = /(under|below|less than|max)\s*\$?\s*(\d+)/.exec(t); if (m) fl.push('max' + m[2]);
    [[/lace|ruffle/, 'lace'], [/stripe/, 'stripe'], [/knit|sweater|cardigan/, 'knit'], [/polka|dot/, 'dots'], [/metallic|sequin|party|shimmer|shine/, 'shine'],
      [/\bred\b|pink|valentine/, 'red'], [/free ship/, 'free'], [/ship now|ready|in stock|ships now/, 'ready'], [/sale|discount|deal/, 'sale']].forEach(r => { if (r[0].test(t)) fl.push(r[1]); });
    const cat = /dress/.test(t) ? /dress/i : /\btops?\b|blouse|shirt|tee|cami|tank/.test(t) ? /top|blouse|shirt|tee|cami|tank|sweater|cardigan|pullover/i : /\bsets?\b|lounge/.test(t) ? /set/i : null;
    return { fl: fl, cat: cat };
  }
  // Shop menu categories (Women's Apparel) → which sample styles belong to each; the category strip's chips search only these
  const CATS = { 'Dresses': /dress/i, 'Tops': /top|blouse|shirt|tee|cami|tank|tunic/i, 'Sweaters & Cardigans': /sweater|cardigan|knit|pullover/i,
    'Sets': /\bset/i, 'Pajamas & Loungewear': /lounge|pajama|jogger/i, 'Pants': /pant|jogger|trouser|legging/i, 'Jeans & Denim': /denim|jean/i,
    'Skirts': /skirt/i, 'Shorts': /short/i, 'Outerwear': /jacket|coat|blazer|shacket|vest/i, 'Jumpsuits & Rompers': /jumpsuit|romper/i,
    'Activewear': /active|legging|sport|yoga/i, 'Special Occasions': /sequin|metallic|satin|shimmer|glitter/i };
  const catPool = c => { const hq = id => /^(hq|pd|hd|ls|am)/.test(id) ? 0 : 1; return Object.values(byId).filter(p => CATS[c].test(p.name)).map(p => p.id).sort((a, b) => hq(a) - hq(b)); };
  const HQ = ['hq1', 'hq2', 'hq3', 'pd2', 'hd1', 'ls1', 'hq6', 'hq9', 'am1', 'hq10', 'hd2', 'pd1', 'hq13', 'hq11', 'hq4', 'ls2']; // fallback: best-selling styles

  // ---------- one style as the starting point (option 3 도우미형, aiba/agent-d.js: product page and product card asks) ----------
  // Suggested asks about one style. They search the catalog, so they don't use a question.
  const ITEM_ASK = p => [['sim', 'Similar styles'], ['less', 'Similar styles under $' + Math.floor(p.price)], ['ready', 'Similar styles that ship now'],
    ['vendor', 'More from ' + p.vendor], ['info', 'Pack, minimum and shipping']];
  const kindOf = p => /dress/i.test(p.name) ? /dress/i : /set|jogger|lounge/i.test(p.name) ? /set|jogger|lounge/i : /top|blouse|shirt|tee|cami|tank|sweater|cardigan|pullover|knit|tunic/i.test(p.name) ? /top|blouse|shirt|tee|cami|tank|sweater|cardigan|pullover|knit|tunic/i : null;
  function itemState(chat) {
    const p = P(chat.item), k = chat.ik, cat = kindOf(p), nm = '<b>' + esc(p.name) + '</b>';
    if (k === 'info') {
      const pack = 6 * p.price;
      return { pool: [p.id], title: p.name, base: [], pref: [], item: p.id, ik: k,
        note: nm + ' from ' + esc(p.vendor) + ' is $' + p.price.toFixed(2) + ' a piece, sold in prepacks of 6 (S-M-L · 2-2-2), so $' + pack.toFixed(2) + ' a pack. ' +
          'Vendor minimum: ' + esc(p.min || 'No minimum') + '. ' + (p.ship ? esc(p.ship) + '. ' : '') + (PRE().has(p.id) ? 'This style is a pre-order.' : 'This style is ready to ship.') +
          ' Want to compare it with similar styles?' };
    }
    const hq = id => /^(hq|pd|hd|ls|am)/.test(id) ? 0 : 1;
    let pool = Object.values(byId).filter(x => x.id !== p.id && (k === 'vendor' ? x.vendor === p.vendor : !cat || cat.test(x.name)));
    pool.sort((a, b) => hq(a.id) - hq(b.id) || Math.abs(a.price - p.price) - Math.abs(b.price - p.price));
    pool = pool.slice(0, 24).map(x => x.id); // the closest 24
    const base = k === 'less' ? ['max' + Math.floor(p.price)] : k === 'ready' ? ['ready'] : [];
    return { pool: pool, title: k === 'vendor' ? 'More from ' + p.vendor : 'Similar to ' + p.name, base: base, pref: [], item: p.id, ik: k,
      lead: k === 'vendor' ? 'More from <b>' + esc(p.vendor) + '</b>:' : 'Styles like ' + nm + (k === 'less' ? ' for less:' : k === 'ready' ? ' that ship now:' : ':') };
  }
  A._itemChat = (id, k) => { const p = P(id), a = ITEM_ASK(p).find(x => x[0] === k); return { text: a[1], from: 'item', kw: '', svc: '', item: id, ik: k }; };
  const iaChips = (p, skip) => ITEM_ASK(p).filter(a => a[0] !== skip).map(a => '<button type="button" class="aiba-cpop" data-c-ia="' + p.id + ':' + a[0] + '">' + esc(a[1]) + '</button>').join('');

  // Thread state lives on the agent's chat object, so Back and History restore it
  function init(chat) {
    if (chat.c) return chat.c;
    const pop = POP.find(x => x.q === chat.text);
    let s;
    if (chat.item && P(chat.item)) { s = itemState(chat); s.turns = [{ fl: s.base.slice(), note: s.note, lead: s.lead }]; chat.c = s; return s; }
    if (chat.cat && CATS[chat.cat]) { s = { pool: catPool(chat.cat), title: chat.cat, base: chat.base || [], pref: [] }; if (!apply(s, s.base).length) { s.base = []; s.miss = true; } s.turns = [{ fl: s.base.slice() }]; chat.c = s; return s; }
    if (pop) s = { pool: pop.ids, title: pop.t, base: pop.base || [], pref: pop.pref };
    else if (chat.kw) {
      const kw = chat.kw, stem = kw.toLowerCase().replace(/s\b/g, '').split(/\s|&/)[0];
      const extra = Object.values(byId).filter(p => p.name.toLowerCase().includes(stem)).map(p => p.id);
      s = { pool: Array.from(new Set(((A._kw || {})[kw] || []).concat(extra))), title: kw, base: [], pref: [] };
    } else {
      const r = parse(chat.text);
      let pool = Object.values(byId).filter(p => !r.cat || r.cat.test(p.name)).map(p => p.id);
      const hq = id => /^(hq|pd|hd|ls|am)/.test(id) ? 0 : 1; pool.sort((a, b) => hq(a) - hq(b));
      s = { pool: pool, title: r.cat ? (r.cat.source.startsWith('dress') ? 'Dresses' : r.cat.source.startsWith('set') ? 'Sets' : 'Tops') : 'Styles for your store', base: r.fl, pref: [] };
      if (!apply(s, r.fl).length) { s.pool = HQ; s.base = []; s.miss = true; }
    }
    s.turns = [{ fl: s.base.slice() }];
    chat.c = s;
    return s;
  }
  function apply(s, fl) { return s.pool.map(P).filter(p => p && fl.every(k => f(k)[1](p))); }
  const vendors = items => new Set(items.map(p => p.vendor)).size;
  function chips(s, fl, items) {
    const keys = (s.pref || []).concat(ORDER).filter((k, i, a) => a.indexOf(k) === i && !fl.includes(k) && !(k === 'u20' && fl.some(x => x === 'u16' || /^max/.test(x))) && !(k === 'u16' && fl.some(x => /^max/.test(x))));
    return keys.map(k => [k, items.filter(f(k)[1]).length]).filter(x => x[1] > 0 && x[1] < items.length).slice(0, 6);
  }
  function say(s, i) {
    const tu = s.turns[i], items = apply(s, tu.fl), n = items.length, v = vendors(items);
    const avg = n ? items.reduce((a, p) => a + p.price, 0) / n : 0, free = items.filter(p => p.ship).length;
    if (tu.note) return tu.note;
    if (tu.lead && n) return tu.lead + ' ' + n + ' style' + (n > 1 ? 's' : '') + ' from ' + v + ' vendor' + (v > 1 ? 's' : '') + '.';
    if (i === 0) return (s.miss ? 'I couldn’t find an exact match, so here are the styles buyers are ordering most right now. ' : 'Here are ' + n + ' styles buyers are ordering most right now, from ' + v + ' vendors. ') +
      'Narrow them down below. <b>Filters don’t use your questions.</b>';
    if (!n) return 'Nothing matches all of these yet. Remove a filter to see more styles.';
    return '<b>' + esc(tu.label) + ':</b> ' + n + ' style' + (n > 1 ? 's' : '') + ' from ' + v + ' vendor' + (v > 1 ? 's' : '') + ', about $' + avg.toFixed(2) + ' a piece on average.' +
      (free * 2 >= n && n > 1 ? ' Most ship with FG Free Shipping.' : '') + (n <= 2 ? ' Only a few match, so you could remove a filter.' : '');
  }

  // ---------- markup ----------
  const meH = t => '<div class="aiba-cme">' + esc(t) + '</div>';
  function aiH(s, i, live) {
    const tu = s.turns[i], items = apply(s, tu.fl);
    const cs = live ? chips(s, tu.fl, items) : [];
    return '<div class="aiba-cai" data-ct="' + i + '"><span class="aiba-cic">' + mark(18) + '</span><div><p>' + say(s, i) + '</p>' +
      (live && s.item && !cs.length ? '<div class="aiba-cchips aiba-cia">' + iaChips(P(s.item), s.ik) + '</div>' : '') +
      (cs.length ? '<div class="aiba-cchips">' + cs.map(c => '<button type="button" class="aiba-cchip" data-c-f="' + c[0] + '">' + esc(f(c[0])[0]) + ' <small>' + c[1] + '</small></button>').join('') + '</div>' : '') + '</div></div>';
  }
  function card(p) {
    // Base PLP card; Quick Shop shows inside the photo on hover, like the Quick Shop pill on the FASHIONGO listing (aiba/agent-trend.js)
    return '<div class="aiba-cc">' + window.card(p, 1, 9).replace('loading="lazy"></div>', 'loading="lazy"><button type="button" class="aiba-cadd" data-c-add="' + p.id + '">Quick Shop' + '</button></div>') + '</div>';
  }
  function secH(s, i) {
    const tu = s.turns[i], items = apply(s, tu.fl), v = vendors(items);
    const title = s.title + (tu.label && i ? ' · ' + tu.label : '');
    return '<section class="aiba-cs" data-cs="' + i + '"><div class="aiba-cs-h"><h3>' + esc(title) + '<small>' + items.length + (items.length === 1 ? ' style' : ' styles') + '</small></h3></div>' +
      // filter bar like the FASHIONGO listing (.fbar): applied filters as dark pills on the left, how the list is ranked on the right, a line under it
      '<div class="aiba-cs-f">' + tu.fl.map(k => '<button type="button" class="aiba-cpill" data-c-rm="' + i + ':' + k + '" aria-label="Remove ' + esc(f(k)[0]) + '">' + esc(f(k)[0]) + svg('<path d="M6 6l12 12M18 6 6 18"/>', 12) + '</button>').join('') +
      (tu.fl.length ? '<button type="button" class="aiba-cclr" data-c-clr="' + i + '">Clear all</button>' : '') +
      '<span class="aiba-cs-sp"></span><span class="aiba-cs-m">' + v + (v === 1 ? ' vendor' : ' vendors') + ' · Ranked by wholesale orders, last 4 weeks</span></div>' +
      (items.length ? '<div class="aiba-cs-g">' + items.map(card).join('') + '</div>' : '<p class="aiba-cs-0">No styles match all of these filters.</p>') + '</section>';
  }
  const leftQ = () => (A._questionsLeft ? A._questionsLeft() : 20);
  function thread(chat) {
    const s = init(chat), last = s.turns.length - 1;
    let msgs = meH(chat.text);
    s.turns.forEach((tu, i) => { if (i) msgs += meH(tu.label); msgs += aiH(s, i, i === last); });
    return '<div class="aiba-c aiba-cth"><aside class="aiba-cl" aria-label="Conversation"><div class="aiba-cl-top"><button type="button" data-act="back">' + svg('<path d="M19 12H5M11 18l-6-6 6-6"/>', 16) + 'Back</button>' +
      '<span>' + mark(16) + 'AI Buying Agent <sup>BETA</sup></span><button type="button" data-act="new" aria-label="New chat">' + svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>', 16) + '</button></div>' +
      '<div class="aiba-cmsgs">' + msgs + (s.turns.length > 1 ? fbH() : '') + '</div>' +
      '<form class="aiba-creply" data-c-reply><label for="aiba-cr" style="position:absolute;left:-9999px">Reply to refine your results</label><textarea id="aiba-cr" rows="1" placeholder="Reply to refine your results"></textarea><button type="submit" aria-label="Send">' + svg(UP, 16) + '</button></form>' +
      '<p class="aiba-cnote">' + leftQ() + ' of 20 questions left today · Filters are free<br>Beta · Suggestions use FASHIONGO data and may not always be accurate.</p></aside>' +
      '<div class="aiba-cr">' + s.turns.map((tu, i) => secH(s, i)).join('') + '</div></div>';
  }
  const fbH = () => '<div class="aiba-cfb">How helpful is AI Buying Agent? <button type="button" data-c-fb aria-label="Helpful">' + svg('<path d="M7 11v9H4v-9zM7 11l4-7a2 2 0 0 1 2 2v4h5.5a2 2 0 0 1 2 2.3l-1.2 6A2 2 0 0 1 17.3 20H7"/>', 15) + '</button><button type="button" data-c-fb aria-label="Not helpful">' + svg('<path d="M17 13V4h3v9zM17 13l-4 7a2 2 0 0 1-2-2v-4H5.5a2 2 0 0 1-2-2.3l1.2-6A2 2 0 0 1 6.7 4H17"/>', 15) + '</button></div>';
  const popChips = attr => POP.map((p, i) => '<button type="button" class="aiba-cpop" ' + attr + '="' + i + '">' + esc(p.q) + '</button>').join('');
  function start() {
    return '<div class="aiba-c aiba-cst"><div class="aiba-cst-in"><p class="aiba-cby">' + mark(20) + 'AI Buying Agent <sup>BETA</sup></p>' +
      '<h1>What are you stocking for <em>spring</em>?</h1>' +
      '<form class="aiba-cbox" data-act="ask"><label for="aiba-q" style="position:absolute;left:-9999px">Describe what you’re shopping for</label><textarea id="aiba-q" rows="1" placeholder="Describe what you’re shopping for, like style, price or ship date"' + (leftQ() ? '' : ' disabled') + '></textarea><button type="submit" aria-label="Send">' + svg(UP, 18) + '</button></form>' +
      '<p class="aiba-cst-q">' + leftQ() + ' of 20 questions left today · Popular searches and filters are free</p>' +
      '<div class="aiba-cst-pop"><span>Popular with buyers this week</span>' + popChips('data-c-pop') + '</div>' +
      '<div class="aiba-cst-t">' + POP.map((p, i) => '<button type="button" class="aiba-ctile" data-c-pop="' + i + '"><span class="aiba-ctile-im">' + p.ids.slice(0, 3).map(id => '<img src="' + P(id).img + '" alt="" loading="lazy">').join('') + '</span><b>' + esc(p.t) + '</b><small>' + apply({ pool: p.ids }, p.base || []).length + ' styles · ' + esc(p.q) + '</small></button>').join('') + '</div></div></div>';
  }
  A._cx = { ITEM_ASK: ITEM_ASK, POP: POP, init: init, apply: apply, chips: chips, say: say, f: f, parse: parse, addPack: (p, btn) => addPack(p, btn) }; // shared with 시안 D (aiba/agent-d.js)
  A.cView = chat => { setTimeout(fitLeft, 0); return chat ? thread(chat) : start(); };
  function fitLeft() { // the conversation column fills the visible screen below the site header, and stays there while results scroll
    const th = document.querySelector('#v-aiba.on .aiba-cth'), cl = th && th.querySelector('.aiba-cl');
    if (!cl) return;
    if (window.matchMedia('(max-width:600px)').matches) { cl.style.height = ''; return; }
    cl.style.height = (window.innerHeight - Math.max(0, th.getBoundingClientRect().top)) + 'px';
  }
  window.addEventListener('scroll', fitLeft, { passive: true }); window.addEventListener('resize', fitLeft);
  A.onRoute(() => setTimeout(fitLeft, 0));

  // ---------- refining: append, never redraw ----------
  const view = document.getElementById('v-aiba');
  const STEPS = l => ['Checking FASHIONGO vendors', 'Applying ' + l, 'Ranking by wholesale orders'];
  let busy = false;
  function refine(fl, label, note, lead) {
    const chat = A._chat && A._chat(); if (!chat || !chat.c || busy) return;
    busy = true;
    const s = chat.c, msgs = view.querySelector('.aiba-cmsgs'), right = view.querySelector('.aiba-cr');
    msgs.querySelectorAll('.aiba-cchips').forEach(e => e.remove()); // the chips of the earlier answer go once one is picked
    msgs.querySelectorAll('.aiba-cfb').forEach(e => e.remove());
    msgs.insertAdjacentHTML('beforeend', meH(label) + '<div class="aiba-cai aiba-cwait"><span class="aiba-cic">' + (A.mark ? A.mark(18, 'aiba-think') : '') + '</span><div><p class="aiba-cstep">' + STEPS(label)[0] + '…</p></div></div>');
    msgs.scrollTop = msgs.scrollHeight;
    right.insertAdjacentHTML('beforeend', '<section class="aiba-cs aiba-csk" aria-busy="true"><div class="aiba-cs-h"><h3>' + esc(s.title + ' · ' + label) + '<small>Finding styles…</small></h3></div><div class="aiba-cs-g">' + '<div class="aiba-cskc"><i></i><b></b><b></b></div>'.repeat(4) + '</div></section>');
    const sk = right.lastElementChild;
    scrollTo(sk);
    const stepEl = msgs.querySelector('.aiba-cwait .aiba-cstep');
    let k = 0; const t = setInterval(() => { k++; if (k < 3) stepEl.textContent = STEPS(label)[k] + '…'; }, 380);
    setTimeout(() => {
      clearInterval(t);
      s.turns.push({ fl: fl, label: label, note: note, lead: lead || '' });
      const i = s.turns.length - 1;
      msgs.querySelector('.aiba-cwait').outerHTML = aiH(s, i, true);
      msgs.insertAdjacentHTML('beforeend', fbH());
      msgs.scrollTop = msgs.scrollHeight;
      sk.outerHTML = secH(s, i);
      const sec = right.querySelector('[data-cs="' + i + '"]');
      sec.classList.add('aiba-cin');
      scrollTo(sec);
      view.querySelector('.aiba-cnote').innerHTML = leftQ() + ' of 20 questions left today · Filters are free<br>Beta · Suggestions use FASHIONGO data and may not always be accurate.';
      busy = false;
    }, 1200);
  }
  function scrollTo(el) {
    const y = el.getBoundingClientRect().top + window.scrollY - (window.matchMedia('(max-width:600px)').matches ? 60 : 16);
    window.scrollTo({ top: y, behavior: 'smooth' });
  }
  const lastFl = s => s.turns[s.turns.length - 1].fl;
  view.addEventListener('click', e => {
    const t = e.target, chat = A._chat && A._chat();
    const pop = t.closest('[data-c-pop]'); if (pop) { A.openAgent(POP[+pop.dataset.cPop].q, 'c'); return; }
    const ia = t.closest('[data-c-ia]'); if (ia && A.openChat) { const [id, k] = ia.dataset.cIa.split(':'); A.openChat(A._itemChat(id, k)); return; }
    if (!chat || !chat.c) return;
    const s = chat.c;
    const c = t.closest('[data-c-f]'); if (c) { refine(lastFl(s).concat(c.dataset.cF), f(c.dataset.cF)[0]); return; }
    const rm = t.closest('[data-c-rm]'); if (rm) { const [i, k] = rm.dataset.cRm.split(':'); refine(s.turns[+i].fl.filter(x => x !== k), 'Without ' + f(k)[0].toLowerCase()); return; }
    const clr = t.closest('[data-c-clr]'); if (clr) { refine([], 'All ' + s.title.toLowerCase()); return; }
    const add = t.closest('[data-c-add]'); if (add) { e.stopPropagation(); if (A.quickShop) A.quickShop(add.dataset.cAdd); else addPack(P(add.dataset.cAdd), add); return; } /* every option: Quick Shop (FASHIONGO styles have many colors and packs) */ // the card itself would open the product page
    const fb = t.closest('[data-c-fb]'); if (fb) { fb.parentNode.innerHTML = 'Thanks for the feedback.'; }
  });
  view.addEventListener('submit', e => {
    if (!e.target.matches('[data-c-reply]')) return;
    e.preventDefault();
    const ta = e.target.querySelector('textarea'), text = ta.value.trim(), chat = A._chat && A._chat();
    if (!text || !chat || !chat.c || busy) return;
    if (!A._useQuestion || !A._useQuestion()) { ta.value = ''; ta.placeholder = 'You’ve used today’s 20 questions. Filters still work.'; return; }
    const r = parse(text);
    ta.value = '';
    if (r.fl.length) {
      const s = chat.c, price = k => /^(max|u\d)/.test(k), add = r.fl.some(price) ? lastFl(s).filter(k => !price(k)) : lastFl(s); // a new price replaces the old one
      const all = Array.from(new Set(add.concat(r.fl)));
      if (apply(s, all).length) refine(all, text);
      else { const few = Array.from(new Set(s.turns[0].fl.concat(r.fl))); refine(few, text, apply(s, few).length ? null : undefined, apply(s, few).length ? 'Nothing matched all of your filters, so I kept only <b>' + esc(r.fl.map(k => f(k)[0]).join(', ')) + '</b>.' : ''); }
    }
    else refine(lastFl(chat.c), text, 'I can narrow these by price, shipping, ready to ship, sale or a style detail like lace or stripes. Try one of the filters below, or ask that way.');
  });
  view.addEventListener('keydown', e => { if (e.target.id === 'aiba-cr' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit(); } });
  function addPack(p, btn) {
    const color = (window.COLORS && COLORS[0][0]) || 'Black';
    const ex = st.bag.find(b => b.id === p.id && b.color === color);
    if (ex) { ex.n += 1; ex.qty = ex.n + ' packs'; ex.amt += 6 * p.price; }
    else st.bag.push({ id: p.id, color: color, pack: 'Prepack · S-M-L / 2-2-2', n: 1, qty: '1 pack', amt: 6 * p.price });
    renderBag();
    const lab = btn.dataset.lab || (btn.dataset.lab = btn.innerHTML);
    btn.classList.add('on'); btn.textContent = 'Added to Bag ✓'; // same words as the base PDP
    clearTimeout(btn._t); btn._t = setTimeout(() => { btn.classList.remove('on'); btn.innerHTML = lab; }, 1600);
  }

  // ---------- main page module ----------
  function homeMod() {
    const home = document.getElementById('v-home'), anchor = document.getElementById('homeA');
    document.body.classList.toggle('aiba-isc', isC() && A.isBetaBuyer !== false);
    let m = document.getElementById('aiba-chm');
    if (!isC() || A.isBetaBuyer === false) { if (m) m.hidden = true; return; }
    if (!m && home && anchor) {
      m = document.createElement('section'); m.id = 'aiba-chm'; m.className = 'aiba-chm'; m.setAttribute('aria-label', 'AI Buying Agent');
      anchor.parentNode.parentNode.insertBefore(m, anchor.parentNode.nextSibling); // between the first product rows and the spotlight
    }
    m.hidden = false;
    m.innerHTML = '<div class="wrap"><h2 class="serif">' + mark(24) + '<span>What are you stocking for <em>spring</em>?</span></h2>' +
      '<form class="aiba-chm-box" data-c-home><label for="aiba-chq" style="position:absolute;left:-9999px">Describe what you’re shopping for</label><input id="aiba-chq" autocomplete="off" placeholder="Describe what you’re shopping for, like style, price or ship date"><button type="submit" aria-label="Ask AI Buying Agent">' + svg(UP, 16) + '</button></form>' +
      '<div class="aiba-chm-pop">' + popChips('data-c-hpop') + '</div>' +
      '<p class="aiba-chm-f"><b>AI Buying Agent <em>BETA</em></b>Popular searches don’t use your questions</p></div>';
  }
  A.onRoute(r => { if (r === 'home') homeMod(); });
  homeMod();

  // ---------- category strip (Etsy puts the same ask atop its Gifts page) ----------
  // Top of a Women's Apparel category list: one line ask + chips scoped to that category. Chips are catalog searches
  // (no question used); typing uses a question and still searches inside the category.
  const catChips = c => {
    const lo = c.toLowerCase(), pool = catPool(c);
    return [['u20', 'Spring ' + lo + ' under $20'], ['ready', c + ' that ship now'], ['free', c + ' with FG Free Shipping'], ['sale', c + ' on sale']]
      .filter(x => pool.map(P).filter(f(x[0])[1]).length >= 2);
  };
  function catStrip() {
    const v = document.getElementById('v-catalog'), inner = v && v.querySelector(':scope > .inner');
    let m = document.getElementById('aiba-ccat');
    const c = typeof st !== 'undefined' && st.parent === "Women's Apparel" ? st.cat : '';
    const on = isC() && A.isBetaBuyer !== false && CATS[c] && catPool(c).length;
    if (!on) { if (m) m.hidden = true; return; }
    if (!m && inner) { m = document.createElement('section'); m.id = 'aiba-ccat'; m.className = 'aiba-ccat'; m.setAttribute('aria-label', 'AI Buying Agent'); inner.insertBefore(m, inner.firstChild); }
    m.hidden = false; m.dataset.cat = c;
    m.innerHTML = '<div class="aiba-ccat-r"><h2 class="serif">' + mark(20) + '<span>What kind of <em>' + esc(c.toLowerCase()) + '</em> are you looking for?</span></h2>' +
      '<form class="aiba-chm-box aiba-ccat-box" data-c-cat><label for="aiba-ccq" style="position:absolute;left:-9999px">Describe the ' + esc(c.toLowerCase()) + ' you’re shopping for</label><input id="aiba-ccq" autocomplete="off" placeholder="Describe style, price or shipping">' +
      '<button type="submit" aria-label="Ask AI Buying Agent"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button></form></div>' +
      '<div class="aiba-ccat-pop">' + catChips(c).map(x => '<button type="button" class="aiba-cpop" data-c-cpop="' + x[0] + '">' + esc(x[1]) + '</button>').join('') +
      '<span class="aiba-ccat-f"><b>AI Buying Agent <em>BETA</em></b></span></div>';
  }
  A.after('renderCatalog', catStrip);
  A.onRoute(r => { if (r === 'catalog') catStrip(); });
  (A._variantHooks = A._variantHooks || []).push(catStrip);
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('[data-c-cpop]'); if (!b) return;
    const c = b.closest('#aiba-ccat').dataset.cat, x = catChips(c).find(y => y[0] === b.dataset.cCpop);
    const ch = { text: x[1], from: 'cat', kw: '', svc: '', cat: c, base: [x[0]] };
    if (!(A.panelChat && A.panelChat(ch))) A.openChat(ch); // 시안 2: the right panel (aiba/agent-d.js)
  });
  document.addEventListener('submit', e => {
    if (!e.target.matches || !e.target.matches('[data-c-cat]')) return;
    e.preventDefault();
    const t = e.target.querySelector('input').value.trim(), c = e.target.closest('#aiba-ccat').dataset.cat;
    if (!t) return;
    if (A._useQuestion && !A._useQuestion()) { A.openAgent('', 'main'); return; }
    const ch = { text: t, from: 'cat', kw: '', svc: '', cat: c, base: parse(t).fl };
    e.target.querySelector('input').value = '';
    if (!(A.panelChat && A.panelChat(ch))) A.openChat(ch);
  });

  // Prototype panel on the main page (bottom right), so 시안 C's home module can be turned on without visiting the agent page first.
  const hsw = document.createElement('div');
  hsw.className = 'aiba-vswitch aiba-hsw'; hsw.hidden = true;
  document.body.appendChild(hsw);
  function paintHsw(r) {
    hsw.hidden = r !== 'home' || A.isBetaBuyer === false;
    if (hsw.hidden) return;
    let v = 'a'; try { v = localStorage.getItem('aibaHomeVariant') || 'a'; } catch (e) { /* storage blocked */ }
    hsw.innerHTML = A.vRows(v, 'data-hv');
  }
  A.onRoute(paintHsw);
  // 2 필터형 has no full-screen start: the header entry (and an empty agent page) bring the buyer to the home module
  A.cHome = () => { if ((location.hash || '#home') === '#home') toChm(); else { A._toChm = true; location.hash = 'home'; } };
  function toChm() {
    A._toChm = false;
    setTimeout(() => {
      const m = document.getElementById('aiba-chm'); if (!m || m.hidden) return;
      m.scrollIntoView({ behavior: 'smooth', block: 'center' });
      const i = document.getElementById('aiba-chq'); if (i) setTimeout(() => i.focus({ preventScroll: true }), 350);
    }, 60);
  }
  A.onRoute(r => { if (r === 'home' && A._toChm) toChm(); });
  hsw.addEventListener('click', e => {
    const b = e.target.closest('[data-hv]'); if (!b) return;
    A.setVariant(b.dataset.hv);
    homeMod(); paintHsw('home');
    const m = document.getElementById('aiba-chm');
    if (b.dataset.hv === 'c' && m && !m.hidden) m.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });
  document.addEventListener('click', e => {
    const h = e.target.closest && e.target.closest('[data-c-hpop]');
    if (!h) return;
    const q = POP[+h.dataset.cHpop].q;
    if (!(A.panelChat && A.panelChat({ text: q, from: 'main', kw: '', svc: '' }))) A.openAgent(q, 'main');
  });
  document.addEventListener('submit', e => {
    if (!e.target.matches || !e.target.matches('[data-c-home]')) return;
    e.preventDefault();
    const v = e.target.querySelector('input').value.trim();
    if (!v) return;
    if (A._useQuestion && !A._useQuestion()) { A.openAgent('', 'main'); return; }
    e.target.querySelector('input').value = '';
    if (!(A.panelChat && A.panelChat({ text: v, from: 'main', kw: '', svc: '' }))) A.openAgent(v, 'main');
  });

  const css = `
.aiba-c{--g:Geist,-apple-system,"Segoe UI",Roboto,sans-serif;--s:Newsreader,"Iowan Old Style",Georgia,serif;font-family:var(--g);color:#171717;-webkit-font-smoothing:antialiased;border-top:1px solid #eee;background:#fcfbf8}
.aiba-c sup{font:600 9px var(--g);letter-spacing:.4px;color:var(--aiba)}
/* start screen */
.aiba-cst{min-height:calc(100vh - 150px);background:radial-gradient(50% 320px at 50% 0,rgba(60,176,180,.1),rgba(60,176,180,0)),#fcfbf8}
.aiba-cst-in{max-width:860px;margin:0 auto;padding:64px 24px 80px;display:flex;flex-direction:column;align-items:center;gap:18px;text-align:center}
.aiba-cby{display:flex;align-items:center;gap:7px;margin:0;font:500 13px var(--g);color:var(--aiba-ink)}
.aiba-cst h1{margin:0;max-width:720px;font:450 42px/1.12 var(--s);letter-spacing:-1.2px;color:#0a0a0a}
.aiba-cst h1 em,.aiba-chm h2 em{font-style:italic;color:var(--aiba-ink);padding-right:.1em} /* italic overhang clears the "?" */
.aiba-cbox,.aiba-chm-box{position:relative;display:flex;align-items:center;width:100%;max-width:640px;border:1px solid #e2ded6;border-radius:999px;background:#fff;box-shadow:0 10px 30px -18px rgba(0,0,0,.25);transition:border-color .15s,box-shadow .15s}
.aiba-cbox:focus-within,.aiba-chm-box:focus-within{border-color:#9fd3d1;box-shadow:0 0 0 4px rgba(60,176,180,.12),0 10px 30px -18px rgba(0,0,0,.25)}
.aiba-cbox textarea,.aiba-chm-box input{flex:1;min-width:0;height:54px;padding:16px 8px 0 24px;border:0;background:none;resize:none;font:15px var(--g);color:#171717;outline:none}
.aiba-chm-box input{padding-top:0}
.aiba-cbox button,.aiba-chm-box button{flex:none;display:grid;place-items:center;width:38px;height:38px;margin-right:8px;border:0;border-radius:50%;background:#171717;color:#fff;cursor:pointer}
.aiba-cst-q{margin:-6px 0 0;font-size:12px;color:#8a8a8a}
.aiba-cst-pop,.aiba-chm-pop{display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px}
.aiba-cst-pop span{flex-basis:100%;font-size:12px;color:#8a8a8a;margin-bottom:2px}
.aiba-cpop{padding:8px 14px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 13px var(--g);color:#262626;cursor:pointer;transition:border-color .15s,background .15s}
.aiba-cpop:hover{border-color:#bfe3e2;background:#f3faf9}
.aiba-cst-t{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px;width:100%;margin-top:18px;text-align:left}
.aiba-ctile{display:flex;flex-direction:column;gap:3px;padding:0;border:0;background:none;font:inherit;color:inherit;cursor:pointer}
.aiba-ctile-im{display:grid;grid-template-columns:2fr 1fr;grid-template-rows:1fr 1fr;gap:3px;aspect-ratio:4/5;margin-bottom:8px;border-radius:12px;overflow:hidden;background:#eee}
.aiba-ctile-im img{width:100%;height:100%;object-fit:cover;transition:transform .35s}.aiba-ctile-im img:first-child{grid-row:span 2}
.aiba-ctile:hover img{transform:scale(1.04)}
.aiba-ctile b{font:500 15px var(--g)}.aiba-ctile small{font-size:12px;color:#8a8a8a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* thread: left conversation, right results */
.aiba-cth{display:grid;grid-template-columns:340px minmax(0,1fr);align-items:start}
.aiba-cl{position:sticky;top:0;height:100vh;display:flex;flex-direction:column;border-right:1px solid #eeebe5;background:#f8f6f2}
.aiba-cl-top{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:14px 16px 10px;border-bottom:1px solid #eeebe5;font:500 13px var(--g);color:var(--aiba-ink)}
.aiba-cl-top span{display:flex;align-items:center;gap:6px}
.aiba-cl-top button{display:flex;align-items:center;gap:4px;padding:6px 8px;border:0;border-radius:8px;background:none;font:500 13px var(--g);color:#404040;cursor:pointer}
.aiba-cl-top button:hover{background:#efece6}
.aiba-cmsgs{flex:1;overflow-y:auto;display:flex;flex-direction:column;gap:14px;padding:18px 16px 12px}
.aiba-cme{align-self:flex-end;max-width:86%;padding:10px 14px;border-radius:16px 16px 4px 16px;background:#123f40;color:#fff;font-size:14px;line-height:1.4}
.aiba-cai{display:flex;gap:10px;align-items:flex-start}
.aiba-cic{flex:none;display:grid;place-items:center;width:28px;height:28px;border-radius:9px;background:#fff;border:1px solid #e6e3dd}
.aiba-cai p{margin:3px 0 0;font-size:14px;line-height:1.5;color:#262626}.aiba-cai p b{font-weight:600}
.aiba-cstep{color:var(--aiba-ink)!important;animation:aibaCPulse 1.1s ease-in-out infinite}
@keyframes aibaCPulse{50%{opacity:.45}}
.aiba-cchips{display:flex;flex-wrap:wrap;gap:6px;margin-top:10px}
.aiba-cchip{display:inline-flex;align-items:center;gap:6px;padding:7px 11px;border:1px solid #e2ded6;border-radius:999px;background:#fff;font:500 12.5px var(--g);color:#262626;cursor:pointer;transition:border-color .15s,background .15s,transform .15s}
.aiba-cchip small{font:500 11px var(--g);color:#9a9a9a}
.aiba-cchip:hover{border-color:#9fd3d1;background:#f3faf9;transform:translateY(-1px)}.aiba-cchip:hover small{color:var(--aiba-ink)}
.aiba-cfb{display:flex;align-items:center;gap:4px;padding:8px 10px;border-radius:10px;background:#fff;border:1px solid #eeebe5;font-size:12px;color:#737373}
.aiba-cfb button{display:grid;place-items:center;width:28px;height:28px;border:0;border-radius:8px;background:none;color:#737373;cursor:pointer}.aiba-cfb button:first-of-type{margin-left:auto}
.aiba-cfb button:hover{background:#f3faf9;color:var(--aiba-ink)}
.aiba-creply{display:flex;align-items:flex-end;gap:8px;margin:0 12px;padding:8px 8px 8px 14px;border:1px solid #e2ded6;border-radius:16px;background:#fff}
.aiba-creply:focus-within{border-color:#9fd3d1}
.aiba-creply textarea{flex:1;min-height:36px;padding:8px 0 0;border:0;background:none;resize:none;font:14px var(--g);outline:none}
.aiba-creply button{flex:none;display:grid;place-items:center;width:32px;height:32px;border:0;border-radius:50%;background:#171717;color:#fff;cursor:pointer}
.aiba-cnote{margin:8px 16px 14px;font-size:11px;line-height:1.5;color:#9a9a9a;text-align:center}
.aiba-cr{display:flex;flex-direction:column;gap:12px;padding:24px 32px 120px;min-height:100vh}
.aiba-cs{padding-bottom:28px;border-bottom:1px solid #eeebe5;scroll-margin-top:16px}
.aiba-cs:last-child{border-bottom:0}
/* results side = the FASHIONGO listing: white page, .plpH title + count, .fbar filter row with a line, .grid5p card size and gaps */
.aiba-cth .aiba-cr{background:#fff}
.aiba-cs-h{margin:4px 0 20px}
.aiba-cs-h h3{margin:0;font:500 28px/1.2 Roboto,sans-serif;color:var(--ink)}
.aiba-cs-h h3 small{margin-left:6px;font-size:14px;font-weight:400;color:var(--mute)}
.aiba-cs-f{display:flex;flex-wrap:wrap;align-items:center;gap:8px;min-height:38px;padding-bottom:20px;border-bottom:1px solid var(--line);margin-bottom:32px;font-family:Roboto,sans-serif}
.aiba-cpill{display:inline-flex;align-items:center;gap:8px;padding:8px 14px 8px 16px;border:1px solid #333;border-radius:20px;background:#333;color:#fff;font:14px/1.43 Roboto,sans-serif;cursor:pointer}
.aiba-cpill:hover{background:#111;border-color:#111}
.aiba-cclr{padding:8px 6px;border:0;background:none;font:14px Roboto,sans-serif;color:var(--sub);text-decoration:underline;text-underline-offset:3px;cursor:pointer}
.aiba-cs-sp{flex:1}.aiba-cs-m{font-size:14px;color:var(--sub)}
.aiba-cs-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:40px 16px} /* cards about the size of the 5-column listing, more columns on wide screens */
.aiba-cc .pc .nm{white-space:normal;font-size:15px}
.aiba-cs-0{margin:8px 0 0;font-size:14px;color:#737373}
.aiba-cc{display:flex;flex-direction:column;align-items:flex-start;font-family:Roboto,sans-serif}
.aiba-cc{min-width:0}.aiba-cc .pc{width:100%}
.aiba-cc .pc .im{position:relative}
.aiba-cadd{position:absolute;left:50%;bottom:16px;transform:translate(-50%,6px);height:32px;padding:0 20px;border:0;border-radius:999px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.12);
  font:500 13px Roboto,"Helvetica Neue",Arial,sans-serif;color:#111;white-space:nowrap;cursor:pointer;opacity:0;transition:opacity .18s,transform .18s,background-color .15s,color .15s}
.aiba-cc .pc:hover .aiba-cadd,.aiba-cadd:focus-visible,.aiba-cadd.on{opacity:1;transform:translate(-50%,0)}
.aiba-cadd:hover{background:#111;color:#fff}.aiba-cadd.on{background:#111;color:#fff}
@media (hover:none){.aiba-cadd{opacity:1;transform:translate(-50%,0)}}
.aiba-cin{animation:aibaCIn .45s cubic-bezier(.2,.8,.2,1)}
@keyframes aibaCIn{from{opacity:0;transform:translateY(12px)}}
.aiba-cskc i{display:block;aspect-ratio:2/3}.aiba-cskc b{display:block;height:12px;margin-top:10px;border-radius:4px}.aiba-cskc b+b{width:60%}
.aiba-cskc i,.aiba-cskc b{background:linear-gradient(90deg,#f0ede7 25%,#f8f6f2 50%,#f0ede7 75%);background-size:200% 100%;animation:aibaCSk 1.1s linear infinite}
@keyframes aibaCSk{to{background-position:-200% 0}}
/* main page module */
body.aiba-isc #aiba-mt{display:none}
.aiba-cit{display:flex;align-items:center;gap:14px;margin:18px auto 4px;padding:10px 18px 10px 10px;border:1px solid #eeebe5;border-radius:12px;background:#fff;text-align:left;max-width:460px}
.aiba-cit img{width:56px;height:76px;object-fit:cover;border-radius:6px;flex:none}
.aiba-cit div{display:flex;flex-direction:column;gap:3px;min-width:0}
.aiba-cit small{font-size:12px;color:#8a8a8a}
.aiba-cit b{font:500 15px/1.3 Roboto,sans-serif;color:#171717;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.aiba-cit span{font-size:13px;color:#525252}
.aiba-cia{margin-top:12px}
@media (max-width:600px){body.m-dock .aiba-hsw{bottom:calc(172px + env(safe-area-inset-bottom))}}
.aiba-chm{margin:56px 0 8px;padding:52px 0 44px;background:radial-gradient(45% 220px at 50% 0,rgba(60,176,180,.1),rgba(60,176,180,0)),#faf8f4;text-align:center}
.aiba-chm[hidden]{display:none}
.aiba-chm .wrap{display:flex;flex-direction:column;align-items:center;gap:18px}
.aiba-chm h2{display:flex;align-items:center;gap:10px;margin:0;font-size:30px;line-height:38px;font-weight:400}
.aiba-chm-box{max-width:560px}.aiba-chm-box input{height:50px;font-size:14px;font-family:Roboto,sans-serif}
.aiba-chm-pop{max-width:760px}
.aiba-chm .aiba-cpop{font-family:Roboto,sans-serif}
.aiba-chm-f{display:flex;align-items:center;gap:10px;margin:0;font-size:12px;color:#8a8a8a}
.aiba-chm-f b{font-weight:500;color:var(--aiba-ink)}.aiba-chm-f em{font-style:normal;font-size:9px;font-weight:600;letter-spacing:.5px;background:#e6f4f3;border-radius:3px;padding:1px 5px;margin-left:4px}
.aiba-ccat{margin:24px 0 8px;padding:18px 22px;border-radius:14px;background:radial-gradient(40% 120px at 0 0,rgba(60,176,180,.1),rgba(60,176,180,0)),#faf8f4}
.aiba-ccat[hidden]{display:none}
.aiba-ccat-r{display:flex;align-items:center;gap:20px}
.aiba-ccat h2{display:flex;align-items:center;gap:10px;flex:none;margin:0;font-size:22px;line-height:28px;font-weight:400}
.aiba-ccat h2 em{font-style:italic;color:var(--aiba-ink);padding-right:.1em}
.aiba-ccat-box{flex:1;max-width:none}.aiba-ccat-box input{height:44px;padding-top:0;font-size:14px;font-family:Roboto,sans-serif}.aiba-ccat-box button{width:32px;height:32px;margin-right:6px}
.aiba-ccat-pop{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:12px}
.aiba-ccat .aiba-cpop{font-family:Roboto,sans-serif}
.aiba-ccat-f{margin-left:auto;font-size:12px}.aiba-ccat-f b{font-weight:500;color:var(--aiba-ink)}.aiba-ccat-f em{font-style:normal;font-size:9px;font-weight:600;letter-spacing:.5px;background:#e6f4f3;border-radius:3px;padding:1px 5px;margin-left:4px}
@media (max-width:900px){.aiba-ccat-r{flex-direction:column;align-items:stretch;gap:12px}.aiba-ccat h2{font-size:19px;line-height:25px}.aiba-ccat-pop{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.aiba-ccat-pop .aiba-cpop{flex:none}.aiba-ccat-f{display:none}}
@media (max-width:1100px){.aiba-cth{grid-template-columns:300px minmax(0,1fr)}}
@media (max-width:600px){
.aiba-cst-in{padding:28px 16px 96px;gap:14px}.aiba-cst h1{font-size:30px}
.aiba-cst-pop{justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;width:calc(100% + 32px);margin:0 -16px;padding:0 16px;scrollbar-width:none}
.aiba-cst-pop span{display:none}.aiba-cpop{flex:none}
.aiba-cst-t{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:16px 10px}
.aiba-cth{display:block}
.aiba-cl{position:static;height:auto;border:0;background:#f8f6f2}
.aiba-cl-top{display:none}
.aiba-cmsgs{overflow:visible;padding:16px 16px 8px}
.aiba-creply{position:fixed;left:0;right:0;bottom:0;z-index:30;margin:0;border-radius:0;border-width:1px 0 0;padding:8px 8px calc(8px + env(safe-area-inset-bottom)) 16px}
.aiba-cnote{display:none}
.aiba-cr{padding:16px 16px 96px;min-height:0}
.aiba-cs-h{margin-bottom:12px}.aiba-cs-h h3{font-size:22px}
.aiba-cs-f{min-height:0;padding-bottom:14px;margin-bottom:16px}.aiba-cpill{padding:6px 10px 6px 12px;font-size:13px}.aiba-cs-sp{display:none}.aiba-cs-m{flex-basis:100%;font-size:12px}
.aiba-cs-g{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:22px 10px}
.aiba-chm{margin:40px 0 0;padding:32px 0 28px}
.aiba-chm h2{flex-direction:column;font-size:24px;line-height:30px;gap:8px}
.aiba-chm-pop{justify-content:flex-start;flex-wrap:nowrap;overflow-x:auto;width:calc(100% + 32px);margin:0 -16px;padding:0 16px;scrollbar-width:none}
.aiba-chm-f{flex-wrap:wrap;justify-content:center;gap:4px 10px}
}`;
  document.body.insertAdjacentHTML('beforeend', '<style id="aiba-c">' + css + '</style>');
})();
