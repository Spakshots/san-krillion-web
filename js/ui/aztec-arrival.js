/* Synchronized arrival animation. The server owns boarding and the first fuse. */
(() => {
 'use strict';
 const cutoff=3000,peelDuration=1250,returnDuration=2150;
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
  globalThis.SanAztecAudio?.stopTravel();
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
 // Peel back the real jungle canvas in stepped bands. The multicolored inlay is
 // localized to the tessellated edge; the backdrop beneath is the live arena.
 // Countdown and first fuse stay server-driven.
 function fadeToArena(offset=0){
  if(!layer)return;
  const frame=layer;layer=null;departing=frame;
  const cleanup=()=>{
   if(departing===frame){
    departing=null;cancelAnimationFrame(revealRaf);revealRaf=0;
    globalThis.SanAztecAudio?.stopTravel();
    revealEdge?.remove();revealEdge=null;
   }
   frame.remove();
  };
  frame.classList.add('az-arrival-destination');pulseCourtyard();
  globalThis.SanAztecAudio?.play('peel',active);
  animatePeel(frame,false,()=>departing===frame,cleanup,offset);
 }
 function animatePeel(frame,reverse,owns,done,offset=0){
  let completed=false;
  const finish=()=>{
   if(completed)return;
   completed=true;
   if(!owns())return;
   cancelAnimationFrame(revealRaf);revealRaf=0;
   revealEdge?.remove();revealEdge=null;frame.style.removeProperty('clip-path');
   done();
  };
  if(!globalThis.CSS?.supports?.('clip-path','polygon(0% 0%, 100% 0%, 100% 100%)')){
   frame.style.animationDelay=-offset+'ms';
   frame.addEventListener('animationend',finish,{once:true});setTimeout(finish,peelDuration-offset+70);return;
  }
  frame.classList.add('az-arrival-peel');
  const ns='http://www.w3.org/2000/svg';
  const edge=revealEdge=document.createElementNS(ns,'svg');
  edge.setAttribute('class','az-arrival-peel-edge');
  edge.setAttribute('viewBox','0 0 100 100');edge.setAttribute('preserveAspectRatio','none');
  edge.setAttribute('aria-hidden','true');edge.setAttribute('shape-rendering','crispEdges');
  const stroke=['shadow','jade','turquoise','amber','gold'].map(color=>{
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
  const nowStart=performance.now(),begun=nowStart-offset;
  function peel(now){
   if(!owns())return;
   const step=clamp((now-begun)/peelDuration);
   if(step>=1){finish();return;}
   // Sample the same edge, inlay, grit and opacity in the opposite order.
   const p=reverse?1-step:step;
   const center=100*(p-.032*Math.sin(2*Math.PI*p));
   const zig=Math.sin(Math.PI*p);
   const xs=offsets.map((offset,i)=>Math.round(clamp(center+zig*(offset+(i%2)),0,100)*2)/2);
   const poly=['100% 0%','100% 100%'];
   const path=[];
   for(let i=0;i<xs.length;i++){
    path.push(xs[i]+' '+heights[i],xs[i]+' '+heights[i+1]);
   }
   for(let i=xs.length-1;i>=0;i--)poly.push(xs[i]+'% '+heights[i+1]+'%',xs[i]+'% '+heights[i]+'%');
   frame.style.clipPath='polygon('+poly.join(',')+')';
   const d='M'+path.join('L');
   for(const line of stroke)line.setAttribute('d',d);
   edge.style.opacity=String(smooth(p*28)*smooth((1-p)*28));
   for(const {bit,row,i,j} of grit){
    bit.setAttribute('x',Math.max(0,xs[row]-2.2-i*.36-j*.9));
    bit.setAttribute('y',heights[row]+2+(i*7+j*4)%9);
   }
   revealRaf=requestAnimationFrame(peel);
  }
  peel(nowStart);
  // A backgrounded tab may lose its animation frame; never leave a blocker.
  setTimeout(finish,peelDuration-offset+110);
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
 const rgb=v=>'rgb('+v.map(Math.round).join(',')+')';
 const mixRGB=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t));
 function paintSky(ctx,phase,w,h){
  const knots=phase==='Day'?[[18,142,224],[109,205,249],.68]:phase==='Sunset'?[[100,67,156],[248,158,170],.58]:[[10,18,41],[36,52,91],.58];
  for(let y=0;y<h;y+=3){
   ctx.fillStyle=rgb(mixRGB(knots[0],knots[1],smooth(y/(h*knots[2]))));
   ctx.fillRect(0,y,w,3);
  }
 }
 function paintPlatform(ctx,phase,cam,rail,w,h){
  const span=Math.max(1,h-rail), daylight=phase==='Day'?1:phase==='Sunset'?.66:0;
  for(let y=Math.floor(rail);y<h;y+=2){
   const d=clamp((y-rail)/span);
   const dark=[87-35*d,61-25*d,77-20*d],light=[148-35*d,120-27*d,106-17*d];
   const warm=[131-48*d,84-27*d,85-20*d];
   ctx.fillStyle=rgb(mixRGB(mixRGB(dark,light,daylight),warm,phase==='Sunset'?.65:0));
   ctx.fillRect(0,y,w,2);
  }
  for(let ring=1;ring<=5;ring++){
   const f=(ring/5)**1.45,y=rail+span*f;
   ctx.fillStyle='rgba(30,16,28,'+(.07+f*.11)+')';ctx.fillRect(0,Math.round(y),w,1);
   for(let col=-5;col<=5;col++){
    const pitch=21+f*23,x=w*.5+col*pitch-((cam*.25)%pitch);
    ctx.fillStyle='rgba(28,17,27,.11)';ctx.fillRect(Math.round(x),Math.round(y+1),1,Math.max(2,Math.ceil(span*.042*f)));
   }
  }
 }
 function paintTrack(ctx,phase,cam,rail,w,h,compact){
  const day=phase==='Day'?1:phase==='Sunset'?.66:0;
  const box=(x,y,a,b,fill)=>{ctx.fillStyle=fill;ctx.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))};
  if(!compact)box(0,rail+11,w,h-rail+2,rgb(mixRGB([65,41,58],[126,102,94],day)));
  box(0,rail+1,w,12,rgb(mixRGB([95,62,77],[172,137,116],day)));
  for(let x=-32-(cam%13);x<w+32;x+=13){
   box(x,rail+1,6,12,'#5d3a4c');box(x,rail+4,5,1,'#ca9979');
  }
  box(0,rail+2,w,2,day>.5?'#ecb78c':'#dcb3a0');box(0,rail+8,w,2,day>.5?'#644a62':'#6b4a64');
  for(let j=0;j<90;j++){
   const span=w*1.3,x=((seeded(j+29)*span-cam*.94)%span+span)%span;
   const y=rail+19+seeded(j+12)*(h-rail-18);
   if(x<w)box(x,y,2+seeded(j+6)*9,1+seeded(j+150),j%5?'#e5a99322':'#31152e44');
  }
 }
 // Identical home projection for the entire outbound and inbound ride.
 // Only the track's horizontal camera position changes as the train moves.
 function homeGeometry(w,h,compact,portrait,phase){
  const native=typeof MesaWorld!=='undefined'?MesaWorld.homeGeometry?.(w,h,{compact,portrait,phase}):null;
  if(native)return {rail:native.rail,anchor:native.anchor??w*.5,destH:native.destH,top:native.top??native.offsetY,
   view:native.view??native.span,srcX:native.srcX};
  const rail=h*(.67+(portrait?.028:0)),anchor=w*.5;
  const mobileH=h*.60,sunset=phase==='Sunset';
  const destH=compact?(sunset?Math.max(mobileH,rail/.872)*(portrait?.76:1):mobileH):Math.max(rail/.872,w*450/1080);
  const top=rail-.872*destH, mobileView=Math.min(920,w/Math.max(w/920,h*.56/450));
  const view=compact?mobileView*mobileH/destH:w*450/destH;
  return {rail,anchor,destH,top,view,srcX:Math.round(clamp(540-view*.5,0,3392-view))};
 }
 function run(canvas,scenes,phase,started,initialElapsed,reverse=false,delay=0){
  const ctx=canvas.getContext('2d',{alpha:false});

  function frame(now){
   if(layer!==canvas&&departing!==canvas)return;
   const t=now-started-delay;
   const elapsed=reverse?cutoff*(1-clamp((t-250)/1850)):initialElapsed+t;
   const p=clamp(elapsed/cutoff);
   canvas.dataset.sceneProgress=p.toFixed(3);
   if(t>=0)globalThis.SanAztecAudio?.travel(reverse?1-p:p,reverse);
   const cw=Math.max(1,innerWidth),ch=Math.max(1,innerHeight);
   const compact=matchMedia('(pointer:coarse) and (max-width:950px)').matches;
   const portrait=compact&&cw<=560&&ch>cw;
   const px=cw<690?1.50:2.16;
   const home=document.getElementById('mesa-world');
   const w=home?.dataset.scenePlate?home.width:Math.max(195,Math.round(cw/px));
   const h=home?.dataset.scenePlate?home.height:Math.max(220,Math.round(ch/px));
   if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
   ctx.imageSmoothingEnabled=false;
   const {rail,anchor,destH,top,view,srcX}=homeGeometry(w,h,compact,portrait,phase);
   canvas.dataset.railY=rail.toFixed(2);
   canvas.dataset.coachY=String(Math.round(rail-2));
   const plate=typeof MesaWorld!=='undefined'?MesaWorld.homePlate?.(phase):null;
   const source=plate?.naturalWidth?(plate.source||plate):scenes.plate;
   const scale=w/view, pixelWidth=source?.naturalWidth||source?.width||3392;
   const start=srcX*scale,cityW=pixelWidth*scale;
   // Keep the same city plate running underneath the whole shot. Jungle is
   // transparent foliage and changing light, not a second opaque backdrop.
   const k=smooth(1-Math.pow(1-p,2.12));
   const end=Math.min(cityW-w,start+w*(portrait?2.65:1.95));
   const cam=lerp(start,end,k);
   paintSky(ctx,phase,w,h);
   if(compact)paintPlatform(ctx,phase,cam-start,rail,w,h);
   if(portrait&&phase==='Sunset'&&top>0){
    const cap=ctx.createLinearGradient(0,0,0,Math.round(top));
    cap.addColorStop(0,'#64439c');cap.addColorStop(1,'#67469d');ctx.fillStyle=cap;ctx.fillRect(0,0,w,Math.round(top));
   }
   if(plate?.naturalWidth||ready(scenes.plate)){
    ctx.drawImage(source,cam/scale,0,view,plate?.naturalHeight||scenes.plate.naturalHeight,0,Math.round(top),w,Math.ceil(destH));
    if(plate?.foreground)ctx.drawImage(plate.foreground.source||plate.foreground,cam/scale,0,view,plate.foreground.naturalHeight||plate.foreground.height||450,0,Math.round(top),w,Math.ceil(destH));
   }
   // One short blend swaps just the world art. Rail, ground and trolley
   // remain continuous. No front leaves, color wash, gates, or screen masks.
   const jungleMix=smooth((elapsed-250)/660);
   if(jungleMix>0&&ready(scenes.jungle)){
    ctx.save();ctx.globalAlpha=jungleMix;
    cover(ctx,scenes.jungle,-w*.12*k,0,w*1.15,h);ctx.restore();
   }
   // Shared height for the track and coach; horizontal travel only.
   paintTrack(ctx,phase,cam-start,rail,w,h,compact);
   const coachX=p<.22?lerp(.5,.60,smooth(p/.22)):p<.62?lerp(.60,.69,(p-.22)/.4):p<.82?lerp(.69,.80,(p-.62)/.20):lerp(.80,1.13,((p-.82)/.18)**1.2);
   const coachWidth=142,coachHeight=65,coachCenter=Math.round(anchor+(coachX-.5)*w),coachY=Math.round(rail-2);
   canvas.dataset.coachX=String(coachCenter);
   if(typeof MesaWorld!=='undefined'&&MesaWorld.shareCoach){
    MesaWorld.shareCoach(ctx,coachCenter,coachY,1);
   }else if(ready(scenes.coach))ctx.drawImage(scenes.coach,coachCenter-70,coachY-57,coachWidth,coachHeight);
   if(!reverse&&layer===canvas&&elapsed>=cutoff)fadeToArena(Math.max(0,elapsed-cutoff));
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
  run(canvas,scenes,phase,performance.now(),0,true,peelDuration);
  globalThis.SanAztecAudio?.play('peel','return:'+performance.now());
  animatePeel(canvas,true,()=>layer===canvas,()=>{});
  return new Promise(resolve=>setTimeout(()=>{
   if(layer===canvas){clear();globalThis.SanAztecAudio?.play('dock');}
   resolve();
  },peelDuration+returnDuration));
 }
 function update(room){
  const remaining=Number(room?.travelMs??room?.boardingMs)||0;
  if(media.matches||room?.phase!=='playing'){if(active||departing||arrivalCue)clear();return}
  const reveal=clamp(Number(room.revealMs)||0,0,peelDuration);
  const signature=String(room.code||'')+':'+String(room.match??'');
  if(remaining<=0){
   if(reveal>0&&departing)return;
   if(reveal<=0){if(layer)clear();return;}
   if(layer){fadeToArena(peelDuration-reveal);return}
   if(signature===active)return;
  }
  if(signature===active&&remaining>0)return;
  clear();
  if(remaining<=0&&reveal<90)return;
  active=signature;
  const phase=phaseAt(),scenes=preload(phase);
  layer=document.createElement('canvas');
  layer.className='az-arrival az-arrival-world';layer.dataset.palette=phase.toLowerCase();layer.setAttribute('aria-hidden','true');
  (document.querySelector('#az-modal[open]')||document.body).append(layer);
  run(layer,scenes,phase,performance.now(),remaining>0?Math.max(0,cutoff-remaining):cutoff+Math.max(0,peelDuration-reveal));
 }
 media.addEventListener?.('change',()=>{if(media.matches)clear()});
 globalThis.SanAztecArrival=Object.freeze({update,home});
})();
