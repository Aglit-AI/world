import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Metres. Local +Z is the inscribed face. Faces, folds and leaf relief use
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

// A clear interval between mist cycles. Slats terminate at the aperture,
// leaving the actual view behind the portal visible from both directions.
function portal(g){
  const {disk:D,block:B,beam:L}=g;
  const steel=0x80919f,edge=0xc4cbd0,shade=0x47525f,dark=0x323838;
  // Davis Court. Two offset courses of setts flank the circular basin.
  // Sample a small number of grades and interpolate around the curved edge.
  const levels=Array.from({length:12},(_,i)=>g.grade(2.82*sin(tau*i/12),2.82*cos(tau*i/12)));
  if(max(...levels)-min(...levels)<.25){
    const tile=(r,a)=>{
      const t=12*a/tau+12,i=Math.floor(t),f=t-i;
      return [r*sin(a),.017+levels[i%12]*(1-f)+levels[(i+1)%12]*f,r*cos(a)];
    };
    const colors=[0xa19a8a,0xb4a997,0xcebea6,0x847e76,0xc2b9ab];
    for(let j=0;j<2;j++){
      const n=66+j*10,r=2.472+j*.292;
      for(let i=0;i<n;i++){
        const a=(i+.055+j*.5)*tau/n,b=a+.9*tau/n;
        g.face([tile(r,a),tile(r,b),tile(r+.272,b),tile(r+.272,a)],colors[(i*3+j+(i%7))%5]);
      }
    }
  }
  const bottom=grade(g,1.74,1.74);
  D(0,0,bottom,.16-bottom,2.47,0x96928c,2.47,48);
  D(0,0,.16,.024,2.47,edge,2.461,48);
  D(0,0,.184,.003,2.423,0x50656a,2.423,48);
  g.post(0,0,2.47,.187);
  g.contact(0,0,3.7,.8,3.90,0,.187);
  for(const s of sides){
    for(const x of [1.19,1.58])B(x*s,2.036,0,.075,3.699,.446,dark);
    for(const t of sides)B(1.187*s,2.036,.226*t,.055,3.695,.012,shade);
  }
  for(let i=0;i<49;i++){
    const y=.258+i*.0755, v=y-2.07;
    const inner=Math.sqrt(max(0,.91*.91-v*v));
    const slat=(x,w)=>{
      // A narrow folded lip catches light from the sky.
      B(x,y,0,w,.026,.795,steel);
      for(const s of sides){
        B(x,y-.009,.396*s,w,.019,.016,shade);
        B(x,y+.01,.4*s,w,.008,.009,edge);
      }
    };
    if(!inner)slat(0,3.7);
    else for(const s of sides){
      slat((inner+1.85)*.5*s,1.85-inner);
      B((inner+.019)*s,y-.012,0,.038,.044,.785,0xa7b0b5);
      if(i%2) L([inner*s,y-.015,-.095],[(inner-.018)*s,y-.015,-.095],.014,dark,.009,6);
    }
  }
  B(0,3.895,0,3.7,.01,.801,edge);
}

const metal=0x47534e,light=0x667971,deep=0x2d3734,bright=0x91a595;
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

