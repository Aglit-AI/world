import {canopy} from '../../../wildlife/canopy.js';
// Original specimen geometry shared by the surveyed beds and the Journal.
// The district passes its existing colour batch. No separate objects per bloom.
// Tree ID → reported height, DBH, number of trunks. The layer gives no
// unit metadata. Interpret height as feet and diameter as inches. The art
// uses the inventory snapshot, not extrapolated present-day growth.
const measurements=new Map([
  [1681,[7,2,3]],
  [1682,[6,2,3]],
  [1683,[6,2,3]],
  [1684,[6,2,3]],
  [1700,[5,1,1]],
  [1701,[14,6,1]],
  [1702,[4,1,1]],
  [1703,[5,2,2]],
  [1704,[5,2,2]],
  [1705,[4,2,1]],
  [1706,[6,1,1]],
  [1707,[11,4,1]],
]);
export const treeHeight=id=>measurements.get(id)?.[0]*.3048;
export function gardenForm(id, emit, seed=0) {
  const oak=id==='Cork Oak',magnolia=id==='Magnolia'||id==='Saucer magnolia';
  if(!oak&&!magnolia)return shape(id,emit,seed);
  const number=seed||(oak?1701:1681),spec=measurements.get(number);
  if(!spec)return false;
  canopy(oak?'Quercus suber':'Magnolia × soulangeana',emit,{
    height:treeHeight(number),diameter:spec[1]*.0254,stems:spec[2],seed:number
  },!!seed);
  return true;
}
function shape(id,triangle,seed){
  const tau=Math.PI*2, spin=seed*2.39996;
  function around(p,a,r,h=0) {
    return [p[0]+Math.cos(a)*r,p[1]+h,p[2]+Math.sin(a)*r];
  }
  function stem(a,b,r,t,c,sides=5) {
    const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],d=Math.hypot(dx,dy,dz);
    const m=Math.hypot(dx,dz);
    const ux=m?dz/m:1,uz=m?-dx/m:0;
    const vx=dy*uz/d,vy=(dz*ux-dx*uz)/d,vz=-dy*ux/d;
    const edge=(p,w,k)=>{
      const q=k*tau/sides, u=w*Math.cos(q), v=w*Math.sin(q);
      return [p[0]+ux*u+vx*v,p[1]+vy*v,p[2]+uz*u+vz*v];
    };
    for (let k=0;k<sides;k++) {
      const p=edge(a,r,k),q=edge(a,r,k+1),u=edge(b,t,k),v=edge(b,t,k+1);
      triangle(p,q,u,c); triangle(u,q,v,c);
    }
  }
  function crown(p,r,h,t,c,n=6) {
    const tip=[p[0],p[1]+h,p[2]],root=[p[0],p[1]-h,p[2]];
    const edge=(k,s)=>[p[0]+r*Math.cos(k*tau/n+spin)*s,p[1]+(s===1?-.29:.41)*h,p[2]+t*Math.sin(k*tau/n+spin)*s];
    for(let j=0;j<n;j++){
      const a=edge(j,1),b=edge(j+1,1),u=edge(j,.84),v=edge(j+1,.84);
      triangle(root,a,b,c);triangle(a,u,b,c);triangle(b,u,v,c);triangle(v,u,tip,c);
    }
  }
  // Fold both sides of the blade about a projecting midrib.
  function blade(p,a,r,h,w,c,light=c) {
    const tip=around(p,a,r,h),mid=around(p,a,r*.53,h*.61+.017);
    const l=around(mid,a+Math.PI/2,w,-.018),q=around(mid,a-Math.PI/2,w,-.018);
    triangle(p,mid,l,c);triangle(mid,tip,l,light);
    triangle(q,mid,p,c);triangle(q,tip,mid,light);
  }
  const base=[0,-.09,0];
  if(id==='Manzanita') {
    for(let i=0;i<6;i++){
      const a=spin+i*2.4,p=around(base,a,.21,.36),u=around(p,a+.7,.19,.29+.13*Math.sin(i));
      stem(base,p,.054,.034,0x833c27);stem(p,u,.033,.017,0xa04b32);
      crown(u,.32,.22,.31,i%2?0x618058:0x4d714d);
      for(let j=0;j<7;j++)blade(around(u,j,.18,.12),j,.15,.084,.052,0x809660,0x9baa74);
      for(let j=0;j<3;j++)crown(around(u,a+j*.16,.28,-.095),.027,.043,.027,0xffede1,4);
    }
  } else if(id==='Fortnight Lily'||id==='Yellow fortnight lily') {
    const yellow=id==='Yellow fortnight lily';
    for(let j=-1;j<=1;j++) {
      const p=[j*.29,0,0],b=around(p,j,.045,.62+.062*j);
      for(let k=0;k<14;k++)blade(p,k*2.4+spin,.29,.32+.24*Math.sin(k)**2,.026,0x446a3b,0x82a153);
      stem(p,b,.012,.008,0x5b8743);
      for(let k=0;k<6;k++){
        const u=k*tau/6+j;
        blade(b,u,k%2?.032:.046,.019,.023,yellow?0xeac855:0xdac9f3,yellow?0xffef97:0xfffbeb);
        if(k%2===0)blade(around(b,u,.017,.026),u,.013,.002,.009,yellow?0x662d30:0xeeae35);
      }
    }
  } else return false;
  return true;
}
