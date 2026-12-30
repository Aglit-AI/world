// map-ref: campus-slot-56-south
// UC Berkeley McCone BEP, generated 2023-04-27. Pages 18,20,22,24,26,28.
// https://geography.berkeley.edu/sites/default/files/mccone_bep_2023.pdf
// Earth Sciences and Map Library, undated. https://www.lib.berkeley.edu/sites/default/files/eartfloorplan.pdf
// Reviewed 2026-12-28. Preserve the documented G,1–5 numbering.
// Partial floor coverage. F4 includes the east labs and shops.
// Left on the landscape sheet is south. Register the south exit at (109,520)
// in the 1000px rendering. 787px to the north wall, 75m on OSM/model rim.
// F5 uses the F1 frame after rescaling its longer 841px wall and shifting
// the south edge from px68. Door widths, flights and room heights are fits.
const source='https://geography.berkeley.edu/sites/default/files/mccone_bep_2023.pdf';
export const point=(px,py)=>[(520-py)*.095,(px-109)*.095];
export const ids=['G','1','2','3','4','5'],rise=3.32;

export function mcconePlans(){
 return ids.map((id,n)=>{
  const rooms=[],features=[],doors=[],furniture=[],stairs=[],lifts=[];
  const plan={id,building:'campus-slot-56-south',revision:8,floorLabel:n?'F'+n:'G',
   y:n*rise,source:source+'#page='+(18+n*2),estimated:true,excerpt:true,trainingEligible:false,
   rooms,features,doors,furniture,stairs,lifts};
  function rect(a,b,c,d,name='',key='',kind='hall'){
   const [x,z]=point(a,d);
   const r={id:key||id+'-passage-'+rooms.length,name,x,z,w:(d-c)*.095,d:(b-a)*.095,kind};
   rooms.push(r);return r;
  }
  function portal(px,py,along,width=1.4){
   const [x,z]=point(px,py);
   doors.push([x,z,along?width:0,along?0:width]);
  }
  function publicRoom(k,a,b,c,d,opening,type='Classroom',flip=false,side=false,width=1.4){
   const r=rect(a,b,c,d,type+' '+k,k,type.includes('restroom')?'restroom':'room');
   r.enclosed=true;
   const px=side?b:opening,py=side?opening:flip?d:c;
   const gap=portal(px,py,side,width);
   if(r.kind==='restroom')features.push({id:'wc-'+k,name:type,kind:'restroom',
    x:r.x+r.w/2,z:r.z+r.d/2,estimated:true});
   return gap;
  }
  // Both stair flights and the returning half landing use the open well.
  // An ID shared by adjacent floors lets the map follow the same stairs.
  function stair(k,px,py,dir,lo,hi){
   const [x,z]=point(px,py),w=1.55,run=3.52,depth=5.12;
   const a=x-w/2,b=x+w/2,m=z+run*dir;
   rooms.push({id:k,x:x-w,z:Math.min(z,z+depth*dir),w:2*w,d:depth,kind:'stairs',name:''});
   stairs.push({k,x,z,w,run,depth,dir,first:n===lo,last:n===hi});
   doors.push([x,z,w*2,0]);
   features.push({id:k,x,z:z-dir*.5,kind:'stairs',name:k,estimated:true,
    to:[n>lo&&ids[n-1],n<hi&&ids[n+1]].filter(Boolean),
    flights:n===hi?[]:[{to:ids[n+1],runs:[[a,z,a,m,w,rise/2,10],[b,m,b,z,w,rise/2,10]]}]});
  }
  function lift(k,px,py){
   const [x,z]=point(px,py);
   lifts.push({id:k,x,z});
   rooms.push({id:k,x:x-1.49,z,w:2.98,d:2.55,kind:'lift',name:''});
   features.push({id:k,name:k,kind:'lift',x,z,liftDir:-1,estimated:true,shaftClear:true,to:ids.filter(a=>a!==id)});
   doors.push([x,z,1.56,0]);
  }
  stair('Stair 1',245,558,1,0,5);
  if(n<2)stair('Stair 2',560,558,-1,0,1);
  if(n)stair('Stair 3',597,462,-1,1,5);
  lift('Lift 1',629,526);
  lift('Lift 2',629,559);
  lift('Lift 3',231,522);
  if(!n){
   features.push({id:'south',x:0,z:0,kind:'entrance',name:'South entrance',publicEntry:true});
   doors.push([0,0,2.4,0]);
   rect(109,182,497,544,'South lobby','lobby');
   rect(182,231,474,544);
   rect(231,307,474,504);
   rect(201,245,544,578);
   rect(109,182,429,497,'Seminar 55A','55A','room').enclosed=true;
   rect(182,371,429,474,'Reading room 55','55','room').enclosed=true;
   portal(182,481,true);portal(287,474,false);
   rect(307,371,474,479);
   rect(307,466,479,578,'Library desk','50','room');
   rect(109,201,544,578);
   rect(109,367,578,694,'Library stacks','53','room');
   rect(367,466,578,694,'Reference','52','room');
   rect(466,629,578,694,'Map collection','51','room');
   rect(629,704,612,694);
   rect(658,748,578,612);rect(704,748,612,672);
   rect(466,835,479,505);
   rect(560,629,505,578);
   rect(812,835,505,621);
   portal(182,520,true,2.4);portal(466,491,true,1.9);
  }else{
   // Two long galleries and their full cross passages. Split the eastern
   // gallery around the south stair and northern stair/elevator junction.
   // BEP p28. Register the seminar jambs on the ends of both
   // galleries. The central wall return is simplified to the jamb line.
   const southEnd=n===5?188:171;
   rect(southEnd,827,484,510);
   rect(southEnd,827,580,603);
   rect(southEnd,194,510,580);
   rect(194,231,510,540);
   rect(194,245,540,580);
   rect(597,629,440,484);
   rect(n===1?560:597,629,510,580);
   rect(802,827,510,580);
   if(n===1){
    // BEP p20 stars at (615,422) and (816,698). The interior star
    // at (252,561) identifies Stair 1 and is not a third facade exit.
    rect(597,629,422,440);
    rect(802,833,603,698);
    for(const [name,px,py,face] of [['West',615,422,1],['East',816,698,-1]]){
      const [x,z]=point(px,py);
      features.push({id:'evac-'+name,x,z,face,kind:'exit',name:name+' exit',
        emergencyOnly:true,outdoors:true,estimated:true});
    }
    // BEP p20. Geography's bookable room opens into the west gallery.
    // https://geography.berkeley.edu/resources/reserve-rooms
    publicRoom('183',212,273,429,484,259.5,'Meeting room',true);
    publicRoom('165',188,272,603,694,220);
    publicRoom('145',364,502,603,694,385);
    publicRoom('141',502,645,603,694,533);
   }
   if(n===2){
    publicRoom('265',202,315,603,694,225);
    publicRoom('241',568,629,603,694,583);
    rect(741,769,510,521);
    publicRoom('220',715,800,521,574,756,'Conference');
   }
   if(n===3){
    publicRoom('325',780,889,603,694,795);
    // BEP p24. Both 365 jambs are on the east gallery. Keep storage
    // 367 separate. The east wall coincides with the existing shell.
    publicRoom('365',216,376,603,694,230,'Teaching lab',false,false,1.06);
    portal(361.25,603,false,1.06);
    // BEP p24. Teaching lab 355 shares the north partition of 365.
    // The south jamb is recessed. The north jamb is flush with the hall.
    rect(376,394.25,603,609);
    const return355=rect(394.25,445,603,609,'','355-return','room');
    return355.enclosed=true;
    portal(437.25,603,false,1.09);
    publicRoom('355',376,445,609,694,383.875,'Teaching lab',false,false,1.02);
    // Full-width internal join as in 369. No separate door leaf.
    portal((394.25+445)/2,609,false,(445-394.25)*.095);
    // BEP p24. Approach from the east gallery through the recess shared
    // with the closed store 367. The classroom jamb faces the gallery.
    // Keep the south and east edges on the shell's actual pane stops.
    rect(171,195.75,603,620.75);
    const entry=rect(170,186.5,620.75,630,'Conference 369','369-entry','room');
    entry.enclosed=true;
    portal(178.5,620.75,false,1.10);
    // Flush internal opening to the teaching area, without a second leaf.
    rect(109,186.5,630,694,'Conference 369','369','room');
    portal(178.25,630,false,16.5*.095);
   }
   if(n===5){
    // Two side openings, never through the centre of the presentation room.
    publicRoom('575',117,southEnd,492,614,500,'Seminar',false,true);
    portal(southEnd,592,true);
   }
   const [m,a,b,end,gate,w,c,d,top,door]=[
    ['196',357,505,544,440,'146',357,505,544,375],
    ['290',341,377,544,348,'258',341,395,544,361],
    ['390',342,418,544,367,'366',342,418,544,355],
    ['490',344,389,545,353,'Women',315,344,510,324],
    ['592',340,397,545,356,'560',340,397,545,354]
   ][n-1];
   publicRoom(m,a,b,510,end,gate,"Men’s restroom");
   publicRoom(w,c,d,top,580,door,"Women’s restroom",n!==4);
   if(n===4){
    // BEP p26. The unnumbered bank opens west. The separate single
    // faces the recessed east passage. Do not infer access to 462.
    // https://facilities.berkeley.edu/home/inclusive-restrooms
    rect(344,389,571.5,580);
    plan.singleDoor=publicRoom('464',344,368.5,545,571.5,352.75,
      'Single-user restroom',true,false,1.04);

    // BEP p26, east gallery. Fit the jambs to the existing hall (603)
    // and the window contact line (694). Shared cuts open both faces.
    function bay(key,a,b,c,d,at,label='Lab',width=1.04){
      publicRoom(key,a,b,c,d,at,label,false,false,width);
    }
    // 455 gives access to both branches. Square off the small step
    // beside 453, retaining both openings onto the shared room 451A.
    bay('455',408.5,434,603,642,418.25,'Room');
    const branch=rect(382.5,408.5,603,642,'Lab 455A','455A','room');
    branch.enclosed=true;
    portal(408.5,628,true,1);
    bay('455B',382.5,434,642,694,421.75);
    bay('453',434,469.25,603,672,446.25);
    bay('451',469.25,502.75,603,672,489.25);
    bay('451A',434,502.75,672,694,453,'Room');
    portal(486.5,672,false,1);
    bay('449',502.75,536.75,603,694,520,'Room');
    bay('447',536.75,571.5,603,694,556.5,'Room');

    // 445A takes only the north part of the window wall. Follow the
    // 369 full-span join convention for the remainder of the shop.
    bay('445',571.5,642.75,603,680.5,583,'Shop',1.18);
    rect(571.5,604.25,680.5,694,'','445-bay','room');
    portal((571.5+604.25)/2,680.5,false,(604.25-571.5)*.095);
    bay('445A',604.25,642.75,680.5,694,624,'Room',.98);
    bay('439',642.75,690.75,603,658,666,'Shop',1.08);
    bay('439A',642.75,690.75,658,694,672.75,'Shop',1.06);
    portal(642.75,671.25,true,1.04);

    // Retain both 435 shop entries and the route across the window
    // bays into 425. Flatten the short offset under 427 to one line.
    bay('435',690.75,767.75,603,669,708.75,'Shop',1);
    portal(750,603,false,1.02);
    bay('435B',690.75,758.5,669,694,701.25,'Shop');
    bay('435A',758.5,836,669,694,819.75,'Shop',1);
    portal(758.5,680.75,true,1.02);
    bay('427',767.75,801,603,669,785.25);
    bay('425',801,836,603,669,818);
    plan.eastWingFit={sheet:26,rooms:'documented',jambs:'fitted',returns:'simplified'};
   }
  }
  return plan;
 });
}
