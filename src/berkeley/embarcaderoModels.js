import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Real metres. One indexed, vertex-coloured mesh per resident work.
// No plant instances, plane textures, frame callbacks or blended passes.
const {sin,cos,abs,PI,min,max,sqrt,hypot}=Math,tau=2*PI,sides=[-1,1];
const mix=(a,b,t)=>a+(b-a)*t;
function foot(g,w,d){
  let y=-.054;
  for(const i of sides)for(const j of sides)y=min(y,g.grade(i*w,j*d)-.05);
  return y;
}

// Tapered, folded sheet-metal pieces with sharp edges and curved sections.
// Each row is a center, half-breadth in the photo plane and half-thickness.
function plate(g,rows,color,shadow){
  let prev;
  for(let i=0;i<rows.length;i++){
    const [x,y,z,w,d]=rows[i],a=rows[max(i-1,0)],b=rows[min(i+1,rows.length-1)];
    const dx=b[0]-a[0],dy=b[1]-a[1],k=w/(hypot(dx,dy)||1);
    const section=[[x+dy*k,y-dx*k,z],[x,y,z+d],[x-dy*k,y+dx*k,z],[x,y,z-d]];
    if(prev)for(let j=0;j<4;j++){
      const l=(j+1)%4;
      g.face([prev[j],prev[l],section[l],section[j]],j===1||j===3?color:shadow);
    }
    if(i===0||i===rows.length-1)g.face(section,shadow);
    prev=section;
  }
}

