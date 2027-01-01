// Carleton rear court. OSM contributors, OpenFreeMap, Esri World Imagery.
// The western street panorama shows the foreground house. Do not copy it here.
// Inferred single levels, siding, west entries, window rhythm and garden details.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915516,[[3667,2929],[3667,2910],[3695,2910],[3695,2929]],3.18,1.64,'#8b5947','#738279'],
 [819915758,[[3674,2958],[3673,2940],[3696,2938],[3698,2955]],2.94,1.22,'#c6bda6','#c7b79c']
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,pins,height,rise,roof,paint] of sites){
  const points=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const r=points.map(([a,b])=>h.rim[0].find(([x,z])=>Math.hypot(x-a,z-b)<.72));
   if(r.every(Boolean)&&new Set(r).size===4)hits.push({cell,h,r});
  }
  if(hits.length!==1)continue;
  const {cell,h,r}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const sides=r.map(([x,z],k)=>{
   const [a,b]=r[(k+1)%4],w=Math.hypot(a-x,b-z);
   return {x,z,w,dx:(a-x)/w,dz:(b-z)/w};
  });
  const entry=sides[0].w*.46,half=.79;
  const blockedAt=(x,z)=>sides.some(({x:a,z:b,w,dx,dz},k)=>{
   const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
   if(k===0&&Math.abs(u-entry)<half+.11){
    return Math.abs(u-entry)>half-.07&&d>-.92&&d<1.14;
   }
   return u>=-.1&&u<=w+.1&&Math.abs(d)<.13;
  });
  function draw(b,kit){
   const {tri,quad,ground,glassSheet}=kit,y=b.base,t=b.eave,trim='#ede3cf',dark='#443f38';
   const plane=v=>r.map(([x,z])=>[x,v,z]);
   quad(...plane(y+.035).reverse(),'#aa8b6a');
   quad(...plane(t-.035),'#e8dfcf');
   const faces=sides.map(({x,z,dx,dz})=>surface(x,z,dx,dz,kit));
   for(const [k,{w}] of sides.entries()){
    const {band,p}=faces[k];
    const bays=k%2?4:k===2?3:2;
    const sill=y+.99,head=y+2.31,span=.68;
    const windows=Array.from({length:bays},(_,n)=>w*(n+.5)/bays);
    const cuts=windows.map(u=>[u-span,u+span,sill,head]);
    if(!k)cuts.push([entry-half,entry+half,y-.64,y+2.32]);
    // Keep siding and interior faces out of the same clear opening.
    function panel(left,right,lo,hi){
     if(right<=left||hi<=lo)return;
     const a=(left+right)/2,l=right-left;
     band(a,(lo+hi)/2,0,l,hi-lo,.17,paint);
     if(lo<y)band(a,y-.19,.01,l,.48,.21,'#827d71');
     for(let v=y+.18;v<t-.04;v+=.19)
      if(v>lo+.01&&v<hi-.01)band(a,v,.09,l,.017,.025,'#625a4c');
    }
    let cursor=0;
    for(const [left,right,lo,hi] of cuts.sort((a,b)=>a[0]-b[0])){
     panel(cursor,left,y-.64,t);
     panel(left,right,y-.64,lo);
     panel(left,right,hi,t);
     cursor=right;
    }
    panel(cursor,w,y-.64,t);
    if(!k){
     band(entry,y+2.34,.04,1.84,.16,.28,trim);
     for(const s of [-1,1]){
      const a=entry+s*half;
      band(a,y+1.15,.1,.13,2.3,.14,trim);
      // Fixed open leaves lie along the reveals, clear of the passage.
      band(a,y+1.16,-.205,.11,2.32,.43,paint);
      const leaf=a-s*.06;
      band(leaf,y+.5775,-.79,.08,1.155,.74,'#684433');
      band(leaf,y+2.0825,-.79,.08,.155,.74,'#684433');
      for(const d of [-1.1025,-.4775])band(leaf,y+1.58,d,.08,.85,.115,'#684433');
      glassSheet(p(leaf,y+1.155,-1.045),p(leaf,y+1.155,-.535),.85);
      band(a,y+1.15,.96,.1,2.3,.1,trim);
      band(a,y+.82,.53,.08,.09,.96,trim);
      for(let m=1;m<6;m++)band(a,y+.42,m*.16,.042,.8,.042,trim);
     }
     band(entry,y+2.45,.57,2.05,.14,1.47,roof);
     const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
     for(let m=0;m<9;m++){
      const d=.15+.3*m,g=grade(entry,d),v=y+.04+(g-y)*Math.min(1,Math.max(0,m-2)/4);
      band(entry,v-.07,d,1.49,.14,.305,m<6?'#908779':'#b2a58e');
     }
     for(const s of [-1,1]){
      const u=entry+s*2.55,g=grade(u,.83);
      band(u,g+.035,.83,2.48,.11,1.24,'#594531');
      for(let n=0;n<7;n++){
       const a=u+(n-3)*.31,d=.84+.23*Math.sin(n*4),base=grade(a,d);
       for(let m=0;m<17;m++){
        const q=m*2.4+n,c=Math.cos(q),f=Math.sin(q),v=base+.46+.18*Math.sin(n)+.14*Math.cos(m);
        tri(p(a-.11*f,base,d+.11*c),p(a+.39*c,v,d+.39*f),p(a+.11*f,base,d-.11*c),['#385332','#587239','#78904a'][m%3]);
       }
      }
     }
    }
    for(const u of windows){
     const mid=(head+sill)/2;
     glassSheet(p(u-span,sill,-.018),p(u+span,sill,-.018),head-sill);
     for(const s of [-1,1])band(u+s*(span+.045),mid,.035,.09,head-sill,.22,trim);
     for(const v of [sill-.05,head+.05])band(u,v,.035,1.54,.1,.22,trim);
     band(u,mid,.012,.045,head-sill,.07,trim);
     band(u,mid-.06,.012,2*span,.045,.07,trim);
     band(u,sill-.13,.10,1.69,.07,.32,trim);
     band(u,head+.14,.10,1.65,.08,.23,trim);
    }
    band(w/2,t-.09,.08,w+.12,.18,.25,dark);
    if(k%2===0){
     tri(p(0,t,0),p(w/2,t+rise,0),p(w,t,0),paint);
     for(let m=0;m<4;m++)band(w/2,t+.34+m*.085,.055,.68-m*.06,.043,.08,dark);
    }
   }
   const end=(k,f)=>faces[k].p(sides[k].w*f,t+rise*(1-2*Math.abs(f-.5)),.29);
   for(const s of [-1,1]){
    const at=(k,f)=>end(k,.5+(k===0?s:-s)*f);
    const strip=(a,b,color)=>{
     const pts=[at(0,a),at(2,a),at(2,b),at(0,b)];
     quad(...(s>0?pts:pts.reverse()),color);
    };
    for(let m=0;m<24;m++)strip(m*.022,(m+1)*.022,m%4?roof:way===819915516?'#835240':'#b9af9a');
   }
  }
  replaceDefault(cell,h,{id:'carleton-court-'+way,height,draw,blockedAt});
 }
}
