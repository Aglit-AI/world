// Static direct light sampled on the actual receiving geometry. Heights
// are relative to the lobby floor. No projected decals or per-bulb lights.
// The three receiver groups keep the shell and house partition opaque.
import {house,radius,entrance,rows,portalX,portalZ,portalAngle} from './beckmanPlan.js';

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
    else if(material===3)receive(outside,10,7,-1);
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
  for(const {id,x,y,z,w,h,d,paint,type,crossfall} of data.boxes){
    const start=indices.length,offset=flux.length;
    const shape=new T.BoxGeometry(w,h,d,crossfall?crossfall.length-1:Math.ceil(w/.55),Math.ceil(h/.55),Math.ceil(d/.55));
    const {position:p,normal:q}=shape.attributes,color=new T.Color(paint);
    for(let i=0;i<p.count;i++){
      // Tread mesh, walking query and post bases share the same toe samples.
      const j=crossfall?Math.round((p.getX(i)/w+.5)*(crossfall.length-1)):0;
      const dy=crossfall?crossfall[j]:0;
      vertex(x+p.getX(i),y+p.getY(i)+dy,z+p.getZ(i),q.getX(i),q.getY(i),q.getZ(i),color,type);
    }
    for(const index of shape.index.array)indices.push(index+offset);
    shape.dispose();record(id,start);
  }
  // Day and dusk venue views show diagonal joints either side of
  // the recessed south doors. Only finish the six observed solid bays.
  // A 20 mm facing over the lower wall's 160 mm outer half-depth.
  // No horizontal caps, glazing, entry backing or additional walk surface.
  const face=entrance.z+.18,half=face*Math.tan(Math.PI/32);
  const color=new T.Color('#f1e7d2'),top=b.eave-(b.base-b.lift+art.level)-.27;
  for(const bay of [-3,-2,-1,1,2,3]){
    const angle=bay*Math.PI/16,s=Math.sin(angle),c=Math.cos(angle);
    const start=indices.length;
    for(let j=0;j<=24;j++)for(let i=0;i<=10;i++){
      const u=half*(i/5-1),h=-1.6+(top+1.6)*j/24,k=flux.length;
      vertex(face*s+u*c,h,face*c-u*s,s,0,c,color,3);
      if(i&&j)indices.push(k-12,k-11,k,k-12,k,k-1);
    }
    record('south/facing/'+bay,start);
  }
  const geo=new T.BufferGeometry();
  for(const [name,array,size] of [['position',xyz,3],['normal',normals,3],['color',rgb,3],['incident',flux,1],['finishId',finish,1]])
    geo.setAttribute(name,new T.Float32BufferAttribute(array,size));
  geo.setIndex(indices);
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  // Watkins reverse view and venue plot p1. Fit the carpet to the
  // central fan and the return through each portal. Dye and width estimated.
  const fan=rows.filter(row=>row.x===0);
  const first=fan[0],last=fan[fan.length-1];
  const wide=fan.find(row=>row.seats===last.seats);
  const aisle=new T.Vector4(first.z,first.w/2+.58,wide.z,last.w/2+.58);
  const rear=new T.Vector4(last.z+.375,portalX,portalZ,Math.tan(portalAngle));
  mat.customProgramCacheKey=()=>'beckman-receivers-5';
  mat.onBeforeCompile=shader=>{
    shader.uniforms.beckmanDusk=night;
    shader.uniforms.beckmanFan={value:aisle};
    shader.uniforms.beckmanRear={value:rear};
    const fields='varying vec3 hallPoint; varying float hallLight; varying float hallFinish;\n';
    shader.vertexShader=fields+'attribute float incident; attribute float finishId;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n hallPoint=position; hallLight=incident; hallFinish=finishId;');
    shader.fragmentShader=fields+'uniform vec4 beckmanFan,beckmanRear; uniform float beckmanDusk;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      // Filter metre-scale wood grain, aggregate and plaster at distance.
      vec3 p=hallPoint;
      float grain=sin(p.x*174.+2.2*sin(p.z*3.3)+sin(p.x*26.));
      float stone=sin(92.*p.x+57.*p.y)*sin(88.*p.z+33.*p.x);
      float plaster=sin(117.*p.y+13.*p.z)*sin(102.*p.z-51.*p.y);
      float pattern=hallFinish<.5?.055*grain:(hallFinish<1.5?.067*stone:.034*plaster);
      if(hallFinish<.5){
        vec4 fanEdge=beckmanFan,turn=beckmanRear;
        float axis=mix(fanEdge.y,fanEdge.w,clamp((p.z-fanEdge.x)/(fanEdge.z-fanEdge.x),0.,1.));
        axis=mix(axis,turn.y,clamp((p.z-turn.x)/(turn.z-turn.x),0.,1.));
        float across=abs(p.x)-axis;
        float endCut=p.z-turn.z+(abs(p.x)-turn.y)*turn.w;
        float edgeDist=max(abs(across)-.51,max(fanEdge.x-.31-p.z,endCut));
        float pixel=max(.001,length(fwidth(p.xz)));
        float cloth=1.-smoothstep(-pixel,pixel,edgeDist);
        diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.184,.019,.036),cloth);
        pattern=mix(pattern,.045*sin(245.*across)*sin(219.*p.z),cloth);
      }
      if(hallFinish>2.5){
        // Estimated joint pitch. Filter the diagonals at grazing angles.
        float u=atan(p.x,p.z)*23./1.55;
        vec2 grid=vec2(u+p.y/1.92,u-p.y/1.92);
        vec2 aa=max(fwidth(grid),vec2(.001));
        vec2 joint=1.-smoothstep(vec2(.005),vec2(.005)+aa,abs(fract(grid+.5)-.5));
        joint*=min(vec2(1.),vec2(.015)/aa);
        diffuseColor.rgb*=1.-.32*max(joint.x,joint.y);
      }else if(hallFinish>1.5){
        vec2 dots=p.zy/.26;
        dots.x+=.5*mod(floor(dots.y),2.);
        float motif=1.-smoothstep(.085,.17,length(fract(dots)-.5));
        diffuseColor.rgb*=1.-.21*motif*(1.-smoothstep(.1,.5,length(fwidth(p.zy/.26))));
      }
      diffuseColor.rgb*=1.+pattern*(1.-smoothstep(.004,.035,length(fwidth(p))));`).replace(
      '#include <opaque_fragment>',`float response=(hallFinish>2.5||abs(hallFinish-1.)<.5)?mix(.04,1.25,beckmanDusk):mix(.68,1.,beckmanDusk);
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
