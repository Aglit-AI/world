import {t} from '../i18n.js';
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// OSM nodes 5614711178 (mall/B1), 3146857129 (station exit).
// Exit access https://english.visitseoul.net/attractions/Goto-Mall/ENP029546
import {projection} from '../worlds/earth/geography/projection.js';

// Seoul Facilities Corporation, terminal plans 1–3, repeated B/C numbers
// at sheet joins are counted once. Each pair is [last bay, gap in pitches].
// Split shop numbers share a bay. Distances are schematic, fitted between
// the existing clipped ends, not surveyed entrance or tenant positions.
// https://www.sisul.or.kr/open_content/undershop/undershop/undershopDetail.do?shop_seq=32&page_div=02&menu_div=euljiro
const blocks=[
  [10,2],[20,2],[27,2],[35,2],[42,2],[50,4],[59,2],[66,2],
  [74,2],[88,1],[91,1],[94,2],[97,1],[101,2],[109,2],[116,2],[122,2]
];
const north=[
  [37.5052138,127.0015],[37.5055442,127.0025881],
  [37.5059156,127.0038235],[37.5061226,127.0045152],
  [37.5063469,127.0052858],[37.5069014,127.0071444],[37.5073704,127.0087]
];

// OSM node 3146857129 fixes the mouth. The flight, intermediate landing
// and lower turn are inferred within the strip north of the B1 shop row.
const gate=[37.5060148,127.0038235];
const access={
  id:'goto-mall-8-1',name:'8-1',width:3.6,rise:5,
  // Sinbanpo-ro sidewalk, OSM way 831108563 (paving stones, width 3 m).
  // In the gate frame its centre passes 4.53 m north at t=-3.6 m.
  // Fit the return to that line, keeping the existing sidewalk clear.
  approach:{start:-4.8,end:-.8,left:-4.53,right:1.8},
  route(frame){
    const [x,z]=frame.position(...gate);
    const [a,b]=frame.position(...north[2]),[u,v]=frame.position(...north[3]);
    const yaw=Math.atan2(v-b,u-a),c=Math.cos(yaw),s=Math.sin(yaw);
    const run=17,offset=(a-x)*c+(b-z)*s;
    return [gate,frame.coords(x+run*c,z+run*s),
      frame.coords(a+(run-offset)*c,b+(run-offset)*s)];
  },
  // X runs across the mouth. Negative Z runs down the stairs.
  landingPlan(){
    const {id,width,rise,approach:a}=this;
    return {id:'F1',floorLabel:'F1',building:'goto-mall',revision:3,y:rise,
      rooms:[{kind:'hall',name:'',x:a.left,z:-a.end,w:a.right-a.left,d:a.end-a.start},
        {kind:'hall',name:'',x:-width/2,z:0,w:width,d:-a.end},
        {kind:'hall',name:'',x:-width/2,z:-3,w:width,d:3},
        {kind:'stairs',name:'',x:-width/2,z:-8.6,w:width,d:5.6}],
      doors:[[0,0,width,0]],doorIds:[id],footprints:[],
      features:[{id,kind:'entrance',publicEntry:true,x:0,z:0,name:'',to:[]},
        {id:id+'-stairs',kind:'stairs',x:0,z:-3,name:'',to:['B1']}]};
  },
  // Keep both floors in the gate frame. Before the mall mounts only the
  // stair and its return landing are known to the street map.
  lowerPlan(room,c,s){
    const {width,id}=this;
    const rooms=[{kind:'stairs',name:'',x:-width/2,z:-14.2,w:width,d:5.6},
      {kind:'hall',name:'',x:-width/2,z:-17,w:width,d:2.8}];
    const features=[{id:id+'-stairs',kind:'stairs',name:'',x:0,z:-14.2,to:['F1']}];
    const plan={id:'B1',floorLabel:'B1',building:'goto-mall',revision:room?3:2,
      y:0,rooms,doors:[],footprints:[],features};
    if(!room)return plan;
    const point=(x,z)=>[z*c-x*s,-x*c-z*s];
    const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
    for(const q of room.paths){
      if(q===room.stair)continue;
      const ring=corners.map(([a,b])=>point(q.x+a*q.h*q.c-b*q.r*q.s,q.z+a*q.h*q.s+b*q.r*q.c));
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1]),x=Math.min(...xs),z=Math.min(...zs);
      rooms.push({x,z,w:Math.max(...xs)-x,d:Math.max(...zs)-z,kind:'hall',name:'',visitRings:[ring]});
    }
    for(const f of room.directory){
      if(f.kind==='stairs')continue;
      const [x,z]=point(f.x,f.z);
      features.push({...f,x,z});
    }
    for(const q of room.store.all){
      if(!q.hx||!q.hz)continue;
      const x=q.x-room.group.position.x,z=q.z-room.group.position.z;
      const points=corners.map(([a,b])=>point(x+a*q.hx*q.c+b*q.hz*q.s,z-a*q.hx*q.s+b*q.hz*q.c));
      plan.footprints.push({kind:'partition',points});
    }
    return plan;
  },
  // The street shell and the stair share a 3 m deep landing at grade.
  hood(kit){
    const box=kit.box;
    const {start,end,left,right}=this.approach;
    const length=end-start,span=right-left;
    box('#867f77',(start+end)/2,-.034,(left+right)/2,length,.1,span);
    // Half-metre paving modules. Break alternate joints at the outer edge.
    const palette=['#b3aca0','#bcb5ab','#c5bfb3','#a9a69f'];
    for(let row=0;row<12;row++){
      const v=left+(row+.5)*span/12;
      for(let col=0;col<8+(row%2);col++){
        const a=Math.max(0,col-(row%2)*.5),b=Math.min(8,col+1-(row%2)*.5);
        box(palette[(row*3+col*7+row*col)%4],start+(a+b)*length/16,.021,v,
          (b-a)*length/8-.012,.01,span/12-.012);
      }
    }
    // Include the outside apron, from 0.8 m before the mouth to the first flight.
    box('#bdb6a8',1.1,-.05,0,3.8,.1,this.width);
    for(const side of [-1,1]){
      box('#496572',2,1.52,side*1.86,4,3.04,.12);
      box('#d9be86',2,1,side*1.83,4,.08,.06);
      box('#dde0d9',.08,1.5,side*1.89,.16,3,.18);
    }
    box('#244554',2,3.08,0,4.3,.22,4);
    box('#e9c077',.04,2.88,0,.12,.2,3.6);
    box('#fff5d7',2,2.94,0,2.4,.04,.3);
  },
  height(t){
    // Two 15-riser flights separated by a 1.6 m landing.
    const down=start=>Math.min(15,Math.max(0,Math.floor((t-start)/.32)));
    return this.rise*(30-down(3)-down(9.4))/30;
  },
  build({kit,c,s}){
    const yaw=Math.atan2(-s,c);
    const part=(color,t,y,v,w,h,d)=>kit.box(color,c*t-s*v,y,s*t+c*v,w,h,d,0,yaw);
    for(const [start,end] of [[0,3],[7.8,9.4]]){
      const y=this.height((start+end)/2);
      part('#bdb6a8',(start+end)/2,y/2,0,end-start,y,3.6);
      part('#dca84c',end-.18,y+.008,0,.28,.016,3.45);
    }
    for(const start of [3,9.4]){
      for(let i=0;i<15;i++){
        const t=start+(i+.5)*.32,y=this.height(t);
        part('#a59f94',t,y/2,0,.32,y,3.6);
        part('#eee6d2',t+.13,y,0,.055,.014,3.6);
      }
    }
    for(const side of [-1,1]){
      const rail=t=>[c*t-s*side*1.68,this.height(t+.001)+.98,s*t+c*side*1.68];
      for(const [a,b] of [[3,7.8],[7.8,9.4],[9.4,14.2],[14.2,15.1]]){
        kit.rod('#d4b374',rail(a),rail(b),.048);
      }
      for(let i=3;i<=14;i++)part('#71848b',i,this.height(i)+.49,side*1.68,.05,.98,.05);
    }
  }
};

