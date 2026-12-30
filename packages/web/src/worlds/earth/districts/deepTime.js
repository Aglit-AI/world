import * as T from 'three';
import {t} from '../../../i18n.js';
import {carvedStone,reliefFinish} from './carvedStone.js';
import {mastodonFigure} from './iceAgeMastodon.js';
import {feedingRim} from './galleryPlans.js';

// David H. Koch Hall of Fossils, Smithsonian NMNH. Original interpretation
// from the views credited in assets/museums/museum-galleries.md. Metres, +Y up, audience at +Z.
// Skeleton coordinates are above the exhibit deck, not the gallery floor.
const {PI,cos,sin,abs,min,max}=Math, tau=2*PI, sides=[-1,1], deck=.43;
const umber=0x744323, clay=0x965e34, wheat=0xb88150, root=0x57321e;
const oxide=0x815031, russet=0x915f3e, rim=0xb6855e, ivory=0xd7b27e;
const iron=0x2c2724, black=0x231f1b, nickel=0x584a3f;
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const at=(a,b,t)=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),a[2]+t*(b[2]-a[2])];
const sweep=(p,r,s=r)=>[...p,r,s];

function limb(g,c,p,n=9){
  const sections=[];
  let axis=[1,0,0];
  for(let i=0;i<p.length;i++){
    const a=p[max(i-1,0)],b=p[min(i+1,p.length-1)];
    const tangent=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    let across=new T.Vector3(...axis);
    if(abs(across.dot(tangent))>.985)across.set(abs(tangent.z)>.8?1:0,0,abs(tangent.z)>.8?0:1);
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


// Everted articular ends, asymmetric narrow shaft and slight bow. Small
// phalanges use the same joint profile with fewer segments.
function bone(g,c,a,b,r,bend=[0,0,0],small=false){
  const table=small?[[0,.65],[.15,1],[.5,.55],[.82,.88],[1,.58]]:
    [[0,.42],[.055,1.09],[.15,.9],[.32,.66],[.61,.57],[.82,.68],[.94,1.03],[1,.53]];
  limb(g,c,table.map(([t,k])=>{
    const f=sin(PI*t);
    return sweep(add(at(a,b,t),f*bend[0],f*bend[1],f*bend[2]),k*r,k*r*(.82+.15*f));
  }),small?5:8);
}
function boss(g,p,r,c){g.oval(...p,r,r*.85,r*.88,c,0,0,6)}
function spar(g,a,b,r,c=iron){g.beam(a,b,r,c,r,6)}
// A continuous spine can be viewed from beneath the tail. T. rex has
// vertical neural spines. Hatcher is rolled onto the left side, dorsal -Z.
function column(g,rows,rolled=false){
  const point=(p,u,v,w)=>rolled?add(p,u,w,-v):add(p,u,v,w);
  const c=rolled?oxide:umber, d=rolled?russet:clay;
  const curve=new T.CatmullRomCurve3(rows.map(([x,y,z])=>new T.Vector3(x,y,z)));
  const list=[];
  // Per knot [x,y,z,centrum radius,neural height,segments to next knot].
  // The final cervical knot retains both dimensions for interpolation.
  // Only the segment count is omitted where the spine joins the skull.
  for(let i=0;i<rows.length-1;i++){
    const [, , ,r,h,n]=rows[i],to=rows[i+1];
    for(let j=0;j<n;j++){
      const t=j/n;
      list.push([curve.getPoint((i+t)/(rows.length-1)).toArray(),r+t*(to[3]-r),h+t*(to[4]-h)]);
    }
  }
  list.push([rows.at(-1).slice(0,3),0,0]);
  for(let i=1;i<list.length;i++){
    const [a,r,h]=list[i-1],b=list[i][0],p=at(a,b,.52);
    const arc=(u,v,w)=>point(p,u*r,v*r,w*r);
    limb(g,i%3===0?d:c,[sweep(a,r),sweep(p,.79*r),sweep(at(a,b,.94),1.02*r)],5);
    spar(g,at(a,b,.91),b,.64*r,black);
    // Flat swept blade on each centrum, flanked by paired processes.
    if(h>.045)limb(g,i%4===1?c:d,[sweep(arc(0,.46,0),.66*r,.56*r),
      sweep(point(p,-.22*h,.78*h,0),.49*r,.25*r),
      sweep(point(p,-.31*h,h,0),.26*r,.05*r)],4);
    if(r>.054)for(const s of sides)
      g.beam(arc(0,.6,.25*s),arc(-.5,.77,s*1.96),.55*r,c,.24*r,4);
    if(!rolled&&p[0]<.9&&r>.035)
      g.beam(arc(0,-.6,0),arc(-1.18,-2.34,0),.46*r,d,.09*r,4);
  }
}

function predator(g,walking=false){
  // Berkeley's cast strides with both feet down, the tail sweeping round
  // to the gallery side, face level with the upper balustrade.
  column(g,walking?[
    [-5.69,2.73,1.82,.012,.014,9],[-5.41,2.76,.93,.032,.065,7],
    [-4.5,2.87,.21,.047,.12,8],[-3.32,2.95,-.09,.063,.17,8],
    [-1.76,2.99,-.07,.081,.22,7],[-.36,2.93,.04,.108,.31,6],
    [.86,3.08,.08,.129,.45,4],[1.61,3.23,.12,.146,.55,5],
    [2.57,3.34,.16,.137,.47,6],[3.56,3.14,.24,.128,.38,4],
    [4.15,3.15,.23,.112,.263,5],[4.62,3.54,.16,.105,.21,3],[4.91,3.86,.08,.11,.195]]:[[-6.11,3.17,-.28,.012,.014,9],[-5.07,3.37,-.25,.032,.065,7],
    [-4.28,3.33,-.15,.047,.12,8],[-3.16,3.13,-.07,.063,.17,8],
    [-1.76,2.98,-.02,.081,.22,7],[-.36,2.93,.04,.108,.31,6],
    [.86,3.08,.08,.129,.45,4],[1.61,3.23,.12,.146,.55,5],
    [2.57,3.34,.16,.137,.47,6],[3.56,3.14,.24,.128,.38,4],
    [4.08,2.86,.28,.102,.27,5],[4.66,2.68,.2,.105,.24,3],[4.89,2.46,.12,.094,.185]]);
  for(const s of sides){
    // Large iliac shields and long forked, booted pubes.
    const z=.1+s*.32;
    limb(g,umber,[[.44,3.3,z,.019,.02],[.68,3.4,z,.15,.05],[1.05,3.45,z,.31,.08],
      [1.35,3.44,z,.365,.11],[1.69,3.48,z,.295,.11],[2.1,3.48,z,.21,.07],[2.35,3.36,z,.048,.024]],9);
    limb(g,clay,[[.55,3.42,z,.019],[1.15,3.69,z,.07],[1.62,3.73,z,.076],
      [2.14,3.63,z,.048],[2.34,3.4,z,.01]],6);
    spar(g,[1.39,3.28,.1],[1.39,3.22,z],.18,umber);
    const hip=[1.37,3.12,z+.088*s];
    boss(g,hip,.217,clay);
    limb(g,umber,[[1.26,3.3,z,.131],[1.14,3.01,z,.115],[.85,2.55,z*.8,.061],
      [.41,2.12,z*.51,.069],[.27,2.07,z*.5,.021]],7);
    limb(g,clay,[[1.71,3.31,z,.14],[1.57,2.98,z,.115],[1.64,2.52,z*.85,.069],
      [1.81,2.05,z*.57,.058],[1.97,1.82,z*.44,.089],[2.21,1.81,z*.4,.047]],7);
    // Barrel narrows under the scapulae. Each rib has its own head and
    // return segment. Kept clear of the spine centreline on the underside.
    for(let i=0;i<12;i++){
      const t=i/11,x=2.01+t*1.79,y=3.33-.31*t*t,mid=.12+t*.14;
      const breadth=.4+.19*sin(t*PI)-.095*t;
      const drop=.89+.46*sin(t*PI)-.24*t;
      const a=x-.36+.17*t,b=mid+s*breadth;
      limb(g,i%3===0?clay:umber,[[x,y,mid+.1*s,.056],[x-.08,y-.007,mid+s*.29,.044],
        [a+.1,y-.23,b,.038],[a,y-.56*drop,b+s*.035,.031],
        [a-.07,y-.84*drop,b-s*.1,.028],[a-.01,y-drop,mid+s*.19,.012]],6);
    }
    for(let i=0;i<14;i++){
      const t=i/13,x=2.04+t*1.42,h=1.84+.17*t*t+.07*cos(5*t),mid=.17+.05*t;
      limb(g,i%3?clay:wheat,[[x-.11,h+.23,mid+.36*s,.019],[x-.03,h+.065,mid+.21*s,.019],
        [x+.11,h,mid+.045*s,.016],[x+.14,h+.003,mid,.006]],5);
    }
    const q=.23+s*.469;
    limb(g,clay,[[2.75,3.06,q,.035],[2.93,3.02,q,.092,.047],[3.39,2.81,q,.065,.041],
      [3.86,2.48,q,.089,.048],[3.95,2.36,q,.149,.076],[4.09,2.42,q-.08*s,.066]],8);
    // A short folded humerus, separate radius and ulna, two hooked digits.
    const shoulder=[3.93,2.43,q],elbow=[3.61,2.21,q+.037*s],hand=[3.8,1.96,q+.075*s];
    bone(g,umber,shoulder,elbow,.082);
    bone(g,clay,elbow,hand,.042,[-.025,0,.009*s],true);
    bone(g,umber,add(elbow,.055,.014,0),add(hand,.04,.025,0),.035,[.022,0,0],true);
    boss(g,hand,.048,umber);
    for(const j of [0,1]){
      const end=add(hand,.16+j*.036,-.034-j*.072,.036*j*s);
      bone(g,clay,hand,end,.032,[.007,-.018,0],true);
      limb(g,root,[sweep(end,.03),sweep(add(end,.04,-.058,-.017*s),.018),
        sweep(add(end,.016,-.105,-.051*s),.002)],6);
    }
    const raised=!walking&&s<0;
    const knee=walking?(s<0?[2.36,2.1,-.46]:[1.69,1.84,.59]):raised?[2.45,2.38,-.51]:[1.91,1.88,.56];
    const ankle=walking?(s<0?[2.66,.925,-.53]:[.48,1.09,.64]):raised?[1.94,1.89,-.565]:[.84,.96,.68];
    const ball=walking?(s<0?[2.84,.165,-.49]:[.09,.165,.63]):raised?[2.41,1.5,-.53]:[.94,.168,.77];
    bone(g,clay,hip,knee,.21,[.055,.06,.04*s]);
    bone(g,umber,knee,ankle,.157,[.008,-.058,.015*s]);
    bone(g,clay,add(knee,-.126,.025,.109*s),add(ankle,-.054,.011,.065*s),.063,[-.055,.04,.026*s]);
    for(const j of sides){
      boss(g,add(knee,.009,.028,j*.084),.119,clay);
      boss(g,add(ankle,.011,.006,j*.081),.092,umber);
    }
    // Three independent metatarsals. The far foot plants in the ribcage,
    // the nearer claws reach the stone. A reduced rear toe sits off deck.
    for(let j=-1;j<=1;j++){
      const joint=add(ball,-abs(j)*.045,0,j*.097);
      bone(g,j===0?clay:umber,add(ankle,.008,0,.071*j),joint,.079,[.018,0,0]);
      let prev=joint;
      const l=(raised ? .625 : .5)-abs(j)*.14;
      for(let k=1;k<=3;k++){
        const t=k/3,next=add(joint,l*.74*t,-.07*t-.027*sin(t*PI),.136*j*t);
        bone(g,k===1?clay:umber,prev,next,.071-k*.006,[0,.009,0],true);
        prev=next;
      }
      limb(g,root,[sweep(prev,.052),sweep(add(prev,.075,-.012,.022*j),.049),
        sweep(add(prev,.14,-.054,.036*j),.025),sweep(add(prev,.168,-.092,.04*j),.002)],7);
    }
    const dew=at(ball,ankle,.22);
    limb(g,umber,[sweep(dew,.036),sweep(add(dew,-.123,-.07,0),.033),sweep(add(dew,-.17,-.14,0),.005)],6);
  }
  limb(g,wheat,[[3.92,2.48,-.2,.041],[4.02,2.35,.22,.035],[3.92,2.48,.61,.041]],6);
  rexSkull(g,walking);
}

// In the end elevation the predator turns its head. Its palate faces the
// sloping edge of Hatcher's shield. Leave both the fenestrae and gape open.
function rexSkull(g,walking){
  const P=walking?(u,v,w)=>[4.88+.974*u-.173*v+.142*w,3.92+.17*u+.984*v,.074-.139*u+.026*v+.99*w]:(u,v,w)=>[4.76+.109*u+.809*v+.578*w,2.49-u+.087*v,.126-.588*v+.809*w];
  const strip=(c,pts,n=7)=>limb(g,c,pts.map(([u,v,w,r,m=r])=>sweep(P(u,v,w),r,m)),n);
  strip(umber,[[.018,.082,-.36,.12],[.04,.045,-.16,.18],[.071,.024,.09,.16],[.05,.083,.345,.12]]);
  strip(clay,[[.086,.206,0,.12],[.236,.314,0,.143],[.501,.323,0,.09],
    [.81,.267,0,.079],[1.14,.202,0,.074],[1.33,.141,0,.023]]);
  strip(umber,[[1.222,-.08,-.18,.09],[1.333,-.071,0,.094],[1.222,-.08,.18,.09]]);
  strip(umber,[[1.26,-.69,-.136,.07],[1.315,-.691,0,.084],[1.26,-.69,.136,.07]]);
  for(const s of sides){
    const line=(c,pts,n)=>strip(c,pts.map(([u,v,w,r,m])=>[u,v,w*s,r,m]),n);
    // Brow, dorsal edge of the antorbital opening and perforated nasal.
    line(clay,[[.018,-.135,.317,.075],[.018,.054,.379,.104],[.114,.29,.347,.096],
      [.269,.354,.334,.093],[.418,.357,.284,.074],[.683,.282,.257,.065],
      [.98,.242,.208,.074],[1.18,.212,.182,.046],[1.345,.147,.131,.05],
      [1.397,.038,.114,.075],[1.362,-.091,.088,.074]]);
    line(wheat,[[.072,.207,.416,.019],[.167,.321,.4,.052],[.244,.415,.365,.032],
      [.331,.396,.301,.014]],6);
    // Jugal and tooth-bearing maxilla. Narrow bars divide temporal and
    // orbital windows from the large triangular opening in front of them.
    line(umber,[[.012,-.167,.337,.088],[.182,-.123,.359,.066],[.361,-.105,.304,.076],
      [.502,-.075,.291,.056],[.671,-.107,.265,.093],[.912,-.144,.244,.116],
      [1.148,-.154,.198,.097],[1.32,-.126,.128,.104],[1.371,-.101,.026,.051]]);
    line(clay,[[.059,-.183,.318,.068],[.195,-.067,.356,.053],[.192,.093,.368,.039],
      [.239,.283,.349,.081],[.275,.334,.33,.063]]);
    line(clay,[[.334,-.09,.31,.054],[.447,.012,.311,.043],[.453,.195,.316,.051],
      [.392,.319,.299,.081],[.56,.319,.254,.049]]);
    line(umber,[[.731,-.09,.252,.058],[.916,.013,.241,.064],[1.019,.174,.194,.062],
      [1.111,.233,.181,.029]]);
    line(clay,[[1.014,.037,.204,.047],[1.195,.045,.189,.04],[1.335,.101,.127,.03]]);
    line(umber,[[.023,-.149,.363,.067],[-.055,-.273,.344,.089],[-.023,-.32,.31,.071]]);
    boss(g,P(-.025,-.295,.346*s),.095,clay);
    // Mandibular fenestra bounded by the dentary, surangular and angular.
    line(umber,[[-.093,-.347,.333,.06],[.064,-.402,.324,.084],[.336,-.52,.329,.059],
      [.559,-.601,.291,.061],[.795,-.699,.251,.093],[1.042,-.753,.21,.1],
      [1.269,-.749,.104,.098],[1.312,-.684,.025,.049]]);
    line(clay,[[-.044,-.29,.333,.079],[.161,-.266,.354,.053],[.34,-.292,.332,.043],
      [.592,-.45,.282,.045],[.733,-.539,.256,.061],[.978,-.614,.216,.058],
      [1.19,-.635,.152,.068],[1.292,-.651,.038,.043]]);
    line(clay,[[.438,-.387,.32,.026],[.51,-.583,.302,.041],[.81,-.647,.252,.068]]);
    for(let i=0;i<13;i++){
      const t=i/12,u=.517+.835*t,w=.279-.088*t-.129*t**6;
      const top=-.121-.092*sin(2.68*t),length=(.111+.101*sin(PI*t))*(1+.085*cos(i*4));
      line(i%4?ivory:wheat,[[u,top,w,.032],[u-.004,top-.055,w,.029],
        [u-.024,top-length*.77,w-.007,.014],[u-.046,top-length,w-.014,.0015]],5);
      if(i===12)continue;
      const a=.483+.807*t,b=-.412-.289*t-.077*sin(PI*t),q=.3-.145*t-.071*t**6;
      line(i%3?ivory:wheat,[[a,b,q,.027],[a-.005,b+.055,q,.022],
        [a-.036,b+.141-.046*t,q-.011,.0015]],5);
    }
    // Secondary buttresses towards the palate are visible through the skull.
    line(root,[[.078,-.054,.037,.085],[.432,-.02,.102,.054],[.812,-.102,.151,.055],[1.21,-.12,.119,.041]]);
  }
}

function hatcher(g){
  column(g,[[-.26,.09,-1.5,.018,.032,7],[.45,.196,-1.69,.043,.086,6],
    [1.06,.397,-1.625,.065,.15,8],[1.94,.766,-1.13,.092,.235,7],
    [2.81,.766,-1.157,.099,.238,7],[3.73,.716,-1.051,.103,.252,5],[4.34,.661,-.636,.09,.159]],true);
  for(const s of sides){
    // A horizontal ribcage. The upper ribs underneath the large claws
    // separate along their curve rather than passing through a solid torso.
    for(let i=0;i<14;i++){
      const t=i/13,x=2.057+t*1.71,a=.77-.055*t,z=-1.138+.063*t;
      const r=.424+.269*sin(t*PI),y=a+r*s,b=x-.158;
      const fracture=s>0&&i>=4&&i<=6;
      const top=[[x,a+.086*s,z,.052],[x-.109,a+.22*s,z+.037,.04],
        [b,a+s*r*.76,z+.21,.039],[b-.012,y,z+.48,.031]];
      const low=[[b+.032,y-s*.045,z+.822,.024],[x-.063,a+s*r*.57,z+1.105,.024],
        [x+.059,a+.13*s,z+1.251,.017],[x+.135,a+.051*s,z+1.25,.009]];
      if(fracture){
        limb(g,russet,[...top,[b+.009,y-.029,z+.593,.021]],6);
        limb(g,oxide,[[b+.051,y-.133,z+.609,.019],...low],6);
      }else limb(g,i%3?oxide:russet,[...top,...low],6);
    }
    // Broad, flattened hip blades. Ground-side leg kicks out to the left,
    // upper leg folds towards the visitor. Hatcher has four hind digits.
    const upper=s===1,Y=upper?1.023:.386;
    limb(g,oxide,[[1.28,Y,-1.246,.03],[1.574,Y,-1.125,.163,.069],
      [1.928,Y,-.944,.268,.084],[2.176,Y,-.786,.218,.09],[2.346,Y,-.69,.056]],7);
    const hip=[1.92,Y,-.72], knee=upper?[1.176,1.034,.231]:[.782,.158,-.65];
    const heel=upper?[1.718,.71,.926]:[.216,.129,-.144];
    const sole=upper?[1.561,.466,1.187]:[.221,.112,.259];
    boss(g,hip,.162,russet);
    bone(g,russet,hip,knee,.163,[-.039,.045,.028]);
    bone(g,oxide,knee,heel,.119,[.029,-.03,.018]);
    bone(g,rim,add(knee,.003,.074*s,-.067),add(heel,.068,.053*s,-.032),.054,[.018,0,-.035]);
    boss(g,knee,.136,oxide);
    for(let i=0;i<4;i++){
      const j=i-1.5;
      const ankle=add(heel,j*.058,0,0),knuckle=add(sole,j*.097,.02*sin(i),0);
      bone(g,russet,ankle,knuckle,.059,[0,0,0],true);
      const digit=add(knuckle,j*.052,upper?-.086:-.021,.21-abs(j)*.039);
      bone(g,oxide,knuckle,digit,.059,[0,.021,0],true);
      limb(g,rim,[sweep(digit,.049),sweep(add(digit,.014*j,-.015,.056),.055,.038),
        sweep(add(digit,.035*j,-.031,.11),.023,.019)],6);
    }
    // Fan-like scapula lying sideways, bent elbows, five foredigits with
    // broader tips on the three inner rays only.
    const sh=[3.79,upper?1.046:.32,-.211];
    const elbow=upper?[3.227,.951,.53]:[3.828,.141,.515];
    const wrist=upper?[3.08,.351,1.035]:[4.073,.131,1.114];
    limb(g,russet,[[3.186,Y,-1.034,.031],[3.286,Y+.17*s,-.986,.141,.06],
      [3.503,Y+.264*s,-.731,.084,.057],[3.627,Y+.209*s,-.446,.126,.056],
      [3.73,sh[1],-.269,.159,.071],sweep(sh,.101)],8);
    bone(g,oxide,sh,elbow,.137,[-.055,.046*s,.014]);
    boss(g,sh,.154,russet);
    boss(g,elbow,.126,russet);
    bone(g,russet,elbow,wrist,.103,[.013,.036,.021]);
    bone(g,oxide,add(elbow,-.107,.051,0),add(wrist,-.102,.012,0),.069,[-.062,.02,0]);
    for(let i=0;i<5;i++){
      const j=i-2,k=add(wrist,j*.084,upper?-.142:-.016,.203-.013*abs(j));
      const toe=add(k,j*.041,upper?-.072:-.025,.142-.024*abs(j));
      bone(g,russet,add(wrist,j*.043,0,0),k,.048,[0,0,0],true);
      bone(g,oxide,k,toe,.044,[0,.012,0],true);
      if(i<3)boss(g,add(toe,.003,-.006,.022),.055,rim);
    }
  }
  hatcherSkull(g);
}

function hatcherSkull(g){
  // A solid, dished parietal / squamosal shield. The upper edge is caught
  // between the jaws. Radial ridges meet the individually scalloped margin.
  function shield(a,r,offset=0){
    const u=cos(a),v=sin(a),b=r*(1+.014*r*cos(21*a));
    const y=.991+.948*b*u,z=-.328+.766*b*v-.064*b*u;
    return [4.541-.256*r*r+.114*r*u-.082*r*v+.015*cos(17*a)*r+offset,y,z];
  }
  for(const s of sides)g.grid(84,6,(u,v)=>shield(tau*u,v,.036*s),s>0?oxide:russet);
  g.grid(84,1,(u,v)=>shield(tau*u,1,.036-.072*v),rim);
  const ridge=[];
  for(let i=0;i<=84;i++)ridge.push(sweep(shield(i*tau/84,1),.027+.01*cos(i*PI*.5)));
  limb(g,rim,ridge,5);
  for(let i=0;i<21;i++){
    const a=i*tau/21;
    limb(g,i%3?russet:rim,[sweep(shield(a,.31,.035),.017),sweep(shield(a,.81,.032),.037),
      sweep(shield(a,1,.016),.048),sweep(shield(a,1.033,.003),.007)],5);
  }
  const face=(c,a,n=7)=>limb(g,c,a,n);
  // The muzzle extends laterally from the plate. Skull roof lies at -Z
  // and the lower beak rests apart at +Z, both visible from the front end.
  face(russet,[[4.344,.781,-.541,.19],[4.646,.667,-.674,.257],
    [4.927,.535,-.773,.177],[5.386,.361,-.841,.123],[5.686,.218,-.822,.097],
    [5.909,.151,-.716,.131],[6.019,.136,-.596,.078],[6.04,.083,-.506,.018]],9);
  face(rim,[[5.436,.314,-.831,.101],[5.56,.321,-.951,.09],[5.688,.345,-1.079,.051],
    [5.735,.38,-1.18,.006]],8);
  for(const s of sides){
    const upper=s>0,y=upper ? .956:.297;
    const brow=[4.765,y,-.725];
    face(oxide,[[4.295,.912+.379*s,-.533,.098],[4.596,y+.085*s,-.661,.137],
      sweep(brow,.149),[4.948,y-.053*s,-.635,.103],[5.195,upper ? .583:.169,-.759,.077],
      [5.479,upper ? .412:.107,-.807,.053]]);
    face(russet,[[4.361,.826+.348*s,-.242,.14],[4.684,y,-.205,.126],[4.955,y-.108*s,-.234,.089],
      [5.201,upper ? .622:.131,-.291,.093],[5.524,upper ? .414:.118,-.476,.084],
      [5.873,upper ? .201:.098,-.603,.077]]);
    face(russet,[[4.487,y,-.595,.103],[4.572,y,-.403,.069],[4.711,y,-.248,.09],
      [4.818,y+.059*s,-.113,.117],[4.889,y+.207*s,-.067,.017]]);
    face(rim,[[4.879,y-.029*s,-.671,.073],[4.992,y-.052*s,-.429,.057],
      [4.912,y-.08*s,-.216,.068]]);
    face(oxide,[[5.223,upper ? .551:.135,-.744,.074],[5.322,upper ? .491:.115,-.588,.054],
      [5.407,upper ? .462:.114,-.404,.058]]);
    // One complete brow horn and one ground-side broken core.
    if(upper)face(rim,[sweep(brow,.153),[4.983,1.069,-.781,.134],[5.217,1.098,-.832,.101],
      [5.464,1.078,-.887,.068],[5.735,1.092,-.886,.039],[5.954,1.157,-.854,.004]],9);
    else g.beam(brow,[5.17,.107,-.774],.142,russet,.082,9);
    const jawY=upper ? .681:.156;
    face(oxide,[[4.53,y,-.181,.086],[4.747,jawY,.069,.127],[4.998,jawY,.233,.11],
      [5.444,upper ? .441:.106,.204,.093],[5.791,upper ? .201:.101,.122,.081],
      [5.953,.116,.046,.071],[5.973,.087,-.056,.014]],8);
    face(russet,[[4.875,jawY,.22,.098],[5.009,jawY,-.024,.078],
      [5.289,upper ? .531:.155,.009,.082],[5.596,upper ? .342:.126,.104,.035]]);
    for(let j=0;j<10;j++){
      const t=j/9,a=[5.045+.406*t,upper ? .746-.283*t:.151,-.26-.158*t];
      g.beam(a,add(a,.008,0,.073),.022,rim,.015,4);
    }
  }
  face(oxide,[[5.719,.104,.098,.093],[5.804,.155,.112,.121],[5.956,.124,.061,.089],
    [5.991,.109,-.051,.024]],7);
}

function mount(g){
  // Dark stanchions and split saddles, independent of the animal bones.
  for(const [x,z,h,r] of [[1.365,.086,3.164,.061],[3.12,.158,3.17,.032],
    [4.448,.137,2.618,.032],[2.033,-.973,.719,.027],[3.731,-.881,.65,.025],[4.62,-.432,.649,.028]]){
    g.disk(x,z,0,.029,r*2.5,iron,r*2.5,10);
    g.disk(x,z,.023,.117,r*1.44,nickel,r*1.24,9);
    g.disk(x,z,.097,h-.164,r,iron,r,8);
    for(const s of sides){
      spar(g,[x,h-.216,z],[x,h-.058,z+.145*s],r*.48);
      spar(g,[x,h-.058,z+.145*s],[x,h+.028,z+.145*s],r*.47);
    }
  }
  // Truss behind the rib basket, not a second line outside the neck.
  limb(g,black,[[1.371,3.049,.091,.031],[2.155,3.16,.134,.03],[3.131,3.105,.159,.03],
    [3.758,2.888,.226,.022],[4.454,2.596,.154,.024],[4.678,2.389,.107,.017]],6);
  spar(g,[1.37,.438,.087],[1.689,.725,.872],.014);
  spar(g,[4.45,.431,.137],[4.922,.728,.188],.014);
}

function island(g){
  const outline=feedingRim;
  const edge=(i,y,k)=>{const [x,z]=outline[i];return [2.83+(x-2.83)*k,y,z*k]};
  const bands=[[0,.95],[.047,.95,0x817e79],[.057,.984,0xa29d92],[.263,.984,0xbdb7aa],
    [.28,.992,0xe0dacc],[.307,.992,0x837e75],[.313,1,0xc4bfb6],[.413,1,0xd2cfc8],[deck,.997,0xe6e3da]];
  for(let i=0;i<outline.length;i++){
    const j=(i+1)%outline.length;
    for(const [y,k,c] of [[.003,1.06,0xbeb5a8],[.006,1.029,0xaba190],[.009,1.002,0x897e70]]){
      g.face([[2.83,y,0],edge(i,y,k),edge(j,y,k)],c);
    }
    for(let m=1;m<bands.length;m++){
      const [y,k,c]=bands[m],[yp,kp]=bands[m-1];
      g.face([edge(i,yp,kp),edge(j,yp,kp),edge(j,y,k),edge(i,y,k)],c);
    }
    const a=edge(i,deck,.997),b=edge(j,deck,.997);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/1.12);
    for(let m=1;m<n;m++){
      const f=t=>at(a,b,m/n+t),h=t=>at(edge(i,.057,.984),edge(j,.057,.984),m/n+t);
      g.face([h(-.002),h(.002),f(.002),f(-.002)],0x898479);
    }
  }
  g.face(outline.map((p,i)=>edge(i,deck,.997)),0xdfdcd2);
  for(const x of [.72,2.19,3.66,5.13]){
    const z=x<1?1.793:x>5.1?1.736:2.141;
    g.block(x,deck+.0006,(z-2.141)*.5,.005,.0013,z+2.141,0xb5b2a9);
  }
  for(const z of [-.921,.458])g.block(2.834,deck+.0006,z,6.941,.0013,.006,0xb5b2a9);
}

// Untextured single-stroke capitals, part of the same mesh as the exhibit.
// The labels are concise original identifiers, not facsimile signage.
const glyph={
  A:'mdbfo gi',Ó:'bdjnlfb bc',É:'camo gi bc',B:'mabfhg hlnm',
  C:'cbdjno',D:'mabflnm',E:'camo gi',F:'mac gi',G:'cbdjnoi ih',
  H:'am co gi',I:'ac bn mo',K:'am cg go',L:'amo',M:'mahco',N:'maoc',
  O:'bdjnlfb',P:'mabfhg',R:'mabfhg ho',S:'cbdhlnm',T:'ac bn',U:'ajnlc',
  X:'ao cm',Y:'ahc hn','5':'caghlnm','0':'bdjnlfb'
};
function label(g,x,lines){
  const angle=.94,c=cos(angle),s=sin(angle),y=1.012,z=2.005;
  g.block(x,.71,z,.067,.56,.072,iron);
  g.block(x,.475,z,.157,.077,.151,nickel);
  g.block(x,y,z,1.053,.414,.042,0x383635,0,0,-angle);
  const p=(u,v,w=.024)=>[x+u,y+c*v+s*w,z-s*v+c*w];
  const quad=(u,v,w,h,color,raise=.024)=>g.face([p(u,v,raise),p(u+w,v,raise),
    p(u+w,v+h,raise),p(u,v+h,raise)],color);
  quad(-.51,-.192,1.02,.384,0x2d3e3e,.022);
  quad(-.501,.039,.992,.008,0xdeb66f);
  for(let i=0;i<lines.length;i++){
    const text=lines[i],size=min(i===0 ? .019 : .0125,.975/(3.17*text.length-1));
    const left=-.5*(text.length*3.17-1)*size;
    const top=[.151,-.001,-.091][i];
    for(let j=0;j<text.length;j++){
      if(text[j]===' ')continue;
      const ink=i===1?0xeec483:0xf4ebd9;
      const point=k=>{const m=k.charCodeAt(0)-97;
        return [left+size*(j*3.17+m%3),top-size*Math.floor(m/3)]};
      for(const path of glyph[text[j]].split(' '))for(let k=1;k<path.length;k++){
        const [a,b]=point(path[k-1]),[d,e]=point(path[k]),l=Math.hypot(d-a,e-b);
        if(!l)continue;
        const u=(d-a)*size*.157/l,v=(e-b)*size*.157/l;
        g.face([p(a-u+v,b-v-u),p(d+u+v,e+v-u),p(d+u-v,e+v+u),p(a-u-v,b-v+u)],ink);
      }
    }
  }
}

export function deepTime(parent){
  const g=carvedStone(0,0,()=>0,null,null);
  predator(g);
  hatcher(g);
  mount(g);
  for(let i=1;i<g.vertices.length;i+=3)g.vertices[i]+=deck;
  island(g);
  label(g,1.959,['TYRANNOSAURUS REX','USNM PAL 555000',t('museum.rex.material','FOSSILS AND CASTS')]);
  label(g,3.561,['TRICERATOPS HORRIDUS','USNM PAL 500000',t('museum.hatcher.material','COMPOSITE CAST')]);
  const mesh=boneMesh(g);
  mesh.name='Deep Time · The Nation’s T. rex and Hatcher';
  mesh.userData.specimens=[
    {id:'USNM PAL 555000',name:'The Nation’s T. rex',taxon:'Tyrannosaurus rex',material:'Fossils and casts'},
    {id:'USNM PAL 500000',name:'Hatcher',taxon:'Triceratops horridus',material:'Composite cast'}
  ];
  parent.add(mesh);
  return {width:12.8,depth:4.6,height:4.6};
}

// Build only the selected skeleton. The other specimen, steelwork, deck and
// labels stay in the hall. The Journal owns this mesh until selection changes.
export function specimenFigure(id){
  if(id==='nmnh-mastodon')return mastodonFigure();
  const g=carvedStone(0,0,()=>0,null,null);
  if(id==='usnm555000')predator(g);
  else if(id==='usnm500000')hatcher(g);
  else return;
  const obj=boneMesh(g);
  return {obj,free(){obj.geometry.dispose();obj.material.dispose()}};
}

// Two mounts of the Wankel rex. Shared anatomy, independent poses.
export function osborn(g){
  const start=g.vertices.length;
  predator(g,true);
  for(let i=start;i<g.vertices.length;i+=3){
    g.vertices[i]=.39-g.vertices[i];
    g.vertices[i+2]=-g.vertices[i+2];
    g.rgb[i]*=1.48;g.rgb[i+1]*=1.74;g.rgb[i+2]*=1.66;
  }
}
export function boneMesh(g){
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.8,metalness:.035}));
  return new T.Mesh(geo,material);
}
