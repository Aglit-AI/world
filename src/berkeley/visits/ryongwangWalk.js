// Taedong west bank. OSM 5950553012 and 5950553022. The upstream
// duplicate pin lacks a matching building. Use the paired riverfront roofs.
// DPR Korea Jan 2023 p108, Stefan Krasowski (31 May 2010) and overhead view.
// Bell height and lip measured in the publication. Other heights estimated.
import {build as timber,anchor as template} from './chongryuPavilion.js';
export const anchor=[348.4,1021.4];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[
    [[351,1028],[355,1018],[346,1015],[342,1024]],
    [[376,994],[390,998],[395,981],[391,980],[392,975],[377,970],[373,980],[380,982]]
  ];
  root.name='평양종 · 련광정';
  // Fit the common painted timber frame to three different bay spans.
  function frame(x,z,yaw,width,depth,height){
    const part=timber(T,coarse);
    const c=Math.cos(yaw),s=Math.sin(yaw),u=Math.cos(part.root.rotation.y),v=Math.sin(part.root.rotation.y);
    part.root.position.set(x,0,z);part.root.rotation.y=yaw;
    part.root.scale.set(width,height,depth);
    root.add(part.root);
    for(const [a,b,w,d,,lo,hi] of part.blocks){
      const e=a-template[0],n=b-template[1],X=(e*u-n*v)*width,Z=(e*v+n*u)*depth;
      blocks.push([x+X*c+Z*s,z-X*s+Z*c,w*width,d*depth,yaw,lo*height,hi*height]);
    }
  }
  frame(382.75,976.92,-.291,1.28,1.03,1.08);
  frame(385.07,989.04,1.28,1.12,1.36,1.02);
  const [x,z]=anchor,yaw=-.365,c=Math.cos(yaw),s=Math.sin(yaw);
  frame(x,z,yaw,.78,1.2,1.47);
  const metal=new T.MeshStandardMaterial({color:0x886139,metalness:.47,roughness:.48});
  const patina=new T.MeshStandardMaterial({color:0x584e35,metalness:.34,roughness:.65});
  const centre=new T.Group();centre.position.set(x,.89,z);centre.rotation.y=yaw;root.add(centre);
  function add(g,m,y){
    const mesh=new T.Mesh(g,m);mesh.position.y=y;mesh.castShadow=!coarse;mesh.receiveShadow=true;centre.add(mesh);return mesh;
  }
  // Hollow lip, raised courses, sloping shoulder and double hanger.
  const profile=[[.706,.09],[.71,.02],[.79,0],[.8,.068],[.772,.14],[.755,.24],
    [.744,.53],[.71,1.12],[.68,1.56],[.663,1.99],[.641,2.17],[.566,2.36],
    [.456,2.48],[.29,2.55],[.15,2.59],[0,2.59],[0,2.47],[.41,2.33],[.55,2.11],[.706,.09]];
  add(new T.LatheGeometry(profile.map(a=>new T.Vector2(...a)),coarse?24:48),metal,0);
  for(const [y,r] of [[.08,.788],[.21,.76],[.4,.749],[.47,.747],[1.29,.70],[1.37,.695],[1.92,.663],[2,.66],[2.14,.646],[2.23,.618]]){
    add(new T.TorusGeometry(r,.017,6,36),patina,y).rotation.x=Math.PI/2;
  }
  for(const sign of [-1,1]){
    const loop=add(new T.TorusGeometry(.217,.069,8,20),patina,2.817);
    loop.position.x=sign*.112;loop.rotation.y=sign*.32;
  }
  add(new T.CylinderGeometry(.055,.055,1.45,8),patina,3.69);
  const detail=[],wood=0x913d2a;
  function bar(a,h,b,w,t,d,col,rotation=yaw){
    detail.push([x+c*a+s*b,h,z-s*a+c*b,w,t,d,col,rotation]);
  }
  bar(0,5.26,0,6.23,.31,.38,0x573427);
  bar(0,5.08,0,.32,.39,.33,0x343532);
  for(const sign of [-1,1]){
    for(const h of [.8,1.39]){
      bar(0,h,sign*3.34,8.32,.105,.13,wood);
      bar(sign*4.14,h,0,.13,.105,6.75,wood);
    }
    for(let i=-11;i<=11;i++)bar(i*.348,1.1,sign*3.34,.064,.55,.064,wood);
    for(let i=-9;i<=9;i++)bar(sign*4.14,1.1,i*.346,.064,.55,.064,wood);
  }
  blocks.push([x,z,8.51,6.8,yaw,-2,4.74]);
  const striker=add(new T.CylinderGeometry(.135,.139,2.4,14),new T.MeshLambertMaterial({color:0x624331}),.65);
  striker.rotation.z=Math.PI/2;striker.position.x=2.12;
  for(const a of [1.45,2.85])bar(a,3.24,0,.035,3.45,.035,0x473c30);
  // Landing and linked garden paths. Keep the street to the west clear.
  const path=(a,b,u,v,w)=>{
    const len=Math.hypot(u-a,v-b);
    detail.push([(a+u)/2,.044,(b+v)/2,len+.08,.077,w,0xc6bba7,-Math.atan2(v-b,u-a)]);
  };
  path(337,1004,361,1011,3.1);path(361,1011,374,980,3.1);
  path(366,999,381,993,2.5);path(361,1011,353,1023,2.2);
  path(374,980,376,974,2.5);
  for(const [a,b,u,v] of [[372,981,389,986],[389,986,386,995],[386,995,372,990]]){
    path(a,b,u,v,1.8);
  }
  // Low east guard on the elevated stone platform and staggered courses.
  for(const [a,b,u,v] of [[394,981,389,998],[389,998,377,994]]){
    const angle=-Math.atan2(v-b,u-a),len=Math.hypot(u-a,v-b),count=Math.ceil(len/2);
    for(let j=0;j<=count;j++){
      const X=a+(u-a)*j/count,Z=b+(v-b)*j/count;
      detail.push([X,.87,Z,.2,1.66,.2,0xad9f88,angle],[X,1.7,Z,.26,.1,.26,0xe6dbbf,angle]);
    }
    for(const h of [1.1,1.55])detail.push([(a+u)/2,h,(b+v)/2,len,.103,.115,0xcabe9e,angle]);
    blocks.push([(a+u)/2,(b+v)/2,len,.25,angle,-4,1.69]);
    for(let j=0;j<10;j++)for(let k=0;k<count;k++){
      const t=(k+.5)/count;
      detail.push([a+(u-a)*t,-.67*j,b+(v-b)*t,len/count-.017,.65,.51,j%2?0x847f72:0x99917f,angle]);
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshLambertMaterial(),detail.length);
  const ob=new T.Object3D();
  detail.forEach(([a,b,d,w,h,l,col,t],i)=>{
    ob.position.set(a,b,d);ob.rotation.y=t;ob.scale.set(w,h,l);ob.updateMatrix();
    mesh.setMatrixAt(i,ob.matrix);mesh.setColorAt(i,new T.Color(col));
  });
  mesh.receiveShadow=true;mesh.castShadow=!coarse;root.add(mesh);
  return {root,blocks,rings};
}

