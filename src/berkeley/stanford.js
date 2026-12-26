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
    if(!h.lift&&!h.part&&!h.campusArt&&!h.authored&&!h.model&&h.size>600&&Math.hypot(h.x-cx,h.z-cz)<210)shells.push(h);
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
    levels:2,campusArt:{door,edge,art:{id:'stanford-memorial-mosaic',x:door.x+door.dz*6,z:door.z-door.dx*6,radius:2.4},entryId:"stanford-memorial-north",approach:36,pitch:-.23,roof:nave,skyline:naveSky,wall:churchWall}});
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
    // One folded tile roof above each corner post. Leave the passage open.
    piece(0,run,0,run,6.39,{part:'band',lift:5.93,campusArt:{wall(){},roof:cornerRoof}});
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

function cornerRoof(b,top,kit){
  const [[x,z],[u,v]]=b.rim[0],l=Math.hypot(u-x,v-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,yaw}=surface(x,z,dx,dz,kit);
  // The eaves project .42 m past the post on both adjoining runs.
  const rise=walkHeight-6.39,slope=rise/(l+.42);
  const valley=p(l,top+rise-l*slope,0),corner=p(0,top+rise,-l);
  kit.tri(corner,p(0,top+rise,0),valley,clay,true);
  kit.tri(corner,valley,p(l,top+rise,-l),'#cb6948',true);
  return {x:b.x,z:b.z,w:l/2,d:l/2,yaw,top:top+rise,height(a,c){
    const along=(a-x)*dx+(c-z)*dz,out=l+(a-x)*dz-(c-z)*dx;
    return top+rise-slope*Math.max(0,Math.min(l,along,out));
  }};
}

function tileWalk(b,top,kit){
  const [[x,z],[u,v],,[s,t]]=b.rim[0];
  const l=Math.hypot(u-x,v-z),d=Math.hypot(s-x,t-z),dx=(u-x)/l,dz=(v-z)/l;
  const {p,yaw}=surface(x,z,dx,dz,kit),rise=walkHeight-6.39;
  const n=Math.round(l/.49);
  // Combine each pair of adjacent clay strips without changing the pattern.
  for(let i=0;i<n;i+=i%3?2:1){
    const a=i*l/n,c=Math.min(n,i+(i%3?2:1))*l/n;
    const color=i%3?clay:'#d0714c';
    kit.tri(p(a,top+rise,-d),p(a,top,0),p(c,top,0),color,true);
    kit.tri(p(c,top,0),p(c,top+rise,-d),p(a,top+rise,-d),color,true);
  }
  for(const a of [0,l])kit.tri(p(a,top,0),p(a,top,-d),p(a,top+rise,-d),stone);
  return {x:b.x,z:b.z,w:l/2,d:d/2,yaw,top:top+rise,height(a,c){
    return top+rise*Math.max(0,Math.min(1,((c-z)*dx-(a-x)*dz)/d));
  }};
}

const archCurve=Array.from({length:8},(_,i)=>{
  const angle=(i+1)*Math.PI/8;
  return [Math.cos(angle),.8*Math.sin(angle)];
});

