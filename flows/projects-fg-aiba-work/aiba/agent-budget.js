/* AIBA · Budget Planner answers (PRD 3-3 Budget management; PM canvas boards Budget-Chat, Budget-Result).
   ACTIVE buyer flow: recap of last spring (spend, style groups with thumbnails, 3× reorder) → 3 questions answered by
   tapping reply bubbles (budget → price per piece → when in store; a condition already given is skipped) → a plan in
   3 groups (Restock your winners / New styles like yours / Trending at your price), 6-pc prepack and every vendor's
   minimum order (MOA) applied automatically → narrow to sale & promotion items or FG Free Shipping vendors, or see the
   plan by vendor. Adjust chips (Swap a vendor / Lower the total / Fewer vendors) rebuild the plan. Nothing goes into the
   bag until the buyer adds a pack. Tapping a reply bubble does not use a question; typing or rebuilding the plan does.
   Uses aiba/agent-trend.js cards through AIBA.answers / AIBA._ui. All numbers, vendors and styles are sample data. */
(function () {
  const A = window.AIBA;
  const R = A.answers, U = A._ui;
  if (!R || !U) return;
  const esc = U.esc, P = id => U.prod(id);
  const usd = n => '$' + Math.round(n).toLocaleString('en-US');

  const Q = {
    1: { label: 'Budget', text: 'Are you sourcing with a similar budget this spring?', ph: 'About $4,000',
      opts: [['5000', 'Yes, about $5,000', 'Same as last spring', 1], ['3000', 'Less this time', 'About $3,000'], ['8000', 'More this time', 'About $8,000']] },
    2: { label: 'Price', text: 'You usually buy at <b>$12–16 per piece</b> (about $72–96 per 6-pc prepack). Keep that range?', ph: 'A little lower, around $10 a piece',
      opts: [['keep', 'Keep $12–16', 'Your usual range', 1], ['lower', 'Lower', '$9–13 per piece'], ['higher', 'Higher', '$15–20 per piece']] },
    3: { label: 'Timing', text: 'When do you need it in store?', ph: 'Within 2 weeks',
      opts: [['now', 'Ready to ship now', 'In stock only · ships in 1–3 days', 1], ['2w', 'Within 2 weeks', 'In stock + short lead time'], ['pre', 'Pre-order OK', 'Ships by Mar 10 · widest choice']] }
  };
  const RANGE = { keep: '$12–16 / pc · your usual', lower: '$9–13 / pc', higher: '$15–20 / pc' };
  const TIME = { now: 'Ready to ship now', '2w': 'Within 2 weeks', pre: 'Pre-order OK' };
  const SHIP = { now: 'All in stock · ships in 1–3 days', '2w': 'In stock + ships within 2 weeks', pre: 'In stock + pre-order (ships by Mar 10)' };
  const GROUPS = [ // name, what's in it, styles, est. total, thumbnails (for a $5,000 plan)
    ['Restock your winners', 'Your 3 reorders (LE LIS stripe cardigan, ZENANA lounge set, Forte linen set) + new colors of them', 10, 1380, ['hq3', 'ls1', 'hq10']],
    ['New styles like yours', 'New arrivals that match your 4 style groups', 28, 2240, ['pd2', 'hd4', 'hq11']],
    ['Trending at your price', 'Spring trends that fit your store: Polka dots, lounge sets', 20, 1300, ['pd2', 'ls1', 'hd2']]
  ];
  const STYLE_GROUPS = [['Stripe knits & sweaters', 12, 1240, ['hq3', 'am1', 'hq8'], 'Your top reorder'], ['Mini dresses', 16, 1520, ['hd1', 'hd4', 'hq13']],
    ['Linen & lounge sets', 14, 1180, ['hq10', 'ls1', 'hq6']], ['Satin & lace tops', 16, 1060, ['hq2', 'hq11', 'hq1']]];
  // vendor, MOA, note, styles, subtotal for the $5,000 plan (first 9 = $4,920)
  const VENDORS = [['LE LIS', 150, 'You’ve ordered here', 5, 456], ['Ruri & Ruda', 150, '', 7, 588], ['Blanc Clothing', 200, '', 6, 504], ['ZENANA', 100, 'You’ve ordered here', 6, 420],
    ['Skylar Rose', 200, '', 9, 774], ['Galita', 150, '', 6, 516], ['Aiwee', 250, '', 5, 430], ['Divina Moda', 200, '', 8, 704], ['Forte', 150, '', 6, 528],
    ['Metamorphosis Girl', 200, '', 7, 610], ['Wona Trading Inc.', 100, '', 8, 690]];
  const PROMO = [['am1', .2, 'Like your 3× reorder, now on sale'], ['pd1', .15, 'From LE LIS, a vendor you reorder from'], ['pd2', .2, 'Trending at your price'],
    ['ls1', .2, 'Trending at your price'], ['hd4', .15, 'Like your mini dresses'], ['hq2', .2, 'Like your satin & lace tops'], ['hq6', .1, 'Like your lounge sets'], ['pd4', 0, 'Under your usual price']];

  const B = t => t.bud || (t.bud = { step: 1 });
  function plan(b, adj) {
    const f = b.budget / 5000 * (adj === 'lower' ? .9 : 1);
    const vend = b.budget < 4000 ? [2, 3, 1] : b.budget > 6500 ? [3, 5, 3] : [3, 4, 2];
    if (adj === 'fewer') { vend[1] = Math.max(1, vend[1] - 1); vend[2] = Math.max(1, vend[2] - 1); }
    const g = GROUPS.map((r, i) => ({ name: r[0], what: r[1], styles: Math.max(2, Math.round(r[2] * f)), vendors: vend[i], total: Math.round(r[3] * f / 10) * 10, img: r[4] }));
    const total = g.reduce((s, x) => s + x.total, 0);
    return { g: g, total: total, styles: g.reduce((s, x) => s + x.styles, 0), vendors: vend.reduce((s, x) => s + x, 0) };
  }
  function vendorList(b, adj) {
    const p = plan(b, adj);
    let list = VENDORS.slice(0, p.vendors);
    if (b.swapped) list = list.map(v => v[0] === 'Forte' ? VENDORS[10] : v);
    const base = list.reduce((s, v) => s + v[4], 0);
    let left = p.total;
    return list.map((v, i) => {
      const sub = i === list.length - 1 ? left : Math.round(v[4] * p.total / base);
      left -= sub;
      const all = Object.values(byId).filter(x => x.vendor === v[0] && x.price <= 36), hi = all.filter(x => x.hi); // high-resolution styles first
      const items = (hi.length ? hi : all).sort((x, y) => Math.abs(x.price - 14) - Math.abs(y.price - 14)).slice(0, 3);
      return { name: v[0], moa: v[1], note: v[2], styles: Math.max(2, Math.round(v[3] * p.total / 4920)), sub: sub, items: items, free: items.some(x => x.ship) };
    });
  }

  const css = `
.aiba-home .aiba-bprog{display:flex;align-items:center;gap:10px;font:500 12px var(--g);color:#8a8a8a}
.aiba-home .aiba-bprog b{font-weight:600;color:var(--aiba-ink)}
.aiba-home .aiba-bprog i{flex:1;max-width:220px;height:4px;border-radius:99px;background:#ece9e3;overflow:hidden}
.aiba-home .aiba-bprog i span{display:block;height:100%;border-radius:99px;background:var(--aiba);transition:width .4s}
.aiba-home .aiba-bstats{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.aiba-home .aiba-bstat{padding:12px 14px;border-radius:12px;background:#f5f3ee}
.aiba-home .aiba-bstat b{display:block;font:500 26px/1.1 var(--s);letter-spacing:-.4px;color:#0a0a0a}
.aiba-home .aiba-bstat span{font-size:12px;color:#737373}
.aiba-home .aiba-bgroups{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px}
@media (max-width:1180px){.aiba-home .aiba-bgroups{grid-template-columns:repeat(2,minmax(0,1fr))}}
.aiba-home .aiba-bgrp{display:flex;flex-direction:column;gap:6px;padding:10px;border:1px solid #ece9e3;border-radius:12px;background:#fff}
.aiba-home .aiba-bgrp .aiba-bth{display:grid;grid-template-columns:repeat(3,1fr);gap:4px}
.aiba-home .aiba-bgrp img{width:100%;aspect-ratio:3/4;object-fit:cover;border-radius:6px;background:#f3f3f3;cursor:pointer}
.aiba-home .aiba-bgrp b{font-size:13px;font-weight:500;color:#171717}
.aiba-home .aiba-bgrp span{font-size:11.5px;color:#8a8a8a}
.aiba-home .aiba-bgrp em{align-self:flex-start;font:600 10.5px var(--g);font-style:normal;color:#7a5a00;background:#fbf1cf;border-radius:4px;padding:2px 6px}
.aiba-home .aiba-breo{display:flex;align-items:center;gap:14px;padding:12px;border:1px solid #f1e2b8;border-radius:12px;background:#fffaf0}
.aiba-home .aiba-breo img{flex:none;width:56px;height:74px;border-radius:6px;object-fit:cover;cursor:pointer}
.aiba-home .aiba-breo>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;font-size:12.5px;color:#666}
.aiba-home .aiba-breo em{font:500 10.5px var(--m);font-style:normal;letter-spacing:.5px;text-transform:uppercase;color:#7a5a00}
.aiba-home .aiba-breo a{font-size:14px;font-weight:500;color:#0a0a0a;cursor:pointer}
.aiba-home .aiba-breo aside{all:unset;display:flex;flex-direction:column;gap:3px;font-size:11.5px;color:#8a8a8a;text-align:right}
.aiba-home .aiba-breo aside b{font-weight:500;color:#262626}
.aiba-home .aiba-mbody>p.aiba-bqn{margin-top:4px;font:500 11px var(--m);letter-spacing:.5px;text-transform:uppercase;color:var(--aiba-ink)}
.aiba-home .aiba-mbody>p.aiba-bqt{margin-top:-8px;font-size:16px;color:#0a0a0a}
.aiba-home .aiba-reps{display:flex;flex-direction:column;align-items:flex-end;gap:8px}
.aiba-home .aiba-reps>span{font-size:11.5px;color:#a3a3a3}
.aiba-home .aiba-reps>div{display:flex;flex-wrap:wrap;justify-content:flex-end;gap:8px}
.aiba-home .aiba-rep{max-width:280px;padding:10px 16px;border:1.5px solid var(--aiba);border-radius:16px 16px 4px 16px;background:#fff;text-align:left;font:500 14px var(--g);color:#171717;cursor:pointer;transition:background .15s,transform .15s}
.aiba-home .aiba-rep:hover{background:#f3faf9;transform:translateY(-1px)}
.aiba-home .aiba-rep em{margin-left:6px;font:600 10.5px var(--g);font-style:normal;color:var(--aiba-ink);background:#e6f4f3;border-radius:4px;padding:1px 6px;vertical-align:1px}
.aiba-home .aiba-rep small{display:block;margin-top:2px;font-size:12px;font-weight:400;color:#737373}
.aiba-home .aiba-ptable{border:1px solid #ece9e3;border-radius:12px;background:#fff;overflow:auto}
.aiba-home .aiba-ptable table{width:100%;min-width:600px;border-collapse:collapse;font-size:13px}
.aiba-home .aiba-ptable th{padding:9px 14px;font:500 11px var(--g);color:#a3a3a3;text-align:left;background:#fafaf8;white-space:nowrap}
.aiba-home .aiba-ptable td{padding:11px 14px;border-top:1px solid #f1efea;vertical-align:top;color:#404040}
.aiba-home .aiba-ptable td b{display:block;font-weight:500;color:#0a0a0a}
.aiba-home .aiba-ptable td .aiba-pth{display:flex;gap:3px;margin-top:6px}
.aiba-home .aiba-ptable td .aiba-pth img{width:24px;height:32px;border-radius:4px;object-fit:cover}
.aiba-home .aiba-ptable td:first-child{width:190px}
.aiba-home .aiba-ptable .aiba-r{text-align:right;font:500 13px var(--m);white-space:nowrap}
.aiba-home .aiba-ptable tr.aiba-tot td{font-weight:600;color:#0a0a0a;background:#fafaf8}
.aiba-home .aiba-link{align-self:flex-start;padding:0;border:0;background:none;font:500 13px var(--g);color:var(--aiba-ink);cursor:pointer}
.aiba-home .aiba-link:hover{text-decoration:underline}
.aiba-home .aiba-mbody>p.aiba-bnote{margin:0;font-size:11.5px;color:#a3a3a3}
.aiba-home .aiba-bsum{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-end;gap:12px}
.aiba-home .aiba-bsum h4{margin:0;font:500 22px/1.15 var(--s);letter-spacing:-.3px;color:#0a0a0a}
.aiba-home .aiba-bsum p{margin:4px 0 0;font-size:12.5px;color:#737373}
.aiba-home .aiba-bbar{min-width:240px;flex:0 1 300px;font-size:12px;color:#737373}
.aiba-home .aiba-bbar div{display:flex;justify-content:space-between;margin-bottom:6px}.aiba-home .aiba-bbar b{color:#0a0a0a;font-weight:600}
.aiba-home .aiba-bbar i{display:block;height:6px;border-radius:99px;background:#ece9e3;overflow:hidden}.aiba-home .aiba-bbar i span{display:block;height:100%;background:var(--aiba)}
.aiba-home .aiba-ven{display:flex;flex-direction:column;gap:12px;padding:14px 16px;border:1px solid #ece9e3;border-radius:12px;background:#fff}
.aiba-home .aiba-venhd{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px}
.aiba-home .aiba-vini{flex:none;width:36px;height:36px;border-radius:8px;background:#f3f1ec;display:grid;place-items:center;font:600 12px var(--g);color:#525252}
.aiba-home .aiba-venhd>div{flex:1 1 200px;min-width:0}
.aiba-home .aiba-venhd b{font-size:14px;font-weight:600;color:#0a0a0a}.aiba-home .aiba-venhd b small{margin-left:6px;font-size:11px;font-weight:500;color:#7a5a00}
.aiba-home .aiba-venhd p{margin:2px 0 0;font-size:12px;color:#8a8a8a}
.aiba-home .aiba-pill{font-size:11px;font-weight:500;border-radius:6px;padding:3px 8px;background:#f3f1ec;color:#404040;white-space:nowrap}
.aiba-home .aiba-pill.ok{background:#e8f5ec;color:#1b6b3a}.aiba-home .aiba-pill.fs{background:#eaf6f5;color:var(--aiba-ink)}
.aiba-home .aiba-vsub{min-width:64px;text-align:right;font:600 14px var(--m);color:#0a0a0a}
.aiba-home .aiba-vits{display:grid;grid-template-columns:repeat(auto-fill,minmax(220px,1fr));gap:12px}
.aiba-home .aiba-vit{display:flex;gap:10px;align-items:center;min-width:0}
.aiba-home .aiba-vit img{flex:none;width:52px;height:68px;border-radius:6px;object-fit:cover;cursor:pointer;background:#f3f3f3}
.aiba-home .aiba-vit>div{flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}
.aiba-home .aiba-vit a{font-size:12.5px;font-weight:500;line-height:1.3;color:#171717;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home .aiba-vit span{font-size:11.5px;color:#8a8a8a}
.aiba-home .aiba-vit .aiba-add{margin-top:2px;height:30px;font-size:12px}
.aiba-home .aiba-adj{display:flex;flex-wrap:wrap;align-items:center;gap:8px;padding-top:4px}
.aiba-home .aiba-adj>span{margin-right:4px;font-size:13px;font-weight:500;color:#262626}
/* C */
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-agent-budget">' + css + '</style>');

  const thumbs = (ids, cls) => '<span class="' + cls + '">' + ids.map(id => '<img src="' + P(id).img + '" alt="" loading="lazy" data-item="' + id + '">').join('') + '</span>';
  function progress(q) {
    const done = Math.min(q - 1, 3);
    return '<div class="aiba-bprog"><b>Budget Planner</b><span>·</span><span>' + (q > 3 ? 'Plan ready' : 'Question ' + q + ' of 3') + '</span><i><span style="width:' + (done / 3 * 100) + '%"></span></i></div>';
  }
  function recap() {
    const reo = P('hq3');
    return '<p>I looked at your last 3 years of buying on FASHIONGO. <b>Last spring you spent $5,000</b> on 58 styles from 11 vendors. Here’s what you bought, grouped by style:</p>' +
      '<div class="aiba-bstats"><div class="aiba-bstat"><b>$5,000</b><span>Spring 2026 spend</span></div><div class="aiba-bstat"><b>58</b><span>styles · mostly 6-pc prepacks</span></div><div class="aiba-bstat"><b>11</b><span>vendors · 3 you reordered from</span></div></div>' +
      '<div class="aiba-bgroups">' + STYLE_GROUPS.map(g => '<div class="aiba-bgrp">' + thumbs(g[3], 'aiba-bth') + '<b>' + esc(g[0]) + '</b><span>' + g[1] + ' styles · ' + usd(g[2]) + ' · ' + Math.round(g[2] / 50) + '%</span>' + (g[4] ? '<em>' + g[4] + '</em>' : '') + '</div>').join('') + '</div>' +
      '<div class="aiba-breo"><img src="' + reo.img + '" alt="" data-item="' + reo.id + '"><div><em>Reordered 3× last spring</em><a data-item="' + reo.id + '">' + esc(reo.name) + '</a>' + esc(reo.vendor) + ' · ' + U.money(reo.price) + ' / pc · 4 packs (S2·M2·L2) over 3 orders</div>' +
      '<aside><span>Also reordered 2×</span><b>Stripe Tee & Shorts Lounge Set · ZENANA</b><b>Linen Blend Wrap Vest & Pants Set · Forte</b></aside></div>';
  }
  function question(t, m) {
    const q = Q[m.q], b = B(t);
    const open = b.step === m.q;
    return '<p class="aiba-bqn">Question ' + m.q + ' of 3 · ' + q.label + '</p><p class="aiba-bqt">' + q.text + '</p>' +
      (open ? '<div class="aiba-reps"><span>Tap a reply · no typing needed</span><div>' + q.opts.map(o => '<button class="aiba-rep" type="button" data-bu-a="' + m.q + ':' + o[0] + '">' + o[1] + (o[3] ? '<em>Suggested</em>' : '') + '<small>' + o[2] + '</small></button>').join('') + '</div></div>' : '');
  }

  R.types.bq = function (chat, m) {
    const t = chat.th, b = B(t);
    if (m.preset && !m.applied) { Object.assign(b, m.preset); b.step = Math.max(b.step, m.q); m.applied = true; }
    return progress(m.q) + (m.recap ? recap() : '') + (m.known ? '<p>' + m.known + '</p>' : '') + question(t, m);
  };
  R.types.bplan = function (chat, m) {
    const t = chat.th, b = Object.assign({}, B(t), m.snap), p = plan(b, m.adj);
    const pct = Math.round(p.total / b.budget * 100);
    const lead = m.adj === 'lower' ? 'I lowered the total to <b>' + usd(p.total) + '</b> by dropping the styles with the fewest reorders. Every vendor still clears its minimum order.'
      : m.adj === 'fewer' ? 'Same budget, now <b>' + p.vendors + ' vendors</b>. I moved styles from the two smallest orders to vendors already in your plan. Every vendor clears its minimum order.'
        : m.adj === 'swap' ? 'I swapped <b>Forte</b> for <b>Metamorphosis Girl</b>, a vendor with similar styles. The total stays at <b>' + usd(p.total) + '</b>.'
          : 'Here’s a <b>' + usd(p.total) + ' spring plan across ' + p.vendors + ' vendors</b>, built from the styles that worked for you last spring. Every vendor clears its minimum order.';
    const promoN = PROMO.length, free = vendorList(b, m.adj).filter(v => v.free).length;
    return (m.adj ? '' : progress(4)) + '<p>' + lead + '</p>' +
      '<div class="aiba-facts"><span>' + usd(b.budget) + ' budget</span><span>' + RANGE[b.range || 'keep'] + '</span><span>' + TIME[b.time || 'now'] + '</span><span>6-pc prepack (S2·M2·L2) · your usual</span><span>Every vendor minimum (MOA) met</span></div>' +
      '<div class="aiba-ptable"><table><thead><tr><th>Plan group</th><th>What’s in it</th><th>Styles</th><th>Vendors</th><th class="aiba-r">Est. total</th></tr></thead><tbody>' +
      p.g.map(g => '<tr><td><b>' + g.name + '</b>' + thumbs(g.img, 'aiba-pth') + '</td><td>' + esc(g.what) + '</td><td>' + g.styles + '</td><td>' + g.vendors + (g.name.startsWith('Restock') ? ' · vendors you know' : '') + '</td><td class="aiba-r">' + usd(g.total) + '</td></tr>').join('') +
      '<tr class="aiba-tot"><td>Total</td><td>' + SHIP[b.time || 'now'] + '</td><td>' + p.styles + '</td><td>' + p.vendors + '</td><td class="aiba-r">' + usd(p.total) + ' (' + pct + '%)</td></tr></tbody></table></div>' +
      '<button class="aiba-link" type="button" data-bu-n="' + m.id + ':vendor">View full plan by vendor →</button>' +
      '<p class="aiba-bnote">Nothing goes into your bag until you add packs yourself · Sample data</p>' +
      (t.asked[m.id] ? '' : '<p>I can also narrow this plan to <b>vendors offering FG Free Shipping</b> (' + free + ' of ' + p.vendors + ') or to <b>items on promotion or sale</b> (' + promoN + ' styles). Want to check?</p>' +
        '<div class="aiba-reps"><span>Tap a reply</span><div><button class="aiba-rep" type="button" data-bu-n="' + m.id + ':promo">Promotion & sale items only<em>Suggested</em><small>' + promoN + ' styles on sale or promotion now</small></button>' +
        '<button class="aiba-rep" type="button" data-bu-n="' + m.id + ':ship">FG Free Shipping vendors only<small>' + free + ' vendors in your plan</small></button>' +
        '<button class="aiba-rep" type="button" data-bu-n="' + m.id + ':vendor">See the full plan by vendor<small>Every vendor, its minimum and your order</small></button></div></div>') +
      U.fb(t, m);
  };
  R.types.bitems = function (chat, m) {
    const t = chat.th, b = Object.assign({}, B(t), m.snap);
    let items;
    if (m.kind === 'promo') items = PROMO.map(r => { const p = P(r[0]); return r[1] ? Object.assign({}, p, { price: Math.round(p.price * (1 - r[1]) * 100) / 100, was: p.price, why: r[2] }) : Object.assign({}, p, { why: r[2] }); });
    else items = [].concat(...vendorList(b, m.adj).filter(v => v.free).map(v => v.items.filter(x => x.ship).map(x => Object.assign({}, x, { why: v.note ? 'FG Free Shipping · ' + v.note.toLowerCase() : 'FG Free Shipping · fits your price range' })))).slice(0, 8);
    const save = m.kind === 'promo' ? items.reduce((s, p) => s + (p.was ? (p.was - p.price) * 6 : 0), 0) : 0;
    return '<p>' + (m.kind === 'promo' ? 'These <b>' + items.length + ' styles</b> in your plan are on sale or promotion right now, and all are in stock. One pack of each saves you <b>' + usd(save) + '</b>.'
      : 'These <b>' + items.length + ' styles</b> from your plan come from vendors offering FG Free Shipping.') + ' Add the packs you want; nothing goes into your bag automatically.</p>' +
      U.list(t, m, items, m.kind === 'promo' ? 'Sale & promotion' : 'FG Free Shipping vendors', true, 'budget', p => p.why) +
      '<button class="aiba-link" type="button" data-bu-n="' + m.id + ':vendor">View full plan by vendor →</button>' + U.fb(t, m);
  };
  R.types.bvendor = function (chat, m) {
    const t = chat.th, b = Object.assign({}, B(t), m.snap), p = plan(b, m.adj), vs = vendorList(b, m.adj);
    const pct = Math.round(p.total / b.budget * 100);
    return '<div class="aiba-bsum"><div><h4>Spring plan · ' + usd(b.budget) + ' budget</h4><p>' + p.vendors + ' vendors · ' + p.styles + ' styles × 1 prepack (6 pc) · every vendor clears its minimum order · ' + SHIP[b.time || 'now'].toLowerCase() + '</p></div>' +
      '<div class="aiba-bbar"><div><b>' + usd(p.total) + ' planned</b><span>' + pct + '% of ' + usd(b.budget) + '</span></div><i><span style="width:' + Math.min(pct, 100) + '%"></span></i></div></div>' +
      vs.map(v => '<section class="aiba-ven"><div class="aiba-venhd"><span class="aiba-vini">' + esc(v.name.replace(/[^A-Za-z ]/g, '').split(' ').map(w => w[0]).join('').slice(0, 2)) + '</span>' +
        '<div><b>' + esc(v.name) + (v.note ? '<small>' + v.note + '</small>' : '') + '</b><p>' + v.styles + ' styles × 1 prepack (6 pc)</p></div>' +
        '<span class="aiba-pill ok">MOA ' + usd(v.moa) + ' · your order ' + usd(v.sub) + ' ✓</span><span class="aiba-pill">' + (b.time === 'pre' ? 'In stock + pre-order' : 'In stock · ships 1–3 days') + '</span>' +
        (v.free ? '<span class="aiba-pill fs">FG Free Shipping ✓</span>' : '') + '<span class="aiba-vsub">' + usd(v.sub) + '</span></div>' +
        '<div class="aiba-vits">' + v.items.map(x => { const on = st.bag.some(y => y.id === x.id); return '<div class="aiba-vit"><img src="' + x.img + '" alt="" loading="lazy" data-item="' + x.id + '"><div><a data-item="' + x.id + '">' + esc(x.name) + '</a><span>' + U.money(x.price) + ' / pc · ' + U.money(x.price * 6) + ' / pack</span>' +
          '<button class="aiba-add' + (on ? ' on' : '') + '" type="button" data-tr-add="' + x.id + '">' + (on ? 'Added to Bag ✓' : 'Quick Shop') + '</button></div></div>'; }).join('') + '</div></section>').join('') +
      '<div class="aiba-adj"><span>Adjust the plan</span>' + [['swap', 'Swap a vendor'], ['lower', 'Lower the total'], ['fewer', 'Fewer vendors']].map(a => '<button class="aiba-f" type="button" data-bu-adj="' + a[0] + '">' + a[1] + '</button>').join('') + '</div>' +
      '<p class="aiba-bnote">Add packs from each vendor yourself; the plan never changes your bag. Numbers, vendors and styles are sample data.</p>' + U.fb(t, m);
  };

  const ai = (type, o) => U.ai(type, o);
  const snap = t => { const b = B(t); return { budget: b.budget, range: b.range, time: b.time, swapped: b.swapped }; };
  function next(t, q) { // the message after question q was answered
    const b = B(t);
    b.step = q + 1;
    return q < 3 ? ai('bq', { q: q + 1, ph: Q[q + 1].ph }) : ai('bplan', { snap: snap(t), ph: 'Lower the total to ' + usd(b.budget * .8) });
  }
  function answer(t, q, val) {
    const b = B(t);
    if (q === 1) b.budget = +val; else if (q === 2) b.range = val; else b.time = val;
    return next(t, q);
  }
  const amount = text => { const m = (text || '').match(/\$\s?(\d[\d,]{2,})|(\d[\d,]{2,})\s*(?:dollars|budget)/i); return m ? +(m[1] || m[2]).replace(/,/g, '') : 0; };

  R.svc.budget = { text: 'Help me plan my buying budget', reply: () => ai('bq', { q: 1, recap: true, ph: Q[1].ph }) };
  R.inits.push(chat => {
    if (chat.svc === 'budget') return [U.me(chat.text), R.svc.budget.reply()];
    if (chat.svc || chat.kw || !/budget|plan my/i.test(chat.text)) return null;
    const amt = amount(chat.text);
    if (!amt) return [U.me(chat.text, chat.from), R.svc.budget.reply()];
    return [U.me(chat.text, chat.from), ai('bq', { q: 2, recap: true, preset: { budget: amt, step: 2 }, ph: Q[2].ph, known: 'You told me your budget is <b>' + usd(amt) + '</b>, so I’ll plan around that. Two quick questions.' })];
  });
  R.clicks.push((el, chat) => {
    const t = chat.th;
    const a = el.closest('[data-bu-a]');
    if (a) {
      const [q, val] = a.dataset.buA.split(':'), o = Q[q].opts.find(x => x[0] === val);
      if (B(t).step !== +q) return true;
      U.push(chat, U.me(o[1] + (+q === 1 && val !== '5000' ? ' · ' + o[2].toLowerCase() : '')), answer(t, +q, val));
      return true;
    }
    const n = el.closest('[data-bu-n]');
    if (n) {
      const [id, k] = n.dataset.buN.split(':'), m = t.msgs.find(x => x.id === +id);
      if (m && m.type === 'bplan') t.asked[m.id] = k;
      const label = k === 'promo' ? 'Promotion & sale items only' : k === 'ship' ? 'FG Free Shipping vendors only' : 'See the full plan by vendor';
      U.push(chat, U.me(label), k === 'vendor' ? ai('bvendor', { snap: snap(t), adj: m && m.adj, ph: 'Fewer vendors, same budget' }) : ai('bitems', { kind: k, snap: snap(t), adj: m && m.adj, ph: 'Only the sale items under $12' }));
      return true;
    }
    const j = el.closest('[data-bu-adj]');
    if (j) {
      const k = j.dataset.buAdj;
      if (k === 'swap') B(t).swapped = true;
      U.ask(chat, j.textContent, ai('bplan', { adj: k, snap: snap(t), ph: 'See the full plan by vendor' }));
      return true;
    }
    return false;
  });
  R.follows.push((text, chat) => {
    const t = chat.th, b = t.bud;
    if (!b) return null;
    const l = text.toLowerCase();
    if (b.step === 1) { const amt = amount(text) || +((text.match(/(\d[\d,]{2,})/) || [])[1] || '').replace(/,/g, ''); if (amt) return answer(t, 1, amt); }
    if (b.step === 2) { const v = /low|cheap|less|under/.test(l) ? 'lower' : /high|more|premium/.test(l) ? 'higher' : /keep|same|usual|yes/.test(l) ? 'keep' : ''; if (v) return answer(t, 2, v); }
    if (b.step === 3) { const v = /pre/.test(l) ? 'pre' : /week|soon/.test(l) ? '2w' : /now|ready|stock/.test(l) ? 'now' : ''; if (v) return answer(t, 3, v); }
    if (b.step > 3) {
      if (/lower|cheaper|less|reduce/.test(l)) return ai('bplan', { adj: 'lower', snap: snap(t) });
      if (/fewer vendor/.test(l)) return ai('bplan', { adj: 'fewer', snap: snap(t) });
      if (/by vendor|full plan/.test(l)) return ai('bvendor', { snap: snap(t) });
      if (/sale|promo/.test(l)) return ai('bitems', { kind: 'promo', snap: snap(t) });
      if (/free ship/.test(l)) return ai('bitems', { kind: 'ship', snap: snap(t) });
    }
    return null;
  });
})();
