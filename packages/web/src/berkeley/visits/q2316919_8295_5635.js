// 36–38 rue Spontini. © OpenStreetMap contributors, ways 80892490 and 80892478.
// https://www.openstreetmap.org/copyright · joined party wall, Paris PC 075 116 93 V3739.
// https://commons.wikimedia.org/wiki/File:11Gotteshaus.JPG (2009)
// https://commons.wikimedia.org/wiki/File:Église_catholique_allemande_rue_Spontini.JPG (2016)
import * as T from 'three';
import {G} from '../../core.js';
import {addBench} from '../../worlds/earth/benches.js';
import {box as solid,covers,doorLeaf} from '../../mechanics/climb/solids.js';
import {handmade,preserved} from '../handmade.js';

const name='St. Albertus Magnus',id='Q2316919',source='https://kgparis.eu/gemeindepraesentation/';
const yaw=Math.atan2(6.01,2.26),c=Math.cos(yaw),s=Math.sin(yaw);
const entrance=3.12,passage=-2.65,half=1.2,front=0,back=-9.9;
// Parish foyer-leer1klein and foyer-leer2, counter along the chapel
// partition, tile through the street room and parquet behind the opening.
const seam=-5.9,left=1.18,right=5.18,centre=(left+right)/2;
const counter=[.47,-7.62,.73,2.8];
const lamps=[[3,3.14,-3.65],[3.18,3.14,-7.9],[-3.2,3.14,-6],[-3.2,3.14,-14.8]];
// The fitted rows must admit the .80 m walking envelope across each
// rank as well as along the centre. Preserve all 32 congregation places.
const seats=[],seatW=.62,seatD=.54;
for(let i=0;i<8;i++)for(const x of [-5,-4.32,-2.1,-1.42])seats.push([x,-5.1-i*1.4,Math.PI]);
for(let i=0;i<6;i++)seats.push([1.4+i*.72,-9.18,0]);
for(let i=0;i<3;i++)seats.push([5.62,-3.45-i*.76,-Math.PI/2]);
const organBench=[-5.39,-2.16,1.02,.38];
const altar=[-3.2,-16.55,2.46,.86];
// map-ref: spontini-paris-rdc
// Parish gallery (2020 page, inspected 2026-12-28): foyer-leer1klein, foyer-leer2,
// kap_mandeltuer, kap-altar, kap_orgel. No measured plan. Ground floor left chapel,
// adjacent foyer and rear court observed. Partition, rows, altar, organ and sill estimated.
// Metres from shared street corner, +X NNE along frontage, +Z outward toward street.
const plans=[{building:id,id:'0',y:0,floorLabel:'RDC',source,estimated:true,trainingEligible:false,
  rooms:[{name:'Chapelle',kind:'room',x:-6.4,z:-19.3,w:6.4,d:19.3},
    {name:'Foyer',kind:'hall',x:0,z:seam,w:6.25,d:-seam},
    {name:'Foyer · côté cour',kind:'room',x:0,z:back,w:6.25,d:seam-back}],
  doors:[[entrance,front,2*half,0],[0,passage,0,2*half],[centre,seam,right-left,0]],links:[],
  features:[{id:'spontini-exit',kind:'exit',name:'Rue Spontini',entryId:'spontini-38',outdoors:true,planOnly:false,x:entrance,z:0,to:[],estimated:true}],
  furniture:[...seats.map(([x,z,a])=>a===-Math.PI/2?[x,z,seatD,seatW]:[x,z,seatW,seatD]),altar,organBench,[-5.5,-1,1.35,1.1],[.42,-4.92,.65,1.56],counter,
    [left/2,seam,left,.21],[(right+6.25)/2,seam,6.25-right,.21],[5.84,-7.57,.43,2.12]]}];

