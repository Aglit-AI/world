// 2868 Mission. OSM contributors ways 504335247 (east), 257821240 (Osage).
// SF Planning designation packet pp.9–10, elevations, materials and door types:
// https://commissions.sfplanning.org/hpcpackets/2020-009614DES.pdf
// Street photos including the restored mural and blue brace:
// https://commissions.sfplanning.org/hpcpackets/8.%20Mission%20Cultural%20-%20PS.pdf
// Bay widths, colour, relief and heights are artistic estimates. The new
// festival illustration is not a reproduction of Loarca, Villamor and
// Miller-Kusz's Spirit of the Arts. No collectible or artwork ID implied.
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {winding} from './shops.js';
import {box as solid} from '../mechanics/climb/solids.js';

const center='Mission Cultural Center for Latino Arts';
const ink='#192e46',blue='#137f95',aluminum='#b6cbc9';
const front=[[37.7510668,-122.4184934],[37.750898,-122.4184786],[37.7508835,-122.4187198]];
const rear=[[37.7508746,-122.4188711],[37.7512194,-122.4189035],[37.751226,-122.4187829]];

function match(data,frame,points){
  const [a,b,c]=points.map(q=>frame.position(...q));
  const near=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.95;
  let hit;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.model||h.lift||h.part||h.authored||h.campusArt||h.residence||h.rim.length!==1||
       Math.hypot(h.x-a[0],h.z-a[1])>45)continue;
    const r=h.rim[0];
    if(!r.some(p=>near(p,c)))continue;
    const reverse=winding(r)<0;
    for(let i=0;i<r.length;i++){
      let u=r[i],v=r[(i+1)%r.length];
      if(reverse)[u,v]=[v,u];
      if(!near(a,u)||!near(b,v))continue;
      if(hit)return null;
      hit={h,reverse,i,u,v};
    }
  }
  return hit;
}

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6334)return;
  const at=(name,lat,lon)=>{
    const [a,b]=frame.position(lat,lon);
    return data.names.find(([n,x,z])=>n===name&&Math.hypot(a-x,b-z)<5);
  };
  calle24(data,frame,key);
  const poi=at(center,37.750978,-122.418605);
  const main=poi&&match(data,frame,front);
  if(main){
    // Use the district's authored edge guard so late field openings cannot
    // replace either composed elevation during the first streamed build.
    const {h,i:edge,u,v,reverse}=main;
    const anchor={x:u[0]+.805*(v[0]-u[0]),z:u[1]+.805*(v[1]-u[1])};
    Object.assign(h,{name:center,anchor,entryEdge:edge,levels:3,height:13,unknown:false,
      shape:'flat',tiered:true,pitched:false,colour:'#bdb4a3',tile:'#807970',
      campusArt:{edgeHall:true,reverse,wall:elevation,streetEdges:new Set([edge]),entryId:'sf-mission-2868',approach:13,pitch:-.23}});
    poi[3]=true;
    const alley=match(data,frame,rear);
    if(alley)Object.assign(alley.h,{height:13,levels:3,unknown:false,shape:'flat',
      tiered:true,pitched:false,colour:'#bdb4a3',tile:'#807970',
      campusArt:{edgeHall:true,reverse:alley.reverse,wall:osage,streetEdges:new Set([alley.i])}});
  }
  if(!at('24th Street Mission',37.7522559,-122.418449))return;
  const [x,z]=frame.position(37.752,-122.418774);
  const k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
  const sites=data.cells.get(k).sites;
  if(sites.some(s=>s.missionWall||s.draw&&Math.hypot(s.x-x,s.z-z)<9))return;
  sites.push({kind:'monument',missionWall:true,x,z,draw:plaza,
    ring:wallTrace.map(([a,b])=>frame.position(37.75+a/1e7,-122.41-b/1e7))});
}

function face(b,k){
  let {x,z,u,v,l}=k;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l;
  return {...surface(x,z,dx,dz,k),dx,dz};
}

