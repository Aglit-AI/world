import * as T from 'three';
import {box as walkSolid} from '../../../mechanics/climb/solids.js';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Metres. Local +Z faces the visitor before frame rotation. Profiles, surface
// pattern and colours are interpretations of the cited photographs.
export function perth({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  // These figures stand on a pedestrian ribbon (pavement.js). Apply
  // its lift to both mesh and contacts in the street, never the miniature.
  const paved=id==='perth-percy-button'||id==='perth-hughie-edwards'||id==='perth-cy-oconnor';
  const base=paved&&store?(u,v)=>ground(u,v)+.082:ground;
  const g=sculpture(x,z,base,store,offset);
  const {grid,frame,grade,post,contact,oval,beam,tube,face,disk,block}=g;
  const {sin,cos,PI,sqrt,pow,abs}=Math, tau=2*PI, sides=[-1,1];
  // Horizontal elliptical sections [height, x radius, depth radius, centre x, centre z].
  function shell(rows,colour,n=20){
    grid(n,rows.length-1,(u,v)=>{
      const [y,w,d,a=0,b=0]=rows[Math.round(v*(rows.length-1))];
      return [a+w*sin(tau*u),y,b+d*cos(tau*u)];
    },colour);
  }
  const bronze=0x61554a,patina=0x494741,wear=0x977655,dark=0x343332;
  const pebble=(a,h,b,w,t,d,c=bronze,tilt=0,pitch=0)=>oval(a,h,b,w,t,d,c,tilt,pitch,8);
  function hand(a,h,b,angle,side){
    pebble(a,h,b,.045,.066,.032,wear,angle);
    for(let j=-1.5;j<=1.5;j++){
      const u=a+.016*j*cos(angle),v=h+.016*j*sin(angle);
      beam([u,v,b+.016],[u-.061*sin(angle),v+.061*cos(angle),b+.024],.011,wear,.008,5);
    }
    beam([a+.034*side,h-.023,b],[a+.052*side,h+.033,b+.028],.018,bronze,.011,6);
  }
  // Square dressed stone with a separate arris at every change of slope.
  function course(y,h,w,d,colour,top=w,depth=d){
    const corners=(a,b,t)=>[[-a/2,t,-b/2],[a/2,t,-b/2],[a/2,t,b/2],[-a/2,t,b/2]];
    const low=corners(w,d,y),high=corners(top,depth,y+h);
    face(high,colour);
    for(let j=0;j<4;j++){
      const k=(j+1)%4;
      face([low[j],low[k],high[k],high[j]],colour);
    }
  }
  const cream=0xe4dcc9, grey=0xaba497, granite=0xa78e7b, marble=0xf1ecdd;
  if(id==='perth-spanda'){
    // Open flattened ovals. Sweep normal to each arch so the crown is
    // circular in section and the feet meet the sloping paving individually.
    frame(0,0,-.18);
    for(let i=0;i<6;i++){
      const k=pow(.608,i), height=30*k, width=8.18*k;
      const r=.5*pow(.76,i), top=.19*pow(.78,i);
      const extent=2.69, foot=width*sin(extent);
      const left=grade(-foot,0),right=grade(foot,0);
      const rise=(height-top)/(1-cos(extent));
      grid(12,48,(u,v)=>{
        const a=(v-.5)*2*extent, dx=width*cos(a),dy=-rise*sin(a);
        const radius=top+(r-top)*pow(abs(2*v-1),1.3);
        const t=radius*cos(u*tau)/Math.hypot(dx,dy);
        const seat=(v<.5?left:right)-r;
        return [width*sin(a)-dy*t,rise*(cos(a)-cos(extent))+dx*t+seat*pow(2*v-1,12),radius*sin(tau*u)];
      },0xf6f7f3);
      for(const sign of sides){
        const base=sign<0?left:right;
        for(let j=0;j<4;j++){
          const y=.36+j*.7;
          if(y>height-top)break;
          const a=Math.acos(Math.min(1,cos(extent)+(y+.14)/rise));
          post(sign*width*sin(a),0,r+.06,base+y+.38,base+y-.42);
        }
      }
    }
  }else if(id==='perth-first-contact'){
    // UAP and DevelopmentWA give an overall height of five metres.
    // Scale the shaped hull and feathers together with their solid parts.
    const scale=5/3.603;
    frame(0,0,2.83);
    const alloy=0xb3bdc3,glint=0xe0e6e7,groove=0x465465,shadow=0x727f8b;
    // Plank seams rise with both pointed ends of the shallow hull.
    function boat(t,v){
      const q=abs(t), edge=pow(q,3.2);
      return [t*(1.08+.44*v),.008+.78*v+edge*(.4-.12*v),
        (.18+.28*v)*pow(Math.max(0,1-t*t),.68)];
    }
    for(const side of sides){
      grid(30,8,(u,v)=>{const [a,h,b]=boat(2*u-1,v);return [a,h,b*side]},alloy);
      for(let j=1;j<=5;j++){
        tube(Array.from({length:17},(_,i)=>{
          const [a,h,b]=boat(i/8-1,j/5);return [a,h,b*side];
        }),j===5?.037:.009,j===5?glint:shadow,false,5,16);
      }
    }
    grid(30,2,(u,v)=>{const [a,h,b]=boat(2*u-1,1);return [a,h-.045,b*(2*v-1)]},shadow);
    shell([[-.06,.82,.22],[.08,.89,.24],[.21,1,.28]],shadow);
    contact(0,0,2.4*scale,.85*scale,.87*scale);
    // Flared, cut-feather breast with a raised shoulder and turned head.
    shell([[.72,.57,.32],[.91,.51,.35],[1.32,.4,.39],[1.61,.42,.42],
      [1.93,.5,.39],[2.24,.45,.34],[2.46,.34,.29],[2.76,.28,.25],
      [3.04,.22,.206,.015],[3.24,.22,.19,.06],[3.36,.13,.14,.06]],alloy,24);
    oval(.04,3.32,0,.272,.283,.235,alloy);
    beam([.19,3.37,.04],[.56,3.23,.09],.129,alloy,.042,10);
    for(const side of sides){
      oval(.145,3.386,side*.204,.048,.043,.025,groove,0,0,8);
      beam([.25,3.305,side*.074+.05],[.54,3.218,side*.031+.09],.012,shadow,.005,5);
      // A pierced band between the wing spars. Alternating diagonal ribs
      // leave the skyline visible through the slots from either direction.
      frame(0,0,2.83+(side===1?0:PI));
      const wing=(u,v)=>[.18+1.27*u,2.33-.067*u+.12*u*u+.57*v*(1-.32*u**5),.02*sin(PI*u)];
      for(const [lo,hi] of [[0,.24],[.61,1]]){
        grid(14,10,(u,v)=>{
          const [a,h,b]=wing(u,lo+(hi-lo)*(.5+.5*cos(tau*v)));
          return [a,h,b+.115*sin(tau*v)*(1-.92*u**9)];
        },alloy);
      }
      for(let j=0;j<11;j++){
        const u=j/11;
        beam(wing(u,.2),wing(u+.067,.67),.044,glint,.032,6);
        beam(wing(u,.67),wing(u+.035,.98),.024,shadow,.017,5);
      }
      beam(wing(.975,.15),wing(.975,.88),.061,alloy,.045,8);
      contact(.86,0,1.21,.26,2.94,0,2.26);
      frame(0,0,2.83);
      for(let j=-6;j<=6;j++){
        const t=j*.183;
        const stripe=[[.53,.35,.87],[.395,.393,1.39],[.5,.397,1.94],[.42,.34,2.25]];
        tube(stripe.map(([w,d,h],i)=>[w*sin(t+i*.064),h,side*d*cos(t+i*.064)]),
          .014,j%2?shadow:glint,false,5,6);
      }
    }
    post(0,0,.48*scale,5);
    for(let i=0;i<g.vertices.length;i++)g.vertices[i]*=scale;
  }else if(id==='perth-ascalon'){
    frame(0,0,-1.93);
    const slate=0x393944,steel=0x989fa7;
    let footing=-.1;
    for(let j=0;j<8;j++)footing=Math.min(footing,grade(2.95*sin(tau*j/8),3.45*cos(tau*j/8))-.06);
    shell([[footing,2.95,3.45],[.14,2.95,3.45],[.21,2.8,3.3]],slate,8);
    for(let j=0;j<12;j++){
      const p=k=>[2.7*sin(tau*k/12),.18,3.15*cos(tau*k/12)];
      face([p(j),p(j+1),[-.62,1.48,.29]],j%2?slate:0x292d38);
    }
    post(0,0,2.94,1.48);
    beam([-.65,1,.28],[.62,13,0],.245,steel,.082,12);
    beam([.62,13,0],[1.15,18,-.1],.082,0xc2c9d0,.002,10);
    beam([-.65,1,.25],[2.64,4.71,-1.34],.2,steel,.09,10);
    // Each row is a cross-section of the twisting double-faced cloth,
    // from its attached corner to the free edge, with a bowed centre.
    const seams=[
      [-.65,1,.3,-.57,1.13,.38,0],[.48,2.6,-.62,.35,2.96,.32,.16],
      [2.64,4.71,-1.34,.56,4.52,1.2,.61],[3.98,5.96,-.9,.16,5.02,2.85,1],
      [4.36,6.62,1,-1,6,3.56,.82],[5.46,6.34,2.8,-1.81,7.36,3.38,.62],
      [3.46,8.03,3.11,-2.53,8.08,1.76,1.1],[.53,9.38,3.91,-3.2,8.63,-.78,1.18],
      [-2.32,10.03,3.52,-2.1,9.1,-3.26,.87],[-4.97,11.3,2.12,-.66,10.64,-4.33,.72],
      [-5.42,12.4,.7,2.09,11.6,-3.25,.97],[-3.11,13.46,-1.7,3.36,12.15,-2.7,1.02],
      [-1.69,14.7,-2.56,4.12,12.21,-1.1,.46],[-.24,15.51,-1.51,4.76,13.03,.3,.83],
      [.25,14.38,-.8,5.2,13.34,1.37,.53]];
    const rails=Array.from({length:7},(_,j)=>new T.CatmullRomCurve3(seams.map(row=>new T.Vector3(row[j],0,0))));
    function sail(u,v){
      const [a,h,b,c,y,d,bow]=rails.map(r=>r.getPoint(v).x);
      const fold=bow*(sin(PI*u)+.31*sin(5*PI*u+v*6)*sin(PI*u));
      const len=Math.hypot(c-a,d-b);
      return [a+(c-a)*u+(b-d)*fold/len,h+(y-h)*u+.32*fold,b+(d-b)*u+(c-a)*fold/len];
    }
    grid(24,72,sail,0xf4f2eb);
    for(const edge of [0,1])tube(Array.from({length:43},(_,i)=>sail(edge,i/42)),.044,0xe0dfda,false,6,66);
  }else if(id==='perth-grow-your-own'){
    frame(0,0,-.36);
    const green=0x72c633;
    // Rounded enamel lobes with unequal, teardrop-shaped ends.
    function stem(a,b,low,high,r,foot=false){
      const y=foot?grade(a,b)-.05:low;
      shell([[y,foot?r*.8:0,foot?r*.8:0,a,b],[y+.12,.77*r,.77*r,a,b],
        [y+.36,r,r,a,b],[high-.49,r,r,a,b],[high-.18,.87*r,.87*r,a,b],
        [high-.04,.49*r,.49*r,a,b],[high,0,0,a,b]],green,12);
      post(a,b,r,high,foot?-Infinity:y);
    }
    for(const [a,b,h] of [[-3.28,.76,6.5],[-.33,-1.11,6.03],[2.72,.96,5.96]]){
      stem(a,b,0,h,.39,true);
    }
    function curl(points,r=.34){
      tube(points,r,green,false,9,17);
      for(const [a,y,b] of points)if(y<2.5)post(a,b,r,y+r,y-r);
    }
    curl([[-5.21,4.76,0],[-4.79,3.66,.1],[-3.28,4.24,.76],[-2,3.96,.13],[-.33,4.68,-1.11],[1.16,3.87,-.36],[2.72,4.33,.96],[4.05,3.63,.34],[4.86,4.12,.14]],.38);
    curl([[-3.28,2.72,.76],[-2.54,2.56,.27],[-1.65,3.27,-.76],[-.33,3,-1.11],[.9,3.44,-.47],[2.72,2.84,.96]]);
    curl([[2.72,1.55,.96],[3.44,1.25,.7],[4.23,1.7,.21],[5.15,.81,0]],.28);
    curl([[-3.28,4.9,.76],[-2.25,4.76,.16],[-.33,5.39,-1.11],[.83,4.86,-.43],[2.72,5.1,.96]],.26);
    for(const row of [[-5.12,.02,4.14,5.38,.33],[-4.51,.26,2.62,4.55,.33],
      [-2.05,.12,3.51,5.35,.31],[-1.61,-.76,2.36,4.52,.32],
      [.97,-.4,2.72,5.41,.32],[2.05,.49,3.42,5.13,.29],[3.98,.32,3,5.27,.32],
      [4.86,.14,3.62,4.96,.31],[5.12,0,.47,1.47,.31]])stem(...row);
  }else if(id==='perth-bon-scott'){
    frame(0,0,3.05);
    const leather=0x403931;
    for(const side of sides){
      face([[-.57,0,.47*side],[.57,0,.47*side],[.39,1.08,.31*side],[-.39,1.08,.31*side]],bronze);
      face([[.57*side,0,-.47],[.57*side,0,.47],[.39*side,1.08,.31],[.39*side,1.08,-.31]],patina);
    }
    block(0,1.08,0,.82,.1,.66,dark);
    block(0,.46,.414,.88,.71,.025,patina,0,0,-.147);
    block(0,.92,.342,.73,.132,.025,dark,0,0,-.147);
    for(let j=-4;j<=4;j++)pebble(.07*j,.92,.358,.016,.016,.013,wear);
    contact(0,0,1.12,.92,1.14);
    for(const s of sides){
      const a=s*.283,b=s*.054;
      pebble(a,1.19,b+.05,.092,.061,.158,leather,-s*.05);
      const knee=[s*.19,1.63,b+.043],hip=[s*.088-.018,2,-.023];
      beam([a,1.19,b],knee,.079,bronze,.092);
      beam(knee,hip,.092,bronze,.126);
      for(let j=0;j<3;j++)pebble(a-.014*j*s,1.26+.057*j,b,.09,.028,.087,patina,.15*s);
    }
    shell([[1.91,.151,.102],[2,.202,.123],[2.1,.162,.106],[2.26,.15,.11],
      [2.45,.208,.135],[2.54,.22,.116],[2.59,.104,.086]],bronze,14);
    shell([[2.06,.186,.128],[2.116,.177,.12]],leather,14);
    block(0,2.088,.125,.1,.059,.023,wear);
    for(const s of sides){
      grid(8,5,(u,v)=>{
        const t=.41+u*2.77;
        return [s*(.2+.046*v)*sin(t),2.18+.408*v+.044*cos(t),.159*cos(t)];
      },leather);
      face([[.054*s,2.56,.154],[.217*s,2.55,.137],[.115*s,2.43,.166]],wear);
      for(let j=0;j<4;j++)pebble(.092*s,2.22+j*.067,.151,.009,.01,.009,wear);
    }
    beam([-.21,2.52,0],[-.414,2.29,-.025],.084,bronze,.055);
    beam([-.414,2.29,-.025],[-.192,2.16,.124],.066,bronze,.04);
    hand(-.159,2.145,.146,-1.8,-1);
    beam([.19,2.51,0],[.506,2.49,.057],.084,bronze,.057);
    beam([.506,2.49,.057],[.31,2.714,.162],.062,bronze,.038);
    hand(.283,2.745,.166,.47,1);
    beam([0,2.54,0],[.014,2.725,0],.081,bronze,.071);
    pebble(0,2.747,0,.123,.16,.131,bronze,-.24);
    pebble(.046,2.705,.09,.089,.082,.072,wear);
    pebble(.081,2.714,.151,.04,.035,.012,dark,-.19);
    beam([.052,2.797,.123],[.096,2.767,.163],.022,wear,.016,6);
    for(const s of sides){
      pebble(.051+s*.04,2.799,.112-.017*s,.027,.01,.013,dark);
      for(let j=0;j<9;j++)pebble(s*(.124+.028*sin(j*2)),2.565+.039*j,-.047+.041*cos(j*3),.058,.086,.069,leather,.31*sin(j));
    }
    pebble(-.02,2.816,-.078,.149,.132,.134,leather);
    pebble(-.019,2.652,-.127,.162,.143,.082,leather);
    beam([.151,2.733,.18],[.372,2.784,.155],.025,dark,.019,8);
    pebble(.144,2.732,.18,.043,.045,.043,patina);
    tube([[.37,2.78,.156],[.45,2.95,.13],[.361,2.981,.146],[.302,2.863,.18],
      [.32,2.66,.192],[.09,2.13,.207],[-.165,2.14,.176],[-.22,1.53,.16],[-.32,1.13,.22]],.011,dark,false,6,38);
    post(0,0,.34,2.97);
  }else if(id==='perth-porcelli'){
    frame(0,0,.28);
    const wood=0x74604d;
    // The four splayed trestle legs converge below the turntable.
    for(const s of sides)for(const t of sides){
      const a=.2+s*.26,b=t*.235;
      beam([a,grade(a,b)-.025,b],[.2+.14*s,1.1,t*.14],.034,patina,.026,6);
      beam([.2+s*.18,.76,t*.17],[.2-s*.18,.76,t*.17],.021,bronze,.021,5);
      beam([.2+s*.18,.76,t*.17],[.2+s*.18,.76,-t*.17],.021,bronze,.021,5);
    }
    block(.2,1.056,0,.4,.066,.42,wood);
    disk(.2,0,1.089,.04,.172,patina,.172,16);
    contact(.2,0,.51,.47,1.13);
    const seat=grade(.68,.29);
    for(let j=0;j<4;j++){
      const a=cos(j*PI/2+.34),b=sin(j*PI/2+.34);
      beam([.68+.18*a,grade(.68+.18*a,.29+.18*b)-.02,.29+.18*b],
        [.68+.106*a,seat+.52,.29+.106*b],.023,bronze,.022,7);
    }
    disk(.68,.29,seat+.51,.05,.181,wood,.181,18);
    post(.68,.29,.18,seat+.56);
    for(const s of sides){
      const a=-.425+.12*s,b=.14*s,h=grade(a,b);
      pebble(a+.061,h+.056,b,.142,.056,.068,patina);
      beam([a,h+.067,b],[a+.028,.505,b],.079,bronze,.094);
      beam([a+.028,.505,b],[-.437,.94,.092*s],.105,bronze,.126);
      for(let j=0;j<3;j++)pebble(a+.014,h+.13+j*.04,b,.086,.027,.082,patina,j*.16);
      post(a,b,.12,.97);
    }
    shell([[.79,.141,.166,-.45],[.95,.157,.2,-.444],[1.11,.137,.186,-.416],
      [1.37,.163,.22,-.345],[1.465,.116,.218,-.32],[1.52,.082,.098,-.3]],bronze,16);
    grid(14,9,(u,v)=>[-.27+.128*v+.018*cos(u*PI*6)-.09*(2*u-1)**2,.61+.79*v+.045*sin(u*5),(.5-u)*(.44-.1*v)],0x887663);
    tube([[-.59,1.12,-.12],[-.436,1.14,-.203],[-.23,1.15,-.15],[-.2,1.15,.13],[-.436,1.14,.203],[-.59,1.12,.12]],.017,patina);
    beam([-.32,1.45,0],[-.245,1.615,0],.084,bronze,.068);
    pebble(-.246,1.651,0,.126,.133,.107,bronze,.27);
    pebble(-.292,1.694,0,.105,.096,.118,patina);
    pebble(-.138,1.608,0,.048,.028,.028,wear,-.28);
    pebble(-.154,1.568,0,.027,.017,.065,dark);
    pebble(-.193,1.545,0,.047,.049,.06,bronze);
    for(const s of sides){
      pebble(-.15,1.646,.052*s,.018,.009,.024,dark);
      pebble(-.256,1.632,.107*s,.021,.033,.014,wear);
      const joint=[-.064,s>0?1.42:1.25,.256*s],end=[.164,s>0?1.55:1.32,.086*s];
      beam([-.329,1.405,.182*s],joint,.099,bronze,.075);
      pebble(...joint,.09,.072,.084,patina);
      beam(joint,end,.066,wear,.035);
      hand(...end,-1.16,s);
    }
    disk(.2,0,1.129,.036,.11,dark,.098,12);
    beam([.19,1.154,0],[.212,1.399,0],.07,patina,.045);
    pebble(.21,1.395,0,.071,.086,.083,bronze);
    pebble(.209,1.52,0,.046,.061,.047,patina);
    beam([.2,1.46,.045],[.168,1.315,.056],.027,bronze,.02,6);
    contact(-.37,0,.4,.48,1.78);
  }else if(id==='perth-leake-fountain'){
    frame(0,0,.196);
    course(-.08,.21,3.06,3.06,granite);
    course(.13,.15,2.54,2.54,grey);
    course(.28,.11,1.64,1.64,cream);
    course(.39,2.01,1.21,1.21,marble);
    for(const s of sides)for(const t of sides){
      const a=.609*s,b=.609*t;
      block(a,.788,b,.293,.84,.293,cream);
      block(a,1.22,b,.36,.093,.36,grey);
      for(const [y,r,h,c,r2] of [[1.26,.15,.07,cream,.116],[1.33,.105,.88,granite,.092],
        [2.21,.105,.09,grey,.15],[2.3,.16,.11,marble,.16]])disk(a,b,y,h,r,c,r2,12);
    }
    for(const s of sides){
      frame(0,0,.196+s*PI/2);
      for(const r of [.38,.414])tube(Array.from({length:15},(_,i)=>[r*cos(PI*i/14),1.73+r*sin(PI*i/14),.614]),.014,grey);
      for(const t of sides)block(t*.398,1.426,.613,.035,.62,.028,grey);
      shell([[.91,.083,.08,0,.64],[1.008,.21,.2,0,.696],[1.134,.295,.29,0,.7],
        [1.16,.31,.31,0,.7],[1.16,.262,.262,0,.7],[1.06,0,0,0,.7]],cream,20);
      tube([[0,1.46,.59],[0,1.48,.79],[0,1.4,.81]],.023,bronze);
      block(0,1.53,.716,.132,.023,.025,wear);
      contact(0,.82,.58,.37,1.18);
    }
    frame(0,0,.196);
    course(2.4,.113,1.66,1.66,cream,1.5,1.5);
    disk(0,0,2.513,.052,.636,grey,.63,24);
    grid(28,10,(u,v)=>[.612*cos(v*PI/2)*sin(tau*u),2.565+.485*sin(v*PI/2),.612*cos(v*PI/2)*cos(tau*u)],marble);
    contact(0,0,1.56,1.56,2.54);
  }else if(id==='perth-cenotaph'){
    // State War Memorial. OSM 51138412, BGPA west elevation. Local +Z
    // is the central walk. The two side flights join the same podium.
    const axis=-1.88,rail=0xe0e2de,masonry=0xa59d8e,aged=0x614e3b;
    frame(0,0,axis);
    course(-.18,.31,14.34,15.72,masonry);
    contact(0,0,14.34,15.72,.13);
    course(.13,1.125,14.31,11.36,grey);
    contact(0,0,14.31,11.36,1.255);
    function pickets(a,b,u,v,y,h,n,sharedStart=false){
      const p=(t,k)=>[a+(u-a)*t,y+(h-y)*t+k,b+(v-b)*t];
      for(const k of [.11,.82])beam(p(0,k),p(1,k),.026,rail,.026,6);
      for(let j=sharedStart?1:0;j<=n;j++){
        const t=j/n,w=j===0||j===n?.045:.014;
        beam(p(t,-.005),p(t,.93),w,rail,w,5);
      }
    }
    // BGPA State War Memorial west approach, Anzac_Memorial.jpg (2021).
    // Keep the existing paired stairs and the grass beside the axial walk.
    // The side returns stop at the shoulders. No slab below the whole lawn.
    const foot=15.72/2,shoulder=foot+3,far=shoulder+6;
    const walk=[-2.24,-2.08,-1.248,-.416,.416,1.248,2.08,2.24];
    const apron=[-5.56,-5.4,-4.61,-3.82,-3.03,...walk,3.03,3.82,4.61,5.4,5.56];
    const stones=[0xbeb6a6,0xc3bcad,0xc8bfb0,0xc1b9ab];
    function memorialWalk(xs,near,end,rows){
      const last=xs.length-1,width=xs[last],step=(end-near)/rows;
      const grid=Array.from({length:rows+1},(_,j)=>{
        const v=near+j*step;
        return xs.map(u=>[u,v===foot ? .13 : grade(u,v)+.115,v]);
      });
      const skirt=(a,b)=>{
        const below=([u,,v])=>[u,grade(u,v)-.045,v];
        face([a,b,below(b),below(a)],0x8f8779);
      };
      for(let j=0;j<rows;j++){
        const low=grid[j],high=grid[j+1];
        for(let i=0;i<last;i++){
          const border=i===0||i===last-1;
          const ink=border?(j%2?0x989183:0xa49b89):stones[(i+3*j)%4];
          face([low[i],high[i],high[i+1],low[i+1]],ink);
          if(j===rows-1&&(end===far||xs[i]>=walk[walk.length-1]||xs[i+1]<=walk[0]))
            skirt(high[i],high[i+1]);
        }
        skirt(low[0],high[0]);
        skirt(high[last],low[last]);
      }
      if(!store)return;
      // face() fans the quad along low-left to high-right. sampleTop
      // receives nearest world X,Z, including the cell offset. Invert
      // the original frame here, independent of later sculpture turns.
      const cx=x+offset.x,cz=z+offset.z,datum=g.base+offset.y;
      const c=cos(axis),s=sin(axis),mid=(near+end)/2;
      function sampleTop(X,Z){
        const u=Math.max(-width,Math.min(width,(X-cx)*c-(Z-cz)*s));
        const v=Math.max(0,Math.min(rows,((X-cx)*s+(Z-cz)*c-near)/step));
        let i=0;
        while(i<last-1&&xs[i+1]<u)i++;
        const j=Math.min(rows-1,Math.floor(v)),a=(u-xs[i])/(xs[i+1]-xs[i]),b=v-j;
        const low=grid[j],high=grid[j+1];
        return datum+(1-Math.max(a,b))*low[i][1]+Math.min(a,b)*high[i+1][1]+
          (a>b?(a-b)*low[i+1][1]:(b-a)*high[i][1]);
      }
      const heights=grid.flat().map(p=>p[1]);
      store.add(walkSolid(cx+s*mid,cz+c*mid,width,(end-near)/2,axis,
        datum+Math.min(...heights)-.2,datum+Math.max(...heights),'thing',{fixed:true,sampleTop}));
    }
    memorialWalk(apron,foot,shoulder,4);
    memorialWalk(walk,shoulder,far,8);
    // Seven discrete runs. Keep the existing upper landing and apron.
    const toe=7.84,landing=5.68,run=(toe-landing)/7,rise=1.125/7;
    for(const s of sides){
      for(let j=0;j<7;j++){
        const top=.13+(j+1)*rise,z=toe-(j+.5)*run;
        block(s*3.92,(top+.13)/2,z,3.28,top-.13,run,j%2?grey:0xbab5a9);
        contact(s*3.92,z,3.28,run,top);
      }
      block(s*6.36,1.12,3.71,1.58,2,7.88,masonry);
      block(s*6.36,2.169,3.71,1.61,.101,7.93,grey);
      contact(s*6.36,3.71,1.61,7.93,2.22);
      for(let j=0;j<4;j++)block(s*7.167,1.015,-.896+1.87*j,.043,1.35,1.68,bronze);
      for(let i=0;i<14;i++){
        const t=tau*i/14;
        pebble(s*6.36+.251*sin(t),1.508+.278*cos(t),7.683,.086,.059,.052,aged,-t);
      }
      block(s*6.36,1.881,7.683,.119,.119,.08,bronze);
      const u=s*5.53;
      pickets(u,7.84,u,5.68,.13,1.255,14);
      pickets(u,5.68,u,3.14,1.255,1.255,15,true);
      contact(u,4.41,.1,2.54,2.185);
      for(let j=0;j<7;j++)contact(u,toe-(j+.5)*run,.1,run,1.06+(j+.5)*rise);
      disk(s*6.26,4.46,2.218,10.34,.057,rail,.035,8);
      pebble(s*6.26,12.568,4.46,.077,.046,.077,wear);
      post(s*6.26,4.46,.065,12.56,2.2);
    }
    // BGPA Dave Blumer axial view and VWMA 483768 / DSCF1891 detail.
    // Three bowed treads below a darker inscription course. Curvature
    // and going estimated from the frontal view, in the existing footprint.
    const half=2.28,segments=16,dx=2*half/segments;
    const edge=(x,j)=>toe-.104*x*x-.245*j;
    const level=j=>j===4?1.255:.13+j*rise;
    for(let i=0;i<segments;i++){
      const a=(i-segments/2)*dx,b=a+dx;
      for(let j=0;j<4;j++){
        const h=level(j),top=level(j+1),l=edge(a,j),r=edge(b,j);
        const p=j===3?landing:edge(a,j+1),q=j===3?landing:edge(b,j+1);
        const tone=j===3?0x807e72:(i+j)%2?0xbab5a9:0xb6afa1;
        face([[a,h,l],[b,h,r],[b,top,r],[a,top,l]],tone);
        face([[a,top,l],[b,top,r],[b,top,q],[a,top,p]],tone);
        if(!i)face([[a,h,l],[a,top,l],[a,top,p],[a,h,p]],tone);
        if(i===segments-1)face([[b,h,r],[b,h,q],[b,top,q],[b,top,r]],tone);
        // Keep support continuous to the landing, without crossing its edge.
        const outer=(l+r)/2,inner=(p+q)/2;
        contact((a+b)/2,(outer+inner)/2,dx,outer-inner,top);
      }
    }
    // Rail chords share endpoints. Rotate each contact along its chord.
    for(let i=0;i<8;i++){
      const a=(i-4)*2*dx,b=a+2*dx,l=edge(a,3)-.11,r=edge(b,3)-.11;
      pickets(a,l,b,r,1.255,1.255,5,i>0);
      contact((a+b)/2,(l+r)/2,Math.hypot(b-a,l-r),.09,2.185,Math.atan2(l-r,b-a),1.255);
    }
    // Fixed memorial lettering on the curved granite, in the same mesh.
    const letters={
      L:['060020'],E:['26060020','0313'],S:['260603232000'],
      T:['0626','1610'],W:['0600132026'],F:['260600','0323'],
      O:['0020260600'],R:['0006262303','0320'],G:['260600202313']
    };
    const inscription='LEST WE FORGET';
    for(let i=0;i<inscription.length;i++){
      for(const stroke of letters[inscription[i]]||[]){
        const point=k=>{
          const x=(i-(inscription.length-1)/2)*.187+(Number(stroke[k])-1)*.059;
          return [x,.833+Number(stroke[k+1])*.035,edge(x,3)+.009];
        };
        for(let k=2;k<stroke.length;k+=2)beam(point(k-2),point(k),.009,0xd5ac61,.009,5);
      }
    }
    // Alternating granite courses and a projecting badge above the tablets.
    course(1.255,.32,5.37,5.37,grey);
    course(1.575,.383,4.88,4.88,grey,4.174);
    course(1.958,.418,4.174,4.174,masonry);
    course(2.376,3.404,3.85,3.85,grey,3.55);
    contact(0,0,5.37,5.37,2.376);
    for(let j=0;j<15;j++){
      const w=3.55-j*.118;
      course(5.78+.758*j,.729,w,w,[0x9d9487,0xa2998a,0x948d82][j%3],w-.118);
      course(6.509+.758*j,.029,w-.144,w-.144,0x756f64);
    }
    course(17.15,.85,1.78,1.78,grey,.09,.09);
    for(let i=0;i<4;i++){
      frame(0,0,axis+i*PI/2);
      block(0,3.63,1.932,2.05,2.16,.149,patina);
      for(let j=0;j<8;j++)block(0,4.481-j*.232,2.013,j===0||j===7?1.1:1.72,.077,.021,wear);
      for(let j=-7;j<=7;j++){
        const t=.183*j;
        beam([0,4.82,1.954],[.64*sin(t),4.82+.61*cos(t),1.958],.03,aged,.049,5);
      }
      block(0,4.786,1.971,1.17,.195,.059,bronze);
      for(const [offset,w,c] of [[.04,.476,cream],[.142,.137,aged]]){
        block(0,10.17,1.44+offset,w,5.58,.153,c,0,0,-.078);
        block(0,11.49,1.36+offset,1.731,w,.162,c,0,0,-.078);
      }
    }
    contact(0,0,3.854,3.854,18);
  }else if(id==='perth-queen-victoria'){
    frame(0,0,1.3);
    // Carry the vertical faces through both path and terrain skins.
    course(-.34,.49,2.78,2.78,grey);
    contact(0,0,2.78,2.78,.15);
    contact(0,0,2.44,2.44,.35);
    course(.15,.2,2.44,2.44,cream);
    course(.35,1.13,2.32,2.32,granite,2.12,2.12);
    course(1.48,.18,2.18,2.18,granite,1.83,1.83);
    course(1.66,.49,1.8,1.8,granite,1.49,1.49);
    course(2.15,1.42,1.49,1.49,0x99786a);
    course(3.57,.21,1.51,1.51,granite,1.95,1.95);
    course(3.78,.13,2,2,granite);
    course(3.91,.21,1.53,1.49,cream);
    contact(0,0,2.36,2.36,1.62);
    contact(0,0,1.6,1.6,4.1);
    for(const s of sides){
      frame(0,0,1.3+s*PI/2);
      block(0,2.87,.746,.99,1.17,.036,patina);
      oval(0,2.87,.774,.477,.567,.062,bronze);
      // Opposing bronze bas-reliefs. The silhouette of the nose and
      // jaw needs to read from the footpath, even at shallow angles.
      const profile=[[-.122,2.695],[-.104,2.777],[-.182,2.921],[-.168,3.053],
        [-.113,3.128],[.011,3.166],[.114,3.127],[.16,3.047],[.156,2.981],
        [.219,2.895],[.171,2.889],[.184,2.845],[.162,2.833],[.167,2.778],
        [.115,2.748],[.066,2.753],[.094,2.691]];
      for(let j=0;j<profile.length;j++){
        const [a,b]=profile[j],[c,d]=profile[(j+1)%profile.length];
        face([[0,2.94,.917],[a*s,b,.873],[c*s,d,.873]],wear);
        face([[a*s,b,.873],[c*s,d,.873],[c*s,d,.792],[a*s,b,.792]],bronze);
      }
      pebble(.105*s,2.981,.89,.029,.014,.009,dark);
      pebble(-.05*s,2.919,.91,.033,.047,.013,bronze);
      pebble(0,2.623,.85,.313,.14,.055,wear,.22*s);
      if(s<0){
        pebble(.116*s,2.76,.882,.109,.093,.035,patina);
        beam([.066*s,2.865,.901],[.196*s,2.853,.887],.019,bronze,.008,6);
      }else{
        pebble(-.178,3.026,.871,.127,.13,.046,patina);
        for(let j=0;j<7;j++)pebble(-.17+.046*j,3.151-.019*cos(j*.9),.878,.038,.058,.021,bronze);
        for(let j=0;j<8;j++)pebble(-.13+.034*j,2.675-.038*sin(j*.43),.907,.015,.014,.012,bronze);
      }
      grid(32,6,(u,v)=>[(.46+.021*cos(tau*v))*sin(tau*u),2.87+(.55+.021*cos(tau*v))*cos(tau*u),.831+.021*sin(tau*v)],wear);
    }
    frame(0,0,1.3);
    grid(48,14,(u,v)=>{
      const t=tau*u,r=.571-.288*v+.047*sin(12*t+v*1.8)*(1-v*.76);
      return [r*sin(t),4.12+v*1.37,.84*r*cos(t)-.052*(1-v)];
    },marble);
    shell([[5.34,.31,.247],[5.65,.423,.307],[5.87,.421,.257],[6,.196,.179],[6.12,.143,.134]],marble);
    for(const s of sides){
      pebble(.426*s,5.635,.06,.146,.301,.18,cream,.12*s);
      beam([.414*s,5.51,.153],[.057*s,5.45+s*.048,.36],.102,marble,.079);
      pebble(.023*s,5.45+s*.048,.361,.122,.071,.071,marble,-.38*s);
      for(let j=0;j<4;j++)beam([.046*s,5.47+s*.048,.393+j*.01],[-.052*s,5.446+s*.048-j*.014,.426],.015,cream,.012,5);
      for(let j=0;j<5;j++)tube([[.273*s,5.85,.11+j*.016],[s*(.505+j*.016),5.65,.14-j*.045],
        [s*(.458+.019*j),5.19,.16-j*.054],[s*(.403+.029*j),4.97,.12-j*.053]],.034,marble,false,6,9);
    }
    beam([-.647,5.79,.382],[.234,5.322,.387],.022,cream,.028,7);
    pebble(-.65,5.79,.382,.059,.061,.05,grey);
    pebble(0,6.166,-.099,.213,.288,.192,cream);
    oval(0,6.197,.041,.166,.212,.183,marble);
    for(const s of sides){
      pebble(.065*s,6.224,.208,.039,.012,.011,grey,-.06*s);
      pebble(.157*s,6.25,-.015,.049,.108,.106,cream);
    }
    pebble(0,6.173,.22,.028,.052,.036,cream);
    pebble(0,6.105,.213,.052,.01,.009,grey);
    disk(0,0,6.363,.06,.153,cream,.194,16);
    for(let j=0;j<9;j++)pebble(.158*sin(j*tau/9),6.439,.158*cos(j*tau/9),.038,.061,.039,marble);
  }else if(id==='perth-lord-forrest'){
    frame(0,0,2.08);
    course(-.34,.5,3.53,3.53,granite);
    contact(0,0,3.53,3.53,.16);
    course(.16,1.08,2.87,2.87,0xb19b76,2.57,2.57);
    course(1.24,1.44,2.55,2.55,0xc0af8f,2.17,2.17);
    course(2.68,1.02,2.16,2.16,cream,1.88,1.88);
    course(3.7,.5,1.88,1.88,cream,1.52,1.52);
    course(4.2,.15,1.52,1.52,grey);
    block(0,.82,-1.369,.83,.39,.05,bronze,0,0,.135);
    for(let row=0;row<7;row++){
      const y=.951-row*.043;
      block(0,y,-1.401+(y-.82)*.135,row===0?.338:.657-.049*cos(row),.007,.005,wear,0,0,.135);
    }
    contact(0,0,2.85,2.85,2);
    contact(0,0,2.2,2.2,4.35);
    for(const s of sides){
      pebble(s*.215,4.438,.152-.116*s,.134,.091,.265,patina);
      beam([s*.215,4.45,-s*.118],[s*.168,5.76,.066],.118,bronze,.178);
    }
    shell([[5.28,.373,.241],[5.84,.331,.293],[6.25,.395,.289],[6.55,.34,.225],[6.62,.156,.128]],bronze);
    grid(48,18,(u,v)=>{
      const a=.61+u*(tau-1.2)+.37*v;
      const r=.398+.172*(1-v)+.063*cos(13*a+v*3);
      return [r*sin(a),4.449+.092*sin(5*a)*(1-v)+2.106*v,.9*r*cos(a)-.104*(1-v)];
    },patina);
    tube([[-.48,4.46,.27],[-.41,5.21,.324],[-.27,5.943,.32],[.091,6.278,.299],[.368,6.471,.1]],.066,bronze);
    // Mantle folds fan out from the same grip as the hem. Keep the
    // boots on the upper course with a separate sole under each toe.
    for(const s of sides){
      pebble(s*.215,4.39,.152-.116*s,.133,.046,.264,dark);
      tube([[.147*s,6.553,.15],[.191*s,6.447,.279],[.055*s,6.312,.337],
        [.203*s,6.03,.316],[s*.3,5.72,.261]],.023,bronze,false,5,10);
    }
    for(let j=0;j<4;j++){
      const d=j*.064;
      tube([[-.056-d*.4,6.254,.345],[-.147-d,5.927,.341],[-.265-d,5.317,.334-.53*d],
        [-.366-d*.64,4.52,.28-.55*d]],.027,bronze,false,5,10);
    }
    beam([-.32,6.44,.03],[-.453,6.02,.173],.165,bronze,.121);
    beam([-.453,6.02,.173],[-.056,6.285,.34],.12,bronze,.083);
    pebble(-.032,6.31,.356,.103,.129,.073,wear,-.43);
    for(let j=0;j<4;j++)beam([-.066,6.29+.032*j,.423],[.066,6.26+.032*j,.416],.016,bronze,.013,5);
    beam([.34,6.431,0],[.447,5.787,.182],.144,patina,.088);
    pebble(.45,5.738,.199,.086,.133,.077,bronze);
    beam([.46,5.731,.225],[.53,4.341,.37],.028,patina,.024,7);
    beam([0,6.519,0],[0,6.85,0],.138,bronze);
    oval(0,6.912,.044,.221,.288,.214,bronze);
    pebble(0,7,-.102,.214,.176,.176,patina);
    for(const s of sides){
      pebble(.088*s,6.961,.234,.065,.023,.029,dark,.13*s);
      pebble(.089*s,6.821,.247,.108,.045,.046,patina,-.31*s);
      pebble(.211*s,6.894,.031,.035,.067,.039,wear);
    }
    pebble(0,6.889,.259,.047,.087,.065,wear);
    pebble(0,6.734,.157,.144,.095,.079,patina);
  }else if(id==='perth-pioneer-women'){
    frame(0,0,3.04);
    const oxide=0x635e55;
    // Two exposed stone seats. The waterline, not the shore, is the datum.
    for(const s of sides){
      const a=s*.217,b=s*.138;
      shell([[-.33,.44,.39,a,b],[.18,.407,.371,a,b],[.31,.33,.3,a,b],
        [.33,.26,.229,a,b],[.479,.231,.213,a,b],[.48,0,0,a,b]],0xa69982,9);
      post(a,b,.375,.48);
      pebble(a+.045*s,.533,b+.063,.109,.055,.187,oxide,-.1*s);
      for(let j=0;j<5;j++)pebble(a+.008*s+j*.019*s,.522,b+.218-j*.009,.021,.023,.04,wear);
      shell([[.522,.093,.115,a,b],[.61,.072,.073,a,b],[.88,.099,.097,a,b],
        [1.21,.127,.138,a*.86,b*.8],[1.54,.164,.171,a*.79,b*.56],
        [1.86,.159,.179,a*.74,b*.24],[2.03,.12,.118,a*.71,0]],oxide,14);
    }
    shell([[1.14,.21,.131],[1.33,.297,.161],[1.62,.317,.192],[1.99,.257,.18],
      [2.22,.287,.207],[2.47,.283,.177],[2.63,.154,.111],[2.83,.093,.092]],oxide);
    oval(.022,2.989,0,.156,.191,.15,oxide,-.123);
    pebble(.076,2.933,.089,.096,.123,.09,bronze);
    pebble(.131,2.944,.158,.026,.046,.038,wear);
    for(const s of sides){
      pebble(.099+.046*s,2.981,.154-.021*s,.025,.009,.014,dark);
      beam([.047,2.889,.169],[.121,2.888,.16],.008,dark,.006,5);
    }
    tube([[-.234,2.575,-.01],[-.296,2.366,.019],[-.32,2.119,.143],[-.135,2.081,.302],[.072,1.995,.319]],.089,oxide,false,9,15);
    tube([[.231,2.566,-.008],[.28,2.363,.046],[.282,2.181,.172],[.116,2.238,.311],[-.057,2.389,.349]],.088,oxide,false,9,14);
    hand(.132,1.955,.322,-2.31,1);
    hand(-.071,2.422,.36,.44,-1);
    // The child turns inwards, knees folded across the supporting wrist.
    oval(-.123,2.408,.25,.136,.277,.124,bronze,.08,.08);
    pebble(-.127,2.732,.296,.116,.139,.124,bronze,.15,.37);
    for(const s of sides){
      pebble(-.105+.039*s,2.7,.406,.022,.007,.011,dark);
      tube([[-.153,2.219,.223+s*.063],[.065,2.161,.334+s*.065],[.167,2.116,.346+s*.063],[.214,2.023,.346+s*.061]],.055,bronze,false,8,11);
      pebble(.221,2.013,.37+s*.062,.052,.049,.069,bronze,.5);
    }
    tube([[-.218,2.591,.258],[-.116,2.518,.385],[.047,2.584,.308],[.126,2.786,.082]],.053,bronze,false,8,12);
    tube([[-.049,2.595,.246],[-.017,2.689,.153],[-.148,2.778,.002],[-.16,2.676,-.135]],.048,bronze,false,8,12);
    post(0,0,.358,3.18);
  }else if(id==='perth-flame-of-remembrance'){
    shell([[-.36,2.73,2.73],[.47,2.73,2.73],[.495,2.784,2.784],[.556,2.784,2.784],[.56,2.114,2.114],[.433,2.114,2.114]],grey,56);
    disk(0,0,.414,.044,2.12,0x56757c,2.12,48);
    for(let j=0;j<28;j++){
      frame(0,0,j*tau/28);
      block(0,.227,2.728,.011,.446,.009,patina);
    }
    for(let j=0;j<4;j++){
      frame(0,0,.31+PI*j/2);
      beam([0,.47,.762],[0,.5,.734],.144,bronze,.14,12);
      beam([0,.427,.804],[0,1.194,.074],.134,dark,.069,12);
      beam([0,1.115,.152],[0,1.194,.074],.079,bronze,.076,12);
      beam([0,1.178,.096],[0,1.309,.049],.056,0xff9229,.046,7);
    }
    frame();
    for(const s of sides){
      shell([[1.21,.068,.068,.05*s],[1.289,.095,.069,.055*s],
        [1.378,.05,.032,.112*s],[1.457,0,0,.076*s]],0xffae32,9);
    }
    shell([[1.18,.051,.044],[1.325,.064,.053],[1.406,.035,.024,.034],[1.56,0,0,.13]],0xffde75,9);
    post(0,0,2.78,.56);
    post(0,0,.84,1.56);
  }else if(id==='perth-cy-oconnor'){
    // The short east face of the port office is behind the statue.
    // Lower reliefs face the approach. See Kent, Victoria Quay.
    const yaw=2.02,verdigris=0x43625b,raised=0x707464;
    frame(0,0,yaw);
    course(-.38,.6,2.62,2.48,grey,2.6,2.46);
    course(.22,.12,2.48,2.34,grey,1.97,1.83);
    course(.34,1.08,1.84,1.7,grey,1.68,1.54);
    for(let i=0;i<4;i++){
      frame(0,0,yaw+i*PI/2);
      const f=i%2?.88:.81;
      block(0,.87,f,1.1,.92,.065,patina,0,0,-.074);
      block(0,.87,f+.042,.982,.816,.035,bronze,0,0,-.074);
      // Recessed inscription, waterworks, rail tunnel and harbour.
      const h=(y,d=0)=>f+.067-(y-.87)*.074+d;
      function stroke(x,y,u,v,r=.012,c=raised){
        beam([x,y,h(y)],[u,v,h(v)],r,c,r,5);
      }
      if(i===0){
        for(let j=0;j<10;j++){
          const y=.54+j*.073;
          block(0,y,h(y),j===9?.47:.81-j%3*.072,j===9?.031:.013,.018,raised);
        }
      }else if(i===2){
        for(let j=0;j<10;j++){
          const t=j*PI/10,u=t+PI/10;
          stroke(.284*cos(t),.845+.286*sin(t),.284*cos(u),.845+.286*sin(u),.032);
        }
        for(const s of sides){
          stroke(s*.284,.846,s*.284,.63,.032);
          stroke(s*.108,.71,s*.36,.5);
        }
        block(0,.772,h(.772),.31,.214,.038,patina);
        pebble(0,.825,h(.825,.04),.109,.112,.042,raised);
        block(0,.981,h(.981),.089,.144,.053,patina);
      }else if(i===1){
        for(let j=0;j<4;j++)stroke(-.434,.53+.046*j,.434,.53+.046*j);
        stroke(-.434,1.052,.434,.832,.039);
        for(let j=0;j<7;j++){
          const x=j*.125-.375;
          stroke(x,.942-.254*x,x-.017,.684,.018,verdigris);
        }
      }else{
        stroke(-.435,.573,.435,.573);
        stroke(-.37,.682,.296,.682,.042);
        stroke(.293,.682,.418,.769,.039);
        for(const x of [-.218,.143]){
          stroke(x,.737,x,1.145);
          stroke(x-.14,.753,x,.985,.008);
          stroke(x,.98,x+.148,.743,.008);
        }
      }
      frame(0,0,yaw+PI/4+i*PI/2);
      tube([[0,.31,1.551],[0,.45,1.34],[0,.93,1.205],[0,1.32,1.19],[0,1.39,1.33],[0,1.25,1.39]],.114,verdigris,false,8,16);
      pebble(0,.353,1.486,.141,.154,.239,bronze,0,.27);
      for(const s of sides){
        pebble(.118*s,.463,1.538,.038,.034,.05,raised);
        face([[.05*s,.77,1.295],[.232*s,.289,1.476],[.126*s,.412,1.309]],verdigris);
        face([[0,.91,1.169],[.177*s,1.339,1.285],[0,1.214,1.264]],raised);
      }
    }
    frame(0,0,yaw);
    course(1.42,.098,2.01,1.89,cream);
    course(1.518,.209,1.98,1.86,grey,1.58,1.46);
    course(1.727,.081,1.59,1.47,cream);
    course(1.808,1.16,1.53,1.41,grey,1.37,1.25);
    course(2.968,.02,1.39,1.27,patina);
    course(2.988,1.497,1.37,1.25,grey,1.15,1.03);
    let ledge=4.485;
    for(const [h,w,c] of [[.068,1.247,grey],[.04,1.19,patina],[.08,1.34,grey],[.082,1.49,cream],[.076,1.26,grey]]){
      course(ledge,h,w,w-.12,c);
      ledge+=h;
    }
    // Twin sprays of laurel and raised initials on the sloping granite.
    const surface=y=>.699-(y-1.808)*.069;
    for(const s of sides){
      for(let j=0;j<22;j++){
        const a=(j+.5)*PI/22,x=s*.419*sin(a),y=2.336+.419*cos(a);
        for(const r of sides){
          const dx=s*(.074*cos(a)+r*.039*sin(a)),dy=-.074*sin(a)+r*.039*cos(a);
          face([[x,y,surface(y)+.02],[x+dx*.32-s*.022*sin(a),y+dy*.32-.022*cos(a),surface(y)+.046],
            [x+dx,y+dy,surface(y+dy)+.024],[x+dx*.39+s*.02*sin(a),y+dy*.39+.02*cos(a),surface(y)+.039]],r<0?verdigris:patina);
        }
      }
    }
    const letters={C:'20000222',Y:'001112 2011',O:'0002222000',N:'02002220',R:'0200202101 1122',"'":'1001'};
    function inscription(word,level,k){
      for(let j=0;j<word.length;j++)for(const line of letters[word[j]].split(' ')){
        for(let p=0;p<line.length-2;p+=2){
          const pt=i=>{
            const y=level+(1-Number(line[i+1]))*k*1.48;
            return [(3.28*(j-word.length/2+.5)+Number(line[i])-1)*k,y,surface(y)+.018];
          };
          beam(pt(p),pt(p+2),k*.263,patina,k*.263,5);
        }
      }
    }
    inscription("CY",2.509,.047);
    inscription("O'CONNOR",2.353,.026);
    block(0,2.209,surface(2.209)+.01,.276,.024,.021,raised);
    for(const s of sides){
      const a=s*.156,b=s<0?.181:-.062;
      pebble(a,4.899,b+.079,.106,.08,.217,patina);
      beam([a,4.92,b],[s*.126,5.87,0],.101,bronze,.149,11);
      for(let j=0;j<3;j++) pebble(a,5+j*.05,b+.065,.084,.019,.057,patina,.25*s);
      shell([[5.397,.18,.23,s*.177],[5.46,.182,.229,s*.176],[5.97,.133,.193,s*.14],[6.22,.128,.161,s*.126],[6.63,.167,.175,s*.14],[6.74,.11,.117,s*.133]],patina,13);
      beam([s*.237,6.705,.073],[s*.065,6.397,.211],.051,bronze,.02,6);
      for(let j=0;j<4;j++) beam([s*.2,6.69-.058*j,.112],[s*.324,6.653-.063*j,.03],.025,bronze,.012,6);
    }
    oval(0,6.395,0,.255,.363,.192,bronze);
    pebble(0,6.631,.165,.096,.119,.038,wear);
    for(const s of sides) pebble(s*.044,6.676,.208,.057,.032,.024,dark,s*.33);
    tube([[.258,6.636,0],[.326,6.272,.13],[.272,6.232,.219],[-.079,6.292,.278]],.102,bronze,false,10,15);
    beam([-.017,6.298,.27],[-.117,6.301,.285],.099,patina,.081);
    hand(-.166,6.262,.317,2.03,-1);
    beam([-.323,6.143,.22],[-.08,6.206,.19],.06,wear,.059);
    tube([[-.255,6.634,0],[-.33,6.364,.131],[-.265,6.261,.265],[-.117,6.679,.255]],.092,patina,false,9,16);
    beam([-.136,6.614,.25],[-.103,6.704,.247],.098,bronze,.094);
    oval(0,6.929,.061,.151,.191,.154,bronze);
    pebble(0,6.819,.116,.109,.089,.092,patina);
    pebble(0,6.94,.212,.027,.055,.033,wear);
    for(const s of sides){
      pebble(s*.061,6.974,.201,.041,.015,.015,dark);
      pebble(s*.062,7,.2,.052,.016,.019,patina,-s*.16);
      pebble(s*.145,6.928,.05,.025,.046,.028);
      pebble(s*.055,6.887,.212,.073,.027,.029,patina,-.32*s);
    }
    hand(-.071,6.749,.239,-.32,-1);
    // Folded harbour plan under the crook of his right arm.
    block(-.119,6.166,.249,.58,.033,.23,raised,0,.071,-.11);
    beam([-.421,6.162,.366],[.158,6.202,.366],.027,patina,.024,7);
    for(const s of sides){
      beam([.056*s,6.904,.224],[.12*s,6.831,.188],.026,patina,.013,6);
      beam([s*.048,6.244,.187],[s*.145,5.42,.214],.018,bronze,.026,5);
    }
    // Normalize the sculptor's local profiles separately. Kent records
    // 20 feet of granite and a 10 ft 6 in bronze. Of the 2 ft foundation
    // about a foot appears above today's paving. Width is photo-derived.
    const stone=6.096/(4.831-.22),figure=3.2004/(7.12-4.831);
    for(let j=0;j<g.vertices.length;j+=3){
      const y=g.vertices[j+1],r=y>4.831?figure:1.16;
      g.vertices[j]*=r;g.vertices[j+2]*=r;
      g.vertices[j+1]=y>4.831?6.4008+(y-4.831)*figure:.3048+(y-.22)*stone;
    }
    contact(0,0,3.04,2.88,.3048);
    contact(0,0,2.14,1.98,1.9);
    contact(0,0,1.79,1.636,6.401);
    for(const s of sides)for(const t of sides)post(s*1.137,t*1.137,.233,1.886);
    post(0,0,.526,9.601,6.4);
  }else if(id==='perth-south-african-memorial'){
    const stone=0xc4ad89,cu=0x494839;
    frame(0,0,-.41);
    course(-.16,.39,3.02,3.02,grey);
    course(.23,.21,2.77,2.77,stone);
    course(.44,.91,2.49,2.49,stone,2.43,2.43);
    course(1.35,.14,2.61,2.61,cream,2.55,2.55);
    course(1.49,.29,2.55,2.55,stone,2.09,2.09);
    course(1.78,1.86,2.09,2.09,stone,1.92,1.92);
    course(3.64,.076,2.03,2.03,stone);
    course(3.716,.2,1.97,1.97,stone,2.09,2.09);
    course(3.916,.174,2.12,2.12,stone,2.41,2.41);
    course(4.09,.109,2.49,2.49,cream);
    course(4.199,.147,2.39,2.39,stone,1.927,1.927);
    course(4.346,.124,1.87,1.87,grey);
    for(let i=0;i<4;i++){
      frame(0,0,-.41+i*PI/2);
      block(0,.89,1.24,1.64,.74,.048,patina);
      block(0,2.565,1.014,1.58,1.5,.069,patina,0,0,-.046);
      block(0,3.314,.981,1.28,.21,.068,patina);
      for(const s of sides) pebble(s*.64,3.283,.983,.149,.134,.033,patina);
      if(i===0){
        for(let j=0;j<15;j++) block(0,3.232-j*.085,1.021+j*.004,1.34-.11*(j%3),j<3?.034:.011,.019,wear);
        for(let j=0;j<6;j++) block(0,1.12-j*.09,1.276,1.34-j*.053,.019,.025,bronze);
        continue;
      }
      // Three paired panels. Small cast silhouettes and raised wheel spokes.
      for(let j=0;j<5;j++){
        const a=(j-2)*.289;
        pebble(a,.912,1.28,.149,.066,.056,bronze);
        beam([a,.9,1.324],[a-.066,1.09,1.31],.06,wear,.038,6);
        for(const s of sides) beam([a+s*.082,.916,1.302],[a+s*(.13+.04*sin(j)),.631,1.322],.032,bronze,.011,5);
      }
      if(i===3){
        beam([-.325,2.311,1.137],[.678,3.193,1.133],.14,bronze,.061,9);
        grid(16,5,(u,v)=>[(.247+.022*cos(tau*v))*sin(tau*u)-.289,2.247+(.247+.022*cos(tau*v))*cos(tau*u),1.218+.023*sin(tau*v)],wear);
        for(let j=0;j<5;j++) beam([-.289,2.247,1.239],[-.289+.246*sin(j*1.257),2.247+.246*cos(j*1.257),1.239],.019,bronze,.02,5);
      }else{
        for(let j=0;j<4;j++){
          const a=-.54+.35*j,h=2.11+.194*((i===1?j:3-j)%3);
          beam([a,h,1.11],[a+.19,h+.343,1.092],.089,bronze,.064,6);
          pebble(a+.192,h+.389,1.093,.078,.084,.056,wear);
          beam([a-.149,h+.242,1.13],[a+.281,h+.312,1.131],.022,wear,.009,5);
        }
      }
    }
    frame(0,0,-.41);
    oval(0,4.49,0,.882,.123,.794,cu);
    // Fallen figure across the front, standing rifleman behind.
    tube([[-.74,4.588,.39],[-.49,4.868,.33],[-.23,4.626,.25],[.282,4.68,.232],[.55,4.743,.268]],.122,cu,false,8,16);
    pebble(.24,4.664,.255,.273,.152,.174,cu);
    pebble(.55,4.731,.274,.137,.115,.11,cu);
    beam([.279,4.736,.394],[.013,4.571,.513],.086,cu,.045);
    for(const s of sides){
      const a=s*.208,b=.128*s;
      pebble(a,4.601,b+.048,.086,.079,.192,cu);
      beam([a,4.602,b],[a,5.074,b],.082,cu,.117);
      beam([a,5.059,b],[s*.139,5.433,0],.126,cu,.152);
      for(let j=0;j<5;j++) beam([a,4.699+.064*j,b],[a,4.715+.064*j,b],.091+.005*j,bronze,.1+.005*j,8);
      tube([[s*.226,5.871,0],[s*.348,5.558,.066],[s*.309,5.508,.184],[s*.257,5.51-.053*s,.326]],.086,cu,false,8,11);
      pebble(s*.26,5.51-.053*s,.34,.061,.061,.083,bronze);
    }
    shell([[5.28,.315,.21],[5.482,.244,.188],[5.814,.314,.193],[5.913,.268,.151],[5.966,.119,.11]],cu,14);
    disk(0,0,5.407,.079,.251,dark,.249,14);
    beam([-.216,5.903,.104],[.212,5.437,.176],.036,bronze,.036,6);
    beam([-.64,5.637,.284],[.414,5.435,.367],.064,bronze,.036,7);
    beam([.378,5.443,.367],[.912,5.355,.404],.025,dark,.021,7);
    pebble(.034,6.077,.064,.119,.163,.133,cu,0,.21);
    pebble(.067,6.048,.192,.029,.048,.031,bronze);
    for(const s of sides) pebble(.042+s*.053,6.095,.182,.027,.012,.012,dark);
    oval(.041,6.212,.059,.276,.024,.263,cu,.133,.15,12);
    pebble(.038,6.261,.05,.154,.099,.161,cu,.12);
    post(0,0,1.87,4.47);
  }else if(id==='perth-vasco-da-gama'){
    frame(0,0,.19);
    const clay=0xb56b38, gold=0xd69648,edge=0xe0b574;
    const crest=a=>.194+1.128*Math.exp(-((a-.435)**2)/.597)+.17*Math.exp(-((a-1.94)**2)/.039);
    for(let j=0;j<32;j++){
      const a=-2+j/8,b=a+.125,u=crest(a),v=crest(b);
      for(const s of sides){
        face([[a,-.097,.29*s],[b,-.097,.29*s],[b,v,.29*s],[a,u,.29*s]],j%3?clay:0xbd7643);
        beam([a,u,.29*s],[b,v,.29*s],.029,j%4===1?0x276e68:edge,.029,6);
        beam([a,.034,.29*s],[b,.034,.29*s],.028,gold,.027,6);
      }
      face([[a,u,-.29],[b,v,-.29],[b,v,.29],[a,u,.29]],edge);
    }
    for(const a of [-2,2])block(a,crest(a)/2-.025,0,.023,crest(a)+.055,.574,clay);
    // Both edges share the same parameter along the sweep. The luff
    // arches over the wave and the hollow leech meets it at the tip.
    const rim=t=>[-1.58+3.43*t,.16+3.33*t**1.29,0];
    const foot=t=>[-1.58+3.43*t,.16+3.33*t**3.81,0];
    for(const side of sides)grid(26,6,(t,v)=>{
      const [a,y]=rim(t),low=foot(t)[1];
      return [a,low+(y-low)*v,(.017*side+.224*sin(v*PI))*sin(t*PI)];
    },side===1?0x637874:0x748582);
    for(const edge of [rim,foot])tube(Array.from({length:25},(_,i)=>edge(i/24)),.022,0xc0bda3,false,6,24);
    beam([.493,1.227,.201],[.729,3.49,.046],.023,grey,.011,7);
    const eye=Array.from({length:13},(_,j)=>[.557+.082*cos(j*PI/6),2.002+.108*sin(j*PI/6),.212]);
    tube(eye,.017,cream,false,5,13);
    // Radiating tiles in the paving on the portrait side.
    function tile(r,t){return [.341+1.401*r*sin(t),.045,.286+.557*r*cos(t)]}
    for(let j=0;j<22;j++){
      const a=PI*(j/22-.5),b=a+PI/22;
      for(let n=0;n<3;n++){
        const r=n/3,d=r+1/3,u=tile(d,a),v=tile(d,b);
        face([tile(r,a),u,v,tile(r,b)],[0xa95139,edge,0x376762,0xd69342][(n+j)%4]);
        if(n===2){
          face([u,v,[v[0],-.16,v[2]],[u[0],-.16,u[2]]],clay);
          beam(u,v,.013,edge,.012,5);
        }
      }
    }
    for(const [r,b,c] of [[.291,.3,gold],[.236,.327,patina],[.202,.354,bronze]])oval(.49,.927,b,r,r,.032,c);
    pebble(.49,.941,.407,.113,.143,.052,wear);
    pebble(.49,.849,.436,.087,.076,.027,patina);
    pebble(.49,1.045,.431,.148,.043,.044,patina,.08);
    for(const s of sides)pebble(.49+.039*s,.96,.459,.026,.012,.01,dark);
    pebble(.49,.926,.468,.02,.036,.016,wear);
    for(let i=0;i<14;i++){
      const a=i*.11-1.36;
      block(a,.128,.309,.099,.136,.021,[0x8f482b,0x46847c,gold,0xc95430][i%4]);
    }
    oval(.45,.704,-.301,.624,.398,.025,0x628a68);
    face([[-.017,.642,-.341],[.906,.642,-.341],[.746,.481,-.341],[.18,.51,-.341]],bronze);
    for(let i=0;i<3;i++){
      const a=.174+i*.268;
      beam([a,.598,-.348],[a,1.078-.11*abs(i-1),-.348],.014,bronze,.008,5);
      for(let j=0;j<2;j++){
        const h=.684+j*.166;
        face([[a-.11,h,-.359],[a+.103,h,-.359],[a+.071,h+.141,-.359],[a-.053,h+.131,-.359]],edge);
      }
    }
    // The Esplanade lawn rises under the right end. Fit just the low
    // skirt to the local plane. Six height calls per installation, none
    // for the rotating miniature. Keep the sail, portrait and mast rigid.
    let dx=0,dz=0,lip=0;
    if(store){
      const l=grade(-2,0),r=grade(2,0),f=grade(0,.85),back=grade(0,-.32);
      dx=(r-l)/4;dz=(f-back)/1.17;
      lip=Math.max(0,(r+l)*.5,f-.85*dz,back+.32*dz,
        grade(1.75,.29)-1.75*dx-.29*dz,grade(-1.1,.29)+1.1*dx-.29*dz);
    }
    function fit(a,y,b){
      const t=Math.min(1,Math.max(0,(y-.185)/.453));
      return y+(a*dx+b*dz+lip+.026)*(1-t*t*(3-2*t));
    }
    if(store){
      const u=cos(.19),v=sin(.19),p=g.vertices;
      for(let j=0;j<p.length;j+=3)
        if(p[j+1]<.638)p[j+1]=fit(p[j]*u-p[j+2]*v,p[j+1],p[j]*v+p[j+2]*u);
    }
    // The ends are only knee-high. Contact follows the undulating top.
    for(let i=0;i<8;i++){
      const a=-1.75+.5*i;
      contact(a,0,.5,.604,store?fit(a,crest(a),0):crest(a));
    }
    for(let j=0;j<3;j++){
      const t=(j+1)/3;
      contact(rim(t)[0]-.572,.064,1.143,.304,rim(t)[1],0,Math.max(.17,foot(t-1/3)[1]));
    }
  }else if(id==='perth-hughie-edwards'){
    frame(0,0,3.491);
    disk(0,0,-.116,.148,.651,grey,.65,32);
    for(let j=-12;j<=12;j++){
      const t=j*.088;
      block(.534*sin(t),.033,.534*cos(t),.018,.004,.057,patina,t);
    }
    // The cap, chin and eyes turn together towards his right, above the horizon.
    const coat=0x424a46,edge=0x626360,fold=0x303737,raised=0x74736b;
    const seam=(a,b,r=.006,k=edge)=>beam(a,b,r,k,r,5);
    for(const s of sides){
      const a=s*.181,b=.049*s,foot=grade(a,b);
      const h=.036+Math.max(0,foot);
      if(h>.04)disk(a,b,.031,h-.03,.139,grey,.122,9);
      for(const [v,w,t,c] of [[.022,.093,.024,fold],[.066,.093,.053,coat]]){
        oval(a+s*.04,h+v,b+.064,w,t,.184,c,0,0,9);
      }
      shell([[h+.054,.085,.116,a,b],[h+.128,.079,.093,a,b],[.194,.08,.087,a,b],
        [.339,.103,.115,a,b],[.477,.105,.108,a,b],[.489,.116,.12,a,b],
        [.518,.111,.12,a,b],[.554,.094,.103,a,b],[.624,.114,.13,a*.94,b+.022],
        [.702,.123,.128,a*.91,b+.03],[.904,.132,.145,a*.78,b*.5],[1.073,.131,.13,a*.69,0]],coat,12);
      for(let j=0;j<4;j++)pebble(a*.926,.547+.04*j,b+.106,.098,.019,.032,j%2?coat:edge,s*(j%2?.2:-.23));
      seam([a,.19,b+.081],[a,.467,b+.11],.006);
      seam([a*.99,.686,b+.154],[a*.47,1.074,.159],.018,fold);
      for(let j=0;j<3;j++)pebble(a,.168+.027*j,b+.075,.074,.013,.026,fold,.1*s);
    }
    shell([[.917,.201,.142],[1.054,.224,.162],[1.085,.221,.159],[1.115,.238,.167],
      [1.347,.262,.186],[1.49,.282,.17],[1.573,.231,.14],[1.622,.107,.085]],coat,16);
    shell([[1.033,.222,.168],[1.043,.235,.171],[1.094,.236,.17],[1.101,.22,.163]],fold,16);
    beam([0,1.557,0],[0,1.785,.007],.086,coat,.079,12);
    shell([[1.566,.105,.097],[1.622,.111,.093],[1.654,.101,.079]],fold,12);
    // Tailored collar above the padded Mae West. Raised piping follows the top seams.
    for(const s of sides){
      face([[0,1.555,.102],[s*.091,1.644,.063],[s*.15,1.533,.149],[s*.058,1.548,.157],[0,1.437,.209]],edge);
      face([[s*.079,1.634,.086],[0,1.585,.128],[s*.084,1.514,.18]],coat);
      const pad=[[1.284,.062,.033,s*.128,.142],[1.309,.103,.047,s*.125,.145],[1.432,.113,.052,s*.129,.14],[1.54,.105,.064,s*.153,.091],[1.602,.07,.078,s*.155,.015],[1.617,.037,.029,s*.149,-.019]];
      shell(pad,0x515851,12);
      for(const u of [-1,1]){
        tube([[.174*s+.031*u,1.093,-.1],[.18*s+.031*u,1.466,-.095],[.158*s+.032*u,1.602,.021],
          [.148*s+.032*u,1.534,.161],[.133*s+.032*u,1.364,.205],[.042*s+.018*u,1.216,.217]],.008,edge,false,5,12);
      }
      tube([[.176*s,1.076,-.106],[.185*s,1.475,-.103],[.16*s,1.589,.008],[.148*s,1.521,.143],[.133*s,1.362,.18],[.042*s,1.216,.199]],.037,coat,false,7,13);
      seam([s*.041,1.288,.211],[s*.213,1.302,.163],.01,fold);
      block(s*.135,1.418,.213,.081,.051,.017,fold,0,s*.123);
      for(const d of [-1,1])block(s*.135,1.418+.018*d,.224,.081,.009,.009,raised,0,s*.123);
      seam([.029*s,1.145,.212],[s*.205,1.0,.099],.022,fold);
      seam([.023*s,1.124,.214],[s*.087,.851,.151],.024,coat);
    }
    block(0,1.109,.186,.071,.174,.045,coat);
    beam([0,1.185,.184],[0,1.185,.244],.081,fold,.073,14);
    g.hoop(0,1.185,.248,.065,.009,edge,0,0,16);
    pebble(0,1.185,.249,.048,.05,.012,coat);
    block(0,1.191,.264,.033,.011,.005,raised);
    tube([[-.205,1.498,0],[-.308,1.404,-.018],[-.394,1.228,.002],[-.345,1.109,.104],[-.25,1.014,.161]],.09,coat,false,10,13);
    tube([[.202,1.502,0],[.296,1.377,-.029],[.326,1.201,-.011],[.279,.977,.084]],.083,coat,false,10,13);
    for(const s of sides){
      pebble(.226*s,1.486,.008,.099,.101,.126,coat,-.23*s);
      block(.211*s,1.573,.011,.121,.022,.105,edge,0,-.255*s);
      for(let j=0;j<4;j++)pebble(s<0?-.394+j*.022:.322-j*.009,1.212-j*.044,.023+j*.033,.09,.023,.072,j%2?coat:0x51574f,s<0?.29:-.13);
    }
    beam([-.295,1.067,.138],[-.245,1.012,.17],.097,fold,.081,10);
    beam([.292,1.039,.058],[.276,.971,.089],.093,fold,.079,10);
    pebble(-.203,.982,.181,.078,.062,.065,edge,.772);
    pebble(.279,.933,.091,.058,.079,.048,coat,-.08);
    for(let j=0;j<4;j++){
      pebble(-.192+j*.018,.997-j*.015,.224,.014,.037,.021,edge,.73);
      pebble(.246+j*.022,.902,.12,.014,.052,.015,edge,-.093);
      pebble(.235+j*.033,.818+.015*j,.059,.024,.111,.041,fold,-.43+.095*j);
    }
    pebble(-.167,1.034,.208,.056,.019,.023,edge,-.59);
    pebble(.232,.945,.123,.02,.045,.023,edge,-.18);
    // Sectioned cheek, jaw and flight cap. Sculpt the eyes under the brow ridge.
    const chin=-.359,turn=-.407;
    function P(x,y,z){
      const r=z*cos(chin)+y*sin(chin);
      return [x*cos(turn)+r*sin(turn),1.837+y*cos(chin)-z*sin(chin),.005+r*cos(turn)-x*sin(turn)];
    }
    function head(rows,c){
      grid(16,rows.length-1,(u,v)=>{
        const [h,w,d,z]=rows[Math.round(v*(rows.length-1))];
        return P(w*sin(tau*u),h,d*cos(tau*u)+z);
      },c);
    }
    head([[-.141,.018,.041,.056],[-.136,.04,.057,.052],[-.116,.077,.088,.023],[-.081,.094,.109,.004],[-.049,.105,.114,0],[-.012,.114,.117,-.002],[.025,.108,.109,-.002],[.047,.11,.114,-.001],[.092,.109,.091,-.01]],0x555852);
    head([[.045,.117,.116,-.016],[.065,.127,.136,-.008],[.111,.118,.125,-.012],[.152,.084,.091,-.01],[.177,.038,.049,-.008],[.18,.001,.001,-.008]],coat);
    const detail=(x,y,z,w,h,d,c,tilt=0)=>oval(...P(x,y,z),w,h,d,c,tilt,chin,8);
    for(const s of sides){
      detail(s*.103,.016,-.038,.04,.091,.086,fold);
      detail(s*.121,-.011,-.015,.035,.066,.058,coat);
      detail(s*.136,-.01,-.009,.019,.052,.046,fold);
      seam(P(s*.116,-.056,.023),P(s*.059,-.139,.067),.009,coat);
      detail(s*.057,.105,.098,.061,.046,.032,fold,-s*.17);
      detail(s*.057,.105,.114,.052,.038,.022,edge,-s*.17);
      detail(s*.057,.105,.122,.046,.032,.018,0x414541,-s*.17);
      seam(P(s*.015,.049,.118),P(s*.101,.046,.063),.011,fold);
      seam(P(s*.009,.029,.115),P(s*.061,.037,.1),.011,edge);
      seam(P(s*.061,.037,.1),P(s*.087,.021,.073),.008,coat);
      detail(s*.046,.011,.102,.026,.013,.008,fold,-.087*s);
      detail(s*.046,.008,.106,.019,.007,.006,edge);
      detail(s*.044,.011,.112,.006,.007,.003,dark);
      detail(s*.062,-.019,.089,.029,.019,.011,0x575b54,.26*s);
      detail(s*.014,-.035,.121,.012,.008,.011,coat);
      seam(P(0,-.072,.119),P(s*.033,-.075,.107),.0035,0x242a29);
    }
    seam(P(-.022,.101,.128),P(.022,.101,.128),.008,edge);
    beam(P(0,.031,.107),P(0,-.03,.139),.009,edge,.016,7);
    detail(0,-.037,.134,.015,.009,.012,edge);
    detail(0,-.082,.112,.027,.006,.007,edge);
    detail(0,-.114,.104,.035,.018,.012,0x62645c);
    post(0,0,.421,2.02);
  }else if(id==='perth-explorers-monument'){
    const stone=0xc1a77e;
    const yaw=-.23;
    frame(0,0,yaw);
    course(-.29,.567,2.61,2.61,granite);
    course(.277,.117,2.3,2.3,stone);
    contact(0,0,2.266,2.266,.277);
    course(.394,.104,2.12,2.12,grey,1.996,1.996);
    course(.498,1.84,1.984,1.984,stone,1.85,1.85);
    course(2.338,.141,2.12,2.12,cream);
    course(2.479,.201,2.08,2.08,stone,1.73,1.73);
    course(2.68,.084,1.78,1.78,cream);
    for(let i=0;i<4;i++){
      frame(0,0,yaw+i*PI/2);
      block(0,1.554,.961,1.476,1.276,.062,grey,0,0,-.036);
      block(0,1.554,.998,1.314,1.124,.046,patina,0,0,-.036);
      if(i===0){
        block(0,.687,.998,1.493,.296,.058,bronze);
        for(let j=0;j<14;j++)block(0,1.09+j*.069,1.048-j*.0025,1.101-.09*(j%3),.016,.012,wear);
        for(let j=0;j<5;j++)block(0,.607+j*.042,1.034,1.26-j%2*.131,.009,.014,patina);
      }else if(i===1||i===3){
        for(const j of i===3?[-1,0,1]:[0]){
          const a=j*.406,h=1.684-.182*abs(j),r=i===3?.138:.175;
          pebble(a,h,1.053,r,r*1.31,.088,bronze);
          pebble(a-.041,h-.014,1.143,.034,.059,.031,wear);
          pebble(a,h-.221,1.042,.198,.082,.058,bronze);
          for(const s of sides)pebble(a+.058*s,h+.041,1.135,.039,.011,.014,dark);
          if(j!==1)pebble(a,h-.119,1.11,.097,j===0?.04:.11,.039,patina);
        }
      }else{
        for(let j=0;j<5;j++){
          const a=-.46+j*.214;
          beam([a,1.24,1.073],[a-.034,1.528,1.076],.041,bronze,.063,6);
          pebble(a-.04,1.595,1.076,.049,.067,.047,wear);
          beam([a-.08,1.448,1.115],[a+.125,1.712,1.107],.012,wear,.009,5);
        }
      }
      // Sloped face of the later plaque remains legible below the first.
      if(i===0)for(const s of sides)for(const t of sides)
        pebble(.71*s,.687+.107*t,1.032,.013,.013,.011,wear);
      disk(.592,.592,2.762,.097,.251,grey,.213,14);
      disk(.592,.592,2.859,1.421,.174,cream,.147,14);
      disk(.592,.592,4.28,.19,.156,patina,.271,13);
      for(let j=0;j<8;j++){
        const t=j*tau/8;
        pebble(.592+.176*sin(t),4.388,.592+.176*cos(t),.063,.107,.063,bronze);
      }
    }
    frame(0,0,yaw);
    course(4.47,.101,1.874,1.874,grey);
    course(4.571,.31,1.947,1.947,stone,2.049,2.049);
    course(4.881,.106,2.19,2.19,cream);
    course(4.987,.229,2.075,2.075,stone,.738,.738);
    disk(0,0,5.216,.126,.293,bronze,.188,14);
    shell([[5.34,.162,.163],[5.416,.309,.193],[5.521,.267,.166],[5.602,.122,.119]],patina,13);
    oval(0,5.79,.018,.157,.21,.165,bronze);
    pebble(0,5.728,.179,.039,.058,.049,wear);
    pebble(0,5.653,.135,.123,.115,.081,patina);
    for(const s of sides){
      pebble(s*.068,5.797,.164,.044,.014,.021,dark);
      beam([s*.157,5.558,.09],[s*.031,5.389,.182],.033,bronze,.014,6);
    }
    for(const s of sides){
      pebble(.139*s,5.785,.016,.036,.052,.028,patina);
      pebble(.071*s,5.766,.164,.065,.024,.031,patina,-.3*s);
      beam([s*.179,5.54,.09],[s*.271,5.438,.143],.033,bronze,.018,6);
    }
    // Shrink the lower apron in plan. Leave the open lantern unobstructed.
    for(let j=0;j<g.vertices.length;j+=3){
      const y=g.vertices[j+1],r=y>5.34?1.14:.868;
      g.vertices[j]*=r;g.vertices[j+2]*=r;
    }
    contact(0,0,1.992,1.992,2.764);
    for(const s of sides)for(const t of sides)post(.514*s,.514*t,.165,4.47,2.76);
    contact(0,0,1.9,1.9,5.23,0,4.47);
  }else if(id==='perth-percy-button'){
    frame(0,0,-1.931);
    // Keep the inset plate and lettering parallel to the sloped mall.
    const plate=(u,v)=>grade(u,v)+.014;
    grid(4,4,(u,v)=>{
      const a=.704*(u-.5),b=.415+.659*(v-.5);
      return [a,plate(a,b),b];
    },0x79695b);
    for(let i=0;i<10;i++)grid(2,1,(u,v)=>{
      const a=-.122+.342*(u-.5),b=.215+i*.043+.012*(v-.5);
      return [a,plate(a,b)+.004,b];
    },patina);
    const floor=grade(.296,.273);
    disk(.296,.273,floor-.013,.09,.139,patina,.157,18);
    disk(.296,.273,floor+.077,.021,.218,wear,.213,20);
    disk(.296,.273,floor+.097,.003,.132,dark,.131,18);
    // Open coat tails hang away from the inverted torso.
    shell([[.541,.175,.127,0,-.044],[.631,.236,.148],[.827,.191,.145,.014],[1.048,.168,.119,.028],[1.176,.219,.155,.069]],patina,14);
    for(const s of sides){
      const a=s*.407,f=grade(a,.015);
      beam([a,f-.012,.015],[s*.302,.389,0],.058,bronze,.079);
      beam([s*.302,.389,0],[s*.208,.68,0],.084,patina,.102);
      pebble(a,f+.024,.043,.091,.033,.071,wear);
      for(let k=0;k<5;k++)beam([a,f+.031,.017+k*.014],[a+s*(.124-.014*abs(k-2)),f+.015,.043+.026*k],.012,bronze,.009,5);
      grid(9,8,(u,v)=>[s*(.133+.178*(1-v)+.059*sin(v*PI)+.023*sin(tau*u)),.504+.301*v+.066*cos(PI*u),.18-.39*u],bronze);
      for(let j=0;j<4;j++)pebble(.016+.092*s,.837+j*.057,.117,.109,.023,.026,bronze,-s*(.258+j*.069));
    }
    oval(.012,.392,.049,.129,.173,.147,bronze);
    pebble(.009,.308,.013,.134,.088,.14,dark);
    pebble(0,.408,.198,.028,.043,.033,wear);
    for(const s of sides){
      pebble(.053*s,.373,.183,.028,.013,.011,dark);
      pebble(.045*s,.452,.187,.049,.013,.012,patina,.21*s);
    }
    beam([0,.525,.021],[0,.646,.008],.079,bronze);
    for(const s of sides){
      const knee=s<0?[-.364,1.454,.042]:[.403,1.603,-.041];
      const ankle=s<0?[-.798,1.778,-.037]:[.605,2.066,.025];
      beam([.076+s*.084,1.11,0],knee,.137,patina,.096,11);
      beam(knee,ankle,.103,bronze,.069,10);
      for(let j=0;j<4;j++)pebble(knee[0]+j*s*.023,knee[1]+.046*j,knee[2],.106,.046,.102,patina,-s*(.51+j*.091));
      pebble(ankle[0]+s*.046,ankle[1]+.026,ankle[2]+.058,.084,.073,.172,dark,-.431*s,-.316);
      pebble(ankle[0]+s*.061,ankle[1]+.081,ankle[2]+.076,.079,.02,.169,bronze,-.42*s,-.3);
      post(s*.392,.012,.131,.63);
    }
    contact(0,.067,.764,.48,1.31);
    contact(-.062,0,1.74,.37,2.21,0,1.31);
  }else if(id==='perth-james-stirling'){
    frame(0,0,-1.931);
    const red=0x886962;
    course(-.14,.54,1.404,1.124,red,1.252,.75);
    block(0,.201,.487,.853,.345,.038,patina,0,0,-.332);
    for(let j=0;j<4;j++)block(0,.092+.066*j,.548-.023*j,.671-.073*(j%2),.014,.012,bronze);
    for(const s of sides){
      const a=s*.148;
      pebble(a,.464,.094,.088,.065,.181,dark);
      shell([[.462,.094,.111,a],[.503,.102,.116,a],[.931,.081,.093,a*.91],[1.306,.145,.128,s*.114],[1.451,.133,.112,s*.104]],patina,11);
      grid(12,8,(u,v)=>{
        const ang=(u-.5)*PI;
        return [s*(.046+(.219-.041*v)*cos(ang)),1.036+.43*v+.029*sin(ang),-.069+.163*sin(ang)];
      },bronze);
    }
    shell([[1.283,.252,.16],[1.468,.193,.137],[1.763,.263,.183],[1.916,.284,.154],[1.982,.095,.095]],bronze);
    disk(0,0,1.94,.116,.132,patina,.134,13);
    for(const s of sides){
      for(let j=0;j<6;j++)pebble(s*(.064+.011*j),1.566+.061*j,.164,.014,.014,.017,wear);
      pebble(s*.27,1.921,0,.123,.048,.131,wear);
      for(let j=0;j<9;j++)beam([s*(.276+.091*sin(j*.386)),1.92,.121*cos(j*.386)],[s*(.283+.096*sin(j*.386)),1.813,.13*cos(j*.386)],.011,bronze,.014,5);
    }
    tube([[-.262,1.852,0],[-.309,1.58,.021],[-.295,1.53,.104],[-.122,1.562,.298]],.081,patina,false,9,15);
    tube([[.268,1.866,0],[.331,1.584,.016],[.32,1.503,.181],[.279,1.496,.326]],.077,patina,false,9,14);
    // Scroll surface and both rolled ends.
    grid(9,8,(u,v)=>[-.16+.276*u+.207*v,1.489+.294*u-.202*v,.321+.08*v+.03*sin(PI*v)],wear);
    for(const i of [0,1]){
      beam([-.194+.207*i,1.454-.202*i,.321+.08*i],[.159+.207*i,1.829-.202*i,.321+.08*i],.039,bronze,.042,10);
      beam([.159+.207*i,1.829-.202*i,.321+.08*i],[.164+.207*i,1.834-.202*i,.321+.08*i],.023,dark,.023,8);
    }
    hand(-.098,1.57,.339,-.942,-1);
    hand(.259,1.5,.386,-.798,1);
    oval(.009,2.204,.032,.141,.196,.157,bronze);
    pebble(.041,2.174,.183,.027,.053,.033,wear);
    pebble(.037,2.119,.169,.047,.01,.016,dark);
    for(const s of sides){
      pebble(.036+s*.054,2.219,.175,.033,.014,.011,dark);
      pebble(.03+s*.061,2.242,.17,.047,.011,.018,wear,-.13*s);
      for(let j=0;j<6;j++)pebble(s*(.128-.008*j),2.196+.029*j,.043-.027*j,.047,.04,.067,patina,-.32*s);
    }
    contact(0,0,1.43,1.17,.41);
    post(0,0,.47,2.4);
  }else if(id==='perth-alexander-forrest'){
    frame(0,0,-1.987);
    course(-.14,.357,1.89,1.89,grey);
    course(.217,.229,1.81,1.81,granite,1.653,1.653);
    course(.446,.091,1.569,1.569,cream);
    course(.537,.193,1.508,1.508,granite,1.272,1.272);
    course(.73,1.254,1.252,1.252,0xc9aa89,1.184,1.184);
    course(1.984,.142,1.191,1.191,granite,1.431,1.431);
    course(2.126,.076,1.617,1.617,cream);
    course(2.202,.176,1.571,1.571,granite,1.034,1.034);
    course(2.378,.072,.944,.944,grey);
    for(let i=0;i<4;i++){
      frame(0,0,-1.987+i*PI/2);
      block(0,1.374,.616,.87,1.017,.043,i===0?bronze:grey,0,0,-.027);
      for(let j=0;j<11;j++)block(0,1.017+j*.076,.649-j*.002,.709-j%3*.065,.012,.007,i===0?wear:granite);
      for(let j=-4;j<=4;j++)pebble(j*.133,2.057,.665,.049,.065,.053,cream,0,.213);
    }
    frame(0,0,-1.987);
    for(const s of sides){
      const a=.153*s,b=.073*s;
      pebble(a,2.515,b+.071,.091,.064,.194,patina);
      shell([[2.527,.086,.093,a,b],[2.632,.072,.089,a,b],[2.863,.098,.099,a,b],[2.934,.109,.111,a,b],[2.978,.107,.109,a,b]],bronze,10);
      for(let j=0;j<4;j++)pebble(a,2.651+j*.086,b+.052,.087,.016,.062,patina,.216*s);
      beam([a,2.948,b],[s*.112,3.42,0],.096,patina,.143,11);
    }
    shell([[3.258,.246,.146],[3.409,.21,.136],[3.486,.23,.163],[3.728,.243,.154],[3.877,.266,.133],[3.961,.093,.089]],bronze,14);
    disk(0,0,3.388,.047,.218,patina,.22,12);
    for(const s of sides)beam([.169,3.914,.088*s],[-.211,3.422,.12*s],.029,patina,.029,7);
    beam([-.302,3.074,-.107],[.31,3.852,-.107],.032,bronze,.029,7);
    tube([[-.227,3.827,0],[-.299,3.566,-.011],[-.288,3.278,.049]],.077,bronze,false,9,12);
    hand(-.289,3.219,.073,3.068,-1);
    tube([[.206,3.826,0],[.286,3.552,-.064],[.298,3.426,.023],[.297,3.417,.262]],.078,bronze,false,9,14);
    hand(.311,3.419,.273,-.343,1);
    const arc=t=>[.314+.172*sin(t),3.412+.164*cos(t),.322+.035*sin(t)];
    tube(Array.from({length:9},(_,j)=>arc(j*.211-.816)),.012,patina,false,6,10);
    for(const t of [-.816,.156,.872])beam([.314,3.412,.322],arc(t),.011,wear,.009,5);
    beam([.189,3.538,.309],[.414,3.609,.344],.018,patina,.022,7);
    beam([0,3.901,0],[0,4.065,0],.089,bronze);
    oval(-.019,4.112,.021,.134,.168,.148,bronze);
    pebble(-.066,4.103,.162,.032,.039,.034,wear);
    for(const s of sides){
      pebble(-.046+s*.049,4.147,.154,.029,.012,.012,dark);
      pebble(-.062+s*.049,4.069,.173,.062,.027,.019,patina,-s*.243);
      pebble(s*.119,4.099,.012,.029,.046,.022,wear);
    }
    contact(0,0,1.92,1.92,2.45);
    post(0,0,.523,4.28);
  }else if(id==='perth-impossible-triangle'){
    frame(0,0,-.09479);
    const metal=0xadafb1;
    disk(0,0,-.24,.42,.69,grey,.59,14);
    disk(0,0,.18,4.27,.231,metal,.207,14);
    // Ends separated in depth. Their projected centrelines meet at the
    // sidewalk eye, 28.53 m away at 1.67 m above the ground.
    const tip=1.67+(12.94-1.67)*(28.53-4.28)/(28.53+5.57);
    for(const [p,q] of [[[0,12.94,-5.57],[-6.34,4.85,-.73]],[[-6.34,4.85,-.73],[6.31,3.77,.728]],[[6.31,3.77,.728],[0,tip,4.28]]]){
      const dx=q[0]-p[0],dh=q[1]-p[1],dz=q[2]-p[2],len=Math.hypot(dx,dh),full=Math.hypot(len,dz);
      const point=(v,s,t)=>[p[0]+v*dx-.48*s*dh/len-.45*t*dz*dx/(full*len),
        p[1]+v*dh+.48*s*dx/len-.45*t*dz*dh/(full*len),p[2]+v*dz+.45*t*len/full];
      const rim=v=>[point(v,-1,-1),point(v,1,-1),point(v,1,1),point(v,-1,1)];
      face(rim(0),grey);face(rim(1),cream);
      for(let j=0;j<16;j++){
        const a=rim(j/16),b=rim((j+1)/16);
        for(let i=0;i<4;i++){
          const k=(i+1)%4;
          face([a[i],a[k],b[k],b[i]],i===0?0x737a87:i===2?(j%3===1?0xc9cacf:0xd8dade):metal);
          beam(a[i],b[i],.021,cream,.021,5);
        }
      }
    }
    post(0,0,.56,4.4);
  }else if(id==='perth-john-septimus-roe'){
    frame(0,0,-.286);
    block(0,.004,.021,.801,.022,.814,patina,.247);
    for(let j=0;j<11;j++)block(0,.016,.32-j*.048,.515-.047*(j%2),.005,.011,bronze,.247);
    for(const s of sides){
      const a=s*.119,b=-.219*s,h=grade(a,b);
      pebble(a,h+.064,b+.057,.08,.055,.182,bronze,0,.028*s);
      beam([a,h+.075,b],[s*.135,.555,b*.649],.069,bronze,.094,11);
      beam([s*.135,.555,b*.649],[s*.11,1.024,0],.097,bronze,.143,11);
      for(let j=0;j<3;j++)pebble(a,.112+.026*j,b+.021,.082,.014,.063,wear,s*.151);
      // Narrow tails cut away to expose the waistcoat.
      grid(8,10,(u,v)=>{
        const t=-1.07+u*2.11;
        return [s*(.043+(.259-.063*v)*cos(t)),.652+.822*v+.115*u,.194*sin(t)-.076+v*.088];
      },patina);
      beam([s*.192,1.582,.064],[s*.071,1.169,.201],.046,bronze,.02,6);
      beam([s*.095,1.693,.064],[s*.188,1.554,.132],.045,wear,.038,5);
    }
    shell([[.98,.231,.149],[1.169,.206,.158],[1.473,.24,.188],[1.59,.261,.131],[1.673,.092,.083]],bronze);
    for(let j=0;j<6;j++){
      const h=1.169+j*.067;
      pebble(.008,h,.171+.008*sin(j*.5),.017,.015,.016,wear);
      beam([.02,h,.163],[.104,h-.016,.15],.009,patina,.004,5);
    }
    tube([[-.223,1.537,0],[-.322,1.293,.077],[-.275,1.188,.16],[-.144,1.066,.267]],.078,bronze,false,8,15);
    tube([[.237,1.529,0],[.287,1.312,-.019],[.288,1.159,.072],[.21,1.258,.238]],.079,patina,false,8,14);
    beam([-.297,.942,.326],[.42,1.441,.272],.035,wear,.041,12);
    beam([.42,1.441,.272],[.424,1.444,.272],.027,dark,.026,9);
    hand(-.129,1.067,.324,2.652,-1);
    hand(.214,1.259,.293,.241,1);
    beam([0,1.605,0],[0,1.817,0],.086,bronze);
    oval(-.023,1.887,.015,.133,.181,.154,bronze);
    pebble(-.09,1.873,.153,.029,.044,.034,wear);
    pebble(-.049,1.748,.118,.091,.073,.06,patina);
    for(const s of sides){
      pebble(s*.063,1.623,.144,.071,.045,.027,patina,-.147*s);
      pebble(-.066+s*.048,1.92,.146+s*.019,.029,.011,.012,dark);
      pebble(-.024+s*.118,1.846,.057,.04,.092,.061,patina,-.164*s);
      for(let j=0;j<4;j++)pebble(-.004+s*.119,1.938-.046*j,-.037,.032,.047,.059,bronze,.299*s);
    }
    contact(0,0,.72,.851,2.07);
  }else if(id==='perth-charles-court'){
    frame(0,0,-.838);
    const steel=0x85483b,suit=0x444345;
    for(let j=0;j<3;j++){
      const b=-.173*j;
      block(0,.132*j-.006,b,2.029,.24,2.122-.346*j,steel);
      block(0,.132*j+.111,b,2.08,.042,2.138-.346*j,cream);
    }
    for(let j=-7;j<=7;j++)block(j*.076,.317,.379,.05,.044,.008,j%4?dark:steel);
    for(const s of sides){
      const a=.174*s,b=s*.166;
      pebble(a,.459,b+.076,.098,.063,.205,dark);
      shell([[.455,.109,.135,a,b],[.541,.103,.129,a,b],[.617,.094,.111,a,b],[.995,.112,.122,.146*s,b*.61],[1.38,.153,.158,.123*s,0],[1.469,.142,.123,.119*s,0]],suit,11);
      beam([a,.485,b+.136],[.145*s,.972,b*.61+.12],.008,bronze,.006,5);
      for(let j=0;j<3;j++)pebble(a,.563+.043*j,b+.052,.097,.021,.082,patina,.25*s);
    }
    shell([[1.246,.244,.172],[1.474,.231,.17],[1.693,.224,.157],[1.912,.276,.203],[2.026,.294,.139],[2.087,.124,.082]],suit,15);
    face([[-.139,2.067,.126],[0,1.745,.202],[.148,2.064,.123]],0x77726b);
    beam([0,1.76,.205],[0,2.038,.157],.041,patina,.026,5);
    for(const s of sides){
      face([[s*.204,1.994,.166],[s*.126,2.086,.141],[0,1.721,.202],[s*.182,1.926,.17],[s*.124,1.98,.163]],bronze);
      for(let j=0;j<4;j++)beam([s*.019,1.542+j*.057,.171],[s*.203,1.485+j*.058,.119],.013,patina,.008,6);
      pebble(.016,1.6+s*.068,.18,.018,.018,.014,dark);
    }
    block(.149,1.867,.177,.118,.021,.022,bronze,0,.133);
    face([[.105,1.876,.186],[.139,1.909,.174],[.196,1.888,.178]],grey);
    tube([[-.245,1.97,0],[-.35,1.708,.068],[-.347,1.595,.149],[-.299,1.401,.32]],.089,suit,false,9,16);
    for(let i=0;i<4;i++)pebble(-.336,1.58+i*.045,.146-i*.028,.089,.021,.096,bronze,.185);
    hand(-.29,1.344,.346,2.903,-1);
    tube([[.239,1.966,0],[.329,1.668,-.05],[.306,1.348,-.129]],.087,suit,false,9,13);
    hand(.307,1.288,-.144,3.073,1);
    beam([0,2.027,0],[0,2.188,0],.093,bronze);
    oval(-.031,2.231,.036,.144,.178,.157,bronze);
    pebble(-.028,2.345,-.01,.151,.081,.165,patina);
    pebble(-.074,2.211,.184,.038,.042,.037,wear);
    tube([[-.122,2.184,.156],[-.075,2.164,.177],[-.017,2.179,.179]],.008,dark,false,5,7);
    for(const s of sides){
      pebble(-.059+s*.057,2.266,.181+s*.014,.037,.01,.011,dark);
      pebble(-.052+s*.085,2.219,.153+s*.014,.039,.024,.026,wear,s*.21);
      pebble(-.031+s*.142,2.233,.021,.024,.047,.033,bronze);
    }
    for(let j=0;j<3;j++)contact(0,-.173*j,2.08,2.138-.346*j,.132*(j+1));
    post(0,0,.517,2.43);
  }else if(id==='perth-ore-obelisk'){
    disk(0,0,-.14,.32,1,dark,.95,30);
    disk(0,0,.18,11.19,.084,0x898783,.067,10);
    const hues=[0x844328,0x604f43,0x474545,0x83392b,0x453834,0x968878];
    [2.22,3.38,4.09,4.68,5.34,6.04,6.63,7.134,7.657,8.13,8.61,9.034,9.62,10.046,10.544,11.114].forEach((y,i)=>{
      const r=.63-.017*i,h=.205-.003*i;
      const vein=(j,k)=>{
        j%=9;
        const t=j*tau/9+i*2.16+k*.13,q=r*(k===1?1:.82)*(1+.17*sin(i*11+j*7+k));
        return [q*sin(t),y+h*(k-1+.14*cos(j*3+i)),q*cos(t)*.9];
      };
      for(let j=0;j<9;j++){
        const c=hues[i%6];
        for(let k=0;k<2;k++){
          const a=vein(j,k),b=vein(j+1,k),p=vein(j,k+1),q=vein(j+1,k+1);
          face([a,b,p],c);face([b,q,p],c+(j%3)*0x050504);
          face([[0,y+(k*2-1)*h,0],vein(j,k*2),vein(j+1,k*2)],c);
        }
      }
    });
    for(let i=0;i<5;i++){
      const corner=(j,k)=>[sin(j*tau/5+(k>1?PI/5:0))*(k===0||k===3?.104:.193),
        [11.31,11.435,11.555,11.68][k],cos(j*tau/5+(k>1?PI/5:0))*(k===0||k===3?.104:.193)];
      const a=(j,k)=>corner(j,k),c=i%2?0xc3d0cf:0x98adb6;
      face([a(i,0),a(i+1,0),a(i+1,1),a(i,2),a(i,1)],c);
      face([a(i,3),a(i-1,3),a(i-1,2),a(i,1),a(i,2)],0xb0bfc6);
    }
    disk(0,0,11.67,.01,.104,marble,.104,5);
    post(0,0,1,2.6);
  }else if(id==='perth-bessie-rischbieth'){
    frame(0,0,-.377);
    shell([[-.07,.37,.29],[.036,.39,.3],[.055,.32,.26],[.055,0,0]],patina,13);
    for(const s of sides){
      const x=s*.114,z=s*.046;
      pebble(x,.097,z+.039,.054,.049,.123,bronze);
      for(let j=0;j<5;j++)pebble(x+s*(j-2)*.019,.077,z+.15-j*.005,.012,.017,.024,wear);
      beam([x,.111,z],[s*.1,.5,0],.036,bronze,.083);
    }
    shell([[.39,.01,.01],[.39,.247,.169],[.8,.212,.16],[1.02,.18,.138],[1.263,.207,.143],[1.344,.181,.113],[1.391,.076,.074]],bronze);
    for(let j=-3;j<=3;j++){
      const t=j*.79;
      beam([.242*sin(t),.395,.169*cos(t)],[.164*sin(t),1.06,.135*cos(t)],.028,patina,.008,6);
    }
    for(const s of sides){
      face([[0,1.08,.157],[s*.15,1.34,.093],[s*.082,1.394,.096]],wear);
      beam([s*.183,1.296,0],[s*.262,1.062,.058],.084,bronze,.068);
    }
    beam([.262,1.062,.058],[.154,.934,.133],.068,bronze,.054);
    beam([.101,.89,.139],[.21,.969,.099],.017,wear);
    beam([-.262,1.062,.058],[-.222,1.264,.209],.07,bronze,.05);
    hand(-.22,1.286,.205,.32,1);
    pebble(0,1.397,0,.068,.091,.068);
    oval(0,1.505,.018,.091,.125,.099,bronze);
    pebble(.007,1.565,-.024,.111,.103,.116,patina);
    for(let i=-2;i<3;i++)pebble(i*.037,1.584,.054,.039,.058,.05,patina,.6);
    for(const s of sides)pebble(.034*s-.013,1.515,.109,.019,.007,.008,dark);
    pebble(-.019,1.487,.12,.015,.025,.022,wear);
    pebble(-.013,1.451,.109,.025,.006,.007,patina);
    const hub=[-.43,1.93,-.38];
    beam([-.166,1.14,.336],hub,.012,wear);
    const rim=i=>[-.36+.392*cos(i*PI/4),1.693+.232*sin(i*PI/4),-.194+.28*sin(i*PI/4)];
    for(let i=0;i<8;i++){
      const a=rim(i),b=rim(i+1),m=a.map((v,j)=>(v+b[j])/2+(j===1?.046:0));
      face([hub,a,m],bronze);face([hub,m,b],patina);
      beam(hub,a,.008,wear,.006,5);
    }
    pebble(-.43,1.93,-.38,.017,.026,.018,wear);
    post(0,0,.4,1.69);post(-.47,-.21,.33,1.95,1.41);
  }else if(id==='perth-yagan'){
    frame(0,0,-.749);
    shell([[-.15,.92,.69],[.18,.96,.68,.08],[.52,.67,.5,-.13],[.62,.52,.34],[.62,0,0]],0x995639,7);
    block(0,.331,.592,.41,.21,.032,patina,0,0,-.4);
    block(0,.642,0,.73,.042,.51,bronze);
    for(const s of sides){
      const x=s*.174,z=s*.106;
      pebble(x,.706,z+.041,.058,.046,.129);
      for(let j=0;j<5;j++)pebble(x+s*(j-2)*.021,.69,z+.154-.005*j,.012,.017,.023,wear);
      beam([x,.72,z],[x,.994,z-.032],.037,bronze,.068);
      beam([x,.994,z-.032],[s*.15,1.136,z+.018],.068,bronze,.059);
      pebble(s*.15,1.136,z+.018,.061,.066,.067);
      beam([s*.15,1.136,z+.018],[s*.079,1.527,0],.061,bronze,.104);
      pebble(s*.09,1.945,.081,.098,.059,.043,bronze,.14*s);
      const elbow=[s*(s<0?.406:.309),s<0?1.83:1.793,.042],grip=[s<0?-.497:.349,2.063,-.084];
      beam([s*.188,1.996,0],elbow,.075,bronze,.045);
      beam(elbow,grip,.053,bronze,.031);
      hand(...grip,.21*s,-s);
      pebble(s*.041-.01,2.277,.119,.031,.012,.014,wear,.12*s);
      pebble(s*.04-.01,2.257,.121,.018,.008,.01,dark);
    }
    shell([[1.393,.112,.084],[1.527,.173,.115],[1.68,.128,.095],[1.94,.198,.118],[2.018,.21,.088],[2.087,.073,.064],[2.19,.058,.058]],bronze,14);
    beam([-1.29,2.063,-.084],[1.109,2.063,-.084],.014,wear,.011,7);
    beam([-1.414,2.063,-.084],[-1.29,2.063,-.084],.001,bronze,.027,6);
    shell([[2.115,.048,.053,-.018,.05],[2.189,.096,.101,0,.029],[2.312,.101,.106,0,.019],[2.386,.067,.071]],bronze,13);
    pebble(0,2.331,-.019,.126,.11,.131,dark);
    for(let j=-4;j<=4;j++)pebble(.109*sin(j*.48),2.216,-.104*cos(j*.48),.039,.172+.026*cos(j),.043,dark,.07*j);
    pebble(-.016,2.23,.138,.023,.032,.022);
    pebble(-.015,2.183,.132,.035,.009,.01,wear);
    post(0,0,.94,2.44);
    contact(-.151,-.084,2.53,.064,2.09,0,2.03);
  }else if(id==='perth-talbot-hobbs'){
    frame(0,0,1.226);
    disk(0,0,-.18,.35,2.74,grey,2.74,36);
    disk(0,0,.17,.17,2.42,granite,2.42,36);
    course(.34,.26,3.26,1.92,granite,3,1.67);
    course(.6,1.146,3,1.67,grey,2.68,1.5);
    block(0,1.17,.81,1.18,.64,.054,bronze,0,0,-.077);
    course(1.746,3.744,1.46,1.32,cream);
    for(const s of sides){
      for(let j=0;j<3;j++)block(s*(.8+j*.18),3.4-j*.23,0,.19,3.308-j*.46,1.1-.16*j,cream);
      for(let i=-4;i<=4;i++)block(i*.149,3.58,s*.67,.098,3.65,.071,0xeee4cd);
      face([[0,5.58,.39],[s*.37,6.169,.221],[s*.166,6.284,.268]],wear);
      pebble(s*.183,6.561,.234,.069,.029,.035,patina,.15*s);
      pebble(s*.094,6.546,.292,.044,.018,.024,dark);
      pebble(s*.071,6.385,.297,.094,.049,.046,patina,-s*.29);
      pebble(s*.246,6.493,.02,.048,.091,.048);
    }
    shell([[5.49,.65,.39],[5.94,.681,.366],[6.134,.588,.292],[6.26,.242,.224],[6.42,.19,.16]],bronze);
    shell([[6.242,.097,.142,0,.102],[6.344,.186,.218,0,.063],[6.549,.244,.257,0,.038],[6.804,.247,.231]],bronze);
    pebble(0,6.465,.316,.046,.093,.077,wear);
    disk(0,0,6.749,.158,.272,patina,.296,22);
    disk(0,0,6.907,.192,.296,bronze,.371,24);
    disk(0,0,7.099,.081,.371,bronze,.216,24);
    pebble(0,6.754,.239,.27,.031,.219,dark,0,.12);
    pebble(0,6.898,.307,.061,.076,.027,wear);
    for(let i=0;i<5;i++){
      block(.163+i*.065,5.962,.36,.054,.126,.028,patina);
      pebble(.163+i*.065,5.87,.36,.036,.036,.017,wear);
    }
    for(let k=0;k<2;k++)tube(Array.from({length:13},(_,i)=>[.326+.266*i/12,6.13-.14*i/12-(.49+k*.067)*sin(i*PI/12),.397-.14*i/12]),.017,wear,false,6);
    post(0,0,2.74,.34);contact(0,0,3.26,1.92,5.49);
  }else if(id==='perth-de-vlamingh'){
    const steel=0xb7bfc1,ink=0x525959;
    disk(0,0,-.13,.148,5.84,grey,5.84,64);
    for(const r of [5.73,5.25,4.69,2.1,.71]){
      grid(64,1,(u,v)=>[(r+.041*v)*sin(tau*u),.023,(r+.041*v)*cos(tau*u)],ink);
    }
    for(let j=0;j<16;j++){
      const t=j*PI/8,x=5.64*sin(t),z=5.64*cos(t),h=grade(x,z);
      disk(x,z,h-.085,.81,.166,dark,.148,10);
      disk(x,z,h+.725,.031,.15,steel,.15,10);
      post(x,z,.17,h+.756);
    }
    for(let j=-32;j<=32;j++){
      const t=Math.atan2(.529*sin(j*PI/48),cos(j*PI/48)),r=j%4?5.02:4.38;
      beam([r*sin(t),.031,r*cos(t)],[5.24*sin(t),.031,5.24*cos(t)],j%4?.012:.029,ink);
    }
    disk(0,0,0,8.86,.123,steel,.079,14);
    disk(0,0,8.86,.25,.093,ink,.239,12);
    disk(0,0,9.11,.34,.21,marble,.212,12);
    disk(0,0,9.45,.18,.256,steel,.023,12);
    const edge=u=>[0,2.94*u,4.54-.188*sin(u*PI)];
    for(let j=0;j<16;j++){
      const a=edge(j/16),b=edge((j+1)/16);
      face([[0,.039,0],a,b],steel);beam(a,b,.032,ink);
    }
    beam([0,.039,0],edge(1),.049,grey);
    for(const h of [4.49,6.72,8.78])beam([0,h,0],edge(1),.014,ink);
    for(const s of sides){
      const path=[[1.12,.42],[1.57,.62],[2.12,.37],[2.63,.75],[2.77,1.18],[3.5,1.64],[3.95,1.58]];
      tube(path.map(([z,y])=>[s*.008,y,z]),.012,ink,false,5);
      for(const [z,y] of path)pebble(s*.01,y,z,.013,.032,.032,ink);
    }
    contact(0,2.27,.21,4.54,2.94);post(0,0,.15,9.63);
  }else if(id==='perth-edith-cowan'){
    course(-.17,.77,1.76,1.76,granite,1.62,1.62);
    course(.6,1.74,1.52,1.52,cream,1.28,1.28);
    course(2.34,3.31,1.22,1.22,cream);
    course(5.65,.118,1.31,1.31,cream);
    pebble(0,5.814,0,.186,.186,.186,marble);
    for(let j=0;j<4;j++){
      const t=j*PI/2;
      frame(0,0,t);
      block(.556,3.79,.603,.088,3.08,.116,0xd6cbb3);
      beam([0,4.73,.609],[0,4.73,.689],.365,dark,.365,28);
      beam([0,4.73,.69],[0,4.73,.695],.312,cream,.312,28);
      for(let i=0;i<12;i++){
        const a=i*PI/6;
        beam([.237*sin(a),4.73+.237*cos(a),.704],[.293*sin(a),4.73+.293*cos(a),.704],.014,patina);
      }
      beam([0,4.73,.718],[-.171,4.83,.718],.021,dark);
      beam([0,4.73,.718],[.222,4.86,.718],.013,dark);
      pebble(0,5.54,.625,.146,.146,.146,marble);
    }
    frame(0,0,0);
    block(0,1.07,.743,.69,.59,.048,bronze);
    block(0,2.184,.694,.78,.898,.084,patina);
    for(const s of sides)block(s*.453,2.108,.73,.112,.757,.222,cream);
    block(0,1.727,.739,1.08,.094,.29,cream);
    oval(0,2.182,.741,.337,.416,.032,wear);
    oval(0,2.182,.758,.301,.379,.034,bronze);
    pebble(0,2.25,.793,.151,.191,.072,patina);
    pebble(0,2.196,.831,.111,.143,.061,bronze);
    for(const s of sides)pebble(s*.048,2.223,.885,.036,.013,.012,dark);
    pebble(0,2.193,.9,.02,.041,.017,wear);
    pebble(0,2.139,.887,.033,.008,.008,dark);
    tube(Array.from({length:16},(_,i)=>[.15*sin(i*PI/8),1.535+.142*cos(i*PI/8),.802]),.031,bronze,true,6,24);
    contact(0,0,1.76,1.76,6);
  }else if(id==='perth-cook-dreena'){
    frame(0,0,-1.96);
    const c=0x697368;
    for(const s of sides){
      const a=-.17+s*.102,z=-.24-s*.25,h=grade(a,z);
      pebble(a,h+.054,z+.054,.064,.055,.146,patina);
      const knee=[a,.493,z*.44-.084];
      beam([a,h+.088,z],knee,.08,c,.094);
      beam(knee,[-.17+.085*s,.928,-.24],.097,c,.112);
      pebble(a,.482,knee[2],.095,.088,.094,c);
      pebble(-.17+s*.04,1.685,-.121,.025,.009,.009,dark);
      pebble(-.17+s*.096,1.645,-.229,.018,.036,.02,c);
    }
    shell([[.84,.183,.127,-.17,-.24],[1.04,.166,.132,-.17,-.24],[1.376,.218,.144,-.17,-.237],[1.465,.19,.104,-.17,-.24],[1.53,.067,.063,-.17,-.238],[1.61,.067,.059,-.17,-.23]],c);
    shell([[1.537,.051,.065,-.17,-.193],[1.639,.096,.099,-.17,-.215],[1.723,.09,.094,-.17,-.223],[1.783,.064,.066,-.17,-.24],[1.803,0,0,-.17,-.24]],c,14);
    pebble(-.17,1.644,-.111,.017,.032,.027,wear);
    pebble(-.17,1.598,-.111,.029,.006,.006,dark);
    tube([[-.17,1.454,-.1],[-.131,1.36,-.069],[-.029,1.232,-.038],[.014,1.21,-.09]],.029,patina);
    block(-.17,.981,-.24,.352,.043,.265,patina);
    beam([-.363,1.409,-.24],[-.472,1.125,-.153],.084,c,.063);
    beam([-.472,1.125,-.153],[-.31,1.264,-.032],.06,c,.042);
    hand(-.298,1.278,-.024,-.64,1);
    beam([.023,1.41,-.24],[.093,1.116,-.126],.082,c,.062);
    beam([.093,1.116,-.126],[.14,.862,.085],.063,c,.037);
    hand(.14,.836,.102,2.8,-1);
    oval(.231,.451,.442,.135,.155,.362,c);
    beam([.231,.467,.661],[.231,.664,.777],.126,c,.088);
    pebble(.231,.699,.801,.106,.106,.118,c);
    pebble(.231,.663,.922,.068,.056,.105,c);
    pebble(.231,.677,1.007,.05,.028,.026,dark);
    for(const s of sides){
      pebble(.231+s*.102,.678,.779,.04,.095,.052,patina,.15*s);
      pebble(.231+s*.047,.725,.893,.012,.01,.012,dark);
      beam([.14,.831,.102],[.231+s*.132,.499,.601],.013,wear);
      beam([.231+s*.132,.499,.601],[.231,.62,.601],.021,patina);
      for(const f of sides){
        const x=.231+s*.088,z=.448+f*.218,b=z+s*f*.127,h=grade(x,b);
        const knee=[x,.212,z-.048*f];
        beam([x,.442,z],knee,f<0?.073:.048,c,.036);
        beam(knee,[x,h+.046,b],.036,c,.022);
        pebble(x,h+.029,b+.026,.032,.029,.059,c);
      }
    }
    tube([[.231,.504,.138],[.246,.417,.003],[.318,.23,-.099],[.421,.212,-.198]],.026,c);
    contact(-.17,-.24,.59,.81,1.803);contact(.231,.496,.37,1.08,.838);
  }else if(id==='perth-fallen-sailors'){
    frame(0,0,-.636);
    const buff=0xc79f69;
    course(-.25,.55,6.95,4.12,granite);
    course(.30,.97,6.63,3.97,buff);
    course(1.27,.17,6.69,4,cream);
    for(const s of sides){
      for(let j=0;j<14;j++){
        const edge=i=>[s*(3.27-1.48*sin(i*PI/28)),1.44+3.06*(1-cos(i*PI/28))];
        const [x,h]=edge(j),[a,y]=edge(j+1);
        for(const z of [-.84,.84])face([[x,h,z],[a,y,z],[a,1.44,z],[x,1.44,z]],buff);
        face([[x,h,-.84],[x,h,.84],[a,y,.84],[a,y,-.84]],cream);
      }
    }
    course(1.44,3.06,3.58,3.58,buff,3.44);
    course(4.5,.23,3.94,3.94,cream);
    for(let j=0;j<23;j++)course(4.73+.38*j,.38,3.36-j*.014,3.36-j*.014,j%3?buff:0xc09a66,3.346-j*.014);
    course(13.47,.25,3.36,3.36,cream);
    course(13.72,.28,3.02,3.02,buff,1.93);
    for(let j=0;j<4;j++){
      frame(0,0,-.636+j*PI/2);
      block(0,12.91,1.592,.61,1.51,.264,buff);
      block(0,11.62,1.731,.122,3.57,.103,bronze);
      block(0,12.34,1.739,1.47,.133,.105,bronze);
      for(let k=0;k<22;k++){
        const t=k*PI/11;
        pebble(.689*sin(t),11.42+.689*cos(t),1.802,.145,.091,.099,patina,-t+.35);
      }
      block(0,3.74,1.783,1.36,.514,.058,granite);
    }
    frame(0,0,-.636);
    contact(0,0,6.95,4.12,1.44);contact(0,0,3.6,3.6,14);
  }else if(id==='perth-claremont'){
    const gold=0xb79671,ashlar=0xccac83,recess=0x846548,graniteBase=0x877f72;
    function trefoil(x,z,h,r){
      beam([x,h,z],[x,h+r*3,z],r*.46,patina);
      for(const s of sides)pebble(x+s*r,h+r*2,z,r*.69,r*.68,r*.65,bronze);
      pebble(x,h+r*3,z,r*.74,r,r*.75,bronze);
    }
    // A cruciform foundation. Keep only the projecting ends of the
    // second run so the two slabs do not flicker over one another.
    for(const s of [0,1]){
      frame(0,0,s*PI/2);
      for(const end of sides){
        block(1.67*end,.058,0,1.42,.32,1.93,graniteBase);
        block(1.56*end,.304,0,1.21,.187,1.51,grey);
      }
    }
    course(-.22,.44,1.93,1.93,graniteBase);
    course(.22,.177,1.51,1.51,grey);
    course(.397,.42,2.28,2.28,graniteBase,2,2);
    course(.817,.132,2.056,2.056,ashlar,1.898,1.898);
    course(.949,3.638,1.88,1.88,gold);
    for(const y of [1.07,3.39,3.56,4.447])course(y,.068,1.964,1.964,ashlar);
    course(4.587,.19,2.05,2.05,ashlar,1.88,1.88);
    // Both axes taper to one point, including the rear elevation.
    course(4.777,3.76,1.88,1.88,gold,.083,.083);
    trefoil(0,0,8.52,.1);
    for(let j=0;j<4;j++){
      frame(0,0,j*PI/2);
      block(0,2.16,.954,.853,1.948,.053,marble);
      for(const s of sides)block(.508*s,2.145,.996,.156,2.204,.174,ashlar);
      for(const y of [1.152,3.187])block(0,y,1.044,1.275,.098,.196,ashlar);
      for(let i=0;i<20;i++)block(0,1.47+.078*i,.982,.452-.048*(i%4),.012,.01,grey);
      for(let i=-2;i<=2;i++){
        const x=i*.276;
        face([[x-.098,3.702,.952],[x+.098,3.702,.952],[x+.098,4.058,.952],[x,4.221,.952],[x-.098,4.058,.952]],recess);
        for(const s of sides)beam([x+.108*s,4.058,.976],[x,4.245,.976],.027,ashlar,.026,5);
      }
      face([[-.907,4.44,.962],[.907,4.44,.962],[0,6.13,.962]],gold);
      for(const s of sides){
        face([[s*.907,4.44,.962],[0,6.13,.962],[0,6.13,.621],[s*.907,4.44,.91]],gold);
        beam([s*.921,4.44,.988],[0,6.13,.988],.059,ashlar,.047,6);
        beam([s*.648,4.613,.989],[0,5.782,.989],.023,recess,.019,5);
      }
      for(let j=-4;j<=4;j++){
        const a=j*.33;
        beam([0,4.667,1],[.353*sin(a),4.667+.356*cos(a),1],.018,recess,.01,5);
      }
      const z=1.789;
      disk(0,z,.397,.456,.39,graniteBase,.34,8);
      block(0,1.167,z,.556,.628,.556,gold);
      block(0,2.852,z,.424,2.789,.424,gold);
      block(0,1.523,z,.568,.093,.566,ashlar);
      block(0,3.483,z,.445,.086,.445,ashlar);
      block(0,4.214,z,.527,.108,.527,ashlar);
      disk(0,z,4.268,2.603,.297,gold,.024,4);
      trefoil(0,z,6.87,.063);
      // Solid faces under each sloping coping, not floating rods.
      for(const s of sides)for(let i=0;i<9;i++){
        const piece=(t,outer)=>[.114*s,outer?3.731-.865*t:3.375-1.116*(1-Math.sqrt(1-t*t)),.92+t*.784];
        face([piece(i/9,0),piece((i+1)/9,0),piece((i+1)/9,1),piece(i/9,1)],gold);
        if(s>0)for(const w of [0,1]){
          const a=piece(i/9,w),b=piece((i+1)/9,w);
          face([a,b,[-a[0],b[1],b[2]],[-a[0],a[1],a[2]]],w?ashlar:recess);
        }
      }
      post(0,z,.36,6.94);
    }
    frame(0,0,0);contact(0,0,2.28,2.28,8.92);
    for(const t of [0,PI/2]){
      contact(0,0,4.76,1.93,.218,t);
      contact(0,0,4.33,1.51,.397,t);
    }
  }else if(id==='perth-north-fremantle'){
    course(-.16,.47,2.54,2.54,grey);
    course(.31,.54,2.17,2.17,cream,1.86);
    course(.85,.44,1.86,1.86,cream,1.41);
    course(1.29,.19,1.49,1.49,grey);
    course(1.48,1.04,1.31,1.31,cream);
    course(2.52,.24,1.56,1.56,cream,1.26);
    course(2.76,.28,1.26,1.26,marble,.93);
    course(3.04,.13,.93,.93,cream);
    for(let j=0;j<4;j++){
      frame(0,0,j*PI/2);
      block(0,1.99,.661,1.002,.88,.038,grey);
      block(0,.622,1.015,.811,.321,.042,grey);
      for(let i=-10;i<10;i++){
        const x=i*.164,h=grade(x,1.64);
        beam([x,h,1.64],[x,.753,1.64],.013,dark,.013,5);
        pebble(x,.756,1.64,.022,.028,.022,dark);
      }
      for(const h of [.104,.687])block(0,h,1.64,3.31,.035,.038,dark);
      contact(0,1.64,3.31,.088,.78);
    }
    frame(0,0,0);
    for(const s of sides){
      const x=s*.113;
      pebble(x,3.235,.066,.069,.067,.149,marble);
      beam([x,3.26,0],[x,3.687,0],.051,cream,.073);
      beam([x,3.687,0],[x*.76,4.104,0],.089,marble,.121);
      beam([s*.224,4.606,0],[s*.275,4.287,.112],.088,marble,.075);
      beam([s*.275,4.287,.112],[.064+s*.055,4.338+.03*s,.243],.071,marble,.052);
      pebble(.064+s*.031,4.338+.03*s,.243,.085,.047,.042,cream);
      block(s*.121,4.505,.151,.123,.124,.033,cream);
      pebble(s*.042-.017,4.922,.098,.023,.008,.01,grey);
    }
    beam([-.237,3.17,-.143],[-.258,3.61,-.129],.094,cream,.072);
    shell([[3.963,.241,.163],[4.285,.194,.134],[4.591,.238,.156],[4.701,.08,.081],[4.81,.071,.071]],marble);
    shell([[4.22,.211,.149],[4.297,.211,.149]],cream);
    beam([.064,3.173,.243],[.064,4.342,.243],.014,grey,.026);
    block(.064,4.157,.243,.07,.39,.065,cream);
    pebble(-.014,4.901,.011,.104,.149,.098,marble,-.153,.17);
    pebble(-.036,4.882,.11,.019,.034,.024,cream);
    pebble(0,5.041,0,.238,.023,.188,marble,-.105);
    pebble(0,5.071,0,.142,.139,.135,marble);
    contact(0,0,2.54,2.54,5.21);
  }else if(id==='perth-may-gibbs'){
    const wood=0x76523c;
    for(let i=0;i<16;i++){
      const t=i*PI/8;
      frame(0,0,t);
      for(let j=0;j<4;j++)block(0,.452,1.21+j*.116,.476+.045*j,.063,.111,wood);
      for(const h of [.516,.919])block(0,h,1.119,.451,.042,.057,dark);
      block(.222,.713,1.119,.034,.414,.048,patina);
      for(const s of sides){
        beam([s*.18,.544,1.117],[s*.027,.896,1.117],.016,dark,.01,5);
        pebble(s*.113,.713,1.117,.043,.105,.012,patina,-s*.5);
      }
      if(i%2===0)beam([0,grade(0,1.43),1.43],[0,.439,1.43],.043,dark);
      contact(0,1.351,.647,.569,.94);
    }
    frame(0,0,.376);
    shell([[.471,.316,.281,0,1.474],[.534,.295,.242,0,1.481],[.66,.116,.108,0,1.348],[.871,.154,.104,0,1.373],[.934,.061,.061,0,1.399]],patina);
    for(let i=-6;i<=6;i++)beam([i*.017,.672,1.428],[.302*sin(i*.229),.486,1.468+.276*cos(i*.229)],.011,bronze,.029,6);
    for(const s of sides){
      beam([s*.061,.489,1.648],[s*.047,.129,1.737],.046,patina,.034);
      pebble(s*.052,.098,1.794,.048,.047,.096,dark);
      beam([.129*s,.854,1.379],[.183*s,.724,1.483],.047,bronze,.052);
      beam([.183*s,.724,1.483],[.13*s,.831,1.632],.039,bronze,.027);
      pebble(s*.126,.835,1.646,.03,.034,.023,wear);
      block(s*.071,.82,1.624,.146,.019,.189,wear,0,.2*s,-.391);
      for(let j=0;j<4;j++)pebble(s*(.098+.013*sin(j)),1.032-.038*j,1.412-.023*j,.042,.064,.051,bronze,.31*s);
      pebble(s*.037,1.037,1.547,.016,.007,.008,dark);
    }
    pebble(0,1.043,1.444,.094,.123,.102,bronze,0,-.31);
    pebble(0,1.113,1.409,.109,.104,.119,patina);
    pebble(0,1.012,1.551,.014,.022,.019,wear);
    pebble(0,.982,1.536,.022,.006,.007,dark);
    post(0,1.649,.326,1.22);
  }else if(id==='perth-migrant-children'){
    frame(0,0,.195);
    // The boy has put his case down. His open right hand hesitates
    // above it, while his left arm reaches behind his sister.
    const green=0x3e5652,suit=0x354b49,cloth=0x486460,lit=0x61756c;
    const shadow=0x283635,hair=0x324341,rub=0x706b58,leather=0x423f3b;
    const edge=(a,b,r=.005,k=lit)=>beam(a,b,r,k,r,5);
    block(-.085,-.057,.039,.982,.179,.658,patina);
    const x=-.158,girl=.142;
    for(const s of sides){
      // Detached heels, wrinkled socks and a bent right knee below the shorts.
      const a=x+s*.086,b=girl+s*.079,f=s<0?-.027:-.127;
      for(const [u,v,h] of [[a,f,.429],[b,.134+s*.031,.327]]){
        pebble(u,.062,v+.036,.047,.035,.103,shadow);
        pebble(u,.082,v+.011,.044,.042,.074,green);
        beam([u,.086,v],[u,h*.48,v-.015],.035,suit,.04,8);
        beam([u,h*.48,v-.015],[u,h-.03,v+.016],.04,green,.052,8);
        disk(u,v+.01,h-.064,.03,.053,suit,.055,9);
        beam([u,h-.04,v+.017],[u,h+.112,v+.042],.043,green,.052,8);
      }
      const q=a-.016*s;
      pebble(q,.505,f+.062,.053,.061,.054,green);
      shell([[.492,.069,.076,q,f+.04],[.505,.074,.08,q,f+.04],[.532,.071,.077,q,f+.04],
        [.657,.077,.082,a,-.066],[.761,.081,.086,a,-.092]],suit,10);
      edge([q,.512,f+.114],[a,.693,.011],.005,green);
    }
    shell([[.66,.156,.103,x,-.086],[.726,.16,.119,x,-.079],[.894,.14,.109,x,-.092],
      [1.057,.158,.116,x,-.085],[1.133,.175,.105,x,-.094],[1.165,.136,.099,x,-.092],[1.201,.057,.063,x,-.081]],suit,16);
    for(const s of sides){
      face([[x,1.011,.052],[x+s*.075,1.141,.019],[x+s*.043,1.19,.015],[x,1.162,.027]],lit);
      face([[x,.995,.05],[x+s*.111,1.121,.018],[x+s*.081,1.135,.025],[x+s*.113,1.163,.006],[x+s*.057,1.192,.009]],cloth);
      edge([x,.997,.052],[x+s*.104,1.117,.021]);
      block(x+s*.104,.824,.009,.082,.042,.025,green,0,s*.06);
      edge([x+s*.064,.806,.022],[x+s*.142,.81,.014],.005,shadow);
    }
    face([[x,1.018,.051],[x-.021,1.09,.051],[x,1.152,.046],[x+.021,1.09,.051]],shadow);
    pebble(x,1.147,.044,.017,.023,.011,suit);
    edge([x,1.00,.05],[x-.012,.663,.024],.005,cloth);
    for(let j=0;j<3;j++)pebble(x+.014,.982-.085*j,.036,.01,.01,.008,rub);
    edge([x+.076,1.038,.026],[x+.141,1.05,.009],.007,lit);
    tube([[-.284,1.094,-.085],[-.342,1.056,-.105],[-.375,.939,-.075],[-.433,.792,.019]],.055,suit,false,8,10);
    tube([[-.038,1.111,-.095],[.067,1.088,-.074],[.211,.989,-.056],[.298,.927,.072]],.054,suit,false,8,11);
    for(let j=0;j<3;j++){
      pebble(-.374-j*.011,.982-.035*j,-.054+j*.014,.059,.015,.052,green,.32-.3*j);
      pebble(.208+j*.024,1.019-.029*j,-.047+j*.026,.051,.012,.052,green,.44);
    }
    beam([-.423,.817,.004],[-.442,.768,.031],.059,green,.054,9);
    pebble(-.46,.721,.049,.032,.071,.03,green,-.362);
    pebble(.297,.889,.116,.045,.031,.062,green);
    for(let j=0;j<4;j++){
      edge([-.48+.004*j,.705,.032+j*.014],[-.499+.003*j,.64+abs(j-1)*.006,.037+j*.015],.009,green);
      edge([.268+.017*j,.889,.145],[.269+.017*j,.854-.004*j,.189],.01,lit);
    }
    pebble(-.438,.713,.073,.014,.035,.013,cloth,-.21);
    // The flutes gather into the high waist. The sleeve heads are puffed
    // above narrow cuffs, and the hands meet on the same curved handle.
    grid(40,6,(u,v)=>{
      const t=tau*u,[h,w,d,r]=[[.347,.207,.145,.011],[.365,.207,.144,.011],[.583,.147,.117,.008],
        [.704,.113,.092,.004],[.794,.135,.088,.002],[.857,.125,.087,.001],[.913,.061,.061,0]][Math.round(6*v)];
      const f=r*cos(t*10+.44*v);
      return [girl+(w+f)*sin(t),h+f*.36,.138+(d+f)*cos(t)];
    },cloth);
    shell([[.683,.121,.101,girl,.139],[.713,.122,.102,girl,.139]],green,18);
    for(const s of sides){
      const a=girl+s*.139,b=girl+s*.047;
      pebble(a,.815,.132,.066,.092,.075,cloth,s*.23);
      for(let j=-1;j<=1;j++)pebble(a+j*.025,.824,.188,.017,.06,.016,green,-.18*j);
      disk(a,.143,.743,.035,.057,suit,.063,10);
      beam([a,.765,.151],[a,.639,.217],.045,green,.034,8);
      pebble(a,.64,.216,.036,.041,.034,green);
      beam([a,.64,.215],[b,.516,.339],.039,green,.025,8);
      pebble(b,.502,.339,.034,.036,.031,lit,.66*s);
      for(let j=-1;j<3;j++)edge([b+.012*j,.503,.358],[b+.011*j-.012*s,.47,.364],.007,lit);
      pebble(girl+s*.054,.87,.216,.056,.036,.021,lit,-s*.3);
    }
    edge([girl,.715,.238],[girl,.874,.225],.005,green);
    for(let j=0;j<3;j++)pebble(girl,.862-.048*j,.233,.009,.01,.009,rub);
    // An alert older brother, a younger child looking down. Different
    // brow slopes, jaw and cheek sections, ear positions and hairlines.
    for(const young of [false,true]){
      const X=young?girl:x,Y=young?1.016:1.298,Z=young?.184:-.06;
      const p=(a,h,b)=>[X+a+(young?.07:-.065)*b,Y+h-(young?.23:.015)*b,Z+b+(young?.23:.015)*h];
      const bud=(a,h,b,w,t,d,c,lean=0)=>oval(...p(a,h,b),w,t,d,c,lean,young?.23:0,7);
      beam([X,Y-.148,Z-.03],[X,Y-.061,Z],.05,green,.047,9);
      const rows=[[-.104,.018,.022,.035],[-.096,.039,.051,.022],[-.069,young?.073:.061,.077,.005],[-.026,young?.085:.076,.09,0],[.014,.083,.086,0],[.046,.085,.09,0],[.098,.066,.072,-.01],[.113,.037,.042,-.008]];
      grid(14,rows.length-1,(u,v)=>{
        const [h,w,d,b]=rows[Math.round(v*(rows.length-1))];
        return p(w*sin(tau*u),h,b+d*cos(tau*u));
      },green);
      for(const s of sides){
        bud(.084*s,-.01,0,.014,.029,.02,cloth,-.26*s);
        bud(.087*s,-.009,.013,.009,.018,.009,suit);
        bud(.047*s,-.029,.065,.025,.019,.009,cloth,.25*s);
        bud(.033*s,.002,.08,.017,.009,.006,shadow,-.099*s);
        bud(.033*s,.001,.084,.013,.005,.004,lit);
        bud(.032*s,young?-.001:.003,.087,.005,.006,.003,shadow);
        edge(p(.012*s,.023,.091),p(.059*s,young?.016:.026,.065),.006,suit);
        edge(p(0,-.055,.087),p(.024*s,-.059,.079),.003,shadow);
      }
      beam(p(0,.022,.084),p(0,-.027,.102),.006,cloth,.011,7);
      bud(0,-.03,.1,.014,.009,.012,cloth);
      bud(0,-.062,.084,.016,.005,.006,lit);
      bud(0,.059,-.024,.095,.085,.105,hair);
      if(young){
        bud(0,-.017,-.062,.104,.095,.075,hair);
        for(const s of sides)for(let j=0;j<3;j++){
          bud(s*.078,.023-.034*j,-.016,.031,.041,.062,hair,s*.364);
          edge(p(s*.058,.061-.033*j,.045),p(s*.096,.039-.033*j,.012),.006,green);
        }
      }
      for(let j=0;j<8;j++){
        const a=(j-3.5)*.022,u=young?-.038:.043,s=a>u?1:-1;
        const h=young?.042+.009*cos(j*1.42):.031+.38*abs(a+.026);
        const f=.084-a*a*6;
        tube([p(u,.134-.003*j,-.018),p(.7*a+.3*u,.117,.047),p(a,h+.017,f),p(a+s*.007,h,f-.009)],.016,hair,false,6,7);
        edge(p(.7*a+.3*u,.12,.062),p(a,h+.02,f+.014),.003,green);
      }
    }
    // Lid lips, paired catches, corner guards, and leather grips.
    for(const [X,Z,Y,t] of [[-.465,.049,.1835,PI/2],[girl,.339,.313,0]]){
      const p=(a,h,b)=>[X+a*cos(t)+b*sin(t),Y+h,Z-a*sin(t)+b*cos(t)];
      block(X,Y,Z,.494,.302,.177,leather,t);
      block(...p(0,.009,.086),.49,.293,.017,patina,t);
      block(...p(0,.151,0),.489,.01,.176,patina,t);
      for(const s of sides){
        block(...p(s*.162,.159,0),.042,.009,.055,green,t);
        block(...p(s*.162,.159,.055),.023,.015,.029,rub,t);
        for(const d of sides){
          block(...p(s*.228,d*.134,.091),.037,.035,.01,green,t);
          block(...p(s*.24,d*.133,0),.016,.031,.181,patina,t);
        }
        block(...p(s*.059,.16,0),.029,.01,.022,green,t);
      }
      tube([p(-.06,.161,0),p(-.043,.184,0),p(0,.189,0),p(.043,.184,0),p(.06,.161,0)],.009,shadow,false,6,9);
    }
    contact(.023,.038,.733,.571,1.442);
    contact(-.465,.049,.2,.499,.371);
    contact(.144,.339,.491,.191,.465);
  }else if(id==='perth-baudin'){
    frame(0,0,1.77);
    course(-.11,1.24,.545,.487,grey);
    for(const [y,h] of [[.752,.302],[1.025,.132]])block(0,y,.251,.481,h,.02,bronze);
    shell([[1.13,.213,.109],[1.398,.321,.139],[1.453,.241,.126],[1.523,.128,.119]],patina);
    for(let j=0;j<6;j++)disk(0,0,1.383+j*.026,.027,.116+.004*sin(j),bronze,.122,13);
    shell([[1.455,.065,.068,0,.054],[1.545,.128,.132,0,.008],[1.693,.131,.123],[1.746,.093,.088]],bronze);
    for(const s of sides){
      face([[s*.104,1.204,.107],[s*.269,1.414,.118],[s*.128,1.573,.023]],bronze);
      face([[s*.13,1.573,.024],[s*.251,1.428,.112],[s*.141,1.398,.126]],wear);
      pebble(s*.132,1.604,0,.022,.052,.029);
      pebble(s*.056,1.647,.118,.058,.018,.024,patina,s*.185);
      pebble(s*.054,1.618,.126,.027,.009,.012,dark);
      pebble(s*.073,1.581,.104,.042,.028,.026);
      for(let j=0;j<3;j++)pebble(s*.116,1.694-.035*j,-.041,.039,.05,.06,patina);
    }
    pebble(0,1.721,-.014,.133,.077,.13,patina);
    for(let j=-3;j<=3;j++)pebble(.033*j,1.736-.005*j*j,.077,.027,.039,.044,patina,.5);
    pebble(0,1.591,.143,.023,.059,.034,bronze);
    pebble(0,1.521,.137,.046,.008,.012,dark);
    pebble(0,1.487,.116,.048,.026,.02,wear);
    contact(0,0,.577,.51,1.798);
  }else if(id==='perth-good-templars'){
    frame(0,0,1.25);
    course(-.085,.481,.94,.94,grey,.859);
    course(.396,.113,.866,.866,0x938d81,.763);
    course(.509,.838,.765,.765,grey);
    course(1.347,.071,.851,.851,0x817c73);
    course(1.418,.094,.791,.791,grey,.55);
    course(1.512,1.529,.418,.418,grey,.254);
    course(3.041,.173,.254,.254,cream,.008);
    const plaque=[[-.249,.557],[.249,.557],[.312,.621],[.312,1.234],[.241,1.303],[-.241,1.303],[-.312,1.234],[-.312,.621]];
    for(const s of sides){
      face(plaque.map(([a,h])=>[a,h,s*.389]),marble);
      for(let i=0;i<15;i++)block(0,1.202-i*.041,s*.392,i%4===0?.269:.441,.006,.004,grey);
      for(let i=0;i<6;i++)block(s*.976,.042,i*.354-.885,.088,.094,.354,cream);
      block(0,.042,s*1.102,2.041,.094,.088,cream);
    }
    contact(0,0,.94,.94,3.214);
  }else if(id==='perth-memory-markers'){
    const silver=0xc6cbd1;
    for(let i=-2;i<=2;i++){
      const a=i*.278;
      frame(4.872*sin(a)*cos(-1.75)+.184*i*i*sin(-1.75),
        -4.872*sin(a)*sin(-1.75)+.184*i*i*cos(-1.75),-1.75+a);
      const h=grade(0,0),edge=(t,v)=>[.159*t+v,h+t,.056*cos(v*6)];
      const profile=[[0,.019],[1.47,.204],[1.512,.184],[1.58,.109],[1.68,.069],[1.773,.091],[1.867,.161],[1.918,.217],[3.5,.221]];
      for(let j=1;j<profile.length;j++){
        const [l,w]=profile[j-1],[r,d]=profile[j];
        for(const s of sides){
          const p=[edge(l,-w),edge(l,w),edge(r,d),edge(r,-d)];
          face(p.map(([x,y,z])=>[x,y,z+s*.019]),silver);
          beam(edge(l,w*s),edge(r,d*s),.019,grey,.019,5);
        }
      }
      beam(edge(0,0),edge(1.22,0),.011,grey);
      for(let k=0;k<26;k++){
        const y=2.012+k*.054;
        for(const s of sides)block(y*.159,y+h,.039+s*.029,.249+.092*cos(i+k),.011,.009,0x92999c);
      }
      post(.192,0,.242,h+3.5);
    }
  }else if(id==='perth-migrants'){
    const stone=0xdac49e,steel=0x9ca2a7;
    frame(0,0,.86);
    disk(0,0,-.18,1.118,4.58,stone,4.58,36);
    disk(0,0,.938,.084,4.67,cream,4.67,36);
    for(const s of sides){
      for(let j=0;j<6;j++)block(0,.084+j*.162,(5.97-j*.293)*s,2.69,.168,.323,grey);
      for(const a of sides)for(let j=0;j<5;j++){
        const t=(.399+j*.248)*a+(s<0?PI:0);
        block(4.577*sin(t),.754,4.577*cos(t),.624,.186,.056,patina,t);
      }
      contact(0,s*5.317,2.75,1.64,1.02);
    }
    for(let j=0;j<4;j++){
      frame(0,0,.86+j*PI/2);
      const arc=t=>[.724+1.364*(1-sin(t*PI/2)),1.022+3.722*(1-cos(t*PI/2))];
      for(let k=0;k<12;k++){
        const [z,y]=arc(k/12),[b,h]=arc((k+1)/12);
        for(const s of sides)face([[s*.492,y,.221],[s*.492,y,z],[s*.492,h,b],[s*.492,h,.221]],stone);
        face([[-.492,y,z],[.492,y,z],[.492,h,b],[-.492,h,b]],cream);
      }
      block(0,1.598,1.554,.727,.392,.074,bronze,0,0,-.391);
    }
    course(4.742,.226,2.28,2.28,stone,2.62);
    course(4.968,.094,2.71,2.71,cream);
    frame(0,0,.86);
    for(let j=0;j<4;j++){
      const t=j*PI/4;
      tube(Array.from({length:32},(_,i)=>[1.54*cos(t)*sin(i*PI/16),6.58+1.54*cos(i*PI/16),1.54*sin(t)*sin(i*PI/16)]),.022,steel,true,6,32);
    }
    for(const h of [-.74,.14,.86]){
      const r=sqrt(1.54**2-h*h);
      tube(Array.from({length:32},(_,i)=>[r*sin(i*PI/16),6.58+h,r*cos(i*PI/16)]),.019,steel,true,5,32);
    }
    disk(0,0,5.062,.171,.787,grey,.787,16);
    for(const [x,z,scale] of [[-.244,-.093,1],[.263,-.103,.94],[.073,.24,.716]]){
      const y=5.233,k=scale;
      for(const s of sides){
        beam([x+s*.092*k,y,z],[x+s*.067*k,y+.729*k,z],.051*k,patina,.071*k,7);
        beam([x+s*.164*k,y+1.203*k,z],[x+s*.223*k,y+.676*k,z+.043],.058*k,bronze,.038*k,7);
      }
      shell([[y+.587*k,.192*k,.117*k,x,z],[y+1.182*k,.181*k,.104*k,x,z],[y+1.267*k,.058*k,.063*k,x,z]],bronze,9);
      if(x>0)disk(x,z,y+.418*k,.378*k,.194*k,patina,.137*k,9);
      pebble(x,y+1.368*k,z,.091*k,.128*k,.097*k,bronze);
      pebble(x,y+1.437*k,z-.023,.099*k,.081*k,.102*k,patina);
      pebble(x,y+1.361*k,z+.091*k,.016,.026,.019,wear);
    }
    block(-.518,5.698,-.064,.174,.399,.419,patina);
    block(-.489,5.933,-.064,.042,.077,.128,bronze);
    post(0,0,4.64,1.022);post(0,0,1.86,5.06);
  }else if(id==='perth-curtin'){
    frame(0,0,-1.43);
    const metal=0x605451;
    course(-.082,1.513,.576,.513,granite,.366,.342);
    block(0,.705,.226,.316,.437,.026,patina,0,0,-.061);
    for(const s of sides){
      face([[0,1.438,.139],[s*.164,1.757,.098],[s*.086,1.782,.117]],bronze);
      beam([s*.031,1.445,.124],[s*.161,1.762,.096],.012,wear,.008,5);
      pebble(s*.111,1.938,-.014,.023,.047,.033,metal);
      pebble(s*.049,1.963,.117,.041,.015,.014,patina,.108*s);
      pebble(s*.048,1.942,.12,.025,.008,.01,dark);
      pebble(s*.094,2.012,-.041,.034,.072,.069,patina);
    }
    shell([[1.431,.179,.126],[1.734,.254,.107],[1.809,.113,.094],[1.879,.082,.09]],metal);
    beam([0,1.45,.133],[0,1.725,.131],.026,patina,.012,6);
    pebble(0,1.745,.131,.023,.029,.015,patina);
    shell([[1.799,.049,.044,0,.068],[1.851,.082,.089,0,.027],[1.966,.112,.126],[2.058,.099,.111],[2.104,.066,.064]],metal,15);
    pebble(0,2.053,-.034,.114,.079,.112,patina);
    for(let i=-2;i<3;i++)pebble(i*.035,2.071,.048,.032,.036,.058,patina,.531);
    pebble(0,1.92,.127,.018,.042,.034,metal);
    pebble(0,1.866,.118,.036,.006,.008,dark);
    pebble(0,1.827,.104,.052,.021,.019,bronze);
    contact(0,0,.576,.513,2.132);
  }else if(id==='perth-guildford'){
    frame(0,0,-.182);
    const rock=0xb09d83;
    course(-.148,.47,3.27,3.27,grey);
    course(.322,.488,2.258,2.258,rock,2.218);
    course(.81,.127,1.83,1.83,cream,1.57);
    course(.937,2.312,1.46,1.46,rock,1.169);
    for(let j=0;j<4;j++){
      frame(0,0,-.182+j*PI/2);
      block(0,2.094,.674,.96,1.818,.039,0xc7b69b,0,0,-.063);
      for(let k=0;k<18;k++)for(const s of sides)block(.212*s,2.807-k*.085,.643+k*.0054,.279+.068*cos(k),.008,.012,grey);
      block(0,.582,1.132,.571,.341,.039,bronze);
    }
    for(let j=0;j<8;j++){
      const y=3.249+j*.66,w=1.168-j*.089;
      course(y,.66,w,w,rock,w-.089);
      for(let i=0;i<4;i++){
        frame(0,0,-.182+i*PI/2);
        for(let k=0;k<5;k++){
          const u=cos(i*79+j*23+k*7);
          pebble((k-2)*w*.176,y+.33+u*.062,w*.46,w*.163,.254+.048*u,.076+.036*u,k%2?rock:0xb8a68c,.27*u);
        }
      }
    }
    course(8.529,.011,.456,.456,grey);
    contact(0,0,3.27,3.27,.322);contact(0,0,2.26,2.26,8.54);
  }else if(id==='perth-jewish-war-memorial'){
    frame(0,0,-.69);
    course(-.07,.208,3.374,3.374,grey);
    course(.138,.181,1.854,1.854,grey);
    course(.319,1.514,1.323,1.323,granite,1.083,1.083);
    course(1.833,.213,1.34,1.34,cream,1.148);
    disk(0,0,2.046,.172,.552,cream,.438,24);
    disk(0,0,2.218,3.927,.384,cream,.29,24);
    disk(0,0,6.145,.139,.337,cream,.412,20);
    course(6.284,.118,.912,.912,cream);
    course(6.402,.065,.819,.819,grey);
    for(let j=0;j<4;j++){
      frame(0,0,-.69+j*PI/2);
      // Name panels sit on the sloping stone. The shallow rows indicate
      // groups of inscriptions. No individual names are inferred.
      block(0,1.13,.608,.808,.984,.033,grey,0,0,-.079);
      for(let n=0;n<12;n++){
        const y=1.491-.061*n;
        block(0,y,.628-.079*(y-1.13),n===0?.33:n%3===0?.517:.592,.012,.006,0x7b7468,0,0,-.079);
      }
      const a=1.594;
      disk(a,a,0,.556,.161,cream,.11,8);
      pebble(a,.548,a,.11,.114,.11,cream);
      tube(Array.from({length:13},(_,k)=>[a*(k/6-1),.492-.231*sin(k*PI/12),a]),.014,dark,false,5,13);
      contact(0,a,a*2,.217,.66);
      tube(Array.from({length:20},(_,k)=>[.335+.131*cos(k*.479)*(1-k/24),6.237+.131*sin(k*.479)*(1-k/24),.428]),.024,cream,false,6,21);
      // Lion heads on the pedestal beneath the column.
      pebble(.45,2.018,.44,.121,.186,.184,cream);
      pebble(.485,2.184,.497,.113,.132,.122,grey);
      pebble(.54,2.166,.58,.079,.05,.076,cream);
      for(const s of sides){
        pebble(.489+.054*s,2.279,.499-.054*s,.04,.042,.035,cream);
        pebble(.544+.034*s,2.21,.553-.034*s,.015,.017,.015,bronze);
      }
    }
    // The fourth corner leaves the frame side-on. Return the six-pointed
    // star to the face of the memorial before adding the globe.
    frame(0,0,-.69);
    pebble(0,6.777,0,.319,.319,.319,0x755948);
    for(const s of sides){
      const p=[[-.133,7.23-.079*s,.01*s],[0,7.23+.157*s,.01*s],[.133,7.23-.079*s,.01*s]];
      for(let j=0;j<3;j++)beam(p[j],p[(j+1)%3],.015,bronze,.015,6);
    }
    contact(0,0,1.854,1.854,7.387);
  }else if(id==='perth-light-horse'){
    frame(0,0,.354);
    const ash=0x87847c;
    for(let j=0;j<4;j++){
      const w=3.86-.497*j,top=.137+j*.183,bottom=j?j*.183-.06:-.34;
      course(bottom,top-bottom,w,w,j%2?grey:ash);
      contact(0,0,w,w,top);
    }
    course(.686,.172,2.17,2.17,ash);
    course(.858,.492,2.119,2.119,grey,1.583,1.583);
    course(1.35,1.187,1.58,1.58,ash);
    course(2.537,.192,1.896,1.896,grey,1.773,1.773);
    course(2.729,.139,1.628,1.628,ash,1.332,1.332);
    course(2.868,1.542,1.331,1.331,grey,1.072,1.072);
    course(4.41,.135,1.274,1.274,ash,1.194,1.194);
    course(4.545,.117,1.131,1.131,grey,.93,.93);
    course(4.662,2.375,.93,.93,grey,.589,.589);
    course(7.037,.149,.589,.589,ash,.017,.017);
    for(let j=0;j<4;j++){
      frame(0,0,.354+PI*j/2);
      block(0,1.944,.803,.951,.906,.049,patina);
      for(let k=0;k<13;k++)block(0,2.26-k*.053,.831,.72-.141*cos(k),.009,.005,wear);
      block(0,3.195,.651,.86,.042,.025,ash,0,0,-.081);
    }
    frame(0,0,.354);
    contact(0,0,2.17,2.17,.858);
    contact(0,0,2.119,2.119,1.35);
    contact(0,0,1.58,1.58,2.537);
    contact(0,0,1.896,1.896,2.729);
    contact(0,0,1.332,1.332,4.545);
    contact(0,0,.93,.93,7.186);
  }else if(id==='perth-prisoners-of-war'){
    frame(0,0,-.45);
    block(0,.022,0,5.93,.116,4.39,grey);
    for(let j=0;j<4;j++){
      for(let i=0;i<9;i++){
        const a=(i-4)*.633,b=-1.54+.066*sin(3*i+j);
        block(a,.21+j*.245,b,.627,.233,.571,i%2?0x857e69:0xa19578,.027*cos(i),.028*sin(j+i));
      }
    }
    for(let j=0;j<6;j++)block(.039*cos(j),.178+.205*j,-.074,.81,.198,.769,j%2?grey:cream,.093*sin(j));
    block(0,1.332,-.075,.792,.242,.694,cream,.128,.064,-.047);
    block(0,.658,.341,.639,.377,.047,patina);
    for(const s of sides){
      for(let i=0;i<3;i++)block(s*2.632,.518,-1.498+i*1.63,.38,.921,.381,0xc49d59);
      block(s*.879,.518,1.762,.382,.921,.382,0xc49d59);
      for(const y of [.437,.806]){
        block(s*2.632,y,.129,.059,.064,3.27,dark);
        block(s*1.753,y,1.764,1.764,.064,.062,dark);
      }
      contact(s*2.632,.128,.414,3.642,1);contact(s*1.753,1.762,2.14,.414,1);
    }
    contact(0,-1.54,5.944,.721,1.096);contact(0,0,.946,.96,1.48);
  }else if(id==='perth-yorkas-nyinning'){
    const buff=0xb69d72,skin=0xd0b586;
    // Short tangents follow the concave face. The relief sits proud of the joints.
    function wall(u){
      const t=u*.098;
      frame(10.2*sin(t),10.2*(1-cos(t)),-t);
    }
    for(let i=-7;i<=7;i++){
      wall(i*.83);
      for(let k=0;k<6;k++)block(0,.134+.349*k,0,.84,.346,.401,(i+k)%3?buff:0xbda67c);
      block(0,2.095,0,.852,.132,.443,0xa88b58);
      contact(0,0,.86,.47,2.161);
    }
    wall(5.642);
    for(const y of [1.106,1.564])block(0,y,.229,.511,.349,.048,wear);
    // Local xy coordinates of head, shoulders, hips, knees, feet and the two gestures.
    const poses=[
      [-5.3,1.43,-.12,1.17,.071,.69,-.13,.388,.11,.124,-.32,.96,.368,1.309],
      [-4.33,1.713,.044,1.463,.12,.814,.253,.498,.23,.12,-.41,1.77,.484,1.63],
      [-3.21,1.05,-.21,.831,.06,.477,-.295,.428,-.16,.106,-.32,.515,.332,.719],
      [-2.201,.85,.03,.656,0,.36,.18,.261,.266,.103,-.254,.741,.202,.54],
      [-1.34,1.737,.017,1.484,-.105,.868,-.114,.491,-.193,.11,-.375,1.342,.32,1.514],
      [-.421,1.524,.161,1.316,.05,.743,.197,.421,.107,.101,-.42,1.194,.449,.77],
      [.882,1.551,.056,1.325,-.117,.731,-.156,.417,-.233,.126,-.465,1.601,.483,1.56],
      [2.106,1.447,.112,1.239,-.093,.72,.213,.41,.076,.103,-.659,1.562,.54,1.127],
      [3.269,1.606,-.11,1.371,.069,.751,-.172,.472,.018,.127,-.532,1.124,.339,.952],
      [4.56,1.018,.094,.821,.014,.512,-.358,.444,-.399,.141,-.469,.641,.274,.506]
    ];
    for(const [u,y,a,b,x,h,k,l,p,q,m,n,r,t] of poses){
      wall(u);
      const ch=y<1;
      const limb=(ax,ay,bx,by,w)=>beam([ax,ay,.254],[bx,by,.263],w,skin,w*.71,6);
      pebble(0,y,.266,ch?.077:.103,ch?.108:.137,.085,skin,a);
      pebble(.012,y+.073,.252,.111,.093,.091,buff);
      pebble(-.018,y-.013,.345,.018,.035,.014,skin);
      limb(0,y-.079,a,b,.069);
      limb(a,b,x,h,ch?.115:.178);
      for(const s of sides){
        const f=s<0?m:r,g=s<0?n:t;
        limb(a+.095*s,b,f,g,.057);
        pebble(f,g,.272,.046,.069,.041,skin,s);
        limb(x+.071*s,h,k+.094*s,l,.096);
        limb(k+.094*s,l,p+.107*s,q,.066);
        pebble(p+.107*s,q,.258,.102,.042,.041,skin);
      }
    }
  }else if(id==='perth-dove-seat'){
    frame(0,0,PI/2);
    const honey=0xc79b60,sand=0xdbb57e;
    // Swept seat section, rounded lip and recessed toe.
    const section=[[-.13,-.25],[.355,-.25],[.36,-.32],[.49,-.32],[.49,.39],[.39,.39],[.35,.27],[-.13,.27],[-.13,-.25]];
    grid(28,8,(u,v)=>{
      const a=(u-.5)*3.42,[y,b]=section[Math.round(8*v)];
      return [a,y,b+.115*a*a];
    },honey);
    for(const s of sides){
      face(section.slice(0,8).map(([y,b])=>[s*1.71,y,b+.336]),honey);
      for(let j=0;j<4;j++){
        const a=s*(.21+j*.43);
        contact(a,.115*a*a,.46,.77,1.55,-a*.23);
      }
      // Broad inner vanes taper to swept tips. Lower layers overlap in front.
      for(let j=0;j<5;j++){
        const span=1.83-.099*j;
        grid(15,8,(u,v)=>{
          const a=.088+u*(span-.088),t=tau*v,k=sqrt(1-u*u);
          return [s*a,.81-.071*j+.228*u+(.512-.11*j)*u*u+.169*k*sin(t),
            -.157+.114*a*a+.015*j+.118*k*cos(t)];
        },j%2?honey:sand);
      }
      for(let i=0;i<5;i++)pebble(s*(.29+i*.106),.817+.048*i,-.017+.009*i,.085,.202,.067,honey,-s*.64);
    }
    oval(0,.82,-.076,.284,.39,.189,sand);
    pebble(-.025,1.218,-.035,.166,.172,.159,sand);
    beam([-.112,1.224,.056],[-.295,1.174,.158],.069,honey,.004,7);
    pebble(-.094,1.263,.101,.021,.02,.009,bronze);
  }else if(id==='perth-victoria-park-cross'){
    frame(0,0,-1.156);
    course(-.13,.345,2.69,2.69,cream);
    course(.218,.514,1.67,1.67,0xdbc8ab);
    for(let k=0;k<4;k++){
      frame(0,0,-1.156+k*PI/2);
      for(const [n,y] of [[22,.238],[14,.755]]){
        for(let j=0;j<n;j++)block((j-(n-1)/2)*.113+.108,y,n*.0565,.109,.066,.222,j%3?0x914835:0xa05543);
      }
      if(k%2===0){
        block(0,.512,.852,.94,.314,.039,dark);
        for(const s of sides)for(const t of sides)pebble(.434*s,.512+t*.122,.874,.016,.016,.008,wear);
        for(let j=-2;j<=2;j++)block(0,.5+j*.044,.874,.704-.083*abs(j),.009,.005,wear);
      }
    }
    frame(0,0,-1.156);
    course(.733,.105,.89,.79,marble,.772,.681);
    course(.838,.178,.766,.68,cream,.404,.353);
    block(0,2.818,0,.397,3.604,.342,0xd3bfa5);
    for(const s of sides)block(.583*s,3.814,0,.772,.392,.34,0xd3bfa5);
    contact(0,0,2.69,2.69,.27);
    contact(0,0,1.74,1.74,4.62);
  }else if(id==='perth-empty-arms'){
    frame(0,0,PI);
    const ash=0x8b8990,slate=0x716f78,light=0x9b989d;
    disk(0,0,-.095,.15,1.81,cream,1.81,10);
    for(const [a,b,r] of [[-.92,.94,.279],[1.03,.79,.274],[-.27,-.54,.43]]){
      disk(a,b,.055,.005,r,dark,r,20);
      disk(a,b,.06,.004,r*.92,0xd8b156,r*.92,18);
      for(let j=0;j<9;j++){
        const t=j*tau/9;
        block(a+.57*r*sin(t),.066,b+.57*r*cos(t),r*.149,.006,r*.416,bronze,t);
      }
      disk(a,b,.064,.004,r*.255,wear,r*.255,9);
    }
    block(.034,.237,.948,.524,.366,.448,ash);
    block(.034,.51,.937,.524,.131,.507,ash,0,0,.669);
    block(.034,.566,.979,.37,.013,.35,slate,0,0,.669);
    contact(.034,.948,.54,.55,.73);
    oval(-1.023,.133,.011,.338,.079,.243,slate);
    for(let j=0;j<4;j++)pebble(-1.04+j*.014,.159+j*.031,.011,.332-.017*j,.05,.204-.008*j,j%2?ash:light,.1*j);
    pebble(-.859,.304,.019,.105,.052,.149,ash,.27);
    contact(-1.02,.018,.688,.518,.37);
    // Back bows towards the raised knees. The two shins and hems overlap in profile.
    shell([[.055,.257,.244,1.121],[.178,.308,.255,1.109],[.384,.192,.193,1.192],[.691,.141,.195,1.176],[.924,.148,.213,1.047],[1.004,.089,.129,.991]],ash,13);
    for(const s of sides){
      const b=.118*s;
      beam([1.131,.203,b],[.766,.637,b],.137,ash,.105,9);
      pebble(.752,.622,b,.119,.126,.101,light);
      beam([.731,.609,b],[.536,.159,b],.094,ash,.057,9);
      pebble(.463,.119,b,.151,.059,.072,light,.159);
      for(let j=0;j<5;j++)pebble(.338+.008*j,.101,b+s*(j-2)*.023,.031,.022,.014,light);
      beam([1.029,.899,s*.18],[.883,.583,s*.245],.086,ash,.067,9);
      pebble(.882,.588,s*.244,.069,.077,.074,ash);
      beam([.883,.585,s*.244],[.706,.896,s*.132],.067,light,.041,8);
      pebble(.725,.938,s*.13,.046,.088,.038,ash,-.23);
      for(let j=0;j<4;j++)beam([.691+.017*j,.946,s*.136],[.726+.019*j,1.034,s*.111],.011,light,.008,5);
      for(let j=0;j<4;j++)pebble(.89+.041*j,.161+.042*j,s*(.18+.029*j),.351-.043*j,.086,.052,j%2?slate:ash,.254+j*.059);
    }
    pebble(.852,1.019,0,.165,.161,.152,slate,.51);
    for(let j=-3;j<=3;j++){
      const u=j*.044;
      beam([.857,1.146-abs(u)*.54,u],[1.12,1.028-abs(u)*.61,u],.034,ash,.055,6);
      beam([1.12,1.028-abs(u)*.61,u],[1.31,.694,u],.055,ash,.02,6);
    }
    contact(.908,0,1.12,.702,1.18);
  }else if(id==='perth-fountain-for-youth'){
    frame(0,0,-.674);
    const clay=[0xb38055,0x946045,0xc69463,0xb98f68];
    function bond(row,a,b,count,d){
      const h=.042+row*.087;
      block(a,h,b,count*.222-.009,.087,d-.009,0x9a8d79);
      const stagger=row%2;
      for(let j=0;j<count+stagger;j++){
        const lo=Math.max(0,j-.5*stagger),hi=Math.min(count,j+1-.5*stagger);
        block(a+(lo+hi-count)*.111,h,b,(hi-lo)*.222-.008,.08,d,clay[(3*row+j)%4]);
      }
    }
    block(0,-.056,0,1.344,.112,.792,grey);
    for(let j=0;j<10;j++)bond(j,0,-.116,6,.56);
    for(let j=0;j<9;j++)bond(j,0,.276,4,.229);
    for(const s of sides)for(let j=10;j<18;j++)bond(j,s*.444,-.183,2,.41);
    for(let j=0;j<16;j++)block((j-7.5)*.087,1.688,-.183,.084,.244,.452,clay[(j*3)%4]);
    block(0,1.217,-.243,.45,.579,.036,wear);
    block(0,1.217,-.22,.324,.535,.018,patina);
    for(let j=-5;j<=5;j++)block(0,1.245+.036*j,-.209,.257-.013*abs(j),.008,.005,grey);
    block(0,.832,.282,.83,.092,.371,dark);
    block(0,.882,.284,.608,.009,.216,grey);
    disk(-.042,.272,.887,.006,.045,patina,.045,9);
    disk(.268,.23,.887,.121,.026,marble,.026,9);
    beam([.268,1.007,.23],[.156,.993,.268],.023,grey,.021,7);
    beam([.156,.993,.268],[.151,.958,.268],.021,marble,.019,7);
    contact(0,0,1.36,.812,1.81);
  }else if(id==='perth-sandakan'){
    frame(0,0,1.24);
    block(0,.036,0,2.481,.339,1.015,0xc6b38f);
    block(0,.231,.014,2.476,.09,1.024,cream);
    for(let j=0;j<6;j++){
      const n=j%2?5:6;
      for(let k=0;k<n;k++)block(((k+.5)/n-.5)*2.354,.405+.257*j,-.082,2.354/n-.006,.252,.413,(k+2*j)%3?0xd1bd96:0xdac8a6);
    }
    block(0,1.874,-.082,2.48,.112,.533,0xe0cba3);
    for(const s of sides){
      block(.704*s,1.056,.152,.588,1.074,.049,bronze);
      block(.704*s,1.056,.18,.555,1.042,.015,dark);
      // Two columns on each roll. Lines indicate relief, not invented names.
      for(const u of sides)for(let j=0;j<(s===1&&u===1?35:34);j++)
        block(.704*s+.133*u,1.501-.026*j,.189,.157+.009*((j*3)%7),.006,.004,wear);
    }
    block(0,1.583,.152,.022,.334,.036,bronze);
    block(0,1.641,.152,.165,.023,.036,bronze);
    for(const y of [.736,1.191]){
      block(0,y,.152,.373,.396,.052,wear);
      block(0,y,.181,.346,.371,.017,patina);
    }
    const outline=[[-.151,.749],[-.084,.762],[-.051,.804],[.02,.823],[.069,.897],[.136,.833],[.079,.788],[.124,.705],[.087,.688],[.041,.586],[-.016,.621],[-.084,.603],[-.089,.667],[-.136,.684],[-.151,.749]];
    for(let j=1;j<outline.length;j++)beam([...outline[j-1],.193],[...outline[j],.193],.005,cream,.005,5);
    beam([.096,.849,.196],[.052,.853,.196],.006,wear,.006,5);
    contact(0,0,2.48,1.04,1.93);
  }else return;
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:id==='perth-spanda'?.33:.39,
    metalness:id==='perth-first-contact'?.62:.06
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
