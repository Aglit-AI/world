// Carleton at Ellsworth. OSM contributors, Google aerial and Aug 2022 Street View.
// Heights, side/rear windows, roof pitches and garden species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 const s=frame.span/4096;
 for(const [n,[id,X,Z,H,paint]] of [
  [819915460,2775,3057,3.85,'#a5adaa'],
  [819915600,2800,3054,4.3,'#fff9ed'],
  [819915512,2823,3050,6.6,'#bb573f']
 ].entries()){
  const X0=(i-frame.ox)*frame.span+X*s,Z0=(j-frame.oz)*frame.span+Z*s;
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0],edges=[];
   for(let k=0;k<r.length;k++){
    let [x,z]=r[k],[a,b]=r[(k+1)%r.length];
    if(x<a)[x,z,a,b]=[a,b,x,z];
    const w=Math.hypot(x-a,z-b);
    if(w>4&&w<10&&Math.hypot((x+a)/2-X0,(z+b)/2-Z0)<1.45)
     edges.push({x,z,w,dx:(a-x)/w,dz:(b-z)/w,k});
   }
   if(edges.length===1)hits.push({h,cell,r,...edges[0]});
  }
  if(hits.length!==1)continue;
  const {h,cell,r,x,z,w,dx,dz,k}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(t=>h[t]))continue;
  const local=r.map(([a,b])=>[(a-x)*dx+(b-z)*dz,(a-x)*dz-(b-z)*dx]);
  const D=-Math.min(...local.map(q=>q[1]));
  if(D<12||D>24||local.some(q=>q[1]>1))continue;
  const entry=w*.19,R=.81,trim=n===2?'#ebbc99':'#eee7d5';
  function blockedAt(a,b){
   const u=(a-x)*dx+(b-z)*dz-entry,d=(a-x)*dz-(b-z)*dx;
   if(!n&&((Math.abs(u+entry-w+.45)<.12&&d>.05&&d<3.95)||(Math.abs(u-.98)<.08&&d>0&&d<2.25)))return true;
   if(Math.abs(u)<R+.1&&d<0&&d>-1.2&&Math.abs(u)>R-.08)return true;
   return r.some(([c,e],m)=>{
    const [f,g]=r[(m+1)%r.length],l=f-c,v=g-e;
    const t=Math.max(0,Math.min(1,((a-c)*l+(b-e)*v)/(l*l+1e-10)));
    return (m!==k||Math.abs(u)>R)&&Math.hypot(a-c-t*l,b-e-t*v)<.14;
   });
  }
  function draw(b,kit){
   const {band,p}=surface(x,z,dx,dz,kit),y=b.base,T=y+H;
   const grade=(u,d)=>{const [a,,c]=p(u,0,d);return kit.ground(a,c)};
   const slab=(u,v,d,L,h,B,C)=>band(u,v+h/2,d,L,h,B,C);
   function windowBay(f,u,v,L,A){
    f(u,v,0,L+.18,A+.2,.18,trim);
    f(u,v,.105,L,A,.05,'#42555a');
    for(let j=-1;j<=1;j++)f(u+j*L*.31,v,.15,.045,A,.055,trim);
    f(u,v+A*.25,.15,L,.06,.055,trim);
    f(u,v-A/2-.08,.14,L+.32,.12,.31,trim);
   }
   // Follow every return of the surveyed outline. Fill roof in parallel spans.
   r.forEach(([a,c],m)=>{
    if(m===k)return;
    const [e,g]=r[(m+1)%r.length],L=Math.hypot(e-a,g-c);
    if(L<.01)return;
    const f=surface(a,c,(e-a)/L,(g-c)/L,kit).band;
    f(L/2,y+H/2-.45,0,L+.09,H+.9,.19,paint);
    f(L/2,T,0,L+.15,.18,.3,trim);
    for(let j=0;j<Math.floor(L/3);j++)for(const side of [-1,1])
     windowBay((u,v,d,...args)=>f(u,v,side*d,...args),L*(j+.5)/Math.floor(L/3),y+1.95,1.22,1.52);
   });
   for(let d=-D+.05;d<0;d+=.1){
    const cuts=[];
    local.forEach(([a,c],m)=>{
     const [e,g]=local[(m+1)%local.length];
     if((c>d)!==(g>d))cuts.push(a+(e-a)*(d-c)/(g-c));
    });
    cuts.sort((a,b)=>a-b);
    for(let m=1;m<cuts.length;m+=2){
     const l=cuts[m-1],q=cuts[m];
     band((l+q)/2,T-.08,d,q-l,.16,.105,n===2?'#aaaeb1':'#756e66');
    }
   }
   const floor=Math.max(y,grade(entry,0))+.52;
   const spring=floor+1.88;
   for(const [a,c] of [[0,entry-R],[entry+R,w]])slab((a+c)/2,y-1,0,c-a,H+1,.22,paint);
   for(let m=0;m<24;m++){
    const u=(m+.5)/12-1,v=spring+.43*Math.sqrt(1-u*u);
    slab(entry+R*u,v,0,R/12+.005,T-v,.23,paint);
    band(entry+R*u,v,.12,R/12+.012,.095,.09,trim);
   }
   for(const side of [-1,1]){
    slab(entry+side*R,floor,-.57,.14,2.32,1.16,paint);
    slab(entry+side*.69,floor,-1.1,.31,2.28,.16,'#54483f');
   }
   slab(entry,floor+2.08,-1.1,1.58,.25,.16,'#51403a');
   slab(entry,y-.85,-.55,1.65,floor-y+.85,1.2,trim);
   for(let m=0;m<4;m++){
    const d=.16+m*.32,g=grade(entry,d);
    slab(entry,g-.15,d,1.87,Math.max(.17,(floor-g)*(4-m)/4+.15),.33,'#cbc6ba');
   }
   const U=w*.64,L=w*.36;
   windowBay(band,U,y+2.05,L,1.75);
   if(n===2)for(const u of [w*.27,w*.72])windowBay(band,u,y+4.94,1.74,1.63);
   if(n===1){
    for(let m=0;m<24;m++){
     const t=(m+.5)/12-1;
     slab(U+t*L/2,y+2.99,.1,L/24+.008,.08+.34*Math.sqrt(1-t*t),.07,'#454948');
    }
    for(const t of [-.32,0,.32])band(U+t*L,y+3.14,.16,.045,.3,.04,trim);
   }
   const roof=n===2?'#a44830':n?'#bf6547':'#626862';
   for(let j=0;j<2;j++){
    const l=j?0:w*.45,a=j?w*.45:w;
    band((l+a)/2,T+.13,0,a-l,.26,.26,paint);
   }
   for(let m=0;m<w/.18;m++)band(.09+m*.18,T+.29,-.13,.175,.12,.68,m%2?roof:n?'#c97855':'#777873');
   if(n===2)slab(w-.5,T-.3,-2,.63,1.48,.76,paint);
   // Raised front parapet, fanlight and recessed tile cap on the white bungalow.
   if(n===1){
    const a=w*.395;
    slab((a+w)/2,T+.12,0,w-a,.56,.29,paint);
    for(let m=0;m<29;m++)band(a+(m+.5)*(w-a)/29,T+.72,-.13,(w-a)/29-.009,.15,.65,m%2?roof:'#cd7751');
    for(let m=-1;m<=1;m++)band(U+m*.76,T-.39+(m===0?.17:0),.24,.09,.22,.36,'#596063');
    for(const side of [-1,1]){
     const A=p(U,y+2.99,.175),B=p(U+side*L*.38,y+3.29,.175);
     kit.tri(A,B,p(U+side*L*.38,y+3.34,.175),trim);
    }
   }
   // Shallow hipped sections set back from the front parapets.
   function hip(left,right,front,back,rise){
    const a=p(left,T+.04,front),b=p(right,T+.04,front),c=p(right,T+.04,back),e=p(left,T+.04,back);
    const mid=(left+right)/2,l=Math.min((right-left)*.42,(front-back)*.46);
    const f=p(mid,T+rise,front-l),g=p(mid,T+rise,back+l);
    const dark=n===2?'#8e959a':'#716b65',light=n===2?'#b4babd':'#89827a';
    kit.tri(a,b,f,light);kit.tri(b,c,g,dark);kit.tri(b,g,f,dark);
    kit.tri(c,e,g,light);kit.tri(e,a,f,light);kit.tri(e,f,g,light);
   }
   if(n===1){hip(.1,w-.1,-.42,-6,.91);hip(-1.85,w*.65,-D+6,-D+.15,1.07)}
   else if(!n)hip(.12,w*.6,-.48,-10,.72);
   else {
    hip(.18,w-.18,-.55,-6,.74);
    for(let m=1;m<=4;m++)band(w+.08,T-.31*m, -2,.16,.1,.84,'#893626');
   }
   if(!n){
    for(let m=0;m<6;m++)slab(entry+.98,grade(entry+.98,m*.44),m*.44,.065,.96-m*.07,.065,'#584638');
    for(let m=0;m<12;m++)band(entry+.98,grade(entry+.98,m*.2)+.97-m*.032,m*.2,.09,.08,.23,'#88684a');
   }
   if(n===2){
    // Two dark photovoltaic arrays visible behind the low front hip.
    for(const d of [-8.3,-12.5])for(let k=0;k<5;k++)
     band(w*.54,T+.19,d+k*.44,2.72,.09,.4,'#364459');

   }
   const end=n===2?5.7:4.5;
   for(let d=1.4;d<end;d+=.24){
    band(entry,grade(entry,d)+.015,d,1.52,.055,.25,'#d6cec0');
    band(U,grade(U,d)+.047,d,w*.56,.08,.25,n?'#b6a577':'#66733c');
   }
   function bush(u,d,A,B){
    const g=grade(u,d);
    // Tapered woody segments, flared bases and asymmetrical branch fans.
    function limb(a,b,r,s){
     const ring=(o,l,i)=>p(o[0]+l*Math.cos(i*1.257),o[1],o[2]+l*Math.sin(i*1.257));
     for(let i=0;i<5;i++){
      const C=i<2?'#785841':'#594536';
      kit.tri(ring(a,r,i),ring(b,s,i),ring(b,s,i+1),C);
      kit.tri(ring(a,r,i),ring(b,s,i+1),ring(a,r,i+1),C);
     }
    }
    const tall=A>1.6;
    const fork=[u+.045,g+A*.26,d-.055];
    if(tall){
     limb([u,g-.13,d],[u,g+.16,d],.21,.105);
     limb([u,g+.16,d],fork,.105,.088);
    }
    const colors=['#38552d','#526e36','#5d7838','#728941','#415e33'];
    for(let j=0;j<(tall?9:5);j++){
     const t=j*2.4+u,r=B*(.43+.22*Math.sin(j*1.7));
     const tip=[u+r*Math.cos(t),g+A*(.65+.13*Math.sin(j*4)),d+r*Math.sin(t)];
     const elbow=[(tip[0]+u)/2+.07,g+A*(.38+.03*j),d+r*.33*Math.sin(t)];
     if(tall){limb(fork,elbow,.066,.039);limb(elbow,tip,.039,.018)}
     for(let k=0;k<7;k++){
      const a=t+k*2.4,q=B*(.24+.08*Math.cos(a));
      const cx=tip[0]+q*Math.cos(a),cz=tip[2]+q*Math.sin(a),cy=tip[1]+A*(.07+.1*Math.cos(k*3.4));
      if(tall&&cy>tip[1])limb(tip,[cx,cy,cz],.016,.006);
      const peak=p(cx+.055,cy+q*.72,cz),low=p(cx,cy-q*.66,cz-.03);
      function leaf(m){
       const h=a+m*Math.PI/3,l=q*(.93+.22*Math.sin(3*h));
       return p(cx+l*Math.cos(h),cy+q*.39*Math.sin(h*4),cz+l*Math.sin(h));
      }
      for(let m=0;m<6;m++){
       kit.tri(leaf(m),peak,leaf(m+1),colors[(k+j+m%2)%5]);
       kit.tri(leaf(m+1),low,leaf(m),colors[(k+j)%3]);
      }
     }
    }
   }
   bush(w*.38,1.36,n===2?4.2:2.25,n===2?2.1:.84);
   if(n!==1)for(let m=0;m<6;m++)bush(w*.52+m*.55,2.6,.91,.55);
   if(!n){bush(w*.82,2.4,3.15,1.47);bush(w*.53,1.55,2.7,1.02)}
   if(n===2){bush(w*.78,2,3.96,1.82);bush(w*.58,2.5,3.45,1.47)}
   if(!n)for(let m=0;m<7;m++)band(w-.45,grade(w-.45,2)+.2+m*.17,2,.12,.11,3.8,'#856747');
  }
  replaceDefault(cell,h,{id:'carleton-'+id,height:H,draw,blockedAt});
 }
}
