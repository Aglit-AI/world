// Smithsonian Deep Time scenes 19 and 22, American mastodon composite.
// Original study after the side and end views. No panorama pixels used.
// Local X runs from pelvis to tusk tips. The deck top is the bone datum.
import {t} from '../../../i18n.js';
import * as T from 'three';
import {miniature} from './miniatures.js';

function tag(mesh,id,glass=false){
  mesh.name='deep-time/ice/'+id;
  Object.assign(mesh.userData,{componentId:mesh.name,revision:6,glass,lightSource:false});
  return mesh;
}

function skeleton(group){
  const bones=miniature(true),{bead,rod}=bones;
  const umber=0x573421,ridge=0x955d36,dark=0x321f19,iron=0x332f2b;
  function shaft(a,b,r){
    rod(umber,a,b,r,true);
    bead(ridge,...a,r*1.22,r,r*1.18);
    bead(umber,...b,r*1.26,r,r*1.14);
  }
  function arc(points,r,ink){
    const path=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)));
    const pts=path.getPoints(16);
    for(let i=1;i<pts.length;i++)rod(ink,pts[i-1].toArray(),pts[i].toArray(),r(i/16));
  }
  const back=t=>[-2.06+2.94*t,2.12+.36*Math.sin(2.68*t)-.18*t,0];
  for(let i=0;i<=28;i++){
    const t=i/28,[x,y]=back(t);
    bead(i%3?umber:ridge,x,y,0,.088,.094,.115);
    rod(umber,[x,y,0],[x-.09,y+.14+.31*Math.exp(-42*(t-.71)**2),0],.037,true);
  }
  arc([[-2,2.12,0],[-2.29,1.77,0],[-2.32,1.19,.06]],t=>.05-.034*t,umber);
  for(const s of [-1,1]){
    // Rib pairs narrow at either end of the barrel.
    for(let i=0;i<18;i++){
      const [x,y]=back(.19+i*.036),k=.54+.46*Math.sin(Math.PI*i/19);
      arc([[x,y,s*.08],[x-.14,y-.18,s*.48*k],[x-.27,y-.66*k,s*.63*k],
        [x-.23,y-1.15*k,s*.27*k]],t=>.025-.009*t,i%3?umber:ridge);
    }
    bead(umber,-1.79,2.01,s*.35,.33,.29,.16);
    bead(dark,-1.77,1.99,s*.49,.14,.12,.035);
    shaft([.03,2.45,s*.46],[.48,1.8,s*.45],.112);
    bead(ridge,.12,2.24,s*.45,.21,.24,.054);
    // Stagger the feet and articulate both knees and elbows.
    for(const fore of [false,true]){
      const u=fore?.48:-1.78,z=s*.38,heel=u+(fore?-.07:.04)+s*(fore?.13:-.17);
      const joint=[u+(fore?-.27:.22),fore?1.15:.96,z];
      shaft([u,fore?1.82:1.93,z],joint,fore?.105:.126);
      shaft(joint,[heel,.28,z],.084);
      shaft([joint[0]-.1,joint[1],z],[heel-.08,.31,z],.042);
      bead(umber,heel,.21,z,.15,.093,.128);
      for(let j=-2;j<=2;j++){
        const foot=[heel+.17-Math.abs(j)*.027,.057,z+j*.068];
        shaft([heel,.19,z+j*.04],foot,.036);
        bead(ridge,...foot,.069,.055,.037);
      }
    }
    shaft([.92,2.22,s*.18],[1.12,1.81,s*.17],.063);
    shaft([1.12,1.81,s*.17],[1.59,1.82,s*.11],.058);
    bead(dark,1.21,2.33,s*.31,.122,.115,.052);
    arc([[1.36,2.11,s*.21],[1.81,1.95,s*.29],[2.56,1.86,s*.43],
      [3.06,2.08,s*.48],[3.32,2.48,s*.46]],t=>.123*(1-t)+.009,0xbf9060);
  }
  bead(umber,1.12,2.34,0,.474,.432,.347);
  bead(ridge,1.38,2.18,0,.32,.22,.31);
  bead(dark,1.58,2.3,0,.087,.14,.17);
  for(const x of [-1.79,.46,1.19])rod(iron,[x,0,0],[x,2.21,0],.024);
  return tag(bones.mesh(group),'skeleton');
}

export function mastodonFigure(){
  const obj=skeleton(new T.Group());
  obj.removeFromParent();
  return {obj,free(){obj.geometry.dispose();obj.material.dispose()}};
}

export function iceAge(group,barrier,x,z,ice){
  const bay=new T.Group();
  bay.position.set(x,0,z);
  group.add(bay);
  const {baseW:w,baseD:d}=ice;
  barrier(x,z,w,d,0,-.05,3.72);
  function panel(id,color,y,width,height,depth,style={},offset=0){
    const m=tag(new T.Mesh(new T.BoxGeometry(width,height,depth),
      new T.MeshStandardMaterial({color,...style})),id,!!style.transparent);
    m.position.set(0,y,offset);
    bay.add(m);
    return m;
  }
  panel('kick',0x776454,.11,w-.1,.22,d-.1,{metalness:.6,roughness:.36});
  panel('base',0x847e79,.44,w-.02,.44,d-.04);
  panel('stone',0xe4dfd4,.7,w,.08,d);
  const stand=new T.Group();
  stand.position.y=.74;
  bay.add(stand);
  skeleton(stand);
  for(const side of [-1,1]){
    const face=side>0?'south':'north';
    const glass=panel(face+'-glass',0xb7e3e3,1.025,w-.04,.57,.014,
      {transparent:true,opacity:.16,depthWrite:false,roughness:.18},side*(d/2-.016));
    glass.renderOrder=1;
    panel(face+'-rail',0x575451,1.31,w,.022,.03,{},side*(d/2-.016));
    const c=document.createElement('canvas');
    c.width=1024;c.height=224;
    const ctx=c.getContext('2d');
    ctx.fillStyle='#17353a';ctx.fillRect(0,0,1024,224);
    ctx.fillStyle='#f8e9ca';ctx.font='bold 74px sans-serif';
    ctx.fillText(t('museum.mastodon',ice.label),42,93,936);
    ctx.fillStyle='#e7b975';ctx.font='italic 44px serif';
    ctx.fillText('Mammut americanum   ·   '+t('museum.mastodon.mount','Composite skeleton'),46,170,930);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    const sign=panel(face+'-label',0xffffff,.44,1.92,.42,.015,{map},side*(d/2-.008));
    if(side<0)sign.rotation.y=Math.PI;
  }
}
