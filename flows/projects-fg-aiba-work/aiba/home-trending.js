/* AIBA · Main page trending ranking (direction doc "메인 하단 트렌딩 랭킹": below the existing home sections; a keyword
   opens the agent on that trend). Beta entry point next to the GNB button; hidden for buyers outside the beta.
   Different from the search box's TRENDING NOW (keyword chips): this ranks by wholesale order growth over 4 weeks,
   shows the numbers behind each keyword and lands in the agent, not in search results.
   Same Top 10 as the Agent home (AIBA._trends from aiba/agent-home.js). Numbers are sample data. */
(function () {
  const A = window.AIBA;
  if (!A || !A._trends) return;
  const BETA = true; // the signed-in buyer is in the beta (prototype); false hides this section like the GNB button

  const css = `
.aiba-mt{padding:8px 0 64px}
.aiba-mt-h{display:flex;align-items:flex-end;justify-content:space-between;gap:16px;margin-bottom:6px}
.aiba-mt-h h2{margin:0;font-size:24px;line-height:32px}
.aiba-mt-h a{display:flex;align-items:center;gap:8px;font-size:16px;color:var(--sub);cursor:pointer;white-space:nowrap}
.aiba-mt-h a::after{content:"›";width:14px;height:14px;border-radius:50%;background:#ddd;color:#555;font-size:12px;line-height:13px;text-align:center}
.aiba-mt-s{display:flex;align-items:center;gap:8px;margin:0 0 18px;font-size:13px;color:var(--sub)}
.aiba-mt-s b{display:inline-flex;align-items:center;gap:5px;font-weight:500;color:var(--aiba-ink)}
.aiba-mt-s em{font-style:normal;font-size:9px;font-weight:600;letter-spacing:.5px;color:var(--aiba-ink);background:#e6f4f3;border-radius:3px;padding:1px 5px}
.aiba-mt-s i{width:3px;height:3px;border-radius:50%;background:#c4c4c4}
.aiba-mt-g{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:22px 14px}
.aiba-mt-c{position:relative;display:flex;flex-direction:column;gap:2px;padding:0;border:0;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer}
.aiba-mt-im{position:relative;display:block;aspect-ratio:4/5;margin-bottom:8px;overflow:hidden;background:#f3f3f3}
.aiba-mt-im img{width:100%;height:100%;object-fit:cover;object-position:top;transition:transform .4s}
.aiba-mt-c:hover .aiba-mt-im img{transform:scale(1.04)}
.aiba-mt-rk{position:absolute;left:0;bottom:0;min-width:44px;padding:6px 10px 4px;background:#fff;font:400 26px/1 "Libre Caslon Text",Georgia,serif;color:#111}
.aiba-mt-c strong{font-size:15px;font-weight:500;color:#111}
.aiba-mt-c small{display:flex;align-items:center;gap:6px;font-size:13px;color:var(--sub)}
.aiba-mt-c small span{font-weight:500;color:var(--aiba-ink)}.aiba-mt-c small span.dn{color:#8a8a8a}
.aiba-mt-c:hover strong{text-decoration:underline;text-underline-offset:3px}
.aiba-mt-f{margin-top:18px;font-size:12px;color:#9a9a9a}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-home-trending">' + css + '</style>');

  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const pct = k => (k[1] < 0 ? '▼' : '▲') + Math.abs(k[1]) + '%';
  function html() {
    return '<div class="wrap"><div class="aiba-mt-h"><h2 class="serif">Trending in Wholesale This Week</h2><a data-mt-open>Ask AI Buying Agent</a></div>' +
      '<p class="aiba-mt-s"><b>' + (A.mark ? A.mark(14) : '') + 'AI Buying Agent <em>BETA</em></b><i></i>Ranked by growth in wholesale orders, last 4 weeks vs. previous 4 weeks<i></i>Updated daily</p>' +
      '<div class="aiba-mt-g">' + A._trends.map((k, i) => '<button class="aiba-mt-c" type="button" data-mt-kw="' + esc(k[0]) + '" aria-label="' + esc('#' + (i + 1) + ' ' + k[0] + ', orders ' + pct(k)) + '">' +
        '<span class="aiba-mt-im"><img src="' + A._img(k) + '" alt="" loading="lazy"><span class="aiba-mt-rk">' + (i + 1) + '</span></span>' +
        '<strong>' + esc(k[0]) + '</strong><small><span class="' + (k[1] < 0 ? 'dn' : '') + '">' + pct(k) + '</span>orders vs. prev. 4 wks</small></button>').join('') + '</div>' +
      '<p class="aiba-mt-f">Pick a keyword to see the styles leading it in AI Buying Agent · Sample data</p></div>';
  }
  function mount() {
    const home = document.getElementById('v-home');
    if (!home || !BETA) return;
    let sec = document.getElementById('aiba-mt');
    if (!sec) { sec = document.createElement('section'); sec.id = 'aiba-mt'; sec.className = 'aiba-mt'; sec.setAttribute('aria-label', 'Trending in wholesale this week'); home.appendChild(sec); }
    sec.innerHTML = html();
  }
  A.onRoute(r => { if (r === 'home') mount(); });
  document.addEventListener('click', e => {
    const k = e.target.closest && e.target.closest('[data-mt-kw]');
    if (k) { A.openTrend(k.dataset.mtKw); return; }
    if (e.target.closest && e.target.closest('[data-mt-open]')) A.openAgent('', 'main');
  });
})();
