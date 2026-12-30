
(function(){
const $=q=>document.querySelector(q);
const ck=(o)=>{const d={'#sc-ups':true,'#sc-intl':false,'#sc-free':false,'#sc-ins':false,'#sc-unval':false};Object.assign(d,o||{});Object.entries(d).forEach(([k,v])=>{const e=$(k);if(e)e.checked=v})};
const BX=[{d:['17','11','3'],w:'25',dv:'120'},{d:['19','12','3'],w:'27',dv:'120'}];
const sw=(o,f)=>{rv('old');ck(f);swReset();W.fgfs=null;W.fs100=false;const _b=document.querySelector('#fs-badge');if(_b)_b.remove();Object.assign(W,{pref:'Ship with FG',method:UPS[0]},o);W.savedPref=W.pref;swRender();typeof adRender==='function'&&adRender()};
const ds=(k,f)=>{rv('old');ck(f);swReset();W.fgfs=null;const _b=document.querySelector('#fs-badge');if(_b)_b.remove();reset(k)};
const tryPref=(f,msg)=>{rv('old');ck(f);swReset();swRender();const p=$('#sw-pref');setTimeout(()=>{p.value='Ship with FG';p.dispatchEvent(new Event('change'))},50)};
const clickM=(sel)=>setTimeout(()=>{const a=document.querySelector(sel);a&&a.click()},80);
const clickN=(sel,n)=>setTimeout(()=>{const a=document.querySelectorAll(sel)[n];a&&a.click()},80);
const closeAll=()=>document.querySelectorAll('.ov.on').forEach(o=>o.classList.remove('on'));
const S=[
 {g:'Vendor Admin'},
 {id:'va-list',t:'Order List',sub:'Confirmed Orders',sc:[
   {g:'Actual screen (dev)'},{t:'Confirmed Orders list',f:()=>rl('real')},
   {g:'Based on Figma'},{t:'Tracking Status column',f:()=>rl('old')},
   {t:'Tracking Status modal · Label Created',f:()=>{rl('old');clickN('#va-list [data-modal="m-status"]',0)}},
   {t:'Tracking Status modal · In Transit',f:()=>{rl('old');clickN('#va-list [data-modal="m-status"]',1)}},
   {t:'Tracking Status modal · Delivered',f:()=>{rl('old');clickN('#va-list [data-modal="m-status"]',2)}},
   {g:'FG Free Shipping'},{t:'Real screen · FG Free Shipping in Shipment column',f:()=>rl('real')},{t:'Trying to merge a free shipping order',f:()=>{rl('real');dlg('Free Shipping Orders Cannot Be Merged','Orders with free shipping applied cannot be merged with other orders.',[['Close',1]])}}]},
 {id:'va-swfg',t:'Order Details',sub:'Shipping Information',sc:[
   {g:'Actual screen (dev)'},
   {t:'Direct Shipping',f:()=>rv('direct')},
   {t:'Ship with FG · before label creation',f:()=>rv('swfg_new')},
   {t:'Ship with FG · Label Created (FG free shipping)',f:()=>rv('swfg_label')},
   {g:'Ship with FG flow'},
   {t:'SWFG selected · before box entry',f:()=>sw({})},
   {t:'Draft saved (box info complete)',f:()=>sw({draft:true,boxes:JSON.parse(JSON.stringify(BX))})},
   {t:'Label Created · payment Ready',f:()=>sw({label:'1Z999AA10123456784',boxes:JSON.parse(JSON.stringify(BX)),fee:15.8})},
   {t:'Label Created · Authorized',f:()=>sw({label:'1Z999AA10123456784',boxes:JSON.parse(JSON.stringify(BX)),fee:15.8,pay:'Authorized'})},
   {t:'Label Created · Captured (Payment Completed)',f:()=>sw({label:'1Z999AA10123456784',boxes:JSON.parse(JSON.stringify(BX)),fee:15.8,pay:'Completed'})},
   {t:'After Label Void (SWFG unavailable for this order)',f:()=>sw({pref:'Direct Shipping',pay:'Completed',swBlocked:true,voidUsed:true})},
   {t:'Insurance selected (Declared Value)',f:()=>sw({label:'1Z999AA10123456784',boxes:JSON.parse(JSON.stringify(BX)),fee:15.8},{'#sc-ins':true})},
   {t:'Address check failed (Unvalidated)',f:()=>sw({},{'#sc-unval':true})},
   {g:'SWFG cannot be selected'},
   {t:'International address',f:()=>tryPref({'#sc-intl':true})},
   {t:'PO Box address (dev)',f:()=>{sw({pref:'Direct Shipping'});dlg('Ship with FG Unavailable','Ship with FG is not available for PO Box addresses. UPS/FedEx cannot deliver to PO Boxes.',[['Close',1]])}},
   {t:'No active SWFG carrier',f:()=>tryPref({'#sc-ups':false})},
   {g:'FG Free Shipping (dev wording + V0.4 · FGM 2/25 rules)'},
   {t:'FG Free Shipping · before box entry',f:()=>sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'})},
   {t:'FG Free Shipping · FedEx Ground order',f:()=>sw({method:'FedEx Ground (1-5 Days)',fgfs:'fg',label:FS_LAB,boxes:JSON.parse(JSON.stringify(BX)),fee:38.40})},
   {t:'FG Free Shipping · Label Created (dev wording · You pay 50%)',f:()=>sw({method:'UPS Ground (1-5 Days)',fgfs:'fg',label:FS_LAB,boxes:JSON.parse(JSON.stringify(BX)),fee:50.25})},
   {t:'FG Week · Label Created (FG 100%)',f:()=>sw({method:'UPS Ground (1-5 Days)',fgfs:'week',label:FS_LAB,boxes:JSON.parse(JSON.stringify(BX)),fee:42.10})},
   {t:'You Pay only · $Under 300 → vendor pays 100% (FGM 2/25/25)',f:()=>sw({method:'UPS Ground (1-5 Days)',fgfs:'fg',fs100:true,draft:true,boxes:JSON.parse(JSON.stringify(BX)),fee:50.25})},
   {t:'Vendor Promotion free shipping · Label Created (vendor 100%)',f:()=>sw({method:'UPS Ground (1-5 Days)',fgfs:'vp',label:FS_LAB,boxes:JSON.parse(JSON.stringify(BX)),fee:40.16})},
   {t:'Out of Stock warning (FGM 2/25/25)',f:()=>{sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'});dlg('Confirmation','<b>Are you sure to make the selected item(s) out of stock?</b><br>Please be aware that the item(s) availability status will be changed to out of stock<br><label><input type="checkbox"> Apply to item(s) in other new orders</label><div class="msg" style="margin-top:8px">FG Free Shipping is applied. If out-of-stock items drop the eligible total below $300, you\'ll pay the full shipping fees.</div>',[['Cancel',0],['OK',1,()=>{Object.assign(W,{fs100:true,draft:true,boxes:JSON.parse(JSON.stringify(BX)),fee:45});swRender()}]])}},
   {t:'Quantity change warning (Update)',f:()=>{sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'});dlg('Confirmation','Are you sure to update the selected item(s)?<div class="msg" style="margin-top:8px">FG Free Shipping is applied. If item updates drop the eligible total below $300, you\'ll pay the full shipping fees.</div>',[['Cancel',0],['OK',1]])}},
   {t:'Item removal warning (Delete)',f:()=>{sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'});dlg('Confirmation','Are you sure to delete the selected item(s)?<div class="msg" style="margin-top:8px">FG Free Shipping is applied. If deleting items drops the eligible total below $300, you\'ll pay the full shipping fees.</div>',[['Cancel',0],['OK',1]])}},
   {t:'Backorder creation warning',f:()=>{sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'});dlg('Backorder Confirmation','A new PO will be created for the selected Backorder items. Items not selected from the original PO will remain in the original PO.<div class="msg" style="margin-top:8px">FG Free Shipping is applied. If the eligible total for the original order or any backorders drops below $300 due to backordered items, you\'ll pay the full shipping fees.</div>',[['Cancel',0],['Confirm & Notify Buyer',1]])}},
   {t:'Warning: Shipping From outside mainland',f:()=>{sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'});dlg('Box Information','<b>Shipping From</b>: Hawaii Warehouse: 100 Sample St, Honolulu, HI 96801<div class="msg" style="margin-top:8px;border-color:#f5a524">FG Free Shipping is applied. Please note that you\'ll pay the full shipping fees if the address is updated to a location outside the U.S. (excluding Alaska and Hawaii).</div>',[['Close',1]])}},
   {t:'Ineligible items cannot be added',f:()=>{sw({method:'UPS Ground (1-5 Days)',fgfs:'fg'});dlg('Item Cannot be Added','The selected item is ineligible for free shipping and cannot be added.',[['Close',1]])}},
   {g:'Direct Shipping'},
   {t:'UPS · FedEx · USPS · DHL',f:()=>ds('ups')},{t:'Trucking',f:()=>ds('truck')},{t:'Hand-Delivery / Pick-up',f:()=>ds('hand')},{t:'Others',f:()=>ds('others')},{t:'Consolidation',f:()=>ds('consol')}]},
 {id:'va-wh',t:'Vendor Information',sub:'Warehouse',sc:[
   {t:'Default (2 warehouses registered)',f:()=>{whReset();whRender()}},
   {t:'No US warehouse',f:()=>{whReset();WH.list.forEach(w=>{w.a='';w.n=''});whRender()}}]},
 {id:'va-sm',t:'Shipping Methods',sub:'Setting',sc:[
   {g:'Actual screen (dev)'},{t:'Prefers Ship with FG · in FG Free Shipping',f:()=>rs('real')},
   {g:'Based on Figma'},
   {t:'Existing vendor (Direct by default)',f:()=>{rs('old');$('#sm-free').checked=false;$('#sm-new').checked=false;$('#sm-reset').click()}},
   {t:'New vendor (no default set)',f:()=>{rs('old');$('#sm-free').checked=false;$('#sm-new').checked=true;$('#sm-reset').click()}},
   {t:'Enrolled in FG Free Shipping',f:()=>{rs('old');$('#sm-free').checked=true;$('#sm-new').checked=false;$('#sm-reset').click();$('#sm-free').dispatchEvent(new Event('change'))}}]},
 {g:'Web Admin'},
 {id:'wa-mon',t:'Order Monitoring',sc:[
   {t:'Monitoring list',f:()=>{}},
   {t:'Order Details modal · Standard',f:()=>clickM('#wa-mon [data-type="std"]')},
   {t:'Order Details modal · Express',f:()=>clickM('#wa-mon [data-type="exp"]')}]},
 {g:'Front (Web)'},
 {id:'fr-co',t:'Checkout',sub:'Shipping Method',sc:[
   {t:'Default (Shipping Account registered)',f:()=>{$('#co-acct').checked=true;$('#co-noexp').checked=false;$('#co-reset').click()}},
   {t:'No Shipping Account',f:()=>{$('#co-acct').checked=false;$('#co-noexp').checked=false;$('#co-reset').click()}},
   {t:'Vendor A does not offer Express',f:()=>{$('#co-acct').checked=true;$('#co-noexp').checked=true;$('#co-reset').click()}}]},
 {id:'fr-fs',t:'FG Free Shipping',sub:'Bag · PDP · Checkout · Complete',sc:[
   {g:'Shopping Bag'},{t:'Threshold reached (Free Shipping)',f:()=>fsShow('bag_ok')},{t:'Below threshold ($60 left gauge)',f:()=>fsShow('bag_need')},{t:'During FG Week (FG Week bundle)',f:()=>fsShow('bag_week')},{t:'Non-mainland · PO Box address warning',f:()=>fsShow('bag_po')},
   {g:'PDP · Home'},{t:'PDP banner · add-to-bag toast',f:()=>fsShow('pdp')},{t:'Home intro popup',f:()=>fsShow('home')},
   {g:'Checkout'},{t:'Shipping · free UPS Ground',f:()=>fsShow('ship_ok')},{t:'Shipping · notice on choosing another method',f:()=>fsShow('ship_other')},{t:'Order Processing Issue popup',f:()=>fsShow('issue')},
   {g:'After ordering'},{t:'Order Complete · split orders -SO1/-SO2',f:()=>fsShow('complete')},{t:'Order Details · View related order(s)',f:()=>fsShow('related')}]},
 {id:'fr-hist',t:'Order History',sc:[
   {t:'Order list',f:()=>{}},
   {t:'Shipping Status modal · Label created',f:()=>clickN('#fr-hist [data-modal="m-multi"]',0)},
   {t:'Shipping Status modal · In Transit',f:()=>clickN('#fr-hist [data-modal="m-multi"]',1)},
   {t:'Shipping Status modal · Delivered',f:()=>clickN('#fr-hist [data-modal="m-multi"]',3)}]},
 {id:'fr-detail',t:'Order Details',sc:[
   {t:'Order details (multiple Tracking#, carrier links)',f:()=>{}}]},
 {g:'Mobile'},
 {id:'mo-detail',t:'Order Info',sc:[{t:'Order details (multiple Tracking#, carrier links)',f:()=>{}}]},
 {g:'Email'},
 {id:'email',t:'Buyer Notifications',sc:[
   {t:'Order Delivered',f:()=>{const e=document.querySelectorAll('#email .ex')[0];e&&e.scrollIntoView()}},
   {t:'Second notification email',f:()=>{const e=document.querySelectorAll('#email .ex')[1];e&&e.scrollIntoView()}}]}
];

