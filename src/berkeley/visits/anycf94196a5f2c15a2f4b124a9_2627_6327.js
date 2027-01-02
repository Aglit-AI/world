// Dana at Derby. OSM ways projected to z14. Street View looking east:
// 37.86157,-122.26006 (March 2025), 37.86139,-122.26007 (Jan 2021).
// Esri World Imagery 19/202488/84089-90. Inferred heights, rear fenestration,
// side entry position at 2643, plant species and pitches. No tenant labels.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
 [819914863,[[3341,3152],[3340,3139],[3344,3139],[3343,3127],[3376,3123],[3379,3147]]],
 [819915630,[[3338,3162],[3359,3159],[3360,3161],[3376,3158],[3379,3175],[3347,3180],[3345,3169],[3339,3169]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,pins] of sites){
  const expected=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const r=h.rim[0],near=([x,z],[a,b])=>Math.hypot(x-a,z-b)<frame.span*.00039;
   if(!r.every(p=>expected.some(q=>near(p,q))))continue;
   const ring=expected.map(p=>r.find(q=>near(p,q)));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)continue;
  const [{cell,h,ring}]=hits;
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
  const south=id===819915630,garage=south?7:2,front=south?5:0,entry=5;
  const edges=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],L=Math.hypot(a-x,b-z);
   return {x,z,L,dx:(a-x)/L,dz:(b-z)/L};
  });
  const door=edges[entry].L-(south?1.06:4.5),height=south?4.65:7.05;
  const tree=[south?2.72:2.24,south?4.55:2.02];
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,L,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(k===front&&Math.hypot(u-tree[0],d-tree[1])<(south?.28:.16))return true;
    if(u<-.1||u>L+.1)return false;
    if(k!==entry)return Math.abs(d)<.2;
    const v=Math.abs(u-door);
    return v>.78&&Math.abs(d)<.2||Math.abs(v-.84)<.08&&d<0&&d>-.83;
   });
  }
  function draw(b,kit){
   const {ground,tri,quad,glassSheet}=kit,base=b.base,trim='#f2ead6';
   const paint=south?'#465466':'#d9ceb1',roof=south?'#474952':'#806956';
   const top=b.eave-(south?.98:1.15),low=base+(south?2.68:4.04);
   const at=(k,y)=>[ring[k][0],y,ring[k][1]];
   const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
   // Hip over a clockwise perimeter. Ridge runs west to east.
   function hip(a,c,d,e,y,tint){
    const w=mix(a,c,.5),east=mix(e,d,.5);
    const l=mix(w,east,.21),r=mix(w,east,.79);l[1]=r[1]=y;
    tri(a,l,c,tint);quad(c,l,r,d,tint);tri(d,r,e,tint);quad(e,r,l,a,tint);
   }
   if(south){
    const joint=mix(at(0,top),at(1,top),.28);
    hip(at(5,top),joint,at(3,top),at(4,top),b.eave,roof);
    const j=[joint[0],low,joint[2]];
    hip(at(7,low),at(0,low),j,at(6,low),low+.55,roof);
    quad(at(6,low),j,joint,at(6,top),paint);
    tri(joint,at(2,top),at(1,top),roof);
    tri(joint,at(3,top),at(2,top),roof);
   }else{
    const joint=mix(at(0,top),at(5,top),.35);
    const west=mix(at(3,top),at(4,top),.24);
    hip(joint,west,at(4,top),at(5,top),b.eave,roof);
    const a=at(0,low),c=at(1,low),e=mix(a,at(5,low),.36),d=mix(c,at(4,low),.39);
    const mid=mix(a,c,.5),peak=mix(e,d,.5);mid[1]=peak[1]=low+1.24;
    tri(a,mid,c,paint);quad(a,e,peak,mid,roof);quad(mid,peak,d,c,roof);
    const seam=mix(at(2,top),at(4,top),.28);
    tri(at(2,top),seam,at(3,top),roof);
    tri(seam,west,at(3,top),roof);
    tri(seam,joint,west,roof);
    quad(at(2,low),at(2,top),seam,d,paint);
    tri(c,d,at(2,low),roof);
    quad(e,d,seam,joint,paint);

   }
   // Fan from the reentrant corner to keep the slab inside the footprint.
   const pivot=south?6:2;
   for(let i=1;i<ring.length-1;i++){
    const a=(pivot+i)%ring.length,c=(pivot+i+1)%ring.length;
    const slab=(y,color)=>{
     tri(at(pivot,y),at(a,y),at(c,y),color);
     tri(at(c,y),at(a,y),at(pivot,y),color);
    };
    slab(base+.04,'#a18e78');
   }
   function ceiling(y,...points){
    for(let i=2;i<points.length;i++){
     const [a,b,c]=[points[0],points[i-1],points[i]].map(v=>typeof v==='number'?at(v,y):[v[0],y,v[2]]);
     tri(a,b,c,'#e4dccb');tri(c,b,a,'#e4dccb');
    }
   }
   if(south){
    const seam=mix(at(0,top),at(1,top),.28);
    ceiling(low-.08,6,7,0,seam);
    ceiling(top-.08,6,seam,1,2,3,4,5);
   }else{
    const seam=mix(at(0,top),at(5,top),.35);
    const end=mix(at(2,top),at(4,top),.28);
    ceiling(low-.08,1,0,seam,end,2);
    ceiling(top-.08,end,2,3,4,5,seam);
   }
   edges.forEach(({x,z,L,dx,dz},k)=>{
    const {p,band:B}=surface(x,z,dx,dz,kit);
    const G=(u,d=0)=>{const [a,,c]=p(u,0,d);return ground(a,c)};
    const foot=Math.min(base,G(0),G(L))-.48;
    const walls=[],cuts=[];
    function wall(a,c,y,t){walls.push([a,c,y,t])}
    function strip(a,c,y,t){
     if(c>a&&t>y)B((a+c)/2,(y+t)/2,-.12,c-a,t-y,.24,paint);
    }
    const short=south?k===6||k===7:k===0||k===1;
    const eave=short?low:top;
    if(k===entry){
     const y=G(door)+(south?.53:.16);
     const head=south?top:low;
     wall(0,door-.84,foot,head);wall(door+.84,L,foot,head);
     if(!south)wall(0,L*.65,low,top);
     wall(door-.84,door+.84,y+2.24,head);
     for(const s of [-1,1]){
      B(door+s*.835,y+1.1,-.42,.09,2.3,.9,trim);
      B(door+s*.76,y+1.06,-.84,.1,2.12,.09,'#74382c');
     }
     B(door,y+2.22,-.24,1.85,.15,1.36,trim);
     B(door,y-.06,-.42,1.62,.12,.9,'#a49885');
     for(let n=0;n<(south?4:1);n++)B(door,y-.15*n-.095,.18+n*.36,1.56,.19,.38,'#beb5a3');
    }else if(south&&k===0){
     const split=L*.28;
     wall(0,split,foot,low);wall(split,L,foot,top);
    }else wall(0,L,foot,eave);
    B(L/2,eave-.055,.085,L+.15,.16,.32,trim);
    function panes(u,y,w,h,d=-.095){
     const a=u-w/2,c=u+w/2,sill=y-h/2,head=y+h/2;
     cuts.push([a,c,sill,head]);
     glassSheet(p(a,sill,d),p(c,sill,d),h);
     for(const sign of [-1,1]){
      B(u+sign*w/2,y,d+.025,.085,h,.15,trim);
      B(u,y+sign*h/2,d+.025,w+.09,.085,.15,trim);
      B(u+sign*w*.25,y,d+.03,.035,h,.045,trim);
     }
     B(u,y,d+.03,.05,h,.05,trim);
     for(const t of [-.23,.12])B(u,y+h*t,d+.03,w,.044,.05,trim);
     B(u,sill,d+.09,w+.16,.09,.25,trim);
    }
    if(k===garage){
     const w=L-.52,y=G(L/2),t=south?'#393b43':'#bfae8a';
     B(L/2,y+1.14,.045,w+.26,2.4,.13,trim);
     B(L/2,y+1.08,.13,w,2.16,.08,t);
     for(let n=1;n<(south?16:5);n++)B(L/2,y+n*(south?.135:.432),.18,w,.022,.026,south?'#262931':'#968568');
     if(!south){
      panes(L*.72,base+4.52,2,1.38);
      for(let n=0;n<6;n++)B(.36+n*(L-.72)/5,y+2.55,.22,.13,.2,.5,trim);
     }
     const reach=south?2.55:5.6;
     for(let n=0;n<10;n++){
      const d=reach*(n+.5)/10;
      B(L/2,G(L/2,d)-.04,d,w+.24,.11,reach/10,'#c6bdab');
     }
    }else if(k===front){
     if(south)panes(1.52,base+2.07,1.86,1.45);
     else{
      B(L/2,base+.73,.025,L,1.57,.1,'#a75b42');
      for(let n=1;n<15;n++)B(L/2,base+n*.104,.084,L,.012,.012,'#d49c7f');
      for(const sign of [-1,1]){
       B(L/2+sign*1.285,base+2.52,.245,.13,2.02,.53,paint);
       B(L/2,base+2.52+sign*.945,.245,2.44,.12,.53,paint);
      }
      panes(L/2,base+2.52,2.44,1.77,.39);
      B(L/2,base+3.52,.3,2.96,.14,.87,'#514a43');
      B(.86,base+3.23,-3.41,.82,6.46,.76,'#97523f');
      B(.86,base+6.42,-3.41,.94,.16,.89,'#b46b52');
     }
    }else if(L>4){
     for(let u=1.9;u<L-1.1;u+=3.4){
      if(k===entry&&Math.abs(u-door)<1.8||south&&k===0&&u<L*.32)continue;
      panes(u,base+(south?2:2.24),1.46,1.28);
      if(!south&&(k!==5||u<L*.59))panes(u,base+4.57,1.35,1.15);
     }
    }

    for(const [left,right,bottom,upper] of walls){
     const xs=[left,right,...cuts.flatMap(r=>r.slice(0,2)).filter(x=>x>left&&x<right)].sort((a,b)=>a-b);
     for(let i=1;i<xs.length;i++){
      const a=xs[i-1],c=xs[i];
      let y=bottom;
      for(const [l,r,sill,head] of cuts.filter(([l,r])=>l<c&&r>a).sort((a,b)=>a[2]-b[2])){
       strip(a,c,y,Math.min(sill,upper));
       y=Math.max(y,head);
      }
      strip(a,c,y,upper);
     }
    }
    if(k===front){
     // Yard planting and a low stone curb. Keep the side walk and drive open.
     const end=south?5.35:3.4,span=south?3.04:L;
     for(let m=0;m<8;m++){
      const u=span*(m+.5)/8;
      for(let n=0;n<6;n++){
       const d=end*(n+.5)/6;
       B(u,G(u,d)-.047,d,span/8,.12,end/6,south?'#876d52':'#7e873e');
      }
      if(south)B(u,G(u,end)+.1,end,span/8-.012,.23,.24,m%2?'#938371':'#766956');
     }
     function tuft(u,d,y,r,color){
      const point=a=>p(u+r*Math.cos(a),y+.09*r*Math.sin(3*a),d+r*.88*Math.sin(a));
      for(let m=0;m<7;m++){
       const a=point(m*.897598),c=point((m+1)*.897598);
       tri(a,c,p(u,y+r*.78,d),color);tri(c,a,p(u,y-r*.68,d),'#495534');
      }
     }
     for(let n=0;n<15;n++){
      const u=.42+(span-.84)*((n*7)%15)/15,d=.48+(n%4)*.6;
      const r=n%4===0?.67:.32;
      tuft(u,d,G(u,d)+r*.56,r,n%2?'#6e803d':'#86975b');
     }
     const [u,d]=tree,y=G(u,d),H=south?6.55:2.65;
     function limb(a,c,r,t){
      const edge=([x,y,z],q,w)=>[x+w*Math.cos(q),y,z+w*Math.sin(q)];
      for(let m=0;m<6;m++){
       const q=m*Math.PI/3,f=q+Math.PI/3;
       quad(edge(a,q,r),edge(c,q,t),edge(c,f,t),edge(a,f,r),'#705743');
      }
     }
     const fork=p(u,y+H*.47,d);
     limb(p(u,y-.14,d),p(u,y+.23,d),H*.063,H*.037);
     limb(p(u,y+.23,d),fork,H*.037,H*.029);
     for(let n=0;n<9;n++){
      const a=n*2.4,w=H*(.19+.07*(n%3)),v=u+w*Math.cos(a),f=d+w*Math.sin(a),h=y+H*(.75+n*.035);
      const joint=p((v+u)/2,h-H*.16,(f+d)/2);
      limb(fork,joint,H*.019,H*.012);
      for(const s of [-1,1]){
       const m=v+s*.093*H,g=f+s*.048*H;
       limb(joint,p(m,h,g),H*.012,.018);
       tuft(m,g,h,H*.159,south?(n%2?'#849648':'#95a65b'):(n%2?'#ad5743':'#8e4337'));
      }
     }
     if(!south){
      for(const s of [-1,1]){
       const v=-.98+s*.79;
       for(const f of [1.86,2.46])B(v,G(v,f)+1.12,f,.09,2.28,.09,trim);
       for(let n=0;n<5;n++)B(v,G(v,2.16)+.37+n*.44,2.16,.06,.06,.73,trim);
      }
      B(-.98,G(-.98,2.16)+2.28,2.16,1.92,.12,.86,trim);
      for(let n=0;n<8;n++)B(-.98,G(-.98,3-n*.8)-.04,3-n*.8,1.38,.12,.8,'#b4a998');
     }else{
      for(let n=0;n<10;n++)B(door,G(door,1.55+n*.41)-.04,1.55+n*.41,1.15,.12,.41,'#b7b2a5');
     }
    }
   });
  }
  replaceDefault(cell,h,{id:'dana-'+id,height,draw,blockedAt});
 }
}
