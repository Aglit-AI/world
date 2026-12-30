// Estimated attachment for a documented interior panel. Keep the
// diffuser, metal surround and two drops independently addressable.
export function panelMount({T,parent,point,yaw,id,width,depth,thickness,ceiling}){
  const geo=new T.BoxGeometry(),metal=new T.MeshLambertMaterial({color:'#796e5c'});
  const mesh=new T.InstancedMesh(geo,metal,3),pose=new T.Object3D();
  mesh.name=id+' · panel hardware';
  mesh.position.set(...point);mesh.rotation.y=yaw;
  const lower=thickness/2,upper=lower+.065;
  const drop=ceiling-point[1]-upper;
  mesh.userData.components=['housing','leftDrop','rightDrop'].map((part,i)=>{
    const side=i===1?-1:1;
    if(i===0){
      pose.position.set(0,(lower+upper)/2,0);
      pose.scale.set(width+.085,upper-lower,depth+.085);
    }else{
      pose.position.set(side*width*.36,upper+drop/2,0);
      pose.scale.set(.025,drop,.025);
    }
    pose.updateMatrix();mesh.setMatrixAt(i,pose.matrix);
    return {id:id+'/'+part,glass:false,lightSource:false};
  });
  mesh.addEventListener('dispose',()=>{geo.dispose();metal.dispose()});
  parent.add(mesh);
}
