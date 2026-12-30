/* AIBA · Based on recent sourcing (PRD 3-4 "ACTIVE 전용: 내 구매 × 트렌드 매칭"; direction doc "과거 구매 기반 추천:
   작년 같은 시즌 구매 상품 → 올해 버전 제안과 수요 정보", prototype depth: start screen + one representative answer).
   Start: the buyer's last-spring buying (Feb–Apr 2026) and last 90 days, laid against today's trends in a
   "My buying vs trends" card: Still strong (categories the buyer bought that are still rising, up to 3) and
   New this year (attributes rising inside those categories that the buyer hasn't bought, up to 3). Falling categories
   and excluded combinations are internal filters only, never shown (PRD 3-4).
   Representative answer: pick a row → the past order it comes from + this year's versions with demand info.
   Switching rows does not use a question. Follow-ups: "under $N", or plan a budget from these picks.
   ACTIVE buyers only: NEW buyers have no last-season orders, so this service is not offered to them in the beta.
   Uses the cards, filters and feedback of aiba/agent-trend.js through AIBA.answers / AIBA._ui. All numbers are sample data. */
(function () {
  const A = window.AIBA;
  const R = A.answers, U = A._ui;
  if (!R || !U) return;
  const esc = U.esc, P = id => U.prod(id);
  const tr = kw => (A._trends || []).find(t => t[0] === kw) || [kw, 0];
  const pct = n => (n < 0 ? '▼' : '▲') + Math.abs(n) + '%';

  // [key, trend keyword, what the buyer bought / why it's new, past order {id, when, note} or null, this year's picks]
  const STRONG = [
    ['stripes', 'Stripes', 'You bought 12 styles last spring', { id: 'hq3', when: 'Mar 2026', note: 'Reordered 3× · 4 packs over 3 orders' }, ['am1', 'hq9', 'ls2']],
    ['minis', 'Mini dresses', 'You bought 16 styles last spring', { id: 'hq13', when: 'Apr 2026', note: 'Your best-selling dress · 3 packs' }, ['hd1', 'hd4', 'hd2']],
    ['lounge', 'Lounge sets', 'You bought 9 styles in the last 90 days', { id: 'hq6', when: 'Oct 2026', note: 'Reordered 2× · 3 packs' }, ['ls1', 'ls2', 'hq5']]
  ];
  const NEW = [
    ['dots', 'Polka dots', 'Rising in Tops, which you buy most', null, ['pd2', 'pd1', 'pd4', 'pd3']],
    ['metal', 'Metallics', 'Rising in Dresses · new for you', null, ['hd3', 'hd1', 'hq1']],
    ['linen', 'Linen sets', 'Rising in Sets · new for you', null, ['hq10', 'hq5']]
  ];
  const ROW = k => STRONG.concat(NEW).find(r => r[0] === k);
  const isNew = k => NEW.some(r => r[0] === k);
  A._recent = { STRONG: STRONG, NEW: NEW }; // for the PRD-style opening on the Agent home (aiba/agent-home.js)

  const css = `
.aiba-home .aiba-mvt{border:1px solid #e6e3dd;border-radius:16px;background:#fff;overflow:hidden}
.aiba-home .aiba-mvt>header{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:14px 18px;border-bottom:1px solid #efece6}
.aiba-home .aiba-mvt>header b{font:500 19px/1.2 var(--s);letter-spacing:-.2px;color:#0a0a0a}
.aiba-home .aiba-mvt>header span{font:500 11px var(--m);letter-spacing:.4px;text-transform:uppercase;color:#a3a3a3}
.aiba-home .aiba-mvt-cols{display:grid;grid-template-columns:1fr 1fr}
.aiba-home .aiba-mvt-col{display:flex;flex-direction:column;padding:10px 10px 12px}
.aiba-home .aiba-mvt-col+.aiba-mvt-col{border-left:1px solid #efece6}
.aiba-home .aiba-mvt-col>h4{display:flex;align-items:center;gap:6px;margin:4px 8px 8px;font:600 12px var(--g);color:#171717}
.aiba-home .aiba-mvt-col>h4 small{font-weight:400;color:#8a8a8a}
.aiba-home .aiba-mvt-col>h4 i{width:8px;height:8px;border-radius:50%;background:var(--aiba)}
.aiba-home .aiba-mvt-col.nw>h4 i{background:#d4a017}
.aiba-home .aiba-mvr{display:grid;grid-template-columns:40px minmax(0,1fr) auto 14px;align-items:center;gap:12px;width:100%;padding:8px;border:0;border-radius:10px;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:background .15s}
.aiba-home .aiba-mvr:hover{background:#f7f6f2}
.aiba-home .aiba-mvr.on{background:#eef7f6;box-shadow:inset 0 0 0 1.5px var(--aiba)}
.aiba-home .aiba-mvt-col.nw .aiba-mvr.on{background:#fdf6e3;box-shadow:inset 0 0 0 1.5px #d4a017}
.aiba-home .aiba-mvr img{width:40px;height:52px;border-radius:6px;object-fit:cover;background:#f3f3f3}
.aiba-home .aiba-mvr b{display:block;font-size:14px;font-weight:500;color:#0a0a0a}
.aiba-home .aiba-mvr small{display:block;font-size:12px;color:#8a8a8a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home .aiba-mvr em{font:500 12px var(--m);font-style:normal;color:var(--aiba-ink)}
.aiba-home .aiba-mvr svg{color:#c4c4c4}
.aiba-home .aiba-rsec{display:flex;align-items:center;gap:10px;margin-top:6px}
.aiba-home .aiba-rsec b{font:500 22px/1.2 var(--s);letter-spacing:-.3px;color:#0a0a0a}
.aiba-home .aiba-rsec span{font:600 10.5px var(--g);color:var(--aiba-ink);background:#e6f4f3;border-radius:4px;padding:2px 7px}
.aiba-home .aiba-rsec span.nw{color:#7a5a00;background:#fbf1cf}
.aiba-home .aiba-rpast{display:flex;align-items:stretch;gap:0;max-width:640px;border:1px solid #ece9e3;border-radius:12px;background:#fff;overflow:hidden}
.aiba-home .aiba-rpast a{display:flex;align-items:center;gap:12px;flex:1;min-width:0;padding:10px;cursor:pointer}
.aiba-home .aiba-rpast img{flex:none;width:52px;height:68px;border-radius:6px;object-fit:cover}
.aiba-home .aiba-rpast a span{display:flex;flex-direction:column;gap:2px;min-width:0;font-size:12.5px;color:#666}
.aiba-home .aiba-rpast em{font:500 10.5px var(--m);font-style:normal;letter-spacing:.5px;text-transform:uppercase;color:#8a8a8a}
.aiba-home .aiba-rpast a b{font-size:14px;font-weight:500;color:#0a0a0a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home .aiba-rpast aside{all:unset;display:flex;flex-direction:column;justify-content:center;gap:2px;padding:10px 16px;border-left:1px dashed #e6e3dd;background:#f7fbfa;font-size:12px;color:#666;white-space:nowrap}
.aiba-home .aiba-rpast aside b{font:500 18px/1.1 var(--s);color:var(--aiba-ink)}
@media (max-width:900px){.aiba-home .aiba-mvt-cols{grid-template-columns:1fr}.aiba-home .aiba-mvt-col+.aiba-mvt-col{border-left:0;border-top:1px solid #efece6}}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-agent-recent">' + css + '</style>');

  const chev = U.svg('<path d="M9 6l6 6-6 6"/>', 14);
  const row = (r, sel, m) => {
    const n = tr(r[1])[1];
    return '<button class="aiba-mvr' + (sel === r[0] ? ' on' : '') + '" type="button" data-rc-sel="' + m.id + ':' + r[0] + '" aria-pressed="' + (sel === r[0]) + '">' +
      '<img src="' + P(r[4][0]).img + '" alt=""><span><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></span><em>' + pct(n) + '</em>' + chev + '</button>';
  };
  function board(m, sel) {
    return '<div class="aiba-mvt"><header><b>My buying vs trends</b><span>Your orders · Feb–Apr 2026 + last 90 days</span></header><div class="aiba-mvt-cols">' +
      '<div class="aiba-mvt-col"><h4><i></i>Still strong <small>· you bought it, demand is still rising</small></h4>' + STRONG.map(r => row(r, sel, m)).join('') + '</div>' +
      '<div class="aiba-mvt-col nw"><h4><i></i>New this year <small>· rising in what you buy, new for you</small></h4>' + NEW.map(r => row(r, sel, m)).join('') + '</div>' +
      '</div></div>';
  }
  function detail(t, m, sel) {
    const r = ROW(sel), k = tr(r[1]), nw = isNew(sel), items = r[4].map(P);
    const past = r[3] && P(r[3].id);
    const head = '<div class="aiba-rsec"><b>' + esc(r[1]) + (nw ? '' : ' · this year’s versions') + '</b><span class="' + (nw ? 'nw' : '') + '">' + (nw ? 'New this year' : 'Still strong') + '</span></div>';
    const lead = nw
      ? '<p><b>' + esc(r[1]) + '</b> ' + esc(r[2].replace(/^Rising/, 'are rising').replace(' · new for you', '')) + '. Orders are ' + pct(k[1]) + ' over the last 4 weeks and ' + A._vendors(k[3] || 0) + ' supply it. You haven’t ordered these yet, so they’re a low-risk way to try something new next to your bestsellers.</p>'
      : '<p>Demand for <b>' + esc(r[1].toLowerCase()) + '</b> is still up ' + pct(k[1]).slice(1) + ' this year. Here are this year’s versions of what you bought, from vendors with stock now.</p>';
    const pastHtml = past ? '<div class="aiba-rpast"><a data-item="' + past.id + '"><img src="' + past.img + '" alt=""><span><em>Your past order · ' + esc(r[3].when) + '</em><b>' + esc(past.name) + '</b>' + esc(past.vendor) + ' · ' + U.money(past.price) + ' / pc · ' + esc(r[3].note) + '</span></a>' +
      '<aside><b>' + pct(k[1]) + '</b>demand this year</aside></div>' : '';
    const why = nw ? (p => 'New for you · ' + (p.ship ? 'FG Free Shipping' : 'in stock')) : (p => past && p.vendor === past.vendor ? 'Same vendor as your past order' : 'Like your ' + (past ? past.name.split(' ').slice(-1)[0].toLowerCase() : 'past order') + (p.ship ? ' · FG Free Shipping' : ''));
    return head + lead + pastHtml + U.list(t, m, items, esc(r[1]), true, 'recent', why);
  }

  R.types.recent = function (chat, m) {
    const t = chat.th;
    const sel = (t.rcSel || (t.rcSel = {}))[m.id] || m.sel || STRONG[0][0];
    const top = STRONG[0], nw = NEW[0];
    return (m.max ? '<p>Here are <b>' + esc(ROW(sel)[1].toLowerCase()) + '</b> picks at <b>$' + m.max + ' or less</b> per piece.</p>' :
      '<p><b>' + esc(A._user || 'Hi') + '</b>, last March you sourced a lot of <b>stripe knits</b>, and demand is still high this year (' + pct(tr(top[1])[1]) + '). ' +
        'This year, <b>' + esc(nw[1].toLowerCase()) + '</b> are picking up in tops (' + pct(tr(nw[1])[1]) + ').</p>' +
      '<div class="aiba-facts"><span>Your orders: Feb–Apr 2026 + last 90 days</span><span>Trends: wholesale orders vs. previous 4 weeks</span><span class="aiba-g">Only you can see your order history</span></div>' +
      board(m, sel)) +
      detail(t, m, sel) +
      (t.asked[m.id] || m.max ? '' : '<div class="aiba-ask2"><span class="aiba-ic">' + A.mark(16) + '</span><p>Want to turn these into a buying plan?<small>I’ll use your budget and keep every vendor’s minimum order.</small></p>' +
        '<button class="aiba-btn aiba-pri" type="button" data-rc-plan="' + m.id + '">Plan a budget with these</button><button class="aiba-btn" type="button" data-rc-trend="' + m.id + '">See all trends</button></div>') +
      U.fb(t, m);
  };

  const ai = o => U.ai('recent', Object.assign({ ph: 'Only stripes under $18' }, o));
  R.svc.recent = { text: 'Recommend styles based on my recent sourcing', reply: () => ai() };
  const ASK = /recent sourcing|past orders?|my orders|bought (this time )?last (year|season|spring)|reorder|this year'?s version/i;
  R.inits.push(chat => {
    if (chat.svc === 'recent') return [U.me(chat.text), ai(chat.sel ? { sel: chat.sel } : {})];
    if (!chat.svc && !chat.kw && ASK.test(chat.text || '')) return [U.me(chat.text, chat.from), ai()];
  });
  R.clicks.push((el, chat) => {
    const th = chat.th;
    const s = el.closest('[data-rc-sel]');
    if (s) {
      const [id, k] = s.dataset.rcSel.split(':'); const m = th.msgs.find(x => x.id === +id);
      (th.rcSel || (th.rcSel = {}))[id] = k; if (m) m.ph = 'Only ' + ROW(k)[1].toLowerCase() + ' under $18'; A._rerender(); return true;
    }
    const p = el.closest('[data-rc-plan]');
    if (p) { th.asked[p.dataset.rcPlan] = 'plan'; if (R.svc.budget) U.ask(chat, 'Plan a budget with these', R.svc.budget.reply()); return true; }
    const g = el.closest('[data-rc-trend]');
    if (g) { th.asked[g.dataset.rcTrend] = 'trend'; U.ask(chat, 'See all trends', U.ai('list')); return true; }
    return false;
  });
  R.follows.push((text, chat) => {
    const max = (text.match(/(?:under|below|less than|<)\s*\$?\s*(\d+)/i) || [])[1];
    const th = chat.th;
    for (let i = th.msgs.length - 1; i >= 0; i--) {
      const m = th.msgs[i];
      if (m.role !== 'ai') continue;
      if (m.type !== 'recent') return ASK.test(text) ? ai() : null;
      if (!max) return null;
      const named = STRONG.concat(NEW).find(r => text.toLowerCase().includes(r[1].toLowerCase().replace(/s$/, '')));
      const sel = named ? named[0] : (th.rcSel || {})[m.id] || m.sel || STRONG[0][0];
      return ai({ sel: sel, max: +max, ph: 'Only ' + ROW(sel)[1].toLowerCase() + ' under $15' });
    }
    return null;
  });
})();
