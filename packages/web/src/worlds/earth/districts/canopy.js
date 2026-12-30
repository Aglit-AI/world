import {seasonMonth} from './calendar.js';
import * as T from 'three';
import {horizon} from './skyline.js';

// One opaque, unshadowed draw per grove beyond the textured leaf cards.
// Keep each tree's original transform and measure its own species' crown.
// Per-instance colours stay stable across streaming and every detail level.
const winter=()=>seasonMonth===12||seasonMonth<=2;
// Stable across camera distances. Keep the outer sprays over the branch tips.
function leafSeed(row){
  const p=row[0].elements;
  return Math.abs(Math.sin(p[12]*3.7+p[14]*1.91)*517)%1;
}
function winterScale(row){
  if(row[3]||!winter())return 1;
  return (row[4]?.96:.90)+leafSeed(row)*.04;
}
function crown(row,name) {
  const [,tint,,persistent,unknown,species]=row;
  if(persistent)return tint;
  if(name.includes('@')){
    if(winter()||seasonMonth===3)return species==='Cornus sericea'?'#8b3735':'#876451';
    if(seasonMonth>=10)return /^(Acer rubrum|Quercus coccinea|Cotoneaster|Cornus)/.test(species)?'#b44431':'#cd9e43';
    return tint;
  }
  const seed=leafSeed(row);
  if(winter()||seasonMonth>=9){
    const cold=winter();
    if(name==='Ginkgo'||species==='Ginkgo')return cold?(seed<.5?'#ebb642':'#d99b32'):'#ffcb25';
    if(name==='London plane'||species==='London plane')return cold?'#c8853c':'#ed922e';
    // Preserve much of the green in mixed, unsurveyed campus stands.
    if(cold&&unknown&&seed<.58)return tint;
    const tone=unknown&&cold?(seed-.58)/.42:seed;
    if(cold&&species==='Acer rubrum')return seed<.5?'#ba4131':'#a43430';
    if(cold&&species==='Liquidambar styraciflua')return seed<.35?'#dda431':seed<.67?'#be532c':'#962f3b';
    if(cold)return tone<.32?'#dca638':tone<.61?'#c77734':tone<.82?'#b74932':'#a43430';
    if(species==='Acer rubrum')return seed<.5?'#d13c29':'#ae2b29';
    if(species==='Liquidambar styraciflua')return seed<.35?'#f3ac26':seed<.67?'#db5127':'#9a2837';
    return seed<.33?'#ffbd16':seed<.68?'#fe6318':'#e72b17';
  }
  if(seasonMonth<=5)return seasonMonth===3&&seed<.24?'#ffbace':seed<.55?'#b9ea55':'#84d954';
  return tint;
}
const distantPaint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
function buildGrove(grove){
  const pos=[],rgb=[],index=[],point=new T.Vector3(),leaf=new T.Color(),wood=new T.Color('#785646');
  for(const set of grove.sets){
    const palm=set.name.endsWith('Palm'),pine=set.name.startsWith('pine_');
    const bounds=new T.Box3();
    for(const part of set.parts)if(part.leaves||palm){
      const geo=part.lods[2];
      if(!geo.boundingBox)geo.computeBoundingBox();
      bounds.union(geo.boundingBox);
    }
    if(bounds.isEmpty())continue;
    const {min,max}=bounds,cx=(min.x+max.x)/2,cz=(min.z+max.z)/2;
    const rx=(max.x-min.x)*.46,rz=(max.z-min.z)*.46;
    const base=palm?max.y*.63:Math.max(.45,min.y),h=max.y-base;
    set.ranges=new Uint32Array(set.rows.length+1);
    for(let i=0;i<set.rows.length;i++){
      const [matrix]=set.rows[i],tint=palm?set.rows[i][1]:crown(set.rows[i],set.name);
      leaf.set(palm?'#689556':tint||'#68964e');
      function vertex(x,y,z,k,col=leaf){
        point.set(x,y,z).applyMatrix4(matrix);
        pos.push(point.x,point.y,point.z);
        rgb.push(col.r*k,col.g*k,col.b*k);
        return pos.length/3-1;
      }
      set.ranges[i]=index.length;
      // A tapered trunk connects the pivot to the crown, including trees
      // whose branches lean away from the base on the high-detail model.
      const foot=vertex(cx*.86,base+h*.39,cz*.86,.86,wood);
      const r=palm?.29:Math.min(.63,rx*.19);
      vertex(r,0,0,.67,wood);vertex(-r*.5,0,.87*r,.7,wood);vertex(-r*.5,0,-.87*r,.76,wood);
      index.push(foot,foot+2,foot+1,foot,foot+3,foot+2,foot,foot+1,foot+3);
      if(set.parts.bare){
        for(let j=0;j<5;j++){
          const a=j*1.257,u=rx*Math.cos(a),v=rz*Math.sin(a);
          const start=vertex(cx+u*.1,base+h*.37,cz+v*.1,.85,wood);
          vertex(cx+u*.8,base+h*(.82+.08*(j%3)),cz+v*.8,.97,wood);
          index.push(foot,start,start+1,foot,start+1,start);
        }
        continue;
      }
      // Scale only the crown around its centre, keeping the trunk attached.
      const scale=palm||set.name==='London plane'?1:winterScale(set.rows[i]);
      const middle=base+h*.5;
      function foliageVertex(x,y,z,k){
        return vertex(cx+(x-cx)*scale,middle+(y-middle)*scale,cz+(z-cz)*scale,k);
      }
      const tip=foliageVertex(cx,max.y,cz,1.08),bottom=foliageVertex(cx,base,cz,.44);
      for(let j=0;j<6;j++){
        const a=j*Math.PI/3,u=rx*Math.cos(a),v=rz*Math.sin(a);
        foliageVertex(cx+u,base+h*(palm?.26:pine?.16:.39),cz+v,.63+.036*(j%3));
        const width=pine?.44:palm?.52:.74;
        foliageVertex(cx+u*width,base+h*(palm?.85:.76),cz+v*width,.93);
        const a0=bottom+1+j*2,a1=bottom+1+((j+1)%6)*2;
        index.push(bottom,a0,a1,a0,a0+1,a1+1,a0,a1+1,a1,tip,a1+1,a0+1);
      }
    }
    set.ranges[set.rows.length]=index.length;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(index);
  grove.faces=geometry.index.array.slice();
  if(grove.mesh){
    grove.mesh.geometry.dispose();grove.mesh.geometry=geometry;
  }else{
    grove.mesh=new T.Mesh(geometry,distantPaint);
    grove.parent.add(grove.mesh);
  }
  grove.build=false;
}
function showGrove(grove){
  if(grove.build)buildGrove(grove);
  const geo=grove.mesh.geometry;
  let count=0;
  for(const {levels,ranges} of grove.sets)if(ranges){
    for(let i=0;i<levels.length;i++)if(levels[i]===3){
      geo.index.array.set(grove.faces.subarray(ranges[i],ranges[i+1]),count);
      count+=ranges[i+1]-ranges[i];
    }
  }
  grove.mesh.visible=count>0;
  geo.setDrawRange(0,count);
  if(count)geo.index.needsUpdate=true;
}

// Keep repeated vegetation instanced. Change individual tree detail in
// batches only after the camera travels, with overlap at each switching band.
export function canopy(){
  const sets=new Set(),groves=new WeakMap(),dirty=new Set();
  let px=Infinity,pz=Infinity,py=Infinity;
  const white=new T.Color(0xffffff),color=new T.Color();
  const growth=new T.Matrix4(),centre=new T.Vector3();
  function update(set,refresh=false){
    const {rows,groups,levels,bush}=set;
    // The generic distant crown would put leaves back on pruned planes.
    const showLimbs=set.name==='London plane'&&(winter()||seasonMonth===3);
    if(refresh&&set.name.includes('@'))for(const group of groups)
      group.forEach(({mesh},i)=>{mesh.material=set.parts[i].material});
    let changed=refresh;
    for(let i=0;i<rows.length;i++){
      const e=rows[i][0].elements,dx=e[12]-px,dz=e[14]-pz,dy=e[13]-py;
      const d=dx*dx+dz*dz+dy*dy*.5;
      const close=(bush?16:32)+(levels[i]===0?6:0),mid=levels[i]===1?110:94;
      // Stagger the hand-off by tree position so a flat grove cannot switch
      // all at once when seen from directly above. Bushes still stop nearby.
      const far=(bush?82:215+((e[12]*13+e[14]*17)&31))+(levels[i]<groups.length?12:0);
      const level=d>far*far?bush||d>(horizon+30)**2?4:showLimbs?2:3:
        d<close*close?0:bush||d<mid*mid?1:2;
      if(!bush&&(level===3)!==(levels[i]===3))dirty.add(set.grove);
      if(level!==levels[i]){changed=true;levels[i]=level}
    }
    if(!changed)return;
    for(const group of groups)for(const {mesh} of group)mesh.count=0;
    for(let i=0;i<rows.length;i++){
      if(levels[i]>=groups.length)continue;
      const [matrix,tint,bloom]=rows[i];
      const foliage=crown(rows[i],set.name);
      for(const {mesh,base,leaves,flowers} of groups[levels[i]]){
        if(flowers&&(seasonMonth<3||seasonMonth>5))continue;
        // London planes have a single painted wood and leaf mesh.
        if(leaves&&!base&&!rows[i][3]&&(winter()||seasonMonth===3||seasonMonth===4)){
          const geo=mesh.geometry;
          if(!geo.boundingBox)geo.computeBoundingBox();
          geo.boundingBox.getCenter(centre);
          const size=winter()?winterScale(rows[i]):seasonMonth===3?.91:.96;
          growth.makeScale(size,size,size).setPosition(centre.multiplyScalar(1-size));
          mesh.setMatrixAt(mesh.count,growth.premultiply(matrix));
        }else mesh.setMatrixAt(mesh.count,matrix);
        color.set((flowers&&bloom)||base||(leaves?foliage:tint)||'#68964e');
        if(leaves&&foliage===tint)color.lerp(white,.41);
        mesh.setColorAt(mesh.count++,color.multiplyScalar(leaves?1.06:1.24));
      }
    }
    for(const group of groups)for(const {mesh} of group){
      mesh.visible=mesh.count>0;
      if(!mesh.visible)continue;
      mesh.instanceMatrix.needsUpdate=true;mesh.instanceColor.needsUpdate=true;
      mesh.boundingSphere=null;
    }
  }
  function add(parent,name,rows,parts,paint){
    parts[0].refresh?.();
    const bush=name.startsWith('bush');
    const groups=Array.from({length:bush?2:3},(_,i)=>parts.map(part=>{
      const mesh=new T.InstancedMesh(part.lods[i],part.material,rows.length);
      mesh.receiveShadow=true;mesh.castShadow=i===0||!bush&&i===1;
      parent.add(mesh);
      return {mesh,base:paint[part.slot],leaves:part.leaves,flowers:part.slot==='Flowers'};
    }));
    const set={rows,groups,bush,name,parts,levels:new Uint8Array(rows.length).fill(255)};
    if(!bush){
      if(!groves.has(parent))groves.set(parent,{parent,sets:new Set()});
      const grove=set.grove=groves.get(parent);
      grove.sets.add(set);grove.build=true;
    }
    sets.add(set);
    groups[0][0].mesh.addEventListener('dispose',()=>{
      sets.delete(set);
      if(bush)return;
      const {grove}=set;
      grove.sets.delete(set);grove.build=true;
      if(!grove.sets.size){dirty.delete(grove);groves.delete(parent)}
      else if(grove.mesh)dirty.add(grove);
    });
    update(set);
  }
  let month=seasonMonth;
  function follow({x,y,z}){
    const refresh=month!==seasonMonth;
    month=seasonMonth;
    if(refresh||(x-px)**2+(z-pz)**2+(y-py)**2>=25){
      px=x;py=y;pz=z;
      for(const set of sets){
        if(refresh)set.parts[0].refresh?.();
        if(refresh&&set.grove){
          set.grove.build=true;
          if(set.grove.mesh)dirty.add(set.grove);
        }
        update(set,refresh);
      }
    }
    for(const grove of dirty)showGrove(grove);
    dirty.clear();
  }
  return {add,follow};
}
