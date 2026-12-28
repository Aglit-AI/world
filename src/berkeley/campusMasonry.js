const stone='#e4b881',cream='#f5d9ab',shade='#71493a';
// Local coordinates run along the facade and out into the court.
export function surface(x,z,dx,dz,{box,quad,tri}){
  const p=(a,y,d)=>[x+dx*a+dz*d,y,z+dz*a-dx*d];
  const yaw=-Math.atan2(dz,dx);
  const band=(a,y,d,w,h,depth,t,role)=>box(...p(a,y,d),w,h,depth,yaw,t,role);
  // Opt in only for a window on a deferred district wall. openPanes
  // resolves one rectangle against that wall. Fill its upper corners
  // back to the exact same arc as the stone trim. No extra glass mesh.
  function glazedArch(a,foot,spring,r,w,d,paint,detail=false,wallTint=stone){
    drawArch(a,foot,spring,r,w,d,paint,detail,false,wallTint);
  }
  function arch(a,foot,spring,r,w,d,paint,detail=false,open=false){
    drawArch(a,foot,spring,r,w,d,paint,detail,open,null);
  }
  function drawArch(a,foot,spring,r,w,d,paint,detail,open,wallTint){
    const n=detail?18:9;
    const at=(i,radius,offset)=>p(a+radius*Math.cos(i*Math.PI/n),spring+radius*Math.sin(i*Math.PI/n),offset);
    const glazed=wallTint!=null;
    const crown=spring+r,back=-.05;
    if(glazed){
      // legacyPanes places the sheet on the far side of its .048 m box.
      band(a,(foot+crown)/2,back+.024,2*r,crown-foot,.048,paint,'pane');
      const left=a-r,right=a+r;
      quad(p(left,foot,back),p(right,foot,back),p(right,foot,d),p(left,foot,d),shade);
      for(const edge of [left,right])
        quad(p(edge,foot,back),p(edge,foot,d),p(edge,spring,d),p(edge,spring,back),shade);
    }else if(!open)band(a,(foot+spring)/2,d,2*r,spring-foot,.048,paint,'pane');
    for(let i=0;i<n;i++){
      if(glazed){
        const left=at(i+1,r,0),right=at(i,r,0);
        const topLeft=[left[0],crown,left[2]],topRight=[right[0],crown,right[2]];
        if(left[1]<crown)tri(left,topLeft,topRight,wallTint);
        if(right[1]<crown)tri(left,topRight,right,wallTint);
      }else tri(p(a,spring,d),at(i+1,r,d),at(i,r,d),paint);
      const face=i===Math.floor(n/2)?cream:i%3?stone:'#c99a69';
      quad(at(i,r,d+.09),at(i+1,r,d+.09),at(i+1,r+w,d+.09),at(i,r+w,d+.09),face);
      const inner=glazed?back:d;
      quad(at(i,r,inner),at(i,r,d+.09),at(i+1,r,d+.09),at(i+1,r,inner),shade);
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
  return {p,band,arch,glazedArch,yaw};
}
