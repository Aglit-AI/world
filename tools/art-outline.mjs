// Offline only. Project the same regional meshes the player sees, including
// disconnected objects, plinths, reliefs and interior holes. Metres, east/south.
// Do not rotate by the viewing yaw or infer dimensions from the trigger radius.
import {registerHooks} from 'node:module';
registerHooks({resolve(spec,ctx,next){
  return next(spec==='three'?new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href:spec,ctx);
}});
const T=await import('three');

export function outline(draw,id,work){
  const parent=new T.Group(),points=[];
  function tri(a,b,c){points.push(a[0],a[2],b[0],b[2],c[0],c[2])}
  function quad(a,b,c,d){tri(a,b,c);tri(a,c,d)}
  function box(x,y,z,w,h,d,t=0){
    const C=Math.cos(t),S=Math.sin(t);
    const p=(u,v)=>[x+u*C+v*S,0,z-u*S+v*C];
    quad(p(-w/2,-d/2),p(w/2,-d/2),p(w/2,d/2),p(-w/2,d/2));
  }
  // A renderer may also own detached landscaping. Request only the artwork.
  draw({id,x:0,z:0,work,outlineOnly:true},()=>0,{parent,tri,quad,box},null,{x:0,y:0,z:0});
  parent.updateMatrixWorld();
  const v=new T.Vector3(),instance=new T.Matrix4(),m=new T.Matrix4();
  parent.traverseVisible(o=>{
    if(!o.isMesh||o.material.opacity<=.3)return;
    const pos=o.geometry.attributes.position,idx=o.geometry.index;
    for(let k=0;k<(o.isInstancedMesh?o.count:1);k++){
      m.copy(o.matrixWorld);
      if(o.isInstancedMesh){o.getMatrixAt(k,instance);m.multiply(instance)}
      for(let i=0;i<(idx?idx.count:pos.count);i++){
        v.fromBufferAttribute(pos,idx?idx.getX(i):i).applyMatrix4(m);
        points.push(v.x,v.z);
      }
    }
  });
  if(!points.length||points.length%6||!points.every(Number.isFinite))throw Error('No projection for '+id);
  let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
  for(let i=0;i<points.length;i+=2){
    l=Math.min(l,points[i]);r=Math.max(r,points[i]);t=Math.min(t,points[i+1]);b=Math.max(b,points[i+1]);
  }
  // A conservative scan conversion gives even vertical sheets a visible edge.
  // One cell is at most 1/384 of the longest axis (minimum 2 mm).
  const pitch=Math.max(.002,(r-l)/384,(b-t)/384);
  const w=Math.ceil((r-l)/pitch)+6,h=Math.ceil((b-t)/pitch)+6,mask=new Uint8Array(w*h);
  const x=[],z=[];
  for(let i=0;i<points.length;i+=6){
    for(let j=0;j<3;j++){
      x[j]=2+(points[i+j*2]-l)/pitch;
      z[j]=2+(points[i+j*2+1]-t)/pitch;
    }
    const end=Math.floor(Math.max(...z));
    for(let row=Math.floor(Math.min(...z));row<=end;row++){
      let left=w,right=0;
      for(let j=0;j<3;j++){
        let a=j,c=(j+1)%3;
        if(z[a]>z[c])[a,c]=[c,a];
        if(z[c]<row||z[a]>row+1)continue;
        const slope=z[a]===z[c]?0:(x[c]-x[a])/(z[c]-z[a]);
        const u=z[a]>=row?x[a]:x[a]+slope*(row-z[a]);
        const v=z[c]<=row+1?x[c]:x[c]+slope*(row+1-z[c]);
        left=Math.min(left,u,v);right=Math.max(right,u,v);
      }
      mask.fill(1,row*w+Math.floor(left),row*w+Math.floor(right)+1);
    }
  }
  // Trace directed edges, keeping solid on the right at diagonal contacts.
  const edges=new Map(),step=[1,w,-1,-w];
  function edge(k,d){edges.set(k,(edges.get(k)||0)|(1<<d))}
  for(let k=w;k<mask.length-w;k++)if(mask[k]){
    if(!mask[k-w])edge(k,0);
    if(!mask[k+1])edge(k+1,1);
    if(!mask[k+w])edge(k+w+1,2);
    if(!mask[k-1])edge(k+w,3);
  }
  const rings=[];
  while(edges.size){
    const first=edges.keys().next().value,ring=[];
    let k=first,d=0;
    do{
      const flags=edges.get(k);
      d=[(d+1)%4,d,(d+3)%4,(d+2)%4].find(v=>flags&(1<<v));
      if(d===undefined)throw Error('Open outline '+id);
      if(flags===(1<<d))edges.delete(k);else edges.set(k,flags^(1<<d));
      ring.push([k%w,Math.floor(k/w)]);
      k+=step[d];
    }while(k!==first);
    ring.push(ring[0]);
    const out=[];
    function reduce(i,j){
      const [x,y]=ring[i],u=ring[j][0]-x,v=ring[j][1]-y;
      let best=1.25**2,p=-1;
      for(let n=i+1;n<j;n++){
        const dx=ring[n][0]-x,dy=ring[n][1]-y;
        const f=Math.max(0,Math.min(1,(u*dx+v*dy)/(u*u+v*v||1)));
        const dist=(dx-f*u)**2+(dy-f*v)**2;
        if(dist>best){best=dist;p=n}
      }
      if(p>=0){reduce(i,p);reduce(p,j)}else out.push(ring[i]);
    }
    reduce(0,ring.length-1);
    // Keep sub-cell thin artwork, including freestanding plaques.
    if(out.length<3&&ring.length<9)continue;
    const path=out.length>=3?out:ring.slice(0,-1).filter(([x,y],i)=>
      ring[i+1][0]-x!==x-ring[(i+ring.length-2)%(ring.length-1)][0]);
    rings.push(path.map(([x,y])=>[l+(x-2.5)*pitch,t+(y-2.5)*pitch]));
  }
  if(!rings.length)throw Error('Empty outline '+id);
  return rings;
}
