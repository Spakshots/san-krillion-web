/* Render an articulated guardian pose independent of the game/room clock. */
(() => {
 'use strict';
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const DURATION=790, strikeAt=350, BOLT_DURATION=1500;
 const parts=Object.freeze([
  'step','legs','idle-arms','rig','rear-leg','front-leg','rear-foot','front-foot','tunic',
  'arm-back-b','arm-back-a','back-guard','back-cuff','back-fist','arm-lead-b','arm-lead-a','lead-guard','cuff','staff','shaft-shadow','shaft','tip','tip-edge','grip'
 ]);
 const templates=new Map();
 let active=null, revision=0;
 const n=x=>Math.round(x*4)/4;
 const pos=(x,y)=>'translate('+n(x)+' '+n(y)+')';
 const line=(...ps)=>ps.map(([x,y],i)=>(i?'L':'M')+n(x)+' '+n(y)).join(' ');
 const lerp=(a,b,t)=>a+(b-a)*t;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
 // Stamp joint-to-joint paths one pixel at a time. This preserves the
 // beveled square stair-steps of the native 80 x 112 sprite at each pose.
 const pixelRect=(x,y,w,h)=>'M'+Math.round(x)+' '+Math.round(y)+'h'+w+'v'+h+'h-'+w+'z';
 function pixelLimb(points,w,h=w){
  const seen=new Set(),chunks=[];
  for(let i=1;i<points.length;i++){
   const [ax,ay]=points[i-1],[bx,by]=points[i],steps=Math.max(1,Math.ceil(Math.max(Math.abs(bx-ax),Math.abs(by-ay))));
   for(let j=0;j<=steps;j++){
    const x=Math.round(lerp(ax,bx,j/steps)),y=Math.round(lerp(ay,by,j/steps)),key=x+','+y;
    if(seen.has(key))continue;
    seen.add(key);chunks.push(pixelRect(x-Math.floor(w/2),y-Math.floor(h/2),w,h));
   }
  }
  return chunks.join('');
 }
 let audio=null,noise=null;
 function soundEnabled(){
  try {const prefs=JSON.parse(localStorage.getItem('mesa-rare-v2')||'null')?.prefs;
   return prefs?.sound!==false&&prefs?.soundMode!=='off';
  }catch{return true}
 }
 function armAudio(event){
  if(!event.isTrusted||!soundEnabled()||!event.target?.closest?.('#az-modal,.az-launch,#az-arena'))return;
  try {
   const Audio=window.AudioContext||window.webkitAudioContext;
   if(!Audio)return;
   audio ||= globalThis.SanAztecAudio?.getContext?.() || new Audio();
   if(audio.state!=='running')void audio.resume().catch(()=>{});
  }catch{}
 }
 document.addEventListener('pointerdown',armAudio,{capture:true,passive:true});
 document.addEventListener('keydown',armAudio,{capture:true});
 function cue(kind){
  if(!audio||audio.state!=='running'||!soundEnabled())return;
  try {
   const at=audio.currentTime+.005,output=audio.createGain();
   output.gain.value=kind==='strike'?.39:.31;output.connect(audio.destination);
   function tone(type,hz,to,delay,level,decay){
    const o=audio.createOscillator(),g=audio.createGain(),t=at+delay;
    o.type=type;o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(to,t+decay);
    g.gain.setValueAtTime(.001,t);g.gain.exponentialRampToValueAtTime(level,t+.012);g.gain.exponentialRampToValueAtTime(.001,t+decay);
    o.connect(g).connect(output);o.start(t);o.stop(t+decay+.008);
   }
   if(kind==='raise'){
    tone('triangle',118,146,0,.17,.17);tone('sine',311,415,.062,.11,.21);tone('sine',466,524,.107,.07,.22);
   }else{
    tone('triangle',125,37,0,.23,.38);tone('sine',587,261,0,.095,.28);tone('sine',784,392,.054,.06,.4);
    if(!noise){
     noise=audio.createBuffer(1,Math.round(audio.sampleRate*.50),audio.sampleRate);
     const values=noise.getChannelData(0);let prev=0;
     for(let i=0;i<values.length;i++){prev=(prev+(Math.random()*2-1)*.34)/1.21;values[i]=prev}
    }
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),g=audio.createGain();
    source.buffer=noise;filter.type='lowpass';filter.frequency.setValueAtTime(940,at);filter.frequency.exponentialRampToValueAtTime(160,at+.42);
    g.gain.setValueAtTime(.001,at);g.gain.exponentialRampToValueAtTime(.37,at+.013);g.gain.exponentialRampToValueAtTime(.001,at+.48);
    source.connect(filter).connect(g).connect(output);source.start(at);source.stop(at+.50);
   }
   document.documentElement.dataset.azGuardianCue=kind;
   setTimeout(()=>output.disconnect(),700);
  }catch{}
 }
 const keyframes=[
  // time, hip crouch, shoulder lift, bow, horizontal elbow spread, hand up, hand spread
  [0,   0, 0,   0,  8, -14, 6],
  [.18, 4, 0,  -2, 12,  -8, 7],
  [.34, 3, 1,  -1, 15,   7, 9],
  [.48,-1, 5, 1.5, 13,  25, 5],
  [.57,-2, 5,   0, 13,  26, 5],
  [.68, 0, 3,   1, 15,  19, 7],
  [.87, 2, 1,   1, 11,   1, 7],
  [1,   0, 0,   0,  8, -14, 6]
 ];
 function interpolate(t){
  const i=keyframes.findIndex(f=>f[0]>=t);
  if(i<=0)return keyframes[0].slice(1);
  const a=keyframes[i-1],b=keyframes[i],q=(t-a[0])/(b[0]-a[0]);
  return a.slice(1).map((v,k)=>lerp(v,b[k+1],q));
 }
 function prep(guardian){
  const src=guardian?.querySelector('img')?.src;
  if(!src)return Promise.resolve(null);
  if(!templates.has(src)){
   templates.set(src,fetch(src,{credentials:'same-origin'}).then(async res=>{
    if(!res.ok)return null;
    const svg=new DOMParser().parseFromString(await res.text(),'image/svg+xml').documentElement;
    if(svg.localName!=='svg'||!parts.every(p=>svg.querySelector('[data-azg="'+p+'"]')))return null;
    // Browser-safe SVG already served from the same game; remove document-wide styles.
    svg.querySelectorAll('style').forEach(el=>el.remove());
    return svg;
   }).catch(()=>null));
  }
  return templates.get(src);
 }
 function stop(){
  revision++;
  if(!active)return;
  cancelAnimationFrame(active.raf);clearTimeout(active.end);
  active.guardian.classList.remove('azg-moving');
  active.svg.remove();active.bolt?.remove();
  active=null;
 }
 function makeBolt(pit,target,fallback){
  if(!pit)return null;
  const b=pit.getBoundingClientRect(),
        current=[...pit.querySelectorAll('.az-seat')].find(el=>el.dataset.rider===fallback.name),
        r=(current||(target.isConnected?target:null))?.getBoundingClientRect() ?? fallback.rect;
  if(!b.width||!b.height)return null;
  const x=r.left+r.width*.5-b.left,y=r.top+r.height*.67-b.top;
  const h=Math.min(y+6,Math.max(86,b.height*.53));
  const top=y-h,flip=x>b.width*.52?-1:1;
  const zigzag=[[x+flip*12,top],[x+flip*12,top+h*.14],[x-flip*13,top+h*.14],[x-flip*13,top+h*.34],[x+flip*11,top+h*.34],[x+flip*11,top+h*.53],[x-flip*5,top+h*.53],[x-flip*5,top+h*.77],[x+flip*4,top+h*.77],[x+flip*4,top+h*.9],[x,y]];
  const node=document.createElementNS('http://www.w3.org/2000/svg','svg');
  node.setAttribute('viewBox','0 0 '+b.width+' '+b.height);
  node.setAttribute('class','azg-lightning');node.setAttribute('aria-hidden','true');
  for(const cls of ['azg-lightning-halo','azg-lightning-shell','azg-lightning-core']){
   const path=document.createElementNS(node.namespaceURI,'path');path.setAttribute('class',cls);path.setAttribute('d',line(...zigzag));node.append(path);
  }
  const marks=document.createElementNS(node.namespaceURI,'path');
  marks.setAttribute('d',line([x-14,y-8],[x-10,y-5])+' '+line([x+10,y-5],[x+14,y-8])+' '+line([x-7,y+2],[x-16,y+4])+' '+line([x+7,y+2],[x+16,y+4]));
  marks.setAttribute('class','azg-lightning-bits');node.append(marks);pit.append(node);return node;
 }
 function play(guardian,target){
  if(media?.matches||!guardian?.isConnected||!target?.isConnected)return false;
  const img=guardian.querySelector('img');
  if(!img)return false;
  stop();const gesture=revision;
  const fallback={name:target.dataset.rider,rect:target.getBoundingClientRect()};
  void prep(guardian).then(source=>{
   if(!source||revision!==gesture||media?.matches||!guardian.isConnected)return;
   const start=performance.now();
   const theImage=img.getBoundingClientRect(),container=guardian.getBoundingClientRect();
   const unit=Math.min(theImage.width/80,theImage.height/112);
   if(unit<=0)return;
   const width=unit*80,height=unit*112;
   const left=theImage.left+(theImage.width-width)/2,top=theImage.bottom-height;
   const svg=document.importNode(source,true);
   svg.classList.add('azg-overlay');
   svg.setAttribute('aria-hidden','true');
   svg.style.cssText='left:'+(left-container.left)+'px;top:'+(top-container.top)+'px;width:'+width+'px;height:'+height+'px';
   const r=Object.fromEntries(parts.map(p=>[p,svg.querySelector('[data-azg="'+p+'"]')]));
   r.staff.setAttribute('display','none');
   // Retain the actual head, feet and torso. Only replace the side arms.
   const clip=document.createElementNS(svg.namespaceURI,'clipPath'),rect=document.createElementNS(svg.namespaceURI,'rect');
   clip.id='azg-torso-'+gesture;rect.setAttribute('x','24');rect.setAttribute('width','32');rect.setAttribute('height','112');clip.append(rect);svg.prepend(clip);
   r['idle-arms'].setAttribute('clip-path','url(#'+clip.id+')');
   for(const part of ['leg-links','boots','tunic','staff'])svg.querySelector('[data-azg="'+part+'"]')?.setAttribute('display','none');
   r.rig.removeAttribute('display');
   guardian.append(svg);
   guardian.classList.add('azg-moving');
   const state={guardian,svg,raf:null,bolt:null,flashed:false};
   active=state;cue('raise');
   const xform=(name,txt)=>r[name].setAttribute('transform',txt);
   function paint(now){
    if(active!==state)return;
    if(!guardian.isConnected){stop();return;}
    const ms=now-start,t=clamp(ms/DURATION,0,1);
    if(t>=1){
     state.svg.remove();state.guardian.classList.remove('azg-moving');
     state.end=setTimeout(()=>{if(active===state)stop()},Math.max(0,(state.boltAt??strikeAt)+BOLT_DURATION-ms));
     return;
    }
    const [crouch,lift,bow,spread,raised,handSpread]=interpolate(t);
    const upper=[Math.round(bow),Math.round(crouch*.55-lift)];
    xform('step',pos(...upper));
    for(const side of [-1,1]){
     const arm=side<0?'back':'lead';
     const shoulder=[40+side*13+upper[0],66+upper[1]];
     const elbow=[shoulder[0]+side*spread,shoulder[1]+5-raised*.51+(side<0?1.5:0)];
     const hand=[elbow[0]+side*handSpread,shoulder[1]-raised+(side<0?1:0)];
     const joint=[lerp(elbow[0],hand[0],.64),lerp(elbow[1],hand[1],.64)];
     r['arm-'+arm+'-b'].setAttribute('d',pixelLimb([shoulder,elbow,hand],11,10)+pixelRect(hand[0]-4,hand[1]-5,9,9));
     r['arm-'+arm+'-a'].setAttribute('d',pixelLimb([shoulder,elbow,hand],8,7));
     r[arm+'-guard'].setAttribute('d',pixelLimb([elbow,joint],7,6));
     r[side>0?'cuff':'back-cuff'].setAttribute('d',pixelLimb([joint,[lerp(elbow[0],hand[0],.86),lerp(elbow[1],hand[1],.86)]],6,5));
     if(side>0)xform('grip',pos(Math.round(hand[0]),Math.round(hand[1])));
     else r['back-fist'].setAttribute('d',pixelRect(hand[0]-3,hand[1]-4,6,7));
    }
    if(ms>=strikeAt&&!state.flashed){
     state.flashed=true;state.boltAt=ms;
     state.bolt=makeBolt(guardian.parentElement,target,fallback);cue('strike');
    }
    state.raf=requestAnimationFrame(paint);
   }
   paint(performance.now());
  });
  return true;
 }
 media?.addEventListener?.('change',()=>{if(media.matches)stop();});
 window.SanAztecGuardian=Object.freeze({prepare:prep,play,stop,duration:DURATION});
})();
