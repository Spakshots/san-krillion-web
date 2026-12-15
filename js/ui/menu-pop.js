/* Move only label text; keep button size, icons, audio and action timing fixed. */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const scope='#menu,.home-view .scene-under button,#info [data-menu],#info .menu-options summary';
 const pressed=new WeakMap();
 function jiggle(control){
  for(const part of [...control.childNodes]){
   if(part.nodeType!==Node.TEXT_NODE||!part.data.trim())continue;
   const [,space,content,end]=part.data.match(/^(\s*)(.*?)(\s*)$/s);
   const label=document.createElement('sk-menu-label');
   label.className='sk-menu-label';label.textContent=content;
   part.replaceWith(space,label,end);
  }
  for(const label of control.querySelectorAll(':scope > .sk-menu-label')){
   label.getAnimations().forEach(animation=>animation.cancel());
   label.animate([
    {transform:'scale(1.13)',offset:0},
    {transform:'scale(.95)',offset:.48},
    {transform:'scale(1.045)',offset:.75},
    {transform:'scale(1)',offset:1}
   ],{duration:235,easing:'ease-out'});
  }
 }
 function controlFor(event){
  const control=event.target.closest?.(scope);
  return control&&!control.matches(':disabled,[aria-disabled="true"]')?control:null;
 }
 document.addEventListener('pointerdown',event=>{
  if(reduce.matches||!event.isPrimary||event.button!==0)return;
  const control=controlFor(event);if(!control)return;
  pressed.set(control,performance.now());jiggle(control);
 },true);
 document.addEventListener('click',event=>{
  if(reduce.matches)return;
  const control=controlFor(event);if(!control)return;
  const tapped=pressed.get(control);
  pressed.delete(control);
  if(event.detail===0||tapped===undefined||performance.now()-tapped>280)jiggle(control);
 },true);
})();
