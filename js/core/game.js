(()=>{
'use strict';
const M=Mesa,$=s=>document.querySelector(s),main=$('#main');
const scoreApi=globalThis.SAN_SCORE_API||'./api/daily-comparison';
const suggestionApi=new URL('suggestions',new URL(scoreApi,location.href)).href;
const KEY='mesa-rare-v2', EPOCH='2026-12-13', DEPTH_DAY='2026-12-15', STOP_MS=25000;
const bankFor=r=>r.mode==='practice'?(r.edition>=4?WEEK_BANK:r.edition===3?BANK_V3:BANK):(r.day>=DEPTH_DAY?WEEK_BANK:BANK);
const questionTier=(q,n)=>q?.sprint?SAN_SPRINT.tier(n):M.badge(n);
const html=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const empty=()=>({results:{},pending:null});
let db;try{db=JSON.parse(localStorage.getItem(KEY))||empty();if(!db.results||typeof db.results!=='object')db=empty()}catch{db=empty()}
let state=null, result=null, timer=null, toastTimer=null, suggestions=[], suggestionKey="", chosenSuggestion=0, lastMiss=-1000;
const prefs=db.prefs||={call:''};if(!prefs.soundMode){prefs.sound=true;prefs.soundMode='on'}
let uiCueSerial=0;
function chime(kind,points){
 if(prefs.sound){uiCueSerial++;MesaSfx.play(kind,points)}
}
document.addEventListener('click',e=>{
 if(!e.isTrusted||!prefs.sound)return;
 const target=e.target.closest?.('button,summary,input[type="button"],input[type="submit"]');
 if(!target||target.matches(':disabled,[aria-disabled="true"],#hear-trolley'))return;
 // Unlock audio inside the gesture. Wait for the action to play its own sound.
 const before=uiCueSerial;
 MesaSfx.arm();
 setTimeout(()=>{if(uiCueSerial===before)chime('advance')},0);
},true);
document.querySelector('#mesa-world').addEventListener('san-door-open',()=>chime('door-slide'));
const today=()=>M.cityDate(), label=d=>new Intl.DateTimeFormat('en-US',{timeZone:'UTC',month:'short',day:'numeric',year:'numeric'}).format(new Date(d+'T12:00:00Z'));
function flash(message){const t=$('#toast');t.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.textContent='',3200)}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db))}catch{}}
// iPadOS changes the visual viewport when its keyboard opens without
// resizing the layout viewport. Keep the current prompt and dock together.
const typingViewport=window.visualViewport;
const touchTyping=matchMedia('(any-pointer: coarse)');
let typingFrame=0,typingWidth=0,typingFullHeight=0;
function syncRideKeyboard(){
 const body=document.body,v=typingViewport;
 const field=document.activeElement?.id==='guess';
 if(v&&touchTyping.matches){
  const width=document.documentElement.clientWidth;
  const height=Math.max(v.height,innerHeight,document.documentElement.clientHeight);
  if(width!==typingWidth){typingWidth=width;typingFullHeight=height}
  else if(!field)typingFullHeight=height;
  else typingFullHeight=Math.max(typingFullHeight,height);
 }
 const active=!!(v&&touchTyping.matches&&field&&Math.abs(v.scale-1)<.04&&typingFullHeight-v.height>=100);
 body.classList.toggle('ride-keyboard',active);
 body.classList.toggle('ride-keyboard-tight',active&&v.height<260);
 if(active){
  body.style.setProperty('--ride-keyboard-top',Math.round(v.offsetTop)+'px');
  body.style.setProperty('--ride-keyboard-height',Math.floor(v.height)+'px');
 }else{
  body.style.removeProperty('--ride-keyboard-top');
  body.style.removeProperty('--ride-keyboard-height');
 }
}
function queueRideKeyboard(){
 if(!typingFrame)typingFrame=requestAnimationFrame(()=>{typingFrame=0;syncRideKeyboard()})
}
typingViewport?.addEventListener('resize',queueRideKeyboard,{passive:true});
typingViewport?.addEventListener('scroll',queueRideKeyboard,{passive:true});
addEventListener('resize',queueRideKeyboard,{passive:true});
document.addEventListener('focusin',queueRideKeyboard);
document.addEventListener('focusout',queueRideKeyboard);

