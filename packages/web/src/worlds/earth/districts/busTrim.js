// Fittings are baked into the occupied shell, with no extra draw per seat.
export function fittings(box,face,rail,metal,dark){
  function bar(a,b,r,color=rail){
    const [x,y,z]=a,dx=b[0]-x,dy=b[1]-y,dz=b[2]-z;
    const len=Math.hypot(dx,dy,dz),h=Math.hypot(dx,dz);
    const u=h?[dz/h,0,-dx/h]:[1,0,0];
    const v=[dy*u[2]/len,(dz*u[0]-dx*u[2])/len,-dy*u[0]/len];
    const point=(p,i)=>p.map((d,k)=>d+r*(u[k]*Math.cos(i*Math.PI/4)+v[k]*Math.sin(i*Math.PI/4)));
    for(let i=0;i<8;i++)face(point(a,i),point(a,i+1),point(b,i+1),point(b,i),color);
  }
  function chair(x,y,z,cloth,handle=true){
    // Rounded outer shell and a separate contoured upholstered insert.
    function pad(width,bottom,height,back,depth,r,lean,color){
      const near=[],far=[];
      for(let j=0;j<4;j++)for(let i=0;i<=3;i++){
        const a=(j+i/3)*Math.PI/2;
        const px=x+((j===0||j===3)?1:-1)*(width/2-r)+r*Math.cos(a);
        const py=(j<2?height-r:r)+r*Math.sin(a);
        near.push([px,y+bottom+py,z+back-py*lean]);
        far.push([px,y+bottom+py,z+back+depth-py*lean]);
      }
      for(let i=0;i<16;i++){
        const j=(i+1)%16;
        face(near[i],near[j],far[j],far[i],color);
        if(i>0&&i<15)face(near[0],near[i],near[j],near[0],color),
          face(far[0],far[j],far[i],far[0],color);
      }
    }
    box(x,y+.195,z,.095,.39,.15,metal);
    box(x,y+.028,z,.32,.055,.26,dark);
    pad(.58,.337,.092,-.232,.458,.042,0,dark);
    pad(.55,.397,.092,-.184,.43,.045,0,cloth);
    pad(.58,.395,.67,-.217,.08,.093,.115,'#243b53');
    pad(.514,.46,.557,-.147,.064,.068,.115,cloth);
    if(!handle)return;
    for(const side of [-1,1]){
      const a=x+.183*side;
      bar([a,y+.987,z-.271],[a,y+1.117,z-.303],.019);
      bar([a,y+1.117,z-.303],[x+.145*side,y+1.15,z-.308],.019);
      box(a,y+.994,z-.295,.055,.065,.031,metal);
    }
    bar([x-.148,y+1.15,z-.308],[x+.148,y+1.15,z-.308],.02);
  }
  return {bar,chair};
}
