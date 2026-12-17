/* One short, layout-neutral title-screen reveal, shared by Daily and Aztec. */
(() => {
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)'), storageKey='sk-title-return-v1';
 const running=new WeakMap();
 function mark(){try{sessionStorage.setItem(storageKey,String(Date.now()))}catch{}}
 function consume(){
  try{
   const since=Number(sessionStorage.getItem(storageKey)||0);sessionStorage.removeItem(storageKey);
   return since>0&&Date.now()-since<12000;
  }catch{return false}
 }
 function play(){
  const view=document.querySelector('#main .title-screen');
  if(!view||motion.matches||document.hidden||!view.animate)return false;
  const previous=running.get(view);
  previous?.forEach(animation=>animation.cancel());
  const sequence=[
   ['.scene-kicker',0],['.selectable-wordmark',68],['.scene-description',154],
   ['#board-form',209],['.az-launch',255],['.scene-under .scene-how',289],['.scene-credits',385]
  ];
  const anims=sequence.flatMap(([sel,delay])=>[...view.querySelectorAll(sel)].map((element,index)=>
   element.animate([
    {opacity:0,translate:'0 16px',scale:.855},
    {opacity:1,translate:'0 -3px',scale:1.058,offset:.64},
    {opacity:1,translate:'0 0',scale:1}
   ],{duration:345,delay:delay+index*23,easing:'cubic-bezier(.18,.71,.27,1)',fill:'backwards'})
  ));
  running.set(view,anims);
  return true;
 }
 motion.addEventListener?.('change',()=>{
  if(motion.matches)running.get(document.querySelector('#main .title-screen'))?.forEach(a=>a.cancel());
 });
 globalThis.SanHomeReturn=Object.freeze({play,mark,consume});
})();
