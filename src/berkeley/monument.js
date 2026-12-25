// Anchor each silhouette on the mapped point. All geometry shares the
// district's existing vertex-colour batch and instanced boxes.
export function monument(type,x,z,ground,{box,quad}){
  const base=ground(x,z),surfaces=[];
  const point=(u,h,v)=>[x+u,base+h,z+v];
  const block=(u,h,v,w,d,t,color)=>box(...point(u,h,v),w,d,t,0,color);
  // Use the solid structure for handholds, skipping trim and individual braces.
  const solid=(u,v,width,depth,lo,top,kind='wall',material=type==='arch'?'stone':'metal')=>{
    surfaces.push({x:x+u,z:z+v,width,depth,lo:base+lo,top:base+top,kind,material});
  };
  const cream='#fff0ce',brass='#efb86a',shade='#695260',glass='#35455f';
  // Keep the projecting lip within the climber's reach. The wall supports
  // the rest of the cap so the player can mantle over the moulding.
  const lip=.6,sides=[-1,1];
  if(type==='arch'){
    const stone='#e7cda3',shadow='#b39381';
    // Four independent piers leave both the longitudinal and cross passages open.
    for(const a of sides)for(const b of sides){
      const u=a*14.5,v=b*7.25;
      block(u,8,v,13,24,7.5,stone);
      block(u,1,v,13.7,2,8.1,shadow);
      block(u,2.4,v,13.9,.8,8.2,cream);
      block(u,11,v+b*3.83,9,13,.32,shadow);
      for(let j=-1;j<=1;j++){
        block(u+j*2.55,9.7,v+b*4,2.3,10-Math.abs(j)*3,.65,stone);
        block(u+j*2.55,14-j*j*1.5,v+b*4.2,1.65,2.1,.81,cream);
      }
      block(u,19.5,v,13.8,1,8.1,cream);
      solid(u,v,13,7.5,-4,20);
    }
    for(const a of sides){
      block(a*14.5,23.5,0,13,7,22,stone);
      block(a*14.5,27,0,13.8,1.1,23,cream);
      block(a*14.5,32,0,13,9,22,stone);
      solid(a*14.5,0,13,22,20,36.5);
    }
    // Extrude a semicircle, including the visible underside and keystones.
    function vault(radius,spring,top,depth,center,cross){
      const p=(u,h,v)=>cross?point(center+v,h,u):point(u,h,v);
      for(let i=0;i<16;i++){
        const arc=n=>[radius*Math.cos(n*Math.PI/16),spring+radius*Math.sin(n*Math.PI/16)];
        const [a,b]=arc(i),[c,d]=arc(i+1);
        // Preserve both walkways. Use the higher end of each arch segment
        // for headroom, merging the middle of the span into one crown.
        if(i<=4||i>=12){
          const lo=i===4?spring+radius:Math.max(b,d);
          const mid=i===4?0:(a+c)/2,w=i===4?2*a:a-c;
          if(top>lo){
            if(cross)solid(center,mid,depth*2,w,lo,top);
            else solid(mid,0,w,depth*2,lo,top);
          }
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
    vault(8,27,36.5,11,0,false);
    for(const a of sides)vault(3.5,16.5,20,6.5,14.5*a,true);
    block(0,42.5,0,42,12,22,stone);
    block(0,37,0,43,.85,23,cream);
    block(0,40,0,43.5,1.4,23.5,shadow);
    block(0,41,0,45,1,25,cream);
    for(const a of sides)for(let i=-8;i<=8;i++)block(i*2.35,44.5,a*11,1.7,3.8,.5,shadow);
    block(0,49,0,44,2,24,cream);
    solid(0,0,42,22,36.5,50-lip);
    solid(0,0,44,24,50-lip,50,'roof');
    return surfaces;
  }

  const red=type==='broadcast',iron=red?'#df4932':'#865448';
  // Radius is the outside edge of the frame. Below the second deck each
  // corner is a separate braced leg. Above it they merge into one shaft.
  const sections=red?
    [[0,47,13],[25,36,11],[55,26,9],[85,18,7],[112,13,6],[145,10],[176,8],[204,6],[229,4.5],[250,3.5]]:
    [[0,62,16],[19,52,14],[38,43,12],[57,35,10],[76,29,9],[96,24,8],[115,20],[135,16],[156,13],[179,10.5],[205,8],[231,6.4],[255,5.3],[276,4.5]];
  // Derive a stepped profile from the same rings as the lattice. Keep
  // the four lower legs separate so the plaza under the tower stays open.
  for(let i=1;i<sections.length;i++){
    const [lo,r,w]=sections[i-1],[top,s,t]=sections[i];
    const count=Math.ceil((r-s)/2.5),rise=(top-lo)/count;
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
      const color=red&&i>4&&i%2===0?cream:iron;
      const line=Math.min(1.6,r*.085);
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
      const line=Math.min(1.35,w*.095);
      strut([a,h,a],[b,k,b],line,iron);
      for(const swap of [true,false]){
        const outer=swap?[r,h,a]:[a,h,r],next=swap?[s,k,b]:[b,k,s];
        strut([a,h,a],next,line*.58,iron);
        strut(outer,[b,k,b],line*.58,iron);
        strut([a,h,a],outer,line*.72,iron);
      }
    }
    const [,radius,width]=sections[0],u=radius-width/2;
    const [px,,pz]=p(u,0,u),bottom=Math.min(base-2,ground(px,pz)-2);
    box(px,(base+2+bottom)/2,pz,width+2,base+2-bottom,width+2,0,shade);
    solid(px-x,pz-z,width+2,width+2,bottom-base,2,'wall','stone');
    if(!red){
      const arc=i=>{const a=i*Math.PI/16;return [43*Math.cos(a),12+37*Math.sin(a)]};
      for(let i=0;i<16;i++){
        const [a,b]=arc(i),[c,d]=arc(i+1);
        quad(p(a,b,35),p(c,d,35),p(c,d+2,35),p(a,b+2,35),iron);
        if(b>22)strut([a,b,35],[a*.82,55,35],.34,brass);
      }
    }
  }
  for(const [h,w,d] of red?[[150,34,13],[250,17,9]]:[[57,72,5],[115,43,6],[276,17,7]]){
    block(0,h-d/2,0,w,d,w,glass);
    block(0,h-d+.4,0,w+1,.95,w+1,shade);
    block(0,h-.6,0,w+2,1.2,w+2,red?cream:brass);
    for(const side of sides)for(let j=-4;j<=4;j++){
      block(w*side/2,h-d/2,w*j/9,.55,d,.55,iron);
      block(w*j/9,h-d/2,w*side/2,.55,d,.55,iron);
    }
    solid(0,0,w,w,h-d,h-lip,'wall','glass');
    solid(0,0,w+2,w+2,h-lip,h,'roof');
  }
  const start=red?250:276,step=red?8.3:5.4;
  for(let i=0;i<10;i++){
    const w=(10-i)*.59;
    block(0,start+(i+.5)*step,0,w,step,w,i%2?cream:iron);
    solid(0,0,w,w,start+i*step,start+(i+1)*step);
  }
  block(0,start+10*step,0,1.4,1.4,1.4,brass);
  solid(0,0,1.4,1.4,start+10*step-.7,start+10*step+.7,'roof');
  return surfaces;
}
