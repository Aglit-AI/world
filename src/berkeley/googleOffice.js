// Gradient Canopy, Mountain View. Simplified outline and west entrance
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/way/741753434
// https://visit.withgoogle.com/plan-your-visit/
// https://big.dk/projects/google-gradient-canopy-16167
// https://www.adamson-associates.com/project/google-gradient-canopy/
// Original interpretation of the silver solar scales, timber and glazing.
// Bay spacing, roof curvature and heights are artistic estimates.
import {G,C} from '../core.js';
import {bindVisitSlab} from './terrain.js';
import {t} from '../i18n.js';
import {addBench} from '../benches.js';
import {LANTERN} from '../anime/look/palette.js';
import {surface} from './campusMasonry.js';

const silver='#e5eef0',wood='#e1ad76',ink='#273e51';
const scales=['#7596ad','#92adbd','#afc6ce','#65859e'];

// The four z14 buffers can clip the same building differently. Only the
// centre tile owns the continuous shell. Leave neighbouring offices alone.
export function googleOffice(data,frame,key,owner){
  const [x,z]=frame.position(37.421969,-122.079598);
  const west=[[37.4209855,-122.0803373],[37.4211827,-122.0804612],
    [37.4215534,-122.0806572],[37.4219362,-122.0807763],
    [37.4223358,-122.0808235]].map(([a,b])=>frame.position(a,b));
  const ring=[];
  let side=west;
  for(let i=0;i<4;i++){
    ring.push(...side);
    side=side.map(([a,b])=>[x+z-b,z+a-x]);
  }
  for(const cell of data.cells.values()){
    cell.houses=cell.houses.filter(h=>{
      if(h.part||h.lift||h.size<450||Math.hypot(h.x-x,h.z-z)>139)return true;
      // A clipped portion retains at least one of the surveyed corners
      // or a stretch of the curved perimeter.
      return !h.rim[0].some(([a,b])=>ring.some(([u,v])=>Math.hypot(a-u,b-v)<2));
    });
  }
  if(!owner)return;
  const k=key(x,z);
  if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
  const [a,c]=frame.position(37.4217445,-122.0807166);
  // OSM node 6943795162 (2022, high confidence public west entry).
  // https://www.openstreetmap.org/node/6943795162
  // Overture buildings 2026-12-16 cites the same way 741753434 v5 (2025).
  const [wx,wz]=ring[2],[ex,ez]=ring[3],length=Math.hypot(ex-wx,ez-wz);
  const dx=(ex-wx)/length,dz=(ez-wz)/length;
  const center=(a-wx)*dx+(c-wz)*dz;
  const at=t=>[wx+dx*(center+t),wz+dz*(center+t)];
  const [ax,az]=at(0);
  const size=ring.reduce((s,[u,v],i)=>{
    const [p,q]=ring[(i+1)%ring.length];
    return s+(u-x)*(q-z)-(v-z)*(p-x);
  },0)/2;
  data.cells.get(k).houses.push({x,z,rim:[ring],size,height:9.6,levels:3,lift:0,
    name:'Google Gradient Canopy',colour:'#41647a',tile:ink,shape:'flat',
    tiered:true,unknown:false,pitched:false,anchor:{x:ax,z:az},
    campusArt:{wall,roof,drawElevation,...storePlan(ax,az,dx,dz,ring),
      splitContact(i,add){
        if(i!==2)return false;
        add(wx,wz,...at(-half));
        add(...at(half),ex,ez);
        return true;
      },
      // The district's shell hook keeps roof contact at the roof instead
      // of filling the footprint to grade. Keep the original header and posts.
      interior(b,kit){
        const {store,offset,solid}=kit;
        if(!store||!offset)return;
        this.fitStore(b,kit);
        store.add(solid(offset.x+ax,offset.z+az,half,.18,-Math.atan2(dz,dx),
          offset.y+b.base+clear,offset.y+b.eave,'wall'));
        // Match the two exposed posts individually. Keep the walk between them open.
        const floor=offset.y+b.base;
        for(const side of [-1,1]){
          const [px,pz]=at(side*postSpan);
          store.add(solid(offset.x+px+dz*postDepth,offset.z+pz-dx*postDepth,
            postWidth/2,postWidth/2,-Math.atan2(dz,dx),floor,floor+postHeight,'thing'));
        }
      },
      entryId:'google-gradient-west',approach:30,pitch:-.21}});
}

