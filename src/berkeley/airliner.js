import * as T from 'three';

import {identity,drawLivery} from './airlinePaint.js';
export const airline=p=>identity(p).label;

// Approximate length, span and fuselage width in metres. The live type
// selects the geometry independently of who sells or operates the flight.
const dimensions={
  E170:[29.9,26,3],E75L:[31.68,28.65,3],E75S:[31.68,26,3],E190:[36.2,28.7,3],
  E195:[38.7,28.7,3],E290:[36.2,33.7,3],E295:[41.5,35.1,3],
  CRJ2:[26.8,21.2,2.7],CRJ7:[32.5,23.2,2.7],CRJ9:[36.4,24.9,2.7],CRJX:[39.1,26.2,2.7],
  BCS1:[35,35.1,3.5],BCS3:[38.7,35.1,3.5],
  A318:[31.4,34.1,3.95],A319:[33.84,34.1,3.95],A19N:[33.84,35.8,3.95],
  A320:[37.6,34.1,3.95],A20N:[37.6,35.8,3.95],A321:[44.51,35.8,3.95],A21N:[44.51,35.8,3.95],
  B737:[33.6,35.8,3.76],B738:[39.5,35.8,3.76],B38M:[39.5,35.9,3.76],
  B739:[42.1,35.8,3.76],B39M:[42.2,35.9,3.76],B3XM:[43.8,35.9,3.76],
  B752:[47.3,38,3.76],B753:[54.5,38,3.76],B763:[55,48,5.03],B764:[61.4,51.9,5.03],
  B772:[63.7,60.9,6.2],B77L:[63.7,64.8,6.2],B77W:[73.9,64.8,6.2],
  B788:[56.7,60.1,5.77],B789:[62.8,60.1,5.77],B78X:[68.3,60.1,5.77],
  A332:[58.8,60.3,5.64],A333:[63.7,60.3,5.64],A339:[63.7,64,5.64],
  A343:[63.7,60.3,5.64],A346:[75.4,63.45,5.64],
  A359:[66.8,64.75,5.96],A35K:[73.79,64.75,5.96],
  B744:[70.7,64.4,6.5],B748:[76.3,68.4,6.5],A388:[72.7,79.75,7.14]
};
export const dimensionsOf=p=>dimensions[p.type];

