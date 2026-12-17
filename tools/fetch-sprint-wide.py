"""Build bounded, dated street and historic catalog answer universes from primary records."""
import csv, json, re, pathlib, unicodedata, sys
street_csv, catalog_txt=sys.argv[1:3]
src='https://data.sandiego.gov/datasets/gis-streets-repair-segs/'
archive='https://caa.sdsu.edu/_resources/files/curriculum/general-catalog-archive/2010s/2010-2011-general-catalog.pdf'
wanted={
 'coast':['Pacific Beach','Mission Beach','Ocean Beach','La Jolla','Mission Bay Park'],
 'east':['College Area','Navajo','East Elliott','Mid-City: Eastern Area','Mid-City: Kensington-Talmadge'],
 'near':['College Area','Linda Vista','Mission Valley','Serra Mesa','Mid-City: Normal Heights','Mid-City: City Heights'],
 'avenue':'AV','street':'ST','drive':'DR',
}
def pretty(s):
 t=s.title()
 t=re.sub(r'\b(\d+)(St|Nd|Rd|Th)\b',lambda m:m[1]+m[2].lower(),t)
 return t
types={'AV':'Avenue','ST':'Street','DR':'Drive','WY':'Way','CT':'Court','PL':'Place','RD':'Road','LN':'Lane','TR':'Trail','CR':'Circle','PT':'Point','BL':'Boulevard','CV':'Cove','RW':'Row','PY':'Parkway','WK':'Walk','RA':'Ramp','TL':'Trail','PZ':'Plaza','SQ':'Square','TER':'Terrace','PE':'Paseo','TE':'Terrace'}
def route(name):
 ts=name.split()
 if len(ts)<2:return pretty(name)
 if ts[-1] in types:return pretty(' '.join(ts[:-1]))+' '+types[ts[-1]]
 return pretty(name)
def key(s):
 return re.sub('[^a-z0-9]','',unicodedata.normalize('NFKD',s).encode('ascii','ignore').decode().lower())
skip=re.compile(r'\b(?:PRIVATE|RAMP|UNNAMED|ALLEY|PAPER STREET)\b|^(?:I-|SR-|I \d+\b|SR \d+\b)')
data={k:{} for k in wanted}
with open(street_csv,newline='') as fh:
 for row in csv.DictReader(fh):
  area=row['cpname'].strip()
  raw=row['rd20full'].strip()
  if not raw or area in ('','Outside Boundary','Military Facilities') or skip.search(raw):continue
  short=pretty(raw)
  full=route(raw)
  for group,spec in wanted.items():
   if isinstance(spec,str) and raw.split()[-1]!=spec:continue
   if not isinstance(spec,str) and area not in spec:continue
   data[group].setdefault(full,[short,set()])[1].add(area.removeprefix('Mid-City: '))
out={k:[[n,*([a] if key(n)!=key(a) else []),'/'.join(sorted(areas))] for n,(a,areas) in sorted(v.items())] for k,v in data.items()}
rows={}
header=re.compile(r'^([A-Z](?:[A-Z ]*[A-Z])?) ([0-9]{3}[A-Z]?)\. ([A-Z\d].{2,165})')
units=re.compile(r'\s+\((?:(?:\d+(?:\.\d+)?)(?:(?:\s?[-–,]\s?|\s+or\s+)\d+(?:\.\d+)?)?(?: units?)?|credit to be arranged|Cr/NC)\)(?:\s|$)',re.I)
lines=pathlib.Path(catalog_txt).read_text().splitlines()
for i,line in enumerate(lines):
 m=header.match(line)
 if not m: continue
 prefix,code,title=m.groups()
 prefix=' '.join(prefix.split())
 if len(prefix)>22:continue
 stop=units.search(title)
 if not stop and i+1<len(lines) and not re.match(r'^(?:Prerequisite|Recommended|Corequisite|\d|One |Two |Three |Four |Offered |[A-Z]+ \d{3}\.)',lines[i+1]):
  title += ' '+ lines[i+1]
  stop=units.search(title)
 if stop:title=title[:stop.start()]
 elif re.search(r'\bCr/NC$',title):title=title.rsplit(' Cr/NC',1)[0]
 else: continue
 title=' '.join(title.replace('\u00ad','').split()).rstrip('.')
 if not title:continue
 rows.setdefault(prefix+' '+code,title)
if len(rows)<1650:raise ValueError(len(rows))
print('/* Generated from the City of San Diego paving inventory and SDSU 2010–11 catalog. */')
for k,v in [('STREET_SOURCE',src),('HISTORIC_CATALOG_SOURCE',archive),('CITY_ROADS',out),('HISTORIC_COURSES',sorted(rows.items()))]:
 print('const SAN_SPRINT_'+k+'='+json.dumps(v,ensure_ascii=False,separators=(',',':'))+';')
print('Course count:',len(rows),file=sys.stderr)
print('Street counts:',{k:len(v) for k,v in out.items()},file=sys.stderr)
