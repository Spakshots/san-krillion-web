/* A short tap acknowledgment, independent of navigation and audio. */
(()=>{
 'use strict';
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 let previous;
 document.addEventListener('click',event=>{
  const button=event.target.closest?.('#menu,.home-view .scene-under button,#info [data-menu],#info .menu-options summary,#info .dialog-close');
  if(!button||button.matches(':disabled,[aria-disabled="true"]')||motion.matches)return;
  const rect=button.getBoundingClientRect();
  if(!rect.width||!rect.height)return;
  if(button.id==='hear-trolley')button.animate([{scale:1},{scale:1.13,offset:.35},{scale:1}],{duration:235,easing:'cubic-bezier(.18,.78,.24,1)'});
  requestAnimationFrame(()=>{
   previous?.remove();
   const bubble=document.createElement('span');
   previous=bubble;
   bubble.className='sk-menu-pop';
   bubble.setAttribute('aria-hidden','true');
   bubble.style.cssText=`left:${rect.left+rect.width/2}px;top:${rect.top+rect.height/2}px;width:${rect.width+12}px;height:${rect.height+8}px`;
   let surface=document.body;
   if(typeof bubble.showPopover==='function'){
    bubble.setAttribute('popover','manual');
    surface.append(bubble);
    try{bubble.showPopover()}catch{bubble.removeAttribute('popover');(document.querySelector('dialog[open]')||surface).append(bubble)}
   }else (document.querySelector('dialog[open]')||surface).append(bubble);
   const puff=bubble.animate([
    {transform:'translate(-50%,-50%) scale(.84)',opacity:.9},
    {transform:'translate(-50%,-50%) scale(1.07)',opacity:.78,offset:.29},
    {transform:'translate(-50%,-50%) scale(1.27)',opacity:0}
   ],{duration:265,easing:'cubic-bezier(.2,.66,.27,1)',fill:'forwards'});
   const clear=()=>{bubble.remove();if(previous===bubble)previous=null};
   puff.onfinish=clear;puff.oncancel=clear;
  });
 },true);
})();
