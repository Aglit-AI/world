// Tier 3 draft. The central aisle and rear lift follow the stock hall,
// with side rooms based on the existing campus wing and office layouts.
// Inputs and output are door-local metres. Neither evidence nor runtime
// protection is inherited from the reference buildings.
export function stockPlan(rims,levels,use,seed){
  if(!Number.isInteger(levels)||levels<1||levels>200)return;
  // Each edge bounds a maximum half width for the entire depth band.
  // Checking both ends of the clipped segment also catches courtyard holes.
  let depth=0,half=0;
  for(const d of [36,28,22,17,14,11,8,6.4,5,3.8]){
    if(levels>1&&d<6.4)break;
    let width=14;
    for(const ring of rims)for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[j],[c,e]=ring[i];
      if(Math.max(b,e)<=1e-5||Math.min(b,e)>=d+.15)continue;
      const at=y=>a+(c-a)*Math.max(0,Math.min(1,(y-b)/(e-b)));
      const x=e===b?a:at(0),u=e===b?c:at(d+.15);
      width=Math.min(width,x*u<=0?0:Math.min(Math.abs(x),Math.abs(u))-.13);
    }
    const h=Math.floor(width*10)/10;
    if(h>=(levels>1?2:1.7)&&h*d>half*depth){half=h;depth=d}
  }
  if(!depth)return;
  const type=/school|college|university|library|education|academic/.test(use)?'academic':
    /hotel|apartments|house|residential|dormitory/.test(use)?'residential':
    /retail|commercial|shop/.test(use)?'retail':'office';
  const landing=levels>1?depth-2.74:depth;
  const aisle=half>=5.2&&landing>=5?1.65:half;
  const bays=aisle<half?Math.max(1,Math.min(5,Math.floor(landing/(type==='academic'?7:5)))):0;
  return {depth,half,levels,type,landing,aisle,bays,seed:seed>>>0};
}

export function stockSuites(plan,i){
  const {aisle,half,bays,landing,type,seed}=plan;
  const rooms=[];
  for(let j=0;j<bays;j++)for(const side of [-1,1]){
    const d=landing/bays,w=half-aisle,z=j*d,x=side<0?-half:aisle;
    const variant=(seed+j+i+(side>0?1:0))%3;
    const name=!i&&!j&&side>0?'Lobby':
      type==='academic'?(variant?'Classroom':'Study room'):
      type==='residential'?(variant?'Bedroom':'Living room'):
      type==='retail'&&!i?'Shop':(variant?'Office':'Meeting room');
    rooms.push({name,kind:'room',side,x,z,w,d,entry:z+d/2,id:'F'+(i+1)+(side<0?'-L':'-R')+(j+1)});
  }
  return rooms;
}
