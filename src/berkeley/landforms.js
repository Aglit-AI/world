import * as T from 'three';
import {pave} from './pavement.js';
import {addRock} from './cover.js';
import {createStore} from '../climb/solids.js';

const tau=Math.PI*2,clamp=T.MathUtils.clamp;
function random(seed){
  let state=Math.floor(seed*731.47);
  return ()=>((state=Math.imul(1664525,state)+1013904223)>>>0)/4294967296;
}

// A waterfall way normally follows the crest. Find the steepest descending
// stretch normal to that crest, allowing for DEM and map registration error.
// A point has no direction, so look in every direction around the marker.
function descent(ground,x,z,height,nx,nz){
  const reach=clamp((height||18)*1.15,18,52),stride=reach/16;
  let best,score=0;
  const count=nx===undefined?12:2;
  for(let i=0;i<count;i++){
    const dx=count===2?(i?-nx:nx):Math.cos(i*tau/count);
    const dz=count===2?(i?-nz:nz):Math.sin(i*tau/count);
    const h=[];
    for(let j=-16;j<=16;j++)h.push(ground(x+dx*j*stride,z+dz*j*stride));
    let peak=0,k=-1;
    for(let j=3;j<29;j++){
      const slope=(h[j]-h[j+1])/(1+Math.abs(j-16)*.08);
      if(slope>peak){k=j;peak=slope}
    }
    if(peak<stride*.09)continue;
    let lo=k,hi=k+1;
    while(lo>0&&h[lo-1]-h[lo]>stride*.029)lo--;
    while(hi<32&&h[hi]-h[hi+1]>stride*.029)hi++;
    const drop=h[lo]-h[hi],length=(hi-lo)*stride;
    const strength=drop/(1+.12*Math.max(0,lo-16,16-hi));
    if(drop<1.25||drop<length*.105||strength<=score)continue;
    score=strength;
    best={dx,dz,drop,length,top:(lo-16)*stride};
  }
  return best;
}

function paths(feature,ground,px,pz,draw){
  const {x,z,path,height}=feature;
  if(!path||path.length<2){
    const flow=descent(ground,x,z,height);
    if(flow)draw(x,z,clamp(flow.drop*.39,1.9,12),flow,0);
    return;
  }
  let offset=0,budget=360;
  for(let i=1;i<path.length&&budget>0;i++){
    const [a,b]=path[i-1],[u,v]=path[i],dx=u-a,dz=v-b,len=Math.hypot(dx,dz);
    if(len<.06||len>2048)continue;
    const n=Math.ceil(len/4),width=len/n;
    for(let j=0;j<n&&budget>0;j++){
      const t=(j+.5)/n,c=a+dx*t,d=b+dz*t;
      if(Math.hypot(c-px,d-pz)>515)continue;
      budget--;
      const flow=descent(ground,c,d,height,dz/len,-dx/len);
      if(flow)draw(c,d,width,flow,offset+t*len,Math.sign(flow.dx*dz-flow.dz*dx));
    }
    offset+=len;
  }
}

// A single mist batch for spray and steam. All motion is evaluated on
// the GPU from each plume's origin, height, wind, phase and lifetime.
function mist(points,params,clock){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('plume',new T.Float32BufferAttribute(params,4));
  geo.computeBoundingSphere();geo.boundingSphere.radius+=22;
  const mat=new T.PointsMaterial({size:1,transparent:true,depthWrite:false,color:'#e5faf9'});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.mistTime=clock;
    shader.vertexShader='attribute vec4 plume; uniform float mistTime; varying float density;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        float life=fract(mistTime*plume.w+plume.x);
        float sway=sin(5.*life+plume.x*13.)*.21;
        transformed.y+=plume.y*life;
        transformed.xz+=plume.y*life*vec2(plume.z+sway,.18*cos(4.*life+plume.x*31.));
        density=.27*smoothstep(0.,.18,life)*(1.-smoothstep(.31,1.,life));
      `).replace('gl_PointSize = size;','gl_PointSize = size*plume.y*(.43+1.15*life);');
    shader.fragmentShader='varying float density;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      vec2 q=gl_PointCoord*2.-1.;
      diffuseColor.a*=density*(1.-smoothstep(.04,.99,dot(q,q)));
    `);
  };
  return new T.Points(geo,mat);
}

