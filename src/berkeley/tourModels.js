import * as T from 'three';

// Batch rigid pieces per moving assembly. No geometry is retained off site.
export function parts(parent){
  const sets=new Map(),obj=new T.Object3D();
  function add(kind,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
    obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.set(rx,ry,rz);
    obj.updateMatrix();
    if(!sets.has(kind))sets.set(kind,[]);
    sets.get(kind).push([c,obj.matrix.clone()]);
  }
  function rod(c,a,b,r){
    const u=new T.Vector3(...a),v=new T.Vector3(...b),delta=v.clone().sub(u);
    if(delta.lengthSq()<1e-8)return;
    const rot=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.clone().normalize()));
    add('tube',c,...u.lerp(v,.5).toArray(),r,delta.length(),r,rot.x,rot.y,rot.z);
  }
  function finish(){
    for(const [kind,rows] of sets){
      const geo=kind==='box'?new T.BoxGeometry():kind==='tube'?new T.CylinderGeometry(1,1,1,10):
        kind==='rock'?new T.DodecahedronGeometry(1,0):new T.SphereGeometry(1,14,10);
      const mat=kind==='light'?new T.MeshBasicMaterial():new T.MeshStandardMaterial({roughness:.82});
      const mesh=new T.InstancedMesh(geo,mat,rows.length);
      rows.forEach(([c,m],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(c))});
      mesh.castShadow=mesh.receiveShadow=kind!=='light';
      parent.add(mesh);
    }
    sets.clear();
  }
  return {box:add.bind(null,'box'),oval:add.bind(null,'oval'),rock:add.bind(null,'rock'),light:add.bind(null,'light'),rod,finish};
}
const red=0xcd4026,ink=0x222c32,cream=0xffe7b7,gold=0xffba37,wood=0x92532e,blue=0x137e98;
export function balloon(g,color=red){
  const {rod,oval,box,finish}=parts(g);
  box(wood,0,0,0,1.72,.11,1.45);
  for(const s of [-1,1]){
    for(let i=0;i<9;i++){
      box(i%2?0xa16331:0xc78f45,0,.06+i*.096,s*.69,1.72,.089,.084);
      box(i%2?0xc08743:0xab7138,s*.81,.06+i*.096,0,.083,.089,1.4);
    }
    for(const q of [-1,1])rod(ink,[s*.8,.8,q*.68],[s*1.76,5.6,q*1.5],.034);
  }
  box(ink,0,2.45,0,1.1,.22,.65);
  for(let i=0;i<20;i++){
    const a=i*Math.PI/10;
    oval(i%4===0?cream:i%4===2?gold:color,3.75*Math.sin(a),11,3.75*Math.cos(a),1.05,7.4,2.05,0,a);
  }
  oval(color,0,11,0,5.3,7.8,5.3);finish();
}
export function vehicle(g,type){
  if(type==='balloon')return balloon(g);
  const {rod,box,oval,finish}=parts(g);
  if(type==='buggy'||type==='safari'){
    const safari=type==='safari',paint=safari?0x778052:gold;
    box(ink,0,-.06,0,1.52,.24,3.15);
    box(paint,0,.21,1.12,1.68,.56,1.1);
    box(paint,0,.23,-1.22,1.68,.69,.84);
    box(ink,0,.23,1.69,.91,.31,.06);
    box(wood,0,.38,0,.8,.14,.66);
    for(const s of [-1,1]){
      box(paint,s*.81,.16,0,.13,.44,2.65);
      oval(cream,s*.61,.31,1.69,.144,.144,.055);
      for(const d of [-1,1]){
        rod(ink,[s*.68,.22,d*.88],[s*.68,1.87,d*.64],.043);
        rod(ink,[s*.73,-.13,d*1.1],[s*1.14,-.13,d*1.1],.39);
        rod(0xbbbbb4,[s*1.14,-.13,d*1.1],[s*1.16,-.13,d*1.1],.205);
      }
      rod(ink,[s*.68,1.87,-.64],[s*.68,1.87,.64],.046);
      rod(ink,[-.68,1.87,s*.64],[.68,1.87,s*.64],.045);
    }
    if(safari)box(0xc6ad77,0,1.94,0,1.74,.11,1.99);
  }else if(type==='board'){
    for(const side of [-1,1]){
      box(ink,0,.065,.31*side,.38,.04,.21,0,.23*side);
      for(const b of [-1,1])box(gold,b*.16,.12,.31*side,.035,.11,.12);
    }
    box(red,0,0,0,.41,.065,1.67);
    for(const s of [-1,1])oval(gold,0,.026,s*.81,.205,.07,.24);
  }else if(type==='sled'){
    for(const s of [-1,1]){
      box(wood,s*.37,-.17,0,.086,.1,2.8);
      rod(wood,[s*.37,-.17,1.39],[s*.37,.28,1.8],.044);
      rod(wood,[s*.37,-.18,-.76],[s*.37,.95,-.95],.043);
      rod(red,[s*.35,.11,1.1],[s*.6,.33,5.6],.02);
    }
    box(wood,0,0,0,.86,.15,1.94);box(red,0,.29,.75,.68,.45,.7);
  }else if(type==='zip'){
    for(const s of [-1,1])rod(ink,[.36*s,.83,0],[0,2.25,0],.026);
    box(red,0,2.21,0,.19,.21,.34);box(ink,0,.4,0,.56,.13,.44);
  }else if(type==='silfra'){
    rod(blue,[.18,1.32,0],[.18,1.92,-.15],.024);
    oval(gold,.18,1.94,-.15,.04,.08,.04);
  }else{
    const festive=type==='canal';
    box(festive?blue:0x355c51,0,0,0,1.87,.19,5.7);
    for(let i=-6;i<=6;i++)box(wood,0,.1,i*.41,1.78,.04,.383);
    for(const s of [-1,1]){
      box(festive?red:wood,.91*s,.19,0,.13,.49,5.75);
      box(gold,.91*s,.46,0,.16,.065,5.79);
      box(wood,0,.39,s*1.28,1.77,.12,.4);
      if(festive)for(const q of [-1,1])rod(blue,[s*.85,.25,q*1.5],[s*.85,2.25,q*1.5],.05);
    }
    if(festive)for(let i=-8;i<=8;i++){
      box(i%2?gold:red,i*.116,2.35-i*i*.002,0,.12,.09,3.51);
      const a=i*.17;
      oval([red,gold,0xd42e87,cream][(i+8)%4],1.07*Math.sin(a),.53+1.55*Math.cos(a),2.31,.15,.17,.11);
    }
  }
  finish();
}

