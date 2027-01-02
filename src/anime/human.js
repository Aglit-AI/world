import {critters,plush} from '../wardrobe/critters.js';
// Imported from complete Mazat Sculpt VRMs. Each frame keeps its own mesh,
// rest pose, face and skinning. The only unit conversion is uniform.
import { tailoring } from '../wardrobe/tailoring.js';
import { garmentGLSL } from '../wardrobe/garmentInk.js';
import { fittedHats, headwear } from '../wardrobe/headwear.js';
import { equipment } from '../wardrobe/expedition.js';
import * as T from 'three';
import { LOOK, styleLight, worldStyle } from './look/hooks.js';
import { lucasInk } from './lucasInk.js';
import { GLSL } from './look/palette.js';
import { rigs, blocks, channels, sheet } from './mazatModels.js';
import { gunzipSync } from './mazatInflate.js';
import { FACES, SKIN, textiles, coloursOf, wearsSkirt } from '../wardrobe/look.js';


export const BONES = ['hips','spine','chest','upperChest','neck','head','leftShoulder','leftUpperArm','leftLowerArm','leftHand',
  'rightShoulder','rightUpperArm','rightLowerArm','rightHand','leftUpperLeg','leftLowerLeg','leftFoot','leftToes',
  'rightUpperLeg','rightLowerLeg','rightFoot','rightToes'];