function falls(points,uv,clock){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(points,3));
  geo.setAttribute('current',new T.Float32BufferAttribute(uv,3));
  const mat=new T.MeshBasicMaterial({transparent:true,opacity:.95,side:T.DoubleSide,depthWrite:false});
  mat.forceSinglePass=true;
  mat.onBeforeCompile=shader=>{
    shader.uniforms.fallTime=clock;
    shader.vertexShader='attribute vec3 current; varying vec3 cascade;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n cascade=current;');
    shader.fragmentShader='uniform float fallTime; varying vec3 cascade;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`
        #include <color_fragment>
        float u=cascade.x, progress=clamp(cascade.y,0.,1.);
        float t=sqrt(.018+progress)*cascade.z-fallTime;
        float flute=sin(4.8*u+.55*sin(5.1*t+u))*.6+.4*sin(9.1*u-1.8*t);
        float thread=smoothstep(.51,.96,flute);
        float foam=smoothstep(.74,1.,progress+.054*sin(u*2.91+t*2.3));
        float froth=smoothstep(.51,.92,sin(t*7.+u*.64+flute));
        vec3 water=mix(vec3(.033,.385,.473),vec3(.33,.766,.81),progress+.16*flute);
        diffuseColor.rgb=mix(water,vec3(.87,.99,1.),min(1.,foam+.58*thread+.28*froth));
        diffuseColor.a*=smoothstep(0.,.054,progress)*(1.-smoothstep(.93,1.,progress));
      `);
  };
  return new T.Mesh(geo,mat);
}

// Scatter low, embedded volcanic blocks and fractured plates over the DEM.
// The mapped summit is already in the terrain, so no replacement cone.
function basalt(feature,ground,roads,points,colors,ash,air,store,offset){
  const {x,z}=feature,rng=random(x+z*33),active=/^(active|erupting)$/i.test(feature.status||'');
  const rock=['#39333b','#554849','#53484b','#76615a','#403b48','#826659'].map(c=>new T.Color(c));
  const cinder=new T.Color('#b59b6b');
  function tri(a,b,c,shade){
    points.push(...a,...b,...c);
    for(let i=0;i<3;i++)colors.push(shade.r,shade.g,shade.b);
  }
  const can=(x,z)=>!['water','urban'].includes(roads.surface(x,z,0))&&!roads.blocked(x,z);
  const point=(a,b)=>[a,ground(a,b)+.044,b];
  const center=point(x,z),rim=[];
  for(let i=0;i<20;i++){
    const r=19+rng()*14;
    rim.push(point(x+Math.cos(i*tau/20)*r,z+Math.sin(i*tau/20)*r));
  }
  if(can(x,z))for(let i=0;i<rim.length;i++){
    pave([center,rim[i],rim[(i+1)%rim.length]],.044,null,ground,(a,b,c)=>{
      for(const p of [a,b,c]){
        const r=Math.hypot(p[0]-x,p[2]-z),t=rock[Math.floor(rng()*rock.length)];
        const opacity=can(p[0],p[2])?.87*(1-T.MathUtils.smoothstep(r,5,23)):0;
        ash.points.push(...p);ash.colors.push(t.r,t.g,t.b,opacity);
      }
    });
  }
  for(let i=0;i<84;i++){
    const angle=rng()*tau,reach=3+36*rng()**1.6;
    const a=x+reach*Math.cos(angle),b=z+reach*Math.sin(angle);
    if(!can(a,b))continue;
    const radius=.28+1.37*rng(),height=.12+.55*rng(),base=ground(a,b);
    const top=[a+.21*radius,base+height,b-.12*radius],edge=[],rim=[];
    const count=5+Math.floor(rng()*3);
    for(let j=0;j<count;j++){
      const theta=angle+j*tau/count,r=radius*(.82+.3*rng());
      const u=a+r*Math.cos(theta),v=b+r*Math.sin(theta)*.83,y=ground(u,v);
      edge.push([u,y-.11,v]);
      rim.push([a+.61*(u-a),base+.6*(y-base)+height*(.52+.31*rng()),b+.61*(v-b)]);
    }
    addRock(store,offset,rim,top);
    const cap=active&&reach<8&&rng()<.32?cinder:rock[2+Math.floor(rng()*4)];
    for(let j=0;j<count;j++){
      const k=(j+1)%count,tone=rock[Math.floor(rng()*3)];
      tri(edge[j],rim[j],edge[k],tone);tri(rim[j],rim[k],edge[k],tone);
      tri(rim[j],top,rim[k],cap);
    }
  }
  if(active&&can(x,z))for(let i=0;i<22;i++){
    const u=x+(rng()-.5)*2.8,v=z+(rng()-.5)*2.8;
    air(u,ground(u,v),v,rng(),7+rng()*8,.34,.073+rng()*.045);
  }
}

export function landforms(root,roads,ground){
  const clock={value:0},group=new T.Group();
  const store=root.userData.landformSolids=createStore();
  group.name='Mapped landforms';root.add(group);
  let previous='',lastX=Infinity,lastZ=Infinity;
  function reset(){
    for(const mesh of group.children){mesh.geometry.dispose();mesh.material.dispose()}
    store.clear();group.clear();previous='';lastX=lastZ=Infinity;
  }
  function follow(x,z,revision){
    clock.value=performance.now()*.001;
    const key=revision+','+roads.coverVersion;
    if(previous===key&&Math.hypot(x-lastX,z-lastZ)<120)return;
    reset();previous=key;lastX=x;lastZ=z;
    const points=[],uv=[],spray=[],params=[],rocks=[],colors=[],ash={points:[],colors:[]};
    function air(a,y,b,phase,h,wind,rate){
      if(params.length>=4*260)return;
      spray.push(a,y,b);params.push(phase,h,wind,rate);
    }
    const visited=[];
    for(const f of roads.features()){
      if(!Number.isFinite(f.x+f.z)||visited.length>=10)continue;
      if(Math.hypot(f.x-x,f.z-z)>560&&!f.path?.some(([a,b])=>Math.hypot(x-a,z-b)<500))continue;
      if(visited.some(p=>p.kind===f.kind&&Math.hypot(p.x-f.x,p.z-f.z)<12))continue;
      visited.push(f);
      if(f.kind==='volcano'){
        basalt(f,ground,roads,rocks,colors,ash,air,store,root.position);
      }else if(f.kind==='waterfall'){
        const rng=random(f.x*7+f.z);
        paths(f,ground,x,z,(a,b,width,{dx,dz,top,length,drop},along,sign=1)=>{
          if(points.length>=160000||Math.hypot(x-a,z-b)>515)return;
          const lift=.073,half=width*.5;
          function point(t,s){
            const u=a+dx*t-dz*s,v=b+dz*t+dx*s;
            return [u,ground(u,v)+lift,v];
          }
          const end=top+length,start=top-1.3,finish=end+1.45;
          const travel=Math.sqrt(2*drop/9.81);
          // Split exactly at the same DEM cell boundaries and diagonal
          // as the ground. No straight chord can bridge a dip in the river.
          pave([point(start,-half),point(start,half),point(finish,half),point(finish,-half)],
            lift,null,ground,(p,q,r)=>{
              for(const v of [p,q,r]){
                const u=v[0]-a,w=v[2]-b;
                points.push(...v);
                uv.push(along+sign*(dx*w-dz*u),(u*dx+w*dz-start)/(finish-start),travel);
              }
            });
          const n=clamp(Math.ceil(width*.85),2,10);
          for(let i=0;i<n;i++){
            const p=point(end-rng(),(rng()-.5)*width);
            air(...p,rng(),clamp(drop*(.16+.21*rng()),1.3,18),.17,.25+rng()*.25);
          }
        });
      }
    }
    if(points.length)group.add(falls(points,uv,clock));
    if(ash.points.length){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(ash.points,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(ash.colors,4));
      geo.computeVertexNormals();
      const mat=new T.MeshLambertMaterial({vertexColors:true,transparent:true,depthWrite:false,side:T.DoubleSide});
      mat.forceSinglePass=true;
      const mesh=new T.Mesh(geo,mat);mesh.receiveShadow=true;group.add(mesh);
    }
    if(rocks.length){
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(rocks,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
      geo.computeVertexNormals();
      const mesh=new T.Mesh(geo,new T.MeshToonMaterial({vertexColors:true,side:T.DoubleSide}));
      mesh.castShadow=mesh.receiveShadow=true;group.add(mesh);
    }
    if(spray.length)group.add(mist(spray,params,clock));
  }
  return {follow,reset};
}
