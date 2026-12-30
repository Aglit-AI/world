// Both visual spans share this contact point. An upward pass never
// catches a foot. Takeoff, edge falls and dismounts use normal player physics.
export function slacklineSurface(lines,origin,frame){
  let riding=null;
  function release(){
    if(riding){
      riding.loaded=false;
      riding.bend(.5,.075);
      riding=null;
    }
  }
  function touch(p,x,z,nextY,now,walking){
    if(!frame.home||p.ride||p.deck||p.seat||p.climb?.on){release();return -Infinity;}
    if(!walking&&nextY>=p.pos.y){release();return -Infinity;}
    for(const line of lines){
      if(walking&&riding!==line)continue;
      const {ends:[a,b]}=line;
      const dx=b.x-a.x,dz=b.z-a.z,len2=dx*dx+dz*dz;
      const u=x-origin.x-a.x,v=z-origin.z-a.z;
      const t=(u*dx+v*dz)/len2;
      if(t<.085||t>.915||(u*dz-v*dx)**2>len2*(walking?.32:.275)**2)continue;
      const mid=4*t*(1-t);
      const top=origin.y+a.y+(b.y-a.y)*t+.02;
      const surface=top-mid*.19;
      if(walking?Math.abs(p.pos.y-surface)>.3:p.pos.y<surface-.035||nextY>surface)continue;
      if(line!==riding){
        release();
        riding=line;
        line.loaded=true;
        line.hit=now;
        line.impact=(line.impact||0)+1;
      }
      const age=now-line.hit;
      const sag=mid*(.19+.092*Math.sin(age*17)*Math.exp(-4.2*age));
      const at=line.bend(t,sag);
      // A little balance assist lets a touch joystick travel along the narrow strap.
      const drift=Math.abs((p.vel.x*dz-p.vel.z*dx)/Math.sqrt(len2));
      const follow=walking?(drift>1.7?0:.21):.87;
      p.pos.x=x+(origin.x+at.x-x)*follow;
      p.pos.z=z+(origin.z+at.z-z)*follow;
      return top-sag;
    }
    release();
    return -Infinity;
  }
  return {touch,release,get riding(){return riding;}};
}
