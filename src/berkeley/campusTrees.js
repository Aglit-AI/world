import {crownRadius} from './crown.js';

// A survey point is a canopy observation. Try a narrower silhouette at the
// same point before reducing its height. Leave room for eaves and leaf sway.
const heights={tree_twisted_a:16.52,tree_twisted_b:15.46,tree_round_a:7.02,tree_round_b:9.18,tree_round_c:6.76};
const margin=.94;
function fitTree(x,z,h,n,fits){
  let key=h>13?(n<.5?'tree_twisted_a':'tree_twisted_b'):n<.33?'tree_round_c':n<.68?'tree_round_a':'tree_round_b';
  const u=.82+.26*n,v=1.07-.23*n;
  for(;;){
    const scale=Math.min(1.85,h/heights[key]);
    const reach=crownRadius[key]*Math.max(u,v);
    for(const k of [1,.81,.66]){
      const width=scale*k,r=reach*width;
      if(fits(x,z,r+margin))return {key,w:width*u,h:scale*Math.sqrt(k),d:width*v,r};
    }
    if(key==='tree_twisted_a')key='tree_twisted_b';
    else if(key==='tree_twisted_b')key='tree_round_b';
    else break;
  }
  // A small ornamental tree can still fit in a narrow courtyard.
  for(const scale of [1,.72,.52,.36]){
    const r=scale*crownRadius.tree_round_c;
    if(fits(x,z,r+margin))return {key:'tree_round_c',w:scale,h:scale*1.15,d:scale,r};
  }
}

// Run once when assembling campus. Only accepted plantings contribute to
// baked shadows, collision and the squirrel routes.
export function campusTrees(data,kit,rand,ground,inside){
  const fits=data.treeFits,trees=[],shade=[];
  // Retain the surveyed tree count, heights and exclusion radii. Infer the
  // dark evergreen canopy only beside the mapped branches of Strawberry Creek.
  const creek=data.paths.filter(([width])=>!width).flatMap(([,path])=>path);
  for(const [x,z,h] of data.trees){
    const n=rand();
    if(data.entries?.some(({a,c,nx,nz})=>{
      const dx=x-a,dz=z-c,d=dx*nx+dz*nz;
      return d>0&&d<24&&Math.abs(dx*nz-dz*nx)<Math.min(4,1.5+h*.12);
    }))continue;
    const tree=!data.onSteps?.(x,z)&&fitTree(x,z,h,n,fits);
    const tone=rand()<.04?'#ffa0c0':['#68bb53','#abce4d','#47ae79','#97c53e'][Math.floor(rand()*4)];
    const yaw=rand()*6.28;
    if(tree){
      const oak=h>=7&&h<=21&&n<.52&&creek.some(([u,v])=>(x-u)**2+(z-v)**2<27*27);
      kit.put(tree.key,x,ground(x,z)-.18,z,yaw,tree.w,tree.h,tree.d,
        oak?(n<.25?'#588e54':'#719748'):tone,oak?'Coast live oak':undefined);
      trees.push([x,z,tree.h*heights[tree.key]]);
      shade.push({x,z,r:Math.min(6,h*.38,tree.r),s:.65});
    }
    for(let j=0;j<3;j++){
      const a=rand()*6.28,r=rand()*3+1,u=x+Math.cos(a)*r,v=z+Math.sin(a)*r;
      if(inside(u,v)>-1.25||data.onSteps?.(u,v))continue;
      const size=.55+rand()*.68;
      if(!tree||!fits(u,v,crownRadius.bush*size+.6))continue;
      kit.put(j===0?'bush_flowers':'bush',u,ground(u,v)-.13,v,a,size,size,size,'#85c34d');
    }
  }
  data.trees=trees;
  return shade;
}
