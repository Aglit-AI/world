// ときわミュージアム · OSM contributors, relation 8095158 outer 287208623.
// https://www.openstreetmap.org/copyright · Ube master plan p23, museum entrance.
// https://www.mapple.net/spot/35000199/ · door and eaves dimensions are visual fits.
import * as T from 'three';
import {bindVisitSlab} from '../terrain.js';
import {G} from '../../core.js';
import {addBench} from '../../benches.js';
import {box as solid,covers,doorLeaf} from '../../climb/solids.js';
import {handmade,preserved} from '../handmade.js';

const id='ube-tokiwa-museum',entryId=id+'-main',name='ときわミュージアム';
const source='https://www.city.ube.yamaguchi.jp/_res/projects/default_project/_page_/001/005/707/allpage_1.pdf#page=27';
const yaw=Math.atan2(32.7,50),c=Math.cos(yaw),s=Math.sin(yaw);
// +x northeast to Sculpture Hill, +z southeast across the passage.
const left=-5.2,right=.55,back=-16.6,front=-10.5,mid=-2.5,half=1.2;
const lamps=[[-3.8,3.02,-8],[-1,3.02,-8],[-3.8,3.02,-5],[-1,3.02,-5],[-2.4,3.02,-13]];
const seats=[[2.2,-12.2],[5.65,-12.2]],seatWidth=1.8,seatDepth=.428;
const posts=[left+.24,right-.24],postZ=front+.46;
const jamb=.035,clear=2*(half-jamb),paneZ=front-.105;
// Exterior context for a visitor looking out. The plan ends at the seat
// ends and the edges of the canopy. It never changes outdoor HUD ownership.
const endX=seats[1][0]+seatWidth/2,endZ=seats[0][1]-seatDepth/2;
const approach=[[left,front],[right,front],[right,endZ],[endX,endZ],
  [endX,-3.2],[right,-3.2],[right,.4],[left,.4]];
const columnFootprints=posts.map(x=>({kind:'partition',points:Array.from({length:16},(_,n)=>{
  const a=n*Math.PI/8;return [x+.2*Math.cos(a),postZ+.2*Math.sin(a)];
})}));
// map-ref: tokiwa-entrance-1f. Only the free public entry bay is represented here.
const plans=[{building:id,id:'0',revision:2,partial:true,floorLabel:'1F',y:0,estimated:true,trainingEligible:false,source,
  rooms:[{name:'エントランス',kind:'hall',x:left,z:back,w:right-left,d:front-back},
    {name:'屋外通路',kind:'room',outdoors:true,x:left,z:endZ,w:endX-left,d:.4-endZ,visitRings:[approach]}],
  doors:[[mid,front,clear,0]],doorIds:[entryId],links:[],footprints:columnFootprints,
  furniture:seats.map(([x,z])=>[x,z,seatWidth,seatDepth]),
  glazingLines:[[left,paneZ,mid-half,paneZ],[mid+half,paneZ,right,paneZ],[right,front,right,-14]],
  features:[{id:entryId,entryId,kind:'exit',publicEntry:true,name:'屋外通路',outdoors:true,estimated:true,x:mid,z:front,to:[]}]}];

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
  // Rectify only sub-tile rounding at the four ends of the link.
  ring[a]=world(right,back);ring[b]=world(right,-3.2);
  ring[d]=world(left,.4);ring[e]=world(left,front);
  const [x,z]=world(mid,front),door={x,z},streetEdges=new Set([ne,sw]);
  const art={id,entryId,door,streetEdges,approach:4,plans,
    tickEntry(){art.live?.motion()},
    components:[{id:'entry-glass',glass:true,lightSource:false},...lamps.map((position,n)=>({
      id:'downlight-'+n,glass:false,lightSource:true,
      light:{kind:'lamp',color:'#fff0da',position,groupId:id,floorId:'0'}}))],
    splitContact(n){return streetEdges.has(n)},
    wall(b,{i,box}){
      const end=i===ne?-3.2:.4,start=i===ne?back:front;
      const [u,v]=world(i===ne?right:left,(start+end)/2);
      box(u,b.base+3.34,v,.12,.52,end-start,yaw,'#cfcac0');
    },
    mapAt(x,z,y){
      const [u,v]=local(x,z);
      if(!art.live||y<-.55||y>3.1||u<left||u>right||v<back||v>front)return;
      return {building:id,id:'0',plans,planAngle:-yaw,outline:true,x:u,z:v,name,room:'エントランス',
        estimated:true,partial:true,trainingEligible:false,obstacles:art.live.rows,
        reviewObstacles:art.live.review};
    },
    interior(b,kit){
      b.doors.push({id:entryId,...door,y:b.base+.045,primary:true,normal:yaw,length:clear,estimated:true});
      mount(art,ring,world,local,b.base+.045,kit);
    }};
  Object.assign(h,handmade,{name,rim:[ring],campusArt:art,anchor:door,height:3.6,
    shape:'flat',levels:1,unknown:false,pitched:false,colour:'#cebfa7'});
}

