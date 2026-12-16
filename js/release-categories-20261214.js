/* Official faculty and second-Enter correction release. */
globalThis.SAN_ENABLE_HOUSING_RELEASE=true;
globalThis.SAN_ENABLE_FACULTY_RELEASE=true;
/* One world coordinate, one camera, and an unbroken horizontal rail. */
const MesaWorld=(()=>{
'use strict';
const canvas=document.querySelector('#mesa-world'),c=canvas.getContext('2d',{alpha:false}),mq=matchMedia('(prefers-reduced-motion: reduce)');
const plates={Day:'world-day-clean.webp',Sunset:'world-night-clean.webp',Night:'world-night-composed.webp'};
const sceneImages=new Map(),atlases=new Map();
let phase='Night';
const pendingPlate={naturalWidth:0,naturalHeight:0};
function loadPlate(file){
 if(!sceneImages.has(file)){const image=new Image();image.src='./assets/art/'+file;sceneImages.set(file,image)}
 return sceneImages.get(file);
}
function currentPlate(){
 const base=loadPlate(plates[phase]);
 // The night plate includes its sky mask and route seam. A partially loaded
 // mask can no longer paint over an unready landmark on either viewport.
 if(phase==='Night'){
  if(base.naturalWidth)return base;
  const plain=loadPlate(plates.Sunset);
  return plain.naturalWidth?plain:pendingPlate;
 }
 if(!base.naturalWidth)return pendingPlate;
 const join=loadPlate(phase==='Day'?'route-join-day.webp':'route-join-sunset.webp');
 const cached=atlases.get(phase);
 if(cached&&(cached.joined||!join.naturalWidth))return cached;
 const scene=document.createElement('canvas');scene.width=base.naturalWidth;scene.height=base.naturalHeight;
 const paint=scene.getContext('2d');paint.drawImage(base,0,0);
 if(join.naturalWidth)paint.drawImage(join,1216,0);
 if(phase==='Day')liftDaySky(paint,scene.width,scene.height);
 const foreground=phase==='Sunset'?separateSunsetClouds(paint,scene.width,scene.height):null;
 const plate={source:scene,foreground,naturalWidth:scene.width,naturalHeight:scene.height,joined:!!join.naturalWidth};
 atlases.set(phase,plate);
 return plate;
}
// Keep the painted landmarks, but let one continuous sky show through the
// daytime panorama. Key only cool sky colors above the local roof/horizon;
// the warm stucco and the darker palms are foreground, not a sky overlay.
// The first plate is traced along the campus roofline. A rectangular
// stucco exclusion left a patch of the old blue sky beside the bell tower.
const DAY_HORIZON=[
 [0,182],[360,182],[374,181],[376,153],[389,141],[418,132],[449,132],
 [460,129],[471,120],[472,104],[484,103],[495,83],[497,66],[505,65],
 [516,48],[516,32],[528,25],[537,22],[546,22],[556,25],[564,31],
 [565,47],[572,64],[586,66],[588,84],[598,103],[607,103],[609,122],
 [621,130],[646,131],[683,134],[696,144],[704,154],[705,182],
 [845,182],[860,179],[866,171],[870,172],[884,174],[893,184],
 [898,204],[916,194],[969,181],[1000,175],[1031,186],[1072,195],
 [1073,243],[1120,246],[1156,243],[1188,238],[1215,226],
 [1216,178],[1380,227],[1570,233],[1760,221],[1850,298],
 [1990,324],[2080,205],[2250,178],[2380,154],[2630,202],
 [2750,209],[2940,230],[3060,268],[3392,268]
];
function liftDaySky(paint,width,height){
 const cap=Math.min(height,326),frame=paint.getImageData(0,0,width,cap),p=frame.data;
 let seg=0;
 for(let x=0;x<width;x++){
  while(seg<DAY_HORIZON.length-2&&x>DAY_HORIZON[seg+1][0])seg++;
  const [a,lo]=DAY_HORIZON[seg],[b,hi]=DAY_HORIZON[seg+1];
  const yMax=lo+(hi-lo)*(x-a)/(b-a),front=x<1216;
  for(let y=0;y<Math.min(cap,yMax+(front?3:0));y++){
   const i=4*(y*width+x),r=p[i],g=p[i+1],b=p[i+2];
   const blue=smooth((b-r-10)/20)*smooth((b-g-4)/17)*smooth((g-93)/28)*smooth((g-r+4)/14);
   const cloud=smooth((b-r+19)/7)*smooth((b-g+12)/8)*smooth((g-158)/32)*smooth((g-r+13)/6);
   // A continuous soft key avoids straight cuts through the old cloud wisps.
   // The roofline protects stucco, dark arch interiors and foreground palms.
   const wisp=front?smooth((Math.min(r,g,b)-155)/32)*smooth((b-r+26)/11)*smooth((b-g+13)/12):0;
   const edge=front?smooth((yMax+2-y)/4):smooth((yMax+8-y)/13);
   p[i+3]=Math.round(255*(1-Math.max(blue,cloud,wisp)*edge));
  }
 }
 paint.putImageData(frame,0,0);
}
// Sample clear sky near the painted wisps. Keep the source foreground
// separate so drifting clouds are behind the tower, palms and roofline.
function separateSunsetClouds(paint,width,height){
 const cap=Math.min(height,300),frame=paint.getImageData(0,0,width,cap),pixels=frame.data;
 const matte=document.createElement('canvas');matte.width=width;matte.height=height;
 const mc=matte.getContext('2d');mc.drawImage(paint.canvas,0,0);
 const mask=mc.getImageData(0,0,width,cap),mp=mask.data,step=56,cols=Math.ceil(width/step)+1;
 const skyPixel=(r,g,b)=>smooth((b-g-26)/17)*smooth((b-106)/23)*smooth((b-r+99)/30)*smooth((r-60)/18)*smooth((137-g)/19);
 const ceiling=new Float32Array(width);
 let segment=0;
 for(let x=0;x<width;x++){
  while(segment<DAY_HORIZON.length-2&&x>DAY_HORIZON[segment+1][0])segment++;
  const [l,lo]=DAY_HORIZON[segment],[r,hi]=DAY_HORIZON[segment+1];
  ceiling[x]=lo+(hi-lo)*(x-l)/(r-l);
 }
 const samples=new Array(cols*cap);
 for(let y=0;y<cap;y+=4)for(let col=0;col<cols;col++){
  const preferred=[],spare=[];
  for(let k=-56;k<=56;k+=7)for(let dy=-4;dy<=4;dy+=4){
   const x=col*step+k,q=y+dy;if(x<0||x>=width||q<0||q>=cap||q>ceiling[x])continue;
   const i=4*(q*width+x),r=pixels[i],g=pixels[i+1],b=pixels[i+2];
   if(skyPixel(r,g,b)<.92)continue;
   (b-r>3?preferred:spare).push([r,g,b]);
  }
  const pool=preferred.length>=5?preferred:spare;
  if(pool.length>=5){pool.sort((a,b)=>a[0]-b[0]);samples[y*cols+col]=pool[Math.floor(pool.length*.35)]}
 }
 for(let y=0;y<cap;y++)for(let x=0;x<width;x++){
  const i=4*(y*width+x),r=pixels[i],g=pixels[i+1],b=pixels[i+2];
  const key=skyPixel(r,g,b)*smooth((Math.min(cap,ceiling[x]+5)-y)/12)*smooth((2790-x)/280);
  if(key<.015)continue;
  mp[i+3]=Math.round(255*(1-key));
  const col=Math.floor(x/step),row=y-y%4,next=Math.min(row+4,cap-1-(cap-1)%4);
  const u=x/step-col,v=(y-row)/4;
  const a=samples[row*cols+col],bb=samples[row*cols+col+1],cc=samples[next*cols+col],d=samples[next*cols+col+1];
  const left=a&&cc?a.map((n,j)=>lerp(n,cc[j],v)):a||cc;
  const right=bb&&d?bb.map((n,j)=>lerp(n,d[j],v)):bb||d;
  const fill=left&&right?left.map((n,j)=>lerp(n,right[j],u)):left||right;
  if(!fill)continue;
  const fade=key*smooth((r-fill[0]-5)/19)*smooth(y/14)*.97;
  for(let j=0;j<3;j++){
   pixels[i+j]=Math.round(lerp(pixels[i+j],fill[j],fade));
   mp[i+j]=pixels[i+j];
  }
 }
 paint.putImageData(frame,0,0);mc.putImageData(mask,0,0);
 return {source:matte,naturalWidth:width};
}
function paintSunsetClouds(t,top){
 const mobile=compactScene(),n=mobile?3:4;
 for(let i=0;i<n;i++){
  const x=dayCloudX(t*.83,i,distance),y=Math.max(0,top)*.28+h*(.057+i*.059);
  const s=(.97+(i%3)*.19)*(mobile?1.19:1.65),path=SKY_CLOUDS[(i+1)%3];
  c.globalAlpha=(mobile?.47:.53)-i*.035;
  poly(path.map(([u,v])=>[x+u*s,y+v*s*.65]),'#eaa4bd');
  c.globalAlpha=.25;
  poly(path.map(([u,v])=>[x+5+u*s*.78,y+v*s*.47+1]),'#ffc5b1');
  c.globalAlpha=.17;
  box(x+s*9,y+s*9,29*s,1.4*s,'#f29baf');
 }
 c.globalAlpha=1;
}
function sceneTime(now){
 const sun=Mesa.sunAngle(now);
 // The warm twilight artwork bridges both sunrise and sunset.
 return sun>=-6&&sun<=6?'Sunset':sun>6?'Day':'Night';
}
let w=480,h=300,distance=0,until=0,motion=null,day=0,dusk=0,mode='home',mixView=1,at=0,nextTime=0,burst=null,arrivalAt=null,arrivalBell=null,departureAt=null,platformReadyAt=null,idleWash=.05;
const clamp=(n,a=0,b=1)=>Math.min(b,Math.max(a,n)),lerp=(a,b,t)=>a+(b-a)*t;
const color=(a,b,t)=>'rgb('+a.map((v,i)=>Math.round(lerp(v,b[i],t))).join(',')+')';
const rnd=(i)=>{let n=Math.imul(i|0,0x85ebca6b)^0x9e3779b9;n=Math.imul(n^(n>>>16),0xc2b2ae35);return ((n^(n>>>13))>>>0)/4294967296};
const phone=matchMedia('(pointer:coarse) and (max-width: 950px)');
const previewSunset=window.parent!==window&&new URLSearchParams(location.search).get('scene')==='sunset';
function compactScene(){return phone.matches||(window.parent!==window&&innerWidth<=560&&innerHeight>innerWidth)}
function size(){
 const px=innerWidth<690?1.50:2.16;
 const width=Math.max(195,Math.round((compactScene()?canvas.clientWidth||innerWidth:innerWidth)/px));
 const height=Math.max(220,Math.round((compactScene()?canvas.clientHeight||innerHeight:innerHeight)/px));
 if(canvas.width===width&&canvas.height===height)return;
 w=canvas.width=width;h=canvas.height=height;c.imageSmoothingEnabled=false;at=-1000
}
const box=(x,y,a,b,f)=>{c.fillStyle=f;c.fillRect(Math.round(x),Math.round(y),Math.ceil(a),Math.ceil(b))};
function poly(points,f){c.beginPath();points.forEach(([x,y],i)=>i?c.lineTo(Math.round(x),Math.round(y)):c.moveTo(Math.round(x),Math.round(y)));c.closePath();c.fillStyle=f;c.fill()}
const cabinWindows=[-55,-41,-27,16,30,44];
const onboard=new Set(cabinWindows.keys());
function fillArrivalSeats(){
 onboard.clear();
 for(let i=0;i<cabinWindows.length;i++)onboard.add(i);
}
const boarding=new Map(),naturalRideEvents=new Map(),seatedUntil=new Map();
let doorsSince=0,doorsUntil=0,hoverDoor=0,doorFrameAt=0,doorSoundLatch=false;
function addPassenger(){
 const all=Array.from({length:cabinWindows.length*2},(_,i)=>i);
 const vacant=all.filter(i=>!onboard.has(i));
 const unused=vacant.filter(i=>i<cabinWindows.length&&!onboard.has(i+cabinWindows.length));
 const pool=unused.length?unused:vacant;
 if(pool.length)onboard.add(pool[Math.floor(Math.random()*pool.length)]);
}
function leavePassenger(){
 if(!onboard.size)return false;
 const slots=[...onboard];onboard.delete(slots[Math.floor(Math.random()*slots.length)]);return true;
}
// Occupied seats are the only marks inside the six cabin windows.
function drawPassengers(){
 for(const id of onboard){
  const offset=cabinWindows[id%cabinWindows.length];
  const u=offset+(id<cabinWindows.length?2:6);
  box(u,-28,3,5,'#66192f');
  box(u,-28,3,3,day>.45?'#ff9ea8':'#df3353');
  box(u,-28,1,1,'#ffe0d9');
 }
}
function holdDoors(ts,until){
 if(ts>doorsUntil+180||doorsUntil===0)doorsSince=ts-15;
 doorsUntil=Math.max(doorsUntil,until);
}
function doorsOpen(ts){
 if(mode!=='home'||!doorsUntil||ts>doorsUntil+180)return 0;
 if(mq.matches)return ts<=doorsUntil?1:0;
 return smooth((ts-doorsSince)/148)*(1-smooth((ts-doorsUntil)/180));
}
function coach(x,y,rolling,open=0,ctx=c,rect=box,shape=poly,daylight=day){
 ctx.save();ctx.translate(Math.round(x),Math.round(y));
 // The trolley sprite never tilts: both bogies stay level on the rail.
 rect(-66,-6,131,6,'#231427');rect(-47,-1,18,3,'#231427');rect(29,-1,18,3,'#231427');rect(-45,0,13,4,'#40243c');rect(31,0,13,4,'#40243c');
 shape([[-68,-7],[-68,-28],[-62,-36],[-51,-42],[53,-42],[61,-37],[68,-29],[68,-7]],'#35172c');
 shape([[-65,-9],[-65,-27],[-59,-34],[-48,-39],[51,-39],[58,-35],[65,-28],[65,-9]],'#bd273b');
 rect(-62,-34,125,2,'#e87462');rect(-60,-31,120,15,'#d94951');
 rect(-61,-14,122,5,'#8d2237');rect(-65,-17,131,2,'#f39770');
 rect(-60,-9,121,2,'#5e2840');rect(-50,-41,101,2,'#ec8b68');
 rect(-13,-38,26,26,'#971e39');
 const doorShift=Math.round(open*10),doorsWidth=22-doorShift*2;
 rect(-11,-35,22,25,'#302133');
 if(doorShift)rect(-doorShift,-29,doorShift*2,17,'#9b614d');
 rect(-11,-35,Math.ceil(doorsWidth/2),21,'#e25a55');rect(11-Math.floor(doorsWidth/2),-35,Math.floor(doorsWidth/2),21,'#e25a55');
 if(!doorShift)rect(-1,-35,2,23,'#88213c');
 else rect(-doorShift,-12,2*doorShift,2,'#d09a72');
 for(const u of doorShift>1?cabinWindows:[-55,-41,-27,-9,2,16,30,44]){
  rect(u,-31,11,11,'#452942');rect(u+1,-30,9,9,daylight>.45?'#596c81':'#fbcb83');
  rect(u+1,-29,8,1,daylight>.45?'#a5babd':'#ffe2ac');
 }
 rect(-64,-29,4,12,'#734857');rect(60,-29,4,11,'#b37a79');rect(63,-14,3,3,daylight>.6?'#ffd9a0':'#fff1bd');
 rect(-67,-13,3,3,'#f17d81');rect(-57,-7,8,2,'#d49689');rect(51,-7,8,2,'#d49689');
 rect(-34,-39,14,2,'#ffd39c');rect(26,-39,14,2,'#f2b482');
 shape([[-9,-42],[0,-53],[6,-53],[0,-43]],'#533447');rect(-2,-55,15,2,'#8c697b');
 if(rolling){for(let i=0;i<10;i++){const d=((performance.now()/(18+i)+i*5)%27);rect(-66-d,3+rnd(i+97)*7,2,1,i%3?'#c3937d83':'#ffc97abd')}}
 ctx.restore()
}
const smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const themeMeta=document.querySelector('meta[name="theme-color"]');
let edgeColor='',groundEdgeColor='';
function skyRGB(p){
 const horizon=smooth(p/.58);
 if(phase==='Day'){
  const horizon=smooth(p/.68);
  return [18+91*horizon,142+63*horizon,224+25*horizon];
 }
 // Measured from clear sky along the upper edge of the sunset art.
 if(phase==='Sunset')return [100+148*horizon,67+91*horizon,156+14*horizon];
 return [10+26*horizon,18+34*horizon,41+50*horizon];
}
function sky(t){
 for(let y=0;y<h;y+=3){const rgb=skyRGB(clamp(y/h));box(0,y,w,3,color(rgb,rgb,0))}
}
function syncSkyEdge(){
 if(!compactScene()){
  if(edgeColor){themeMeta?.setAttribute('content','#f7f2e9');edgeColor=''}
  return;
 }
 // Match the canvas sky after its scene wash and display filter.
 const rgb=skyRGB(0).map((v,i)=>lerp(v,[21,15,34][i],mode==='home'?0:idleWash));
 const luma=.213*rgb[0]+.715*rgb[1]+.072*rgb[2];
 const saturation=mode==='home'?1:mode==='utility'?.70:.93,brightness=mode==='home'?1:mode==='utility'?.84:.97;
 const value='#'+rgb.map(n=>Math.round(clamp(lerp(luma,n,saturation)*brightness,0,255)).toString(16).padStart(2,'0')).join('');
 if(value!==edgeColor){
  edgeColor=value;
  document.documentElement.style.setProperty('--sky-edge',value);
  themeMeta?.setAttribute('content',value);
 }
 const ground=platformRGB(1).map((v,i)=>Math.round(lerp(v,[20,14,30][i],mode==='home'?0:.24)));
 const low='#'+ground.map(n=>n.toString(16).padStart(2,'0')).join('');
 if(low!==groundEdgeColor){
  groundEdgeColor=low;
  document.documentElement.style.setProperty('--platform-edge',low);
 }
}
const weatherSeed=Math.floor(Math.random()*65536);
const SKY_CLOUDS=[
 [[5,10],[5,7],[9,7],[9,5],[15,5],[15,3],[22,3],[22,5],[29,5],[29,8],[36,8],[36,10],[43,10],[43,13],[0,13],[0,10]],
 [[0,10],[4,10],[4,8],[8,8],[8,5],[12,5],[12,3],[19,3],[19,5],[23,5],[23,7],[29,7],[29,11],[33,11],[33,13],[0,13]],
 [[0,11],[6,11],[6,8],[13,8],[13,6],[23,6],[23,3],[30,3],[30,6],[36,6],[36,9],[44,9],[44,13],[50,13],[50,15],[0,15]]
];
function inRange(x,span){return ((x%span)+span)%span}
function platformRGB(depth){
 const light=[148-35*depth,120-27*depth,106-17*depth];
 const dark=[87-35*depth,61-25*depth,77-20*depth];
 const sunset=[131-48*depth,84-27*depth,85-20*depth];
 return dark.map((n,i)=>lerp(lerp(n,light[i],day),sunset[i],dusk*.65));
}
function paintPlatform(rail){
 const span=Math.max(1,h-rail);
 for(let y=Math.floor(rail);y<h;y+=2){
  const rgb=platformRGB(clamp((y-rail)/span));
  box(0,y,w,2,color(rgb,rgb,0))
 }
 // Restrained paving joints carry the platform into the foreground without stretching the scene.
 for(let ring=1;ring<=5;ring++){
  const p=(ring/5)**1.45,y=rail+span*p;
  box(0,y,w,1,'rgba(30,16,28,'+(.07+p*.11)+')');
  for(let col=-5;col<=5;col++){
   const shift=distance*.25,pitch=21+p*23;
   const x=w*.5+col*pitch-inRange(shift,pitch);
   box(x,y+1,1,Math.max(2,span*.042*p),'rgba(28,17,27,.11)');
  }
 }
}
function dayCloudX(t,i,parallax){
 const span=w+248;
 const mobile=compactScene(),speed=mobile?5.4+i*.56:13+i*1.15;
 return inRange(w*(.12+i*.235)+104+t*speed-parallax*(.026+i*.010),span)-104;
}
const desktopCloudLanes=[.073,.111,.158,.211,.230];
function paintDayClouds(t){
 const mobile=compactScene();
 for(let i=0;i<5;i++){
  const x=dayCloudX(t,i,distance),y=h*(mobile?.055+i*.053:desktopCloudLanes[i]),s=(.88+(i%3)*.27)*(w<340?1:1.45);
  const path=SKY_CLOUDS[i%3];
  c.globalAlpha=(mobile?.52:.67)-(i%3)*.055;
  poly(path.map(([u,v])=>[x+u*s,y+v*s]),'#e8f6ff');
  c.globalAlpha=.36;
  poly(path.map(([u,v])=>[x+5+u*s*.79,y+v*s*.69]),'#fffaf0');
  c.globalAlpha=.19;
  box(x+5*s,y+13*s,27*s,1.4*s,'#d2eaff');
 }
 c.globalAlpha=1;
}
function skylineMotion(t){
 const reduce=mq.matches, weatherLight=Math.max(day,dusk*.90);
 if(weatherLight>.24){
  const flock=!reduce&&weatherLight>.56?Mesa.skyWindow(t,'flock',weatherSeed):null;
  if(flock){
   const f=flock.t,k=flock.k,direction=k%2===0?1:-1,a=(weatherLight-.12)*Math.min(1,f*15,(1-f)*14),spread=11+rnd(k+91)*4;
   const lead=direction===1?lerp(-34,w+44,f):lerp(w+34,-44,f);
   const height=h*(.161+rnd(k+62)*.117)+Math.sin(f*2.7+k)*9;
   c.globalAlpha=a;
   for(let i=0;i<4;i++){
    const x=lead-i*spread*direction,y=height+i*2+(i%2?4:-2)+Math.sin(f*5-i)*1.5;
    const flap=Math.round(Math.sin(t*(11+i*.28)-i*.64)*2);
    poly([[x-4,y+flap],[x-2,y+Math.min(1,flap+1)],[x,y+1],[x+2,y+Math.min(1,flap+1)],[x+4,y+flap],[x+1,y-1],[x,y],[x-1,y-1]],'#292743')
   }
  }
 }
 c.globalAlpha=1;
 if(day<.65&&dusk<.89){
  const n=(1-day)*(1-dusk);
  for(let i=0;i<(w<340?29:41);i++){
   const x=inRange(rnd(i+401)*w-distance*.013,w),y=h*(.022+rnd(i+512)*.257);
   const a=n*Mesa.starLight(t,i);
   box(x,y,1,1,'rgba(248,233,219,'+a+')');
  }
  const shooting=!reduce&&day<.31&&dusk<.12?Mesa.skyWindow(t,'meteor',weatherSeed):null;
  if(shooting){
   const f=shooting.t,k=shooting.k,compact=w<340,run=Math.min(w*(compact?.25:.29),130),fall=compact?9+rnd(k+215)*6:12+rnd(k+215)*11;
   const x=w*((compact?.55:.43)+rnd(k+551)*.20)+f*run,y=h*((compact?.068:.075)+rnd(k+692)*(compact?.018:.065))+f*fall;
   const fade=Math.pow(Math.sin(f*Math.PI),.64)*n;
   for(let i=10;i>=0;i--){
    const dx=i*3.1,dy=dx*fall/run;
    box(x-dx,y-dy,i===0?2:1,i===0?2:1,'rgba(254,227,193,'+(1-i/11)*fade*.92+')');
   }
  }
 }
 c.globalAlpha=1;
}
function ambient(ts,scene,rail,anchor){
 const t=mq.matches?0:ts/1000;
 // Slow, independent breaths rather than simultaneous flashes.
 const lampPulse=(i,offset=0)=>.5-.5*Math.cos(2*Math.PI*(t/(4.7+(i%5)*.47)+i*.173+offset));
 const glow=(x,y,r,alpha)=>{
  if(!alpha||x<-r||x>w+r||y<-r||y>h+r)return;
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,'rgba(255,211,129,'+alpha+')');g.addColorStop(.23,'rgba(255,162,83,'+(alpha*.57)+')');g.addColorStop(1,'rgba(255,135,78,0)');
  box(x-r,y-r,r*2,r*2,g)
 };
 if(scene&&day<.82){
  const lamps=[[350,.615],[539,.744],[737,.606],[909,.623],[1067,.625],[1248,.580],[1522,.613],[1645,.526],[1931,.615],[2146,.589],[2491,.606],[2822,.583],[3109,.614],[3220,.530]];
  for(let i=0;i<lamps.length;i++){
   const [sx,sy]=lamps[i], x=(sx-scene.srcX)/scene.view*w, y=scene.top+scene.ht*sy;
   const light=(1-day)*(.12+.40*lampPulse(i,.09));
   glow(x,y,13+i%4,light);
  }
  glow(anchor+64,rail-15,16,(1-day)*(.36+.07*Math.sin(t*1.3)));
 }
 if(scene&&mode==='home'){
  // Snap the halo to the actual front-arcade and passage lanterns in the art.
  const plaza=[[46,274],[234,274],[332,273],[541,327],[542,352],[748,274],[812,272],[909,290]];
  for(let i=0;i<plaza.length;i++){
   const [u,v]=plaza[i],x=(u-scene.srcX)/scene.view*w,y=scene.top+scene.ht*v/450;
   const light=.045+(1-day)*(.12+.40*lampPulse(i,.28));
   glow(x,y,i===3?21:i===4?14:16,light);
   if(day<.68)box(x-1,y-1,2,2,'rgba(255,224,155,'+(light*1.24)+')')
  }
 }
 skylineMotion(t);
 for(let i=0;i<12;i++){
  const seed=891+i, rate=3+rnd(seed+8)*3.5, margin=20;
  const x=((rnd(seed)*(w+margin*2)+t*rate-distance*.16)%(w+margin*2)+w+margin*2)%(w+margin*2)-margin;
  const y=h*(.29+rnd(seed+44)*.40)+4*Math.sin(t*.57+i);
  const fade=.47+.39*Math.sin(t*.46+i*5.3),b=(.18+.24*(1-day))*fade;
  if(fade<.15)continue;
  box(x,y,i%7===0?2:1,1,'rgba(255,224,167,'+b+')');
  if(i%7===0&&day<.55)glow(x,y,4,b*.29)
 }
}
function coachArrival(ts,x,y){
 if(arrivalAt===null||mode!=='home'||mq.matches)return;
 const t=(ts-arrivalAt-INTRO_DELAY-INTRO_ROLL)/1000;
 if(t>1.04){arrivalAt=null;return}
 if(t<0)return;
 const windows=[-55,-41,-27,-9,2,16,30,44];
 for(let i=0;i<windows.length;i++){
  const age=(t-.085-i*.061)/.34;
  const a=age>0&&age<1?Math.sin(age*Math.PI)*.67:0;
  if(!a)continue;
  c.globalAlpha=a;box(x+windows[i]+1,y-30,9,9,'#fff4c7');
  c.globalAlpha=a*.17;box(x+windows[i]-2,y-32,15,13,'#ffd690');
 }
 const lamp=clamp((t-.42)/.57);
 if(lamp>0&&lamp<1){
  c.globalAlpha=Math.sin(lamp*Math.PI)*.48;
  box(x+63,y-15,4,4,'#fff9d8');box(x+60,y-13,11,1,'#fff0ac');
 }
 c.globalAlpha=1;
}
const people=[
 ['#a65c68','#3d3046','#f0bb97','#553448','#b98b55'],
 ['#789d9f','#3a4459','#d69d77','#432e3b','#a8706c'],
 ['#dfaf6c','#594755','#c28a64','#332a37','#815f75'],
 ['#8990aa','#39465b','#e6ba97','#302d42','#82785b'],
 ['#b4897f','#5d485a','#a97c65','#3a2936','#9ca591'],
 ['#879570','#3f4058','#e1a78a','#47313f','#a87077']
];
function rider(x,y,tone,gait,facing,alpha){
 if(alpha<=0)return;
 const [baseCoat,pants,face,hair,pack]=people[tone];
 const beach=['#e26979','#51b6a9','#f0b760','#ca79a2','#659bd4','#73c4a4'];
 const tee=['#ffe7ce','#c74354','#9db9ce','#eed875','#e17895','#75a889'];
 const coat=phase==='Day'?beach[tone]:phase==='Sunset'?tee[tone]:baseCoat;
 const lower=phase==='Day'?(tone%2===0?coat:pants):pants;
 const legY=phase==='Night'?y-6:y-3;
 const swing=Math.sin(gait),step=Math.round(swing*2),bob=Math.round(Math.abs(swing));
 const liftA=swing>.38?1:0,liftB=swing<-.38?1:0;
 const bagX=x+(facing>0?-6:3),bagY=y-13-bob;
 c.save();c.globalAlpha=alpha;
 box(x-5,y,11,1,'#29203179');
 box(x-2+step,y-6,2,6-liftA,lower);box(x+1-step,y-6,2,6-liftB,lower);
 if(phase!=='Night'){
  box(x-2+step,legY,2,3-liftA,face);box(x+1-step,legY,2,3-liftB,face);
 }
 if(phase==='Day'&&tone%2!==0)box(x-2,y-12-bob,5,5,face);
 box(x-3+step,y-1-liftA,3,1,'#382b3d');box(x+1-step,y-1-liftB,3,1,'#382b3d');
 // A two-tone pack with a flap, pocket and strap, always behind the direction of travel.
 box(bagX+1,bagY,3,9,'#332936');box(bagX,bagY+1,5,7,'#332936');
 box(bagX+1,bagY+1,3,6,pack);box(bagX+1,bagY+2,3,1,'#ffe3b06e');
 box(bagX+(facing>0?1:2),bagY+5,2,2,'#201c386b');
 if(phase==='Day'&&tone%2!==0){box(x-1,y-8-bob,5,2,coat);box(x-1,y-12-bob,1,4,coat)}
 else box(x-2,y-13-bob,6,7,coat);
 if(phase==='Night')box(x+(facing>0?-1:2),y-12-bob,1,5,'#3e3544');
 box(x+2*facing,y-10-bob+Math.sign(step),2,4,phase==='Day'?face:coat);
 if(phase==='Sunset')box(x+2*facing,y-8-bob+Math.sign(step),2,2,face);
 if(phase==='Night'){
  poly([[x-3,y-13-bob],[x-3,y-17-bob],[x-1,y-19-bob],[x+2,y-19-bob],[x+4,y-16-bob],[x+4,y-13-bob]],coat);
  box(x-1+facing,y-16-bob,3,4,face);box(x,y-12-bob,1,3,'#ead9cd');
 }else{
  box(x-1,y-16-bob,4,4,face);box(x-2,y-17-bob,5,2,hair);
  if(phase==='Day')box(x-1+facing,y-15-bob,4,1,'#211a32');
 }
 c.restore();
}
let walkTargets=[],heldWalker=null,walkerAnchor=0,walkerRail=0;
const droppedWalkers=new Map();
function resetWalkerDrag(){
 walkTargets=[];heldWalker=null;droppedWalkers.clear();
 boarding.clear();naturalRideEvents.clear();seatedUntil.clear();doorsSince=doorsUntil=hoverDoor=doorFrameAt=0;doorSoundLatch=false;
 document.body.classList.remove('platform-grab','platform-grabbing');
}
function walkerPoint(e){
 const b=canvas.getBoundingClientRect();
 return {x:(e.clientX-b.left)*w/(b.width||w),y:(e.clientY-b.top)*h/(b.height||h)};
}
function walkerTarget(e,touch=false){
 if(mode!=='home'||document.querySelector('dialog[open]')||
    e.target?.closest?.('button,a,input,select,textarea,dialog'))return null;
 const pt=walkerPoint(e),pad=touch?14:9;
 return walkTargets.slice().reverse().find(p=>Math.abs(pt.x-p[0])<=pad&&pt.y>=p[1]-(touch?25:21)&&pt.y<=p[1]+(touch?9:4))||null;
}
function grabWalker(p,point,id,input){
 const pt=walkerPoint(point),[x,y,look,,direction]=p;
 heldWalker={id,input,look,x,y,direction,dx:x-pt.x,dy:y-pt.y,px:pt.x,py:pt.y,lastAt:performance.now(),vx:0,vy:0};
 droppedWalkers.delete(look);document.body.classList.add('platform-grabbing');
}
function moveWalker(point){
 const pt=walkerPoint(point),now=performance.now();
 const x=clamp(pt.x+heldWalker.dx,7,w-7),y=clamp(pt.y+heldWalker.dy,19,h-1);
 const ms=Math.max(8,now-heldWalker.lastAt),dt=ms/1000,mix=ms>100?1:.57;
 heldWalker.vx=lerp(heldWalker.vx,clamp((pt.x-heldWalker.px)/dt,-470,470),mix);
 heldWalker.vy=lerp(heldWalker.vy,clamp((pt.y-heldWalker.py)/dt,-320,320),mix);
 heldWalker.x=x;heldWalker.y=y;heldWalker.px=pt.x;heldWalker.py=pt.y;heldWalker.lastAt=now;
}
function overCoachDoor(p,anchor=walkerAnchor,rail=walkerRail-1){
 // Test the rider's torso, not the mouse or finger, against the drawn doors.
 return !!p&&Math.abs(p.x-anchor)<=13&&p.y-9>=rail-37&&p.y-9<=rail-12;
}
function previewDoors(ts,anchor,rail){
 const target=overCoachDoor(heldWalker,anchor,rail)?1:0;
 const step=Math.max(0,Math.min(1,(ts-doorFrameAt)/(target?130:160)));
 doorFrameAt=ts;
 hoverDoor=mq.matches?target:clamp(hoverDoor+(target?step:-step));
 return smooth(hoverDoor);
}
function dropWalker(id,input,acceptDoor=false){
 if(!heldWalker||id!=null&&(heldWalker.id!==id||heldWalker.input!==input))return;
 const d=heldWalker,now=performance.now();heldWalker=null;
 document.body.classList.remove('platform-grabbing','platform-grab');
 if(acceptDoor&&mode==='home'&&overCoachDoor(d)){
  boardWalker(d.look,d.x,d.y,now);return;
 }
 // An idle hold drops straight down; a fresh drag carries its velocity into flight.
 const fresh=clamp(1-(now-d.lastAt-32)/155);
 const releaseVx=d.vx*fresh,vy=clamp(d.vy*fresh,-220,270);
 const hop=Math.min(138,Math.abs(releaseVx)*.33);
 droppedWalkers.set(d.look,{
  x:d.x,y:Math.min(d.y,walkerRail),vx:releaseVx/3,vy:Math.abs(releaseVx)>120&&Math.abs(vy)<110?Math.min(vy,-hop):vy,
  direction:d.direction,at:now
 });
}

addEventListener('pointerdown',e=>{
 if(e.pointerType!=='mouse'||e.button!==0||heldWalker)return;
 const p=walkerTarget(e);if(!p)return;
 grabWalker(p,e,e.pointerId,'mouse');
 try{e.target.setPointerCapture?.(e.pointerId)}catch{}
 if(e.cancelable)e.preventDefault();
},true);
addEventListener('pointermove',e=>{
 if(heldWalker?.input==='mouse'&&e.pointerId===heldWalker.id){
  if(e.buttons===0)dropWalker(e.pointerId,'mouse');else moveWalker(e);
 }else if(!heldWalker&&e.pointerType==='mouse')document.body.classList.toggle('platform-grab',!!walkerTarget(e));
},{passive:true,capture:true});
for(const type of ['pointerup','pointercancel','lostpointercapture'])addEventListener(type,e=>dropWalker(e.pointerId,'mouse',type==='pointerup'),true);
addEventListener('blur',()=>dropWalker());
// Only capture a finger that starts on a walker. Empty-space pulls still go
// to the home screen's normal squeeze gesture, and controls keep their taps.
const stopWalkerTouch=e=>{if(e.cancelable)e.preventDefault();e.stopImmediatePropagation()};
addEventListener('touchstart',e=>{
 if(e.touches.length!==1){if(heldWalker?.input==='touch')dropWalker();return}
 if(heldWalker)return;
 const t=e.changedTouches[0];if(!t)return;
 const p=walkerTarget({clientX:t.clientX,clientY:t.clientY,target:e.target},true);if(!p)return;
 grabWalker(p,t,t.identifier,'touch');stopWalkerTouch(e);
},{capture:true,passive:false});
addEventListener('touchmove',e=>{
 if(heldWalker?.input!=='touch')return;
 const t=Array.from(e.touches).find(t=>t.identifier===heldWalker.id);if(!t)return;
 moveWalker(t);stopWalkerTouch(e);
},{capture:true,passive:false});
for(const type of ['touchend','touchcancel'])addEventListener(type,e=>{
 if(heldWalker?.input!=='touch')return;
 const t=Array.from(e.changedTouches).find(t=>t.identifier===heldWalker.id);if(!t)return;
 dropWalker(t.identifier,'touch',type==='touchend');stopWalkerTouch(e);
},{capture:true,passive:false});
const platformGravity=790;
const coachRoofOffset=45; // Walker ground y minus the trolley roof y.
function descendingCrossing(d,y){
 if(d.y>=y)return null;
 return (Math.sqrt(d.vy*d.vy+2*platformGravity*(y-d.y))-d.vy)/platformGravity;
}
function boardWalker(look,x,y,at){
 if(boarding.has(look))return;
 const span=mq.matches?200:730;
 boarding.set(look,{x,y,at,span});
 holdDoors(at+50,at+span+100);
}
function boardingPoses(ts,anchor,rail){
 const poses=[];
 for(const [look,p] of boarding){
  const t=clamp((ts-p.at)/p.span);
  if(t>=1){
   addPassenger();seatedUntil.set(look,ts+2800);boarding.delete(look);continue;
  }
  if(mq.matches)continue;
  const approach=clamp(t/.79),drawIn=smooth((t-.64)/.36);
  const x=lerp(p.x,anchor,approach*approach);
  const y=lerp(p.y,rail-11,approach**1.55);
  poses.push({x,y,look,direction:x>anchor?-1:1,alpha:1-drawIn,scale:1-.28*drawIn,gait:0});
 }
 return poses;
}
function drawBoarder(p){
 c.save();c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.scale,p.scale);
 rider(0,0,p.look,p.gait,p.direction,p.alpha);c.restore();
}
function thrownX(d,time,min,max){
 let x=clamp(d.x,min,max),vx=d.vx;
 while(time>0&&Math.abs(vx)>.1){
  const edge=vx<0?min:max,until=(edge-x)/vx;
  if(until>=time){x+=vx*time;break}
  x=edge;time-=until;vx*=-.53;
 }
 return {x,vx};
}
function arrangedWalkers(people,ts,anchor,rail){
 walkerAnchor=anchor;walkerRail=Math.round(rail+1);
 const ground=people.filter(p=>p[2]!==heldWalker?.look&&!droppedWalkers.has(p[2])&&!boarding.has(p[2])&&!(seatedUntil.get(p[2])>ts));
 const air=[];
 if(mode!=='home'||motion||distance>.2||mixView<.995||platformReadyAt===null){walkTargets=[];return {ground,air}}
 for(const [look,d] of droppedWalkers){
  const min=8,max=w-8,y0=Math.min(d.y,walkerRail),height=walkerRail-y0;
  const flight=mq.matches?0:(Math.sqrt(d.vy*d.vy+2*platformGravity*height)-d.vy)/platformGravity;
  const age=Math.max(0,(ts-d.at)/1000),roof=walkerRail-coachRoofOffset;
  // Board only on a real descending crossing of the parked roof. Hovering,
  // crossing the side of the car, or landing next to it never counts.
  const crossing=descendingCrossing(d,roof);
  if(crossing!==null&&age>=crossing){
   const hit=thrownX(d,crossing,min,max);
   if(Math.abs(hit.x-anchor)<=60){
    boardWalker(look,hit.x,roof,d.at+crossing*1000);
    droppedWalkers.delete(look);continue;
   }
  }
  if(age<flight){
   const pos=thrownX(d,age,min,max);
   const y=y0+d.vy*age+platformGravity*age*age/2;
   air.push([pos.x,Math.max(18,y),look,0,Math.abs(pos.vx)>5?Math.sign(pos.vx):d.direction,1]);
   continue;
  }
  const landed=thrownX(d,flight,min,max),len=max-min;
  const forward=(Math.abs(landed.vx)>5?landed.vx:d.direction)>0;
  const initial=forward?landed.x-min:2*len-landed.x+min;
  const offset=len>0?inRange(initial+(mq.matches?0:(age-flight)*14),2*len):0;
  const x=min+Math.min(offset,2*len-offset),direction=offset<len?1:-1;
  ground.push([x,walkerRail,look,mq.matches?0:(age-flight)*6.9,direction,1]);
 }
 if(heldWalker)air.push([heldWalker.x,heldWalker.y,heldWalker.look,0,heldWalker.direction,1]);
 walkTargets=ground.filter(p=>p[0]>=0&&p[0]<=w&&Math.abs(p[0]-anchor)>68);
 return {ground,air};
}
const platformWalks=[
 // Side, direction, path, walking speed, and entry delay after the camera settles.
 [-1, 1,1,17,.32],[1,-1,1,15,.86],
 [1, 1,0,16,1.74],[-1,-1,0,14,2.25],
 [-1,1,2,15,3.0],[1,-1,2,17,3.72]
];
const INTRO_DELAY=280,INTRO_ROLL=1230,INTRO_RING_AT=.55;
function openingCoach(ts,anchor){
 if(arrivalAt===null||mode!=='home'||mq.matches)return {x:anchor,phase:'parked',rolling:false};
 const elapsed=ts-arrivalAt;
 if(arrivalBell&&elapsed>=INTRO_DELAY+INTRO_ROLL*INTRO_RING_AT){
  const bell=arrivalBell;arrivalBell=null;
  if(document.visibilityState!=='hidden'&&elapsed<INTRO_DELAY+INTRO_ROLL*(INTRO_RING_AT+.22))bell();
 }
 if(elapsed>INTRO_DELAY+INTRO_ROLL+1070){arrivalAt=null;arrivalBell=null}
 if(elapsed<INTRO_DELAY)return {x:-78,phase:'waiting',rolling:false};
 const u=clamp((elapsed-INTRO_DELAY)/INTRO_ROLL);
 // Ease in, cover ground visibly, and brake into the same continuous-world anchor.
 const ease=u*u*(3-2*u);
 return {x:lerp(-78,anchor,ease),phase:u<1?'entering':'parked',rolling:u<1}
}
function platform(ts,anchor,rail){
 if(mode!=='home'||motion||distance>.2||mixView<.995){platformReadyAt=null;return []}
 if(platformReadyAt===null)platformReadyAt=ts+360;
 const time=(ts-platformReadyAt)/1000;
 if(time<0)return [];
 // Match the drawn top edge of the platform for every walker.
 const ground=Math.round(rail+1);
 if(mq.matches)return [[anchor-77,ground,1,0,1,.9],[anchor+79,ground,2,0,-1,.9]];
 const outside=anchor+12,inside=31,length=outside-inside;
 return platformWalks.flatMap(([side,direction,lane,speed,delay],look)=>{
  if(time<delay||(w<260&&lane===2))return [];
  const widthTime=length/speed,loop=widthTime+2.8,elapsed=inRange(time-delay,loop);
  if(seatedUntil.has(look)){
   if(seatedUntil.get(look)<=ts&&elapsed>=widthTime)seatedUntil.delete(look);
   return [];
  }
  if(elapsed>=widthTime)return [];
  const d=inside+speed*(direction>0?elapsed:widthTime-elapsed),x=anchor+side*d;
  const cycle=Math.floor((time-delay)/loop),seen=naturalRideEvents.get(look)===cycle;
  if(look!==heldWalker?.look&&!droppedWalkers.has(look)&&!boarding.has(look)&&!(seatedUntil.get(look)>ts)){
   // Ambient riders disappear behind the carriage. Only a roof landing opens the front doors.
   // Debit the occupied window as the walker becomes visible beside the car.
   if(!seen&&(direction>0?d>=68:d<=58)){
    naturalRideEvents.set(look,cycle);
    if(direction>0)leavePassenger();
    else addPassenger();
   }
  }
  if(direction<0&&naturalRideEvents.get(look)===cycle)return [];
  // Never pop the sprite in or out in view: endpoints are behind the car or offscreen.
  return [[x,ground,look,elapsed*6.9,side*direction,.96]]
 }).sort((a,b)=>a[1]-b[1]);
}
function tracksideMarkers(anchor,rail){
 if(mode!=='ride')return;
 // The marks share the sleepers' world-to-screen scale. They pass under
 // the screen-space trolley center at the exact distance on the sign.
 const scale=.77,lastDistance=7*Mesa.rideDistance(100);
 const near=distance+(18-anchor)/scale,far=distance+(w-18-anchor)/scale;
 const milestones=[100,250,500,1000,1500];
 for(let m=2000;m<=lastDistance;m+=1000)milestones.push(m);
 const visible=milestones.filter(m=>m<=lastDistance&&m>=near&&m<=far);
 if(!visible.length)return;
 const y=Math.round(rail);
 const bright=day>.85;
 c.save();
 c.font='bold 7px "Plex Readout", monospace';
 c.textAlign='center';c.textBaseline='top';
 c.lineWidth=1.5;c.lineJoin='round';
 c.strokeStyle=bright?'#533b35':'#251827';
 c.fillStyle=bright?'#fff1dd':'#eed7cb';
 for(const m of visible){
  const x=Math.round(anchor+(m-distance)*scale);
  const label=m.toLocaleString('en-US')+' m';
  c.globalAlpha=m>=500?.94:.78;
  c.fillRect(x,y+13,1,5);
  c.strokeText(label,x,y+21);
  c.fillText(label,x,y+21);
 }
 c.restore();
}

