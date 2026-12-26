// Mutianyu, west cable-car ridge. Local x east and z south, relative to
// 40.440539 N, 116.560119 E. Footprints and walk geometry adapted from
// © OpenStreetMap contributors, ODbL (ways 515044054/55, 539306268/270/
// 278/280/281, 85322143/45/48). Corners simplified to preserve clear width.
// https://www.openstreetmap.org/copyright
// Tower 14: dressed arch, surrounding corridor, stone sills, double cornice,
// 29 brick courses, roof battlements, two south spouts. Other towers use
// their own footprints with estimated elevations and architectural details.
// https://www.mutianyugreatwall.com/cndetailcon1654
// https://www.mutianyugreatwall.com/cndetailcon1528
import {box as solid} from '../climb/solids.js';

const pi=Math.PI,sides=[-1,1];
import {forts,threshold,paths,links} from './mutianyuPath.js';
const stone=['#9e9a91','#b0a89a','#98958d','#aba598','#9b9792','#c0b6a3','#b5aa96'];
const brick=['#7f7f7c','#88847d','#90908b','#777a7b','#98938b','#817d76','#8c8980'];
const mortar='#615f5a',slate='#5f6161',shadow='#433f3c',soffit='#655b51';
const ledge='#c8bdab',cap='#d3c8b5',paving='#afab9e',inner='#756d63';

