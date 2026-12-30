// A college boundary is evidence for the site only. Never assign an
// individual building a use, a height or a plan from this finish hint.
export function campusGrounds(){
  const byCell=new Map();
  function add(kind,paths){
    if(kind!=='college'&&kind!=='university')return;
    let west=Infinity,east=-Infinity,north=Infinity,south=-Infinity;
    for(const ring of paths)for(const [x,z] of ring){
      west=Math.min(x,west);east=Math.max(x,east);
      north=Math.min(z,north);south=Math.max(z,south);
    }
    const item={kind,paths};
    for(let i=Math.floor(west/128);i<=Math.floor(east/128);i++)
      for(let j=Math.floor(north/128);j<=Math.floor(south/128);j++){
        const key=i+','+j;
        if(!byCell.has(key))byCell.set(key,[]);
        byCell.get(key).push(item);
      }
  }
  function apply(cells){
    if(!byCell.size)return;
    for(const [key,{houses}] of cells){
      const items=byCell.get(key);
      if(!items)continue;
      for(const h of houses){
        if(h.size<200||h.height>32||h.lift||h.part||h.previewPart||h.mappedCanopy||
           h.kind&&h.kind!=='school'&&h.kind!=='library'||!h.rim?.[0]?.length)continue;
        let l=Infinity,r=-Infinity,t=Infinity,b=-Infinity;
        for(const [x,z] of h.rim[0]){
          l=Math.min(l,x);r=Math.max(r,x);t=Math.min(t,z);b=Math.max(b,z);
        }
        for(const item of items)if(encloses(item.paths,l,r,t,b)){
          h.campusGround=item.kind;
          break;
        }
      }
    }
  }
  return {add,apply};
}

// Require the entire envelope inside one site. Reject boundary contact,
// concave notches and even small holes wholly contained in the envelope.
function encloses(paths,l,r,t,b){
  let inside=false;
  for(const ring of paths){
    if(ring.length<3)continue;
    let [x,z]=ring[ring.length-1];
    for(const [u,v] of ring){
      if((z>t)!==(v>t)&&l<x+(u-x)*(t-z)/(v-z))inside=!inside;
      if(Math.max(x,u)>=l&&Math.min(x,u)<=r&&Math.max(z,v)>=t&&Math.min(z,v)<=b){
        if(x===u||z===v)return false;
        const a=(l-x)/(u-x),c=(r-x)/(u-x),d=(t-z)/(v-z),e=(b-z)/(v-z);
        if(Math.max(0,Math.min(a,c),Math.min(d,e))<=Math.min(1,Math.max(a,c),Math.max(d,e)))return false;
      }
      x=u;z=v;
    }
  }
  return inside;
}
