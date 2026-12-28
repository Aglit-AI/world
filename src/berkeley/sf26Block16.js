// Valencia, west side between 23rd and 24th. OpenStreetMap contributors,
// OpenFreeMap 20261220_080001_pt /14/2620/6334.pbf, 7 m shared shell.
// Mission Local street photographs: cream surround, transoms and hung sign
// https://missionlocal.org/wp-content/uploads/2016/05/arizmendi2.jpg
// Wood doors, menu and chalkboard, Access SFUSD Insider Guide
// https://missionlocal.org/wp-content/uploads/2022/05/InsiderGuide_Arizmendi.jpg
// Meter context: https://missionlocal.org/wp-content/uploads/2020/03/IMG_6391-e1584913288188.jpg
// Bay division, colours, relief, door widths and sidewalk offsets estimated.
import {surface} from './campusMasonry.js';
import {winding} from './shops.js';

const name='Arizmendi Bakery';
const corners=[
  [37.7526484,-122.4208689], [37.7524788,-122.4208528],
  [37.7524618,-122.4211639], [37.7526315,-122.4211746]
];

export function apply(data,frame,key,i,j){
  if(i!==2620||j!==6334)return;
  const points=corners.map(pair=>frame.position(...pair));
  const [north,south]=points;
  const near=([x,z],[a,c])=>Math.hypot(x-a,z-c)<.95;
  const pin=frame.position(37.7525636,-122.4208796);
  const poi=data.names.find(([n,x,z])=>n===name&&Math.hypot(x-pin[0],z-pin[1])<4);
  if(!poi||poi[3])return;
  let match;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.model||h.lift||h.part||h.authored||h.campusArt||h.residence||
       h.entryId||h.rim.length!==1||Math.hypot(h.x-pin[0],h.z-pin[1])>32)continue;
    const ring=h.rim[0];
    if(ring.length!==4)continue;
    const reverse=winding(ring)<0;
    const start=ring.findIndex(p=>near(p,north));
    const step=reverse?-1:1;
    if(start<0||!points.every((p,n)=>near(ring[(start+n*step+4)%4],p)))continue;
    if(match)return;
    match={h,reverse,edge:reverse?(start+3)%4:start};
  }
  if(!match)return;
  const {h,reverse,edge}=match;
  const anchor={x:north[0]+.45*(south[0]-north[0]),z:north[1]+.45*(south[1]-north[1])};
  Object.assign(h,{name,anchor,entryEdge:edge,height:7,levels:1,unknown:false,
    shape:'flat',tiered:true,pitched:false,colour:'#a5765d',tile:'#827972',
    campusArt:{edgeHall:true,reverse,wall:valencia,streetEdges:new Set([edge]),
      entryId:'sf-valencia-arizmendi-1268',approach:10,pitch:-.2}});
  poi[3]=true;
}

function valencia(b,k){
  if(k.courtyard)return;
  let {x,z,u,v,l,base}=k;
  if(b.campusArt.reverse){[x,u]=[u,x];[z,v]=[v,z]}
  const dx=(u-x)/l,dz=(v-z)/l;
  const {band,p}=surface(x,z,dx,dz,k);
  const box=(s,y,d,w,h,t,c,role)=>band(s,base+y,d,w,h,t,c,role);
  const cream='#f4e8cd',wood='#aa6336',ink='#302732',glass='#425964';
  const m=.45*l;
  // Three separately framed openings in the same brick street wall.
  for(const [s,w] of [[.12*l,.19*l],[m,.40*l],[.83*l,.29*l]]){
    box(s,2.36,.04,w,4.72,.09,ink);
    for(const side of [-1,1])box(s+side*w/2,2.4,.15,.24,4.8,.32,cream);
    box(s,4.8,.16,w+.24,.25,.34,cream);
    box(s,3.25,.14,w,.15,.2,cream);
    for(let i=0;i<4;i++){
      const a=s+w*((i+.5)/4-.5);
      box(a,3.7,.11,w/4-.08,.7,.06,'#665451','pane');
      if(s!==m)box(a,1.65,.12,w/4-.1,2.94,.08,glass,'pane');
    }
    if(s!==m)box(s,1.56,.2,.09,3.12,.14,cream);
  }
  for(const y of [5.24,6.72,6.96])box(l/2,y,.12,l,.14,.29,cream);
  for(let i=0;i<24;i++)box((i+.5)*l/24,6.5,.11,.18,.3,.22,'#c89671');
  // Pale mullions flank the honey-coloured paired doors.
  for(const side of [-1,1]){
    const leaf=m+side*.54;
    box(leaf,1.56,.16,1.07,3.12,.13,wood);
    box(leaf,1.66,.24,.84,2.58,.05,glass,'pane');
    box(leaf,1.09,.29,.87,.09,.08,wood);
    box(m+side*.14,1.22,.34,.043,.48,.08,cream);
    for(let i=0;i<3;i++){
      const a=m+side*(1.51+i*.82);
      box(a,1.72,.14,.77,2.74,.08,i===1?'#526d75':glass,'pane');
      box(a-side*.41,1.59,.19,.086,3.18,.16,cream);
      box(a,.24,.18,.83,.48,.14,cream);
      box(a,2.62,.2,.84,.075,.12,cream);
    }
    box(m+side*1.28,4.29,.33,.033,.82,.04,ink);
  }
  const [a,,c]=p(m,base,0);
  b.doors.push({x:a,z:c,normal:Math.atan2(dz,-dx),length:2.16,primary:true});
  box(m,3.88,.32,3.57,.94,.13,wood);
  box(m,3.88,.4,3.46,.84,.05,cream);
  k.signs.push({name:'ARIZMENDI BAKERY',engraved:true,theme:{tint:'#32677b'},
    plaque:base+3.88,letterHeight:.31,projection:.46,front:{a,c,nx:dz,nz:-dx,l:3.36}});
  // Blue menu case, pavement inlay and a low sandwich board off the door axis.
  box(m+2.28,1.53,.24,.75,.97,.09,'#215988');
  box(m+2.28,1.53,.3,.64,.84,.04,cream);
  for(let i=0;i<6;i++)box(m+2.28,1.8-i*.1,.33,i%2?.36:.5,.022,.02,ink);
  for(let i=0;i<16;i++)box(m+(i-7.5)*.24,.012,.56,.226,.022,.88,i%2?'#aa8873':'#d9b99b');
  const board=m+2.92;
  for(const d of [.65,1.06]){
    box(board,.57,d,.67,.88,.07,wood);
    for(const side of [-1,1])box(board+side*.3,.51,d,.07,1.02,.08,'#e3af55');
  }
  box(board,1.02,.855,.69,.08,.49,wood);
  box(board,.58,1.11,.52,.75,.035,'#253735');
  for(let i=0;i<5;i++)box(board,.81-i*.108,1.137,i%2?.27:.38,.022,.016,i?'#eee7cf':'#edb969');
}
