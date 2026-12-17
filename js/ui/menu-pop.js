/* Move only label text; keep button size, icons, audio and action timing fixed. */
(()=>{
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const scope='button,summary,input[type=button],input[type=submit],a.btn,a.az-btn,a.az-launch,a.az-back,[role=button]';
 const pressed=new WeakMap(),visuals=new WeakMap();
 let standaloneCue=0;
 document.addEventListener('san-aztec-specific-cue',()=>{standaloneCue++});
 function jiggle(control){
  if(control.matches('#leaderboard > summary'))return;
  for(const part of [...control.childNodes]){
   if(part.nodeType!==Node.TEXT_NODE||!part.data.trim())continue;
   const [,space,content,end]=part.data.match(/^(\s*)(.*?)(\s*)$/s);
   const label=document.createElement('sk-menu-label');
   label.className='sk-menu-label';label.textContent=content;
   part.replaceWith(space,label,end);
  }
  let labels=[...control.querySelectorAll(':scope > .sk-menu-label')];
  if(!labels.length){
   const label=control.querySelector(':scope > span:not([aria-hidden="true"])')||control.querySelector(':scope > img,:scope > svg');
   if(label)labels=[label];
  }
  if(!labels.length&&control.matches('input[type="button"],input[type="submit"]'))labels=[control];
  for(const label of labels){
   visuals.get(label)?.cancel();
   if(label.animate)visuals.set(label,label.animate([
    {scale:1.13,offset:0},
    {scale:.95,offset:.48},
    {scale:1.045,offset:.75},
    {scale:1,offset:1}
   ],{duration:210,easing:'ease-out'}));
  }
 }
 function controlFor(event){
  const control=event.target.closest?.(scope);
  return control&&!control.matches(':disabled,[aria-disabled="true"],[inert] *')?control:null;
 }
 document.addEventListener('pointerdown',event=>{
  if(!event.isTrusted||reduce.matches||!event.isPrimary||event.button!==0)return;
  const control=controlFor(event);if(!control)return;
  pressed.set(control,performance.now());jiggle(control);
 },true);
 document.addEventListener('click',event=>{
  if(!event.isTrusted)return;
  const control=controlFor(event);if(!control)return;
  if(control.matches('a')&&(event.button!==0||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey))return;
  if(document.body.classList.contains('az-standalone')&&typeof MesaSfx!=='undefined'){
   let sound=true;
   try{const p=JSON.parse(localStorage.getItem('mesa-rare-v2')||'null')?.prefs;sound=p?.sound!==false&&p?.soundMode!=='off'}catch{}
   if(sound){
    const before=standaloneCue;MesaSfx.arm();
    setTimeout(()=>{if(before===standaloneCue)MesaSfx.play('menu-click')},0);
   }
  }
  if(reduce.matches)return;
  const tapped=pressed.get(control);
  pressed.delete(control);
  if(event.detail===0||tapped===undefined||performance.now()-tapped>280)jiggle(control);
 },true);
})();