function elevation(b,k){
  if(k.courtyard)return;
  const {l,base,wall,quad,tri,signs}=k,{band,p,dx,dz}=face(b,k);
  const m=l/2,H=wall-base,box=(a,y,...rest)=>band(a*l,y+base,...rest);
  const pt=(a,y,d)=>p(a*l,y+base,d);
  box(.5,2.05,.07,l,4.1,.16,'#105664');
  // Central aluminum sash, transom and M-shaped steel brace.
  for(let i=0;i<8;i++){
    const a=.29+.06*i;
    box(a,1.57,.17,.06*l-.064,2.67,.06,i%3?'#49687b':'#395568');
    box(a,3.36,.17,.06*l-.064,.76,.06,'#81a0a3');
    box(a-.03,2,.2,.052,3.66,.1,aluminum);
  }
  box(.5,2.94,.235,l*.48,.067,.07,aluminum);
  for(const [a,y,c,t] of [[.26,.09,.36,3.88],[.36,3.88,.5,.8],[.5,.8,.64,3.88],[.64,3.88,.74,.09]]){
    for(const [d,w,color] of [[.34,.009,ink],[.36,.006,blue]])
      for(const h of [1,-1])quad(pt(a-w*h,y,d),pt(a+w*h,y,d),pt(c+w*h,t,d),pt(c-w*h,t,d),color);
  }
  for(const s of [-1,1]){
    const a=.5+s*.305;
    box(a,1.97,.19,2.23,3.84,.15,ink);
    box(a,3.29,.29,1.99,.79,.07,'#65888f');
    for(const t of [-1,1]){
      box(a+t*.025,1.43,.28,.047*l,2.69,.08,'#304558');
      box(a+t*.025,.23,.34,.047*l,.27,.048,aluminum);
      box(a+t*.005,1.3,.39,.045,.76,.07,aluminum);
      box(a+t*.054,1.45,.37,.083,2.9,.25,aluminum);
      const end=a+t*.065;
      quad(pt(end,0,.48),pt(end,3.86,.48),pt(a+t*.054,3.86,.25),pt(a+t*.054,0,.25),blue);
      box(.5+s*.429+t*.023,1.44,.17,.045*l,2.86,.08,'#183e56');
    }
    b.doors.push({x:pt(a,0,0)[0],z:pt(a,0,0)[2],normal:Math.atan2(dz,-dx),length:1.88,primary:s===1});
  }
  box(.5,4.21,.32,l,.44,.68,ink);
  box(.5,4.47,.57,l,.075,.2,aluminum);
  const [a,,c]=pt(.5,0,0);
  signs.push({name:'MISSION CULTURAL CENTER',engraved:true,theme:{tint:'#f77059'},
    plaque:base+4.22,letterHeight:.4,projection:.69,front:{a,c,nx:dz,nz:-dx,l:l*.55}});
  // Storefront tile only, stopping short of the mapped sidewalk centreline.
  for(let i=0;i<36;i++)box((i+.5)/36,.024,.78,l/36-.012,.052,1.54,i%3?'#b86a47':'#c17753');
  for(const [d,t] of [[1.29,'#805575'],[1.4,'#d7928c']])box(.5,.055,d,l,.015,.092,t);
  // Orient each painted triangle toward the street, including mirrored halves.
  function paint(a,b,c,t){
    const u=q=>(q[0]-a[0])*dx+(q[2]-a[2])*dz;
    if(u(b)*(c[1]-a[1])>u(c)*(b[1]-a[1]))tri(a,c,b,t);
    else tri(a,b,c,t);
  }
  festival(pt,(a,b,c,d,t)=>{paint(a,b,c,t);paint(a,c,d,t)},paint,H);
}

