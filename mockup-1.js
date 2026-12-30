
const $=s=>document.querySelector(s)||__N,$$=s=>[...document.querySelectorAll(s)];
const toast=t=>{const e=$('#toast');e.textContent=t;e.style.display='block';clearTimeout(e._t);e._t=setTimeout(()=>e.style.display='none',2600)};
/* ---------- notes per screen ---------- */
const NOTES={
'va-list':['<b>Tracking Status column</b>: shown in the Confirmed and Shipped tabs. Blank before shipping.','Trackable: click the status link to open the Tracking Status modal.','Verification failed (Unable to Track): click the Tracking# link to go to the carrier site.','Untrackable: shows the Shipping Method.','Multiple Tracking#: shows only 1, the one at the earliest stage.','Searching by Tracking Number returns only Confirmed and Shipped (and Merge) orders.','Spec §1.1'],
'va-swfg':['<b>FG Free Shipping</b>: Ship with FG + fixed free Ground shipping (UPS·FedEx·USPS) (vendor can’t change it; only OSM can). The shipping fee area follows dev: Actual Shipping Fee / You pay (+ tooltip), with no FASHIONGO pays line. Buyer Shipping Fee $0 (Free Shipping). FG Week is FG 100%. $300 not reached: You Pay only (full amount) + stock notice. Warnings for Out of Stock, quantity change, deletion, Backorder and addresses outside the mainland. No Vendor Promotion Edit (Spec §1.9)','<b>A single Order Details screen</b>: the Shipping Preference dropdown in Shipping Information switches between the Direct Shipping and Ship with FG layouts. Shipping Method cases for Direct (UPS·Trucking·Hand-Delivery·Others·Consolidation) are in the demo controls at the bottom left.','<b>Save flow</b>: Save → (if format doesn’t match) Check Tracking Format → Confirm Your Tracking Number(s) → Continue to connect SE → status shown','Test input rules: if the number contains <code>delivered</code>it is DE, <code>unknown</code>if this, UN, <code>inuse</code>if this, Already in Use, <code>transit</code>if this, IT; anything else is AC. Numbers not starting with 1Z count as a UPS format error.','<b>Edit mode</b>: an Edit button appears if there is an SE-connected number. You can use Add More, edit, Delete (except the last 1) and Cancel Edit.','Clearing all numbers on a Partially/Fully Shipped order and saving gives the error <i>Please enter at least one tracking number.</i>message. Confirmed orders allow deleting all. (3-1 / 3-2)','Manually choosing Partially/Fully Shipped with the 4 major carriers shows an error. (Only OSM accounts can change it)','Shipping Notes: up to 200 characters; letters, numbers and symbols allowed (Decision 7-6); shown on FR/MO','Spec §1.2','<b>Phase 3</b>: Shipping Information is now a separate section.','Shipping Preference can be changed only when Payment is Ready and there is no label. Turn options on in the scenario panel at the bottom left to see the UPS not activated, international address and Free Shipping popups.','In SWFG, Method shows only UPS, and switching from another Method opens a Switch to Ship with FG? confirmation.','Clicking Authorize or Capture with no label opens Complete Shipping Details.','Box modal: up to 50; dimensions and weight required (2 digits); Declared Value shown only when insurance is selected (max per box $50,000, total no more than Order Amount)','After label creation: automatic Tracking#, Print Label (14 days), Edit or Cancel Shipment (disappears after Capture), Method can’t be changed','<b>FedEx(2025-03)·USPS(2026-06)</b>: choose a UPS/FedEx/USPS option with its rate in the Create confirmation modal (Lowest·New badges, scrolls past 5). With USPS, Create stays disabled until the hazardous materials box is checked. After void, recreate only with the original Method (check with Edit Shipment)','<b>Label Void (2024-12)</b>: Edit or Cancel Shipment is possible 1 time, even after Authorize or Capture. Editing shows Original/Updated Fee and a difference warning → Confirm and Proceed. Capture orders: if higher, deducted at settlement; if lower, buyer is refunded / Authorize orders: if higher, reauthorized; if lower, existing authorization is kept. If canceled after payment, SWFG can’t be used again for this order','<b>Address verification badge</b>(Decision 7-11, delegation rule): VALIDATED/UNVALIDATED, Request Address Correction until the label is created. A label can still be created if verification fails, but the confirmation modal shows a Surcharge warning','Spec §1.4–1.5, §1.5.8, §1.7'],
'va-sm':['<b>Default Settings</b>: Shipping Preference(Yes, I\'ll ship with FG / No, I\'ll ship on my own): the selected card gets a Preferred badge and the other a Secondary badge','Since 2026-06-19, the default Preference for vendors who haven’t set one is Ship with FG (previously Direct Shipping)','With SWFG, Default Shipping Method is UPS·FedEx·USPS only. If you switch to SWFG and the old default isn’t supported, it is reset and Select Shipping Method is shown → saving without a choice shows an error toast','The default is checked automatically in the list below and has a Default badge','List: reorder with ▲▼, expand/collapse, summary of selected options when collapsed (one line, truncated), Select All per carrier','When in FG Free Shipping: UPS Ground·FedEx Ground·USPS GA are checked automatically; the last 1 can’t be unchecked','Spec §1.8'],
'fr-fs':['<b>FG Free Shipping</b>: per vendor $300 (products − Vendor Promo − FG Coupon) or more, US mainland, In-stock and eligible categories. FG Free Shipping from 2025-02-10, FG Week Free Shipping 2025-02-03 to 07','Bag: free shipping vendor items split into Eligible / Not Eligible groups, gauge when short, warning outside the mainland or for PO Box (18 patterns)','PDP: banner and popup, ineligible colors marked, add-to-bag toast 4500ms','Checkout: FG coupon apply removed, shipping fee per group and up to 8 thumbnails, UPS Ground free shipping badge (Standard Shipping after FedEx·USPS, Spec 3.4)','Order Review: Order Processing Issue popup if eligibility changes; with multiple vendors, only orders without issues go through','Order Complete: split orders -SO1/-SO2, Order ID → Order No / Order Details: View related order(s)','Spec §3.5'],
'fr-co':['<b>FedEx V1.0 checkout</b>: per vendor, choose one of Standard / Express or Int\'l / Local, Trucking, or Other / Use My Shipping Account.','Shows only the options the vendor turned on in Shipping Methods, in the vendor’s order (within each group). Sections with none turned on are hidden (see scenarios)','The vendor’s Default option is preselected. Standard is Ground on the 4 major carriers, so buyers can’t pick a carrier','Express: dropdown of non-Ground options from the 4 major carriers. Local/Trucking/Other: one dropdown; choosing Other (Trucking/Cargo) allows typing it in','Use My Shipping Account: shown only if the buyer has registered an account; enter the account number','For FG Free Shipping eligible vendors, choosing a non-Standard option or your own account removes free shipping and shows a banner','Vendor Promotion Free Shipping puts a badge on the vendor’s Default option; Asia Direct+ vendors show only Asia Direct+','Spec §3.4'],
'va-wh':['3 shown by default, up to 6','Set as default radio button. The default warehouse can’t be removed (Cannot Remove Address).','The Remove button is hidden when only 1 warehouse is left.','A duplicate warehouse name or address shows an error toast on save.','Admins can also edit this under the same rules in WA Vendor Detail.','Spec §1.6, §2.4'],
'wa-mon':['Preset: Handling fee / no In Transit for 7 days / no Delivered for 21 days / Hold Transfer / Others+International','Deselect All ↔ Select All toggle','Click a PO to open the Order Details modal. It has a 17Track link, a checkbox (can’t be unchecked once checked) and Staff Notes.','<b>Settlement Date Edit</b>: shown only when it is Standard, Proof of Shipment is checked and it is before the expected date. You can pick from 2 days ahead up to the original date, with no limit on changes; earlier logs are dimmed.','Opening an Express row (ABC1234-MO) shows no Edit button.','Spec §2'],
'fr-hist':['Tracking Status is shown for Confirmed, Shipped, Returned, Consolidated and Merged, not for New, Cancelled or Backordered.','Tracking# longer than 22 characters (FR) is cut with …, and multiples get (n).','Merged appears in the list as Merged Order; see details in Merged Order History.','Click the status link to open the multiple Tracking modal. List on the left, details on the right; Sync Pending and Unable to Track show only the number.','Spec §3.1–3.2'],
'fr-detail':['Tracking# for the 4 major carriers links to the carrier site.','UN status shows Sync Pending within 3 days and Unable to Track after 3 days.','Unable to Track tooltip: Tracking is unavailable…','The Shipping Notes area is hidden when empty.','A CS message is shown for Partially/Fully Shipped.','Spec §3.3'],
'mo-detail':['Tracking# shows up to 20 characters, cut with …, and isn’t clickable. (Order History)','Shipment Details is a timeline for each Shipment n of N.','Shows the Sync Pending message and Shipping Notes.','Spec §4'],
'email':['Delivered email: sent when a Trackable order becomes Delivered.','Shipment info update: sent when the Shipping Method changes or Tracking is added or edited after Shipped. Tracking# is not shown.','The same logic applies to regular and Merged orders.','Spec §5']
};
function show(id){$$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.s===id));
$('#notes').innerHTML='<h3>Screen notes</h3><ol>'+NOTES[id].map(n=>'<li>'+n+'</li>').join('')+'</ol>';window.scrollTo(0,0)}
$$('#tabs button').forEach(b=>b.onclick=()=>show(b.dataset.s));
document.addEventListener('click',e=>{
  const g=e.target.closest('[data-go]');if(g)show(g.dataset.go);
  const m=e.target.closest('[data-modal]');if(m){openM(m.dataset.modal,m)}
  if(e.target.closest('[data-close]'))e.target.closest('.ov').classList.remove('on');
});
function openM(id,src){const o=$('#'+id);o.classList.add('on');if(id==='m-wa')waOpen(src.dataset.type);if(id==='m-multi')mlSel(0)}

