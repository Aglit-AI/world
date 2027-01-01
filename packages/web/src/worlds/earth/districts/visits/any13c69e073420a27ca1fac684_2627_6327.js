// Channing Way. OSM contributors (ODbL), Esri aerial, April 2025 Street View.
// Heights, screened elevations, rear unit use, planting and grade transitions inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [way,lat,lon,W,D,yaw,H] of [
  [515314959,37.8665628,-122.2649137,13.4,8.5,.186,3.35],
  [515314961,37.8664094,-122.2648385,9.5,16,.168,5.55],
  [515314963,37.8664238,-122.2650466,13.05,25.2,.153,9.6]
 ]){
  const [X,Z]=frame.position(lat,lon),c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([a,b])=>[(a-X)*c-(b-Z)*s,(b-Z)*c+(a-X)*s]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const r=h.rim[0].map(local),x=r.map(p=>p[0]),z=r.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...x)),Math.abs(Math.min(...z)),
    Math.abs(Math.max(...x)-W),Math.abs(Math.max(...z)-D))<1.55)hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const {cell,h}=hits[0]
  if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor protected'.split(' ').some(k=>h[k]))continue
  const house=way===515314961,apt=way===515314963,m=W/2
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(house&&z>D){
    const depth=z-D
    if(depth<3&&Math.abs(Math.abs(x-m)-.87)<.075)return true
    if(depth>3.25&&depth<11&&Math.abs(x-9.59)<.1)return true
    if(Math.abs(depth-10.97)<.09&&x>=5.85&&x<=9.45)return true
   }
   if(x<0||x>W||z<0||z>D)return false
   if(apt&&x>W-1.45&&z>7&&z<17.5)return false
   return !(Math.abs(x-m)<.86&&z>D-1.2)
  }
  const shell=replaceDefault(cell,h,{id:'channing/'+way,height:H,draw,blockedAt})
  shell.pitched=false
  function draw(b,{box,quad,tri,ground}){
   const Y=b.base??ground(X,Z)
   const P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const B=(x,z,y,w,d,t,k)=>box(...P(x,z,y),w,t,d,yaw,k)
   const wall=house?'#9299a4':apt?'#c1ae96':'#d0c7b5',trim='#ede8dd',glass='#344250',red='#762b40',roof='#484952'
   const panel=(x,z,w,d)=>B(x,z,H/2-.45,w,d,H+.9,wall)
   panel(m,0,W,.18)
   panel(0,D/2,.18,D)
   if(apt){
    for(const [x,z,d] of [[W,3.5,7],[W-1.45,12.25,10.5],[W,21.35,7.7]])panel(x,z,.18,d)
    for(const z of [7,17.5])panel(W-.725,z,1.45,.18)
   }else panel(W,D/2,.18,D)
   for(const x of [(m-.9)/2,W-(m-.9)/2])panel(x,D,m-.9,.2)
   const lift=house?1.8:0
   B(m,D,(H+lift+2.4)/2,1.8,.2,H-lift-2.4,wall)
   for(const x of [m-.9,m+.9])panel(x,D-.6,.14,1.2)
   B(m,D-1.22,lift+1.16,1.82,.16,2.5,'#472d31')
   B(m,D-1.12,lift+1.62,.8,.06,.75,glass)
   B(m,D-.58,lift-.09,1.85,1.25,.18,trim)
   function sash(x,z,y,w,t){
    B(x,z,y,w+.18,.17,t+.2,trim)
    B(x,z+.1,y,w,.08,t,glass)
    B(x,z+.16,y+.17,w,.05,.065,trim)
    B(x,z+.15,y-t/2,w+.32,.26,.09,trim)
    if((apt&&y>7)||(house&&y>H&&z>D+.8)){
     const r=w/2,top=y+t/2
     const arch=(a,d)=>P(x+d*Math.cos(a),z+.15,top+d*Math.sin(a))
     for(let k=0;k<16;k++){
      const a=k*Math.PI/16,b=(k+1)*Math.PI/16
      tri(P(x,z+.15,top),arch(a,r),arch(b,r),glass,true)
      quad(arch(a,r),arch(b,r),arch(b,r+.085),arch(a,r+.085),trim,true)
     }
     B(x,z+.16,top,w,.04,.045,trim)
    }
   }
   for(let f=0;f<(apt?3:1);f++){
    const y=house?3.54:1.55+3.06*f
    for(let z=2;z<D-1;z+=3.45){
     for(const x of [0,apt&&z>7&&z<17.5?W-1.45:W]){
      B(x,z,y,.25,1.44,1.72,trim)
      B(x+(x?.14:-.14),z,y,.09,1.22,1.51,glass)
     }
    }
    for(let x=1.4;x<W-1;x+=2.55)B(x,-.13,y,1.28,.1,1.52,glass)
    if(!house){
     for(const x of [1.6,4,W-4,W-1.6])sash(x,D+.13,y,1.16,1.68)
     if(f)sash(m,D+.13,y,1.12,1.68)
    }
   }
   if(!house){
    const slab=(x,z,w,d)=>B(x,z,H-.08,w,d,.2,'#c4c1ba')
    if(apt){slab(m,3.5,W,7);slab((W-1.45)/2,12.25,W-1.45,10.5);slab(m,21.35,W,7.7)}
    else slab(m,D/2,W,D)
    for(const z of [0,D])B(m,z,H+.16,W+.2,.26,.42,wall)
    B(0,D/2,H+.16,.22,D,.42,wall)
    if(apt)for(let k=0;k<58;k++){
     const x=(k+.5)*W/58
     quad(P(x-.12,D-1.5,H+.65),P(x+.12,D-1.5,H+.65),P(x+.12,D+.25,H),P(x-.12,D+.25,H),k%3?'#aa6045':'#c17a58',true)
    }
    return
   }
   for(let k=0;k<36;k++)for(const x of [2,7.5])B(x,D+.11,.15+k*.145,3.86,.07,.025,'#777d87')
   sash(2,D+.18,3.53,2,2.26)
   B(2,D+.15,.79,3.1,.1,1.56,'#bcbac0')
   B(7.18,D+.25,2.65,3.23,.55,5.36,wall)
   for(const x of [6.14,7.18,8.22])sash(x,D+.56,3.56,.84,2.37)
   const ridge=P(m,4,H+2.6),front=P(m,D-3,H+2.6)
   for(const x of [-.3,W+.3])quad(P(x,-.3,H),ridge,front,P(x,D+.4,H),roof,true)
   for(const [z,p] of [[-.3,ridge],[D+.4,front]])tri(P(-.3,z,H),P(W+.3,z,H),p,roof,true)
   function gable(x,z,y,w,t,d){
    tri(P(x-w,z,y),P(x+w,z,y),P(x,z,y+t),wall,true)
    for(const a of [-w,w])quad(P(x,z+.12,y+t),P(x+a,z+.12,y),P(x+a,z-d,y),P(x,z-d,y+t),roof,true)
    B(x,z,y,w*2,.28,.15,trim)
    for(const a of [-w,w]){
     const edge=(dy,dz)=>[P(x,z+dz,y+t+dy),P(x+a,z+dz,y+dy)]
     for(const [dy,dz,col] of [[0,.18,trim],[-.13,.17,red]]){
      const [u,v]=edge(dy,dz),[p,q]=edge(dy-.125,dz)
      quad(u,v,q,p,col,true)
     }
    }
   }
   gable(7.04,D+.81,H,2.65,2.23,6)
   for(const x of [6.65,7.43])sash(x,D+.9,H+.75,.58,.91)
   B(2.8,D-1,H+.57,1.49,2,1.18,wall)
   gable(2.8,D,H+1.1,.92,.72,2)
   sash(2.8,D+.12,H+.56,.92,.8)
   gable(m,D+.97,H-.22,1,.83,2)
   for(const x of [m-.85,m+.85])B(x,D+.65,3.55,.14,.14,3.6,trim)
   const grade=(x,z)=>{const [a,,b]=P(x,z,0);return ground(a,b)-Y}
   const low=Math.min(lift-.1,grade(m,D+3))
   for(let k=0;k<10;k++)B(m,D+.15+k*.3,low+(lift-low)*(10-k)/20,1.82,.31,(lift-low)*(10-k)/10,red)
   // Sloped iron handrails and low wire yard fence. Spacing inferred.
   const iron='#434043'
   for(const x of [m-.87,m+.87]){
    for(const k of [0,3,6,9]){
     const y=low+(lift-low)*(10-k)/10
     B(x,D+.15+.3*k,y+.44,.046,.046,.88,iron)
    }
    const top=(k,dy)=>P(x,D+.15+.3*k,low+(lift-low)*(10-k)/10+.88+dy)
    quad(top(0,-.03),top(9,-.03),top(9,.03),top(0,.03),iron,true)
   }
   const wire='#99958b'
   for(let k=0;k<=6;k++){
    const x=5.85+k*.6,z=D+10.97,y=grade(x,z)
    if(k%3===0)B(x,z,y+.46,.042,.042,.96,wire)
    if(k===6)continue
    for(const dy of [.12,.48,.88]){
     const p=(u,v)=>P(u,z,grade(u,z)+dy+v)
     quad(p(x,0),p(x+.6,0),p(x+.6,.025),p(x,.025),wire,true)
    }
   }
   for(let k=0;k<28;k++){
    const x=9.59,z=D+3.4+k*.275,y=grade(x,z)
    B(x,z,y+.81,.075,.231,1.62+.04*Math.sin(k),'#836957')
    if(k%9===0)B(x,z,y+.86,.13,.13,1.75,'#674f40')
   }
   // Small layered hedge on the street edge. Keep the existing street tree.
   for(let k=0;k<6;k++){
    const x=6.35+.51*k,z=D+10.3+.14*Math.sin(k),y=grade(x,z)
    for(let l=0;l<3;l++)for(let n=0;n<9;n++){
     const tip=a=>P(x+(.48-.09*l)*Math.cos(a),z+(.57-.1*l)*Math.sin(a),y+.14+l*.29)
     tri(tip(n*.6982),tip((n+1)*.6982),P(x+.08*Math.sin(k),z,y+.72+l*.29),['#494d2d','#586037','#707440'][l],true)
    }
   }
   for(let k=0;k<9;k++){
    const z=D+3.48+k*.94
    B(m,z,grade(m,z)+.015,1.68,.93,.05,'#aaa59b')
    B(2,z,grade(2,z),3.45,.95,.05,'#98958e')
    B(7.65,z,grade(7.65,z),3.84,.95,.05,'#918354')
   }
  }
 }
}
