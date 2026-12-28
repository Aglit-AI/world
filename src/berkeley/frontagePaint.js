import * as T from 'three';
import {wallDetail} from './wallDetail.js';

// Surveyed halls use real box windows and pilasters. Shade their existing
// instanced faces without duplicating the panes or adding a reflection pass.
export function trimPaint(lighting){
  const mat=new T.MeshToonMaterial();
  const panes=['#304960','#263e50','#324d5b','#49617a','#44484a','#345969','#475f72','#43576a','#384862'].map(hex=>{
    const value=new T.Color(hex).toArray().map(y=>y.toFixed(7)).join(',');
    return 'all(lessThan(abs(instanceColor-vec3('+value+')),vec3(.001)))';
  }).join(' || ');
  mat.onBeforeCompile=shader=>{
    shader.uniforms.facadeNight=lighting.night;
    shader.uniforms.facadeGrain={value:wallDetail()};
    const data='varying vec4 trimFace;\n';
    shader.vertexShader=data+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      trimFace=vec4(0.);
      #ifdef USE_INSTANCING_COLOR
        float h=length(instanceMatrix[1].xyz);
        float width=length(instanceMatrix[0].xyz);
        if(h>.44 && width>.26 && abs(normal.z)>.9 && (${panes})){
          float key=fract(dot(instanceMatrix[3].xyz,vec3(.272,.671,.413)));
          trimFace=vec4(uv,1.,key);
        }else if(h>1.6 && width>.27 && width<2.4 && abs(normal.y)<.1){
          vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
          trimFace=vec4(dot(p.xz,vec2(.8,.6)),p.y,2.,0.);
        }
      #endif
    `);
    shader.fragmentShader=data+'uniform float facadeNight; uniform sampler2D facadeGrain;\n'+
      shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        if(trimFace.z>1.5){
          float grit=texture2D(facadeGrain,trimFace.xy*.33).r;
          diffuseColor.rgb*=.29+grit*1.42;
        }
      `).replace('#include <opaque_fragment>',`
        if(trimFace.z>.5 && trimFace.z<1.5){
          vec2 p=trimFace.xy;
          float k=trimFace.w;
          float edge=smoothstep(.0,.10,min(p.x,1.-p.y));
          float reflection=1.-smoothstep(.055,.12,abs(p.x-.44*p.y-k*.62));
          float lit=.71+.34*smoothstep(.15,.71,p.y)+k*.23;
          float rim=1.-abs(dot(normal,normalize(vViewPosition)));
          outgoingLight*=lit*(.64+.36*edge);
          outgoingLight+=vec3(.56,.78,1.)*(.025+.067*reflection+.14*rim*rim)*(1.-.84*facadeNight);
          // Use the fixed pane seed so rooms stay occupied as the camera moves.
          float room=smoothstep(.76,.80,k)*facadeNight;
          vec2 border=min(p,1.-p);
          float pane=smoothstep(.015,.09,min(border.x,border.y));
          outgoingLight=mix(outgoingLight,vec3(1.55,.73,.25)*(.7+.3*p.y),room*pane);
        }
        #include <opaque_fragment>
      `);
  };
  return mat;
}

