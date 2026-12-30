/* Label It Phase 2 — VA · FR · MO changes mockup
   Source: Figma VCeOi9b3izJLIew9o0zItp · [VA]1.1 (7409:3391) · [FR]V0.5 (1846:42759). Sample data is fictional. */
(function(){
const {$,$$,esc,toast,modal,closeAll}=LI;
const LP={name:'BlueStar',addr:'200 Sample Blvd, Los Angeles, CA 90021',phone:'+1 213-555-0100'};

/* ================= VA =================
   Base = sanitized capture of the dev Vendor Admin Order Details (assets/real-va.js · REAL_HTML.swfg_new),
   the same page the Figma [VA]1.1 frames were captured from. Only the Label It parts are replaced, with
   values read from Figma (7409:3393 NEW, 4849/5636 Confirmed, 10666 Capture, 11548 On the way, 9805 Received, 6472 Adjustment). */
const V={};
function vaReset(o){Object.assign(V,{ship:'free',stage:'captured',lp:false,adj:0,cons:false},o||{})}
const STG=['new','confirmed','boxed','captured','otw','received'];
const at=s=>STG.indexOf(V.stage)>=STG.indexOf(s);
const FEE={actual:125,fg:62.5};
const VI=n=>`assets/va/${n}.svg`;
const VA_CSS=`
/* the captured layout sets .fg-content min-height from the viewport; the iframe is sized to its content, so that would keep growing */
.fg-content{min-height:0}
.li-w{font-family:Roboto,Arial,sans-serif;color:#333;-webkit-font-smoothing:antialiased}
.li-w span,.li-w b,.li-w i,.li-w em,.li-w u,.li-w a,.li-w p,.li-w strong{font-family:inherit;font-size:inherit;line-height:inherit;font-weight:inherit;color:inherit;margin:0}
.li-ship{display:flex;gap:21px;padding:24px 16px 16px;align-items:flex-start}
.li-left{width:977px;flex:none;display:flex;flex-direction:column;gap:20px}
.li-intro{position:relative;background:#f1f4f9;border-radius:6px;height:314px;padding:60px;display:flex;flex-direction:column;gap:32px;align-items:center;justify-content:center;box-sizing:border-box}
.li-intro .ln{position:absolute;left:190px;top:150.5px;width:603px;height:2px;transform:rotate(180deg)}
.li-intro .t{font:400 28px/40px Roboto,Arial,sans-serif;color:#666;text-align:center}.li-intro .t b{font-weight:500;color:#333}
.li-intro .s{font:400 18px/24px Roboto,Arial,sans-serif;color:#999;margin-top:6px;text-align:center}
.li-steps{display:flex;gap:40px;width:100%;align-items:flex-start}
.li-steps>div{flex:1;display:flex;flex-direction:column;gap:12px;align-items:center;text-align:center}
.li-steps .h{display:flex;flex-direction:column;gap:6px;align-items:center;font:500 14px/20px Roboto,Arial,sans-serif;color:#333}
.li-steps .h img{width:24px;height:24px;display:block}
.li-steps .b{display:flex;flex-direction:column;gap:8px}
.li-steps .b b{font:500 14px/20px Roboto,Arial,sans-serif;color:#3c74e7}
.li-steps .b span{font:400 12px/16px Roboto,Arial,sans-serif;color:#666}
.li-pref{display:flex;align-items:center;gap:180px;font:400 14px/24px Roboto,Arial,sans-serif}
.li-pref .a{display:flex;gap:20px;align-items:center}.li-pref .a>span{width:125.5px;white-space:nowrap}
.li-dsel{position:relative;width:205px;height:24px;box-sizing:border-box;background:#f4f4f4;border:1px solid #ccc;font:300 14px/22px Roboto,Arial,sans-serif;color:#828282;padding:0 5px}
.li-dsel img{position:absolute;right:2px;top:1px;width:18px;height:20px;transform:scaleY(-1)}
.li-pref .m{width:420px;display:flex;justify-content:space-between;align-items:center}
.li-pref .m i{font-style:normal;color:#666}.li-pref .m u{font-size:12px;color:#ccc;text-decoration:underline}
.li-chip{display:block;width:134px;height:22px}
.li-trk{border-top:1px solid #d0d0d0;padding-top:16px;display:flex;gap:47px;align-items:flex-start;min-height:80px;box-sizing:border-box}
.li-trk .l{width:485px;display:flex;flex-direction:column;gap:16px}
.li-nb{display:flex;align-items:center;gap:7px;height:24px;box-sizing:border-box;padding:0 9px;background:#fff;border:1px solid #e3e3e3;border-radius:4px;font:400 12px/1.5 Roboto,Arial,sans-serif;color:#333;white-space:nowrap}
.li-nb img{width:12px;height:12px}
.li-trow{display:flex;justify-content:space-between;align-items:center;width:484.5px;font:400 14px/24px Roboto,Arial,sans-serif}
.li-trow .in{width:339px;height:24px;box-sizing:border-box;background:#f4f4f4;border:1px solid #ccc;font:300 14px/22px Roboto,Arial,sans-serif;color:#999;padding:0 5px}
.li-addm{font:400 12px Roboto,Arial,sans-serif;color:#999;text-decoration:underline;margin-top:-4px}
.li-notes{position:relative;flex:1;height:64px;font:400 14px/24px Roboto,Arial,sans-serif}.li-notes div{position:absolute;left:114px;top:0;width:332px;height:64px;border:1px solid #ccc;box-sizing:border-box}
.li-right{width:400px;flex:none;display:flex;flex-direction:column;gap:10px}
.li-empty{height:478px;box-sizing:border-box;background:#fff;border:1px solid #d0d0d0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:22px;padding:0 31px;font:500 14px/1.5 Roboto,Arial,sans-serif;color:#333;text-align:center}
.li-empty p{margin:0;width:208px}.li-empty p.w{width:337px}
.li-bbtn{display:inline-flex;align-items:center;gap:12px;height:36px;padding:0 20px;background:#3c74e7;border:none;border-radius:4px;font:500 14px/14px Roboto,Arial,sans-serif;color:#fff;cursor:pointer}
.li-bbtn img{width:4.6px;height:10.4px}.li-bbtn:disabled{background:#d9d9d9;color:#999;cursor:default}
.li-pr{display:flex;align-items:center;justify-content:center;gap:4px;background:#dcf2e9;border-radius:2px;padding:4px 8px;font:400 12px/18px Roboto,Arial,sans-serif;color:#2b4d36}.li-pr img{width:14px;height:14px}
.li-box{background:#fff;border:1px solid #d0d0d0;padding:16px;display:flex;flex-direction:column;gap:16px;align-items:flex-end;box-sizing:border-box}
.li-box .tt{width:100%;font:400 13px Roboto,Arial,sans-serif;color:#333}
.li-box .g{width:100%;box-sizing:border-box;background:#f8f8f8;padding:16px 8px;display:flex;flex-direction:column;gap:8px}
.li-box .g div{display:flex;gap:8px}.li-box .g span{width:150px;font:400 12px/1.4 Roboto,Arial,sans-serif;color:#666}.li-box .g b{font:400 13px/1.4 Roboto,Arial,sans-serif;color:#333}
.li-box .f{width:100%;display:flex;align-items:center;gap:16px}.li-box .f span{flex:1;font:400 12px/1.4 Roboto,Arial,sans-serif;color:#666;white-space:pre}
.li-box a{height:24px;display:inline-flex;align-items:center;padding:0 14px;font:400 12px/14px Roboto,Arial,sans-serif;color:#333;text-decoration:underline;cursor:pointer}
.li-info{display:flex;gap:7px;align-items:flex-start;background:#eaf4ff;border-radius:4px;padding:8px 9px;font:300 12px/1.3 Roboto,Arial,sans-serif;color:#16325c}.li-info img{width:14px;height:17px;flex:none}
.li-warn{display:flex;gap:6px;align-items:center;background:#ffefc7;border-radius:4px;padding:4px 8px;font:400 12px/1.4 Roboto,Arial,sans-serif;color:#5f370e}.li-warn img{width:12px;height:10.6px;flex:none}.li-warn b{font-weight:500}
.li-fee{background:#f1f4f9;padding:30px 16px 16px;display:flex;flex-direction:column;gap:14px;position:relative}
.li-fee .r{display:flex;justify-content:space-between;align-items:center;padding-right:19px;font:400 14px/29px Roboto,Arial,sans-serif;color:#333;position:relative}
.li-fee .r .n{color:#ce4454}.li-fee .r .q{position:absolute;right:0;top:7px;width:15px;height:15px;cursor:help}
.li-fee .tot{border-top:1px solid #d6d6d6;padding-top:15px}.li-fee .tot b{font-weight:700}.li-fee .tot em{font-style:normal;color:#ce4454}
.li-fee .ob{border-top:1px solid #d6d6d6;padding-top:3px}
.li-otw{width:100%;min-height:32px;display:flex;align-items:center;justify-content:center;gap:8px;border-radius:4px;border:1px solid #2f80ed;background:#3c74e7;color:#fff;font:500 14px/32px Roboto,Arial,sans-serif;cursor:pointer;padding:0 7px}
.li-otw img{width:14.75px;height:12.3px}
.li-otw.dis{background:#d9d9d9;border-color:#d9d9d9;color:#999;font:500 13px/1.4 Roboto,Arial,sans-serif;padding:7px 18px;cursor:default}.li-otw.dis img{width:18px;height:18px}
.li-tip{display:none;position:absolute;z-index:20;left:201px;top:150px;width:350px;box-sizing:border-box;background:#fff;border:1.15px solid #e3e3e3;border-radius:9.2px;padding:18px;font:400 14px/1.5 Roboto,Arial,sans-serif;color:#333;filter:drop-shadow(0 4.6px 6.9px #0000001a)}
.li-tip::before{content:'';position:absolute;left:50%;top:-9px;margin-left:-6px;width:12px;height:10px;background:url(${VI('tip-arrow')}) center/contain no-repeat}
.li-fee .q:hover~.li-tip,.li-tip.on{display:block}
.li-drop{padding:0 6px 0 15px}
.li-drop .hd{display:flex;justify-content:space-between;align-items:flex-start;height:24px}
.li-drop .hd b{font:500 14px/24px Roboto,Arial,sans-serif;color:#333;text-transform:uppercase}
.li-drop .hd a{display:inline-flex;align-items:center;gap:2px;font:400 14px Roboto,Arial,sans-serif;color:#4379e8;cursor:pointer}.li-drop .hd a img{width:18px;height:19px}
.li-drop p{margin:0 0 10px;font:400 14px/24px Roboto,Arial,sans-serif;color:#333}
.li-drop .rw{display:flex;align-items:center;font:400 14px/18px Roboto,Arial,sans-serif;color:#333;margin-bottom:4px;min-height:24px}
.li-drop .rw>span{font:500 14px/24px Roboto,Arial,sans-serif;width:149px;flex:none}
.li-drop select{width:200px;height:24px;border:1px solid #999;font:400 14px Roboto,Arial,sans-serif;color:#333;padding:0 8px;background:#fff}
.li-drop select:disabled{background:#f4f4f4;border-color:#ccc;color:#828282}
.li-drop .rw img{width:13px;height:16px;margin-right:4px}
.li-refund{margin-left:8px}.li-refund+img{width:12px;height:12px;margin-left:6px;vertical-align:middle;cursor:help}
`;
function vaShipHTML(){const boxed=at('boxed'),ro=at('otw'),paid=V.ship==='paid';
 const step=(n,t,d)=>`<div><div class="h"><img src="${VI('step-check')}" alt="">Step ${n}</div><div class="b"><b>${t}</b><span>${d}</span></div></div>`;
 const left=`<div class="li-left"><div class="li-intro"><img class="ln" src="${VI('step-line')}" alt=""><div><div class="t">Introducing “<b>Label It”</b> by FASHIONGO</div><div class="s">End-to-end relabeling fulfillment service, managed entirely by FG</div></div>
  <div class="li-steps">${step(1,'Enter Weight and Dimension','Prepare your order by entering the package weight and dimensions to ensure smooth processing.')}${step(2,'Capture Payment','Capture your payment to confirm your order and get it ready for drop-off.')}${step(3,'Drop-off, We Handle the Rest','Drop off your package at our labeling partner’s facility. They’ll relabel and deliver it directly to your buyer, seamlessly.')}</div></div>
  <div style="display:flex;flex-direction:column;gap:16px"><div class="li-pref"><div class="a"><span>Shipping Preference</span><div class="li-dsel">Label It<img src="${VI('select-arrow-dis')}" alt=""></div></div><div class="m"><span>Shipping Method</span><i>UPS Ground (1-5 Days)</i><u>Change Shipping Method</u></div></div>
  ${V.ship==='free'&&boxed?`<img class="li-chip" src="${VI('fg-free-badge')}" alt="FG Free Shipping applied">`:''}
  <div class="li-trk"><div class="l"><div class="li-nb"><img src="${VI('info-grey')}" alt="">Once our labeling partner ships out to buyers, tracking number will be provided then.</div><div class="li-trow"><span>Tracking#</span><div class="in">Enter Tracking Number (Max 55 Characters)</div></div><div class="li-addm" style="color:${boxed?'#ccc':'#999'}">+ Add More</div></div><div class="li-notes">Shipping Notes<div></div></div></div></div></div>`;
 let right;
 if(V.stage==='new')right=`<div class="li-empty"><p>Please confirm your order to proceed Label It order.</p></div>`;
 else if(!boxed)right=`<div class="li-empty" style="gap:22px"><p class="w">Enter box details to calculate shipping cost.</p><button class="li-bbtn" id="va-enter">Enter Box Information<img src="${VI('chev-white')}" alt=""></button></div>`;
 else{const a=FEE.actual+(V.adj||0);const m=v=>'$'+v.toFixed(2);
  const tip='This order has FG Free Shipping applied. The amount you are responsible for will be deducted from your payout. If you adjust the shipping label before shipping, we’ll refund any difference in cost.';
  const box=`<div class="li-box"><div class="tt">Box Information Details</div><div class="g"><div><span>Total Packages</span><b>3</b></div><div><span>Total Weight</span><b>23</b></div></div><div class="f"><span>${V.lp?'Latest: 2026-01-24 09:30 AM  [LP]':''}</span><a id="va-box">${ro||at('received')?'View Box Details':'Edit Box Details'}</a></div></div>`;
  const banner=V.adj>0&&!paid?`<div class="li-warn"><img src="${VI('warn-tri')}" alt=""><div>The updated shipping fee is <b>$${V.adj.toFixed(2)}</b> higher than the original. This difference will be deducted from your settlement amount.</div></div>`:paid?'':`<div class="li-info"><img src="${VI('info-blue')}" alt=""><div>Please note that after our labeling partners ship out to the buyer, there may be additional surcharges added to the shipping cost breakdown shown here.</div></div>`;
  const otw=at('received')?'':at('captured')&&!ro?`<button class="li-otw" id="va-otw">On the way to Partner <img src="${VI('otw-icon')}" alt=""></button>`:`<button class="li-otw dis" disabled title="${ro?'':'Capture the payment first before sending the item to the partner.'}">On the way to Partner<img src="${VI('truck-reorder')}" alt=""></button>`;
  const rows=V.ship==='vp'?`<div class="r"><span>Actual Shipping Fee</span><span>+ ${m(a)}</span></div><div class="r"><span>Vendor Promotion</span><span class="n">- ${m(a)}</span></div>`
   :`<div class="r"><span>Actual Shipping Fee</span><span>+ ${m(a)}</span></div><div class="r"><span>FASHIONGO pays (50%)</span><span class="n">- ${m(a/2)}</span></div><div class="r"><span>You pay</span><span class="n">- ${m(a/2)}</span><img class="q" src="${VI('info-q')}" alt=""><div class="li-tip">${tip}</div></div>`;
  const fee=paid?(otw?`<div class="li-fee" style="padding:16px"><div class="ob" style="border:none;padding:0">${otw}</div></div>`:'')
   :`<div class="li-fee"><div style="display:flex;flex-direction:column;gap:14px">${rows}</div><div class="r tot"><span>Shipping Fee <em>(Free Shipping)</em></span><b>+ $0.00</b></div>${otw?`<div class="ob">${otw}</div>`:''}</div>`;
  right=`${at('received')?`<div class="li-pr"><img src="${VI('check-circle-g')}" alt="">Partner Received</div>`:''}${box}${banner}${fee}`}
 return `<div class="li-w li-ship">${left}<div class="li-right">${right}</div></div>`}
function vaPatch(d){
 if(!d.getElementById('li-roboto')){const l=d.createElement('link');l.id='li-roboto';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap';(d.head||d.body).appendChild(l)}
 const st=d.createElement('style');st.textContent=VA_CSS.replace(/\{([^{}]*)\}/g,(m,b)=>'{'+b.split(';').map(x=>x.trim()&&!/!important/.test(x)?x+'!important':x).join(';')+'}');d.head?d.head.appendChild(st):d.body.prepend(st);
 const panel=t=>[...d.querySelectorAll('.panel')].find(p=>{const h=p.querySelector('.panel__header__title');return h&&h.textContent.trim()===t});
 const cap=at('captured'),stage=V.stage;
 /* Order Information */
 const oi=panel('Order Information');if(oi){
  const sel=oi.querySelector('select');const want=stage==='new'?'New Orders':at('received')?'Fully Shipped Orders':'Confirmed Orders';[...sel.options].forEach(o=>o.selected=o.textContent.trim()===want);
  const pend=[...oi.querySelectorAll('.info-item')].find(li=>/If it's pending/.test(li.textContent));if(pend&&(stage==='new'||cap))pend.remove();
  const w=oi.querySelector('.warning-txt');if(w){if(stage==='new')w.remove();else if(cap)w.innerHTML='<i class="icon-remind mr-5"></i>Order status updates <strong>&nbsp;automatically&nbsp;</strong> when in transit'}
  const no=oi.querySelector('.info-item__cont--orderno');if(no){no.textContent='SMP2601A2001 ';if(cap&&V.ship==='free')no.insertAdjacentHTML('beforeend',`<img src="${VI('fg-free-badge')}" alt="" style="height:18px;vertical-align:middle;margin-left:6px">`)}
  if(stage==='captured'){const c=sel.closest('.info-item__cont');c.insertAdjacentHTML('beforeend',`<button class="btn btn-blue--outline btn--min-width li-refund" id="va-refund">Refund</button><img src="${VI('info-q')}" alt="" title="Refund is available until the order is marked On the way to Partner.">`)}
  const ps=[...oi.querySelectorAll('.info-item')].find(li=>/Payment Status/.test(li.textContent));if(ps){ps.querySelector('.info-item__cont').innerHTML=cap?'<div><span class="c-green">Completed </span><i class="fg-icon fg-receipt"></i></div>':'<div><span class="c-blue">Ready </span></div>'}
  const pm=[...oi.querySelectorAll('.info-item')].find(li=>/Payment Method/.test(li.textContent));if(pm){const ci=pm.querySelector('.card_info');
   if(stage==='new'||cap){ci.innerHTML=' VISA ending with 0000 (Cardholder Name: Sample Buyer) '}else{ci.firstChild.textContent=' VISA ending with 0000 ';const ac=ci.querySelector('#btnAuthorizeCapture');if(ac){ac.id='va-cap';if(!at('boxed'))ac.disabled=true}}}
  const th=oi.querySelector('.trans-history');if(th){if(cap)th.innerHTML='<li> 01/12/2026 03:33:18PM&nbsp;(sample.admin)&nbsp; Visa&nbsp;ending&nbsp;with&nbsp;0000 <span>$1,649.99</span>&nbsp;&nbsp; <span class="c-green">Auth &amp; Capture&nbsp;(Success)</span></li>';else th.closest('.info-item').remove()}}
 /* Buyer Information: shipping address → Label It drop-off location */
 const bi=panel('Buyer Information');if(bi){const sa=[...bi.querySelectorAll('.info-layout__column--addr')].find(c=>/SHIPPING ADDRESS/.test(c.textContent));
  const lpDis=cap&&V.ship!=='paid'||at('otw');
  if(sa)sa.innerHTML=`<div class="li-w li-drop"><div class="hd"><b>Label It Drop-Off Location</b><a id="va-copy"><img src="${VI('copy')}" alt="">Copy Address</a></div><p>Please drop items at the labeling partner below:</p>
   <div class="rw"><span>Labeling Partner:</span><select ${lpDis?'disabled':''}><option>Blue Star</option><option>Sample Labeling Co.</option></select></div>
   <div class="rw"><span>Drop-off Address:</span><img src="${VI('location')}" alt="">${LP.addr}</div><div class="rw"><span>Phone1:</span>${LP.phone}</div></div>`}
 /* Detail Information: item actions hidden from capture onward */
 const di=panel('Detail Information');if(di&&cap){di.querySelectorAll('.btn-group button').forEach(b=>b.remove());di.querySelectorAll('tfoot a').forEach(a=>a.remove());di.querySelectorAll('.message-block,.message-block-volume-discount').forEach(m=>m.remove())}
 /* Shipping Information */
 const si=panel('Shipping Information');if(si){const body=si.querySelector('.info-body')||si.querySelector('.panel__body');body.innerHTML=vaShipHTML()}
 /* wire */
 const on=(s,f)=>{const e=d.querySelector(s);if(e)e.onclick=ev=>{ev.preventDefault();f()}};
 on('#va-otw',()=>{V.stage='otw';vaRender();toast('Marked as On the way to Partner. VA status stays Confirmed; buyer sees “On the way to Partner”.')});
 on('#va-box',()=>boxModal({mode:at('received')?(V.cons?6:V.adj?5:V.lp?3:2):at('otw')?2:1,ship:V.ship},true));
 on('#va-enter',()=>boxModal({mode:1,ship:V.ship,empty:true},true));
 on('#va-cap',()=>{V.stage='captured';vaRender();toast('Authorize & Capture (Success). The order is sent to the labeling partner as a New order.')});
 on('#va-refund',()=>toast('Full refund → Canceled / Partial refund keeps the order (before On the way to Partner).'));
 on('#va-copy',()=>toast('Drop-off address copied.'));
 d.querySelectorAll('a[href]').forEach(a=>{if(!a.id)a.addEventListener('click',e=>e.preventDefault())})}
function vaRender(){const sc=$('#li-va');
 sc.innerHTML=`<span class="crumb">VA > Orders > Order Details · Label It order (Figma [VA]1.1 · 7409:3392, based on the real Vendor Admin screen)</span><div class="stage" style="overflow:auto"><iframe id="va-if" title="Order Details" style="width:1728px;border:0;display:block;background:#fff"></iframe></div>`;
 const f=sc.querySelector('#va-if');
 f.onload=()=>{const d=f.contentDocument;vaPatch(d);const H=()=>{f.style.height='200px';f.style.height=d.documentElement.scrollHeight+'px'};H();setTimeout(H,300);setTimeout(H,1200)};
 f.srcdoc=window.REAL_HTML?REAL_HTML.swfg_new:'<p style="font:14px sans-serif;padding:20px">Could not load assets/real-va.js.</p>';
 LI.show('li-va')}

/* ---------- VA Box Information modal (Figma 7418:20210 Case 1 … 7427:23444 Case 6, Paid 7425:20836 …) ---------- */
function boxModal(o,overlay){const m=o.mode,paid=o.ship==='paid';const ro=m>=2;
 const bx=o.empty?[['','','','']]:m>=3?[[4,4,4,5],[2,2,1,5]]:paid?[[4,4,4,5],[4,4,4,5]]:[[4,4,4,5],[2,2,1,5]];
 const inp=(v,w,dis,bd)=>`<span class="bi ${dis?'dis':''}" style="width:${w}px;${bd?'border-color:'+bd:''}">${v}</span>`;
 const row=(b,i)=>`<div class="brow"><span class="bl">Box ${i+1}</span><div class="bb"><span class="t13">Box Dimensions</span>${inp(b[0],50,ro)}<img class="x7" src="${VI('m-x7')}" alt="">${inp(b[1],50,ro)}<img class="x7" src="${VI('m-x7')}" alt="">${inp(b[2],50,ro)}<b class="t13m">in</b>
  <span class="bsel ${ro?'dis':''}">Select box<img src="${VI('m-sel')}" alt=""></span><i class="vd"></i><span class="t13">Box Weight<em>*</em></span>${inp(b[3],50,ro,'#999')}<b class="t13m">lb</b>${paid&&!ro?'<span class="rmx">✕</span>':''}</div></div>`;
 const hist=m>=3?`<div class="vh"><span class="vht" data-tg>View History<img src="${VI(m===3?'m-down':'m-up-blue')}" alt="" style="${m===3?'filter:hue-rotate(0)':''}"></span></div><div data-h class="hlist" style="${m===3?'display:none':''}">
  ${m===6?`<div class="he"><div class="hh"><span><b>2025-01-12 12:15 PM</b></span><img src="${VI('m-up')}" alt=""></div><div class="hb"><div class="cinfo"><img src="${VI('info-blue')}" alt=""><b>Order Consolidated</b>${paid?'':' Shipping fees may be adjusted to reflect the updated shipment.'}</div></div></div>`
   :`<div class="he"><div class="hh"><span><b>2026-01-12 12:15 PM [LP]</b><small>(2 boxes)</small></span><img src="${VI('m-up')}" alt=""></div><div class="hb"><div class="hl"><p>Box 1: Box Dimensions: 4 × 4 × 4 in, Box Weight: 5 lb</p><p>Box 2: Box Dimensions: 4 × 4 × 4 in, Box Weight: 5 lb</p></div>${paid?'':`<div class="hr"><div><span>Actual Shipping Fee :</span><i>108.90</i></div><div><span style="width:138px">You pay :</span><i class="n">54.45</i></div></div>`}</div></div>`}
  <div class="he c"><div class="hh"><span><b>2025-12-28 12:15 PM [LP]</b><small>(2 boxes)</small></span><img src="${VI('m-down')}" alt=""></div></div>
  <div class="he c"><div class="hh"><span><b>2025-12-24 12:15 PM [VA]</b><small>(1 boxes)</small></span><img src="${VI('m-down')}" alt=""></div></div></div>`:'';
 const left=`<div class="lft"><div class="sf"><span>Shipping From</span><div class="sfi">Los Angeles relabeling facility: ${LP.addr}</div></div>
  <div class="bq"><div class="bqh"><span>Box Quantity</span><div class="stp ${ro?'dis':''}"><img src="${VI('m-minus')}" alt=""><span>${bx.length}</span><img src="${VI('m-plus')}" alt=""></div><span class="bd"><img src="${VI('info-q')}" alt="">Box Dimensions?<u>Manage Saved Boxes</u></span></div>
  <div class="rows">${bx.map(row).join('')}</div>${m>=3?`<div class="lat">${!paid&&m>=5?'Updated':'Latest'}: 2026-01-24 09:30 AM  [LP]</div>`:''}</div>
  ${paid&&!ro?`<div class="pf"><button class="rmall">Remove All Boxes</button><button class="sv">Save Box Info</button></div>`:''}${hist}</div>`;
 const money=(lab,v,neg,q)=>`<div class="mr"><span>${lab}</span><b class="${neg?'n':''}">${neg?'- $':'+ $'}</b><span class="mi ${neg?'n':''}">${v}</span>${q?`<img src="${VI('info-q')}" alt="">`:''}</div>`;
 const right=paid?'':`<div class="rgt">${m===4||m===5?`<div class="li-warn"><img src="${VI('warn-tri')}" alt=""><div>The updated shipping fee is <b>$3.95</b> higher than the original. This difference will be deducted from your settlement amount.</div></div>`:'<div></div>'}
  <div class="mny">${money('Actual Shipping Fee :',o.empty?'':'128.90')}${money('FASHIONGO pays :',o.empty?'':'64.48',1)}${money('You pay :',o.empty?'':'64.48',1,1)}<div class="mt">${money('Shipping Fee <em>(Free Shipping)</em> :','0')}</div></div></div>`;
 const html=`<div class="vbx li-w ${paid?'paid':''} ${ro?'ro':''}"><div class="vh0"><span>Box Information</span><img src="${VI('m-close')}" alt="" data-x></div><div class="vbd">${left}${right}</div></div>`;
 const tog=root=>root.querySelectorAll('[data-tg]').forEach(t=>t.onclick=()=>{const h=root.querySelector('[data-h]');const open=h.style.display==='none';h.style.display=open?'':'none';t.querySelector('img').src=VI(open?'m-up-blue':'m-down')});
 if(overlay){closeAll();const ov=document.createElement('div');ov.className='ov';ov.innerHTML=html;document.body.appendChild(ov);ov.onclick=e=>{if(e.target===ov||e.target.closest('[data-x]'))ov.remove()};tog(ov);return}
 const names={1:'Case 1 · Default – Editable (No History)',2:'Case 2 · Default – View Only (No History)',3:'Case 3 · Updated Box Info (History Collapsed)',4:'Case 4 · History Expanded',5:'Case 5 · Adjustment Cost Notification',6:'Case 6 · Order Consolidation'};
 const sc=$('#li-vabox');sc.innerHTML=`<span class="crumb">VA > Order Details > Box Information modal · ${paid?'Paid Shipping':o.ship==='vp'?'Vendor Promotion':'Free Shipping'} · ${names[m]} (Figma 7409:13893 and others)</span><div class="stage" style="overflow:auto">${html}</div>`;
 tog(sc);LI.show('li-vabox')}

/* ================= FR =================
   FASHIONGO front (desktop 1920) + mobile (430), rebuilt from Figma [FR]V0.5 (1846:42759) frames.
   Styles: assets/fr-mo.css · icons: assets/fr/ (downloaded from Figma). Sample data is fictional. */
const FA='assets/fr/',FM='assets/fr/m/';
const im=(f,w,h,c)=>`<img src="${FA}${f}" width="${w}" height="${h}" alt=""${c?` class="${c}"`:''}>`;
const mi=(f,w,h,c)=>`<img src="${FM}${f}" width="${w}" height="${h}" alt=""${c?` class="${c}"`:''}>`;
const BUYER='Sample Buyer',ADDR=['Sample Boutique','100 SAMPLE AVE','LOS ANGELES, CA 90015','United States','+1 213-555-0100'];
const NOTES=[['Called buyer and confirmed updated payment method. Waiting for label print from LP side.'],['Payment failed due to card decline. Buyer will update card information today.'],['Boxes inspected at LP facility. Minor damage on outer packaging; items ok.'],['Label printed by LP. Boxes handed over to UPS.']];
const LOREM="Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a galley of type and scrambled it to make a type specimen book. It has survived not only five centuries, but also the leap into electronic typesetting, remaining essentially unchanged. It was popularised in the 1960s with the release of Letraset sheets containing Lorem Ipsum passages, and more recently with desktop publishing software like Aldus PageMaker including versions of Lorem Ipsum.";

/* --- desktop shell: header 1846:48654 · sidebar 1846:45543 · footer 1846:46025 --- */
function fgHeader(){return `<div class="fgh"><div class="promo"><div class="msg">${im('promo-prev.svg',7,12,'pv')}Accessories and Jewelry Vendors Ship Free at $100 | Detail${im('promo-next.svg',7,12,'nx')}</div><div class="cl">${im('promo-close.svg',16,16)}</div></div>
 <div class="bar"><div class="r1"><div class="logo">${im('fg-logo.svg',163,16)}${im('ws-logo.svg',114,12,'ws')}</div>
  <div class="srch"><div class="in">Search${im('search.svg',15,15,'si')}<span class="dv"></span>${im('camera.svg',30,28,'cam')}</div></div>
  <div class="rt"><span class="ds">DROPSHIPPING</span><div class="ics"><span class="ic">${im('chat.svg',20,20)}<b class="bd">14</b></span><span class="ic">${im('fav.svg',18,17)}</span><span class="ic">${im('cart.svg',20,20)}<b class="bd" style="right:2px">2</b></span></div><span class="av">SB</span></div></div>
  <div class="nav"><span class="cat">All Categories${im('cat-caret.svg',8,4)}</span>${['New In','Best of Best',"Women's Apparel",'Accessories','Jewelry','BestBest','Vendors'].map(x=>`<span>${x}</span>`).join('')}<span>${im('nav-edit.svg',42,20)}</span></div></div></div>`}
function fgFooter(){const col=(c,h,l)=>`<div class="${c}"><h6>${h}</h6><div class="lst">${l.map(x=>`<div>${x}</div>`).join('')}</div></div>`;
 return `<div class="fgf"><div class="cols"><div class="c1">${im('fg-logo-footer.svg',204,20)}<ul><li class="fhr">8:30AM-5:00PM (MON-FRI)<br>1-213-745-2667</li><li><dl style="margin:0"><dt>Customer Service</dt><dd>info@fashiongo.net</dd></dl></li><li><dl style="margin:0"><dt>Tech Support</dt><dd>techsupport@fashiongo.net</dd></dl></li></ul><div class="bts"><div class="bt">Sign Up to Shop</div><div class="bt">Sign Up to Sell</div></div></div>
 ${col('c2','Company',['About Wholesale','About Dropshipping','Newsroom','Careers'])}${col('c3','Support',['Contact Us','Help Center','Blog','Show Info'])}${col('c4','Services',['Dynamic Net Terms','FG Free Shipping','Rewards Program','Style Match+','FASHIONGO WEEK','Buyer Referral Affiliate Program'])}
 <div class="c5"><h6>Connect With Us</h6><div class="soc"><span>${im('insta.svg',22,22)}</span><span>${im('facebook.svg',40,40)}</span><span>${im('youtube.svg',40,40)}</span><span>${im('pinterest.svg',40,40)}</span></div><div class="bt">Subscribe to Newsletter</div>
  <h6 style="margin-top:24px">Download Our App</h6><div class="apps"><div class="app">${im('appstore.svg',72,24,'fst')}<div class="sb" style="top:47px">Wholesale</div><div class="sb" style="top:75px">Dropshipping</div></div><div class="app">${im('googleplay.svg',80,24,'fst')}<div class="sb" style="top:47px">Wholesale</div><div class="sb" style="top:75px">Dropshipping</div></div></div></div></div>
 <div class="bot"><div class="cp">© 2002-2025 FASHIONGO.NET  ALL RIGHTS RESERVED</div><div class="lg"><span>Terms of Use</span><span>Buyer Services Agreement</span><span>Privacy Policy</span><span>Cookie Preferences</span><span>Do Not Sell My Personal Information</span></div></div></div>`}
function fgSide(active,noLI){const orders=['Order History','Returns','Purchased Items','Store Credit','Consolidation Order History'].concat(noLI?[]:['Label it Order History']);
 const G=[['My Account',['Account Setting','My Information','My Cards','My Shipping']],['My Rewards',['Point Summary','Rewards History']],['My Orders',orders],['<i>The Premier</i> Program',['Benefits','Events','<i>The Premier</i> Tracker']],['Rating',['My Rating','My Reviews<span class="new">NEW</span>']],['Vendors',['View All Vendors']],['Statistics',['Order Statistics']]];
 return `<div class="fgs-side"><div class="home">${im('home.svg',16,14)}My Account Home</div>${G.map(g=>`<div class="grp"><h5 class="${g[0]==='My Orders'?'on':''}">${g[0]}</h5>${g[1].map(x=>`<div class="${x===active?'on':''}" ${x==='Label it Order History'?'data-go="hist"':x==='Order History'?'data-go="old"':''}>${x}</div>`).join('')}</div>`).join('')}</div>`}
function fgPage(active,main,noLI){return `<div class="fgp">${fgHeader()}<div class="fgc"><div class="bc"><span>Home</span><b>&gt;</b><span>My Account</span></div><div class="cols">${fgSide(active,noLI)}<div class="fgm">${main}</div></div></div>${fgFooter()}</div>`}
function fgMount(id,crumb,html){const sc=$('#'+id);sc.innerHTML=`<span class="crumb">${crumb}</span><div class="stage fgs">${html}</div>`;
 sc.querySelectorAll('[data-go]').forEach(e=>{e.style.cursor='pointer';e.onclick=()=>e.dataset.go==='hist'?LI.run('li-frhist',0):LI.run('li-frold',0)});return sc}
const fsel=(t,w)=>`<div class="fgsel"${w?` style="width:${w}px"`:''}><span>${t}</span>${im('chev-down.svg',10,6)}</div>`;
const fcol=(l,t,x)=>`<div style="flex:1 0 0;min-width:0"><div class="flb">${l}</div>${fsel(t)}${x||''}</div>`;
const fdates=`<div class="fgdt"><div>10/21/2024${im('cal.png',14,13)}</div><div>10/21/2025${im('cal.png',14,13)}</div></div>`;
const fonly=`<div class="fgonly">${im('checkbox.svg',14,14)}Onsite Order Only</div>`;
function fgToolbar(){return `<div class="fgtb"><div class="sort"><span>Sort by</span><div class="box" style="width:200px">Order Date: Recent</div></div><div class="exp">${im('export.svg',20,18)}Export list</div><div class="pp">Orders per page<div class="box" style="width:80px">20</div></div></div>`}
const fgPager=`<div class="fgpg"><b>1</b><span>2</span><div class="nx">Next${im('next.svg',5,8)}</div></div>`;
function ddList(opts,hl){return `<div style="position:absolute;z-index:5;left:0;right:0;top:57px;background:#fff;border:1px solid #ddd;box-shadow:0 4px 12px rgba(0,0,0,.12);font:400 12px/26px Roboto;color:#333">${opts.map((s,i)=>`<div style="padding:0 8px;${i===0?'background:#1e90ff;color:#fff':hl&&hl(s)?'background:#e8f7f6':''}">${s}</div>`).join('')}</div>`}

/* --- Label it Order History (1846:45531 · declined 2606:47653 · empty 5710:35131 · Needs Attention 6865:32414) --- */
const HROWS=[
 {lid:'',po:'SMP2601A3010',od:'11/15/25',v:'Vendor A',fee:'$45.00',pay:'Ready',os:'Confirmed'},
 {lid:'',po:'SMP2601A3011',od:'11/15/25',v:'Vendor B',fee:'$0',pay:'Ready',os:'On the way<br>to Partners'},
 {lid:'LI008',po:'SMP2601A3012',od:'11/13/25',v:'Vendor C',memo:'new',fee:'$19.00',pay:'Ready',os:'Dropped off<br>at Partners'},
 {lid:'LI007',po:'SMP2601A3013',od:'11/11/25',v:'Vendor D',fee:'$12.00',pay:'Declined',os:'Pending',err:1},
 {lid:'C006',po:'SMP2601A3014',plus:['SMP2601A3014','SMP2601A3009'],od:'11/10/25',v:'Vendor A',memo:1,fee:'$49.00',pay:'Complete',os:'Dropped off<br>at Partners',ts:'Label Created'},
 {lid:'LI003',po:'SMP2601A3015',od:'11/08/25',v:'Vendor E',fee:'$25.00',pay:'Complete',os:'Dropped off<br>at Partners',ts:'Label Created'},
 {lid:'LI002',po:'SMP2601A3016',od:'11/05/25',v:'Vendor B',fee:'$38.00',pay:'Complete',os:'Fully<br>Shipped',ts:'In Transit'},
 {lid:'LI001',po:'SMP2601A3017',od:'11/04/25',v:'Vendor C',fee:'$44.00',pay:'Complete',os:'Fully<br>Shipped',ts:'Delivered'}];
const ST_OPTS=['All Orders','Newly Placed','Confirmed','Ready to be dropped off','On the Way to Partner','Dropped Off at LP','Fully Shipped','Canceled','Returned/Refunded','Backordered'];
function frHist(o){o=o||{};const rows=o.empty?[]:HROWS;
 const W=[93,160,93,80,80,55,80,80,100,123],H=['Label It ID','PO Number','Order Date','Vendor','Label It<br>Partner','','Shipping<br>Fee','Shipping<br>Payment<br>Status','Order<br>Status','Tracking<br>Status'];
 const main=`<h1>Label it Order History</h1>
 <div class="fgflt"><div class="in">
  <div style="position:absolute;left:6px;top:19px;width:178.98px"><div class="flb">By Period</div>${fsel('Select Period')}${fdates}</div>
  <div style="position:absolute;left:193px;top:18.61px;width:562px;display:flex;gap:6px">${fcol('By Vendor','All Vendors',fonly)}<div style="flex:1 0 0;min-width:0;position:relative"><div class="flb">By Order Status</div>${fsel('All Orders')}${o.openStatus?ddList(ST_OPTS):''}</div>${fcol('By Payment Status','All Payment Status')}</div>
  <div style="position:absolute;left:760.98px;right:28.02px;top:20px;height:97px"><div class="flb" style="position:absolute;top:-1px">Label It ID / PO Number</div><div class="poin"></div><div class="sbtn">SEARCH</div></div>
 </div></div>
 ${o.declined?`<div class="fgiss">${im('warn.png',20,20)}<div class="t">There are some issues with your orders.</div><div class="b"><a data-det="LI007">SMP2601A3013</a><br>: Declined. Please update credit card <b>ending in 0341(${BUYER})</b>.</div></div>`:''}
 <div style="padding-top:12px;margin-top:15px;display:flex;flex-direction:column;gap:16px;margin-top:${o.declined?15:0}px">${fgToolbar()}
 <table class="lit"><colgroup>${W.map(w=>`<col style="width:${w}px">`).join('')}</colgroup><thead><tr>${H.map((h,i)=>`<th class="${i===1?'nt':''}">${h}</th>`).join('')}</tr></thead><tbody>
 ${rows.map(r=>`<tr class="${r.plus||r.ts?'r59':'r40'}" data-det="${r.lid}"><td>${r.lid}${r.lid==='C006'?`<span class="pk">${im('package2.svg',10,10)}</span>`:''}</td><td title="${r.plus?r.plus.join('\n'):''}">${r.err?im('err-dot.png',13,13,'eic'):''}${r.po}${r.plus?'<br>(+1)':''}</td><td>${r.od}${r.plus?'<br>(+1)':''}</td><td>${r.v}</td><td>BlueStar</td>
  <td class="mcol">${r.memo?`${im('memo-on.svg',26,18)}${r.memo==='new'?im('dot.svg',8,8,'dot'):''}`:''}</td><td>${r.fee}</td><td>${r.pay}</td><td>${r.os}</td><td>${r.ts?`<div class="ftrk"><span>${r.ts}</span><a>IZ1234567890</a></div>`:''}</td></tr>`).join('')}
 </tbody></table>${rows.length?fgPager:''}</div>`;
 const sc=fgMount('li-frhist',`FR > My Orders > Label it Order History · Figma [FR]V0.5 ${o.empty?'5710:35131':o.declined?'2606:47653':'1846:45531'}${o.needs?' + Needs Attention 6865:32414':''}`,fgPage('Label it Order History',main));
 sc.querySelectorAll('[data-det]').forEach(r=>r.onclick=e=>{const l=r.dataset.det;LI.run('li-frdet',l==='LI007'?2:l==='C006'?3:l?0:1)});
 LI.show('li-frhist');
 if(o.needs)needsModal()}
function needsModal(){const cg=(end,open)=>`<div><div class="cg"><div class="l"><span class="visa">Visa</span><span class="end">${end}</span><span class="dec">Declined</span></div><div class="r">1 order<img src="${FA}chev-sm.svg" width="9" height="6" alt="" style="${open?'transform:scaleY(-1)':''}"></div></div>${open?'<div class="ex">LI007</div>':''}</div>`;
 const ov=modal({title:null,cls:'fgna',body:`<div class="hd"><p>Needs Attention</p><img src="${FA}close.svg" width="14" height="14" alt="" data-x></div>
 <div class="bdy"><div style="display:flex;flex-direction:column;gap:8px"><div class="sh">Payment Issues (2)<span class="db">Update payment method${im('arrow-fwd.svg',12,12)}</span></div>${cg(`Ending 0341(${BUYER})`,1)}${cg(`Ending 0342 (${BUYER}2)`)}</div>
 <div class="fhr"></div><div style="display:flex;flex-direction:column;gap:8px"><div class="sh">Backorders (4)<span class="db" data-x>Go to order history${im('arrow-fwd.svg',12,12)}</span></div>
 ${[['9/11/2025','SMP2509A1001-BO1','Vendor A'],['10/12/2025','SMP2510A1002-BO2','Vendor B'],['11/13/2025','SMP2511A1003-BO3','Vendor C'],['12/14/2025','SMP2512A1004-BO4','Vendor D']].map(b=>`<div class="bo"><span>${b[0]}</span><span>${b[1]}</span><span>${b[2]}</span></div>`).join('')}</div>
 <div class="ft" id="na-24"><i></i>Do not display for 24 hours</div></div>`});
 const f=ov.querySelector('#na-24');f.onclick=()=>f.querySelector('i').classList.toggle('on')}

/* --- Label It Order Detail (1846:48653 single · 1914:30394 consolidated/shipped · 7457:32583 free · 2606:43903 declined · 5710:34467 pre-ID) --- */
const fgCal=`<span class="fgcal"><img class="b" src="${FA}cal-top.png" alt=""><img class="a" src="${FA}cal-body.png" alt=""><img class="c" style="left:3px" src="${FA}cal-ring.svg" alt=""><img class="c" style="left:10px" src="${FA}cal-ring.svg" alt=""></span>`;
const fgCard=(t,c)=>`<div class="fgcs ${c||''}"><span class="fgmc">${im('master.svg',43,25)}</span>${t}${c==='fst'?'':im('arrow-down.svg',20,20)}</div>`;
function fgNotes(n){return `<div class="fgpn"><div class="hd"><span class="fgtri"></span>Partner Notes (${n} Messages)</div><div class="tb" style="overflow:auto">${NOTES.slice(0,n).map(m=>`<div class="c"><span>${m[0]}</span><small>Jan 14, 2026 1:39 pm</small></div>`).join('')}</div></div>`}
function frDet(o){o=o||{};const k=o.k||'single';const cons=k==='cons',free=k==='free',dec=k==='declined',pre=k==='pre';
 const lid={single:'LI008',pre:'',declined:'LI007',cons:'C006',free:'C005'}[k];
 const pos={single:['SMP2601A3012'],pre:['SMP2601A3010'],declined:['SMP2601A3013'],cons:['SMP2601A3014','SMP2601A3009'],free:['SMP2601A3018','SMP2601A3019','SMP2601A3020']}[k];
 const ship=cons||free,st=ship?'Fully Shipped (01/15/2026)':dec?'Dropped off at partners (01/13/2026)':'Confirmed (01/13/2026)';
 const payCol=free?'':`<div><div class="pay"><div class="gl">Shipping Payment (Label It)</div><div class="fkv" style="gap:3.99px"><h3>Payment Status</h3>${dec?'<p class="pv er">Pending (Declined)<br>Please contact the card issuer for more info</p>':cons?'<p class="pv ok">Completed</p>':'<p class="pv">Ready</p>'}</div></div>
  <div class="pm"><div><h3>Payment Method</h3>${fgCard(`ending in 1234 (${BUYER})`,cons?'fst':dec?'er':'')}${dec?'<div class="cerr">Change your card. Or go to <u style="cursor:pointer">My Card</u> to resolve the issue</div>':''}</div>
  <div class="addr"><p>100 SAMPLE AVE</p><p>LOS ANGELES, CA United States</p><p>213-555-0100</p><p>****buyer@example.com</p></div></div></div>`;
 const tx=(cons||dec)?`<div class="th"><div class="hd"><span class="fgtri"></span><span>Transaction History</span></div><div class="li"><span>01/14/2026 11:44:07 AM</span><span>Master ending 1234</span><span style="padding-right:15px">${cons?'$49.00':'$12.00'} (Label It)</span>${cons?`<span class="fst ok">${im('success.png',13,13)}Success</span>`:`<span class="fst er">${im('declined.svg',12,12)}Declined</span>`}</div></div>`:'';
 const main=`<div class="fgd"><h1>Label It Order Detail${lid?': '+lid:''}</h1>
 <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-top:-5px"><span class="back" id="fd-back">Back to Label It Order History</span>${cons?'<span class="back" id="fd-rcpt">View Shipping Fee Receipt</span>':''}</div>
 <div class="stk"><div class="fbx"><div class="inc"><h4>Included Orders</h4><div class="bdgs">${pos.map(p=>`<span class="bdg" title="Opens the original PO in a new window">${im('ext-link.svg',11,11)}PO#${p}</span>`).join('')}</div></div>
  <div class="inf"><div class="g3"><div><div class="fkv h70"><h3>Shipping Preference</h3><p>Label it</p></div><div class="fkv"><h3>Labeling Partner Info</h3><p>${LP.name}<br>${LP.addr.split(',')[0]}</p></div></div>
   <div><div class="fkv h70"><h3>Shipping Method</h3><p>UPS Ground (1-5 Days)</p></div><div class="fkv"><h3>Shipping Address</h3><p>${ADDR.join('<br>')}</p></div></div>${payCol||'<div></div>'}</div>
   <div class="ost"><div class="h">${fgCal}<b>Order Status: </b>${st}</div>${ship?'<div class="ftrk">1ZXXXXXXXXXXXXXXXX(In Transit)</div>':''}</div></div>
  ${tx}${(pre||free)?'':fgNotes(4)}</div>
  <div class="fgpol"><div class="h">Label It Policy</div><div class="b"><p>${LOREM}</p></div></div></div></div>`;
 const node={single:'1846:48653',pre:'5710:34467',declined:'2606:43903',cons:'1914:30394',free:'7457:32583'}[k];
 const sc=fgMount('li-frdet',`FR > My Orders > Label it Order History > Label It Order Detail · Figma [FR]V0.5 ${node}`,fgPage('Label it Order History',main));
 const b=sc.querySelector('#fd-back');if(b)b.onclick=()=>LI.run('li-frhist',0);
 const r=sc.querySelector('#fd-rcpt');if(r)r.onclick=()=>toast('Shipping fee receipt opens in a new window (Stripe receipt data).');
 sc.querySelectorAll('.bdg').forEach(e=>e.onclick=()=>LI.run('li-frold',3));
 LI.show('li-frdet')}

/* --- Existing Order History (1846:42764 · tracking badges 1846:43698) & Order Detail (1914:31150) --- */
const OROWS=[['10/17/25','Vendor A','SMP2601A3010','$567.00','Ready','Confirmed',''],['09/16/25','Vendor B','SMP2601A3012','$583.38','Completed','Dropped Off<br>At Partners','do'],['09/11/25','Vendor C','SMP2601A3005','$201.00','Ready','Confirmed',''],
 ['10/17/25','Vendor D','SMP2601A3015','$1,080.00','Completed','Confirmed','lc'],['10/17/25','Vendor E','SMP2601A3016','$377,962.20','Completed','Confirmed','lc'],['10/08/25','Vendor F','SMP2601A2990','$5,400.00','Canceled<br>Partial<br>Refund','Canceled<br>(Partial)','cp',1]];
const OLD_OPTS=['All Orders','Newly Placed','Confirmed','Backordered','On the way to partners','Dropped Off at Partners','Fully Shipped','Canceled','Returned/Refunded'];
function frOld(o){o=o||{};if(o.view==='detail')return frOldDet();
 const W=[71,147,149,35,85,80,85,148,42,70],H=['Order Date','Company','Order Details','Chat','Amount','Payment','Order Status','Tracking Status','Image','Review'];
 const trk=r=>r[6]==='do'?(o.badge?'<span class="pill">Dropped Off</span>':''):r[6]==='lc'?(o.badge?'<span class="pill">Label Created</span><br><span class="tl" style="font-size:10px">1ZXXXXXXXXXXXXXXXX</span>':'<div class="lc">Label created</div><span class="tl">IZ12345667734234</span>'):r[6]==='cp'?'Canceled<br>(Partial)':'';
 const main=`<h1>Order History</h1>
 <div class="fgflt"><div class="in">
  <div style="position:absolute;left:6px;top:19px;width:180.98px"><div class="flb">By Period</div>${fsel('Select Period')}${fdates}</div>
  <div style="position:absolute;left:192.98px;top:19px;width:562px;display:flex;gap:6px">${fcol('By Vendor','All Vendors',fonly)}<div style="flex:1 0 0;min-width:0;position:relative"><div class="flb">By Order Status</div>${fsel('All Orders')}${o.filter?ddList(OLD_OPTS,s=>/artners/.test(s)):''}</div>${fcol('By Payment Status','All Payment Status')}${fcol('By Payment Method','All')}</div>
  <div style="position:absolute;left:760.98px;right:28.02px;top:20px;height:97px"><div class="flb" style="position:absolute;top:-1px">PO Number</div><div class="poin"></div><div class="sbtn">SEARCH</div></div></div></div>
 <div class="fgtabs"><div class="on">Order History</div><div class="off">Purchased Items</div></div>
 <div class="fgob">${fgToolbar()}<table class="olt"><colgroup>${W.map(w=>`<col style="width:${w}px">`).join('')}</colgroup><thead><tr>${H.map(h=>`<th>${h}</th>`).join('')}</tr></thead><tbody>
 ${OROWS.map(r=>`<tr data-od><td>${r[0]}</td><td>${r[1]}</td><td><div class="po"><span>${r[7]?im('old-err.png',13,13):''}${r[2]}</span>${im('print-order.svg',27,18)}</div></td><td class="ic" style="padding-top:12px">${im('chatting.svg',26,18)}</td><td style="text-align:right">${r[3]}</td><td class="${r[4]==='Completed'?'ok':''}">${r[4]}</td><td>${r[5]}</td><td>${trk(r)}</td><td class="ic" style="padding-top:12px">${im('memo.svg',26,18)}</td><td></td></tr>`).join('')}
 </tbody></table><div style="height:120px"></div>${fgPager}</div>`;
 fgMount('li-frold',`FR > My Orders > Order History (existing screen, changed) · Figma [FR]V0.5 ${o.badge?'1846:43698':'1846:42764'}`,fgPage('Order History',main,true));
 $('#li-frold').querySelectorAll('[data-od]').forEach(r=>r.onclick=()=>LI.run('li-frold',3));
 LI.show('li-frold')}
function frOldDet(){const main=`<div class="fgod"><h1>Order Detail: SMP2601A3012</h1>
 <div class="ftop"><div><span class="back" id="fo-back">Back to Order</span><div class="vn">Vendor A</div><div class="vadr">200 Sample Ave, Los Angeles, CA 90021, United States<br>www.fashiongo.net/vendor-a</div></div>
  <div><div class="acts"><span class="cwv">${im('chatting.svg',26,18)}Chat With Vendor</span><span class="prt">${im('print-order.svg',27,18)}Print</span></div>
  <table class="oi"><tr><td>Order No</td><td>SMP2601A3012</td></tr><tr><td>Invoice No</td><td></td></tr><tr><td>Order Date</td><td>01/13/26</td></tr><tr><td>Status</td><td>Dropped off at partners 01/15/26</td></tr></table></div></div>
 <div class="fbx"><div class="ntc">${im('info.svg',14,14)}This order was placed via Label It. View details on the <u id="fo-go">Label It Order Details</u> page.</div>
  <div class="g4"><div><h3>Shipping Address</h3><p>${ADDR.join('<br>')}</p></div><div><h3>Shipping Method</h3><p>Label It / UPS Ground (1-5 Days)</p></div>
  <div><h3>Payment Method</h3><p>Credit Card</p><p style="display:flex;gap:6px;align-items:center;margin:4px 0"><span class="fgmc" style="width:30px;height:18px">${im('master.svg',31,18)}</span>Ending in 4444</p><p>100 SAMPLE AVE<br>LOS ANGELES, CA United States<br>213-555-0100<br>****buyer@example.com</p></div>
  <div><h3>Payment Status</h3><p style="color:#24b402">Completed</p></div></div>
  <div class="ost"><div style="display:flex;align-items:center">${fgCal}<b style="font-weight:500;white-space:pre">Order Status: </b>Fully Shipped</div><div style="margin-top:8px">1ZXXXXXXXXXXXXXXXX(In Transit)</div></div>
  <div class="fgd" style="padding:0"><div class="th"><div class="hd"><span class="fgtri"></span><span>Transaction History</span></div><div class="li"><span>01/13/2026 11:44:07 AM</span><span>Master ending 4444</span><span>$526.50 (Order)</span><span style="padding:0 60px 0 20px">Auth &amp; Capture</span><span class="fst ok">${im('success.png',13,13)}Success</span></div></div></div></div>
 <div class="reo"><span>REORDER</span></div>
 <table class="it"><tr><th style="width:80px">Style No.</th><th style="width:50px">Pic</th><th>Color/Scent</th><th>Size</th><th style="width:50px">Qty</th><th style="width:80px">Unit Price</th><th style="width:70px;text-align:right">Amount</th></tr>
 <tr><td>SMP-1001</td><td><img src="assets/img/item1.png" width="26" height="40" alt="" style="object-fit:cover"></td><td colspan="2"><b style="font-weight:500">Sample Striped Button Down Top</b><div style="color:#666">· Sleeveless sample top · Button down with collar</div>
  <div style="margin-top:10px;display:flex;gap:40px"><div><b style="font-weight:500">LIGHT BLUE</b><div class="red">(Vendor Promotion)<br>(FG Coupon Discount)</div></div><div>S&nbsp;&nbsp;&nbsp;M&nbsp;&nbsp;&nbsp;L<br>2&nbsp;&nbsp;&nbsp;2&nbsp;&nbsp;&nbsp;2</div></div></td><td>6</td><td>$9.75</td><td style="text-align:right">$58.50<br><span class="red">-$2.34<br>-$10.93</span></td></tr></table>
 <div class="tot"><table>${[['Order Amount:','$351.00'],['Vendor Promotion:','<span class="red">-$14.04</span>'],['FG Coupon (Est. Discount):','<span class="red">-$66.34</span>'],['Shipping Fee:','<span style="color:#3c74e7">Free Shipping</span>'],['Handling Fee:','TBD'],['<b>Total Amount:</b>','<b>$265.37</b>']].map(r=>`<tr><td>${r[0]}</td><td>${r[1]}</td></tr>`).join('')}</table></div>
 ${['Additional Info','Order Note'].map(h=>`<div class="pol"><div class="h">${h}</div></div>`).join('')}
 <div class="pol"><div class="h">Label It Policy</div><div class="b">${LOREM}</div></div></div>`;
 fgMount('li-frold','FR > My Orders > Order History > Order Details (existing screen, changed) · Figma [FR]V0.5 1914:31150',fgPage('Order History',main));
 const sc=$('#li-frold');sc.querySelector('#fo-go').onclick=()=>LI.run('li-frdet',3);sc.querySelector('#fo-back').onclick=()=>LI.run('li-frold',0);
 LI.show('li-frold')}

/* --- Checkout: Payment Method (1846:58234 / 1846:58672 · Net Terms 1846:59317 · free 1846:59769 · tooltip 1846:58233) & Order Review (1846:57363 · 3545:29328 · Net 4331:88271) --- */
function fgFooterCo(){return fgFooter()}
function frCo(o){o=o||{};const net=o.net,free=o.free,rev=o.review,chk=net||o.chk;
 const steps=`<div class="fgsteps"><ol><li class="on"><span>Shipping</span><i>${im('done.svg',10,6)}</i></li><li class="on"><span>Payment</span><i>${rev?im('done.svg',10,6):'2'}</i></li><li class="${rev?'':'off'}"><span>Order Review</span><i>3</i></li></ol></div>`;
 const csel=(t,w)=>`<div class="fgcsel"${w?` style="width:${w}px"`:''}><span class="fgmc">${im('master.svg',43,25)}</span><span class="t">${t}</span>${im('small-select.svg',11,7,'ar')}</div>`;
 const shipFree=net||free;const freeTag=s=>`<span class="fgfree">${im('truck.svg',16,12)}<span${s?` style="${s}"`:''}>FG Free Shipping</span></span>`;
 let left;
 if(!rev){const info=`<span class="tipw" id="co-tip" style="cursor:pointer">${im('info.svg',14,14)}${o.tip?`<div class="fgtip" onclick="event.stopPropagation()"><div class="h"><span>Use Another Card For Label It Shipping</span><img src="${FA}close.svg" width="12" height="12" alt="" id="co-tx"></div><div class="b">You may use a different credit card for Label It shipping fees. This card is only charged when your shipping label is created. Your order total will still be authorized and captured using your default card.</div></div>`:''}</span>`;
  const chkRow=free?'':`<div class="chk ${net?'dis':''}" id="co-chk">${chk?im('cb-checked.svg',20,20):'<span class="fbx"></span>'}<span>Use another card for Label It shipping</span>${info}</div>`;
  const lis=chk&&!free?`<div class="lis"><div class="h">Shipping Fee (Label It)</div>${csel(`ending in 1234 (${BUYER})`,746)}</div>`:'';
  let opts;
  if(net)opts=`<div class="opt sm"><div class="rad" data-pm="cc">${im('radio-off.svg',18,18)}<span class="l16">Credit Card</span></div></div>
   <div class="opt sm" style="gap:16px"><div class="rad" data-pm="net">${im('radio-on.svg',18,18)}<span class="l16">Net 30</span><span class="nb"><span class="bal">Available Net Terms: $1,000.00</span></span></div>
   <div class="ngr">${im('notice-i.svg',12,12)}<div>$175.50 is reserved and will be deducted from your Available Net Terms with the final total adjusted at payment.<br>Additional fees and/or discounts by the seller may change the total. The difference is charged to your selected net terms card if the total exceeds your net balance.<br>Net credits used for preorders are reserved unless the order is canceled.</div></div>
   <div class="scl"><div class="h">Select a card for any remaining fees after net terms.${im('info2.svg',14,14)}</div><div class="fb"><span class="vb">${im('visa.svg',29,8)}</span>ending in 4242${im('sel-arrow.svg',10,6,'ar')}</div></div></div>`;
  else opts=`<div class="opt"><div class="rad" data-pm="cc"><span style="width:18px;height:18px;border:1px solid #ddd;border-radius:9px;background:#fff;position:relative;display:inline-block"><span style="position:absolute;left:3px;top:3px;width:10px;height:10px;border-radius:5px;background:#333"></span></span><span class="l" style="padding-left:0">Credit Card</span></div>${csel(free?'ending in 4444':`ending in 4444 (${BUYER})`)}</div>
   ${free?'<div class="bnpl"><h4><span>Buy Now, Pay Later</span> with Dynamic Net Terms</h4>Dynamic Net Terms offer flexible 60, 45, or 30-day terms tailored to your business with no fees or penalties.<small>Learn More</small></div>':`<div class="opt sm"><div class="rad" data-pm="net">${im('radio-off.svg',18,18)}<span class="l16">Net 30</span><span class="nb"><span class="bal">Available Net Terms: $245.90</span><span class="bn">Buy Now, Pay Later with Dynamic Net Terms</span></span></div></div>`}`;
  left=`<div class="fcard pmc ${net?'p24':''}" style="position:relative"><h2>Payment Method</h2><div class="cy">Choose your payment</div>${opts}${chkRow}${lis}</div>
  <div class="fcard scr"><h2>Store Credit &amp; Rewards Points</h2><div class="bxw"><div class="vb2"><div class="tp"><h3>Vendor A</h3><div style="display:flex;flex-direction:column;gap:4px"><div class="rw"><span>Order Amount</span><span>$175.50</span></div><div class="rw"><span class="i">Rewards Points ${im('notes.svg',12,12)}</span><span class="ed"><span class="bl">-0 pts </span>/0.01 pts<u>Edit</u></span></div></div></div>
   <div class="bt"><div class="dl"><span>Checkout Amount</span><span>$175.50</span></div><div class="dl"><span>Estimated Rewards</span><span>MAX 11.76 pts</span></div><div class="vbd"><div class="dl"><span>Order Points ${im('notes.svg',12,12)}</span><span>1.76 pts</span></div><div class="dl"><span>Review Points ${im('notes.svg',12,12)}</span><span>MAX 10.00 pts</span></div></div></div></div></div></div>`}
 else{const two=o.two;const pc=(lbl,t,nm)=>`<div class="c">${lbl?`<div class="k">${lbl}</div>`:''}<div class="n">${t}</div><p>100 SAMPLE AVE<br>LOS ANGELES, CA 90015<br>United States</p></div>`;
  const mc=`<span class="fgmc">${im('master.svg',43,25)}</span>`;
  const pay=!two?`<div class="pc"><div class="hh">Credit Card</div>${pc('',`${mc}ending in 4444 (${BUYER})`)}</div>`
   :net?`<div class="pc"><div class="hh">Payment</div><div style="display:flex"><div style="flex:1">${pc('Payment • 1 of 2',`<span style="font-weight:500">Net 30</span> <span class="nb"><span class="bal">Net Terms Card</span></span>`)}<div style="padding:0 16px 16px;font:400 12px/18px Roboto;color:#333"><span style="display:flex;gap:8px;align-items:center"><span class="vb" style="width:42px;height:24px;border:1px solid #ddd;display:flex;align-items:center;justify-content:center">${im('visa.svg',29,8)}</span>ending in 4242</span></div></div><div style="flex:1;border-left:1px solid #ddd">${pc('Payment • 2 of 2 (Label It Shipping)',`<span style="font-weight:500">Credit Card</span>`)}<div style="padding:0 16px 16px;display:flex;gap:8px;align-items:center;font:500 13px/24px Roboto">${mc}ending in 1234 (${BUYER})</div></div></div></div>`
   :`<div class="pc two" style="flex-direction:column"><div style="display:flex"><div class="hh" style="flex:1">Credit Card</div><div class="hh" style="flex:1;border-left:none"></div></div><div style="display:flex"><div style="flex:1">${pc('Payment • 1 of 2',`${mc}ending in 4444 (${BUYER})`)}</div><div style="flex:1">${pc('Payment • 2 of 2 (Label It Shipping)',`${mc}ending in 1234  (${BUYER}2)`)}</div></div></div>`;
  left=`<div class="fcard rv"><h2>Order Review &amp; Confirmation</h2><div class="rvt"><div class="sa"><div class="hh">Shipping Address</div><div class="ds"><b>Sample Boutique</b><br>100 SAMPLE AVE<br>LOS ANGELES, CA 90015<br>UNITED STATES</div></div>${pay}</div>
   ${net&&two?'<div style="background:#fff8e6;padding:10px 12px;font:400 12px/18px Roboto;color:#f29d0e">ⓘ Net terms used for preorders are reserved and deducted once the seller processes payment. Apply net credits to other orders by removing preorder items from your cart.</div>':''}</div>
   <div class="fcard vc"><div class="tp"><b>Vendor A</b><div class="r">$175.50<div>Label It ${freeTag()}</div></div></div><div class="er"><div><div class="dl"><span>Estimated Rewards</span><span>MAX 11.76 pts</span></div><div class="vbd"><div class="dl"><span>Order Points ${im('notes.svg',12,12)}</span><span>1.76 pts</span></div><div class="dl"><span>Review Points ${im('notes.svg',12,12)}</span><span>MAX 10.00 pts</span></div></div></div></div>
   <div class="yi"><div class="h">Your Items<u>View Details</u></div><div class="rw"><div><b>2 Items</b><div class="th"><span><img src="assets/img/item1.png" alt=""></span><span><img src="assets/img/item2.png" alt=""></span></div></div>${freeTag()}</div></div></div>`}
 const right=`<div class="rc"><div class="tp"><div class="btn" id="co-next">${rev?'Submit Order':'Save &amp; Continue'}</div>${rev?'<div class="agr" style="margin-top:0">By clicking the above SUBMIT ORDER, you agree to FASHIONGO\'s <b>Terms of Use</b>, payment <b>Terms of Use</b> and applicable Vendor\'s <b>Return/Refund Policy</b> and you hereby certify that all items being purchased are for resale.</div>':''}<div class="tot"><span>Total Checkout Amount</span><span>$175.50</span></div></div>
  <div class="ls"><div class="d v"><span>Vendor A</span><span>$175.50</span></div><div class="d a"><span>Item Amount</span><span>$175.50</span></div><div class="d s"><span>Shipping Cost ${im('notes.svg',12,12)}</span>${rev||shipFree?freeTag('font-size:14px'):'<span>Shipping fees apply</span>'}</div></div></div>`;
 const html=`<div class="fgp fgco"><div class="hd">${im('co-fg-logo.svg',144,14)}${im('co-ws-logo.svg',109,12,'w')}</div><div class="wrap"><div class="ret">${im('bc-arrow.svg',4,7)}Return to Shopping Bag</div>${steps}<div class="main"><div class="lc">${left}</div>${right}</div></div>${fgFooterCo()}</div>`;
 const node=rev?(net?'4331:88271':o.two?'1846:57363':'3545:29328'):net?'1846:59317':free?'1846:59769':o.tip?'1846:58233':chk?'1846:58672':'1846:58234';
 const sc=$('#li-frco');sc.innerHTML=`<span class="crumb">FR > Checkout > ${rev?'Order Review & Confirmation':'Payment Method'} · Figma [FR]V0.5 ${node}</span><div class="stage fgs">${html}</div>`;
 const on=(s,f)=>{const e=sc.querySelector(s);if(e)e.onclick=f};
 on('#co-chk',e=>{if(e.target.closest('#co-tip'))return;if(net){toast('Net Terms: a Label It card is required (cannot uncheck).');return}frCo(Object.assign({},o,{chk:!o.chk,tip:false}))});
 on('#co-tip',e=>{e.stopPropagation();frCo(Object.assign({},o,{tip:!o.tip}))});
 sc.querySelectorAll('[data-pm]').forEach(r=>r.onclick=()=>frCo(Object.assign({},o,{net:r.dataset.pm==='net',chk:r.dataset.pm==='net',tip:false})));
 on('#co-next',()=>rev?toast('Order submitted (sample).'):frCo(Object.assign({},o,{review:true,two:!!chk,tip:false})));
 LI.show('li-frco')}

/* ================= MO (430 × 932) ================= */
const mHead=(t,back)=>`<div class="mhd"><div class="l"><span class="bk"${back?` data-mgo="${back}"`:''}>${mi('back.svg',20,20)}</span><h1>${t}</h1></div><span class="x">${mi('close.svg',13,13)}</span></div>`;
const mTabs=`<div class="mtab"><div><span class="i">${mi('tab-home.svg',19,19)}</span>Home</div><div><span class="i">${mi('tab-newin.svg',11,19)}</span>New In</div><div><span class="i">${mi('tab-shop.svg',22,18)}</span>Shop</div><div><span class="i">${mi('tab-bag.svg',16,20)}</span>Bag<b class="bd">2</b></div><div class="on"><span class="i">${mi('tab-account.svg',16,19)}</span>Account</div></div>`;
const mArrow=mi('arrow-fwd.svg',15,28);
const MGROUPS=[['01/15/2026',[{po:'SMP2601A3010',pm:'Ready',st:'Confirmed'}]],
 ['01/13/2026',[{po:'SMP2601A3011 (+2)',pm:'Ready',st:'On The Way<br>To Partner'},{lid:'LI008',po:'SMP2601A3012',pm:'Ready',st:'Dropped Off<br>At Partner'},{lid:'C006',po:'SMP2601A3014',pm:'Completed',st:'Dropped Off<br>At Partner',msg:2,ts:'Label Created'}]],
 ['01/05/2026',[{lid:'LI002',po:'SMP2601A3016',pm:'Completed',st:'Fully Shipped',msg:2,ts:'In Transit'},{lid:'LI001',po:'SMP2601A3017',pm:'Completed',st:'Fully Shipped',msg:2,ts:'Delivered'}]]];
function mItem(r){return `<div class="mitem" data-mdet="${r.lid==='C006'?'cons':r.pm==='Declined'?'declined':r.lid?'single':'pre'}"><div class="l">${r.lid?`<div class="id">${r.lid}</div>`:''}<div class="po">${r.po}</div><div class="pm">Credit Card - ${r.pm==='Declined'?'<span class="er">Declined</span>':r.pm}</div></div>
 <div class="r">${r.msg?`<span class="msg">${r.msg} Messages</span>`:''}<div class="fst"><span>${r.st}</span>${mArrow}</div>${r.ts?`<div class="tk">${r.ts}<br>1ZXXXXXXXXXXXXXXXX (1)</div>`:''}</div></div>`}
function mList(decl){const g=MGROUPS.map(x=>[x[0],x[1].slice()]);if(decl)g.unshift(['01/16/2026',[{lid:'LI007',po:'SMP2601A3013',pm:'Declined',st:'Pending'}]]);
 return `<div class="mph">${mHead('Label It Orders','acct')}<div class="sc"><div class="msb"><div>Newest${mi('arrow-down.svg',17,17)}</div><div>Filter</div></div>${decl?`<img class="mbanner" src="${FM}issues-banner.png" alt="There are some issues with your orders. Please check your orders below and take action accordingly.">`:''}
 ${g.map(x=>`<div class="mdate">${x[0]}</div>${x[1].map(mItem).join('')}`).join('')}</div>${mTabs}</div>`}
function mAcct(){const nav=[['My Orders',['Orders','Merged Orders','Returns','Label It Orders']],['My Account',['Account Info','My Cards','My Reviews<span class="nw">NEW</span>','My Rewards']],['The Premier Program',['Benefits','Events','The Premier Tracker']],['Support',['Help Center','Blog','Contact Us']],['Company',['About FASHIONGO','About Dropshipping','Careers']],['Service',['Dynamic Net Terms','FG Free Shipping<span class="nw">NEW</span>','Rewards Program','Style Match<sup>+</sup>','FASHIONGO WEEK','Buyer Referral Affiliate Program']],['Legal &amp; Privacy',['Terms Of Use','Buyer Services Agreement','Privacy Policy','Cookie Preference','Do Not Sell My Personal Information']]];
 return `<div class="mph"><div class="sc macc"><div class="ftop"><div class="nm"><b>${BUYER}</b><div class="nt">Net Terms<a>Order now, Pay later${mi('arrow-r-teal.svg',5,11)}</a></div></div><div class="sv"><span>You’ve saved <b>$112</b> in the last 12 months</span>${mi('arrow-r-teal-sm.svg',5,8)}</div>
 <div class="qk"><div>${mi('ic-orders.svg',17,18)}Orders</div><div>${mi('ic-fav.svg',18,17)}Favorites</div><div>${mi('ic-chat.svg',19,18)}Chat<span class="b">14</span></div></div></div>
 <div class="rw"><div class="fbx"><span class="lg">${mi('rewards.svg',72,80)}</span><div class="tx"><b>FG Rewards</b><span>Available points: <em>7.50</em></span></div>${mi('arrow-r-gray-sm.svg',5,8)}</div></div>
 <div class="nav"><div class="lst">${nav.map(g=>`<div class="g">${g[0]}</div>${g[1].map(x=>`<div class="i ${x==='Label It Orders'?'hl':''}" ${x==='Label It Orders'?'data-mgo="list"':''}><span>${x}</span>${mi('arrow-r-gray.svg',7,11)}</div>`).join('')}`).join('')}</div><div class="so" style="margin:16px 0 0">Sign Out${mi('signout.svg',16,16)}</div></div></div>${mTabs}</div>`}
const MTX={};
function mDet(k,open){if(MTX[k]!==undefined)open=MTX[k];const cons=k==='cons',free=k==='free',dec=k==='declined',pre=k==='pre';
 const lid={single:'LI008',pre:'',declined:'LI007',cons:'C006',free:'C005'}[k];const pos=cons?['SMP2601A3014','SMP2601A3009']:free?['SMP2601A3018','SMP2601A3019','SMP2601A3020']:[dec?'SMP2601A3013':'SMP2601A3012'];
 const st=cons?'Shipped (01/15/2026)':free?'Fully Shipped (01/15/2026)':dec?'Dropped off at partners (01/13/2026)':'Confirmed (01/13/2026)';
 const r=(a,b)=>`<div class="r"><span>${a}</span><span>${b}</span></div>`;
 const pay=free?'':`<div class="gl">Payment for Shipping</div>${r('Payment Method',`Master ending 1234 (${BUYER})`)}${cons?'':`<div class="r"><span></span><span><span class="cc" data-cc>CHANGE CARD</span></span></div>`}${r('Payment Status',dec?'Pending':cons?'Completed':'Ready')}`;
 const tx=free?'':(open?`<div class="mlink" data-tx>Close Transaction History</div><div class="mtx"><div style="display:flex;flex-direction:column;gap:4px"><div class="rw"><span>01/14/2026 11:23:04 PM</span><span class="b">MASTER ending in 1234<br>(${BUYER})</span></div><div class="rw" style="padding-bottom:6px"><span>${cons?'$49.00':dec?'$12.00':'$19.00'}  (Label It Shipping)</span>${dec?'<span class="er">Declined</span>':`<span>Auth &amp; Captured&nbsp;&nbsp;<span class="ok">${im('success.png',13,13)}Success</span></span>`}</div>${dec?`<div class="eb">${mi('card-failed.svg',16,16)}Please contact the card issuer for more info.</div>`:''}</div><div class="cl" data-tx>Close</div></div>`:`<div class="mlink" data-tx style="padding-top:6px">View Transaction History</div>`);
 return `<div class="mph tall" data-k="${k}" data-open="${open?1:0}">${mHead('Order Info','list')}<div>${dec?`<div class="merr">${im('warn.png',26,26)}<p>We could not process the order due to an issue with the card used for Label It shipping. Please update the card to avoid delays.</p></div>`:''}
 <div class="mh4">Order Details</div><div class="mkv">${r('Label It ID',lid)}${pos.map((p,i)=>r(i?'':'Included Orders',`<u>${p}</u>`)).join('')}${r('Order Status',st)}${pay}</div>${tx}
 <div class="mh4" style="margin-top:20px">Shipping Details</div><div class="mship">${cons?r('Tracking Number','Label Created'):''}${r('Shipping Method','UPS Ground (1-5 Days)')}${r('Shipping Preference','Label it')}${r('Labeling Partner Info',`${LP.name}<br>LOS ANGELES, CA 90021`)}${r('Shipping Address',ADDR.slice(0,4).join('<br>'))}</div>
 <div class="mdi">If you have any delivery issues, please contact<br><a>FashionGo customer service</a>.</div>
 ${free||pre?'<div style="height:24px"></div>':`<div class="mpn"><div class="hd">Partner Notes</div>${NOTES.slice(0,3).map(n=>`<div class="c"><span>${n[0]}</span><small>Jan 14, 2026 1:39 pm</small></div>`).join('')}</div>`}</div></div>`}
function mOldList(){const R=[['01/15/2026',[['Vendor A','SMP2601A3010','$886.67','Ready','New','']]],['01/13/2026',[['Vendor B','SMP2601A3014','$265.37','Completed','Confirmed',''],['Vendor C','SMP2601A3012','$704.42','Completed','Dropped Off<br>At Partners',''],['Vendor A','SMP2601A3015','$526.50','Completed','Fully Shipped','Label Created']]],['01/05/2026',[['Vendor A','SMP2601A3016','$274.50','Ready','Fully Shipped','In Transit']]]];
 return `<div class="mph">${mHead('Order History')}<div class="sc"><div class="msb"><div>Newest${mi('arrow-down.svg',17,17)}</div><div>Filter</div></div>${R.map(g=>`<div class="mdate">${g[0]}</div>${g[1].map(x=>`<div class="mitem" data-mgo="olddet"><div class="l" style="gap:8px"><div class="id">${x[0]}</div><div class="po">${x[1]}</div><div class="amt">${x[2]}</div><div class="pm">Credit Card - ${x[3]}</div></div><div class="r" style="justify-content:flex-start"><span class="chat">Chat</span><div class="fst"><span>${x[4]}</span>${mArrow}</div>${x[5]?`<div class="tk">${x[5]}<br>1ZXXXXXXXXXXXXXXXX (1)</div>`:''}</div></div>`).join('')}`).join('')}</div>${mTabs}</div>`}
function mOldDet(){const r=(a,b,s)=>`<div class="r" style="font-size:12px${s?';'+s:''}"><span>${a}</span><span style="text-align:right">${b}</span></div>`;
 return `<div class="mph tall">${mHead('Order Info','oldlist')}<div><div style="margin:10px 15px;background:#eef7f7;padding:8px 10px;display:flex;gap:6px;font:400 12px/16px Roboto">${im('info.svg',14,14)}<span>This order was placed via Label It. View details on the <u data-mgo="det">Label It Order Details</u> page.</span></div>
 <div class="mh4">Order Amount</div><div class="mkv">${r('Total Quantity','27')}${r('Order Amount','$526.50')}${r('Vendor Promotion','<span style="color:#e33">-$0.00</span>')}${r('Shipping Fee','$0.00')}${r('<b>Total Amount</b>','<b>$526.50</b>')}</div>
 <div class="mh4" style="margin-top:12px">Order Details</div><div class="mkv">${r('Vendor','Vendor A')}${r('Order Date','01/13/2026')}${r('Order Number','SMP2601A3012')}${r('Consolidation ID','C006')}${r('Order Total','$526.50')}${r('Order Status','Dropped off at partners<br>(01/13/2026)')}${r('Payment Method',`Master ending 4444 (${BUYER})`)}${r('Payment Status','Completed')}</div><div class="mlink" style="padding-top:6px">View Transaction History</div>
 <div class="mh4" style="margin-top:12px">Shipping Details</div><div class="mkv">${r('Tracking Number','<span style="color:#159e9e;text-decoration:underline">1ZXXXXXXXXXXXXXXXX</span>')}${r('Shipping Method','Label It / UPS Ground (1-5 Days)')}${r('Shipping Address',ADDR.slice(0,3).join('<br>'))}</div>
 <div class="mh4" style="margin-top:12px">Item(s) Ordered</div><div style="padding:12px 15px;display:flex;gap:12px;font:400 12px/18px Roboto"><img src="assets/img/item1.png" width="70" height="105" alt="" style="object-fit:cover"><div><b style="font-weight:500">Sample Squared Neckline Dress</b><br>SMP-8533-KR<br>$23.75<br><br>OCEAN BLUE · QTY: 6 · TOTAL: $142.50</div></div>
 <div style="margin:12px 15px 20px;background:#ffd800;text-align:center;font:500 13px/36px Roboto">Reorder</div></div></div>`}
function mCo(k){const net=k==='net',chk=k==='chk'||net,rev=k==='review';
 const steps=`<div class="stp"><ol><li class="on">Shipping<i>${im('done.svg',10,6)}</i></li><li class="${rev?'on':''}">Payment<i>${rev?im('done.svg',10,6):'2'}</i></li><li class="${rev?'':'off'}">Order Review<i>3</i></li></ol></div>`;
 const mcI=`<span class="fgmc" style="width:30px;height:20px;border:none">${im('master.svg',31,20)}</span>`,vI=`<span style="width:42px;height:24px;border:1px solid #ddd;display:flex;align-items:center;justify-content:center">${im('visa.svg',29,8)}</span>`;
 if(rev)return `<div class="mph">${mHead('Order Review')}<div class="sc mco">${steps}<div class="rvs"><h4>Order Summary</h4><div class="rr"><b style="font-weight:500">Vendor A</b><b style="font-weight:500">$175.50</b></div><div class="rr" style="color:#666">Item Amount<span>$175.50</span></div><div class="rr" style="color:#666">Shipping Cost<span class="fgfree" style="font-size:10px">${im('truck.svg',16,12)}FG Free Shipping</span></div></div>
  <div class="rvs"><h4>Shipping Address</h4><span style="color:#666">${ADDR.slice(0,4).join('<br>')}</span></div>
  <div class="rvs"><h4>Payment Method (1 of 2)</h4><div class="cd">${im('visa.svg',29,8)}<div><b>Ending In 0341 (${BUYER})</b><br><span style="color:#666">100 SAMPLE AVE<br>LOS ANGELES, CA 90015<br>United States</span></div></div></div>
  <div class="rvs"><h4>Payment Method (1 of 2)(Label It)</h4><div class="cd">${im('visa.svg',29,8)}<div><b>Ending In 1234 (${BUYER}2)</b><br><span style="color:#666">100 SAMPLE AVE<br>LOS ANGELES, CA 90015<br>United States</span></div></div></div></div>
  <div class="mco"><div class="ft"><div class="t"><span>Total Checkout Amount</span><span>$175.50</span></div><div class="b">Submit Order</div><small>By clicking the above SUBMIT ORDER, you agree to FASHIONGO's Terms of Use, payment Terms of Use, and applicable Vendor's Return/Refund Policy and you hereby certify that all items being purchased are for resale.</small></div></div></div>`;
 const radio=on=>on?im('radio-on.svg',18,18):im('radio-off.svg',18,18);
 return `<div class="mph">${mHead('Payment')}<div class="sc mco">${steps}<div class="pc"><h3>Payment Method</h3>
  <div class="op" style="${net?'':'padding-bottom:16px'}"><div class="rd">${radio(!net)}Credit Card</div>${net?'':`<div class="sl">${mcI}ending in 4444 (${BUYER})${im('small-select.svg',11,7,'ar')}</div>`}</div>
  <div class="op"><div class="rd">${radio(net)}Net 30</div><span class="bal">Available Net Balance: $1,000.00</span>${net?`<div class="ngr">${im('notice-i.svg',12,12)}<div>$161.10 is reserved and will be deducted from your available net balance with the final total adjusted at payment.<br><br>Additional fees and/or discounts by the seller may change the total. The difference is charged to your selected net terms card if the total exceeds your net balance.<br><br>Net credits used for preorders are reserved unless the order is canceled.</div></div><div style="font:400 12px Roboto;color:#666;display:flex;gap:4px;align-items:center">Select a card for fees above your available net balance${im('info2.svg',14,14)}</div><div class="sl" style="width:280px">${vI}ending in 4444 (${BUYER})${im('small-select.svg',11,7,'ar')}</div>`:''}</div>
  <div class="ck">${chk?im('cb-checked.svg',20,20):'<span class="fbx"></span>'}Use another card for Label It shipping${im('info.svg',14,14)}</div>${chk?`<div class="sl" style="margin-top:12px;width:333px">${vI}ending in 1234 (${BUYER}2)${im('small-select.svg',11,7,'ar')}</div>`:''}</div>
  <div class="cp">Credits &amp; Points</div><div class="vc"><div class="rr" style="color:#333;font-size:16px"><span>Vendor A</span><span>$175.50 ⌃</span></div><div class="rr"><span>Item Amount</span><span style="color:#333">$175.50</span></div><div class="rr"><span>Rewards Points</span><span><span style="color:#649ef6">-0 pts</span> Edit</span></div></div></div>
  <div class="mco"><div class="ft"><div class="t"><span>Total Checkout Amount</span><span>$175.50</span></div><div class="b">Save &amp; Continue</div></div></div></div>`}
function mo(o){o=o||{};const v=o.v||'pair';
 const P={acct:['My Account (Label It Orders menu added)','1846:46501',mAcct],list:['Label It Orders','1846:47183',()=>mList()],decl:['Label It Orders · card declined','5710:36081',()=>mList(true)],
  det:['Order Info · single','1846:50973',()=>mDet('single')],detFree:['Order Info · free shipping','7457:33289',()=>mDet('free')],detPre:['Order Info · before ID is created','5762:36743',()=>mDet('pre')],detCons:['Order Info · consolidated · transactions open','1947:103094',()=>mDet('cons',true)],detDecl:['Order Info · card declined','2606:43574',()=>mDet('declined',true)],
  oldlist:['Order History (existing)','1846:45234',mOldList],olddet:['Order Info (existing order)','1914:34189',mOldDet],coPay:['Checkout · Payment','1846:60212',()=>mCo('')],coChk:['Checkout · another card checked','1846:60432',()=>mCo('chk')],coNet:['Checkout · Net Terms','1846:60875',()=>mCo('net')],coRev:['Checkout · Order Review (1 of 2 / 2 of 2)','1846:58033',()=>mCo('review')]};
 const keys=v==='pair'?['list','det']:[v];
 const sc=$('#li-mo');sc.innerHTML=`<span class="crumb">MO > My Account > Label It Orders · Figma [FR]V0.5 ${keys.map(x=>P[x][1]).join(' · ')}</span><div class="stage"><div class="mrow">${keys.map(x=>`<div><div class="mcap">${P[x][0]} · ${P[x][1]}</div>${P[x][2]()}</div>`).join('')}</div></div>`;
 const go=x=>{const i=SVC_S.find(s=>s.id==='li-mo').sc.findIndex(c=>c.v===x);if(i>=0)LI.run('li-mo',i)};
 sc.querySelectorAll('[data-mgo]').forEach(e=>{e.style.cursor='pointer';e.onclick=ev=>{ev.stopPropagation();go(e.dataset.mgo)}});
 sc.querySelectorAll('[data-mdet]').forEach(e=>e.onclick=()=>go({single:'det',pre:'detPre',cons:'detCons',declined:'detDecl'}[e.dataset.mdet]));
 sc.querySelectorAll('[data-tx]').forEach(e=>e.onclick=()=>{const ph=e.closest('[data-k]');const k=ph.dataset.k;MTX[k]=!(ph.dataset.open==='1');mo(o)});
 sc.querySelectorAll('[data-cc]').forEach(e=>e.onclick=()=>toast('Card selection sheet opens (sample).'));
 LI.show('li-mo')}

const moS=v=>()=>{Object.keys(MTX).forEach(k=>delete MTX[k]);mo({v})};

/* ================= scenarios ================= */
const va=o=>()=>{vaReset(o);vaRender()};
window.SVC_S=[
 {g:'Label It · Vendor Admin'},
 {id:'li-va',t:'Order Details',sub:'Shipping Information · On the way to Partner',sc:[
  {g:'FG Free Shipping order'},{t:'New Orders (before confirmation)',f:va({stage:'new'})},{t:'Confirmed · before box entry',f:va({stage:'confirmed'})},{t:'Box entered · before Capture (On the way disabled + tooltip)',f:va({stage:'boxed'})},
  {t:'Capture done · On the way to Partner enabled',f:va({stage:'captured'})},{t:'After On the way to Partner (no refund, box or LP changes)',f:va({stage:'otw'})},
  {t:'LP drop-off → Fully Shipped · Partner Received',f:va({stage:'received'})},{t:'LP edits box (Latest [LP])',f:va({stage:'received',lp:true})},{t:'Shipping fee up → yellow Adjustment banner',f:va({stage:'received',lp:true,adj:3.95})},{t:'Consolidated (blue banner in Box modal)',f:va({stage:'received',lp:true,cons:true})},
  {g:'Paid Shipping order'},{t:'Confirmed · before box entry (banner added)',f:va({ship:'paid',stage:'confirmed'})},{t:'Box saved (Save Box Info, no cost calculation)',f:va({ship:'paid',stage:'boxed'})},{t:'Capture done (LP resend TBD)',f:va({ship:'paid',stage:'captured'})},{t:'After LP drop-off',f:va({ship:'paid',stage:'received',lp:true})},
  {g:'Vendor Promotion free shipping'},{t:'Capture done · vendor promotion info only',f:va({ship:'vp',stage:'captured'})}]},
 {id:'li-vabox',t:'Box Information modal',sub:'History · Adjustment',sc:[
  {g:'Free Shipping'},{t:'Case 1 · Editable',f:()=>boxModal({mode:1,ship:'free'})},{t:'Case 2 · View Only (Fully Shipped)',f:()=>boxModal({mode:2,ship:'free'})},{t:'Case 3 · History collapsed',f:()=>boxModal({mode:3,ship:'free'})},{t:'Case 4 · History open',f:()=>boxModal({mode:4,ship:'free'})},{t:'Case 5 · Adjustment banner',f:()=>boxModal({mode:5,ship:'free'})},{t:'Case 6 · consolidated shipping',f:()=>boxModal({mode:6,ship:'free'})},
  {g:'Paid Shipping'},{t:'Case 1 · Editable (Save Box Info)',f:()=>boxModal({mode:1,ship:'paid'})},{t:'Case 2 · View Only',f:()=>boxModal({mode:2,ship:'paid'})},{t:'Case 3 · History collapsed',f:()=>boxModal({mode:3,ship:'paid'})},{t:'Case 4 · History open',f:()=>boxModal({mode:4,ship:'paid'})},{t:'Case 5 · consolidated shipping',f:()=>boxModal({mode:6,ship:'paid'})}]},
 {g:'Label It · Front · Mobile'},
 {id:'li-frhist',t:'Label It Order History',sc:[{t:'List',f:()=>frHist()},{t:'Card declined (error bar + icon)',f:()=>frHist({declined:true})},{t:'Order Status filter options',f:()=>frHist({openStatus:true})},{t:'Needs Attention modal',f:()=>frHist({declined:true,needs:true})},{t:'Empty list',f:()=>frHist({empty:true})}]},
 {id:'li-frdet',t:'Label It Order Detail',sc:[{t:'Single · Confirmed',f:()=>frDet({k:'single'})},{t:'Before payment (no Label It ID)',f:()=>frDet({k:'pre'})},{t:'Drop-off · shipping fee card declined',f:()=>frDet({k:'declined'})},{t:'Consolidated · Shipped (receipt link · transactions)',f:()=>frDet({k:'cons'})},{t:'Free shipping (payment area hidden)',f:()=>frDet({k:'free'})}]},
 {id:'li-frold',t:'Order History · Order Details',sub:'Changes to existing screens',sc:[{t:'Order History · new statuses',f:()=>frOld()},{t:'Order Status filter (new options)',f:()=>frOld({filter:true})},{t:'Order History · Tracking Status badge',f:()=>frOld({badge:true})},{t:'Order Details · Label It notice',f:()=>frOld({view:'detail'})}]},
 {id:'li-frco',t:'Checkout · Payment',sub:'Label It shipping fee card',sc:[{g:'Payment Method'},{t:'Paid shipping · Credit Card (unchecked)',f:()=>frCo()},{t:'Use a different card checked',f:()=>frCo({chk:true})},{t:'Tooltip popup',f:()=>frCo({tip:true})},{t:'Net Terms (required, cannot uncheck)',f:()=>frCo({net:true})},{t:'Free shipping (no card selection)',f:()=>frCo({free:true})},
  {g:'Order Review'},{t:'1 card (same as before)',f:()=>frCo({review:true})},{t:'2 cards · 1 of 2 / 2 of 2',f:()=>frCo({review:true,two:true,chk:true})},{t:'Net Terms · 1 of 2 / 2 of 2',f:()=>frCo({review:true,two:true,net:true})}]},
 {id:'li-mo',t:'Mobile',sub:'Label It Orders',sc:[{t:'Label It Orders list · detail (side by side)',v:'pair',f:moS('pair')},{g:'My Account · list'},{t:'My Account (Label It Orders menu)',v:'acct',f:moS('acct')},{t:'Label It Orders list',v:'list',f:moS('list')},{t:'List · card declined banner',v:'decl',f:moS('decl')},
  {g:'Order Info (detail)'},{t:'Single · Confirmed',v:'det',f:moS('det')},{t:'Free shipping (no payment area)',v:'detFree',f:moS('detFree')},{t:'Before payment (no Label It ID)',v:'detPre',f:moS('detPre')},{t:'Consolidated · Shipped · transactions',v:'detCons',f:moS('detCons')},{t:'Card declined',v:'detDecl',f:moS('detDecl')},
  {g:'Changes to existing screens'},{t:'Order History',v:'oldlist',f:moS('oldlist')},{t:'Order Info (existing order · Label It notice)',v:'olddet',f:moS('olddet')},
  {g:'Checkout'},{t:'Payment · default',v:'coPay',f:moS('coPay')},{t:'Payment · another card checked',v:'coChk',f:moS('coChk')},{t:'Payment · Net Terms',v:'coNet',f:moS('coNet')},{t:'Order Review · 1 of 2 / 2 of 2',v:'coRev',f:moS('coRev')}]}
];
})();
