import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Metres. Local +Z is the inscribed face. Faces, folds and leaf relief use
// vertex colours in the same indexed mesh as the body and terrain footing.
const {PI,cos,sin,abs,min,max}=Math, tau=2*PI, sides=[-1,1];
const mix=(a,b,t)=>a+(b-a)*t;
const bronze=[0x58615b,0x343e3c,0x768179],granite=[0xc1bca9,0x99937e,0xd6d0bb];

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
    if(abs(across.dot(tangent))>.985)across.set(0,abs(tangent.z)>.85?1:0,abs(tangent.z)>.85?0:1);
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
function head(g,x,y,z,r,[c,shadow,light],yaw,nod,style){
  const ca=cos(yaw),sa=sin(yaw),cb=cos(nod),sb=sin(nod);
  const at=(a,b,d)=>{
    const h=b*sb+d*cb;
    return [x+r*(a*ca+h*sa),y+r*(b*cb-d*sb),z+r*(h*ca-a*sa)];
  };
  // Broad brow, hollow temples, a taper from cheekbones to chin.
  const rows=[[.32,-1,.44,.29],[.64,-.78,.24,.64],[.78,-.25,.1,.86],
    [.73,.15,.06,.82],[.78,.47,.02,.86],[.64,.8,-.04,.74],[.3,.99,-.08,.48],[0,1,-.1,0]];
  g.grid(11,rows.length-1,(u,v)=>{
    const [w,h,d,k]=rows[Math.round(v*(rows.length-1))];
    return at(w*sin(tau*u),h,d+k*cos(tau*u));
  },c);
  const line=(p,q,t,ink=c,end=t)=>g.beam(at(...p),at(...q),t*r,ink,end*r,5);
  for(const j of sides){
    line([0,.18,.89],[j*.56,.1,.72],.087,c,.045);
    line([j*.15,.009,.896],[j*.48,.005,.786],.041,shadow,.025);
    line([j*.74,-.36,0],[j*.76,.036,-.09],.103,c,.138);
    if(style==='general'){
      line([j*.57,.6,.38],[j*.708,-.21,.27],.125,shadow,.142);
      line([j*.708,-.21,.27],[j*.48,-.56,.65],.15,shadow,.061);
    }
  }
  line([0,.13,.87],[0,-.297,1.057],.055,light,.119);
  line([-.24,-.53,.86],[.24,-.53,.86],.039,shadow,.035);
  if(style==='helmet'){
    // Swept leather brim, central ridge and shield.
    g.grid(18,2,(u,v)=>{
      const t=tau*u,d=cos(t),a=1.22*sin(t)*(1-v*.35);
      return at(a,.42+.15*d-.49*max(0,-d)**3+.08*v,d*1.65*(1-.39*v)-.18);
    },shadow);
    g.grid(14,5,(u,v)=>{
      const k=cos(v*PI/2);
      return at(k*.91*sin(tau*u),.38+.91*sin(v*PI/2),k*1.04*cos(tau*u));
    },c);
    for(const j of sides){
      g.face([at(0,.51,1.14),at(.46*j,.61,1.015),at(0,1.52,.84)],light);
      line([0,1.34,0],[.81*j,.66,-.46],.049,light);
    }
    line([0,1.32,-.61],[0,1.4,.85],.08,c);
  }else{
    g.grid(12,5,(u,v)=>{
      const a=tau*u,l=mix(.18+.58*cos(a)+.055*sin(5*a),PI/2,v);
      return at(.844*cos(l)*sin(a),1.075*sin(l),.987*cos(l)*cos(a)-.065);
    },shadow);
    for(let i=-2;i<=2;i++){
      const a=i*.27;
      line([a,.77-abs(a)*.21,.54],[a+.14,.958-abs(a)*.27,.36],.105,c,.14);
    }
  }
}
function foot(g,x,y,z,w,c,turn=0){
  g.oval(x,y+.077,z+.039,w,.091,w*1.54,c,0,0,8);
  g.block(x,y+.034,z+.052,w*1.8,.051,2.63*w,c,turn);
}
function landing(g,w,d,h,c){
  let y=0;
  for(const s of sides)for(const t of sides)y=min(y,g.grade(s*w/2,t*d/2));
  g.block(0,(h+y-.065)/2,0,w,h-y+.065,d,c);
  g.contact(0,0,w,d,h);
}
function doughboy(g){
  const [c,d,l]=[0x67594c,0x493e38,0x92816b],{block:B,oval:O,beam:L}=g;
  // A single coarse rock with an off-centre crown and a cut plaque face.
  const layout=[[-.13,1.48,1.145,.07],[.22,1.60,1.228,.01],[.8,1.566,1.19,-.02],
    [1.36,1.39,1.126,-.1],[1.81,1.15,.961,-.095],[2.134,.66,.59,-.028],
    [2.268,.384,.38,0],[2.286,0,0,0]];
  const row=layout.map(([y,w,h,x],i)=>Array.from({length:18},(_,j)=>{
    const a=tau*j/18,k=1+.073*sin(3*a+1.9*i)*sin(a*2)+.042*cos(5*a-i);
    const u=x+w*k*sin(a),v=min(1.12,h*k*cos(a));
    return [u,i===0?min(-.13,g.grade(u,v)-.064):y+min(w*.16,.092)*sin(7*a+2*i),v];
  }));
  const tones=[0x94745c,0xb08868,0xcbab85,0xb39576,0xa08267,0xc0a07f];
  for(let i=1;i<row.length;i++)for(let j=0;j<18;j++){
    const k=(j+1)%18,a=row[i-1],b=row[i];
    g.face([a[j],a[k],b[k]],tones[(i+5*j)%6]);
    if(i<row.length-1)g.face([a[j],b[k],b[j]],tones[(3*i+j)%6]);
  }
  g.contact(0,0,2.84,2.12,1.644);
  g.contact(-.04,0,1.74,1.54,2.286);
  B(0,1.101,1.112,.931,1.452,.13,d);
  B(0,1.101,1.18,.873,1.4,.024,l);
  B(0,1.101,1.195,.842,1.36,.014,c);
  for(const s of sides){
    for(const t of sides)O(.386*s,1.101+.637*t,1.211,.017,.017,.01,l,0,0,6);
    for(let i=0;i<16;i++)B(.19*s,1.478-i*.052,1.205,.318-.019*(i%4),.016,.006,d);
  }
  for(const y of [1.679,1.63,1.58,.561,.514])B(0,y,1.205,y===1.679?.49:.67,.021,.006,l);
  B(0,2.278,0,.592,.084,.41,d);
  // Tight puttees, full breeches, open collar and rolled cuffs.
  for(const j of sides){
    foot(g,.082*j,2.302,.012,.076,d,j*.12);
    skin(g,c,[[.08*j,2.36,0,.066,.086],[.089*j,2.6,-.012,.082,.093],
      [.101*j,2.76,-.018,.09,.094],[.095*j,2.89,.016,.067,.078],
      [.099*j,2.91,.01,.093,.084],[.095*j,2.952,.016,.081,.082],
      [.109*j,3.066,.006,.109,.101],[.12*j,3.162,0,.123,.114],
      [.098*j,3.4,-.01,.112,.12],[.089*j,3.51,0,.102,.111]]);
    for(const h of [2.83,2.896,2.94])L([.099*j,h-.012,0],[.099*j,h+.012,.004],.083,d,.089,8);
    seam(g,l,[[.195*j,3.13,.07],[.141*j,3.054,.099],[.064*j,3.018,.089]],.008);
  }
  skin(g,c,[[0,3.295,0,.204,.134],[0,3.49,0,.191,.138],[0,3.536,.003,.209,.14],
    [0,3.63,.009,.187,.147],[0,3.782,0,.239,.145],[0,3.88,-.011,.254,.137],
    [0,3.925,-.008,.173,.107],[0,3.96,0,.072,.076],[0,4.06,.006,.068,.068]],14);
  skin(g,d,[[0,3.49,0,.204,.146],[0,3.536,0,.211,.145]],14);
  B(0,3.51,.15,.079,.041,.014,l);
  head(g,0,4.125,.018,.132,[c,d,l],.19,-.119,'youth');
  for(const j of sides){
    g.face([[.027*j,3.911,.118],[.11*j,3.96,.072],[.145*j,3.87,.147],[.074*j,3.827,.15]],l);
    limb(g,c,[[.156*j,3.855,-.018,.072],[.219*j,3.83,.004,.096],
      [.317*j,3.681,.043,.081],[.356*j,3.639,.087,.08],[.363*j,3.65,.134,.071],
      [.268*j,3.744,.192,.067],[.195*j,3.787,.243,.047]]);
    L([.286*j,3.734,.028],[.321*j,3.683,.064],.091,l,.094,9);
  }
  // Open wreath with overlapping leaves, both hands resting on its upper arcs.
  g.hoop(0,3.704,.215,.159,.033,d,0,0,24);
  for(let i=0;i<28;i++){
    const a=tau*i/28;
    for(const j of sides){
      const b=a+.44*j,r=.161+.024*j;
      const x=r*sin(a),y=3.704+r*cos(a);
      const p=(h,k,z)=>[x+h*cos(b)+k*sin(b),y-h*sin(b)+k*cos(b),z+.225];
      const q=p(0,0,.043);
      const leaf=[p(-.043,0,.007),p(0,.021,.015),p(.059,0,.021),p(0,-.021,.012)];
      for(let k=0;k<4;k++)g.face([leaf[k],leaf[(k+1)%4],q],k%2?l:c);
    }
  }
  for(const j of sides){
    O(.168*j,3.795,.241,.062,.065,.045,c,j*.39,0,8);
    for(let i=0;i<4;i++)L([.182*j,3.758+i*.021,.264],[.12*j,3.789+i*.018,.267],.012,c,.011,5);
  }
}