const FS_LAB='1Z999AA10123456784';
function fsApply(){const on=W.fgfs;const rt=document.querySelector('#sw-mid .rt');if(!rt)return;let b=document.querySelector('#fs-box');
 if(!on){if(b)b.remove();return}
 if(!b){b=document.createElement('div');b.id='fs-box';rt.insertBefore(b,rt.firstChild)}
 const act=W.label||W.draft?W.fee:0;const fg=W.fgfs==='vp'?0:W.fgfs==='week'?act:(W.fs100?0:Math.ceil(act*50)/100);const you=Math.round((act-fg)*100)/100;
 const row=(k,v,c)=>`<div class="fr" style="${c||''}"><span>${k}</span><span>${v}</span></div>`;
 const inp=v=>'<input type="text" disabled value="'+v.toFixed(2)+'" style="width:80px;text-align:right">';
 const tip=t=>' <span title="'+t+'" style="cursor:help;color:#999">ⓘ</span>';
 const TIP_FG="FG Free Shipping is applied. The amount you'll pay will be deducted from your payout. If you adjust the shipping label before shipping, we'll refund any difference in cost.";
 b.innerHTML=(W.label||W.draft?row('Actual Shipping Fee :','+ $ '+inp(act))
  +(W.fgfs==='vp'?row('Vendor Promotion :'+tip("Your free shipping promotion has been applied. When you use Ship with FG, the shipping fee will be deducted from your payout. If you adjust the shipping label before shipping, we'll refund any difference in cost."),'<span style="color:#e5484d">- $</span> '+inp(act)):W.fgfs==='week'&&!W.fs100?row('Covered by FG :','<span style="color:#e5484d">- $</span> '+inp(fg)):row('You pay :'+tip(TIP_FG),'<span style="color:#e5484d">- $</span> '+inp(you)))
  +(W.fs100?'<div style="background:#fff;border:1px solid #d6dbe4;border-radius:4px;padding:8px 10px;font-size:11.5px;color:#555;line-height:1.45;margin:4px 0">FG Free Shipping applies to in-stock items when ordered. If stock changes drop the eligible total below $300 after checkout, the full shipping cost will be deducted from your payout. We recommend carefully reviewing your inventory to prevent this.</div>':'')+'<hr style="border:none;border-top:1px solid #d6dbe4;margin:4px 0">':'');
 const fe=document.querySelector('#sw-mid .rt .fr:not(#fs-box .fr) span');if(fe)fe.innerHTML='Shipping Fee <span style="color:#e5484d">(Free Shipping)</span>:';
 const fee=document.querySelector('#sw-fee');if(fee){fee.value='0.00';fee.disabled=true}
 const pr=document.querySelector('#sw-pref');if(pr&&!W.fs100&&W.fgfs!=='vp')pr.disabled=true;const ch=document.querySelector('#sw-meth-ch');if(ch)ch.style.display=W.fs100||W.fgfs==='vp'?'':'none';
 let bd=document.querySelector('#fs-badge');const t=document.querySelector('#va-swfg .sec .sh');
 if(!bd&&t){bd=document.createElement('span');bd.id='fs-badge';bd.style.cssText='background:#e8f7ee;color:#11825b;border:1px solid #9bd9b8;border-radius:10px;font-size:11px;padding:1px 8px;margin-left:8px';t.appendChild(bd)}
 if(bd&&W.fgfs==='vp'){bd.remove();bd=null}if(bd)bd.textContent=W.fgfs==='week'?'✓ FG Week Free Shipping applied':'✓ FG Free Shipping applied'}
