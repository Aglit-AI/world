// McLaughlin Hall, east entrance. The transportation library is inside,
// not a retail frontage. The portico proportions are a visual approximation.
// https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
// https://engineeringscience.berkeley.edu/facility/mclaughlin-hall/
// University Drive elevation. Approximate bay spacing beneath the attic.
// Leave the east portico and its door registration to the existing artist.
function gladeWall(b,ring,sign,box,ground,tri){
  // Keep the generic entry available when the east portico failed to mount.
  if(!b.doors?.some(door=>door.primary&&door.length===3.54))return false;
  const [x,z,ha]=ring[8],[u,v,hb]=ring[7];
  const L=Math.hypot(u-x,v-z),top=Math.min(ha,hb,b.eave),H=top-b.base;
  if(!(L>47&&L<48&&H>12&&H<31&&u>x&&v<z&&sign===1))return false;
  const dx=(u-x)/L,dz=(v-z)/L,yaw=Math.atan2(-dz,dx);
  const stone='#e1dcd1',cap='#f4ede0',shadow='#938c82';
  const steel='#293440',glass='#445768';
  function slab(d,y,w,h,tint,p,t){
    box(x+dx*d-dz*p,b.base+y*H,z+dz*d+dx*p,w,h*H,t,yaw,tint);
  }
  slab(L/2,.5,L,1,stone,.055,.09);
  for(const y of [.32,.795,.976]){
    slab(L/2,y-.011,L,.009,shadow,.15,.13);
    slab(L/2,y,L,.012,cap,.19,.25);
  }
  const pitch=(L-4)/11;
  for(let j=0;j<11;j++){
    const d=2+(j+.5)*pitch,w=pitch*.56;
    // Paired lower lights, double-height steel windows and inset attic.
    for(const side of [-1,1]){
      const center=d+side*w*.29;
      slab(center,.212,w*.39,.123,steel,.13,.05);
      slab(center,.212,w*.32,.114,glass,.167,.039);
      slab(center,.226,w*.32,.004,steel,.2,.038);
      slab(center,.146,w*.46,.008,cap,.19,.22);
    }
    slab(d,.555,w+.25,.414,shadow,.13,.055);
    slab(d,.555,w,.397,glass,.17,.047);
    for(let k=-1;k<=1;k++)slab(d+k*w/4,.555,.057,.397,steel,.206,.04);
    for(let k=-3;k<=3;k++)slab(d,.555+k*.05,w,k===0?.006:.003,steel,.21,.04);
    slab(d,.344,w+.46,.012,cap,.23,.29);
    slab(d,.886,w*.72,.102,shadow,.13,.055);
    slab(d,.886,w*.61,.092,glass,.17,.045);
    slab(d,.886,.075,.092,steel,.21,.04);
  }
  for(const end of [1.1,L-1.1]){
    for(let k=-3;k<=3;k++)slab(end+k*.15,.555,.082,.435,cap,.135,.062);
  }
  // Southwest planting strip only. Keep the crossing and uphill path clear.
  function bed(d,p){
    const a=x+d*dx-p*dz,c=z+d*dz+p*dx,y=ground(a,c);
    return (h,w,r,t,color)=>box(a,y+h,c,w,r,t,yaw,color);
  }
  for(let j=0;j<6;j++){
    const d=.65+j*1.26,edge=bed(d,2.12),plant=bed(d,1.42);
    edge(.17,1.27,.69,.28,'#877e70');
    plant(.69,.13,1,.13,'#645242');
    const h=1.17+[0,.12,.04,.24,.43,.31][j];
    // Keep the crown within the bed. Follow the grade independently
    // at each trunk instead of stretching a single hedge across the slope.
    const cx=x+d*dx-1.42*dz,cz=z+d*dz+1.42*dx,cy=ground(cx,cz);
    const crown=(k,r,dy)=>{
      const theta=k*Math.PI/4+.21*j,u=r*.8*Math.cos(theta),v=r*.54*Math.sin(theta);
      return [cx+u*dx-v*dz,cy+h+dy,cz+u*dz+v*dx];
    };
    const base=crown(0,0,-.65),top=crown(0,0,.58);
    for(let k=0;k<8;k++){
      const a=crown(k,1,-.11),b=crown(k+1,1,-.11);
      const c=crown(k,.76,.33),e=crown(k+1,.76,.33);
      tri(base,a,b,'#354830');
      tri(a,c,e,'#435d37');tri(a,e,b,'#476039');
      tri(c,top,e,(k+j)%3?'#647942':'#71864b');
    }
  }
  const lamp=bed(.43,2.12),iron='#393b39';
  lamp(.63,.33,.31,.33,iron);
  lamp(2.22,.112,3.04,.112,iron);
  lamp(3.69,.31,.12,.31,iron);
  lamp(4,.33,.52,.33,'#ffe6ae');
  lamp(4.31,.49,.12,.49,iron);
  lamp(4.42,.23,.15,.23,iron);
  return true;
}

