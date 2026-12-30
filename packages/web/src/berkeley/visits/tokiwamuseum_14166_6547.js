// ときわミュージアム · OSM contributors, relation 8095158 outer 287208623.
// https://www.openstreetmap.org/copyright · Ube master plan p23, museum entrance.
// https://www.mapple.net/spot/35000199/ · door and eaves dimensions are visual fits.
import * as T from 'three';
import {bindVisitSlab} from '../terrain.js';
import {G} from '../../core.js';
import {addBench} from '../../worlds/earth/benches.js';
import {box as solid,covers} from '../../mechanics/climb/solids.js';
import {handmade,preserved} from '../handmade.js';

const id='ube-tokiwa-museum',entryId=id+'-main',name='ときわミュージアム';
const source='https://www.city.ube.yamaguchi.jp/_res/projects/default_project/_page_/001/005/707/allpage_1.pdf#page=27';
const yaw=Math.atan2(32.7,50),c=Math.cos(yaw),s=Math.sin(yaw);
// +x northeast to Sculpture Hill, +z southeast across the passage.
const left=-5.2,right=.55,back=-16.85,front=-10.5,mid=-2.5,half=1.2;
const lamps=[[-3.8,3.02,-8],[-1,3.02,-8],[-3.8,3.02,-5],[-1,3.02,-5],[-3.8,3.02,-6.5],[-1,3.02,-6.5],[-2.4,3.02,-13]];
const seats=[[2.2,-12.2],[5.65,-12.2]],seatWidth=1.8,seatDepth=.428;
const posts=[left+.24,right-.24].flatMap(x=>[[x,front+.46],[x,-3.65]]);
const tree=[-9.7,-6.2,.34,2.24],pot=[-7.55,-8.36,.46,.53],courtEdge=-12.8;
const jamb=.035,clear=2*(half-jamb),paneZ=front-.105;
// Exterior context for a visitor looking out. The plan ends at the seat
// ends and the photographed apple court. It never changes outdoor HUD ownership.
const endX=seats[1][0]+seatWidth/2,endZ=seats[0][1]-seatDepth/2;
const approach=[[left,front],[right,front],[right,endZ],[endX,endZ],
  [endX,-3.2],[right,-3.2],[right,.4],[left,.4],[left,-3.2],[courtEdge,-3.2],[courtEdge,front]];
const columnFootprints=posts.map(([x,postZ])=>({kind:'partition',points:Array.from({length:16},(_,n)=>{
  const a=n*Math.PI/8;return [x+.2*Math.cos(a),postZ+.2*Math.sin(a)];
})}));
// Relation 8095158, main outer only. Orthogonal fit to the 30 OFM corners.
// City plan p23, museum guide and UBE Art Trip p20 support uses, not
// these partition axes. One continuous, estimated 1F reconstruction.
const corners=[[-47.5,.4],[-36.2,.4],[-36.2,-2.9],[-30.4,-2.9],[-30.4,.4],
  [left,.4],[left,front],[-35.3,front],[-35.3,back],[-41,back],[-41,-25],
  [-47.5,-25],[-47.5,-28.5],[-22,-28.5],[-22,-32.3],[-7.4,-32.3],
  [-7.4,-37.3],[-5.5,-37.3],[-5.5,-45.6],[-.2,-45.6],[-.2,-64],
  [-3.6,-64],[-3.6,-70],[4.8,-70],[4.8,back],[right,back],[right,-3.2],
  [12,-3.2],[12,6.2],[-47.5,6.2]];
const rooms=[],floorBands=[],screens=[],slots=[],doors=[],fixtures=[],markers=[];
function zone(name,x,z,r,b,finish='stone',kind='room'){
  rooms.push({name,x,z,w:r-x,d:b-z,kind});
  floorBands.push([x,r,z,b,finish]);
}
zone('彫刻ビジターセンター',-7.4,-32.3,4.8,back,'oak','hall');
zone('展示通路',-22,-32.3,-7.4,-22.8);
zone('展示室',-41,-28.5,-22,back,'oak');
zone('収蔵庫',-47.5,-28.5,-41,-25);
zone('事務室',-7.4,-37.3,4.8,-32.3);
zone('スタッフルーム',-5.5,-45.6,4.8,-37.3);
zone('管理通路',-.2,-64,4.8,-45.6);
zone('管理倉庫',-3.6,-70,4.8,-64);
zone('休憩所',-35.3,back,-22,front);
zone('ミュージアムショップ',-22,back,left,front,'oak');
zone('展示回廊',-47.5,.4,right,6.2);
zone('展示コーナー',-36.2,-2.9,-30.4,.4);
zone('イベントホール',right,-3.2,12,6.2,'oak');
const wet=['授乳室','女子トイレ','男子トイレ','多目的トイレ'];
function divide(a,b,z,x,span=2,side=false,privateDoor=false){
  const l=x-span/2,r=x+span/2;
  for(const [p,q] of [[a,l],[r,b]])if(q>p)
    screens.push(side?[z,(p+q)/2,.14,q-p]:[(p+q)/2,z,q-p,.14]);
  doors.push(side?[z,x,0,span]:[x,z,span,0]);
  if(privateDoor)slots.push([x,z+.16]);
}
for(let n=0;n<4;n++){
  const a=-22+n*3.65;
  zone(wet[n],a,-22.8,a+3.65,back,'wet');
  screens.push([a,(-22.8+back-.07)/2,.14,back+22.73]);
  divide(a+.07,a+3.58,-22.8,a+1.25,1.2,false,true);
  if(n)markers.push({kind:n===3?'accessibleRestroom':'restroom',name:wet[n],x:a+1.25,z:-21.5,to:[]});
}
screens.push([-7.4,(-22.8+back-.07)/2,.14,back+22.73]);
divide(left-.07,right,back,mid,3);
divide(-7.4,4.8,-32.3,2);
divide(-5.5,4.8,-37.3,2);
divide(-.2,4.8,-45.6,2);
divide(-.2,4.8,-64,2);
divide(-28.5,-22.8,-22,-25.6,2.8,true);
divide(-28.5,-25,-41,-26.7,1.8,true);
divide(-35.3,-22.07,back,-31,2.6);
divide(back+.07,front,left,-13.4,2.5,true);
screens.push([(-22.07+left-.07)/2,back,left+22,.14]);
divide(back+.07,front,-22,-13.4,2.5,true);
divide(left,right,.4,mid,2.4);
divide(-36.2,-30.4,.4,-33.3,3);
divide(.4,6.2,right,3.4,2.6,true);
markers.push({kind:'art',name:'彫刻展示',x:-26,z:-20.55,to:[]},
  {kind:'studio',name:'工作コーナー',x:-3.2,z:-27.6,to:[]},
  {kind:'shop',name:'ショップ',x:-12,z:-13.4,to:[]});
