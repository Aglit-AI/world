// Ecliptic J2000 elements from JPL SBDB to equatorial J2000 in AU.
const rad=Math.PI/180,eps=23.439291111*rad;
const sin=Math.sin,cos=Math.cos;
function basis(x,y,z){
  return [x,y*cos(eps)-z*sin(eps),y*sin(eps)+z*cos(eps)];
}
export function elements([code,name,epoch,e,a,i,node,w,M,n,diameter]){
  i*=rad;node*=rad;w*=rad;
  const c=cos(node),s=sin(node),u=cos(w),v=sin(w),h=cos(i),k=sin(i);
  const P=basis(c*u-s*v*h,s*u+c*v*h,v*k).map(x=>x*a);
  const Q=basis(-c*v-s*u*h,-s*v+c*u*h,u*k).map(x=>x*a*Math.sqrt(1-e*e));
  function anomaly(jd){
    const m=((M+n*(jd-epoch))%360)*rad;
    let E=e<.8?m:Math.sign(m)*Math.PI;
    for(let j=0;j<15;j++){
      const step=(E-e*sin(E)-m)/(1-e*cos(E));
      E-=step;
      if(Math.abs(step)<1e-12)break;
    }
    return E;
  }
  const E=anomaly(epoch),d=n*rad/(1-e*cos(E));
  const initial=[epoch,...P.map((p,j)=>p*(cos(E)-e)+Q[j]*sin(E)),...P.map((p,j)=>d*(-p*sin(E)+Q[j]*cos(E)))];
  const point=[0,0,0];
  function position(jd){
    const E=anomaly(jd),x=cos(E)-e,y=sin(E);
    for(let j=0;j<3;j++)point[j]=P[j]*x+Q[j]*y;
    return point;
  }
  return {name:name?code+' '+name:code,diameter,initial,position};
}
