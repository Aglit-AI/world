// Parker Street. OSM contributors, Google aerial and January 2021 Street View.
// 819915279 is blurred: retain the default. For 819915290 the side and back
// openings, heights, porch depth, steps and individual plants are inferred.
import {installed,replaceDefault} from '../outline.js';
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js';

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return;
  const pins=[[2222,2929],[2206,2932],[2202,2905],[2215,2904]]
    .map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span]);
  const hits=[];
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue;
    const ring=h.rim[0];
    const corners=pins.map(([a,b])=>ring.findIndex(([x,z])=>Math.hypot(x-a,z-b)<.85));
    if(corners.every(k=>k>=0)&&new Set(corners).size===4)hits.push({cell,h,ring,corners});
  }
  if(hits.length!==1)return;
  const {cell,h,ring,corners:[right,left]}=hits[0];
  if(installed(h)||h.doors?.length||h.outlets?.length||
    [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
    'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered mappedEntry booked residence reconstruction anchor'.split(' ').some(k=>h[k]))return;
  const n=ring.length,step=(right+1)%n===left?1:-1;
  if((right+step+n)%n!==left)return;
  const sides=ring.map((_,k)=>{
    const [x,z]=ring[(right+k*step+n)%n],[a,b]=ring[(right+(k+1)*step+n)%n];
    const l=Math.hypot(a-x,b-z);
    return {x,z,l,dx:(a-x)/l,dz:(b-z)/l};
  });
  const {x,z,l:w,dx,dz}=sides[0];
  const depth=Math.max(...ring.map(([a,b])=>(b-z)*dx-(a-x)*dz));
  if(w<6||w>9||depth<11||depth>15||sides.some(s=>s.l<.01))return;
  const door=w*.25;
  function blockedAt(a,b){
    const u=Math.abs((a-x)*dx+(b-z)*dz-door),d=(a-x)*dz-(b-z)*dx;
    if(d>-.85&&d<2.45&&Math.abs(u-.87)<.11)return true;
    return sides.some((s,k)=>{
      const t=(a-s.x)*s.dx+(b-s.z)*s.dz;
      return t>=-.09&&t<=s.l+.09&&Math.abs((a-s.x)*s.dz-(b-s.z)*s.dx)<.12&&(k!==0||u>.87);
    });
  }
  function draw(b,kit){
    const {tri,ground}=kit,y=b.base,e=b.eave;
    const trim='#f4efe1',green='#a6b692',roof='#856959',dark='#504743';
    const {band:B,p}=surface(x,z,dx,dz,kit);
    const grade=(a,d)=>{const [X,,Z]=p(a,0,d);return ground(X,Z)};
    sides.forEach(({x,z,l,dx,dz},k)=>{
      const {band:F}=surface(x,z,dx,dz,kit);
      function wall(a,c,lo){
        const mid=(a+c)/2;
        F(mid,(lo+e)/2,0,c-a,e-lo,.16,green);
        for(let t=Math.max(lo,y+.52);t<e-.08;t+=.21)F(mid,t,.084,c-a,.018,.018,'#859777');
        F(mid,e-.09,.1,c-a,.16,.13,trim);
      }
      if(k)wall(0,l,y-.75);
      else{
        wall(0,door-.87,y-.75);wall(door+.87,l,y-.75);wall(door-.87,door+.87,y+2.85);
        for(const s of [-1,1])F(door+s*.87,y+1.32,-.4,.12,3.06,.88,trim);
        F(door,y+2.82,-.4,1.76,.13,.91,'#74533d');
      }
      F(.04,(y+e)/2,.09,.11,e-y,.08,trim);
      function sash(a,t,width){
        F(a,t,.11,width+.17,1.74,.1,trim);
        F(a,t,.17,width,1.54,.04,'#435468');
        F(a,t+.37,.195,width,.7,.018,'#687f93');
        F(a,t,.21,width+.03,.07,.05,trim);
        F(a,t-.86,.18,width+.28,.09,.21,trim);
      }
      if(!k){
        for(const a of [.19,.5,.815])sash(w*a,e-1.55,1.03);
        for(const a of [-.96,0,.96])sash(w*.69+a,y+1.99,a? .68:1.08);
      }else if(l>2){
        const count=Math.ceil(l/3.7);
        for(let q=0;q<count;q++)for(const t of [y+2,e-1.55])sash(l*(q+.5)/count,t,.91);
      }
    });
    function hip(a,d,W,D,t,rise,color){
      const A=p(a-W/2,t,d+D/2),C=p(a+W/2,t,d+D/2),E=p(a+W/2,t,d-D/2),G=p(a-W/2,t,d-D/2);
      const f=p(a,t+rise,d+(D-W)/2),g=p(a,t+rise,d-(D-W)/2);
      tri(A,f,C,color);tri(C,f,E,dark);tri(E,f,g,dark);
      tri(E,g,G,color);tri(G,g,A,color);tri(A,g,f,color);
      B(a,t-.07,d,W,.14,D,trim);
    }
    hip(w/2,-depth/2,w+1.05,depth+.9,e,2.22,roof);
    B(w/2,e+1.12,-1.78,2.51,.96,1.72,trim);
    for(let q=0;q<6;q++)B(w/2,e+.99+q*.081,-.9,1.72,.046,.07,'#685e56');
    hip(w/2,-2.28,3.25,3.36,e+1.63,.68,'#a9835d');
    B(w/2,e+1.49,-.59,3.25,.095,.11,'#65483d');
    B(w/2,e-.19,.48,w+1.04,.12,.11,'#784338');
    for(const s of [-1,1]){
      B(w/2+s*.94,e+1.11,-.87,.12,.76,.17,trim);
      B(door+s*.87,y+2.58,1.41,.45,.13,.42,trim);
    }
    for(let q=0;q<3;q++)for(let r=0;r<2;r++){
      const a=w*.5-1.65-r*.77,d=-depth*.49+q-1;
      const panel=(u,v)=>p(u,e+2.29-(w*.5-u)*4.44/(w+1.05),v);
      const A=panel(a,d),C=panel(a+.73,d),E=panel(a+.73,d-.94),G=panel(a,d-.94);
      tri(A,E,C,'#354254');tri(A,G,E,'#354254');
    }
    B(door,y+2.94,.76,2.94,.18,1.85,'#833f31');
    hip(door,.42,3,3.06,y+3.05,.39,roof);
    for(const s of [-1,1]){
      const a=door+s*.87;
      B(a,y+1.7,1.42,.18,2.49,.18,trim);
      B(a,y+.37,1.42,.33,.95,.34,green);
      B(a,y+2.73,1.42,.34,.16,.33,trim);
      B(a,y+1.23,.73,.09,.1,1.55,trim);
      for(let q=0;q<8;q++)B(a,y+.88,q*.18,.05,.7,.05,trim);
    }
    B(door,y+.21,.38,1.84,.57,2.38,'#998a78');
    for(let q=0;q<4;q++){
      const d=1.71+q*.31,g=grade(door,d),t=g+(y+.49-g)*(4-q)/5;
      B(door,(g+t)/2-.09,d,1.76,Math.max(.1,t-g+.18),.32,'#b7a799');
      for(const s of [-1,1])B(door+s*.87,t+.39,d,.08,.8,.08,trim);
    }
    for(let q=0;q<7;q++){
      const d=2.97+q*.35;
      B(door,grade(door,d),d,1.62,.065,.35,'#c6bfb0');
    }
    B(w*.72,grade(w*.72,2.5),2.5,w*.51,.06,4.55,'#758643');
    for(let q=0;q<14;q++){
      const a=w*.47+(q%5)*.76,d=.65+Math.floor(q/5)*.72+.18*Math.sin(q);
      const t=grade(a,d),H=.5+.35*(1+Math.cos(q*4));
      for(let m=0;m<19;m++){
        const angle=m*2.4,u=a+.42*Math.cos(angle),v=d+.38*Math.sin(angle);
        const tip=p((a+u)/2,t+H*(.76+.23*Math.sin(m)),(d+v)/2);
        tri(p(u-.17,t,v),p(u+.17,t,v+.13),tip,['#566e37','#788747','#405633'][m%3]);
        if(q%4===0)tri(tip,p(u,t+H*.86,v),p(u+.12,t+H*.94,v),'#efdbc0');
      }
    }
  }
  replaceDefault(cell,h,{id:'parker-819915290',height:6.94,draw,blockedAt});
}
