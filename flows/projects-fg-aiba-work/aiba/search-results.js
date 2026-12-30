/* AIBA · Search results entry (UX proposal, not yet agreed with PM)
   When a keyword search comes back empty or thin, offer the agent at the point the search already failed.
   - 0 results: the empty grid becomes a "No results" block with one AIBA card. The query goes to the agent as the first message.
   - 1–5 results: the matches show as usual, and one AIBA tile sits in the next grid slot ("Not finding it?").
   - 6+ results: base behavior, nothing added.
   Base search shows every item for any query, so this file matches the query against the sample product names
   to decide the state (prototype only). Shown to beta buyers only (AIBA.isBetaBuyer). */
(function () {
  const A = window.AIBA;
  if (A.isBetaBuyer === undefined) A.isBetaBuyer = true;

  const css = `
#v-catalog .aiba-sr0{grid-column:1/-1;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:48px;align-items:start;padding:8px 0 40px}
#v-catalog .aiba-sr0 h3{margin:0 0 10px;font:500 22px/1.3 Roboto,sans-serif;color:var(--ink)}
#v-catalog .aiba-sr0 h3 q{quotes:"\\201C" "\\201D"}
#v-catalog .aiba-sr0 .aiba-tips{margin:0;padding:0 0 0 18px;font-size:14px;line-height:1.9;color:var(--sub)}
#v-catalog .aiba-srcard{position:relative;padding:26px 28px 24px;border:1px solid #d7ebea;border-radius:16px;background:linear-gradient(160deg,#fff 0%,#f6fbfb 55%,#eef8f7 100%);box-shadow:0 10px 30px rgba(15,95,99,.08)}
#v-catalog .aiba-srhd{display:flex;align-items:center;gap:10px;font:500 13px/1 Geist,Roboto,sans-serif;color:var(--aiba-ink)}
#v-catalog .aiba-srhd .aiba-ic{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;background:var(--aiba-tint)}
#v-catalog .aiba-srhd sup{font:500 9px/1 Geist,Roboto,sans-serif;letter-spacing:.2px;color:var(--aiba);margin-left:2px}
#v-catalog .aiba-srcard p{margin:16px 0 14px;font:400 15px/1.5 Roboto,sans-serif;color:#333}
#v-catalog .aiba-srq{display:flex;align-items:center;gap:12px;width:100%;padding:12px 12px 12px 16px;border:1px solid #cfe5e4;border-radius:12px;background:#fff;cursor:pointer;text-align:left;font:inherit;transition:border-color .15s,box-shadow .15s}
#v-catalog .aiba-srq:hover,#v-catalog .aiba-srq:focus-visible{border-color:var(--aiba);box-shadow:0 0 0 3px rgba(28,154,160,.14);outline:none}
#v-catalog .aiba-srq q{flex:1;min-width:0;font:400 15px/1.4 Roboto,sans-serif;color:#111;quotes:"\\201C" "\\201D";overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#v-catalog .aiba-srq span{flex:none;display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;background:#111;color:#fff;font:500 13px/1 Geist,Roboto,sans-serif}
#v-catalog .aiba-srq:hover span{background:var(--aiba-ink)}
#v-catalog .aiba-srcard small{display:block;margin-top:10px;font-size:12px;color:#7a8a8b}
#v-catalog .aiba-srrel{margin-top:20px;padding-top:16px;border-top:1px solid #e3efee}
#v-catalog .aiba-srrel b{display:block;margin-bottom:10px;font:500 12px/1 Geist,Roboto,sans-serif;color:#6b7b7c}
#v-catalog .aiba-srrel div{display:flex;flex-wrap:wrap;gap:8px}
#v-catalog .aiba-srrel button{display:inline-flex;align-items:center;gap:8px;padding:5px 12px 5px 5px;border:1px solid #e1ecec;border-radius:999px;background:#fff;cursor:pointer;font:500 13px/1 Roboto,sans-serif;color:#222}
#v-catalog .aiba-srrel button:hover{border-color:var(--aiba)}
#v-catalog .aiba-srrel img{width:26px;height:26px;border-radius:50%;object-fit:cover;object-position:top}
#v-catalog .aiba-srrel em{font-style:normal;font-size:12px;color:var(--aiba-ink)}
#v-catalog .aiba-srtile{align-self:start;aspect-ratio:2/3;display:flex;flex-direction:column;justify-content:space-between;gap:16px;padding:22px 20px;border:1px solid #d7ebea;border-radius:14px;background:linear-gradient(170deg,#fff 0%,#f3faf9 100%);cursor:pointer;text-align:left;font:inherit;transition:border-color .15s,box-shadow .15s}
#v-catalog .aiba-srtile:hover,#v-catalog .aiba-srtile:focus-visible{border-color:var(--aiba);box-shadow:0 10px 26px rgba(15,95,99,.10);outline:none}
#v-catalog .aiba-srtile h4{margin:14px 0 8px;font:500 18px/1.3 Roboto,sans-serif;color:#111}
#v-catalog .aiba-srtile p{margin:0;font-size:13px;line-height:1.5;color:#5b6b6c}
#v-catalog .aiba-srtile p q{color:#111;quotes:"\\201C" "\\201D"}
#v-catalog .aiba-srtile > span{display:inline-flex;align-self:flex-start;align-items:center;gap:6px;padding:9px 14px;border-radius:999px;background:#111;color:#fff;font:500 13px/1 Geist,Roboto,sans-serif}
#v-catalog .aiba-srtile:hover > span{background:var(--aiba-ink)}
.aiba-srdemo{position:fixed;left:20px;bottom:20px;z-index:50;display:flex;align-items:center;gap:4px;padding:4px;border:1px dashed #999;border-radius:999px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.08);font:12px Geist,Roboto,sans-serif}
.aiba-srdemo[hidden]{display:none}
.aiba-srdemo span{padding:0 6px 0 8px;color:#888}
.aiba-srdemo button{border:0;border-radius:999px;padding:7px 12px;background:transparent;font:500 12px Geist,Roboto,sans-serif;color:#555;cursor:pointer}
.aiba-srdemo button:hover{background:#f2f2f2}
.aiba-srdemo button.on{background:#111;color:#fff}
@media (max-width:600px){.aiba-srdemo{left:auto}}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-search-results">' + css + '</style>');

  const DEMO = { zero: 'butter yellow linen shirts under $12', few: 'polka dot tops' }; // sample queries for the prototype panel
  const STOP = new Set(['a', 'an', 'the', 'for', 'my', 'with', 'and', 'in', 'of', 'to', 'that', 'on', 'under', 'below', 'less', 'than', 'ship', 'ships', 'now', 'store', 'what', 'show', 'me', 'some', 'style', 'styles']);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const stem = w => w.replace(/(es|s)$/, '');
  const arrow = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
  let last = ''; // the query the buyer typed, captured before the base search handler runs

  document.addEventListener('keydown', e => {
    if (e.key === 'Enter' && e.target && e.target.id === 'q') last = (e.target.value || '').trim();
  }, true);

  const all = () => Object.values(byId); // base products plus the AIBA sample styles registered in byId
  function matches(q) {
    const s = q.toLowerCase(), cap = (s.match(/(?:under|below|less than)\s*\$?\s*(\d+(?:\.\d+)?)/) || [])[1];
    const words = s.replace(/\$?\d+(\.\d+)?/g, ' ').split(/[^a-z]+/).filter(w => w.length > 1 && !STOP.has(w)).map(stem);
    if (!words.length) return null;
    return all().filter(p => {
      const n = p.name.toLowerCase();
      return words.every(w => n.includes(w)) && (!cap || p.price < +cap);
    });
  }
  // Trends that share a word with the query come first, then the top of the list (3 in all)
  function related(q) {
    const w = q.toLowerCase().split(/[^a-z]+/).filter(x => x.length > 2).map(stem);
    const T = A._trends || [];
    const hit = T.filter(t => w.some(x => t[0].toLowerCase().includes(x)));
    return hit.concat(T.filter(t => !hit.includes(t))).slice(0, 3);
  }
  const left = () => (A._questionsLeft ? A._questionsLeft() : 20);

  function zero(q) {
    const rel = related(q);
    return '<div class="aiba-sr0"><div><h3>No results for <q>' + esc(q) + '</q></h3>' +
      '<ul class="aiba-tips"><li>Check the spelling</li><li>Try fewer or more general words</li><li>Search by style number or vendor name</li></ul></div>' +
      '<div class="aiba-srcard" role="region" aria-label="AI Buying Agent">' +
      '<div class="aiba-srhd"><span class="aiba-ic">' + A.mark(20) + '</span>AI Buying Agent<sup>BETA</sup></div>' +
      '<p>Keyword search works best with a few words. Ask the agent in your own words, and it will look across styles, prices and vendors for you.</p>' +
      '<button type="button" class="aiba-srq" data-aiba-ask><q>' + esc(q) + '</q><span>Ask the agent ' + arrow + '</span></button>' +
      '<small>' + left() + ' of 20 questions left today</small>' +
      (rel.length ? '<div class="aiba-srrel"><b>Trending in wholesale this week</b><div>' + rel.map(t =>
        '<button type="button" data-aiba-trend="' + esc(t[0]) + '"><img src="' + A._img(t) + '" alt="">' + esc(t[0]) + '<em>▲' + t[1] + '%</em></button>').join('') + '</div></div>' : '') +
      '</div></div>';
  }
  function tile(q) {
    return '<button type="button" class="aiba-srtile" data-aiba-ask><div><div class="aiba-srhd"><span class="aiba-ic">' + A.mark(20) + '</span>AI Buying Agent<sup>BETA</sup></div>' +
      '<h4>Not finding it?</h4><p>Ask about <q>' + esc(q) + '</q> and the agent will look for similar styles from more vendors.</p></div>' +
      '<span>Ask the agent ' + arrow + '</span></button>';
  }

  A.after('renderCatalog', () => {
    const q = last;
    const isSearch = q && st.cat === q && !st.parent && !st.filters.size;
    if (!isSearch || !A.isBetaBuyer) return;
    const m = matches(q);
    if (!m || m.length > 5) return;
    $('#plpN').textContent = m.length + (m.length === 1 ? ' item' : ' items');
    $('#plpG').innerHTML = m.length ? m.map(p => card(p, 1, 9)).join('') + tile(q) : zero(q);
  });

  document.addEventListener('click', e => {
    const a = e.target.closest('#v-catalog [data-aiba-ask]');
    if (a) { e.preventDefault(); A.openAgent(last, 'search'); return; }
    const t = e.target.closest('#v-catalog [data-aiba-trend]');
    if (t) { e.preventDefault(); A.openTrend(t.dataset.aibaTrend); return; }
    const d = e.target.closest('.aiba-srdemo [data-q]');
    if (d) {
      const q = DEMO[d.dataset.q], inp = document.getElementById('q');
      inp.value = q; last = q; goCat(q);
    }
  });

  // Prototype panel on the results page: jump to the two states without typing
  const demo = document.createElement('div');
  demo.className = 'aiba-srdemo'; demo.hidden = true;
  demo.setAttribute('role', 'group'); demo.setAttribute('aria-label', 'Prototype design option · search results');
  document.body.appendChild(demo);
  function paint() {
    const on = (location.hash || '').slice(1) === 'catalog' && A.isBetaBuyer;
    demo.hidden = !on;
    if (!on) return;
    const cur = last === DEMO.zero ? 'zero' : last === DEMO.few ? 'few' : '';
    demo.innerHTML = '<span>Search result options</span>' + [['zero', '0 results'], ['few', 'Few (1–5)']].map(b =>
      '<button type="button" data-q="' + b[0] + '" class="' + (cur === b[0] ? 'on' : '') + '" aria-pressed="' + (cur === b[0]) + '">' + b[1] + '</button>').join('');
  }
  A.onRoute(paint);
  A.after('renderCatalog', paint);
})();
