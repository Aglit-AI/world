// Non-indexed sculpt triangles keep separate colours. Share only the direction
// of nearby faces at each corner, never across a fold or a double-sided fin.
export function sculptNormals(g){
  g.computeVertexNormals();
  const p=g.attributes.position.array,n=g.attributes.normal.array;
  if(!p.length)return;
  g.computeBoundingBox();
  const {min:a,max:b}=g.boundingBox;
  const scale=100000/Math.max(b.x-a.x,b.y-a.y,b.z-a.z,1e-6);
  const heads=new Map(),next=new Int32Array(p.length/3),src=n.slice();
  for(let i=0;i<p.length;i+=3){
    const key=(Math.round((p[i]-a.x)*scale)*100001+
      Math.round((p[i+1]-a.y)*scale))*100001+Math.round((p[i+2]-a.z)*scale);
    next[i/3]=heads.get(key)??-1;
    heads.set(key,i);
  }
  for(const first of heads.values()){
    for(let i=first;i>=0;i=next[i/3]){
      const x=src[i],y=src[i+1],z=src[i+2];
      let X=x,Y=y,Z=z;
      for(let j=first;j>=0;j=next[j/3]){
        if(i===j)continue;
        const dot=x*src[j]+y*src[j+1]+z*src[j+2];
        if(dot<.46)continue;
        const w=Math.min(1,(dot-.46)*4);
        X+=w*src[j];Y+=w*src[j+1];Z+=w*src[j+2];
      }
      const inv=1/(Math.sqrt(X*X+Y*Y+Z*Z)||1);
      n[i]=X*inv;n[i+1]=Y*inv;n[i+2]=Z*inv;
    }
  }
}
