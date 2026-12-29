// Playable reception spaces in the game. The façades supply the real sill,
// address and glass dimensions. No private floors or tenant layouts.
import {Group,PointLight} from 'three';
import {G} from '../core.js';
import {box,createStore,createSolids} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {sheet} from './glazing.js';

export function officePair(parent,entry,floor,third){
  const twin=entry.officeTwin,half=twin?.half??(third ? .96:1.15),height=twin?.height??(third?3.105:3.37);
  const axes=twin?[0,twin.v]:[0];
  const frame=third?'#384449':'#bcd1d5',pull=third?'#ccb495':'#fff0cf';
  const pair=new Group();
  pair.position.set(entry.x,floor,entry.z);
  pair.rotation.y=entry.normal-Math.PI/2;
  pair.name=entry.id+' entrance';
  for(const axis of axes)for(const sign of [-1,1]){
    const hinge=new Group(),kit=miniature(),glass=miniature();
    hinge.position.z=axis+sign*half;
    pair.add(hinge);
    const mid=-sign*half/2;
    for(const edge of [-1,1]){
      kit.box(frame,0,height/2,mid+edge*(half/2-.027),.09,height,.05);
      kit.box(frame,0,height/2+edge*(height/2-.051),mid,.09,.1,half-.006);
      const handle=-sign*(half-(twin? .08:.16));
      kit.box(twin?'#d6d4cf':pull,edge*.14,twin?height/2:1.14,handle,.045,twin?height-.26:.85,.045);
      for(const y of [.77,1.51])kit.box(frame,edge*.075,y,handle,.15,.04,.04);
    }
    if(twin){
      kit.box('#918f8c',0,.16,mid,.096,.17,half-.1);
      kit.box('#cedbdb',0,1.03,mid,.032,.06,half-.1);
    }
    const mesh=kit.mesh(hinge);
    mesh.userData.detailTier=1;
    glass.surface(1,1,(u,v)=>[0,(twin? .245:.1)+(height-(twin? .345:.2))*v,mid+(u-.5)*(half-.1),'#92b9c4'],false);
    const pane=sheet(glass,hinge,[{id:(axis?twin.id:entry.id)+'/leaf/'+sign,glass:true,lightSource:false,
      first:0,count:6,collision:'moving-leaf',estimated:true}]);
    pane.userData.glazing.evidence=entry.id;
    pane.userData.detailTier=1;
  }
  // Visible through the fixed lites even with no pilot visit. The district
  // owns this mesh alongside the two hinges. A visit owns only its contacts.
  const fitted=third?fitReception(pair,half,height,true):foundryReception(pair,half,height,axes);
  parent.add(pair);
  {
    const covers=G.sys.rainCovers??=new Map();
    covers.set(pair,[{x:-4,z:twin?-1:0,w:8,t:twin?10:8,bottom:-.12,top:3.75}]);
    parent.addEventListener('removed',function release(){
      parent.removeEventListener('removed',release);
      covers.delete(pair);
    });
  }
  // Bind each mounted pair to its own room. Re-streaming the block cannot
  // redirect the old room's release callback to a new pair.
  return {...entry,length:2*half,officeLobby:true,y:floor,glazedEntry:true,
    createLobby:(origin,y,site,yaw)=>reception(origin,y,site,yaw,pair,half,height,third,fitted,axes)};
}