function mount(art,ring,world,local,base,{parent,box,ground,store,offset}){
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
    store?.add(solid(ox+u,oz+v,w/2,d/2,yaw,oy-.24,oy+h,'wall'));
  }
  // One floor and one soffit below the original roof. Open on both ends.
  const cx=(left+right)/2;
  // One mask for the entry bay and the cross-axis walking strip.
  // Shader v is inward, the door frame's z points outward.
  const midZ=(back+.4)/2,run=1.2,z0=-9.6,z1=-3.4;
  bindVisitSlab(ground,parent,[X,Z,c,s],[[left,right,-.4,-back],[left-run,right+run,-z1,-z0]]);
  part(cx,-.081,midZ,right-left,.138,.4-back,'#aea99f');
  // A single ceramic finish replaces the top 12 mm of the substrate.
  const pattern=document.createElement('canvas');pattern.width=pattern.height=256;
  const paint=pattern.getContext('2d');
  paint.fillStyle='#aa9d88';paint.fillRect(0,0,256,256);
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
    paint.fillStyle=['#d6cbb8','#d4c9b5','#d8cdb9','#d5cbb7'][(i+3*j+i*j)%4];
    paint.fillRect(i*64+1,j*64+1,63,63);
  }
  const paving=new T.CanvasTexture(pattern);paving.colorSpace=T.SRGBColorSpace;
  paving.wrapS=paving.wrapT=T.RepeatWrapping;paving.repeat.set(3,9);
  const ceramic=new T.MeshStandardMaterial({map:paving,roughness:.82});
  const finish=new T.Mesh(new T.PlaneGeometry(right-left,.4-back),ceramic);
  finish.rotation.x=-Math.PI/2;finish.position.set(cx,0,midZ);root.add(finish);
  // Match the inner slab and sampled outer edge on both approaches.
  // The feet query below uses the same diagonal as the rendered face.
  const ramps=[],grit=new T.MeshStandardMaterial({color:0xbdb6a9,roughness:.94,side:T.DoubleSide});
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
    const g=new T.BufferGeometry();ramps.push(g);
    g.setAttribute('position',new T.Float32BufferAttribute(verts,3));
    g.setIndex(index);g.computeVertexNormals();root.add(new T.Mesh(g,grit));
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
  wall(cx,.4,right-left,.16);wall(right,-1.4,.16,3.6);
  wall(left,(back+front)/2,.16,front-back);wall(cx,back,right-left,.16);
  wall(right,-15.3,.16,2.6);
  for(let k=1;k<16;k++)part(cx,k*.18,.31,right-left,.009,.02,'#ae9f88');
  for(let k=1;k<29;k++)part(left+k*.198,1.51,.309,.008,3.02,.019,'#baac95');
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
  for(const x of posts){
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
  board.position.set(right-.07,3.835,-7.2);board.rotation.y=Math.PI/2;root.add(board);
  part(right-.07,3.577,-7.2,.045,.04,4.65,dark);
  const leaves=[],panels=[];
  for(const sign of [-1,1]){
    const panel=new T.Group();root.add(panel);
    mesh(panel,0,1.38,0,1.13,2.6,.03,glass);
    for(const x of [-.575,.575])mesh(panel,x,1.38,0,.05,2.76,.065,trim);
    for(const y of [.065,2.695])mesh(panel,0,y,0,1.1,.13,.065,trim);
    const follow=store&&doorLeaf(store,ox+art.door.x,oy,oz+art.door.z,yaw+Math.PI/2);
    const q=solid(mid,front,.6,.06);obstacles.push(q);
    const row=[mid,0,front,1.2,2.76,.12];rows.push(row);panels.push({row,sign});
    leaves.push(t=>{
      const travel=sign*(.6+1.2*t);
      row[0]=q.x=mid+travel;panel.position.set(q.x,0,q.z);follow?.(0,travel);
    });
  }
  for(const set of leaves)set(0);
  let t=0,held=false,last=performance.now();
  function motion(){
    const now=performance.now(),p=G.player?.pos;
    if(!p||now-last<10)return;
    const dt=Math.min(50,now-last);last=now;
    if(!t&&!held&&Math.hypot(p.x-ox-art.door.x,p.z-oz-art.door.z)>6)return;
    const [u,v]=local(p.x-ox,p.z-oz);
    held=Math.abs(p.y-oy)<3&&Math.abs(u-mid)<(held?2.8:2.35)&&Math.abs(v-front)<(held?3.55:3);
    // Keep both pockets and the whole clear interval occupied until the
    // walker is beyond the sidelight. Do not reverse over a wide avatar.
    const radius=Math.max(.4,G.player?.shape?.r||0);
    const inTrack=Math.abs(u-mid)<2*half+radius+.08&&Math.abs(v-front)<radius+.18&&Math.abs(p.y-oy)<3;
    const next=T.MathUtils.clamp(t+(held||inTrack?dt:-dt)/440,0,1);
    if(next===t)return;
    t=next;for(const set of leaves)set(t*t*(3-2*t));
  }
  for(const [x,z] of seats){
    const [u,v]=world(x,z),y=ground(u,v);
    for(const dx of [-.68,.68])part(x+dx,y-base+.216,z,.13,.432,.36,'#754b30');
    for(let j=-1;j<=1;j++)part(x,y-base+.476,z+j*.145,seatWidth,.088,.138,'#ac7949');
    addBench(parent,new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(seatWidth/2.78,1,1)).setPosition(u,y,v),offset);
    const q=solid(x,z,seatWidth/2,seatDepth/2);obstacles.push(q);
    rows.push([x,y-base-.18,z,seatWidth,.70,seatDepth]);
    store?.add(solid(ox+u,oz+v,seatWidth/2,seatDepth/2,yaw,oy+y-base-.18,oy+y-base+.52,'thing'));
  }
  const bulb=new T.MeshStandardMaterial({color:0xfff5e1,emissive:0xffdfac,emissiveIntensity:.6});
  for(const [x,y,z] of lamps){
    mesh(root,x,y,z,.23,.04,.23,bulb);
    if(x===-2.4||x===-3.8&&z===-8){
      const light=new T.PointLight(0xffefd8,13,6,2);light.position.set(x,y-.1,z);root.add(light);
    }
  }
  const live=art.live={motion,rows,review(){
    if(!store||panels.length!==2)return rows;
    return rows.map(row=>{
      const leaf=panels.find(p=>p.row===row);
      return leaf?[mid+leaf.sign*1.8,...row.slice(1)]:row;
    });
  }};
  const outline=ring.map(p=>local(...p));
  const xs=outline.map(p=>p[0]),zs=outline.map(p=>p[1]);
  const xmin=Math.min(...xs,left)-1,xmax=Math.max(...xs,endX)+1;
  const zmin=Math.min(...zs,back)-1,zmax=Math.max(...zs,.4)+1;
  art.blockedAt=(x,z)=>{
    const [u,v]=local(x,z);
    if(u<xmin||u>xmax||v<zmin||v>zmax)return false;
    if(Math.abs(u-mid)<5&&Math.abs(v-front)<5)motion();
    if(obstacles.some(q=>covers(q,u,v,.28)))return true;
    if(u>=left&&u<=right&&v>=back&&v<=.4)return false;
    let inside=false;
    for(let i=0,j=outline.length-1;i<outline.length;j=i++){
      const [a,b]=outline[i],[d,e]=outline[j];
      if((b>v)!==(e>v)&&u<(d-a)*(v-b)/(e-b)+a)inside=!inside;
    }
    return inside;
  };
  art.walkAt=(x,z)=>{
    const [u,v]=local(x,z);
    if(Math.abs(u-mid)<6&&Math.abs(v-front)<6)motion();
    if(v<back||v>.4||u<left-run||u>right+run)return;
    const y=u<left?west(u,v):u>right?east(u,v):base;
    if(y!=null&&(!G.player?.pos||Math.abs(G.player.pos.y-oy+base-y)<1.2))return y;
  };
  parent.addEventListener('removed',()=>{
    if(art.live===live){art.live=null;delete art.blockedAt;delete art.walkAt}
    for(const g of ramps)g.dispose();
    finish.geometry.dispose();grit.dispose();ceramic.dispose();paving.dispose();
    glass.dispose();trim.dispose();bulb.dispose();ink.dispose();letters.dispose()});
}