export const PARENT = [-1,0,1,2,3,4,3,6,7,8,3,10,11,12,0,14,15,16,0,18,19,20];
const parents=[...PARENT,5,5,5], names=[...BONES,'leftEye','rightEye','lips'];
for(const side of ['left','right'])for(const digit of ['Index','Middle','Ring','Little','Thumb']){
  const parts=digit==='Thumb'?['Metacarpal','Proximal','Distal']:['Proximal','Intermediate','Distal'];
  for(const [j,part] of parts.entries()){
    parents.push(j===0?(side==='left'?9:13):names.length-1);
    names.push(side+digit+part);
  }
}
const pref='aglit.world.characterDetail';
let detail='auto';
try {
  const saved=localStorage.getItem(pref);
  if(['high','mobile'].includes(saved))detail=saved;
} catch {}
export function humanDetail(){return detail;}
export function setHumanDetail(v){
  if(!['high','auto','mobile'].includes(v))return;
  detail=v;
  try{localStorage.setItem(pref,v);}catch{}
}
const clamp=x=>Math.max(0,Math.min(1,x));
const band=(x,center,radius)=>clamp(1-Math.abs(x-center)/radius);
const units={F:1.8/1.565,M:1.8/1.814};
const rest={};
for(const id of ['F','M']){
  rest[id]=rigs[id].map(([x,y,z])=>new T.Vector3(x,y+.014,z).multiplyScalar(units[id]));
}
// Use independent inverse matrices. Network copies can change frame without
// modifying the source player's skeleton or another walker sharing its mesh.
// On the Berkeley map bone matrices used to cross the GPU boundary with
// translations over 30 km. Resolve the mesh transform in double precision
// before writing the local skin palette. Keep CPU raycasts in local space too.
function localSkin(mesh){
  const inv=new T.Matrix4(),local=new T.Matrix4();
  mesh.bindMode=T.DetachedBindMode;
  mesh.bindMatrixInverse.identity();
  mesh.skeleton.update=function(){
    inv.copy(mesh.matrixWorld).invert();
    for(let i=0;i<this.bones.length;i++){
      local.multiplyMatrices(inv,this.bones[i].matrixWorld).multiply(this.boneInverses[i]);
      local.toArray(this.boneMatrices,i*16);
    }
    if(this.boneTexture)this.boneTexture.needsUpdate=true;
  };
  mesh.applyBoneTransform=function(index,vertex){
    T.SkinnedMesh.prototype.applyBoneTransform.call(this,index,vertex);
    return vertex.applyMatrix4(inv.copy(this.matrixWorld).invert());
  };
}
export function fitRig(mesh,sk){
  const {bones}=mesh.skeleton,points=rest[mesh.geometry.userData.rig];
  if(mesh.skeleton.userDataRig===points)return;
  if(!mesh.skeleton.userDataRig)localSkin(mesh);
  mesh.skeleton.userDataRig=points;
  mesh.skeleton.boneInverses=bones.map((bone,i)=>{
    const p=points[i],parent=parents[i];
    bone.position.copy(p);
    if(parent>=0)bone.position.sub(points[parent]);
    return new T.Matrix4().makeTranslation(-p.x,-p.y,-p.z);
  });
  if(sk?.rest){
    sk.rest=sk.nodes.map(b=>b.position.clone());
    sk.hipH=points[0].y;sk.ankleY=points[16].y;sk.toeY=points[17].y;
    sk.armLen=sk.rest[8].length()+sk.rest[9].length();
    sk.refitGait?.(sk);
  }
}
export function expressions(bones,mesh){
  const index={blink:0,aa:1,happy:2};
  return {setValue(key,amount){
    const i=index[key],weights=mesh?.morphTargetInfluences;
    if(i!==undefined&&weights)weights[i]=clamp(amount)*(i===2?.45:1);
  }};
}
let atlas;
const listeners=new Set();
export function onFabricReady(callback){
  if(atlas?.image)callback();
  else listeners.add(callback);
}
export function prepareFabric(){
  if(!atlas){
    atlas=new T.TextureLoader().load(sheet,()=>{
      for(const done of listeners)done();
      listeners.clear();
    });
    atlas.flipY=false;atlas.colorSpace=T.SRGBColorSpace;
    atlas.minFilter=T.LinearFilter;atlas.generateMipmaps=false;
  }
}
function material(lucas){
  prepareFabric();
  const m=new T.MeshLambertMaterial({name:'Aglit cloth',side:T.DoubleSide,vertexColors:true,map:atlas,alphaTest:.42});
  const clock={value:0},reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  const features={value:new T.Vector4()};
  const coverage={value:false},portrait={value:false};
  const cutInfo={value:new T.Vector4()},useInk={value:false};
  const facing={value:new T.Color()},piping={value:new T.Vector4()},palm={value:new T.Vector4()};
  m.onBeforeRender=(renderer,scene,camera,geometry)=>{
    const data=geometry.userData;
    cutInfo.value.set(data.topStyle||0,data.bottomStyle||0,data.topWeave||0,data.weave||0);
    features.value.set(data.eyeLevel||1.625,data.eyeOffset||.042,data.hemLevel||0,data.kneeLevel||.5);
    useInk.value=worldStyle==='ink';
    if(geometry.userData.palm)palm.value.copy(geometry.userData.palm);
    else palm.value.w=0;
    if(geometry.userData.facing)facing.value.copy(geometry.userData.facing);
    if(geometry.userData.piping)piping.value.copy(geometry.userData.piping);
    else piping.value.w=0;
    portrait.value=!!scene.userData?.portraitLight;
    clock.value=reduced?.matches?0:performance.now()*.001;
    coverage.value=m.alphaToCoverage=!!renderer.getRenderTarget()?.samples;
  };
  m.onBeforeCompile=s=>{
    s.uniforms.features=features;s.uniforms.cutInfo=cutInfo;s.uniforms.useInk=useInk;
    s.uniforms.uWorldLight=styleLight;s.uniforms.facing=facing;s.uniforms.palm=palm;s.uniforms.piping=piping;s.uniforms.uLK=LOOK;s.uniforms.hairAA=coverage;s.uniforms.portraitLight=portrait;s.uniforms.particleTime=clock;
    s.vertexShader='uniform float particleTime; attribute float fabric; varying float kind; varying vec3 restP; varying vec3 inkN;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(fabric==2. && particleTime>0. && position.y<1.55){
          float loose=smoothstep(.0,.33,1.55-position.y);
          float wave=particleTime*1.85+position.y*6.+position.x*4.;
          transformed.x+=.008*loose*sin(wave);
          transformed.z+=.003*loose*loose*sin(wave*.72+position.z*12.);
        }
        // Only aura particles float. Garments follow the skeleton.
        if(fabric <= -16.) {
          float phase=particleTime*1.65+(fabric+14.)*3.9;
          transformed+=vec3(.039*sin(phase),.067*cos(phase),.054*sin(phase*.57));
        }`)
      .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n kind=fabric;restP=position;inkN=transformedNormal;');
    s.fragmentShader=GLSL.common+garmentGLSL+'uniform vec4 features; uniform bool useInk; uniform vec4 cutInfo; uniform float uWorldLight[1]; uniform vec3 facing; uniform vec4 piping,palm; uniform bool hairAA,portraitLight; varying float kind; varying vec3 restP; varying vec3 inkN;\n'+s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <map_fragment>', `if((kind< -14.5 && kind> -15.5) || (kind< -2.5 && kind> -5.5) || (kind< -8.5 && kind> -12.5) || (kind>=0. && kind<4.5)||kind>5.5){
        #include <map_fragment>
        // The two frames have different painted iris hues. Use the atlas
        // for value and pupil detail, with the selected dye supplying hue.
        if(kind>5.5 && kind<6.5)
          diffuseColor.rgb=vec3(.12+.94*smoothstep(.004,.27,lkLum(diffuseColor.rgb)));
        // Keep the cutout and a trace of painted strands. The vertex dye
        // supplies the whole hue so atlas glints cannot bleach dark cuts.
        if(kind>1.5 && kind<2.5)
          diffuseColor.rgb=vec3((useInk?.76:.91)+(useInk?.39:.15)*smoothstep(.025,.46,lkLum(diffuseColor.rgb)));
        // A simplified thumb triangle crosses an atlas seam. Blend into
        // the skin swatch before the vertex dye is applied, only on mobile.
        if(kind>.5 && kind<1.5 && palm.w>0.){
          float hand=smoothstep(-.022,.008,abs(restP.x)-palm.w);
          diffuseColor=mix(diffuseColor,vec4(palm.rgb,1.),hand);
        }
      }`)
      .replace('#include <alphatest_fragment>',`
        float strand=1.;
        // Hold a subpixel lip stroke through the full-body camera. Sample
        // within the same animated mouth island, leaving portraits alone.
        if(useInk && kind>6.5 && kind<7.5){
          float distant=smoothstep(.002,.006,length(fwidth(restP)));
          vec2 dyUV=clamp(dFdy(vMapUv)*.38,vec2(-.002),vec2(.002));
          float lip=max(texture2D(map,vMapUv+dyUV).a,texture2D(map,vMapUv-dyUV).a);
          diffuseColor.a=max(diffuseColor.a,lip*distant*.82);
        }
        if(hairAA && ((kind>1.5 && kind<2.5) || (useInk && kind>6.5))){
          strand=clamp(.5+(diffuseColor.a-alphaTest)/max(.001,fwidth(diffuseColor.a)),0.,1.);
          if(strand<=.02)discard;
        }else if(diffuseColor.a<alphaTest)discard;`)
      .replace('#include <opaque_fragment>', `
        vec3 n=normalize(inkN);
        vec3 albedo=diffuseColor.rgb;
        { ${lucas?lucasInk:''} }
        vec3 light=normalize(vec3(-.43,.62,.79));
        #ifdef USE_FOG
          light=normalize(mat3(viewMatrix)*uLK[4].xyz);
        #endif
        float nl=dot(n,light);
        float visibility=lkFirm(getShadowMask());
        // Bright dyes can push painted lapels and buttons above the bloom
        // threshold. Compress their peaks together to keep the chosen hue.
        bool cloth=kind<.5;
        if(cloth){
          // Dyed edging in the garment's rest coordinates. It moves with the
          // existing sleeves and stays matte, including in direct sunlight.
          bool top=(kind< -2.5 && kind> -6.5) || (kind< -12.5 && kind> -13.5) || (kind< -14.5 && kind> -15.5);
          if(top && cutInfo.z>0.)albedo=textile(albedo,piping.rgb,restP,int(cutInfo.z),.52);
          if(kind< -14.5 && kind> -15.5){
            albedo=finishShirt(albedo,restP,piping.rgb,piping.w,int(cutInfo.x));
          }else if(kind< -12.5 && kind> -13.5){
            albedo=sewnTop(albedo,restP,piping.rgb,facing,piping.w,int(cutInfo.x));
          }else if(kind< -8.5 && kind> -12.5 && cutInfo.w>0.){
            albedo=textile(albedo,piping.rgb,restP,int(cutInfo.w),.78);
          }else if(kind< -5.5 && kind> -6.5){
            // Parade tunic. Work in rest space so the belt and buttons bend with the torso.
            float x=abs(restP.x), y=restP.y;
            float aa=clamp(fwidth(y)+fwidth(restP.x),.001,.011);
            if(x>.215 && y>1.18){
              float wrist=piping.w-x;
              albedo=mix(facing,albedo,smoothstep(.074,.074+aa,wrist));
              albedo=mix(albedo,piping.rgb,1.-smoothstep(.004,.004+aa,abs(wrist-.063)));
            }else{
              albedo=mix(albedo,facing,smoothstep(1.44,1.45,y));
              albedo=mix(albedo,vec3(.97,.94,.84),1.-smoothstep(.026,.026+aa,abs(y-1.087)));
              if(restP.z>0.){
                vec2 button=vec2(restP.x,y-1.15-.044*clamp(floor((y-1.128)/.044),0.,6.));
                float buckle=max(x-.028,abs(y-1.087)-.019);
                albedo=mix(albedo,piping.rgb,1.-smoothstep(0.,aa,buckle));
                albedo=mix(albedo,seamTone(albedo),sewn(buckle,aa*.6));
                albedo=fastening(albedo,piping.rgb,button,aa*.6);
              }
            }
          }else if(kind< -2.5 && kind> -5.5){
            float x=abs(restP.x),y=restP.y;
            float aa=clamp(fwidth(y)+fwidth(restP.x),.001,.014);
            vec3 braid=piping.rgb;
            if(x>.215 && y>1.18){
              float cuff=piping.w-x;
              albedo=mix(facing,albedo,smoothstep(.074,.074+aa,cuff));
              albedo=binding(albedo,braid,cuff-.062,aa*.6);
            }else if(y<1.54){
              // Distinct cuts share a palette, not a printed uniform.
              bool wrap=kind< -3.5 && kind> -4.5;
              bool jacket=kind< -4.5;
              bool front=restP.z>0.;
              float line=y-1.108;
              if(wrap){
                // Overlapping diagonal bands cross off centre.
                float fold=abs(restP.x-.72*(y-1.29));
                if(front && y>1.05){
                  albedo=mix(albedo,facing,1.-smoothstep(.024,.024+aa,fold));
                  albedo=mix(albedo,braid,1.-smoothstep(.003,.003+aa,abs(fold-.022)));
                }
                float sash=abs(line+.15*restP.x);
                albedo=mix(albedo,facing,1.-smoothstep(.051,.051+aa,sash));
                albedo=mix(albedo,braid,1.-smoothstep(.004,.004+aa,sash));
              }else if(jacket){
                // Preserve the painted collar, bow and shirt down to the
                // high waist. Two side tabs leave the button placket clear.
                if(front){
                  float px=aa*.65;
                  float fold=x-.51*max(0.,y-1.212);
                  float seam=y<1.212?sewn(x,px):sewn(fold,px);
                  vec2 buttons=vec2(restP.x,mod(y-1.135+.0285,.057)-.0285);
                  vec3 thread=mix(albedo*.16,braid*.42,1.-smoothstep(.018,.12,lkLum(albedo)));
                  albedo=mix(albedo,thread,.84*seam);
                  if(y<1.21 && y>1.0)albedo=fastening(albedo,braid,buttons,px);
                }
                float tab=abs(line-.012-.24*x)+max(0.,.082-x);
                albedo=mix(albedo,facing,1.-smoothstep(.025,.025+aa,tab));
                albedo=binding(albedo,braid,tab-.021,aa*.6);
              }else{
                float lapel=.022+.28*max(0.,y-1.16)+.25*max(0.,1.06-y)-x;
                if(front){
                  float fade=1.-smoothstep(1.24,1.37,y);
                  albedo=mix(albedo,facing,fade*smoothstep(-aa,aa,lapel));
                  albedo=mix(albedo,braid,fade*(1.-smoothstep(.003,.003+aa,abs(lapel))));
                }
                float border=abs(line-.24*min(x,.145));
                albedo=mix(albedo,facing,1.-smoothstep(.044,.044+aa,border));
                albedo=mix(albedo,braid,1.-smoothstep(.003,.003+aa,abs(border-.036)));
                if(front){
                  float kite=x+abs(y-1.112)*.71;
                  albedo=mix(albedo,braid,1.-smoothstep(.031,.031+aa,kite));
                  albedo=mix(albedo,facing,1.-smoothstep(.015,.015+aa,kite));
                }
              }
            }
          }else if(kind==0. && piping.w>0. && restP.y>1.18){
            float fromWrist=piping.w-abs(restP.x);
            float cuff=abs(fromWrist-.049);
            float width=clamp(fwidth(fromWrist),.001,.012);
            float seam=1.-smoothstep(.004,.004+width,cuff);
            albedo=mix(albedo,piping.rgb,.88*seam);
          }
          if(cutInfo.y>0. && kind< -8.5 && kind> -14.5 && !(kind< -12.5 && kind> -13.5)){
            float x=abs(restP.x),y=restP.y;
            float px=clamp(max(fwidth(y),fwidth(restP.x)),.001,.016);
            float stitch=0.;
            if(cutInfo.y==1. && restP.z>0.){
              float flap=max(abs(x-.132)-.047,abs(y-.695)-.063);
              stitch=sewn(flap,px);
              if(abs(x-.132)<.047)stitch=max(stitch,sewn(y-.719-.32*abs(x-.132),px));
            }else if(cutInfo.y==2.){
              stitch=sewn(x-.106,px)*smoothstep(.17,.32,y);
            }else if(cutInfo.y==3.){
              stitch=sewn(y-.219,px)+sewn(y-.239,px);
            }else if(cutInfo.y==4.){
              stitch=sewn(x-.082-.13*(.95-y),px);
            }
            vec3 thread=mix(albedo*.19,vec3(.21,.18,.15),1.-smoothstep(.018,.15,lkLum(albedo)));
            albedo=mix(albedo,thread,.64*min(1.,stitch));
          }
          if(useInk && (kind==-10. || ((kind==-14. || kind==-9.) && cutInfo.y>0. && cutInfo.y<4.))){
            // Broken folds at the knee and the top of the shoe.
            float leg=abs(restP.x)-.094;
            float k=restP.y-features.w+.27*restP.z;
            float bend=abs(k-.41*leg);
            float breakLine=restP.y-.236+.34*leg+.23*restP.z;
            float tuck=1.-smoothstep(.004,.026,abs(breakLine));
            float kneeFold=(1.-smoothstep(.002,.026,bend))*smoothstep(.004,.063,abs(leg+.028));
            float press=1.-smoothstep(.001,.028,abs(leg-.014));
            albedo*=1.-.33*kneeFold-.31*tuck+.105*press;
          }
          if(useInk && top){
            // Fold shadows cross the dye, trim and weave together. Their
            // width follows the panel, independent of camera distance.
            float x=abs(restP.x), y=restP.y;
            float hem=y-features.z;
            if(hem<.09 && x<.22 && kind< -12.5){
              float depth=cutInfo.x==14.||cutInfo.x==13.?.052:.028;
              float raised=1.-smoothstep(depth-.005,depth+.004,hem);
              float seam=1.-smoothstep(.002,.008,abs(hem-depth));
              albedo*=1.-.16*raised-.29*seam;
              if(cutInfo.x==14.)albedo=mix(albedo,piping.rgb,.28*raised);
            }
            float panel=smoothstep(.027,.13,x)*(1.-smoothstep(.158,.216,x));
            float warp=.10*restP.x+.36*x;
            float dart=y+warp-1.205;
            float crease=1.-smoothstep(.001,.008+.17*x,abs(dart+.024));
            float roll=1.-smoothstep(.003,.019+.16*x,abs(dart-.003));
            float pit=length(vec2((x-.161)/.091,(y-1.31)/.125));
            float tuck=1.-smoothstep(.09,1.,pit);
            float gathers=(1.-smoothstep(.002,.018,abs(y-1.365+.56*x)))*panel;
            albedo*=1.+panel*(.21*roll-.38*crease)-.21*tuck-.21*gathers;
            albedo+=vec3(.006,.006,.008)*panel*roll;
          }
          float peak=max(albedo.r,max(albedo.g,albedo.b));
          float over=max(0.,peak-.68);
          albedo*=(min(.68,peak)+.37*over/(.37+over))/max(.0001,peak);
        }
        // Measure color transitions after sampling the atlas, fabric and trim
        // but before shadows and highlights. No extra atlas reads or outline mesh.
        if(useInk){
          vec3 pigment=sqrt(max(albedo,vec3(0.)));
          float contrast=length(fwidth(pigment))/(.38+length(pigment));
          float detail=smoothstep(.095,.42,contrast);
          float scaleFade=1.-smoothstep(.009,.028,length(fwidth(restP)));
          if(cloth && kind> -15.5){
            albedo=mix(albedo,min(albedo,seamTone(albedo)),.27*detail*scaleFade);
          }else if(kind>5.5){
            // Keep eyes and expression lines attached to their animated atlas islands.
            float weight=kind<6.5?.32:.19;
            albedo=mix(albedo,min(albedo,seamTone(albedo)),weight*detail*scaleFade);
          }
        }
        bool skin=kind>.5 && kind<1.5;
        bool locks=kind>1.5 && kind<2.5;
        float closeUp=1.-smoothstep(.004,.016,length(fwidth(restP)));
        float dy=restP.y-features.x;
        float ax=abs(restP.x);
        if(useInk && skin && dy>-.23 && ax<.15){
          // Anchor warmth and soft occlusion to each frame's eye line.
          float front=smoothstep(.025,.075,restP.z);
          vec2 cheek=vec2((ax-features.y-.009)/.038,(dy+.029)/.021);
          float warmth=front*(1.-smoothstep(.04,1.,dot(cheek,cheek)));
          albedo*=mix(vec3(1.),vec3(1.065,.74,.76),warmth);
          float browShade=smoothstep(.008,.061,dy);
          float jawShade=smoothstep(.074,.103,-dy)*(1.-smoothstep(.109,.192,-dy));
          albedo*=1.-vec3(.16,.27,.25)*(front*browShade+jawShade);
        }
        if(useInk && locks){
          // Follow the UV flow of each lock. Fade the narrow strokes first
          // as the camera pulls away to avoid sparkling in a crowd.
          float u=vMapUv.x*16.;
          float flow=fract(vMapUv.y*8.);
          float phase=u*13.+flow*2.4+restP.x*23.;
          float split=.5+.5*sin(phase);
          float brush=.5+.5*sin(phase*2.7+flow);
          float groove=smoothstep(.71,.98,split)*(.56+.44*brush);
          albedo*=.85+.23*smoothstep(.14,.88,flow)-.24*groove*closeUp;
        }
        vec3 shade=lkAutoShade(albedo);
        // Two broad paint values. Leave the light direction, cast shadows
        // and weather with the world, with no view-dependent surface gloss.
        float band=lkBand(nl,visibility,.52,skin?.095:.055,0.);
        if(skin)shade=albedo*vec3(.84,.68,.71);
        if(kind>2.5)shade=albedo*.96;
        ${lucas?'if(kind< -7.5)shade=albedo*vec3(.74,.83,.98);':''}
        if(locks){
          shade=albedo*vec3(.54,.47,.65);
          if(useInk){
            float phase=vMapUv.x*208.+restP.x*23.;
            float fleck=.5+.5*sin(phase);
            float sweep=dy+1.8*restP.x*restP.x+.105*restP.x+.006*sin(phase*.46);
            float stroke=1.-smoothstep(.002,.009+.012*fleck,abs(sweep-.079));
            float crown=smoothstep(.05,.68,n.y)*smoothstep(-.5,.65,nl);
            float sheen=(.36+.64*visibility)*(.32+.68*smoothstep(-.55,.72,nl));
            vec3 paint=albedo*.40+vec3(.046,.034,.045);
            // Keep larger masses of light as individual strands get
            // smaller than a pixel. The broad highlight follows the normals.
            float broad=smoothstep(.18,.85,nl)*smoothstep(-.15,.55,n.y);
            vec3 gloss=paint*(.38*crown+sheen*mix(.61*broad,stroke*fleck,closeUp));
            albedo+=gloss;
            shade+=gloss*.57;
          }else{
          float arc=abs(restP.y+1.65*restP.x*restP.x-1.713);
          float stroke=1.-smoothstep(.009,.017,arc);
          albedo+=(albedo*.17+vec3(.035,.028,.041))*stroke;
          }
        }
        vec3 result=mix(shade,albedo,band);
        #ifdef USE_FOG
          result=lkShade(albedo,shade,band);
          result=mix(result,albedo,skin?.12:kind>2.5?.16:.035);
        #endif
        if(portraitLight){
          float fill=skin?.28:kind>2.5?.29:.12;
          result=mix(result,albedo*vec3(1.,.96,.95),fill);
        }
        if(uWorldLight[0]==5.){
          vec3 cel = mix(shade,albedo,smoothstep(.41,.56,band));
          result = mix(result,cel,skin ? .85 : .72);
          float line = 1.-smoothstep(.035,.16,abs(n.z));
          if(kind<2.5) result=mix(result,min(result,vec3(.043,.025,.068)),line*(skin?.35:.72));
        }else if(uWorldLight[0]==1.){
        float wrap = smoothstep(-.65,.95,nl);
        result = mix(result,albedo*(.54+.46*wrap),kind>2.5?.15:.52);
        }else if(uWorldLight[0]==2.||uWorldLight[0]==3.){
        // Keep the painted features legible without a dark silhouette.
        result = mix(result, albedo, skin ? .54 : .32);
        }else if(uWorldLight[0]==4.){
        // Gentle reflected light retains the costume dye under tree canopies.
        vec3 fillColor = albedo * vec3(1.,.965,.955);
        result = mix(result, max(result,fillColor), skin ? .61 : locks ? .38 : .42);
        float contour = 1.-smoothstep(.055,.235,abs(n.z));
        if(kind<2.5) result=mix(result, min(result,vec3(.041,.022,.059)),contour*(skin?.17:.52));
        }
        if(useInk){
          // Retain the scene's sky fill but let planes turn into shadow.
          float turn=1.-smoothstep(-.47,.42,nl);
          if(locks)result*=1.-.23*turn;
          if(skin)result*=1.-vec3(.085,.135,.115)*turn;
          if(cloth && kind> -15.5){
            float fold=1.-smoothstep(-.64,-.21,n.y);
            result*=1.-.21*turn-.15*fold;
            result+=albedo*.12*smoothstep(.53,.8,nl)*visibility;
          }
        }
        // Soft reflected light along the silhouette. Retain the local dye
        // and cast shadows, and leave painted eyes and features untouched.
        if(skin || locks || (cloth && kind> -15.5)){
          float grazing=1.-clamp(abs(n.z),0.,1.);
          float edgeLight=grazing*grazing*smoothstep(-.34,.68,nl)*visibility;
          vec3 bounce=mix(vec3(.79,.87,1.),vec3(1.,.90,.78),.5+.5*n.y);
          result+=bounce*(albedo+.055)*edgeLight*(locks?.32:skin?.14:.21);
          if(skin)result*=.95+.09*smoothstep(-.55,.72,nl);
        }
        // Paint inside the silhouette. Scale the band by the change in
        // view angle per pixel so the same stroke works at walking distance.
        float edgeFacing=abs(n.z);
        float edgeStep=clamp(fwidth(n.z),.018,.32);
        if(useInk && (skin || locks || (cloth && kind> -15.5))){
          float width=(skin?.135:locks?.28:.305)+edgeStep*.85;
          float line=1.-smoothstep(width-edgeStep*.58,width+edgeStep*.58,edgeFacing);
          vec3 pen=vec3(.012,.006,.024)+albedo*.038;
          result=mix(result,min(result*.48,pen),line*(skin?.64:.96));
        }
        outgoingLight=max(result,vec3(0.));
        // The two iris islands share a half-tile layout in both frame atlases.
        // Keep the painted pupil, and anchor the reflections to the moving iris.
        if(kind>5.5 && kind<6.5){
          vec2 eye=(fract(vMapUv*vec2(16.,8.))-vec2(.5,.512))*vec2(4.3,3.84);
          float lower=smoothstep(-.24,.82,eye.y);
          outgoingLight*=.68+.72*lower;
          vec3 dye=vColor.rgb;
          vec3 hue=dye/max(.08,max(dye.r,max(dye.g,dye.b)));
          outgoingLight+=hue*.19*lower*(1.-smoothstep(.74,1.,length(eye)));
          if(useInk){
            float radius=length(eye);
            float aa=clamp(fwidth(radius),.025,.24);
            outgoingLight*=.58+.60*smoothstep(-.52,.41,eye.y);
            float pupil=1.-smoothstep(.26-aa,.36+aa,radius);
            outgoingLight*=1.-.54*pupil;
            float rim=smoothstep(.79-aa,.94+aa,radius);
            vec3 irisInk=min(outgoingLight,lkInk(outgoingLight));
            outgoingLight=mix(outgoingLight,irisInk,.78*rim);
            // A short lit crescent stays on the lower iris as the eyelid moves.
            float catchLight=(1.-smoothstep(.04,.12+aa,abs(radius-.64)))*smoothstep(.30,.62,eye.y);
            outgoingLight+=catchLight*(outgoingLight*.22+hue*.09);
            float spark=length(eye-vec2(.36,.42));
            outgoingLight+=vec3(.41,.38,.32)*(1.-smoothstep(.035,.098+aa,spark))*closeUp;
          }
          float shine=length((eye+vec2(.34,.36))*vec2(1.,1.24));
          // At full-body distance the iris occupies only a few samples.
          // Collapse fine rings into a dark pupil and one soft reflection.
          float farEye=useInk?smoothstep(.002,.008,length(fwidth(restP))):0.;
          vec3 simple=mix(dye*.29,dye*.55+hue*.19,lower);
          simple*=.42+.58*smoothstep(.25,.56,length(eye));
          outgoingLight=mix(outgoingLight,simple,farEye*.85);
          outgoingLight=mix(outgoingLight,vec3(1.,.98,.94),
            (1.-smoothstep(.105,.235+.28*farEye,shine))*(1.-.44*farEye));
        }
        if(useInk && kind>6.5){
          // Mouth, brows and lashes borrow the same cool ink in different amounts.
          float amount=kind<7.5?.68:kind<8.5?.32:.36;
          outgoingLight=mix(outgoingLight,lkInk(outgoingLight),amount);
          if(kind<7.5)outgoingLight*=vec3(.84,.53,.56);
          else outgoingLight*=.77;
          if(kind<7.5)outgoingLight*=.58+.42*closeUp;
        }
        if(kind< -15.5)outgoingLight=albedo*1.36;
        #include <opaque_fragment>
        gl_FragColor.a=strand;
      `);
  };
  m.customProgramCacheKey=()=>lucas?'aglit-mazat-lucas-4':'aglit-mazat-18';
  return m;
}
export function humanRig(boneNames,tree,model,small){
  const scene=new T.Group(),bones={},nodes=[];
  for(let i=0;i<(small?25:names.length);i++){
    const bone=new T.Bone();bone.name=names[i];bones[bone.name]=bone;
    (nodes[parents[i]]||scene).add(bone);nodes.push(bone);
  }
  const mesh=new T.SkinnedMesh(cutHuman(model,{},small),material(model.portrait==='lucas'));
  mesh.name='Aglit human';mesh.receiveShadow=true;mesh.frustumCulled=false;
  scene.add(mesh);mesh.bind(new T.Skeleton(nodes),new T.Matrix4());
  fitRig(mesh);
  scene.updateMatrixWorld(true);
  const get=name=>bones[name]||null;
  return {scene,humanoid:{humanBones:bones,getNormalizedBoneNode:get,getRawBoneNode:get},
    expressionManager:expressions(bones,mesh),update(){}};
}

// Only inflate a cut when first worn. Reuse its immutable buffers in the crowd.
const cache=new Map();
// Each cut has a full and simplified index list over the same vertices.
// Fair the curves once on decode, before either list is used. Atlas V runs
// root to tip. Follow edges along a lock, never across its thin cross section.
function shapeLocks(src,count,tri){
  const xyz=new Int16Array(src.buffer,src.byteOffset,10*count);
  const uv=new Uint16Array(src.buffer,src.byteOffset,10*count);
  const adjacent=new Int16Array(count*2).fill(-1);
  const delta=new Int8Array(count*3);
  // Each interior edge occurs in both directions in the triangle stream.
  for(let t=0;t<tri.length;t++){
    const i=tri[t],j=tri[t%3===2?t-2:t+1],v=uv[10*i+4],dv=uv[10*j+4]-v;
    if(!dv)continue;
    const slot=2*i+(dv>0?1:0),other=adjacent[slot],u=uv[10*i+3];
    if(other<0||Math.abs(uv[10*j+3]-u)+.22*Math.abs(dv)<
      Math.abs(uv[10*other+3]-u)+.22*Math.abs(uv[10*other+4]-v))adjacent[slot]=j;
  }
  for(let i=0;i<count;i++){
    const a=adjacent[2*i],b=adjacent[2*i+1];
    if(a<0||b<0)continue;
    const f=(uv[10*i+4]-uv[10*a+4])/(uv[10*b+4]-uv[10*a+4]);
    // Limit displacement to about a millimetre on irregularly sampled tips.
    for(let k=0;k<3;k++){
      const d=xyz[10*a+k]*(1-f)+xyz[10*b+k]*f-xyz[10*i+k];
      delta[3*i+k]=Math.round(15*d/(48+Math.abs(d)));
    }
  }
  for(let i=0;i<count;i++)for(let k=0;k<3;k++)
    xyz[10*i+k]+=delta[3*i+k];
}
function piece(name,reduced,hair=false){
  const [count,indices,short,encoded]=blocks[name],stride=name.endsWith('Face')?30:20;
  const low=!!(reduced&&short>0),key=name+Number(low);
  if(cache.has(key))return cache.get(key);
  // The two levels have separate index lists in the same packed block.
  // Reuse its read-only vertices even when the crowd loads before the player.
  let src=cache.get(name+Number(!low))?.src;
  if(!src){
    const str=atob(encoded),bytes=new Uint8Array(str.length);
    for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
    const data=gunzipSync(bytes);
    src=new DataView(data.buffer,data.byteOffset,data.byteLength);
    if(hair)shapeLocks(src,count,new Uint16Array(src.buffer,src.byteOffset+stride*count,indices));
  }
  let idx=new Uint16Array(src.buffer,src.byteOffset+stride*count+(low?indices*2:0),low?short:indices);
  const offsets=[];
  if(low){
    const table=new Uint16Array(count);
    idx=idx.map(i=>{
      if(!table[i]){offsets.push(i*stride);table[i]=offsets.length;}
      return table[i]-1;
    });
  }else for(let j=0;j<count;j++)offsets.push(j*stride);
  const part={src,idx,offsets,stride,name};
  cache.set(key,part);
  return part;
}
const motifs=Object.keys(textiles);
const shirtDetails={varsity:15,cove:16,fieldday:17,coast:18,puffer:18,sailor:19,dawn:20,studio:20};
const coatIds={guard:'Track',cove:'Cove',grove:'Grove',coast:'Coast',bay:'Bay',dawn:'Dawn',fieldday:'FieldDay',studio:'Studio',club:'Bow',blazer:'Tie',field:'Track',varsity:'Track',sailor:'Knit',long:'Tie',puffer:'Hood',robe:'Knit'};
const maleHair=new Set(['bramble','spikes','wispy','swept','part','sweep','shag','knot','ivy']);
const rgb=c=>new T.Color(c);
// Convert each source swatch once, not once per vertex of every new coat.
const fabricSamples=Object.values(channels).map(([,r,g,b])=>{
  const c=rgb((r<<16)|(g<<8)|b);
  return c.setRGB(Math.max(.012,c.r),Math.max(.012,c.g),Math.max(.012,c.b));
});
function colourTable(model,look){
  const dye=coloursOf(look),outfit=model.outfit||{};
  const skin=look.skin==='peach'?'#f9d9c3':SKIN[look.skin]||model.skin;
  const hair=look.hair==='maroon'?'#923d36':dye.hair||model.hair?.color;
  const main=dye.main||outfit.top,trim=dye.trim||outfit.trim;
  const scarf=look.scarf==='maroon'?'#aa243e':dye.scarf||trim;
  const dyeByRole={face:skin,skin,hair,scalp:hair,brows:['cream','blush','lilac','ice','sand'].includes(look.hair)?'#80504a':hair,eyes:dye.eyes||model.eyes?.color,
    legs:dye.legs||outfit.bottom,shoes:dye.shoes||outfit.boots,
    'Tops-123.0':main,'Tops-123.1':main,'Tops-123.2':dye.accent||'#fff5e7',
    'Tops-123.3':scarf,'Tops-123.4':scarf,
    'Tops-134.0':main,'Tops-134.1':dye.accent||'#fff7ea','Tops-134.2':main,
    'Tops-134.3':main,'Tops-134.4':scarf,
    'Tops-128.0':main,'Tops-128.1':dye.accent||'#fff4dd','Tops-128.2':main,'Tops-128.3':scarf,
    'Tops-131.0':dye.accent||'#fff4dd','Tops-131.1':main,'Tops-131.2':main,'Tops-131.3':scarf,'Tops-131.4':trim,
    'Tops-016.0':main,'Tops-023.0':main,'Tops-023.1':scarf,'Tops-030.0':main,'Tops-019.0':main,'Tops-119.0':main,
    'Tops-012.0':main,'Tops-029.0':main,'Tops-121.0':main};
  const channelsById=[];
  for(const [slot,[role,r,g,b]] of Object.entries(channels)){
    const tone=dyeByRole[role];
    const value=tone!==undefined?rgb(tone):new T.Color(1,1,1);
    if(tone!==undefined && role!=='hair' && role!=='scalp' && role!=='eyes'){
      const original=new T.Color(r/255,g/255,b/255).convertSRGBToLinear();
      value.r/=Math.max(.012,original.r);value.g/=Math.max(.012,original.g);value.b/=Math.max(.012,original.b);
    }
    if(role==='eyes' && tone===undefined)value.copy(fabricSamples[slot]);
    const kind=role==='skin'||role==='face'?1:role==='hair'||role==='scalp'?2:
      ['line','eyes','glint','brows','whites','mouth'].includes(role)?3:0;
    channelsById.push({role,value,kind});
  }
  return {channelsById,dye};
}
export function cutHuman(model={},look={},crowd=false){
  look={...model.pattern,...look};
  const F=(look.frame||(look.gender!=='any'&&look.gender)||model.frame)==='female';
  const id=F?'F':'M',unit=units[id],points=rest[id];
  // Touch input alone says nothing about the visible size of the hero.
  // Keep the compact cut for crowds and the explicit mobile preference.
  const low=crowd||detail==='mobile';
  const lower=look.lower,coat=look.coat||model.outfit?.style;
  const skirt=wearsSkirt(lower,coat,F);
  // The source pleat ends at ~.83 m on both frames. Fit longer cuts to
  // the actual knee and ankle rather than scaling from the mesh origin.
  const knee=points[15].y,ankle=points[16].y;
  const hemY=look.hem==='knee'?knee:look.hem==='midi'?(knee+ankle)*.5:
    look.hem==='maxi'?ankle+.075:look.hem==='short'?.83:null;
  const drop=hemY===null?(coat==='robe'?.32:lower==='tiers'?.119:0):.83-hemY;
  const longSkirt=skirt&&drop>.15;
  const tall=look.boot==='tall'||look.boot==='snow'||(!look.boot&&skirt);
  const pattern=Object.hasOwn(tailoring,coat)&&model.portrait!=='lucas'?tailoring[coat]:null;
  const bottomStyle=['cargo','flareleg','joggers','aline'].indexOf(lower)+1;
  const jacket=pattern?.[0]||coatIds[coat]||(F?'Bow':'Tie');
  const wrap=coat==='robe';
  const cut=look.hat==='orbitHelmet'?'sweep':look.cut||model.hair?.style;
  const hair=blocks[cut]&&['bramble','spikes','wispy','swept','part','fringe','hime','pony','tails','bob','braid','twins','sweep','ivy','buns','low','shag','knot','curls','tail','lob','long'].includes(cut)?cut:F?'long':'sweep';
  const outfit=[id+'Face',id+(skirt?'SkinSkirt':'SkinPants'),id+'Cap',hair,id+jacket,id+(skirt?'Skirt':'Pants'),id+(tall?'Boot':'Shoe')];
  // Keep joined garment boundaries at source resolution. Reducing two
  // adjacent panels independently opens seams when skin weights diverge.
  const items=outfit.map(n=>piece(n,low&&(n===hair||n.endsWith('Face')||n.endsWith('Cap')||n.includes('Skin')),n===hair));
  const lucas=model.portrait==='lucas';
  const iris=lucas?rgb(model.eyes.color):null;
  const {channelsById,dye}=colourTable(model,look);
  const topWeave=motifs.indexOf(look.topWeave)+1;
  const weave=motifs.indexOf(look.weave)+1;
  const shirtStyle=!lucas && shirtDetails[coat];
  const cropped=['club','bay','blazer','field'].includes(coat);
  const tailored=!lucas&&(dye.trim||coat==='guard')&&(wrap||['guard','long','blazer','club','grove','bay','field'].includes(coat));
  const extras=accessories(look,dye,model,low);
  const count=items.reduce((s,m)=>s+m.offsets.length,0)+extras.reduce((n,p)=>n+p.g.attributes.position.count,0);
  const P=new Float32Array(count*3),N=new Int8Array(count*3),C=new Float32Array(count*3);
  const UV=new Uint16Array(count*2),B=new Uint8Array(count*4),W=new Float32Array(count*4),K=new Int8Array(count);
  const I=new Uint16Array(items.reduce((s,m)=>s+m.idx.length,0)+extras.reduce((n,p)=>n+p.g.index.count,0));
  const morph=crowd?[]:[0,1,2].map(()=>new Float32Array(count*3));
  const ratio=key=>((look[key]||100)-100)/100;
  const shape=FACES[look.jaw]||FACES.oval;
  const waist=ratio('waist'),hip=ratio('hips'),flare=ratio('flare');
  const eyeSize=ratio('eyeSize'),space=ratio('eyeSpace'),tilt=ratio('eyeTilt'),open=ratio('eyeOpen');
  const nose=ratio('nose'),mouth=ratio('mouth'),smile=ratio('smile'),brow=ratio('brow');
  const browSlope=ratio('browSlope');
  const cheeks=ratio('cheeks')+shape[1]*.35,jaw=ratio('jawWidth')+shape[0]*.33,chin=ratio('chin')+shape[2]*.55;
  const volume=ratio('volume'),length=ratio('hairLength');
  const hairOrigin=rest[maleHair.has(hair)?'M':'F'][5];
  const head=points[5],eyes=points[22].y;
  const bone=i=>crowd&&i>=25?(i<40?9:13):i;
  const lining=rgb(dye.main||model.outfit?.top||'#252344');
  const white=rgb('#fff3de'),accent=rgb(dye.trim||'#d4a85a'),stocking=rgb(dye.legs||'#282138');
  const covered=new Uint8Array(count),overlay=new T.Color();
  let i=0,j=0,hemLevel=Infinity;
  for(const {src,idx,offsets,name,stride} of items){
    const face=stride===30,isHair=name===hair,isCoat=name===id+jacket;
    const base=i;
    const scale=isHair?units[maleHair.has(hair)?'M':'F']:unit;
    const extent=scale/17400;
    const isSkirt=name===id+'Skirt',isPants=name===id+'Pants',isBoot=name===id+'Boot';
    const fitted=fittedHats.includes(look.hat);
    const coveredCrown=critters.some(r=>r[1]===look.hat)||fitted||look.hat==='kippah'||look.hat==='lampcap'||look.hat==='beret';
    const liftFringe=isHair&&['sweep','long','shag','wispy','swept','part','bramble','spikes','fringe','bob'].includes(hair);
    for(const o of offsets){
      const slot=src.getUint8(o+13),{role,value,kind}=channelsById[slot];
      let x=src.getInt16(o,true)*extent,y=src.getInt16(o+2,true)*extent+.014*scale,z=src.getInt16(o+4,true)*extent;
      let colour=value,finish=kind;
      const side=Math.sign(x),r=Math.abs(x);
      if(face){
        if(role==='face'&&look.detail&&z>0){
          const lines=look.detail==='lines'||look.detail==='weathered';
          const freckle=look.detail==='freckles'&&r<.061&&r>.017&&band(y,eyes-.028,.009)>0&&Math.cos(x*770+y*584)>.86;
          const mark=look.detail==='beauty'&&Math.hypot(x-.059,y-eyes+.033)<.005;
          const age=lines&&r>.05&&r<.081?Math.pow(Math.max(0,Math.cos((y+r*.22)*580)),2)*band(y,eyes-.019,.025):0;
          if(age||freckle||mark)colour=value.clone().multiplyScalar(mark?.28:freckle?.81:1-age*(look.detail==='lines'?.18:.44));
        }
        const eyeZone=z>0?band(y,eyes+.002,.059)*clamp((r-.004)/.018):0;
        const eyeFix=role==='eyes'||role==='glint'||role==='line'||role==='whites';
        const influence=eyeFix?1:eyeZone;
        x+=side*influence*(space*.046+eyeSize*(r-.042)*.75);
        y+=influence*((eyeSize+open)*(y-eyes)*.72+tilt*(r-.042));
        if(role==='brows'){
          y+=brow*.055;
          // The male mesh rises steeply from the bridge. Level the inner
          // brow without inheriting the tilt of a randomized eyelid.
          if(browSlope && !lucas){
            y-=influence*tilt*(r-.042);
            y-=browSlope*(F?.24:1.83)*(r-.042);
          }
        }
        // Let the lower iris catch light. Sculpt both layers together so
        // the glint stays attached during blinks and changes of eye shape.
        if(!lucas){
          if(role==='mouth')finish=7;
          if(role==='brows')finish=8;
          if(role==='line')finish=9;
        }
        if(!lucas&&(role==='eyes'||role==='glint')){
          const h=(y-eyes)/.019;
          z+=.00085*band(r,.041,.019)*clamp(1-h*h);
          if(role==='eyes')finish=6;
        }
        if(lucas){
          if(role==='brows')y-=(r-.038)*.34;
          if(role==='eyes'||role==='glint'){colour=iris;finish=5;}
          // Round the chin into the cheek without separating the mouth.
          const low=clamp((eyes-.046-y)/.05)*clamp((z+.015)/.045);
          x*=1+.29*low;
          y+=.012*low;
        }
        const line=band(y,eyes-.06,.028)*band(x,0,.041)*clamp(z/.05);
        x*=1+line*mouth;
        // The falloff on the surrounding cheeks used to flatten the
        // actual mouth corners. Keep the lip mesh on the full smile curve.
        y+=(role==='mouth' && !lucas ? 1. : line)*smile*(r-.009)*2;
        z+=nose*.031*band(y,eyes-.029,.03)*band(x,0,.024)*clamp(z/.04);
        x*=1+jaw*.56*band(y,eyes-.067,.049)+cheeks*.51*band(y,eyes-.032,.043);
        y-=chin*.06*band(y,eyes-.09,.064);
        for(let a=0;a<morph.length;a++)for(let k=0;k<3;k++)
          morph[a][3*i+k]=src.getInt8(o+20+a*3+k)*scale/2700;
        // Keep Lucas's eyes open through a smile. Full blinks use their own channel.
        if(lucas && morph.length && y>eyes-.032)
          for(let k=0;k<3;k++)morph[2][3*i+k]*=.18;
        if(lucas && morph.length && y<=eyes-.032){
          // Round the smile without pulling its corners across his cheeks.
          morph[2][3*i]*=.52;
          morph[1][3*i]*=.68;
        }
      }else if(isHair){
        // Keep the roots and the eye opening fixed. Shape the outer canopy
        // in bind space so the length, fringe and hat fits still run last.
        const flow=(src.getUint16(o+8,true)%8192)/8192;
        const free=clamp((flow-.54)*2.18),end=free*free;
        const crown=band(y,hairOrigin.y+.12,.145)*clamp((y-hairOrigin.y)/.065);
        const outside=clamp((r-.04)/.055+(hairOrigin.z-z)*9);
        const roll=crown*(coveredCrown ? .018 : .048);
        x+=x*roll+side*outside*end*(.004+.003*Math.sin(z*43));
        z+=(z-hairOrigin.z)*roll+.006*outside*end;
        y+=.003*crown*(coveredCrown?0:1)-.003*end*outside;
        // A darker root and lighter tip follow the dye of each hairstyle.
        colour=overlay.copy(value).multiplyScalar(.87+.16*flow+.05*crown);
        // Hair can cross frames. Match it at the exported head pivot.
        x*=1+volume*.36;
        y=head.y+(y-hairOrigin.y)*(1+(y<hairOrigin.y?length*1.8:volume*.23));
        z=head.z+(z-hairOrigin.z)*(1+volume*.38);
        if(lucas){
          // End the side locks at the ears and taper the nape. Leave the
          // hairline and the centre of the fringe in their original places.
          const sideOrBack=clamp(Math.max((r-.047)/.029,(.057-z)/.052));
          const taper=sideOrBack*clamp((eyes+.046-y)/.158);
          x*=1-.091*taper;
          y+=(.056+.007*band(r,.103,.039))*taper;
        }
        // Gather bulky cuts under the rim without flattening the lower locks.
        if(fitted && y>1.655){
          const radius=Math.hypot(x,z+.023);
          const gather=clamp((y-1.655)/.043)*Math.max(0,1-.104/Math.max(.001,radius));
          x*=1-gather; z-=(z+.023)*gather;
          if(y>1.749)y=1.749+.012*Math.tanh((y-1.749)/.012);
        }
        // Tuck only the crown beneath the tilted embroidered rim.
        if(look.hat==='kippah'){
          const rim=1.756+.182*(z+.038);
          const edge=clamp((Math.hypot(x,z+.038)-.062)/.032);
          const limit=rim-.006+.045*(1-edge);
          if(y>limit)y=limit+.003*Math.tanh((y-limit)/.01);
        }
        // Lift long front locks clear of the lashes, leaving the crown alone.
        if(liftFringe&&z>.025){
          const front=clamp((z-.025)/.036)*clamp((.116-r)/.043);
          // Keep a rounded fringe with a longer central lock between the eyes.
          const lift=lucas?.039*band(r,.042,.032):hair==='swept'?.063:.036;
          y+=lift*front*band(y,eyes,.105);
        }
        if(z>.026&&y>eyes-.016&&y<eyes+.13){
          const t=band(y,eyes+.047,.077);
          if(look.fringe==='side')x+=.014*t;
          if(look.fringe==='curtain')x+=Math.sin(x*38)*.008*t;
          if(look.fringe==='curl')y+=.008*Math.sin(x*182)*t;
        }
      }else{
        // Mask only hidden triangles. Do this in bind space so elbows and
        // thighs can't push the underlying body through a moving garment.
        if(role==='skin'){
          const neck=r<.084&&y>1.391;
          const hand=r>points[9].x-.055;
          const below=longSkirt?.86-drop*.8:skirt?.86:.205;
          if(!neck&&!hand&&y>below&&y<1.55)covered[i]=1;
          if(!skirt&&y>.13&&y<1.16){colour=stocking;finish=-1;}
          if(skirt&&y>.817&&y<1.065){colour=stocking;finish=-1;}
        }
        const shirt=isCoat&&(role==='Tops-123.2'||role==='Tops-134.1');
        if(shirt){
          const inset=clamp((1.42-y)/.21);
          if(r>.102&&y>1.18){
            const pull=clamp((r-.102)/.069);
            z+=(points[7].z-z)*pull*.24;
            y+=(points[7].y-y)*pull*.22;
            if(r>.14)covered[i]=1;
            if(r>.093){colour=lining;finish=-1;}
          }
          x*=1-.11*inset;z*=1-.15*inset;
          if(y<1.25){finish=-1;colour=lining;}
          if(y<1.07)y+=.105*clamp((1.07-y)/.14);
        }
        if(waist||hip){
          const fit=1+waist*.72*band(y,1.09,.19)+hip*.65*band(y,.93,.157);
          x*=fit;z*=fit;
        }
        if(isSkirt){
          const fall=clamp((1.08-y)/.26);
          // Tuck pleats beneath the outer panel, including wide skirts.
          const tuck=(jacket==='Knit'||coat==='robe'?0:1)*clamp((y-.837)/.133);
          const ease=(1-tuck)*fall;
          if(lower==='aline'){x*=1+.19*fall;z*=1+.08*fall;}
          if(coat==='jeogori'){x*=1+.10*tuck;z*=1+.12*tuck;}
          x*=1+flare*ease-.124*tuck;
          z*=1+flare*.76*ease-.138*tuck;
          if(longSkirt){
            // Leave the waistband fixed. Let the pleats open below the
            // hips and reserve room for the knees, even at minimum width.
            const panel=clamp((1.014-y)/.184);
            x*=1+drop*.55*panel;
            z*=1+drop*.72*panel;
            y-=drop*panel;
          }else y-=drop*fall;
          if(lower==='tiers'&&look.hem){
            const edge=band(fall,.74,.19);
            if(edge>0)colour=value.clone().multiplyScalar(1-.27*edge);
          }
        }
        // The source skin under the pleats is authored for an untucked
        // skirt. Keep its hidden section inside the fitted waistband.
        if(role==='skin'&&skirt&&y>.79&&y<1.18){
          const cover=clamp((y-.79)/.116)*clamp((1.18-y)/.1);
          x*=1-cover*.245;z*=1-cover*.26;
        }
        if(role==='skin'&&y<.815){
          if(!skirt||look.legwear==='tights'){finish=-1;colour=stocking;}
          else if(look.legwear==='socks'&&y<.5){finish=-1;colour=white;}
        }
        // The source garments are cut for specific waistlines. Continue
        // the waistband under the top so movement can't open a daylight gap.
        if(isPants&&y>.82){
          const lift=clamp((y-.82)/.17);
          y+=lift*(F?.047:.109);
          x*=1-lift*.098;z*=1-lift*.095;
        }
        if(isPants&&y<.68){
          if(!tall)y-=.038*clamp((.33-y)/.19);
          const t=clamp((.68-y)/.27);
          const extra=lower==='cargo'?.21+.13*band(y,.69,.1):
            lower==='flareleg'?.58*clamp((.52-y)/.36):
            lower==='joggers'?.25-.41*clamp((.36-y)/.15):lower==='wide'?.34:0;
          const ease=1+t*(tall?-.29:extra);
          x=side*points[14].x+(x-side*points[14].x)*ease;z*=ease;
        }
        if(isBoot&&look.boot==='snow'){
          x=side*points[14].x+(x-side*points[14].x)*1.18;z*=1.18;
        }
        if(isCoat){
          if(y<1.25&&!shirt){
            const drop=jacket==='Knit'?(skirt?.073:.185):
              ['Track','Bay','Basic'].includes(jacket)?.092:.018;
            y-=drop*clamp((1.25-y)/.185);
          }
          if(skirt&&!shirt&&jacket!=='Knit'&&coat!=='jeogori'&&y<1.15){
            const out=clamp((1.15-y)/.24);
            x*=1+.136*out;z*=1+.165*out;
          }
          if(coat==='long'&&y<1.12){const t=clamp((1.12-y)/.2);x*=1+.26*t;z*=1+.3*t;y-=.27*t;}
          if(r>.15&&y>1.18){
            const wrist=points[9].x,level=points[7].y;
            const full=look.sleeve==='puff'?.35*band(r,.245,.088):
              look.sleeve==='bell'?.51*clamp((r-.39)/.2):look.sleeve==='cuff'?.31*band(r,wrist-.027,.075):0;
            z+=full*(z-points[7].z);y+=full*(y-level);
            if(coat==='varsity'&&r>.2){
              const mix=clamp((r-.20)/.067);
              colour=overlay.copy(lining).lerp(r>wrist-.057?accent:white,mix);finish=-1;
            }
          }
        }
      }
      // A garment must have the same texture flag on both ends of
      // an edge. Rebase colour overrides on the source fabric instead
      // of interpolating between a texture multiplier and a solid RGB.
      if(isCoat&&finish===-1){
        const sample=fabricSamples[slot];
        colour=overlay.setRGB(colour.r/sample.r,colour.g/sample.g,colour.b/sample.b);
        finish=0;
      }
      let garmentShade=1;
      // Fit in the rest pose. Keep the waistband and cuffs fixed and
      // use the existing colour stream for the shadow underneath each fold.
      if(isCoat||isPants||isSkirt){
        let fold=0,shade=1;
        if(isCoat){
          const sleeve=clamp((r-.15)/.062)*clamp((y-1.19)/.10);
          const elbow=r-points[8].x+z*.26;
          const sidePanel=clamp((r-.018)/.087)*(1-sleeve);
          const seam=y-1.102+(r-.085)*.45;
          fold=sleeve*(band(elbow,-.034,.039)+.72*band(elbow,.037,.032))+
            sidePanel*(.83*band(seam,0,.046)+.5*band(seam,.085,.048));
          const underarm=band(r,.159,.091)*band(y,1.317,.158);
          shade-=.31*underarm+.16*sidePanel*band(y,1.14,.22)
            +.24*sleeve*band(elbow,.004,.03)+.20*sidePanel*band(seam,.045,.038);
          // Let the sleeve pool just above the fitted cuff. Taper the
          // diagonal folds toward the front opening to keep buttons aligned.
          const cuff=points[9].x-r+.28*z;
          const gather=band(cuff,.097,.039)*sleeve;
          const ridge=band(cuff,.148,.025)*sleeve;
          const drape=band(y+.38*r+.08*x,1.205,.043)*sidePanel;
          if(!lucas){
            const puff=.19*gather+.085*ridge;
            y+=(y-points[7].y)*puff;
            z+=(z-points[7].z)*puff;
            z*=1+.067*drape;
            shade+=.14*gather+.09*drape-.27*sleeve*band(cuff,.067,.022)
              -.23*sleeve*band(cuff,.126,.017)-.21*sidePanel*band(y+.38*r+.08*x,1.169,.026);
          }
          // A gentle inward sweep on the sides, clear of the shirt and lapels.
          x*=1-.042*band(y,1.127,.166)*sidePanel;
          z*=1+.06*fold;
          y+=(y-points[7].y)*sleeve*.065*fold;
        }else if(isPants){
          const knee=y-points[15].y+.29*z;
          fold=.8*band(knee,.058,.05)+.52*band(knee,-.042,.041);
          z*=1+.10*fold;
          shade-=.24*band(knee,.004,.033)+.24*band(y,.884,.135);
          if(!tall && !lucas){
            const ankleFold=y+.31*z+.18*(r-points[16].x);
            const stack=band(ankleFold,.247,.045)+.62*band(ankleFold,.313,.032);
            x+=(x-side*points[16].x)*stack*.11;
            z+=(z-points[16].z)*stack*.12;
            shade+=.09*stack-.29*band(ankleFold,.209,.025)-.24*band(ankleFold,.281,.021);
          }
        }else{
          const depth=clamp((1.035-y)/.21);
          shade-=.26*(1-depth);
          shade-=.10*depth*band(y,.854-drop,.025);
        }
        garmentShade=shade;
        colour=overlay.copy(colour).multiplyScalar(shade);
      }
      if(role==='skin'&&y>1.18&&r>points[9].x-.035){
        // Taper the wrist into the palm and round the metacarpal arch.
        // Keep the thumb and finger joints independent for grips and gestures.
        const wrist=points[9],knuckle=points[28],palm=clamp((r-wrist.x)/(knuckle.x-wrist.x));
        const across=(z-knuckle.z)/.046;
        const taper=band(r,wrist.x,.035);
        z+=(wrist.z-z)*.055*taper;
        y+=(wrist.y-y)*.04*taper+.0028*palm*clamp(1-across*across);
        if(r>points[34].x&&z<points[25].z+.01){
          const finger=clamp((r-points[34].x)/.063);
          y+=(knuckle.y-y)*.095*finger;
          z+=(z-knuckle.z)*.037*finger;
          colour=overlay.copy(colour);
          colour.g*=1-.07*finger;colour.b*=1-.055*finger;
        }
      }
      // Give the calf a high, rounded back and a clean taper into the boot.
      // Skin and stockings use exactly the same profile as the trouser leg.
      if((role==='skin'||isPants||isBoot)&&y<knee+.14&&y>ankle-.035){
        const t=clamp((knee-y)/(knee-ankle));
        const axis=points[15].z+(points[16].z-points[15].z)*t;
        const calf=band(t,.34,.31),narrow=band(t,.79,.19);
        const fit=(isPants&&lower==='wide' ? .35 : 1)*(.057*calf-.064*narrow-.034*band(y,knee,.065));
        x+=(x-side*points[15].x)*fit;
        z+=(z-axis)*fit-.004*calf;
      }
      if(isBoot||name===id+'Shoe'){
        const toe=clamp((z-.018)/.089)*clamp((ankle-y)/.066);
        x+=(side*points[16].x-x)*.105*toe;
        y+=.004*toe*toe;
        if(y<.043)colour=overlay.copy(colour).multiplyScalar(.74+.26*clamp(y/.043));
      }
      // Cove exports both the Club bow and a necktie. Keep the tie and
      // exclude its mesh from shirt buttons and the fabric repeat.
      if(isCoat && jacket==='Cove' && (role==='Tops-128.0'||role==='Tops-128.2'))covered[i]=1;
      if(isCoat && (shirtStyle||topWeave) && role!=='Tops-128.3')finish=-15;
      if(isCoat && pattern){
        const [, ,length,ease,fullness]=pattern;
        const sleeve=clamp((r-.16)/.07)*clamp((y-1.18)/.12);
        const arm=sleeve*fullness*(1-clamp((r-points[9].x+.09)/.08));
        const fall=clamp((1.23-y)/.22);
        const body=(1-sleeve)*(ease+length*fall)*clamp((1.5-y)/.21);
        x*=1+body;
        z+=body*z+arm*(z-points[7].z);
        y+=arm*(y-points[7].y)-length*fall;
        colour=overlay.copy(lining).multiplyScalar(garmentShade);
        finish=-13;
      }
      if(isCoat&&tailored){
        finish=wrap?-4:cropped?-5:-3;
        if(coat==='guard'){ finish=-6;colour=overlay.copy(lining).multiplyScalar(garmentShade); }
        // Cinch all joined layers together, then release fabric over the hip.
        const waistline=band(y,1.125,.128);
        const tail=clamp((1.077-y)/.16);
        x*=1-.073*waistline+(cropped?.018:.087)*tail;
        z*=1-.045*waistline+.092*tail;
        const point=clamp(Math.abs(x)/.173);
        y+=tail*(cropped?.036:coat==='long'?(.077-.129*point):(.032-.055*point));
      }
      // Lucas wears loose joggers, gathered above oversized trainers.
      // Expand around each leg's own centre, keeping the crotch seam joined.
      if(lucas && (isPants || name===id+'Shoe' || (role==='skin' && y<.84))){
        const shoe=name===id+'Shoe';
        const t=clamp((knee-y)/(knee-ankle));
        const cx=points[15].x+(points[16].x-points[15].x)*t;
        const cz=points[15].z+(points[16].z-points[15].z)*t;
        const cuff=clamp((y-ankle-.016)/.064);
        const ease=shoe ? .57 : (.47+.09*t-.21*band(t,.32,.32)+.06*band(y,knee,.085))*
          clamp((.92-y)/.19)*(.56+.44*cuff);
        const inner=clamp((Math.abs(x)-.012)/.035);
        x+=(x-side*cx)*ease*inner;
        z+=(z-cz)*ease*.82;
        if(shoe){
          y+=.031*clamp(y/.106);
          z+=.015*clamp(z/.11);
          finish=-8;
        }else if(isPants)finish=-7;
      }
      if(isCoat && r<.146)hemLevel=Math.min(hemLevel,y);
      if(lucas&&isCoat)finish=4;
      P[3*i]=x;P[3*i+1]=y;P[3*i+2]=z;
      C[3*i]=colour.r;C[3*i+1]=colour.g;C[3*i+2]=colour.b;
      for(let k=0;k<3;k++)N[3*i+k]=src.getInt8(o+10+k);
      if(isHair){
        // Give neighbouring ribbons a common crown while preserving their tips.
        // Bake into the existing signed bytes once, including the mobile cuts.
        const u=x,v=Math.max(-.034,y-eyes-.016),w=z-head.z;
        const amount=.62*clamp((y-eyes+.13)/.15);
        const k=127*amount/(Math.sqrt(u*u+v*v+w*w)||1);
        const nx=N[3*i]*(1-amount)+u*k,ny=N[3*i+1]*(1-amount)+v*k,nz=N[3*i+2]*(1-amount)+w*k;
        const norm=127/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);
        N[3*i]=Math.round(nx*norm);N[3*i+1]=Math.round(ny*norm);N[3*i+2]=Math.round(nz*norm);
      }
      UV[2*i]=src.getUint16(o+6,true);UV[2*i+1]=src.getUint16(o+8,true);
      K[i]=!lucas&&(isPants||isSkirt)?(weave?-9:bottomStyle?-14:isPants?-10:finish):finish;
      if(K[i]===-14)stocking.toArray(C,i*3);
      let weight=0;
      for(let k=0;k<3;k++){
        B[4*i+k]=bone(src.getUint8(o+14+k));weight+=src.getUint8(o+17+k);
      }
      for(let k=0;k<3;k++)W[4*i+k]=src.getUint8(o+17+k)/weight;
      if((isCoat||isSkirt)&&y<1.06&&y>.69){
        // The skirt and blazer share a waistband. The upper part still
        // flexes with the spine and the hem still follows the legs.
        const seam=clamp((1.06-y)/.07)*clamp((y-.86)/.112);
        for(let k=0;k<3;k++)W[4*i+k]*=1-seam;
        B[4*i+3]=0;W[4*i+3]=seam;
      }
      if(skirt&&isSkirt&&y<1.013){
        // Pleats follow the nearer thigh. Fade to the hips at the waist
        // and across the back rather than pulling the whole skirt forward.
        const hem=clamp((1.013-y)/.178);
        const sideWeight=clamp(.5+x*(longSkirt?2.9:3.7));
        const follow=hem*(.26+.40*clamp((z+.087)/.165));
        if(longSkirt){
          // A long hem needs shin motion. Transition from hips to thighs
          // before the knee, then blend both calves to keep one closed ring.
          const bend=clamp((knee+.05-y)/.25);
          const hip=1-clamp((1.013-y)/.30);
          const thigh=1-hip-bend;
          if(bend>0){
            B.set([14,18,15,19],4*i);
            W.set([thigh*sideWeight,thigh*(1-sideWeight),bend*sideWeight,bend*(1-sideWeight)],4*i);
          }else{
            B.set([0,14,18,0],4*i);
            W.set([hip,thigh*sideWeight,thigh*(1-sideWeight),0],4*i);
          }
        }else{
          B.set([0,14,18,0],4*i);
          W.set([1-follow,follow*sideWeight,follow*(1-sideWeight),0],4*i);
        }
      }
      i++;
    }
    for(let k=0;k<idx.length;k+=3){
      const a=base+idx[k],b=base+idx[k+1],c=base+idx[k+2];
      if(covered[a]&&covered[b]&&covered[c])continue;
      I[j++]=a;I[j++]=b;I[j++]=c;
    }
  }
  for(const {g,colour,bone,effect} of extras){
    for(const index of g.index.array)I[j++]=i+index;
    const {position,normal}=g.attributes;
    for(let k=0;k<position.count;k++,i++){
      for(let l=0;l<3;l++){
        P[i*3+l]=position.array[k*3+l];
        N[i*3+l]=Math.round(127*normal.array[k*3+l]);
      }
      colour.toArray(C,i*3);K[i]=effect||-1;B[i*4]=bone;W[i*4]=1;
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,data,size,norm] of [['position',P,3],['normal',N,3,true],['color',C,3],['uv',UV,2,true],
    ['skinIndex',B,4],['skinWeight',W,4],['fabric',K,1]]){
    g.setAttribute(key,new T.BufferAttribute(data,size,norm));
  }
  g.setIndex(new T.BufferAttribute(I.subarray(0,j),1));
  if(morph.length){
    g.morphAttributes.position=morph.map(array=>new T.BufferAttribute(array,3));
    g.morphTargetsRelative=true;
  }
  g.userData.rig=id;
  g.userData.hemLevel=Number.isFinite(hemLevel)?hemLevel:0;
  g.userData.kneeLevel=points[15].y;
  g.userData.eyeLevel=eyes;g.userData.eyeOffset=.042+space*.046;
  if(low){
    const swatch=fabricSamples[F?7:25];
    g.userData.palm=new T.Vector4(swatch.r,swatch.g,swatch.b,points[9].x);
  }
  if(tailored||pattern)g.userData.facing=stocking;
  g.userData.topStyle=pattern?.[1]||shirtStyle||0;
  g.userData.bottomStyle=bottomStyle;
  g.userData.topWeave=topWeave;
  g.userData.weave=weave;
  if((topWeave||shirtStyle||pattern||dye.trim||weave||coat==='guard')&&!lucas)g.userData.piping=new T.Vector4(accent.r,accent.g,accent.b,points[9].x);
  g.userData.armSpread=(F?.205:.136)+(skirt?.078+.36*flare:0);
  return g;
}
// Accessories are attached in the imported bind space. All dimensions are in
// world metres. They share the avatar draw call, including on mobile.
function accessories(look,dye,model,low){
  const sections=[],gold=rgb(dye.trim||'#edb354'),ink=rgb('#38243a'),cloth=rgb(dye.bits||dye.main||'#343460');
  const hair=rgb(dye.hair||model.hair?.color||'#513536');
  function put(g,colour,bone,x=0,y=0,z=0){
    // Faceted gems have independent triangle corners. Give them an
    // explicit index like the other parts before packing the shared mesh.
    if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i));
    g.translate(x,y,z); sections.push({g,colour,bone});
  }
  function jewel(x,y,z,w,h,d,c,b=5,tilt=0){
    put(new T.SphereGeometry(1,low?6:10,low?4:6).scale(w,h,d).rotateZ(tilt),c,b,x,y,z);
  }
  const lucas=model.portrait==='lucas';
  const toy=critters.find(row=>row[1]===look.hat);
  if(toy){
    // Pack the plush and trim into the existing skinned avatar draw.
    const k=.00121;
    plush(toy,(c,x,y,z,w,h,d,angle=0)=>{
      if(low&&w<5)return;
      const g=new T.SphereGeometry(1,w>90?(low?12:24):(low?6:10),w>90?(low?7:12):(low?4:7));
      put(g.scale(w*k,h*k,d*k).rotateZ(angle),rgb(c),5,x*k,1.711+y*k,z*k-.02);
    },dye.bits||'#51cec6');
  }
  const helmet=look.hat==='orbitHelmet';
  if(helmet||look.face==='diveMask')
    equipment(helmet?look.hat:look.face,(g,c,x,y,z)=>put(g,rgb(c),5,x,1.621+y,z),low);
  if(look.back==='airTank'||look.back==='lifeSupport')
    equipment(look.back,(g,c,x,y,z)=>put(g,rgb(c),3,x,1.313+y,z-.19),low);
  if(lucas && !toy && !helmet && look.hat!=='beret'){
    // The little split curl from his original costume, skinned with the crown.
    for(const side of [-1,1]){
      const h=side > 0 ? .058 : .029;
      const path=new T.CatmullRomCurve3([
        new T.Vector3(0,1.749,0),new T.Vector3(.006*side,1.782,.002),
        new T.Vector3(.032*side,1.773+h,.004),new T.Vector3(side > 0 ? .054 : -.039,1.759+h,.008)
      ]);
      const curl=new T.TubeGeometry(path,12,.01,6,false),p=curl.attributes.position;
      for(let i=0;i<p.count;i++){
        const t=Math.floor(i/7)/12,v=path.getPointAt(t);
        v.lerp(new T.Vector3().fromBufferAttribute(p,i),1-t*t);
        p.setXYZ(i,v.x,v.y,v.z);
      }
      put(curl,hair,5);
    }
  }
  const pin=(x,y,z,c)=>jewel(x,y,z,.006,.006,.006,c);
  for(const s of [-1,1]){
    if(look.face==='drops'){
      jewel(s*.099,1.558,-.008,.003,.021,.003,gold);
      jewel(s*.099,1.536,-.008,.009,.015,.008,cloth);
    }
    if(look.face==='rounds'||look.face==='halfmoon'){
      put(new T.TorusGeometry(.036,.0025,5,low?16:32,look.face==='rounds'?Math.PI*2:Math.PI).rotateZ(Math.PI),ink,5,s*.044,1.621,.081);
      jewel(.084*s,1.626,.037,.002,.003,.052,ink);
    }
    if(look.beard){
      jewel(s*.012,1.575,.077,.018,.004,.005,hair,5,s*-.21);
      if(look.beard!=='moustache'){
        jewel(s*.043,1.546,.045,.035,.014,.017,hair,5,s*.62);
        jewel(s*.014,1.528,.058,.024,look.beard==='long'?.049:.015,.021,hair);
      }
    }
    if(look.hat==='feelers'){
      jewel(s*.049,1.803,-.011,.004,.062,.004,ink,5,-s*.38);
      pin(s*.072,1.858,-.011,gold);
    }
    if(look.back&&!['pack','airTank','lifeSupport'].includes(look.back)){
      const w=look.back==='wings';
      jewel(s*(w?.215:.072),1.32,-.172,w?.089:.054,w?.29:.116,.034,cloth,3,-s*(w?.81:.54));
      if(w)jewel(.166*s,1.15,-.17,.057,.19,.032,gold,3,s*1.2);
    }
    if(look.cape){
      // Two folded panels run continuously over the shoulders. Keep a
      // notch at centre back and a pointed hem, even at mobile detail.
      const mantle=rgb(dye.scarf||dye.bits||'#343460');
      const long=look.cape==='long',cols=low?6:10;
      function panel(rows,color){
        const pos=[],idx=[];
        for(const row of rows)for(let j=0;j<=cols;j++){
          const u=j/cols,i=pos.length/3;
          const [x,y,z]=row(u);
          pos.push(s*x,y,z);
          if(j&&i>cols){
            const k=i-cols-1;
            idx.push(k-1,k,i,i,i-1,k-1);
          }
        }
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
        g.setIndex(idx);
        g.computeVertexNormals();
        put(g,color,3);
      }
      const fold=u=>.014*Math.sin(u*Math.PI*3);
      const hem=d=>u=>[
        .022+u*(long?.288:.233)-d*.09,
        (long?.61:1.04)+.16*Math.abs(u-.45)+d,
        (long?-.325:-.218)+.076*u*u+fold(u)+d*.13];
      panel([u=>[.009+.19*u,1.341+.066*u,.162-.054*u*u],
             u=>[.043+.167*u,1.453-.028*u,.129-.046*u*u],
             u=>[.064+.142*u,1.491-.033*u,.003],
             u=>[.206*u,1.439-.055*u,-.129+.048*u*u],
             u=>[.222*u,1.27,-.177+.05*u*u+fold(u)],hem(.037)],mantle);
      panel([hem(.037),hem(.022)],gold);
      panel([hem(.022),hem(0)],mantle);
      // Enamel diamond fastening at the two front points.
      if(s===1){
        put(new T.OctahedronGeometry(1).scale(.034,.049,.013),gold,3,0,1.37,.165);
        put(new T.OctahedronGeometry(1).scale(.021,.033,.01),rgb(dye.accent||'#82caca'),3,0,1.37,.174);
      }
    }
    if(look.hat==='ribbon')jewel(.076+.026*s,1.729,.07,.032,.021,.011,cloth,5,s*.54);
  }
  if(look.face==='rounds'||look.face==='halfmoon')jewel(0,1.628,.081,.012,.0025,.0025,ink);
  if(look.face==='petal')pin(.063,1.595,.056,gold);
  if(look.hat==='ribbon')pin(.076,1.729,.08,gold);
  if(look.hat==='pins')for(let j=0;j<2;j++)jewel(.078,1.688+.014*j,.064,.027,.0025,.003,gold,5,.39);
  if(fittedHats.includes(look.hat)){
    const felt=look.hat==='bearskin'?rgb('#171624'):cloth;
    headwear(look.hat,low,(g,band)=>put(g,band?gold:felt,5,0,1.699,-.023));
  }
  if(['lampcap','beret'].includes(look.hat)){
    // Spend the sphere's triangle budget around the silhouette and rolled hem.
    const profile=lucas ? [
      [0,.061],[.041,.059],[.078,.052],[.106,.042],[.126,.029],
      [.137,.016],[.141,.005],[.14,-.006],[.135,-.015],[.124,-.024],
      [.112,-.032],[0,-.036]
    ] : low?[[0,.061],[.132,.017],[.117,-.033],[0,-.036]]:
      [[0,.061],[.088,.045],[.138,.009],[.14,-.013],[.111,-.033],[0,-.036]];
    const sides=lucas?(low?16:32):(low?9:12);
    const cap=new T.SphereGeometry(1,sides,profile.length-1);
    const pos=cap.attributes.position;
    for(let i=0;i<pos.count;i++){
      const [radius,y]=profile[Math.floor(i/(sides+1))];
      const phi=2*Math.PI*(i%(sides+1))/sides;
      pos.setXYZ(i,-radius*Math.cos(phi),y,radius*Math.sin(phi));
    }
    cap.computeVertexNormals();
    cap.rotateZ(lucas ? -.22 : -.13);
    const seat=['ivy','spikes','curls','bramble','sweep'].includes(look.cut) ? 1.748 : 1.765;
    if(lucas){
      const felt=rgb('#376bcc'),band=rgb('#203e81');
      put(cap.scale(1.09,1.02,1.07),felt,5,-.009,seat,-.023);
      put(new T.TorusGeometry(.119,.007,6,sides).rotateX(Math.PI/2).rotateZ(-.22),band,5,-.016,seat-.032,-.023);
      jewel(.005,seat+.066,-.023,.006,.014,.006,band,5,-.22);
    }else{
      put(cap,cloth,5,-.01,seat,-.023);
      pin(-.036,seat+.058,-.025,gold);
    }
    if(look.hat==='lampcap')jewel(0,seat-.022,.091,.086,.009,.051,cloth);
  }
  if(['leaves','stars'].includes(look.hat))for(let i=-4;i<=4;i++)
    jewel(Math.sin(i*.35)*.119,1.718+.004*Math.cos(i*4),Math.cos(i*.35)*.124-.034,.017,.008,.008,look.hat==='stars'?gold:cloth,5,i*.7);
  if(look.collar||look.cape==='hood')put(new T.TorusGeometry(.077,look.collar==='fur'?.038:.023,7,24).rotateX(Math.PI/2),look.collar==='fur'?rgb('#fff1da'):cloth,4,0,1.48,-.022);
  if(look.hip==='bell'){
    put(new T.TorusGeometry(.015,.0035,5,12),ink,0,.172,1.023,.085);
    jewel(.172,.985,.088,.031,.035,.031,gold,0);
    put(new T.TorusGeometry(.03,.004,5,16).rotateX(Math.PI/2),gold,0,.172,.969,.088);
    jewel(.172,.961,.089,.009,.009,.009,ink,0);
  }
  if(look.hip==='book'||look.hip==='pouch'){
    const book=look.hip==='book',angle=-.15;
    const panel=(w,h,d,y,z,c)=>put(new T.BoxGeometry(w,h,d).rotateY(.29).rotateZ(angle),c,0,.165,y,z);
    panel(.024,.074,.023,1.042,.073,ink);
    panel(.088,book?.118:.094,.047,.977,.083,cloth);
    if(book){
      panel(.079,.109,.028,.977,.089,rgb('#fff2d2'));
      panel(.091,.118,.009,.977,.108,cloth);
      panel(.094,.012,.012,.97,.113,gold);
    }else{
      panel(.09,.041,.016,1.002,.111,ink);
      jewel(.17,.989,.125,.009,.009,.006,gold,0);
    }
  }
  const ivory=rgb('#fff0d4'),rose=rgb('#ff95aa');
  function star(x,y,z,size,c,angle=0,bone=5){
    for(let j=0;j<2;j++)
      jewel(x,y,z,.28*size,size,.23*size,c,bone,angle+j*Math.PI/2);
  }
  if(look.hat==='halo')
    put(new T.TorusGeometry(.122,.006,6,32).rotateX(1.41).rotateZ(-.15),gold,5,0,1.871,-.018);
  if(look.hat==='starclip'){
    // Tilt the enamel clip along the temple. Keep the rim visible on pale hair
    // and the gold independent of the outfit's trim.
    const sun=rgb('#ffcb34');
    function clip(points,depth,offset,colour){
      const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x,y)));
      const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
      put(g.translate(0,0,offset).rotateY(.52),colour,5,.091,1.713,.091);
    }
    const points=Array.from({length:10},(_,i)=>{
      const a=Math.PI/2+.19+i*Math.PI/5,r=i%2?.47:1;
      return [Math.cos(a)*r,Math.sin(a)*r];
    });
    clip([[0,0],[.024,.006],[.061,-.062],[.024,-.031],[.033,-.061]],.005,-.009,sun);
    clip([[.004,-.006],[.021,-.008],[.052,-.052]],.003,-.004,ivory);
    clip(points.map(([x,y])=>[x*.053,y*.053]),.011,-.005,ink);
    clip(points.map(([x,y])=>[x*.042,y*.042]),.004,.006,sun);
    jewel(.094,1.718,.101,.009,.009,.005,ivory);
  }
  if(look.hat==='blossom'){
    for(let j=0;j<5;j++){
      const a=j*2*Math.PI/5;
      jewel(-.094-.019*Math.sin(a),1.692+.019*Math.cos(a),.082,.012,.019,.009,rose,5,a);
    }
    jewel(-.094,1.692,.093,.009,.009,.009,ivory);
  }
  if(['ears','phones'].includes(look.hat)){
    put(new T.TorusGeometry(.126,.009,6,28,Math.PI).scale(1,1.21,1),cloth,5,0,1.646,.005);
    for(const s of [-1,1]){
      if(look.hat==='ears'){
        put(new T.ConeGeometry(.055,.124,4).rotateY(.78).rotateZ(-s*.29),cloth,5,.084*s,1.787,0);
        put(new T.ConeGeometry(.033,.079,4).rotateY(.78).rotateZ(-s*.29),rose,5,.086*s,1.788,.021);
      }else{
        jewel(s*.122,1.617,0,.035,.057,.054,ink);
        jewel(s*.138,1.617,0,.027,.048,.045,cloth);
        jewel(s*.157,1.617,0,.012,.029,.029,gold);
      }
    }
  }
  if(look.hat==='crown'){
    put(new T.CylinderGeometry(.074,.069,.03,12),gold,5,0,1.791,-.009);
    for(let j=0;j<6;j++){
      const a=Math.PI*j/3;
      put(new T.ConeGeometry(.035,.065,5),gold,5,.064*Math.sin(a),1.82,.064*Math.cos(a)-.009);
      pin(.064*Math.sin(a),1.853,.064*Math.cos(a)-.009,ivory);
    }
  }
  if(look.hat==='kippah'){
    // Shallow crown and two embroidered rings, tilted back on the hair.
    // Use the same head joint for both the crowd and conversation models.
    const rings=low?20:36;
    const dome=new T.SphereGeometry(1,rings,8,0,2*Math.PI,0,Math.PI/2);
    put(dome.scale(.098,.061,.103).rotateX(-.18),rgb('#315ea7'),5,0,1.756,-.038);
    for(const [y,r,c] of [[0,.098,'#182f59'],[.009,.097,'#ffebba'],[.018,.094,'#aacffa']]){
      const rim=new T.TorusGeometry(r,.003,5,rings).rotateX(Math.PI/2).scale(1,1,1.05);
      put(rim.translate(0,y,0).rotateX(-.18),rgb(c),5,0,1.756,-.038);
    }
  }
  if(look.hat==='beanie'){
    jewel(0,1.737,-.029,.14,.108,.143,cloth);
    put(new T.TorusGeometry(.129,.017,6,32).rotateX(1.54),cloth,5,0,1.737,-.022);
    jewel(0,1.854,-.026,.037,.035,.036,ivory);
  }
  for(const s of [-1,1]){
    if(look.face==='hoops')put(new T.TorusGeometry(.019,.0035,5,14),gold,5,.106*s,1.548,0);
    if(look.face==='pearls')jewel(.105*s,1.56,.001,.009,.011,.009,ivory);
    if(look.face==='spark')star(.111*s,1.538,.017,.021,gold,.28*s);
  }
  if(look.back==='pack'){
    put(new T.BoxGeometry(.236,.277,.092),cloth,3,0,1.252,-.156);
    put(new T.BoxGeometry(.19,.096,.036),ink,3,0,1.2,-.214);
    for(const s of [-1,1])jewel(.098*s,1.304,-.021,.015,.159,.143,cloth,3);
  }
  if(look.hip==='charm'){
    put(new T.TorusGeometry(.021,.003,5,12),gold,0,.161,1.012,.066);
    star(.161,.969,.067,.027,gold,0,0);
  }
  if(look.aura){
    const hue={petals:rose,embers:rgb('#ff9847'),stars:rgb('#ffe687'),frost:rgb('#99e9ff'),fireflies:rgb('#d6fe82'),lilac:rgb('#ddadff')}[look.aura]||ivory;
    for(let j=0;j<(low?5:9);j++){
      const x=(j%2?1:-1)*(.294+.128*Math.sin(1.75*j+.6)**2);
      const y=.61+((j*7)%11)*.108,z=.12*Math.cos(j*1.09);
      const k=sections.length,size=.009+.008*Math.sin(.9*j)**2;
      if(look.aura==='stars'||look.aura==='frost')star(x,y,z,size*1.38,j%3?hue:ivory,j*.63,0);
      else jewel(x,y,z,size*(look.aura==='petals'?.71:.49),size,.005,hue,0,j*1.73);
      // Reserve -16 and below for animated effects, separate from garments -3..-12.
      for(let i=k;i<sections.length;i++)sections[i].effect=-16-j;
    }
  }

  return sections;
}
