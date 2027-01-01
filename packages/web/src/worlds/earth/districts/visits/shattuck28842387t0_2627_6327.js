// EFTO-4347. Jupiter upstairs dining and bench/table palette:
// https://www.jupiterbeer.com/banquets. No surveyed interior plans.
// All room boundaries, stairs, fixtures and 2171 uses are inferred.
// Index order may put this before the shell. Its installer skips authored work.
import {apply as exterior} from "./shattuck28842387t1_2627_6327.js";
import {box as solid,createStore} from "../../../../mechanics/climb/solids.js";

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  exterior(data,frame,key,i,j);
  for(const cell of data.cells.values())for(const h of cell.houses){
    const id=h.campusArt?.id;
    if(!["shattuck-28842387","shattuck-28997623"].includes(id)||
       !h.reconstruction||h.detailTier!==1||h.campusArt.interior||h.entry||h.plan)continue;
    const court=id.endsWith("623"), shell=h.reconstruction;
    const x0=(i-frame.ox+(court?1885:1887)/4096)*frame.span;
    const z0=(j-frame.oz+(court?1204:1172)/4096)*frame.span;
    h.reconstruction=(b,k)=>{
      shell(b,k);
      furnish(b,k,x0,z0,court);
    };
    h.detailTier=0;
  }
}

function furnish(b,{box,ground,offset,parent,visualOnly},x0,z0,court){
  const store=offset&&!visualOnly?(parent.userData.climb??=createStore()):null;
  const oak="#935632",iron="#332b29",plaster=court?"#89533b":"#c3b698";
  const top=b.base+(court?3.02:4.42);
  const north=court?-11.6:-13.6, end=court?16:23;
  function part(x,z,y,w,d,h,color,kind,step=false){
    box(x0+x,y+h/2,z0+z,w,h,d,0,color);
    if(kind&&store){
      const q=solid(offset.x+x0+x,offset.z+z0+z,w/2,d/2,0,offset.y+y,offset.y+y+h,kind);
      if(step)q.stair=true;
      store.add(q);
    }
  }
  // Open central aisle and rear return. Mezzanine stops at the stair edge.
  const edge=north+1.65;
  const deck=(a,c,l,r)=>part((a+c)/2,(l+r)/2,top-.16,c-a,r-l,.16,oak,"roof");
  deck(3,end,edge,-4.2);
  deck(3,5,north,edge);
  const start=13, count=24;
  for(let n=0;n<count;n++){
    const x=start-(n+.5)/3,z=north+.825;
    const y0=ground(x0+start,z0+z);
    const y=y0+(top-y0)*(n+1)/count;
    part(x,z,y-.15,1/3,1.65,.15,oak,"roof",true);
    part(x-.14,z,y,.035,1.65,.012,iron);
  }
  for(const [x,z,w,d] of [[(3+end)/2,-4.25,end-3,.08],[end-.05,(edge-4.2)/2,.08,-4.2-edge],
    [(5+end)/2,edge+.04,end-5,.08],[3.04,(north-4.2)/2,.08,-4.2-north],[4,north+.04,2,.08]]){
    part(x,z,top,w,d,.98,iron,"wall");
    part(x,z,top+.98,w+.05,d+.05,.07,oak);
  }
  for(const upper of [false,true]){
    const floor=(x,z)=>upper?top:ground(x0+x,z0+z);
    // WC, open 1.3 m doorway on west side, basin and cistern.
    const a=end-3.3, y=floor(a,-6);
    for(const [x,z,w,d] of [[a+1.55,-4.5,3.1,.12],[a+1.55,-7.6,3.1,.12],
      [a+3.1,-6.05,.12,3.1],[a,-4.95,.12,.9],[a,-7.15,.12,.9]]){
      part(x,z,y-.04,w,d,2.35,plaster,"wall");
      part(x,z,y+2.31,w+.03,d+.03,.07,oak);
    }
    for(const [x,z,w,d,h] of [[a+2.5,-5.4,.76,.48,.43],[a+2.85,-5.4,.2,.55,.84],[a+1,-7.2,.8,.52,.83]]){
      part(x,z,y,w,d,h,"#e7e6da","thing");
      part(x,z,y+h,w*.65,d*.68,.02,"#9fb9b4");
    }
    const z=upper?-5.1:-4.6;
    for(let x=5.5;x<a-1.7;x+=2.4){
      const f=floor(x,z);
      part(x,z,f,2.35,.55,.45,oak,"thing");
      part(x,z+.24,f+.45,2.35,.1,.55,oak);
      part(x,z-1,f,.17,.22,.73,iron,"thing");
      part(x,z-1,f+.73,1.55,.8,.08,court?"#763b29":"#ba895d","thing");
      for(const dx of [-.52,.52]){
        part(x+dx,z-1.8,f,.42,.42,.45,iron,"thing");
        part(x+dx,z-2,f+.45,.43,.07,.45,oak);
      }
    }
  }
}
