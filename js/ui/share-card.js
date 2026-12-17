/* Spoiler-free share images, generated locally. Nothing is uploaded. */
globalThis.SanShareCard=(()=>{
 const plate='./assets/art/world-night-clean.webp';
 const width=1080,height=1080;
 const labels='Mesa Pixel, monospace',digits='Mesa Signal, Mesa Pixel, monospace';
 const inks={0:'#9992a9',10:'#aab3c7',20:'#ffad82',30:'#83a9ff',60:'#77dfb3',85:'#c3a3ff',100:'#ffd76b'};
 let skyline;
 function load(){
  skyline??=new Promise(resolve=>{
   const image=new Image();
   image.onload=()=>resolve(image);image.onerror=()=>resolve(null);image.src=plate;
  });
  return skyline;
 }
 function ink(ctx,text,x,y,size,color='#fff8f0',weight=700,face=labels){
  ctx.font=`${weight} ${size}px ${face}`;ctx.fillStyle=color;ctx.fillText(text,x,y);
 }
 function panel(ctx,x,y,w,h,r,color,stroke){
  r=Math.min(r,h/2,w/2);
  ctx.beginPath();ctx.moveTo(x+r,y);ctx.arcTo(x+w,y,x+w,y+h,r);ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r);ctx.arcTo(x,y,x+w,y,r);ctx.closePath();
  ctx.fillStyle=color;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=2;ctx.stroke()}
 }
 function fallback(ctx){
  ctx.fillStyle='#ffc08a';ctx.beginPath();ctx.arc(763,216,63,0,Math.PI*2);ctx.fill();
  for(const [x,y,flip] of [[130,450,1],[956,445,-1]]){
   ctx.save();ctx.translate(x,y);ctx.scale(flip,1);ctx.strokeStyle='#38243d';ctx.lineWidth=17;
   ctx.beginPath();ctx.moveTo(0,0);ctx.quadraticCurveTo(22,-170,57,-267);ctx.stroke();
   ctx.fillStyle='#392741';
   for(let i=0;i<6;i++){
    ctx.save();ctx.translate(57,-263);ctx.rotate(i*.58-1.85);ctx.beginPath();ctx.moveTo(0,0);
    ctx.quadraticCurveTo(80,-48,134,15);ctx.quadraticCurveTo(65,-13,0,4);ctx.fill();ctx.restore();
   }
   ctx.restore();
  }
 }
 async function make(card,drawCoach){
  const loadFace=(font,text)=>document.fonts?.load(font,text).catch(()=>[]);
  const [image,fonts]=await Promise.all([
   load(),loadFace('700 72px "San Krillion Wordmark"','SAN KRILLION'),
   loadFace('700 32px "Mesa Pixel"','Daily ride · + km sankrillion.com'),
   loadFace('700 156px "Mesa Signal"','0123456789')
  ]);
  const canvas=document.createElement('canvas');canvas.width=width;canvas.height=height;
  const ctx=canvas.getContext('2d',{alpha:false});
  const base=ctx.createLinearGradient(0,0,0,660);
  base.addColorStop(0,'#251b43');base.addColorStop(.78,'#aa5776');base.addColorStop(1,'#251b34');
  ctx.fillStyle=base;ctx.fillRect(0,0,width,height);
  if(image){ctx.imageSmoothingEnabled=false;ctx.drawImage(image,28,0,1030,420,0,0,width,526)}
  else fallback(ctx);
  const blend=ctx.createLinearGradient(0,0,0,570);
  blend.addColorStop(0,'#20172ee8');blend.addColorStop(.28,'#20172e20');blend.addColorStop(.61,'#22172800');blend.addColorStop(1,'#21182c');
  ctx.fillStyle=blend;ctx.fillRect(0,0,width,570);
  ctx.fillStyle='#332639';ctx.fillRect(0,463,width,45);
  ctx.fillStyle='#e4aa80';ctx.fillRect(0,460,width,5);
  ctx.fillStyle='#936273';ctx.fillRect(0,477,width,3);
  for(let i=0;i<26;i++){ctx.fillStyle=i%2?'#946575':'#b78179';ctx.fillRect(i*44,465,22,6)}
  drawCoach(ctx,541,458,2.5);
  ctx.shadowColor='#841f39';ctx.shadowOffsetY=5;
  ink(ctx,'SAN KRILLION',59,119,69,'#fff9f2',700,fonts?.length?'"San Krillion Wordmark", monospace':'monospace');
  ctx.shadowOffsetY=0;ctx.shadowColor='transparent';
  ink(ctx,'SDSU DAILY TRIVIA',63,157,23,'#ffdfcd',750);
  const bottom=ctx.createLinearGradient(0,490,980,1080);bottom.addColorStop(0,'#1e172a');bottom.addColorStop(1,'#30192a');
  ctx.fillStyle=bottom;ctx.fillRect(0,492,width,height-492);
  panel(ctx,53,500,974,464,31,'#1b1423','#a4556b');
  ink(ctx,card.label,100,568,29,'#efbbcc',650);
  const score=String(card.score);
  ink(ctx,score,94,726,150,'#fff8f0',700,digits);
  ink(ctx,'PTS',104+ctx.measureText(score).width,725,38,'#f6c3d0',800);
  ctx.textAlign='right';
  ink(ctx,card.distance,973,659,58,'#fff8f0',700,digits);
  ink(ctx,'DISTANCE',972,711,24,'#efbbcc',750);
  ctx.textAlign='left';
  ctx.fillStyle='#583240';ctx.fillRect(100,767,880,2);
  ink(ctx,'STOP SCORES',100,817,23,'#efbbcc',750);
  for(const [i,value] of card.points.slice(0,7).entries()){
   const x=100+i*126;
   panel(ctx,x,840,108,77,14,'#312434',inks[value]||'#efc7cf');
   ctx.textAlign='center';ink(ctx,value?('+'+value):'0',x+54,891,29,inks[value]||'#efc7cf',800);
  }
  ctx.textAlign='left';ink(ctx,'SANKRILLION.COM',58,1029,26,'#fff0e8',800);
  ctx.textAlign='right';ink(ctx,'RARER ANSWERS TAKE YOU FARTHER',1020,1029,22,'#efbbcc',700);
  return new Promise((resolve,reject)=>{
   canvas.toBlob(blob=>blob?resolve(blob):reject(Error('PNG could not be made')),'image/png');
  });
 }
 return {warm:load,make};
})();
