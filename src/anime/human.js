// Imported from complete Mazat Sculpt VRMs. Each frame keeps its own mesh,
// rest pose, face and skinning. The only unit conversion is uniform.
import * as T from 'three';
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
export function fitRig(mesh,sk){
  const {bones}=mesh.skeleton,points=rest[mesh.geometry.userData.rig];
  if(mesh.skeleton.userDataRig===points)return;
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
  m.skyNight={value:0};
  m.onBeforeCompile=s=>{
    s.uniforms.aglitNight=m.skyNight;
    s.vertexShader='attribute float fabric; varying float kind; varying vec3 restP; varying vec3 inkN;\n'+s.vertexShader
      .replace('#include <defaultnormal_vertex>','#include <defaultnormal_vertex>\n kind=fabric;restP=position;inkN=transformedNormal;');
    s.fragmentShader='uniform float aglitNight; varying float kind; varying vec3 restP; varying vec3 inkN;\n'+s.fragmentShader
      .replace('#include <map_fragment>', 'if(kind>=0.){\n#include <map_fragment>\n}')
      .replace('#include <opaque_fragment>', `
        vec3 n=normalize(inkN);
        vec3 sun=normalize(vec3(-.43,.62,.79));
        float key=dot(n,sun), edge=abs(n.z);
        float band=.42*smoothstep(-.26,-.22,key)+.58*smoothstep(.11,.15,key);
        vec3 dye=diffuseColor.rgb;
        vec3 value=dye*mix(vec3(.57,.54,.64),vec3(1.05,1.01,1.),band);
        if(kind>.5&&kind<1.5){
          value=dye*mix(vec3(.85,.67,.69),vec3(1.1,1.04,1.01),smoothstep(-.2,-.11,key));
        }else if(kind>1.5&&kind<2.5){
          float strand=dot(n,normalize(vec3(0.,0.,1.)+sun));
          float glow=smoothstep(.91,.968,strand)*(1.-smoothstep(.02,.09,abs(n.y-.46)));
          value*=mix(.65,1.,smoothstep(.0,.26,edge));
          value+=glow*(dye*.42+vec3(.07,.04,.033));
        }else if(kind>2.5){
          value=dye*1.06;
        }
        outgoingLight=value*mix(vec3(1.),vec3(.64,.73,.98),aglitNight);
        #include <opaque_fragment>
      `);
  };
  m.customProgramCacheKey=()=>'aglit-mazat-1';
  return m;
}
export function humanRig(boneNames,tree,model,small){
  const scene=new T.Group(),bones={},nodes=[];
  for(let i=0;i<(small?25:names.length);i++){
    const bone=new T.Bone();bone.name=names[i];bones[bone.name]=bone;
    (nodes[parents[i]]||scene).add(bone);nodes.push(bone);
  }
  const mesh=new T.SkinnedMesh(cutHuman(model,{},small),material());
  mesh.name='Aglit human';mesh.frustumCulled=false;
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
  const key=name+Number(reduced);
  if(cache.has(key))return cache.get(key);
  const [count,indices,short,encoded]=blocks[name],stride=name.endsWith('Face')?30:20;
  const str=atob(encoded),bytes=new Uint8Array(str.length);
  for(let i=0;i<str.length;i++)bytes[i]=str.charCodeAt(i);
  const data=gunzipSync(bytes),low=reduced&&short>0;
  const src=new DataView(data.buffer,data.byteOffset,data.byteLength);
  let idx=new Uint16Array(data.buffer,data.byteOffset+stride*count+(low?indices*2:0),low?short:indices);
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
const coatIds={club:'Bow',blazer:'Tie',field:'Track',varsity:'Track',sailor:'Knit',long:'Tie',puffer:'Hood',robe:'Knit'};
const maleHair=new Set(['sweep','shag','knot','ivy']);
const rgb=c=>new T.Color(c);
function colourTable(model,look){
  const dye=coloursOf(look),outfit=model.outfit||{};
  const skin=look.skin==='peach'?'#f9d9c3':SKIN[look.skin]||model.skin;
  const hair=look.hair==='maroon'?'#923d36':dye.hair||model.hair?.color;
  const main=dye.main||outfit.top,trim=dye.trim||outfit.trim;
  const scarf=look.scarf==='maroon'?'#aa243e':dye.scarf||trim;
  const dyeByRole={face:skin,skin,hair,scalp:hair,brows:hair,eyes:dye.eyes||model.eyes?.color,
    legs:dye.legs||outfit.bottom,shoes:dye.shoes||outfit.boots,
    'Tops-123.0':main,'Tops-123.1':main,'Tops-123.2':dye.accent||'#fff5e7',
    'Tops-123.3':scarf,'Tops-123.4':scarf,
    'Tops-134.0':main,'Tops-134.1':dye.accent||'#fff7ea','Tops-134.2':main,
    'Tops-134.3':main,'Tops-134.4':scarf,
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
  const hair=blocks[cut]&&['bob','braid','twins','sweep','ivy','buns','low','shag','knot','curls','tail','lob','long'].includes(cut)?cut:F?'long':'sweep';
  const outfit=[id+'Face',id+(skirt?'SkinSkirt':'SkinPants'),id+'Cap',hair,id+jacket,id+(skirt?'Skirt':'Pants'),id+(tall?'Boot':'Shoe')];
  const items=outfit.map(n=>piece(n,low));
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
  const white=rgb('#fff3de'),accent=rgb(dye.trim||'#d4a85a'),stocking=rgb(dye.legs||'#282138');
  let i=0,j=0;
  for(const {src,idx,offsets,name,stride} of items){
    const face=stride===30,isHair=name===hair,isCoat=name===id+jacket;
    for(const k of idx)I[j++]=i+k;
    const scale=isHair?units[maleHair.has(hair)?'M':'F']:unit;
    const extent=scale/17400;
    for(const o of offsets){
      const {role,value,kind}=channelsById[src.getUint8(o+13)];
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
        if(['sweep','long','shag'].includes(hair)&&z>.025){
          const front=clamp((z-.025)/.036)*clamp((.116-r)/.043);
          y+=.036*front*band(y,eyes,.098);
        }
        if(z>.026&&y>eyes-.016&&y<eyes+.13){
          const t=band(y,eyes+.047,.077);
          if(look.fringe==='side')x+=.014*t;
          if(look.fringe==='curtain')x+=Math.sin(x*38)*.008*t;
          if(look.fringe==='curl')y+=.008*Math.sin(x*182)*t;
        }
      }else{
        if(isCoat&&['Tops-123.2','Tops-134.1'].includes(role)){
          if(r>.097&&y>1.28&&r<.42)z=points[7].z+(z-points[7].z)*.87;
          if(y<1.22&&jacket==='Tie')colour=channelsById[F?49:27].value;
        }
        const fit=1+waist*.72*band(y,1.09,.19)+hip*.65*band(y,.93,.157);
        x*=fit;z*=fit;
        if(name===id+'Skirt'){
          const fall=clamp((1.08-y)/.26);
          x*=1+flare*fall;z*=1+flare*.76*fall;
          if(lower==='tiers'||coat==='robe')y-=fall*(coat==='robe'?.32:.119);
        }
        if(role==='skin'&&y<.815){
          if(!skirt||look.legwear==='tights'){finish=-1;colour=stocking;}
          else if(look.legwear==='socks'&&y<.5){finish=-1;colour=white;}
        }
        if(name===id+'Pants'&&y<.68){
          const t=clamp((.68-y)/.27);
          const ease=1+t*(tall?-.29:lower==='wide'?.34:0);
          x=side*points[14].x+(x-side*points[14].x)*ease;z*=ease;
        }
        if(name===id+'Boot'&&look.boot==='snow'){
          x=side*points[14].x+(x-side*points[14].x)*1.18;z*=1.18;
        }
        if(isCoat){
          if(jacket==='Knit'&&!skirt&&y<1.24)y-=.185*clamp((1.24-y)/.15);
          if(coat==='long'&&y<1.12){const t=clamp((1.12-y)/.2);x*=1+.26*t;z*=1+.3*t;y-=.27*t;}
          if(r>.15&&y>1.18){
            const wrist=points[9].x,level=points[7].y;
            const full=look.sleeve==='puff'?.35*band(r,.245,.088):
              look.sleeve==='bell'?.51*clamp((r-.39)/.2):look.sleeve==='cuff'?.31*band(r,wrist-.027,.075):0;
            z+=full*(z-points[7].z);y+=full*(y-level);
            if(coat==='varsity'&&r>.19){colour=r>wrist-.057?accent:white;finish=-1;}
          }
        }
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
      i++;
    }
  }
  for(const {g,colour,bone} of extras){
    for(const index of g.index.array)I[j++]=i+index;
    const {position,normal}=g.attributes;
    for(let k=0;k<position.count;k++,i++){
      for(let l=0;l<3;l++){
        P[i*3+l]=position.array[k*3+l];
        N[i*3+l]=Math.round(127*normal.array[k*3+l]);
      }
      colour.toArray(C,i*3);K[i]=-1;B[i*4]=bone;W[i*4]=1;
    }
  }
  const g=new T.BufferGeometry();
  for(const [key,data,size,norm] of [['position',P,3],['normal',N,3,true],['color',C,3],['uv',UV,2,true],
    ['skinIndex',B,4],['skinWeight',W,4],['fabric',K,1]]){
    g.setAttribute(key,new T.BufferAttribute(data,size,norm));
  }
  g.setIndex(new T.BufferAttribute(I,1));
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
    if(look.back){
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
  if(look.hip)jewel(.166,.99,.062,.048,.061,.04,look.hip==='bell'?gold:cloth,0);
  return sections;
}
