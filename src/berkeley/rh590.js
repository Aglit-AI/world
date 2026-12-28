// Building 101, 590 20th St. Proportions estimated from Goodshoped35110s'
// 2007 public-domain photograph, with the restored iron gates described by RH.
// https://commons.wikimedia.org/wiki/File:OldBethelemSteelHeadquartersInSanFranciscoAt20thAndIllinois.jpg
// https://ir.rh.com/news-events/detail/18/rh-announces-the-opening-of-rh-san-francisco-the-gallery-at-the-historic-bethlehem-steel-building
export function rhCorner(b,frame){
  if(b.model||b.lift||b.tiered||b.inferred||b.height<16||b.height>23)return;
  const r=b.rim[0],n=r.length;
  if(n<5)return;
  const [lat,lon]=frame.coords(b.x,b.z);
  if(Math.abs(lat-37.76095)>.00032||Math.abs(lon+122.38720)>.0004)return;
  // Southwest chamfer endpoints on the OpenFreeMap z14 outline.
  const [ex,ez]=frame.position(37.760686,-122.387368);
  const [wx,wz]=frame.position(37.760740,-122.387436);
  for(let i=0;i<n;i++){
    const [x,z]=r[i],[u,v]=r[(i+1)%n];
    const match=(a,c,d,f)=>Math.hypot(a-ex,c-ez)<2&&Math.hypot(d-wx,f-wz)<2;
    if(!match(x,z,u,v)&&!match(u,v,x,z))continue;
    const prev=(i+n-1)%n,next=(i+1)%n;
    const [a,c]=r[prev],[d,f]=r[(i+2)%n];
    if(Math.hypot(a-x,c-z)>30&&Math.hypot(d-u,f-v)>30)return {i,prev,next};
  }
}

export function rhWall(b,{i,x,z,u,v,l,sign,base,wall,box,ground}){
  const corner=i===b.rh.i;
  if(!corner&&i!==b.rh.prev&&i!==b.rh.next)return false;
  const dx=(u-x)/l,dz=(v-z)/l,nx=sign*dz,nz=-sign*dx,yaw=-Math.atan2(dz,dx);
  const h=wall-base,mid=l/2,cream='#e7d9bf',stone='#c3b49b',light='#f6ead4',glass='#43515a';
  const at=(s,y,w,r,t,depth=.12,q=.06)=>
    box(x+s*dx+q*nx,base+y*h,z+s*dz+q*nz,w,r*h,depth,yaw,t);
  // Keep the tenant in map search. The historic bays have no verified shop plaques.
  at(mid,.665,l,.65,cream);
  at(mid,.35,l,.028,light,.54);
  at(mid,.921,l,.024,stone,.42);
  at(mid,.957,l,.036,light,.88);
  at(mid,.986,l,.021,cream,.61);
  const count=corner?1:Math.round(l/5.5),pitch=l/count;
  for(let k=0;k<count;k++){
    const s=(k+.5)*pitch,w=Math.min(4,pitch*.68);
    for(const y of [.492,.785]){
      at(s,y,w,.201,glass,.09,.155);
      for(const side of [-1,1])at(s+side*w/6,y,.11,.208,cream,.12,.21);
      at(s,y+.043,w,.008,stone,.12,.21);
      at(s,y-.105,w+.3,.013,light,.45,.17);
    }
    at(s,.638,w,.074,stone,.12,.14);
    at(s,.638,w-.38,.055,cream,.12,.17);
    if(corner)continue;
    at(s,.166,pitch,.332,stone,.14);
    at(s,.052,w*.8,.054,glass,.08,.13);
    at(s,.219,w,.166,glass,.09,.14);
    for(const side of [-1,1])at(s+side*w/6,.219,.12,.17,cream,.12,.19);
    at(s,.106,pitch,.017,light,.38);
  }
  for(let k=0;k<=count;k++){
    const s=k===0?.48:k===count?l-.48:k*pitch;
    at(s,.641,.78,.533,light,.36,.18);
    for(const d of [-.21,0,.21])at(s+d,.641,.058,.497,stone,.05,.36);
    for(const y of [.379,.899])at(s,y,1.15,.031,cream,.55,.21);
  }
  if(!corner)return true;
  const a=x+mid*dx,c=z+mid*dz,grade=ground(a+nx*1.8,c+nz*1.8)-base;
  const rise=Math.max(0,Math.min(1.25,h*.067-grade));
  // RH opening release (2022, high confidence, URL above): forged iron,
  // vestibule then octagonal lobby. No surveyed sill or public plan found.
  // Commons 2007 southwest view (medium): ~54 px clear in ~200 px
  // of chamfer, shallow head, coursed piers. Relief and grade are estimates.
  const foot=(grade+rise)/h,r=l*.135,spring=.271,crown=.286;
  if(foot>=spring)return true;
  // Keep the entire sill-to-spring interval clear, including the backing.
  const pier=mid-r,iron='#302d29';
  for(const side of [-1,1]){
    const s=mid+side*(r+pier/2),edge=mid+side*(r+.085);
    at(s,.17,pier,.34,stone,.14);
    for(let j=0;j<11;j++){
      const course=.34/11;
      at(s,(j+.5)*course,pier,course-.0016,cream,.105,.166);
    }
    at(edge,(foot+spring)/2,.17,spring-foot,light,.36,.21);
    at(edge,foot+.014,.17,.028,stone,.43,.24);
    at(mid+side*(r+.31),.302,.29,.048,stone,.62,.3);
  }
  // Segmental arch cut into the lintel. The iron fanlight stays above
  // the opening, with no static bars or door panel across the route.
  const segments=17,piece=2*r/segments;
  for(let j=0;j<segments;j++){
    const t=(2*j+1)/segments-1,s=mid+r*t;
    const top=spring+(crown-spring)*(1-t*t);
    at(s,(top+.34)/2,piece,.34-top,cream,.16,.09);
    at(s,top+.005,piece,.01,light,.31,.215);
    at(s,(spring+top)/2,piece,top-spring,iron,.08,.13);
  }
  at(mid,.302,.24,.036,stone,.48,.24);
  at(mid,.326,2*r+.99,.023,stone,.91,.38);
  at(mid,.34,2*r+1.18,.014,light,1.1,.43);
  const steps=Math.ceil(rise/.17);
  for(let k=0;k<steps;k++){
    const y=rise*(steps-k)/steps;
    at(mid,(grade+y/2)/h,2*r+.56,y/h,stone,.32,.19+k*.31);
  }
  b.doors.push({x:a,z:c,normal:Math.atan2(nx,nz),length:2*r,y:base+foot*h,primary:true});
  return true;
}