// One shared, mipmapped sheet. Colours on the geometry come from mapped
// materials or the local architectural palette. Patterns add depth at walking distance without a mesh per mullion.
let material;
export function frontagePaint(lighting){
  if(material)return material;
  const canvas=document.createElement('canvas');canvas.width=canvas.height=1024;
  const ctx=canvas.getContext('2d');
  let seed=847;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const line=(x,y,u,v,w,c)=>{ctx.strokeStyle=c;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()};
  for(let i=0;i<16;i++){
    ctx.save();ctx.translate(i%4*256,(i>>2)*256);
    ctx.beginPath();ctx.rect(0,0,256,256);ctx.clip();
    const gradient=ctx.createLinearGradient(0,0,0,256);
    if(i<12){
      const lit=i>=8,retail=i>=4&&i<8;
      gradient.addColorStop(0,lit?'#dda065':retail?'#40526a':'#bbcde3');
      gradient.addColorStop(.46,lit?'#ffdc99':retail?'#85999e':'#f6ffff');
      gradient.addColorStop(1,lit?'#c57d46':retail?'#293440':'#51657c');
      rect(0,0,256,256,gradient);
      if(!lit){
        // Soft broken skyline reflected in the lower pane.
        for(let u=-10;u<256;){
          const w=18+rnd()*49,h=75+rnd()*61;
          rect(u,256-h,w,h,'rgba(19,32,59,.44)');
          rect(u,254-h,w,3,'rgba(233,245,251,.36)');
          for(let k=u+5;k<u+w-3;k+=9)for(let j=267-h;j<238;j+=19)
            if(rnd()<.5)rect(k,j,4,10,'rgba(207,233,248,.16)');
          u+=w;
        }
      }
      if(lit||retail){
        for(let u=20;u<250;u+=87){
          line(u,0,u,39,2,'#45373c');rect(u-9,39,18,6,'#fff0c4');
          const glow=ctx.createRadialGradient(u,44,1,u,44,45);
          glow.addColorStop(0,'rgba(255,234,182,.8)');glow.addColorStop(1,'rgba(255,190,125,0)');
          rect(u-45,0,90,90,glow);
        }
        rect(0,176,256,7,'#473e45');
        for(let x=5;x<253;x+=9)rect(x,183,5,72,'rgba(43,33,42,.45)');
        for(let x=22;x<242;x+=78){
          rect(x,157,14,19,'#614e4c');
          for(let j=-2;j<3;j++)line(x+8,157,x+8+j*9,134+rnd()*14,6,'#42504b');
        }
      }
      if(i===11){
        rect(0,75,256,181,'rgba(58,28,35,.52)');
        for(let k=0;k<3;k++){
          const y=106+k*49;
          for(let x=7;x<253;x+=9){
            const h=12+rnd()*22;
            rect(x,y-h,7,h,['#d09358','#783835','#bf774a','#643f38'][Math.floor(rnd()*4)]);
            rect(x,y-h+1,7,1,'#efc584');
          }
          rect(0,y,256,7,'#543438');rect(0,y,256,2,'#edbc70');
        }
      }
      if(i%4===1||lit&&i!==11){
        for(const x of [0,210]){
          rect(x,0,46,256,'rgba(248,237,212,.44)');
          for(let k=3;k<46;k+=9)rect(x+k,0,3,256,'rgba(71,56,65,.13)');
        }
      }
      if(i%4===2)for(let y=0;y<85;y+=6){
        rect(0,y,256,4,'rgba(36,45,61,.42)');
        rect(0,y,256,1,'rgba(255,255,255,.35)');
      }
      const glint=[45,113,18,76][i%4];
      for(const x of [glint,glint+15,glint+188])line(x+95,0,x-48,256,x===glint+15?20:3,'rgba(255,255,255,.14)');
      // The reveal shades the top and one side. Pick out the upper edge
      // of horizontal rails rather than painting a dot on one end.
      const shade='rgba(25,33,41,.32)',shine='rgba(255,255,255,.42)';
      rect(0,0,256,21,shade);rect(0,0,12,256,shade);
      rect(246,6,2,240,shine);rect(9,244,238,3,shine);
      const bar=(x,y,w,h)=>{
        rect(x+3,y+4,w+1,h+1,shade);
        rect(x,y,w,h,'#243345');rect(x,y,w>h?w:1,w>h?1:h,'#d0e2e7');
      };
      // All four families share the original sheet and lit variants.
      if(retail){
        bar(126,0,5,256);bar(0,63,256,5);
      }else if(i%4===3){
        bar(125,0,6,256);bar(0,83,256,5);bar(0,171,256,5);
      }else if(i%4===2){
        bar(123,0,10,256);bar(0,41,256,5);
      }else if(i%4===1){
        bar(0,114,256,8);
        rect(11,123,234,118,'rgba(34,52,64,.22)');
      }else bar(0,207,256,4);
      rect(0,0,256,12,'rgba(25,33,41,.48)');rect(0,248,256,4,'#b7ced7');
    }else{
      // Match the four-texel gutter used by streetfront. All four
      // finishes tile vertically without losing a course at each join.
      ctx.translate(4,4);ctx.scale(248/256,248/256);
      gradient.addColorStop(0,'#ece9e7');gradient.addColorStop(.24,'#fffefb');gradient.addColorStop(1,'#ece9e7');
      rect(-6,-6,268,268,gradient);
      const seam='rgba(26,27,33,.28)',fleck='rgba(26,27,33,.09)';
      if(i===12){
        for(let y=0;y<256;y+=16)for(let x=y%32?-16:0;x<256;x+=32){
          rect(x,y,31,15,'rgba(60,34,38,'+(.035+rnd()*.24)+')');
          rect(x,y+1,30,1,'#fff6e5');rect(x,y+14,31,1,seam);rect(x+30,y+2,1,11,seam);
          for(let n=0;n<4;n++)rect(x+2+rnd()*18,y+2+rnd()*10,2+rnd()*8,1+rnd(),fleck);
        }
      }else if(i===13){
        for(let x=0;x<256;x+=32){
          rect(x,0,31,256,'rgba(83,50,30,'+rnd()*.3+')');
          rect(x+29,0,2,256,seam);rect(x,0,1,256,'#fff6e5');
          const knot=55+rnd()*146;
          for(let n=0;n<10;n++){
            const a=x+2+rnd()*23,bend=a<x+15?-3:3;
            ctx.beginPath();ctx.moveTo(a,knot-30-rnd()*85);
            ctx.bezierCurveTo(a,knot-8,a+bend,knot+2,a,knot+35+rnd()*69);
            ctx.strokeStyle=fleck;ctx.lineWidth=.7+rnd();ctx.stroke();
          }
          if(rnd()<.6){
            ctx.beginPath();ctx.ellipse(x+14,knot,2,6,.1,0,Math.PI*2);
            ctx.fillStyle=seam;ctx.fill();
          }
        }
      }else if(i===14){
        for(let i=0;i<3;i++){
          const x=i*256/3;
          rect(x,0,85,256,'rgba(26,27,33,'+rnd()*.09+')');
          rect(x,0,2,256,'#858689');rect(x+2,0,1,256,'#ffffff');
          for(const y of [0,182]){
            rect(x,y,85.4,2,'#a3a0a0');rect(x+3,y+2,82,1,'#ffffff');
            for(const u of [x+7,x+78]){
              rect(u,y+6,3,3,seam);rect(u,y+9,3,1,'#ffffff');
            }
          }
        }
      }else{
        // Broad hand-painted plaster tones under a fine mineral grain.
        for(let n=0;n<140;n++)rect(rnd()*252,rnd()*250,3+rnd()*27,2+rnd()*9,'rgba(26,27,33,.023)');
      }
      if(i!==13)for(let n=0;n<12;n++){
        const x=rnd()*256,y=i===14?182:rnd()*194;
        const run=ctx.createLinearGradient(x,y,x,y+52);
        run.addColorStop(0,'rgba(26,27,33,.056)');run.addColorStop(1,'rgba(26,27,33,0)');
        rect(x,y,1+rnd()*4,52,run);
      }
      for(let q=0;q<5600;q++)rect(rnd()*256,rnd()*256,1,1,'rgba(0,0,0,.075)');
    }
    ctx.restore();
  }
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide});
  // Only the row of occupied rooms emits light. Cladding and reflected sky
  // follow the actual daylight instead of glowing like lamps through the night.
  material.onBeforeCompile=shader=>{
    shader.uniforms.windowNight=lighting.night;
    // Project a continuous layer over the repeated atlas bays. Preserve
    // the grain across seams and the last clipped course on a steep street.
    shader.uniforms.facadeGrain={value:wallDetail()};
    const data='varying vec2 wallPatch;\n';
    shader.vertexShader=data+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      wallPatch=vec2(dot(position.xz,vec2(normal.z,-normal.x)),position.y)/4.6;
    `);
    shader.fragmentShader=data+'uniform float windowNight; uniform sampler2D facadeGrain;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Matte cladding, glowing occupied rooms, and broad, soft sky bands
      // in the glass. No secondary camera or reflection target.
      if(vMapUv.y<.25) {
        float grain=texture2D(facadeGrain,wallPatch).r;
        outgoingLight*=1.+(grain-.5)*(vMapUv.x>.75?2.15:1.32);
      } else if(vMapUv.y<.50) {
        outgoingLight=max(outgoingLight,diffuseColor.rgb*mix(.55,1.16,windowNight));
      } else if(vMapUv.y>.50) {
        vec3 eye=normalize(vViewPosition);
        vec3 ray=inverseTransformDirection(reflect(-eye,normal),viewMatrix);
        float rim=1.-abs(dot(normal,eye));
        float sky=smoothstep(-.18,.38,ray.y);
        float band=1.-smoothstep(.025,.105,abs(ray.y-.23+ray.x*.14));
        float gleam=(.05+rim*rim*.23+band*.075)*(.17+.83*sky);
        vec3 horizon=mix(vec3(.64,.81,1.),vec3(.085,.125,.27),windowNight);
        outgoingLight+=gleam*horizon*(.25+diffuseColor.rgb);
        if(vMapUv.y<.75) outgoingLight+=vec3(.17,.085,.035)*diffuseColor.rgb*windowNight;
      }
      #include <opaque_fragment>
    `);
  };
  return material;
}