// A single reusable close-up. Paint both sides of one UV-mapped fuselage.
export function airliner(){
  const group=new T.Group(),canvas=document.createElement('canvas');
  canvas.width=1024;canvas.height=512;
  const ctx=canvas.getContext('2d'),skin=new T.CanvasTexture(canvas);
  skin.colorSpace=T.SRGBColorSpace;
  const fin=document.createElement('canvas');
  fin.width=fin.height=256;
  const finMap=new T.CanvasTexture(fin);
  finMap.colorSpace=T.SRGBColorSpace;
  const material=color=>new T.MeshStandardMaterial({color,side:T.DoubleSide,roughness:.53});
  const pale=material(0xe3eaf1),dark=material(0x192534),blue=material(0x25497a),nacelle=material(0xffffff);
  const body=material(0xffffff);body.map=skin;
  function part(g,m,x=0,y=0,z=0){
    const mesh=new T.Mesh(g,m);mesh.position.set(x,y,z);group.add(mesh);return mesh;
  }
  const profile=[[-.5,.001],[-.49,.022],[-.46,.039],[-.411,.049],[-.35,.05],[.29,.05],[.38,.04],[.47,.015],[.5,.002]];
  const xyz=[],uv=[],indices=[];
  for(const side of [-1,1]){
    for(let i=0;i<profile.length;i++){
      const [z,r]=profile[i];
      for(let j=0;j<=16;j++){
        const angle=Math.PI*j/16,k=xyz.length/3;
        xyz.push(side*r*Math.sin(angle),r*Math.cos(angle)+Math.max(0,z-.29)*.15,z);
        uv.push(side<0?z+.5:.5-z,(side<0?1:.5)-j/32);
        if(i&&j)indices.push(k-18,k-17,k,k-18,k,k-1);
      }
    }
  }
  const hull=new T.BufferGeometry();
  hull.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  hull.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  hull.setIndex(indices);hull.computeVertexNormals();
  // The livery's alpha cuts the actual openings in the opaque pass. A
  // single translucent inner shell shares the hull and its changing shape.
  body.alphaTest=.56;
  const cabin=part(hull,body);
  const glazing=new T.MeshBasicMaterial({color:0x59839b,side:T.DoubleSide,
    transparent:true,opacity:.32,depthWrite:false,forceSinglePass:true});
  const windows=new T.Mesh(hull,glazing);
  windows.scale.set(.998,.998,.9998);cabin.add(windows);
  const hullPositions=hull.getAttribute('position');
  function panel(mat,a,b,c,d){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...c,...d],3));
    g.setIndex([0,1,2,0,2,3]);g.computeVertexNormals();return part(g,mat);
  }
  const engines=[],tips=[],stabilizers=[];
  for(const s of [-1,1]){
    panel(pale,[0,-.015,-.16],[s*.48,.027,.12],[s*.48,.028,.17],[0,-.015,.095]);
    const tip=panel(blue,[s*.48,.027,.12],[s*.5,.072,.148],[s*.5,.072,.18],[s*.48,.028,.17]);
    const split=panel(blue,[s*.48,.027,.12],[s*.5,-.008,.154],[s*.5,-.008,.18],[s*.48,.028,.17]);
    tips.push({tip,split,s});
    stabilizers.push(panel(pale,[0,.022,.32],[s*.18,.048,.42],[s*.18,.048,.46],[0,.022,.46]));
    for(const x of [.164,.31]){
      const z=x*.58-.202;
      const engine=part(new T.CylinderGeometry(.028,.036,.102,16),nacelle);
      engine.rotation.x=Math.PI/2;
      const fan=part(new T.CircleGeometry(.031,16),dark);
      const strut=part(new T.BoxGeometry(.011,.043,.07),pale);
      engines.push({engine,fan,strut,x,s,z});
    }
  }
  const tail=material(0xffffff);tail.map=finMap;
  const rudder=panel(tail,[0,.025,.26],[0,.18,.425],[0,.18,.49],[0,.025,.48]);
  rudder.geometry.setAttribute('uv',new T.Float32BufferAttribute([0,0,.71,1,1,1,.96,0],2));

  function configure(type){
    const [length,span,width]=dimensions[type];
    const rear=type.startsWith('CRJ'),jumbo=type.startsWith('B74');
    const quad=jumbo||type==='A388'||type.startsWith('A34');
    const max=/^B3.M$/.test(type);
    const raked=/^(B78|B77|B748|E29)/.test(type);
    const wide=width>5;
    cabin.scale.set(width/(span*.1),width/(length*.1),1);
    for(let i=0;i<hullPositions.count;i++){
      const y=xyz[i*3+1],z=xyz[i*3+2];
      const upper=jumbo?T.MathUtils.clamp((.03-z)*6,0,1)*.56:type==='A388'?.24:0;
      hullPositions.setY(i,y+Math.max(0,y)*upper);
    }
    hullPositions.needsUpdate=true;hull.computeVertexNormals();hull.computeBoundingSphere();
    for(const {tip,split,s} of tips){
      const attr=tip.geometry.getAttribute('position');
      const rise=raked?.037:type.startsWith('A35')?.061:type==='E75L'?.049:.078;
      attr.setXYZ(1,s*.5,rise,raked?.166:.148);
      attr.setXYZ(2,s*.5,rise,raked?.184:.176);
      attr.needsUpdate=true;tip.geometry.computeVertexNormals();tip.geometry.computeBoundingSphere();
      split.visible=max;
    }
    for(const stabilizer of stabilizers)stabilizer.position.y=rear?.125:0;
    for(const {engine,fan,strut,s,x,z} of engines){
      engine.visible=fan.visible=strut.visible=x<.2||quad;
      const diameter=rear?1.45:quad?3.15:wide?3.65:type.startsWith('E1')||type.startsWith('E75')?1.65:
        max||type.endsWith('N')||type.startsWith('BCS')?2.48:2.12;
      const radius=diameter/2;
      const depth=diameter*1.48/length;
      const cx=rear?s*(width/2+radius+.22)/span:s*x;
      const cy=rear?.021:-radius/length-.008+(x-.164)*.09;
      const front=rear?.232:z+.06-depth*.58;
      engine.position.set(cx,cy,front+depth/2);
      engine.scale.set(radius/(.036*span),depth/.102,radius/(.036*length));
      fan.position.set(cx,cy,front-.0008);
      fan.scale.set(engine.scale.x,engine.scale.z,1);
      strut.position.set(rear?cx*.55:cx,rear?cy:cy+radius/length,front+depth*.66);
      strut.scale.set(rear?5:1,rear?.27:1,depth*9);
    }
  }
  let key,lastType;
  function paint(p){
    const livery=identity(p),type=p.type;
    const next=(livery.paint||'')+'/'+livery.title+'/'+type;
    if(key===next)return;
    if(type!==lastType){configure(type);lastType=type}
    blue.color.set(livery.scheme[1]);nacelle.color.set(livery.scheme[5]);
    drawLivery(ctx,fin.getContext('2d'),livery,dimensions[type][0],type);
    skin.needsUpdate=finMap.needsUpdate=true;
    key=next;
  }
  return {group,paint};
}
