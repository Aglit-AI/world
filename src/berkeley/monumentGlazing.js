import * as T from 'three';

// One pane batch per landmark. Opaque sills and lintels belong to the
// district batch. Leave the view through the opening clear on both sides.
export function glazing(parent){
  const vertices=[];
  function pane(a,b,c,d){vertices.push(...a,...b,...c,...a,...c,...d)}
  function finish(){
    if(!parent||!vertices.length)return;
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geometry.computeVertexNormals();
    const material=new T.MeshLambertMaterial({
      color:'#97b8c8',side:T.DoubleSide,transparent:true,opacity:.23,depthWrite:false
    });
    material.forceSinglePass=true;
    const glass=new T.Mesh(geometry,material);
    glass.name='Observation windows';
    parent.add(glass);
    geometry.addEventListener('dispose',()=>material.dispose());
  }
  return {pane,finish};
}
