// Representative art targets in centimetres. A wither, closed bill to tail,
// nose to rump, and fully opened wings are different measurements.
// See skills/world-menu-design/references/creatures.md.
export const dogs = new Map([
  ['stray_0',['aussie',52]],['campus_milly',['chihuahua',19]],
  ['campus_journey',['golden',58]],['campus_buddy',['golden',55]],
  ['campus_george',['bulldog',37]],
]);
const birds = new Map([
  ['Pica serica',48],
  ['Corvus brachyrhynchos',47],['Corvus corone',49],['Corvus macrorhynchos',55],
  ['Corvus caurinus',44],['Corvus orru',50],['Spinus psaltria',11],
  ['Turdus migratorius',25],['Turdus merula',25],['Erithacus rubecula',14],
  ['Junco hyemalis',15],['Passer domesticus',16],['Passer montanus',14],
  ['Melospiza melodia',16],['Zonotrichia capensis',15],['Poecile atricapillus',13],
  ['Poecile rufescens',12],['Parus major',14],['Sialia mexicana',17],['Sialia sialis',17],
  ['Aphelocoma californica',30],['Aphelocoma woodhouseii',28],['Sturnus vulgaris',21],
  ['Zenaida macroura',30],['Columba livia',33],['Columba palumbus',41],
  ['Zosterops japonicus',11],['Acridotheres tristis',24],
]);
const rabbits=new Map([
  ['Sylvilagus floridanus',41],['Sylvilagus bachmani',32],['Sylvilagus nuttallii',36],
  ['Sylvilagus audubonii',37],['Oryctolagus cuniculus',42],
]);
const wings=new Map([
  ['Danaus plexippus',10.5],['Vanessa cardui',6.1],['Vanessa atalanta',6],
  ['Pieris rapae',4.6],['Pieris brassicae',6.1],['Colias eurytheme',5.2],
  ['Phoebis sennae',6.8],['Gonepteryx rhamni',5.8],
]);
export function dimensions(taxon) {
  if(birds.has(taxon)){
    const rig=taxon.startsWith('Corvus ')?29:taxon==='Spinus psaltria'?35:
      taxon.startsWith('Aphelocoma ')?45.7:40;
    return ['length',birds.get(taxon),rig];
  }
  if(wings.has(taxon))return ['span',wings.get(taxon),15.8];
  if(rabbits.has(taxon))return ['length',rabbits.get(taxon),55.5];
}
