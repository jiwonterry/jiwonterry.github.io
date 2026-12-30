/* AIBA · Mobile layer (≤600px). Same screens and flows as desktop, laid out for a phone.
   - PRD: on mobile the agent always opens full screen. The site header hides on #aiba and an agent bar takes its place
     (‹ back to the page you came from · AI Buying Agent BETA · History · New chat). History opens as a left drawer.
   - Chips and tiles scroll sideways, Top 10 rows drop the bar, answer cards stack, the follow-up box sits at the bottom.
   - Prototype panels (시안 switches) fold into one "시안" button so they don't cover the screen.
   Loaded last so its rules come after every AIBA feature file. Desktop is unchanged. */
(function () {
  const A = window.AIBA;
  const mq = window.matchMedia('(max-width:600px)');
  const css = `
.m-abar,.m-dockbtn,.m-aistrip,.m-fab,.m-esw,.m-hd .m-aiic{display:none}
@media (max-width:600px){
/* full-screen agent */
body.m-aiba .promo,body.m-aiba header{display:none}
body.m-aiba .m-abar{position:sticky;top:0;z-index:35;display:flex;align-items:center;gap:2px;height:52px;padding:0 6px;background:rgba(252,251,248,.94);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border-bottom:1px solid #eeebe5}
.m-abar button{display:grid;place-items:center;width:40px;height:40px;border-radius:10px;color:#262626}
.m-abar button:active{background:#efece6}
.m-abar .m-t{flex:1;display:flex;align-items:center;justify-content:center;gap:7px;font:500 15px Geist,Roboto,sans-serif;letter-spacing:-.2px;color:var(--aiba-ink)}
.m-abar .m-t sup{font:500 9px Geist,Roboto,sans-serif;color:var(--aiba);margin-left:-3px;align-self:flex-start;margin-top:14px}
.aiba-home{grid-template-columns:1fr;min-height:calc(100vh - 52px)}
.aiba-home aside{position:fixed;top:0;bottom:0;left:0;z-index:70;width:82vw;max-width:320px;padding:18px 14px;border-right:1px solid #eeebe5;box-shadow:12px 0 40px rgba(0,0,0,.14);transform:translateX(-102%);transition:transform .25s cubic-bezier(.2,.8,.2,1)}
body.m-hist .aiba-home aside{transform:none}
.m-scrim{display:none}
body.m-hist .m-scrim{display:block;position:fixed;inset:0;z-index:65;background:rgba(0,0,0,.32)}
.aiba-home .aiba-main{padding:22px 16px 96px;gap:14px}
.aiba-home h1,.aiba-home.aiba-vb .aiba-b2l h1,.aiba-home .aiba-b2l h1{font-size:30px;line-height:1.12;letter-spacing:-.8px}
.aiba-home .aiba-sub{font-size:14px;margin:-4px 0 4px}
.aiba-home .aiba-box{border-radius:16px;padding:14px 12px 10px 16px}
.aiba-home .aiba-box textarea{font-size:16px}
.aiba-home.aiba-vb .aiba-b2l .aiba-box textarea{min-height:72px}
.aiba-home .aiba-chips{flex-wrap:nowrap;justify-content:flex-start;overflow-x:auto;width:calc(100% + 32px);margin-left:-16px;margin-right:-16px;padding:2px 16px 4px;scrollbar-width:none}
.aiba-home .aiba-chips::-webkit-scrollbar{display:none}
.aiba-home .aiba-chip{flex:none}
.aiba-home .aiba-chip .aiba-tip{display:none}
.aiba-home.aiba-va .aiba-hero{width:48px;height:48px;border-radius:15px}
/* Top 10 (A and B): rank · image · keyword · % — the bar drops */
.aiba-home .aiba-cardhd,.aiba-home .aiba-card .aiba-cardhd{padding:16px 14px 8px}
.aiba-home.aiba-va .aiba-tlist{padding:2px 4px 8px}
.aiba-home.aiba-va .aiba-trow{grid-template-columns:20px 32px minmax(0,1fr) 48px;gap:10px;padding:8px 10px}
.aiba-home.aiba-va .aiba-trow .aiba-bar{display:none}
.aiba-home.aiba-vb .aiba-b2{gap:20px}
.aiba-home.aiba-vb .aiba-btiles{grid-template-columns:1fr 1fr;gap:8px}
.aiba-home.aiba-vb .aiba-btile{padding:12px;font-size:13px}
.aiba-home.aiba-vb .aiba-bt10h{padding:16px 14px 8px}
.aiba-home.aiba-vb .aiba-bt10 ol{padding:0 4px 6px}
.aiba-home.aiba-vb .aiba-brow{grid-template-columns:20px 34px minmax(0,1fr) 48px;gap:10px;padding:7px 10px}
.aiba-home.aiba-vb .aiba-bcell{display:none}
/* PRD start screens */
.aiba-home .aiba-op,.aiba-home .aiba-b2r .aiba-op{padding:18px 16px}
.aiba-home .aiba-op-pick,.aiba-home .aiba-op-cols{grid-template-columns:1fr!important}
.aiba-home .aiba-op-ims{grid-template-columns:repeat(4,1fr)!important;max-width:none!important}
/* conversation */
.aiba-home .aiba-thread{gap:14px}
.aiba-home .aiba-msg{gap:8px}
.aiba-home .aiba-msg>.aiba-ic{width:28px;height:28px;border-radius:9px}
.aiba-home .aiba-follow{position:fixed;left:0;right:0;bottom:0;margin:0;padding:14px 12px calc(10px + env(safe-area-inset-bottom));background:linear-gradient(180deg,rgba(252,251,248,0),#fcfbf8 30%)}
.aiba-home .aiba-follow form{padding:6px 6px 6px 16px;margin-right:0!important;width:auto!important}
.aiba-home .aiba-follow input{font-size:16px}
.aiba-home .aiba-follow .aiba-left{margin:6px 0 0 16px}
/* the thread's own top bar (Back · brand) is replaced by the agent bar */
.aiba-home .aiba-chatbar{display:none}
/* answer cards */
.aiba-home .aiba-by{display:none}
.aiba-home .aiba-grid,.aiba-home .aiba-tcd{grid-template-columns:repeat(2,minmax(0,1fr))!important;gap:22px 10px}
.aiba-home .aiba-bgroups{grid-template-columns:repeat(2,minmax(0,1fr))}
.aiba-home .aiba-seas,.aiba-home .aiba-cov,.aiba-home .aiba-sm{grid-template-columns:1fr}
.aiba-home .aiba-ix{grid-template-columns:48px minmax(0,1fr) auto;gap:12px;padding:14px 4px}
.aiba-home .aiba-breo{flex-wrap:wrap}.aiba-home .aiba-breo aside{flex-basis:100%;text-align:left;padding-left:70px}
.aiba-home .aiba-ptable{overflow-x:auto}.aiba-home .aiba-ptable table{min-width:0}.aiba-home .aiba-ptable td:first-child{width:auto}.aiba-home .aiba-ptable th,.aiba-home .aiba-ptable td{padding-left:10px;padding-right:10px}
.aiba-home .aiba-ptable th:nth-child(3),.aiba-home .aiba-ptable td:nth-child(3),.aiba-home .aiba-ptable th:nth-child(4),.aiba-home .aiba-ptable td:nth-child(4){display:none}
.aiba-home .aiba-tch-h,.aiba-home .aiba-tch-r{grid-template-columns:24px minmax(0,1fr) minmax(96px,.9fr);gap:10px;padding:0 12px}
.aiba-home .aiba-tch-h>*:nth-child(n+4),.aiba-home .aiba-tch-r>*:nth-child(n+4){display:none}
.aiba-home .aiba-kws{grid-template-columns:1fr} /* Trending Now keywords: one column, so names don't cut to "Mi…" */
/* back bar on PDP: it replaces the round back button of the mobile PDP */
.aiba-ret{padding:8px 16px;font-size:13px}
body:has(.aiba-ret:not([hidden])) .m-pback{display:none!important}
/* home ranking, search */
.aiba-mt-g{grid-template-columns:none!important;grid-auto-flow:column;grid-auto-columns:40%;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none;margin-right:-16px;padding-right:16px}
.aiba-mt-g::-webkit-scrollbar{display:none}
.aiba-mt-c{scroll-snap-align:start}
.aiba-mt-h{flex-wrap:wrap;gap:6px}.aiba-mt-h h2{font-size:20px!important}
.aiba-mt-s{display:block!important;font-size:11px!important;line-height:1.7}.aiba-mt-s b{vertical-align:middle}.aiba-mt-s i{display:inline-block;vertical-align:middle;margin:0 6px} /* one sentence that wraps, not loose pieces */
.aiba-mt-c small{display:block;font-size:12px}.aiba-mt-c small span{display:block;font-size:13px} /* ▲% on its own line, the label under it */
.sdrop .aiba-ask{margin:0 0 12px}
#v-catalog .aiba-sr0{grid-template-columns:1fr;gap:20px;padding:4px 16px 24px} /* the mobile grid runs edge to edge; this block keeps the page margin */
#v-catalog .aiba-sr0 h3{font-size:18px}
#v-catalog .aiba-srcard{padding:20px 16px 18px}
#v-catalog .aiba-srq{flex-wrap:wrap}
#v-catalog .aiba-srq q{flex-basis:100%;white-space:normal}
#v-catalog .aiba-srq span{margin-left:auto}
#v-catalog .aiba-srtile .aiba-srhd{gap:6px;font-size:11px;white-space:nowrap}#v-catalog .aiba-srtile .aiba-srhd .aiba-ic{width:26px;height:26px;border-radius:8px}
#v-catalog .aiba-srtile{padding:14px 12px}#v-catalog .aiba-srtile h4{font-size:15px;margin:10px 0 6px}#v-catalog .aiba-srtile p{font-size:12px}
/* entry points on mobile (no GNB on the mobile site): A header button · B home strip · C floating button.
   The search screen row (search-entry.js), the home ranking and the search-result card stay on in every option. */
.m-hd .m-aiic{display:flex;align-items:center;gap:4px;flex:none;height:33px;padding:0 10px 0 7px;border-radius:999px;background:var(--aiba-tint);color:var(--aiba-ink);font:600 12px Geist,Roboto,sans-serif;letter-spacing:-.1px}
.m-hd .m-aiic svg{display:block}
.m-aistrip{display:flex;align-items:center;gap:12px;margin:4px 16px 12px;padding:12px;border:1px solid #d7ebea;border-radius:12px;background:linear-gradient(120deg,#fff 0%,#f2faf9 100%);cursor:pointer}
.m-aistrip .m-ai-ic{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;background:var(--aiba-tint);color:var(--aiba-ink)}
.m-aistrip b{display:flex;align-items:baseline;gap:4px;font:600 14px/1.3 Geist,Roboto,sans-serif;color:#111}
.m-aistrip b sup{font:500 9px Geist,Roboto,sans-serif;color:var(--aiba)}
.m-aistrip small{display:block;margin-top:2px;font-size:12px;line-height:1.35;color:#5b6b6c}
.m-aistrip em{flex:none;margin-left:auto;font-style:normal;font-size:20px;color:var(--aiba)}
.m-fab{display:flex;position:fixed;right:16px;bottom:calc(79px + env(safe-area-inset-bottom));z-index:45;align-items:center;gap:8px;height:48px;padding:0 16px 0 12px;border-radius:999px;background:#111;color:#fff;box-shadow:0 8px 24px rgba(0,0,0,.22);font:600 14px Geist,Roboto,sans-serif;letter-spacing:-.1px}
.m-fab .aiba-mark,.m-fab svg{color:#fff}
.m-fab[hidden],.m-aistrip[hidden]{display:none}
/* prototype panels fold into one button */
.m-dockbtn{display:flex;position:fixed;left:10px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:55;align-items:center;gap:6px;height:32px;padding:0 12px;border:1px dashed #999;border-radius:999px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.1);font:500 12px Geist,Roboto,sans-serif;color:#555}
.m-dockbtn[hidden]{display:none}
body.m-aiba .m-dockbtn{bottom:calc(104px + env(safe-area-inset-bottom))}
body.m-aiba.m-dock .aiba-vswitch{bottom:calc(144px + env(safe-area-inset-bottom))}
body:not(.m-dock) .aiba-vswitch,body:not(.m-dock) .aiba-srdemo,body:not(.m-dock) .m-esw{display:none!important}
.m-esw{position:fixed;z-index:56;display:flex;font:12px Geist,Roboto,sans-serif}
.m-esw[hidden]{display:none!important}
.m-esw .aiba-vrow span{padding:0 6px 0 8px;color:#888}
.m-esw button{border:0;border-radius:999px;padding:6px 10px;background:transparent;font:500 12px Geist,Roboto,sans-serif;color:#555}
.m-esw button.on{background:#111;color:#fff}
body.m-dock .aiba-vswitch,body.m-dock .aiba-srdemo,body.m-dock .m-esw{right:10px;bottom:calc(124px + env(safe-area-inset-bottom));max-width:calc(100vw - 20px);flex-wrap:wrap}
.aiba-vrow{flex-wrap:wrap;justify-content:flex-end;border-radius:18px}
.aiba-vswitch button,.aiba-srdemo button{padding:6px 10px}
}`;
  document.body.insertAdjacentHTML('beforeend', '<style id="aiba-mobile">' + css + '</style>');

  const ic = p => '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const bar = document.createElement('div');
  bar.className = 'm-abar';
  bar.innerHTML = '<button type="button" data-m="back" aria-label="Back">' + ic('<path d="m15 5-7 7 7 7"/>') + '</button>' +
    '<button type="button" data-m="hist" aria-label="History">' + ic('<path d="M4 7h16M4 12h10M4 17h7"/>') + '</button>' +
    '<span class="m-t">' + (A.mark ? A.mark(20) : '') + 'AI Buying Agent<sup>BETA</sup></span>' +
    '<button type="button" data-m="new" aria-label="New chat">' + ic('<path d="M12 20h9"/><path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"/>') + '</button>' +
    '<span style="width:40px"></span>';
  document.body.insertBefore(bar, document.querySelector('main.view'));
  const scrim = document.createElement('div'); scrim.className = 'm-scrim'; document.body.appendChild(scrim);
  const dockBtn = document.createElement('button');
  dockBtn.type = 'button'; dockBtn.className = 'm-dockbtn'; dockBtn.hidden = true; dockBtn.textContent = 'Options ▴';
  document.body.appendChild(dockBtn);

  // Entry point options (prototype panel "Mobile entry point")
  const ENTRY = [['a', 'A Header button'], ['b', 'B Home strip banner'], ['c', 'C Floating button']];
  let entry = localStorage.getItem('aibaMEntry'); if (!ENTRY.some(e => e[0] === entry)) entry = 'a';
  const beta = () => A.isBetaBuyer !== false;
  // 2 필터형 has no agent entry (header button, home strip, floating button): it enters from the home module and the category strip (aiba/agent-c.js)
  const isC = () => { try { return localStorage.getItem('aibaHomeVariant') === 'c'; } catch (e) { return false; } };
  // 3 도우미형 has no full-screen start: the entry opens its panel (aiba/agent-d.js, full width on mobile). 1 전면형 opens the agent page.
  const isD = () => { try { return localStorage.getItem('aibaHomeVariant') === 'd'; } catch (e) { return false; } };
  const open = () => { if (isD() && A.dOpen) A.dOpen(); else A.openAgent('', 'home'); };
  const mark = s => A.mark ? A.mark(s) : '';
  A.mHeadExtra = r => entry === 'a' && beta() && !isC() && ['home', 'm-shop', 'new-in', 'catalog', 'category', 'bag'].includes(r)
    ? '<a class="m-aiic" data-m-ai aria-label="AI Buying Agent">' + mark(18) + 'AI</a>' : '';
  const strip = document.createElement('div');
  strip.className = 'm-aistrip'; strip.setAttribute('role', 'button'); strip.tabIndex = 0; strip.setAttribute('data-m-ai', '');
  strip.innerHTML = '<span class="m-ai-ic">' + mark(24) + '</span><span><b>AI Buying Agent<sup>BETA</sup></b><small>Trending styles, seasonal picks and a buying plan for your store</small></span><em aria-hidden="true">›</em>';
  const home = document.getElementById('v-home'); home.insertBefore(strip, home.firstChild);
  const fab = document.createElement('button');
  fab.type = 'button'; fab.className = 'm-fab'; fab.setAttribute('data-m-ai', ''); fab.innerHTML = mark(22) + 'Ask AI'; fab.setAttribute('aria-label', 'Ask AI Buying Agent');
  document.body.appendChild(fab);
  const esw = document.createElement('div'); esw.className = 'm-esw'; document.body.appendChild(esw);
  document.addEventListener('click', e => {
    if (e.target.closest('[data-m-ai]')) { e.preventDefault(); open(); return; }
    const b = e.target.closest('.m-esw [data-e]');
    if (b) { entry = b.dataset.e; localStorage.setItem('aibaMEntry', entry); paintEntry((location.hash || '#home').slice(1)); if (A.mRepaint) A.mRepaint(); }
  });
  strip.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  function paintEntry(r) {
    strip.hidden = !(entry === 'b' && beta() && !isC());
    fab.hidden = !(entry === 'c' && beta() && !isC() && ['home', 'm-shop', 'new-in', 'catalog', 'category'].includes(r));
    esw.hidden = r !== 'home' || isC();
    esw.style.bottom = 'calc(124px + env(safe-area-inset-bottom))';
    esw.innerHTML = '<div class="aiba-vrow" role="group" aria-label="Prototype design option · mobile entry point"><span>Mobile entry point</span>' +
      ENTRY.map(x => '<button type="button" data-e="' + x[0] + '" class="' + (entry === x[0] ? 'on' : '') + '" aria-pressed="' + (entry === x[0]) + '">' + x[1] + '</button>').join('') + '</div>';
  }

  let prev = 'home';
  const cls = (c, on) => document.body.classList.toggle(c, on);
  function route(r) {
    const onAiba = r === 'aiba';
    cls('m-aiba', onAiba); cls('m-hist', false);
    dockBtn.hidden = !(onAiba || r === 'catalog' || r === 'home');
    paintEntry(r);
    if (!onAiba) prev = r;
  }
  A.onRoute(route);
  (A._variantHooks = A._variantHooks || []).push(() => { paintEntry((location.hash || '#home').slice(1)); if (A.mRepaint) A.mRepaint(); });
  if (A.mRepaint) A.mRepaint(); // the base header was drawn before this file added its button

  bar.addEventListener('click', e => {
    const b = e.target.closest('[data-m]'); if (!b) return;
    const m = b.dataset.m;
    if (m === 'hist') cls('m-hist', !document.body.classList.contains('m-hist'));
    if (m === 'new') { const n = document.querySelector('#v-aiba [data-act="new"]'); if (n) n.click(); window.scrollTo(0, 0); }
    if (m === 'back') {
      const inner = document.querySelector('#v-aiba [data-act="back"]');
      if (inner) inner.click(); else location.hash = prev === 'aiba' ? 'home' : prev; // in a thread: the thread's own Back
    }
  });
  scrim.addEventListener('click', () => cls('m-hist', false));
  // Picking a history item closes the drawer
  document.addEventListener('click', e => { if (e.target.closest('.aiba-home aside [data-hist], .aiba-home aside [data-act="new"]')) cls('m-hist', false); });
  dockBtn.addEventListener('click', () => {
    const open = !document.body.classList.contains('m-dock');
    cls('m-dock', open); dockBtn.textContent = open ? 'Options ▾' : 'Options ▴';
  });
  mq.addEventListener && mq.addEventListener('change', () => route((location.hash || '#home').slice(1)));
})();
