import {busSignsInside} from './busSignsInside.js';
import * as T from 'three';
import {vehicles} from '../worlds/earth/streets/roadVehicles.js';

// One transparent draw for the ridden bus. No environment map, second
// camera, street capture or render target: the real scene shows through.
export function busWindows(scene){
  let mesh,lastType,lastOpen,trim;
  function build(type,open){
    const [l,w,,roof]=vehicles[type],mini=type==='minibus',double=type==='doubleDecker';
    const bottom=mini?.48:double?.51:.65;
    const top=double?2.47:roof-.15,door=l-1.34;
    const points=[],rgba=[];
    function quad(a,b,c,d,base,head,col){
      for(const p of [a,b,c,a,c,d]){
        points.push(...p);
        rgba.push(...col,p===a||p===b?base:head);
      }
    }
    // The upper band is subtly cooler. Keep the horizon clear and
    // reflect just a sliver of ceiling light at the edge of each pane.
    function pane(point,a,b,y,h){
      const tint=[.18,.44,.59];
      const band=h-(h-y)*.18;
      quad(point(a,y),point(b,y),point(b,band),point(a,band),.092,.055,tint);
      quad(point(a,band),point(b,band),point(b,h),point(a,h),.055,.22,tint);
      const d=b-a;
      quad(point(a+d*.08,y),point(a+d*.12,y),point(a+d*.34,h),point(a+d*.24,h),
        .008,.088,[.83,.94,1]);
    }
    for(const s of [-1,1]){
      const side=(z,y)=>[s*(w-.012),y,z],end=(x,y)=>[x,y,s*(l-.012)];
      for(const [a,b] of [[-l,-door-.58],[-door+.58,door-.58],[door+.58,l]]){
        const n=Math.ceil((b-a)/1.45),step=(b-a)/n;
        for(let i=0;i<n;i++)pane(side,a+i*step,a+(i+1)*step,bottom+.70,top-.19);
      }
      if(!open)for(const z of [-door,door])pane(side,z-.58,z+.58,bottom+.5,top-.19);
      pane(end,-w,w,bottom+.66,top-.265);
      if(double){
        pane(end,-w,w,2.99,4.26);
        for(let i=-5;i<5;i++)pane(side,i*l/5,(i+1)*l/5,2.99,4.035);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(rgba,4));
    return geo;
  }
  function show(car,matrix,open){
    if(!mesh){
      const material=new T.MeshBasicMaterial({vertexColors:true,transparent:true,
        side:T.DoubleSide,depthWrite:false,forceSinglePass:true});
      mesh=new T.Mesh(build(car.type,open),material);
      mesh.name='Passenger window glass';
      mesh.matrixAutoUpdate=false;mesh.frustumCulled=false;mesh.renderOrder=10;
      scene.add(mesh);
    }else if(lastType!==car.type||lastOpen!==open){
      mesh.geometry.dispose();mesh.geometry=build(car.type,open);
    }
    if(!trim||trim.style!==car.carrier||lastType!==car.type){
      trim?.dispose();trim=busSignsInside(mesh,car);
    }
    trim.update(car,open);
    lastType=car.type;lastOpen=open;
    mesh.matrix.copy(matrix);mesh.matrixWorldNeedsUpdate=true;mesh.visible=true;
  }
  function hide(){if(mesh)mesh.visible=false}
  function dispose(){
    if(!mesh)return;
    trim?.dispose();trim=null;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh=null;
  }
  return {show,hide,dispose};
}
