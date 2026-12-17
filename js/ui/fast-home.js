/* Render the title and let parties open before downloading the large Daily banks. */
(() => {
 'use strict';
 const main=document.getElementById('main'), shell=main?.querySelector('[data-fast-home]');
 const manifest=document.getElementById('daily-script-queue');
 if(!shell||!manifest)return;
 const credits=shell.querySelector('#rollover');
 const fromStorage=()=>{try{return JSON.parse(localStorage.getItem('mesa-rare-v2')||'{}')||{}}catch{return {}}};
 const user=fromStorage(), day=Mesa.cityDate();
 const done=!!user.results?.[day], resume=user.pending?.day===day;
 const board=shell.querySelector('.board-button');
 board.textContent=done?'View today’s score':resume?'Resume daily':'Begin Ride';
 board.classList.toggle('board-ready',!done&&!resume);
 let work=null, action=null, failed=false, ready=false;
 let homeArrival=false, parking=Promise.resolve();
 function retryNote(){
  failed=true;credits.textContent='Couldn’t load the route. Refresh to try again.';
  main.removeAttribute('aria-busy');
 }
 function load(){
  if(work)return work;
  main.setAttribute('aria-busy','true');
  const links=[...manifest.content.querySelectorAll('script[src]')].map(tag=>tag.getAttribute('src'));
  // Download while the rider picks a name. Let the intro finish before
  // evaluating the heavy scripts on the same thread that draws the trolley.
  const preloads=[];
  if(homeArrival){
   for(const src of links){
    const link=document.createElement('link');
    link.rel='preload';link.as='script';link.href=src;
    preloads.push(link);document.head.append(link);
   }
  }
  work=Promise.race([parking,new Promise(resolve=>setTimeout(resolve,3300))]).then(()=>Promise.all(links.map(src=>new Promise((resolve,reject)=>{
   const script=document.createElement('script');script.async=false;
   script.onload=resolve;script.onerror=()=>reject(Error('Daily asset unavailable'));
   script.src=src;document.head.append(script);
  })))).finally(()=>preloads.forEach(link=>link.remove())).then(()=>{
   if(main.contains(shell))throw Error('Daily did not mount');
   ready=true;main.removeAttribute('aria-busy');
   const next=action;action=null;
   if(next&&!document.querySelector('#az-modal[open]'))next();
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
   MesaSfx.play('hear-trolley');MesaWorld.arrive();return;
  }
  if(t.dataset.go){
   e.preventDefault();e.stopImmediatePropagation();
   request(()=>main.querySelector(`[data-go="${t.dataset.go}"]`)?.click());
  }
 }
 document.addEventListener('click',onClick,true);
 shell.querySelector('#board-form').addEventListener('submit',e=>{
  e.preventDefault();request(()=>document.getElementById('board-form')?.requestSubmit());
 });
 // Let the scene, typography and controls reach their first paint before background warmup.
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
 const invite=new URL(location.href).searchParams;
 if(!reduced&&!invite.has('code')&&!invite.has('aztec')&&!document.hidden&&!document.querySelector('#az-modal[open]')){
  homeArrival=true;parking=MesaWorld.arrive(()=>{const pref=fromStorage().prefs;if(pref?.sound!==false&&pref?.soundMode!=='off'&&!document.querySelector('dialog[open]'))MesaSfx.play('arrive');});
 }
 // The first frame is for the homepage; the next starts loading the route.
 const nameDialog=document.getElementById('first-rider');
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
