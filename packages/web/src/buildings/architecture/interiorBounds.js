// Split a finish at every shell crossing, including holes and reentrant
// corners. Endpoints alone cannot detect a notch halfway along a wall.
export function interiorRuns(edges,inside,x,z,u,v,emit){
  const dx=u-x,dz=v-z;
  const cuts=[0,1];
  for(const [a,b,c,d] of edges){
    const ex=c-a,ez=d-b,det=dx*ez-dz*ex;
    if(Math.abs(det)<1e-10)continue;
    const t=((a-x)*ez-(b-z)*ex)/det;
    const s=((a-x)*dz-(b-z)*dx)/det;
    if(t>0&&t<1&&s>=-1e-9&&s<=1+1e-9)cuts.push(t);
  }
  cuts.sort((a,b)=>a-b);
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],r=cuts[i],m=(l+r)/2;
    if(r-l>1e-8&&inside(x+m*dx,z+m*dz))
      emit(x+l*dx,z+l*dz,x+r*dx,z+r*dz);
  }
}

// Place a complete assembly, keeping trim and contacts in its local frame.
export function fitSpan(center,size,low,high){
  if(size<=0||size>high-low+1e-9)return null;
  return Math.max(low+size/2,Math.min(center,high-size/2));
}
