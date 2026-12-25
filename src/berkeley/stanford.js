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
    h.rim[0].length>=12); // A tenant or library can supply the POI label. Check the actual facade below.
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
  const courtyard=(r,j)=>{
    if(!j||r.length!==4)return false;
    const tx=r.reduce((a,p)=>a+p[0]/4,0),tz=r.reduce((a,p)=>a+p[1]/4,0);
    return Math.hypot(tx-qx,tz-qz)<6&&r.every(([a,b])=>Math.hypot(a-tx,b-tz)>80);
  };
  const main=shells.find(h=>h.size>20000&&h.rim.some(courtyard));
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
    gallery(to,main.rim.find(courtyard),common,door);
    gardens(data.cells,qx,qz);
  }
  Object.assign(church,common,{name:'Memorial Church',height:16.6,lift:main?walkHeight:0,
    levels:2,campusArt:{door,edge,entryId:"stanford-memorial-north",approach:36,pitch:-.23,roof:nave,wall:churchWall}});
}

// The eight wood polygons on OpenFreeMap agree with Stanford's survey.
// Centre offsets in metres. Individual canopy positions are estimates.
// https://trees.stanford.edu/treewalks/innerquadtrees-2024-04-30.pdf
function gardens(cells,qx,qz){
  const islands=[[-62,-31],[-69,-2],[-19,-20],[-26,8],[18,21],[26,-9],[61,31],[69,3]];
  const part=(x,z)=>cells.get(Math.floor(x/128)+','+Math.floor(z/128));
  for(const cell of cells.values()){
    if(!cell.trees.length)continue;
    cell.trees=cell.trees.filter(([x,z])=>Math.abs(x-qx)>85||Math.abs(z-qz)>55||
      !islands.some(([u,v])=>(x-qx-u)**2+(z-qz-v)**2<11**2));
  }
  islands.forEach(([u,v],i)=>{
    // Mature feather palms and fans above lower evergreen planting.
    const add=(a,b,type)=>{
      const x=qx+u+a,z=qz+v+b;
      part(x,z)?.trees.push([x,z,'garden',type]);
    };
    add(-2.6,1.2,i===2||i===7?'fanPalm':'featherPalm');
    add(2.5,-2.8,i%3===0?'coastOak':'featherPalm');
    add(3.8,2.9,'shrub');add(-3.1,-3.7,'shrub');
  });
}

// Keep the Quad's mapped walls intact. Standard building parts for the
// shafts and canopy keep the sheltered path open and the roof landable.
// https://community.stanford.edu/ and https://debate.groups.stanford.edu/
function gallery(houses,court,common,door){
  const run=2.78;
  for(let i=0;i<4;i++){
    const [x,z]=court[i],[u,v]=court[(i+1)%4],l=Math.hypot(u-x,v-z);
    const dx=(u-x)/l,dz=(v-z)/l;
    const at=(a,d)=>[x+dx*a+dz*d,z+dz*a-dx*d];
    const a=(door.x-x)*dx+(door.z-z)*dz,dist=(door.x-x)*dz-(door.z-z)*dx;
    const pad=door.length/2+.48;
    const spans=Math.abs(dist)<1.5&&a>pad+10&&a<l-pad-10?[[run,a-pad],[a+pad,l-run]]:[[run,l-run]];
    function piece(start,end,lo,hi,height,fields){
      const [x,z]=at((start+end)/2,(lo+hi)/2);
      houses.push({...common,x,z,height,levels:1,size:(end-start)*(hi-lo),
        rim:[[at(start,hi),at(end,hi),at(end,lo),at(start,lo)]],...fields});
    }
    for(const [start,end] of spans){
      const n=Math.round((end-start)/6.25),step=(end-start)/n;
      for(let j=0;j<=n;j++){
        if(j===n&&end===l-run)continue;
        const m=start+j*step;
        piece(m-.39,m+.39,run-.39,run+.39,3.18,{part:'post',campusArt:{wall(){}}});
      }
      piece(start,end,0,run+.42,6.39,{part:'band',lift:5.93,campusArt:{wall:archway,roof:tileWalk,n}});
    }
  }
}

