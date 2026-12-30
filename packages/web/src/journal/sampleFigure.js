import * as T from 'three';
import { materials } from '../mechanics/materials/materials.js';

// World pickups and the Journal use the same faceted specimen.
export function sampleFigure(id){
  const {shape,color}=materials.get(id);
  const obj=new T.Group();
  function part(geometry,paint,x,y,z,shine=0){
    const mesh=new T.Mesh(geometry,new T.MeshStandardMaterial({
      color:paint,flatShading:true,roughness:.78-shine,metalness:shine*.65
    }));
    mesh.position.set(x,y,z);
    obj.add(mesh);
    return mesh;
  }
  if(shape==='ice'){
    for(let i=0;i<5;i++){
      const crystal=part(new T.CylinderGeometry(.07,.115,.26+.065*i,5),i%2?'#c4f4ff':color,
        Math.sin(i*2.4)*.15,.115+.03*i,Math.cos(i*2.4)*.15,.36);
      crystal.rotation.set(.27*Math.cos(i*2.4),i,-.31*Math.sin(i*2.4));
    }
  }else if(shape==='fibers'){
    part(new T.DodecahedronGeometry(.245),'#413641',0,.11,0).scale.y=.56;
    for(let i=0;i<14;i++){
      const strand=part(new T.TorusGeometry(.12+i*.005,.007,5,18,3.9),i%3?color:'#fff3ad',0,.24,i*.014-.09,.37);
      strand.scale.y=.38+i*.04;
      strand.rotation.set(i*.19,.35*Math.sin(i),i*.23);
    }
  }else if(shape==='clay'){
    // Soft coils with a shallow thumbprint in the upper surface.
    for(let i=0;i<3;i++){
      const lump=part(new T.DodecahedronGeometry(.26,1),color,i*.03-.03,.075+i*.09,0);
      lump.scale.set(1-i*.08,.38,.74);
      lump.rotation.y=i*.5;
    }
    part(new T.TorusGeometry(.086,.027,6,20),color,.025,.34,0).rotation.x=Math.PI/2;
  }else if(shape==='pearl'||shape==='stone'||shape==='opal'){
    const jewel=part(new T.IcosahedronGeometry(.22,2),color,0,.22,0,.45);
    jewel.material.flatShading=false;
    if(shape!=='pearl')jewel.scale.set(1.24,.85,.85);
    if(shape==='opal'){
      for(let i=0;i<5;i++){
        part(new T.OctahedronGeometry(.038),['#ffb975','#fff4b2','#82a7ed'][i%3],.13*Math.cos(i*2),.22+.1*Math.sin(i*2),.16).scale.y=.44;
      }
    }
  }else if(shape==='gem'||shape==='octa'){
    const gem=part(shape==='octa'?new T.OctahedronGeometry(.29):new T.DodecahedronGeometry(.265),color,0,.25,0,.41);
    gem.rotation.set(.31,.42,.14);
  }else if(shape==='ore'||shape==='meteor'||shape==='nodule'){
    const rock=part(new T.DodecahedronGeometry(.26,1),shape==='ore'?'#524d50':color,0,.17,0,.13);
    rock.scale.set(1.13,.76,.86);
    for(let i=0;i<7;i++){
      const theta=i*2.4;
      const chip=part(new T.IcosahedronGeometry(.074),color,.2*Math.cos(theta),.24+i*.009,.15*Math.sin(theta),shape==='ore'?.49:.1);
      chip.rotation.y=theta;
      if(shape==='meteor')chip.material.color.multiplyScalar(.45);
    }
  }else if(shape==='sheets'||shape==='bands'){
    for(let i=0;i<5;i++){
      const sheet=shape==='sheets';
      const layer=part(new T.CylinderGeometry(.25,.25,sheet?.03:.066,7),color,0,.04+i*(sheet?.047:.061),0,sheet?.42:.06);
      layer.rotation.y=sheet?i*.16:0;
      layer.scale.z=.72;
      if(i%2)layer.material.color.multiplyScalar(.58);
    }
  }else if(shape==='wax'){
    for(let i=0;i<7;i++){
      const angle=i*Math.PI/3;
      const x=i?.17*Math.cos(angle):0,y=.255+(i?.17*Math.sin(angle):0);
      const cell=part(new T.CylinderGeometry(.096,.096,.14,6),color,x,y,0);
      cell.rotation.x=Math.PI/2;
      const inner=part(new T.CylinderGeometry(.073,.073,.006,6),'#ba6826',x,y,.071);
      inner.rotation.x=Math.PI/2;
    }
  }else if(shape==='drop'){
    part(new T.IcosahedronGeometry(.2,2),color,0,.2,0,.54);
    part(new T.ConeGeometry(.178,.253,14),color,0,.414,0,.5);
  }else if(shape==='shell'){
    for(let i=-4;i<=4;i++){
      const a=i*.23;
      const rib=part(new T.SphereGeometry(1,10,8),color,.23*Math.sin(a),.04+.23*Math.cos(a),.03*Math.cos(2*a),.18);
      rib.scale.set(.063,.245,.057);
      rib.rotation.z=-a;
      if(i%2)rib.material.color.multiplyScalar(.86);
    }
  }else if(shape==='bone'){
    const shaft=part(new T.CylinderGeometry(.065,.065,.45,10),color,0,.13,0);
    shaft.rotation.z=Math.PI/2;
    for(const x of [-.22,.22])for(const z of [-.055,.055])
      part(new T.IcosahedronGeometry(.097,1),color,x,.13,z);
  }else if(shape==='spiral'){
    const curve=[];
    for(let i=0;i<=96;i++){
      const angle=i*Math.PI/24,r=.022*Math.exp(.193*angle);
      curve.push(new T.Vector3(r*Math.cos(angle),.265+r*Math.sin(angle),0));
    }
    part(new T.TubeGeometry(new T.CatmullRomCurve3(curve),96,.052,10,false),color,0,0,0);
    for(let i=48;i<=96;i+=4){
      const p=curve[i];
      const rib=part(new T.TorusGeometry(.054,.008,5,10),'#886047',p.x,p.y,0);
      rib.rotation.order='ZXY';rib.rotation.set(Math.PI/2,0,i*Math.PI/24-.2,'ZXY');
    }
  }else if(shape==='log'){
    part(new T.CylinderGeometry(.16,.17,.45,12),color,0,.17,0).rotation.x=Math.PI/2;
    for(const r of [.045,.09,.135])
      part(new T.TorusGeometry(r,.009,5,18),'#e5b478',0,.17,.227);
  }else if(shape==='vial'){
    part(new T.CylinderGeometry(.154,.14,.36,10),color,0,.2,0,.52);
    part(new T.CylinderGeometry(.08,.154,.075,10),color,0,.417,0,.5);
    part(new T.CylinderGeometry(.08,.08,.07,10),'#9cdeee',0,.49,0,.42);
    part(new T.CylinderGeometry(.09,.09,.06,10),'#bd8753',0,.55,0);
    part(new T.CylinderGeometry(.157,.155,.06,10),'#ffda88',0,.27,0);
    part(new T.BoxGeometry(.024,.23,.012),'#ffffdb',.044,.22,.145);
  }else if(shape==='crystal'||shape==='block'){
    for(const [x,z,h,tilt] of [[0,0,.53,.1],[-.14,.05,.32,.47],[.15,.07,.27,-.5]]){
      const block=shape==='block';
      const mesh=part(block?new T.BoxGeometry(.21,h*.7,.21):new T.CylinderGeometry(.098,.13,h,6),color,x,h*(block?.32:.44),z,.37);
      mesh.rotation.set(.08,x*2,tilt);
      if(!block){
        const cap=part(new T.ConeGeometry(.098,.147,6),color,0,0,0,.37);
        mesh.add(cap);
        cap.position.y=h/2+.0735;
      }
    }
  }else{
    const stone=part(new T.DodecahedronGeometry(.32),color,0,.127,0,shape==='metal'?.58:shape==='glass'?.49:0);
    stone.scale.set(1,.56,.81);
    stone.rotation.y=.34;
    for(let i=0;i<(shape==='grain'||shape==='fleck'?12:3);i++){
      const r=i%2?.205:.135;
      const c=shape==='fleck'?(i%3?'#544e54':'#fff6eb'):color;
      const size=shape==='fleck'?.038:shape==='grain'?.073:.14;
      const chip=part(new T.IcosahedronGeometry(size),c,r*Math.sin(i*2.4),.28-r*.34,r*Math.cos(i*2.4),shape==='metal'?.56:0);
      chip.rotation.y=i;
    }
  }
  return {obj,free(){obj.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})}};
}
