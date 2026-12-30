// Clinton fig. 6.2, the library's north/south recesses and the east view
// in Thomas Guignard's July 2024 photo essay. This is an outdoor walk.
// No entry into the enclosed library or elevator lobby is implied.
import {box as solid} from '../mechanics/climb/solids.js';
import {surface} from '../worlds/earth/regions/us/berkeley/campusMasonry.js';
import {libraryEntrance} from './caltechTechHub.js';
import {hallFrame,hallApproach} from './caltechHallPlan.js';

const half=hallFrame.width/2,outer=hallFrame.depth/2,pitch=hallFrame.width/3;
const inset=hallApproach.inset,post=.56,columns=[-half,-pitch/2,pitch/2,half];
const cream='#eee8da',stone='#d9d3c8';
// The library guide locates the ramp, not its profile. Estimate two
// tapered approaches along the arcade, keeping the outer walk clear.
// No indoor floor or active lift stops on the visitor side of the glass.
export function hallLanding(h,cell){
  const art=h.campusArt;
  if(!art.pavilion||!cell?.sites||!art.walkEdges)return;
  const {x,inset,depth,half,run,rise}=hallApproach;
  const cx=h.anchor.x+x,inner=h.anchor.z-inset-.12,cz=inner-depth/2;
  const id='caltech-tower/1/nw-approach';
  if(cell.sites.some(site=>site.id===id))return;
  // streets.campusFloor reads study.door before calling mapAt, even
  // for walk-only studies. Supply its grade anchor without opening a map.
  art.door??={x:cx,z:h.anchor.z-inset};
  art.mapAt??=()=>undefined;
  cell.sites.push({kind:'monument',id,x:cx,z:cz,glass:false,lightSource:false,
    draw(site,ground,{tri},store,offset){
      const y=(Number.isFinite(h.base)?h.base:ground(h.anchor.x,h.anchor.z))+rise;
      const extent=half+run;
      const toe=side=>ground(cx+side*extent,cz);
      const west=toe(-1),east=toe(1);
      const height=a=>y+((a<0?west:east)-y)*Math.max(0,Math.abs(a)-half)/run;
      art.walkAt=(X,Z)=>{
        const a=X-cx;
        if(Math.abs(a)<=extent&&Math.abs(Z-cz)<=depth/2)return height(a);
      };
      // Each strip has its own flush joints and the same planar collision.
      for(const [a,b,count] of [[-extent,-half,6],[-half,half,4],[half,extent,6]]){
        const lo=height(a),hi=height(b);
        if(store)store.add(solid(offset.x+cx+(a+b)/2,offset.z+cz,depth/2,(b-a)/2,
          Math.PI/2,offset.y+Math.min(lo,hi)-.55,offset.y+lo,'smooth',{tilt:hi-lo,thick:.55}));
        const point=(u,z)=>[cx+u,height(u),z];
        for(let j=0;j<count;j++){
          const left=a+(b-a)*j/count,right=a+(b-a)*(j+1)/count;
          for(const [l,r,color] of [[left,right-.012,j%2?'#c7bcac':'#cfc4b4'],[right-.012,right,'#938979']]){
            const p=point(l,inner),q=point(r,inner),s=point(l,inner-depth),t=point(r,inner-depth);
            tri(p,q,t,color);tri(p,t,s,color);
            const bottom=v=>[v[0],v[1]-.55,v[2]];
            tri(s,t,bottom(t),'#ac9f8c');tri(s,bottom(t),bottom(s),'#ac9f8c');
          }
        }
      }
    }
  });
}

