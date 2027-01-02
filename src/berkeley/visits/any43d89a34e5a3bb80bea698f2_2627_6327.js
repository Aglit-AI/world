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
   const {glassSheet}=kit;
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
    const face=[indices[(at+n-1)%n],indices[(at+1)%n],indices[at]];
    const slab=(level,paint,underside=false)=>{
     const [a,c,d]=face.map(n=>[roof[n][0],level,roof[n][2]]);
     kit.tri(a,underside?d:c,underside?c:d,paint);
    };
    slab(t,corner?'#67686b':'#bbbcb8');
    slab(t-.12,'#e7e3da',true);
    slab(y,'#afa295');
    for(let floor=0;floor<(corner?2:5);floor++){
     const level=y+(corner?3.65:4.03)+floor*(corner?3.25:3.16);
     slab(level,'#b9aa97');
     slab(level-.14,'#e7e3da',true);
    }
    indices.splice(at,1);
   }
   edges.forEach(({x,z,dx,dz,L,front,bay,count,pitch,entry,door},k)=>{
    const {band:B,p}=surface(x,z,dx,dz,kit);
    const wall=corner?'#52627a':'#cec8bc',dark='#343338';
    const [gx,,gz]=p(door,0,0),grade=entry?kit.ground(gx,gz):y;
    const lintel=grade+2.82,out=bay?.52:0;
    // Shared reveal bounds for wall cuts and recessed glass. No opaque infill.
    function strip(a,c,lo,hi,d,paint){
     if(c<=a||hi<=lo)return;
     B((a+c)/2,(lo+hi)/2,(d-.2)/2,c-a,hi-lo,d+.2,paint);
     if(corner)for(let v=y+3.65;v<t;v+=.19)
      if(v>lo+.007&&v<hi-.007)B((a+c)/2,v,d+.006,c-a,.014,.02,'#434f64');
    }
    function pane(a,c,lo,hi,d,paint){
     const u=(a+c)/2,v=(lo+hi)/2;
     glassSheet(p(a,lo,d-.105),p(c,lo,d-.105),hi-lo);
     for(const edge of [a,c])B(edge,v,d-.05,.078,hi-lo,.19,paint);
     for(const h of [lo,hi])B(u,h,d-.05,c-a+.08,.08,.19,paint);
    }
    if(entry){
     for(const s of [-1,1]){
      B(door+s*.97,grade+1.41,-.4,.07,2.82,.8,trim);
      B(door+s*.88,grade+1.32,-.78,.13,2.64,.09,dark);
     }
     B(door,lintel,-.4,2,.1,.8,trim);
     pane(door-.86,door+.86,grade+2.29,lintel-.05,-.67,dark);
    }
    if(bay){
     const apex=p(L/2,t+1.6,-1.1);
     const base=Array.from({length:8},(_,m)=>p(L/2+1.8*Math.cos(m*Math.PI/4),t+.32,-1.1+1.8*Math.sin(m*Math.PI/4)));
     base.forEach((q,m)=>kit.tri(q,base[(m+1)%8],apex,'#56565b'));
    }
    B(L/2,t+.09,out,L+.1,.24,.36,trim);
    B(L/2,t+.26,out,L+.22,.1,.52,corner?trim:'#767676');
    B(L/2,y+3.54,out,L,.18,.35,dark);
    if(corner&&front){
     // March 2025: the five north bays step above the two by the turret.
     // Bracket spacing and parapet depth estimated from the Parker view.
     const length=5*pitch,center=L-length/2;
     B(center,t+.47,-.04,length,.79,.29,'#e2dece');
     B(center,t+.34,.17,length,.095,.19,'#c9c3ae');
     B(center,t+.81,.11,length+.12,.15,.58,trim);
     B(center,t+.94,.08,length+.2,.1,.74,'#f6f2e6');
     for(let n=0;n<=5;n++){
      const u=L-length+.15+n*(length-.3)/5;
      B(u,t+.53,.2,.14,.39,.18,trim);
      B(u,t+.67,.29,.19,.13,.2,trim);
     }
    }
    const split=y+3.54;
    for(let m=0;m<count;m++){
     const left=m*pitch,right=left+pitch,u=(left+right)/2;
     if(bay&&m!==1){ /* Adjacent bay jambs are built with the center door. */ }
     else
     if(entry&&Math.abs(u-door)<.01){
      strip(bay?0:left,door-1,y-1,split,0,dark);
      strip(door+1,bay?L:right,y-1,split,0,dark);
      strip(door-1,door+1,lintel,split,0,wall);
     }else if(front||k===0&&corner){
      const [a,,c]=p(u,0,0),g=kit.ground(a,c);
      const lo=g+.61,hi=Math.min(g+3.06,split-.13),l=left+.18,r=right-.18;
      strip(left,l,y-1,split,0,dark);
      strip(r,right,y-1,split,0,dark);
      strip(l,r,y-1,lo,0,dark);
      strip(l,r,hi,split,0,dark);
      pane(l,r,lo,hi,0,dark);
      B(u,(lo+hi)/2,-.05,.055,hi-lo,.14,trim);
      B(u,hi-.36,-.05,r-l,.065,.14,trim);
     }else strip(left,right,y-1,split,0,wall);
     if(L<2.3){strip(left,right,split,t,0,wall);continue}
     const rows=corner?2:5,step=corner?3.25:3.16;
     for(let row=0;row<rows;row++){
      const v=y+(corner?5.36:5.75)+row*step;
      const w=Math.min(pitch*.72,corner?1.24:1.83)-.12;
      const d=out+(!corner&&front&&m%5<3?.23:0);
      const l=u-w/2,r=u+w/2,lo=v-.9,hi=v+.9;
      const bottom=row?v-step/2:split,top=row===rows-1?t:v+step/2;
      const paint=d>out?'#797673':wall;
      strip(left,l,bottom,top,d,paint);
      strip(r,right,bottom,top,d,paint);
      strip(l,r,bottom,lo,d,paint);
      strip(l,r,hi,top,d,paint);
      pane(l,r,lo,hi,d,trim);
      B(u,v+.07,d-.05,w,.055,.14,trim);
      if(!corner)B(u-.22,v,d-.05,.055,1.8,.14,trim);
      B(u,lo-.055,d+.04,w+.16,.075,.27,trim);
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
