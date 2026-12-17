/* The match still owns hearts; this draws a grounded, non-graphic knockout. */
(() => {
 'use strict';
 const media=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
 const seen=new WeakMap();
 const LAND_MS=340, FINISH_MS=675;
 let current=null;
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 44" shape-rendering="crispEdges">'+"<path fill=\"#1a1722\" d=\"M4 37h24v2h4v4H0v-4h4z\"/><path fill=\"#65504e\" d=\"M6 34h20v2h4v4h-5v2H7v-2H2v-4h4z\"/><path fill=\"#9a7662\" d=\"M7 34h18v1h3v2H4v-2h3z\"/><path fill=\"#473b46\" d=\"M3 38h10v3H7v-1H3zm15 0h11v2h-5v1h-6z\"/><path fill=\"#c49371\" d=\"M7 38h3v1H7zm14 0h4v1h-4z\"/><path class=\"gem\" fill=\"#81d4a9\" d=\"M14 38h4v1h1v1h-1v1h-4v-1h-1v-1h1z\"/>\n"+'<g class="az-ko-body">'+"<path fill=\"#24202b\" d=\"M9 7h11v3h3v11h-2v2h3v9h-4v4h-7v-4H8v-8h2v-3H7V11h2z\"/>\n<path class=\"flag\" fill=\"#528e7b\" d=\"M7 13v-3H5V7h2V5h3v1h2V3h3v3h2V4h3v3h2v4z\"/><path fill=\"#9bd1a4\" d=\"M13 4h2v5h-2zm5 1h2v4h-2z\"/>\n<path fill=\"#c88558\" d=\"M10 13h10v2h2v4h-2v3h-9v-2H9v-5h1z\"/><path fill=\"#a65f49\" d=\"M18 14h2v3h2v2h-2v3h-3z\"/><path fill=\"#201d28\" d=\"M12 16h2v1h-2zm6 0h2v1h-2z\"/>\n<path fill=\"#f0b96a\" d=\"M9 10h13v2H9zm1 9h2v3h-2zm10 0h2v3h-2z\"/><path fill=\"#cc534d\" d=\"M10 23h12v8H10z\"/><path fill=\"#e4935f\" d=\"M8 25h3v5H8zm14 0h3v4h-3z\"/><path fill=\"#e0ac68\" d=\"M12 24h2v2h4v-2h2v4h-8zm-1 6h11v2H11z\"/><path fill=\"#b68061\" d=\"M12 32h3v3h-3zm6 0h3v3h-3z\"/>\n"+'</g><g class="az-ko-spear">'+"<path fill=\"#c59471\" d=\"M26 10h1v25h-1z\"/><path fill=\"#6cc5a4\" d=\"M26 3h1v2h1v2h1v3h-4V7h1z\"/><path fill=\"#bee8b0\" d=\"M26 6h1v4h-1z\"/><path fill=\"#bc5149\" d=\"M25 11h3v3h-3z\"/>"+'</g><g class="az-ko-dust"><rect x="6" y="32" width="2" height="1"/><rect x="10" y="30" width="1" height="2"/><rect x="18" y="32" width="1" height="1"/><rect x="22" y="29" width="2" height="2"/><rect x="27" y="32" width="2" height="1"/></g></svg>';
 function stop(){
  if(!current)return;
  const s=current;current=null;
  s.observer.disconnect();s.resize?.disconnect();clearTimeout(s.land);clearTimeout(s.end);
  s.seat?.classList.remove('az-knockout-active');s.fx.remove();
 }
 function play(pit,seat,key,onDrop){
  if(!pit?.isConnected||!seat?.classList.contains('is-out')||key==null)return false;
  const name=seat.dataset.rider;
  const initial=seat.querySelector('.az-rider')?.getBoundingClientRect();
  if(!initial?.width||!initial.height)return false;
  key=String(key);
  const keys=seen.get(pit)||new Set();
  if(keys.has(key))return false;
  keys.add(key);if(keys.size>256)keys.delete(keys.values().next().value);
  seen.set(pit,keys);
  stop();
  if(media?.matches)return true;
  const fx=document.createElement('div');
  fx.className='az-knockout-fx';fx.setAttribute('aria-hidden','true');fx.innerHTML=svg;
  const layer=pit.querySelector('.az-seats');
  const state={pit,seat:null,fx,observer:null,resize:null,land:null,end:null};
  current=state;
  const align=()=>{
   if(current!==state)return;
   if(!pit.isConnected){stop();return;}
   const byName=()=>Array.from((layer||pit).querySelectorAll('.az-seat')).find(el=>el.dataset.rider===name&&el.classList.contains('is-out'));
   const occupant=seat.isConnected&&pit.contains(seat)?seat:name?byName():null;
   const r=occupant?.querySelector('.az-rider')?.getBoundingClientRect()||initial;
   if(occupant!==state.seat){
    state.seat?.classList.remove('az-knockout-active');
    occupant?.classList.add('az-knockout-active');state.seat=occupant;
   }
   const p=pit.getBoundingClientRect();
   fx.style.left=(r.left-p.left)+'px';fx.style.top=(r.top-p.top)+'px';
   fx.style.width=r.width+'px';fx.style.height=r.height+'px';
  };
  state.observer=new MutationObserver(align);
  if(layer)state.observer.observe(layer,{childList:true});
  if(typeof ResizeObserver==='function'){
   state.resize=new ResizeObserver(align);state.resize.observe(pit);
  }
  pit.append(fx);align();
  state.land=setTimeout(()=>{if(current===state&&typeof onDrop==='function')onDrop();},LAND_MS);
  state.end=setTimeout(()=>{if(current===state)stop();},FINISH_MS);
  return true;
 }
 media?.addEventListener?.('change',e=>{if(e.matches)stop();});
 globalThis.SanAztecKnockout=Object.freeze({play,stop,landMs:LAND_MS});
})();