markers.push({kind:'service',name:'彫刻案内',x:.4,z:-19.4,to:[]});
function atRoom(x,z){
  return rooms.find(r=>x>=r.x&&x<=r.x+r.w+1e-6&&z>=r.z&&z<=r.z+r.d+1e-6);
}
function fit(type,x,z,w,d,h){fixtures.push({type,x,z,w,d,h})}
function bench(x,z){fit('bench',x,z,1.8,.428,.52)}
// Open centre for the through route to the library, workshops and gallery.
fit('guide',1.9,-19.4,.84,3.6,1.04);
for(const z of [-23,-26.3,-29.6])fit('books',4.38,z,.5,3.12,2.08);
for(const x of [-5.5,-.8]){
  fit('craft',x,-27.8,2.75,1.16,.76);
  bench(x,-26.65);
}
for(const x of [-19.5,-15,-10.5])fit('case',x,-31.2,2.1,1,1.69);
for(const x of [-36,-31,-26]){
  fit('case',x,-19.1,1.36,1.36,1.75);
  bench(x,-21.5);
}
for(const z of [-24,-27.56])fit('case',-30,z,1.35,1.1,1.7);
for(const x of [-45,-42.7])fit('rack',x,-27.9,2,.78,2.3);
for(const [x,z] of [[-4.9,-35.6],[-2,-35.6],[-3.1,-41.7]]){
  fit('desk',x,z,2,.86,.78);bench(x,z+1.02);
}
for(const x of [-1.8,1,3.6])fit('rack',x,-69.22,2,.85,2.2);
for(const z of [-48,-53,-58,-62])fit('rack',4.22,z,.82,2.6,2.12);
bench(-26,-12);
for(const x of [-18,-13,-8]){
  fit('books',x,-11.02,3.84,.54,2.1);
  fit('case',x,-15.67,2.25,1.2,1.42);
}
for(const x of [-44,-38,-28,-22,-16,-10,-4])fit('case',x,5.15,1.3,1.22,1.56);
fit('case',-33.3,-1.65,2.5,1,1.62);
for(const x of [4,8.6])for(const z of [-.7,1.9,4.5])bench(x,z);
for(let i=0;i<4;i++){
  const a=-22+3.65*i;
  fit('basin',a+3,-20.36,.83,1.06,.86);
  fit(i?'wc':'change',a+1.2,-17.59,i ? .78:1.86,1.14,i ? .93:.91);
}
for(const r of rooms){
  const nx=Math.ceil(r.w/5),nz=Math.ceil(r.d/5);
  for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
    lamps.push([r.x+r.w*(i+.5)/nx,3.02,r.z+r.d*(j+.5)/nz]);
}

