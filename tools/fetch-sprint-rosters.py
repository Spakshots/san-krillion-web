"""Refresh the frozen SDSU historical-roster snapshot; inspect counts before publishing."""
from concurrent.futures import ThreadPoolExecutor
from urllib.request import urlopen, Request
from collections import defaultdict
import html, re, json, sys
groups = {
'mbb':('mens-basketball',['2022-23','2023-24','2024-25'],[17,17,18]),
'wbb':('womens-basketball',['2022-23','2023-24','2024-25'],[14,15,17]),
'base':('baseball',['2022','2023','2024','2025'],[37,34,38,39]),
'volley':('volleyball',['2022','2023','2024','2025'],[16,17,17,17]),
'msoc':('mens-soccer',['2022','2023','2024','2025'],[30,27,28,27]),
'wsoc':('womens-soccer',['2022','2023'],[27,26]),
'soft':('softball',['2022','2023','2024','2025'],[23,21,21,22]),
}
tasks=[(key,sport,season,count) for key,(sport,seasons,counts) in groups.items() for season,count in zip(seasons,counts)]
def scrape(task):
 key,sport,season,count=task
 url=f'https://goaztecs.com/sports/{sport}/roster/season/{season}'
 with urlopen(Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=20) as r: raw=r.read().decode()
 rows={}
 for href,body in re.findall(r'<a href="([^"]+/player/[^"]+)"[^>]*>(.*?)</a>',raw,re.S):
  if not href.startswith('/sports/'+sport+'/roster/'): continue
  name=' '.join(html.unescape(re.sub(r'<[^>]+>',' ',body)).split())
  if name and name.lower()!='full bio': rows[href]=name
 rows=list(dict.fromkeys(rows.values()))
 if len(rows)!=count: raise ValueError(f'{season} {sport}: expected {count}, got {len(rows)}')
 return key,season,[url,rows]
out=defaultdict(dict)
with ThreadPoolExecutor(max_workers=8) as pool:
 for key,season,rec in pool.map(scrape,tasks):out[key][season]=rec
print('/* Named athlete entries only; excludes coaches and empty slots. */')
print('const SAN_SPRINT_ROSTERS='+json.dumps(out,ensure_ascii=False,separators=(',',':'))+';')
