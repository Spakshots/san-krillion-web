/* Aztec arena-only synth cues. No external samples, playback loops, or stored volume. */
(() => {
 'use strict';
 const preferenceKey='mesa-rare-v2';
 const supports=document.addEventListener;
 if(!supports)return;
 let audio=null,trackBus=null,pulse=null;
 let previous=0,lastTrack=-Infinity;
 const counted=new Set(),played=new Set();
 const liveTrack=new Set();
 const recentAudio=Object.create(null);
 const clamp=(x,min=0,max=1)=>Math.max(min,Math.min(max,x));
 const smooth=x=>{const t=clamp(x);return t*t*(3-2*t)};
 function soundEnabled(){
  try{
   const pref=JSON.parse(localStorage.getItem(preferenceKey)||'null')?.prefs;
   return pref?.sound!==false&&pref?.soundMode!=='off';
  }catch{return true}
 }
 function mark(kind){document.documentElement.dataset.azArenaCue=kind}
 function arm(event){
  if(!event.isTrusted||!event.target?.closest?.('#az-modal,.az-launch,#az-arena'))return;
  armTrackContext();
 }
 function armTrackContext(){
  if(!soundEnabled())return;
  try{
   const Context=window.AudioContext||window.webkitAudioContext;
   if(!Context)return;
   audio ||= new Context();
   if(audio.state!=='running')void audio.resume().catch(()=>{});
  }catch{}
 }
 document.addEventListener('pointerdown',arm,{capture:true,passive:true});
 document.addEventListener('keydown',arm,{capture:true});
 function remember(set,key){
  if(set.has(key))return false;
  set.add(key);
  if(set.size>64)set.delete(set.values().next().value);
  return true;
 }
 function usable(){return audio?.state==='running'&&soundEnabled()&&!document.hidden}
 function createSound(seconds,form){
  const b=audio.createBuffer(1,Math.ceil(audio.sampleRate*seconds),audio.sampleRate),v=b.getChannelData(0);
  for(let i=0;i<v.length;i++){
   const t=i/audio.sampleRate;
   const edge=Math.min(1,t/.0025)*Math.min(1,Math.max(0,(seconds-t)/.035));
   v[i]=edge*form(t,i);
  }
  return b;
 }
 const s=(hz,t)=>Math.sin(2*Math.PI*hz*t);
 function makeTrack(){
  let dust=0;
  return createSound(.125,(t,i)=>{
   const grit=((Math.imul(i+1879,1664525)>>>16)&255)/127.5-1;
   dust=(dust+grit*.29)/1.37;
   const knock=(f,size,off)=>{const q=t-off;return q<=0?0:size*Math.min(1,q/.004)*(s(f,q)+.23*s(f*2.29,q))*Math.exp(-q/.032)};
   return knock(159,.32,0)+knock(221,.21,.041)+s(691,t)*.17*Math.exp(-t/.016)+dust*.24*Math.exp(-t/.037);
  });
 }
 function trackOutput(){
  if(trackBus)return trackBus;
  trackBus=audio.createGain();trackBus.gain.value=1;trackBus.connect(audio.destination);return trackBus;
 }
 function clipTrack(buffer,level,rate){
  const source=audio.createBufferSource(),gain=audio.createGain();
  source.buffer=buffer;source.playbackRate.value=rate;gain.gain.value=level;
  source.connect(gain).connect(trackOutput());liveTrack.add(source);
  source.onended=()=>{liveTrack.delete(source);source.disconnect();gain.disconnect()};
  source.start(audio.currentTime+.004);
 }
 function stopTrackSources(){
  if(!trackBus||!audio)return;
  const own=trackBus;trackBus=null;
  const ending=[...liveTrack];liveTrack.clear();
  try{
   const at=audio.currentTime;
   own.gain.cancelScheduledValues(at);own.gain.setTargetAtTime(0,at,.009);
   for(const source of ending){try{source.stop(at+.033)}catch{}}
   setTimeout(()=>own.disconnect(),80);
  }catch{}
 }
 function stopTravel(){
  previous=0;lastTrack=-Infinity;stopTrackSources();
 }
 function travel(progress,returning=false){
  if(!Number.isFinite(progress))return;
  const p=clamp(progress);
  if(p+.15<previous)stopTravel();
  previous=p;
  if(!usable()){stopTrackSources();return}
  if(p>=.97){stopTrackSources();return}
  const now=audio.currentTime;
  const acceleration=smooth(p/(returning?.32:.54));
  const braking=1-smooth((p-(returning?.62:.79))/(returning?.36:.2));
  const pace=acceleration*braking,interval=.342-.221*pace;
  if(now-lastTrack<interval)return;
  lastTrack=now;pulse ||= makeTrack();
  const rate=.84+.26*pace+Math.sin(now*4)*.035;
  clipTrack(pulse,.105+.087*pace,rate);
 }
 function tones(notes){
  const group=audio.createGain();group.gain.value=.43;group.connect(audio.destination);
  const start=audio.currentTime+.006;
  let end=0;
  for(const [freq,delay,amp,dur,shape='sine',endHz=freq] of notes){
   const node=audio.createOscillator(),g=audio.createGain(),time=start+delay;
   node.frequency.setValueAtTime(freq,time);
   if(endHz!==freq)node.frequency.exponentialRampToValueAtTime(endHz,time+dur);
   node.type=shape;g.gain.value=.0001;g.gain.setValueAtTime(.0001,time);
   g.gain.exponentialRampToValueAtTime(amp,time+.009);
   g.gain.exponentialRampToValueAtTime(.0001,time+dur);
   node.connect(g).connect(group);node.start(time);node.stop(time+dur+.010);end=Math.max(end,delay+dur);
  }
  setTimeout(()=>group.disconnect(),Math.round(1000*(end+.055)));
 }
 function countdown(digit,key='match'){
  const value=Number(digit);
  if(!Number.isInteger(value)||value<1||value>5||!remember(counted,String(key)+':'+value)||!usable())return;
  try{
   const pitch=[0,587,523,466,415,370][value];
   tones([[pitch,0,.105,.116,'triangle'],[pitch*1.5,.009,.038,.14]]);
   mark('countdown-'+value);
  }catch{}
 }
 const positive={
  peel:[[246.94,0,.071,.235,'sine',392],[440,.071,.054,.226,'sine',523],[659.25,.12,.043,.166]],
  dock:[[220,0,.073,.20],[293.66,.055,.063,.23],[369.99,.10,.049,.23]],
  join:[[392,0,.095,.15,'triangle'],[523.25,.064,.092,.206],[783.99,.112,.056,.18]],
  'join-brake':[[330,0,.055,.19,'triangle',99],[880,.013,.026,.145,'triangle',168]],
  ready:[[349.23,0,.07,.16],[523.25,.062,.066,.17]],
  urgent:[[294,0,.066,.082,'triangle',227],[350,.012,.018,.07]],
  deny:[[232,0,.063,.096,'triangle',171],[154,.041,.031,.115]],
  timeout:[[145,0,.09,.21,'triangle',70],[103,.032,.04,.19]],
  pass:[[493.88,0,.085,.095],[659.25,.045,.069,.135]],
  knockout:[[229,.0,.056,.08,'triangle',169],[134,.027,.038,.104,'sine',97]],
  bonus:[[392,0,.1,.15],[523.25,.065,.09,.20],[783.99,.129,.095,.265]],
  win:[[293.66,0,.083,.27],[440,.067,.077,.25],[587.33,.128,.075,.24],[880,.19,.052,.22]]
 };
 function play(kind,eventKey){
  if(!Object.hasOwn(positive,kind)||!usable())return;
  if((kind==='win'||kind==='pass'||kind==='bonus')&&document.querySelector('.az-guardian.azg-moving'))return;
  if((kind==='pass'||kind==='bonus')&&document.querySelector('.azg-lightning'))return;
  if(eventKey!=null&&!remember(played,kind+':'+eventKey))return;
  const now=audio.currentTime;
  if(now-(recentAudio[kind]??-Infinity)<.12)return;
  recentAudio[kind]=now;
  try{tones(positive[kind]);mark(kind)}catch{}
 }
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopTrackSources()});
 window.addEventListener('storage',event=>{if(event.key===preferenceKey&&!soundEnabled())stopTravel()});
 function armBrake(){
  if(soundEnabled()&&typeof MesaSfx!=='undefined')MesaSfx.arm();
 }
 function brake(key){
  if(!soundEnabled()||document.hidden)return;
  if(typeof MesaSfx!=='undefined'){
   if(!remember(played,'join-brake:'+key))return;
   document.dispatchEvent(new Event('san-aztec-specific-cue'));
   MesaSfx.play('brake');mark('join-brake');
  }else play('join-brake',key);
 }
 let scoreTrackFrame=0;
 function scoreRide(duration,returning,active){
  if(scoreTrackFrame){cancelAnimationFrame(scoreTrackFrame);scoreTrackFrame=0;stopTravel()}
  if(!Number.isFinite(duration)||duration<50||!soundEnabled()||document.hidden)return;
  armTrackContext();stopTravel();
  const started=performance.now();
  function tick(now){
   if(!active()||document.hidden||!soundEnabled()||now-started>=duration){
    scoreTrackFrame=0;stopTravel();return;
   }
   travel(Math.max(0,(now-started)/duration),returning);
   scoreTrackFrame=requestAnimationFrame(tick);
  }
  scoreTrackFrame=requestAnimationFrame(tick);
 }
 window.SanAztecAudio=Object.freeze({travel,stopTravel,scoreRide,countdown,play,armBrake,brake,getContext:()=>audio});
})();
