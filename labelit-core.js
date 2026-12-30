/* Label It mockup — shared helpers + Mockup ▾ panel.
   Each page defines window.LI_S (screens & scenarios) before loading this file's init via LI.init(). */
(function(){
const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
let tw;
function toast(t,kind,ms){if(!tw){tw=document.createElement('div');tw.id='li-toast';document.body.appendChild(tw)}
 const e=document.createElement('div');e.className='t '+(kind||'');e.innerHTML=t;tw.appendChild(e);setTimeout(()=>e.remove(),ms||3000)}
function modal(o){ // o:{title,body,foot,cls,onClose,width}
 const ov=document.createElement('div');ov.className='ov';
 ov.innerHTML=`<div class="mdl ${o.cls||''}" style="${o.width?'width:'+o.width+'px':''}">${o.title!=null?`<div class="mh">${o.title}<button class="x" data-x>✕</button></div>`:''}${o.tabs||''}<div class="mb">${o.body||''}</div>${o.foot?`<div class="mf">${o.foot}</div>`:''}</div>`;
 document.body.appendChild(ov);
 const close=()=>{ov.remove();o.onClose&&o.onClose()};ov._close=close;
 ov.addEventListener('click',e=>{if(e.target.closest('[data-x]'))close()});
 return ov}
function closeAll(){$$('.ov').forEach(o=>o.remove());$$('.am .menu.on').forEach(m=>m.classList.remove('on'))}
function confirmBox(title,msg,btns){ // btns: [[label,cls,fn]]
 const ov=modal({title,body:msg,cls:'cf',foot:btns.map((b,i)=>`<button class="lb ${b[1]||''}" data-b="${i}">${b[0]}</button>`).join('')});
 ov.querySelectorAll('[data-b]').forEach(el=>el.onclick=()=>{const b=btns[+el.dataset.b];ov.remove();b[2]&&b[2]()});return ov}

const cur={};let S=[];
function show(id){$$('.screen').forEach(s=>s.classList.toggle('on',s.id===id));draw()}
function onScreen(){const s=$('.screen.on');return s&&s.id}
function run(id,j){const x=S.find(s=>s.id===id);if(!x)return;const c=x.sc[j];if(!c||c.g)return;cur[id]=j;closeAll();show(id);try{c.f()}catch(e){console.error(e)}draw();window.scrollTo(0,0)}
function first(x){return x.sc.findIndex(c=>!c.g)}
let P;
function draw(){if(!P)return;const sid=onScreen();let h='<div class="cap">SCREENS</div>';
 S.forEach((x,i)=>{if(x.g){h+=`<div class="grp">${x.g}</div>`;return}
  h+=`<div class="it${x.id===sid?' on':''}" data-i="${i}">${x.t}${x.sub?`<small>${x.sub}</small>`:''}</div>`;
  if(x.id===sid&&x.sc){h+='<div class="sc"><div class="cap">SCENARIO</div>';x.sc.forEach((c,j)=>{if(c.g){h+=`<div class="sg">${c.g}</div>`;return}
   h+=`<label><input type="radio" name="mk-sc" data-id="${x.id}" data-j="${j}" ${cur[x.id]===j?'checked':''}> ${c.t}</label>`});h+='</div>'}});
 h+='<div class="ft">Pick a scenario to change the screen state (lists, modals, errors and so on). Most buttons on the screen also work. All sample data is made up.</div>';
 P.innerHTML=h}
function init(screens){S=screens;
 const b=document.createElement('button');b.id='mk-btn';b.textContent='Mockup';document.body.appendChild(b);
 P=document.createElement('div');P.id='mk';document.body.appendChild(P);b.onclick=()=>P.classList.toggle('on');
 P.addEventListener('click',e=>{const it=e.target.closest('.it');if(!it)return;const x=S[+it.dataset.i];
  if(!document.getElementById(x.id)){location.href=(window.LI_PAGEOF||{})[x.id]+'#'+x.id;return}
  run(x.id,cur[x.id]!=null?cur[x.id]:first(x))});
 P.addEventListener('change',e=>{const r=e.target;if(r.name!=='mk-sc')return;run(r.dataset.id,+r.dataset.j)});
 document.addEventListener('click',e=>{if(!e.target.closest('.am'))$$('.am .menu.on').forEach(m=>m.classList.remove('on'))});
 const h=location.hash.slice(1);const x=S.find(s=>s.id===h&&document.getElementById(s.id))||S.find(s=>s.id&&document.getElementById(s.id));
 run(x.id,first(x));P.classList.add('on')}
window.LI={$,$$,esc,toast,modal,closeAll,confirmBox,show,init,run,redraw:draw};
})();
