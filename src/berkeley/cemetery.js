// These are decorative, anonymous markers. Only the cemetery boundary
// is mapped. No names, dates or individual grave locations are inferred.
export function cemeteryPlots(paths,x0,z0,span,cell,pixels,side,at){
  let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,axis=0,longest=0;
  for(const ring of paths)for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[a,b]=ring[(i+1)%ring.length];
    left=Math.min(left,x);right=Math.max(right,x);
    top=Math.min(top,z);bottom=Math.max(bottom,z);
    const l=(x-a)**2+(z-b)**2;
    if(l>longest){
      longest=l;
      // Choose the same row direction when a ring's winding is reversed.
      axis=Math.atan2(b-z,a-x);
      if(axis>=Math.PI/2)axis-=Math.PI;
      if(axis< -Math.PI/2)axis+=Math.PI;
    }
  }
  left=Math.max(x0,left);right=Math.min(x0+span,right);
  top=Math.max(z0,top);bottom=Math.min(z0+span,bottom);
  const c=Math.cos(axis),s=Math.sin(axis);
  for(let i=Math.floor(left/cell);i*cell<right;i++)for(let j=Math.floor(top/cell);j*cell<bottom;j++){
    const x=Math.max(i*cell,left),z=Math.max(j*cell,top);
    const a=Math.min((i+1)*cell,right),b=Math.min((j+1)*cell,bottom);
    if(a<=x||b<=z)continue;
    // Retain just this block's crop of the existing two-metre vegetation
    // mask. Buildings, water, paths, platforms and roads were erased there.
    const u=Math.floor((x-x0)/2),v=Math.floor((z-z0)/2);
    const w=Math.ceil((a-x0)/2)-u,h=Math.ceil((b-z0)/2)-v;
    const open=new Uint8Array(w*h);
    let count=0;
    for(let m=0;m<h;m++)for(let n=0;n<w;n++){
      if(pixels[4*((v+m)*side+u+n)]>=64){open[m*w+n]=1;count++}
    }
    // Keep the boundary even where the vegetation mask is empty. Aerial
    // greenery and street trees can be added independently of this mask.
    at(i*cell,j*cell).sites.push({kind:'cemetery',x,z,a,b,c,s,axis,paths,open:count?open:null,w,
      ox:x0+2*u,oz:z0+2*v});
  }
}

function contains(paths,inside,x,z){
  let on=false;
  for(const ring of paths)if(inside(x,z,ring))on=!on;
  return on;
}

export function cemeteryAt(sites,inside,x,z){
  for(const p of sites){
    if(p.kind!=='cemetery'||x<p.x||z<p.z||x>=p.a||z>=p.b)continue;
    if(contains(p.paths,inside,x,z))return true;
  }
  return false;
}

function rows(site,inside,groups){
  const {x,z,a,b,c,s,axis,paths,open,w,ox,oz}=site;
  // Use a rotated metre grid shared by every intersected block. The
  // half-open clip lets only one block emit each stone, even across tiles.
  const m=(x+a)/2,n=(z+b)/2,midU=m*c+n*s,midV=n*c-m*s;
  const du=(Math.abs(c)*(a-x)+Math.abs(s)*(b-z))*.5;
  const dv=(Math.abs(s)*(a-x)+Math.abs(c)*(b-z))*.5;
  for(let j=Math.ceil((midV-dv)/9);j*9<midV+dv;j++){
    for(let i=Math.ceil((midU-du-5)/18);i*18<midU+du+5;i++){
      const seed=(Math.imul(i,73856093)^Math.imul(j,19349663))>>>0;
      const group=[];
      for(let k=-1;k<=1;k++){
        const u=i*18+((seed%5)-2)+k*2.35,v=j*9;
        const px=c*u-s*v,pz=s*u+c*v;
        if(px<x||px>=a||pz<z||pz>=b)continue;
        if(!open[Math.floor((pz-oz)/2)*w+Math.floor((px-ox)/2)])continue;
        // Even-odd rings retain courtyards, holes and nested islands.
        let valid=true;
        for(const [u,v] of [[0,0],[-.52,-.36],[-.52,.36],[.52,-.36],[.52,.36]]){
          if(!contains(paths,inside,px+c*u-s*v,pz+s*u+c*v)){valid=false;break}
        }
        if(valid)group.push([px,pz,axis,(seed+Math.imul(k,2654435761))>>>0]);
      }
      if(group.length)groups.push({seed,group});
    }
  }
}

// Reuse the district's instanced box and trim batches. No per-stone mesh,
// material, label, interaction, collision query or frame callback.
export function cemeteryMarkers(sites,trees,houses,roads,inside,ground,box){
  const groups=[],placed=[];
  for(const site of sites)if(site.kind==='cemetery'&&site.open)rows(site,inside,groups);
  groups.sort((a,b)=>a.seed-b.seed);
  const limit=matchMedia('(pointer:coarse)').matches?48:84;
  for(const {group} of groups)for(const [x,z,yaw,seed] of group){
    if(placed.length>=limit)return;
    if(trees.some(([a,b])=>(x-a)**2+(z-b)**2<4))continue;
    if(placed.some(([a,b])=>(x-a)**2+(z-b)**2<2.25))continue;
    if(houses.some(h=>inside(x,z,h.rim[0]))||!roads.clearSite(x,z,.8))continue;
    placed.push([x,z]);
    const y=ground(x,z);
    const granite=['#b6b6b0','#a29c96','#c9c8bd','#86878b','#d5cfc0'][seed%5];
    const dark=seed%2?'#67676e':'#817c77';
    const piece=(lift,width,height,depth,color)=>box(x,y+lift,z,width,height,depth,yaw,color);
    if(seed%6===0){
      piece(.025,.97,.35,.68,dark);
      piece(.22,.86,.085,.57,granite);
      continue;
    }
    const h=.58+(seed%8)*.047,w=.54+(seed%3)*.064;
    piece(.015,w+.25,.38,.46,dark);
    piece(.18+.5*h,w,h,.21,granite);
    if(seed%7===0){
      piece(h+.21,w+.07,.095,.28,dark);
      piece(h+.32,w*.69,.14,.2,granite);
    }else piece(h+.216,w*.74,.075,.205,granite);
  }
}
