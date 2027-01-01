// Restrict each model to an explicit taxon and silhouette. Common names
// and translations are for the label only. An unknown observation is skipped.
import {dimensions} from '../journal/animalScale.js';
const species=new Map();
export const nativeSpecies=new Map();
function register(group,names,kind,size,paint){
  for(const taxon of names.split('|')){
    // Stable across changes to the observation order or the player's language.
    const id='native_'+taxon.toLowerCase().replaceAll(' ','_');
    const measure=dimensions(taxon);
    const def={id,taxon,group,kind,size:measure?measure[1]/measure[2]:size,paint};
    species.set(taxon,def);nativeSpecies.set(id,def);
  }
}
// Head, back, breast, primaries, bill, face, wing bar.
const bird=(names,size,...paint)=>register('Aves',names,'bird',size,paint);
bird('Corvus brachyrhynchos|Corvus corone|Corvus macrorhynchos|Corvus caurinus|Corvus orru',1.8,'#1d2031','#25283a','#252835','#393952','#171722');
bird('Spinus psaltria',.55,'#242d37','#787f48','#ffdc46','#222839','#947858');
bird('Turdus migratorius',1.22,'#413f44','#776f68','#d36939','#645858','#ffbc55','#ece6d5');
// Machu Picchu regional records (cell 27467). Local observations and
// encounter habitat still decide which of these birds can actually appear.
bird('Turdus chiguanco',1.19,'#474545','#504c49','#625c56','#423e3f','#f0ac40');
bird('Turdus fuscater',1.34,'#292830','#383943','#484952','#302e37','#ff942a');
bird('Turdus serranus',1.12,'#202332','#2d3042','#333745','#212434','#ffa930');
bird('Thraupis episcopus',.76,'#9fbcc9','#6c9aac','#a6c9d4','#416f96','#393c44','#91b6ca','#96ddf1');
bird('Thraupis palmarum',.78,'#999d74','#76846a','#a5aa85','#495052','#373739','#969b79','#abb089');
bird('Turdus merula',1.15,'#2c2932','#343039','#332f32','#423944','#ffa939');
bird('Erithacus rubecula',.86,'#a27852','#837454','#f48849','#695945','#322934','#ec813d');
bird('Junco hyemalis',.93,'#3d4354','#6b605c','#f7eee2','#595969','#e6b091');
bird('Passer domesticus',.95,'#926047','#b98453','#c4b7a2','#735546','#372d2d','#d9cdbb','#e6ddd0');
bird('Passer montanus',.88,'#a56644','#a98257','#dbd3bd','#674934','#42342c','#fff8e0','#e6d6b0');
bird('Melospiza melodia|Zonotrichia capensis',.94,'#866550','#ad875e','#d6c6ad','#694b3e','#473735','#d9ccb3','#bc976e');
bird('Poecile atricapillus|Poecile rufescens',.81,'#272738','#746967','#e3c8a7','#595762','#312637','#fff6e0');
bird('Parus major',.88,'#152439','#789349','#f1ce45','#42536b','#282334','#fff5db','#f9edc2');
bird('Sialia mexicana|Sialia sialis',.97,'#3779c2','#437db3','#c47047','#354d82','#26233b');
bird('Aphelocoma californica|Aphelocoma woodhouseii',1.35,'#37649d','#837d79','#e5dfcd','#3167a5','#232038','#dadbd0');
bird('Sturnus vulgaris',1.06,'#384459','#494056','#264b46','#333443','#edbe51','#4b4056','#cbbb99');
bird('Zenaida macroura',1.26,'#9e8f8a','#a59078','#ceac9c','#806c64','#332734');
bird('Columba livia',1.48,'#576473','#8393a6','#625978','#465467','#322e3c','#4e887e','#29293b');
bird('Columba palumbus',1.72,'#596980','#728493','#a48996','#49576b','#dca167','#f7f8ee','#eeeaff');
bird('Zosterops japonicus',.74,'#a3b637','#8fa748','#f4de6c','#789248','#393031','#fcf9dc');
bird('Acridotheres tristis',1.14,'#2f2d35','#89664b','#9e7959','#352f34','#ffbc42','#efb245','#f9f6f5');

register('Mammalia','Sciurus niger','squirrel',.72);
register('Mammalia','Sciurus carolinensis|Sciurus griseus','squirrel',.66,{
  '#b66031':'#777172','#e49c50':'#aba093','#ffe1a7':'#fcf7ed','#6e3925':'#4c4444',
  '#945537':'#827773','#724130':'#605959','#bd7950':'#98928b','#edb77b':'#e9e4da',
  '#84533c':'#686362','#844326':'#867967'
});
register('Mammalia','Sylvilagus floridanus|Sylvilagus bachmani|Sylvilagus nuttallii|Oryctolagus cuniculus','rabbit',1.15,['#a17d5f','#d2b390']);
register('Mammalia','Sylvilagus audubonii','rabbit',1.1,['#c4a489','#e8cbad']);
register('Insecta','Danaus plexippus','butterfly',1.42,['#ef842b','#21192a','veins']);
register('Insecta','Vanessa cardui','butterfly',1.22,['#ec955b','#392233','spots']);
register('Insecta','Vanessa atalanta','butterfly',1.25,['#312839','#1e1622','red']);
register('Insecta','Pieris rapae|Pieris brassicae','butterfly',1.04,['#fffbdc','#535044','white']);
register('Insecta','Colias eurytheme|Phoebis sennae|Gonepteryx rhamni','butterfly',1.1,['#ffdf55','#96763c','yellow']);

export function wildlifeSpecies(group,taxon){
  const def=species.get(taxon.name);
  if(def?.group===group&&!taxon.introduced&&!taxon.extinct&&taxon.native!==false)return def;
}
