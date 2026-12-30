/* AIBA · Trending Now answers (direction doc: "Trending Now 전체 흐름"; PM canvas boards Trend-Keyword, Trend-Products).
   Flow: Trending Now chip → this week's Top 10 as a message → pick a keyword → styles leading demand (product cards)
   → "Recommend from your recent sourcing?" → Yes: your past order + similar styles (your vendor first, then others).
   Product cards follow the FASHIONGO listing card (price, name, colors, vendor, rating · minimum, promo, FG Free Shipping)
   from the base catalog (byId): image or name opens the existing PDP, hover shows Quick Shop (color + prepack quantity →
   base bag), the heart is the base favorite. Filters narrow a list without using a question. A follow-up that names a
   trend opens it, "under $N" narrows the last trend, anything else gets the "can't answer yet" reply that points back
   to the guide services. Answers wait ~0.7 s behind the thinking robot. All numbers are sample data.
   Hooks into aiba/agent-home.js through AIBA.answer(chat) and AIBA._rerender / _useQuestion / _trends. */
(function () {
  const A = window.AIBA;

  // Sample records for images the base catalog has none for. Added to byId so the base PDP can open them.
  const FS = 'FG Free Shipping $300+';
  [['ev1', 14.5, 'Floral Print Boxy Tee & Shorts Set', 'ZENANA', 'FG Free Shipping $500+'], ['ev2', 19.5, 'Ruffle Hem Babydoll Mini Dress', 'Blanc Clothing'],
    ['ev3', 26, 'Sheer Ruffle Sleeve Satin Top', 'ARA USA', FS], ['ev4', 18.5, 'Floral Print Top & Flared Mini Skirt Set', 'Amour Distingue'],
    ['hero_p1', 12.9, 'Contrast Trim Knit Tank', 'Ruri & Ruda'], ['hero_p2', 22.5, 'Polka Dot Lace Hem Mini Dress', 'Blanc Clothing'],
    ['hero_p3', 23.75, 'Satin Bias Midi Skirt', 'LE LIS', FS], ['hero_p4', 19.8, 'Scarf Print Bow Neck Dress', 'Skylar Rose', FS],
    ['hero_p5', 13.9, 'Fringe Hem Knit Tank', 'Forte', FS], ['hero_p6', 19.5, 'High Rise Wide-leg Trousers', 'Galita'],
    ['fv2', 24.9, 'Floral Embroidered Bomber Jacket', 'Divina Moda', FS], ['fv3', 21.4, 'Satin Midi Skirt', 'Skylar Rose', FS],
    ['spot2', 17.25, 'Puff Sleeve Eyelet Mini Dress', 'TRESSER', FS], ['spot4', 22, 'Jacquard Puff Sleeve Mini Dress', 'Fancy Dream USA', FS],
    ['land5', 29, 'Linen Blend Shirt & Pants Set', 'Galita'], ['land6', 32.5, 'Oversized Linen Blend Jacket', 'Metamorphosis Girl'],
    ['land7', 26.4, 'Satin Button-down Shirt & Pants Set', 'LE LIS', FS], ['cat4', 28, 'Quilted Collar Jacket', 'Forte', FS],
    ['cat8', 16.75, 'Relaxed Crewneck Knit Sweater', 'SHEWIN INC.'], ['vl1', 24, 'Wide-leg Denim Jeans', 'VERVET by Flying Monkey'],
    ['vl3', 15.9, 'Oversized Linen Button-down Shirt', 'Ruri & Ruda'], ['edit3', 18.6, 'Off-shoulder Knit Top', 'Ruri & Ruda']
    // High-resolution photos (img/hq*.jpg) for the large AIBA cards: seasons, covers, Top 10 keyword picks
  ].concat([['hq1', 18.5, 'Sequin Star Embellished Cami Top', 'Skylar Rose', 'FG Free Shipping $300+'], ['hq2', 16.5, 'Lace Ruffle Button-front Blouse', 'LE LIS', 'FG Free Shipping $300+'],
    ['hq3', 15.9, 'Red Stripe Knit Cardigan', 'LE LIS', 'FG Free Shipping $300+'], ['hq4', 17.5, 'Lace Hem Chunky Knit Sweater', 'Ruri & Ruda'],
    ['hq5', 28.5, 'Zip-up Knit Jacket & Pants Set', 'Blanc Clothing'], ['hq6', 19.8, 'Scalloped Knit Sweater & Midi Skirt Set', 'Ruri & Ruda', 'FG Free Shipping $300+'],
    ['hq8', 18.9, 'Fair Isle Cable Knit Turtleneck Sweater', 'Galita'], ['hq9', 13.5, 'Pink Stripe Button-down Shirt', 'Blanc Clothing', 'FG Free Shipping $300+'],
    ['hq10', 19.5, 'Linen Blend Wrap Vest & Pants Set', 'Forte', 'FG Free Shipping $300+'], ['hq11', 17.9, 'Ruffle Sleeve Blouse with Vest', 'Divina Moda'],
    ['hq12', 34.5, 'Wool Blend Long Coat', 'Aiwee'], ['hq13', 18.5, 'Button-front Knit Midi Dress', 'Skylar Rose', 'FG Free Shipping $300+'],
    ['hq14', 8.5, 'Zebra Print Fuzzy Beret', 'Wona Trading Inc.', 'FG Free Shipping $300+']]).forEach(r => { if (!byId[r[0]]) byId[r[0]] = { id: r[0], img: 'img/' + r[0] + '.jpg', price: r[1], name: r[2], vendor: r[3], ship: r[4] || '' }; });
  if (byId.hq6) byId.hq6.imgs = ['img/hq6.jpg', 'img/hq7.jpg']; // second photo: arrows on hover, like the listing
  // More high-resolution styles (several photos each: arrows on hover). Colors as swatches.
  [['am1', 18.5, 'Americana Star Stripe Knit Sweater', 'LE LIS', 'FG Free Shipping $300+', 2, ['#b22a2a', '#1c2340', '#f1e6cf']],
    ['ls1', 14.5, 'Stripe Tee & Shorts Lounge Set', 'ZENANA', 'FG Free Shipping $300+', 3, ['#f3dc84', '#d9a3a0', '#9fb7d6']],
    ['ls2', 14.9, 'Ribbed Stripe Tee & Shorts Set', 'Galita', '', 1, ['#d9a3a0', '#f3dc84']],
    ['pd1', 15.9, 'Polka Dot Fitted Long Sleeve Tee', 'LE LIS', 'FG Free Shipping $300+', 1, ['#f6f4ef', '#222', '#4a322b']],
    ['pd2', 16.5, 'Polka Dot Boat Neck Knit Top', 'Blanc Clothing', 'FG Free Shipping $300+', 5, ['#6e1a2b', '#222', '#4a322b', '#f6f4ef']],
    ['pd3', 15.5, 'Dotted Long Sleeve Crew Top', 'Ruri & Ruda', '', 1, ['#4a322b', '#6e1a2b']],
    ['pd4', 15.9, 'Polka Dot Slim Knit Top', 'Skylar Rose', 'FG Free Shipping $300+', 1, ['#222', '#f6f4ef'], 19.9],
    ['hd1', 19.5, 'Metallic Ruched Halter Mini Dress', 'Skylar Rose', 'FG Free Shipping $300+', 4, ['#8a5a3c', '#5f6b3a', '#c9a24a', '#6e1a2b']],
    ['hd2', 18.9, 'Shimmer Plunge Halter Mini Dress', 'Blanc Clothing', 'FG Free Shipping $300+', 4, ['#5f6b3a', '#8a5a3c']],
    ['hd3', 21.5, 'Gold Ruched Halter Party Dress', 'Divina Moda', '', 4, ['#c9a24a', '#8a5a3c'], 26.9],
    ['hd4', 17.5, 'Ruched Halter Bodycon Mini Dress', 'Galita', 'FG Free Shipping $300+', 4, ['#6e1a2b', '#222']]
  ].forEach(r => { if (byId[r[0]]) return; byId[r[0]] = { id: r[0], img: 'img/' + r[0] + '.jpg', price: r[1], name: r[2], vendor: r[3], ship: r[4], sw: r[6], hi: true,
    imgs: Array.from({ length: r[5] }, (_, i) => 'img/' + r[0] + (i ? '-' + (i + 1) : '') + '.jpg') }; if (r[7]) byId[r[0]].was = r[7]; });
  ['hq1', 'hq2', 'hq3', 'hq4', 'hq5', 'hq6', 'hq8', 'hq9', 'hq10', 'hq11', 'hq12', 'hq13', 'hq14'].forEach(id => { if (byId[id]) byId[id].hi = true; });
  if (byId.ls1) byId.ls1.imgs.push('img/ls2.jpg');

  // Styles leading each trend, by demand (sample)
  const KW = { // high-resolution styles only (img/hq*, am*, ls*, pd*, hd*)
    'Mini dresses': ['hd1', 'hd4', 'hd2', 'hd3'],
    'Polka dots': ['pd2', 'pd1', 'pd4', 'pd3'],
    'Lounge sets': ['ls1', 'ls2', 'hq6', 'hq5'],
    'Metallics': ['hq1', 'hd3', 'hd1', 'hd2'],
    'Stripes': ['am1', 'hq3', 'hq9', 'ls2'],
    'Linen sets': ['hq10', 'hq5', 'ls1'],
    'Lace & ruffles': ['hq2', 'hq11', 'hq4'],
    'Cozy knits': ['hq8', 'hq4', 'hq6', 'hq13', 'am1'],
    'Statement tops': ['hq11', 'hq1', 'am1', 'pd2'],
    'Outerwear': ['hq12', 'hq5']
  };
  const PREORDER = new Set(['dr1', 'land6', 'tp2', 'st6', 'hd3', 'hq12']);
  const PAST = { id: 'hq3', when: 'Sep 2026' }; // the buyer's past order used for "recent sourcing" (sample)
  const MY_VENDOR = 'LE LIS';
  const SVC_NAME = { season: 'Seasonal Picks', budget: 'Budget Planner', recent: 'Based on recent sourcing' };

  const css = `
.aiba-home .aiba-thread{width:100%;max-width:960px;display:flex;flex-direction:column;gap:18px;padding-bottom:8px}
.aiba-home .aiba-thread .aiba-me{font-size:14px}
.aiba-home .aiba-msg{display:flex;gap:12px;align-items:flex-start;animation:aibaIn .35s cubic-bezier(.2,.8,.2,1) both}
@keyframes aibaIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}
.aiba-home .aiba-msg>.aiba-ic{flex:none;width:32px;height:32px;border-radius:10px;background:linear-gradient(180deg,#fff,#eef8f7);border:1px solid #dcefee;color:var(--aiba-ink);display:grid;place-items:center}
.aiba-home .aiba-mbody{flex:1;min-width:0;display:flex;flex-direction:column;gap:14px;padding-top:5px}
.aiba-home .aiba-mbody>p{margin:0;font-size:15px;line-height:1.6;letter-spacing:-.1px;color:#262626}
.aiba-home .aiba-mbody>p b{font-weight:600;color:#0a0a0a}
.aiba-home .aiba-chatbar{position:sticky;top:0;z-index:6;align-self:stretch;margin:-64px -32px 0;padding:0 24px;border-bottom:1px solid #ece9e3;background:rgba(252,251,248,.9);backdrop-filter:blur(10px);-webkit-backdrop-filter:blur(10px)}
.aiba-home .aiba-chatbar>div{display:flex;align-items:center;gap:6px;height:52px}
.aiba-home .aiba-bk{flex:none;display:inline-flex;align-items:center;gap:6px;height:34px;padding:0 12px 0 8px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 13.5px var(--g);color:#171717;cursor:pointer;transition:border-color .15s,background .15s}
.aiba-home .aiba-bk:hover{border-color:#cde6e5;background:#f3faf9}
.aiba-home .aiba-bsep{width:1px;height:18px;margin:0 6px;background:#e6e3dd}
.aiba-home .aiba-home-back{flex:none;display:inline-flex;align-items:center;gap:6px;height:32px;padding:0 8px;border:0;border-radius:8px;background:transparent;font:500 13.5px var(--g);color:#404040;cursor:pointer;transition:background .15s,color .15s}
.aiba-home .aiba-home-back:hover{background:rgba(0,0,0,.05);color:var(--aiba-ink)}
.aiba-home .aiba-crumb{color:#c9c5bd;font-size:13px}
.aiba-home .aiba-ctitle{min-width:0;padding-left:8px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:13.5px;color:#8a8a8a}
.aiba-home .aiba-back{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;height:32px;padding:0 12px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 12px var(--g);color:#525252;cursor:pointer}
.aiba-home .aiba-back:hover{border-color:#cde6e5;color:var(--aiba-ink)}
.aiba-home .aiba-facts{display:flex;flex-wrap:wrap;gap:6px}
.aiba-home .aiba-facts span{font-size:12px;color:var(--aiba-ink);background:#eef7f6;border-radius:999px;padding:4px 10px}
.aiba-home .aiba-facts span.aiba-g{color:#666;background:#f3f1ec}
.aiba-home .aiba-kws{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.aiba-home .aiba-kwb{display:grid;grid-template-columns:22px 28px minmax(0,1fr) auto;align-items:center;gap:10px;padding:6px 12px 6px 10px;border:1px solid #ece9e3;border-radius:10px;background:#fff;font:500 13px var(--g);color:#262626;text-align:left;cursor:pointer;transition:border-color .15s,background .15s}
.aiba-home .aiba-kwb:hover{border-color:#cde6e5;background:#f7fbfb}
.aiba-home .aiba-kwb img{width:28px;height:36px;border-radius:4px;object-fit:cover;background:#f3f3f3}
.aiba-home .aiba-kwb .aiba-rk{font:500 11px var(--m);color:#b5b5b5}
.aiba-home .aiba-kwb span:nth-child(3){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home .aiba-bar2{display:flex;flex-wrap:wrap;align-items:center;gap:6px}
.aiba-home .aiba-bar2 .aiba-cnt{margin-right:auto;font-size:12px;color:#8a8a8a}
.aiba-home .aiba-f{height:30px;padding:0 12px;border:1px solid #e6e3dd;border-radius:999px;background:#fff;font:500 12px var(--g);color:#404040;cursor:pointer;transition:all .15s}
.aiba-home .aiba-f:hover{border-color:#cde6e5}
.aiba-home .aiba-f.on{background:var(--aiba-ink);border-color:var(--aiba-ink);color:#fff}
.aiba-home .aiba-free{font-size:11px;color:#a3a3a3}
.aiba-home .aiba-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:32px 16px}
@media (max-width:1180px){.aiba-home .aiba-grid{grid-template-columns:repeat(3,minmax(0,1fr))}}
.aiba-home .aiba-pc{position:relative;display:flex;flex-direction:column;min-width:0;font-family:Roboto,"Helvetica Neue",Arial,sans-serif;font-size:14px;line-height:20px;color:#333;animation:aibaIn .4s cubic-bezier(.2,.8,.2,1) both}
.aiba-home .aiba-pfig{position:relative}
.aiba-home .aiba-pimg{position:relative;display:block;aspect-ratio:2/3;overflow:hidden;background:#f3f3f3;cursor:pointer}
.aiba-home .aiba-pimg img{display:block;width:100%;height:100%;object-fit:cover}
.aiba-home .aiba-prk{position:absolute;left:8px;top:8px;font:500 11px/1 var(--m);color:#0a0a0a;background:rgba(255,255,255,.92);padding:4px 6px;border-radius:3px}
.aiba-home .aiba-heart{position:absolute;right:10px;top:10px;width:24px;height:24px;padding:0;border:0;background:none;cursor:pointer}
.aiba-home .aiba-heart svg{display:block;fill:rgba(0,0,0,.08);stroke:#fff;stroke-width:1.8}
.aiba-home .aiba-heart.on svg{fill:#e5483f;stroke:#e5483f}
.aiba-home .aiba-qs{position:absolute;left:50%;bottom:16px;transform:translate(-50%,6px);height:32px;padding:0 20px;border:0;border-radius:999px;background:#fff;box-shadow:0 2px 10px rgba(0,0,0,.12);font:500 13px Roboto,"Helvetica Neue",Arial,sans-serif;color:#111;white-space:nowrap;cursor:pointer;opacity:0;transition:opacity .18s,transform .18s}
.aiba-home .aiba-pc:hover .aiba-qs,.aiba-home .aiba-qs:focus-visible{opacity:1;transform:translate(-50%,0)}
.aiba-home .aiba-qs:hover{background:#111;color:#fff}
.aiba-home .aiba-arr{position:absolute;top:50%;width:24px;height:24px;margin-top:-12px;padding:0;border:0;background:rgba(0,0,0,.35);color:#fff;display:grid;place-items:center;cursor:pointer;opacity:0;transition:opacity .18s}
.aiba-home .aiba-arr.l{left:0}.aiba-home .aiba-arr.r{right:0}
.aiba-home .aiba-pc:hover .aiba-arr{opacity:1}
.aiba-home .aiba-pprice{margin-top:10px;font-size:18px;font-weight:700;line-height:26px;color:#111}
.aiba-home .aiba-pprice .off{margin-right:4px;font-weight:500;color:#e5483f}
.aiba-home .aiba-pprice s{margin-left:4px;font-size:11px;font-weight:400;color:#999}
.aiba-home .aiba-pname{display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#333;cursor:pointer}
.aiba-home .aiba-pname:hover{text-decoration:underline}
.aiba-home .aiba-pcl{font-size:12px;color:#666}
.aiba-home .aiba-psw{display:flex;align-items:center;gap:6px;margin:6px 0 4px}
.aiba-home .aiba-psw i{width:16px;height:16px;border-radius:50%;border:1px solid #ddd;box-shadow:inset 0 0 0 2px #fff}
.aiba-home .aiba-psw small{font-size:11px;color:#999}
.aiba-home .aiba-pven{margin-top:8px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.aiba-home .aiba-pven a{color:#333;text-decoration:underline;cursor:pointer}
.aiba-home .aiba-pven em{display:inline-block;margin-left:6px;padding:2px 4px;background:#eee;font:700 8px/1.2 Roboto,Arial,sans-serif;font-style:normal;letter-spacing:.2px;vertical-align:2px;color:#333}
.aiba-home .aiba-prt,.aiba-home .aiba-ppm{font-size:12px;color:#666}.aiba-home .aiba-ppm{color:#333}
.aiba-home .aiba-psh{font-size:12px;color:#6457b4}
.aiba-home .aiba-why{align-self:flex-start;margin-top:8px;font:12px/1.35 var(--g);color:#7a5a00;background:#fbf4dc;border-radius:4px;padding:3px 7px}
.aiba-home .aiba-add{margin-top:6px;height:36px;border:1px solid #0a0a0a;border-radius:8px;background:#0a0a0a;color:#fff;font:500 13px var(--g);cursor:pointer;transition:background .15s,color .15s,border-color .15s}
.aiba-home .aiba-add:hover{background:var(--aiba-ink);border-color:var(--aiba-ink)}
.aiba-home .aiba-add.on{background:#eef7f6;border-color:#bfe0de;color:var(--aiba-ink)}
/* Quick Shop (opens over the page, like the FASHIONGO listing) */
.aiba-qsm{position:fixed;inset:0;z-index:300;display:grid;place-items:center;padding:24px;background:rgba(0,0,0,.45);font:14px/1.45 Roboto,"Helvetica Neue",Arial,sans-serif;color:#333;animation:aibaFade .15s ease}
@keyframes aibaFade{from{opacity:0}}
.aiba-qsm>div{position:relative;display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:28px;width:min(860px,100%);max-height:calc(100vh - 48px);overflow:auto;padding:28px;background:#fff;box-shadow:0 24px 60px rgba(0,0,0,.3)}
.aiba-qsm .x{position:absolute;right:12px;top:12px;width:32px;height:32px;border:0;background:none;font-size:22px;line-height:1;color:#333;cursor:pointer}
.aiba-qsm figure{position:relative;margin:0;aspect-ratio:2/3;background:#f3f3f3}
.aiba-qsm figure img{width:100%;height:100%;object-fit:cover;display:block}
.aiba-qsm .q-v{font-size:14px}.aiba-qsm .q-v a{text-decoration:underline;color:#333;cursor:pointer}
.aiba-qsm h3{margin:6px 0 4px;font-size:20px;font-weight:500;line-height:1.3;color:#111}
.aiba-qsm .q-rt{font-size:12px;color:#666}
.aiba-qsm .q-pr{margin:14px 0 2px;font-size:24px;font-weight:700;color:#111}.aiba-qsm .q-pr small{font-size:13px;font-weight:400;color:#666}.aiba-qsm .q-pr s{margin-left:6px;font-size:13px;font-weight:400;color:#999}
.aiba-qsm .q-lb{margin-top:16px;font-size:12px;font-weight:700;letter-spacing:.3px;text-transform:uppercase;color:#111}.aiba-qsm .q-lb span{margin-left:6px;font-weight:400;text-transform:none;color:#666}
.aiba-qsm .q-sw{display:flex;gap:8px;margin-top:8px}
.aiba-qsm .q-sw button{width:30px;height:30px;border-radius:50%;border:1px solid #ddd;box-shadow:inset 0 0 0 3px #fff;cursor:pointer}
.aiba-qsm .q-sw button.on{border:2px solid #111}
.aiba-qsm .q-pk{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-top:8px;padding:12px 14px;border:1px solid #e5e5e5}
.aiba-qsm .q-pk b{display:block;font-weight:500;color:#111}.aiba-qsm .q-pk span{font-size:12px;color:#666}
.aiba-qsm .q-st{display:flex;align-items:center;border:1px solid #ccc}
.aiba-qsm .q-st button{width:32px;height:32px;border:0;background:#fff;font-size:16px;cursor:pointer}.aiba-qsm .q-st output{min-width:28px;text-align:center;font-weight:500}
.aiba-qsm .q-tot{display:flex;justify-content:space-between;margin-top:14px;font-size:13px;color:#666}.aiba-qsm .q-tot b{font-size:15px;color:#111}
.aiba-qsm .q-add{width:100%;height:46px;margin-top:12px;border:0;background:#111;color:#fff;font:500 15px Roboto,Arial,sans-serif;cursor:pointer}
.aiba-qsm .q-add:hover{background:#333}
.aiba-qsm .q-meta{margin-top:12px;font-size:12px;color:#666}.aiba-qsm .q-meta .sh{color:#6457b4}
.aiba-qsm .q-full{display:inline-block;margin-top:14px;font-size:13px;color:#111;text-decoration:underline;cursor:pointer}
@media (max-width:600px){.aiba-qsm{place-items:end stretch;padding:0}.aiba-qsm>div{grid-template-columns:96px minmax(0,1fr);gap:14px;width:100%;max-height:88vh;padding:20px 16px calc(20px + env(safe-area-inset-bottom));border-radius:16px 16px 0 0}.aiba-qsm figure{align-self:start}.aiba-qsm h3{font-size:16px;padding-right:28px}.aiba-qsm .q-pr{font-size:20px}} /* mobile: bottom sheet, small photo */
body.aiba-dopen .aiba-toast,body.aiba-ddock .aiba-toast{z-index:95} /* above the 도우미형 panel (aiba/agent-d.js) */
.aiba-home .aiba-empty{padding:22px;border:1px dashed #d6d3cc;border-radius:12px;text-align:center;font-size:13px;color:#666}
.aiba-home .aiba-empty button{margin-left:8px}
.aiba-home .aiba-ask2{display:flex;flex-wrap:wrap;align-items:center;gap:10px 14px;padding:16px 18px;border:1px solid #cfe7e5;border-radius:14px;background:linear-gradient(180deg,#f4fbfa,#eef7f6)}
.aiba-home .aiba-ask2 .aiba-ic{flex:none;width:28px;height:28px;border-radius:9px;background:#fff;border:1px solid #d8ecea;color:var(--aiba-ink);display:grid;place-items:center}
.aiba-home .aiba-ask2 p{flex:1 1 300px;margin:0;font-size:14px;font-weight:500;color:#0a0a0a}
.aiba-home .aiba-ask2 small{display:block;margin-top:2px;font-size:12px;font-weight:400;color:#737373}
.aiba-home .aiba-btn{height:36px;padding:0 16px;border-radius:999px;border:1px solid #cfe7e5;background:#fff;font:500 13px var(--g);color:#262626;cursor:pointer}
.aiba-home .aiba-btn.aiba-pri{background:var(--aiba-ink);border-color:var(--aiba-ink);color:#fff}
.aiba-home .aiba-btn:hover{filter:brightness(.97)}
.aiba-home .aiba-past{display:flex;align-items:center;gap:14px;max-width:520px;padding:10px;border:1px solid #ece9e3;border-radius:12px;background:#fff;cursor:pointer}
.aiba-home .aiba-past img{width:56px;height:74px;border-radius:6px;object-fit:cover}
.aiba-home .aiba-past span{display:flex;flex-direction:column;gap:3px;font-size:13px;color:#525252}
.aiba-home .aiba-past em{font:500 10.5px var(--m);font-style:normal;letter-spacing:.6px;text-transform:uppercase;color:#a3a3a3}
.aiba-home .aiba-past b{font-weight:500;color:#0a0a0a}
.aiba-home .aiba-h3{margin:6px 0 -4px;font-size:14px;font-weight:600;color:#0a0a0a}.aiba-home .aiba-h3 span{font-weight:400;color:#8a8a8a}
.aiba-home .aiba-fb{display:flex;flex-wrap:wrap;align-items:center;gap:8px;font-size:13px;color:#525252}
.aiba-home .aiba-fb button.aiba-th{width:32px;height:32px;border:1px solid #e6e3dd;border-radius:50%;background:#fff;display:grid;place-items:center;cursor:pointer;color:#525252}
.aiba-home .aiba-fb button.aiba-th.on{background:#eef7f6;border-color:#bfe0de;color:var(--aiba-ink)}
.aiba-home .aiba-fb .aiba-fbt{color:var(--aiba-ink)}
.aiba-home .aiba-fb .aiba-rs{display:flex;flex-wrap:wrap;gap:6px;flex-basis:100%}
.aiba-home .aiba-svcs{display:flex;flex-wrap:wrap;gap:8px}
.aiba-home .aiba-follow{position:sticky;bottom:0;z-index:4;margin-top:8px;padding:20px 0 14px;background:linear-gradient(180deg,transparent,var(--aiba-bg,#fcfbf8) 34%)}
.aiba-home .aiba-follow form{display:flex;align-items:center;gap:10px;padding:8px 8px 8px 20px;border:1px solid #e6e3dd;border-radius:999px;background:rgba(255,255,255,.96);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 14px 34px -14px rgba(0,0,0,.18)}
.aiba-home .aiba-follow form:focus-within{border-color:rgba(28,154,160,.55);box-shadow:0 0 0 4px rgba(60,176,180,.12),0 14px 34px -14px rgba(28,154,160,.25)}
.aiba-home .aiba-follow input{flex:1;min-width:0;height:36px;border:0;outline:0;background:transparent;font:400 15px var(--g);color:#171717}
.aiba-home .aiba-follow input::placeholder{color:#a3a3a3}
.aiba-home .aiba-follow .aiba-left{margin:8px 0 0 20px}
.aiba-toast{position:fixed;left:50%;bottom:28px;z-index:60;display:flex;align-items:center;gap:14px;padding:12px 16px;border-radius:12px;background:#0a0a0a;color:#fff;font:400 13px Geist,Roboto,sans-serif;box-shadow:0 14px 34px -10px rgba(0,0,0,.4);transform:translate(-50%,12px);opacity:0;pointer-events:none;transition:opacity .2s,transform .2s}
.aiba-toast.on{opacity:1;transform:translate(-50%,0);pointer-events:auto}
.aiba-toast a{color:#8fd6d3;font-weight:500;text-decoration:none}
@media (prefers-reduced-motion:reduce){.aiba-home .aiba-msg,.aiba-home .aiba-pc{animation:none}}`;
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-agent-trend">' + css + '</style>');
  const toast = document.createElement('div');
  toast.className = 'aiba-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);

  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const svg = (p, s) => '<svg width="' + (s || 16) + '" height="' + (s || 16) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>';
  const HEART = '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.5A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>';
  const THUMB = '<path d="M7 10v10H4V10zM7 10l4-7a2 2 0 0 1 2 2v4h5a2 2 0 0 1 2 2.3l-1.2 7A2 2 0 0 1 16.8 20H7"/>';
  const money = n => '$' + n.toFixed(2);
  const trend = kw => A._trends.find(t => t[0] === kw);
  const rankOf = kw => A._trends.findIndex(t => t[0] === kw) + 1;
  const pct = t => (t[1] < 0 ? '▼' : '▲') + Math.abs(t[1]) + '%';
  const findKw = text => { const l = (text || '').toLowerCase(); return Object.keys(KW).find(k => l.includes(k.toLowerCase()) || l.includes(k.toLowerCase().replace(/s$/, ''))); };
  const prod = id => byId[id];
  let seq = 0;
  // Other answer files (aiba/agent-season.js) plug in here
  const R = A.answers = { inits: [], types: {}, clicks: [], follows: [], svc: {} };

  function ai(type, o) { return Object.assign({ id: ++seq, role: 'ai', type: type, pending: true }, o || {}); }
  function me(text, from) { return { id: ++seq, role: 'me', text: text, from: from || '' }; }

  // Build the thread the first time a chat is shown
  function init(chat) {
    const t = { msgs: [], filt: {}, fb: {}, asked: {} };
    for (const f of R.inits) { const r = f(chat); if (r) { t.msgs.push(...r); return t; } }
    const kw = chat.kw || findKw(chat.text);
    if (chat.svc === 'trend') t.msgs.push(me(chat.text), ai('list'));
    else if (chat.svc) return null; // other guide services: not built yet, agent-home shows its note
    else if (chat.kw) t.msgs.push(me('#' + rankOf(kw) + ' ' + kw + ' ' + pct(trend(kw))), ai('kw', { kw: kw }));
    else if (kw) t.msgs.push(me(chat.text, chat.from), ai('kw', { kw: kw }));
    else t.msgs.push(me(chat.text, chat.from), ai('fallback'));
    return t;
  }
  function settle(chat) {
    chat.th.msgs.filter(m => m.pending && !m.timer).forEach(m => {
      m.timer = setTimeout(() => { m.pending = false; if (chat === A._chat()) { A._rerender(); scrollTo(m.id); } }, 750);
    });
  }
  function scrollTo(id) {
    const el = document.querySelector('#v-aiba [data-msg="' + id + '"]');
    if (el && el.getBoundingClientRect().top > window.innerHeight * .55) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  A.answer = function (chat) {
    if (!chat.th) { chat.th = init(chat); if (!chat.th) return null; }
    settle(chat);
    const t = chat.th;
    const left = A._questionsLeft();
    const title = chat.title || chat.text;
    return '<div class="aiba-chatbar"><div><button class="aiba-bk" type="button" data-act="back" aria-label="Back">' + svg('<path d="M19 12H5M11 18l-6-6 6-6"/>', 18) + '<span>Back</span></button>' +
      '<span class="aiba-ctitle" title="' + esc(title) + '">' + esc(title) + '</span></div>' + (A._brandBar ? A._brandBar() : '') + '</div>' +
      '<div class="aiba-thread">' + t.msgs.map(m => m.role === 'me' ? meHtml(m) : aiHtml(chat, m)).join('') +
      '<div class="aiba-follow"><form data-tr-follow><label for="aiba-f" style="position:absolute;left:-9999px">Ask a follow-up</label>' +
      '<input id="aiba-f" autocomplete="off" placeholder="' + (left ? 'Ask a follow-up, e.g. “' + esc(hint(t)) + '”' : "You've used today's questions") + '"' + (left ? '' : ' disabled') + '>' +
      '<button class="aiba-send" type="submit" aria-label="Send"' + (left ? '' : ' disabled') + '>' + svg('<path d="M12 19V5M6 11l6-6 6 6"/>', 18) + '</button></form>' +
      '<p class="aiba-left">' + A._leftLine() + '</p></div></div>';
  };
  A._chat = A._chat || (() => null);
  // Trending Now keyword list: four layouts to compare (prototype dock "Trend list"); same data and clicks in each
  const TLAYS = [['rows', 'List'], ['chart', 'Chart'], ['cards', 'Cards'], ['hero', 'Hero']];
  let tlay = 'rows';
  try { tlay = localStorage.getItem('aibaTrendLayout') || 'rows'; } catch (e) { /* storage blocked */ }
  const num = n => n.toLocaleString('en-US');
  const kwImg = k => { const ids = KW[k[0]] || []; return ids.length ? prod(ids[0]).img : A._img(k); };
  function spark(k, w, h) { // 8 weekly points (sample), rising or falling with the 4-week change
    const seed = [...k[0]].reduce((a, c) => a + c.charCodeAt(0), 0), pts = [];
    for (let i = 0; i < 8; i++) pts.push(50 + k[1] * (i / 7) * 1.2 + ((seed * (i + 3)) % 9) - 4);
    const lo = Math.min(...pts), hi = Math.max(...pts), y = v => (h - 2 - (v - lo) / ((hi - lo) || 1) * (h - 4)).toFixed(1);
    const d = pts.map((v, i) => (i ? 'L' : 'M') + (i * (w - 4) / 7 + 2).toFixed(1) + ' ' + y(v)).join(' ');
    return '<svg class="aiba-spk' + (k[1] < 0 ? ' dn' : '') + '" viewBox="0 0 ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true"><path d="' + d + '"/></svg>';
  }
  const rk = i => String(i + 1).padStart(2, '0');
  const chg = k => '<span class="' + (k[1] < 0 ? 'aiba-down' : 'aiba-up') + '">' + pct(k) + '</span>';
  function trendList() {
    const T = A._trends;
    if (tlay === 'chart') {
      const max = Math.max(...T.map(k => Math.abs(k[1])));
      return '<div class="aiba-tch"><div class="aiba-tch-h"><span>#</span><span>Keyword</span><span>Order growth · 4 wks</span><span>Supply</span><span>8 wks</span></div>' +
        T.map((k, i) => '<button class="aiba-tch-r" type="button" data-tr-kw="' + esc(k[0]) + '"><span class="aiba-rk">' + rk(i) + '</span><span class="aiba-tch-k"><img src="' + kwImg(k) + '" alt="">' + esc(k[0]) + '</span>' +
          '<span class="aiba-tch-b"><i class="' + (k[1] < 0 ? 'dn' : '') + '" style="width:' + Math.round(Math.abs(k[1]) / max * 100) + '%"></i>' + chg(k) + '</span><span>' + A._vendors(k[3]) + '</span>' + spark(k, 64, 20) + '</button>').join('') + '</div>';
    }
    if (tlay === 'cards') {
      return '<div class="aiba-tcd">' + T.map((k, i) => '<button class="aiba-tcd-c" type="button" data-tr-kw="' + esc(k[0]) + '"><span class="aiba-tcd-im"><img src="' + kwImg(k) + '" alt="" loading="lazy"><em>' + rk(i) + '</em><b class="' + (k[1] < 0 ? 'dn' : '') + '">' + pct(k) + '</b></span>' +
        '<strong>' + esc(k[0]) + '</strong><small>' + A._vendors(k[3]) + '</small></button>').join('') + '</div>';
    }
    if (tlay === 'hero') {
      const k = T[0], ids = (KW[k[0]] || []).slice(0, 3);
      return '<div class="aiba-thr"><button class="aiba-thr-top" type="button" data-tr-kw="' + esc(k[0]) + '"><span class="aiba-thr-im">' + ids.map(id => '<img src="' + prod(id).img + '" alt="" loading="lazy">').join('') + '</span>' +
        '<span class="aiba-thr-tx"><em>#1 this week · rising fastest</em><strong>' + esc(k[0]) + '</strong>' +
        '<span class="aiba-thr-st"><span><b>' + pct(k) + '</b>orders vs. prev. 4 wks</span><span><b>' + A._vendors(k[3]).replace(' vendors', '') + '</b>vendors supplying</span></span>' +
        spark(k, 220, 44) + '<i>See the styles leading it →</i></span></button>' +
        '<div class="aiba-thr-ls">' + T.slice(1).map((x, i) => '<button type="button" data-tr-kw="' + esc(x[0]) + '"><span class="aiba-rk">' + rk(i + 1) + '</span><img src="' + kwImg(x) + '" alt=""><span>' + esc(x[0]) + '</span>' + chg(x) + '</button>').join('') + '</div></div>';
    }
    return '<div class="aiba-kws">' + T.map((k, i) => '<button class="aiba-kwb" type="button" data-tr-kw="' + esc(k[0]) + '"><span class="aiba-rk">' + rk(i) + '</span><img src="' + A._img(k) + '" alt="">' +
      '<span>' + esc(k[0]) + '</span>' + chg(k) + '</button>').join('') + '</div>';
  }
  (A.dockRows = A.dockRows || []).push(chat => chat && chat.th && chat.th.msgs.some(m => m.type === 'list') ?
    '<div class="aiba-vrow" role="group" aria-label="Prototype design option · trend list"><span>Trend list</span>' + TLAYS.map(l => '<button type="button" data-tr-lay="' + l[0] + '" class="' + (tlay === l[0] ? 'on' : '') + '" aria-pressed="' + (tlay === l[0]) + '">' + l[1] + '</button>').join('') + '</div>' : '');
  document.addEventListener('click', e => {
    const b = e.target.closest && e.target.closest('.aiba-vswitch [data-tr-lay]');
    if (!b) return;
    tlay = b.dataset.trLay;
    try { localStorage.setItem('aibaTrendLayout', tlay); } catch (er) { /* storage blocked */ }
    A._rerender();
  });
  document.head.insertAdjacentHTML('beforeend', '<style id="aiba-trend-layouts">' + `
.aiba-home .aiba-spk{flex:none;overflow:visible}.aiba-home .aiba-spk path{fill:none;stroke:var(--aiba);stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}.aiba-home .aiba-spk.dn path{stroke:#b5b5b5}
.aiba-home .aiba-tch{border:1px solid #e6e3dd;border-radius:14px;background:#fff;overflow:hidden}
.aiba-home .aiba-tch-h,.aiba-home .aiba-tch-r{display:grid;grid-template-columns:34px minmax(150px,1.2fr) minmax(160px,1.6fr) 100px 70px;align-items:center;gap:14px;padding:0 18px}
.aiba-home .aiba-tch-h{height:36px;background:#fafaf8;border-bottom:1px solid #efece6;font:500 11px var(--g);color:#a3a3a3}
.aiba-home .aiba-tch-h span:nth-child(n+4){text-align:right}
.aiba-home .aiba-tch-r{width:100%;height:52px;border:0;border-bottom:1px solid #f1efea;background:none;font:400 13px var(--g);color:#525252;text-align:left;cursor:pointer;transition:background .15s}
.aiba-home .aiba-tch-r:last-child{border-bottom:0}.aiba-home .aiba-tch-r:hover{background:#f7fbfb}
.aiba-home .aiba-tch-r>span:nth-child(4),.aiba-home .aiba-tch-r>span:nth-child(5){text-align:right;font-family:var(--m);font-size:12px}
.aiba-home .aiba-tch-r .aiba-spk{justify-self:end}
.aiba-home .aiba-tch-k{display:flex;align-items:center;gap:10px;font-size:14px;font-weight:500;color:#0a0a0a;white-space:nowrap;overflow:hidden}
.aiba-home .aiba-tch-k img{width:28px;height:36px;border-radius:4px;object-fit:cover}
.aiba-home .aiba-tch-b{display:flex;align-items:center;gap:10px}
.aiba-home .aiba-tch-b i{display:block;height:8px;border-radius:99px;background:linear-gradient(90deg,#9fd6d3,var(--aiba))}.aiba-home .aiba-tch-b i.dn{background:#d4d4d4}
.aiba-home .aiba-tch-b span{font:500 12px var(--m)}
.aiba-home .aiba-tcd{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:20px 12px}
.aiba-home .aiba-tcd-c{display:flex;flex-direction:column;gap:3px;padding:0;border:0;background:none;text-align:left;font:inherit;color:inherit;cursor:pointer}
.aiba-home .aiba-tcd-im{position:relative;display:block;aspect-ratio:3/4;margin-bottom:6px;border-radius:10px;overflow:hidden;background:#f3f3f3}
.aiba-home .aiba-tcd-im img{width:100%;height:100%;object-fit:cover;transition:transform .4s}.aiba-home .aiba-tcd-c:hover img{transform:scale(1.04)}
.aiba-home .aiba-tcd-im em{position:absolute;left:8px;top:8px;font:500 11px var(--m);font-style:normal;color:#fff;background:rgba(0,0,0,.55);border-radius:4px;padding:2px 6px}
.aiba-home .aiba-tcd-im b{position:absolute;right:8px;top:8px;font:600 11px var(--m);color:var(--aiba-ink);background:#fff;border-radius:4px;padding:2px 6px}.aiba-home .aiba-tcd-im b.dn{color:#8a8a8a}
.aiba-home .aiba-tcd-c strong{font:500 17px/1.2 var(--s);color:#0a0a0a}
.aiba-home .aiba-tcd-c small{font-size:11.5px;color:#8a8a8a}
.aiba-home .aiba-thr{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:14px}
.aiba-home .aiba-thr-top{display:flex;flex-direction:column;padding:0;border:1px solid #e6e3dd;border-radius:16px;background:#fff;overflow:hidden;text-align:left;font:inherit;color:inherit;cursor:pointer;transition:border-color .15s,box-shadow .15s}
.aiba-home .aiba-thr-top:hover{border-color:#cde6e5;box-shadow:0 10px 28px -18px rgba(0,0,0,.25)}
.aiba-home .aiba-thr-im{flex:none;display:grid;grid-template-columns:1.3fr 1fr 1fr;grid-template-rows:250px;gap:3px;height:250px;overflow:hidden}
.aiba-home .aiba-thr-im img{display:block;width:100%;height:250px;object-fit:cover;object-position:top}
.aiba-home .aiba-thr-tx{display:flex;flex-direction:column;gap:10px;padding:16px 18px 18px}
.aiba-home .aiba-thr-tx em{font:500 11px var(--m);font-style:normal;letter-spacing:.5px;text-transform:uppercase;color:var(--aiba-ink)}
.aiba-home .aiba-thr-tx strong{font:500 34px/1.05 var(--s);letter-spacing:-.6px;color:#0a0a0a}
.aiba-home .aiba-thr-st{display:flex;gap:22px}.aiba-home .aiba-thr-st span{display:flex;flex-direction:column;font-size:11.5px;color:#8a8a8a}
.aiba-home .aiba-thr-st b{font:500 20px/1.2 var(--s);color:#0a0a0a}
.aiba-home .aiba-thr-tx i{font:500 13px var(--g);font-style:normal;color:var(--aiba-ink)}
.aiba-home .aiba-thr-ls{display:flex;flex-direction:column;border:1px solid #e6e3dd;border-radius:16px;background:#fff;padding:6px}
.aiba-home .aiba-thr-ls button{display:grid;grid-template-columns:24px 28px minmax(0,1fr) auto;align-items:center;gap:10px;flex:1;padding:4px 10px;border:0;border-radius:8px;background:none;font:500 13.5px var(--g);color:#262626;text-align:left;cursor:pointer}
.aiba-home .aiba-thr-ls button:hover{background:#f7fbfb}.aiba-home .aiba-thr-ls img{width:28px;height:36px;border-radius:4px;object-fit:cover}
.aiba-home .aiba-thr-ls .aiba-rk{font:500 11px var(--m);color:#b5b5b5}.aiba-home .aiba-thr-ls button>span:nth-child(3){white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
` + '</style>');
  A._kw = KW; // keyword → products, for the Agent home opening
  A._ui = { ai: ai, me: me, list: list, fb: fb, esc: esc, svg: svg, money: money, prod: prod, push: (...a) => push(...a), ask: (...a) => ask(...a), PREORDER: PREORDER };

  const hint = t => { for (let i = t.msgs.length - 1; i >= 0; i--) { const m = t.msgs[i]; if (m.ph) return m.ph; if (m.kw) return 'Only ' + m.kw.toLowerCase() + ' under $20'; } return 'Only mini dresses under $20'; };
  const lastKw = t => { for (let i = t.msgs.length - 1; i >= 0; i--) if (t.msgs[i].kw) return t.msgs[i].kw; return ''; };
  const meHtml = m => '<div data-msg="' + m.id + '"><div class="aiba-me">' + esc(m.text) + '</div>' + (m.from === 'search' ? '<div class="aiba-from">Asked from the search box</div>' : '') + '</div>';
  function wrap(m, inner, thinking) {
    return '<div class="aiba-msg" data-msg="' + m.id + '"><span class="aiba-ic">' + A.mark(20, thinking ? 'aiba-think' : '') + '</span><div class="aiba-mbody">' + inner + '</div></div>';
  }
  function aiHtml(chat, m) {
    if (m.pending) return wrap(m, '<span class="aiba-dots" aria-label="Thinking" style="padding-top:8px"><span></span><span></span><span></span></span>', true);
    const t = chat.th;
    if (R.types[m.type]) return wrap(m, R.types[m.type](chat, m));
    if (m.type === 'list') {
      return wrap(m, '<p>Here’s what buyers across FASHIONGO are ordering more of this week. Pick one to see the styles leading it.</p>' +
        '<div class="aiba-facts"><span>Wholesale orders, last 4 weeks vs. previous 4 weeks</span><span class="aiba-g">Same for every buyer · Sample data</span></div>' +
        trendList() + fb(t, m));
    }
    if (m.type === 'kw') {
      const k = trend(m.kw);
      const items = KW[m.kw].map(prod);
      return wrap(m, (m.max ? '<p>Here are <b>' + esc(m.kw.toLowerCase()) + '</b> styles at <b>$' + m.max + ' or less</b> per piece.</p>'
          : '<p><b>' + esc(m.kw) + '</b> is ' + (k[1] < 0 ? 'cooling off' : 'rising') + ' across FASHIONGO. Wholesale orders are ' + (k[1] < 0 ? 'down ' : 'up ') + Math.abs(k[1]) + '% over the last 4 weeks, and ' + A._vendors(k[3]) + ' are supplying it. Here are the styles leading that demand right now.</p>') +
        '<div class="aiba-facts"><span>Demand: orders ' + pct(k) + ' vs. previous 4 weeks</span><span>Supply: ' + A._vendors(k[3]) + '</span><span>Avg. wholesale ' + money(items.reduce((x, p) => x + p.price, 0) / items.length) + ' / pc</span><span class="aiba-g">All buyers · All vendors</span></div>' +
        list(t, m, items, 'Top ' + items.length + ' by demand', true) +
        (t.asked[m.id] || m.max ? '' : '<div class="aiba-ask2"><span class="aiba-ic">' + A.mark(16) + '</span><p>Want me to recommend ' + esc(m.kw.toLowerCase()) + ' styles based on your recent sourcing?<small>I’ll use your orders from the last 12 months.</small></p>' +
          '<button class="aiba-btn aiba-pri" type="button" data-tr-yes="' + m.id + '">Yes, use my recent sourcing</button><button class="aiba-btn" type="button" data-tr-no="' + m.id + '">No, keep browsing</button></div>') +
        fb(t, m));
    }
    if (m.type === 'personal') {
      const past = prod(PAST.id);
      const mine = Object.values(byId).filter(p => p.hi && p.vendor === MY_VENDOR && p.id !== PAST.id).slice(0, 4);
      const others = KW[m.kw].map(prod).filter(p => p.vendor !== MY_VENDOR).slice(0, 4);
      return wrap(m, '<p>You bought this from <b>' + esc(past.vendor) + '</b> for <b>' + money(past.price) + '</b>, 3 months ago. It’s one of your most reordered styles.</p>' +
        '<a class="aiba-past" data-item="' + past.id + '"><img src="' + past.img + '" alt=""><span><em>Your past order · ' + PAST.when + '</em><b>' + esc(past.name) + '</b>' + esc(past.vendor) + ' · ' + money(past.price) + ' / pc</span></a>' +
        '<p>I found <b>' + esc(m.kw.toLowerCase()) + '</b> styles that fit what you buy: new ones from ' + esc(MY_VENDOR) + ', and similar looks from other vendors.</p>' +
        '<h3 class="aiba-h3">From ' + esc(MY_VENDOR) + ' <span>· your vendor · ' + mine.length + ' styles</span></h3>' + list(t, m, mine, '', false, 'mine') +
        '<h3 class="aiba-h3">Similar styles from other vendors <span>· ' + others.length + ' styles</span></h3>' + list(t, m, others, '', false, 'other') + fb(t, m));
    }
    if (m.type === 'no') {
      return wrap(m, '<p>Sure. Here are the other trends this week, or ask me anything about these styles.</p>' +
        '<div class="aiba-kws">' + A._trends.filter(k => k[0] !== m.kw).slice(0, 6).map(k => '<button class="aiba-kwb" type="button" data-tr-kw="' + esc(k[0]) + '"><span class="aiba-rk">' + String(rankOf(k[0])).padStart(2, '0') + '</span><img src="' + A._img(k) + '" alt=""><span>' + esc(k[0]) + '</span><span class="' + (k[1] < 0 ? 'aiba-down' : 'aiba-up') + '">' + pct(k) + '</span></button>').join('') + '</div>');
    }
    if (m.type === 'limit') {
      return wrap(m, '<p>You’ve used today’s questions. They reset at midnight PT. Your picks above stay here, and filters still work.</p>');
    }
    if (m.type === 'soon') {
      return wrap(m, '<div class="aiba-note" style="margin:0"><b>Prototype notes</b> · ' + esc(SVC_NAME[m.svc] || '') + ' The answer screen is next on the list.</div>');
    }
    // fallback: a question the agent can't answer yet (direction doc: give a general answer and steer back to the guides)
    return wrap(m, '<p>I can’t help with that one yet. I’m best at finding trending styles, seasonal picks, planning a buying budget, and recommending from your past orders.</p>' +
      '<div class="aiba-svcs"><button class="aiba-btn" type="button" data-tr-svc="trend">Trending Now</button><button class="aiba-btn" type="button" data-tr-svc="season">Seasonal Picks</button>' +
      '<button class="aiba-btn" type="button" data-tr-svc="budget">Budget Planner</button><button class="aiba-btn" type="button" data-tr-svc="recent">Based on recent sourcing</button></div>');
  }

  const FILTERS = [['u20', 'Under $20 / pc', p => p.price <= 20], ['free', 'FG Free Shipping', p => !!p.ship], ['ready', 'Ready to ship', p => !PREORDER.has(p.id)], ['sale', 'On sale', p => !!p.was]];
  function list(t, m, items, label, withFilters, part, whyFn) {
    const key = m.id + (part || '');
    const on = t.filt[m.id] || (t.filt[m.id] = new Set());
    let shown = items.filter(p => (!m.max || p.price <= m.max) && FILTERS.every(f => !on.has(f[0]) || f[2](p)));
    const bar = withFilters || part === 'mine' ? '<div class="aiba-bar2"><span class="aiba-cnt">' + (label ? label + ' · ' : '') + 'Showing ' + shown.length + ' of ' + items.length + ' · Sample data</span>' +
      FILTERS.map(f => '<button class="aiba-f' + (on.has(f[0]) ? ' on' : '') + '" type="button" data-tr-f="' + m.id + ':' + f[0] + '" aria-pressed="' + on.has(f[0]) + '">' + f[1] + '</button>').join('') +
      '<span class="aiba-free">Filters don’t use your questions</span></div>' : '';
    if (!shown.length) return bar + '<div class="aiba-empty">No styles match these filters.<button class="aiba-btn" type="button" data-tr-clear="' + m.id + '">Clear filters</button></div>';
    return bar + '<div class="aiba-grid" data-list="' + key + '">' + shown.map((p, i) => card(p, i, part, m, whyFn)).join('') + '</div>';
  }
  function reason(p, part) {
    if (part === 'mine') return p.ship ? 'Your vendor · FG Free Shipping' : 'Your vendor · new this month';
    if (part === 'other') return p.price >= 12 && p.price <= 20 ? 'Close to your usual price ($12–$20)' : p.ship ? 'FG Free Shipping, like your past order' : 'Reordered often by buyers';
    return '';
  }
  // Listing card = FASHIONGO PLP order: price → name → colors → vendor (+tags) → rating · minimum → promo → FG Free Shipping.
  // Hover shows Quick Shop (and image arrows when a product has more than one photo). The agent's reason sits last.
  const PALETTE = ['#222', '#4a322b', '#e3e3e0', '#c9a27e', '#1c2340', '#e8b4b8', '#7a8b6f', '#b22a2a', '#f1e6cf'];
  const VEN_MIN = { 'LE LIS': '$150 Min.', 'Ruri & Ruda': '$150 Min.', 'Blanc Clothing': '$200 Min.', 'ZENANA': '$100 Min.', 'Skylar Rose': '$200 Min.', 'Galita': '$150 Min.',
    'Aiwee': '$250 Min.', 'Divina Moda': '$200 Min.', 'Forte': '$150 Min.', 'Wona Trading Inc.': '$100 Min.', 'Metamorphosis Girl': '$200 Min.' };
  function plp(p) { // listing fields; base records keep their own values, sample records get stable ones from their id
    const h = [...p.id].reduce((a, c) => a + c.charCodeAt(0), 0);
    const sw = p.sw || (p.colors ? null : h % 3 === 0 ? PALETTE.slice(h % 4, h % 4 + 4 + h % 4) : null);
    return { sw: sw, colors: sw ? 0 : p.colors || 2 + h % 6, min: p.min || VEN_MIN[p.vendor] || ['No Min.', '$50 Min.', '$100 Min.', '$150 Min.'][h % 4],
      rate: p.rate || (4.6 + h % 4 / 10).toFixed(1), excl: p.excl || h % 5 === 0, promo: p.promo || (h % 2 ? '' : 'Up to ' + [5, 7, 10][h % 3] + '% Off with promo'),
      ship: p.ship ? (/\$/.test(p.ship) ? p.ship : 'FG Free Shipping $300+') : '' };
  }
  const priceHtml = p => (p.was ? '<span class="off">' + Math.round((1 - p.price / p.was) * 100) + '%</span>' : '') + money(p.price) + (p.was ? '<s>' + money(p.was) + '</s>' : '');
  function card(p, i, part, m, whyFn) {
    const why = whyFn ? whyFn(p) : reason(p, part), d = plp(p);
    const imgs = p.imgs || [p.img];
    return '<div class="aiba-pc" style="animation-delay:' + (i * 45) + 'ms"><div class="aiba-pfig">' +
      '<a class="aiba-pimg" data-item="' + p.id + '" title="Open product page"><img src="' + imgs[0] + '" alt="' + esc(p.name) + '" loading="lazy" data-n="0">' + (part ? '' : '<span class="aiba-prk">#' + (i + 1) + '</span>') + '</a>' +
      (imgs.length > 1 ? '<button class="aiba-arr l" type="button" data-pimg="' + p.id + ':-1" aria-label="Previous photo">' + svg('<path d="M15 18l-6-6 6-6"/>', 14) + '</button><button class="aiba-arr r" type="button" data-pimg="' + p.id + ':1" aria-label="Next photo">' + svg('<path d="M9 6l6 6-6 6"/>', 14) + '</button>' : '') +
      '<button class="aiba-heart' + (st.fav.has(p.id) ? ' on' : '') + '" type="button" data-fav="' + p.id + '" aria-label="Favorite ' + esc(p.name) + '"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true">' + HEART + '</svg></button>' +
      '<button class="aiba-qs" type="button" data-qs="' + p.id + '">Quick Shop</button></div>' +
      '<div class="aiba-pprice">' + priceHtml(p) + '</div>' +
      '<a class="aiba-pname" data-item="' + p.id + '" title="' + esc(p.name) + '">' + esc(p.name) + '</a>' +
      (d.sw ? '<div class="aiba-psw">' + d.sw.slice(0, 7).map(c => '<i style="background:' + c + '"></i>').join('') + (d.sw.length > 7 ? '<small>+' + (d.sw.length - 7) + '</small>' : '') + '</div>' : '<div class="aiba-pcl">' + d.colors + ' colors available</div>') +
      '<div class="aiba-pven"><a>' + esc(p.vendor) + '</a>' + (d.excl ? '<em>FG EXCLUSIVE</em>' : '') + '</div>' +
      '<div class="aiba-prt">★ ' + d.rate + ' · ' + d.min + '</div>' +
      (d.promo ? '<div class="aiba-ppm">' + d.promo + '</div>' : '') + (d.ship ? '<div class="aiba-psh">' + d.ship + '</div>' : '') +
      (why ? '<span class="aiba-why">' + why + '</span>' : '') + '</div>';
  }

  // Quick Shop: color, prepack quantity, Add to Bag, or open the full product page
  let qsm = null;
  function quickShop(id) {
    const p = prod(id); if (!p) return;
    const d = plp(p), cols = COLORS, q = { c: 0, n: 1 };
    closeQs();
    qsm = document.createElement('div');
    qsm.className = 'aiba-qsm';
    const draw = () => {
      qsm.innerHTML = '<div role="dialog" aria-modal="true" aria-label="Quick Shop · ' + esc(p.name) + '"><button class="x" type="button" data-q="close" aria-label="Close">×</button>' +
        '<figure><img src="' + p.img + '" alt="' + esc(p.name) + '"></figure><div>' +
        '<div class="q-v"><a>' + esc(p.vendor) + '</a></div><h3>' + esc(p.name) + '</h3><div class="q-rt">★ ' + d.rate + ' · ' + d.min + '</div>' +
        '<div class="q-pr">' + money(p.price) + ' <small>/ pc</small>' + (p.was ? '<s>' + money(p.was) + '</s>' : '') + '</div>' +
        '<div class="q-lb">Color<span>' + cols[q.c][0] + '</span></div><div class="q-sw">' + cols.map((c, i) => '<button type="button" class="' + (i === q.c ? 'on' : '') + '" style="background:' + c[1] + '" data-q="c' + i + '" aria-label="' + c[0] + '"></button>').join('') + '</div>' +
        '<div class="q-lb">Pack</div><div class="q-pk"><div><b>Prepack · S-M-L / 2-2-2</b><span>6 pcs · ' + money(p.price * 6) + ' / pack</span></div>' +
        '<div class="q-st"><button type="button" data-q="minus" aria-label="Fewer packs">−</button><output>' + q.n + '</output><button type="button" data-q="plus" aria-label="More packs">+</button></div></div>' +
        '<div class="q-tot"><span>' + q.n + ' pack' + (q.n > 1 ? 's' : '') + ' · ' + q.n * 6 + ' pcs</span><b>' + money(p.price * 6 * q.n) + '</b></div>' +
        '<button class="q-add" type="button" data-q="add">Add to Bag</button>' +
        '<div class="q-meta">' + (d.promo ? d.promo + ' · ' : '') + (d.ship ? '<span class="sh">' + d.ship + '</span>' : 'Ready to ship') + '</div>' +
        '<a class="q-full" data-q="full">View full details</a></div></div>';
    };
    draw();
    qsm.addEventListener('click', e => {
      const b = e.target.closest('[data-q]');
      if (e.target === qsm || (b && b.dataset.q === 'close')) { closeQs(); return; }
      if (!b) return;
      const k = b.dataset.q;
      if (k[0] === 'c') { q.c = +k.slice(1); draw(); }
      else if (k === 'minus') { q.n = Math.max(1, q.n - 1); draw(); }
      else if (k === 'plus') { q.n = Math.min(20, q.n + 1); draw(); }
      else if (k === 'add') { closeQs(); addToBag(p, cols[q.c][0], q.n); }
      else if (k === 'full') { closeQs(); const ret = document.querySelector('.aiba-ret'); if (ret) ret.dataset.from = '1'; st.item = p.id; location.hash = 'item'; }
    });
    document.body.appendChild(qsm);
    qsm.querySelector('.q-add').focus();
  }
  function closeQs() { if (qsm) { qsm.remove(); qsm = null; } }
  A.quickShop = quickShop; // 3 도우미형 cards open the same Quick Shop (aiba/agent-d.js, aiba/agent-c.js)
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && qsm) { closeQs(); e.stopImmediatePropagation(); } }); // Esc closes only Quick Shop, not the panel under it
  window.addEventListener('hashchange', closeQs);
  function addToBag(p, color, n) {
    const ex = st.bag.find(b => b.id === p.id && b.color === color);
    if (ex) { ex.n += n; ex.qty = ex.n + ' packs'; ex.amt += 6 * p.price * n; }
    else st.bag.push({ id: p.id, color: color, pack: 'Prepack · S-M-L / 2-2-2', n: n, qty: n + (n > 1 ? ' packs' : ' pack'), amt: 6 * p.price * n });
    renderBag();
    let v = 'a'; try { v = localStorage.getItem('aibaHomeVariant') || 'a'; } catch (e) { /* storage blocked */ }
    if (location.hash === '#aiba' && /^[ab]$/.test(v)) A._rerender(); // option 1 answers show what is in the bag
    toast.innerHTML = 'Added ' + n + ' pack' + (n > 1 ? 's' : '') + ' of ' + esc(p.name.length > 32 ? p.name.slice(0, 32) + '…' : p.name) + ' · ' + money(6 * p.price * n) + '<a href="#bag">View Bag</a>';
    toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(() => toast.classList.remove('on'), 2800);
  }
  function fb(t, m) {
    const v = t.fb[m.id];
    return '<div class="aiba-fb"><span>Were these picks helpful?</span>' +
      '<button class="aiba-th' + (v === 'up' ? ' on' : '') + '" type="button" data-tr-fb="' + m.id + ':up" aria-label="Helpful" aria-pressed="' + (v === 'up') + '">' + svg(THUMB, 16) + '</button>' +
      '<button class="aiba-th' + (v === 'down' || v === 'reason' ? ' on' : '') + '" type="button" data-tr-fb="' + m.id + ':down" aria-label="Not helpful" aria-pressed="' + (v === 'down' || v === 'reason') + '"><span style="display:grid;transform:rotate(180deg)">' + svg(THUMB, 16) + '</span></button>' +
      '<span class="aiba-fbt">' + (v === 'up' ? 'Thanks! I’ll show more like this.' : v === 'reason' ? 'Thanks, I’ll adjust the next picks.' : v === 'down' ? 'What missed?' : '') + '</span>' +
      (v === 'down' ? '<span class="aiba-rs">' + ['Price doesn’t fit', 'Not my style', 'Already have similar', 'Vendor minimum too high'].map(r => '<button class="aiba-f" type="button" data-tr-fb="' + m.id + ':reason">' + r + '</button>').join('') + '</span>' : '') + '</div>';
  }

  // Events (inside the agent view)
  const view = () => document.getElementById('v-aiba');
  function push(chat, ...msgs) { chat.th.msgs.push(...msgs); A._rerender(); const last = msgs[msgs.length - 1]; setTimeout(() => scrollTo(last.id), 30); }
  function ask(chat, meText, reply) {
    if (!A._useQuestion()) { push(chat, ai('limit')); return; }
    push(chat, me(meText), reply);
  }
  document.addEventListener('click', e => {
    const v = view(); if (!v || !v.contains(e.target)) return;
    const chat = A._chat(); if (!chat || !chat.th) return;
    const t = e.target, th = chat.th;
    for (const f of R.clicks) if (f(t, chat)) return;
    const kw = t.closest('[data-tr-kw]'); if (kw) { const k = trend(kw.dataset.trKw); ask(chat, '#' + rankOf(k[0]) + ' ' + k[0] + ' ' + pct(k), ai('kw', { kw: k[0] })); return; }
    const y = t.closest('[data-tr-yes]'); if (y) { const m = th.msgs.find(x => x.id === +y.dataset.trYes); th.asked[m.id] = 'yes'; ask(chat, 'Yes, use my recent sourcing', ai('personal', { kw: m.kw })); return; }
    const n = t.closest('[data-tr-no]'); if (n) { const m = th.msgs.find(x => x.id === +n.dataset.trNo); th.asked[m.id] = 'no'; push(chat, me('No, keep browsing'), ai('no', { kw: m.kw })); return; }
    const f = t.closest('[data-tr-f]'); if (f) { const [id, k] = f.dataset.trF.split(':'); const s = th.filt[id] || (th.filt[id] = new Set()); s.has(k) ? s.delete(k) : s.add(k); A._rerender(); return; }
    const c = t.closest('[data-tr-clear]'); if (c) { th.filt[c.dataset.trClear] = new Set(); A._rerender(); return; }
    const fbb = t.closest('[data-tr-fb]'); if (fbb) { const [id, k] = fbb.dataset.trFb.split(':'); th.fb[id] = th.fb[id] === k && k !== 'reason' ? '' : k; A._rerender(); return; }
    const sv = t.closest('[data-tr-svc]'); if (sv) { const s = sv.dataset.trSvc; s === 'trend' ? ask(chat, "Show me what's trending now", ai('list')) : R.svc[s] ? ask(chat, R.svc[s].text, R.svc[s].reply()) : push(chat, me(SVC_NAME[s]), ai('soon', { svc: s })); return; }
    const qs = t.closest('[data-qs]'); if (qs) { quickShop(qs.dataset.qs); return; }
    const pa = t.closest('[data-pimg]');
    if (pa) {
      const [id, dir] = pa.dataset.pimg.split(':'), imgs = prod(id).imgs, im = pa.parentNode.querySelector('.aiba-pimg img');
      const n = (+im.dataset.n + +dir + imgs.length) % imgs.length; im.src = imgs[n]; im.dataset.n = n; return;
    }
    const add = t.closest('[data-tr-add]');
    if (add) quickShop(add.dataset.trAdd); // Budget Planner items: Quick Shop too, never a one-tap add
  });
  document.addEventListener('submit', e => {
    if (!e.target.matches('#v-aiba [data-tr-follow]')) return;
    e.preventDefault();
    const chat = A._chat(); const input = e.target.querySelector('input'); const text = input.value.trim();
    if (!chat || !text) return;
    for (const f of R.follows) { const r = f(text, chat); if (r) { ask(chat, text, r); return; } }
    const kw = findKw(text), m = text.match(/(?:under|below|less than|<)\s*\$?\s*(\d+)/i), last = lastKw(chat.th);
    const reply = m && (kw || last) ? ai('kw', { kw: kw || last, max: +m[1] }) : kw ? ai('kw', { kw: kw }) : ai('fallback');
    ask(chat, text, reply);
  });
  document.addEventListener('hashchange', () => toast.classList.remove('on'));
})();
