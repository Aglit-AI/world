// Pick one real authored interior for distant glass. The physical door path
// remains independent. Projection uses the previous rendered camera and
// backing-buffer pixels, so a reduced resolution also reduces preload work.
export function streetBudget(){
  let now=0,frameMs=17,x=0,z=0,settle=0,choice,since=0,keepUntil=0;
  let matrix,projection,height,offset;
  function begin(three,origin,a,b){
    const tick=performance.now(),dt=tick-now;
    if(now&&dt>0&&dt<250){
      frameMs+=(dt-frameMs)*.08;
      if(((a-x)**2+(b-z)**2)>(.016*dt)**2)settle=tick+170;
    }else{
      // choose() resets dwell when the candidate changes. A long frame
      // alone must not restart the same visible room's admission timer.
      frameMs=17;
    }
    x=a;z=b;now=tick;
    matrix=three.camera.matrixWorldInverse.elements;
    projection=three.camera.projectionMatrix.elements;
    height=three.renderer.domElement.height;
    offset=origin;
  }
  function score(v,d2,current){
    if(d2>(current?132**2:110**2))return Infinity;
    // Walking up to a door must work even while looking back.
    if(d2<20**2)return d2*(current ? .8 : 1);
    // A slow frame is not movement. Keep the near zone eligible even on slow phones.
    if(!current&&d2>40**2&&(now<settle||frameMs>42))return Infinity;
    const m=matrix,px=offset.x+v.x,pz=offset.z+v.z;
    const h=Math.min(20,v.ceiling||6),radius=Math.min(34,v.half||8);
    const py=offset.y+(v.floor??v.front?.y??0)+h*.5;
    const depth=-(m[2]*px+m[6]*py+m[10]*pz+m[14]);
    if(depth<=0)return Infinity;
    const margin=current?1.25:1;
    const u=Math.abs(m[0]*px+m[4]*py+m[8]*pz+m[12]);
    const w=Math.abs(m[1]*px+m[5]*py+m[9]*pz+m[13]);
    if((u-radius)*projection[0]>depth*margin||(w-h*.5)*projection[5]>depth*margin)return Infinity;
    // A two-metre opening must cover several pixels before loading its room.
    if(height*projection[5]<(current?3:5)*depth)return Infinity;
    const side=u*projection[0]/depth;
    return d2*(1+side*side)*(current ? .68 : 1);
  }
  function choose(next,current){
    if(choice!==next){choice=next;since=now}
    if(next&&next===current){keepUntil=now+900;return next}
    if(next&&((next.x-x)**2+(next.z-z)**2<20**2||now-since>=(frameMs>28?300:145))){
      keepUntil=now+900;
      return next;
    }
    // Bridge brief pans, but never hold detached fronts or distant tiles.
    if(current&&now<keepUntil&&(current.x-x)**2+(current.z-z)**2<132**2&&
       (!current.remote||current.front))return current;
  }
  // Resume after paint. Only detached, unmounted geometry may be yielded.
  function pause(){
    return new Promise(resolve=>requestAnimationFrame(()=>setTimeout(resolve,0)));
  }
  async function assemble(steps,signal){
    let start=performance.now();
    for(;;){
      if(signal.aborted){
        steps.return();
        throw signal.reason;
      }
      const part=steps.next();
      if(part.done)return part.value;
      if(performance.now()-start>=(frameMs>28?2:4)){
        await pause();
        start=performance.now();
      }
    }
  }
  return {begin,score,choose,pause,assemble};
}
