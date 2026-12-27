// Metres, bow toward -Z. Batch rigid parts by joint, with colour per vertex.
function assembly(T){
  const parts=[];
  function part(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    g.scale(w,h,d);g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);
    const tint=new T.Color(c),rgb=new T.BufferAttribute(new Float32Array(3*g.attributes.position.count),3);
    for(let i=0;i<rgb.count;i++)rgb.setXYZ(i,tint.r,tint.g,tint.b);
    g.setAttribute('color',rgb);parts.push(g);
  }
  return {
    oval:(...a)=>part(new T.SphereGeometry(1,24,14),...a),
    box:(...a)=>part(new T.BoxGeometry(),...a),
    rim:(...a)=>part(new T.TorusGeometry(1,.095,8,28),...a),
    mesh(){
      const geometry=new T.BufferGeometry(),indices=[];
      const count=parts.reduce((n,p)=>n+p.attributes.position.count,0);
      for(const name of ['position','normal','color']){
        const buffer=new Float32Array(count*3);
        let offset=0;
        for(const part of parts){
          const {array}=part.attributes[name];buffer.set(array,offset);offset+=array.length;
        }
        geometry.setAttribute(name,new T.BufferAttribute(buffer,3));
      }
      let base=0;
      for(const part of parts){
        for(const index of part.index.array)indices.push(index+base);
        base+=part.attributes.position.count;
      }
      geometry.setIndex(indices);
      for(const p of parts)p.dispose();
      return new T.Mesh(geometry,new T.MeshPhongMaterial({vertexColors:true,shininess:42}));
    }
  };
}

// A two-seat observation sub, 4.6 m long and about 2.6 m wide, with twin
// ducted propellers, skids, a pressure dome, ballast pods and a hatch.
export function submarine(T){
  const hull=assembly(T),yellow=0xffb429,steel=0x304658,trim=0xdaf1ee,glass=0x124358;
  hull.oval(yellow,0,0,.05,1,.99,1.95);
  hull.oval(steel,0,-.47,.18,.91,.61,1.73);
  hull.oval(glass,0,.04,-1.22,.92,.91,1.04);
  hull.rim(steel,0,.04,-1.26,.94,.94,.87);
  hull.rim(trim,0,.04,-1.37,.905,.905,.65);
  for(const z of [-.76,.61])hull.rim(steel,0,0,z,.955,.95,.37);
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6;
    hull.oval(trim,.46*Math.cos(a),.06+.46*Math.sin(a),1.98,.036,.036,.037);
  }
  hull.oval(steel,0,.94,-.15,.49,.14,.49);
  hull.oval(yellow,0,1.02,-.15,.42,.1,.42);
  hull.rim(trim,0,1.11,-.15,.18,.18,.18,Math.PI/2);
  hull.box(steel,0,.84,.98,.075,.89,.075);
  hull.oval(0xff6b37,0,1.3,.98,.085,.1,.085);
  hull.oval(steel,0,.06,1.85,.51,.51,.32);
  hull.rim(yellow,0,.06,2.04,.39,.39,.6);
  const fans=[];
  for(const side of [-1,1]){
    const x=side*.94;
    hull.oval(yellow,x,-.27,0,.32,.33,1.62);
    hull.oval(steel,x,-.27,1.35,.34,.34,.55);
    hull.rim(trim,x,-.27,1.82,.325,.325,.8);
    hull.box(steel,x*.84,-1.08,0,.12,.12,3.51);
    for(const z of [-1,1])hull.box(steel,x*.84,-.77,z,.1,.6,.12);
    hull.oval(trim,x,-.24,-1.54,.19,.19,.15);
    hull.oval(steel,side*.91,.25,.08,.106,.33,.33);
    hull.oval(glass,side*.97,.25,.08,.08,.255,.255);
    hull.box(trim,x,.065,.12,.09,.09,1.67);
    const fan=assembly(T);
    for(let j=0;j<3;j++){
      const a=j*2*Math.PI/3;
      fan.oval(0xa0b4b8,.14*Math.cos(a),.14*Math.sin(a),0,.14,.052,.026,0,.16,a);
    }
    fan.oval(yellow,0,0,0,.07,.07,.05);
    const blade=fan.mesh();blade.position.set(x,-.27,1.92);fans.push(blade);
  }
  const body=hull.mesh();body.add(...fans);
  return {body,spin(dt,speed){fans[0].rotation.z+=dt*speed;fans[1].rotation.z-=dt*speed}};
}

