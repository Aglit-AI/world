// USC Libraries self-guided tour pp. 2–5. Reference diagrams only.
// Pixel boxes follow the printed plan at 820 px page height (1320 for p4).
// Rotate the page half a turn to match the live pavilion's entrance at top.
import {t} from '../i18n.js';

export function dohenyDirectory(live){
  const source=live.source.split('#')[0];
  const plans=[];
  function page(id,label,y,n,rooms,marks){
    const first=n===4,scale=first?.128:.205;
    const X=x=>((first?334:207)-x)*scale,Z=z=>((first?1144:710)-z)*scale;
    const common={planOnly:true,estimated:true,trainingEligible:false};
    plans.push({...common,building:live.building,revision:live.revision,id,y,
      floorLabel:label+' · '+t('floor.planOnly','Plan only'),source:source+'#page='+n,
      doors:[],links:[],furniture:[],
      rooms:rooms.map(([l,a,r,b,name='',kind='room'])=>({...common,name,kind,
        x:X(r),z:Z(b),w:(r-l)*scale,d:(b-a)*scale})),
      features:marks.map(([kind,x,z,name=''],i)=>({...common,kind,name,
        id:'usc-doheny-'+id+'-'+kind+'-'+i,x:X(x),z:Z(z),to:[]}))});
  }
  const women=t('usc.women','Women'),men=t('usc.men','Men');
  page('B1','B1',-8,2,[
    [106,669,184,687,'','hall'],[184,646,246,709,'','hall'],[246,640,347,668,'','hall'],
    [282,668,347,707,t('usc.restricted','Holocaust and Genocide Collection · Restricted')]
  ],[['lift',110,673],['stairs',263,655],['restroom',263,630,men],['restroom',329,630,women]]);
  page('G','G',-4,3,[
    [81,419,128,451,''],[129,401,259,478,t('usc.nazarian','Younes and Soraya Nazarian Pavilion')],
    [81,533,134,617,t('usc.music','Music Library')],[260,496,305,617,t('usc.cinema','Cinematic Arts Library')],
    [135,618,306,644,t('usc.rotunda','Rotunda'),'hall'],[81,644,184,678,'','hall']
  ],[['entrance',142,397,t('usc.east','East Entrance')],['shop',113,436,'LiteraTea'],
    ['restroom',95,474,women],['restroom',122,464,men],['stairs',124,627],['stairs',218,557],
    ['stairs',241,656],['lift',107,670],['lift',164,655],['lift',217,518]]);
  page('1-guide','F1',0,4,[
    [290,1000,377,1120,t('usc.pavilion','Entrance Pavilion'),'hall'],
    [495,962,538,1077,t('usc.treasure','Treasure Room')],[460,1078,538,1230,t('usc.faculty','Faculty Hall')],
    [416,647,538,961,t('usc.times','Los Angeles Times Reference Room')],
    [215,949,296,1040,t('usc.honor','Hall of Honor · Top Drawer Society'),'hall'],
    [130,811,208,945,t('usc.asian','East Asian Library')],[377,1000,494,1043,'','hall']
  ],[['entrance',334,1144,t('usc.entry','Main Entrance')],['service',350,955,t('usc.circulation','Circulation')],
    ['stairs',199,1016],['stairs',351,899],['stairs',391,1054],['lift',174,1080],['lift',250,1052],['lift',351,835]]);
  page('2','F2',4,5,[
    [80,423,125,479,'USC Sidney Harman Academy for Polymathic Study'],
    [80,496,125,616,t('usc.friends','Friends of the USC Libraries Lecture Hall')],
    [80,679,129,761,t('usc.commons','Intellectual Commons')],
    [280,597,333,666,t('usc.feuchtwanger','Feuchtwanger Memorial Library')],
    [284,729,333,761,t('usc.rare','Horton Rare Book Reading Room')],[128,668,299,679,'','hall']
  ],[['restroom',151,631,women],['restroom',277,657,men],['stairs',119,630],['stairs',245,654],
    ['lift',112,670],['lift',169,653]]);
  // The estimated Times room extends slightly beyond the printed
  // footprint. Trim just the overlapping edge of the reference zone
  // so merging the two plans does not discard the entire Treasure Room.
  const times=live.rooms.find(r=>r.name===t('usc.times','Los Angeles Times Reference Room'));
  if(times){
    const treasure=plans.find(f=>f.id==='1-guide').rooms.find(r=>r.name===t('usc.treasure','Treasure Room'));
    if(treasure&&times.z>treasure.z)treasure.d=Math.min(treasure.d,times.z-treasure.z);
  }
  // Connect repeated shafts by their labelled position on the same
  // side of the pavilion. Do not attach the central stack stair/lift or
  // the offset basement stair to these public plan markers.
  const link=(key,kind,levels)=>{
    const stops=levels.map(([id,index])=>plans.find(f=>f.id===id).features.filter(p=>p.kind===kind)[index]);
    for(const [i,p] of stops.entries()){
      p.id='usc-doheny-'+key;
      p.to=levels.filter((_,j)=>i!==j).map(([id])=>id);
    }
  };
  link('outer-lift','lift',[['B1',0],['G',0],['1-guide',0],['2',0]]);
  link('pavilion-lift','lift',[['G',1],['1-guide',1],['2',1]]);
  for(const [key,index] of [['east-stair',0],['west-stair',1]])
    link(key,'stairs',[['G',index*2],['1-guide',index*2],['2',index]]);
  return plans;
}
