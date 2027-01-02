// North side of Parker. OSM ways, Google aerial and March 2025 Street View
// 37.86288,-122.261712 looking 352°. Rear windows, heights and planting inferred.
import {installed,replaceDefault} from '../outline.js';
import {box as climbBox,createStore} from '../../climb/solids.js';

const lots=[
 [819915006,[[2980,2806],[2998,2804],[2992,2769],[2974,2772]]],
 [819914940,[[3005,2803],[3021,2800],[3016,2771],[3018,2770],[3017,2762],[2996,2765],[2997,2773],[3000,2773]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins] of lots){
  const spanish=pins.length===8, matches=[];
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.92));
   if(r.every(Boolean)&&new Set(r).size===pins.length)matches.push({cell,h,r});
  }
  if(matches.length!==1)continue;
  const {cell,h,r}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor authored protected'.split(' ').some(k=>h[k]))continue;
  const [X,Z]=r[0], W=Math.hypot(r[1][0]-X,r[1][1]-Z);
  const D=Math.hypot(r.at(-1)[0]-X,r.at(-1)[1]-Z);
  const angle=Math.atan2(X-r.at(-1)[0],Z-r.at(-1)[1]),c=Math.cos(angle),s=Math.sin(angle);
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(X-x)*s+(Z-z)*c];
  const E=spanish?1.32:W*.72,H=spanish?4.17:7.68,F=spanish?1.04:1.26;
  const spans=[[0,W,0,D]];
  if(spanish)spans.push([local(r[5])[0],local(r[4])[0],D,local(r[4])[1]]);
  function blockedAt(x,z){
   const [u,v]=local([x,z]),off=Math.abs(u-E);
   if(Math.abs(v)<.14&&u>-.1&&u<W+.1&&off>.66)return true;
   if(v>0&&v<1.22&&Math.abs(u-E+.606)<.063)return true;
   if(spanish&&v<-.86&&v>-1.2&&Math.abs(off-.82)<.136)return true;
   if(!spanish&&Math.abs(v+1.53)<.1&&(Math.abs(off-1.39)<.08||Math.abs(off-1.1)<.08))return true;
   if(spanish&&Math.abs(u+2.94)<.16&&Math.abs(v)<.24)return true;
   if(spanish&&Math.abs(v-D)<.15&&u>.14&&u<W-.14)return false;
   return spans.some(([a,b,f,t])=>v>=f-.1&&v<=t+.1&&
    (Math.abs(u-a)<.13||Math.abs(u-b)<.13||u>=a&&u<=b&&
     (Math.abs(v-t)<.13||f>0&&Math.abs(v-f)<.13)));
  }
  function draw(build,{box,tri,quad,ground,glassSheet,parent,offset,visualOnly}){
   const y=build.base,wall=spanish?'#f6efe1':'#d7cd91',trim=spanish?'#914d33':'#fff3d5';
   const roof=spanish?'#59616b':'#786259',red='#ae5843',wood='#76503a';
   const p=(u,h,v)=>[X+c*u-s*v,y+h,Z-s*u-c*v];
   const B=(u,h,v,w,l,d,color)=>box(...p(u,h,v),w,l,d,angle,color);
   const grade=(u,v)=>{const [x,,z]=p(u,0,v);return ground(x,z)-y};
   for(const [a,b,f,t] of spans){
    const m=(a+b)/2,n=(f+t)/2,w=b-a,d=t-f;
    for(const level of spanish?[F,H]:[F,4.55,H])B(m,level-.09,n,w,.16,d,'#b6a38a');
    for(let k=0;k<4;k++){
     if(spanish&&k===2&&f===0)continue;
     if(spanish&&k===0&&f>0){
      for(const [l,r] of [[a,0],[W,b]])if(r>l){
       const low=Math.min(grade(l,f),grade(r,f))-.5;
       B((l+r)/2,(H+low)/2,f,r-l,H-low,.17,wall);
      }
      continue;
     }
     const L=k%2?d:w;
     const xy=u=>[[a+u,f],[b,f+u],[b-u,t],[a,t-u]][k];
     function strip(lo,hi,bot,top,color=wall,depth=.17){
      if(hi<=lo||top<=bot)return;
      const [x,z]=xy((lo+hi)/2);
      B(x,(top+bot)/2,z,k%2?depth:hi-lo,top-bot,k%2?hi-lo:depth,color);
     }
     for(let l=0;l<L;l++){
      const end=Math.min(l+1,L);
      strip(l,end,Math.min(0,grade(...xy(l)),grade(...xy(end)))-.5,F,'#998470');
     }
     for(let floor=0;floor<(spanish?1:2);floor++){
      const bot=floor?4.55:F,top=!spanish&&!floor?4.55:H;
      const count=Math.max(1,Math.round(L/3.4));
      const holes=k===0&&!f?(spanish?[[E,1.34,true],[W*.65,3.04]]:
       [[W*.262,1.53],[floor?W*.65:E,floor?1.48:1.32,!floor]]):
       Array.from({length:count},(_,j)=>[(j+.5)*L/count,1.16]);
      let last=0;
      for(const [u,width,door] of holes){
       const lo=u-width/2,hi=u+width/2,sill=bot+(door?0:.65),head=bot+(door?2.43:2.35);
       strip(last,lo,bot,top);strip(lo,hi,bot,sill);strip(lo,hi,head,top);
       last=hi;
       for(const q of [lo,hi])strip(q-.052,q+.052,sill,head,trim,.27);
       strip(lo-.15,hi+.15,head,head+.12,trim,.32);
       if(door){
        B(u-.606,bot+1.16,.62,.065,2.32,1.19,wood);
        for(const h of [.26,1.09,2.06])B(u-.566,bot+h,.62,.035,.075,1.12,trim);
        continue;
       }
       const point=q=>{const [x,z]=xy(q);return p(x,sill,z)};
       glassSheet(point(lo),point(hi),head-sill);
       strip(lo-.1,hi+.1,sill-.1,sill,trim,.33);
       strip(lo,hi,sill+1,sill+1.046,trim,.12);
       const panes=width>2?6:2;
       for(let j=1;j<panes;j++){const q=lo+width*j/panes;strip(q-.023,q+.023,sill,head,trim,.12)}
      }
      strip(last,L,bot,top);
      if(!spanish)for(let h=bot+.14;h<top;h+=.155){
       let start=0;
       for(const [u,w] of holes){strip(start,u-w/2,h,h+.017,'#b8ac77',.193);start=u+w/2}
       strip(start,L,h,h+.017,'#b8ac77',.193);
      }
     }
     strip(0,L,H-.17,H,spanish?wall:trim,.39);
    }
    if(spanish)B(m,H+.04,n,w+.22,.12,d+.22,roof);
    else{
     const a=p(-.43,H,-.48),b=p(W+.43,H,-.48),g=p(W+.43,H,D+.48),h=p(-.43,H,D+.48);
     const l=p(m,H+2.13,3.24),r=p(m,H+2.13,D-3.24);
     tri(a,b,l,roof);quad(b,g,r,l,'#866d5d');tri(g,h,r,roof);quad(h,a,l,r,'#695951');
     B(m,H-.1,n,W+.75,.17,D+.8,trim);
     B(m,H-.27,n,W+.48,.12,D+.52,'#ac945d');
     for(let q=.18;q<W;q+=.37)B(q,H-.34,-.19,.12,.17,.25,trim);
    }
   }
   // Porch and west driveway have open spans beneath curved stucco spandrels.
   if(spanish){
    const peak=W*.62,high=H+1.76;
    for(const [a,b,ha,hb] of [[-3.1,peak,3.16,high],[peak,W+.2,high,H]]){
     quad(p(a,ha,-1.2),p(b,hb,-1.2),p(b,hb,.35),p(a,ha,.35),'#bc5737');
     const N=Math.ceil((b-a)/.18);
     for(let j=0;j<N;j++){
      const q=(j+.5)/N,x=a+q*(b-a),h=ha+q*(hb-ha);
      B(x,h+.04,-.43,.108,.095,1.62,j%3?'#c66d47':'#9c462d');
      const low=x<0?3.05:H;
      if(h>low)B(x,(h+low)/2,-.035,(b-a)/N+.01,h-low,.18,wall);
     }
    }
    for(const [x,r,spring,v,base] of [[E,.69,F+1.56,-1.03,F],[-1.45,1.34,2.44,0,-.35]]){
     const cap=x<0?3.09:H;
     for(const sign of [-1,1])B(x+sign*(r+.13),(cap+base)/2,v,.26,cap-base,.31,wall);
     for(let j=0;j<28;j++){
      const u=r*((j+.5)/14-1),low=spring+Math.sqrt(r*r-u*u)*(x<0?.4:1);
      B(x+u,(low+cap)/2,v,r/14+.005,cap-low,.32,wall);
     }
    }
    B(W-.75,H+1.4,2.1,.58,4.3,.62,wall);B(W-.75,H+3.54,2.1,.72,.18,.78,trim);B(W-.75,H+3.84,2.1,.29,.55,.31,wood);
   }else{
    B(E,4.04,-.85,3.63,.33,2.04,'#a69a68');B(E,4.25,-.85,3.87,.15,2.15,trim);
    for(const x of [.19,W-.19])B(x,4.48,-.12,.3,6.38,.22,trim);
    for(const x of [E-1.39,E-1.1,E+1.1,E+1.39]){
     B(x,2.56,-1.53,.13,2.64,.14,trim);
     for(const h of [1.37,3.78])B(x,h,-1.53,.23,.21,.23,trim);
    }
   }
   const landing=spanish?1.14:1.72,steps=spanish?6:7,width=spanish?1.86:2.38;
   const paving=spanish?'#bd6856':'#977264';
   function tread(v,h,depth){
    if(!offset||visualOnly||!parent?.userData)return;
    const [x,top,z]=p(E,h,v);
    const surface=climbBox(offset.x+x,offset.z+z,width/2,depth/2,angle,
     offset.y+top-.16,offset.y+top,'roof');
    surface.stair=true;
    (parent.userData.climb??=createStore()).add(surface);
   }
   tread(-landing/2,F,landing);
   B(E,F/2-.25,-landing/2,width,F+.5,landing,paving);
   for(let j=0;j<steps;j++){
    const v=-landing-.29*(j+.5),g=grade(E,v),h=F+(g-F)*(j+1)/steps;
    B(E,(g+h)/2-.16,v,width,Math.max(.08,h-g+.32),.298,paving);
    tread(v,h,.298);
    for(const sign of [-1,1]){
     const x=E+sign*(width/2-.055);
     B(x,h+.43,v,.044,.9,.044,wood);B(x,h+.88,v,.066,.062,.32,wood);
    }
   }
   for(let j=0;j<9;j++){
    const v=-.25-j*.5;
    for(const [x,w,color] of spanish?[[-1.46,2.65,'#b78070'],[E,2,red],[W*.67,W*.58,'#758244']]:
     [[W*.27,W*.53,'#82954d'],[E,2.4,'#b09c88'],[W-.45,.86,'#728d45']])
    {
     // Follow the crossfall at both edges instead of burying half of each panel.
     const corner=(a,b)=>p(a,grade(a,b)+.085,b);
     const left=x-w/2,right=x+w/2;
     quad(corner(left,v-.25),corner(right,v-.25),corner(right,v+.25),corner(left,v+.25),color);
    }
   }
   function bush(u,v,r,h){
    const g=grade(u,v)-.05;
    for(let i=0;i<13;i++){
     const a=i*2.4,x=u+r*.56*Math.cos(a),z=v+r*.51*Math.sin(a);
     const top=g+h*(.88+.12*Math.sin(4*a));
     const tip=p(x,top,z);
     for(let k=0;k<6;k++){
      const point=(j,l,R)=>p(x+r*R*Math.cos(j*1.0472),l,z+r*R*Math.sin(j*1.0472));
      const q=j=>point(j,top-.13,.54),b=j=>point(j,g,.48);
      quad(b(k),b(k+1),q(k+1),q(k),['#596930','#677934','#455929'][(i+k)%3]);
      tri(q(k),q(k+1),tip,['#889748','#829040','#6b853c'][(i+k)%3]);
     }
    }
   }
   if(spanish){
    for(let j=0;j<8;j++)bush(2.86+j*.62,-2.12,.56,1.48);
    for(let j=0;j<12;j++)bush(-2.87,1+j*.85,.42,1.92);
    // Border depths inferred from the Parker Street photo.
    for(let j=0;j<7;j++)bush(3.08+j*.63,-2.94,.43+.06*(j%3),.48+.12*(j%4));
    bush(W-.39,-3.52,.68,1.21);
    bush(W-.72,-4.05,.48,.63);
   }else{
    bush(W-.45,-1,.59,1.5);bush(.65,-.65,.55,.72);
    bush(W-.53,-1.94,.53,.91);bush(W-.56,-2.73,.39,.48);
    for(let j=0;j<5;j++)bush(.42+j*.51,-1.19,.31,.38+.11*(j%3));
   }
  }
  // Inferred small deciduous tree in the planting strip, east of the walk.
  if(spanish&&Array.isArray(cell.trees)){
   const x=X+c*W*.63+s*6.2,z=Z-s*W*.63+c*6.2;
   if(!Array.from(data.cells.values()).some(part=>part.trees?.some(([a,b])=>Math.hypot(a-x,b-z)<4)))
    cell.trees.push([x,z,'mapped',{kind:'tree_round_a',height:4.7}]);
  }
  replaceDefault(cell,h,{id:'parker-'+way,height:H,draw,blockedAt});
 }
}
