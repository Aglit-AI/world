// Regent Street east frontage. OSM outlines, Google aerial and Street View.
// Heights, rear fenestration, side entries, planting and roof pitches inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819915637,4,'#ede6d7',[[3775,2477],[3773,2450],[3857,2443],[3859,2471]]],
 [819915011,4,'#dedfd3',[[3776,2512],[3774,2486],[3852,2480],[3854,2504],[3781,2509],[3781,2511]]],
 [819914748,3,'#ecd9a7',[[3768,2539],[3767,2517],[3866,2509],[3868,2539],[3845,2541],[3845,2533]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,floors,paint,pins],index)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=h.rim[0];
   const near=([x,z])=>ring.some(([a,b])=>Math.hypot(x-a,z-b)<1.65);
   if(!pts.slice(0,4).every(near)||!ring.every(([a,b])=>pts.some(([x,z])=>Math.hypot(x-a,z-b)<1.65)))continue;
   matches.push({cell,h});
  }
  if(matches.length!==1)return;
  const {cell,h}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const sides=pts.map(([x,z],n)=>{
   const [a,b]=pts[(n+1)%pts.length],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=sides[0].l,entry=W*[.69,.53,.23][index],gap=[1.68,1.85,.76][index];
  function blockedAt(x,z){
   return sides.some(({x:a,z:b,dx,dz,l},n)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>l+.1)return false;
    if(n)return Math.abs(d)<.14;
    const s=Math.abs(u-entry);
    return Math.abs(d)<.14&&s>gap||d<0&&d>-1.25&&Math.abs(s-gap)<.11;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,step=(t-y)/floors,trim='#f5f1e6',metal='#64695e';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band,p}=face(sides[0]);
   const roof=pts.map(([x,z])=>[x,t,z]);
   // Split the two re-entrant plans at the internal corner.
   const tris=[[[0,1,2],[0,2,3]],[[0,1,4],[1,2,4],[2,3,4],[0,4,5]],[[0,1,5],[1,2,5],[2,3,5],[3,4,5]]];
   for(const [a,c,d] of tris[index])kit.tri(roof[a],roof[d],roof[c],'#bdbbb2');
   sides.forEach((side,n)=>{
    const {band:B}=face(side),L=side.l;
    function wall(a,c,lo,hi){B((a+c)/2,(lo+hi)/2,-.08,c-a+.04,hi-lo,.16,paint)}
    if(n)wall(0,L,y-.65,t);
    else{
     wall(0,entry-gap,y-.65,t);wall(entry+gap,L,y-.65,t);
     wall(entry-gap,entry+gap,y+2.42,t);
     for(const s of [-1,1])B(entry+s*gap,y+1.16,-.64,.13,2.55,1.25,metal);
     B(entry,y+2.41,-.64,2*gap,.1,1.26,metal);
    }
    B(L/2,t+.13,0,L+.1,.3,.22,paint);
    B(L/2,t+.31,0,L+.19,.09,index===2?.68:.32,trim);
    if(L<3)return;
    for(let f=1;f<floors;f++){
     const mid=y+step*f+1.46;
     const count=Math.max(1,Math.floor(L/4));
     const bays=n?Array.from({length:count},(_,k)=>(k+.5)/count):[[.23,.57,.87],[.29,.84],[.19,.78]][index];
     for(const fraction of bays){
      const u=L*fraction,w=n?1.54:index===1?2.36:index===0&&fraction===.23?3:1.78;
      B(u,mid,.04,w+.18,1.52,.13,trim);
      B(u,mid,.12,w,1.34,.05,f%2?'#637577':'#829292');
      B(u,mid,.17,.055,1.36,.05,trim);
      B(u,mid-.73,.17,w+.22,.09,.24,trim);
      if(!n&&index===0&&fraction===.23)B(u,mid-.97,.32,w+.9,.16,.78,paint);
     }
     if(!n&&index===1){
      const level=y+step*f;
      B(entry,level+1.06,.045,1.1,2.12,.1,'#425657');
      B(entry,level, .82,3.28,.18,1.73,trim);
      B(entry,level+1.05,1.64,3.24,.07,.07,metal);
      for(let k=-10;k<=10;k++)B(entry+k*.16,level+.54,1.64,.04,1,.04,trim);
      for(const s of [-1,1]){
       B(entry+s*1.6,level+1.05,.82,.06,.07,1.64,metal);
       for(let k=1;k<10;k++)B(entry+s*1.6,level+.54,k*.16,.04,1,.04,trim);
      }
     }
    }
   });
   if(index===2){
    const D=sides[1].l;
    const ridge=[p(W/2,t+1.18,-4),null,p(W/2,t+1.18,4-D)];
    for(const [a,c,k,m] of [[0,1,0,0],[1,2,2,0],[2,3,2,2],[3,4,2,2],[4,5,2,2],[5,0,0,2]]){
     kit.tri(roof[a],ridge[k],roof[c],'#b2afa6');
     if(k!==m)kit.tri(roof[a],ridge[m],ridge[k],'#aaa69d');
    }
   }
   // Broad parking aprons on the north and center lots. Follow the cross slope.
   const apron=index===0?W:index===1?5.3:2.3;
   const center=index===0?W/2:entry;
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
   for(let k=0;k<(index===2?5:10);k++){
    for(let m=0;m<4;m++){
     const u=center+apron*((m+.5)/4-.5),d=.41+k*.82;
     band(u,grade(u,d)-.023,d,apron/4-.012,.13,.813,k%3?'#cec1aa':'#c6baa6');
    }
   }
   if(index===0){
    band(W/2,y+2.69,.13,W,.36,.36,trim);
    band(W*.235,y+2.22,.1,W*.45,.22,.28,'#8f897c');
    for(let k=0;k<17;k++)band(.27+k*.32,y+2.02,.11,.034,.32,.09,metal);
    for(const s of [-1,1])for(let k=0;k<7;k++)
     band(entry+s*(gap-.055),y+1.17,-.15-k*.15,.045,2.34,.06,'#373b39');
   }
   if(index===1){
    band(W*.09,y+7.35,.085,1.28,7.7,.16,trim);
    band(W*.09,y+3.48,.21,1.36,.1,.27,metal);
    band(entry,y+2.61,.9,4.38,.28,1.92,'#656554');
    for(const s of [-1,1]){
     band(entry+s*(gap+.14),y+1.28,.26,.31,2.56,.68,trim);
     band(entry+s*(gap+.14),y+2.06,.65,.15,.34,.13,'#d5ba80');
    }
    // Small pruned evergreen and lower shrub. Lobes overlap around a forked stem.
    function lobe(u,h,d,r,seed){
     const ring=(k,v)=>{const a=k*Math.PI/4+seed+v*.32;
      const radius=r*(.86+.12*Math.sin(k*4+seed+v));
      return p(u+radius*Math.cos(a),h+v*r*.41,d+radius*Math.sin(a))};
     for(let k=0;k<8;k++){
      const a=ring(k,-1),b=ring(k+1,-1),c=ring(k+1,1),e=ring(k,1);
      kit.tri(a,b,p(u,h-r,d),'#42542a');
      kit.tri(a,c,b,'#566e31');kit.tri(a,e,c,'#647e35');
      kit.tri(e,p(u,h+r,d),c,k%2?'#829542':'#758b39');
     }
    }
    for(const u of [1.21,W-1.29]){
     const d=1.72,g=grade(u,d),tall=u>W/2,H=tall?2.95:1.62;
     band(u,g+.09,d,2.35,.21,3.24,'#897354');
     for(let k=0;k<8;k++)band(u-1.05+.3*k,g+.15,3.36,.29,.31,.17,k%2?'#d6cba9':'#bdb390');
     band(u,g+.13+H*.36,d,.14,H*.72,.13,'#726044');
     for(const s of [-1,1]){
      band(u+s*.12,g+H*.64,d,.079,H*.34,.08,'#806747');
      band(u+s*.14,g+H*.54,d,.31,.074,.08,'#806747');
     }
     for(let k=0;k<11;k++){
      const a=k*2.4,r=k<7?.73:.42;
      lobe(u+r*Math.cos(a),g+H+(k<7?-.28:.39)+.17*Math.sin(k*4),d+r*Math.sin(a),tall?.71:.55,a);
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'regent-'+way,height:floors*3.02,draw,blockedAt});
 });
}
