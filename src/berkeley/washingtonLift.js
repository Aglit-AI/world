import * as T from 'three';
import {miniature} from './miniatures.js';
import {installLifts} from './libraryLifts.js';
import {liftFaces} from './washingtonPlan.js';

// NPS HSR I (2004), fig 3.35, 1974 sheet 38. Central shaft, perimeter
// viewing aisles, closed corners. The fitted dimensions are estimates.
// https://www.nps.gov/wamo/planyourvisit/physical-mobility.htm
// NPS site photos, 11 Oct 2023 (by filename). Corridor, cabin, sill:
// https://www.nps.gov/wamo/planyourvisit/images/NAMA_WAMO_Stairs_20231011_KGraczyk_37.jpg
// https://www.nps.gov/wamo/planyourvisit/images/NAMA_WAMO_Stairs_20231011_KGraczyk_43.jpg
// https://www.nps.gov/wamo/planyourvisit/images/NAMA_WAMO_Stairs_20231011_KGraczyk_27.jpg
// 500 ft only. No inferred access to the 490 ft exhibit or staff rooms.
const west=liftFaces[0],face=-west.x,k=west.width/1.56,R=3.7;
// The east lobby has a deeper reveal. Both leaves follow one car and
// stay closed at the observation level. Travel and mechanism estimated.
const rearGround={z:-liftFaces[1].x,
  leaf(parts,car,f,s){
    const {x,width}=liftFaces[1],travel=width/(2*k)+.02
    const trim=(centre,z,w,l,color)=>parts.push({car,f,s,x:0,y:f.y+1.20,z:-x-z,
      centre:centre/k,travel,w:w/k,h:2.4,l,color})
    trim(width/4,.023,width/2-.009,.053,0x88623d)
    for(let j=0;j<4;j++)trim((j+.5)*width/8,.055,.016,.011,0xc49c63)
  }
}
const bank='dc-west-lift',stop='500';
const turnRect=([x,z,w,d])=>[z,-x,d,w];

// The lift and both M sheets use south / west. Turn every layer,
// including the ramp and avatar, about the same fixed shaft centre.
function turn(f){
  return {...f,rooms:f.rooms.map(r=>({...r,x:r.z,z:-r.x-r.w,w:r.d,d:r.w})),
    features:f.features.map(p=>({...p,x:p.z,z:-p.x})),
    doors:f.doors.map(turnRect),furniture:f.furniture.map(turnRect),
    footprints:f.footprints.map(p=>({...p,points:p.points.map(([x,z])=>[z,-x])}))};
}

