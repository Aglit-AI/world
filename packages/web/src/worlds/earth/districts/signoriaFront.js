// OpenFreeMap 20261220, OSM contributors, ODbL. Palace and Arnolfo tower
// have separate ground-level polygons. Preserve all four inner rings.
import {box as solid} from '../../../mechanics/climb/solids.js';
// Estimates from the paired statues and entrance views:
// https://townsofeurope.com/images/Italy/Tuscany/Florence/P-Vecchio-door.jpg
// https://buffaloah.com/a/virtual/italy/flor/pds/vecc.html
export function signoria(hidden,at,frame){
  const [x,z]=frame.position(43.76923825,11.2558909); // David / Hercules midpoint
  // https://www.openstreetmap.org/node/2292273576 (2015, checked 2026)
  // Top of stair way 1271960270. Medium confidence in entrance axis.
  // The pedestal midpoint also supplies the shared terrain datum.
  const [doorX,doorZ]=frame.position(43.7692225,11.2559321);
  const index=hidden.findIndex(h=>!h.lift&&h.rim.length===5&&h.height===19&&
    h.rim[0].some(([a,b])=>Math.hypot(a-x-1.7,b-z-10.3)<1.5)&&
    h.rim[0].some(([a,b])=>Math.hypot(a-x-10.7,b-z+34.1)<1.5));
  if(index<0)return;
  const [h]=hidden.splice(index,1);
  Object.assign(h,{name:'Palazzo Vecchio',tiered:true,shape:'flat',colour:'#ab9173',tile:'#925c47',
    campusArt:{wall:front,x:doorX,z:doorZ},anchor:{x,z}});
  cortile(h,at);
  at(h.x,h.z).houses.push(h);
}
function front(b,{x,z,u,v,l,base,wall,box,tri,quad,courtyard,open=false}){
  if(l<1)return;
  const dx=(u-x)/l,dz=(v-z)/l,yaw=Math.atan2(-dz,dx);
  const sand='#d4b990',light='#efe1c5',dark='#382d26',trim='#806347',blue='#334978',gold='#d5ac55';
  const a=b.campusArt,along=(a.x-x)*dx+(a.z-z)*dz;
  const portal=!courtyard&&l>40&&along>7&&along<l-7&&Math.hypot(x+dx*along-a.x,z+dz*along-a.z)<5;
  // Exterior rings run clockwise on east/south axes. Positive depth faces the square.
  const pos=(s,y,d)=>[x+s*dx+d*dz,base+y,z+s*dz-d*dx];
  const block=(s,y,d,w,h,t,c)=>box(...pos(s,y,d),w,h,t,yaw,c);
  const band=(y,h,d,c)=>block(l/2,y,d/2,l,h,d,c);
  const rise=wall-base;
  if(open){
    for(const [lo,hi] of [[0,along-1.48],[along+1.48,l]])
      block((lo+hi)/2,.35,.12,hi-lo,.7,.24,trim);
  }else band(.35,.7,.24,trim);
  for(const y of [10.7,rise-1.2,rise-.4])band(y,.22,.38,sand);
  const count=Math.max(1,Math.floor(l/4.4));
  for(let i=0;i<count;i++){
    const s=(i+.5)*l/count;
    if(l<3)break;
    if(!portal||Math.abs(s-along)>4){
      block(s,6,.08,1.1,2.3,.16,dark);
      for(const n of [-1,0,1])block(s+n*.3,6,.18,.055,2.3,.05,trim);
    }
    block(s,12.45,.07,2.04,3.16,.14,sand);
    for(const side of [-1,1]){
      const t=s+side*.46;
      block(t,12.26,.16,.81,2.68,.07,'#38434a');
      tri(pos(t-.41,13.58,.2),pos(t+.41,13.58,.2),pos(t,14,.2),'#38434a');
    }
    block(s,10.92,.18,2.21,.16,.41,light);
    block(s,rise-.79,.21,.53,.9,.55,sand);
  }
  if(!portal)return;
  const piece=(s,...args)=>block(along+s,...args);
  const p=(s,y,d)=>pos(along+s,y,d);
  if(!open){
    // Keep the solid door when a different survey cannot be reconciled.
    piece(0,2.83,.17,2.96,4.2,.21,dark);
    for(let i=-5;i<=5;i++)piece(i*.26,2.8,.29,.23,4.1,.06,i%2?'#4a3527':'#533c2c');
  }
  for(let i=0;i<19;i++){
    const t=i*Math.PI/19,r=(i+1)*Math.PI/19;
    const arc=(angle,k)=>p(Math.cos(angle)*1.48*k,4.92+Math.sin(angle)*k,.31);
    if(open){
      const A=arc(t,1),B=arc(r,1);
      const cap=angle=>p(1.48*Math.cos(angle),5.92,0);
      const back=angle=>p(1.48*Math.cos(angle),4.92+Math.sin(angle),0);
      quad(A,B,back(r),back(t),trim);
      quad(back(t),back(r),cap(r),cap(t),sand);
    }else tri(p(0,4.92,.31),arc(t,1),arc(r,1),dark);
    const c=i%2?sand:'#b89a72';
    tri(arc(t,1),arc(t,1.49),arc(r,1.49),c);
    tri(arc(t,1),arc(r,1.49),arc(r,1),c);
  }
  for(const side of [-1,1]){
    for(let j=0;j<10;j++)piece(side*1.79,.94+j*.42,.21,.62,.4,.4,j%2?sand:'#b89975');
    piece(side*2.33,7.05,.38,1.27,.87,.76,light);
    piece(side*2.33,7.76,.49,.89,.42,.48,gold);
    piece(side*1.95,8.02,.49,.35,.45,.43,gold);
  }
  piece(0,6.59,.29,5.95,.21,.61,light);
  piece(0,7.07,.19,3.35,.82,.42,light);
  piece(0,8.23,.14,6.12,1.52,.26,blue);
  // Pale border with level shoulders and shared edges instead of overlapping blocks.
  const shoulder=1.56;
  tri(p(-shoulder,8.99,.28),p(shoulder,8.99,.28),p(0,9.81,.28),blue);
  const rim=[[-3.06,8.99],[-shoulder,8.99],[0,9.81],[shoulder,8.99],[3.06,8.99]];
  for(let i=1;i<rim.length;i++){
    const [s,y]=rim[i-1],[t,h]=rim[i];
    const left=p(s,y-.06,.36),right=p(t,h-.06,.36),top=p(t,h+.08,.36);
    tri(left,right,top,light);
    tri(left,top,p(s,y+.08,.36),light);
  }
  for(let i=-6;i<=6;i++)if(i)piece(.47*i,8.54,.31,.095,.12,.06,gold);
  for(let j=0;j<24;j++){
    const pt=i=>p(.53*Math.cos(i*Math.PI/12),8.97+.53*Math.sin(i*Math.PI/12),.41);
    tri(p(0,8.97,.41),pt(j),pt(j+1),gold);
  }
}