function frame(ts){
 if(ts>nextTime){
  phase=previewSunset?'Sunset':sceneTime(new Date());
  day=phase==='Day'?1:phase==='Sunset'?.66:0;
  dusk=phase==='Sunset'?1:0;
  nextTime=ts+15000;
  canvas.dataset.daylight=phase;
  document.documentElement.dataset.daylight=phase;
 }
 if(motion){const t=clamp((ts-motion.start)/motion.ms);distance=lerp(motion.from,motion.to,t*t*(3-2*t));if(t>=1){distance=motion.to;motion=null}}
 let departing=departureAt!==null?(ts-departureAt)/700:1;
 if(departing>=1){departureAt=null;departing=1}
 const rolling=!!motion,starting=departing<1;
 if(burst&&ts-burst.at>880)burst=null;
 const beat=burst?clamp((ts-burst.at)/820):1;
 const shade=mode==='home'?0:mode==='ride'?.13:.32;idleWash=mq.matches?shade:lerp(idleWash,shade,.10);
 const jolt=burst&&!mq.matches?Math.sin((ts-burst.at)/37)*Math.pow(1-beat,3)*(burst.points?3:1.4):0;
 mixView=mq.matches?(mode==='home'?1:0):lerp(mixView,mode==='home'?1:0,.11);
 if(ts-at<(rolling||burst||arrivalAt!==null||starting||mode==='home'&&!mq.matches?20:60))return;at=ts;
 sky(ts);syncSkyEdge();
 if(phase==='Day')paintDayClouds(mq.matches?0:ts/1000);
 const mobile=compactScene(),anchor=w*.50;
 const phonePortrait=mobile&&innerWidth<=560&&innerHeight>innerWidth;
 const rail=h*(lerp(.78,.67,mixView)+(phonePortrait?.028*mixView:0));
 const current=currentPlate();
 // Phone geometry is unchanged. On a laptop project the whole artwork from the
 // viewport's top edge, pinning its ground line to the trolley track.
 const sourceH=current.naturalHeight||450;
 const mobileH=h*lerp(.77,.60,mixView);
 // The sunset plate has its own painted sky. Keep it behind the entire
 // viewport instead of dropping its top edge into a mismatched sky stripe.
 const sunsetFit=Math.max(mobileH,rail/.872);
 const sunsetSkyBuffer=phonePortrait&&mode==='home'&&phase==='Sunset';
 const destH=mobile?(phase==='Sunset'?sunsetFit*(sunsetSkyBuffer?.76:1):mobileH):Math.max(rail/.872,w*sourceH/1080);
 const top=rail-.872*destH;let scenery=null;
 canvas.dataset.artTop=current.naturalWidth?String(Math.max(0,Math.round(top))):'loading';
 canvas.dataset.sceneFit=sunsetSkyBuffer?'short-hall-v3':'standard';
 if(mobile)paintPlatform(rail);
 if(current.naturalWidth){
  const aw=current.naturalWidth,ah=current.naturalHeight;
  const softView=lerp(800,920,mixView);
  const mobileView=Math.min(softView,w/Math.max(w/softView,h*.56/450));
  const view=mobile?mobileView*mobileH/destH:w*ah/destH;
  const pos=clamp(distance/3500);
  const srcX=Math.round(clamp(540-view*.5+pos*(aw-1080),0,aw-view));
  function layer(img,alpha){
   if(!img.naturalWidth||alpha<=0)return;
   c.globalAlpha=alpha;
   c.drawImage(img.source||img,srcX,0,view,ah,0,Math.round(top),w,Math.ceil(destH));
   c.globalAlpha=1
  }
  if(sunsetSkyBuffer&&top>0){
   // Fill the headroom with sky color only. Stretching a source row
   // copied the first pixels of the palms into tall vertical stripes.
   const cap=Math.round(top),edge=c.createLinearGradient(0,0,0,Math.max(1,cap));
   edge.addColorStop(0,'#64439c');edge.addColorStop(1,'#67469d');
   box(0,0,w,cap,edge);
  }
  layer(current,1);
  if(phase==='Sunset'&&current.foreground){
   paintSunsetClouds(mq.matches?0:ts/1000,top);
   layer(current.foreground,1);
  }
  scenery={srcX,view,top,ht:destH};
 }
 const earth=color([65,41,58],[126,102,94],day),surface=color([95,62,77],[172,137,116],day);
 if(!mobile)box(0,rail+11,w,h-rail+2,earth);
 box(0,rail+1,w,12,surface);
 const dx=distance*.77;
 for(let x=-32;x<w+32;x+=13){const u=x-(dx%13);box(u,rail+1,6,12,'#5d3a4c');box(u,rail+4,5,1,'#ca9979')}
 box(0,rail+2,w,2,day>.5?'#ecb78c':'#dcb3a0');box(0,rail+8,w,2,day>.5?'#644a62':'#6b4a64');
 for(let j=0;j<90;j++){const x=((rnd(j+29)*w*1.3-dx*.94)%(w*1.3)+w*1.3)%(w*1.3);const y=rail+19+rnd(j+12)*(h-rail-18);if(x<w)box(x,y,2+rnd(j+6)*9,1+rnd(j+150),j%5?'#e5a99322':'#31152e44')}
 if(mode!=='home')box(0,0,w,h,'rgba(21,15,34,'+idleWash+')');
 tracksideMarkers(anchor,rail);
 // Lights and weather are drawn after the scenery wash, not dimmed with the buildings.
 ambient(ts,scenery,rail,anchor);
 const entering=openingCoach(ts,anchor);
 const originalPeople=entering.phase==='parked'?platform(ts,anchor,rail):[];
 if(entering.phase!=='parked')platformReadyAt=null;
 const {ground:platformPeople,air:liftedPeople}=arrangedWalkers(originalPeople,ts,anchor,rail);
 canvas.dataset.introCoach=entering.phase;
 canvas.dataset.coachX=String(Math.round(entering.x));
 if(platformPeople.length){
  // Hide feet and shadows under the carriage as well as torsos behind it.
  c.save();c.beginPath();c.rect(0,0,Math.round(anchor)-66,h);
  c.rect(Math.round(anchor)+66,0,w,h);c.clip();
  for(const person of platformPeople)rider(...person);
  c.restore();
 }
 if(mode!=='utility'){c.globalAlpha=mode==='home'?(platformPeople.length?1:.96):.89}
 const coachX=entering.x+jolt,coachY=rail-2-Math.max(0,jolt*.8);
 const passengers=boardingPoses(ts,anchor,rail);
 const open=mode==='home'&&entering.phase==='parked'
  ?Math.max(doorsOpen(ts),previewDoors(ts,anchor,rail)):0;
 if(open>.12&&!doorSoundLatch){doorSoundLatch=true;canvas.dispatchEvent(new Event('san-door-open'))}
 else if(open<.04)doorSoundLatch=false;
 coach(coachX,coachY,rolling||starting||entering.rolling,open);
 c.globalAlpha=1;
 coachArrival(ts,anchor,rail-2);
 if(entering.phase!=='waiting'){
  c.save();c.translate(Math.round(coachX),Math.round(coachY));
  drawPassengers();c.restore();
 }
 for(const p of passengers)drawBoarder(p);
 for(const riderPose of liftedPeople)rider(...riderPose);
 canvas.dataset.onboard=String(onboard.size);
 canvas.dataset.coachDoors=open>.12?'open':'closed';
 canvas.dataset.draggingWalker=heldWalker?'yes':'no';
 canvas.dataset.platformWalkers=String(platformPeople.filter(([x])=>x>0&&x<w&&Math.abs(x-anchor)>67).length);
 if(burst&&!mq.matches){
  const b=burst, n=b.points===100?36:b.points>=85?28:b.points>=60?20:b.points?12:5;
  if(b.points&&beat<.52){
   const q=beat/.52,r=12+q*(b.points>=85?82:58);
   c.globalAlpha=.48*(1-q);
   for(let i=0;i<12;i++){const a=i*Math.PI/6;box(anchor+Math.cos(a)*r,rail-21+Math.sin(a)*r*.38,2,2,b.ink)}
   c.globalAlpha=1
  }
  for(let i=0;i<n;i++){
   const delay=(i%5)*.022,t=clamp(beat-delay);if(t===0||t>=.72)continue;
   const a=rnd(i+101),speed=b.points?1:.43;
   const x=anchor+(a-.5)*104+(a-.51)*t*95*speed;
   const y=rail-11-rnd(i+22)*32-t*(18+rnd(i+17)*70)*speed+t*t*55;
   c.globalAlpha=1-t/.74;box(x,y,i%7===0?4:2,i%7===0?4:2,i%3===0?'#fff3c7':b.ink);
   if(i%7===0){box(x-2,y+1,8,1,b.ink);box(x+1,y-2,1,8,b.ink)}
  }
  c.globalAlpha=1
 }
 const tally=document.getElementById('live-score');
 if(tally){const score=Math.round(distance/5)+' pts';if(tally.textContent!==score)tally.textContent=score}
 canvas.dataset.dayArt=phase==='Day'&&current.naturalWidth?'ready':'off';
 canvas.dataset.scenePlate=current.naturalWidth?phase:'loading';
 canvas.dataset.distance=String(Math.round(distance));canvas.dataset.moving=String(rolling);
 const label=document.getElementById('live-height');if(label)label.textContent=Mesa.distanceLabel(Math.round(distance));
 const marker=document.getElementById('altitude-marker');if(marker)marker.style.left=(4+92*clamp(distance/3500))+'%';
 canvas.dataset.platform=mode!=='home'?'off':platformReadyAt===null||ts<platformReadyAt?'settling':mq.matches?'still':'boarding';
 if(!rolling){const next=document.querySelector('[data-go="advance"][data-waiting]');if(next){next.disabled=false;next.removeAttribute('data-waiting');next.textContent=next.dataset.label;if(!document.activeElement||document.activeElement===document.body)next.focus({preventScroll:true});}}
}
function loop(t){frame(t);requestAnimationFrame(loop)}
size();document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')nextTime=0});addEventListener('resize',size,{passive:true});globalThis.visualViewport?.addEventListener('resize',size,{passive:true});requestAnimationFrame(loop);
function to(target){target=clamp(target,0,3500);if(motion&&motion.to===target)return Math.max(0,Math.ceil(until-performance.now()));
 const delta=Math.abs(target-distance);if(delta<.2||mq.matches){distance=target;motion=null;until=0;return 0}
 const ms=clamp(550+delta*1.35,690,1530),now=performance.now();until=now+ms;motion={from:distance,to:target,start:now,ms};return ms}
