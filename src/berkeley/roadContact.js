// Sample the two triangles actually uploaded for this pavement square.
// Terrain tiles may change before this patch gets its next animation frame.
export function patchHeight(mesh,x,z){
  const {vertices}=mesh.userData,position=mesh.geometry.attributes.position;
  const data=mesh.userData;
  let step=data.fine?.has(12*Math.floor((x-data.x)/10)+Math.floor((z-data.z)/10))||x>=-510&&x<340&&z>=-450&&z<360?2.5:10;
  let dx=Math.floor(x/step)*step,dz=Math.floor(z/step)*step;
  if(x-dx+z-dz>step){dx+=step;dz+=step;step=-step}
  const key=(dx-mesh.userData.x)*64+dz-mesh.userData.z;
  const i=vertices.get(key),j=vertices.get(key+step*64),k=vertices.get(key+step);
  if(i===undefined||j===undefined||k===undefined)return -Infinity;
  const u=(x-dx)/step,v=(z-dz)/step;
  return position.getY(i)*(1-u-v)+position.getY(j)*u+position.getY(k)*v;
}

// Resolve only the level the lane belongs to. Taking the highest surface
// here would put traffic passing under a bridge on top of it.
export function laneHeight(s,deck,ground,x,z){
  if(!deck)return (ground.pavingBase??ground)(x,z)+.082;
  const {start:a,end:b}=deck;
  const [cx,cz,dx,dz]=s;
  const u=Math.max(-.5,Math.min(.5,((x-cx)*dx+(z-cz)*dz)/(dx*dx+dz*dz||1)));
  const bank=(a[3]||0)*(.5-u)+(b[3]||0)*(.5+u);
  return a[0]*(.5-u)+b[0]*(.5+u)+.082+
    (bank?bank*(ground(x,z)-ground(cx+dx*u,cz+dz*u)):0);
}