// Google confirms the western drop-off in front of the Store.
// https://visit.withgoogle.com/plan-your-visit
// https://visit.withgoogle.com/guide/map/ locates uses, not partitions.
// https://aidlindarlingdesign.com/projects/google-ce/ (photos 04, 09A)
// Timber display niches at varied heights. Inferred west sales bay only,
// not a survey of the 120 ft installation or access to the office floors.
// Local +x runs to the right on entry, +z back out to the plaza.
const reach=12,span=8,finish=.08;
const fixtures=Array.from({length:12},(_,i)=>[
  (i-5.5)*1.05,-8.5+.85*Math.sin(i*.58),1.05,.98
]);
// 2026-12-28. Google guide (undated) and OSM 6943795162 fix the west
// approach. Mark Wickens exterior, 2023-10-12, shows paired glass doors:
// https://9to5google.com/2023/10/12/google-store-mountain-view/
// Lounge photo (undated) https://s3-media0.fl.yelpcdn.com/bphoto/F44fSOGc7J7jtUwlLBa61g/o.jpg
// Sliding travel, lounge placement and soffit inferred. No plan evidence
// for internal links to Cafe, Huddle or office circulation.
const lounges=[[-5,-4,2.78,.84],[5,-4,2.78,.84]];
const lamps=[[-4,-6],[4,-6]],ceiling=4.6,track=-.24;
// West landing. OSM 1228987812 reaches 6943795162 from the junction
// with concrete path 1265262351. Stop short of the drop-off 741753436.
// https://visit.withgoogle.com/guide/map/ and BIG 2023 frontage views.
// Paver spacing, soffit detail and the apron extents are estimates.
function storePlan(ax,az,dx,dz,ring){
  const id='1',name='Google Gradient Canopy',room='Google Store';
  const angle=Math.atan2(-dz,-dx);
  const world=(x,z)=>[ax-dx*x+dz*z,az-dz*x-dx*z];
  const local=(X,Z)=>[-(X-ax)*dx-(Z-az)*dz,(X-ax)*dz-(Z-az)*dx];
  // The slab continues to the facade, but the public crossing is at the
  // recessed sliding leaves. Keep their live contacts in the access graph.
  const exit={id:'google-gradient-west',kind:'exit',name:t('floor.exit','Exit'),x:0,z:track,
    publicEntry:true,outdoors:true,to:[]};
  const plans=[{building:exit.id,id,floorLabel:room,revision:4,y:finish,partial:true,
    estimated:true,trainingEligible:false,source:'https://aidlindarlingdesign.com/projects/google-ce/',
    rooms:[{id:'store',name:room,kind:'room',x:-span,z:-reach,w:2*span,d:reach+track}],
    furniture:[...fixtures,...lounges],doors:[[exit.x,exit.z,2*half,0]],features:[exit],links:[]}];
  const obstacles=[];
  const leaves=[-1,1].map(s=>({s,x:s*half/2,rect:[s*half/2,finish,track,half,clear-finish,.10]}));
  let floor,origin,open=0,last=performance.now();
  function inside(x,z){return Math.abs(x)<span&&z<0&&z>-reach}
  const outline=ring.map(([u,v])=>local(u,v));
  function host(x,z){
    let hit=false;
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [u,v]=outline[i],[a,b]=outline[j];
      if((v>z)!==(b>z)&&x<u+(a-u)*(z-v)/(b-v))hit=!hit;
    }
    return hit;
  }
  let paving;
  const width=5.4,depth=6,cols=12,rows=8;
  function landing({ground,parent,tri}){
    bindVisitSlab(ground,parent,[ax,az,-dx,dz],[[-span,span,0,reach],[-width,width,-depth,0]]);
    const grid=Array.from({length:rows+1},(_,j)=>Array.from({length:cols+1},(_,i)=>{
      const x=width*(2*i/cols-1),z=depth*j/rows,[u,v]=world(x,z);
      const y=ground(u,v)+.045;
      return [u,j===0?floor:Math.max(y,floor+(y-floor)*Math.min(1,j/4)),v];
    }));
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1];
      const color=i===1||i===10?'#a9aaa5':['#d7d3c8','#d3cfc6','#dbd7ce'][(i*7+j*5)%3];
      tri(a,b,c,color);tri(a,c,d,color);
    }
    return (x,z)=>{
      const a=(x/width+1)*cols/2,b=z/depth*rows;
      const i=Math.min(cols-1,Math.floor(a)),j=Math.min(rows-1,Math.floor(b));
      const u=a-i,v=b-j,r=grid[j],q=grid[j+1];
      return (1-Math.max(u,v))*r[i][1]+Math.min(u,v)*q[i+1][1]+
        (u>v?(u-v)*r[i+1][1]:(v-u)*q[i][1]);
    };
  }
  function move(next){
    open=next;
    for(const leaf of leaves){
      leaf.rect[0]=leaf.x=leaf.s*(half/2+open*(half+.1));
      const [u,v]=world(leaf.x,track);
      leaf.hit.x=origin.x+u;
      leaf.hit.z=origin.z+v;
      if(leaf.group)leaf.group.position.x=leaf.x;
    }
  }
  function swept(x,z,next){
    const r=G.player?.shape?.r||C.HERO_RADIUS;
    return leaves.some(leaf=>{
      const end=leaf.s*(half/2+next*(half+.1));
      return Math.hypot(Math.max(0,Math.min(end,leaf.x)-half/2-x,x-Math.max(end,leaf.x)-half/2),
        Math.max(0,Math.abs(z-track)-.05))<r+.002;
    });
  }
  return {id:'google-gradient-west',plans,door:{x:ax,z:az},
    blockedAt(X,Z){
      const [x,z]=local(X,Z);
      if(Math.abs(Math.abs(x)-postSpan)<=postWidth/2&&Math.abs(z-postDepth)<=postWidth/2)return true;
      if(Math.abs(z)<=.18&&Math.abs(x)>=half&&Math.abs(x)<21.9)return true;
      if(Math.abs(x)<half&&z>=0&&z<.18)return false;
      if(!inside(x,z))return host(x,z);
      return floor==null||obstacles.some(([u,,v,w,,d])=>Math.abs(x-u)<=w/2&&Math.abs(z-v)<=d/2);
    },
    walkAt(X,Z){
      const [x,z]=local(X,Z);
      if(paving&&z>=0&&z<=depth&&Math.abs(x)<=width)return paving(x,z);
      if(inside(x,z))return floor;
    },
    fitStore(b,kit){
      floor=b.base+finish;
      origin=kit.offset;
      paving=landing(kit);
      obstacles.length=0;
      salesBay(b,ax,az,dx,dz,kit,obstacles);
      for(const leaf of leaves){
        const [x,z]=world(leaf.x,track);
        leaf.hit=kit.store.add(kit.solid(x+origin.x,z+origin.z,half/2,.05,-angle,
          origin.y+floor,origin.y+b.base+clear,'smooth',{sweepRadius:3.8,noGrip:true}));
        obstacles.push(leaf.rect);
      }
      const restore=()=>{
        const p=G.player?.pos;
        if(!p)return;
        const [x,z]=local(p.x-origin.x,p.z-origin.z);
        if(Math.abs(x)<=half+.1-(G.player.shape?.r||C.HERO_RADIUS)&&Math.abs(z-track)<.55)move(1);
      };
      restore();
      kit.parent.addEventListener('added',restore);
      kit.store.add(kit.solid(origin.x+ax+dz*.98,origin.z+az-dx*.98,6.5,1.4,-angle,
        origin.y+b.base+3.88,origin.y+b.base+4.12,'roof'));
    },
    tickEntry(X,Z){
      if(!origin)return;
      const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000);
      last=now;
      const target=Math.abs(x)<3.95&&Math.abs(z-track)<4.5?1:0;
      if(open===target)return;
      const next=open+Math.sign(target-open)*Math.min(dt*3.6,Math.abs(target-open));
      if(!swept(x,z,next))move(next);
    },
    furnish({T,parent,base},glass){
      const root=new T.Group();
      root.position.set(ax,base+finish,az);
      root.rotation.y=-angle;
      parent.add(root);
      const covers=G.sys.rainCovers??=new Map();
      const mount=()=>{if(parent.parent&&root.parent===parent)covers.set(root,[
        {x:0,z:-reach/2,w:2*span,t:reach,bottom:-.24,top:ceiling},
        {x:0,z:1.19,w:13,t:2.38,bottom:-.35,top:3.8}])};
      const retire=()=>covers.delete(root);
      parent.addEventListener('added',mount);
      parent.addEventListener('removed',retire);
      root.addEventListener('removed',retire);mount();
      const frame=new T.MeshStandardMaterial({color:ink,metalness:.5,roughness:.4});
      const cube=new T.BoxGeometry(),h=clear-finish;
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup);
        frame.dispose();glass.dispose();
        for(const leaf of leaves)if(leaf.group?.parent===root)leaf.group=null;
      });
      for(const leaf of leaves){
        const g=leaf.group=new T.Group();
        g.position.set(leaf.x,0,track);
        root.add(g);
        function part(x,y,w,height,d,mat=frame){
          const m=new T.Mesh(cube,mat);
          m.scale.set(w,height,d);
          m.position.set(x,y,0);
          g.add(m);
        }
        part(0,h/2,half-.09,h-.12,.028,glass);
        for(const s of [-1,1]){
          part(s*(half/2-.0225),h/2,.045,h,.08);
          part(0,h/2+s*(h/2-.03),half-.09,.06,.08);
        }
        part(-leaf.s*(half/2-.16),1.1,.038,.52,.10);
      }
      for(const [x,z] of lamps){
        const light=new T.PointLight(0xffe2bc,16,8,2);
        light.position.set(x,ceiling-.15,z);
        root.add(light);
      }
      if(origin)for(const [x,z] of lounges){
        const [u,v]=world(x,z);
        addBench(parent,new T.Matrix4().makeRotationY(-angle).setPosition(u,floor,v),origin,{
          get inside(){
            const p=G.player?.pos;
            if(!p||Math.abs(p.y-origin.y-floor)>.25)return false;
            const [a,b]=local(p.x-origin.x,p.z-origin.z);
            return inside(a,b)&&Math.abs(a-x)<1.39&&
              (b-z>.83&&b-z<1.34||G.player.seat?.bench&&Math.abs(b-z)<.12);
          }
        });
      }
    },
    mapAt(X,Z,Y){
      const [x,z]=local(X,Z);
      if(floor==null||!inside(x,z)||z>=track||Math.abs(Y-finish)>.65)return;
      return {name,room,id,plans,x,z,planAngle:angle,obstacles,outline:true};
    }};
}

