/* AIBA · Seasonal Picks answers (PRD 3-2 "시즌 트렌드"; direction doc "Seasonal Picks 전체 흐름": 노출 기간에 들어온 시즌 목록
   → 시즌 선택 → MD가 넣은 키워드에 맞는 상품). Web Admin supplies each season's name, event date, display window, keywords,
   agent title and intro copy; this file holds that as sample data.
   Flow: Seasonal Picks chip → seasons on display now → pick a season → last year's summary + picks by MD keyword
   → "Narrow these to what you usually buy?" → Yes: picks that fit the buyer's main categories and price range.
   A question that names a season opens it; "under $N" narrows the last season. Uses the cards, filters and feedback
   of aiba/agent-trend.js through AIBA.answers / AIBA._ui. Seasons, products and numbers are sample data. */
(function () {
  const A = window.AIBA;
  const R = A.answers, U = A._ui;
  if (!R || !U) return;

  // Sample records for images the base catalog has none for (byId only, so the base PDP can open them)
  const FS = 'FG Free Shipping $300+';
  [['spot1', 14.5, 'Scalloped Hem Eyelet Shorts', 'Blanc Clothing'], ['spot3', 16.9, 'Short Sleeve V-neck Knit Cardigan', 'Ruri & Ruda', FS],
    ['ev5', 19.9, 'Striped Open Knit Cardigan', 'LE LIS', FS], ['hg2', 9.5, 'Gather Together Scented Candle', 'Wona Trading Inc.'],
    ['hg3', 7.25, 'Beaded Statement Necklace Set', 'Wona Trading Inc.', FS], ['hg4', 3.5, 'Novelty Print Crew Socks', 'Divina Moda'],
    ['hg5', 24.5, 'Lace Trim Satin Slip Dress', 'Skylar Rose', FS], ['vl4', 15.5, 'Star Print Knit Tank', 'Julia by Love J']
  ].forEach(r => { if (!byId[r[0]]) byId[r[0]] = { id: r[0], img: 'img/' + r[0] + '.jpg', price: r[1], name: r[2], vendor: r[3], ship: r[4] || '' }; });

  // Seasons on display (Web Admin: 6–8 weeks before the event until 2 weeks before, 가안). Items: [id, MD keyword, category]
  // hero: [photo file, product it opens] for the large images (card collage, cover, spread, masthead); high-resolution photos only
  const SEASONS = [
    { k: 'easter', name: 'Easter', date: 'Sun, Mar 28', title: 'Easter restock: spring pastels', intro: 'Pastel tops, ruffle blouses, and light knits that boutiques reorder every Easter.', by: 'Mar 7', lead: '3–5 weeks before Easter',
      last: 'pastel tops and dresses, ruffle and lace blouses, and light knits', up: 24, kws: ['Pastels', 'Ruffles & lace', 'Light knits'],
      hero: [['hq2', 'hq2'], ['hq9', 'hq9'], ['hq11', 'hq11']],
      items: [['hq2', 'Ruffles & lace', 'Tops'], ['hq9', 'Pastels', 'Tops'], ['hq11', 'Ruffles & lace', 'Tops'], ['ls1', 'Pastels', 'Sets'],
        ['pd1', 'Light knits', 'Tops'], ['hq4', 'Ruffles & lace', 'Tops'], ['ls2', 'Pastels', 'Sets'], ['pd4', 'Light knits', 'Tops']] },
    { k: 'mothers', name: 'Mother’s Day', date: 'Sun, May 9', title: 'Mother’s Day: gift-ready add-ons', intro: 'Accessories under $10, knit sets, and dresses your customers buy as gifts. Easy add-ons at the register.', by: 'Apr 11', lead: '4 weeks before Mother’s Day',
      last: 'accessories under $10, soft knit sets, and knit dresses', up: 21, kws: ['Accessories', 'Dresses', 'Soft knits'],
      hero: [['hq7', 'hq6'], ['hq14', 'hq14'], ['hq8', 'hq8']],
      items: [['hq6', 'Soft knits', 'Sets'], ['hq14', 'Accessories', 'Accessories'], ['hq13', 'Dresses', 'Dresses'], ['hq8', 'Soft knits', 'Tops'], ['hd4', 'Dresses', 'Dresses'],
        ['pd2', 'Soft knits', 'Tops'], ['hq3', 'Soft knits', 'Tops'], ['hd2', 'Dresses', 'Dresses']] },
    { k: 'resort', name: 'Summer & Resort', date: 'Jun – Aug', title: 'Summer & resort: early buy', intro: 'Linen sets, shimmer minis, and statement tops for resort-area and summer boutiques. Pre-order now for June floor sets.', by: 'Apr 25', lead: '6–8 weeks before June',
      last: 'linen sets, shimmer mini dresses, and statement tops', up: 17, kws: ['Linen', 'Shimmer', 'Vacation looks'],
      hero: [['hq10', 'hq10'], ['hq1', 'hq1'], ['hd3', 'hd3']],
      items: [['hq10', 'Linen', 'Sets'], ['hq1', 'Vacation looks', 'Tops'], ['hd3', 'Shimmer', 'Dresses'], ['am1', 'Vacation looks', 'Tops'], ['hd1', 'Shimmer', 'Dresses'],
        ['hq5', 'Linen', 'Sets'], ['hd2', 'Shimmer', 'Dresses'], ['ls2', 'Vacation looks', 'Sets']] }
  ];
  const when = s => s.date + ' · Order by ' + s.by; // event date + when to place orders (wholesale lead time)
  const PROFILE = { cats: ['Tops', 'Dresses', 'Sets'], min: 12, max: 20, text: 'tops, dresses, and sets at $12–$20 a piece' }; // sample buyer profile
  const se = k => SEASONS.find(s => s.k === k);
  const findSeason = text => {
    const l = (text || '').toLowerCase();
    if (/mother/.test(l)) return 'mothers';
    if (/easter|pastel/.test(l)) return 'easter';
    if (/resort|vacation|summer|swim/.test(l)) return 'resort';
    return '';
  };
  const items = s => s.items.map(r => Object.assign({ tag: r[1], cat: r[2] }, U.prod(r[0])));
  const fits = p => PROFILE.cats.includes(p.cat) && p.price >= PROFILE.min && p.price <= PROFILE.max;

  const css = `
.aiba-home .aiba-seas{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
@media (max-width:1100px){.aiba-home .aiba-seas{grid-template-columns:1fr}}
.aiba-home .aiba-sea{display:flex;flex-direction:column;padding:0;border:1px solid #ece9e3;border-radius:14px;background:#fff;overflow:hidden;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:border-color .15s,box-shadow .2s,transform .2s;animation:aibaIn .4s cubic-bezier(.2,.8,.2,1) both}
.aiba-home .aiba-sea:hover{border-color:#cde6e5;box-shadow:0 14px 30px -18px rgba(0,0,0,.3);transform:translateY(-2px)}
.aiba-home .aiba-sea-img{flex:none;display:grid;grid-template-columns:2fr 1fr;grid-template-rows:83px 83px;gap:2px;height:168px;overflow:hidden;background:#f3f3f3}
.aiba-home .aiba-sea-img img{width:100%;height:100%;min-height:0;object-fit:cover;display:block}
.aiba-home .aiba-sea-img img:first-child{grid-row:span 2}
.aiba-home .aiba-sea-tx{display:flex;flex-direction:column;gap:4px;padding:12px 14px 14px}
.aiba-home .aiba-sea-tx em{font:500 11px var(--m);font-style:normal;letter-spacing:.3px;color:#8a8a8a}
.aiba-home .aiba-sea-tx b{font:500 20px/1.15 var(--s);letter-spacing:-.3px;color:#0a0a0a}
.aiba-home .aiba-sea-tx span{font-size:12.5px;line-height:1.5;color:#666}
.aiba-home .aiba-sea-tx i{margin-top:6px;font:500 12px var(--g);font-style:normal;color:var(--aiba-ink)}
.aiba-home .aiba-tags{display:flex;flex-wrap:wrap;gap:6px}
.aiba-home .aiba-tag{height:32px;padding:0 14px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 13px var(--g);color:#404040;cursor:pointer}
.aiba-home .aiba-tag span{margin-left:6px;font:400 11px var(--m);color:#a3a3a3}
.aiba-home .aiba-tag.on{background:#0a0a0a;border-color:#0a0a0a;color:#fff}.aiba-home .aiba-tag.on span{color:#bdbdbd}
.aiba-home .aiba-mdnote{font-size:11px;color:#a3a3a3}
/* season list layouts (prototype options): cards · cover · spread · index */
.aiba-home .aiba-cov{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.aiba-home .aiba-cv{position:relative;display:block;aspect-ratio:3/4;border:0;border-radius:6px;overflow:hidden;padding:0;background:#222;cursor:pointer;text-align:left;font:inherit;color:#fff;animation:aibaIn .45s cubic-bezier(.2,.8,.2,1) both}
.aiba-home .aiba-cv img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:transform .8s cubic-bezier(.2,.8,.2,1)}
.aiba-home .aiba-cv:hover img{transform:scale(1.05)}
.aiba-home .aiba-cv::after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(0,0,0,.28) 0,rgba(0,0,0,0) 26%,rgba(0,0,0,0) 46%,rgba(0,0,0,.72) 100%)}
.aiba-home .aiba-cv>span{position:absolute;z-index:1;left:18px;right:18px}
.aiba-home .aiba-cv .aiba-cv-top{top:16px;display:flex;justify-content:space-between;font:500 11px var(--m);letter-spacing:.6px;text-transform:uppercase}
.aiba-home .aiba-cv .aiba-cv-bot{bottom:18px;display:flex;flex-direction:column;gap:6px}
.aiba-home .aiba-cv b{font:400 34px/1 var(--s);letter-spacing:-.6px}
.aiba-home .aiba-cv small{font-size:12.5px;line-height:1.45;opacity:.88}
.aiba-home .aiba-cv i{margin-top:6px;align-self:flex-start;font:500 12px var(--g);font-style:normal;border-bottom:1px solid rgba(255,255,255,.7);padding-bottom:2px}
.aiba-home .aiba-spr{display:grid;grid-template-columns:1.35fr 1fr;gap:14px}
.aiba-home .aiba-sp{display:grid;border:0;padding:0;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer;animation:aibaIn .45s cubic-bezier(.2,.8,.2,1) both}
.aiba-home .aiba-sp img{width:100%;height:100%;object-fit:cover;border-radius:4px;display:block;transition:opacity .2s}
.aiba-home .aiba-sp:hover img{opacity:.9}
.aiba-home .aiba-sp em{font:500 11px var(--m);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:#8a8a8a}
.aiba-home .aiba-sp b{display:block;margin:6px 0 8px;font:400 30px/1.05 var(--s);letter-spacing:-.5px;color:#0a0a0a}
.aiba-home .aiba-sp q{display:block;font:italic 400 16px/1.45 var(--s);color:#404040;quotes:"“" "”"}
.aiba-home .aiba-sp i{display:inline-block;margin-top:10px;font:500 12.5px var(--g);font-style:normal;color:var(--aiba-ink);border-bottom:1px solid currentColor}
.aiba-home .aiba-sp.aiba-big{grid-template-rows:400px auto;gap:14px}
.aiba-home .aiba-sp .aiba-two{display:grid;grid-template-columns:1fr 1fr;gap:4px;height:400px;overflow:hidden}
.aiba-home .aiba-cv img,.aiba-home .aiba-sp img{object-position:50% 18%}
.aiba-home .aiba-sp.aiba-big b{font-size:40px}
.aiba-home .aiba-spr>div{display:flex;flex-direction:column;gap:14px}
.aiba-home .aiba-sp.aiba-sm{grid-template-columns:150px 1fr;gap:14px;align-items:start;flex:1}
.aiba-home .aiba-sp.aiba-sm img{height:200px}
.aiba-home .aiba-sp.aiba-sm b{font-size:24px}
.aiba-home .aiba-sp.aiba-sm q{font-size:14px}
.aiba-home .aiba-idx{border-top:1px solid #1a1a1a}
.aiba-home .aiba-ix{display:grid;grid-template-columns:64px minmax(0,1fr) auto;align-items:center;gap:20px;width:100%;padding:20px 8px;border:0;border-bottom:1px solid #e6e3dd;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:background .15s;animation:aibaIn .45s cubic-bezier(.2,.8,.2,1) both}
.aiba-home .aiba-ix:hover{background:rgba(0,0,0,.025)}
.aiba-home .aiba-ix>b{font:300 52px/1 var(--s);letter-spacing:-1px;color:#c4c0b8}
.aiba-home .aiba-ix:hover>b{color:var(--aiba-ink)}
.aiba-home .aiba-ix>span{display:flex;flex-direction:column;gap:4px;min-width:0}
.aiba-home .aiba-ix em{font:500 11px var(--m);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:#8a8a8a}
.aiba-home .aiba-ix strong{font:400 28px/1.1 var(--s);letter-spacing:-.4px;color:#0a0a0a}
.aiba-home .aiba-ix small{font-size:13px;color:#666}
.aiba-home .aiba-ix>span.aiba-ix-th{flex-direction:row;gap:4px}
.aiba-home .aiba-ix .aiba-ix-th img{width:58px;height:76px;object-fit:cover;border-radius:3px;transition:transform .3s}
.aiba-home .aiba-ix:hover .aiba-ix-th img{transform:translateY(-3px)}
.aiba-home .aiba-ix:hover .aiba-ix-th img:nth-child(2){transition-delay:.04s}.aiba-home .aiba-ix:hover .aiba-ix-th img:nth-child(3){transition-delay:.08s}.aiba-home .aiba-ix:hover .aiba-ix-th img:nth-child(4){transition-delay:.12s}
@media (max-width:1180px){.aiba-home .aiba-cov{grid-template-columns:1fr 1fr}.aiba-home .aiba-spr{grid-template-columns:1fr}.aiba-home .aiba-ix .aiba-ix-th img:nth-child(n+3){display:none}}
.aiba-home .aiba-mast{display:grid;grid-template-columns:1fr 1.1fr;gap:20px;align-items:stretch;padding-bottom:18px;border-bottom:1px solid #e6e3dd}
.aiba-home .aiba-mast>div:first-child{display:flex;flex-direction:column;justify-content:flex-end;gap:8px}
.aiba-home .aiba-mast em{font:500 11px var(--m);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:#8a8a8a}
.aiba-home .aiba-mast h3{margin:0;font:400 46px/1 var(--s);letter-spacing:-1px;color:#0a0a0a}
.aiba-home .aiba-mast q{font:italic 400 17px/1.45 var(--s);color:#404040;quotes:"“" "”"}
.aiba-home .aiba-mast>div:last-child{display:grid;grid-template-columns:1.4fr 1fr 1fr;grid-template-rows:230px;gap:4px;height:230px;overflow:hidden}
.aiba-home .aiba-mast img{width:100%;height:100%;object-fit:cover;border-radius:3px;cursor:pointer}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-agent-season">' + css + '</style>');

  const esc = U.esc;
  const back = () => '<button class="aiba-back" type="button" data-se-list>' + U.svg('<path d="M15 18l-6-6 6-6"/>', 14) + 'Seasonal picks</button>';
  // Season list layout: a prototype option (cards = first version; cover / spread / index = editorial), stored per browser
  const LAYOUTS = [['cards', 'Cards'], ['cover', 'Cover'], ['spread', 'Spread'], ['index', 'Index']];
  let layout = 'cards';
  try { layout = localStorage.getItem('aibaSeasonLayout') || 'cards'; } catch (e) { /* storage blocked */ }
  const img = id => U.prod(id).img;
  const hImg = h => 'img/' + h[0] + '.jpg';
  const no = s => 'No. ' + String(SEASONS.indexOf(s) + 1).padStart(2, '0');
  function layoutSwitch() {
    return '<div class="aiba-vrow" role="group" aria-label="Prototype design option · season list"><span>Season list</span>' +
      LAYOUTS.map(l => '<button type="button" data-se-lay="' + l[0] + '" class="' + (layout === l[0] ? 'on' : '') + '" aria-pressed="' + (layout === l[0]) + '">' + l[1] + '</button>').join('') + '</div>';
  }
  // Shown in the bottom-right prototype dock while the conversation has a season list
  (A.dockRows = A.dockRows || []).push(chat => chat && chat.th && chat.th.msgs.some(m => m.type === 'seasons') ? layoutSwitch() : '');
  document.addEventListener('click', e => {
    const lay = e.target.closest && e.target.closest('.aiba-vswitch [data-se-lay]');
    if (!lay) return;
    layout = lay.dataset.seLay;
    try { localStorage.setItem('aibaSeasonLayout', layout); } catch (er) { /* storage blocked */ }
    A._rerender();
  });
  function covers(list) {
    return '<div class="aiba-cov">' + list.map((s, i) => '<button class="aiba-cv" type="button" data-se-pick="' + s.k + '" style="animation-delay:' + (i * 70) + 'ms"><img src="' + hImg(s.hero[0]) + '" alt="" loading="lazy">' +
      '<span class="aiba-cv-top"><span>' + no(s) + '</span><span>' + esc(when(s)) + '</span></span>' +
      '<span class="aiba-cv-bot"><b>' + esc(s.title) + '</b><small>' + esc(s.intro) + '</small><i>See ' + s.items.length + ' picks</i></span></button>').join('') + '</div>';
  }
  function spread(list) {
    const big = list[0], rest = list.slice(1);
    const one = (s, cls, i) => '<button class="aiba-sp ' + cls + '" type="button" data-se-pick="' + s.k + '" style="animation-delay:' + (i * 70) + 'ms">' +
      (cls === 'aiba-big' ? '<span class="aiba-two"><img src="' + hImg(s.hero[0]) + '" alt="" loading="lazy"><img src="' + hImg(s.hero[1]) + '" alt="" loading="lazy"></span>' : '<img src="' + hImg(s.hero[0]) + '" alt="" loading="lazy">') +
      '<span><em>' + no(s) + ' · ' + esc(when(s)) + '</em><b>' + esc(s.title) + '</b><q>' + esc(s.intro) + '</q><i>See ' + s.items.length + ' picks →</i></span></button>';
    return '<div class="aiba-spr">' + one(big, 'aiba-big', 0) + (rest.length ? '<div>' + rest.map((s, i) => one(s, 'aiba-sm', i + 1)).join('') + '</div>' : '') + '</div>';
  }
  function index(list) {
    return '<div class="aiba-idx">' + list.map((s, i) => '<button class="aiba-ix" type="button" data-se-pick="' + s.k + '" style="animation-delay:' + (i * 70) + 'ms"><b>' + String(SEASONS.indexOf(s) + 1).padStart(2, '0') + '</b>' +
      '<span><em>' + esc(when(s)) + ' · ' + s.items.length + ' picks</em><strong>' + esc(s.title) + '</strong><small>' + esc(s.intro) + '</small></span>' +
      '<span class="aiba-ix-th">' + s.items.slice(0, 4).map(r => '<img src="' + img(r[0]) + '" alt="" loading="lazy">').join('') + '</span></button>').join('') + '</div>';
  }
  function masthead(s) {
    return '<div class="aiba-mast"><div><em>Seasonal picks · ' + no(s) + ' · ' + esc(when(s)) + '</em><h3>' + esc(s.title) + '</h3><q>' + esc(s.intro) + '</q></div>' +
      '<div>' + s.hero.map(h => '<img src="' + hImg(h) + '" alt="" data-item="' + h[1] + '">').join('') + '</div></div>';
  }
  function cards(list) {
    return '<div class="aiba-seas">' + list.map((s, i) => '<button class="aiba-sea" type="button" data-se-pick="' + s.k + '" style="animation-delay:' + (i * 60) + 'ms">' +
      '<span class="aiba-sea-img">' + s.hero.map(h => '<img src="' + hImg(h) + '" alt="" loading="lazy">').join('') + '</span>' +
      '<span class="aiba-sea-tx"><em>' + esc(when(s)) + '</em><b>' + esc(s.title) + '</b><span>' + esc(s.intro) + '</span><i>See ' + s.items.length + ' picks →</i></span></button>').join('') + '</div>';
  }

  R.types.seasons = function (chat, m) {
    const list = m.except ? SEASONS.filter(s => s.k !== m.except) : SEASONS;
    return '<p>' + (m.except ? 'Sure. Here are the other seasons buyers are stocking up for.' : 'Here are the seasons buyers are stocking up for now. Pick one to see what sold last year and what’s picking up this year.') + '</p>' +
      (m.except ? '' : '<div class="aiba-facts"><span>Picked by FASHIONGO merchandisers</span><span>Based on last year’s sales</span><span class="aiba-g">Same for every buyer · Sample data</span></div>') +
      (layout === 'cover' ? covers(list) : layout === 'spread' ? spread(list) : layout === 'index' ? index(list) : cards(list));
  };
  R.types.season = function (chat, m) {
    const t = chat.th, s = se(m.se);
    const all = items(s).filter(p => !m.max || p.price <= m.max);
    const sel = (t.seTag || (t.seTag = {}))[m.id] || '';
    const shown = sel ? all.filter(p => p.tag === sel) : all;
    const tags = m.max ? '' : '<div class="aiba-tags" role="group" aria-label="Season keywords">' + ['', ...s.kws].map(k => {
      const n = k ? all.filter(p => p.tag === k).length : all.length;
      return '<button class="aiba-tag' + (sel === k ? ' on' : '') + '" type="button" data-se-tag="' + m.id + ':' + esc(k) + '" aria-pressed="' + (sel === k) + '">' + (k ? esc(k) : 'All') + '<span>' + n + '</span></button>';
    }).join('') + '</div>';
    return (m.max ? '' : back()) + (layout !== 'cards' && !m.max ? masthead(s) : '') +
      (m.max ? '<p>Here are <b>' + esc(s.name) + '</b> picks at <b>$' + m.max + ' or less</b> per piece.</p>'
        : '<p><b>' + esc(s.name) + '</b> is ' + esc(s.date) + '. Last year, boutiques ordered most: ' + esc(s.last) + ', mostly ' + esc(s.lead) + '. This year, orders for these styles are up ' + s.up + '% and vendors are uploading more. <b>Order by ' + esc(s.by) + '</b> to get in-stock styles on your floor in time.</p>') +
      '<div class="aiba-facts"><span>Last year’s top sellers for ' + esc(s.name) + '</span><span>This year: orders ▲' + s.up + '% vs. last month</span><span>Order by ' + esc(s.by) + '</span><span class="aiba-g">Picked by FASHIONGO merchandisers · All buyers</span></div>' +
      tags + U.list(t, m, shown, sel || esc(s.title), true, 'season', p => p.tag) +
      (t.asked[m.id] || m.max ? '' : '<div class="aiba-ask2"><span class="aiba-ic">' + A.mark(16) + '</span><p>Want me to narrow these to what you usually buy?<small>I’ll use your top categories and price range from the last 12 months.</small></p>' +
        '<button class="aiba-btn aiba-pri" type="button" data-se-yes="' + m.id + '">Yes, narrow them down</button><button class="aiba-btn" type="button" data-se-no="' + m.id + '">No, show other seasons</button></div>') +
      U.fb(t, m);
  };
  R.types.seasonfit = function (chat, m) {
    const t = chat.th, s = se(m.se);
    const fit = items(s).filter(fits);
    return '<p>You mostly buy <b>' + PROFILE.text + '</b>. ' + (fit.length === 1 ? 'This ' + esc(s.name) + ' pick fits' : 'These ' + fit.length + ' ' + esc(s.name) + ' picks fit') + ' what you usually buy.</p>' +
      U.list(t, m, fit, 'Fits your store', true, 'season', p => p.cat + ' · in your price range') + U.fb(t, m);
  };

  const ai = (type, o) => U.ai(type, Object.assign({ ph: 'Only Mother’s Day gifts under $10' }, o));
  const open = (k, o) => ai('season', Object.assign({ se: k, ph: 'Only ' + se(k).name + ' picks under $15' }, o));
  R.svc.season = { text: 'Show me seasonal picks', reply: () => ai('seasons') };
  R.inits.push(chat => {
    const k = findSeason(chat.text);
    if (chat.svc === 'season') return [U.me(chat.text), ai('seasons')];
    if (!chat.svc && !chat.kw && k) {
      const max = (chat.text.match(/(?:under|below|less than|<)\s*\$?\s*(\d+)/i) || [])[1];
      return [U.me(chat.text, chat.from), open(k, max ? { max: +max } : {})];
    }
  });
  R.clicks.push((el, chat) => {
    const th = chat.th;
    if (el.closest('[data-se-list]')) { U.ask(chat, 'Show me seasonal picks', ai('seasons')); return true; }
    const p = el.closest('[data-se-pick]');
    if (p) { const s = se(p.dataset.sePick); U.ask(chat, s.name + ' · ' + s.date, open(s.k)); return true; }
    const g = el.closest('[data-se-tag]');
    if (g) { const i = g.dataset.seTag.indexOf(':'); (th.seTag || (th.seTag = {}))[g.dataset.seTag.slice(0, i)] = g.dataset.seTag.slice(i + 1); A._rerender(); return true; }
    const y = el.closest('[data-se-yes]');
    if (y) { const m = th.msgs.find(x => x.id === +y.dataset.seYes); th.asked[m.id] = 'yes'; U.ask(chat, 'Yes, narrow them down', ai('seasonfit', { se: m.se })); return true; }
    const n = el.closest('[data-se-no]');
    if (n) { const m = th.msgs.find(x => x.id === +n.dataset.seNo); th.asked[m.id] = 'no'; U.push(chat, U.me('No, show other seasons'), ai('seasons', { except: m.se })); return true; }
    return false;
  });
  R.follows.push((text, chat) => {
    const k = findSeason(text), max = (text.match(/(?:under|below|less than|<)\s*\$?\s*(\d+)/i) || [])[1];
    if (k) return open(k, max ? { max: +max } : {});
    if (!max) return null;
    if (A._trends.some(t => text.toLowerCase().includes(t[0].toLowerCase().replace(/s$/, '')))) return null; // names a trend: agent-trend handles it
    for (let i = chat.th.msgs.length - 1; i >= 0; i--) { const m = chat.th.msgs[i]; if (m.kw) return null; if (m.se) return open(m.se, { max: +max }); }
    return null;
  });
})();
