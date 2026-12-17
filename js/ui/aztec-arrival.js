/* Synchronized arrival animation. The server owns boarding and the first fuse. */
(() => {
 'use strict';
 const cutoff=4200;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let layer=null,active=null,raf=0;
 const art={Day:{plate:'world-day-clean.webp',join:'route-join-day.webp',route:'route-day.svg',sky:['#128ee0','#6fcfe2'],land:'#7e665e'},Sunset:{plate:'world-night-clean.webp',join:'route-join-sunset.webp',route:'route-sunset.svg',sky:['#693a7a','#f59a91'],land:'#65434b'},Night:{plate:'world-night-composed.webp',route:'route-night.svg',sky:['#0a1229','#24346a'],land:'#41293a'}};
 const cache=new Map();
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
 const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n));
 const lerp=(a,b,t)=>a+(b-a)*t;
 const smooth=t=>{t=clamp(t);return t*t*(3-2*t)};
 function phaseAt(now=new Date()){
  const sun=globalThis.Mesa?.sunAngle(now);
  return Number.isFinite(sun)?(sun>=-6&&sun<=6?'Sunset':sun>6?'Day':'Night'):'Night';
 }
 function pic(path){
  if(!cache.has(path)){const image=new Image();image.decoding='async';image.src=path;cache.set(path,image)}
  return cache.get(path);
 }
 function ready(img){return img?.complete&&img.naturalWidth>0}
 function preload(phase){
  const p=art[phase];
  return {p,plate:pic('./assets/art/'+p.plate),join:p.join?pic('./assets/art/'+p.join):null,route:pic('./assets/aztec/'+p.route),court:pic('./assets/aztec/courtyard.svg?v=quiet-1'),front:pic('./assets/aztec/jungle-foreground.svg')};
 }
 if(!media.matches)preload(phaseAt());
 function clear(reset=true){
  cancelAnimationFrame(raf);raf=0;
  layer?.remove();layer=null;
  if(reset)active=null;
 }
 function cover(ctx,img,x,y,w,h){
  if(!ready(img))return;
  const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight),aw=img.naturalWidth*scale,ah=img.naturalHeight*scale;
  ctx.save();ctx.beginPath();ctx.rect(x,y,w,h);ctx.clip();
  ctx.drawImage(img,x+(w-aw)/2,y+(h-ah)/2,aw,ah);ctx.restore();
 }
 function run(canvas,train,gate,scenes,phase,started,initialElapsed){
  const ctx=canvas.getContext('2d',{alpha:false});
  function frame(now){
   if(!layer)return;
   const elapsed=initialElapsed+now-started,p=clamp(elapsed/cutoff);
   if(p>=1){clear(false);return}
   const cw=Math.max(1,innerWidth),ch=Math.max(1,innerHeight);
   const compact=matchMedia('(pointer:coarse) and (max-width:950px)').matches;
   const portrait=compact&&cw<=560&&ch>cw;
   const px=cw<690?1.50:2.16;
   const w=Math.max(195,Math.round(cw/px)),h=Math.max(220,Math.round(ch/px));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.imageSmoothingEnabled=false;
   const rail=h*(portrait?.808:.78);
   // The start uses the same home viewport projection and source coordinates as Daily.
   const mobileH=h*.77, sunset=phase==='Sunset';
   const destH=compact?(sunset?Math.max(mobileH,rail/.872)*(portrait?.76:1):mobileH):Math.max(rail/.872,w*450/1080);
   const top=rail-.872*destH, mobileView=Math.min(920,w/Math.max(w/920,h*.56/450));
   const view=compact?mobileView*mobileH/destH:w*450/destH,scale=w/view;
   const start=clamp(540-view/2,0,3392-view)*scale;
   const bridgeX=3392*scale,bridgeWidth=Math.max(w*1.12,h*1.62);
   const courtX=bridgeX+bridgeWidth-2;
   const arena=document.querySelector('.az-courtyard')?.getBoundingClientRect();
   const courtW=Math.max(w*.65,(arena?.width||cw)*w/cw);
   const courtLeft=Math.max(0,(arena?.left||0)*w/cw);
   const end=courtX-courtLeft;
   // Roll away gently, get through the city sooner, then ease in under the canopy.
   const k=smooth(1-Math.pow(1-p,1.65));
   const cam=lerp(start,end,k);
   const tile=bridgeX-cam;
   const court=courtX-cam;
   const sky=ctx.createLinearGradient(0,0,0,h*.58);
   sky.addColorStop(0,scenes.p.sky[0]);sky.addColorStop(1,scenes.p.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   if(ready(scenes.plate)){ctx.drawImage(scenes.plate,-cam,top,bridgeX,destH);if(ready(scenes.join))ctx.drawImage(scenes.join,1216*scale-cam,top,464*scale,destH)}
   // Every plate is placed in the same world, with its road edge exactly on the rail.
   if(ready(scenes.route)){
    const seam=Math.round(tile),overlap=Math.round(clamp(w*.075,28,64));
    const drawRoute=()=>ctx.drawImage(scenes.route,seam-overlap,rail-h*.78,bridgeWidth+overlap+3,h);
    // Feather only the *moving junction*: both pixel plates stay visible in one shot.
    // The clipped columns remain crisp, and prevent a full-screen dissolve.
    if(seam>0&&seam-overlap<w){
     for(let i=0;i<8;i++){
      const l=seam-overlap+Math.floor(i*overlap/8),r=seam-overlap+Math.floor((i+1)*overlap/8);
      ctx.save();ctx.beginPath();ctx.rect(l,0,r-l,h);ctx.clip();ctx.globalAlpha=smooth((i+1)/8);drawRoute();ctx.restore();
     }
    }
    if(seam<w){ctx.save();ctx.beginPath();ctx.rect(Math.max(0,seam),0,w-Math.max(0,seam),h);ctx.clip();drawRoute();ctx.restore()}
   }else if(tile<w){ctx.fillStyle='#28372f';ctx.fillRect(tile,0,bridgeWidth+2,h)}
   if(court<w)cover(ctx,scenes.court,court,0,Math.max(courtW,w-court+2),h);
   // Streetcar rails stay level through all images while the ties move under the coach.
   ctx.fillStyle=scenes.p.land;ctx.fillRect(0,rail+10,w,h-rail-10);
   ctx.fillStyle=phase==='Day'?'#a98876':'#806267';ctx.fillRect(0,rail,w,12);
   for(let x=-(cam%13);x<w;x+=13){ctx.fillStyle='#563648';ctx.fillRect(x,rail+1,6,10);ctx.fillStyle='#c39073';ctx.fillRect(x,rail+3,5,1)}
   ctx.fillStyle=phase==='Day'?'#ecb78c':'#dcb3a0';ctx.fillRect(0,rail+2,w,2);
   ctx.fillStyle='#644a62';ctx.fillRect(0,rail+8,w,2);
   if(ready(scenes.front)&&tile<=w&&court>=0){
    const shift=tile+bridgeWidth*.35-(p-.46)*w*.18;
    ctx.save();ctx.beginPath();ctx.rect(shift,0,Math.max(0,court-shift),h);ctx.clip();
    ctx.drawImage(scenes.front,shift,rail-h*.78,bridgeWidth*.68,h);ctx.restore();
   }
   const coachX=p<.18?lerp(.5,.58,smooth(p/.18)):p<.78?lerp(.58,.63,(p-.18)/.6):lerp(.63,1.43,smooth((p-.78)/.22));
   train.style.left=(coachX*100)+'%';
   train.style.bottom=(ch-rail*ch/h-5*ch/h)+'px';
   train.style.width=140*cw/w+'px';
   // A stone entrance jamb wipes spatially across the lens; it never dissolves the world.
   const wipe=smooth((p-.91)/.09);
   layer.style.clipPath='inset(0 0 0 '+(100*wipe)+'%)';
   gate.style.left=(100*wipe)+'%';gate.hidden=p<.91;
   raf=requestAnimationFrame(frame);
  }
  frame(started);
 }
 function update(room){
  const remaining=Number(room?.boardingMs)||0;
  if(media.matches||remaining<=0||room?.phase!=='playing'){if(active)clear();return}
  const signature=String(room.code||'')+':'+String(room.match??'');
  if(signature===active)return;
  clear();
  if(remaining<150)return;
  active=signature;
  const phase=phaseAt(),scenes=preload(phase);
  layer=document.createElement('div');
  layer.className='az-arrival';layer.dataset.palette=phase.toLowerCase();layer.setAttribute('aria-hidden','true');
  layer.innerHTML=`<canvas class="az-arrival-world"></canvas><div class="az-arrival-train">${train}</div><div class="az-arrival-gate" hidden></div>`;
  document.body.append(layer);
  run(layer.querySelector('canvas'),layer.querySelector('.az-arrival-train'),layer.querySelector('.az-arrival-gate'),scenes,phase,performance.now(),Math.max(0,cutoff-remaining));
 }
 media.addEventListener?.('change',()=>{if(media.matches)clear()});
 globalThis.SanAztecArrival=Object.freeze({update});
})();
