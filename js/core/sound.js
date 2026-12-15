/* An original D-major trolley bell. Only the miss/stop cues use mechanical noise. */
const MesaSfx=(()=>{
let audio,bellBuffer,arrivalBuffer,brushBuffer;
const cues=Object.freeze({
 10:[[0,0,.68],[.173,0,.34]],
 15:[[0,0,.71],[.170,1,.34]],
 20:[[0,0,.75],[.168,2,.39]],
 30:[[0,0,.82],[.158,4,.46]],
 60:[[0,0,.86],[.150,4,.52],[.311,7,.24]],
 85:[[0,0,.90],[.141,4,.55],[.291,9,.33]],
 100:[[0,0,.93],[.134,4,.62],[.266,7,.46],[.412,12,.36]]
});
const base=587.3295358; // D5, above the trolley's low mechanical rumble.
const duration=.56;
function bellSamples(sampleRate){
 const data=new Float32Array(Math.round(sampleRate*duration));
 const partials=[
  [.502,.12,.115,.31],[1,.63,.146,0],[1.503,.169,.104,.23],
  [2.009,.18,.078,.15],[2.407,.053,.035,.44],[3.013,.026,.025,.11]
 ];
 let peak=0;
 for(let i=0;i<data.length;i++){
  const time=i/sampleRate,attack=1-Math.exp(-time/.003);
  const fade=Math.min(1,(duration-time)/.052);
  let sample=0;
  for(const [ratio,weight,decay,phase] of partials){
   const hz=base*ratio;if(hz>sampleRate*.45)continue;
   sample+=weight*Math.exp(-time/decay)*Math.sin(2*Math.PI*(hz*time+phase))
  }
  data[i]=sample*attack*fade;peak=Math.max(peak,Math.abs(data[i]));
 }
 if(peak>0)for(let i=0;i<data.length;i++)data[i]*=.64/peak;
 return data
}
const arrivalTail=1.02,arrivalPitch=783.9909; // G5: a high strike over a lower brass hum.
function harborBell(sampleRate){
 const data=new Float32Array(Math.round(sampleRate*arrivalTail));
 const partials=[[.501,.18,.52],[1,.58,.34],[1.676,.12,.31],[2.31,.21,.21],[2.94,.10,.13],[4.18,.065,.062],[5.53,.029,.036]];
 let peak=0;
 for(let i=0;i<data.length;i++){
  const t=i/sampleRate,attack=1-Math.exp(-t/.0013),fade=Math.min(1,(arrivalTail-t)/.09);
  let sample=0;
  for(const [ratio,amp,decay] of partials)sample+=amp*Math.exp(-t/decay)*Math.sin(2*Math.PI*arrivalPitch*ratio*t);
  data[i]=sample*attack*fade;peak=Math.max(peak,Math.abs(data[i]));
 }
 if(peak>0)for(let i=0;i<data.length;i++)data[i]*=.88/peak;
 return data;
}
function arm(){
 try{
  const C=window.AudioContext||window.webkitAudioContext;if(!C)return;
  audio ||= new C();
  if(!bellBuffer){
   const samples=bellSamples(audio.sampleRate);
   bellBuffer=audio.createBuffer(1,samples.length,audio.sampleRate);
   bellBuffer.getChannelData(0).set(samples)
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
 }catch{}
}
function play(kind,points=0){
 const onDemand=kind==='hear-trolley';
 if(onDemand)kind='arrive';
 try{
  arm();if(!audio||!bellBuffer)return;
  const voice=()=>{
   const now=audio.currentTime+.009,master=audio.createGain();
   const buttonCue=kind==='advance'||kind==='menu-click'||kind==='board-click'||kind==='menu-dismiss';
   master.gain.value=(kind==='arrive'?.63:.62)*(buttonCue?4.05:1);
   const trolleyOutput=kind==='arrive'||kind==='depart'?audio.createGain():null;
   if(trolleyOutput){trolleyOutput.gain.value=.421875;trolleyOutput.connect(audio.destination)}
   const output=trolleyOutput||audio.destination;
   const positive=kind==='correct'||kind==='preview'||kind==='depart'||kind==='arrive';
   const guard=positive&&audio.createDynamicsCompressor?audio.createDynamicsCompressor():null;
   if(guard){
    guard.threshold.value=-14;guard.knee.value=9;guard.ratio.value=3;
    guard.attack.value=.003;guard.release.value=.095;master.connect(guard).connect(output)
   }else master.connect(output);
   let end=0;
   function tone(hz,at,pk,len,type='sine',fall=0){
    const osc=audio.createOscillator(),g=audio.createGain(),t=now+at;
    osc.type=type;osc.frequency.setValueAtTime(hz,t);if(fall)osc.frequency.exponentialRampToValueAtTime(fall,t+len);
    g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(pk,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+len);
    osc.connect(g).connect(master);osc.start(t);osc.stop(t+len+.012);end=Math.max(end,at+len+.04)
   }
   function mechanical(at,gain,length,hz){
    const t=now+at,buf=audio.createBuffer(1,Math.round(audio.sampleRate*length),audio.sampleRate),data=buf.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*Math.pow(1-i/data.length,3);
    const source=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();source.buffer=buf;
    filter.type='bandpass';filter.frequency.value=hz;filter.Q.value=.8;level.gain.value=gain;source.connect(filter).connect(level).connect(master);source.start(t);end=Math.max(end,at+length+.04)
   }
   function strike(offset,semitones,level,buffer=bellBuffer,tail=duration){
    const playbackRate=2**(semitones/12);
    const source=audio.createBufferSource(),gain=audio.createGain();source.buffer=buffer;
    source.playbackRate.value=playbackRate;gain.gain.value=level;
    source.connect(gain).connect(master);source.start(now+offset);
    end=Math.max(end,offset+tail/playbackRate+.04)
   }
   if(kind==='arrive'){
    // A bright cast-brass double ring, distinct from the next-stop chime.
    if(!arrivalBuffer){
     const samples=harborBell(audio.sampleRate);
     arrivalBuffer=audio.createBuffer(1,samples.length,audio.sampleRate);
     arrivalBuffer.getChannelData(0).set(samples);
    }
    strike(0,0,.90,arrivalBuffer,arrivalTail);strike(.241,0,.75,arrivalBuffer,arrivalTail);
    document.documentElement.dataset.bellSource='tuned';
   }else if(kind==='depart'){
    // The raised signal hangs briefly, then drops toward the low traction tone.
    strike(0,12,.57);strike(.174,7,.38);strike(.319,0,.51);
    tone(231,.233,.040,.41,'sine',106);tone(403,.254,.018,.34,'sine',179);
    document.documentElement.dataset.bellSource='tuned';
   }else if(kind==='door-slide'){
    // Soft airlock release, with a rounded onset and no sharp mechanical transient.
    const length=.22,t=now;
    if(!brushBuffer){
     brushBuffer=audio.createBuffer(1,Math.round(audio.sampleRate*length),audio.sampleRate);
     const sample=brushBuffer.getChannelData(0);
     let airflow=0;
     for(let i=0;i<sample.length;i++){
      const s=i/audio.sampleRate;
      const edge=Math.min(1,s/.021);
      const envelope=edge*edge*(3-2*edge)*Math.exp(-s/.077)*Math.min(1,(length-s)/.045);
      airflow+=.26*((Math.random()*2-1)-airflow);
      sample[i]=airflow*envelope;
     }
    }
    const brush=audio.createBufferSource(),filter=audio.createBiquadFilter(),level=audio.createGain();
    brush.buffer=brushBuffer;filter.type='bandpass';filter.Q.value=.60;
    filter.frequency.setValueAtTime(1650,t);filter.frequency.exponentialRampToValueAtTime(1160,t+.075);
    filter.frequency.exponentialRampToValueAtTime(720,t+length);
    level.gain.value=.073;
    brush.connect(filter).connect(level).connect(master);brush.start(t);end=Math.max(end,length+.04);
   }else if(kind==='menu-dismiss'){
    // A soft falling pop, shorter and softer than an intentional button press.
    tone(364,0,.046,.080,'sine',234);
    tone(642,.008,.011,.044,'sine',425);
   }else if(kind==='advance'||kind==='menu-click'||kind==='board-click'){
    tone(428,0,kind==='board-click'?.107:.037,.065,'sine',307);
    mechanical(.004,kind==='board-click'?.073:.025,.026,1150);
   }else if(kind==='brake'||kind==='miss'){
    const full=kind==='brake';
    mechanical(0,full?.26:.10,full?.116:.052,full?1260:1540);tone(full?186:220,0,full?.105:.052,.15,'triangle',full?83:155);
    if(full){mechanical(.088,.16,.067,880);tone(132,.08,.064,.14,'triangle',69)}
   }else{
    const top=kind==='correct'&&points===100;
    for(const cue of cues[points]||cues[30])strike(...cue);
    if(top){
     // A very soft lower D/A gives the final octave a warm tail instead of another clank.
     tone(base*.5,.409,.057,.48);tone(base*.75,.428,.028,.36)
    }
    document.documentElement.dataset.bellSource='tuned';
   }
   document.documentElement.dataset.lastCue=kind==='correct'&&points===100?'san-krillion':kind;
   setTimeout(()=>{master.disconnect();guard?.disconnect();trolleyOutput?.disconnect()},Math.ceil((end+.10)*1000));
  };
  if(audio.state==='running'){voice();return true}
  if(onDemand||kind!=='arrive')audio.resume().then(()=>{if(audio.state==='running')voice()}).catch(()=>{});
 }catch{}
 return false;
}
if(typeof module!=='undefined')module.exports={bellSamples,cues};
return {arm,play};
})();
