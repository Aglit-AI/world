// Split at exactly the same grid lines and diagonals as terrain.height.
// This keeps even narrow markings on the ground as a street crests a hill.
export function pave(poly,lift,tint,ground,tri,axis=0){
  for(;axis<3;axis++){
    const coord=axis===0?p=>p[0]:axis===1?p=>p[2]:p=>p[0]+p[2];
    let lo=Infinity,hi=-Infinity;
    for(const p of poly){const v=coord(p);lo=Math.min(lo,v);hi=Math.max(hi,v)}
    const cut=10*Math.ceil((lo+.0001)/10);
    if(cut>=hi-.0001)continue;
    const left=[],right=[];
    let a=poly[poly.length-1],u=coord(a)-cut;
    for(const b of poly){
      const v=coord(b)-cut;
      if(u*v<0){
        const t=u/(u-v),x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
        const p=[x,ground(x,z)+lift,z];left.push(p);right.push(p);
      }
      if(v<=0)left.push(b);
      if(v>=0)right.push(b);
      a=b;u=v;
    }
    pave(left,lift,tint,ground,tri,axis+1);
    pave(right,lift,tint,ground,tri,axis);
    return;
  }
  for(let i=2;i<poly.length;i++)tri(poly[0],poly[i-1],poly[i],tint);
}
