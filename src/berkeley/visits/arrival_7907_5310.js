// O'Connell Street Lower, central walk. OSM contributors via OpenFreeMap
// 20261227, tile 14/7907/5310. The footway runs from (475,2717)
// to (497,2811) approximately. Use the live segment for its bearing.
// DCC public art and OSM node 6279642664 via hiberniaArt. T3 estimates
// for granite courses, margins and joints. No change to the artwork.
import {handmade} from '../handmade.js';

const id='obrien-central-walk';
const flags=['#aba9a3','#b7b5ae','#b0afa9','#a5a49f','#b5b2aa'];

export function apply(data,frame,key,i,j){
  if(i!==7907||j!==5310)return;
  const [x,z]=frame.position(53.3482455,-6.2595825);
  let host,axis;
  for(const cell of data.cells.values()){
    if(cell.sites.some(site=>site.id===id))return;
    for(const seg of cell.roads){
      const [u,v,dx,dz]=seg;
      if(Math.hypot(u-x,v-z)>1.9||!dz||Math.abs(dx/dz-.277)>.025)continue;
      if(seg.road?.drivable||seg[7]?.bridge)continue;
      const length=Math.hypot(dx,dz)*Math.sign(dz);
      axis=[dx/length,dz/length];
      host=cell;
    }
  }
  if(!host)return;
  const [s,c]=axis;
  host.sites.push({...handmade,id,kind:'monument',x,z,
    draw(site,ground,{tri}){
      function point(a,d){
        const u=x+c*a+s*d,v=z-s*a+c*d;
        return [u,ground(u,v)+.052,v];
      }
      function slab(l,r,b,t,color){
        const p=point(l+.006,b+.006),q=point(l+.006,t-.006);
        const m=point(r-.006,t-.006),n=point(r-.006,b+.006);
        tri(p,q,m,color);
        tri(p,m,n,color);
      }
      // Continue the side bands past the plinth. Stop the field short
      // of its clearance on both faces, with headers across the ends.
      for(const sign of [-1,1]){
        const edge=sign*1.56;
        for(let k=-12;k<12;k++){
          const d=k*.8;
          slab(edge-.14,edge+.14,d,d+.8,k%2?'#878782':'#92918d');
          const line=sign*1.36;
          slab(line-.04,line+.04,d,d+.8,'#666864');
        }
        for(let row=0;row<20;row++){
          const d=sign*(1.8+row*.4);
          const header=row===0||row===19;
          const width=header ? .325:.65;
          for(let a=-1.3-(row%2&&!header ? .325:0),k=0;a<1.299;a+=width,k++){
            slab(Math.max(a,-1.3),Math.min(a+width,1.3),d-.2,d+.2,
              header?'#969590':flags[(row*3+k*2+(sign+1))%flags.length]);
          }
        }
      }
    }
  });
}
