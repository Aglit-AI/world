// Selected public spans traced on USC Libraries' Leavey tour p2.
// Enlarged crop at 1650 px page height, origin (88,980). Entrance (378,212).
// v = (py-212)*.08, depth = (378-px)*.081. Retain only the documented turn.
import * as T from 'three';
import {miniature} from './miniatures.js';
import {createStore,createSolids,box} from '../../../mechanics/climb/solids.js';
import {G} from '../../../core.js';
import {t} from '../../../i18n.js';
import {uscDirectory} from './uscFloorDirectory.js';
import {leaveyDirectory,leaveyLanding} from './uscLeaveyPlans.js';
import {handmade} from './handmade.js';

export function leaveyRooms(origin,floor,site,yaw,core=false,landing=false,ground){
  const group=new T.Group(),store=createStore(),kit=miniature(),lights=miniature();
  const building='usc-leavey',revision=landing?'leavey-10':core?'leavey-10-core':'leavey-10-entry',id='1',high=3.25;
  const [x,z]=site(0),y=origin.y+floor;
  group.position.set(origin.x+x,y,origin.z+z);
  group.rotation.y=yaw;
  group.name='Leavey Library · F1';
  Object.assign(group.userData,handmade,{revision,estimated:true,trainingEligible:false});
  const rooms=[],doors=[[0,0,2.4,0]],features=[],obstacles=[],furniture=[],components=[];
  const cream='#ebe2d2',grey='#868583',wood='#805338',carpet='#596774';
  function part(col,a,d,w,l,h,height,solid=false){
    kit.box(col,-d,h,a,l,height,w);
    if(!solid)return;
    const [X,Z]=site(-d,a);
    store.add(box(origin.x+X,origin.z+Z,l/2,w/2,yaw,y+h-height/2,y+h+height/2,'smooth',{noGrip:true}));
    obstacles.push([a,h-height/2,d,w,height,l]);
  }
  function area(name,x,z,w,d,kind='hall'){
    rooms.push({name,x,z,w,d,kind});
    part(carpet,x+w/2,z+d/2,w,d,-.075,.15);
    part(cream,x+w/2,z+d/2,w,d,high+.07,.14,true);
  }
  // The fixed sidelights reach 1.85 m either side of the door axis.
  // Keep the first return behind their outer edges, then narrow the hall.
  area('',-2.02,0,4.04,1.2);
  // The active doorway blends the floor into the existing terrain over
  // 1.1 m. Follow interiorPilot.surface in the same local frame. This
  // patch only dresses the threshold, not the undocumented ramp beyond.
  // Meet the interior flush, then lift clear of grade over the first cell.
  if(ground){
    kit.surface(4,5,(s,r)=>{
      const u=1.1*r,v=1.2-2.4*s;
      const [a,b]=site(u,v),h=ground(a,b,true);
      const rise=Number.isFinite(h)?(h-floor)*r:0;
      return [u,rise+.009*Math.min(1,5*r),v,'#c6b99f'];
    },false);
  }
  area(t('usc.entry','Main Entrance'),-1.7,1.2,3.4,core?11.8:12.8);
  if(core){
    // Tour p2: lift bank opposite the two restrooms. The octagonal
    // stair entrance lies at the end of the same transverse passage.
    area(t('usc.liftLobby','Elevator lobby'),-2.65,13,5.3,5.8);
    area('',-1.35,18.8,2.7,3.6);
    doors.push([0,13,3.08,0],[0,18.8,2.38,0]);
  }
  area(t('usc.circulation','Circulation'),1.7,4,13.3,5);
  area('',15,4,7.4,6.6);
  area(t('usc.study','Study area'),15,10.6,7.4,7.4,'room');
  doors.push([18.65,10.6,3.5,0]);
  // The two longer shared edges are actual portals, with no cross-wall.
  doors.push([1.7,6.5,0,4.68],[15,6.5,0,4.68]);
  function side(a,d0,d1){
    part(cream,a,(d0+d1)/2,.16,d1-d0,high/2,high,true);
    part(grey,a,(d0+d1)/2,.19,d1-d0,.09,.18);
  }
  function end(d,a,b){
    if(b<a)[a,b]=[b,a];
    part(cream,(a+b)/2,d,b-a,.16,high/2,high,true);
    part(grey,(a+b)/2,d,b-a,.19,.09,.18);
  }
  for(const s of [-1,1]){
    side(s*1.94,0,1.2);
    end(1.2,s*1.54,s*2.02);
  }
  side(-1.62,1.2,core?13:14);side(1.62,1.2,4);side(1.62,9,core?13:14);
  if(core){
    for(const sign of [-1,1]){
      side(sign*2.57,13,18.8);
      side(sign*1.27,18.8,22.4);
      end(13.08,sign*1.7,sign*2.65);
      end(18.72,sign*1.35,sign*2.65);
    }
    if(landing){
      // USC Bibliotech 2003 spread 14: warm walls and square tiled
      // landings. End at the split before the unmeasured first riser.
      const {start,end:stop,half}=leaveyLanding,len=stop-start,mid=start+len/2;
      rooms.push({name:t('floor.stairs','Stairs')+' · F1',x:-half,z:start,w:2*half,d:len,kind:'hall'});
      doors.push([0,start,2*half-.32,0]);
      part('#76624e',0,mid,2*half,len,-.075,.15);
      part(cream,0,mid,2*half,len,high+.07,.14,true);
      for(let i=0;i<5;i++)for(let j=0;j<5;j++)
        part((i+j)%2?'#c4ac86':'#cdb68f',(i-2)*.54,start+(j+.5)*len/5,.529,len/5-.011,.004,.008);
      for(const s of [-1,1]){
        part('#ae5433',s*1.27,mid,.16,len,high/2,high,true);
        part('#24565a',s*1.18,mid,.035,len,.075,.15);
      }
      end(stop-.08,-half,half);
    }else end(22.32,-1.35,1.35);
    // Fixed elevator leaves. Reference-only until the vertical section is known.
    for(const sign of [-1,1])part('#9a988d',2.47,15.85+sign*.39,.04,.75,1.1,2.2);
    part(grey,2.45,15.85,.08,1.85,2.25,.12);
  }else end(13.92,-1.7,1.7);
  end(4.08,1.7,22.4);end(8.92,1.7,15);
  end(10.6,15,16.9);end(10.6,20.4,22.4);
  side(15.08,9,18);side(22.32,4,18);end(17.92,15,22.4);
  // Collision-only glazing returns. The permanent facade owns both panes.
  for(const s of [-1,1]){
    obstacles.push([s*1.53,0,.07,.66,high,.14]);
    const [X,Z]=site(-.07,s*1.53);
    store.add(box(origin.x+X,origin.z+Z,.07,.33,yaw,y,y+high,'smooth',{noGrip:true}));
  }
  const counter=t('usc.circulation','Circulation');
  part(grey,10,8.35,5,.9,.51,1.02,true);
  part('#e4ded3',10,8.35,5.12,.98,1.06,.08,true);
  furniture.push([10,8.35,5.12,.98]);
  for(const a of [8.5,11.5]){
    part('#303139',a,8.55,.08,.08,1.25,.3);
    part('#303139',a,8.55,.5,.06,1.48,.33);
  }
  // Estimated loose furniture. Leave the full entry width clear for the
  // turn into study, and derive contacts and map marks from each top.
  for(const [a,d,w,l] of [[21.1,12.65,1.1,2.6],[18.7,16.4,2.6,1.1]]){
    part(wood,a,d,w,l,.75,.1,true);
    for(const s of [-1,1]){
      const along=l>w;
      part(grey,a+(along?0:s),d+(along?s:0),along?1:.13,along?.13:1,.35,.7,true);
    }
    furniture.push([a,d,w,l]);
  }
  for(const [a,d] of [[0,3],[0,10],[5,6.5],[10,6.5],[14,6.5],[18.7,7],[18.7,12],[18.7,16]]){
    part(grey,a,d,.58,1.32,high-.04,.08);
    lights.box('#fef8e9',-d,high-.09,a,1.24,.035,.49);
    components.push({id:building+'/1/panel-'+components.length,first:36*components.length,count:36,
      glass:null,lightSource:true,revision,estimated:true,light:{kind:'ceiling',control:'room',groupId:building+'/1',floorId:id,color:'#fff1db',position:[-d,high-.09,a]}});
  }
  const mesh=kit.mesh(group),emit=lights.mesh(group);
  // https://libraries.usc.edu/sites/default/files/2023-10/Leavey_Library_tour_guide.pdf#page=2
  // 2023 F1 plan: high confidence in the turn to circulation, dimensions estimated.
  // https://libraries.usc.edu/sites/default/files/styles/16_9_xlarge/public/2019-07/leavey-interior-circulation.jpg?itok=eFxyyZrN
  // USC 2019 upload: carpet at circulation (medium). Entry extent, 50 cm modules,
  // alternating pile and wear are low-confidence finish estimates.
  const size=256,pixels=new Uint8Array(size*size*4);
  let seed=96;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  for(let j=0;j<size;j++)for(let i=0;i<size;i++){
    const cross=((i>>6)^(j>>6))&1;
    const thread=cross?j:i;
    const joint=(i%64===0||j%64===0)?14:0;
    const value=Math.round(234+cross*6+noise()*20+5*Math.cos(thread*Math.PI/2)-joint);
    const offset=4*(j*size+i);
    pixels[offset]=pixels[offset+1]=pixels[offset+2]=value;
    pixels[offset+3]=255;
  }
  const pile=new T.DataTexture(pixels,size,size);
  pile.wrapS=pile.wrapT=T.RepeatWrapping;
  pile.generateMipmaps=true;
  pile.minFilter=T.LinearMipmapLinearFilter;
  pile.magFilter=T.LinearFilter;
  pile.anisotropy=4;
  pile.needsUpdate=true;
  const pos=mesh.geometry.attributes.position,uv=[];
  for(let i=0;i<pos.count;i++)uv.push(pos.getX(i),pos.getZ(i)+pos.getY(i));
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const grain=new T.DataTexture(new Uint8Array([232,234,236,255,247,248,248,255,245,244,242,255,238,237,237,255]),2,2);
  grain.wrapS=grain.wrapT=T.RepeatWrapping;
  grain.generateMipmaps=true;grain.minFilter=T.LinearMipmapLinearFilter;
  grain.repeat.set(8,8);grain.magFilter=T.LinearFilter;grain.needsUpdate=true;
  mesh.material.map=grain;
  mesh.userData.glazing={id:building+'/1/lining',revision,glass:false,lightSource:false};
  emit.userData.components=components;
  emit.material.emissive.setHex(0xfff1db);
  // Same local coordinates for each visible diffuser and its light on the
  // lining, floor and furniture. Keep this illumination within the F1 mesh.
  const panelPositions=components.map(c=>new T.Vector3(...c.light.position));
  const power={value:1};
  const update=()=>{
    power.value=T.MathUtils.lerp(.68,1,T.MathUtils.clamp(G.env?.night??0,0,1));
    emit.material.emissiveIntensity=power.value;
  };
  update();
  mesh.material.customProgramCacheKey=()=>revision;
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.leaveyPanels={value:panelPositions};
    shader.uniforms.leaveyPower=power;
    shader.uniforms.leaveyPile={value:pile};
    const attrs='varying vec3 leaveyPoint,leaveyNormal;\n';
    shader.vertexShader=attrs+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      leaveyPoint=position;
      leaveyNormal=normal;
    `);
    shader.fragmentShader=attrs+`
      uniform sampler2D leaveyPile;
      uniform float leaveyPower;
      uniform vec3 leaveyPanels[${panelPositions.length}];
      // The cross hall opens at both ends. A ray crossing either partition
      // must intersect the clear depth interval of that doorway.
      bool leaveyBlocked(vec3 ray,float partitionZ) {
        if(abs(ray.z)<.0001)return false;
        float along=(partitionZ-leaveyPoint.z)/ray.z;
        float depth=-(leaveyPoint.x+along*ray.x);
        return along>0. && along<1. && (depth<4.16 || depth>8.84);
      }
    `+shader.fragmentShader.replace('#include <map_fragment>',`
      // Local metres, continuous across the open turn. Fade modest wear
      // inside the clear door width without adding strips or collision.
      vec2 hall=vec2(-leaveyPoint.x,leaveyPoint.z);
      vec3 carpetSample=texture2D(leaveyPile,hall*.5).rgb;
      vec3 baseColor=diffuseColor.rgb;
      #include <map_fragment>
      if(abs(leaveyPoint.y)<.0001 && leaveyNormal.y>.9 && leaveyPoint.x<=0. && leaveyPoint.x>-22.4){
        float entry=length(hall-vec2(clamp(hall.x,0.,6.5),0.));
        float turn=length(hall-vec2(6.5,clamp(hall.y,0.,10.)));
        float wear=1.-smoothstep(.35,1.2,min(entry,turn));
        diffuseColor.rgb=baseColor*carpetSample*(1.+.055*wear);
      }
    `).replace('#include <opaque_fragment>',`
      float received=0.;
      for(int i=0;i<${panelPositions.length};i++){
        vec3 ray=leaveyPanels[i]-leaveyPoint;
        if(ray.y<=0. || leaveyBlocked(ray,1.7) || leaveyBlocked(ray,15.))continue;
        if(abs(ray.x)>.0001){
          float s=(-10.6-leaveyPoint.x)/ray.x;
          float v=leaveyPoint.z+s*ray.z;
          if(s>0. && s<1. && v>15. && (v<16.9 || v>20.4))continue;
        }
        float dist2=max(.01,dot(ray,ray));
        float cosine=max(0.,dot(leaveyNormal,ray)*inversesqrt(dist2));
        received+=cosine*ray.y*inversesqrt(dist2)*5./(1.+dist2);
      }
      outgoingLight+=diffuseColor.rgb*vec3(1.,.88,.71)*leaveyPower*received;
      #include <opaque_fragment>
    `);
  };
  const mark=(key,kind,name,x,z)=>features.push({id:building+'-'+key,kind,name,x,z,to:[],estimated:true});
  mark('entry','exit',t('usc.pavilion','Entrance Pavilion'),0,.65);
  features[0].outdoors=true;
  mark('desk','service',counter,10,7.1);
  const live={building,revision,id,y:0,rooms,doors,features,furniture,links:[],estimated:true,
    trainingEligible:false,source:'https://libraries.usc.edu/sites/default/files/2023-10/Leavey_Library_tour_guide.pdf#page=2'};
  const diagrams=leaveyDirectory(live);
  if(core){
    const reference=diagrams.find(f=>f.id==='1-guide');
    for(const [key,x,z] of [['usc-leavey-core-lift',2.38,15.85],['usc-leavey-octagon',0,landing?leaveyLanding.throat:22]]){
      const pin=reference.features.find(f=>f.id===key);
      if(pin)features.push({...pin,x,z,planOnly:true});
    }
  }
  const plans=uscDirectory(live,diagrams);
  const at=(u,v)=>rooms.find(r=>v>=r.x&&v<=r.x+r.w&&-u>=r.z&&-u<=r.z+r.d);
  return {group,store,floor,update,solids:createSolids([store]),glazedEntryId:'usc-leavey-front',
    contains:(u,v)=>!!at(u,v),floorAt:()=>floor,
    mapAt(u,v){
      const room=at(u,v);
      if(room)return {plans,id,x:v,z:-u,name:'Leavey Library',room:room.name||t('usc.passage','Passage'),planAngle:Math.PI/2-yaw,outline:true,obstacles};
    },
    dispose(){
      for(const ob of [mesh,emit]){ob.geometry.dispose();ob.material.dispose()}
      pile.dispose();grain.dispose();group.removeFromParent();
    }};
}
