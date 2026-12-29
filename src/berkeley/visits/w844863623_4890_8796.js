// Machu Picchu, Sector I. OpenStreetMap contributors, way 844863623.
// Descriptive label. Openings, internal details and standing heights estimated.
import {enclosure} from '../machuPicchuEnclosure.js';

const pose=[19.345,-180.407,3.665,6.426,-0.09017];
const fit=enclosure({
  id:"w844863623",
  name:"Recinto techado junto al Torreón",
  frame:pose,
  entries:[["W",1.66,1.44]],
  courses:{"N":11,"S":11,"W":11,"E":11},
  gables:{"N":6,"S":6},
  recesses:{"E":[-1.69,0,1.69]}
});

import {draw} from '../machuPicchuAshlar.js';
import {machuPicchu} from '../machuPicchu.js';

// The thatch is visible north of the curved wall. The pitch, overhang
// and lashing pattern are inferred. Keep both gable ends in the shell.
export function apply(data,frame,key,i,j){
  if(i!==4890||j!==8796)return;
  fit(data,frame,key,i,j);
  for(const cell of data.cells.values())for(const h of cell.houses){
    const art=h.campusArt;
    if(art?.id!=='w844863623'||art.canopy)continue;
    art.canopy=true;
    const [ox,oz]=frame.position(...machuPicchu.loc);
    const [east,south,width,depth,angle]=pose,X=ox+east,Z=oz+south;
    const c=Math.cos(angle),s=Math.sin(angle),w=width/2,d=depth/2;
    const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z];
    const {interior,drawElevation}=art;
    let ground=()=>h.base;
    const ridge=(x,z)=>ground(...world(x,z))+2.77+1.58*(1-Math.abs(x)/w);
    art.interior=(b,env)=>{
      ground=env.ground;
      interior(b,env);
    };
    art.roof=b=>{
      b.faces.length=0;
      return {clipped:true,height(u,v){
        const x=(u-X)*c+(v-Z)*s,z=(v-Z)*c-(u-X)*s;
        return Math.abs(x)<=w+.32&&Math.abs(z)<=d+.37?ridge(x,z)+.14:b.base-15;
      },contactBounds:{underside:ground(X,Z)+.95,top:ground(X,Z)+5.9}};
    };
    art.drawElevation=(b,env)=>{
      const result=drawElevation(b,env);
      if(env.i!==0)return result;
      const floor=ground(X,Z);
      draw(art.id,angle,0,0,env.T,env.parent,X,Z,floor,[],null,(T,face)=>{
        let seed=623;
        const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
        const straw=new T.Color('#ae9878'),shadow=new T.Color('#65523b');
        for(const sign of [-1,1]){
          const at=(x,z,y)=>[sign*x,ridge(sign*x,z)-floor+y,z];
          const end=d+.37,eave=w+.32;
          for(let j=0;j<8;j++){
            const a=-end+j*end/4,b=a+end/4;
            for(const y of [-.34,.08])face(at(0,a,y),at(eave,a,y),at(eave,b,y),at(0,b,y),y<0?shadow:straw);
            face(at(eave,a,-.34),at(eave,b,-.34),at(eave,b,.08),at(eave,a,.08),shadow);
          }
          for(const z of [-end,end])face(at(0,z,-.34),at(eave,z,-.34),at(eave,z,.08),at(0,z,.08),shadow);
          for(let k=0;k<176;k++){
            const z=-end+2*end*k/176,tip=eave+.065*rand();
            for(let t=0;t<4;t++){
              const a=t*eave/4,b=t===3?tip:a+eave/4+.09;
              const y=.09+rand()*.05;
              face(at(a,z,y),at(b,z,y+.04),at(b,z+.05,y+.044),at(a,z+.05,y),straw.clone().multiplyScalar(.61+rand()*.55));
            }
          }
        }
      });
      return result;
    };
    return;
  }
}