function terminalPlan(){
  const frame=projection();
  frame.center(...north[0]);
  const axis=north.map(p=>frame.position(...p)),distance=[0];
  for(let i=1;i<axis.length;i++){
    const [x,z]=axis[i], [u,v]=axis[i-1];
    distance.push(distance[i-1]+Math.hypot(x-u,z-v));
  }
  const length=distance.at(-1),[east,south]=axis.at(-1);
  // Zone 2: 266 px between aisle axes for a 92 px clear width.
  const spacing=4.4*266/92;
  function point(m,across){
    const i=Math.max(1,distance.findIndex(d=>d>=m));
    const f=(m-distance[i-1])/(distance[i]-distance[i-1]);
    const [x,z]=axis[i-1],[u,v]=axis[i];
    return frame.coords(x+(u-x)*f-south*across/length,z+(v-z)*f+east*across/length);
  }
  const paths=[],shops=[];
  for(const points of [north,distance.map(d=>point(d,spacing))]){
    paths.push({level:-1,width:5,limitStart:true,points:points.slice(0,2)},
      {level:-1,width:4.4,limitEnd:true,points:points.slice(1)});
  }
  const pitch=length/(2+blocks.at(-1)[0]+blocks.reduce((n,[,gap])=>n+gap,0));
  function cross(m,width){
    // Stop within the two aisles, including the square overlap allowance.
    paths.push({level:-1,width:Math.min(4,width),points:[point(m,0),point(m,spacing)]});
  }
  cross(pitch,4.4);
  let start=2*pitch,first=1;
  for(const [last,gap] of blocks){
    const end=start+pitch*(last-first+1);
    for(const [row,offset] of [['B',2.4],['C',spacing-2.4]]){
      const [lat,lon]=point((start+end)/2,offset);
      const code=n=>row+String(n).padStart(3,'0');
      shops.push({name:code(first)+'–'+code(last),level:-1,lat,lon,block:true});
    }
    cross(end+pitch*gap/2,gap*pitch);
    first=last+1;
    start=end+gap*pitch;
  }
  paths.push({level:-1,width:access.width,limitStart:true,points:access.route(frame)});
  return {paths,shops};
}

