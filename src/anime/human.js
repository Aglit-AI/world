// Imported from complete Mazat Sculpt VRMs. Each frame keeps its own mesh,
// rest pose, face and skinning. The only unit conversion is uniform.
import * as T from 'three';
import { LOOK } from './look/hooks.js';
import { GLSL } from './look/palette.js';
import { rigs, blocks, channels, sheet } from './mazatModels.js';
import { gunzipSync } from './mazatInflate.js';
import { FACES, SKIN, coloursOf } from '../wardrobe/look.js';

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
const smallScreen=globalThis.matchMedia?.('(pointer:coarse)')?.matches;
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
function material(){
  if(!atlas){
    atlas=new T.TextureLoader().load(sheet,()=>{
      for(const done of listeners)done();
      listeners.clear();
    });
    atlas.flipY=false;atlas.colorSpace=T.SRGBColorSpace;
    atlas.minFilter=T.LinearFilter;atlas.generateMipmaps=false;
  }
  const m=new T.MeshLambertMaterial({name:'Aglit cloth',side:T.DoubleSide,vertexColors:true,map:atlas,alphaTest:.42});
  const clock={value:0},reduced=globalThis.matchMedia?.('(prefers-reduced-motion: reduce)');
  m.onBeforeRender=()=>{clock.value=reduced?.matches?0:performance.now()*.001;};
  m.onBeforeCompile=s=>{
    s.uniforms.uLK=LOOK;s.uniforms.particleTime=clock;
    s.vertexShader='uniform float particleTime; attribute float fabric; varying float kind; varying vec3 restP; varying vec3 inkN;\n'+s.vertexShader
      .replace('#include <begin_vertex>',`#include <begin_vertex>
        if(fabric < -1.5) {
          float phase=particleTime*1.65+fabric*3.9;
          transformed+=vec3(.039*sin(phase),.067*cos(phase),.054*sin(phase*.57));
        }`)
      .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n kind=fabric;restP=position;inkN=transformedNormal;');
    s.fragmentShader=GLSL.common+'varying float kind; varying vec3 restP; varying vec3 inkN;\n'+s.fragmentShader
      .replace('#include <shadowmap_pars_fragment>', '#include <shadowmap_pars_fragment>\n#include <shadowmask_pars_fragment>')
      .replace('#include <map_fragment>', 'if(kind>=0.){\n#include <map_fragment>\n}')
      .replace('#include <opaque_fragment>', `
        vec3 n=normalize(inkN);
        vec3 albedo=diffuseColor.rgb;
        float edge=clamp(abs(n.z),0.,1.);
        vec3 light=normalize(vec3(-.43,.62,.79));
        #ifdef USE_FOG
          light=normalize(mat3(viewMatrix)*uLK[4].xyz);
        #endif
        float nl=dot(n,light);
        float band=lkBand(nl,lkFirm(getShadowMask()),.52,.055,0.);
        vec3 shade=lkAutoShade(albedo);
        bool skin=kind>.5 && kind<1.5;
        bool locks=kind>1.5 && kind<2.5;
        if(skin)shade=albedo*vec3(.85,.69,.74);
        if(kind>2.5)shade=albedo*.96;
        if(locks){
          float line=smoothstep(.9,.99,dot(n,normalize(light+vec3(.0,.12,1.15))));
          albedo+=line*(albedo*.33+vec3(.058,.045,.05));
        }
        vec3 result=mix(shade,albedo,band);
        #ifdef USE_FOG
          // Use the exact same time, weather, shadow and palette as the campus.
          result=lkShade(albedo,shade,band);
          float lift=skin?.145:kind>2.5?.34:.06;
          result=mix(result,albedo,lift);
        #endif
        float rim=pow(1.-edge,3.)*smoothstep(-.2,.49,nl);
        outgoingLight=result+vec3(.08,.099,.13)*rim;
        if(kind < -1.5)outgoingLight=albedo*1.36;
        #include <opaque_fragment>
      `);
  };
  m.customProgramCacheKey=()=>'aglit-mazat-3';
  return m;
}
export function humanRig(boneNames,tree,model,small){
  const scene=new T.Group(),bones={},nodes=[];
  for(let i=0;i<(small?25:names.length);i++){
    const bone=new T.Bone();bone.name=names[i];bones[bone.name]=bone;
    (nodes[parents[i]]||scene).add(bone);nodes.push(bone);
  }
  const mesh=new T.SkinnedMesh(cutHuman(model,{},small),material());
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
function piece(name,reduced){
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
const coatIds={cove:'Cove',grove:'Grove',coast:'Coast',bay:'Bay',dawn:'Dawn',fieldday:'FieldDay',studio:'Studio',club:'Bow',blazer:'Tie',field:'Track',varsity:'Track',sailor:'Knit',long:'Tie',puffer:'Hood',robe:'Knit'};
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
    if(tone!==undefined){
      const original=new T.Color(r/255,g/255,b/255).convertSRGBToLinear();
      value.r/=Math.max(.012,original.r);value.g/=Math.max(.012,original.g);value.b/=Math.max(.012,original.b);
    }
    if(role==='eyes'&&tone!==undefined){
      const peak=Math.max(value.r,value.g,value.b);
      value.multiplyScalar(Math.min(1,4/peak));
    }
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
  const low=crowd||detail==='mobile'||(detail==='auto'&&smallScreen);
  const lower=look.lower,coat=look.coat||model.outfit?.style;
  const skirt=lower==='pleats'||lower==='tiers'||(!lower&&(coat==='robe'||coat==='long'||(F&&coat!=='field')));
  const tall=look.boot==='tall'||look.boot==='snow'||(!look.boot&&skirt);
  const jacket=coatIds[coat]||(F?'Bow':'Tie');
  const cut=look.cut||model.hair?.style;
  const hair=blocks[cut]&&['bramble','spikes','wispy','swept','part','fringe','hime','pony','tails','bob','braid','twins','sweep','ivy','buns','low','shag','knot','curls','tail','lob','long'].includes(cut)?cut:F?'long':'sweep';
  const outfit=[id+'Face',id+(skirt?'SkinSkirt':'SkinPants'),id+'Cap',hair,id+jacket,id+(skirt?'Skirt':'Pants'),id+(tall?'Boot':'Shoe')];
  // Keep joined garment boundaries at source resolution. Reducing two
  // adjacent panels independently opens seams when skin weights diverge.
  const items=outfit.map(n=>piece(n,low&&(n===hair||n.endsWith('Face')||n.endsWith('Cap')||n.includes('Skin'))));
  const {channelsById,dye}=colourTable(model,look);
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
  const cheeks=ratio('cheeks')+shape[1]*.35,jaw=ratio('jawWidth')+shape[0]*.33,chin=ratio('chin')+shape[2]*.55;
  const volume=ratio('volume'),length=ratio('hairLength');
  const hairOrigin=rest[maleHair.has(hair)?'M':'F'][5];
  const head=points[5],eyes=points[22].y;
  const bone=i=>crowd&&i>=25?(i<40?9:13):i;
  const lining=rgb(dye.main||model.outfit?.top||'#252344');
  const white=rgb('#fff3de'),accent=rgb(dye.trim||'#d4a85a'),stocking=rgb(dye.legs||'#282138');
  const covered=new Uint8Array(count),overlay=new T.Color();
  let i=0,j=0;
  for(const {src,idx,offsets,name,stride} of items){
    const face=stride===30,isHair=name===hair,isCoat=name===id+jacket;
    const base=i;
    const scale=isHair?units[maleHair.has(hair)?'M':'F']:unit;
    const extent=scale/17400;
    const isSkirt=name===id+'Skirt',isPants=name===id+'Pants',isBoot=name===id+'Boot';
    const liftFringe=isHair&&['sweep','long','shag','wispy','swept','part','bramble','spikes','fringe','bob'].includes(hair);
    for(const o of offsets){
      const slot=src.getUint8(o+13),{role,value,kind}=channelsById[slot];
      let x=src.getInt16(o,true)*extent,y=src.getInt16(o+2,true)*extent+.014*scale,z=src.getInt16(o+4,true)*extent;
      let colour=value,finish=kind;
      const side=Math.sign(x),r=Math.abs(x);
      if(face){
        if(role==='face'&&look.detail&&z>0){
          const lines=look.detail==='lines'||look.detail==='weathered';
          const freckle=look.detail==='freckles'&&r<.061&&r>.017&&band(y,eyes-.028,.009)>0&&Math.cos(x*770+y*584)>.49;
          const mark=look.detail==='beauty'&&Math.hypot(x-.059,y-eyes+.033)<.005;
          const age=lines&&r>.05&&r<.081?Math.pow(Math.max(0,Math.cos((y+r*.22)*580)),2)*band(y,eyes-.019,.025):0;
          if(age||freckle||mark)colour=value.clone().multiplyScalar(mark?.28:freckle?.68:1-age*(look.detail==='lines'?.18:.44));
        }
        const eyeZone=z>0?band(y,eyes+.002,.059)*clamp((r-.004)/.018):0;
        const eyeFix=role==='eyes'||role==='glint'||role==='line'||role==='whites';
        const influence=eyeFix?1:eyeZone;
        x+=side*influence*(space*.046+eyeSize*(r-.042)*.75);
        y+=influence*((eyeSize+open)*(y-eyes)*.72+tilt*(r-.042));
        if(role==='brows')y+=brow*.055;
        const line=band(y,eyes-.06,.028)*band(x,0,.041)*clamp(z/.05);
        x*=1+line*mouth;
        y+=line*smile*(r-.009)*2;
        z+=nose*.031*band(y,eyes-.029,.03)*band(x,0,.024)*clamp(z/.04);
        x*=1+jaw*.56*band(y,eyes-.067,.049)+cheeks*.51*band(y,eyes-.032,.043);
        y-=chin*.06*band(y,eyes-.09,.064);
        for(let a=0;a<morph.length;a++)for(let k=0;k<3;k++)
          morph[a][3*i+k]=src.getInt8(o+20+a*3+k)*scale/2700;
      }else if(isHair){
        // Hair can cross frames. Match it at the exported head pivot.
        x*=1+volume*.36;
        y=head.y+(y-hairOrigin.y)*(1+(y<hairOrigin.y?length*1.8:volume*.23));
        z=head.z+(z-hairOrigin.z)*(1+volume*.38);
        // Lift long front locks clear of the lashes, leaving the crown alone.
        if(liftFringe&&z>.025){
          const front=clamp((z-.025)/.036)*clamp((.116-r)/.043);
          y+=(hair==='swept'?.063:.036)*front*band(y,eyes,.105);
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
          const below=skirt?.86:.205;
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
          x*=1+flare*ease-.124*tuck;
          z*=1+flare*.76*ease-.138*tuck;
          if(lower==='tiers'||coat==='robe')y-=fall*(coat==='robe'?.32:.119);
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
          const ease=1+t*(tall?-.29:lower==='wide'?.34:0);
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
          if(skirt&&!shirt&&jacket!=='Knit'&&y<1.15){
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
      P[3*i]=x;P[3*i+1]=y;P[3*i+2]=z;
      C[3*i]=colour.r;C[3*i+1]=colour.g;C[3*i+2]=colour.b;
      for(let k=0;k<3;k++)N[3*i+k]=src.getInt8(o+10+k);
      UV[2*i]=src.getUint16(o+6,true);UV[2*i+1]=src.getUint16(o+8,true);
      K[i]=finish;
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
        const sideWeight=clamp(.5+x*3.7);
        const follow=hem*(.26+.40*clamp((z+.087)/.165));
        B.set([0,14,18,0],4*i);
        W.set([1-follow,follow*sideWeight,follow*(1-sideWeight),0],4*i);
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
  g.userData.armSpread=(F?.205:.136)+(skirt?.078+.36*flare:0);
  return g;
}
// Accessories are attached in the imported bind space. All dimensions are in
// world metres. They share the avatar draw call, including on mobile.
function accessories(look,dye,model,low){
  const sections=[],gold=rgb(dye.trim||'#edb354'),ink=rgb('#38243a'),cloth=rgb(dye.bits||dye.main||'#343460');
  const hair=rgb(dye.hair||model.hair?.color||'#513536');
  function put(g,colour,bone,x=0,y=0,z=0){
    g.translate(x,y,z); sections.push({g,colour,bone});
  }
  function jewel(x,y,z,w,h,d,c,b=5,tilt=0){
    put(new T.SphereGeometry(1,low?6:10,low?4:6).scale(w,h,d).rotateZ(tilt),c,b,x,y,z);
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
    if(look.back&&look.back!=='pack'){
      const w=look.back==='wings';
      jewel(s*(w?.215:.072),1.32,-.172,w?.089:.054,w?.29:.116,.034,cloth,3,-s*(w?.81:.54));
      if(w)jewel(.166*s,1.15,-.17,.057,.19,.032,gold,3,s*1.2);
    }
    if(look.cape){
      jewel(.062*s,look.cape==='long'?.995:1.189,-.19,.17,look.cape==='long'?.403:.219,.047,cloth,3,s*.117);
    }
    if(look.hat==='ribbon')jewel(.076+.026*s,1.729,.07,.032,.021,.011,cloth,5,s*.54);
  }
  if(look.face==='rounds'||look.face==='halfmoon')jewel(0,1.628,.081,.012,.0025,.0025,ink);
  if(look.face==='petal')pin(.063,1.595,.056,gold);
  if(look.hat==='ribbon')pin(.076,1.729,.08,gold);
  if(look.hat==='pins')for(let j=0;j<2;j++)jewel(.078,1.688+.014*j,.064,.027,.0025,.003,gold,5,.39);
  if(['lampcap','beret'].includes(look.hat)){
    jewel(-.01,1.772,-.023,.138,.061,.138,cloth,5,-.13);
    pin(-.036,1.83,-.025,gold);
    if(look.hat==='lampcap')jewel(0,1.75,.091,.086,.009,.051,cloth);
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
    star(.086,1.699,.086,.033,gold,.25);
    star(.108,1.668,.068,.014,ivory,-.27);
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
      for(let i=k;i<sections.length;i++)sections[i].effect=-2-j;
    }
  }

  return sections;
}
