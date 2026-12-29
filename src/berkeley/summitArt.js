import * as T from 'three';
import {summits} from './summitSites.js';

// One sculpted model for the mounted work and its Journal miniature.
export function summitFigure(id){
  const site=summits.find(s=>s.id===id);
  if(!site)return null;
  const {design,color,hot}=site,obj=new T.Group(),paints=new Map();
  const ice='#8bdafa',steel='#364259',gold='#ffb94e',snow='#e2faff',stone='#302e39';
  function mesh(geo,c,x,y,z,parent=obj){
    if(!paints.has(c))paints.set(c,new T.MeshStandardMaterial({
      color:c,flatShading:true,metalness:c===steel||c===gold?.55:.08,roughness:.36,
      emissive:c,emissiveIntensity:c===color?(hot?.85:.24):c===ice?.21:.05
    }));
    const m=new T.Mesh(geo,paints.get(c));
    m.position.set(x,y,z);parent.add(m);m.castShadow=true;
    return m;
  }
  const ring=(r,t,c,x,y,z,p)=>mesh(new T.TorusGeometry(r,t,7,36),c,x,y,z,p);
  const rod=(r,h,c,x,y,z,p)=>mesh(new T.CylinderGeometry(r,r,h,10),c,x,y,z,p);
  function shard(x,y,z,h,r,c,lean=0){
    const m=mesh(new T.CylinderGeometry(r*.18,r,h,5),c,x,y+h*.5,z);
    m.rotation.z=lean;m.rotation.y=x*4;
    return m;
  }
  function blade(x,y,z,c,len){
    const m=mesh(new T.OctahedronGeometry(1),c,x,y,z);
    m.scale.set(.085,len,.065);return m;
  }
  function tool(angle){
    const p=new T.Group();obj.add(p);p.position.set(0,.9,.04);p.rotation.z=angle;
    rod(.036,1.28,color,0,0,0,p);
    rod(.048,.32,steel,0,-.43,0,p);
    for(let i=0;i<5;i++)rod(.05,.012,gold,0,-.56+i*.06,0,p);
    const pick=new T.CatmullRomCurve3([[-.29,.62,0],[-.1,.66,0],[.12,.64,0],[.31,.52,0]].map(v=>new T.Vector3(...v)));
    mesh(new T.TubeGeometry(pick,10,.036,6),steel,0,0,0,p);
    mesh(new T.BoxGeometry(.14,.06,.13),steel,-.28,.62,0,p).rotation.z=.17;
    rod(.058,.085,gold,0,.63,0,p).rotation.x=Math.PI/2;
    ring(.08,.015,steel,0,.52,0,p);
  }
  mesh(new T.CylinderGeometry(.47,.69,.63,8),hot?stone:ice,0,-.04,0);
  rod(.475,.075,hot?steel:snow,0,.265,0);
  rod(.48,.025,gold,0,.219,0);
  if(['axe','pair','rope'].includes(design)){
    if(design==='rope'){
      shard(-.22,.19,0,1.18,.24,ice,.17);shard(.23,.2,0,.96,.27,snow,-.16);
    }else{
      tool(design==='pair'?.54:-.22);
      if(design==='pair')tool(-.54);
    }
    for(let i=0;i<6;i++){
      const loop=ring(.25+i*.009,.021,design==='rope'?color:gold,-.065,.64,.22+i*.031);
      loop.scale.set(.78,1.25,1);loop.rotation.z=.18+i*.015;
    }
    mesh(new T.BoxGeometry(.18,.094,.24),steel,0,.99,.303);
    ring(.084,.018,color,.18,.83,.39).scale.y=1.6;
  }else if(hot){
    if(design==='arch'){
      for(let i=0;i<=12;i++){
        const a=i*Math.PI/12;
        mesh(new T.BoxGeometry(.148,.25,.28),i%2?steel:stone,.54*Math.cos(a),.79+.54*Math.sin(a),0).rotation.z=a-Math.PI/2;
      }
      for(const x of [-.54,.54])rod(.15,.54,stone,x,.53,0);
      rod(.012,.32,gold,0,1.14,0);
      blade(0,.82,0,color,.27).scale.x=.16;
    }else{
      for(let i=0;i<11;i++){
        const a=i*2*Math.PI/11,flower=design==='bloom';
        const petal=shard(.36*Math.sin(a),.28,.36*Math.cos(a),flower?.62+i%2*.26:.74+.22*Math.cos(a*3),.123,flower?color:stone);
        petal.rotation.set(flower?.57:.21,a,0,'YXZ');
      }
      mesh(new T.IcosahedronGeometry(.29,1),design==='bloom'?stone:color,0,.87,0);
      if(design==='crown')shard(0,.89,0,.67,.2,color,-.14);
    }
  }else if(design==='peak'){
    for(let i=0;i<4;i++)shard((i-1.5)*.21,.23,0,[.63,1.36,1.05,.78][i],.18,i%2?color:snow,(i-1.5)*.16);
  }else{
    for(const x of [-.39,.39])shard(x,.18,0,.88,.14,ice,-x*.38);
    ring(.45,.048,design==='compass'?gold:snow,0,1,0);
    if(design==='sun')rod(.31,.1,color,0,1,0).rotation.x=Math.PI/2;
    else{
      const n=design==='compass'?2:8;
      for(let i=0;i<n;i++){
        const a=i*Math.PI*2/n+.29;
        blade(-.185*Math.sin(a),1+.185*Math.cos(a),0,i%2?snow:color,.21).rotation.z=a;
      }
      mesh(new T.IcosahedronGeometry(.088),gold,0,1,.065);
    }
  }
  return {obj,free(){
    obj.traverse(o=>o.geometry?.dispose());
    for(const m of paints.values())m.dispose();
  }};
}