function crab(g,yaw){
  g.frame(0,0,yaw+PI/6);
  const {block:B,beam:L,oval:O,disk:D}=g;
  const cedar=0x88412d,timber=0x5f3026,rim=0xb5623c,iron=0x443938,
    dark=0x2e2a29,sun=0x716159,rivet=0x94846b;
  const low=foot(g,1.58,1.48);
  g.post(0,0,2.26,.49);
  g.post(0,0,1.977,.79,.49);
  g.post(0,0,.85,2.99,.79);
  D(0,0,low,.16-low,2.144,timber,2.144,6);
  D(0,0,.16,.484,2.036,cedar,2.086,6);
  D(0,0,.644,.035,2.105,rim,2.105,6);
  D(0,0,.679,.014,2.013,0x413328,2.013,6);
  D(0,0,.694,.81,.861,cedar,.861,6);
  D(0,0,1.504,.069,.904,rim,.904,6);
  D(0,0,1.573,.02,.797,timber,.797,6);
  // Six wooden seats, inner pedestal straps and fasteners.
  for(let i=0;i<6;i++){
    const a=(i+.5)*PI/3,s=sin(a),c=cos(a);
    for(let j=0;j<3;j++){
      const r=1.842+j*.117;
      B(s*r,.462,c*r,2.059+.132*j,.046,.109,j===0?cedar:rim,a);
    }
    for(const r of [1.846,2.134])B(r*s,.367,r*c,1.981,.097,.073,timber,a);
    B(.745*s,1.074,.745*c,.832,.038,.021,timber,a);
    const u=sin(i*PI/3),v=cos(i*PI/3);
    B(.849*u,1.119,.849*v,.084,.812,.055,dark,i*PI/3);
    for(const y of [.838,1.436])L([.862*u,y,.862*v],[.899*u,y,.899*v],.017,rivet,.015,5);
  }
  g.frame(0,0,yaw);
  // Rosettes built from pointed leaves. No repeating sphere clusters.
  function bloom(x,y,z,r,n,c,c2){
    const tip=[x,y+r*.57,z];
    for(let j=0;j<n;j++){
      const a=j*tau/n+12*y,b=a+PI/n,s=r*(1+.192*cos(j*11+x));
      g.face([tip,[x+s*sin(a),y+r*.31,z+s*cos(a)],
        [x+.546*r*sin(b),y-.194*r,z+.546*r*cos(b)]],j%2?c:c2);
      g.face([tip,[x+.546*r*sin(b),y-.194*r,z+.546*r*cos(b)],
        [x+.351*r*sin(a+tau/n),y+.162*r,z+.351*r*cos(a+tau/n)]],c2);
    }
  }
  const petals=[0xb92c35,0xf9ecce,0xb42a52,0xe08b23,0x90a745];
  for(let i=0;i<66;i++){
    const a=i*2.39996,r=1.13+.542*(.5+.5*sin(4.033*i));
    const x=sin(a)*r,z=cos(a)*r;
    bloom(x,.702,z,.277,6,0x416432,0x64823a);
    if(i%3!==0)bloom(x,.822,z,.109,5,petals[i%5],petals[(i+1)%5]);
  }
  // Four pairs of jointed legs, including two supports carrying the shell.
  for(const side of sides){
    const leg=(p,c=iron)=>plate(g,p.map(([x,y,z,w,d])=>[x*side,y,z,w,d]),c,dark);
    leg([[.286,2.219,-.193,.112,.093],[.503,1.968,-.191,.126,.083],
      [.493,1.936,-.175,.073,.051],[.576,1.591,-.131,.039,.041]]);
    leg([[.241,2.16,.115,.092,.084],[.391,1.991,.243,.135,.097],
      [.421,1.94,.242,.079,.048],[.462,1.592,.255,.044,.052]],sun);
    leg([[.399,2.371,-.171,.09,.089],[.716,2.392,-.214,.138,.081],
      [.952,2.316,-.256,.077,.077],[.99,2.177,-.216,.086,.058],
      [.939,1.858,-.177,.008,.011]]);
    leg([[.471,2.452,-.082,.087,.074],[.713,2.622,-.148,.127,.074],
      [.925,2.786,-.101,.039,.05],[.999,2.55,-.058,.058,.066],
      [.963,2.169,.061,.007,.013]]);
  }
  // An asymmetric mound of living foliage with burgundy tips.
  const shell=(a,t,r=1)=>{
    const h=r*cos(t)*(1+.039*cos(7*a+5*t)+.046*sin(11*a-t));
    return [.65*h*sin(a),2.432+.49*r*sin(t)-.071*h*sin(a),.528*h*cos(a)];
  };
  g.grid(22,9,(u,v)=>shell(u*tau,PI*(v-.5)),0x446038);
  const leaves=[0x698140,0x6c452e,0x939b4b,0x465732,0x6a3632,0x668442];
  for(let i=0;i<92;i++){
    const a=i*2.39996,t=Math.asin(2*(i+.5)/92-1);
    bloom(...shell(a,t,.968),.124+.034*sin(i*5.8),5,leaves[i%6],leaves[(i+2)%6]);
  }
  for(const side of sides){
    const x=.241*side,z=.414,y=3.011-side*.066;
    L([x*.68,2.648,.196],[x,y-.073,z],.031,dark,.026,6);
    L([x,y-.073,z],[x*1.419,y,z+.027],.026,iron,.029,6);
    O(x*1.418,y,z+.032,.062,.061,.057,sun,0,0,7);
    O(x*1.424,y+.01,z+.077,.036,.036,.016,dark,0,0,6);
  }
  // The west pincer curls high over the planted body. The east claw
  // opens on the lower diagonal. Rivets follow each palm's own axis.
  plate(g,[[-.438,2.564,.169,.077,.078],[-.787,2.694,.142,.123,.093],
    [-1.014,3.038,.122,.101,.076],[-1.143,3.53,.057,.09,.084]],iron,dark);
  plate(g,[[-1.128,3.461,.046,.07,.068],[-.985,3.682,.08,.135,.14],
    [-.833,3.846,.077,.191,.139],[-.621,3.961,.095,.165,.13],
    [-.483,4.001,.08,.111,.088]],iron,dark);
  plate(g,[[-.576,4.009,.071,.111,.084],[-.338,4.08,.048,.075,.062],
    [-.135,4.031,.027,.061,.05],[.067,3.918,-.002,.004,.008]],sun,iron);
  plate(g,[[-.608,3.883,.108,.091,.081],[-.338,3.911,.136,.068,.059],
    [-.128,3.731,.103,.007,.007]],iron,dark);
  plate(g,[[.447,2.287,.155,.081,.062],[.913,2.318,.194,.114,.089],
    [1.127,2.447,.224,.061,.055],[1.233,2.601,.216,.039,.05]],iron,dark);
  plate(g,[[1.16,2.518,.213,.034,.041],[1.35,2.701,.187,.157,.109],
    [1.469,2.983,.172,.181,.146],[1.481,3.163,.168,.127,.104]],iron,dark);
  plate(g,[[1.492,3.149,.172,.083,.063],[1.395,3.305,.187,.127,.064],
    [1.181,3.349,.201,.074,.057],[.855,3.248,.194,.007,.008]],sun,iron);
  plate(g,[[1.391,3.062,.203,.086,.076],[1.23,3.132,.202,.059,.066],
    [.948,3.076,.224,.008,.007]],iron,dark);
  for(let i=0;i<6;i++)for(const j of sides){
    const t=i/5;
    L([-.973+.421*t+.067*j,3.698+.241*t-.082*j,.136],
      [-.973+.421*t+.067*j,3.698+.241*t-.082*j,.214-.04*abs(2*t-1)],.022,sun,.017,5);
    L([1.318+.138*t+.067*j,2.754+.349*t-.04*j,.241],
      [1.318+.138*t+.067*j,2.754+.349*t-.04*j,.305-.041*abs(2*t-1)],.018,rivet,.014,5);
  }
}

