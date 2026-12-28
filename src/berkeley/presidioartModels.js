import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Metres. Local +Z is forward for each horse. Faces, folds and leaf relief use
// vertex colours in the same indexed mesh as the body and terrain footing.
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

function cornice(g,z,levels){
  let prior;
  for(const [y,w,d,c]of levels){
    const p=[[-w,y,z+d],[w,y,z+d],[w,y,z-d],[-w,y,z-d]];
    if(prior)for(let i=0;i<4;i++){
      const j=(i+1)%4;
      g.face([prior[i],prior[j],p[j],p[i]],c);
    }
    prior=p;
  }
  g.face(prior,levels[levels.length-1][3]);
}
function grade(g,w,d){
  let y=-.064;
  for(const s of sides)for(const t of sides)y=min(y,g.grade(w*s,d*t)-.06);
  return y;
}

const metal=0x535b59,light=0x788281,deep=0x343b3b,bright=0x98a5a2;
function portrait(g,x,y,z,r,hair=deep,look=0){
  const a=cos(look),b=sin(look);
  const q=(i,j,k)=>[x+r*(a*i+b*k),y+r*j,z+r*(a*k-b*i)];
  const cuts=[[.16,-1,.33,.16],[.6,-.81,.15,.58],[.75,-.29,.067,.784],
    [.712,.09,.025,.754],[.758,.31,.026,.811],[.7,.69,-.021,.725],[.535,.88,-.064,.607],[0,.969,-.075,0]];
  g.grid(10,7,(u,v)=>{
    const [w,h,d,p]=cuts[Math.round(7*v)];
    return q(w*sin(u*tau),h,d+p*cos(u*tau));
  },metal);
  for(const side of sides){
    g.beam(q(.04*side,.23,.824),q(.584*side,.13,.57),.093*r,light,.044*r,5);
    g.beam(q(.138*side,.057,.786),q(.495*side,.036,.675),.04*r,deep,.024*r,4);
    g.beam(q(.74*side,-.34,.008),q(.77*side,.027,-.06),.102*r,metal,.13*r,5);
  }
  g.beam(q(0,.19,.79),q(0,-.248,1.036),r*.071,light,.123*r,5);
  g.beam(q(-.224,-.519,.789),q(.224,-.519,.789),r*.034,deep,r*.034,4);
  g.grid(12,5,(u,v)=>{
    const ang=tau*u,h=.18+.54*cos(ang)+.054*sin(5*ang),t=h+(PI/2-h)*v;
    return q(.839*cos(t)*sin(ang),1.059*sin(t),.936*cos(t)*cos(ang)-.078);
  },hair);
}

