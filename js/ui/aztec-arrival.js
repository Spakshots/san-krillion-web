/* Synchronized arrival animation. The server owns boarding and the first fuse. */
(() => {
 'use strict';
 const cutoff=4200;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let layer=null,active=null,raf=0;
 const art={Day:{plate:'world-day-clean.webp',join:'route-join-day.webp',route:'route-day.svg',sky:['#128ee0','#6fcfe2'],land:'#7e665e',grit:['#947a6f','#594e4b','#aa8a76','#68554f']},Sunset:{plate:'world-night-clean.webp',join:'route-join-sunset.webp',route:'route-sunset.svg',sky:['#693a7a','#f59a91'],land:'#65434b',grit:['#885c61','#4e3742','#ad7768','#76505a']},Night:{plate:'world-night-composed.webp',route:'route-night.svg',sky:['#0a1229','#24346a'],land:'#41293a',grit:['#614358','#301f31','#855b62','#4d3448']}};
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
  return {p,plate:pic('./assets/art/'+p.plate),join:p.join?pic('./assets/art/'+p.join):null,jungle:pic('./assets/aztec/jungle.svg'),front:pic('./assets/aztec/jungle-foreground.svg')};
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
 function seeded(x){
  let n=Math.imul(x|0,0x85ebca6b)^0x9e3779b9;n=Math.imul(n^(n>>>16),0xc2b2ae35);
  return ((n^(n>>>13))>>>0)/4294967296;
 }
 // Cache one tile per palette; its pixel speckle and paving slabs travel
 // at ground speed instead of sticking to the viewport or flickering.
 const floorTiles=new Map();
 function floorTile(phase,palette){
  if(floorTiles.has(phase))return floorTiles.get(phase);
  const tile=document.createElement('canvas');tile.width=360;tile.height=148;
  const c=tile.getContext('2d');c.fillStyle=palette.land;c.fillRect(0,0,tile.width,tile.height);
  for(let band=0;band<5;band++){
   const y=Math.round(10+band*band*8.65),off=(band%2)*27;
   c.fillStyle=palette.grit[1];c.globalAlpha=.31;c.fillRect(0,y,tile.width,1);
   for(let x=-60+off;x<400;x+=60){
    const n=(x+90)*17+band;const edge=x+Math.floor(seeded(n)*15);
    c.fillRect(edge,y,1,Math.max(2,Math.round(2+band*.9)));
    c.fillStyle=palette.grit[0];c.fillRect(edge+1,y-1,20+band*5,1);c.fillStyle=palette.grit[1];
   }
  }
  for(let i=0;i<310;i++){
   const x=Math.floor(seeded(i*5+97)*tile.width),y=Math.floor(seeded(i*7+113)*tile.height);
   const w=Math.round(1+seeded(i*13+44)*(2+y/28)),h=seeded(i*19)>.79?2:1;
   c.fillStyle=palette.grit[i%4];c.globalAlpha=.28+seeded(i*11)*.31;c.fillRect(x,y,w,h);
  }
  c.globalAlpha=1;floorTiles.set(phase,tile);return tile;
 }
 function paintFloor(ctx,phase,palette,cam,rail,w,h,green){
  const tile=floorTile(phase,palette),y=Math.round(rail+10),off=Math.round(cam*.92)%tile.width;
  ctx.fillStyle=palette.land;ctx.fillRect(0,y,w,h-y);
  for(let x=-off;x<w;x+=tile.width)for(let row=y;row<h;row+=tile.height){ctx.drawImage(tile,x,row)}
  const shade=ctx.createLinearGradient(0,y,0,h);
  shade.addColorStop(0,'rgba(32,28,40,.16)');shade.addColorStop(.2,'rgba(32,28,40,0)');shade.addColorStop(1,'rgba(29,19,28,.18)');
  ctx.fillStyle=shade;ctx.fillRect(0,y,w,h-y);
  if(green){ctx.fillStyle='rgba(22,42,35,'+(green*.24)+')';ctx.fillRect(0,y,w,h-y)}
 }
 function run(canvas,train,scenes,phase,started,initialElapsed){
  const ctx=canvas.getContext('2d',{alpha:false});
  const jungleLayer=document.createElement('canvas'),jc=jungleLayer.getContext('2d');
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
   const cityW=3392*scale;
   // Keep the same city plate running underneath the whole shot. Jungle is
   // transparent foliage and changing light, not a second opaque backdrop.
   const k=smooth(1-Math.pow(1-p,2.12));
   const end=Math.min(cityW-w,start+w*(portrait?2.65:1.95));
   const cam=lerp(start,end,k);
   const sky=ctx.createLinearGradient(0,0,0,h*.58);
   sky.addColorStop(0,scenes.p.sky[0]);sky.addColorStop(1,scenes.p.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   if(ready(scenes.plate)){ctx.drawImage(scenes.plate,-cam,top,cityW,destH);if(ready(scenes.join))ctx.drawImage(scenes.join,1216*scale-cam,top,464*scale,destH)}
   const undergrowth=smooth((p-.095)/.30);
   if(undergrowth>0){
    const green=ctx.createLinearGradient(0,0,0,rail+12);
    green.addColorStop(0,'rgba(12,46,39,'+(.32*undergrowth)+')');
    green.addColorStop(.47,'rgba(25,60,35,'+(.20*undergrowth)+')');
    green.addColorStop(1,'rgba(12,33,30,'+(.57*undergrowth)+')');
    ctx.fillStyle=green;ctx.fillRect(0,0,w,h);
   }
   // The jungle moves in from the far side of the track as a soft edge.
   // The city behind it never changes plates; the middle of the clearing
   // remains visible during the overlap rather than changing all at once.
   const trees=smooth((p-.13)/.39);
   if(trees>0&&ready(scenes.jungle)){
    if(jungleLayer.width!==w||jungleLayer.height!==h){jungleLayer.width=w;jungleLayer.height=h}
    jc.clearRect(0,0,w,h);jc.imageSmoothingEnabled=false;
    cover(jc,scenes.jungle,-w*.1*trees,0,w*(1.1+.05*trees),h);
    jc.globalCompositeOperation='destination-in';
    const fringe=jc.createLinearGradient(0,0,w,0);
    const lip=clamp(.94-trees*1.12),inner=clamp(lip+.36);
    fringe.addColorStop(0,'rgba(0,0,0,'+(.75*smooth((trees-.67)/.33))+')');
    fringe.addColorStop(lip,'rgba(0,0,0,'+(.12*trees)+')');
    fringe.addColorStop(inner,'rgba(0,0,0,'+(.72*trees)+')');
    fringe.addColorStop(1,'rgba(0,0,0,'+(.96*trees)+')');
    jc.fillStyle=fringe;jc.fillRect(0,0,w,h);jc.globalCompositeOperation='source-over';
    ctx.drawImage(jungleLayer,0,0);
   }
   // Streetcar rails stay level through all images while the ties move under the coach.
   paintFloor(ctx,phase,scenes.p,cam,rail,w,h,undergrowth);
   ctx.fillStyle=phase==='Day'?'#a98876':'#806267';ctx.fillRect(0,rail,w,12);
   for(let x=-(cam%13);x<w;x+=13){ctx.fillStyle='#563648';ctx.fillRect(x,rail+1,6,10);ctx.fillStyle='#c39073';ctx.fillRect(x,rail+3,5,1)}
   ctx.fillStyle=phase==='Day'?'#ecb78c':'#dcb3a0';ctx.fillRect(0,rail+2,w,2);
   ctx.fillStyle='#644a62';ctx.fillRect(0,rail+8,w,2);
   if(ready(scenes.front)&&undergrowth>0){
    // Two independently moving leafy layers: silhouettes grow at the screen
    // edges first, while palms and buildings remain visible through the clearing.
    const t=smooth((p-.09)/.29);
    ctx.save();
    ctx.globalAlpha=.47*undergrowth;
    ctx.drawImage(scenes.front,-Math.round(w*(.22+.23*t)),Math.round(h*(.15-.10*t)),Math.round(w*1.50),Math.round(h*1.02));
    ctx.globalAlpha=smooth((p-.13)/.30);
    ctx.drawImage(scenes.front,-Math.round(w*.18*t),-Math.round(h*.09*t),Math.round(w*(1.09+.12*t)),Math.round(h*(.91+.19*t)));
    ctx.restore();
   }
   const coachX=p<.22?lerp(.5,.60,smooth(p/.22)):p<.62?lerp(.60,.69,(p-.22)/.4):lerp(.69,1.49,smooth((p-.62)/.30));
   train.style.left=(coachX*100)+'%';
   train.style.bottom=(ch-rail*ch/h-5*ch/h)+'px';
   train.style.width=140*cw/w+'px';
   // A soft foreground edge uncovers the destination, not a hard cut.
   const wipe=smooth((p-.79)/.21);
   const edge=w*(1.15*wipe-.15);
   if(wipe>0)layer.style.maskImage='linear-gradient(90deg,transparent '+Math.round(edge/w*100)+'%,#000 '+Math.round((edge/w+.15)*100)+'%)';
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
  layer.innerHTML=`<canvas class="az-arrival-world"></canvas><div class="az-arrival-train">${train}</div>`;
  (document.querySelector('#az-modal[open]')||document.body).append(layer);
  run(layer.querySelector('canvas'),layer.querySelector('.az-arrival-train'),scenes,phase,performance.now(),Math.max(0,cutoff-remaining));
 }
 media.addEventListener?.('change',()=>{if(media.matches)clear()});
 globalThis.SanAztecArrival=Object.freeze({update});
})();
