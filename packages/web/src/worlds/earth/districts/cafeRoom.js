import * as T from 'three';
import {roomFinish} from './roomFinish.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';
import {miniature} from './miniatures.js';

// V&A provides its own structural jambs and header. Other cafés build
// the matching clear opening here. Door leaves always belong to the host.
export function cafeRoom(origin,floor,site,yaw,name='Qualcomm Café',walkThrough=false){
  const group=new T.Group(),store=createStore(),kit=miniature();
  const {box:slab,rod,bead}=kit,[x,z]=site(0),y=origin.y+floor;
  group.name=name+' · Illustrative interior';
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  function solid(u,v,w,d,top=Infinity,lo=-Infinity){
    const [a,b]=site(u,v);
    store.add(box(origin.x+a,origin.z+b,w/2,d/2,yaw,y+lo,y+top,'smooth'));
  }
  const pine='#16534e',leaf='#46896a',oak='#b87443',walnut='#70422f',brass='#e6ac57';
  const cream='#fff1d5',iron='#263339',steel='#c2d0cb',glass='#9dc9ce',clay='#ba5738';
  // V&A shares the structural shell. Give the lining its own visible
  // faces and use flush boards instead of millimetre-high seam decals.
  const lining=walkThrough ? .025 : 0;
  if(walkThrough){
    for(let i=0;i<18;i++)slab(i%2?'#ddbb93':'#d5b18a',-5,-.1,-4.25+i*.5,10,.2,.5);
  }else{
    slab('#ddbb93',-5,-.1,0,10,.2,9);
  }
  slab(cream,-5,4.7-lining,0,10,.2,9);
  solid(-5,0,10,9,4.8,4.6);
  slab(pine,-10.1+lining,2.3,0,.2,4.6,9);
  solid(-10.1,0,.2,9);
  if(!walkThrough){
    const opening=2.4,head=2.76,wing=(9-opening)/2;
    for(const side of [-1,1]){
      const v=side*(opening+wing)/2;
      // The permanent storefront owns the glazing and its frame.
      solid(.1,v,.2,wing,4.6,0);
      slab(walnut,-.06,head/2,side*(opening/2+.05),.12,head,.1);
    }
    // Preserve the lintel contact without a second wall over the transom.
    solid(.1,0,.2,opening,4.6,head);
  }
  for(const s of [-1,1]){
    slab(cream,-5,2.3,s*(4.6-lining),10,4.6,.2);
    solid(-5,s*4.6,10,.2);
    slab(pine,-5,.53,s*4.46,10,1.06,.08);
    slab(oak,-5,1.07,s*4.42,10,.08,.16);
    for(const u of [-1.5,-3.7,-5.9]){
      slab(walnut,u,2.45,s*4.46,2.06,2.56,.08);
      slab(glass,u,2.45,s*4.4,1.9,2.4,.05);
      slab(cream,u,3.13,s*4.36,1.9,.055,.05);
      slab(cream,u,2.45,s*4.36,.055,2.4,.05);
    }
    slab(oak,-5,4.48,s*2.55,10,.24,.19);
  }
  slab('#966449',-1,.008,0,1.55,.012,2.3);

  // The centre aisle stays clear all the way from the mat to the till.
  for(const s of [-1,1]){
    const v=s*3.03;
    slab(walnut,-3.68,.2,s*4,4.78,.4,.78);
    slab(clay,-3.68,.44,s*4,4.78,.1,.78);
    slab(clay,-3.68,.78,s*4.31,4.78,.65,.16);
    solid(-3.68,s*4,4.78,.78,.49);
    for(const u of [-2.45,-4.92]){
      rod(iron,[u,0,v],[u,.05,v],.32);
      rod(iron,[u,.05,v],[u,.69,v],.065);
      slab(oak,u,.705,v,1.18,.07,.91);
      solid(u,v,1.18,.91,.74);
      rod(cream,[u,.74,v],[u,.88,v],.083);
      rod(walnut,[u,.88,v],[u,.885,v],.067);
      const a=u+.37,b=v+s*.22;
      rod(clay,[a,.74,b],[a,.94,b],.103);
      bead(leaf,a,.99,b,.16,.17,.16);
    }
  }

  // Fluted oak counter with a pale stone worktop and brass foot rail.
  slab(walnut,-7.43,.5,-.36,.92,1,5.92);
  for(let i=-19;i<=19;i++)slab(oak,-6.94,.54,-.36+i*.15,.085,.88,.114);
  slab(brass,-6.88,.12,-.36,.055,.06,5.92);
  slab(cream,-7.43,1.045,-.36,1.13,.09,6.1);
  solid(-7.43,-.36,1.13,6.1,1.09);
  slab(iron,-7.21,1.2,0,.21,.22,.22);
  slab(iron,-7.17,1.38,0,.07,.31,.48,0,0,-.16);
  slab('#6eb9b0',-7.128,1.38,0,.02,.255,.42,0,0,-.16);

  // Espresso machine, twin group heads, demitasses and grinder.
  slab(steel,-7.51,1.15,-1.57,.72,.12,1.35);
  slab(iron,-7.75,1.4,-1.57,.23,.48,1.35);
  slab(clay,-7.49,1.64,-1.57,.76,.25,1.4);
  slab(steel,-7.49,1.79,-1.57,.78,.05,1.42);
  for(const v of [-1.89,-1.25]){
    rod(steel,[-7.37,1.43,v],[-7.37,1.52,v],.09);
    rod(iron,[-7.37,1.46,v],[-7.06,1.46,v+.06],.028);
    rod(cream,[-7.37,1.21,v],[-7.37,1.34,v],.085);
    rod(cream,[-7.13,1.64,v],[-7.09,1.64,v],.065);
    rod(cream,[-7.54,1.815,v],[-7.54,1.98,v],.1);
  }
  rod(iron,[-7.45,1.09,-2.64],[-7.45,1.54,-2.64],.16);
  rod(walnut,[-7.45,1.54,-2.64],[-7.45,1.85,-2.64],.19);
  rod(steel,[-7.45,1.85,-2.64],[-7.45,1.89,-2.64],.2);
  for(const h of [1.42,2.06]){
    slab(oak,-9.81,h,0,.38,.075,6.5);
    for(let j=-7;j<=7;j++){
      slab(j%2?cream:clay,-9.79,h+.21,j*.39,.17,.34,.24);
      slab(brass,-9.69,h+.22,j*.39,.025,.09,.14);
    }
  }
  for(const v of [-2.55,0,2.55]){
    rod(iron,[-7.18,4.6,v],[-7.18,3.02,v],.018);
    rod(brass,[-7.18,2.81,v],[-7.18,3.07,v],.32,true);
    bead('#fff3bb',-7.18,2.79,v,.17,.14,.17);
  }

  // Reserve a white texel for all solid colours. The two lettering panels
  // share that same material, vertex buffer and draw with the furniture.
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=192;
  const ctx=canvas.getContext('2d');
  ctx.fillStyle='#fff';ctx.fillRect(0,0,512,192);
  ctx.fillStyle='#103935';ctx.fillRect(0,0,512,96);
  ctx.fillStyle='#08754a';ctx.fillRect(0,96,256,96);
  ctx.textAlign='center';ctx.textBaseline='middle';
  ctx.font='bold 58px Georgia, serif';ctx.fillStyle=cream;
  ctx.fillText(name,256,48,482);
  ctx.font='bold 70px sans-serif';ctx.fillStyle='#fff';
  ctx.fillText('EXIT',128,146,228);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  const mesh=kit.mesh(group),g=mesh.geometry;
  const pos=Array.from(g.attributes.position.array),colors=Array.from(g.attributes.color.array);
  const indices=Array.from(g.index.array),uv=[];
  for(let i=0;i<pos.length/3;i++)uv.push(.85,.25);
  function panel(u,h,w,d,side,right,bottom){
    const start=pos.length/3;
    for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
      pos.push(u,h+(b-.5)*d,side*(.5-a)*w);
      colors.push(1,1,1);uv.push(.005+a*(right-.01),bottom+.01+b*.48);
    }
    indices.push(start,start+1,start+2,start,start+2,start+3);
  }
  panel(-9.96+lining,3.13,4.65,.87,1,1,.5);
  panel(-.1,3.09,1.45,.54,-1,.5,0);
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.deleteAttribute('normal');g.computeVertexNormals();
  // Preserve the lettering UVs on the emissive map. The shared floor
  // finish provides the board joints without a second coplanar layer.
  roomFinish(mesh.material,'lettering');
  mesh.material.emissive.setHex(0xffffff);
  mesh.material.emissiveMap=map;
  mesh.material.emissiveIntensity=.055;
  return {group,store,floor,till:site(-7.17,0),solids:createSolids([store]),dispose(){
    group.removeFromParent();
    g.dispose();mesh.material.dispose();map.dispose();
  }};
}
