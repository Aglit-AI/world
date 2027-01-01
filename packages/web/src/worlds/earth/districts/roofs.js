import {thirdParts} from './thirdEvergreens.js';
import {gardenShrubs,plantId,thirdEvergreens} from '../ecology/plantIdentity.js';
import {ginkgoParts} from './ginkgo.js';
import {planeParts} from './planes.js';
import {crownRadius,treeHeight} from './crown.js';
import {leafParts} from './sprays.js';
import {canopy} from './canopy.js';
import {createStore,round,box} from '../../../mechanics/climb/solids.js';
import {addBench} from '../benches.js';
import {coffeePart} from './coffee.js';
import { KITDATA,model,scenerySource } from '../../../rendering/environment/kit.js';
import { foliageMat } from '../../../characters/look/cohesion.js';
import * as T from 'three';

// Cover each wing in the building's own street grid. Exclude courtyards.
function wings(rings, inside) {
  const rim=rings[0];
  let yaw=0,longest=0;
  rim.forEach(([x,z],i)=>{
    const [u,v]=rim[(i+1)%rim.length],length=Math.hypot(u-x,v-z);
    if(length>longest){longest=length;yaw=Math.atan2(u-x,v-z)}
  });
  const c=Math.cos(yaw),s=Math.sin(yaw);
  const local=rings.map(r=>r.map(([x,z])=>[x*c-z*s,x*s+z*c]));
  const axis=k=>{
    const a=local[0].map(p=>p[k]),lo=Math.min(...a),span=Math.max(...a)-lo;
    const n=Math.min(80,Math.max(1,Math.round(span/2)));
    return {lo,n,step:span/n};
  };
  const X=axis(0),Z=axis(1);
  const rows=Array.from({length:Z.n},(_,j)=>Array.from({length:X.n},(_,i)=>{
    const x=X.lo+(i+.5)*X.step,z=Z.lo+(j+.5)*Z.step;
    // A center-only sample lets gables bridge narrow courtyards or extend
    // past a clipped corner. Sample inside the cell corners as well.
    const within=(a,b)=>inside(a,b,local[0])&&!local.some((r,k)=>k&&inside(a,b,r));
    if(!within(x,z))return false;
    if(local.length===1&&local[0].length===4)return true;
    const w=.36*X.step,h=.36*Z.step;
    return within(x-w,z-h)&&within(x+w,z-h)&&within(x+w,z+h)&&within(x-w,z+h);
  }));
  const result=[];
  for(let j=0;j<Z.n;j++)for(let i=0;i<X.n;i++){
    if(!rows[j][i])continue;
    let w=0,h=0,best=0,limit=X.n-i;
    for(let k=j;k<Z.n&&rows[k][i];k++){
      let run=1;
      while(run<limit&&rows[k][i+run])run++;
      limit=run;
      if(run*(k-j+1)>best){w=run;h=k-j+1;best=w*h}
    }
    for(let k=j;k<j+h;k++)rows[k].fill(false,i,i+w);
    const x=X.lo+(i+w/2)*X.step,z=Z.lo+(j+h/2)*Z.step;
    const a=w*X.step,b=h*Z.step;
    if(Math.min(a,b)<3||Math.max(a,b)<5)continue;
    result.push({x:c*x+s*z,z:c*z-s*x,width:Math.min(a,b),length:Math.max(a,b),yaw:yaw+(a>b?Math.PI/2:0)});
  }
  return result.sort((a,b)=>b.width*b.length-a.width*a.length);
}

const root='../../../../assets/anime/world/';
const files=['table','bench','lantern','barrel','vase_tall','tree_round_a','tree_round_b','tree_round_c','pine_a','pine_b','pine_c','tree_twisted_a','tree_twisted_b','bush','bush_flowers','roof_6x8','gable_6','roof_dormer','chimney','roof_tower','roof_porch'];
const paint={ThirdEvergreen:'#ffffff',Wood:'#ffffff',Plane:'#ffffff',Bark_NormalTree:'#977358',Bark_TwistedTree:'#906249',Flowers:'#ffb7c6',MI_WoodTrim:'#744359',MI_Plaster:'#ffdfab',MI_RockTrim:'#aa8b93',MI_Brick:'#bd6452',MI_WindowGlass:'#ffca67',MI_MetalOrnaments:'#ffbc44'};
// Bark radius in kit metres at gripping height, above the root flare.
// Use a finite round wall so walking into a trunk starts the same climb as
// a facade. The crown is still permeable above the top of the woody stem.
const evergreenSpecies=new Set(['Coast live oak','Southern live oak','Cork Oak','Hybrid strawberry tree',
  'Toyon','California coffeeberry','Coyote brush','Blueblossom','Coast redwood','Eucalyptus','Evergreen']);