// The two casts have different strides, musculature, saddles and bridles.
// Use the same small-scale anatomy only for hoof walls, stirrups and faces.
function hoof(g,x,y,z,r,k=0){
  g.oval(x,y,z,r*.82,r*.69,r*1.12,deep,0,k,7);
  g.oval(x,y+.032,z-.015,r*.78,r*.48,r,metal,0,k,6);
}
function tack(g,x,y,z,r){
  g.beam([x-r,y,z],[x+r,y,z],.022,light,.022,6);
  for(const s of sides){
    const i=x+s*r;
    g.oval(i,y,z,.018,.052,.047,deep,0,0,6);
    g.beam([i,y+.034,z-.029],[i,y+.038,z+.033],.009,bright,.009,4);
  }
}
function iron(g,s,x,y,z){
  g.oval(s*x,y,z,.079,.065,.172,metal,0,-.08,7);
  seam(g,light,[[s*(x-.06),y+.124,z-.026],[s*(x+.073),y+.12,z-.009],
    [s*(x+.1),y-.055,z+.05],[s*(x-.082),y-.055,z+.05]],.018,5);
  g.block(s*x,y-.062,z+.028,.19,.032,.109,deep);
}
function joan(g){
  const stone=0xaba9a4,shade=0x908e8c,face=0xc6c5c2,lip=0xd1cfca;
  const m=0x53595d,l=0x777f85,d=0x383e43;
  cornice(g,0,[[grade(g,1.495,2.28),1.495,2.28,stone],[.362,1.495,2.28,shade],
    [.397,1.465,2.25,face],[.397,1.182,1.9,stone],[.826,1.182,1.9,stone],
    [.877,1.136,1.85,face],[.877,1.081,1.796,stone],[.944,1.081,1.796,shade],
    [.987,1.021,1.736,lip],[1.131,.95,1.665,face],[1.213,.944,1.659,face],
    [1.254,.944,1.659,shade],[1.268,.905,1.62,face],[1.286,.905,1.62,stone],
    [1.338,.855,1.57,lip],[2.511,.81,1.525,face],[2.659,.806,1.521,stone],
    [2.743,.802,1.517,face],[2.785,.764,1.479,lip]]);
  // Shallow alternating quatrefoil and leaf relief on both long sides.
  for(const s of sides){
    const X=s*.823;
    for(let i=-5;i<=5;i++){
      const z=i*.271;
      if(i===0){
        g.face([[s*.849,2.68,-.13],[s*.849,2.68,.13],[s*.849,2.48,.13],
          [s*.849,2.405,0],[s*.849,2.48,-.13]],face);
        for(const a of [-1,0,1])g.face([[s*.852,2.495,0],[s*.852,2.567,a*.06-.024],
          [s*.852,a?2.602:2.657,a*.082],[s*.852,2.567,a*.06+.024]],shade);
      }else{
        g.grid(10,1,(u,v)=>[X,2.581+(.061+v*.013)*cos(tau*u),z+(.061+v*.013)*sin(tau*u)],shade);
        g.block(X,2.581,z,.018,.109,.021,lip);
        g.block(X,2.581,z,.018,.021,.109,lip);
      }
      for(const t of sides)g.face([[s*1.017,.99,z],[s*.975,1.102,z+t*.036],
        [s*.965,1.183,z+t*.111],[s*.986,1.065,z+t*.083]],shade);
    }
  }
  skin(g,d,[[0,2.769,0,.61,1.412],[0,2.846,0,.571,1.413],[0,2.928,0,.54,1.354],[0,2.942,0,0,0]],20,
    (a,x,y,z,w,r,i)=>[w*Math.sign(sin(a))*abs(sin(a))**.42,y+(i===2?.025*cos(7*a):0),r*Math.sign(cos(a))*abs(cos(a))**.42]);
  // Broad croup, shallow saddle dip and high alert neck.
  limb(g,m,[[0,4.33,-1.037,.02],[0,4.334,-.936,.277,.302],[0,4.376,-.726,.371,.421],
    [0,4.369,-.452,.393,.444],[0,4.321,-.103,.387,.433],[0,4.306,.158,.413,.467],
    [0,4.335,.483,.413,.5],[0,4.37,.725,.322,.403],[0,4.386,.901,.137,.24],[0,4.45,.92,0]],14);
  skin(g,m,[[0,4.18,.66,.277,.28],[0,4.498,.64,.384,.35],[0,4.724,.601,.352,.373],
    [0,4.972,.585,.291,.348],[0,5.206,.621,.205,.27],[0,5.391,.733,.169,.226],[0,5.462,.78,.101,.142]],12);
  limb(g,m,[[0,5.407,.674,.072],[0,5.397,.815,.207,.214],[0,5.38,.947,.203,.244],
    [0,5.321,1.106,.142,.16],[0,5.267,1.277,.114,.116],[0,5.245,1.393,.116,.116],[0,5.209,1.452,.068,.059],[0,5.201,1.47,0]],11);
  limb(g,m,[[0,5.256,.904,.179],[0,5.146,1.057,.114,.107],[0,5.065,1.29,.098,.053],[0,5.062,1.342,0]],8);
  tack(g,0,5.125,1.254,.164);
  for(const s of sides){
    g.beam([s*.088,5.508,.81],[s*.131,5.696,.862],.065,m,.007,7);
    g.oval(s*.168,5.414,1.049,.034,.028,.044,d,0,0,6);
    g.oval(s*.102,5.268,1.358,.018,.029,.035,d,0,0,6);
    seam(g,l,[[s*.185,5.406,.788],[s*.203,5.287,.923],[s*.156,5.171,1.219],[s*.145,5.178,1.311]],.019);
    seam(g,d,[[s*.164,5.125,1.254],[s*.26,5.124,.88],[s*.328,5.171,.63],[.205,5.437,.441]],.014);
    // Raised breast collar with a dropped centre and rolled edges.
    const collar=[[.409,4.394,.168],[.399,4.617,.501],[.344,4.748,.788],
      [.231,4.716,.916],[.117,4.679,.962],[0,4.621,.991]];
    const edge=(i,h)=>[s*collar[i][0],collar[i][1]+h,collar[i][2]];
    g.grid(5,1,(u,v)=>edge(Math.round(5*u),.116*(v-.5)),m);
    for(const h of [-.058,.058])seam(g,l,collar.map((_,i)=>edge(i,h)),.011);
    for(const i of [2,3])g.oval(...edge(i,0),.028,.035,.028,l,0,0,7);
    if(s===1){
      g.face([[-.073,4.683,1.001],[.073,4.683,1.001],[.061,4.568,1.001],
        [0,4.518,1.001],[-.061,4.568,1.001]],d);
      g.oval(0,4.613,1.001,.042,.048,.018,l,0,0,8);
    }
    seam(g,l,[[s*.321,4.629,-.108],[s*.283,4.661,-.695],[s*.222,4.625,-.923],[0,4.559,-1.029]],.03);
    g.block(s*.316,4.616,-.562,.025,.11,.116,light);
  }
  // Near foreleg higher than the stirrup line, far hind foot just rising.
  limb(g,m,[[-.209,4.469,.584,.188],[-.23,4.2,.729,.175],[-.229,4.057,.954,.104],
    [-.231,3.967,1.247,.093],[-.237,3.884,1.34,.092],[-.242,3.714,1.217,.055],
    [-.249,3.606,1.108,.073],[-.247,3.527,.994,.064]]);
  hoof(g,-.247,3.491,.958,.119,1.03);
  limb(g,m,[[.204,4.409,.637,.199],[.218,4.026,.606,.135],[.215,3.734,.529,.082],
    [.214,3.61,.546,.093],[.202,3.214,.495,.049],[.205,3.134,.492,.073],[.206,2.998,.551,.063]]);
  hoof(g,.206,2.965,.593,.113);
  limb(g,m,[[-.213,4.545,-.719,.185],[-.223,4.285,-.77,.201],[-.234,4.03,-.809,.162],
    [-.239,3.71,-1.109,.09],[-.234,3.612,-1.172,.103],[-.239,3.161,-1.25,.061],
    [-.243,3.101,-1.269,.079],[-.241,2.98,-1.206,.072]]);
  hoof(g,-.241,2.966,-1.177,.117);
  limb(g,m,[[.199,4.446,-.701,.188],[.211,4.126,-.599,.196],[.21,3.928,-.454,.136],
    [.207,3.571,-.632,.099],[.208,3.317,-.413,.062],[.21,3.191,-.299,.08],[.209,3.046,-.282,.063]]);
  hoof(g,.209,3.018,-.259,.115,.41);
  limb(g,d,[[0,4.552,-.92,.096],[-.022,4.538,-1.146,.115],[-.05,4.442,-1.219,.136],
    [-.113,4.29,-1.199,.113],[-.163,4.238,-1.093,.087],[-.216,4.277,-.982,.009]]);
  // Plate armour over the saddle with greaves, articulated knees, gauntlets.
  skin(g,m,[[0,4.654,-.05,.34,.294],[0,4.844,-.017,.267,.23],[0,5.051,.061,.238,.19],
    [0,5.254,.046,.199,.167],[0,5.508,.011,.255,.211],[0,5.656,-.013,.246,.177],
    [0,5.73,-.034,.108,.127],[0,5.924,-.034,.096,.081]],12);
  for(const s of sides){
    limb(g,m,[[s*.153,4.984,.015,.144],[s*.298,4.843,.169,.152],[s*.399,4.529,.13,.108],
      [s*.434,4.387,.121,.112],[s*.444,4.233,.11,.093],[s*.462,3.946,.052,.064]]);
    iron(g,s,.463,3.909,.114);
    for(let i=0;i<3;i++)g.beam([s*(.351+i*.023),4.708-i*.118,.159],
      [s*(.364+i*.023),4.647-i*.118,.154],.129-i*.005,l,.14-i*.005,8);
    g.oval(s*.218,5.626,.009,.137,.13,.154,l,0,0,8);
  }
  g.beam([.29,5.028,.211],[.502,4.041,.323],.045,d,.023,7);
  g.beam([.278,5.114,.112],[.302,5.058,.296],.022,l,.022,6);
  limb(g,m,[[.204,5.617,.026,.105],[.309,5.408,.091,.084],[.316,5.317,.197,.093],
    [.257,5.379,.347,.068],[.21,5.434,.441,.076]]);
  g.oval(.21,5.431,.446,.083,.074,.073,l,0,0,7);
  portrait(g,0,5.91,-.022,.175,d,-.19);
  g.oval(0,5.987,-.06,.166,.177,.175,m,0,0,10);
  g.beam([0,6.051,-.037],[0,6.211,-.007],.072,l,.012,6);
  g.grid(10,2,(u,v)=>{
    const a=3.47*(u-.5);
    return [.173*sin(a),5.955+v*(.071+.077*cos(a)),-.028+(.189+.05*v)*cos(a)];
  },l);
  limb(g,m,[[-.211,5.654,.022,.116],[-.31,5.719,.219,.096],[-.336,5.842,.408,.074],
    [-.33,5.938,.515,.084],[-.298,6.129,.684,.062],[-.287,6.193,.732,.071]]);
  g.oval(-.288,6.19,.73,.072,.078,.064,l,0,0,7);
  g.beam([-.287,6.091,.88],[-.29,6.264,.624],.022,l,.028,7);
  g.beam([-.286,6.152,.559],[-.295,6.389,.692],.017,bright,.019,6);
  const a=[-.322,6.265,.62],b=[-.261,6.265,.62],tip=[-.311,6.65,.037];
  g.face([a,[-.288,6.313,.652],tip],0xe5dac0);
  g.face([b,tip,[-.288,6.313,.652]],0xbbafa0);
  g.face([a,b,tip],0xd2c3a9);
}

