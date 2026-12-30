// Mutianyu, west cable-car ridge. Local x east and z south, relative to
// 40.440539 N, 116.560119 E. Footprints and walk geometry adapted from
// © OpenStreetMap contributors, ODbL (ways 515044054/55, 539306268/270/
// 278/280/281, 85322143/45/48). Corners simplified to preserve clear width.
// https://www.openstreetmap.org/copyright
// Official tower notes and close views, cndetailcon1652 through 1658.
// https://www.mutianyugreatwall.com/cndetailcon1106
// https://blog.ipacktravel.com/wp/beijing-see-mutianyu-great-wall-towers-14-to-20/
// The 8 m height includes both merlons. The 4 m width excludes parapets.
// Actual grades follow World terrain. Details between sources are estimates.
import {box as solid} from '../../../mechanics/climb/solids.js';

const pi=Math.PI,sides=[-1,1];
import {forts,paths,links,tower14,gateRun,gateNode,approachPath} from './mutianyuPath.js';
const stone=['#9e9a91','#b0a89a','#98958d','#aba598','#9b9792','#c0b6a3','#b5aa96'];
const brick=['#7f7f7c','#88847d','#90908b','#777a7b','#98938b','#817d76','#8c8980'];
const mortar='#615f5a',slate='#5f6161',shadow='#433f3c',soffit='#655b51';
const ledge='#c8bdab',cap='#d3c8b5',paving='#afab9e',inner='#756d63';

// One owner per tower and per run between consecutive survey cuts.
// Avoid making distant terrain or a retired central cell own the floor.
export function ridgeCells(x,z,key){
  const groups=new Map();
  function group(a,b){
    const k=key(x+a,z+b);
    if(!groups.has(k))groups.set(k,{towers:[],runs:new Map()});
    return groups.get(k);
  }
  forts.forEach(([a,b],i)=>group(a,b).towers.push(i));
  links.forEach((run,i)=>run.forEach(({a,b,c,s,l},k)=>{
    const {runs}=group(a+c*l/2,b+s*l/2);
    if(!runs.has(i))runs.set(i,[]);
    runs.get(i).push(k);
  }));
  // Keep the landing and both flights together, independently of the turn.
  const [a,b]=approachPath[1];
  group(a,b).stairs=true;
  return groups;
}

const height=6.41,half=2.54;
const merlons={12:[5,3],13:[4,3],14:[7,4],15:[4,2],16:[4,3],17:[4,3],18:[5,3]};

