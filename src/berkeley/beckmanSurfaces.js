// Static direct light sampled on the actual receiving geometry. Heights
// are relative to the lobby floor. No projected decals or per-bulb lights.
// The three receiver groups keep the shell and house partition opaque.
import {house,radius} from './beckmanPlan.js';

export function mountSurfaces(b,{T,parent,night},slots){
  const art=b.campusArt,data=art.receivers;
  if(!data)return;
  const xyz=[],rgb=[],normals=[],flux=[],finish=[],indices=[],components=[];
  const lights=group=>slots.filter(f=>f.lightSource===true&&f.group===group).map(f=>{
    const [x,h,z]=f.position;
    return [x,h-(f.scope==='outdoor'?art.level:0),z];
  });
  const outside=lights('pendant'),path=lights('path'),wall=lights('orchestra-wall'),down=lights('balcony-soffit');
  function vertex(x,y,z,nx,ny,nz,color,material){
    xyz.push(x,y,z);normals.push(nx,ny,nz);rgb.push(color.r,color.g,color.b);
    finish.push(material);
    let value=0;
    function receive(sources,power,reach,direction=0){
      for(const [u,v,w] of sources){
        const dx=u-x,dy=v-y,dz=w-z,r2=dx*dx+dy*dy+dz*dz;
        if(r2>=reach*reach||direction*dy>0)continue;
        const incidence=(nx*dx+ny*dy+nz*dz)/Math.sqrt(r2+.025);
        if(incidence<=0)continue;
        const edge=1-r2/(reach*reach);
        value+=power*incidence*edge*edge/(1+r2);
      }
    }
    // Powers and cutoffs are visual estimates, not photometric readings.
    if(material===1){receive(outside,42,12);receive(path,2.8,5.6);}
    else if(material===2)receive(wall,4.2,4.8,1);
    else if(x*x+z*z<house*house&&z> -11&&Math.abs(x)<16.8){
      receive(down,2.3,7.3,-1);
    }
    flux.push(Math.min(value,1.1));
  }
  function record(id,start){
    components.push({id:'caltech-drum/'+id,glass:false,lightSource:false,
      firstIndex:start,indexCount:indices.length-start});
  }
  // Interpolate each original polygon edge instead of replacing the
  // 32-sided footprint with a circle that projects through the walls.
  const floor=new T.Color(data.floor),n=128;
  vertex(0,0,0,0,1,0,floor,0);
  for(let ring=1;ring<=23;ring++)for(let j=0;j<n;j++){
    const a=(Math.floor(j/4)-.5)*Math.PI/16,c=a+Math.PI/16,t=j%4/4,r=radius*ring/23;
    vertex(r*((1-t)*Math.sin(a)+t*Math.sin(c)),0,r*((1-t)*Math.cos(a)+t*Math.cos(c)),0,1,0,floor,0);
    const i=1+(ring-1)*n+j,k=1+(ring-1)*n+(j+1)%n;
    if(ring===1)indices.push(0,i,k);
    else indices.push(i-n,i,k,k,k-n,i-n);
  }
  record('orchestra/floor',0);
  for(const {id,x,y,z,w,h,d,paint,type} of data.boxes){
    const start=indices.length,offset=flux.length;
    const shape=new T.BoxGeometry(w,h,d,Math.ceil(w/.55),Math.ceil(h/.55),Math.ceil(d/.55));
    const {position:p,normal:q}=shape.attributes,color=new T.Color(paint);
    for(let i=0;i<p.count;i++)
      vertex(x+p.getX(i),y+p.getY(i),z+p.getZ(i),q.getX(i),q.getY(i),q.getZ(i),color,type);
    for(const index of shape.index.array)indices.push(index+offset);
    shape.dispose();record(id,start);
  }
  const geo=new T.BufferGeometry();
  for(const [name,array,size] of [['position',xyz,3],['normal',normals,3],['color',rgb,3],['incident',flux,1],['finishId',finish,1]])
    geo.setAttribute(name,new T.Float32BufferAttribute(array,size));
  geo.setIndex(indices);
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.customProgramCacheKey=()=>'beckman-receivers-3';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.beckmanDusk=night;
    const fields='varying vec3 hallPoint; varying float hallLight; varying float hallFinish;\n';
    shader.vertexShader=fields+'attribute float incident; attribute float finishId;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n hallPoint=position; hallLight=incident; hallFinish=finishId;');
    shader.fragmentShader=fields+'uniform float beckmanDusk;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      // Filter metre-scale wood grain, aggregate and plaster at distance.
      vec3 p=hallPoint;
      float grain=sin(p.x*174.+2.2*sin(p.z*3.3)+sin(p.x*26.));
      float stone=sin(92.*p.x+57.*p.y)*sin(88.*p.z+33.*p.x);
      float plaster=sin(117.*p.y+13.*p.z)*sin(102.*p.z-51.*p.y);
      float pattern=hallFinish<.5?.055*grain:(hallFinish<1.5?.067*stone:.034*plaster);
      if(hallFinish>1.5){
        vec2 dots=p.zy/.26;
        dots.x+=.5*mod(floor(dots.y),2.);
        float motif=1.-smoothstep(.085,.17,length(fract(dots)-.5));
        diffuseColor.rgb*=1.-.21*motif*(1.-smoothstep(.1,.5,length(fwidth(p.zy/.26))));
      }
      diffuseColor.rgb*=1.+pattern*(1.-smoothstep(.004,.035,length(fwidth(p))));`).replace(
      '#include <opaque_fragment>',`float response=abs(hallFinish-1.)<.5?mix(.04,1.25,beckmanDusk):mix(.68,1.,beckmanDusk);
      outgoingLight+=diffuseColor.rgb*vec3(1.,.67,.34)*hallLight*response;
      #include <opaque_fragment>`);
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(art.center[0],b.base-b.lift+art.level,art.center[1]);
  mesh.name='Beckman Auditorium · lit floor, treads and plaster';
  mesh.userData.components=components;
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