function festival(pt,quad,tri,H){
  // Normalized local canvas. Sweeping hills, sunburst, two dancing figures
  // and a rope-tension drum. Separate paint planes avoid flicker at oblique angles.
  const P=(x,y,n)=>pt(x/20,4.52+(H-4.6)*y/9,.09+n*.012);
  const Q=(n,t,a,b,c,d)=>quad(P(...a,n),P(...b,n),P(...c,n),P(...d,n),t);
  const disk=(x,y,r,n,t,count=16)=>{
    const at=j=>P(x+r*Math.cos(j*2*Math.PI/count),y+r*Math.sin(j*2*Math.PI/count),n);
    for(let j=0;j<count;j++)tri(P(x,y,n),at(j),at(j+1),t);
  };
  const line=(a,b,c,d,w,n,t)=>{
    const len=Math.hypot(c-a,d-b),u=w*(d-b)/len,v=w*(a-c)/len;
    Q(n,t,[a+u,b+v],[c+u,d+v],[c-u,d-v],[a-u,b-v]);
  };
  const gold='#ffd051',coral='#ee5445',jade='#17aa97',purple='#602e75';
  Q(0,'#214d8c',[0,0],[20,0],[20,9],[0,9]);
  for(let i=0;i<18;i++){
    const r=i*Math.PI/9;
    line(10+2.34*Math.cos(r),5.5+2.34*Math.sin(r),10+3.22*Math.cos(r),5.5+3.22*Math.sin(r),.14,1,i%2?gold:coral);
  }
  disk(10,5.5,2.24,2,'#e84d36',28);disk(10,5.5,1.93,3,gold,28);
  for(const s of [-1,1]){
    const x=a=>10+s*a;
    Q(2,jade,[x(10),0],[x(10),7.5],[x(6),4.1],[x(2),0]);
    Q(3,purple,[x(10),0],[x(10),3],[x(5),4],[x(1),0]);
    for(let j=0;j<3;j++)disk(x(9.2-j*.93),8-j*.6,.31,4,j%2?coral:gold,8);
    const cloth=s>0?'#dc3871':'#0c807c';
    disk(x(5.65),6.55,.75,4,ink);
    disk(x(5.43),6.46,.49,5,'#f49855');
    line(x(5.75),5.35,x(7.44),6.18,.19,5,gold);
    line(x(7.44),6.18,x(8.42),5.32,.16,5,gold);
    line(x(5.31),5.36,x(4.04),6.89,.18,5,gold);
    line(x(4.04),6.89,x(4.37),8.1,.14,5,gold);
    Q(6,cloth,[x(6.4),5.66],[x(4.93),5.94],[x(5.24),4.18],[x(6),4.02]);
    for(let j=0;j<9;j++){
      const hem=i=>P(x(2.25+i*.74),.61+.16*(i-4)**2,7);
      tri(P(x(5.59),4.36,7),hem(j),hem(j+1),[cloth,gold,coral,purple][j%4]);
    }
    line(x(5.14),4.31,x(6.1),4.18,.12,8,gold);
  }
  Q(8,'#a93e31',[8.73,.3],[11.27,.3],[11.67,3.6],[8.33,3.6]);
  for(let j=0;j<5;j++){
    line(8.73+j*.51,.4,8.66+j*.67,3.59,.046,9,gold);
    line(9.24+j*.51,.4,8.66+j*.67,3.59,.046,9,gold);
  }
  line(8.32,3.62,11.68,3.62,.16,10,'#ffe5aa');
}

function osage(b,k){
  if(k.courtyard)return;
  const {band}=face(b,k),{l,base}=k;
  const B=(a,y,...args)=>band(a*l,base+y,...args);
  const sash=(a,y,w,h,n)=>{
    B(a,y,.07,w+.28,h+.3,.16,'#837f76');
    B(a,y,.17,w,h,.08,'#49616a');
    for(let i=1;i<n;i++)B(a+(i/n-.5)*w/l,y,.23,.06,h,.08,ink);
    for(const s of [-1,1])B(a,y+s*h/6,.23,w,.06,.08,ink);
    B(a,y-h/2,.22,w+.34,.14,.46,'#ccc4b2');
  };
  for(const a of [.085,.227,.37])sash(a,9.62,4.25,3.02,6);
  for(const a of [.13,.322])sash(a,3.26,2.4,1.48,12);
  for(const a of [.536,.652,.77,.893])sash(a,8.74,3.2,2.14,a<.7?5:2);
  B(.819,2.16,.06,5.18,4.32,.14,ink);
  B(.819,2.09,.15,4.72,4.18,.08,'#797e7c');
  for(let i=1;i<20;i++)B(.819,i*.21,.21,4.72,.035,.05,'#535c61');
  B(.819,4.33,.3,5.38,.36,.63,'#99958c');
}

