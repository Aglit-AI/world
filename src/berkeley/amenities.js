// Fit equipment inside the mapped polygon. Use its long edge for orientation.
export function layout(ring,inside){
  let longest=0,angle=0;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],length=Math.hypot(u-x,v-z);
    if(length>longest){longest=length;angle=Math.atan2(z-v,u-x)}
  }
  const c=Math.cos(angle),s=Math.sin(angle);
  const a=ring.map(([x,z])=>x*c-z*s),b=ring.map(([x,z])=>x*s+z*c);
  const mid=l=>(Math.max(...l)+Math.min(...l))/2;
  const x=mid(a)*c+mid(b)*s,z=mid(b)*c-mid(a)*s;
  let w=(Math.max(...a)-Math.min(...a))*.46,d=(Math.max(...b)-Math.min(...b))*.46;
  if(!inside(x,z,ring))return;
  const valid=()=>[-1,0,1].every(i=>[-1,0,1].every(j=>inside(x+i*w*c+j*d*s,z-i*w*s+j*d*c,ring)));
  while(Math.min(w,d)>2&&!valid()){w*=.83;d*=.83}
  if(Math.min(w,d)<=2)return;
  return {x,z,w:Math.max(w,d),d:Math.min(w,d),angle:angle+(d>w?Math.PI/2:0)};
}

export function recreation(site,{box,quad,put,ground,inside}){
  const fit=layout(site.ring,inside);
  if(!fit)return;
  const {x,z,angle}=fit,c=Math.cos(angle),s=Math.sin(angle);
  const w=Math.min(65,fit.w),d=Math.min(40,fit.d);
  const point=(i,j,h=0)=>{const a=x+i*c+j*s,b=z-i*s+j*c;return [a,ground(a,b)+h,b]};
  const piece=(i,j,h,width,height,depth,color)=>box(...point(i,j,h),width,height,depth,angle,color);
  function patch(i,j,u,v,col,h=.07){
    const nx=Math.ceil((u-i)/3),nz=Math.ceil((v-j)/3);
    for(let a=0;a<nx;a++)for(let b=0;b<nz;b++){
      const left=i+(u-i)*a/nx,right=i+(u-i)*(a+1)/nx,top=j+(v-j)*b/nz,bottom=j+(v-j)*(b+1)/nz;
      quad(point(left,top,h),point(left,bottom,h),point(right,bottom,h),point(right,top,h),col);
    }
  }
  if(site.kind==='playground'){
    patch(-w,-d,w,d,'#d5a570');
    const wood='#874b3d',gold='#ffb841',mint='#248f94',red='#d4544a';
    const a=-Math.min(3,w*.47);
    for(const i of [-.72,.72])for(const j of [-.72,.72])piece(a+i,j,1.32,.13,2.56,.13,wood);
    piece(a,0,1.46,1.65,.2,1.65,mint);
    for(let k=0;k<4;k++)piece(a,0,2.64+.19*k,2.15-.45*k,.21,2.15-.45*k,k%2?red:'#ed7951');
    for(let k=0;k<6;k++)piece(a-.93,-.02,.24+k*.21,.48,.09,1.06,gold);
    // Inclined chute and contrasting side rails.
    const ramp=(t,j)=>point(a+.76+2.32*t,j,1.56-1.39*t*t*(3-2*t));
    for(let i=0;i<10;i++){
      const u=i/10,v=(i+1)/10;
      quad(ramp(u,-.44),ramp(u,.44),ramp(v,.44),ramp(v,-.44),'#48bfd0');
      for(const j of [-.46,.46])piece(a+.88+2.32*u,j,1.6-1.38*u*u*(3-2*u),.26,.19,.1,mint);
    }
    if(w>5){
      for(const i of [2.1,5])piece(i,0,1.41,.17,2.7,.17,red);
      piece(3.55,0,2.8,3.28,.2,.22,gold);
      for(const i of [2.9,4.2]){
        for(const k of [-.33,.33])piece(i+k,0,1.7,.046,2.12,.046,wood);
        piece(i,0,.64,.83,.14,.41,mint);
      }
    }
    if(d>3.4)put('bench',...point(0,-d+.65,.09),angle,1,1,1,wood);
    return;
  }
  const court=/tennis|basketball|volleyball/.test(site.sport)||(!site.sport&&w<19);
  const white='#fff7d7',turf=court?'#468d97':'#76ae5b';
  for(let i=0;i<10;i++)patch(w*(i/5-1),-d,w*((i+1)/5-1),d,i%2||court?turf:'#7dbb61');
  for(const sign of [-1,1]){
    const u=sign*(w-.46),v=sign*(d-.46);
    patch(u-.08,-d+.38,u+.08,d-.38,white,.115);
    patch(-w+.38,v-.08,w-.38,v+.08,white,.115);
    if(court)patch(-w*.52,v*.72-.07,w*.52,v*.72+.07,white,.115);
    if(!court&&(!site.sport||site.sport==='soccer')&&d>6){
      const post=Math.min(3.6,d*.27);
      for(const j of [-post,post])piece(u,j,1.27,.16,2.44,.16,white);
      piece(u,0,2.49,.18,.16,post*2+.16,white);
    }
  }
  patch(-.08,-d+.4,.08,d-.4,white,.115);
  if(court&&site.sport!=='basketball'){
    for(const j of [-d+.3,d-.3])piece(0,j,.65,.1,1.2,.1,'#373b57');
    for(let k=1;k<=8;k++)piece(0,0,.2+k*.11,.04,.034,d*2-.6,k===8?white:'#364362');
  }
}