function shareCoach(ctx,x,y,scale){
 const rect=(x,y,w,h,color)=>{ctx.fillStyle=color;ctx.fillRect(x,y,w,h)};
 const shape=(points,color)=>{ctx.beginPath();points.forEach(([x,y],i)=>i?ctx.lineTo(x,y):ctx.moveTo(x,y));ctx.closePath();ctx.fillStyle=color;ctx.fill()};
 ctx.save();ctx.translate(x,y);ctx.scale(scale,scale);coach(0,0,false,0,ctx,rect,shape,0);ctx.restore();
}
return {to,shareCoach,arrive(bell){if(!mq.matches){arrivalAt=performance.now();arrivalBell=typeof bell==='function'?bell:null}},depart(){if(!mq.matches)departureAt=performance.now()},view(v){const previous=mode;mode=v;if(v==='home'){if(previous!=='home')fillArrivalSeats();burst=null;departureAt=null}else{arrivalAt=null;arrivalBell=null;platformReadyAt=null;resetWalkerDrag()}},isMoving:()=>!!motion,feedback(points,ink,score){burst={points,ink,score,at:performance.now()}}};
})();

/* SDSU published bed capacity, not live occupancy. Activated per release; new score editions keep prior results. */
const SAN_BETA_DAILY_EDITION=5,SAN_BETA_PRACTICE_EDITION=8;
const SAN_BETA_HOUSING=(()=>{
 const lottery='https://housing.sdsu.edu/_resources/documents/2026-building-breakdown-chart.pdf';
 const history='https://pdc.sdsu.edu/_resources/files/Draft_Additional_Analysis_Section.pdf#page=133';
 const board='https://www2.calstate.edu/csu-system/board-of-trustees/past-meetings/2020/Documents/July-21-22-FULL-AGENDA.pdf#page=89';
 const evolve='https://ceqanet.lci.ca.gov/2024080979/3';
 const capacity=new Map();
 for(const [key,beds] of Object.entries({mixquic:52,toltec:120,zapotec:130,zacatepec:194,piedradelsol:226,granada:264,villaalvarado:326}))capacity.set(key,{beds,source:lottery,year:'2026–27 housing inventory'});
 for(const [key,beds] of Object.entries({maya:204,olmeca:204,tepeyac:379,tacuba:379,tenochca:382,universitytowers:542,chapultepec:604,zura:612}))capacity.set(key,{beds,source:history,year:'2018 SDSU capacity inventory'});
 for(const [key,beds] of Object.entries({huaxyacac:785,southcampusplaza:800}))capacity.set(key,{beds,source:board,year:'Fall 2019 CSU operating inventory'});
 capacity.set('azteccorner',{beds:588,range:'588–622',source:lottery,year:'2026–27 SDSU allocated beds'});
 capacity.set('texcoco',{beds:650,range:'about 650',source:evolve,year:'approved project design',fixed:60});
 const explicit=new Set(['campus','halls','apart','living','halls-short','halls-multi','sprint-halls','sprint-campus','sprint-apart','sprint-house-one','sprint-named-location','sprint-living','spring-buildings-assembly','spring-buildings-overnight','topic-named-hall']);
 const isHousing=q=>q && (explicit.has(q.id)||/^spring-three-x-campus-housing-|^six-pm-residential-|^spring-four-x-campus-nahuatl-halls$/.test(q.id));
 const entry=a=>capacity.get(Mesa.norm(a.names[0]).replace(/(?:residence)?hall$/,''));
 const pool=new Map(WEEK_BANK.filter(q=>isHousing(q)&&q.a.some(entry)).map(q=>[q.id,q]));
 const cache=new WeakMap();
 const route=ids=>ids?.some(id=>pool.has(id));
 function score(q){
  if(!pool.has(q?.id))return q;
  if(cache.has(q))return cache.get(q);
  const ranked=q.a.map((a,i)=>({a,i,rec:entry(a)})).filter(x=>x.rec&&!x.rec.fixed)
   .sort((a,b)=>a.rec.beds-b.rec.beds||(a.a.points===100?-1:0)-(b.a.points===100?-1:0)||a.i-b.i);
  const broad=q.id==='campus'||q.id==='sprint-campus'||q.id==='sprint-named-location'||q.id==='spring-buildings-assembly'||q.id==='topic-named-hall';
  const oldGold=q.a.findIndex(a=>a.points>=100&&!entry(a)?.fixed);
  const gold=(!broad?ranked[0]?.i:null)??(oldGold>=0?oldGold:ranked[0]?.i??q.a.findIndex(a=>!entry(a)?.fixed));
  const sources=new Set(q.extraSources||[]);
  const a=q.a.map((answer,i)=>{
   const rec=entry(answer),raw=q.sprint?answer.points:Mesa.rarity(answer.points).points;
   const points=i===gold?100:rec?.fixed??(rec?(rec.beds<=150?85:rec.beds<=250?60:rec.beds<=550?30:10):raw===100?85:raw===20?15:raw);
   const band=SAN_SPRINT.tier(points);
   if(rec){sources.add(rec.source);return {...answer,points,rarity:band.name,note:`Published capacity: ${rec.range||rec.beds} beds (${rec.year}). Not current occupancy.`,source:rec.source}}
   return points===answer.points&&q.sprint?answer:{...answer,points,rarity:band.name};
  });
  const shaped={...q,sprint:true,a,extraSources:[...sources]};cache.set(q,shaped);return shaped;
 }
 return {route,score};
})();
function isSanBeta(){return typeof location!=='undefined'&&location.origin==='https://spakshots.github.io'}
function housingReleaseEnabled(){return isSanBeta()||globalThis.SAN_ENABLE_HOUSING_RELEASE===true}
function betaHousingDailyEdition(day,edition,beta=housingReleaseEnabled()){
 if(!beta||edition!==SAN_SPRINT_DAY_EDITION)return edition;
 return SAN_BETA_HOUSING.route(dailyQuestionIds(day,WEEK_BANK,true,edition))?SAN_BETA_DAILY_EDITION:edition;
}


