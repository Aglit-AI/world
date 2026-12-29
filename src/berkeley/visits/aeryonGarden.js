// OSM 9225047572. Stanley, 8 October 2010, Aeryon Hall, Moran Hill,
// Pyongyang (5063173807). Irregular stone edge and clipped shrubs.
// The shore course, rock sizes and planting intervals are estimates.
export const anchor=[423.02,-782.06];
export const edge=[[422.55,-759.33],[426.73,-762.57],[430.9,-770.92],[426.73,-775.1],
 [416.52,-778.35],[413.27,-776.03],[407.24,-769.07],[406.32,-765.82],[406.32,-763.97]];
export function build(T,coarse){
  const root=new T.Group(),blocks=[];
  const shore=edge.map(([x,z])=>new T.Vector2(x,-z));
  const pool=new T.Mesh(new T.ShapeGeometry(new T.Shape(shore)),
    new T.MeshPhongMaterial({color:0x467870,specular:0x9cbca9,shininess:42,side:T.DoubleSide}));
  pool.rotation.x=-Math.PI/2;pool.position.y=.113;root.add(pool);
  let state=922504;
  const rand=()=>((state=state*16807%2147483647)/2147483647);
  const stones=[],plants=[],joints=[];
  for(let i=0;i<edge.length;i++){
    const [x,z]=edge[i],[u,v]=edge[(i+1)%edge.length],len=Math.hypot(u-x,v-z);
    const yaw=-Math.atan2(v-z,u-x),count=Math.ceil(len/.82);
    joints.push([.5*(x+u),.12,.5*(z+v),len+.14,.29,.43,yaw,0x807965]);
    blocks.push([.5*(x+u),.5*(z+v),len+.14,.43,yaw,-.25,.39]);
    for(let k=0;k<count;k++){
      const t=(k+.5)/count;
      stones.push([x+(u-x)*t,.195,z+(v-z)*t,.53+rand()*.09,.205+rand()*.061,
        .34+rand()*.07,yaw+rand()*.24-.12,[0xaca690,0x867d68,0x938f80,0xa29888][k%4]]);
    }
  }
  for(const [x,z,u,v,num,h] of [[432,-771,429,-765,7,1.12],[433,-772,435,-778,6,1.3],
    [403,-765,405,-774,9,1.36],[409,-780,413,-783,6,1.2],[431,-784,436,-782,6,1.26]]){
    for(let j=0;j<num;j++){
      const t=j/num;
      plants.push([x+(u-x)*t,h*.37,z+(v-z)*t,.8+rand()*.28,h*(.6+rand()*.26),
        .83+rand()*.32,rand()*3,[0x42602b,0x456530,0x53743a,0x466b31][j%4]]);
    }
  }
  function batch(rows,geometry){
    const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),rows.length);
    const item=new T.Object3D();
    rows.forEach(([x,y,z,w,h,d,r,col],i)=>{
      item.position.set(x,y,z);item.scale.set(w,h,d);item.rotation.y=r;item.updateMatrix();
      mesh.setMatrixAt(i,item.matrix);mesh.setColorAt(i,new T.Color(col));
    });
    mesh.receiveShadow=true;mesh.castShadow=!coarse;root.add(mesh);
  }
  batch(joints,new T.BoxGeometry());batch(stones,new T.DodecahedronGeometry(1));
  batch(plants,new T.IcosahedronGeometry(1,coarse?0:1));
  return {root,blocks,rings:[]};
}
