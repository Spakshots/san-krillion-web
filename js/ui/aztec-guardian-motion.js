/* Render an articulated guardian pose independent of the game/room clock. */
(() => {
 'use strict';
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const DURATION=790, strikeAt=410;
 const parts=Object.freeze([
  'step','legs','idle-arms','rig','rear-leg','front-leg','rear-foot','front-foot','tunic',
  'arm-back-b','arm-back-a','arm-lead-b','arm-lead-a','cuff','staff','shaft-shadow','shaft','tip','tip-edge','grip'
 ]);
 const templates=new Map();
 let active=null, revision=0;
 const n=x=>Math.round(x*4)/4;
 const pos=(x,y)=>'translate('+n(x)+' '+n(y)+')';
 const line=(...ps)=>ps.map(([x,y],i)=>(i?'L':'M')+n(x)+' '+n(y)).join(' ');
 const lerp=(a,b,t)=>a+(b-a)*t;
 const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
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
  cancelAnimationFrame(active.raf);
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
  stop();const gesture=revision,start=performance.now();
  const fallback={name:target.dataset.rider,rect:target.getBoundingClientRect()};
  void prep(guardian).then(source=>{
   if(!source||revision!==gesture||media?.matches||!guardian.isConnected)return;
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
   r.legs.setAttribute('display','none');
   r['idle-arms'].setAttribute('display','none');
   r.rig.removeAttribute('display');
   guardian.append(svg);
   guardian.classList.add('azg-moving');
   const state={guardian,svg,raf:null,bolt:null,flashed:false};
   active=state;
   const xform=(name,txt)=>r[name].setAttribute('transform',txt);
   const draw=(name,...xs)=>r[name].setAttribute('d',line(...xs));
   function paint(now){
    if(active!==state)return;
    if(!guardian.isConnected){stop();return;}
    const ms=now-start,t=clamp(ms/DURATION,0,1);
    if(t>=1){stop();return;}
    const [crouch,lift,bow,spread,raised,handSpread]=interpolate(t);
    // Feet stay planted; knees and shoulders move about their own joints.
    const hips=[40+bow,84+crouch];
    const upper=[bow, crouch*.55-lift];
    const footA=[29,98],footB=[51,98];
    const jointA=[lerp(footA[0],hips[0]-6,.48)-2,91+crouch*.26];
    const jointB=[lerp(footB[0],hips[0]+6,.4)+2,91+crouch*.26];
    xform('step',pos(...upper)+' rotate('+n(bow*1.3)+' 40 66)');
    xform('tunic',pos(...hips)+' rotate('+n(bow)+')');
    draw('rear-leg',[hips[0]-6,hips[1]+3],jointA,footA);
    draw('front-leg',[hips[0]+6,hips[1]+3],jointB,footB);
    xform('rear-foot',pos(...footA));xform('front-foot',pos(...footB));
    for(const side of [-1,1]){
     const arm=side<0?'back':'lead';
     const shoulder=[40+side*13+upper[0],66+upper[1]];
     const elbow=[shoulder[0]+side*spread,shoulder[1]+6-raised*.51+(side<0?1.5:0)];
     const hand=[elbow[0]+side*handSpread,shoulder[1]-raised+(side<0?1:0)];
     for(const color of ['a','b'])draw('arm-'+arm+'-'+color,shoulder,elbow,hand);
     if(side>0){draw('cuff',[lerp(elbow[0],hand[0],.76),lerp(elbow[1],hand[1],.76)],hand);xform('grip',pos(...hand));}
    }
    if(ms>=strikeAt&&!state.flashed){
     state.flashed=true;
     state.bolt=makeBolt(guardian.parentElement,target,fallback);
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
