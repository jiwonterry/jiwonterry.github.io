/* AIBA · Header entry next to the search box (all prototype options)
   2026-12-18: moved from the front of the GNB to right next to the search box, keeping the old GNB lockup look (research for the spot: Macy's "Ask Macy's").
   The direction doc says "GNB 맨 앞 'AI Buying Agent BETA'"; this placement is a UX proposal on top of it.
   Always visible on every page, without touching the hero banner or ad areas.
   Click: 1 전면형 opens the full-screen agent (#aiba); 3 도우미형 opens the right-side panel (aiba/agent-d.js).
   2 필터형 has no header entry: the agent lives in the search, home module and product pages (Etsy).
   While the agent page is open the entry shows as active.
   Mark: AIBA.mark() from mark.js (line agent head, bouncy on hover). Wordmark: Geist (Google Fonts, falls back to Roboto).
   Shown to beta buyers only (AIBA.isBetaBuyer). */
(function () {
  const A = window.AIBA;
  if (A.isBetaBuyer === undefined) A.isBetaBuyer = true;
  const search = document.querySelector('header .search');
  if (!search) return;

  document.head.insertAdjacentHTML('beforeend',
    '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..600&display=swap">');

  // Same lockup as the old GNB link: line agent mark + Geist wordmark (black-to-teal gradient) + small BETA. No pill, no border.
  const css = `
header .search.aiba-hasentry{margin-right:22px}
a.aiba-gnb{flex:none;display:inline-flex;align-items:center;gap:7px;height:40px;margin:0 22px 0 0;padding:0 2px;color:var(--aiba-ink);line-height:1;text-decoration:none;cursor:pointer}
a.aiba-gnb:hover{text-decoration:none}
a.aiba-gnb:focus-visible{outline:2px solid var(--aiba);outline-offset:2px;border-radius:6px}
a.aiba-gnb svg{flex:none;display:block}
a.aiba-gnb .aiba-gnb-tx{white-space:nowrap;font:500 14px/1 Geist,Roboto,sans-serif;letter-spacing:-.1px;color:transparent;-webkit-background-clip:text;background-clip:text;
  background-image:linear-gradient(90deg,#111 0%,#111 20%,var(--aiba) 66%,var(--aiba-2) 100%);background-size:150% 100%;background-position:0 0;transition:background-position .45s ease}
a.aiba-gnb:hover .aiba-gnb-tx,a.aiba-gnb.aiba-on .aiba-gnb-tx{background-position:100% 0}
a.aiba-gnb .aiba-gnb-beta{align-self:flex-start;margin:11px 0 0 -4px;font:500 9px/1 Geist,Roboto,sans-serif;letter-spacing:.2px;color:var(--aiba)}
a.aiba-gnb[hidden]{display:none}
@media (max-width:600px){a.aiba-gnb{display:none!important}}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-gnb-entry">' + css + '</style>');

  const btn = document.createElement('a');
  btn.href = '#aiba';
  btn.className = 'aiba-gnb';
  btn.setAttribute('aria-label', 'AI Buying Agent (beta)');
  btn.innerHTML = A.mark(20) + '<span class="aiba-gnb-tx">AI Buying Agent</span><span class="aiba-gnb-beta">BETA</span>';
  search.insertAdjacentElement('afterend', btn);
  search.classList.add('aiba-hasentry');

  const variant = () => { try { return localStorage.getItem('aibaHomeVariant') || 'a'; } catch (e) { return 'a'; } };
  const isD = () => variant() === 'd';
  const show = () => !!A.isBetaBuyer && variant() !== 'c'; // 2 필터형: no header entry
  A.gnbPaint = () => { btn.hidden = !show(); search.classList.toggle('aiba-hasentry', show()); };
  btn.addEventListener('click', e => {
    e.preventDefault();
    if (isD() && A.dOpen) { A.dOpen(); return; }
    if (variant() === 'c' && A.cHome) { A.cHome(); return; } // 2 필터형: the home module is its start
    A.openAgent('', 'gnb');
  });
  A.gnbEntry = btn; // 시안 D sets aria-haspopup on it
  A.onRoute(r => {
    btn.classList.toggle('aiba-on', r === 'aiba');
    A.gnbPaint();
    if (r === 'aiba') btn.setAttribute('aria-current', 'page'); else btn.removeAttribute('aria-current');
  });
})();