function salesBay(b,ax,az,dx,dz,{box,solid,store,offset},obstacles){
  const {band,p,yaw}=surface(ax,az,dx,dz,{box});
  const floor=b.base+finish;
  function piece(x,z,w,d,height,colour,kind='wall',bottom=floor){
    if(kind!=='floor'&&bottom<floor+2)obstacles.push([x,bottom-b.base,z,w,height,d]);
    band(-x,bottom+height/2,z,w,height,d,colour);
    const [X,,Z]=p(-x,0,z);
    store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw,
      offset.y+bottom,offset.y+bottom+height,kind,{noGrip:true}));
  }
  // A low continuous threshold matches the toe of the adjacent glazing.
  piece(0,-reach/2,2*span,reach,.24,'#ded7c8','floor',floor-.24);
  const height=ceiling;
  for(const s of [-1,1]){
    piece(s*(span+.12),-reach/2,.24,reach,height,'#e8dece');
    for(let i=0;i<12;i++)
      band(-s*(span-.035),floor+1.6,-i-.5,.07,3.2,.94,wood);
  }
  piece(0,-reach-.12,2*span+.48,.24,height,'#d9c3a6');
  piece(0,-reach/2,2*span,reach,.22,'#eee4d3','roof',floor+ceiling);
  for(let i=-12;i<=12;i++)
    band(i*.62,floor+ceiling-.04,-reach/2,.09,.08,reach,wood);
  for(const [x,z] of lamps)
    band(-x,floor+ceiling-.1,z,1.9,.04,.2,LANTERN);
  for(const [x,z,w,d] of lounges){
    piece(x,z,w,d,.52,'#455867','thing');
    for(const s of [-1,1])
      band(-x+s*w/4,floor+.33,z,w/2-.018,.32,d+.012,'#526b7e');
    band(-x,floor+.08,z,w+.01,.16,d+.015,ink);
  }
  // Paving joints and a recessed entrance mat at the existing sill.
  for(let i=1;i<reach;i++)band(0,floor+.001,-i,2*span,.002,.012,'#bcb4aa');
  band(0,floor+.004,-1.32,2*half,.005,1.62,'#61696b');
  // Passage at both ends leads behind the display and back to the entry.
  fixtures.forEach(([x,z,w,d],i)=>{
    const h=1.82+.24*Math.cos(i*.84);
    piece(x,z,w,d,h,wood,'thing');
    for(const s of [-1,1]){
      const face=z+s*d/2;
      band(-x,floor+h-.53,face+s*.012,w-.105,.84,.024,
        ['#d6e5df','#efc7b9','#fff0ce'][i%3]);
      band(-x,floor+h-.91,face+s*.065,w-.08,.06,.13,'#aa7446');
      band(-x,floor+h-.16,face+s*.025,w-.16,.025,.05,LANTERN);
      band(-x,floor+h-.65,face+s*.066,i%2?.21:.44,.38,.055,ink);
      band(-x,floor+h-.65,face+s*.097,i%2?.18:.41,.35,.009,
        ['#639da6','#d78066','#83a47c'][i%3]);
    }
  });
}

