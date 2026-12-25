import {surface} from './campusMasonry.js';
// Stanford Main Quad, matched against the streamed building outlines.
// Facade proportions and materials from Stanford's architectural history:
// https://orsl.stanford.edu/memorial-church-history
// https://web.stanford.edu/~siegelr/stanford/memchu.html
// https://med.stanford.edu/content/dam/sm/ctsurgery/documents/2019/sandstone-and-tile-2019.pdf
// The post-earthquake church has no tall clock spire. The mosaic here
// is an original geometric interpretation, rendered with the block mesh.
const stone='#e4b881',cream='#f5d9ab',clay='#ba563c',shade='#71493a';
const glass='#28384d',gold='#edb84e',walkHeight=8.1;

export function stanford(data,frame){
  const [cx,cz]=frame.position(37.426918,-122.170506);
  const [fx,fz]=frame.position(37.427163,-122.170360);
  const [qx,qz]=frame.position(37.427487,-122.170262);
  const shells=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(!h.lift&&!h.part&&h.size>600&&Math.hypot(h.x-cx,h.z-cz)<210)shells.push(h);
  }
  const church=shells.find(h=>h.size<4000&&Math.hypot(h.x-cx,h.z-cz)<22&&
    h.rim[0].length>=12&&(!h.name||/memorial church|stanford|main quad/i.test(h.name)));
  if(!church)return;
  const ring=church.rim[0];
  const edge=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    return l>21&&l<30&&u>x&&Math.hypot((x+u)/2-fx,(z+v)/2-fz)<5;
  });
  if(edge<0)return;
  const [x,z]=ring[edge],[u,v]=ring[(edge+1)%ring.length],length=Math.hypot(u-x,v-z);
  const door={x:(x+u)/2,z:(z+v)/2,dx:(u-x)/length,dz:(v-z)/length,length};
  // Some tiles put the entire church inside the adjacent quad building.
  // Share one ground datum and stack the upper nave above its arcade.
  const main=shells.find(h=>h.size>20000&&h.rim.some((r,j)=>{
    if(!j||r.length!==4)return false;
    const tx=r.reduce((a,p)=>a+p[0]/4,0),tz=r.reduce((a,p)=>a+p[1]/4,0);
    return Math.hypot(tx-qx,tz-qz)<6&&r.every(([a,b])=>Math.hypot(a-tx,b-tz)>80);
  }));
  const common={colour:stone,tile:clay,shape:'flat',unknown:false,anchor:{x:door.x,z:door.z},
    pitched:false,tiered:true,metadata:{'building:material':'sandstone'}};
  if(main){
    Object.assign(main,common,{name:'Main Quad',height:walkHeight,levels:1,
      campusArt:{door,wall:quadWall}});
    // Load both parts as one unit. The map can split them at a block edge.
    let from,to;
    for(const cell of data.cells.values()){
      if(cell.houses.includes(church))from=cell.houses;
      if(cell.houses.includes(main))to=cell.houses;
    }
    if(from!==to){from.splice(from.indexOf(church),1);to.push(church)}
  }
  Object.assign(church,common,{name:'Memorial Church',height:16.6,lift:main?walkHeight:0,
    levels:2,campusArt:{door,edge,entryId:"stanford-memorial-north",roof:nave,wall:churchWall}});
}

function quadWall(b,{x,z,u,v,l,courtyard,base,wall,box,tri,quad}){
  if(!courtyard||l<52)return;
  const {p,band,arch}=surface(x,z,(u-x)/l,(v-z)/l,{box,tri,quad});
  const n=Math.round(l/6.4),step=l/n;
  const door=b.campusArt.door;
  for(let i=0;i<n;i++){
    const a=step*(i+.5),[px,,pz]=p(a,0,0);
    if(Math.hypot(px-door.x,pz-door.z)<door.length/2+step*.32)continue;
    arch(a,base-.55,base+3,step*.405,.38,.07,'#443039');
    band(a,base+1.4,.109,step*.42,3.8,.035,'#543c38');
  }
  band(l/2,wall-1.18,.12,l,.25,.43,cream);
  band(l/2,wall-1.41,.08,l,.13,.25,shade);
  quad(p(0,wall-1,.5),p(l,wall-1,.5),p(l,wall,0),p(0,wall,0),clay);
}

