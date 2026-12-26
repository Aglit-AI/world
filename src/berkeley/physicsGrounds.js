import {crownRadius} from './crown.js';

// USGS 3DEP Alameda County 2021, campus survey coordinates. Local peaks
// of the median-filtered 1 m surface above nearby class-2 ground returns.
// Trunk centres, widths and broadleaf shapes are estimates. Skip the tall
// existing canopy at (84,-11) and ambiguous returns beside the bridge.
const crowns=[
  [14,-98,9.4,.86],[9,-89,8.4,1.02],[12,-79,9,1.06],
  [24,-39,7.5,.94],[25,-109,5.4,.74],
  [57,-39,7.9,.84],[60,-42,6.4,.79],
  [95,-77,7,.62],[106,-44,5.4,.72]
];
// Low, irregular returns along the Gilman frontage and the north edge.
// Treat as shrubs, without inventing a species or a continuous hedge.
const shrubs=[
  [44,-102,1.4],[42,-108,1.5],[49,-79,2.2],
  [105,-50,1.8],[104.5,-51.6,2.1],[104,-53.2,1.9],
  [103.6,-54.8,2],[103.1,-56.4,2],[102.7,-58,2.1],
  [102.3,-59.6,2.2],[102,-61.2,2.5],[101.5,-62.8,1.9],[101,-64.4,1.7]
];

// Use the same ring stations as physicsNorth and physicsSouth. Reserve the
// entire 11.8 m stair width before the campus tree and grass passes run.
// The shared flagstones follow terrain out to the mapped paths.
export function physicsAccess(data,lanes,W){
  const ring=data.buildings.find(b=>b.name==='Physics North & Physics South')?.rim[0];
  if(!ring)return;
  for(const station of [3,13,14]){
    const west=station===3,edge=west?3:13;
    const [a,b]=ring[edge],[u,v]=ring[edge+1],[x,z]=ring[station];
    const len=Math.hypot(u-a,v-b),nx=(b-v)/len,nz=(u-a)/len;
    for(let j=Math.floor(2*z)-21;j<=Math.ceil(2*z)+21;j++)
    for(let i=Math.floor(2*x)-21;i<=Math.ceil(2*x)+21;i++){
      const dx=i*.5-x,dz=j*.5-z,out=dx*nx+dz*nz;
      const half=west?6.35:Math.max(1.55,2.85-Math.max(0,out-3)*.4);
      const depth=Math.min(out+.5,(west?7.4:8.6)-out,half-Math.abs(dx*nz-dz*nx));
      const k=(j+890)*W+i+1020;
      lanes[k]=Math.max(lanes[k],depth);
    }
  }
  return true;
}

export function physicsGrounds(data,kit,ground,soil,shade){
  const trunks=data.trees.filter(([x,z])=>x>0&&x<120&&z>-120&&z<0);
  const near=(x,z,r)=>trunks.some(([a,b])=>(a-x)**2+(b-z)**2<r*r);
  const count={trees:0,shrubs:0,blocked:0,duplicate:0};
  for(const [x,z,h,width] of crowns){
    if(near(x,z,4)){count.duplicate++;continue}
    const key=h>=7?'tree_round_b':'tree_round_c',r=width*crownRadius[key];
    if(!soil(x,z,.72)||!data.treeFits(x,z,r+.38)){count.blocked++;continue}
    kit.put(key,x,ground(x,z)-.15,z,.29,width,(h+.15)/(h>=7?9.18:6.76),width,
      h>=7?'#629453':'#79a854');
    const tree=[x,z,h];
    trunks.push(tree);
    data.trees.push(tree);
    shade.push({x,z,r:Math.min(h*.38,r),s:.6});
    count.trees++;
  }
  for(const [x,z,h] of shrubs){
    if(near(x,z,1.6)){count.duplicate++;continue}
    const width=Math.min(1.02,.58+h*.19),r=crownRadius.bush*width;
    if(!soil(x,z,r+.36)||!data.treeFits(x,z,r+.38)){count.blocked++;continue}
    kit.put('bush',x,ground(x,z)-.12,z,.29,width,(h+.12)/1.35,width,'#59864d');
    count.shrubs++;
  }
  if(location.hash==='#dev')console.info('[campus] Physics grounds',JSON.stringify(count));
  return count;
}
