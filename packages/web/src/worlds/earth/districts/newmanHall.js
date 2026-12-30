// Newman Hall, 2700 Dwight. Plan © OpenStreetMap contributors, ODbL, way 195245479 v2.
// Parish history (Tom Beil), contact and liturgy photographs. Fitted dimensions,
// not a measured plan. No reproduction of Stephen De Staebler's sculpture.
import * as T from 'three';
import {roomContains} from '../../../maps/submaps/access.js';
import {G,C} from '../../../core.js';
import {addBench} from '../benches.js';
import {entryMark} from '../../../maps/submaps/entryMark.js';
import {miniature} from './miniatures.js';
import {box,createStore} from '../../../mechanics/climb/solids.js';
import {handmade} from './handmade.js';

export const newmanRing=[[359.76,763.85],[356.99,723.39],[385.15,721.45],[385.72,729.66],[415.27,727.63],[414.02,709.48],[427.47,708.55],[427.62,710.84],[429.62,710.7],[431.77,741.91],[418.11,742.85],[417.91,739.94],[416.85,740.02],[416.88,740.54],[404.94,741.37],[404.9,740.68],[403.11,740.8],[402.84,736.84],[395.35,737.35],[395.75,743.15],[387.11,743.74],[388.36,761.89]];
const yaw=.0687,c=Math.cos(yaw),s=Math.sin(yaw),X=356.99,Z=723.39;
export const point=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
const revision='newman-813';
const gate=34,sill=8.23,level=3.42;
export default {ring:newmanRing,walkMap(ctx,x,z){
  const [a,b]=point(gate,sill);
  entryMark(ctx,x+a,z+b,-yaw,Math.hypot(ctx.getTransform().a,ctx.getTransform().b)||1);
}};
export function matchesNewman(h,inside,dx=0,dz=0){
  const x=h.x-dx,z=h.z-dz;
  if(x<355||x>433||z<707||z>765||!h.rim?.[0])return false;
  return [[13,7],[13,32],[33,12],[65,5]].every(([u,v])=>{
    const [a,b]=point(u,v);
    return inside(a+dx,b+dz,h.rim[0]);
  });
}
// The reviewed host clears the public store BEFORE asking for a rebuild.
const activeHall=new WeakMap();
export function mount(node,ground,origin,solids,cx,cz,retire,coarse){
  const dx=cx-X,dz=cz-Z;
  if(!node.parent){
    const attached=()=>{
      node.removeEventListener('added',attached);
      mount(node,ground,origin,solids,cx,cz,retire,coarse);
    };
    node.addEventListener('added',attached);
    return;
  }
  const districtRoot=node.parent;
  if(!districtRoot.parent||districtRoot.parent!==G.three.scene){
    // A preloaded district can be linked to its scene after the landmark.
    node.userData.animateHall=()=>{
      if(node.parent===districtRoot&&districtRoot.parent===G.three.scene)
        mount(node,ground,origin,solids,cx,cz,retire,coarse);
    };
    return;
  }
  const prior=activeHall.get(node);
  const candidate=new T.Group(),pending=[],contacts=[];
  let live=false;
  const publish=items=>{
    solids.clear();
    for(const item of items)solids.add(item);
  };
  const store={add(q){
    contacts.push(q);
    if(live)solids.add(q);
    return q;
  }};
  const data=candidate.userData;
  const offset={x:origin.x+dx,y:origin.y,z:origin.z+dz};
  let art;
  try{
    candidate.position.set(dx,0,dz);
    art=newman(candidate,(x,z)=>ground(x+dx,z+dz),offset,store,pending);
    if(coarse)art.traverse(m=>m.castShadow=false);
    if(node.parent!==districtRoot||districtRoot.parent!==G.three.scene)throw new Error('Newman owner detached');
    node.add(candidate);
    candidate.updateMatrixWorld(true);
    for(const [matrix,room] of pending)addBench(candidate,matrix,offset,room);
    (G.sys.rainCovers??=new Map()).set(art,data.covers);
    publish(contacts);
  }catch(err){
    if(art)G.sys.rainCovers?.delete(art);
    retire(candidate);
    if(!prior)throw err;
    publish(prior.contacts);
    console.warn('Retaining prior Newman Hall',err);
    return;
  }
  live=true;
  const release=()=>{
    live=false;
    G.sys.rainCovers?.delete(art);
    node.removeEventListener('removed',release);
    districtRoot.removeEventListener('removed',release);
    if(!node.parent||!districtRoot.parent){
      solids.clear();
      node.userData.newmanReady=false;
      node.userData.animateHall=()=>{
        if(node.parent===districtRoot&&districtRoot.parent===G.three.scene)
          mount(node,ground,origin,solids,cx,cz,retire,coarse);
      };
    }
    activeHall.delete(node);
    retire(candidate);
  };
  prior?.release();
  activeHall.set(node,{contacts,release});
  node.addEventListener('removed',release);
  districtRoot.addEventListener('removed',release);
  Object.assign(node.userData,handmade,{climb:solids,newmanReady:data.newmanReady,
    mapAt:(...args)=>live&&node.parent?data.mapAt(...args):undefined,
    animateHall(x,z,n){
      if(!live||!node.parent)return;
      data.newman(x-dx,z-dz,n);
      node.userData.newmanReady=data.newmanReady;
    }});
}
export function newman(parent,ground,offset,store=createStore(),pending=[]){
  const at=(u,v)=>{
    const h=ground(...point(u,v));
    if(!Number.isFinite(h))throw new Error('Newman terrain unavailable');
    return h;
  };
  // The east wing rises toward the uphill side of the lot. Sample again
  // when the reviewed owner rebuilds its contacts after a terrain change.
  const bands=[[0,28.23,0,40.55],[28.23,37.31,8.23,22.37],
    [37.31,44.82,8.23,16.56],[44.82,46.6,8.23,20.53],[46.6,58.58,8.23,21.22],
    [58.58,59.64,8.23,20.69],[59.64,73.33,8.23,23.61],
    [57.85,71.33,-9.96,8.23],[71.33,73.33,-7.67,8.23]];
  let high=-Infinity;
  for(const [a,d,e,f] of bands)for(let i=0;i<=8;i++)for(let j=0;j<=6;j++)
    high=Math.max(high,at(a+(d-a)*i/8,e+(f-e)*j/6));
  const floor=high+.17;
  const root=new T.Group(),kit=miniature(),b=kit.box,glass=[],doors=[];
  root.position.set(X,floor,Z);root.rotation.y=yaw;
  root.name='Newman Hall – Holy Spirit Parish';
  Object.assign(root.userData,handmade,{revision,way:195245479,ring:newmanRing,glass,trainingEligible:false});
  parent.add(root);
  const y=offset.y+floor,stone='#aca99f',shadow='#777673',ink='#363a40',oak='#95512f',red='#ab1927';
  function solid(u,h,v,w,t,d,a=0,more={}){
    const [x,z]=point(u,v);
    return store.add(box(offset.x+x,offset.z+z,w/2,d/2,yaw+a,y+h-t/2,y+h+t/2,'smooth',{noGrip:true,...more}));
  }
  function block(color,u,h,v,w,t,d,a=0){
    b(color,u,h,v,w,t,d,0,a);solid(u,h,v,w,t,d,a);
  }
  const panes=miniature();
  function pane(id,u,h,v,w,t,a=0){
    panes.box('#aec6c9',u,h,v,w,t,.035,0,a);
    solid(u,h,v,w,t,.05,a);
    glass.push({id,revision,kind:'clear',visibility:.76,transmission:.82,estimated:true,
      evidence:id.startsWith('ring')?'Parish history, glass ring':'Building01, courtyard',
      collision:'fixed solid',trainingEligible:false});
  }
  // Board ribs and lift joints continue onto the sanctuary face.
  function wall(x,z,u,v,top=10,base=-3){
    const a=Math.atan2(z-v,u-x),l=Math.hypot(u-x,v-z),h=(top+base)/2;
    block(stone,(x+u)/2,h,(z+v)/2,l,top-base,.38,a);
    const n=Math.ceil(l/.32);
    for(let i=0;i<n;i++){
      const f=(i+.5)/n;
      b(i%3?'#99958d':'#a29e95',x+(u-x)*f,h,z+(v-z)*f,.055,top-base,.44,0,a);
    }
    for(let j=3.25;j<top;j+=3.25)if(j>base)b(shadow,(x+u)/2,j,(z+v)/2,l,.035,.45,0,a);
  }
  block('#786457',14.115,-.24,11.185,28.23,.48,22.37);
  block('#786457',14.33,-.24,31.46,28.66,.48,18.18);

  wall(0,0,28.23,0);wall(0,0,0,40.55);wall(0,40.55,28.66,40.55);
  wall(28.23,0,28.23,11.5);wall(28.23,11.5,28.23,15.5,10,3.4);
  wall(28.23,15.5,28.66,40.55);
  wall(28.32,22.37,37.31,22.37,7);wall(37.31,15,37.31,22.37,7);
  for(const v of [5,19,34])wall(.1,v,-.67,v,11.35);
  // Keep the folded exterior. Its west end is reached from the foyer.
  const wing=[[37.31,8.23],...newmanRing.slice(4,19).map(p=>local(...p))];
  wall(37.31,sill,49.4,sill,7,-5);
  for(const [a,d] of [[49.4,54],[54,57.85]]){
    wall(a,sill,d,sill,1.1,-5);
    wall(a,sill,d,sill,level+1.1,2.65);
    wall(a,sill,d,sill,7,level+2.65);
    for(const h of [0,level]){
      pane('patio/'+a+'/'+h,(a+d)/2,h+1.875,sill,d-a,1.55);
      for(const x of [a+.06,(a+d)/2,d-.06])block(ink,x,h+1.875,sill,.09,1.55,.14);
    }
  }
  for(let i=2;i<wing.length;i++)wall(...wing[i-1],...wing[i],7,-5);
  const cap=new T.Shape(wing.map(([x,z])=>new T.Vector2(x,-z)));
  const roof=new T.Mesh(new T.ExtrudeGeometry(cap,{depth:.34,bevelEnabled:false}),new T.MeshLambertMaterial({color:stone}));
  roof.rotation.x=-Math.PI/2;roof.position.y=7;root.add(roof);
  block(stone,32.77,7.17,15.3,9.08,.34,14.14);
  block(stone,14.2,12.1,20.2,33,1.2,44);
  for(let i=0;i<54;i++)b('#918a7e',-2+i*.61,11.46,20.2,.052,.09,43.9);
  for(const x of [1,27])for(const z of [1,39])b('#868b91',x,10.75,z,.24,1.5,.24);
  for(const [i,x,z,len,a] of [[0,14.1,0,28.2,0],[1,14.3,40.55,28.6,0],[2,0,20.27,40.54,-Math.PI/2],[3,28.4,20.27,40.54,-Math.PI/2]]){
    pane('ring/'+i,x,10.75,z,len,1.5,a);
    const n=Math.round(len/2);
    for(let j=0;j<n;j++){
      const p=k=>[x+(k/n-.5)*len*Math.cos(a),10+1.5*(k%2),z-(k/n-.5)*len*Math.sin(a)];
      kit.rod(ink,p(j),p(j+1),.05);
    }
  }
  // The roof follows the actual returns. Match its contact in plan.
  for(const [a,d,e,f] of bands.slice(2))solid((a+d)/2,7.17,(e+f)/2,d-a,.34,f-e);
  const name='Newman Hall – Holy Spirit Parish';
  const plans=[0,1].map(i=>({building:'newman',id:String(i+1),floorLabel:String(i+1),
    revision:812,y:i*level,trainingEligible:false,rooms:[],doors:[],doorIds:[],
    features:[],links:[],furniture:[],glazingLines:[],footprints:[]}));
  const obstacles=[],covers=[],moving=[];
  const room=(n,id,label,a,d,e,f,kind='room')=>plans[n].rooms.push({
    id,name:label,x:a,z:e,w:d-a,d:f-e,kind});
  const door=(n,x,z,w,d,id='')=>{
    plans[n].doors.push([x,z,w,d]);plans[n].doorIds.push(id);
  };
  const mark=(n,id,kind,label,x,z,to=[])=>plans[n].features.push({id,kind,name:label,x,z,to});
  room(0,'chapel','Chapel',0,28.23,0,40.55);
  Object.assign(plans[0].rooms[0],{w:28.66,visitRings:[[[0,0],[28.23,0],[28.23,22.37],[28.66,22.37],[28.66,40.55],[0,40.55]]]});
  room(0,'foyer','Foyer',28.23,37.31,sill,22.37,'hall');
  room(1,'gallery','Gallery',28.23,37.31,sill,22.37,'hall');
  function registerEntry(){
    door(0,gate,sill,2.4,0,'newman-dwight');
  plans[0].features.push({id:'newman-dwight',kind:'exit',name:'Dwight Way court',x:gate,z:sill,
    publicEntry:true,outdoors:true,to:[]});
    plans[0].revision=813;
    parent.userData.newmanReady=true;
  }
  door(0,28.23,13.5,0,4);
  plans[0].glazingLines.push([28.5,sill,32.8,sill],[35.2,sill,37.15,sill]);
  plans[1].glazingLines.push([28.33,sill,37.27,sill]);
  // Survey bands use south-positive local v. Keep the entire upper
  // flight void free of floor contacts, even at the ends.
  function slab(n,a,d,e,f){
    const h=n*level,t=n ? .24 : .48;
    block(n?'#b29570':'#958c7e',(a+d)/2,h-t/2,(e+f)/2,d-a,t,f-e);
  }
  for(const [a,d,e,f] of bands.slice(1)){
    slab(0,a,d,e,f);
    if(a>=37.31&&a<47){
      if(d>47)slab(1,47,d,e,11.45);
      if(a<39)slab(1,a,39,e,11.45);
      slab(1,a,d,11.45,f);
    }else slab(1,a,d,e,f);
  }
  for(const [a,d,e,f] of bands)covers.push({x:(a+d)/2,z:(e+f)/2,w:d-a,t:f-e,bottom:-.48,top:a===0?11.5:7});
  covers.push({x:37,z:7.265,w:17.4,t:1.93,bottom:-.45,top:3.2});
  parent.userData.covers=covers;
  // The existing chapel-height return separates the gallery upstairs.
  function divider(n,x,z,w,d){
    const bottom=n*level,h=n?7-level:level-.24;
    block('#d4c7ad',x,bottom+h/2,z,w,h,d);
    obstacles.push([x,bottom,z,w,h,d]);
    const l=x-w/2,r=x+w/2,u=z-d/2,v=z+d/2;
    plans[n].footprints.push({kind:'partition',points:[[l,u],[r,u],[r,v],[l,v]]});
  }
  function opening(n,vertical,pos,a,d,mid,redFrame=false){
    const put=(u,h,w,t,colour)=>{
      const x=vertical?pos:u,z=vertical?u:pos;
      block(colour,x,n*level+h,z,vertical?.16:w,t,vertical?w:.16);
    };
    for(const [l,r] of [[a,mid-.9],[mid+.9,d]]){
      if(r-l>.001)divider(n,vertical?pos:(l+r)/2,vertical?(l+r)/2:pos,vertical?.14:r-l,vertical?r-l:.14);
    }
    const height=n?7-level:level-.24;
    put(mid,(height+2.4)/2,1.8,height-2.4,stone);
    for(const side of [-1,1]){
      put(mid+side*.86,1.2,.08,2.4,redFrame?red:oak);
      const u=mid+side*.86;
      obstacles.push([vertical?pos:u,n*level,vertical?u:pos,vertical?.16:.08,2.4,vertical?.08:.16]);
    }
    door(n,vertical?pos:mid,vertical?mid:pos,vertical?0:1.64,vertical?1.64:0);
  }
  function fixture(n,x,z,w,d,h,col){
    const base=n*level;
    block(col,x,base+h/2,z,w,h,d);
    plans[n].furniture.push([x,z,w,d]);obstacles.push([x,base,z,w,h,d]);
  }
  function lamp(n,x,z){
    const h=n?6.965:3.145;
    b('#f4e6b5',x,h,z,1.2,.07,.38);
  }
  function bench(n,x,z,w,a=0){
    const base=n*level;
    block(oak,x,base+.46,z,w,.12,.55,a);
    block('#763d26',x-.26*Math.sin(a),base+.76,z-.26*Math.cos(a),w,.51,.09,a);
    for(const i of [-1,1])b(oak,x+i*w*.41*Math.cos(a),base+.2,z-i*w*.41*Math.sin(a),.11,.4,.47,0,a);
    const [px,pz]=point(x,z);
    const transform=new T.Matrix4().makeRotationY(yaw+a).scale(new T.Vector3(w/2.78,1,1));
    transform.setPosition(px,floor+base,pz);
    pending.push([transform,{get inside(){
      const seated=G.player?.seat,p=seated?.bench?seated:G.player?.pos;
      if(!p||Math.abs(p.y-y-base)>.21)return false;
      const [u,v]=local(p.x-offset.x,p.z-offset.z);
      const across=(u-x)*Math.cos(a)-(v-z)*Math.sin(a),front=(u-x)*Math.sin(a)+(v-z)*Math.cos(a);
      return Math.abs(across)<w/2-.1&&(seated?.bench?Math.abs(front)<.05:front>.69&&front<1.04);
    }}]);
    // Short projected strips keep the splayed side aisles clear.
    for(let i=0;i<8;i++){
      const q=w*((i+.5)/8-.5),u=x+q*Math.cos(a),v=z-q*Math.sin(a);
      obstacles.push([u,base,v,w/8+.04,1.02,.64]);
      plans[n].furniture.push([u,v,w/8,.58]);
    }
  }
  
  obstacles.push([28.23,0,5.75,.38,10,11.5],[28.23,3.4,13.5,.38,6.6,4],
    [28.29,0,18.935,.38,10,6.87],[37.31,0,18.685,.38,7,7.37]);
  for(let n=0;n<2;n++){
    plans[n].glazingLines.push([49.4,sill,54,sill],[54,sill,57.85,sill]);
    room(n,'west','West landing',37.31,39,sill,11.45);
    room(n,'cross','Parish corridor',37.31,73.33,11.45,15,'hall');
    room(n,'east','East landing',47,49.4,sill,11.45);
    room(n,'turn','South return',37.31,44.82,15,16.56);
    room(n,'stairs','Parish stair',39,47,sill,11.45,'stairs');
    room(n,'north','North corridor',62.6,65.3,-9.96,11.45,'hall');
    door(n,37.31,13.225,0,3.55);
    mark(n,'newman-stair','stairs',n?'Down to foyer':'Up to gallery',n?48:38.1,9.95,[n?'1':'2']);
    divider(n,43,11.45,8,.15);
    // Guard the western end of the upper cut and eastern end below.
    divider(n,n?39:47,9.84,.14,3.22);
    divider(n,49.4,9.84,.14,3.22);
    divider(n,57.85,9.84,.14,3.22);
    lamp(n,40,13);lamp(n,57,13);lamp(n,68,13);lamp(n,64,1);
    const south=[[44.82,50.4,20.53,n?'Records':'Parish office'],
      [50.4,55.1,21.22,'Restrooms'],[55.1,59.64,20.69,n?'Study':'Kitchen'],
      [59.64,73.33,23.61,n?'Upstairs lounge':'Multiversity']];
    for(const [a,d,end,label] of south){
      const x=(a+d)/2;
      divider(n,a,(15+end)/2,.14,end-15);
      opening(n,false,15,a,d,x);
      room(n,'south-'+a,label,a,d,15,end);
      const r=plans[n].rooms.at(-1);
      if(a===44.82||a===55.1){
        const z=a===44.82?46.6:58.58;
        r.d=21.22-15;
        r.visitRings=[[[a,15],[d,15],[d,a===44.82?21.22:end],[z,a===44.82?21.22:end],
          [z,a===44.82?end:21.22],[a,a===44.82?end:21.22]]];
      }
      lamp(n,x,17);
      if(label==='Restrooms'){
        mark(n,'newman-wc-'+n,'restroom','Restrooms',x,16.3);
        fixture(n,a+.86,19.95,.7,.86,.44,'#f1eee2');
        fixture(n,d-.51,18.65,.78,1.64,.81,'#dad6c9');
        b('#708580',d-.51,n*level+.825,18.65,.56,.03,.71);
        divider(n,a+1.68,19.95,.1,2.0);
      }else{
        fixture(n,x,end-1.0,Math.min(3,d-a-1),.82,.82,oak);
        if(label==='Kitchen')b('#5c6668',x,n*level+.84,end-1,.89,.04,.58);
        if(d-a>9)for(const k of [-1,1])bench(n,x+k*3.5,18.2,3);
        else fixture(n,a+.49,17.42,.65,1.55,1.63,'#70594b');
      }
    }
    for(const [a,d,label] of [[49.4,54,n?'Patio Room':'Emmaus'],[54,57.85,n?'Storage':'Sacristy']]){
      const x=(a+d)/2;
      opening(n,false,11.45,a,d,x,n&&a===49.4);
      if(d===54)divider(n,d,9.84,.14,3.22);room(n,'inner-'+a,label,a,d,sill,11.45);
      fixture(n,x,8.93,2.25,.74,.8,oak);lamp(n,x,10);
    }
    for(const side of [-1,1]){
      const a=side<0?57.85:65.3,d=side<0?62.6:73.33;
      for(const [i,label] of (side<0?(n?['Staff room','Study room','Library']:['Mechanical','Parish records','Front office']):
        (n?['Residence','Common room','Hecker Room']:['Supplies','Counseling','Meeting room'])).entries()){
        const start=[-9.96,-3,4][i],end=i===0?-3:i===1?4:11.45;
        const mid=i===0?-5.35:(start+end)/2;
        opening(n,true,side<0?d:a,start,end,mid);
        if(i<2)divider(n,(a+d)/2,end,d-a,.14);
        else divider(n,(a+d)/2,11.45,d-a,.14);
        room(n,'north-'+side+'-'+i,label,a,d,start,end);
        if(i===0&&side>0)plans[n].rooms.at(-1).visitRings=[[[a,start],[71.33,start],[71.33,-7.67],[d,-7.67],[d,end],[a,end]]];
        fixture(n,side<0?a+.81:d-.87,mid,1.04,2.34,label==='Residence'?.54:.82,side<0?oak:'#856752');
        lamp(n,(a+d)/2,mid);
        if(side>0&&i===2)bench(n,69.2,5.1,3.15);
      }
    }

  }
  // Continuous flight over the open slot. One run, twenty rises.
  for(let j=0;j<20;j++){
    const h=level*(j+1)/20;
    b('#aca698',39.2+j*.4,h-.105,9.94,.4,.21,2.84);
    solid(39.2+j*.4,h-.105,9.94,.4,.21,2.84,0,{stair:true});
    b('#cabea5',39.025+j*.4,h+.002,9.94,.05,.004,2.82);
  }
  for(const z of [8.59,11.29]){
    kit.rod(ink,[39,1,z],[47,level+1,z],.045);
    for(let i=0;i<6;i++){
      const x=39+i*1.6,h=level*i/5;
      block(ink,x,h+.5,z,.06,1,.06);
    }
  }
  fixture(0,35.94,18.05,1.03,3.55,1.03,oak);
  bench(1,32.83,16.7,3.6);
  lamp(0,33,13);lamp(1,33,13);
  // A waiting place across from reception, facing the desk. Keep the
  // cross aisle through to the chapel clear of the seating and the queue.
  bench(0,29.34,18.46,3.12,Math.PI/2);
  const paper=['#faf0d6','#c0d3ca','#bd7760','#e6b863'];
  for(let i=0;i<4;i++){
    const z=17.14+.45*i;
    b(paper[i],35.76,1.056,z,.29,.052,.34);
    b(ink,35.67,1.084,z,.04,.004,.29);
    b('#fff5db',35.78,1.084,z,.10,.004,.16);
  }
  // Gallery discussion group. Approach either seating line from its
  // own side of the shared table. The foyer and the gallery stay distinct.
  function table(n,x,z,w,d){
    const base=n*level;
    block('#a56840',x,base+.735,z,w,.09,d);
    for(const sx of [-1,1])for(const sz of [-1,1])
      block(ink,x+sx*(w/2-.14),base+.345,z+sz*(d/2-.12),.08,.69,.08);
    plans[n].furniture.push([x,z,w,d]);
    obstacles.push([x,base,z,w,.78,d]);
    for(const k of [-1,1]){
      const u=x+k*.59;
      b(paper[k+1],u,base+.795,z,.35,.03,.26);
      b(ink,u-.12,base+.812,z,.025,.004,.25);
    }
  }
  table(1,32.83,18.82,2.96,.86);
  bench(1,32.83,20.94,3.6,Math.PI);
  lamp(1,32.83,18.82);
  // Turn the empty bench banks into paired conversation tables.
  for(const n of [0,1])for(const k of [-1,1]){
    const x=66.485+3.5*k;
    table(n,x,19.96,2.62,.74);
    bench(n,x,21.72,3,Math.PI);
    lamp(n,x,19.96);
  }
  // Coffee service on the lounge credenza, clear of the middle aisle.
  for(const k of [-1,1]){
    const x=66.485+k*1.12;
    block(ink,x,level+.86,22.61,.38,.08,.36);
    block('#858a83',x,level+1.11,22.61,.32,.42,.32);
    block(ink,x,level+1.34,22.61,.35,.04,.35);
    b('#ba9463',x,level+1.04,22.40,.055,.055,.10);
  }
  for(let i=0;i<7;i++){
    const x=65.885+i*.20;
    b('#f8ebd2',x,level+.89,22.54,.11,.14,.11);
    b('#633b27',x,level+.962,22.54,.08,.004,.08);
  }
  // Recessed gallery and two red leaves, each pivot shared with its collider.
  block(stone,37,3.91,7.4,17.4,1.42,2.2);

  pane('gallery',32.8,5.81,8.23,8.95,2.38);
  for(const x of [28.5,31.6,35.26,37.15])block(ink,x,3.5,8.23,.14,7,.18);
  for(const [x,w] of [[30.65,4.3],[36.18,1.96]])pane('court/'+x,x,1.6,8.23,w,3.2);
  for(const x of [29.5,30.6,31.7])block(red,x,1.57,8.16,1.05,3.14,.1);
  block(ink,34,2.98,8.23,2.4,.44,.18);
  // Test the lobby and court in the current shifted world frame.
  function playerLocal(){
    const p=G.player?.pos;
    return p?[...local(p.x-offset.x,p.z-offset.z),p.y-y]:[Infinity,Infinity,Infinity];
  }
  let previous=playerLocal();
  const radius=()=>G.player?.shape?.r||C.HERO_RADIUS;
  const clearAt=(u,v,q,sign)=>{
    const a=q*Math.PI/2,cs=Math.cos(a),sn=Math.sin(a);
    const across=1.2-sign*(u-gate),out=sill-v;
    return Math.hypot(Math.max(0,Math.abs(across*cs+out*sn-.6)-.6),
      Math.max(0,Math.abs(out*cs-across*sn)-.12));
  };
  let f=0,last=performance.now();
  const body=()=>Math.max(C.HERO_HEIGHT,G.player?.shape?.height||0,G.player?.shape?.h||0,G.player?.shape?.up||0);
  const intersects=(lo,hi)=>lo<=2.76+.002&&hi+body()>=-.002;
  // Bake the two fixed jambs once, even when the moving pair must wait.
  for(const side of [-1,1])block(ink,gate+side*(1.2+.06),1.6,sill,.12,3.2,.18);
  function mountPair(u,v,h){
    const overlap=intersects(h,h);
    const near=overlap&&Math.abs(u-gate)<2.8&&Math.abs(v-sill)<4;
    if(near){
      let k=40;
      while(k>=0&&Math.min(clearAt(u,v,k/40,1),clearAt(u,v,k/40,-1))<radius()+.003)k--;
      if(k<0)return false;
      f=k/40;
    }else{
      f=0;
      if(overlap&&Math.min(clearAt(u,v,f,1),clearAt(u,v,f,-1))<radius()+.003)return false;
    }
    for(const sign of [-1,1]){
    const u=gate+sign*1.2,v=sill;

    const hinge=new T.Group(),leaf=miniature();
    hinge.position.set(u,0,v);root.add(hinge);
    leaf.box(red,-sign*.6,1.38,0,1.2,2.76,.12);
    leaf.box('#bc945a',-sign*1.04,1.16,0,.045,.68,.24);
    leaf.mesh(hinge);
    const rect=[0,0,0,0,2.76,0];
    let hit;
    function pose(q){
      const turn=-sign*q*Math.PI/2,cs=Math.cos(turn),sn=Math.sin(turn);
      hinge.rotation.y=turn;
      const a=u-sign*.6*cs,d=v+sign*.6*sn;
      const [px,pz]=point(a,d);
      if(!hit)hit=store.add(box(offset.x+px,offset.z+pz,.6,.12,yaw+turn,y,y+2.76,
        'smooth',{noGrip:true,sweepRadius:2.8}));
      hit.x=offset.x+px;hit.z=offset.z+pz;
      hit.c=Math.cos(yaw+turn);hit.s=Math.sin(yaw+turn);
      rect[0]=a;rect[2]=d;rect[3]=1.2*cs+.24*Math.abs(sn);rect[5]=.24*cs+1.2*Math.abs(sn);
    }
      pose(f);moving.push(rect);doors.push(pose);
    }
    registerEntry();
    return true;
  }
  parent.userData.newmanReady=false;
  let mounted=mountPair(...previous);
  obstacles.push([14,.18,34.6,2.91,1.01,1.25]);
  plans[0].furniture.push([14,34.6,2.91,1.25]);
  // No audit-grid path through the front glass or the fixed red panels.
  obstacles.push([30.515,0,sill,4.57,3.2,.18],[36.255,0,sill,2.11,3.2,.18]);
  const liveObstacles=new Map();
  const reviewObstacles=()=>!mounted?obstacles:obstacles.concat([[32.8,0,7.63,.24,2.76,1.2],[35.2,0,7.63,.24,2.76,1.2]]);
  parent.userData.mapAt=(a,d,h)=>{
    const u=a*c-d*s,v=a*s+d*c,feet=h-floor;
    if(u<0||u>73.33||v< -9.96||v>40.55)return;
    const onFlight=u>=39&&u<=47&&v>=8.52&&v<=11.36&&Math.abs(feet-(u-39)*level/8)<.58;
    const n=feet>level/2?1:0,plan=plans[n];
    if(!onFlight&&Math.abs(feet-plan.y)>1.1)return;
    const r=plan.rooms.find(r=>roomContains(r,u,v));
    if(!r||u>71.33&&v< -7.67)return;
    if(!liveObstacles.has(mounted))liveObstacles.set(mounted,obstacles.concat(moving));
    return {name,building:'newman',id:plan.id,room:r.name,x:u,z:v,planAngle:-yaw,
      plans,obstacles:liveObstacles.get(mounted),reviewObstacles,outline:true};
  };
  // Aisles radiate from a low, plain table. No sculptural replicas.
  block('#907964',14,.09,35.7,19,.18,8);
  block('#bb9c71',14,.64,34.6,2.6,.92,1);
  b('#f0e6ce',14,1.14,34.6,2.91,.1,1.25);
  b(oak,14,6.5,40.21,.31,3.9,.21);b(oak,14,7.22,40.21,2.55,.31,.21);
  for(const x of [11.8,16.2]){
    b('#be995d',x,.86,34,.06,1.4,.06);b('#fff1c7',x,1.72,34,.12,.38,.12);
  }
  // Keep a full cross aisle at the east chapel opening. Shorter outer
  // banks with gentler rake leave a real standing strip at each row.
  for(let j=0;j<8;j++)for(const side of [-1,1])for(let k=0;k<2;k++){
    const a=-side*(k?.29:.15),x=14+side*(3.72+5.8*k),z=28-1.69*j+.76*k;
    bench(0,x,z,4.72,a);
  }
  // Chapel rear gathering space and the west wall of the upper gallery.
  for(const side of [-1,1])bench(0,14+side*6,4.1,4.2);
  block(stone,28.23,3.29,13.5,.38,.22,4);
  for(const [a,d] of [[33,13],[64,6]]){
    for(const n of [0,1]){
      const light=new T.PointLight(0xffe6bb,13,9,2);
      light.position.set(a,n*level+2.96,d);root.add(light);
    }
  }
  // End the court grade at the canopy lip. The full outward leaf sweep
  // stays on the gallery datum, including the return walk from the chapel.
  const start=at(34,-8)-floor+.09,lip=6.3,run=lip+8;
  // Vertical ends match both contact planes. Sample the base on both
  // edges as well as the centre, including the sheltered apron.
  let fill=.20;
  for(const u of [28.5,31.25,34,36.75,39.5]){
    for(let i=0;i<=16;i++)
      fill=Math.max(fill,start*(1-i/16)-at(u,-8+run*i/16)+floor+.12);
    for(const v of [lip,7.26,sill])fill=Math.max(fill,floor-at(u,v)+.12);
  }
  const angle=Math.atan2(-start,run);
  const court=new T.BoxGeometry(11,fill,run);
  court.applyMatrix4(new T.Matrix4().makeShear(0,0,0,0,0,-start/run));
  const paving=new T.Mesh(court,new T.MeshLambertMaterial({color:'#c5bdaf'}));
  paving.position.set(34,(start-fill)/2,lip-run/2);
  paving.receiveShadow=true;root.add(paving);
  solid(34,start-fill/2,lip-run/2,11,fill,run,0,{tilt:-start,thick:fill});
  for(let i=1;i<8;i++)b('#8d867b',34,start*(1-i/8)+.003,-8+run*i/8,11,.008,.033,-angle);
  const depth=8.23-lip;
  block('#b6afa2',34,-fill/2,lip+depth/2,11,fill,depth);
  b('#827d73',34,.002,lip,11,.006,.035);
  for(const u of [29.2,31,32.8,35.2,37,38.8])
    b('#91897f',u,.002,lip+depth/2,.022,.006,depth);
  b('#746c61',34,.004,8.095,2.4,.008,.12);
  for(let i=0;i<12;i++){
    const x=39.9+.29*Math.sin(i*7),z=-4+i*.87,h=at(x,z)-floor;
    for(let j=0;j<9;j++){
      const a=j*2.4+i;
      kit.rod(j%2?'#53743c':'#759750',[x,h,z],[x+.48*Math.sin(a),h+.4+.32*Math.sin(j),z+.44*Math.cos(a)],.07,true);
    }
    if(i!==4)continue;
    block('#644534',x,h+2.8,z,.4,5.6,.4);
    for(let j=0;j<11;j++)kit.bead(j%2?'#426847':'#597951',x+Math.sin(j*4)*1.15,h+4+j*.44,z+Math.cos(j*4)*1.2,1.6,2,1.6);
  }
  const mass=kit.mesh(root);mass.castShadow=true;
  mass.material.emissive.setHex(0xffdda8);mass.material.emissiveIntensity=.047;
  const glazing=panes.mesh(root);
  Object.assign(glazing.material,{transparent:true,opacity:.21,depthWrite:false});
  const glow=new T.PointLight(0xffda96,0,17,2);
  glow.position.set(14,5,34);root.add(glow);
  const update=(x,z,night=0,now=performance.now())=>{
    const [u,v]=local(x,z),dt=Math.min(.1,Math.max(0,(now-last)/1000));last=now;
    const feet=G.player?.pos?.y-y;
    const [a,b,h]=previous;
    previous=[u,v,feet];
    const near=Math.abs(u-gate)<2.8&&Math.abs(v-sill)<4;
    const target=near&&intersects(feet,feet)?1:0;
    const next=f+Math.sign(target-f)*Math.min(Math.abs(target-f),dt*2.8);
    if(!mounted){
      mounted=mountPair(u,v,feet);
    }else if(next!==f){
      const travel=Math.hypot(u-a,v-b);
      const arc=Math.hypot(1.2,.12)*Math.abs(next-f)*Math.PI/2;
      // Bound both ends of each time slice by the hero displacement
      // and the longest corner arc. Pause for a discontinuous rebase.
      let free=travel<=6;
      if(free&&intersects(Math.min(h,feet),Math.max(h,feet))){
        const count=Math.ceil((arc+travel)/.025);
        const pad=radius()+.002+(arc+travel)/(2*count);
        for(let i=0;i<count&&free;i++){
          const t=(i+.5)/count,q=f+(next-f)*t;
          for(const sign of [-1,1])if(clearAt(a+(u-a)*t,b+(v-b)*t,q,sign)<pad)free=false;
        }
      }
      if(free){f=next;for(const rotate of doors)rotate(f)}
    }
    glow.intensity=night*65;glow.visible=night>.04;
  };
  glow.visible=false;
  parent.userData.newman=update;

  return root;
}
