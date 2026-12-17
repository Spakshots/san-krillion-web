/* Synchronized arrival animation. The server owns boarding and the first fuse. */
(() => {
 'use strict';
 const cutoff=3000,revealLead=175;
 const media=matchMedia('(prefers-reduced-motion: reduce)');
 let layer=null,active=null,raf=0,departing=null,arrivalCue=null,revealEdge=null,revealRaf=0;
 const art={Day:{plate:'world-day-clean.webp',sky:['#128ee0','#6fcfe2'],land:'#7e665e',grit:['#947a6f','#594e4b','#aa8a76','#68554f']},Sunset:{plate:'world-night-clean.webp',sky:['#693a7a','#f59a91'],land:'#65434b',grit:['#885c61','#4e3742','#ad7768','#76505a']},Night:{plate:'world-night-composed.webp',sky:['#0a1229','#24346a'],land:'#41293a',grit:['#614358','#301f31','#855b62','#4d3448']}};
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
  return {p,plate:pic('./assets/art/'+p.plate),jungle:pic('./assets/aztec/jungle.svg'),coach:pic('data:image/svg+xml;charset=utf-8,'+encodeURIComponent(train.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" width="142" height="65" ')))};
 }
 if(!media.matches)preload(phaseAt());
 function clear(reset=true){
  cancelAnimationFrame(raf);raf=0;
  layer?.remove();layer=null;
  departing?.remove();departing=null;
  cancelAnimationFrame(revealRaf);revealRaf=0;revealEdge?.remove();revealEdge=null;
  arrivalCue?.remove();arrivalCue=null;
  if(reset)active=null;
 }
 // One ring of jade and gold light wakes up on the arena floor, not on the track.
 // Keep it below the riders and countdown, and never draw it during travel.
 function pulseCourtyard(){
  const pit=document.querySelector('#az-modal[open] .az-pit');
  if(!pit||media.matches)return;
  arrivalCue?.remove();
  const cue=document.createElementNS('http://www.w3.org/2000/svg','svg');
  cue.setAttribute('class','az-arrival-cue');cue.setAttribute('viewBox','0 0 320 200');
  cue.setAttribute('preserveAspectRatio','none');cue.setAttribute('shape-rendering','crispEdges');
  cue.setAttribute('aria-hidden','true');
  const glyphs=Array.from({length:18},(_,i)=>{
   const angle=2*Math.PI*(i+.5)/18;
   const x=(160+122*Math.cos(angle))|0,y=(134+32*Math.sin(angle))|0;
   return '<rect x="'+x+'" y="'+y+'" width="'+(i%3?4:6)+'" height="'+(i%3?2:3)+'" fill="'+(i%2?'#ffd38a':'#94f4ce')+'"/>';
  }).join('');
  const ring='M31 129h9v-8h20v-9h29v-7h46v-4h50v4h46v7h29v9h20v8h9v10h-9v8h-20v9h-29v7h-46v4h-50v-4H89v-7H60v-9H40v-8h-9z';
  cue.innerHTML='<g class="az-arrival-cue-ring" fill="none"><path d="'+ring+'" stroke="#97e9c1" stroke-width="2"/><path d="'+ring+'" stroke="#efd19c" stroke-width="1" transform="translate(6 8) scale(.962 .94)"/></g><g class="az-arrival-cue-pixels">'+glyphs+'</g>';
  arrivalCue=cue;pit.append(cue);
  setTimeout(()=>{cue.remove();if(arrivalCue===cue)arrivalCue=null},780);
 }
 // Peel back the real jungle canvas in stepped bands. The gold seam is
 // localized to the tessellated edge; the backdrop beneath is the live arena.
 // Countdown and first fuse stay server-driven.
 function fadeToArena(){
  if(!layer)return;
  const frame=layer;layer=null;departing=frame;
  const cleanup=()=>{
   if(departing===frame){
    departing=null;cancelAnimationFrame(revealRaf);revealRaf=0;
    revealEdge?.remove();revealEdge=null;
   }
   frame.remove();
  };
  frame.classList.add('az-arrival-destination');pulseCourtyard();
  if(!globalThis.CSS?.supports?.('clip-path','polygon(0% 0%, 100% 0%, 100% 100%)')){
   frame.addEventListener('animationend',cleanup,{once:true});setTimeout(cleanup,420);return;
  }
  frame.classList.add('az-arrival-peel');
  const ns='http://www.w3.org/2000/svg';
  const edge=revealEdge=document.createElementNS(ns,'svg');
  edge.setAttribute('class','az-arrival-peel-edge');
  edge.setAttribute('viewBox','0 0 100 100');edge.setAttribute('preserveAspectRatio','none');
  edge.setAttribute('aria-hidden','true');edge.setAttribute('shape-rendering','crispEdges');
  const stroke=['jade','gold'].map(color=>{
   const line=document.createElementNS(ns,'path');
   line.setAttribute('class','az-peel-'+color);line.setAttribute('vector-effect','non-scaling-stroke');
   edge.append(line);return line;
  });
  const grit=[1,3,4,6,7].flatMap((row,i)=>[0,1].map(j=>{
   const bit=document.createElementNS(ns,'rect');
   bit.setAttribute('width',j?.34:.7);bit.setAttribute('height',j?.43:.72);
   bit.setAttribute('fill',(i+j)%3?'#f7cd83':'#8fcbb0');
   edge.append(bit);return {bit,row,i,j};
  }));
  frame.after(edge);
  const heights=[0,9,22,34,48,61,75,86,94,100],offsets=[-9,8,1,-5,13,4,-8,7,-6];
  const begun=performance.now(),duration=390;
  function peel(now){
   if(departing!==frame)return;
   const p=clamp((now-begun)/duration);
   if(p>=1){cleanup();return;}
   const progress=1-Math.pow(1-p,1.34);
   const xs=offsets.map((offset,i)=>Math.round(clamp(-9+progress*122+Math.sin(Math.PI*p)*offset+(i%2),0,100)*2)/2);
   const poly=['100% 0%','100% 100%'];
   const path=[];
   for(let i=0;i<xs.length;i++){
    path.push(xs[i]+' '+heights[i],xs[i]+' '+heights[i+1]);
   }
   for(let i=xs.length-1;i>=0;i--)poly.push(xs[i]+'% '+heights[i+1]+'%',xs[i]+'% '+heights[i]+'%');
   frame.style.clipPath='polygon('+poly.join(',')+')';
   const d='M'+path.join('L');
   for(const line of stroke)line.setAttribute('d',d);
   edge.style.opacity=String(smooth(p*10)*smooth((1-p)*6));
   for(const {bit,row,i,j} of grit){
    bit.setAttribute('x',Math.max(0,xs[row]-1.1-i*.33-j*.8));
    bit.setAttribute('y',heights[row]+2+(i*7+j*4)%9);
   }
   revealRaf=requestAnimationFrame(peel);
  }
  peel(begun);
  // A backgrounded tab may lose its animation frame; never leave a blocker.
  setTimeout(cleanup,500);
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
 function paintFloor(ctx,phase,palette,cam,rail,w,h){
  const tile=floorTile(phase,palette),y=Math.round(rail+10),off=Math.round(cam*.92)%tile.width;
  ctx.fillStyle=palette.land;ctx.fillRect(0,y,w,h-y);
  for(let x=-off;x<w;x+=tile.width)for(let row=y;row<h;row+=tile.height){ctx.drawImage(tile,x,row)}
 }
 // Sample the same rendered scene the landing page uses. It includes the
 // settled platform, parked coach, filtered artwork and real DPR/crop.
 function paintHomeHandoff(ctx,canvas,w,h,alpha){
  if(alpha<=0)return;
  const home=document.getElementById('mesa-world');
  if(!home?.width||!home.height||home.dataset.scenePlate==='loading'||!home.dataset.scenePlate)return;
  const a=canvas.getBoundingClientRect(),b=home.getBoundingClientRect();
  if(!a.width||!a.height||!b.width||!b.height)return;
  ctx.save();
  ctx.globalAlpha=alpha;
  const filter=getComputedStyle(home).filter;
  if('filter' in ctx&&filter&&filter!=='none')ctx.filter=filter;
  ctx.drawImage(home,(b.left-a.left)*w/a.width,(b.top-a.top)*h/a.height,b.width*w/a.width,b.height*h/a.height);
  ctx.restore();
  canvas.dataset.homeSample='1';
 }
 function run(canvas,scenes,phase,started,initialElapsed,reverse=false){
  const ctx=canvas.getContext('2d',{alpha:false});

  function frame(now){
   if(layer!==canvas&&departing!==canvas)return;
   const t=now-started;
   const elapsed=reverse?cutoff*(1-clamp((t-250)/1850)):initialElapsed+t;
   const p=clamp(elapsed/cutoff);
   canvas.dataset.sceneProgress=p.toFixed(3);
   const cw=Math.max(1,innerWidth),ch=Math.max(1,innerHeight);
   const compact=matchMedia('(pointer:coarse) and (max-width:950px)').matches;
   const portrait=compact&&cw<=560&&ch>cw;
   const px=cw<690?1.50:2.16;
   const w=Math.max(195,Math.round(cw/px)),h=Math.max(220,Math.round(ch/px));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.imageSmoothingEnabled=false;
   const rideRail=portrait?.808:.78;
   const settle=reverse?smooth(p/.23):1;
   const rail=h*lerp(.67+(portrait?.028:0),rideRail,settle);
   canvas.dataset.railY=rail.toFixed(2);
   // The start uses the same home viewport projection and source coordinates as Daily.
   const mobileH=h*.77, sunset=phase==='Sunset';
   const rideDestH=sunset?Math.max(mobileH,rail/.872)*(portrait?.76:1):mobileH;
   const homeDestH=sunset?Math.max(h*.60,rail/.872)*(portrait?.76:1):h*.60;
   const destH=compact?lerp(homeDestH,rideDestH,settle):Math.max(rail/.872,w*450/1080);
   const top=rail-.872*destH, mobileView=Math.min(920,w/Math.max(w/920,h*.56/450));
   const view=compact?lerp(mobileView,mobileView*mobileH/destH,settle):w*450/destH,scale=w/view;
   const start=clamp(540-view/2,0,3392-view)*scale;
   const cityW=3392*scale;
   // Keep the same city plate running underneath the whole shot. Jungle is
   // transparent foliage and changing light, not a second opaque backdrop.
   const k=smooth(1-Math.pow(1-p,2.12));
   const end=Math.min(cityW-w,start+w*(portrait?2.65:1.95));
   const cam=lerp(start,end,k);
   const sky=ctx.createLinearGradient(0,0,0,h*.58);
   sky.addColorStop(0,scenes.p.sky[0]);sky.addColorStop(1,scenes.p.sky[1]);ctx.fillStyle=sky;ctx.fillRect(0,0,w,h);
   if(ready(scenes.plate))ctx.drawImage(scenes.plate,-cam,top,cityW,destH);
   // One short blend swaps just the world art. Rail, ground and trolley
   // remain continuous. No front leaves, color wash, gates, or screen masks.
   const jungleMix=smooth((elapsed-250)/660);
   if(jungleMix>0&&ready(scenes.jungle)){
    ctx.save();ctx.globalAlpha=jungleMix;
    cover(ctx,scenes.jungle,-w*.12*k,0,w*1.15,h);ctx.restore();
   }
   // Streetcar rails stay level through all images while the ties move under the coach.
   paintFloor(ctx,phase,scenes.p,cam,rail,w,h);
   ctx.fillStyle=phase==='Day'?'#a98876':'#806267';ctx.fillRect(0,rail,w,12);
   for(let x=-(cam%13);x<w;x+=13){ctx.fillStyle='#563648';ctx.fillRect(x,rail+1,6,10);ctx.fillStyle='#c39073';ctx.fillRect(x,rail+3,5,1)}
   ctx.fillStyle=phase==='Day'?'#ecb78c':'#dcb3a0';ctx.fillRect(0,rail+2,w,2);
   ctx.fillStyle='#644a62';ctx.fillRect(0,rail+8,w,2);
   const coachX=p<.22?lerp(.5,.60,smooth(p/.22)):p<.62?lerp(.60,.69,(p-.22)/.4):p<.82?lerp(.69,.80,(p-.62)/.20):lerp(.80,1.13,((p-.82)/.18)**1.2);
   const coachWidth=140,coachHeight=coachWidth*65/142;
   canvas.dataset.coachX=(coachX*w).toFixed(2);
   if(reverse&&typeof MesaWorld!=='undefined'&&MesaWorld.shareCoach){
    MesaWorld.shareCoach(ctx,Math.round(coachX*w),Math.round(rail-2),1);
   }else if(ready(scenes.coach))ctx.drawImage(scenes.coach,Math.round(coachX*w-coachWidth*.5),Math.round(rail+lerp(2,5,settle)-coachHeight),coachWidth,coachHeight);
   if(reverse)paintHomeHandoff(ctx,canvas,w,h,smooth((.16-p)/.16));
   if(!reverse&&layer===canvas&&elapsed>=cutoff-revealLead)fadeToArena();
   if(reverse?t<2100:p<1)raf=requestAnimationFrame(frame);
  }
  frame(started);
 }
 function home(){
  if(media.matches||document.hidden)return Promise.resolve();
  const modal=document.querySelector('#az-modal[open]');
  if(!modal)return Promise.resolve();
  clear();
  const phase=phaseAt(),scenes=preload(phase);
  // Don’t replace the courtyard with a blank frame if the route art failed to load.
  if(!ready(scenes.plate)||!ready(scenes.jungle)||!ready(scenes.coach))return Promise.resolve();
  const canvas=layer=document.createElement('canvas');
  canvas.className='az-arrival az-arrival-world az-arrival-return';
  canvas.dataset.palette=phase.toLowerCase();canvas.setAttribute('aria-hidden','true');
  modal.append(canvas);
  run(canvas,scenes,phase,performance.now(),0,true);
  return new Promise(resolve=>setTimeout(()=>{if(layer===canvas)clear();resolve()},2150));
 }
 function update(room){
  const remaining=Number(room?.travelMs??room?.boardingMs)||0;
  if(media.matches||room?.phase!=='playing'){if(active||departing||arrivalCue)clear();return}
  if(remaining<=0){if(layer){if(Number(room.countdownMs)>0)fadeToArena();else clear()}return}
  const signature=String(room.code||'')+':'+String(room.match??'');
  if(signature===active)return;
  clear();
  if(remaining<150)return;
  active=signature;
  const phase=phaseAt(),scenes=preload(phase);
  layer=document.createElement('canvas');
  layer.className='az-arrival az-arrival-world';layer.dataset.palette=phase.toLowerCase();layer.setAttribute('aria-hidden','true');
  (document.querySelector('#az-modal[open]')||document.body).append(layer);
  run(layer,scenes,phase,performance.now(),Math.max(0,cutoff-remaining));
 }
 media.addEventListener?.('change',()=>{if(media.matches)clear()});
 globalThis.SanAztecArrival=Object.freeze({update,home});
})();
