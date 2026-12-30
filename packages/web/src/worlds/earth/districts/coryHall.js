// Campus survey slot 1. Reproject sw-1 onto the pilot's +X outward frame.
// The district owns the exterior flights. Only the public arrival is fitted.
import * as T from 'three';
import {handmade} from './handmade.js';
import {miniature} from './miniatures.js';
import {aggregateFinish,site,yaw,westOf} from './coryWest.js';
import {box,createStore,createSolids} from '../../../mechanics/climb/solids.js';

const id='campus-slot-1',revision='cory-sw-5',D=21,H=5.6,S=2.4,A=4,B=10.6,C=12,E=18.6;
export function coryEntry(district){
  const host=district.list.find(b=>b.name==='Cory Hall'&&Math.abs(b.x-22.7)<.2&&Math.abs(b.z+331.6)<.2);
  if(!host)return [];
  const survey=district.outer.height;
  const floor=survey(...site(0)),rise=survey(-.2,-356.6)-floor;
  if(!(rise>6&&rise<8))return [];
  return [{...handmade,id,host,name:'Cory Hall',site,yaw,floor,offset:.78,radius:1.75,
    bind(){return !!westOf(host)},
    get source(){return westOf(host)?.door},
    get threshold(){return westOf(host)?.door},doorType:'hinged',glazedEntry:true,previewGlass:true,
    depth:D,half:H,ceiling:rise+3.65,exit:'Cory Hall',
    create(origin){
      const west=westOf(host);
      return west&&arrival(origin,west,district.lighting.night);
    }}];
}