export function recessWalks(h,cx,cz){
  const outline=h.rim[0],ends=[];
  // Restrict this edit to the two long parallel tower edges. Rotunda,
  // neck and west projection must remain on their own mapped outlines.
  for(let i=0;i<outline.length;i++){
    const [x,z]=outline[i],[u,v]=outline[(i+1)%outline.length];
    if(Math.abs(z-v)<.08&&Math.abs((u+x)/2-cx)<.4&&Math.abs(Math.abs(x-u)-23.75)<.45&&
      Math.abs(Math.abs(z-cz)-11.14)<.35)ends.push([i,Math.sign(z-cz)]);
  }
  if(ends.length!==2||ends[0][1]===ends[1][1])return;
  const ring=outline.map(p=>p.slice());
  for(const [i,side] of ends)for(const k of [i,(i+1)%ring.length])ring[k][1]=cz+side*inset;
  h.rim=[ring,...h.rim.slice(1)];
  const art=h.campusArt;
  art.walkEdges=new Map(ends);
  // The projecting octagon has seven exposed edges. Keep the eighth
  // face and the short neck into the tower solid.
  const facets=[];
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-x,v-z);
    if(Math.min(x,u)>cx+15.9&&l>4.8&&l<7.1)facets.push(i);
  }
  if(facets.length===7){
    art.pavilion=facets;
    // The elevation hook suppresses the generic solid wall. The closed
    // library perimeter still supplies the normal ground collision ring.
    art.drawElevation=(b,kit)=>{
      const side=art.walkEdges.get(kit.i);
      return side?libraryEntrance(b,kit,side):pavilion(b,kit);
    };
    // Use a retained end wall for access to the district collision kit.
    art.supportEdge=ring.findIndex(([x,z],i)=>!art.walkEdges.has(i)&&!facets.includes(i)&&
      Math.hypot(x-ring[(i+1)%ring.length][0],z-ring[(i+1)%ring.length][1])>3);
  }
  art.blockedAt=(x,z)=>{
    const dx=x-cx,dz=Math.abs(z-cz);
    if(dz>outer+.7||dx< -19||dx>34)return false;
    if(Math.abs(dz-outer)<post/2+.32&&columns.some(a=>Math.abs(dx-a)<post/2+.32))return true;
    let inside=false;
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[i],[u,v]=ring[j];
      if((b>z)!==(v>z)&&x<a+(z-b)*(u-a)/(v-b))inside=!inside;
    }
    return inside;
  };
}

// Keep the exposed slab, arch returns and collision posts at the same
// coordinates. The path below follows the terrain mesh without a step.
export function coveredWalk(b,kit){
  if(kit.i===b.campusArt.supportEdge){
    for(const [i,side] of b.campusArt.walkEdges)coveredWalk(b,{...kit,i,z:b.anchor.z+side*inset});
    return;
  }
  const side=b.campusArt.walkEdges?.get(kit.i);
  if(!side)return;
  const {z,wall,base,box,store,offset,tri}=kit;
  const {x:cx,z:cz}=b.anchor;
  const line=cz+side*outer;
  box(cx,wall-.16,(line+z)/2,hallFrame.width+post,.32,outer-inset+.12,0,cream);
  if(store)store.add(solid(offset.x+cx,offset.z+(line+z)/2,half+post/2,(outer-inset+.12)/2,0,
    offset.y+wall-.32,offset.y+wall,'roof'));
  for(const dx of columns){
    const px=cx+dx,foot=base-1.2;
    box(px,(foot+wall)/2,line,post,wall-foot,post,0,cream);
    if(store)store.add(solid(offset.x+px,offset.z+line,post/2,post/2,0,-Infinity,offset.y+wall,'wall'));
    for(let k=1;k<=5;k++)box(px,base+k*.64,line,post+.012,.018,post+.012,0,stone);
  }
  for(const dx of [-pitch,0,pitch]){
    const span=pitch-post;
    for(let k=0;k<12;k++){
      const a=k/6-1,d=(k+1)/6-1;
      const point=(t,h)=>[cx+dx+t*span/2,wall-h,line+side*post/2];
      const arch=t=>.58+.77*(1-Math.sqrt(Math.max(0,1-t*t)));
      const p=point(a,arch(a)),q=point(d,arch(d));
      const back=v=>[v[0],v[1],v[2]-side*post];
      const r=point(a,0),s=point(d,0);
      const face=(a,b,c,d)=>{tri(a,b,c,cream);tri(a,c,d,cream)};
      if(side>0)face(p,q,s,r);else face(q,p,r,s);
      if(side>0)face(back(q),back(p),back(r),back(s));else face(back(p),back(q),back(s),back(r));
      if(side>0)face(q,p,back(p),back(q));else face(p,q,back(q),back(p));
      if(store)store.add(solid(offset.x+(p[0]+q[0])/2,offset.z+line,span/24,post/2,0,
        offset.y+Math.min(p[1],q[1]),offset.y+wall,'wall',{crossbar:true,noGrip:true}));
    }
  }
}