const museumPlans=[{building:id,id:'0',revision:4,partial:true,floorLabel:'1F',y:0,estimated:true,trainingEligible:false,source,
  rooms:[...rooms,{name:'エントランス',kind:'hall',x:left,z:back,w:right-left,d:front-back},
    {name:'屋外通路',kind:'room',outdoors:true,x:courtEdge,z:endZ,w:endX-courtEdge,d:.4-endZ,visitRings:[approach]}],
  doors:[[mid,front,clear,0],...doors],doorIds:[entryId,...doors.map((_,i)=>id+'-inner-'+i)],links:[],
  footprints:[...columnFootprints,...screens.map(([x,z,w,d])=>({kind:'partition',points:[
    [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]}))],
  furniture:[...seats.map(([x,z])=>[x,z,seatWidth,seatDepth]),...fixtures.map(({x,z,w,d})=>[x,z,w,d])],
  glazingLines:[[left,paneZ,mid-half,paneZ],[mid+half,paneZ,right,paneZ],[right,front,right,-14]],
  features:[...markers.map((m,i)=>({...m,id:id+'-point-'+i,estimated:true})),{id:entryId,entryId,kind:'exit',publicEntry:true,name:'屋外通路',outdoors:true,estimated:true,x:mid,z:front,to:[]}]}];

export function apply(data,frame,key,i,j){
  if(i!==14166||j!==6547)return;
  const [X,Z]=frame.position(33.9485,131.282);
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z];
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c];
  // Require both ends of the covered link and the two distant corners.
  // OFM groups unrelated houses under one feature, so never match on feature id.
  const matches=[];
  for(const part of data.cells.values())for(const h of part.houses){
    if(Math.abs(h.x-X)>75||Math.abs(h.z-Z)>75||h.rim?.length!==1)continue;
    const ring=h.rim[0];
    const indices=[[-8.7,-14.35],[-1.27,-2.96],[-4.24,2.99],[-10.19,-5.93],
      [13.59,-1.47],[-34.47,-61.42]].map(([dx,dz])=>
        ring.findIndex(([x,z])=>Math.hypot(x-X-dx,z-Z-dz)<.85));
    if(indices.includes(-1))continue;
    const [a,b,d,e]=indices;
    const edge=(p,q)=>(p+1)%ring.length===q?p:(q+1)%ring.length===p?q:-1;
    const ne=edge(a,b),sw=edge(d,e);
    if(ne>=0&&sw>=0)matches.push({h,ne,sw,a,b,d,e});
  }
  if(matches.length!==1)return;
  const [{h,ne,sw,a,b,d,e}]=matches;
  if(preserved(h)||h.campusArt||h.authored||h.model||h.lift||h.part||h.draw||h.profile||
    h.edited||h.entryId||h.residence||h.tiered||h.detailTier<=2||h.reviewedShell)return;
  const ring=h.rim[0].slice();
  // Check the entire outer in either winding before fitting right angles.
  // The connector indices must remain the loader's two split edges.
  if(ring.length!==corners.length)return;
  const step=(a+1)%ring.length===b?1:-1;
  for(let i=0;i<corners.length;i++){
    const j=(a+(i-25)*step+ring.length)%ring.length;
    const next=world(...corners[i]);
    if(Math.hypot(next[0]-ring[j][0],next[1]-ring[j][1])>.85)return;
    ring[j]=next;
  }
  const [x,z]=world(mid,front),door={x,z},streetEdges=new Set([ne,sw]);
  // Keep measured stems and all other tree/building predicates. Protect
  // just this tree's root neighbourhood against inferred duplication.
  const [tx,tz]=world(tree[0],tree[1]);
  const overlaps=([x,z])=>(x-tx)**2+(z-tz)**2<2.55**2;
  const mapped=[...data.cells.values()].some(cell=>cell.trees?.some(row=>row[2]==='mapped'&&overlaps(row)));
  const court=mapped?[pot]:[tree,pot];
  if(!mapped){
    const keep=row=>row[2]==='mapped'||!overlaps(row);
    for(let i=Math.floor((tx-2.55)/128);i<=Math.floor((tx+2.55)/128);i++)
      for(let j=Math.floor((tz-2.55)/128);j<=Math.floor((tz+2.55)/128);j++){
        const part=data.cells.get(i+','+j);
        if(part)(part.artTreeChecks??=[]).push(keep);
      }
  }
  const model=museumPlans[0];
  const plans=[{...model,footprints:[...model.footprints,...court.map(([x,z,r])=>({
    kind:'plant',points:Array.from({length:16},(_,i)=>[x+r*Math.cos(i*Math.PI/8),z+r*Math.sin(i*Math.PI/8)])
  }))]}];
  // Sample the original terrain as before. Protect the real hard walk
  // from grass independently of the fragment cut under the visit slabs.
  const paved=data.mask?.paving;
  if(data.mask)data.mask.paving=(x,z)=>{
    if(paved?.(x,z))return true;
    const dx=x-X,dz=z-Z;
    if(Math.abs(dx)>80||Math.abs(dz)>80)return false;
    const a=dx*c-dz*s,b=dx*s+dz*c;
    if(a>=left-1.2&&a<=12&&b>=-9.6&&b<=-3.4)return true;
    if(a>=left&&a<=right&&b>=back&&b<=.4)return true;
    return a>=-47.5&&a<=12&&b>=-70&&b<=6.2&&!!atRoom(a,b);
  };
  // NE: fitted return glazing and open canopy. SW: return to apple court.
  // These same two edges already delegate all contacts to mount().
  function connector(b,{i,box,openings}){
    if(!streetEdges.has(i))return false;
    const east=i===ne,edge=east?right:left;
    const end=east?-3.2:.4,start=east?back:front;
    const centre=(start+end)/2,width=end-start;
    const lo=b.base+.045+3.05,hi=b.eave;
    if(openings){
      // Segmented fallback only: the stock face is already queued.
      // Remove it up to the roof and supply the same fascia below.
      const [x,z]=world(edge,centre);
      openings.push({x,z,nx:c,nz:-s,w:width,lo:b.base-9,hi});
    }
    // Abut the outer edge of the soffit rather than bury it in trim.
    const [x,z]=world(edge+(east ? .06 : -.06),centre);
    box(x,(lo+hi)/2,z,.12,hi-lo,width,yaw,'#cfcac0');
    return true;
  }
  // Keep only painted canvas sources across rebuilds of this tile owner.
  // No mesh, material, texture or mount callback is retained here.
  const finishes=new Map();
  const art={id,entryId,door,streetEdges,approach:4,plans,court,
    tickEntry(){art.live?.motion()},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'downlight-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',color:'#fff0da',position,groupId:id,floorId:'0'}}))],
    splitContact(n){return streetEdges.has(n)},
    // district queues an opaque shell before wall(). Consume each
    // surveyed connector at the early elevation hook instead.
    drawElevation:connector,
    wall:connector,
    mapAt(x,z,y){
      const [u,v]=local(x,z);
      const here=atRoom(u,v),live=art.live;
      if(!live||!Number.isFinite(y)||y<live.floor-.55||y>live.floor+3.04)return;
      if(!here&&(u<left||u>right||v<back||v>front))return;
      return {building:id,id:'0',plans,planAngle:-yaw,outline:true,x:u,z:v,name,room:here?.name||'エントランス',
        estimated:true,partial:true,trainingEligible:false,obstacles:art.live.rows,
        reviewObstacles:art.live.review};
    },
    interior(b,kit){
      b.doors.push({id:entryId,...door,y:b.base+.045,primary:true,normal:yaw,length:clear,estimated:true});
      mount(art,ring,world,local,b.base+.045,kit,finishes);
    }};
  Object.assign(h,handmade,{name,rim:[ring],campusArt:art,anchor:door,height:3.6,
    shape:'flat',levels:1,unknown:false,pitched:false,colour:'#cebfa7'});
}