export function mutianyu({x,z,preview=false},ground,{box,quad},store,offset){
  const grade=(a,b)=>ground(x+a,z+b);
  const p=(a,h,b)=>[x+a,h,z+b];
  function collider([a,,b],w,d,yaw,lo,hi,extra){
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,
      offset.y+lo,offset.y+hi,'wall',{material:'stone',...extra}));
  }
  // A single level floor at each tower and a stepped or pitched deck
  // between them. DEM and mesh heights share the same grade samples.
  const floors=forts.map(([a,b])=>grade(a,b)+6.3);
  if(preview)return tower(2); // Tower 14 alone, without the whole ridge.
  for(let i=0;i<forts.length;i++)tower(i);
  for(let i=0;i<paths.length;i++)rampart(i);

  function tower(i){
    const [a,b,t,l,w]=forts[i],floor=floors[i],c=Math.cos(t),s=Math.sin(t);
    const main=i===2,h=main?3.77:3.56;
    const point=(u,y,v)=>p(a+u*c-v*s,floor+y,b+u*s+v*c);
    function slab(y,width,height,depth,color){
      box(...point(0,y,0),width,height,depth,-t,color);
    }
    const bottom=Math.min(...sides.flatMap(j=>sides.map(k=>
      grade(a+j*l*.56*c-k*w*.56*s,b+j*l*.56*s+k*w*.56*c))))-floor-1;
    collider(point(0,0,0),l,w,-t,-Infinity,floor);
    slab(-.38,l+.32,.25,w+.32,slate);
    slab(-.22,l+.58,.13,w+.58,ledge);
    slab(-.08,l+.34,.16,w+.34,paving);
    slab(h-.17,l+.04,.34,w+.04,soffit);
    slab(h-.04,l+.31,.19,w+.31,brick[2]);
    slab(h+.11,l+.63,.14,w+.63,ledge);
    slab(h+.24,l+.32,.12,w+.32,paving);
    collider(point(0,0,0),l+.32,w+.32,-t,floor+h-.34,floor+h+.30);
    // A central guard chamber leaves the side galleries and entrance
    // sightline open. The short wings frame the inner vaulted passage.
    if(main)for(const sign of sides){
      slabPier(sign*1.52,4.9,.81);
      for(const end of sides)box(...point(end*2.4,1.60,sign*1.52),.65,3.2,1.1,-t,inner);
    }
    if(main){
      // The gallery vault spans between the two inner cheeks.
      const vault=(u,k)=>point(u,2.12+1.10*Math.sin(pi*k/14),1.10*Math.cos(pi*k/14));
      for(let k=0;k<14;k++){
        quad(vault(-2.5,k),vault(2.5,k),vault(2.5,k+1),vault(-2.5,k+1),k%3?inner:soffit);
      }
      collider(point(0,2.1,0),5,2.2,-t,floor+2.83,floor+h);
      for(let row=0;row<12;row++){
        const v=(row-6)*.65;
        for(let j=0;j<9;j++){
          const u=(j-4.5)*1.3;
          quad(point(u,h+.31,v),point(u,h+.31,v+.64),point(u+1.29,h+.31,v+.64),point(u+1.29,h+.31,v),stone[(row+3*j)%7]);
        }
      }
    }
    function slabPier(v,width,depth){
      box(...point(0,h/2,v),width,h,depth,-t,soffit);
      collider(point(0,0,v),width,depth,-t,floor,floor+h);
    }
    for(let f=0;f<4;f++){
      const ends=f%2!==0,L=ends?w:l,D=ends?l:w;
      const angle=t-f*pi/2,dx=Math.cos(angle),dz=Math.sin(angle);
      const at=(u,y,d=0)=>p(a+dx*u-dz*(D/2+d),floor+y,b+dz*u+dx*(D/2+d));
      const band=(u,y,d,len,height,depth,color)=>box(...at(u,y,d),len,height,depth,-angle,color);
      // Flared limestone foot, shadowed mortar beds and long corner stones.
      const out=y=>.04-.092*y;
      const side=(u,y)=>at((L*.5+out(y))*u,y,out(y));
      quad(side(-1,bottom),side(1,bottom),side(1,-.35),side(-1,-.35),mortar);
      const rows=Math.ceil((-bottom-.35)/(main ? .43 : .72));
      for(let j=0;j<rows;j++){
        const y=-.35-(j/rows)*(-bottom-.35);
        const low=y-(-bottom-.35)/rows+.025;
        const n=Math.round(L/(main?1.34:2.1)),len=2/n;
        const q=(u,y)=>at((L*.5+out(y))*u,y,out(y)+.032);
        for(let k=0;k<n+(j%2);k++){
          const u=-1+len*(k-.5*(j%2)),left=Math.max(-1,u+.002),right=Math.min(1,u+len-.002);
          quad(q(left,low),q(right,low),q(right,y),q(left,y),stone[(j*13+k*5+f)%stone.length]);
        }
      }
      // Three genuine openings. The mid-bay on both short sides gives
      // continuous passage along the ridge. Other bays have stone sills.
      const depth=.87;
      function pier(u,len,y0,y1){
        const mid=(y0+y1)*.5;
        band(u,mid,-depth/2,len,y1-y0,depth,inner);
        collider(at(u,0,-depth/2),len,depth,-angle,floor+y0,floor+y1);
        const count=main?Math.round((y1-y0)*29/h):Math.ceil((y1-y0)*2);
        for(let j=0;j<count;j++){
          const step=(y1-y0)/count,y=y0+step*j;
          const n=main?Math.ceil(len/.67):1;
          for(let k=0;k<n;k++){
            const lo=u-len/2+(k===0?0:(k-(j%2)*.38)*len/n)+.008;
            const hi=u-len/2+(k===n-1?len:(k+1-(j%2)*.38)*len/n)-.008;
            quad(at(lo,y,.012),at(hi,y,.012),at(hi,y+step-.012,.012),at(lo,y+step-.012,.012),brick[(j*3+k*5+f)%7]);
          }
        }
      }
      let end=-L/2;
      for(let j=-1;j<=1;j++){
        const u=L*.306*j,door=ends&&j===0;
        const r=door?1.03:Math.min(.55,L*.06),spring=door?1.96:2.05,sill=door?0:.9;
        pier((end+u-r)/2,u-r-end,0,h);
        if(!door){
          pier(u,r*2,0,sill);
          band(u,sill-.07,-.33,2*r+.47,.14,1.25,cap);
        }
        end=u+r;
        const tint=door?ledge:stone[1];
        for(const sign of sides){
          const jamb=u+sign*(r+.102);
          band(jamb,(spring+sill)/2,.065,.204,spring-sill,.16,tint);
          band(jamb,spring-.03,.078,.29,.11,.22,cap);
          band(u+sign*(r-.008),(spring+sill)/2,-depth*.5,.025,spring-sill,depth,soffit);
        }
        const n=main?13:7;
        for(let k=0;k<n;k++){
          const arc=(a,r,d)=>at(u+r*Math.cos(a*pi/n),spring+r*Math.sin(a*pi/n),d);
          const top=a=>at(u+r*Math.cos(a*pi/n),h);
          const inside=a=>at(u+r*Math.cos(a*pi/n),h,-depth);
          quad(arc(k,r,0),arc(k+1,r,0),top(k+1),top(k),brick[(k+f)%7]);
          quad(arc(k,r,-depth),arc(k+1,r,-depth),inside(k+1),inside(k),inner);
          quad(arc(k,r,-depth),arc(k,r,.16),arc(k+1,r,.16),arc(k+1,r,-depth),shadow);
          const crown=k===(n-1)/2,R=r+(crown ? .30 : .21);
          quad(arc(k,r,.16),arc(k+1,r,.16),arc(k+1,R,.16),arc(k,R,.16),crown?cap:stone[(k*3+1)%7]);
          quad(arc(k,R,.16),arc(k+1,R,.16),arc(k+1,R,0),arc(k,R,0),soffit);
          if(main)quad(arc(k,R+.02,.075),arc(k+1,R+.02,.075),arc(k+1,R+.1,.075),arc(k,R+.1,.075),slate);
        }
        collider(at(u,0,-depth/2),2*r,depth,-angle,floor+spring+.68*r,floor+h);
      }
      pier((end+L/2)/2,L/2-end,0,h);
      if(main){
        for(const y of [-.49,h-.214])for(let j=0;j<Math.floor(L/.32);j++)
          box(...at(-L*.5+.18+j*.32,y,.075),.18,.13,.18,pi/4-angle,stone[3]);
        if(f===0)for(const sign of sides)band(sign*2.3,h+.24,.42,.29,.17,.86,slate);
      }
      const deck=h+.3,N=main?(ends?4:7):Math.round(L/1.86);
      band(0,deck+.28,-.16,L,.56,.54,brick[3]);
      band(0,deck+.57,-.16,L+.06,.09,.6,ledge);
      collider(at(0,deck,-.16),L,.54,-angle,floor+deck,floor+deck+1.28);
      for(let j=0;j<N;j++){
        const u=(j-(N-1)/2)*L/N,span=L/N-.56;
        band(u,deck+.97,-.16,span,.75,.56,brick[(j*5+f)%7]);
        band(u,deck+1.37,-.16,span+.09,.095,.66,cap);
        band(u,deck+1,.128,.15,.28,.036,shadow);
        band(u,deck+.29,.121,.20,.13,.04,shadow);
      }
      // Turn the parapet around each corner.
      band(-L*.5+.12,deck+.94,-.11,.55,.78,.57,brick[3]);
      band(-L*.5+.12,deck+1.36,-.11,.61,.11,.63,cap);
    }
  }

  function rampart(index){
    const path=paths[index],run=links[index];
    // Continuous shared mitres on both walls. All stone courses, the
    // pavement and the parapet interpolate the same cross sections.
    const cuts=path.map(([a,b],k)=>{
      const prev=run[k-1]||run[k],next=run[k]||run[k-1];
      const den=1+prev.c*next.c+prev.s*next.s;
      let nx=-(prev.s+next.s)/den,nz=(prev.c+next.c)/den;
      const hub=k===0?index:k===run.length?index+1:null;
      if(hub!==null){
        nx=-Math.sin(forts[hub][2]);
        nz=Math.cos(forts[hub][2]);
      }
      const y=hub===null?grade(a,b)+6.3:floors[hub];
      const low=Math.min(grade(a+3.6*nx,b+3.6*nz),grade(a-3.6*nx,b-3.6*nz),y-7.5)-2.5;
      return {a,b,nx,nz,y,low};
    });
    for(let k=0;k<run.length;k++){
      const A=cuts[k],B=cuts[k+1],{c,s,l}=run[k],rise=B.y-A.y;
      const near=index===1||index===2&&k<=2;
      function at(u,d,h){
        const t=u/l;
        return p(A.a+u*c+(A.nx+t*(B.nx-A.nx))*d,A.y+rise*t+h,
          A.b+u*s+(A.nz+t*(B.nz-A.nz))*d);
      }
      // Sample the very same ramp at the nearest point, including grade
      // changes at either end. The stair nosing stays within half a riser.
      function rail(u,v,d,depth,lo,hi){
        const step=rise/l;
        const a=at(u,d,0),b=at(v,d,0);
        const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
        const mid=at((u+v)*.5,d,0);
        collider(mid,length+.045,depth,-Math.atan2(dz,dx),Math.min(a[1],b[1])+lo,Math.max(a[1],b[1])+hi,
          {sampleTop:(m,n)=>offset.y+mid[1]+hi+
            ((m-offset.x-mid[0])*c+(n-offset.z-mid[2])*s)*step});
      }
      rail(0,l,0,4.32,-Infinity,0);
      const steps=Math.abs(rise/l)>.095;
      const count=steps?Math.ceil(Math.abs(rise)/.19):Math.ceil(l/1.14);
      for(let j=0;j<count;j++){
        const u=j*l/count,v=(j+1)*l/count,dy=steps?rise/count*.5:0;
        const left=at(u,-2.17,dy),right=at(u,2.17,dy);
        quad(left,right,at(v,2.17,-dy),at(v,-2.17,-dy),stone[(j+k)%7]);
        if(steps)quad(left,right,at(u,2.17,-dy),at(u,-2.17,-dy),slate);
        if(near||steps){
          const end=Math.min(u+.06,v),y=steps?dy-(end-u)*rise/l:0;
          quad(at(u,-2.17,dy+.013),at(u,2.17,dy+.013),at(end,2.17,y+.013),at(end,-2.17,y+.013),ledge);
        }
      }
      for(const sign of sides){
        const edge=(u,h,d=0)=>at(u,sign*(2.17-h*.094+d),h);
        const lo=Math.min(A.low-A.y,B.low-B.y);
        quad(edge(0,lo),edge(l,lo),edge(l,0),edge(0,0),mortar);
        const close=near&&l>3;
        const rows=close?15:7;
        for(let j=0;j<rows;j++){
          const y=-j*7.4/rows,h=y-7.4/rows+.028;
          const n=close?Math.ceil(l/1.57):Math.ceil(l/4.8);
          for(let m=0;m<n+j%2;m++){
            const u=Math.max(0,(m-.5*(j%2))*l/n+.018),v=Math.min(l,(m+1-.5*(j%2))*l/n-.018);
            const tint=j<rows/4?brick:stone;
            quad(edge(u,h,.038),edge(v,h,.038),edge(v,y,.038),edge(u,y,.038),tint[(m*3+j*5+k)%7]);
          }
        }
        // The cable-car footway reaches a break in the southern parapet.
        const start=index===1&&sign===1&&k===3?1.9:0;
        const end=index===1&&sign===1&&k===2?l-1.9:l;
        rail(start,end,sign*1.91,.53,-.23,.83);
        const side=(u,v,d,y,h,t)=>quad(at(u,sign*d,y),at(v,sign*d,y),at(v,sign*d,h),at(u,sign*d,h),t);
        side(0,l,2.21,-.28,-.17,slate);
        side(0,l,2.24,-.17,.02,ledge);
        side(start,end,2.17,0,.67,brick[1]);
        side(start,end,1.65,0,.67,inner);
        quad(at(start,1.6*sign,.67),at(end,1.6*sign,.67),at(end,2.22*sign,.67),at(start,2.22*sign,.67),cap);
        const n=Math.max(1,Math.round((end-start)/1.85));
        for(let j=0;j<n;j++){
          const pitch=(end-start)/n,mid=start+(j+.5)*pitch;
          const u=mid-.333*pitch,v=mid+.333*pitch;
          side(u,v,2.17,.67,1.51,brick[(j+2*k)%7]);
          side(u,v,1.65,.67,1.51,brick[(j+2*k+3)%7]);
          for(const e of [u,v])quad(at(e,1.65*sign,.67),at(e,1.65*sign,1.51),at(e,2.17*sign,1.51),at(e,2.17*sign,.67),slate);
          side(u-.034,v+.034,2.21,1.48,1.59,ledge);
          quad(at(u-.034,1.61*sign,1.59),at(v+.034,1.61*sign,1.59),at(v+.034,2.21*sign,1.59),at(u-.034,2.21*sign,1.59),cap);
          side(mid-.09,mid+.09,2.18,.94,1.23,shadow);
          if(near){
            side(mid-.13,mid+.13,2.19,.24,.42,shadow);
            side(mid-.10,mid+.10,1.64,.94,1.23,shadow);
            side(u-.034,v+.034,1.61,1.48,1.59,ledge);
          }
        }
      }
    }
    if(index===1)approach(cuts[3]);
  }

  // A narrow uphill connection to the pedestrian path beside the upper
  // terminal. Each tread ends at the same top as its collision surface.
  function approach({a,b,nx,nz,y}){
    const u=a+2.15*nx,v=b+2.15*nz;
    const dx=-60-u,dz=38-v,L=Math.hypot(dx,dz),c=dx/L,s=dz/L;
    const rise=y-grade(-60,38),steps=Math.max(16,Math.ceil(rise/.19));
    for(let j=0;j<steps;j++){
      const d=L*(j+.5)/steps,h=y-j*rise/steps;
      const point=p(u+d*c,h,v+d*s);
      box(point[0],h-2.1,point[2],L/steps+.025,4.2,2.85,-Math.atan2(s,c),stone[(j+3)%7]);
      collider(point,L/steps+.025,2.85,-Math.atan2(s,c),-Infinity,h);
      for(const side of sides){
        const m=side*1.36;
        box(point[0]-s*m,h+.09,point[2]+c*m,L/steps+.01,.18,.20,-Math.atan2(s,c),cap);
      }
    }
  }
}
