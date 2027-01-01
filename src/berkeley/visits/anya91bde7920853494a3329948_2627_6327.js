// Haste Street. OSM contributors, July 2025 street imagery and aerial.
// Heights, rear openings, planting depths and roof equipment inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [669459339,[[2901,2219],[2926,2215],[2936,2282],[2911,2285]]],
 [669459340,[[2939,2213],[2964,2209],[2975,2278],[2950,2282]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,pins],east)=>{
  const targets=pins.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,(j-frame.oz+b/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=targets.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(a-x,b-z)<.85));
   if(ring.every(Boolean)&&new Set(ring).size===4)matches.push({cell,h,ring});
  }
  if(matches.length!==1)return;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%4],w=Math.hypot(a-x,b-z);
   return {x,z,w,u:(a-x)/w,v:(b-z)/w};
  });
  const height=10.6,mid=edges[0].w/2;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,w,u,v},n)=>{
    const s=(x-a)*u+(z-b)*v,d=(x-a)*v-(z-b)*u;
    if(s<-.12||s>w+.12)return false;
    if(n)return Math.abs(d)<.15;
    return Math.abs(d)<.15&&Math.abs(s-mid)>1||
     d<.12&&d>-1.3&&Math.abs(Math.abs(s-mid)-1.08)<.1;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit,top=b.eave,y=b.base;
   const plaster=east?'#ccc9bf':'#ead9b6',trim=east?'#f6f1dc':'#653739';
   const metal='#32373a',stone=east?'#52645c':'#77473e';
   const roof=ring.map(([x,z])=>[x,top,z]);
   quad(...roof.reverse(),east?'#d9d8cf':'#898680');
   edges.forEach(({x,z,w,u,v},n)=>{
    const {p,band}=surface(x,z,u,v,kit),c=w/2;
    const wall=(a,l,r,t,col)=>band((a+r)/2,(l+t)/2,0,r-a,t-l,.2,col);
    const low=east||n?plaster:stone;
    wall(0,y-1,n?w:c-1,y+3.7,low);
    wall(0,y+3.7,w,top,plaster);
    band(c,top+.14,0,w+.18,.3,.32,trim);
    const count=n%2?10:3;
    for(let k=0;k<count;k++)for(let f=0;f<3;f++){
     if(!n&&k===1&&!f)continue;
     const a=w*(k+.5)/count,l=y+1.12+3.15*f,W=n?1.34:2.1;
     band(a,l+.8,.115,W,1.6,.07,trim);
     for(let m=-1;m<=1;m++)band(a+m*W/3,l+.8,.16,W/3-.075,1.45,.035,(k+f)%3?'#435162':'#34404b');
     band(a,l+1.25,.19,W,.05,.06,trim);
     band(a,l,.17,W+.18,.1,.25,trim);
    }
    if(n)return;
    wall(c+1,y-1,w,y+3.7,low);
    for(const s of [-1,1]){
     band(c+s*1.09,y+1.25,-.55,.18,3.2,1.4,trim);
     band(c+s*1.09,y+1.24,.17,.2,2.48,.26,trim);
    }
    wall(c-1,y+3.48,c+1,y+3.7,low);
    const arc=(i,r,d)=>p(c+r*Math.cos(i*Math.PI/16),y+2.48+r*Math.sin(i*Math.PI/16),d);
    for(let k=0;k<16;k++){
     const a=arc(k,1,.11),b=arc(k+1,1,.11);
     quad(a,b,[b[0],y+3.5,b[2]],[a[0],y+3.5,a[2]],low);
     quad(arc(k,1,.22),arc(k+1,1,.22),arc(k+1,1.16,.22),arc(k,1.16,.22),trim);
     quad(arc(k,1,.22),arc(k,1,-1.2),arc(k+1,1,-1.2),arc(k+1,1,.22),trim);
    }
    for(let f=0;f<2;f++){
     const l=y+3.83+3.15*f;
     band(c,l,.5,2.9,.16,1.04,stone);
     band(c,l+.94,1,2.85,.055,.06,metal);
     for(let k=-8;k<=8;k++)band(c+k*.17,l+.47,1,.035,.94,.035,metal);
    }
    if(!east){
     for(let row=0;row<21;row++){
      const l=y+.17*row;
      const span=c-1.17;
      for(const s of [-1,1])band(c+s*(1.17+span/2),l,.104,span,.012,.01,'#986b58');
     }
     for(const a of [w/6,c,5*w/6]){
      const r=w/6;
      tri(p(a+r,top,.2),p(a-r,top,.2),p(a,top+2.1,.2),plaster);
      tri(p(a-r,top,-3),p(a+r,top,-3),p(a,top+2.1,-3),plaster);
      for(const s of [-1,1]){
       const pitch=[p(a,top+2.1,.3),p(a+s*r,top,.3),p(a+s*r,top,-3),p(a,top+2.1,-3)];
       if(s>0)pitch.reverse();
       quad(...pitch,'#874b3b');
       band(a+s*r*.82,top-3.4,.14,.12,6.8,.12,trim);
      }
      band(a,top+.7,.24,.55,.68,.1,metal);
     }
     for(const l of [3.7,6.85,9.94])band(c,y+l,.14,w,.14,.16,trim);
    }else{
     for(const a of [w/6,5*w/6]){
      band(a,y+1.87,.42,2.38,.05,.05,metal);
      for(let m=-7;m<=7;m++)band(a+.16*m,y+1.45,.42,.032,.84,.032,metal);
     }
     band(c,top+.4,0,5,.7,.3,plaster);
     band(c,top+.82,0,3,.3,.34,plaster);
    }
    for(const d of [7,18,24])band(c,top+.24,-d,2,.5,1.4,'#adaea9');
    const grade=(a,d)=>{const [X,,Z]=p(a,0,d);return ground(X,Z)};
    for(let k=0;k<6;k++){
     const d=.35+k*.58;
     band(c,grade(c,d)+.025,d,2.14,.07,.6,'#b4a999');
    }
    for(let k=0;k<3;k++)band(c,grade(c,.2)+.06*(3-k),.21+k*.28,2,.12*(3-k),.28,'#a49c8f');
    for(const s of [-1,1])for(let k=0;k<11;k++){
     const a=c+s*(1.6+k*.36),d=2.2+.18*Math.sin(k),g=grade(a,d);
     const H=(east?.76:.38)+.09*Math.sin(k);
     band(a,g+H/2,d,.44,H,1.05,k%2?'#56682e':'#607436');
     for(let m=0;m<6;m++)tri(p(a-.2,g+H*.8,d+.48),p(a+.2,g+H*.8,d+.48),p(a+.2*Math.sin(m),g+H+.16,d+.46*Math.cos(m)),'#798442');
    }
   });
  }
  replaceDefault(cell,h,{id:'haste-'+way,height,draw,blockedAt});
 });
}