// White, triangulated gunwales grow up from the public walk. +Z faces
// inland. The open entry and central walkway are clear on either side
// of a bench whose slats bend upwards into the prow.
function bow(g){
  const {beam:L,block:B}=g,white=0xe6ebe6,frame=0xc5cfce,trim=0x7c898f,
    timber=0x78472c,gold=0xb77842,stain=0x533729;
  const at=(a,b,t)=>[mix(a[0],b[0],t),mix(a[1],b[1],t),mix(a[2],b[2],t)];
  // Concrete lip of the observation deck ends short of the flying stem.
  const deck=[[3.296,1.753],[1.82,1.792],[.09,1.632],[-1.08,1.296],[-1.982,.792],[-2.617,.295]];
  for(let i=1;i<deck.length;i++){
    const [a,w]=deck[i-1],[b,v]=deck[i];
    g.face([[-w,.049,a],[w,.049,a],[v,.049,b],[-v,.049,b]],0xb7b8b0);
    for(const j of sides)g.face([[j*w,.049,a],[j*w,-.12,a],[j*v,-.12,b],[j*v,.049,b]],frame);
    g.contact(0,(a+b)/2,w+v,a-b,.049);
  }
  g.face([[-1.753,-.104,3.296],[1.753,-.104,3.296],[1.753,.049,3.296],[-1.753,.049,3.296]],frame);
  // y, half breadth, stern and stem offsets, number of truss bays at level
  const ribs=[[.108,1.706,3.234,-2.58,6],[1.176,1.799,2.367,-3.172,5],
    [2.356,1.797,1.151,-3.543,4],[3.442,1.587,-.396,-3.734,3],
    [4.52,1.04,-2.079,-3.761,2],[5.4864,.038,-3.788,-3.788,0]];
  for(const side of sides){
    const points=ribs.map(([y,w,a,b,n])=>Array.from({length:n+1},(_,i)=>{
      const t=n?i/n:0;
      return [side*(n?mix(w,.121,Math.pow(t,2.21)):w),y,mix(a,b,t)];
    }));
    for(let i=0;i<points.length;i++){
      const r=points[i];
      for(let j=1;j<r.length;j++){
        const a=r[j-1],b=r[j];
        L(a,b,i===0?.069:.031,i?white:frame,i===0?.069:.031,5);
        if(i===0){
          const p=points[1][min(j-1,4)],q=points[1][min(j,5)];
          const aa=at(a,p,.55),bb=at(b,q,.55),dir=Math.atan2(bb[0]-aa[0],bb[2]-aa[2]);
          g.contact((aa[0]+bb[0])/2,(aa[2]+bb[2])/2,.128,hypot(aa[0]-bb[0],aa[2]-bb[2])+.086,1.184,dir);
        }
        if(i===1){
          const rail=p=>[p[0]*.89,p[1]+.018,p[2]+.074];
          L(rail(a),rail(b),.052,timber,.052,7);
          L(a,rail(a),.029,trim,.029,5);
        }
      }
      if(!i)continue;
      const p=points[i-1];
      for(let j=0;j<r.length;j++){
        L(p[j],r[j],j===0?.044:.027,white,j===0?.044:.027,5);
        L(p[j+1],r[j],.03,j===p.length-2?frame:white,.03,5);
        if(i===1){
          // X-bracing and pins confined below the continuous wooden rail.
          const a=at(p[j+1],r[j],.5);
          L(p[j],a,.02,frame,.019,5);
          if(j+1<r.length)L(a,r[j+1],.019,frame,.019,5);
          L(a,[a[0]+side*.048,a[1],a[2]],.046,white,.041,6);
        }
        if(i===2){
          // Printed triangular panels alternate with clear bays around the
          // hull. Light steel margins stand in for the glass seams.
          const glass=(a,b,c,ink)=>{
            const mid=at(at(a,b,.5),c,.333);
            g.face([a,b,c],ink);
            for(const [u,v]of [[a,b],[b,c],[c,a]])g.face([u,v,at(v,mid,.086),at(u,mid,.086)],0xc5dad6);
          };
          glass(p[j],p[j+1],r[j],j%2?0x789299:0x9aafb0);
          if(j<r.length-1&&j!==1)glass(r[j],r[j+1],p[j+1],j===2?0xa8bcb8:0x879ea3);
          // Silhouette of a waterline, cabin and funnel in the glass.
          const tri=(u,v)=>{const a=at(at(p[j],p[j+1],u),r[j],v);a[0]+=side*.012;return a};
          const shade=j%2?0x485e64:0x5c6d73;
          g.face([tri(.135,.263),tri(.868,.263),tri(.76,.159),tri(.242,.159)],shade);
          g.face([tri(.317,.262),tri(.666,.262),tri(.651,.381),tri(.347,.381)],shade);
          L(tri(.411,.373),tri(.434,.489),.018,shade,.018,4);
        }
      }
    }
  }
  // Rolled bench with individual slats and retaining bands. The narrow
  // floor strip continues beyond the seat before turning skyward.
  B(0,.256,2.275,.586,.413,3.052,0xc6c6bb);
  g.contact(0,2.275,.598,3.052,.477);
  for(const side of sides)
    for(let i=0;i<4;i++)B(.292*side,.13+i*.092,2.275,.041,.083,3.052,i%2?stain:timber);
  for(let i=-4;i<=4;i++){
    const x=i*.064,wood=i%2?timber:gold;
    B(x,.456,2.275,.058,.038,3.052,wood);
    B(x,.069,-.909,.058,.032,3.336,wood);
  }
  for(const z of [1.312,2.568,3.776]){
    B(0,.477,z,.645,.022,.041,trim);
    for(const s of sides)B(.312*s,.271,z,.026,.423,.041,trim);
  }
  const stem=[[.054,-2.411,.312],[.122,-2.745,.296],[.432,-2.977,.246],
    [1.168,-3.18,.192],[2.36,-3.56,.136],[3.442,-3.735,.13],[5.4864,-3.775,.127]];
  g.grid(8,stem.length-1,(u,v)=>{
    const [y,z,r]=stem[Math.round(v*(stem.length-1))];
    return [r*(2*u-1),y,z+.044];
  },stain);
  for(let j=-3;j<=3;j++)for(let i=1;i<stem.length;i++){
    const [y,z,w]=stem[i-1],[h,t,v]=stem[i];
    L([j*w/3.63,y,z],[j*v/3.63,h,t],w*.119,j%2?timber:gold,v*.119,5);
  }
  for(let i=1;i<stem.length;i++){
    const a=stem[i-1],b=stem[i],n=1+Math.floor((b[0]-a[0])/.49);
    for(let j=0;j<n;j++){
      const [h,z,w]=at(a,b,(j+1)/n);
      B(0,h-.013,z,w*2.04,.026,.066,frame);
    }
  }
}

