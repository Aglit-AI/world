import * as T from 'three';
import {createStore,round} from '../../../mechanics/climb/solids.js';

// Narrow managed lanes can be the same width as a city street.
export function hasWalk(s){
  return s[4]>=7&&s[4]<=12&&!s.deck&&!s[7]&&s.road?.drivable&&
    !s.road.fast&&!s.road.ramp&&s.road.surface!=='unpaved';
}

// One shared lathe per silhouette. Black vertices take the instance's pole
// colour. Keep the glass and bronze independent of regional paint colours.
const fixtureHeight=4.69;
function fixtureGeometry(modern){
  const profile=modern?
    [[.18,0],[.18,.14],[.11,.18],[.085,.52],[.08,.55],[.058,4.22],
     [.1,4.26],[.14,4.32],[.15,4.33],[.31,4.53],[.32,4.54],[.32,4.62],[.15,4.69],[0,4.69]]:
    [[.22,0],[.22,.16],[.16,.2],[.115,.61],[.08,.66],[.054,3.76],
     [.14,3.79],[.2,3.92],[.195,3.93],[.265,4.39],[.32,4.4],[.32,4.45],[.09,4.61],[0,4.69]];
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10);
  const colors=[],body=new T.Color(0),glass=new T.Color('#ffe4b2'),brass=new T.Color('#b18c56');
  for(let i=0;i<geo.attributes.position.count;i++){
    const j=i%profile.length;
    colors.push(...(j===8||j===9?glass:!modern&&(j===4||j===7||j===10)?brass:body).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  return geo;
}

function fixtureMaterial(night){
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.lampDusk=night;
    shader.vertexShader='varying float lampGlass;\n'+shader.vertexShader.replace('#include <color_vertex>',`
      vColor=color.r==0. ? instanceColor : color;
      lampGlass=step(.98,color.r);
    `);
    shader.fragmentShader='uniform float lampDusk; varying float lampGlass;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.3,.86,.41)*lampDusk*lampGlass;');
  };
  return mat;
}

