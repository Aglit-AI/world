import {dining,layout,games} from './mlkPlan.js';

// Keep the landing over the enclosed service volume. The stair has a
// continuous underside, handrails and the same run as the floor query.
export function buildDining({draw,block,stop,kit,floors,lights,plan,seats,surface}){
 const {drop,near,far,north,south,top,foot,half:r}=dining;
 const D=layout.depth,y=-drop,stone='#c8bfb1',oak='#a67045',iron='#484a47';
 const center=(north+south)/2,depth=far-near,mid=(near+far)/2;
 floors.slab(-mid,y,center,depth,south-north,.22,0xbcb8af);
 const landingThickness=.22;
 floors.slab(-(D+top)/2,0,0,top-D,2*r,landingThickness,0xb4b1a9);
 // Ceiling already exists under the F2 lobby and its restroom wing.
 for(const [a,b,v,w] of [[near,D,north,-9],[D,foot,r,south],[foot,far,north,south]])
  draw(stone,(a+b)/2,-.31,(v+w)/2,b-a,.12,w-v);
 // F2 overlooks the dining floor. Close the three upper returns and
 // recess the ceiling above this bay, leaving the stair run unchanged.
 const bay=(D+foot)/2,side=(north-r)/2,span=-r-north;
 block(stone,bay,3.98,side,foot-D,.16,span);
 for(const d of [D-.09,foot+.09]){
  const edge=d<D?-layout.half:-r;
  block(oak,d,1.95,(north+edge)/2,.18,3.9,edge-north);
 }
 block(stone,bay,1.95,north-.1,foot-D,3.9,.2);
 for(const d of [31,35,39,42]){
  draw(oak,d,3.76,side,.18,.28,span);
  for(const v of [-21,-15,-9,-4]){
   kit.rod(iron,[-d,3.63,v],[-d,2.1,v],.025);
   lights.box('#ffedcc',-d,2.06,v,1.24,.10,.32);
  }
 }
 for(const v of [north-.1,south+.1])block(stone,mid,y/2,v,depth,drop,.2);
 for(const d of [near-.1,far+.1])block(stone,d,y/2,center,.2,drop,south-north);
 for(const sign of [-1,1]){
  if(sign>0){
   // Keep one continuous contact. Above the landing mlkLobby already
   // owns the first .24 m of this face with its full-height oak return.
   stop(bay,1.95-drop/2,r+.09,foot-D,drop+3.9,.18);
   const jamb=D+.24;
   draw(stone,bay,y/2,r+.09,foot-D,drop,.18);
   draw(stone,(jamb+foot)/2,1.95,r+.09,foot-jamb,3.9,.18);
  }
  else {
   stop(bay,1.95-drop/2,-r-.09,foot-D,drop+3.9,.18);
   // A real glass guard on the dining side. Preserve the stair stringer
   // and the continuous side contact without a floor-to-ceiling skin.
   for(let j=0;j<32;j++){
    const d=D+(j+.5)*(foot-D)/32,h=y*Math.max(0,(d-top)/(foot-top));
    draw(oak,d,(h+y)/2,-r-.09,(foot-D)/32,h-y+.05,.18);
   }
   for(const [a,b,lo,hi] of [[D,top,0,0],[top,foot,0,y]]){
    surface('dining-rail-'+a,1,1,(i,j)=>[-a-i*(b-a),lo+i*(hi-lo)+j*1.05,-r,0x97c9d3],false);
    kit.rod(oak,[-a,lo+1.06,-r],[-b,hi+1.06,-r],.048);
   }
  }
  kit.rod(iron,[-top,.93,sign*(r-.12)],[-foot,y+.93,sign*(r-.12)],.045);
  for(const d of [top,foot])kit.rod(iron,[-d,d===top?0:y,sign*(r-.12)],[-d,(d===top?0:y)+.93,sign*(r-.12)],.04);
 }
 // Terminate the apron under the tiled slab, retaining its full contact.
 stop(D+.1,y/2,0,.2,drop,2*r);
 draw(oak,D+.1,(y-landingThickness)/2,0,.2,drop-landingThickness,2*r);
 block(stone,foot+.1,1.95,0,.2,3.9,2*r);
 block(stone,(D+foot)/2,3.98,0,foot-D,.16,2*r);
 for(let i=0;i<26;i++){
  const d=top+(i+.5)*(foot-top)/26,h=y*(i+.5)/26;
  draw(stone,d,h-.15,0,(foot-top)/26,.3,2*r);
 }
 for(const d of [31.5,35,38,41])lights.box('#ffedcc',-d,3.86,0,.85,.08,.34);
 function fixture(c,d,v,w,l,h){
  block(c,d,y+h/2,v,w,h,l);
  plan.furniture.push([v,d,l,w]);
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
  if(d<45&&v<=-11)continue;
  fixture(iron,d,v,.22,.22,.71);
  block(oak,d,y+.75,v,1.25,.08,2.18);
  plan.furniture.push([v,d,2.18,1.25]);
  for(const sign of [-1,1])for(const side of [-1,1]){
   const x=d+sign*.96,z=v+side*.56;
   fixture('#44555c',x,z,.45,.49,.44);
   draw(oak,x+sign*.19,y+.65,z,.08,.46,.49);
   seats.push({x:-x+sign*.025,y,z,yaw:sign*Math.PI/2,width:.49,height:.44});
  }
 }
 for(const d of [18,24,30,36,42,48])for(const v of [-22,-16,-10,-4,5])
  if(d<D||d>foot||v>0)lights.box('#ffedcc',-d,-.42,v,1.9,.1,.31);

 // Full-size playing surfaces. Long axis along the dining aisle.
 const line='#f5f2df',blue='#245686';
 for(const v of games.tables){
  const d=games.depth;
  for(const a of [-1,1])for(const b of [-1,1]){
   draw(iron,d+a*.93,y+.35,v+b*.565,.065,.7,.065);
  }
  // Inlay the lines into the top instead of overlapping blue and white
  // faces at grazing angles. One continuous contact at playing height.
  draw(blue,d,y+.725,v,2.74,.05,1.525);
  for(const side of [-1,1]){
   draw(line,d+side*1.36,y+.755,v,.02,.01,1.525);
   draw(line,d,y+.755,v+side*.7525,2.7,.01,.02);
   draw(blue,d,y+.755,v+side*.373,2.7,.01,.739);
  }
  draw(line,d,y+.755,v,2.7,.01,.007);
  stop(d,y+.73,v,2.74,.06,1.525);
  plan.furniture.push([v,d,1.525,2.74]);
  stop(d,y+.836,v,.03,.152,1.75);
  for(const k of [-1,1])draw(iron,d,y+.818,v+k*.86,.026,.21,.026);
  draw('#233648',d,y+.836,v,.012,.152,1.72);
  draw(line,d,y+.91,v,.018,.013,1.74);
  kit.bead('#c54839',-d+.96,y+.775,v+.34,.09,.015,.086);
  draw(oak,d-.815,y+.775,v+.34,.14,.024,.035);
  kit.bead(line,-d+.99,y+.784,v-.24,.021);
 }
 // Original twin-pad rhythm cabinet. Flush floor arrows, no raised
 // collision lip or recorded music. Keep the west return aisle clear.
 const v=games.pad,d=games.cabinet;
 fixture(iron,d,v,.88,2.42,2.1);
 draw('#142f49',d-.448,y+1.41,v,.025,.99,1.84);
 for(const k of [-1,1]){
  const z=v+k*.57,tint=k<0?'#49b5d1':'#df567c';
  lights.box(tint,-d+.47,y+1.47,z,.025,.47,.115);
  draw(iron,d-1.075,y+.009,z,1.2,.018,1.115);
  for(const [i,j] of [[-1,0],[0,-1],[0,1],[1,0]]){
   const a=d-1.075+i*.35,b=z+j*.35;
   draw(tint,a,y+.021,b,.316,.006,.316);
   for(const side of [-1,1])kit.rod(line,[-a-i*.105,y+.034,b+j*.105],
    [-a+i*.035+j*side*.095,y+.034,b-j*.035+i*side*.095],.014);
  }
 }
 lights.box('#ffdc86',-d+.47,y+2,v,.055,.095,2.23);
 // A checked board and two sets of counters on an existing dining table.
 for(let i=0;i<8;i++)for(let j=0;j<8;j++){
  const a=45+(i-3.5)*.072,b=games.board+(j-3.5)*.072;
  draw((i+j)%2?oak:line,a,y+.798,b,.072,.016,.072);
  if((i+j)%2&&(i<2||i>5))kit.bead(i<2?blue:'#d4513a',-a,y+.816,b,.024,.011,.024);
 }
}