// 24th Street Mission, SW plaza. The open end at entrance A must stay open.
// OSM way 128532303, node 318297867, ODbL. Integer offsets in 1e-7 degrees.
// Masonry, coping and light steel pickets from the CC0 southwest view:
// https://commons.wikimedia.org/wiki/File:24th_Street_Mission_Station_2983_20.JPG
// Height and picket spacing estimated. No excavation or change to transit.
const wallTrace=[
  [19670,88588],[19891,88676],[20122,88674],[20300,88608],[20458,88489],
  [20582,88336],[20674,88151],[20723,87985],[20746,87810],[20738,87586],
  [20688,87371],[20601,87178],[20481,87017],[20331,86894],[20162,86819],
  [19924,86802],[19787,86837],[19657,86903],[19541,86998],[19440,87118],
  [19325,87342],[19280,87495],[19258,87655],[19258,87835],[19285,88011]
];
function plaza({ring},ground,{box},store,offset){
  const y=Math.max(...ring.map(([x,z])=>ground(x,z)));
  if(!Number.isFinite(y))return;
  for(let i=1;i<ring.length;i++){
    const [a,c]=ring[i-1],[u,v]=ring[i],dx=u-a,dz=v-c;
    const l=Math.hypot(dx,dz),x=(a+u)/2,z=(v+c)/2,yaw=-Math.atan2(dz,dx);
    const bar=(h,w,d,t)=>box(x,y+h,z,l+.032,w,d,yaw,t);
    bar(-.24,1.68,.34,'#78615a');
    bar(.56,.14,.42,'#bbaba1');
    bar(.68,.09,.1,'#8c8981');
    bar(1.55,.082,.095,'#cfcec1');
    const n=Math.ceil(l/.165);
    for(let j=0;j<n;j++)box(a+dx*j/n,y+1.16,c+dz*j/n,.038,.99,.046,yaw,'#d6d4c6');
    if(store)store.add(solid(x+offset.x,z+offset.z,l/2,.21,yaw,-Infinity,y+1.655+offset.y));
  }
}

// Calle 24 near Harrison. OpenStreetMap contributors ways 257969765,
// 257969800 and 258157226. Registration uses real corners and a rear witness.
// 2981, 2977: adjacent bays, storefronts and blade from the Blatteis street view.
// https://www.blatteisrealty.com/userfiles/media/images/7160/large_large2977-24TH-Street-San-Francisco-Investment-Opportunity-Mission-District-Lucy-Yoon-David-Blatteis-Blatteis-Realty-Exterior-1-3.jpg
// https://www.precitaeyes.org/the-gift-of-xochitquetzal-mural-dedication.html
// 2934: https://prism-sighted.blogspot.com/2010/04/casa-lucas.html
// https://eltecolote.org/content/en/ficus-farewell-after-2-year-battle-trees-on-24th-street-to-be-removed/
// The tile supplies shell heights. Trim, entry fractions, relief and fruit
// displays are estimates. Original threshold design, no projected imagery.
const calle=[
  {id:2981,levels:3,door:.61,colour:'#265b89',label:'Precita Eyes Mural Arts and Visitors Center',
    points:[[37.7525827,-122.4115934],[37.7525878,-122.4114961],[37.7523977,-122.4115777]]},
  {id:2977,levels:2,door:.68,colour:'#cbb991',points:[
    [37.7525894,-122.411465],[37.752592,-122.4114156],[37.7524024,-122.4113995]]},
  {id:2934,levels:1,door:.59,colour:'#e4d8bf',label:'Casa Lucas Market',points:[
    [37.7528084,-122.4105447],[37.7527997,-122.4107154],[37.7530915,-122.4105678]]}
];

function calle24(data,frame,key){
  for(const spec of calle){
    const hit=match(data,frame,spec.points);
    if(!hit)continue;
    const {h,i,u,v,reverse}=hit;
    const edges=new Set([i]),ring=h.rim[0];
    let start=u;
    // 2977 has a recessed stair entrance and a jog before the projecting
    // shop bay. Keep every footprint edge, composing the upper storey once.
    if(spec.id===2977){
      const [a,c]=frame.position(37.7525793,-122.4114954);
      const n=ring.length,dir=reverse?-1:1;
      const idx=(i-2*dir+n)%n;
      start=ring[(idx+(reverse?1:0))%n];
      if(Math.hypot(start[0]-a,start[1]-c)>.8)continue;
      edges.add(idx);edges.add((i-dir+n)%n);
    }
    const dx=v[0]-start[0],dz=v[1]-start[1],l=Math.hypot(dx,dz);
    if(Math.abs(l-({2981:8.55,2977:7.1,2934:15.05})[spec.id])>.8)continue;
    const anchor={x:start[0]+dx*spec.door,z:start[1]+dz*spec.door};
    const poi=spec.label&&data.names.find(([name,x,z])=>name===spec.label&&Math.hypot(x-anchor.x,z-anchor.z)<20);
    if(spec.label&&!poi)continue;
    if(poi){poi[3]=true;h.name=spec.label}
    const axis={x:start[0],z:start[1],dx:dx/l,dz:dz/l,l};
    Object.assign(h,{anchor,entryEdge:i,levels:spec.levels,colour:spec.colour,shape:'flat',tiered:true,
      pitched:false,campusArt:{edgeHall:true,streetEdges:edges,edge:i,axis,spec,wall:calleWall,
        entryId:'sf-24th-'+spec.id,approach:11,pitch:-.21}});
    if(spec.id===2977)continue;
    const x=axis.x+dx/2+axis.dz,z=axis.z+dz/2-axis.dx,k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],trees:[],rails:[],sites:[]});
    const sites=data.cells.get(k).sites;
    if(!sites.some(q=>q.calle===spec.id))sites.push({kind:'monument',x,z,axis,calle:spec.id,
      draw:spec.id===2981?threshold:produce});
  }
}

