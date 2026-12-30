import {preserved} from '../../../worlds/earth/districts/handmade.js';

// A photograph can supply roof paint without owning the shell, the wall
// material, a roof shape, or a room. Share only the paint across distances.
export function acceptsRoofPhoto(h){
  return !preserved(h)&&!h.authored&&!h.campusArt&&!h.styleInfo?.spec&&
    !h.east&&!h.model&&!h.part&&!h.profile&&!h.edited&&!h.reviewedShell&&!h.heritage&&
    !h.roofPhoto&&!h.roofEvidence&&!h.tile&&!h.metadata?.roofMaterial&&(!h.lift||h.stepped);
}

// The image is already georeferenced and resident. Never start a request
// during skyline work. Keep the 3x3 pixel kernel away from edges and holes.
function patchColour(h,image,sample,inside){
  if(h.size<32||h.rim.length>8||!sample(h.x,h.z))return;
  const [,,s,t]=image.geo;
  const pixel=1/(image.w*Math.min(s,t)),inset2=(2.15*pixel)**2;
  let x0=Infinity,x1=-Infinity,z0=Infinity,z1=-Infinity,vertices=0;
  for(const ring of h.rim){
    vertices+=ring.length;
    if(vertices>96)return;
    for(const [x,z] of ring){
      x0=Math.min(x0,x);x1=Math.max(x1,x);z0=Math.min(z0,z);z1=Math.max(z1,z);
    }
  }
  if(x1-x0>290||z1-z0>290)return;
  const nx=Math.min(7,Math.floor((x1-x0)/pixel)),nz=Math.min(7,Math.floor((z1-z0)/pixel));
  if(nx*nz<9)return;
  const colors=[];
  for(let i=0;i<nx;i++)outer:for(let j=0;j<nz;j++){
    const x=x0+(i+.5)*(x1-x0)/nx,z=z0+(j+.5)*(z1-z0)/nz;
    for(const ring of h.rim){
      if(inside(x,z,ring)!==(ring===h.rim[0]))continue outer;
      let [a,b]=ring[ring.length-1];
      for(const [u,v] of ring){
        const dx=u-a,dz=v-b;
        const k=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz||1)));
        if((x-a-k*dx)**2+(z-b-k*dz)**2<inset2)continue outer;
        a=u;b=v;
      }
    }
    const p=sample(x,z);
    if(p&&p.l>30&&p.l<236&&!(p.g>p.r*1.12&&p.g>p.b*1.14))colors.push(p);
  }
  if(colors.length<9)return;
  colors.sort((a,b)=>a.l-b.l);
  const mid=colors.slice(Math.floor(.35*colors.length),Math.ceil(.8*colors.length));
  // The ortho sampler returns sums across nine pixels per channel.
  const rgb=['r','g','b'].map(k=>Math.round(mid.reduce((n,p)=>n+p[k],0)/(9*mid.length)));
  return {tile:'#'+rgb.map(n=>n.toString(16).padStart(2,'0')).join(''),samples:colors.length};
}

// Shared by the moving skyline, local roof pass and offline draft review.
// A new image replaces the only pixel buffer. Cached colors remain tied
// to their own footprint arrays and disappear with the map tile.
export function roofColours(frame,inside){
  let image;
  let colours=new WeakMap(),epoch=0;
  function intersects(x,z,width){
    if(!image)return false;
    const [u,v,s,t]=image.geo;
    return x+width>=image.x-u/s&&x<=image.x+(1-u)/s&&
      z+width>=image.z-v/t&&z<=image.z+(1-v)/t;
  }
  function evidence(h,count,scope){
    return {coverageTier:2,provider:image.source,sourceIds:image.sources,
      location:frame.coords(h.x,h.z),samples:count,scope,trainingEligible:false};
  }
  // Tie paint to this geometry, not to an address or a neighbouring cell.
  // Never retain a reference to the image buffer in a footprint record.
  function colour(h){
    if(!acceptsRoofPhoto(h))return;
    let entry=colours.get(h.rim);
    if(!image||entry?.epoch===epoch||!intersects(h.x,h.z,0))return entry?.value;
    const tone=patchColour(h,image,sample,inside);
    const value=tone?{tile:tone.tile,roofEvidence:evidence(h,tone.samples,'roof colour')}:entry?.value;
    colours.set(h.rim,{epoch,value});
    return value;
  }
  function sample(x,z){
    const {geo:[u,v,s,t],data,w}=image;
    const i=Math.round((u+(x-image.x)*s)*w),j=Math.round((v+(z-image.z)*t)*w);
    if(i<3||i>=w-3||j<3||j>=w-3)return;
    let r=0,g=0,b=0;
    for(let a=-1;a<=1;a++)for(let d=-1;d<=1;d++){
      const k=((j+a)*w+i+d)*4;
      if(data[k+3]<255)return;
      r+=data[k];g+=data[k+1];b+=data[k+2];
    }
    return {r,g,b,l:(r+2*g+b)/36};
  }
  return {colour,intersects,sample,evidence,get epoch(){return epoch},
    update(patch){
      image=patch;epoch++;
      if(!image)colours=new WeakMap();
    }};
}
