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
function currentPlate(light=phase){
 const base=loadPlate(plates[light]);
 // The night plate includes its sky mask and route seam. A partially loaded
 // mask can no longer paint over an unready landmark on either viewport.
 if(light==='Night'){
  if(base.naturalWidth)return base;
  const plain=loadPlate(plates.Sunset);
  return plain.naturalWidth?plain:pendingPlate;
 }
 if(!base.naturalWidth)return pendingPlate;
 const join=loadPlate(light==='Day'?'route-join-day.webp':'route-join-sunset.webp');
 const cached=atlases.get(light);
 if(cached&&(cached.joined||!join.naturalWidth))return cached;
 const scene=document.createElement('canvas');scene.width=base.naturalWidth;scene.height=base.naturalHeight;
 const paint=scene.getContext('2d');paint.drawImage(base,0,0);
 if(join.naturalWidth)paint.drawImage(join,1216,0);
 if(light==='Day')liftDaySky(paint,scene.width,scene.height);
 const foreground=light==='Sunset'?separateSunsetClouds(paint,scene.width,scene.height):null;
 const plate={source:scene,foreground,naturalWidth:scene.width,naturalHeight:scene.height,joined:!!join.naturalWidth};
 atlases.set(light,plate);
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
let w=480,h=300,distance=0,until=0,motion=null,day=0,dusk=0,mode='home',mixView=1,at=0,nextTime=0,burst=null,arrivalElapsed=null,arrivalPaintAt=null,arrivalBell=null,departureAt=null,platformReadyAt=null,idleWash=.05;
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
function coachArrival(x,y){
 if(arrivalElapsed===null||mode!=='home'||mq.matches)return;
 const t=(arrivalElapsed-INTRO_DELAY-INTRO_ROLL)/1000;
 if(t>1.04){clearArrival();return}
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
const arrivalParams=new URLSearchParams(location.search);
let resolveArrival=null,parking=Promise.resolve(),arrivalHeld=
 !!document.querySelector('[data-fast-home]')&&!mq.matches&&!arrivalParams.has('code')&&!arrivalParams.has('aztec');
function finishRoll(){resolveArrival?.();resolveArrival=null}
function clearArrival(){arrivalHeld=false;arrivalElapsed=null;arrivalPaintAt=null;arrivalBell=null;finishRoll()}
function beginArrival(bell){
 arrivalHeld=false;
 if(mq.matches||arrivalElapsed!==null&&arrivalElapsed<INTRO_DELAY+INTRO_ROLL)return parking;
 arrivalElapsed=0;arrivalPaintAt=null;arrivalBell=typeof bell==='function'?bell:null;
 return parking=new Promise(resolve=>{resolveArrival=resolve});
}
function openingCoach(ts,anchor){
 if(mq.matches&&(arrivalElapsed!==null||arrivalHeld))clearArrival();
 if(arrivalHeld&&mode==='home'&&!mq.matches)return {x:-78,phase:'waiting',rolling:false};
 if(arrivalElapsed===null||mode!=='home'||mq.matches)return {x:anchor,phase:'parked',rolling:false};
 // Advance from frames actually painted, not elapsed wall time. A blocked
 // tab or a slow first decode must not teleport the coach down the rail.
 if(arrivalPaintAt!==null)arrivalElapsed+=Math.min(34,Math.max(0,ts-arrivalPaintAt));
 arrivalPaintAt=ts;
 const elapsed=arrivalElapsed;
 if(arrivalBell&&elapsed>=INTRO_DELAY+INTRO_ROLL*INTRO_RING_AT){
  const bell=arrivalBell;arrivalBell=null;
  if(document.visibilityState!=='hidden'&&elapsed<INTRO_DELAY+INTRO_ROLL*(INTRO_RING_AT+.22))bell();
 }
 if(elapsed>=INTRO_DELAY+INTRO_ROLL)finishRoll();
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

// Single projection for the Daily platform and both Aztec journeys.
function sceneProjection(width,height,{compact=false,portrait=false,light=phase,mix=1,home=true,sourceW=3392,sourceH=450,trip=0}={}){
 const rail=height*(lerp(.78,.67,mix)+(portrait?.028*mix:0));
 const mobileH=height*lerp(.77,.60,mix);
 const sunsetSkyBuffer=portrait&&home&&light==='Sunset';
 const destH=compact?(light==='Sunset'?Math.max(mobileH,rail/.872)*(sunsetSkyBuffer?.76:1):mobileH):Math.max(rail/.872,width*sourceH/1080);
 const top=rail-.872*destH;
 const softView=lerp(800,920,mix);
 const mobileView=Math.min(softView,width/Math.max(width/softView,height*.56/450));
 const view=compact?mobileView*mobileH/destH:width*sourceH/destH;
 const srcX=Math.round(clamp(540-view*.5+clamp(trip/3500)*(sourceW-1080),0,sourceW-view));
 return {rail,anchor:width*.5,destH,top,view,srcX,scale:width/view,sunsetSkyBuffer};
}
function homeGeometry(width,height,{compact=false,portrait=false,phase:light=phase}={}){
 const plate=currentPlate(light);
 return sceneProjection(width,height,{compact,portrait,light,sourceW:plate.naturalWidth||3392,sourceH:plate.naturalHeight||450});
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
 const introRolling=arrivalElapsed!==null&&arrivalElapsed<INTRO_DELAY+INTRO_ROLL;
 if(ts-at<(introRolling?14:rolling||burst||arrivalElapsed!==null||starting||mode==='home'&&!mq.matches?20:60))return;at=ts;
 sky(ts);syncSkyEdge();
 if(phase==='Day')paintDayClouds(mq.matches?0:ts/1000);
 const mobile=compactScene(),phonePortrait=mobile&&innerWidth<=560&&innerHeight>innerWidth,current=currentPlate();
 const {rail,anchor,destH,top,view,srcX,sunsetSkyBuffer}=sceneProjection(w,h,{
  compact:mobile,portrait:phonePortrait,light:phase,mix:mixView,home:mode==='home',
  sourceW:current.naturalWidth||3392,sourceH:current.naturalHeight||450,trip:distance
 });
 let scenery=null;
 canvas.dataset.artTop=current.naturalWidth?String(Math.max(0,Math.round(top))):'loading';
 canvas.dataset.sceneFit=sunsetSkyBuffer?'short-hall-v3':'standard';
 if(mobile)paintPlatform(rail);
 if(current.naturalWidth){
  const ah=current.naturalHeight;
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
 coachArrival(anchor,rail-2);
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
return {to,shareCoach,homeGeometry,homePlate:currentPlate,holdArrival(){if(!mq.matches&&mode==='home'&&arrivalElapsed===null)arrivalHeld=true},arrive:beginArrival,depart(){if(!mq.matches)departureAt=performance.now()},view(v){const previous=mode;mode=v;if(v==='home'){if(previous!=='home')fillArrivalSeats();burst=null;departureAt=null}else{clearArrival();platformReadyAt=null;resetWalkerDrag()}},isMoving:()=>!!motion,feedback(points,ink,score){burst={points,ink,score,at:performance.now()}}};
})();
