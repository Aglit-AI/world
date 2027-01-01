// Parker at Regent. OSM outlines, Google aerial and March 2025 Street View.
// Inferred heights, garden depth, back walls and unseen roof pitches.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';
const row=[
 [819915298,[[3688,2737],[3717,2735],[3719,2760],[3690,2762]]],
 [819915507,[[3721,2734],[3747,2732],[3749,2759],[3723,2761]]],
 [819915615,[[3648,2744],[3683,2742],[3684,2764],[3659,2766],[3659,2769],[3649,2770]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 for(const [id,pins] of row){
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.82));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({h,cell,ring});
  }
  if(hits.length!==1)continue;
  const [{h,cell,ring}]=hits;
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor protected authored'.split(' ').some(k=>h[k]))continue;
  const low=id===819915615,height=low?4.25:6.95;
  const walls=ring.map(([x,z],k)=>{
   const [a,b]=ring[(k+1)%ring.length],w=Math.hypot(a-x,b-z);
   return {x,z,w,dx:(a-x)/w,dz:(b-z)/w};
  });
  const W=walls[0].w,D=walls[1].w,r=low?.68:1.2;
  const entries=low?[1.05,W-1.05]:[W/2];
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,w,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>w+.1)return false;
    if(k)return Math.abs(d+.1)<.17;
    const gap=Math.min(...entries.map(e=>Math.abs(e-u)));
    return gap>r&&Math.abs(d+.1)<.17||Math.abs(gap-r)<.09&&d<0&&d>-1;
   });
  }
  function draw(b,kit){
   const {tri,quad}=kit,top=b.eave,y=top-height,paint=low?'#aa9c89':'#b5aa98',
    ivory='#efe7d4',roof=low?'#535666':'#754e4b',iron='#302e33';
   walls.forEach(({x,z,w,dx,dz},k)=>{
    const {p,band}=surface(x,z,dx,dz,kit);
    const bar=(u,v,a,c,t,d=0,f=.1)=>band(u,y+v,d,a,c,f,t);
    const point=(u,v,d=0)=>p(u,y+v,d);
    const wall=(a,c)=>{
     if(c<=a)return;
     bar((a+c)/2,(height-1.8)/2,c-a,height+1.8,paint,-.12,.24);
     if(!low)bar((a+c)/2,-.12,c-a,1.68,'#a64c40',.014,.05);
    };
    const pane=(u,v,a,n)=>{
     bar(u,v,a,1.39,ivory,.035);
     bar(u,v,a-.12,1.24,'#47555a',.095,.035);
     for(let m=1;m<n;m++)bar(u-a/2+m*a/n,v,.055,1.3,ivory,.13,.05);
     bar(u,v+.13,a,.044,ivory,.13,.04);
     bar(u,v-.7,a+.14,.075,ivory,.1,.23);
     if(low&&!k)for(let m=1;m<9;m++)bar(u-a/2+m*a/9,v,.021,1.36,iron,.18,.025);
    };
    if(k){
     wall(0,w);
     if(w>4)for(let m=1;m<=3;m++){
      pane(w*m/4,low?2.48:2.13,1.65,3);
      if(!low)pane(w*m/4,5.5,1.65,3);
     }
    }else{
     let start=0;
     for(const e of entries){
      wall(start,e-r);start=e+r;
      const spring=low?3:2.52,rise=low?.26:r;
      bar(e,(height+spring+rise)/2,2*r,height-spring-rise,paint,-.12,.24);
      const arc=(m,d)=>point(e-r*Math.cos(m*Math.PI/16),spring+rise*Math.sin(m*Math.PI/16),d);
      for(let m=0;m<16;m++){
       const a=arc(m,0),c=arc(m+1,0),cap=q=>[q[0],y+spring+rise,q[2]];
       quad(a,c,cap(c),cap(a),paint);
       quad(a,arc(m,-1),arc(m+1,-1),c,'#63574e');
       quad(arc(m,.04),arc(m+1,.04),[c[0]+dz*.04,c[1]+.095,c[2]-dx*.04],[a[0]+dz*.04,a[1]+.095,a[2]-dx*.04],low?ivory:'#bfb19c');
      }
      for(const s of [-1,1]){
       bar(e+s*r,spring/2,.09,spring,'#827463',-.51,1);
       bar(e+s*r,spring,.22,.14,ivory);
       bar(e+s*(r-.13),1.29,.085,2.58,iron,-.93,.09);
       for(let n=1;n<4;n++)bar(e+s*(r-.12*n),1.17,.025,2.34,iron,-.85,.04);
      }
      // Recessed open gate leaves flank a walkable passage.
      for(const s of [-1,1]){
       const width=low?.18:.63,center=e+s*(r-width/2);
       bar(center,1.39,width,2.39,'#382f2d',-1.03,.09);
       bar(center,1.65,width*.82,1.38,'#24313a',-.96,.05);
       for(const v of [.35,.91,2.37])bar(center,v,width,.065,iron,-.81,.08);
      }
      bar(e,2.52,2*r,.18,iron,-.86,.24);
      bar(e,2.82,2*r,.52,'#403a37',-1.07,.15);
      const count=low?5:2;
      for(let n=0;n<count;n++)bar(e,.16*(count-n)-.09,2*r,.18,'#958f87',.15+n*.3,.31);
      bar(e,.08*count,2*r,.16*count,'#938d87',-.5,1);
      if(low)for(const s of [-1,1]){
       bar(e+s*r,1.06,.07,.95,iron,.77,.07);
       bar(e+s*r,1.52,.065,.07,ivory,.72,1.48);
      }
     }
     wall(start,W);
     for(const s of [-1,1]){
      if(low){
       pane(W*(.5+s*.285),2.64,1.88,3);
       pane(W*(.5+s*.094),2.64,1.07,2);
      }else{
       for(const v of [2.1,5.57])pane(W*(.5+s*.294),v,W*.216,4);
       pane(W/2+s*.59,5.67,.72,1);
      }
     }
     if(low)bar(W/2,-.04,W-4.1,.16,'#61783e',1.48,2.9);
     for(const s of [-1,1])for(let m=0;m<(low?2:7);m++){
      const u=W/2+s*(low?1.93+m*3.15:1.65+m*(W/2-2.1)/6);
      const [X,,Z]=point(u,0,.57),g=kit.ground?.(X,Z)??y;
      const size=low?1.85:.53+.08*Math.cos(m);
      const radius=low?.99:.38;
      const leaf=(j,t)=>{
       const angle=j*Math.PI/5,spread=Math.sin(t*Math.PI/4)*radius*(1+.1*Math.cos(j*3+m));
       return p(u+spread*Math.cos(angle),g+size*(.56-.47*Math.cos(t*Math.PI/4)),
        (low?.94:.51)+spread*.78*Math.sin(angle));
      };
      band(u,g+.18,.7,.09,.39,.09,'#604635');
      for(let j=0;j<10;j++)for(let t=0;t<4;t++){
       const shade=['#334327','#435832','#526a36','#617a42'][t];
       quad(leaf(j,t),leaf(j+1,t),leaf(j+1,t+1),leaf(j,t+1),shade);
      }
     }
    }
    bar(w/2,height,w+.16,.13,low?ivory:'#594c48',0,.33);
    if(!low)bar(w/2,3.86,w,.06,'#a49986',.02,.09);
   });
   const {p}=surface(walls[0].x,walls[0].z,walls[0].dx,walls[0].dz,kit);
   if(low){
    for(const m of [W/4,3*W/4]){
     const peak=p(m,top+1.07,0);
     tri(p(m-W/4,top,0),peak,p(m+W/4,top,0),paint);
     for(const s of [-1,1]){
      const a=p(m+s*W/4,top,0),c=p(m+s*W/4,top,-D-1.7);
      quad(a,peak,p(m,top+1.07,-D-1.7),c,roof);
      quad(a,peak,[peak[0],peak[1]+.12,peak[2]],[a[0],top+.12,a[2]],ivory);
     }
     for(let n=0;n<4;n++)kit.box(...p(m,top+.23+n*.07,.045),.65,.045,.07,-Math.atan2(walls[0].dz,walls[0].dx),iron);
     tri(p(m-W/4,top,-D-1.7),p(m,top+1.07,-D-1.7),p(m+W/4,top,-D-1.7),paint);
    }
   }else{
    const peak=p(W/2,top+1.13,-D/2);
    ring.forEach(([x,z],m)=>{
     const [a,c]=ring[(m+1)%4];
     tri([x,top,z],peak,[a,top,c],roof);
    });
   }
  }
  replaceDefault(cell,h,{id:'parker-'+id,height,draw,blockedAt});
 }
}
