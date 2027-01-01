// OpenStreetMap contributors, ways 24025428 and 417682513. Local metres
// from the northeast corner of the student union, parallel to Bancroft.
export const unionX=-141.7,unionZ=292.3,unionYaw=.155;
const c=Math.cos(unionYaw),s=Math.sin(unionYaw);
export const unionSite=(u,v)=>[unionX+c*u+s*v,unionZ-s*u+c*v];
// Metres from the MLK survey anchor. Shared by the ramp and soil cut.
export const garageRamp={west:-141,east:-132,north:56,south:75};
export const unionRim=[[0,0],[-30.6,-.1],[-30.6,-1.4],[-52.2,-1.9],[-51.4,35.9],
  [-54.8,35.9],[-51,51.3],[-40.3,50.8],[-39.9,59.8],[-37.5,67.1],[-23.6,69.8],
  [-8.1,69.7],[-6.8,60.2],[0,60]];
export const eshlemanRim=[[-126.8,53.6],[-126.9,63.4],[-130.9,63.2],[-130.9,70.4],
  [-113.6,69.9],[-113.5,72.1],[-101.3,70.1],[-101,71.9],[-89.5,70.4],[-80.4,69.9],
  [-80.4,71.3],[-60.3,68.3],[-60,51.3],[-70.5,51.8],[-80,50.2],[-93.7,50.1],
  [-103,52],[-120.1,52.3],[-120.1,53.5]];
export function within(ring,x,z,pad=0){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[j],[u,v]=ring[i],dx=u-a,dz=v-b;
    if((b>z)!==(v>z)&&x<a+dx*(z-b)/dz)inside=!inside;
    if(pad>0){
      const t=Math.max(0,Math.min(1,((x-a)*dx+(z-b)*dz)/(dx*dx+dz*dz)));
      if((x-a-t*dx)**2+(z-b-t*dz)**2<=pad*pad)return true;
    }
  }
  return inside;
}
export function lowerSproulBuilding(x,z,pad=0){
  if(x< -262-pad||x> -132+pad||z<292-pad||z>383+pad)return false;
  const u=(x-unionX)*c-(z-unionZ)*s,v=(x-unionX)*s+(z-unionZ)*c;
  return within(unionRim,u,v,pad)||within(eshlemanRim,u,v,pad);
}
