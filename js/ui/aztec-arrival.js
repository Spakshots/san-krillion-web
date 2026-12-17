/* Synchronized arrival animation. The server owns boarding and the first fuse. */
(() => {
 'use strict';
 const cutoff=4200;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let layer=null,active=null,version=0;
 const train=`<svg viewBox="-70 -57 142 65" role="presentation" shape-rendering="crispEdges">
 <path fill="#231427" d="M-66-6H65v6H-66zm19 5h18v3h-18zm76 0h18v3H29z"/>
 <path fill="#40243c" d="M-45 0h13v4h-13zm76 0h13v4H31z"/>
 <path fill="#35172c" d="M-68-7v-21l6-8 11-6h104l8 5 7 8v22z"/>
 <path fill="#bd273b" d="M-65-9v-18l6-7 11-5H51l7 4 7 7v19z"/>
 <path fill="#e87462" d="M-62-34H63v2H-62z"/><path fill="#d94951" d="M-60-31H60v15H-60z"/>
 <path fill="#8d2237" d="M-61-14H61v5H-61z"/><path fill="#f39770" d="M-65-17H66v2H-65z"/>
 <path fill="#5e2840" d="M-60-9H61v2H-60z"/><path fill="#ec8b68" d="M-50-41H51v2H-50z"/>
 <path fill="#971e39" d="M-13-38h26v26h-26z"/><path fill="#302133" d="M-11-35h22v25h-22z"/>
 <path fill="#e25a55" d="M-11-35h22v21h-22z"/><path fill="#88213c" d="M-1-35h2v23h-2z"/>
 ${[-55,-41,-27,-9,2,16,30,44].map(u=>`<path fill="#452942" d="M${u} -31h11v11h-11z"/><path fill="#fbcb83" d="M${u+1} -30h9v9h-9z"/><path fill="#ffe2ac" d="M${u+1} -29h8v1h-8z"/>`).join('')}
 <path fill="#734857" d="M-64-29h4v12h-4z"/><path fill="#b37a79" d="M60-29h4v11h-4z"/><path fill="#fff1bd" d="M63-14h3v3h-3z"/>
 <path fill="#f17d81" d="M-67-13h3v3h-3z"/><path fill="#d49689" d="M-57-7h8v2h-8zm108 0h8v2h-8z"/>
 <path fill="#ffd39c" d="M-34-39h14v2h-14z"/><path fill="#f2b482" d="M26-39h14v2H26z"/>
 <path fill="#533447" d="M-9-42l9-11h6L0-43z"/><path fill="#8c697b" d="M-2-55h15v2H-2z"/>
 </svg>`;
 function clear(){
  version++;
  layer?.remove();layer=null;active=null;
 }
 function update(room){
  const remaining=Number(room?.boardingMs)||0;
  if(media.matches||remaining<=0||room?.phase!=='playing'){if(layer)clear();return}
  const signature=String(room.code||'')+':'+String(room.match??'');
  if(signature===active)return;
  clear();
  if(remaining<130)return;
  active=signature;
  const sequence=version;
  layer=document.createElement('div');
  layer.className='az-arrival';layer.setAttribute('aria-hidden','true');
  layer.style.setProperty('--az-arrival-elapsed',Math.round(Math.max(0,cutoff-remaining))+'ms');
  layer.innerHTML=`<div class="az-arrival-campus"></div><div class="az-arrival-jungle"></div>
   <div class="az-arrival-vignette"></div><div class="az-arrival-bed"></div>
   <div class="az-arrival-train">${train}</div><div class="az-arrival-foreground"></div>
   <p class="az-arrival-stamp az-arrival-stamp-campus">HEPNER HALL</p>
   <p class="az-arrival-stamp az-arrival-stamp-jungle">INTO THE JUNGLE</p>`;
  document.body.append(layer);
  layer.addEventListener('animationend',e=>{if(e.target===layer&&e.animationName==='az-arrival-screen'&&sequence===version){layer.remove();layer=null}},{passive:true});
 }
 media.addEventListener?.('change',()=>{if(media.matches)clear()});
 globalThis.SanAztecArrival=Object.freeze({update});
})();
