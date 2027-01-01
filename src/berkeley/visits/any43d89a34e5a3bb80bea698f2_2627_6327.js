// OSM ways in metres east/south of 37.864,-122.2585. Google Street View
// Mar/Oct 2025. Pique finishes behind scaffold, back elevations, grade
// transitions and roof details inferred. No tenant inferred from map pins.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [1595163661,20.2,[[27.1,-11.4],[30.1,26.3],[25.5,25.7],[25.1,29.6],[30.4,30.2],[31.6,45.9],[18.2,47],[17.7,45],[3,46.5],[3,44.8],[1.4,44.8],[6,-10]]],
 [819915169,10.7,[[19.4,66.4],[.4,69.9],[-2.7,68.7],[-.1,51.2],[16,48.6]]]
];

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [way,height,pins] of lots){
  const corner=way===819915169;
  const X=(i-frame.ox+3603.752/4096)*frame.span;
  const Z=(j-frame.oz+2562.945/4096)*frame.span;
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   // Dev pack d6d2ef53 still maps the pre-2026 west bays at 2587.
   // Accept only that full outline or the current survey, never a nearby centroid.
   const legacy=!corner&&h.rim[0].length===10;
   const survey=pins.map(([u,v])=>[X+u,Z+v]);
   const target=legacy?[[3671,2661],[3618,2665],[3618,2652],[3612,2653],
    [3610,2613],[3615,2612],[3613,2587],[3619,2586],[3616,2542],[3661,2537]]
    .map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]):survey;
   if(h.rim[0].length!==target.length)continue;
   const found=target.map(([u,v])=>h.rim[0].find(([x,z])=>Math.hypot(x-u,z-v)<(legacy?.12:.92)));
   if(found.every(Boolean)&&new Set(found).size===target.length)
    matches.push({cell,h,ring:legacy?survey:found,legacy});
  }
  if(matches.length!==1)continue;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const edges=ring.map(([x,z],k)=>{
   const [a,c]=ring[(k+1)%ring.length],L=Math.hypot(a-x,c-z);
   const front=k===(corner?2:10),bay=corner&&k===1;
   const count=bay?3:front?(corner?7:16):Math.max(1,Math.round(L/3.15));
   const pitch=L/count;
   const entry=bay||front;
   const door=bay?L/2:front?pitch*(corner?3.5:2.5):-5;
   return {x,z,L,dx:(a-x)/L,dz:(c-z)/L,front,bay,count,pitch,entry,door};
  });
  function blockedAt(x,z){
   return edges.some(({x:a,z:c,dx,dz,L,door,entry})=>{
    const u=(x-a)*dx+(z-c)*dz,d=(x-a)*dz-(z-c)*dx;
    if(u<-.08||u>L+.08)return false;
    // Match the projecting lip of the Telegraph sidewalk planter.
    if(corner&&entry&&L>4&&Math.abs(u-L*.76)<=.36&&Math.abs(d-.7)<=.33)return true;
    const off=Math.abs(u-door);
    return Math.abs(d)<.15&&(!entry||off>.93)||
     entry&&d<0&&d>-.84&&Math.abs(off-.96)<.09;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,trim=corner?'#eee9db':'#383f42';
   const roof=ring.map(([x,z])=>[x,t,z]);
   // Clockwise perimeter in map coordinates. Ear clipping preserves the east notch.
   const indices=ring.map((_,k)=>k);
   const cross=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
   while(indices.length>2){
    const n=indices.length;
    const at=indices.findIndex((v,k)=>{
     const a=ring[indices[(k+n-1)%n]],m=ring[v],c=ring[indices[(k+1)%n]];
     return cross(a,m,c)>0&&!indices.some(q=>{
      const p=ring[q];
      return p!==a&&p!==m&&p!==c&&cross(a,m,p)>=0&&cross(m,c,p)>=0&&cross(c,a,p)>=0;
     });
    });
    if(at<0)break;
    kit.tri(roof[indices[(at+n-1)%n]],roof[indices[(at+1)%n]],roof[indices[at]],corner?'#67686b':'#bbbcb8');
    indices.splice(at,1);
   }
   edges.forEach(({x,z,dx,dz,L,front,bay,count,pitch,entry,door},k)=>{
    const {band:B,p}=surface(x,z,dx,dz,kit);
    const wall=corner?'#52627a':'#cec8bc',dark='#343338';
    const panel=(a,c,lo,hi,color)=>{if(c>a&&hi>lo)B((a+c)/2,(lo+hi)/2,-.1,c-a,hi-lo,.2,color)};
    const [gx,,gz]=p(door,0,0),grade=entry?kit.ground(gx,gz):y;
    const lintel=grade+2.82;
    if(entry){
     panel(0,door-1,y-1,lintel,dark);
     panel(door+1,L,y-1,lintel,dark);
     panel(0,L,lintel,t,wall);
     for(const s of [-1,1]){
      B(door+s*.97,grade+1.41,-.4,.07,2.82,.8,trim);
      B(door+s*.88,grade+1.32,-.78,.13,2.64,.09,dark);
     }
     B(door,lintel,-.4,2,.1,.8,trim);
     B(door,grade+2.5,-.78,1.75,.42,.08,'#486068');
    }else panel(0,L,y-1,t,wall);
    const out=bay?.52:0;
    if(bay){
     B(L/2,(y+t+3.5)/2,out/2,L,t-y-3.5,out,wall);
     const apex=p(L/2,t+1.6,-1.1);
     const base=Array.from({length:8},(_,m)=>p(L/2+1.8*Math.cos(m*Math.PI/4),t+.32,-1.1+1.8*Math.sin(m*Math.PI/4)));
     base.forEach((q,m)=>kit.tri(q,base[(m+1)%8],apex,'#56565b'));
    }
    if(corner)for(let v=y+3.65;v<t;v+=.19)B(L/2,v,out+.006,L,.014,.02,'#434f64');
    B(L/2,t+.09,out,L+.1,.24,.36,trim);
    B(L/2,t+.26,out,L+.22,.1,.52,corner?trim:'#767676');
    B(L/2,y+3.54,out,L,.18,.35,dark);
    if(L<2.3)return;
    for(let m=0;m<count;m++){
     const u=(m+.5)*pitch;
     if((front||k===0&&corner)&&Math.abs(u-door)>1.1){
      const [a,,c]=p(u,0,0),g=kit.ground(a,c);
      B(u,g+1.65,.025,pitch-.2,2.92,.08,dark);
      B(u,g+1.65,.08,pitch-.36,2.08,.055,'#354950');
      B(u,g+2.9,.08,pitch-.38,.32,.05,'#65777b');
      B(u,g+1.66,.13,.065,2.14,.07,trim);
     }
     for(let row=0;row<(corner?2:5);row++){
      const v=y+(corner?5.36:5.75)+row*(corner?3.25:3.16);
      const w=Math.min(pitch*.72,corner?1.24:1.83);
      const d=out+(!corner&&front&&m%5<3?.23:0);
      if(d>out)B(u,v,d/2,pitch,3.17,d,'#797673');
      B(u,v,d+.05,w,1.98,.11,trim);
      B(u,v,d+.12,w-.16,1.79,.05,(row+m)%3?'#405463':'#657787');
      B(u,v+.07,d+.16,w-.1,.055,.05,trim);
      if(!corner)B(u-.22,v,d+.16,.055,1.8,.05,trim);
      B(u,v-1,d+.1,w+.1,.075,.27,trim);
     }
    }
    if(front&&!corner)B(door,lintel+.48,.65,9,.18,1.7,dark);
    if(front&&corner){
     // Sidewalk pot visible north of corner shop. Dimensions and species inferred.
     const u=L*.76,[a,,c]=p(u,0,.7),g=kit.ground(a,c);
     B(u,g+.28,.7,.65,.56,.59,'#484448');
     B(u,g+.58,.7,.72,.09,.66,'#595254');
     for(let n=0;n<24;n++){
      const angle=n*2.4,r=.24+.15*Math.sin(n*7);
      const tip=p(u+r*Math.cos(angle),g+.93+.22*Math.cos(n*4),.7+r*Math.sin(angle));
      const root=p(u,g+.59,.7);
      const mid=p(u+r*Math.cos(angle)-.12*Math.sin(angle),g+.83,.7+r*Math.sin(angle)+.12*Math.cos(angle));
      kit.tri(root,mid,tip,['#68733a','#914b37','#48512c'][n%3]);
     }
    }
   });
  }
  const shell=replaceDefault(cell,h,{id:'telegraph-parker-'+way,height,draw,blockedAt});
  if(matches[0].legacy)shell.rim=[ring];
 }
}
