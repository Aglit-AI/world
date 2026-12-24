import * as T from 'three';
import {compactGraphics} from '../quality/index.js';
import {palette} from './architecture.js';

// Bake four neighbouring blocks into one draw. Each block owns a range of
// indices so the full street can replace it atomically, even during a turn.
export const horizon=compactGraphics?760:1100;
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const coats=['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7'];
const roofs=['#58616b','#785c54','#6a6762','#a75a43'];
const leaf=['#529358','#387864','#669b60','#609050'];
const tint=new T.Color();
function bake(cells,ground){
  const xyz=[],rgb=[],faces=[];
  function point(x,y,z,shade=1){
    xyz.push(x,y,z);
    rgb.push(tint.r*shade*255,tint.g*shade*255,tint.b*shade*255);
    return xyz.length/3-1;
  }
  function house(h){
    if(h.size<10&&h.height<9)return;
    const style=(Math.floor(h.x*3)+Math.floor(h.z*7))&3,look=palette(h,style);
    const datum=h.anchor||h,y=ground(datum.x,datum.z),top=y+h.height;
    const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
    const triangles=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1));
    const start=xyz.length/3;
    tint.set(h.tile||look.tile||roofs[style]);
    for(const ring of rings)for(const p of ring)point(p.x,top,p.y);
    for(const [a,b,c] of triangles)faces.push(start+a,start+c,start+b);
    tint.set(h.colour||look.coat||coats[style]);
    for(const ring of rings){
      const first=xyz.length/3;
      for(const p of ring){
        const bottom=h.lift?y+h.lift:Math.min(y,ground(p.x,p.y))-.4;
        const a=point(p.x,bottom,p.y,.53);
        point(p.x,top,p.y,.92);
        const b=a+2===first+ring.length*2?first:a+2;
        faces.push(a,a+1,b+1,a,b+1,b);
      }
    }
  }
  function ribbon(s,rail){
    const [x,z,dx,dz,w]=s,l=Math.hypot(dx,dz);
    if(!l||!rail&&w<3)return;
    const u=dx/l,v=dz/l;
    tint.set(rail?'#766758':w>=9?'#555b68':w>=5?'#676d77':'#bdbcb7');
    // Slightly overlap road ends around bends. Use the fitted height where
    // the street graph has already solved a bridge or its approach.
    const start=xyz.length/3;
    for(const sign of [-1,1]){
      const section=sign<0?s.deck?.start:s.deck?.end;
      const along=sign*(l*.5+.15);
      for(const side of [-1,1]){
        const d=side*w*.5*(section?.[2]??1),t=along+d*(section?.[1]||0);
        const a=x+u*t+v*d,b=z+v*t-u*d;
        const h=section?section[0]+section[3]*(ground(a,b)-ground(x+u*t,z+v*t)):ground(a,b);
        point(a,h+.14,b);
      }
    }
    faces.push(start,start+2,start+3,start,start+3,start+1);
  }
  function tree([x,z,kind]){
    const seed=(Math.floor(x*17)^Math.floor(z*13))&31;
    if(compactGraphics&&seed<9)return;
    const r=(kind==='wood'?3.8:2.3)+seed*.065,y=ground(x,z);
    tint.set(leaf[seed&3]);
    const a=point(x,y+r*2.45,z),b=point(x,y-.3,z,.48);
    point(x+r,y+r,z,.75);point(x,y+r,z+r,.8);
    point(x-r,y+r,z,.72);point(x,y+r,z-r,.84);
    for(let i=0;i<4;i++){
      const p=a+2+i,q=a+2+((i+1)&3);
      faces.push(a,q,p,b,p,q);
    }
  }
  for(const c of cells){
    c.start=faces.length;
    for(const p of c.parts){
      for(const h of p.houses)house(h);
      for(const r of p.roads)ribbon(r,false);
      for(const r of p.rails)ribbon(r,true);
      for(const t of p.trees)tree(t);
    }
    c.end=faces.length;
  }
  if(!faces.length)return {};
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
  g.setIndex(faces);
  g.computeBoundingSphere();
  return {mesh:new T.Mesh(g,paint),indices:g.index.array.slice()};
}

export function skyline(scene,ground,cell,blocks){
  const batches=new Map();
  let queue=[],stamp='',version=-1;
  function dispose(b){
    if(b.mesh){b.mesh.removeFromParent();b.mesh.geometry.dispose()}
  }
  function reset(){
    for(const b of batches.values())dispose(b);
    batches.clear();queue=[];stamp='';version=-1;
  }
  function plan(a,b,rev,tiles,maskVersion){
    const next=[a,b,rev,maskVersion].join(',');
    if(stamp===next)return;
    stamp=next;
    const keep=new Set(),r=horizon/cell+1;
    queue=[];
    for(let i=Math.floor((a-r)/2);i<=(a+r)/2;i++)
    for(let j=Math.floor((b-r)/2);j<=(b+r)/2;j++){
      const distance=(2*i+.5-a)**2+(2*j+.5-b)**2;
      if(distance>r*r)continue;
      const key=i+','+j,cells=[];
      for(let x=2*i;x<2*i+2;x++)for(let z=2*j;z<2*j+2;z++){
        const k=x+','+z,parts=[];
        for(const t of tiles.values()){
          const p=(t.data||t.preview)?.cells.get(k);
          if(p)parts.push(p);
        }
        if(parts.length)cells.push({k,parts,decks:parts.map(p=>p.deckVersion)});
      }
      if(!cells.length)continue;
      keep.add(key);
      const old=batches.get(key);
      if(old?.rev===rev&&old.cells.length===cells.length&&cells.every(({k,parts},n)=>{
        const c=old.cells[n];
        return k===c.k&&parts.length===c.parts.length&&parts.every((p,m)=>p===c.parts[m]&&p.deckVersion===c.decks[m]);
      }))continue;
      queue.push({key,cells,rev,distance});
    }
    for(const [k,b] of batches)if(!keep.has(k)){dispose(b);batches.delete(k)}
    queue.sort((p,q)=>q.distance-p.distance);
  }
  function reveal(batch){
    const {mesh,indices,cells}=batch;
    if(!mesh)return;
    let mask=0;
    for(let i=0;i<cells.length;i++)if(!blocks.has(cells[i].k))mask|=1<<i;
    if(batch.mask===mask)return;
    batch.mask=mask;
    let n=0;
    const g=mesh.geometry;
    for(let i=0;i<cells.length;i++)if(mask&(1<<i)){
      const {start,end}=cells[i];
      g.index.array.set(indices.subarray(start,end),n);n+=end-start;
    }
    mesh.visible=n>0;g.setDrawRange(0,n);g.index.needsUpdate=true;
  }
  function update(generation){
    if(version!==generation){
      version=generation;
      for(const b of batches.values())reveal(b);
    }
    if(!queue.length)return;
    const until=performance.now()+(compactGraphics?.65:1.25);
    for(let i=0;i<3&&queue.length;i++){
      const batch=queue.pop(),old=batches.get(batch.key);
      Object.assign(batch,bake(batch.cells,ground));
      if(old)dispose(old);
      batches.set(batch.key,batch);
      reveal(batch);
      if(batch.mesh)scene.add(batch.mesh);
      if(performance.now()>=until)break;
    }
  }
  return {plan,update,reset};
}
