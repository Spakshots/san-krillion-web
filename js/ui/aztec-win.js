/* Local cosmetic effect. Match state remains server-authoritative. */
(() => {
 'use strict';
 let anchor=null, lastKey=null, effect=null, timer=null, crowned=null;
 const stop=()=>{clearTimeout(timer);timer=null;effect?.remove();effect=null;};
 const clear=()=>{stop();crowned?.remove();crowned=null;anchor=null;lastKey=null;};
 const colors=['#ffe9a3','#eab46a','#70c6a2','#fff4c6','#45987c'];
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 const crownArt='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 15 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="#4a2c30" d="M0 2h4v2h1V2h1V0h3v2h1v2h1V2h4v4h-1v2h-1v2H2V8H1V6H0z"/><path fill="#e8a85a" d="M1 3h2v2h3V3h1V1h1v2h1v2h3V3h2v3h-1v2H2V6H1z"/><path fill="#ffe38c" d="M2 4h1v2h3V4h1V2h1v2h1v2h3V4h1v3H2z"/><path fill="#ffefb1" d="M2 7h11v1H2zM7 2h1v1H7z"/><path fill="#be774c" d="M3 8h9v1H3z"/><path fill="#386451" d="M7 4h1v1h1v2H6V5h1z"/><path class="az-win-crown-gem" fill="#c2f4ab" d="M7 5h1v1H7z"/></svg>';
 function crownSeat(seat,animate){
  if(crowned?.parentElement===seat)return;
  crowned?.remove();
  const crown=document.createElement('span');
  crown.className='az-win-worn-crown'+(animate?' az-win-worn-crown--new':'');
  crown.setAttribute('aria-hidden','true');crown.innerHTML=crownArt;
  seat.append(crown);crowned=crown;
 }
 function play(arena,seat,matchKey){
  if(!arena?.isConnected||!seat?.isConnected||!arena.contains(seat)||matchKey==null)return false;
  const key=String(matchKey);
  const repeated=anchor===arena&&lastKey===key;
  crownSeat(seat,!repeated&&!media?.matches);
  if(repeated)return false;
  stop();anchor=arena;lastKey=key;
  const area=arena.getBoundingClientRect(),rider=seat.getBoundingClientRect();
  if(area.width<=0||area.height<=0||rider.width<=0||rider.height<=0)return true;
  // The static winner cue is CSS on the real seat, so it remains aligned after resize.
  if(media?.matches)return true;
  const stage=document.createElement('div');
  stage.className='az-win-fx';stage.setAttribute('aria-hidden','true');
  const x=100*(rider.left+0.5*rider.width-area.left)/area.width;
  const y=100*(rider.bottom-area.top)/area.height;
  stage.style.setProperty('--az-win-x',x+'%');stage.style.setProperty('--az-win-y',y+'%');
  stage.style.setProperty('--az-win-scale',String(Math.max(.66,Math.min(1.14,rider.width/100))));
  const parts=['az-win-column','az-win-ring','az-win-ring az-win-ring--echo'];
  for(const name of parts){const element=document.createElement('i');element.className=name;stage.append(element);}
  for(let i=0;i<24;i++){
   const flake=document.createElement('i');
   const a=i*2.3999632297;
   const spread=28+((i*23)%64);
   flake.className='az-win-flake';
   flake.style.setProperty('--dx',Math.round(Math.cos(a)*spread)+'px');
   flake.style.setProperty('--dy',Math.round(-42-Math.abs(Math.sin(a))*92)+'px');
   flake.style.setProperty('--side',Math.round(Math.cos(a)*spread*1.3)+'px');
   flake.style.setProperty('--drop',(12+(i*12)%36)+'px');
   flake.style.setProperty('--size',(i%5===0?6:i%3===0?5:3)+'px');
   flake.style.setProperty('--tone',colors[i%colors.length]);
   flake.style.setProperty('--wait',((i*19)%260)+'ms');
   flake.style.setProperty('--twist',((i%2?-1:1)*(25+(i*13)%74))+'deg');
   stage.append(flake);
  }
  arena.append(stage);effect=stage;
  timer=setTimeout(()=>{if(effect===stage)stop();},2000);
  return true;
 }
 media?.addEventListener?.('change',e=>{if(e.matches)stop();});
 window.SanAztecWin=Object.freeze({play,clear});
})();
