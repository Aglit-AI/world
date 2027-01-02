// OSM contributors / OpenFreeMap 20261227. July 2024 Street View at
// 1933 Addison and 1995 University, Nov 2023 Milvia entrance, Maps aerial.
// Heights, back walls, court dimensions, floor plates and planting inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const parcels = [
 [344903514,[[1150,876],[1183,871],[1183,868],[1191,866],[1192,869],[1224,864],[1231,937],[1224,938],[1224,940],[1215,942],[1215,940],[1207,941],[1207,943],[1199,945],[1198,942],[1192,943],[1192,946],[1183,947],[1182,945],[1174,946],[1175,948],[1166,950],[1165,948],[1157,949]]],
 [368010719,[[1206,762],[1303,749],[1315,845],[1218,857]]]
];
const mix=([x,z],[a,b],t)=>[x+(a-x)*t,z+(b-z)*t];
function edges(ring){
 return ring.map(([x,z],k)=>{
  const [a,b]=ring[(k+1)%ring.length], L=Math.hypot(a-x,b-z);
  return {x,z,L,dx:(a-x)/L,dz:(b-z)/L,k};
 });
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,pins] of parcels){
  const target=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=target.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<frame.span/8192));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)matches.push({cell,h,ring});
  }
  if(matches.length!==1)continue;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const stone=id===368010719, levels=stone?7:5, height=4.65+levels*3.08;
  const [a,b,c,d]=ring, north=mix(a,b,.53),south=mix(d,c,.53);
  const upper=stone?[a,b,c,south,mix(north,south,.46),mix(a,d,.46)]:ring;
  const walls=edges(ring), facade=edges(upper);
  const street=k=>stone?k<2:k>=6&&k<=22;
  const entry=stone?1:14;
  const door=walls[entry].L*.5;
  const trees=stone?[[0,.18],[0,.39],[0,.8]]:[[10,.52],[18,.63]];
  function blockedAt(x,z){
   return walls.some(({x:X,z:Z,L,dx,dz,k})=>{
    const u=(x-X)*dx+(z-Z)*dz,v=(x-X)*dz-(z-Z)*dx;
    if(trees.some(([e,t])=>e===k&&Math.hypot(u-L*t,v-2.45)<.18))return true;
    if(u<-.12||u>L+.12)return false;
    if(k!==entry)return Math.abs(v)<.16;
    if(stone&&u>=L*8/9){
     const edge=Math.min(u-L*8/9,L-u);
     return v>=-1.82&&v<=.14&&(edge<.32||v<=-1.58);
    }
    const r=Math.abs(u-door);
    return r>1.31&&Math.abs(v)<.16||Math.abs(r-1.31)<.12&&v>=-1.1&&v<=0||r>.96&&r<1.31&&Math.abs(v+1.05)<.1;
   });
  }
  function draw(building,kit){
   const {T,tri,glassSheet,ground}=kit,base=building.base,top=building.eave;
   const metal=stone?'#393638':'#24333d',clad=stone?'#743e32':'#957565';
   function slab(path,y,color){
    for(const [i,j,k] of T.ShapeUtils.triangulateShape(path.map(([x,z])=>new T.Vector2(x,z)),[])){
     const point=n=>[path[n][0],y,path[n][1]];
     tri(point(i),point(k),point(j),color);
     tri(point(i),point(j),point(k),'#ded9ce');
    }
   }
   slab(ring,base+.025,'#afa79b');
   for(let f=0;f<levels;f++)slab(f?upper:ring,base+4.65+3.08*f,'#bcb8ae');
   slab(upper,top,stone?'#e4e1d7':'#c5c0b4');
   function wall(s,shop){
    const {x,z,dx,dz,k,L}=s,{p,band:B}=surface(x,z,dx,dz,kit);
    const front=street(k),bay=!stone&&[8,12,16,20].includes(k);
    const count=shop&&k===entry?(stone?9:1):Math.max(1,Math.round(L/(shop?5.5:stone?3.85:4.3)));
    const pitch=L/count;
    if(!shop){
     B(L/2,top+.24,0,L+.06,.5,.27,'#b8b1a4');
     B(L/2,top+.52,0,L+.15,.09,.41,bay?'#88bebf':'#dfd9cb');
    }
    for(let n=0;n<count;n++){
     const u=(n+.5)*pitch,[px,,pz]=p(u,0,0),g=ground(px,pz);
     // Milvia south end, Nov 2023 panorama 37.8713142,-122.2707013.
     // Closed grille. Recess and apron slope inferred, no public through route.
     if(stone&&shop&&k===1&&n===8){
      const finish='#b09d80',w=pitch-.55,h=3.04;
      for(const side of [-1,1]){
       B(u+side*(pitch-.27)/2,g+1.48,-.82,.28,3.56,1.94,finish);
       kit.signs.push({name:side>0?'EXIT':'ENTER',engraved:true,theme:{tint:finish},
        front:{a:px,c:pz,nx:dz,nz:-dx,l:.73},projection:-1.51,
        plaque:g+h+.19,letterHeight:.18});
      }
      B(u,g+h+.22,-1.64,w,.44,.22,finish);
      B(u,g+h+.44+(base+4.65-g-h-.44)/2,-.79,pitch,Math.max(.14,base+4.65-g-h-.44),1.94,finish);
      B(u,g+1.46,-1.73,w,h+.12,.1,'#252627');
      for(let j=0;j<30;j++)B(u,g+.04+j*.1,-1.65,w,.032,.06,'#434044');
      for(let j=0;j<10;j++)B(u,g-.07-j*.012,-.09-j*.17,w,.14,.18,'#afa69a');
      B(u,g+2.87,-.1,w*.72,.1,.11,'#e3ad42');
      for(let j=-4;j<=4;j++)B(u+j*w*.08,g+2.87,-.04,w*.035,.1,.025,metal);
      continue;
     }
     for(let f=0;f<(shop?1:levels);f++){
      const y=shop?Math.min(g,base)-.32:base+4.65+f*3.08,end=shop?base+4.65:y+3.08;
      const tint=shop?clad:stone?(f===4||f===5?'#e2ded3':'#a49481'):bay?'#73b6b6':'#d7b47e';
      if(pitch<1.6||shop&&!front||!stone&&(k===5||k===23)){
       B(u,(y+end)/2,0,pitch+.04,end-y,.28,tint);continue;
      }
      const isDoor=shop&&k===entry&&n===(count-1)/2,rail=stone&&front&&!shop&&f<4;
      const w=isDoor?2.62:pitch*(shop?.84:bay?.91:front?(stone?.54:.79):.46);
      const sill=shop?g+(isDoor?0:.16):y+(rail?.16:bay?.32:.64);
      const head=shop?end-1.06:end-.36;
      for(const sign of [-1,1])B(u+sign*(pitch+w)/4,(y+end)/2,0,(pitch-w)/2+.025,end-y,.28,tint);
      B(u,(head+end)/2,0,w,end-head,.29,tint);
      if(!isDoor)B(u,(y+sill)/2,0,w,sill-y,.29,tint);
      if(isDoor){
       for(const sign of [-1,1]){
        B(u+sign*1.31,(g+head)/2,-.54,.16,head-g,1.16,clad);
        B(u+sign*1.14,(g+head)/2,-1.05,.34,head-g,.14,metal);
       }
       if(stone){
        B(u,head-.09,-.54,w,.18,1.16,metal);
        B(u,head+.08,.51,w+.68,.13,1.44,'#a59e8f');
       }else{
        const edge=(i,d)=>p(u+w*(i/12-.5),head-.32*((i-6)/6)**2,d);
        for(let i=0;i<12;i++){
         const A=edge(i,.14),C=edge(i+1,.14);
         const U=[A[0],head+.01,A[2]],V=[C[0],head+.01,C[2]];
         tri(A,U,V,clad);tri(A,V,C,clad);
         tri(A,C,edge(i+1,-1.1),metal);tri(A,edge(i+1,-1.1),edge(i,-1.1),metal);
        }
       }
       const plaque=stone?head+.53:head-.58,depth=stone?.24:-.39;
       const names=stone?['STONEFIRE']:['ADDISON ARTS','APARTMENTS'];
       B(u,plaque,depth,stone?3.18:2.43,.69,.12,stone?clad:metal);
       names.forEach((name,i)=>kit.signs.push({
        name,engraved:true,light:true,theme:{tint:stone?clad:metal},
        front:{a:px,c:pz,nx:dz,nz:-dx,l:stone?3.12:2.39},
        plaque:plaque+(stone?0:.16-.32*i),projection:depth+.066,
        letterHeight:stone?.58:.31
       }));
       glassSheet(p(u-.97,g+2.4,-1),p(u+.97,g+2.4,-1),head-g-2.4);
       B(u,g+2.4,-1,2,.09,.12,metal);
       continue;
      }
      glassSheet(p(u-w/2,sill,.035),p(u+w/2,sill,.035),head-sill);
      const bars=shop||bay?4:2;
      for(let j=0;j<=bars;j++)B(u-w/2+j*w/bars,(head+sill)/2,.085,.068,head-sill,.11,metal);
      for(const a of [sill,head,shop?head-.58:sill+.42])B(u,a,.09,w,.074,.13,metal);
      if(bay)B(u,y+.12,.14,pitch,.19,.48,'#a2d2cc');
      if(shop&&stone)B(u,head+.07,.45,w+.3,.16,.99,'#373842');
      if(shop&&!stone)for(const a of [.72,1.55,2.38])for(const sign of [-1,1])
       B(u+sign*(pitch+w)/4,g+a,.15,(pitch-w)/2,.086,.045,'#56473e');
      if(rail){
       for(const a of [.2,1.12])B(u,y+a,.29,w+.18,.055,.09,metal);
       for(let j=0;j<=10;j++)B(u+(j/10-.5)*w,y+.65,.29,.032,.92,.045,metal);
      }
     }
    }
   }
   walls.forEach(s=>wall(s,true));
   facade.forEach(s=>wall(s,false));
   for(const [k,t] of trees){
    const {x,z,dx,dz,L}=walls[k],{band:B,p}=surface(x,z,dx,dz,kit);
    const u=L*t,[X,,Z]=p(u,0,2.45),g=ground(X,Z);
    function limb(A,C,r,s){
     const polar=([a,y,d],R,i)=>p(a+R*Math.cos(i*Math.PI/3),y,d+R*Math.sin(i*Math.PI/3));
     for(let i=0;i<6;i++){
      const a=polar(A,r,i),b=polar(A,r,i+1),c=polar(C,s,i),d=polar(C,s,i+1);
      tri(a,b,d,'#695344');tri(a,d,c,'#77624e');
     }
    }
    const root=[u,g+.36,2.45],fork=[u,g+2.12,2.45];
    limb([u,g-.12,2.45],root,.23,.115);
    limb(root,fork,.115,.085);
    for(let j=0;j<5;j++){
     const a=j*2.4,v=u+.77*Math.cos(a),d=2.45+.64*Math.sin(a),y=g+3.3+j*.48;
     const joint=[(u+v)/2,g+2.76+j*.22,(2.45+d)/2];
     limb(fork,joint,.07,.043);limb(joint,[v,y,d],.043,.016);
     const pt=i=>p(v+1.16*Math.cos(i*Math.PI/4),y,d+1.02*Math.sin(i*Math.PI/4));
     for(let i=0;i<8;i++){
      tri(pt(i+1),pt(i),p(v,y+1.48,d),['#788e48','#617e40','#809854'][j%3]);
      tri(pt(i),pt(i+1),p(v,y-.94,d),'#526b36');
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'milvia-'+id,height,draw,blockedAt});
 }
}
