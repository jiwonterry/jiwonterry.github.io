/* AIBA · Agent home (route #aiba). Replaces the old agent-stub.js.
   Structure from the direction doc and the PM canvas ("Agent-Home" board): left New chat + History,
   greeting, input, 4 service chips, Top 10 trends. Header, search and GNB stay; logo or any GNB menu leaves.
   Two style proposals for review, switchable with the prototype toggle at the bottom right:
   - A "interactive": the robot follows the cursor and reacts to typing, example prompts type themselves
     into the input, chips explain themselves on hover, trend bars grow in.
   - B "credible": calm layout that shows where answers come from: data source and freshness, what each
     service uses, a Top 10 table with ranking basis, vendor supply and update time, and an accuracy note.
   Starting a chat (input, chip, trend keyword, entry points) opens the conversation view; real answer
   screens come in later work. All numbers are sample data. */
(function () {
  const A = window.AIBA;
  // Links that open one option on the main page: #option-1 · #option-2 · #option-3 (used by the research page's "Open prototype" buttons).
  // Read before the option files below look at the stored option, so every file starts in the linked one.
  const LINKED = { 'option-1': 'a', 'option-2': 'c', 'option-3': 'd' };
  const linked = () => LINKED[(location.hash || '').slice(1)];
  if (linked()) {
    try { localStorage.setItem('aibaHomeVariant', linked()); localStorage.setItem('aibaLayout1', 'a'); sessionStorage.removeItem('aibaDPeekOff'); } catch (e) { /* storage blocked */ }
    history.replaceState(null, '', '#home'); // the base already drew the main page for the unknown hash
  }
  window.addEventListener('hashchange', () => { // same links while the prototype is already open
    const v = linked(); if (!v) return;
    A.setVariant(v); location.replace('#home'); window.scrollTo(0, 0);
  });
  if (A.isBetaBuyer === undefined) A.isBetaBuyer = true;

  const css = `
.aiba-home{--g:Geist,-apple-system,"Segoe UI",Roboto,sans-serif;--m:"Geist Mono",ui-monospace,Menlo,monospace;--s:Newsreader,"Iowan Old Style",Georgia,serif;display:grid;grid-template-columns:219px minmax(0,1fr);min-height:calc(100vh - 150px);--aiba-bg:#fcfbf8;border-top:1px solid #eee;font-family:var(--g);color:#171717;-webkit-font-smoothing:antialiased}
.aiba-home aside{background:#f8f6f2;border-right:1px solid #eeebe5;padding:20px 12px 20px 28px;display:flex;flex-direction:column;gap:2px;font-size:13px}
.aiba-home .aiba-new{display:flex;align-items:center;gap:8px;height:36px;padding:0 12px;border:1px solid #e8e8e8;border-radius:10px;background:#fff;font:500 13px var(--g);color:#171717;cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.04);transition:border-color .15s,box-shadow .15s}
.aiba-home .aiba-new:hover{border-color:#d4d4d4;box-shadow:0 2px 8px rgba(0,0,0,.06)}
.aiba-home .aiba-new svg{color:var(--aiba)}
.aiba-home aside h6{margin:26px 12px 6px;font:500 11px var(--g);letter-spacing:.1px;color:#a3a3a3}
.aiba-home .aiba-hist{display:block;padding:8px 12px;border-radius:8px;color:#525252;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;letter-spacing:-.1px;transition:background .12s,color .12s}
.aiba-home .aiba-hist:hover{background:#efece6;color:#171717}
.aiba-home .aiba-hist.on{background:#e8f2f1;color:var(--aiba-ink)}
.aiba-home .aiba-disc{margin:auto 12px 0;padding-top:18px;font-size:11px;line-height:1.55;color:#a3a3a3}
.aiba-home .aiba-main{min-width:0;padding:64px 32px 72px;display:flex;flex-direction:column;align-items:center;gap:20px;background:radial-gradient(55% 340px at 50% 0,rgba(60,176,180,.09),rgba(60,176,180,0) 100%),#fcfbf8}
.aiba-home .aiba-col{width:100%;max-width:820px}
.aiba-home .aiba-wide{width:100%;max-width:820px}
.aiba-home h1{margin:0;font:450 42px/1.1 var(--s);font-variation-settings:"opsz" 72;letter-spacing:-1.2px;text-align:center;color:#0a0a0a}
.aiba-home h1 .aiba-nm{font-style:italic;color:var(--aiba-ink)}
.aiba-home .aiba-sub{margin:-8px 0 10px;font-size:15px;color:#737373;text-align:center;letter-spacing:-.15px}
.aiba-home .aiba-box{width:100%;border:1px solid #e6e3dd;border-radius:18px;background:#fff;padding:16px 14px 12px 20px;box-shadow:0 1px 2px rgba(0,0,0,.03),0 14px 34px -14px rgba(0,0,0,.10);transition:border-color .15s,box-shadow .2s}
.aiba-home .aiba-box:focus-within{border-color:rgba(28,154,160,.55);box-shadow:0 0 0 4px rgba(60,176,180,.12),0 14px 34px -14px rgba(28,154,160,.22)}
.aiba-home .aiba-box textarea{display:block;width:100%;padding:0;border:0;outline:0;resize:none;font:400 15px/1.55 var(--g);letter-spacing:-.1px;color:#171717;background:transparent}
.aiba-home .aiba-box textarea::placeholder{color:#a3a3a3}
.aiba-home .aiba-boxbar{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:10px}
.aiba-home .aiba-left{display:inline-flex;align-items:center;gap:8px;font-size:12px;color:#a3a3a3}
.aiba-home .aiba-left::before{content:"";width:6px;height:6px;border-radius:50%;background:var(--aiba-2);box-shadow:0 0 0 3px rgba(60,176,180,.16)}
.aiba-home .aiba-send{flex:none;width:34px;height:34px;border:0;border-radius:50%;background:#0a0a0a;color:#fff;display:grid;place-items:center;cursor:pointer;transition:background .15s,transform .15s}
.aiba-home .aiba-send:hover{background:var(--aiba-ink);transform:translateY(-1px)}
.aiba-home .aiba-send:disabled{background:#e5e5e5;transform:none;cursor:default}
.aiba-home .aiba-chips{display:flex;flex-wrap:wrap;justify-content:center;gap:8px}
.aiba-home .aiba-chip{position:relative;display:inline-flex;align-items:center;gap:7px;height:36px;padding:0 14px 0 12px;border:1px solid #e6e3dd;border-radius:999px;background:rgba(255,255,255,.9);font:450 13px var(--g);letter-spacing:-.1px;color:#404040;cursor:pointer;transition:border-color .15s,color .15s,background .15s,transform .2s,box-shadow .2s}
.aiba-home .aiba-chip svg{color:#a3a3a3;transition:color .15s}
.aiba-home .aiba-chip:hover{border-color:#cde6e5;color:#0a0a0a;background:#fff}
.aiba-home .aiba-chip:hover svg{color:var(--aiba)}
.aiba-home .aiba-trends{margin-top:28px}
.aiba-home .aiba-card{border:1px solid #ece9e3;border-radius:16px;overflow:hidden;background:#fff}
.aiba-home .aiba-cardhd{display:flex;justify-content:space-between;align-items:flex-end;gap:12px;flex-wrap:wrap;padding:0 0 16px}
.aiba-home .aiba-card .aiba-cardhd{padding:18px 20px 10px}
.aiba-home .aiba-cardhd h2{margin:0;font:500 22px/1.1 var(--s);font-variation-settings:"opsz" 36;letter-spacing:-.5px;color:#0a0a0a}.aiba-home .aiba-cardhd h2 em{color:var(--aiba-ink)}
.aiba-home .aiba-cardhd p{margin:3px 0 0;font-size:12px;color:#a3a3a3}
.aiba-home .aiba-hint{font-size:12px;color:#737373}
.aiba-home .aiba-up{color:var(--aiba);font:500 12px var(--m)}
.aiba-home .aiba-down{color:#a3a3a3;font:500 12px var(--m)}
.aiba-home .aiba-cool{margin-left:8px;font:500 10px var(--g);color:#8a8a8a;background:#f5f5f5;border-radius:999px;padding:2px 7px;vertical-align:1px}
/* conversation (until answer screens exist) */
.aiba-home .aiba-me{margin-left:auto;width:fit-content;max-width:80%;background:#f5f5f5;border-radius:16px 16px 4px 16px;padding:10px 14px;font-size:14px;letter-spacing:-.1px}
.aiba-home .aiba-from{margin-top:6px;text-align:right;font-size:11px;color:#a3a3a3}
.aiba-home .aiba-ai{display:flex;gap:10px;margin-top:18px;align-items:center}
.aiba-home .aiba-ai .aiba-ic{width:32px;height:32px;border-radius:10px;background:linear-gradient(180deg,#fff,#eef8f7);border:1px solid #dcefee;color:var(--aiba-ink);display:grid;place-items:center}
.aiba-home .aiba-dots span{display:inline-block;width:5px;height:5px;margin-right:4px;border-radius:50%;background:var(--aiba);animation:aibaDot 1s infinite alternate}
.aiba-home .aiba-dots span:nth-child(2){animation-delay:.2s}.aiba-home .aiba-dots span:nth-child(3){animation-delay:.4s}
@keyframes aibaDot{from{opacity:.25}to{opacity:1}}
.aiba-home .aiba-note{margin-top:28px;padding:12px 14px;border:1px dashed #c4c4c4;border-radius:8px;background:#fcfcfc;font-size:12px;line-height:1.6;color:#666}
.aiba-home .aiba-note b{color:#333}
/* A · interactive */
.aiba-home.aiba-va .aiba-hero{width:56px;height:56px;border-radius:18px;background:linear-gradient(180deg,#fff,#eaf6f5);border:1px solid #d8ecea;color:var(--aiba-ink);display:grid;place-items:center;box-shadow:0 12px 30px -12px rgba(28,154,160,.5);margin-bottom:4px;animation:aibaFloat 3.2s ease-in-out infinite}
@keyframes aibaFloat{0%,100%{transform:translateY(0)}50%{transform:translateY(-4px)}}
.aiba-home.aiba-va .aiba-chip:hover{transform:translateY(-1px);box-shadow:0 6px 16px -6px rgba(0,0,0,.12)}
.aiba-home .aiba-chip .aiba-tip{position:absolute;left:50%;top:calc(100% + 10px);z-index:5;width:220px;padding:10px 12px;border-radius:10px;background:#0a0a0a;color:#e5e5e5;font:400 12px/1.5 var(--g);letter-spacing:0;text-align:left;white-space:normal;opacity:0;pointer-events:none;transform:translate(-50%,-4px);transition:opacity .15s,transform .15s;box-shadow:0 10px 30px -10px rgba(0,0,0,.4)}
.aiba-home .aiba-chip .aiba-tip::before{content:"";position:absolute;left:50%;top:-4px;width:8px;height:8px;background:#0a0a0a;transform:translateX(-50%) rotate(45deg)}
.aiba-home .aiba-chip:hover .aiba-tip{opacity:1;transform:translate(-50%,0)}
.aiba-home.aiba-va .aiba-tlist{list-style:none;margin:0;padding:4px 8px 10px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(5,auto);grid-auto-flow:column;column-gap:8px}
@media (max-width:1100px){.aiba-home.aiba-va .aiba-tlist{grid-template-columns:1fr;grid-template-rows:none;grid-auto-flow:row}}
.aiba-home.aiba-va .aiba-trow{display:grid;grid-template-columns:22px 32px minmax(0,1fr) 72px 44px;align-items:center;gap:12px;padding:8px 12px;border-radius:10px;font-size:14px;font-weight:500;letter-spacing:-.15px;cursor:pointer;outline:0;transition:background .15s;animation:aibaRise .5s cubic-bezier(.2,.8,.2,1) both}
@keyframes aibaRise{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.aiba-home.aiba-va .aiba-trow:hover,.aiba-home.aiba-va .aiba-trow:focus-visible{background:#f5fafa}
.aiba-home.aiba-va .aiba-rk{font:500 12px var(--m);color:#b5b5b5}
.aiba-home.aiba-va .aiba-trow:nth-child(-n+3) .aiba-rk{color:var(--aiba)}
.aiba-home.aiba-va .aiba-th{width:32px;height:42px;border-radius:4px;overflow:hidden;background:#f3f3f3}
.aiba-home.aiba-va .aiba-th img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .4s cubic-bezier(.2,.8,.2,1)}
.aiba-home.aiba-va .aiba-trow:hover .aiba-th img{transform:scale(1.12)}
.aiba-home.aiba-va .aiba-kw{min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#262626;transition:color .15s}
.aiba-home.aiba-va .aiba-trow:hover .aiba-kw{color:var(--aiba-ink)}
.aiba-home.aiba-va .aiba-bar{height:4px;border-radius:2px;background:#f1f1f1;overflow:hidden}
.aiba-home.aiba-va .aiba-bar i{display:block;height:100%;border-radius:2px;background:linear-gradient(90deg,var(--aiba-2),var(--aiba));transform-origin:left;animation:aibaGrow .9s cubic-bezier(.2,.8,.2,1) both}
.aiba-home.aiba-va .aiba-trow.aiba-neg .aiba-bar i{background:#d4d4d4}
@keyframes aibaGrow{from{transform:scaleX(0)}to{transform:scaleX(1)}}
.aiba-home.aiba-va .aiba-trow .aiba-up,.aiba-home.aiba-va .aiba-trow .aiba-down{text-align:right}
/* B · credible */
.aiba-home.aiba-vb .aiba-by:has(+ .aiba-b2){width:100%;max-width:1120px;justify-content:flex-start;margin:-14px 0 0}
.aiba-home.aiba-vb .aiba-b2{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.08fr);gap:40px;align-items:start;width:100%;max-width:1120px;text-align:left}
@media (max-width:1100px){.aiba-home.aiba-vb .aiba-b2{grid-template-columns:1fr}}
.aiba-home.aiba-vb .aiba-b2l{display:flex;flex-direction:column;gap:18px;padding-top:12px}
.aiba-home.aiba-vb .aiba-b2l h1{font:450 42px/1.1 var(--s);font-variation-settings:"opsz" 72;letter-spacing:-1.2px;text-align:left;color:#0a0a0a;text-wrap:balance}
.aiba-home.aiba-vb .aiba-b2l .aiba-box textarea{min-height:104px}
.aiba-home.aiba-vb .aiba-b2l h1 .aiba-nm{font-style:italic;color:var(--aiba-ink)}
.aiba-home.aiba-vb .aiba-bsrc{display:flex;align-items:center;gap:7px;margin:-6px 0 2px;font-size:13px;color:#8a8a8a}
.aiba-home.aiba-vb .aiba-bsrc svg{color:var(--aiba)}
.aiba-home.aiba-vb .aiba-btiles{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.aiba-home.aiba-vb .aiba-btile{display:flex;align-items:center;gap:12px;padding:12px 14px;border:1px solid #ebe8e2;border-radius:14px;background:#fff;font:500 14px var(--g);letter-spacing:-.2px;color:#171717;text-align:left;cursor:pointer;transition:border-color .15s,box-shadow .2s,transform .15s}
.aiba-home.aiba-vb .aiba-btile i{display:grid;place-items:center;flex:none;width:36px;height:36px;border-radius:10px;background:#eef7f6;color:var(--aiba-ink);transition:background .15s,color .15s}
.aiba-home.aiba-vb .aiba-btile s{margin-left:auto;text-decoration:none;color:#c4c4c4;transition:transform .15s,color .15s}
.aiba-home.aiba-vb .aiba-btile:hover{border-color:#cde6e5;box-shadow:0 10px 24px -14px rgba(28,154,160,.45);transform:translateY(-1px)}
.aiba-home.aiba-vb .aiba-btile:hover i{background:var(--aiba);color:#fff}
.aiba-home.aiba-vb .aiba-btile:hover s{color:var(--aiba-ink);transform:translateX(2px)}
.aiba-home.aiba-vb .aiba-bt10{border:1px solid #ebe8e2;border-radius:18px;background:#fff;overflow:hidden;box-shadow:0 24px 48px -36px rgba(0,0,0,.22)}
.aiba-home.aiba-vb .aiba-bt10h{display:flex;align-items:baseline;justify-content:space-between;gap:12px;padding:18px 20px 12px}
.aiba-home.aiba-vb .aiba-bt10h h2{margin:0;font:500 22px/1.1 var(--s);font-variation-settings:"opsz" 36;letter-spacing:-.5px;color:#0a0a0a}.aiba-home.aiba-vb .aiba-bt10h h2 em{color:var(--aiba-ink)}
.aiba-home.aiba-vb .aiba-bt10h span{font:400 12px var(--g);color:#a3a3a3}
.aiba-home.aiba-vb .aiba-bt10 ol{margin:0;padding:0 8px 8px;list-style:none}
.aiba-home.aiba-vb .aiba-brow{display:grid;grid-template-columns:22px 34px minmax(0,1fr) minmax(90px,38%) 46px;align-items:center;gap:12px;padding:7px 12px;border-radius:10px;cursor:pointer;outline:0;transition:background .15s;animation:aibaRise .5s cubic-bezier(.2,.8,.2,1) both}
.aiba-home.aiba-vb .aiba-brow:hover,.aiba-home.aiba-vb .aiba-brow:focus-visible{background:#f5fafa}
.aiba-home.aiba-vb .aiba-brow .aiba-rk{font:500 12px var(--m);color:#b5b5b5}
.aiba-home.aiba-vb .aiba-brow:nth-child(-n+3) .aiba-rk{color:var(--aiba)}
.aiba-home.aiba-vb .aiba-brow img{width:34px;height:44px;border-radius:5px;object-fit:cover;background:#f3f3f3}
.aiba-home.aiba-vb .aiba-brow .aiba-kw{min-width:0;font:500 14px var(--g);letter-spacing:-.2px;color:#171717;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home.aiba-vb .aiba-brow b{position:relative;display:block;height:6px;border-radius:3px;background:#f0f3f3;overflow:hidden}
.aiba-home.aiba-vb .aiba-brow b i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;background:linear-gradient(90deg,var(--aiba-2),var(--aiba));transform-origin:left;animation:aibaGrow 1.1s cubic-bezier(.2,.8,.2,1) both}
.aiba-home.aiba-vb .aiba-brow.aiba-neg b i{background:#cfcfcf}
.aiba-home.aiba-vb .aiba-brow em{font:500 12px var(--m);font-style:normal;text-align:right;color:var(--aiba-ink)}
.aiba-home.aiba-vb .aiba-bcell{position:relative;display:flex;align-items:center;align-self:stretch}
.aiba-home.aiba-vb .aiba-bcell b{flex:1;transition:opacity .2s,transform .25s}
.aiba-home.aiba-vb .aiba-bhv{position:absolute;inset:0;display:flex;align-items:center;justify-content:space-between;gap:10px;opacity:0;transform:translateX(8px);transition:opacity .2s,transform .25s cubic-bezier(.2,.8,.2,1);pointer-events:none}
.aiba-home.aiba-vb .aiba-bims{display:flex;gap:4px}
.aiba-home.aiba-vb .aiba-brow .aiba-bims img{width:30px;height:38px;border-radius:4px;box-shadow:0 0 0 1px rgba(0,0,0,.04);opacity:0;transform:translateY(4px);transition:opacity .2s,transform .25s}
.aiba-home.aiba-vb .aiba-bhv small{font:400 11px/1.35 var(--g);color:#8a8a8a;text-align:right;white-space:nowrap}
.aiba-home.aiba-vb .aiba-bhv small span{font-weight:500;color:var(--aiba-ink)}
.aiba-home.aiba-vb .aiba-brow:hover .aiba-bcell b,.aiba-home.aiba-vb .aiba-brow:focus-visible .aiba-bcell b{opacity:0;transform:scaleX(.96)}
.aiba-home.aiba-vb .aiba-brow:hover .aiba-bhv,.aiba-home.aiba-vb .aiba-brow:focus-visible .aiba-bhv{opacity:1;transform:none}
.aiba-home.aiba-vb .aiba-brow:hover .aiba-bims img,.aiba-home.aiba-vb .aiba-brow:focus-visible .aiba-bims img{opacity:1;transform:none}
.aiba-home.aiba-vb .aiba-brow > img{transition:transform .25s}
.aiba-home.aiba-vb .aiba-brow:hover > img{transform:scale(1.08)}
.aiba-home.aiba-vb .aiba-brow:hover .aiba-kw{color:var(--aiba-ink)}
.aiba-home.aiba-vb .aiba-brow.aiba-neg em{color:#a3a3a3}
.aiba-home.aiba-vb .aiba-bt10f{padding:10px 20px 14px;border-top:1px solid #f3f1ec;font-size:11px;color:#b0b0b0}
.aiba-home.aiba-vb .aiba-b2or{margin:4px 0 -8px;font-size:13px;color:#8a8a8a}
.aiba-home.aiba-vb .aiba-b2r{display:flex;flex-direction:column;gap:16px;min-width:0}
.aiba-home.aiba-vb .aiba-b2r .aiba-op{padding:20px 22px}
.aiba-home.aiba-vb .aiba-b2r .aiba-op h2{font-size:21px}
.aiba-home.aiba-vb .aiba-b2r .aiba-op-cols{gap:4px 14px}
.aiba-home.aiba-vb .aiba-b2r .aiba-op-pick,.aiba-home.aiba-vb .aiba-b2r .aiba-op-pick.big{grid-template-columns:1fr;gap:14px}
.aiba-home.aiba-vb .aiba-b2r .aiba-op-ims{max-width:none!important;grid-template-columns:repeat(4,1fr)!important}
/* prototype toggle */
.aiba-vswitch{position:fixed;left:20px;bottom:20px;z-index:50;display:flex;flex-direction:column;align-items:flex-start;gap:8px;font:12px Geist,Roboto,sans-serif} /* bottom left: keeps the content on the right readable */
@media (max-width:600px){.aiba-vswitch{left:auto;right:10px;align-items:flex-end}} /* mobile keeps its place above the dock (aiba/mobile-aiba.js) */
/* Desktop: at rest each row shows only its current choice, so the panel covers less of the page; hover or focus opens all choices */
@media (hover:hover) and (min-width:601px){
.aiba-vswitch .aiba-vrow{transition:box-shadow .15s}
.aiba-vswitch:not(:hover):not(:focus-within) .aiba-vrow button:not(.on){display:none}
.aiba-vswitch:not(:hover):not(:focus-within) .aiba-vrow{opacity:.92}
.aiba-vswitch:not(:hover):not(:focus-within) .aiba-vrow:last-child::after{content:"▴";padding:0 8px 0 2px;color:#888;font-size:10px}
}
.aiba-vswitch[hidden]{display:none}
.aiba-vrow{display:flex;align-items:center;gap:4px;padding:4px;border:1px dashed #999;border-radius:999px;background:#fff;box-shadow:0 4px 14px rgba(0,0,0,.08)}
.aiba-vswitch span{padding:0 6px 0 8px;color:#888}
.aiba-vswitch button{border:0;border-radius:999px;padding:7px 12px;background:transparent;font:500 12px Geist,Roboto,sans-serif;color:#555;cursor:pointer}
.aiba-vswitch button:hover{background:#f2f2f0}
.aiba-vswitch button.on{background:#111;color:#fff}
.aiba-ret{position:sticky;top:0;z-index:20;display:flex;align-items:center;gap:10px;max-width:1360px;margin:0 auto;padding:12px 24px;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);font:13.5px Geist,Roboto,sans-serif}
.aiba-ret[hidden]{display:none}
.aiba-ret button{display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 14px 0 8px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 13.5px Geist,Roboto,sans-serif;color:#171717;cursor:pointer}
.aiba-ret button:hover{border-color:#bfe3e2;background:#f3faf9}
.aiba-ret span{min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;color:#8a8a8a}
.aiba-vswitch button.on{background:#111;color:#fff}
@media (prefers-reduced-motion:reduce){.aiba-home *,.aiba-home{animation:none!important;transition:none!important}}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-agent-home">' + css + '</style>');
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-brand">' + `
.aiba-fgw{display:inline-block;flex:none;height:14px;width:88px;overflow:hidden;line-height:0}
.aiba-fgw img{height:100%;width:auto;max-width:none;mix-blend-mode:multiply}
.aiba-fgw.s{height:10px;width:63px}
.aiba-home .aiba-by{display:flex;align-items:center;gap:7px;margin:-6px 0 -4px;color:#0a0a0a}
.aiba-home .aiba-by b{font:700 15px var(--g);letter-spacing:-.1px}
.aiba-home .aiba-by i,.aiba-home .aiba-bybar i{font:italic 400 12px var(--s);color:#8a8a8a}
.aiba-home .aiba-by em{margin-left:-3px;font:600 9.5px var(--g);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:var(--aiba-ink);background:#e6f4f3;border-radius:4px;padding:2px 6px}
.aiba-home .aiba-chatbar{position:sticky}
.aiba-home .aiba-bybar{position:absolute;right:24px;top:50%;transform:translateY(-50%);display:flex;align-items:center;gap:5px;font:600 12px var(--g);color:#525252;white-space:nowrap}
.aiba-home .aiba-bybar i{font-size:11px}
` + '</style>');
  if (!document.querySelector('link[href*="Geist+Mono"]')) document.head.insertAdjacentHTML('beforeend', '<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Geist:wght@300..600&family=Geist+Mono:wght@400;500&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600&display=swap">');

  const view = document.createElement('main');
  view.className = 'view';
  view.id = 'v-aiba';
  (document.getElementById('v-thanks') || document.querySelector('main.view:last-of-type')).insertAdjacentElement('afterend', view);
  const sw = document.createElement('div');
  sw.className = 'aiba-vswitch';
  sw.hidden = true;
  document.body.appendChild(sw);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (p, s) => '<svg width="' + (s || 18) + '" height="' + (s || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const ICON = {
    trend: '<path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/>',
    season: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
    budget: '<circle cx="12" cy="12" r="9"/><path d="M14.8 9.3h-3.9a1.65 1.65 0 0 0 0 3.3h2.2a1.65 1.65 0 0 1 0 3.3H9.2M12 6.9v1.3M12 15.9v1.3"/>', // open $ so the strokes don't crowd inside the circle
    recent: '<path d="M5 20V10M12 20V4M19 20v-7"/>',
    db: '<ellipse cx="12" cy="6" rx="7" ry="3"/><path d="M5 6v6c0 1.7 3.1 3 7 3s7-1.3 7-3V6M5 12v6c0 1.7 3.1 3 7 3s7-1.3 7-3v-6"/>',
    clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l3 2"/>',
    lock: '<rect x="5" y="11" width="14" height="9" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    up: '<path d="M12 19V5M6 11l6-6 6 6"/>'
  };
  // Chip names are the screen names in the direction doc. "uses" says what each one is based on (variant B).
  const CHIPS = [
    { k: 'trend', t: 'Trending Now', d: 'What buyers across FASHIONGO are ordering more of in the last 4 weeks.', uses: 'Uses: wholesale orders, all buyers', p: "Show me what's trending now" },
    { k: 'season', t: 'Seasonal Picks', d: 'Styles our merchandisers pick for upcoming events and seasons.', uses: 'Uses: FASHIONGO MD picks', p: 'Show me seasonal picks' },
    { k: 'budget', t: 'Budget Planner', d: 'Split a buying budget across categories and vendors, with minimums met.', uses: 'Uses: your past orders + your budget', p: 'Help me plan my buying budget' },
    { k: 'recent', t: 'Based on recent sourcing', d: "This season's versions of what you bought this time last year.", uses: 'Uses: your orders from last season', p: 'Recommend styles based on my recent sourcing' }
  ];
  // [keyword, change vs previous 4 weeks %, wholesale orders (4 wks), vendors supplying, image] · sample data, images from the base
  const TRENDS = [['Mini dresses', 38, 4210, 312, 'hd1'], ['Polka dots', 31, 3880, 287, 'pd2'], ['Lounge sets', 27, 3120, 241, 'ls1'], ['Metallics', 22, 2650, 198, 'hq1'], ['Stripes', 18, 2410, 176, 'am1'],
    ['Linen sets', 14, 2190, 203, 'hq10'], ['Lace & ruffles', 11, 1870, 154, 'hq2'], ['Cozy knits', 9, 1620, 131, 'hq8'], ['Statement tops', 6, 1480, 167, 'hq11'], ['Outerwear', -4, 1310, 142, 'hq12']];
  const img = t => 'img/' + t[4] + '.jpg';
  const HISTORY = ['Mini dresses for my store', 'Spring budget $5,000', "Mother's Day gift ideas"];
  const THREADS = {}; // history title -> chat, so a conversation can be reopened (e.g. after visiting a PDP)
  // Typed examples (variant A): specific, purchase-ready asks that map to a guide service or a product search,
  // so buyers learn to spend their limited questions on things that lead to an order.
  const EXAMPLES = ['Polka dot tops under $16 that ship now', 'Best-selling lounge sets with low minimums', 'Plan my $3,000 May budget for dresses and tops',
    "This year's version of my spring bestsellers", "Mother's Day gift items under $10", 'Mini dresses from vendors with free shipping'];
  const FROM = { search: 'Asked from the search box', trend: 'From Top 10 trends', main: 'From Trending in Wholesale on the home page', chip: '', home: '', history: '' };
  const LIMIT = 20;
  const USER = 'Sarah';
  A._user = USER; // buyer name for answers (aiba/agent-recent.js)
  // "by FASHIONGO" brand mark, like THE EDIT by FASHIONGO (one line on Agent home, small on the answer top bar)
  const fgWord = cls => '<span class="aiba-fgw ' + (cls || '') + '" role="img" aria-label="FASHIONGO"><img src="img/logo.png" alt=""></span>'; // the base logo, cropped to FASHIONGO
  const brandTop = () => '<div class="aiba-by"><b>AI Buying Agent</b><i>by</i>' + fgWord() + '<em>Beta</em></div>';
  A._brandBar = () => '<span class="aiba-bybar" aria-label="AI Buying Agent by FASHIONGO">AI Buying Agent<i>by</i>' + fgWord('s') + '</span>';

  // Start screen options (prototype dock "Start screen"). cur = input + 4 chips + Top 10 (direction doc, PM canvas);
  // active / new = PRD 4장 "오프닝 가이드": Agent opens with a finished proposal, then the other services as chips.
  // ACTIVE: 3-4 My buying vs trends first, 3-1 trend pick second. NEW: 3-1 trend pick only (no past orders in the beta).
  const STARTS = [['cur', 'Chips + Top 10'], ['active', 'PRD · returning buyer'], ['new', 'PRD · new buyer']]; // PRD ACTIVE / NEW buyer groups
  let startMode = 'cur';
  try { startMode = localStorage.getItem('aibaStart') || 'cur'; } catch (e) { /* storage blocked */ }
  (A.dockRows = A.dockRows || []).push(c => c ? '' : '<div class="aiba-vrow" role="group" aria-label="Prototype design option · start screen"><span>Start screen</span>' +
    STARTS.map(s => '<button type="button" data-start="' + s[0] + '" class="' + (startMode === s[0] ? 'on' : '') + '" aria-pressed="' + (startMode === s[0]) + '">' + s[1] + '</button>').join('') + '</div>');
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.aiba-vswitch [data-start]');
    if (!b) return;
    startMode = b.dataset.start;
    try { localStorage.setItem('aibaStart', startMode); } catch (er) { /* storage blocked */ }
    render();
  });
  const pc = n => (n < 0 ? '▼' : '▲') + Math.abs(n) + '%';
  const trendOf = kw => TRENDS.find(t => t[0] === kw) || [kw, 0, 0, 0];
  const pimg = id => (A._ui && A._ui.prod(id) || {}).img || '';
  function pick31(kw, why, others, big) { // PRD 3-1: one trend keyword + products + 3 reasons + 2 other trends
    const t = trendOf(kw), ids = ((A._kw || {})[kw] || []).slice(0, 4);
    return '<div class="aiba-op-pick' + (big ? ' big' : '') + '"><div class="aiba-op-ims" style="grid-template-columns:repeat(' + ids.length + ',1fr);max-width:' + (ids.length * 25) + '%">' + ids.map(id => '<button type="button" data-item="' + id + '"><img src="' + pimg(id) + '" alt="" loading="lazy"></button>').join('') + '</div>' +
      '<div class="aiba-op-tx"><strong>' + esc(kw) + ' <span>' + pc(t[1]) + '</span></strong><ul>' + why.map(w => '<li>' + w + '</li>').join('') + '</ul>' +
      '<button class="aiba-op-go" type="button" data-kw="' + esc(kw) + '">See ' + esc(kw.toLowerCase()) + ' styles →</button>' +
      '<div class="aiba-op-oth"><span>Other trends</span>' + others.map(o => '<button type="button" data-kw="' + esc(o) + '">' + esc(o) + ' <em>' + pc(trendOf(o)[1]) + '</em></button>').join('') + '</div></div></div>';
  }
  function homeP() {
    const rc = A._recent, act = startMode === 'active';
    const rows = (list, nw) => list.map(r => '<button class="aiba-op-row" type="button" data-chip="recent" data-sel="' + r[0] + '"><img src="' + pimg(r[4][0]) + '" alt=""><span><b>' + esc(r[1]) + '</b><small>' + esc(r[2]) + '</small></span><em class="' + (nw ? 'nw' : '') + '">' + pc(trendOf(r[1])[1]) + '</em></button>').join('');
    const first = act && rc ?
      '<section class="aiba-op aiba-col"><div class="aiba-op-hd"><em>For you · My buying vs trends</em><h2>You sourced a lot of <b>stripe knits</b> last March, and demand is still high this year. This year, <b>polka dots</b> are picking up.</h2>' +
        '<p>Your orders from Feb–Apr 2026 and the last 90 days, against this week’s FASHIONGO trends.</p></div>' +
        '<div class="aiba-op-cols"><div><h4><i></i>Still strong</h4>' + rows(rc.STRONG) + '</div><div class="nw"><h4><i></i>New this year</h4>' + rows(rc.NEW, true) + '</div></div>' +
        '<div class="aiba-op-ft"><button class="aiba-op-go" type="button" data-chip="recent">See this year’s versions of what you bought →</button></div></section>' : '';
    const second = act ?
      '<section class="aiba-op aiba-op2 aiba-col"><div class="aiba-op-hd"><em>Trending for your store</em><h3>Rising now, and close to what you buy</h3></div>' +
        pick31('Lace & ruffles', ['Fits your top category: <b>Tops</b>', 'Most are <b>$16–18</b> a piece, in your range', 'Orders ' + pc(trendOf('Lace & ruffles')[1]) + ' across FASHIONGO · ' + A._vendors(trendOf('Lace & ruffles')[3])], ['Metallics', 'Mini dresses']) + '</section>' :
      '<section class="aiba-op aiba-col"><div class="aiba-op-hd"><em>For you · Trending for your store</em><h2>Based on the styles you’ve browsed, I picked <b>polka dots</b>, which buyers are ordering more of right now.</h2>' +
        '<p>From what you viewed and added to your bag since you joined. No orders yet, so I’m not using purchase history.</p></div>' +
        pick31('Polka dots', ['Like the <b>tops</b> you viewed and added to your bag', 'Most are <b>$15–17</b> a piece, close to what you browse', 'Orders ' + pc(trendOf('Polka dots')[1]) + ' across FASHIONGO · ' + A._vendors(trendOf('Polka dots')[3])], ['Lounge sets', 'Mini dresses'], true) + '</section>';
    const chips = CHIPS.filter(c => c.k === 'season' || c.k === 'budget');
    if (variant === 'b') { // B · 신뢰감: same data-desk layout as its home (left: chat, right: the opening cards)
      const tiles = chips.concat([{ k: 'trend', t: 'This week’s Top 10', d: CHIPS[0].d }]);
      return '<div class="aiba-b2 aiba-b2p"><div class="aiba-b2l">' +
        '<h1>Hi <span class="aiba-nm">' + USER + '</span>, here’s what I found for your store.</h1>' +
        '<p class="aiba-bsrc">' + svg(ICON.db, 14) + (act ? 'From your orders and FASHIONGO wholesale data' : 'From what you browsed and FASHIONGO wholesale data') + '</p>' +
        box('e.g. ' + EXAMPLES[0], leftLine()) +
        '<p class="aiba-b2or">Or start with a guide</p>' +
        '<div class="aiba-btiles">' + tiles.map(c => '<button class="aiba-btile" type="button" data-chip="' + c.k + '" title="' + esc(c.d) + '"><i>' + svg(ICON[c.k], 18) + '</i>' + c.t + '<s aria-hidden="true">→</s></button>').join('') + '</div></div>' +
        '<div class="aiba-b2r">' + first + second + '</div></div>';
    }
    return '<div class="aiba-hero" aria-hidden="true">' + A.mark(30) + '</div>' +
      '<h1 class="aiba-op-h1">Hi <span class="aiba-nm">' + USER + '</span>, here’s what I found for your store.</h1>' +
      // Input right under the heading, so the page reads as a chat first (pinned-bottom read like a blog on 12/17)
      '<div class="aiba-col aiba-op-ask">' + box('e.g. ' + EXAMPLES[0], leftLine()) + '</div>' +
      // Guide chips right under the input (at the bottom they were easy to miss)
      '<div class="aiba-chips aiba-op-chips">' + chips.map(c => '<button class="aiba-chip" type="button" data-chip="' + c.k + '">' + svg(ICON[c.k]) + c.t + '<span class="aiba-tip" role="tooltip">' + c.d + '</span></button>').join('') +
      '<button class="aiba-chip aiba-op-t10" type="button" data-chip="trend">' + svg(ICON.trend) + 'This week’s Top 10 trends</button></div>' +
      first + second;
  }
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-opening">' + `
.aiba-home h1.aiba-op-h1{font-size:34px}
.aiba-home .aiba-op{display:flex;flex-direction:column;gap:14px;padding:22px 24px;border:1px solid #e6e3dd;border-radius:18px;background:#fff;box-shadow:0 18px 40px -30px rgba(0,0,0,.25);text-align:left}
.aiba-home .aiba-op-hd{display:flex;flex-direction:column;gap:6px}
.aiba-home .aiba-op-hd em{font:500 11px var(--m);font-style:normal;letter-spacing:.5px;text-transform:uppercase;color:var(--aiba-ink)}
.aiba-home .aiba-op h2{margin:0;font:450 24px/1.3 var(--s);letter-spacing:-.4px;color:#0a0a0a}
.aiba-home .aiba-op h2 b{font-weight:500;font-style:italic;color:var(--aiba-ink)}
.aiba-home .aiba-op h3{margin:0;font:500 17px var(--g);color:#0a0a0a}
.aiba-home .aiba-op-hd p{margin:0;font-size:13px;color:#8a8a8a}
.aiba-home .aiba-op-cols{display:grid;grid-template-columns:1fr 1fr;gap:6px 18px}
.aiba-home .aiba-op-cols h4{display:flex;align-items:center;gap:6px;margin:0 0 4px;font:600 12px var(--g);color:#171717}
.aiba-home .aiba-op-cols h4 i{width:8px;height:8px;border-radius:50%;background:var(--aiba)}.aiba-home .aiba-op-cols .nw h4 i{background:#d4a017}
.aiba-home .aiba-op-row{display:grid;grid-template-columns:34px minmax(0,1fr) auto;align-items:center;gap:10px;width:100%;padding:6px;border:0;border-radius:10px;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:background .15s}
.aiba-home .aiba-op-row:hover{background:#f4faf9}
.aiba-home .aiba-op-row img{width:34px;height:44px;border-radius:5px;object-fit:cover}
.aiba-home .aiba-op-row b{display:block;font-size:13.5px;font-weight:500;color:#0a0a0a}
.aiba-home .aiba-op-row small{display:block;font-size:11.5px;color:#8a8a8a;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home .aiba-op-row em{font:500 12px var(--m);font-style:normal;color:var(--aiba-ink)}
.aiba-home .aiba-op-ft{padding-top:4px;border-top:1px solid #f1efea}
.aiba-home .aiba-op-go{align-self:flex-start;margin-top:4px;padding:0;border:0;background:none;font:500 13.5px var(--g);color:var(--aiba-ink);cursor:pointer}
.aiba-home .aiba-op-go:hover{text-decoration:underline;text-underline-offset:3px}
.aiba-home .aiba-op2{padding:18px 22px;box-shadow:none}
.aiba-home .aiba-op-pick{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:18px;align-items:start}
.aiba-home .aiba-op-ims{display:grid;grid-template-columns:repeat(4,1fr);gap:6px}
.aiba-home .aiba-op-pick.big{grid-template-columns:minmax(0,1.25fr) minmax(0,1fr)}
.aiba-home .aiba-op-ims button{padding:0;border:0;background:#f3f3f3;border-radius:8px;overflow:hidden;cursor:pointer;aspect-ratio:3/4}
.aiba-home .aiba-op-ims img{width:100%;height:100%;object-fit:cover;transition:transform .35s}.aiba-home .aiba-op-ims button:hover img{transform:scale(1.05)}
.aiba-home .aiba-op-tx{display:flex;flex-direction:column;gap:8px}
.aiba-home .aiba-op-tx strong{font:500 22px/1.2 var(--s);color:#0a0a0a}.aiba-home .aiba-op-tx strong span{font:500 13px var(--m);color:var(--aiba-ink)}
.aiba-home .aiba-op-tx ul{margin:0;padding:0 0 0 16px;display:flex;flex-direction:column;gap:4px;font-size:13px;color:#525252}
.aiba-home .aiba-op-tx ul b{font-weight:500;color:#171717}
.aiba-home .aiba-op-oth{display:flex;flex-wrap:wrap;align-items:center;gap:6px;margin-top:2px}
.aiba-home .aiba-op-oth span{font-size:11.5px;color:#a3a3a3}
.aiba-home .aiba-op-oth button{padding:5px 10px;border:1px solid #e6e3dd;border-radius:99px;background:#fff;font:500 12px var(--g);color:#262626;cursor:pointer}
.aiba-home .aiba-op-oth button:hover{border-color:#cde6e5;background:#f7fbfb}.aiba-home .aiba-op-oth em{font:500 11px var(--m);font-style:normal;color:var(--aiba-ink)}
.aiba-home .aiba-op-ask{margin:-4px 0 0}
.aiba-home .aiba-op-chips{margin:-6px 0 10px}
` + '</style>');
  let variant = 'a';
  try { variant = localStorage.getItem('aibaHomeVariant') || 'a'; } catch (e) { /* storage blocked */ }
  if (!/^[abcd]$/.test(variant)) variant = 'a'; // c = 필터형 (Etsy style), drawn by aiba/agent-c.js; d = 검색창 옆 버튼 + 오른쪽 패널 (aiba/agent-d.js), full page shares C's layout
  let chat = null; // { text, from }
  let left = LIMIT;
  let typer = null;

  function side() {
    return '<aside><button class="aiba-new" type="button" data-act="new">' + svg('<path d="M12 5v14M5 12h14"/>', 16) + 'New chat</button>' +
      '<h6>History</h6>' + HISTORY.map(h => '<a class="aiba-hist' + (chat && (chat.title || chat.text) === h ? ' on' : '') + '" data-hist="' + esc(h) + '">' + esc(h) + '</a>').join('') +
      '<p class="aiba-disc">Beta · Suggestions are based on FASHIONGO data and may not always be accurate.</p></aside>';
  }
  function box(placeholder, leftText) {
    return '<form class="aiba-box" data-act="ask"><label for="aiba-q" style="position:absolute;left:-9999px">Ask the AI Buying Agent</label>' +
      '<textarea id="aiba-q" rows="2" placeholder="' + esc(placeholder) + '"' + (left ? '' : ' disabled') + '></textarea>' +
      '<div class="aiba-boxbar"><span class="aiba-left">' + leftText + '</span><button class="aiba-send" type="submit" aria-label="Send"' + (left ? '' : ' disabled') + '>' + svg(ICON.up, 18) + '</button></div></form>';
  }
  const leftLine = () => left ? left + ' of ' + LIMIT + ' questions left today' : "You've used today's " + LIMIT + ' questions. They reset at midnight PT.';

  function homeA() {
    return '<div class="aiba-hero" aria-hidden="true">' + A.mark(34) + '</div>' +
      '<h1>Hi <span class="aiba-nm">' + USER + '</span>, let’s find what sells in your store.</h1>' +
      '<p class="aiba-sub">Ask anything about sourcing, or start with a guide below.</p>' +
      '<div class="aiba-col">' + box(EXAMPLES[0], leftLine()) + '</div>' +
      '<div class="aiba-chips">' + CHIPS.map(c => '<button class="aiba-chip" type="button" data-chip="' + c.k + '">' + svg(ICON[c.k]) + c.t + '<span class="aiba-tip" role="tooltip">' + c.d + '</span></button>').join('') + '</div>' +
      '<section class="aiba-wide aiba-card aiba-trends" aria-labelledby="aiba-t10"><div class="aiba-cardhd"><div><h2 id="aiba-t10">Top 10 <em>trends</em></h2><p>Wholesale orders vs. previous 4 weeks · Sample data</p></div><span class="aiba-hint">Pick a keyword to see styles for your store</span></div>' +
      '<ol class="aiba-tlist">' + TRENDS.map((t, i) => '<li class="aiba-trow' + (t[1] < 0 ? ' aiba-neg' : '') + '" data-kw="' + esc(t[0]) + '" tabindex="0" style="animation-delay:' + (i * 40) + 'ms"><span class="aiba-rk">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<span class="aiba-th"><img src="' + img(t) + '" alt="" loading="lazy"></span><span class="aiba-kw">' + esc(t[0]) + (t[1] < 0 ? '<span class="aiba-cool">Cooling</span>' : '') + '</span>' +
        '<span class="aiba-bar"><i style="width:' + Math.max(8, Math.abs(t[1]) / 38 * 100) + '%;animation-delay:' + (i * 60) + 'ms"></i></span><span class="' + (t[1] < 0 ? 'aiba-down' : 'aiba-up') + '">' + (t[1] < 0 ? '▼' : '▲') + Math.abs(t[1]) + '%</span></li>').join('') + '</ol></section>';
  }
  // B · 신뢰감: data-desk layout (left: question + 4 guides, right: Top 10 leaderboard). Sans heading, little copy:
  // service descriptions live in hover titles, the method note is one line.
  function homeB() {
    const max = Math.max(...TRENDS.map(t => Math.abs(t[1])));
    // Hover preview: the bar gives way to the styles leading the trend and its supply band (no row height change)
    const peek = t => {
      const ids = ((A._kw || {})[t[0]] || []).slice(0, 4);
      return '<span class="aiba-bhv" aria-hidden="true"><span class="aiba-bims">' + ids.map((id, j) => '<img src="' + pimg(id) + '" alt="" loading="lazy" style="transition-delay:' + (j * 40) + 'ms">').join('') + '</span>' +
        '<small>' + (A._vendors ? A._vendors(t[3]) : '') + '<br><span>See styles →</span></small></span>';
    };
    return '<div class="aiba-b2"><div class="aiba-b2l">' +
      '<h1>Hi <span class="aiba-nm">' + USER + '</span>, what are you buying this season?</h1>' +
      '<p class="aiba-bsrc">' + svg(ICON.db, 14) + 'From FASHIONGO wholesale data, updated daily</p>' +
      box('e.g. ' + EXAMPLES[0], leftLine()) +
      '<div class="aiba-btiles">' + CHIPS.map(c => '<button class="aiba-btile" type="button" data-chip="' + c.k + '" title="' + esc(c.d) + '"><i>' + svg(ICON[c.k], 18) + '</i>' + c.t + '<s aria-hidden="true">→</s></button>').join('') + '</div></div>' +
      '<section class="aiba-bt10" aria-labelledby="aiba-t10"><div class="aiba-bt10h"><h2 id="aiba-t10">Top 10 <em>trends</em></h2><span>Order growth, last 4 weeks</span></div><ol>' +
      TRENDS.map((t, i) => '<li class="aiba-brow' + (t[1] < 0 ? ' aiba-neg' : '') + '" data-kw="' + esc(t[0]) + '" tabindex="0" style="animation-delay:' + (i * 40) + 'ms"><span class="aiba-rk">' + String(i + 1).padStart(2, '0') + '</span>' +
        '<img src="' + img(t) + '" alt="" loading="lazy"><span class="aiba-kw">' + esc(t[0]) + (t[1] < 0 ? '<span class="aiba-cool">Cooling</span>' : '') + '</span>' +
        '<span class="aiba-bcell"><b><i style="width:' + Math.max(6, Math.round(Math.abs(t[1]) / max * 100)) + '%;animation-delay:' + (i * 70) + 'ms"></i></b>' + peek(t) + '</span><em>' + (t[1] < 0 ? '▼' : '▲') + Math.abs(t[1]) + '%</em></li>').join('') + '</ol>' +
      '<p class="aiba-bt10f">Same for every buyer during the beta · Sample data</p></section></div>';
  }
  function chatView() {
    const ext = A.answer && A.answer(chat); // aiba/agent-trend.js and later answer files render the thread
    if (ext) return ext;
    return '<div class="aiba-col"><div class="aiba-me">' + esc(chat.text) + '</div>' + (FROM[chat.from] ? '<div class="aiba-from">' + FROM[chat.from] + '</div>' : '') +
      '<div class="aiba-ai"><span class="aiba-ic">' + A.mark(22, 'aiba-think') + '</span><span class="aiba-dots" aria-label="Thinking"><span></span><span></span><span></span></span></div>' +
      '<div class="aiba-note"><b>Prototype notes</b> · The answer screen (text + product cards, Add to Cart·Favorite, Was this helpful?) goes here in the next round of work. ' +
      'Click New chat to return to Agent home; click the logo or a GNB menu to return to regular pages.</div></div>';
  }

  function render() {
    clearInterval(typer);
    // 2 필터형 and 3 도우미형 have no full-screen start. The agent page only shows a thread (2: results of a home module search,
    // 3: "See all" from the panel). Without one, back to the main page (2: to its home module, aiba/agent-c.js).
    if ((variant === 'c' || variant === 'd') && !chat && location.hash === '#aiba') {
      if (variant === 'c') A._toChm = true;
      location.replace(location.pathname + location.search + '#home'); return;
    }
    const vc = (variant === 'c' || variant === 'd') && A.cView; // 시안 C has its own layout (aiba/agent-c.js)
    view.innerHTML = vc ? A.cView(chat) : '<div class="aiba-home ' + 'aiba-v' + variant + '">' + side() + '<div class="aiba-main">' + (chat ? chatView() : brandTop() + (startMode !== 'cur' ? homeP() : variant === 'b' ? homeB() : homeA())) + '</div></div>';
    sw.hidden = false;
    sw.innerHTML = (vc ? '' : (A.dockRows || []).map(f => f(chat)).join('')) + A.vRows(variant, 'data-v');
    requestAnimationFrame(fitDock);
    if (!chat && !vc) startA(); // typing examples in the input on every start screen
  }

  // Keep the follow-up box clear of the bottom-right prototype panel: shorten it on the right when they would touch.
  function fitDock() {
    const f = view.querySelector('.aiba-follow form');
    if (!f || sw.hidden) return;
    const pinned = !!f.closest('.aiba-op-ask'); // the pinned start-screen input is width:100%, so shrink its width instead of a margin
    f.style.marginRight = ''; f.style.width = '';
    const over = f.getBoundingClientRect().right - (sw.getBoundingClientRect().left - 16);
    if (over > 0) { if (pinned) f.style.width = 'calc(100% - ' + Math.ceil(over) + 'px)'; else f.style.marginRight = Math.ceil(over) + 'px'; }
  }
  window.addEventListener('resize', fitDock);

  // Variant A: eyes follow the cursor, the robot reacts while typing, example prompts type themselves.
  function startA() {
    const hero = view.querySelector('.aiba-hero svg');
    const eyes = hero && hero.querySelector('.aiba-eyes');
    if (eyes) {
      const g = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      eyes.replaceWith(g); g.appendChild(eyes); hero._look = g;
    }
    const ta = view.querySelector('#aiba-q');
    let ex = 0, pos = EXAMPLES[0].length, back = false, hold = 18;
    typer = setInterval(() => {
      if (!view.classList.contains('on') || !ta || document.activeElement === ta || ta.value) return;
      const s = EXAMPLES[ex];
      if (hold > 0) { hold--; return; }
      if (!back) { pos++; if (pos >= s.length) { back = true; hold = 22; } }
      else { pos -= 2; if (pos <= 0) { back = false; ex = (ex + 1) % EXAMPLES.length; pos = 0; hold = 4; } }
      ta.placeholder = EXAMPLES[ex].slice(0, Math.max(0, pos));
    }, 55);
    if (ta) {
      let t;
      ta.addEventListener('input', () => { if (!hero) return; hero.classList.add('aiba-think'); clearTimeout(t); t = setTimeout(() => hero.classList.remove('aiba-think'), 700); });
      ta.addEventListener('focus', () => { ta.placeholder = EXAMPLES[ex]; });
    }
  }
  document.addEventListener('mousemove', e => {
    const hero = view.classList.contains('on') && view.querySelector('.aiba-hero svg');
    if (!hero || !hero._look) return;
    const r = hero.getBoundingClientRect();
    const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
    const d = Math.hypot(dx, dy) || 1, k = Math.min(1, d / 260);
    hero._look.setAttribute('transform', 'translate(' + (dx / d * 1.3 * k).toFixed(2) + ' ' + (dy / d * 1.1 * k).toFixed(2) + ')');
  });

  // Screen history inside the agent: Back returns to the screen before (another conversation or Agent home);
  // with nothing before it, a conversation opened from a FASHIONGO page (search box, PDP) goes back to that page.
  const past = [];
  function go(next) { if (next !== chat) past.push(chat); chat = next; render(); window.scrollTo(0, 0); }
  function back() {
    if (past.length) { chat = past.pop(); render(); window.scrollTo(0, 0); return; }
    if (chat && (chat.from === 'search' || chat.from === 'main' || chat.from === 'item') && history.length > 1) { history.back(); return; }
    chat = null; render(); window.scrollTo(0, 0);
  }
  function start(text, from, kw, svc, sel) {
    if (!text) return;
    if (from !== 'search' && from !== 'history') { if (!left) return; left--; }
    const c = { text: text, from: from, kw: kw || '', svc: svc || '', sel: sel || '' };
    remember(c);
    go(c);
  }
  function remember(c) {
    const title = c.kw ? c.kw + ' trends' : c.text;
    c.title = title;
    if (!THREADS[title]) { THREADS[title] = c; const i = HISTORY.indexOf(title); if (i >= 0) HISTORY.splice(i, 1); HISTORY.unshift(title); }
    else THREADS[title] = c;
  }
  // Buyers never see absolute platform numbers (order counts, exact vendor counts): small numbers read as weak demand,
  // large ones expose FASHIONGO volume. Vendor counts are shown in 50-wide bands ("250+ vendors"); orders only as growth % and relative bars.
  A._vendors = n => (Math.floor(n / 50) * 50 || 50) + '+ vendors';
  // Shared with answer files (aiba/agent-trend.js)
  A._trends = TRENDS;
  A._img = img;
  A._rerender = () => render();
  A._chat = () => chat;
  A._useQuestion = () => { if (!left) return false; left--; return true; };
  A._questionsLeft = () => left;
  A._leftLine = () => leftLine();

  // 시안 D's drawer hands over its whole thread (turns included) when the buyer opens the full page
  // Prototype options, by research pattern (aiba/agent-c.js home panel uses the same rows):
  // 1 전면형 (Alibaba): full-screen agent, layouts A 대화 중심 · B 데이터 중심 (stored as 'a' / 'b')
  // 2 필터형 (Etsy): main page module + filter results ('c', aiba/agent-c.js)
  // 3 도우미형 (Faire · Macy's): side panel, product page and product card asks ('d', aiba/agent-d.js)
  A.vRows = function (v, attr) {
    let lay = 'a'; try { lay = localStorage.getItem('aibaLayout1') || 'a'; } catch (e) { /* storage blocked */ }
    const p1 = /^[ab]$/.test(v); if (p1) lay = v;
    const b = (val, label, on, tip) => '<button type="button" ' + attr + '="' + val + '" class="' + (on ? 'on' : '') + '" aria-pressed="' + on + '"' + (tip ? ' title="' + tip + '"' : '') + '>' + label + '</button>';
    return (p1 ? '<div class="aiba-vrow" role="group" aria-label="Full-screen layouts"><span>Full screen</span>' + b('a', 'A Chat-first', v === 'a', 'Centered input + question chips + trend list') + b('b', 'B Data-first', v === 'b', 'Questions · guide on the left + Top 10 ranking on the right') + '</div>' : '') +
      '<div class="aiba-vrow" role="group" aria-label="Prototype design options"><span>Prototype design options</span>' + b(lay, '1 Full screen (Alibaba)', p1) +
      b('c', '2 Filter style (Etsy)', v === 'c') + b('d', '3 Assistant style (Faire·Macy’s)', v === 'd') + '</div>';
  };
  // Changing the option (1 · 2 · 3) mid-demo starts over: conversations cleared, panels closed, back to the top of the main page.
  // Switching layout A ↔ B inside option 1 keeps the screen, so the two layouts can be compared on the same conversation.
  const grp = v => (/^[ab]$/.test(v || 'a') ? '1' : v);
  A.setVariant = function (v) {
    let was = 'a'; try { was = localStorage.getItem('aibaHomeVariant') || 'a'; } catch (e) { /* storage blocked */ }
    try { localStorage.setItem('aibaHomeVariant', v); if (/^[ab]$/.test(v)) localStorage.setItem('aibaLayout1', v); } catch (e) { /* storage blocked */ }
    const restart = grp(was) !== grp(v);
    if (restart) { chat = null; past.length = 0; if (A._dReset) A._dReset(); }
    if (A.dPaint) A.dPaint();
    (A._variantHooks || []).forEach(f => f(v));
    if (restart) {
      if (window.closeAll) window.closeAll();
      if ((location.hash || '#home') !== '#home') location.hash = 'home';
      window.scrollTo(0, 0);
    }
  };
  A.openChat = function (c) {
    past.length = 0; chat = c; remember(c);
    if (location.hash === '#aiba') show(); else location.hash = 'aiba';
  };
  A.openAgent = function (text, from) {
    past.length = 0;
    chat = text ? { text: text, from: from || '', kw: '', svc: '' } : null;
    if (chat) remember(chat);
    if (location.hash === '#aiba') show(); else location.hash = 'aiba';
  };
  // From the main page trending ranking (aiba/home-trending.js): open that trend; Back returns to the main page
  A.openTrend = function (kw) {
    if (!left) { A.openAgent('', 'main'); return; }
    left--; past.length = 0;
    chat = { text: 'Show me ' + kw + ' styles for my store', from: 'main', kw: kw, svc: '' };
    remember(chat);
    if (location.hash === '#aiba') show(); else location.hash = 'aiba';
  };
  function show() {
    render();
    document.querySelectorAll('.view').forEach(e => e.classList.toggle('on', e === view));
    window.scrollTo(0, 0);
  }
  const ret = document.createElement('div');
  ret.className = 'aiba-ret';
  ret.hidden = true;
  const pdpView = document.getElementById('v-item');
  if (pdpView) pdpView.prepend(ret);
  ret.addEventListener('click', e => { if (e.target.closest('button')) location.hash = 'aiba'; });
  A.onRoute(r => {
    if (r === 'item' && ret.dataset.from) {
      ret.innerHTML = '<button type="button">' + svg('<path d="M19 12H5M11 18l-6-6 6-6"/>', 18) + 'Back to AI Buying Agent</button>' + (chat ? '<span>' + esc(chat.title || chat.text) + '</span>' : '');
      ret.hidden = false;
    } else if (r !== 'item') { ret.hidden = true; delete ret.dataset.from; }
    if (r === 'aiba') { // the home panel (aiba/agent-c.js) may have changed the option since load
      try { const v = localStorage.getItem('aibaHomeVariant'); if (/^[abcd]$/.test(v || '')) variant = v; } catch (e) { /* storage blocked */ }
      show();
    } else { view.classList.remove('on'); sw.hidden = true; clearInterval(typer); }
  });

  view.addEventListener('click', e => {
    const t = e.target;
    if (t.closest('[data-act="back"]')) { back(); return; }
    if (t.closest('[data-act="new"]')) { if (chat) go(null); return; }
    const h = t.closest('[data-hist]'); if (h) { if (THREADS[h.dataset.hist]) go(THREADS[h.dataset.hist]); else start(h.dataset.hist, 'history'); return; }
    if (t.closest('[data-item]')) ret.dataset.from = '1'; // a product opened from the agent shows "Back to AI Buying Agent" on the PDP
    const c = t.closest('[data-chip]'); if (c) { start(CHIPS.find(x => x.k === c.dataset.chip).p, 'chip', '', c.dataset.chip, c.dataset.sel); return; }
    const k = t.closest('[data-kw]'); if (k && !k.closest('.aiba-thread')) { start('Show me ' + k.dataset.kw + ' styles for my store', 'trend', k.dataset.kw); }
  });
  view.addEventListener('keydown', e => {
    const k = e.target.closest && e.target.closest('[data-kw]');
    if (k && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); k.click(); }
    if (e.target.id === 'aiba-q' && e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); e.target.form.requestSubmit(); }
  });
  view.addEventListener('submit', e => {
    if (!e.target.matches('[data-act="ask"]')) return; // other forms (thread follow-up) handle themselves
    e.preventDefault();
    const ta = view.querySelector('#aiba-q');
    start(ta.value.trim(), 'home');
  });
  sw.addEventListener('click', e => {
    const b = e.target.closest('[data-v]'); if (!b) return;
    variant = b.dataset.v;
    A.setVariant(variant);
    render();
  });
})();
