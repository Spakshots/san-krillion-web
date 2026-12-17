(()=>{
const hof='https://goaztecs.com/sports/hall-of-fame/roster';
const sig='https://www.sandiegosigmachi.org/about/honors-distinctions';
const kd='https://kappadelta.org/press-releases/kappa-delta-sorority-hosts-open-house-showcase-renovated-national-headquarters-and-museum/';
const gp='https://www.gammaphibeta.org/gpb/5f165ad7-3f06-4276-a8b0-7efa48343bab/Carnation-and-Honor-Roll';
const norm=Mesa.norm;
const athletes=new Map();
const hall=[
 'Tony Gwynn|Mr Padre|Gwynn Sr|Tony Gwynn Sr','Kawhi Leonard|Kawhi','Marshall Faulk',
 'Bud Black','Chris Gwynn','Marcelo Balboa','Michael Cage','Willie Buchanon','Isaac Curtis','Fred Dryer',
 'DJ Gay|D.J. Gay','Kabeer Gbaja-Biamila|KGB','La’Roi Glover','Mark Grace','Tally Hall','Brandon Heath',
 'Mary Hegarty|Mary Holland','Randy Holcomb','Travis Lee','Chris Marlowe','Miesha McKelvy-Jones|Miesha McKelvy',
 'Bobby Meacham','Mario Mendez','Kirk Morrison','Graig Nettles','Chana Perry','Judy Porter',
 'Willie Steele','Nicole Storto','Xavier Thames','JR Tolver|J.R. Tolver','Kyle Turley','Falisha Wright',
 'Shayla Balentine','Barbara Barrow','Tonette Dyer','Laura DeSnoo','Holly Hartzell','Kevin Crow','Oliver Maiberger'
];
function add(names,points){
 const key=norm(names[0]);if(!athletes.has(key))athletes.set(key,{names,points});
}
hall.forEach((entry,i)=>add(entry.split('|'),i<3?18:i<11?42:[55,67,77,86][i%4]));
for(const id of ['mbb2526','wbb2526','softball26','lax26']){
 const source=BANK.find(q=>q.id===id);
 for(const {names,points} of source.a)add(names.filter(n=>n.trim().includes(' ')),Math.min(91,points));
}
const lastCounts=new Map(),seen=new Set();
for(const {names} of athletes.values()){
 const last=norm(names[0].trim().split(/\s+/).at(-1));
 lastCounts.set(last,(lastCounts.get(last)||0)+1);
}
const rows=[...athletes.values()].map(({names,points})=>{
 const last=names[0].split(' ').at(-1);
 if(lastCounts.get(norm(names[0].trim().split(/\s+/).at(-1)))===1)names=[...names,last];
 return names.filter(n=>{const k=norm(n);if(seen.has(k))return false;seen.add(k);return true}).join('|')+':'+(names[0]==='Shayla Balentine'?100:points);
}).join(';');
BANK.push(p('aztec-athlete','Aztec athletes','Name an SDSU athlete, past or present.','Aztec Hall of Fame athletes and players from the 2025–26 basketball, 2026 softball or 2026 men’s club lacrosse rosters count.',hof,rows));
BANK.push(p('greek-alumni','Greek life alumni','Name a publicly recognized SDSU Greek life alum.','Think Shake Smart founders, the creator of Suzy’s Zoo, or a celebrity wedding planner.',sig,
 'Kevin Gelfand|Gelfand:20;Martin Reiman|Reiman:42;Suzy Spafford|Suzy Spafford Lidstrom|Spafford:42;Mindy Weiss|Mindy Hersh Weiss:60;Ben Clay|Clay:72;George Hauer|Hauer:75;Ralph Pesqueira|Pesqueira:79;Charles Abdelnour|Abdelnour:87;J Clifford Wallace|Clifford Wallace|Wallace:87;Lester Earnest|Les Earnest|Earnest:100'));
BANK.find(q=>q.id==='greek-alumni').extraSources=[kd,gp];
})();
PRACTICE_PACKS.push(
 ['allmajors','campusfood','aztec-athlete','trolley','courses','frats','halls'],
 ['campus','sororities','aztec-athlete','unionfood','allmajors','greek-alumni','campussports']
);