/* ---------- VA order details state ---------- */
const METHODS={ups:['UPS Ground (3-7 days)','USPS Priority','FedEx Ground','DHL Express'],truck:['LAZ Trucking'],hand:['Hand-Delivery','Pick-up'],others:['Others > Others'],consol:['Consolidated Shipping']};
const STATIC={
 ups0:'Enter a tracking number. Order status updates automatically when In Transit.',
 ups1:'Order status updates automatically when in transit. For help, contact tech support at techsupport@fashiongo.net or 213-921-4862.',
 truck:'Must enter tracking number and manually update order status to shipped.',
 hand:'Update order status to "Shipped" manually. No tracking number required.',
 others:'Update order status to "Shipped" manually. No tracking number required.',
 consol:'This order will automatically update to Fully Shipped when Consolidated Shipping gets processed.'};
let S;
function reset(ship){S={ship:ship||'ups',inputs:[''],saved:[],edit:false,snapshot:null};render()}
function code(n){n=n.toLowerCase();if(n.includes('inuse'))return'IU';if(n.includes('delivered'))return'DE';if(n.includes('unknown'))return'UN';if(n.includes('transit'))return'IT';return'AC'}
const LBL={AC:['lc','Label Created'],IT:['it','In Transit'],DE:['de','Delivered'],UN:['un','Pending Status'],IU:['iu','Already in Use']};
function render(){
  const sel=$('#va-method');sel.innerHTML=METHODS[S.ship].map(m=>`<option>${m}</option>`).join('');sel.style.display='none';$('#va-method-txt').style.display='';$('#va-method-txt').textContent=sel.value;
  const tracked=S.saved.length>0;
  sel.disabled=S.ship==='consol'||(S.ship==='ups'&&tracked);
  const st=S.ship==='ups'?(tracked||S.inputs.some(v=>v)?STATIC.ups1:STATIC.ups0):STATIC[S.ship];
  $('#va-static').textContent=st;$('#va-static').style.display='block';
  $$('#va-cases [data-ship]').forEach(b=>b.classList.toggle('p',b.dataset.ship===S.ship));
  const box=$('#va-tracks'),act=$('#va-track-actions');box.innerHTML='';act.innerHTML='';$('#va-track-err').textContent='';
  $('#va-edit-msg').style.display=S.edit?'block':'none';
  const noTrack=S.ship==='hand'||S.ship==='consol';
  if(noTrack){box.innerHTML='<span style="color:#888">—</span>';return}
  if(S.ship==='ups'&&tracked&&!S.edit){
    S.saved.forEach(t=>{const [c,l]=LBL[t.c==='UN'?'UN':t.c];box.insertAdjacentHTML('beforeend',`<div class="trow"><input type="text" value="${t.n}" disabled> <span class="st ${t.c==='UN'?'un':c}">${t.c==='UN'?'Sync Pending':l}</span></div>`)});
    act.innerHTML='<button class="btn sm" id="va-edit">Edit</button>';$('#va-edit').onclick=enterEdit;return}
  S.inputs.forEach((v,i)=>{const row=document.createElement('div');row.className='trow';
    row.innerHTML=`<input type="text" placeholder="Enter tracking number (Max 55 characters)" maxlength="55" value="${v}">`+(S.inputs.length>1?'<button class="xbtn" title="Delete">✕</button>':'');
    row.querySelector('input').oninput=e=>{S.inputs[i]=e.target.value;$('#va-static').textContent=S.ship==='ups'?(S.inputs.some(x=>x)?STATIC.ups1:STATIC.ups0):$('#va-static').textContent};
    const x=row.querySelector('.xbtn');if(x)x.onclick=()=>{S.inputs.splice(i,1);render()};box.appendChild(row)});
  act.innerHTML='<a id="va-add">+ Add More</a>'+(S.edit?' <span class="sp"></span><button class="btn sm" id="va-cancel-edit">Cancel Edit</button>':'');
  $('#va-add').onclick=()=>{if(S.inputs.length>=100)return toast('Up to 100');S.inputs.push('');render()};
  if(S.edit)$('#va-cancel-edit').onclick=()=>{S.saved=S.snapshot;S.edit=false;render()};
}
function enterEdit(){S.snapshot=S.saved.map(x=>({...x}));S.inputs=S.saved.map(t=>t.n);S.edit=true;render()}
$('#va-cases').onclick=e=>{const b=e.target.closest('[data-ship]');if(b)reset(b.dataset.ship)};
$('#va-reset').onclick=()=>reset(S.ship);
$('#va-method-ch').onclick=()=>{const sel=$('#va-method');if(sel.disabled)return toast('Shipping Method can’t be changed after Tracking# is saved');sel.style.display='';$('#va-method-txt').style.display='none'};
$('#va-method').addEventListener('change',e=>{$('#va-method-txt').textContent=e.target.value});
$('#va-notes').oninput=e=>{e.target.value=e.target.value.replace(/[^A-Za-z0-9\s.,!?'"\-()#]/g,'');$('#va-notes-c').textContent=e.target.value.length};
$('#va-ostatus').onchange=e=>{const v=e.target.value;$('#va-ostatus-err').textContent='';
  if(S.ship==='ups'&&/Shipped/.test(v)){$('#va-ostatus-err').textContent='Order status updates automatically when in transit. (No manual change · OSM accounts only)';e.target.value='Confirmed Orders';openM('m-osm')}
  if(S.ship==='consol'&&/Shipped/.test(v)){$('#va-ostatus-err').textContent='Consolidated Shipping orders can’t be changed manually';e.target.value='Confirmed Orders'}
  if(S.ship==='truck'&&/Shipped/.test(v)&&!S.inputs.some(x=>x.trim())){toast('Please enter the required tracking number to ensure a successful shipment.');e.target.value='Confirmed Orders'}};
$('#va-save').onclick=()=>{
  if(S.ship!=='ups'){if(S.ship!=='hand'&&S.ship!=='consol'){const vals=S.inputs.map(x=>x.trim()).filter(Boolean);if(new Set(vals).size!==vals.length){$('#va-track-err').textContent='Duplicate tracking numbers are not allowed.';return}}toast('Saved');return}
  if(!S.edit&&S.saved.length)return toast('Saved');
  const vals=S.inputs.map(x=>x.trim()).filter(Boolean);
  if(S.edit&&!vals.length){
    if(/Shipped/.test($('#va-ostatus').value)){$('#va-track-err').textContent='Please enter at least one tracking number.';return}
    S.saved=[];S.edit=false;S.inputs=[''];render();return toast('Saved · all Tracking# deleted (Confirmed order)')}
  if(!vals.length)return toast('Saved (no Tracking#)');
  if(new Set(vals).size!==vals.length){$('#va-track-err').textContent='Duplicate tracking numbers are not allowed.';toast('Duplicate tracking numbers are not allowed. Please enter a different number.');return}
  S.pending=vals;const bad=vals.filter(v=>!/^1Z/i.test(v));
  if(bad.length){$('#fmt-method').textContent=$('#va-method').value;$('#fmt-list').innerHTML=bad.map(b=>`<div>${b}</div>`).join('');openM('m-format');return}
  openConfirm()};
$('#fmt-continue').onclick=()=>{$('#m-format').classList.remove('on');openConfirm()};
function openConfirm(){
  const items=S.pending.map(n=>({n,c:code(n)}));S.pendingItems=items;
  const hasDE=items.some(i=>i.c==='DE'),hasIU=items.some(i=>i.c==='IU');
  $('#cf-body').innerHTML=items.map(i=>{const [c,l]=LBL[i.c];let sub='';
    if(i.c==='DE')sub='Tracking number marked as delivered.  Settlement continues when delivery is verified.';
    if(i.c==='UN')sub='Shipment tracking starts when status is confirmed.';
    if(i.c==='IU')sub='The entered number is already in use.  Please go back and try a different number.';
    return `<div class="box"><div class="flex"><b>${i.n}</b><span class="sp"></span><span class="st ${c}">${l}</span></div>${sub?`<div class="${i.c==='IU'?'err':'hint'}">${sub}</div>`:''}</div>`}).join('')
   +`<p class="hint">Case: ${hasIU&&hasDE?'(2-3 D) Already in Use + DE':hasIU?'(2-3 C) Already in Use':hasDE?'(2-3 B) includes DE':'(2-3 A) AC/IT/UN'}</p>`;
  const b=$('#cf-continue');b.textContent=hasDE?'Continue Anyway':'Continue';b.disabled=hasIU;openM('m-confirm')}
$('#cf-continue').onclick=()=>{S.saved=S.pendingItems;S.edit=false;S.inputs=[''];$('#m-confirm').classList.remove('on');render();
  const hasDE=S.saved.some(i=>i.c==='DE');toast(hasDE?'Saved · Hold Transfer → Order Monitoring target':'Saved · Ship Engine connection started');
  if(S.saved.some(i=>i.c==='IT'||i.c==='DE')){const all=S.saved.every(i=>i.c==='IT'||i.c==='DE');$('#va-ostatus').value=all?'Fully Shipped Orders':'Partially Shipped Orders';$('#va-static').textContent=all?'':STATIC.ups1;$('#va-static').style.display=all?'none':'block'}};

/* ---------- WA ---------- */
$('#wa-advtg').onclick=()=>{const a=$('#wa-adv'),o=a.style.display==='none';a.style.display=o?'block':'none';$('#wa-advtg').textContent=(o?'− ':'+ ')+'Advanced Search'};
$('#wa-selall').onclick=()=>{const cbs=$$('.wa-cb');const all=cbs.every(c=>c.checked);cbs.forEach(c=>c.checked=!all);syncSel()};
$$('.wa-cb').forEach(c=>c.onchange=syncSel);
function syncSel(){$('#wa-selall').textContent=$$('.wa-cb').every(c=>c.checked)?'Deselect All':'Select All'}
function waOpen(t){$('#wa-stype').textContent=t==='exp'?'Express':'Standard';$('#wa-edit-date').style.display=t==='exp'?'none':'inline-block';$('#wa-date').style.display='none'}
$('#wa-edit-date').onclick=()=>{const d=$('#wa-date');d.min='2023-01-04';d.max='2023-01-23';d.style.display='inline-block';d.focus()};
$('#wa-date').onchange=e=>{if(!e.target.value)return;if(confirm('[Update Expected Settlement Date] Are you sure you want to proceed with this action? Proceed with caution.')){
  const prev=$('#wa-sdate').textContent;$('#wa-log').insertAdjacentHTML('afterbegin',`<div style="opacity:.5;text-decoration:line-through">${prev}</div>`);
  const [y,m,d]=e.target.value.split('-');$('#wa-sdate').textContent=`${m}/${d}/${y} 12:00PM (admin)`}e.target.style.display='none'};
$('#wa-ta').onchange=e=>{if(e.target.checked)e.target.disabled=true};
$('#wa-update').onclick=()=>toast('Updated (modal stays open)');

/* ---------- FR multi tracking ---------- */
const ML=[{n:'IZ123456789020',s:'Label Created',step:0},{n:'IZ123456789021',s:'In Transit',step:1},{n:'IZ123456789022',s:'Sync Pending...'},{n:'IZ123456789023',s:'Unable to Track'}];
function mlSel(i){$$('#ml-list div').forEach(d=>d.classList.toggle('on',+d.dataset.i===i));const t=ML[i];
  if(t.step===undefined){$('#ml-detail').innerHTML=`<p><a title="Carrier site in new tab">${t.n}</a></p><p class="hint">${t.s} — shows only the number, no shipping details.</p>`;return}
  $('#ml-detail').innerHTML=`<div class="steps">${['Label Created','In Transit','Delivered'].map((s,k)=>`<div class="${k===t.step?'on':''}">${s}</div>`).join('')}</div>
  <div class="tl"><div>Sample package transfer event<br><small>11:30 pm. April 08, 2023 · Dallas, TX</small></div><div>Sample departure event<br><small>03:30 pm. April 08, 2023 · Denver, CO</small></div></div>
  <div class="kv"><span class="k">Tracking Number</span><a>${t.n}</a><span class="k">Shipping Method</span><span>UPS 2nd Day</span><span class="k">Shipped To</span><span>Sample Buyer, Los Angeles, CA 90000</span><span class="k">Expected Delivery</span><span>Wednesday - 03/08/2023</span></div>`}
$('#ml-list').onclick=e=>{const d=e.target.closest('[data-i]');if(d)mlSel(+d.dataset.i)};

/* ---------- Phase 3 helpers ---------- */
function dlg(title,body,buttons){$('#dlg-t').textContent=title;$('#dlg-b').innerHTML=body;const f=$('#dlg-f');f.innerHTML='';
  buttons.forEach(([l,p,fn])=>{const b=document.createElement('button');b.className='btn'+(p?' p':'');b.textContent=l;b.onclick=()=>{$('#m-dlg').classList.remove('on');fn&&fn()};f.appendChild(b)});$('#m-dlg').classList.add('on')}

/* ---------- Warehouses ---------- */
let WH;
function whReset(){WH={list:[{n:'Los Angeles Warehouse',a:'2250 Maple Ave, Los Angeles, CA 90011',us:true},{n:'',a:'2101 S Santa Fe Ave, Vernon, CA 90058',us:true},{n:'',a:'',us:true}],def:0}}
function whRender(){const L=$('#wh-list');L.innerHTML='';
  WH.list.forEach((w,i)=>{const d=document.createElement('div');d.className='box';
    const pa=(w.a||'').split(',').map(x=>x.trim());const st=(pa[2]||'').split(' ');
    d.className='whb';d.innerHTML=`<div class="wt">Warehouse Address ${i+1}</div><div class="fm"><b>Warehouse Name</b><input type="text" placeholder="N/A" value="${w.n}"><b>Address <i>*</i></b><input type="text" class="wa1" value="${pa[0]||''}"><b>City <i>*</i></b><input type="text" class="wa2" value="${pa[1]||''}"><b>State <i>*</i></b><select class="wa3"><option>${st[0]||'CA'}</option></select><b>Zip Code <i>*</i></b><input type="text" class="wa4" value="${st[1]||''}"><b>Country <i>*</i></b><select><option>${w.us===false?'Canada':'United States'}</option></select><b>Tel <i>*</i></b><input type="text" value="(000) 000-0000"><b>Alt</b><input type="text"><b>Fax</b><input type="text"></div>
    <div class="ft"><label><input type="radio" name="whdef" ${WH.def===i?'checked':''}> Set as default</label>${WH.list.length>1?'<a class="rm">Remove</a>':''}</div>`;
    const nm=d.querySelector('input[type=text]');nm.oninput=e=>w.n=e.target.value;
    const comp=()=>{const a1=d.querySelector('.wa1').value.trim(),a2=d.querySelector('.wa2').value.trim(),z=d.querySelector('.wa4').value.trim();w.a=a1?[a1,a2,(d.querySelector('.wa3').value+' '+z).trim()].filter(Boolean).join(', '):''};
    d.querySelectorAll('.wa1,.wa2,.wa4').forEach(x=>x.oninput=comp);
    d.querySelector('input[type=radio]').onchange=()=>{WH.def=i};
    const rb=d.querySelector('.rm');if(rb)rb.onclick=()=>{
      if(WH.def===i)return dlg('Cannot Remove Address','You must set another address as the default before removing the current one.',[['OK',1]]);
      dlg('Remove Warehouse Address?','Do you want to remove this address from your warehouses?',[['Cancel',0],['Remove Address',1,()=>{WH.list.splice(i,1);if(WH.def>i)WH.def--;whRender()}]])};
    L.appendChild(d)});
  $('#wh-add').style.opacity=WH.list.length>=6?.4:1;$('#wh-add').dataset.off=WH.list.length>=6?'1':''}
$('#wh-add').onclick=()=>{if(WH.list.length<6&&!$('#wh-add').dataset.off){WH.list.push({n:'',a:'',us:true});whRender()}};
$('#wh-save').onclick=()=>{const names=WH.list.map(w=>w.n.trim()).filter(Boolean),addrs=WH.list.map(w=>w.a.trim().toLowerCase()).filter(Boolean);
  if(new Set(names).size!==names.length)return toast('Duplicate warehouse names are not permitted.');
  if(new Set(addrs).size!==addrs.length)return toast('Duplicate warehouse address are not permitted.');toast('Saved')};

/* ---------- SWFG order ---------- */
const UPS=['UPS Ground (1-5 Days)','UPS 3 Day Select (1-3 Days)','UPS 2nd Day Air (1-2 Days)','UPS Next Day Air (1 Day)','FedEx Ground (1-5 Days)','FedEx 3rd Day (1-3 Days)','FedEx 2nd Day (1-2 Days)','FedEx Next Day (1 Day)','USPS GA (2-5 Days)','USPS Priority Mail (1-3 Days)','USPS Priority Express (1-2 Days)'];/* SWFG: UPS·FedEx(2025-03)·USPS(2026-06) */
const ALL=[...UPS,'DHL Parcel Plus Ground (3-8 Days)','Trucking/Cargo','Hand-Delivery','Pickup'];
const isSW=m=>/^(UPS|FedEx|USPS)/.test(m);
function rate(m){const base=W.boxes.reduce((s,b)=>s+8+(+b.w||0)*0.9,0);const sp=/Next|Express \(/.test(m)?2.4:/2nd/.test(m)?1.7:/3 Day|3rd|Priority Mail/.test(m)?1.3:1;const c=m.startsWith('FedEx')?0.97:m.startsWith('USPS')?0.9:1;return base*sp*c}
let W;
function swReset(){W={pref:'Direct Shipping',method:'DHL Parcel Plus Ground (3-8 Days)',origMethod:null,savedPref:'Direct Shipping',pay:'Ready',fee:0,feeSaved:true,boxes:[{d:['','',''],w:'',dv:''}],from:0,draft:false,label:null,status:'Confirmed Orders'};swRender()}
function swRender(){
  if(typeof adRender==="function"&&document.querySelector("#ad-act"))setTimeout(adRender,0);
  const sw=W.pref==='Ship with FG';
  $('#sw-pref').value=W.pref;$('#sw-pref').disabled=W.pay!=='Ready'||!!W.label;
  $('#sw-pref-note').textContent='';
  
  const opts=sw?UPS:ALL;$('#sw-method').innerHTML=opts.map(o=>`<option ${o===W.method?'selected':''}>${o}</option>`).join('');$('#sw-method').disabled=!!W.label;
  $('#sw-pay').textContent=W.pay;$('#sw-ostatus').textContent=W.status;
  $('#sw-fee').disabled=sw;$('#sw-fee').value=W.fee.toFixed(2);
  const hasBox=sw&&(W.draft||W.label);$('#sw-from').textContent=hasBox?WH.list[W.from].a:'';$('#sw-ret').textContent=hasBox?WH.list[W.from].a:'';$('#sw-from-row').style.display=hasBox?'':'none';$('#sw-ret-row').style.display=hasBox?'':'none';$('#sw-track-row').style.display=W.label?'':'none';$('#sw-mid').style.display=sw?'':'none';
  $('#sw-from-row').style.display='none';$('#sw-ret-row').style.display='none';$('#sw-track-row').style.display='none';$('#sw-rtbtn').innerHTML='';const A=$('#sw-boxarea');
  if(!sw){A.innerHTML='';$('#sw-track').innerHTML='';return}
  if(W.label){A.innerHTML=boxView(`<span class="sp"></span>${/Shipped/.test(W.status)||(W.pay!=='Ready'&&W.voidUsed)?'':'<button class="eoc" id="sw-eoc">Edit or Cancel Shipment</button>'}`)+(W.adj?ADJ():'');
    $('#sw-rtbtn').innerHTML='<button class="pl" id="sw-print">Print Shipping Label</button>';
    $('#sw-print').onclick=()=>toast('Print screen shown (available for 14 days after creation)');
    const e=$('#sw-eoc');if(e)e.onclick=()=>{const paid=W.pay!=='Ready';
      dlg('Edit or Cancel Shipment?',(W.pay==='Authorized'?'<div class="msg">Note: If you create a new label, the previous authorization will be voided, and we\'ll attempt to re-authorize the updated amount, subject to credit card approval.</div>':'')+(paid?'You may edit the label only once (1 time after payment · until In Transit). Previous label will be automatically voided.':'Canceling or editing will void the previous label, which cannot be undone. Please discard any old labels if printed. Continue?'),
      [['Edit Shipment',0,()=>{if(paid)W.prevFee=W.fee;W.label=null;W.draft=true;swRender();openBox()}],
       ['Cancel Shipment',1,()=>{const doCancel=()=>{W.label=null;W.origMethod=null;W.draft=false;W.fee=0;W.boxes=[{d:['','',''],w:'',dv:''}];
          if(paid){W.swBlocked=true;W.voidUsed=true;W.pref='Direct Shipping';W.savedPref=W.pref;toast('Label canceled · shipping fee refunded · SWFG unavailable for this order')}swRender()};
         if(paid)setTimeout(()=>dlg('Cancel Shipment Confirmation','Once canceled, Ship with FG cannot be used for this order. If you need to update the box info or shipping address, we strongly recommend editing the label instead. The shipping fee will be refunded.',[['Cancel',0],['Confirm',1,doCancel]]),0);else doCancel()}]])};return}
  $('#sw-track').innerHTML='';
  if(W.draft){const ok=boxesValid();A.innerHTML=boxView('',1);
    $('#sw-rtbtn').innerHTML=`<div style="display:flex;gap:8px"><button class="eoc" style="border-color:#3c74e7;color:#3c74e7" id="sw-editbox">Edit</button><button class="pl" id="sw-create" ${ok&&W.status==='Confirmed Orders'?'':'disabled'}>Create Shipping Label</button></div>`;
    $('#sw-editbox').onclick=openBox;$('#sw-create').onclick=confirmCreate;return}
  A.innerHTML='<div class="swbox">Enter box quantity, dimensions, and weight. We\'ll calculate the shipping cost and generate your label.<br><span class="sb2" id="sw-start">+ Start Creating Label(s)</span></div>';
  $('#sw-start').onclick=()=>{if(W.pref!==W.savedPref)return dlg('Save Changes Before Proceeding','Before creating shipping labels, save any unsaved changes to prevent loss of recent edits.',[['Go Back',0],['Save Changes',1,()=>{W.savedPref=W.pref;toast('Saved');openBox()}]]);openBox()};
}
function boxView(trackExtra,draft){const ins=$('#sc-ins').checked;
  const rows=W.boxes.map((b,i)=>`<div class="bxr"><span class="bn">Box ${i+1}</span><div class="band"><span>Box Dimensions <i>*</i></span>${[0,1,2].map(k=>`<span class="ro">${b.d[k]||''}</span>`).join('<em>×</em>')}<b>in</b><span class="ro sel">Select Box</span><span class="dv"></span><span>Box Weight <i>*</i></span><span class="ro">${b.w||''}</span><b>lb</b>${ins?`<span class="dv"></span><span>Declared Value <u>i</u></span><b>$</b><span class="ro" style="width:70px;text-align:right">${b.dv||''}</span>`:''}</div></div>`).join('');
  return `<div class="swf"><span>Shipping From</span><span class="ro sel wide">${WH.list[W.from].a}</span></div><hr>
  <div class="swq"><span>Box Quantity</span><span class="stp"><em>−</em><span>${W.boxes.length}</span><em>+</em></span><span class="sp"></span><span class="lk ms" onclick="toast('Manage Saved Boxes')">Manage Saved Boxes</span></div>${rows}<hr>
  ${draft?'':`<div class="swt"><span>Tracking#</span><span class="ro" style="width:320px">${W.label}</span><span class="trk">⛟ <span class="lk" data-modal="m-status">Label created</span></span>${trackExtra}</div>`}`}
const ADJ=()=>`<div class="msg" style="background:#fff8d6;margin-top:10px">${W.adj}</div>`;
function boxSummary(){return W.boxes.map((b,i)=>`<div class="hint">Box ${i+1}: ${b.d.join(' x ')||'—'} in · ${b.w||'—'} lb${$('#sc-ins').checked&&b.dv?` · DV $${b.dv}`:''}</div>`).join('')}
function boxesValid(){return W.boxes.every(b=>b.d.every(x=>/^\d{1,2}(\.\d+)?$/.test(x))&&/^\d{1,2}(\.\d+)?$/.test(b.w))&&dvValid()}
function dvValid(){if(!$('#sc-ins').checked)return true;const v=W.boxes.map(b=>+b.dv||0);return v.every(x=>x<=2500)&&v.reduce((a,b)=>a+b,0)<=500}
function calcFee(){return rate(W.method)}
function openBox(){const usable=WH.list.map((w,i)=>({...w,i})).filter(w=>w.a&&w.us);
  if(!usable.length)return dlg('Ship with FG Unavailable','Ship with FG requires at least one U.S. warehouse address. Add a U.S. warehouse in Account > Company Information to use this option.',[['OK',1]]);
  usable.sort((a,b)=>(b.i===WH.def)-(a.i===WH.def));
  $('#bx-from').innerHTML=usable.map(w=>`<option value="${w.i}" ${w.i===W.from?'selected':''}>${w.n?w.n+': ':''}${w.a}</option>`).join('');
  $('#bx-qty').value=W.boxes.length;bxRender();openM('m-box')}
function bxRender(){const L=$('#bx-list');L.innerHTML='';const ins=$('#sc-ins').checked;
  W.boxes.forEach((b,i)=>{const d=document.createElement('div');d.className='box';
    d.innerHTML=`<div class="flex"><b>Box ${i+1}</b><select class="bx-sel"><option>Select Box</option><option>12 x 12 x 12</option><option>16 x 16 x 16</option><option>24 x 18 x 6</option></select><span class="sp"></span>${W.boxes.length>1?'<button class="xbtn">✕</button>':''}</div>
    <div class="flex" style="margin-top:6px">Box Dimensions * ${b.d.map((x,k)=>`<input type="text" class="bx-d" data-k="${k}" value="${x}" style="width:46px">`).join('×')} in &nbsp; Box Weight * <input type="text" class="bx-w" value="${b.w}" style="width:56px"> lb ${ins?`&nbsp; Declared Value $<input type="text" class="bx-dv" value="${b.dv}" style="width:80px">`:''}</div>`;
    d.querySelector('.bx-sel').onchange=e=>{if(e.target.selectedIndex){b.d=e.target.value.split(' x ');e.target.selectedIndex=0;bxRender()}};
    d.querySelectorAll('.bx-d').forEach(inp=>inp.oninput=e=>{b.d[+e.target.dataset.k]=e.target.value.replace(/[^\d.]/g,'');e.target.value=b.d[+e.target.dataset.k];bxCheck()});
    d.querySelector('.bx-w').oninput=e=>{b.w=e.target.value.replace(/[^\d.]/g,'');e.target.value=b.w;bxCheck()};
    const dv=d.querySelector('.bx-dv');if(dv)dv.oninput=e=>{b.dv=e.target.value.replace(/[^\d.]/g,'');e.target.value=b.dv;bxCheck()};
    const x=d.querySelector('.xbtn');if(x)x.onclick=()=>{const del=()=>{W.boxes.splice(i,1);$('#bx-qty').value=W.boxes.length;bxRender()};
      if(b.d.every(v=>v)&&b.w)dlg('Delete this box?','Deleting requires re-entering information. Continue?',[['Cancel',0],['Delete',1,del]]);else del()};
    L.appendChild(d)});
  $('#bx-minus').disabled=W.boxes.length<2;$('#bx-plus').disabled=W.boxes.length>=50;$('#bx-removeall').style.display=W.boxes.length>=2?'inline-block':'none';bxCheck()}
function bxCheck(){const ok=boxesValid();$('#bx-err').textContent=!dvValid()?'Declared Value: per box $2,500 or less, total no more than Order Amount ($500)':'';
  $('#bx-create').disabled=!dvValid();$('#bx-draft').disabled=!dvValid();W.fee=ok?calcFee():W.fee;$('#bx-fee').textContent=ok?`Shipping Fee: + $${calcFee().toFixed(2)}`:''}
$('#bx-plus').onclick=()=>{if(W.boxes.length<50){W.boxes.push({d:['','',''],w:'',dv:''});$('#bx-qty').value=W.boxes.length;bxRender()}};
$('#bx-minus').onclick=()=>{if(W.boxes.length>1){const b=W.boxes[W.boxes.length-1];const del=()=>{W.boxes.pop();$('#bx-qty').value=W.boxes.length;bxRender()};
  if(b.d.every(v=>v)&&b.w)dlg('Delete this box?','Deleting requires re-entering information. Continue?',[['Cancel',0],['Delete',1,del]]);else del()}};
$('#bx-qty').oninput=()=>{$('#bx-upd').style.display='inline-block'};
$('#bx-upd').onclick=()=>{const n=parseInt($('#bx-qty').value)||1;$('#bx-upd').style.display='none';
  if(n>50){$('#bx-qty').value=W.boxes.length;return dlg('Box Limit Exceeded','You have reached the maximum limit of 50 boxes.',[['OK',1]])}
  const apply=()=>{while(W.boxes.length<n)W.boxes.push({d:['','',''],w:'',dv:''});W.boxes.length=n;bxRender()};
  if(n<W.boxes.length&&W.boxes.slice(n).some(b=>b.d.some(v=>v)||b.w))dlg('Update Box Count?','Changing the box quantity requires re-entering information. Continue?',[['Cancel',0,()=>{$('#bx-qty').value=W.boxes.length}],['Update Box Count',1,apply]]);else apply()};
$('#bx-removeall').onclick=()=>dlg('Remove All Boxes?','This will remove all saved boxes and cannot be undone. Continue?',[['Cancel',0],['Remove Boxes',1,()=>{W.boxes=[{d:['','',''],w:'',dv:''}];$('#bx-qty').value=1;bxRender()}]]);
$('#bx-manage').onclick=()=>toast('Manage Saved Boxes: up to 25 (default 21) · Master/Setting permission only');
$('#bx-from').onchange=e=>W.from=+e.target.value;
$('#bx-draft').onclick=()=>{W.from=+$('#bx-from').value;W.draft=true;$('#m-box').classList.remove('on');swRender();toast('Saved as draft')};
$('#bx-create').onclick=()=>{if(!boxesValid()){$('#bx-err').textContent='Check the required fields (dimensions and weight). (Max 2 digits)';$('#bx-list').querySelectorAll('input').forEach(i=>{if(!i.value)i.style.borderColor='var(--red)'});return}
  W.from=+$('#bx-from').value;$('#m-box').classList.remove('on');confirmCreate()};
function confirmCreate(){if(W.status!=='Confirmed Orders')return toast('Labels can be created only in Confirmed Orders status');
  const enabled=W.origMethod?[W.origMethod]:UPS;
  const opts=enabled.slice().sort((a,b)=>rate(a)-rate(b));const low=opts[0];const list=enabled;
  const rows=list.map(m=>`<label class="flex" style="padding:4px 0;border-bottom:1px solid var(--line)"><input type="radio" name="cc-m" value="${m}" ${m===W.method?'checked':''}> ${m} ${/^(FedEx|USPS)/.test(m)?'<span class="st it">New</span>':''}${m===low&&list.length>1?'<span class="st de">Lowest</span>':''}<span class="sp"></span>$${rate(m).toFixed(2)}</label>`).join('');
  dlg('Create Shipping Label(s)',`<div class="box" style="background:#eef4ff">Ship farther. Save more with USPS<br><span class="hint">USPS is now available on Ship with FG … (banner for 90 days)</span></div>After creating labels, you can only edit the shipment if canceled. Continue?
  <div style="max-height:170px;overflow:auto;margin-top:8px" id="cc-list">${rows}</div>${W.origMethod?'<p class="hint">Recreating after void: only with the original Shipping Method</p>':''}
  ${$("#sc-unval").checked?'<div class="msg" style="border-color:var(--red)">This address could not be validated. Carriers may charge an address correction surcharge.</div>':''}<div id="cc-haz" style="margin-top:8px"></div>
  <div class="box" style="margin-top:10px"><div class="kv"><span class="k">Shipping From</span><span>${WH.list[W.from].a}</span><span class="k">Shipping To</span><span>100 Sample St, Los Angeles, CA 90000</span><span class="k">Box Quantity</span><span>${W.boxes.length}</span>${W.prevFee!=null?`<span class="k">Original Shipping Fee</span><span>+ $${W.prevFee.toFixed(2)}</span><span class="k">Updated Shipping Fee</span>`:'<span class="k">Shipping Fee</span>'}<span id="cc-fee">+ $${calcFee().toFixed(2)}</span></div></div><div id="cc-diff"></div>`,
  [['Back',0],[W.prevFee!=null?'Confirm and Proceed':'Create Shipping Label',1,()=>{const nf=calcFee();
    if(W.prevFee!=null){const df=nf-W.prevFee;W.voidUsed=true;
      W.adj=Math.abs(df)<0.005?'':W.pay==='Completed'?(df>0?`Adjust: difference of $${df.toFixed(2)}deducted from the vendor at month-end settlement (buyer charge stays the same)`:`Shipping Fee Only Refund: to the buyer, $${(-df).toFixed(2)} refunded`):(df>0?`After Reverse Auth, $${(500+nf).toFixed(2)}reauthorization attempted`:'Existing Authorization kept (Capture at the lower amount)');
      W.prevFee=null}
    W.fee=nf;W.origMethod=W.method;W.label=(W.method.startsWith('USPS')?'9400':W.method.startsWith('FedEx')?'7':'1Z')+Math.random().toString().slice(2,18);W.draft=false;swRender();toast('Label created · Tracking# issued automatically')}]]);
  const btn=[...document.querySelectorAll('#dlg-f button')].pop();
  const upd=()=>{$('#cc-fee').textContent='+ $'+calcFee().toFixed(2);
    if(W.prevFee!=null){const df=calcFee()-W.prevFee;$('#cc-diff').innerHTML=Math.abs(df)<0.005?'':`<div class="msg" style="border-color:var(--red)">${df>0?(W.pay==='Completed'?`The updated shipping fee is $${df.toFixed(2)} higher than the original. This difference will be deducted from your settlement amount.`:`The updated shipping fee is $${df.toFixed(2)} higher than the original. Creating a new label cancels the previous payment authorization and attempts a new one. This may result in a credit card decline, delaying order fulfillment.`):`The updated shipping fees are $${(-df).toFixed(2)} lower than the original. Please review and confirm the difference to refund to the buyer.`}</div>`}const u=W.method.startsWith('USPS');
    $('#cc-haz').innerHTML=u?`<label><input type="checkbox" id="cc-hz"> I confirm this package does NOT contain any hazardous materials.</label> <a class="lnk" id="cc-what">What is considered hazardous?</a><div id="cc-ex" class="hint" style="display:none">This category includes items such as batteries, dry ice, flammable liquids, aerosol sprays, lithium batteries, nail polish, perfume, paint, solvents… <a>USPS HAZMAT Guidelines</a> · <a>USPS Pub 52</a></div>`:'';
    btn.disabled=u;if(u){$('#cc-hz').onchange=e=>btn.disabled=!e.target.checked;$('#cc-what').onclick=()=>{const x=$('#cc-ex');x.style.display=x.style.display==='none'?'block':'none'}}};
  document.querySelectorAll('input[name=cc-m]').forEach(i=>i.onchange=e=>{W.method=e.target.value;$('#sw-method').value=W.method;upd()});upd()}
$('#sw-pref').onchange=e=>{const v=e.target.value;e.target.value=W.pref;
  if(v==='Direct Shipping'){return dlg('Change to Direct Shipping','Box drafts are kept only if you return to Ship with FG without saving.',[['Go back',0],['Continue to Direct Shipping Flow',1,()=>{W.pref=v;swRender()}]])}
  if(W.swBlocked)return dlg('Ship with FG Unavailable','The label was canceled after payment, so Ship with FG can’t be used again for this order.',[['OK',1]]);
  if(!$('#sc-ups').checked)return dlg('Activate UPS for Ship with FG','Ship with FG is only available through UPS. To use this option, activate UPS from the <a>Shipping Method</a> menu. Then, refresh this page to apply changes.',[['OK',1]]);
  if($('#sc-intl').checked)return dlg('International Shipping Unavailable','Ship with FG is available in the continental US, Hawaii, Alaska, and Puerto Rico. Puerto Rico ships with USPS only, and is not available on FG Free Shipping orders.',[['Close',1]]);
  if($('#sc-free').checked)return dlg('Free Shipping Unavailable','To apply discounts to Ship with FG orders, please use the "Additional Discount" field after calculating your shipping fee.',[['OK',1]]);
  if(!isSW(W.method)||W.fee>0)return dlg('Switch to Ship with FG?','Switching to Ship with FG will reset the shipping fee and automatically select UPS as the shipping method. Continue?',[['Go back',0],['Continue',1,()=>{W.pref=v;W.method=UPS[0];W.fee=0;swRender()}]]);
  W.pref=v;swRender()};
$('#sw-method').onchange=e=>{W.method=e.target.value;swRender()};
$('#sw-save').onclick=()=>{W.savedPref=W.pref;toast('Saved')};
const needLabel=()=>W.pref==='Ship with FG'&&!W.label;
$('#sw-auth').onclick=()=>{if(needLabel())return dlg('Complete Shipping Details','Complete shipping details and create labels to calculate shipping fees before authorizing or capturing payment.',[['Go Back',1]]);W.pay='Authorized';swRender();toast('Authorized · Shipping Preference can’t be changed')};
$('#sw-cap').onclick=()=>{if(needLabel())return dlg('Complete Shipping Details','Complete shipping details and create labels to calculate shipping fees before authorizing or capturing payment.',[['Go Back',1]]);
  dlg('Confirm Authorization & Capture',`Verify the amount shown below before confirming authorization.<p>Grand Total: <b>$${(500+W.fee).toFixed(2)}</b> (Shipping Fee $${W.fee.toFixed(2)})</p>`,[['Cancel',0],['Confirm',1,()=>{W.pay='Completed';swRender()}]])};
$('#sw-reset').onclick=swReset;
['#sc-ups','#sc-intl','#sc-free'].forEach(s=>$(s).onchange=()=>{if(($(s).checked&&s!=='#sc-ups')||(!$(s).checked&&s==='#sc-ups')){if(W.pref==='Ship with FG'&&!W.label){W.pref='Direct Shipping';W.savedPref=W.pref;swRender();toast('Conditions not met → switched to Direct Shipping automatically')}}});
$('#sc-ins').onchange=()=>{if($('#m-box').classList.contains('on'))bxRender();swRender()};


/* ---------- VA Shipping Methods ---------- */
const SM_SW=['UPS','FedEx','USPS'],SM_GROUND={UPS:'UPS Ground (1-5 Days)',FedEx:'FedEx Ground (1-5 Days)',USPS:'USPS GA (2-5 Days)'};
let SM;
function smReset(){const nw=$('#sm-new').checked;SM={pref:nw?'SW':'DS',def:nw?'':'DHL Parcel Plus Ground (3-8 Days)',saved:null,list:[
 {c:'UPS',o:['UPS Ground (1-5 Days)','UPS 3 Day Select (1-3 Days)','UPS 2nd Day Air (1-2 Days)','UPS Next Day Air (1 Day)'],sel:new Set(['UPS Ground (1-5 Days)','UPS 2nd Day Air (1-2 Days)']),open:false},
 {c:'FedEx',o:['FedEx Ground (1-5 Days)','FedEx 3rd Day (1-3 Days)','FedEx 2nd Day (1-2 Days)','FedEx Next Day (1 Day)','FedEx International Economy','FedEx International Priority'],sel:new Set(['FedEx Ground (1-5 Days)']),open:false},
 {c:'DHL',o:['DHL Parcel Plus Ground (3-8 Days)','DHL Parcel Plus Expedited (2~5 Days)','DHL Parcel Plus Expedited Max (2~3 Days)'],sel:new Set(['DHL Parcel Plus Ground (3-8 Days)']),open:false},
 {c:'USPS',o:['USPS GA (2-5 Days)','USPS Priority Mail (1-3 Days)','USPS Priority Express (1-2 Days)'],sel:new Set(),open:false},
 {c:'Local',o:['Hand-Delivery','Pick Up'],sel:new Set(['Pick Up']),open:false},
 {c:'Others',o:['Trucking/Cargo','Agency Garment Packing','Others'],sel:new Set(),open:false}]};
 if($('#sm-free').checked)smFreeOn();smRender()}
function smFreeOn(){SM.pref='SW';SM.list.forEach(g=>{if(SM_GROUND[g.c])g.sel.add(SM_GROUND[g.c])})}
const smGroundCount=()=>SM.list.filter(g=>SM_GROUND[g.c]&&g.sel.has(SM_GROUND[g.c])).length;
function smRender(){const sw=SM.pref==='SW',free=$('#sm-free').checked;
 $('#sm-freebn').innerHTML=free?'<div class="sx-ban"><b>You\'re participating in FG Free Shipping.</b> You accepted the FG Free Shipping Terms &amp; Conditions on 03/10/2025 at 05:19 PM. <a class="lnk">Free Shipping Dashboard</a> · <a class="lnk">Learn More</a><br>Either UPS Ground (1-5 Days), FedEx Ground(1-5 Days), or USPS GA(2-5 Days) must be activated to participate in FG Free Shipping.</div>':'<div class="sx-ban">You\'re eligible to opt-in to FG Free Shipping. <a class="lnk">Learn More</a></div>';
 $('#sm-pref').value=SM.pref;
 [['sw','SW'],['ds','DS']].forEach(([k,v])=>{const b=$('#sm-card-'+k+' .bg');const on=SM.pref===v;b.textContent=on?'Preferred':'Secondary';b.className='bg'+(on?'':' sec')});
 const all=SM.list.flatMap(g=>(!sw||SM_SW.includes(g.c))?g.o:[]);
 $('#sm-def').innerHTML=`<option value="" disabled ${SM.def?'':'selected'}>Select Shipping Method</option>`+all.map(o=>`<option ${o===SM.def?'selected':''}>${o}</option>`).join('');
 $('#sm-defhint').textContent=sw?"When using 'Ship with FG' as your preferred option, you can only choose UPS, FedEx, or USPS as your default shipping method.":'';
 const L=$('#sm-list');L.innerHTML='';
 SM.list.forEach((g,i)=>{const d=document.createElement('div');d.className='sx-row';const allSel=g.o.every(o=>g.sel.has(o));
  const sum=g.o.filter(o=>g.sel.has(o)).join(', ');
  d.innerHTML=`<div class="hd"><button class="ar sm-up" ${i?'':'disabled'}>⌃</button><button class="ar sm-dn" ${i<SM.list.length-1?'':'disabled'}>⌄</button>
   <span class="nm">${g.c==='FedEx'?'Fedex':g.c}</span><label class="sa"><input type="checkbox" class="sm-all" ${allSel?'checked':''}> Select All</label>
   <span class="sum sm-sum">${sum}</span><button class="tg sm-tg">${g.open?'⌃':'⌄'}</button></div>`+
   (g.open?'<div class="ops">'+g.o.map(o=>{const lock=free&&SM_GROUND[g.c]===o&&g.sel.has(o)&&smGroundCount()===1;
     return `<label><input type="checkbox" class="sm-o" value="${o}" ${g.sel.has(o)?'checked':''} ${lock?'disabled':''}> ${o} ${o===SM.def?'<span class="df">Default</span>':''}${lock?' <span style="color:#999;font-size:10px">(keep at least 1)</span>':''}</label>`}).join('')+'</div>':'');
  d.querySelector('.sm-up').onclick=()=>{SM.list.splice(i-1,0,SM.list.splice(i,1)[0]);smRender()};
  d.querySelector('.sm-dn').onclick=()=>{SM.list.splice(i+1,0,SM.list.splice(i,1)[0]);smRender()};
  d.querySelector('.sm-tg').onclick=()=>{g.open=!g.open;smRender()};
  d.querySelector('.sm-all').onchange=e=>{if(e.target.checked)g.o.forEach(o=>g.sel.add(o));else{g.o.forEach(o=>{if(o===SM.def)return;if(free&&SM_GROUND[g.c]===o&&smGroundCount()===1)return;g.sel.delete(o)})}smRender()};
  d.querySelectorAll('.sm-o').forEach(c=>c.onchange=e=>{const o=e.target.value;if(e.target.checked)g.sel.add(o);else{if(o===SM.def){toast('The default Shipping Method can’t be unchecked');}else g.sel.delete(o)}smRender()});
  L.appendChild(d)})}
$('#sm-pref').onchange=e=>{SM.pref=e.target.value;if(SM.pref==='SW'&&SM.def&&!SM_SW.some(c=>SM.def.startsWith(c))){SM.def='';toast('Default Shipping Method was reset (SWFG supports only UPS·FedEx·USPS)')}smRender()};
$('#sm-def').onchange=e=>{SM.def=e.target.value;SM.list.forEach(g=>{if(g.o.includes(SM.def))g.sel.add(SM.def)});smRender()};
$('#sm-save').onclick=()=>{if(!SM.def)return toast('Please select a default shipping method.');toast('Saved')};
$('#sm-reset').onclick=smReset;$('#sm-new').onchange=smReset;
$('#sm-free').onchange=()=>{if($('#sm-free').checked)smFreeOn();smRender()};
whReset();whRender();swReset();
/* ---------- FR/MO Checkout Shipping ---------- */
const CO_V=[
 {n:'Sample Vendor A',amt:'$1,120.00',items:10,fgFree:true,def:'std',exp:['UPS 2nd Day Air (1-2 Days)','FedEx 2nd Day (1-2 Days)','USPS Priority Express (1-2 Days)','UPS Next Day Air (1 Day)','FedEx Next Day (1 Day)'],loc:['Hand-Delivery','Pick Up','Trucking Sample-1','Other (Trucking/Cargo)']},
 {n:'Sample Vendor B',amt:'$300.00',items:2,promo:true,def:'exp',defExp:'UPS 2nd Day Air (1-2 Days)',exp:['UPS 2nd Day Air (1-2 Days)','DHL Parcel Plus Expedited (2~5 Days)'],loc:[]},
 {n:'Sample Vendor C',amt:'$500.00',items:5,asia:true}];
let CO;
function coReset(){CO=CO_V.map(v=>({sel:v.asia?'asia':v.def,exp:v.defExp||(v.exp||[])[0],loc:(v.loc||[])[0],other:'',acct:''}));coRender()}
function coRender(){const W$=$('#co-vendors');W$.innerHTML='';const hasAcct=$('#co-acct').checked;$('#co-review').innerHTML='';
 CO_V.forEach((v,i)=>{const st=CO[i];const exp=($('#co-noexp').checked&&i===0)?[]:(v.exp||[]);
  if(st.sel==='exp'&&!exp.length)st.sel='std';if(st.sel==='acct'&&!hasAcct)st.sel='std';
  const d=document.createElement('div');d.className='fx-vend';
  const items=`<div class="fx-items"><div><b>Your Items</b>${v.items} items<div class="th"><i></i><i></i></div></div><span class="sp"></span>${v.fgFree&&st.sel==='std'?'Free shipping':'Shipping fees apply'}</div>`;
  if(v.asia){d.innerHTML=`<div class="vn">${v.n}<span>${v.amt}</span></div><div class="fx-op on"><label><input type="radio" checked> Asia Direct+<span class="bdg">Free Shipping</span></label></div><p style="font-size:11px;color:#888">Asia Direct+ vendors see only this option.</p>`+items;W$.appendChild(d);return}
  const lost=v.fgFree&&st.sel!=='std';
  const op=(k,label,extra,sub)=>`<div class="fx-op${st.sel===k?' on':''}"><label><input type="radio" name="co-${i}" value="${k}" ${st.sel===k?'checked':''}> ${label}${extra||''}</label>${st.sel===k&&sub?'<div class="sub">'+sub+'</div>':''}</div>`;
  let h=`<div class="vn">${v.n}<span>${v.amt}</span></div>`;
  if(lost)h+=`<div class="fx-info">Free shipping is available only via Standard Shipping. It is not available with your shipping account or other shipping methods.</div>`;
  h+=op('std','Standard Shipping',(v.fgFree?'<span class="bdg">FG Free Shipping</span>':'')+(v.promo&&v.def==='std'?'<span class="bdg p">Free Shipping</span>':''),null).replace('</label>','</label>'+(st.sel==='std'?'<div class="ds">Your order ships by ground with the vendor\'s preferred carrier.</div>':''));
  if(exp.length)h+=op('exp',"Express or Int'l Shipping",'',`<select class="co-exp">${exp.map(o=>`<option ${o===st.exp?'selected':''}>${o}${v.promo&&o===v.defExp?' — Free Shipping':''}</option>`).join('')}</select>`);
  if(v.loc&&v.loc.length)h+=op('loc','Local, Trucking, or Other','',`<select class="co-loc">${v.loc.map(o=>`<option ${o===st.loc?'selected':''}>${o}</option>`).join('')}</select>${st.loc==='Other (Trucking/Cargo)'?`<input type="text" class="co-other" style="margin-top:6px" placeholder="Enter trucking/cargo details" value="${st.other}">`:''}`);
  if(hasAcct)h+=op('acct','Use My Shipping Account','',`<input type="text" class="co-acctno" placeholder="Shipping Account Number" value="${st.acct}">`);
  h+=`<div class="fx-chk"><input type="checkbox"> Ship all items at once</div><textarea class="fx-note2" placeholder="Leave a note for the vendor (like your preferred carrier or other delivery instructions.)"></textarea><div class="fx-adds">Additional Services ⌄</div>`+items;
  d.innerHTML=h;
  d.querySelectorAll(`input[name=co-${i}]`).forEach(x=>x.onchange=e=>{st.sel=e.target.value;coRender()});
  const e1=d.querySelector('.co-exp');if(e1)e1.onchange=e=>{st.exp=e.target.value.replace(' — Free Shipping','')};
  const e2=d.querySelector('.co-loc');if(e2)e2.onchange=e=>{st.loc=e.target.value;coRender()};
  const e3=d.querySelector('.co-other');if(e3)e3.oninput=e=>st.other=e.target.value;
  const e4=d.querySelector('.co-acctno');if(e4)e4.oninput=e=>st.acct=e.target.value;
  W$.appendChild(d)})}
$('#co-save').onclick=()=>{const bad=CO.findIndex((st,i)=>(st.sel==='acct'&&!st.acct)||(st.sel==='loc'&&st.loc==='Other (Trucking/Cargo)'&&!st.other));
 if(bad>=0)return toast(CO_V[bad].n+': please fill in the required fields');
 $('#co-review').innerHTML='<h3>Order Review &amp; Confirmation</h3>'+CO_V.map((v,i)=>{const st=CO[i];const m=v.asia?'Asia Direct+':st.sel==='std'?(v.fgFree?'Standard (FG Free Shipping)':'Standard'):st.sel==='exp'?st.exp:st.sel==='loc'?(st.loc==='Other (Trucking/Cargo)'?'Other: '+st.other:st.loc):'Use My Shipping Account (Account No. '+st.acct+')';
  return `<div class="hint">${v.n}: <b>${m}</b> · Shipping Cost TBD</div>`}).join('')};
$('#co-reset').onclick=coReset;$('#co-acct').onchange=coRender;$('#co-noexp').onchange=coRender;

/* ---------- address validation badge (7-11) ---------- */
let AD={req:null,date:'12/02/26'};
function adRender(){const bad=$('#sc-unval').checked;
 $('#ad-badge').innerHTML=bad?'<span class="st iu">UNVALIDATED</span>':`<span class="st it">VALIDATED on ${AD.date}</span>`;
 $('#ad-type').textContent=bad?'Commercial':'Commercial (Verified)';
 const can=W&&!W.label&&!/Shipped/.test(W.status);
 $('#ad-act').innerHTML=!can?'':AD.req?`<span class="hint">Correction Requested on ${AD.req}</span> <button class="btn sm" id="ad-sim">(Simulation) Buyer edits address</button>`:'<button class="btn sm" id="ad-req">Request Address Correction</button>';
 const q=$('#ad-req');if(q)q.onclick=()=>dlg('Request Address Correction?','We\'ll email the buyer to review and update the shipping address. Continue?',[['Cancel',0],['Send Request',1,()=>{AD.req='12/14/26';adRender();toast('Address check request email sent to buyer')}]]);
 const sm=$('#ad-sim');if(sm)sm.onclick=()=>{AD.req=null;AD.date='12/15/26';$('#sc-unval').checked=false;adRender();if(W.draft)swRender();toast('Reverified · rate recalculated if there is a Draft')}}
$('#sc-unval').onchange=adRender;
coReset();smReset();adRender();
reset('ups');show('va-list');

/* ===== apply FG chrome + bottom-left control panel ===== */
(function(){
const VA_MAIN=['Home Editor','Items','Shopify Connect','Orders','Advertising','Statistics','Video Live Show','Marketing Tools','Customers','Reviews','Payment & Settlement','Message','Billing','Setting','Chat'];
const VA_SUB={Orders:['All Orders','New Orders','Confirmed','Backordered','Shipped','Merged','Cancelled','Return & Refund','Create a New Order','Export PO','Incomplete Checkouts'],Setting:['Store Setting','Shipping Methods','Policies','FG Pay']};
const VA_CFG={'va-list':['Orders','Confirmed','Orders'],'va-detail':['Orders','Confirmed','Orders'],'va-swfg':['Orders','Confirmed','Orders'],'va-wh':[null,null,'Account'],'va-sm':['Setting','Shipping Methods','']};
const vaSide=(open,on)=>'<div class="logo">SAMPLE</div>'+VA_MAIN.map(m=>{let h=`<div class="m${m===open?' open':''}">${m}${m==='Shopify Connect'?'<span class="new">New</span>':''}</div>`;
  if(m===open)h+=VA_SUB[m].map(x=>`<div class="s${x===on?' on':''}">${x}</div>`).join('');return h}).join('')
  +'<div class="promo"><div class="im"></div><b>Vendor Admin Mobile App Now Available!</b>Manage your FASHIONGO orders, products, and ads, and chat with your buyers on the go anytime.</div><div class="promo"><div class="im" style="background:linear-gradient(135deg,#ddd,#f5f5f5)"></div><b>Get Discovered with Search Ads</b>Drive traffic and boost sales!<div class="bt">Create Campaign</div></div>';
const vaTop=act=>`<div class="va-top"><span class="ws">Wholesale</span><span class="ds">Dropshipping</span><span class="sp"></span>${['Orders','Chat','Account'].map(x=>`<span class="it${x===act?' on':''}">${x}</span>`).join('')}<span class="it">Choose other vendor</span><input placeholder="Vendor Search"></div>`;
const voTop='<div class="vo-top"><span class="ws">Wholesale</span><span class="ds">Dropshipping</span><span class="sp"></span><span class="it">Welcome Sample!</span><span class="it"><span class="bd y">7</span><i>📣</i>Announcements</span><span class="it"><span class="bd">99+</span><i>🔔</i>Orders</span><span class="it"><i>💬</i>Chat</span><span class="it"><i>👤</i>Account</span><span class="it"><i>📘</i>Manual</span><span class="it">Choose other vendor</span></div>';
const voSide=on=>{const H=(t,items,c)=>`<div class="hd${c?' c':''}">${t}</div>`+(items||[]).map(x=>x).join('');const I=(t,dd)=>`<div class="i${dd?' dd':''}">${t}</div>`;
  return '<div class="lg">Sample</div>'+H('Home Editor',[I('Banner Manager'),I('Brand Media Contents Manager')])+H('Items',[I('Item Upload'),I('Data Import'),I('Create a New Item'),I('Item List',1),I('LA Showroom Item List',1),I('Inventory Management'),I('Fast Edit'),I('Catalog Manager'),I('Featured Items',1),I('Item Settings',1)])
   +H('Integrations',['<div class="i dd">Shopify Integration<span class="new" style="margin-right:auto;margin-left:8px">NEW</span></div>'])+H('Orders',['<div class="i act">All Orders</div>'].concat(['New Orders','Confirmed','Backordered','Shipped','Merged','Cancelled','Returned'].map(x=>`<div class="o${x===on?' on':''}">${x}</div>`)).concat([I('Create a New Order'),I('Export PO'),I('Incomplete Checkouts')]))
   +H('Advertising',[I('Bidding Ads',1),I('Fixed Price Ads',1),I('Ad Editor'),I('Ads History'),I('Search Ads',1)])+H('Video Live Show',[I('Set Up Live Show'),I('Live Studio Session')])
   +H('Marketing Tools',[I('FG Exclusive'),I('Referral',1),I('Rewards',1),I('Vendor Promotion'),I('Email Catalogs'),I('Show Schedule'),I('Manage Show Items')])
   +['Customers','Feedback','Statistics','Payment & Settlement','Message','Billing','Setting','Chat'].map(t=>H(t,[],1)).join('')
   +'<div class="ad" style="color:#111;border:1px solid #eee">WHOLESALE MARKETPLACE<br><span style="color:#e5484d">LA SHOWROOM</span><br><span style="display:inline-block;background:#111;color:#fff;border-radius:12px;padding:4px 12px;margin-top:6px;font-size:11px">REGISTER NOW →</span></div><div class="ad" style="background:#25d3cf;color:#fff">Search Ads are<br>Now Available.</div><div class="ad" style="background:#1d2a4a;color:#fff">SPECIAL OFFER FOR<br>FashionGo VENDORS</div>'};
const WA_MAIN=['Site Setting','Site Management','FG Services','FG Coupons','Consolidated Shipping','Messages','Chat','Vendors','Orders','FG Coupon','Live Shows','Buyers','Rating','Ad Setting','Ads','Search AD','Payment Gateway','Statistics','Billing',"Kelly's Magic Monday",'Display Management'];
const waSide=()=>WA_MAIN.map(m=>m==='Orders'?'<div class="w on">Orders</div><div class="ws on">Order Monitoring</div><div class="ws">Search Order History</div>':`<div class="w">${m}</div>`).join('');
const waTop='<div class="wa-top"><span class="logo">Fashion Go<i>✳</i><small>Web Admin</small></span><span class="sp" style="flex:1"></span><span class="pill">GO TO DROPSHIP</span><span class="hi">HELLO, SAMPLE ADMIN (SAMPLE.ADMIN)</span><span class="lo">LOG OUT</span></div>';
$$('.screen').forEach(sc=>{const id=sc.id,fr=sc.querySelector(':scope>.frame:not(.realf)');if(!fr)return;
  const isVA=id.startsWith('va-'),isWA=id.startsWith('wa-');if(!isVA&&!isWA)return;
  sc.classList.add(isVA?'th-va':'th-wa');if(id==='va-sm')sc.classList.add('va-new');if(id==='va-wh')sc.classList.add('va-acct');
  let app=fr.querySelector(':scope>.app');
  if(!app){const c=fr.querySelector(':scope>.content');app=document.createElement('div');app.className='app';const sd=document.createElement('div');sd.className='side';app.appendChild(sd);fr.insertBefore(app,c);app.appendChild(c)}
  const side=app.querySelector(':scope>.side');
  if(isVA&&id!=='va-sm'){sc.classList.add('va-old');side.innerHTML=voSide(id==='va-wh'?null:'Confirmed');fr.insertAdjacentHTML('afterbegin',voTop);}
  else if(isVA){const [o,n,t]=VA_CFG[id]||['Orders','Confirmed','Orders'];side.innerHTML=vaSide(o,n);fr.insertAdjacentHTML('afterbegin',vaTop(t));
    if(id==='va-sm')app.querySelector(':scope>.content').insertAdjacentHTML('beforeend','<div class="va-foot">© Copyright 2002-2026 by FASHIONGO.net. All rights reserved. · Terms of Use · Privacy Policy · Vendor Policies · Ship with FG Terms and Conditions<b>FASHIONGO</b></div>')}
  else{side.innerHTML=waSide();fr.insertAdjacentHTML('afterbegin',waTop)}
});
/* control panel */
const panel=document.createElement('div');panel.id='ctl';document.body.appendChild(panel);
const btn=document.createElement('button');btn.id='ctl-btn';document.body.appendChild(btn);
const slots={};
$$('.screen').forEach(sc=>{const w=document.createElement('div');w.dataset.s=sc.id;w.style.display='none';
  const cr=sc.querySelector(':scope>.crumb');const cs=sc.querySelector(':scope>.cases');
  w.innerHTML='<h4>Screen · scenario controls</h4>';if(cr)w.appendChild(cr.cloneNode(true));
  if(cs){w.appendChild(cs)}else w.insertAdjacentHTML('beforeend','<div class="none">This screen has no scenario toggles.</div>');
  slots[sc.id]={w,n:cs?cs.querySelectorAll('input,button').length:0};panel.appendChild(w)});
const sync=()=>{const cur=$('.screen.on');if(!cur)return;Object.entries(slots).forEach(([k,v])=>v.w.style.display=k===cur.id?'block':'none');
  const n=slots[cur.id]?slots[cur.id].n:0;btn.innerHTML='⚙ Demo controls'+(n?`<b>${n}</b>`:'')};
btn.onclick=()=>panel.classList.toggle('on');
const _show=show;window.show=show=function(id){_show(id);sync()};
$$('#tabs button').forEach(b=>b.onclick=()=>show(b.dataset.s));
sync();
})();

/* ===== FR / MO chrome (markup now in screens) ===== */
['fr-hist','fr-detail','fr-co'].forEach(id=>document.getElementById(id).classList.add('th-fr'));document.getElementById('mo-detail').classList.add('th-mo');

/* ===== fit designed screens to available width (keeps Figma layout, scales down) ===== */
(function(){
const DW={'va-list':1600,'va-detail':1600,'va-swfg':1600,'va-wh':1600,'va-sm':1920,'wa-mon':2055,'fr-co':1600,'fr-fs':1600,'fr-hist':1600,'fr-detail':1600};
Object.entries(DW).forEach(([id,w])=>{const sc=document.getElementById(id);if(sc){sc.classList.add('fit');sc.style.setProperty('--dw',w+'px')}});
const fit2=()=>{[['mo-detail','.mo',377],['email','.ex',739]].forEach(([id,sel,w])=>{const sc=document.getElementById(id);if(!sc)return;sc.style.minWidth='0';sc.querySelectorAll(':scope>'+sel).forEach(el=>{el.style.zoom=1;el.style.width=(w-2)+'px';el.style.maxWidth='none';el.style.zoom=Math.min(1,(sc.clientWidth||w)/w)})})};
const fit=()=>{fit2();document.querySelectorAll('.screen.fit').forEach(sc=>{const fr=[...sc.querySelectorAll(':scope>.frame')].find(x=>x.style.display!=='none');if(!fr)return;fr.style.zoom=1;
  const avail=sc.clientWidth||sc.parentElement.clientWidth;const w=parseInt(getComputedStyle(sc).getPropertyValue('--dw'));fr.style.zoom=Math.min(1,avail/w)})};
const tg=document.createElement('button');tg.id='notes-tg';tg.textContent='Hide screen notes';document.body.appendChild(tg);
tg.onclick=()=>{const m=document.querySelector('main');m.classList.toggle('wide');tg.textContent=m.classList.contains('wide')?'Show screen notes':'Hide screen notes';fit()};
window.addEventListener('resize',fit);
const _s=show;window.show=show=function(id){_s(id);requestAnimationFrame(fit)};
document.querySelectorAll('#tabs button').forEach(b=>b.onclick=()=>show(b.dataset.s));
requestAnimationFrame(fit);setTimeout(fit,300);
})();

/* ===== merged Order Details: Shipping Preference switches Direct / SWFG layout ===== */
(function(){
const tog=()=>{const sw=W.pref==='Ship with FG';const v=(id,on)=>{const e=document.getElementById(id);if(e)e.style.display=on?'':'none'};
  v('dir-mid',!sw);v('dir-meth',!sw);v('sw-meth',sw);v('sw-notes',sw);v('va-save',!sw);v('sw-save',sw);
  const sm=document.getElementById('sw-method');if(sm){document.getElementById('sw-meth-txt').textContent=sm.value;if(!sm.dataset.open)sm.style.display='none'}};
const _r=swRender;window.swRender=swRender=function(){_r();tog()};
document.getElementById('sw-meth-ch').onclick=()=>{const sm=document.getElementById('sw-method');if(sm.disabled)return toast('Shipping Method can’t be changed after label creation');sm.dataset.open='1';sm.style.display='';document.getElementById('sw-meth-txt').style.display='none'};
document.getElementById('sw-method').addEventListener('change',e=>{document.getElementById('sw-meth-txt').textContent=e.target.value});
document.getElementById('va-cases').addEventListener('click',e=>{if(e.target.closest('[data-ship]')&&W.pref!=='Direct Shipping'&&!W.label){W.pref='Direct Shipping';W.savedPref=W.pref;swRender()}});
swRender();
})();

/* ===== screen selection moves into the bottom-left demo control ===== */
(function(){const panel=document.getElementById('ctl');const box=document.createElement('div');box.className='scr';
box.innerHTML='<h4>Choose screen</h4>';box.appendChild(document.querySelector('header.top'));box.appendChild(document.getElementById('tabs'));
panel.insertBefore(box,panel.firstChild);
const b=document.getElementById('ctl-btn');b.innerHTML=b.innerHTML.replace('Scenario controls','Demo controls');})();
