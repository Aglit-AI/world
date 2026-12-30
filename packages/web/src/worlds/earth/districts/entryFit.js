import {covers} from '../../../mechanics/climb/solids.js';

// Fallback for a drawn doorway with no sill metadata. Query the static
// district only, once per fitted door. Never derive a floor from the
// avatar, a sloping stair, a roof or a single point on a piece of trim.
export function landingHeight(site,origin,climb,grade){
  const [x,z]=site(.55);
  let level;
  climb.near(origin.x+x,origin.z+z,0,q=>{
    const y=q.top-origin.y;
    if(!Number.isFinite(y)||y<=grade+.12||y>grade+2||
       q.lo>origin.y+grade+.05||q.sampleTop||q.tilt||q.sweepRadius!=null||
       !['smooth','wall','thing','step'].includes(q.kind))return;
    // The same support must span both feet and the full approach.
    for(const u of [.14,.96])for(const v of [-.72,.72]){
      const [a,b]=site(u,v);
      if(!covers(q,origin.x+a,origin.z+b))return;
    }
    if(level==null||y>level)level=y;
  });
  return level;
}

// Local axes follow the drawn entrance. Test every ring, including courtyards.
export function entryInside(b,site){
  const inside=(u,v)=>{
    const [a,c]=site(u,v);
    let yes=false;
    for(const ring of b.rim)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [px,pz]=ring[i],[qx,qz]=ring[j];
      if((pz>c)!==(qz>c)&&a<(qx-px)*(c-pz)/(qz-pz)+px)yes=!yes;
    }
    return yes;
  };
  return inside;
}

// Look for one connected side room behind an off-centre entrance. Project
// every outer and courtyard edge into door coordinates. Within each depth
// band the closest boundary on each side limits the entire extension.
export function sideRoom(b,site,half,depth){
  if(depth<5||half>=6.75)return;
  const [x,z]=site(0),[a,c]=site(1);
  const nx=a-x,nz=c-z;
  const rings=b.rim.map(r=>r.map(([px,pz])=>[
    (x-px)*nx+(z-pz)*nz,(pz-z)*nx-(px-x)*nz
  ]));
  let best;
  for(const [near,far] of [[.5,depth-.35],[.5,depth*.6],[depth*.4,depth-.35]]){
    if(far-near<3.8)continue;
    let left=half+6,right=left,blocked=false;
    for(const ring of rings)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [d,v]=ring[j],[e,w]=ring[i];
      if(Math.min(d,e)>far+.23||Math.max(d,e)<near-.23)continue;
      const slope=e===d?0:(w-v)/(e-d);
      const at=k=>v+(Math.min(far+.23,Math.max(near-.23,k))-d)*slope;
      const p=e===d?v:at(d),q=e===d?w:at(e);
      if(Math.min(p,q)>0)right=Math.min(right,p,q);
      else if(Math.max(p,q)<0)left=Math.min(left,-p,-q);
      else blocked=true;
    }
    if(blocked)continue;
    const side=right>=left?1:-1,span=Math.floor((Math.max(left,right)-half-.25)*4)/4;
    const score=span*(far-near);
    if(span>=2.75&&(!best||score>best.score))best={near,far,span,side,score};
  }
  return best;
}

// Preserve the full threshold, including jambs, even for compact lobbies.
export function fitEntry(inside,ordinary,limit=7,reveal=0){
  const minHalf=ordinary?1.5:2.5,minDepth=ordinary?2.75:5;
  let depth=0,half=Math.floor(limit*4)/4,best=0;
  for(let d=.25+reveal;d<=14;d+=.5){
    if(!inside(-d,0))break;
    for(let v=.25;v<=half;v+=.25){
      if(!inside(-d,v)||!inside(-d,-v)){half=v-.25;break}
    }
    if(half<minHalf)break;
    if(d>=minDepth&&half*d>depth*best){depth=d;best=half}
  }
  if(depth)return {depth,best};
}
