/* Mobile base (≤600px) — follows the live mobile web (mobile.fashiongo.net, logged in, captured 2026-12-18).
   The app and mobile web look almost the same. The desktop base (오리지날_FG) is untouched: every rule sits inside
   the media query and the added parts (mobile header, tab bar, footer, Shop and Account tabs) are hidden above 600px.
   - Header: search pill · camera · favorites · chat on Home and Shop; "‹ Title" plus icons on list pages;
     none on PDP (back button over the photos) and Account.
   - Bottom tab bar: Home · New In · Shop · Bag · Account.
   - Search opens full screen (the base search dropdown: style-number toggle, recent searches, trending now).
   - Home keeps the base sections in mobile form: vendor hero (photo + 3 styles + name), banner, product rows that scroll
     sideways, vendor cards, round category tiles.
   - New In, catalog and category landing, PDP (photos that swipe, sticky Add to Bag), bag and account follow the live layout.
   Values are the base's sample data. Images: base images plus the Shop tab category thumbnails cropped from the live capture (img/m_cat*.jpg). */
(function () {
  const A = window.AIBA;
  const css = `
.m-hd,.m-tab,.m-foot,.m-hv,.m-pback,.m-sback{display:none}
@media (max-width:600px){
body{font-size:14px;padding-bottom:63px}
body.m-notab{padding-bottom:0}
.wrap,.inner,.curB{padding:0 16px}
.promo,header .gnb,footer,.spot{display:none!important}
/* header from the base stays hidden; it comes back only as the full-screen search */
header{display:none}
body.m-srch header{display:block;position:fixed;inset:0;z-index:90;background:#fff;border:0;overflow-x:hidden;overflow-y:auto}
body.m-srch .hrow{height:auto;padding:8px 16px 8px 8px}
body.m-srch .hrow>*:not(.search){display:none}
body.m-srch .search{display:flex;flex-wrap:wrap;align-items:center;gap:6px;flex:1;min-width:0;margin:0;position:relative}
body.m-srch .m-sback{display:grid;place-items:center;flex:none;width:36px;height:36px}
body.m-srch .search input{flex:1;width:auto;min-width:0;height:33px;padding:6px 12px 6px 34px;border:0;border-radius:2px;background:#f5f5f5;font-size:16px}
body.m-srch .search .mag{left:52px;top:10px}
body.m-srch .search .cam{display:none}
body.m-srch .sdrop{display:block!important;flex:0 0 100%;min-width:0;overflow:hidden;order:9;position:static;border:0;box-shadow:none;padding:8px 0 90px 8px;margin:8px 0 0;font-size:13px}
body.m-srch .sdrop>label{justify-content:center;margin:0 -16px 0 -16px;padding:12px;background:#f5f5f5;color:#666;font-size:14px}
body.m-srch .sdrop h6{margin:22px 0 12px;font-size:14px;font-weight:500;letter-spacing:0;text-transform:capitalize}
body.m-srch .sdrop .chip{background:#f5f5f5;padding:7px 14px;font-size:13px}
body.m-srch .sdrop .chip.on{background:#fff;border-color:var(--teal);color:#159e9e}
body.m-srch .sdrop .thumbs{gap:8px;overflow-x:auto;margin-top:20px;padding-top:20px;border-top:1px solid #eee}
body.m-srch .sdrop .thumbs img{flex:none;width:114px;height:170px}
/* mobile header */
.m-hd{display:flex;position:sticky;top:0;z-index:30;align-items:center;gap:8px;height:49px;padding:8px 16px;background:#fff}
.m-hd[hidden]{display:none}
.m-hd .m-sp{flex:1;display:flex;align-items:center;gap:8px;height:33px;padding:0 10px;background:#f5f5f5;border-radius:2px;color:#999;font-size:16px;cursor:text}
.m-hd .m-bk{display:grid;place-items:center;width:28px;height:33px;margin-left:-6px}
.m-hd .m-tt{flex:1;min-width:0;font-size:20px;font-weight:500;color:#333;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.m-hd .m-ic{position:relative;display:grid;place-items:center;flex:none;width:33px;height:33px;border-radius:50%;background:#f5f5f5;color:#333}
.m-hd .m-ic b{position:absolute;top:-6px;right:-6px;min-width:20px;height:20px;padding:0 5px;border:2px solid #fff;border-radius:10px;background:#3cb0b4;color:#fff;font-size:11px;font-weight:500;line-height:16px;text-align:center}
/* bottom tab bar */
.m-tab{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:40;height:63px;padding-bottom:env(safe-area-inset-bottom);background:#fff;border-top:1px solid #e5e5e5}
.m-tab[hidden]{display:none}
.m-tab a{flex:1;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px;font-size:12px;font-weight:500;color:#333}
.m-tab a.on{color:#159e9e}
.m-tab a i{position:relative;display:grid;place-items:center;height:24px}
.m-tab a i b{position:absolute;top:-8px;left:12px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#3cb0b4;color:#fff;font:500 11px/20px Roboto,sans-serif;font-style:normal;text-align:center}
.m-tab .m-fg{width:22px;height:22px;border-radius:50%;background:#7a7a7a;color:#fff;font:700 8px/22px Roboto,sans-serif;text-align:center;letter-spacing:.2px}
.m-tab a.on .m-fg{background:#3cb0b4}
/* home */
.heroBg{background:#fff;padding:0}.hero{max-width:none}
.hero>img{aspect-ratio:390/263;object-fit:cover;object-position:center}
.heroP{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;padding:1px 0 0}.heroP img:nth-child(n+4){display:none}
.vtabs{display:none}
.m-hv{display:block;text-align:center;padding:14px 0 6px;font-size:20px;font-weight:500;color:#111}
.m-hv i{display:flex;justify-content:center;gap:8px;margin-top:10px}
.m-hv i s{width:5px;height:5px;border-radius:50%;background:#ddd}.m-hv i s:first-child{background:#555}
.arr{display:none}
.promoB{margin:28px 0 0}.promoB img{border-radius:4px}
.dots{display:none}
.sec{padding:40px 0 0}
.sec h2{font-size:20px;line-height:28px;font-weight:500;margin:0 0 12px;align-items:flex-end}
.sec h2 a{font-size:0;gap:0}
.sec h2 a::after{width:24px;height:24px;line-height:23px;font-size:16px;background:#f0f0f0;color:#333}
.cur{font-size:10px;margin-bottom:0}.cur b{font-size:10px}
.grid6,.grid5{grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:109px;gap:8px;overflow-x:auto;margin-right:-16px;padding-right:16px;scrollbar-width:none}
.grid6::-webkit-scrollbar,.grid5::-webkit-scrollbar,.heroP::-webkit-scrollbar{display:none}
.pc .im{aspect-ratio:109/163}.heart{top:8px;right:8px}
.pc .pr{font-size:18px;line-height:26px;margin-top:8px}.pc .pr s{font-size:11px}
.pc .nm{font-size:14px;line-height:20px;color:#1a1a1a}
.pc .cl{font-size:12px;color:#666}
.pc .vd{font-size:14px;margin-top:6px}.pc .pm,.pc .sh,.pc .rt{font-size:12px;line-height:17px}
.grid5:has(.vc){grid-auto-columns:164px}
.vc{background:#f5f5f5;padding:8px 8px 12px}.vc img{border-radius:0;margin-bottom:10px}.vc b{font-weight:400;color:#333}.vc span{margin:2px 0 4px;color:#666}
.cats{display:grid;grid-template-columns:none;grid-auto-flow:column;grid-auto-columns:120px;gap:16px;overflow-x:auto;margin-right:-16px;padding-right:16px;scrollbar-width:none}
.cats a img{width:120px;height:120px;margin-bottom:10px}.cats a{font-size:14px;font-weight:500;color:#000}
#homeB{padding-bottom:40px!important}
.m-foot{display:flex;justify-content:center;gap:40px;padding:56px 0 48px;background:#f5f5f5}
.m-foot[hidden]{display:none}
/* catalog and list pages */
.band{display:none}
.plpH{display:none}
.fbar{position:static;overflow-x:auto;white-space:nowrap;scrollbar-width:none;margin:0 -16px;padding:14px 16px 8px;border:0;gap:8px}
.fbar::-webkit-scrollbar{display:none}.fbar .sp{display:none}
.pill{flex:none;padding:7px 14px;border-color:#ddd;font-size:14px}
.fbar select{flex:none;margin-left:auto;font-size:12px;color:#666}
.grid5p{grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px 0;margin:8px -16px 0;padding-bottom:40px}
.grid5p .pc .im{aspect-ratio:195/292}
.grid5p .pc>*:not(.im):not(.heart){margin-left:8px;margin-right:8px}
.grid5p .nm{font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
/* New In */
.band.c{display:block;padding:16px 0 12px;background:#f3f1ec}
.band.c .crumb,.band.c h1{display:none}
.tabc{grid-template-columns:1fr 1fr!important;max-width:none!important;gap:8px}
.tabc a{height:40px;gap:10px;padding:0 6px;font-size:14px;background:#faf9f6;border-color:#eceae5}
.tabc a img{width:32px;height:32px}
.tabc a.on{border-color:#ddd;background:#fff}.tabc a.on span{border:0;padding:0}
.pgH{display:none}
.pills{flex-wrap:nowrap;overflow-x:auto;gap:18px;margin:0 -16px;padding:0 16px;border-bottom:1px solid #eee;scrollbar-width:none}
.pills::-webkit-scrollbar{display:none}
.pills a{flex:none;background:none;border-radius:0;padding:12px 0 10px;font-size:14px;color:#333}
.pills a.on{background:none;color:#333;font-weight:500;box-shadow:inset 0 -2px #333}
/* category landing */
.landT{padding:24px 0 28px;background:#f5f5f5}
.landT .inner::before{content:"Shop by Category";display:block;margin-bottom:18px;font:400 22px "Libre Caslon Text",Georgia,serif;color:#333}
.landT .g{grid-template-columns:repeat(3,1fr);gap:20px 8px}
.landT a{font-size:12px;font-weight:500}.landT img{aspect-ratio:114/162;object-fit:cover;margin-bottom:8px}
/* other pages */
.curH{padding:24px 0 16px}.curH h1{font-size:22px}.curH p{font-size:13px}.cdn{width:auto}
.cur2,.cur2 .big{grid-template-columns:1fr}.cur2 .big{min-height:0}.cur2 .g3{grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.coll{grid-template-columns:1fr}.vgrid{grid-template-columns:1fr 1fr;gap:24px 10px}.edP{grid-template-columns:1fr 1fr}
.edH h1{font-size:34px}.vfeat .top{grid-template-columns:1fr;gap:16px}.vfilt{flex-wrap:wrap;gap:12px}
/* PDP */
.pdp{display:flex;flex-direction:column;padding:0 0 96px}
.pdp>.crumb{display:none}
.pdp .cols,.pdp .cols>div:first-child,.pdp .gal{display:contents}
.pdp .two{order:1;display:flex;gap:2px;overflow-x:auto;scroll-snap-type:x mandatory;scrollbar-width:none}
.pdp .two::-webkit-scrollbar{display:none}
.pdp .two .ph{flex:none;width:74.5%;aspect-ratio:291/437;scroll-snap-align:start}
.pdp .three,.pdp .editB{display:none}
.pdp .vstrip{order:2;margin:0;border:0;border-bottom:1px solid #e5e5e5;padding:0 16px;height:44px}
.pdp .vstrip .lg,.pdp .vstrip .ac,.pdp .vstrip .tag{display:none}
.pdp .vstrip .in{display:flex;justify-content:space-between;align-items:center;padding:0}
.pdp .vstrip .in b{font-size:16px;font-weight:500}.pdp .vstrip .in b::after{content:" ›";font-weight:400}
.pdp .vstrip .in p{display:none}
.pdp .vstrip .in::after{content:"No Minimum";font-size:14px;color:#666}
.pdp .buy{order:3;position:static;padding:32px 16px 0}
.pdp .buy h1{font-size:16px;line-height:26px;font-weight:700;text-transform:uppercase;margin:0}
.pdp .buy .sty{font-size:12px;color:#666;margin-top:4px}.pdp .buy .sty b{display:none}
.pdp .buy .price{font-size:18px;margin:20px 0 20px}
.pdp .det{order:4;padding:0 16px;margin-top:28px}.pdp .det h3{font-size:16px}
.pdp .addrow{position:fixed;left:0;right:0;bottom:0;z-index:41;display:flex;flex-direction:row-reverse;gap:12px;margin:0;padding:8px 16px calc(8px + env(safe-area-inset-bottom)) 8px;background:#fff;border-top:1px solid #e5e5e5}
.pdp .addrow .fav{width:56px;border:0;font-size:12px}
.pdp .addb{height:52px;font-size:16px;border-radius:2px}
.m-pback{display:grid;position:fixed;top:12px;left:16px;z-index:42;place-items:center;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.85);box-shadow:0 1px 4px rgba(0,0,0,.12)}
.m-pback[hidden]{display:none}
/* bag */
.bag{padding:8px 16px 40px}.bag h1{display:none}
.btabs{margin-bottom:16px}.btabs span{padding:8px 14px;font-size:14px}
.bcols{grid-template-columns:1fr;gap:12px}
.vg{border-radius:4px;padding:16px 12px}.vgh b{font-size:16px}
.vgp,.li,.fsb,.tot{margin-left:0}.li img{width:48px;height:72px}.li .t b,.li .p b{font-size:14px}
/* vendor row: name and Checkout on one line, the minimum under them (live mobile bag) */
.vgh{flex-wrap:wrap;row-gap:2px}.vgh b{white-space:nowrap}.vgh .cov{white-space:nowrap;padding:5px 8px;font-size:11px}.vgh>span:not(.ck):not(.sp):not([style]){order:9;flex-basis:100%;padding-left:28px;font-size:12px}
/* item row: name · price on top, Save for later · Edit under them, so the name gets the width */
.li{display:grid;grid-template-columns:48px minmax(0,1fr) auto;column-gap:12px;row-gap:6px;align-items:start}.li img{grid-row:1/span 2}.li .p{display:contents}.li .p>div{grid-column:3;grid-row:1;text-align:right;white-space:nowrap}
.li .p a{grid-row:2;grid-column:2;justify-self:start;align-self:center}.li .p a+a{grid-column:3;justify-self:end;margin-left:0;padding-left:0;border-left:0}
.perk{display:block} /* PDP: "Earn 0.00 reward points + up to …" reads as one line of text */.fsb{padding:10px 12px;flex-wrap:wrap;gap:8px}.fsb .bar{width:80px}
.cop{padding:16px 16px 60px}.cop h1{font-size:20px}.fr,.or{grid-template-columns:1fr;gap:4px}
.mdl{width:calc(100vw - 32px)}.ty{margin:16px 0 40px;padding:28px 16px 36px}
/* account pages */
.acc,.fv,.chat{padding:12px 16px 40px;margin:0}
.acc .cols2,.fv .cols2,.chat .p,.smT{grid-template-columns:1fr;gap:16px}
.acc .side{display:none}.pts{grid-template-columns:1fr}
#v-page table{display:block;overflow-x:auto;white-space:nowrap}
.bub{max-width:86%}
.m-acc{background:#f5f5f5;padding:0 0 24px}
.m-acc .m-me{padding:28px 16px 16px;background:#fff}
.m-acc .m-me h1{margin:0 0 12px;font-size:20px;font-weight:500}
.m-acc .m-tip{position:relative;padding:12px;border:1px solid #3cb0b4;border-radius:4px;background:#f2fafa}
.m-acc .m-tip b{display:block;color:#159e9e;font-size:14px;font-weight:500}.m-acc .m-tip small{color:#555;font-size:12px}.m-acc .m-tip small em{font-style:normal;color:#159e9e;font-weight:500}
.m-acc .m-q{display:grid;grid-template-columns:repeat(3,1fr);margin-top:16px;padding:12px 0;border:1px solid #eee;border-radius:4px;text-align:center;font-size:12px;font-weight:500}
.m-acc .m-q a{display:flex;flex-direction:column;align-items:center;gap:6px}
.m-acc .m-rw{display:flex;align-items:center;gap:16px;margin:16px;padding:16px;background:#fff}
.m-acc .m-rw i{width:48px;height:48px;border-radius:8px;background:#3cb0b4;color:#fff;font:700 20px/48px Roboto,sans-serif;font-style:normal;text-align:center}
.m-acc .m-rw b{display:block;font-size:16px;font-weight:500}.m-acc .m-rw small{color:#666}
.m-acc h4{margin:20px 16px 10px;font-size:14px;font-weight:500}
.m-acc .m-ls{margin:0 16px;background:#fff}
.m-acc .m-ls a{display:flex;justify-content:space-between;align-items:center;height:54px;padding:0 16px;border-bottom:1px solid #f0f0f0;color:#555}
.m-acc .m-ls a::after{content:"›";font-size:20px;color:#999}
/* shop tab */
.m-shop{padding-bottom:16px}
.m-shop .m-ft{background:#f3f1ec;padding:16px 16px 24px}
.m-shop h5{margin:0 0 14px;font-size:14px;font-weight:500}
.m-shop .m-fg2{display:grid;grid-template-columns:1fr 1fr;gap:4px}
.m-shop .m-fg2 a{display:flex;justify-content:space-between;align-items:center;height:52px;padding:0 16px;background:#fff;font-size:16px;font-weight:500}
.m-shop .m-fg2 a::after,.m-shop .m-cl a::after{content:"›";font-weight:400;color:#999}
.m-shop .m-cl{padding:24px 16px 0}
.m-shop .m-cl a{display:flex;align-items:center;gap:16px;height:76px;font-size:16px;font-weight:500}
.m-shop .m-cl a span{flex:1}
.m-shop .m-cl img{width:104px;height:60px;object-fit:cover}
}`;
  // Base styles sit in <body>, so this goes at the end of <body> to come after them in the cascade
  document.body.insertAdjacentHTML('beforeend', '<style id="m-base">' + css + '</style>');

  const ic = (p, s) => '<svg width="' + (s || 20) + '" height="' + (s || 20) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const I = {
    back: '<path d="M19 12H5M11 18l-6-6 6-6"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
    cam: '<rect x="3" y="6.5" width="18" height="13" rx="3"/><path d="M8.5 6.5 10 4h4l1.5 2.5"/><circle cx="12" cy="13" r="3.2"/>',
    heart: '<path d="M12 20s-7-4.6-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.4-7 10-7 10z"/>',
    chat: '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/><path d="M8.5 12h.01M12 12h.01M15.5 12h.01"/>',
    bolt: '<path d="M13 2 5 14h6l-1 8 8-12h-6z"/>', shop: '<circle cx="9.5" cy="10" r="5.5"/><path d="m13.5 14 4 4M16 6h5M17 10h4M18 14h3"/>',
    bag: '<path d="M5 8h14l-1 12H6z"/><path d="M9 8V6a3 3 0 0 1 6 0v2M9 12h6"/>', user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>'
  };
  const bagN = () => { const b = document.getElementById('bagBadge'); return b && b.style.display !== 'none' ? b.textContent : ''; };

  // Header, tab bar, footer, PDP back button
  const hd = document.createElement('div'); hd.className = 'm-hd';
  const tab = document.createElement('nav'); tab.className = 'm-tab'; tab.setAttribute('aria-label', 'Main');
  const foot = document.createElement('div'); foot.className = 'm-foot';
  foot.innerHTML = ['<rect x="4" y="4" width="16" height="16" rx="5"/><circle cx="12" cy="12" r="3.6"/><path d="M16.8 7.2h.01"/>',
    '<path d="M14 8h3V4h-3a4 4 0 0 0-4 4v3H7v4h3v6h4v-6h3l1-4h-4V8z" fill="currentColor" stroke="none"/>',
    '<rect x="3" y="6" width="18" height="12" rx="4" fill="currentColor" stroke="none"/><path d="m10 9 5 3-5 3z" fill="#f5f5f5" stroke="none"/>',
    '<circle cx="12" cy="12" r="9"/><path d="M11 8c3-1 6 1 5 4s-4 3-5 1l-2 7"/>'].map(p => '<span style="color:#555">' + ic(p, 26) + '</span>').join('');
  const pback = document.createElement('button'); pback.type = 'button'; pback.className = 'm-pback'; pback.setAttribute('aria-label', 'Back'); pback.innerHTML = ic(I.back, 22); pback.hidden = true;
  document.body.insertBefore(hd, document.querySelector('main.view'));
  document.body.appendChild(tab); document.body.appendChild(foot); document.body.appendChild(pback);
  pback.addEventListener('click', () => history.back());
  // Back arrow inside the full-screen search
  const srch = document.querySelector('header .search');
  if (srch && !srch.querySelector('.m-sback')) {
    srch.insertAdjacentHTML('afterbegin', '<button class="m-sback" type="button" aria-label="Close search">' + ic(I.back, 22) + '</button>');
    srch.querySelector('.m-sback').addEventListener('click', e => { e.stopPropagation(); closeSearch(); });
  }
  const icons = '<a class="m-ic" data-m-cam aria-label="Search by image">' + ic(I.cam, 18) + '</a><a class="m-ic" href="#wishlist" aria-label="Favorites">' + ic(I.heart, 18) + '</a>' +
    '<a class="m-ic" href="#chat" aria-label="Messages">' + ic(I.chat, 18) + '<b>49</b></a>';

  function title(r) {
    if (r === 'catalog') return [st.cat, true];
    if (r === 'new-in') return ['New In', false];
    if (r === 'bag') return ['Shopping Bag', false];
    if (r === 'checkout') return ['Review & Place Order', true];
    if (r === 'category') return [st.pg.land, true];
    const h = document.querySelector('#page h1');
    return [h ? h.textContent.trim() : '', true];
  }
  const TABS = [['home', 'Home', '<span class="m-fg">FG</span>'], ['new-in', 'New In', ic(I.bolt, 22)], ['m-shop', 'Shop', ic(I.shop, 22)], ['bag', 'Bag', ic(I.bag, 22)], ['m-account', 'Account', ic(I.user, 22)]];
  const tabOf = r => r === 'home' ? 'home' : r === 'new-in' ? 'new-in' : ['m-shop', 'category', 'catalog', 'bestsellers', 'clearance', 'blu-pepper', 'vendors', 'the-edit'].includes(r) ? 'm-shop' : r === 'bag' ? 'bag' : ['m-account', 'account', 'orders', 'rewards', 'acct-more', 'referral'].includes(r) ? 'm-account' : '';

  function paint(r) {
    const noHd = ['item', 'm-account', 'aiba', 'thanks'].includes(r);
    hd.hidden = noHd;
    if (!noHd) {
      const extra = A.mHeadExtra ? A.mHeadExtra(r) : ''; // AIBA can add a header button (aiba/mobile-aiba.js)
      if (r === 'home' || r === 'm-shop' || r === '') hd.innerHTML = '<a class="m-sp" data-m-search>' + ic(I.search, 18) + 'Search</a>' + extra + icons;
      else { const t = title(r); hd.innerHTML = (t[1] ? '<a class="m-bk" data-m-back aria-label="Back">' + ic(I.back, 22) + '</a>' : '') + '<span class="m-tt">' + (t[0] || '') + '</span>' + extra + '<a class="m-ic" data-m-search aria-label="Search">' + ic(I.search, 18) + '</a>' + icons; }
    }
    const noTab = ['item', 'checkout', 'aiba', 'thanks'].includes(r);
    tab.hidden = noTab; document.body.classList.toggle('m-notab', noTab);
    const on = tabOf(r), n = bagN();
    tab.innerHTML = TABS.map(t => '<a href="#' + t[0] + '" class="' + (on === t[0] ? 'on' : '') + '"' + (on === t[0] ? ' aria-current="page"' : '') + '><i>' + t[2] + (t[0] === 'bag' && n ? '<b>' + n + '</b>' : '') + '</i>' + t[1] + '</a>').join('');
    foot.hidden = r !== 'home';
    pback.hidden = r !== 'item';
  }
  const route = () => (location.hash || '#home').slice(1);
  A.mRepaint = () => paint(route());
  A.onRoute(r => { closeSearch(); paint(r); });
  A.after('renderBag', () => paint(route()));
  A.after('renderPage', () => paint(route()));
  A.after('renderCatalog', () => paint(route()));

  // Search: the base search box opens full screen
  function openSearch() { document.body.classList.add('m-srch'); document.getElementById('q').focus(); document.getElementById('sdrop').classList.add('on'); }
  function closeSearch() { document.body.classList.remove('m-srch'); }
  hd.addEventListener('click', e => {
    if (e.target.closest('[data-m-search]')) { e.preventDefault(); openSearch(); }
    if (e.target.closest('[data-m-back]')) { e.preventDefault(); history.back(); }
    if (e.target.closest('[data-m-cam]')) { e.preventDefault(); document.getElementById('camFile').click(); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Enter' && e.target.id === 'q') setTimeout(closeSearch, 0); }, true);

  // Home: vendor name and carousel dots under the hero styles
  function addHv() {
    const p = document.getElementById('heroP');
    if (p && !document.querySelector('.m-hv')) p.insertAdjacentHTML('afterend', '<div class="m-hv" data-vendor="GLAM">GLAM<i>' + '<s></s>'.repeat(8) + '</i></div>');
  }
  A.after('renderHome', addHv); addHv();

  // Shop and Account tabs (their own screens on the live mobile site)
  const SHOPC = ["Women's Apparel", 'Shoes', 'Bags', 'Jewelry', 'Accessories', 'Beauty', 'Men', 'Kids & Baby', 'Home', 'Lifestyle', 'Retailer Supplies'];
  PAGES['m-shop'] = () => '<div class="m-shop"><div class="m-ft"><h5>Featured</h5><div class="m-fg2">' +
    [['Bestsellers', ''], ['THE EDIT', 'font-weight:700'], ['Clearance Sale', 'color:#a026d9'], ['Blu Pepper', 'color:#1893f2'], ['Vendors', ''], ['New In', '']].map(f => '<a data-cat="' + f[0] + '" style="' + f[1] + '">' + f[0] + '</a>').join('') +
    '</div></div><div class="m-cl"><h5>All Categories</h5>' + SHOPC.map((c, i) => '<a data-cat="' + c + '"><img src="img/m_cat' + (i + 1) + '.jpg" alt=""><span>' + c + '</span></a>').join('') + '</div></div>';
  const ls = items => '<div class="m-ls">' + items.map(x => '<a href="#' + x[1] + '">' + x[0] + '</a>').join('') + '</div>';
  PAGES['m-account'] = () => '<div class="m-acc"><div class="m-me"><h1>jun han</h1>' +
    '<div class="m-tip"><b>Save More with FG Free Shipping &amp; Promos</b><small>Retailers save about <em>$500</em> a year. Shop more, spend less!</small></div>' +
    '<div class="m-q"><a href="#orders">' + ic(I.bag, 22) + 'Orders</a><a href="#wishlist">' + ic(I.heart, 22) + 'Favorites</a><a href="#chat">' + ic(I.chat, 22) + 'Chat</a></div></div>' +
    '<a class="m-rw" href="#rewards"><i>R</i><span><b>FG Rewards</b><small>Available points: 0.00</small></span></a>' +
    '<h4>My Orders</h4>' + ls([['Orders', 'orders'], ['Returns', 'acct-more'], ['Purchased Items', 'acct-more']]) +
    '<h4>My Account</h4>' + ls([['Account Info', 'account'], ['My Cards', 'acct-more'], ['My Rewards', 'rewards'], ['Notifications', 'acct-more']]) +
    '<h4>Support</h4>' + ls([['Help Center', 'acct-more'], ['Contact Us', 'acct-more']]) + '</div>';
  // m-shop / m-account are new hash routes; show() renders them through PAGES
  if (['m-shop', 'm-account'].includes(route())) show();
})();
