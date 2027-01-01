// Carleton St. OSM contributors, Maps aerial and Jan 2018 Street View facing south.
// Heights, rear openings, porch depth, grade transitions and planting inferred.
// 2320: Street View @37.86202,-122.26153 heading 164. Preserve district street trees.
import {installed,replaceDefault} from '../outline.js';
const row=[
 [819914773,7.5,[[3072,3063],[3096,3060],[3101,3091],[3084,3093],[3083,3086],[3076,3087]],'#653f37',.8],
 [819915709,7.1,[[3101,3058],[3119,3056],[3124,3090],[3106,3093]],'#baceda',.34],
 [819915241,6.9,[[3137,3054],[3160,3050],[3166,3085],[3143,3089]],'#634437',.32],
 [819915739,3.28,[[3042,3069],[3062,3066],[3066,3097],[3046,3100]],'#e4cbb6',.49]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 row.forEach(([way,height,pins,wall,f],kind)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.86));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(n=>n!=null&&n!==4)||
   'edited reviewedShell surveyHeight part planOnly model profile draw colonnade mappedCanopy mappedPost entryId hidden lift tiered booked residence reconstruction anchor mappedEntry'.split(' ').some(k=>h[k]))return;
  const [[X,Z],[a,b]]=ring,W=Math.hypot(a-X,b-Z),c=(a-X)/W,s=(b-Z)/W;
  const local=([x,z])=>[(x-X)*c+(z-Z)*s,(z-Z)*c-(x-X)*s];
  const D=local(ring[2])[1],cut=kind?0:local(ring[4])[0],short=kind?D:local(ring[5])[1];
  const tudor=kind===3,door=W*f,blue=kind===1,porch=blue?1.58:1.22;
  function blockedAt(x,z){
   const [u,d]=local([x,z]),r=u-door;
   if(tudor&&d<-.12)return d>-.86&&u>W*.55&&u<W;
   if(d<-.12)return Math.abs(Math.abs(r)-porch)<.13&&Math.abs(d+1.45)<.14;
   if(d<1.25&&Math.abs(r)<.5)return false;
   if(Math.abs(r+.57)<.07&&d<1.05)return true;
   return u>=-.1&&u<=W+.1&&d<=(u<cut?short:D)+.1;
  }
  function draw(build,{box,quad,tri,ground}){
   const H=build.eave-build.base,trim=blue?'#f8efda':'#e2cda8',roof=blue?'#726659':'#814940';
   const p=(x,y,d)=>[X+x*c-d*s,build.base+y,Z+x*s+d*c];
   const B=(x,y,d,w,l,t,col)=>box(...p(x,y,d),w,l,t,-Math.atan2(s,c),col);
   const panel=(l,r,z,y=-.65,top=H)=>B((l+r)/2,(top+y)/2,z,r-l,top-y,.16,wall);
   const side=(x,l,r)=>B(x,(H-.65)/2,(l+r)/2,.16,H+.65,r-l,wall);
   side(0,0,short);side(W,0,D);panel(cut,W,D);
   if(cut){side(cut,short,D);panel(0,cut,short)}
   if(tudor){
    // Viewed from the north, the projecting east gable appears on the left.
    const oak='#493b33',tile='#504341',stone='#a88469',r=.61,spring=2.03;
    panel(0,door-r,0);panel(door+r,W,0);
    const arch=(angle,radius,z)=>p(door+radius*Math.cos(angle),spring+radius*Math.sin(angle),z);
    for(let n=0;n<16;n++){
     const t=n*Math.PI/16,u=(n+1)*Math.PI/16;
     quad(arch(t,r,0),arch(u,r,0),p(door+r*Math.cos(u),H,0),p(door+r*Math.cos(t),H,0),wall);
     quad(arch(t,r,-.11),arch(u,r,-.11),arch(u,r+.15,-.11),arch(t,r+.15,-.11),n%2?stone:'#b0947c');
     quad(arch(t,r,-.11),arch(u,r,-.11),arch(u,r,.43),arch(t,r,.43),oak);
    }
    for(const k of [-1,1]){
     B(door+k*(r+.08),spring/2,.12,.16,spring,.64,stone);
     B(door+k*.65,.12,-.34,.14,.24,.54,stone);
    }
    B(door-.56,1.32,.55,.08,2.45,1.05,oak);
    const start=W*.59,mid=(start+W)/2,peak=H+2.35;
    panel(start,W,-.84);side(start,-.84,0);side(W,-.84,0);
    tri(p(start,H,-.84),p(W,H,-.84),p(mid,peak,-.84),wall);
    for(const x of [start-.19,W+.19]){
     quad(p(x,H-.12,-1.1),p(mid,peak+.13,-1.1),p(mid,peak+.13,3.92),p(x,H-.12,3.92),tile);
     quad(p(x,H-.12,-1.11),p(mid,peak+.13,-1.11),p(mid,peak-.06,-1.11),p(x,H-.31,-1.11),oak);
    }
    for(const x of [start+.08,mid-.93,mid+.93,W-.08]){
     const high=peak-2.35*Math.abs(x-mid)/(mid-start);
     B(x,high/2,-.96,.12,high,.08,oak);
    }
    for(const y of [.63,2.73,H])B(mid,y,-.96,W-start,.115,.08,oak);
    B(mid,4.45,-.96,.42,.79,.09,oak);
    for(const [x,z] of [[mid,-.84],[W*.228,0]]){
     windowAt(x,1.87,z,1.75);
     for(const k of [-1,1])B(x+k*.43,1.87,z-.25,.055,1.56,.055,oak);
    }
    for(const z of [-.18,D+.22])
     quad(p(-.24,H,z),p(W+.24,H,z),p(W+.24,H+1.95,3.7),p(-.24,H+1.95,3.7),tile);
    for(const x of [0,W]){
     tri(p(x,H,0),p(x,H,D),p(x,H+1.95,3.7),wall);
     for(let n=1;n<=3;n++){
      const k=x?1:-1;
      B(x+k*.11,1.82,n*D/4,.14,1.65,1.38,oak);
      B(x+k*.2,1.82,n*D/4,.06,1.45,1.18,'#52636b');
     }
    }
    for(const x of [W*.24,W*.7])windowAt(x,1.82,D);
    B(W*.56,4.8,3.4,.48,2.14,.56,stone);
    B(W*.56,5.9,3.4,.59,.12,.68,oak);
    const terrain=(x,d)=>{const [u,,v]=p(x,0,d);return ground(u,v)-build.base};
    B(door,.07,-.32,1.35,.23,.68,'#978a7c');
    for(let n=0;n<11;n++){
     const d=-.95-n*.57,x=door-.52*Math.sin(n*.31);
     B(x,terrain(x,d)+.015,d,1.14,.064,.58,'#bcb1a5');
     B(1.46,terrain(1.46,d)+.01,d,2.84,.05,.59,'#857d75');
     const u=W-.83-.26*Math.sin(n),y=terrain(u,d);
     for(let m=0;m<11;m++){
      const t=m*2.4;
      tri(p(u-.15,y,d),p(u+.78*Math.cos(t),y+.48+.37*Math.sin(m),d+.62*Math.sin(t)),p(u+.16,y,d+.13),m%2?'#65753e':'#899049');
     }
    }
    return;
   }
   panel(0,door-.72,0);panel(door+.72,W,0);panel(door-.72,door+.72,0,3.35);
   B(door-.58,2.15,.53,.09,2.3,1.06,'#69362a');
   for(const k of [-1,1]){
    B(door+k*.73,2.15,.24,.12,2.4,.65,trim);
    B(door+k*porch,2.23,-1.45,.22,2.62,.22,trim);
    B(door+k*porch,1.05,-2.33,.105,.1,1.8,trim);
    for(let n=0;n<8;n++)B(door+k*porch,.59,-1.55-n*.22,.06,.91,.06,trim);
   }
   // Street View: shallow bowed cornice on 2328, shingled entry gable on 2322–24.
   const reach=porch+.24;
   if(blue){
    const arc=(i,y)=>p(door+reach*Math.cos(i*Math.PI/16),y,-1.24-.88*Math.sin(i*Math.PI/16));
    B(door,3.46,-.61,reach*2,.22,1.27,trim);
    for(let i=0;i<16;i++){
     tri(p(door,3.57,-1.24),arc(i,3.57),arc(i+1,3.57),roof);
     tri(p(door,3.35,-1.24),arc(i+1,3.35),arc(i,3.35),trim);
     quad(arc(i,3.35),arc(i,3.57),arc(i+1,3.57),arc(i+1,3.35),trim);
     quad(arc(i,3.57),arc(i,3.63),arc(i+1,3.63),arc(i+1,3.57),'#777064');
    }
    for(const k of [-1,1])for(const y of [1.11,3.23])
     B(door+k*porch,y,-1.45,.38,.23,.38,trim);
   }else if(kind===0){
    const ridge=4.32;
    tri(p(door-reach,3.33,-1.84),p(door+reach,3.33,-1.84),p(door,ridge,-1.84),wall);
    for(const k of [-1,1]){
     const edge=door+k*reach;
     quad(p(edge,3.33,-2),p(door,ridge,-2),p(door,ridge,.04),p(edge,3.33,.04),'#493833');
     quad(p(edge,3.33,-2),p(door,ridge,-2),p(door,ridge-.12,-2),p(edge,3.21,-2),trim);
     B(door+k*porch,2.17,-1.45,.245,2.37,.245,wall);
     B(door+k*porch,1.23,-1.45,.41,.52,.41,'#844f3e');
    }
    B(door,3.32,-.92,reach*2,.1,1.85,wall);
   }else B(door,3.43,-.84,porch*2+.48,.22,1.99,trim);
   B(door,.49,-.83,porch*2+.2,.99,1.7,'#998378');
   const grade=(x,d)=>{const [u,,v]=p(x,0,d);return ground(u,v)-build.base};
   const g=Math.min(.94,grade(door,-3.4));
   for(let n=0;n<6;n++){
    const y=g+(1-g)*(6-n)/7;
    B(door,(y+g)/2-.12,-1.83-n*.29,2.19,y-g+.24,.3,'#ab7662');
   }
   function windowAt(x,y,d,w=1.32){
    const k=d>1?1:-1;
    B(x,y,d+k*.11,w+.23,1.75,.12,trim);
    B(x,y,d+k*.19,w,1.54,.06,'#46515c');
    B(x,y+.22,d+k*.24,w,.07,.05,trim);
    B(x,y,d+k*.24,.055,1.52,.05,trim);
    B(x,y-.88,d+k*.21,w+.4,.11,.29,trim);
   }
   for(const x of [W*.23,W*.73])windowAt(x,5.43,0,1.65);
   const bay=W*(kind?.73:.33);
   for(let n=-1;n<=1;n++)windowAt(bay+n*1.07,2.4,0,.88);
   for(const y of [2.35,5.45]){
    for(const x of [W*.2,W*.68])windowAt(x,y,x<cut?short:D);
    for(const k of [-1,1])for(let n=1;n<5;n++){
     const x=k<0?0:W,d=n*short/5;
     B(x+k*.1,y,d,.12,1.62,1.44,trim);
     B(x+k*.18,y,d,.07,1.41,1.22,'#4e5c64');
     B(x+k*.23,y,d,.05,.055,1.23,trim);
    }
   }
   for(let y=.18;y<H;y+=blue?.22:.31){
    for(const [l,r] of [[0,door-.74],[door+.74,W]])B((l+r)/2,y,-.085,r-l,.023,.02,blue?'#a1b7c4':'#51342f');
   }
   const ridge=H+(blue?1.75:2.56),hip=blue?W*.37:0;
   for(const x of [-.38,W+.38])
    quad(p(x,H,-.38),p(x,H,D+.38),p(W/2,ridge,D+.38-hip),p(W/2,ridge,hip-.38),roof);
   for(const d of [-.38,D+.38]){
    tri(p(-.38,H,d),p(W+.38,H,d),p(W/2,ridge,d+(d<0?hip:-hip)),blue?roof:wall);
    B(W/2,H,d,W+.94,.19,.22,trim);
   }
   if(!blue){
    B(W/2,H+1,-.47,1.68,1.22,.16,trim);
    B(W/2,H+1,-.57,1.41,1,.09,'#495660');
    B(W/2,H+1,-.64,.08,1,.07,trim);
   }else{
    B(W/2,H+.56,.62,2.54,1.18,1.63,wall);
    B(W/2,H+.56,-.23,1.56,.8,.1,'#475460');
    B(W/2,H+1.2,.62,2.92,.16,1.94,roof);
   }
   for(let n=0;n<7;n++){
    const d=-3.71-n*.62;
    B(door,grade(door,d)+.015,d,1.54,.06,.62,'#bbb2a2');
    for(const [l,r] of [[.1,door-1.13],[door+1.13,W-.1]])if(r-l>.4)
     B((l+r)/2,grade((l+r)/2,d)-.04,d,r-l,.1,.64,blue?'#78804a':'#715937');
   }
   for(let n=0;n<13;n++){
    const x=.55+n*(W-1.1)/12;
    if(Math.abs(x-door)<1.85)continue;
    const d=-1.2-.33*Math.sin(n),y=grade(x,d);
    for(let m=0;m<9;m++){
     const t=m*2.4,u=x+.37*Math.sin(t),v=d+.38*Math.cos(t);
     tri(p(u-.24,y,v),p(x,y+.65+.27*Math.sin(m+n),d),p(u+.19,y,v+.19),['#506033','#687740','#84914c'][m%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:'carleton-'+way,height,draw,blockedAt});
 });
}
