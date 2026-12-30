import {buildCirculation} from '../../../maps/submaps/buildCirculation.js';
import {strips} from '../../../buildings/architecture/glassOpenings.js';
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
  for(const end of [1.1,L-1.1]){
    for(let k=-3;k<=3;k++)slab(end+k*.15,.555,.082,.435,cap,.135,.062);
  }
  // Southwest planting strip only. Keep the crossing and uphill path clear.
  function bed(d,p){
    const a=x+d*dx-p*dz,c=z+d*dz+p*dx,y=ground(a,c);
    return (h,w,r,t,color)=>box(a,y+h,c,w,r,t,yaw,color);
  }
  // Confine soil to the trough behind the retaining edge. Shared
  // samples follow the fall of the path past all six planted stems.
  function soilPoint(d,p,h){
    const u=x+d*dx-p*dz,v=z+d*dz+p*dx;
    return [u,ground(u,v)+(d<.03||d>7.57?-.075:h),v];
  }
  const row=d=>[soilPoint(d,.12,-.075),soilPoint(d,.47,.115),
    soilPoint(d,1.42,.165),soilPoint(d,1.98,.105)];
  let prev=row(.02);
  for(let k=1;k<=12;k++){
    const next=row(.02+.63*k);
    for(let j=0;j<3;j++){
      const tint=['#665743','#70583f','#624d3b'][(k+j)%3];
      tri(prev[j],prev[j+1],next[j+1],tint);
      tri(prev[j],next[j+1],next[j],tint);
    }
    prev=next;
  }
  for(let j=0;j<6;j++){
    const d=.65+j*1.26,edge=bed(d,2.12),plant=bed(d,1.42);
    edge(.17,1.27,.69,.28,'#877e70');
    const h=1.17+[0,.12,.04,.24,.43,.31][j];
    // Each stem has its own bed sample. Sink 14 cm, then carry it
    // 27 cm past the low point of this particular crown.
    const root=-.14,fork=h-.38;
    plant((root+fork)/2,.13,fork-root,.13,'#645242');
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
  // Back the projected cornice with the limestone attic seen in the
  // Engineering elevation. The survey roof itself meets the outer wall.
  slab(0,(top+apex)/2,10.35,apex-top,stone,.14,.31);
  slab(0,apex+.12,10.55,.24,cream,.19,.43);
  // Seal the full nine-point rim beneath the surveyed attic. The
  // western eave drops to 19.23 and the room ceilings end at 19.16.
  // Keep the underlay in that interval, clear of both finishes.
  const centre=pt(3.32,19.21,-23.67),under=pt(3.32,19.18,-23.67);
  for(let j=0;j<ring.length;j++){
    const [u,v]=ring[j],[U,V]=ring[(j+1)%ring.length];
    const a=[u,19.21,v],b=[U,19.21,V],c=[U,19.18,V],d=[u,19.18,v];
    tri(centre,b,a,stone);tri(under,d,c,cream);
    tri(a,b,c,stone);tri(a,c,d,stone);
  }
  if(pair){
    pair.campusGround=ground;
    // Close the void behind the room-edge guards with continuous
    // wedge-shaped floor returns. Sample the actual side-wall segments
    // in the same portal frame; no horizontal plates across the stairs.
    function edgeAt(index,depth){
      const [ax,az]=ring[index],[bx,bz]=ring[(index+1)%ring.length];
      const t=(-depth-(ax-x)*nx-(az-z)*nz)/((bx-ax)*nx+(bz-az)*nz);
      return (ax-x+(bx-ax)*t)*nz-(az-z+(bz-az)*t)*nx;
    }
    function lining(index,inner,start,end,h,cap){
      const outA=edgeAt(index,start),outB=edgeAt(index,end);
      const at=(y)=>[pt(inner,y,-start),pt(inner,y,-end),
        pt(outB,y,-end),pt(outA,y,-start)];
      const top=at(h+cap),low=at(h-.18);
      if(inner>0){top.reverse();low.reverse()}
      const face=(a,b,c,d)=>{tri(a,b,c,stone);tri(a,c,d,stone)};
      face(...top);face(...low.slice().reverse());
      for(let i=0;i<4;i++){
        if(inner>0&&((i===1&&index!==0)||(i===3&&index!==2)))continue;
        const j=(i+1)%4;
        face(top[j],top[i],low[i],low[j]);
      }
    }
    const depth=i=>(x-ring[i][0])*nx+(z-ring[i][1])*nz;
    for(const h of [base,(base+15.44)/2,15.44]){
      lining(7,-6.78,0,h===15.44?46.9:46.75,h,.26);
      lining(2,13,.25,depth(2),h,0);
      lining(1,13,depth(2),depth(1),h,0);
      lining(0,13,depth(1),46.75,h,0);
    }
    // Render once with the campus, even outside the lobby preview radius.
    publicRooms(base,pair.opening.w/2,(v,y,z,w,h,d,t)=>
      slab(-v,base+y,w,h,t,-z,d),()=>{},light,(v,y,z,w,h,across=false)=>{
        // Interior glazing uses the district glass batch, never the
        // exterior pane() helper whose holes belong to the east skin.
        const [px,py,pz]=pt(-v,base+y,-z);
        glazedBay?.(px,py,pz,across?nx:-nz,across?nz:nx,w,h,0);
      },meetingFinish((v,y,z)=>pt(-v,base+y,-z),tri));
  }
  for(let k=0;k<24;k++){
    const edge=(n,r,p)=>pt(r*Math.cos(n*Math.PI/12),apex-1.98+r*Math.sin(n*Math.PI/12),p);
    const a=edge(k,1,.34),b=edge(k+1,1,.34),c=edge(k+1,.82,.41),d=edge(k,.82,.41);
    tri(a,b,c,cream);tri(a,c,d,cream);tri(d,c,pt(0,apex-1.98,.41),stone);
  }
  for(const s of [-1,1]){
    // The attic block ends at 5.175 m but the raking cornice runs to
    // 6.85 m. Close each projecting cheek and the underside of the
    // rake without spanning the survey roof or covering the roundel.
    const inner=5.175,outer=6.85;
    const corner=(d,p)=>pt(s*d,apex-d*2.38/outer,p);
    const heel=(d,p)=>pt(s*d,top,p);
    function face(a,b,c,d){
      if(s>0){tri(a,b,c,stone);tri(a,c,d,stone)}
      else{tri(a,c,b,stone);tri(a,d,c,stone)}
    }
    face(heel(inner,.295),heel(outer,.295),corner(outer,.295),corner(inner,.295));
    face(heel(outer,.295),heel(outer,0),corner(outer,0),corner(outer,.295));
    face(corner(inner,.295),corner(outer,.295),corner(outer,0),corner(inner,0));
    const a=pt(0,apex,.49),b=pt(s*outer,apex-2.38,.49);
    const c=pt(s*6.85,apex-2.64,.49),d=pt(0,apex-.26,.49);
    face(a,b,corner(outer,.295),corner(0,.295));
    face(c,d,pt(0,apex-.26,.295),pt(s*outer,apex-2.64,.295));
    face(b,c,pt(s*outer,apex-2.64,.295),corner(outer,.295));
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

// Five storeys registered on the east portal and SW corner (47.37 m).
// Berkeley Space Plan, revised August 1981, I 5.2–5.5, PDF pp.48–51. North is sheet right.
// F4 pixels on 1370px sheet: east y985, west y230, south x530,
// 412 ends at y748. Historical partitions, heights and furnishings are
// estimates. O'Brien owns the lift. No implied through-route to that hall.
// https://its.berkeley.edu/node/4655 (412, tables and one-sided stacks)
const sheets='https://digicoll.lib.berkeley.edu/nanna/record/265180/files/berkeley_space_plan_v2_1.pdf?registerDownload=1&version=1&withMetadata=0&withWatermark=0';
export const seminar210=Object.freeze({x:-1.6,z:32.05,width:1.16,head:2.36});
export const meeting217=Object.freeze({x:-3.54,z:6.9,width:1.52,head:2.36});
export const reception320=Object.freeze({x:-1.97,z:6.9,width:1.6,head:2.36});
// Room 217. The campus box shader only grains tall verticals. Build
// the actual finish faces in the existing coloured triangle batch.
// Palette, tile module and timber figure are interpretations.
function meetingFinish(point,tri){
  const panel=(a,b,c,d,t)=>{
    tri(a,b,c,t);tri(a,c,d,t);
  };
  // This order faces up in the plan's east-portal frame.
  const ring=(l,a,r,b,h)=>[point(l,h,a),point(l,h,b),point(r,h,b),point(r,h,a)];
  function join(outer,inner,t){
    for(let i=0;i<4;i++){
      const j=(i+1)%4;
      panel(outer[i],outer[j],inner[j],inner[i],t);
    }
  }
  function floor(l,a,r,b,h){
    const under=ring(l,a,r,b,h-.18);
    panel(under[3],under[2],under[1],under[0],0x9d9181);
    join(under,ring(l,a,r,b,h),0xa89985);
    const stones=[0xc6b9a6,0xc2b5a3,0xcbbdab,0xc5baa9,0xc7bba8];
    const width=(r-l)/8,depth=(b-a)/12;
    // One narrow contrasting joint and a tapered mineral inclusion
    // per tile. Both are cut into the top, with no underlying top quad.
    for(let j=0;j<12;j++)for(let i=0;i<8;i++){
      const x=l+width*i,z=a+depth*j,u=l+width*(i+1),v=a+depth*(j+1);
      const inner=ring(x+.004,z+.004,u-.004,v-.004,h);
      join(ring(x,z,u,v,h),inner,0x928878);
      const k=(i*47+j*83+13*i*j)%101;
      const px=x+width*(.21+.57*(k%11)/10);
      const pz=z+depth*(.24+.5*(k%17)/16);
      const m=.012+(k%7)*.003;
      const chip=[point(px-m,h,pz-m*.38),point(px-m*.94,h,pz+m*.38),
        point(px+m,h,pz+m*.38),point(px+m*.89,h,pz-m*.38)];
      join(inner,chip,stones[k%stones.length]);
      panel(...chip,k%3?0xd8cdbb:0xa69a88);
    }
  }
  function table(x,h,z){
    const base=ring(x-1.11,z-.53,x+1.11,z+.53,h-.09);
    panel(base[3],base[2],base[1],base[0],0x745039);
    const edge=ring(x-1.11,z-.53,x+1.11,z+.53,h-.02);
    const top=ring(x-1.1,z-.52,x+1.1,z+.52,h);
    join(base,edge,0x976842);
    join(edge,top,0xb5895e);
    const oak=[0x926039,0x9f7049,0xa6774c,0x986642,0xa06d45,0x8a5937];
    // Four boards with fibres deflected around a knot. Adjacent strips
    // use identical boundary points. The outside edges stay straight.
    for(let board=0;board<4;board++){
      const start=z-.52+board*.26;
      function sample(i,j){
        const t=j===0?0:.014+.986*(j-1)/11,u=i/12;
        const drift=Math.sin(Math.PI*t)*(.008*Math.sin(9*u+board*2+t)
          +.021*Math.exp(-80*(u-.21-.16*board)**2)*Math.tanh((t-.52)*6));
        return point(x-1.1+2.2*u,h,start+.26*t+drift);
      }
      let prev=Array.from({length:13},(_,j)=>sample(0,j));
      for(let i=1;i<=12;i++){
        const next=Array.from({length:13},(_,j)=>sample(i,j));
        for(let j=0;j<12;j++){
          const k=(j*7+board*11+Math.floor(j*j*.35))%oak.length;
          panel(prev[j],prev[j+1],next[j+1],next[j],j===0?0x815233:oak[k]);
        }
        prev=next;
      }
    }
  }
  // 412 dark study surfaces. Replace the two stacked boxes with
  // one rolled rim and a single face of subtly mottled laminate.
  function study(x,h,z){
    const lower=ring(x-1.65,z-.57,x+1.65,z+.57,h-.08);
    const rim=ring(x-1.65,z-.57,x+1.65,z+.57,h-.018);
    const inset=ring(x-1.64,z-.56,x+1.64,z+.56,h);
    panel(lower[3],lower[2],lower[1],lower[0],0x262d31);
    join(lower,rim,0x262d31);
    join(rim,inset,0x404647);
    function sample(i,j){
      const t=j===0||j===12?j:j+.16*Math.sin(i*1.4+j*2+z);
      return point(x-1.64+3.28*i/10,h,z-.56+1.12*t/12);
    }
    for(let i=0;i<10;i++)for(let j=0;j<12;j++)
      panel(sample(i,j),sample(i,j+1),sample(i+1,j+1),sample(i+1,j),
        [0x565954,0x585b56,0x555853,0x565954,0x545752][(i*7+j*3+i*j)%5]);
  }
  return {floor,table,study};
}

export function publicRooms(landing,clear,box,stop,light,glass=()=>{},finish){
  const rise=(15.44-landing)/2,plans=[],turns=[],seats=[];
  const stone=0xe5ddcd,oak=0x976842,iron=0x364246;
  function barrier(x,y,z,w,h,d,c=stone){
    box(x,y+h/2,z,w,h,d,c);
    stop(x,y,z,w,h,d);
  }
  function slab(x,y,z,w,d){
    box(x,y-.09,z,w,.18,d,0xc4baaa);
  }
  function turn(x,y,z){
    slab(x,y,z,4.4,1.75);
    turns.push({x,y,z,w:4.4,d:1.75});
  }
  for(let n=-2;n<=2;n++){
    const id=n===-2?'B':String(n+2),y=n===-2?-7.9:n===-1?-4.45:n*rise;
    const flightRise=n===-2?3.45:n===-1?4.45:rise,H=n===2?3.58:flightRise-.18;
    const rooms=[],doors=[],features=[],furniture=[];
    plans.push({id,building:'campus-slot-55',floorLabel:n===-2?'B':'F'+id,revision:12,y,
      estimated:true,trainingEligible:false,source:sheets+'#page='+[48,49,50,51,51][n+2],
      rooms,doors,features,furniture});
    function room(key,name,l,a,r,b,kind='hall'){
      rooms.push({id:key,name,kind,x:l,z:a,w:r-l,d:b-a});
      if(kind==='stairs'||key==='sill')return;
      if(key==='217'||key==='210')finish?.floor(l,a,r,b,y);
      else slab((l+r)/2,y,(a+b)/2,r-l,b-a);
      if(n===2)box((l+r)/2,y+H+.07,(a+b)/2,r-l,.14,b-a,0xf1ebdf);
    }
    function wall(l,a,r,b){
      const x=(l+r)/2,z=(a+b)/2,w=r-l||.12,d=b-a||.12;
      barrier(x,y,z,w,H,d);
      box(x,y+.11,z,w+.028,.22,d+.028,0x635140);
      box(x,y+1.03,z,w+.018,.065,d+.018,oak);
    }
    function meetingSet(tx,tz){
      furniture.push([tx,tz,2.22,1.06]);
      stop(tx,y,tz,2.22,.76,1.06);
      finish?.table(tx,y+.76,tz);
      for(const k of [-1,1]){
        box(tx+k*.956,y+.335,tz,.088,.67,.81,iron);
        box(tx+k*.956,y+.026,tz,.15,.052,.93,iron);
        box(tx+k*.956,y+.641,tz,.14,.058,.93,iron);
      }
      for(const side of [-1,1])for(const dx of [-.57,.57]){
        const px=tx+dx,pz=tz+side*1.105,back=pz+side*.239;
        furniture.push([px,pz,.55,.55]);
        stop(px,y,pz,.55,.47,.55);
        stop(px,y+.47,back,.55,.42,.072);
        seats.push({x:-pz,y,z:px,yaw:side*Math.PI/2,width:.55,height:.47});
        box(px,y+.425,pz,.55,.09,.55,0x304762);
        box(px,y+.732,back,.52,.316,.064,0x304762);
        for(const k of [-1,1]){
          box(px+k*.23,y+.44,back,.038,.88,.04,iron);
          box(px+k*.23,y+.19,pz-side*.215,.038,.38,.04,iron);
          box(px+k*.23,y+.35,pz,.04,.05,.46,iron);
        }
      }
    }
    function lamp(x,z){
      box(x,y+H-.06,z,.58,.12,1.34,iron);
      box(x,y+H-.14,z,.49,.045,1.24,light);
    }
    // I 5.2–5.5. Project the room bands onto the two surveyed stair
    // landings. Subdivision, joinery and fit-out are estimates.
    function opening(x,z,side){
      const w=1.42;
      doors.push([x,z,0,w]);
      for(const k of [-1,1])barrier(x,y,z+k*.75,.17,H,.08,oak);
      barrier(x,y+2.26,z,.15,.09,w,oak);
      glass(x,y+2.55,z,w,.4);
      stop(x,y+2.35,z,.04,.4,w);
      barrier(x,y+2.75,z,.12,H-2.75,w);
      // Held open on the room side. No closing or mount sweep.
      barrier(x+side*.75,y,z-.689,1.34,2.22,.05,oak);
      box(x+side*1.26,y+1,z-.689,.14,.06,.2,iron);
      box(x,y+.003,z,.21,.006,w,0xb89167);
    }
    function equipment(x,z,w,h,d,t){
      furniture.push([x,z,w,d]);
      barrier(x,y,z,w,h,d,t);
    }
    function bureau(x,z){
      stop(x,y,z,1.65,.76,.78);
      furniture.push([x,z,1.65,.78]);
      for(let i=0;i<5;i++)box(x,y+.725,z+(i-2)*.156,1.65,.07,.156,
        [0xa57550,0xaa7e51,0x976842,0xa87a4b,0xa57550][i]);
      for(const k of [-1,1])box(x+k*.735,y+.345,z,.085,.69,.69,iron);
      box(x,y+.835,z-.22,.08,.15,.09,iron);
      box(x,y+1.06,z-.22,.63,.35,.06,iron);
      box(x,y+1.06,z-.186,.59,.31,.009,0x526773);
      const q=z+.92;
      seats.push({x:-q,y,z:x,yaw:Math.PI/2,width:.54,height:.47});
      furniture.push([x,q,.54,.54]);
      stop(x,y,q,.54,.47,.54);
      stop(x,y+.47,q+.24,.54,.45,.06);
      box(x,y+.42,q,.54,.1,.54,0x385261);
      box(x,y+.695,q+.24,.54,.45,.06,0x385261);
      for(const k of [-1,1])for(const j of [-1,1])
        box(x+k*.22,y+.185,q+j*.22,.04,.37,.04,iron);
    }
    function rack(x,z){
      equipment(x,z,.52,1.86,1.48,0x736351);
      for(const k of [-1,1])for(let j=0;j<4;j++)
        box(x+k*.266,y+.27+j*.42,z,.014,.034,1.45,0xc9ac80);
    }
    // Document shelving facing into the suite. One map rectangle and
    // contact enclose the end plates, shelf noses and book spines.
    function files(x,z,face){
      furniture.push([x,z,.50,1.56]);
      stop(x,y,z,.50,1.82,1.56);
      box(x-face*.217,y+.91,z,.066,1.82,1.56,oak);
      for(const k of [-1,1])box(x+face*.033,y+.91,z+k*.75,.434,1.82,.06,oak);
      for(let i=0;i<=4;i++){
        box(x+face*.033,y+.03+i*.44,z,.434,.06,1.44,i===4?0xa77c51:oak);
        if(i===4)continue;
        for(let j=0;j<6;j++){
          const h=.28+.025*((i+2*j)%4),q=z+(j-2.5)*.23;
          box(x+face*.032,y+.06+i*.44+h/2,q,.35,h,.21,
            [0x435b70,0x815645,0x4b665f,0xad926d][(i+j)%4]);
          box(x+face*.212,y+.14+i*.44,q,.01,.04,.145,0xe5ddca);
        }
      }
    }
    function band(edge,out,a,list,entry,limit){
      const side=Math.sign(out-edge),l=Math.min(edge,out),r=Math.max(edge,out);
      for(const [b,key,type='Office'] of list){
        const mid=(a+b)/2,d=entry??mid,c=(l+r)/2;
        const wc=type.includes('restroom');
        room(key,type+' · '+key,l,a,r,b,'room');
        wall(edge,a,edge,d-.79);
        opening(edge,d,side);
        wall(edge,d+.79,edge,limit??b);
        if(b!==list[list.length-1][0])wall(l,b,r,b);
        if(n<0)wall(out,a,out,b);
        else{
          stop(out,y,mid,.1,H,b-a);
          box(out-side*.085,y+.13,mid,.17,.26,b-a,0xbcad98);
        }
        lamp(c,mid);
        if(wc){
          features.push({id:key+'-wc',kind:'restroom',name:type,x:edge+side*1.8,z:d});
          for(const k of [-1,1]){
            const z=mid+k*(b-a)/4;
            equipment(out+.74,z,.82,.45,.56,0xf4f1e4);
            box(out+.39,y+.705,z,.22,.51,.55,0xe6e3da);
            box(out+.86,y+.82,z+k*.53,1.35,.05,.05,iron);
            box(out+.23,y+.65,z+k*.53,.055,.34,.055,iron);
          }
          equipment(out+1.28,mid,2.36,1.93,.08,0x839796);
          equipment(edge-2.72,a+.42,1.52,.85,.65,0xeeeadd);
          box(edge-2.72,y+.862,a+.43,.82,.024,.39,0x91a9ad);
          box(edge-2.72,y+.965,a+.19,.07,.23,.08,iron);
          box(edge-2.72,y+1.52,a+.08,1.44,.83,.03,0x829ca4);
        }else if(type==='Storage'||type==='Plant'){
          if(b-a>12){
            lamp(c,a+2.65);lamp(c,b-2.65);
            if(type==='Storage'){
              bureau(c,a+2.65);
              files(edge+side*1.08,b-2.2,side);
            }
          }
          for(let z=a+1.2;z<b-.8;z+=2.75){
            rack(out-side*.68,z);
            if(type==='Plant')equipment(c,z,1.2,1.58,1.72,0x627474);
          }
        }else if(type==='Classroom'){
          for(const x of [edge+side*2.4,out-side*2.1])meetingSet(x,mid);
          barrier(c,y+.95,a+.11,3.65,1.24,.065,0x355552);
        }else{
          bureau(out-side*1.65,mid-.34);
          if(r-l>5.5)rack(edge+side*2.22,b-1);
          if(b-a>6)bureau(out-side*1.65,b-1.62);
        }
        a=b;
      }
    }
    function crossDoor(l,r,x,z){
      wall(l,z,x-.73,z);wall(x+.73,z,r,z);
      doors.push([x,z,1.46,0]);
      barrier(x,y+2.32,z,1.46,H-2.32,.15);
      box(x,y+.003,z,1.46,.006,.21,oak);
    }
    // The permanent door pair and its sill occupy the first 1.22 m.
    if(!n){
      room('sill','',-clear,0,clear,1.22);
      room('east','East lobby',-2.55,1.22,2.55,6.9);
      features.push({id:'east-steps',name:'East steps',kind:'exit',x:0,z:0,publicEntry:true,outdoors:true});
      doors.push([0,0,2*clear,0],[0,1.22,2*clear,0],[0,6.9,5.1,0]);
      for(const s of [-1,1]){
        wall(s*2.55,1.22,s*2.55,6.9);
        wall(Math.min(s*clear,s*2.55),1.22,Math.max(s*clear,s*2.55),1.22);
        box(s*2.18,y+.003,4.06,.08,.006,5.53,0x755c48);
      }

      for(let i=1;i<7;i++)box(0,y+.002,1.22+i*.81,4.3,.004,.016,0x937f6d);
      lamp(0,3);lamp(0,5.5);
    }
    // Shared edge of reception, east landing, door and 319 on F3.
    const end=n===2?-3.65:n===1?1.68:2.55;
    room('landing','East landing',-13,6.9,end,9.6);
    wall(-13,6.9,-13,9.6);
    // Space Plan I 5.5, third floor. Staff suite returns through 321.
    // https://engineering.berkeley.edu/contact/
    // Fit-out and sliding hardware estimated. Shared by both consumers.
    if(n===1){
      const {x,z,width:w,head}=reception320;
      const l=-5.42,r=end,a=2.99,b=z;
      const left=x-w/2,right=x+w/2;
      room('320','Dean’s Office · 320 reception',l,a,r,b,'room');
      doors.push([x,z,w,0]);
      features.push({id:'320-counter',kind:'service',name:'Reception counter',
        x,z:4.52,estimated:true});
      wall(l,a,r,a);wall(l,a,l,b);wall(r,a,r,b);
      crossDoor(-8.6,l,-7,b);
      wall(l,b,left-.1,b);wall(right+.1,b,end,b);
      room('321','Office · 321',-8.6,0,l,b,'room');
      room('320-staff','Dean’s Office',l,0,r,a,'room');
      wall(l,0,l,.71);opening(l,1.5,1);wall(l,2.29,l,a);
      wall(r,0,r,a);
      // Keep the staff return through 321 clear of the desktop.
      // Desk ends at -6.755. The south partition begins at -5.48.
      bureau(-7.58,3.96);bureau(-2.13,1.06);rack(.89,1.51);
      lamp(-7.58,3.96);lamp(-6.55,1.47);lamp(-2,1.45);
      for(const px of [left-.05,right+.05])
        barrier(px,y,z,.1,H,.2,oak);
      // Borrowed light over the opening, aligned with the landing.
      const cap=Math.min(H-.12,head+.66),paneH=cap-head-.16;
      barrier(x,y+head,z,w,.08,.21,oak);
      barrier(x,y+cap-.08,z,w,H-cap+.08,.17,stone);
      if(paneH>0){
        glass(x,y+(head+cap)/2,z,w,paneH,true);
        stop(x,y+head+.08,z,w,paneH,.04);
        box(x,y+(head+cap)/2,z,.045,paneH,.065,iron);
      }
      box(x,y+.004,z,w,.008,.27,0x9d896d);
      box(x-w/2-.025,y+head-.028,z-.165,w*2+.22,.056,.12,iron);
      for(const px of [-4,-1.85,.4])lamp(px,4.86);
      // Preserve the full counter across the reception.
      const mid=(l+r)/2,span=r-l-.12;
      furniture.push([mid,3.41,span,.72]);
      stop(mid,y,3.41,span,1.01,.72);
      box(mid,y+.46,3.37,span,.57,.92,oak);
      box(mid,y+.15,3.665,span,.07,.2,iron);
      for(let i=1;i<9;i++)box(l+.06+span*i/9,y+.53,3.66,.014,.71,.016,0x624832);
      box(mid,y+.965,3.41,span,.09,.72,0x536064);
      box(mid,y+.927,3.769,span,.028,.018,0xb5955c);
      for(const px of [-4.62,.88]){
        box(px,y+1.033,3.43,.46,.046,.28,iron);
        for(let k=0;k<3;k++)
          box(px+.008*k,y+1.063+.015*k,3.44,.36,.014,.21,k===1?0x284568:0xe7dfca);
      }
      for(const px of [-4.53,.79]){
        box(px,y+1.82,3.078,1.08,1.12,.05,oak);
        box(px,y+1.82,3.11,.96,1,.021,0xebe3d1);
        for(let k=0;k<4;k++)
          box(px,y+1.58+k*.16,3.128,.71,.065,.015,k===3?0xc08e39:0x345675);
      }
      // Seats face the counter. Contact and seat origins use the
      // pilot's (-z,x) frame and the same rise as the stair landing.
      for(const px of [-4.84,-4.02,.34,1.16]){
        const pz=6.155;
        furniture.push([px,pz,.56,.57]);
        stop(px,y,pz,.56,.47,.57);
        stop(px,y+.47,pz+.245,.56,.43,.08);
        seats.push({x:-pz,y,z:px,yaw:Math.PI/2,width:.56,height:.47});
        box(px,y+.422,pz,.56,.096,.56,0x294965);
        box(px,y+.726,pz+.245,.54,.33,.075,0x294965);
        for(const dx of [-.237,.237]){
          box(px+dx,y+.45,pz+.243,.038,.9,.046,iron);
          box(px+dx,y+.187,pz-.213,.038,.374,.046,iron);
          box(px+dx,y+.34,pz,.04,.046,.47,iron);
        }
      }
    }else if(!n){
      // Space Plan I 5.4, 217 on the north side of the east vestibule.
      // CEE's 2016 and 2017 graduate visit agendas place meetings here.
      // Independent file aisle at the north side. Furniture is estimated.
      const {x,z,width,head}=meeting217,l=-7.26,r=-2.55;
      const left=x-width/2,right=x+width/2;
      room('217','Meeting room · 217',l,0,r,z,'room');
      doors.push([x,z,width,0]);
      wall(l,0,l,z);
      wall(r,0,r,1.22); // existing lobby partition continues to the landing
      doors.push([-7.93,z,1.34,0]);
      barrier(-7.93,y+2.28,z,1.34,H-2.28,.15);
      wall(l,z,left-.09,z);wall(right+.09,z,r,z);
      for(const px of [left-.045,right+.045])barrier(px,y,z,.09,H,.2,oak);
      const cap=Math.min(H-.1,head+.7);
      barrier(x,y+head,z,width,.09,.21,oak);
      barrier(x,y+cap,z,width,H-cap,.15,stone);
      const gh=cap-head-.09;
      if(gh>.02){
        glass(x,y+head+.09+gh/2,z,width,gh,true);
        stop(x,y+head+.09,z,width,gh,.035);
        box(x,y+head+.09+gh/2,z,.038,gh,.055,iron);
      }
      box(x-width/2-.025,y+head-.025,z-.175,width*2+.16,.05,.105,iron);
      box(x,y+.003,z,width,.006,.26,0x997450);
      // The district facade owns the east casement at d=4.55.
      // Leave it transparent and guard it on the interior contact layer.
      stop((l+r)/2,y,0,r-l,H,.085);
      box(-4.55,y+1.01,.105,2.24,.08,.21,0xc6b99e);

      for(const p of [1.42,3.4,5.5])lamp(-5.22,p);
      const tx=-5.45,tz=3.34;
      meetingSet(tx,tz);
      // A shallow writing board keeps the side aisle clear.
      barrier(l+.085,y+.99,tz,.054,1.27,2.88,iron);
      box(l+.119,y+1.625,tz,.014,1.18,2.78,0xe9ede6);
      barrier(l+.133,y+.955,tz,.15,.035,2.85,oak);
      for(let k=0;k<3;k++)box(l+.156,y+1.004,tz-.5+k*.18,.025,.028,.145,
        [0x314969,0x913b32,iron][k]);
    }else{
      const start=n===-2?-13:-8.6;
      const tag=n===2?'417':n===-1?'118':'5B';
      room(tag,n===-2?'Plant · 5B':'Office · '+tag,start,0,end,6.9,'room');
      crossDoor(start,end,(start+end)/2,6.9);
      if(n<0)wall(start,0,end,0);
      if(n===-2){
        wall(start,0,start,6.9);
        box(-10.8,y+H+.09,3.575,4.4,.18,6.65,stone);
      }
      for(let x=start+1.6;x<end-1;x+=3.6){
        lamp(x,3.45);
        if(n===-2)equipment(x,2.9,1.4,1.84,2.65,0x647576);
        else bureau(x,2.43);
      }
      if(n===2){
        bureau(-4.88,2.43);lamp(-4.88,3.45);
        files(-8.21,5.42,1);
      }
      wall(end,0,end,6.9);
    }
    if(n>=0){
      if(!n){
        room('217-files','Files',-8.6,0,-7.26,6.9,'room');
        rack(-7.94,1.05);
        lamp(-7.94,3.43);
      }
      if(n)stop(-4.3,y,0,8.6,H,.1);
      else stop(-7.93,y,0,1.34,H,.1);
      stop(4.36,y,0,4.84,H,.1);
      if(n)stop(.98,y,0,1.96,H,.1);
    }
    const corner=end,cornerEnd=n===2?14.8:9.6;
    const suite=['5','116','215','319','416'][n+2];
    room(suite,n===-2?'Storage · 5':'Office · '+suite,corner,0,6.78,cornerEnd,'room');
    
    if(!n)wall(end,0,end,1.22);
    wall(end,6.9,end,7.46);opening(end,8.25,1);wall(end,9.04,end,9.6);
    if(n<0){wall(corner,0,6.78,0);wall(6.78,0,6.78,9.6)}
    else stop(6.78,y,cornerEnd/2,.1,H,cornerEnd);
    if(n===-2){rack(6.1,2);rack(6.1,5)}
    else bureau(5.09,3.38);
    if(n===2){
      bureau(.35,4.04);bureau(.35,11.22);bureau(4.82,11.22);
      // Worktables behind the south glazing. Keep the threshold and
      // its parked leaf clear all the way to the central aisle.
      meetingSet(3.15,7.52);
      for(const [px,pz] of [[.35,4.04],[3.15,7.52],[.35,10.55],[4.82,11.22]])lamp(px,pz);
      for(const pz of [2.62,4.37,10.85,12.6])files(-3.26,pz,1);
      barrier(2.56,y+1.02,14.68,3.22,1.23,.065,iron);
      box(2.56,y+1.635,14.641,3.10,1.12,.013,0xe7e7db);
      barrier(2.56,y+.975,14.62,3.22,.045,.18,oak);
    }else if(n>=-1){
      // 116, 215 and 319 share the southeast return. Work away from
      // the open leaf at z=7.56, leaving the cross aisle behind it.
      bureau(5.09,6.14);lamp(5.09,6.14);
      files(corner+.39,5.36,1);
    }
    lamp(4.64,4.7);
    lamp(-10.8,8.2);lamp(-5.2,8.2);
    if(n!==2)lamp(0,8.2);

    const to=[],flights=[];
    if(n>-2)to.push(n===-1?'B':String(n+1));
    if(n<2)to.push(String(n+3));
    if(n>=-1){
    const up=-11.9,down=-9.7;
    room('well','',-13,.25,-8.6,6.9,'stairs');
    if(n<2){
      flights.push({to:String(n+3),runs:[
        [up,6.9,up,2,2.2,flightRise/2,17],
        [down,2,down,6.9,2.2,flightRise/2,17]]});
      turn(-10.8,y+flightRise/2,1.125);
      barrier(-10.8,y,4.45,.105,flightRise,4.9,0xb5a793);
      for(let i=0;i<17;i++)for(const s of [-1,1]){
        const t=(i+.5)/17,h=flightRise*(s<0?t:2-t)/2;
        box(-10.8+s*.12,y+h+.91,6.9-4.9*t,.085,.085,.31,oak);
        box(-10.8+s*.12,y+h+.45,6.9-4.9*t,.04,.9,.04,iron);
      }
    }else box(-10.8,y+H+.07,3.575,4.4,.14,6.65,stone);
    for(const x of [-13,-8.6])wall(x,.25,x,6.9);
    stop(-10.8,y,.25,4.4,H,.12);
    if(n===-1||n===2)barrier(n===2?up:down,y,6.9,2.2,1.1,.1,iron);
    features.push({id:'east-stair',connectionId:'campus-slot-55-east-stair',
      kind:'stairs',name:'East stair',x:n===-1?up:n===2?down:-10.8,z:7.45,to:to.filter(k=>k!=='B'),flights});
    if(n<2)doors.push([up,6.9,2.2,0]);
    if(n>-1)doors.push([down,6.9,2.2,0]);
    }
    // Berkeley Space Plan I 5.4–5.5. The central passages shift north
    // on F4. Keep the common west turn clear of the reading room slab.
    if(n<2){
      room('central','Central corridor',-4.15,9.6,-1.6,38.1);
      wall(-13,9.6,-4.15,9.6);wall(-1.6,9.6,6.78,9.6);
      const north=[
        [[24,'plant','Plant'],[38.1,'2','Storage']],
        [[13.8,'women','Women’s restroom'],[18,'men','Men’s restroom'],[21.3,'103'],[24.6,'105'],[29,'106'],[33.7,'107'],[38.1,'108']],
        [[16.6,'204'],[21,'203'],[25,'203A'],[29,'203B'],[33.6,'205'],[38.1,'205A']],
        [[13.9,'301','Women’s restroom'],[17.7,'302'],[22,'306'],[26,'306D'],[30,'306E'],[38.1,'308','Classroom']]
      ];
      band(-4.15,-13,9.6,north[n+2]);
      if(n!==0){
        const southRow=n===-2?[[24,'service','Plant'],[38.1,'4','Storage']]:
          n===-1?[[14.2,'115'],[18.8,'114'],[23.5,'113'],[28.2,'112'],[33,'111'],[38.1,'110']]:
          [[15.1,'317'],[20.5,'317A'],[26.1,'316'],[31.6,'316A'],[38.1,'315']];
        band(-1.6,6.78,9.6,southRow);
      }
      else{
        // I 5.4 p50, south side of the F2 passage. Workshop breakout
        // in 2019 and BIDMaP seminar on May 4, 2023. Keep the existing
        // south glass. The two partitions meet intervening piers.
        const {x,z,width,head}=seminar210;
        const first=25.08,last=33.58,south=6.78,mid=(first+last)/2;
        const near=z-width/2,far=z+width/2;
        room('210','Seminar room · 210',x,first,south,last,'room');
        doors.push([x,z,0,width]);
        band(x,south,9.6,[[14.6,'214'],[19.6,'213'],[first,'212','Classroom']]);
        band(x,south,last,[[38.1,'209']]);
        wall(x,first,x,near-.09);wall(x,far+.09,x,last);
        for(const end of [first,last])wall(x,end,south,end);
        for(const jamb of [near-.045,far+.045])barrier(x,y,jamb,.18,H,.09,oak);
        const cap=Math.min(head+.68,H-.1),pane=cap-head-.09;
        barrier(x,y+head,z,.2,.09,width,oak);
        barrier(x,y+cap,z,.15,H-cap,width,stone);
        if(pane>.02){
          glass(x,y+head+.09+pane/2,z,width,pane);
          stop(x,y+head+.09,z,.035,pane,width);
          box(x,y+head+.09+pane/2,z,.06,pane,.042,iron);
        }
        box(x,y+.003,z,.23,.006,width,oak);

        // The continuous rim lining also runs behind this room.
        stop(south-.03,y,mid,.06,H,last-first);
        for(const px of [.72,4.37]){
          meetingSet(px,28.92);
          for(const pz of [26.8,29.35,31.92])lamp(px,pz);
        }
      }
      doors.push([-2.875,9.6,2.55,0],[-2.875,38.1,2.55,0]);
      wall(-6.6,38.1,-4.15,38.1);
      for(let z=11.2;z<38;z+=4.05){
        lamp(-2.875,z);
        box(-2.875,y+.002,z,1.985,.004,.025,0x937f6d);
      }
      for(const x of [-3.9,-1.85])box(x,y+.002,23.85,.065,.004,28.46,0x765d49);
    }
    room('west-landing','West landing',-6.6,38.1,-1.6,40.1);
    room('west-well','',-6.6,40.1,-2.2,46.75,'stairs');
    const nw=['1','108A','205B','306A','files'][n+2];
    band(-6.6,-13,38.1,[[46.75,nw,n===-2||n===2?'Storage':'Office']],39.1);
    wall(-13,38.1,-6.6,38.1);
    wall(-13,46.75,-6.6,46.75);
    if(n<2){
      band(-1.6,6.78,38.1,[[46.75,['3','109','208','312'][n+2],n===-2?'Storage':'Office']],39.1,40.1);
      wall(-1.6,38.1,6.78,38.1);
      wall(-1.6,46.75,6.78,46.75);
      wall(-1.6,40.1,-1.6,46.75);
    }else wall(-1.6,38.1,-1.6,40.1);
    wall(-2.2,40.1,-1.6,40.1);
    wall(-2.2,40.1,-2.2,46.75);
    wall(-6.6,46.75,-2.2,46.75);
    lamp(-4.4,39.1);
    const westFlights=[],westUp=-5.5,westDown=-3.3;
    if(n<2){
      westFlights.push({to:String(n+3),runs:[
        [westUp,40.1,westUp,45,2.2,flightRise/2,17],
        [westDown,45,westDown,40.1,2.2,flightRise/2,17]]});
      turn(-4.4,y+flightRise/2,45.875);
      // The full-storey central solid ran through eye height beside
      // the lower flight. Follow each tread with its own guarded edge.
      // Keep the outside walls and the shared camera solver intact.
      for(let i=0;i<17;i++)for(const s of [-1,1]){
        const z=40.1+(i+.5)*4.9/17,h=flightRise*(s<0?i+1:34-i)/34;
        const rail=-4.4+s*.12,pitch=4.9/17;
        stop(rail,y+h-.18,z,.092,1.23,pitch);
        box(rail,y+h+1,z,.092,.10,pitch,oak);
        box(rail,y+h+.475,z,.045,.95,.045,iron);
        box(rail,y+h+.13,z,.055,.075,pitch,iron);
        box(-4.4+s*1.1,y+h+.002,z+s*.13,2.02,.004,.025,0x73604e);
      }
    }else{
      box(-4.4,y+H+.07,43.425,4.4,.14,6.65,stone);
      lamp(-4.4,45.875);
    }
    if(n===-2||n===2)barrier(n===2?westUp:westDown,y,40.1,2.2,1.1,.1,iron);
    features.push({id:'west-stair',connectionId:'campus-slot-55-west-stair',
      kind:'stairs',name:'West stair',x:n===-2?westUp:n===2?westDown:-4.4,
      z:39.35,to:[...to],flights:westFlights});
    if(n<2)doors.push([westUp,40.1,2.2,0]);
    if(n>-2)doors.push([westDown,40.1,2.2,0]);
    if(n!==2)continue;

    doors.push([-5.125,38.1,2.95,0]);
    room('corridor','Fourth floor corridor',-6.6,9.6,-3.65,38.1);
    // 2025 campus library map, Transportation Studies, B-4
    // https://www.lib.berkeley.edu/sites/default/files/librarymap.pdf#page=2
    // https://its.berkeley.edu/node/4655 confirms study tables and stacks
    // along one side. Trim, shelf depths and seat layout remain estimates.
    // Finish the slab inside the narrowest surveyed bay, rather than
    // projecting its western end through the University Drive windows.
    const south=6.78,first=14.8,last=46.9,mid=(first+last)/2;
    room('412','Harmer E. Davis Transportation Library · 412',-3.65,first,south,38.1,'room');
    room('412-west','West study tables',-1.6,38.1,south,last,'room');
    wall(-13,9.6,-6.6,9.6);
    // Sheet I 5.5 shows the men's room immediately north of the
    // corridor at the stair. The staff suite is on F3.
    room('wc4','Men’s restroom',-13,9.6,-6.6,16.6,'room');
    features.push({id:'wc4-door',kind:'restroom',name:'Men’s restroom',x:-7.55,z:11.4});
    doors.push([-6.6,11.4,0,1.6]);
    wall(-13,9.6,-13,16.6);wall(-13,16.6,-6.6,16.6);
    wall(-6.6,9.6,-6.6,10.6);wall(-6.6,12.2,-6.6,16.6);
    band(-6.6,-13,16.6,[[23.7,'407'],[30.9,'408'],[38.1,'409']]);
    lamp(-9.6,12.4);lamp(-9.6,15.1);
    for(const z of [10.55,12.25,13.95,15.65]){
      furnishing(-12.41,z,.82,.44,.58,0xf4f1e4);
      box(-12.72,y+.63,z,.28,.48,.58,0xe8e6dc);
      if(z<15)barrier(-11.87,y,z+.85,2.08,2,.08,0x819595);
    }
    furnishing(-7.12,14.84,.83,.86,2.82,0xeae8df);
    for(const z of [14.18,15.5]){
      box(-7.2,y+.87,z,.48,.025,.75,0xb8c8c6);
      box(-6.86,y+1,z,.08,.28,.08,iron);
      box(-6.68,y+1.53,z,.035,.86,.9,0x829ca4);
    }
    wall(-3.65,first,south,first);
    wall(-3.65,38.1,-1.6,38.1);
    wall(-1.6,40.1,-1.6,last);
    wall(-1.6,last,south,last);
    // The exterior's eleven attic windows already have cut-through glass.
    // Set the low wood lining against the glass guard, with its real
    // projection in the obstacle list. Leave all exterior panes intact.
    barrier(south-.15,y,mid,.30,.42,last-first,0x987e63);
    stop(south-.03,y+.42,mid,.06,H-.42,last-first);
    // The perimeter lining follows the taper behind the oak.
    doors.push([-5.125,9.6,2.95,0]);
    let from=9.6;
    for(const z of [18.2,26.7,36.9]){
      wall(-3.65,from,-3.65,z-1);
      // Keep the full two metres clear between the oak returns. Seat
      // each jamb on the wall side of the opening, including its contact.
      doors.push([-3.65,z,0,2]);
      // Space Plan I 5.3, PDF p.49, describes glazed hall transoms.
      // Keep the two-metre opening free below its fixed head rail.
      const sill=2.48,head=3.16,rail=.08;
      barrier(-3.65,y+head,z,.15,H-head,2,stone);
      for(const s of [-1,1])barrier(-3.65,y,z+s*1.04,.19,head,.08,oak);
      for(const h of [sill,head-rail])barrier(-3.65,y+h,z,.18,rail,2,oak);
      const clearH=head-sill-2*rail;
      glass(-3.65,y+(sill+head)/2,z,2,clearH);
      stop(-3.65,y+sill+rail,z,.04,clearH,2);
      box(-3.65,y+(sill+head)/2,z,.058,clearH,.048,iron);
      // Flush threshold and alternating joints across the oak casing.
      box(-3.65,y+.003,z,.21,.006,2,oak);
      for(const side of [-1,1])for(let k=1;k<5;k++)
        box(-3.65,y+k*.48,z+side*1.04,.194,.012,.08,0x70472f);
      // Show the library leaves parked inside 412. Their open position
      // clears the corridor and the mapped two-metre passage. The
      // moving exterior pair remains mounted by the campus entrance.
      for(const side of [-1,1]){
        const edge=z+side*1.05,x=-3.055;
        furniture.push([x,edge,1,.10]);
        stop(x,y,edge,1,2.46,.10);
        box(x,y+1.24,edge,1,2.44,.056,oak);
        for(const face of [-1,1]){
          box(x,y+1.34,edge+face*.03,.79,1.96,.012,0x815536);
          box(x+.39,y+1.02,edge+face*.04,.043,.24,.02,0xb8975d);
        }
      }
      from=z+1;
    }
    wall(-3.65,from,-3.65,38.1);
    for(let z=12;z<38;z+=4.3)lamp(-5.1,z);
    // One fixture centre per work surface, plus the shelf aisle.
    const tableX=2.45,rows=[17.9,23.3,28.7,34.1,39.5,44.25];
    for(const z of rows){
      lamp(tableX,z);
      lamp(-.55,z);
    }
    function furnishing(x,z,w,h,d,c){
      furniture.push([x,z,w,d]);
      barrier(x,y,z,w,h,d,c);
    }
    for(const z of [16,21,23.5,29.8,32.3,34.5]){
      // Include the projecting shelf noses in the same map and contact
      // envelope. The bookcase body ends just behind the spines.
      furniture.push([-3.225,z,.60,1.95]);
      stop(-3.225,y,z,.60,2.18,1.95);
      box(-3.335,y+1.09,z,.38,2.18,1.95,oak);
      for(let j=0;j<5;j++){
        box(-3.035,y+.09+j*.41,z,.22,.045,1.94,iron);
        for(let k=0;k<6;k++)box(-3.04,y+.1125+j*.41+(.29+.02*(k%3))/2,z+(k-2.5)*.307,.205,.29+.02*(k%3),.292,
          [0x49636b,0x875747,0xb99b63,0x435249][(j+k)%4]);
      }
    }
    // ITS Transportation Library photograph (hackathon.jpg). The seat
    // frame uses plan x,z. Pilot local +u is -z, and +v is x.
    const steel=0x96958a,vinyl=0x353839,edge=0x262d31;
    function chair(x,z,side){
      const width=.54,depth=.54,height=.47;
      furniture.push([x,z,width,depth]);
      stop(x,y,z,width,height,depth);
      box(x,y+height-.045,z,width,.09,depth,vinyl);
      const back=z+side*(depth/2-.04);
      stop(x,y+height,back,width,.448,.08);
      box(x,y+.745,back,.456,.29,.075,vinyl);
      box(x,y+.895,back,width,.035,.05,steel);
      for(const dx of [-.249,.249]){
        box(x+dx,y+.4475,back,.038,.895,.04,steel);
        box(x+dx,y+.19,z-side*.222,.038,.38,.04,steel);
        box(x+dx,y+.355,z,.038,.04,.48,steel);
      }
      seats.push({x:-z,y,z:x,yaw:side*Math.PI/2,width,height});
    }
    for(const z of rows){
      furniture.push([tableX,z,3.3,1.14]);
      stop(tableX,y,z,3.3,.77,1.14);
      finish?.study(tableX,y+.77,z);
      for(const side of [-1,1]){
        box(tableX,y+.642,z+side*.46,3.04,.096,.045,iron);
        for(const dx of [-1.5,1.5])
          box(tableX+dx,y+.345,z+side*.455,.06,.69,.06,steel);
        for(const dx of [-.85,.85])chair(tableX+dx,z+side*1.13,side);
      }
    }
    // West study bay. Keep the glass wall clear and the approach
    // outside the chair backs. The board is flush with the end wall.
    barrier(tableX,y+1.01,last-.102,3.04,1.36,.084,steel);
    box(tableX,y+1.69,last-.15,2.96,1.28,.012,0xeeeade);
    barrier(tableX,y+.97,last-.145,3.04,.04,.17,iron);
    const deskX=5.29,deskZ=last-.56;
    furniture.push([deskX,deskZ,.88,.64]);
    stop(deskX,y,deskZ,.88,1.19,.64);
    for(const dx of [-.39,.39])box(deskX+dx,y+.535,deskZ,.055,1.07,.58,oak);
    box(deskX,y+.535,deskZ+.26,.74,1.07,.04,oak);
    for(const h of [.08,.42,.76])box(deskX,y+h,deskZ,.74,.04,.56,oak);
    box(deskX,y+1.10,deskZ,.88,.06,.64,oak);
    box(deskX,y+1.16,deskZ,.55,.06,.38,0xe7dec7);
    features.push({id:'412-reference',name:'Reference lectern',kind:'service',
      x:deskX,z:deskZ-1.08,estimated:true});
  }
  const circulation=buildCirculation(plans,{slab,covered:(_,r)=>r.kind!=='stairs'});
  return {plans,turns,seats,circulation,rise};
}
