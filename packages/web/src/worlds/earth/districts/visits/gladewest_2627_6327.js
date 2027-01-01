// EFTO-4220 · original Berkeley campus, model 11/39. Call once per roof.
// https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/18/101233/42044
// Inferred from the aerial: ridge glazing extent, pane divisions and finish.
// Haviland's hidden north end is deliberately omitted. No changes to solids.
import {surveyRoof} from '../../../../buildings/architecture/roofs/surveyRoof.js';

const sites=[
  ['C V Starr East Asian Library',-220.9,-164.2,56.8,-16.4,-12,12,1.64,16],
  ['Haviland Hall',-286,-185.9,15.8,50.7,-1,14,3.2,10]
];

export function gladeWestRoof(b,{quad}){
  const site=sites.find(([name,x,z])=>b.name===name&&b.x===x&&b.z===z);
  if(!site)return false;
  const [,,,dx,dz,start,end,w,count]=site;
  const len=Math.hypot(dx,dz),u=dx/len,v=dz/len;
  const {height}=surveyRoof(b);
  const point=(s,t,h)=>{
    const x=b.x+u*s-v*t,z=b.z+v*s+u*t;
    return [x,height(x,z)+h,z];
  };
  // Small facets follow the surveyed pitch, including the hip transitions.
  const strip=(a,c,t,r,h,color)=>{
    const steps=Math.ceil((c-a)/.42);
    for(let j=0;j<steps;j++){
      const l=a+(c-a)*j/steps,m=a+(c-a)*(j+1)/steps;
      quad(point(l,t,h),point(l,r,h),point(m,r,h),point(m,t,h),color);
    }
  };
  const bronze=0x554e43;
  for(let k=0;k<count;k++){
    const a=start+(end-start)*k/count,c=start+(end-start)*(k+1)/count;
    for(let j=-6;j<6;j++){
      const t=w*j/6,r=w*(j+1)/6;
      strip(a,a+.075,t,r,.089,bronze);
      strip(a+.075,c,t,r,.062,j<0?0x70908c:0xa2bbb1);
      if(k===count-1)strip(c,c+.075,t,r,.089,bronze);
    }
  }
  for(const t of [-w,0,w])strip(start,end,t-.065,t+.065,.108,bronze);
  return true;
}