function cid(g){
  const stone=0xc5bfb0,face=0xd6d0be,lip=0xebe1cc,shade=0xb3aa98;
  const m=0x554f47,l=0x7b7769,d=0x3f3a34;
  cornice(g,0,[[grade(g,1.67,2.57),1.67,2.57,stone],[.359,1.67,2.57,stone],
    [.389,1.641,2.54,lip],[.389,1.201,2.086,face],[.844,1.201,2.086,face],
    [.879,1.167,2.052,lip],[.879,1.114,1.999,shade],[.994,1.114,1.999,face],
    [1.089,1.006,1.891,lip],[1.147,.997,1.882,stone],[1.169,.997,1.882,shade],
    [1.258,.918,1.803,lip],[1.314,.918,1.803,stone],[1.37,.864,1.749,lip],
    [2.733,.848,1.733,face],[2.79,.798,1.683,lip]]);
  // Mineral traces from the bronze bleed down the sides at uneven lengths.
  for(const s of sides)for(const [i,z] of [-1.42,-1.19,-1.062,-.894,-.72,-.29,.016,.404,.52,.669,.731,1.061,1.218].entries()){
    const w=.016+.035*(1+sin(i*23)),y=2.23+.51*sin(i*13.99+s);
    g.face([[s*.854,2.728,z-w],[s*.854,2.728,z+w],[s*.862,y+.069,z+w*.35],
      [s*.867,y,z-w*.36]],i%3?0xa2ae98:0x89a390);
  }
  skin(g,m,[[0,2.77,0,.721,1.611],[0,2.932,0,.704,1.574],[0,3.021,0,.597,1.498],
    [0,3.048,0,0,0]],22,(a,x,y,z,w,r,i)=>[w*Math.sign(sin(a))*abs(sin(a))**.38,
      y+(i===2?.064*sin(7*a)+.039*cos(5*a):0),r*Math.sign(cos(a))*abs(cos(a))**.43]);
  for(const s of sides)g.oval(s*.221,3.066,s*1.101,.313,.125,.305,d,0,0,7);
  // Heavy, tightly collected warhorse. The muzzle points down past the bit.
  limb(g,m,[[0,4.71,-1.322,.02],[0,4.706,-1.219,.321,.36],[0,4.744,-.951,.444,.535],
    [0,4.739,-.701,.484,.566],[0,4.668,-.288,.458,.514],[0,4.683,.127,.506,.567],
    [0,4.741,.47,.483,.594],[0,4.826,.745,.412,.548],[0,4.939,.967,.226,.354],[0,4.95,1.061,.01]],14);
  skin(g,m,[[0,4.687,.734,.357,.319],[0,5.052,.731,.421,.447],[0,5.314,.704,.413,.482],
    [.034,5.677,.798,.361,.513],[.084,5.985,1.036,.296,.419],[.109,6.18,1.211,.209,.282],
    [.145,6.226,1.341,.065,.15]],13);
  limb(g,m,[[.111,6.081,1.157,.148],[.148,6.071,1.405,.245,.279],[.159,5.951,1.539,.236,.263],
    [.169,5.761,1.644,.176,.183],[.175,5.534,1.698,.133,.156],[.177,5.413,1.731,.15,.147],
    [.173,5.337,1.733,.123,.095],[.168,5.301,1.736,0]],12);
  limb(g,m,[[.145,5.979,1.361,.202],[.154,5.718,1.404,.15],[.167,5.401,1.493,.092,.074],[.171,5.343,1.544,0]],9);
  tack(g,.173,5.417,1.589,.195);
  for(const s of sides){
    g.beam([.132+s*.128,6.17,1.407],[.115+s*.161,6.415,1.44],.076,m,.009,7);
    g.oval(.16+s*.207,5.986,1.656,.033,.04,.058,d,0,0,6);
    g.oval(.171+s*.13,5.461,1.777,.02,.051,.04,d,0,0,6);
    seam(g,l,[[.14+s*.209,6.112,1.269],[.154+s*.249,5.921,1.47],[.173+s*.193,5.418,1.599],
      [.171+s*.12,5.548,1.809],[.173,5.551,1.863]],.022);
    seam(g,d,[[.172+s*.195,5.417,1.589],[s*.479,5.383,1.017],[s*.417,5.626,.728],
      [.233,5.979,.522]],.018);
    for(const q of [0,.136])seam(g,l,[[s*.423,5.178+q,.191],[s*.446,5.194+q,.702],
      [s*.357,5.187+q,.971],[0,5.114+q,1.189]],.026);
  }
  for(let i=0;i<8;i++){
    const t=i/7,z=.179+1.017*t,y=5.466+1.476*t-.657*t*t;
    limb(g,d,[[.113*t,y,z,.112],[.076*t,y+.178,z-.018,.116],[.06*t-.115,y+.155,z-.126,.086],
      [-.177,y+.034,z-.187,.009]],7);
  }
  limb(g,m,[[.24,4.966,.683,.247],[.277,4.647,.886,.208],[.303,4.523,1.132,.148],
    [.324,4.64,1.501,.095],[.327,4.709,1.715,.107],[.339,4.651,1.791,.098],
    [.342,4.351,1.886,.059],[.339,4.231,1.882,.086],[.331,4.151,1.768,.074]]);
  hoof(g,.333,4.076,1.727,.133,.797);
  limb(g,m,[[-.244,4.901,.604,.247],[-.239,4.567,.524,.201],[-.243,4.353,.42,.137],
    [-.236,3.98,.31,.104],[-.232,3.771,.256,.076],[-.225,3.371,.146,.061],
    [-.231,3.267,.147,.09],[-.234,3.114,.227,.076]]);
  hoof(g,-.234,3.068,.258,.136);
  limb(g,m,[[.247,4.972,-.982,.213],[.272,4.546,-.953,.249],[.281,4.268,-1.122,.173],
    [.281,3.977,-1.471,.109],[.269,3.867,-1.54,.112],[.257,3.37,-1.568,.06],[.253,3.264,-1.579,.098],
    [.253,3.121,-1.483,.076]]);
  hoof(g,.253,3.072,-1.449,.135);
  limb(g,m,[[-.215,4.852,-.933,.226],[-.282,4.509,-.822,.224],[-.313,4.236,-.736,.148],
    [-.32,3.939,-1.128,.101],[-.313,3.827,-1.096,.107],[-.306,3.544,-.771,.069],
    [-.303,3.509,-.675,.086],[-.299,3.381,-.632,.069]]);
  hoof(g,-.301,3.297,-.608,.128,.53);
  // Coiled tail raised above the rump, with a second short trailing lock.
  limb(g,d,[[0,5.101,-1.126,.126],[-.024,5.144,-1.344,.113],[-.053,5.293,-1.627,.093],
    [-.079,5.324,-1.802,.126],[-.091,5.25,-1.966,.137],[-.115,5.069,-2.028,.123],
    [-.134,4.906,-1.963,.094],[-.148,4.824,-1.756,.061],[-.156,4.842,-1.566,.005]]);
  seam(g,l,[[-.123,5.211,-1.408,.044],[-.155,5.407,-1.747,.058],[-.163,5.33,-1.927,.044],
    [-.173,5.128,-1.992,.026],[-.157,5.097,-1.879,.002]],.032,6);
  skin(g,m,[[0,5.058,-.099,.43,.404],[0,5.19,-.081,.379,.377],[0,5.43,-.051,.319,.265],
    [0,5.654,-.078,.272,.229],[0,5.968,-.107,.318,.242],[0,6.249,-.16,.347,.221],
    [0,6.341,-.156,.236,.191],[0,6.419,-.13,.136,.134],[0,6.589,-.11,.121,.117]],13);
  for(const s of sides){
    limb(g,m,[[s*.187,5.5,-.032,.201],[s*.384,5.211,.133,.186],[s*.502,4.879,.161,.126],
      [s*.551,4.724,.139,.143],[s*.563,4.514,.126,.117],[s*.574,4.238,.145,.081]]);
    iron(g,s,.571,4.216,.228);
    g.oval(s*.509,4.894,.229,.132,.132,.096,l,0,0,7);
    g.beam([s*.546,4.747,.141],[s*.555,4.719,.141],.151,l,.151,9);
    g.beam([s*.578,4.37,.153],[s*.579,4.329,.153],.098,l,.103,9);
    for(let i=0;i<4;i++){
      const z=.182*i-.356;
      g.face([[s*.324,5.49,z],[s*.449,5.115,z-.149],[s*.469,5.044,z-.033],
        [s*.42,5.1,z+.049],[s*.317,5.49,z+.098]],i%2?l:m);
    }
  }
  g.beam([0,5.626,-.074],[0,5.702,-.081],.277,d,.279,12);
  g.block(0,5.662,.206,.123,.088,.041,l);
  portrait(g,0,6.552,-.111,.207,d,-.351);
  for(let i=0;i<7;i++){
    const a=(i-3)*.729;
    g.oval(.164*sin(a),6.671+.047*cos(3*a),-.111+.17*cos(a),.071,.093,.076,d,0,0,6);
  }
  limb(g,d,[[-.047,6.509,.014,.142,.051],[-.076,6.372,.033,.098,.066],[-.098,6.249,.009,.003]],9);
  // Separate shield behind the left shoulder. Domed ribs and a proud boss.
  limb(g,m,[[.259,6.224,-.117,.137],[.413,6.052,-.04,.125],[.425,5.963,.17,.119],
    [.237,5.972,.52,.095]]);
  g.oval(.244,5.962,.513,.091,.103,.101,l,0,0,7);
  const shield=(a,r)=>[.422+.195*sin(a)*r-.145*r*r,6.059+.504*cos(a)*r,-.439+.414*sin(a)*r];
  g.grid(18,3,(u,v)=>shield(tau*u,v),d);
  g.grid(18,1,(u,v)=>shield(tau*u,.94+v*.065),l);
  g.oval(.43,6.058,-.436,.08,.091,.09,l,0,0,7);
  limb(g,m,[[-.263,6.24,-.172,.159],[-.426,6.447,-.413,.145],[-.473,6.669,-.612,.113],
    [-.453,6.79,-.617,.116],[-.408,6.971,-.49,.095],[-.32,7.178,-.308,.071]]);
  g.oval(-.314,7.203,-.297,.087,.106,.108,l,0,0,8);
  g.beam([-.882,6.722,-2.086],[.291,7.716,1.628],.031,l,.033,8);
  g.beam([.29,7.713,1.614],[.432,7.86,2.119],.085,bright,.002,5);
  // Fasten the pennant to the actual shaft, leaving daylight between ties.
  const shaft=z=>{
    const t=(z+2.086)/3.714;
    return [-.882+1.173*t,6.722+.994*t,z];
  };
  const cloth=(u,v)=>{
    const z=1.453-.702*u*(1-v)-.938*v-.128*v*v+.079*sin(v*6);
    const [x,y]=shaft(z);
    return [x+.108*sin(10*u+11*v)*sin(PI*v),
      y-.097-1.03*v-.044*sin(PI*u)*v,z];
  };
  g.grid(12,10,cloth,metal);
  for(let i=0;i<=4;i++){
    const u=i/4,p=cloth(u,0),[x,y,z]=shaft(p[2]);
    seam(g,l,[p,[x-.043,y,z],[x,y+.041,z],[x+.043,y,z],p],.014,6);
  }
  for(const u of [0,1])seam(g,l,Array.from({length:11},(_,i)=>cloth(u,i/10)),.012);
}

