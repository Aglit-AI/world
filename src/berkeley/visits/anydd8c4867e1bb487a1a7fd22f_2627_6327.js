// Dwight Way. OSM corners and levels, aerial roof layout, RentCafe and Zillow views.
// Inferred rear openings, colors, entry depths, planting and panel spacing.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const sites=[
  [819915133,[[3224,2426],[3218,2386],[3265,2379],[3271,2419]]],
  [819915113,[[3280,2369],[3305,2365],[3308,2383],[3305,2384],[3312,2429],[3286,2433],[3280,2392],[3283,2392]]],
  [819914803,[[3317,2362],[3334,2359],[3342,2407],[3325,2409]]]
];
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  for(const [way,pins] of sites){
    const hits=[];
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
      const r=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
        Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.84));
      if(r.every(Boolean)&&new Set(r).size===pins.length)hits.push({cell,h,r});
    }
    if(hits.length!==1)continue;
    const {cell,h,r}=hits[0];
    if(installed(h)||h.doors?.length||h.outlets?.length||
       [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
       'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))continue;
    const white=way===819915113,height=white?10.1:9.8;
    const sides=r.map(([x,z],k)=>{
      const [a,c]=r[(k+1)%r.length],L=Math.hypot(a-x,c-z);
      return {x,z,L,dx:(a-x)/L,dz:(c-z)/L};
    });
    if(way===819915133){danaCourt(cell,h,sides);continue;}
    const entrySide=white?5:0,entry=sides[entrySide].L*(white?.81:.52),gap=white?1.08:.92;
    function blockedAt(x,z){
      return sides.some(({x:a,z:b,dx,dz,L},k)=>{
        const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
        if(u<-.1||u>L+.1)return false;
        if(k!==entrySide)return Math.abs(d)<.16;
        const q=Math.abs(u-entry);
        return Math.abs(d)<.16&&q>gap-.06||d<0&&d>-1.25&&Math.abs(q-gap)<.09;
      });
    }
    function draw(b,kit){
      const y=b.base,t=b.eave,wall=white?'#eeeae2':'#c5a783',trim=white?'#faf7ef':'#e8d4b6';
      const metal=white?'#413c3c':'#75645b';
      for(const [k,{x,z,L,dx,dz}] of sides.entries()){
        const {band:B,p}=surface(x,z,dx,dz,kit);
        const door=k===entrySide;
        function fill(a,c,lo,hi){
          if(c>a&&hi>lo)B((a+c)/2,(lo+hi)/2,-.1,c-a,hi-lo,.2,wall);
        }
        if(!door)fill(0,L,y-1,t);
        else{
          fill(0,entry-gap,y-1,t);fill(entry+gap,L,y-1,t);
          const spring=y+2.36;
          fill(entry-gap,entry+gap,spring+gap,t);
          for(const s of [-1,1]){
            B(entry+s*gap,y+.71,-.6,.13,3.3,1.2,trim);
            B(entry+s*(gap-.17),y+1.16,-1.21,.32,2.32,.08,'#543d32');
            B(entry+s*(gap-.08),y+.88,.5,.045,.055,1.15,metal);
            for(const d of [.12,.96])B(entry+s*(gap-.08),y+.44,d,.05,.88,.05,metal);
          }
          for(let n=0;n<24;n++){
            const a=(n+.5)*2/24-1,h=gap*Math.sqrt(1-a*a);
            fill(entry+a*gap-gap/24,entry+a*gap+gap/24,spring+h,spring+gap);
            B(entry+a*gap,spring+h,-.56,gap/12+.005,.09,1.25,trim);
          }
          const [gx,,gz]=p(entry,0,1.1),base=kit.ground(gx,gz);
          for(let n=0;n<4;n++){
            const level=base+(y-base)*(n+1)/4;
            B(entry,level-.09,.97-n*.28,gap*1.8,.18,.29,'#a49e95');
          }
          for(let n=0;n<2;n++){
            const u=entry-gap-.48-n*.62,[a,,c]=p(u,0,.45),g=kit.ground(a,c);
            B(u,g+.06,.45,.62,.14,.66,'#816043');
            for(let m=0;m<32;m++){
              const q=m*2.4,v=u+.29*Math.cos(q),d=.45+.26*Math.sin(q);
              kit.tri(p(u-.07,g+.09,.45),p(u+.08,g+.09,.47),p(v,g+.48+.25*Math.sin(m*1.7),d),['#547243','#87944e','#365638'][m%3]);
            }
          }
        }
        B(L/2,t+.17,-.08,L+.1,.36,.22,wall);
        B(L/2,t+.38,-.07,L+.16,.09,.31,metal);
        if(L<2.4)continue;
        const count=white&&k===0?4:Math.max(1,Math.round(L/3.25));
        for(let n=0;n<count;n++){
          const u=L*(n+.5)/count,w=Math.min(1.65,L/count*.57);
          for(let f=0;f<3;f++){
            if(!f&&door&&Math.abs(u-entry)<gap+w/2+.2)continue;
            const v=y+1.62+3.18*f;
            if(!f&&white&&!k){
              B(u,y+1.18,.02,L/count-.23,2.36,.06,'#55494a');
              for(let m=1;m<7;m++)B(u,y+m*.34,.06,L/count-.29,.025,.03,'#78676a');
              continue;
            }
            const bay=white&&!k&&f&&(n===0||n===3),d=bay?.46:.06;
            if(bay)B(u,v,.2,w+.53,3.18,.45,wall);
            B(u,v,d,w+.14,1.76,.1,metal);
            B(u,v,d+.06,w,1.61,.035,'#526372');
            for(const s of [-1,0,1])B(u+s*w/4,v,d+.09,.037,1.61,.04,metal);
            B(u,v+.39,d+.09,w,.045,.05,metal);
            B(u,v-.92,d,w+.28,.11,.33,trim);
          }
        }
      }
      const {band}=surface(sides[0].x,sides[0].z,sides[0].dx,sides[0].dz,kit);
      const roof=r.map(([x,z])=>[x,t,z]);
      const faces=white?[[0,1,7],[7,1,3],[1,2,3],[7,3,6],[6,3,5],[5,3,4]]:[[0,1,2],[0,2,3]];
      for(const [a,c,d] of faces)kit.tri(roof[d],roof[c],roof[a],'#d2cfc5');
      if(!white)for(let m=0;m<4;m++)for(let n=0;n<10;n++){
        const u=1.36+m*1.67,d=-1.6-n*2.05;
        band(u,t+.16,d,1.63,.13,2,'#8e989f');
        band(u,t+.24,d,1.54,.04,1.91,'#34445b');
      }
    }
    replaceDefault(cell,h,{id:'dwight-'+way,height,draw,blockedAt});
  }
}

