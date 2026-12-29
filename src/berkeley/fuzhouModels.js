import {box as solid} from '../climb/solids.js';

// Wuyi Square. North is -Z. The 23.8 m overall height is documented.
// Profiles, fence spacing and folded sections are photo estimates.
export function fuzhou({x,z},ground,{box,quad,tri},store,offset){
  const base=ground(x,z),tau=2*Math.PI;
  const point=(a,h,b)=>[x+a,base+h,z+b];
  const block=(a,h,b,w,t,d,c,r=0)=>box(...point(a,h,b),w,t,d,r,c);
  function contact(a,b,w,d,lo,hi,r=0){
    if(store)store.add(solid(offset.x+x+a,offset.z+z+b,w/2,d/2,r,
      offset.y+base+lo,offset.y+base+hi,'wall'));
  }
  // Join successive horizontal contours, each wound from east toward south.
  function join(low,high,colors){
    for(let i=0;i<low.length;i++){
      const j=(i+1)%low.length;
      quad(low[i],high[i],high[j],low[j],colors[i%colors.length]);
    }
  }
  const square=(r,h)=>[[r,r],[-r,r],[-r,-r],[r,-r]].map(([a,b])=>point(a,h,b));
  block(0,.26,0,5.8,.6,5.8,'#70413d');
  join(square(2.7,.56),square(2.15,3.65),['#964c45','#78403e','#a25951','#884544']);
  block(0,3.7,0,4.4,.14,4.4,'#aa675c');
  contact(0,0,5.4,5.4,-1,3.77);
  block(0,2,-2.51,1.85,1,.12,'#252729');
  block(0,2,-2.58,1.45,.06,.03,'#c99e47');

  // Three asymmetric fins flare at different heights around the open core.
  for(const [angle,shoulder,tip] of [[-.95,8,23.8],[1.2,11.6,21.2],[3.3,11,18.4]]){
    const c=Math.cos(angle),s=Math.sin(angle);
    function section(h,r,w){
      return [[.86,-w],[r,0],[.86,w],[.73,0]].map(([u,v])=>point(u*c-v*s,h,u*s+v*c));
    }
    let last=section(3.76,1.5,.33);
    for(let i=1;i<=32;i++){
      const t=i/16;
      const h=t<=1?3.76+(shoulder-3.76)*t:shoulder+(tip-shoulder)*(t-1);
      const flare=t<=1?t**3:(2-t)**5;
      const next=section(h,1.5+5.6*flare-.63*Math.max(0,t-1),(.33+.92*flare)*Math.min(1,2-t+.01));
      join(last,next,['#aab7bd','#dfe5e4','#798890','#687881']);
      last=next;
    }
  }
  // The Min River folds back around the peaks. Use a closed diamond
  // cross section to keep both the bright lip and darker underside visible.
  let prev;
  for(let i=0;i<=80;i++){
    const t=i/80,theta=1.7+tau*1.11*t,r=1+8.2*Math.sin(Math.PI*t)**.68;
    const h=4.65+7.25*t,w=.07+1.45*Math.sin(Math.PI*t);
    const ring=[[w,0],[0,.38*w],[-w,0],[0,-.24*w]].map(([dr,dh])=>
      point((r+dr)*Math.cos(theta),h+dh,(r+dr)*Math.sin(theta)));
    if(prev)join(prev,ring,['#dce5e9','#aab6ba','#667580','#86949a']);
    prev=ring;
  }

  // Follow grade around the scalloped lawn. The outer paving stays walkable.
  const rim=i=>{
    const t=tau*i/64,r=18.55+1.15*Math.cos(8*t);
    const a=r*Math.cos(t),b=r*Math.sin(t);
    return [a,ground(x+a,z+b)-base,b];
  };
  for(let i=0;i<64;i++){
    const [a,h,b]=rim(i),[u,k,v]=rim(i+1);
    const cx=(a+u)/2,cz=(b+v)/2,y=(h+k)/2,len=Math.hypot(u-a,v-b),yaw=Math.atan2(b-v,u-a);
    tri(point(0,.08,0),point(u,k+.08,v),point(a,h+.08,b),'#70894f');
    block(cx,y+.09,cz,len+.03,.23,.35,'#afa79a',yaw);
    for(const height of [.27,1.08,1.28])block(cx,y+height,cz,len+.03,.055,.055,'#ced0c9',yaw);
    for(let j=0;j<8;j++){
      const f=j/8,d=j?.026:.075;
      block(a+(u-a)*f,h+(k-h)*f+.72,b+(v-b)*f,d,j?.8:1.19,d,'#aeb4b0');
    }
    contact(cx,cz,len+.05,.32,y-.25,y+1.32,yaw);
  }
}