function archway(b,kit){
  if(kit.i)return;
  const {x,z,u,v,l,base,quad}=kit;
  const {p,band}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const n=b.campusArt.n,step=l/n,spring=base-2.82,r=step/2-.4;
  for(let i=0;i<n;i++){
    const mid=(i+.5)*step;
    // A real opening. The intrados joins the shaded rear arch to the
    // sandstone face. Above it, cut the voussoirs around a light keystone.
    let a=p(mid+r,spring,0),f=p(mid+r+.4,spring,0),g=p(mid+r,spring,-.81);
    for(let j=1;j<=archCurve.length;j++){
      const [cos,sin]=archCurve[j-1];
      const c=p(mid+r*cos,spring+r*sin,0),e=p(mid+(r+.4)*cos,spring+(r+.4)*sin,0);
      const h=p(mid+r*cos,spring+r*sin,-.81);
      quad(a,c,e,f,j===4||j===5?cream:j%3?stone:'#cc9565');
      quad(a,c,h,g,shade);
      quad(f,e,[e[0],base,e[2]],[f[0],base,f[2]],'#dca974');
      quad(g,h,[h[0],base,h[2]],[g[0],base,g[2]],'#b28057');
      a=c;f=e;g=h;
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

export function churchWall(b,{x,z,u,v,l,i,wall,base,box,tri,quad}){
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

// Keep the same ridge over the streamed church in the distant block mesh.
const naveDepth=32,naveRise=5.6;
function naveSky(b,top,triangle){
  const {x,z,dx,dz,length}=b.campusArt.door;
  const {p}=surface(x,z,dx,dz,{});
  const w=length/2,front=p(0,top+naveRise,0),back=p(0,top+naveRise,-naveDepth);
  const left=p(-w,top,0),right=p(w,top,0);
  const farLeft=p(-w,top,-naveDepth),farRight=p(w,top,-naveDepth);
  triangle(left,farLeft,back,clay);
  triangle(left,back,front,clay);
  triangle(front,back,farRight,'#cb6948');
  triangle(front,farRight,right,'#cb6948');
  triangle(left,front,right,stone);
  triangle(farRight,back,farLeft,stone);
}

function nave(b,top,{box,quad,tri}){
  const {x,z,dx,dz,length}=b.campusArt.door;
  const {p,band,yaw}=surface(x,z,dx,dz,{box,quad,tri});
  const w=length*.5,d=naveDepth/2,rise=naveRise;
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

// Hoover Tower. OpenFreeMap 14/2632/6352 supplies the setbacks, bearing and
// centre. The outer 87 m polygon is the envelope, not a second 37 m shaft.
// https://architectplanning.stanford.edu/hoover-tower (285 feet, Quad view)
// https://www.argcs.com/project/hoover-tower/ (concrete and red clay tile)
// https://www.hoover.org/press/court-rules-li-rui-collection-remain-hoover-institution-stanford-university
// Window recesses, fluting and lantern proportions estimated from photos.
const ivory='#efe2cb',reveal='#ccbaa4',stoneLight='#faedd9',dark='#344152';
const tilt=.259,cos=Math.cos(tilt),sin=Math.sin(tilt);
export function hoover(data,frame){
  const [x,z]=frame.position(37.427617,-122.166987);
  let cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128));
  const at=(a,d)=>[x+cos*a+sin*d,z+sin*a-cos*d];
  // Parts can lie on either side of a 128 m cell boundary after a rebase.
  // Re-home them together, with one ground sample and one streaming lifetime.
  for(let i=Math.floor((x-12)/128);i<=Math.floor((x+12)/128);i++)
  for(let j=Math.floor((z-24)/128);j<=Math.floor((z+8)/128);j++){
    const c=data.cells.get(i+','+j);
    if(!c)continue;
    c.houses=c.houses.filter(h=>{
      const a=(h.x-x)*cos+(h.z-z)*sin,d=(h.x-x)*sin-(h.z-z)*cos;
      if(Math.abs(a)>5||d< -4||d>21||h.size>1800)return true;
      cell??=c;
      return false;
    });
  }
  if(!cell)return;
  const anchor={x,z};
  function tier(w,d,north,lift,height,art,name){
    const rim=[at(-w,north+d),at(w,north+d),at(w,north-d),at(-w,north-d)];
    const [u,v]=at(0,north);
    cell.houses.push({x:u,z:v,anchor,rim:[rim],size:4*w*d,height,lift,
      tiered:true,shape:'flat',unknown:false,colour:ivory,tile:'#c8b8a5',
      metadata:{'building:material':'concrete'},campusArt:{wall:hooverWall,...art},name});
  }
  tier(18.55,18.55,0,0,11);
  tier(12.45,12.45,0,11,15);
  tier(4.95,2.28,20.83,0,19,{entryId:'stanford-hoover-north',approach:44,pitch:-.55},'Hoover Tower');
  tier(6.6,4.62,13.93,11,19);
  tier(4.22,4,14.15,19,22);
  tier(9.32,9.32,0,15,65,{roof:hooverCrown,skyline:hooverSky});
}

// Recessed windows stay in the wall batch when small trim is culled.
function hooverWall(b,kit){
  const {x,z,u,v,l,i,base,wall,quad}=kit,c=l/2;
  const {p,band,arch}=surface(x,z,(u-x)/l,(v-z)/l,kit);
  const face=(a,y,w,h,d,t)=>quad(p(a-w/2,y,d),p(a-w/2,y+h,d),p(a+w/2,y+h,d),p(a+w/2,y,d),t);
  band(c,wall-.17,.04,l+.26,.3,.34,stoneLight);
  if(b.height===65){
    // Three tall blind arches per side. The wide middle pier steps up at the deck.
    band(c,wall+.75,0,7.5,1.56,.5,ivory);
    band(c,wall+1.58,0,7.68,.12,.65,stoneLight);
    for(const s of [-1,1])face(c+s*.67,wall-2.85,.81,1.74,.05,dark);
    const spring=wall-5.45;
    for(const a of [c-5.36,c,c+5.36]){
      const foot=base+.1;
      face(a,foot,3.18,spring-foot,.045,'#d5c5b0');
      for(const s of [-1,1]){
        face(a+s*1.53,foot,.12,spring-foot,.095,reveal);
        band(a+s*1.68,(foot+spring)/2,.13,.2,spring-foot,.35,stoneLight);
      }
      for(let k=0;k<12;k++){
        const at=(j,r,d)=>p(a+r*Math.cos(j*Math.PI/12),spring+r*Math.sin(j*Math.PI/12),d);
        kit.tri(p(a,spring,.045),at(k+1,1.59,.045),at(k,1.59,.045),'#d5c5b0');
        quad(at(k,1.59,.045),at(k+1,1.59,.045),at(k+1,1.77,.31),at(k,1.77,.31),'#b69e82');
      }
      for(const s of [-1,1]){
        const m=a+s*.83;
        face(m,spring-2.45,1.08,2.45,.10,dark);
        for(let k=0;k<6;k++){
          const at=j=>p(m+.54*Math.cos(j*Math.PI/6),spring+.54*Math.sin(j*Math.PI/6),.10);
          kit.tri(p(m,spring,.10),at(k+1),at(k),dark);
        }
        band(m,spring-1.03,.14,.055,2.65,.05,'#786e62');
        band(m,spring-2.51,.18,1.28,.14,.39,stoneLight);
      }
    }
    for(let k=0;k<(i%2?5:1);k++)face(c,spring-6.15-k*8.2,.95,1.92,.11,dark);
    return;
  }
  if(b.campusArt.entryId&&!i){
    b.doors.push({x:(x+u)/2,z:(z+v)/2,primary:true,normal:Math.atan2(v-z,x-u),length:l});
    arch(c,base-.2,base+7.05,2.83,.64,.15,'#50433c',true);
    for(const s of [-1,1]){
      band(c+s*1.03,base+1.85,.23,1.96,3.92,.1,'#604439');
      band(c+s*.22,base+1.6,.31,.09,.72,.1,gold);
    }
    for(let j=-2;j<=2;j++)band(c+j*.87,base+6.04,.24,.065,4.47,.13,'#ae865d');
    return;
  }
  if(b.height!==11)return;
  for(let j=-4;j<=4;j++){
    if(!i&&Math.abs(j)<2)continue;
    const a=c+j*3.87;
    face(a,base+1.45,1.69,6.57,.06,dark);
    band(a,base+4.67,.13,.088,6.48,.13,reveal);
    for(const h of [1.4,4.93,8.05])band(a,base+h,.16,1.93,.16,.35,stoneLight);
  }
}

function hooverCrown(b,cap,kit){
  const {x,z}=b,{quad,tri,box}=kit;
  const point=(t,r,h)=>[x+r*Math.cos(t),cap+h,z+r*Math.sin(t)];
  const step=Math.PI/4;
  // Octagonal carillon, fluted vertical piers and dark grilles.
  for(let j=0;j<8;j++){
    const t=tilt+j*step;
    const [u,,v]=point(t-step/2,8.36,0);
    const {p,band}=surface(u,v,-Math.sin(t),Math.cos(t),kit);
    const c=8.36*Math.sin(step/2),r=1.55;
    const face=(a,y,w,h,d,color)=>quad(p(a-w/2,cap+y,d),p(a-w/2,cap+y+h,d),p(a+w/2,cap+y+h,d),p(a+w/2,cap+y,d),color);
    face(c,0,2*c,10,0,ivory);
    face(c,1.02,2*r,4.87,.08,'#262939');
    for(let k=0;k<10;k++){
      const at=m=>p(c+r*Math.cos(m*Math.PI/10),cap+5.89+r*Math.sin(m*Math.PI/10),.08);
      tri(p(c,cap+5.89,.08),at(k+1),at(k),'#262939');
    }
    band(c,cap+.86,.11,3.45,.32,.48,stoneLight);
    band(c,cap+8.32,.22,.55,.57,.42,reveal);
    band(c,cap+9.87,-.06,2*c+.09,.26,.36,stoneLight);
    for(const s of [-1,0,1])band(c+s*.79,cap+4.06,.12,.05,5.82,.07,'#655e58');
    const angle=t-step/2;
    box(...point(angle,8.19,4.67),1.12,8.41,1.94,-angle,stoneLight);
    // Cut the flutes across the outer face of the corner, not the arch plane.
    const flute=(a,h)=>[x+Math.cos(angle)*8.78-Math.sin(angle)*a,cap+h,z+Math.sin(angle)*8.78+Math.cos(angle)*a];
    for(let k=-2;k<=2;k++){
      const a=k*.29;
      quad(flute(a,1.2),flute(a,8.73),flute(a+.075,8.73),flute(a+.075,1.2),reveal);
    }
    for(let k=0;k<2;k++){
      const m=t+(k-1)*step/2;
      tri([x,cap+10,z],point(m+step/2,k?8.36:7.72,10),point(m,k?7.72:8.36,10),ivory);
    }
  }
  for(let j=0;j<4;j++){
    const [a,,d]=point(tilt+(2*j+1)*step,11.24,0);
    box(a,cap+1.59,d,2.25,3.18,2.25,-tilt,ivory);
    const corner=k=>[a+1.65*Math.cos(tilt+(2*k+1)*step),cap+3.18,d+1.65*Math.sin(tilt+(2*k+1)*step)];
    for(let k=0;k<4;k++)tri(corner(k),[a,cap+6.44,d],corner(k+1),k%2?stoneLight:'#dcc5a3');
  }
  // Latitude bands on a red-tiled dome taper into a slotted stone lantern.
  const layers=[[7.59,10,ivory],[7.48,10.3,ivory]];
  for(let j=1;j<=10;j++){
    const a=j*Math.PI/23;
    layers.push([7.48*Math.cos(a),10.3+6.53*Math.sin(a),j%2?'#b04a36':'#bd543d']);
  }
  layers.push([1.96,16.77,reveal],[1.91,17,stoneLight],[1.57,17.27,ivory],
    [1.47,20.19,ivory],[1.08,20.99,ivory],[.4,21.56,stoneLight],[.34,21.87,ivory]);
  for(let i=1;i<layers.length;i++){
    const [r,h]=layers[i-1],[s,y,t]=layers[i];
    for(let j=0;j<32;j++){
      const a=j*step/4,c=a+step/4;
      const paint=y===20.19&&j%4===0?dark:t;
      const q=point(a,r,h),u=point(a,s,y),v=point(c,s,y),w=point(c,r,h);
      tri(q,u,v,paint,y<16.74);tri(q,v,w,paint,y<16.74);
      if(i===layers.length-1)tri(u,[x,cap+y,z],v,ivory);
    }
  }
  return {x,z,w:8.36,d:8.36,yaw:-tilt,top:cap+21.87,height(a,c){
    const radius=Math.hypot(a-x,c-z);
    if(radius<1.64)return cap+21.87;
    if(radius>7.48)return cap+10;
    return cap+10.3+6.53*Math.sqrt(1-(radius/7.48)**2);
  }};
}

// Seen from the Main Quad, the crown rises well above the tiled arcades.
// Eight-sided drum, paired dark openings and a low-poly red dome. All
// vertices go into the ordinary horizon batch, with no per-frame work.
function hooverSky({x,z},top,triangle){
  const point=(i,r,h)=>[x+r*Math.cos(tilt+(i-.5)*Math.PI/4),top+h,z+r*Math.sin(tilt+(i-.5)*Math.PI/4)];
  const rings=[[8.36,0],[8.36,10,ivory],[7.48,10.3,stoneLight],[6.37,13.7,'#ab4933'],
    [4.1,15.72,'#be523a'],[1.68,16.77,'#ca6042'],[1.48,20.2,ivory],[0,21.87,stoneLight]];
  for(let i=0;i<8;i++){
    for(let j=1;j<rings.length;j++){
      const [r,h]=rings[j-1],[s,y,col]=rings[j];
      const a=point(i,r,h),b=point(i,s,y),d=point(i+1,r,h);
      if(s)triangle(a,b,point(i+1,s,y),col);
      triangle(a,point(i+1,s,y),d,col);
    }
    const u=point(i+.28,7.98,1.4),v=point(i+.72,7.98,1.4);
    const a=point(i+.28,7.98,7.25),b=point(i+.72,7.98,7.25);
    triangle(u,a,b,dark);triangle(u,b,v,dark);triangle(a,point(i+.5,7.95,8.44),b,dark);
  }
}