// March 2025 Dana Street view. Two roof plates from aerial. Court, doors and rear bays inferred.
// Leave the south drive and central walk clear. Preserve existing street trees.
function danaCourt(cell,h,sides){
  const {x,z,L:W,dx,dz}=sides[0],D=sides[1].L,mid=W/2;
  const wings=[[0,D*.4],[D*.51,D]],height=9.65;
  function blockedAt(a,c){
    const u=(a-x)*dx+(c-z)*dz,v=(c-z)*dx-(a-x)*dz;
    if(u<-.12||u>W+.12)return false;
    if(Math.abs(v+2.05)<.1&&Math.abs(u-mid)>1.05)return true;
    return wings.some(([lo,hi],i)=>{
      if(v<lo-.12||v>hi+.12)return false;
      const inner=i?lo:hi,outer=i?hi:lo;
      return Math.abs(v-outer)<.15||Math.abs(v-inner)<.15&&Math.abs(u-mid)>.98||
        Math.min(u,W-u)<.14;
    });
  }
  function draw(b,kit){
    const {p,band:B}=surface(x,z,dx,dz,kit),y=b.base,t=b.eave;
    const cream='#e2d2bc',edge='#faf0dc',shade='#baaa96',glass='#526979';
    function grade(u,v){
      const [a,,c]=p(u,0,-v);
      return kit.ground(a,c);
    }
    for(const [i,[lo,hi]] of wings.entries()){
      const d=hi-lo,A=(lo+hi)/2,inner=i?lo:hi,outer=i?hi:lo,s=i?1:-1;
      B(mid,t-.09,-A,W,.18,d,'#d6d3cc');
      B(mid,t+.06,-A,W-.48,.12,d-.48,'#bdbbb5');
      B(mid,(y+t)/2-.24,-outer,W,t-y+1.1,.18,cream);
      for(const side of [-1,1]){
        const u=mid+side*(mid+1)/2;
        B(u,(y+t)/2-.24,-inner,mid-1,t-y+1.1,.18,cream);
        B(mid+side*.96,y+1.17,-inner-s*.56,.12,2.45,1.14,shade);
        B(mid+side*.79,y+1.17,-inner-s*1.1,.36,2.36,.09,'#775848');
        B(mid+side*mid,(y+t)/2-.24,-A,.17,t-y+1.1,d,cream);
        for(let n=0;n<3;n++)for(let f=0;f<3;f++){
          const v=lo+(n+.5)*d/3;
          B(mid+side*(mid+.1),y+1.6+f*3.1,-v,.08,1.64,1.56,edge);
          B(mid+side*(mid+.15),y+1.6+f*3.1,-v,.04,1.48,1.39,glass);
          B(mid+side*(mid+.18),y+1.6+f*3.1,-v,.04,1.48,.05,edge);
        }
      }
      B(mid,(y+t+2.75)/2,-inner,2,t-y-2.15,.19,cream);
      for(const v of [inner,outer])B(mid,t+.34,-v,W+.16,.09,.28,edge);
      for(let v=y;v<t+.3;v+=.16)B(mid,v,-outer-s*.1,W,.025,.032,shade);
      for(const u of [W*.24,W*.76]){
        B(u,(y+t)/2+.45,-outer-s*.23,.31,t-y+1.34,.34,cream);
        B(u,t+1.13,-outer-s*.23,.34,.11,.36,'#50473d');
      }
      for(const u of [W*.34,W*.66])for(let f=0;f<3;f++){
        const a=y+1.57+f*3.11;
        B(u,a,-outer-s*.14,1.82,1.63,.1,edge);
        B(u,a,-outer-s*.21,1.65,1.49,.05,glass);
        B(u,a,-outer-s*.25,.055,1.52,.04,edge);
      }
      for(const [u,w,f] of [[mid,W*.43,2],[1.25,2.5,1],[W-1.25,2.5,1]]){
        const a=y+f*3.11;
        B(u,a,-outer-s*.65,w,.18,1.35,shade);
        B(u,a+.52,-outer-s*1.29,w,1,.13,cream);
        for(let n=0;n<6;n++)B(u,a+.12+n*.16,-outer-s*1.37,w,.022,.03,shade);
        B(u,a+1.13,-outer-s*1.3,w,.07,.1,edge);
        for(const j of [-1,1])B(u+j*(w/2-.05),a+.52,-outer-s*.66,.1,1,1.33,cream);
      }
    }
    for(let n=0;n<10;n++){
      const w=(mid-1.05)/5,u=(n+.5)*w+(n>=5?2.1:0),g=grade(u,-2.05);
      B(u,g+.79,2.05,w,1.68,.12,cream);
      for(let j=0;j<9;j++)B(u,g+j*.18,2.125,w,.028,.03,shade);
      B(u,g+1.99,2.05,w,.075,.16,edge);
      B(u-w/2,g+.99,2.05,.1,2,.16,edge);
      for(let j=0;j<8;j++)B(u-w/2+w*(j+.5)/8,g+1.8,2.05,.04,.38,.045,edge);
      const base=grade(u,-2.72);
      B(u,base-.035,2.72,w,.1,1.18,'#8a7056');
      for(let j=0;j<42;j++){
        const a=j*2.4,r=.48*Math.sqrt(j/42),m=u+r*Math.cos(a),v=2.72+r*Math.sin(a);
        const top=base+.58-r*r*1.65+.08*Math.sin(j);
        kit.tri(p(m-.15,top-.22,v),p(m+.14,top-.17,v+.09),p(m,top,v-.12),['#526530','#76843e','#3c5329'][j%3]);
      }
    }
    for(let n=0;n<8;n++)B(mid,grade(mid,-n*.43)-.04,n*.43,1.96,.1,.41,'#b5aa99');
  }
  replaceDefault(cell,h,{id:'dana-819915133',height,draw,blockedAt});
}
