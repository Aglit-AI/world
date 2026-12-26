// Aglit humans. Rest-space measurements in metres, facing +Z. The same
// cross sections describe a player, their network copy and a campus walker.
// Only the visible garment is cut. Nothing clothed is hidden inside it.
import * as T from 'three';
import { FACES, SKIN, coloursOf } from '../wardrobe/look.js';

const pi=Math.PI, tau=pi*2, mix=(a,b,t)=>a+(b-a)*t;
const C=c=>c?.isColor?c:new T.Color(c);
const tint=(c,b,t)=>C(c).clone().lerp(C(b),t);
const ink='#21192e', ivory='#fff5dc';
const pref='aglit.world.characterDetail';
let detail='auto';
try {
  const saved=localStorage.getItem(pref);
  if(['high','mobile'].includes(saved))detail=saved;
} catch {}
export function humanDetail(){return detail;}
export function setHumanDetail(value){
  if(!['high','auto','mobile'].includes(value))return;
  detail=value;
  try{localStorage.setItem(pref,value);}catch{}
}
const compact=globalThis.matchMedia?.('(pointer:coarse)')?.matches;
// One rest-space remap for the body, tailoring and skeleton. Landmarks
// are measured from the sole. Crown, hem and shoulder stay in proportion
// for every height, including during two-joint foot and hand placement.
// The knee, hip, hem and boot move as a set on both crowd and hero
// meshes. Keep the ankle and the entire shoulder-to-head span fixed.
const levels=[[0,0],[.125,.109],[.371,.398],[.492,.506],[.641,.79],
  [.808,.884],[.91,.939],[1.025,1.088],[1.104,1.134],
  [1.242,1.268],[1.35,1.391],[1.41,1.442],[1.485,1.485]];
function elevation(y){
  if(y>=1.485)return y;
  for(let i=1;i<levels.length;i++){
    const [p,q]=levels[i-1],[a,b]=levels[i];
    if(y<=a)return mix(q,b,(y-p)/(a-p));
  }
  return y;
}
// Pull the shoulder pivots in together. Redistribute the length down
// the arm to keep the wrists, finger skeleton and cuff aligned.
const shoulderPivot=.14;
const reach=x=>Math.sign(x)*(shoulderPivot+(Math.abs(x)-.188)*.92);
const joints=[
  [0,.91,0],[0,1.025,0],[0,1.16,0],[0,1.29,0],[0,1.415,0],[0,1.485,0],
  ...[1,-1].flatMap(s=>[[s*.072,1.362,0],[s*shoulderPivot,1.35,0],[s*reach(.451),1.35,-.012],[s*reach(.694),1.35,0]]),
  ...[1,-1].flatMap(s=>[[s*.078,.89,0],[s*.078,.492,.018],[s*.078,.084,-.016],[s*.078,.032,.13]]),
  [.051,1.574,.09],[-.051,1.574,.09],[0,1.504,.127]
];

export const BONES = ['hips', 'spine', 'chest', 'upperChest', 'neck', 'head', 'leftShoulder', 'leftUpperArm', 'leftLowerArm', 'leftHand',
  'rightShoulder', 'rightUpperArm', 'rightLowerArm', 'rightHand', 'leftUpperLeg', 'leftLowerLeg', 'leftFoot', 'leftToes',
  'rightUpperLeg', 'rightLowerLeg', 'rightFoot', 'rightToes'];
export const PARENT = [-1, 0, 1, 2, 3, 4, 3, 6, 7, 8, 3, 10, 11, 12, 0, 14, 15, 16, 0, 18, 19, 20];
const garmentY=joints.map(r=>r[1]);
for(let j=0;j<22;j++)joints[j][1]=elevation(joints[j][1]);

// T-pose fingers point along X with the thumb towards +Z. Use the same
// centres for the knuckle mesh and the grasp solver in hold/fit.js.
const fingers=[
  ['Index', .064, .025,.067,.003],
  ['Middle',.067, .008,.072,.001],
  ['Ring',  .063,-.009,.065,-.002],
  ['Little',.056,-.024,.053,-.006],
  ['Thumb', .018, .02,.059,.035],
];
const fingerNames=[],fingerParents=[],digits=[];
for(const s of [1,-1]){
  const wrist=s===1?9:13,hand=joints[wrist];
  for(const [label,start,z,len,out] of fingers){
    const thumb=label==='Thumb', first=joints.length;
    const at=t=>[hand[0]+s*(start+len*t),hand[1]-(thumb?.004+.017*t:.001+.004*t),hand[2]+z+out*t];
    const parts=thumb?['Metacarpal','Proximal','Distal']:['Proximal','Intermediate','Distal'];
    for(let i=0;i<3;i++){
      fingerNames.push((s===1?'left':'right')+label+parts[i]);
      fingerParents.push(i===0?wrist:joints.length-1);
      joints.push(at([0,.445,.735][i]));
    }
    digits.push({s,first,at,thumb,wrist,label});
  }
}
export function expressions(bones) {
  return {setValue(name,v) {
    if (name==='blink') for(const eye of [bones.leftEye,bones.rightEye]) eye.scale.y=Math.max(.065,1-v);
    if (name==='aa') bones.lips.scale.y=1+3*v;
    if (name==='happy') bones.lips.scale.x=1+.26*v;
  }};
}

// A single shared ink sheet for irises and lashes. The lash silhouette is
// sampled on a conforming eyelid mesh, never on a billboard facing the camera.
let inkSheet;
function eyeArt(){
  if(inkSheet)return inkSheet;
  const cv=document.createElement('canvas'); cv.width=512;cv.height=384;
  const p=cv.getContext('2d');
  function fill(path,c){p.fillStyle=c;p.fill(new Path2D(path));}
  // Only the whites and eyelids are inked here. The iris, pupil and
  // reflections are drawn inside this opening in the local eye coordinates.
  const whites=p.createLinearGradient(0,69,0,304);
  whites.addColorStop(0,'#bfadbd');whites.addColorStop(.38,'#fff3ef');whites.addColorStop(1,'#fffcf4');
  fill('M29 215 C67 82 202 56 320 75 Q404 83 455 136 Q430 289 279 321 Q96 342 29 215',whites);


  const ink=p.createLinearGradient(0,60,0,211);
  ink.addColorStop(0,'#2c1727');ink.addColorStop(.58,'#422133');ink.addColorStop(1,'#99574c');
  fill('M22 238 C38 106 141 30 289 44 C370 48 417 100 493 54 Q482 83 452 98 L497 90 Q482 118 455 128 Q467 144 469 174 L447 160 L430 202 Q437 157 405 125 C319 48 71 64 22 238',ink);
  fill('M388 83 Q414 56 421 34 Q425 65 415 89Z',ink);

  p.fillStyle='white';p.fillRect(0,0,16,16);
  inkSheet=new T.CanvasTexture(cv);inkSheet.colorSpace=T.SRGBColorSpace;
  return inkSheet;
}

