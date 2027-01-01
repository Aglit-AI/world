// Regent at Dwight. OSM contributors, Esri aerial and March 2025 Regent panorama.
// Inferred entry positions, elevations, hidden bays and garden species.
// Retain 1004631202 until its entrances can be established.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [819915728,[[3793,2293],[3821,2289],[3825,2318],[3797,2322]]],
 [819915730,[[3765,2325],[3763,2294],[3784,2293],[3786,2324]]],
 [819915156,[[3768,2373],[3766,2339],[3785,2338],[3787,2371]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 lots.forEach(([way,pins])=>{
  const dwight=way===819915728,south=way===819915156;
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(x-a,z-c)<.84));
   if(ring.every(Boolean)&&new Set(ring).size===4)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%4],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const L=walls[0].l,entry=L*(dwight ? .43 : south ? .5 : .61);
  function blockedAt(x,z){
   return walls.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.1||u>l+.1)return false;
    if(k)return Math.abs(d+.1)<.16;
    const r=Math.abs(u-entry);
    if(dwight)return (r>1.06&&Math.abs(d+.1)<.16)||(Math.abs(r-1.32)<.16&&d>0&&d<4.8)||(r>1.37&&Math.abs(d-5.12)<.08);
    return (r>.94&&Math.abs(d+.1)<.16)||(Math.abs(r-1)<.09&&d>-.85&&d<0)||
      (Math.abs(r-1.05)<.08&&d>=0&&d<1.6);
   });
  }
  function draw(b,kit){
   const {ground,tri,glassSheet}=kit,base=b.base,top=b.eave;
   const wall=south?'#ead9b7':'#e4e8df',trim=south?'#fff3dc':'#fbfbef';
   const roof=south?'#985344':'#646960',iron='#424840';
   const surfaces=walls.map(({x,z,dx,dz})=>surface(x,z,dx,dz,kit));
   const {p,band:B}=surfaces[0],depth=walls[1].l;
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   // One opening schedule cuts both the structural wall and the siding.
   function facade(k,holes,frame,out=0){
    const {band, p:point}=surfaces[k];
    for(const [u,y,w,h,voidOnly] of holes){
     if(voidOnly)continue;
     const sill=y-h/2,left=u-w/2,right=u+w/2;
     glassSheet(point(left,sill,out-.11),point(right,sill,out-.11),h);
     for(const a of [left-.047,right+.047])band(a,y,out-.065,.094,h+.18,.31,frame);
     for(const v of [sill-.045,sill+h+.045])band(u,v,out-.065,w,.09,.31,frame);
     band(u,sill-.12,out+.045,w+.32,.085,.32,dwight?'#41404a':frame);
     band(u,y+.08,out-.06,w,.054,.076,frame);
     if(w>1.5)band(u,y,out-.04,.055,h,.072,frame);
    }
    return (u,y,d,w,h,t,color)=>{
     const cut=(a,b,lo,hi,n)=>{
      if(b-a<.0001||hi-lo<.0001)return;
      for(;n<holes.length;n++){
       const [x,v,width,height]=holes[n];
       const l=Math.max(a,x-width/2),r=Math.min(b,x+width/2);
       const bot=Math.max(lo,v-height/2),cap=Math.min(hi,v+height/2);
       if(r<=l||cap<=bot)continue;
       cut(a,l,lo,hi,n+1);cut(r,b,lo,hi,n+1);
       cut(l,r,lo,bot,n+1);cut(l,r,cap,hi,n+1);
       return;
      }
      band((a+b)/2,(lo+hi)/2,d,b-a,hi-lo,t,color);
     };
     cut(u-w/2,u+w/2,y-h/2,y+h/2,0);
    };
   }
   // Thin, two-sided floor and ceiling slabs follow the surveyed quadrilateral.
   for(const y of [base+(dwight?1.5:.48),base+(dwight?4.44:3.42),top-.1]){
    const v=ring.map(([x,z])=>[x,y,z]);
    for(const n of [1,2]){
     tri(v[0],v[n],v[n+1],'#b29a7b');
     tri(v[0],v[n+1],v[n],'#e5ddcf');
    }
   }
   if(dwight){
    // March 2025, looking south. Depth of rear wing and stair rise inferred.
    const tan='#ac9679',clay='#794f46',pink='#cd9074',slate='#41404a',ivory='#e5cfab';
    const bay=L*.14,peak=L*.39,wing=L*.76;
    walls.forEach(({l},k)=>{
     const holes=[];
     if(k){
      for(let n=1;n<=3;n++)for(const y of [2.72,6.03])holes.push([n*l/4,base+y,1.12,1.93]);
     }else{
      for(const u of [L*.32,L*.57,L*.86])holes.push([u,base+6.06,1.03,2.12]);
      for(const u of [bay,L*.86])holes.push([u,base+2.8,1.25,2.15]);
      holes.push([bay,base+6.05,2.04,2.98,true]);
     }
     const F=facade(k,holes,pink);
     const panel=(u,w)=>{
      F(u,base+1.5,-.12,w,5,.24,tan);
      for(let n=0;n<21;n++)F(u,base+.26+n*.18,.008,w,.022,.03,'#88755f');
     };
     if(k)panel(l/2,l);
     else{
      panel((entry-1.1)/2,entry-1.1);
      panel((entry+1.1+l)/2,l-entry-1.1);
      F(entry,base+.26,-.12,2.2,2.52,.24,tan);
      F(entry,base+4.03,-.12,2.2,.32,.24,tan);
     }
     F(l/2,base+4.25,-.12,l,.5,.24,tan);
     F(l/2,(base+4.5+top)/2,-.12,l,top-base-4.5,.24,clay);
     for(const y of [base+4.45,top-.12]){
      F(l/2,y,0,l+.24,.24,.48,slate);
      F(l/2,y+.13,.12,l+.32,.085,.34,ivory);
      for(let n=.1;n<l;n+=.34)F(n,y-.13,.17,.09,.12,.12,ivory);
     }
    });
    const ridge=top+3.12;
    for(const d of [-depth]){
     const left=p(0,top,d),right=p(wing,top,d),tip=p(peak,ridge,d);
     tri(left,tip,right,clay);tri(right,tip,left,clay);
    }
    for(const u of [0,wing]){
     const a=p(u,top,.34),c=p(u,top,-depth-.3),r=p(peak,ridge,.34),s=p(peak,ridge,-depth-.3);
     if(!u){tri(a,c,r,slate);tri(c,s,r,slate)}
     else{tri(a,r,c,slate);tri(c,r,s,slate)}
     for(let n=0;n<=30;n++){
      const t=n/30;
      B(u+(peak-u)*t,top+3.12*t,.26,.23,.19,.23,ivory);
     }
    }
    B((wing+L)/2,top-.06,-depth/2,L-wing+.24,.16,depth+.42,slate);
    const attic=facade(0,[peak-.55,peak+.55].map(u=>[u,top+.97,.72,1.34]),pink);
    const rise=1.82,left=peak*rise/3.12,right=wing-(wing-peak)*rise/3.12;
    attic((left+right)/2,top+rise/2,-.11,right-left,rise,.22,clay);
    const gable=(a,b,c)=>{tri(a,b,c,clay);tri(c,b,a,clay)};
    gable(p(0,top,0),p(left,top,0),p(left,top+rise,0));
    gable(p(wing,top,0),p(right,top,0),p(right,top+rise,0));
    gable(p(left,top+rise,0),p(right,top+rise,0),p(peak,ridge,0));
    const bayFront=facade(0,[bay-.53,bay+.53].map(u=>[u,base+6.05,.68,2.21]),pink,1.08);
    bayFront(bay,base+6.065,.97,2.26,3.41,.22,clay);
    for(const s of [-1,1])B(bay+s*1.075,base+6.065,.43,.11,3.41,.91,clay);
    for(const y of [4.36,7.77])B(bay,base+y,.57,2.56,.24,1.43,slate);
    B(entry,base+4.13,1.02,4.92,.42,2.39,tan);
    B(entry,base+4.38,1.02,5.05,.16,2.55,slate);
    for(const side of [-1,1]){
     B(entry+side*1.08,base+2.69,-.43,.14,2.51,.98,pink);
     B(entry+side*.86,base+2.68,-.81,.46,2.41,.1,slate);
     B(entry+side*1.81,base+1.13,1.64,.83,2.56,.84,tan);
     for(const off of [-.23,.23])B(entry+side*1.81+off,base+3.13,1.64,.19,1.64,.21,clay);
    }
    B(entry,base+.58,.65,2.86,1.84,2.61,slate);
    const low=grade(entry,4.75);
    for(let n=0;n<10;n++){
     const y=low+(base+1.5-low)*(10-n)/10,d=2.08+n*.28;
     B(entry,y-.53,d,2.66,1.06,.29,slate);
     for(const s of [-1,1]){
      B(entry+s*1.32,y-.23,d,.26,1.39,.3,tan);
      B(entry+s*1.32,y+.49,d,.35,.1,.31,slate);
     }
    }
    for(let u=.1;u<L;u+=.16){
     if(Math.abs(u-entry)<1.37)continue;
     const y=grade(u,5.12);
     B(u,y+.8,5.12,.038,1.63,.04,iron);
     for(const h of [.22,1.38])B(u,y+h,5.12,.168,.06,.06,iron);
    }
    return;
   }

   const corners=ring.map(([x,z])=>[x,top,z]);
   const ridge=[p(depth*.42,top+1.85,-depth/2),p(L-depth*.42,top+1.85,-depth/2)];
   walls.forEach(({l},k)=>{
    const holes=[],count=k%2?3:south&&!k?3:4;
    for(let n=0;n<count;n++)for(let f=0;f<2;f++){
     const u=(n+.5)*l/count;
     if(!k&&!f&&Math.abs(u-entry)<2.08)continue;
     holes.push([u,base+1.88+f*3.12,k%2?1.28:1.94,1.55]);
    }
    const F=facade(k,holes,trim),a=corners[k],c=corners[(k+1)%4];
    const r=ridge[k===1||k===2?1:0];
    tri(a,r,c,roof);
    if(k%2===0)tri(c,r,ridge[k===0?1:0],roof);
    F(l/2,top-.08,0,l+.69,.19,.76,trim);
    F(l/2,top+.03,0,l+.77,.08,.8,roof);
    const panel=(u,w)=>{
     F(u,(base-1+top)/2,-.11,w,top-base+1,.22,wall);
     F(u,base+.18,.01,w,.38,.08,'#a69f8b');
     if(!south)for(let y=base+.52;y<top-.2;y+=.26)F(u,y,.012,w,.024,.036,'#c4c9bf');
    };
    if(k)panel(l/2,l);
    else{
     panel((entry-1)/2,entry-1);
     panel((entry+1+l)/2,l-entry-1);
     F(entry,top-(top-base-2.92)/2,-.11,2,top-base-2.92,.22,wall);
     for(const side of [-1,1]){
      F(entry+side,base+1.46,-.42,.12,2.92,.84,trim);
      F(entry+side*.68,base+1.62,-.8,.49,2.36,.08,'#594536');
     }
     F(entry,base+2.85,-.36,2,.16,.88,iron);
     F(entry,base+3,.56,2.6,.19,1.88,trim);
    }
    if(south)F(l/2,base+3.46,.12,l+.28,.24,.4,trim);
   });
   const foot=grade(entry,1.6);
   for(let n=0;n<5;n++){
    const y=foot+(base+.48-foot)*(5-n)/5;
    B(entry,y-.09,.16+n*.32,2.06,.18,.34,south?'#995c49':'#b9af9f');
    for(const s of [-1,1]){
     B(entry+s*1.05,y+.43,.16+n*.32,.055,.92,.055,iron);
     B(entry+s*1.05,y+.88,.16+n*.32,.08,.07,.34,iron);
    }
   }
   for(let n=0;n<7;n++){
    const d=1.94+n*.68;
    B(entry,grade(entry,d)-.036,d,1.92,.11,.68,south?'#b7aea3':'#af8065');
   }
   for(const side of [-1,1]){
    const lo=side<0?.42:entry+1.22,hi=side<0?entry-1.22:L-.42;
    if(hi-lo<.5)continue;
    for(let n=0;n<6;n++){
     const d=1.1+n*.9,u=(lo+hi)/2;
     B(u,grade(u,d)-.05,d,hi-lo,.14,.91,south?'#81943e':'#836b50');
    }
    if(!south)B((lo+hi)/2,grade((lo+hi)/2,6)+.16,6,hi-lo,.35,.16,'#886e59');
    for(let n=0;n<38;n++){
     const u=lo+(hi-lo)*((n*.618)%1),d=1+(n*1.39)%4.7,y=grade(u,d);
     const tip=p(u+.12,y+.19+.32*Math.sin(n)**2,d+.09);
     for(let t=0;t<6;t++){
      const leaf=a=>p(u+.31*Math.cos(a),y,d+.31*Math.sin(a));
      tri(leaf(t*Math.PI/3),tip,leaf((t+1)*Math.PI/3),['#567035','#728834','#8c993e'][t%3]);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:(dwight?'dwight-':'regent-')+way,height:dwight?7.8:south?6.55:6.94,draw,blockedAt});
 });
}