export function animals(group,kind){
  const {rod,box,oval,rock,finish}=parts(group);
  if(kind==='penguin'){
    oval(ink,0,.34,0,.162,.29,.185);
    oval(0xfffaf0,0,.32,.074,.142,.254,.157);
    oval(ink,0,.619,.052,.124,.134,.14);
    oval(ink,0,.607,.222,.051,.04,.117);
    for(const s of [-1,1]){
      oval(ink,.17*s,.355,0,.034,.186,.069,.25,0,.27*s);
      oval(cream,.106*s,.623,.067,.025,.076,.087);
      oval(ink,.122*s,.64,.099,.018,.034,.049);
      oval(0xd89282,.132*s,.668,.108,.012,.012,.028);
      oval(ink,.074*s,.024,.106,.059,.026,.108);
      oval(ink,.096*s,.406,.183,.019,.091,.017,0,0,.22*s);
    }
    oval(ink,0,.475,.194,.105,.019,.019);
  }else{
    const dog=kind==='husky',giraffe=kind==='giraffe',elephant=kind==='elephant';
    const coat=dog?0x687584:elephant?0x777676:giraffe?0xe8b663:0xc48a43;
    const y=dog?.49:giraffe?2.42:elephant?1.78:.86;
    const r=dog?.19:giraffe?.49:elephant?.98:.32;
    const z=dog?.47:giraffe?1.52:elephant?1.37:1.04;
    const h=giraffe?4.5:y+r*.65;
    oval(coat,0,y,0,r,r*1.09,z);
    rod(coat,[0,y,.56*z],[0,h,z],r*.66);
    oval(coat,0,h,z,r*.78,r*.86,r);
    if(giraffe||dog||!elephant)oval(dog?cream:coat,0,h-r*.23,z+r*.74,r*.54,r*.49,r*.88);
    if(!dog&&!giraffe&&!elephant)oval(0x734227,0,h-.04,z-.18,.42,.48,.31);
    for(const s of [-1,1]){
      for(const d of [-1,1]){
        if(dog){
          const limb=new T.Group();
          limb.position.set(s*.108,.42,d*.296);group.add(limb);
          const leg=parts(limb);
          leg.oval(coat,0,-.064,0,.066,.156,.081);
          leg.rod(cream,[0,-.14,0],[0,-.38,d*.044],.034);
          leg.oval(cream,0,-.38,d*.044+.028,.052,.047,.089);
          leg.finish();
          (group.userData.legs??=[]).push([limb,s*d]);
          continue;
        }
        const leg=r*(elephant?.234:.197);
        rod(coat,[s*r*.56,y,z*.62*d],[s*r*.59,.063,z*.71*d],leg);
        oval(dog?cream:ink,s*r*.59,.05,z*.71*d,leg*1.21,.069,leg*1.66);
      }
      oval(ink,r*.52*s,h+.16*r,z+.73*r,.036,.035,.033);
      if(elephant){
        oval(coat,s*.78,h,z-.15,.6,.938,.22);
        rod(cream,[s*.31,h-.32,z+.55],[s*.39,h-.62,z+1.21],.073);
        rod(cream,[s*.39,h-.62,z+1.21],[s*.42,h-.57,z+1.48],.038);
      }
      else rock(coat,s*r*.6,h+r*.78,z,r*.29,r*.45,r*.27);
      if(dog){
        oval(cream,s*.061,h,z+.119,.068,.078,.065);
        rod(red,[s*.135,y+.155,.21],[s*.18,y-.091,.11],.028);
      }
      if(giraffe){
        rod(wood,[s*.125,h+.32,z],[s*.15,h+.57,z],.042);
        for(let j=0;j<8;j++){
          oval(wood,s*.32,2.67+j*.216,.91+j*.079,.061,.098,.09);
          oval(wood,s*.47,y+.13*Math.sin(j*3),-.81+j*.224,.057,.142,.093);
        }
      }
    }
    if(elephant){
      rod(coat,[0,h,z+.64],[0,.55,z+1.04],.201);
      rod(coat,[0,.56,z+1.04],[0,.39,z+1.46],.139);
    }else{
      rod(coat,[0,y,-z*.8],[0,y+(dog?.4:-.42),-z*1.37],dog?.065:.03);
      oval(ink,0,h-.14*r,z+1.57*r,r*.28,r*.17,r*.16);
    }
  }
  finish();
}
