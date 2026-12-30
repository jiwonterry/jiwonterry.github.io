/* Label It Phase 2 — LPA (Labeling Partner Admin) mockup
   Source: Figma VCeOi9b3izJLIew9o0zItp · [Share][LPA]2.0 (annotations up to 2026-02-11). Sample data is fictional. */
(function(){
const {$,$$,esc,modal,closeAll,confirmBox,show}=LI;
/* Sonner: success (default) / err / warn; mockup-only notes ("opens in a new tab" etc.) use a neutral style */
const toast=(m,k,ms)=>LI.toast(m,k||(/open|print dialog|tracking page/i.test(m)?'note':'ok'),ms);
const LP={name:'BlueStar',addr:'200 Sample Blvd, Los Angeles, CA 90021',phone:'(213) 555-0100',email:'ops@bluestar.example.com'};
const BUY={'Sample Boutique':{addr:'100 Sample Ave, Los Angeles, CA 90015',phone:'(213) 555-0123',email:'orders@sampleboutique.example.com'},
 'Bloom & Co.':{addr:'45 Example St, Irvine, CA 92618',phone:'(949) 555-0145',email:'buy@bloomco.example.com'},
 'North Lane Shop':{addr:'9 Test Rd, Dallas, TX 75201',phone:'(214) 555-0190',email:'hello@northlane.example.com'}};
const VEN=['Sample Vendor A','Sample Vendor B','Sample Vendor C','Sample Vendor D'];
const TODAY='01/14/26',NOW='2026-01-14 10:30 AM';
const D={};let seq=13;
function mk(o){return Object.assign({id:'',po:'',od:'',dd:'',sd:'',cd:'',buyer:'Sample Boutique',vendor:VEN[0],box:[[12,10,8,6],[10,8,6,4]],st:'New',tr:'',ship:'free',label:null,pay:'',memo:[],partOf:'',kids:null,items:3},o)}
function seed(){const a=[
 mk({id:'LI012',po:'SMP2601A1012',od:'01/12/26',buyer:'Sample Boutique',vendor:VEN[0]}),
 mk({id:'LI011',po:'SMP2601A1011',od:'01/11/26',buyer:'Bloom & Co.',vendor:VEN[1],box:[[14,12,8,7]]}),
 mk({id:'LI010',po:'SMP2601A1010',od:'01/10/26',buyer:'Sample Boutique',vendor:VEN[2],box:[[6,6,6,1],[8,6,4,2],[10,8,6,2],[12,9,4,3],[14,10,6,3],[16,12,8,4]],st:'Dropped Off',tr:'Dropped Off',dd:'01/14/26',ship:'paid',memo:[['Boxes inspected at LP facility. Minor damage on outer packaging; items ok.','Jan 14, 2026 10:42 am']]}),
 mk({id:'LI009',po:'SMP2601A1009',od:'01/09/26',buyer:'Sample Boutique',vendor:VEN[1],st:'Dropped Off',tr:'Dropped Off',dd:'01/13/26'}),
 mk({id:'LI008',po:'SMP2601A1008',od:'01/08/26',buyer:'Bloom & Co.',vendor:VEN[3],st:'Dropped Off',tr:'Dropped Off',dd:'01/12/26',ship:'paid'}),
 mk({id:'LI007',po:'SMP2601A1007',od:'01/07/26',buyer:'North Lane Shop',vendor:VEN[0],st:'Dropped Off',tr:'Label Created',dd:'01/11/26',label:{c:'FedEx',no:'IZ1234567890121'}}),
 mk({id:'LI006',po:'SMP2601A1006',od:'01/06/26',buyer:'Sample Boutique',vendor:VEN[2],st:'Dropped Off',tr:'Dropped Off',dd:'01/10/26',partOf:'CT005'}),
 mk({id:'LI004',po:'SMP2601A1004',od:'01/04/26',buyer:'Sample Boutique',vendor:VEN[3],st:'Dropped Off',tr:'Dropped Off',dd:'01/09/26',partOf:'CT005',ship:'paid'}),
 mk({id:'CT005',po:'SMP2601A1006',od:'01/06/26',dd:'01/10/26',cd:'01/10/26',buyer:'Sample Boutique',vendor:VEN[2],st:'Dropped Off',tr:'Dropped Off',kids:['LI006','LI004'],box:[[18,14,10,9],[16,12,8,6],[12,10,8,5]]}),
 mk({id:'LI003',po:'SMP2601A1003',od:'01/03/26',buyer:'Bloom & Co.',vendor:VEN[1],st:'Shipped',tr:'In Transit',dd:'01/06/26',sd:'01/07/26',label:{c:'UPS',no:'1Z999AA10123456784'}}),
 mk({id:'LI002',po:'SMP2601A1002',od:'01/02/26',buyer:'North Lane Shop',vendor:VEN[0],st:'Shipped',tr:'Delivered',dd:'01/04/26',sd:'01/05/26',label:{c:'UPS',no:'1Z999AA10123456785'}}),
 mk({id:'LI001',po:'SMP2601A1001',od:'01/01/26',buyer:'Sample Boutique',vendor:VEN[3],st:'Canceled',cd:'01/02/26'})];
 Object.keys(D).forEach(k=>delete D[k]);a.forEach(o=>D[o.id]=o);seq=13;
 L.sel=new Set();L.banners=[];L.outcome='A';L.filtered=false;L.trk='';L.empty=false;L.count=null}
const L={tab:'all',sel:new Set(),banners:[],outcome:'A',filtered:false,trk:'',empty:false,count:null,detail:null};
const wt=o=>o.box.reduce((s,b)=>s+(+b[3]||0),0);
const ord=()=>Object.values(D);
const vis=o=>!o.partOf;
const kidsOf=o=>(o.kids||[]).map(k=>D[k]);
const plus=(o,f)=>{if(!o.kids)return esc(o[f]);const ks=kidsOf(o);const n=ks.length-1;return `${esc(o[f])} <span class="plus" title="${esc(ks.map(k=>k[f]).join('\n'))}">(+${n})</span>`};
const nextId=p=>p+String(seq++).padStart(3,'0');

/* ---------- shell (Figma: Sidebar 08 + Header/Breadcrumb) ---------- */
const IC=(n,c='')=>`<i class="ic ${c}">${(window.LPA_ICONS||{})[n]||''}</i>`;
const TABS=[['all','All Orders','All Orders'],['new','New','New Orders'],['dropped','Dropped Off','Dropped Off'],['shipped','Shipped','Shipped'],['canceled','Canceled','Canceled']];
function shell(crumb,body,right){return `<div class="lpa"><aside class="side">
 <div class="s-hd"><div>Label It</div></div>
 <div class="s-grp"><div class="s-glabel">Orders</div><div class="s-menu">${TABS.map(t=>`<div class="mi ${L.tab===t[0]?'on':''}" data-tab="${t[0]}">${t[1]}</div>`).join('')}</div></div>
 <div class="s-ft"><div class="btns"><button class="s-btn outline" data-scan="drop">${IC('package')}Scan for drop off</button><button class="s-btn" data-scan="label">${IC('truck')}Scan for shipping label</button></div>
 <div class="me"><span class="av">BS</span><span class="nm">${LP.name}</span>${IC('chevron-right')}<div class="dd"><div data-me="info">Account Details</div><div data-me="out">Log Out</div></div></div></div></aside>
 <div class="main"><div class="hd">${crumb}<div class="r">${right||''}</div></div><div class="body">${body}</div></div></div>`}
const crumbs=(...p)=>p.map((x,i)=>i<p.length-1?`<a ${x[1]||''}>${x[0]}</a>${IC('chevron-right-sm','sep')}`:`<b>${x[0]}</b>`).join('');
function bind(root){root.querySelectorAll('[data-tab]').forEach(e=>e.onclick=()=>{L.tab=e.dataset.tab;L.sel.clear();L.filtered=false;L.trk='';openList()});
 root.querySelectorAll('[data-scan]').forEach(e=>e.onclick=()=>scan(e.dataset.scan));
 root.querySelectorAll('[data-me]').forEach(e=>e.onclick=()=>e.dataset.me==='info'?myInfo():(LI.run('lpa-auth',1)));}

/* ---------- list ---------- */
function rowsFor(tab){let r=ord().filter(vis);
 if(tab==='new')r=r.filter(o=>o.st==='New');if(tab==='dropped')r=r.filter(o=>o.st==='Dropped Off');
 if(tab==='shipped')r=r.filter(o=>o.st==='Shipped');if(tab==='canceled')r=r.filter(o=>o.st==='Canceled');
 if(L.trk)r=r.filter(o=>(o.pay==='fail'||o.pay==='pending'?'Pending':o.tr)===L.trk);
 if(L.empty)r=[];return r.sort((a,b)=>b.od.localeCompare(a.od))}
const SORT={all:['Last Updated','Order Date (Newest → Oldest)','Order Date (Oldest → Newest)','Drop-Off Date (Newest → Oldest)','Drop-Off Date (Oldest → Newest)','Shipped Date (Newest → Oldest)','Shipped Date (Oldest → Newest)','Vendor (A → Z)','Buyer (A → Z)'],
 new:['Last Updated','Order Date (Newest → Oldest)','Order Date (Oldest → Newest)','Vendor (A → Z)','Buyer (A → Z)'],
 dropped:['Last Updated','Order Date (Newest → Oldest)','Order Date (Oldest → Newest)','Drop-Off Date (Newest → Oldest)','Drop-Off Date (Oldest → Newest)','Vendor (A → Z)','Buyer (A → Z)'],
 shipped:['Last Updated','Order Date (Newest → Oldest)','Order Date (Oldest → Newest)','Shipped Date (Newest → Oldest)','Shipped Date (Oldest → Newest)','Vendor (A → Z)','Buyer (A → Z)'],
 canceled:['Last Updated','Order Date (Newest → Oldest)','Order Date (Oldest → Newest)','Cancel Date (Newest → Oldest)','Cancel Date (Oldest → Newest)','Vendor (A → Z)','Buyer (A → Z)']};
/* first item = value shown on the Figma screen */
const DATES={all:['Order Date','Drop Off Date','Shipped Date','Canceled Date'],new:['Order Date'],dropped:['Drop Off Date','Order Date'],shipped:['Drop Off Date','Shipped Date','Order Date'],canceled:['Canceled Date','Order Date']};
/* columns per tab, widths from Figma (2223:61793 all · 60911 new · 61425 dropped · 61101 shipped · 61276 canceled); '' = flexible */
const COLS={
 all:['cons','lid','po','od','dd','sd','buyer','vendor','box','wt',['trk',''],'stat','act'],
 new:['ck','lid','po','od','buyer','vendor','box','wt','act'],
 dropped:['ck','cons','lid','po','od','dd','buyer','vendor','box','wt',['trk',''],'act'],
 shipped:['ck','cons','lid','po','od','sd','buyer','vendor','box','wt',['trk',150],'act'],
 canceled:['lid','po','od',['cd',137],'buyer','vendor','box','wt','act']};
const CDEF={ck:[32,''],cons:[32,''],lid:[80,'LID'],po:['','PO Number'],od:[120,'Order Date',1],dd:[120,'Drop Off Date',1],sd:[120,'Shipped Date',1],cd:[120,'Canceled Date',1],
 buyer:['','Buyer'],vendor:['','Vendor'],box:[120,'Box qty'],wt:[120,'Weight'],trk:['','Tracking Status'],stat:[103,'Status'],act:[52,'']};
function trkCell(o){if(o.pay==='fail'||o.pay==='pending')return 'Pending';if(!o.tr)return '';return o.label?`<span class="trk" title="Open ${o.label.c} tracking in a new tab">${o.tr}</span>`:o.tr}
function menuFor(o){const m={'New':['Mark as Drop off','Print Invoice','View Order Details'],'Dropped Off':['Print Invoice','Print Drop Off Receipt','View Order Details'],'Shipped':['Print Invoice','Print Drop Off Receipt','View Order Details'],'Canceled':['Print Invoice','View Order Details']}[o.st];
 return `<div class="am"><button class="dots" data-dots>${IC('ellipsis')}</button><div class="menu">${m.map(x=>`<div data-act="${x}" data-id="${o.id}">${x}</div>`).join('')}</div></div>`}
function cell(k,o,tab){switch(k){
 case 'ck':return `<td class="ck"><input type="checkbox" class="s-cb" data-ck="${o.id}" ${L.sel.has(o.id)?'checked':''}></td>`;
 case 'cons':return `<td>${o.kids?`<span class="s-badge cons" title="Consolidated order">${IC('package-12','s12')}</span>`:''}</td>`;
 case 'lid':return `<td>${o.id}</td>`;
 case 'po':return `<td>${plus(o,'po')}${o.pay==='fail'?'<span class="pico" title="Shipping label could not be created due to a payment issue."></span>':''}</td>`;
 case 'od':return `<td>${plus(o,'od')}</td>`;case 'dd':return `<td>${o.dd?plus(o,'dd'):''}</td>`;
 case 'sd':return `<td>${o.sd||''}</td>`;case 'cd':return `<td>${o.cd||''}</td>`;
 case 'buyer':return `<td>${esc(o.buyer)}</td>`;case 'vendor':return `<td>${plus(o,'vendor')}</td>`;
 case 'box':return `<td>${o.box.length}</td>`;case 'wt':return `<td>${wt(o)} lb</td>`;
 case 'trk':return `<td>${trkCell(o)}</td>`;case 'stat':return `<td><span class="s-badge">${o.st}</span></td>`;
 case 'act':return `<td class="act">${menuFor(o)}</td>`}}
function openList(){L.view='list';const tab=L.tab;const r=rowsFor(tab);
 const title=TABS.find(t=>t[0]===tab)[2];
 const ban=L.banners.length?`<div class="bstack">${L.banners.map(b=>`<div class="lbanner blue">${IC('circle-alert')}<div>Order ${b.id} (resolved on ${b.d}) is ready for printing. Please print the shipping label to proceed with the shipment.</div><span class="r"><button class="s-btn outline sm" data-go="${b.id}">Go to Order</button></span></div>`).join('')}</div>`:'';
 const selN=[...L.sel].length,eligible=[...L.sel].filter(id=>D[id]&&!D[id].kids).length;
 const B=(id,txt,on)=>`<button class="s-btn ${on?'':'secondary'}" id="${id}" ${on?'':'disabled'}>${txt}</button>`;
 const btns=tab==='new'?B('b-mark','Mark as Drop Off',selN):tab==='dropped'?B('b-cons','Consolidate',eligible>=2)+B('b-rcpt','Drop Off Receipt',selN):tab==='shipped'?B('b-rcpt','Drop Off Receipt',selN):'';
 const fl=`<div class="s-fbar"><div class="l"><select class="s-select sort">${SORT[tab].map(s=>`<option>${s}</option>`).join('')}</select>
  <div class="s-filter date"><select>${DATES[tab].map(s=>`<option>${s}</option>`).join('')}</select><div class="in">${IC('calendar')}<input placeholder="Select a date" value="${L.filtered?'01/01/26 - 01/14/26':''}"></div></div>
  ${tab==='dropped'?`<select class="s-select ${L.trk?'val':''}" id="f-trk" style="width:180px">${['All Tracking Status','Dropped Off','Pending','Label Created'].map(s=>`<option ${L.trk===s||(!L.trk&&s[0]==='A')?'selected':''}>${s}</option>`).join('')}</select>`:''}
  <div class="s-filter search"><select><option>PO Number</option><option>Label It ID</option><option>Buyer Name</option><option>Vendor Name</option></select><div class="in">${IC('search')}<input placeholder="Search PO Number" value="${L.filtered?'SMP2601':''}"></div></div>
  ${L.filtered||L.trk?`<button class="s-btn ghost" id="f-reset">Reset ${IC('x')}</button>`:''}</div><div class="r">${btns}</div></div>`;
 const cols=COLS[tab].map(c=>Array.isArray(c)?{k:c[0],w:c[1]}:{k:c,w:CDEF[c][0]});
 const colg=`<colgroup>${cols.map(c=>`<col${c.w?` style="width:${c.w}px"`:''}>`).join('')}</colgroup>`;
 const allOn=r.length&&r.every(o=>L.sel.has(o.id));
 const head=`<thead><tr>${cols.map(c=>{const d=CDEF[c.k];if(c.k==='ck')return `<th class="ck"><input type="checkbox" class="s-cb" id="ck-all" ${allOn?'checked':''}></th>`;
  return `<th>${d[2]?`<span class="so">${d[1]}${IC('chevrons-up-down')}</span>`:d[1]}</th>`}).join('')}</tr></thead>`;
 const body=r.map(o=>`<tr class="row ${L.sel.has(o.id)?'sel':''}" data-row="${o.id}">${cols.map(c=>cell(c.k,o,tab)).join('')}</tr>`).join('');
 const total=L.count!=null?L.count:r.length;
 const pager=`<div class="lbot"><span>total ${total} orders</span><div class="r"><div class="rpp">Rows per page <select class="s-select"><option>10</option><option>50</option><option>100</option></select></div>
  <div class="pgn"><span class="pg prev dis">${IC('chevron-left')}Previous</span><span class="pg on">1</span>${total>10?'<span class="pg">2</span><span class="pg">3</span><span class="pg ell">'+IC('ellipsis')+'</span>':''}<span class="pg next">Next${IC('chevron-right-p')}</span></div></div></div>`;
 const html=shell(crumbs(['Orders','data-tab="all"'],[title]),`${ban}${fl}<div class="ltw"><table class="lt">${colg}${head}<tbody>${body}</tbody></table>${r.length?'':`<div class="empty">${tab==='new'?'No orders to display':'No orders are available to display.'}</div>`}</div>${pager}`);
 const sc=$('#lpa-list');sc.innerHTML=`<span class="crumb">LPA > Orders > ${title} (Figma [Share][LPA]2.0 · Order List 2223:60910)</span><div class="stage">${html}</div>`;
 bind(sc);
 sc.querySelectorAll('[data-row]').forEach(tr=>tr.onclick=e=>{if(e.target.closest('input,.am,.trk,.plus'))return;openDetail(tr.dataset.row)});
 sc.querySelectorAll('[data-ck]').forEach(c=>c.onchange=()=>{c.checked?L.sel.add(c.dataset.ck):L.sel.delete(c.dataset.ck);openList()});
 const ca=$('#ck-all');if(ca){ca.onchange=()=>{r.forEach(o=>ca.checked?L.sel.add(o.id):L.sel.delete(o.id));openList()}}
 sc.querySelectorAll('[data-dots]').forEach(b=>b.onclick=e=>{e.stopPropagation();const m=b.nextElementSibling;const on=m.classList.contains('on');$$('.am .menu.on').forEach(x=>x.classList.remove('on'));if(!on)m.classList.add('on')});
 sc.querySelectorAll('[data-act]').forEach(a=>a.onclick=e=>{e.stopPropagation();a.parentElement.classList.remove('on');act(a.dataset.act,a.dataset.id)});
 sc.querySelectorAll('.trk').forEach(t=>t.onclick=e=>{e.stopPropagation();toast('Carrier tracking page opens in a new tab.')});
 sc.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>openDetail(b.dataset.go));
 const m=$('#b-mark');if(m)m.onclick=()=>{const ids=[...L.sel];if(ids.length>15){toast('Up to 15 orders can be dropped off at once.','warn',4000);return}dropModal(ids)};
 const c=$('#b-cons');if(c)c.onclick=()=>consModal([...L.sel].filter(id=>!D[id].kids));
 const rc=$('#b-rcpt');if(rc)rc.onclick=()=>toast(`Drop off receipt opens in ${L.sel.size} new tab(s).`);
 const ft=$('#f-trk');if(ft)ft.onchange=()=>{L.trk=ft.value[0]==='A'?'':ft.value;openList()};
 const fr=$('#f-reset');if(fr)fr.onclick=()=>{L.filtered=false;L.trk='';openList()};
 show('lpa-list')}
function act(a,id){const o=D[id];if(a==='Mark as Drop off')dropModal([id]);else if(a==='View Order Details')openDetail(id);else if(a==='Print Invoice')toast('Invoice opens in a new window.');else toast('Drop off receipt opens in a new window.')}

/* ---------- scan ---------- */
function scan(mode,preset){closeAll();const ov=modal({title:mode==='drop'?'Scan for drop off':'Scan for shipping label',
 body:`<div style="display:flex;flex-direction:column;gap:16px"><div style="min-height:40px;display:flex;align-items:center;font:500 14px/20px var(--font);color:var(--muted-fg)">Scan the barcode on FASHIONGO invoice or enter FASHIONGO PO number.</div>
 <div class="s-field"><div class="s-input" id="sc-wrap" style="display:flex;align-items:center;gap:4px;padding:4px 12px">${IC('search','')}<input id="sc-in" style="border:none;outline:none;flex:1;font:400 14px/20px var(--font);color:var(--fg);background:none;padding:0" value="${esc(preset||'')}"></div><div id="sc-err" class="s-err" style="display:none"></div></div></div>`,
 foot:`<button class="s-btn outline" data-x>Cancel</button><button class="s-btn" id="sc-go" ${preset?'':'disabled'}>Search</button>`});
 ov.querySelector('#sc-wrap .ic').style.color='var(--muted-fg)';
 const inp=ov.querySelector('#sc-in');setTimeout(()=>inp.focus(),30);
 const go=()=>{const v=inp.value.trim().toUpperCase();const o=ord().find(x=>!x.kids&&(x.po===v||x.id===v));let e='';
  if(!o)e=mode==='drop'?'Order not found. Please check the PO number and try again.':'Order not found. Please enter a valid PO number and try again.';
  else if(mode==='drop'){if(o.st==='Dropped Off')e='This order is already marked as Dropped Off.';else if(o.st==='Shipped')e='This order has already been shipped.';else if(o.st==='Canceled')e='This order has been canceled.'}
  else{const t=o.partOf?D[o.partOf]:o;if(o.st==='New')e='Drop-off must be completed before creating a shipping label.';else if(o.st==='Canceled')e='This order has been canceled.';else if(t.label||o.st==='Shipped')e='A shipping label has already been created for this order.'}
  if(e){ov.querySelector('#sc-wrap').classList.add('err');const er=ov.querySelector('#sc-err');er.textContent=e;er.style.display='block';return}
  ov.remove();if(mode==='drop')dropModal([o.id],true);else{const t=o.partOf?D[o.partOf]:o;openDetail(t.id);labelModal(t.id)}};
 ov.querySelector('#sc-go').onclick=go;inp.oninput=()=>{ov.querySelector('#sc-go').disabled=!inp.value.trim()};inp.onkeydown=e=>{if(e.key==='Enter')go()};return ov}

/* ---------- box editor ---------- */
function boxEd(bx,canRemove=true,sm){return `<div class="blist${sm?' sm':''}"><div class="lab">Boxes (${sm?'total':'Total'} ${bx.length})</div>`+bx.map((b,i)=>`<div class="be" data-bi="${i}"><span class="lab">Box ${i+1}</span>
 <div class="f"><small>Dimensions</small><div>${[0,1,2].map(k=>`<input data-k="${k}" value="${b[k]??''}">`).join('')}<small>inches</small></div></div>
 <div class="f w"><small>Weight</small><div><input data-k="3" value="${b[3]??''}"><small>lbs</small></div></div>${canRemove&&bx.length>1?'<button class="rm" data-rmb title="Remove">✕</button>':''}</div>`).join('')+'</div>'}
function readBoxes(root){return [...root.querySelectorAll('[data-bi]')].map(r=>[...r.querySelectorAll('input')].map(i=>i.value===''?'':Math.ceil(+i.value)))}
function wireBoxes(root,state,rerender){root.querySelectorAll('[data-bi] input').forEach(i=>i.oninput=()=>{state.box=readBoxes(root);i.classList.toggle('err',i.value==='');rerender&&rerender(true)});
 root.querySelectorAll('[data-rmb]').forEach(b=>b.onclick=()=>{state.box=readBoxes(root);state.box.splice(+b.closest('[data-bi]').dataset.bi,1);rerender()})}
const boxOk=bx=>bx.length&&bx.every(b=>b.every(v=>v!==''&&+v>0));

/* ---------- drop-off confirmation (single / tabs) ---------- */
function dropModal(ids,fromScan){closeAll();const st={ids:[...ids],act:ids[ids.length-1],done:[],ed:{}};ids.forEach(id=>st.ed[id]={box:JSON.parse(JSON.stringify(D[id].box))});
 let ov;
 const render=(soft)=>{const id=st.act,o=D[id],e=st.ed[id];const ok=boxOk(e.box);
  if(soft){ov.querySelector('#dm-ok').disabled=!ok;return}
  if(ov)ov.remove();
  const rest=st.ids.filter(x=>x!==id);const stk=rest.slice(-2).reverse().map((x,k)=>`<div class="stk s${k+1}" data-tb="${x}" title="${D[x].po}"></div>`).join('');
  ov=modal({title:'Drop Off Confimation',width:640,body:`${stk}<div class="dm-body"><div class="dinfo"><div><span class="k">PO Number</span><span class="v">${o.po}</span></div><div><span class="k">Vendor</span><span class="v">${esc(o.vendor)}</span></div><div><span class="k">Buyer</span><span class="v">${esc(o.buyer)}</span></div></div>
${boxEd(e.box)}</div>`,
   foot:`<div class="l"><button class="s-btn outline" id="dm-add">Add Box</button><button class="s-btn ghost" id="dm-rm">Remove All</button></div><button class="s-btn outline" data-x>Cancel</button><button class="s-btn" id="dm-ok" ${ok?'':'disabled'}>Mark as Dropped Off</button>`,
   onClose:finish});
  ov.querySelector('.mdl').append(...ov.querySelectorAll('.stk'));
  ov.querySelectorAll('[data-bi] input').forEach(i=>{if(i.value==='')i.classList.add('err')});
  wireBoxes(ov,e,render);
  ov.querySelector('#dm-add').onclick=()=>{e.box=readBoxes(ov);e.box.push(['','','','']);render()};
  ov.querySelector('#dm-rm').onclick=()=>{e.box=[['','','','']];render()};
  ov.querySelectorAll('[data-tb]').forEach(t=>t.onclick=()=>{e.box=readBoxes(ov);st.act=t.dataset.tb;render()});
  ov.querySelector('#dm-ok').onclick=()=>{e.box=readBoxes(ov);if(!boxOk(e.box))return;
   if(L.dropFail){toast('Drop off failed due to an unknown error. Please try again later.','err');return}
   Object.assign(o,{box:e.box,st:'Dropped Off',tr:'Dropped Off',dd:TODAY});L.sel.delete(id);st.done.push(id);
   toast(`${o.po} Dropped off successfully!`);
   if(fromScan){ov.onClose=null;ov.remove();refresh();printReceipts(1);return}
   st.ids=st.ids.filter(x=>x!==id);if(!st.ids.length){ov.remove();finish();return}st.act=st.ids[st.ids.length-1];render()}};
 function finish(){refresh();if(st.done.length)printReceipts(st.done.length)}
 render();return ov}
function printReceipts(n){const ov=modal({title:'Print Receipts',cls:'cf',body:`Drop Off has been completed.<br>Would you like to print receipts for ${n} orders?`,
 foot:`<button class="lb" data-x>Not now</button><button class="lb pr" id="pr-go">Print Receipts (${n})</button>`});
 ov.querySelector('#pr-go').onclick=()=>{ov.remove();toast(`${n} receipts open in a new tab with the print dialog.`)}}
function refresh(){if(L.view==='list')openList();else if(L.detail)openDetail(L.detail)}

/* ---------- consolidate ---------- */
function consModal(ids,opt){closeAll();const st={ids:[...ids]};let ov;
 const render=()=>{if(ov)ov.remove();const os=st.ids.map(i=>D[i]);
  const groups={};os.forEach(o=>{const k=o.buyer+'|'+BUY[o.buyer].addr;groups[k]=(groups[k]||0)+1});
  const max=Math.max(...Object.values(groups));const tops=Object.keys(groups).filter(k=>groups[k]===max);
  const bad=o=>Object.keys(groups).length>1&&(tops.length>1||o.buyer+'|'+BUY[o.buyer].addr!==tops[0]);
  const mism=os.some(bad),over=os.length>10,lab=os.find(o=>o.label);
  const AL=t=>`<div class="lbanner red">${IC('circle-alert')}<div>${t}</div></div>`;
  const err=mism?AL('Cannot consolidate orders. All selected orders must have the same buyer and shipping address.'):over?AL('Maximum consolidation limit is 10 orders. Remove excess orders to proceed.'):lab?AL(`The label for PO# ${lab.po} has already been created, so it cannot be consolidated.`):'';
  ov=modal({title:'Consolidate Orders',width:900,cls:'cons',body:`${err}<div class="ctw"><table class="ct"><colgroup><col style="width:188px"><col style="width:188px"><col><col style="width:100px"><col style="width:100px"><col style="width:85px"></colgroup><thead><tr><th>PO#</th><th>Buyer</th><th>Shipping Address</th><th>Box Qty</th><th>Weight</th><th></th></tr></thead><tbody>
   ${os.map(o=>`<tr><td>${o.po}</td><td class="${bad(o)?'bad':''}">${esc(o.buyer)}</td><td class="${bad(o)?'bad':''} wrap">${esc(BUY[o.buyer].addr)}</td><td>${o.box.length}</td><td>${wt(o)} lb</td><td class="c">${os.length>2?`<button class="s-btn outline icon" data-rmo="${o.id}" title="Remove">${IC('trash')}</button>`:''}</td></tr>`).join('')}</tbody></table></div>
   <div class="sumrow"><span><i>Total Orders</i>${os.length}</span><span><i>Total Boxes</i>${os.reduce((s,o)=>s+o.box.length,0)}</span><span><i>Total Weight</i>${os.reduce((s,o)=>s+wt(o),0)} lbs</span></div>`,
   foot:`<button class="s-btn outline" data-x>Cancel</button><button class="s-btn" id="cm-ok" ${mism||over||lab?'disabled':''}>Consolidate Orders</button>`});
  ov.querySelectorAll('[data-rmo]').forEach(b=>b.onclick=()=>{st.ids=st.ids.filter(x=>x!==b.dataset.rmo);render()});
  ov.querySelector('#cm-ok').onclick=()=>{if(L.consFail){ov.remove();toast('Consolidation failed due to an unknown error. Please try again later.','err');return}
   const id=nextId('CT');const lat=[...os].sort((a,b)=>b.od.localeCompare(a.od))[0];
   D[id]=mk({id,po:lat.po,od:lat.od,dd:lat.dd,cd:TODAY,buyer:lat.buyer,vendor:lat.vendor,st:'Dropped Off',tr:'Dropped Off',kids:os.map(o=>o.id),box:os.flatMap(o=>o.box)});
   os.forEach(o=>o.partOf=id);L.sel.clear();ov.remove();toast(`${id} Created successfully!`);openList()}};
 render();return ov}

/* ---------- detail ---------- */
/* Item Details sample rows = Figma 3347:27109 */
const SK=n=>`ECO-MUG-350ML-BLK${n}`;
const ITEMS=[['Midnight Whisper Relaxed Style','item1','',[['TAUPE','1',[['Small',SK(1),2],['Medium',SK(2),2],['Large',SK(3),2],['Xlarge',SK(4),2]]]]],
 ['Satin Dream Cozy Fit','item2','',[['Mushroom','Open Pack',[['Small',SK(1),2],['Medium',SK(2),2],['Large',SK(3),2]]]]],
 ['Silken Night Comfort Wear','item3','Please sew our brand label on the inside neck of every item and attach hang tags. Use the barcode stickers provided in the box for each size, and pack 6 units per polybag with the size sticker visible.',
  [['Stone','2',[['Small',SK(1),2],['Medium',SK(2),2],['Large',SK(3),2]]],['Digital Lavender','2',[['Small',SK(1),2],['Medium',SK(2),2],['Large',SK(3),2]]]]]];
const itemQty=()=>ITEMS.reduce((s,it)=>s+it[3].reduce((a,c)=>a+c[2].reduce((b,z)=>b+z[2],0),0),0);
function itemsHtml(){let tot=0;const rows=ITEMS.map((it,i)=>{const n=it[3].reduce((a,c)=>a+c[2].length,0);let first=true;
  return it[3].map(c=>c[2].map((s,j)=>{tot+=s[2];const h=(first?`<td class="no" rowspan="${n}">${i+1}</td><td class="im" rowspan="${n}"><img class="ph" src="assets/img/${it[1]}.png" alt=""></td><td class="pn" rowspan="${n}"><div class="nm">${it[0]}</div>${it[2]?`<div class="cust"><b>Customized Item</b><div class="cm">${it[2]}</div><a data-more>View more</a></div>`:''}</td>`:'')
   +(j===0?`<td rowspan="${c[2].length}">${c[0]}</td><td rowspan="${c[2].length}">${c[1]}</td>`:'')+`<td>${s[0]}</td><td>${s[1]}</td><td class="r">${s[2]}</td>`;first=false;return `<tr>${h}</tr>`}).join('')).join('')}).join('');
 return `<div class="card"><h4>Item Details</h4><table class="it"><colgroup><col style="width:43px"><col style="width:56px"><col><col><col style="width:87px"><col style="width:150px"><col style="width:176px"><col style="width:50px"></colgroup><thead><tr><th style="text-align:center">#</th><th></th><th>Product Name</th><th>Color/Scent</th><th>Pack</th><th>Size</th><th>SKU#</th><th class="r">Qty</th></tr></thead><tbody>${rows}<tr class="tot"><td colspan="7" class="lab">Total</td><td class="r"><b>${tot}</b></td></tr></tbody></table></div>`}
function boxCard(o){if(o.partOf)return `<div class="card"><h4>Box Information</h4><div class="cmsg">This order is consolidated as part of ${o.partOf}; please open this consolidated order to continue with the shipment.</div></div>`;
 const canEdit=o.st==='Dropped Off'&&!o.label;
 return `<div class="card"><h4>Box Information${canEdit?'<span class="r"><button class="s-btn outline xs" id="d-editbox">Edit Box Information</button></span>':''}</h4><div class="boxes">${o.box.map((b,i)=>`<div class="bx"><span class="k">Box ${i+1}</span><div class="f dim"><span class="k">Dimensions</span><span class="v">${b[0]} x ${b[1]} x ${b[2]} inches</span></div><div class="f w"><span class="k">Weight</span><span class="v">${b[3]} lbs</span></div></div>`).join('')}</div></div>`}
function shipInfo(o){if(!o.label||o.partOf)return '';return `<div class="card"><h4>Shipping Information</h4><div class="kv c3"><div><div class="k">Tracking Number</div><div class="v"><span class="ulink" style="font-size:14px;line-height:20px">${o.label.no}</span> (${o.st==='Shipped'?o.tr:'Label Created'})</div></div><div><div class="k">Tracking Status</div><div class="v"><span class="ulink trk2" style="font-size:14px;line-height:20px">Track</span></div></div><div><div class="k">Shipping Method</div><div class="v">${o.label.c} Ground</div></div></div></div>`}
function memoCard(o){const dis=o.st==='Shipped'||o.st==='Canceled';
 return `<div class="card memo"><h4>In-House Memo<span class="r">${o.memo.length?`${o.memo.length} memo${o.memo.length>1?'s':''} saved`:''}</span></h4>${o.memo.length?`<div class="list">${o.memo.map(m=>`<div class="m">${esc(m[0])}<small>${m[1]}</small></div>`).join('')}</div>`:''}
 <div id="mm-box"></div><div class="ft"><button class="s-btn outline xs" id="mm-add" ${dis?'disabled title="In-house memo is disabled after the order is Shipped or Canceled."':''}>Add Memo</button></div></div>`}
function payBanner(o){if(o.pay==='fail')return `<div class="lbanner red">${IC('circle-alert')}<div>Label printing is currently unavailable due to a payment failure. The buyer must update their payment method before you can continue.</div></div>`;
 if(o.pay==='pending')return o.kids?`<div class="lbanner amb">${IC('circle-alert')}<div>Shipping label creation is temporarily unavailable due to a timeout. Our team is working on it.</div></div>`:`<div class="lbanner amb">${IC('circle-alert')}<div>Label printing is currently unavailable due to a payment pending. The issue will be handled by the system once it is verified.</div></div>`;
 if(o.pay==='resolved')return `<div class="lbanner blue">${IC('circle-alert')}<div>(Resolved on Jan 14, 2026) This order is now ready for label creation. Please create the shipping label to proceed with the shipment.</div><span class="r"><button class="s-btn outline sm" id="d-res">Create Shipping Label</button></span></div>`;return ''}
function topBtns(o){if(o.partOf)return '';if(o.st==='New')return '<button class="s-btn" id="d-mark">Mark as Drop Off</button>';
 if(o.st!=='Dropped Off')return '';
 if(o.label)return '<button class="s-btn outline" id="d-cancel">Cancel Shipping Label</button><button class="s-btn" id="d-print">Print Shipping Label</button>';
 const dis=o.pay==='fail'||o.pay==='pending';
 return `<button class="s-btn" id="d-create" ${dis?'disabled':''}>Create Shipping Label</button>`}
const PILL={'New':['new','New'],'Dropped Off':['drop','Dropped Off'],'Shipped':['ship','Shipped'],'Canceled':['can','Canceled']};
const pill=o=>{const p=o.label&&o.st==='Dropped Off'?['lbl','Label Created']:PILL[o.st];return `<span class="pill ${p[0]}">${p[1]}</span>`};
const fd=(k,v)=>`<div class="fd"><span class="k">${k}</span><span class="v">${v}</span></div>`;
function partyCards(o,withVendor){const b=BUY[o.buyer];
 return `<div class="card party"><h4>Buyer Information</h4><div class="nm">${esc(o.buyer)}</div>${fd('Shipping Address',b.addr)}${fd('Phone',b.phone)}${fd('Email',b.email)}</div>`+
 (withVendor?`<div class="card party"><h4>Vendor Information</h4><div class="nm">${esc(o.vendor)}</div>${fd('Phone','(213) 555-0177')}${fd('Email','sales@vendor.example.com')}</div>`:'')}
const PRINTS=(rc)=>`<span data-pr="i">${IC('printer')}Print Invoice</span>${rc?`<span data-pr="r">${IC('receipt-text','s18')}Drop Off Receipt</span>`:''}`;
function openDetail(id){closeAll();L.detail=id;L.view='detail';const o=D[id];if(o.kids)return openCDetail(id);
 L.tab={'New':'new','Dropped Off':'dropped','Shipped':'shipped','Canceled':'canceled'}[o.st];const tabName=TABS.find(t=>t[0]===L.tab)[1];
 const undo=o.st==='Dropped Off'&&!o.label&&!o.partOf?'<span class="ulink" id="d-undo">Undo Drop-off</span>':'';
 const left=`${payBanner(o)}<div class="card r8"><h4>Order Summary</h4><div class="kv"><div><div class="k">PO Number</div><div class="v">${o.po}</div></div><div><div class="k">Order Date</div><div class="v">2026-${o.od.slice(0,5).replace('/','-')}</div></div><div><div class="k">Drop Off Date</div><div class="v">${o.dd?NOW:'-'}</div></div><div><div class="k">Labeling Status</div><div class="stat-row">${pill(o)}${undo}</div></div></div><div class="hr"></div>
  <div class="kv c3"><div><div class="k">Box Qty</div><div class="v">${o.box.length}</div></div><div><div class="k">Total Weight</div><div class="v">${wt(o)} lbs</div></div><div><div class="k">Item Qty</div><div class="v">${itemQty()}</div></div></div></div>
  ${boxCard(o)}${shipInfo(o)}${itemsHtml()}`;
 const right=`${partyCards(o,true)}${memoCard(o)}`;
 const html=shell(crumbs(['Orders','data-tab="all"'],[tabName,`data-tab="${L.tab}"`],['Order Details']),
  `<div class="ttl">${o.id}${o.partOf?`<span class="ulink" style="font-size:14px" id="d-parent">Part of Consolidated ${o.partOf}</span>`:''}<span class="r">${PRINTS(o.st!=='New'&&o.st!=='Canceled')}</span></div><div class="dgrid"><div class="dcol">${left}</div><div class="dcol">${right}</div></div>`,topBtns(o));
 const sc=$('#lpa-detail');sc.innerHTML=`<span class="crumb">LPA > Orders > Order Details · Single PO (Figma 3347:26820)</span><div class="stage">${html}</div>`;
 sc.querySelector('.body').classList.add('det');bind(sc);wireDetail(sc,o);show('lpa-detail')}
function wireDetail(sc,o){const on=(s,f)=>{const e=sc.querySelector(s);if(e)e.onclick=f};
 on('#d-mark',()=>dropModal([o.id]));on('#d-create',()=>labelModal(o.id));on('#d-res',()=>labelModal(o.id));
 on('#d-print',()=>toast('Shipping label print view opens in a new window.'));on('#d-cancel',()=>cancelLabel(o.id));on('#d-undo',()=>undoDrop(o.id));
 on('#d-editbox',()=>editBox(o.id));on('#d-parent',()=>openDetail(o.partOf));
 sc.querySelectorAll('[data-pr]').forEach(p=>p.onclick=()=>toast(p.dataset.pr==='r'?'Drop off receipt opens in a new window.':'Invoice opens in a new window.'));
 sc.querySelectorAll('.trk2').forEach(t=>t.onclick=()=>toast(`${o.label.c} tracking page opens in a new tab.`));
 sc.querySelectorAll('[data-more]').forEach(a=>a.onclick=()=>{const c=a.previousElementSibling;const ex=c.style.whiteSpace==='normal';c.style.whiteSpace=ex?'nowrap':'normal';a.textContent=ex?'View more':'View Less'});
 on('#mm-add',()=>{const bx=sc.querySelector('#mm-box');bx.innerHTML=`<textarea class="linp" id="mm-t" maxlength="500" placeholder="Write a note about this order here"></textarea><div style="display:flex;gap:6px;justify-content:flex-end;margin:6px 0"><button class="lb sm" id="mm-c">Cancel</button><button class="lb sm pr" id="mm-s" disabled>Save Memo</button></div>`;
  sc.querySelector('#mm-add').style.display='none';const t=sc.querySelector('#mm-t');t.focus();t.oninput=()=>sc.querySelector('#mm-s').disabled=!t.value.trim();
  sc.querySelector('#mm-c').onclick=()=>openDetail(o.id);sc.querySelector('#mm-s').onclick=()=>{o.memo.unshift([t.value.trim(),'Jan 14, 2026 11:05 am']);openDetail(o.id)}})}
function openCDetail(id){const o=D[id];L.tab='dropped';const ks=kidsOf(o);L.detail=id;L.view='detail';
 const undo=o.st==='Shipped'?'':o.label?`<span class="ttip" data-tip="To undo consolidation, cancel the shipping label first."><button class="s-btn ghost xs dis" disabled>${IC('undo-2')}Undo Consolidation</button></span>`:`<button class="s-btn ghost xs" id="c-undo">${IC('undo-2')}Undo Consolidation</button>`;
 const left=`${payBanner(o)}<div class="card r8"><h4>Order Summary</h4><div class="kv"><div><div class="k">Consolidated Date</div><div class="v">2026-01-10</div></div><div><div class="k">Labeling Status</div><div class="stat-row">${pill(o)}</div></div></div><div class="hr"></div>
  <div class="inc"><div class="hd2"><span class="k">Included Purchase Orders</span>${undo}</div><div class="chips">${ks.map(k=>`<span class="s-badge" data-kid="${k.id}">PO#${k.po}${IC('square-arrow-out-up-right','s12')}</span>`).join('')}</div></div><div class="hr"></div>
  <div class="kv c3"><div><div class="k">Box Qty</div><div class="v">${o.box.length}</div></div><div><div class="k">Total Weight</div><div class="v">${wt(o)} lbs</div></div><div><div class="k">Item Qty</div><div class="v">${itemQty()}</div></div></div></div>${boxCard(o)}${shipInfo(o)}`;
 const right=`${partyCards(o,false)}`;
 const html=shell(crumbs(['Orders','data-tab="all"'],['Dropped Off','data-tab="dropped"'],['Consolidated Order Details']),
  `<div class="ttl"><span class="cbadge"><img src="assets/icons/package-2.svg" alt=""></span>${o.id}<span class="r">${PRINTS(true)}</span></div><div class="dgrid"><div class="dcol">${left}</div><div class="dcol">${right}</div></div>`,topBtns(o));
 const sc=$('#lpa-cdetail');sc.innerHTML=`<span class="crumb">LPA > Orders > Consolidated Order Details (Figma 3347:43645)</span><div class="stage">${html}</div>`;
 sc.querySelector('.body').classList.add('det');bind(sc);wireDetail(sc,o);sc.querySelectorAll('[data-kid]').forEach(k=>k.onclick=()=>{toast('Opens the single PO detail in a new window.');openDetail(k.dataset.kid)});
 const u=sc.querySelector('#c-undo');if(u)u.onclick=()=>undoCons(id);show('lpa-cdetail')}

/* ---------- detail modals ---------- */
function editBox(id){const o=D[id];const st={box:JSON.parse(JSON.stringify(o.box))};let ov;
 const render=soft=>{if(soft){ov.querySelector('#eb-ok').disabled=!boxOk(st.box);return}if(ov)ov.remove();
  ov=modal({title:'Edit Box Information',width:640,body:boxEd(st.box),foot:`<div class="l" style="gap:0"><button class="s-btn outline" id="eb-add">Add Box</button><button class="s-btn ghost" id="eb-rm">Remove All</button></div><button class="s-btn outline" data-x>Cancel</button><button class="s-btn" id="eb-ok">Save</button>`});
  wireBoxes(ov,st,render);ov.querySelector('#eb-add').onclick=()=>{st.box=readBoxes(ov);st.box.push(['','','','']);render()};ov.querySelector('#eb-rm').onclick=()=>{st.box=[['','','','']];render()};
  ov.querySelector('#eb-ok').onclick=()=>{st.box=readBoxes(ov);if(!boxOk(st.box))return;o.box=st.box;ov.remove();toast('Box information updated. The shipping fee is checked again (ShipEngine).');refresh()}};render()}
function labelModal(id){closeAll();const o=D[id];const b=BUY[o.buyer];const st={box:JSON.parse(JSON.stringify(o.box)),c:o.carrier||'UPS'};let ov;
 const render=soft=>{const tw=st.box.reduce((s,x)=>s+(+x[3]||0),0);if(soft){ov.querySelector('#lm-ok').disabled=!boxOk(st.box);ov.querySelector('#lm-tw').textContent=tw?tw+' lbs':'';return}
  if(ov)ov.remove();
  ov=modal({title:'Create Shipping Label',width:640,cls:'csl',body:`<div class="dm-body"><div class="dinfo"><div><span class="k">Shipping From</span><span class="v">${LP.name} Labeling Services<br>${LP.addr}<br>${LP.phone}</span></div><div><span class="k">Shipping To</span><span class="v">${esc(o.buyer)}<br>${b.addr}<br>${b.phone}</span></div></div>
   <div class="dinfo sel"><label><span>Carrier</span><select class="s-select val" id="lm-c"><option ${st.c==='UPS'?'selected':''}>UPS</option><option ${st.c==='FedEx'?'selected':''}>FedEx</option></select></label><label><span>Service Type</span><select class="s-select val"><option>Ground</option></select></label></div>
   <div class="bscroll">${boxEd(st.box,true,1)}</div><div class="twbar"><span>Total Weight</span><b id="lm-tw">${tw?tw+' lbs':''}</b></div></div>`,
   foot:`<div class="l" style="gap:0"><button class="s-btn outline" id="lm-add">Add Box</button><button class="s-btn ghost" id="lm-rm" ${st.box.length<=1?'disabled':''}>Remove All</button></div><button class="s-btn outline" data-x>Cancel</button><button class="s-btn" id="lm-ok" ${boxOk(st.box)?'':'disabled'}>Create Shipping Label</button>`});
  ov.querySelectorAll('[data-bi] input').forEach(i=>{if(i.value==='')i.classList.add('err')});
  wireBoxes(ov,st,render);ov.querySelector('#lm-c').onchange=e=>st.c=e.target.value;
  ov.querySelector('#lm-add').onclick=()=>{st.box=readBoxes(ov);st.box.push(['','','','']);render()};
  ov.querySelector('#lm-rm').onclick=()=>{st.box=readBoxes(ov).slice(0,1);render()};
  ov.querySelector('#lm-ok').onclick=()=>{st.box=readBoxes(ov);if(!boxOk(st.box))return;ov.remove();o.box=st.box;o.carrier=st.c;labelResult(o)}};
 render();return ov}
function labelResult(o){const k=L.outcome;
 if(k==='A'){o.label={c:o.carrier||'UPS',no:o.carrier==='FedEx'?'IZ1234567890999':'1Z999AA10123450001'};o.tr='Label Created';o.pay='';toast('✓ Shipping label created successfully!');setTimeout(()=>toast('Shipping label print view opens in a new window.'),400)}
 else if(k==='B')toast('Shipping label creation failed due to an unknown error.  Please try again later.','err');
 else if(k==='C'){o.pay='fail';toast('Shipping label cannot be printed due to payment failure.','warn')}
 else if(k==='D'){o.pay='pending';toast(o.kids?'Shipping label creation is delayed due to a timeout.':'Shipping label cannot be printed due to payment failure.','warn')}
 else if(k==='E')toast('Shipping label creation failed due to an unknown error.  Please try again.','err');
 refresh()}
function cancelLabel(id){const o=D[id];confirmBox('Cancel Shipping Label',`<div style="margin-top:-10px">Once canceled, the label becomes void, and the buyer is refunded.</div><div class="lbanner" style="margin-top:16px">${IC('triangle-alert')}<div style="color:var(--muted-fg)">Make sure to generate a new shipment label each time; never reuse previous labels.</div></div>`,
 [['Keep Shipping Label',''],['Cancel Shipping Label','ds',()=>{if(L.cancelFail){toast('Shipping label cancellation failed due to an unknown error.','err');return}o.label=null;o.tr='Dropped Off';toast('Shipping label canceled successfully.');refresh()}]])}
function undoDrop(id){const o=D[id];const ov=confirmBox('Undo Drop-off','Are you sure you want to undo the drop-off status? This action will revert the order status back to "New".',
 [['Cancel',''],['Undo','ds',()=>{if(L.undoFail){toast('Undo drop-off failed due to an unknown error.','err');return}Object.assign(o,{st:'New',tr:'',dd:''});toast('Drop-off has been undone successfully.');openDetail(id)}]]);ov.querySelector('.mdl').style.width='400px';ov.querySelector('.mh .x').remove()}
function undoCons(id){const o=D[id];confirmBox('Undo consolidation Order','This action will return all orders to individual POs. Do you want to continue?',
 [['Close',''],['Undo consolidation','pr',()=>{kidsOf(o).forEach(k=>k.partOf='');delete D[id];L.tab='dropped';openList()}]])}

/* ---------- account ---------- */
function myInfo(){closeAll();const F=(k,v)=>`<div class="mi-f"><span class="k">${k}</span><span class="v">${v}</span></div>`;
 const ov=modal({title:'My Information',cls:'myinfo',body:`${F('Company Name',LP.name)}<div class="mi-f"><span class="ulink" id="mi-cp" style="font-size:14px;line-height:20px;width:max-content">Change Password</span></div>${F('Email Address',LP.email)}${F('Contact Number','123-456-7890')}${F('Drop Off Address',LP.addr+', United States')}<div class="hr"></div><div class="mi-terms">Please review our <span class="ulink" style="font-size:14px">Terms of Use.</span></div>`});
 ov.querySelector('#mi-cp').onclick=()=>{ov.remove();changePw()}}
function pwChips(v){const r=[v.length>=8,/[^A-Za-z0-9]/.test(v),/\d/.test(v),/[a-z]/.test(v)&&/[A-Z]/.test(v)];return `<div class="pwck">${['8+ characters','Special characters','Numbers','Uppercase / Lowercase letters'].map((t,i)=>`<span class="${v&&r[i]?'ok':''}">${IC('check','s14')}${t}</span>`).join('')}</div>`}
const pwOk=v=>v.length>=8&&[/[A-Z]/,/[a-z]/,/\d/,/[^A-Za-z0-9]/].filter(r=>r.test(v)).length>=3&&!/bluestar/i.test(v);
function changePw(errs){closeAll();errs=errs||{};const f=(id,lab,e)=>`<div class="s-field"><span class="pl">${lab}</span><input type="password" class="s-input ${e?'err':''}" id="${id}" value="${e&&e!=='Please enter your current password.'&&e!=='Please enter a new password.'&&e!=='Please confirm your new password.'?'xxxxxxxx':''}">${e?`<span class="s-err">${e}</span>`:''}</div>`;
 const ov=modal({title:'Change Password',cls:'cpw',body:f('cp-c','Current Password',errs.c)+f('cp-n','New Password',errs.n)+f('cp-f','Confirm Password',errs.f)+`<div id="cp-ck">${pwChips('')}</div>`,foot:`<button class="s-btn outline" data-x>Cancel</button><button class="s-btn" id="cp-ok" ${Object.keys(errs).length?'disabled':''}>Save changes</button>`});
 const n=ov.querySelector('#cp-n');n.oninput=()=>{ov.querySelector('#cp-ck').innerHTML=pwChips(n.value)};
 ov.querySelector('#cp-ok').onclick=()=>{ov.remove();toast('Your password has been updated successfully.')}}

/* ---------- auth screens ---------- */
function auth(v,o){o=o||{};const sc=$('#lpa-auth');let h='',hdr='',cls='card';
 const inp=(lab,ph,err,type,right,val,dis)=>`<div class="s-field"><div class="lrow"><span class="s-label">${lab}</span>${right||''}</div><input class="s-input ${err?'err':''}" type="${type||'text'}" placeholder="${ph||''}" value="${val||''}" ${dis?'disabled':''}>${err&&err!==true?`<span class="s-err">${err}</span>`:''}</div>`;
 const AL=t=>`<div class="lbanner red">${IC('circle-alert')}<div>${t}</div></div>`;
 const head=(t,d)=>`<div class="ah"><h2>${t}</h2>${d?`<p>${d}</p>`:''}</div>`;
 if(v==='login'){hdr='Login';h=`${head('Login','Enter your user ID below to login to your account')}<div class="af">${o.e==='sys'?AL('Unable to connect to the server. Please try again later.'):''}${o.e==='auth'?AL('Please enter a valid user ID or password'):''}${o.e==='inactive'?AL('(Account status error message — no copy in Figma, inactive account)'):''}
  ${inp('User ID','',o.e==='auth'||o.e==='miss','text','<a data-v="fid">Forgot your ID?</a>',o.e==='auth'?'bluestar':'')}
  ${inp('Password','',o.e==='auth'||o.e==='miss'?(o.e==='miss'?'(Required field error — copy not decided)':true):'','password','<a data-v="fpw">Forgot your password?</a>',o.e==='auth'?'********':'')}
  <button class="s-btn" id="a-login" ${o.e?'disabled':''}>Login</button><div class="foot">Don’t have an account? Contact <span class="u">labelit@fashiongo.example.com</span></div></div>`}
 if(v==='fpw')h=`${head('Forgot Password?','Enter the userID and email address associate with your account and we will send you a link to reset your password.')}<div class="af">${o.e?AL(o.e==='miss'?'(Required field error — copy not decided)':'Please enter a valid user ID or Email'):''}
  ${inp('User ID','',!!o.e,'text','<a data-v="fid">Forgot your ID?</a>',o.e==='bad'?'wrong':'')}${inp('Email','',!!o.e,'text','',o.e==='bad'?'wrong@email.com':'')}<div class="b2"><button class="s-btn outline" data-v="login">Back to Login</button><button class="s-btn" id="a-reset" ${o.e?'disabled':''}>Reset Password</button></div></div>`;
 if(v==='rpw'){cls='card w425';h=`${head('Reset Password')}<div class="af">${inp('New Password','',o.e?(o.e==='rule'?'Password does not meet the required conditions.':'Please enter a new password.'):'','password','',o.e==='rule'?'sample':'')}
  ${inp('Confirm Password','',o.e==='match'?'New password and confirmation do not match.':o.e==='empty'?'Please confirm your new password.':'','password','')}${pwChips(o.e==='rule'?'sample':'')}
  <div class="b2"><button class="s-btn outline" data-v="login">Cancel</button><button class="s-btn" id="a-save" ${o.e?'disabled':''}>Save changes</button></div></div>`}
 if(v==='fid')h=`${head('Forgot ID?','Enter the email address associated with your account, and we will send you your user ID.')}<div class="af">${inp('Email','',o.e?(o.e==='miss'?'Required':'Please enter a valid email address'):'','text','',o.e==='bad'?'wrong@':'')}
  <div class="b2"><button class="s-btn outline" data-v="login">Back to Login</button><button class="s-btn" id="a-sid" ${o.e?'disabled':''}>Send ID</button></div></div>`;
 if(v==='upw'){cls='card w425';h=`${head('Update Password','Set a new password for '+LP.email)}<div class="af">${inp('New Password','','','password')}<span class="s-desc" style="margin-top:-8px">Must be at least 8 characters long.</span>${inp('Confirm Password','','','password')}<button class="s-btn" data-v="profile">Update Password</button></div>`}
 if(v==='profile'){hdr='Complete Profile';cls='plain';h=`<div class="ah big"><h2>Complete Profile</h2></div><div class="af">${inp('Company Name','','','text','',LP.name,1)}${inp('User ID','','','text','','bluestar',1)}
  ${inp('Email Address','','','text','',LP.email)}<div class="s-field"><span class="s-label">Phone Number</span><div style="display:flex;gap:10px"><select class="s-select val" style="width:84px" disabled><option>+ 1</option></select><input class="s-input ${o.e?'err':''}" placeholder="Enter your phone number" value="${o.e?'21355':''}"></div>${o.e?'<span class="s-err">(Error copy not decided — required · numbers only · 10 digits)</span>':''}</div>
  <div class="s-field"><span class="s-label">Drop Off Address</span><input class="s-input" placeholder="Address 1"><input class="s-input" placeholder="Address 2 (Optional)" style="margin-top:4px"><input class="s-input" placeholder="City" style="margin-top:4px"><div style="display:flex;gap:16px;margin-top:4px"><select class="s-select"><option>State</option><option>CA</option><option>TX</option></select><input class="s-input" placeholder="Zip Code"></div><select class="s-select val" style="margin-top:4px" disabled><option>United States</option></select></div>
  <button class="s-btn" id="a-prof" style="margin-top:16px">Complete Profile</button><div class="foot">By clicking continue, you agree to<br>our <span class="u">Terms of Service</span> and <span class="u">Privacy Policy</span>.</div></div>`}
 sc.innerHTML=`<span class="crumb">LPA > Account (Figma [Share][LPA]2.0 · Sign up / Login 1264:68770)</span><div class="stage"><div class="auth">${hdr?`<div class="ahd">${hdr}</div>`:''}<div class="abody"><div class="${cls}">${h}</div></div></div></div>`;
 sc.querySelectorAll('[data-v]').forEach(a=>a.onclick=()=>auth(a.dataset.v));
 const on=(s,f)=>{const e=sc.querySelector(s);if(e)e.onclick=f};
 on('#a-login',()=>{L.tab='all';openList()});on('#a-reset',()=>toast('A link to reset your password has been sent. Please check your email.'));
 on('#a-sid',()=>toast('A link containing your user ID has been sent. Please check your email.'));on('#a-save',()=>{toast('Your password has been updated successfully.');auth('login')});
 on('#a-prof',()=>{L.tab='all';openList();toast('Your profile has been successfully updated.')});show('lpa-auth')}

/* ---------- scenarios ---------- */
const lst=(tab,f)=>()=>{seed();L.tab=tab;f&&f();openList()};
const det=(id,f)=>()=>{seed();f&&f(D[id]);openDetail(id)};
window.LPA_S=[
 {g:'Label It · LPA (Labeling Partner Admin)'},
 {id:'lpa-auth',t:'Account',sub:'Login · Password · Profile',sc:[
  {g:'Login'},{t:'Login',f:()=>auth('login')},{t:'After Log Out → Login',f:()=>auth('login')},{t:'Authentication failed (wrong ID or password)',f:()=>auth('login',{e:'auth'})},{t:'Required value missing',f:()=>auth('login',{e:'miss'})},{t:'System error',f:()=>auth('login',{e:'sys'})},{t:'Inactive account (inputs enabled)',f:()=>auth('login',{e:'inactive'})},
  {g:'First login (account created by the dev team)'},{t:'Update Password (change temporary password)',f:()=>auth('upw')},{t:'Complete Profile',f:()=>auth('profile')},{t:'Complete Profile · phone number error',f:()=>auth('profile',{e:1})},
  {g:'Forgot Password (12/8)'},{t:'Forgot Password',f:()=>auth('fpw')},{t:'Required value missing',f:()=>auth('fpw',{e:'miss'})},{t:'Wrong ID or email',f:()=>auth('fpw',{e:'bad'})},{t:'Email sent toast',f:()=>{auth('fpw');toast('A link to reset your password has been sent. Please check your email.')}},{t:'Email failed toast',f:()=>{auth('fpw');toast('Something is wrong. Please contact FASHIONGO for more information.','err')}},
  {t:'Reset Password (email link)',f:()=>auth('rpw')},{t:'Reset · rules not met',f:()=>auth('rpw',{e:'rule'})},{t:'Reset · passwords don’t match',f:()=>auth('rpw',{e:'match'})},{t:'Reset · save success toast',f:()=>{auth('login');toast('Your password has been updated successfully.')}},{t:'Reset · save failure toast',f:()=>{auth('rpw');toast("We couldn’t update your password. Please try again.",'err')}},
  {t:'Link verification failed modal',f:()=>{auth('rpw');confirmBox('Validation Failed','Something went wrong. please contact FASHIONGO for more information.',[['OK','pr',()=>auth('fpw')]])}},
  {g:'Forgot ID (12/8)'},{t:'Forgot ID',f:()=>auth('fid')},{t:'Email format error',f:()=>auth('fid',{e:'bad'})},{t:'ID sent toast',f:()=>{auth('fid');toast('A link containing your user ID has been sent. Please check your email.')}},{t:'ID send failure toast (copy not decided)',f:()=>{auth('fid');toast('(Send failure toast — copy not decided)','err')}}]},
 {id:'lpa-list',t:'Order List',sub:'All · New · Dropped Off · Shipped · Canceled',sc:[
  {g:'List'},{t:'All Orders',f:lst('all')},{t:'New Orders',f:lst('new')},{t:'Dropped Off Orders',f:lst('dropped')},{t:'Shipped Orders',f:lst('shipped')},{t:'Canceled Orders',f:lst('canceled')},
  {t:'Filter applied (Reset button shown)',f:lst('all',()=>{L.filtered=true})},{t:'Empty list',f:lst('all',()=>{L.empty=true})},{t:'Multiple pages (total 48)',f:lst('all',()=>{L.count=48})},
  {t:'Resolved Payment banner (payment issue resolved)',f:lst('all',()=>{D.LI008.pay='resolved';L.banners=[{id:'LI008',d:'Jan 14, 2026'},{id:'LI009',d:'Jan 13, 2026'}]})},
  {t:'Payment Issue icon (2/11)',f:lst('all',()=>{D.LI008.pay='fail'})},
  {t:'Open action menu (New)',f:()=>{seed();L.tab='all';openList();setTimeout(()=>{const b=document.querySelector('[data-row="LI012"] [data-dots]');b&&b.click()},50)}},
  {g:'Drop-off'},{t:'Scan for drop off modal',f:lst('all',()=>setTimeout(()=>scan('drop'),30))},
  {t:'Scan · Order not found',f:()=>{seed();L.tab='all';openList();const ov=scan('drop','SMP0000');ov.querySelector('#sc-go').click()}},
  {t:'Scan · already Dropped Off',f:()=>{seed();L.tab='all';openList();scan('drop','SMP2601A1009').querySelector('#sc-go').click()}},
  {t:'Scan · Shipped',f:()=>{seed();L.tab='all';openList();scan('drop','SMP2601A1003').querySelector('#sc-go').click()}},
  {t:'Scan · Canceled',f:()=>{seed();L.tab='all';openList();scan('drop','SMP2601A1001').querySelector('#sc-go').click()}},
  {t:'Scan successful → Drop-Off Confirmation',f:()=>{seed();L.tab='all';openList();scan('drop','SMP2601A1012').querySelector('#sc-go').click()}},
  {t:'Box info missing (button disabled)',f:()=>{seed();D.LI012.box=[[12,10,8,6],['','','','']];L.tab='new';openList();dropModal(['LI012'])}},
  {t:'Drop-off failed toast',f:()=>{seed();L.dropFail=true;L.tab='new';openList();dropModal(['LI012'])}},
  {t:'Select multiple New → tabbed modal (max 15)',f:()=>{seed();L.dropFail=false;L.tab='new';L.sel=new Set(['LI012','LI011']);openList();dropModal(['LI012','LI011'])}},
  {t:'Toast when 16 or more are selected',f:()=>{seed();L.tab='new';openList();toast('Up to 15 orders can be dropped off at once.','warn',4000)}},
  {t:'Print Receipts modal (ends drop-off session, scan and manual)',f:()=>{seed();L.tab='dropped';openList();printReceipts(3)}},
  {g:'Label scan'},{t:'Scan for shipping label modal',f:lst('all',()=>setTimeout(()=>scan('label'),30))},
  {t:'Scan · New order (before drop-off)',f:()=>{seed();L.tab='all';openList();scan('label','SMP2601A1012').querySelector('#sc-go').click()}},
  {t:'Scan · Canceled order',f:()=>{seed();L.tab='all';openList();scan('label','SMP2601A1001').querySelector('#sc-go').click()}},{t:'Scan · label already exists',f:()=>{seed();L.tab='all';openList();scan('label','SMP2601A1007').querySelector('#sc-go').click()}},
  {t:'Scan · consolidated PO → create consolidated label',f:()=>{seed();L.tab='all';openList();scan('label','SMP2601A1004').querySelector('#sc-go').click()}},
  {g:'Consolidated shipping (Dropped Off)'},{t:'Consolidate Orders modal',f:()=>{seed();L.tab='dropped';L.sel=new Set(['LI010','LI009']);openList();consModal(['LI010','LI009'])}},
  {t:'Buyer or address mismatch (majority highlighted)',f:()=>{seed();L.tab='dropped';L.sel=new Set(['LI010','LI009','LI008']);openList();consModal(['LI010','LI009','LI008'])}},
  {t:'More than 10',f:()=>{seed();for(let i=0;i<9;i++){const id='LX'+i;D[id]=mk({id,po:'SMP2601B20'+i,od:'01/0'+(i%9+1)+'/26',st:'Dropped Off',tr:'Dropped Off',dd:'01/12/26'})}L.tab='dropped';openList();consModal(['LI010','LI009',...Array.from({length:9},(_,i)=>'LX'+i)])}},
  {t:'Includes a PO with a label',f:()=>{seed();D.LI007.buyer='Sample Boutique';L.tab='dropped';openList();consModal(['LI010','LI009','LI007'])}},
  {t:'Consolidation failed toast',f:()=>{seed();L.consFail=true;L.tab='dropped';openList();const ov=consModal(['LI010','LI009']);ov.querySelector('#cm-ok').click();L.consFail=false}},
  {g:'Account menu'},{t:'My Information modal',f:lst('all',()=>setTimeout(myInfo,30))},{t:'Change Password modal',f:lst('all',()=>setTimeout(()=>changePw(),30))},
  {t:'Change Password · error',f:lst('all',()=>setTimeout(()=>changePw({c:'The current password you entered is incorrect.',n:'Password does not meet the required conditions',f:'New password and confirmation do not match.'}),30))},
  {t:'Loading screen',f:()=>{seed();L.tab='all';openList();const b=document.querySelector('#lpa-list .ltw');b.innerHTML='<div class="empty">⟳ Loading...</div>'}}]},
 {id:'lpa-detail',t:'Order Details',sub:'Single PO',sc:[
  {g:'By status'},{t:'New',f:det('LI012')},{t:'Dropped Off (before label creation)',f:det('LI010')},{t:'Edit Box Information',f:()=>{det('LI010')();editBox('LI010')}},
  {t:'Undo Drop-off modal (12/23)',f:()=>{det('LI010')();undoDrop('LI010')}},{t:'Undo Drop-off failed toast',f:()=>{seed();L.undoFail=true;openDetail('LI010');undoDrop('LI010');document.querySelector('.ov [data-b="1"]').click();L.undoFail=false}},
  {t:'Label Created',f:det('LI007')},{t:'Shipped',f:det('LI003')},{t:'Canceled',f:det('LI001')},{t:'PO in a consolidated shipment',f:det('LI006')},
  {g:'Label creation (result cases)'},
  {t:'Create Shipping Label modal',f:()=>{seed();L.outcome='A';openDetail('LI010');labelModal('LI010')}},
  {t:'A · created + payment succeeded',f:()=>{seed();L.outcome='A';openDetail('LI010');labelModal('LI010').querySelector('#lm-ok').click()}},
  {t:'B · ShipEngine error',f:()=>{seed();L.outcome='B';openDetail('LI010');labelModal('LI010').querySelector('#lm-ok').click()}},
  {t:'C · buyer card payment failed',f:()=>{seed();L.outcome='C';openDetail('LI010');labelModal('LI010').querySelector('#lm-ok').click()}},
  {t:'C resolved · blue banner (create again)',f:det('LI010',o=>{o.pay='resolved'})},
  {t:'D · payment Pending (timeout)',f:()=>{seed();L.outcome='D';openDetail('LI010');labelModal('LI010').querySelector('#lm-ok').click()}},
  {t:'E · Stripe failed (label void)',f:()=>{seed();L.outcome='E';openDetail('LI010');labelModal('LI010').querySelector('#lm-ok').click()}},
  {t:'Box info missing (errors highlighted)',f:()=>{seed();openDetail('LI010');D.LI010.box=[[6,6,6,1],['','','','']];labelModal('LI010')}},
  {g:'After label creation'},{t:'Cancel Shipping Label modal',f:()=>{det('LI007')();cancelLabel('LI007')}},
  {t:'Label cancel failed toast',f:()=>{seed();L.cancelFail=true;openDetail('LI007');cancelLabel('LI007');document.querySelector('.ov [data-b="1"]').click();L.cancelFail=false}},
  {g:'In-House Memo'},{t:'Writing a note',f:()=>{det('LI010')();document.querySelector('#mm-add').click()}}]},
 {id:'lpa-cdetail',t:'Consolidated Order Details',sub:'CT · consolidated shipping',sc:[
  {t:'Dropped Off (before label creation)',f:det('CT005')},{t:'Undo consolidation modal',f:()=>{det('CT005')();undoCons('CT005')}},
  {t:'Create Shipping Label',f:()=>{seed();L.outcome='A';openDetail('CT005');labelModal('CT005')}},
  {t:'Label Created (Undo disabled + tooltip)',f:det('CT005',o=>{o.label={c:'UPS',no:'1Z999AA10123459999'};o.tr='Label Created'})},
  {t:'Timeout banner',f:det('CT005',o=>{o.pay='pending'})},
  {t:'Shipped',f:det('CT005',o=>{o.label={c:'UPS',no:'1Z999AA10123459999'};o.tr='In Transit';o.st='Shipped';o.sd='01/15/26'})}]}
];
seed();
})();