// Pax Jerusalemme. Local Z runs toward the path beyond the planting.
// The parallel faces of each flange and the recessed web are all visible.
function pax(g){
  const paint=0xc63423,sun=0xe25032,web=0xa2201b,edge=0xf16945,shadow=0x801e19;
  // The steel feet sit in a planted island. Follow the local grade under each
  // shoe and under the low strap leaves visible from the Legion forecourt.
  function foot(x,z,turn) {
    let low=-.06;
    for(const a of sides)for(const b of sides)low=min(low,g.grade(x+.49*a,z+.5*b)-.055);
    g.block(x,(low+.244)*.5,z,.742,.244-low,.864,0x888077,turn);
    g.block(x,.227,z,.721,.058,.838,0x9c9284,turn);
  }
  function tuft(x,z,h,seed){
    const y=g.grade(x,z)-.026;
    for(let i=0;i<19;i++){
      const a=seed+i*2.39996, dx=sin(a),dz=cos(a),r=.19+.24*(i%6)/5;
      const top=h*(.92-.36*(i%5)/5),curl=top*(.13+.49*(i%3)/2);
      const p=(d,t,w)=>[x+d*dx+w*dz,y+t,z+d*dz-w*dx];
      const A=p(.035,0,.031),B=p(.035,0,-.031),C=p(r*.71,top,.03),D=p(r*.71,top,-.03);
      const leaf=[0x536332,0x819143,0xa0a65a,0x61763d][i%4];
      g.face([A,B,D,C],leaf);
      g.face([C,D,p(r*1.22,top-curl,0)],leaf);
    }
  }
  for(const t of sides){
    foot(t*1.634,-2.746,t*.289);
    tuft(t*1.16,2.11,.68,4*t);tuft(t*1.74,1.92,.79,3*t);
    tuft(t*2.17,1.67,.58,t);tuft(t*.52,2.38,.5,2*t);
  }
  foot(0,1.683,0);
  function rolled(a,b,w,h){
    const A=new T.Vector3(...a),B=new T.Vector3(...b),axis=B.clone().sub(A).normalize();
    const across=new T.Vector3(0,1,0).cross(axis).normalize();
    const normal=axis.clone().cross(across);
    const p=(u,v,t)=>A.clone().lerp(B,t).addScaledVector(across,u).addScaledVector(normal,v).toArray();
    function plate(x,y,r,s,c,k){
      const q=[[-r,-s],[r,-s],[r,s],[-r,s]].map(([i,j])=>p(x+i,y+j,0));
      const f=[[-r,-s],[r,-s],[r,s],[-r,s]].map(([i,j])=>p(x+i,y+j,1));
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        g.face([q[i],q[j],f[j],f[i]],i%2?k:c);
      }
      g.face(q.slice().reverse(),edge);
      g.face(f,edge);
    }
    plate(0,0,.014,h*.5-.028,shadow,web);
    for(const t of sides)plate(0,t*(h*.5-.015),w*.5,.015,t===1?sun:paint,edge);
    // Flange splices and paired fasteners.
    for(const t of [.085,.17]){
      for(const j of sides)for(const i of sides){
        const l=p(.115*i,j*h*.5,t);
        g.beam(l,p(.115*i,j*(h*.5+.03),t),.03,web,.03,6);
      }
    }
  }
  for(const t of sides){
    const x=t*1.634,z=-2.746;
    g.block(x,.221,z,.704,.152,.812,shadow,t*.289);
    g.block(x,.288,z,.682,.049,.798,paint,t*.289);
    g.post(x,z,.381,.22);
    rolled([t*.445,3.808,2.491],[x,.284,z],.351,.46);
    rolled([t*.36,4.149,2.258],[t*3.437,8.069,-4.25],.39,.485);
  }
  g.post(0,1.683,.428,.273);
  g.block(0,.27,1.683,.69,.076,.851,web);
  rolled([0,.283,1.694],[0,6.451,4.852],.442,.5);
  // Welded annular plates. A shallow tilt places the near rim below the far rim.
  function band(o,a,b,normal,r0,r1,w,start=0,span=tau){
    const p=(u,r,h)=>o.map((s,i)=>s+r*(a[i]*cos(start+u*span)+b[i]*sin(start+u*span))+h*normal[i]);
    const n=Math.ceil(42*span/tau);
    for(const t of sides)g.grid(n,1,(u,v)=>p(u,r0+(r1-r0)*v,t*w/2),t===1?sun:paint);
    for(const r of [r0,r1])g.grid(n,1,(u,v)=>p(u,r,w*(v-.5)),r===r1?edge:web);
  }
  band([-.083,3.706,2.591],[1,0,0],[0,-.179,.984],[0,.984,.179],1.086,2.124,.05);
  band([0,3.657,2.54],[1,0,0],[0,1,0],[0,0,1],.727,1.063,.068);
  band([0,3.599,2.433],[0,0,1],[0,1,0],[1,0,0],.945,1.277,.079,-2.301,4.827);
  for(const t of sides){
    g.face([[t*.035,4.424,2.446],[t*.651,4.584,2.446],[t*.687,3.663,2.446],
      [t*.313,3.39,2.446],[t*.032,3.611,2.446]],paint);
    for(const y of [3.718,4.036,4.294])g.beam([t*.46,y,2.316],[t*.46,y,2.623],.047,web,.044,6);
  }
  g.block(0,3.892,2.557,1.17,.816,.183,paint);
  g.beam([0,3.963,2.495],[0,3.963,2.82],.294,web,.267,16);
  g.beam([0,3.963,2.805],[0,3.963,2.864],.076,sun,.075,8);
}

export function presidioart({id,x,z,work},ground,{parent},store,offset){
  const draw=id==='presidioart-393275322'?joan:
    id==='presidioart-393275338'?cid:id==='presidioart-3102310161'?pax:null;
  if(!draw)return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  draw(g);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:draw===pax?.43:.693,metalness:draw===pax?.32:.192
  }));
  const mesh=new T.Mesh(geometry,material);
  geometry.addEventListener('dispose',()=>material.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
