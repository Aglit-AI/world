// Caltech Archives 30.4.1-12 (April 1965), Octech concert approach
// and the 2025 Garden of Associates images. The archival proportions
// are a study. No registration of today's indoor visitor boundary.
import {gardenSite,gardenSurfaces} from './caltechGarden.js';
import {surface} from './campusMasonry.js';

export const gardenAxis=4061;
export function dabneyGarden(h,data){
  const ring=h.rim[0];
  // Tile 14/2815/6537. Inner north wall (4036,1430) to (4093,1430).
  const edge=ring.findIndex(([x,z],i)=>{
    const [u,v]=ring[(i+1)%ring.length];
    return Math.abs(u-x-28.22)<.4&&Math.abs(v-z)<.05&&ring.some(p=>p[1]<z-24);
  });
  if(edge<0)return;
  const [x,z]=ring[edge],[u]=ring[(edge+1)%ring.length];
  h.anchor={x:x+(u-x)*(gardenAxis-4036)/57,z};
  const cell=Array.from(data.cells.values()).find(c=>c.houses.includes(h));
  if(cell?.sites){
    gardenSite(cell,h.anchor);
    // Leave mapped trees and the planted perimeter alone. Do not scatter
    // procedural trunks on the central paving or either public path.
    for(const c of data.cells.values())if(c.trees?.length)c.trees=c.trees.filter(([u,v,type])=>{
      if(!['garden','park','street','scrub','wood','orchard'].includes(type))return true;
      const a=u-h.anchor.x,d=v-z;
      return !(Math.abs(a)<6.4&&d> -18&&d<0||Math.abs(a)<1.4&&d> -30&&d<0||
        a>0&&a<15.8&&Math.abs(d+7.43)<1.4);
    });
  }
  h.campusArt.drawElevation=(b,kit)=>kit.i===edge&&gardenFront(b,kit);
}

function arch(T,r,h){
  const p=new T.Shape();
  p.moveTo(-r,0);p.lineTo(r,0);p.lineTo(r,h);
  p.absarc(0,h,r,0,Math.PI,false);p.closePath();
  return p;
}
const frame='#483834',oak='#875839';
function gardenFront(b,kit){
  const {T,parent,base,top,box,x,z,u,l}=kit;
  gardenSurfaces(kit);
  const floor=base+.17,spring=2.79,r=1.68,pitch=6.73,center=b.anchor.x;
  const wall=new T.Shape();
  wall.moveTo(0,-1.5);wall.lineTo(l,-1.5);wall.lineTo(l,top-base);wall.lineTo(0,top-base);wall.closePath();
  const offsets=[-pitch,0,pitch];
  for(const offset of offsets){
    const a=center-x+offset,h=floor-base,p=new T.Path();
    p.moveTo(a-r,h);p.lineTo(a+r,h);p.lineTo(a+r,h+spring);
    p.absarc(a,h+spring,r,0,Math.PI,false);p.closePath();wall.holes.push(p);
  }
  const geo=new T.ExtrudeGeometry(wall,{depth:.34,bevelEnabled:false,curveSegments:12});
  const plaster=new T.MeshLambertMaterial({color:'#decbac'});
  plaster.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 plasterAt;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n plasterAt=position;');
    shader.fragmentShader='varying vec3 plasterAt;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
        float dabDetail=sin(151.*plasterAt.x+sin(29.*plasterAt.y))*sin(117.*plasterAt.y+plasterAt.x);
        diffuseColor.rgb*=1.+.043*dabDetail*(1.-smoothstep(.004,.03,length(fwidth(plasterAt))));`);
  };
  const facade=new T.Mesh(geo,plaster);
  facade.name='Dabney Lounge · garden elevation';
  facade.position.set(x,base,z);
  facade.userData.components=[{id:'caltech-dabney/garden/stucco',glass:false,lightSource:false}];
  geo.addEventListener('dispose',()=>plaster.dispose());parent.add(facade);
  const glass=new T.MeshBasicMaterial({color:'#496261',side:T.DoubleSide,transparent:true,opacity:.43,depthWrite:false});
  glass.forceSinglePass=true;
  const panes=new T.ShapeGeometry(arch(T,r,spring),12);
  const windows=new T.InstancedMesh(panes,glass,3);
  windows.name='Dabney Lounge · paired doors and fanlights';
  windows.userData.components=offsets.map((offset,i)=>{
    const a=center+offset;
    windows.setMatrixAt(i,new T.Matrix4().makeTranslation(a,floor,z+.18));
    // Closed leaves, narrow sidelights, arched grille. All bar positions
    // follow the same radius as the opening and the pane.
    const bar=(dx,y,w,h,d=.13)=>box(a+dx,floor+y,z+.12,w,h,d,0,frame);
    for(const dx of [-r+.045,-1.13,0,1.13,r-.045]){
      const h=spring+Math.sqrt(Math.max(0,(r-.045)**2-dx*dx));
      bar(dx,h/2,.09,h);
    }
    for(const y of [.08,2.56,spring,spring+.64]){
      const w=2*Math.sqrt(r*r-Math.max(0,y-spring)**2);
      bar(0,y,w,y===.08?.16:.09);
    }
    for(const sign of [-1,1]){
      bar(sign*.565,.46,1.05,.69);
      for(const y of [.84,1.48,2.1])bar(sign*1.39,y,.46,.046);
      box(a+sign*.13,floor+1.15,z+.023,.035,.39,.06,0,'#b78b57');
    }
    return {id:'caltech-dabney/garden/bay/'+i,glass:true,lightSource:false};
  });
  windows.addEventListener('dispose',()=>{panes.dispose();glass.dispose()});parent.add(windows);
  const rim=new T.Shape();
  rim.absarc(0,0,r,0,Math.PI,false);rim.absarc(0,0,r-.085,Math.PI,0,true);rim.closePath();
  const edgeGeo=new T.ExtrudeGeometry(rim,{depth:.19,bevelEnabled:false,curveSegments:12});
  const edgeMat=new T.MeshLambertMaterial({color:frame});
  const arches=new T.InstancedMesh(edgeGeo,edgeMat,3);
  arches.userData.components=offsets.map((offset,i)=>{
    arches.setMatrixAt(i,new T.Matrix4().makeTranslation(center+offset,floor+spring,z+.05));
    return {id:'caltech-dabney/garden/frame/'+i,glass:false,lightSource:false};
  });
  arches.addEventListener('dispose',()=>{edgeGeo.dispose();edgeMat.dispose()});parent.add(arches);
  // Visible depth only. Refinished wood flooring and wainscot are
  // documented in the Institute's renovation notice. No public routing.
  const depth=Math.max(...b.rim[0].map(p=>p[1]))-z;
  box((x+u)/2,floor-.095,z+depth/2,l,.19,depth,0,oak);
  box((x+u)/2,floor+5.52,z+depth/2,l,.16,depth,0,'#e5d7bc');
  box(x+.09,floor+2.72,z+depth/2,.18,5.44,depth,0,'#dac39c');
  box((x+u)/2,floor+.57,z+depth-.15,l,1.14,.15,0,oak);
  const {band}=surface(x,z,1,0,kit);
  band(l/2,floor+6.12,.18,l,.16,.46,'#b89a73');
  band(l/2,floor+6.33,.27,l,.26,.67,'#755441');
  return true;
}