export function apply(data,frame,key,i,j){
  if(i!==8295||j!==5635)return;
  const [px,pz]=frame.position(48.86879,2.27744);
  const X=px+10.28,Z=pz+.14;
  const world=(x,z)=>[X+x*c+z*s,Z-x*s+z*c];
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
  const near=[];
  for(const part of data.cells.values())for(const h of part.houses){
    if(Math.hypot(h.x-px,h.z-pz)<16)near.push({part,h});
  }
  function match(points){
    const hits=near.filter(({h})=>h.rim.length===1&&h.rim[0].length===4&&
      points.every(([u,v])=>h.rim[0].some(([x,z])=>Math.hypot(x-px-u,z-pz-v)<.78)));
    if(hits.length!==1)return;
    const h=hits[0].h;
    if(!(preserved(h)||h.campusArt||h.authored||h.model||h.lift||h.part||h.draw||h.profile||h.edited||h.entryId||h.residence||h.tiered||h.detailTier<=2))return hits[0];
  }
  const chapel=match([[-10.28,-1.07],[-7.45,-6.84],[10.28,.14],[8.02,6.15]]);
  const foyer=match([[12.5,-5.76],[10.28,.14],[1.07,-3.48],[3.33,-9.25]]);
  if(!chapel||!foyer)return;
  const [x,z]=world(entrance,0),door={x,z};
  const art={id,components:[{id:'windows',glass:true,lightSource:false},
      ...lamps.map((position,n)=>({id:'lamp'+n,lightSource:true,glass:false,
        light:{kind:'lamp',position,floorId:'0',color:'#ffe4bd',groupId:id}}))],entryId:'spontini-38',door,approach:5.5,wall(){},
    mapAt(x,z,y){
      const [u,v]=local(x,z);
      if(y<-.6||y>3.6||!inside(u,v))return;
      return {id:'0',plans,planAngle:-yaw,outline:true,x:u,z:v,name,room:u<0?'Chapelle':v<seam?'Foyer · côté cour':'Foyer'};
    },
    interior(b,kit){b.spontini=kit;b.doors.push({...door,normal:yaw,y:kit.ground(door.x,door.z)+.055,primary:true,length:2*half,estimated:true})},
    drawElevation(b,{i,parent}){
      if(i===0&&b.spontini)draw(art,world,local,parent,b.spontini);
      return true;
    }};
  const rim=[[-6.42,0],[-6.42,-18.03],[-6.18,-19.68],[0,-19.03],[0,back],[6.25,back],[6.25,0]].map(p=>world(...p));
  foyer.part.houses.splice(foyer.part.houses.indexOf(foyer.h),1);
  Object.assign(chapel.h,handmade,{rim:[rim],size:chapel.h.size+foyer.h.size,name,anchor:door,
    lift:3.7,height:12.55,levels:4,shape:'flat',pitched:false,unknown:false,campusArt:art});
}
function inside(x,z){return x>=-6.42&&x<=6.25&&z<=0&&z>=(x<0?-19.03+.1*x:back)}