function fsSummary(){const sum=document.querySelector('#va-swfg .oldf .sum');if(!sum)return;const kids=[...sum.children];
 const lab=kids.find(e=>/^Shipping Fee/.test(e.textContent.trim()));const ed=kids.find(e=>e.querySelector&&e.querySelector('.lk')&&/Vendor Promotion/.test(e.textContent));
 if(!sum.dataset.orig){sum.dataset.orig='1';if(lab)lab.dataset.o=lab.innerHTML}
 const on=!!W.fgfs;if(lab)lab.innerHTML=on?'Shipping Fee <span style="color:#e5484d">(Free Shipping)</span>: <span title="FG Free Shipping is applied." style="color:#999;cursor:help">ⓘ</span>':lab.dataset.o;
 const v=lab&&lab.nextElementSibling;const inp=v&&v.querySelector('input');if(inp){if(!inp.dataset.o)inp.dataset.o=inp.value;inp.value=on?'0.00':inp.dataset.o;inp.disabled=on||inp.dataset.dis==='1'}
 if(ed){const l=ed.querySelector('.lk');if(l)l.style.display=on?'none':''}}
const _swR=swRender;swRender=function(){_swR();try{fsApply();fsSummary()}catch(e){console.warn(e)}};
const cur={};
window.rs=function(k){const sc=document.getElementById('va-sm');if(!sc||!sc.querySelector)return;const nf=sc.querySelector('.realf'),of=sc.querySelector('.oldf');
 if(k==='old'){nf.style.display='none';of.style.display=''}else{of.style.display='none';nf.style.display='';const f=document.getElementById('real-sm-if');
  if(!f.srcdoc){f.onload=()=>{const d=f.contentDocument;const _st=d.createElement('style');_st.textContent='.fg-content{min-height:0!important}';(d.head||d.documentElement).appendChild(_st);const H=()=>{f.style.height='200px';f.style.height=d.documentElement.scrollHeight+'px'};H();setTimeout(H,400);setTimeout(H,1500)};f.srcdoc=(window.REAL_HTML||{}).sm||''}}
 typeof fit==='function'&&fit()};
