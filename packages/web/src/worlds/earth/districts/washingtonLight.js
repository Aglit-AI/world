// See NCPC 6176, project narrative p. 7. Treat positions and the
// distribution as estimates. All lamps share one draw in this block.
import {G} from '../../../core.js';
import {miniature} from './miniatures.js';
import {east} from './washingtonPlan.js';

const prefix='dc-washington/G/',revision='washington-lights-2';
const dusk=()=>Math.min(1,Math.max(0,G.env.night||0));
export function fixtures(){
  const kit=miniature(),list=[];
  let first=0;
  function add(id,kind,position,color,control,cols,rows,point,wrap){
    const count=6*cols*rows;
    list.push({id:prefix+id,kind,position,color,control,level:'G',group:revision,first,count,
      lightSource:true,glass:null,estimated:true,trainingEligible:false});
    first+=count;
    kit.surface(cols,rows,(u,v)=>[...point(u,v),color],wrap);
  }
  function sconce(i,x,y,z){
    add('sconce-'+i,'sconce',[x,y,z],'#ffecc9','room',8,6,(u,v)=>{
      const a=u*2*Math.PI;
      return [x+.078*Math.cos(a),y+.61*(v-.5),z+.068*Math.sin(a)];
    },true);
  }
  function wall(frame,s){
    const {half,edge,neck}=east,span=(edge-neck)/5;
    for(let i=0;i<5;i++){
      const id=s+'-'+i,x=neck+(i+.5)*span,z=s*(half-.098);
      // Five-foot grazers are recessed behind the granite sill.
      frame.box('#756e68',x,.182,z,1.574,.076,.084);
      add('grazer-'+id,'linear LED',[x,.222,z],'#ffdfaa','dusk',1,1,
        (u,v)=>[x+1.524*(u-.5),.222,z+.047*(v-.5)],false);
      if(i===4)continue;
      const b=s*(half-.23);
      frame.box('#464441',x,4.91,b,.458,.11,.26);
      for(const j of [-1,1]){
        const a=x+.112*j;
        frame.rod('#403d38',[a,4.706,b],[a,4.87,b],.085);
        add('task-'+id+'-'+j,'downlight',[a,4.705,b],'#fff0ce','room',8,1,(u,v)=>{
          const t=u*2*Math.PI;
          return [a+.061*v*Math.cos(t),4.705,b+.061*v*Math.sin(t)];
        },true);
      }
    }
  }
  function install(group,stone,glass){
    const lamps=kit.mesh(group),m=lamps.material;
    Object.assign(lamps.userData,{fixtures:list,lightSource:true,revision,training:false});
    m.emissive.setHex(0xffefd7);
    m.customProgramCacheKey=()=>revision;
    m.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n totalEmissiveRadiance *= diffuseColor.rgb;');
    };
    lamps.onBeforeRender=()=>{m.emissiveIntensity=.09+.53*dusk()};
    receive(stone,false);
    receive(glass,true);
  }
  return {wall,sconce,install};
}

// Local fragments only. The two lamp rows have regular spacing, so the
// nearest bay can be found without a light loop or a per-lamp shadow pass.
// The grazing response is confined to the side sheets above the sill.
function receive(mesh,pane){
  const mat=mesh.material,power={value:dusk()};
  mesh.userData.receivesFixtureGroup=revision;
  mat.customProgramCacheKey=()=>revision+(pane?'-side':'-solid');
  mesh.onBeforeRender=()=>{power.value=dusk()};
  mat.onBeforeCompile=shader=>{
    shader.uniforms.entryNight=power;
    shader.vertexShader='varying vec3 entryPoint;\n'+shader.vertexShader.replace(
      '#include <begin_vertex>','#include <begin_vertex>\n entryPoint=position;');
    const spill=pane?
      'float side=step(4.52,abs(p.z))*step(10.79,p.x);'+
      'float pool=side*entryNight*.76/(1.+.91*p.y*p.y);':
      'float seatX=clamp(floor(p.x/2.56+.5),-1.,1.)*2.56;'+
      'vec3 s=p-vec3(seatX,2.09,3.551);'+
      'float wall=step(1.65,p.z)*step(p.z,3.73)*step(abs(p.x),3.83)*step(p.y,2.93);'+
      'float pool=wall*(.11+.39*entryNight)/(1.+2.4*dot(s,s));'+
      'float bay=clamp(floor((p.x-10.8)/1.698),0.,3.);'+
      'vec3 d=vec3(p.x-(11.649+bay*1.698),p.y-4.705,abs(p.z)-4.31);'+
      'float lane=step(10.8,p.x)*step(p.x,17.56)*step(p.y,4.706);'+
      'pool+=lane*(.065+.29*entryNight)/(1.+.105*dot(d,d)+.55*d.z*d.z);';
    shader.fragmentShader='uniform float entryNight; varying vec3 entryPoint;\n'+
      shader.fragmentShader.replace('#include <lights_fragment_end>',
        '#include <lights_fragment_end>\n {vec3 p=entryPoint;'+spill+
        'reflectedLight.indirectDiffuse+=diffuseColor.rgb*pool*vec3(1.,.73,.45);}');
  };
}