function tileWalk(b,top,kit){
  const [[x,z],[u,v],,[s,t]]=b.rim[0];
  const l=Math.hypot(u-x,v-z),d=Math.hypot(s-x,t-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,yaw}=surface(x,z,dx,dz,kit),rise=walkHeight-6.39;
  const n=Math.round(l/.49);
  for(let i=0;i<n;i++){
    const a=i*l/n,c=(i+1)*l/n;
    const color=i%3?clay:'#d0714c';
    kit.tri(p(a,top+rise,-d),p(a,top,0),p(c,top,0),color,true);
    kit.tri(p(c,top,0),p(c,top+rise,-d),p(a,top+rise,-d),color,true);
  }
  for(const a of [0,l])kit.tri(p(a,top,0),p(a,top,-d),p(a,top+rise,-d),stone);
  return {x:b.x,z:b.z,w:l/2,d:d/2,yaw,top:top+rise,height(a,c){
    return top+rise*Math.max(0,Math.min(1,((c-z)*dx-(a-x)*dz)/d));
  }};
}

function archway(b,kit){
  if(kit.i)return;
  const {x,z,u,v,l,base,quad}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const n=b.campusArt.n,step=l/n,spring=base-2.82,r=step/2-.4;
  for(let i=0;i<n;i++){
    const mid=(i+.5)*step;
    // A real opening. The intrados joins the shaded rear arch to the
    // sandstone face. Above it, cut the voussoirs around a light keystone.
    const at=(j,radius,d)=>p(mid+radius*Math.cos(j*Math.PI/12),spring+.80*radius*Math.sin(j*Math.PI/12),d);
    for(let j=0;j<12;j++){
      const a=at(j,r,0),c=at(j+1,r,0),e=at(j+1,r+.4,0),f=at(j,r+.4,0);
      quad(a,c,e,f,j===5||j===6?cream:j%3?stone:'#cc9565');
      quad(a,c,at(j+1,r,-.81),at(j,r,-.81),shade);
      quad(f,e,[e[0],base,e[2]],[f[0],base,f[2]],'#dca974');
      const g=at(j,r,-.81),h=at(j+1,r,-.81);
      quad(g,h,[h[0],base,h[2]],[g[0],base,g[2]],'#b28057');
    }
    band(mid,base+.11,.06,.52,.34,.19,cream);
    band(mid,base-.16,-1.88,.21,.31,2.96,'#775033');
  }
  for(let j=0;j<=n;j++){
    const a=j*step;
    band(a,spring-.02,-.42,1.17,.24,1.16,cream);
    band(a,spring-.26,-.42,.98,.24,.98,'#b67c4e');
    band(a,spring-2.94,-.42,.97,.58,.97,'#ab7853');
  }
  band(l/2,base+.29,.06,l,.11,.18,shade);
  band(l/2,base+.43,.12,l,.18,.28,clay);
}