function fitReception(group,half,height,third){
  const kit=miniature(),blocks=[];
  const wood=third?'#aa744d':'#6c473b',stone=third?'#dfd8c9':'#bebcb7';
  const accent=third?'#236f68':'#984936',ink='#28373e',cream='#fff0d3';
  function piece(color,u,y,v,w,h,d){
    if(color)kit.box(color,u,y,v,w,h,d);
    blocks.push([u,y,v,w,h,d]);
  }
  const H=3.75;
  const lenses=third?miniature():null,fixtures=[];
  kit.box(stone,-4,-.06,0,8,.12,8);
  piece(cream,-4,H+.06,0,8,.12,8);
  piece(wood,-8,H/2,0,.16,H,8);
  for(const s of [-1,1]){
    piece(stone,-4,H/2,s*4,8,H,.16);
    piece(third?null:ink,-.08,H/2,s*(4+half)/2,.14,H,4-half);
    for(let j=0;j<4;j++){
      const x=-1-j*1.9,z=s*1.75;
      if(!third){kit.box(cream,x,H-.045,z,1.38,.08,.18);continue}
      kit.box(ink,x,H-.04,z,1.38,.08,.18);
      lenses.box(cream,x,H-.09,z,1.31,.02,.13);
      const id='sf-third-1515/lobby/'+s+'/'+j;
      fixtures.push({id,glass:false,lightSource:true,scope:'indoor',kind:'lamp',
        control:'always',color:cream,position:[x,H-.1,z],estimated:true});
      // Two local light pools for the entrance and the service counter.
      if(j===(s<0?1:2)){
        const light=new PointLight(cream,15,5,2);
        light.name=id;light.position.set(x,H-.14,z);group.add(light);
      }
    }
  }
  if(third){
    const strip=lenses.mesh(group);
    strip.material.emissive.set(cream);strip.material.emissiveIntensity=1.2;
    strip.userData.lightSource=true;strip.userData.components=fixtures;
    strip.userData.detailTier=1;
  }
  piece(third?null:ink,-.08,(H+height)/2,0,.14,H-height,2*half);
  // Fluted back wall, inlaid relief of the bay, reception counter and bench.
  for(let j=-22;j<=22;j++)kit.box(wood,-7.88,1.87,j*.17,.09,3.74,.075);
  if(!third)kit.box(ink,-7.79,2.14,0,.09,1.68,4.44);
  if(!third)for(let j=-18;j<=18;j++){
    const h=.49+.22*Math.cos(j*.35)+.14*Math.sin(j*.74);
    kit.box(j%4?accent:cream,-7.72,1.57+h/2,j*.11,.06,h,.09);
  }
  piece(wood,-5.7,.51,.52,.93,1.02,3.4);
  piece(cream,-5.7,1.06,.52,1.02,.08,3.54);
  kit.box(ink,-5.7,1.28,1.21,.09,.36,.6);
  piece(wood,-3,.23,-3.37,2.78,.46,.85);
  if(third){
    piece(accent,-3,.54,-3.37,2.76,.16,.82);
    piece(accent,-3,.865,-3.74,2.77,.49,.16);
  }else{
    kit.box(accent,-3,.54,-3.37,2.76,.16,.82);
    kit.box(accent,-3,.82,-3.74,2.77,.58,.16);
  }
  for(const u of [-6.65,-2.1]){
    piece(ink,u,.34,3.25,.68,.68,.68);
    for(let i=0;i<9;i++)kit.box(i%2?'#477652':'#659461',u+.24*Math.cos(i*2),.96+i*.045,
      3.25+.24*Math.sin(i*2),.12,.65+i*.09,.13);
  }
  return {mesh:kit.mesh(group),blocks};
}

