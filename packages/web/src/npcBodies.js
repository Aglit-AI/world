// World-space feet, shared by the village and streamed destinations. Keep
// NPCs out of the static obstacle map because their routes change every frame.
export function bodySweep(){
  const near=[];
  let last=-1,list,ox=0,oz=0;
  return function resolve(G,p,r,out){
    const a=p.pos,npcs=G.npcs;
    if(!npcs?.length||p.ride?.car||p.ride?.rocket||p.deck||p.seat||G.sys.space||!Number.isFinite(a.y))return false;
    const frame=G.time.frame;
    if(list!==npcs||last!==frame||Math.abs(a.x-ox)>3||Math.abs(a.z-oz)>3){
      near.length=0;last=frame;list=npcs;ox=a.x;oz=a.z;
      for(let i=0;i<npcs.length;i++){
        const n=npcs[i];
        if(n.visible&&!n.down&&Math.abs(n.x-ox)<12&&Math.abs(n.z-oz)<12)near.push(n);
      }
    }
    if(!near.length)return false;
    const radius=Math.max(.24,Math.min(1.6,r))+.31;
    let x=a.x,z=a.z,dx=out.x-x,dz=out.z-z,hit=false;
    for(let pass=0;pass<3;pass++){
      let first=1,body=null;
      const speed2=dx*dx+dz*dz;
      for(const n of near){
        if(!n.visible||n.down||!Number.isFinite(n.y)||n.y-a.y>=1.57||a.y-n.y>=(n.humanoid?.height||1.68)-.08)continue;
        const u=x-n.x,v=z-n.z,dist=u*u+v*v-radius*radius,toward=u*dx+v*dz;
        if(dist<-.00001){
          if(toward>0)continue;
          body=n;first=0;break;
        }
        if(toward>=0||speed2<1e-12)continue;
        const disc=toward*toward-speed2*dist;
        if(disc<=0)continue;
        const t=Math.max(0,(-toward-Math.sqrt(disc))/speed2);
        if(t<first){first=t;body=n}
      }
      if(!body){x+=dx;z+=dz;break}
      hit=true;x+=dx*first;z+=dz*first;dx*=1-first;dz*=1-first;
      let nx=x-body.x,nz=z-body.z;
      const len=Math.hypot(nx,nz);
      if(len>.00001){nx/=len;nz/=len}else{nx=1;nz=0}
      // Limit recovery if an NPC walked into a stationary player.
      const push=Math.max(0,Math.min(.08,radius-len+.0001));
      x+=nx*push;z+=nz*push;
      const inward=Math.min(0,dx*nx+dz*nz);
      dx-=nx*inward;dz-=nz*inward;
    }
    if(hit){out.x=x;out.z=z}
    return hit;
  }
}
