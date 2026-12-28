// 2480–2482 Bancroft. OpenStreetMap contributors via OpenFreeMap,
// 14/2627/6327, 20261220. The east party wall sets the angle. Use
// the built parcel depth, not the unbuilt rear part of the entitlement.
export const yaw=Math.atan2(5.7,34.9),c=Math.cos(yaw),s=Math.sin(yaw);
export const world=(u,v)=>[-159+c*u+s*v,388.6-s*u+c*v];
export const local=(x,z)=>[(x+159)*c-(z-388.6)*s,(x+159)*s+(z-388.6)*c];
export const width=14.96,length=35.15,retail=7.75,back=21.75;
export const sill=.52,center=-1.25,name='KASH Café',id='berkeley-kash-2482';
export const base=80.4-96;
export const parcel=[[0,0],[-width,0],[-width,length],[0,length]].map(([x,z])=>world(x,z));
export function coversKash(x,z){
  if(x< -175||x> -152||z<388||z>428)return false;
  const [u,v]=local(x,z);
  return u> -width&&u<0&&v>0&&v<length;
}
export function clearKash(x,z){
  if(coversKash(x,z))return true;
  if(x< -176||x> -158||z<385||z>394)return false;
  const [u,v]=local(x,z);
  return u> -retail&&u<0&&v>=-2.4&&v<=.1;
}
export const planSource='https://berkeleyca.gov/sites/default/files/documents/2023-09-21_DRC_Item%20IV.1_2480%20Bancroft_Combined%20Staff%20Report%20and%20Attachments.pdf';

export const addressPoint=[name,...world(center,sill)];
// Do not let the older unaccented tile POI create a second search result
// or attach a proxy storefront to an adjacent property.
export function duplicateKash([label,x,z]){
  return Math.abs(x+162)<10&&Math.abs(z-395)<13&&/^kash caf[eé]$/i.test(label);
}