// Foundry Square IV's photographed lobby, fitted to the existing game bay.
// Manager gallery 191749469 and 192140270. Furniture offsets estimated.
// u points outside, v follows the glazing. The facade owns every pane.
function foundryReception(group,half,height,axes){
  const dual=axes.length===2,low=dual?-6:-4,span=4-low,mid=(4+low)/2;
  const kit=miniature(),lights=miniature(),blocks=[],seats=[],H=3.75;
  const metal='#afb6b7',ink='#40444a',warm='#fff2cf';
  const contact=(x,y,z,w,h,d)=>blocks.push([x,y,z,w,h,d]);
  // Stone joints and the flush entrance mat are part of the slab itself.
  for(let i=0;i<8;i++)for(let j=low+4;j<8;j++){
    const mat=i<2&&axes.some(axis=>Math.abs(j-3.5-axis)<2);
    kit.box(mat?'#34353b':(i+j)%2?'#56504c':'#5b5551',-i-.5,-.06,j-3.5,1,.12,1);
  }
  kit.box('#e8e2d7',-4,H+.06,mid,8,.12,span);
  contact(-4,H+.06,mid,8,.12,span);
  kit.box('#bebfb0',-7.99,H/2,mid,.14,H,span-.16);
  contact(-7.99,H/2,mid,.14,H,span-.16);
  for(const side of [-1,1]){
    const wall=side<0?low:4;
    kit.box(side<0?'#814431':'#d7d1c5',-4,H/2,wall,8,H,.16);
    contact(-4,H/2,wall,8,H,.16);
    // Suspended louvres, slim carriers and warm pendant lights.
    for(let i=0;i<11;i++)kit.box('#727372',-4,3.58,side*(1.59+i*.105),6.8,.065,.056);
    for(let i=0;i<4;i++){
      const x=-1.55-i*1.63,z=side*1.34;
      kit.box(ink,x,3.63,side*2.12,.06,.06,1.72);
      kit.rod(ink,[x,H,z],[x,3.17,z],.015);
      kit.box(metal,x,3.18,z,.32,.1,.32);
      lights.box(warm,x,3.116,z,.29,.03,.29);
    }
  }
  let start=low;
  for(const v of axes.slice().reverse()){
    contact(-.045,H/2,(start+v-half)/2,.09,H,v-half-start);
    contact(-.045,(H+height)/2,v,.09,H-height,2*half);
    start=v+half;
  }
  contact(-.045,H/2,(start+4)/2,.09,H,4-start);
  for(let j=0;j<8;j++)for(let k=0;k<3;k++)
    kit.box(j%2?'#96503a':'#904b38',-j-.5,.625+k*1.25,low+.098,.989,1.236,.036);
  // Brushed metal curved desk with a recessed plinth and narrow top.
  const desk=-2.37;
  for(let i=0;i<7;i++){
    const x=desk+(i-3)*.32,front=-1.47-.058*(i-3)**2,d=front+2.95,z=front-d/2;
    kit.box(ink,x,.1,z,.32,.2,d-.09);
    kit.box(i%2?'#b2b6ba':'#bec0c1',x,.61,z,.32,.82,d-.04);
    kit.box('#e9e5dc',x,1.055,z,.32,.07,d);
    contact(x,.545,z,.32,1.09,d);
  }
  kit.box(ink,desk,1.19,-2.24,.08,.2,.08);
  kit.box(ink,desk,1.38,-2.24,.47,.28,.05);
  contact(desk,1.305,-2.24,.47,.43,.08);
  // Four red lounge chairs flank the pedestal table on green carpet.
  // Centre the loose seating between the two through paths.
  const table=dual?-2.04:-2.21;
  kit.box('#536445',-5.77,.009,table,3.24,.018,3.27);
  for(const side of [-1,1])for(const x of [-6.47,-5.07]){
    const z=table+side*(dual?1.07:1.20);
    kit.box(ink,x,.12,z,.55,.2,.55);
    kit.box('#b01d39',x,.31,z,.92,.21,.84);
    kit.box('#dd2544',x,.456,z,.85,.1,.72);
    kit.box('#c41b37',x,.655,z+side*.35,.92,.52,.14);
    contact(x,.253,z,.92,.506,.84);
    contact(x,.71,z+side*.35,.92,.409,.14);
    seats.push({x,y:0,z:z-side*.09,yaw:side<0?0:Math.PI,width:.85,height:.506});
  }
  kit.rod(metal,[-5.77,.02,table],[-5.77,.46,table],.065);
  kit.rod('#efebe3',[-5.77,.46,table],[-5.77,.51,table],.44);
  contact(-5.77,.255,table,.88,.51,.88);
  const strip=lights.mesh(group);
  strip.material.emissive.set(warm);strip.material.emissiveIntensity=1.2;
  strip.userData.lightSource=true;strip.userData.detailTier=1;
  strip.userData.components=[-1,1].flatMap(side=>[0,1,2,3].map(i=>({
    id:'sf-foundry-iv/lobby/'+side+'/'+i,glass:false,lightSource:true,scope:'indoor',
    kind:'lamp',control:'always',color:warm,position:[-1.55-i*1.63,3.116,side*1.34],estimated:true
  })));
  return {mesh:kit.mesh(group),blocks,seats,mid,span,low};
}