if(document.querySelector('#va-sm .realf'))rs('real');
const b=document.createElement('button');b.id='mk-btn';b.textContent='Mockup';document.body.appendChild(b);
const P=document.createElement('div');P.id='mk';document.body.appendChild(P);
b.onclick=()=>P.classList.toggle('on');
function draw(){const on=document.querySelector('.screen.on');const sid=on&&on.id;let h='<div class="cap">SCREENS</div>';
 S.forEach((x,i)=>{if(x.g){h+=`<div class="grp">${x.g}</div>`;return}
  h+=`<div class="it${x.id===sid?' on':''}" data-i="${i}">${x.t}${x.sub?`<small>${x.sub}</small>`:''}</div>`;
  if(x.id===sid&&x.sc){h+='<div class="sc"><div class="cap">SCENARIO</div>';x.sc.forEach((c,j)=>{if(c.g){h+=`<div class="sg">${c.g}</div>`;return}
    h+=`<label><input type="radio" name="mk-sc" data-i="${i}" data-j="${j}" ${cur[x.id]===j?'checked':''}> ${c.t}</label>`});h+='</div>'}});
 h+='<div class="ft">Scenarios open below the selected screen and change sample states (errors, empty lists, payment steps and so on). They are not part of the real app.</div>';
 P.innerHTML=h}
P.addEventListener('click',e=>{const it=e.target.closest('.it');if(it){const x=S[+it.dataset.i];if(!document.getElementById(x.id)||document.getElementById(x.id)===__N){location.href=window.__PAGEOF[x.id]+'#'+x.id;return}closeAll();show(x.id);draw();return}});
P.addEventListener('change',e=>{const r=e.target;if(r.name!=='mk-sc')return;const x=S[+r.dataset.i],c=x.sc[+r.dataset.j];cur[x.id]=+r.dataset.j;closeAll();try{c.f()}catch(err){console.warn(err)}typeof fit==='function'&&setTimeout(fit,50)});
const _sh=window.show;window.show=show=function(id){_sh(id);draw()};
cur['va-swfg']=3;cur['va-list']=1;cur['va-sm']=1;draw();
})();