// Camera-relative key and rim keep the face readable under campus night
// lighting. Use the existing skin transforms and fog, no extra outline pass.
function celMaterial(){
  const m=new T.MeshLambertMaterial({name:'Aglit cloth',vertexColors:true,side:T.DoubleSide,map:eyeArt(),alphaTest:.34});
  // Carry the same sky colour through players and townspeople. A fitting
  // view uses a neutral key so dyed fabrics can be compared at night.
  m.skyNight={value:0};
  m.onBeforeCompile=shader=>{
    shader.uniforms.skyNight=m.skyNight;
    shader.vertexShader='attribute float finish; attribute vec2 brush; varying float vFinish; varying vec3 inkNormal; varying vec3 bindPoint; varying vec2 strokeUV;\n'+shader.vertexShader
      .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n inkNormal=transformedNormal;vFinish=finish;bindPoint=position;strokeUV=brush;\n#ifdef USE_SKINNING\n if(finish>1.5&&finish<2.5){\n  strokeUV.x=clamp(1.-length(boneMatY[1].xyz)/max(.001,length(boneMatX[1].xyz)),0.,1.);\n  strokeUV.y=dot(normalize(boneMatX[0].xyz),normalize(boneMatY[2].xyz));\n }\n#endif\n');
    shader.fragmentShader='uniform float skyNight; varying float vFinish; varying vec3 inkNormal; varying vec3 bindPoint; varying vec2 strokeUV;\n'+shader.fragmentShader
      .replace('#include <map_fragment>',`
        #include <map_fragment>
        float eyelid=0.;
        if(vFinish>1.5&&vFinish<2.5){
          // Reserve the texture's upper-left white swatch for solid fabric.
          if(vMapUv.x<.043 && vMapUv.y>.93)discard;
          float closure=smoothstep(.11,.9,strokeUV.x);
          float x=(vMapUv.x-.47)/.427;
          float arc=mix(.848-.291*x*x,.247+.144*x*x,closure);
          float lash=abs(vMapUv.y-arc);
          if(closure>0.){
            if(vMapUv.y>arc+.045)discard;
            eyelid=(1.-smoothstep(.029,.043,lash))*(1.-smoothstep(.83,1.,abs(x)));
            if(closure>.986&&eyelid<.35)discard;
            diffuseColor.a=max(diffuseColor.a,eyelid);
          }
        }
      `)
      .replace('#include <opaque_fragment>',`
        vec3 n=normalize(inkNormal);
        if(!gl_FrontFacing)n=-n;
        float facing=max(n.z,0.);
        float key=dot(n,normalize(vec3(-.44,.63,.77)));
        float band=smoothstep(.34,.375,key);
        float silk=smoothstep(.55,.63,key);
        vec3 base=diffuseColor.rgb;
        vec3 lit=base*mix(vec3(.59,.51,.54),vec3(1.03,1.,1.),band);
        lit+=base*.095*silk;
        // The sleeve pattern uses unposed coordinates so it stays on the cuff.
        if(vFinish<.5 && abs(bindPoint.x)>.201 && abs(bindPoint.y-1.391)<.09){
          float axial=abs(bindPoint.x), across=bindPoint.y-1.391;
          float gather=sin(axial*58.+sin(across*26.));
          float line=abs(sin(axial*53.+across*47.+gather*1.15));
          float pleat=(1.-smoothstep(.08,.15,line))*smoothstep(.48,.95,abs(gather));
          lit*=mix(vec3(1.),vec3(.89,.81,.79),pleat*step(axial,.526));
        }
        float edge=1.-smoothstep(.05,.36,facing);
        lit+=vec3(.17,.15,.26)*edge*max(n.y*.72-n.x*.38,0.);
        lit*=mix(.46,1.,smoothstep(.045,.16,facing));
        if(vFinish>.5 && vFinish<1.5){
          lit=base*mix(vec3(.87,.63,.65),vec3(1.17,1.07,1.03),smoothstep(-.19,-.12,key));
          float underSkirt=smoothstep(.693,.795,bindPoint.y)*(1.-step(.951,bindPoint.y));
          lit*=mix(vec3(1.),vec3(.93,.67,.67),underSkirt);
          vec2 knee=vec2((abs(bindPoint.x)-.078)/.029,(bindPoint.y-.497)/.034);
          float warm=(1.-smoothstep(.38,1.05,length(knee)))*smoothstep(.05,.066,bindPoint.z);
          lit*=mix(vec3(1.),vec3(1.,.74,.7),warm);
          float lidShadow=smoothstep(1.57,1.65,bindPoint.y);
          lit*=mix(vec3(1.),vec3(.88,.72,.74),lidShadow);
          lit*=mix(.72,1.,smoothstep(.015,.15,facing));
          // The cheek planes share a broad fill. Keep cast shadow under
          // the fringe and chin instead of drawing a wedge down the jaw.
          if(bindPoint.y>1.44 && abs(bindPoint.x)<.14){
            float front=smoothstep(.018,.09,bindPoint.z);
            float cheek=length(vec2((abs(bindPoint.x)-.058)/.035,(bindPoint.y-1.545)/.02));
            float jawShade=smoothstep(-.52,-.26,key);
            vec3 portrait=base*mix(vec3(.96,.74,.75),vec3(1.1,1.065,1.055),jawShade);
            portrait*=mix(vec3(1.),vec3(1.05,.77,.78),1.-smoothstep(.2,1.1,cheek));
            portrait*=mix(vec3(1.),vec3(.92,.68,.66),smoothstep(1.579,1.632,bindPoint.y));
            lit=mix(lit,portrait,front);
          }
          if(abs(bindPoint.x)>.565) {
            float plane=smoothstep(-.45,-.32,key);
            lit=base*mix(vec3(.86,.62,.61),vec3(1.055,1.,.98),plane);
          }
        }else if(vFinish>1.5 && vFinish<2.5){
          vec3 lid=texture2D(map,vMapUv).rgb;
          // Two painted values and a single reflected dot remain legible
          // at walking distance. Use the same light direction for both eyes.
          vec2 pos=(vMapUv-vec2(.452,.561))/vec2(.293,.406);
          pos.x=pos.x*sign(bindPoint.x)-clamp(strokeUV.y*.78,-.115,.115);
          float r=length(pos), aa=clamp(fwidth(r)*.64,.012,.13);
          vec3 pigment=vColor.rgb;
          vec3 hue=pigment/max(.21,max(pigment.r,max(pigment.g,pigment.b)));
          vec3 dark=vec3(.036,.023,.031)+pigment*.22;
          vec3 iris=mix(dark,.42*hue+vec3(.37,.328,.298),1.-smoothstep(-.81,.28,pos.y));

          float pupil=length(pos*vec2(1.65,1.34));
          iris=mix(dark*.96,iris,smoothstep(.32-aa,.54+aa,pupil));
          float glint=length(pos-vec2(-.43,.17));
          iris=mix(iris,vec3(1.1,1.04,.97),1.-smoothstep(.105-aa,.138+aa,glint));
          lit=mix(lid*.92,iris,(1.-smoothstep(1.-aa,1.+aa,r))*smoothstep(.2,.39,lid.g));
          lit=mix(lit,vec3(.038,.015,.026),eyelid);
        }else if(vFinish>2.5){
          float az=atan(bindPoint.x,bindPoint.z+.00001);
          float h=bindPoint.y;
          float strand=strokeUV.x, t=strokeUV.y;
          float curl=sin(az*14.+h*6.);
          float glint=0.;
          if(t>=0.){
            // Paint the highlight across each lock, broken by finer streaks.
            float x=strand+.13*sin(t*6.+az*2.);
            float cusp=abs(fract(x*1.45+az*.83)-.5);
            float row=mix(1.669,1.548,smoothstep(.142,.17,abs(bindPoint.x)));
            float gap=h-row-.008*curl-.005*x;
            float taper=.0015+.005*max(0.,1.-abs(strand*1.35));
            glint=(1.-smoothstep(taper-.002,taper,abs(gap)-.006*cusp))*
              smoothstep(.08,.26,t)*(1.-smoothstep(.69,.91,t))*(1.-smoothstep(.47,.77,abs(x)));
            glint*=.13+.5*smoothstep(.095,.26,cusp);
          }
          float ridge=smoothstep(.22,.28,key+.085*curl+.05*strand);
          lit=base*mix(vec3(.42,.31,.49),vec3(1.24,1.12,1.03),ridge);
          lit*=.81+.19*smoothstep(1.48,1.71,h);
          lit*=mix(.34,1.,smoothstep(.035,.22,facing));
          if(t>=0.){
            lit*=mix(1.,.44,smoothstep(.91,.985,abs(strand)));
            lit*=1.-.25*smoothstep(.71,.96,t);
          }
          lit+=glint*(base*1.02+vec3(.31,.125,.105))*smoothstep(.1,.6,facing);
          float rim=pow(1.-clamp(facing,0.,1.),3.)*max(0.,n.y-n.x*.64);
          lit+=vec3(.74,.32,.17)*rim*smoothstep(1.545,1.72,h);
        }
        vec3 sky=mix(vec3(1.,.994,.994),vec3(.61,.69,.93),skyNight);
        float bounce=clamp(.44-.56*n.y+.22*n.x,0.,1.);
        vec3 moon=vec3(.028,.043,.109)*skyNight*(.38+.62*edge);
        vec3 painted=lit*sky+moon*(.29+.71*bounce);
        // A small soft, cool fill on surfaces facing away from the sun.
        float shade=(1.-smoothstep(.09,.58,key))*(1.-skyNight);
        painted+=shade*vec3(.009,.012,.021);
        outgoingLight=mix(painted,lit,(vFinish>1.5&&vFinish<2.5)?.42:0.);
        #include <opaque_fragment>
      `);
  };
  m.customProgramCacheKey=()=>'aglit-ink-15';
  return m;
}

export function humanRig(names,parents,model,small) {
  const scene=new T.Group(), bones={}, list=[];
  const skeletonNames=[...names,'leftEye','rightEye','lips'];
  if(!small)skeletonNames.push(...fingerNames);
  skeletonNames.forEach((name,i)=>{
    const bone=new T.Bone(), parent=i>=25?fingerParents[i-25]:parents[i]??5;
    bone.name=name; bones[name]=bone; list.push(bone);
    bone.position.fromArray(joints[i]);
    if (parent>=0) bone.position.sub(new T.Vector3(...joints[parent]));
    (list[parent]||scene).add(bone);
  });
  const material=celMaterial();
  const mesh=new T.SkinnedMesh(cutHuman(model,{},small),material);
  mesh.name='Aglit human'; mesh.frustumCulled=false;
  scene.add(mesh); scene.updateMatrixWorld(true); mesh.bind(new T.Skeleton(list));
  const get=name=>bones[name]||null;
  return {scene,humanoid:{humanBones:bones,getNormalizedBoneNode:get,getRawBoneNode:get},
    expressionManager:expressions(bones),update(){}};
}

