
window.__real=Object.assign(window.__real||{},{openDetail:k=>{show('va-swfg');setTimeout(()=>rv(k),0)}});
function rl(k){const sc=document.getElementById('va-list');const nf=sc.querySelector('.realf'),of=sc.querySelector('.oldf');
 sc.querySelectorAll('[data-rl]').forEach(b=>b.classList.toggle('on',b.dataset.rl===k));
 if(k==='old'){nf.style.display='none';of.style.display=''}else{of.style.display='none';nf.style.display='';const f=document.getElementById('real-list-if');
  if(!f.srcdoc){f.onload=()=>{const d=f.contentDocument;const _st=d.createElement('style');_st.textContent='.fg-content{min-height:0!important}';(d.head||d.documentElement).appendChild(_st);const H=()=>{f.style.height='200px';f.style.height=d.documentElement.scrollHeight+'px'};H();setTimeout(H,400);setTimeout(H,1500)};f.srcdoc=(window.REAL_HTML||{}).list||''}}
 typeof fit==='function'&&fit()}
document.querySelectorAll('[data-rl]').forEach(b=>b.onclick=()=>rl(b.dataset.rl));rl('real');
