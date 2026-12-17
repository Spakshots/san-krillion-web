/* Current SDSU dining labels and College Area answers. No scoring changes. */
const SanCurrentVenues=(()=>{
 const groups={"onCampus":[{"name":"BCB Café","aliases":["BCB Huaxyacac","BCB Education","BCB EIS Building","BCB Gateway","BCB Music","BCB Library","BCB Peterson Gym","BCB Plaza del Sol"],"aliasOnly":true,"source":"https://www.eatatsdsu.com/Hours/Finals-Hours","sources":["https://www.eatatsdsu.com/Hours/Finals-Hours","https://www.eatatsdsu.com/Menu/Our-Menus"]},{"name":"The Grill at Aztec Shops Terrace","aliases":["Aztec Terrace Grill","Aztec Shops Terrace Grill"],"aliasOnly":true,"source":"https://www.eatatsdsu.com/Hours/Finals-Hours","sources":["https://www.eatatsdsu.com/Hours/Finals-Hours","https://www.eatatsdsu.com/Menu/Our-Menus"]},{"name":"University Towers Kitchen","aliases":["UTK Grill"],"aliasOnly":true,"source":"https://www.eatatsdsu.com/Hours/Finals-Hours","sources":["https://www.eatatsdsu.com/Hours/Finals-Hours","https://www.eatatsdsu.com/Menu/Our-Menus"]},{"name":"Aztec Market","aliases":["Aztec Market UT","Aztec Market Chappy"],"aliasOnly":true,"source":"https://www.eatatsdsu.com/Hours/Finals-Hours","sources":["https://www.eatatsdsu.com/Hours/Finals-Hours","https://www.eatatsdsu.com/Menu/Our-Menus"]}],"offCampus":[{"name":"Joyee’s Dumpling House","aliases":["Joyee Dumpling House","Joyee’s Dumpling House SDSU"],"points":60,"source":"https://www.sandiegoreader.com/places/joyees-dumpling-house-sdsu/","sources":["https://www.sandiegoreader.com/places/joyees-dumpling-house-sdsu/","https://www.ubereats.com/store/joyee-dumpling-house-6011-el-cajon-blvd/C6m9kGnFQKSxLmU3YmXlSw"]},{"name":"The Mesa","aliases":["The Mesa Bar & Grill","The Mesa Bar and Grill","Mesa Bar & Grill","Mesa Bar and Grill"],"aliasOnly":true,"source":"https://www.mesabargrill.com/","sources":["https://www.mesabargrill.com/","https://collegeareasd.com/taste-of-college-area"]},{"name":"Taste of Egypt Cafe","aliases":["Taste of Egypt"],"points":60,"source":"https://tasteofegypt.blizzfull.com/menu","sources":["https://data.sandiegocounty.gov/resource/r2v4-ba3x.json?%24where=record_name%3D%27TASTE%20OF%20EGYPT%20LLC%27%20AND%20active_permit%3Dtrue","https://tasteofegypt.blizzfull.com/menu","https://www.toogoodtogo.com/en-us/find/sandiego/tasteofegyptcafe/meal/surprisemeal-97148635990019873"]}],"organizations":[{"name":"Global Campus Connections","aliases":["GCC","SDSU Global Campus Connections"],"aliasOnly":true,"source":"https://cesblog.sdsu.edu/global-campus-students-launch-new-student-organization-to-foster-online-connection/","sources":["https://cesblog.sdsu.edu/global-campus-students-launch-new-student-organization-to-foster-online-connection/"]}]};
 const cache=new WeakMap();
 const offCampus=new Set(['sprint-nearby-dining']);
 const campusOnly=new Set(['sprint-campusfood']);
 const clubs=new Set(['sprint-week-student-clubs','sprint-club-association','week-student-clubs']);
 function apply(q,r){
  if(!q||typeof r?.day!=='string'||r.day<'2026-12-18'||r.mode==='practice')return q;
  const title=q.q.toLowerCase();
  const includeCampus=campusOnly.has(q.id)||title==='name a place to get food or coffee on sdsu’s main campus.';
  const includeOff=offCampus.has(q.id)||title==='name an off-campus place to get food near sdsu.';
  const combined=title==='name a spot to grab food or a drink on or near sdsu’s main campus.';
  const includeOrgs=clubs.has(q.id)&&/student organization or club sport/.test(title);
  const includeLong=q.id==='depth-near-food-long-title'&&title.includes('at least three words');
  if(!(includeCampus||includeOff||combined||includeOrgs||includeLong))return q;
  if(cache.has(q))return cache.get(q);
  const additions=[
   ...(includeCampus||combined?groups.onCampus:[]),
   ...(includeOff||combined||includeLong?groups.offCampus:[]),
   ...(includeOrgs?groups.organizations:[])
  ];
  const result=SanAnswerExpansion.merge(q,additions);
  cache.set(q,result);
  return result;
 }
 return {apply};
})();
