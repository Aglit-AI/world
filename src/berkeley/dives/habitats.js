import {bottomKey} from './ranges.js';
import {marineLife} from '../../wildlife/marineLife.js';
import {oceanFigure} from '../../wildlife/oceanFigure.js';

// A site has a deterministic population, not a saved object per resident.
// Cell address and taxon fix each individual's position, scale and orientation.
function random(i,j,k){
  let h=Math.imul(i,374761393)^Math.imul(j,668265263)^Math.imul(k,1274126177);
  h=Math.imul(h^(h>>>13),1274126177);
  return ((h^(h>>>16))>>>0)/4294967296;
}
export function habitats(T,scene,location,bottom,clock,mobile,rocks){
  const {dive:site,grid,loc}=location;
  const lonScale=111195*Math.cos(loc[0]*Math.PI/180);
  const at=(x,z)=>grid?.[bottomKey(loc[0]-z/111195,loc[1]+x/lonScale)];
  const visitors=new Set(['shark','cetacean','pinniped','dolphin','seal','whale','sirenian','turtle','puffer','pipefish','ray','snake','cuttle']);
  const roster=marineLife.filter(r=>r.sites.includes(site)||grid&&(r.mode!=='water'||r.shape==='angler'||visitors.has(r.shape)));
  if(site==='epr')roster.push({shape:'chimney',size:5,spacing:11,min:2400,max:2700});
  const active=new Map(),temp=new T.Object3D(),color=new T.Color();
  const radius=mobile?21:31;
  function batch(spec,cap){
    const {shape}=spec;
    const geometry=oceanFigure(T,shape,spec.row?.[0],spec);
    if(spec.mode!=='water')geometry.computeBoundingBox();
    const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
    const motion=shape==='ray'?'transformed.y+=.16*sin(t*2.7+phase+abs(position.z)*3.)*smoothstep(.09,.48,abs(position.z));':
      shape==='snake'||shape==='eel'?'transformed.z+=.054*sin(t*3.5+phase+position.x*9.);':
      shape==='shark'?'transformed.z+=.095*sin(t*3.+phase)*smoothstep(.05,.48,-position.x);':
      visitors.has(shape)?'transformed.y+=.08*sin(t*2.4+phase)*smoothstep(.06,.49,-position.x);':
      shape==='fish'||shape==='lantern'?'transformed.z+=.092*sin(t*6.+position.x*5.+phase)*smoothstep(.01,.48,-position.x);':
      shape==='rockfish'?'transformed.z+=.048*sin(t*3.+phase)*smoothstep(.12,.48,-position.x);transformed.y+=.024*sin(t+phase);':
      shape==='krill'?'transformed.y+=.42*sin(t*1.4+phase);transformed.z+=.13*sin(t*6.+phase)*smoothstep(.04,.46,-position.x);':
      shape==='crab'?'transformed.x+=.036*sin(t*1.6+phase)*smoothstep(.08,.31,-position.z);':
      shape==='otter'?'transformed.x+=.065*sin(t*3.+phase)*smoothstep(.05,.56,position.z);transformed.y+=.11*sin(t+phase);':
      shape==='octopus'?'transformed.z+=.028*sin(position.x*15.+t*1.9+phase)*smoothstep(.16,.5,length(position.xz));':
      shape==='squid'?'transformed.z+=smoothstep(.06,.52,position.x)*.064*sin(t*1.7-position.x*9.); transformed.y+=.018*sin(t+position.x*5.);':
      spec.mode==='plant'?'transformed.x+=position.y*.069*sin(t*.84+position.y*3.+phase);':
      spec.mode==='water'?'transformed.y+=.15*sin(t+phase);':
      ['worm','fan','deepfan','anemone'].includes(shape)?'transformed.z+=position.y*.065*sin(t+phase);':'';
    if(motion){
      material.customProgramCacheKey=()=>shape+motion;
      material.onBeforeCompile=shader=>{
        shader.uniforms.oceanTime=clock;
        shader.vertexShader='uniform float oceanTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',
          '#include <begin_vertex>\nfloat t=oceanTime;float phase=instanceMatrix[3].x*1.7;'+motion);
        // Keep foreground fronds from filling the camera. Discard only
        // close fragments, preserving the rooted plants behind the pilot.
        if(shape==='kelp')shader.fragmentShader=shader.fragmentShader.replace('#include <clipping_planes_fragment>',
          '#include <clipping_planes_fragment>\n if(length(vViewPosition)<3.4) discard;');
      };
    }
    if(shape==='angler'){
      material.customProgramCacheKey=()=> 'angler';
      material.onBeforeCompile=shader=>{
        shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n totalEmissiveRadiance+=step(.7,vColor.g)*vec3(.26,.88,.86);');
      };
    }
    if(shape==='jelly'){
      material.emissive.setHex(0x224599);
      material.onBeforeRender=()=>{material.emissiveIntensity=.68+.62*Math.cos(clock.value*3)};
    }
    const mesh=new T.InstancedMesh(geometry,material,cap);
    mesh.name=spec.row?.[1]||shape;mesh.count=0;mesh.frustumCulled=false;
    scene.add(mesh);active.set(spec,mesh);return mesh;
  }
  function release(spec){
    swimmers.delete(spec);
    const m=active.get(spec);
    if(!m)return;
    scene.remove(m);m.geometry.dispose();m.material.dispose();m.dispose();active.delete(spec);
  }
  // Short patrols use the same instance transforms for rendering and picking.
  // The camera does not move them. Keep their full path over open water.
  // Small shoals are a visual approximation, never an abundance estimate.
  const schooling=new Set(['Clupeidae','Engraulidae','Atherinidae','Osmeridae','Caesionidae','Myctophidae','Carangidae','Scombridae']);
  const swimmers=new Map();
  function swim(){
    for(const [spec,patrol] of swimmers){
      const mesh=active.get(spec);
      if(!mesh)continue;
      const radius=spec.shape==='angler'?.26:Math.min(8,2+spec.size);
      for(let i=0;i<mesh.count;i++){
        const spot=patrol[i],member=spot.member||0;
        const a=spot.angle+clock.value*(spec.size>5?.085:.16)-Math.ceil(member/2)*.24;
        const r=radius+(member%2?1:-1)*Math.ceil(member/2)*.28;
        temp.position.set(spot.px+r*Math.sin(a),-spot.depth,spot.pz+r*Math.cos(a));
        temp.rotation.y=a;temp.scale.setScalar(spot.scale*(1-.09*Math.sin(member*2)));temp.updateMatrix();
        mesh.setMatrixAt(i,temp.matrix);
      }
      mesh.instanceMatrix.needsUpdate=true;
    }
  }
  let lastX,lastZ,lastY;
  let reports,drift,loading,pending=[],sampleDepth,sampleFloor,recheck=0;
  function update(x,y,z){
    const floor=bottom(x,z),near=floor-y<=(mobile?25:35);
    const changed=sampleDepth==null||Math.abs(y-sampleDepth)>=12||
      near!==(sampleFloor!=null)||(near&&Math.abs(floor-sampleFloor)>=12);
    if(changed&&!loading&&clock.value>=recheck&&location.continuous&&globalThis.DecompressionStream){
      loading=new AbortController();
      const {signal}=loading;
      recheck=clock.value+1.5;
      reports=import('../../wildlife/seaCatalog.js').then(({neighbors})=>neighbors(loc,location.seed,mobile,signal,floor,y)).then(({found:extra,drift:layers})=>{
        if(signal.aborted)return;
        drift=layers;
        sampleDepth=y;sampleFloor=near?floor:null;
        const keep=new Set(extra.map(s=>s.row[0]));
        for(let i=roster.length-1;i>=0&&roster[i].regional;i--){
          const spec=roster[i];
          if(!keep.delete(spec.row[0])){release(spec);roster.splice(i,1)}
        }
        pending=extra.filter(s=>keep.has(s.row[0]));
        lastX=undefined;
      }).catch(error=>{
        if(!signal.aborted){recheck=clock.value+12;console.warn('Marine reports unavailable',error)}
      }).finally(()=>{if(!signal.aborted)loading=null});
    }
    // Spread first-time geometry construction across frames on phones.
    if(pending.length){roster.push(pending.pop());lastX=undefined}
    const ix=Math.round(x/3),iz=Math.round(z/3),iy=Math.round(y/2);
    if(ix===lastX&&iz===lastZ&&iy===lastY)return swim();
    lastX=ix;lastZ=iz;lastY=iy;
    const nearby=grid?new Set():null;
    if(grid)for(const u of [-radius,radius])for(const v of [-radius,radius]){
      for(const id of at(x+u,z+v)||[])nearby.add(id);
    }
    for(const spec of roster){
      const {shape,size,min,max,mode}=spec;
      const little=spec.regional&&(shape==='fish'||shape==='lantern')&&size<=.55;
      const spacing=little?5:spec.spacing;
      const water=mode==='water',squid=shape==='squid';
      const id=spec.row?.[0]||23,range=squid?32:radius;
      const moving=water||['crab','octopus','lobster','shrimp','rockfish'].includes(shape);
      const salt=moving?id^(location.seed||0):id;
      const authored=!spec.row||spec.sites.includes(site);
      if(!spec.regional&&!authored&&!nearby?.has(id)){release(spec);continue}
      const visitor=visitors.has(shape)||shape==='fish'||shape==='lantern';
      const tracked=swimmers.get(spec)?.[0];
      // Keep the same patrol across vertical bands and cell boundaries.
      const reach=little?13:range+12;
      if(tracked&&(tracked.px-x)**2+(tracked.pz-z)**2+(tracked.depth-y)**2<reach*reach)continue;
      const shoal=(shape==='fish'||shape==='lantern')&&size<=.55&&schooling.has(spec.row?.[6]);
      // Each patrol uses a separately checked local route, sharing one mesh.
      const members=shoal?(mobile?3:5):1;
      const routes=little?(mobile?4:7):1;
      const cap=shoal||little?routes*members:shape==='krill'?(mobile?12:24):visitor||squid||shape==='angler'?1:
        spec.regional?(mobile?3:6):shape==='rockfish'?(mobile?5:9):
        shape==='grass'?(mobile?55:90):shape==='kelp'?(mobile?20:36):
        size<.6?(mobile?18:30):(mobile?9:17);
      if(y<min-range||y>max+range){release(spec);continue}
      // Bound the neighborhood by the instance budget even in dense meadows.
      const cx=Math.round(x/spacing),cz=Math.round(z/spacing);
      const n=Math.min(Math.ceil(range/spacing)+1,Math.ceil(Math.sqrt(cap))+1);
      const candidates=[];
      for(let i=cx-n;i<=cx+n;i++)for(let j=cz-n;j<=cz+n;j++){
        const home=authored&&i===0&&j===0;
        // Leave open patches between clusters. Do not move fixed colonies
        // or resample a crab when the camera turns.
        if(!home&&moving&&!squid&&random(Math.floor(i/3),Math.floor(j/3),salt+7)<.18)continue;
        let px=(i+random(i,j,salt)-.5)*spacing,pz=(j+random(i,j,salt+1)-.5)*spacing;
        if(home){
          const angle=id*2.4;
          px=3.7*Math.sin(angle);pz=-4+1.8*Math.cos(angle);
          if(shape==='squid'||shape==='otter'){px=0;pz=-6}
          if(shape==='crab'){px=-.72;pz=-2.4}
          if(shape==='lobster'||shape==='octopus'){px=1;pz=-3}
          if(shape==='chimney'){px=-2;pz=-7}
        }
        if(shape==='kelp'&&Math.abs(px)<2.4&&pz>-5&&pz<10)continue;
        if(site==='epr'&&Math.hypot(px,pz)>42)continue;
        const distance=(x-px)**2+(z-pz)**2;
        if(distance>range*range)continue;
        if(!spec.regional&&!authored&&!at(px,pz)?.includes(id))continue;
        const floor=bottom(px,pz);
        let depth=floor;
        if(water){
          const shallow=Math.max(min,size*(visitor?.34:.18)),deep=Math.min(floor-size*.4,max);
          if(deep<shallow)continue;
          // Pelagic strata are fixed independently of the viewer's exact depth.
          const step=shape==='krill'?2:little?4:spec.regional?8:squid?160:shape==='angler'?55:15,level=Math.max(0,Math.round((y-shallow)/step));
          depth=Math.min(deep,shallow+(level+random(i,j,salt+5)*.44)*step);
          if(squid&&home)depth=1200;
          if(shape==='otter'&&home)depth=1.4;
        }
        if(visitor){
          const r=Math.min(8,2+size)+size*.5+(shoal?.56:0);
          if(depth<.32*size||floor-depth<.34*size)continue;
          if(Math.min(bottom(px+r,pz),bottom(px-r,pz),bottom(px,pz+r),bottom(px,pz-r))<depth+.4*size)continue;
        }
        if(depth<min||depth>max||depth>floor||Math.abs(depth-y)>range)continue;
        if(!water&&floor<Math.max(1,size*.24))continue;
        if(!water){
          const stone=rocks.top(px,pz);
          if(shape==='crab'&&stone>-floor+.04&&[63697,49504,489750,127703].includes(id))continue;
          if(shape==='grass'&&stone>-floor+.08)continue;
          depth=Math.min(depth,-stone);
          if(depth<min)continue;
        }
        const scale=Math.min(size*(.83+.3*random(i,j,salt+3)),water?Infinity:floor*.96);
        candidates.push({px,pz,depth,distance:distance+(depth-y)**2,scale,angle:home&&squid?.25:random(i,j,salt+2)*6.28});
      }
      if(!candidates.length){release(spec);continue}
      candidates.sort((a,b)=>a.distance-b.distance);
      const mesh=active.get(spec)||batch(spec,cap);
      if(visitor||shape==='angler'){
        const patrol=candidates.slice(0,routes);
        candidates.length=0;
        for(const anchor of patrol){
          candidates.push(anchor);
          for(let member=1;member<members;member++)candidates.push({...anchor,member});
        }
        swimmers.set(spec,candidates);
      }
      if(shape==='krill'){
        // One small sample of a swarm in a single instanced batch.
        const anchor=candidates[0];
        candidates.length=0;
        for(let k=0;k<cap;k++){
          const px=anchor.px+.9*(random(k,2,salt)-.5),pz=anchor.pz+.6*(random(k,3,salt)-.5);
          const depth=anchor.depth+.38*(random(k,4,salt)-.5);
          if(depth<min||depth>max||depth>bottom(px,pz)-size||depth<size)continue;
          candidates.push({px,pz,depth,scale:size*(.87+.25*random(k,5,salt)),angle:anchor.angle+.6*random(k,6,salt)});
        }
      }
      mesh.count=Math.min(cap,candidates.length);
      for(let k=0;k<mesh.count;k++){
        const p=candidates[k];
        temp.position.set(p.px,-p.depth,p.pz);
        temp.rotation.y=p.angle;temp.scale.setScalar(p.scale);temp.updateMatrix();
        mesh.setMatrixAt(k,temp.matrix);
        mesh.setColorAt(k,color.setScalar(.76+.4*Math.abs(Math.sin(p.angle*31))));
      }
      mesh.instanceMatrix.needsUpdate=mesh.instanceColor.needsUpdate=true;
    }
    swim();
  }
  function clear(){
    loading?.abort();loading=null;drift=null;pending=[];sampleDepth=sampleFloor=undefined;recheck=0;
    while(roster.at(-1)?.regional)roster.pop();
    swimmers.clear();
    for(const spec of active.keys())release(spec);
    lastX=undefined;
  }
  const matrix=new T.Matrix4(),point=new T.Vector3(),center=new T.Vector3(),extent=new T.Vector3();
  function pick(test){
    for(const [spec,mesh] of active){
      if(!spec.row||!mesh.visible)continue;
      // A flat star and a tall fan have very different centres. Use the
      // resident model bounds once per batch rather than a generic lift.
      // Focus the visible swarm at the mean of its member positions.
      // The normal Examine distance/pixel filters apply to the cluster.
      if(spec.shape==='krill'&&mesh.count){
        center.set(0,0,0);
        for(let i=0;i<mesh.count;i++){
          mesh.getMatrixAt(i,matrix);
          center.add(point.setFromMatrixPosition(matrix));
        }
        center.multiplyScalar(1/mesh.count);
        test(center,spec.row,false,.62);
        continue;
      }
      const box=spec.mode!=='water'&&mesh.geometry.boundingBox;
      if(box){box.getCenter(center);box.getSize(extent)}
      for(let i=0;i<mesh.count;i++){
        mesh.getMatrixAt(i,matrix);
        const scale=matrix.getMaxScaleOnAxis();
        if(!box){
          test(point.setFromMatrixPosition(matrix),spec.row,false,scale);
          continue;
        }
        const width=Math.max(extent.x,extent.z)*scale,height=extent.y*scale;
        const slices=Math.min(6,Math.max(1,Math.ceil(height/Math.max(.8,width))));
        for(let j=0;j<slices;j++){
          point.copy(center);
          point.y=box.min.y+extent.y*(j+.5)/slices;
          point.applyMatrix4(matrix);
          test(point,spec.row,false,Math.max(width,height/slices),true);
        }
      }
    }
  }
  return {update,clear,pick,ready:()=>reports,driftAt:depth=>drift?.(depth)||0};
}