// One indexed mesh, including eyes, trim and fastenings. Smoothly interpolate
// weights along the limb so a sleeve bends with its elbow and a boot with its knee.
export function cutHuman(model={},look={},small=false) {
  look={...model.pattern,...look};
  const P=[],I=[],W=[],B=[],D=[], colors=new Map(), outfit=model.outfit||{}, dye=coloursOf(look);
  const skin=look.skin==='peach'?'#ffdac0':SKIN[look.skin]||model.skin||'#edb88e', hair=look.hair==='maroon'?'#a43b32':dye.hair||model.hair?.color||'#392849';
  const main=dye.main||outfit.top||'#395185', trim=dye.trim||outfit.trim||'#efbf67';
  const legs=dye.legs||outfit.bottom||'#283653', shoes=dye.shoes||outfit.boots||'#3e3038';
  const eye=dye.eyes||model.eyes?.color||'#6b4535', accent=dye.accent||outfit.accent||ivory;
  const coat=look.coat||outfit.style, varsity=coat==='varsity', sailor=coat==='sailor', field=coat==='field';
  const crowd=small;
  const high=!small&&(detail==='high'||(detail==='auto'&&!compact));
  small=small||(!high&&detail==='mobile');
  const size=high?32:small?12:20;
  const ratio=key=>(look[key]||100)/100;
  const hip=1+(ratio('hips')-1)*.75, volume=1+(ratio('volume')-1)*.36;
  const lengthScale=1+(ratio('hairLength')-1)*1.65;
  const UV=[], finish=[], brush=[];
  let cross=0, along=-1;
  let layer=0, handSpace=false;
  function point(x,y,z,c,b,light=1,u=.011,v=.978) {
    const joint=Array.isArray(b)?b[0]:b;
    const arm=joint>=6&&joint<=13;
    if(arm&&!handSpace)x=reach(x);
    if(layer===3){
      const w=Math.abs(x), tail=Math.max(0,Math.min(1,(w-.112)/.043));
      x*=volume*.953; z*=volume;
      if(y<1.6)y+=tail*(1.6-y)*.235;
      if(y<1.565)y=1.565-(1.565-y)*lengthScale;
      else y=1.565+(y-1.565)*volume;
    }
    if(y<1.065&&joint<=3&&layer===0){
      const fit=1+(hip-1)*Math.max(0,1-Math.abs(y-.879)/.19);
      x*=fit; z*=fit;
    }
    if(arm&&!handSpace)y+=.041;
    else if(handSpace){ /* already in rest coordinates */ }
    else if(joint!==5&&joint<22){
      if(joint<=3&&y>1.04&&y<1.42){
        const fit=1-(feminine?.19:.088)*Math.sin(pi*(y-1.04)/.38);
        x*=fit;
        z*=feminine?.803:.896;
      }
      y=elevation(y);
    }
    UV.push(u,v); finish.push(layer); brush.push(cross,along);
    let color=colors.get(c); if(!color){color=C(c);colors.set(c,color);}
    P.push(x,y,z); D.push(color.r*light,color.g*light,color.b*light);
    if(Array.isArray(b)){B.push(b[0],b[1],0,0);W.push(1-b[2],b[2],0,0);}
    else {B.push(b,0,0,0);W.push(1,0,0,0);}
  }
  function surface(rows,n,emit,flip=false) {
    const base=P.length/3;
    for(let j=0;j<rows;j++)for(let i=0;i<n;i++){
      emit(j,tau*i/n);
      if(!j)continue;
      const a=base+(j-1)*n+i,b=base+(j-1)*n+(i+1)%n;
      if(flip)I.push(a,a+n,b,b,a+n,b+n);else I.push(a,b,a+n,b,b+n,a+n);
    }
  }
  // Sections ascend from hem to collar. Each can set its own dye and centre.
  function rings(rows,c,b,n=size,folds=0) {
    surface(rows.length,n,(j,a)=>{
      const [y,w,d,col=c,z=0,x=0]=rows[j],f=1+folds*Math.cos(a*12)*(1-j/(rows.length-1));
      point(x+w*Math.sin(a)*f,y,z+d*Math.cos(a)*f,col,typeof b==='function'?b(y,a):b,.91+.09*Math.cos(a));
    });
  }
  function oval(x,y,z,w,h,d,c,b,n=small?6:10) {
    const rows=Math.ceil(n*.6);
    surface(rows+1,n,(j,a)=>{
      const v=pi*(j/rows-.5),r=Math.cos(v);
      point(x+w*r*Math.sin(a),y+h*Math.sin(v),z+d*r*Math.cos(a),c,b,.9+.1*Math.sin(v));
    });
  }
  function strand(path,radii,c,b,n=small?5:8,flat=1) {
    let pts=path.map(p=>new T.Vector3(...p)),up=new T.Vector3(0,0,1);
    if(layer===3&&!small&&pts.length>2){
      const curve=new T.CatmullRomCurve3(pts), steps=high?4:2, count=(pts.length-1)*steps;
      pts=curve.getPoints(count);
      const sizes=radii;
      radii=pts.map((p,i)=>mix(sizes[Math.floor(i/steps)],sizes[Math.ceil(i/steps)],(i%steps)/steps));
    }
    // Parallel transport avoids a sudden twist at the bend in a curl.
    const axes=pts.map((p,j)=>{
      const dir=pts[Math.min(j+1,pts.length-1)].clone().sub(pts[Math.max(0,j-1)]).normalize();
      const u=new T.Vector3().crossVectors(up,dir);
      if(u.lengthSq()<1e-6)u.crossVectors(new T.Vector3(0,1,0),dir);
      u.normalize();up.crossVectors(dir,u);
      return [u,up.clone()];
    });
    surface(pts.length,n,(j,a)=>{
      const [u,v]=axes[j],p=pts[j].clone().addScaledVector(u,radii[j]*Math.cos(a)).addScaledVector(v,flat*radii[j]*Math.sin(a));
      if(layer===3){
        cross=Math.cos(a);along=j/(pts.length-1);
      }
      point(p.x,p.y,p.z,c,b,.88+.12*Math.sin(a));
      cross=0;along=-1;
    });
  }
  const torso=y=>{
    for(let i=1;i<=4;i++)if(y<garmentY[i])return [i-1,i,Math.max(0,(y-garmentY[i-1])/(garmentY[i]-garmentY[i-1]))];
    return 4;
  };
  const feminine=(look.frame||(look.gender!=='any'&&look.gender)||model.frame)==='female';
  const waist=((feminine? .109:.13)+((look.build||100)-100)*.00046)*ratio('waist');
  const chest=feminine? .142:.163, depth=(feminine? .121:.108)+((look.chest||100)-100)*.00075;
  const club=coat==='club';
  const jacket=coat==='puffer', hem=field? .87:varsity? .904:club?1.11:.943;
  const edge=tint(main,ink,.42), rib=varsity||club?trim:edge;
  const skirt=look.lower==='pleats'||look.lower==='tiers'||coat==='robe'||(coat==='long'&&look.lower!=='wide');
  const hipRoom=field?.159:club?waist+.008:varsity?.151:.149;
  const shirt=[[hem,hipRoom,club?.112:.139,edge],[hem+.007,hipRoom+.001,club?.113:.14,rib],[hem+.013,hipRoom,club?.112:.139,edge],[hem+.03,hipRoom-.002,club?.108:.135]];
  if(jacket)for(let i=0;i<4;i++){
    const y=1.03+i*.08; shirt.push([y,.173,.122,edge],[y+.014,.192,.142],[y+.06,.194,.144],[y+.078,.176,.127]);
  } else {
    if(field)shirt.push([.956,.164,.135],[1.014,.154,.122]);
    if(!club)shirt.push([1.025,waist+.018,.118],[1.076,waist+.005,.102],[1.104,waist,.099]);
    shirt.push([1.155,waist+.006,.103],[1.202,chest-.006,depth-.005],[1.242,chest,depth],[1.269,chest+.003,depth-.002],[1.314,chest+.006,.104]);
  }
  shirt.push([1.351,feminine?.145:.161,.089],[1.38,feminine?.131:.141,.079],[1.392,.104,.072],[1.406,.083,.066,club?ivory:rib],
    [1.41,.061,.056,club?ivory:rib],[1.418,.051,.05,club?ivory:rib]);
  // Cut the lining, placket and side seams into the torso itself. Piece
  // boundaries are duplicated so the colours meet sharply after skinning.
  const open=varsity||field||coat==='blazer'||coat==='long';
  const lined=open||sailor||club||coat==='robe';
  const lapel=coat==='blazer'||coat==='long', facing=club?ivory:sailor?main:dye.accent||ivory;
  function inset(y){
    if(!lined)return .014;
    if(!open)return Math.max(0,Math.min(.65,(y-1.262)*4.39));
    return .103+.49*Math.max(0,(y-1.22)/.19);
  }
  const pieces=[[0,1,facing,4],[1,2,club?edge:trim,1],[2,3,lapel?edge:main,3],[3,4,main,size/2]];
  for(const sign of [-1,1])for(const [from,to,dyePiece,n] of pieces){
    const base=P.length/3;
    for(let r=0;r<shirt.length;r++){
      const [y,w,d,band]=shirt[r], v=inset(y), borders=[0,v,v+.033,v+(lapel? .335:.102),pi];
      for(let i=0;i<=n;i++){
        const a=mix(borders[from],borders[to],i/n);
        const col=lined&&v===0?(band||main):from===0?(lined&&v>.001?dyePiece:edge):from===1?dyePiece:band||dyePiece;
        const seam=from===0?(open?.968:1):from===1&&open?mix(.968,1,i/n):1;
        point(sign*w*Math.sin(a),y,d*Math.cos(a)*seam,col,torso(y),.94+.06*Math.cos(a));
        if(!i||!r)continue;
        const k=base+r*(n+1)+i,l=k-n-1;
        if(sign>0)I.push(l-1,l,k,l-1,k,k-1);
        else I.push(l-1,k,l,l-1,k-1,k);
      }
    }
  }
  layer=1;
  rings([[1.39,.047,.049],[1.434,.036,.045,tint(skin,'#b85241',.27)],[1.46,.034,.042,tint(skin,'#943e35',.61)],[1.499,.037,.046,tint(skin,'#943e35',.56)],[1.525,.054,.056]],skin,4);
  layer=0;
  if(look.collar||look.cape==='hood'){
    const fur=look.collar==='fur', w=fur? .122:.088;
    rings([[1.388,.14,.097],[1.418,w,.081],[1.455,w,.078],[1.458,.053,.05]],trim,4,size,look.collar==='ruffle'? .12:0);
  }
  function atSeam(y,angle,offset=.003){
    const i=shirt.findIndex(r=>r[0]>y),a=shirt[i-1],b=shirt[i],t=(y-a[0])/(b[0]-a[0]);
    return [mix(a[1],b[1],t)*Math.sin(angle),y,mix(a[2],b[2],t)*Math.cos(angle)+offset];
  }
  if(!small){
    if(sailor||club){
      const ribbon=club&&look.scarf==='maroon'?'#ac2435':dye.scarf||trim;
      for(const s of [-1,1]){
        // Folded pointed collar sewn to the neckline.
        const a=atSeam(1.402,s*.71,.012), b=atSeam(1.386,s*.02,.012),
          c=atSeam(1.338,s*.532,.019), d=atSeam(1.375,s*.87,.015);
        const v=P.length/3;
        for(const p of [a,b,c,d])point(...p,club?ivory:trim,torso(p[1]));
        if(s===1)I.push(v,v+1,v+2,v,v+2,v+3);
        else I.push(v,v+2,v+1,v,v+3,v+2);
        strand([b,c,d],[.001,.0024,.0005],tint(ivory,main,.32),3,6);
        strand([atSeam(1.345,0,.022),atSeam(1.365,s*.235,.035),atSeam(1.367,s*.465,.033),atSeam(1.35,s*.531,.027)],
          [.007,.021,.026,.001],ribbon,3,10,.57);
        strand([atSeam(1.345,0,.014),atSeam(1.307,s*.163,.013),atSeam(1.269,s*.33,.012)],
          [.012,.019,.013],ribbon,3,8,.39);
        if(club){
          strand([atSeam(1.352,s*.09,.041),atSeam(1.365,s*.253,.051),atSeam(1.365,s*.464,.049)],
            [.0004,.003,.001],trim,3,6);
          strand([atSeam(1.333,s*.047,.024),atSeam(1.307,s*.161,.022),atSeam(1.27,s*.329,.019)],
            [.0003,.002,.001],trim,3,6);
        }
        if(club)for(const y of [1.202,1.142]){
          const [x,h,z]=atSeam(y,s*.336);
          oval(x,h,z,.009,.01,.004,tint(trim,ink,.57),torso(h),9);
          oval(x,h,z+.003,.007,.008,.004,trim,torso(h),9);
          oval(x-.002,h+.003,z+.007,.002,.002,.001,ivory,torso(h),6);
        }
      }
      oval(...atSeam(1.346,0,.035),.014,.015,.01,trim,3);
      oval(...atSeam(1.346,0,.044),.008,.009,.003,dye.accent||ivory,3);
    }else for(let j=0;j<5;j++){
      const y=1.282-j*.057, pos=atSeam(y,open?inset(y)+.127:0);
      oval(...pos,.006,.006,.004,trim,torso(y),8);
    }
    if(lapel){
      for(const s of [-1,1]){
        const a=atSeam(1.398,s*.72,.009),b=atSeam(1.352,s*.77,.009);
        const c=atSeam(1.344,s*.59,.009),d=atSeam(1.326,s*.73,.009);
        const e=atSeam(1.165,s*.117,.008);
        const v=P.length/3;
        for(const p of [a,b,c,d,e])point(...p,tint(main,ivory,.08),torso(p[1]));
        I.push(v,v+1,v+2,v,v+2,v+4,v+2,v+3,v+4);
        strand([a,b,c,d,e],[.001,.002,.0018,.002,.0004],trim,3,5);
      }
    }
    if(varsity){
      strand([atSeam(1.257,.61),atSeam(1.315,.81),atSeam(1.257,1.01)],[.005,.006,.005],trim,3);
      strand([atSeam(1.274,.66),atSeam(1.274,.95)],[.004,.004],trim,3);
    }
    if(field||lapel||varsity)for(const s of [1,-1]){
      strand([atSeam(1.023,s*.52),atSeam(1.061,s*.77),atSeam(1.108,s*.98)],
        [.005,.007,.005],edge,1,8,.56);
    }
  }
  if(skirt){
    const y=coat==='robe'? .234:coat==='long'? .395:look.lower==='tiers'? .557:.641;
    const spread=.91*ratio('flare');
    const w=(y<.5?.307:club?.283:.266)*spread,col=coat==='long'||coat==='robe'?main:legs;
    const bend=(height,a)=>[0,Math.sin(a)>0?14:18,
      Math.min(.82,Math.max(0,(.9-height)*2.4))*Math.min(1,Math.abs(Math.sin(a))*2.4)];
    const border=tint(col,ink,.48);
    const skirtRows=[[y,w-.005,.203,border],[y+.009,w,.207],[y+.021,w-.002,.205],[y+.023,w-.003,.204,trim],[y+.029,w-.005,.203,trim],[y+.031,w-.006,.202],[y+.052,w-.012,.198],[.782,(club?.239:.219)*mix(1,spread,.84),.171]];
    // Tuck the uppermost
    // rings just inside each jacket to prevent a second visible waistband.
    if(club)skirtRows.push([.88,.215*mix(1,spread,.52),.149],[.943,.184*mix(1,spread,.25),.134],[.987,.158,.115],
      [1.038,.135,.099],[1.067,.125,.108],[1.1,waist+.009,.105],[1.13,waist-.004,.095]);
    else if(hem>.89)skirtRows.push([.854,.18*mix(1,spread,.52),.142],[hem,.144,.122],[hem+.03,.129,.114]);
    else skirtRows.push([hem,.151,.127],[hem+.046,.144,.118]);
    // Keep the fall of each pleat crisp, with a shadow inside each fold.
    const count=small?36:high?96:60;
    surface(skirtRows.length,count,(j,a)=>{
      const [h,w,d,color=col]=skirtRows[j], fall=(skirtRows.at(-1)[0]-h)/(skirtRows.at(-1)[0]-y);
      const crease=Math.cos(a*12+.25*fall),f=1+.032*crease*fall;
      point(w*Math.sin(a)*f,h+.003*crease*fall,d*Math.cos(a)*f,color,bend(h,a),1-.38*Math.max(0,-crease)*Math.sqrt(fall));
    });
    if(club){
      const lining=look.scarf==='maroon'?'#b22a38':dye.scarf||trim;
      surface(4,small?48:144,(j,a)=>{
        const pleat=Math.cos(a*24),h=y-.009+j*.006+.003*pleat;
        const r=1+.034*pleat+.011*Math.cos(12*a)-.013*j;
        point(w*r*Math.sin(a),h,.209*r*Math.cos(a),lining,bend(h,a),.77+.22*pleat);
      });
    }
    if(!small)for(let j=0;j<12;j++){
      const a=(j+.5)*tau/12;
      const path=skirtRows.map(([h,w,d])=>{
        const v=(skirtRows.at(-1)[0]-h)/(skirtRows.at(-1)[0]-y),theta=a-.021*v;
        return [(w*(1-.039*v)+.001)*Math.sin(theta),h-.003*v,(d*(1-.039*v)+.001)*Math.cos(theta)];
      });
      strand(path,path.map((p,i)=>i<2?.0023:.0013),border,0,4);
    }
    if(look.lower==='tiers'&&y===.557)rings([[.695,.26*spread,.209,trim],[.716,.253*spread,.204],[.852,.197*mix(1,spread,.59),.146]],col,0,48,.072);
  }
  if(look.cape){
    const len=look.cape==='long'? .79:.414;
    surface(9,small?14:30,(j,a)=>{
      const v=1-j/8;
      point((.19+.15*v)*Math.sin(a),1.385-len*v,-.092-.134*v+.041*Math.cos(a)+.012*Math.cos(5*a),j===0?trim:dye.scarf||main,3);
    });
  }
  for(const s of [1,-1]){
    const arm=s===1?7:11,leg=s===1?14:18,x=s*.078;
    const sleeve=varsity||club?ivory:main,puff=look.sleeve==='puff'||(club&&!look.sleeve),bell=look.sleeve==='bell',wide=look.lower==='wide';
    const cuff=look.sleeve==='cuff'? .069:bell? .092:club?.055:.05;
    const lightSleeve=club||varsity;
    // The shoulder grows out of an armhole at the clavicle. The inner
    // rings stay on the upper chest while the outer sleeve turns with the arm.
    const rows=[[.104,.038],[.132,.046],[.153,.05],[.171,.051],[.19,puff?.055:.05],
      [.214,puff?.058:.05],[.234,puff?.057:.048],
      [.25,puff?.054:.047],[.265,puff?.049:.046],[.272,.046,puff?main:sleeve],
      [.278,.046,puff?main:sleeve],[.287,.045],[.32,.044],[.365,.042],[.395,.043],[.426,.04],[.441,.044],
      [.455,.041],[.477,.043],[.502,.045],[.544,.045],[.577,bell?.063:.047],[.609,bell?.075:.052],
      [.628,bell?.092:.052],[.638,cuff,lightSleeve?main:rib],[.645,cuff,lightSleeve?main:rib],[.647,cuff,trim],
      [.655,cuff,trim],[.657,cuff,main],[.666,cuff,main],[.668,cuff,trim],[.677,cuff,trim],[.679,cuff,main],[.687,cuff,main],[.689,.028,main]];
    surface(rows.length,small?10:high?26:16,(j,a)=>{
      const [r,radius,c=sleeve]=rows[j],w=radius*(feminine?.87:.916),t=Math.max(0,Math.min(1,(r-.405)/.093));
      // Keep the inner shoulder on the clavicle. The outside of the
      // cap rolls over the upper arm while the armpit folds first.
      const top=Math.cos(a),front=Math.sin(a);
      const cap=Math.max(0,Math.min(1,(.244-r)/.14));
      const flex=Math.max(0,Math.min(1,(r-.137-.017*top)/.107));
      const weight=r<.265?[arm-1,arm,flex*flex*(3-2*flex)]:[arm,arm+1,t];
      const wrinkle=r>.236&&r<.63, crease=Math.sin(a*3+r*29)+.54*Math.cos(a*6-r*41);
      const fold=wrinkle?1+.047*crease:1;
      const bend=wrinkle?.004*Math.cos(a*2+r*31):0;
      const light=wrinkle?.972+.052*crease:1;
      const slope=.019*cap*cap-.007*Math.max(0,1-Math.abs(.232-r)/.087);
      const y=1.35+slope+w*(1-.21*cap)*fold*top;
      const z=w*(1+.34*cap)*fold*front-.012*Math.sin(pi*(r-.125)/.562);
      point(s*(r+bend),y,z,c,weight,light);
    },s<0);
    layer=1;
    handSpace=true;
    const hand=arm+2, [wx,wy]=joints[hand];
    const palm=[[-.014,.018,.02],[.004,.019,.024],[.024,.017,.031],[.039,.014,.034],[.054,.012,.034],[.063,.009,.033],[.069,.004,.03],[.07,.001,.026]];
    surface(palm.length,small?8:16,(j,a)=>{
      const [r,h,w]=palm[j],z=w*Math.sin(a);
      point(wx+s*(r+(j>3?z*.11:0)),wy+h*Math.cos(a)-Math.max(0,z)*.097,z,skin,hand);
    },s<0);
    for(const {first,at,thumb,wrist,label} of digits){
      if(wrist!==hand)continue;
      const radius=thumb?.0103:label==='Little'?.0071:.0081;
      const sections=small?[-.1,.24,.83,1]:[-.15,-.08,.035,.16,.37,.445,.545,.675,.735,.81,.91,.972,1];
      surface(sections.length,small?5:9,(j,a)=>{
        const t=sections[j],[x,y,z]=at(t),r=radius*(1-.21*t)*(t<0?Math.max(.01,1+t/.15):thumb?1+.26*Math.max(0,1-t*2):1)*(t>.91?Math.sqrt(Math.max(.002,1-((t-.91)/.09)**2)):1);
        const weight=crowd?hand:t<=.1?[hand,first,Math.max(0,(t+.1)*5)]:t<.56?[first,first+1,Math.max(0,Math.min(1,(t-.35)*5.26))]:[first+1,first+2,Math.max(0,Math.min(1,(t-.65)*5.88))];
        const dz=Math.sin(a)*r;
        point(x-(thumb?s*dz*.55:0),y+Math.cos(a)*r*.91,z+dz,skin,weight,.96+.04*Math.cos(a));
      },s<0);
      if(!small){
        const [x,y,z]=at(.87);
        oval(x,y+radius*.705,z,radius*.74,radius*.067,radius*.49,tint(skin,'#f69886',.22),first+2,7);
      }
    }
    handSpace=false;
    layer=0;
    const boot=look.boot==='tall'? .371:look.boot==='snow'? .244:.155;
    const ankle=wide? .051:.041;
    const legBone=y=>y>.86?[leg,0,Math.min(1,(y-.86)/.1)]:[leg,leg+1,Math.max(0,Math.min(1,(.548-y)/.11))];
    const sock=look.legwear==='tights'?legs:look.legwear==='socks'?ivory:null;
    const sockTop=.408;
    const rowsLeg=skirt?
      [[boot-.039,.041,.053],[boot,.051,.057],[Math.max(.34,boot+.015),.059,.063],[.401,.057,.062],[.408,.056,.06],
        [.432,.052,.056],[.459,.048,.054],[.475,.046,.052],[.487,.0465,.054],[.495,.047,.055],
        [.506,.047,.054],[.517,.048,.055],[.539,.052,.058],[.567,.058,.065],[.594,.067,.071],[.616,.074,.078],
        [.642,.081,.087],[.703,.083,.09],[.759,.064,.073],[.785,.018,.018]]:
      [[boot-.025,ankle,.056],[boot+.009,ankle+.003,.064],[boot+.014,ankle+.002,.062],
        [boot+.024,ankle,.06],[boot+.034,ankle+.004,.064],
        ... (boot<.3?[[.305,wide?.062:.052,.071],[.369,wide?.067:.056,.074]]:[]),
        [.435,wide?.063:.055,.069],[.461,wide?.059:.052,.065],[.481,wide?.062:.053,.067],
        [.496,wide?.061:.055,.067],[.521,wide?.066:.056,.071],[.54,wide?.067:.059,.073],
        [.584,wide?.069:.063,.079],[.65,.076,.085],[.738,.081,.091],
        [.809,.085,.095],[.883,.086,.106],[.934,.077,.097],[.954,.068,.09]];
    if(!skirt&&club)rowsLeg.push([1.042,.064,.086],[1.137,.053,.078]);
    if(skirt){
      // Terminate the covered thigh inside the garment. A full hidden
      // hip could otherwise poke through pleat valleys on a walking pose.
      // Trace the calf and kneecap around the same flexion axis as the
      // skeleton. The outer calf turns out gently before the boot shaft.
      const legRow=paint=>([y,w,d])=>{
        const knee=Math.exp(-(((y-.495)/.054)**2));
        const calf=Math.exp(-(((y-.389)/.066)**2));
        return [y,w*(feminine?.91:.96),d*(feminine?.946:.98),paint,.017*knee-.004*calf,x+s*(.001*calf-.002*knee)];
      };
      if(!sock)layer=1;
      const paint=sock||skin;
      const covered=look.legwear==='socks'?rowsLeg.slice(0,5):rowsLeg;
      rings(covered.map(legRow(paint)),paint,legBone);
      if(look.legwear==='socks'){
        layer=1;
        rings(rowsLeg.slice(4).map(legRow(skin)),skin,legBone);
        layer=0;
        rings([[sockTop-.019,.057,.065,ivory,0,x],[sockTop-.011,.056,.064,trim,0,x],[sockTop,.055,.063,ivory,0,x]],ivory,legBone);
      }
      layer=0;
    }else{
      const crease=tint(legs,ink,.5);
      surface(rowsLeg.length,small?12:24,(j,a)=>{
        const [y,w,d]=rowsLeg[j],knee=Math.exp(-(((y-.494)/.061)**2));
        const fold=Math.sin(a*2+1.7*y)*knee;
        const seam=Math.max(0,Math.sin(a)*s)**28;
        const k=y>.766?Math.max(club?.051:.064,.078-(y-.766)*.081):.078;
        const z=.018*knee-.007*Math.exp(-(((y-.34)/.071)**2));
        const taper=1-(wide?.083:.116)*Math.min(1,Math.max(0,(.871-y)*6));
        point(s*k+w*taper*Math.sin(a)*(1+.047*fold),y+.011*fold,z+d*Math.cos(a),j===2?crease:legs,legBone(y),
          .92+.08*Math.cos(a)-.24*seam+.15*fold);
      });
      if(!small){
        const thread=tint(legs,ivory,.065);
        strand([[x+s*.051,.697,.067],[x+s*.054,.754,.073],[x+s*.032,.794,.09]],
          [.001,.003,.001],thread,leg,5);
        strand([[x+s*.036,.691,.081],[x+s*.036,.705,.084],[x+s*.054,.705,.07]],
          [.001,.002,.001],trim,leg,4);
      }
    }
    const sole=tint(shoes,ink,.59), lace=tint(shoes,ivory,.25);
    const tall=look.boot==='tall';
    const shaft=tall?[[.055,.044,.059],[.105,.038,.05],[.142,.035,.046],[.168,.036,.046],[.207,.04,.051],[.257,.048,.059],[.294,.054,.065],[.319,.057,.069]]:[[.055,.053,.061],[.111,.049,.059]];
    rings([...shaft.map(([y,w,d])=>[y,w,d,shoes,0,x]),[boot-.035,.059,.071,shoes,0,x],[boot-.029,.063,.075,sole,0,x],[boot-.01,.064,.076,sole,0,x],[boot-.006,.064,.076,trim,0,x],[boot,.063,.075,shoes,0,x]],shoes,leg+1);
    const welt=tall?sole:ivory;
    rings([[0,.05,.115,sole,.047,x],[.009,.055,.125,sole,.047,x],[.012,.055,.125,welt,.047,x],[.024,.055,.125,welt,.047,x],[.027,.054,.124,shoes,.047,x],[.051,.054,.12,shoes,.043,x],[.071,.051,.111,shoes,.035,x],[.088,.047,.088,shoes,.019,x],[.105,tall?.039:.049,.061,shoes,.003,x],[.12,tall?.035:.043,.049,shoes,0,x]],shoes,leg+2);
    if(!small){
      if(tall){
        oval(x+s*.041,boot-.021,.056,.011,.009,.004,trim,leg+1,8);
        for(const edge of [-1,1])strand(shaft.slice(1).map(([y,w,d])=>
          [x+edge*.023,y,d*Math.sqrt(1-(.023/w)**2)+.002]),Array(shaft.length-1).fill(.002),sole,leg+1,5);
      }
      if(tall||look.boot==='laced')for(let j=0;j<(tall?8:3);j++){
        const y=tall?.123+j*.026:.077+j*.009,z=tall?.047+Math.max(0,y-.159)*.142:.15-j*.018;
        for(const side of [-1,1])strand([[x+side*.019,y,z],[x,y+(tall?.011:.004),z+.006],[x-side*.019,y+(tall?.022:.008),z+(tall?.003:-.014)]],
          [.002,.002,.002],lace,tall?leg+1:leg+2,5);
      }
    }
  }
  if(look.beard){
    for(const s of [1,-1])strand([[s*.001,1.517,.126],[s*.017,1.518,.126],[s*.035,1.51,.119],[s*.044,1.497,.109]],[.004,.007,.005,.0005],hair,5,7,.55);
    if(look.beard!=='moustache'){
      const end=look.beard==='long'?1.338:1.446;
      rings([[end,.004,.004,hair,.116],[1.469,.044,.041,hair,.084],[1.491,.064,.042,hair,.079],[1.499,.069,.039,hair,.076]],hair,5,18);
      for(const s of [1,-1])strand([[s*.106,1.553,.02],[s*.088,1.512,.059],[s*.055,1.482,.091],[s*.008,1.467,.099]],[.009,.015,.02,.018],hair,5,9,.67);
    }
  }
  if(look.face==='drops')for(const side of [-1,1]){
    strand([[side*.131,1.519,.015],[side*.132,1.498,.017],[side*.134,1.478,.018]],
      [.003,.009,.0003],trim,5,7);
  }
  // Facial profile. Sample the same cheek surface for lids and skin details.
  const [jaw,cheek,chin]=FACES[look.jaw]||FACES.oval;
  const jw=(feminine?1:1.06)+jaw*.42+((look.jawWidth||100)-100)/150, cw=(feminine?1:1.05)+cheek*.48+((look.cheeks||100)-100)/225;
  const low=1.459-chin*.07-((look.chin||100)-100)*.00036;
  layer=1;
  const profile=[[low,.005,.009,.092],[low+.007,.021*jw,.04,.064],[1.482,(feminine?.042:.045)*jw,.073,.04],
    [1.502,Math.min(.062*jw,.069*cw),.092,.026],[1.516,.073*cw,.108,.014],[1.534,.08*cw,.117,.008],
    [1.546,.084*cw,.122,.005],[1.56,.089*cw,.127,.002],[1.575,.094,.13,0],[1.61,.11,.132,0],
    [1.652,.125,.13,-.004],[1.694,.104,.108,-.006],[1.721,.061,.065,-.01],[1.731,.001,.001,-.01]];
  const blush=tint(skin,'#f6786c',.22);
  const nose=.012+.028*(ratio('nose')-1);
  // Broader front plane at eye height, smoothly rounding into the temples.
  // Skin, makeup, brows and upper lids all sample this same surface.
  const faceCurve=(u,y)=>{
    const v=Math.max(0,1-u*u);
    return Math.sqrt(v)*(1+.34*u*u*Math.min(1,Math.max(0,(y-1.51)*20)));
  };
  function faceZ(x,y){
    const i=profile.findIndex(r=>r[0]>=y),a=profile[i-1],b=profile[i];
    const t=(y-a[0])/(b[0]-a[0]);
    return mix(a[3],b[3],t)+mix(a[2],b[2],t)*faceCurve(x/mix(a[1],b[1],t),y);
  }
  const noseHeight=(x,y)=>nose*Math.exp(-((x/.009)**2+((y-1.534)/.013)**2));
  surface(profile.length,high?72:small?20:40,(j,a)=>{
    const [y,w,d,z]=profile[j],x=w*Math.sin(a),f=Math.cos(a);
    point(x,y,z+(f>0?d*faceCurve(x/w,y)+noseHeight(x,y):d*f),skin,5,j===0?.68:j===1?.93:1);
  });
  const tip=.125+nose;
  strand([[-.004,1.534,tip-.001],[0,1.53,tip],[.002,1.531,tip]],
    [.0002,.0016,.0002],tint(skin,'#ba5f51',.57),5,6);
  const lip=tint(skin,'#462330',.72), mouth=.66*ratio('mouth'), smile=(ratio('smile')-1)*.038;
  strand([[-.02*mouth,1.508+smile,.12],[-.012*mouth,1.506,.123],[0,1.505,.123],[.012*mouth,1.506,.123],[.02*mouth,1.508+smile,.12]],
    [.0004,.0012,.0013,.0012,.0004],lip,24,7);
  const span=.052*ratio('eyeSpace'), eyeSize=ratio('eyeSize')*(feminine?1:.954);
  const lash=tint(hair,ink,.65);
  for(const s of [1,-1]){
    oval(s*.102,1.567,-.013,.019,.027,.014,skin,5);
    oval(s*.111,1.567,-.003,.011,.017,.008,blush,5);
    const k=s>0?22:23, cx=s*.054;
    layer=2;
    const nx=small?6:16, ny=small?3:8;
    const first=P.length/3;
    for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){
      const u=i/nx,v=j/ny,x=span+(u-.5)*.055*eyeSize;
      const y=1.5715+(v-.5)*(feminine ? .039:.035)*eyeSize*ratio('eyeOpen')+(u-.5)*(.064*(ratio('eyeTilt')-1)-(feminine?.005:-.002));
      const z=faceZ(x,y);
      // Attach the eyelid to the skull. Its second, zero-weight bone
      // carries gaze and closure to the shader without moving the patch.
      point(s*x,y,z+(small?.006:.0035),eye,[5,k,0],1,u,v);
      if(i&&j){
        const d=first+j*(nx+1)+i,h=d-nx-1;
        if(s===1)I.push(h-1,h,d,h-1,d,d-1);else I.push(h-1,d,h,h-1,d-1,d);
      }
    }
    layer=1;
    const brow=(ratio('brow')-1)*.055-(feminine?0:.004);
    const eyebrow=feminine?[[.022,1.6],[.036,1.606],[.053,1.608],[.07,1.607],[.084,1.602]]:[[.02,1.601],[.038,1.604],[.056,1.608],[.071,1.61],[.083,1.606]];
    strand(eyebrow.map(([x,y])=>[s*x,y+brow,faceZ(x,y+brow)+.002]),
      [.0002,.0023,feminine?.0026:.0038,.002,.0001],lash,5,7);
    if(look.detail==='freckles')for(let j=0;j<8;j++){
      const x=.024+j*.006;
      oval(s*x,1.545+.004*Math.sin(j*4),faceZ(x,1.545+.004*Math.sin(j*4))+.001,.0019,.0018,.002,tint(skin,ink,.42),5,5);
    }
    if(['lines','weathered'].includes(look.detail)){
      const tone=tint(skin,ink,look.detail==='lines'? .19:.38);
      for(const y of [1.55,1.563])strand([[s*.073,y,faceZ(.073,y)+.002],[s*.08,y-.003,faceZ(.08,y-.003)+.002],[s*.084,y-.009,faceZ(.084,y-.009)+.002]],[.0005,.0015,.0003],tone,5,5);
      if(look.detail==='weathered')strand([[s*.02,1.532,.127],[s*.032,1.522,.121],[s*.039,1.5,.112]],[.001,.0018,.001],tone,5,5);
    }
    if(look.face==='rounds'||look.face==='halfmoon'){
      const arc=look.face==='rounds'?tau:pi;
      const path=Array.from({length:21},(_,i)=>[cx+.045*Math.cos(arc*i/20),1.57-.039*Math.sin(arc*i/20),.143]);
      strand(path,path.map(()=>.0027),edge,5,5);
      strand([[s*.099,1.57,.143],[s*.136,1.57,.021]],[.003,.002],edge,5);
    }
  }
  if(look.face==='rounds'||look.face==='halfmoon')strand([[-.01,1.57,.143],[0,1.574,.145],[.01,1.57,.143]],[.002,.002,.002],edge,5);
  if(look.detail==='beauty'||look.face==='petal')oval(-.066,1.539,faceZ(.066,1.539)+.001,.004,.004,.004,look.face?trim:lash,5);

  layer=3;
  const style=look.cut||model.hair?.style||'sweep';
  const cut=({pony:'tail',ponytail:'tail',short:'sweep',curly:'curls',bun:'knot',twin:'twins',twintails:'twins',messy:'sweep',spiky:'sweep'})[style]||style;
  const shine=tint(hair,'#fe9473',.044), shade=tint(hair,ink,.28);
  const locks=(path,r,c=hair,flat=.63)=>strand(path,r,c,5,small?6:high?14:10,flat);
  const crop=!feminine&&['knot','curls','sweep','bob'].includes(cut);
  // Variable hairline from brow to nape. Locks start inside the cap.
  surface(10,high?60:small?20:40,(j,a)=>{
    const t=j/9,v=(1-t)*((crop?1.99:2.41)-(crop?.55:.98)*Math.max(0,Math.cos(a))-.29*Math.cos(a)),r=Math.sin(v)*(1+.022*Math.cos(11*a+t*2));
    point((crop?.134:.145)*r*Math.sin(a),1.604+.151*Math.cos(v),-.009+.152*r*Math.cos(a),j===0?shade:hair,5,.92+.08*Math.cos(11*a+t*2));
  });
  const length=({bob:.155,lob:.252,long:.43})[cut];
  if(length&&!(crop&&cut==='bob'))for(let j=-5;j<=5;j++){
    const a=j*.353,x=.119*Math.sin(a),z=-.114*Math.cos(a);
    strand([[x*.74,1.689,z*.85],[x,1.616,z],[x*1.11,1.545,z-.01],[x*1.18,1.579-length*.76,z-.064],[x*1.04+.01*Math.cos(j*3),1.57-length+.018*Math.cos(j*7),z-.113]],
      [.039,.048,.05,.039,.005],j%3?hair:shade,5,8);
  }
  for(const s of [1,-1]){
    strand([[s*.098,1.69,.048],[s*.12,1.623,.066],[s*.119,crop?1.586:1.552,.059],[s*.111,crop?1.563:1.522,.051]],
      [.026,.025,.017,.001],hair,5);
    if(cut==='buns')oval(s*.117,1.703,-.061,.069,.068,.076,hair,5,16);
    if(cut==='twins'||cut==='low'){
      const y=cut==='low'?1.536:1.621;
      const sidePath=path=>path.map(([x,drop,z])=>[s*x,y-drop*(cut==='twins'?.865:1),z]);
      locks(sidePath([[.065,-.062,-.081],[.102,-.023,-.092],[.136,0,-.068]]),[.041,.05,.03],hair,.91);
      // Offset the spirals around a common tie. Tips turn back up instead
      // of tapering every lock to the same point.
      locks(sidePath([[.125,0,-.067],[.168,.039,-.07],[.186,.107,-.058],[.159,.164,-.028],[.148,.201,-.015],[.155,.215,-.029]]),
        [.033,.052,.061,.054,.026,.0004],shade,1.05);
      locks(sidePath([[.128,0,-.048],[.176,.051,-.033],[.203,.115,-.026],[.19,.164,-.006],[.174,.203,.009],[.197,.205,.019]]),
        [.019,.037,.041,.03,.013,.0004],hair,.89);
      locks(sidePath([[.129,0,-.035],[.147,.051,.002],[.172,.098,.025],[.16,.137,.043],[.122,.179,.045],[.135,.218,.058]]),
        [.016,.032,.036,.029,.016,.0004],hair,.86);
      locks(sidePath([[.128,0,-.028],[.14,.061,.023],[.157,.097,.053],[.134,.139,.072],[.115,.187,.08],[.126,.211,.067]]),
        [.011,.018,.02,.019,.008,.0004],shine,.58);
      if(!small){
        locks(sidePath([[.14,.018,-.041],[.206,.049,-.023],[.242,.112,-.004],[.227,.152,.02],[.211,.156,.031]]),
          [.002,.0045,.004,.002,.0002],hair,.94);
        locks(sidePath([[.221,.085,.008],[.228,.139,.02],[.207,.181,.047],[.186,.176,.047]]),
          [.004,.009,.005,.0001],hair,.71);
        locks(sidePath([[.154,.126,.062],[.135,.164,.066],[.128,.202,.06],[.153,.229,.045],[.166,.216,.043]]),
          [.002,.006,.005,.0025,.0002],shade,.87);
      }
      if(high){
        // Break up the silhouette around the tie with a few airy curls.
        locks(sidePath([[.147,.021,-.006],[.203,.047,.003],[.239,.096,.022],[.253,.127,.029],[.237,.15,.036]]),
          [.0006,.0025,.0027,.0014,.0001],hair,.77);
        locks(sidePath([[.169,.06,.029],[.198,.106,.054],[.188,.139,.061],[.14,.167,.089],[.113,.205,.085],[.12,.225,.068]]),
          [.001,.005,.006,.004,.002,.0001],shine,.47);
        locks(sidePath([[.178,.129,.045],[.157,.16,.065],[.16,.19,.058],[.194,.204,.04],[.205,.194,.033]]),
          [.004,.008,.006,.002,.0001],hair,.56);
        locks(sidePath([[.146,.036,.04],[.174,.081,.067],[.166,.116,.083],[.135,.153,.092],[.118,.184,.092]]),
          [.001,.004,.005,.002,.0001],shade,.62);
      }
      layer=0;
      const ribbon=dye.bits||main;
      strand(sidePath([[.133,.002,-.025],[.162,-.011,-.011],[.185,-.025,-.025],[.188,-.014,-.033]]),
        [.009,.019,.022,.0004],ribbon,5,10,.52);
      strand(sidePath([[.134,.002,-.018],[.147,.033,.027],[.147,.078,.047]]),
        [.007,.012,.005],ribbon,5,9,.51);
      oval(s*.134,y+.002,-.009,.012,.012,.013,trim,5);
      layer=3;
    }
  }
  if(cut==='curls'||look.fringe==='curl'){
    for(let i=-3;i<=3;i++){
      const a=i*.032,h=.009*Math.sin(i*9),z=.143-.042*Math.abs(i/3)**2;
      locks([[a*.63,1.72,z*.48],[a,1.69+h,z*.87],[a+.012,1.648+h,z],
        [a-.006,1.623+h,z+.008],[a-.018,1.609+h,z],[a-.012,1.606+h,z-.012]],
        [.016,.03,.025,.019,.008,.0002],i%2?hair:shine,.87);
    }
  }
  if(crop)for(const side of [-1,1]){
    // A few layered, asymmetrical side locks clear the ears and nape.
    locks([[side*.054,1.729,.018],[side*.1,1.692,.033],[side*.124,1.648,.011],[side*.137,1.622,-.022],[side*.15,1.615,-.059]],
      [.018,.032,.026,.011,.0001],hair,.74);
    locks([[side*.081,1.689,-.016],[side*.108,1.655,-.049],[side*.112,1.61,-.071],[side*.126,1.575,-.073]],
      [.018,.038,.021,.0001],shade,.87);
    locks([[side*.075,1.709,.089],[side*.12,1.663,.074],[side*.137,1.643,.045],[side*.147,1.647,.013]],
      [.016,.025,.012,.0001],shine,.66);
  }
  if(crop||cut==='sweep'||cut==='curls')for(let i=0;i<16;i++){
    const a=i*tau/16,r=Math.sin(a),f=Math.cos(a);
    if(f>(crop?.16:.45))continue;
    locks([[.049*r,1.73,.044*f],[.099*r,1.699,.108*f],[.129*r,1.64,.135*f],
      [.127*r+.009,1.587+.023*Math.cos(i*4),.143*f],[.137*r+.015,1.555+.027*Math.cos(i*4),.147*f]],
      [.02,.038,.028,.016,.0003],i%4?hair:shade,.8);
  }
  if(cut==='tail'||cut==='knot'){
    oval(0,1.715,-.107,.075,.071,.074,hair,5,16);
    if(cut==='tail')strand([[0,1.707,-.123],[.014,1.729,-.181],[.035,1.61,-.209],[.042,1.443,-.215],[.015,1.332,-.241]],[.031,.067,.062,.042,.001],hair,5,12);
  }
  if(cut==='braid')for(let i=0;i<10;i++)oval(.019*(i%2?1:-1),1.556-.037*i,-.134-i*.005,.043-i*.002,.051-i*.002,.048-i*.002,i===9?trim:hair,5);
  // Sculpt each bang as a curved, bevelled blade. Width and height are
  // independent, so highlights follow the ribbon, without inflating the ends.
  function fringe(path,radii,paint,sign=1){
    const steps=small?1:high?4:2, count=(path.length-1)*steps;
    const curve=new T.CatmullRomCurve3(path.map(([x,y,z])=>new T.Vector3(sign*x,y,z)));
    const line=curve.getPoints(count);
    // Bury the roots in the cap. A blunt first cross-section left a notch
    // in the crown and small holes in profile on short cuts.
    if(path[0][1]>1.7){
      line[0].y-=.013;line[0].z-=.015;
      if(!small){line[1].y-=.005;line[1].z-=.006;}
    }
    surface(line.length,small?6:high?14:10,(j,a)=>{
      const pos=line[j],dir=line[Math.min(j+1,count)].clone().sub(line[Math.max(0,j-1)]);
      const scale=1/Math.max(.00001,Math.hypot(dir.x,dir.y));
      const w=mix(radii[Math.floor(j/steps)],radii[Math.ceil(j/steps)],(j%steps)/steps);
      const u=Math.cos(a),x=pos.x-w*u*dir.y*scale,y=pos.y+w*u*dir.x*scale;
      const z=pos.z+Math.sin(a)*w*.29-2.7*(x*x-pos.x*pos.x);
      cross=u;along=j/count;
      point(x,y,z,paint,5,Math.sin(a)<0?.52:1);
    });
    cross=0;along=-1;
  }
  const curtain=look.fringe==='curtain', wisps=look.fringe==='wisps', dir=look.fringe==='side'?-1:1;
  for(const side of [-1,1]){
    if(crop){
      fringe([[.012,1.74,.041],[.071,1.705,.103],[.106,1.664,.108],[.117,1.621,.091],[.116,1.574,.069]],
        [.009,.032,.031,.02,.0001],hair,side);
      fringe([[.078,1.689,.092],[.092,1.646,.124],[.105,1.608,.109],[.1,1.58,.089]],
        [.006,.014,.009,.0001],shine,side);
      continue;
    }
    // Two different lengths on each cheek keep the outline broken.
    fringe([[.022,1.743,.036],[.079,1.7,.096],[.11,1.64,.097],[.122,1.56,.065],[.108,1.497,.049]],
      [.01,.032,.032,.019,.0002],shade,side);
    fringe([[.042,1.72,.07],[.089,1.675,.11],[.107,1.617,.113],[.103,1.559,.101],[.088,1.518,.092]],
      [.007,.027,.023,.014,.0001],hair,side);
    if(!small)fringe([[.102,1.645,.105],[.128,1.605,.084],[.133,1.559,.063],[.116,1.527,.071]],
      [.002,.006,.003,.0001],shine,side);
  }
  if(crop&&cut==='sweep'){
    const tuft=(path,r,c=hair)=>fringe(path,r,c,dir);
    tuft([[-.027,1.733,.052],[-.061,1.699,.115],[-.079,1.652,.136],[-.085,1.616,.121],[-.097,1.592,.108]],
      [.01,.032,.027,.014,.0001],shade);
    tuft([[-.03,1.735,.069],[-.013,1.69,.141],[.022,1.654,.158],[.074,1.631,.143],[.109,1.605,.097]],
      [.013,.032,.03,.017,.0001],hair);
    tuft([[-.039,1.732,.064],[.018,1.711,.105],[.059,1.68,.142],[.092,1.651,.132],[.133,1.646,.088]],
      [.009,.035,.022,.017,.0001],shine);
    tuft([[-.029,1.725,.082],[-.033,1.687,.141],[-.016,1.643,.162],[.02,1.617,.145],[.051,1.604,.137]],
      [.011,.02,.018,.009,.0001],hair);
    tuft([[-.035,1.708,.105],[-.054,1.683,.132],[-.06,1.643,.139],[-.047,1.612,.137]],
      [.006,.016,.012,.0001],shine);
    tuft([[-.02,1.676,.151],[.026,1.639,.163],[.069,1.617,.144],[.077,1.588,.126]],
      [.004,.01,.008,.0001],shade);
  }else if(curtain){
    for(const side of [-1,1]){
      fringe([[0,1.747,.04],[.022,1.708,.111],[.049,1.663,.142],[.088,1.621,.125],[.114,1.583,.101]],
        [.012,.028,.029,.017,.0001],hair,side);
      fringe([[0,1.728,.07],[.012,1.685,.13],[.043,1.636,.152],[.074,1.619,.137]],
        [.006,.013,.011,.0001],shine,side);
    }
  }else if(cut!=='curls'&&look.fringe!=='curl'){
    const sweep=(path,r,c=hair)=>fringe(path,r,c,dir);
    sweep([[.018,1.749,.039],[-.042,1.717,.094],[-.08,1.671,.121],[-.094,1.613,.122],[-.082,1.564,.111]],
      [.01,.04,.032,.021,.0001],shade);
    sweep([[.026,1.746,.058],[.058,1.701,.113],[.075,1.646,.138],[.089,1.595,.122],[.104,1.557,.099]],
      [.013,.029,.022,.013,.0001]);
    sweep([[.02,1.741,.061],[.04,1.697,.13],[.042,1.655,.154],[.032,1.619,.156],[.015,1.593,.144]],
      [.011,.019,.017,.011,.0001],shine);
    sweep([[.019,1.742,.058],[.004,1.696,.137],[-.019,1.648,.157],[-.049,1.614,.148],[-.092,1.599,.129]],
      [.018,.044,.036,.018,.0001]);
    sweep([[.024,1.741,.062],[.021,1.688,.145],[.004,1.631,.164],[-.013,1.606,.155],[-.034,1.591,.143]],
      [.009,.018,.019,.012,.0001],hair);
    if(wisps||cut==='sweep'){
      sweep([[.01,1.737,.069],[-.022,1.693,.146],[-.055,1.643,.158],[-.093,1.612,.13],[-.119,1.617,.104]],
        [.004,.019,.017,.008,.0001],shine);
      sweep([[-.011,1.677,.155],[-.009,1.632,.167],[-.02,1.599,.151],[-.031,1.586,.142]],
        [.003,.006,.004,.0001],shade);
      sweep([[.039,1.705,.121],[.059,1.651,.155],[.066,1.616,.148],[.061,1.596,.136]],
        [.002,.008,.006,.0001],hair);
    }
  }
  if(high){
    // Layer shallow ribbons tangent to the crown, over the major volumes.
    // They use the same part direction, palette and hair morph as the bangs.
    for(const side of [-1,1]){
      fringe([[.006,1.746,-.009],[.051,1.746,.036],[.106,1.692,.081],[.134,1.633,.068],[.136,1.583,.047]],
        [.003,.009,.008,.004,.0002],shade,side);
      fringe([[.018,1.743,.034],[.076,1.722,.086],[.106,1.676,.114],[.116,1.626,.114],[.113,1.576,.098]],
        [.002,.008,.006,.005,.0001],shine,side);
      if(!crop)fringe([[.093,1.651,.126],[.101,1.594,.124],[.092,1.548,.111],[.095,1.522,.101],[.103,1.515,.088]],
        [.001,.004,.003,.001,.0001],shade,side);
    }
    if(wisps&&!crop){
      fringe([[.022,1.745,.058],[.021,1.709,.125],[.01,1.658,.169],[-.005,1.623,.173],[-.034,1.598,.149]],
        [.002,.008,.006,.003,.0001],shine,dir);
      fringe([[.006,1.73,.079],[-.021,1.686,.156],[-.046,1.649,.165],[-.077,1.629,.148],[-.112,1.634,.123]],
        [.001,.006,.007,.005,.0001],shade,dir);
      fringe([[-.018,1.681,.159],[-.036,1.647,.171],[-.059,1.622,.154],[-.087,1.609,.14]],
        [.002,.004,.003,.0001],shine,dir);
      fringe([[.014,1.678,.157],[.026,1.636,.162],[.02,1.607,.156],[.002,1.589,.145]],
        [.001,.004,.003,.0001],hair,dir);
    }
    if(!look.hat||look.hat==='pins'){
      locks([[-.023,1.734,.034],[.01,1.76,.025],[.048,1.761,.002],[.067,1.75,-.031],[.061,1.73,-.059]],
        [.006,.004,.0024,.001,.0001],hair,.54);
    }
  }
  layer=0;
  if(look.hat==='beret'||look.hat==='lampcap') {
    oval(-.026,1.732,-.006,.165,.058,.154,dye.bits||main,5,20);
    oval(-.043,1.79,0,.014,.013,.014,trim,5);
  } else if(look.hat==='pins'){
    const side=look.fringe==='side'?-1:1;
    for(let i=0;i<2;i++)strand([[side*.065,1.657-i*.016,.152],[side*.086,1.665-i*.016,.144],[side*.106,1.674-i*.016,.125]],[.003,.003,.002],trim,5,6);
  } else if(look.hat==='ribbon'){
    for(const side of [-1,1]){
      strand([[.104,1.673,.107],[.104+side*.028,1.678+side*.012,.109-side*.014],[.104+side*.042,1.68+side*.019,.109-side*.019]],
        [.006,.024,.002],dye.bits||trim,5,9,.5);
      strand([[.104,1.67,.109],[.104+side*.013,1.64,.118-side*.009],[.108+side*.021,1.606,.111-side*.013]],[.005,.009,.005],dye.bits||trim,5,8,.46);
    }
    oval(.104,1.673,.118,.009,.009,.007,trim,5);
  } else if(look.hat){
    for(const s of [1,-1])oval(.098+s*.024,1.67,.106,.031,.027,.014,dye.bits||trim,5);
    oval(.098,1.67,.121,.014,.014,.012,accent,5);
  }
  if(model.extras?.includes('backpack')){
    oval(0,1.176,-.149,.156,.191,.086,legs,2,12);
    oval(0,1.097,-.218,.117,.068,.036,main,2,10);
    for(const s of [-1,1])strand([[s*.109,1.181,.083],[s*.124,1.353,.077],[s*.133,1.396,0],[s*.12,1.23,-.13]],[.018,.02,.019,.016],legs,3,6);
  }
  if(look.hip)oval(.172,.889,.066,.052,.068,.04,dye.bits||shoes,0);
  if(look.back)for(const s of [1,-1]){
    const wing=look.back==='wings';
    strand([[0,1.273,-.12],[s*.135,1.334,-.16],[s*(wing? .45:.24),wing?1.544:1.345,-.208]],[.032,.098,.008],dye.bits||trim,3,10,.3);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(P,3));
  g.setAttribute('color',new T.Float32BufferAttribute(D,3));
  g.setAttribute('skinIndex',new T.Uint16BufferAttribute(B,4));
  g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));
  g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));
  g.setAttribute('brush',new T.Float32BufferAttribute(brush,2));
  g.setAttribute('finish',new T.Float32BufferAttribute(finish,1));
  g.setIndex(I);g.computeVertexNormals();g.computeBoundingSphere();
  // Give fingers room beside the current hem without flaring the elbows.
  g.userData.armSpread=skirt?.232+.43*(ratio('flare')-1):.106;
  return g;
}
