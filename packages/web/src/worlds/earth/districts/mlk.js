import {sheet as glazedSheet} from './glazing.js';
import {storeSite,storeYaw,mountPair,salesFloor} from './mlkEntries.js';
import {LANTERN} from '../../../characters/look/palette.js';
import {unionDoor} from './mlkPlan.js';
import * as T from 'three';
import {box} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';
import {eshleman} from './eshleman.js';
import {unionX,unionZ,unionYaw,unionSite,unionRim,within} from './sproulFootprints.js';

// F2 northeast tenant. Exterior doors only per the Student Union retail
// directory. Fit the northern opening on the plan to the first clear bay.
export const amazonDoor=.9+7.25/2;
export const amazonSite=(u,v=0)=>unionSite(u,amazonDoor+v);
export const amazonName='Amazon Hub Locker+';
// Arrive on the walk, looking at the doors. MLK's main entrance is at the
// Upper Sproul level. The store also has a frontage facing Bancroft.
export const lowerSproulStops=[
  ['MLK Student Union',...unionSite(12,unionDoor),...unionSite(0,unionDoor)],
  ['MLK lobby · Upper Sproul',...unionSite(4,unionDoor),...unionSite(0,unionDoor)],
  [amazonName,...amazonSite(6),...amazonSite(0)],
  ['Cal Student Store',...storeSite(8),...storeSite(0)],
  ['Eshleman Hall',...unionSite(-86,35),...unionSite(-86,52)],
  ['Lower Sproul Garage',...unionSite(-136.5,78),...unionSite(-136.5,56)],
  ['Lower Sproul Plaza',...unionSite(-66,14),...unionSite(-84,39)]
];
const sand='#d3c7af',ivory='#ebe1c9',concrete='#aeaa9f',metal='#485863',navy='#193559',gold='#f2ba42';