/* Editorial rarity rotates by board, not by player, attempt, or device clock. */
const SAN_RARITY_START='2026-12-15';
const SAN_RARITY_PRACTICE=5;
const SAN_SPRINT_EDITION=7;
const SAN_SPRINT_DAY_EDITION=4;
const balancedSprintQuestions=new WeakMap();
const familiarDeepCuts=new Map(Object.entries({
 'sprint-week-loan-gear':['Cable','Card Reader'],
 'sprint-week-san-holidays':['Veterans Day'],
 'sprint-campussports':['Water Polo'],
 'sprint-allmajors':['Art History','Chemistry','Entrepreneurship','Real Estate'],
 'sprint-libraryspaces':['Esports Engagement Center'],
 'sprint-campusfood':['Which Wich'],
 'sprint-week-sd-cities':['San Marcos','National City','Solana Beach'],
 'sprint-week-water-classes':['Rowing'],
 }).map(([id,names])=>[id,new Set(names.map(Mesa.norm))]));
function balancedSprint(q){
 if(balancedSprintQuestions.has(q))return balancedSprintQuestions.get(q);
 const familiar=familiarDeepCuts.get(q.id);
 const originalOrder=new Map((q.balanceOrder||[]).map((key,i)=>[key,i]));
 const deep=q.a.filter(a=>a.points===85).map(a=>({a,key:Mesa.norm(a.names[0]),familiar:a.names.some(n=>familiar?.has(Mesa.norm(n))||ordinary(a))}));
 deep.sort((a,b)=>Number(b.familiar)-Number(a.familiar)||(originalOrder.get(a.key)??Infinity)-(originalOrder.get(b.key)??Infinity)||rarityHash(q.id+a.key)-rarityHash(q.id+b.key));
 // Take the most borderline third of the 85-point answers, not a random
 // fraction of all answers. Retain a Deep Cut on small banks unless their
 // only one is an edited, familiar outlier. Never touch the 100-point answer.
 const count=Math.max(deep.filter(a=>a.familiar).length,Math.min(Math.max(0,deep.length-1),Math.round(deep.length*.35)));
 const toRare=new Set(deep.slice(0,count).map(x=>x.a));
 const tuned=count?{...q,a:q.a.map(a=>toRare.has(a)?{...a,points:60,rarity:'Rare'}:a)}:q;
 const answerSource='https://markfreemanfilms.sdsu.edu/wp-content/uploads/2020/02/Free-Speech-NYTimes.pdf#page=3';
 const result=q.id==='sprint-week-traditions'?{...tuned,a:[...tuned.a,{names:['The Koala handouts','The Koala','Koala','Koala newspaper'],points:30,rarity:'Schooler',note:'Independent satirical newspaper historically distributed on campus.',source:answerSource}],extraSources:[...tuned.extraSources,answerSource]}:tuned;
 const complete=typeof extendVerifiedCourseArchive==='function'?extendVerifiedCourseArchive(result):result;
 balancedSprintQuestions.set(q,complete);return complete;
}
const rarityOrders=new WeakMap(),rarityVariants=new WeakMap();
const rarityDays=new Map(),rarityDayCounts=new Map();
let rarityLastDay='2026-12-14';
function rarityHash(value){
 let n=2166136261;
 for(let i=0;i<value.length;i++)n=Math.imul(n^value.charCodeAt(i),16777619);
 return n>>>0
}
const SAN_FACULTY_PRACTICE_EDITION=9,SAN_CATEGORY_PRACTICE_EDITION=10;
function facultyReleaseEnabled(){return isSanBeta()||globalThis.SAN_ENABLE_FACULTY_RELEASE===true}
function livePracticeRoute(index,beta=housingReleaseEnabled(),faculty=facultyReleaseEnabled()){
 if(index===BETA_LOCAL_ROOTS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_LOCAL_ROOTS.ids.slice()}:null;
 if(index===BETA_EXOPLANETS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_EXOPLANETS.ids.slice()}:null;
 if(index===BETA_ROAD_TRIP_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_ROAD_TRIP.ids.slice()}:null;
 if(index===BETA_NIGHT_SKY_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_NIGHT_SKY.ids.slice()}:null;
 if(index===BETA_ART_BIRDS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_ART_BIRDS.ids.slice()}:null;
 if(index===BETA_BALLPARKS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_BALLPARKS.ids.slice()}:null;
 if(index===BETA_TOWN_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_AROUND_TOWN.ids.slice()}:null;
 if(index===BETA_USGS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_GNIS_OUTDOORS.ids.slice()}:null;
 if(index===BETA_BUS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_MTS_BUS.ids.slice()}:null;
 if(index===BETA_AFTER_CLASS_PACK)return faculty?{edition:SAN_FACULTY_PRACTICE_EDITION,ids:BETA_AFTER_CLASS.ids.slice()}:null;
 const date=SAN_SPRINT_PRACTICE_DATES[index-SAN_SPRINT_FIRST_PRACTICE];
 if(date){
  if(date>=Mesa.cityDate())return null;
  const ids=dailyQuestionIds(date,WEEK_BANK,true,SAN_SPRINT_DAY_EDITION);
  if(faculty){const pinned=CATEGORY_ROTATION.dates[date];return {edition:pinned?SAN_CATEGORY_PRACTICE_EDITION:SAN_FACULTY_PRACTICE_EDITION,ids:pinned?pinned.slice():FACULTY_BETA.apply(ids,date,index),date}}
  return {edition:beta&&SAN_BETA_HOUSING.route(ids)?SAN_BETA_PRACTICE_EDITION:SAN_SPRINT_EDITION,ids,date}
 }
 const original=practiceRouteConfig(index);
 if(original&&faculty)return {edition:SAN_FACULTY_PRACTICE_EDITION,ids:FACULTY_BETA.apply(original.ids,null,index)};
 return original?{edition:beta&&SAN_BETA_HOUSING.route(original.ids)?SAN_BETA_PRACTICE_EDITION:SAN_RARITY_PRACTICE,ids:original.ids}:null
}
function rarityBoard(r){
 if(r.mode==='practice')return r.edition===SAN_RARITY_PRACTICE&&Number.isInteger(r.pack)?'p:'+r.pack:null;
 return r.rarityEdition===2&&r.day>=SAN_RARITY_START?'d:'+r.day:null
}
function rarityOccurrence(id,board){
 const data=board.slice(2);
 if(board[0]==='p'){
  let n=0;for(let i=0;i<Number(data);i++)if(practiceRouteConfig(i)?.ids.includes(id))n++;
  return n
 }
 while(rarityLastDay<data){
  rarityLastDay=Mesa.shift(rarityLastDay,1);
  const dayCount=new Map();
  for(const questionId of dailyQuestionIds(rarityLastDay,WEEK_BANK,false)){
   const n=rarityDayCounts.get(questionId)||0;
   dayCount.set(questionId,n);rarityDayCounts.set(questionId,n+1)
  }
  rarityDays.set(rarityLastDay,dayCount)
 }
 return rarityDays.get(data)?.get(id)??rarityHash(data+':'+id)
}
const ordinarySports=new Set(['lacrosse','club lacrosse','men’s lacrosse','women’s lacrosse','menslacrosse','womenslacrosse','lax','baseball','basketball','football','soccer','volleyball','softball','swimming','tennis','trackandfield','cheerleading','ultimatefrisbee','flagfootball'].map(Mesa.norm));
const familiarPlaces=new Set(['hepnerhall','lovelibrary','starbucks','pandaexpress','aztecstudentunion','viejasarena','snapdragonstadium','sdsutransitcenter']);
function ordinary(a){
 return a.names.some(n=>ordinarySports.has(Mesa.norm(n))||familiarPlaces.has(Mesa.norm(n)))
}
function rankedOptions(q){
 const stored=rarityOrders.get(q);if(stored)return stored;
 const rare=q.a.map((a,i)=>({a,i,key:rarityHash(q.id+':candidate:'+Mesa.norm(a.names[0]))})).filter(({a})=>!ordinary(a))
  .sort((x,y)=>y.a.points-x.a.points||x.key-y.key);
 const candidates=rare.filter(x=>x.a.points>=80).slice(0,5);
 for(const entry of rare)if(candidates.length<Math.min(3,rare.length)&&entry.a.points>=65&&!candidates.includes(entry))candidates.push(entry);
 if(!candidates.length&&rare.length)candidates.push(rare[0]);
 if(!candidates.length&&q.a.length)candidates.push({i:0});
 rarityOrders.set(q,candidates);
 return candidates
}
function scoredQuestion(q,r){
 if(!q)return q;
 if(r.mode==='practice'&&[SAN_FACULTY_PRACTICE_EDITION,SAN_CATEGORY_PRACTICE_EDITION].includes(r.edition)){
  const edition=r.edition===SAN_CATEGORY_PRACTICE_EDITION?SAN_BETA_PRACTICE_EDITION:livePracticeRoute(r.pack,true,false)?.edition;
  return scoredQuestion(q,{...r,edition});
 }
 if(r.mode==='practice'&&r.edition===SAN_BETA_PRACTICE_EDITION){
  return SAN_BETA_HOUSING.score(scoredQuestion(q,{...r,edition:r.pack>=SAN_SPRINT_FIRST_PRACTICE?SAN_SPRINT_EDITION:SAN_RARITY_PRACTICE}));
 }
 if(r.mode!=='practice'&&r.rarityEdition===SAN_BETA_DAILY_EDITION){
  return SAN_BETA_HOUSING.score(scoredQuestion(q,{...r,rarityEdition:SAN_SPRINT_DAY_EDITION}));
 }
 if(q.sprint)return (r.mode==='practice'?r.edition===SAN_SPRINT_EDITION:r.rarityEdition===SAN_SPRINT_DAY_EDITION)?balancedSprint(q):q;
 const board=rarityBoard(r);if(!board)return q;
 let cache=rarityVariants.get(q);
 if(!cache){cache=new Map();rarityVariants.set(q,cache)}
 if(cache.has(board))return cache.get(board);
 const choices=rankedOptions(q);
 if(!choices.length)return q;
 const seed=rarityHash(q.id+':'+board[0]),shift=rarityOccurrence(q.id,board);
 const gold=choices[(seed+shift)%choices.length].i;
 const a=q.a.map((answer,i)=>{
  const raw=answer.points;
  if(i===gold)return {...answer,points:100};
  let points=raw;
  if(ordinary(answer)&&raw>=80)points=52;
  else if(raw>=100)points=85;
  else if(!ordinary(answer)&&((raw>=43&&raw<=47)||(raw>=63&&raw<=67)||(raw>=78&&raw<=82))){
   // Nudge a small, fixed subset of borderline answers one adjacent tier.
   const tweak=rarityHash(q.id+':'+Mesa.norm(answer.names[0])+':'+board)%10;
   if(tweak===0)points=raw+4;
   if(tweak===1)points=raw-4;
  }
  return points===raw?answer:{...answer,points}
 });
 const scored={...q,a};cache.set(board,scored);return scored
}

