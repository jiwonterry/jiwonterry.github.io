/* AIBA · Search entry (UX proposal, not yet agreed with PM)
   Adds one "Ask AI Buying Agent" row at the top of the existing search dropdown (#sdrop).
   - Focus the search box: the row invites the buyer to ask the agent.
   - Type: the row repeats the query. A question-like query (3+ words, "under $20", "what…?")
     gets the highlighted version, since that is what the keyword search handles worst.
   - Click the row (or Tab to it and press Enter): opens the agent with the query as the first message.
   Enter in the search box itself still runs the normal keyword search (base behavior unchanged).
   Shown in option 1 only, to beta buyers (AIBA.isBetaBuyer). The AI Mode toggle that sat in the search box was removed on 2026-12-18. */
(function () {
  const A = window.AIBA;
  if (A.isBetaBuyer === undefined) A.isBetaBuyer = true;

  if (!document.querySelector('link[href*="family=Geist"]'))
    document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..600&display=swap">');

  // Same lockup as the GNB entry: line agent mark (ink + teal spark), Geist, black-to-teal gradient name.
  const css = `
.sdrop .aiba-ask{display:flex;align-items:center;gap:12px;margin:-2px -2px 12px;padding:10px 12px 10px 10px;border:1px solid #e1eeed;border-radius:8px;
  background:#fafdfd;cursor:pointer;color:var(--ink);text-decoration:none;transition:border-color .15s,background-color .15s,box-shadow .15s}
.sdrop .aiba-ask:hover,.sdrop .aiba-ask:focus-visible{border-color:#9fd3d1;background:#f3faf9;box-shadow:0 2px 10px rgba(28,154,160,.10);outline:none}
.sdrop .aiba-ask .aiba-ic{flex:none;width:36px;height:36px;border-radius:10px;display:grid;place-items:center;background:var(--aiba-tint);color:var(--aiba-ink)}
.sdrop .aiba-ask .aiba-ic svg{display:block}
.sdrop .aiba-ask .aiba-tx{flex:1;min-width:0}
.sdrop .aiba-ask b{display:flex;align-items:baseline;gap:6px;font:500 14px/1.3 Geist,Roboto,sans-serif;letter-spacing:-.1px}
.sdrop .aiba-ask .aiba-name{flex:none;color:transparent;-webkit-background-clip:text;background-clip:text;
  background-image:linear-gradient(90deg,#111 0%,#111 20%,var(--aiba) 66%,var(--aiba-2) 100%);background-size:150% 100%;transition:background-position .45s ease}
.sdrop .aiba-ask:hover .aiba-name,.sdrop .aiba-ask.aiba-hot .aiba-name{background-position:100% 0}
.sdrop .aiba-ask b q{font-weight:450;color:#111;quotes:"\\201C" "\\201D";overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sdrop .aiba-ask .aiba-beta{flex:none;align-self:flex-start;margin:-3px 0 0 -3px;font:500 9px/1 Geist,Roboto,sans-serif;letter-spacing:.2px;color:var(--aiba)}
.sdrop .aiba-ask small{display:block;margin-top:2px;font-size:12px;color:#6b7b7c;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.sdrop .aiba-ask .aiba-go{flex:none;color:var(--aiba);white-space:nowrap}
.sdrop .aiba-ask:not(.aiba-hot) .aiba-go{font-size:22px;line-height:1;padding-right:2px;transition:transform .15s}
.sdrop .aiba-ask:not(.aiba-hot):hover .aiba-go{transform:translateX(2px)}
.sdrop .aiba-ask.aiba-hot{border-color:#9fd3d1;background:#f3faf9}
.sdrop .aiba-ask.aiba-hot .aiba-go{font:500 12px/1 Geist,Roboto,sans-serif;color:#fff;background:#111;border-radius:6px;padding:8px 12px;transition:background-color .15s}
.sdrop .aiba-ask.aiba-hot:hover .aiba-go{background:var(--aiba-ink)}
.sdrop .aiba-ask[hidden]{display:none}
`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-search-entry">' + css + '</style>');

  const mark = size => A.mark ? A.mark(size) : '';
  const drop = document.getElementById('sdrop');
  const q = document.getElementById('q');
  if (!drop || !q) return;

  const row = document.createElement('a');
  row.className = 'aiba-ask';
  row.tabIndex = 0;
  row.setAttribute('role', 'button');
  drop.insertBefore(row, drop.firstChild);

  const esc = s => s.replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  // Question-like = what a keyword search handles worst: 3+ words, a price, or question words.
  const isQuestion = v => v.split(/\s+/).length >= 3 || /\?|\$|\bunder\b|\bbelow\b|\bbest\b|\bwhat\b|\bwhich\b|\bhow\b|\bfor (my|a|spring|summer|fall|winter)\b/i.test(v);

  // Prototype option 1 전면형 (Alibaba) only: options 2 · 3 have their own entries (aiba/agent-c.js, aiba/agent-d.js)
  const p1 = () => { try { return /^[ab]$/.test(localStorage.getItem('aibaHomeVariant') || 'a'); } catch (e) { return true; } };

  // 2026-12-18: the AI Mode toggle in the search box was removed (decided in review); the dropdown row stays.
  try { localStorage.removeItem('aibaAiMode'); } catch (e) { /* storage blocked */ } // old toggle state
  A.onRoute(() => paint());
  (A._variantHooks = A._variantHooks || []).push(() => paint());

  function paint() {
    row.hidden = !A.isBetaBuyer || !p1();
    if (row.hidden) return;
    const v = q.value.trim();
    const hot = !!v && isQuestion(v);
    row.classList.toggle('aiba-hot', hot);
    row.innerHTML = '<span class="aiba-ic">' + mark(22) + '</span><span class="aiba-tx">' +
      (v ? '<b><span class="aiba-name">Ask AI Buying Agent</span><q>' + esc(v) + '</q></b>'
         : '<b><span class="aiba-name">Ask AI Buying Agent</span><span class="aiba-beta">BETA</span></b>') +
      '<small>' + (hot ? 'Get an answer with trend data and products you can order'
                 : v ? 'Get trend picks and buying ideas for this'
                 : 'Trend picks, seasonal ideas and buying plans for your store') + '</small></span>' +
      '<span class="aiba-go">' + (hot ? 'Ask AI' : '&rsaquo;') + '</span>';
  }

  function open() {
    const v = q.value.trim();
    drop.classList.remove('on');
    q.blur();
    A.openAgent(v, 'search');
  }

  q.addEventListener('focus', paint);
  q.addEventListener('input', paint);
  row.addEventListener('click', e => { e.preventDefault(); open(); });
  row.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  paint();
})();
