import {winding} from './shops.js';
import {box as obstacle,createStore} from '../climb/solids.js';

// Width of the flight, upper apron, step count, tread depth, landing lift.
// The survey includes terrain, but it doesn't resolve individual stone courses.
const plan={
  doe:[18,4.6,11,.48,1.48],wheeler:[30,2.75,9,.49,1.02],
  sproul:[18.5,3.25,12,.52,1.68],bancroft:[6,2.3,6,.42,.66],
  south:[5.1,3.9,12,.39,2.12]
};
export function entranceSteps(list,ground,city,offset,group,box,quad,brass){
  const routes=[],store=offset&&(city.userData.climb??=createStore());
  for(const b of list){
    const spec=b.styleInfo?.spec;
    if(!spec||!plan[spec[0]])continue;
    const [kind,start,end]=spec,[width,apron,count,depth,lift]=plan[kind];
    const r=b.rim[0],[x,z]=r[start],[a,c]=r[end%r.length],length=Math.hypot(a-x,c-z);
    const sign=winding(r),nx=sign*(c-z)/length,nz=sign*(x-a)/length;
    const mx=(a+x)/2,mz=(c+z)/2,angle=Math.atan2(nx,nz),half=width/2;
    const X=(u,v)=>mx+nz*u+nx*v,Z=(u,v)=>mz-nx*u+nz*v;
    const grade=(u,v)=>ground(X(u,v),Z(u,v));
    const landing=grade(0,0)+lift;
    b.landing=landing;
    // Retain the threshold even before this facade streams in. These are
    // modeled portal centers, not measurements of real accessible entrances.
    b.entry={id:'cal-'+kind+'-main',x:mx,z:mz,normal:angle,approach:Math.max(7,apron+count*depth+2),
      side:'Entrance',evidence:'modeled facade',primary:true};
    group(mx,mz);
    const pale='#ede1c9',stone=kind==='south'?'#c39772':'#c2b8aa',metal='#364449';
    function slab(u,v,y,w,h,d,color,solid=false){
      box(X(u,v),y,Z(u,v),w,h,d,angle,color);
      if(solid&&store)store.add(obstacle(offset.x+X(u,v),offset.z+Z(u,v),w/2,d/2,angle,-Infinity,offset.y+y+h/2));
    }
    function lantern(u,v,y){
      slab(u,v,y+.2,.53,.4,.53,metal);
      slab(u,v,y+1.43,.15,2.52,.15,metal,true);
      slab(u,v,y+2.59,.55,.14,.55,metal);
      slab(u,v,y+2.97,.46,.64,.46,brass);
      slab(u,v,y+3.36,.66,.14,.66,metal);
      slab(u,v,y+3.5,.26,.19,.26,metal);
    }
    // South Hall has two flights parallel to the facade, meeting at a balcony.
    const split=kind==='south',run=count*depth;
    const far=split?half+run:apron+run;
    const bottom=split?Math.max(grade(-far,apron*.5),grade(far,apron*.5)):
      Math.max(grade(-half,far),grade(0,far),grade(half,far));
    const rise=(landing-bottom-.04)/count;
    slab(0,apron/2,landing-1.67,width,3.06,apron,stone);
    slab(0,apron/2,landing-.07,width+.04,.14,apron,pale);
    for(let k=0;k<count;k++){
      const v=(k+.5)*depth,y=landing-rise*(k+1);
      if(split){
        for(const side of [-1,1]){
          slab(side*(half+v),apron*.5,y-1.45,depth,2.7,apron,stone);
          slab(side*(half+v),apron*.5,y-.05,depth+.014,.1,apron,pale);
          slab(side*(half+v),apron,y-.74,depth,2.58,.32,stone,true);
          slab(side*(half+v),apron,y+.58,depth,.1,.42,pale);
        }
      }else{
        slab(0,apron+v,y-1.486,width,2.828,depth,stone);
        slab(0,apron+v,y-.036,width,.072,depth+.012,k%2?'#ded4c5':'#e6daca');
        slab(0,apron+v+depth/2,y-.026,width,.074,.053,pale);
        for(const side of [-1,1]){
          const u=side*(half+.22);
          slab(u,apron+v,y-1,.46,2.29,depth,stone,true);
          slab(u,apron+v,y+.185,.52,.08,depth,pale);
          if(kind==='bancroft'){
            if(k%3===0)slab(u,apron+v,y+.6,.076,.98,.076,metal);

          }
        }
      }
    }
    if(kind==='bancroft'){
      for(const side of [-1,1]){
        const u=side*(half+.22);
        const corners=(v,h)=>[[-1,1],[1,1],[1,-1],[-1,-1]].map(([du,dy])=>
          [X(u+du*.05,v),h+dy*.05,Z(u+du*.05,v)]);
        const upper=corners(apron,landing+.99),lower=corners(far,bottom+1.03);
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          quad(upper[j],lower[j],lower[k],upper[k],metal);
        }
        slab(u,far,bottom+.54,.076,1.05,.076,metal);
      }
    }
    if(split){
      for(let j=-6;j<=6;j++)slab(j*.38,apron,landing+.46,.14,.92,.2,stone);
      slab(0,apron,landing+.96,width,.21,.44,pale,true);
    }else for(const side of [-1,1]){
      const u=side*(half+.23);
      slab(u,apron/2,landing-1,.58,2.5,apron,stone,true);
      slab(u,apron/2,landing+.32,.7,.15,apron,pale);
      if(kind==='doe'||kind==='bancroft'){
        lantern(u,apron-.45,landing+.4);
        if(kind==='doe'){
          slab(u,far,bottom-.4,1.14,1.96,1.14,stone,true);
          slab(u,far,bottom+.67,1.32,.18,1.32,pale);
          lantern(u,far,bottom+.76);
          for(let j=0;j<12;j++)slab(side*(half+.8+j*.43),apron,landing-.7,.18,3.05,.25,stone);
          slab(side*(half+3.15),apron,landing+.88,5.75,.21,.55,pale,true);
          slab(side*(half+3.15),apron,landing-1.51,5.75,3.09,.43,stone,true);
        }
      }
    }
    routes.push({mx,mz,nx,nz,half,apron,run,depth,landing,rise,split});
  }
  return (x,z,y,treads)=>{
    for(const s of routes){
      const dx=x-s.mx,dz=z-s.mz;
      if(Math.abs(dx)>22||Math.abs(dz)>22)continue;
      const u=Math.abs(dx*s.nz-dz*s.nx),v=dx*s.nx+dz*s.nz;
      if(v<0||u>s.half+(s.split?s.run:0)||v>s.apron+(s.split?0:s.run))continue;
      const k=Math.max(0,(s.split?u-s.half:v-s.apron)/s.depth);
      return Math.max(y,s.landing-s.rise*(treads?Math.ceil(k):k));
    }
    return y;
  };
}