// Lettering only. Never use the sign atlas to represent glass or stock.
function facade(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=256;
  const ctx=canvas.getContext('2d');
  const rect=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  for(const [i,text] of ['MARTIN LUTHER KING JR. STUDENT UNION','Cal Student Store','ESHLEMAN HALL'].entries()){
    rect(i===1?navy:sand,0,i*80,1024,80);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=i===1?'bold 64px Georgia, serif':'bold 54px Arial, sans-serif';
    ctx.fillStyle=i===1?gold:'#39424a';ctx.fillText(text,512,42+i*80,989);
    if(i===1)rect(gold,0,155,1024,4);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=2;texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function buildingSolid(store,ring,origin,top,entries){
  const rim=ring.map(([u,v])=>{
    const [x,z]=unionSite(u,v);
    return [origin.x+x,origin.z+z];
  });
  const xs=rim.map(p=>p[0]),zs=rim.map(p=>p[1]);
  const l=Math.min(...xs),r=Math.max(...xs),n=Math.min(...zs),s=Math.max(...zs);
  function boundary(x,z){
    let best=Infinity,edge;
    for(let i=0,j=rim.length-1;i<rim.length;j=i++){
      const [a,b]=rim[j],dx=rim[i][0]-a,dz=rim[i][1]-b,d=dx*dx+dz*dz;
      const t=Math.min(1,Math.max(0,((x-a)*dx+(z-b)*dz)/d));
      const u=a+dx*t,v=b+dz*t,k=(x-u)**2+(z-v)**2;
      if(k<best){best=k;edge={x:u,z:v,nx:-dz/Math.sqrt(d),nz:dx/Math.sqrt(d)}}
    }
    return edge;
  }
  for(const door of entries){
    const [x,z]=door.site(-.65);
    store.add(box(origin.x+x,origin.z+z,.65,1.2,door.yaw,origin.y+door.floor+2.76,origin.y+top,'roof'));
  }
  store.add(box((l+r)/2,(n+s)/2,(r-l)/2,(s-n)/2,0,-Infinity,origin.y+top,'roof',
    {footprint:(x,z)=>{
      if(!within(rim,x,z))return false;
      for(const door of entries){
        const dx=x-door.x,dz=z-door.z,u=dx*door.c-dz*door.s;
        if(u>=-1.3&&u<=.02&&Math.abs(dx*door.s+dz*door.c)<1.2)return false;
      }
      return true;
    },boundary}));
}

export function lowerSproul(root,ground,origin,store){
  const group=new T.Group(),kit=miniature(),pos=[],uv=[],indices=[];
  const base=ground(...unionSite(-68,31));
  const lobbySite=(u,v=0)=>unionSite(u,unionDoor+v);
  const entries=[['mlk-lobby',lobbySite,unionYaw],['mlk-amazon',amazonSite,unionYaw],['mlk-store',storeSite,storeYaw]].map(([id,site,yaw])=>{
    const [x,z]=site(0),floor=ground(x,z,true);
    const pair=mountPair(root,store,origin,id,site,yaw,floor);
    return Object.assign(pair,{x:origin.x+x,z:origin.z+z,c:Math.cos(yaw),s:Math.sin(yaw)});
  });
  salesFloor(root,entries[2],origin);
  const up=entries[0].floor-base;
  const glints=miniature(),parts=[];
  function pane(id,point){
    parts.push({id,first:parts.length*6,count:6,collision:'solid'});
    glints.surface(1,1,(i,j)=>[...point(i,j),0x99b7bf],false);
  }
  group.name='MLK Student Union • Cal Student Store • Eshleman Hall';
  group.position.set(unionX,base,unionZ);group.rotation.y=unionYaw;
  const y0=origin.y+base;
  function slab(col,x,y,z,w,h,d,collide=false){
    kit.box(col,x,y,z,w,h,d);
    if(!collide)return;
    const [a,b]=unionSite(x,z);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,unionYaw,y0+y-h/2,y0+y+h/2,'wall'));
  }
  function sheet(a,b,u,v,y,h,row){
    const t=row*80,k=pos.length/3;
    const low=1-(t+78)/256,high=1-(t+2)/256;
    pos.push(a,y,b,u,y,v,u,y+h,v,a,y+h,b);
    uv.push(.002,low,.998,low,.998,high,.002,high);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function shell(ring,floors,esh){
    const top=floors.at(-1);
    buildingSolid(store,ring,origin,base+top,esh?[]:entries);
    const contour=ring.map(([u,v])=>new T.Vector2(u,v));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[])){
      // Carry the same perimeter through the upper spandrels. The roof
      // and upper floor plates are visible through real glazing. Leave the
      // double-height lobby, mezzanine and pickup void to their owners.
      for(let f=esh?1:3;f<floors.length;f++){
        const level=floors[f],h=level===top?top:level-.29;
        const k=pos.length/3;
        for(const n of [a,c,b,a,b,c]){
          pos.push(ring[n][0],h,ring[n][1]);uv.push(.009,.98);
        }
        indices.push(k,k+1,k+2,k+3,k+4,k+5);
      }
    }
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[j],[u,v]=ring[i],dx=u-a,dz=v-b,w=Math.hypot(dx,dz);
      const c=dx/w,s=dz/w,angle=Math.atan2(-dz,dx);
      function beam(color,t,y,d,width,h,depth){
        kit.box(color,a+t*c-s*d,y,b+t*s+c*d,width,h,depth,0,angle);
      }
      const east=!esh&&i===0,south=!esh&&i===11;
      const cuts=east?[[w-unionDoor,up],[w-amazonDoor,entries[1].floor-base]]:
        south?[[w/2,entries[2].floor-base]]:[];
      // Cut the foot, belt courses and curtain wall from the same sill data.
      const spans=(lo,hi,draw)=>{
        let start=0;
        for(const [mid,h] of cuts){
          const end=mid-1.2;
          draw(start,end,lo,hi);
          if(lo<h)draw(end,end+2.4,lo,Math.min(h,hi));
          if(hi>h+2.76)draw(end,end+2.4,Math.max(lo,h+2.76),hi);
          start=end+2.4;
        }
        draw(start,w,lo,hi);
      };
      function band(lo,hi,color,p,d){
        spans(lo,hi,(l,r,y,t)=>beam(color,(l+r)/2,(y+t)/2,p,r-l,t-y,d));
      }
      band(-6,0,concrete,-.18,.36);
      for(let f=1;f<floors.length;f++){
        const y=floors[f-1],h=floors[f]-y,cap=y+h-.72;
        if(cap<=y)continue;
        spans(y,cap,(l,r,lo,hi)=>{
          if(hi-lo<.055||r-l<.055)return;
          const n=Math.max(1,Math.round((r-l)/1.62)),bay=(r-l)/n;
          for(let k=0;k<n;k++){
            const t=l+k*bay;
            beam(metal,t+.025,(lo+hi)/2,0,.05,hi-lo,.105);
            pane((esh?'eshleman':'mlk')+'/'+i+'/'+f+'/'+parts.length,
              (j,m)=>[a+(t+.05+j*(bay-.05))*c,lo+m*(hi-lo),b+(t+.05+j*(bay-.05))*s]);
          }
          if(hi-lo>2.65)beam(metal,(l+r)/2,hi-.63,0,r-l,.06,.11);
        });
        // Double-height entry bay has no cross-floor spandrel through its glazing.
        if(east&&f===2){
          for(const [l,r] of [[0,w-unionDoor-9],[w-unionDoor+9,w]])
            beam(sand,(l+r)/2,cap+.36,.07,r-l,.72,.38);
          beam(metal,w-unionDoor,cap+.36,0,18,.07,.12);
          pane('mlk/clerestory',(j,m)=>[0,cap+m*.72,unionDoor-9+j*18]);
        }else{
          band(cap,cap+.13,metal,.075,.35);
          band(cap+.13,y+h,f%2&&esh?ivory:sand,.07,.38);
        }
      }
      beam(ivory,w/2,top-.1,.17,w+.19,.23,.73);
      const bays=Math.max(1,Math.round(w/(esh?4.5:7.3)));
      for(let n=0;n<bays;n++){
        const x=w*n/bays;
        if(cuts.some(([mid])=>Math.abs(mid-x)<1.55))continue;
        beam(esh?ivory:concrete,x,top*.5,.15,esh?.26:.51,top,.54);
        if(esh&&w>6){
          for(let k=1;k<4;k++)beam(k===2?'#bd926c':sand,x+k*w/(4*bays),top*.5+2.24,.32,
            .14,top-4.72,k===2?.78:.51);
        }
      }
    }
  }
  shell(unionRim,[0,up,up+4.5,up+9.8,up+15.6,up+19.3],false);
  eshleman(root,origin,store,base,ground);

  // Upper Sproul portico and Pauley Ballroom over the two-storey lobby.
  const canopy=up+4.65;
  slab(sand,1.1,canopy,30,3.46,.9,60.46,true);
  slab(ivory,1.19,canopy+.48,30,3.62,.11,60.52);
  slab('#9c7352',1.29,canopy-.48,30,2.97,.1,60.21);
  for(let i=0;i<9;i++){
    const v=.9+7.25*i;
    slab(ivory,1.82,canopy/2,v,.64,canopy,.65,true);
    slab(concrete,1.82,canopy-.64,v,.84,.48,.92);
    slab(sand,.42,up+11.95,v,.93,13.65,.7);
  }
  sheet(2.852,49.7,2.852,25.7,canopy-.395,.8,0);
  // Berkeley ODAC, Sproul-side entrance. Suspended globes sit between
  // columns, clear of both the opening and the stair glazing.
  for(const v of [unionDoor-2.2,unionDoor+2.2]){
    kit.rod(metal,[1.42,canopy-.52,v],[1.42,up+3.39,v],.023);
    kit.bead(LANTERN,1.42,up+3.22,v,.18);
    kit.rod(metal,[1.42,up+3.02,v],[1.42,up+3.07,v],.065);
  }
  sheet(.48,58.2,.48,49.8,up+3.18,.94,1);
  sheet(-23.1,69.93,-8.6,69.83,3.47,1.1,1);
  slab(sand,-15.9,4.78,70.2,16,.31,2.39,true);
  slab(concrete,-23,up+19.89,26,32,1.18,34,true);
  slab(ivory,-23,up+20.51,26,32.37,.14,34.42);
  // A suspended walk spans the gap. Leave the pedestrian route below open.
  slab(concrete,-50.1,4.33,56.3,20.48,.43,3.62,true);
  for(const v of [54.56,58.04]){
    slab(metal,-50.1,5.62,v,20.51,.11,.11);
    pane('mlk/bridge/'+v,(i,j)=>[-60.34+i*20.48,4.57+j*.84,v]);
    for(let i=0;i<=10;i++)slab(metal,-60.1+i*2,5.05,v,.091,1.11,.09);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const material=new T.MeshLambertMaterial({map:facade()});
  const glass=new T.Mesh(geo,material);glass.receiveShadow=true;
  glass.name='Lower Sproul lettering and roofs';
  group.add(glass);kit.mesh(group);
  const glazing=glazedSheet(glints,group,parts);
  glazing.userData.glazing.evidence='OSM 24025428, 417682513 · estimated curtain wall';
  root.add(group);
}