// One continuous grid. The first and last half-bays meet at each corner.
const rise=t=>.48+6.8*Math.sin(Math.PI*t)**2;
function roof(b,cap,{quad}){
  const r=b.rim[0],n=40;
  function edge(s,t){
    const k=Math.min(4,Math.floor(t)),f=t-k;
    const [x,z]=r[s*5+k],[u,v]=r[(s*5+k+1)%20];
    return [x+f*(u-x),z+f*(v-z)];
  }
  function point(i,j){
    const a=i/n,c=j/n;
    const west=edge(0,5*c),east=edge(2,5-5*c),north=edge(1,5*a),south=edge(3,5-5*a);
    const coord=k=>(1-a)*(west[k]-(1-c)*r[0][k]-c*r[5][k])+
      a*(east[k]-(1-c)*r[15][k]-c*r[10][k])+(1-c)*south[k]+c*north[k];
    return [coord(0),cap+rise(5*a)+rise(5*c)-.48,coord(1)];
  }
  let row=Array.from({length:n+1},(_,i)=>point(i,0));
  for(let j=1;j<=n;j++){
    const next=Array.from({length:n+1},(_,i)=>point(i,j));
    for(let i=0;i<n;i++){
      const tone=(i+2*j+Math.floor(i/4))%4;
      quad(row[i],row[i+1],next[i+1],next[i],scales[tone]);
    }
    row=next;
  }
  return true;
}