function calleWall(b,k){
  const {edge,axis,spec}=b.campusArt;
  if(k.courtyard||k.i!==edge)return;
  const {x,z,l,dx,dz}=axis,{base,wall}=k,H=wall-base;
  const {band,p}=surface(x,z,dx,dz,k);
  const B=(f,y,...rest)=>band(f*l,base+y,...rest);
  const label=(f,h,d,w,size,name,tint,light=false)=>{
    const [a,,c]=p(f*l,0,0);
    k.signs.push({name,engraved:true,theme:{tint},light,plaque:base+h,
      letterHeight:size,projection:d,front:{a,c,nx:dz,nz:-dx,l:w}});
  };
  b.doors.push({...b.anchor,normal:Math.atan2(dz,-dx),length:1.55,primary:true});
  if(spec.id===2934){
    B(.5,1.45,.045,l-.16,2.9,.12,'#28342f');
    for(const f of [.014,.273,.512,.67,.986])B(f,1.42,.16,.19,2.84,.33,'#cec4ac');
    const green='#18674e';
    for(const h of [H-.09,H-.34,H-.59])B(.5,h,.1,l,.07,.21,h===H-.09?green:'#c3b8a2');
    for(const sign of [1,-1]){
      const a=sign===1?0:l,c=l-a;
      k.quad(p(a,base+3.36,.08),p(c,base+3.36,.08),p(c,base+2.89,1.52),p(a,base+2.89,1.52),green);
    }
    B(.5,2.62,1.52,l,.56,.09,green);
    label(.5,2.62,1.575,6,.55,'Casa Lucas Market',green,true);
    for(const f of [.133,.867])label(f,2.62,1.575,3.78,.38,'PRODUCTOS LATINOS',green,true);
    return;
  }
  const eyes=spec.id===2981,paint=eyes?'#1847aa':'#b49b70',wood=eyes?'#3f76a8':'#e5d8b5';
  const top=eyes?4.1:3.88;
  B(.5,top/2,.07,l,top,.18,paint);
  const glazing=(f,w)=>{
    B(f,1.88,.19,w,2.05,.1,ink);
    B(f,1.88,.25,w-.13,1.9,.05,'#446275');
    B(f,.86,.3,w,.09,.22,wood);
  };
  glazing(.35,l*.25);glazing(.853,l*.26);
  B(spec.door,1.4,.19,1.46,2.8,.08,ink);
  B(spec.door,1.29,.26,1.24,2.51,.06,'#304352');
  B(spec.door,1.2,.32,.07,2.43,.075,aluminum);
  B(.107,1.47,.23,l*.145,2.94,.14,'#332f38');
  for(let i=0;i<8;i++)B(.05+i*.016,1.43,.325,.032,2.8,.06,eyes?'#4277a0':'#62574b');
  const step=(H-top)/(spec.levels-1);
  for(const f of [.25,.75]){
    const d=eyes?.77:f>.5?.95:.24,w=l*.434;
    B(f,(H+top)/2,d/2,w,H-top,d+.02,spec.colour);
    for(let j=0;j<spec.levels-1;j++){
      const y=top+j*step;
      for(const s of [-1,1]){
        const a=f+s*.092;
        B(a,y+.49*step,d+.05,w*.389,step*.64,.11,wood);
        B(a,y+.49*step,d+.127,w*.339,step*.58,.051,eyes?'#496278':'#504d51');
        B(a,y+.615*step,d+.167,w*.34,.067,.05,wood);
      }
      B(f,y+.13*step,d+.085,w+.09,.14,.23,wood);
      B(f,y+.85*step,d+.06,w,.1,.2,wood);
      for(const s of [-1,1])B(f+s*.203,y+step*.5,d+.08,.135,step*.89,.17,wood);
    }
    B(f,H-.21,d+.07,w+.2,.16,.32,wood);
    for(let i=0;i<9;i++)B(f+(i-4)*.046,H-.405,d+.09,.118,.19,.21,wood);
  }
  B(.5,top,.45,l,.18,1,wood);
  B(.5,H,.52,l+.18,.23,1.18,wood);
  if(!eyes){
    B(.5,3.39,.19,l,.83,.22,'#275c46');
    label(.68,2.69,.345,1.21,.25,'2977',ink,true);
    return;
  }
  B(.606,3.43,.41,l*.72,.94,.32,'#e6aa49');
  label(.606,3.44,.59,l*.697,.75,'PRECITA EYES MURAL ARTS', '#e6aa49');
  label(.61,2.82,.34,1.24,.24,'2981','#e6aa49');
  // Projecting two-sided blade. The sign plane follows the street axis.
  const [a,,c]=p(.693*l,0,1.45);
  B(.693,7.35,1.45,.22,5.66,1.08,'#eab14f');
  for(const s of [-1,1])for(const [i,char] of [...'PRECITA EYES'].entries()){
    if(char===' ')continue;
    k.signs.push({name:char,engraved:true,theme:{tint:'#eab14f'},plaque:base+9.83-i*.455,
      letterHeight:.445,projection:.12,front:{a,c,nx:dx*s,nz:dz*s,l:1.82}});
  }
  for(const h of [5.15,9.82])B(.693,h,.89,.084,.105,1.15,ink);
  for(const f of [.35,.853])for(let j=0;j<15;j++){
    const x=f+(j-7)*.016;
    B(x,.435,.203,.016*l,.822,.097,'#70b1bb');
    for(let n=0;n<3;n++)B(x,.21+n*.212+.091*Math.sin(j*.53+n),.261,.015*l,.111,.035,
      ['#df9136','#254278','#eae1b2'][n]);
  }
}

