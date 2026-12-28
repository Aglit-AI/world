// FSM terrace, revision 1. Edge 2, metres east and outward from the cafe
// study threshold. Furniture only. No door, roof, light or route changes.
export function fsmTerraceDetail({a,c,u,v,nx,nz,yaw,ground,box,tri,quad}){
  // Keep the case and bollards beside the FSM approach, clear of
  // the main bank on the same survey segment.
  const origin=(-274.15-a)*u+(-27.4-c)*v;
  const X=(x,z)=>a+u*(origin+x)+nx*z;
  const Z=(x,z)=>c+v*(origin+x)+nz*z;
  const grade=(x,z)=>ground(X(x,z),Z(x,z));
  const point=(x,y,z)=>[X(x,z),y,Z(x,z)];
  const paint=['#cfc9ba','#cec8b9','#d2ccbd','#cdc8ba'];
  // Turned concrete with a recessed foot and eased rim. Sparse aggregate
  // flecks follow the faces of the casting, independent of sun direction.
  function drum(x,z,phase){
    const base=grade(x,z), n=24;
    const p=(j,r,h)=>point(x+r*Math.cos(j*2*Math.PI/n),base+h,z+r*Math.sin(j*2*Math.PI/n));
    const center=point(x,base+.46,z);
    for(let j=0;j<n;j++){
      const band=(r,y,R,Y,tint)=>quad(p(j,r,y),p(j,R,Y),p(j+1,R,Y),p(j+1,r,y),tint);
      const seed=(j*17+phase)%23;
      band(.505,-.09,.505,.035,'#aea99d');
      band(.505,.035,.54,.055,paint[1]);
      band(.54,.055,.54,.44,paint[seed%4]);
      band(.54,.44,.52,.46,'#d6d0c2');
      tri(center,p(j+1,.52,.46),p(j,.52,.46),'#d3cdbe');
      // Tangent plane at the chord, 1 mm above the surface.
      const angle=(j+.5)*2*Math.PI/n, co=Math.cos(angle), si=Math.sin(angle);
      const r=.54*Math.cos(Math.PI/n)+.001;
      const fleck=(t,h)=>point(x+r*co-t*si,base+h,z+r*si+t*co);
      const t=(seed-11)*.004, h=.095+(seed*7%19)*.016;
      tri(fleck(t-.008,h),fleck(t,h+.009),fleck(t+.012,h+.002),'#b5b1a6');
    }
  }
  drum(2.33,2.78,2);
  drum(4.05,2.82,11);

  // A capped, framed information case. The opaque insert is visible
  // through the frame. No speculative outer glass or readable notices.
  const x=3.18,z=3.94,base=grade(x,z);
  const part=(dx,h,dz,w,H,d,color)=>box(X(x+dx,z+dz),base+h,Z(x+dx,z+dz),w,H,d,yaw,color);
  const metal='#77776f', trim='#adaea4';
  part(0,.05,0,.53,.24,.35,metal);
  part(0,.97,0,.485,1.60,.265,'#b2b2a6');
  for(const side of [-1,1]){
    for(const face of [-1,1])part(side*.265,.97,face*.153,.045,1.6,.045,metal);
    part(side*.252,.97,0,.018,1.52,.25,'#dddace');
    part(0,.97,side*.14,.478,1.52,.014,'#e3dfd2');
    for(const h of [.19,1.75])part(0,h,side*.15,.485,.04,.035,trim);
  }
  // Muted print blocks, in metres on the front insert.
  part(-.05,1.58,.149,.30,.056,.003,'#80958d');
  part(.086,1.30,.149,.175,.29,.003,'#cdc3ae');
  for(let j=0;j<5;j++)part(-.12,1.43-j*.052,.149,j===4?.097:.153,.012,.003,'#aaa99f');
  part(0,.86,.149,.402,.058,.003,'#ba9675');
  part(0,.59,.149,.375,.35,.003,'#c9cec3');
  part(0,1.80,0,.42,.06,.25,metal);
  part(0,1.86,0,.69,.06,.48,trim);
  part(0,1.90,0,.62,.02,.42,'#c1c0b5');
}