// Square, tapering courses on the granite pier.
function course(g,y,h,a,b,c){
  const loop=[[-1,1],[1,1],[1,-1],[-1,-1]];
  const rim=(k,H)=>loop.map(([x,z])=>[x*k,H,z*k]);
  const p=rim(a,y),q=rim(b,y+h);
  for(let i=0;i<4;i++){
    const j=(i+1)%4;
    g.face([p[i],p[j],q[j],q[i]],c);
  }
  g.face(q,c);
}
function halleck(g){
  const {oval:O,block:B,beam:L}=g,[c,d,l]=granite;
  const pier=0xb0a58b,side=0x897e65,top=0xc0b496;
  landing(g,1.8288,1.8288,.284,pier);
  course(g,.284,.11,.9144,.72,top);
  B(0,.555,0,1.43,.322,1.43,pier);
  course(g,.716,.048,.724,.731,side);
  course(g,.764,.18,.731,.585,top);
  course(g,.944,.055,.585,.569,pier);
  course(g,.999,1.063,.562,.519,pier);
  B(0,2.155,0,1.044,.186,1.044,side);
  B(0,2.315,0,1.048,.134,1.048,pier);
  B(0,2.463,0,.917,.154,.87,top);
  g.contact(0,0,1.46,1.46,.945);
  g.contact(0,0,1.12,1.12,2.54);
  // Bound laurel frieze. Every face has a rosette, stem and paired leaves.
  for(let i=0;i<4;i++){
    const s=sin(i*PI/2),a=cos(i*PI/2);
    const p=(x,y,z)=>[x*a+z*s,y,z*a-x*s];
    for(const h of [2.066,2.155,2.246])L(p(-.515,h,.522),p(.515,h,.522),.009,top,.009,5);
    for(const j of sides)for(let k=0;k<9;k++)for(const t of sides){
      const x=(.041+.05*k)*j;
      g.face([p(x,2.155,.527),p(x+.046*j,2.163+.032*t,.542),p(x+.071*j,2.155+.077*t,.527),p(x+.02*j,2.155+.051*t,.527)],top);
    }
    for(let j=0;j<7;j++){
      const b=tau*j/7;
      L(p(0,2.155,.544),p(.059*cos(b),2.155+.067*sin(b),.543),.019,top,.012,5);
    }
  }
  // The incised name on the front plane.
  const strokes=[
    [[0,0,0,1],[1,0,1,1],[0,.5,1,.5]],
    [[0,0,.5,1],[.5,1,1,0],[.25,.43,.75,.43]],
    [[0,1,0,0],[0,0,1,0]],[[0,1,0,0],[0,0,1,0]],
    [[0,1,0,0],[0,0,1,0],[0,.5,.8,.5],[0,1,1,1]],
    [[1,1,0,1],[0,1,0,0],[0,0,1,0]],
    [[0,1,0,0],[0,.48,1,1],[.12,.57,1,0]]
  ];
  strokes.forEach((glyph,i)=>{
    const p=(x,y)=>[(i-3.31)*.09+x*.059,1.72+y*.098,.535-y*.004];
    for(const [x,y,u,v] of glyph)L(p(x,y),p(u,v),.005,side,.005,4);
  });
  // Short boots below the long, uneven hem.
  for(const j of sides){
    foot(g,.115*j,2.54,.015,.104,d,j*.13);
    skin(g,c,[[.115*j,2.614,-.018,.089,.105],[.114*j,2.731,-.016,.096,.109],
      [.118*j,2.908,-.024,.1,.106],[.123*j,3.167,-.021,.128,.113],
      [.139*j,3.548,-.014,.126,.142],[.096*j,3.758,-.044,.154,.156]]);
  }
  skin(g,c,[[0,3.542,-.031,.251,.164],[0,3.908,-.038,.221,.164],
    [0,4.193,-.011,.294,.198],[0,4.336,-.018,.333,.185],[0,4.413,-.018,.184,.133],
    [0,4.433,.019,.111,.116],[0,4.585,.022,.09,.107]],14);
  // A swept opening, broad folds gathering at his left forearm and a lifted edge.
  g.grid(34,10,(u,v)=>{
    const a=tau*u-.62,s=sin(a),k=cos(a);
    const r=.315-.041*v+.045*(1-v)*sin(7*a+1.4*v);
    const hem=2.882+.20*(1-u)**5+.154*(1+.61*s)*k+.122*cos(3*a+.31);
    return [r*s-.094*v*v,mix(hem,4.023,v),r*k*.862-.029+.044*v*k];
  },c);
  g.grid(21,14,(u,v)=>{
    const x=mix(-.352,.26,u),a=2.924+.481*(1-u)**2+.036*sin(2*PI*u);
    const curl=.081*cos(u*10)*Math.exp(-3.1*u);
    return [mix(x,-.125+.30*u,v),mix(a,3.989+.053*u,v),
      .279-.028*v-.125*u**5+(.04+.016*(1-v))*sin(5.74*u+v*1.6)+curl];
  },c);
  seam(g,l,[[-.333,3.38,.337],[-.323,3.58,.333],[-.208,3.744,.288],[-.153,3.963,.264]],.013);
  g.grid(15,8,(u,v)=>{
    const a=-PI*(.2+.79*u);
    return [(.42-.11*v)*sin(a),mix(3.689+.095*cos(8*a),4.374,v),.294*cos(a)-.006];
  },c);
  g.face([[-.341,4.338,.06],[-.24,4.378,.132],[.06,4.071,.236],[-.223,4.165,.236]],l);
  for(const j of sides){
    O(.275*j,4.326,-.02,.163,.068,.128,l,-j*.16,0,10);
    for(let k=-4;k<=4;k++){
      const a=.317*k,x=(.261+.138*cos(a))*j,z=-.02+.119*sin(a);
      L([x,4.323,z],[x+.018*j,4.223-.024*cos(a),z+.012*sin(a)],.02,l,.016,6);
    }
    for(let k=0;k<3;k++)O(.115*j,4.294-.095*k,.164,.019,.019,.019,l,0,0,6);
  }
  // His right hand is tucked into the mantle. The left crosses in front.
  limb(g,c,[[-.282,4.284,-.023,.103],[-.289,4.12,.106,.12],
    [-.242,4.012,.143,.111],[-.104,4.037,.211,.088],[.098,4.085,.202,.091]]);
  limb(g,c,[[.302,4.295,-.026,.112],[.312,4.111,.07,.121],[.259,3.985,.14,.114],
    [.12,3.975,.234,.11],[-.036,3.92,.274,.098],[-.105,3.895,.284,.055]]);
  L([-.015,3.932,.276],[-.078,3.909,.287],.106,l,.106,9);
  O(-.147,3.887,.286,.088,.056,.054,c,.4,0,9);
  for(let i=0;i<4;i++)L([-.173,3.9-.013*i,.32],[-.205,3.876-.014*i,.302],.009,d,.008,5);
  g.disk(0,.014,4.398,.076,.143,l,.135,12);
  head(g,0,4.663,.024,.152,granite,.171,-.048,'general');
}