(()=>{
'use strict';
const M=Mesa,$=s=>document.querySelector(s),main=$('#main');
const scoreApi=globalThis.SAN_SCORE_API||'./api/daily-comparison';
const suggestionApi=new URL('suggestions',new URL(scoreApi,location.href)).href;
const KEY='mesa-rare-v2', EPOCH='2026-12-13', DEPTH_DAY='2026-12-15', STOP_MS=25000;
const VERIFIED_DAILY_BANK=new Map();
for(const [id,q,tag,note,sprint,src,extraSources,sources,rows] of SAN_DAILY_DEPTH_ADDON){
 let question=VERIFIED_DAILY_BANK.get(id);
 if(!question){
  question={id,q,tag,note,sprint,src,extraSources,sources,a:[]};VERIFIED_DAILY_BANK.set(id,question);
 }
 for(const [names,points,source] of rows)question.a.push(source?{names,points,source}:{names,points});
}
const DEC15_QUESTION_FIX='2026-12-15';
const DEC15_DUTCH_BROS={
 names:['Dutch Bros Coffee','Dutch Bros','Dutch Brothers','Dutch Bro’s'],
 points:20,source:'https://www.dutchbros.com/locations/ca/el-cajon',
 note:'Dutch Bros serves the wider SDSU area, and a College Area location was announced.'
};
const dec15Questions=new Map();
function dec15Question(id){
 if(dec15Questions.has(id))return dec15Questions.get(id);
 let q;
 if(id==='dec15-any-sdsu-professor'){
  const base=WEEK_BANK.find(q=>q.id==='beta-faculty-0');
  const byName=new Map(base.a.map(a=>[Mesa.norm(a.names[0]),a]));
  const existing=new Set(base.a.flatMap(a=>a.names.map(Mesa.norm)));
  for(const entry of VERIFIED_DAILY_BANK.values()){
   if(!entry.id.startsWith('daily-depth-faculty-'))continue;
   for(const a of entry.a){
    const key=Mesa.norm(a.names[0]);
    if(!key||existing.has(key)||byName.has(key))continue;
    byName.set(key,{...a,names:[a.names[0]],points:30});
   }
  }
  const lecturerSources=[
   ['https://politicalscience.sdsu.edu/people','Jesús Ayala-Candia|Mytili Bala|Grace Cheng|Luca Dal Pubel|Yvonne Gastelum|James W. Ingram III|John E. Mercurio|James Murren|Santiago Orozco Casas|James Samstad|Matthew Schneider'],
   ['https://ais.sdsu.edu/faculty','Jacob Alvarado Waipuk|Christopher Alvarado Waipuk|Ethan Banegas|Caleigh Cornell|Michael Leonard Cox|Mark Freeland|Desmond Hassing|Kellen M. Hernandez|Linda Locklear|Devon Lee Lomayesva|Cassady Lynch|Diana Ortiz|Caitlyn Thompson'],
   ['https://sociology.sdsu.edu/faculty-and-staff','José Briceño|Luciano N. Cruz|Daniel Davis|Daisy Gomez-Fuentes|Charlene Holkenbrink-Monk|Rachael Horn Langford|Kristopher Kohler|Matthew Rowe|Piero Weiss|Amy Wong']
  ];
  for(const [source,list] of lecturerSources)for(const name of list.split('|')){
   const key=Mesa.norm(name);
   if(existing.has(key)||byName.has(key))continue;
   byName.set(key,{names:[name],points:20,source});
  }
  const a=[...byName.values()];
  const recognized=new Set(a.flatMap(r=>r.names.map(Mesa.norm)));
  for(const [names,source] of SAN_DEC15_FACULTY_ADDITIONS){
   if(recognized.has(Mesa.norm(names[0])))continue;
   const available=names.filter(n=>!recognized.has(Mesa.norm(n)));
   for(const n of available)recognized.add(Mesa.norm(n));
   a.push({names:available,points:30,source});
  }
  q={...base,id,q:'Name any SDSU professor or lecturer.',a,
   note:'Faculty from any SDSU department count. The bank uses official SDSU faculty and department directories.'};
 }else if(id==='sprint-nearby-dining'){
  const base=scoredQuestion(WEEK_BANK.find(q=>q.id===id),{mode:'daily',day:DEC15_QUESTION_FIX,rarityEdition:5});
  if(!base)return undefined;
  const aliases=new Set(DEC15_DUTCH_BROS.names.map(Mesa.norm));
  const a=base.a.some(a=>a.names.some(n=>aliases.has(Mesa.norm(n))))?base.a:[...base.a,DEC15_DUTCH_BROS];
  q={...base,q:'Name an off-campus place to get food or a drink near SDSU.',a};
 }
 if(q)dec15Questions.set(id,q);
 return q;
}
const depthIds=day=>day==='2026-12-16'&&typeof SAN_DEC16_ROUTE!=='undefined'?SAN_DEC16_ROUTE:SAN_DAILY_DEPTH_DATES[day];
const dec16Scored=new Map();
function checkedDepthQuestion(r,id){
 if(r.mode==='practice'||r.rarityEdition!==SAN_DAILY_DEPTH_EDITION)return undefined;
 if(r.day===DEC15_QUESTION_FIX){const q=dec15Question(id);if(q)return q;}
 const q=VERIFIED_DAILY_BANK.get(id)||scoredQuestion(WEEK_BANK.find(q=>q.id===id),{...r,rarityEdition:5});
 if(r.day!=='2026-12-16'||!q||typeof SAN_DEC16_BALANCE==='undefined')return q;
 if(dec16Scored.has(id))return dec16Scored.get(id);
 const p=SAN_DEC16_BALANCE[id];
 if(!p||p.edits.some(([i,name])=>q.a[i]?.names[0]!==name))return q;
 const a=q.a.slice();
 for(const [i,,points,names] of p.edits)a[i]={...a[i],points,names:names||a[i].names};
 const bank=id=>WEEK_BANK.find(item=>item.id===id)?.a||[];
 const known=bank('sprint-aztec-athlete');
 let extra=[];
 if(p.pool==='venues'){
  extra=bank('spring-weekend-indoor-concert-venues')
   .filter(row=>row.names[0]!=='Panama 66 Jazz Nights')
   .map(row=>({...row,source:'https://www.sandiego.org/things-to-do/article/indoor-live-music-venues-in-san-diego'}));
 }else if(p.pool==='athletes'){
  const roster=known.filter(row=>/^https:\/\/goaztecs\.com\/sports\/(?:football|baseball|(?:wo)?mens-basketball)\/roster(?:[/?]|$)/i.test(row.source||'')
   ||/^https:\/\/goaztecs\.com\/(?:2023-football-record-book-pdf|womens-basketball-record-book)(?:[/?]|$)/i.test(row.source||'')
   ||/^(?:Baseball|Football) 20\d{2}(?: |$)/i.test(row.note||''));
  const history=['spring-baseball-big-league-alums','spring-pro-baseball-2026','spring-baseball-california-draftees','spring-baseball-drafted-pitchers','spring-baseball-alltime-pitching','spring-baseball-career-home-runs','spring-baseball-career-steals','spring-baseball-all-america','spring-baseball-freshman-all-america'];
  const familiar=new Map(Object.entries({'tony gwynn':10,'marshall faulk':10,'ty france':30,'stephen strasburg':20,'rashaad penny':30,'donnel pumphrey':30,'matt araiza':30}));
  extra=[...bank('sprint-aztec-football'),...history.flatMap(bank),...roster]
   .map(row=>({...row,points:familiar.get(M.norm(row.names[0]))??(row.points===85?85:60)}));
  extra.unshift({names:['Tony Gwynn','Mr. Padre','Tony Gwynn Sr.'],points:10,source:'https://goaztecs.com/sports/baseball'},
   {names:['Stephen Strasburg','Strasburg'],points:20,source:'https://goaztecs.com/sports/baseball'});
 }
 if(p.pool){
  const used=new Set(a.flatMap(row=>row.names.map(M.norm)));
  for(const row of [...p.add,...extra]){
   if(used.has(M.norm(row.names[0])))continue;
   const names=row.names.filter(name=>{const k=M.norm(name);if(!k||used.has(k))return false;used.add(k);return true});
   if(names.length)a.push({...row,names,points:Math.min(85,row.points)});
  }
 }else a.push(...p.add);
 const adjusted={...q,q:p.prompt,note:p.note??q.note,tag:p.tag,a};dec16Scored.set(id,adjusted);return adjusted;
}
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
 const fallbackCue=target.matches('#board-form .board-button')?'board-click':'menu-click';
 setTimeout(()=>{if(uiCueSerial===before)chime(fallbackCue)},0);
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
 <div class="scene-title"><div class="scene-kicker">San Diego State edition</div><h1 class="selectable-wordmark">San Krillion</h1><p class="scene-description">Rarer answers take you farther.</p></div>
 <div class="scene-bottom"><form id="board-form" class="boarding"><button class="board-button${ready?' board-ready':''}" type="submit">${done?'View today’s score':pending?'Resume daily':'Begin Ride'}</button></form>
 <div class="scene-under"><button class="scene-how" data-go="choose-practice" aria-haspopup="dialog">Unlimited practice</button><button class="scene-how" data-go="help">How to play</button><button class="scene-how arrival-replay" id="hear-trolley" type="button" aria-label="Hear trolley: replay the arrival with sound"><span aria-hidden="true">♪</span> Hear trolley</button></div>
 <p class="scene-credits" id="rollover" data-day="${d}">New route at midnight Pacific.</p></div></section>`,'play',focus,true);
 if(intro)revealFirstArrival($('.title-screen'));
 $('#hear-trolley').addEventListener('click',e=>{
  const button=e.currentTarget;
  // Arm synchronously on the trusted click; replay only the arrival sound, even if other cues are muted.
  button.disabled=true;
  MesaSfx.play('hear-trolley');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches)MesaWorld.arrive();
  setTimeout(()=>{button.disabled=false},1610);
 });
 $('#board-form').addEventListener('submit',e=>{e.preventDefault();e.currentTarget.querySelector('.board-button')?.classList.remove('board-ready');start('daily')});homeClock();flushScores()
}
const practiceRoundDate=index=>SAN_SPRINT_PRACTICE_DATES[index-SAN_SPRINT_FIRST_PRACTICE];
const practiceDateText=day=>new Intl.DateTimeFormat('en-US',{dateStyle:'medium',timeZone:'UTC'}).format(new Date(day+'T12:00:00Z'));
function practiceDateUnlocked(index,day=M.cityDate()){
 const date=practiceRoundDate(index);
 return !date||date<day;
}
function pastReplayTicket(day){
 const saved=db.replayResults?.[day]||db.archiveResults?.[day];
 return saved?.rows?.length===7?saved:null;
}
function pastDailyDates(day=M.cityDate()){
 const dates=[];
 for(let date=M.shift(day,-1);date>=EPOCH;date=M.shift(date,-1))dates.push(date);
 return dates;
}
function availablePracticePacks(facultyPreference){
 return PRACTICE_PACKS.map((_,i)=>i).filter(i=>!practiceRoundDate(i)&&!!livePracticeRoute(i,undefined,facultyPreference));
}
function practiceDisplayName(index){
 const date=practiceRoundDate(index);
 if(date)return 'Practice · '+practiceDateText(date);
 const n=availablePracticePacks().indexOf(index);
 return n>=0?'Round '+(n+1):'Practice';
}
function practicePack(requested,facultyPreference){
 const available=availablePracticePacks(facultyPreference);
 const seed=Number.isInteger(requested)?requested:Number.isInteger(db.practiceDepthNext)?db.practiceDepthNext:68;
 const next=available.find(i=>i>=seed)??available[0];
 db.practiceDepthNext=available[(available.indexOf(next)+1)%available.length];save();return next;
}
function choosePractice(ranked=false){
 const current=Number.isInteger(db.practiceDepthNext)?db.practiceDepthNext:68;
 const currentRecord=i=>{const edition=livePracticeRoute(i,undefined,ranked?false:undefined)?.edition;return edition===SAN_CATEGORY_PRACTICE_EDITION?db.practiceBetaCategoryResults?.[i]:edition===SAN_FACULTY_PRACTICE_EDITION?db.practiceBetaFacultyResults?.[i]:edition===SAN_BETA_PRACTICE_EDITION?db.practiceBetaHousingResults?.[i]:edition===SAN_SPRINT_EDITION?db.practiceBalanceResults?.[i]:db.practiceRarityResults?.[i]};
 const themes=new Map([
  [66,'Campus essentials'],[67,'Greek life & athletics'],[68,'Streets & stadiums'],[69,'Campus shortcuts'],[70,'San Diego by trolley'],
  [BETA_AFTER_CLASS_PACK,'San Diego After Class'],[BETA_BUS_PACK,'Ride the Bus'],[BETA_USGS_PACK,'From Peaks to the Coast'],
  [BETA_TOWN_PACK,'Around Town'],[BETA_BALLPARKS_PACK,'Ballparks and Box Scores'],[BETA_ART_BIRDS_PACK,'Art and Wings'],
  [BETA_NIGHT_SKY_PACK,'Mount Laguna Night Sky'],[BETA_ROAD_TRIP_PACK,'California Road Trip'],[BETA_EXOPLANETS_PACK,'Worlds Beyond the Sun'],[BETA_LOCAL_ROOTS_PACK,'San Diego Roots']
 ]);
 const available=availablePracticePacks(ranked?false:undefined);
 const preferred=available.includes(current)?current:available[0];
 const dates=ranked?[]:pastDailyDates();
 const names=new Map(availablePracticePacks().map((i,n)=>[i,n+1]));
 const rides=available.map((i,index)=>{
  const record=currentRecord(i),title=themes.get(i)||'';
  return `<li><button type="button" class="practice-round-choice" data-practice-round="${i}" tabindex="${!dates.length&&index===0?0:-1}">
   <span class="practice-round-copy"><strong>Round ${names.get(i)}</strong>${title?`<span>${html(title)}</span>`:''}</span>
   <span class="practice-round-tail">${record?`<span class="practice-round-score">${M.score(record.rows)} pts</span>`:i===preferred?'<span class="practice-round-next">Up next</span>':''}<span class="practice-round-arrow" aria-hidden="true">›</span></span>
  </button></li>`;
 }).join('');
 const past=dates.map((day,index)=>{
  const themed=SAN_SPRINT.days[day]?.theme,record=pastReplayTicket(day);
  return `<li><button type="button" class="practice-round-choice" data-practice-day="${day}" tabindex="${index===0?0:-1}"${record?' aria-label="View score for '+html(practiceDateText(day))+': '+M.score(record.rows)+' points"':''}>
   <span class="practice-round-copy"><strong>${html(practiceDateText(day))}</strong>${themed?`<span>${html(themed)}</span>`:''}</span>
   <span class="practice-round-tail">${record?`<span class="practice-round-score">${M.score(record.rows)} pts</span>`:'<span class="practice-round-next">Replay</span>'}<span class="practice-round-arrow" aria-hidden="true">›</span></span>
  </button></li>`;
 }).join('');
 info(ranked?'Ranked practice rounds':'Practice rounds',`<section class="practice-picker" aria-labelledby="dialog-title"><p class="practice-picker-intro">7 stops · 25 seconds per stop</p>
 ${past||rides?`<div class="practice-round-list practice-collections" id="practice-round-list" aria-label="Available practice rounds">
 ${past?`<section aria-labelledby="practice-past-heading"><h3 id="practice-past-heading">Past daily rounds</h3><ul>${past}</ul></section>`:''}
 ${rides?`<section aria-labelledby="practice-standalone-heading"><h3 id="practice-standalone-heading">${ranked?'Ranked practice':'Standalone practice'}</h3><ul>${rides}</ul></section>`:''}
 </div>`:'<p>No practice rounds are available yet.</p>'}</section>`);
 const list=$('#practice-round-list');
 if(!list)return;
 list.addEventListener('click',e=>{
  const target=e.target.closest('.practice-round-choice');
  if(!target||!list.contains(target))return;
  const date=target.dataset.practiceDay;
  if(date){
   if(ranked||!pastDailyDates().includes(date))return;
   dialog.close();start('replay',date);return;
  }
  const pick=Number(target.dataset.practiceRound);
  if(practiceRoundDate(pick)||!availablePracticePacks(ranked?false:undefined).includes(pick))return;
  dialog.close();start('practice',today(),pick,ranked?false:undefined);
 });
 list.addEventListener('keydown',e=>{
  if(!['ArrowDown','ArrowUp','Home','End'].includes(e.key))return;
  const buttons=[...list.querySelectorAll('.practice-round-choice')],at=buttons.indexOf(e.target);
  if(at<0)return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?buttons.length-1:Math.min(buttons.length-1,Math.max(0,at+(e.key==='ArrowDown'?1:-1)));
  buttons[at].tabIndex=-1;buttons[next].tabIndex=0;buttons[next].focus();
 });
}

const validRider=value=>/^[A-Za-z0-9][A-Za-z0-9 _-]{1,38}[A-Za-z0-9]$/.test(value);
function start(mode,day=today(),pick,facultyPreference){
 if(mode==='replay'){
  if(!pastDailyDates().includes(day))return home();
  const record=pastReplayTicket(day);
  if(record){chime('advance');result={...record,mode:'replay',day};showResults();return}
 }
 if(!(mode==='daily'&&db.results[day])&&!validRider(prefs.rider||'')){
  editRider(()=>start(mode,day,pick,facultyPreference));return
 }
 if(prefs.sound)MesaSfx.arm();stop();if(mode==='daily'&&db.results[day]){chime('advance');result={...db.results[day],tiered:!!db.results[day].tiered,mode,day};showResults();return}
 // Reset only unfinished copies of the replaced launch lineup. Completed tickets,
 // pending score submissions and date-keyed leaderboards remain untouched.
 if(mode==='daily'&&day===DEC15_QUESTION_FIX&&db.pending?.day===day&&db.pending.routeIds?.[0]==='topic-dec15-design-title'){
  db.pending=null;save();
 }
 if(mode==='daily'&&db.pending?.day===day){state=db.pending;if(!state.routeIds)state.routeIds=state.rarityEdition===SAN_DAILY_DEPTH_EDITION&&depthIds(state.day)?depthIds(state.day).slice():state.day<DEPTH_DAY?M.route(bankFor(state),state.seed).map(q=>q.id):dailyQuestionIds(state.day,bankFor(state),state.rarityEdition>=3,state.rarityEdition);if(!state.tiered){state.rows=state.rows.map(row=>row.points?{...row,points:M.rarity(row.points).points,examplePoints:M.rarity(row.examplePoints).points}:row);state.tiered=true;persist()}if(state.inTransit){nextRound();return}if(state.idx>=7){finish();return}MesaWorld.to(M.distance(state.rows));renderRound();return}
 state={mode,day,edition:mode==='practice'?SAN_RARITY_PRACTICE:undefined,rarityEdition:mode==='practice'?undefined:SAN_SPRINT.days[day]?betaHousingDailyEdition(day,SAN_SPRINT_DAY_EDITION):day>=SAN_RARITY_START?2:undefined,seed:mode==='practice'?String(Date.now()):day,idx:0,rows:[],deadline:null,reveal:false,inTransit:false,tiered:true};
 if(mode==='practice'){state.pack=practicePack(pick,facultyPreference);let round=livePracticeRoute(state.pack,undefined,facultyPreference);if(!round){state.pack=practicePack(0,facultyPreference);round=livePracticeRoute(state.pack,undefined,facultyPreference)}state.edition=round.edition;state.routeIds=shufflePracticeQuestions(round.ids)}
 else{
  state.routeIds=dailyQuestionIds(state.day,bankFor(state),true,state.rarityEdition);
  if(facultyReleaseEnabled()&&state.day>='2026-12-15'){
   state.routeIds=FACULTY_BETA.apply(CATEGORY_ROTATION.apply(state.routeIds,state.day),state.day);
   if(SAN_SPRINT.days[state.day])state.rarityEdition=SAN_BETA_DAILY_EDITION;
  }
  const deeper=depthIds(state.day);
  if(deeper){state.routeIds=deeper.slice();state.rarityEdition=SAN_DAILY_DEPTH_EDITION;}
 }
 nextRound();MesaWorld.depart?.();chime('depart')
}
function persist(){if(state?.mode==='daily'){db.pending=state;save()}}
function nextRound(focusInput=false){
 stop();if(state.idx>=7){finish();return}
 state.reveal=false;state.inTransit=false;state.deadline=Date.now()+STOP_MS;
 MesaWorld.to(M.distance(state.rows));persist();renderRound(focusInput);
}
const DEC14_PAVILION_ANSWERS=[{"names":["Ellen Ochoa Pavilion","Ochoa Pavilion","West Commons"],"points":72,"source":"https://president.sdsu.edu/task-force-groups/honorary-namings"},{"names":["Charles B. Bell Jr. Pavilion","Charles B. Bell Pavilion","Charles Bell Pavilion","Bell Pavilion","East Commons"],"points":76,"source":"https://president.sdsu.edu/task-force-groups/honorary-namings"}];
function forQuestion(r,id){
 const q=SanCollegeDining.enrich(SAN_GREEK_ALIASES.enrich(checkedDepthQuestion(r,id)||scoredQuestion(bankFor(r).find(q=>q.id===id),r)));
 if(!q||r.mode==='practice'||r.day!=='2026-12-14'||id!=='campus2')return q;
 return {...q,a:[...q.a,...DEC14_PAVILION_ANSWERS]};
}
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
 stop();suggestions=[];suggestionKey="";chosenSuggestion=0;const q=current(),s=state;if(!q)return finish();const r=s.rows[s.idx], z=M.distance(s.rows),willWait=s.reveal&&MesaWorld.isMoving(), modeName=s.mode==='dev-preview'?'Dev preview':s.mode==='daily'?'Daily route':s.mode==='archive'?'Archive route':s.mode==='replay'?'Daily replay':'Practice route', band=questionTier(q,r?.points||0);
 const prompt=`<section class="prompt-card" aria-labelledby="question">
 <h2 class="question" id="question">${html(sanPlainPrompt(q.q,s))}</h2><p class="hint" id="hint">${html(q.note)}</p></section>`;
 const dock=`<div class="answer-dock"><form class="answer-form" id="guess-form">
 <div class="clock-dial" id="clock-dial" role="timer" aria-label="Seconds remaining"><svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21"></circle><circle id="clock-progress" class="clock-progress" cx="24" cy="24" r="21" pathLength="100" stroke-dasharray="100"></circle></svg><span class="clock" id="clock">${STOP_MS/1000}</span></div>
 <input id="guess" maxlength="140" aria-label="Your answer" aria-describedby="hint feedback" autocomplete="off" autocapitalize="sentences" autocorrect="off" spellcheck="false" enterkeyhint="go" placeholder="Type an answer…">
 <button class="btn primary" type="submit">GO</button></form>
 <div class="timer" aria-hidden="true"><span id="bar"></span></div>
 <div class="answer-status"><div class="answer-messages"><p class="feedback" id="feedback" role="status"></p><div id="correction" class="correction" role="group" aria-label="Spelling corrections" hidden></div></div><div class="subrow"><button class="linklike" data-go="skip">Skip</button></div></div></div>`;
 const reveal=r?`<div class="reveal ${r.points?'scored':'short-stop'}" style="--band:${band.color}" data-tier="${band.points===100?'San Krillion':band.name}">
 <div class="ticket-hero">${popPixels(r.points)}${r.points===100?'<span class="gold-rings" aria-hidden="true"><i></i><i></i></span><span class="gold-sweep" aria-hidden="true"></span>':''}<div class="tier-icon">${MesaEmblems.icon(r.points)}</div>
 <h2 class="tier-title">${band.name}</h2>
 <p class="guess-reveal">${r.points?'“'+html(answerLabel(r))+'”':r.reason==='time'?'Time’s up':'Stop skipped'}</p>
 <p class="score-lift"><span class="visually-hidden">+${r.points} points, ${M.rideDistance(r.points)} meters</span><span class="bigpoints" aria-hidden="true">+<b class="stamp-numeric">${r.points}</b> PTS</span><span class="gain" aria-hidden="true">${r.points?'+'+M.rideDistance(r.points)+' m':'0 m'}</span></p>
 <p class="tier-comment">${MesaEmblems.copy(r.points)}</p></div>
 ${s.mode!=='dev-preview'?`<div class="missing-answer"><button type="button" class="missing-answer-toggle" aria-expanded="false" aria-controls="missing-answer-form">Missing something?</button>
 <form id="missing-answer-form" class="missing-answer-form" hidden>
  <label class="visually-hidden" for="missing-answer-text">What’s missing from this question?</label>
  <div class="missing-answer-entry"><input id="missing-answer-text" name="suggestion" required minlength="3" maxlength="240" placeholder="What answer should count?" autocomplete="off" aria-describedby="missing-answer-note"><button type="submit" class="btn">Send</button></div>
  <small id="missing-answer-note">If you can, include a public source. No personal info.</small>
 </form><p class="missing-answer-status" role="status"></p></div>`:''}
 <div class="buttons"><button class="btn primary" id="advance" data-go="advance" data-label="${s.idx===6?'See final ticket':'Next question'}" ${willWait?'data-waiting disabled':''}>${willWait?'Rolling…':s.idx===6?'See final ticket':'Next question'}</button></div></div>`:'';
 const hud=`<div class="round-hud"><div class="round-key"><h1 class="round-label">${s.mode==='dev-preview'?'DEV PREVIEW · ':''}STOP ${s.idx+1}/7</h1><span class="visually-hidden">${modeName} · ${html(zone(z)[1])}</span>${track(s)}</div>
 <div class="ride-meters"><span class="score-pill" id="live-score">${M.score(s.rows)} pts</span><span class="score-pill" id="live-height">${M.distanceLabel(z)}</span></div></div>`;
 const body=s.reveal?`<div class="ride-inner">${hud}<div class="ride-space" aria-hidden="true"></div><article class="panel ride-panel ticket-revealed">${reveal}</article></div>`:`<div class="ride-inner stage-layout">${hud}${prompt}${dock}</div>`
 mount(ride(body,s.reveal?(r?.points===100?'revealing deep-ticket':'revealing'):'answering',z),s.mode==='archive'?'archive':'play',false);
 window.scrollTo(0,0);
 if(s.reveal){if(s.mode!=='dev-preview')bindMissingAnswer(q.id);if(r?.points&&willWait)animateReward(r,band);if(!willWait&&!dialog.open)$('#advance').focus({preventScroll:true});return}
 const f=$('#guess-form');f.addEventListener('submit',e=>{e.preventDefault();submit()});const entry=$('#guess');entry.addEventListener('input',clearCorrection);
 entry.addEventListener('keydown',e=>{
  if(e.key==='Enter'||e.code==='NumpadEnter'){
   if(e.isComposing||e.keyCode===229)return;
   e.preventDefault();
   if(!e.repeat)submit();
   return;
  }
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
 box.innerHTML=suggestions.map((x,i)=>`<button type="button" class="suggestion" data-go="correct" data-day="${i}" aria-pressed="${i===chosenSuggestion}" aria-label="Select ${html(x.names[0])}; press Enter to accept">${html(x.names[0])}</button>`).join('');
 box.hidden=false;
 const viewport=$('.answer-messages'),selected=box.children[chosenSuggestion];
 viewport.scrollTop=0;
 if(selected)viewport.scrollTop=Math.max(0,selected.getBoundingClientRect().bottom-viewport.getBoundingClientRect().bottom);
}
function submit(){
 if(!state||state.reveal||state.inTransit)return;
 if(state.deadline&&Date.now()>=state.deadline){lock(null,'time');return}
 const inp=$('#guess'),v=inp.value.trim(),key=M.norm(v);
 if(!key){clearCorrection();$('#feedback').textContent='Type an answer first.';inp.focus();return}
 if(suggestions.length&&key===suggestionKey){acceptCorrection(chosenSuggestion);return}
 const q=current(),a=M.match(q,v);
 // Any expansion or alternate label is a proposal, never an automatic score.
 if(a&&key===M.norm(a.names[0])&&!SAN_GREEK_ALIASES.symbolic(q,v)){lock(a,'answer',v);return}
 clearCorrection();
 const surnames=M.surnameSuggestions(q,v);
 suggestions=surnames.length?[...new Set([...(a?[a]:[]),...surnames])]:a?[a]:SAN_GREEK_ALIASES.ambiguous(q,v)?[]:M.suggest(q,v);
 suggestionKey=key;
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
function chooseCorrection(i){
 if(!state||state.reveal||state.inTransit||!suggestions[i])return;
 chosenSuggestion=i;drawCorrection();$('#guess')?.focus({preventScroll:true});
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
 if(state.mode==='dev-preview'){showResults();return}
 if(state.mode==='daily'){db.results[state.day]={rows:result.rows,tiered:true,rarityEdition:state.rarityEdition};db.pending=null}
 else if(state.mode==='practice'){const key=state.edition===SAN_CATEGORY_PRACTICE_EDITION?'practiceBetaCategoryResults':state.edition===SAN_FACULTY_PRACTICE_EDITION?'practiceBetaFacultyResults':state.edition===SAN_BETA_PRACTICE_EDITION?'practiceBetaHousingResults':state.edition===SAN_SPRINT_EDITION?'practiceBalanceResults':state.edition>=SAN_RARITY_PRACTICE?'practiceRarityResults':state.edition===4?'practiceRefreshResults':'practiceDepthResults';db[key]??={};db[key][state.pack]=result}
 else if(state.mode==='replay'){db.replayResults??={};result=db.replayResults[state.day]??=result;}
 else if(state.mode==='archive'&&!db.results[state.day]){db.archiveResults??={};db.archiveResults[state.day]=result}
 queueScore(result);save();showResults()
}
function roundKey(r){
 if(!r?.tiered||r.mode==='dev-preview'||r.rows?.length!==7)return null;
 if(r.mode==='practice'&&[9,10].includes(r.edition))return null; // Keep beta faculty practice local until a fresh ranking namespace is enabled.
 if(r.mode==='practice')return Number.isInteger(r.pack)?'practice-'+(r.edition>=3?'v'+r.edition+'-':r.timedPractice?'v2-':'v1-')+(r.pack+1):null;
 return r.day&&[2,3,4,5].includes(r.rarityEdition)?'daily-v'+r.rarityEdition+'-'+r.day:r.day||null;
}
function tokenKey(round){return scoreScope+'score-'+round}
const scoreScope=isSanBeta()?'sk-beta-':'sk-';
function sharedKey(round){return scoreScope+'shared-'+round}
const scoreRequests=new Map();
function queueScore(r){
 const round=roundKey(r);
 // The ticket and local save must work even when leaderboard publishing is unavailable.
 if(!round||!globalThis.isSecureContext)return;
 let token='';
 try{
  if(localStorage.getItem(sharedKey(round)))return;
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
   try{localStorage.setItem(sharedKey(round),'1')}catch{}
   return d
  }catch{return null}
 })().finally(()=>scoreRequests.delete(round));
 scoreRequests.set(round,job);return job
}
function flushScores(){for(const round of Object.keys(db.scoreQueue||{}))submitQueued(round)}
function routeLog(r){
 const questions=bankFor(r);
 return `<ol class="simple-log" aria-label="Ranks by question">${r.rows.map((row,i)=>{
  const q=checkedDepthQuestion(r,row.id)||questions.find(q=>q.id===row.id),band=questionTier(q,row.points),place=q?.tag||'Campus trivia';
  const why=row.points?band.name:row.reason==='time'?'Timed out':'Skipped';
  const picked=row.points?answerLabel(row):row.reason==='time'?'Time expired':'No answer';
  return `<li style="--ink:${row.points?band.color:'#a5afc2'}">
   <details class="stop-entry" name="answer-stops" data-stop="${i}">
    <summary class="stop-summary"><span class="simple-log-number">${i+1}</span>
     <span class="stop-copy"><span class="simple-log-question" title="${html(sanPlainPrompt(q?.q||place,r))}">${html(sanPlainPrompt(q?.q||place,r))}</span><span class="stop-guess">${html(picked)}</span></span>
     <span class="simple-log-tier">${row.points?MesaEmblems.icon(band.points):''}${why}</span><strong class="stop-points">+${row.points}</strong></summary>
    <div class="score-disclosure-body"><div class="answer-explorer" data-explorer></div></div>
   </details>
  </li>`
 }).join('')}</ol>`
}
const displayTierGroups=tiers=>tiers.filter(t=>t.points!==15).map(t=>{
 const values=t.points===20&&tiers.some(b=>b.points===15)?[15,20]:[t.points];
 return {...t,values,pointsLabel:values.join(' or ')};
});
function mountAnswerExplorer(details,q){
 const panel=details.querySelector('[data-explorer]');
 if(!panel||panel.dataset.ready)return;
 panel.dataset.ready='1';
 if(!q){panel.textContent='No answer list is available for this older stop.';return}
 const {browse,counts,pageSize}=SanAnswerExplorer,totals=counts(q);
 const groups=displayTierGroups(q.sprint?SAN_SPRINT.tiers:M.TIERS);
 let tier=0,hits=[],shown=0;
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
 panel.innerHTML=`<div class="answer-categories" role="group" aria-label="Filter answers by points"><button type="button" data-tier="0" aria-pressed="true">All <span>${q.a.length}</span></button>${groups.slice().reverse().map(b=>{const n=b.values.reduce((sum,p)=>sum+(totals.get(p)||0),0);return `<button type="button" data-tier="${b.points}" aria-pressed="false" ${n?'':'disabled'} style="--answer-ink:${b.color}" title="${b.pointsLabel} points">${b.name} <span>${n}</span></button>`}).join('')}</div>
  <input type="search" class="answer-search" placeholder="Search answers…" aria-label="${label}" autocomplete="off">
  <p class="answer-count" role="status"></p><ul class="explorer-list" tabindex="0" aria-label="Accepted answers"></ul>
  ${sources.length?`<details class="explorer-sources"><summary>Sources</summary><div class="score-disclosure-body"><div>${sources.map(url=>`<a href="${html(url)}" target="_blank" rel="noopener">${html(sourceName(url))}</a>`).join('')}</div></div></details>`:''}`;
 const field=panel.querySelector('input'),list=panel.querySelector('.explorer-list'),msg=panel.querySelector('.answer-count');
 function append(){
  if(shown>=hits.length)return;
  const next=hits.slice(shown,shown+pageSize*2);
  list.insertAdjacentHTML('beforeend',next.map(x=>`<li style="--answer-ink:${x.band.color}"><span>${html(x.name)}${x.note?`<small>${html(x.note)}${x.archive?' · 2020–21 catalog':''}</small>`:''}</span><strong>+${x.band.points}<span class="visually-hidden"> points</span></strong></li>`).join(''));
  shown+=next.length;
 }
 function draw(){
  const category=groups.find(b=>b.points===tier);
  const found=browse(q,category?.values||0,field.value,Infinity);
  hits=found.rows;shown=0;list.replaceChildren();list.scrollTop=0;append();
  msg.textContent=(found.total===0?'No matching answers':`${found.total} accepted answer${found.total===1?'':'s'}`)+(category&&found.total?' · '+category.name+' · '+category.pointsLabel+' pts':'');
 }
 list.addEventListener('scroll',()=>{
  if(list.scrollHeight-list.scrollTop-list.clientHeight<Math.max(160,list.clientHeight))append();
 },{passive:true});
 panel.querySelector('.answer-categories').addEventListener('click',e=>{
  const b=e.target.closest('[data-tier]');if(!b)return;tier=Number(b.dataset.tier);
  for(const el of panel.querySelectorAll('[data-tier]'))el.setAttribute('aria-pressed',String(el===b));
  draw()
 });
 field.addEventListener('input',draw);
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
 const preview=r.mode==='dev-preview';
 const stamp=preview?'Dev preview · '+practiceDateText(r.day):r.mode==='daily'?'Route #'+M.number(r.day):r.mode==='archive'?'Archive #'+M.number(r.day):r.mode==='replay'?'Daily replay · '+practiceDateText(r.day):Number.isInteger(r.pack)?practiceDisplayName(r.pack):'Practice';
 MesaWorld.to(z);mount(ride(`<div class="result-inner run-shell"><article class="run-ticket simple-ticket" aria-labelledby="run-title">
  <div class="scorecard-brand"><span class="score-wordmark">San Krillion</span><span class="simple-route">${stamp}</span></div>
  <header class="simple-score"><div><h1 id="run-title">${n}<span> pts</span></h1></div>
  ${roundKey(r)?'<div class="simple-standing" id="compare-result" role="status"></div>':''}</header>
  ${roundKey(r)?'<details class="leaderboard" id="leaderboard"><summary>Leaderboard</summary><div class="score-disclosure-body"><p class="leaderboard-note" id="leaderboard-note">Loading this round…</p><ol id="leaderboard-scores"></ol></div></details>':''}
  ${r.mode==='practice'&&[SAN_FACULTY_PRACTICE_EDITION,SAN_CATEGORY_PRACTICE_EDITION].includes(r.edition)?'<p class="caption">Faculty practice · unranked</p>':''}
  ${routeLog(r)}
  ${preview?'<p class="caption" id="dev-preview-replay-status" role="status">No scores saved or posted.</p>':''}
  <footer class="simple-actions">${r.mode==='practice'?`<button class="btn primary" data-go="${facultyReleaseEnabled()&&![SAN_FACULTY_PRACTICE_EDITION,SAN_CATEGORY_PRACTICE_EDITION].includes(r.edition)?'ranked-practice-next':'practice'}"${Number.isInteger(r.pack)?` data-day="${(r.pack+1)%PRACTICE_PACKS.length}"`:''}>Next practice</button>`:''}${preview?'<button class="btn primary" data-go="dev-preview-again">Play again</button>':'<button class="btn share-score-trigger" data-go="share" aria-haspopup="dialog">Share scorecard</button>'}<button class="btn ${r.mode==='practice'?'quiet':'primary quiet'}" data-go="home">Back to campus</button></footer>
 </article></div>`,'ride-results',z),r.mode==='archive'?'archive':'play');
 SanShareCard.warm();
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
   out.innerHTML=`<strong>Better than ${d.percent}%</strong><meter min="0" max="100" value="${d.percent}" aria-label="Percent of other riders beaten">${d.percent}%</meter>`;
   out.title='Same round only. Ties aren’t counted as beaten.'
  }else out.textContent=waiting&&!submission?'Sync pending':'Not enough scores to compare yet';
  const leaderboard=$('#leaderboard'),summary=leaderboard?.querySelector('summary');
  if(summary)summary.textContent=d.rank?(d.recorded===score?'Leaderboard · #':'Leaderboard · First ride #')+d.rank:'Leaderboard';
  if(note)note.textContent=waiting&&!submission?'Your score will sync when you reconnect.':d.rank?
   (d.recorded===score?'Your rank: ':`First ride: ${d.recorded} pts · `)+`#${d.rank}`:
   'Top scores for this round';
  renderDevRiderCount(r,out);
  const list=$('#leaderboard-scores');
  if(list)list.innerHTML=d.top?.length?d.top.map(x=>`<li${x.yours?' class="your-rank"':''}><span>#${x.rank}</span><span>${html(x.name)}${x.yours?' · You':''}</span><strong>${x.score} pts</strong></li>`).join(''):'<li>No scores posted yet.</li>';
 }catch{
  if(!out.isConnected)return;
  out.textContent=waiting&&!submission?'Sync pending':'';
  if(note)note.textContent='Scores are unavailable right now.'
 }
}
function archive(){
 stop();const d=today(),days=[...new Set([...Array.from({length:14},(_,i)=>M.shift(d,-1-i)),...Object.keys(db.results),...Object.keys(db.archiveResults||{}),...Object.keys(db.replayResults||{})])].filter(x=>x>=EPOCH&&x<d).sort().reverse();
 mount(`<section class="page"><div class="eyebrow">Past tickets</div><h1 class="pageheading">Route archive.</h1><p>Revisit the last 14 daily routes and older tickets saved on this browser. Archive games don’t change your streak.</p><div class="panel"><ul class="archive-list">${days.length?days.map(x=>`<li><div><b>Route ${String(M.number(x)).padStart(2,'0')}</b><div class="caption">${label(x)}${db.results[x]?' · '+M.score(db.results[x].rows)+' pts':''}</div></div><button class="btn" data-go="past" data-day="${x}">${(db.results[x]||pastReplayTicket(x))?'Review':'Play route'}</button></li>`).join(''):'<li>Past routes will appear here after the first daily resets.</li>'}</ul><button class="linklike" data-go="daily">Go to today’s route</button></div></section>`,'archive')
}
function stats(){
 stop();const dates=Object.keys(db.results).sort().reverse(),best=Math.max(0,...dates.map(d=>M.score(db.results[d].rows)));
 const practiceTickets=(records,action,visible=()=>true)=>Object.values(records||{}).filter(r=>Number.isInteger(r.pack)&&practiceDateUnlocked(r.pack)&&visible(r)).sort((a,b)=>a.pack-b.pack)
  .map(r=>`<li>${html(practiceDisplayName(r.pack))} · ${M.score(r.rows)} pts<button class="btn" data-go="${action}" data-day="${r.pack}">Review</button></li>`).join('');
 const timed=practiceTickets(db.practiceBetaCategoryResults,'beta-category-ticket')+practiceTickets(db.practiceBetaFacultyResults,'beta-faculty-ticket')+practiceTickets(db.practiceBetaHousingResults,'beta-housing-ticket')+practiceTickets(db.practiceBalanceResults,'balance-ticket')+practiceTickets(db.practiceRarityResults,'rotating-ticket',r=>r.edition!==6);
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
dialog.addEventListener('click',e=>{
 const dismiss=backdropPress&&dialog.open&&outsideDialog(e);
 backdropPress=false;
 if(!dismiss)return;
 if(e.isTrusted)chime('menu-dismiss');
 dialog.close();
});
dialog.addEventListener('pointercancel',()=>{backdropPress=false});
dialog.addEventListener('close',()=>{backdropPress=false;
 if(!dialog.open&&state?.reveal&&!$('#advance')?.disabled&&document.activeElement===document.body)$('#advance')?.focus({preventScroll:true})
});
function rarityGuide(){
 const date=today(),tiers=SAN_SPRINT.days[date]?SAN_SPRINT.tiers:M.TIERS;
 return '<ol class="rarity-guide">'+displayTierGroups(tiers).map(t=>`<li style="--band:${t.color}"><span class="guide-tier">${MesaEmblems.icon(t.points)}${t.name}</span><strong>${t.pointsLabel} pts</strong><small>${t.values.map(M.rideDistance).join(' or ')} m</small></li>`).join('')+'</ol>'}
function info(title,body){$('#dialog-title').textContent=title;$('#dialog-body').innerHTML=body;if(!dialog.open)dialog.showModal();else $('#dialog-title').focus()}
function showMenu(openOptions=false){
 info('Menu',`<nav class="menu-list" aria-label="Game menu">
 <button data-menu="daily">Daily</button><button data-menu="choose-practice">Practice rounds</button>
 ${facultyReleaseEnabled()?'<button data-menu="ranked-practice">Ranked classic practice</button>':''}
 <button data-menu="archive">Archive</button><button data-menu="stats">Stats</button><button data-menu="dev">Dev</button></nav>
 <details class="menu-options" ${openOptions?'open':''}><summary>Options</summary>
 <button id="menu-sound" data-menu="sound" aria-pressed="${prefs.sound}">Sound: ${prefs.sound?'On':'Off'}</button>
 <button data-menu="rider">Rider name</button><button data-menu="help">How to play</button><button data-menu="sources">Sources</button></details>`)
}

const devSessionKey='sk-dev-session-v1',devCountKey='sk-dev-scorecard-counts-v1';
let devSessionMemory=null,devCountMemory=false;
function getDevSession(){
 try{
  const from=JSON.parse(localStorage.getItem(devSessionKey)||'null');
  if(from)devSessionMemory=from;
 }catch{}
 const session=devSessionMemory;
 if(!session||typeof session.token!=='string'||!/^[0-9a-f]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=Date.now()){
  if(session)forgetDevSession();
  return null;
 }
 return session;
}
function saveDevSession(session){
 if(!session||typeof session.token!=='string'||!/^[0-9a-f]{64}$/.test(session.token)||!Number.isFinite(session.expires)||session.expires<=Date.now())
  throw Error('Dev could not start a remembered session.');
 devSessionMemory=session;
 try{localStorage.setItem(devSessionKey,JSON.stringify(session))}catch{}
}
function forgetDevSession(){
 devSessionMemory=null;
 try{localStorage.removeItem(devSessionKey)}catch{}
 document.querySelectorAll('[data-dev-rider-count]').forEach(node=>node.remove());
}
function devCountsEnabled(){
 try{return localStorage.getItem(devCountKey)==='on'}catch{return devCountMemory}
}
function setDevCounts(value){
 devCountMemory=value;try{localStorage.setItem(devCountKey,value?'on':'off')}catch{}
 if(result&&$('#compare-result'))renderDevRiderCount(result,$('#compare-result'));
}
async function fetchDevStats(payload){
 const endpoint=new URL('dev-stats',new URL(scoreApi,location.href));
 const reply=await fetch(endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),cache:'no-store',credentials:'omit',signal:AbortSignal.timeout(8000)});
 let data;
 try{data=await reply.json()}catch{throw Error('Dev stats are unavailable right now.')}
 if(!reply.ok){
  // A response for a stale token must not clear a newer session.
  if(reply.status===401&&payload.session&&getDevSession()?.token===payload.session)forgetDevSession();
  throw Object.assign(Error(typeof data?.error==='string'?data.error:'Dev stats are unavailable right now.'),{status:reply.status});
 }
 return data;
}
async function renderDevRiderCount(record,slot){
 if(!slot?.isConnected)return;
 slot.querySelector('[data-dev-rider-count]')?.remove();
 const round=roundKey(record),session=getDevSession();
 if(!round||!session||!devCountsEnabled())return;
 try{
  const data=await fetchDevStats({action:'count',session:session.token,round});
  if(!slot.isConnected||!devCountsEnabled()||getDevSession()?.token!==session.token||!Number.isSafeInteger(data.count)||data.count<0)return;
  slot.querySelector('[data-dev-rider-count]')?.remove();
  const count=document.createElement('small');count.dataset.devRiderCount='';count.textContent=data.count.toLocaleString('en-US')+(data.count===1?' rider':' riders');slot.append(count);
 }catch{}
}
function devPreviewDate(day){
 const next=new Date(day+'T12:00:00Z');next.setUTCDate(next.getUTCDate()+1);
 return next.toISOString().slice(0,10);
}
async function openDevPreview(button,status){
 const session=getDevSession();
 if(!session)return showDeveloperUnlock('Unlock Dev to preview.');
 button.disabled=true;
 try{
  const data=await fetchDevStats({action:'stats',session:session.token});
  if(!button.isConnected||getDevSession()?.token!==session.token)return;
  if(!/^\d{4}-\d{2}-\d{2}$/.test(data.today?.day))throw Error('Preview unavailable.');
  const day=devPreviewDate(data.today.day),ids=depthIds(day);
  const next={mode:'dev-preview',day,rarityEdition:SAN_DAILY_DEPTH_EDITION,seed:day,idx:0,rows:[],deadline:null,reveal:false,inTransit:false,tiered:true,routeIds:ids?.slice()};
  if(!Array.isArray(ids)||ids.length!==7||new Set(ids).size!==7||!ids.every(id=>forQuestion(next,id)?.a?.length)){
   status.textContent='Tomorrow’s route is not ready to preview.';return;
  }
  if(dialog.open)dialog.close();
  if(prefs.sound)MesaSfx.arm();
  stop();state=next;nextRound();MesaWorld.depart?.();chime('depart');
 }catch(error){
  if(!button.isConnected)return;
  if(error.status===401){showDeveloperUnlock('Dev locked. Enter the password again.');return}
  status.textContent='Preview unavailable right now. Try again.';
 }finally{if(button.isConnected)button.disabled=false}
}
function replayDevPreview(){
 return openDevPreview($('[data-go="dev-preview-again"]'),$('#dev-preview-replay-status'));
}
function mountDeveloperStats(data){
 const clean=row=>row&&/^\d{4}-\d{2}-\d{2}$/.test(row.day)&&Number.isInteger(row.runs)&&row.runs>=0&&['average','best'].every(k=>row[k]===null||(Number.isInteger(row[k])&&row[k]>=0&&row[k]<=700))&&Number.isInteger(row.high)&&row.high>=0;
 if(!clean(data.today)||!Array.isArray(data.last7)||data.last7.length!==7||!data.last7.every(clean))throw Error('Dev stats are unavailable.');
 const stat=num=>num===null?'—':num.toLocaleString('en-US');
 const label=new Intl.DateTimeFormat('en-US',{timeZone:'America/Los_Angeles',month:'short',day:'numeric'});
 const recent=data.last7.slice(1).map(row=>`<li><span>${label.format(new Date(row.day+'T12:00:00Z'))}</span><strong>${stat(row.runs)}</strong></li>`).join('');
 info('Dev stats',`<section class="dev-stats" aria-label="Private daily ride stats"><div class="dev-count"><strong>${stat(data.today.runs)}</strong><span>Completed daily runs today</span></div><p class="caption">Posted scores, not unique visitors · San Diego time</p><div class="buttons"><button type="button" class="btn" id="dev-preview">Preview tomorrow’s ride</button></div><p class="caption" id="dev-preview-status" role="status">Unlimited tries. No scores saved or posted.</p><label class="dev-choice"><input type="checkbox" id="dev-show-scorecard-counts"${devCountsEnabled()?' checked':''}> Show rider counts on my scorecards</label><dl class="dev-metrics"><div><dt>Average</dt><dd>${stat(data.today.average)}</dd></div><div><dt>Best score</dt><dd>${stat(data.today.best)}</dd></div><div><dt>450+ points</dt><dd>${stat(data.today.high)}</dd></div></dl><h3>Previous six days</h3><ol class="dev-stats-days">${recent}</ol><button type="button" class="linklike dev-lock" id="dev-lock">Lock Dev on this browser</button></section>`);
 $('#dev-preview').addEventListener('click',event=>openDevPreview(event.currentTarget,$('#dev-preview-status')));
 const box=$('#dev-show-scorecard-counts');
 box.addEventListener('change',()=>setDevCounts(box.checked));
 $('#dev-lock').addEventListener('click',()=>{
  const session=getDevSession();
  setDevCounts(false);forgetDevSession();
  if(session)fetchDevStats({action:'lock',session:session.token}).catch(()=>{});
  showDeveloperUnlock();
 });
}
function showDeveloperUnlock(status=''){
 info('Dev stats','<form id="dev-stats-form" class="rider-form"><label for="dev-stats-password">Developer password</label><input id="dev-stats-password" type="password" autocomplete="current-password" maxlength="128" required><p class="caption">This browser remembers the unlock for 30 days. The password isn’t saved.</p><div role="status" id="dev-stats-status" aria-live="polite"></div><button class="btn primary" type="submit">Unlock stats</button></form>');
 const form=$('#dev-stats-form'),field=$('#dev-stats-password'),message=$('#dev-stats-status'),go=form.querySelector('button');
 message.textContent=status;
 field.focus({preventScroll:true});
 form.addEventListener('submit',async evt=>{
  evt.preventDefault();if(go.disabled||!field.value)return;
  const password=field.value;field.value='';go.disabled=true;message.textContent='Checking…';
  try{
   const data=await fetchDevStats({action:'unlock',password});
   if(!form.isConnected||!dialog.open)return;
   saveDevSession(data.session);mountDeveloperStats(data);
   if(result&&$('#compare-result'))renderDevRiderCount(result,$('#compare-result'));
  }catch(err){
   if(!form.isConnected||!dialog.open)return;
   message.textContent=err.name==='TimeoutError'||err instanceof TypeError?'Dev stats are unavailable right now.':err.message;
   field.focus({preventScroll:true});
  }finally{if(form.isConnected)go.disabled=false}
 });
}
function showDeveloperStats(){
 const session=getDevSession();if(!session)return showDeveloperUnlock();
 info('Dev stats','<p id="dev-stats-loading" role="status">Loading Dev stats…</p>');
 const marker=$('#dev-stats-loading');
 fetchDevStats({action:'stats',session:session.token}).then(data=>{
  if(marker?.isConnected&&dialog.open)mountDeveloperStats(data);
 }).catch(err=>{
  if(marker?.isConnected&&dialog.open)showDeveloperUnlock(err.status===401?'Dev locked. Enter the password again.':'Dev stats are unavailable right now.');
 });
}
addEventListener('storage',event=>{
 if(event.key===devSessionKey||event.key===null){
  devSessionMemory=null;
  if(!getDevSession()){
   document.querySelectorAll('[data-dev-rider-count]').forEach(node=>node.remove());
   if(dialog.open&&dialog.querySelector('.dev-stats'))showDeveloperUnlock('Dev is locked.');
  }
 }
 if((event.key===devSessionKey||event.key===devCountKey||event.key===null)&&result&&$('#compare-result'))renderDevRiderCount(result,$('#compare-result'));
});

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
 if(key==='dev'){showDeveloperStats();return}
 if(key==='rider'){editRider();return}if(key==='help'||key==='sources'){go(key);return}
 dialog.close();go(key)
});
$('#help').onclick=()=>info('How to play','<p><strong>Think obscure, not incorrect.</strong> Each of seven prompts has a list of valid answers. A more obscure answer earns more points and sends the trolley farther from Hepner Hall. Each point moves you 5 meters on the same track.</p><ol><li>You have 25 seconds per stop in every mode.</li><li>Type one answer and lock it in. A wrong guess doesn’t deduct time. Retry while the round clock runs. Press Enter again to use a highlighted spelling suggestion, or keep typing.</li><li>Unlimited practice has ' + availablePracticePacks().length + ' standalone seven-question rounds. Past daily rides unlock after midnight. Your replay compares with riders from that date. You can finish one replay per date on this browser. Expanded practice and older practice tickets are ranked separately. The daily picks seven distinct categories including professors. Everyone gets the same daily lineup; practice can shuffle the order. Scorecards compare the same round across all time. Your public username and score post automatically. Guesses stay on this browser. Only the first score for a round on this browser counts. Open a stop on your finished ticket to browse the answers and point values.</li></ol><p>Rarer answers move you farther. These are the ticket ranks:</p>'+rarityGuide());
$('#sources').onclick=()=>info('Sources & scoring','<p>San Krillion is a fan-made game. Rarity points are editorial estimates, not player percentages. Only answers in the curated lists are scored. Common abbreviations and accents are accepted. Near-miss spellings get a confirmation choice. The Mesa Line is an imagined trolley route through San Diego. <a href="./assets/audio/CREDITS.txt" target="_blank" rel="noopener">Sound credit</a>.</p><ul><li><a href="https://caa.sdsu.edu/curriculum/university-catalog" target="_blank" rel="noopener">SDSU University Catalog</a></li><li><a href="https://as.sdsu.edu/union/pdfs/UnionFloorPlans.pdf" target="_blank" rel="noopener">Aztec Student Union floor plans</a></li><li><a href="'+S.map+'" target="_blank" rel="noopener">SDSU Campus Directory</a></li><li><a href="'+S.places+'" target="_blank" rel="noopener">SDSU campus landmarks</a></li><li><a href="'+S.halls+'" target="_blank" rel="noopener">SDSU housing communities</a></li><li><a href="'+S.sports+'" target="_blank" rel="noopener">SDSU athletics facilities</a></li><li><a href="https://goaztecs.com/sports/hall-of-fame/roster" target="_blank" rel="noopener">Aztec Hall of Fame</a></li><li><a href="https://www.sandiegosigmachi.org/about/honors-distinctions" target="_blank" rel="noopener">Sigma Chi alumni honors</a>, <a href="https://kappadelta.org/press-releases/kappa-delta-sorority-hosts-open-house-showcase-renovated-national-headquarters-and-museum/" target="_blank" rel="noopener">Kappa Delta honorees</a>, <a href="https://www.gammaphibeta.org/gpb/5f165ad7-3f06-4276-a8b0-7efa48343bab/Carnation-and-Honor-Roll" target="_blank" rel="noopener">Gamma Phi Beta honorees</a></li><li><a href="'+S.trolley+'" target="_blank" rel="noopener">SDSU Green Line guide</a></li></ul>');
async function share(){
 const r=result;
 if(!r?.rows)return;
 const label=r.mode==='practice'?(Number.isInteger(r.pack)?practiceDisplayName(r.pack):'Practice')
  :(r.mode==='replay'?'Replay':'Daily ride')+' · '+practiceDateText(r.day);
 const card={label,score:M.score(r.rows),distance:M.distanceLabel(M.distance(r.rows)),points:r.rows.map(x=>x.points)};
 const opener=document.activeElement,gameUrl='https://sankrillion.com/';
 info('Share scorecard','<div class="score-share-preview" aria-busy="true"><p role="status" class="score-share-status">Making your image…</p></div><div class="score-share-actions" hidden><button type="button" class="btn primary" id="score-native-share" hidden>Share image</button><a class="btn" id="score-download">Save image</a></div>');
 const preview=$('.score-share-preview'),status=$('.score-share-status'),actions=$('.score-share-actions');
 let url;
 dialog.addEventListener('close',()=>{
  if(url)setTimeout(()=>URL.revokeObjectURL(url),30000);
  if(opener?.isConnected&&document.activeElement!==opener)opener.focus({preventScroll:true});
 },{once:true});
 try{
  const blob=await SanShareCard.make(card,MesaWorld.shareCoach);
  if(!preview.isConnected||!dialog.open)return;
  const name='san-krillion-'+(r.mode==='practice'?'practice-'+(Number.isInteger(r.pack)?r.pack+1:'ride'):r.day)+'.png';
  url=URL.createObjectURL(blob);
  const image=new Image();image.width=1080;image.height=1080;
  image.alt='San Krillion '+card.label+': '+card.score+' points, '+card.distance;
  image.src=url;
  const artwork=document.createElement('div');artwork.className='score-share-artwork';
  const gameLink=document.createElement('a');gameLink.className='score-share-title-link';
  gameLink.href=gameUrl;gameLink.target='_blank';gameLink.rel='noopener';
  gameLink.setAttribute('aria-label','Play San Krillion (opens in a new tab)');gameLink.title='Play San Krillion';
  artwork.append(image,gameLink);preview.prepend(artwork);preview.setAttribute('aria-busy','false');
  const save=$('#score-download');save.href=url;save.download=name;
  const button=$('#score-native-share');
  const fileShare=typeof File==='function'?{files:[new File([blob],name,{type:'image/png'})]}:null;
  const withLink=fileShare?{...fileShare,url:gameUrl}:null;
  let shareData=null;
  try{
   if(navigator.share&&withLink){
    if(navigator.canShare?.(withLink))shareData=withLink;
    else if(navigator.canShare?.(fileShare))shareData=fileShare;
   }
  }catch{}
  status.textContent=shareData?'Share it with friends or save a copy.':'Save the image, then attach it to a message or post.';
  button.hidden=!shareData;actions.hidden=false;
  button.addEventListener('click',async()=>{
   if(button.disabled)return;
   button.disabled=true;
   try{await navigator.share(shareData)}
   catch(error){if(error?.name!=='AbortError')status.textContent='Sharing wasn’t available. Save the image and attach it instead.'}
   finally{button.disabled=false}
  });
 }catch{
  if(!preview.isConnected||!dialog.open)return;
  preview.setAttribute('aria-busy','false');
  status.textContent='The image couldn’t be made. Close this window and try again.';
 }
}
function go(id,day){
 if(id.endsWith('-ticket')&&!practiceDateUnlocked(Number(day)))return stats();
 switch(id){
 case'dev-preview-again':return replayDevPreview();
 case'help':return $('#help').click();case'sources':return $('#sources').click();
 case'daylight':return info('San Diego daylight','<p>The route follows daylight at SDSU, regardless of your device’s time zone. The warm twilight backdrop appears at dawn and dusk. Right now: <strong>'+(Mesa.sunAngle(new Date())>=-.833?'day':'night')+'</strong>.</p>');
 case'home':return home();case'daily':return start('daily');case'practice':return start('practice',today(),day===undefined?undefined:Number(day));case'replay':return start('replay',result?.day||today());
 case'choose-practice':return choosePractice();case'ranked-practice':return choosePractice(true);
 case'ranked-practice-next':return start('practice',today(),day===undefined?undefined:Number(day),false);case'archive':return archive();case'stats':return stats();case'past':if(db.results[day]){result={...db.results[day],mode:'archive',day};return showResults()}return start('replay',day);
 case'beta-category-ticket':if(db.practiceBetaCategoryResults?.[day]){result={...db.practiceBetaCategoryResults[day],mode:'practice',pack:Number(day),edition:SAN_CATEGORY_PRACTICE_EDITION,timedPractice:true};return showResults()}return stats();
 case'beta-faculty-ticket':if(db.practiceBetaFacultyResults?.[day]){result={...db.practiceBetaFacultyResults[day],mode:'practice',pack:Number(day),edition:SAN_FACULTY_PRACTICE_EDITION,timedPractice:true};return showResults()}return stats();
 case'beta-housing-ticket':if(db.practiceBetaHousingResults?.[day]){result={...db.practiceBetaHousingResults[day],mode:'practice',pack:Number(day),edition:SAN_BETA_PRACTICE_EDITION,timedPractice:true};return showResults()}return stats();
 case'balance-ticket':if(db.practiceBalanceResults?.[day]){result={...db.practiceBalanceResults[day],mode:'practice',pack:Number(day),edition:SAN_SPRINT_EDITION,timedPractice:true};return showResults()}return stats();
 case'rotating-ticket':if(db.practiceRarityResults?.[day]){result={...db.practiceRarityResults[day],mode:'practice',pack:Number(day),edition:db.practiceRarityResults[day].edition??SAN_RARITY_PRACTICE,timedPractice:true};return showResults()}return stats();
 case'refresh-ticket':if(db.practiceRefreshResults?.[day]){result={...db.practiceRefreshResults[day],mode:'practice',pack:Number(day),edition:4,timedPractice:true};return showResults()}return stats();
 case'depth-ticket':if(db.practiceDepthResults?.[day]){result={...db.practiceDepthResults[day],mode:'practice',pack:Number(day),edition:3,timedPractice:true};return showResults()}return stats();
 case'practice-ticket':if(db.practiceTimedResults?.[day]){result={...db.practiceTimedResults[day],mode:'practice',pack:Number(day),timedPractice:true};return showResults()}return stats();
 case'untimed-ticket':if(db.practiceResults?.[day]){result={...db.practiceResults[day],mode:'practice',pack:Number(day),timedPractice:false};return showResults()}return stats();
 case'correct':return chooseCorrection(Number(day));case'skip':return lock(null,'skip');case'advance':return advance();case'share':return share();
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
