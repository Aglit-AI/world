import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// +x follows each horse toward the tail. +z is the principal viewing side.
// Each authored installation is a single indexed mesh in its resident tile.
const {sin,cos,PI}=Math, tau=2*PI, sides=[-1,1];
const bronze=0x515a53,shade=0x303934,glint=0x788075,stone=0xc5c1b8;
const mix=(x,y,t)=>x+(y-x)*t;
function strand(g,pts,c,n=7){
  for(let i=1;i<pts.length;i++)g.beam(pts[i-1],pts[i],pts[i-1][3],c,pts[i][3],n);
}
// Cross-sections at explicitly drawn stations. The fourth radius spans
// either x or y, the fifth always gives the half depth.
function sections(g,rows,c,across=false,n=14){
  g.grid(n,rows.length-1,(s,t)=>{
    const [x,y,z,r,d]=rows[Math.round(t*(rows.length-1))],a=tau*s;
    return across?[x,y+r*sin(a),z+d*cos(a)]:[x+r*sin(a),y,z+d*cos(a)];
  },c);
}
function billow(g,rows,c,amp){
  g.grid(16,rows.length-1,(u,v)=>{
    const [a,b]=rows[Math.round(v*(rows.length-1))];
    return [mix(a[0],b[0],u),mix(a[1],b[1],u),mix(a[2],b[2],u)+amp*sin(5*PI*u)*sin(PI*u)];
  },c);
}
function marconi(g){
  const {oval,block,grid,face,beam,contact}=g;
  const pale=0xc8c3b9, edge=0xe0dbd2, dark=0x615e57;
  // Rounded front edge, curved returns and the arched central tablet.
  block(0,-.045,0,2.4384,.18,1.15,stone);
  block(0,.222,.1,1.892,.37,.75,pale);
  block(0,.426,.091,1.914,.12,.794,edge);
  beam([-.95,.423,.477],[.95,.423,.477],.066,edge,.066,14);
  block(0,.469,-.322,.954,.871,.38,pale);
  contact(0,.1,1.91,.89,.486);
  for(const j of sides){
    const p=t=>[j*(.454+.765*(1-cos(t*PI/2))),-.297+.776*sin(t*PI/2)];
    const h=t=>.839+.39*(1-t)**4;
    for(const band of [0,1,2])grid(16,1,(u,v)=>{
      const [x,z]=p(u),off=band===2?v:band;
      return [x-j*.22*off,band===2?h(u):mix(.035,h(u),v),z+.17*off*(1-u)];
    },band===2?edge:pale);
    block(j*1.105,.429,.422,.225,.823,.123,pale);
    contact(j*1.104,.035,.232,.895,.842);
  }
  // Nested curved arch courses and recessed corners at the foot of the panel.
  function arch(w,bottom,y,rise,z,d,c){
    const row=u=>y+rise*(1-(u*2-1)**2);
    const p=(u,v,s)=>[(2*u-1)*w,mix(bottom,row(u),v),z-d*s];
    for(const s of [0,1])grid(26,1,(u,v)=>p(u,v,s),c);
    grid(26,1,(u,v)=>p(u,1,v),c);
    for(const t of [0,1])grid(1,1,(u,v)=>p(t,u,v),c);
  }
  arch(.476,.746,2.207,.2314,-.108,.369,pale);
  arch(.418,.794,2.143,.169,-.074,.042,edge);
  for(const j of sides)block(j*.318,.775,-.09,.20,.066,.032,edge);
  block(0,1.129,-.077,.828,.007,.012,dark);
  contact(0,-.299,.952,.443,2.4384);
  // Bronze roundel. Hairline, pronounced nose, ear and collar are separate reliefs.
  const cy=1.764;
  beam([0,cy,-.085],[0,cy,-.049],.348,shade,.344,44);
  beam([0,cy,-.05],[0,cy,-.037],.332,bronze,.332,44);
  oval(.044,1.846,-.03,.124,.141,.057,shade,0,0,14);
  oval(-.012,1.793,-.001,.098,.118,.048,bronze,-.13,0,14);
  oval(-.054,1.713,.008,.044,.04,.031,bronze,0,0,9);
  face([[-.097,1.816,.021],[-.141,1.765,.029],[-.077,1.764,.04]],glint);
  oval(-.082,1.811,.032,.018,.008,.008,shade);
  oval(.048,1.8,.025,.026,.041,.012,glint,-.32,0,9);
  oval(.049,1.8,.031,.018,.027,.01,bronze,-.32,0,8);
  beam([-.1,1.742,.022],[-.068,1.743,.04],.004,shade);
  face([[-.151,1.538,-.019],[-.067,1.681,.012],[.083,1.745,.015],[.205,1.56,-.022],[.071,1.493,-.025],[-.07,1.499,-.025]],shade);
  face([[-.119,1.535,-.002],[.089,1.719,.02],[.121,1.675,.018]],glint);
  face([[-.105,1.525,.001],[.116,1.675,.018],[.076,1.615,.018]],bronze);
  // Stroke lettering follows the rim from lower left to lower right.
  const letters={G:'300004343222',U:'000313233330',L:'000434',I:'1014',E:'30000434 0222',M:'0400123034',O:'0004343000',A:'04102034 0323',R:'0400302202 1234',C:'30000434',N:'04003430'};
  const title='GUGLIELMO MARCONI';
  for(let i=0;i<title.length;i++){
    const a=(i-8)*.247;
    for(const path of (letters[title[i]]||'').split(' ')){
      let last;
      for(let m=0;m<path.length;m+=2){
        const r=.317-Number(path[m+1])*.009, t=a+(Number(path[m])-1.5)*.031;
        const point=[r*sin(t),cy+r*cos(t),-.035];
        if(last)beam(last,point,.0038,glint,.0038,4);
        last=point;
      }
    }
  }
  for(const [mid,w,z] of [[1.17,.58,-.071],[1.075,.64,-.071],[.987,.174,-.071],[.29,.29,.478],[.226,.53,.478],[.155,.74,.478],[.102,.98,.478]]){
    for(let i=0;i<7;i++)block((i-3)*w/7,mid,z,w*.119,.011,.009,dark);
  }
}

