/* Local cosmetic effect. Match state remains server-authoritative. */
(() => {
 'use strict';
 let anchor=null, lastKey=null, effect=null, timer=null;
 const stop=()=>{clearTimeout(timer);timer=null;effect?.remove();effect=null;};
 const clear=()=>{stop();anchor=null;lastKey=null;};
 const colors=['#ffe9a3','#eab46a','#70c6a2','#fff4c6','#45987c'];
 const media=window.matchMedia?.('(prefers-reduced-motion: reduce)');
 function play(arena,seat,matchKey){
  if(!arena?.isConnected||!seat?.isConnected||!arena.contains(seat)||matchKey==null)return false;
  const key=String(matchKey);
  if(anchor===arena&&lastKey===key)return false;
  const area=arena.getBoundingClientRect(),rider=seat.getBoundingClientRect();
  if(area.width<=0||area.height<=0||rider.width<=0||rider.height<=0)return false;
  stop();anchor=arena;lastKey=key;
  // The static winner cue is CSS on the real seat, so it remains aligned after resize.
  if(media?.matches)return true;
  const stage=document.createElement('div');
  stage.className='az-win-fx';stage.setAttribute('aria-hidden','true');
  const x=100*(rider.left+0.5*rider.width-area.left)/area.width;
  const y=100*(rider.bottom-area.top)/area.height;
  stage.style.setProperty('--az-win-x',x+'%');stage.style.setProperty('--az-win-y',y+'%');
  stage.style.setProperty('--az-win-scale',String(Math.max(.66,Math.min(1.14,rider.width/100))));
  const parts=['az-win-column','az-win-ring','az-win-ring az-win-ring--echo','az-win-crown'];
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
