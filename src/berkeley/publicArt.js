import {outdoorArt} from './outdoorArt.js';
import {collectArt} from '../artCollection.js';
import {G} from '../core.js';
import {DIALOGUES} from '../data.js';

// One record per work or series. Positions come from the mounted art,
// not a second list of map pins. Search tags stay out of display titles.
// Lazy campus landmark groups supply their own display and inspection points.
const campusArt=new Map();
let campusRevision=0;
export function registerCampusArt(group,id,points){
  campusArt.set(id,points.map(([x,z,radius])=>({id,x,z,radius,group})));
  campusRevision++;
  group.addEventListener('removed',()=>{
    if(campusArt.get(id)?.[0]?.group===group){campusArt.delete(id);campusRevision++}
  });
}
export const artworks={
  ...outdoorArt,
  'berkeley-sather-reliefs':{
    name:'Sather Gate reliefs',artist:'Melvin Earl Cummings',material:'Marble',
    place:'UC Berkeley',type:'relief',tags:['sculpture','statue','carving','Sproul','panels','architecture'],
    fact:'Each of the eight panels represents a field of study. The four facing Sproul Plaza represent agriculture, architecture, art and electricity.',
    source:'https://www.si.edu/object/sather-gate-sculpture%3Asiris_ari_336805'
  },
  'berkeley-ludwig':{
    name:"Ludwig's Fountain",place:'Upper Sproul Plaza, UC Berkeley',type:'fountain',
    tags:['Ludwig','water','campus canine','dog','plaque'],
    fact:'A German shorthaired pointer used to visit the fountain every day. The university named it for him. Look for his plaque in the paving.',
    source:'https://www.berkeley.edu/about/history-discoveries/'
  },
  'sf-pierpoint-ichiren':{
    name:'Ichiren-Bozu',artist:'Masako Miki',year:2020,material:'Painted bronze',
    place:'Pierpoint Lane, San Francisco',type:'sculpture',tags:['blue','statue','OpenAI','prayer beads','1455 Third','Mission Bay'],
    fact:'The stacked blue forms are part of a group of nine sculptures inspired by Japanese folklore.',
    source:'https://jessicasilvermangallery.com/wp-content/uploads/2024/07/2021-November_Miki_Art-Plugged.pdf#page=6'
  },
  'sf-pierpoint-orbital':{
    name:'Orbital',artist:'FUTUREFORMS',material:'Stainless steel',
    place:'Pierpoint Lane, San Francisco',type:'sculpture',tags:['public art','spiral','Mission Bay','pavilion'],
    fact:'Walk around the spiraling supports to see how the openings frame the garden at the east end of the lane.',
    source:'https://futureforms.squarespace.com/orbital'
  },
  'stanford-memorial-mosaic':{
    name:'Memorial Church mosaic',artist:'Salviati & Co.',place:'Main Quad, Stanford',type:'mosaic',
    tags:['church','facade','Venice','Paoletti'],
    fact:'Antonio Paoletti painted watercolors for the church mosaics. The artists could choose from more than 20,000 shades of small tiles.',
    source:'https://orsl.stanford.edu/memorial-church-history'
  },
  'berkeley-glade-seals':{
    name:'Memorial Glade seals',place:'UC Berkeley',type:'seal',tags:['campus','university','4.0','tradition','Doe Library'],
    fact:'The War Classes donated these seals. Many students walk around them because campus lore says stepping on one costs you a perfect GPA.',
    source:'https://inspire.berkeley.edu/p/promise-may-2018/150-years-light/'
  }
};

export function artGuide(origin,frame,roads,seals,ground){
  let seen=-1,points=[],version=-1,home,last=-Infinity,selected;
  const item={kind:'artwork',prompt:'View artwork',enabled:false,auto:false,radius:1,use(){
    if(!selected||selected.group&&!selected.group.parent?.visible||!item.enabled||G.mode!=='play'||G.dialogue.active)return false;
    const {id}=selected;
    const work=artworks[id];
    const credit=[work.artist,work.year,work.material,work.place].filter(Boolean).join(' · ');
    DIALOGUES.world_artwork={lines:[[work.name,credit+'\n'+work.fact]]};
    if(!G.sys.quests.startDialogue('world_artwork'))return false;
    collectArt(id);
    return true;
  }};
  function refresh(){
    if(version===roads.generation&&home===frame.home&&seen===campusRevision)return;
    seen=campusRevision;
    version=roads.generation;home=frame.home;
    points=roads.artPoints().filter(q=>artworks[q.id]);
    if(home)for(const group of campusArt.values())points.push(...group);
    if(home&&seals)for(const [x,z] of seals.centers)points.push({id:'berkeley-glade-seals',x,z,radius:1});
  }
  function hide(){
    item.enabled=false;selected=null;
    if(G.focus===item)G.focus=null;
  }
  function follow(x,z,inside){
    const p=G.player;
    if(inside||G.mode!=='play'||(!p.grounded&&!p.ride)||p.deck||p.seat||p.climb?.on||p.action){hide();return}
    const now=performance.now();
    if(now-last<150&&version===roads.generation&&home===frame.home)return;
    last=now;refresh();
    let best=null,dist=Infinity;
    for(const q of points){
      if(q.group&&(!q.group.parent?.visible||!q.group.visible))continue;
      // A large work can be inspected along its perimeter or from its
      // map overlook. Sample ground at the visitor, not under the monument.
      if(q.view){
        const [u,v]=q.view,dx=Math.abs(q.x-x),dz=Math.abs(q.z-z);
        const edge=(q.square?Math.max(dx,dz):Math.hypot(dx,dz))-q.radius;
        const d=Math.min(Math.hypot(u-x,v-z),Math.max(0,edge));
        if(d<dist&&d<5){best={...q,x,z,radius:1};dist=d}
        continue;
      }
      const d=Math.hypot(q.x-x,q.z-z);
      if(d<dist&&d<3+(q.radius||1)){best=q;dist=d}
    }
    if(!best){hide();return}
    const y=origin.y+ground(best.x,best.z);
    if(!Number.isFinite(y)){hide();return}
    selected=best;
    Object.assign(item,{id:'art_'+best.id,ref:best.id,label:artworks[best.id].name,
      x:origin.x+best.x,z:origin.z+best.z,y,radius:best.radius||1,enabled:true});
  }
  return {hide,follow,
    activate(){version=-1;last=-Infinity;if(!G.interactables.includes(item))G.interactables.push(item)},
    deactivate(){hide();points=[];const i=G.interactables.indexOf(item);if(i>=0)G.interactables.splice(i,1)},
    names(){
      refresh();
      return points.map(q=>{
        const a=artworks[q.id];
        return [a.name,...(q.view||[q.x,q.z]),false,'artwork',a.name,['art','artwork',a.type,a.place,a.artist,a.year,a.material,...a.tags].filter(Boolean).join(' ')];
      });
    }
  };
}
