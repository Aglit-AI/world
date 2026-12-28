import {LANTERN} from '../anime/look/palette.js';
import {unionDoor} from './mlkPlan.js';
import * as T from 'three';
import {box} from '../climb/solids.js';
import {miniature} from './miniatures.js';
import {unionX,unionZ,unionYaw,unionSite,unionRim,eshlemanRim,within} from './sproulFootprints.js';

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
  ['Cal Student Store',...unionSite(10,54),...unionSite(0,54)],
  ['Eshleman Hall',...unionSite(-86,35),...unionSite(-86,50.2)],
  ['Lower Sproul Plaza',...unionSite(-66,14),...unionSite(-84,39)]
];
const sand='#d3c7af',ivory='#ebe1c9',concrete='#aeaa9f',metal='#485863',navy='#193559',gold='#f2ba42';

// The lettering, bookstore, reflected glazing and clerestory lights all
// share a single mipmapped sheet. No per-window materials or lights.
function facade(){
  const canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d');
  const rect=(col,x,y,w,h)=>{ctx.fillStyle=col;ctx.fillRect(x,y,w,h)};
  for(const [i,text] of ['MARTIN LUTHER KING JR. STUDENT UNION','Cal Student Store','ESHLEMAN HALL'].entries()){
    rect(i===1?navy:sand,0,i*80,1024,80);
    ctx.textAlign='center';ctx.textBaseline='middle';
    ctx.font=i===1?'bold 64px Georgia, serif':'bold 54px Arial, sans-serif';
    ctx.fillStyle=i===1?gold:'#39424a';ctx.fillText(text,512,42+i*80,989);
    if(i===1)rect(gold,0,155,1024,4);
  }
  for(let row=0;row<2;row++){
    const y=240+row*136;
    const pane=ctx.createLinearGradient(0,y,0,y+136);
    pane.addColorStop(0,'#416178');pane.addColorStop(.53,'#8baeb9');
    pane.addColorStop(.56,'#537976');pane.addColorStop(1,'#213948');
    rect(pane,0,y,1024,136);
    for(let i=0;i<12;i++){
      const x=i*1024/12;
      if(i===3||i===9)rect('#e3c695',x,y+8,85,109);
      if(row){
        rect('#203750',x,y+32,86,104);
        // Blue and gold apparel and book spines behind the shop glazing.
        if(i%3){
          rect(i%2?gold:'#436599',x+22,y+52,43,54);
          rect(i%2?gold:'#436599',x+11,y+54,64,19);
          rect('#213849',x+35,y+51,16,6);
          rect(ivory,x+31,y+72,25,5);
        }else for(let k=0;k<8;k++){
          const h=22+((k*17+i)%29);
          rect([sand,gold,'#ad6955','#5588a9'][k%4],x+6+k*9,y+111-h,8,h);
        }
        rect(sand,x,y+110,85,5);
      }
      rect('#14283832',x,y,85,11+i%4*7);
      ctx.fillStyle='#d3f1f52b';ctx.beginPath();
      ctx.moveTo(x+56,y);ctx.lineTo(x+78,y);ctx.lineTo(x+24,y+136);ctx.lineTo(x+2,y+136);ctx.fill();
      rect('#263847',x,y,6,136);rect('#adb9b5',x+5,y,2,136);
    }
    rect('#394952',0,y,1024,6);rect('#334550',0,y+129,1024,7);
    rect('#374851',0,y+34,1024,4);
  }
  const texture=new T.CanvasTexture(canvas);
  texture.anisotropy=2;texture.colorSpace=T.SRGBColorSpace;
  return texture;
}

function buildingSolid(store,ring,origin,top){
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
  store.add(box((l+r)/2,(n+s)/2,(r-l)/2,(s-n)/2,0,-Infinity,origin.y+top,'roof',
    {footprint:(x,z)=>within(rim,x,z),boundary}));
}

