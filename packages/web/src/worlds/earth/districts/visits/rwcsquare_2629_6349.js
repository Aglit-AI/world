// map-ref: redwood-city
// Broadway pedestrian court. © OpenStreetMap contributors, ways 560223780,
// 160654387, 160654390 and 240212008. The two retail footprints and museum
// remain independently owned. Paving and basin proportions from the site plan
// https://zackurban.com/wp-content/uploads/2022/06/CNU-Charter-Awards-2007-Courthouse-Square.pdf#page=2
// https://www.redwoodcity.org/Home/Components/News/News/306/874
// Estimated stone courses, water heights and joints. Local +z faces Broadway.
import {pave} from '../pavement.js';
import {box as solid} from '../../../../mechanics/climb/solids.js';
import {handmade} from '../handmade.js';

const yaw=.061,c=Math.cos(yaw),s=Math.sin(yaw);
const id='rwcsquare';
export function apply(data,frame,key,i,j){
  if(i!==2629||j!==6349)return;
  const [X,Z]=frame.position(37.4867,-122.229657);
  const cellKey=Math.floor(X/128)+','+Math.floor(Z/128);
  if(!data.cells.has(cellKey))data.cells.set(cellKey,{houses:[],roads:[],sites:[],trees:[],rails:[]});
  const cell=data.cells.get(cellKey);
  if(cell.sites.some(site=>site.id===id))return;
  const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v];
  // OSM 560223780 curves around the east retail pavilion 160654390.
  // Leave the facade clear, including both end returns. Stop short of
  // trees 7841938364/5 and the concrete sidewalk 1079138188.
  const eastWalk=[
    [20.6,-13.4,29.25,-10.2],
    [26.95,-10.2,29.25,10.6],
    [20.6,10.6,29.25,13.5]
  ];
  function court(x,z){
    const u=c*(x-X)-s*(z-Z),v=s*(x-X)+c*(z-Z);
    return (Math.abs(u)<20.6&&v> -15.1&&v<13.5)||
      (u>=20.6&&u<=29.25&&eastWalk.some(([l,t,r,b])=>u>=l&&u<=r&&v>=t&&v<=b));
  }
  for(const part of data.cells.values()){
    if(part.trees)part.trees=part.trees.filter(([x,z,kind])=>kind==='mapped'||!court(x,z));
  }
  if(data.mask){
    const previous=data.mask.paving;
    data.mask.paving=(x,z,...args)=>court(x,z)||!!previous?.(x,z,...args);
  }
  cell.sites.push({...handmade,id,kind:'monument',x:X,z:Z,draw});
  function draw(site,ground,{box,tri},store,offset){
    function inlay(points,tone,lift=.055){
      pave(points.map(([u,v])=>{
        const [x,z]=at(u,v);
        return [x,ground(x,z)+lift,z];
      }),lift,tone,ground,tri);
    }
    function slab(l,t,r,b,tone,lift){
      inlay([[l,t],[l,b],[r,b],[r,t]],tone,lift);
    }
    const buff='#dec9ae',rose='#b98268',cream='#f3dfbf',bronze='#76554a';
    slab(-20.6,-15.1,20.6,13.5,buff,.042);
    // Graded stone returns carry the central walk to the outer arcade.
    // The darker joints and inset border are inferred, flush paving only.
    for(const [l,t,r,b] of eastWalk){
      slab(l,t,r,b,buff,.042);
      const along=b-t>r-l;
      for(let q=(along?t:l)+1.15;q<(along?b:r)-.05;q+=1.15){
        if(along)slab(l,q-.018,r,q+.018,'#b4997e',.049);
        else slab(q-.018,t,q+.018,b,'#b4997e',.049);
      }
    }
    slab(20.6,-13.05,28.72,-12.87,rose,.055);
    slab(28.72,-13.05,28.9,13.15,rose,.055);
    slab(20.6,12.97,28.72,13.15,rose,.055);
    // Banded central carpet, with unobstructed cross walks at both ends.
    slab(-10.2,-11.2,10.2,9.2,rose,.05);
    slab(-9.85,-10.85,9.85,8.85,cream,.056);
    for(let i=-5;i<5;i++)for(let j=-5;j<5;j++){
      const u=i*1.92,v=j*1.92-1;
      slab(u+.025,v+.025,u+1.895,v+1.895,(i+j)%2?'#d1ae90':'#daba97',.062);
      inlay([[u-.13,v],[u,v+.13],[u+.13,v],[u,v-.13]],bronze,.069);
    }
    for(const sign of [-1,1]){
      for(const d of [10.65,18.5,19.1]){
        const u=sign*d;
        slab(u-.09,-15,u+.09,13.45,rose);
      }
      // Two long reflecting basins. The coping and each stepped weir use
      // the same transform and vertical datum as their ground contacts.
      const u=sign*14.3;
      for(const mid of [-5.05,4.05]){
        const [x,z]=at(u,mid);
        const y=ground(x,z);
        function stone(dx,dz,w,d,lo,h,tone,contact=false){
          const [a,b]=at(u+dx,mid+dz);
          box(a,y+lo+h/2,b,w,h,d,yaw,tone);
          if(contact&&store&&offset)store.add(solid(offset.x+a,offset.z+b,w/2,d/2,yaw,
            offset.y+y+lo,offset.y+y+lo+h,'smooth',{noGrip:true}));
        }
        stone(0,0,3.22,8.1,-.42,.64,'#846556',true);
        stone(0,0,2.84,7.7,.22,.08,'#54999c',true);
        for(const side of [-1,1]){
          stone(1.55*side,0,.32,8.2,.22,.23,cream,true);
          stone(0,3.94*side,2.78,.32,.22,.23,cream,true);
          for(let n=-3;n<=3;n++)stone(1.55*side,n*1.12,.32,.025,.45,.006,rose);
        }
        for(let n=0;n<3;n++){
          const v=-3.25+n*.62,h=.87-n*.19;
          stone(0,v,2.75,.62,.3,h-.3,rose,true);
          stone(0,v,2.5,.64,h,.035,'#83c5bf');
          stone(0,v+.32,2.5,.035,h-.18,.21,'#c6e8df');
          stone(0,v+.36,2.54,.09,h-.19,.04,'#ecfaf0');
        }
        for(let n=0;n<12;n++){
          const dz=-1.25+n*.42;
          stone(.64*Math.sin(n*2+sign),dz,.42+.18*(n%3),.035,.30,.009,'#a3d5ca');
        }
      }
    }
  }
}
