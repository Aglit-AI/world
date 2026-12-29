import * as T from 'three';
import {box as solid} from '../climb/solids.js';

// John Hodgins Engineering plaza. Proportions estimated from Ryan Tir's
// 2005 photograph. The outside is faceted but the bore is circular.
export function ironRing({x,z},ground,{quad,box,parent},store,offset){
  const grade=ground(x,z);
  const point=(u,h,v)=>[x+u,grade+h,z+v];
  function contact(w,d,lo,hi){
    if(store)store.add(solid(offset.x+x,offset.z+z,w/2,d/2,0,
      offset.y+grade+lo,offset.y+grade+hi,'wall'));
  }
  const layer=(h,r)=>[[-r,-r],[r,-r],[r,r],[-r,r]].map(([u,v])=>point(u,h,v));
  const width=h=>.49-.155*h;
  for(let row=0;row<3;row++){
    const lo=row?row*.45:-.12,hi=(row+1)*.45;
    const a=layer(lo,width(lo)),b=layer(hi-.004,width(hi));
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(a[j],a[i],b[i],b[j],['#343942','#292f38','#222833'][row]);
    }
    contact(2*width(lo),2*width(lo),lo,hi);
    if(row<2)box(...point(0,hi-.002,0),2*width(hi)-.004,.006,2*width(hi)-.004,0,'#11151c');
  }
  box(...point(0,1.35,0),.57,.012,.57,0,'#454b54');
  // Recessed bronze tablet facing the north walk.
  function plate(w,h,d,color){
    const p=(u,y)=>point(u,y,-width(y)-d);
    quad(p(w, .89-h),p(-w,.89-h),p(-w,.89+h),p(w,.89+h),color);
  }
  plate(.216,.168,.004,'#171820');
  plate(.205,.157,.009,'#a57b57');
  plate(.194,.146,.012,'#735447');
  for(const u of [-.095,.095])box(...point(u,1.37,0),.032,.04,.086,0,'#595c60');
  if(parent){
    const canvas=document.createElement('canvas');
    canvas.width=512;
    canvas.height=384;
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#735447';
    ctx.fillRect(0,0,512,384);
    ctx.textAlign='center';
    for(const [text,y,size] of [['THE IRON RING',181,49],['CLASS OF 2001',249,30]]){
      ctx.font='bold '+size+'px serif';
      ctx.fillStyle='#32251c';
      ctx.fillText(text,258,y+3);
      ctx.fillStyle='#ebc897';
      ctx.fillText(text,256,y);
    }
    const map=new T.CanvasTexture(canvas);
    map.colorSpace=T.SRGBColorSpace;
    const material=new T.MeshStandardMaterial({map,roughness:.68});
    const face=new T.PlaneGeometry(.38,.284);
    const plaque=new T.Mesh(face,material);
    plaque.rotation.order='YXZ';
    plaque.rotation.set(-Math.atan(.155),Math.PI,0);
    plaque.position.set(...point(0,.89,-width(.89)-.015));
    parent.add(plaque);
    face.addEventListener('dispose',()=>{map.dispose();material.dispose()});
  }
  const center=1.75;
  // Twelve planes with bevels on both lips. Subdivide each face to
  // preserve a smooth inner silhouette through the opening.
  function profile(i){
    const angle=(i-2)*Math.PI/24;
    const radius=.36/Math.cos((i%4-2)*Math.PI/24);
    return [[radius,-.064],[radius,.064],[radius-.009,.074],[.322,.074],
      [.314,.065],[.314,-.065],[.322,-.074],[radius-.009,-.074]]
      .map(([r,v])=>point(r*Math.sin(angle),center-r*Math.cos(angle),v));
  }
  const colors=['#b9c6d2','#eff6fa','#d8e3ef','#a5acbb','#8996a3','#cad4db','#e4ecf2','#fafcff'];
  for(let i=0;i<48;i++){
    const a=profile(i),b=profile(i+1);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      quad(a[j],b[j],b[k],a[k],colors[j]);
    }
  }
  contact(.74,.15,1.36,2.12);
}