function reception(origin,floor,site,yaw,pair,half,height,third,fitted,axes){
  const group=new Group(),store=createStore();
  const [x,z]=site(0),base=origin.y+floor;
  group.position.set(origin.x+x,base,origin.z+z);
  group.rotation.y=yaw;
  group.name=pair.name+' · Lobby';
  const {blocks}=fitted;
  for(const [u,y,v,w,h,d] of blocks){
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,base+y-h/2,base+y+h/2,'smooth'));
  }
  {
    const [a,b]=site(-4,fitted.mid??0);
    store.add(box(origin.x+a,origin.z+b,4,(fitted.span??8)/2,yaw,base-.12,base,'floor',{noGrip:true}));
  }
  let travel=0;
  const contacts=axes.flatMap(axis=>[-1,1].map(sign=>{
    const [a,b]=site(0,axis+sign*half/2);
    return store.add(box(origin.x+a,origin.z+b,.047,half/2,
      yaw,base,base+height,'smooth',{noGrip:true,sweepRadius:2.6}));
  }));
  function setEntranceProgress(t){
    travel=t;
    contacts.forEach((q,i)=>{
      const sign=i%2?1:-1,angle=sign*t*Math.PI/2;
      pair.children[i].rotation.y=angle;
      q.c=Math.cos(yaw+angle);q.s=Math.sin(yaw+angle);
      const [a,b]=site(-sign*Math.sin(angle)*half/2,axes[i>>1]+sign*half*(1-Math.cos(angle)/2));
      q.x=origin.x+a;q.z=origin.z+b;
    });
  }

  return {group,store,floor,roomName:()=>third?'1515 Third · Lobby':'500 Howard · Lobby',
    ...officeMap(base,half,height,blocks,()=>travel,fitted.seats,axes,fitted.low),
    ...(axes.length===2?{
      contains:(u,v)=>v>=fitted.low-.1&&v<=4.1,
      sillDistance:v=>Math.min(Math.abs(v),Math.abs(v-axes[1]))
    }:{}),
    solids:createSolids([store]),floorAt:()=>floor,sweepEntry:true,
    setEntranceProgress,bindShopDoor:()=>()=>setEntranceProgress(0),
    dispose(){group.removeFromParent()}};
}

// Only the playable arrival bay. No implied access to tenant floors.
function officeMap(base,half,height,blocks,travel,chairs,axes,low=-4){
  const building=chairs?'sf-foundry-iv':'sf-third-1515';
  const plans=[{building,id:'G',floorLabel:'G',revision:axes.length===2?3:2,y:0,
    estimated:true,partial:true,source:chairs?
      'https://500howard.buildingengines.com/geofire/BDPW?conid=2520978593&id_client_site_rel=0&id_site=145755250':
      'https://rmw.com/projects/uber-hq/',
    rooms:[{id:'reception',name:'Lobby',kind:'room',x:low,z:0,w:4-low,d:8}],
    features:[{id:building,kind:'exit',name:chairs?'Foundry Square':'Third Street',x:0,z:0,
      outdoors:true,publicEntry:true,to:[]}],
    doors:[[0,0,2*half,0]],footprints:[],furniture:[],
    windows:[]}]; // The map's fixed z=-1 window strip is outside this room.
  if(chairs){
    const f=plans[0];
    f.glazingLines=[[half,0,4,0]];
    if(axes.length===2){
      const x=axes[1];
      f.glazingLines.push([low,0,x-half,0],[x+half,0,-half,0]);
      f.features.push({...f.features[0],id:building+'-return',x});
      f.doors.push([x,0,half*2,0]);
    }else f.glazingLines.push([low,0,-half,0]);
    plans[0].features.push({id:'desk',kind:'desk',name:'Reception',x:-.8,z:2.37,to:[]},
      {id:'lounge',kind:'seat',name:'Lounge',x:-.08,z:5.77,to:[]});
  }
  const fixed=blocks.map(([u,y,v,w,h,d])=>[v,y-h/2,-u,d,h,w]);
  // One footprint per furniture base. The counter top and cushion
  // occupy the same map area as their supports.
  for(const [x,y,z,w,h,d] of fixed){
    if(y>.001||h>1.2)continue;
    const a=w/2,b=d/2;
    plans[0].footprints.push({kind:'furniture',points:[[x-a,z-b],[x+a,z-b],[x+a,z+b],[x-a,z+b]]});
  }
  function obstacles(t){
    const rows=fixed.slice(),c=Math.cos(t*Math.PI/2),s=Math.sin(t*Math.PI/2),step=half/8;
    for(const axis of axes)for(const side of [-1,1])for(let i=0;i<8;i++){
      const r=(i+.5)*step;
      rows.push([axis+side*(half-r*c),0,r*s,c*step+s*.094,height,s*step+c*.094]);
    }
    return rows;
  }
  return {seats:chairs??[{x:-3,y:0,z:-3.075,yaw:0,width:2.76,height:.62}],
    mapAt(u,v,y){
    if(u>0||u< -8||v<low||v>4||y<base-.15||y>=base+3.75)return;
    return {name:chairs?'Anthropic':'1515 Third',plans,id:'G',room:'Lobby',x:v,z:-u,
      obstacles:obstacles(travel()),reviewObstacles:()=>obstacles(1)};
  }};
}