function threshold({axis},ground,{quad}){
  const {x,z,l,dx,dz}=axis;
  const point=(a,d,lift)=>{
    const u=x+a*dx+d*dz,v=z+a*dz-d*dx;
    return [u,ground(u,v)+lift,v];
  };
  const start=.215*l;
  quad(point(start,.11,.055),point(start,2.06,.055),point(l,2.06,.055),point(l,.11,.055),'#226095');
  const arc=(r,t)=>point(.61*l+3.03*r*Math.cos(t),1.08+.92*r*Math.sin(t),.076);
  const colors=['#b74835','#efbe5a','#f3e4b7','#3a889d','#f4dec1','#265483','#ecb241'];
  for(let n=0;n<7;n++)for(let i=0;i<32;i++){
    const a=i*Math.PI/16+n*.106,c=a+.186,r=.06+n*.132;
    quad(arc(r,a),arc(r,c),arc(r+.119,c),arc(r+.119,a),colors[(n+Math.floor(i/8))%7]);
  }
}

function produce({axis},ground,{box},store,offset){
  const {x,z,l,dx,dz}=axis,yaw=-Math.atan2(dz,dx);
  const at=(a,d)=>[x+a*dx+d*dz,z+a*dz-d*dx];
  const fruit=['#db632f','#b7be55','#eaae29','#b23831','#8aac45','#efc74e'];
  // Two runs of wheeled market bins, leaving the store entrance and
  // the through sidewalk clear. Collision follows only the solid cases.
  for(const [lo,hi,count] of [[.045,.505,5],[.675,.953,3]]){
    const w=l*(hi-lo)/count;
    for(let i=0;i<count;i++){
      const a=l*lo+w*(i+.5),[u,v]=at(a,.79),y=ground(u,v);
      if(!Number.isFinite(y))continue;
      box(u,y+.51,v,w-.05,.91,.89,yaw,'#287254');
      box(u,y+.967,v,w-.025,.068,.94,yaw,'#c6b897');
      if(store)store.add(solid(u+offset.x,v+offset.z,w/2,.455,yaw,-Infinity,y+1.12+offset.y));
      for(let j=0;j<7;j++)for(let k=0;k<3;k++){
        const [p,q]=at(a+w*(j-3)/8,.52+k*.246);
        box(p,y+1.056+.031*Math.cos(j+k),q,.145,.147,.164,yaw+j*.31,fruit[(count+i+(k===0?1:0))%6]);
      }
    }
  }
}
