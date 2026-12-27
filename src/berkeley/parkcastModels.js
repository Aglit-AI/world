import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Metres, +Z toward the public approach. Sections and relief share a single
// indexed mesh with the supporting stone and terrain contact at each site.
const {PI,cos,sin,abs,min,max}=Math, tau=2*PI, sides=[-1,1];
// Drawn horizontal sections [x, y, z, semi-width, semi-depth].
function skin(g,c,rows,n=10,shape){
  g.grid(n,rows.length-1,(u,v)=>{
    const i=Math.round(v*(rows.length-1)),[x,y,z,w,d]=rows[i],a=tau*u;
    return shape?shape(a,x,y,z,w,d,i):[x+w*sin(a),y,z+d*cos(a)];
  },c);
}
function seam(g,c,p,r=.012,n=5){
  for(let i=1;i<p.length;i++)g.beam(p[i-1],p[i],p[i-1][3]??r,c,p[i][3]??r,n);
}
// Continuous rings across elbows and knees avoid a stack of joint meshes.
function limb(g,c,p,n=9){
  const sections=[];
  let axis=[1,0,0];
  for(let i=0;i<p.length;i++){
    const a=p[max(i-1,0)],b=p[min(i+1,p.length-1)];
    const tangent=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    let across=new T.Vector3(...axis);
    if(abs(across.dot(tangent))>.985)across.set(0,0,1);
    across.addScaledVector(tangent,-across.dot(tangent)).normalize();
    const front=new T.Vector3().crossVectors(across,tangent);
    axis=across.toArray();
    sections.push([p[i],axis,front.toArray()]);
  }
  g.grid(n,p.length-1,(u,v)=>{
    const [[x,y,z,r,s=r],w,d]=sections[Math.round(v*(p.length-1))],a=tau*u;
    const h=r*sin(a),k=s*cos(a);
    return [x+h*w[0]+k*d[0],y+h*w[1]+k*d[1],z+h*w[2]+k*d[2]];
  },c);
}

function grade(g,w,d){
  let y=-.064;
  for(const s of sides)for(const t of sides)y=min(y,g.grade(w*s,d*t)-.06);
  return y;
}

// The gate piers retain roughly dressed faces and a descending rock ledge.
// The reported installed heights already include the overlap with this ledge.
// The two curving seats turn in opposite directions. These are east/south
// offsets in metres from the separate surveyed piers, independent of yaw.
function seat(g,east){
  g.frame(0,0,0);
  const p=east?[[.52,-.32],[1.26,-1.04],[2.16,-1.96],[2.71,-2.97],
    [3.03,-4.03],[3.36,-5.18],[3.28,-5.82]]:
    [[-.72,-.54],[-1.84,-1.34],[-2.69,-1.94],[-3.29,-2.87],[-3.8,-3.97],[-4.1,-5.14]];
  const end=p.length-1,s=east?1:-1;
  const edge=p.map(([x,z],i)=>{
    const [a,b]=p[max(0,i-1)],[c,d]=p[min(end,i+1)];
    const r=s/Math.hypot(c-a,d-b), nx=(d-b)*r,nz=(a-c)*r;
    const floor=min(g.grade(x,z),g.grade(x+nx*.59,z+nz*.59),0)-.095;
    return (u,h)=>[x+u*nx,h??floor,z+u*nz];
  });
  const warm=east?0xb7a08f:0xa59e8c,stone=0x897f6d;
  const profile=[[-.18,null],[-.18,1.067],[-.149,1.109],[.113,1.109],[.164,1.041],
    [.164,.505],[.586,.505],[.628,.475],[.628,.394],[.472,.36],[.443,null]];
  const colors=[stone,0x9a9481,0xa9a38f,stone,warm,0xafa795,0xb8af99,stone,0x625d50,0x807562];
  for(let i=0;i<end;i++){
    const u=edge[i],v=edge[i+1];
    for(let j=0;j<profile.length-1;j++){
      const a=profile[j],b=profile[j+1];
      g.face([u(...a),u(...b),v(...b),v(...a)],colors[j]);
    }
    g.beam(v(.17,.51),v(.17,1.04),.008,0x6d6659,.008,4);
    const [x,z]=p[i],[a,b]=p[i+1],w=Math.hypot(a-x,b-z),yaw=Math.atan2(z-b,a-x);
    g.contact((x+a)/2,(z+b)/2,w+.06,.35,1.1,yaw);
    g.contact((x+a)/2-.37*s*Math.sin(yaw),(z+b)/2-.37*s*Math.cos(yaw),w+.06,.51,.51,yaw);
    if(!east&&i===2){
      // A small inset metal plaque. The inscription is not legible in the view.
      const r=(t,y,h)=>[(1-t)*u(h,y)[0]+t*v(h,y)[0],y,(1-t)*u(h,y)[2]+t*v(h,y)[2]];
      for(const [a,b,h,c] of [[.24,.131,.185,0x706a5a],[.22,.119,.193,0x4f514c]])
        g.face([r(.5-a,.77-b,h),r(.5+a,.77-b,h),r(.5+a,.77+b,h),r(.5-a,.77+b,h)],c);
      for(const a of [.3,.7])for(const b of [.671,.866])g.beam(r(a,b,.188),r(a,b,.205),.012,0xaa9d80,.012,6);
    }
  }
  const [x,z]=p[end],y=min(-.07,g.grade(x,z)-.06);
  g.disk(x,z,y,1.06-y,.508,stone,.526,11);
  g.disk(x,z,1.06,.181,.526,0x99917e,.402,11);
  g.disk(x,z,1.241,.061,.402,0xaaa18e,.256,11);
  g.post(x,z,.52,1.3);
}