function mount(markup,navName='play',focus=true,scene=false){
 const riding=markup.startsWith('<section class="ride');
 MesaWorld.view(scene?'home':riding?'ride':'utility');document.body.classList.toggle('home-view',scene);document.body.classList.toggle('ride-view',riding);
 if(!scene)document.body.classList.remove('first-load');
 main.innerHTML=markup;syncRideKeyboard();if(focus){window.scrollTo(0,0);main.focus({preventScroll:true})}
}
function stop(){clearInterval(timer);timer=null}
function midnightAfter(now){const start=+now,d=M.cityDate(now);let lo=start,hi=start+27*3600000;while(hi-lo>1000){const mid=Math.floor((lo+hi)/2);if(M.cityDate(new Date(mid))===d)lo=mid;else hi=mid}return hi}
let homeDay='',resetAt=0,playedEntrance=false;
function homeClock(){const target=$('#rollover');if(!target)return;const now=new Date(),day=M.cityDate(now);if(homeDay!==day){homeDay=day;resetAt=midnightAfter(now);if(target.dataset.day!==day){home(false);return}}const sec=Math.max(0,Math.round((resetAt-now)/1000));target.textContent='Next route in '+[Math.floor(sec/3600),Math.floor(sec%3600/60),sec%60].map(x=>String(x).padStart(2,'0')).join(':')}
function revealFirstArrival(view){
 function launch(){
  if(document.visibilityState==='hidden'&&view?.isConnected)return;
  document.removeEventListener('visibilitychange',launch);
  if(!view?.isConnected)return;
  view.classList.add('scene-first-load');document.body.classList.add('first-load');
  if(prefs.sound){
   const unlock=new AbortController(),arm=e=>{if(e.isTrusted&&prefs.sound)MesaSfx.arm()};
   for(const type of ['pointerup','keydown'])document.addEventListener(type,arm,{capture:true,signal:unlock.signal});
   setTimeout(()=>unlock.abort(),1600);
   MesaSfx.arm();
  }
  MesaWorld.arrive(()=>{if(view.isConnected&&prefs.sound&&!dialog.open)MesaSfx.play('arrive')});
  setTimeout(()=>{view.classList.remove('scene-first-load');document.body.classList.remove('first-load')},1050);
 }
 if(document.visibilityState==='hidden')document.addEventListener('visibilitychange',launch);
 else launch();
}
function home(focus=true){
 stop();MesaWorld.to(0);const d=today(),done=db.results[d],pending=db.pending?.day===d,ready=!done&&!pending;
 const intro=!playedEntrance&&!matchMedia('(prefers-reduced-motion: reduce)').matches;playedEntrance=true;
 mount(`<section class="title-screen" aria-label="San Krillion title screen">
 <div class="title-shade" aria-hidden="true"></div>
 <div class="scene-title"><div class="scene-kicker">San Diego State edition</div><h1 class="selectable-wordmark">San Krillion</h1><p class="scene-description">Seven stops. Rarer answers take you farther.</p></div>
 <div class="scene-bottom"><form id="board-form" class="boarding"><button class="board-button${ready?' board-ready':''}" type="submit">${done?'View today’s score':pending?'Resume daily':'Begin Ride'}</button></form>
 <div class="scene-under"><button class="scene-how" data-go="practice">Unlimited practice</button><button class="scene-how" data-go="help">How to play</button><button class="scene-how arrival-replay" id="hear-trolley" type="button" aria-label="Hear trolley: replay the arrival with sound"><span aria-hidden="true">♪</span> Hear trolley</button></div>
 <p class="scene-credits" id="rollover" data-day="${d}">New route at midnight Pacific.</p></div></section>`,'play',focus,true);
 if(intro)revealFirstArrival($('.title-screen'));
 $('#hear-trolley').addEventListener('click',e=>{
  const button=e.currentTarget;
  // Arm synchronously on the trusted click; replay only the arrival sound, even if other cues are muted.
  MesaSfx.arm();
  button.disabled=true;
  const playBell=()=>{if(button.isConnected&&!dialog.open)MesaSfx.play('arrive')};
  if(matchMedia('(prefers-reduced-motion: reduce)').matches)setTimeout(playBell,60);
  else MesaWorld.arrive(playBell);
  setTimeout(()=>{button.disabled=false},1610);
 });
 $('#board-form').addEventListener('submit',e=>{e.preventDefault();e.currentTarget.querySelector('.board-button')?.classList.remove('board-ready');start('daily')});homeClock();flushScores()
}
function practicePack(requested){
 const size=PRACTICE_PACKS.length;
 const valid=n=>Number.isInteger(n)&&n>=0&&n<size;
 const next=valid(requested)?requested:valid(db.practiceDepthNext)?db.practiceDepthNext:68;
 db.practiceDepthNext=(next+1)%size;save();return next;
}
function choosePractice(){
 const current=Number.isInteger(db.practiceDepthNext)?db.practiceDepthNext:68;
 const currentRecord=i=>livePracticeRoute(i)?.edition===SAN_SPRINT_EDITION?db.practiceBalanceResults?.[i]:db.practiceRarityResults?.[i];
 const dateLabel=i=>SAN_SPRINT_PRACTICE_DATES[i-SAN_SPRINT_FIRST_PRACTICE];
 info('Choose a practice round',`<p>${PRACTICE_PACKS.length} fixed rounds, seven prompts each. You have 25 seconds per question. Everyone on a numbered round gets the same questions.</p>
 <form id="practice-select-form" class="rider-form"><label for="practice-select">Practice round</label><select id="practice-select">${PRACTICE_PACKS.map((pack,i)=>`<option value="${i}" ${i===current?'selected':''}>Round ${i+1}${i===66?' · Campus essentials':i===67?' · Greek life & athletics':i===68?' · Streets & stadiums':i===69?' · Campus shortcuts':i===70?' · San Diego by trolley':dateLabel(i)?' · '+label(dateLabel(i))+' · '+html(SAN_SPRINT.days[dateLabel(i)].theme):''}${currentRecord(i)?' · '+M.score(currentRecord(i).rows)+' pts':''}</option>`).join('')}</select><button class="btn primary">Start round</button></form>`);
 $('#practice-select-form').addEventListener('submit',e=>{e.preventDefault();const pick=Number($('#practice-select').value);dialog.close();start('practice',today(),pick)});
}
const validRider=value=>/^[A-Za-z0-9][A-Za-z0-9 _-]{1,38}[A-Za-z0-9]$/.test(value);
function start(mode,day=today(),pick){
 if(mode!=='replay'&&!(mode==='daily'&&db.results[day])&&!validRider(prefs.rider||'')){
  editRider(()=>start(mode,day,pick));return
 }
 if(prefs.sound)MesaSfx.arm();stop();if(mode==='daily'&&db.results[day]){chime('advance');result={...db.results[day],tiered:!!db.results[day].tiered,mode,day};showResults();return}
 if(mode==='daily'&&db.pending?.day===day){state=db.pending;if(!state.routeIds)state.routeIds=state.day<DEPTH_DAY?M.route(bankFor(state),state.seed).map(q=>q.id):dailyQuestionIds(state.day,bankFor(state),state.rarityEdition>=3,state.rarityEdition);if(!state.tiered){state.rows=state.rows.map(row=>row.points?{...row,points:M.rarity(row.points).points,examplePoints:M.rarity(row.examplePoints).points}:row);state.tiered=true;persist()}if(state.inTransit){nextRound();return}if(state.idx>=7){finish();return}MesaWorld.to(M.distance(state.rows));renderRound();return}
 state={mode,day,edition:mode==='practice'?SAN_RARITY_PRACTICE:undefined,rarityEdition:mode==='practice'?undefined:SAN_SPRINT.days[day]?SAN_SPRINT_DAY_EDITION:day>=SAN_RARITY_START?2:undefined,seed:mode==='practice'?String(Date.now()):day,idx:0,rows:[],deadline:null,reveal:false,inTransit:false,tiered:true};
 if(mode==='practice'){state.pack=practicePack(pick);const round=livePracticeRoute(state.pack);state.edition=round.edition;state.routeIds=shufflePracticeQuestions(round.ids)}
 else state.routeIds=dailyQuestionIds(state.day,bankFor(state),true,state.rarityEdition);
 nextRound();MesaWorld.depart?.();chime('depart')
}
function persist(){if(state?.mode==='daily'){db.pending=state;save()}}
function nextRound(focusInput=false){
 stop();if(state.idx>=7){finish();return}
 state.reveal=false;state.inTransit=false;state.deadline=Date.now()+STOP_MS;
 MesaWorld.to(M.distance(state.rows));persist();renderRound(focusInput);
}
function forQuestion(r,id){return scoredQuestion(bankFor(r).find(q=>q.id===id),r)}
function current(){return forQuestion(state,state.routeIds[state.idx])}
function track(s){return '<ol class="track" aria-label="Seven trivia rounds">'+Array.from({length:7},(_,i)=>{const r=s.rows[i],cl=r?(r.points?'hit':'miss'):i===s.idx?'live':'';return `<li class="${cl}" ${i===s.idx?'aria-current="step"':''}><span class="dot" aria-hidden="true">${r?(r.points?'✓':'·'):''}</span><span class="track-num" aria-hidden="true">${i+1}</span><span class="visually-hidden">Round ${i+1}${r?(r.points?' scored':' passed'):''}</span></li>`}).join('')+'</ol>'}
const levels=[[0,'Hepner Plaza','#ffcc83'],[450,'College Avenue','#ffb880'],[1050,'Stadium District','#ffa69c'],[1760,'Mission Valley','#a7dfcd'],[2480,'City Overlook','#bdd1ff'],[3150,'Bay Promenade','#ffe1a2']];
function zone(z){return levels.filter(x=>z>=x[0]).at(-1)||levels[0]}
function ride(body,cls='',z=0){
 const [_,name,color]=zone(z);
 return `<section class="ride ${cls}" aria-label="${html(name)}" style="--stop-color:${cls==='answering'?'#f8f8fb':color}">
 <div class="ride-shade" aria-hidden="true"></div><div class="scanlines" aria-hidden="true"></div>
 ${body}</section>`
}
// Score against accepted input; display the matched database name.
const answerLabel=row=>row.answer||row.guess||'Answer accepted';
function renderRound(focusInput=false){
 stop();suggestions=[];suggestionKey="";chosenSuggestion=0;const q=current(),s=state;if(!q)return finish();const r=s.rows[s.idx], z=M.distance(s.rows),willWait=s.reveal&&MesaWorld.isMoving(), modeName=s.mode==='daily'?'Daily route':s.mode==='archive'?'Archive route':s.mode==='replay'?'Daily replay':'Practice route', band=questionTier(q,r?.points||0);
 const prompt=`<section class="prompt-card" aria-labelledby="question">
 <h2 class="question" id="question">${html(q.q)}</h2><p class="hint" id="hint">${html(q.note)}</p></section>`;
 const dock=`<div class="answer-dock"><form class="answer-form" id="guess-form">
 <div class="clock-dial" id="clock-dial" role="timer" aria-label="Seconds remaining"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"></circle><circle id="clock-progress" class="clock-progress" cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="100"></circle></svg><span class="clock" id="clock">${STOP_MS/1000}</span></div>
 <input id="guess" maxlength="140" aria-label="Your answer" aria-describedby="hint feedback" autocomplete="off" autocapitalize="sentences" spellcheck="false" placeholder="Type an answer…">
 <button class="btn primary" type="submit">GO</button></form>
 <div class="timer" aria-hidden="true"><span id="bar"></span></div>
 <div class="answer-status"><div class="answer-messages"><p class="feedback" id="feedback" role="status"></p><div id="correction" class="correction" role="group" aria-label="Spelling corrections" hidden></div></div><div class="subrow"><button class="linklike" data-go="skip">Skip</button></div></div></div>`;
 const reveal=r?`<div class="reveal ${r.points?'scored':'short-stop'}" style="--band:${band.color}" data-tier="${band.name}">
 <div class="ticket-hero">${popPixels(r.points)}${r.points===100?'<span class="gold-rings" aria-hidden="true"><i></i><i></i></span><span class="gold-sweep" aria-hidden="true"></span>':''}<div class="tier-icon">${MesaEmblems.icon(r.points)}</div>
 <h2 class="tier-title">${r.points===100&&!q.sprint?'1 in San Krillion':band.name}</h2>
 <p class="guess-reveal">${r.points?'“'+html(answerLabel(r))+'”':r.reason==='time'?'Time’s up':'Stop skipped'}</p>
 <p class="score-lift"><span class="visually-hidden">+${r.points} points, ${M.rideDistance(r.points)} meters</span><span class="bigpoints" aria-hidden="true">+<b class="stamp-numeric">${r.points}</b> PTS</span><span class="gain" aria-hidden="true">${r.points?'+'+M.rideDistance(r.points)+' m':'0 m'}</span></p>
 <p class="tier-comment">${MesaEmblems.copy(r.points)}</p></div>
 <div class="missing-answer"><button type="button" class="missing-answer-toggle" aria-expanded="false" aria-controls="missing-answer-form">Missing something?</button>
 <form id="missing-answer-form" class="missing-answer-form" hidden>
  <label class="visually-hidden" for="missing-answer-text">What’s missing from this question?</label>
  <div class="missing-answer-entry"><input id="missing-answer-text" name="suggestion" required minlength="3" maxlength="240" placeholder="What answer should count?" autocomplete="off" aria-describedby="missing-answer-note"><button type="submit" class="btn">Send</button></div>
  <small id="missing-answer-note">If you can, include a public source. No personal info.</small>
 </form><p class="missing-answer-status" role="status"></p></div>
 <div class="buttons"><button class="btn primary" id="advance" data-go="advance" data-label="${s.idx===6?'See final ticket':'Next question'}" ${willWait?'data-waiting disabled':''}>${willWait?'Rolling…':s.idx===6?'See final ticket':'Next question'}</button></div></div>`:'';
 const hud=`<div class="round-hud"><div class="round-key"><h1 class="round-label">STOP ${s.idx+1}/7</h1><span class="visually-hidden">${modeName} · ${html(zone(z)[1])}</span>${track(s)}</div>
 <div class="ride-meters"><span class="score-pill" id="live-score">${M.score(s.rows)} pts</span><span class="score-pill" id="live-height">${M.distanceLabel(z)}</span></div></div>`;
 const body=s.reveal?`<div class="ride-inner">${hud}<div class="ride-space" aria-hidden="true"></div><article class="panel ride-panel ticket-revealed">${reveal}</article></div>`:`<div class="ride-inner stage-layout">${hud}${prompt}${dock}</div>`
 mount(ride(body,s.reveal?(r?.points===100?'revealing deep-ticket':'revealing'):'answering',z),s.mode==='archive'?'archive':'play',false);
 window.scrollTo(0,0);
 if(s.reveal){bindMissingAnswer(q.id);if(r?.points&&willWait)animateReward(r,band);if(!willWait&&!dialog.open)$('#advance').focus({preventScroll:true});return}
 const f=$('#guess-form');f.addEventListener('submit',e=>{e.preventDefault();submit()});const entry=$('#guess');entry.addEventListener('input',clearCorrection);
 entry.addEventListener('keydown',e=>{
  if(!suggestions.length)return;
  if(e.key==='Escape'){e.preventDefault();clearCorrection();return}
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();chosenSuggestion=(chosenSuggestion+(e.key==='ArrowDown'?1:suggestions.length-1))%suggestions.length;drawCorrection()}
 });
 if(s.deadline){tick();if(!state.reveal)timer=setInterval(tick,150)}
 if(!s.reveal&&(focusInput||matchMedia('(any-pointer:fine)').matches)&&entry.isConnected){entry.focus({preventScroll:true});}
}
function bindMissingAnswer(question){
 const toggle=$('.missing-answer-toggle'),form=$('#missing-answer-form'),field=$('#missing-answer-text'),status=$('.missing-answer-status');
 const send=form.querySelector('button[type="submit"]');
 toggle.addEventListener('click',()=>{
  const open=form.hidden;form.hidden=!open;toggle.setAttribute('aria-expanded',String(open));
  if(open)field.focus({preventScroll:true});
 });
 field.addEventListener('input',()=>field.setCustomValidity(''));
 form.addEventListener('submit',async e=>{
  e.preventDefault();if(send.disabled)return;
  const suggestion=field.value.trim();
  if(suggestion.length<3){field.setCustomValidity('Enter at least 3 characters.');field.reportValidity();return}
  send.disabled=true;status.textContent='Sending…';
  try{
   const response=await fetch(suggestionApi,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({question,suggestion}),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(12000)});
   if(!response.ok)throw Error(response.status===429?'Submission limit reached. Try again tomorrow.':'Couldn’t send just now. Try again.');
   if(!(await response.json()).ok)throw Error('Couldn’t send just now. Try again.');
   form.reset();form.hidden=true;toggle.hidden=true;status.textContent='Thanks. Suggestion sent.';
   if(!$('#advance')?.disabled)$('#advance')?.focus({preventScroll:true});
  }catch(e){status.textContent=e.message.startsWith('Submission limit')?e.message:'Couldn’t send just now. Try again.';}
  finally{send.disabled=false;}
 });
}
function animateReward(r,band){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const numeric=$('.stamp-numeric');
 if(numeric){const began=performance.now(),ms=r.points>=85?460:330;
  const roll=t=>{if(!numeric.isConnected)return;const k=Math.min(1,Math.max(0,(t-began)/ms));
   numeric.textContent=String(Math.round(r.points*(1-Math.pow(1-k,2))));
   if(k<1)requestAnimationFrame(roll)};
  requestAnimationFrame(roll);
 }
 const from=$('.tier-icon'),to=$('#live-score');if(!from||!to||!from.animate)return;
 const a=from.getBoundingClientRect(),b=to.getBoundingClientRect();
 if(a.top<0||a.bottom>innerHeight||b.top<0)return;
 const x=a.x+a.width/2,y=a.y+a.height/2,dx=b.x+b.width/2-x,dy=b.y+b.height/2-y;
 const chip=document.createElement('span');chip.className='flight-score';chip.setAttribute('aria-hidden','true');
 chip.style.cssText='--flight-color:'+band.color+';left:'+x+'px;top:'+y+'px';chip.textContent='+'+r.points;
 main.appendChild(chip);
 const flight=chip.animate([
  {transform:'translate(-50%,-50%) scale(.60)',opacity:0,offset:0},
  {transform:'translate(-50%,-150%) scale(1.16)',opacity:1,offset:.23},
  {transform:`translate(calc(-50% + ${dx*.52}px),calc(-50% + ${dy*.48-21}px)) scale(.90)`,opacity:1,offset:.73},
  {transform:`translate(calc(-50% + ${dx}px),calc(-50% + ${dy}px)) scale(.32)`,opacity:0,offset:1}
 ],{duration:r.points>=85?790:630,delay:125,easing:'cubic-bezier(.32,.12,.28,1)',fill:'both'});
 flight.finished.then(()=>{chip.remove();if(to.isConnected)to.animate([{transform:'translateY(0) scale(1)'},{transform:'translateY(-7px) scale(1.15)',outline:'3px solid '+band.color,offset:.35},{transform:'translateY(2px) scale(.98)',offset:.66},{transform:'translateY(0) scale(1)'}],{duration:365,easing:'ease-out'})},()=>chip.remove())
}
function tick(){
 if(!state?.deadline||state.reveal||state.inTransit)return;
 const ms=Math.max(0,state.deadline-Date.now()),clock=$('#clock');if(!clock)return;
 if(!ms){lock(null,'time');return}
 const sec=Math.ceil(ms/1000),ratio=Math.min(1,ms/STOP_MS);
 if(clock.textContent!==String(sec))clock.textContent=sec;
 $('#clock-progress').style.strokeDashoffset=String((1-ratio)*100);
 $('#bar').style.transform='scaleX('+ratio+')';
}

