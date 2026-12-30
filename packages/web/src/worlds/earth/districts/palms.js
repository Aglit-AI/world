import * as T from 'three';
import {makeRng} from '../../../core.js';
import {canopy} from './canopy.js';

// Called on individual mapped trees only. A nearby observation or a
// business name containing "palm" does not identify the tree at this point.
export function mappedPalm(tags){
  const type=[tags.genus,tags.species,tags['species:en'],tags.taxon,tags.leaf_type].join(' ');
  if(/\b(Washingtonia|Sabal|Livistona|Trachycarpus|Chamaerops|Brahea|fan palm)\b/i.test(type))return 'fanPalm';
  if(/\b(Phoenix|Cocos|Syagrus|Roystonea|Archontophoenix|date palm|feather palm)\b/i.test(type))return 'featherPalm';
  if(/\b(palm|Arecaceae)\b/i.test(type))return 'palm';
}

// One small atlas shared by all instances and levels. Cut the individual
// splits and pinnae into the leaf edge, keeping the midrib opaque at range.
export function palmPaint(){
  const can=document.createElement('canvas'),ctx=can.getContext('2d'),r=makeRng('palm');
  can.width=can.height=512;
  ctx.fillStyle='#997a58';ctx.fillRect(0,0,512,128);
  for(let j=0;j<4;j++){
    const y=j*32;
    for(let i=-1;i<14;i++){
      const x=40*i+(j%2)*20;
      ctx.fillStyle=r.pick(['#c99973','#ab896c','#bf9a75','#b08563']);
      ctx.beginPath();ctx.moveTo(x,y+3);ctx.lineTo(x+39,y+2);
      ctx.lineTo(x+29,y+25);ctx.lineTo(x+19,y+31);ctx.lineTo(x+8,y+25);ctx.fill();
      ctx.fillStyle='#d4b590';ctx.fillRect(x,y+3,36,2);
    }
  }
  for(let i=0;i<1450;i++){
    ctx.fillStyle=i%2?'#55362236':'#efd09e47';
    ctx.fillRect(r()*512,r()*116,.5+r(),r()*11);
  }
  // Fan leaf. Image space widens with the fan, so each narrow pleat
  // carries its own split tip and vein.
  for(let j=0;j<40;j++){
    const x=4+j*12.6,h=r.range(257,284);
    ctx.fillStyle=j%2?'#ddedaa':'#a2c683';
    ctx.beginPath();ctx.moveTo(x-.5,132);ctx.lineTo(x+13.4,132);
    ctx.lineTo(x+12.8,h-r.range(28,54));ctx.lineTo(x+7,h);ctx.lineTo(x,h-26);ctx.fill();
    ctx.fillStyle='#f5efb1';ctx.fillRect(x+6,133,1.2,h-138);
  }
  // Feather leaf. Uneven leaflets curve towards the tapered end.
  for(const sign of [-1,1])for(let i=0;i<39;i++){
    const x=15+11.8*i,h=sign*r.range(80,108);
    ctx.fillStyle=r.pick(['#deeba9','#b4d49a','#cbe19c','#a0c38a','#bad39b']);
    ctx.beginPath();ctx.moveTo(x-6,400);
    ctx.quadraticCurveTo(x-8,400+h*.62,x+26,400+h);
    ctx.quadraticCurveTo(x+10,400+h*.43,x+11,400);ctx.fill();
    ctx.strokeStyle='#f9f9c561';ctx.lineWidth=1.1;ctx.beginPath();ctx.moveTo(x,400);
    ctx.quadraticCurveTo(x,400+h*.54,x+24,400+h*.95);ctx.stroke();
  }
  ctx.fillStyle='#c2cc7d';ctx.fillRect(2,395,507,10);
  ctx.fillStyle='#f0edac';ctx.fillRect(2,396,507,3);
  const map=new T.CanvasTexture(can);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshLambertMaterial({map,vertexColors:true,alphaTest:.38,side:T.DoubleSide});
}