export function lowerSproul(root,ground,origin,store){
  const group=new T.Group(),kit=miniature(),pos=[],uv=[],indices=[];
  const base=ground(...unionSite(-68,31));
  const up=ground(...unionSite(1,unionDoor))-base;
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
    const t=row<3?row*80:240+(row-3)*136,k=pos.length/3;
    const low=1-(t+(row<3?78:134))/512,high=1-(t+2)/512;
    pos.push(a,y,b,u,y,v,u,y+h,v,a,y+h,b);
    uv.push(.002,low,.998,low,.998,high,.002,high);
    indices.push(k,k+1,k+2,k,k+2,k+3);
  }
  function shell(ring,floors,esh){
    const top=floors.at(-1);
    buildingSolid(store,ring,origin,base+top);
    const contour=ring.map(([u,v])=>new T.Vector2(u,v));
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[])){
      const k=pos.length/3;
      for(const n of [a,c,b]){pos.push(ring[n][0],top,ring[n][1]);uv.push(.009,.98)}
      indices.push(k,k+1,k+2);
    }
    for(let i=0,j=ring.length-1;i<ring.length;j=i++){
      const [a,b]=ring[j],[u,v]=ring[i],dx=u-a,dz=v-b,w=Math.hypot(dx,dz);
      const c=dx/w,s=dz/w,angle=Math.atan2(-dz,dx);
      function beam(color,t,y,d,width,h,depth){
        kit.box(color,a+t*c-s*d,y,b+t*s+c*d,width,h,depth,0,angle);
      }
      beam(concrete,w/2,-3,-.18,w+.04,6.12,.37);
      const count=Math.max(1,Math.round(w/14));
      for(let f=1;f<floors.length;f++){
        const y=floors[f-1],h=floors[f]-y;
        for(let n=0;n<count;n++){
          const t=n/count,q=(n+1)/count;
          const shop=!esh&&(f===1&&b>50||f===2&&a===0&&b+dz*t>50);
          sheet(a+dx*t,b+dz*t,a+dx*q,b+dz*q,y,h,shop?4:3);
        }
        beam(f%2&&esh?ivory:sand,w/2,y+h-.29,.07,w+.04,.59,.38);
        if(w>6)beam(metal,w/2,y+h-.65,.075,w,.13,.35);
      }
      beam(ivory,w/2,top-.1,.17,w+.19,.23,.73);
      const bays=Math.max(1,Math.round(w/(esh?4.5:7.3)));
      for(let n=0;n<bays;n++){
        const x=w*n/bays;
        beam(esh?ivory:concrete,x,top*.5,.15,esh?.26:.51,top,.54);
        if(esh&&w>6){
          for(let k=1;k<4;k++)beam(k===2?'#bd926c':sand,x+k*w/(4*bays),top*.5+2.24,.32,
            .14,top-4.72,k===2?.78:.51);
        }
      }
    }
  }
  shell(unionRim,[0,up,up+4.5,up+9.8,up+15.6,up+19.3],false);
  shell(eshlemanRim,[0,4.51,8.41,12.31,16.21,20.11],true);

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
  for(const v of [amazonDoor,unionDoor,54]){
    const sill=ground(...unionSite(.5,v))-base;
    slab(metal,.17,sill+1.55,v,.27,3.19,4.33);
    for(const k of [-1,1]){
      slab('#375971',.332,sill+1.48,v+k*1.02,.072,2.88,1.95);
      slab(ivory,.409,sill+1.14,v+k*.18,.09,.92,.047);
    }
  }
  sheet(.48,58.2,.48,49.8,up+3.18,.94,1);
  sheet(-23.1,69.93,-8.6,69.83,3.47,1.1,1);
  slab(sand,-15.9,4.78,70.2,16,.31,2.39,true);
  slab(concrete,-23,up+19.89,26,32,1.18,34,true);
  slab(ivory,-23,up+20.51,26,32.37,.14,34.42);
  // Lower Sproul's projecting terraces and light screens frame the hall.
  for(const h of [4.35,8.27,12.17,16.07]){
    slab(ivory,-86,h,49.45,14.3,.31,2.41,true);
    slab(metal,-86,h+1.04,48.33,14.4,.081,.11);
    for(let n=0;n<=7;n++)slab(metal,-93+n*2,h+.56,48.33,.071,1.04,.07);
  }
  slab(sand,-86,3.83,48.33,14.14,.93,.25);
  sheet(-79.02,48.176,-92.98,48.176,3.41,.84,2);
  for(const x of [-92.5,-79.5])slab(ivory,x,2.12,48.79,.59,4.38,.56,true);
  slab(metal,-86,1.57,49.99,5,3.16,.45);
  for(const k of [-1,1]){
    slab('#396078',-86+k*1.19,1.53,49.735,2.26,2.96,.075);
    slab(ivory,-86+k*.15,1.14,49.65,.06,.93,.1);
  }
  // A suspended walk spans the gap. Leave the pedestrian route below open.
  slab(concrete,-50.1,4.33,56.3,20.48,.43,3.62,true);
  for(const v of [54.56,58.04]){
    slab(metal,-50.1,5.62,v,20.51,.11,.11);
    slab('#829ea3',-50.1,4.99,v,20.48,.84,.084);
    for(let i=0;i<=10;i++)slab(metal,-60.1+i*2,5.05,v,.091,1.11,.09);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.setIndex(indices);geo.computeVertexNormals();
  const material=new T.MeshLambertMaterial({map:facade()});
  const glass=new T.Mesh(geo,material);glass.receiveShadow=true;
  group.add(glass);kit.mesh(group);root.add(group);
}