// Comune di Firenze, ground plan p11 and 2018 visitor plan p2:
// https://cultura.comune.fi.it/system/files/2024-01/PV_ENG_0.pdf
// https://cultura.comune.fi.it/system/files/2018-12/11_ITA_DEPLIANT_palazzo%20vecchio%20%281%29.pdf
// The west passage runs beside the tower into the first open court.
// Arcade depth, finish, floor level and stair proportions are estimates.
function cortile(h,at){
  const outer=h.rim[0],hole=h.rim[2];
  if(outer.length!==8||hole.length!==4)return;
  const [x,z]=outer[7],[u,v]=outer[0],l=Math.hypot(u-x,v-z);
  const dx=(u-x)/l,dz=(v-z)/l,a=h.campusArt;
  const along=(a.x-x)*dx+(a.z-z)*dz;
  if(Math.abs(l-45.33)>1||Math.abs(along-8.75)>.6)return;
  const pt=(s,d)=>[x+dx*(along+s)-dz*d,z+dz*(along+s)+dx*d];
  const local=([X,Z])=>[(X-x)*dx+(Z-z)*dz-along,(Z-z)*dx-(X-x)*dz];
  const court=hole.map(local);
  const survey=[[11.2,20.2],[10.6,10.7],[0,10.6],[-.8,19.6]];
  if(court.some(([s,d],i)=>Math.hypot(s-survey[i][0],d-survey[i][1])>.65))return;

  // Tile 14/8704/5972 also carries a solid 5 m extrusion sharing three
  // exact vertices with the west wing. Replace only that duplicate.
  const [X,Z]=pt(12.45,14.5);
  const same=([a,b],[c,d])=>Math.hypot(a-c,b-d)<.01;
  for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){
    const rows=at(X+i*2,Z+j*2).houses;
    const n=rows.findIndex(q=>!q.lift&&q.height===5&&q.rim.length===1&&q.rim[0].length===4&&
      [outer[7],outer[0],outer[1]].every((p,k)=>same(p,q.rim[0][k+1]))&&
      Math.hypot(q.x-X,q.z-Z)<2);
    if(n!==-1)rows.splice(n,1);
  }

  const mouth=1.48,deck=.73,head=5.92;
  const outline=[[-mouth,0],[mouth,0],[mouth,8.3],[14,8.3],[14,22.6],[-3.4,22.6],[-3.4,8.3],[-mouth,8.3]];
  const ring=outline.map(p=>pt(...p));
  // The open notch is the actual ground collision ring. The original
  // sky opening moves to the elevated wing, never filled by a roof.
  outer.push(ring[0],...ring.slice(1).reverse());
  h.rim.splice(2,1);
  const pieces=at(h.x,h.z).houses;
  function add(part,rim,height,fields){
    const [x,z]=rim[0].reduce(([a,b],[x,z])=>[a+x/rim[0].length,b+z/rim[0].length],[0,0]);
    const size=rim[0].reduce((n,[a,b],i,r)=>{
      const [c,d]=r[(i+1)%r.length];
      return n+(a*d-b*c)/2;
    },0);
    pieces.push({x,z,size,part,rim,height,levels:1,lift:0,anchor:h.anchor,tiered:true,
      shape:'flat',colour:h.colour,tile:'#aa9682',...fields});
  }
  const half=3.2,sill=-1,foot=-3.6;
  const landing=[[-half,sill],[half,sill],[half,0],[mouth,0],...outline.slice(2),[-mouth,0],[-half,0]];
  add('base',[landing.map(p=>pt(...p))],deck,{campusArt:{wall(){},drawElevation:(_,k)=>k.i>1&&k.i<landing.length-1}});
  add('stairs',[[pt(-half,foot),pt(half,foot),pt(half,sill),pt(-half,sill)]],deck,
    {steps:{dx,dz,run:sill-foot,w:2*half,flight:stair}});

  // Shared centres for the arcade solids, stonework and both map views.
  const columns=court.flatMap(([x,z],i)=>{
    const [u,v]=court[(i+1)%court.length];
    return [0,1,2].map(j=>[x+(u-x)*j/3,z+(v-z)*j/3]);
  });
  const center=court.reduce(([x,z],[a,b])=>[x+a/4,z+b/4],[0,0]);
  const building='signoria-michelozzo';
  const [,join]=outline[2],[right,end]=outline[4],[left]=outline[5];
  const passage={id:'androne',name:'Androne',kind:'hall',x:-mouth,z:0,w:2*mouth,d:join};
  const yard={id:'cortile',name:'Cortile di Michelozzo',kind:'hall',x:left,z:join,w:right-left,d:end-join};
  const plans=[{building,id:'1',revision:'cortile-2',floorLabel:'Piano terreno',y:deck,estimated:true,
    rooms:[
      {id:'scala',kind:'stairs',x:-half,z:foot,w:2*half,d:sill-foot},
      {id:'soglia',kind:'hall',x:-half,z:sill,w:2*half,d:-sill},
      passage,yard
    ],
    doors:[[0,sill,2*half,0],[0,0,2*mouth,0],[0,join,2*mouth,0]],
    furniture:[...columns.map(p=>[...p,.62,.62]),[...center,2.16,2.16],
      ...[-1,1].map(side=>[side*1.43,.96,.1,1.76])],
    features:[{id:building,kind:'exit',name:'Piazza della Signoria',x:0,z:0,to:[],outdoors:true,publicEntry:true,estimated:true}]
  }];
  // streets.campusFloor subtracts ground at study.door. Match the slab's
  // anchor here. The physical exit and map pin are at pt(0,0) below.
  // Collect only installed contacts in the same frame as the court plan.
  let obstacles;
  a.door=h.anchor;
  a.mapAt=(px,pz,feet)=>{
    if(!Number.isFinite(feet)||feet<deck-.35||feet>deck+2.4)return;
    const [x,z]=local([px,pz]);
    // Show the exterior stair for orientation without taking the world
    // map away from visitors on the piazza, landing or statue plinths.
    if(z<=0||z>end)return;
    const room=z<join?passage:yard;
    if(x<room.x||x>room.x+room.w)return;
    return {name:h.name,room:room.name,plans,obstacles,id:'1',x,z,planAngle:Math.atan2(dz,dx),outline:true};
  };
  // Register the already open portal on the overhead span so a generated
  // shop or indoor map cannot be installed in the public passage.
  add('band',[ring,hole],h.height,{lift:head,tile:h.tile,name:h.name,campusArt:{
    entryId:building,approach:7,drawElevation:(_,k)=>k.i!==0,
    wall(b,k){
      if(k.courtyard||k.i!==0)return;
      const [x,z]=pt(0,0);
      b.doors.push({x,z,normal:Math.atan2(dz,-dx),length:2*mouth,primary:true});
    }
  }});
  a.wall=(b,k)=>{
    if(k.courtyard||k.i<7)return front(b,k);
    if(k.i!==7)return;
    front(b,{...k,x,z,u,v,l,open:true});
    const contacts=gallery(k,pt,court,columns,center,dx,dz,deck,head);
    if(contacts.length)obstacles=contacts;
  };
}

