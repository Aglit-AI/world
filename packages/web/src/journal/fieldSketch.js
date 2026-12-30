// Small illustrations for records without a live model. Labels only select
// from these drawings. Neither saved names nor ids enter the SVG markup.
import { menuIcon } from '../ui/worldMenu.js';

const ink='#303d54', ivory='#fff3d8', gold='#f7be53', leaf='#7fba69';
const cls='world-icon field-sketch';
const svg=body=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" class="'+cls+'" viewBox="0 0 48 48" stroke="'+ink+'" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round" fill="none">'+body+'</svg>';
const path=(d,fill='none',stroke=ink)=>'<path d="'+d+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const dot=(x,y,r,fill,stroke='none')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="'+stroke+'"/>';
const eye=(x,y)=>dot(x,y,2.4,ink,ivory)+dot(x-.6,y-.7,.8,'#fff');
const flowers=new Map([['wild daisy','wild_daisy'],['dandelion','dandelion'],['purple iris','purple_iris'],['fen lotus','fen_lotus']]);
const leaves=path('M23 43Q21 29 26 18M23 37Q10 38 6 26Q19 24 23 37M23 31Q25 18 41 19Q35 31 23 31',leaf);
const trunk=path('M21 44 23 30l-9-10 10 6 9-9-6 14 2 13Z','#ae754d');
function plant(s) {
  if (/fir|conifer|pine|redwood|cedar|spruce|cypress/.test(s)) return trunk+
    path('M24 2 13 17h5L9 29h6L5 39q17-3 38 0L33 29h6L30 17h5Z','#458a73')+
    path('M15 29q6 0 11-7m4-5-6-8m2 26 4-5','#fff0b0','#9dd48b');
  if (/palm|banana/.test(s)) return path('M14 44q12-13 9-29l4-1q4 18-6 30Z','#c79257')+
    path('M25 16Q8 12 3 25Q3 8 20 11Q8 6 6 8Q16-2 25 9Q37 1 43 9Q33 7 30 12Q45 10 46 24Q37 16 29 18Q40 22 34 33L25 19Q18 21 12 32Q10 21 25 16Z','#5cb472');
  if (/fern|mint|bamboo|eucalyptus/.test(s)) {
    const color=s.includes('mint')?'#79d8ce':leaf;
    return path('M16 44Q24 35 24 8')+path('M24 36Q10 38 5 26Q19 24 24 36M24 26Q11 23 10 13Q23 13 24 26M24 16Q20 7 29 2Q35 12 24 16M23 32Q25 19 42 19Q38 31 23 32M25 21Q26 10 40 10Q36 20 25 21',color);
  }
  if (/wheat|grass|reed|sedge/.test(s)) return path('M12 45Q21 31 31 9M19 34Q6 31 7 18Q17 19 19 34M22 26Q26 17 41 21Q34 31 22 26M24 22Q14 20 16 9Q25 12 24 22M28 15Q25 5 36 3Q39 14 28 15',gold);
  if (/glowcap|mushroom/.test(s)) return path('M21 19Q21 35 16 41Q25 46 33 41Q26 32 28 19',ivory)+
    path('M4 24C6-1 42-2 44 24Q23 31 4 24Z','#55c0b9')+dot(16,17,4,ivory)+dot(29,12,3,ivory)+dot(35,21,2,ivory);
  if (/emberroot|pepper|pear|berry/.test(s)) {
    const sprig=path('M23 19Q17 4 6 7Q9 20 23 19Q27 6 40 7Q38 18 23 19Z',leaf);
    if(s.includes('berry'))return sprig+dot(15,26,8,'#ffab4d',ink)+dot(32,26,9,'#e66539',ink)+dot(23,35,8,'#df4954',ink)+dot(21,32,2,ivory);
    if(s.includes('pear'))return sprig+path('M20 16Q25 13 29 18C29 24 38 28 37 35C36 47 10 47 11 34C11 27 19 25 20 16Z','#d7edaf')+dot(18,31,3,ivory);
    return sprig+path('M15 23C16 11 35 15 34 24Q33 39 12 44Q22 33 15 23Z','#e76736')+path('M21 22Q25 26 22 31','none',ivory);
  }
  if (/shrub|hedge|bush/.test(s)) return path('M7 39Q-3 27 11 23Q13 9 24 17Q39 7 39 25Q49 29 41 39Z',leaf)+
    (s.includes('flower')?dot(16,26,3,'#ffe2dd')+dot(27,32,3,'#f88e9e')+dot(33,21,3,ivory):path('M14 28l8 7m2-10 4 4 6-5'));
  if (/cactus|desert|agave|aloe/.test(s)) return path('M18 43V33Q4 33 4 20V15Q7 10 12 15V19Q12 24 18 24V10C18 1 30 1 30 10V28Q37 28 37 19C37 13 45 13 45 19Q45 36 30 36V43Z','#65b488')+dot(25,7,4,'#ed87a0',ink);
  if (/flower|bloom|poppy|rose/.test(s)) return leaves+path('M23 23Q7 22 8 9Q16 5 23 12Q24 3 33 5Q39 7 36 15Q34 24 23 23Z','#e9876a')+dot(24,16,4,gold);
  const flowering=/cherry|plum|magnolia|blossom|jacaranda/.test(s);
  return trunk+path('M10 32C0 27 3 17 12 15C14 1 31 0 35 13C46 14 48 31 37 32L26 29 20 34Z',flowering?'#ed98b1':'#50956c')+
    path('M8 22Q10 16 17 16Q18 5 29 9Q26 19 18 20Q14 26 8 22Z',flowering?'#ffe4d9':'#a1d473','none')+
    path('M24 37V22m1 7 8-7m-9 10-8-6');
}