function arrival(origin,west,night){
  const {floor,rise}=west;
  const lamps=miniature(),components=[];
  const group=new T.Group(),kit=miniature(),store=createStore(),seats=[];
  const y=origin.y+floor,top=rise+3.65,mid=rise/2;
  group.position.set(origin.x-7.8,y,origin.z-312.4);
  group.rotation.y=yaw;
  group.name='Cory Hall';
  Object.assign(group.userData,handmade,{entrance:id,revision,confidence:1,trainingEligible:false});
  const wall='#e4ded0',base='#343b40',oak='#ad7142',teal='#23595a',alloy='#adbac0',gold='#cb8b36';
  // d increases into the building. All movement and plan coordinates use metres.
  const draw=(color,d,h,v,w,t,l)=>kit.box(color,-d,h,v,w,t,l);
  function solid(color,d,h,v,w,t,l,prop=false){
    draw(color,d,h,v,w,t,l);
    const [x,z]=site(-d,v);
    store.add(box(origin.x+x,origin.z+z,w/2,l/2,yaw,y+h-t/2,y+h+t/2,
      prop?'thing':'smooth',{noGrip:!prop}));
  }
  const hall=(S-H)/2,width=H+S,shaft=(S+H)/2,span=H-S;
  draw('#aeaaa1',D/2,-.09,0,D,.18,H*2);
  solid('#c9c4b7',D/2,rise-.14,hall,D,.28,width);
  solid(wall,D/2,top+.1,0,D,.2,H*2);
  solid(wall,D+.09,top/2,0,.18,top,H*2);
  for(const sign of [-1,1])solid(wall,D/2,top/2,sign*(H+.09),D,top,.18);
  // Local walking switches stores at the sill. Index the actual exterior
  // contacts by reference. The pilot supplies the short jamb returns.
  for(const q of west.contacts)store.add(q);
  for(const sign of [-1,1]){
    const [x,z]=site(-.19,sign*(H+1.2)/2);
    store.add(box(origin.x+x,origin.z+z,.19,(H-1.2)/2,yaw,y,y+top,'smooth',{noGrip:true}));
  }
  // Short landing between two 22-riser runs. The smooth contact is the
  // mean tread line. Full partitions prevent side entry into the shaft.
  const ramp=d=>mid*(T.MathUtils.clamp((d-A)/(B-A),0,1)+T.MathUtils.clamp((d-C)/(E-C),0,1));
  solid(wall,(A+E)/2,top/2,S,E-A,top,.16);
  solid(wall,A/2,(top+rise)/2,S,A,top-rise,.16);
  solid(wall,A,(top+rise)/2,shaft,.16,top-rise,span);
  // Support the upper slab from below without covering the last tread.
  draw(wall,E+.08,(rise-.26)/2,shaft,.16,rise-.26,span);
  solid(wall,(D+E)/2,rise/2,S,D-E,rise,.16);
  draw('#b7b4a9',(D+E)/2,rise-.13,shaft,D-E,.26,span);
  draw('#bab7af',(B+C)/2,mid-.1,shaft,C-B,.2,span);
  for(const start of [A,C])for(let i=0;i<22;i++){
    const d=start+(i+.5)*.3,h=ramp(d);
    draw('#b6b3ac',d,h-.1,shaft,.3,.2,span);
    draw(base,d-.133,h+.002,shaft,.028,.004,span);
  }
  for(const v of [S+.18,H-.15])for(const [a,b] of [[A,B],[B,C],[C,E]]){
    kit.rod(alloy,[-a,ramp(a)+.94,v],[-b,ramp(b)+.94,v],.038);
    const posts=Math.ceil((b-a)/1.1-1e-6);
    for(let j=0;j<posts;j++){
      const d=a+(b-a)*j/posts;
      draw(alloy,d,ramp(d)+.44,v,.046,1,.046);
    }
    if(b===E)draw(alloy,b,ramp(b)+.44,v,.046,1,.046);
  }
  for(const v of [S+.18,H-.15]){
    const [x,z]=site(-(A+E)/2,v);
    store.add(box(origin.x+x,origin.z+z,(E-A)/2,.04,yaw,y,y+rise+.978,'smooth',{
      noGrip:true,sampleTop:(px,pz)=>y+.978+ramp((A+E)/2-(px-origin.x-x)*Math.cos(yaw)+(pz-origin.z-z)*Math.sin(yaw))
    }));
  }
  // map-ref: cal-cory-sw
  // F1 and F2, UC Berkeley ODAC, Accessible entrances (undated, checked 2026-12-28).
  // https://odac.berkeley.edu/wayfinding/campus-buildings/cory-hall
  // R+C 2018 CAAN 1325 section and corridor photo. No surveyed room plan. Prior Google views:
  // F1 March 2025 glass pair https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.8748721,-122.2580155&heading=82&pitch=0&fov=16
  // F2 October 2025 north approach https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.87533,-122.25785&heading=170&pitch=0&fov=85
  // Metres [v,-u] from SW (-7.8,-312.4), rotated by yaw along the mapped west edge.
  // ODAC locates NW on F2, outside this SW model at about [40.4,19.5].
  // No verified passage to NW. Both halls, stair link and floor rise are estimates.
  const plans=[],landing=(B+C)/2;
  for(const level of [1,2]){
    const h=level===1?0:rise,ceiling=level===1?rise-.28:top;
    const furniture=[];
    // R+C p.12 transverse strips. Positions and lengths are estimates.
    draw(base,D/2,h+.16,-H+.035,D,.32,.07);
    draw(teal,D/2,h+.38,-H+.034,D,.08,.064);
    for(const d of [3,7,11,15,19]){
      draw(alloy,d,ceiling-.045,hall,.29,.09,4.9);
      for(const sign of [-1,1]){
        const z=hall+sign*1.205;
        lamps.box('#fff8e8',-d,ceiling-.122,z,.21,.064,2.37);
        components.push({id:id+'/F'+level+'/strip/'+d+'/'+sign,lightSource:true,
          control:'room',estimated:true,position:[-d,ceiling-.122,z]});
      }
      draw('#807f77',d,h+.002,hall,.012,.004,width);
    }
    for(const d of [6,14]){
      solid(teal,d,h+.22,-4.84,2.64,.44,.72,true);
      solid(oak,d,h+.48,-4.84,2.64,.08,.76,true);
      solid(oak,d,h+.82,-5.19,2.64,.60,.09,true);
      seats.push({x:-d,y:h,z:-4.84,yaw:0,width:2.64,height:.52});
      furniture.push([-5.22,d-1.32,.76,2.64]);
    }
    draw(teal,10,h+1.65,-5.54,6.6,1.64,.08);
    for(let i=0;i<7;i++){
      const x=8+i*.6,k=h+1.08+i*.18;
      draw(gold,(x+6.9)/2,k,-5.485,x-6.9,.028,.024);
      draw(gold,x,(k+h+2.4)/2,-5.485,.028,h+2.4-k,.024);
      draw(alloy,x,k,-5.46,.105,.105,.028);
    }
    const name='Floor '+level;
    // Each landing opens into the hall only where the partition ends.
    const lo=level===1?0:E,hi=level===1?A:D;
    const doors=[[S,(lo+hi)/2,0,hi-lo]];
    if(level===1)doors.unshift([0,0,2.4,0]);
    plans.push({id:String(level),name,building:id,revision,y:h,estimated:true,excerpt:true,
      source:'https://odac.berkeley.edu/wayfinding/campus-buildings/cory-hall',
      rooms:[{id:'sw.'+level,kind:'hall',name:'Hall',x:-H,z:0,w:width,d:D},
        {id:'flight.'+level,kind:'stairs',name:'Stairs',x:S,z:level===1?0:landing,w:span,d:level===1?landing:D-landing}],
      doors,furniture,
      features:[{id:'stair.'+level,kind:'stairs',name:'Stairs to Floor '+(3-level),x:shaft,z:level===1?A:E,to:[String(3-level)],estimated:true},
        ...(level===1?[{id:'SW1',kind:'exit',name:'Southwest exit · F1',x:0,z:0,to:[],estimated:true}]:[])]});
  }
  const mesh=kit.mesh(group);
  aggregateFinish(mesh);
  const light=lamps.mesh(group);
  Object.assign(light.userData,{lightSource:true,control:'room',components,id:id+'/strips'});
  light.material.emissive.setHex(0xfff2da);
  light.material.onBeforeCompile=shader=>{
    shader.uniforms.coryNight=night;
    shader.fragmentShader='uniform float coryNight;\n'+shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance*=mix(.50,1.05,coryNight);');
  };
  // Two banks of five transverse strips. Confine diffuse falloff to the
  // occupied side of the stair partition and the current slab interval.
  // No point lights, additional passes or per-frame scene queries.
  group.userData.bakedLighting={source:'cory-strips',emitters:components.length,layers:2};
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.coryNight=night;
    shader.uniforms.coryRise={value:rise};
    const varying='varying vec3 coryPosition;\n';
    shader.vertexShader=varying+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n coryPosition=position;');
    shader.fragmentShader=varying+'uniform float coryNight,coryRise;\n'+shader.fragmentShader.replace(
      '#include <opaque_fragment>',`
        float depth=-coryPosition.x;
        float center=3.+4.*clamp(floor((depth-1.)*.25),0.,4.);
        vec2 delta=vec2(depth-center,max(0.,abs(coryPosition.z+1.6)-2.4));
        float upper=step(coryRise-.01,coryPosition.y);
        float below=mix(coryRise-.434,coryRise+3.496,upper)-coryPosition.y;
        float spill=(1.-smoothstep(2.32,2.41,coryPosition.z))*smoothstep(0.,.45,below);
        float falloff=spill/(1.+.24*dot(delta,delta)+.025*below*below);
        outgoingLight+=diffuseColor.rgb*vec3(1.,.91,.77)*falloff*mix(.30,.85,coryNight);
        #include <opaque_fragment>
      `);
  };
  const upper=height=>height>y+rise-1.6;
  function floorAt(u,v,height){
    if(v>S)return floor+ramp(-u);
    return floor+(upper(height)?rise:0);
  }
  return {group,store,seats,floor,sweepEntry:true,setEntranceProgress:west.move,solids:createSolids([store]),floorAt,
    mapAt(u,v,height){
      if(u>0||u< -D||Math.abs(v)>H)return;
      const level=v>S?-u>=landing:upper(height);
      return {plans,id:level?'2':'1',x:v,z:-u,name:group.name,room:v>S?'Stairs':undefined,outline:true};
    },
    dispose(){
      group.removeFromParent();
      group.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
      store.clear();
    }};
}