export function observation(group,block,ground,obstacles,base,y,top,apex){
  const kit=miniature(),{box}=kit;
  const rooms=[],steps=[],furniture=[],doors=[[west.x,0,0,west.width]];
  const housing=new T.Group();
  housing.rotation.y=-Math.PI/2;
  housing.scale.x=k;
  group.add(housing);
  function part(u,h,v,w,t,d,color){
    box(color,-v,h,k*u,d,t,k*w);
  }
  function wall(u,h,v,w,t,d,color){
    part(u,h+t/2,v,w,t,d,color);
    block(-v,k*u,d,k*w,h,h+t);
  }
  const car=installLifts({T,root:housing,base,box:part,wall,zone:()=>{},
    plans:[ground,{id:stop,y}],liftBanks:[{id:bank,rearGround,name:'Washington Monument',
      // Report actual cab displacement on the monument's posted scale.
      // The weather HUD reports terrain. M retains the last served floor.
      rideStatus(height,from,to,label){
        const feet=Math.round(500*(height-ground.y)/(y-ground.y));
        return (to.y>from.y?'↑ ':'↓ ')+feet+' ft · Lift to '+label;
      },
      xs:[0],z:face,dir:1,levels:['G',stop],labels:{G:'Ground level',500:'500 ft · Observation'}}]});
  car.bind((u,v)=>block(-v,k*u,.12,west.width,ground.y,y+3.5,'smooth',
    {sweepRadius:2,noGrip:true}));
  // Keep the actual swept volume in the culling bounds during the long ride.
  for(const mesh of housing.children)if(mesh.isInstancedMesh){
    mesh.boundingSphere.center.set(0,(y+ground.y)/2,0);
    mesh.boundingSphere.radius=(y-ground.y)/2+5;
  }
  const limestone=0xd7cfc2,trim=0x655c50;
  function fill(a,b,c,d,h,t,color,kind='smooth'){
    const x=(a+b)/2,z=(c+d)/2;
    box(color,x,y+h+t/2,z,b-a,t,d-c);
    block(x,z,b-a,d-c,y+h,y+h+t,kind);
  }
  // Return around the shared lift shaft without capping the moving car.
  const side=1.5*k,back=2.55-face;
  fill(back,face,-side,side,0,2.9,limestone);
  for(const s of [-1,1]){
    const lo=s<0?-face:side,hi=s<0?-side:face;
    fill(-face,face,lo,hi,0,2.9,limestone);
  }
  function deck(a,b,c,d,name){
    rooms.push({x:a,z:c,w:b-a,d:d-c,kind:'hall',name});
    fill(a,b,c,d,-.17,.17,0x77746f,'roof');
    const nx=Math.ceil((b-a)/.55),nz=Math.ceil((d-c)/.55);
    const w=(b-a)/nx,l=(d-c)/nz;
    for(let i=0;i<nx;i++)for(let j=0;j<nz;j++)
      box((i+j)%2?0xaaa49c:0xb3ada5,a+(i+.5)*w,.001+y,c+(j+.5)*l,w-.007,.002,l-.007);
  }
  deck(-R,-face,-R,R,'West · Lincoln Memorial');
  deck(face,R,-R,R,'East · Capitol');
  deck(-face,face,-R,-face,'North · White House');
  deck(-face,face,face,R,'South · Tidal Basin');
  // Continuous slab joints between the four aisles, open from
  // the shaft face to the outer wall. No leaves or extra stops.
  for(const i of [-1,1])for(const j of [-1,1])
    doors.push([i*face,j*(R+face)/2,0,R-face]);
  fill(-R,R,-R,R,2.9,.12,0xece4d5,'roof');
  for(const i of [-1,1])for(const j of [-1,1]){
    const x=3.12*i,z=3.12*j;
    fill(x-.58,x+.58,z-.58,z+.58,0,2.9,limestone);
    furniture.push([x,z,1.16,1.16]);
  }
  const sill=1.2192;
  // The existing pyramid owns the glazing. Stop each reveal at the
  // inside of that sloped pane, 160 mm behind its exterior arris.
  for(const eastWest of [true,false])for(const s of [-1,1]){
    const high=sill+(eastWest&&s>0?.6223:.4572);
    const edge=h=>top*(apex-y-h)/(apex-y)-.16;
    const rect=(a,b,w,d)=>eastWest?[s*b,a,d,w]:[a,s*b,w,d];
    function panel(a,b,h,t){
      const [x,z,w,d]=rect((a+b)/2,R+.06,b-a,.12);
      box(limestone,x,y+h+t/2,z,w,t,d);
    }
    panel(-R,R,0,sill);
    panel(-R,R,high,2.9-high);
    for(const [a,b] of [[-R,-1.9072],[-.9928,.9928],[1.9072,R]])panel(a,b,sill,high-sill);
    const barrier=rect(0,R+.06,R*2,.12);
    block(...barrier,y,y+2.9);
    for(const a of [-1.45,1.45]){
      for(const h of [sill,high]){
        const [x,z,w,d]=rect(a,(R+edge(h))/2,.9144,edge(h)-R);
        box(trim,x,y+h+(h===sill?-.014:.014),z,w,.028,d);
      }
      for(const sign of [-1,1]){
        const [x,z,w,d]=rect(a+sign*.4712,(R+edge(high))/2,.028,edge(high)-R);
        box(trim,x,y+(sill+high)/2,z,w,high-sill,d);
      }
      const [x,z,w,d]=rect(a,R-.085,.96,.045);
      box(trim,x,y+1.07,z,w,.045,d);
      for(const end of [-.43,.43]){
        const [u,v,l,m]=rect(a+end,R-.04,.035,.08);
        box(trim,u,y+1.07,v,l,.035,m);
      }
    }
    // One low viewing step per face. Side and size are estimated.
    const [x,z,w,d]=rect(1.45,R-.23,.89,.46);
    furniture.push([x,z,w,d]);
    steps.push([x,z,w,d]);
    fill(x-w/2,x+w/2,z-d/2,z+d/2,0,.17,trim,'thing');
    const [u,v,l,m]=rect(0,2.62,1.3,.21);
    box(0xffedc7,u,y+2.857,v,l,.082,m);
    const light=new T.PointLight(0xffedd3,3,4);
    light.position.set(u,y+2.73,v);
    group.add(light);
  }
  // The car is the sole floor inside the opening, even in transit.
  kit.mesh(group);
  const plans=[ground,{...ground,id:stop,y,floorLabel:'500 ft · Observation',
    source:'https://irma.nps.gov/DataStore/FileSource/Get/2203445?filename=JohnMilnerAssociates_2004_WashingtonMonumentandAssociatedStructuresHSRVolume1WashingtonMonument.pdf#page=179',
    rooms,doors,furniture,footprints:[],features:[{kind:'lift',id:bank,x:west.x,z:0,
      name:'Elevator · Ground level',to:['G']}]}].map(turn);
  const map={plans,planAngle:Math.PI/2,obstacles:obstacles.map(([x,h,z,w,t,d])=>[z,h,-x,d,t,w]),
    liftStops:car.stops};
  function deckAt(x,z,h){
    return h>=y-.45&&h<y+2.89&&rooms.some(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d);
  }
  function cabin(x,z,h){
    const ride=car.surface(z/k,-x,undefined,h);
    if(ride!=null)return ride;
    // The car stops carrying its rider before the landing doors finish
    // opening. Keep feet on the actual car deck across that interval.
    const deck=car.surface(z/k,-x);
    if(deck!=null&&Math.abs(h-deck)<.2)return deck;
  }
  return {
    dispose:car.dispose,
    tick:(x,z,h)=>car.tick(z/k,-x,h,true),
    surface(x,z,h){
      const ride=cabin(x,z,h);
      if(ride!=null)return ride;
      if(deckAt(x,z,h))return steps.some(([a,b,w,d])=>Math.abs(x-a)<=w/2&&
        Math.abs(z-b)<=d/2)?y+.17:y;
    },
    locate(x,z,h,inside){
      const riding=car.ridingFrom(z/k,-x),aboard=riding||cabin(x,z,h)!=null;
      const floor=riding?.id??(deckAt(x,z,h)||aboard&&h>y-1?stop:inside||aboard?'G':null);
      if(!floor)return;
      const f=plans.find(p=>p.id===floor);
      const room=aboard?'Elevator':f.rooms.find(r=>z>=r.x&&z<=r.x+r.w&&-x>=r.z&&-x<=r.z+r.d)?.name;
      return {...map,id:floor,room,x:z,z:-x};
    }
  };
}
