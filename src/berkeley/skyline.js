import * as T from 'three';
import {compactGraphics} from '../quality/index.js';
import {palette} from './architecture.js';
import {VILLAGE} from '../anime/look/palette.js';

// Bake four neighbouring blocks into one draw. Each block owns a range of
// indices so the full street can replace it atomically, even during a turn.
export const horizon=compactGraphics?760:1100;
const paint=new T.MeshLambertMaterial({vertexColors:true,flatShading:true});
const coats=['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7'];
const roofs=['#58616b','#785c54','#6a6762','#a75a43'];
const plaster=[VILLAGE.plaster[0],'#ffd1a4','#f3e5cf','#eaa881'];
const frames=[VILLAGE.roof[0],VILLAGE.roof2[0],VILLAGE.roof3[0],'#bf6456'];
const leaf=['#529358','#387864','#669b60','#609050'];
const tint=new T.Color();
const turn=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(c[0]-a[0])*(b[1]-a[1]);
function* bake(cells,ground,seedFor){
  const xyz=[],rgb=[],faces=[];
  function point(x,y,z,shade=1){
    xyz.push(x,y,z);
    rgb.push(tint.r*shade*255,tint.g*shade*255,tint.b*shade*255);
    return xyz.length/3-1;
  }
  function triangle(a,b,c,colour){
    tint.set(colour);
    faces.push(point(...a),point(...b),point(...c));
  }
  function house(h){
    if(h.size<10&&h.height<9)return;
    // Use the street shell's geographic seed once per proxy bake. Named
    // schemes use its low bits. Fallbacks use district's first random draw.
    const seed=seedFor(h),look=palette(h,seed%4,seed);
    const style=(Math.imul(1664525,103+seed*7919)+1013904223)>>>30;
    const home=!h.lift&&!h.kind&&(!h.design||h.design==='compact')&&h.height<=13&&h.size<450&&!h.outlets?.length;
    const shrine=h.kind==='place_of_worship';
    const temple=shrine&&(h.style==='buddhist'||h.style==='shinto'||h.style==='taoist');
    const civic=h.kind==='library'||h.kind==='museum'||h.kind==='school';
    const coat=h.colour||look.coat||(home?coats[style]:temple?'#f3d195':civic?'#d7c9ae':
      shrine?'#f8e9cf':h.height>30?'#b5c4d5':h.height>14&&h.pitched?'#ffdfa5':plaster[style]);
    const datum=h.anchor||h,y=ground(datum.x,datum.z),top=y+h.height;
    const start=xyz.length/3;
    tint.set(h.tile||(h.part?coat:null)||look.tile||(home?roofs[style]:temple?'#326569':
      shrine?'#535577':h.height>30?'#515785':frames[style]));
    // The common four-corner footprint has a valid diagonal when both
    // triangles face up. Avoid allocating polygon objects just to recover it.
    const r=h.rim[0];
    if(h.rim.length===1&&r.length===4&&turn(r[0],r[1],r[2])>0&&turn(r[0],r[2],r[3])>0){
      for(const [x,z] of r)point(x,top,z);
      faces.push(start,start+2,start+1,start,start+3,start+2);
    }else{
      const rings=h.rim.map(r=>r.map(([x,z])=>new T.Vector2(x,z)));
      const triangles=T.ShapeUtils.triangulateShape(rings[0],rings.slice(1));
      for(const ring of rings)for(const p of ring)point(p.x,top,p.y);
      for(const [a,b,c] of triangles)faces.push(start+a,start+c,start+b);
    }
    tint.set(coat);
    for(const ring of h.rim){
      const first=xyz.length/3;
      for(const [x,z] of ring){
        const bottom=h.lift?y+h.lift:Math.min(y,ground(x,z))-.4;
        const a=point(x,bottom,z,.53);
        point(x,top,z,.92);
        const b=a+2===first+ring.length*2?first:a+2;
        faces.push(a,a+1,b+1,a,b+1,b);
      }
    }
    // A landmark can supply its own distant roof in the same block draw.
    h.campusArt?.skyline?.(h,top,triangle);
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
  // Even one downtown batch can contain hundreds of buildings. Return to
  // the frame budget between small groups of features, never mid-polygon.
  let work=0;
  for(const c of cells){
    c.start=faces.length;
    for(const p of c.parts){
      for(const h of p.houses){
        house(h);work+=6+h.rim[0].length;
        if(work>=96){work=0;yield}
      }
      for(const r of p.roads){ribbon(r,false);if((work+=3)>=96){work=0;yield}}
      for(const r of p.rails){ribbon(r,true);if((work+=3)>=96){work=0;yield}}
      for(const t of p.trees){tree(t);if((work+=2)>=96){work=0;yield}}
    }
    c.end=faces.length;
  }
  if(!faces.length)return;
  if(work)yield;
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  g.setAttribute('color',new T.Uint8BufferAttribute(rgb,3,true));
  g.setIndex(faces);
  g.computeBoundingSphere();
  // Only the slot needs the live tile parts. A mesh still on screen while
  // its replacement bakes needs just the draw ranges of the old cells.
  return {mesh:new T.Mesh(g,paint),cells:cells.map(({k,start,end})=>({k,start,end}))};
}

export function skyline(scene,ground,cell,blocks,seedFor){
  const slots=new Map(),byCell=new Map(),covered=new Set(),dirty=new Set();
  let queue=[],stamp='',version=-1,sources=[];
  function dispose(batch){
    if(!batch)return;
    for(const c of batch.cells)byCell.delete(c.k);
    batch.mesh.removeFromParent();batch.mesh.geometry.dispose();
  }
  function reset(){
    for(const s of slots.values())dispose(s.live);
    slots.clear();byCell.clear();covered.clear();dirty.clear();queue=[];sources=[];stamp='';version=-1;
  }
  function changed(c){
    return c.parts.some((p,i)=>p.deckVersion!==c.decks[i]);
  }
  function collect(i,j){
    const cells=[];
    for(let x=2*i;x<2*i+2;x++)for(let z=2*j;z<2*j+2;z++){
      const k=x+','+z,parts=[];
      for(const map of sources){
        const p=map.get(k);
        if(p)parts.push(p);
      }
      if(parts.length)cells.push({k,parts,decks:parts.map(p=>p.deckVersion)});
    }
    return cells;
  }
  function matches(old,cells){
    return old.length===cells.length&&cells.every(({k,parts},n)=>{
      const c=old[n];
      return k===c.k&&parts.length===c.parts.length&&parts.every((p,m)=>p===c.parts[m]);
    });
  }
  function plan(a,b,rev,tiles,maskVersion){
    const next=[a,b,rev,maskVersion].join(',');
    if(stamp===next)return;
    stamp=next;
    // Photo completions also bump maskVersion. Keep tile membership and
    // partial bakes when their actual source cells have not changed.
    const maps=[];
    for(const t of tiles.values()){
      const cells=(t.data||t.preview)?.cells;
      if(cells)maps.push(cells);
    }
    const remap=maps.length!==sources.length||maps.some((m,i)=>m!==sources[i]);
    sources=maps;
    const r=horizon/cell+1;
    queue=[];
    for(let i=Math.floor((a-r)/2);i<=(a+r)/2;i++)
    for(let j=Math.floor((b-r)/2);j<=(b+r)/2;j++){
      const distance=(2*i+.5-a)**2+(2*j+.5-b)**2;
      if(distance>r*r)continue;
      const key=i+','+j;
      let s=slots.get(key);
      if(!s){s={cells:[]};slots.set(key,s)}
      s.stamp=stamp;
      const regrade=s.rev!==rev||s.cells.some(changed);
      if(remap||regrade){
        const cells=collect(i,j);
        if(regrade||!matches(s.cells,cells)){
          s.cells=cells;s.rev=rev;
          s.job=cells.length?bake(cells,ground,seedFor):null;
          if(!s.job){dispose(s.live);s.live=null}
        }
      }
      if(s.job){s.distance=distance;queue.push(s)}
    }
    for(const [k,s] of slots)if(s.stamp!==stamp){dispose(s.live);slots.delete(k)}
    queue.sort((p,q)=>q.distance-p.distance);
  }
  function reveal(batch){
    const {mesh,cells}=batch;
    let mask=0;
    for(let i=0;i<cells.length;i++)if(!blocks.has(cells[i].k))mask|=1<<i;
    if(batch.mask===mask)return;
    batch.mask=mask;
    const g=mesh.geometry;
    if(!mask){mesh.visible=false;return}
    mesh.visible=true;
    // Most batches never overlap the full-detail neighbourhood. Only
    // duplicate indices for a genuinely disjoint selection of cells.
    const left=31-Math.clz32(mask&-mask),right=31-Math.clz32(mask);
    if(mask===((2<<right)-(1<<left))){
      // When the full-detail boundary passes, keep only one index buffer.
      if(batch.indices){
        g.index.array.set(batch.indices);g.index.needsUpdate=true;batch.indices=null;
      }
      g.setDrawRange(cells[left].start,cells[right].end-cells[left].start);return;
    }
    batch.indices??=g.index.array.slice();
    let n=0;
    for(let i=0;i<cells.length;i++)if(mask&(1<<i)){
      const {start,end}=cells[i];
      g.index.array.set(batch.indices.subarray(start,end),n);n+=end-start;
    }
    g.setDrawRange(0,n);g.index.needsUpdate=true;
  }
  function update(generation){
    if(version!==generation){
      version=generation;
      // A refined street with the same key doesn't change which previews
      // are visible. Only repack neighbours of added or removed blocks.
      for(const k of covered)if(!blocks.has(k)){covered.delete(k);dirty.add(byCell.get(k))}
      for(const k of blocks.keys())if(!covered.has(k)){covered.add(k);dirty.add(byCell.get(k))}
      for(const batch of dirty)if(batch)reveal(batch);
      dirty.clear();
    }
    if(!queue.length)return;
    const until=performance.now()+(compactGraphics?.65:1.25);
    for(let completed=0;completed<3&&queue.length;){
      const s=queue[queue.length-1],step=s.job.next();
      if(step.done){
        queue.pop();completed++;s.job=null;
        dispose(s.live);s.live=step.value;
        if(s.live){
          for(const c of s.cells)byCell.set(c.k,s.live);
          reveal(s.live);scene.add(s.live.mesh);
        }
      }
      if(performance.now()>=until)break;
    }
  }
  return {plan,update,reset};
}
