import {galleryFit,hall} from './galleryPlans.js';
import {atrium,fossilStations} from '../worlds/earth/regions/us/berkeley/campusVisitFit.js';
import {t} from '../i18n.js';
import {emit} from '../core.js';
import {galleries,locationKey} from './atlas.js';

// Only loaded when visiting the room or opening the Fossils tab.
// Save one institution-qualified specimen ID, never a skeleton or a photograph.
export function deepTimeSpecimens(){
  // The display ID refers to the composite, not an individual accession.
  // https://www.si.edu/object/siris_sic_10581
  // https://www.nps.gov/articles/000/mammut_americanum.htm
  const z=-galleryFit['deep-time'].r-hall.ice.d/2;
  return [
    {id:'nmnh-mastodon',taxon:'Mammut americanum',name:t('museum.mastodon','American mastodon'),
      period:t('museum.pleistocene','Pleistocene'),material:t('museum.mastodon.mount','Composite skeleton'),
      fact:t('museum.mastodon.story','Follow the sweep of the tusks back to the jaw. High points on a mastodon’s molars helped it chew leaves and twigs. Over a century ago, the Smithsonian already had an American mastodon on view in a room it called the Hall of Extinct Monsters.'),
      station:[0,z,4.35],arrival:[0,z+2.62,Math.PI],
      shot:{eye:[.2,2.08,z+4.12],target:[.24,1.91,z],width:7.48,height:4.02}},
    {id:'usnm555000',accession:'USNM PAL 555000',taxon:'Tyrannosaurus rex',
      period:t('museum.cretaceous','Late Cretaceous'),material:t('museum.fossilsCasts','Fossils and casts'),name:t('museum.rex','The Nation’s T. rex'),
      fact:t('museum.rex.story','Follow the long tail to the hips and then down to the foot braced against a rib cage. This mount combines fossils and casts to show how a tyrannosaur might have held a meal still. Kathy Wankel found the first piece of this skeleton in Montana in 1988. An arm bone helped settle just how short those powerful forelimbs were.'),
      station:[1.93,3.48,3.8],arrival:[.15,5.08,Math.PI+.045],
      shot:{eye:[-.4,3.48,8.41],target:[0,2.09,0],width:13.45,height:5.1}},
    {id:'usnm500000',accession:'USNM PAL 500000',taxon:'Triceratops horridus',
      period:t('museum.cretaceous','Late Cretaceous'),material:t('museum.cast','Composite cast'),name:'Hatcher',
      fact:t('museum.hatcher.story','Look along Hatcher’s face for the short horn over the nose and the two longer horns above the eyes. One has snapped against the ground. The Smithsonian first displayed Hatcher in 1905, assembled from several Triceratops skeletons. Casts let the preparators fit those bones together at one scale. The cracked ribs suggest a meal, but how Hatcher died remains a mystery.'),
      station:[3.57,3.48,3.8],arrival:[4.55,4.38,Math.PI+.045],
      shot:{eye:[7.7,2.4,3.3],target:[4.75,1.98,-.18],width:4.6,height:3.5}}
  ];
}

