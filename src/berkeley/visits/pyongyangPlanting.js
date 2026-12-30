// Visual candidates only. Never use candidate as a discovery or a survey ID.
// Korea April 2023 pp126–127, Moran Hill park inventory, KCTV 14 Nov 2025.
// Preserve existing placement randomness independently of the model detail.
import {seasonMonth} from '../calendar.js';
const turn=2.399963,phase=(x,z)=>Math.abs(Math.sin(x*4.23+z*17.17)*7561)%1;
export function slope(x,z,k){
  const pick=phase(x,z);
  if(k.kind==='pine_b'){
    const korean=pick<.32;
    return {...k,candidate:korean?'Pinus koraiensis':'Pinus densiflora',
      leaf_cycle:'evergreen',drawPine:redPine,phase:pick*6.28};
  }
  // Silk tree has a much flatter, more open crown than painted maple.
  const silk=pick<.28;
  return {...k,kind:silk?'tree_round_a':'tree_round_b',label:undefined,
    candidate:silk?'Albizia julibrissin':'Acer pictum subsp. mono',
    leaf_cycle:'deciduous',spread:k.spread*(silk?1:.94),
    rise:k.rise*(silk?.84:1.12),tint:silk?'#78a14c':'#59843d'};
}
export function bank(x,z,height){
  const clipped=Math.hypot(x-573,z+1033)<40;
  return {kind:'shrub',height:clipped?height*.84:height,
    candidate:clipped?'Buxus sinica var. insularis':'Rhododendron mucronulatum',
    hedge:clipped,leaf_cycle:clipped?'evergreen':'deciduous'};
}
function redPine(x,y,z,tri,trunk,k){
  const h=k.height,a=k.phase,tall=k.candidate==='Pinus koraiensis';
  const p=(b,r,v)=>[x+h*r*Math.cos(b),y+h*v,z+h*r*Math.sin(b)];
  const spine=v=>p(a,tall?0:.052*Math.sin(5*v)*v,v);
  const levels=tall?[0,.36,.54,.7,.84,.95]:[0,.46,.61,.72,.83,.94];
  function limb(u,v,w,col){
    const dx=v[0]-u[0],dz=v[2]-u[2],b=Math.atan2(dz,dx);
    const point=(j,r)=>[j[0]-r*Math.sin(b),j[1],j[2]+r*Math.cos(b)];
    const s=point(u,w),t=point(u,-w),mid=[u[0]+w*Math.cos(b),u[1]-w,u[2]+w*Math.sin(b)];
    tri(s,t,v,col);tri(t,mid,v,col);tri(mid,s,v,col);
  }
  trunk?.(x,y,z,.019*h,h,'Pine','tree');
  for(let i=1;i<levels.length;i++){
    const v=levels[i],u=levels[i-1],c=spine(v);
    // Tapered shaft, with a continuous cross-section at every joint.
    const edge=(q,j)=>{const r=.018*h*(1-q*.86),b=j*Math.PI/2,t=spine(q);return [t[0]+r*Math.cos(b),t[1],t[2]+r*Math.sin(b)]};
    for(let j=0;j<4;j++){
      const col=tall||i<2?'#624939':'#9b573b';
      tri(edge(u,j),edge(v,j),edge(v,j+1),col);tri(edge(u,j),edge(v,j+1),edge(u,j+1),col);
    }
    for(let j=0;j<2;j++){
      const b=a+i*turn+j*3.14,r=(tall?.17:.21)*(1-v*.71),t=p(b,r,v+.008);
      limb(c,t,.007*h,'#72503b');
      const peak=p(b,r,v+(tall?.088:.056)),base=p(b,r,v-.04);
      const tip=l=>[t[0]+h*r*.86*Math.cos(l*1.257),t[1],t[2]+h*r*.86*Math.sin(l*1.257)];
      for(let l=0;l<5;l++){
        tri(tip(l),peak,tip(l+1),l%2?'#427247':'#386842');
        tri(tip(l+1),base,tip(l),'#264e36');
      }
    }
  }
}

// Island alleys use clipped Korean box, Chinese juniper and Japanese zelkova.
// Preserve the original planting stream and consume detail entropy separately.
export function islandPlanting(T,root,coarse,plan){
  let seed=9174;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const limbs=[],box=[],juniper=[],zelkova=[];
  function bush(x,y,z,r){
    const dark=rand()>.5;
    box.push([x,y+.47*r,z,r,.65*r,r*.84,dark?0x486831:0x395a2d]);
    if(!coarse)for(let i=0;i<4;i++){
      const a=i*1.57+.2;
      box.push([x+.51*r*Math.cos(a),y+r*(.53+.14*rand()),z+.43*r*Math.sin(a),.52*r,.49*r,.49*r,i%2?0x567d36:0x4d7332]);
    }
  }
  function tree(x,y,z,h,spire){
    const v=new T.Vector3(x,y,z),stem=v.clone();stem.y+=h*(spire?.81:.34);
    limbs.push([v,stem,h*(spire?.013:.022)]);
    const a=phase(x,z)*6.28;
    if(spire){
      for(let i=0;i<7;i++){
        const b=a+i*turn,r=i?.087*h:0,H=h*(i?.59+.13*Math.sin(b):.91);
        juniper.push([x+r*Math.cos(b),y+.09*h+H/2,z+r*Math.sin(b),.092*h,H,.083*h,i%2?0x355942:0x416c4b]);
      }
    }else for(let i=0;i<8;i++){
      const b=a+i*turn,r=h*(.13+.05*rand()),q=h*(.66+.17*rand());
      const end=new T.Vector3(x+r*Math.cos(b),y+q,z+r*Math.sin(b));
      limbs.push([stem,end,h*.008]);
      zelkova.push([end.x,end.y,end.z,r*1.12,.19*h,r,0x628747]);
    }
  }
  plan(tree,bush,rand);
  const obj=new T.Object3D(),up=new T.Vector3(0,1,0),color=new T.Color();
  let branches;
  for(const rows of [limbs,box,juniper,zelkova]){
    if(!rows.length)continue;
    const geometry=rows===limbs?new T.CylinderGeometry(.37,1,1,6):
      rows===juniper?new T.CylinderGeometry(.17,1,1,7):new T.IcosahedronGeometry(1,coarse?0:1);
    const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),rows.length);
    rows.forEach((row,i)=>{
      let tint=0x695443;
      if(rows===limbs){
        const [p,q,r]=row,d=q.clone().sub(p);
        obj.position.lerpVectors(p,q,.5);obj.scale.set(r,d.length(),r);
        obj.quaternion.setFromUnitVectors(up,d.normalize());
      }else{
        const [x,y,z,w,h,d,col]=row;
        obj.position.set(x,y,z);obj.rotation.set(0,i*turn,0);obj.scale.set(w,h,d);tint=col;
      }
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,color.setHex(tint));
    });
    if(rows===limbs)branches=mesh;
    if(rows===zelkova){
      let month;
      branches.onBeforeRender=()=>{
        if(month===seasonMonth)return;
        month=seasonMonth;mesh.count=month===12||month<4?0:rows.length;
        mesh.material.color.setHex(month>=10?0xff993f:month===4?0xd6ff99:0xffffff);
      };
      branches.onBeforeRender();
    }
    mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  }
}