// Patigian’s three figures turn in different directions on the same plinth.
function firemen(g){
  const {oval:O,beam:L,disk:D}=g,[c,d,l]=bronze;
  const pale=0xd6cfc2,stone=0xb7b1a9,edge=0xe4dfd8;
  let floor=0;
  for(let i=0;i<12;i++)floor=min(floor,g.grade(1.18*sin(i*PI/6),1.18*cos(i*PI/6)));
  D(0,0,floor-.09,.565-floor,1.2192,stone,1.2192,28);
  D(0,0,.475,.043,1.2192,edge,1.176,28);
  D(0,0,.518,.093,1.176,pale,1.085,28);
  D(0,0,.611,1.271,1.083,pale,1.054,28);
  D(0,0,1.882,.018,1.054,stone,1.053,28);
  D(0,0,1.9,.2336,1.053,pale,1.045,28);
  g.post(0,0,1.2192,.518);
  g.post(0,0,1.09,2.1336);
  g.post(0,0,.934,4.552);
  // The curved front has separate lines of carved type.
  const spans=[.88,1.19,.94,.48,.61,.45,1.06];
  spans.forEach((w,i)=>{
    const y=1.75-i*.139-(i>3?.082:0),n=Math.round(w/.058);
    for(let k=0;k<n;k++){
      const a=(k-(n-1)/2)*.055,r=1.086-.023*(y-.61),w=k%4===2?.01:.016;
      const p=(dx,dy)=>[r*sin(a+dx),y+dy,r*cos(a+dx)];
      g.face([p(-w,-.026),p(w,-.026),p(w,.026),p(-w,.026)],0xa29c91);
    }
  });
  // The broad bronze hem unites the workers and the rescued figure.
  skin(g,c,[[0,2.132,0,.984,.986],[0,2.197,0,.951,.972],[.018,2.221,.027,.82,.804],
    [.06,2.379,.059,.446,.461],[.019,2.663,.08,.33,.337],[.05,3.2,.03,.34,.274]],20,
    (a,x,y,z,w,h,i)=>[x+w*sin(a),y+(i>1?.044*sin(5*a):0),z+h*cos(a)]);
  // Tall boots, trouser seams and turned-down gaiters.
  function boot(x,z,u,v){
    foot(g,x,2.183,z,.117,d);
    limb(g,c,[[x,2.236,z,.106],[x,2.375,z-.024,.092],[mix(x,u,.6),2.642,mix(z,v,.6),.11],
      [u,2.712,v,.112],[u,2.749,v,.129],[u,2.81,v,.119]]);
    L([u,2.724,v],[u,2.757,v],.136,l,.132,9);
  }
  boot(-.534,.33,-.477,.306);
  boot(-.124,.47,-.16,.429);
  for(const j of sides){
    const a=-.318+.158*j,b=.368+.061*j;
    limb(g,c,[[a,2.747,b,.115],[a+.01*j,2.81,b+.023,.135],[a,2.852,b,.115],
      [a,2.97,b,.15],[-.307+.116*j,3.227,.315,.152],[-.31+.106*j,3.382,.26,.14]]);
    seam(g,l,[[a-.091,2.907,b+.123],[a,2.86,b+.15],[a+.108,2.878,b+.068]],.015);
  }
  skin(g,c,[[-.31,3.185,.304,.22,.171],[-.31,3.434,.278,.249,.169],
    [-.307,3.508,.272,.225,.162],[-.312,3.593,.255,.252,.167],
    [-.316,3.875,.229,.301,.185],[-.329,4.011,.2,.303,.177],
    [-.352,4.085,.19,.169,.135],[-.35,4.186,.17,.095,.092]],14);
  skin(g,d,[[-.31,3.399,.279,.254,.179],[-.31,3.467,.27,.244,.176]],14);
  g.block(-.303,3.438,.456,.105,.069,.021,l);
  for(const j of sides){
    for(let k=0;k<4;k++)O(-.32+j*.142,3.934-k*.114,.396+.011*k,.022,.024,.019,l,0,0,6);
    g.face([[-.347,4.019,.341],[-.343+j*.095,4.101,.301],[-.351+j*.21,4.017,.339],[-.34+j*.101,3.958,.393]],l);
  }
  head(g,-.356,4.24,.186,.153,bronze,-.461,-.315,'helmet');
  // Right arm and two separate raised fingers. The other hand holds a trumpet.
  limb(g,c,[[-.537,3.927,.191,.134],[-.58,4.045,.228,.145],[-.731,4.219,.28,.12],
    [-.832,4.394,.334,.112],[-.895,4.471,.378,.123],[-1.007,4.747,.442,.079],
    [-1.034,4.797,.452,.062],[-1.072,4.938,.465,.054]]);
  L([-1.012,4.72,.43],[-1.045,4.828,.456],.091,l,.085,9);
  O(-1.077,4.967,.464,.079,.111,.057,c,.286,0,8);
  L([-1.079,5.001,.473],[-1.145,5.162,.492],.026,c,.019,7);
  O(-1.145,5.162,.492,.019,.0196,.019,c,0,0,6);
  L([-1.114,5.021,.484],[-1.213,5.083,.523],.023,c,.015,6);
  for(let i=0;i<3;i++)L([-1.053+i*.02,5.018,.433],[-1.048+i*.023,4.969,.521],.018,c,.016,5);
  limb(g,c,[[-.101,3.937,.165,.127],[.022,3.798,.289,.129],[.053,3.57,.378,.113],
    [-.008,3.54,.516,.089],[-.087,3.559,.607,.061]]);
  O(-.094,3.569,.611,.076,.083,.068,c,.275,0,8);
  L([-.165,3.743,.6],[-.066,3.322,.661],.025,l,.047,10);
  L([-.065,3.322,.661],[-.019,3.167,.731],.048,c,.124,12);
  L([-.019,3.167,.731],[-.013,3.154,.735],.127,l,.127,12);
  L([-.013,3.154,.735],[-.011,3.15,.736],.109,d,.109,12);
  seam(g,l,[[-.127,3.623,.633],[-.139,3.398,.68],[-.114,3.217,.701],[-.125,3.123,.717,.028]],.012);
  // The bareheaded rescuer lifts a woman in the folds of a long dress.
  boot(.181,.425,.196,.438);
  boot(.695,.13,.633,.161);
  for(const j of sides)limb(g,c,[[.415+j*.222,2.736,.283-j*.14,.114],
    [.42+.223*j,2.861,.305-j*.144,.134],[.376+.129*j,3.197,.245-j*.076,.156],
    [.36+.118*j,3.411,.226,.151]]);
  skin(g,c,[[.362,3.206,.215,.258,.203],[.363,3.44,.195,.232,.172],
    [.333,3.661,.173,.251,.174],[.329,3.905,.154,.289,.184],
    [.309,4.018,.115,.322,.179],[.324,4.102,.137,.141,.124],[.34,4.175,.117,.108,.104]],14);
  head(g,.334,4.222,.142,.153,bronze,.478,-.082,'wave');
  for(const j of sides){
    g.face([[.353,3.803,.382],[.365+j*.151,4.03,.289],[.364+j*.068,4.09,.269],[.361,3.984,.337]],l);
    O(.336+.063*j,4.031,.306,.078,.04,.04,d,-j*.37,0,8);
  }
  for(let i=0;i<4;i++)O(.369,3.942-i*.108,.348,.021,.021,.019,l,0,0,6);
  // Body rises diagonally to the outer elbow. Model the gathered underside too.
  limb(g,c,[[.194,3.326,.632,.12],[.396,3.347,.635,.193],
    [.631,3.428,.588,.168],[.806,3.556,.505,.16],[.896,3.704,.455,.118],
    [.925,3.749,.435,.074]],12);
  head(g,.947,3.806,.474,.123,[c,d,l],-.62,-1.12,'wave');
  g.grid(24,9,(u,v)=>{
    const a=tau*u,f=sin(6*a+.99*v);
    return [.291+.082*v+(.224+.068*(1-v)*f)*sin(a),mix(2.646+.173*sin(a+.78)+.091*f,3.506,v),
      .674+(.138+.05*f)*cos(a)-.033*v];
  },c);
  for(let i=0;i<4;i++)seam(g,i%2?c:l,[[.307,3.265+.055*i,.801],[.547,3.312+.052*i,.802],
    [.736,3.425+.039*i,.726],[.844,3.562+.034*i,.616]],.016);
  limb(g,c,[[.103,3.944,.14,.126],[.151,3.771,.303,.124],[.184,3.623,.448,.119],
    [.215,3.532,.636,.106],[.297,3.434,.797,.084],[.361,3.375,.832,.045]]);
  O(.386,3.357,.838,.078,.069,.054,c,0,0,8);
  limb(g,c,[[.554,3.982,.101,.145],[.632,3.773,.139,.13],[.781,3.483,.192,.12],
    [.82,3.383,.369,.103],[.757,3.368,.564,.069]]);
  O(.724,3.386,.589,.088,.068,.061,l,0,0,8);
  // Behind them a third firefighter crouches at the nozzle.
  limb(g,d,[[.63,2.305,-.471,.088],[.453,2.564,-.478,.112],[.299,2.821,-.471,.146],
    [.156,3.051,-.44,.179],[.03,3.171,-.424,.175]]);
  foot(g,.639,2.202,-.511,.111,d,.43);
  limb(g,c,[[.023,3.164,-.423,.177],[-.351,2.955,-.538,.145],[-.536,2.752,-.516,.144],
    [-.406,2.406,-.461,.097],[-.398,2.251,-.428,.088]]);
  foot(g,-.427,2.183,-.49,.102,c,-.97);
  limb(g,c,[[.127,2.989,-.381,.183],[-.031,3.213,-.413,.21],[-.229,3.421,-.424,.236],
    [-.47,3.525,-.372,.237],[-.513,3.637,-.376,.113],[-.584,3.707,-.366,.085]],12);
  head(g,-.592,3.78,-.363,.145,bronze,-1.379,-.218,'helmet');
  for(const j of sides){
    limb(g,c,[[-.391,3.515,-.384+j*.143,.114],[-.544,3.291,-.395+j*.18,.117],
      [-.589,3.145,-.403+j*.177,.108],[-.839,3.066+j*.074,-.392+j*.061,.073]]);
    O(-.884,3.067+j*.075,-.408+j*.056,.078,.071,.077,c,0,0,8);
  }
  limb(g,d,[[-.905,3.123,-.405,.054],[-.918,2.739,-.388,.058],[-.859,2.413,-.395,.057],
    [-.679,2.262,-.483,.054],[-.382,2.24,-.773,.06],[.004,2.22,-.892,.059],
    [.593,2.292,-.735,.061],[.828,2.495,-.492,.058],[.902,2.758,-.292,.061],
    [.891,2.921,-.208,.061],[.772,3.025,-.2,.059],[.669,2.997,-.312,.058],
    [.543,2.766,-.494,.057],[.272,2.35,-.534,.058],[.082,2.191,-.65,.06]],8);
  L([-.892,3.063,-.394],[-1.025,3.477,-.464],.067,l,.035,9);
  L([-1.025,3.477,-.464],[-1.031,3.496,-.467],.042,d,.042,9);
}

