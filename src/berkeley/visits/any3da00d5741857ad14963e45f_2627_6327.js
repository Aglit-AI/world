// Shattuck and Bancroft. OSM ways, Google aerial and Street View (2022 west, 2025 south).
// Heights, concealed elevations, roof plant, recesses and tree positions inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[
 [315996906,6.6,[[1917,1635],[1915,1617],[1978,1607],[1980,1625]]],
 [43150623,18.8,[[1922,1683],[1917,1636],[1981,1626],[1985,1655],[1989,1654],[1991,1672]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],hall)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const r=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.8));
   if(r.every(Boolean)&&new Set(r).size===pts.length)matches.push({cell,h,r});
  }
  if(matches.length!==1)return;
  const {cell,h,r}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%r.length],L=Math.hypot(a-x,b-z);
   const south=hall&&k===5,west=k===0;
   const count=south?9:west?(hall?6:2):0;
   const doors=south?[4]:west?(hall?[5]:[0,1]):[];
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L,south,west,count,doors};
  });
  const trees=hall?[5.2,14.8]:[4.1];
  function blockedAt(X,Z){
   return walls.some(({x,z,dx,dz,L,count,doors,west})=>{
    const u=(X-x)*dx+(Z-z)*dz,d=(X-x)*dz-(Z-z)*dx;
    if(west&&trees.some(a=>Math.hypot(u-a,d-3.6)<.27))return true;
    if(u<0||u>L)return false;
    for(const n of doors){
     const q=Math.abs(u-(n+.5)*L/count);
     if(q<1)return d<0&&d>-.95&&q>.84;
    }
    return Math.abs(d)<.16;
   });
  }
  function draw(b,kit){
   const {ground,tri,quad,glassSheet}=kit,base=b.base,top=b.eave;
   const ivory='#efe6d5',stone='#ccb9a4',brick='#b08a62',ink='#242936';
   // Fan from the southwest corner, splitting the stepped east return.
   // Interior floor and soffit faces stop at the shell. No stock core.
   for(const y of (hall?[base,base+5,base+10,base+14.6,top]:[base,top])){
    const roof=r.map(([x,z])=>[x,y,z]);
    const under=r.map(([x,z])=>[x,y-.14,z]);
   for(const [a,c,d] of hall?[[0,1,2],[0,2,3],[0,3,5],[3,4,5]]:[[0,1,2],[0,2,3]])
    {
     tri(roof[a],roof[d],roof[c],y===top?'#aaa8a1':'#998775');
     tri(under[a],under[c],under[d],'#ded6c8');
    }
   }
   walls.forEach(({x,z,dx,dz,L,count,doors,south,west})=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const slab=(a,l,y,t,color,d=-.12,w=.24)=>B(a,(y+t)/2,d,l,t-y,w,color);
    if(!count)slab(L/2,L,base-1,top,hall?brick:'#736d67');
    else for(let n=0;n<count;n++){
     const span=L/count,u=(n+.5)*span,entry=doors.includes(n);
     const [X,,Z]=p(u,0,0),g=ground(X,Z);
     const row=(bottom,cap,sill,spring,w,arch,color,door=false,center=u,width=span)=>{
      const u=center,span=width;
      const R=w/2,crown=spring+(arch?R:0),trim=hall?ivory:'#adaaa3';
      for(const s of [-1,1]){
       if(span>w)slab(u+s*(span+w)/4,(span-w)/2,bottom,cap,color);
       slab(u+s*R,.1,sill,spring,trim,.035,.14);
       if(door)slab(u+s*(R-.06),.12,sill,spring,color,-.48,.94);
      }
      if(!door)slab(u,w,bottom,sill,color);
      slab(u,w,crown,cap,color);
      if(arch)for(let m=0;m<12;m++){
       const arc=(k,r,d)=>p(u+r*Math.cos(k*Math.PI/12),spring+r*Math.sin(k*Math.PI/12),d);
       const a=arc(m,R,0),c=arc(m+1,R,0);
       quad(a,c,[c[0],crown,c[2]],[a[0],crown,a[2]],color);
       quad(arc(m,R,.08),arc(m+1,R,.08),arc(m+1,R+.12,.08),arc(m,R+.12,.08),trim);
       // Close the intrados and inner spandrel around the curved cut.
       const e=arc(m,R,-.24),f=arc(m+1,R,-.24);
       quad(c,a,e,f,color);
       quad(f,e,[e[0],crown,e[2]],[f[0],crown,f[2]],color);
      }
      // The arched head masks the upper corners of a single clear sheet.
      const foot=door?sill+2.55:sill;
      if(crown>foot)glassSheet(p(u-R,foot,-.12),p(u+R,foot,-.12),crown-foot);
      if(door){
       B(u,foot,-.12,w,.07,.16,trim);
       for(const s of [-1,1])slab(u+s*.86,.12,sill,sill+2.55,hall?'#235581':ink,-.9,.18);
      }else{
       slab(u,.055,sill,spring,trim,-.04,.06);
       // Bancroft photo shows fewer horizontal rails on upper sashes.
       const divisions=sill>=base+5?2:4;
       for(let k=1;k<divisions;k++)B(u,sill+(spring-sill)*k/divisions,-.04,w,.045,.06,trim);
       B(u,sill,.03,w+.16,.12,.26,trim);
      }
     };
     if(hall){
      row(base-1,base+5,entry?g:g+.48,base+(entry?3.32:4.28),entry?2:span*.69,entry,stone,entry);
      row(base+5,base+10,base+5.62,base+8.31,1.58,true,brick);
      row(base+10,base+14.6,base+10.7,base+13.55,1.46,false,brick);
      for(const s of [-1,1])
       row(base+14.6,top,base+15.42,base+17.07,.76,true,brick,false,u+s*span/4,span/2);
      slab(u-span/2+.14,.28,base+5,base+14.42,brick,.08,.22);
      if(entry&&south){
       for(const s of [-1,1])slab(u+s*1.37,.37,g,base+5,ivory,.17,.45);
       B(u,base+5,.4,3.85,.25,1.08,ivory);
       B(u,base+6,.84,3.65,.14,.2,ivory);
       for(let k=-7;k<=7;k++)slab(u+k*.24,.1,base+5,base+6,ivory,.84,.12);
      }
     }else{
      // Partition each shop bay into a recessed portal and two clear sidelights.
      const side=(span-2)/2;
      row(base-1,top,g,base+3.15,2,false,ink,true,u,2);
      for(const s of [-1,1])
       row(base-1,top,g+.28,base+3.1,Math.min(.81,side-.10),false,ink,false,u+s*(1+side/2),side);
      // West facade runs south to north. Only lettering visible in the 2022 view.
      const [a,plaque,c]=p(u,base+3.91,0);
      B(u,plaque,.06,span-.17,.57,.1,n?ink:ivory);
      kit.signs?.push({name:n?"PAUL'S SHOE REPAIR":"THAI KITCHEN",
       engraved:true,light:!!n,theme:{tint:n?ink:ivory},projection:.13,
       plaque,letterHeight:n?.21:.26,front:{a,c,nx:dz,nz:-dx,l:span-.24}});
      const cloth=n?'#275997':'#275746';
      B(u,base+3.32,.57,span-.13,.14,1.23,cloth);
      B(u,base+3.15,1.16,span-.13,.32,.09,cloth);
      for(let k=-7;k<=7;k++)slab(u+k*span/15,.018,base+3.48,top,'#48505a',.01,.02);
     }
    }
    B(L/2,top+.17,0,L,.4,.32,hall?ivory:ink);
    if(hall&&count)for(const y of [5,14.55,18.38]){
     B(L/2,base+y,.12,L,.22,.49,y===5?brick:ivory);
     B(L/2,base+y-.23,.07,L,.11,.32,stone);
    }
    if(hall&&count){
     // Stacked iron landings and ladders on both street elevations.
     const u=L*(south?.17:.49),iron='#303038';
     for(const y of [5.3,10.1,14.8]){
      B(u,base+y,.78,2.65,.1,1.4,iron);
      for(const rise of [.48,1])B(u,base+y+rise,1.45,2.65,.045,.045,iron);
      for(let m=-6;m<=6;m++)slab(u+m*.21,.036,base+y,base+y+1,iron,1.45,.04);
      for(const s of [-1,1]){
       B(u+s*1.29,base+y+1,.76,.045,.05,1.38,iron);
       slab(u+s*.3,.05,base+y,base+y+4.8,iron,1.05,.055);
      }
      for(let m=1;m<16;m++)B(u,base+y+m*.3,1.05,.61,.04,.055,iron);
     }
    }
    if(!west)return;
    if(hall){
     const crown=p(9,top+1.65,-20);
     const corners=[[7,-22],[11,-22],[11,-18],[7,-18]].map(([u,d])=>p(u,top+.08,d));
     corners.forEach((a,k)=>{
      const c=corners[(k+1)%4];
      tri(a,c,crown,'#8197a2');
      tri(a,[a[0]+.12,a[1],a[2]+.12],crown,'#d8d7ce');
     });
    }
    for(const u of trees){
     const [X,,Z]=p(u,0,3.6),g=ground(X,Z);
     B(u,g+1.78,3.6,.35,3.6,.36,'#695442');
     for(let k=0;k<7;k++){
      const a=k*2.4,v=u+1.32*Math.cos(a),d=3.6+1.21*Math.sin(a),y=g+4.3+(k%3)*.76;
      tri(p(u-.16,g+2,3.6),p(u+.16,g+2,3.6),p(v,y,d),'#65513d');
      const ring=m=>p(v+1.51*Math.cos(m*Math.PI/4),y,d+1.44*Math.sin(m*Math.PI/4));
      for(let m=0;m<8;m++){
       tri(ring(m),ring(m+1),p(v,y+1.7,d),['#657942','#829450','#546a39'][k%3]);
       tri(ring(m+1),ring(m),p(v,y-1.25,d),'#415731');
      }
     }
    }
    for(const u of hall?[5,12,16]:[3]){
     B(u,top+.34,-10,1.8,.68,2.1,'#bdbcb4');
     B(u,top+.7,-10,1.43,.08,1.6,'#656765');
    }
   });
  }
  replaceDefault(cell,h,{id:'shattuck-bancroft-'+way,height,draw,blockedAt});
 });
}
