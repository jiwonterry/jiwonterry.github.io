const __N=new Proxy(function(){},{get:(t,k)=>k===Symbol.toPrimitive?()=>'':k==='length'?0:k==='then'?undefined:__N,set:()=>true,apply:()=>__N});
(function(){const g=document.getElementById.bind(document);document.getElementById=id=>g(id)||(window.__PAGE_IDS&&window.__PAGE_IDS.missing(id)?__N:null)})();