function head(g,x,y,z,s,profile=false){
  // The volunteers face out of the group. Anza looks over the bridle.
  function o(a,b,d,r,h,w,c){
    g.oval(x+s*(profile?-d:a),y+s*b,z+s*(profile?a:d),s*(profile?w:r),s*h,s*(profile?r:w),c,0,0,9);
  }
  o(0,.012,0,.135,.173,.152,bronze);
  o(0,-.081,.04,.107,.105,.107,bronze);
  o(0,.109,-.029,.143,.103,.149,shade);
  for(const j of sides){
    o(.127*j,-.003,0,.024,.043,.036,glint);
    o(.053*j,.012,.137,.035,.012,.014,shade);
    o(.054*j,.037,.138,.044,.013,.017,glint);
  }
  o(0,-.024,.149,.024,.052,.029,glint);
  o(0,-.086,.143,.044,.007,.008,shade);
}
function bridle(g,x,y,z,s){
  const p=(a,b,d,r)=>[x+a*s,y+b*s,z+d*s,r*s];
  g.oval(x,y,z,.281*s,.365*s,.216*s,bronze,.44,0,14);
  g.oval(x+.092*s,y-.048*s,z,.245*s,.243*s,.234*s,bronze);
  g.oval(x-.088*s,y-.289*s,z,.168*s,.313*s,.163*s,bronze,.214);
  g.oval(x-.151*s,y-.509*s,z,.159*s,.142*s,.176*s,shade,0,0,11);
  for(const j of sides){
    const e=j*.179;
    g.oval(x-.209*s,y-.517*s,z+.121*s*j,.052*s,.041*s,.045*s,bronze,.15,0,8);
    strand(g,[p(-.08,.235,e*.58,.083),p(-.157,.485,e*.93,0)],glint);
    g.oval(x-.181*s,y+.032*s,z+e*s,.043*s,.026*s,.026*s,shade,.2,0,8);
    strand(g,[p(.122,.277,e*.82,.019),p(.156,-.121,e*1.31,.02),p(-.019,-.444,e,.022),p(-.231,-.369,e*.78,.021),p(-.285,-.357,0,.019)],glint);
  }
}

