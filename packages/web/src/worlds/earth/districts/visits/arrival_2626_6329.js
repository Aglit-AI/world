// 5300 Hollis corner plaza, Emeryville public art inventory 103.
// OSM contributors via OpenFreeMap 20261227, z14/2626/6329.
// Recess corners (2230,923)-(2201,933)-(2211,966), sidewalk (2244,955).
// T3 inferred paving courses only. Keep the bronze and its footing clear.
const id="hollis-53rd-paving";
export function apply(data,frame,key,i,j){
  if(i!==2626||j!==6329)return;
  const unit=frame.span/4096;
  const x=(i-frame.ox)*frame.span+2201*unit;
  const z=(j-frame.oz)*frame.span+933*unit;
  let owner;
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.id===id))return;
    for(const house of cell.houses){
      const ring=house.rim?.[0];
      if(!ring)continue;
      const corner=(a,b)=>ring.some(([u,v])=>Math.abs((u-x)/unit-a)<.2&&Math.abs((v-z)/unit-b)<.2);
      if(corner(0,0)&&corner(29,-10)&&corner(10,33))owner=cell;
    }
  }
  if(!owner)return;
  const [cx,cz]=frame.position(37.8361347,-122.2878457);
  owner.sites.push({id,type:id,kind:"monument",x:x+19*unit,z:z+11*unit,
    draw(site,ground,{quad}){
      // Interpolate along the two mapped edges, inset from both walls.
      const point=(a,b)=>{
        const u=x+(29*a+10*b)*unit,v=z+(33*b-10*a)*unit;
        return [u,ground(u,v)+.046,v];
      };
      const stone=["#c3baaa","#cdc4b6","#c9bfaf","#d1c9bc"];
      function slab(a,b,w,h,color){
        const [u,,v]=point(a+w/2,b+h/2);
        if(Math.hypot(u-cx,v-cz)<2.52+unit*Math.hypot(31*w,35*h)/2)return;
        quad(point(a,b+h),point(a+w,b+h),point(a+w,b),point(a,b),color);
      }
      // Double soldier course between the approach and the larger field flags.
      for(let row=0;row<13;row++){
        const b=.05+row*.065;
        if(row===9||row===10){
          for(let k=0;k<36;k++)slab(.05+k*.025,b,.024,.064,k%3?"#9b7961":"#ac8970");
        }else{
          for(let k=0;k<9;k++)slab(.05+k*.1,b,.099,.064,stone[(row+3*k)%4]);
        }
      }
    }});
}
