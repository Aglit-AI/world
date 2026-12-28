const stone='#e4b881',cream='#f5d9ab',shade='#71493a';
// Local coordinates run along the facade and out into the court.
export function surface(x,z,dx,dz,{box,quad,tri}){
  const p=(a,y,d)=>[x+dx*a+dz*d,y,z+dz*a-dx*d];
  const yaw=-Math.atan2(dz,dx);
  const band=(a,y,d,w,h,depth,t,role)=>box(...p(a,y,d),w,h,depth,yaw,t,role);
  function arch(a,foot,spring,r,w,d,paint,detail=false,open=false){
    const n=detail?18:9;
    const at=(i,radius,offset)=>p(a+radius*Math.cos(i*Math.PI/n),spring+radius*Math.sin(i*Math.PI/n),offset);
    if(!open)band(a,(foot+spring)/2,d,2*r,spring-foot,.048,paint,'pane');
    for(let i=0;i<n;i++){
      tri(p(a,spring,d),at(i+1,r,d),at(i,r,d),paint);
      const face=i===Math.floor(n/2)?cream:i%3?stone:'#c99a69';
      quad(at(i,r,d+.09),at(i+1,r,d+.09),at(i+1,r+w,d+.09),at(i,r+w,d+.09),face);
      quad(at(i,r,d),at(i,r,d+.09),at(i+1,r,d+.09),at(i+1,r,d),shade);
      if(detail)quad(at(i,r+w,d+.12),at(i+1,r+w,d+.12),
        at(i+1,r+w+.12,d+.12),at(i,r+w+.12,d+.12),cream);
    }
    for(const s of [-1,1]){
      const a0=a+s*(r+w*.5);
      band(a0,(foot+spring)/2,d+.04,w,spring-foot,.24,stone);
      band(a0,spring,d+.08,w+.22,.24,.31,cream);
      band(a0,foot+.22,d+.07,w+.13,.44,.26,'#c49163');
      if(detail){
        band(a0,(foot+spring)/2,d+.18,.14,spring-foot,.13,cream);
        for(let i=0;i<6;i++)band(a0,foot+.55+i*(spring-foot-.85)/6,d+.19,.21,.055,.16,'#a97853');
      }
    }
  }
  return {p,band,arch,yaw};
}
