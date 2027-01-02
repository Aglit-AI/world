// Derby Street, OSM contributors. Google aerial 37.86107,-122.26316 and
// July 2009 Street View at 2227. Heights, screened openings, sides, rear,
// planting depth and grade transitions inferred. Keep existing entries.
import {installed,replaceDefault} from "../outline.js";
const sites=[
 [819914975,6.12,[[2707,3283],[2698,3227],[2724,3223],[2733,3279]]],
 [819915745,7.32,[[2743,3276],[2736,3233],[2757,3230],[2764,3272]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 sites.forEach(([way,height,pins],kind)=>{
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==pins.length)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([a,b])=>
    Math.hypot(a-(i-frame.ox+u/4096)*frame.span,b-(j-frame.oz+v/4096)*frame.span)<.9));
   if(ring.every(Boolean)&&new Set(ring).size===pins.length)hits.push({cell,h,ring});
  }
  if(hits.length!==1)return;
  const {cell,h,ring}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
   "edited reviewedShell surveyHeight part planOnly model profile draw colonnade mappedCanopy mappedPost entryId hidden lift tiered booked residence reconstruction anchor mappedEntry".split(" ").some(k=>h[k]))return;
  const [[ox,oz],[a,b],[c,e]]=ring,D=Math.hypot(a-ox,b-oz),W=Math.hypot(c-a,e-b);
  const cos=(oz-b)/D,sin=(a-ox)/D,yaw=-Math.atan2(sin,cos);
  const local=([x,z])=>[(x-ox)*cos+(z-oz)*sin,(x-ox)*sin-(z-oz)*cos];

  const M=W/2,F=kind?2.4:1.08,E=kind?M:2.15,G=kind?1.22:.68,L=kind?1.04:0;
  const posts=kind?[.42,1,M-1.67,M+1.67,W-1,W-.42]:[.2,M,W-.2];
  function blockedAt(x,z){
   const [u,d]=local([x,z]);
   if(!kind&&((u>.12&&u<W&&Math.abs(d+3.2)<.13)||Math.hypot(u-W*.68,d+1.86)<.3))return true;
   if(kind&&d<.1&&d>-2.1&&Math.abs(Math.abs(u-M)-1.48)<.1)return true;
   if(kind&&Math.abs(d)<.16&&Math.abs(u-M)>1.53&&u>0&&u<W)return true;
   if(posts.some(t=>Math.hypot(u-t,d-.18)<.19))return true;
   if(u<-.12||u>W+.12||d<F-.12||d>D+.12)return false;
   return u<.12||u>W-.12||d>D-.12||d<F+.12&&Math.abs(u-E)>G;
  }
  function draw(build,{box,quad,tri,ground}){
   const base=build.base,H=build.eave-base;
   const p=(x,y,d)=>[ox+x*cos+d*sin,base+y,oz+x*sin-d*cos];
   const B=(x,y,d,w,l,t,color)=>box(...p(x,y,d),w,l,t,yaw,color);

   const grade=(x,d)=>{const [u,,v]=p(x,0,d);return ground(u,v)-base};
   const trim='#eee7d4',wall=kind?'#84966c':'#e1ddcf',dark=kind?'#4a6044':'#326059';
   const glass='#40525b',roof='#535964';
   const panel=(a,b,y,t,d,col)=>B((a+b)/2,(y+t)/2,d,b-a,t-y,.18,col);
   panel(0,E-G,-.65,H,F,kind?wall:dark);
   panel(E+G,W,-.65,H,F,kind?wall:dark);
   panel(E-G,E+G,L+2.32,H,F,wall);
   panel(0,W,-.65,H,D,wall);
   B(M,H-.05,D/2,W,.12,D,trim);
   B(M,L-.08,F/2,W,.16,F+.14,'#999183');
   for(const x of [0,W]){
    B(x,(H-.65)/2,(F+D)/2,.18,H+.65,D-F,wall);
    if(!kind)B(x,(H+2.86)/2,F/2,.18,H-2.86,F,wall);
    for(let d=F+2;d<D-1;d+=3.7)for(const y of [L+1.35,H-1.65]){
     B(x,y,d,.24,1.58,1.32,trim);
     B(x,y,d,.26,1.37,1.1,glass);
     B(x,y,d,.28,.07,1.14,trim);
    }
   }
   for(const x of [E-G,E+G]){
    B(x,L+1.16,F-.1,.13,2.32,.32,trim);
    B(x,L+1.07,F+.39,.09,2.14,.84,'#683c30');
   }
   B(E,L+2.37,F-.13,2*G+.22,.16,.32,trim);
   if(!kind)panel(0,W,2.86,H,0,wall);
   const bays=kind?3:5;
   for(const d of [F,D])for(let n=0;n<bays;n++){
    const x=(n+.5)*W/bays,dir=d===D?1:-1;
    for(const y of [H-1.62,L+1.42]){
     if(y===L+1.42&&dir<0&&Math.abs(x-E)<G+.79)continue;
     const z=!kind&&dir<0&&y>L+2?0:d;
     B(x,y,z+dir*.11,1.52,1.64,.12,trim);
     B(x,y,z+dir*.19,1.29,1.43,.06,glass);
     B(x,y+.14,z+dir*.24,1.31,.07,.05,trim);
     B(x,y-.8,z+dir*.2,1.65,.1,.24,trim);
     if(kind)for(const a of [-.91,.91])B(x+a,y,z+dir*.12,.27,1.49,.09,dark);
    }
   }
   for(const x of posts)B(x,kind?2.5:1.45,.18,.25,2.96,.25,trim);
   if(kind){
    const A=p(-.42,H,1.85),C=p(W+.42,H,1.85),T=p(W+.42,H,D+.45),U=p(-.42,H,D+.45);
    const R=p(M,H+2.42,6),S=p(M,H+2.42,D-4);
    tri(A,C,R,roof);tri(T,U,S,roof);
    quad(C,T,S,R,'#606771');quad(U,A,R,S,roof);
    for(let k=0;k<4;k++){
     const z=8+k*1.45;
     quad(p(M+.45,H+2.26,z),p(M+3,H+1.11,z),p(M+3,H+1.11,z+1.38),p(M+.45,H+2.26,z+1.38),'#24354f');
    }
    quad(p(-.23,3.94,-.36),p(W+.23,3.94,-.36),p(W+.23,4.86,F),p(-.23,4.86,F),roof);
    B(M,3.91,-.32,W+.5,.18,.21,trim);
    B(.25,4.4,5,.84,9.48,1.28,'#896553');
    B(.25,9.14,5,1,.19,1.42,'#695349');
    for(let y=.14;y<3.84;y+=.17)for(const x of [1.46,W-1.46])
     B(x,y,F-.1,2.89,.024,.04,'#677c59');
    for(const x of [M-1.48,M+1.48])for(let k=0;k<=7;k++){
     const d=-2.1+.3*k,y=grade(x,-2.1)*(1-k/7)+L*k/7;
     B(x,y+.42,d,.085,.92,.09,dark);
     B(x,y+.9,d,.12,.1,.34,trim);
    }
    for(let k=0;k<7;k++){
     const d=-1.95+.3*k,g=grade(M,d),y=g+(L-g)*(k+1)/7;
     B(M,y-.09,d,2.9,.18,.31,'#aaa494');
    }
    for(const x of [1.63,W-1.63]){
     B(x,.49,0,3.14,2.04,.29,wall);
     B(x,1.57,0,3.2,.12,.4,trim);
    }
   }else{
    B(M,H+.06,D/2,W+.22,.18,D+.22,'#eeeae1');
    B(M,H+.29,D*.82,1.82,.38,1.07,'#989ca0');
    B(M,2.91,0,W,.19,.36,dark);
    for(let x=.25;x<W;x+=.16)B(x,grade(x,-3.2)+.97,-3.2,.151,1.94,.12,x%1<.43?'#59463b':'#655144');
   }
   function foliage(x,y,d,r,n){
    for(let k=0;k<n;k++){
     const a=k*2.4,q=r*Math.sqrt(k/n),u=x+q*Math.cos(a),v=d+q*Math.sin(a);
     const t=y+.45*(r-q)+.18*Math.sin(4*a),l=.19+r*.12;
     const tip=p(u,t+l,v),col=['#435b35','#728343','#566e38','#87984e'][k%4];
     const leaf=m=>p(u+l*Math.cos(a+m*1.257),t-l*.52,v+l*Math.sin(a+m*1.257));
     for(let j=0;j<5;j++)tri(leaf(j),leaf(j+1),tip,col);
    }
   }
   if(!kind){
    const x=W*.68,d=-1.86,g=grade(x,d);
    function limb(a,b,r,t){
     const point=([u,y,v],l,k)=>p(u+l*Math.cos(k*Math.PI/4),y,v+l*Math.sin(k*Math.PI/4));
     for(let k=0;k<8;k++)quad(point(a,r,k),point(a,r,k+1),point(b,t,k+1),point(b,t,k),'#554438');
    }
    limb([x,g-.18,d],[x,g+.44,d],.42,.24);
    limb([x,g+.44,d],[x,g+3.26,d],.24,.09);
    for(let n=0;n<7;n++){
     const a=n*2.4,r=1.15+n*.19;
     const u=x+r*Math.cos(a),v=d+r*Math.sin(a),y=g+3.41+n*.2;
     const fork=[x+.56*(u-x),y-1.28,d+.56*(v-d)];
     limb([x,g+1.36+n*.2,d],fork,.15,.09);
     limb(fork,[u,y,v],.09,.035);
     for(const side of [-1,1])limb(fork,[u+side*.65*Math.sin(a),y-.1,v-side*.65*Math.cos(a)],.06,.018);
     foliage(u,y,v,1.46,62);
    }
   }
   for(const x of [1.24,W-1.24])for(let n=0;n<5;n++){
    const d=-.6-n*.68,g=grade(x,d);
    B(x,g+.018,d,2.28,.07,.7,'#806c52');
    foliage(x+.48*Math.sin(n),g+.27,d,.57,18);
   }
   if(kind)for(let k=0;k<6;k++)B(M,grade(M,-2.4-k*.58)+.018,-2.4-k*.58,2.68,.06,.57,'#bab3a3');
  }
  replaceDefault(cell,h,{id:'derby-'+way,height,draw,blockedAt});
 });
}
