// Richard Morris Hunt's granite pedestal and eleven-point Fort Wood.
// Layers based on NPS dimensions and the visible gallery and quoins in
// the harbour elevation. Individual joints and coves are approximations.
// https://www.nps.gov/stli/learn/historyculture/places_pedestal.htm
import {box as solid} from '../climb/solids.js';
import {libertyFigure} from './libertyFigure.js';
import {fortWood} from './fortWood.js';

export function liberty({x,z},ground,{parent,box,quad,tri},store,offset){
  // New Jersey 2014 lidar. Opposite faces of the pedestal at several
  // heights agree to half a degree. Local +Z faces the harbor.
  const yaw=.575,base=ground(x,z),tau=2*Math.PI;
  const cream='#e2d1b8',stone='#bcae9e',shade='#857970',dark='#554e4e';
  const tones=['#bdb1a0','#afa293','#c7b9a7','#b5ab9e','#cebeab','#bfb0a2'];
  const p=(a,h,b,t=yaw)=>[x+a*Math.cos(t)+b*Math.sin(t),base+h,z+b*Math.cos(t)-a*Math.sin(t)];
  const step=(r,h)=>{
    if(store)store.add(solid(offset.x+x,offset.z+z,r,r,yaw,-Infinity,offset.y+base+h,'wall',{material:'stone'}));
  };
  const ring=(a,h,b,w,r,d,c,t=yaw)=>box(...p(a,h,b,t),w,r,d,t,c);
  // Alternating salient and re-entrant angles. Give each face its own
  // masonry panels, dressed coping and continuous walking surface.
  const lobby=store&&fortWood({parent,store,offset,ground,p,tri,yaw,base});
  const star=[];
  for(let i=0;i<22;i++){
    const angle=(i-1)*tau/22,r=i%2?41:31;
    star.push(p(Math.sin(angle)*r,3.6,Math.cos(angle)*r));
  }
  for(let i=0;i<22;i++){
    let a=star[i],b=star[(i+1)%22];
    if(lobby)lobby.deck(a,b);
    else tri(p(0,3.6,0),a,b,'#c4b6a3');
    // The rear re-entrant angle faces the island approach. Terminate the
    // two wall segments at the actual jambs, including their collision.
    if(lobby&&(i===11||i===12)){
      const apex=star[12],end=i===11?a:b;
      const cut=apex.map((v,k)=>v+(end[k]-v)*1.79/(41*Math.sin(tau/22)));
      if(i===11)b=cut;else a=cut;
    }
    const dx=b[0]-a[0],dz=b[2]-a[2],w=Math.hypot(dx,dz);
    const point=(u,h,v)=>[a[0]+(dx*u-dz*v)/w,base+h,a[2]+(dz*u+dx*v)/w];
    const band=(h,k,r,color)=>quad(point(0,h,r),point(w,h,r),point(w,k,r),point(0,k,r),color);
    band(-5,3.6,0,shade);
    for(let j=0;j<8;j++){
      const h=j*.45-.24;
      for(let f=j%2?-.5:0;f<8;f++){
        const u=w*Math.max(0,f)/8+.02,v=w*Math.min(f+1,8)/8-.02;
        quad(point(u,h,.03),point(v,h,.03),point(v,h+.418,.03),point(u,h+.418,.03),tones[(i+f*2+j*5+3)%6]);
      }
    }
    for(const [h,r,d,c] of [[3.62,.38,.62,cream],[4.16,.75,.4,stone],[4.6,.14,.58,cream]])
      box(...point(w/2,h,0),w+.21,r,d,Math.atan2(-dz,dx),c);
    if(store){
      const [u,,v]=point(w/2,0,0);
      store.add(solid(offset.x+u,offset.z+v,w*.5,.26,-Math.atan2(dz,dx),-Infinity,offset.y+base+4.67,'wall'));
    }
  }
  if(store)store.add(solid(offset.x+x,offset.z+z,41,41,0,-Infinity,base+offset.y+3.6,'roof',{
    footprint:(u,v)=>{
      if(lobby.voidAt(u-offset.x,v-offset.z))return false;
      // Radial distance to the fort wall, interpolated on the current edge.
      const dx=u-offset.x-x,dz=v-offset.z-z;
      const t=((Math.atan2(dx,dz)-yaw)%tau+tau)%tau/(tau/22),i=Math.floor(t);
      const a=i%2?31:41,b=i%2?41:31,f=t-i,theta=tau/22;
      return Math.hypot(dx,dz)<=a*b*Math.sin(theta)/(a*Math.sin(theta*f)+b*Math.sin(theta*(1-f)));
    }
  }));
  // The podium recedes in courses rather than a flat extruded block.
  const levels=[[3.52,7.9,16.6,16.1],[8,10.6,14.5,14],[10.5,14.3,12.5,11.9],[14,27.6,11.65,9.13],
    [27.5,31,9.01,8.8],[31,37.6,7.42,7.42],[37.6,40.7,8.87,9.43],
    [40.7,44.53,7.73,7.51],[44.5,46.94,6.68,6.68]];
  for(const [lo,hi,r,s] of levels)step(r,hi);
  for(let face=0;face<4;face++){
    const t=yaw+face*Math.PI/2,pt=(u,h,v)=>p(u,h,v,t);
    const block=(a,h,d,w,k,q,c)=>ring(a,h,d,w,k,q,c,t);
    for(const [lo,hi,r,s] of levels){
      const rows=Math.ceil((hi-lo)/.67),cols=Math.ceil(r*.85);
      const corner=(i,j)=>{const f=j/rows,d=r+(s-r)*f;return pt(d*(2*i/cols-1),lo+(hi-lo)*f,d)};
      for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
        const c=lo===31?shade:lo===44.5?'#749d91':tones[(j*31+i*5+Math.floor(lo))%6];
        quad(corner(i,j),corner(i+1,j),corner(i+1,j+1),corner(i,j+1),c);
      }
      for(let j=1;j<rows;j++){
        // Shallow bed joints only need the visible face.
        const f=j/rows,d=r+(s-r)*f+.016,y=lo+(hi-lo)*f;
        quad(pt(-d,y-.016,d),pt(d,y-.016,d),pt(d,y+.016,d),pt(-d,y+.016,d),shade);
      }
    }
    for(const [h,r,k,c] of [[8,16.8,.52,cream],[10.5,14.91,.55,stone],[13.9,13.1,.6,shade],[14.55,12.72,.37,cream],[26.7,9.63,.44,shade],[27.25,9.87,.65,cream],[30.6,9.15,.27,cream],[37.63,8.96,.64,shade],[38,9.25,.33,cream],[39.6,9.66,.33,stone],[40.12,9.67,.38,cream],[44.2,7.67,.53,cream]]){
      block(0,h,r-.35,2*r,k,.7,c);
    }
    // Four deeply fluted piers and three shaded openings on every face.
    for(let j=-1;j<=1;j++){
      block(j*3.04,34.25,7.49,2.38,5.91,.2,'#686164');
      block(j*3.04,32.61,7.65,1.03,1.42,.14,dark);
      block(j*3.04,32.65,7.77,.79,1.18,.14,'#738289');
      block(j*3.04,32.63,7.85,.08,1.23,.1,stone);
      block(j*3.04,32.63,7.85,.92,.08,.1,stone);
    }
    for(const a of [-4.56,-1.52,1.52,4.56]){
      block(a,34.22,8.02,1.03,6.33,1.44,stone);
      for(let j=-2;j<=2;j++)block(a+j*.19,34.22,8.76,.116,5.71,.12,cream);
      for(const h of [31.21,37.28])block(a,h,8.14,1.38,.41,1.47,cream);
    }
    for(const s of [-1,1]){
      for(let j=0;j<13;j++)block(s*6.92,31.12+j*.504,8,3.53,.459,1.64,tones[(j*7+4)%6]);
      block(s*6.72,40.9,9,4.87,1.16,.71,stone);
      block(s*6.72,41.55,9.07,5.03,.18,.81,cream);
    }
    block(0,41.22,9.04,8.96,.1,.11,dark);
    for(let j=-11;j<=11;j++)block(j*.39,40.77,9.04,.061,.92,.072,dark);
    block(0,41.69,7.78,1.69,2.3,.17,dark);
    // Lower entry and deep triangular pediment.
    block(0,18.21,11.35,3.83,7.3,.82,dark);
    for(const s of [-1,1])block(2.29*s,18.39,11.47,.76,7.58,.92,cream);
    block(0,22.2,11.47,6.46,.55,1.51,stone);
    tri(pt(-3.33,22.46,12.14),pt(3.33,22.46,12.14),pt(0,24.15,12.14),cream);
    tri(pt(-2.58,22.59,12.17),pt(2.58,22.59,12.17),pt(0,23.82,12.17),shade);
  }
  for(const [lo,hi,r] of levels)ring(0,hi-.16,0,2*r,.32,2*r,lo===44.5?'#719b8a':stone);
  libertyFigure(parent,x,base+46.94,z,yaw);
}