// These are display IDs. MOR 555 identifies the specimen from which
// the cast was made, not a Berkeley accession number.
export function berkeleySpecimens(){
  const x=atrium.opening+19,y=atrium.storey;
  return [
    // Reuse the library map ID for the pair. Only the adult is an original.
    // https://guides.lib.berkeley.edu/Bioscience-Tour
    // https://newsarchive.berkeley.edu/news/media/releases/2006/03/06_triceratops.shtml
    {id:'bio-skull',taxon:'Triceratops',name:t('museum.koshlandSkulls','Triceratops · Adult and baby'),
      period:t('museum.cretaceous','Late Cretaceous'),material:t('museum.koshlandMaterial','Adult fossil skull and cast of a baby skull'),
      fact:t('museum.koshlandStory','Look for two little horns above the baby’s eyes. Even the scalloped edge of the frill is already distinct on a skull just a foot long. At Berkeley, Mark Goodwin pieced the tiny skull together from fragments. Here at the Koshland Library entrance, you could line up six copies of the cast along the adult fossil.'),
      floorId:'2',floorY:y,station:[x,0,2.28],arrival:[x-1.83,0,Math.PI/2],
      shot:{eye:[x-2.6,y+1.59,.24],target:[x,y+1.54,.09],width:2.86,height:2.15}},
    {id:'ucmp-osborn',taxon:'Tyrannosaurus rex',name:t('museum.osborn','Osborn · T. rex'),
      period:t('museum.cretaceous','Late Cretaceous'),material:t('museum.osborn.material','Life-size cast of MOR 555'),
      fact:t('museum.osborn.story','Stand by the blue rope and follow the sweep of the tail. It balances a skull so far ahead of the hips that the little arms almost disappear beneath it. This cast shows the Wankel rex in mid-stride. In Washington, the Smithsonian mounted the same animal bending over a Triceratops.'),
      station:fossilStations.osborn,arrival:[-1.78,4.74,Math.PI-.115],
      shot:{eye:[.15,2.85,7.68],target:[-.29,2.41,-.07],width:14.02,height:5.77}},
    {id:'ucmp-wallace',taxon:'Pteranodon',name:t('museum.wallace','Wallace · Pteranodon'),
      period:t('museum.cretaceous','Late Cretaceous'),material:t('museum.suspended','Suspended skeletal mount'),
      fact:t('museum.wallace.story','Look up past the teeth of the tyrannosaur. The long, tapered beak above it has no teeth at all. Follow either wing out to the wrist and you can pick out three little claws. A fourth finger stretched almost to the wingtip, supporting a thin membrane in flight.'),
      station:fossilStations.wallace,arrival:[2.62,4.49,Math.PI+.65],
      shot:{eye:[-.41,3.63,2.1],target:[-1.11,7.32,-.54],width:8.95,height:4.2}}
  ];
}

const session=new Set();
const keyFor=id=>locationKey()+'.specimen.'+id;
function recorded(key){
  if(session.has(key))return true;
  try{return localStorage.getItem(key)==='1'}catch{return false}
}

export function collectSpecimen(id,work,takePhoto){
  const key=keyFor(id);
  if(recorded(key))return;
  try{localStorage.setItem(key,'1')}catch{session.add(key)}
  takePhoto(image=>{
    if(key!==keyFor(id))return;
    // A quick dismissal can close the camera before its first frame. The
    // discovery still belongs to this visit. Use a shell in place of a photo.
    const badge=image || 'data:image/svg+xml,'+encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48"><circle fill="#31434a" cx="24" cy="24" r="24"/>'+
      '<path fill="#ecbd82" d="M37 36C21 49 1 30 11 15C21 0 46 13 37 30L40 35Z"/>'+
      '<path fill="none" stroke="#68432c" stroke-width="2" d="M37 30C27 44 9 30 16 19C22 10 36 19 29 26C25 30 19 25 23 22M14 12L18 17M24 8V15M34 12L30 17M39 22L31 23M10 28L15 26M16 36L20 32M27 39L27 35"/></svg>');
    emit('journal:recorded',{tab:'fossils',record:{id,name:work.name,kind:'fossil',image:badge}});
  });
}

export function recordedSpecimens(){
  return [...deepTimeSpecimens(),...berkeleySpecimens()].filter(work=>recorded(keyFor(work.id))).map(work=>{
    const site=galleries.find(s=>s.objects.some(item=>item.id===work.id));
    const destination=site?{gallery:site.gallery,exhibit:work.id}:null;
    return {id:work.id,kind:'fossil',name:work.name,taxon:work.taxon,accession:work.accession,
      note:work.fact,material:work.material,period:work.period,destination};
  });
}
