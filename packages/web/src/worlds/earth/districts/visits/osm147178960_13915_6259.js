// Korean Revolution Museum, southern entrance and low return.
// OFM 147178960, 319627130. The 12 Aug 2025 embassy visit shows
// paired wood doors, light stone courses, rose piers and arched reliefs.
// Arrangement behind the doors, floor uses and contents are inferred.
import {box,doorLeaf} from '../../../../mechanics/climb/solids.js';
const source='https://kp.china-embassy.gov.cn/chn/zxxx/202508/t20250812_11688449.htm';
const yaw=Math.atan2(.975,.222),c=Math.cos(yaw),s=Math.sin(yaw);
const world=(x,z)=>[c*x+s*z,c*z-s*x];
const local=(e,n)=>[c*e-s*n,s*e+c*n];
const entry=[-84.27,-80.73];
const steps=[];
for(let i=0;i<24;i++){
  const z=-26.3-i*.4-(i>=12?1.4:0);
  steps.push([z-.4,z,-2.24+(i+1)*.16]);
  if(i===11)steps.push([z-1.8,z-.4,-.32]);
}
steps.push([-41,-37.3,1.6]);
export function entryLevel(x,z){
  if(z< -41||z> -26.3||Math.abs(x+82.5)>(z<=-37.3?6:2.66))return;
  return steps.find(([a,b])=>z>=a-1e-7&&z<=b+1e-7)?.[2];
}
export function wingCover(x,z){
  return x>=-147.6&&x<=-94.6&&z>=-65&&z<=-35.3||x>=-147.6&&x<=-132&&z>=-85.6&&z< -65;
}
export function southMuseum(T,coarse){
  const root=new T.Group(),parts=[],blocks=[],leaves=[];
  const ivory=0xece9e1,grey=0xb9b6af,stone=0xa2a1a1,cream=0xe2d6bd,rose=0xa77b69,
        brass=0xb59557,wood=0x91522b,dark=0x56321f,frame=0x4e5657;
  function add(x,y,z,w,h,d,t,angle=0){parts.push([x,y,z,w,h,d,t,angle])}
  function stop(x,z,w,d,lo,hi){blocks.push([...world(x,z),w,d,lo,hi])}
  function solid(x,z,w,d,lo,hi,t){
    add(x,(lo+hi)/2,z,w,hi-lo,d,t);stop(x,z,w,d,lo,hi);
  }
  // Two short flights with a turning landing, then the wide doorstep.
  for(const [a,b,y] of steps){
    const w=a===-41?12:5.32;
    solid(-82.5,(a+b)/2,w,b-a,y-4.5,y,b-a>1?0xc9c7c1:0xb7b9bc);
    add(-82.5,y-.028,b-.018,w,.055,.036,ivory);
    for(const sign of [-1,1]){
      add(-82.5+sign*(w/2-.09),y+.045,(a+b)/2,.18,.09,b-a,ivory);
      if(w<6){
        const x=-82.5+sign*4;
        stop(x,(a+b)/2,2.68,b-a,y-4.5,y+.03);

      }
    }
  }
  // South stair, OFM 147178960 approach. Infer the cut-stone layout
  // from the museum's pale borders and contrasting floor bands.
  for(const [a,b,y] of steps){
    const half=a===-41?6:2.66,landing=b-a>1;
    const span=half-.18,mid=(a+b)/2;
    if(landing){
      for(const side of [-1,1]){
        add(-82.5+side*(span-.13),y+.005,mid,.16,.01,b-a,stone);
        add(-82.5,y+.005,mid+side*((b-a)/2-.13),2*span-.42,.01,.16,stone);
      }
      if(!coarse)for(let z=a+.75;z<b-.32;z+=.75)
        add(-82.5,y+.003,z,2*span-.42,.006,.016,grey);
    }
    if(!coarse){
      // Continue each saw cut across the tread and down its exposed face.
      for(let i=-Math.floor(span/1.18);i<=Math.floor(span/1.18);i++){
        const x=-82.5+i*1.18;
        add(x,y+.003,mid,.016,.006,b-a-.04,grey);
        if(!landing)add(x,y-.105,b+.002,.016,.106,.006,grey);
      }
    }
  }
  // Pruned shrub on the intermediate cross landing. Keep both
  // door axes open. The tree and lawn surfaces share the court mesh.
  stop(-82.5,-24.95,1.44,1.44,-2.26,-.56);
  // Recessed horizontal stone joints and vertical panel seams.
  for(let j=0;j<10;j++){
    const y=1.85+j*.58;
    for(const x of [-90.7,-74.3])add(x,y,-40.992,8.5,.018,.023,grey);
  }
  for(const x of [-93.8,-90.8,-87.8,-77.2,-74.2,-71.2])add(x,4.56,-40.992,.016,5.58,.022,grey);
  // Light concrete bench facing the crossing.
  for(let i=0;i<8;i++){
    const z=-11.4+i*1.9;
    solid(-100.7,z,.58,1.88,-5.85,-5.7,grey);
    for(const j of [-.65,.65])add(-100.7,-6.35,z+j,.43,1.02,.18,stone);
  }
  // Front stone portal and paired recessed openings.
  solid(-82.5,-53,25,24,-12,1.6,0xd4c6a7);
  solid(-82.5,-53,25,24,7.75,8.04,cream);
  solid(-70.15,-53,.3,24,1.6,7.75,cream);
  solid(-82.5,-64.8,25,.4,1.6,7.75,cream);
  for(const [l,r] of [[-95,-85.47],[-83.07,-81.93],[-79.53,-70]])
    solid((l+r)/2,-41.18,r-l,.36,1.6,7.75,ivory);
  solid(-82.5,-41.18,6,.36,4.36,7.75,ivory);
  for(const x of [-86,-82.5,-79])add(x,3.03,-40.82,.52,2.86,.46,grey);
  add(-82.5,4.65,-40.64,8.1,.54,1.22,grey);
  add(-82.5,5.57,-40.78,7.76,1.36,.62,ivory);
  // Return the entrance stonework onto the stair landing. The 2025
  // embassy visit informs the material contrast. Profiles are inferred.
  for(const x of [-86,-82.5,-79]){
    add(x,1.735,-40.755,.72,.27,.59,stone);
    add(x,1.91,-40.74,.63,.08,.56,ivory);
    add(x,4.12,-40.74,.61,.12,.56,stone);
    add(x,4.29,-40.715,.74,.18,.63,ivory);
    if(!coarse){
      add(x,3.005,-40.574,.36,2.08,.042,0xc7c2ba);
      for(const side of [-1,1])
        add(x+side*.213,3.005,-40.566,.034,2.08,.06,ivory);
    }
  }
  // Two separate flush sill inlays, stopping short of the middle pier.
  for(const x of entry){
    add(x,1.606,-40.67,2.38,.012,.4,stone);
    add(x,1.608,-40.49,2.38,.016,.036,ivory);
  }
  add(-82.5,4.414,-40.12,8.12,.062,.24,stone);
  add(-82.5,4.865,-40.09,8.28,.11,.32,ivory);
  if(!coarse)for(const side of [-1,1]){
    const x=-82.5+side*3.93;
    add(x,5.58,-40.66,.12,1.31,.51,stone);
    add(x-side*.14,5.58,-40.437,.058,1.28,.1,grey);
  }
  // Raised scrolls in the lintel, with an uninscribed centre.
  add(-82.5,4.96,-40.4,7.88,.09,.26,stone);
  for(const sign of [-1,1])for(let j=0;j<26;j++){
    const t=j/25;
    add(-82.5+sign*(.32+t*2.84),5.43+.13*Math.sin(12*t)-.15*t,-40.435,
        .145,.065,.11,stone,sign*.48*Math.cos(12*t));
    if(j%4===0)add(-82.5+sign*(.32+t*2.84),5.56+.13*Math.sin(12*t)-.15*t,
        -40.43,.24,.08,.12,grey,sign*.72);
  }
  for(let j=0;j<12;j++){
    const a=j*Math.PI/6;
    add(-82.5+.33*Math.cos(a),5.52+.32*Math.sin(a),-40.43,.18,.095,.12,stone,a+1.57);
  }
  // The north return uses the far portal visible in the embassy view.
  // Its internal arrangement, back offices and fittings are inferred.
  const floorN=3.52,ceilingN=8.04;
  const northPlan={id:'north',building:'osm2531488630_13915_6259',revision:2,
    y:floorN,source,trainingEligible:false,confidence:'inferred',floorLabel:'North hall',
    rooms:[],features:[],doors:[[68.23,-41,2.4,0],[71.77,-41,2.4,0]],furniture:[]};
  // Both halls face local +Z. The two doorways in each are separated
  // by a solid pier, so each exit uses the centre of its own opening.
  function courtExit(plan,index,id,name){
    const [x,z]=plan.doors[index];
    (plan.doorIds??=plan.doors.map(()=>null))[index]=id;
    plan.features.push({id,entryId:id,kind:'exit',name,x,z,outdoors:true,to:[]});
  }
  solid(74.5,-49.5,21,17,-10,floorN,cream);
  solid(74.5,-49.5,21,17,ceilingN,26,ivory);
  solid(84.82,-49.5,.36,17,floorN,ceilingN,cream);
  solid(74.5,-57.82,21,.36,floorN,ceilingN,cream);
  for(const [a,b] of [[64,67.03],[69.43,70.57],[72.97,85]])
    solid((a+b)/2,-41.17,b-a,.34,floorN,ceilingN,ivory);
  solid(70,-41.17,6,.34,6.28,ceilingN,ivory);
  for(const x of [66.5,70,73.5])add(x,5,-40.78,.53,2.96,.46,grey);
  add(70,6.59,-40.59,8.22,.62,1.24,grey);
  northPlan.rooms.push({name:'North reception hall',x:64,z:-51,w:21,d:10,kind:'room'});
  for(const [j,name] of ['Enquiries','Staff office','Supply room'].entries()){
    const x=67.5+7*j;
    northPlan.rooms.push({name,x:x-3.5,z:-58,w:7,d:7,kind:'room'});
    northPlan.doors.push([x,-51,2,0]);
    if(j<2)solid(x+3.5,-54.5,.18,7,floorN,ceilingN,cream);
    for(const sign of [-1,1])solid(x+sign*2.25,-51,2.5,.18,floorN,ceilingN,cream);
    for(const z of [-46,-54.5])add(x,7.94,z,4.7,.15,.74,0xfff7df);
    solid(x,-56.11,4.6,1.22,floorN,4.35,wood);
    northPlan.furniture.push([x,-56.11,4.6,1.22]);
    add(x,4.4,-56.11,4.73,.1,1.35,cream);
    for(let k=-2;k<=2;k++){
      add(x+k*.83,4.5,-56.11,.62,.1,.6,k%2?rose:ivory);
      for(let l=0;l<3;l++)add(x+k*.83,4.96+.54*l,-57.46,.78,.47,.32,
        [0xb49670,0x646e66,0x915942,0xccbba4][(k+j+2+l)%4]);
    }
    for(let l=0;l<4;l++)add(x,4.69+.54*l,-57.43,4.6,.06,.44,dark);
    add(x,7.36,-51,2.03,1.36,.18,cream);
    if(j===0){
      for(const dx of [-1.86,1.86]){
        add(x+dx,4.61,-56.39,.43,.34,.34,0x47624c);
        for(let r=0;r<5;r++)add(x+dx,4.82+r*.021,-56.36+r*.054,.29,.28,.042,0xffe3ae);
      }
      for(let r=-1;r<=1;r++){
        add(x+r*.92,4.36,-55.43,.74,.05,.06,brass);
        add(x+r*.92,3.96,-55.47,.82,.61,.09,0x653e2d);
      }
    }else if(j===1){
      add(x,4.8,-56.31,.08,.74,.09,frame);
      add(x,5.11,-56.31,1.02,.59,.12,frame);
      add(x,5.11,-56.24,.95,.52,.03,0x243437);
      add(x,4.51,-55.74,.65,.05,.19,frame);
      solid(x+1.36,-54.75,.72,.65,floorN,4.01,dark);
      add(x+1.36,4.34,-54.46,.71,.68,.11,0x45655c);
      northPlan.furniture.push([x+1.36,-54.75,.72,.65]);
    }else{
      for(const dx of [-2.42,2.42]){
        solid(x+dx,-53.94,1.02,1.63,floorN,4.95,wood);
        northPlan.furniture.push([x+dx,-53.94,1.02,1.63]);
        for(let k=0;k<4;k++){
          add(x+dx,3.73+.33*k,-53.11,.91,.28,.06,dark);
          add(x+dx,3.73+.33*k,-53.06,.33,.046,.05,brass);
        }
      }
    }
    for(const dx of [-3.1,3.1])add(x+dx,5.7,-50.78,.4,4.36,.35,rose);
    add(x,6.71,-50.75,6.28,.22,.44,rose);
    for(const dx of [-1.18,1.18])add(x+dx,5.1,-50.85,.19,3.16,.32,wood);
    add(x,6.56,-50.85,2.5,.24,.32,wood);
  }
  for(const z of [-42.6,-49.4])add(74.5,3.531,z,20.8,.018,.24,rose);
  for(const x of [65,75,83])add(x,3.531,-46,.21,.018,9.4,rose);
  solid(79.4,-45.36,5.1,1.21,floorN,4.57,dark);
  northPlan.furniture.push([79.4,-45.36,5.1,1.21]);
  add(79.4,4.62,-45.36,5.28,.1,1.37,cream);
  for(let i=0;i<16;i++)add(77+i*.32,4.08,-44.73,.1,.91,.06,wood);
  for(const x of [78,80.6]){
    add(x,4.74,-45.36,.69,.13,.49,rose);
    add(x,4.82,-45.36,.64,.03,.46,ivory);
  }
  for(const x of [...entry,68.23,71.77])for(const side of [-1,1]){
    const panel=new T.Group();root.add(panel);
    function leaf(dx,y,w,h,d,t,z=0){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshLambertMaterial({color:t}));
      m.position.set(dx,y,z);panel.add(m);
    }
    leaf(0,2.98,1.19,2.76,.11,wood);
    for(const y of [2.25,3.57]){
      leaf(0,y,.97,1.12,.13,dark);leaf(0,y,.89,1.04,.14,wood);
    }
    leaf(-side*.43,2.92,.046,.44,.24,brass);
    panel.position.set(x+side*.6,x>0?1.92:0,-40.9);leaves.push({x,side,panel});
  }
  // Return wing. Two 4 m floors and the entrance gallery above.
  const levels=[-6.4,-2.4,1.6];
  const plans=levels.map((y,i)=>({id:String(i+1),building:'osm147178960_13915_6259',revision:3,
    y,source,trainingEligible:false,confidence:'inferred',floorLabel:['Lower gallery','Upper gallery','Entrance hall'][i],
    rooms:[],features:[],doors:[],furniture:[]}));
  function room(i,name,x,z,w,d){plans[i].rooms.push({name,x,z,w,d,kind:'room'})}
  function item(i,x,z,w,d,h,t){
    const y=levels[i];solid(x,z,w,d,y,y+h,t);plans[i].furniture.push([x,z,w,d]);
  }
  plans[2].doors.push([-95,-55,0,4]);
  room(2,'Entrance hall',-95,-65,25,24);
  for(const x of entry)plans[2].doors.push([x,-41,2.4,0]);
  courtExit(northPlan,0,'north-court-1','North stairs');
  courtExit(northPlan,1,'north-court-2','North stairs');
  courtExit(plans[2],1,'court','Museum stairs');
  courtExit(plans[2],2,'court-2','Museum stairs');
  // Rose stone piers and recessed round-headed panels. The relief
  // motifs use layered hills, with no invented portrait or lettering.
  for(const [n,x] of [[0,-91],[1,-85.5],[2,-80],[3,-74.5]]){
    add(x,4.37,-64.47,4.55,5.35,.21,ivory);
    add(x,3.45,-64.31,3.78,3.54,.14,0xb6856d);
    for(let j=0;j<20;j++){
      const a=(j+.5)*Math.PI/20;
      add(x+1.96*Math.cos(a),5.18+1.96*Math.sin(a),-64.16,.19,.33,.22,cream,a);
      const dx=(j-9.5)*.189,h=Math.sqrt(1.89**2-dx**2);
      add(x+dx,5.18+h/2,-64.31,.192,h,.14,0xb6856d);
      const ridge=1.3+.33*Math.cos(j*.45+n)+.8*Math.sin(j*.15);
      add(x+dx,2.22+ridge/2,-64.19,.19,ridge,.12,0x9c6b57);
    }
    for(const k of [-1,1])add(x+2.62*k,4.65,-64.02,.26,6.1,.44,rose);
  }
  for(let j=0;j<4;j++){
    const z=-62+j*5.8;
    add(-82.5,1.612,z,24.85,.021,.23,rose);
    add(-82.5,7.69,z,20,.09,.5,0xfff7d7);
  }
  for(const x of [-92.6,-73.1])add(x,1.612,-53,.22,.021,23.8,rose);
  item(2,-73.3,-49,1.18,5,.96,rose);
  add(-73.3,2.59,-49,1.4,.1,5.16,cream);
  // Outer skin and parapet around the L-shaped footprint.
  solid(-121.25,-50.25,52.5,29.5,-14,-6.4,cream);
  solid(-139.75,-75.25,15.5,20.5,-14,-6.4,cream);
  solid(-147.3,-60.5,.4,50,-12,1.6,ivory);
  solid(-139.75,-85.3,15.5,.4,-12,1.6,ivory);
  solid(-132.2,-75.25,.4,20.5,-12,1.6,ivory);
  solid(-113.5,-64.8,37,.4,-12,1.6,ivory);
  solid(-121.25,-35.7,52.5,.4,-12,1.6,ivory);
  solid(-95.18,-50.25,.36,29.5,-12,-2.4,ivory);
  for(const [z,d] of [[-61,8],[-44.25,17.5]])solid(-95.18,z,.36,d,-2.4,1.6,ivory);
  solid(-95.18,-55,.36,4,-2.4,1.44,ivory);
  for(const [z,d] of [[-61,8],[-47,12]])solid(-95.15,z,.3,d,1.6,7.75,cream);
  for(const [x,z,w,d] of [[-121.25,-50.25,52.5,29.5],[-139.75,-75.25,15.5,20.5]]){

    for(const k of [-1,1]){
      if(k===1&&w>20)continue;
      add(x+k*(w/2-.1),1.82,z,.2,.44,d,ivory);
    }
    for(let k=1;k<w/4;k++)add(x-w/2+4*k,1.609,z,.038,.022,d,stone);
  }
  add(-121.25,1.82,-35.66,52.5,.45,.33,ivory);
  for(const h of [-6.4,-2.4]){
    for(let j=0;j<12;j++){
      const x=-145+j*4.23;
      add(x,h+1.99,-35.46,2.86,2.05,.1,frame);
      for(let k=-1;k<=1;k++)add(x+k*.9,h+1.99,-35.38,.064,2.1,.1,ivory);
      add(x,h+2.39,-35.38,2.86,.08,.1,ivory);
      add(x,h+.94,-35.32,3.12,.14,.42,grey);
    }
    add(-121.25,h+.22,-35.4,52.5,.42,.32,grey);
  }
  // Slabs leave an open stairwell on each level.
  function floor(y,left,right){
    for(const [x,z,w,d] of [[-121.25,-61,52.5,8],[-121.25,-44.25,52.5,17.5],
      [(-147.5+left)/2,-55,left+147.5,4],[(right-95)/2,-55,-95-right,4],[-139.75,-75.25,15.5,20.5]])
      if(w>0)solid(x,z,w,d,y-.28,y,0xd9cbb1);
  }
  floor(-2.4,-126,-115);floor(1.6,-106,-95);
  for(const [i,right] of [[1,-95],[0,-115]]){
    const y=levels[i];
    for(let j=0;j<25;j++){
      const x=right-.44*(j+.5),top=y+4-.16*(j+1);
      solid(x,-55,.44,4,top-.32,top,0xc9b9a1);
      add(x-.197,top-.02,-55,.044,.04,4,rose);
    }
    for(const z of [-57.08,-52.92]){
      if(i===1)solid(right-5.5,z,11,.16,y,5.42,ivory);
      else solid(right-5.5,z,11,.16,y+4,y+5.05,brass);
      for(let j=0;j<11;j++)add(right-.5-j,y+4.75-(j+.5)*4/11,z+(z<-55?.19:-.19),1.08,.09,.09,wood,.35);
    }
    if(i===1){
      solid(-100.5,-55,11,4.32,5.42,5.68,grey);
      solid(-106,-55,.18,4,1.6,5.42,ivory);
    }else solid(-126,-55,.18,4,-2.4,-1.35,brass);
    const key='flight'+i;
    plans[i+1].features.push({id:key+'a',kind:'stairs',name:'Downstairs',x:right,z:-55,to:[String(i+1)]});
    plans[i].features.push({id:key+'b',kind:'stairs',name:'Upstairs',x:right-11,z:-55,to:[String(i+2)]});
    // Each cutout belongs on both maps during the mid-flight floor change.
    // Keep the gallery continuous around it and leave the two ends open.
    for(const floor of [i,i+1]){
      plans[floor].rooms.push({name:'Stairway',kind:'stairs',baseY:y,x:right-11,z:-57,w:11,d:4});
    }
  }
  // Original landscape studies for the gallery. One shared atlas, no
  // photographic material or claims about the museum's collection.
  const paper=document.createElement('canvas');
  paper.width=1024;paper.height=1024;
  const pen=paper.getContext('2d');
  for(let j=0;j<6;j++){
    pen.save();pen.translate((j%2)*512,Math.floor(j/2)*336);
    pen.beginPath();pen.rect(0,0,512,336);pen.clip();
    const sky=pen.createLinearGradient(0,0,0,336);
    sky.addColorStop(0,['#8197ac','#b79683','#84a4a5'][j%3]);
    sky.addColorStop(.62,'#f9e6bd');sky.addColorStop(1,'#9caeae');
    pen.fillStyle=sky;pen.fillRect(0,0,512,336);
    pen.fillStyle='#fff2cb';pen.beginPath();pen.arc(j%2?139:377,77,26,0,7);pen.fill();
    for(let k=0;k<4;k++){
      pen.fillStyle=['#a4a5a0','#788b8f','#4c686b','#314e4b'][k];
      const foot=207+23*k;
      pen.beginPath();pen.moveTo(0,foot);
      for(let x=0;x<520;x+=3){
        const phase=j*3+k*1.6+x/85;
        const w=(1-k*.14)*(1+.43*Math.sin(phase*1.5));
        pen.lineTo(x,foot-w*(72+24*Math.cos(phase*2)+14*Math.sin(phase*5)+4*Math.sin(phase*21)));
      }
      pen.lineTo(512,foot);pen.closePath();pen.fill();
    }
    pen.fillStyle='#ffefcc8c';
    for(let k=0;k<54;k++)pen.fillRect(236+193*Math.sin(17*k+j),280+k,3+17*(1+Math.cos(k)),1.5);
    pen.fillStyle='#243e38';
    for(let k=0;k<15;k++){
      const x=k*11+(j%2?0:358),h=32+50*(1+Math.sin(k*13));
      pen.fillRect(x,336-h,3,h);
      for(let r=0;r<6;r++){
        const y=336-h+r*h*.1;
        pen.beginPath();pen.moveTo(x,y-13);pen.lineTo(x-8-r*2,y+14);
        pen.lineTo(x+9+r*2,y+14);pen.fill();
      }
    }
    // Alternate ink studies of flowering branches with the river views.
    if(j%2){
      pen.fillStyle=['#f6ecd5','#a6c1be','#e3c29e'][(j-1)/2];pen.fillRect(0,0,512,336);
      if(j===3){pen.translate(512,0);pen.scale(-1,1)}
      function twig(x,y,a,len,n){
        const u=x+Math.cos(a)*len,v=y+Math.sin(a)*len;
        pen.strokeStyle='#4c3932';pen.lineWidth=1+n*n*.64;pen.lineCap='round';
        pen.beginPath();pen.moveTo(x,y);pen.lineTo(u,v);pen.stroke();
        if(n){
          twig(u,v,a+.34,len*.8,n-1);
          twig(u,v,a-.64,len*.72,n-1);
          return;
        }
        for(let b=0;b<4;b++){
          const cx=u+23*Math.cos(b*4.7+x),cy=v+20*Math.sin(b*4.7+x);
          pen.fillStyle=b===0?'#62775a':j===3?'#fff4e8':j===1?'#c04c58':'#a53732';
          for(let k=0;k<5;k++){
            const t=k*1.257;
            pen.beginPath();pen.arc(cx+6*Math.cos(t),cy+6*Math.sin(t),5.5,0,7);pen.fill();
          }
          pen.fillStyle='#eeb35f';pen.fillRect(cx-2,cy-2,4,4);
        }
      }
      twig(-10,310,-.22-j*.053,156,4);
      twig(530,45,2.66,88,3);
    }
    pen.restore();
  }
  const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace;
  const panels=new T.MeshLambertMaterial({map:texture});
  panels.addEventListener('dispose',()=>texture.dispose());
  function study(x,y,j,z=-64.33,angle=0){
    const g=new T.PlaneGeometry(3.27,2.06),uv=g.attributes.uv;
    for(let k=0;k<4;k++)uv.setXY(k,(j%2+uv.getX(k))*.5,1-(Math.floor(j/2)+1-uv.getY(k))*336/1024);
    const m=new T.Mesh(g,panels);m.position.set(x,y,z);m.rotation.y=angle;root.add(m);
  }
  for(let i=0;i<2;i++){
    const y=levels[i];

    for(const x of [-144,-131,-111,-100]){
      add(x,y+.012,-56,.14,.02,15.78,rose);
    }
    for(const z of [-62.9,-49.2])add(-121.2,y+.012,z,51.8,.02,.19,rose);
    plans[i].rooms.unshift({name:'Gallery passage',kind:'room',x:-147.5,z:-65,w:52.5,d:17});
    room(i,i?'Study room':'Workshop',-147.5,-85.5,15.5,20.5);
    for(const [x,w] of [[-144.35,6.3],[-135.15,6.3]])solid(x,-65,w,.17,y,y+3.72,cream);
    plans[i].doors.push([-139.75,-65,2.9,0]);
    for(const [j,name] of (i?['Staff office','Document gallery','Objects gallery']:['Storage','Conservation','Collection room']).entries()){
      const x=-138.75+j*17.5;
      room(i,name,x-8.75,-48,17.5,12.5);
      for(const sign of [-1,1])solid(x+sign*5,-48,7.5,.19,y,y+3.72,cream);
      plans[i].doors.push([x,-48,2.5,0]);
      if(j<2)solid(x+8.75,-41.75,.2,12.5,y,y+3.72,cream);
      for(const sign of [-1,1]){
        const a=x+sign*4.3;
        item(i,a,-41.8,2.35,5.3,.88,j===0?wood:rose);
        add(a,y+.92,-41.8,2.52,.1,5.48,cream);
        for(let k=-2;k<=2;k++){
          add(a,y+1.01,-41.8+k,.78,.065,.65,0xffedcd);
          if(j===2)add(a,y+1.24,-41.8+k,.37,.45,.32,k%2?wood:brass);
        }
      }
      add(x,y+3.66,-41.75,9,.1,.65,0xfff5d2);
    }
    for(let j=0;j<4;j++){
      const x=-144.5+j*3.15;
      item(i,x,-80,2.1,5,.8,wood);
      add(x,y+.85,-80,2.28,.1,5.1,cream);
      // Reading lamps, mounts, paper folders and flat-file drawers.
      for(const z of [-78.4,-81.35]){
        add(x,y+.915,z,1.55,.03,1.06,i?dark:0x446760);
        add(x-.14,y+.94,z,.84,.025,.68,0xffefc7);
        add(x+.84,y+.95,z,.32,.1,.28,frame);
        add(x+.84,y+1.27,z,.045,.59,.045,brass);
        add(x+.62,y+1.56,z,.52,.05,.05,brass);
        add(x+.38,y+1.49,z,.34,.16,.28,0x31594e);
        add(x+.38,y+1.4,z,.31,.025,.24,0xffeda4);
      }
      for(let k=0;k<4;k++){
        add(x,y+.13+k*.18,-77.48,2,.155,.04,dark);
        for(const dx of [-.55,.55])add(x+dx,y+.13+k*.18,-77.44,.27,.032,.045,brass);
        add(x-.37,y+.93+k*.063,-79.94,1,.06,.66,k%2?cream:rose);
      }
      add(x,y+3.64,-80,.58,.12,4.8,0xfff5d2);
      stop(x,-84.88,2.87,.5,y,y+3.34);
      add(x,y+1.86,-85.15,2.87,2.95,.4,dark);
      for(let k=0;k<5;k++){
        add(x,y+.66+k*.55,-84.91,2.8,.05,.56,wood);
        for(let q=0;q<6;q++)add(x-1.13+q*.45,y+.91+k*.55,-84.94,.405,.44,.39,
          [cream,grey,rose,0x637779][(k+j+q*3)%4]);
      }
    }
    for(let j=0;j<7;j++){
      const x=[-144.3,-135,-128,-121,-114,-107,-100][j];
      study(x,y+2.06,(j+3*i)%6);
      add(x,y+2.06,-64.51,3.8,2.55,.14,wood);
      add(x,y+2.06,-64.4,3.57,2.32,.1,cream);
      add(x,y+3.66,-59.8,4,.1,.52,0xfff7de);
    }
  }
  for(const side of [-1,1]){
    const x=side<0?64:84.64;
    for(let j=0;j<2;j++){
      const z=-43.42-4.97*j;
      add(x-side*.084,5.73,z,.16,2.46,3.72,wood);
      add(x-side*.18,5.73,z,.07,2.32,3.58,ivory);
      study(x-side*.23,5.73,side<0?j+1:j+3,z,-side*Math.PI/2);
    }
    add(x-side*.08,3.64,-46,.12,.24,9.84,rose);
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),parts.length);
  const obj=new T.Object3D();
  parts.forEach(([x,y,z,w,h,d,col,a],i)=>{
    obj.scale.set(w,h,d);obj.position.set(x,y,z);obj.rotation.z=a;obj.updateMatrix();
    mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,new T.Color(col));
  });
  mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  let open=0,northOpen=0,last=0;
  function move(){
    for(const leaf of leaves){
      const angle=-leaf.side*(leaf.x>0?northOpen:open)*Math.PI/2;
      const dx=leaf.side*(1.2-.6*Math.cos(angle)),dz=leaf.side*.6*Math.sin(angle);
      leaf.panel.rotation.y=angle;leaf.panel.position.z=-40.9+dz;
      leaf.panel.position.x=leaf.x+dx;
      leaf.shift?.(-dz,dx,angle);
    }
  }
  function follow(e,n){
    const [x,z]=local(e,n),now=performance.now(),dt=Math.min(.1,(now-last)/1000);
    last=now;
    const next=Math.min(1,Math.max(0,open+dt*(Math.abs(x+82.5)<4.9&&Math.abs(z+41)<3.4?3.8:-1.55)));
    const nextNorth=Math.min(1,Math.max(0,northOpen+dt*(Math.abs(x-70)<4.9&&Math.abs(z+41)<3.4?3.8:-1.55)));
    if(open!==next||northOpen!==nextNorth){open=next;northOpen=nextNorth;move()}
  }
  function contacts(store,u,v,y){
    for(const [e,n,w,d,lo,hi] of blocks)store.add(box(u+e,v+n,w/2,d/2,yaw,y+lo,y+hi,'wall',{noGrip:true}));
    for(const leaf of leaves){
      const [e,n]=world(leaf.x,-40.9);
      leaf.shift=doorLeaf(store,u+e,y+(leaf.x>0?floorN:1.6),v+n,yaw+Math.PI/2);
    }
    move();
  }
  function mapAt(e,n,h){
    const [x,z]=local(e,n);
    if(x>=64&&x<=85&&z>=-58&&z<=-41&&h>3&&h<8){
      const room=northPlan.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
      if(room)return {name:'Korean Revolution Museum · North wing',plans:[northPlan],id:northPlan.id,x,z,planAngle:-yaw,
        room:room.name,orientation:'Court entrance below',obstacles:[]};
    }
    const i=h>-.4?2:h> -4.4?1:0;
    if(h>7.75||h< -6.8||i===2&&x< -106)return;
    const plan=plans[i],inside=r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d;
    // At gallery height a visitor can also be underneath the lower flight.
    const room=plan.rooms.find(r=>r.kind==='stairs'&&inside(r)&&
      Math.abs(h-r.baseY-(x-r.x)*4/r.w)<.32)??plan.rooms.find(inside);
    if(!room)return;
    return {name:'Korean Revolution Museum · South wing',plans,id:plan.id,x,z,planAngle:-yaw,
      room:room.name,orientation:'Court entrance below',obstacles:[]};
  }
  const publicEntrances=[...entry,68.23,71.77].map(u=>{
    const [x,z]=world(u,-41);
    return {x,z,normal:yaw};
  });
  return {root,contacts,follow,mapAt,publicEntrances};
}