export function mclaughlin(b,{ring,i,sign,ground,box,tri,signs}){
  if(i===7&&ring===b.rim[0]&&ring.length===9)return gladeWall(b,ring,sign,box,ground,tri);
  if(i<3||i>6||ring!==b.rim[0]||ring.length!==9)return false;
  const [a,c]=ring[3],[e,f]=ring[7],length=Math.hypot(e-a,f-c);
  if(length<20||length>21)return false;
  if(i!==3)return true;
  // Edges 3–6 form a single wall. Center the portal on the raised middle bay.
  const x=(ring[5][0]+ring[6][0])/2,z=(ring[5][1]+ring[6][1])/2;
  const nx=sign*(f-c)/length,nz=sign*(a-e)/length,yaw=Math.atan2(nx,nz);
  const pt=(d,h,p)=>[x+nz*d+nx*p,h,z-nx*d+nz*p];
  const foot=d=>ground(x+nz*d+nx*.45,z-nx*d+nz*.45);
  const base=foot(0),top=Math.min(ring[3][2],ring[7][2],b.eave);
  const stone='#e6dece',cream='#faf2df',shadow='#a79986',glass='#344758';
  const slab=(d,y,w,h,color,p=.19,t=.12)=>box(...pt(d,y,p),w,h,t,yaw,color);
  // Light limestone, recessed steel casements, continuous belt courses.
  slab(0,(top+b.base)/2,length,top-b.base,stone,.075,.12);
  for(const h of [top-.36,top-.84,base+4.24]){
    slab(0,h-.17,length,.13,shadow,.23,.17);
    slab(0,h,length,.23,cream,.29,.34);
  }
  function windowBay(d,y,w,h){
    slab(d,y,w+.34,h+.3,shadow);
    slab(d,y,w,h,glass,.27,.08);
    slab(d,y,w,.085,stone,.34,.08);
    for(const side of [-1,1])slab(d+side*w/6,y,.065,h,stone,.34,.08);
    slab(d,y-h/2-.14,w+.55,.22,cream,.35,.35);
  }
  for(const side of [-1,1])for(const bay of [5.1,8.3]){
    for(let j=0;j<3;j++)windowBay(side*bay,base+2.36+j*4.63,1.87,2.83);
    const h=base+.52-foot(side*bay);
    if(h>1.5)windowBay(side*bay,base+.35-h*.4,1.87,h*.67);
  }
  // Pair of lightly fluted shafts framing the double doors and transom.
  slab(0,base+3.85,5.52,7.8,shadow,.24,.2);
  slab(0,base+3.84,4.92,7.72,glass,.37,.12);
  slab(0,base+1.72,3.54,3.63,'#473d32',.49,.15);
  for(const side of [-1,1]){
    slab(side*.824,base+2.02,1.38,2.42,glass,.61,.11);
    slab(side*.17,base+1.24,.064,.68,'#deb771',.7,.1);
    slab(side*.85,base+5.59,.09,4.04,stone,.5);
    const d=side*3.02,lo=foot(d)-.2,hi=base+7.58;
    slab(d,lo+.52,1.18,1.04,stone,.49,.93);
    slab(d,(lo+hi)/2,.79,hi-lo,cream,.49,.7);
    for(const j of [-1,0,1])slab(d+j*.2,(lo+hi+1)/2,.052,hi-lo-1,stone,.85,.045);
    for(const [h,w] of [[lo+1.05,1.07],[hi-.21,.99],[hi,1.32]])slab(d,h,w,.22,cream,.54,.96);
  }
  for(const h of [3.5,5.53])slab(0,base+h,4.98,.16,stone,.61,.18);
  const head=base+8.42;
  slab(0,head,7.57,1.38,stone,.56,1.03);
  slab(0,head+.79,8.15,.28,cream,.62,1.24);
  tri(pt(-4,head+.91,1),pt(4,head+.91,1),pt(0,head+2.31,1),cream);
  tri(pt(-3,head+1.04,1.02),pt(3,head+1.04,1.02),pt(0,head+2.09,1.02),stone);
  windowBay(0,base+12.87,3.24,2.47);
  signs.push({name:'ENGINEERING',engraved:true,theme:{tint:stone},front:{a:x,c:z,nx,nz,l:6.4},
    plaque:head,letterHeight:.72,projection:1.095});
  b.doors.push({x,z,primary:true,normal:yaw,length:3.54,y:base});
  return true;
}
