/* Verified main-campus building and gathering answers. */
const SanCampusDirectory=(()=>{
 const buildings=[{"name": "Women's Resource Center", "aliases": ["WRC", "WRCT", "SDSU Women's Resource Center"], "points": 60, "source": "https://wrc.sdsu.edu/about-us", "sources": ["https://directory.sdsu.edu/", "https://www.sdsu.edu/news/2025/03/womens-resource-centers-10-year-milestone", "https://orientation.sdsu.edu/welcome-week"]}, {"name": "Pride Center", "aliases": ["The Pride Center", "SDSU Pride Center"], "points": 60, "source": "https://www.sdsu.edu/news/2025/05/communities-of-support-anchor-aztecs-in-stormy-seas", "sources": ["https://www.sdsu.edu/news/2025/05/communities-of-support-anchor-aztecs-in-stormy-seas", "https://orientation.sdsu.edu/welcome-week"]}, {"name": "Peterson Gym", "aliases": ["Aztec Court at Peterson Gym"], "aliasOnly": true, "source": "https://goaztecs.com/peterson-gym", "sources": ["https://directory.sdsu.edu/", "https://goaztecs.com/peterson-gym"]}];
 const gathering=[{"name": "Women's Resource Center", "aliases": ["WRC", "WRCT", "SDSU Women's Resource Center"], "points": 60, "source": "https://wrc.sdsu.edu/about-us", "sources": ["https://www.sdsu.edu/news/2025/03/womens-resource-centers-10-year-milestone", "https://orientation.sdsu.edu/welcome-week", "https://www.sdsu.edu/news/2025/05/communities-of-support-anchor-aztecs-in-stormy-seas"]}];
 const cache=new WeakMap();
 function apply(q,r){
  if(!q||r.day<'2026-12-18'||!['daily','replay'].includes(r.mode))return q;
  const title=q.q.toLowerCase();
  const entries=/^name a building on sdsu[’']s main campus\.$/.test(title)?buildings:
   ['name a gathering spot or landmark on the sdsu campus.','name an sdsu campus landmark or gathering spot.'].includes(title)?gathering:null;
  if(!entries)return q;
  if(!cache.has(q))cache.set(q,SanAnswerExpansion.merge(q,entries));
  return cache.get(q);
 }
 return {apply};
})();