// Guignard 0512, the pavilion viewed across the water. Three panes
// across each exposed bay, a high transom, dark metal and flared piers.
// The room behind the windows is deliberately not a public destination.
function pavilion(b,kit){
  const {i,x,z,u,v,l,base,top,box,T,parent,tri}=kit;
  const {pavilion:facets}=b.campusArt,face=facets.indexOf(i);
  if(face<0)return false;
  const dx=(u-x)/l,dz=(v-z)/l,{band}=surface(x,z,dx,dz,kit);
  const pitch=(l-.48)/3,sill=base+.65,head=top-.68,bar=sill+.66*(head-sill);
  const dark='#433e38';
  band(l/2,base-.54,0,l+.1,2.38,.35,'#8d8980');
  band(l/2,sill-.09,.06,l+.19,.18,.55,cream);
  band(l/2,top-.34,.07,l+.18,.68,.54,cream);
  band(l/2,top-.045,.15,l+.31,.09,.66,stone);
  for(const s of [-1,1])for(let j=0;j<5;j++)
    band(l/2+s*(l/2-.12),sill+(j+.5)*(head-sill)/5,.02+j*.025,.25,(head-sill)/5+.003,.4+j*.05,cream);
  for(let j=0;j<=3;j++)band(.24+j*pitch,(sill+head)/2,-.07,.075,head-sill,.13,dark);
  for(const y of [sill,bar,head])band(l/2,y,-.07,l-.48,.08,.13,dark);

  // The floor and ceiling span the actual mapped polygon. The west
  // partition closes at the two ends of the exposed perimeter.
  const ring=b.rim[0],start=ring[facets[0]],end=ring[(facets.at(-1)+1)%ring.length];
  const axis=[(start[0]+end[0])/2,(start[1]+end[1])/2];
  tri([axis[0],sill-.11,axis[1]],[u,sill-.11,v],[x,sill-.11,z],'#827a6a');
  tri([axis[0],head+.1,axis[1]],[x,head+.1,z],[u,head+.1,v],'#e7dfce');
  if(face===0)box(axis[0],(sill+head)/2,axis[1],Math.hypot(end[0]-start[0],end[1]-start[1]),head-sill+.35,.22,
    -Math.atan2(end[1]-start[1],end[0]-start[0]),'#a29682');

  // Share one instanced glass batch across all seven faces.
  if(face===0){
    const geo=new T.PlaneGeometry(),mat=new T.MeshBasicMaterial({color:'#54686b',side:T.DoubleSide,
      transparent:true,opacity:.43,depthWrite:false});
    mat.forceSinglePass=true;
    const mesh=new T.InstancedMesh(geo,mat,facets.length*6),pose=new T.Object3D();
    mesh.name='Caltech Hall · pavilion glazing';
    const components=mesh.userData.components=[];
    for(const [k,idx] of facets.entries()){
      const [a,c]=ring[idx],[e,f]=ring[(idx+1)%ring.length];
      const length=Math.hypot(e-a,f-c),ux=(e-a)/length,uz=(f-c)/length,w=(length-.48)/3;
      for(let j=0;j<3;j++)for(const [lo,hi,row] of [[sill,bar,'lower'],[bar,head,'upper']]){
        const t=.24+(j+.5)*w;
        pose.position.set(a+t*ux-.08*uz,(lo+hi)/2,c+t*uz+.08*ux);
        pose.rotation.y=-Math.atan2(uz,ux);
        pose.scale.set(w-.075,hi-lo-.08,1);pose.updateMatrix();
        mesh.setMatrixAt(components.length,pose.matrix);
        components.push({id:'caltech-tower/pavilion/'+k+'/'+j+'/'+row,glass:true,lightSource:false});
      }
    }
    mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});
    parent.add(mesh);
  }
  return true;
}
