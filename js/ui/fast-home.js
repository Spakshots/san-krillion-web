/* Render the title and let parties open before downloading the large Daily banks. */
(() => {
 'use strict';
 const main=document.getElementById('main'), shell=main?.querySelector('[data-fast-home]');
 const manifest=document.getElementById('daily-script-queue');
 if(!shell||!manifest)return;
 const credits=shell.querySelector('#rollover');
 const fromStorage=()=>{try{return JSON.parse(localStorage.getItem('mesa-rare-v2')||'{}')||{}}catch{return {}}};
 const user=fromStorage(), day=Mesa.routeDate(new Date(),location.origin!=='https://spakshots.github.io');
 const done=!!user.results?.[day], resume=user.pending?.day===day;
 const board=shell.querySelector('.board-button');
 board.textContent=done?'View today’s score':resume?'Resume daily':'Begin Ride';
 board.classList.toggle('board-ready',!done&&!resume);
 let work=null, action=null, failed=false, ready=false;
 let homeArrival=false, parking=null, queuedRide=false;
 function retryNote(){
  failed=true;credits.textContent='Couldn’t load the route. Refresh to try again.';
  if(homeArrival)MesaWorld.arrive();
  main.removeAttribute('aria-busy');
 }
 function load(){
  if(work)return work;
  main.setAttribute('aria-busy','true');
  const links=[...manifest.content.querySelectorAll('script[src]')].map(tag=>tag.getAttribute('src'));
  // Download and initialize Daily while the rider picks a name. The
  // canvas holds the trolley offscreen until JS is done with the route.
  work=Promise.all(links.map(src=>new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.async=false;
   script.onload=resolve;script.onerror=()=>reject(Error('Daily asset unavailable'));
   script.src=src;document.head.append(script);
  }))).then(()=>{
   if(main.contains(shell))throw Error('Daily did not mount');
   ready=true;main.removeAttribute('aria-busy');
   if(homeArrival){
    parking=waitForNamePrompt().then(()=>MesaWorld.arrive(()=>{
     const pref=fromStorage().prefs;
     if(pref?.sound!==false&&pref?.soundMode!=='off'&&!document.querySelector('dialog[open]'))MesaSfx.play('arrive');
    }));
    if(action){
     const button=main.querySelector('#board-form .board-button');
     if(button&&queuedRide)button.textContent='Boarding…';
    }
   }
   const proceed=()=>{
    parking=null;
    const next=action;action=null;
    if(next&&!document.querySelector('#az-modal[open]')&&document.body.classList.contains('home-view'))next();
   };
   if(parking)parking.then(proceed);else proceed();
  }).catch(retryNote);
  return work;
 }
 Object.defineProperty(globalThis,'SanBootDaily',{value:Object.freeze({load,homeArrival:()=>homeArrival})});
 function request(next){
  if(failed){location.reload();return}
  action=next;
  if(user.prefs?.sound!==false&&user.prefs?.soundMode!=='off')MesaSfx.arm();
  credits.textContent='Loading your route…';
  void load();
 }
 function onClick(e){
  if(ready||!main.contains(shell))return;
  const t=e.target.closest?.('button,a');if(!t)return;
  if(t.matches('.az-launch')){action=null;return;}
  if(t.id==='home')return;
  if(t.id==='menu'||t.id==='sources'||t.id==='help'){
   e.preventDefault();e.stopImmediatePropagation();request(()=>document.getElementById(t.id)?.click());return;
  }
  if(!shell.contains(t)||t===board)return;
  if(t.id==='hear-trolley'){
   e.preventDefault();e.stopImmediatePropagation();
   MesaSfx.play('hear-trolley');if(!homeArrival)MesaWorld.arrive();return;
  }
  if(t.dataset.go){
   e.preventDefault();e.stopImmediatePropagation();
   request(()=>main.querySelector(`[data-go="${t.dataset.go}"]`)?.click());
  }
 }
 document.addEventListener('click',e=>{
  if(e.target.closest?.('.az-launch'))action=null;
  onClick(e);
 },true);
 document.addEventListener('submit',e=>{
  if(!ready||!parking||e.target?.id!=='board-form')return;
  e.preventDefault();e.stopImmediatePropagation();
  action=()=>document.getElementById('board-form')?.requestSubmit();
  const button=e.target.querySelector('.board-button');
  if(button)button.textContent='Boarding…';
 },true);
 shell.querySelector('#board-form').addEventListener('submit',e=>{
  e.preventDefault();queuedRide=true;request(()=>document.getElementById('board-form')?.requestSubmit());
 });
 // Let the scene, typography and controls reach their first paint before background warmup.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const invite=new URL(location.href).searchParams;
 if(!reduced&&!invite.has('code')&&!invite.has('aztec')){
  homeArrival=true;MesaWorld.holdArrival();
 }
 // The first frame is for the homepage; the next starts loading the route.
 const nameDialog=document.getElementById('first-rider');
 function waitForNamePrompt(){
  if(!nameDialog?.open)return Promise.resolve();
  // Keep the trolley offscreen while the player is typing. Give the
  // browser a paint to remove the modal backdrop before it rolls in.
  return new Promise(resolve=>nameDialog.addEventListener('close',()=>{
   requestAnimationFrame(()=>requestAnimationFrame(resolve));
  },{once:true}));
 }
 const validName=n=>/^[A-Za-z0-9][A-Za-z0-9 _-]{1,38}[A-Za-z0-9]$/.test(String(n||''));
 function offerName(){
  const snapshot=fromStorage();
  if(!nameDialog||!main.contains(shell)||document.querySelector('dialog[open]')||
     invite.has('code')||invite.has('aztec')||
     validName(snapshot.prefs?.rider)||validName(snapshot.prefs?.call)||
     snapshot.pending||Object.keys(snapshot.results||{}).length)return;
  try{
   if(sessionStorage.getItem('sk-first-rider-offered'))return;
   sessionStorage.setItem('sk-first-rider-offered','1');
  }catch{}
  nameDialog.showModal();
  const field=document.getElementById('first-call-sign');
  if(matchMedia('(any-pointer: coarse)').matches)document.getElementById('first-rider-title').focus({preventScroll:true});
  else field.focus({preventScroll:true});
 }
 nameDialog?.querySelector('#first-rider-later').addEventListener('click',()=>nameDialog.close());
 nameDialog?.querySelector('#first-rider-form').addEventListener('submit',event=>{
  event.preventDefault();
  const field=document.getElementById('first-call-sign'),name=field.value.trim();
  if(!validName(name)){field.reportValidity();return}
  const snapshot=fromStorage();
  if(!snapshot.results||typeof snapshot.results!=='object')snapshot.results={};
  snapshot.prefs={...snapshot.prefs,rider:name,call:name};
  try{localStorage.setItem('mesa-rare-v2',JSON.stringify(snapshot))}catch{}
  window.dispatchEvent(new CustomEvent('sk-first-rider-saved',{detail:name}));
  nameDialog.close();
 });
 let warming=false;
 function warm(){
  if(document.hidden||warming)return;
  warming=true;
  requestAnimationFrame(()=>requestAnimationFrame(()=>{
   if(document.hidden){warming=false;return}
   offerName();
   void load();
  }));
 }
 document.addEventListener('visibilitychange',warm);
 warm();
})();
