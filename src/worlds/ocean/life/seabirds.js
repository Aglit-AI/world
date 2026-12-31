import {cellAt} from '../../../wildlife/grid.js';
import {surfaceBird} from './seaCatalog.js';
import {oceanFigure} from './oceanFigure.js';

// Surface only. Patrols stay in the local world frame, independent of camera yaw.
export function surfaceFlock(T,parent,compact,wave){
  let controller,code,mesh,row,span,group,homeX,homeZ,seed,retry=0;
  const clock={value:0},pose=new T.Object3D(),points=[];
  function clear(){
    controller?.abort();controller=null;code=undefined;retry=0;
    if(mesh){
      parent.remove(mesh);mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
      mesh=null;row=null;points.length=0;
    }
  }
  async function load(loc,signal,shoreProfile){
    if(shoreProfile){build(shoreProfile);return}
    const bird=await surfaceBird(loc,seed,signal);
    if(!bird||signal.aborted)return;
    row=bird.row;
    build(bird.profile);
  }
  function build(profile){
    span=profile[2];group=profile[3];
    const glider=group==='albatross',storm=group==='storm';
    const count=glider?1+(seed%2):compact?3:5;
    const geometry=oceanFigure(T,'bird',row?.[0]??0,row?{row}:{shoreProfile:profile});
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    material.onBeforeCompile=shader=>{
      shader.uniforms.flightTime=clock;
      shader.uniforms.beatRate={value:glider?7:storm?28:group==='tern'?19:14};
      shader.uniforms.glide={value:glider?.06:storm?.86:.52};
      shader.vertexShader='uniform float flightTime,beatRate,glide;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        vec3 transformed=position;
        float phase=float(gl_InstanceID)*2.34;
        float spread=abs(position.z);
        float beat=glide*smoothstep(-.6,.3,sin(flightTime*1.62+phase));
        float angle=beat*sin(beatRate*flightTime+phase-spread*.95)*smoothstep(.06,.22,spread);
        float reach=max(0.,spread-.045);
        transformed.y+=reach*sin(angle);
        transformed.z+=sign(position.z)*reach*(cos(angle)-1.);
      `);
    };
    mesh=new T.InstancedMesh(geometry,material,count);
    mesh.name=row?.[1]??profile[1];mesh.frustumCulled=false;mesh.visible=false;
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    for(let i=0;i<count;i++)points.push(new T.Vector3());
    parent.add(mesh);
  }
  function update(loc,x,z,time,night,stormy,shoreProfile,originY=0){
    const next=shoreProfile?-1:cellAt(...loc);
    if(code!==next){
      clear();code=next;homeX=x;homeZ=z;
      seed=Math.imul(next^Math.floor(Date.now()/1800000),0x45d9f3b)>>>0;
      controller=new AbortController();
      const {signal}=controller;
      load(loc,signal,shoreProfile).catch(error=>{
        if(!signal.aborted){retry=time+30;console.warn('Seabird reports unavailable',error)}
      });
    }
    if(retry&&time>=retry){retry=0;clear();return}
    if(!mesh)return;
    if(Math.hypot(x-homeX,z-homeZ)>62){homeX=x;homeZ=z}
    clock.value=time;
    const long=group==='albatross',low=group==='storm';
    mesh.count=night>.65||stormy?1:points.length;
    for(let i=0;i<mesh.count;i++){
      const radius=(long?20:low?7:12)+i*1.65;
      const a=(seed%628)*.01+time*(long?.49:low?.72:.62)+i*.37;
      const s=Math.sin(a),c=Math.cos(a);
      const u=homeX+radius*c,v=homeZ+radius*s-(long?14:low?4:8);
      const h=shoreProfile?6.2-originY:low?.55:long?3.8:1.9,climb=long?2.2:low?.21:.85;
      const y=wave(u,v)+h+climb*Math.sin(2*a+i*.6);
      points[i].set(u,y,v);
      pose.position.copy(points[i]);
      pose.rotation.set(.18+.19*Math.sin(a*3+i),-a-Math.PI/2,
        Math.atan2(2*climb*Math.cos(2*a+i*.6),radius),'YZX');
      pose.scale.setScalar(span*(1-.025*i));pose.updateMatrix();
      mesh.setMatrixAt(i,pose.matrix);
    }
    mesh.instanceMatrix.needsUpdate=true;mesh.visible=true;
  }
  function subjects(test){
    if(row&&mesh?.visible)for(let i=0;i<mesh.count;i++)test(points[i],row,span*(1-.025*i));
  }
  return {update,subjects,clear};
}