function wall(b,kit){
  const {i,x,z,u,v,l,base,wall:cap,quad}=kit;
  const dx=(u-x)/l,dz=(v-z)/l,c=l/2;
  const {p,band}=surface(x,z,dx,dz,kit);
  const face=(a,d,h,k,depth,t)=>quad(p(a,h,depth),p(d,k,depth),p(d,k-.32,depth),p(a,h-.32,depth),t);
  for(let j=0;j<8;j++){
    const a=l*j/8,d=l*(j+1)/8,h=cap+rise(j/8),k=cap+rise((j+1)/8);
    quad(p(a,cap,0),p(a,h,0),p(d,k,0),p(d,cap,0),j<4?'#8dbac6':'#739db5');
    face(a,d,h,k,.08,silver);
    face(a,d,h-.33,k-.33,.07,wood);
    if(i===2)continue;
    const top=h-.64;
    band(a,(base+top)/2,.08,.15,top-base,.2,j%4?ink:wood);
    if(j%3===1)quad(p(a+.2,base+5,.04),p(a+.2,cap-.2,.04),
      p(d-.2,cap-.2,.04),p(d-.2,base+6,.04),'#6694a9');
  }
  for(const y of [base+3.5,base+4.8,cap-.1])band(c,y,.13,l,.18,.3,silver);
}

