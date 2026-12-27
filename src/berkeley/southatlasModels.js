import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Original studies after the installation views linked in southatlasArt.
// Coordinates in metres, Y up. Contact and mesh share the local presentation
// angle. All small details go into the same vertex-coloured indexed mesh.
export function southatlas({id,x,z,work},ground,{parent},store,offset){
  const g=carvedStone(x,z,ground,store,offset);
  const {frame,grade,block,beam,oval,face,grid,contact,post,disk,hoop}=g;
  const {PI,cos,sin,abs,max,min}=Math, tau=2*PI, sides=[-1,1];
  const iron=0x3b3635,rust=0x84452c,copper=0xbc7546,gold=0xe7af42,
    brass=0xb47a2d,light=0xffe396,sky=0xc2e4ea,slate=0x52565b,
    charcoal=0x28252a,cream=0xe7ddc9,concrete=0xb5ab9c,shadow=0x6d645c;
  frame(0,0,work.yaw);
  // Reproducible variation for broken edges and weathering.
  let seed=3491;
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const pick=colors=>colors[Math.floor(rand()*colors.length)];
  const rod=(p,q,r,c,t=r)=>beam(p,q,r,c,t,6);
  const bead=(a,y,b,w,h,d,c,lean=0,pitch=0)=>oval(a,y,b,w,h,d,c,lean,pitch,8);
  function stroke(ps,r,c){
    for(let j=1;j<ps.length;j++)rod(ps[j-1],ps[j],r,c);
  }
  // Join polygonal sections with independent edges for hard creases.
  function join(rings,c,cap=c){
    face(rings[0].slice().reverse(),cap);
    for(let j=1;j<rings.length;j++){
      const u=rings[j-1],v=rings[j];
      u.forEach((p,i)=>{
        const k=(i+1)%u.length;
        face([p,u[k],v[k],v[i]],typeof c==='function'?c(i,j):c);
      });
    }
    face(rings.at(-1),cap);
  }
  const loop=(n,fn)=>Array.from({length:n},(_,i)=>fn(i*tau/n,i));
  function rock(a,y,b,w,h,d,palette,n=7){
    const angles=loop(n,t=>[t+rand()*.32,.78+rand()*.24]);
    const rings=[[-.08,.87],[.48,1],[.93,.63]].map(([v,s])=>
      angles.map(([t,k])=>[a+w*k*s*sin(t),y+h*(v+.12*rand()),b+d*k*s*cos(t)]));
    join(rings,()=>pick(palette),palette[0]);
  }
  switch(id){
  case 'southatlas-book-of-stars':{
    // Two rough-edged leaves on an open cage of rusted pipe.
    for(const side of sides){
      const top=(u,v)=>[side*(.025+u),1.01+.255*u,v];
      const outline=[[0,-.48],[.61,-.51],[.76,-.41],[.8,.16],[.74,.42],[.5,.51],[0,.46]];
      join([-.105,0].map(y=>outline.map(([u,v])=>{
        const p=top(u,v);p[1]+=y;return p;
      })),0x544640,side<0?0x818582:0x686e70);
      for(let i=0;i<4;i++){
        const u=.09+i*.16,a=side*(u+.025);
        for(const b of [-.32,.32]){
          rod([a,-.1,b],[a,.928+.255*u,b],.016,i%2?rust:iron);
          if(i%2&&b>0)rod([a,.2,b],[a,.2,-b],.012,copper);
        }
      }
      for(const y of [.24,.55,.82])rod([side*.08,y,-.32],[side*.62,y,-.32],.014,rust);
      const stars=side===1?[[.11,-.33],[.31,-.24],[.25,-.05],[.5,.04],[.59,.32]]:
        [[.17,.23],[.43,.28],[.54,.09],[.32,-.08],[.4,-.37],[.6,-.28]];
      const dots=stars.map(([u,v])=>top(u,v));
      stroke(dots,.005,0xa8cbcf);
      dots.forEach(([a,y,b],i)=>{
        disk(a,b,y-.01,.022,.021,copper,.017,8);
        if(i%2===0)rod([a,y+.01,b],[a,y+.045,b],.009,sky,.004);
      });
      for(let j=0;j<9;j++){
        const b=rand()*.78-.39;
        rod(top(.026,b),[side*.014,.37*rand(),b+.018],.0035,sky,.001);
      }
    }
    contact(0,0,1.6,1,1.15);
    break;
  }
  case 'southatlas-turborage':{
    block(0,.014,0,8.4,.05,2.4,0xd1c7bb);
    for(let j=0;j<3;j++){
      const a=(j-1)*3.19,b=[.08,-.12,.03][j],base=grade(a,b);
      const skin=(u,v)=>{
        const t=u*tau,y=v*2.4;
        const scar=max(0,1-abs(v-[.53,.68,.45][j])*3.4);
        const r=.206+.009*sin(9*t+55*v)+scar*(.034*cos(3*t+9*v+j)-.045);
        return [a+r*sin(t)+scar*.07*cos(j*3),base+y,b+r*cos(t)];
      };
      grid(18,25,skin,0xd6d0c6);
      face(loop(18,t=>skin(t/tau,1)),cream);
      for(let k=0;k<39;k++){
        const u=rand(),v=.15+.73*rand();
        face([skin(u,v),skin(u+.11,v+.034),skin(u+.065,v+.011)],pick([concrete,cream,0xafa69c]));
      }
      post(a,b,.225,base+2.4);
    }
    break;
  }
  case 'southatlas-lost-home':{
    const half=y=>.37-y*.041;
    for(const s of sides)for(const t of sides){
      const leg=y=>[s*half(y),y,t*half(y)];
      rod(leg(-.1),leg(6.49),.032,rust,.019);
      block(s*.37,.018,t*.37,.13,.036,.13,iron);
      for(let j=0;j<15;j++){
        const y=.2+j*.445,p=leg(y);
        rod(p,s===t?[-p[0],y,p[2]]:[p[0],y,-p[2]],.014,iron);
      }
    }
    block(0,6.48,0,.32,.04,.33,iron);
    const roof=b=>[[-.138,6.5,b],[.138,6.5,b],[.138,6.7,b],[0,6.8,b],[-.138,6.7,b]];
    join([roof(-.15),roof(.15)],i=>[slate,0x7797a9,sky,0xf5fcff,0x99bed5][i],0xbddeed);
    stroke(roof(.151),.005,0xf5fdff);
    contact(0,0,.8,.8,6.5);
    break;
  }
  case 'southatlas-stone-circle':{
    const breccia=[0x825039,0x4c3130,0xb28766,0x613c2d,0x714137];
    for(let i=0;i<20;i++){
      const t=i*tau/20+.09*rand(),r=14.2+rand()*.86;
      const a=sin(t)*r,b=cos(t)*r,h=.54+rand()*.98,w=.49+rand()*.59,y=grade(a,b);
      rock(a,y,b,w,h,.71,breccia);
      for(let k=0;k<5;k++)bead(a+w*(rand()-.5),y+h*.94,b+rand()*.53-.26,.09,.065,.11,pick(breccia));
      post(a,b,w*.83,y+h);
    }
    for(const s of sides){
      rock(0,0,s*.51,1.52,.67,.5,breccia,11);
      const cut=(a,b)=>[a,.67+.23*b,s*(.06+b)];
      face([cut(-1.36,.09),cut(-.94,.86),cut(.8,.81),cut(1.34,.39),cut(1.09,0),cut(-1,0)],0xd1bdad);
      for(let j=0;j<33;j++){
        const a=rand()*1.87-.95,b=rand()*.61+.08;
        const fleck=[cut(a,b),cut(a+.12,b+.04),cut(a+.05,b+.08)];
        fleck.forEach(p=>p[1]+=.008);
        face(fleck,pick([cream,shadow,0x957569]));
      }
      contact(0,s*.5,2.55,.98,.82);
    }
    break;
  }
  case 'southatlas-wishing-well':{
    // Staggered courses with an open shaft and a dark inner lip.
    disk(0,0,-.1,1.92,.58,shadow,.58,24);
    for(let j=0;j<15;j++)for(let i=0;i<14;i++){
      const t=(i+j*.5)*tau/14;
      block(.552*sin(t),.063+j*.122,.552*cos(t),.25,.115,.11+rand()*.045,
        pick([0xae865d,0xd2af84,0xb69773,0x997453]),t);
    }
    disk(0,0,1.82,.025,.512,charcoal);
    hoop(0,1.86,0,.556,.065,cream,PI/2);
    for(const s of sides){
      block(s*.51,2.21,0,.096,.86,.105,rust);
      for(const b of sides)rod([s*.51,2.15,0],[s*.51,2.57,b*.47],.034,copper);
      block(0,2.79,s*.31,1.49,.064,.786,0xa74e35,0,0,s*.623);
      for(let i=-5;i<=5;i++)block(.133*i,2.818,s*.31,.018,.028,.78,0xc66d4c,0,0,s*.623);
    }
    rod([-.66,2.08,0],[.72,2.08,0],.055,iron);
    stroke([[.72,2.08,0],[.72,1.9,.1],[.86,1.9,.1]],.024,rust);
    for(let i=-3;i<=3;i++)hoop(i*.03,2.08,0,.073,.017,0xb49265,0,PI/2,12);
    rod([0,2.08,.067],[0,1.81,.067],.012,shadow);
    post(0,0,.65,1.92);
    break;
  }
  case 'southatlas-found-objects':{
    const silver=0xbccad3;
    grid(40,4,(u,v)=>[2.6*v*sin(tau*u),.026-.04*v**9,2.2*v*cos(tau*u)],0xb69d84);
    // Fork, olive, hooked rod, two splinters and a folded ribbon.
    g.tube([[-.83,.084,1.67],[-.85,.112,1.31],[-.59,.127,1.26],[-.43,.085,1.56]],.089,silver,false,8,14);
    for(const [a,b] of [[-.83,1.67],[-.43,1.56]])bead(a,.084,b,.09,.092,.09,silver);
    oval(-1.29,.153,-.08,.36,.17,.21,silver,.16);
    g.tube([[1.42,.071,-.77],[1.02,.137,-1.04],[.81,.11,-.87],[.98,.088,-.72]],.09,silver);
    for(const [a,b,t] of [[.03,-1.71,-.74],[1.91,.28,1.03],[-1.72,-1,.33]]){
      block(a,.078,b,.46,.11,.135,silver,t,.13);
      bead(a,.1,b,.083,.079,.12,0xe0e8eb);
    }
    grid(12,3,(u,v)=>[.66+.56*u,.12+.075*sin(7*u+v),.88+.21*v+.1*cos(4*u)],silver);
    contact(-1.29,0,.62,.4,.32);
    break;
  }
  case 'southatlas-ndoro':{
    // Spaced rebar follows a shell spiral. Leave the winding aisle open.
    const total=2.93*PI;
    for(let t=0;t<=total;){
      const r=2.03-1.62*t/total,a=r*sin(t),b=r*cos(t);
      const h=4.8-.09*(1+sin(3*t));
      rod([a,-.15,b],[a,h,b],.021,pick([iron,0x563727,0x70503b]));
      post(a,b,.035,h);
      t+=.133/r;
    }
    break;
  }
  case 'southatlas-morphic-resonance':{
    // Profile study. Hips on the ground, chin down, hands behind the body.
    const dark=0x393937,ash=0x555551,ore=[0x504f49,0x343637,0x696660,0x454748];
    function masonry(p,q,r,s,n=7){
      beam(p,q,r,dark,s,11);
      // Independent, angular patches follow a tapered section of the body.
      const axis=new T.Vector3(...q).sub(new T.Vector3(...p)).normalize();
      const u=axis.clone().cross(new T.Vector3(0,0,1)).normalize(),v=u.clone().cross(axis);
      const at=(t,a,k)=>{
        const rad=(r+(s-r)*t)*k;
        return p.map((m,i)=>m+(q[i]-m)*t+rad*(u.getComponent(i)*cos(a)+v.getComponent(i)*sin(a)));
      };
      for(let j=0;j<n;j++)for(let i=0;i<9;i++){
        const a=(i+j*.47)*tau/9,t=(j+.035)/n,b=(j+.94)/n;
        const mid=at((t+b)*.5,a+.33,1.12+rand()*.05);
        const corners=[at(t,a,1),at(t,a+.65,1),at(b,a+.7,1),at(b,a+.05,1)];
        const c=pick(ore);
        corners.forEach((p,k)=>face([p,corners[(k+1)%4],mid],c));
      }
    }
    oval(.31,.34,0,.51,.36,.5,dark);
    masonry([.32,.38,0],[.77,1.67,0],.364,.34,9);
    oval(.68,1.43,0,.374,.513,.48,ash,-.25);
    for(const s of sides){
      const hip=[.26,.36,.254*s],knee=[-.52,.99,s*.33],ankle=[-1.58,.18,.36*s],
        shoulder=[.83,1.68,s*.456],elbow=[1.39,.91,s*.53],wrist=[1.86,.119,.62*s];
      masonry(hip,knee,.302,.212);
      bead(...knee,.211,.214,.202,ash);
      masonry(knee,ankle,.188,.103,8);
      oval(-1.797,.113,.364*s,.415,.107,.167,dark,.14);
      for(let j=0;j<5;j++)bead(-2.13+j*.031,.055,(.263+j*.052)*s,.093,.046,.037,ash);
      bead(...shoulder,.236,.234,.204,ash);
      masonry(shoulder,elbow,.18,.14,6);
      masonry(elbow,wrist,.149,.083,6);
      bead(1.947,.084,.62*s,.195,.084,.117,dark);
      for(let j=0;j<4;j++)rod([2,.078,s*(.55+j*.043)],[2.24-.016*j,.026,s*(.523+j*.063)],.027,ash);
      contact(1.5,.55*s,1.47,.32,1.2);
    }
    masonry([.78,1.68,0],[.553,2.04,0],.234,.174,3);
    oval(.48,2.2,0,.29,.309,.25,dark,-.31);
    oval(.373,2.066,0,.217,.229,.214,ash,-.26);
    bead(.252,1.926,0,.113,.086,.128,dark);
    for(const s of sides){
      bead(.529,2.149,.232*s,.068,.103,.045,ash,-.28);
      bead(.522,2.148,.264*s,.034,.063,.017,charcoal);
      bead(.195,2.149,.101*s,.054,.03,.076,charcoal,.23);
      rod([.158,2.19,.064*s],[.257,2.225,.192*s],.032,ash);
    }
    rod([.201,2.174,0],[.104,2.053,0],.032,ash,.063);
    rod([.16,1.986,-.079],[.16,1.986,.079],.014,charcoal);
    contact(0,0,1.96,1.12,1.8);
    contact(-1.45,0,1.56,1.04,.61);
    break;
  }
  case 'southatlas-days':{
    block(0,.092,0,6,.21,4,charcoal);
    block(0,.211,0,5.98,.035,3.98,0x454343);
    // Low-poly aggregates on a shallow rise, with two larger outcrops.
    const rubble=[0x684849,0x3a323a,0x493538,0x735956,0x292830,0x8c6864];
    for(let j=0;j<15;j++)for(let k=0;k<24;k++){
      const a=(k-11.5)*.222+rand()*.07,b=(j-7)*.222+rand()*.07;
      const h=.09+rand()*.22+.14*(1-(a/2.8)**2)*(1-(b/1.9)**2);
      const tip=[a+.1*rand(),.2+h,b-.04];
      const ring=loop(5,t=>[a+.21*sin(t),.213+rand()*.02,b+.193*cos(t)]);
      ring.forEach((p,i)=>face([p,ring[(i+1)%5],tip],pick(rubble)));
    }
    rock(-.94,.36,-.38,.43,.56,.41,rubble);
    rock(.82,.33,-.57,.47,.49,.35,rubble);
    contact(0,0,6,4,.54);
    break;
  }
  case 'southatlas-desert-rose':{
    // Each petal has a convex back, a concave bowl and a narrow exposed rim.
    function petal(a,y,b,r,h,tilt,turn){
      const at=(u,v,k)=>{
        const X=r*sin(v)*cos(tau*u),Y=r*sin(v)*sin(tau*u),Z=h*cos(v)*k;
        const dy=Y*cos(tilt)-Z*sin(tilt),dz=Y*sin(tilt)+Z*cos(tilt);
        return [a+X*cos(turn)+dz*sin(turn),y+dy,b+dz*cos(turn)-X*sin(turn)];
      };
      for(const k of [1,.94])grid(24,8,(u,v)=>at(u,v*1.57,k),k===1?0x392f2c:0x211b19);
      grid(24,1,(u,v)=>at(u,1.53+.04*v,1),0x936d49);
    }
    petal(-.21,.464,.425,.507,.266,.32,-.47);
    petal(.212,.389,-.135,.533,.312,1.07,.65);
    petal(-.32,.819,-.145,.477,.412,.82,-.92);
    petal(.238,.855,-.25,.454,.455,.74,1.34);
    petal(.36,.49,.025,.482,.255,1.21,-.31);
    post(0,0,.736,1.22);
    break;
  }
  case 'southatlas-writing-footprints':{
    const folds=(a,b)=>.13+.035*sin(24*b+1.6*a)+.014*cos(43*b-3*a)
      +.081*Math.exp(-12*(a+.5)**2)*(.52+.48*sin(14*b-3*a));
    const p=(a,b)=>[a,folds(a,b),b];
    grid(28,44,(u,v)=>p(1.6*u-.8,1.16*v-.58),0x59595b);
    for(const s of sides){
      grid(44,1,(u,v)=>[.8*s,folds(.8*s,1.16*u-.58)*v,1.16*u-.58],iron);
      grid(28,1,(u,v)=>[1.6*u-.8,folds(1.6*u-.8,.58*s)*v,.58*s],slate);
    }
    const mark=(t,r)=>{
      const q=p(1.34*r*cos(t),r*sin(t));q[1]+=.007;return q;
    };
    for(let j=0;j<86;j++){
      const t=j*tau/86;
      stroke([mark(t,.386),mark(t+.01,.444),mark(t+.044,.443)],.005,cream);
      if(j%3)rod(mark(t+.024,.39),mark(t+.039,.425),.004,cream);
    }
    for(let j=0;j<8;j++)for(let k=0;k<10;k++){
      const a=-.32+rand()*.62,b=-.24+j*.068;
      rod(p(a,b),p(a+.043,b),.005,concrete);
    }
    contact(0,0,1.6,1.16,.2);
    break;
  }
  case 'southatlas-villa-untitled-i':{
    block(0,.744,0,.84,1.53,.79,0x453931);
    block(0,1.583,0,.55,.146,.43,charcoal);
    const patina=0x615143,br=0x443b35;
    // Alternating keys link the asymmetrical tiers, leaving through-slots.
    for(const [a,h,b,w,l,d,c] of [
      [0,.21,0,.34,.13,.28,patina],[-.106,.345,.03,.107,.25,.31,br],
      [.095,.436,0,.11,.518,.18,patina],[.154,.371,.087,.168,.103,.214,br],
      [-.15,.52,0,.224,.108,.263,patina],[-.063,.628,.045,.097,.16,.213,br],
      [-.259,.783,0,.138,.213,.312,br],[.264,.782,0,.121,.212,.247,patina],
      [-.09,.79,0,.179,.238,.243,patina],[.118,.767,.02,.145,.18,.213,br],
      [0,.883,0,.592,.05,.172,br],[0,.996,0,.149,.2,.146,patina],
      [0,1.125,0,.264,.07,.24,br]
    ])block(a,1.51+h,b,w,l,d,c);
    contact(0,0,.84,.79,2.67);
    break;
  }
  case 'southatlas-reach-you':{
    for(const s of sides){
      const a=s*5.42,y=grade(a,0),end=s*2.88;
      beam([a,y-.12,0],[end,y+5.9,0],.124,0x574027,.08);
      block(end,y+5.72,0,.095,.092,1.19,iron,0,s*.41);
      post(a,0,.15,y+1.4);
      for(let i=-1;i<=1;i++){
        const b=i*.46;
        disk(end,b,y+5.76,.116,.045,shadow,.055,7);
        for(let j=0;j<2;j++)disk(end,b,y+5.82+j*.046,.021,.081,0x73867f,.055,8);
        const len=1.19+.55*rand();
        g.tube([[end,y+5.87,b],[end-s*.54,y+5.4,b],[end-s*len,y+5.22-i*.18,b+.036]],
          .011,iron,false,4,8);
      }
    }
    break;
  }
  case 'southatlas-relic':{
    for(const [a,b,h,r] of [[-3,.95,5.75,.36],[.12,-1.23,6,.45],[2.64,1.42,4.81,.29],[-2,-1.9,2.85,.22]]){
      const y=grade(a,b);
      const bark=(u,v)=>{
        const t=tau*u,l=r*(1+.079*cos(7*t+v*61)+.043*sin(t*12-v*97)+.055*cos(18*t+v*26));
        return [a+l*sin(t),y+v*h,b+l*cos(t)];
      };
      grid(16,32,bark,0xc5bfb6);
      face(loop(16,t=>bark(t/tau,1)),cream);
      for(let j=0;j<155;j++){
        const u=rand(),v=.94*rand();
        const p=bark(u,v),q=bark(u+.043,v+.021),t=bark(u-.012,v+.044);
        q[0]+=.05*sin(tau*u);q[2]+=.05*cos(tau*u);
        face([p,q,t],pick([0x827e7a,cream,0xaea499,0xe1dbd1]));
      }
      post(a,b,r,y+h);
    }
    break;
  }
  case 'southatlas-facing-the-sun':{
    // Six separate parallel wedges. The narrow polished ends are split by
    // a cross and two horizontal slots. Muted bands suggest reflected lawn.
    const bands=[0x657c51,0x8c9d66,0xaeb8a2,0x4b5a42,0xc7d5cf,0xdee5e0];
    for(const s of sides)for(let j=0;j<3;j++){
      const a=s*.193,y=.568+j*.75,b=2.135,run=1.557;
      const section=x=>[[x,y,b],[x,y+.675,b],[x,0,b-run*(y+.675)],[x,0,b-run*y]];
      join([section(a-.165),section(a+.165)],0x50342a,0x684334);
      for(let k=0;k<2;k++)block(a,y+.16875+.3375*k,b+.004,.329,.338,.012,bands[j*2+k]);
      contact(a,b-run*(y+.34),.34,1.045,.24);
    }
    contact(0,.88,.72,2.5,2.74,0,.44);
    break;
  }
  case 'southatlas-you-were-there':{
    // Broken planes of the gilded outcrop. One dark uncoated flank.
    const surfaces=[0x9b722f,0xf2bf51,0xdfa335,light,0xb88127];
    const rings=[[-.075,.56,0],[.23,.61,0],[.46,.48,.082],[.7,.32,.144],[.765,.19,.17]]
      .map(([y,r,a])=>loop(13,t=>[a+sin(t)*r*(.85+.2*rand()),y+rand()*.049,cos(t)*r*(.78+.24*rand())]));
    for(let j=1;j<rings.length;j++)for(let i=0;i<13;i++){
      const k=(i+1)%13,a=rings[j-1][i],b=rings[j-1][k],c=rings[j][k],d=rings[j][i];
      const v=a.map((m,l)=>(m+b[l]+c[l]+d[l])*.26);
      for(const [p,q] of [[a,b],[b,c],[c,d],[d,a]])face([p,q,v],i>=5&&i<=8?shadow:pick(surfaces));
    }
    face(rings.at(-1),gold);
    post(0,0,.55,.8);
    break;
  }
  case 'southatlas-settlement':{
    // Each house has a pentagonal gable. Set the village into the local bank.
    const plaster=[0xf1dfc8,0xdbc7b5,0xeae4d9,0xcdbda8];
    for(let j=0;j<9;j++)for(let i=0;i<17;i++){
      const a=(i-8)*.415+rand()*.15,b=(j-4)*.47+rand()*.14;
      if(abs(a)+.64*abs(b)>4.16||rand()<.095)continue;
      const y=grade(a,b),w=.111+rand()*.072,h=.18+rand()*.19;
      const t=rand()*PI,c=cos(t),s=sin(t),lean=(rand()-.5)*.56;
      const gable=v=>[[-w,-.09],[w,-.09],[w,h],[0,h+w],[-w,h]].map(([u,k])=>
        [a+(u+k*lean)*c+v*s,y+k,b+v*c-(u+k*lean)*s]);
      join([gable(-w),gable(w)],pick(plaster),pick(plaster));
    }
    contact(0,0,6.6,3.99,.44);
    break;
  }
  case 'southatlas-parenthesis':{
    const bronze=0x99502d,shine=0xc57e4d,shade=0x562e23;
    const rect=(y,w,d)=>[[-w,y,-d],[-w,y,d],[w,y,d],[w,y,-d]];
    join([rect(-.09,.735,.624),rect(.621,.638,.553)],0x3a3430);
    join([rect(.615,.696,.594),rect(.76,.635,.55)],0x48403a);
    for(let j=0;j<3;j++)block(0,.095+j*.095,-.91+.13*j,.86,.19+j*.19,.15,iron);
    // Interrupted edges are deliberate. The visitor supplies the missing body.
    const contour=[
      [.765,-.136,-.012],[.84,-.141,.012],[1.3,-.142,.034],[1.48,-.16,.092],
      [1.58,-.171,.15],[1.75,-.177,.179],[1.84,-.169,.121],[1.96,-.179,.089],
      [2.08,-.195,.077],[2.17,-.189,.047],[2.224,-.128,.105]
    ];
    join(contour.map(([y,l,r])=>Array.from({length:9},(_,i)=>{
      const u=i/8;
      return [l+(r-l)*u,y,.037+.081*sin(PI*u)];
    })),bronze);
    bead(-.076,.79,.116,.081,.041,.136,shade);
    rod([-.16,1.72,.091],[.143,1.727,.09],.033,shade);
    block(-.034,1.728,.13,.07,.046,.02,shine);
    for(const s of sides){
      const a=s*.078-.033;
      block(a,1.973,.113,.101,.115,.035,bronze);
      block(a,2.029,.129,.116,.035,.015,shine);
      block(a,1.972,.139,.015,.079,.009,shade);
      rod([a,2.178,.076],[-.026,2.094,.116],.012,shine);
    }
    for(let i=0;i<5;i++)bead(-.036,1.827+i*.063,.125,.008,.009,.008,light);
    // The peak of the cap overhangs a narrow surviving slice of face.
    rod([-.054,2.191,0],[-.027,2.266,.006],.068,shade,.056);
    const profile=[[.05,2.21],[-.068,2.24],[-.102,2.29],[-.082,2.365],[-.096,2.432],[.047,2.478]];
    for(let i=1;i<profile.length;i++){
      const [a,y]=profile[i-1],[b,v]=profile[i];
      face([[a,y,.071],[b,v,.071],[b+.059,v,-.046],[a+.048,y,-.052]],bronze);
    }
    bead(-.069,2.344,.086,.038,.078,.057,bronze);
    bead(-.082,2.374,.137,.019,.007,.008,shade);
    bead(-.096,2.327,.139,.016,.022,.024,shine);
    rod([-.108,2.292,.128],[-.049,2.289,.128],.006,shade);
    bead(.001,2.46,.043,.11,.045,.094,bronze,.22);
    bead(-.063,2.423,.11,.063,.014,.062,shade,.2);
    rod([-.161,2.1,.01],[-.449,2.245,.033],.104,bronze,.075);
    rod([-.449,2.245,.033],[-.643,2.438,.044],.076,bronze,.037);
    rod([-.409,2.225,.03],[-.433,2.239,.032],.083,shade);
    bead(-.675,2.47,.041,.064,.043,.025,shine,-.68);
    for(let i=0;i<4;i++)rod([-.697,2.487,.026+i*.013],[-.759+i*.011,2.54+i*.013,.025+i*.013],.009,shine,.006);
    rod([-.654,2.483,.064],[-.655,2.546,.066],.012,bronze,.007);
    rod([.205,1.766,.022],[.197,1.609,.04],.064,bronze,.043);
    block(.211,1.757,.018,.143,.05,.118,shine);
    bead(.193,1.568,.059,.048,.069,.031,bronze);
    for(let j=0;j<4;j++)rod([.154+j*.02,1.56,.07],[.145+j*.02,1.501,.084],.01,shade);
    contact(0,0,1.46,1.29,.76);
    contact(0,-.79,.86,.45,.48);
    break;
  }
  case 'southatlas-future-fables':{
    // A continuous round cage interrupted by a two-metre doorway.
    const r=3.048,n=32,step=tau/n,h=4.572;
    const rubble=[0xf5ebdf,0xbeb3a6,0xeee8d8,0xd8c3ad,0xc0c3bf,0xe4dcd8];
    for(const y of [.062,1.503,3.005,4.52]){
      const gap=y<3?2*step:0;
      // One continuous hoop per level. Only the doorway needs end caps.
      const rim=(u,v)=>{
        const a=gap+(tau-2*gap)*u,d=r+.046*cos(tau*v);
        return [d*sin(a),y+.046*sin(tau*v),d*cos(a)];
      };
      grid(64,6,rim,iron);
      if(gap)for(const u of [0,1]){
        const end=Array.from({length:6},(_,i)=>rim(u,i/6));
        face(u?end:end.reverse(),iron);
      }
    }
    for(let j=0;j<n;j++){
      const door=j<2||j>=n-2,t=(j+.5)*step,a=r*sin(t),b=r*cos(t);
      const lintel=j<2||j>n-2;
      rod([r*sin(j*step),lintel?3:0,r*cos(j*step)],
        [r*sin(j*step),h,r*cos(j*step)],.029,rust);
      contact(a,b,.61,.24,h,t,door?2.95:-Infinity);
      for(let row=door?2:0;row<3;row++){
        const count=4+Math.floor(rand()*3),dy=1.5/count;
        for(let k=0;k<count;k++){
          const y=row*1.5+(k+.5)*dy+.038,split=rand()>.47;
          const dx=.54/(split?2:1);
          block(a,y-dy*.5,b,.6,.028,.176,rust,t);
          for(const side of split?sides:[0]){
            const q=side*dx*.51;
            block(a+q*cos(t),y,b-q*sin(t),dx*(.78+.2*rand()),dy*(.67+.27*rand()),
              .162+.096*rand(),pick(rubble),t,(rand()-.5)*.184);
          }
        }
      }
    }
    break;
  }
  case 'southatlas-mandela-cell':{
    // Solid returns around an actual doorway and a blind window recess.
    const wall=0xafa091;
    function panel(a,y,b,w,h,d,c=wall){
      block(a,y+h/2,b,w,h,d,c);
      contact(a,b,w,d,y+h,0,y===0?-Infinity:y);
    }
    panel(0,0,-1.33,3.08,2.79,.2);
    for(const s of sides)panel(1.44*s,0,0,.2,2.79,2.47);
    panel(-1.21,0,1.33,.66,2.79,.2);
    panel(-.49,1.88,1.33,.78,.91,.2);
    panel(.153,0,1.33,.506,2.79,.2);
    panel(.617,0,1.33,.422,.932,.2);
    panel(.617,2.141,1.33,.422,.649,.2);
    panel(.617,.927,1.241,.422,1.223,.048,0x918373);
    panel(1.184,0,1.33,.712,2.79,.2);
    panel(0,2.78,0,3.08,.14,2.86);
    block(0,.015,0,2.718,.05,2.58,shadow);
    for(const s of sides){
      for(let j=-3;j<=3;j++){
        block(s*1.543,1.45,j*.4,.008,2.9,.009,0x918373);
        for(let k=0;k<3;k++)bead(1.543*s,.44+k*.94,j*.4+.08,.01,.017,.017,shadow);
      }
      for(let k=1;k<3;k++)block(1.543*s,k*.944,0,.007,.012,2.86,0x94877a);
    }
    for(const a of [-1.39,-1.06,.19,1.08,1.32])block(a,1.45,1.431,.009,2.9,.006,0x958778);
    break;
  }
  case 'southatlas-remembrance':{
    const earth=[0x814e3f,0x956254,0x703c32,0xa17860,0x654032];
    const rise=(a,b)=>max(-.09,.852*(1-(a/3.14)**2-(b/2.49)**2)+.046*sin(4*a+2*b));
    grid(32,13,(u,v)=>{
      const a=3.2*sin(tau*u)*v,b=2.72*cos(tau*u)*v;
      return [a,rise(a,b),b];
    },0x995c49);
    for(const [t,len,wide] of [[.57,2.44,2],[1.55,3.05,1],[2.78,2.39,2],[4.18,2.82,1],[5.64,2.47,3]]){
      for(let j=.27;j<len;j+=.208)for(let k=0;k<wide;k++){
        const a=j*sin(t)+.18*(k-.5)*cos(t),b=j*cos(t)-.18*(k-.5)*sin(t);
        rock(a,rise(a,b)-.067,b,.158,.146+rand()*.095,.142,earth,5);
      }
    }
    for(const [a,b,h] of [[-.23,.12,.415],[.22,-.23,.34],[-1.24,-1,.39],[1.6,.524,.32],[2.1,.33,.35]]){
      rock(a,rise(a,b)-.073,b,.206,h,.177,earth);
    }
    post(0,0,2.72,.86);
    break;
  }
  case 'southatlas-undulation':{
    block(0,.024,0,5.96,.092,2.38,0xb39c85);
    // Vary the vertical centre, section and lateral displacement separately.
    // Longitudinal seams drape over a shoulder and a second, lower lobe.
    const sections=[[-2.92,.92,.03,.04,.17],[-2.63,.964,.205,.31,.12],[-2.09,1.048,.397,.554,.09],
      [-1.24,1.061,.68,.79,-.06],[-.66,1.04,.863,.952,-.085],[-.234,1.11,1.034,.92,.02],
      [.227,1.19,1.129,1.014,0],[.864,1.12,1.048,.958,.046],[1.32,1.017,.909,.896,.026],
      [1.81,1.172,1.016,.94,-.04],[2.39,1.246,.752,.685,.056],[2.79,1.3,.478,.39,.072],[2.92,1.32,.041,.043,.065]];
    function shell(u,v,f=1){
      const i=min(11,Math.floor(u*12)),s=u*12-i,t=v*tau;
      const [a,y,h,r,b]=sections[i].map((m,j)=>m+(sections[i+1][j]-m)*s);
      const k=f*(1+.047*cos(t*3+u*7)+.025*sin(t*7-u*16));
      return [a,y+sin(t)*h*k,b+r*k*cos(t)];
    }
    grid(36,24,(u,v)=>shell(u,v),0x949392);
    for(let i=2;i<24;i+=2)grid(1,24,(u,v)=>shell((i+.067*u)/24,v,1.008),0x5b5856);
    for(let i=0;i<10;i++)grid(36,1,(u,v)=>shell(u,(i+.031*v)/10,1.011),slate);
    for(let j=0;j<112;j++){
      const u=.1+rand()*.83,v=rand();
      face([shell(u,v,1.018),shell(u+.041,v+.017,1.015),shell(u+.023,v+.043,1.018)],
        pick([0x858588,0xb0aeab,0x747678]));
    }
    contact(.5,0,4.72,1.94,2.18);
    contact(-2.36,0,1.04,.92,1.48,0,.52);
    break;
  }
  case 'southatlas-ikhaya':{
    // The base is at the pond. Keep all deck supports local to the raft.
    for(const a of [-2.43,-1.21,0,1.21,2.43])for(const b of [-1.68,1.68])
      rod([a,-.87,b],[a,.31,b],.089,iron);
    for(let j=0;j<31;j++)block((j-15)*.166,.303,0,.162,.102,3.8,pick([0x5b4739,0x483934,0x675749]));
    contact(0,0,5.2,3.8,.36);
    const wall=[0xb88334,0xd8a653,0xe3b558,0xe4c07b,0xb2874e];
    for(let j=0;j<17;j++){
      const y=.411+.119*j;
      block(0,y,-1.043,3.51,.117,.082,pick(wall));
      for(const s of sides)block(1.718*s,y,0,.089,.117,2.13,pick(wall));
      if(j<7||j>=15)block(0,y,1.047,3.5,.117,.073,pick(wall));
      else for(const [a,w] of [[-.725,2.05],[1.56,.38]])block(a,y,1.047,w,.117,.074,pick(wall));
    }
    block(-.785,1.249,1.124,.847,1.794,.074,brass);
    for(let j=0;j<8;j++)block(-1.138+j*.1,1.25,1.153,.094,1.77,.044,pick(wall));
    stroke([[-1.14,.436,1.187],[-.446,1.038,1.187],[-1.137,2.1,1.187]],.036,light);
    bead(-.471,1.18,1.218,.037,.039,.054,iron);
    for(let j=0;j<4;j++)block(.298+j*.358,1.646,1.104,.043,1.01,.1,light);
    for(const y of [1.154,1.658,2.143])block(.836,y,1.122,1.18,.043,.089,light);
    for(let j=0;j<34;j++)block((j-16.5)*.111,2.41,0,.117,.046,2.393,j%2?brass:gold,0,0,.032);
    rod([-1.5,2.4,0],[-1.51,2.666,.213],.027,iron);
    grid(18,6,(u,v)=>[-1.54+.235*v*cos(u*tau),2.702+.199*v*sin(u*tau),.215+.094*v*v-.117*v*sin(u*tau)],light);
    rod([-1.54,2.51,.395],[-1.54,2.77,.539],.014,brass);
    bead(-1.54,2.77,.539,.044,.038,.067,gold);
    block(.079,2.491,-.268,.333,.189,.387,brass);
    contact(0,0,3.51,2.15,2.49);
    break;
  }
  case 'southatlas-fog-collector':{
    for(const s of sides){
      rod([s*1.161,-.76,0],[s*1.161,2.64,0],.027,iron);
      post(1.16*s,0,.042,2.64);
      rod([1.164*s,2.56,0],[.533*s,2.021,0],.009,brass);
    }
    rod([-1.2,2.606,0],[1.2,2.606,0],.024,iron);
    const thread=(u,v)=>{
      const a=u*2-1;
      return [a*(.485+.15*v*v+.072*cos(v*5)),.027+v*(1.946+.09*a*a),.16*sin(PI*v)+.056*a*a];
    };
    // Paired diagonal strips produce the open weave without alpha sorting.
    for(let j=0;j<30;j++){
      const u=j/30;
      grid(1,16,(s,v)=>thread(u+.009*s+.017*sin(34*v),v),j%4?gold:light);
    }
    for(let j=0;j<44;j++)grid(12,1,(u,s)=>thread(u,(j+s*.28)/44),j%3?brass:light);
    for(let j=0;j<13;j++){
      const p=thread(j/12,1);
      rod(p,[(j-6)*.146,2.6,0],.005,brass);
      bead(...thread(j/12,.03+rand()*.37),.012,.022,.012,sky);
    }
    contact(0,.11,1.39,.18,2.04);
    break;
  }
  case 'southatlas-plasticised-trees':{
    const bark=0x6d5846,blue=0x0075a8,violet=0x6759a1;
    rock(-.29,-.02,0,.95,.59,.69,[bark,0x534334,0x927654]);
    for(let i=0;i<13;i++){
      const t=i*tau/13;
      rod([0,.45,0],[1.32*sin(t),.022,.98*cos(t)],.152,bark,.021);
    }
    function branch(ps,r,wrap){
      for(let j=1;j<ps.length;j++){
        const a=ps[j-1],b=ps[j],w=r*(ps.length-j)/(ps.length-1);
        const c=wrap[j-1]||bark;
        rod(a,b,w,c,max(.009,w-r/(ps.length-1)));
        if(c!==bark){
          const q=t=>a.map((m,k)=>m+(b[k]-m)*t);
          for(let i=0;i<5;i++)rod(q(i*.18),q(.055+i*.18),w*(1.09-i*.082),i%2?c:0x55b0c9);
        }
        if(j>1){
          const side=j%2?1:-1;
          const tip=[b[0]+side*(.33+rand()*.46),b[1]+.29,b[2]+rand()*.32];
          rod(b,tip,.024,bark,.009);
          rod(tip,[tip[0]+side*.29,tip[1]+.24,tip[2]-.13],.009,bark,.003);
        }
      }
    }
    branch([[0,.26,0],[.25,1.42,.19],[.48,2.76,.218],[.87,4.1,.01],[1.16,5.01,-.16],[1.49,6.19,0]],.176,[bark,blue,0xd2ae56]);
    branch([[-.42,.19,0],[-.91,1.208,.027],[-1.21,2.68,-.21],[-1.54,3.73,-.33],[-1.49,4.44,-.32]],.093,[violet,blue,violet]);
    branch([[-.33,.277,.16],[-.35,1.09,.29],[-.37,2.19,.23],[-.58,2.88,.46],[-.91,3.45,.39]],.082,[blue,violet]);
    branch([[.513,.19,0],[.888,1.33,-.309],[1.19,2.4,-.45],[1.34,3.29,-.47],[2.77,3.451,-.62]],.073,[blue,blue]);
    branch([[.84,4.11,0],[1.74,4.901,.17],[2.16,5.16,.34],[2.88,5.31,.06]],.049,[]);
    branch([[-1.21,2.68,-.21],[-1.96,3.21,-.01],[-2.236,3.8,.19]],.05,[violet]);
    contact(0,0,1.94,1.26,2.71);
    break;
  }
  default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    side:T.DoubleSide,vertexColors:true,roughness:.67,metalness:.16
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
