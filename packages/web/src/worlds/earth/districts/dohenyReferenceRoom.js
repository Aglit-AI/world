// https://libraries.usc.edu/sites/default/files/2021-09/Doheny%20Memorial%20Library%20self-guided%20tour%20brochure.pdf#page=4
// USC 2021 p4: room placement high confidence. Tile pitch, chair joinery,
// and clearances estimated (low confidence), not surveyed dimensions.
// USC Times reference room. Tour p4, 2017 DML 121 report p50,
// USC Today GR55267. Estimated dimensions in the entrance frame.
import * as T from 'three';
import {G} from '../../../core.js';
import {miniature} from './miniatures.js';
import {t} from '../../../i18n.js';

export function referenceRoom({group,part:solidPart,rooms,doors,features,furniture,landing,wall,aisle,finish}){
  const lining=miniature(),faces=miniature(),components=[];
  // Draw all reference room surfaces in the same lit material. Reuse
  // the arrival builder for the corresponding map and physical solids.
  function part(color,a,h,d,w,t,l,solid=false){
    solidPart(color,a,h,d,w,t,l,solid,lining);
  }
  const front=20.2,end=64,center=-18.3,ceiling=10.5;
  const walnut='#80452b',oak='#ac6732',gold='#cea257',blue='#395066',ivory='#ecdcc1',dark='#544035';
  const name=t('usc.times','Los Angeles Times Reference Room');
  aisle(t('usc.timesPassage','Reference Room entrance'),-20.4,15.2,5,5);
  wall(-20.31,17.7,.18,5);wall(-15.49,17.7,.18,5);
  rooms.push({x:-25.6,z:front,w:14.6,d:end-front,kind:'room',name});
  doors.push([-17.9,15.2,4.64,0],[-17.9,front,3.18,0]);
  const mid=(front+end)/2;
  // Leave the SW and end faces entirely to the recessed exterior shell.
  part(ivory,-11.09,(landing+ceiling)/2,mid,.18,ceiling-landing,end-front,true);
  part(ivory,-22.55,(landing+ceiling)/2,front,6.1,ceiling-landing,.2,true);
  part(ivory,-13.65,(landing+ceiling)/2,front,5.3,ceiling-landing,.2,true);
  for(const s of [-1,1])part(walnut,-17.9+s*1.7,landing+1.8,front,.22,3.6,.5,true);
  part(walnut,-17.9,(ceiling+landing+3.6)/2,front,3.24,ceiling-landing-3.6,.32,true);
  part(gold,-17.9,landing+3.52,front,3.72,.12,.58);
  function box(color,a,h,d,w,t,l){lining.box(color,-d,h,a,l,t,w)}
  box('#e0bf91',center-.17,landing-.07,mid+.17,14.94,.14,end-front+.34);
  part(oak,center-.17,ceiling+.1,mid+.17,14.94,.2,end-front+.34,true);
  // Low stacks stop below the window sills. Keep their collision rectangles
  // in the same room coordinates as the tables and the central aisle.
  const obstacle=(x,z,w,d,h,col)=>{
    part(col,x,landing+h/2,z,w,h,d,true);furniture.push([x,z,w,d]);
  };
  obstacle(center,end-.2,13.2,.4,.68,walnut);
  for(const s of [-1,1]){
    const a=center+s*6.85;
    obstacle(a,mid,.62,end-front-.4,2.34,walnut);
    for(let j=0;j<4;j++)box(oak,a-s*.31,landing+.55*(j+1),mid,.12,.09,end-front-.4);
    for(let j=0;j<24;j++){
      const d=21.2+j*1.81;
      box(oak,a-s*.33,landing+1.14,d,.16,2.28,.08);
      for(let r=0;r<4;r++)box([blue,dark,'#763d36','#49574a'][(r+j)%4],a-s*.32,landing+.26+r*.55,d+.69,.05,.43,1.2);
    }
    for(let j=0;j<9;j++){
      if(s===1&&j<2)continue;
      const d=24.15+j*4.42,x=center+s*3.7;
      const w=4.65;
      furniture.push([x,d,w,2.38]);
      part(oak,x,landing+.78,d,w,.12,1.24,true);
      for(const k of [-1,1]){
        box(walnut,x+k*2,landing+.37,d,.16,.74,1.1);
        for(const offset of [-1.55,0,1.55]){
          part(walnut,x+offset,landing+.45,d+k*.96,.55,.1,.53,true);
          // Rear uprights carry the back. Leave daylight under each seat.
          for(const edge of [-.23,.23]){
            box(walnut,x+offset+edge,landing+.2,d+k*.75,.065,.4,.065);
            box(walnut,x+offset+edge,landing+.2,d+k*1.17,.065,.4,.065);
            box(walnut,x+offset+edge,landing+.735,d+k*1.17,.065,.47,.065);
          }
          box(walnut,x+offset,landing+.84,d+k*1.17,.395,.23,.055);
        }
        part(walnut,x,landing+.655,d+k*.54,3.84,.13,.09,true);
      }
    }
  }
  obstacle(-13.4,25,2.8,7,1.05,oak);
  box(walnut,-13.4,landing+1.08,25,2.98,.1,7.1);
  features.push({id:'usc-doheny-times-desk',kind:'service',name:t('usc.referenceDesk','Reference desk'),
    x:-15.65,z:25,to:[],estimated:true});
  // The ceiling and its hanging lamps follow the same bay rhythm.
  for(let j=0;j<9;j++){
    const d=22.95+4.72*j;
    box(gold,center,ceiling-.15,d-2.32,14.6,.3,.25);
    for(const a of [-23.1,center,-13.5]){
      box(walnut,a,ceiling-.055,d,4.41,.10,4.24);
      box(gold,a,ceiling-.12,d,3.96,.06,3.79);
      box(blue,a,ceiling-.175,d,3.65,.08,3.51);
      lining.box(gold,-d,ceiling-.24,a,1.5,.09,1.5,0,Math.PI/4);
      box(walnut,a,ceiling-.30,d,.76,.12,.76);
    }
    for(const side of [-1,1]){
      const a=center+side*3.82;
      for(const k of [-1,1])box(dark,a+k*.52,8.33,d,.035,3.65,.035);
      box(dark,a,6.51,d,1.95,.11,.13);
      for(const k of [-1,1]){
        const x=a+k*.76;
        box(dark,x,6.46,d,.79,.24,.72);
        box(gold,x,6.31,d,.82,.07,.76);
        faces.box('#fff4d9',-d,6.12,x,.67,.33,.72);
        box(dark,x,5.94,d,.76,.04,.71);
        components.push({id:'usc-doheny/1/reference/lamp-'+j+'-'+side+'-'+k,
          first:components.length*36,count:36,revision:'dml-reference-1',estimated:true,
          glass:null,lightSource:true,light:{kind:'chandelier',groupId:'usc-doheny/1/reference',
            position:[-d,6.12,x],color:'#ffe6b6',control:'room',floorId:'1'}});
      }
    }
  }
  const mesh=lining.mesh(group),lamps=faces.mesh(group);
  const pos=mesh.geometry.attributes.position,uv=[];
  for(let i=0;i<pos.count;i++)uv.push(pos.getX(i),pos.getY(i)+pos.getZ(i));
  mesh.geometry.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  mesh.material.map=finish();
  mesh.userData.glazing={id:'usc-doheny/1/reference/trim',glass:false,lightSource:false};
  lamps.userData.components=components;
  lamps.material.emissive.setHex(0xffe6b6);
  const power={value:1};
  // Evaluate the closest three rows of diffusers. Room-local light
  // cannot leak through unrelated buildings, the courtyard or other levels.
  mesh.material.customProgramCacheKey=()=> 'dml-reference-2';
  mesh.material.onBeforeCompile=shader=>{
    shader.uniforms.dmlPower=power;
    shader.uniforms.dmlFloor={value:landing};
    const vary='varying vec3 dmlP,dmlN;\n';
    shader.vertexShader=vary+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n dmlP=position;dmlN=normal;');
    shader.fragmentShader=vary+'uniform float dmlPower,dmlFloor;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Integrate each checker across the pixel footprint before lighting.
      vec2 tile=dmlP.xz/.74;
      vec2 span=max(fwidth(tile),vec2(.0001));
      if(abs(dmlP.y-dmlFloor)<.005 && dmlN.y>.95){
        vec2 lo=abs(mod(tile-.5*span,2.)-1.);
        vec2 hi=abs(mod(tile+.5*span,2.)-1.);
        vec2 wave=(lo-hi)/span;
        diffuseColor.rgb*=mix(vec3(.28,.17,.14),vec3(1.),clamp(.5-.5*wave.x*wave.y,0.,1.));
        outgoingLight*=mix(vec3(.28,.17,.14),vec3(1.),clamp(.5-.5*wave.x*wave.y,0.,1.));
      }
      float bay=clamp(floor((-dmlP.x-22.95)/4.72+.5),0.,8.);
      float energy=0.;
      for(int row=-1;row<=1;row++){
        float n=bay+float(row);
        if(n<0.||n>8.)continue;
        for(int side=-1;side<=1;side+=2){
          for(int lens=-1;lens<=1;lens+=2){
            vec3 ray=vec3(-22.95-4.72*n,6.12,-18.3+3.82*float(side)+.76*float(lens))-dmlP;
            float r2=max(.1,dot(ray,ray));
            energy+=max(0.,dot(dmlN,ray))*inversesqrt(r2)*3.6/(1.+r2);
          }
        }
      }
      outgoingLight+=diffuseColor.rgb*vec3(1.,.81,.54)*energy*dmlPower;
      #include <opaque_fragment>
    `);
  };
  function update(){
    power.value=.62+.38*T.MathUtils.clamp(G.env?.night??0,0,1);
    lamps.material.emissiveIntensity=power.value;
  }
  update();
  return {update,dispose(){
    for(const ob of [mesh,lamps]){ob.geometry.dispose();ob.material.dispose()}
  }};
}