// Open shop bays. Reuse the exposed edges from corridor clipping so no
// partition can bridge a passage. Local v measures depth away from the aisle.
function storefront({wall,slab,solid,paths}){
  const {x,z,c,s,len}=wall;
  if(len<3.2||Math.abs(c)<.8)return false;
  const yaw=Math.atan2(-s,c),depth=3.35,count=Math.max(1,Math.round(len/4.35));
  const width=len/count;
  const part=(color,u,y,v,w,h,d)=>slab(color,x+c*u+s*v,y,z+s*u-c*v,w,h,d,0,yaw);
  function partition(u,v,w,d){
    solid(x+c*u+s*v,z+s*u-c*v,w,d,yaw);
    part('#ddcfba',u,1.7,v,w,3.4,d);
  }
  // Match the walkable rectangle to the front of the back shelving.
  const reach=depth-.69;
  paths.push({x:x+s*reach/2,z:z-c*reach/2,c,s,h:len/2,r:reach/2,
    rx:(Math.abs(c)*len+Math.abs(s)*reach)/2,rz:(Math.abs(s)*len+Math.abs(c)*reach)/2});
  partition(0,depth-.27,len,.54);
  solid(x+s*(depth-.61),z-c*(depth-.61),len,.16,yaw);
  part('#ebe4d6',0,4.24,depth/2,len,3.52,depth);
  part('#86613e',0,2.46,0,len,.065,.13);
  part('#655552',0,.009,-.1,len,.018,.2);
  const cloth=['#734359','#d8a371','#37616a','#b86850','#e6d7bc','#526280','#90a399'];
  for(let i=0;i<=count;i++){
    const edge=width*i-len/2;
    partition(edge,depth/2,.12,depth);
    part('#aa926e',edge,1.25,0,.19,2.5,.12);
    if(i===count)break;
    const u=edge+width/2,seed=Math.abs(Math.round(x+z)+i*5);
    part(['#236365','#874856','#44425d'][seed%3],u,3,.01,width-.05,1,.055);
    part('#524137',u,1.27,depth-.55,width-.18,2.44,.05);
    for(const y of [.3,1.97])part('#aa8560',u,y,depth-.59,width-.16,.09,.16);
    // Alternate rails with stacks of folded textiles and bag displays.
    if(seed%4===1){
      for(let row=0;row<3;row++){
        const y=.37+row*.54;
        if(row)part('#aa8560',u,y-.07,depth-.59,width-.16,.09,.16);
        for(let j=-1;j<=1;j++){
          for(let k=0;k<3;k++){
            part(cloth[(seed+row+j+1+k)%cloth.length],u+j*width*.28,y+.06+k*.12,
              depth-.62,width*.23-k*.04,.108,.12);
          }
        }
      }
      continue;
    }
    if(seed%4===2){
      part('#aa8560',u,1.12,depth-.59,width-.16,.09,.16);
      for(const y of [.58,1.4])for(let j=-1;j<=1;j++){
        const a=u+j*width*.27;
        part(cloth[(seed+j+1)%cloth.length],a,y,depth-.62,.62,.46,.12);
        for(const side of [-1,1])part('#d4a667',a+side*.14,y+.31,depth-.62,.034,.18,.06);
        part('#d4a667',a,y+.4,depth-.62,.31,.035,.06);
        part('#d4a667',a,y+.07,depth-.69,.09,.07,.02);
      }
      continue;
    }
    for(let j=0;j<6;j++){
      const a=u+(j-2.5)*width/7,tint=cloth[(seed+j)%cloth.length];
      const h=.76+((seed+j)%4)*.15;
      part(tint,a,1.78-h/2,depth-.62,width/8,h,.1);
      part(tint,a,1.69,depth-.62,width/7,.18,.12);
      part('#dfbd87',a,1.86,depth-.62,.035,.18,.04);
    }
  }
  return true;
}

export const mallSeoul = {
  id: 'goto-mall',
  visitorMap: 'https://gotomall.kr/en/map',
  name: 'GOTO Mall',
  city: 'Seoul',
  aliases: ['고투몰', '강남터미널지하쇼핑몰', 'Gangnam Terminal Underground Mall',
    'Express Bus Terminal Underground Shopping Center', 'GoToMall'],
  source: 'https://www.openstreetmap.org/way/1354860678',
  entrances: [
    { name: 'Express Bus Terminal Station Exit 8-1', lat:gate[0], lon:gate[1], level: -1 },
  ],
  // The operator tour shows polished tile. Joint spacing is estimated.
  // https://gotomall.kr/tour/gotomall
  tiledAisle:true,
  ...terminalPlan(),
  storefront,access,
  note:'GOTO Mall · 8-1 → B1 · B / C'+' © OpenStreetMap contributors (ODbL) · 서울시설공단',
};
