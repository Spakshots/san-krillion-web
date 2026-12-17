"""Refresh the near-campus restaurant roster without requesting permit-owner fields."""
from urllib.request import urlopen
from urllib.parse import urlencode
from collections import defaultdict
import sys, json, re
api='https://data.sandiegocounty.gov/resource/r2v4-ba3x.json'
params={'$select':'record_name,permit_status,active_permit,business_type,address,zip','$where':"zip like '92115%'",'$limit':5000}
data=json.load(open(sys.argv[1])) if len(sys.argv)>1 else json.load(urlopen(api+'?'+urlencode(params),timeout=20))
types={'Restaurant Food Facility','Minimal Food Preparation','Retail Market with Deli'}
deny=re.compile(r'\b(?:school|sorority|congregation|church|fraternity|catering|senior|apartments|wesly|kitchen rental|virtual kitchen|center|hillel|prep|ministries|housing|hotel|motel|medical|fuel|gas and|oil arco|inn|bait|vending|7[- ]eleven|smart and final|vons|edge of campus|senior living|salvation army|target store|best western|united women)\b',re.I)
explicit={'GAMMA PHI BETA','PI BETA PHI','ALPHA CHI OMEGA','KAPPA DELTA','WORLD FOODS SUPERMARKET INC','SUNCO FUEL','AXUM MARKET','SAMS CLUB','WALMART','FOOD 4 LESS','ROLANDO MARKET','MID EAST MARKET','RALPHS GROCERY CO','DUNKIN AND JIMMY JOHNS SANDWICHES'}
aliases={
 "Phil's BBQ":[], "Woodstock’s Pizza":['Woodstocks','Woodstock’s'],
 'Trujillo’s Taco Shop':['Trujillos','Trujillo’s','Tru’s'],
 'The Living Room Coffeehouse':['Living Room','Living Room Coffee'],
 'Ultreya Coffee and Tea':['Ultreya','Ultreya Coffee'],
 'Lightbulb Coffee':['Lightbulb'],
 'The Boba Spot':['Boba Spot'],
 'Tapioca Express':['TapEx'],
 'Scrimshaw Coffee':['Scrimshaw'],
 'The Daily Grind Cafe':['Daily Grind'],
 'San Diego Blenders':['SD Blenders','Blenders'],
 'Tajima Ramen':['Tajima'],
 'Burritos Santana':['Santana’s','Santanas','Burrito Santana'],
 'Panda Express':['Panda'],
 'L&L Hawaiian Barbecue':['L&L','L and L Hawaiian Barbecue'],
 'Dirty Birds Bar & Grill':['Dirty Birds'],
 'Bar Majorette':['Majorette'],
 'Tacos El Panson':['El Panson','Tacos El Panzón'],
 'The Purple Mint Vegetarian Bistro':['Purple Mint','Purple Mint Bistro'],
 'Nana Pancha Bakery Cafe':['Nana Pancha'],
 'Chipotle Mexican Grill':['Chipotle'],
 'Popeyes Chicken & Biscuits':['Popeyes'],
 'Jersey Mike’s Subs':['Jersey Mikes','Jersey Mike’s'],
 'Dunkin’':['Dunkin','Dunkin Donuts'],
 'Jimmy John’s':['Jimmy Johns'],
 "McDonald’s":['McDonalds'],
 'IHOP':['International House of Pancakes'],
 'El Pollo Loco':['Pollo Loco'],
 'Nha Trang Sandwich and Cafe':['Nha Trang'],
 'Happytime Tea':['Happy Time Tea'],
 'Clayton’s':[],
 'Fattoush Mediterranean Fine Cuisine':['Fattoush'],
 'Love Letters Pizza':['Love Letters'],
 'Kimchana':['Kinchana','Kimchana Burgers']
}
display={
 'L AND L HAWAIIAN BARBECUE':'L&L Hawaiian Barbecue','MCDONALDS':'McDonald’s','WOODSTOCKS PIZZA':'Woodstock’s Pizza',
 'TRUJILLOS TACO SHOP':'Trujillo’s Taco Shop','JERSEY MIKES SUBS':'Jersey Mike’s Subs','DOMINOS PIZZA':'Domino’s Pizza',
 'WINGS N THINGS':'Wings N’ Things','CHUYS TACO SHOP':'Chuy’s Taco Shop','BURRITO SANTANA':'Burritos Santana',
 'INTERNATIONAL HOUSE OF PANCAKES':'IHOP','FATTOUSH MEDITERRANEAN FINE CUSINE':'Fattoush Mediterranean Fine Cuisine',
 'LOVE LETTERS':'Love Letters Pizza','KINCHANA':'Kimchana','POPEYES CHICKEN & BISCUITS':'Popeyes Chicken & Biscuits',
 'DENNYS':'Denny’s','CARLS JR':'Carl’s Jr.','RUBIOS':'Rubio’s','BRUEGGERS BAGELS':'Bruegger’s Bagels'
}
groups=defaultdict(dict)
def pretty(t):return re.sub(r"'[A-Z]",lambda m:m[0].lower(),t.title())
def add(official,title,address):
 if not title or title in explicit:return
 a=[a for a in aliases.get(title,[]) if a!=title];a+=[official] if official!=title else []
 x=groups['dining'].setdefault(title,[set(),set()]);x[0].update(a);x[1].add(address)
 if re.search(r'\b(?:coffee(?:house)?|cafe|tea|boba|tapioca|smoothies|blenders|juice|dunkin)\b',title,re.I) and not re.search(r'hookah|billiards|bakery|sandwich|grill|vietna',title,re.I):
  groups['drinks'][title]=x
 if re.search(r'\b(?:tacos?|taqueria|burritos?|mexican|birrieria|carnitas|pollo loco|señor pancho|senor pancho)\b',title,re.I):
  groups['tacos'][title]=x
for row in data:
 typ=row.get('business_type')
 if row.get('active_permit') is not True or row.get('permit_status') not in {'Permit Renewed','Issued'} or typ not in types:continue
 raw=' '.join(row.get('record_name','').split()).upper().strip()
 address=' '.join(row.get('address','').split()).upper().strip()
 if not raw or not re.search(r'\b(?:EL CAJON BLVD|UNIVERSITY AVE|COLLEGE AVE|MONTEZUMA RD|LINDO PASEO|ALVARADO RD|COLLEGE GROVE|54TH ST|55TH ST|EUCLID AVE|ART ST|MONROE AVE)\b',address):continue
 if raw=='DUNKIN AND JIMMY JOHNS SANDWICHES':
  for name in ('Dunkin’','Jimmy John’s'):add(name,name,pretty(address))
  continue
 official=re.sub(r'\s*#?\d+[A-Z]*(?:-\d+[A-Z]*)?$','',raw).rstrip(' ,')
 official=re.sub(r',?\s+(?:INC\.?|LLC)$','',official)
 if not official or deny.search(official) or official in explicit:continue
 title=display.get(official,pretty(official))
 add(pretty(official),title,pretty(address))
out={k:[[title,sorted(x[0]),sorted(x[1])] for title,x in sorted(group.items())] for k,group in groups.items()}
print('/* County Food Facility Permits: active public shops in the nearby ZIP/streets, deduplicated by storefront brand. */')
print('const SAN_SPRINT_LOCAL='+json.dumps(out,separators=(',',':'),ensure_ascii=False)+';')
print({k:len(v) for k,v in out.items()},file=sys.stderr)
