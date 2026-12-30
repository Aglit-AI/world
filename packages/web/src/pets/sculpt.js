import * as T from 'three';
import {part, toonMat, outlineMat} from '../rendering/toon.js';

const forms=[new T.SphereGeometry(1,28,18),new T.SphereGeometry(1,48,32),new T.SphereGeometry(1,80,52)];
export const paint=toonMat('#fff',{vertexColors:true,rim:.13});
export const ink='#321e35', cream='#fff3cf';
export const oval=(color,x,y,z,sx,sy=sx,sz=sx,rz=0,ry=0,rx=0)=>{
  const size=Math.max(sx,sy,sz);
  return part(forms[size>.4?2:size>.13?1:0],color,{x,y,z,sx,sy,sz,rz,ry,rx});
};

// Rings go from bottom to top. Interpolate both radii and the centre separately
// to preserve the profile through tight turns like a fetlock or a curled horn.
export function loft(rows,color,segments=40,steps=5){
  const vertices=[],indices=[],colors=[],rgb=new T.Color();
  const sample=(i,k)=>rows[Math.max(0,Math.min(rows.length-1,i))][k];
  const total=(rows.length-1)*steps;
  for(let j=0;j<=total;j++){
    const i=Math.min(rows.length-2,Math.floor(j/steps)),t=j/steps-i;
    const [x,y,z,w,d]=rows[i].map((b,k)=>{
      const a=sample(i-1,k),c=sample(i+1,k),e=sample(i+2,k);
      return b+.5*t*((c-a)+t*((2*a-5*b+4*c-e)+t*(3*(b-c)+e-a)));
    });
    for(let q=0;q<segments;q++){
      const a=q*Math.PI*2/segments,u=Math.cos(a),v=Math.sin(a);
      vertices.push(x+Math.max(.0001,w)*u,y,z+Math.max(.0001,d)*v);
      rgb.set(typeof color==='function'?color(j/total,u,v,y):color);
      colors.push(rgb.r,rgb.g,rgb.b);
      if(j===total)continue;
      const cur=j*segments+q,next=j*segments+(q+1)%segments;
      indices.push(cur,cur+segments,next,next,cur+segments,next+segments);
    }
  }
  const geo=new T.BufferGeometry();
  geo.userData.rings=segments;
  geo.setIndex(indices);
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.computeVertexNormals();
  return geo;
}

// Distant companions can skip rings on the sculpted sections. Keep the last
// row and both sides of the sphere seam, even when the step is uneven.
function gridOf(g){
  if(g.userData.rings)return [g.userData.rings,true];
  if(g.isBufferGeometry&&g.type==='SphereGeometry')return [g.parameters.widthSegments+1,false];
  if(g.type==='TorusGeometry')return [g.parameters.tubularSegments+1,false];
}

function distantIndices(parts){
  const low=[];
  let base=0;
  for(const p of parts){
    const n=p.attributes.position.count,grid=gridOf(p);
    if(!grid){
      for(const i of p.index.array)low.push(base+i);
    }else{
      const [cols,closed]=grid,rows=n/cols;
      const last=closed?cols:cols-1;
      const step=cols>36?4:2;
      for(let j=0;j<rows-1;j+=step){
        const row=base+j*cols,down=base+Math.min(j+step,rows-1)*cols;
        for(let i=0;i<last;i+=step){
          const right=Math.min(i+step,last)%cols;
          if(closed||p.type==='SphereGeometry'){
            low.push(row+i,down+i,row+right,row+right,down+i,down+right);
          }else{
            low.push(row+i,row+right,down+i,row+right,down+right,down+i);
          }
        }
      }
    }
    base+=n;
  }
  return low;
}

export function detail(root,level){
  if(root.userData.level===level)return;
  root.userData.level=level;
  root.traverse(o=>{
    if(o.userData.isOutline){o.visible=level===0;return}
    const range=o.geometry?.userData.ranges;
    if(range)o.geometry.setDrawRange(...range[level===0?0:1]);
  });
}

// Retain the indices on the denser models. Wearables stay in their own shared cache.
export function batch(parent,parts,line=.009,material=paint){
  const g=new T.BufferGeometry();
  let count=0,tri=0;
  for(const p of parts){count+=p.attributes.position.count;tri+=p.index.count}
  const low=parts.some(gridOf)?distantIndices(parts):[];
  const Index=count>65535?Uint32Array:Uint16Array;
  const index=new Index(tri+low.length);
  if(low.length){
    index.set(low,tri);
    g.userData.ranges=[[0,tri],[tri,low.length]];
    g.setDrawRange(0,tri);
  }
  for(const a of ['position','color','normal']){
    const data=new Float32Array(count*3);
    let cursor=0;
    for(const p of parts){data.set(p.attributes[a].array,cursor);cursor+=p.attributes[a].array.length}
    g.setAttribute(a,new T.BufferAttribute(data,3));
  }
  let cursor=0,offset=0;
  for(const p of parts){
    for(const i of p.index.array)index[cursor++]=offset+i;
    offset+=p.attributes.position.count;
  }
  g.setIndex(new T.BufferAttribute(index,1));
  const mesh=new T.Mesh(g,material);
  mesh.castShadow=true;
  if(line){
    const edge=new T.Mesh(g,outlineMat(line,'#442b40'));
    edge.userData.isOutline=edge.userData.sharedGeometry=true;
    edge.raycast=()=>{};
    mesh.add(edge);
  }
  parent.add(mesh);
  return mesh;
}
