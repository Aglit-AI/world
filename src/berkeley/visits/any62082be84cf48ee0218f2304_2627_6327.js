// Telegraph at Carleton. OSM contributors, z14. Gordon Commercial, Bay Architects,
// LoopNet photo previews. Heights, grade transitions, planting and rear openings inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const sites=[[418003484,7.5,[[3501,2857],[3504,2874],[3473,2878],[3470,2861]]],[418003487,13.9,[[3514,2888],[3509,2944],[3489,2942],[3489,2941],[3480,2943],[3481,2945],[3462,2948],[3459,2929],[3453,2895],[3495,2888],[3496,2886]]],[418003490,4.5,[[3524,2805],[3523,2817],[3486,2813],[3484,2834],[3468,2832],[3472,2799]]]];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([id,height,pins],kind)=>{
  const pts=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||installed(h))continue;
   const ring=h.rim[0];
   // Allow simplified collinear points, never a different outline.
   function fits(a,b){return a.every(([x,z])=>b.some(([u,v],k)=>{
    const [s,t]=b[(k+1)%b.length],dx=s-u,dz=t-v;
    const f=Math.max(0,Math.min(1,((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1)));
    return Math.hypot(x-u-dx*f,z-v-dz*f)<1.15;
   }));}
   if(fits(pts,ring)&&fits(ring,pts))hits.push({cell,h});
  }
  if(hits.length!==1)return;
  const {cell,h}=hits[0];
  if(h.doors?.length||h.outlets?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const house=kind===0,bays=kind===1,shop=kind===2;
  const ring=h.rim[0].slice();
  if(ring.reduce((s,[x,z],n)=>s+x*ring[(n+1)%ring.length][1]-z*ring[(n+1)%ring.length][0],0)<0)ring.reverse();
  const walls=ring.map(([x,z],n)=>{
   const [a,c]=ring[(n+1)%ring.length],L=Math.hypot(a-x,c-z),dx=(a-x)/L,dz=(c-z)/L;
   const front=dz>.94&&L>(bays?20:5)&&(!shop||L<13),court=shop&&dx<-.9&&L>12;
   const gaps=court||shop&&front?[[L/2,L*.76]]:!front?[]:bays?[[L/3,1.9],[2*L/3,1.9]]:[[L*.54,1.65]];
   return {x,z,L,dx,dz,front,court,gaps};
  });
  if(!walls.some(w=>w.front))return;
  function blockedAt(x,z){
   return walls.some(w=>{
    const a=(x-w.x)*w.dx+(z-w.z)*w.dz,d=(x-w.x)*w.dz-(z-w.z)*w.dx;
    if(house&&w.front&&a>=0&&a<=w.L&&Math.abs(d-3.75)<.1&&Math.abs(a-w.L*.54)>1.12)return true;
    return a>=-.1&&a<=w.L+.1&&Math.abs(d)<.17&&!w.gaps.some(([u,l])=>Math.abs(a-u)<l/2);
   });
  }
  function draw(b,kit){
   const {ground,tri,T,glassSheet}=kit,e=b.eave,y=b.base,cream='#f1e4c7',iron='#393638',wine='#843f36';
   const paint=house?'#858892':bays?'#cd8056':'#d7b799';
   const roof=ring.map(([x,z])=>[x,e,z]);
   // Empty floor plates. The upper faces and soffits share the surveyed rim.
   const faces=T.ShapeUtils.triangulateShape(ring.map(v=>new T.Vector2(...v)),[]);
   const levels=house?[0,3.65]:bays?[0,3.88,6.95,10.02]:[0];
   for(const [a,c,d] of faces){
    const at=(n,h)=>[ring[n][0],h,ring[n][1]];
    for(const level of levels){
     const top=y+level+.01;
     tri(at(a,top),at(d,top),at(c,top),'#aa9985');
     if(level)tri(at(a,top-.1),at(c,top-.1),at(d,top-.1),'#e5ded1');
    }
    tri(at(a,e-.06),at(c,e-.06),at(d,e-.06),'#e5ded1');
   }
   if(house){
    const center=roof.reduce((s,p)=>s.map((v,k)=>v+p[k]/roof.length),[0,1.68,0]);
    roof.forEach((v,n)=>tri(v,center,roof[(n+1)%roof.length],'#535157'));
   }else for(const [a,c,d] of faces)
    tri(roof[a],roof[d],roof[c],'#676568');
   for(const {x,z,dx,dz,L,front,court,gaps} of walls){
    const {band,p}=surface(x,z,dx,dz,kit);
    const grade=(a,d=0)=>ground(x+dx*a+dz*d,z+dz*a-dx*d),lo=Math.min(y,grade(0),grade(L))-.22;
    // Each plane has its own cut list. A projecting bay opens all the way
    // through the main wall, with thin side returns and a separate front.
    const cuts=[];
    function panel(left,right,bottom,top,out,color,holes){
     const ys=[...new Set([bottom,top,...holes.flatMap(h=>[h.sill,h.head])])].sort((a,b)=>a-b);
     holes.sort((a,b)=>a.l-b.l);
     for(let k=1;k<ys.length;k++){
      const f=ys[k-1],t=ys[k];
      let start=left;
      const fill=end=>{
       if(end-start>.001)band((start+end)/2,(f+t)/2,out-.1,end-start,t-f,.2,color);
      };
      for(const h of holes)if(h.sill<t&&h.head>f){fill(h.l);start=Math.max(start,h.r)}
      fill(right);
     }
    }
    for(const [u,l] of gaps){
     const lintel=y+(shop?3.4:bays?3:2.65);
     cuts.push({l:u-l/2,r:u+l/2,sill:lo,head:lintel});
     for(const s of [-1,1])band(u+s*(l/2+.07),(lo+lintel)/2,.03,.14,lintel-lo,.23,shop?wine:cream);
     band(u,lintel+.1,.1,l+.4,.2,.4,iron);
    }
    band(L/2,e-.21,.05,L,.32,.27,house||shop?wine:cream);
    band(L/2,e,.02,L+.14,.13,house?.85:.47,house?cream:iron);
    if(shop&&(court||front)){
     panel(0,L,lo,e,0,paint,cuts);
     band(L/2,e-.56,.1,L,.13,.25,'#d69b43');
     continue;
    }
    const windowAt=(a,f,w,h,out=0,list=cuts)=>{
     const l=a-w/2,r=a+w/2,sill=f-h/2,head=f+h/2;
     list.push({l,r,sill,head});
     glassSheet(p(l,sill,out-.095),p(r,sill,out-.095),h);
     for(const edge of [l-.04,r+.04])band(edge,f,out+.025,.08,h+.16,.11,cream);
     band(a,head+.04,out+.025,w,.08,.11,cream);
     band(a,sill-.055,out+.045,w+.21,.11,.21,house?wine:cream);
     const divisions=w>3?4:2;
     for(let i=1;i<divisions;i++)band(l+i*w/divisions,f,out-.05,.05,h,.09,iron);
     band(a,head-h*.26,out-.05,w,.045,.09,iron);
    };
    if(bays&&front){
     for(let k=0;k<3;k++){
      const a=L*(k+.5)/3,w=L*.215;
      const lft=a-w/2,rgt=a+w/2,sill=y+3.875,head=e-.73,panes=[];
      cuts.push({l:lft,r:rgt,sill,head});
      for(const side of [lft,rgt])band(side,(sill+head)/2,.285,.14,head-sill,.97,'#bdba95');
      for(const level of [sill,y+6.95,y+10.02,head])
       band(a,level-.05,.37,w,.1,.76,'#aa9985');
      for(const s of [-1,0,1])for(let r=0;r<2;r++)windowAt(a+s*w*.29,y+5.35+3.07*r,w*.22,2,.76,panes);
      windowAt(a,y+11.39,1.7,1.52,.76,panes);
      panel(lft,rgt,sill,head,.76,'#bdba95',panes);
      for(let row=0;row<32;row++){
       const line=y+4+row*.27;
       if(!panes.some(h=>line>h.sill-.12&&line<h.head+.1))
        band(a,line,.77,w,.025,.035,'#989779');
      }
      windowAt(a,y+1.82,w*.85,2.43);
      band(a,y+3.25,.32,w+.35,.22,.96,wine);
      const l=p(a-w*.59,e-.73,.84),r=p(a+w*.59,e-.73,.84),peak=p(a,e+1.28,.84),back=p(a,e+1.28,-4);
      const bl=p(a-w*.59,e-.73,-4),br=p(a+w*.59,e-.73,-4);
      band(a,e-.37,.32,w,.74,.88,'#bdba95');
      tri(l,peak,r,'#c9c3a5');
      tri(bl,br,back,'#c9c3a5');
      for(const [v,bv,t,bt] of [[l,bl,peak,back],[peak,back,r,br]]){
       tri(v,bv,t,'#604b44');
       tri(t,bv,bt,'#604b44');
      }
     }
    }else if(L>2.6){
     const count=Math.max(1,Math.floor(L/3.25));
     for(let n=0;n<count;n++)for(let f=0;f<(house?2:bays?4:1);f++){
      const a=L*(n+.5)/count;
      if(front&&!f&&Math.abs(a-L*.54)<1.7)continue;
      windowAt(a,y+2.06+f*3.18,Math.min(1.64,L/count*.54),1.55);
     }
    }
    panel(0,L,lo,e,0,paint,cuts);
    if(house&&front){
     const u=L*.54;
     band(u,y+2.97,.91,3,.25,2.15,wine);
     band(u,y+3.15,.91,3.22,.12,2.35,cream);
     for(const s of [-1,1]){
      band(u+s*1.17,y+1.4,1.73,.24,2.9,.24,cream);
      for(let k=0;k<4;k++)band(u+s*1.06,grade(u,1.9+k*.38)+.49,1.9+k*.38,.06,1,.06,iron);
      band(u+s*1.06,grade(u,2.46)+1,2.46,.08,.07,1.32,iron);
     }
     for(let k=0;k<5;k++)band(u,grade(u,1.42+k*.34)+.045*(5-k),1.42+k*.34,1.98,.09*(5-k),.35,'#a7a297');
     for(let a=.1;a<L;a+=.16)if(Math.abs(a-u)>1.12){
      const g=grade(a,3.75);
      band(a,g+.79,3.75,.035,1.6,.04,iron);
      band(a,g+1.33,3.75,.17,.06,.07,iron);
      for(let k=0;k<6;k++){
       const t=k*1.047;
       tri(p(a-.2,g,3),p(a+.35*Math.cos(t),g+.77+.24*Math.sin(a*7+k),3+.42*Math.sin(t)),p(a+.21,g,3.19),['#586939','#718343','#435935'][k%3]);
      }
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'telegraph-carleton-'+id,height,draw,blockedAt});
 });
}
