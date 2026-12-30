// 550 Terry A. Francois Boulevard. OSM contributors via OpenFreeMap
// 20261220_080001_pt 14/2622/6333 feature 279553602 (26 m, six floors).
// https://www.openstreetmap.org/way/27955360
// https://www.openstreetmap.org/node/12827466093 (hinged, numbered entrance)
// Main entry inferred from the only addressed door and recessed approach.
// Setback, white canopy and trees along the curb:
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/20/405316/167811
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/101329/41952
// Adjacent intersection, dark street hardware only:
// https://commons.wikimedia.org/wiki/File:Chase_Center_-_July_2019_(7561).jpg
// Glazing rhythm, finishes, canopy depth, bench and planting sizes estimated.
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {addBench} from '../worlds/earth/benches.js';

const corners=[
  [37.7697352,-122.3865312], [37.7695317,-122.3865098],
  [37.7695274,-122.3865741], [37.7694256,-122.3865688],
  [37.7694256,-122.3865312], [37.7692857,-122.3865205]
];
const near=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1])<.85;

export function apply(data,frame,key,i,j){
  if(i!==2622||j!==6333)return;
  const points=corners.map(c=>frame.position(...c));
  let match;
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.model||h.lift||h.part||h.authored||h.campusArt||h.residence||
       h.entryId||h.rim.length!==1)continue;
    const ring=h.rim[0],n=ring.length;
    const first=ring.findIndex(p=>near(p,points[0]));
    if(first<0||n<6)continue;
    for(const step of [1,-1]){
      const index=k=>(first+step*k+n)%n;
      if(!points.every((p,k)=>near(p,ring[index(k)])))continue;
      if(match)return;
      const edge=k=>index(step===1?k:k+1);
      match={h,entry:edge(2),edges:new Set([edge(0),edge(2),edge(4)])};
    }
  }
  if(!match)return;
  const {h,entry,edges}=match;
  const [x,z]=frame.position(37.7694815,-122.3865719);
  Object.assign(h,{anchor:{x,z},entryEdge:entry,height:26,levels:6,
    unknown:false,shape:'flat',tiered:true,pitched:false,
    campusArt:{edgeHall:true,streetEdges:edges,wall:front,fixtures:true,
      entryId:'sf-terry-francois-550',approach:12,pitch:-.19}});
}

function front(b,k){
  if(k.courtyard)return;
  let {x,z,u,v,l,base}=k;
  if(z>v){[x,u]=[u,x];[z,v]=[v,z]}
  const at=(a,c)=>near([x,z],a)&&near([u,v],c);
  const [ring]=b.rim;
  const edge=[...b.campusArt.streetEdges].find(e=>{
    const a=ring[e],c=ring[(e+1)%ring.length];
    return at(a,c)||at(c,a);
  });
  if(edge===undefined)return;
  const lobby=edge===b.entryEdge;
  const {band,p,yaw}=surface(x,z,(u-x)/l,(v-z)/l,k);
  const box=(s,y,d,w,h,t,c,role)=>band(s,base+y,d,w,h,t,c,role);
  const silver='#c7c9c4',ink='#303e45',glass='#496977',stone='#d6cfbf';
  const bays=lobby?4:l>20?8:6,w=l/bays;
  for(let floor=0;floor<6;floor++){
    const y=floor?5+(floor-1)*4.1:0,h=floor?4.1:5;
    box(l/2,y+h-.42,.09,l,.82,.2,silver);
    box(l/2,y+h-.88,.16,l,.11,.21,ink);
    if(lobby&&!floor)continue;
    for(let n=0;n<bays;n++){
      const a=(n+.5)*w;
      box(a,y+h/2-.34,.06,w-.12,h-1.14,.13,(n+floor)%3?glass:'#587887','pane');
      box(a,y+h-1.64,.15,w-.12,.075,.09,ink);
      box(a,y+h/2-.34,.16,.075,h-1.14,.13,silver);
    }
  }
  for(let i=0;i<=bays;i++){
    const foot=lobby&&i>0&&i<bays?4.04:0;
    box(i*w,12.8+foot/2,.17,.16,25.6-foot,.37,silver);
  }
  box(l/2,25.76,.17,l,.48,.42,stone);
  if(!lobby)return;
  // OSM node 12827466093 (2026, URL above): high confidence hinged
  // entrance. Project onto the actual rendered edge, including reversed rings.
  // Esri aerial above (viewed 2026, capture unknown): medium confidence
  // covered setback. Frames, panel joints and sill sizes estimated, low confidence.
  const m=((b.anchor.x-x)*(u-x)+(b.anchor.z-z)*(v-z))/l;
  for(const side of [-1,1]){
    const door=m+side*.56;
    box(door,1.37,.34,1.05,2.7,.09,'#335260','pane');
    box(door,.14,.42,1.05,.24,.06,silver);
    box(m+side*.14,1.2,.51,.055,.86,.11,'#d5b681');
    for(const y of [.83,1.57])box(m+side*.14,y,.435,.055,.055,.12,silver);
    for(const offset of [.035,1.1])box(m+side*offset,1.37,.4,.065,2.72,.12,silver);
    for(const y of [.4,2.33])box(m+side*1.14,y,.46,.08,.21,.08,ink);
    const span=(side<0?m:l-m)-1.2;
    for(let n=0;n<3;n++){
      const a=m+side*(1.2+(n+.5)*span/3);
      box(a,1.38,.34,span/3-.09,2.64,.1,glass,'pane');
      box(a-side*span/6,1.38,.39,.085,2.72,.17,silver);
      box(a,.11,.4,span/3,.2,.21,ink);
    }
    box(m+side*2.75,1.92,2.55,.18,3.84,.18,silver);
  }
  box(l/2,2.8,.39,l,.14,.16,silver);
  for(let i=0;i<8;i++)box((i+.5)*l/8,3.34,.34,l/8-.08,.93,.1,'#72949d','pane');
  // Separate paving solids with narrow joints, no overlay across the walk.
  box(m,.022,.56,2.34,.044,.27,silver);
  for(let row=0;row<3;row++)for(let col=-1;col<=1;col++)
    box(m+col*1.42,.016,1.27+row*1.15,1.407,.032,1.136,
      (row+col)%2?'#c5c1b7':'#cbc7bc');
  box(m,3.91,1.64,6.24,.2,3.28,'#eeeae1');
  for(let i=-3;i<=3;i++)box(m+i*.93,3.76,1.65,.075,.13,3.22,ink);
  // Keep the approach clear between the paired doors and the curb.
  for(const a of [1.1,l-1.1]){
    box(a,.23,4.35,1.64,.46,1.18,stone);
    box(a,.49,4.35,1.51,.1,1.05,'#54493e');
    for(let n=0;n<5;n++)box(a+(n-2)*.27,.66,4.35,.31,.27+(n%2)*.18,.67,n%2?'#56734d':'#779260');
  }
  for(const a of [l-2.57,l-.86])box(a,.23,2.17,.12,.46,.55,ink);
  for(let n=0;n<4;n++)box(l-1.72,.48,1.96+.14*n,2.04,.09,.11,'#ad7850');
  // One continuous seating line. Local -Z faces the street. The district
  // supplies the world offset and removes this batch when the block unloads.
  if(k.fixtureKit&&k.offset&&!k.parent.userData.previewHall){
    const {T}=k.fixtureKit;
    const seat=new T.Matrix4().makeRotationY(yaw+Math.PI);
    seat.scale(new T.Vector3(2.04/2.78,.525/.52,1));
    seat.setPosition(...p(l-1.72,base,2.17));
    addBench(k.parent,seat,k.offset);
  }
}