import {marineSculpt} from '../../wildlife/marineSculpt.js';
import {greenTurtle} from '../../wildlife/greenTurtle.js';

// Use the Animals catalogue meshes. Animate in the vertex shader so fins
// and flukes bend continuously without a skeleton or extra draw calls.
export function companion(T,kind){
  const turtle=kind==='turtle';
  const row=turtle?[39659,'Chelonia mydas','Green Sea Turtle','Tortuga verde']:
    [41482,'Tursiops truncatus','Common Bottlenose Dolphin','Delfín mular'];
  const xyz=[],rgb=[],color=new T.Color();
  function tri(a,b,c,tint){
    xyz.push(...a,...b,...c);color.setHex(tint);
    for(let i=0;i<3;i++)rgb.push(color.r,color.g,color.b);
  }
  if(turtle)greenTurtle(tri);else marineSculpt(row,tri);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(xyz,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.computeVertexNormals();geometry.computeBoundingBox();
  geometry.translate(0,-(geometry.boundingBox.min.y+geometry.boundingBox.max.y)/2,0);
  const beat={value:0};
  const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
  material.customProgramCacheKey=()=>kind;
  material.onBeforeCompile=shader=>{
    shader.uniforms.beat=beat;
    shader.vertexShader='uniform float beat;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n'+(turtle?
        'transformed.y+=beat*.31*smoothstep(.31,.9,abs(position.z));':
        'transformed.y+=beat*.34*smoothstep(.03,1.4,-position.x);'));
  };
  const body=new T.Group(),model=new T.Mesh(geometry,material);
  model.rotation.y=Math.PI/2;body.add(model);
  body.name=row[1];
  return {body,row,follow(time){
    beat.value=Math.sin(time*(turtle?2.1:3.4));
    body.rotation.x=beat.value*.065;
  }};
}

// A fantasy mount, never a recordable wildlife encounter. Keep the seat
// centred on the swimmer and the flukes behind the rider.
export function dolphinCat(T){
  const pet=companion(T,'dolphin'),body=pet.body;
  body.name='dolphin_cat';
  const coat=0x247b97,cream=0xffefd2,ink=0x142942,coral=0xff968a,gold=0xffc451;
  const colors=body.children[0].geometry.attributes.color,tint=new T.Color();
  for(let i=0;i<colors.count;i++){
    tint.fromBufferAttribute(colors,i);
    const c=tint.getHex();
    tint.setHex(c===0x495d69?coat:c===0x82969f?0x51c5cb:c===0xd1d9d8?cream:c);
    colors.setXYZ(i,tint.r,tint.g,tint.b);
  }
  body.children[0].position.z=.47;
  const a=assembly(T);
  a.oval(coat,0,.06,-.55,.37,.34,.38);
  a.oval(cream,0,-.01,-.72,.325,.244,.257);
  for(const s of [-1,1]){
    a.oval(coat,s*.242,.333,-.52,.115,.235,.097,-.19,0,-s*.33);
    a.oval(coral,s*.247,.354,-.595,.068,.15,.045,-.19,0,-s*.33);
    a.oval(ink,s*.16,.079,-.915,.046,.071,.032,0,-s*.4);
    a.oval(0xffffff,s*.165,.105,-.943,.014,.018,.012);
    a.oval(cream,s*.071,-.026,-.952,.092,.068,.065);
    for(const sign of [-1,1])a.box(ink,s*.268,-.037,-.956,.28,.011,.012,0,s*.17,s*sign*.14);
  }
  a.oval(coral,0,.009,-1.017,.043,.028,.021);
  a.oval(0x51365b,0,.137,0,.267,.105,.23);
  a.oval(0x763958,0,.23,0,.29,.075,.26);
  a.rim(gold,0,.025,-.286,.287,.294,.287);
  body.add(a.mesh());
  return {body,follow(time,speed){
    pet.follow(time*(1+Math.min(1,speed/16)));
    body.rotation.x*=.4;
  }};
}