function quadWall(b,{x,z,u,v,l,courtyard,base,wall,box,tri,quad}){
  if(l<12||courtyard&&l<52)return;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,{box,tri,quad});
  const n=Math.round(l/6.4),step=l/n;
  if(courtyard)band(l/2,base+2.71,.04,l,6.7,.06,'#9e7255');
  for(let i=0;i<n;i++){
    const a=step*(i+.5),[px,,pz]=p(a,0,0);
    const door=b.campusArt.door;
    if(Math.hypot(px-door.x,pz-door.z)<door.length/2+step*.32)continue;
    const entry=i%4===2;
    band(a,base+(entry?1.53:2.22),.11,2.19,entry?3.65:2.3,.16,entry?'#4e3330':glass);
    band(a,base+3.48,.14,2.53,.24,.28,'#d3a477');
    band(a,base+2.14,.24,.09,2.4,.09,'#975d40');
    if(!entry)band(a,base+1.07,.15,2.48,.16,.28,'#bc855d');
  }
  band(l/2,wall-.28,.12,l,.25,.43,cream);
  band(l/2,wall-.48,.08,l,.13,.25,shade);
  if(!courtyard)quad(p(0,wall-.78,.9),p(l,wall-.78,.9),p(l,wall,0),p(0,wall,0),clay);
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
  // Recessed fanlights above the copper pulls and concentric archivolts.
  for(const j of [-1,0,1]){
    const a=c+j*l*.286;
    for(let i=0;i<13;i++){
      const t=(i+.5)*Math.PI/13;
      const at=(r,w)=>p(a+Math.cos(t+w)*r,floor+3.55+Math.sin(t+w)*r,.79);
      tri(at(.25,0),at(2.21,-.102),at(2.21,.102),i%2?'#688495':'#435d70');
      quad(at(2.71,-.074),at(2.98,-.074),at(2.98,.074),at(2.71,.074),i%2?'#975a3f':'#b47544');
    }
    band(a,floor+3.57,.81,4.81,.17,.23,cream);
  }
  // Geometric rosettes on the ochre panels flanking the central light.
  for(const s of [-1,1])for(let j=0;j<3;j++){
    const x=c+s*(5.9+2.14*j),y=floor+13.94;
    const spoke=(r,t)=>p(x+r*Math.sin(t),y+r*Math.cos(t),.24);
    for(let i=0;i<12;i++){
      const a=i*Math.PI/6;
      tri(spoke(0,0),spoke(.83,a),spoke(.83,a+Math.PI/6),i%2?cream:'#96563b');
      tri(spoke(.24,a),spoke(.51,a+.16),spoke(.24,a+.42),'#34465f');
    }
  }
  // Abstract tesserae in robes and aureoles, intentionally no copied art.
  const tones=['#57777a','#852f36','#42689a','#7d6957','#f0d3a0'];
  for(const s of [-1,1])for(let j=0;j<10;j++){
    const a=c+s*(1.4+j*.99),y=wall+2.97-j*.45+(j%2)*.17;
    const t=tones[(j+(s>0?2:0))%tones.length];
    band(a,y,.225,.48,.43,.06,gold);
    band(a,y-.06,.27,.255,.28,.04,'#a76a4d');
    quad(p(a-.18,y-.19,.26),p(a+.18,y-.19,.26),p(a+.47,y-1.55,.26),p(a-.43,y-1.46,.26),t);
    tri(p(a-.14,y-.26,.29),p(a+.21,y-.34,.29),p(a+.39,y-1.28,.29),cream);
  }
  // Central medallion and drapery under the stepped gable.
  for(let i=0;i<18;i++){
    const at=(r,t)=>p(c+r*Math.sin(t*Math.PI/9),wall+3+r*Math.cos(t*Math.PI/9),.27);
    tri(at(0,0),at(.76,i),at(.76,i+1),i%2?cream:gold);
  }
  band(c,wall+2.97,.33,.56,.67,.05,'#a9643f');
  tri(p(c,wall+2.84,.34),p(c-1.1,wall-.04,.34),p(c+1.13,wall-.04,.34),'#793238');
  tri(p(c-.04,wall+2.78,.36),p(c+.21,wall+1.8,.36),p(c-.97,wall,.36),cream);
  for(const j of [0,1,2])band(c,wall-.39+j*.17,.21,l+.4,.125,.5,j===1?shade:cream);
}

function nave(b,top,{box,quad,tri}){
  const {x,z,dx,dz,length}=b.campusArt.door;
  const {p,band,yaw}=surface(x,z,dx,dz,{box,quad,tri});
  const w=length*.5,d=16,rise=5.6;
  band(0,top+rise+.03,-d,.39,.24,2*d+.68,clay);
  for(const s of [-1,1]){
    const edge=s*w;
    const slope=(a,k)=>p(edge*k,top+rise*(1-k),a);
    const strip=(a,b,c,e,color)=>{tri(a,b,c,color,true);tri(a,c,e,color,true)};
    // Gentle clay variation across courses. Keep the surveyed ridge continuous.
    for(let i=0;i<48;i++){
      const a=.32-i*(2*d+.32)/48,b=a-(2*d+.32)/48;
      strip(slope(a,0),slope(a,1),slope(b,1),slope(b,0),i%3?clay:'#cb6948');
    }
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
