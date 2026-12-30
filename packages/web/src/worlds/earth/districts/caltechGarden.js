// Caltech Filming, Garden of the Associates, April 2025. The path
// junction comes from the campus tile. Paving and lamp offsets estimated.
import {gardenBoundary,gardenGates} from './caltechGardenBounds.js';
import {round,box as solid} from '../../../mechanics/climb/solids.js';
import {LANTERN} from '../../../characters/look/palette.js';

const courts=new WeakMap();
const posts=[[-7.6,-12.4],[7.7,-12.4],[7.7,-3.2]];
export function gardenSite(cell,{x,z},unit,axis,onGrade){
  if(!cell||cell.sites.some(s=>s.id==='caltech-dabney-garden'))return;
  const ring=[[-9,-18],[9,-18],[9,0],[-9,0]].map(([a,c])=>[x+a,z+c]);
  cell.sites.push({id:'caltech-dabney-garden',kind:'monument',x,z:z-9,ring,
    draw(site,ground,{parent},store,offset){
      // The site and elevation are mounted in this order in the same
      // owner block. Keep the grade and collision handles local to it.
      onGrade?.(ground,store,offset);
      courts.set(parent,{ground,store,offset,x,z,unit,axis});
    }});
}

export function gardenSurfaces({T,parent,box,night}){
  const court=courts.get(parent);
  if(!court)return;
  courts.delete(parent);
  perimeter(T,parent,court);
  const {ground,store,offset,x,z}=court;
  const dark='#383b37';
  const lamps=posts.map(([a,c],i)=>{
    const u=x+a,v=z+c,y=ground(u,v);
    for(const [h,w,d] of [[.19,.3,.38],[1.63,.105,2.88],[3.04,.27,.12],[3.17,.35,.07],
      [3.69,.49,.08],[3.78,.33,.1],[3.88,.13,.11]])box(u,y+h,v,w,d,w,0,dark);
    for(const p of [-1,1])for(const q of [-1,1])
      box(u+p*.155,y+3.42,v+q*.155,.029,.46,.029,0,dark);
    if(store)store.add(round(offset.x+u,offset.z+v,.16,offset.y+y-.1,offset.y+y+3.93,'thing'));
    return {id:'caltech-dabney/garden/lamp/'+i,position:[a,y-ground(x,z)+3.42,c],
      glass:null,lightSource:true,kind:'lantern',groupId:'caltech-dabney/garden',scope:'outdoor',
      control:'dusk',color:LANTERN};
  });
  const datum=ground(x,z);
  const bulbs=new T.BoxGeometry(.29,.445,.29);
  const enamel=new T.MeshLambertMaterial({color:'#efeade',emissive:LANTERN});
  enamel.onBeforeCompile=shader=>{
    shader.uniforms.gardenNight=night;
    shader.fragmentShader='uniform float gardenNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.025,1.35,gardenNight);');
  };
  const lights=new T.InstancedMesh(bulbs,enamel,lamps.length);
  lamps.forEach(({position},i)=>lights.setMatrixAt(i,new T.Matrix4().makeTranslation(...position)));
  lights.name='Dabney Garden · lanterns';
  lights.position.set(x,datum,z);lights.userData.components=lamps;
  lights.addEventListener('dispose',()=>{bulbs.dispose();enamel.dispose()});parent.add(lights);

  // Drape a single mesh over the outdoor grade. Compute incident light
  // from the three heads, never from the glazed doors or metal caps.
  const geo=new T.PlaneGeometry(18,18,36,36);
  geo.rotateX(-Math.PI/2);geo.translate(0,0,-9);
  const p=geo.attributes.position,energy=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),c=p.getZ(i),h=ground(x+a,z+c)-datum+.049;
    p.setY(i,h);
    for(const {position:[u,v,w]} of lamps){
      const d=(u-a)**2+(w-c)**2;
      if(d<36)energy[i]+=9*(v-h)*(1-d/36)**2/(1+d+(v-h)**2)**1.5;
    }
  }
  // Same half-metre grid and triangle diagonal as PlaneGeometry.
  // Sample the actual draped surface, including its small visual offset.
  const walk=(px,pz)=>{
    const u=(px-x+9)*2,v=(pz-z+18)*2;
    if(u<0||u>36||v<0||v>36)return;
    const i=Math.min(35,Math.floor(u)),j=Math.min(35,Math.floor(v));
    const a=u-i,c=v-j,k=j*37+i;
    const corner=a+c<=1?p.getY(k)*(1-a-c):p.getY(k+38)*(a+c-1);
    return datum+corner+p.getY(k+1)*Math.min(a,1-c)+p.getY(k+37)*Math.min(c,1-a);
  };
  geo.computeVertexNormals();geo.setAttribute('gardenEnergy',new T.BufferAttribute(energy,1));
  const mat=new T.MeshLambertMaterial({color:'#d4bfa1'});
  mat.onBeforeCompile=shader=>{
    const fields='varying vec2 courtUV; varying float gardenLight;\n';
    shader.uniforms.gardenNight=night;
    shader.vertexShader=fields+'attribute float gardenEnergy;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n courtUV=position.xz; gardenLight=gardenEnergy;');
    shader.fragmentShader=fields+'uniform float gardenNight;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      vec2 cell=courtUV/vec2(.29,.145);
      float border=step(6.3,abs(courtUV.x));
      vec2 joint=abs(fract(cell)-.5);
      float seam=smoothstep(.445,.49,max(joint.x,joint.y))*(1.-smoothstep(.08,.6,length(fwidth(cell))));
      float sand=sin(147.*courtUV.x)*sin(113.*courtUV.y)*(1.-smoothstep(.005,.025,length(fwidth(courtUV))));
      diffuseColor.rgb*=mix(vec3(1.+.046*sand),vec3(.55,.43,.38)+.19*seam,border);`).replace(
      '#include <opaque_fragment>',`outgoingLight+=diffuseColor.rgb*vec3(1.,.69,.37)*gardenLight*gardenNight;
      #include <opaque_fragment>`);
  };
  const mesh=new T.Mesh(geo,mat);
  mesh.position.copy(lights.position);mesh.name='Dabney Garden · bordered plaza';
  mesh.userData.components=[{id:'caltech-dabney/garden/paving',glass:false,lightSource:false}];
  geo.addEventListener('dispose',()=>mat.dispose());parent.add(mesh);
  return walk;
}

