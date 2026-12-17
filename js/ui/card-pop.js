/* Short entrance motions for game tickets; never affect layout or game state. */
(() => {
 'use strict';
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 const moving=new Map();
 const shapes={
  ticket:{start:.93,overshoot:1.012,y:14,time:300},
  modal:{start:.945,overshoot:1.014,y:6,time:265},
  join:{start:.90,overshoot:1.035,y:7,time:290}
 };
 function stop(el){
  const old=moving.get(el);
  if(!old)return;
  moving.delete(el);old.cancel();
 }
 function play(el,kind='modal',delay=0){
  if(!el?.isConnected||!el.animate||reduced.matches||document.hidden)return;
  const s=shapes[kind]||shapes.modal;
  stop(el);
  const a=el.animate([
   {opacity:0,translate:'0 '+s.y+'px',scale:s.start},
   {opacity:1,translate:'0 -1px',scale:s.overshoot,offset:.73},
   {opacity:1,translate:'0 0',scale:1}
  ],{duration:s.time,delay,easing:'cubic-bezier(.19,.73,.29,1)',fill:'backwards'});
  moving.set(el,a);
  a.finished.then(()=>{if(moving.get(el)===a)moving.delete(el)},()=>{if(moving.get(el)===a)moving.delete(el)});
 }
 reduced.addEventListener?.('change',()=>{if(reduced.matches)[...moving.keys()].forEach(stop)});
 globalThis.SanCardPop=Object.freeze({play,stop});
})();