// Names and coat colours match the campus walkers and the wandering pets.
const cats=new Map(Object.entries({ellie:'#302d40',koda:'#9096a4',luna:'#f2dfc7',oliver:'#de8247',pancake:'#955436',coco:'#786054',momo:'#ed9862',milo:'#c4ada4',lucy:'#4c494c',toro:'#75656f'}));
const dogs=new Map(Object.entries({charlie:'#e2b174',max:'#4c3841',grace:'#b36b46',bella:'#f1dab3',milly:'#d39966',journey:'#edac4f',daisy:'#967456',twixie:'#fffaf2',buddy:'#d69044',george:'#bd8152',bailey:'#cb8560',kaya:'#bb6940'}));
function companion(key,cat) {
  const coat=cat?cats.get(key)||'#d79262':dogs.get(key)||'#d6a26c';
  const ears=key==='kaya'?
    path('M7 24 3 12Q5 3 18 10L12 18ZM41 24 45 12Q43 3 30 10L36 18Z','#6a382c'):
    cat||key==='milly'?
    path('M6 23 5 5Q12 4 20 14M28 14Q38 3 43 5L42 23',coat)+path('M9 17 9 10 15 15M33 15 39 10 39 17','#ef9f94','none'):
    path('M15 10Q2 6 2 28Q3 36 14 28M33 10Q46 6 46 28Q45 36 34 28','#875038');
  const muzzle=cat?
    path('M10 29 3 27m7 6-7 2m35-6 7-2m-7 6 7 2M19 33q3 2 5-2 2 4 5 2','none',key==='ellie'?ivory:ink):
    path('M21 35Q20 43 24 43Q28 43 27 35','#f18e96');
  return ears+path('M6 25C6 4 42 4 42 25C45 45 3 45 6 25Z',coat)+
    (key==='kaya'?path('M23 9L26 9 28 27H20Z',ivory,'none')+dot(32,21,6,'#6a382c'):'')+
    (cat&&key!=='ellie'?path('M18 12l3 5m4-6v6m6-4-2 4'):'')+
    (key==='ellie'?'':path('M11 32Q10 28 16 28Q20 28 24 22Q29 29 34 28Q43 35 27 38Q13 39 11 32Z',ivory,'none'))+
    eye(16,23)+eye(32,23)+muzzle+path('M20 29Q24 27 28 29L24 32Z',cat?'#ed9b91':ink)+
    (key==='pancake'?path('M24 32Q19 29 13 35Q20 37 24 33Q28 37 35 35Q29 29 24 32',ink):'');
}
const bee=path('M22 21C1 9 21-4 25 19C30-3 46 9 29 22Z','#d3eff9')+
  path('M2 28 8 25C10 12 41 16 42 28C42 43 11 44 8 32Z','#ffca4e')+
  path('M16 20Q10 29 16 37L20 39Q16 26 22 18ZM27 18Q21 31 28 39L33 37Q27 29 32 19Z',ink)+
  path('M35 21Q33 15 38 12M39 22Q40 16 44 17')+eye(37,28);