function draw(art,world,local,parent,{ground,offset,store,box}){
  const base=ground(art.door.x,art.door.z)+.055;
  const root=new T.Group(),[x0,z0]=world(0,0);
  root.position.set(x0,base,z0);root.rotation.y=yaw;root.name=name;parent.add(root);
  const ox=offset?.x||0,oz=offset?.z||0,oy=(offset?.y||0)+base;
  const barriers=[],leaves=[],materials=new Map(),cube=new T.BoxGeometry();
  const ivory='#ede5d6',cream='#fff5de',iron='#283037',oak='#bd8048',gold='#e2b756',wine='#81273a',blue='#24395f';
  function piece(x,y,z,w,h,d,color,a=0,blocking=false){
    const [u,v]=world(x,z);
    box(u,base+y,v,w,h,d,yaw+a,color);
    if(blocking)barrier(x,z,w,d,h,a);
  }
  function barrier(x,z,w,d,h,a=0){
    const [u,v]=world(x,z);
    barriers.push(solid(x,z,w/2,d/2,a));
    store?.add(solid(ox+u,oz+v,w/2,d/2,yaw+a,oy-.4,oy+h,'wall'));
  }
  function mesh(owner,x,y,z,w,h,d,color,opacity=1,map=null){
    const k=color+'-'+opacity+'-'+(map?.uuid||'');
    if(!materials.has(k))materials.set(k,new T.MeshStandardMaterial({color,map,transparent:opacity<1,
      opacity,depthWrite:opacity===1,roughness:opacity<1?.18:.78}));
    const m=new T.Mesh(cube,materials.get(k));
    m.position.set(x,y,z);m.scale.set(w,h,d);m.receiveShadow=true;owner.add(m);
    if(opacity<1)m.userData.glazing={glass:true,estimated:true,evidence:source};
    return m;
  }
  function finish(wood){
    const canvas=document.createElement('canvas');canvas.width=canvas.height=256;
    const g=canvas.getContext('2d');
    g.fillStyle=wood?'#795438':'#b8afa5';g.fillRect(0,0,256,256);
    for(let y=0;y<256;y+=wood?32:64)for(let x=0;x<256;x+=wood?128:64){
      g.fillStyle=wood?(y%64?'#b68558':'#c79768'):((x+y)%128?'#f3eee5':'#eee7de');
      g.fillRect(x,y,wood?127:63,wood?31:63);
    }
    for(let n=0;n<900;n++){
      g.fillStyle=n%2?'#ffffff19':'#482f1910';g.fillRect((n*113)%256,(n*n*7+n*31)%257,wood?19:2,1);
    }
    const t=new T.CanvasTexture(canvas);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;
    return t;
  }
  function floor(x,z,w,d,wood=false){
    const t=finish(wood);t.repeat.set(w/1.8,d/1.8);
    const m=mesh(root,x,-.08,z,w,d,.16,'#ffffff',1,t);m.rotation.x=-Math.PI/2;
  }
  floor(-3.21,-9.66,6.42,19.32);floor(3.125,seam/2,6.25,-seam);floor(3.125,(back+seam)/2,6.25,seam-back,true);
  // Continuous finished datum. Keep foot support separate from the high roof.
  for(const [x,z,w,d] of [[-3.21,-9.52,6.42,19.04],[3.125,back/2,6.25,-back]]){
    const [u,v]=world(x,z);
    store?.add(solid(ox+u,oz+v,w/2,d/2,yaw,oy-.16,oy,'smooth',{noGrip:true}));
  }
  for(const [x,z,w,d] of [[-3.21,-9.52,6.42,19.04],[3.125,-4.95,6.25,9.9]]){
    piece(x,3.62,z,w,.23,d,cream);
    const [u,v]=world(x,z);
    store?.add(solid(ox+u,oz+v,w/2,d/2,yaw,oy+3.5,oy+3.73,'roof'));
  }
  function side(x,a,b,h=12.55){piece(x,h/2-.2,(a+b)/2,.19,h+.4,b-a,ivory,0,true)}
  side(-6.33,-19.57,0);side(6.16,back,0);side(0,-19.05,passage-half);side(0,passage+half,0);
  piece(0,8.025,passage,.19,9.05,2*half,ivory);
  piece(-3.2,6,-19.28,6.4,13,.22,ivory,-.1,true);
  piece(3.12,8,back,6.25,9.1,.18,ivory);barrier(3.12,back,6.25,.18,3.5);
  for(let i=0;i<6;i++){
    const x=.53+i*1.04;
    mesh(root,x,1.75,back,.98,3.5,.04,'#b8d8db',.26);
    piece(x-.51,1.75,back,.085,3.5,.15,cream);
  }
  piece(3.12,2.8,back,6.25,.09,.14,cream);

  function doors(x,z,a,glazed){
    const [u,v]=world(x,z);
    for(const sign of [-1,1]){
      const hinge=new T.Group();root.add(hinge);
      hinge.position.set(x+sign*half*Math.cos(a),0,z-sign*half*Math.sin(a));
      const panel=(p,y,w,h,col,alpha=1)=>mesh(hinge,-sign*p,y,0,w,h,.08,col,alpha);
      if(glazed){
        panel(.6,1.42,1.02,2.27,'#bad8d5',.49);
        for(const p of [.055,1.145])panel(p,1.38,.11,2.76,ivory);
        for(const y of [.15,2.61])panel(.6,y,1.05,.3,ivory);
        for(let k=0;k<4;k++)for(const d of [-1,1]){
          const rail=panel(.6,.59+k*.52,.72,.037,iron);rail.position.z=.05;rail.rotation.z=d*Math.PI/4;
        }
      }else{
        panel(.6,1.38,1.2,2.76,oak);
        for(const d of [-1,1])mesh(hinge,-sign*.84,1.36,d*.046,.62,2.57,.02,'#894129');
      }
      if(glazed)mesh(hinge,-sign*1.04,1.15,0,.05,.37,.24,gold);
      else for(const side of [-1,1]){
        // Dark timber grips flanking the centre joint of the chapel pair.
        for(const h of [1.22,1.57])mesh(hinge,-sign*1.055,h,side*.083,.04,.036,.064,'#593528');
        mesh(hinge,-sign*1.055,1.395,side*.129,.059,.44,.055,'#703d27');
      }
      const follow=store&&doorLeaf(store,u+ox,oy,v+oz,yaw+a+Math.PI/2,-sign*.6);
      leaves.push({x:u+ox,z:v+oz,set(t){
        const angle=-sign*(t*t*(3-2*t))*Math.PI/2;
        hinge.rotation.y=a+angle;follow?.(0,sign*half,angle);
      }});
      leaves.at(-1).set(0);
    }
    piece(x,3.15,z,2.44,.78,.18,ivory,a);
  }
  doors(entrance,0,0,true);doors(0,passage,Math.PI/2,false);
  // Only the mounted floor query drives proximity. Use the player, never a terrain sample.
  let last=performance.now();
  function tick(){
    const p=G.player?.pos,now=performance.now();
    if(!p||now-last<12)return;
    const step=Math.min(.45,(now-last)/290);last=now;
    for(const l of leaves){
      const distance=Math.hypot(p.x-l.x,p.z-l.z);
      const near=l.held=distance<(l.held?3.42:3.05)&&Math.abs(p.y-oy)<3;
      const t=T.MathUtils.clamp((l.t||0)+(near?step:-step),0,1);
      if(t!==l.t)l.set(l.t=t);
    }
  }
  art.walkAt=(x,z)=>{
    tick();
    const [u,v]=local(x,z);
    if(inside(u,v))return base;
    if(Math.abs(u-entrance)<half&&v>0&&v<1.55)return T.MathUtils.lerp(base,ground(x,z),v/1.55);
  };
  art.blockedAt=(x,z)=>{
    const [u,v]=local(x,z);
    return Math.abs(u)<7&&v<2&&v>-20&&barriers.some(q=>covers(q,u,v,.28));
  };
  barrier((-6.42+entrance-half)/2,0,6.42+entrance-half,.18,3.5);
  barrier((6.25+entrance+half)/2,0,6.25-entrance-half,.18,3.5);
  // Five round heads, lead came and a continuous stone sill.
  for(let i=0;i<5;i++){
    const x=-5.75+i*1.27;
    piece(x,.32,0,1.28,.71,.23,ivory);
    piece(x-.575,2.03,0,.14,2.84,.24,ivory);
    piece(x,2.82,0,1.12,.09,.21,cream);
    mesh(root,x,1.74,0,1.03,2.12,.045,['#517183','#926e4c','#456986','#8c563b','#49645c'][i],.65);
    for(let k=0;k<10;k++){
      const dx=(k-4.5)*.101,h=Math.sqrt(.51**2-dx**2);
      mesh(root,x+dx,2.85+h/2,0,.102,h,.04,'#769995',.58);
      piece(x+dx,3.2+h/2,0,.105,.7-h,.24,ivory);
    }
    for(let k=0;k<14;k++){
      const a=(k+.5)*Math.PI/14;
      mesh(root,x+.52*Math.cos(a),2.82+.52*Math.sin(a),.13,.13,.078,.09,cream).rotation.z=a+Math.PI/2;
    }
    for(const dx of [-.26,0,.26])piece(x+dx,1.74,.04,.023,2.14,.035,iron);
    for(let k=0;k<5;k++)piece(x,.85+.42*k,.04,1,.022,.04,iron);
  }
  for(const x of [.96,5.29]){
    for(const d of [-1,1])piece(x+d*.76,1.76,0,.405,3.55,.24,ivory);
    piece(x,.34,0,1.16,.7,.24,ivory);piece(x,3.16,0,1.16,.8,.24,ivory);
    mesh(root,x,1.72,0,1.15,2.1,.04,'#9cb7c5',.31);
    piece(x,1.72,0,.06,2.1,.12,cream);
  }
  mesh(root,entrance,3.02,.82,3.24,.055,1.68,'#a2c5c6',.42);
  for(let n=-2;n<=2;n++)piece(entrance+n*.8,3,.8,.045,.066,1.66,iron);
  for(const z of [.1,.83,1.63])piece(entrance,3,z,3.28,.06,.05,iron);
  for(const d of [-1,1])mesh(root,entrance+d*1.59,2.73,.46,.05,.06,1.04,iron).rotation.x=-.53;
  // Preserve the original facade bounds, leaving the glazed bays open.
  const bays=[-5.32,-3.22,-1.12,1.04,3.12,5.2];
  let bottom=3.505;
  for(const y of [5.24,8.57]){
    const low=y-1.04;
    piece(-.08,(bottom+low)/2,-.16,12.69,low-bottom,.33,ivory);
    let edge=-6.425;
    for(const x of bays){
      piece((edge+x-.55)/2,y,-.16,x-.55-edge,2.08,.33,ivory);
      edge=x+.55;
    }
    piece((edge+6.265)/2,y,-.16,6.265-edge,2.08,.33,ivory);
    bottom=y+1.04;
  }
  piece(-.08,(bottom+10.535)/2,-.16,12.69,10.535-bottom,.33,ivory);
  for(const y of [3.55,6.98,10.35]){
    piece(-.08,y,.06,12.69,.16,.29,'#cabbab');
    if(y>6)for(let i=0;i<51;i++)piece(-6.27+i*.248,y-.13,.095,.13,.18,.16,cream);
  }
  piece(0,6.96,.09,.29,6.8,.24,cream);
  for(const y of [5.24,8.57])for(const x of bays){
    for(const sign of [-1,1]){
      piece(x+sign*.57,y,.048,.04,2.21,.11,'#364451');
      piece(x,y+sign*1.0725,.048,1.1,.065,.11,'#364451');
    }
    mesh(root,x,y,.114,1.1,2.08,.025,'#aec8d1',.4);
    for(const d of [-.57,0,.57])piece(x+d,y,.15,.067,2.23,.085,cream);
    piece(x,y+.69,.15,1.16,.07,.09,cream);
    piece(x,y+1.15,.11,1.39,.12,.18,cream);
    piece(x,y-1.13,.15,1.39,.1,.34,cream);
    for(const h of [-1,-.53,-.43])piece(x,y+h,.34,1.32,.035,.04,iron);
    for(let n=-5;n<=5;n++)piece(x+n*.125,y-.74,.34,.023,.62,.027,iron);
  }
  mesh(root,-.08,11.42,-.36,12.65,2.32,.17,'#364255').rotation.x=-.36;
  piece(-.08,11.47,-.89,12.63,2.02,.12,'#364255');
  for(const x of [-3.22,3.12]){
    piece(x,11.37,-.16,1.17,1.62,.94,ivory);
    piece(x,11.44,.33,.88,1.22,.08,'#506270');piece(x,11.44,.39,.06,1.28,.06,cream);
    piece(x,12.2,-.13,1.34,.12,1.14,iron);
    for(const d of [-1,1])mesh(root,x+d*1.63,11.48,-.25,.71,.84,.09,'#75899c').rotation.x=-.36;
  }
  // Narrow iron run with an open approach under the canopy.
  for(let k=0;k<46;k++)piece(-6.26+k*.17,.77,.83,.025,1.55,.035,iron);
  for(const h of [.21,1.31])piece(-2.44,h,.83,7.72,.046,.05,iron);
  barrier(-2.44,.83,7.72,.07,1.5);
  for(const x of [-6.18,-2.42,1.39,4.92]){
    piece(x,.84,.83,.26,1.68,.3,ivory,0,true);piece(x,1.69,.83,.34,.09,.39,cream);
  }
  for(let k=0;k<10;k++)piece(4.98+k*.127,.56,.72,.29,1.1+.1*Math.sin(k),.54,k%2?'#486544':'#335638');
  barrier(5.55,.72,1.35,.53,1.2);

  // Indoor chairs use the saved approach on stand. Do not offer a chair
  // across the street glass, the courtyard panes or the chapel partition.
  function seatRoom(chapel){
    return {get inside(){
      const p=G.player?.pos;
      if(!p||Math.abs(p.y-oy)>1.05)return false;
      const [u,v]=local(p.x-ox,p.z-oz);
      return inside(u,v)&&(u<0)===chapel;
    }};
  }
  const nave=seatRoom(true),foyerSeats=seatRoom(false);
  for(const [x,z,a] of seats){
    const tint=x<0?wine:blue;
    // One contact covers the seat and back. The upholstery sits on a
    // narrow timber frame in the chapel. Preserve the padded foyer chairs.
    barrier(x,z,seatW,seatD,1.03,a);
    piece(x,.45,z,seatW,.13,seatD,tint,a);
    if(x<0)piece(x,.36,z,.55,.05,.47,oak,a);
    piece(x-.225*Math.sin(a),.76,z-.225*Math.cos(a),.61,.54,.09,tint,a);
    for(const d of [-.25,.25])piece(x+d*Math.cos(a),.2,z-d*Math.sin(a),.06,.4,.46,oak,a);
    const [u,v]=world(x,z);
    addBench(parent,new T.Matrix4().makeRotationY(yaw+a).scale(new T.Vector3(seatW/2.78,.515/.52,1)).setPosition(u,base,v),offset,x<0?nave:foyerSeats);
  }
  // Existing rear foyer opening. Keep the full cross aisle and the
  // timber chapel leaves clear of the literature rack.
  for(const [x,w] of [[left/2,left],[(right+6.25)/2,6.25-right]])
    piece(x,1.75,seam,w,3.5,.21,ivory,0,true);
  piece(centre,3.12,seam,right-left,.76,.21,ivory);
  for(const x of [left,right])piece(x,1.37,seam,.055,2.74,.235,cream);
  piece(.42,.54,-4.92,.65,1.08,1.56,oak,0,true);
  for(let i=0;i<3;i++)piece(.76,.23+.34*i,-4.92,.08,.22,1.48,'#583923');
  piece(.15,1.84,-4.92,.09,1.22,1.56,'#a87552');
  for(let i=0;i<5;i++)piece(.21,1.86+.12*Math.sin(i),-5.51+.29*i,.03,.48,.25,i%2?ivory:'#c1ced1');

  // Foyer service recess, distinct from the private upstairs kitchen.
  const enamel='#ecebe3',steel='#999f9e',work='#696963';
  const [cx,cz,cw,cd]=counter;
  barrier(cx,cz,cw,cd,.94);
  piece(.39,.06,cz,.55,.12,cd,work);
  piece(.40,.5,cz,.60,.76,cd,enamel);
  piece(.12,1.28,cz,.04,.68,cd,'#d4d0bc');
  piece(.33,2.37,cz,.45,1.5,cd,enamel);
  for(let j=0;j<4;j++){
    const z=cz+(j-1.5)*.7;
    piece(.715,.5,z,.03,.746,.689,enamel);
    piece(.57,2.37,z,.03,1.48,.689,cream);
    piece(.75,.78,z,.048,.027,.23,steel);
  }
  // Split counter leaves a bowl recess. One face per slab.
  piece(.47,.91,cz-.5,.73,.06,1.8,work);
  piece(.47,.91,cz+1.2,.73,.06,.4,work);
  for(const x of [.19,.75])piece(x,.91,cz+.7,.17,.06,.6,work);
  piece(.47,.886,cz+.7,.39,.012,.6,steel);
  piece(.205,1.09,cz+.7,.038,.30,.038,steel);
  piece(.32,1.24,cz+.7,.26,.035,.038,steel);
  piece(.45,1.20,cz+.7,.036,.08,.038,steel);
  piece(.49,1.11,cz-.83,.43,.34,.53,enamel);
  piece(.71,1.11,cz-.86,.014,.25,.38,iron);
  // Opposite bookcase in the parish's view toward the courtyard.
  barrier(5.84,-7.57,.43,2.12,2.46);
  piece(6.03,1.23,-7.57,.05,2.46,2.12,cream);
  for(const z of [-8.61,-6.53])piece(5.84,1.23,z,.43,2.46,.04,cream);
  for(let j=0;j<=6;j++){
    piece(5.84,.04+.4*j,-7.57,.43,.04,2.04,cream);
    if(j===6)break;
    for(let k=0;k<16;k++){
      const h=.25+.026*((j+3*k)%5);
      piece(5.82,.06+j*.4+h/2,-8.51+k*.125,.32,h,.115,[blue,wine,oak,ivory][(k+j)%4]);
    }
  }
  // Golden organ case and three banks of pipes.
  // Raised outer towers and lower, arched central pipe field.
  const honey='#ca8840',pipe='#d9d1bf';
  piece(-5.5,1.30,-1,1.35,2.60,1.1,oak,0,true);
  barrier(-5.5,-1.685,1.16,.26,1.11);
  for(const sign of [-1,1]){
    piece(-5.5+sign*.462,2.81,-1,.426,.42,1.1,honey);
    piece(-5.5+sign*.462,3.045,-1,.482,.05,1.16,honey);
    for(const dx of [.235,.646])piece(-5.5+sign*dx,2.05,-1.62,.04,1.9,.14,honey);
  }
  piece(-5.5,2.63,-1.04,.49,.06,1.08,honey);
  for(let i=-10;i<=10;i++){
    const n=Math.abs(i),h=n<4?1.19-.013*i*i:1.32+.055*(n-4);
    const x=-5.5+(n<4?i*.059:Math.sign(i)*(.282+.052*(n-4)));
    piece(x,1.18+h/2,-1.58,.043,h,.054,pipe);
    piece(x,1.38,-1.611,.034,.024,.009,iron);
  }
  piece(-5.5,1.997,-1.646,1.29,.019,.014,honey);
  piece(-5.5,1.198,-1.646,.37,.208,.034,honey);
  piece(-5.5,1.04,-1.66,1.16,.07,.31,cream);
  for(let i=-8;i<=8;i++)if(i%3)piece(-5.5+i*.06,1.09,-1.68,.027,.035,.14,iron);
  // Parish organ view. The bench is on the keyboard side and uses the
  // same indoor stand-up route as the nave seats.
  const [bx,bz,bw,bd]=organBench;
  piece(bx,.48,bz,bw,.08,bd,oak);
  for(const sign of [-1,1])piece(bx+sign*.4,.22,bz,.065,.44,.32,oak);
  piece(bx,.17,bz,.77,.07,.05,'#99602e');
  barrier(bx,bz,bw,bd,.52);
  const [bu,bv]=world(bx,bz);
  addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(bw/2.78,1,1)).setPosition(bu,base,bv),offset,nave);
  barrier(altar[0],altar[1],altar[2],altar[3],1.1);
  piece(-3.2,.49,-16.55,1.56,.98,.64,'#bca992');
  piece(-3.2,1.03,-16.55,2.45,.14,.85,cream);
  for(const z of [-16.95,-16.15])piece(-3.2,.94,z,2.46,.29,.035,cream);
  // A shallow hem below the altar linen and dark candle feet.
  for(let i=0;i<49;i++)piece(-4.4+i*.05,.782,-16.15,.046,.027,.021,ivory);
  for(const x of [-4.14,-3.94,-3.74]){
    piece(x,1.115,-16.55,.114,.03,.114,iron);
    piece(x,1.27,-16.55,.06,.28,.06,cream);
    const flame=mesh(root,x,1.443,-16.55,.022,.066,.022,'#ffc368');
    flame.material.emissive.setHex(0xffa13d);
  }
  // Original geometric colour studies, not reproductions of the panels.
  for(const n of [-1,0,1]){
    const x=-3.2+n*1.81,w=n?1.33:2.23;
    piece(x,1.94,-18.83,w,2.24,.12,'#673a29');
    piece(x,1.94,-18.75,w-.17,2.05,.05,n?'#473738':'#b06138');
    for(let k=-2;k<=2;k++)mesh(root,x+k*w*.127,1.9+.18*Math.cos(k),-18.69,w*.11,1.07+.19*k,.04,
      [wine,'#b78852',gold,'#456657','#805643'][k+2]).rotation.z=k*.11;
  }
  for(const [lamp,[x,y,z]] of lamps.entries()){
    const light=new T.PointLight(0xffe4bd,24,8,2);light.position.set(x,y,z);
    light.userData={componentId:id+'/lamp'+lamp,lightSource:true,groupId:id};
    root.add(light);
    for(const dx of (x>0?[-.35,.35]:[-1.5,0,1.5]))for(const dz of (x>0?[-.26,.26]:[-1.5,1.5])){
      const m=mesh(root,x+dx,3.48,z+dz,.21,.05,.21,'#fff9ed');m.material.emissive.setHex(0xffebbc);
    }
  }
  // Batch fixed decorative pieces by finish. Moving leaves keep their own transforms.
  const batches=new Map();
  for(const m of root.children)if(m.isMesh&&!m.material.map){
    if(!batches.has(m.material))batches.set(m.material,[]);
    batches.get(m.material).push(m);
  }
  for(const [material,items] of batches){
    if(items.length<2)continue;
    const batch=new T.InstancedMesh(cube,material,items.length);
    batch.userData=items[0].userData;batch.receiveShadow=true;
    items.forEach((m,i)=>{m.updateMatrix();batch.setMatrixAt(i,m.matrix);root.remove(m)});
    root.add(batch);
  }
  parent.addEventListener('removed',()=>{
    for(const m of materials.values()){m.map?.dispose();m.dispose()}
  });
}