function popPixels(points){
 if(!points)return '';const n=points===100?18:points>=85?13:points>=60?10:6;
 return '<span class="pop-pixels" aria-hidden="true">'+Array.from({length:n},(_,i)=>{
  const a=(i/n)*Math.PI*2,d=(points>=85?123:68)+(i%4)*13;
  return `<i style="--dx:${Math.round(Math.cos(a)*d)}px;--dy:${Math.round(Math.sin(a)*d*.63)}px;--delay:${i%4*22}ms"></i>`
 }).join('')+'</span>';
}
function clearCorrection(){
 suggestions=[];suggestionKey='';chosenSuggestion=0;$('#guess').removeAttribute('aria-invalid');const box=$('#correction');box.hidden=true;box.replaceChildren();$('#feedback').textContent='';
}
function drawCorrection(){
 const box=$('#correction');$('#feedback').textContent='';
 box.innerHTML=suggestions.map((x,i)=>`<button type="button" class="suggestion" data-go="correct" data-day="${i}" aria-pressed="${i===chosenSuggestion}" aria-label="Use ${html(x.names[0])}">${html(x.names[0])}</button>`).join('');
 box.hidden=false;$('.answer-messages').scrollTop=0;
}
function submit(){
 if(!state||state.reveal||state.inTransit)return;
 if(state.deadline&&Date.now()>=state.deadline){lock(null,'time');return}
 const inp=$('#guess'),v=inp.value.trim(),key=M.norm(v);
 if(!key){clearCorrection();$('#feedback').textContent='Type an answer first.';inp.focus();return}
 if(suggestions.length&&key===suggestionKey){acceptCorrection(chosenSuggestion);return}
 const q=current(),a=M.match(q,v),short=M.confirmShorthand(q,v,a);
 if(a&&!short){lock(a,'answer',v);return}
 clearCorrection();suggestions=short?[short]:M.suggest(q,v);suggestionKey=key;
 if(suggestions.length){drawCorrection();inp.focus({preventScroll:true})}
 else {
  const feedback=$('#feedback');feedback.textContent='Not an answer';
  inp.setAttribute('aria-invalid','true');inp.focus({preventScroll:true});
  const end=inp.value.length;inp.setSelectionRange(end,end);
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches&&inp.animate){
   inp.getAnimations().forEach(a=>a.cancel());
   inp.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(5px)'},{transform:'translateX(-4px)'},{transform:'translateX(3px)'},{transform:'translateX(0)'}],{duration:230,easing:'ease-out'})
  }
  if(performance.now()-lastMiss>220){lastMiss=performance.now();chime('miss')}
 }
}
function acceptCorrection(i){
 if(!state||state.reveal||state.inTransit||!suggestions[i])return;
 if(state.deadline&&Date.now()>=state.deadline){lock(null,'time');return}
 lock(suggestions[i],'answer',suggestions[i].names[0]);
}
function lock(a,reason='answer',guess=''){
 if(!state||state.reveal||state.inTransit)return;stop();const q=current(),hit=a?(q.sprint?SAN_SPRINT.tier(a.points):M.rarity(a.points)):M.badge(0);
 const from=M.score(state.rows);
 state.rows[state.idx]={id:q.id,answer:a?.names[0]||'',guess:a?guess:'',points:hit.points,reason};state.reveal=true;
 MesaWorld.feedback(hit.points,hit.color,from);MesaWorld.to(M.distance(state.rows));chime(a?'correct':'brake',hit.points);persist();renderRound()
}
function advance(){if(!state?.reveal||MesaWorld.isMoving())return;chime('advance');state.idx++;nextRound(true)}
function finish(){
 stop();result={mode:state.mode,day:state.day,pack:state.pack,rows:state.rows.slice(),tiered:true,timedPractice:state.mode==='practice',edition:state.edition,rarityEdition:state.rarityEdition};
 if(state.mode==='daily'){db.results[state.day]={rows:result.rows,tiered:true,rarityEdition:state.rarityEdition};db.pending=null}
 else if(state.mode==='practice'){const key=state.edition===SAN_SPRINT_EDITION?'practiceBalanceResults':state.edition>=SAN_RARITY_PRACTICE?'practiceRarityResults':state.edition===4?'practiceRefreshResults':'practiceDepthResults';db[key]??={};db[key][state.pack]=result}
 else if(state.mode==='archive'&&!db.results[state.day]){db.archiveResults??={};db.archiveResults[state.day]=result}
 queueScore(result);save();showResults()
}
function roundKey(r){
 if(!r?.tiered||r.rows?.length!==7)return null;
 if(r.mode==='practice')return Number.isInteger(r.pack)?'practice-'+(r.edition>=3?'v'+r.edition+'-':r.timedPractice?'v2-':'v1-')+(r.pack+1):null;
 return r.day&&[2,3,4].includes(r.rarityEdition)?'daily-v'+r.rarityEdition+'-'+r.day:r.day||null;
}
function tokenKey(round){return 'sk-score-'+round}
const scoreRequests=new Map();
function queueScore(r){
 const round=roundKey(r);
 // The ticket and local save must work even when leaderboard publishing is unavailable.
 if(!round||r.mode==='replay'||!globalThis.isSecureContext)return;
 let token='';
 try{
  if(localStorage.getItem('sk-shared-'+round))return;
  token=localStorage.getItem(tokenKey(round))||'';
 }catch{}
 if(!token){
  try{token=globalThis.crypto?.randomUUID?.()||''}catch{}
  if(!token)return;
  try{localStorage.setItem(tokenKey(round),token)}catch{}
 }
 db.scoreQueue??={};db.scoreQueue[round]??={round,token,stops:r.rows.map(x=>x.points),...(validRider(prefs.rider||'')?{rider:prefs.rider}:{})}
}
function submitQueued(round){
 if(!globalThis.isSecureContext)return Promise.resolve(null);
 if(scoreRequests.has(round))return scoreRequests.get(round);
 const data=db.scoreQueue?.[round];if(!data)return Promise.resolve(null);
 const job=(async()=>{
  try{
   const reply=await fetch(scoreApi,{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify(data),signal:AbortSignal.timeout(6000),keepalive:true});
   if(!reply.ok)return null;
   const d=await reply.json();
   delete db.scoreQueue[round];save();
   try{localStorage.setItem('sk-shared-'+round,'1')}catch{}
   return d
  }catch{return null}
 })().finally(()=>scoreRequests.delete(round));
 scoreRequests.set(round,job);return job
}
function flushScores(){for(const round of Object.keys(db.scoreQueue||{}))submitQueued(round)}
function routeLog(r){
 const questions=bankFor(r);
 return `<ol class="simple-log" aria-label="Ranks by question">${r.rows.map((row,i)=>{
  const q=questions.find(q=>q.id===row.id),band=questionTier(q,row.points),place=q?.tag||'Campus trivia';
  const why=row.points?band.name:row.reason==='time'?'Timed out':'Skipped';
  const picked=row.points?answerLabel(row):row.reason==='time'?'Time expired':'No answer';
  return `<li style="--ink:${row.points?band.color:'#a5afc2'}">
   <details class="stop-entry" name="answer-stops" data-stop="${i}">
    <summary class="stop-summary"><span class="simple-log-number">${i+1}</span>
     <span class="stop-copy"><span class="simple-log-question" title="${html(q?.q||place)}">${html(q?.q||place)}</span><span class="stop-guess">${html(picked)}</span></span>
     <span class="simple-log-tier">${row.points?MesaEmblems.icon(band.points):''}${why}</span><strong class="stop-points">+${row.points}</strong></summary>
    <div class="score-disclosure-body"><div class="answer-explorer" data-explorer></div></div>
   </details>
  </li>`
 }).join('')}</ol>`
}
const explorerTierLabel=(band,q)=>band.points===100&&!q?.sprint?'1 in San Krillion':band.name;
function mountAnswerExplorer(details,q){
 const panel=details.querySelector('[data-explorer]');
 if(!panel||panel.dataset.ready)return;
 panel.dataset.ready='1';
 if(!q){panel.textContent='No answer list is available for this older stop.';return}
 const {browse,counts,pageSize}=SanAnswerExplorer,totals=counts(q);
 let tier=0,limit=pageSize;
 const label='Search answers at stop '+(Number(details.dataset.stop)+1);
 const sources=[...new Set([q.src,...(q.extraSources||[])])].filter(url=>typeof url==='string'&&url.startsWith('https://'));
 function sourceName(url){
  const u=new URL(url),host=u.hostname.replace(/^www\./,''),path=u.pathname;
  if(path.includes('2020-2021-general-catalog'))return '2020–21 SDSU catalog';
  if(host==='goaztecs.com'){
   if(path==='/football-archives')return 'SDSU football archives';
   if(path.includes('aztecs-drafted-in-the-nfl'))return 'SDSU NFL draft history';
   if(path.includes('hall-of-fame'))return 'Aztec Hall of Fame';
   const team=path.match(/^\/sports\/([^/]+)\/roster/)?.[1];
   if(team)return 'SDSU '+team.replace(/^(mens|womens)-/,(_,sex)=>sex.slice(0,-1)+'’s ').replace(/-/g,' ')+' roster';
  }
  if(host==='data.sandiego.gov')return 'City of San Diego street data';
  if(path.includes('college-cpu-addendum'))return 'College Area street map';
  if(path.includes('/community-plans'))return 'City of San Diego community plans';
  if(host==='eatatsdsu.com')return 'SDSU Dining';
  if(host==='sdmts.com')return 'MTS station list';
  if(host==='registrar.sdsu.edu')return 'SDSU Registrar';
  if(host==='admissions.sdsu.edu')return 'SDSU admissions';
  return host
 }
 panel.innerHTML=`<div class="answer-categories" role="group" aria-label="Filter answers by points"><button type="button" data-tier="0" aria-pressed="true">All <span>${q.a.length}</span></button>${(q.sprint?SAN_SPRINT.tiers:M.TIERS).slice().reverse().map(b=>`<button type="button" data-tier="${b.points}" aria-pressed="false" ${totals.get(b.points)?'':'disabled'} style="--answer-ink:${b.color}" title="${b.points} points each">${explorerTierLabel(b,q)} <span>${totals.get(b.points)||0}</span></button>`).join('')}</div>
  <input type="search" class="answer-search" placeholder="Search answers…" aria-label="${label}" autocomplete="off">
  <p class="answer-count" role="status"></p><ul class="explorer-list" aria-label="Accepted answers"></ul>
  <button type="button" class="linklike explorer-more" hidden>Show more</button>
  ${sources.length?`<details class="explorer-sources"><summary>Sources</summary><div class="score-disclosure-body"><div>${sources.map(url=>`<a href="${html(url)}" target="_blank" rel="noopener">${html(sourceName(url))}</a>`).join('')}</div></div></details>`:''}`;
 const field=panel.querySelector('input'),list=panel.querySelector('.explorer-list'),msg=panel.querySelector('.answer-count'),more=panel.querySelector('.explorer-more');
 function draw(){
  const found=browse(q,tier,field.value,limit);
  const category=tier?explorerTierLabel(questionTier(q,tier),q):'';
  msg.textContent=(found.total===0?'No matching answers':found.total<=limit?`${found.total} accepted answer${found.total===1?'':'s'}`:`Showing ${found.rows.length} of ${found.total} answers`)+(category&&found.total?' · '+category+' · +'+tier+' each':'');
  list.innerHTML=found.rows.map(x=>`<li style="--answer-ink:${x.band.color}"><span>${html(x.name)}${x.note?`<small>${html(x.note)}${x.archive?' · 2020–21 catalog':''}</small>`:''}</span><strong>+${x.band.points}<span class="visually-hidden"> points</span></strong></li>`).join('');
  more.hidden=found.total<=limit;
 }
 panel.querySelector('.answer-categories').addEventListener('click',e=>{
  const b=e.target.closest('[data-tier]');if(!b)return;tier=Number(b.dataset.tier);limit=pageSize;list.scrollTop=0;
  for(const el of panel.querySelectorAll('[data-tier]'))el.setAttribute('aria-pressed',String(el===b));
  draw()
 });
 field.addEventListener('input',()=>{limit=pageSize;list.scrollTop=0;draw()});
 more.addEventListener('click',()=>{const old=limit;limit+=pageSize;draw();const next=list.children[old];if(next){next.tabIndex=-1;next.focus({preventScroll:true});next.scrollIntoView({block:'nearest'})}});
 draw()
}
function animateScoreDisclosures(ticket,prepareStop){
 if(typeof ticket?.animate!=='function'||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 const stops=[...ticket.querySelectorAll('.stop-entry')];
 // Native grouping is the fallback; with motion, fold the old row as the next opens.
 for(const stop of stops)stop.removeAttribute('name');
 const folding=new WeakMap();
 const desired=d=>folding.get(d)?.open??d.open;
 function move(d,open){
  const body=d.querySelector(':scope > .score-disclosure-body');if(!body)return;
  const underway=folding.get(d),start=d.open?body.getBoundingClientRect().height:0;
  if(underway)underway.run.cancel();
  if(!open&&body.contains(document.activeElement))d.querySelector(':scope > summary').focus({preventScroll:true});
  if(open){d.open=true;if(d.classList.contains('stop-entry'))prepareStop(d)}
  const target=open?body.scrollHeight:0;
  d.dataset.folding=open?'open':'closed';
  body.style.overflow='clip';
  const run=body.animate([{height:start+'px',opacity:start?1:.4},{height:target+'px',opacity:open?1:.4}],
   {duration:open?255:205,easing:open?'cubic-bezier(.22,.72,.26,1)':'cubic-bezier(.4,0,.55,1)',fill:'both'});
  folding.set(d,{run,open});
  run.finished.then(()=>{
   if(folding.get(d)?.run!==run)return;
   d.open=open;delete d.dataset.folding;body.style.overflow='';folding.delete(d);run.cancel();
  },()=>{});
 }
 ticket.addEventListener('click',e=>{
  const summary=e.target.closest('summary'),d=summary?.parentElement;
  if(!d?.matches('.stop-entry,.leaderboard,.explorer-sources')||!d.querySelector(':scope > .score-disclosure-body'))return;
  e.preventDefault();const open=!desired(d);
  if(open&&d.classList.contains('stop-entry'))for(const other of stops)if(other!==d&&desired(other))move(other,false);
  move(d,open)
 })
}
function showResults(){
 stop();const r=result,n=M.score(r.rows),z=M.distance(r.rows);
 const stamp=r.mode==='daily'?'Route #'+M.number(r.day):r.mode==='archive'?'Archive #'+M.number(r.day):r.mode==='replay'?'Daily replay':Number.isInteger(r.pack)?(r.timedPractice?'Practice #':'Untimed practice #')+(r.pack+1):'Practice';
 MesaWorld.to(z);mount(ride(`<div class="result-inner run-shell"><article class="run-ticket simple-ticket" aria-labelledby="run-title">
  <div class="scorecard-brand"><span class="score-wordmark">San Krillion</span><span class="simple-route">${stamp}</span></div>
  <header class="simple-score"><div><h1 id="run-title">${n}<span> pts</span></h1></div>
  ${roundKey(r)?'<div class="simple-standing" id="compare-result" role="status"></div>':''}</header>
  ${roundKey(r)?'<details class="leaderboard" id="leaderboard"><summary>Leaderboard</summary><div class="score-disclosure-body"><p class="leaderboard-note" id="leaderboard-note">Loading this round…</p><ol id="leaderboard-scores"></ol></div></details>':''}
  ${routeLog(r)}
  <footer class="simple-actions">${r.mode==='practice'?`<button class="btn primary" data-go="practice"${Number.isInteger(r.pack)?` data-day="${(r.pack+1)%PRACTICE_PACKS.length}"`:''}>Next practice</button>`:r.mode==='daily'?'<button class="btn" data-go="share">Copy scorecard</button>':''}<button class="btn ${r.mode==='practice'?'quiet':'primary quiet'}" data-go="home">Back to campus</button></footer>
 </article></div>`,'ride-results',z),r.mode==='archive'?'archive':'play');
 const prepareStop=details=>{const row=r.rows[Number(details.dataset.stop)];mountAnswerExplorer(details,forQuestion(r,row?.id))};
 for(const details of main.querySelectorAll('.stop-entry'))details.addEventListener('toggle',()=>{if(details.open)prepareStop(details)});
 animateScoreDisclosures($('.simple-ticket'),prepareStop);
 if($('#compare-result'))renderComparison(r,n)
}
async function renderComparison(r,score){
 const round=roundKey(r),out=$('#compare-result'),note=$('#leaderboard-note');if(!round||!out)return;
 if(!globalThis.isSecureContext){
  out.textContent='Saved in this browser';
  if(note)note.textContent='The live leaderboard requires a secure connection.';
  return
 }
 const waiting=!!db.scoreQueue?.[round];
 const submission=waiting?await submitQueued(round):null;
 if(!out.isConnected)return;
 try{
  let d=submission;
  if(!d||Number(d.score)!==score){
   let token='';try{token=localStorage.getItem(tokenKey(round))||''}catch{}
   const query=new URLSearchParams({round,score:String(score)});
   const reply=await fetch(scoreApi+'?'+query,{headers:token?{'X-Score-Token':token}:{},signal:AbortSignal.timeout(6000)});
   if(!reply.ok)throw Error('No comparison');
   d=await reply.json()
  }
  if(!out.isConnected)return;
  if(Number.isInteger(d.percent)&&d.percent>=0&&d.percent<=100){
   out.innerHTML=`<strong>Beat ${d.percent}%</strong><meter min="0" max="100" value="${d.percent}" aria-label="Percent of other riders beaten">${d.percent}%</meter><small>of ${d.others} other rider${d.others===1?'':'s'}</small>`;
   out.title='Same round only. Ties aren’t counted as beaten.'
  }else out.textContent=waiting&&!submission?'Sync pending':'No other riders yet';
  const leaderboard=$('#leaderboard'),summary=leaderboard?.querySelector('summary');
  if(summary)summary.textContent=d.rank?(d.recorded===score?'Leaderboard · #':'Leaderboard · First ride #')+d.rank:'Leaderboard';
  if(note)note.textContent=waiting&&!submission?'Your score will sync when you reconnect.':d.rank?
   (d.recorded===score?'Your rank: ':`First ride: ${d.recorded} pts · `)+`#${d.rank} of ${d.total} riders`:
   'Top scores for this exact round';
  const list=$('#leaderboard-scores');
  if(list)list.innerHTML=d.top?.length?d.top.map(x=>`<li${x.yours?' class="your-rank"':''}><span>#${x.rank}</span><span>${html(x.name)}${x.yours?' · You':''}</span><strong>${x.score} pts</strong></li>`).join(''):'<li>No scores posted yet.</li>';
 }catch{
  if(!out.isConnected)return;
  out.textContent=waiting&&!submission?'Sync pending':'';
  if(note)note.textContent='Scores are unavailable right now.'
 }
}
function archive(){
 stop();const d=today(),days=[...new Set([...Array.from({length:14},(_,i)=>M.shift(d,-1-i)),...Object.keys(db.results),...Object.keys(db.archiveResults||{})])].filter(x=>x>=EPOCH&&x<d).sort().reverse();
 mount(`<section class="page"><div class="eyebrow">Past tickets</div><h1 class="pageheading">Route archive.</h1><p>Revisit the last 14 daily routes and older tickets saved on this browser. Archive games don’t change your streak.</p><div class="panel"><ul class="archive-list">${days.length?days.map(x=>`<li><div><b>Route ${String(M.number(x)).padStart(2,'0')}</b><div class="caption">${label(x)}${db.results[x]?' · '+M.score(db.results[x].rows)+' pts':''}</div></div><button class="btn" data-go="past" data-day="${x}">${(db.results[x]||db.archiveResults?.[x])?'Review':'Play route'}</button></li>`).join(''):'<li>Past routes will appear here after the first daily resets.</li>'}</ul><button class="linklike" data-go="daily">Go to today’s route</button></div></section>`,'archive')
}
function stats(){
 stop();const dates=Object.keys(db.results).sort().reverse(),best=Math.max(0,...dates.map(d=>M.score(db.results[d].rows)));
 const practiceTickets=(records,action,visible=()=>true)=>Object.values(records||{}).filter(r=>Number.isInteger(r.pack)&&visible(r)).sort((a,b)=>a.pack-b.pack)
  .map(r=>`<li>Round ${r.pack+1} · ${M.score(r.rows)} pts<button class="btn" data-go="${action}" data-day="${r.pack}">Review</button></li>`).join('');
 const timed=practiceTickets(db.practiceBalanceResults,'balance-ticket')+practiceTickets(db.practiceRarityResults,'rotating-ticket',r=>r.edition!==6);
 const previous=practiceTickets(db.practiceRarityResults,'rotating-ticket',r=>r.edition===6)+practiceTickets(db.practiceRefreshResults,'refresh-ticket')+practiceTickets(db.practiceDepthResults,'depth-ticket')+practiceTickets(db.practiceTimedResults,'practice-ticket');
 const old=practiceTickets(db.practiceResults,'untimed-ticket');
 const tickets=(timed?`<h2>Practice tickets</h2><ul class="archive-list">${timed}</ul>`:'')+(previous?`<details><summary>Earlier practice tickets</summary><ul class="archive-list">${previous}</ul></details>`:'')+(old?`<details><summary>Older untimed practice tickets</summary><ul class="archive-list">${old}</ul></details>`:'');
 mount(`<section class="page"><div class="eyebrow">Your ticket book</div><h1 class="pageheading">Local stats.</h1><p>Daily results and practice tickets are saved on this browser. Practice and archive plays don’t change the daily streak.</p><div class="tiles"><div><span class="caption">Daily runs</span><strong>${dates.length}</strong></div><div><span class="caption">Best score</span><strong>${best}</strong></div><div><span class="caption">Current streak</span><strong>${M.streak(db.results,today())}</strong></div></div><div class="buttons"><button class="btn primary" data-go="daily">${db.results[today()]?'View today’s score':'Play today’s route'}</button><button class="btn" data-go="archive">Browse archive</button></div>${tickets}</section>`,'stats')
}
const dialog=$('#info');
let backdropPress=false;
function outsideDialog(e){
 const r=dialog.getBoundingClientRect();
 return e.target===dialog&&(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)
}
dialog.addEventListener('pointerdown',e=>{backdropPress=outsideDialog(e)});
dialog.addEventListener('click',e=>{if(backdropPress&&outsideDialog(e))dialog.close();backdropPress=false});
dialog.addEventListener('pointercancel',()=>{backdropPress=false});
dialog.addEventListener('close',()=>{backdropPress=false;
 if(!dialog.open&&state?.reveal&&!$('#advance')?.disabled&&document.activeElement===document.body)$('#advance')?.focus({preventScroll:true})
});
function rarityGuide(){
 const date=today(),tiers=SAN_SPRINT.days[date]?SAN_SPRINT.tiers:M.TIERS;
 return '<ol class="rarity-guide">'+tiers.map(t=>`<li style="--band:${t.color}"><span class="guide-tier">${MesaEmblems.icon(t.points)}${t.name}</span><strong>${t.points} pts</strong><small>${M.rideDistance(t.points)} m</small></li>`).join('')+'</ol>'}
function info(title,body){$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=body;if(!dialog.open)dialog.showModal();else $('#dialog-title').focus()}
function showMenu(openOptions=false){
 info('Menu',`<nav class="menu-list" aria-label="Game menu">
 <button data-menu="daily">Daily</button><button data-menu="choose-practice">Practice rounds</button>
 <button data-menu="archive">Archive</button><button data-menu="stats">Stats</button></nav>
 <details class="menu-options" ${openOptions?'open':''}><summary>Options</summary>
 <button id="menu-sound" data-menu="sound" aria-pressed="${prefs.sound}">Sound: ${prefs.sound?'On':'Off'}</button>
 <button data-menu="rider">Rider name</button><button data-menu="help">How to play</button><button data-menu="sources">Sources</button></details>`)
}
function editRider(onReady){
 info(onReady?'Pick a username':'Rider username',`<form id="rider-form" class="rider-form"><label for="call-sign">Username</label><input id="call-sign" required minlength="3" maxlength="40" placeholder="MesaRider" value="${html(prefs.rider||'')}" autocomplete="off" autofocus aria-describedby="rider-rules"><small id="rider-rules">3–40 characters. Use letters, numbers, spaces, dashes or underscores. Start and end with a letter or number.</small><button class="btn primary" type="submit">${onReady?'Start ride':'Save username'}</button></form>`);
 const form=$('#rider-form'),field=$('#call-sign');
 field.focus({preventScroll:true});
 field.addEventListener('input',()=>field.setCustomValidity(''));
 field.addEventListener('keydown',e=>{
  if(e.key!=='Enter'||e.isComposing||e.keyCode===229||e.repeat)return;
  e.preventDefault();
  form.requestSubmit(form.querySelector('button[type=submit]'));
 });
 form.addEventListener('submit',e=>{
  e.preventDefault();const name=field.value.trim();
  if(!validRider(name)){field.setCustomValidity('Enter a username using the rules above.');field.reportValidity();return}
  prefs.rider=name;prefs.call=name;save();
  if(onReady){dialog.close();onReady()}else showMenu(true)
 });
}
$('#menu').onclick=()=>showMenu();
$('#dialog-body').addEventListener('click',e=>{
 const b=e.target.closest('[data-menu]');if(!b)return;const key=b.dataset.menu;
 if(key==='sound'){prefs.sound=!prefs.sound;prefs.soundMode=prefs.sound?'on':'off';save();b.textContent='Sound: '+(prefs.sound?'On':'Off');b.setAttribute('aria-pressed',prefs.sound);if(prefs.sound)chime('preview');return}
 if(key==='rider'){editRider();return}if(key==='help'||key==='sources'){go(key);return}
 dialog.close();go(key)
});
$('#help').onclick=()=>info('How to play','<p><strong>Think obscure, not incorrect.</strong> Each of seven prompts has a list of valid answers. A more obscure answer earns more points and sends the trolley farther from Hepner Hall. Each point moves you 5 meters on the same track.</p><ol><li>You have 25 seconds per stop in every mode.</li><li>Type one answer and lock it in. A wrong guess doesn’t deduct time. Retry while the round clock runs. Press Enter again to use a highlighted spelling suggestion, or keep typing.</li><li>Unlimited practice has ' + PRACTICE_PACKS.length + ' fixed seven-question rounds. Expanded practice and older practice tickets are ranked separately. Everyone on the same round gets the same prompts in the same order. Scorecards compare the same round across all time. Your public username and score post automatically. Guesses stay on this browser. Only the first score for a round on this browser counts. Open a stop on your finished ticket to browse the answers and point values.</li></ol><p>Rarer answers move you farther. These are the six ticket ranks:</p>'+rarityGuide());
$('#sources').onclick=()=>info('Sources & scoring','<p>San Krillion is a fan-made game. Rarity points are editorial estimates, not player percentages. Only answers in the curated lists are scored. Common abbreviations and accents are accepted. Near-miss spellings get a confirmation choice. The Mesa Line is an imagined trolley route through San Diego. <a href="./assets/audio/CREDITS.txt" target="_blank" rel="noopener">Sound credit</a>.</p><ul><li><a href="https://caa.sdsu.edu/curriculum/university-catalog" target="_blank" rel="noopener">SDSU University Catalog</a></li><li><a href="https://as.sdsu.edu/union/pdfs/UnionFloorPlans.pdf" target="_blank" rel="noopener">Aztec Student Union floor plans</a></li><li><a href="'+S.map+'" target="_blank" rel="noopener">SDSU Campus Directory</a></li><li><a href="'+S.places+'" target="_blank" rel="noopener">SDSU campus landmarks</a></li><li><a href="'+S.halls+'" target="_blank" rel="noopener">SDSU housing communities</a></li><li><a href="'+S.sports+'" target="_blank" rel="noopener">SDSU athletics facilities</a></li><li><a href="https://goaztecs.com/sports/hall-of-fame/roster" target="_blank" rel="noopener">Aztec Hall of Fame</a></li><li><a href="https://www.sandiegosigmachi.org/about/honors-distinctions" target="_blank" rel="noopener">Sigma Chi alumni honors</a>, <a href="https://kappadelta.org/press-releases/kappa-delta-sorority-hosts-open-house-showcase-renovated-national-headquarters-and-museum/" target="_blank" rel="noopener">Kappa Delta honorees</a>, <a href="https://www.gammaphibeta.org/gpb/5f165ad7-3f06-4276-a8b0-7efa48343bab/Carnation-and-Honor-Roll" target="_blank" rel="noopener">Gamma Phi Beta honorees</a></li><li><a href="'+S.trolley+'" target="_blank" rel="noopener">SDSU Green Line guide</a></li></ul>');
async function share(){
 const text=M.summary(result.day,result.rows)+(prefs.call?'\nRider: '+prefs.call:'')+'\n'+location.origin+location.pathname;
 try{await navigator.clipboard.writeText(text);flash('Scorecard copied. No answers spoiled.')}
 catch{info('Your scorecard','<p>Copy this spoiler-free scorecard to share.</p><textarea aria-label="Scorecard text" readonly class="sharebox">'+html(text)+'</textarea>');const f=$('.sharebox');f.focus();f.select()}
}
function go(id,day){
 switch(id){
 case'help':return $('#help').click();case'sources':return $('#sources').click();
 case'daylight':return info('San Diego daylight','<p>The route follows daylight at SDSU, regardless of your device’s time zone. The warm twilight backdrop appears at dawn and dusk. Right now: <strong>'+(Mesa.sunAngle(new Date())>=-.833?'day':'night')+'</strong>.</p>');
 case'home':return home();case'daily':return start('daily');case'practice':return start('practice',today(),day===undefined?undefined:Number(day));case'replay':return start('replay',result?.day||today());
 case'choose-practice':return choosePractice();case'archive':return archive();case'stats':return stats();case'past':if(db.results[day]||db.archiveResults?.[day]){result={...(db.results[day]||db.archiveResults[day]),mode:'archive',day};return showResults()}return start('archive',day);
 case'balance-ticket':if(db.practiceBalanceResults?.[day]){result={...db.practiceBalanceResults[day],mode:'practice',pack:Number(day),edition:SAN_SPRINT_EDITION,timedPractice:true};return showResults()}return stats();
 case'rotating-ticket':if(db.practiceRarityResults?.[day]){result={...db.practiceRarityResults[day],mode:'practice',pack:Number(day),edition:db.practiceRarityResults[day].edition??SAN_RARITY_PRACTICE,timedPractice:true};return showResults()}return stats();
 case'refresh-ticket':if(db.practiceRefreshResults?.[day]){result={...db.practiceRefreshResults[day],mode:'practice',pack:Number(day),edition:4,timedPractice:true};return showResults()}return stats();
 case'depth-ticket':if(db.practiceDepthResults?.[day]){result={...db.practiceDepthResults[day],mode:'practice',pack:Number(day),edition:3,timedPractice:true};return showResults()}return stats();
 case'practice-ticket':if(db.practiceTimedResults?.[day]){result={...db.practiceTimedResults[day],mode:'practice',pack:Number(day),timedPractice:true};return showResults()}return stats();
 case'untimed-ticket':if(db.practiceResults?.[day]){result={...db.practiceResults[day],mode:'practice',pack:Number(day),timedPractice:false};return showResults()}return stats();
 case'correct':return acceptCorrection(Number(day));case'skip':return lock(null,'skip');case'advance':return advance();case'share':return share();
 }
}
main.addEventListener('click',e=>{const b=e.target.closest('[data-go]');if(b)go(b.dataset.go,b.dataset.day)});
$('#home').onclick=home;
document.addEventListener('keydown',e=>{
 if(e.key!=='Enter'||e.isComposing)return;
 if(e.repeat){e.preventDefault();return}
 const next=$('#advance');
 if(!state?.reveal||!next||dialog.open||e.target?.closest?.('button,a,input,textarea,select'))return;
 if(!next.disabled){e.preventDefault();advance()}
},true);
addEventListener('online',()=>{flushScores();if(result&&$('#compare-result'))renderComparison(result,M.score(result.rows))});
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&timer)tick()});
// Rubber-band only the idle title on touch screens. The document never reaches pull-to-refresh.
function installTitlePull(){
 let pull=null;
 const root=document.documentElement,body=document.body;
 const enabled=()=>body.classList.contains('home-view')&&!dialog.open&&
   matchMedia('(pointer:coarse) and (max-width:950px)').matches&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
 const reset=()=>{pull=null;body.classList.remove('phone-pulling');root.style.removeProperty('--phone-squeeze')};
 document.addEventListener('touchstart',e=>{
  if(!enabled()||window.scrollY>1||e.touches.length!==1||e.target.closest?.('button,a,input,select,textarea,dialog'))return;
  const touch=e.touches[0];pull={id:touch.identifier,x:touch.clientX,y:touch.clientY,active:false};
 },{passive:true});
 document.addEventListener('touchmove',e=>{
  if(!pull)return;
  if(!enabled()||e.touches.length!==1){reset();return}
  const t=e.touches[0];if(t.identifier!==pull.id){reset();return}
  const dy=t.clientY-pull.y,dx=t.clientX-pull.x;
  if(!pull.active){
   if(dy< -5||Math.abs(dx)>Math.max(9,dy)){reset();return}
   if(dy<6)return;
   pull.active=true;body.classList.add('phone-pulling');
  }
  if(e.cancelable)e.preventDefault();
  root.style.setProperty('--phone-squeeze',String(.095*(1-Math.exp(-Math.max(0,dy)/125))));
 },{passive:false});
 document.addEventListener('touchend',reset,{passive:true});
 document.addEventListener('touchcancel',reset,{passive:true});
 window.addEventListener('blur',reset);
}
installTitlePull();
home(false);setInterval(homeClock,1000);
})();
