import * as T from 'three';

// Only infer a footway along paved, ordinary surface streets. Widths 13
// and 14 are trunk and motorway, including streets with a named subtype.
export function hasWalk(s){
  return s[4]>=7&&s[4]<=12&&!s.deck&&!s[7]&&s.road?.drivable&&
    !s.road.ramp&&s.road.surface!=='unpaved';
}

// A single shared silhouette with a bronze collar, frosted lantern and cap.
// All lamps in a block use one instance batch and the existing night factor.
function lantern(night){
  const profile=[[.22,0],[.22,.16],[.16,.2],[.115,.61],[.08,.66],[.054,3.76],
    [.14,3.79],[.2,3.92],[.195,3.93],[.265,4.39],[.32,4.4],[.32,4.45],[.09,4.61],[0,4.69]];
  const geo=new T.LatheGeometry(profile.map(([r,y])=>new T.Vector2(r,y)),10);
  const colors=[],body=new T.Color('#324150'),glass=new T.Color('#ffe4b2'),brass=new T.Color('#b18c56');
  for(let i=0;i<geo.attributes.position.count;i++){
    const j=i%profile.length;
    colors.push(...(j===8||j===9?glass:j===4||j===7||j===10?brass:body).toArray());
  }
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  const mat=new T.MeshLambertMaterial({vertexColors:true});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.lampDusk=night;
    shader.fragmentShader='uniform float lampDusk;\n'+shader.fragmentShader.replace('#include <emissivemap_fragment>',
      '#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.3,.86,.41)*lampDusk*smoothstep(.62,.98,diffuseColor.r);');
  };
  return [geo,mat];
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
  let ground,fixture;
  function block(parent,houses,trees,segments){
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
    if(ground&&houses.length){
      const lamps=[];
      ctx.save();ctx.resetTransform();
      for(const s of segments){
        if(!hasWalk(s)||s.crossing||s.start||s.end!==undefined)continue;
        const [a,b,u,v,w]=s,len=Math.hypot(u,v);
        // One anchor per 34 metres along the source line, independent of
        // tessellation. Alternate sides and leave crossroads unobstructed.
        const n=Math.floor(s.distance/34),delta=n*34+17-s.distance;
        if(!len||Math.abs(delta)>len*.5)continue;
        const edge=(n%2?1:-1)*(w*.5+.65),x=a+(u*delta+v*edge)/len,z=b+(v*delta-u*edge)/len;
        if(ctx.isPointInPath(walls,x,z,'evenodd')||
          trees.some(([tx,tz])=>(tx-x)**2+(tz-z)**2<3)||
          lights.some(([lx,lz,r])=>(lx-x)**2+(lz-z)**2<r*r))continue;
        const y=ground(x,z);
        if(!Number.isFinite(y)||Math.abs(y-ground(a,b))>.52)continue;
        lamps.push([x,y+.03,z]);lights.push([x,z,5.8]);
        if(lamps.length>=8)break;
      }
      ctx.restore();
      if(lamps.length){
        fixture??=lantern(night);
        const mesh=new T.InstancedMesh(...fixture,lamps.length),m=new T.Matrix4();
        lamps.forEach((p,i)=>mesh.setMatrixAt(i,m.makeTranslation(...p)));
        mesh.name='Sidewalk lanterns';parent.add(mesh);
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
    for(const item of city.children){
      const layer=item.userData.streetLight;if(!layer)continue;
      const {walls,trees,lights,bridges}=layer;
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
        streetUv=(position.xz+(modelMatrix[3].xz-streetOrigin)-streetCenter)/256.;
      `);
    shader.fragmentShader='uniform sampler2D streetLight; uniform float streetNight; varying vec2 streetUv;\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec2 bakedLight=texture2D(streetLight,streetUv+.5).rg*(1.-smoothstep(.36,.5,max(abs(streetUv.x),abs(streetUv.y))));
        outgoingLight*=1.-vec3(.48,.43,.32)*bakedLight.r;
        outgoingLight+=vec3(1.,.54,.21)*bakedLight.g*streetNight*(.07+.33*diffuseColor.rgb);
        #include <opaque_fragment>
      `);
  }
  return {block,follow,attach,night,connectSurface(fn){ground=fn}};
}