const falcon=path('M4 11Q17 11 26 23Q32 7 45 4L35 22Q42 17 45 24L40 26 30 29 13 43 7 38 22 26Q10 24 4 11Z','#53647d')+
  path('M19 35 29 25 39 24 32 29Z',ivory,'none')+dot(39,22,1.4,gold)+path('M42 23 47 24 44 28Z',gold);
function bird(color) {
  return path('M5 37 15 26Q20 18 23 12C27 4 41 6 40 18Q41 38 21 37Z',color)+
    path('M20 34Q33 32 32 21Q17 20 12 33Z','#557492')+path('M40 15 46 18 40 21Z',gold)+
    eye(34,14)+path('M24 38l-1 5h4m3-7 1 5h4');
}
const squirrel=path('M18 32C-1 34-5 6 11 5C24 4 23 20 14 16Q10 12 10 19C10 27 26 20 27 31Z','#cf753c')+
  path('M18 42Q12 31 26 20L26 8 31 13Q43 12 43 23Q42 27 34 27L37 40Z','#de9852')+
  path('M24 39Q24 28 32 24L33 39Z',ivory,'none')+eye(36,19)+dot(43,23,1.5,ink);
function fish(s) {
  if(s.includes('crayfish'))return path('M19 22Q-2 17 6 5L11 12 16 5 16 17 22 18 28 18 32 14 32 5 38 12 43 5Q49 17 30 22Q32 31 27 36L33 43H15L21 36Q15 31 19 22Z','#e66949')+eye(21,19)+eye(27,19)+path('M20 27h8m-7 5h6M15 23 8 29m25-6 7 6');
  if(/eel|starspine|loach/.test(s))return path('M4 13C3 5 27 6 29 17C32 32 40 32 45 22C43 46 23 41 21 23Q19 16 8 18Z','#577e99')+eye(10,12)+dot(21,15,2,gold)+dot(27,28,2,gold);
  const scales=/koi|cinder|ember/.test(s)?'#ee8253':/frost|mirror|shiver|hush/.test(s)?'#93cce2':/reed|mudsnoot|bogbell/.test(s)?'#72a573':'#55aeb5';
  return path('M16 16Q25 3 30 9L29 16M19 32Q27 44 30 31M35 24Q39 15 46 14L44 24 46 34Q39 33 35 24Z',gold)+
    path('M2 24Q13 3 37 23Q19 44 2 24Z',scales)+path('M18 16Q23 22 17 30M24 20l5 5-6 2')+eye(11,22)+
    (/lantern|moon/.test(s)?dot(23,28,3,'#ffdc65',ivory):'');
}

