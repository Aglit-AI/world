// Opaque geometry shares the district’s vertex-colour batch and instanced boxes.
import {glazing} from './monumentGlazing.js';

// Bearings from the four mapped supports, not the street grid. Local +Z
// points down the Champs-Élysées on the arch. The map uses this same frame.
const plans={
  arch:{yaw:1.13595,halfWidth:22.5,halfDepth:11},
  lattice:{yaw:.799,spacing:100,footing:25},
  broadcast:{yaw:-.5857,spacing:80,footing:6.8}
};
// A player directly below the structure or beside any foot can inspect it.
// The gaps between piers remain open in the physical and map geometry.
export function monumentRange(type){
  const {yaw,spacing,footing,halfWidth,halfDepth}=plans[type];
  const c=Math.cos(yaw),s=Math.sin(yaw),w=halfWidth??(spacing+footing)/2,d=halfDepth??w;
  return (dx,dz)=>Math.hypot(Math.max(0,Math.abs(dx*c-dz*s)-w),Math.max(0,Math.abs(dx*s+dz*c)-d));
}
export function monument(type,x,z,ground,{box,quad,tri,parent}){
  const base=ground(x,z),surfaces=[];
  const plan=plans[type]??plans.lattice,{yaw}=plan,c=Math.cos(yaw),s=Math.sin(yaw);
  const point=(u,h,v)=>[x+c*u+s*v,base+h,z-s*u+c*v];
  const block=(u,h,v,w,d,t,color)=>box(...point(u,h,v),w,d,t,yaw,color);
  // Use the solid structure for handholds, skipping trim and individual braces.
  const solid=(u,v,width,depth,lo,top,kind='wall',material=type==='arch'?'stone':'metal')=>{
    const [px,,pz]=point(u,0,v);
    surfaces.push({x:px,z:pz,width,depth,yaw,lo:base+lo,top:base+top,kind,material});
  };
  const cream='#fff0ce',brass='#efb86a',shade='#695260';
  const lip=.6,sides=[-1,1];
  if(type==='arch'){
    // https://irem.univ-nantes.fr/wp-content/uploads/2022/07/arc-de-triomphe-demarche.pdf
    // Clear spans at paving level. No plinth or trim inside either opening.
    const stone='#e7cda3',shadow='#b39381';
    const {halfWidth:W,halfDepth:D}=plan,main=7.31,minor=4.22,pw=W-main,pd=D-minor;
    const cx=W-pw/2,cz=D-pd/2;
    for(const a of sides)for(const b of sides){
      const u=a*cx,v=b*cz;
      block(u,1,v,pw,2,pd,shadow);
      block(u,2.4,v,pw,.8,pd,cream);
      block(u,10.74,v,pw,15.88,pd,stone);
      block(u,11,b*(D+.16),9,13,.32,shadow);
      for(let j=-1;j<=1;j++){
        block(u+j*2.55,9.7,b*(D+.37),2.3,10-Math.abs(j)*3,.65,stone);
        block(u+j*2.55,14-j*j*1.5,b*(D+.61),1.65,2.1,.81,cream);
      }
      solid(u,v,pw,pd,-4,18.68);
    }
    for(const a of sides){
      block(a*cx,25.34,0,pw,13.32,2*D,stone);
      block(a*cx,21.48,0,pw,.8,2*D+.7,cream);
      solid(a*cx,0,pw,2*D,18.68,32);
    }
    // Extrude a semicircle, including the visible underside and keystones.
    function vault(radius,spring,top,depth,center,cross){
      const p=(u,h,v)=>cross?point(center+v,h,u):point(u,h,v);
      for(let i=0;i<16;i++){
        const arc=n=>[radius*Math.cos(n*Math.PI/16),spring+radius*Math.sin(n*Math.PI/16)];
        const [a,b]=arc(i),[c,d]=arc(i+1);
        // Follow each voussoir. Round clearance up, never into the opening.
        const lo=Math.max(b,d),mid=(a+c)/2;
        if(top>lo){
          if(cross)solid(center,mid,depth*2,a-c,lo,top);
          else solid(mid,0,a-c,depth*2,lo,top);
        }
        quad(p(a,b,-depth),p(c,d,-depth),p(c,d,depth),p(a,b,depth),shadow);
        for(const side of sides){
          const v=side*depth;
          quad(p(a,b,v),p(c,d,v),p(c,top,v),p(a,top,v),stone);
          const t=v+side*.12;
          quad(p(a,b,t),p(c,d,t),p(c*1.1,spring+(d-spring)*1.1,t),p(a*1.1,spring+(b-spring)*1.1,t),i%2?cream:shadow);
        }
      }
    }
    vault(main,21.88,32,D,0,false);
    for(const a of sides)vault(minor,14.46,18.68,pw/2,cx*a,true);
    block(0,40.5,0,2*W,17,2*D,stone);
    block(0,32.4,0,46,.8,23,cream);
    block(0,38.6,0,46,1.4,23,shadow);
    block(0,40,0,47,1,24,cream);
    for(const a of sides)for(let i=-8;i<=8;i++)block(i*2.55,44.5,a*D,1.7,3.8,.5,shadow);
    block(0,49.5,0,46,1,23,cream);
    solid(0,0,2*W,2*D,32,49);
    solid(0,0,46,23,49,50,'roof');
    return surfaces;
  }

  const red=type==='broadcast',iron=red?'#df4932':'#865448';
  // Radius is the outside edge of the frame. Below the second deck each
  // corner is a separate braced leg. Above it they merge into one shaft.
  // SETE: 125 m overall, 25 m per footing. Bunka: 80 m leg centres.
  // Tokyo's mapped foundation sides are ~6.8 m (the diagonal is ~9.6 m).
  const {footing,spacing}=plan;
  const firstWidth=red?5.6:23,plinth=red?7:4;
  const toe=[plinth,(spacing+firstWidth)/2,firstWidth];
  // H3–H27 from the tower elevation, in metres above its structural datum.
  // Keep the advertised deck names separate from the physical steel levels.
  // https://www.jaee.gr.jp/jp/wp-content/uploads/2015/04/vibration_characteristics.pdf#page=69
  // https://kiti.main.jp/Tower/tower3.htm (1958 elevation, 1:600)
  // Inside webs, modern mast fittings and the plinth heights are approximate.
  const sections=red?
    [toe,[12,39.8,6.3],[18.5,36.1,7.8],[25,32.5,9.4],[32,29.3,11.4],
     [40,26,13.4],[52.5,20.9,10.7],[66,16.7,8.2],[77.5,14.3,7.3],
     [88,12.7,6.2],[97.5,11.5,5.8],[106,10.6,5.3],[113.5,9.9,5],
     [120,9.4],[125,9.1],[130,8.8],[141.1,8.15],[151.7,7.5],[161.9,6.89],
     [171.7,6.4],[181.1,5.93],[190.2,5.47],[199,5.03],[207.5,4.61],
     [215.65,4.32],[223.55,4.04],[231.2,3.78],[238.6,3.52],[245.75,3.27],
     [252.65,3.267],[253,1.5],[265,1.47],[277.3,1.35],[292.7,1.2],[305.2,1],[312.6,.75]]:
    [toe,[19,52,14],[38,43,12],[57.63,30.4,12.4],[76,25,10],[96,20,8],[115.73,17],[135,15],[156,13],[179,10.5],[205,8],[231,6.4],[255,5.3],[276.13,4.5],[288,4],[300,1.8]];
  // Derive a stepped profile from the same rings as the lattice. Keep
  // the four lower legs separate so the plaza under the tower stays open.
  for(let i=1;i<sections.length;i++){
    const [lo,r,w]=sections[i-1],[top,s,t]=sections[i];
    const count=Math.max(1,Math.ceil((r-s)/1.4)),rise=(top-lo)/count;
    for(let j=0;j<count;j++){
      const f=(j+.5)/count,radius=r+(s-r)*f,h=lo+j*rise;
      if(!w){solid(0,0,2*radius,2*radius,h,h+rise);continue}
      const width=w+((t||w)-w)*f,center=radius-width/2;
      for(const a of sides)for(const b of sides)solid(a*center,b*center,width,width,h,h+rise);
    }
  }
  for(let face=0;face<4;face++){
    const p=(u,h,v)=>[point(u,h,v),point(-v,h,u),point(-u,h,-v),point(v,h,-u)][face];
    function strut(a,b,w,color){
      const [u,h,v]=a,[s,k,t]=b;
      // Crossed strips retain a visible thickness when seen edge on.
      quad(p(u-w,h,v),p(u+w,h,v),p(s+w,k,t),p(s-w,k,t),color);
      quad(p(u,h,v-w),p(u,h,v+w),p(s,k,t+w),p(s,k,t-w),color);
    }
    for(let i=1;i<sections.length;i++){
      const [h,r,w]=sections[i-1],[k,s,t]=sections[i];
      // Seven paint bands above the Main Deck. The mast finishes in orange.
      const band=Math.floor(((h+k)/2-130)*7/203);
      const color=red&&band>=0&&band%2?'#f6f2e7':iron;
      const line=red?Math.min(.55,r*.052):Math.min(1.3,r*.075);
      for(const side of w?sides:[1]){
        const a=side*r,b=side*(w?w-r:-r),c=side*s,d=side*(w?(t||w)-s:-s);
        const inner=w?-b:b,upper=w?-d:d;
        strut([a,h,r],[c,k,s],line,color);
        strut([inner,h,r],[upper,k,s],line*.8,color);
        strut([a,h,r],[upper,k,s],line*.48,color);
        strut([inner,h,r],[c,k,s],line*.48,color);
        quad(p(a,h,r),p(inner,h,r),p(inner,h+line,r),p(a,h+line,r),color);
      }
    }
    // Close the two interior faces of each open leg and seat it on terrain.
    for(let i=1;i<sections.length&&sections[i-1][2];i++){
      const [h,r,w]=sections[i-1],[k,s,t]=sections[i],a=r-w,b=s-(t||w);
      const line=red?Math.min(.46,w*.065):Math.min(1.1,w*.085);
      strut([a,h,a],[b,k,b],line,iron);
      for(const swap of [true,false]){
        const outer=swap?[r,h,a]:[a,h,r],next=swap?[s,k,b]:[b,k,s];
        strut([a,h,a],next,line*.58,iron);
        strut(outer,[b,k,b],line*.58,iron);
        strut([a,h,a],outer,line*.72,iron);
      }
    }
    const u=spacing/2;
    const [a,b]=[[u,u],[-u,u],[-u,-u],[u,-u]][face];
    const [px,,pz]=point(a,0,b),bottom=Math.min(-2,ground(px,pz)-base-2);
    block(a,(plinth+bottom)/2,b,footing,plinth-bottom,footing,shade);
    solid(a,b,footing,footing,bottom,plinth,'wall','stone');
    if(red){
      // H3 is the crown of the braced arch on each of the four faces.
      // Its haunches land at the inner edges of H2, at 25 m elevation.
      const arch=i=>{
        const k=i/10-1,h=40-15*k*k;
        return [23.1*k,h,h<32?32.5-3.2*(h-25)/7:29.3-3.3*(h-32)/8];
      };
      for(let i=0;i<20;i++){
        const [u,h,r]=arch(i),[v,k,t]=arch(i+1);
        quad(p(u,h,r),p(v,k,t),p(v,k+.64,t),p(u,h+.64,r),iron);
        if(i>=5&&i<=15)strut([u,h,r],[u+(i%2?1:-1),40,26],.17,iron);
      }
      for(let i=5;i<13;i++){
        const [h,r,w]=sections[i],[k,t]=sections[i+1];
        const span=r-w;
        quad(p(-span,h,r),p(span,h,r),p(span,h+.28,r),p(-span,h+.28,r),iron);
        for(const sign of sides)strut([sign*span,h,r],[0,k,t],.21,iron);
        if(i===12)for(const sign of sides)strut([sign*r,h,r],[sign*13.5,k,9.4],.28,iron);
      }
    }else{
      // Follow the taper to the first deck. Both haunches meet a leg.
      const arc=i=>{
        const t=i*Math.PI/20,h=12+37*Math.sin(t);
        const r=h<19?61.5-(h-4)*9.5/15:h<38?52-(h-19)*9/19:43-(h-38)*12.6/19.63;
        return [43*Math.cos(t),h,r-.75];
      };
      for(let i=0;i<20;i++){
        const [a,b,v]=arc(i),[c,d,w]=arc(i+1);
        quad(p(a,b,v),p(c,d,w),p(c,d+1.45,w),p(a,b+1.45,v),iron);
        if(b>18)strut([a,b,v],[a*.82,53,33],.34,brass);
      }
    }
  }
  const observationGlass=glazing(parent);
  if(!red){
    // OSM relations 4114839 and 4114842. The first floor looks down
    // through an open centre. The four curved glass edges are approximated.
    const first=57.63,half=35.1,inner=13,span=half-inner;
    for(const side of sides)for(const swap of [false,true]){
      const centre=side*(half+inner)/2;
      const u=swap?centre:0,v=swap?0:centre;
      const w=swap?span:2*half,d=swap?2*inner:span;
      block(u,first-.39,v,w,.78,d,shade);
      solid(u,v,w,d,first-.78,first,'roof');
      const at=(a,h,b)=>swap?point(side*b,h,a):point(a,h,side*b);
      const bar=(a,h,b,w,k,d,color)=>box(...at(a,h,b),swap?d:w,k,swap?w:d,yaw,color);
      // The perimeter truss carries the first platform over the arches.
      for(const h of [52.8,56.7])bar(0,h,half-.24,2*half,.52,.48,iron);
      for(let j=-8;j<8;j++){
        const a=j*half/8,b=(j+1)*half/8;
        const y=j%2?52.8:56.7,z=j%2?56.7:52.8;
        quad(at(a-.21,y,half-.24),at(a+.21,y,half-.24),
          at(b+.21,z,half-.24),at(b-.21,z,half-.24),iron);
      }
      for(const r of [inner,half]){
        observationGlass.pane(at(-r,first,r),at(r,first,r),at(r,first+1.22,r),at(-r,first+1.22,r));
        bar(0,first+1.22,r,2*r,.095,.1,brass);
        solid(swap?side*r:0,swap?0:side*r,swap?.12:2*r,swap?2*r:.12,first,first+1.22,'wall','glass');
      }
    }
    // Madame Brasserie, Pavillon Eiffel and Pavillon Ferrié occupy three sides only.
    // The post spacing and eaves projection are inferred.
    function glazedRoom(u,v,w,d,lo,hi){
      block(u,lo+.32,v,w,.64,d,iron);
      block(u,hi-.32,v,w+.4,.64,d+.4,brass);
      for(const side of sides)for(const swap of [false,true]){
        const half=(swap?d:w)/2;
        const at=(a,h)=>swap?point(u+side*w/2,h,v+a):point(u+a,h,v+side*d/2);
        observationGlass.pane(at(-half,lo+.64),at(half,lo+.64),at(half,hi-.64),at(-half,hi-.64));
        const n=Math.ceil(half*2/3.6);
        for(let k=0;k<=n;k++)box(...at(half*(2*k/n-1),(lo+hi)/2),.19,hi-lo-1.28,.19,yaw,iron);
      }
      solid(u,v,w,d,lo,hi-lip,'wall','glass');
      solid(u,v,w+.4,d+.4,hi-lip,hi,'roof');
    }
    glazedRoom(.05,-24.05,26.3,14.5,first,64);
    glazedRoom(24.65,-.55,13.5,25.9,first,64);
    glazedRoom(-25.2,-.7,13.4,25.8,first,64);
    block(0,115.33,0,40.3,.8,40.3,shade);
    solid(0,0,40.3,40.3,114.93,115.73,'roof');
    glazedRoom(0,0,36.7,36.7,115.73,120);
    glazedRoom(0,0,17,17,276.13,281);
    block(0,281.56,0,11,1.12,11,iron);
    solid(0,0,11,11,281,282.12,'roof');
  }
  if(red){
    // H11/H12/H13 measure 27, 28 and 29 m across. The clipped corners
    // and outward rake continue through both glazed storeys.
    function octagon(h){
      const r=13.5+.1*(h-120),a=9.4-.06*(h-120);
      return [[a,r],[-a,r],[-r,a],[-r,-a],[-a,-r],[a,-r],[r,-a],[r,a]]
        .map(([u,v])=>point(u,h,v));
    }
    function deckBand(lo,hi,tint){
      const a=octagon(lo),b=octagon(hi);
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        if(tint)quad(a[i],a[j],b[j],b[i],tint);
        else{
          observationGlass.pane(a[i],a[j],b[j],b[i]);
          const n=i%2?4:10,along=(p,t)=>p[i].map((x,k)=>x+(p[j][k]-x)*t);
          for(let k=0;k<n;k++){
            const t=k/n,u=t+.08/n;
            quad(along(a,t),along(a,u),along(b,u),along(b,t),shade);
          }
        }
      }
    }
    for(const h of [120,125,130]){
      const p=octagon(h);
      for(let i=0;i<8;i++)tri(point(0,h,0),p[i],p[(i+1)%8],h===120?shade:cream);
    }
    deckBand(120,120.85,iron);
    deckBand(120.85,124.4);
    deckBand(124.4,125.85,cream);
    deckBand(125.85,129.4);
    deckBand(129.4,130,iron);
    // Preserve the chamfered perimeter, including on the roof.
    for(const [lo,hi] of [[120,125],[125,129.4],[129.4,130]]){
      const f=((lo+hi)/2-120)/10,r=13.5+f,a=9.4-.6*f,step=(r-a)/6;
      const slab=(v,w,d)=>solid(0,v,w,d,lo,hi,hi===130?'roof':'wall','metal');
      slab(0,2*r,2*a);
      for(const sign of sides)for(let i=0;i<6;i++){
        const e=(i+.5)*step;
        slab(sign*(a+e),2*(r-e),step);
      }
    }
    // H23 is a circular plan 13 m across. The upper trim is estimated.
    const radius=6.5,n=24,lo=223.55,hi=226.65;
    const rim=(i,y)=>point(radius*Math.cos(i*2*Math.PI/n),y,radius*Math.sin(i*2*Math.PI/n));
    for(let i=0;i<n;i++){
      const panel=(lo,hi)=>[rim(i,lo),rim(i+1,lo),rim(i+1,hi),rim(i,hi)];
      quad(...panel(lo,lo+.55),iron);
      observationGlass.pane(...panel(lo+.55,hi-.4));
      quad(...panel(hi-.4,hi),cream);
      tri(point(0,lo,0),rim(i,lo),rim(i+1,lo),shade);
      tri(point(0,hi,0),rim(i+1,hi),rim(i,hi),cream);
      box(...rim(i,lo+1.625),.14,2.15,.14,yaw,iron);
    }
    surfaces.push({x,z,radius,lo:base+lo,top:base+hi,kind:'roof',material:'metal'});
  }
  observationGlass.finish();
  // Include the terminal cap in the overall published height.
  const start=red?312.6:300,height=red?333:330,cap=red?.28:1.4,step=(height-start-cap)/10;
  for(let i=0;i<10;i++){
    const w=red?1.4-.12*i:3.45-.24*i;
    block(0,start+(i+.5)*step,0,w,step,w,red?iron:i%2?cream:iron);
    solid(0,0,w,w,start+i*step,start+(i+1)*step);
  }
  block(0,height-cap/2,0,cap,cap,cap,red?iron:brass);
  solid(0,0,cap,cap,height-cap,height,'roof');
  return surfaces;
}
