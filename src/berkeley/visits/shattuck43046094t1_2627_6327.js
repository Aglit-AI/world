// Shattuck at Dwight. OSM way corners, Esri World Imagery and Google
// Street View Aug 2022 (37.86328,-122.26742, heading 263).
// Heights, courtyard depth, concealed wall finishes, recesses and species inferred.
import {installed,replaceDefault} from "../outline.js";
import {surface} from "../../worlds/earth/regions/us/berkeley/campusMasonry.js";
const sites=[
 [43046094,6.1,[[1907,2693],[1909,2713],[1863,2720],[1860,2700]]],
 [43046093,6.45,[[1909,2713],[1912,2738],[1825,2752],[1821,2727]]],
 [43046100,8.05,[[1912,2738],[1914,2765],[1876,2771],[1872,2744]]]
];
const cream="#f4ead5",iron="#393735",glass="#52666c",silver="#cac9bd";
function shell(id,height,r,k){
 const edges=r.map(([x,z],i)=>{
  const [u,v]=r[(i+1)%4],L=Math.hypot(u-x,v-z);
  return {x,z,L,dx:(u-x)/L,dz:(v-z)/L};
 });
 const {x,z,L,dx,dz}=edges[0],D=edges[1].L;
 const colors=[["#57b4cb","#ebb4ae"],["#d78461"],["#997039"]][k];
 const doors=[[.23,.735],[.337],[.118,.463,.635]][k].map(f=>f*L);
 const half=k===1?.93:.65;
 function blockedAt(a,c){
  return edges.some(({x,z,dx,dz,L},i)=>{
   const s=(a-x)*dx+(c-z)*dz,d=(a-x)*dz-(c-z)*dx;
   if(s<-.09||s>L+.09)return false;
   if(i)return Math.abs(d+.09)<.2;
   const t=Math.min(...doors.map(p=>Math.abs(p-s)));
   return (t>half&&d>-.27&&d<.08)||(Math.abs(t-half)<.075&&d>-.85&&d<0);
  });
 }
 function draw(b,kit){
  const {quad,ground,signs}=kit,{band}=surface(x,z,dx,dz,kit);
  const p=(s,y,d)=>[x+dx*s+dz*d,y,z+dz*s-dx*d];
  const top=b.eave,base=ground(x+dx*L/2,z+dz*L/2),head=base+(k===1?3.75:k?2.94:3.8);
  const bar=(a,c,y,h,col,d=-.1,t=.2)=>{if(c>a&&h>0)band((a+c)/2,y+h/2,d,c-a,h,t,col)};
  const sign=(name,s,y,width,color,size)=>{
   const [a,,c]=p(s,y,0);
   signs?.push({name,engraved:true,light:true,theme:{tint:color},plaque:y,projection:.19,letterHeight:size,front:{a,c,nx:dz,nz:-dx,l:width}});
  };
  const tint=s=>colors[s<L*.5?0:colors.length-1];
  const roof=top-.38;
  edges.forEach(({x,z,L,dx,dz},i)=>{
   if(!i)return;
   const q=surface(x,z,dx,dz,kit),foot=Math.min(b.base,ground(x,z),ground(x+L*dx,z+L*dz))-1;
   q.band(L/2,(foot+top)/2,-.1,L,top-foot,.2,colors.at(-1));
   q.band(L/2,top-.06,0,L+.1,.12,.33,k===2?cream:silver);
   if(k===2&&i===1)for(let a=2.1;a<L-1;a+=3.4){
    q.band(a,top-2.04,.04,1.25,2.4,.12,cream);
    q.band(a,top-2.04,.11,1.04,2.18,.05,glass);
    q.band(a,top-2.04,.16,1.1,.08,.06,cream);
   }
  });
  const plane=(ring,h)=>ring.map(([a,c])=>[a,h,c]);
  if(k!==2){
   quad(...plane(r,roof).reverse(),"#a5a7a2");
   if(k===1){
    for(let j=0;j<5;j++){
     const d=-D*(.2+j*.175);
     band(L*.5,roof+.1,d,1.45,.2,5.1,"#64696a");
     for(let a=-2;a<=2;a++)band(L*.5,roof+.24,d+a,1.22,.18,.91,"#dae3e1");
    }
   }else{
    for(const s of [.24,.75])band(L*s,roof+.14,-D*.29,L*.41,.28,D*.55,"#d9d9d4");
    for(const s of [.07,.51,.95])band(L*s,roof+.28,-D*.29,.16,.4,D*.55,"#808485");
   }
  }else{
   const outer=plane(r,top),inner=[[.29,.33],[.71,.33],[.71,.68],[.29,.68]].map(([a,c])=>p(L*a,top,-D*c));
   const ridge=outer.map((v,i)=>v.map((f,j)=>j===1?top+1.18:(f+inner[i][j])/2));
   const well=inner.map(([a,,c])=>[a,top-2.3,c]);
   for(let i=0;i<4;i++){
    const j=(i+1)%4;
    for(const [a,c,col] of [[outer,ridge,"#858c82"],[ridge,inner,"#69746b"],[inner,well,"#776859"]])
     quad(a[i],c[i],c[j],a[j],col);
   }
   quad(...well.slice().reverse(),"#494940");
  }
  for(let j=0;j<colors.length;j++){
   const a=L*j/colors.length,c=L*(j+1)/colors.length;
   bar(a,c,head,top-head,colors[j]);
   bar(a,c,top-.14,.15,k===2?cream:colors[j],.04,.36);
  }
  const post=(s,w)=>{bar(s-w/2,s+w/2,base-1,head-base+1,tint(s));if(!k)bar(s-w/2,s+w/2,base-1,1.81,iron,.015,.07)};
  post(.13,.26);post(L-.13,.26);
  const mull=k===1?"#864636":cream;
  function panes(a,c){
   if(c-a<.12)return;
   const sill=base+(k===1?.73:.39);
   bar(a,c,base-1,sill-base+1,k?cream:iron);
   bar(a,c,sill,head-sill,k===1?"#b6c0bb":glass,-.13,.06);
   const n=Math.max(1,Math.round((c-a)/(k===1?1.72:1.25)));
   for(let i=0;i<=n;i++)band(a+(c-a)*i/n,(head+sill)/2,-.03,.075,head-sill,.13,mull);
   for(const y of [sill,base+2.54,head-.06])bar(a,c,y,.075,mull,-.02,.13);
  }
  let left=.26;
  const cuts=k===0?[doors[0],L/2,doors[1]]:k===1?[doors[0],L*.51]:[...doors];
  for(const s of cuts){
   if(!doors.includes(s)){panes(left,s-.24);post(s,.48);left=s+.24;continue}
   panes(left,s-half-.12);
   for(const side of [-1,1]){
    band(s+side*(half+.06),base+1.26,-.43,.12,2.56,.86,tint(s));
    band(s+side*(half-.035),base+1.24,-.84,.07,2.48,.09,mull);
   }
   bar(s-half-.12,s+half+.12,base+2.48,head-base-2.48,glass,-.12,.1);
   bar(s-half-.12,s+half+.12,base+2.45,.12,mull,-.4,.9);
   left=s+half+.12;
  }
  panes(left,L-.26);
  if(k===0){
   sign("BERKELEY VACUUM",L*.25,top-1.1,L*.44,colors[0],.31);
   sign("GLAMOUR",L*.75,top-1.1,L*.34,"#993f46",.37);
  }else if(k===1){
   bar(.65,L-.65,head+.64,.92,iron,.06,.14);
   sign("Airport Home Appliance",L*.5,head+1.1,L*.65,"#873828",.42);
   for(let i=0;i<32;i++){
    const a=L*(.29+i*.42/32),c=a+L*.42/32,h=.54+.53*(1-((i-15.5)/16)**2);
    bar(a,c+.003,top,h,colors[0]);bar(a,c+.003,top+h,.12,"#bd6649",.06,.32);
   }
   band(L*.5,top+.31,.19,.92,.92,.22,cream);
  }else{
   for(const f of [.16,.39,.58,.81]){
    const s=f*L;
    band(s,top-2.02,.04,1.14,2.51,.14,cream);
    band(s,top-2.02,.125,.91,2.28,.05,"#56564a");
    for(const y of [top-3.24,top-2.08,top-.81])band(s,y,.17,1.22,.1,.23,cream);
   }
   bar(-.2,L+.2,top-.48,.17,cream,.13,.54);
   sign("GOLDEN SMOKE",L*.31,base+3.78,L*.41,colors[0],.42);
   sign("TIME FOR NAILS",L*.76,base+2.76,L*.38,"#8e4541",.25);
   // The streamed street vegetation was absent in the hosted street view.
   // One young tree in a flush sidewalk cutout and two older corner crowns.
   for(const [s,d,H,R] of [[L*.24,4.45,4.2,1.21],[L+.85,4.25,8.4,3.15],[L+3.8,1.1,6.2,2.05]]){
    const [a,,c]=p(s,0,d),y=ground(a,c);
    band(s,y+.015,d,1.48,.035,1.44,"#69523d");
    band(s,y+H*.29,d,H*.039,H*.58,H*.04,"#594b39");
    const crown=(u,v,h,w,t,seed)=>{
     const at=(i,j)=>{
      const angle=i*Math.PI/4+j*.27+seed,lat=(j-2)*Math.PI/4;
      const radius=w*Math.cos(lat)*(1+.12*Math.sin(i*5+j+seed));
      return p(u+radius*Math.cos(angle),y+h+t*Math.sin(lat),v+radius*Math.sin(angle));
     };
     for(let j=0;j<4;j++)for(let i=0;i<8;i++){
      const col=["#43562b","#657332","#78833a","#889342"][j];
      quad(at(i,j),at(i+1,j),at(i+1,j+1),at(i,j+1),col);
     }
    };
    crown(s,d,H*.74,R*.82,H*.26,.4);
    for(let i=0;i<5;i++){
     const angle=i*1.257;
     crown(s+R*.55*Math.cos(angle),d+R*.55*Math.sin(angle),H*(.61+.085*Math.cos(2*angle)),R*.52,H*.17,angle);
    }
   }
  }
 }
 return {id:"shattuck-"+id,height,blockedAt,draw};
}
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([id,height,ring],k)=>{
  const hits=new Map();
  const points=ring.map(([a,c])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+c/4096)*frame.span]);
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=points.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.91));
   if(r.every(Boolean)&&new Set(r).size===4)hits.set(h,{cell,r});
  }
  if(hits.size!==1)return;
  const [[h,{cell,r}]]=hits;
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.mappedEntry||h.doors?.length||h.outlets?.length||h.anchor||h.reconstruction||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return;
  replaceDefault(cell,h,shell(id,height,r,k));
 });
}
