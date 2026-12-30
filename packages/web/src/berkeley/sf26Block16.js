// Valencia, west side between 23rd and 24th. OpenStreetMap contributors,
// OpenFreeMap 20261220_080001_pt /14/2620/6334.pbf, 7 m shared shell.
// Mission Local street photographs: cream surround, transoms and hung sign
// https://missionlocal.org/wp-content/uploads/2016/05/arizmendi2.jpg
// Wood doors, menu and chalkboard, Access SFUSD Insider Guide
// https://missionlocal.org/wp-content/uploads/2022/05/InsiderGuide_Arizmendi.jpg
// Meter context: https://missionlocal.org/wp-content/uploads/2020/03/IMG_6391-e1584913288188.jpg
// Bay division, colours, relief, door widths and sidewalk offsets estimated.
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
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
    if(s!==m)box(s,2.36,.04,w,4.72,.09,ink);
    for(const side of [-1,1])box(s+side*w/2,2.4,.15,.24,4.8,.32,cream);
    box(s,4.8,.16,w+.24,.25,.34,cream);
    box(s,3.25,.14,w,.15,.2,cream);
    if(s===m)continue;
    for(let i=0;i<4;i++){
      const a=s+w*((i+.5)/4-.5);
      box(a,3.7,.11,w/4-.08,.7,.06,'#665451','pane');
      if(s!==m)box(a,1.65,.12,w/4-.1,2.94,.08,glass,'pane');
    }
    if(s!==m)box(s,1.56,.2,.09,3.12,.14,cream);
  }
  for(const y of [5.24,6.72,6.96])box(l/2,y,.12,l,.14,.29,cream);
  for(let i=0;i<24;i++)box((i+.5)*l/24,6.5,.11,.18,.3,.22,'#c89671');
  // https://www.openstreetmap.org/way/258650731 v5 (2022): shared 7 m shell.
  // Mission Local arizmendi2.jpg above (2016 EXIF): high confidence in
  // three lights over six leaves, centre pair ~151/486 of glazed width.
  // InsiderGuide_Arizmendi.jpg above (year unknown): wood kicks, dark red
  // reveals and scored concrete. Depths and widths estimated, low confidence.
  const half=1.20, bay=2*half;
  for(const offset of [-bay,0,bay]){
    box(m+offset,3.78,.12,bay-.12,.86,.056,'#514c45','pane');
    box(m+offset,4.29,.19,bay,.14,.18,cream);
  }
  box(m,4.53,.23,.40*l-.25,.34,.46,'#60372d');
  for(const side of [-1,1]){
    box(m+side*3.65,2.18,.115,.10,4.36,.12,'#69372e');
    box(m+side*3.61,2.18,.21,.1,4.36,.18,cream);
    box(m+side*half,3.78,.19,.12,.91,.18,cream);
    // Open leaves sit outside the 2.4 m public route, with no fixed backing.
    const hinge=m+side*(half+.07);
    for(const depth of [.23,1.30])box(hinge,1.57,depth,.09,3.08,.11,wood);
    box(hinge,3.05,.765,.09,.12,.98,wood);
    box(hinge,.20,.765,.09,.34,.98,wood);
    box(hinge,1.68,.765,.045,2.62,.97,glass,'pane');
    box(hinge+side*.09,1.24,1.30,.10,.46,.045,'#baac89');
    for(let i=0;i<2;i++){
      const a=m+side*(half+(i+.5)*half);
      box(a,1.77,.14,1.10,2.78,.08,i?'#536973':glass,'pane');
      box(a-side*.55,1.59,.19,.10,3.18,.16,cream);
    }
    box(m+side*bay,.13,.14,bay,.26,.19,'#66382f');
    box(m+side*bay,.32,.22,bay,.14,.26,cream);
  }
  for(const offset of [-1.28,0,1.28])box(m+offset,4.47,.49,.025,.30,.03,ink);
  const [a,,c]=p(m,base,0);
  b.doors.push({x:a,z:c,normal:Math.atan2(dz,-dx),length:bay,primary:true,glazedEntry:true});
  box(m,3.88,.579,3.57,.94,.13,wood);
  box(m,3.88,.4,3.46,.84,.05,cream);
  k.signs.push({name:'ARIZMENDI BAKERY',engraved:true,theme:{tint:'#32677b'},
    plaque:base+3.88,letterHeight:.31,projection:.63,front:{a,c,nx:dz,nz:-dx,l:3.36}});
  // The blue menu is on the first pane to the viewer's right (north).
  box(m-1.59,1.53,.24,.34,.44,.07,'#215988');
  box(m-1.59,1.53,.287,.28,.38,.03,cream);
  // Narrow joints expose the lower concrete bed. Keep the door axis clear.
  box(m,.005,1.04,7.2,.01,2.08,'#585557');
  for(let i=0;i<6;i++)for(let row=0;row<2;row++){
    box(m+(i-2.5)*half,.01,.52+row*1.04,1.188,.02,1.028,
      (i+row)%3?'#929193':'#89898c');
  }
  box(m,.027,.27,bay,.018,.18,'#b9b6a9');
  const board=m+2.92;
  for(const d of [.65,1.06]){
    box(board,.57,d,.67,.88,.07,wood);
    for(const side of [-1,1])box(board+side*.3,.51,d,.07,1.02,.08,'#e3af55');
  }
  box(board,1.02,.855,.69,.08,.49,wood);
  box(board,.58,1.11,.52,.75,.035,'#253735');
  for(let i=0;i<5;i++)box(board,.81-i*.108,1.137,i%2?.27:.38,.022,.016,i?'#eee7cf':'#edb969');
}
