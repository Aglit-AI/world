// One index per survey or streamed tile. Index the entire outer ring, since
// a long building can span several blocks beyond the one that owns it.
export function treeClearance(houses,inside){
  const bins=new Map(),bin=x=>Math.floor(x/32),key=(i,j)=>i*65536+j;
  for(const h of houses){
    if(!h.rim?.[0]?.length)continue;
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity;
    for(const [x,z] of h.rim[0]){
      left=Math.min(left,x);right=Math.max(right,x);
      top=Math.min(top,z);bottom=Math.max(bottom,z);
    }
    const plot={left,right,top,bottom,rings:h.rim,seen:0};
    for(let i=bin(left);i<=bin(right);i++)for(let j=bin(top);j<=bin(bottom);j++){
      const id=key(i,j);
      let list=bins.get(id);
      if(!list)bins.set(id,list=[]);
      list.push(plot);
    }
  }
  let query=0;
  return function fits(x,z,radius=0){
    const r2=radius*radius;
    query++;
    for(let i=bin(x-radius);i<=bin(x+radius);i++)for(let j=bin(z-radius);j<=bin(z+radius);j++){
      const list=bins.get(key(i,j));
      if(!list)continue;
      for(const p of list){
        if(p.seen===query)continue;
        p.seen=query;
        if(x<p.left-radius||x>p.right+radius||z<p.top-radius||z>p.bottom+radius)continue;
        // A courtyard can hold a tree only if it also clears the inner walls.
        let occupied=inside(x,z,p.rings[0]);
        for(let k=1;occupied&&k<p.rings.length;k++)if(inside(x,z,p.rings[k]))occupied=false;
        if(occupied)return false;
        for(const ring of p.rings)for(let k=0,l=ring.length-1;k<ring.length;l=k++){
          const [a,b]=ring[l],[u,v]=ring[k];
          if(x<Math.min(a,u)-radius||x>Math.max(a,u)+radius||
             z<Math.min(b,v)-radius||z>Math.max(b,v)+radius)continue;
          const dx=u-a,dz=v-b;
          const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
          if((x-a-dx*t)**2+(z-b-dz*t)**2<=r2)return false;
        }
      }
    }
    return true;
  };
}
