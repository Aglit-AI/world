// 2531/2535 Ellsworth. OSM ways, Google aerial and March 2025 Street View.
// Heights, concealed entries at 2531, side and rear fenestration and species inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

const lots=[
 [819914820,[[2836,2712],[2832,2690],[2882,2681],[2886,2704]]],
 [819914966,[[2838,2744],[2834,2720],[2902,2709],[2906,2734]]]
];
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return;
 lots.forEach(([id,pins],apt)=>{
  const matches=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||h.rim[0].length!==4)continue;
   const ring=pins.map(([u,v])=>h.rim[0].find(([x,z])=>
    Math.hypot(x-(i-frame.ox+u/4096)*frame.span,z-(j-frame.oz+v/4096)*frame.span)<.85));
   if(ring.every(Boolean)&&new Set(ring).size===4)matches.push({cell,h,ring});
  }
  if(matches.length!==1)return;
  const {cell,h,ring}=matches[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
   [h.detailTier,h.coverageTier].some(n=>n!=null&&n!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const edges=ring.map(([x,z],n)=>{
   const [a,b]=ring[(n+1)%4],l=Math.hypot(a-x,b-z);
   return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const W=edges[0].l,D=edges[1].l,C=W/2,gate=apt?C+.1:1.65,gap=apt?1.26:.67;
  function blockedAt(x,z){
   return edges.some(({x:a,z:b,l,dx,dz},k)=>{
    const u=(x-a)*dx+(z-b)*dz,d=(x-a)*dz-(z-b)*dx;
    if(u<-.12||u>l+.12)return false;
    if(k)return Math.abs(d)<.14;
    const s=Math.abs(u-gate);
    if(Math.abs(d)<.14&&s>gap||d<=0&&d>-.95&&Math.abs(s-gap)<.12)return true;
    if(apt)return d>1.9&&d<4.3&&((u>.3&&u<C-.5)||(u>C+2&&u<W-.3))||
      d>.28&&d<1.65&&u>C+1.55&&u<W-.38;
    return Math.abs(d-3.75)<.13&&u>2.65;
   });
  }
  function draw(b,kit){
   const y=b.base,t=b.eave,wall=apt?'#aa9885':'#863f2c',trim=apt?'#eee6d7':'#d7ba94',
    steel='#283342',roof=apt?'#59606b':'#674e48',glass='#455661';
   const faces=edges.map(({x,z,dx,dz})=>surface(x,z,dx,dz,kit));
   const {band:B,p}=faces[0];
   const grade=(u,d)=>{const [x,,z]=p(u,0,d);return kit.ground(x,z)};
   edges.forEach(({l},k)=>{
    const {band:F}=faces[k];
    function panel(a,c,lo=y-1){
     F((a+c)/2,(lo+t)/2,-.09,c-a,t-lo,.18,wall);
     if(!apt)for(let v=lo+.15;v<t;v+=.21)F((a+c)/2,v,.008,c-a,.016,.022,'#633626');
    }
    if(k)panel(0,l);
    else{
     panel(0,gate-gap);panel(gate+gap,W);panel(gate-gap,gate+gap,y+2.78);
     for(const s of [-1,1])F(gate+s*gap,y+1.25,-.47,.12,3.1,.94,wall);
     F(gate,y+2.75,-.47,gap*2,.12,.94,trim);
    }
    for(let level=0;level<2;level++){
     const v=y+.5+level*3.02;
     const count=Math.floor(l/3.7);
     const panes=k?Array.from({length:count},(_,n)=>l*(n+.5)/count):
      apt?[C-1.69,C+1.87]:level?[2.1,C,W-2.1]:[C,W-2.1];
     for(const u of panes){
      const w=!k&&apt?.72:1.38;
      F(u,v+1.45,.045,w,1.44,.09,trim);
      F(u,v+1.45,.1,w-.13,1.31,.04,glass);
      F(u,v+1.42,.13,w,.055,.045,trim);
      F(u,v+1.45,.13,.045,1.4,.045,trim);
      F(u,v+.71,.1,w+.16,.09,.23,trim);
     }
     if(!k&&(!level||apt))for(const u of apt?[gate-.62,gate+.62]:[gate]){
      const d=level?.06:-.87;
      F(u,v+1.09,d,1.16,2.25,.11,trim);
      F(u,v+1.07,d+.07,1.02,2.14,.09,'#382533');
      F(u+.38,v+1,d+.14,.075,.12,.06,'#b99b64');
     }
    }
    F(l/2,t-.05,0,l+.25,.18,.34,trim);
   });
   // Ridge runs east, with lower flat service roofs behind.
   const run=apt?5.6:D*.54,rise=apt?.48:1.91;
   function gable(a,c){
    for(const u of [-.34,W+.34]){
     const high=t+rise+.11;
     const sheet=[p(u,t,a),p(u,t,c),p(C,high,c),p(C,high,a)];
     kit.quad(...(u>0?sheet.reverse():sheet),roof);
    }
    kit.tri(p(W+.34,t,a),p(-.34,t,a),p(C,t+rise+.11,a),wall);
    kit.tri(p(-.34,t,c),p(W+.34,t,c),p(C,t+rise+.11,c),wall);
   }
   gable(.49,-run);
   if(apt)gable(-D+run,-D-.34);
   const end=apt?D-run:D;
   B(C,t-.03,-(end+run)/2,W+.2,.24,end-run,'#d4d0c4');
   for(const u of [.09,W-.09])B(u,t+.18,-(end+run)/2,.19,.35,end-run,trim);
   if(!apt)for(let n=0;n<7;n++)for(let m=0;m<3;m++){
    const u=1.58+m*.95;
    const h=x=>t+.05+(rise+.11)*(x+.34)/(C+.34);
    const d=-1.84-n*1.07;
    kit.quad(p(u,h(u),d),p(u,h(u),d-1.03),p(u+.91,h(u+.91),d-1.03),p(u+.91,h(u+.91),d),'#253951');
   }
   const walk=apt?C+.75:gate,ground=grade(walk,3.3);
   for(let i=0;i<12;i++){
    const d=.25+i*.5;
    B(walk,grade(walk,d)-.065,d,apt?2.42:1.42,.18,.51,'#b9ad98');
   }
   for(let n=0;n<4;n++){
    const top=ground+(y+.5-ground)*(n+1)/4;
    const foot=Math.min(ground,grade(walk,3.02-n*.32))-.18;
    B(walk,(top+foot)/2,3.02-n*.32,apt?2.26:1.5,top-foot,.34,'#948979');
   }
   B(gate,y+.38,.44,apt?5.9:1.68,.23,2.95,'#a29989');
   if(apt){
    B(C,y+3.39,.77,4.98,.25,1.7,steel);
    for(const u of [C-2.4,C+2.4])B(u,y+1.95,1.53,.12,3.02,.12,steel);
    // Street View, March 2025. Unit lettering and temporary rental sign omitted.
    const digits=['111001111100111','111100111001111','111001111001111','111100111001111'];
    digits.forEach((bits,k)=>{
     for(let j=0;j<15;j++)if(bits[j]==='1')
      B(C+.21-k*.14-(j%3)*.032,y+3.46-Math.floor(j/3)*.034,1.63,.033,.035,.018,'#eee4c9');
    });
    const post=C+1.82;
    B(post,y+.66,2,.09,1.18,.1,'#736855');
    B(post,y+1.25,2,.76,1.04,.28,'#a49884');
    for(let col=0;col<2;col++)for(let row=0;row<4;row++){
     const u=post+col*.37-.185,v=y+.875+row*.25;
     B(u,v,2.15,.348,.23,.035,'#d1c4ae');
     B(u,v+.06,2.175,.21,.017,.014,'#564c42');
    }
    function rail(a,c,v){
     B((a+c)/2,v+1,1.58,c-a,.065,.07,steel);
     for(let u=a;u<=c;u+=.156)B(u,v+.5,1.58,.032,1,.035,steel);
    }
    rail(C-2.45,C+2.45,y+3.51);rail(C-2.45,C-.46,y+.5);
    for(let n=0;n<17;n++){
     const u=W-.55-n*(W-C-2.5)/16,v=y+.5+(n+1)*3.01/17;
     B(u,v-.09,.92,.29,.18,1.27,steel);
     B(u,v+.51,1.56,.045,1.03,.05,steel);
     B(u,v+1.02,1.56,.26,.09,.07,steel);
    }
   }else for(let u=2.68;u<W;u+=.16){
    const g=grade(u,3.75);
    B(u,g+.68,3.75,.145,1.4,.08,['#835f47','#966b48','#775442'][Math.floor(u*6.25)%3]);
    for(const v of [.24,1.27])B(u,g+v,3.82,.164,.083,.07,'#513a2a');
   }
   function plant(u,d,H,r){
    const g=grade(u,d),leaf=apt?'#687444':'#334b29';
    const root=g+(apt?.84:0),height=H-(root-g),tree=H>2;
    // Tapered woody limbs in local facade coordinates.
    function limb(a,b,r0,r1){
     const ring=(q,r,k)=>p(q[0]+r*Math.cos(k),q[1],q[2]+r*Math.sin(k));
     for(let k=0;k<5;k++){
      const t=k*Math.PI*.4,s=t+Math.PI*.4;
      kit.quad(ring(a,r0,t),ring(b,r1,t),ring(b,r1,s),ring(a,r0,s),k%2?'#665549':'#786353');
     }
    }
    const trunk=f=>[u+(apt?-1.14:.12)*f,root+height*f,d+.08*Math.sin(f*4)];
    if(tree){
     limb(trunk(0),trunk(.08),.18,.106);
     limb(trunk(.08),trunk(.53),.106,.068);
     limb(trunk(.53),trunk(.94),.068,.019);
    }
    const count=tree?35:12;
    for(let n=0;n<count;n++){
     const angle=n*2.4,f=n/count,base=tree?(apt?.42:.19):.01;
     const t=base+f*(.87-base),[x,v,z]=trunk(t);
     const spread=r*(apt&&tree?.72+.33*Math.sin(f*3.6):1.19-.8*f);
     const tip=[x+Math.cos(angle)*spread*.76,v+height*.08,z+Math.sin(angle)*spread*.76];
     if(tree){
      limb([x,v,z],tip,.034,.011);
      limb(tip,[tip[0]+.22*Math.sin(angle),tip[1]+.24,tip[2]+.21*Math.cos(angle)],.012,.004);
     }
     const colors=apt?['#526039','#77804d','#939455','#697640']:['#284025','#43562b','#597439','#374d29'];
     // Small overlapping sprays around branch tips, with open sky between limbs.
     for(let j=0;j<(tree?13:4);j++){
      const q=j*2.4+angle,dist=r*Math.sqrt(j/14)*.42;
      const X=tip[0]+dist*Math.cos(q),Z=tip[2]+dist*Math.sin(q);
      const V=tip[1]+r*(.16*Math.sin(j*4+n)+.03),R=r*(.13+.05*Math.cos(n+j));
      const edge=k=>p(X+R*Math.cos(k),V+R*.29*Math.sin(3*k+n),Z+R*Math.sin(k));
      for(let m=0;m<4;m++){
       const a=q+m*Math.PI/2,c=a+Math.PI/2;
       kit.tri(edge(a),p(X,V+R*.85,Z),edge(c),colors[(j+n+m)%4]);
       kit.tri(edge(c),p(X,V-R*.6,Z),edge(a),colors[(j+n)%2]);
      }
     }
    }
   }
   if(apt){
    for(const [a,c] of [[.32,C-.53],[C+2,W-.32]]){
     const u=(a+c)/2,g=grade(u,3);
     B(u,g+.38,3.1,c-a,.84,2.25,'#b6a78c');
     B(u,g+.81,3.1,c-a-.28,.06,1.94,'#524332');
     if(a<C)for(let x=a+.4;x<c;x+=.53)plant(x,3.5,1.52,.35);
     else plant(u,3,5.75,1.47);
    }
   }else{
    for(let u=3;u<W;u+=.68)plant(u,4.08,.91,.48);
    for(const [u,h] of [[3.7,6.4],[5.8,8.3],[8.3,5.9]])plant(u,2.24,h,1.66);
   }
  }
  replaceDefault(cell,h,{id:'ellsworth-'+id,height:apt?6.28:6.55,draw,blockedAt});
 });
}