export function fieldSketch({id='',name='',kind='',tab=''}={}) {
  if(id==='galactic_bear')return svg(
    path('M11 29 4 25 7 35 5 43 19 37','#ef7650')+
    path('M8 30Q21 20 42 29Q35 41 12 39Z',ivory)+path('M35 27 45 29 36 35Z','#e77645')+
    dot(23,33,3,'#4dbebd',ink)+dot(23,16,14,'#b4ebe9',ink)+
    dot(15,10,4,'#a85d3a',ink)+dot(31,10,4,'#a85d3a',ink)+dot(23,17,10,'#bd7443',ink)+
    eye(19,16)+eye(27,16)+dot(23,21,4,ivory)+dot(23,20,1.8,ink));
  const clean=v=>String(v).toLowerCase().replace(/[_-]+/g,' ').trim();
  const key=clean(id), title=clean(name), s=key+' '+title;
  const pet=key.startsWith('campus ')?key.slice(7):key==='stray 0'?'kaya':key==='stray 1'?'toro':key==='stray 2'?'ellie':key==='stray 3'?'momo':(title||key).replace(/^graceful /,'');
  if(kind==='plant'||tab==='plants'||flowers.has(title)||flowers.has(key)){
    const flower=flowers.get(title)||flowers.get(key);
    return flower?menuIcon(flower,cls):svg(plant(s));
  }
  if(kind==='fish'||key.startsWith('fish '))return svg(fish(s));
  if(cats.has(pet)||/\bcat\b/.test(s)&&!s.includes('horse'))return svg(companion(pet,true));
  if(id==='dog'||kind==='dog'||id==='stray_0'||key.startsWith('campus ')&&dogs.has(pet))return svg(companion(pet,false));
  if(/\bbee\b|honeybee|bumblebee/.test(s))return svg(bee);
  if(/peregrine|falcon|hawk|eagle/.test(s))return svg(falcon);
  if(pet==='blueberry'||pet==='lychee'||kind==='bird')return svg(bird(pet==='lychee'?'#fffaf3':'#438dea'));
  if(/squirrel|chipmunk/.test(s))return svg(squirrel);
  if(kind==='butterfly'||/butterfly|moth/.test(s))return svg(path('M24 24C-1-10-4 26 12 26C0 40 20 48 24 30C29 48 48 40 36 26C53 26 48-10 24 24Z','#f29e44')+path('M18 12Q24 20 24 34M30 12Q24 20 24 34')+dot(11,17,3,ivory)+dot(37,17,3,ivory));
  if(/rabbit|hare|jackadune|bunny|bunhen/.test(s))return svg(
    path('M15 21C2-3 20-6 22 19H26C29-5 47-4 34 22C47 43 1 49 15 21Z','#edce99')+
    path('M17 16 14 8m16 8 4-8','none','#eb9081')+eye(18,27)+eye(31,27)+path('M22 31h5l-2 3Z','#e48670'));
  if(/frog|toad|wickfrog/.test(s))return svg(
    path('M11 32C-2 23 4 5 19 11Q24 14 29 11C44 5 50 23 37 32Q24 43 11 32Z','#89c16d')+
    eye(13,18)+eye(35,18)+path('M11 25Q24 34 37 25Q24 44 11 25Z',ivory));
  if(/horse|buck|deer|elk|buffalo|cluckhorn/.test(s))return svg(
    path('M13 15Q14 4 7 4L7 15 14 19M35 15Q34 4 41 4L41 15 34 19','#ab6c48')+
    path('M14 16C14 6 34 6 34 16L36 32Q32 47 24 44Q14 47 12 32Z','#d2935d')+
    path('M14 34Q24 26 34 34Q37 45 24 44Q11 45 14 34Z',ivory)+dot(19,36,1.5,ink)+dot(29,36,1.5,ink)+
    eye(17,22)+eye(31,22)+path('M12 15Q18 0 35 10L30 17 27 13 21 18 20 13Z','#805037'));
  if(/turtle|tortoise|kilnscale|domewaddle/.test(s))return svg(
    path('M12 28 8 39 17 37 21 31 26 39 34 37 31 29Q46 31 45 22Q41 14 30 24',leaf)+
    eye(40,23)+path('M3 29C4 4 30 2 35 30Q19 34 3 29Z','#597b58')+
    path('M10 19 17 14 25 18 22 25 14 26Z',leaf));
  if(/seal|otter|hushfin/.test(s))return svg(
    path('M22 35Q12 31 5 40Q5 33 11 31Q3 30 2 22L12 26Q22 28 23 16C24 1 46 7 44 18Q43 27 32 33Q39 42 22 35Z','#8ca4b9')+
    eye(30,15)+eye(39,15)+path('M31 21Q34 25 38 21')+dot(34,19,1.8,ink));
  if(/slime/.test(s))return svg(path('M3 32C4 15 18 10 21 4Q28 9 40 19C57 43 5 48 3 32Z','#68c9c4')+eye(16,27)+eye(31,27)+path('M21 30q3 3 6 0'));
  if(/chicken|hen|bird|duck|owl/.test(s))return svg(bird(gold));
  if(/plant|fern|wheat|pine|tree|oak|palm|shrub|flower|berry|mint|glowcap/.test(s))return svg(plant(s));
  return menuIcon('Journal',cls);
}
