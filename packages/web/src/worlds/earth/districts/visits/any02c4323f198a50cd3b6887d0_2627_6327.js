// Blake St, Berkeley. OSM contributors, Google Street View Oct 2025 and aerial.
// Heights, rear and side openings, hidden landscaping and finishes inferred.
import {installed,replaceDefault} from "../outline.js";

const sites=[
 [819915003,3.65,[[2919,2587],[2914,2552],[2931,2550],[2935,2577],[2930,2577],[2932,2585]]],
 [819915191,5.85,[[2943,2592],[2933,2524],[2949,2521],[2960,2590]]],
 [819915468,7.1,[[2973,2588],[2967,2555],[2986,2551],[2992,2585]]]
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
  const apt=kind===1,wood=kind===2,F=kind?W:local(ring[5])[0],cut=kind?0:local(ring[4])[1];
  const entry=wood?W*.34:apt?2.45:(W+F)/2,front=apt?5.4:cut;
  const posts=apt?[1.25,W*.59,W-.15]:[];
  function blockedAt(x,z){
   const [u,d]=local([x,z]);
   if(!kind&&Math.abs(d+5)<.12&&u>0&&u<F)return true;
   if(u<-.14||u>W+.14||d<-.14||d>D+.14)return false;
   if(apt&&d<front-.14)return posts.some(t=>Math.abs(u-t)<.18&&Math.abs(d-.38)<.2)||
     (u<.13||Math.abs(u-1.24)<.11);
   if(!kind&&d<cut-.14&&u>F+.14)return false;
   return u<.14||u>W-.14||d>D-.14||(!kind&&d<cut&&Math.abs(u-F)<.15)||
    (!kind&&u<F&&Math.abs(d)<.14)||Math.abs(d-front)<.14&&Math.abs(u-entry)>.64;
  }
  function draw(build,{box,quad,tri,ground}){
   const base=build.base,H=build.eave-base;
   const p=(x,y,d)=>[ox+x*cos+d*sin,base+y,oz+x*sin-d*cos];
   const B=(x,y,d,w,l,t,color)=>box(...p(x,y,d),w,l,t,yaw,color);
   const wall=wood?"#514842":apt?"#e1bd98":"#d9ae79",cream="#f0e0bf",glass="#53686d",red="#914f42";
   const panel=(l,r,d,lo,hi)=>B((l+r)/2,(lo+hi)/2,d,r-l,hi-lo,.16,wall);
   const side=(x,start,end,lo=-.5)=>B(x,(H+lo)/2,(start+end)/2,.16,H-lo,end-start,wall);
   side(0,0,D);side(W,front,D);
   panel(0,W,D,-.5,H);
   const doorBase=wood?.66:0;
   panel(kind?0:F,entry-.66,front,-.5,H);
   panel(entry+.66,W,front,-.5,H);
   panel(entry-.66,entry+.66,front,doorBase+2.32,H);
   for(const s of [-1,1])B(entry+s*.65,doorBase+1.12,front+.23,.1,2.3,.62,cream);
   B(entry,doorBase+2.3,front+.23,1.42,.14,.67,cream);
   B(entry-.49,doorBase+1.08,front+.62,.09,2.16,1.04,"#743b2b");
   function pane(x,y,d,w,l){
    B(x,y,d-.105,w+.16,l+.16,.11,cream);
    B(x,y,d-.18,w,l,.055,glass);
    B(x,y,d-.22,.055,l,.05,cream);
    B(x,y-.5*l,d-.21,w+.23,.09,.18,cream);
   }
   for(const s of [-1,1])for(let d=front+2;d<D-1;d+=3.7){
    for(let y=1.65;y<H-.7;y+=3.08){
     const x=s<0?0:W;
     B(x+s*.1,y,d,.1,1.57,1.28,cream);
     B(x+s*.17,y,d,.05,1.4,1.1,glass);
     B(x+s*.21,y,d,.05,.055,1.1,cream);
    }
   }
   if(!wood){
    B(W/2,H-.09,(D+cut)/2,W,.18,D-cut,"#e6e0d3");
    for(const x of [0,W])B(x,H+.08,(D+cut)/2,.15,.21,D-cut,wall);
   }
   if(!kind){
    side(F,0,cut);panel(0,F,0,-.5,H);
    B(F/2,H-.09,cut/2,F,.18,cut,"#e4daca");
    pane(F*.5,1.9,0,2.9,1.65);
    for(const x of [.56,F-.56])pane(x,1.91,0,.42,1.55);
    for(const [x,w,d,y] of [[F/2,F,0,3.39],[entry,W-F,cut,3.12]]){
     for(let k=0;k<3;k++)for(let n=0;n<Math.ceil(w/.23);n++)
      B(x-w/2+n*.23+.11,y+k*.079,d-.38+k*.21,.224,.13,.29,(n+k)%3?red:"#b57450");
    }
    // Masonry spandrels leave the passage open below the arch.
    const arc=t=>p(entry+.66*Math.cos(t),1.72+.66*Math.sin(t),cut-.1);
    for(let n=0;n<16;n++){
     const l=arc(n*Math.PI/16),r=arc((n+1)*Math.PI/16);
     quad(l,r,[r[0],base+2.48,r[2]],[l[0],base+2.48,l[2]],wall);
    }
   }else if(apt){
    side(W,0,front,2.58);side(1.26,0,front,-.4);
    B(W/2,2.63,(D+front)/2,W,.21,D-front,wall);
    B((W+1.26)/2,2.63,front/2,W-1.26,.21,front,wall);
    for(const x of posts)B(x,1.1,.38,.23,2.95,.26,red);
    panel(1.28,W,0,2.65,H);
    for(const x of [1.28+(W-1.28)*.25,1.28+(W-1.28)*.75])pane(x,4.96,0,(W-1.28)*.46,1.26);
    B(W*.66,3.05,-.18,2.6,.77,.38,wall);
    for(let n=0;n<16;n++){
     B(.64,.085+n*.17,.24+n*.3,1.1,.17,.31,red);
     B(1.16,.54+n*.17,.24+n*.3,.05,.98,.05,"#354743");
     B(1.16,1.04+n*.17,.24+n*.3,.08,.08,.36,"#354743");
    }
    for(let d=6;d<D;d+=.29)B(-.25,3.2,d,.07,.93,.09,"#537979");
    B(-.25,3.7,(D+6)/2,.12,.1,D-6,cream);
    B(-.15,2.7,(D+6)/2,.45,.14,D-6,wall);
   }else{
    for(let y=.25;y<H;y+=.24)B(W/2,y,-.087,W,.028,.038,"#392f2c");
    for(const x of [W*.26,W*.74])pane(x,5.26,0,2.47,1.68);
    pane(W*.74,2,0,2.26,1.62);pane(.85,2,0,.75,1.02);
    B(entry,3.34,-.68,3.2,.18,1.68,red);
    for(const s of [-1,1])B(entry+s*1.17,1.93,-1.23,.16,2.77,.16,cream);
    const ridge=H+2.84;
    for(const d of [0,D])tri(p(0,H,d),p(W,H,d),p(W/2,ridge,d),wall);
    for(const x of [-.36,W+.36]){
     quad(p(x,H-.19,-.34),p(x,H-.19,D+.34),p(W/2,ridge,D+.34),p(W/2,ridge,-.34),"#864943");
     B(x,H-.22,D/2,.15,.2,D+.72,cream);
    }
    pane(W/2,H+.86,0,1.53,.91);
    quad(p(-.38,H-.23,-.78),p(W+.38,H-.23,-.78),p(W+.38,H+.14,.18),p(-.38,H+.14,.18),red);
    tri(p(-.31,H-1,1),p(-.31,H-1,6),p(-.31,H+1.22,3.5),wall);
    for(const d of [1,6])quad(p(-.49,H-1,d),p(2,H-1,d),p(2,H+1.22,3.5),p(-.49,H+1.22,3.5),red);
   }
   const grade=(x,d)=>{const [u,,v]=p(x,0,d);return ground(u,v)-base};
   const path=apt?.63:entry;
   for(let n=0;n<10;n++){
    const d=(apt?0:cut)-(n+.5)*.48;
    B(path,grade(path,d)-.045,d,apt?1.22:1.49,.12,.48,"#b4a89a");
   }
   if(wood)for(let n=0;n<5;n++)B(entry,.59-n*.144,-.18-n*.32,1.73,.16,.34,red);
   if(!kind)for(let x=.08;x<F;x+=.15)B(x,grade(x,-5)+.81,-5,.147,1.64,.09,x%1<.5?"#654736":"#594032");
   for(const x of (wood?[1.3,W-.95]:apt?[W-.38]:[.84,F-.74])){
    const d=apt?-1:-1.65,g=grade(x,d);
    for(let k=0;k<24;k++){
     const t=k*2.4,r=.72*Math.sqrt(k/24),a=x+r*Math.cos(t),z=d+r*Math.sin(t);
     tri(p(a-.24,g,z),p(a,g+.45+(.78-r)*(wood?1.85:.83),z+.15),p(a+.24,g,z-.18),["#526131","#748037","#87924d"][k%3]);
    }
   }
  }
  replaceDefault(cell,h,{id:"blake-"+way,height,draw,blockedAt});
 });
}
