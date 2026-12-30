// map-ref: usc-doheny-lifts
// USC Libraries, 2021 self-guided tour pp. 2–5 (see uscDohenyPlans.js).
// Draft lobby fit, not a survey or a statement of current public access.
import * as T from 'three';
import {basementPassage,lineBasement} from './dohenyBasement.js';
import {box} from '../../../mechanics/climb/solids.js';
import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {defaultLiftBanks} from '../../../maps/submaps/liftReview.js';
import {installLifts} from './libraryLifts.js';

// F1 p4 places the two marks at (20.48,5.12) and (10.752,8.704).
// Fit the pavilion face to the p3/p5 lobby line for a 2 m clear cross hall.
const outer={id:'usc-doheny-outer-lift',name:'Outer',x:20.48,z:5.12};
const pavilion={id:'usc-doheny-pavilion-lift',name:'Pavilion',x:10.752,z:8};
const left=pavilion.x-1.5,right=pavilion.x+1.5,far=outer.x+1.5,turn=outer.x-1.5;
const seam=10,end=12.8;
export const compactOpening={start:seam,end};
export function openDohenyLobby(wall){
  for(const [a,b] of [[4,left],[right,14.8]])wall((a+b)/2,seam+.09,b-a,.18);
}

export function dohenyLifts({group,plans,part,store,site,origin,yaw,base,landing,extended,obstacles}){
  let route,disposePassage;
  const deckRooms=new Set(),landings=[],shaftRooms=[];
  const main=plans.find(f=>f.id==='1');
  const banks=[outer,pavilion];
  function hall(f,x,z,w,d){
    const room={kind:'hall',name:'',x,z,w,d,estimated:true,trainingEligible:false};
    f.rooms.unshift(room);
    deckRooms.add(room);
    landings.push(room);
  }
  for(const f of plans){
    // The existing nine indoor risers finish 1.44 m above the street sill.
    // Keep the artist's entrance grade and use the upper landing as lift datum.
    f.y+=landing;
    f.floorOrder=f.y;
    f.floorLabel=f.id;
    f.planOnly=false;
    const basement=f.id==='B1';
    for(const bank of banks){
      const pin=f.features.find(p=>p.id===bank.id);
      if(!pin)continue;
      const {x,z}=bank;
      Object.assign(pin,{x,z,name:bank.name,planOnly:false,estimated:true,liftDir:1,shaftClear:true});
      f.doors.push([x,z,1.56,0]);
      const cabin={x:x-1.5,z:z-2.55,w:3,d:2.55,kind:'room',name:bank.name+' lift',estimated:true};
      f.rooms.unshift(cabin);
      shaftRooms.push(cabin);
    }
    // Disjoint rectangles stop at the sill. No slab runs under a moving car.
    hall(f,turn,outer.z,3,pavilion.z-outer.z);
    if(basement)route=basementPassage(f,hall,turn,outer.z);
    else{
      hall(f,left,pavilion.z,far-left,seam-pavilion.z);
      f.doors.push([outer.x,pavilion.z,2.76,0]);
    }
    if(f===main){
      f.doors.push([pavilion.x,seam,right-left,0]);
      if(!extended){
        hall(f,4,seam,right-4,end-seam);
        f.doors.push([4,(seam+end)/2,0,end-seam-.24]);
      }
    }
  }

  const color='#e0c095';
  function solid(x,z,w,d,lo,hi){
    const [X,Z]=site(-z,x);
    return store.add(box(origin.x+X,origin.z+Z,d/2,w/2,yaw,base+lo,base+hi,'smooth',{noGrip:true}));
  }
  function wall(x,y,z,w,h,d,tint=color){
    part(tint,x,y+h/2,z,w,h,d);
    solid(x,z,w,d,y,y+h);
    obstacles.push([x,y,z,w,h,d]);
  }
  const circulation=buildCirculation(plans,{
    covered:(_,r)=>!deckRooms.has(r),
    slab(x,y,z,w,d){
      part('#d8bf95',x,y-.08,z,w,.16,d);
      solid(x,z,w,d,y-.16,y-.01);
      part('#ffebcd',x,y+3.55,z,w,.1,d);
      solid(x,z,w,d,y+3.5,y+3.6);
    },wall
  });
  for(const f of plans){
    const along=(a,b,z)=>wall((a+b)/2,f.y,z,b-a,3.5,.12);
    const side=(x,a,b)=>wall(x,f.y,(a+b)/2,.12,3.5,b-a);
    side(turn+.06,f.id==='B1'?route.inner:outer.z,pavilion.z);
    side(far-.06,outer.z,f.id==='B1'?pavilion.z:seam);
    if(f.id==='B1'){
      along(turn,far,pavilion.z-.06);
      disposePassage=lineBasement(group,f,route,wall);
      continue;
    }
    side(left+.06,pavilion.z,seam);
    along(right,turn,pavilion.z+.06);
    if(f!==main)along(left,far,seam-.06);
    else{
      // On the full plan the artist's wall returns already reach x=14.8.
      along(extended?14.8:right,far,seam-.06);
      if(!extended){
        along(4,left,seam+.06);
        side(right-.06,seam,end);
        along(4,right,end-.06);
      }
    }
  }

  // Plan (x,z) becomes (-z,x) in the entrance group. Apply that rotation
  // once to the shared moving cars. Static parts already use this frame.
  const root=new T.Group();
  root.rotation.y=-Math.PI/2;
  group.add(root);
  const liftBanks=defaultLiftBanks(plans).filter(b=>banks.some(a=>a.id===b.id));
  for(const bank of liftBanks){
    bank.levels=['1',...bank.levels.filter(id=>id!=='1')];
    bank.labels=Object.fromEntries(bank.levels.map(id=>[id,id]));
  }
  function plaque(label,x,y,z){
    const canvas=document.createElement('canvas');
    canvas.width=256;canvas.height=64;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#34291e';ctx.fillRect(0,0,256,64);
    ctx.fillStyle='#ffedbc';ctx.font='bold 40px system-ui';ctx.textAlign='center';
    ctx.fillText(label,128,46);
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const sign=new T.Mesh(new T.PlaneGeometry(1.58,.39),new T.MeshBasicMaterial({map}));
    sign.position.set(x,y,z);
    sign.userData={glass:false,lightSource:false,estimated:true};
    root.add(sign);
  }
  const lifts=installLifts({T,root,plans,liftBanks,base,wall,plaque,zone(){},
    box:(x,y,z,w,h,d,c)=>part(c,x,y,z,w,h,d)});
  lifts.bind((x,z)=>solid(x,z,1.56,.13,-10,10));

  const inRoom=(r,x,z)=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d;
  const inside=(x,z)=>landings.some(r=>inRoom(r,x,z))||shaftRooms.some(r=>inRoom(r,x,z));
  return (room,orientation)=>{
    const {floorAt,mapAt,contains,dispose}=room;
    room.drop=landing-plans[0].y;
    if(!room.extendsRoom)room.dimensions={ceiling:9.2};
    room.contains=(u,v)=>inside(v,-u)||(contains?contains(u,v):Math.abs(v)<=4&&-u<=13);
    room.track=(u,v,feet,within)=>lifts.tick(v,-u,feet-base,within);
    room.floorAt=(u,v,feet=base)=>{
      if(!inside(v,-u))return floorAt(u,v,feet);
      const h=feet-base;
      const support=lifts.surface(v,-u,null,h)??circulation.surface(v,-u,h);
      return support==null?floorAt(u,v,feet):room.floor+support;
    };
    room.mapAt=(u,v,feet=base)=>{
      const shared={liftStops:lifts.stops,circulation};
      if(!inside(v,-u)){
        const siteMap=mapAt(u,v,feet);
        return siteMap&&{...siteMap,...shared};
      }
      const h=feet-base;
      const f=lifts.ridingFrom(v,-u)??plans.reduce((a,b)=>Math.abs(b.y-h)<Math.abs(a.y-h)?b:a);
      const r=f.rooms.find(a=>!a.planOnly&&inRoom(a,v,-u));
      return {...shared,plans,id:f.id,x:v,z:-u,name:'Doheny Memorial Library',orientation,
        room:r?.name||'Lift lobby',planAngle:Math.PI/2-yaw,outline:true,obstacles};
    };
    room.dispose=()=>{
      disposePassage?.();
      lifts.dispose();
      for(const mesh of root.children){
        mesh.dispose?.();mesh.geometry.dispose();mesh.material.map?.dispose();mesh.material.dispose();
      }
      root.removeFromParent();
      dispose();
    };
    return room;
  };
}
