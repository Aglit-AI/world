import {strips} from './glassOpenings.js';
// McLaughlin Hall, east entrance. The transportation library is inside,
// not a retail frontage. The portico proportions are a visual approximation.
// https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
// https://engineeringscience.berkeley.edu/facility/mclaughlin-hall/
// University Drive elevation. Approximate bay spacing beneath the attic.
// Leave the east portico and its door registration to the existing artist.
function gladeWall(b,ring,sign,box,ground,tri,glazedBay,light){
  // Keep the generic entry available when the east portico failed to mount.
  if(!b.doors?.some(door=>door.primary&&door.length===3.54))return false;
  const [x,z,ha]=ring[8],[u,v,hb]=ring[7];
  const L=Math.hypot(u-x,v-z),top=Math.min(ha,hb,b.eave),H=top-b.base;
  if(!(L>47&&L<48&&H>12&&H<31&&u>x&&v<z&&sign===1))return false;
  const dx=(u-x)/L,dz=(v-z)/L,yaw=Math.atan2(-dz,dx);
  const stone='#e1dcd1',cap='#f4ede0',shadow='#938c82';
  const steel='#293440';
  function slab(d,y,w,h,tint,p,t){
    box(x+dx*d-dz*p,b.base+y*H,z+dz*d+dx*p,w,h*H,t,yaw,tint);
  }
  // The long south elevation is visible from the Glade. Keep the
  // photographed dark muntins, but cut both skins for each opening.
  const holes=[];
  function window(d,y,w,h,cols,rows){
    const lo=(y-h/2)*H+b.base,hi=lo+h*H;
    holes.push({l:d-w/2,r:d+w/2,lo,hi});
    glazedBay(x+dx*d,(lo+hi)/2,z+dz*d,-dz,dx,w,h*H,.105);
    for(let k=0;k<=cols;k++)
      slab(d+w*(k/cols-.5),y,k===0||k===cols?.078:.042,h,steel,.136,.052);
    for(let k=0;k<=rows;k++)
      slab(d,y+h*(k/rows-.5),w,k===0||k===rows?.004:.0025,steel,.145,.05);
    slab(d,y-h/2-.009,w+.28,.011,cap,.17,.19);
  }
  for(const y of [.32,.795,.976]){
    slab(L/2,y-.011,L,.009,shadow,.15,.13);
    slab(L/2,y,L,.012,cap,.19,.25);
  }
  const pitch=(L-4)/11;
  for(let j=0;j<11;j++){
    const d=2+(j+.5)*pitch,w=pitch*.61;
    for(const side of [-1,1])window(d+side*w*.275,.212,w*.39,.123,2,3);
    window(d,.555,w,.397,4,8);
    window(d,.886,w*.71,.092,3,3);
  }
  holes.sort((a,b)=>a.lo-b.lo);
  strips(0,L,b.base,top,holes,(lo,hi,y,t)=>slab((lo+hi)/2,((y+t)/2-b.base)/H,hi-lo,(t-y)/H,stone,.055,.09));
  // ITS confirms 412 on F4, with study tables and one-sided stacks.
  // Inset view only. Fit to the registered POI (-96.7,-195.1). Furniture
  // and room extents are estimated, not a surveyed plan or public route.
  // https://its.berkeley.edu/node/4655
  const center=(-96.7-x)*dx+(-195.1-z)*dz;
  const at=(d,h,w,t,p,depth,c)=>slab(center+d,.805+h/H,w,t/H,c,p,depth);
  at(0,-.084,13,.168,-4.14,8.2,'#a89980');
  at(0,1.82,13,3.64,-8.25,.14,'#d8cdbc');
  for(const side of [-1,1])at(side*6.47,1.82,.12,3.64,-4.14,8.2,'#e8e0cc');
  for(let k=-2;k<=2;k++){
    const u=k*2.25;
    at(u,1.05,2.2,2.1,-7.65,.38,'#76543c');
    for(let j=0;j<5;j++)for(let i=0;i<4;i++)
      at(u+(i-1.5)*.48,.26+j*.39,.45,.31,-7.41,.14,
        ['#4d625e','#8a5947','#827254','#464f66'][(i+j+k+4)%4]);
  }
  for(const d of [-4,0,4]){
    at(d,.75,2.6,.075,-2.65,1.1,'#946a43');
    for(const side of [-1,1])at(d+side*1.1,.36,.08,.72,-2.65,.91,steel);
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
  lamp(4,.33,.52,.33,light??'#ffe6ae');
  lamp(4.31,.49,.12,.49,iron);
  lamp(4.42,.23,.15,.23,iron);
  return true;
}

export function mclaughlin(b,{ring,i,sign,ground,box,tri,signs,glazedBay,light}){
  if(i===7&&ring===b.rim[0]&&ring.length===9)return gladeWall(b,ring,sign,box,ground,tri,glazedBay,light);
  if(i<3||i>6||ring!==b.rim[0]||ring.length!==9)return false;
  const [a,c]=ring[3],[e,f]=ring[7],length=Math.hypot(e-a,f-c);
  if(length<20||length>21)return false;
  if(i!==3)return true;
  // Edges 3–6 form a single wall. Center the portal on the raised middle bay.
  // Survey roof rises at vertex 5 and stays high to 7. Vertex 6
  // divides the portico in two. The shorter north wing is asymmetric.
  const x=(ring[5][0]+ring[7][0])/2,z=(ring[5][1]+ring[7][1])/2;
  const yaw=b.entry?.normal??Math.atan2(sign*(f-c),sign*(a-e)),nx=Math.sin(yaw),nz=Math.cos(yaw);
  const pt=(d,h,p)=>[x+nz*d+nx*p,h,z-nx*d+nz*p];
  const foot=d=>ground(x+nz*d+nx*.45,z-nx*d+nz*.45);
  const base=b.landing??foot(0),top=Math.min(ring[3][2],ring[7][2],b.eave);
  const left=-Math.hypot(e-x,f-z),right=Math.hypot(a-x,c-z);
  const middle=(left+right)/2;
  const stone='#e6dece',cream='#faf2df',shadow='#a79986',glass='#344758';
  const slab=(d,y,w,h,color,p=.19,t=.12)=>box(...pt(d,y,p),w,h,t,yaw,color,color===glass&&p===.27?'pane':undefined);
  // Light limestone, recessed steel casements, continuous belt courses.
  const holes=[];
  function pane(d,y,w,h,p){
    const [a,,c]=pt(d,y,0);
    holes.push({l:d-w/2,r:d+w/2,lo:y-h/2,hi:y+h/2});
    glazedBay(a,y,c,nx,nz,w,h,p);
  }
  function skin(w,lo,hi,tint,p,t,mid=0){
    strips(mid-w/2,mid+w/2,lo,hi,holes,(l,r,b,h)=>slab((l+r)/2,(b+h)/2,r-l,h-b,tint,p,t));
  }
  for(const h of [top-.36,top-.84,base+9.45]){
    slab(middle,h-.17,length,.13,shadow,.23,.17);
    slab(middle,h,length,.23,cream,.29,.34);
  }
  const streetPanes=[];
  function windowBay(d,y,w,h){
    if(glazedBay){
      pane(d,y,w,h,.31);
      for(const s of [-1,1]){
        slab(d+s*(w+.17)/2,y,.17,h,shadow);
        slab(d,y+s*(h+.15)/2,w+.34,.15,shadow);
      }
      if(Math.abs(y-base-2.36)<.01)
        streetPanes.push({id:streetPanes.length,v:-d,width:w,lo:y-h/2,hi:y+h/2,face:.31});
    }else slab(d,y,w,h,glass,.27,.08);
    const bars=h>5?8:3,ink='#343636';
    for(let k=0;k<=bars;k++)slab(d,y+(k/bars-.5)*h,w,k===bars||!k?.082:.041,ink,.348,.042);
    for(let k=0;k<=4;k++)slab(d+(k/4-.5)*w,y,.055,h,ink,.34,.046);
    slab(d,y-h/2-.14,w+.55,.22,cream,.35,.35);
  }
  // University east elevation and north return, estimated dimensions.
  // https://engineering.berkeley.edu/wp-content/uploads/2025/04/20200730_Facilities_AVL_0109.jpg
  // https://engineeringscience.berkeley.edu/wp-content/uploads/2016/04/mclaughlin.jpg
  for(const d of [-4.55,4.55,10.1]){
    windowBay(d,base+4.89,d>6?3.26:1.92,7.68);
    windowBay(d,base+11.45,d>6?2.38:1.84,2.11);
  }
  for(const d of [-6.14,6.14]){
    slab(d,base+7.3,1.16,14.6,stone,.28,.38);
    for(let k=-3;k<=3;k++)slab(d+k*.14,base+7.3,.061,14.4,cream,.49,.08);
  }
  // Pair of lightly fluted shafts framing the double doors and transom.

  if(glazedBay){
    // The transom is separated by a stone rail at 5.53 m.
    for(const h of [3.55,5.57])pane(0,base+h+1.01,4.92,2.02,.43);
    for(const side of [-1,1]){
      pane(side*2.115,base+1.76,.69,3.52,.43);
    }
  }

  // Portico, lining and contact all use the same east sill.
  const pair=b.entry?.gladePair;
  if(pair){
    const {w,lo,hi}=pair.opening;
    holes.push({l:-w/2,r:w/2,lo,hi});
    slab(0,hi+.06,w,.12,'#473d32',-pair.recess/2,pair.recess);
  }

  for(const side of [-1,1]){
    if(pair){
      slab(side*(pair.opening.w/2+.065),base+1.38,.13,2.76,'#473d32',-pair.recess/2,pair.recess);
    }else if(glazedBay){
      pane(side*.824,base+2.02,1.38,2.42,.665);
    }else slab(side*.824,base+2.02,1.38,2.42,glass,.61,.11);
    if(!pair)slab(side*.17,base+1.24,.064,.68,'#deb771',.7,.1);
    slab(side*.85,base+5.59,.09,4.04,'#343636',.5);
    slab(side*1.7,base+5.59,.06,4.04,'#343636',.5);
    const d=side*3.02,hi=base+7.58;
    slab(d,base+.52,1.18,1.04,stone,.79,1.14);
    // Tapered shafts and alternating flute returns in the stone batch.
    const point=(k,h,r)=>pt(d+r*Math.cos(k*Math.PI/16),h,.79+r*Math.sin(k*Math.PI/16));
    for(let k=0;k<32;k++){
      const p=point(k,base+1.1,k%2?.426:.47),q=point(k+1,base+1.1,k%2?.47:.426);
      const u=point(k,hi-.52,k%2?.36:.40),v=point(k+1,hi-.52,k%2?.40:.36);
      tri(p,v,q,k%2?cream:stone);tri(p,u,v,k%2?cream:stone);
    }
    for(const [h,w] of [[base+1.06,1.07],[hi-.55,.94],[hi-.32,1.05],[hi-.11,1.22],[hi+.1,1.37]])
      slab(d,h,w,.22,cream,.79,w);
  }
  for(const h of [4.52,6.52])slab(0,base+h,4.92,.065,'#343636',.51,.056);
  slab(0,base+5.59,.085,4.04,'#343636',.5);
  for(const h of [3.5,5.53])slab(0,base+h,4.98,.16,stone,.61,.18);
  const head=base+8.42;
  slab(0,head,7.57,1.38,stone,.56,1.03);
  slab(0,head+.79,8.15,.28,cream,.62,1.24);
  // Flat inscription over the capitals. The small pediment crowns
  // the attic window, with a second, much wider gable above the roundel.
  windowBay(0,base+11.83,2.74,2.92);
  const crown=base+13.51;
  slab(0,crown,3.67,.23,cream,.38,.5);
  tri(pt(-1.88,crown+.1,.6),pt(1.88,crown+.1,.6),pt(0,crown+.85,.6),cream);
  tri(pt(-1.4,crown+.17,.62),pt(1.4,crown+.17,.62),pt(0,crown+.7,.62),shadow);
  const apex=ring[5][2]-.7;
  for(let k=0;k<24;k++){
    const edge=(n,r,p)=>pt(r*Math.cos(n*Math.PI/12),apex-1.98+r*Math.sin(n*Math.PI/12),p);
    const a=edge(k,1,.34),b=edge(k+1,1,.34),c=edge(k+1,.82,.41),d=edge(k,.82,.41);
    tri(a,b,c,cream);tri(a,c,d,cream);tri(d,c,pt(0,apex-1.98,.41),stone);
  }
  for(const s of [-1,1]){
    const a=pt(0,apex,.49),b=pt(s*6.85,apex-2.38,.49);
    const c=pt(s*6.85,apex-2.64,.49),d=pt(0,apex-.26,.49);
    if(s>0){tri(a,d,c,cream);tri(a,c,b,cream)}
    else{tri(a,b,c,cream);tri(a,c,d,cream)}
  }
  holes.sort((a,b)=>a.lo-b.lo);
  if(!glazedBay)skin(4.92,base-.02,base+7.7,glass,.37,.12);
  skin(length,b.base,top,stone,.075,.12,middle);
  skin(5.52,base-.05,base+7.75,shadow,.24,.2);
  skin(3.54,base-.095,base+3.535,'#473d32',.49,.15);
  signs.push({name:'ENGINEERING',engraved:true,theme:{tint:stone},front:{a:x,c:z,nx,nz,l:6.4},
    plaque:head,letterHeight:.72,projection:1.095});
  const door=b.entry??{x,z,primary:true,normal:yaw};
  Object.assign(door,{length:3.54,y:base,glazedEntry:true,streetPanes:streetPanes.length?streetPanes:undefined});
  if(pair){door.openShell=true;door.doorType='hinged';door.setEntranceProgress=t=>pair.move(t)}
  b.doors.push(door);
  return true;
}
