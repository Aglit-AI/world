// Channing Way. OSM contributors, street view March 2025 and overhead imagery.
// Heights, side/rear fenestration, stair depth and planting species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [121009545,9.1,[[2525,2010],[2489,2016],[2478,1952],[2514,1946]]],
 [121009543,9.6,[[2557,2007],[2533,2011],[2522,1944],[2546,1940]]],
 [121009538,4.4,[[2587,2002],[2568,2005],[2562,1969],[2588,1965],[2592,1993],[2586,1994]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],type)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pts.length)continue;
   const ring=pts.map(([x,z])=>h.rim[0].find(([a,c])=>Math.hypot(a-x,c-z)<.85));
   if(ring.every(Boolean)&&new Set(ring).size===pts.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const walls=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],l=Math.hypot(a-x,c-z);
   return {x,z,l,dx:(a-x)/l,dz:(c-z)/l};
  });
  const L=walls[0].l,door=type===1?1.2:1.12;
  function blockedAt(x,z){
   return walls.some(({x:a,z:c,dx,dz,l},k)=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.15;
    if(!type)return Math.abs(d)<.19&&Math.abs(u-L/6*Math.round(u*6/L))<.16;
    return Math.abs(d)<.15&&Math.abs(u-door)>.94||
      d<0&&d>-1.35&&Math.abs(Math.abs(u-door)-1.02)<.09;
   });
  }
  function draw(b,kit){
   const {tri,ground}=kit,top=b.eave,base=b.base;
   const cream='#e7dfcb',iron='#343941',brick=type===2?'#a06450':'#974f40',glass='#496372';
   const roof=ring.map(([x,z])=>[x,top,z]);
   const {x,z,dx,dz}=walls[0],{p,band}=surface(x,z,dx,dz,kit);
   if(type===2){
    // Keep both ridge ends inside the narrow section at the entry return.
    const south=p(L*.5,top+2.55,-5.4),north=p(L*.5,top+2.55,-12);
    const hip=(a,b,c)=>tri(a,b,c,'#545552');
    hip(roof[0],south,roof[1]);
    hip(roof[1],south,north);
    hip(roof[1],north,roof[2]);
    hip(roof[2],north,roof[3]);
    hip(roof[3],north,roof[4]);
    hip(roof[4],north,south);
    hip(roof[4],south,roof[5]);
    hip(roof[5],south,roof[0]);
    for(const v of [4,9,14]){
     band(L*.85,top+.96,-v,1.42,1.1,1.23,cream);
     band(L*.93,top+1.15,-v,.06,.57,.85,glass);
     band(L*.94,top+1.15,-v,.06,.57,.06,cream);
     band(L*.85,top+1.55,-v,1.61,.14,1.43,iron);
    }
    band(L*.51,top+.94,-2.35,1.28,1.22,1.72,cream);
    band(L*.51,top+1.15,-1.46,.92,.61,.08,glass);
    band(L*.51,top+1.15,-1.4,.06,.65,.07,cream);
    band(L*.51,top+1.62,-2.35,1.46,.15,1.94,iron);
   }else{
    for(const n of [1,2])tri(roof[0],roof[n+1],roof[n],'#dddcd3');
    band(L*.6,top+.42,-21,3.4,.85,4.6,'#c4c3b9');
   }
   walls.forEach(({x,z,dx,dz,l},k)=>{
    const {band:B}=surface(x,z,dx,dz,kit);
    const wall=type===2?brick:cream;
    B(l/2,top,.02,l+.24,.21,type===2?.44:.52,cream);
    if(k){
     B(l/2,(base-1+top)/2,-.12,l,top-base+1,.24,wall);
     const count=Math.floor(l/3.4);
     for(let m=0;m<count;m++)for(let f=type===2?0:1;f<(type===2?1:3);f++){
      const u=l*(m+.5)/count,y=base+f*height/3+1.68;
      B(u,y,.03,1.32,1.52,.08,cream);
      B(u,y,.08,1.15,1.36,.035,glass);
      B(u,y,.11,.055,1.36,.045,cream);
     }
    }
   });
   const grade=(u,d)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
   const floor=grade(door,0),head=base+height/3;
   if(!type){
    for(let m=0;m<=6;m++)band(L*m/6,(base+head-1)/2,-.11,.25,head-base+1,.33,iron);
    band(L/2,head,-2,L,.2,4,iron);
   }else{
    const lint=type===2?floor+2.6:head;
    for(const [a,c] of [[0,door-.94],[door+.94,L]]){
     band((a+c)/2,(base-1+lint)/2,-.11,c-a,lint-base+1,.22,type===2?brick:cream);
    }
    for(const s of [-1,1]){
     band(door+s*1.02,(floor+lint)/2,-.66,.16,lint-floor,1.32,brick);
     band(door+s*.89,floor+1.16,-1.26,.09,2.32,.12,iron);
    }
    band(door,lint,-.6,2.2,.15,1.55,cream);
    if(type===1)for(let n=0;n<5;n++){
     band(door,floor+.065+n*.13,-.13-n*.27,1.72,.13,.27,'#827b74');
     for(const s of [-1,1])band(door+s*.8,floor+.57+n*.13,-.13-n*.27,.05,1.04,.05,iron);
    }
   }
   if(type===2){
    band(L/2,(top+floor+2.6)/2,-.1,L,top-floor-2.6,.2,brick);
    for(let n=0;n<17;n++)band(L/2,floor+2.66+n*.095,.006,L,.009,.012,'#c79178');
    band(L*.61,floor+1.85,.04,3.8,1.79,.1,cream);
    for(let n=-2;n<=2;n++)band(L*.61+n*.73,floor+1.85,.11,.68,1.64,.06,glass);
    band(L*.61,floor+2.85,.52,4,.16,1.15,cream);
    band(L*.61,floor+2.67,1.06,4,.35,.09,cream);
   }else{
    const n=type?7:6,w=(type?L*.8:L)/n;
    band(L/2,(top+head)/2,-.14,L,top-head,.28,cream);
    if(type)band(L*.9,(top+base)/2,.05,L*.19,height,.15,brick);
    for(let m=0;m<n;m++){
     const u=(m+.5)*w;
     band(m*w,base+height*.66,.13,type?.08:.22,height*.68,.29,type?cream:iron);
     for(let f=type&&m>=2?0:1;f<3;f++){
      const y=base+height*(f+.67)/3;
      band(u,y,.045,w*(type?.91:.7),1.34,.12,f?glass:'#a9baba');
      band(u,y,.13,w*.94,.055,.05,cream);
      band(u,y,.14,.044,1.34,.05,cream);
      if(f){
       band(u,y-1.37,.07,w*.94,1.29,.16,type?'#815f45':'#d5a44d');
       if(type)for(let r=-4;r<=4;r++)band(u+r*w/10,y-1.37,.16,.025,1.27,.04,'#ac8962');
      }
     }
    }
   }
   if(!type)return;
   for(let n=0;n<12;n++){
    const u=2.3+(L-2.5)*(n+.5)/12,d=type===2?2.45:1.65,g=grade(u,d);
    band(u,g-.05,d,(L-2.5)/12+.02,.14,2.7,'#798344');
    const h=type===2?.53:.26+.14*Math.sin(n);
    band(u,g+h/2,d+.77,(L-2.5)/12+.03,h,.6,'#697038');
    for(let r=0;r<17;r++){
     const t=r*2.4,v=.18+.36*Math.sin(r+n),a=u+.36*Math.cos(t);
     const y=grade(a,d),tip=p(a+v*.52,y+.62+.37*Math.cos(t+n),d+.38*Math.sin(t));
     tri(p(a-.12,y,d),tip,p(a+.12,y,d+.12),['#68743a','#887041','#909c47'][r%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'channing-'+way,height,draw,blockedAt});
 });
}