// A facade faces the nearest street when one is mapped in its block.
export function frontage(b,paths){
  const rim=b.rim[0];let best=-Infinity,front;
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[u,v]=rim[(i+1)%rim.length],l=Math.hypot(u-x,v-z);
    if(l<4.5)continue;
    const a=(x+u)/2,c=(z+v)/2,nx=(v-z)/l,nz=(x-u)/l;
    let distance=45;
    for(const [p,q] of paths){
      const dx=p-a,dz=q-c;
      if(Math.abs(dx)>45||Math.abs(dz)>45||dx*nx+dz*nz<0)continue;
      distance=Math.min(distance,Math.hypot(dx,dz));
    }
    const score=Math.min(l,18)*.6-distance;
    if(score>best){best=score;front={i,a,c,nx,nz,l,yaw:Math.atan2(nx,nz)}}
  }
  return front;
}
export function storefront(b,{ground,box,put,quad}){
  const {a,c,nx,nz,l,yaw}=b.front;
  const y=ground(a,c),w=Math.min(l-.6,7.4),h=Math.min(3.45,b.eave-y-.36);
  if(h<2.45)return;
  const point=(u,v,d)=>[a+nz*u+nx*d,y+v,c-nx*u+nz*d];
  const piece=(u,v,d,width,height,depth,color)=>box(...point(u,v,d),width,height,depth,yaw,color);
  const bakery=['bakery','pastry','confectionery'].includes(b.style),cafe=b.kind==='cafe',tint=bakery?'#b87330':cafe?'#277b70':b.kind==='restaurant'?'#bb423e':'#495d91';
  const cream='#fff0c6',wood='#5f3940';
  piece(0,h*.47,.38,w,h*.94,.25,wood);
  piece(0,h*.48,.54,w-.24,h*.82,.13,'#ffc773');
  for(const i of [-.46,-.25,-.11,.11,.25,.46])piece(w*i,h*.47,.65,.105,h*.91,.14,wood);
  piece(0,h*.47,.69,1.22,h*.91,.15,tint);
  piece(0,h*.62,.79,.92,h*.45,.08,'#ffe293');
  for(let i=0;i<11;i++){
    const left=(i/11-.5)*w,right=((i+1)/11-.5)*w,col=i%2?cream:tint;
    quad(point(left,h,.3),point(left,h-.47,1.69),point(right,h-.47,1.69),point(right,h,.3),col);
    piece((left+right)/2,h-.56,1.68,w/11,.2,.08,col);
  }
  for(const sign of [-1,1]){
    put('lantern',...point(sign*(w/2-.19),h-1.36,.71),yaw,.49,.49,.49,tint);
    if(cafe&&w>5.8){
      put('table',...point(sign*2,.03,2.16),yaw,.5,.87,.9,wood);
      put('vase_tall',...point(sign*2,.74,2.16),yaw,.5,.5,.5,cream);
    }
    if(!cafe)put('barrel',...point(sign*(w/2-.44),0,1.17),yaw,.86,.86,.86,wood);
  }
  // A projecting carved sign, with a cup or a pair of chopsticks.
  const u=w*.36;
  piece(u,h+.11,1.12,.11,.1,2,wood);
  piece(u,h-.25,1.98,.95,.68,.12,tint);
  if(bakery){
    piece(u,h-.29,2.06,.6,.21,.05,cream);
    piece(u,h-.15,2.06,.43,.09,.05,cream);
    for(const k of [-1,0,1])piece(u+k*.13,h-.2,2.11,.04,.11,.035,tint);
  }else if(cafe){
    piece(u,h-.27,2.06,.38,.25,.05,cream);
    piece(u+.22,h-.23,2.06,.13,.12,.05,cream);
    piece(u,h-.45,2.06,.56,.045,.05,cream);
  }else for(const k of [-1,1])piece(u+.1*k,h-.25,2.06,.052,.48,.05,cream);
}