// Right flank bears the six national emblems. The opposing side has one
// large crest. The west-facing plaque has a helmet, plume and foliate scrolls.
function bolivar(g){
  const {oval:O,block:B,beam:L}=g,c=0x404944,d=0x242e2d,l=0x596860,stone=0xbeb9aa;
  const low=grade(g,2.25,3.47);
  cornice(g,0,[[low,2.3368,3.5306],[.19,2.3368,3.5306,0xada99b],
    [.19,1.906,3.107,stone],[.485,1.906,3.107,stone],[.485,1.611,2.77,stone],
    [.648,1.611,2.77,stone],[.768,1.401,2.57,stone],[.799,1.225,2.445,stone],
    [.864,1.225,2.445,stone],[.91,1.064,2.316,0xa7a494],[2.573,1.064,2.316,stone],
    [2.748,1.219,2.465,0xb2aca0],[2.849,1.219,2.465,stone],[2.978,1.142,2.388,0xc7c5bd]]);
  g.contact(0,0,4.6736,7.0612,.19);
  g.contact(0,0,3.812,6.214,.485);
  g.contact(0,0,2.446,4.89,2.978);
  g.contact(0,-.58,.97,1.41,5.98,0,2.978);
  function crest(s,z,r,i){
    const loc=(u,v,w=0)=>[(1.068+w*r)*s,1.686+v*r,z+u*r];
    const shield=[[-.51,.43],[.51,.43],[.501,-.16],[0,-.59],[-.501,-.16]];
    g.face(shield.map(([u,v])=>loc(u,v,.062)),d);
    g.face(shield.map(([u,v])=>loc(u*.86,v*.86,.084)),i%2?l:metal);
    for(const j of sides){
      seam(g,l,[loc(.27*j,-.62,.05),loc(.614*j,-.204,.051),loc(.563*j,.372,.053)],.067*r,5);
      L(loc(0,-.295,.092),loc(j*(i%2?.19:.35),.313,.092),.039*r,d,.047*r,4);
    }
    g.face([loc(-.39,.47,.02),loc(0,.735,.057),loc(.397,.47,.02)],c);
    L(loc(-.483,-.602,.06),loc(.483,-.602,.06),.043*r,metal,.043*r,5);
  }
  crest(1,0,.695,0);
  for(let i=0;i<6;i++)crest(-1,(i-2.5)*.688,.34,i+1);
  for(const s of sides){
    B(0,1.707,2.328*s,1.222,1.285,.05,d);
    B(0,1.707,2.361*s,.946,.89,.041,c);
    for(const k of sides)B(.467*k,1.707,2.389*s,.044,.937,.023,l);
    for(const y of [1.259,2.157])B(0,y,2.389*s,.976,.032,.032,l);
    for(let i=0;i<9;i++)B(0,2.018-i*.081,2.382*s,i<2?.603:.738-.063*(i%3),i===0?.052:.019,.01,d);
    for(const t of sides)seam(g,l,[[.486*t,1.999,2.38*s],[.542*t,1.811,2.395*s],
      [.479*t,1.499,2.39*s],[.475*t,1.265,2.39*s],[.174*t,1.173,2.39*s]],.032,5);
    O(0,2.208,2.388*s,.123,.094,.055,l,0,0,7);
  }
  // Both hocks bend sharply back before the feet and trailing tail meet stone.
  B(0,3.024,-.59,.95,.092,1.472,d);
  for(const s of sides){
    const a=.261*s,t=.138*s;
    limb(g,c,[[a,4.729,-.779,.228],[a,4.36,-.783,.277],[a,4.067,-.633,.208],
      [a,3.833,-.796,.136],[a,3.661,-1.117+t,.097],[a,3.568,-1.111+t,.087],
      [a,3.31,-.781+t,.069],[a,3.217,-.642+t,.093],[a,3.146,-.478+t,.084]],9);
    L([a,3.18,-.476+t],[a,3.075,-.398+t],.089,d,.128,8);
  }
  limb(g,d,[[0,4.646,-1.001,.18],[0,4.495,-1.312,.194],[-.085,4.217,-1.46,.182],
    [-.161,3.91,-1.408,.158],[-.059,3.696,-1.29,.17],[.014,3.334,-1.359,.134],
    [.119,3.074,-1.267,.113],[.136,2.989,-1.288,.095]],10);
  for(const s of sides)seam(g,c,[[.125*s,4.49,-1.42],[.116*s-.097,4.107,-1.562],
    [.09*s-.087,3.834,-1.459],[.07*s+.082,3.32,-1.436],[.095*s+.119,3.065,-1.331]],.022,5);
  // Deep breast and tapered arched neck. Two lifted forelegs break the outline.
  limb(g,c,[[0,4.422,-1.25,.037],[0,4.436,-.976,.361,.436],[0,4.523,-.727,.491,.553],
    [0,4.747,-.398,.484,.56],[0,4.933,-.041,.414,.498],[0,5.175,.309,.474,.56],
    [0,5.427,.497,.462,.457],[0,5.706,.51,.349,.377],[0,6.02,.495,.262,.31],
    [0,6.296,.54,.216,.224],[0,6.386,.652,.139,.132]],14);
  for(const s of sides){
    const a=.283*s,high=s===1?.064:-.108,out=s===1?1.991:1.511;
    limb(g,c,[[a,5.453,.396,.182],[a,5.23,.674,.244],[a*.94,5.244,.905,.173],
      [a*.93,5.334+high,1.127,.123],[a,5.394+high,1.365,.098],
      [a,5.359+high,1.445,.096],[a,5.245+high,(1.45+out)*.5,.062],
      [a,5.092+high,out,.08],[a,5.041+high,out+.031,.079]],10);
    L([a,5.086+high,out],[a,4.96+high,out+.087],.079,d,.118,9);
    L([a,4.966+high,out+.082],[a,4.945+high,out+.099],.112,l,.118,9);
  }
  // Poll, turned muzzle, bridle straps, pointed ears and a scalloped mane.
  limb(g,c,[[0,6.283,.474,.108],[0,6.32,.65,.226],[.026,6.274,.821,.207],
    [.045,6.178,1.021,.154],[.038,6.106,1.203,.122],[.042,6.091,1.284,.129],
    [.044,6.069,1.361,.078],[.044,6.062,1.38,.015]],11);
  for(const s of sides){
    L([.105*s,6.436,.644],[.159*s,6.719,.587],.067,c,.012,6);
    O(.194*s+.025,6.307,.911,.04,.047,.057,d,0,0,7);
    O(.105*s+.041,6.1,1.283,.031,.025,.046,d,0,0,6);
    seam(g,l,[[s*.144,6.487,.656],[s*.21+.023,6.211,.852],[s*.13+.031,6.065,1.192]],.023,5);
    seam(g,d,[[s*.131+.045,6.044,1.226],[s*.367,5.738,.827],[s*.335,5.844,.292],[s*.235,5.976,.067]],.018,5);
  }
  for(let i=0;i<7;i++)L([0,6.409-i*.116,.39-i*.048],[.114,6.249-i*.101,.144-i*.05],.111,d,.026,6);
  // Saddle blanket, high boots and brass stirrups.
  for(const s of sides){
    g.face([[s*.378,5.238,-1.01],[s*.541,5.437,-.26],[s*.511,5.135,.21],[s*.512,4.587,-.598],[s*.38,4.738,-.969]],l);
    seam(g,d,[[s*.39,4.74,-.976],[s*.513,4.578,-.6],[s*.514,5.134,.203]],.039,5);
    limb(g,metal,[[s*.119,5.489,-.329,.182],[s*.371,5.44,-.164,.177],
      [s*.513,5.349,.088,.133],[s*.529,5.227,.101,.114],[s*.531,5.028,.05,.084]],9);
    L([s*.531,5.237,.101],[s*.535,4.735,.015],.122,d,.079,9);
    O(s*.536,4.717,.117,.105,.08,.189,d,0,.14,8);
    seam(g,l,[[s*.587,5.092,-.091],[s*.619,4.668,-.024],[s*.613,4.66,.179],[s*.578,5.07,.151]],.016,5);
  }
  skin(g,c,[[0,5.283,-.351,0,0],[0,5.32,-.338,.309,.277],[0,5.681,-.332,.249,.213],
    [0,5.893,-.302,.267,.188],[0,6.127,-.287,.316,.19],[0,6.297,-.285,.34,.163],
    [0,6.348,-.272,.147,.115],[0,6.405,-.264,.106,.105]],12);
  // Plaited sash, epaulettes and cloak thrown back over the saddle.
  g.grid(23,6,(u,v)=>{
    const a=PI*u,k=1-v;
    return [(.315+.16*k)*cos(a),6.267-k*(.938+.145*sin(3*a)+.067*sin(7*a)),
      -.335-.122*sin(a)-k*(.546+.32*sin(a)+.1*cos(10*a))];
  },d);
  for(const s of sides){
    O(.31*s,6.267,-.285,.15,.086,.144,l,0,0,8);
    for(let i=0;i<5;i++)L([.419*s,6.263,-.368+.043*i],[.45*s,6.139,-.384+.043*i],.014,l,.009,4);
    for(let i=0;i<4;i++)O(.117*s,6.17-i*.092,-.112,.016,.016,.017,l,0,0,6);
  }
  seam(g,l,[[-.22,6.307,-.161],[-.105,6.084,-.094],[.039,5.875,-.11],[.214,5.712,-.207]],.049);
  limb(g,c,[[-.252,6.252,-.268,.134],[-.385,6.142,-.275,.116],[-.482,5.903,-.373,.101],
    [-.568,5.694,-.532,.08],[-.58,5.637,-.614,.074]],8);
  O(-.588,5.622,-.661,.076,.109,.067,c,0,.47,7);
  O(-.62,5.539,-.815,.193,.051,.29,d,.31,.58,10);
  O(-.614,5.552,-.842,.146,.102,.209,c,.32,.58,8);
  limb(g,c,[[.276,6.225,-.256,.122],[.357,6.012,-.355,.112],[.404,5.855,-.32,.087],
    [.321,5.89,-.082,.087],[.238,5.965,.079,.064]],8);
  O(.223,5.956,.073,.069,.077,.101,l,0,0,7);
  L([.428,5.611,-.293],[.613,4.696,-1.139],.033,l,.029,7);
  L([.428,5.611,-.293],[.404,5.71,-.242],.061,d,.041,6);
  portrait(g,0,6.615,-.272,.213,d,-.734);
  for(let i=-2;i<=2;i++)O(.049*i,6.78-.014*abs(i),-.224+.044*i,.063,.05,.062,d,0,0,6);
}

