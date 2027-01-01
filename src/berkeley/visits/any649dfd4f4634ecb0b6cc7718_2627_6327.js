// Haste at Ellsworth, EFTO-4569. March 2025 panorama f38aBaejyJ6j02EVbcwBcg.
// Photo: west roll-up closed, east side drive, shingle and stucco facades.
// Private plans unavailable. Levels, rooms and stairs are schematic, not surveyed.
// No evidence of public parking, lifts, connected basements or public upper floors.
import {apply as shells} from './any7f588bd270aff434a71cb2a1_2627_6327.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
  [672832537,2779,2195,2758,2198,[0,2.38,4.96]],
  [672832538,2811,2184,2800,2186,[0,2.14,5.26]]
];

// The existing shell paints each window over a continuous wall. Collect its
// openings first, then split both wall and shingle courses at the same jambs.
function glaze(b,kit,draw){
  const parts=[], panes=[];
  draw(b,{...kit,box(...row){
    const [x,y,z,w,h,d,yaw,color]=row;
    if(color==='#53636a' && d===.045){
      const c=Math.cos(yaw),s=-Math.sin(yaw);
      const at=u=>[x+c*u-s*.15,y-h/2,z+s*u+c*.15];
      kit.glassSheet(at(-w/2),at(w/2),h);
      panes.push({x,y,z,w,h,yaw,c,s});
    }else parts.push(row);
  }});
  for(const row of parts){
    const [x,y,z,w,h,d,yaw,color]=row;
    if(!(d===.18 && (color==='#985c40'||color==='#e9e4d6') ||
         d===.042 && color==='#684331'||d===.1 && (color==='#dfbf99'||color==='#faf7ed'))){
      kit.box(...row);continue;
    }
    const c=Math.cos(yaw),s=-Math.sin(yaw);
    let spans=[[-w/2,w/2,y-h/2,y+h/2]];
    for(const p of panes){
      if(p.yaw!==yaw||Math.abs((p.x-x)*s-(p.z-z)*c)>.25)continue;
      const u=(p.x-x)*c+(p.z-z)*s;
      spans=spans.flatMap(([l,r,a,t])=>{
        const L=Math.max(l,u-p.w/2),R=Math.min(r,u+p.w/2);
        const A=Math.max(a,p.y-p.h/2),T=Math.min(t,p.y+p.h/2);
        if(R<=L||T<=A)return [[l,r,a,t]];
        return [[l,L,a,t],[R,r,a,t],[L,R,a,A],[L,R,T,t]].filter(([i,j,k,m])=>j-i>.001&&m-k>.001);
      });
    }
    for(const [l,r,a,t] of spans)kit.box(x+c*(l+r)/2,(a+t)/2,z+s*(l+r)/2,r-l,t-a,d,yaw,color);
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  // Registration order can vary. The parent only takes untouched defaults.
  shells(data,frame,key,i,j);
  for(const [id,u,v,U,V,levels] of sites){
    const hits=[];
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id==='haste-'+id)hits.push(h);
    if(hits.length!==1)continue;
    const h=hits[0],prior=h.reconstruction,art=h.campusArt;
    if(!prior||art.hastePlan)continue;
    const pin=(a,b)=>h.rim[0].find(([x,z])=>Math.hypot(x-(i-frame.ox+a/4096)*frame.span,z-(j-frame.oz+b/4096)*frame.span)<.86);
    // Match the parent's actual end of the front edge. The current
    // eight-point west ring omits the two short garage return segments.
    const A=pin(u,v),B=pin(U,V)??(id===672832537?pin(2751,2198):null);
    if(!A||!B)continue;
    const [x,z]=A,W=Math.hypot(B[0]-x,B[1]-z),dx=(B[0]-x)/W,dz=(B[1]-z)/W;
    const east=id===672832538,door=W-(east?1.08:1.34);
    const local=([a,b])=>[(a-x)*dx+(b-z)*dz,(b-z)*dx-(a-x)*dz];
    const ring=h.rim[0].map(local);
    const depth=Math.max(...ring.map(p=>p[1]));
    const hall=door-.86,stair=hall-1.19;
    const plans=levels.map((floor,n)=>({
      floor,ceiling:levels[n+1]??h.height,
      rooms:[
        [east?'Front room':n?'Living room':'Closed garage',.3,.35,hall-.1,5.5],
        ['Bath',hall-1.78,5.5,hall,7.55],
        ['Hall',hall,.35,door+.68,12.9],
        ['Stair',stair,8,hall,12.5],
        ['Rear room',east ? .5 : 1.5,13,hall,depth-2.7]
      ]
    }));
    // The vestibule stays walkable. Private doors and garage stay closed.
    h.campusArt={...art,hastePlan:{inferred:true,ring,plans},blockedAt(a,b){
      if(art.blockedAt(a,b))return true;
      const [s,t]=local([a,b]);
      return t>.16&&t<2.75&&Math.abs(s-door)<.97&&
        (Math.abs(s-door)>.76||t>2.43);
    }};
    h.reconstruction=(b,kit)=>{
      glaze(b,kit,prior);
      const {band,p}=surface(x,z,dx,dz,kit);
      const wall='#e4d9c5',oak='#91674b';
      for(const [n,{floor,ceiling}] of plans.entries()){
        const y=b.base+floor,high=ceiling-floor-.1;
        const slab=ring.map(([a,d])=>new kit.T.Vector2(a,d));
        const hole=n?[[stair,8],[hall,8],[hall,12.5],[stair,12.5]].map(([a,d])=>new kit.T.Vector2(a,d)):[];
        const points=slab.concat(hole);
        for(const face of kit.T.ShapeUtils.triangulateShape(slab,hole.length?[hole]:[])){
          const verts=face.map(k=>points[k]);
          const plane=d=>verts.map(q=>p(q.x,y+d,-q.y));
          kit.tri(...plane(.012).reverse(),n||east?'#b89976':'#a39e96');
          kit.tri(...plane(-.085),'#f2ece1');
        }
        function panel(a,d,w,l,color=wall){band(a,y+high/2,-d,w,high,l,color)}
        panel(hall,2.83,.1,5.36);
        panel(hall-.89,5.5,1.78,.1);
        panel(hall-.89,7.55,1.78,.1);
        panel(hall-1.78,6.525,.1,2.05);
        panel(hall,6.525,.1,2.05,oak);
        panel((hall+.52)/2,13,hall-.52,.1);
        if(!n){
          panel(door+.86,1.35,.1,2.4);
          panel(door,2.55,1.72,.12,oak);
          band(door+.45,y+1,-2.45,.09,.09,.12,'#b2975b');
          band(door,y+.035,-1.15,1.27,.03,.88,'#504b43');
        }
        if(n<levels.length-1){
          const count=Math.ceil((ceiling-floor)/.18);
          for(let k=0;k<count;k++){
            const d=8+(k+.5)*4.5/count,t=y+(k+1)*(ceiling-floor)/count;
            band(stair+.595,t-.055,-d,1.18,.11,4.5/count+.008,oak);
            band(stair+.05,t+.44,-d,.045,.9,.045,'#453c34');
            band(stair+.05,t+.9,-d,.075,.07,4.5/count+.01,oak);
          }
        }
      }
    };
  }
}
