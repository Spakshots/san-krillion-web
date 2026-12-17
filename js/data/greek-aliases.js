/* SDSU public chapter names, letters and nicknames. This never adds an ineligible chapter to a question. */
const SAN_GREEK_ALIASES=(()=>{
 const catalog={"Alpha Epsilon Pi":["ΑΕΠ","AEP","AEPi","Pi","Alpha Epsilon Pi"],"Alpha Phi Alpha":["ΑΦΑ","APA","Alphas","Alpha Phi Alpha Fraternity, Inc."],"Alpha Psi Rho":["ΑΨΡ","APR","A Psi Rho","Alpha Psi Rho Fraternity, Inc."],"Alpha Sigma Phi":["ΑΣΦ","ASP","ASig","Alpha Sig"],"Beta Theta Pi":["ΒΘΠ","BTP","Beta"],"Delta Chi":["ΔΧ","DC","DChi"],"Delta Sigma Phi":["ΔΣΦ","DSP","DSig","Delta Sig"],"Delta Upsilon":["ΔΥ","DU"],"Gamma Zeta Alpha":["ΓΖΑ","GZA","Gammas","Gamma Zeta Alpha Fraternity, Inc."],"Kappa Alpha Order":["ΚΑ","KAO","KA"],"Kappa Alpha Psi":["ΚΑΨ","KAP","Kappas","Nupes","Kappa Alpha Psi Fraternity, Inc."],"Nu Alpha Kappa":["ΝΑΚ","NAK","Nakos","Nu Alpha Kappa Fraternity, Inc."],"Omega Psi Phi":["ΩΨΦ","OPP","Ques","Omega Psi Phi Fraternity, Inc."],"Phi Beta Sigma":["ΦΒΣ","PBS","Sigmas","Phi Beta Sigma Fraternity, Inc."],"Phi Delta Theta":["ΦΔΘ","PDT","Phi Delt"],"Phi Kappa Tau":["ΦΚΤ","PKT","Phi Tau"],"Sigma Chi":["ΣΧ","SC","Sig Chi"],"Sigma Lambda Beta":["ΣΛΒ","SLB","Betas","Sigma Lambda Beta International Fraternity, Inc."],"Sigma Nu":["ΣΝ","SN","Sig Nu","SNu"],"Tau Kappa Epsilon":["ΤΚΕ","TKE"],"Zeta Beta Tau":["ΖΒΤ","ZBT"],"Alpha Chi Omega":["ΑΧΩ","ACO","A Chi O"],"Alpha Gamma Delta":["ΑΓΔ","AGD"],"Alpha Kappa Alpha":["ΑΚΑ","AKA","Alpha Kappa Alpha Sorority, Inc."],"Alpha Phi Gamma":["ΑΦΓ","APG","A Phi G","Alpha Phi Gamma National Sorority, Inc."],"Alpha Phi":["ΑΦ","AP","APhi"],"Alpha Pi Sigma":["ΑΠΣ","APS","Alpha Pi Sigma Sorority, Inc."],"Chi Omega":["ΧΩ","CO","ChiO"],"Delta Gamma":["ΔΓ","DG"],"Delta Sigma Psi":["ΔΣΨ","DSP","Deltas"],"Delta Sigma Theta":["ΔΣΘ","DST","Deltas","Delta Sigma Theta Sorority, Inc."],"Gamma Phi Beta":["ΓΦΒ","GPB","GPhi"],"Kappa Alpha Theta":["ΚΑΘ","KAT","Theta"],"Kappa Delta":["ΚΔ","KD"],"Lambda Sigma Gamma":["ΛΣΓ","LSG","Lambda Sigma Gamma Sorority, Inc."],"Lambda Theta Alpha":["ΛΘΑ","LTA","Lambda Theta Alpha Latin Sorority, Inc."],"Pi Beta Phi":["ΠΒΦ","PBP","Pi Phi"],"Sigma Alpha Zeta":["ΣΑΖ","SAZ","Sazzies","Sigma Alpha Zeta Sorority, Inc."],"Sigma Gamma Rho":["ΣΓΡ","SGR","SGRhos","Sigma Gamma Rho Sorority, Inc."],"Sigma Lambda Gamma":["ΣΛΓ","SLG","Gammas","Sigma Lambda Gamma Sorority, Inc."],"Sigma Phi Omega":["ΣΦΩ","SPO","Sigmas","Sigma Phi Omega Sorority, Inc."],"Sigma Theta Psi":["ΣΘΨ","STP","Sigma Theta Psi Multicultural Sorority, Inc."],"Upsilon Kappa Delta":["ΥΚΔ","UKD","Upsilon Kappa Delta Sorority, Inc."],"Zeta Phi Beta":["ΖΦΒ","ZPB","Zetas","Zeta Phi Beta Sorority, Inc."],"Beta Omega Phi":["ΒΩΦ","BOP"],"Chi Rho Omicron":["ΧΡΟ","CRO"],"Kappa Sigma":["ΚΣ","KS","Kappa Sig","KSig"],"Lambda Chi Alpha":["ΛΧΑ","LCA","Lambda Chi"],"Phi Gamma Delta":["ΦΓΔ","PGD","Fiji","Phi Gam"],"Phi Kappa Psi":["ΦΚΨ","PKP","Phi Psi"],"Phi Kappa Theta":["ΦΚΘ","PKT","Phi Kap"],"Pi Kappa Alpha":["ΠΚΑ","PKA","Pike"],"Sigma Alpha Epsilon":["ΣΑΕ","SAE"],"Sigma Phi Epsilon":["ΣΦΕ","SPE","SigEp"],"Theta Chi":["ΘΧ","TC"],"Zeta Psi":["ΖΨ","ZP","Zete"],"Pi Kappa Phi":["ΠΚΦ","PKP","Pi Kapp"]};
 const index=new Map(Object.entries(catalog).map(([name,forms])=>[Mesa.norm(name),forms]));
 const lookup=name=>index.get(Mesa.norm(name))||index.get(Mesa.norm(String(name).replace(/ (?:International Fraternity|National Sorority|Multicultural Sorority|Latin Sorority|Fraternity|Sorority)(?:,? Inc\.?)?$| House$/i,'')));
 const ids=/^(?:(?:sprint-)?(?:frats|sororities|ifcfrats|cpasororities|culturalgreek|greek-three|greek-alpha|greek-sigma)|sdsu-(?:recognized-house|full-directory)-[a-z-]+)$/;
 const cache=new WeakMap();
 function enrich(q){
  if(!q||!ids.test(q.id))return q;
  if(cache.has(q))return cache.get(q);
  const houses=q.id.startsWith('sdsu-recognized-house-');
  const candidates=q.a.map(a=>{
   const forms=lookup(a.names[0])||[];
   return [...a.names,...forms,...(houses?forms.map(s=>s+' House'):[])];
  });
  const owner=new Map(),ambiguous=new Set(),canonical=new Set(q.a.map(a=>Mesa.norm(a.names[0])));
  for(const [i,names] of candidates.entries())for(const n of names){
   const k=Mesa.norm(n);if(!k)continue;
   if(owner.has(k)&&owner.get(k)!==i&&!canonical.has(k))ambiguous.add(k);
   else if(!owner.has(k))owner.set(k,i);
  }
  const answer={...q,greekAliases:true,ambiguousGreekAliases:ambiguous,a:q.a.map((a,i)=>{
   const names=[a.names[0]], used=new Set([Mesa.norm(a.names[0])]);
   for(const n of candidates[i].slice(1)){
    const k=Mesa.norm(n);
    if(!k||used.has(k)||ambiguous.has(k)||canonical.has(k))continue;
    used.add(k);names.push(n);
   }
   return {...a,names};
  })};
  cache.set(q,answer);return answer;
 }
 const ambiguous=(q,value)=>q?.ambiguousGreekAliases?.has(Mesa.norm(value))||false;
 const symbolic=(q,value)=>q?.greekAliases&&/\p{Script=Greek}/u.test(value);
 return Object.freeze({enrich,ambiguous,symbolic});
})();
