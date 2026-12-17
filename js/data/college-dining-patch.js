/* Verified College Area storefront additions, without score or date-map changes. */
const SanCollegeDining=(()=>{
 const official='https://livingroomcafe.com/college-1',district='https://collegeareasd.com/taste-of-college-area';
 const aliases=['Living Room Cafe','The Living Room Café','Livingroom Cafe','Livingroom Coffeehouse','Living Room Cafe SDSU'];
 const broad=new Set(['sprint-nearby-dining','depth-food-boulevard','depth-food-multiword','depth-near-food-long-title','depth-near-food-short-title']);
 const livingEligible=new Set(['sprint-nearby-dining','depth-food-boulevard','depth-food-multiword','depth-near-food-long-title','depth-county-cafes','depth-county-restaurant-cafe']);
 const additions=[
  {name:'Kinchana',aliases:['Kinchana San Diego'],points:60,source:'https://kinchana.com/',onBoulevard:true,long:false},
  {name:'TeaRua',aliases:['Tea Rua','T.Rua','TeaRua Matcha'],points:60,source:'https://www.ubereats.com/store/tearua/K4_uVKobSlGwFrgpYZm0mg',onBoulevard:true,long:false},
  {name:'Charoen Krung Thai Cuisine',aliases:['Charoen Krung','Charoenkrung Thai'],points:60,source:'https://toast.app/r/charoenkrung-thai-new-4649-college-avenue/order',onBoulevard:false,long:true},
  {name:'Penelope’s Mexican Food',aliases:['Penelopes','Penelope’s Mexican'],points:30,source:'https://penelopesmexicanfood.com/',onBoulevard:true,long:true},
  {name:'Barlando',aliases:['Barlando Bar'],previous:'Corbins Q',points:30,source:'https://barlandobar.com/',onBoulevard:true,long:false}
 ];
 const cache=new WeakMap();
 function enrich(q){
  if(!q||!/(?:dining|food|cafe)/.test(q.id))return q;
  if(cache.has(q))return cache.get(q);
  const norm=Mesa.norm;
  let changed=false;
  const rows=q.a.slice();
  const byName=new Map();
  rows.forEach((r,i)=>r.names.forEach(n=>byName.set(norm(n),i)));
  function add(names,points,source,prior=[],addIfMissing=true){
   const idx=[...names,...prior].map(n=>byName.get(norm(n))).find(Number.isInteger);
   if(idx===undefined&&!addIfMissing)return;
   const seen=new Set();
   const next=names.filter(n=>{const k=norm(n);if(byName.has(k)||seen.has(k))return false;seen.add(k);return true});
   if(!next.length)return;
   changed=true;
   if(idx===undefined){rows.push({names:[...next],points,source})}
   else{rows[idx]={...rows[idx],names:[...rows[idx].names,...next],source}}
   next.forEach(n=>byName.set(norm(n),idx??rows.length-1));
  }
  add(['The Living Room Coffeehouse',...aliases],10,official,['Living Room','Living Room Coffeehouse'],livingEligible.has(q.id));
  if(broad.has(q.id))for(const entry of additions){
   if(q.id==='depth-food-boulevard'&&!entry.onBoulevard)continue;
   if(['depth-food-multiword','depth-near-food-long-title'].includes(q.id)&&!entry.long)continue;
   if(q.id==='depth-near-food-short-title'&&entry.long)continue;
   add([entry.name,...entry.aliases],entry.points,entry.source,[entry.previous].filter(Boolean));
  }
  const updated=changed?{...q,a:rows,extraSources:[...new Set([...(q.extraSources||[]),official,district])]}:q;
  cache.set(q,updated);return updated;
 }
 return {enrich};
})();
