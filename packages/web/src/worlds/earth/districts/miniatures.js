// Assemble solid-coloured scenery in object space. One indexed mesh per
// rigid part, including all the little trim pieces on the instruments.
import * as T from 'three';

const cube=new T.BoxGeometry(),bud=new T.IcosahedronGeometry(1,0);
const pipe=new T.CylinderGeometry(1,1,1,8),taper=new T.CylinderGeometry(.65,1,1,8);
const rounded=new T.IcosahedronGeometry(1,1);
const trunk=new T.CylinderGeometry(.65,1,1,18);
const ring=new T.TorusGeometry(1,.15,6,20);
const up=new T.Vector3(0,1,0);
// Local props and building parts only. A packed RGB value passed as a
// dimension can otherwise stretch a single face across the whole map.
const maxPartSpan=10000;
let warnedPart=false;
// Large groves used to grow three JS arrays, then copy all of them into
// upload buffers. Keep scratch space in fixed pages with float32 precision.
function pages(Type){
  const chunks=[];
  let size=0,chunk,offset=0;
  function put(value){
    if(!chunk||offset===chunk.length){
      chunk=new Type(size?12288:384);
      chunks.push(chunk);offset=0;
    }
    chunk[offset++]=value;size++;
  }
  function triple(x,y,z){put(x);put(y);put(z)}
  function finish(Output=Type){
    const result=new Output(size);
    let at=0;
    for(const part of chunks){
      const used=part===chunk?offset:part.length;
      result.set(used===part.length?part:part.subarray(0,used),at);
      at+=used;
    }
    return result;
  }
  return {get length(){return size},put,triple,finish};
}
export function miniature(detailed=false){
  const vertices=pages(Float32Array),colors=pages(Float32Array),indices=pages(Uint32Array),tint=new T.Color(),p=new T.Vector3(),q=new T.Quaternion();
  const axis=new T.Vector3(),rotation=new T.Euler();
  function add(g,color,x,y,z,w,h,d){
    if(!Number.isFinite(x+y+z+w+h+d+q.w)||Math.max(Math.abs(w),Math.abs(h),Math.abs(d))>maxPartSpan){
      if(!warnedPart){
        warnedPart=true;
        console.warn('Skipped invalid miniature part. Check dimensions and color order.',{x,y,z,w,h,d},new Error());
      }
      return;
    }
    tint.set(color);
    const start=vertices.length/3,pos=g.attributes.position;
    for(let i=0;i<pos.count;i++){
      p.set(pos.getX(i)*w,pos.getY(i)*h,pos.getZ(i)*d).applyQuaternion(q);
      vertices.triple(p.x+x,p.y+y,p.z+z);
      colors.triple(tint.r,tint.g,tint.b);
      if(!g.index)indices.put(start+i);
    }
    if(g.index)for(const i of g.index.array)indices.put(start+i);
  }
  function box(color,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    q.setFromEuler(rotation.set(rx,ry,rz));add(cube,color,x,y,z,w,h,d);
  }
  // Position-first callback for installLifts. Keep box itself color-first.
  function boxAt(x,y,z,w,h,d,color){
    box(color,x,y,z,w,h,d);
  }
  function bead(color,x,y,z,w,h=w,d=w,angle=0){
    q.setFromEuler(rotation.set(0,angle,0));add(detailed&&w>.18?rounded:bud,color,x,y,z,w,h,d);
  }
  function rod(color,a,b,r,narrow=false){
    const [x,y,z]=a,[u,v,w]=b;
    axis.set(u-x,v-y,w-z);
    const l=axis.length();
    q.setFromUnitVectors(up,axis.normalize());
    add(narrow?(detailed&&r>.1?trunk:taper):pipe,color,(x+u)*.5,(y+v)*.5,(z+w)*.5,r,l,r);
  }
  function hoop(color,x,y,z,r,rx=0,ry=0){
    q.setFromEuler(rotation.set(rx,ry,0));add(ring,color,x,y,z,r,r,r);
  }
  // A regular parametric patch in the same indexed vertex buffer as the
  // rigid parts. Close a periodic seam with shared normals, not extra faces.
  function surface(columns,rows,point,wrap=true){
    const start=vertices.length/3,stride=wrap?columns:columns+1;
    for(let j=0;j<=rows;j++)for(let i=0;i<stride;i++){
      const [x,y,z,color]=point(i/columns,j/rows);
      vertices.triple(x,y,z);
      tint.set(color);colors.triple(tint.r,tint.g,tint.b);
      if(j===0||i===columns)continue;
      const a=start+(j-1)*stride+i,b=start+(j-1)*stride+(i+1)%stride;
      indices.triple(a,a+stride,b);indices.triple(b,a+stride,b+stride);
    }
  }
  function mesh(parent){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(vertices.finish(),3));
    g.setAttribute('color',new T.BufferAttribute(colors.finish(),3));
    g.setIndex(new T.BufferAttribute(indices.finish(vertices.length/3>65535?Uint32Array:Uint16Array),1));g.computeVertexNormals();
    const ob=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
    ob.receiveShadow=true;
    parent.add(ob);
    return ob;
  }
  return {box,boxAt,bead,rod,hoop,surface,mesh};
}