function churchWall(b,{x,z,u,v,l,i,wall,base,box,tri,quad}){
  if(l<2.9)return;
  const {p,band,arch}=surface(x,z,(u-x)/l,(v-z)/l,{box,tri,quad});
  if(i!==b.campusArt.edge){
    const n=Math.max(1,Math.floor(l/4));
    for(let j=0;j<n;j++)arch((j+.5)*l/n,wall-5.7,wall-2.7,.71,.22,.06,glass);
    band(l/2,wall-.28,.08,l,.36,.38,cream);
    return;
  }
  const floor=base-b.lift,c=l*.5;
  b.doors.push({x:(x+u)/2,z:(z+v)/2,primary:true,normal:Math.atan2(v-z,x-u),length:l});
  // Three portals, three clerestory lights on each side, and the arched
  // central stained glass. The shared edge can differ by a tile pixel.
  band(c,floor+4.1,.26,l,8.7,.58,stone);
  for(const j of [-1,0,1]){
    const a=c+j*l*.286;
    arch(a,floor-.48,floor+3.55,2.49,.77,.62,'#3e2c31',true);
    for(const k of [-1,1]){
      band(a+k*.89,floor+1.7,.67,1.7,3.57,.052,'#724136');
      for(let h=0;h<3;h++)band(a+k*.89,floor+.66+h*1.01,.71,1.31,.78,.045,'#522e2b');
      band(a+k*.32,floor+1.38,.77,.12,.38,.11,gold);
    }
  }
  for(const h of [7.18,7.62,8.31])band(c,floor+h,.53,l+.5,.2,.66,h===7.62?shade:cream);
  for(let j=0;j<33;j++)band((j+.5)*l/33,floor+7.94,.63,.42,.32,.42,j%2?gold:stone);
  band(c,floor+12.54,.09,l-.7,8.02,.13,'#cd934b');
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const a=c+s*(5.9+2.14*j);
    arch(a,floor+9.22,floor+12.02,.68,.23,.27,glass);
    band(a,floor+10.68,.34,.075,3.25,.075,cream);
    band(a,floor+10.22,.34,1.25,.08,.075,cream);
  }
  arch(c,floor+8.9,floor+12.18,3.12,.6,.24,'#263553',true);
  for(let j=-3;j<=3;j++){
    const a=c+j*.8,h=3.04+Math.sqrt(9.4-(j*.8)**2);
    band(a,floor+9.08+h*.5,.31,.68,h,.06,j%2?'#557b99':'#446387');
    for(let k=1;k<=4;k++)band(a,floor+9.04+k*h/5,.36,.66,.06,.06,gold);
  }
  // Abstract tesserae in robes and aureoles, intentionally no copied art.
  const tones=['#57777a','#852f36','#42689a','#7d6957','#f0d3a0'];
  for(const s of [-1,1])for(let j=0;j<10;j++){
    const a=c+s*(1.4+j*.99),y=wall+.28-Math.max(0,j-2)*.355;
    const t=tones[(j+(s>0?2:0))%tones.length];
    band(a,y,.225,.48,.43,.06,gold);
    band(a,y-.06,.27,.255,.28,.04,'#a76a4d');
    quad(p(a-.18,y-.19,.26),p(a+.18,y-.19,.26),p(a+.47,y-1.55,.26),p(a-.43,y-1.46,.26),t);
    tri(p(a-.14,y-.26,.29),p(a+.21,y-.34,.29),p(a+.39,y-1.28,.29),cream);
  }
  for(const j of [0,1,2])band(c,wall-.39+j*.17,.21,l+.4,.125,.5,j===1?shade:cream);
}

function nave(b,top,{box,quad,tri}){
  const {x,z,dx,dz,length}=b.campusArt.door;
  const {p,band,yaw}=surface(x,z,dx,dz,{box,quad,tri});
  const w=length*.5,d=16,rise=5.6;
  for(const s of [-1,1]){
    const edge=s*w;
    const slope=(a,k)=>p(edge*k,top+rise*(1-k),a);
    const strip=(a,b,c,e)=>{tri(a,b,c,clay,true);tri(a,c,e,clay,true)};
    strip(slope(.32,0),slope(.32,1),slope(-2*d,1),slope(-2*d,0));
    for(let j=0;j<3;j++){
      const h=.28*j;
      quad(p(0,top+rise-h,.38),p(edge,top-h,.38),
        p(edge,top-h-.25,.38),p(0,top+rise-h-.25,.38),j===1?shade:cream);
    }
    band(edge,top-.1,-d,.45,.35,2*d+.5,cream);
  }
  for(const depth of [0,-2*d])tri(p(-w,top,depth),p(0,top+rise,depth),p(w,top,depth),stone);
  for(let j=-9;j<=9;j++){
    const a=j*w/11,h=rise*(1-Math.abs(j/11))-.92;
    if(h>.2)band(a,top+h*.5,.11,w/11-.04,h,.11,j%3?'#d79748':'#dab15e');
  }
  band(0,top+rise+.85,0,.22,2,.22,gold);
  band(0,top+rise+1.05,0,1.22,.2,.22,gold);
  const [cx,,cz]=p(0,top,-d);
  return {x:cx,z:cz,w,d,yaw,top:top+rise,height(a,c){
    return top+rise*Math.max(0,1-Math.abs((a-cx)*dx+(c-cz)*dz)/w);
  }};
}