function stair(b,{box,ground}){
  const {w,run,dx,dz}=b.steps;
  const x=b.x+dz*run/2,z=b.z-dx*run/2;
  const foot=Math.min(b.eave-.1,ground(x,z)),rise=b.eave-foot;
  const count=Math.ceil(rise/.16),step=run/count;
  for(let i=0;i<count;i++){
    const t=step*(i+.5),top=foot+rise*(i+1)/count,bottom=foot-1;
    box(x-dz*t,(top+bottom)/2,z+dx*t,w,top-bottom,step,-Math.atan2(dz,dx),i%2?'#a79987':'#bcad99');
  }
  // Match each tread centre and the level landing while retaining a
  // continuous incline between steps, including the return to the square.
  return (a,c)=>{
    const q=((c-z)*dx-(a-x)*dz)/step;
    const level=Math.max(0,Math.min(count,q*2,q+.5));
    return foot+rise*level/count;
  };
}

// https://www.e-venise.com/pics/musees-florence/palazzo-vecchio/palazzo-vecchio-cortile-michelozzo-fontana-andrea-del-verrocchio-putto-col-delfino-florence-italie-04.jpg
// https://florenciaturismo.net/wp-content/uploads/Patio-Michelozzo-Palacio-Vecchio-Florencia.jpg
function gallery({box,quad,base,store,offset},pt,court,columns,center,dx,dz,deck,head){
  const yaw=-Math.atan2(dz,dx),lime='#ead5ac',ochre='#b88b53',umber='#724838';
  const point=([s,d],y)=>{const [x,z]=pt(s,d);return [x,base+y,z]};
  const block=(p,y,w,h,t,color)=>box(...point(p,y),w,h,t,yaw,color);
  const contacts=[];
  function contact(p,r,lo,hi){
    if(!store||!offset)return;
    const [x,z]=pt(...p);
    contacts.push([p[0],lo,p[1],2*r,hi-lo,2*r]);
    store.add(solid(offset.x+x,offset.z+z,r,r,yaw,offset.y+base+lo,offset.y+base+hi,'smooth',{noGrip:true}));
  }
  // Recess the timber against the reveals. No second leaf across the path.
  for(const side of [-1,1]){
    block([side*1.43,.96],2.82,.1,4.18,1.76,'#513729');
    for(const y of [1.07,2.86,4.56])block([side*1.37,.96],y,.035,.09,1.62,'#302920');
  }
  quad(...[[-1.48,0],[1.48,0],[1.48,8.3],[-1.48,8.3]].map(p=>point(p,head)),umber);
  const corners=[[14,22.6],[14,8.3],[-3.4,8.3],[-3.4,22.6]];
  for(let i=0;i<4;i++){
    const a=court[i],b=court[(i+1)%4];
    quad(...[corners[i],a,b,corners[(i+1)%4]].map(p=>point(p,head)),ochre);
    const at=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];
    for(let j=0;j<3;j++){
      const p=columns[3*i+j];
      contact(p,.31,deck,head);
      block(p,deck+.12,.62,.24,.62,umber);
      block(p,deck+.84,.48,1.2,.48,lime);
      block(p,deck+2.32,.44,1.76,.44,ochre);
      for(const y of [1.44,1.6,2.87,3.12])block(p,deck+y,.51,.085,.51,lime);
      block(p,deck+3.32,.67,.24,.67,lime);
      const arch=(n,t)=>point(at((j+n/12)/3),deck+3.44+t+1.31*Math.sin(n*Math.PI/12));
      const cap=n=>point(at((j+n/12)/3),head);
      for(let n=0;n<12;n++){
        quad(arch(n,0),arch(n+1,0),arch(n+1,.16),arch(n,.16),lime);
        quad(arch(n,.16),arch(n+1,.16),cap(n+1),cap(n),n%3?ochre:umber);
      }
    }
  }
  // The fountain remains a fixed obstacle, with circulation on all sides.
  contact(center,1.08,deck,deck+2.12);
  const bronze='#51443c';
  for(const [y,w,h,color] of [[.08,2.16,.16,lime],[.24,1.76,.16,umber],[.42,.83,.2,bronze],
    [.86,.35,.68,bronze],[1.28,1.22,.16,bronze],[1.38,1.08,.04,'#587472'],[1.76,.23,.72,bronze]])
    block(center,deck+y,w,h,w,color);
  return contacts;
}