function crag(g,w,d,bear){
  const course=[grade(g,w,d),.13,.46,.77,1.165,1.221,1.66,1.93,2.16,2.32,2.443,2.53,2.589];
  const contour=bear?[1,.988,.966,.988,.976,.97,.985,.949,.882,.808,.729,.601,.335]
    :[1,.98,.962,.927,.962,.967,.971,.926,.839,.708,.612,.452,.29];
  const tone=bear?[0x776f62,0x8a8376,0x91897a,0x8b8579]:[0x756f64,0x847e70,0x988f7f,0x8f877a];
  const n=17;
  let prev;
  for(const [i,y]of course.entries()){
    const ring=Array.from({length:n},(_,j)=>{
      const a=tau*j/n,rough=(sin(j*12.84+i*2.36)+cos(j*5.47-i*3.2))*.026;
      const taper=contour[i]*(.94+rough+.039*sin(a*7+i*.77));
      const u=Math.sign(sin(a))*abs(sin(a))**.78,v=Math.sign(cos(a))*abs(cos(a))**.74;
      return [w*taper*u+.02*sin(i*.84),y+(i===0?0:i===4||i===5?rough*.21:rough)-(i>8?.067*v:0),d*taper*v-.038*(i>8?i-8:0)];
    });
    if(prev)for(let j=0;j<n;j++){
      const k=(j+1)%n,c=tone[(i*13+j*7+Math.floor(3*cos(i+j)))&3];
      g.face([prev[j],prev[k],ring[k]],i===5?0x494841:c);
      g.face([prev[j],ring[k],ring[j]],i===5?0x53514a:j%4===1?tone[2]:c);
    }
    prev=ring;
  }
  for(let j=0;j<n;j++)g.face([prev[j],prev[(j+1)%n],[0,2.586,-.082]],tone[1]);
}
// Wrists and pads settle onto the sloping rock, with separated blunt claws.
function paw(g,x,y,z,r,c,d,L){
  g.oval(x,y,z,r,.061,.087,c,0,.19,8);
  for(let j=-1;j<=1;j++){
    const u=x+j*r*.565,v=z+.047+.016*(1-abs(j));
    g.oval(u,y-.009,v,r*.393,.044,.059,c,0,.3,6);
    g.beam([u,y-.013,v+.047],[u,y-.042,v+.077],.014,L,.004,5);
    if(j!==1)g.beam([u+r*.263,y+.024,v+.013],[u+r*.262,y+.005,v+.049],.004,d,.003,4);
  }
}
// Curved brows, lip lines and tapered teeth around a genuinely open jaw.
// q is individual to each head and includes the sideways turn into the gate.
function snarl(g,q,m,d,l,bear){
  const pale=bear?0xa9b69c:0x9da499;
  const sx=bear?.129:.117;
  for(const t of sides){
    const E=(x,y,z)=>q(t*x,y,z);
    limb(g,l,[[...E(.022,.059,.067),.014],[...E(.068,.069,.058),.02],
      [...E(.101,.06,.031),.016],[...E(.115,.032,.012),.006]],6);
    g.oval(...E(.079,.036,.074),.017,.012,.017,d,0,0,6);
    g.oval(...E(.078,.038,.082),.008,.007,.009,pale,0,0,5);
    seam(g,d,[E(.111,-.016,.029),E(.103,-.029,.079),E(.066,-.038,.151)],.007,5);
    seam(g,l,[E(sx,.033,-.011),E(.109,.014,.04),E(.095,.005,.076),E(.083,-.014,.115)],.012,5);
    g.oval(...E(.029,-.004,.171),.009,.012,.011,d,0,0,6);
    g.beam(E(.061,-.041,.13),E(.053,-.113,.118),.017,pale,.002,7);
    g.beam(E(.047,-.136,.117),E(.045,-.099,.124),.012,l,.002,6);
    for(let i=0;i<2;i++)g.beam(E(.016+i*.017,-.052,.143),E(.016+i*.017,-.069,.141),.009,l,.006,5);
  }
  g.oval(...q(0,-.022,.146),.058,.039,.039,m,0,0,8);
  g.oval(...q(0,-.002,.161),.042,.025,.019,d,0,0,7);
  g.oval(...q(0,-.093,.048),.069,.058,.046,d,0,0,8);
  limb(g,m,[[...q(0,-.031,-.053),.113,.089],[...q(0,-.108,.011),.086,.052],
    [...q(0,-.144,.072),.069,.037],[...q(0,-.147,.114),.055,.022],[...q(0,-.136,.15),0]],9);
  seam(g,l,[q(-.065,-.119,.057),q(-.048,-.127,.124),q(0,-.131,.142),
    q(.048,-.127,.124),q(.065,-.119,.057)],.009,6);
}
function bear(g){
  crag(g,.9144,.6096,true);
  const m=0x687c79,l=0x83968d,d=0x354545;
  // Raised withers, heavy shoulders and a weight-bearing left paw.
  limb(g,m,[[-.696,2.578,-.093,0],[-.592,2.618,-.092,.125,.157],
    [-.377,2.647,-.083,.159,.172],[-.214,2.656,-.075,.169,.181],
    [-.052,2.696,-.028,.189,.209],[.084,2.72,.01,.186,.201],
    [.164,2.712,.076,.156,.158],[.241,2.696,.138,.131,.154],[.281,2.676,.196,.105,.101]],14);
  for(const t of sides){
    limb(g,m,[[-.322,2.686,-.073+t*.105,.091],[-.402,2.658,-.08+t*.136,.107],
      [-.502,2.586,-.09+t*.148,.082],[-.556,2.501,-.094+t*.128,.066],
      [-.661,2.466,-.092+t*.111,.017]],8);
  }
  limb(g,m,[[-.018,2.769,.078,.105],[-.055,2.681,.178,.116],[-.079,2.601,.249,.095],
    [-.042,2.544,.281,.078],[.054,2.485,.308,.061]]);
  paw(g,.067,2.47,.319,.073,m,d,l);
  limb(g,m,[[.059,2.747,-.084,.109],[.112,2.651,-.142,.123],[.258,2.55,-.109,.104],
    [.361,2.486,-.063,.083],[.424,2.391,.001,.073]]);
  paw(g,.444,2.377,.02,.074,m,d,l);
  const q=(x,y,z)=>[.289+x*.743+z*.669,2.655+y-.236*z,.193-.669*x+.743*z];
  limb(g,m,[[...q(0,.005,-.139),.12,.13],[...q(0,.014,-.067),.151,.135],
    [...q(0,.016,-.018),.14,.116],[...q(0,.014,.037),.115,.098],
    [...q(0,.013,.091),.086,.078],[...q(0,-.008,.149),.073,.049],[...q(0,-.016,.17),0]],12);
  for(const t of sides){
    g.oval(...q(t*.131,.063,-.086),.045,.039,.041,m,0,0,7);
    g.oval(...q(t*.144,.068,-.066),.025,.019,.025,d,0,0,6);
    for(let j=0;j<4;j++)seam(g,l,[q(t*(.12-.002*j),.071-.023*j,-.085),
      q(t*.14,.052-.023*j,-.044),q(t*.122,.035-.021*j,-.005)],.005,4);
  }
  snarl(g,q,m,d,l,true);
  for(let i=0;i<4;i++)seam(g,l,[[-.134+i*.054,2.875-.026*i,.075],
    [-.1+i*.054,2.831-.028*i,.128],[-.049+i*.045,2.781-.029*i,.157]],.009,5);
}
function cougar(g){
  crag(g,1.1049,.8128,false);
  const m=0x495550,d=0x2b3635,l=0x6f7b73;
  // The rolled haunches stand above the long descending neck and head.
  limb(g,m,[[.633,2.694,-.219,0],[.547,2.737,-.187,.142,.178],[.413,2.753,-.158,.192,.191],
    [.252,2.726,-.101,.17,.171],[.124,2.694,-.06,.161,.161],[-.015,2.698,.018,.17,.17],
    [-.144,2.68,.087,.183,.164],[-.268,2.635,.159,.164,.148],
    [-.373,2.606,.232,.134,.14],[-.429,2.607,.281,.121,.093]],14);
  limb(g,m,[[.437,2.78,-.041,.144,.168],[.301,2.704,.073,.115,.132],[.288,2.613,.114,.089],
    [.377,2.539,.152,.07],[.478,2.489,.186,.057],[.56,2.464,.197,.012]]);
  limb(g,m,[[.437,2.774,-.284,.129],[.301,2.673,-.322,.116],[.312,2.561,-.314,.073],
    [.441,2.532,-.329,.041],[.515,2.534,-.308,.004]],8);
  limb(g,m,[[-.124,2.749,.158,.103],[-.085,2.674,.259,.093],[-.098,2.559,.316,.071],
    [-.174,2.506,.342,.052]]);
  paw(g,-.185,2.491,.35,.059,m,d,l);
  limb(g,m,[[-.181,2.702,-.011,.11],[-.286,2.624,-.054,.097],[-.394,2.549,.017,.078],
    [-.537,2.48,.102,.053]]);
  paw(g,-.555,2.472,.106,.058,m,d,l);
  const q=(x,y,z)=>[-.433+x*.671-z*.741,2.605+y-.223*z,.265+x*.741+z*.671];
  limb(g,m,[[...q(0,0,-.152),.113,.099],[...q(0,.004,-.079),.129,.139],
    [...q(0,.018,-.005),.131,.122],[...q(0,.011,.061),.112,.093],
    [...q(0,-.009,.113),.092,.058],[...q(0,-.009,.165),.053,.044],[...q(0,-.025,.175),0]],12);
  for(const t of sides){
    const a=q(t*.089,.074,-.045),b=q(t*.161,.094,-.14),c=q(t*.119,.033,-.073),e=q(t*.11,.043,-.136);
    g.face([a,b,c],l);g.face([b,c,e],m);g.face([e,a,b],d);g.face([c,e,a],m);
    for(let i=0;i<5;i++)seam(g,l,[q(t*.122,.075,-.093-i*.023),q(t*.14,.013,-.106-i*.028),
      q(t*.117,-.043,-.135-i*.028)],.005,4);
  }
  snarl(g,q,m,d,l,false);
}
// Semicircular fountain in plan. The back wall lies beyond the relief.
function cooper(g){
  const concrete=0xa9a292,rim=0xc0bdae,edge=0x878577,mortar=0x787366;
  const red=0xb68a6d,pink=0xcda484,sun=0xdcb597,dark=0x8c6753;
  const z0=-.837,bronze=0x5b695d;
  function arc(r,Y,a){return [r*sin(a),Y,z0+r*cos(a)]}
  function sweep(rows){
    for(let j=1;j<rows.length;j++){
      const [r0,y0]=rows[j-1],[r1,y1,c]=rows[j];
      g.grid(32,1,(u,v)=>arc(r0+v*(r1-r0),y0+v*(y1-y0),PI*(u-.5)),c);
    }
  }
  const low=grade(g,1.98,1.143);
  sweep([[1.98,low],[1.98,.096,edge],[1.957,.113,concrete],[1.612,.113,concrete],
    [1.612,.209,edge],[1.593,.228,rim],[1.211,.228,concrete],[1.211,.274,edge],
    [1.185,.291,concrete],[1.174,.438,concrete],[1.202,.462,edge],[1.201,.48,rim],
    [1.171,.4953,rim],[1.027,.4953,rim],[1.013,.474,edge],[1.013,.428,mortar],[0,.428,0x7c674f]]);
  g.block(0,(low+.113)/2,-.99,3.96,.113-low,.306,edge);
  g.block(0,.172,-.99,3.22,.114,.306,concrete);
  g.block(0,.352,-.982,2.393,.255,.305,concrete);
  // Tight scrolls at the two ends of the old seat wall.
  for(const t of sides){
    g.block(t*1.57,.272,-.982,.822,.321,.309,concrete);
    g.block(t*1.561,.438,-.978,.817,.054,.3,rim);
    g.grid(22,1,(u,v)=>{
      const a=u*PI*2.32,r=.152*(1-u*.87)+v*.023;
      return [t*(1.705+r*sin(a)),.267+r*cos(a),-.824];
    },mortar);
    g.beam([t*1.23,.419,-.819],[t*1.708,.419,-.819],.014,mortar,.011,5);
  }
  // A shallow bronze inlay follows the cap. One pair of triangles per stroke.
  const alphabet={I:'02 17 68',N:'60 08 82',M:'60 04 42 28',E:'02 06 34 68',
    O:'02 28 86 60',R:'60 02 25 53 48',Y:'04 24 47',F:'02 06 34',S:'20 03 35 58 86',
    A:'61 18 35',H:'06 28 35',B:'06 02 28 35 68',C:'20 06 68',P:'60 02 25 53'};
  const line='IN MEMORY OF SARAH B. COOPER';
  for(let i=0;i<line.length;i++){
    const a=(i-(line.length-1)/2)*.071;
    if(line[i]==='.')g.block(...arc(1.135,.497,a),.014,.003,.014,bronze);
    for(const pair of (alphabet[line[i]]||'').split(' ')){
      if(!pair)continue;
      const x=(pair[0]%3-1)*.022,y=(Math.floor(pair[0]/3)-1)*.042,
        X=(pair[1]%3-1)*.022,Y=(Math.floor(pair[1]/3)-1)*.042;
      const scale=.0048/Math.hypot(X-x,Y-y),dx=(Y-y)*scale,dy=(x-X)*scale;
      const p=(u,v)=>arc(1.094+v,.4967,a+u/1.094);
      g.face([p(x-dx,y-dy),p(X-dx,Y-dy),p(X+dx,Y+dy),p(x+dx,y+dy)],bronze);
    }
  }
  for(const t of sides)for(let i=0;i<5;i++){
    const a=t*1.126,b=i*tau/5;
    g.face([arc(1.102,.497,a),arc(1.102+.038*cos(b-.35),.497,a+.036*sin(b-.35)),
      arc(1.102+.059*cos(b),.497,a+.056*sin(b)),arc(1.102+.038*cos(b+.35),.497,a+.036*sin(b+.35))],bronze);
  }
  // 50½ × 21 × 14½ in pink sandstone relief. Carved planes, front toward
  // the steps. Side figures occupy the shallow ledge above the old pool.
  g.block(0,1.13665,-1.028,.5334,1.2827,.23,red);
  g.block(0,.568,-.962,.5334,.155,.353,pink);
  g.block(0,.656,-.948,.52,.037,.342,dark);
  for(const r of [.139,.177,.215])g.grid(14,1,(u,v)=>{
    const a=(u-.5)*2.711,r0=r+v*.005;
    return [r0*sin(a),.647-.666*r0*cos(a),-.7844];
  },red);
  const Z=-.903;
  for(const t of sides){
    limb(g,pink,[[.061*t,1.179,Z,.076,.069],[.064*t,1.061,Z,.064,.078],
      [.068*t,.937,Z,.051,.065],[.071*t,.852,Z,.054,.062],[.064*t,.716,Z,.035,.051]],8);
    g.oval(.066*t,.702,Z+.048,.038,.028,.063,sun,0,0,7);
    limb(g,pink,[[.101*t,1.441,Z,.041],[.135*t,1.39,Z,.036],[.143*t,1.268,Z+.016,.029],
      [.156*t,1.216,Z+.017,.027],[.152*t,1.104,Z+.02,.019],[.151*t,1.076,Z+.026,.021]],8);
    g.oval(.151*t,1.062,Z+.029,.022,.041,.026,sun,0,0,6);
  }
  skin(g,pink,[[0,1.113,Z,.132,.07],[0,1.182,Z,.136,.085],[0,1.249,Z,.103,.073],
    [0,1.343,Z,.105,.084],[0,1.437,Z,.133,.074],[0,1.47,Z,.067,.06],
    [0,1.511,Z,.047,.054]],10);
  g.oval(0,1.603,Z-.003,.104,.117,.081,pink,0,0,10);
  // Broad carved fringe and two locks flanking the face.
  for(const t of sides){
    limb(g,red,[[0,1.709,Z+.001,.057,.051],[t*.074,1.676,Z+.003,.058,.076],
      [t*.098,1.601,Z,.042,.073],[t*.099,1.539,Z,.033,.049],[t*.068,1.507,Z,.014]],7);
    g.beam([t*.015,1.627,Z+.081],[t*.069,1.625,Z+.061],.009,red,.005,5);
    g.beam([t*.021,1.606,Z+.076],[t*.061,1.606,Z+.066],.006,dark,.004,5);
  }
  g.beam([0,1.624,Z+.073],[0,1.57,Z+.091],.011,sun,.017,6);
  g.beam([-.027,1.546,Z+.073],[.027,1.546,Z+.073],.006,dark,.006,5);
  // Alert cat to the left, squirrel with an upright tail to the right.
  skin(g,pink,[[-.211,.67,Z+.024,.049,.066],[-.208,.755,Z+.022,.047,.062],
    [-.202,.846,Z+.017,.031,.049],[-.209,.899,Z+.018,.044,.057],[-.209,.927,Z+.016,.025,.038]],8);
  limb(g,red,[[-.172,.673,Z+.076,.014],[-.158,.654,Z+.111,.015],[-.173,.635,Z+.124,.013],
    [-.178,.602,Z+.13,.009],[-.171,.592,Z+.128,.002]],6);
  for(const t of sides){
    g.beam([-.21+t*.023,.906,Z+.038],[-.21+t*.03,.956,Z+.02],.021,sun,.002,5);
    g.oval(-.21+t*.021,.894,Z+.065,.007,.008,.006,dark,0,0,5);
    g.beam([-.208+t*.024,.774,Z+.068],[-.203+t*.022,.672,Z+.085],.012,sun,.014,5);
  }
  g.oval(.197,.736,Z+.028,.048,.067,.058,pink,0,0,7);
  g.oval(.167,.791,Z+.054,.034,.036,.042,sun,0,0,7);
  g.oval(.158,.799,Z+.09,.006,.006,.006,dark,0,0,5);
  limb(g,pink,[[.206,.693,Z,.022],[.239,.739,Z,.026],[.231,.796,Z,.022],
    [.214,.827,Z,.029],[.226,.883,Z,.039],[.231,.906,Z,.003]],8);
}

export function parkcast({id,x,z,work},ground,{parent},store,offset){
  const draw=id==='parkcast-6468753216'?bear:
    id==='parkcast-6468753215'?cougar:id==='parkcast-9270697914'?cooper:null;
  if(!draw)return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  draw(g);
  if(draw!==cooper)seat(g,draw===bear);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:draw===cooper?.84:.67,metalness:draw===cooper?.045:.185
  }));
  const mesh=new T.Mesh(geometry,material);
  geometry.addEventListener('dispose',()=>material.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