function mount(art,ring,world,local,base,{parent,box,ground,store,offset},finishes){
  const [X,Z]=world(0,0),root=new T.Group();
  root.rotation.y=yaw;root.position.set(X,base,Z);root.name=id;parent.add(root);
  const ox=offset?.x||0,oz=offset?.z||0,oy=(offset?.y||0)+base;
  const obstacles=[],rows=[],silver='#b5b6af',tile='#d7c7ad',dark='#485253';
  const cube=new T.BoxGeometry(),pane=new T.PlaneGeometry(),glass=new T.MeshStandardMaterial({color:0xa1c9ca,
    roughness:.17,transparent:true,opacity:.29,depthWrite:false,side:T.DoubleSide});
  glass.forceSinglePass=true;
  const trim=new T.MeshStandardMaterial({color:silver,roughness:.43,metalness:.32});
  function mesh(group,x,y,z,w,h,d,m){
    const o=new T.Mesh(m===glass?pane:cube,m);
    o.position.set(x,y,z);group.add(o);
    if(m===glass){
      o.scale.set(Math.max(w,d),h,1);
      if(d>w)o.rotation.y=Math.PI/2;
      o.userData.glazing={glass:true,estimated:true,evidence:'https://www.mapple.net/spot/35000199/'};
    }else o.scale.set(w,h,d);
    return o;
  }
  function part(x,y,z,w,h,d,col){
    const [u,v]=world(x,z);box(u,base+y,v,w,h,d,yaw,col);
  }
  function contact(x,z,w,d,h=3.05){
    const [u,v]=world(x,z);
    obstacles.push(solid(x,z,w/2,d/2));
    rows.push([x,-.24,z,w,h+.24,d]);
    store?.add(solid(ox+u,oz+v,w/2,d/2,yaw,oy-.24,oy+h,'wall',{noGrip:true}));
  }
  // One floor and one soffit below the original roof. Open on both ends.
  const cx=(left+right)/2;
  // One mask for the entry bay and the cross-axis walking strip.
  // Shader v is inward, the door frame's z points outward.
  const midZ=(back+.4)/2,run=1.2,z0=-9.6,z1=-3.4;
  bindVisitSlab(ground,parent,[X,Z,c,s],[[left,right,-.4,-back],[left-run,right+run,-z1,-z0]]);
  part(cx,-.081,midZ,right-left,.138,.4-back,'#aea99f');
  // Woven mat, cool portico stone and warm foyer tile meet at grade.
  // Each replacement occupies its own rectangle, without overlays.
  let state=739;
  function grain(){state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296}
  // The oak painter continues the entrance grain sequence. Restore the
  // exact next seed even if an earlier mount stopped partway through.
  function painted(key,draw){
    const saved=finishes.get(key);
    if(saved&&saved.before===state){
      state=saved.after;
      return saved.canvas;
    }
    const before=state,canvas=draw();
    finishes.set(key,{before,after:state,canvas});
    return canvas;
  }
  function finishMap(type){
    const mat=type==='mat',porch=type==='porch';
    const cv=painted('entry:'+type,()=>{
      const cv=document.createElement('canvas');cv.width=cv.height=512;
      const g=cv.getContext('2d');
      g.fillStyle=mat?'#27292b':porch?'#73716c':'#9c8f7c';g.fillRect(0,0,512,512);
      if(mat){
        for(let i=10;i<502;i+=4){
          g.fillStyle=i%12===2?'#393837':'#474648';g.fillRect(10,i,492,2);
        }
      }else{
        const n=porch?4:5,step=512/n;
        for(let i=0;i<n;i++)for(let j=0;j<n;j++){
          const k=Math.floor(4*grain());
          g.fillStyle=(porch?['#aaa9a5','#b3b1ac','#afaead','#acaba6']:
            ['#dfd2bb','#ddd0b9','#dacdb6','#d8cbb5'])[k];
          g.fillRect(step*i+1,step*j+1,step-1,step-1);
          g.fillStyle='#ffffff42';g.fillRect(step*i+1,step*j+1,step-1,1);
        }
      }
      for(let i=0;i<12500;i++){
        g.fillStyle=i%2?'#ffffff2b':'#241c181c';
        g.fillRect(grain()*512,grain()*512,grain()*2+.5,grain()*2+.5);
      }
      return cv;
    });
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    map.wrapS=map.wrapT=T.RepeatWrapping;
    return new T.MeshStandardMaterial({map,roughness:mat ? .95 : porch ? .85 : .63,side:T.DoubleSide});
  }
  const ceramic=finishMap('foyer'),grit=finishMap('porch'),runner=finishMap('mat');
  function tileUV(g){
    const p=g.attributes.position,uv=[];
    for(let i=0;i<p.count;i++)uv.push((p.getX(i)-left)/2,(front-p.getZ(i))/2);
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  }
  function panelFloor(l,r,n,f,m){
    const g=new T.PlaneGeometry(r-l,f-n);
    g.rotateX(-Math.PI/2);g.translate((l+r)/2,0,(n+f)/2);
    if(m!==runner)tileUV(g);
    const piece=new T.Mesh(g,m);piece.receiveShadow=true;root.add(piece);
  }
  panelFloor(left,right,back,front,ceramic);
  panelFloor(left,mid-1.5,front,front+1,grit);
  panelFloor(mid-1.5,mid+1.5,front,front+1,runner);
  panelFloor(mid+1.5,right,front,front+1,grit);
  panelFloor(left,right,front+1,.4,grit);
  // Aprons keep their sampled heights, diagonals and crossfall.
  function apron(side){
    const edge=side>0?right:left,n=24,verts=[],index=[],heights=[];
    for(let j=0;j<=n;j++){
      const z=z0+(z1-z0)*j/n,x=edge+side*run,h=ground(...world(x,z))-base;
      heights.push(h);verts.push(edge,0,z,x,h,z);
      const a=j*2;
      if(j<n)index.push(a,a+2,a+1,a+1,a+2,a+3);
    }
    // Seal the short returns where the existing walk has crossfall.
    for(const j of [0,n]){
      const z=j===0?z0:z1,k=verts.length/3;
      verts.push(edge,ground(...world(edge,z))-base,z);
      index.push(2*j,2*j+1,k);
    }
    if(side<0)index.reverse();
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    tileUV(g);g.setIndex(index);g.computeVertexNormals();
    const apronMesh=new T.Mesh(g,grit);apronMesh.receiveShadow=true;root.add(apronMesh);
    return (u,v)=>{
      const r=side*(u-edge)/run;
      if(r<=0||r>=1||v<z0||v>z1)return;
      const k=n*(v-z0)/(z1-z0),j=Math.min(n-1,Math.floor(k)),t=k-j;
      return base+(r+t<=1?r*heights[j]:(1-t)*heights[j]+(r+t-1)*heights[j+1]);
    };
  }
  const west=apron(-1),east=apron(1);
  part(cx,3.1,(back+.4)/2,right-left,.1,.4-back,'#e1ded5');
  const [fx,fz]=world(cx,(back+.4)/2);
  store?.add(solid(ox+fx,oz+fz,(right-left)/2,(.4-back)/2,yaw,oy-.15,oy,'smooth',{noGrip:true}));
  store?.add(solid(ox+fx,oz+fz,(right-left)/2,(.4-back)/2,yaw,oy+3.05,oy+3.36,'roof'));
  // Return facing the garden and the wall of the adjoining wing.
  function wall(x,z,w,d){
    part(x,1.4,z,w,3.3,d,tile);contact(x,z,w,d);
  }
  // The same disjoint rectangles drive finishes, slab contacts, rain
  // soffits, terrain masks, step-free walking and map membership.
  const materials=new Map();
  for(let i=0;i<floorBands.length;i+=2)
    bindVisitSlab(ground,parent,[X,Z,c,s],floorBands.slice(i,i+2).map(([l,r,n,f])=>[l,r,-f,-n]));
  const pendingSeats=[];
  function queueSeat(...args){pendingSeats.push(args)}
  for(const [l,r,n,f,key] of floorBands){
    const w=r-l,d=f-n,x=(r+l)/2,z=(n+f)/2;
    part(x,-.081,z,w,.138,d,'#aba699');
    part(x,3.1,z,w,.1,d,'#ece7dc');
    const [a,b]=world(x,z);
    store?.add(solid(ox+a,oz+b,w/2,d/2,yaw,oy-.15,oy,'smooth',{noGrip:true}));
    store?.add(solid(ox+a,oz+b,w/2,d/2,yaw,oy+3.05,oy+3.15,'roof'));
    if(!materials.has(key)){
      const cv=painted('room:'+key,()=>{
        const cv=document.createElement('canvas');cv.width=cv.height=256;
        const g=cv.getContext('2d');
        g.fillStyle=key==='oak'?'#7d4b2e':'#adaba3';g.fillRect(0,0,256,256);
        if(key==='oak'){
          // Staggered narrow boards and fine figure seen in tenji2_1.
          cv.width=cv.height=512;
          g.fillStyle='#8a5434';g.fillRect(0,0,512,512);
          for(let i=0;i<16;i++){
            const v=i*32;
            for(let j=-1;j<2;j++){
              const u=j*256+(i*97)%256;
              g.fillStyle=['#a56139','#ae6a41','#bc7746','#b47142','#ad6335'][Math.floor(grain()*5)];
              g.fillRect(u,v,255.4,31.5);
              for(let k=0;k<15;k++){
                const y=v+3+grain()*25;
                g.beginPath();g.moveTo(u,y);
                g.bezierCurveTo(u+92,y-3,u+108,y+3,u+255,y+grain()*2-1);
                g.lineWidth=.32+grain()*.64;g.strokeStyle=k%2?'#ffdf9638':'#48291640';g.stroke();
              }
              g.fillStyle='#ffde9c42';g.fillRect(u,v,255,1);
            }
          }
        }else{
          const pitch=key==='wet'?32:64;
          g.fillStyle=key==='wet'?'#d5dfdb':'#dcd3c1';
          for(let i=0;i<256;i+=pitch)for(let j=0;j<256;j+=pitch)g.fillRect(i,j,pitch-1,pitch-1);
        }
        return cv;
      });
      const map=new T.CanvasTexture(cv);
      map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
      materials.set(key,new T.MeshStandardMaterial({map,roughness:key==='oak' ? .39:.8}));
    }
    const g=new T.PlaneGeometry(w,d),uv=g.attributes.uv;
    for(let i=0;i<uv.count;i++)uv.setXY(i,(l+w*uv.getX(i))/2,(d*uv.getY(i)-f)/2);
    const m=new T.Mesh(g,materials.get(key));m.rotation.x=-Math.PI/2;
    m.position.set(x,0,z);root.add(m);
  }
  for(const [x,z,w,d] of screens){
    part(x,.065,z,w,.13,d,'#705748');
    part(x,1.59,z,w,2.92,d,'#eee9dd');
    contact(x,z,w,d);
  }
  for(const [x,z,w,d] of doors){
    part(x,2.905,z,w||.14,.29,d||.14,'#90684e');
  }
  // Build each drive off scene. Do not register a provisional closed leaf.
  // Capture the previous fraction while the prior block is still mounted.
  const fractions=art.live?.fractions?.slice()||[],drives=[],panels=[];
  function drive(x,z,leaves,pair){
    const slot=drives.length;
    let t=fractions[slot],bound=false,held=false;
    for(const leaf of leaves)leaf.panel.visible=false;
    // The entire translational sweep is a rectangle on the track.
    function clear(a,b,r,from,to){
      const dz=Math.max(0,Math.abs(b-z)-.06);
      if(dz>=r)return true;
      for(const {start,move} of leaves){
        const u=x+start+move*from,v=x+start+move*to;
        const dx=Math.max(0,Math.min(u,v)-.6-a,a-Math.max(u,v)-.6);
        if(dx*dx+dz*dz<r*r)return false;
      }
      return true;
    }
    function pose(f){
      for(const leaf of leaves){
        const {panel,start,move}=leaf,centre=x+start+f*move;
        panel.position.set(centre,0,z);
        if(!bound){
          panel.visible=true;
          leaf.q=solid(centre,z,.6,.06);
          leaf.row=[centre,0,z,1.2,2.76,.12];
          rows.push(leaf.row);obstacles.push(leaf.q);
          const [u,v]=world(centre,z);
          if(store){
            leaf.body=solid(ox+u,oz+v,.6,.06,yaw,oy,oy+2.76,'smooth',
              {noGrip:true,sweepRadius:2.6});
            store.add(leaf.body);
          }
          panels.push({row:leaf.row,open:x+start+move});
        }else{
          leaf.row[0]=leaf.q.x=centre;
          if(leaf.body){
            const [u,v]=world(centre,z);
            leaf.body.x=ox+u;leaf.body.z=oz+v;
          }
        }
      }
      bound=true;
    }
    const ease=u=>u*u*(3-2*u);
    drives.push((a,b,r,dt)=>{
      const dx=Math.abs(a-x),dz=Math.abs(b-z);
      held=pair?dx<(held?2.8:2.35)&&dz<(held?3.55:3):
        dx<1.06&&dz<(held?1.62:1.45);
      if(!bound){
        // At the threshold favour open. At a pocket favour closed.
        // A straddled jamb can rule out both. Retry together next tick.
        const choices=held?[1,t,0]:[t,0,1];
        t=choices.find(v=>Number.isFinite(v)&&clear(a,b,r,ease(v),ease(v)));
        if(t===undefined)return;
      }else{
        const next=T.MathUtils.clamp(t+(held?dt:-dt)/(pair?440:340),0,1);
        if(next===t||!clear(a,b,r,ease(t),held?1:0))return;
        t=next;
      }
      fractions[slot]=t;
      pose(ease(t));
    });
  }
  function slider(x,z){
    // The sleeve shields the pocket even while the leaf is shut.
    const panel=new T.Group();root.add(panel);
    mesh(panel,0,1.38,0,1.2,2.76,.064,trim);
    for(const k of [-1,1])mesh(panel,-.43,1.06,.046*k,.038,.32,.028,trim);
    part(x+1.2,1.38,z+.12,1.2,2.76,.10,'#c2d3cd');
    part(x+1.85,1.38,z,.1,2.76,.14,'#946851');
    contact(x+1.25,z+.04,1.3,.26,2.76);
    drive(x,z,[{panel,start:0,move:1.2}],false);
  }
  const oak='#955f39',cream='#f0ebdf',steel='#727e80';
  const stool=new T.MeshStandardMaterial({color:0xeaece3,roughness:.31});
  const round=new T.SphereGeometry(1,14,9);
  function bowl(x,y,z,w,h,d){
    const m=new T.Mesh(round,stool);m.position.set(x,y,z);m.scale.set(w,h,d);root.add(m);
  }
  for(const {type,x,z,w,d,h} of fixtures){
    contact(x,z,w,d,type==='basin'?2.07:h);
    const block=(u,y,v,a,b,c,t)=>part(x+u,y,z+v,a,b,c,t);
    if(type==='books'||type==='rack'){
      const side=d>w,W=Math.max(w,d),D=Math.min(w,d);
      const shelf=(a,b,c,e,f,g,t)=>side?block(-c,b,a,g,f,e,t):block(a,b,c,e,f,g,t);
      for(const j of [-1,1])shelf(j*(W/2-.025),h/2,0,.05,h,D,oak);
      for(let k=0;k<6;k++)shelf(0,.025+(h-.05)*k/5,0,W-.1,.05,D,oak);
      for(let k=0;k<5;k++)for(let i=0;i<8;i++){
        const H=.21+.04*((i+3*k)%4),step=(W-.12)/8;
        shelf((i-3.5)*step,.05+(h-.05)*k/5+H/2,0,step-.02,H,D*.74,
          type==='rack'?'#b19b75':['#365760','#b45b36','#c9bd95','#7f935f','#dedaca'][(i+k)%5]);
      }
    }else if(type==='wc'){
      block(0,.465,.39,.55,.93,.28,cream);
      block(0,.17,-.1,.34,.34,.4,cream);
      bowl(x,.368,z-.12,.307,.12,.4);block(0,.493,-.12,.50,.02,.6,'#b5c4c1');
      for(const k of [-1,1])block(k*.36,.69,-.1,.04,.04,.68,steel);
    }else if(type==='basin'){
      block(.23,.41,0,.36,.82,.86,'#a0b9b7');
      bowl(x-.03,.738,z,.38,.12,.42);
      block(.28,.905,0,.045,.15,.045,steel);
      block(.21,1,0,.18,.04,.045,steel);
      block(.37,1.53,0,.04,.82,.86,'#98b5ba');
      // Keep the mirror on the wall.
      block(.485,1.51,0,.19,1.12,.95,'#b3c3bf');
    }else if(type==='case'){
      const H=h*.55;
      block(0,H/2,0,w,H,d,cream);
      // Original study of radial construction, after tenji2_1. No named acquisition.
      const length=Math.min(d*.8,w*.78,(h-H)*.86);
      if(x===-26&&z===-19.1){
        block(0,H+(h-H)/4,0,.035,(h-H)/2,.035,steel);
        for(let i=0;i<9;i++){
          const rod=mesh(root,x,(H+h)/2,z,length,.026,.024,trim);
          rod.rotation.z=i*Math.PI/9;rod.rotation.y=.61*i;
        }
      }else{
        for(let i=0;i<3;i++){
          const a=(i-1)*w*.275,b=(i+1)*.048;
          block(a,H+b/2,0,w*.23,b,d*.58,['#47636c','#76533f','#a76648'][i]);
          block(a,H+b+.007,0,w*.21,.014,d*.54,cream);
          for(let j=0;j<4;j++)block(a,H+b+.016,(j-2)*.07,w*.16,.004,.016,dark);
        }
      }
      for(const k of [-1,1]){
        mesh(root,x,(h+H-.024)/2,z+k*d/2,w,h-H-.024,.01,glass);
        mesh(root,x+k*w/2,(h+H-.024)/2,z,.01,h-H-.024,d,glass);
      }
      block(0,h-.012,0,w,.024,d,silver);
    }else{
      const seat=type==='bench';
      for(const k of [-1,1])block(k*(w/2-.19),(h-.08)/2,0,.11,h-.08,d-.09,steel);
      block(0,h-.04,0,w,.08,d,seat?oak:type==='change'?cream:'#c89660');
      if(type==='craft'||type==='guide'){
        for(const k of [-1,0,1])block(k*.22,h+.016,k*.17,.19,.032,.28,k?cream:'#60908b');
      }
      if(seat){
        const [a,b]=world(x,z),zone=atRoom(x,z);
        queueSeat(new T.Matrix4().makeRotationY(x>right?yaw+Math.PI:yaw).scale(new T.Vector3(w/2.78,1,1)).setPosition(a,base,b),
          offset,{get inside(){
            const p=G.player?.pos;
            return art.live?.root===root&&!!p&&Math.abs(p.y-oy)<.85&&atRoom(...local(p.x-ox,p.z-oz))===zone;
          }});
      }
    }
  }
  // Projector wall, photo boards and tactile wayfinding at the wet core.
  part(6.4,1.67,-2.92,5,2,.09,dark);
  part(6.4,1.67,-2.865,4.86,1.86,.02,'#f7f6ef');
  contact(6.4,-2.91,5,.11,2.67);
  for(let i=0;i<5;i++){
    const x=-39.3+i*2.05;
    part(x,1.62,-28.18,1.55,1.3,.075,'#faf5e8');
    for(let j=0;j<8;j++)part(x-.54+j%4*.36,1.4+Math.floor(j/4)*.46,-28.136,
      .31,.37,.013,['#647e7e','#a18b70','#405a6b','#b9754a','#b5ba96'][(j+i)%5]);
    contact(x,-28.17,1.55,.1,2.27);
  }
  const signs=[];
  function caption(x,z,text,w,angle){
    const cv=document.createElement('canvas');cv.width=512;cv.height=96;
    const g=cv.getContext('2d');
    g.fillStyle='#244d53';g.fillRect(0,0,512,96);
    g.fillStyle='#fffbe9';g.font='56px sans-serif';g.textAlign='center';
    g.fillText(text,256,68,480);
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace;
    const mat=new T.MeshStandardMaterial({map});
    const o=new T.Mesh(pane,mat);o.scale.set(w,.26,1);
    o.rotation.y=angle;o.position.set(x,2.9,z);root.add(o);signs.push(mat);
  }
  for(let i=0;i<slots.length;i++)caption(slots[i][0],-22.874,wet[i],1.18,Math.PI);
  caption(mid,back+.074,'彫刻ビジターセンター',2.9,0);
  caption(-22+.074,-25.6,'展示室',1.25,Math.PI/2);
  wall(right,-1.4,.16,3.6);
  wall(right,(back-14)/2,.16,-14-back);
  // The original tiled return is split around the covered passage.
  for(const [a,b] of [[left,mid-1.2],[mid+1.2,right]]){
    for(let k=1;k<16;k++)part((a+b)/2,k*.18,.323,b-a,.009,.014,'#ae9f88');
    for(let x=a+.12;x<b;x+=.198)part(x,1.51,.309,.008,3.02,.014,'#baac95');
  }
  // Glazed return, sidelights and the fixed transom.
  mesh(root,right,1.54,-12.25,.04,2.92,3.42,glass);contact(right,-12.25,.08,3.5);
  for(const z of [-14,-12.25,front])part(right,1.51,z,.1,3.02,.08,dark);
  for(const [a,b] of [[left,mid-half],[mid+half,right]]){
    mesh(root,(a+b)/2,1.42,paneZ,b-a-2*jamb,2.68,.035,glass);
    contact((a+b)/2,paneZ,b-a+2*jamb,.08);
    for(const x of [a,b])part(x,1.38,paneZ,2*jamb,2.76,.075,dark);
  }
  mesh(root,cx,2.95,front,right-left,.19,.04,glass);
  part(cx,2.815,front,right-left,.08,.14,silver);
  // Shallow ceiling reveal around the fixed glazing.
  part(right,3.02,-12.25,.10,.04,3.5,dark);
  part(right,.04,-12.25,.10,.08,3.42,dark);
  for(const [a,b] of [[left,mid-half],[mid+half,right]])
    part((a+b)/2,.04,paneZ,b-a-2*jamb,.08,.075,dark);
  // Museum entrance, 2021-07-29 and 2022-04-24, broad summer form.
  // https://www.tokiwapark.jp/museum/blog/cat110/post_1471.html
  // https://www.tokiwapark.jp/museum/blog/cat110/post_1766.html
  // The apple sits in the west notch, outside the covered strip and apron.
  // One coloured batch. No independent scene, cover or global tree owner.
  function orchard(){
    const vertices=[],colors=[],tone=new T.Color();
    let seed=775;
    function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
    function face(a,b,c,color,k=1){
      vertices.push(a.x,a.y,a.z,b.x,b.y,b.z,c.x,c.y,c.z);
      tone.set(color).multiplyScalar(k);
      for(let i=0;i<3;i++)colors.push(tone.r,tone.g,tone.b);
    }
    const tau=Math.PI*2;
    function join(a,b,color){
      for(let i=0;i<a.length;i++){
        const j=(i+1)%a.length,k=.82+.24*rand();
        face(a[i],a[j],b[i],color,k);
        face(b[i],a[j],b[j],color,k);
      }
    }
    function stem(a,b,r,q){
      const dir=new T.Vector3().subVectors(b,a).normalize();
      const u=new T.Vector3(0,0,1).cross(dir).normalize(),v=dir.clone().cross(u);
      const ring=(p,w)=>Array.from({length:7},(_,i)=>p.clone()
        .addScaledVector(u,w*Math.cos(i*tau/7)).addScaledVector(v,w*Math.sin(i*tau/7)));
      join(ring(a,r),ring(b,q),'#69503b');
    }
    // Unequal sprays of leaves on the tips of the lateral scaffold.
    function crown(p,w,h,d,color){
      const V=(x,y,z)=>new T.Vector3(p.x+x*w,p.y+y*h,p.z+z*d);
      const top=V(.08,1,0),bottom=V(0,-.92,0);
      const upper=[],lower=[];
      for(let i=0;i<9;i++){
        const a=i*tau/9,r=.75+.25*rand(),x=r*Math.cos(a),z=r*Math.sin(a);
        upper.push(V(x,.24+.35*rand(),z));
        lower.push(V(x*.91,-.44+.3*rand(),z*.91));
      }
      join(upper,lower,color);
      for(let i=0;i<9;i++){
        const j=(i+1)%9;
        face(top,upper[j],upper[i],color,1.08+.2*rand());
        face(bottom,lower[i],lower[j],color,.65);
      }
      for(let i=0;i<26;i++){
        const a=i*2.4,r=.76+.27*rand(),x=r*Math.cos(a),z=r*Math.sin(a),y=rand()-.44;
        face(V(x,y,z),V(x+.13*z,y+.16,z-.13*x),V(x*1.16,y+.25,z*1.16),
          i%2?'#809c45':'#537733',.84+.44*rand());
      }
    }
    for(const [x,z,r,H] of art.court){
      const [a,b]=world(x,z),y=ground(a,b)-base;
      const at=(u,v,w)=>new T.Vector3(x+u,y+v,z+w);
      const soil=(u,w)=>ground(...world(x+u,z+w))-base-y;
      const low=Math.min(0,...Array.from({length:12},(_,i)=>soil(r*Math.cos(i*tau/12),r*Math.sin(i*tau/12))))-.08;
      const apple=x===tree[0];
      if(apple){
        const fork=at(-.08,1.06,.03),elbow=at(.04,.53,.05);
        stem(at(0,low,0),elbow,.21,.143);stem(elbow,fork,.146,.119);
        for(let i=0;i<6;i++){
          const a=i*tau/6,u=.4*Math.cos(a),w=.4*Math.sin(a);
          stem(at(0,.18,0),at(u,soil(u,w)-.04,w),.105,.034);
        }
        for(let j=0;j<8;j++){
          const a=j*tau/8+.12*rand(),u=Math.cos(a),w=Math.sin(a)*.81;
          const knee=at(.23*u,2.06+.10*rand(),.23*w);
          const shoulder=at(1.16*u,2.25+.16*rand(),1.16*w);
          stem(fork,knee,.077,.061);stem(knee,shoulder,.063,.043);
          for(const k of [-1,1]){
            const len=1.74+.36*rand(),b=a+k*.23;
            const end=at(len*Math.cos(b),2.52+rand()*.32,.83*len*Math.sin(b));
            stem(shoulder,end,.038,.014);
            crown(end,.65,.48,.57,['#4a7135','#657f37','#587e39'][j%3]);
          }
          const tip=at(.98*u,3.08+.18*rand(),.98*w);
          stem(knee,tip,.038,.014);crown(tip,.9,.61,.76,'#718f40');
        }
        crown(at(0,3.28,0),.85,.61,.78,'#739244');
      }else{
        const ring=(v,r)=>Array.from({length:16},(_,i)=>at(r*Math.cos(i*tau/16),v,r*Math.sin(i*tau/16)));
        const lip=ring(.41,r),earth=ring(.405,r-.052);
        join(lip,ring(.345,r),'#9b5a3c');join(ring(.345,r),ring(low,.28),'#794630');
        join(earth,lip,'#c58464');
        for(let j=0;j<16;j++)face(at(0,.405,0),earth[(j+1)%16],earth[j],'#4c392a');
        for(let j=0;j<7;j++)crown(at(.27*Math.cos(j),.52+.06*rand(),.27*Math.sin(j)),.19,.18,.19,'#56733c');
      }
      // Same sampled elevation and radius for the plan, feet and climb store.
      obstacles.push({x,z,r});rows.push([x,y+low,z,2*r,H-low,2*r]);
      store?.add({x:ox+a,z:oz+b,r,lo:oy+y+low,top:oy+y+H,kind:apple?'plant':'thing',noGrip:true});
    }
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colors,3));g.computeVertexNormals();
    const m=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.94});
    const group=new T.Mesh(g,m);group.castShadow=true;group.receiveShadow=true;root.add(group);
    return m;
  }
  const foliage=orchard();
  for(const [x,postZ] of posts){
    const pillar=new T.Mesh(new T.CylinderGeometry(.2,.2,3.3,18),trim);
    pillar.position.set(x,1.4,postZ);root.add(pillar);contact(x,postZ,.4,.4);
  }
  // Open lettering visible over the approach in the Mapple photograph.
  const label=document.createElement('canvas');label.width=1024;label.height=128;
  const ctx=label.getContext('2d');
  ctx.fillStyle='#393933';ctx.font='100px sans-serif';ctx.textAlign='center';
  ctx.textBaseline='middle';ctx.fillText('世界を旅する植物館',512,64,1010);
  const letters=new T.CanvasTexture(label);letters.colorSpace=T.SRGBColorSpace;
  const ink=new T.MeshStandardMaterial({map:letters,alphaTest:.4,side:T.DoubleSide});
  const board=new T.Mesh(new T.PlaneGeometry(4.65,.58),ink);
  board.position.set(right+.144,3.835,-7.2);board.rotation.y=Math.PI/2;root.add(board);
  part(right+.131,3.577,-7.2,.022,.04,4.65,dark);
  const leaves=[];
  for(const sign of [-1,1]){
    const panel=new T.Group();root.add(panel);
    mesh(panel,0,1.38,0,1.13,2.6,.03,glass);
    for(const x of [-.575,.575])mesh(panel,x,1.38,0,.05,2.76,.065,trim);
    for(const y of [.065,2.695])mesh(panel,0,y,0,1.1,.13,.065,trim);
    leaves.push({panel,start:sign*.6,move:sign*1.2});
  }
  drive(mid,front,leaves,true);
  for(const [x,z] of slots)slider(x,z);
  let last=performance.now();
  function motion(initial=false){
    const now=performance.now(),p=G.player?.pos;
    if(!p||!Number.isFinite(p.x+p.y+p.z)||(!initial&&now-last<10))return;
    const dt=initial?0:Math.min(50,now-last);last=now;
    const [a,b]=local(p.x-ox,p.z-oz);
    const r=p.y<oy+2.76&&p.y>oy-2.4?Math.max(.4,G.player?.shape?.r||0):0;
    for(const update of drives)update(a,b,r,dt);
  }
  for(const [x,z] of seats){
    const [u,v]=world(x,z),y=ground(u,v);
    for(const dx of [-.68,.68]){
      const foot=ground(...world(x+dx,z))-base-.025,cap=y-base+.432;
      if(cap>foot)part(x+dx,(foot+cap)/2,z,.13,cap-foot,.36,'#754b30');
    }
    for(let j=-1;j<=1;j++)part(x,y-base+.476,z+j*.145,seatWidth,.088,.138,'#ac7949');
    queueSeat(new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(seatWidth/2.78,1,1)).setPosition(u,y,v),offset,{get inside(){
      const p=G.player?.pos;
      if(art.live?.root!==root||!p||Math.abs(p.y-oy+base-y)>.85)return false;
      const [a,b]=local(p.x-ox,p.z-oz);
      return a>right+.15&&b>back+.25&&b<front+.65;
    }});
    const q=solid(x,z,seatWidth/2,seatDepth/2);obstacles.push(q);
    rows.push([x,y-base-.18,z,seatWidth,.70,seatDepth]);
    store?.add(solid(ox+u,oz+v,seatWidth/2,seatDepth/2,yaw,oy+y-base-.18,oy+y-base+.52,'thing'));
  }
  const bulb=new T.MeshStandardMaterial({color:0xfff5e1,emissive:0xffdfac,emissiveIntensity:.6});
  for(const [x,y,z] of lamps){
    mesh(root,x,y,z,.23,.04,.23,bulb);
    if(x===-2.4||x===-3.8&&z===-8||x>0&&x<3&&z< -21&&z> -27){
      const light=new T.PointLight(0xffefd8,13,6,2);light.position.set(x,y-.1,z);root.add(light);
    }
  }
  const live={motion,rows,root,fractions,floor:base-ground(art.door.x,art.door.z),review(){
    if(!store||panels.length!==2+slots.length)return rows;
    return rows.map(row=>{
      const leaf=panels.find(p=>p.row===row);
      return leaf?[leaf.open,...row.slice(1)]:row;
    });
  }};
  const outline=ring.map(p=>local(...p));
  const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
  const xmin=Math.min(...xs,left)-1.3,xmax=Math.max(...xs,endX)+1.3;
  const zmin=Math.min(...zs,back)-1,zmax=Math.max(...zs,.4)+1;
  const blockedAt=(x,z)=>{
    const [u,v]=local(x,z);
    if(u<xmin||u>xmax||v<zmin||v>zmax)return false;
    motion();
    if(obstacles.some(q=>covers(q,u,v,.28)))return true;
    if(atRoom(u,v)||u>=left&&u<=right&&v>=back&&v<=.4)return false;
    let inside=false;
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [a,b]=outline[i],[d,e]=outline[j];
      if((b>v)!==(e>v)&&u<(d-a)*(v-b)/(e-b)+a)inside=!inside;
    }
    return inside;
  };
  const walkAt=(x,z)=>{
    const [u,v]=local(x,z);
    if(u<xmin||u>xmax||v<zmin||v>zmax)return;
    motion();
    if(atRoom(u,v))return !G.player?.pos||Math.abs(G.player.pos.y-oy)<1.2?base:undefined;
    if(v<back||v>.4||u<left-run||u>right+run)return;
    const y=u<left?west(u,v):u>right?east(u,v):base;
    if(y!=null&&(!G.player?.pos||Math.abs(G.player.pos.y-oy+base-y)<1.2))return y;
  };
  // streets can reject this candidate without ever dispatching added.
  // Leave the retained block in charge until this very parent is mounted.
  function accept(){
    parent.removeEventListener('added',accept);
    motion(true);
    for(const args of pendingSeats)addBench(parent,...args);
    pendingSeats.length=0;
    Object.assign(art,{live,blockedAt,walkAt});
  }
  parent.addEventListener('removed',function retire(){
    parent.removeEventListener('added',accept);
    parent.removeEventListener('removed',retire);
    if(art.live===live){
      art.live=null;
      if(art.blockedAt===blockedAt)delete art.blockedAt;
      if(art.walkAt===walkAt)delete art.walkAt;
    }
    pendingSeats.length=0;
    // streets.disposeGroup traverses the retired meshes for geometry.
    for(const m of materials.values()){m.map.dispose();m.dispose()}
    for(const m of signs){m.map.dispose();m.dispose()}
    stool.dispose();foliage.dispose();
    for(const material of [grit,ceramic,runner]){material.map.dispose();material.dispose()}
    glass.dispose();trim.dispose();bulb.dispose();ink.dispose();letters.dispose();
  });
  if(parent.parent)accept();
  else parent.addEventListener('added',accept);
}