function anza(g){
  const {block,contact,oval,beam,grid}=g;
  // Concrete plinth narrows toward a raised bronze footing. Plaque faces
  // the outside of the return in the path, opposite the draped side.
  const h=2.1336;
  for(const j of sides){
    grid(1,1,(u,v)=>[(2*u-1)*mix(1.8288,1.58,v),mix(-.17,h,v),j*mix(.8382,.708,v)],stone);
    grid(1,1,(u,v)=>[j*mix(1.8288,1.58,v),mix(-.17,h,v),(2*u-1)*mix(.8382,.708,v)],stone);
  }
  block(0,h-.025,0,3.176,.05,1.422,stone);
  block(0,1.075,-.787,.885,1.204,.068,shade,0,0,.057);
  for(const j of sides)for(const k of sides)block(j*.414,1.08+.561*k,-.812+.033*k,.113,.128,.044,bronze);
  for(let i=0;i<13;i++)block(0,1.554-.078*i,-.798-.0041*i,i===0?.57:.737,.012,.011,glint);
  contact(0,0,3.6576,1.6764,h);
  block(0,h+.039,0,2.94,.078,1.18,shade);
  contact(0,0,2.94,1.18,h+.078);
  // Collected gait with one foreleg folded. The planted rear feet are
  // staggered, and the curled tail doubles back just above the near hock.
  sections(g,[[-1.04,3.56,0,.04,.05],[-.887,3.58,0,.348,.361],[-.554,3.621,0,.464,.439],[-.03,3.592,0,.502,.483],[.51,3.576,0,.437,.408],[.936,3.552,0,.465,.452],[1.222,3.558,0,.399,.354],[1.375,3.584,0,.218,.147],[1.408,3.59,0,0,0]],bronze,true,18);
  for(const j of sides){
    const z=.246*j,k=j>0?0:.271;
    oval(.947,3.49,z,.42,.496,.237,bronze,-.45);
    strand(g,[[.765,3.365,z,.23],[.849+k,2.915,z,.103],[.456+k,2.69,z,.089],[.347+k,2.323,z,.069]],bronze,10);
    oval(.855+k,2.923,z,.13,.151,.115,bronze);
    oval(.29+k,2.265,z,.14,.081,.094,shade,.139);
    oval(-.603,3.586,z,.307,.408,.228,bronze,-.328);
  }
  strand(g,[[-.598,3.58,.25,.191],[-.761,2.968,.253,.113],[-1.018,2.393,.25,.071]],bronze,11);
  oval(-1.089,2.293,.25,.147,.098,.091,shade,.45);
  strand(g,[[-.682,3.437,-.27,.17],[-1.164,3.352,-.27,.103],[-1.278,3.259,-.259,.068],[-1.292,2.901,-.256,.054],[-1.214,2.718,-.256,.073]],bronze,10);
  oval(-1.186,2.658,-.259,.07,.151,.084,shade,.36);
  for(let k=-2;k<=2;k++){
    const z=k*.068;
    strand(g,[[1.205,3.785,z,.088],[1.57,3.67,z,.103],[1.704,3.324+z,z,.103],[1.541,2.978+z,z,.089],[1.341,2.827+z,z,.076],[.963,2.816+z,.206+z,.012]],k%2?shade:bronze);
  }
  sections(g,[[-.687,3.624,0,.341,.36],[-.789,4.085,0,.475,.36],[-.971,4.367,0,.428,.27],[-1.152,4.503,0,.228,.212],[-1.164,4.565,0,0,0]],bronze);
  bridle(g,-1.319,4.133,0,.89);
  for(let i=0;i<9;i++){
    const x=-1.225+i*.079,y=4.527+.065*sin(i*.49)-.286*(i/8)**2;
    strand(g,[[x,y,0,.077],[x+.084,y-.086,.167,.082],[x+.11,y-.209,.241,.067],[x+.18,y-.295,.277,.006]],i%2?shade:bronze);
  }
  // Mantle, scabbard, square saddle cloth, and metal stirrups.
  block(.133,3.911,0,1.046,.455,.961,shade,0,.028);
  for(const j of sides){
    const z=.503*j;
    block(.133,3.706,.481*j,1.036,.022,.039,glint,0,.028);
    strand(g,[[.085,4.236,.205*j,.159],[-.196,4.047,z,.123],[-.135,3.476,z,.082]],bronze,11);
    oval(-.192,4.048,z,.143,.146,.132,bronze);
    oval(-.19,3.442,z,.168,.071,.105,shade,.04);
    strand(g,[[-.149,3.71,z,.016],[-.231,3.395,z*1.16,.017],[-.06,3.38,z*1.12,.017]],glint);
    strand(g,[[-1.337,3.74,j*.168,.019],[-.683,4.183,j*.292,.017],[-.176,4.743,j*.251,.024]],glint);
  }
  sections(g,[[.081,4.018,0,.29,.292],[.102,4.365,0,.16,.213],[.108,4.846,0,.194,.289],[.094,5.011,0,.161,.224],[.055,5.074,0,.101,.13]],bronze);
  head(g,.06,5.152,0,.905,true);
  oval(-.038,5.022,0,.076,.094,.083,shade);
  oval(.047,5.307,0,.344,.046,.337,glint,-.094);
  g.disk(.051,0,5.291,.1954,.179,bronze,.112,18);
  strand(g,[[.117,5.391,.068,.059],[.323,5.337,.127,.058],[.491,5.22,.138,.032]],bronze);
  strand(g,[[.065,4.866,.241,.096],[-.033,4.652,.343,.097],[-.228,4.733,.263,.068]],bronze);
  strand(g,[[.112,4.881,-.242,.099],[.389,4.532,-.39,.092],[.898,4.078,-.366,.052]],bronze);
  oval(-.212,4.745,.254,.075,.063,.081,glint);
  billow(g,[[[.113,5.025,.161],[.239,4.958,-.082]],[[-.252,4.767,.36],[.452,4.579,-.179]],[[-.186,4.433,.414],[.611,4.156,-.136]],[[.269,3.987,.517],[.923,4.04,.064]],[[.719,3.873,.418],[1.178,4.048,.123]]],bronze,.096);
  strand(g,[[-.313,4.394,.511,.029],[-.092,4.219,.547,.044],[.86,3.312,.53,.022]],glint);
  beam([-.215,4.102,.552],[.014,4.329,.552],.024,glint);
  g.post(0,0,.84,4.146,2.21);
}