// A narrow public deck joins Herb Caen Way. Its diagonal outer edge
// follows the pier. The last truss bays project over open water.
function pier(g){
  const {frame,face,grade,contact}=g;
  frame(0,0,.733);
  const stops=[[-11.95,-5.86,.73],[-10.71,-5.75,.83],[-9.53,-5.66,.87],
    [-8.32,-6.45,.89],[-.38,-6.65,1.05],[1.54,-6.76,1.08]];
  const surface=.035;
  function edge([x,a,b]){
    const blend=Math.max(0,Math.min(1,(-x-8.32)/3.63));
    return [a,b].map(z=>{
      const land=grade(x,z);
      // Blend only the landward end. Keep the bench on a single plane.
      return [[x,surface+blend*(Math.min(.16,Math.max(-.18,land))+.035-surface),z],
        [x,Math.min(land-.09,-.23),z]];
    });
  }
  let left=edge(stops[0]);
  for(let i=1;i<stops.length;i++){
    const right=edge(stops[i]);
    const [[a],[b]]=left,[[c],[d]]=right;
    face([a,b,d,c],0xb5b6b1);
    for(let j=0;j<2;j++)face([left[j][0],right[j][0],right[j][1],left[j][1]],0x858984);
    const near=Math.max(a[2],c[2]),far=Math.min(b[2],d[2]);
    contact((a[0]+c[0])/2,(near+far)/2,c[0]-a[0],far-near,(a[1]+b[1]+c[1]+d[1])*.25);
    left=right;
  }
  face([left[0][0],left[1][0],left[1][1],left[0][1]],0x949796);
}

export function embarcadero({id,x,z,work,art},ground,{parent},store,offset){
  const draw=id==='embarcadero-5455625122'?crab:
    id==='embarcadero-9571313714'?bow:null;
  if(!draw)return;
  // The street supplies the promenade anchor. Model previews and Journal
  // entries have no street and display the sculpture alone.
  const landing=draw===bow&&art?.view;
  let sample=ground;
  if(landing){
    const datum=ground(...landing)+.021;
    art.viewBase=datum;
    sample=(a,b)=>a===x&&b===z?datum:ground(a,b);
  }
  const g=carvedStone(x,z,sample,store,offset);
  if(landing)pier(g);
  g.frame(0,0,work.yaw);
  draw(g,work.yaw);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:0.665,metalness:0.13
  }));
  const mesh=new T.Mesh(geometry,material);
  geometry.addEventListener('dispose',()=>material.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
