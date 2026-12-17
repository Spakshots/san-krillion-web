/* A local presentation of the authoritative winning rider's final totals. */
(() => {
 'use strict';
 const cards=new WeakMap();
 const motion=matchMedia('(prefers-reduced-motion: reduce)');
 const number=new Intl.NumberFormat('en-US',{maximumFractionDigits:0});
 const fields=[
  ['points','Rarity points','◆'],
  ['hearts','Hearts left','♥'],
  ['answers','Correct answers','✓'],
  ['bonusHearts','Bonus hearts','✦']
 ];
 const ns='http://www.w3.org/2000/svg';
 const text=(tag,className,value)=>{
  const n=document.createElement(tag);
  n.className=className;
  if(value!=null)n.textContent=value;
  return n;
 };
 function mark(){
  const svg=document.createElementNS(ns,'svg');
  svg.setAttribute('viewBox','0 0 32 32');svg.setAttribute('aria-hidden','true');
  svg.setAttribute('class','az-victory-medal');
  svg.setAttribute('shape-rendering','crispEdges');
  const shapes=[
   ['M10 0H22V3H26V6H29V10H32V22H29V26H26V29H22V32H10V29H6V26H3V22H0V10H3V6H6V3H10Z','#5a3a37'],
   ['M10 2H22V5H26V8H29V12H30V20H28V25H24V28H21V30H11V27H7V24H4V20H2V12H4V8H7V5H10Z','#ffda88'],
   ['M10 6H22V9H26V13H27V21H23V25H20V27H12V25H9V22H6V14H8V10H10Z','#283834'],
   ['M9 12H12V15H14V11H17V8H20V12H23V11H25V16H24V22H9V18H7V12Z','#b98855'],
   ['M9 12H12V15H14V11H17V8H20V12H23V11H25V15H23V19H10V16H8V12Z','#fff2ad'],
   ['M13 16H17V19H13ZM18 22H22V24H18Z','#70cba1']
  ];
  for(const [d,fill] of shapes){const p=document.createElementNS(ns,'path');p.setAttribute('d',d);p.setAttribute('fill',fill);svg.append(p);}
  return svg;
 }
 function clear(target){
  if(!target)return;
  const prior=cards.get(target);
  prior?.card.remove();
  cards.delete(target);
  target.classList.remove('az-victory-active');
 }
 function mount(target,data={}){
  if(!target?.append||data.matchKey==null)return null;
  const match=String(data.matchKey),player=typeof data.name==='string'?data.name.trim():'';
  const available=fields.filter(([key])=>Number.isFinite(data[key])&&data[key]>=0);
  const fingerprint=JSON.stringify([player,...available.map(([key])=>[key,data[key]])]);
  const previous=cards.get(target);
  if(previous?.match===match&&previous.card.parentNode===target&&previous.fingerprint===fingerprint)return previous.card;
  const repeated=previous?.match===match;
  const card=text('div','az-victory-card'+(repeated?' az-victory-settled':''));
  const head=text('header','az-victory-head');
  const headingCopy=text('div','az-victory-copy');
  headingCopy.append(text('div','az-victory-kicker','AZTEC ARENA · VICTORY'));
  const heading=text('h3','az-victory-title','You won!');
  heading.tabIndex=-1;
  headingCopy.append(heading,text('p','az-victory-byline',player?player+' · Last rider standing':'Last rider standing'));
  const emblem=text('div','az-victory-emblem');
  emblem.append(mark());
  const mascot=text('img','az-victory-mascot');
  mascot.src='./assets/aztec/guardian.svg?v=3';
  mascot.alt='';mascot.width=160;mascot.height=224;mascot.decoding='async';
  head.append(emblem,headingCopy,mascot);
  card.append(head);
  const counters=[];
  if(available.length){
   const grid=text('dl','az-victory-stats');
   for(const [i,[key,label,glyph]] of available.entries()){
    const cell=text('div','az-victory-stat');
    cell.dataset.stat=key;
    cell.style.setProperty('--az-victory-index',String(i));
    const icon=text('span','az-victory-icon',glyph);
    icon.setAttribute('aria-hidden','true');
    const qty=text('dd','az-victory-value');
    const exact=text('span','az-visually-hidden',number.format(data[key]));
    const rendered=text('span','az-victory-count',number.format(data[key]));
    rendered.setAttribute('aria-hidden','true');
    qty.append(icon,rendered,exact);
    counters.push({i,rendered,end:data[key]});
    cell.append(text('dt','az-victory-label',label),qty);
    grid.append(cell);
   }
   card.append(grid);
  }
  if(previous?.card.parentNode===target)previous.card.replaceWith(card);
  else target.prepend(card);
  cards.set(target,{match,fingerprint,card});
  target.classList.add('az-victory-active');
  if(!repeated&&!motion.matches&&counters.length){
   const began=performance.now();
   function rise(now){
    if(!card.isConnected)return;
    let complete=true;
    for(const {i,rendered,end} of counters){
     const t=motion.matches?1:Math.min(1,Math.max(0,(now-began-100-i*58)/440));
     const n=Math.floor(end*(1-(1-t)**2.8)+.001),shown=number.format(n);
     if(rendered.textContent!==shown)rendered.textContent=shown;
     if(t<1)complete=false;
    }
    if(!complete)requestAnimationFrame(rise);
   }
   rise(began);
  }
  return card;
 }
 globalThis.SanAztecVictoryCard=Object.freeze({mount,clear});
})();
