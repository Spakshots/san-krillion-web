/* Invite-code party UI. The server, not the browser, decides every move. */
(() => {
 'use strict';
 const api=new URL(globalThis.SAN_AZTEC_API || 'https://san-krillion-aztec.idealpark8192.chatgpt.site/api/aztec-party',location.href);
 const key='sk-aztec-party-v1', nameKey='sk-aztec-name-v1';
 const standalone=document.querySelector('#az-arena');
 const inUrl=new URL(location.href);
 const cleanCode=value=>String(value??'').toUpperCase().replace(/[^A-HJ-NP-Z0-9]/g,'').slice(0,6);
 const validCode=value=>/^(?:[A-HJ-NP-Z]{6}|[0-9]{2})$/.test(value);
 const invite=cleanCode(inUrl.searchParams.get('code')||inUrl.searchParams.get('aztec'));
 const modal=document.createElement('dialog');
 modal.id='az-modal';modal.className='az-modal az-page';
 modal.setAttribute('aria-labelledby','az-title');
 let arena=standalone;
 if(!arena){
  modal.innerHTML='<div id="az-arena" class="az-layout"><section class="az-control-rail" id="az-controls" aria-labelledby="az-title" tabindex="-1"></section><section class="az-courtyard" aria-label="Aztec Mode courtyard" hidden><div class="az-arena-mark" aria-hidden="true"><span>San Krillion</span><strong>Aztec Mode</strong><small>THE MESA ARENA</small></div><div class="az-pit"><div class="az-ring" aria-hidden="true"></div><div class="az-guardian"><img src="./assets/aztec/guardian.svg?v=3" alt="" width="160" height="224"></div><ul class="az-seats" aria-label="Riders in the courtyard"></ul></div></section></div>';
  arena=modal.querySelector('#az-arena');
 }else modal.append(arena);
 document.body.append(modal);
 const boardingMessage=document.createElement('p');
 boardingMessage.className='az-boarding-message';boardingMessage.setAttribute('role','status');
 boardingMessage.hidden=true;boardingMessage.textContent='Riders are on their way to the arena.';
 modal.append(boardingMessage);
 const countdownMessage=document.createElement('div');
 countdownMessage.className='az-start-countdown';countdownMessage.hidden=true;countdownMessage.setAttribute('aria-live','polite');
 countdownMessage.innerHTML='<span class="az-visually-hidden">Match starts in</span><strong>5</strong>';
 modal.append(countdownMessage);
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const COUNTDOWN_MS=5000,STRIKE_WINDUP_MS=350,BOLT_MS=1500;
 const snapshotTransport=new WeakMap();const SLOW_SNAPSHOT_MS=350,MAX_ESTIMATED_AGE_MS=1000;
 let guessHold=null,turnAnchor=null,timedSnapshot=null,snapshotAt=0,clockTicker=0,lastCountdownDigit='',prepClock=null,impact=null,impactTimer=0,seenCue='';
 let expiryProbe='',correction=null;
 let winCueTimer=0,seenWinCue='',focusedResultKey='',finishHold='',finishHoldTimer=0;
 let speechTimer=0,speechSending=false,queuedSpeech=null,localSpeech=null,speechSeq=Date.now();
 const $=(selector,base=document)=>base.querySelector(selector);
 const stored=(storage,k)=>{try{return storage===localStorage?localStorage.getItem(k):sessionStorage.getItem(k)}catch{return null}};
 const put=(storage,k,value)=>{try{value==null?storage.removeItem(k):storage.setItem(k,value)}catch{}};
 let session=null,room=null,dispatching=false,polling=false,pollId=null,epoch=0,phase='',lastSpeaker='',lastPrompt='',pageWasOpen=false,headingHome=false;
 let syncing=false,pendingSync=false,draftTurn=null,activePoll=null;
 try{const saved=JSON.parse(stored(sessionStorage,key)||'null');if(saved?.token&&saved?.code&&!saved.pending)session=saved;else if(saved?.pending)put(sessionStorage,key,null)}catch{}
 const turnDial=prefix=>`<div class="clock-dial" role="timer" aria-label="Seconds remaining"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"></circle><circle id="${prefix==='az'?'az-clock-ring':'az-watch-ring'}" class="clock-progress" cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="100"></circle></svg><span class="clock" id="${prefix==='az'?'az-turn-clock':'az-watch-clock'}">–</span></div>`;
 const panel=$('#az-controls');
 panel.innerHTML=`<header class="az-head"><a class="az-back" href="./" aria-label="San Krillion home"><img src="./assets/art/mark.svg" alt="" width="37" height="37"></a><p class="az-kicker">FRIENDS ONLY</p><h1 id="az-title" tabindex="-1">Aztec Arena</h1><img class="az-entry-mascot" src="./assets/aztec/guardian.svg?v=3" alt="" width="36" height="50"></header>
 <div class="az-body">
 <section class="az-entry" aria-label="Find your private party">
 <p>Timed San Krillion with friends.</p>
 <form id="az-entry-form">
 <label for="az-nickname">Nickname</label><input id="az-nickname" maxlength="40" required autocomplete="nickname" placeholder="Your name">
 <div class="az-joingroup"><label class="az-join-label" for="az-code">Invite code<input id="az-code" autocapitalize="characters" maxlength="6" spellcheck="false" autocomplete="off" placeholder="2-digit code"></label>
 <button class="az-btn az-btn--bright" type="submit">Join party</button></div>
 <button class="az-btn" id="az-create" type="button">Host a party</button>
 </form>
 <details class="az-rules"><summary>How to play</summary><ul><li>Enter a valid answer to pass play to the next rider. Every rider gets 20 seconds.</li><li>Valid answers can only be used once per prompt. Rare answers earn progress toward another heart.</li><li>If your time runs out, you lose a heart. Last rider with a heart wins.</li><li>Your party can see your answer as you type.</li></ul></details>
 </section>
 <section class="az-lobby" hidden aria-label="Private room">
 <div class="az-ticket"><div><p class="az-kicker">Room code</p><strong id="az-room-code"></strong></div>
 <div class="az-invite-actions"><button class="az-btn" id="az-copy" type="button">Copy code</button><button class="az-btn" id="az-share" type="button">Share invite</button><span id="az-copy-feedback" class="az-copy-feedback" role="status"></span></div></div>
 <p id="az-lobby-hint" class="az-hint"></p>
 <details class="az-settings"><summary>Room settings</summary><p id="az-settings-summary" class="az-hint"></p><form id="az-settings-form" hidden><div class="az-options"></div><button class="az-btn" type="submit">Save rules</button></form></details>
 <div class="az-toolbar"><button id="az-start" class="az-btn az-btn--bright" type="button">Dispatch Trolley</button></div>
 </section>
 <section class="az-game" hidden aria-label="Party match">
 <div class="az-stage"><p class="az-kicker">CURRENT PROMPT</p><h3 id="az-prompt" tabindex="-1"></h3><p class="az-turn" aria-live="polite"></p></div>
 <div class="az-answer-dock"><div class="az-turn-slot"><div class="az-turn-controls" hidden><form id="az-guess" class="answer-form"><label class="az-answer-label az-visually-hidden" for="az-answer">Your answer</label>${turnDial('az')}<input maxlength="160" id="az-answer" disabled placeholder="Type an answer…" autocomplete="off" spellcheck="false" enterkeyhint="send" aria-describedby="az-speech-note az-correction-status"><button class="btn primary" type="submit">GO</button></form><div class="timer" aria-hidden="true"><span id="az-clock-bar"></span></div></div><div class="az-wait-block" hidden><div class="answer-form az-wait-row">${turnDial('watch')}<p class="az-waiting" role="status" hidden><span class="az-waiting-mark" aria-hidden="true"></span><span class="az-waiting-copy"></span></p></div><div class="timer az-watch-progress" aria-hidden="true"><span id="az-watch-bar"></span></div></div></div><div class="az-correction-bar"><div class="az-correction correction" role="group" aria-label="Spelling corrections" hidden><button class="suggestion" type="button" data-highlighted="true"></button></div><span id="az-correction-status" class="az-visually-hidden" role="status"></span></div>
 <p id="az-speech-note" class="az-visually-hidden">Your party can see your answer as you type.</p><p class="az-connection" role="status" hidden></p><p class="az-event az-visually-hidden" role="status"></p><details id="az-used-panel"><summary class="az-answers-title">Already used</summary><ul class="az-answers" tabindex="0" aria-label="Answers already used"></ul></details><div class="az-match-status"></div></div>
 </section>
 <section class="az-winner" hidden aria-label="Match result"><h3 id="az-winner-name"></h3><button id="az-rematch" class="az-btn az-btn--bright" type="button">Rematch</button></section>
 <ul class="az-players" aria-label="Riders" hidden></ul>
 <div class="az-toolbar" id="az-footer" hidden><button id="az-leave" class="az-btn" type="button">Leave party</button></div>
 <p id="az-status" class="az-status" role="status"></p>
 </div>`;
 const gamePanel=panel.querySelector('.az-game');
 $('.az-courtyard',arena).append(gamePanel,panel.querySelector('.az-winner'));
 const statusNode=panel.querySelector('#az-status');
 const q=s=>$(s,arena), status=msg=>{if(q('#az-status').textContent!==msg)q('#az-status').textContent=msg};
 const controls=['#az-create','#az-entry-form button[type=submit]','#az-start','#az-rematch','#az-settings-form button','#az-leave','#az-guess button'];
 const options=[
  ['lives','Starting hearts',1,5],['heartCap','Heart cap',1,9],['pointsPerHeart','Points per heart',100,2000],
  ['seats','Seats',2,16]
 ];
 for(const [key,label,min,max] of options){
  const lab=document.createElement('label'),input=document.createElement('input');
  input.type='number';input.required=true;input.min=min;input.max=max;input.step=1;input.name=key;
  lab.append(label,input);q('.az-options').append(lab);
 }
 const roomUrl=code=>{const url=new URL('./',location.href);url.searchParams.set('aztec',code);return url};
 function setSession(next){
  session=next;put(sessionStorage,key,session?JSON.stringify(session):null);
 }
 function setAddress(code){
  const url=new URL(location.href);
  url.searchParams.delete('aztec');
  url.searchParams.delete('code');if(code)url.searchParams.set(standalone?'code':'aztec',code);
  if(url.href!==location.href)history.replaceState(history.state,'',url);
 }
 function schedule(){
  clearTimeout(pollId);if(!modal.open||!session)return;
  if(!navigator.onLine)return;
  const boarding=Number(room?.boardingMs)||0, strike=Number(room?.strikeMs)||0;
  const delay=document.hidden?2500:boarding>0?Math.max(120,Math.min(500,boarding+30)):strike>0?Math.max(110,Math.min(390,strike+20)):isPlaying(room?.phase)?(room.speechEnabled&&!room.turnIsYou?530:900):1750;
  pollId=setTimeout(async()=>{await refresh();schedule()},delay);
 }
 function isPlaying(p){return ['playing','match','active'].includes(p)}
 function isFinished(p){return ['finished','over','ended'].includes(p)}
 function canAnswer(){
  return modal.open&&isPlaying(room?.phase)&&!Number(room?.boardingMs)&&!Number(room?.strikeMs)&&!impact&&room.turnIsYou&&
   navigator.onLine&&!syncing&&!dispatching&&Number(room.turnMs)>performance.now()-snapshotAt;
 }
 function syncAnswerControls(){
  const input=q('#az-answer'), button=q('#az-guess button'),paused=!canAnswer();
  if(input.readOnly!==paused)input.readOnly=paused;
  if(button.disabled!==paused)button.disabled=paused;
  const connection=q('.az-connection');
  const msg=!navigator.onLine?'Connection lost. Waiting to reconnect…':syncing?'Reconnecting to the party…':guessHold?'Checking answer…':'';
  if(connection.textContent!==msg)connection.textContent=msg;
  connection.hidden=!msg;
  if(correction&&(room?.turnKey!==correction.turnKey||room?.match!==correction.match||!room?.turnIsYou||
    input.value.trim()!==correction.raw||!navigator.onLine||syncing||Number(room?.turnMs)<=performance.now()-snapshotAt))correction=null;
  const tip=q('.az-correction'),announce=q('#az-correction-status');
  const suggested=correction?'Use '+correction.name+'?':'';
  if(announce.textContent!==suggested)announce.textContent=suggested;
  if(correction){
   const chip=tip.querySelector('.suggestion');
   if(chip.textContent!==correction.name){chip.textContent=correction.name;chip.setAttribute('aria-label','Accept '+correction.name)}
  }
  tip.hidden=paused||!correction;
 }
 function updatePrepClock(){
  if(!isPlaying(room?.phase)||!(Number(room.boardingMs)>0)){prepClock=null;return}
  const key=room.code+':'+room.match;
  const boarding=Math.min(10000,Number(room.boardingMs));
  // Anchor the display once to the match's remaining prep time, not each poll.
  if(prepClock?.key!==key){
   prepClock={key,end:snapshotAt+boarding,started:false};
   lastCountdownDigit='';
  }
  // If the first response was substantially delayed, authoritative arrival
  // can shorten the unseen travel phase, but never retime a visible digit.
  if(!prepClock.started&&Number(room.countdownMs)>0&&!(Number(room.travelMs)>0)&&!(Number(room.revealMs)>0)&&
     prepClock.end-snapshotAt>COUNTDOWN_MS+500){
   prepClock.end=snapshotAt+Math.min(COUNTDOWN_MS,Number(room.countdownMs));
  }
 }
 function showPrep(now){
  const remaining=prepClock?prepClock.end-now:0;
  const travel=!!prepClock&&!prepClock.started&&remaining>COUNTDOWN_MS;
  const show=!!prepClock&&!travel&&remaining>0;
  if(show)prepClock.started=true;
  modal.classList.toggle('az-boarding',travel);
  modal.classList.toggle('az-counting',!!prepClock&&!travel);
  boardingMessage.hidden=!travel||!motion.matches;
  countdownMessage.hidden=!show;
  const courtyard=q('.az-courtyard');
  courtyard.hidden=!(isPlaying(room?.phase)||isFinished(room?.phase))||(travel&&motion.matches);
  if(travel)courtyard.setAttribute('aria-hidden','true');else courtyard.removeAttribute('aria-hidden');
  syncWaiting(show);
  if(!show)return null;
  // Only the five countdown digits belong above the guardian.
  return String(Math.min(5,Math.max(1,Math.ceil(remaining/1000))));
 }
 function syncWaiting(countdown){
  const playing=isPlaying(room?.phase),boarding=Boolean(Number(room?.boardingMs));
  const active=room?.players?.find(p=>p.active||p.turn);
  const name=room?.turnName??active?.name;
  const self=room?.players?.find(p=>p.you)?.name;
  const striking=Boolean(Number(room?.strikeMs)||impact);
  const mine=Boolean(room?.turnIsYou??active?.you);
  const onDeck=Boolean(name&&name!==self);
  const waiting=q('.az-waiting'),copy=q('.az-waiting-copy');
  const prepSpectator=playing&&boarding&&countdown&&onDeck;
  q('.az-game').hidden=!playing||(boarding&&!prepSpectator);
  q('.az-game').classList.toggle('az-preview-waiting',prepSpectator);
  const label=onDeck?'Waiting for '+name+'’s answer':striking?'Your turn is next…':'Waiting for the next turn…';
  if(copy.textContent!==label)copy.textContent=label;
  waiting.hidden=!(prepSpectator||(playing&&!boarding&&(!mine||striking)));
  const spectatorTimer=playing&&!mine&&!boarding&&!striking&&Number(room.turnSpanMs)>0;
  const watch=q('.az-wait-block');watch.hidden=waiting.hidden;
  watch.classList.toggle('az-watching-turn',spectatorTimer);
  q('#az-watch-clock').closest('.clock-dial').hidden=!spectatorTimer;
  q('.az-watch-progress').hidden=!spectatorTimer;
 }
 function tickClock(){
  if(!modal.open||!room)return;
  syncAnswerControls();
  const now=performance.now(),elapsed=Math.max(0,now-snapshotAt);
  const n=showPrep(now);
  const waitingMs=Number(room.boardingMs)||Number(room.strikeMs)||Number(room.turnMs);
  const stepKey=[room.code,room.match,room.turnKey,room.boardingMs>0?'board':room.strikeMs>0?'strike':'turn'].join(':');
  if(isPlaying(room.phase)&&waitingMs>0&&elapsed>=waitingMs&&expiryProbe!==stepKey&&!dispatching&&navigator.onLine&&!document.hidden){
   expiryProbe=stepKey;void refresh().then(schedule);
  }
  if(n!==null){
   const c=countdownMessage.querySelector('strong');
   const head=q('.az-guardian img').getBoundingClientRect(), frame=modal.getBoundingClientRect();
   const artTop=head.bottom-Math.min(head.height,head.width*224/160);
   countdownMessage.style.top=Math.max(12,Math.round(artTop-frame.top-countdownMessage.offsetHeight-12))+'px';
   if(lastCountdownDigit!==n){
    lastCountdownDigit=n;c.textContent=n;
    globalThis.SanAztecAudio?.countdown(Number(n),prepClock?.key);
    if(!motion.matches&&c.animate){
     c.getAnimations().forEach(a=>a.cancel());
     c.animate([{scale:.68,opacity:.52},{scale:1.15,opacity:1,offset:.60},{scale:1,opacity:1}],{duration:285,easing:'cubic-bezier(.19,.74,.29,1)',fill:'both'});
    }
   }
  }else lastCountdownDigit='';
  const ticking=isPlaying(room.phase)&&!Number(room.boardingMs)&&!Number(room.strikeMs)&&!impact&&Number(room.turnSpanMs)>0;
  const left=ticking?(guessHold?.match===room.match&&guessHold?.turnKey===room.turnKey?guessHold.left:Math.max(0,Number(room.turnMs)-elapsed)):0;
  const digit=ticking?String(Math.ceil(left/1000)):'–';
  const ratio=ticking?Math.min(1,left/Number(room.turnSpanMs)):0;
  if(ticking&&canCueLowFuse(left))globalThis.SanAztecAudio?.play('urgent',room.code+':'+room.match+':'+room.turnKey);
  for(const [clock,ring,bar] of [['#az-turn-clock','#az-clock-ring','#az-clock-bar'],['#az-watch-clock','#az-watch-ring','#az-watch-bar']]){
   const node=q(clock);if(node.textContent!==digit)node.textContent=digit;
   q(ring).style.strokeDashoffset=String(100*(1-ratio));
   q(bar).style.transform='scaleX('+ratio+')';
  }
 }
 function canCueLowFuse(left){return left>0&&left<=2600&&canAnswer()}
 function seatFor(name){return [...arena.querySelectorAll('.az-seat')].find(el=>el.dataset.rider===name)}
 let lastFuseTurn=null,handoffEffect=null;
 const seatAngle=(index,count)=>(index+.5)*2*Math.PI/Math.max(2,count)+Math.PI/2;
 function clearHandoff(){
  handoffEffect?.remove();handoffEffect=null;
  q('.az-pit').classList.remove('az-fuse-moving');
 }
 function updateHandoff(){
  const riders=room?.players||[];
  const current=riders.findIndex(p=>p.active);
  const next=room&&isPlaying(room.phase)&&!Number(room.boardingMs)&&current>=0
   ?{code:room.code,match:room.match,turn:room.turnKey,name:riders[current].name}:null;
  const old=lastFuseTurn;lastFuseTurn=next;
  if(!next){if(handoffEffect)clearHandoff();return;}
  if(!old||old.turn===next.turn)return;
  if(handoffEffect)clearHandoff();
  if(old.code!==next.code||old.match!==next.match||next.turn!==old.turn+1||
     room.latest?.kind!=='answer'||room.latest.by!==old.name||old.name===next.name||document.hidden)return;
  const bonus=Number(room.latest.earned)>0;
  const cueKey=next.code+':'+next.match+':'+next.turn;
  globalThis.SanAztecAudio?.play(bonus?'bonus':'pass',cueKey);
  if(motion.matches)return;
  if(bonus)animateBonusHeart(old.name);
  const fromIndex=riders.findIndex(p=>p.name===old.name);
  const pit=q('.az-pit'),from=seatFor(old.name),to=seatFor(next.name);
  if(fromIndex<0||!from||!to)return;
  const a=from.querySelector('.az-rider').getBoundingClientRect();
  const b=to.querySelector('.az-rider').getBoundingClientRect();
  const size=pit.getBoundingClientRect();
  if(!size.width||!size.height||!a.height||!b.height)return;
  const start=seatAngle(fromIndex,riders.length);
  const steps=(current-fromIndex+riders.length)%riders.length;
  const sweep=steps*2*Math.PI/riders.length;
  if(!steps)return;
  const dot=document.createElement('i');
  if(!dot.animate)return;
  dot.className='az-handoff-spark';dot.setAttribute('aria-hidden','true');
  dot.dataset.from=old.name;dot.dataset.to=next.name;
  const frames=[];
  for(let i=0;i<=24;i++){
   const t=i/24,angle=start+t*sweep;
   const x=size.width*(.5+.41*Math.cos(angle));
   const foot=size.height*(.67+.19*Math.sin(angle));
   const sparkHeight=(a.height*(1-t)+b.height*t)*.88;
   const y=foot-sparkHeight-Math.sin(Math.PI*t)*Math.min(22,size.height*.06);
   frames.push({transform:'translate('+x+'px,'+y+'px) translate(-50%,-50%)',opacity:(i===0||i===24) ? .88 : 1});
  }
  pit.append(dot);pit.classList.add('az-fuse-moving');handoffEffect=dot;
  const animation=dot.animate(frames,{duration:Math.min(610,280+sweep*100),easing:'linear'});
  animation.onfinish=()=>{if(handoffEffect===dot)clearHandoff()};
 }
 motion.addEventListener('change',()=>{if(motion.matches&&handoffEffect)clearHandoff()});
 function animateTimeout(name){
  const target=seatFor(name),guardian=q('.az-guardian');
  if(target&&guardian)globalThis.SanAztecGuardian?.play(guardian,target);
 }
 function animateBonusHeart(name){
  const seat=seatFor(name);if(!seat)return;
  const pulse=document.createElement('span');
  pulse.className='az-earned-heart';pulse.textContent='♥';pulse.setAttribute('aria-hidden','true');
  seat.append(pulse);setTimeout(()=>pulse.remove(),700);
 }
 const finishWaiting=()=>Boolean(room&&finishHold===room.code+':'+room.match);
 function maybeWinCue(){
  if(!room?.winner||!isFinished(room.phase)||impact||finishWaiting())return;
  const key=room.code+':'+room.match;
  if(seenWinCue===key)return;
  seenWinCue=key;
  if(!isPlaying(phase)&&!timedWin)return;
  clearTimeout(winCueTimer);
  winCueTimer=setTimeout(()=>{
   if(!modal.open||document.hidden||!isFinished(room?.phase)||key!==room.code+':'+room.match)return;
   globalThis.SanAztecAudio?.play('win',key);
  },140);
 }
 let timedWin=false;
 function prepareImpact(){
  const ev=room?.latest;
  if(ev?.kind!=='timeout')return false;
  const key=room.code+':'+room.match+':'+(ev.eventKey??room.turnKey);
  if(seenCue===key)return false;
  seenCue=key;
  if(!isPlaying(phase)||!modal.open||document.hidden)return false;
  if(motion.matches){globalThis.SanAztecAudio?.play('timeout',key);return false}
  clearTimeout(impactTimer);impact={name:ev.name};
  impactTimer=setTimeout(()=>{
   impact=null;if(!modal.open)return;
   if(ev.eliminated&&isFinished(room?.phase)&&!motion.matches&&!headingHome){
    // Reveal the winner only after the full visible strike.
    finishHold=room.code+':'+room.match;
    clearTimeout(finishHoldTimer);
    finishHoldTimer=setTimeout(()=>{finishHold='';if(modal.open)render()},BOLT_MS+35);
   }
   render();
   if(ev.eliminated&&!headingHome){
    const station=seatFor(ev.name);
    if(station?.classList.contains('is-out')){
     globalThis.SanAztecKnockout?.play(q('.az-pit'),station,key,()=>{
      if(modal.open&&!headingHome)globalThis.SanAztecAudio?.play('knockout',key);
     });
    }
   }
  },STRIKE_WINDUP_MS);
  return true;
 }
 function render(){
  if(timedSnapshot!==room){
   timedSnapshot=room;const now=performance.now();
   snapshotAt=now;
   const turnMs=Number(room?.turnMs);
   if(isPlaying(room?.phase)&&!Number(room.boardingMs)&&!Number(room.strikeMs)&&turnMs>0){
    const key=[room.code,room.match,room.turnKey].join(':');
    const timing=snapshotTransport.get(room);
    // Healthy responses leave the local deadline alone, except for a server-authored pause.
    const age=timing?.rtt>SLOW_SNAPSHOT_MS?Math.min(MAX_ESTIMATED_AGE_MS,(timing.rtt-SLOW_SNAPSHOT_MS)/2):0;
    const deadline=(timing?.received??now)+turnMs-age;
    const pause=Number(room.clockPauseMs)||0;
    turnAnchor={key,pause,end:turnAnchor?.key===key?Math.min(turnAnchor.end+Math.max(0,pause-turnAnchor.pause),deadline):deadline};
    snapshotAt=turnAnchor.end-turnMs;
   }else turnAnchor=null;
  }
  if(headingHome)return;
  const newImpact=prepareImpact();
  if(!isFinished(room?.phase))timedWin=false;
  else if(newImpact)timedWin=true;
  maybeWinCue();
  q('.az-entry').hidden=Boolean(room||session);
  q('.az-lobby').hidden=!room||room.phase!=='lobby';
  const inMatch=!!room&&isPlaying(room.phase),finished=!!room&&isFinished(room.phase);
  const boarding=inMatch&&Number(room?.boardingMs)>0;
  modal.classList.toggle('az-ride-open',inMatch||finished);
  if(inMatch||finished)globalThis.SanCardPop?.stop(modal);
  const preparing=prepClock;
  updatePrepClock();
  if(inMatch&&!boarding&&(preparing?.key===room.code+':'+room.match||isFinished(phase))){
   globalThis.SanAztecAudio?.play('ready',room.code+':'+room.match);
  }
  if(!inMatch||boarding){
   if(!inMatch){q('.az-game').hidden=true;q('.az-waiting').hidden=true;correction=null}
   q('.az-turn-controls').hidden=true;q('#az-answer').disabled=true;
   if(draftTurn!==null){q('#az-answer').value='';draftTurn=null;clearSpeech()}
  }
  arena.classList.toggle('az-in-match',inMatch||finished);
  const statusHost=inMatch?q('.az-match-status'):q('.az-body');
  if(statusNode.parentNode!==statusHost)statusHost.append(statusNode);
  if(!inMatch)q('#az-used-panel').open=false;
  q('.az-winner').hidden=!finished||Boolean(impact)||finishWaiting();
  queueKeyboard();
  q('.az-players').hidden=!room||inMatch||finished;
  q('#az-footer').hidden=!session;
  controls.forEach(s=>{q(s).disabled=dispatching});
  renderArena();
  renderSpeech();
  updateHandoff();
  if(newImpact)animateTimeout(impact.name);
  if(finished&&!impact&&!finishWaiting()&&room.winner)globalThis.SanAztecWin?.play(arena,seatFor(room.winner),room.code+':'+room.match);
  else if(!finished)globalThis.SanAztecWin?.clear();
  globalThis.SanAztecArrival?.update(room);
  tickClock();
  if(!room)return;
  const p=room.phase, me=room.players?.find(u=>u.you);
  const host=room.isHost??me?.host;
  const striking=Boolean(Number(room.strikeMs)||impact);
  const mine=!boarding&&!striking&&Boolean(room.turnIsYou??me?.active);
  const settings=room.settings||{};
  if(p==='lobby'){
   q('#az-room-code').textContent=room.shortCode??room.code;
   q('#az-start').hidden=!host;q('#az-start').disabled=dispatching||!room.canStart;
   const riders=room.players?.length??0;
   q('#az-lobby-hint').textContent=riders<2?'Share the code with a friend to get started.':host?'Start whenever you like.':'Waiting for the host to start.';
   const editor=q('#az-settings-form');editor.hidden=!host;editor.elements.namedItem('seats').min=Math.max(2,room.players?.length??2);
   q('#az-settings-summary').textContent=[settings.seats&&settings.seats+' seats',settings.lives&&settings.lives+' starting hearts',settings.pointsPerHeart&&settings.pointsPerHeart+' points per bonus heart','20 seconds per turn'].filter(Boolean).join(' · ');
   for(const [name] of options){const field=editor.elements.namedItem(name);const value=settings[name];if(value!=null && (!field.dataset.synced||Number(field.dataset.synced)!==value)){field.dataset.synced=value;field.value=value}}
  }
  if(isPlaying(p)){
   const began=!isPlaying(phase);
   const prompt=typeof room.prompt==='string'?room.prompt:room.prompt?.text || room.prompt?.prompt || '';
   q('#az-prompt').textContent=prompt||(striking?(lastPrompt||'Lightning strike'):boarding?'Trolley dispatched…':'The arena is preparing…');
   const label=boarding?'Riders are on their way to the arena.':mine?'Your turn':'';
   if(label!==lastSpeaker){q('.az-turn').textContent=label;lastSpeaker=label}
   const answer=q('#az-answer'),previous=!answer.disabled;
   const hadFocus=q('.az-turn-controls').contains(document.activeElement);
   q('.az-turn-controls').hidden=!mine;
   answer.disabled=!mine;syncWaiting(!countdownMessage.hidden);q('#az-guess button').disabled=dispatching||!mine;
   if(!mine&&hadFocus)q('#az-prompt').focus({preventScroll:true});
   const turnID=room.code+':'+room.match+':'+room.turnKey;
   if((!striking&&prompt!==lastPrompt)||turnID!==draftTurn||(!mine&&previous)){
    answer.value='';answer.removeAttribute('aria-invalid');if(!striking)lastPrompt=prompt;draftTurn=turnID;clearSpeech();
   }
   syncAnswerControls();
   if(document.activeElement===panel||document.activeElement===document.body||document.activeElement?.matches('#az-prompt')||document.activeElement?.closest('[hidden]')){
    if(mine&&!previous&&!matchMedia('(any-pointer: coarse)').matches)answer.focus({preventScroll:true});
    else if(began)q('#az-prompt').focus({preventScroll:true});
   }
   const event=room.latest;
   const note=event?.kind==='timeout'?event.name+(event.eliminated?' is out.':' lost a heart.')
    :'';
   if(q('.az-event').textContent!==note)q('.az-event').textContent=note;
   const used=Array.isArray(room.used)?room.used:[];
   const answerKey=JSON.stringify(used);
   if(q('.az-answers').dataset.key!==answerKey){q('.az-answers').dataset.key=answerKey;const nodes=used.map(item=>{const li=document.createElement('li');li.textContent=typeof item==='string'?item:(item.name||item.answer||'');return li});if(!nodes.length){const li=document.createElement('li');li.textContent='None yet';nodes.push(li)}q('.az-answers').replaceChildren(...nodes)}
  }
  const winnerPanel=q('.az-winner'),winnerHeading=q('#az-winner-name');
  if(isFinished(p)&&!impact&&!finishWaiting()){
   const w=typeof room.winner==='string'?room.winner:room.winner?.name;
   const matchKey=room.code+':'+room.match;
   winnerHeading.textContent=w?w+' won':'The match is over';
   q('#az-rematch').hidden=false;
   q('#az-rematch').disabled=dispatching||!(room.canRematch??((room.players?.length??0)>=2));
   const card=w&&me?.name===w?globalThis.SanAztecVictoryCard?.mount(winnerPanel,{
    name:w,points:me.points,hearts:me.hearts,answers:me.answers,bonusHearts:me.bonusHearts,matchKey
   }):null;
   if(!card)globalThis.SanAztecVictoryCard?.clear(winnerPanel);
   if(focusedResultKey!==matchKey){
    focusedResultKey=matchKey;
    const title=card?.querySelector('.az-victory-title')||winnerHeading;
    title.tabIndex=-1;title.focus({preventScroll:true});
   }
  }else if(!isFinished(p)){
   focusedResultKey='';globalThis.SanAztecVictoryCard?.clear(winnerPanel);
  }
  const players=room.players||[], playerKey=JSON.stringify(players);
  if(q('.az-players').dataset.key!==playerKey){
   q('.az-players').dataset.key=playerKey;q('.az-players').replaceChildren(...players.map(v=>{
    const li=document.createElement('li'),name=document.createElement('span'),details=document.createElement('span');
    name.className='az-name';name.textContent=v.name||'Rider';
    li.classList.toggle('az-active',Boolean((v.active||v.turn)&&isPlaying(p)));li.classList.toggle('az-out',v.hearts===0&&p!=='lobby');
    details.className=p==='lobby'?'az-meta':'az-health';
    details.textContent=p==='lobby'?[v.you?'You':'',v.host?'Host':'',!v.you&&!v.host?'Joined':''].filter(Boolean).join(' · '):'♥'.repeat(Math.min(10,Math.max(0,v.hearts??0)))||'Out';
    if(p!=='lobby')details.setAttribute('aria-label',v.hearts>0?v.hearts+' hearts':'Out');
    li.append(name,details);
    if(p!=='lobby'&&Number.isFinite(v.points)){const meta=document.createElement('span');meta.className='az-meta';meta.textContent=[v.you?'You':'',v.host?'Host':''].filter(Boolean).join(' · ');const points=document.createElement('span');points.className='az-points';points.textContent=v.points+' pts';li.append(meta,points);if(v.hearts>0&&Number.isFinite(v.heartProgress)&&Number(settings.pointsPerHeart)>0){const progress=document.createElement('progress');progress.max=settings.pointsPerHeart;progress.value=v.heartProgress;progress.className='az-heart-progress';progress.setAttribute('aria-label',v.name+' bonus heart progress');li.append(progress)}}
    return li;
   }));
  }
  if(phase!==p&&pageWasOpen&&p==='lobby')q('#az-lobby-hint').setAttribute('aria-live','polite');
  phase=p;pageWasOpen=true;
 }
 let previousSeats='',previousUrgency='';
 function renderArena(){
  const layer=$('.az-seats',arena);
  const players=room?.players||[];
  const playing=isPlaying(room?.phase),finished=isFinished(room?.phase);
  const level=playing?(room.urgency??'calm'):'calm';
  const signature=JSON.stringify([playing,finished,impact?.name,players.map(p=>[p.name,p.you,p.hearts,p.active,p.heartProgress]),room?.winner]);
  if(previousUrgency!==level){arena.dataset.fuse=level;previousUrgency=level}
  if(previousSeats===signature)return;
  previousSeats=signature;arena.dataset.seatCount=players.length;
  const nodes=players.map((player,index)=>{
   const angle=seatAngle(index,players.length);
   const x=Math.round((50+41*Math.cos(angle))*100)/100;
   const y=Math.round((67+19*Math.sin(angle))*100)/100;
   const depth=.76+.24*(y-48)/38;
   const cell=document.createElement('li');
   cell.className='az-seat';cell.style.setProperty('--az-x',x+'%');cell.style.setProperty('--az-y',y+'%');cell.style.setProperty('--az-depth',depth.toFixed(2));cell.style.zIndex=String(Math.round(y));
   cell.dataset.rider=player.name;
   const shownHearts=Number(player.hearts)+(impact?.name===player.name?1:0);
   const out=(playing||finished)&&shownHearts===0;
   cell.classList.toggle('is-active',Boolean(playing&&player.active));
   if(playing&&player.active)cell.setAttribute('aria-current','true');
   cell.classList.toggle('is-you',Boolean(player.you));cell.classList.toggle('is-out',out);
   cell.classList.toggle('is-winner',Boolean(finished&&room.winner===player.name));
   const img=document.createElement('img');img.src='./assets/aztec/rider.svg';img.alt='';img.width=64;img.height=88;img.className='az-rider';
   const tag=document.createElement('span');tag.className='az-seat-name';tag.textContent=player.name+(player.you?' (you)':'');
   const hearts=document.createElement('span');hearts.className='az-seat-hearts';
   const icons=document.createElement('span');icons.className='az-seat-heart-icons';
   icons.textContent=playing||finished?('♥'.repeat(Math.min(9,Math.max(0,shownHearts)))||'Out'):'JOINED';
   const compact=document.createElement('span');compact.className='az-seat-heart-count';
   compact.textContent=shownHearts>0?'♥'+shownHearts:'Out';compact.setAttribute('aria-hidden','true');
   hearts.append(icons,compact);
   if(playing||finished)hearts.setAttribute('aria-label',out?'Eliminated':shownHearts+' hearts');
   const spark=document.createElement('i');spark.className='az-fuse-spark';spark.setAttribute('aria-hidden','true');
   const meta=document.createElement('span');meta.className='az-seat-meta';meta.append(tag,hearts);
   // Your own bonus meter stays tucked under the existing badge, not a second scoreboard.
   const goal=Number(room?.settings?.pointsPerHeart),credit=Number(player.heartProgress)||0;
   if(player.you&&playing&&credit>0&&goal>0&&player.hearts<(room?.settings?.heartCap??5)){
    const meter=document.createElement('span');meter.className='az-seat-credit';
    meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Progress toward another heart');
    meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax',String(goal));
    meter.setAttribute('aria-valuenow',String(Math.min(goal,credit)));
    meter.setAttribute('aria-valuetext',credit+' of '+goal+' rarity points');
    meter.style.setProperty('--az-credit',Math.min(100,credit*100/goal)+'%');
    meta.append(meter);
   }
   const bubble=document.createElement('span');bubble.className='az-speech';bubble.hidden=true;
   const word=document.createElement('span');word.className='az-speech-word';bubble.append(word);
   cell.append(spark,img,meta,bubble);
   return cell;
  });
  layer.replaceChildren(...nodes);
 }
 // Drafts never change the turn or the fuse. Only the current rider can publish them.
 const rarityColors={10:'#c7d0e6',15:'#95e3ac',20:'#95e3ac',30:'#85e1f5',60:'#f49bbf',85:'#cab0ff',100:'#ffcf62'};
 function renderSpeech(){
  if(localSpeech&&(localSpeech.turnKey!==room?.turnKey||localSpeech.code!==room?.code||!room?.turnIsYou))localSpeech=null;
  const play=isPlaying(room?.phase)&&!Number(room?.boardingMs);
  const seats=q('.az-seats').children;
  for(const [i,rider] of (room?.players||[]).entries()){
   const cell=seats[i],bubble=cell?.querySelector('.az-speech');
   if(!bubble)continue;
   const own=rider.you&&rider.active&&localSpeech;
   const data=play?(own?(own.speech.trim()?{text:own.speech.trim(),typing:true}:null):rider.bubble):null;
   bubble.hidden=!data?.text;
   cell.classList.toggle('is-speaking',Boolean(data?.text));
   bubble.classList.toggle('is-draft',Boolean(data?.typing));
   const word=bubble.firstElementChild;
   const short=data?.text?Array.from(data.text).slice(0,64).join(''):'';
   if(word.textContent!==short)word.textContent=short;
   const tint=rarityColors[data?.points]||'';
   if(tint)bubble.style.setProperty('--az-word',tint);else bubble.style.removeProperty('--az-word');
  }
 }
 function scheduleSpeech(){
  if(speechTimer||speechSending||!queuedSpeech)return;
  speechTimer=setTimeout(async()=>{
   speechTimer=0;const draft=queuedSpeech;queuedSpeech=null;
   if(!draft||!canAnswer()||!room?.turnIsYou||room.turnKey!==draft.turnKey||session?.code!==draft.code)return;
   speechSending=true;
   try{await req('draft',draft)}catch{}finally{speechSending=false;scheduleSpeech()}
  },230);
 }
 function clearSpeech(){
  clearTimeout(speechTimer);speechTimer=0;queuedSpeech=null;localSpeech=null;
 }
 async function req(action,extra={},signal=AbortSignal.timeout(8000)) {
  const url=new URL(api),init={cache:'no-store',credentials:'omit',headers:{},signal};
  if(session) init.headers.Authorization='Bearer '+session.token;
  if(action){init.method='POST';init.headers['Content-Type']='application/json';init.body=JSON.stringify({action,code:session?.code,...extra})}
  else url.searchParams.set('code',session.code);
  const started=performance.now();
  const response=await fetch(url,init);
  const data=await response.json(),received=performance.now();
  if(data?.room&&typeof data.room==='object')snapshotTransport.set(data.room,{received,rtt:received-started});
  return {...data,http:response.status};
 }
 function message(err,defaultMessage){
  const msgs={invalid_answer:'That answer isn’t in this prompt. Try another.',duplicate_answer:'Someone already used that answer. Try another.',not_your_turn:'The trolley has moved on. Wait for your next turn.',room_not_found:'That room couldn’t be found.',room_full:'That room has no open seats.',room_started:'That ride already started.',invalid_code:'Enter a valid invite code.',invalid_name:'Enter a nickname first.',room_expired:'That invite code has expired.'};
  if(typeof err!=='string')return defaultMessage;
  return msgs[err] || (/[\s.]/.test(err)&&err.length<180?err:defaultMessage);
 }
 function resumeSync(){
  if(pendingSync&&navigator.onLine&&modal.open&&session&&!polling&&!dispatching){
   void refresh().then(schedule);
  }
 }
 function requireSync(){
  if(!modal.open||!session)return;
  syncing=true;pendingSync=true;
  if(polling&&!dispatching){epoch++;activePoll?.abort()}
  clearSpeech();syncAnswerControls();resumeSync();
 }
 async function refresh(){
  if(!modal.open||!session||dispatching||polling||!navigator.onLine)return;
  pendingSync=false;
  polling=true;const id=epoch;
  const controller=activePoll=new AbortController();
  const deadline=setTimeout(()=>controller.abort(),8000);
  try{
   const data=await req(null,{},controller.signal);
   if(id!==epoch||dispatching||!session)return;
   if(data.room){const turnChanged=isPlaying(room?.phase)&&room.turnKey!==data.room.turnKey;room=data.room;if(syncing||turnChanged||q('#az-status').textContent==='Connecting to your party…')status('');syncing=false;render()}
   else if([401,403,404,410].includes(data.http)){
    q('#az-code').value=session.code;setSession(null);room=null;syncing=false;status('This party is no longer available. You can join another or host a new one.');render();
   }else{syncing=true;clearSpeech();syncAnswerControls()}
  }catch{if(id===epoch){syncing=true;clearSpeech();syncAnswerControls()}}
  finally{clearTimeout(deadline);activePoll=null;polling=false;resumeSync()}
 }
 async function act(action,extra={}){
  if(dispatching||headingHome||(action==='guess'&&!canAnswer()))return null;
  const returnRide=action==='leave'&&(isPlaying(room?.phase)||isFinished(room?.phase));
  if(action==='guess')guessHold={match:room.match,turnKey:room.turnKey,left:Math.max(0,Number(room.turnMs)-(performance.now()-snapshotAt))};
  dispatching=true;epoch++;activePoll?.abort();render();status('');
  try{
   const data=await req(action,extra);
   if(data.token&&data.room?.code){setSession({token:data.token,code:data.room.code});setAddress(session.code)}
   if(data.room)room=data.room;
   if(!data.ok){
    const suggested=data.suggestion;
    if(action==='guess'&&room?.turnIsYou&&suggested?.turnKey===room.turnKey&&typeof suggested.name==='string'&&suggested.name.length&&suggested.name.length<=160){
     correction={name:suggested.name,raw:extra.guess,turnKey:room.turnKey,match:room.match};
    }
    status(correction?'':message(data.error,'That didn’t go through. Please try again.'));
    if(action==='guess'&&['invalid_answer','duplicate_answer','That answer was not recognized. Try another.','That answer was already used on this prompt.'].includes(data.error)){
     q('#az-answer').setAttribute('aria-invalid','true');globalThis.SanAztecAudio?.play('deny',epoch);
    }
    return null;
   }
   if(action==='leave'){
    setSession(null);setAddress(null);q('#az-code').value='';q('#az-answer').value='';draftTurn=null;
    if(returnRide){
     headingHome=true;arena.inert=true;clearInterval(clockTicker);
     try{await globalThis.SanAztecArrival?.home()}
     finally{headingHome=false;room=null;arena.inert=false;dismissParty(true)}
    }else room=null;
   }
   return data;
  }catch{
   if(session){syncing=true;pendingSync=true;clearSpeech()}
   status('Couldn’t reach the party. Try again in a moment.');return null;
  }
  finally{guessHold=null;dispatching=false;render();schedule();resumeSync()}
 }
 let joinAttempt=0;
 async function enter(action){
  if(dispatching)return;
  const name=q('#az-nickname').value.trim(),code=cleanCode(q('#az-code').value);
  if(!name){q('#az-nickname').focus();status('Enter a nickname first.');return}
  const joining=action==='join';
  const attempt=joining?++joinAttempt:0;
  if(joining)globalThis.SanAztecAudio?.armBrake();
  if(joining&&!validCode(code)){
   q('#az-code').focus();status('Enter the invite code your friend sent you.');
   globalThis.SanAztecAudio?.brake(attempt);return;
  }
  put(localStorage,nameKey,name);
  const result=await act(action,{name,...(joining?{code}:{})});
  if(!modal.open||(joining&&attempt!==joinAttempt))return;
  if(!result?.room){if(joining)globalThis.SanAztecAudio?.brake(attempt);return}
  if(room?.phase==='lobby'){
   if(!joining){
    globalThis.SanCardPop?.play(modal,'ticket');
    const codeReadout=q('#az-room-code');codeReadout.tabIndex=-1;codeReadout.focus({preventScroll:true});
    return;
   }
   globalThis.SanCardPop?.play(q('.az-ticket'),'join');
   globalThis.SanCardPop?.play(q('.az-players'),'ticket',55);
   const codeReadout=q('#az-room-code');codeReadout.tabIndex=-1;codeReadout.focus({preventScroll:true});
   globalThis.SanAztecAudio?.play('join',attempt);
  }
 }
 q('#az-entry-form').addEventListener('submit',e=>{e.preventDefault();enter('join')});
 q('#az-create').addEventListener('click',()=>enter('create'));
 q('#az-code').addEventListener('input',e=>{e.target.value=cleanCode(e.target.value)});
 q('#az-start').addEventListener('click',()=>act('start'));
 q('#az-rematch').addEventListener('click',()=>{globalThis.SanAztecKnockout?.stop();void act('rematch')});
 q('#az-leave').addEventListener('click',()=>act('leave'));
 q('#az-settings-form').addEventListener('submit',e=>{e.preventDefault();const settings=Object.fromEntries([...new FormData(e.target)].map(([key,value])=>[key,Number(value)]));act('settings',{settings})});
 function typing(event){
  const input=q('#az-answer');
  if(event.isComposing||input.disabled||!canAnswer()||!room?.speechEnabled||!room.turnIsYou)return;
  queuedSpeech=localSpeech={code:session?.code,turnKey:room.turnKey,speech:input.value.slice(0,160),seq:++speechSeq};
  renderSpeech();scheduleSpeech();
 }
 q('#az-answer').addEventListener('input',e=>{
  if(correction){correction=null;syncAnswerControls();}
  if(e.currentTarget.hasAttribute('aria-invalid')){e.currentTarget.removeAttribute('aria-invalid');status('')}
  typing(e);
 });
 q('#az-answer').addEventListener('compositionend',typing);
 async function submitGuess(useCorrection=false){
  const input=q('#az-answer'),raw=input.value.trim();
  if(!raw||input.disabled||!canAnswer())return;
  const match=correction&&correction.raw===raw&&correction.turnKey===room.turnKey&&correction.match===room.match;
  if(useCorrection&&!match)return;
  const guess=match?correction.name:raw;
  if(match){input.value=guess;input.removeAttribute('aria-invalid')}
  correction=null;clearSpeech();
  const data=await act('guess',{guess,turnKey:room.turnKey,seq:++speechSeq});
  if(data)input.value='';
  else if(!input.disabled){input.focus({preventScroll:true});input.setSelectionRange(input.value.length,input.value.length)}
 }
 q('#az-guess').addEventListener('submit',e=>{e.preventDefault();void submitGuess()});
 const correctionChip=q('.az-correction .suggestion');
 correctionChip.addEventListener('pointerdown',e=>{if(document.activeElement===q('#az-answer'))e.preventDefault()});
 correctionChip.addEventListener('click',()=>void submitGuess(true));
 async function copy(text){
  if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(text);return}
  const temp=document.createElement('textarea');temp.value=text;temp.readOnly=true;temp.style.position='absolute';temp.style.opacity='0';panel.append(temp);temp.select();const ok=document.execCommand('copy');temp.remove();if(!ok)throw Error('copy');
 }
 let copyFeedbackTimer=0;
 function copyFeedback(text){
  clearTimeout(copyFeedbackTimer);
  const badge=q('#az-copy-feedback');
  badge.textContent=text;
  copyFeedbackTimer=setTimeout(()=>{badge.textContent=''},1800);
 }
 q('#az-copy').addEventListener('click',async()=>{
  const code=room?.shortCode??room?.code;
  if(!code)return;
  try{await copy(code);if(modal.open&&room?.phase==='lobby')copyFeedback('Code copied')}
  catch{if(modal.open&&room?.phase==='lobby')copyFeedback('Room code: '+code)}
 });
 q('#az-share').addEventListener('click',async()=>{
  const url=roomUrl(room.code).href;
  try{if(navigator.share){await navigator.share({title:'San Krillion · Aztec Mode',text:'Join my private San Krillion party.',url});return}await copy(url);if(modal.open&&room?.phase==='lobby')copyFeedback('Invite link copied')}
  catch(e){if(e.name!=='AbortError'&&modal.open&&room?.phase==='lobby')copyFeedback('Room code: '+(room.shortCode??room.code))}
 });
 function showParty(){
  if(modal.open)return;
  const sun=globalThis.Mesa?.sunAngle(new Date());
  modal.dataset.light=Number.isFinite(sun)?(sun>=-6&&sun<=6?'sunset':sun>6?'day':'night'):'night';
  modal.showModal();queueKeyboard();
  if(!motion.matches)void globalThis.SanAztecGuardian?.prepare(q('.az-guardian'));
  clearInterval(clockTicker);clockTicker=setInterval(tickClock,85);
  render();
  if(!session||room?.phase==='lobby')globalThis.SanCardPop?.play(modal,'modal');
  if(session){status('Connecting to your party…');requireSync();schedule()}
  else if(matchMedia('(any-pointer: coarse)').matches)q('#az-title').focus({preventScroll:true});
  else if(validCode(invite))q('#az-code').focus({preventScroll:true});
  else q('#az-nickname').focus({preventScroll:true});
 }
 function dismissParty(returning=false){
  if(standalone){
   if(returning)globalThis.SanHomeReturn?.mark();
   location.assign('./');return;
  }
  if(returning)globalThis.SanHomeReturn?.play();
  modal.close();
  setAddress(null);
 }
 function goHome(e){
  e?.preventDefault();
  if(headingHome)return;
  if(session&&(isPlaying(room?.phase)||isFinished(room?.phase))){void act('leave');return}
  dismissParty();
 }
 let backdropPointer=false,closingPopup=false;
 function closePopup(event){
  event.preventDefault();
  if(!modal.open||closingPopup)return;
  if(event.isTrusted){
   try{
    const prefs=JSON.parse(stored(localStorage,'mesa-rare-v2')||'null')?.prefs;
    if(prefs?.sound!==false&&prefs?.soundMode!=='off'&&typeof MesaSfx!=='undefined'){
     MesaSfx.arm();
     MesaSfx.play('menu-dismiss');
    }
   }catch{}
  }
  if(motion.matches||document.hidden||!modal.animate){goHome(event);return}
  closingPopup=true;
  globalThis.SanCardPop?.stop(modal);
  modal.classList.add('az-popup-closing');
  const exit=modal.animate([
   {opacity:1,scale:1,translate:'0 0'},
   {opacity:0,scale:.97,translate:'0 5px'}
  ],{duration:155,easing:'cubic-bezier(.22,.65,.38,1)',fill:'forwards'});
  function finish(){
   if(modal.open)goHome(event);
   modal.classList.remove('az-popup-closing');
   exit.cancel();closingPopup=false;
  }
  exit.finished.then(finish,finish);
 }
 function isBackdrop(event){
  if(event.target!==modal||modal.classList.contains('az-ride-open'))return false;
  const r=modal.getBoundingClientRect();
  return event.clientX<r.left||event.clientX>=r.right||event.clientY<r.top||event.clientY>=r.bottom;
 }
 modal.addEventListener('pointerdown',e=>{backdropPointer=e.isPrimary&&e.button===0&&isBackdrop(e)});
 modal.addEventListener('pointercancel',()=>{backdropPointer=false});
 modal.addEventListener('click',e=>{const close=backdropPointer&&isBackdrop(e);backdropPointer=false;if(close)closePopup(e)});
 modal.addEventListener('close',()=>{
  globalThis.SanCardPop?.stop(modal);
  clearTimeout(copyFeedbackTimer);q('#az-copy-feedback').textContent='';
  clearTimeout(winCueTimer);clearTimeout(finishHoldTimer);finishHold='';globalThis.SanAztecAudio?.stopTravel();
  modal.classList.remove('az-keyboard-open');modal.style.removeProperty('--az-keyboard-top');modal.style.removeProperty('--az-keyboard-height');
  backdropPointer=false;syncing=false;pendingSync=false;prepClock=null;expiryProbe='';clearSpeech();clearHandoff();lastFuseTurn=null;
  clearTimeout(pollId);clearInterval(clockTicker);clearTimeout(impactTimer);impact=null;epoch++;activePoll?.abort();
  globalThis.SanAztecWin?.clear();
  globalThis.SanAztecVictoryCard?.clear(q('.az-winner'));focusedResultKey='';
  globalThis.SanAztecGuardian?.stop();
  globalThis.SanAztecKnockout?.stop();
  globalThis.SanAztecArrival?.update(null);
 });
 // Mobile keyboards shrink the visual viewport without always changing the
 // layout viewport. Refit the prompt and answer row, not the arena artwork.
 const softViewport=window.visualViewport,canHaveKeyboard=matchMedia('(pointer: coarse)');
 let viewportRAF=0,fullViewportHeight=0,viewportWidth=0;
 function fitKeyboard(){
  viewportRAF=0;
  if(!softViewport||!canHaveKeyboard.matches||!modal.open)return;
  const height=Math.max(softViewport.height,innerHeight,document.documentElement.clientHeight);
  const focused=document.activeElement===q('#az-answer');
  const width=document.documentElement.clientWidth;
  const wasOpen=modal.classList.contains('az-keyboard-open');
  if(width!==viewportWidth||(!focused&&!wasOpen))fullViewportHeight=height;
  else fullViewportHeight=Math.max(fullViewportHeight,height);
  viewportWidth=width;
  const active=(focused||wasOpen)&&!q('.az-game').hidden&&Math.abs(softViewport.scale-1)<.08&&fullViewportHeight-softViewport.height>=95;
  modal.classList.toggle('az-keyboard-open',active);
  if(active){
   const y=q('.az-courtyard').getBoundingClientRect().top;
   modal.style.setProperty('--az-keyboard-top',Math.max(0,Math.round(softViewport.offsetTop-y))+'px');
   modal.style.setProperty('--az-keyboard-height',Math.floor(softViewport.height)+'px');
  }else{
   modal.style.removeProperty('--az-keyboard-top');modal.style.removeProperty('--az-keyboard-height');
  }
 }
 function queueKeyboard(){if(!viewportRAF)viewportRAF=requestAnimationFrame(fitKeyboard)}
 softViewport?.addEventListener('resize',queueKeyboard,{passive:true});
 softViewport?.addEventListener('scroll',queueKeyboard,{passive:true});
 window.addEventListener('resize',queueKeyboard,{passive:true});
 modal.addEventListener('focusin',queueKeyboard);
 modal.addEventListener('focusout',queueKeyboard);
 modal.addEventListener('cancel',e=>{
  const history=q('#az-used-panel');
  if(history.open){
   e.preventDefault();history.open=false;
   history.querySelector('summary').focus({preventScroll:true});
  }else if(!modal.classList.contains('az-ride-open'))closePopup(e);
  else goHome(e);
 });
 q('.az-back').addEventListener('click',goHome);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)requireSync()});
 window.addEventListener('offline',requireSync);
 window.addEventListener('online',requireSync);
 if(session&&validCode(invite)&&session.code!==invite){setSession(null)}
 q('#az-nickname').value=stored(localStorage,nameKey)||'';
 if(validCode(invite))q('#az-code').value=invite;
 if(!standalone){
  const mount=()=>{
   const form=document.querySelector('#board-form');
   if(!form||form.nextElementSibling?.classList.contains('az-launch'))return;
   const link=document.createElement('a');link.className='az-launch';link.href='./aztec.html';
   link.setAttribute('aria-haspopup','dialog');
   link.innerHTML='<svg viewBox="0 0 24 20" aria-hidden="true"><path d="M2 18h20v-3h-4v-3h-3V9h-2V5h-2v4H9v3H6v3H2z" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M2 2l3 2-3 2m20-4-3 2 3 2" fill="none" stroke="currentColor" stroke-width="1.5"/></svg><span>Aztec Mode</span>';
   link.addEventListener('click',e=>{if(e.button===0&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();showParty()}});
   form.after(link);
  };
  const main=document.querySelector('#main');
  if(main)new MutationObserver(mount).observe(main,{childList:true});
  mount();
 }
 if(standalone||validCode(invite))showParty();
 window.addEventListener('pageshow',e=>{if(e.persisted)requireSync()});
})();
