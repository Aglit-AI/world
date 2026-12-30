// Taedong Bridge. OSM 4915476, 1418119034. Taedong-Brücke.jpg
// (11 August 2011) shows stone cutwaters, pale steel polygonal chords,
// lattice bracing above the two traffic lanes and exterior footpaths.
// Ten repeats counted overhead. Section dimensions and rise estimated.
// Emit each bay once, owned by the road segment containing its start.
export function taedongFrame(route,from,l,quad,box){
  const span=route.length/10,step=span/10;
  const [a,b,c]=route.path,bend=route.points[1];
  const seat=17.8-96+.082;
  const point=(s,d,y)=>{
    const p=s<bend?a:b,q=s<bend?b:c;
    const t=s<bend?s:s-bend,run=s<bend?bend:route.length-bend;
    const dx=(q[0]-p[0])/run,dz=(q[1]-p[1])/run;
    return [p[0]+dx*t+dz*d,seat+y,p[1]+dz*t-dx*d];
  };
  // Square-section members in local bridge coordinates. Keep a distinct
  // lower edge in shadow as viewed from the walk outside the portal.
  function bar(s,d,y,t,e,h,w,colour){
    const u=t-s,v=e-d,r=h-y,n=Math.hypot(u,v)||1;
    const across=[-v*w/(2*n),u*w/(2*n),0];
    const m=w/(2*Math.hypot(n,r));
    const high=[-u*r*m/n,-v*r*m/n,n*m];
    const ring=(x,z,b)=>[[1,1],[-1,1],[-1,-1],[1,-1]].map(([j,k])=>
      point(x+j*across[0]+k*high[0],z+j*across[1]+k*high[1],b+k*high[2]));
    const p=ring(s,d,y),q=ring(t,e,h);
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      quad(p[i],p[j],q[j],q[i],colour);
    }
  }
  const steel='#999b9b',bright='#bcbdb9',dark='#646769';
  const heights=[.22,7.28,8.43,9.28,9.78,9.93,9.78,9.28,8.43,7.28,.22];
  for(let i=Math.max(0,Math.ceil((from-.001)/step));i<100&&i*step<from+l-.001;i++){
    const s=i*step,t=s+step,j=i%10,y=heights[j],h=heights[j+1];
    const p=point(s,0,0),q=point(t,0,0),yaw=-Math.atan2(q[2]-p[2],q[0]-p[0]);
    if(!j&&i){
      // Rounded stone nose and battered base, with light cap courses.
      const [x,,z]=p;
      for(let k=0;k<3;k++){
        const base=seat-14.45+k*4.29,w=4.7-k*.32;
        box(x,base+2.15,z,w,4.31,8,yaw,'#968b77');
        for(const sign of [-1,1]){
          for(let r=0;r<4;r++){
            const u=(r+.5)*w/8,depth=4+u;
            const [cx,,cz]=point(s,sign*depth,0);
            box(cx,base+2.15,cz,w*Math.sqrt(1-(2*u/w)**2),4.31,w/8+.015,yaw,'#968b77');
          }
        }
      }
      box(x,seat-1.61,z,4.46,.45,11.46,yaw,'#bbb39e');
      box(x,seat-13.14,z,5.17,.66,12.41,yaw,'#746e62');
    }
    if(j){
      box(p[0],seat+y-.1,p[2],.24,.38,8.26,yaw,steel);
      for(const sign of [-1,1]){
        const [x,,z]=point(s,sign*3.97,0);
        box(x,seat+y/2,z,.34,y,.36,yaw,steel);
        box(x,seat+.36,z,.61,.72,.48,yaw,dark);
        bar(s,sign*3.97,y-1.66,s,sign*2.35,y-.22,.17,steel);
      }
    }
    for(const sign of [-1,1]){
      const d=sign*3.97;
      bar(s,d,y,t,d,h,.46,bright);
      if(j&&j<9){
        bar(s,d,j<5?y-.1:.15,t,d,j<5?.15:h-.1,.24,steel);
        bar(s,d,y-.15,t,-d,h-.15,.135,dark);
      }
      bar(s,d,-.83,t,d,-.83,.64,dark);
    }
  }
}
