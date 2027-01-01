// Dwight Way south frontage. OSM contributors (ODbL), Esri aerial and Oct 2025 street imagery.
// Occluded bays, side/rear openings, ridge heights, plant species and stair runs inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const plots=[
 [819914850,[[3400,2367],[3420,2363],[3428,2413],[3408,2416]]],
 [819915439,[[3430,2354],[3450,2351],[3456,2389],[3435,2392]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 plots.forEach(([way,pins],east)=>{
  const corners=pins.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const points=corners.map(([x,z])=>h.rim[0].find(([a,b])=>Math.hypot(x-a,z-b)<.9));
   if(points.every(Boolean)&&new Set(points).size===4)hits.push({cell,h,points});
  }
  if(hits.length!==1)return;
  const {cell,h,points}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
   'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId residence reconstruction anchor booked mappedEntry'.split(' ').some(k=>h[k]))return;
  const walls=points.map(([x,z],n)=>{
   const [a,b]=points[(n+1)%4],length=Math.hypot(a-x,b-z);
   return {x,z,length,dx:(a-x)/length,dz:(b-z)/length};
  });
  const W=walls[0].length,D=walls[1].length,door=W*(east ? .22 : .73),yard=east?3.1:5.9;
  const height=east?6.45:3.92,steps=east?5:3;
  function blockedAt(x,z){
   return walls.some(({x:a,z:b,dx,dz,length},n)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.1||u>length+.1)return false;
    if(n)return Math.abs(d)<.13;
    const v=Math.abs(u-door);
    return Math.abs(d)<.13&&v>.78 || d<0&&d>-1.1&&Math.abs(v-.78)<.1 ||
     d>0&&d<steps*.29+.55&&Math.abs(v-.91)<.11 ||
     Math.abs(d-yard)<.14&&v>1.02;
   });
  }
  function draw(b,kit){
   const {tri,quad,ground}=kit;
   const base=b.base,eave=b.eave,trim='#f4eee2',wall=east?'#e0e0d9':'#bdc4c1';
   const roof=east?'#605d59':'#994b40',accent=east?'#722e29':'#43504b';
   const face=({x,z,dx,dz})=>surface(x,z,dx,dz,kit);
   const {band,p}=face(walls[0]);
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return ground(x,z)};
   const sill=grade(door,.6)+steps*.16;
   walls.forEach((side,n)=>{
    const {band:B}=face(side),L=side.length;
    function boards(a,c,low){
     B((a+c)/2,(low+eave)/2,-.09,c-a,eave-low,.18,wall);
     for(let v=base+.16;v<eave;v+=.205)if(v>low)B((a+c)/2,v,.008,c-a,.021,.025,'#a5aba7');
    }
    if(n)boards(0,L,base-1);
    else{
     boards(0,door-.78,base-1);boards(door+.78,L,base-1);boards(door-.78,door+.78,sill+2.32);
     for(const s of [-1,1]){
      B(door+s*.78,sill+1.16,-.54,.11,2.32,1.1,trim);
      B(door+s*.88,(eave+sill)/2,.34,.19,eave-sill,.19,trim);
     }
     B(door,sill+2.34,-.54,1.56,.1,1.1,trim);
     B(door,sill-.07,-.25,1.68,.14,1.68,'#968b7c');
     B(door-.69,sill+1.09,-.56,.09,2.18,.99,accent);
     B(door,sill+2.53,.36,2.23,.13,1.05,accent);
    }
    B(L/2,eave-.14,.03,L,.17,.14,trim);
    for(const u of [.09,L-.09])B(u,(base+eave)/2,.04,.15,eave-base,.09,trim);
    const bays=n%2?Math.floor(L/3.25):3;
    for(let level=0;level<=east;level++)for(let k=0;k<bays;k++){
     const u=L*(k+.5)/bays,v=base+(east?1.95:1.85)+level*2.91;
     if(!n&&!level&&Math.abs(u-door)<1.85)continue;
     const w=n?1.25:1.78;
     B(u,v,.045,w+.21,1.73,.11,trim);
     B(u,v,.109,w,1.51,.04,'#394b50');
     B(u,v+.32,.136,w-.08,.67,.018,'#60757a');
     B(u,v,.16,.063,1.55,.05,trim);
     B(u,v-.04,.16,w,.07,.05,trim);
     B(u,v-.86,.135,w+.32,.11,.29,trim);
     B(u,v+.89,.1,w+.29,.095,.21,accent);
    }
   });
   const rise=east?2.36:1.94;
   const ridge=(d)=>p(W/2,eave+rise,d);
   for(const d of [.36,-D-.36]){
    const a=p(-.35,eave,d),c=p(W+.35,eave,d);
    if(d>0)tri(c,a,ridge(d),wall);else tri(a,c,ridge(d),wall);
    for(let k=1;k<6;k++){
     const f=k/6;
     band(W/2,eave+f*rise,d,(W+.7)*(1-f),.055,.055,trim);
    }
   }
   for(const u of [-.35,W+.35]){
    const a=p(u,eave,.36),c=p(u,eave,-D-.36);
    if(u<0)quad(a,ridge(.36),ridge(-D-.36),c,roof);
    else quad(c,ridge(-D-.36),ridge(.36),a,roof);
    band(u,eave-.07,-D/2,.14,.19,D+.72,trim);
    quad(p(u,eave,.46),ridge(.46),p(W/2,eave+rise-.21,.46),p(u,eave-.21,.46),east?accent:roof);
    band(u,eave-.2,.41,.26,.22,.23,trim);
   }
   for(let k=0;k<steps;k++){
    const d=.55+(k+.5)*.29,y=sill-.16*k,g=grade(door,d);
    band(door,(y+g-.18)/2,d,1.82,y-g+.18,.3,'#aaa69c');
    for(const s of [-1,1]){
     band(door+s*.91,y+.42,d,.055,.87,.055,accent);
     band(door+s*.91,y+.86,d,.09,.09,.32,accent);
    }
   }
   for(let d=.55+steps*.29;d<yard+.65;d+=.36)band(door,grade(door,d)-.025,d,1.86,.09,.37,'#b6afa1');
   for(let k=0;k<Math.ceil(W/.4);k++){
    const u=(k+.5)*W/Math.ceil(W/.4);
    if(Math.abs(u-door)<1.05)continue;
    const g=grade(u,yard);
    for(let m=0;m<5;m++)band(u,g+.18+m*.22,yard,.4,.19,.065,trim);
    if(k%4===0)band(u,g+.62,yard,.14,1.26,.14,trim);
    const d=yard+.44,G=grade(u,d);
    band(u,G+.035,d,.42,.09,.76,'#745e46');
    const crown=G+(east?1.47:.68)+.045*Math.sin(k*1.8);
    band(u,(G+crown)/2,d,.43,crown-G-.12,.64,'#405233');
    band(u,crown-.09,d,.42,.18,.55,'#687843');
    for(let m=0;m<14;m++){
     const a=m*2.4+k,x=u+.23*Math.sin(a),z=d+.34+.04*Math.cos(a);
     const top=crown-.04-(m%4)*(east?.28:.12)+.06*Math.sin(3*a);
     tri(p(x-.13,top-.21,z),p(x+.13,top-.13,z),p(x,top+.1,z+.04),['#465c32','#76884b','#394e32'][m%3]);
     if(east&&m%3===0)band(x,top,z+.04,.075,.066,.064,'#fff7ed');
    }
   }
  }
  replaceDefault(cell,h,{id:'dwight-'+way,height,draw,blockedAt});
 });
}