function volunteers(g,yaw){
  const {block,contact,oval,beam,grid,face}=g;
  const granite=0xb5b0a5;
  // Long granite pier with rounded ends and a squared centre bay.
  function pier(y,h,l,w,c){
    const a=(l-w)/2;
    block(0,y+h/2,0,2*a,h,w,c);
    for(const j of sides)g.disk(j*a,0,y,h,w/2,c,w/2,24);
    block(0,y+h/2,0,l*.51,h,w+.135,c);
  }
  pier(-.16,.4394,6.1976,3.5226,stone);
  pier(.2794,.276,4.986,2.718,granite);
  pier(.55,.164,4.765,2.52,stone);
  pier(.704,1.842,4.5212,2.3034,stone);
  pier(2.365,.055,4.56,2.342,granite);
  pier(2.551,.129,4.726,2.46,granite);
  pier(2.676,.151,4.861,2.637,stone);
  pier(2.822,.226,4.524,2.328,stone);
  for(const j of sides){
    for(let i=-10;i<=10;i++)block(.114*i,2.564,j*1.306,.058,.109,.063,granite);
    // Leaf sprays on the rounded ends curl around the recessed shield.
    for(let t=0;t<7;t++){
      const a=t*.22;
      const x=j*(2.056+.172*sin(a));
      oval(x,1.098+t*.137,.63+.185*cos(a),.057,.141,.06,granite,0,.56,8);
      oval(x,1.098+t*.137,-.63-.185*cos(a),.057,.141,.06,granite,0,-.56,8);
    }
    const profile=[[-.632,2.042],[-.56,1.57],[-.361,1.244],[0,1.051],[.361,1.244],[.56,1.57],[.632,2.042],[0,2.207],[-.632,2.042]];
    for(let i=1;i<profile.length;i++){
      const p=([z,y])=>[j*(2.333-.319*z*z),y,z];
      face([[j*2.353,1.698,0],p(profile[i-1]),p(profile[i])],granite);
      beam(p(profile[i-1]),p(profile[i]),.043,stone,.043,7);
    }
    for(let k=-2;k<=2;k++)oval(j*(2.36-.014*k*k),1.803+.022*k*k,.178*k,.022,.058,.044,stone,0,0,7);
    oval(j*2.259,2.22,0,.07,.111,.092,granite);
    for(let i=0;i<5;i++)block(0,1.39+.096*i,j*1.222,[.84,1.25,1.66,1.07,.88][i],.018,.012,granite);
  }
  contact(0,0,4.63,2.46,3.048);
  contact(0,0,2.97,3.6576,.2794);
  for(const j of sides)g.post(j*1.337,0,1.7613,.2794);
  oval(0,3.096,0,2.186,.238,1.172,shade,0,0,22);
  const bronzeStart=g.vertices.length;
  // Cannon and figure falling back over its breech.
  beam([-1.794,3.326,-.49],[1.643,3.261,-.49],.182,bronze,.107,14);
  beam([-1.824,3.326,-.49],[-1.72,3.326,-.49],.128,shade,.118,12);
  oval(-.789,3.458,-.164,.688,.25,.327,bronze,.099);
  oval(-1.298,3.463,-.006,.278,.206,.346,bronze,.184);
  head(g,-1.549,3.418,.131,.934);
  for(const j of sides){
    strand(g,[[-.202,3.449,-.22,.139],[.341,3.597,j*.175,.124],[.943,3.328,j*.292,.077]],bronze);
    oval(.974,3.344,j*.292,.164,.074,.078,shade);
  }
  strand(g,[[-1.273,3.54,.191,.103],[-.923,3.327,.414,.102],[-1.387,3.399,.337,.063]],bronze);
  strand(g,[[-1.207,3.577,-.338,.111],[-1.03,3.994,-.28,.102],[-.874,4.396,-.177,.055]],bronze);
  strand(g,[[-.35,3.956,-.147,.068],[-.881,4.398,-.154,.041],[-1.531,4.984,-.149,.018]],shade);
  oval(-.879,4.406,-.151,.075,.08,.083,glint);
  // Upright volunteer in belted tunic and gaiters, sword arm beside the hip.
  for(const j of sides){
    const x=.272+j*.16;
    strand(g,[[x,4.185,.815,.137],[x+.084*j,3.769,.881,.112],[x+j*.223,3.263,.865,.074]],bronze,10);
    oval(x+j*.219,3.256,.927,.084,.076,.181,shade);
    for(let k=0;k<5;k++)oval(x+j*(.186-.017*k),3.361+.065*k,.864,.083,.019,.095,shade,0,0,8);
  }
  sections(g,[[.268,4.122,.799,.317,.192],[.259,4.431,.79,.242,.161],[.239,4.882,.793,.331,.189],[.25,4.99,.8,.262,.15],[.231,5.046,.806,.101,.093]],bronze);
  oval(.26,4.374,.795,.282,.055,.191,shade);
  block(.245,4.373,.985,.117,.062,.024,glint);
  for(let i=0;i<5;i++)oval(.259,4.465+.092*i,.985,.017,.018,.013,glint,0,0,7);
  head(g,.217,5.181,.841,1);
  strand(g,[[-.033,4.875,.829,.115],[-.184,4.545,.861,.101],[-.55,4.399,1.008,.063]],bronze);
  strand(g,[[.491,4.865,.822,.115],[.668,4.485,.857,.094],[.775,4.324,1.009,.063]],bronze);
  for(const j of [-.541,.775])oval(j,j<0?4.386:4.314,1.027,.074,.083,.079,glint);
  beam([-.535,4.421,1.016],[-.752,4.552,1.154],.033,shade,.026);
  beam([.713,4.51,1.025],[1.068,3.572,1.118],.029,shade,.014);
  beam([.625,4.388,1.023],[.891,4.445,1.023],.021,glint);
  // Pegasus, both forelegs clear of the infantry, the wings swept back.
  sections(g,[[-1.141,5.30,-.112,0,0],[-1.02,5.214,-.104,.263,.309],[-.674,5.061,-.127,.467,.487],[-.124,4.917,-.153,.441,.442],[.585,4.68,-.126,.488,.497],[.956,4.642,-.11,.312,.338],[1.059,4.679,-.132,0,0]],bronze,true,16);
  for(const j of sides){
    const z=-.142+j*.236;
    strand(g,[[.634,4.692,z,.235],[.49,4.228,z,.164],[.79+.091*j,3.947,z,.101],[.573+.214*j,3.322,z,.07]],bronze,11);
    oval(.557+.214*j,3.297,z,.14,.093,.108,shade);
    const knee=j>0?-1.55:-1.197;
    strand(g,[[-.754,5.362,z,.158],[-.969,5.125,z,.139],[knee,5.373,z,.118],[j>0?-2.105:-1.305,5.279-.143*(1-j),z,.068]],bronze,10);
    oval(j>0?-2.186:-1.237,j>0?5.235:4.976,z,.142,.08,.088,shade,j*.414);
    // Each feather runs from the ridge through a midrib into a tapered tip.
    for(let i=0;i<=10;i++){
      const t=i/10;
      const root=[-.525+.591*t,5.543-.561*t,-.145+j*(.324+.059*t),.09];
      const bend=[.424+.45*t,5.794-.553*t,-.127+j*(1.189-.537*t),.12];
      const tip=[3.2512-.871*t,4.839-.173*t,-.109+j*(1.178-.369*t),0];
      // Broad, folded vanes on either side of the raised central rib.
      const shoulder=[mix(bend[0],tip[0],.79),mix(bend[1],tip[1],.79)+.045,mix(bend[2],tip[2],.79),.058];
      const blade=[root,bend,shoulder,tip];
      g.grid(2,3,(u,v)=>{
        const [x,y,z,r]=blade[Math.round(v*3)];
        return [x,y+(u-.5)*1.65*r,z+(1-Math.abs(2*u-1))*.42*r*j];
      },i%2?bronze:shade);
    }
  }
  strand(g,[[.766,4.835,-.143,.085],[1.274,4.827,-.16,.119],[1.561,4.63,-.133,.135],[1.413,4.363,-.139,.111],[1.207,4.125,-.121,.021]],bronze,9);
  sections(g,[[-.681,5.144,-.1,.42,.398],[-.766,5.467,-.109,.391,.304],[-.822,5.921,-.088,.308,.226],[-.988,6.165,-.081,.156,.178],[-1.046,6.195,-.067,0,0]],bronze);
  bridle(g,-1.082,5.946,-.069,.932);
  for(let i=0;i<6;i++)strand(g,[[-.985+.07*i,6.089-.065*i,-.081,.084],[-.779+.071*i,6.303-.089*i,.027,.069],[-.625+.097*i,6.262-.085*i,.071,0]],glint);
  // Bellona, a flaring crested helmet, outstretched blade and eagle standard.
  sections(g,[[.134,5.145,-.119,.332,.373],[.182,5.631,-.119,.236,.278],[.068,5.98,-.133,.18,.198],[.008,6.376,-.098,.225,.286],[-.053,6.458,-.107,.132,.127]],bronze);
  for(const j of sides)strand(g,[[.174,5.674,-.105,.159],[-.211,5.53,j*.38-.105,.153],[-.106,5.119,j*.473-.105,.086]],bronze);
  head(g,-.09,6.537,-.087,.92,true);
  oval(-.036,6.699,-.086,.194,.17,.163,shade,.209);
  oval(.042,6.808,-.086,.144,.215,.059,glint,.439);
  strand(g,[[-.082,6.366,-.30,.105],[-.581,6.479,-.256,.084],[-1.057,6.609,-.258,.063]],bronze);
  beam([-.921,6.576,-.255],[-1.135,6.642,-.252],.024,shade,.025);
  oval(-1.042,6.616,-.253,.069,.075,.064,bronze,-.3);
  for(let k=0;k<4;k++)oval(-1.081+.024*k,6.61-.007*k,-.201,.014,.042,.018,glint,-.21);
  beam([-1.159,6.539,-.249],[-1.076,6.724,-.249],.019,glint);
  face([[-1.124,6.603,-.252],[-2.023,6.881,-.251],[-1.098,6.693,-.252]],glint);
  strand(g,[[.019,6.337,.121,.118],[.358,6.116,.288,.089],[.463,6.328,.267,.058]],bronze);
  oval(.478,6.327,.266,.065,.072,.06,bronze);
  beam([.069,5.022,.291],[.754,7.192,.246],.027,glint,.023);
  oval(.753,7.181,.25,.065,.077,.05,glint);
  for(const j of sides)face([[.75,7.195,.246],[.75+.227*j,7.3152,.216],[.75+.146*j,7.202,.222],[.75,7.155,.246]],glint);
  billow(g,[[[.711,7.079,.245],[.739,7.109,.272]],[[.392,6.691,.283],[.843,6.757,.256]],[[.403,6.281,.281],[.886,6.534,.18]],[[.567,6.126,.198],[1.276,6.268,-.091]],[[1.052,5.886,-.242],[1.437,6.003,-.102]],[[1.014,5.471,-.309],[1.299,5.616,-.063]]],bronze,.105);
  billow(g,[[[-.373,6.428,-.284],[.102,6.381,-.207]],[[.039,6.048,-.43],[.97,6.09,-.306]],[[.466,5.61,-.437],[1.246,5.719,-.243]]],shade,.125);
  // Fit the measured bronze span along the pier axis, without changing
  // the granite courses or the group's height. Vertices already include yaw.
  const ax=cos(yaw),az=-sin(yaw);
  for(let i=bronzeStart;i<g.vertices.length;i+=3){
    const x=ax*g.vertices[i]+az*g.vertices[i+2];
    const delta=(x-.47)*(6.5024/5.5624)-x;
    g.vertices[i]+=ax*delta;
    g.vertices[i+2]+=az*delta;
  }
  contact(-.55,0,4.42,1.99,5.29,0,3.04);
}

export function pacifica({id,x,z,work},ground,{parent},store,offset){
  const draw=id==='pacifica-12427946301'?marconi:id==='pacifica-6917200912'?anza:id==='pacifica-358803219'?volunteers:null;
  if(!draw)return;
  const g=carvedStone(x,z,ground,store,offset);
  // Bound small reliefs by their physical size. Keep the full silhouette
  // on larger forms and avoid high-density rings on buttons and bridles.
  const {oval,beam}=g;
  g.oval=(a,y,b,w,h,d,c,lean=0,pitch=0,n=14)=>{
    const r=Math.max(w,h,d);
    oval(a,y,b,w,h,d,c,lean,pitch,Math.min(n,r<.045?5:r<.115?7:r<.21?9:r<.36?11:14));
  };
  g.beam=(p,q,r,c,end=r,n=10)=>{
    const radius=Math.max(r,end);
    beam(p,q,r,c,end,Math.min(n,radius<.028?5:radius<.08?6:radius<.13?8:11));
  };
  g.frame(0,0,work.yaw);
  draw(g,work.yaw);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const finish=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.62,metalness:.19
  }));
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
