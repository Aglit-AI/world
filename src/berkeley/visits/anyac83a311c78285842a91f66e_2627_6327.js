// EFTO-4422. OSM ways, March 2025 Shattuck Street View and Google aerial.
// Heights, rear finishes, north loading openings and roof monitor sections inferred.
import {installed,replaceDefault} from "../outline.js";
import {surface} from "../../worlds/earth/regions/us/berkeley/campusMasonry.js";

const sites=[
 [43046075,10.4,[[2044,2905],[2033,2837],[2100,2827],[2111,2894]]],
 [43046080,4.1,[[2063,2833],[2061,2816],[2083,2813],[2079,2789],[2094,2787],[2100,2827]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,height,pins] of sites){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const corners=pins.map(([u,v])=>ring.find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.85));
   if(corners.every(Boolean))hits.push({cell,h,corners});
  }
  if(hits.length!==1)continue;
  const {cell,h,corners}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   "part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor".split(" ").some(k=>h[k]))continue;
  const main=id===43046075;
  const walls=corners.map(([x,z],k)=>{
   const [a,c]=corners[(k+1)%corners.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  // Local facade coordinates run south to north.
  const L=walls[0].l;
  const doors=main?[L*.235,L*.5,L*.765]:[L*.5];
  function blockedAt(x,z){
   return walls.some(({x:a,z:c,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.14;
    const gap=Math.min(...doors.map(t=>Math.abs(t-u)));
    return gap>.91&&Math.abs(d)<.15||Math.abs(gap-1)<.1&&d<0&&d>-.82;
   });
  }
  function draw(b,kit){
   const {glassSheet}=kit;
   const top=b.eave,cream="#f5e7cb",red="#bc5943",tile="#34504b";
   // The last corner sees both arms of the north wing.
   function deck(level,paint,below=false){
    const ring=corners.map(([x,z])=>[x,level,z]);
    for(let k=0;k<ring.length-2;k++)
     kit.tri(ring.at(-1),ring[k+(below?0:1)],ring[k+(below?1:0)],paint);
   }
   deck(top,"#d1cec3");
   deck(top-.16,"#efe4cf",true);
   deck(top-height+.015,"#a89782");
   if(main){
    deck(top-height+5.03,"#997859");
    deck(top-height+4.84,"#eee4d4",true);
   }
   walls.forEach(({x,z,dx,dz,l},k)=>{
    const {band,p}=surface(x,z,dx,dz,kit);
    band(l/2,top+.17,-.11,l,.35,.22,main?red:"#bebbb1");
    band(l/2,top+.37,-.11,l,.07,.31,cream);
    if(k){
     band(l/2,(top+b.base-2)/2,-.12,l,top-b.base+2,.24,main?"#bb9079":"#d4cebf");
     return;
    }
    const y=top-height,m=L/2,head=main?4.65:3.35;
    const bar=(u,v,w,h,c,d=0,t=.14)=>band(u,y+v,d,w,h,t,c);
    const pane=(left,right,sill,lintel,d)=>glassSheet(p(left,y+sill,d),p(right,y+sill,d),lintel-sill);
    const wall=(left,right,low,high)=>bar((left+right)/2,(low+high)/2,right-left,high-low,main?red:"#c3bcab",-.12,.24);
    wall(0,L,head,main?5.695:height);
    if(main)wall(0,L,7.685,height);
    let start=0;
    for(const end of [...doors.map(a=>a-1),L]){
     const mid=(start+end)/2,w=end-start;
     // Keep a level sill, extending the tiled plinth down to the local pavement.
     const grade=u=>{
      const [gx,,gz]=p(u,0,.12);
      return (kit.ground?.(gx,gz)??y)-y;
     };
     const foot=Math.min(-.15,grade(start),grade(mid),grade(end))-.18;
     bar(mid,(foot+.72)/2,w,.72-foot,main?tile:"#a59b87",-.11,.22);
     if(main){
      for(let row=.12;row<.72;row+=.15)bar(mid,row,w,.009,"#768379",.005,.01);
      for(let u=start+.15;u<end;u+=.15){
       const low=Math.max(-.25,grade(u));
       if(low<.71)bar(u,(low+.71)/2,.009,.71-low,"#768379",.005,.01);
      }
     }
     pane(start,end,.72,head,-.065);
     const count=Math.ceil(w/1.18);
     // March 2025: narrow transom lights above broad shop windows.
     for(let n=0;n<=count;n++){
      const u=start+n*w/count;
      if(main)bar(u,head-.415,.055,.83,cream,-.025,.12);
      if(!main||n===0||n===count||n%3===0)
       bar(u,(head+.72)/2,.06,head-.72,main?"#70534a":cream,-.015,.14);
     }
     for(const v of [.73,head-.83])bar(mid,v,w,.09,cream);
     if(main)for(let n=0;n<count;n++)bar(start+(n+.5)*w/count,.38,.12,.12,red,.02);
     start=end+2;
    }
    for(const a of doors){
     const center=main&&a===m;
     for(const side of [-1,1]){
      bar(a+side*1.08,head/2-.45,.22,head+.9,cream,-.39,.85);
      bar(a+side*.89,1.33,.13,2.66,center?tile:red,-.76);
     }
     pane(a-1,a+1,2.66,head,-.77);
     bar(a,2.65,2,.12,cream,-.73);
     // Cut the arch soffit around a clear passage.
     if(center)for(let n=0;n<20;n++){
      const u=(n+.5)/10-1,v=2.58+Math.sqrt(1-u*u);
      bar(a+u,(v+head)/2,.101,head-v,"#925844",-.31,.66);
     }
    }
    if(!main)return;
    for(const v of [4.98,8.58,10.38])bar(m,v,L,.13,cream,.08,.28);
    bar(m,4.81,L,.32,"#96594b");
    for(const f of [0,.15,.325,.44,.56,.675,.85,1])bar(.14+f*(L-.28),2.26,.32,4.66,cream,.05);
    let jamb=0;
    for(const f of [.085,.19,.295,.395,.475,.525,.605,.705,.81,.915]){
     const a=L*f;
     wall(jamb,a-.53,5.695,7.685);
     jamb=a+.53;
     for(const side of [-1,1]){
      bar(a+side*.485,6.69,.09,1.99,"#533933",-.105,.16);
      bar(a,6.69+side*.9575,.88,.075,"#533933",-.105,.16);
     }
     pane(a-.44,a+.44,5.77,7.61,-.13);
     bar(a,6.68,.88,.055,"#533933",-.09,.09);
     bar(a,5.65,1.78,.2,cream,.09);
     for(const s of [-1,1])for(let n=0;n<4;n++)bar(a+s*.73,5.98+n*.52,.38,.29,cream,.08);
     bar(a,7.92,.23,.44,cream,.09);
    }
    wall(jamb,L,5.695,7.685);
    for(let n=0;n<100;n++)bar((n+.5)*L/100,10.16,.14,.19,cream,.08);
    for(let n=-18;n<=18;n++){
     const rise=.12+1.58*Math.exp(-n*n/75);
     bar(m+n*.1,10.4+rise/2,.102,rise,"#b7745c",.13,.34);
     bar(m+n*.1,10.4+rise,.105,.09,cream,.15,.4);
    }
    // March 2025 street elevation: paired vent grilles and central relief.
    for(const f of [.09,.29,.71,.91]){
     const a=f*L;
     bar(a,9.32,.55,.48,"#54372e",.035);
     for(const s of [-1,1]){
      bar(a,9.32+s*.28,.74,.09,cream,.09);
      bar(a+s*.51,9.32,.38,.09,cream,.06);
     }
     for(let i=-2;i<=2;i++)bar(a+i*.09,9.32,.028,.45,"#a87755",.12);
    }
    for(let i=0;i<24;i++){
     const t=i*Math.PI/12;
     bar(m+.31*Math.cos(t),11.17+.39*Math.sin(t),.09,.11,cream,.34,.1);
    }
    for(const s of [-1,1]){
     bar(m+s*.52,11.23,.36,.075,cream,.33,.1);
     bar(m+s*.67,11.04,.055,.39,cream,.33,.1);
     bar(m+s*1.39,8.9,.19,.81,cream,.12,.13);
    }
    bar(m,9.25,2.95,.18,cream,.12,.13);
    bar(m,10.61,.11,.28,cream,.34,.1);
    for(const [a,name] of [[L*.235,"ARTIST & CRAFTSMAN"],[L*.765,"FUNKY DOOR YOGA"]]){
     const [u,,v]=p(a,0,0);
     kit.signs?.push({name,engraved:true,light:true,theme:{tint:"#653e39"},plaque:y+4.24,
      projection:.18,letterHeight:.42,front:{a:u,c:v,nx:dz,nz:-dx,l:L*.37}});
    }
    for(const u of [L*.32,L*.66])for(const d of [-9,-22]){
     bar(u,height+.37,2.1,.74,"#aaa99f",d,10);
     bar(u,height+.78,2.28,.1,"#ede9df",d,10.2);
    }
   });
  }
  replaceDefault(cell,h,{id:"shattuck-"+id,height,draw,blockedAt});
 }
}