const tau=Math.PI*2;
const height=fan=>fan?7.9:6.3;
export function palmShape(fan,level){
  const pos=[],uv=[],rgb=[],indices=[];
  const h=height(fan),tint=new T.Color();
  function vertex(x,y,z,u,v,c,light=1){
    const i=pos.length/3;
    pos.push(x,y,z);uv.push(u/512,1-v/512);
    tint.set(c).multiplyScalar(light);rgb.push(tint.r,tint.g,tint.b);
    return i;
  }
  const quad=(a,b,c,d)=>indices.push(a,b,c,a,c,d);
  const sides=[18,12,7][level],rings=[16,10,5][level];
  // A flared foot, smooth taper, then the wider collar of old leaf bases.
  for(let j=0;j<=rings;j++){
    const t=j/rings,lift=t*h;
    const r=.223-.063*t+.159*(1-t)**18+.145*Math.exp(-(((t-.926)*18)**2));
    for(let i=0;i<=sides;i++){
      const a=tau*i/sides,u=r*(1+.036*Math.sin(5*a+t*8));
      const k=vertex(u*Math.cos(a),lift,u*Math.sin(a),4+504*i/sides,j%2?122:5,
        '#ffffff',.69+.46*Math.sin(t*Math.PI)+.24*t);
      if(i&&j)quad(k-sides-2,k-1,k,k-sides-1);
    }
  }
  // Older leaves hang low and young spears point skyward. Keep their
  // directions across LODs, thinning only the inner layers in the distance.
  for(let j=0;j<22;j++){
    if(level===2&&j%2||level===1&&j%4===3)continue;
    const a=2.4*j,c=Math.cos(a),s=Math.sin(a),t=j/21;
    const ripple=Math.sin(j*3.4);
    const reach=fan?2.56*(1-.76*t*t+.09*ripple):3.56*(1-.75*t*t-.42*(1-t)**5+.045*ripple);
    const lift=fan?3.9*t-1.59:4.95*t-2.05;
    const color=j<2?'#b39252':j<7?'#658d53':j<15?'#79a95e':'#abd97b';
    const point=(d,y,w,u,v,tone)=>vertex(d*c-s*w,h+y,d*s+c*w,u,v,color,tone);
    if(fan){
      const hub=reach*.45,up=lift*.54+.35;
      // Rolled stalk and a pleated blade, flaring from a narrow throat.
      const a=point(.05,-.21,-.052,5,6,1),b=point(.05,-.21,.052,5,6,1);
      const l=point(hub,up,-.04,10,8,1),r=point(hub,up,.04,10,8,1);
      quad(a,b,r,l);
      const folds=[16,10,5][level],layers=level?1:2;
      for(let n=0;n<=layers;n++)for(let i=0;i<=folds;i++){
        const q=n/layers,f=i*2/folds-1;
        const d=hub+q*(reach-hub)*(1-f*f*.44),w=f*(.04+.99*q);
        const y=up+(lift-up+.22)*q+q*(1-q)*.73-.38*q*f*f+q*(i%2?.071:0);
        const k=point(d,y,w,5+502*i/folds,134+148*q,(i%2?1.07:.87)*(.77+.31*q));
        if(i&&n)quad(k-folds-2,k-folds-1,k,k-1);
      }
    }else{
      const count=[12,7,4][level],twist=.19*Math.sin(j*2.13);
      for(let i=0;i<=count;i++){
        const u=i/count,d=reach*u,arch=-.19+lift*u+(5.9-3.2*t)*u*(1-u);
        const width=.035+.66*Math.sin(Math.PI*u)**.71;
        for(let k=-1;k<=1;k++){
          const side=Math.abs(k);
          const q=point(d+.21*side*width,arch+width*(k*twist*u-.42*side),k*width,7+496*u,400+k*106,
            (.74+.36*u)*(1-.12*side));
          if(i&&k>=0)quad(q-4,q-3,q,q-1);
        }
      }
    }
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  g.setIndex(indices);g.computeVertexNormals();
  return g;
}

// Reuse the existing tree distance bands and disposal hooks. Streaming
// drops the block's instance buffers while the two models stay resident.
export function palmBuilder(){
  const batches=canopy(),parts=new Map(),pending=new Map(),obj=new T.Object3D();
  let material;
  function add(x,y,z,yaw,size,h,fan,tone){
    if(!pending.has(fan))pending.set(fan,[]);
    obj.position.set(x,y,z);obj.rotation.y=yaw;obj.scale.set(size,size*h/height(fan),size);
    obj.updateMatrix();
    pending.get(fan).push([obj.matrix.clone(),tone<.34?'#dbe1ce':tone>.72?'#f5e8d4':'#e8efdf']);
  }
  function flush(parent){
    for(const [fan,rows] of pending){
      if(!parts.has(fan))parts.set(fan,[{lods:[0,1,2].map(n=>palmShape(fan,n)),material:material??=palmPaint()}]);
      batches.add(parent,fan?'fanPalm':'featherPalm',rows,parts.get(fan),{});
    }
    pending.clear();
  }
  return {follow:batches.follow,add,flush,discard:()=>pending.clear()};
}
