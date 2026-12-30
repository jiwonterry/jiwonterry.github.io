
window.__real={toast:(t)=>typeof toast==='function'&&toast(t),go:(k)=>setTimeout(()=>rv(k),0)};
function rv(k){const sc=document.getElementById('va-swfg');const nf=sc.querySelector('.realf'),of=sc.querySelector('.oldf');
 sc.querySelectorAll('[data-rv]').forEach(b=>b.classList.toggle('on',b.dataset.rv===k));
 if(k==='old'){nf.style.display='none';of.style.display='';typeof fit==='function'&&fit();return}
 of.style.display='none';nf.style.display='';const f=document.getElementById('real-if');
 f.onload=()=>{const d=f.contentDocument;const _st=d.createElement('style');_st.textContent='.fg-content{min-height:0!important}';(d.head||d.documentElement).appendChild(_st);const H=()=>{f.style.height='200px';f.style.height=Math.max(d.documentElement.scrollHeight,d.body.scrollHeight)+'px'};H();setTimeout(H,400);setTimeout(H,1500)};
 f.srcdoc=(window.REAL_HTML||{})[k]||'';typeof fit==='function'&&fit()}
document.querySelectorAll('[data-rv]').forEach(b=>b.onclick=()=>rv(b.dataset.rv));rv('swfg_label');