// The garden wall ends at the two building wings. Event admission
// does not establish ordinary access. Closed gates are a World boundary.
function perimeter(T,parent,{ground,store,offset,x,z,unit,axis}){
  const panels=[];
  const at=([u,v])=>[x+(u-axis)*unit,z+(v-1430)*unit];
  const gates=gardenGates.map(at);
  const corners=gardenBoundary.map(at);
  function section(id,X,Z,width,depth,yaw,lo,hi,color){
    panels.push({id:'caltech-dabney/garden/'+id,X,Z,width,depth,yaw,lo,hi,color});
  }
  for(let i=0;i<3;i++){
    const [u,v]=corners[i],[q,r]=corners[i+1];
    const length=Math.hypot(q-u,r-v),dx=(q-u)/length,dz=(r-v)/length,yaw=-Math.atan2(dz,dx);
    const pos=a=>[u+a*dx,v+a*dz];
    const spans=[];
    let start=0;
    for(const j of [[0],[],[1,2]][i]){
      const [gx,gz]=gates[j],a=(gx-u)*dx+(gz-v)*dz,half=1.17;
      spans.push([start,a-half,null],[a-half,a+half,j]);
      start=a+half;
    }
    spans.push([start,length,null]);
    for(const [lo,hi,gate] of spans){
      const mid=(lo+hi)/2,[X,Z]=pos(mid),y=ground(X,Z);
      const barrier=(a,b,w,lo,hi)=>{
        if(store)store.add(solid(offset.x+a,offset.z+b,w/2,.14,yaw,
          offset.y+lo,offset.y+hi,'wall',{noGrip:true}));
      };
      if(gate!==null){
        barrier(X,Z,hi-lo,y-.25,y+2);
        const part='gate/'+gate+'/';
        for(let j=0;j<=16;j++){
          const [a,b]=pos(lo+(hi-lo)*j/16),post=j===0||j===16;
          section(part+'bar/'+j,a,b,post?.18:.035,post?.28:.05,yaw,y-.08,y+(post?2:1.86),'#49483c');
        }
        for(const [j,h] of [.14,1.76].entries())
          section(part+'rail/'+j,X,Z,hi-lo,.068,yaw,y+h,y+h+.075,'#49483c');
      }else{
        const count=Math.ceil((hi-lo)/3.5);
        for(let j=0;j<count;j++){
          const w=(hi-lo)/count,[a,b]=pos(lo+w*(j+.5)),h=ground(a,b);
          const id='wall/'+i+'/'+spans.findIndex(s=>s[0]===lo)+'/'+j;
          barrier(a,b,w,h-.28,h+2);
          section(id,a,b,w+.006,.27,yaw,h-.28,h+1.88,j%2?'#d5bea0':'#d9c3a2');
          section(id+'/cap',a,b,w+.008,.32,yaw,h+1.88,h+2,'#b89974');
        }
      }
    }
  }
  const geo=new T.BoxGeometry(),mat=new T.MeshLambertMaterial();
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 gateUV;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n gateUV=position.xy;');
    shader.fragmentShader='varying vec2 gateUV;\n'+shader.fragmentShader.replace(
      '#include <color_fragment>',`#include <color_fragment>
      float grain=sin(76.*gateUV.x+7.*sin(45.*gateUV.y))*sin(110.*gateUV.y);
      diffuseColor.rgb*=1.+.038*grain*(1.-smoothstep(.005,.04,length(fwidth(gateUV))));`);
  };
  const mesh=new T.InstancedMesh(geo,mat,panels.length),pose=new T.Object3D();
  mesh.name='Dabney Garden · wall and three gates';
  mesh.userData.components=panels.map(({id,X,Z,width,depth,yaw,lo,hi,color},i)=>{
    pose.position.set(X,(lo+hi)/2,Z);pose.rotation.y=yaw;pose.scale.set(width,hi-lo,depth);
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);mesh.setColorAt(i,new T.Color(color));
    return {id,glass:false,lightSource:false};
  });
  mesh.addEventListener('dispose',()=>{geo.dispose();mat.dispose()});parent.add(mesh);
}