// One camera-local light map in metres. Red is occlusion and green is
// lamplight. Both ground meshes sample the same texture across tile seams.
export function streetLight(origin){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d',{alpha:false});
  const tex=new T.CanvasTexture(canvas);
  tex.flipY=false;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter;
  const center=new T.Vector2(),night={value:0};
  let revision=-1,next=0;
  function stamp(channel){
    const c=document.createElement('canvas');c.width=c.height=64;
    const brush=c.getContext('2d'),wash=brush.createRadialGradient(32,32,0,32,32,32);
    wash.addColorStop(0,channel);wash.addColorStop(.38,channel+'99');wash.addColorStop(1,channel+'00');
    brush.fillStyle=wash;brush.fillRect(0,0,64,64);return c;
  }
  const shade=stamp('#b00000'),pool=stamp('#00ed00');
  // The permanent survey and the streamed blocks share one atlas.
  // Only actual lamp lenses enter this list, never entire window batches.
  const fixtures=[],surveyLights=[],surveyWalls=new Path2D(),receivers=new WeakSet();
  function survey(houses){
    for(const b of houses){
      if(b.lift)continue;
      for(const ring of b.rim){
        if(!ring.length)continue;
        surveyWalls.moveTo(ring[0][0],ring[0][1]);
        for(const [x,z] of ring)surveyWalls.lineTo(x,z);
        surveyWalls.closePath();
      }
    }
  }
  function lantern(x,z,radius=5.2){
    if(Number.isFinite(x+z))surveyLights.push([x,z,radius]);
  }
  let ground,material;
  function block(parent,houses,trees,segments,sites,roads){
    const walls=new Path2D(),bridges=new Map(),lights=[];
    for(const b of houses){
      if(b.lift)continue;
      for(const ring of b.rim){
        walls.moveTo(...ring[0]);for(const [x,z] of ring)walls.lineTo(x,z);
        walls.closePath();
      }
      for(const {front:f} of b.outlets||[])lights.push([f.a+1.3*f.nx,f.c+1.3*f.nz,4.7]);
      if(!b.outlets?.length)for(const d of b.doors||[])
        lights.push([d.x+Math.sin(d.normal),d.z+Math.cos(d.normal),3.15]);
    }
    for(const s of segments){
      if(!s.deck||!s[7])continue;
      const [a,b,u,v,w]=s;
      if(!bridges.has(w))bridges.set(w,new Path2D());
      const path=bridges.get(w);path.moveTo(a-u/2,b-v/2);path.lineTo(a+u/2,b+v/2);
    }
    if(ground&&sites.some(p=>p.kind==='lamp')){
      const batches=[[],[]];
      let count=0;
      ctx.save();ctx.resetTransform();
      // Keep only mapped fixtures. A road centreline gives no evidence of a lamp.
      for(const {kind,x,z,streetStyle,id} of sites){
        if(kind!=='lamp')continue;
        if(!Number.isFinite(x+z)||!roads.treeFits(x,z,.32)||
          ['water','court','snow','sand'].includes(roads.surface(x,z))||
          sites.some(p=>p.kind==='monument'&&(p.x-x)**2+(p.z-z)**2<2.25)||
          ctx.isPointInPath(walls,x,z,'evenodd')||
          trees.some(([tx,tz])=>(tx-x)**2+(tz-z)**2<3)||
          lights.some(([lx,lz,r])=>(lx-x)**2+(lz-z)**2<r*r))continue;
        const y=ground(x,z);
        if(!Number.isFinite(y))continue;
        const style=streetStyle?.lamp==='modern'?1:0;
        batches[style].push({x,y:y+.03,z,streetStyle,id});lights.push([x,z,5.8]);
        if(++count>=8)break;
      }
      ctx.restore();
      for(const [style,lamps] of batches.entries()){
        if(!lamps.length)continue;
        fixtures[style]??=fixtureGeometry(style===1);
        material??=fixtureMaterial(night);
        const mesh=new T.InstancedMesh(fixtures[style],material,lamps.length);
        const m=new T.Matrix4(),color=new T.Color();
        lamps.forEach(({x,y,z,streetStyle,id},i)=>{
          const height=streetStyle?.lampHeight;
          const scale=Number.isFinite(height)&&height>0?height/fixtureHeight:1;
          // Only visible posts get contacts. Royce South already registers
          // these two rows against the finished lamp mesh in district.js.
          if(origin&&!/^ucla-royce-south\/(dickson\/janss\/lamp-|wilson\/walk-lamp-)/.test(id||'')){
            const store=parent.userData.climb??=createStore();
            store.add(round(origin.x+x,origin.z+z,.14,origin.y+y,origin.y+y+fixtureHeight*scale,'wall',{material:'metal'}));
          }
          mesh.setMatrixAt(i,m.makeScale(1,scale,1).setPosition(x,y,z));
          mesh.setColorAt(i,color.set(streetStyle?.pole??'#324150'));
        });
        mesh.name='Sidewalk lanterns';
        mesh.userData.lightSource=true;
        mesh.userData.control='dusk';
        mesh.userData.lighting='street-atlas';
        parent.add(mesh);
      }
    }
    // A street sign may already own the mapped lamp pole. Its geometry
    // suppresses the regular shaft below, but the lamp still lights the road.
    for(const site of sites)if(site.type==='roadSign'&&site.pole?.kind==='lamp')
      lights.push([site.x,site.z,5.8]);
    // An artist's outdoor fixture may have its own custom sidewalk receiver.
    // Extend its pool onto the street atlas only. Keep downlights and indoor
    // components on their authored receivers, never infer bulbs from paint.
    for(const mesh of parent.children){
      const parts=mesh.userData.components;
      if(!Array.isArray(parts)||mesh.userData.bakedLighting)continue;
      for(const part of parts){
        if(!part.lightSource||part.kind!=='streetlamp'||part.scope!=='outdoor'||
           part.control!=='dusk'||part.bakedLighting||!Array.isArray(part.position))continue;
        const [x,,z]=part.position;
        if(Number.isFinite(x+z))lights.push([x,z,5.8]);
      }
    }
    parent.userData.streetLight={lights,walls,bridges,trees};
  }
  function follow(city,x,z,generation,dusk){
    night.value=T.MathUtils.smoothstep(dusk,0,.8);
    const now=performance.now(),a=Math.round(x/48)*48,b=Math.round(z/48)*48;
    if(revision===generation&&center.x===a&&center.y===b||now<next&&Math.hypot(a-center.x,b-center.y)<120)return;
    revision=generation;next=now+400;center.set(a,b);
    ctx.globalCompositeOperation='source-over';
    ctx.setTransform(2,0,0,2,256-2*a,256-2*b);
    ctx.fillStyle='#000';ctx.fillRect(a-128,b-128,256,256);
    ctx.lineJoin=ctx.lineCap='round';ctx.globalCompositeOperation='lighter';
    const masks=[];
    const campus=a>=-644&&a<=474&&b>=-579&&b<=489;
    if(campus){
      masks.push(surveyWalls);
      for(const [u,v,r] of surveyLights)if(Math.abs(u-a)<134&&Math.abs(v-b)<134)
        ctx.drawImage(pool,u-r,v-r,2*r,2*r);
    }
    for(const item of city.children){
      const layer=item.userData.streetLight;if(!layer)continue;
      const {walls,trees,lights,bridges}=layer;
      masks.push(walls);
      for(const [width,path] of bridges){
        ctx.strokeStyle='#370000';ctx.lineWidth=width+5;ctx.stroke(path);
        ctx.strokeStyle='#660000';ctx.lineWidth=width+1;ctx.stroke(path);
      }
      for(const [width,red] of [[6,'#1b0000'],[3,'#310000'],[1.4,'#500000']]){
        ctx.lineWidth=width;ctx.strokeStyle=red;ctx.stroke(walls);
      }
      for(const [u,v] of trees)if(Math.abs(u-a)<132&&Math.abs(v-b)<132)
        ctx.drawImage(shade,u-2.1,v-2.1,4.2,4.2);
      for(const [u,v,r] of lights)if(Math.abs(u-a)<134&&Math.abs(v-b)<134)
        ctx.drawImage(pool,u-r,v-r,2*r,2*r);
    }
    // Mask after *all* pools, so neighboring blocks cannot paint through
    // another block's exterior. Keep the red contact layer and court holes.
    ctx.globalCompositeOperation='darken';ctx.fillStyle='#ff00ff';
    for(const path of masks)ctx.fill(path,'evenodd');
    ctx.globalCompositeOperation='source-over';
    tex.needsUpdate=true;
  }
  function attach(shader){
    shader.uniforms.streetLight={value:tex};
    shader.uniforms.streetCenter={value:center};
    shader.uniforms.streetOrigin={value:new T.Vector2(origin?.x||0,origin?.z||0)};
    shader.uniforms.streetNight=night;
    shader.vertexShader='uniform vec2 streetCenter,streetOrigin; varying vec2 streetUv;\n'+
      shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec2 streetPoint=position.xz;
        #ifdef USE_INSTANCING
          streetPoint=(instanceMatrix*vec4(position,1.)).xz;
        #endif
        streetUv=(streetPoint+(modelMatrix[3].xz-streetOrigin)-streetCenter)/256.;
      `);
    shader.fragmentShader='uniform sampler2D streetLight; uniform float streetNight; varying vec2 streetUv;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 bakedLight=texture2D(streetLight,streetUv+.5).rg*(1.-smoothstep(.36,.5,max(abs(streetUv.x),abs(streetUv.y))));
        outgoingLight*=1.-vec3(.48,.43,.32)*bakedLight.r;
        outgoingLight+=vec3(1.,.56,.24)*bakedLight.g*streetNight*(.12+.46*diffuseColor.rgb);
        #include <opaque_fragment>
      `);
  }
  // The flagstone generator shares its material across rolling patches.
  // Chain once, preserving each receiver's own colour, UV and cutout code.
  function receive(mat){
    if(receivers.has(mat))return mat;
    receivers.add(mat);
    const compile=mat.onBeforeCompile,key=mat.customProgramCacheKey();
    mat.customProgramCacheKey=()=>key+'|street-pools';
    mat.onBeforeCompile=function(shader,renderer){
      compile.call(this,shader,renderer);
      attach(shader);
    };
    mat.needsUpdate=true;
    return mat;
  }
  return {block,follow,attach,night,survey,lantern,receive,connectSurface(fn){ground=fn}};
}