// Halo · SOFTlab. Ring from OSM way 1503664921, rotations and cell
// tessellation fitted from Alan Tansey's exterior and upward studies.
// No ceiling or central solid. Local +Z points south.
function gradientHalo(site,ground,parent,store,offset){
  const {x,z,work}=site, g=carvedStone(x,z,ground,store,offset);
  const R=(work.width??6.2)/2,H=work.estimatedHeight??6.8;
  const pt=(a,r,y)=>[sin(a)*r,y,cos(a)*r];
  const silver=0xc4d1d4,shadow=0x576879;
  const piers=[50,90,213,314,410].map(d=>d*PI/180);
  const film=carvedStone(x,z,ground,null,null);
  // Standing seams on four separate footings. Extend each shoe into grade.
  for(const a of piers.slice(0,-1)){
    const [u,,v]=pt(a,R-.31,0);
    const lo=min(-.09,g.grade(u,v)-.48);
    g.block(u,(lo+.94)/2,v,.281,(.94-lo)/2,.263,0xb9b1a5,a);
    g.block(u,.956,v,.29,.016,.27,shadow,a);
    g.contact(u,v,.58,.54,.972,a,lo,'smooth');
  }
  const edge=(p,q,r=.012)=>g.beam(p,q,r,shadow,r,5);
  for(let k=0;k<4;k++){
    const start=piers[k],span=piers[k+1]-start;
    const count=[5,15,13,12][k],rise=[.83,2.88,2.52,2.72][k];
    const end=.096/span;
    const knot=i=>i===0?0:i===count?1:end+(1-2*end)*(i-1)/(count-2);
    const bottom=t=>{
      const u=max(0,(min(t,1-t)*span-.096)/(span*.5-.096));
      return .972+rise*Math.sqrt(u*(2-u));
    };
    // Hollow aluminium tubes. A dark recessed seat in each cut end
    // catches the eye from below, leaving the lower rim silver.
    const n=Math.round(span*R/.083);
    for(let i=0;i<n;i++){
      const a=start+span*(i+.5)/n, y=bottom((i+.5)/n);
      const [u,,v]=pt(a,R-.027,0);
      g.beam([u,y,v],[u,H,v],.027,i%4?silver:0xa7bbc9,.027,8);
      g.face(Array.from({length:8},(_,j)=>[u+.026*sin(j*PI/4),y+.006,v+.026*cos(j*PI/4)]),0x344854);
      if(y<.99)g.beam([u,min(-.08,g.grade(u,v)-.18),v],[u,y,v],.027,silver,.027,8);
    }
    // Narrow segmented overhead contacts follow the same arch function.
    for(let i=0;i<count*2;i++){
      const t=(i+.5)/(count*2),a=start+t*span;
      const [u,,v]=pt(a,R-.34,0);
      g.contact(u,v,span*R/(count*2),.68,H,a,bottom(t),'smooth');
    }
    // Piecewise faceted liner. Shared corner coordinates keep the
    // aluminium lattice closed while alternating the folds of the film.
    const rows=10;
    function node(i,j){
      const t=knot(i),lo=bottom(t);
      return pt(start+span*t,R-.39-.095*(j%2),lo+(H-.08-lo)*j/rows);
    }
    for(let i=0;i<count;i++){
      const a=start+span*(knot(i)+knot(i+1))*.5;
      const lip=t=>pt(start+span*t,R-.075,bottom(t));
      const l=lip(knot(i)),r=lip(knot(i+1));
      g.face([l,r,node(i+1,0),node(i,0)],0xaab4ba);
      edge(l,r,.029);
      for(let j=0;j<rows;j++){
        const corners=[node(i,j),node(i+1,j),node(i+1,j+1),node(i,j+1)];
        const center=pt(a,R-.62,corners.reduce((v,p)=>v+p[1],0)/4);
        const mixPoint=(p,t)=>p.map((v,d)=>v+(center[d]-v)*t);
        const inner=corners.map(p=>mixPoint(p,.33));
        const colors=[0x63e2ce,0xfbb644,0xfd8563,0x9182ee,0xd8ea62,0x46bce3];
        for(let m=0;m<4;m++){
          const h=(m+1)%4;
          film.face([corners[m],corners[h],inner[h],inner[m]],colors[(m+i+j*3+k)%6]);
          if(m<2||m===2&&j===rows-1)edge(corners[m],corners[h]);
          edge(inner[m],inner[h],.007);
        }
        film.face(inner,colors[(i*3+j+k)%6]);
      }
    }
  }
  function batch(data,material){
    const geom=new T.BufferGeometry();
    geom.setAttribute('position',new T.Float32BufferAttribute(data.vertices,3));
    geom.setAttribute('color',new T.Float32BufferAttribute(data.rgb,3));
    geom.setIndex(data.indices);geom.computeVertexNormals();
    const mesh=new T.Mesh(geom,material);
    mesh.name=work.name;mesh.position.set(x,g.base,z);
    mesh.receiveShadow=true;mesh.castShadow=data===g;
    geom.addEventListener('dispose',()=>material.dispose());
    parent.add(mesh);
  }
  batch(g,reliefFinish(new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.38,metalness:.34})));
  const acrylic=new T.MeshPhysicalMaterial({side:T.DoubleSide,vertexColors:true,
    roughness:.17,transparent:true,opacity:.74,depthWrite:false,
    iridescence:1,iridescenceIOR:1.42,iridescenceThicknessRange:[150,530]});
  // Procedural optical film texture changes with gaze and panel orientation.
  acrylic.onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`
      #include <color_fragment>
      float phase=abs(dot(normalize(vNormal),normalize(vViewPosition)));
      vec3 spectral=.53+.47*cos(phase*13.+vec3(0.,2.09,4.19));
      diffuseColor.rgb=mix(diffuseColor.rgb,spectral,.44);
    `);
  };
  batch(film,acrylic);
}

export function bayshore({id,x,z,work},ground,{parent},store,offset){
  if(id==='bayshore-halo-google')return gradientHalo({x,z,work},ground,parent,store,offset);
  const draw=id==='bayshore-10098615543'?doughboy:
    id==='bayshore-6550507509'?halleck:id==='bayshore-411276940'?firemen:null;
  if(!draw)return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  draw(g);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const isStone=draw===halleck;
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:isStone ? .85 : .62,metalness:isStone ? .035 : .15
  }));
  const mesh=new T.Mesh(geometry,material);
  geometry.addEventListener('dispose',()=>material.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