// The pier positions are in the monument frame. Local +Z points west,
// +X toward the library. Reframe each figure before adding surface detail.
function pioneer(g,yaw){
  const {block:B,beam:L,oval:O,disk:D}=g;
  const stone=0xc6bfae,pale=0xd9d1be,grey=0xada798,c=metal,d=deep,l=light;
  const frame=(x,z,a=0)=>g.frame(x*cos(yaw)+z*sin(yaw),z*cos(yaw)-x*sin(yaw),yaw+a);
  const low=grade(g,2.49,2.49);
  // Surveyed shaft profile, including the high projecting cornice.
  const profile=[[low,3.58],[.16,3.58],[.16,3.263],[.336,3.263],[.336,2.98],[.522,2.98],
    [.522,2.83],[.947,2.824],[1.074,2.664],[1.226,2.62],[1.34,2.519],
    [2.227,2.51],[2.27,2.706],[2.386,2.706],[2.431,2.28],[2.635,2.28],[2.674,2.06],
    [3.289,1.964],[3.374,2.115],[3.472,2.199],[3.546,2.199],[3.58,1.871],[3.815,1.845],
    [4.079,1.556],[4.162,1.444],[4.332,1.413],[4.376,1.335],[6.875,1.33],
    [6.891,1.378],[6.944,1.378],[6.966,1.317],[7.524,1.306],[7.602,1.432],
    [7.827,1.49],[8.025,1.87],[8.118,1.886],[8.194,1.784],[8.299,1.561],
    [8.481,1.561],[8.62,1.308],[8.994,1.308],[9.033,1.241],[9.25,1.246],
    [9.345,1.34],[9.453,1.34],[9.649,1.037]];
  const at=(a,y,r)=>[r*sin(a),y,r*cos(a)];
  for(let i=1;i<profile.length;i++){
    const [y0,r0]=profile[i-1],[y,r]=profile[i];
    g.grid(28,1,(u,v)=>at(tau*u,v?y:y0,v?r:r0),
      i===42?d:i===43?grey:r>r0?grey:r<r0?pale:stone);
  }
  D(0,0,9.644,.049,1.038,d,1.008,30);
  g.post(0,0,3.58,.522);
  g.post(0,0,2.72,3.545);
  g.post(0,0,1.77,9.68);
  g.post(0,0,.855,13.38,9.68);
  // Portrait medallions, engraved names and four curving reliefs.
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    L(at(a,2.993,1.985),at(a,2.993,2.095),.277,d,.271,10);
    L(at(a,3.117,2.103),at(a,2.865,2.103),.117,l,.071,7);
    L(at(a-.086,2.79,2.117),at(a+.086,2.79,2.117),.035,l,.035,6);
  }
  for(let i=0;i<16;i++){
    const a=i*tau/16;
    for(const j of sides)L(at(a+j*.013,2.048,2.519),at(a+j*.133,2.048,2.519),.021,d,.021,4);
  }
  for(let i=0;i<4;i++){
    const a=PI*.5*i;
    g.grid(10,1,(u,v)=>at(a+1.212*(u-.5),4.943+1.441*v,1.358),d);
    for(const y of [4.934,6.395])seam(g,c,Array.from({length:9},(_,j)=>at(a+(j-4)*.153,y,1.387)),.049,5);
    for(const j of sides){
      seam(g,c,[at(a,7.135,1.338),at(a+.279*j,7.219,1.338),at(a+.421*j,7.373,1.338)],.046);
      L(at(a+.243*j,7.209,1.334),at(a+.252*j,7.353,1.331),.056,c,.004,5);
    }
    // Vignettes keep the silhouettes of wagons, riders and traders just
    // proud of the dark panels. No copied photo texture.
    const relief=(u,v)=>at(a+u,5+v,1.397);
    for(let j=0;j<3;j++){
      const b=-.377+j*.355,h=.507+.169*sin(i*3+j*2);
      L(relief(b,.151),relief(b+.091,h+.187),.105,c,.074,5);
      L(relief(b+.085,h+.186),relief(b+.072,h+.332),.068,l,.056,5);
      L(relief(b+.067,h+.047),relief(b+.186,h+.134),.04,l,.03,4);
    }
    if(i%2===0)for(const j of sides){
      const ring=Array.from({length:9},(_,k)=>relief(.195*j+.132*sin(k*PI/4),.214+.177*cos(k*PI/4)));
      seam(g,l,ring,.021,4);
    }
  }
  // Shield with studded rim, crest, laurel and the central grizzly.
  skin(g,c,[[0,9.678,0,.59,.53],[0,9.898,-.054,.631,.583],[0,10.762,-.095,.518,.427],
    [0,11.353,-.047,.405,.369],[0,11.78,-.017,.432,.297],[0,12.178,-.012,.55,.366],
    [0,12.431,-.03,.489,.263],[0,12.587,-.015,.17,.156],[0,12.825,0,.15,.135]],16,
    (a,x,y,z,w,h,i)=>{const k=i<4?1+.06*sin(11*a):1;return [x+w*k*sin(a),y,z+h*k*cos(a)]});
  g.grid(16,5,(u,v)=>{
    const t=PI*u,k=1-v;
    return [(.511+.157*k)*cos(t),12.387-k*(2.632-.11*cos(7*t)),-.191-.18*sin(t)-k*(.306+.062*cos(8*t))];
  },d);
  portrait(g,0,13.029,.041,.307,c);
  D(0,.041,13.177,.133,.277,l,.313,14);
  for(let i=0;i<9;i++)L(at(i*tau/9,13.254,.262),at(i*tau/9,13.438,.344),.073,l,.011,5);
  limb(g,c,[[-.328,12.314,.047,.166],[-.594,11.95,.206,.119],[-.898,11.871,.532,.086],
    [-1.034,11.919,.683,.094]],8);
  limb(g,c,[[.321,12.315,.016,.172],[.497,12.105,.209,.136],[.569,11.831,.509,.145]],8);
  const base=[-.718,9.711,.525],tip=[-1.32,13.797,.898];
  L(base,tip,.036,l,.024,7);
  L(tip,[-1.35,14.02,.914],.088,l,.008,6);
  L([-1.61,13.396,.789],[-.948,13.464,.839],.036,d,.041,6);
  for(const i of sides)L([-1.28+.284*i,13.435,.817],[-1.28+.303*i,13.304,.816],.064,c,.014,5);
  O(.568,11.302,.568,.547,.976,.15,c,-.194,.096,14);
  O(.568,11.302,.625,.471,.871,.128,d,-.194,.096,14);
  for(let i=0;i<14;i++){
    const t=tau*i/14;
    L([.568+.468*sin(t)+.157*cos(t),11.302+.849*cos(t),.65],
      [.568+.468*sin(t)+.157*cos(t),11.302+.849*cos(t),.733+.071*cos(t)],.031,l,.026,5);
  }
  O(.568,11.466,.733,.233,.28,.094,c,0,0,8);
  O(-.166,10.195,-.479,.754,.475,.421,d,0,0,11);
  O(-.739,10.284,-.254,.366,.288,.319,c,0,0,9);
  O(-.967,10.252,-.129,.21,.128,.167,c,0,0,8);
  for(const s of sides){
    O(-.732+.134*s,10.535,-.26,.091,.102,.068,d,0,0,6);
    L([s*.409,10.181,-.366],[s*.41,9.678,-.366],.166,c,.13,7);
  }
  // A long cross in plan. The east pedestal survives, intentionally empty.
  const pier=(x,z,a,h,w,t)=>{
    frame(x,z,a);
    const b=grade(g,w,t);
    cornice(g,0,[[b,w,t],[.28,w,t,grey],[.28,w-.085,t-.085,pale],
      [.482,w-.085,t-.085,stone],[.591,w-.218,t-.218,stone],
      [h-.406,w-.218,t-.218,stone],[h-.39,w-.201,t-.201,pale],
      [h-.218,w-.201,t-.201,stone],[h-.112,w-.036,t-.036,grey],
      [h-.032,w-.036,t-.036,stone],[h,w-.154,t-.154,pale]]);
    g.contact(0,0,2*w,2*t,h);
    for(const s of sides){
      const x=.433*s;
      for(let j=0;j<5;j++){
        const p=a=>[x+.069*sin(a),h-.311+.069*cos(a),t-.197];
        g.face([[x,h-.311,t-.197],p(j*tau/5),p((j+2)*tau/5)],d);
      }
    }
  };
  pier(0,-7.192,PI,2.03,1.333,1.3932);
  // Seated figures use their own posture, folded fabric, attributes and pose.
  for(const side of sides){
    const commerce=side===1,h=commerce?1.94:1.886;
    pier(side*4.82,0,side*PI/2,h,1.121,1.3776);
    g.contact(0,0,1.33,1.638,h+1.47,0,h);
    B(0,h+.071,0,1.234,.142,1.686,d);
    B(0,h+.451,-.35,.892,.723,.622,grey);
    const x=commerce?-.124:.052;
    skin(g,c,[[0,h+.132,.009,.561,.725],[0,h+.256,.044,.564,.728],
      [0,h+.617,.021,.453,.623],[0,h+.899,.021,.493,.667],[0,h+1.013,.033,.346,.414],
      [x,h+1.197,-.238,.258,.206],[x,h+1.419,-.255,.323,.262],
      [x,h+1.567,-.261,.37,.212],[x,h+1.655,-.258,.146,.136],
      [x,h+1.782,-.239,.121,.119]],12,(a,X,y,z,w,t,i)=>{
        const k=1+.088*sin(6*a+.5*i);
        return [X+w*k*sin(a),y+(i===3?.077*sin(a):0),z+t*k*cos(a)];
      });
    for(const j of sides){
      // Shins wrapped in drapery and the projecting toe of one sandal.
      const a=j*.25,b=commerce&&j===1?.192:.038;
      limb(g,c,[[a,h+.254+b,.601,.171],[a,h+.51+b,.473,.189],
        [a,h+.913+b,.424,.209],[a*.69,h+.873,-.112,.224]],8);
      O(a,h+.216+b,.696,.122,.082,.22,d,0,0,7);
      seam(g,l,[[a*.71,h+.28+b,.738],[a*.76,h+.601+b,.608],[a*.79,h+.99+b,.542],
        [a*.51,h+1.052,-.133]],.024,5);
    }
    portrait(g,x,h+1.853,-.202,.182,d,commerce?-.34:.14);
    if(commerce){
      O(x,h+2.011,-.312,.115,.111,.131,c,0,0,7);
      limb(g,c,[[x-.255,h+1.527,-.237,.115],[-.454,h+1.141,-.112,.096],
        [-.359,h+1.073,.274,.067]],7);
      limb(g,c,[[x+.284,h+1.505,-.234,.132],[.396,h+1.329,-.106,.096],
        [.142,h+1.582,.239,.073]],7);
      L([-1.051,h+.374,.33],[.429,h+1.929,.186],.038,l,.034,7);
      B(-.951,h+.465,.322,.169,.901,.065,c,0,-.758,-.082);
    }else{
      for(let j=0;j<8;j++)L([x+.155*sin(tau*j/8),h+1.927,-.202+.155*cos(tau*j/8)],
        [x+.178*sin(tau*j/8+.27),h+2.051,-.202+.179*cos(tau*j/8+.27)],.028,l,.005,4);
      limb(g,c,[[x-.32,h+1.515,-.278,.117],[-.402,h+1.196,-.194,.088],
        [-.379,h+1.084,.248,.064]],7);
      limb(g,c,[[x+.305,h+1.527,-.263,.119],[.546,h+1.082,-.293,.103],
        [.503,h+.834,.042,.067]],7);
      limb(g,d,[[.356,h+.327,-.339,.013],[.53,h+.745,-.052,.097],
        [.553,h+1.096,.184,.142],[.541,h+1.223,.268,.192]],10);
      for(let i=0;i<6;i++)O(.538+.125*sin(tau*i/6),h+1.239+.072*cos(i),.25+.123*cos(tau*i/6),
        .069,.068,.068,i%2?l:c,0,0,6);
      O(-.379,h+1.103,.251,.076,.074,.077,l,0,0,6);
    }
  }
  // In '49. A seated miner presents his find in an open palm. The other
  // two lean in, one upright and one kneeling beside the tools.
  const h=2.014;
  pier(0,7.192,0,h,1.333,1.3932);
  g.contact(0,0,1.914,1.762,3.574,0,h);
  B(0,h+.084,0,1.908,.168,1.847,d);
  for(let i=0;i<5;i++)O(-.623,h+.236+i*.109,-.119,.291,.151,.244,c,i*.14,0,6);
  const head=(x,y,z,r,look,hat,beard)=>{
    portrait(g,x,y,z,r,d,look);
    if(hat){
      O(x,y+r*.663,z,r*1.65,.035,r*1.62,c,-.09,.186,8);
      D(x,z,y+r*.577,r*.894,r*.948,d,r*.753,9);
    }
    if(beard)L([x,y-.09,z+.031],[x+.054*sin(look),y-.332,z+.104],.121,d,.018,7);
  };
  function boot(x,y,z){
    O(x,y,z,.122,.103,.214,d,0,0,7);
    L([x,y+.01,z-.052],[x,y+.314,z-.098],.101,c,.133,7);
  }
  // Standing prospector at the back.
  for(const s of sides){
    boot(.171*s,2.264,-.388);
    L([s*.163,2.458,-.462],[.014+s*.12,3.267,-.435],.108,c,.145,8);
  }
  limb(g,c,[[0,3.127,-.427,.259,.177],[.023,3.346,-.463,.224,.151],
    [.071,3.74,-.425,.327,.192],[.034,3.89,-.413,.133,.128],[.04,3.986,-.391,.104]],9);
  head(.028,4.026,-.336,.17,-.318,true,true);
  limb(g,c,[[-.173,3.777,-.474,.11],[-.442,3.674,-.297,.096],[-.653,3.567,-.03,.067]],7);
  limb(g,c,[[.325,3.728,-.412,.098],[.427,3.571,-.373,.082],[.47,3.686,-.121,.059]],7);
  L([.295,2.215,-.313],[.494,3.872,-.117],.026,l,.022,5);
  // Left man sits on layered stone.
  boot(-.671,2.271,.656);
  limb(g,c,[[-.703,2.491,.527,.126],[-.526,2.779,.357,.139],[-.517,2.786,-.101,.167]],8);
  limb(g,c,[[-.589,2.785,-.167,.181],[-.631,3.007,-.125,.211],[-.612,3.358,-.056,.275],
    [-.562,3.508,.071,.107],[-.526,3.579,.103,.094]],9);
  head(-.488,3.652,.143,.163,.936,true,false);
  limb(g,c,[[-.732,3.307,.053,.115],[-.628,2.965,.341,.101],[-.341,2.911,.436,.073],
    [-.114,2.943,.419,.069]],8);
  limb(g,c,[[-.442,3.308,.021,.107],[-.298,3.043,.079,.089],[-.121,2.936,.417,.065]],7);
  O(-.08,2.951,.429,.104,.054,.074,c,0,0,6);
  O(-.045,3.014,.431,.041,.031,.036,0xb2a375,0,0,6);
  // Bearded man kneels with one hand braced against the raised knee.
  boot(.707,2.274,.643);
  limb(g,c,[[.706,2.49,.578,.105],[.653,2.864,.421,.154],[.517,2.728,-.012,.151],
    [.33,2.637,.032,.128],[.26,2.266,.366,.126],[.349,2.251,-.166,.119]],8);
  limb(g,c,[[.478,2.646,-.029,.185],[.48,2.931,-.005,.202],[.375,3.246,.093,.269],
    [.267,3.373,.129,.147],[.247,3.407,.161,.101]],9);
  head(.23,3.452,.209,.17,-.717,false,true);
  limb(g,c,[[.551,3.246,.043,.111],[.811,3.065,.148,.086],[.666,2.796,.478,.074]],7);
  limb(g,c,[[.194,3.212,.109,.107],[.106,2.951,.424,.101],[.015,2.59,.577,.061]],8);
  L([-.842,2.533,.435],[.366,2.206,.713],.031,l,.023,6);
  L([.354,2.2,.465],[.364,2.21,.831],.036,d,.057,5);
}

export function sunsetbay({id,x,z,work},ground,{parent},store,offset){
  const draw=id==='sunsetbay-411095145'?bolivar:
    id==='sunsetbay-550601226'?pioneer:id==='sunsetbay-12423981705'?portal:null;
  if(!draw)return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  draw(g,work.yaw);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:draw===portal?.36:.68,metalness:draw===portal?.53:.167
  }));
  const mesh=new T.Mesh(geometry,material);
  geometry.addEventListener('dispose',()=>material.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
