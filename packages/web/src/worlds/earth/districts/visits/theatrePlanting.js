// Winter imagery gives bed limits and larger crowns. Summer foliage,
// understory density and individual species are estimated.
export function theatrePlanting(T,root,coarse,plan){
  let seed=9174;
  const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const leaves=[],wood=[],needles=[];
  function bush(x,y,z,r){
    leaves.push([x,y+.53*r,z,r,.81*r,r*.84,rand()>.5?0x587b38:0x425e35]);
    if(!coarse)for(let i=0;i<4;i++){
      const a=i*1.57+.2;
      leaves.push([x+.55*r*Math.cos(a),y+r*(.54+.33*rand()),z+.48*r*Math.sin(a),.58*r,.57*r,.54*r,i%2?0x729146:0x63833b]);
    }
  }
  function tree(x,y,z,h,pine){
    wood.push([x,y+.34*h-.27,z,.024*h,h*.68+.58,.024*h,0x675340]);
    if(pine){
      for(let j=0;j<5;j++){
        const r=(.24-.031*j)*h;
        needles.push([x,y+h*(.39+j*.12),z,r,h*.37,r*.96,[0x274e3b,0x335740,0x30593f,0x416746,0x496f48][j]]);
      }
    }else{
      for(let j=0;j<8;j++){
        const r=h*(.19+.06*rand()),a=j*2.4;
        leaves.push([x+.16*h*Math.cos(a),y+h*(.55+.29*rand()),z+.16*h*Math.sin(a),r,1.18*r,r,[0x57793e,0x668742,0x4b733b,0x73934a][j%4]]);
      }
    }
  }
  plan(tree,bush,rand);
  for(const [geometry,rows] of [[new T.IcosahedronGeometry(1,coarse?0:1),leaves],
      [new T.CylinderGeometry(.57,1,1,7),wood],[new T.ConeGeometry(1,1,10),needles]]){
    const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial(),rows.length);
    const obj=new T.Object3D(),tint=new T.Color();
    rows.forEach(([x,y,z,w,h,d,col],i)=>{
      obj.position.set(x,y,z);obj.scale.set(w,h,d);obj.rotation.y=rand()*6.28;
      obj.updateMatrix();mesh.setMatrixAt(i,obj.matrix);mesh.setColorAt(i,tint.setHex(col));
    });
    mesh.castShadow=!coarse;mesh.receiveShadow=true;root.add(mesh);
  }
}
