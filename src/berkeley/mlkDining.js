import {dining,layout} from './mlkPlan.js';

// Keep the landing over the enclosed service volume. The stair has a
// continuous underside, handrails and the same run as the floor query.
export function buildDining({draw,block,kit,floors,lights,plan}){
 const {drop,near,far,north,south,top,foot,half:r}=dining;
 const D=layout.depth,y=-drop,stone='#c8bfb1',oak='#a67045',iron='#484a47';
 const center=(north+south)/2,depth=far-near,mid=(near+far)/2;
 floors.slab(-mid,y,center,depth,south-north,.22,0xbcb8af);
 floors.slab(-(D+top)/2,0,0,top-D,2*r,.22,0xb4b1a9);
 // Ceiling already exists under the F2 lobby and its restroom wing.
 for(const [a,b,v,w] of [[near,D,north,-9],[D,foot,north,-r],[D,foot,r,south],[foot,far,north,south]])
  draw(stone,(a+b)/2,-.31,(v+w)/2,b-a,.12,w-v);
 for(const v of [north-.1,south+.1])block(stone,mid,y/2,v,depth,drop,.2);
 for(const d of [near-.1,far+.1])block(stone,d,y/2,center,.2,drop,south-north);
 for(const sign of [-1,1]){
  block(stone,(foot+D)/2,1.95-drop/2,sign*(r+.09),foot-D,drop+3.9,.18);
  kit.rod(iron,[-top,.93,sign*(r-.12)],[-foot,y+.93,sign*(r-.12)],.045);
  for(const d of [top,foot])kit.rod(iron,[-d,d===top?0:y,sign*(r-.12)],[-d,(d===top?0:y)+.93,sign*(r-.12)],.04);
 }
 block(oak,D+.1,y/2,0,.2,drop,2*r);
 block(stone,foot+.1,1.95,0,.2,3.9,2*r);
 block(stone,(D+foot)/2,3.98,0,foot-D,.16,2*r);
 for(let i=0;i<26;i++){
  const d=top+(i+.5)*(foot-top)/26,h=y*(i+.5)/26;
  draw(stone,d,h-.15,0,(foot-top)/26,.3,2*r);
 }
 for(const d of [31.5,35,38,41])lights.box('#ffedcc',-d,3.86,0,.85,.08,.34);
 function fixture(c,d,v,w,l,h){
  block(c,d,y+h/2,v,w,h,l);
  plan.furniture.push([v-l/2,d-w/2,l,w]);
 }
 // Restroom bank beside the vendors. The guide gives the zone only.
 // Dimensions, stall count, orientation and fixture layout are estimates.
 for(const v of [-7.5,-r])block(stone,19.5,y/2,v,9,drop,.14);
 for(const [a,b] of [[-7.5,-5.55],[-3.85,-r]])block(stone,24,y/2,(a+b)/2,.14,drop,b-a);
 block(stone,24,y+3.15,-4.7,.14,1.7,1.7);
 for(const v of [-6.5,-4.7,-2.9]){
  fixture('#f1efe5',15.57,v,.83,.49,.39);
  draw('#f4f1e8',15.23,y+.64,v,.27,.53,.52);
  draw('#889696',15.67,y+.41,v,.47,.05,.3);
  fixture('#a1a39a',17.16,v-.52,.09,.72,1.88);
 }
 for(const v of [-5.6,-3.8])fixture('#a1a39a',16.1,v,2.2,.09,1.9);
 fixture(oak,20.55,-7.08,3.2,.67,.8);
 draw('#f2f1ec',20.55,y+.84,-7.08,3.3,.09,.72);
 draw('#b7cccf',20.55,y+1.58,-7.38,3.22,.86,.06);
 for(const d of [19.65,21.45]){
  draw('#869698',d,y+.895,-7,.71,.022,.39);
  draw(iron,d,y+1,-7.26,.05,.24,.05);
  draw(iron,d,y+1.1,-7.15,.05,.04,.25);
 }
 // Central vendor counters, open dining tables and chairs. Leave a
 // continuous route around the island and either side of the stair.
 for(const v of [-19,-14,-9,-4]){
  fixture(oak,29,v,3,4.4,1);
  draw(stone,29,y+1.04,v,3.2,.08,4.56);
  for(let k=0;k<10;k++)draw('#76492f',30.52,y+.5,v-2+k*.44,.06,.9,.085);
  draw(iron,30,y+1.23,v,.24,.3,.45);
  draw('#cad8cf',30.13,y+1.26,v,.02,.17,.35);
 }
 for(const d of [35,40,45])for(const v of [-21,-16,-11,-6,5.2]){
  fixture(iron,d,v,.22,.22,.71);
  block(oak,d,y+.75,v,1.25,.08,2.18);
  for(const sign of [-1,1])for(const side of [-1,1]){
   const x=d+sign*.96,z=v+side*.56;
   fixture('#44555c',x,z,.45,.49,.44);
   draw(oak,x+sign*.19,y+.65,z,.08,.46,.49);
  }
 }
 for(const d of [18,24,30,36,42,48])for(const v of [-22,-16,-10,-4,5])
  lights.box('#ffedcc',-d,-.42,v,1.9,.1,.31);
}
