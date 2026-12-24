import * as T from 'three';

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
  return {block,follow,attach,night};
}
