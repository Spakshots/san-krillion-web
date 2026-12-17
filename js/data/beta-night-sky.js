/* Mount Laguna Observatory-inspired practice. Scoring is provisional recall, not a rarity claim. */
const BETA_NIGHT_SKY=(()=>{
 const src="https://minorplanetcenter.net/iau/lists/MPNames.html",constellationSource="https://www.iau.org/IAU/Astronomy-FAQs/Constellations.aspx";
 const familiar=new Set(['Ceres','Pluto','Eris','Vesta','Pallas','Juno','Apophis','Makemake','Haumea','Bennu','Hygiea','Ryugu','Arrokoth','Sedna','Quaoar','Gonggong','Orcus','Salacia','Varuna','Eros','Psyche','Ida','Gaspra','Itokawa','Didymos','Dimorphos','Dinkinesh','Donaldjohanson','Patroclus','Eurybates','Polymele','Leucus','Orus']);
 const ordinary=new Set('Orion,Crux,Ursa Major,Ursa Minor,Andromeda,Cassiopeia,Pegasus,Draco,Aquarius,Aries,Cancer,Capricornus,Gemini,Leo,Libra,Pisces,Sagittarius,Scorpius,Taurus,Virgo'.split(','));
 function item(names,points){return {names,points,rarity:SAN_SPRINT.tier(points).name}}
 const planet={
 id:'beta-night-minor-planet',
 q:'Name a minor planet on the International Astronomical Union’s named-object list.',
 tag:'Night Sky',note:'Dwarf planets on the list count. Give the name, not just its number.','sprint':true,src,
 extraSources:['https://www.wgsbn-iau.org/files/json/index.html','https://astronomy.sdsu.edu/mount-laguna-observatory-facilities/'],
 a:[NAMES_MPC_1,NAMES_MPC_2,NAMES_MPC_3,NAMES_MPC_4,NAMES_MPC_5,NAMES_MPC_6].flat().map(([n,name,alt])=>item(alt?[name,alt]:[name],n===117703?100:familiar.has(name)?10:n<=100?30:n<=1000?60:85))
 };
 const sky={
 id:'beta-night-constellation',q:'Name one of the 88 official IAU constellations.',
 tag:'Night Sky',note:'Asterisms such as the Big Dipper do not count as constellations by themselves.',
 sprint:true,src:constellationSource,extraSources:[],
 a:["Andromeda","Antlia","Apus","Aquarius","Aquila","Ara","Aries","Auriga","Boötes","Caelum","Camelopardalis","Cancer","Canes Venatici","Canis Major","Canis Minor","Capricornus","Carina","Cassiopeia","Centaurus","Cepheus","Cetus","Chamaeleon","Circinus","Columba","Coma Berenices","Corona Australis","Corona Borealis","Corvus","Crater","Crux","Cygnus","Delphinus","Dorado","Draco","Equuleus","Eridanus","Fornax","Gemini","Grus","Hercules","Horologium","Hydra","Hydrus","Indus","Lacerta","Leo","Leo Minor","Lepus","Libra","Lupus","Lynx","Lyra","Mensa","Microscopium","Monoceros","Musca","Norma","Octans","Ophiuchus","Orion","Pavo","Pegasus","Perseus","Phoenix","Pictor","Pisces","Piscis Austrinus","Puppis","Pyxis","Reticulum","Sagitta","Sagittarius","Scorpius","Sculptor","Scutum","Serpens","Sextans","Taurus","Telescopium","Triangulum","Triangulum Australe","Tucana","Ursa Major","Ursa Minor","Vela","Virgo","Volans","Vulpecula"].map(name=>item([name,...(name==='Scorpius'?['Scorpio']:[])],name==='Reticulum'?100:ordinary.has(name)?10:name.length>=12?60:30))
 };
 return {bank:[planet,sky],ids:["beta-night-minor-planet","beta-night-constellation","beta-faculty-6","topic-dec15-design-title","sprint-campusfood","sprint-college-streets","sprint-club-dance"]};
})();