const barkRadius={tree_round_a:.41,tree_round_b:.41,tree_round_c:.38,
  tree_twisted_a:1.04,tree_twisted_b:.91,pine_a:.21,pine_b:.33,pine_c:.31};
export async function roofBuilder(fetchAsset,inside,offset,frame){
  const [index,bin]=KITDATA.ready?[null,null]:await Promise.all(['world.json','world.bin'].map(f=>scenerySource(f)));
  const parts=new Map(),maps=new Map(),loader=new T.TextureLoader();
  const foliage=canopy();
  // Small furniture repeats over whole districts. Submit just the nearby
  // instances, retaining their exact seats and collision data at all ranges.
  const props=new Set();
  let eyeX=Infinity,eyeY=Infinity,eyeZ=Infinity;
  function updateProps(batch){
    const {rows,meshes,shown,range}=batch;
    let changed=false;
    for(let i=0;i<rows.length;i++){
      const e=rows[i][0].elements,far=range+(shown[i]?10:0);
      const draw=Number((e[12]-eyeX)**2+(e[13]-eyeY)**2+(e[14]-eyeZ)**2<far*far);
      if(draw!==shown[i]){changed=true;shown[i]=draw}
    }
    if(!changed)return;
    const tint=new T.Color();
    for(const {mesh,slot} of meshes){
      let n=0;
      for(let i=0;i<rows.length;i++)if(shown[i]){
        const [matrix,color]=rows[i];
        mesh.setMatrixAt(n,matrix);
        mesh.setColorAt(n++,tint.set(paint[slot]||color).multiplyScalar(1.45));
      }
      mesh.visible=!!n;mesh.count=n;
      if(n){mesh.instanceColor.needsUpdate=mesh.instanceMatrix.needsUpdate=true;mesh.boundingSphere=null}
    }
  }
  function follow(p){
    foliage.follow(p);
    if((p.x-eyeX)**2+(p.y-eyeY)**2+(p.z-eyeZ)**2<16)return;
    eyeX=p.x;eyeY=p.y;eyeZ=p.z;
    for(const batch of props)updateProps(batch);
  }
  function geometry(p){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.BufferAttribute(new Float32Array(bin,p.p,p.n*3),3));
    geo.setIndex(new T.BufferAttribute(new (p.i32?Uint32Array:Uint16Array)(bin,p.i,p.ic),1));
    if(p.u!==undefined)geo.setAttribute('uv',new T.BufferAttribute(new Float32Array(bin,p.u,p.n*2),2));
    const normals=new Int8Array(bin,p.nr,p.n*4),xyz=new Int8Array(p.n*3);
    for(let i=0;i<p.n;i++)for(let k=0;k<3;k++)xyz[3*i+k]=normals[4*i+k];
    geo.setAttribute('normal',new T.BufferAttribute(xyz,3,true));
    return geo;
  }
  for(const name of files){
    const plant=/^(tree_|pine_|bush)/.test(name);
    const pieces=[];
    if(KITDATA.ready){
      const levels=plant?[0,1,2].map(i=>model(name,i).children):null;
      for(const mesh of (levels?.at(-1)||model(name,99).children)){
        const slot=mesh.material.name,leaves=slot.startsWith('Leaves');
        const opts={side:T.DoubleSide,alphaTest:mesh.material.alphaTest,map:mesh.material.map};
        const material=leaves?foliageMat({...opts,canopyTint:name.startsWith('tree_'),detail:0,tip:'foliageTip'}):new T.MeshToonMaterial(opts);
        pieces.push({geo:mesh.geometry,material,slot,leaves,lods:levels?.map(row=>row.find(m=>m.material.name===slot).geometry)});
      }
    }else for(const p of index.models[name].lods.at(-1)){
      const lods=plant?index.models[name].lods.map(row=>geometry(row.find(item=>item.m===p.m))):null;
      const geo=lods?.at(-1)||geometry(p);
      const opts={side:T.DoubleSide,alphaTest:p.at||0};
      if(p.t){
        const path=root+index.textures[p.t];
        if(!maps.has(path))maps.set(path,loader.loadAsync(typeof embeddedTextures==='undefined'?path:embeddedTextures[path.split('/').pop()]));
        const map=await maps.get(path);
        map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;
        map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
        opts.map=map;
      }
      const leaves=p.m.startsWith('Leaves');
      const material=leaves?foliageMat({...opts,canopyTint:name.startsWith('tree_'),detail:0,tip:'foliageTip'}):new T.MeshToonMaterial(opts);
      pieces.push({geo,material,slot:p.m,leaves,lods});
    }
    if(offset&&barkRadius[name]){
      const bark=pieces.find(piece=>piece.slot.startsWith('Bark_')).lods[0];
      if(!bark.boundingBox)bark.computeBoundingBox();
      pieces.stemHeight=bark.boundingBox.max.y;
    }
    if(offset&&(name==='bush'||name==='bush_flowers')){
      // Measure the near foliage once, excluding flowers above the leaves.
      const geo=pieces.find(p=>p.leaves).lods[0];
      if(!geo.boundingBox)geo.computeBoundingBox();
      const {min,max}=geo.boundingBox;
      pieces.crown={x:(max.x-min.x)/2,z:(max.z-min.z)/2,h:max.y};
    }
    parts.set(name,pieces);
  }
  const batches=new Map(),obj=new T.Object3D(),missing=new Set();
  // Share each block's lifetime with its trunks. A distance-driven change
  // of leaf or bark mesh never removes a surface from under the player.
  // Unmeasured plants remain inspection-only. Measured ones use a single shared contact.
  const trunks=[],understory=[];
  function lowPlant(x,y,z,name,form,radius,height){
    if(!offset)return;
    const base=offset.y+y;
    if(radius>0&&height>0){
      trunks.push(round(offset.x+x,offset.z+z,radius,base,base+.28*height,'plant',
        {dome:.64*height,base,low:true,tree:name,form}));
    }else understory.push({x:offset.x+x,z:offset.z+z,base,r:.2,low:true,tree:name,form});
  }
  function trunk(x,y,z,radius,height,tree,form){
    if(!offset)return;
    trunks.push(round(offset.x+x,offset.z+z,Math.max(.2,radius),
      -Infinity,offset.y+y+height,'wall',{tree,form,base:y+offset.y}));
  }
  // Keep a separate campus copy so the shared model kit stays unchanged.
  // Narrow the lower bole, blending back before the first major forks.
  function campusBark(name){
    const key=name+'_campus';
    if(parts.has(key))return key;
    const high=name==='tree_twisted_a'?3.6:5.65;
    const pieces=parts.get(name).map(piece=>{
      if(!piece.slot.startsWith('Bark_'))return piece;
      const lods=piece.lods.map(source=>{
        const geo=source.clone(),p=geo.attributes.position;
        for(let i=0;i<p.count;i++){
          const f=.56+.44*T.MathUtils.smoothstep(p.getY(i),.65,high);
          p.setXYZ(i,p.getX(i)*f,p.getY(i),p.getZ(i)*f);
        }
        geo.computeBoundingBox();geo.computeBoundingSphere();
        return geo;
      });
      return {...piece,lods,geo:lods.at(-1)};
    });
    parts.set(key,pieces);
    return key;
  }
  function put(name,x,y,z,yaw,w,h,d,tint,species,override=false,evergreen,visual){
    if(thirdEvergreens.has(name)&&!parts.has(name))parts.set(name,thirdParts(T,name));
    if(name==='Ginkgo'&&!parts.has(name))parts.set(name,ginkgoParts(T));
    if(name==='coffeeCounter'&&!parts.has(name))parts.set(name,[coffeePart()]);
    const pieces=parts.get(name);
    if(!pieces?.length){
      if(location.hash==='#dev'&&missing.size<12&&!missing.has(name)){
        missing.add(name);console.warn('[scenery] Missing kit part',name);
      }
      return;
    }
    if(pieces.crown){
      const crown=pieces.crown;
      lowPlant(x,y,z,species||(name==='bush'?'Shrub':'Flowering shrub'),'shrub',
        .76*Math.min(crown.x*w,crown.z*d),crown.h*h);
    }
    const campus=frame.home&&x>=-510&&x<=340&&z>=-445&&z<=355;
    const stem=offset&&barkRadius[name]&&[barkRadius[name]*Math.sqrt(w*d),pieces.stemHeight*h];
    // Keep the fitted trunk collider and clearance. Explicit inventory
    // overrides own their geometry, proportions and colour.
    if(!override&&species&&treeHeight[name]){
      const id=plantId(species);
      const model=id==='London plane'?'London plane':id==='Coast live oak'?'tree_twisted_b':null;
      if(model&&model!==name){
        if(model==='London plane'&&!parts.has(model))parts.set(model,planeParts());
        const scale=crownRadius[name]/(crownRadius[model]??3);
        w*=scale;d*=scale;h*=treeHeight[name]/(treeHeight[model]??7);
        name=model;
        if(model==='London plane')tint='#82ae58';
      }
    }
    obj.position.set(x,y,z);obj.rotation.y=yaw;obj.scale.set(w,h,d);obj.updateMatrix();
    const tapered=campus&&!visual&&name.startsWith('tree_twisted_');
    if(stem){
      const pine=name.startsWith('pine');
      const radius=tapered?.56*barkRadius[name]*Math.sqrt(w*d):stem[0];
      trunk(x,y,z,radius,stem[1],species||(pine?'Pine':'Broadleaf tree'),pine?'pine':'tree');
    }
    if(tapered)name=campusBark(name);
    if(visual)name=leafParts(parts,name,visual,T,foliageMat);
    if(!batches.has(name))batches.set(name,[]);
    const id=plantId(species);
    const persistent=evergreen??(evergreenSpecies.has(id)||name.startsWith('pine_')||name.endsWith('Palm'));
    // An unlabeled Berkeley canopy sample has no surveyed leaf cycle.
    // Capture the destination now, before another visit recenters the frame.
    const localUnknown=frame.home&&evergreen==null&&!id&&name.startsWith('tree_');
    batches.get(name).push([obj.matrix.clone(),tint,gardenShrubs.get(id)?.[3],persistent,localUnknown,visual?.visual??id]);
  }
  function coversHome(b){
    // Small leftovers are discarded by wings(). A surviving central strip
    // should not turn a flat deck into a narrow freestanding gable.
    b.wings??=wings(b.rim,inside);
    const covered=b.wings.reduce((sum,w)=>sum+w.width*w.length,0);
    return covered>=.8*b.size;
  }
  function fit(b,y,tint,mode,pitch,local){
    b.ridges=[];
    if(mode==='flat'||b.roofBudget===0)return;
    if(b.profile){
      const width=Math.sqrt(Math.abs(b.rim[0].reduce((sum,[x,z],i,r)=>{
        const [u,v]=r[(i+1)%r.length];return sum+x*v-z*u;
      },0)/2));
      put('roof_tower',b.x,y,b.z,0,width/4,(b.base+b.height-y)*pitch/6.79,width/4,tint);
      return;
    }
    b.wings??=wings(b.rim,inside);
    for(const [i,wing] of b.wings.entries()){
      const {x,z,yaw,width,length}=wing,s=Math.sin(yaw),c=Math.cos(yaw);
      const lanes=Math.ceil(width/26),w=width/lanes,k=w/6;
      // The kit is 8.24 m wide with a 4.89 m peak. Limit overhang and
      // let short houses keep a shallower roof than large public buildings.
      const h=Math.min((b.roofBudget??Infinity)/4.89,Math.min(1.85,w*.073,Math.max(.48,b.height*.125))*pitch);
      const count=Math.ceil(length/16),step=length/count;
      for(let lane=0;lane<lanes;lane++){
        const shift=(lane+.5-lanes/2)*w;
        b.ridges.push({x:x+c*shift,z:z-s*shift,yaw,width:w,length,rise:Math.max(0,4.89*h-.09)});
        // Irregular ordinary footprints still use the fitted wings. Keep
        // contact on the same ridge, with a shallow tiled gable on each
        // wing instead of the timber kit and its projecting dormers.
        if(local&&w>1&&length>1){
          const {tri,coat,box}=local;
          const ridge=b.ridges.at(-1);
          const height=ridge.rise=Math.min(ridge.rise,w*(b.kpTown==='samjiyon'?.31:.205));
          const point=(u,v,l)=>[ridge.x+c*u+s*l,y+v,ridge.z-s*u+c*l];
          const edge=w/2+.1,end=length/2+.08;
          const near=point(0,height,-end),far=point(0,height,end);
          const a=point(-edge,0,-end),p=point(-edge,0,end),q=point(edge,0,end),d=point(edge,0,-end);
          tri(a,p,far,tint,true);tri(a,far,near,tint,true);
          tri(near,far,q,tint,true);tri(near,q,d,tint,true);
          tri(a,near,d,coat);tri(p,q,far,coat);
          box(ridge.x,y+height,ridge.z,.19,.115,length+.26,yaw,tint);
          continue;
        }
        function piece(name,u,v,l,r,a,b,d){
          u+=(lane+.5-lanes/2)*w;
          put(name,x+c*u+s*l,y+v,z-s*u+c*l,yaw+r,a,b,d,tint);
        }
        for(let j=0;j<count;j++){
          const l=(j+.5-count/2)*step;
          piece('roof_6x8',0,-.09,l,0,(w+.78)/8.24,h,(step+.65)/9.65);
          if(step>8&&w>8&&h>.8&&mode!=='simple'){
            for(const side of [-1,1])piece('roof_dormer',side*w*.17,h*2.22-.8,l,side<0?Math.PI:0,1.55,1.44,1.6);
          }
        }
        for(const sign of [-1,1])piece('gable_6',0,0,sign*length/2,sign<0?Math.PI:0,w/6.7,h,1);
        if(mode!=='simple'&&length>12)piece('chimney',w*.12,h*2.65-.6,-length*.3,0,1.55,1.9,1.55);
        if(mode==='temple'&&i===0&&w>6){
          // A smaller second eave over a solid central clerestory.
          const rise=3.3*h;
          for(let j=0;j<count;j++)piece('roof_6x8',0,rise,(j+.5-count/2)*step*.75,0,w*.092,h*.78,step*.084);
          for(const sign of [-1,1])piece('gable_6',0,rise,sign*length*.375,sign<0?Math.PI:0,w*.1,h*.77,1);
          b.ridges.at(-1).rise=rise+3.4*h;
        }
        if(mode==='spire'&&i===0&&w>7){
          const t=Math.min(w*.135,1.25);
          piece('roof_tower',0,h*2.6,0,0,t,t,t);
        }
      }
    }
  }
  function discard(){batches.clear();trunks.length=0;understory.length=0}
  function flush(parent){
    // The builder is shared across tiles. Never carry a failed batch into the next one.
    try{draw(parent)}finally{discard()}
  }
  function draw(parent){
    if(understory.length){
      const store=parent.userData.understory??=createStore();
      for(const plant of understory)store.add(plant);
    }
    if(trunks.length){
      const store=parent.userData.climb??=createStore();
      for(const solid of trunks)store.add(solid);
    }
    for(const [name,rows] of batches){
      const pieces=parts.get(name);
      if(!pieces?.length)continue;
      if(offset&&name==='bench'){
        const store=parent.userData.climb??=createStore();
        for(const [matrix] of rows){
          addBench(parent,matrix,offset);
          const e=matrix.elements;
          store.add(box(offset.x+e[12],offset.z+e[14],1.39*Math.hypot(e[0],e[2]),.26*Math.hypot(e[8],e[10]),
            Math.atan2(-e[2],e[0]),offset.y+e[13]-.12,offset.y+e[13]+.52*e[5],'thing'));
        }
      }
      if(pieces[0].lods){foliage.add(parent,name,rows,pieces,paint);continue}
      if(offset&&['bench','lantern','coffeeCounter','table','barrel','vase_tall'].includes(name)){
        const meshes=pieces.map(({geo,material,slot})=>{
          const mesh=new T.InstancedMesh(geo,material,rows.length);
          mesh.name=name;mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
          return {mesh,slot};
        });
        const batch={rows,meshes,shown:new Uint8Array(rows.length).fill(255),range:name==='lantern'?55:84};
        props.add(batch);updateProps(batch);
        meshes[0].mesh.addEventListener('dispose',()=>props.delete(batch));
        continue;
      }
      for(const {geo,material,slot,leaves} of pieces){
      const mesh=new T.InstancedMesh(geo,material,rows.length);
      rows.forEach(([matrix,tint],i)=>{
        mesh.setMatrixAt(i,matrix);
        const color=new T.Color(paint[slot]||tint);
        if(leaves)color.lerp(new T.Color(0xffffff),.68);
        mesh.setColorAt(i,color.multiplyScalar(leaves?1.12:1.45));
      });
      mesh.name=name;
      mesh.castShadow=mesh.receiveShadow=true;parent.add(mesh);
    }
    }
  }
  return {fit,coversHome,flush,put,trunk,lowPlant,follow,discard};
}
