// Caltech Filming, Garden of the Associates, April 2025. The path
// junction comes from the campus tile. Paving and lamp offsets estimated.
import {round} from '../climb/solids.js';
import {LANTERN} from '../anime/look/palette.js';

const courts=new WeakMap();
const posts=[[-7.6,-12.4],[7.7,-12.4],[7.7,-3.2]];
export function gardenSite(cell,{x,z}){
  if(!cell||cell.sites.some(s=>s.id==='caltech-dabney-garden'))return;
  const ring=[[-9,-18],[9,-18],[9,-.45],[-9,-.45]].map(([a,c])=>[x+a,z+c]);
  cell.sites.push({id:'caltech-dabney-garden',kind:'monument',x,z:z-9,ring,
    draw(site,ground,{parent},store,offset){
      // The site and elevation are mounted in this order in the same
      // owner block. Keep the grade and collision handles local to it.
      courts.set(parent,{ground,store,offset,x,z});
    }});
}

export function gardenSurfaces({T,parent,box,night}){
  const court=courts.get(parent);
  if(!court)return;
  courts.delete(parent);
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
  const geo=new T.PlaneGeometry(18,17.55,36,36);
  geo.rotateX(-Math.PI/2);geo.translate(0,0,-9.225);
  const p=geo.attributes.position,energy=new Float32Array(p.count);
  for(let i=0;i<p.count;i++){
    const a=p.getX(i),c=p.getZ(i),h=ground(x+a,z+c)-datum+.049;
    p.setY(i,h);
    for(const {position:[u,v,w]} of lamps){
      const d=(u-a)**2+(w-c)**2;
      if(d<36)energy[i]+=9*(v-h)*(1-d/36)**2/(1+d+(v-h)**2)**1.5;
    }
  }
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
}
