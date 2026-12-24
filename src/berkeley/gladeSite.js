// Common footprint for the park activity and the streamed grass mask.
export const factorySite={x:-169,z:-123,yaw:0};
export function factoryGround(x,z){
  const dx=x-factorySite.x,dz=z-factorySite.z;
  return dx*dx+dz*dz<8.4||(dx+4.6)**2+(dz-.2)**2<5.1;
}