// Mixed tree cover on the north and south approaches in the satellite
// image. Keep the clear axis between the gate, bell and paired roofs.
export const probes=[[354,963],[347,986],[367,1006],[360,1030],[351,1047]];
export function garden(T,ground){
  const root=new T.Group(),wood=[],leaves=[],beds=[];
  let seed=5950553;
  const random=()=>((seed=seed*16807%2147483647)/2147483647);
  const palette=[0x536e36,0x719146,0x759951,0x81994b,0x456a37,0x577e48];
  for(const [x,z,h] of [[357,960,10],[366,957,9],[376,960,12],[385,964,9],[353,971,11],
    [359,969,8],[350,981,10],[347,989,9],[354,998,11],[344,998,7],[367,1005,10],
    [374,1002,9],[361,1018,11],[368,1014,10],[369,1024,9],[360,1033,12],
    [366,1037,8],[352,1038,10],[358,1046,11],[344,1044,9],[335,1042,11],
    [330,1033,8],[335,1014,9],[328,1024,11],[345,1052,8],[325,1049,7]]){
    const y=ground(x,z),r=h*.29;
    wood.push([x,y+h*.29-.32,z,.2,h*.61,.2,0x51412f]);
    for(let j=0;j<7;j++){
      const a=j*2.4+random()*.5,t=j===0?0:r*.78;
      const X=x+t*Math.cos(a),Z=z+t*Math.sin(a);
      leaves.push([X,y+h*(j===0?.86:.58+random()*.21),Z,r*(.58+.29*random()),r*(.87+.39*random()),r*.76,palette[(random()*6)|0]]);
    }
    if(z>1030||x<356||z<972){
      for(let k=0;k<12;k++){
        const a=k*2.4,t=.5+random()*1.86,X=x+Math.cos(a)*t,Z=z+Math.sin(a)*t;
        beds.push([X,ground(X,Z)+.25,Z,.96,.31+random()*.42,.66,palette[(random()*6)|0]]);
      }
    }
  }
  for(const [data,g] of [[wood,new T.CylinderGeometry(.65,1.2,1,8)],[leaves,new T.IcosahedronGeometry(1,1)],[beds,new T.DodecahedronGeometry(1)]]){
    const m=new T.InstancedMesh(g,new T.MeshLambertMaterial(),data.length),o=new T.Object3D();
    data.forEach(([x,y,z,w,h,d,col],i)=>{
      o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.y=i*2.4;o.updateMatrix();
      m.setMatrixAt(i,o.matrix);m.setColorAt(i,new T.Color(col));
    });
    m.receiveShadow=true;root.add(m);
  }
  return root;
}
