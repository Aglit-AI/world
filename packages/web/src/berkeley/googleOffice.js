// Gradient Canopy, Mountain View. Simplified outline and west entrance
// © OpenStreetMap contributors, ODbL https://www.openstreetmap.org/way/741753434
// https://visit.withgoogle.com/plan-your-visit/
// https://big.dk/projects/google-gradient-canopy-16167
// https://www.adamson-associates.com/project/google-gradient-canopy/
// Original interpretation of the silver solar scales, timber and glazing.
// Bay spacing, roof curvature and heights are artistic estimates.
import {G,C} from '../core.js';
import {bindVisitSlab} from './terrain.js';
import {locale,t} from '../i18n.js';
import {addBench} from '../worlds/earth/benches.js';
import {LANTERN} from '../characters/look/palette.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';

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
        add(wx,wz,...at(-leafWidth));
        add(...at(leafWidth),ex,ez);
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
// Google owner views of the lit opening through the display to event seating.
// https://visit.withgoogle.com/visitor-experience/google-store/
// https://store.google.com/us/magazine/google_store_mountain_view?hl=en-US
// Fitted excerpt of the 120 ft installation documented by Aidlin Darling.
// Each bay has one plan, contact and finish envelope. No closed room here.
const fixtures=[];
for(const side of [-1,1])for(let i=0;i<5;i++){
  const x=side*(1.575+1.05*i);
  fixtures.push([x,-8.6+1.08*(i/4)**2,1.05,1.04]);
}
// 2026-12-28. Google guide (undated) and OSM 6943795162 fix the west
// approach. Mark Wickens exterior, 2023-10-12, shows paired glass doors:
// https://9to5google.com/2023/10/12/google-store-mountain-view/
// Lounge photo (undated) https://s3-media0.fl.yelpcdn.com/bphoto/F44fSOGc7J7jtUwlLBa61g/o.jpg
// Lounge placement and soffit inferred. See west leaf evidence below. No plan evidence
// for internal links to Cafe, Huddle or office circulation.
const lounges=[[-5,-4,2.78,.84],[5,-4,2.78,.84],[0,-11.42,2.78,.84]];
// West sales bay. The architect documents whitewashed display tables,
// dark steel trim and reclaimed valley oak. Pair count and placement inferred.
// https://www.chi-athenaeum.org/the-2024-american-architecture-awards-winners/2024/11/15/google-retail-store-charleston-east-mountain-view-california-2023/
const tables=[-1,1].map(side=>[side*1.98,-4,.86,2.08]);
const lamps=[[-4,-6],[4,-6],[0,-10.12]],ceiling=4.6,track=0;
// Store, public west elevation. Open and closed views in the Google guide:
// https://www.gstatic.com/marketing-cms/assets/images/50/cf/5f9a9fe44806a50efa3114574964/google-store-1.webp
// https://www.gstatic.com/marketing-cms/assets/images/d4/55/63922aae43a1b1685c523b6da75a/pinweels-2.webp
// Outward swing with metal kicks and push bars. Frame fit and speed estimated.
const half=1.65,clear=3,leafWidth=half-.07,leafDepth=.12;
// West landing. OSM 1228987812 reaches 6943795162 from the junction
// with concrete path 1265262351. Stop short of the drop-off 741753436.
// https://visit.withgoogle.com/guide/map/ and BIG 2023 frontage views.
// Paver spacing, soffit detail and the apron extents are estimates.
function storePlan(ax,az,dx,dz,ring){
  const id='1',name='Google Gradient Canopy',room='Google Store';
  const angle=Math.atan2(-dz,-dx);
  const world=(x,z)=>[ax-dx*x+dz*z,az-dz*x-dx*z];
  const local=(X,Z)=>[-(X-ax)*dx-(Z-az)*dz,(X-ax)*dz-(Z-az)*dx];
  // One crossing at the hinge plane for field, map, access and walk.
  // https://visit.withgoogle.com/plan-your-visit/ west drop-off and ramp.
  // One exterior feature. Select seating from the clear aisle facing the
  // cushions, never from within a solid, through a window or outdoors.
  const plaza=/^es(?:-|$)/i.test(locale)?'Plaza oeste':'West plaza';
  const seatNames=['Window seating · left on entry','Window seating · right on entry','Rear seating through the oak display'];
  const seats=lounges.map(([x,z,,d],i)=>({
    id:'google-store-seat-'+i,kind:'seat',name:seatNames[i],
    x,z:z+d/2+.62,to:[]
  }));
  const exit={id:'google-gradient-west',kind:'exit',name:t('floor.exit','Exit')+' · '+plaza,x:0,z:track,
    publicEntry:true,outdoors:true,to:[]};
  const plans=[{building:exit.id,id,floorLabel:room,revision:8,y:finish,partial:true,
    estimated:true,trainingEligible:false,source:'https://aidlindarlingdesign.com/projects/google-ce/',
    rooms:[{id:'store',name:room,kind:'room',x:-span,z:-reach,w:2*span,d:reach+track}],
    furniture:[...fixtures,...lounges,...tables],doorIds:[exit.id],doors:[[exit.x,exit.z,2*leafWidth,0]],
    glazingLines:[[-span,track,-half,track],[half,track,span,track]],features:[exit,...seats],links:[]}];
  const obstacles=[];
  const leaves=[-1,1].map(s=>({s,x:s*leafWidth/2,z:track,turn:0,
    rect:[s*leafWidth/2,finish,track,leafWidth,clear-finish,leafDepth]}));
  let floor,datum,origin,open=0,last=performance.now();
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
      return [u,j<=3?floor:floor+(y-floor)*(j-3)/(rows-3),v];
    }));
    for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
      const a=grid[j][i],b=grid[j+1][i],c=grid[j+1][i+1],d=grid[j][i+1];
      // Pale, level concrete at the approach. Keep the same sampled seams
      // in both meshes. No new steps across the mapped shared path.
      const color=['#d9d2c5','#d6cfc3','#d8d0c4'][(Math.floor(i/2)+Math.floor(j/2)*5)%3];
      tri(a,b,c,color);tri(a,c,d,color);
      // Hairline concrete joints on the sampled paving, along triangle edges.
      const seam=(p,q,r,s,k)=>{
        const lift=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t+.002,a[2]+(b[2]-a[2])*t];
        const l=lift(p,s,0),m=lift(q,r,0),n=lift(q,r,k),o=lift(p,s,k);
        tri(l,m,n,'#afa89d');tri(l,n,o,'#afa89d');
      };
      if(i>0&&i%2===0)seam(a,b,c,d,.012);
      if(j>0&&j%2===0)seam(d,a,b,c,.014);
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
    const t=next*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
    for(const leaf of leaves){
      leaf.turn=leaf.s*t;
      leaf.rect[0]=leaf.x=leaf.s*leafWidth*(1-c/2);
      leaf.rect[2]=leaf.z=track+leafWidth*s/2;
      // Access overlays use bounding boxes. Movement uses the exact OBB.
      leaf.rect[3]=leafWidth*c+leafDepth*s;
      leaf.rect[5]=leafWidth*s+leafDepth*c;
      const [u,v]=world(leaf.x,leaf.z),q=leaf.hit;
      q.x=origin.x+u;q.z=origin.z+v;
      q.c=Math.cos(leaf.turn-angle);q.s=Math.sin(leaf.turn-angle);
      if(leaf.group){
        leaf.group.position.set(leaf.x,0,leaf.z);
        leaf.group.rotation.y=leaf.turn;
      }
    }
  }
  function gap(leaf,x,z,fraction){
    const t=fraction*Math.PI/2,c=Math.cos(t),s=Math.sin(t);
    const u=leafWidth-leaf.s*x,v=z-track;
    return Math.hypot(Math.max(0,Math.abs(u*c+v*s-leafWidth/2)-leafWidth/2),
      Math.max(0,Math.abs(v*c-u*s)-leafDepth/2));
  }
  function swept(x,z,next){
    const r=G.player?.shape?.r||C.HERO_RADIUS;
    // Midpoint dilation bounds every corner throughout each arc, including
    // a reversal. The two leaves keep their pose if a walker is in the way.
    const arc=Math.hypot(leafWidth,leafDepth/2)*Math.abs(next-open)*Math.PI/2;
    const n=Math.max(1,Math.ceil(arc/.035));
    for(let i=0;i<n;i++){
      const q=open+(next-open)*(i+.5)/n;
      for(const leaf of leaves)if(gap(leaf,x,z,q)<r+.002+arc/(2*n))return true;
    }
    return false;
  }
  const reviewObstacles=()=>obstacles.slice(0,-2).concat(
    leaves.map(l=>[l.s*leafWidth,finish,track+leafWidth/2,leafDepth,clear-finish,leafWidth]));
  return {id:'google-gradient-west',plans,door:{x:ax,z:az},
    blockedAt(X,Z){
      const [x,z]=local(X,Z);
      if(Math.abs(Math.abs(x)-postSpan)<=postWidth/2&&Math.abs(z-postDepth)<=postWidth/2)return true;
      if(Math.abs(z)<=.18&&Math.abs(x)>=leafWidth&&Math.abs(x)<21.9)return true;
      if(leaves.some(leaf=>gap(leaf,x,z,open)===0))return true;
      if(z>=0&&Math.abs(x)<span&&z<=depth)return false;
      if(!inside(x,z))return host(x,z);
      return floor==null||obstacles.some(([u,,v,w,,d],i)=>i<obstacles.length-2&&Math.abs(x-u)<=w/2&&Math.abs(z-v)<=d/2);
    },
    walkAt(X,Z){
      const [x,z]=local(X,Z);
      if(paving&&z>=0&&z<=depth&&Math.abs(x)<=width)return paving(x,z);
      if(inside(x,z))return floor;
    },
    fitStore(b,kit){
      floor=b.base+finish;
      datum=kit.ground(ax,az);
      origin=kit.offset;
      paving=landing(kit);
      obstacles.length=0;
      salesBay(b,ax,az,dx,dz,kit,obstacles);
      for(const leaf of leaves){
        const [x,z]=world(leaf.s*leafWidth,track);
        leaf.hit=kit.store.add(kit.solid(x+origin.x,z+origin.z,leafWidth/2,leafDepth/2,-angle,
          origin.y+floor,origin.y+b.base+clear,'smooth',{sweepRadius:3.8,noGrip:true}));
        obstacles.push(leaf.rect);
      }
      move(open);
      const restore=()=>{
        const p=G.player?.pos;
        if(!p)return;
        const [x,z]=local(p.x-origin.x,p.z-origin.z);
        const r=G.player.shape?.r||C.HERO_RADIUS;
        if(Math.abs(p.y-origin.y-floor)>1.9)return;
        if(Math.abs(x)<leafWidth-leafDepth/2-r-.005&&z>track-r-.1&&z<track+leafWidth+r+.1)move(1);
      };
      restore();
      kit.parent.addEventListener('added',restore);
      kit.store.add(kit.solid(origin.x+ax+dz*.98,origin.z+az-dx*.98,6.5,1.4,-angle,
        origin.y+b.base+postHeight,origin.y+b.base+postHeight+.24,'roof'));
    },
    tickEntry(X,Z){
      if(!origin)return;
      const [x,z]=local(X,Z),now=performance.now(),dt=Math.min(.1,(now-last)/1000);
      last=now;
      const target=Math.abs(x)<4.6&&Math.abs(z-track)<5.4?1:0;
      if(open===target)return;
      const next=open+Math.sign(target-open)*Math.min(dt*2.65,Math.abs(target-open));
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
        {x:0,z:1.19,w:13,t:2.38,bottom:-.35,top:postHeight-finish}])};
      const retire=()=>covers.delete(root);
      parent.addEventListener('added',mount);
      parent.addEventListener('removed',retire);
      root.addEventListener('removed',retire);mount();
      // The bay hangs over a real opening. Scene-local artwork on
      // the back wall is lettering only, never an exterior map label.
      function painted(w,h,x,y,z,horizontal,paint){
        const canvas=document.createElement('canvas');
        canvas.width=horizontal?1024:256;canvas.height=horizontal?768:256;
        const ctx=canvas.getContext('2d');
        if(!ctx)return;
        paint(ctx);
        const map=new T.CanvasTexture(canvas);
        map.colorSpace=T.SRGBColorSpace;
        const geo=new T.PlaneGeometry(w,h);
        const mat=horizontal?new T.MeshStandardMaterial({map,roughness:.68}):
          new T.MeshBasicMaterial({map,alphaTest:.45});
        const face=new T.Mesh(geo,mat);
        face.position.set(x,y,z);
        if(horizontal)face.rotation.x=-Math.PI/2;
        face.receiveShadow=horizontal;root.add(face);
        geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
      }
      painted(1.62,1.62,0,2.1,-reach+.012,false,ctx=>{
        ctx.fillStyle='#fff9ee';ctx.font='bold 219px sans-serif';
        ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText('G',128,136);
      });
      // PlaneGeometry UVs run wall to wall. Deterministic board lengths
      // and warm grain on the existing finish, below the entry mat.
      painted(2*span,reach,0,.002,-reach/2,true,ctx=>{
        ctx.fillStyle='#96653d';ctx.fillRect(0,0,1024,768);
        for(let j=0;j<48;j++){
          const y=16*j;
          for(let i=-1;i<6;i++){
            const start=i*192+(j*73)%192;
            ctx.fillStyle=['#dba371','#c99059','#d49d69','#d2a06e','#c99663'][(i+5+j*3)%5];
            ctx.fillRect(start+.45,y+.6,191.55,15.4);
            for(let n=0;n<5;n++){
              ctx.strokeStyle=n%2?'rgba(94,47,24,.14)':'rgba(255,219,145,.19)';
              const line=y+2+n*2.8;
              ctx.beginPath();ctx.moveTo(start,line);
              ctx.bezierCurveTo(start+60,line+2*Math.cos(j+n),start+87,line-2,start+192,line);
              ctx.stroke();
            }
          }
        }
      });
      const frame=new T.MeshStandardMaterial({color:'#adb4b8',metalness:.5,roughness:.4});
      const cube=new T.BoxGeometry(),h=clear-finish;
      cube.addEventListener('dispose',function cleanup(){
        cube.removeEventListener('dispose',cleanup);
        frame.dispose();glass.dispose();
        for(const leaf of leaves)if(leaf.group?.parent===root)leaf.group=null;
      });
      for(const leaf of leaves){
        const g=leaf.group=new T.Group();
        g.position.set(leaf.x,0,leaf.z);g.rotation.y=leaf.turn;
        root.add(g);
        function part(x,y,w,height,d,mat=frame,depth=0){
          const m=new T.Mesh(cube,mat);
          m.scale.set(w,height,d);
          m.position.set(x,y,depth);
          g.add(m);
        }
        part(0,h/2+.055,leafWidth-.09,h-.23,.028,glass);
        for(const s of [-1,1]){
          part(s*(leafWidth/2-.0225),h/2,.045,h,.08);
          part(0,s>0?h-.03:.085,leafWidth-.09,s>0?.06:.17,.08);
        }
        // Wickens west storefront. Outside pull and inside push rail
        // on opposite faces of the glass, within the same swept envelope.
        const grip=-leaf.s*(leafWidth/2-.14);
        const edge=leafDepth/2;
        part(grip,1.1,.034,.58,.024,frame,edge-.012);
        for(const y of [.84,1.36])part(grip,y,.034,.035,.022,frame,.025);
        part(0,1.07,leafWidth-.09,.058,.026,frame,-edge+.013);
        for(const side of [-1,1])
          part(side*(leafWidth/2-.069),1.07,.048,.058,.020,frame,-.024);
      }
      for(const [x,z] of lamps){
        const light=new T.PointLight(0xffe2bc,16,8,2);
        light.position.set(x,ceiling-.15,z);
        root.add(light);
      }
      if(origin)for(const [x,z,w,d] of lounges){
        const [u,v]=world(x,z);
        addBench(parent,new T.Matrix4().makeRotationY(-angle).setPosition(u,floor,v),origin,{
          get inside(){
            // On a stream replacement rebind only the occupied seat.
            // Bench probes while standing still use the clear front strip.
            const occupied=G.player?.seat;
            const p=occupied?.bench?occupied:G.player?.pos;
            if(!p||Math.abs(p.y-origin.y-floor)>.25)return false;
            const [a,b]=local(p.x-origin.x,p.z-origin.z);
            if(!inside(a,b)||Math.abs(a-x)>=w/2)return false;
            if(occupied?.bench)return Math.abs(b-z)<.05;
            const gap=b-z-d/2;
            return gap>=(G.player.shape?.r||C.HERO_RADIUS)-.001&&gap<.92;
          }
        });
      }
    },
    mapAt(X,Z,Y){
      const [x,z]=local(X,Z);
      if(floor==null||!inside(x,z)||z>=track||Math.abs(Y+datum-floor)>.65)return;
      return {name,building:exit.id,room,id,plans,x,z,planAngle:angle,obstacles,reviewObstacles,outline:true};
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
  piece(0,-reach/2,2*span,reach,.24,'#c99663','floor',floor-.24);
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
    // Keep a single collision and map envelope. The cushions used to
    // end 30 mm below an opaque block and project past its sides.
    const [X,,Z]=p(-x,0,z);
    store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw,
      offset.y+floor,offset.y+floor+.52,'thing',{noGrip:true}));
    obstacles.push([x,finish,z,w,.52,d]);
    band(-x,floor+.08,z,w-.14,.16,d-.11,ink);
    band(-x,floor+.245,z,w,.17,d,'#364553');
    for(const side of [-1,1]){
      const centre=-x+side*w/4;
      band(centre,floor+.425,z,w/2-.012,.19,d,'#455867');
      band(centre,floor+.478,z+d/2-.001,w/2-.018,.009,.004,'#82949d');
    }
  }
  // Each island shares its full floor envelope with the plan and solids.
  // Steel inset display pads stay inside the whitewashed cabinetry footprint.
  const wash='#eadbc2',steel='#394449';
  for(const [x,z,w,d] of tables){
    piece(x,z,w,d,.86,wash,'thing');
    for(const j of [-1,0,1]){
      const [X,,Z]=p(-x,0,z+j*.62);
      store.add(solid(offset.x+X,offset.z+Z,.275,.195,yaw,
        offset.y+floor+.86,offset.y+floor+.924,'thing'));
      const at=z+j*.62;
      band(-x,floor+.871,at,.55,.022,.39,steel);
      band(-x,floor+.889,at,.51,.014,.35,'#f6f1e6');
      band(-x,floor+.908,at,.18,.024,.28,ink);
      band(-x,floor+.922,at,.15,.004,.25,['#7ba9af','#e3b589','#96ae87'][j+1]);
    }
  }
  band(0,floor+.006,-1.32,2*half,.005,1.62,'#61696b');
  // The two pilasters stay within the first pair of oak module footprints.
  // Clear 2.10 m under the narrow steel reveal, sill flush with the floor.
  piece(0,-8.6,2.1,1.04,.56,steel,'smooth',floor+2.62);
  for(const s of [-1,1]){
    band(s*1.072,floor+1.57,-8.6,.044,3.14,1.04,steel);
    for(let i=0;i<3;i++)
      band((i-1)*.67,floor+2.9,-8.6+s*.531,.58,.43,.022,'#fff7df');
  }
  // Backrest contained by the lounge plan. Keep the seating axis and
  // saved stand position free on the side facing the cabinet.
  piece(0,-11.76,2.76,.16,.46,'#364353','smooth',floor+.52);
  fixtures.forEach(([x,z,w,d],i)=>{
    const top=3.18+.17*Math.sin(i*1.71);
    piece(x,z,w,d,.87,'#b37f4e','thing');
    const [X,,Z]=p(-x,0,z);
    store.add(solid(offset.x+X,offset.z+Z,w/2,d/2,yaw,
      offset.y+floor+.87,offset.y+floor+top,'smooth',{noGrip:true}));
    obstacles[obstacles.length-1][4]=top;
    const openHeight=top-.87;
    band(-x,floor+.87+openHeight/2,z,w-.09,openHeight,.082,'#bc8450');
    for(const side of [-1,1]){
      const face=z+side*(d/2-.014);
      if(Math.abs(x)>1.6||Math.sign(x)===side)
        band(-x-side*(w/2-.022),floor+.87+openHeight/2,z,.044,openHeight,d,wood);
      for(let row=0;row<3;row++){
        const y=.87+row*.59;
        band(-x,floor+y+.024,z+side*.28,w-.09,.048,.478,wood);
        const small=(row+i)%3===0,bw=small ? .155 : .35,bh=small ? .28 : .215;
        for(const u of small?[-.18,.18]:[0]){
          band(-x+u,floor+y+.048+bh/2,z+side*.28,bw,bh,.075,ink);
          band(-x+u,floor+y+.048+bh/2,z+side*.32,bw-.018,bh-.02,.01,
            ['#8db8b8','#e6a579','#abc797','#a6b4da'][(i+row)%4]);
        }
        band(-x,floor+y+.58,z+side*.427,w-.16,.02,.058,LANTERN);
      }
      band(-x,floor+2.664,z+side*.28,w-.09,.048,.478,wood);
      band(-x,floor+(2.688+top)/2,face,w-.15,top-2.79,.025,'#fff4d9');
      for(let k=1;k<4;k++)band(-x,floor+k*.21,face+side*.016,w-.055,.012,.006,'#885739');
    }
    band(-x,floor+top-.025,z,w-.09,.05,d,wood);
    for(let j=-2;j<=2;j++){
      const h=.08+.09*Math.cos(j+i)**2;
      band(-x+j*.205,floor+ceiling-.08-h/2,z,.116,h,.86+.15*Math.sin(i+j),wood);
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
  for(const y of (i===2?[base+4.8,cap-.1]:[base+3.5,base+4.8,cap-.1]))band(c,y,.13,l,.18,.3,silver);
}

// https://visit.withgoogle.com/guide/map/ (2026 access, medium confidence)
// Store east of the public threshold, Cafe and Huddle to the south. Locator
// only. Store finish follows the existing glass sill at the mapped entry.
// https://media.big.dk/2023/10/Gradient-Canopy-23-09-BIG-THA-6241-2288.jpg
// BIG, 2023: sheltered glazed frontage and warm framing (medium). Estimated
// opening, reveal, bay spacing and tint. No measured optical coefficients.
const postSpan=5.7,postDepth=1.95,postWidth=.2,postHeight=5.38;
function drawElevation(b,kit){
  if(kit.i!==2)return false;
  const {x,z,u,v,l,base,top,parent,T}=kit;
  const dx=(u-x)/l,dz=(v-z)/l;
  const {p,band}=surface(x,z,dx,dz,kit);
  const {x:ax,z:az}=b.anchor;
  const c=(ax-x)*dx+(az-z)*dz,head=base+clear;
  wall(b,{...kit,wall:top});
  b.doors.push({x:ax,z:az,normal:Math.atan2(dz,-dx),length:2*leafWidth,y:base+finish,thresholdDepth:2.38,primary:true});
  // Plain vision glass on leaves, patterned fixed lights on either side.
  const vertices=[],uv=[];
  function pane(a,d,lo,hi){
    const A=p(a,lo,0),B=p(d,lo,0),C=p(d,hi,0),D=p(a,hi,0);
    vertices.push(...A,...B,...C,...A,...C,...D);
    const u=.12;
    uv.push(a/u,lo/u,d/u,lo/u,d/u,hi/u,a/u,lo/u,d/u,hi/u,a/u,hi/u);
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
      // Keep the transom and the west vision panels free of opaque timber fins.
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
  geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  // The closed side lights show a dot screen over a readable shop. Keep
  // the moving vision lights independent. Spacing and optics estimated.
  const pattern=document.createElement('canvas');
  pattern.width=pattern.height=32;
  const ctx=pattern.getContext('2d');
  if(ctx){
    ctx.fillStyle='rgba(154,190,197,.30)';ctx.fillRect(0,0,32,32);
    ctx.fillStyle='rgba(244,245,236,.81)';
    for(const i of [8,24])for(const j of [8,24]){
      ctx.beginPath();ctx.arc(i,j,1.25,0,2*Math.PI);ctx.fill();
    }
  }
  const texture=ctx?new T.CanvasTexture(pattern):null;
  if(texture){
    texture.colorSpace=T.SRGBColorSpace;
    texture.wrapS=texture.wrapT=T.RepeatWrapping;
  }
  const material=new T.MeshStandardMaterial({color:ctx?'#ffffff':'#9abec5',map:texture,
    roughness:.23,transparent:true,opacity:ctx?1:.3,depthWrite:false,side:T.DoubleSide});
  const glass=new T.Mesh(geometry,material);
  glass.name='google-gradient-west/fixed-lights';
  parent.add(glass);
  geometry.addEventListener('dispose',()=>{material.dispose();texture?.dispose()});
  b.campusArt.furnish(kit,new T.MeshStandardMaterial({color:'#b0cbd0',roughness:.2,
    transparent:true,opacity:.22,depthWrite:false,side:T.DoubleSide}));
  for(const s of [-1,1])band(c+s*(half-.035),base+clear/2,0,.07,clear,.16,silver);
  // Individual white letters across the transom and next pane on the right.
  // Transparent between glyphs. The existing opaque shop atlas would seal it.
  const label=document.createElement('canvas');
  label.width=512;label.height=96;
  const font=label.getContext('2d');
  if(font){
    font.font='500 74px sans-serif';font.textAlign='center';font.textBaseline='middle';
    font.fillStyle='#fafaf6';font.fillText('Google Store',256,48,496);
    const map=new T.CanvasTexture(label);map.colorSpace=T.SRGBColorSpace;
    const inkFace=new T.MeshBasicMaterial({map,alphaTest:.36});
    const plane=new T.PlaneGeometry(6.04,1.12);
    const name=new T.Mesh(plane,inkFace);
    name.name='google-gradient-west/letters';
    name.position.set(...p(c-1.23,base+4.05,.22));
    name.rotation.y=Math.atan2(dz,-dx);
    parent.add(name);
    plane.addEventListener('dispose',()=>{inkFace.dispose();map.dispose()});
  }
  band(c,head+.1,.12,2*half,.2,.32,ink);
  band(c,base+postHeight+.12,.98,13,.24,2.8,silver);
  // Open soffit ribs and two inset luminous strips under the west shelter.
  for(let j=-18;j<=18;j++){
    const light=Math.abs(j)===9;
    band(c+j*.30,base+postHeight-.048,1.22,light ? .09:.055,.096,2.14,light?LANTERN:'#bec4c3');
  }
  band(c,base+postHeight+.32,2.32,13,.32,.22,silver);
  for(const s of [-1,1]){
    band(c+s*postSpan,base+postHeight/2,postDepth,postWidth,postHeight,postWidth,ink);
    band(c+s*postSpan,base+postHeight-.09,1.1,.22,.18,2.35,silver);
  }
  return true;
}