export function mutianyu({x,z,preview=false,ridge},ground,{box,quad},store,offset){
  const grade=(a,b)=>ground(x+a,z+b);
  const p=(a,h,b)=>[x+a,h,z+b];
  function collider([a,,b],w,d,yaw,lo,hi,extra){
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,yaw,
      offset.y+lo,offset.y+hi,'wall',{material:'stone',...extra}));
  }
  // A single level floor at each tower and a stepped or pitched deck
  // between them. DEM and mesh heights share the same grade samples.
  const floors=forts.map(([a,b],i)=>grade(a,b)+height+(forts[i][5]==='beacon'?2.4:0));
  if(preview)return tower(tower14);
  if(ridge){
    for(const i of ridge.towers)tower(i);
    for(const [i,parts] of ridge.runs)rampart(i,parts);
    if(ridge.stairs)approach();
  }else{
    for(let i=0;i<forts.length;i++)tower(i);
    for(let i=0;i<paths.length;i++)rampart(i);
    approach();
  }

  function tower(i){
    const [a,b,t,l,w]=forts[i],floor=floors[i],c=Math.cos(t),s=Math.sin(t);
    const number=forts[i][5],main=i===tower14,pavilion=number==='pavilion',beacon=number==='beacon';
    const courses=number===17?26:number===16?27:29;
    const h=pavilion?2.94:courses*.13;
    const point=(u,y,v)=>p(a+u*c-v*s,floor+y,b+u*s+v*c);
    function slab(y,width,height,depth,color){
      box(...point(0,y,0),width,height,depth,-t,color);
    }
    const bottom=Math.min(...sides.flatMap(j=>sides.map(k=>
      grade(a+j*l*.56*c-k*w*.56*s,b+j*l*.56*s+k*w*.56*c))))-floor-1;
    // A padded floor query normally reaches back over a ledge. At an
    // open gate that holds the runner on the tower until a sudden drop
    // partway down the adjoining flight. Keep the pad on real outer edges.
    collider(point(0,0,0),l,w,-t,-Infinity,floor,{project:(m,n,out)=>{
      const dx=m-offset.x-x-a,dz=n-offset.z-z-b;
      const u=out.u=dx*c+dz*s,v=out.v=dz*c-dx*s;
      const du=u-Math.max(-l/2,Math.min(l/2,u)),dv=v-Math.max(-w/2,Math.min(w/2,v));
      out.x=m-du*c+dv*s;out.z=n-du*s-dv*c;
      if(Math.abs(v)<half&&((i>0&&du<-.01)||(i<forts.length-1&&du>.01)))return Infinity;
      return Math.hypot(du,dv);
    }});
    slab(-.38,l+.32,.25,w+.32,slate);
    slab(-.22,l+.58,.13,w+.58,ledge);
    slab(-.08,l+.34,.16,w+.34,paving);
    // The beacon is an open platform. It has no occupied upper room.
    if(!beacon){
      slab(h-.17,l+.04,.34,w+.04,soffit);
      slab(h-.04,l+.31,.19,w+.31,brick[2]);
      slab(h+.11,l+.63,.14,w+.63,ledge);
      slab(h+.24,l+.32,.12,w+.32,paving);
      collider(point(0,0,0),l+.32,w+.32,-t,floor+h-.34,floor+h+.30);
    }
    // Tiled gable, ridge caps and projecting, slightly lifted eaves.
    function gable(y,L,W,rise){
      const tile='#595855';
      for(const d of sides){
        const end=d*L*.5;
        quad(point(end,y,-W/2),point(end,y,W/2),point(end,y+rise,.04),point(end,y+rise,-.04),brick[2]);
        const v=d*(W*.5+.24);
        const surface=(u,k,dh)=>point(u,y+rise*(1-k)+.06*k**4+dh,k*v);
        const e=L/2+.25;
        for(let j=0;j<4;j++){
          const lo=j/4,hi=(j+1)/4;
          quad(surface(-e,lo,0),surface(e,lo,0),surface(e,hi,0),surface(-e,hi,0),tile);
        }
        for(let u=-e;u<e;u+=.215){
          const cap=(x,k)=>surface(x,k,.046);
          quad(cap(u,0),cap(u+.075,0),cap(u+.075,1),cap(u,1),slate);
        }
        box(...point(0,y+.02,v),L+.62,.17,.18,-t,slate);
        box(...point(d*(e-.13),y+rise+.19,0),.24,.44,.33,-t,stone[0]);
      }
      box(...point(0,y+rise+.056,0),L+.74,.24,.29,-t,slate);
    }
    if(pavilion)gable(h+.27,l,w,1.92);
    if(number===12){
      slab(h+1.48,l*.58,2.36,w*.54,brick[2]);
      for(const sign of sides){
        box(...point(sign*(l*.29+.014),h+1.37,0),.05,1.78,.89,-t,inner);
        for(const u of [-1.82,0,1.82]){
          box(...point(u,h+1.67,sign*(w*.27+.014)),.52,.67,.05,-t,soffit);
          box(...point(u,h+1.32,sign*(w*.27+.061)),.68,.08,.17,-t,ledge);
        }
      }
      gable(h+2.66,l*.58,w*.54,1.36);
      collider(point(0,0,0),l*.58,w*.54,-t,floor+h+.3,floor+h+2.66);
    }
    // Small inset boundary tablet on the south interior at 18.
    if(number===18)box(...point(l/2-.886,1.38,1.64),.05,.8,.35,-t,cap);

    // A central guard chamber leaves the side galleries and entrance
    // sightline open. The short wings frame the inner vaulted passage.
    const gallery=main||number===15||number===13||number===12;
    if(gallery)for(const sign of sides){
      slabPier(sign*1.52,4.9,.81);
      for(const end of sides){
        box(...point(end*2.4,1.60,sign*1.52),.65,3.2,1.1,-t,inner);
        collider(point(end*2.4,0,sign*1.52),.65,1.1,-t,floor,floor+3.2);
      }
    }
    if(gallery){
      // The gallery vault spans between the two inner cheeks.
      const vault=(u,k)=>point(u,2.12+1.10*Math.sin(pi*k/14),1.10*Math.cos(pi*k/14));
      for(let k=0;k<14;k++){
        quad(vault(-2.5,k),vault(2.5,k),vault(2.5,k+1),vault(-2.5,k+1),k%3?inner:soffit);
      }
      collider(point(0,2.1,0),5,2.2,-t,floor+2.83,floor+h);
      if(main)for(let row=0;row<12;row++){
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
      if(beacon){
        // Battlements face the outer slopes. No sill across either stair.
        if(!ends){
          band(0,.38,-.22,L,.76,.55,brick[2]);
          band(0,.79,-.22,L+.04,.09,.62,ledge);
          collider(at(0,0,-.22),L,.55,-angle,floor,floor+.835);
          for(let j=-2;j<=2;j++){
            band(j*L/5,1.15,-.22,L/5-.57,.69,.56,brick[1]);
            band(j*L/5,1.52,-.22,L/5-.48,.08,.64,cap);
          }
        }else for(const sign of sides){
          const span=(L-4.1)*.5,mid=sign*(span/2+2.05);
          band(mid,.39,-.2,span,.78,.55,brick[1]);
          band(mid,.81,-.2,span,.1,.64,cap);
          collider(at(mid,0,-.2),span,.55,-angle,floor,floor+.86);
        }
        continue;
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
      const bays=pavilion&&ends?0:1;
      for(let j=-bays;j<=bays;j++){
        const u=L*.306*j,door=ends&&j===0;
        const r=door?(pavilion?.83:.87):Math.min(.52,L*.057);
        const spring=pavilion?1.88:door?1.96:2.05,sill=door?0:.9;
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
      if(pavilion)continue;
      // The game ends at the two outer doorways. A visible timber rail
      // marks each draft limit so neither arch opens onto a sheer drop.
      if(ends&&((i===0&&f===3)||(i===forts.length-1&&f===1))){
        for(const y of [.46,1.01])band(0,y,-.97,1.92,.12,.1,'#795037');
        for(const u of [-.81,.81])band(u,.554,-.97,.12,1.11,.12,'#684832');
        collider(at(0,0,-.97),1.87,.12,-angle,floor,floor+1.07);
      }
      if(ends)band(0,h-.46,.024,.88,.34,.07,cap);
      if(main){
        for(const y of [-.49,h-.214])for(let j=0;j<Math.floor(L/.32);j++)
          box(...at(-L*.5+.18+j*.32,y,.075),.18,.13,.18,pi/4-angle,stone[3]);
      }
      if(f===(Math.cos(t)>Math.sin(t)?0:1)&&number!==13)
        for(const sign of sides)band(sign*L*.22,h+.24,.42,.29,.17,.86,slate);
      const deck=h+.3,N=merlons[number][ends?1:0];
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

  function rampart(index,parts){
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
      let y=hub===null?grade(a,b)+height:floors[hub];
      // Give the open signal platform a stepped approach on both sides.
      if(hub===null&&(index===2||index===3)){
        const [u,v]=forts[3];
        y+=2.4*Math.max(0,1-Math.hypot(a-u,b-v)/23);
      }
      const low=Math.min(grade(a+3.6*nx,b+3.6*nz),grade(a-3.6*nx,b-3.6*nz),y-7.5)-2.5;
      return {a,b,nx,nz,y,low};
    });
    for(const k of parts||run.keys()){
      const A=cuts[k],B=cuts[k+1],{c,s,l}=run[k],rise=B.y-A.y;
      const near=index===gateRun||index===tower14&&k<=2;
      function at(u,d,h){
        const t=u/l;
        return p(A.a+u*c+(A.nx+t*(B.nx-A.nx))*d,A.y+rise*t+h,
          A.b+u*s+(A.nz+t*(B.nz-A.nz))*d);
      }
      // Sample the very same ramp at the nearest point, including grade
      // changes at either end. The stair nosing stays within half a riser.
      function rail(u,v,d,depth,lo,hi){
        const a=at(u,d,0),b=at(v,d,0);
        const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
        const mid=at((u+v)*.5,d,0);
        // Project onto this strip, not the centreline. Its run changes
        // on a mitre. Clamp both ends to the shared landing elevation.
        collider(mid,length+.055,depth,-Math.atan2(dz,dx),Math.min(a[1],b[1])+lo,Math.max(a[1],b[1])+hi,
          {sampleTop:(m,n)=>{
            const f=((m-offset.x-a[0])*dx+(n-offset.z-a[2])*dz)/(length*length);
            return offset.y+a[1]+hi+(b[1]-a[1])*Math.min(1,Math.max(0,f));
          }});
      }
      // Project one continuous walking surface between the actual cut
      // lines. A stack of overlapping rectangular strips held the uphill
      // height past the bend, then dropped the player when its pad expired.
      // v is transverse distance, so each end shifts by v times its skew.
      const aw=c*A.nz-s*A.nx,bw=c*B.nz-s*B.nx;
      const skewA=(c*A.nx+s*A.nz)/aw,skewB=(c*B.nx+s*B.nz)/bw;
      const overhang=half*Math.max(Math.abs(c*A.nx+s*A.nz),Math.abs(c*B.nx+s*B.nz));
      const fraction=(u,v)=>Math.max(0,Math.min(1,(u-v*skewA)/(l+v*(skewB-skewA))));
      collider(at(l/2,0,0),l+2*overhang,2*half,-Math.atan2(s,c),-Infinity,Math.max(A.y,B.y),{
        project(m,n,out){
          const dx=m-offset.x-x-A.a,dz=n-offset.z-z-A.b;
          const u=dx*c+dz*s,v=dz*c-dx*s;
          out.u=u-l/2;out.v=v;out.x=m;out.z=n;
          // Only a centimetre of overlap across a shared seam. Keep
          // the normal lateral collision distance along the stone sides.
          if(Math.abs(v)>half+1||u<v*skewA-.01||u>l+v*skewB+.01)return Infinity;
          const edge=half*(aw+fraction(u,v)*(bw-aw));
          const excess=v-Math.max(-edge,Math.min(edge,v));
          out.x+=s*excess;out.z-=c*excess;
          return Math.abs(excess);
        },
        sampleTop(m,n){
          const dx=m-offset.x-x-A.a,dz=n-offset.z-z-A.b;
          return offset.y+A.y+rise*fraction(dx*c+dz*s,dz*c-dx*s);
        }
      });
      const steps=Math.abs(rise/l)>.095;
      const count=steps?Math.ceil(Math.abs(rise)/.19):Math.ceil(l/1.14);
      for(let j=0;j<count;j++){
        const u=j*l/count,v=(j+1)*l/count,dy=steps?rise/count*.5:0;
        const left=at(u,-half,dy),right=at(u,half,dy);
        quad(left,right,at(v,half,-dy),at(v,-half,-dy),stone[(j+k)%7]);
        if(steps)quad(left,right,at(u,half,-dy),at(u,-half,-dy),slate);
        if(near||steps){
          const end=Math.min(u+.06,v),y=steps?dy-(end-u)*rise/l:0;
          quad(at(u,-half,dy+.013),at(u,half,dy+.013),at(end,half,y+.013),at(end,-half,y+.013),ledge);
        }
      }
      for(const sign of sides){
        const edge=(u,h,d=0)=>at(u,sign*(half-h*.072+d),h);
        const lo=Math.min(A.low-A.y,B.low-B.y);
        quad(edge(0,lo),edge(l,lo),edge(l,0),edge(0,0),mortar);
        const close=near&&l>3;
        const rows=close?17:9;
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
        const gate=index===gateRun&&sign===1;
        const start=gate&&k===gateNode?3.25:0;
        const end=gate&&k===gateNode-1?l-2.42:l;
        rail(start,end,sign*2.27,.54,-.23,.715);
        const side=(u,v,d,y,h,t)=>quad(at(u,sign*d,y),at(v,sign*d,y),at(v,sign*d,h),at(u,sign*d,h),t);
        side(0,l,2.58,-.28,-.17,slate);
        side(0,l,2.61,-.17,.02,ledge);
        side(start,end,half,0,.67,brick[1]);
        side(start,end,2.00,0,.67,inner);
        quad(at(start,1.96*sign,.67),at(end,1.96*sign,.67),at(end,2.58*sign,.67),at(start,2.58*sign,.67),cap);
        // Drain channel and coping along the inward parapet.
        if(sign===1){
          quad(at(start,1.82,.014),at(start,1.97,.014),at(end,1.97,.014),at(end,1.82,.014),slate);
          quad(at(start,1.78,.03),at(start,1.82,.03),at(end,1.82,.03),at(end,1.78,.03),cap);
        }
        const n=Math.max(1,Math.round((end-start)/1.85));
        for(let j=0;j<n;j++){
          const pitch=(end-start)/n,mid=start+(j+.5)*pitch;
          const u=mid-.333*pitch,v=mid+.333*pitch;
          // A through opening with a wider throat on the walkway side.
          // Keep the reveals in the normal stone batch and in daylight.
          const extrados=brick[(j+2*k)%7],inside=brick[(j+2*k+3)%7];
          const out=.092,into=.145;
          for(const d of [half,2]){
            const w=d===half?out:into,color=d===half?extrados:inside;
            side(u,mid-w,d,.67,1.51,color);
            side(mid+w,v,d,.67,1.51,color);
            side(mid-w,mid+w,d,.67,.94,color);
            side(mid-w,mid+w,d,1.23,1.51,color);
          }
          const slot=(side,h,outer)=>at(mid+side*(outer?out:into),sign*(outer?half:2),h);
          for(const d of sides)
            quad(slot(d,.94,false),slot(d,1.23,false),slot(d,1.23,true),slot(d,.94,true),inner);
          for(const h of [.94,1.23])
            quad(slot(-1,h,false),slot(1,h,false),slot(1,h,true),slot(-1,h,true),h===.94?ledge:soffit);
          for(const e of [u,v])quad(at(e,2.00*sign,.67),at(e,2.00*sign,1.51),at(e,half*sign,1.51),at(e,half*sign,.67),slate);
          side(u-.034,v+.034,2.58,1.48,1.59,ledge);
          quad(at(u-.034,1.96*sign,1.59),at(v+.034,1.96*sign,1.59),at(v+.034,2.58*sign,1.59),at(u-.034,2.58*sign,1.59),cap);
          if(near){
            side(mid-.13,mid+.13,2.56,.24,.42,shadow);
            side(u-.034,v+.034,1.96,1.48,1.59,ledge);
          }
        }
      }
    }
  }

  // OSM footway 85322143. Use the very same gate vertex used in the
  // wall cut, then the bend by the pedestrian apron and the lower landing.
  // The first full tread overlaps the opening. The last ends at grade.
  function approach(){
    const [gate,bend,foot]=approachPath;
    const y=grade(...gate)+height,base=grade(...foot);
    const landing=Math.max(grade(...bend)+.32,base+(y-base)*.53);
    // Carry a level landing beyond the outside of the battered wall.
    // Descending at the centreline would bury the top three risers inside
    // the solid deck and leave an unclimbable lip on the return journey.
    const [a,b]=gate,dx=bend[0]-a,dz=bend[1]-b,L=Math.hypot(dx,dz);
    const top=y+.13,angle=-Math.atan2(dz,dx);
    const lip=p(a+2.455*dx/L,top,b+2.455*dz/L);
    box(lip[0],top-.19,lip[2],2.18,.38,2.85,angle,paving);
    // The gate crosses a sloping bend. Start at the ridge elevation
    // under each side of the landing, then ease onto the level top.
    // Reuse the adjacent survey cuts even when their owner cell differs.
    const before=links[gateRun][gateNode-1],after=links[gateRun][gateNode];
    const den=1+before.c*after.c+before.s*after.s;
    const tx=(before.c+after.c)/den,tz=(before.s+after.s)/den;
    const west=(y-height-grade(...paths[gateRun][gateNode-1]))/before.l;
    const east=(grade(...paths[gateRun][gateNode+1])+height-y)/after.l;
    collider(lip,2.18,2.85,angle,-Infinity,top,{sampleTop:(m,n)=>{
      const px=m-offset.x-x-a,pz=n-offset.z-z-b;
      const along=px*tx+pz*tz,d=(px*dx+pz*dz)/L;
      const wall=y+along*(along<0?west:east);
      const t=Math.max(0,Math.min(1,(d-1.365)/1.18));
      return offset.y+wall+(top-wall)*t*t*(3-2*t);
    }});
    flight(gate,bend,top,landing,3.54);
    flight(bend,foot,landing,base,0);
    function flight([a,b],[u,v],high,low,skip){
      const dx=u-a,dz=v-b,L=Math.hypot(dx,dz),c=dx/L,s=dz/L;
      const yaw=-Math.atan2(dz,dx),span=L-skip,rise=high-low;
      const count=Math.max(2,Math.ceil(Math.abs(rise)/.18)+1);
      const step=span/count;
      const at=(d,h,w=0)=>p(a+d*c-s*w,h,b+d*s+c*w);
      // One continuous support per flight. A quadratic run-in over
      // one tread meets the end landings at zero slope. The middle
      // line goes through the visible tread centres in either direction.
      // The two flight axes turn at the bend. Extend only their shared
      // ends to span the outside corner, with no extension past the foot.
      const apron=.15,begin=skip?skip:skip-apron,end=skip?L+apron:L;
      const sampled=(m,n)=>{
        const u=Math.max(0,Math.min(span,(m-offset.x-x-a)*c+(n-offset.z-z-b)*s-skip));
        const v=span-u;
        const run=u<step?u*u/(2*step):v<step?span-step-v*v/(2*step):u-step/2;
        return offset.y+high-rise*run/(span-step);
      };
      collider(at((begin+end)/2,high),end-begin,2.85,yaw,-Infinity,Math.max(high,low),{sampleTop:sampled});
      for(let j=0;j<count;j++){
        const d=skip+step*(j+.5),h=high-rise*j/(count-1);
        // Bury the skirt down to the local slope, even at the upper gate.
        const depth=Math.max(.28,h-grade(a+c*d,b+s*d)+1.32);
        box(...at(d,h-depth/2),step+.014,depth,2.85,yaw,stone[(j+3)%7]);
        for(const side of sides){
          const m=side*1.34;
          box(...at(d,h+.1,m),step+.015,.20,.17,yaw,cap);
        }
      }
      for(const side of sides){
        const m=side*1.34;
        const n=Math.ceil(span/2.6);
        for(let j=0;j<=n;j++){
          const d=skip+span*j/n,h=high-rise*j/n;
          box(...at(d,h+.51,m),.105,.96,.105,yaw,inner);
        }
        const edge=(d,h,r)=>at(d,h,m+r);
        for(const k of [.57,.98]){
          const quadAt=(w,z)=>quad(edge(skip,high+k+w,z),edge(L,low+k+w,z),
            edge(L,low+k+w+.085,z),edge(skip,high+k+w+.085,z),slate);
          quadAt(0,-.052);quadAt(0,.052);
          quad(edge(skip,high+k+.085,-.052),edge(L,low+k+.085,-.052),
            edge(L,low+k+.085,.052),edge(skip,high+k+.085,.052),ledge);
        }
        collider(at(skip+span*.5,high,m),span,.17,yaw,Math.min(high,low),Math.max(high,low)+1.07,
          {sampleTop:(x0,z0)=>offset.y+high+1.07-rise*Math.min(1,Math.max(0,
            ((x0-offset.x-x-a)*c+(z0-offset.z-z-b)*s-skip)/span))});
      }
    }
  }
}