// https://visit.withgoogle.com/guide/map/ (2026 access, medium confidence)
// Store east of the public threshold, Cafe and Huddle to the south. Locator
// only. Store finish follows the existing glass sill at the mapped entry.
// https://media.big.dk/2023/10/Gradient-Canopy-23-09-BIG-THA-6241-2288.jpg
// BIG, 2023: sheltered glazed frontage and warm framing (medium). Estimated
// opening, reveal, bay spacing and tint. No measured optical coefficients.
const half=1.65,clear=3;
const postSpan=5.7,postDepth=1.95,postWidth=.2,postHeight=3.88;
function drawElevation(b,kit){
  if(kit.i!==2)return false;
  const {x,z,u,v,l,base,top,parent,T}=kit;
  const dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const {x:ax,z:az}=b.anchor;
  const c=(ax-x)*dx+(az-z)*dz,head=base+clear;
  wall(b,{...kit,wall:top});
  b.doors.push({x:ax,z:az,normal:Math.atan2(dz,-dx),length:2*half,y:base+finish,thresholdDepth:2.38,primary:true});
  // A single two-sided glass mesh. The moving pair rides inside the fixed jambs.
  const vertices=[];
  function pane(a,d,lo,hi){
    const A=p(a,lo,0),B=p(d,lo,0),C=p(d,hi,0),D=p(a,hi,0);
    vertices.push(...A,...B,...C,...A,...C,...D);
  }
  for(const side of [-1,1]){
    const jamb=c+side*half,end=side<0?0:l;
    const span=Math.abs(end-jamb),count=Math.ceil(span/2.6);
    const mid=(jamb+end)/2;
    band(mid,base-4.46,0,span,9.08,.18,ink);
    pane(Math.min(jamb,end),Math.max(jamb,end),base+.08,head);
    band(mid,head,.04,span,.11,.19,ink);
    for(let j=0;j<count;j++){
      const post=jamb+side*(j===0?.09:j*span/count);
      const height=top-base;
      band(post,base+height/2,.08,j===0?.18:.085,height,.21,ink);
      if(j%2===0&&Math.abs(post-c)<6.4)band(post,base+1.98,.29,.15,3.96,.26,wood);
    }
  }
  for(let j=0;j<8;j++){
    const h=rise(j/8)-.65;
    if(h>0)band(j*l/8,top+h/2,.08,.12,h,.2,j%4?ink:wood);
  }
  pane(0,l,head,top);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.computeVertexNormals();
  const glass=new T.Mesh(geometry,new T.MeshStandardMaterial({color:'#77a8b9',
    roughness:.23,transparent:true,opacity:.48,depthWrite:false,side:T.DoubleSide}));
  glass.name='Gradient Canopy west glazing';
  parent.add(glass);
  b.campusArt.furnish(kit,glass.material);
  band(c,head+.08,track,4*half+.2,.16,.16,ink);
  band(c,head+.1,.12,2*half,.2,.32,ink);
  band(c,base+4,.98,13,.24,2.8,wood);
  // Open soffit ribs and two inset luminous strips under the west shelter.
  for(let j=-18;j<=18;j++){
    const light=Math.abs(j)===9;
    band(c+j*.30,base+3.832,1.22,light ? .09:.055,.096,2.14,light?LANTERN:'#ad764c');
  }
  band(c,base+4.2,2.32,13,.32,.22,silver);
  for(const s of [-1,1]){
    band(c+s*postSpan,base+postHeight/2,postDepth,postWidth,postHeight,postWidth,ink);
    band(c+s*postSpan,base+3.79,1.1,.22,.18,2.35,wood);
  }
  return true;
}
