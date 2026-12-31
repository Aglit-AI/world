import * as T from 'three';
import {carvedStone as sculpture, reliefFinish} from './carvedStone.js';

// Dimensions and profiles reconstructed by eye from the cited City views.
// Local +Z is the study face. Keep base cuts below the local terrain.
export function toronto({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {block:B,beam:R,oval:O,disk:D,contact:C,post:P,face:F,grid:G,grade, tube}=g;
  const {sin,cos,PI,sqrt,abs}=Math, sides=[-1,1], tau=2*PI;
  const dark=0x303033, iron=0x504940, zinc=0xadb4b8, gold=0xc89a49, rust=0x994829,
    bronze=0x665038, green=0x526f62, stone=0xb6afa0, pale=0xdad4c6, grey=0x858483, red=0xc4311e;
  g.frame(0,0,work.yaw??0);
  function foot(a,b,w,d,h,c){
    const bottom=Math.min(grade(a,b)-.14,h-.08);
    B(a,(bottom+h)/2,b,w,h-bottom,d,c);
    C(a,b,w,d,h);
  }
  function slab(points,z,d,c){
    const side=t=>points.map(([a,y])=>[a,y,z+t*d/2]);
    const a=side(-1),b=side(1);
    F(a,c);F(b.slice().reverse(),c);
    a.forEach((v,i)=>{const j=(i+1)%a.length;F([v,a[j],b[j],b[i]],c)});
  }
  function chain(ps,r,c,n=7){
    for(let j=1;j<ps.length;j++)R(ps[j-1],ps[j],r,c,r,n);
  }
  switch(id){
    case 'toronto-three-disks':{
      for(let j=-1;j<=1;j++){
        const a=j*.77,y=2.35+j*1.56;
        R([a,y,-.17],[a,y,.17],.89,0xd3a129,.89,40);
        for(const s of sides)R([a,y,s*.17],[a,y,s*.182],.878,0xffcf36,.878,40);
      }
      foot(-.77,0,.44,.29,.1,iron);C(-.45,0,1.87,.42,2.7);
      break;
    }
    case 'toronto-novembers-pyramid':{
      foot(.27,0,.81,.85,1.12,dark);
      for(const [j,w,t] of [[0,2.75,1.43],[1,4.1,0],[2,2.33,1.32],[3,1.12,.18]]){
        B(0,1.46+j*.79,0,w,.72,.88,j%2?0x545347:0x454539,t);
        if(j<3)B(0,1.86+j*.79,0,.63,.1,.65,dark);
        for(const s of sides)B(s*(w/2-.04)*cos(t),1.46+j*.79,-s*(w/2-.04)*sin(t),.03,.68,.89,iron,t);
      }
      C(0,0,4.1,.88,2.61,0,1.89);C(0,0,1,2.8,1.83,0,1.09);
      break;
    }
    case 'toronto-no-shoes':{
      function girder(p,q,c){
        const [a,y,b]=p,[u,v,w]=q,l=Math.hypot(a-u,y-v,b-w),t=Math.atan2(u-a,w-b),f=Math.acos((v-y)/l);
        for(const s of [-1,0,1])B((a+u)/2+s*.139*cos(t),(v+y)/2,(w+b)/2-s*.139*sin(t),s?.035:.27,l,s?.29:.036,c,t,0,f);
      }
      const hub=[-.8,1.92,.55];
      for(const [a,b] of [[-3.4,1],[2.4,1.35],[1.7,-1.7],[-1,.45]]){
        const p=[a,grade(a,b)-.1,b];
        girder(p,hub,red);P(a,b,.3,.6);
        if(b<0)girder(p,[.15,7.35,0],red);
      }
      girder(hub,[.13,8,0],red);girder([-.9,6.45,0],[3.35,5.35,0],grey);
      girder([-.7,6.4,0],[-1.65,4.68,.4],iron);
      girder(hub,[2.8,2.15,.46],grey);
      for(const a of [-2,2.65])R([a<0?-.75:2.8,a<0?6.45:5.5,0],[a,2,.5],.017,iron);
      C(-.6,.45,.88,.73,4);C(-.5,.94,5.85,.42,1.7,-.06);
      break;
    }
    case 'toronto-archer':{
      D(0,0,-.13,.58,1.51,stone,1.51,48);P(0,0,1.54,.45);
      function horn(ps,c){
        G(ps.length-1,24,(u,v)=>{
          const [a,y,b,w,h,d,t]=ps[Math.round(u*(ps.length-1))],l=cos(v*tau);
          return [a+w*l*cos(t)-h*l*sin(t),y+w*l*sin(t)+h*l*cos(t),b+d*sin(v*tau)];
        },c);
      }
      horn([[-.37,.42,0,.32,0,.38,0],[-.84,.87,0,.47,0,.61,.4],[-1.07,1.52,0,.61,0,.83,.14],[-1,2.09,0,.67,0,.75,-.3],[-.68,2.58,0,.42,0,.5,-.55],[-.4,2.85,0,.13,0,.19,-.62],[-.31,3,0,0,0,0,0]],0x444c48);
      horn([[.41,.41,0,.35,0,.35,0],[.86,1,0,.32,0,.49,-.37],[1.1,1.54,0,.46,0,.67,.1],[1.02,2.05,0,.76,0,.82,.27],[.68,2.34,0,.5,0,.62,.3],[.61,2.95,0,.21,0,.26,.1],[.61,3,0,0,0,0,0]],0x465451);
      R([.8,2.04,0],[-.23,2.14,0],.51,0x465451,.09,18);
      O(0,.71,-.24,.91,.25,.5,0x414b45);C(0,0,3.25,1.45,2.46,0,.45);
      break;
    }
    case 'toronto-canoe-calipers':{
      G(32,16,(u,v)=>{const a=u*2-1,k=1-a*a;return [3*a,4.6+.41*a**6-.77*k*sin(PI*v),k*.72*cos(PI*v)]},bronze);
      for(const s of sides){
       const p=[-2.74,grade(-2.74,s*.18),s*.18];P(p[0],p[2],.35,1);
       tube([p,[-2,1.35,s*.18],[-1.45,2.2,s*.67],[-1,4.5,s*.94],[-.38,5.43,s*.44],[-.22,5.49,0]],.114,rust,false,9,26);
       R(p,[.12,2.7,s*.48],.17,rust,.055);R([-2.13,1.26,-.39],[-2.13,1.26,.39],.24,iron);
      }
      C(-1.82,0,1.95,1.65,2.4);
      break;
    }
    case 'toronto-sundial-folly':{
      for(const s of sides){
        for(const b of sides)G(18,24,(u,v)=>{
          const a=u*PI/2,t=v*PI;
          return [s*(.34+2*sin(a)),2.05+b*(.024+2*cos(a)*sin(t)),2*cos(a)*cos(t)];
        },s<0?0x999696:0xc6c4be);
        R([s*.34,2.05,0],[s*.36,2.05,0],2,iron,2,40);
      }
      R([-.29,.12,-1.7],[-.29,3.91,1.21],.055,bronze);
      P(0,0,2.27,3.4);
      break;
    }
    case 'toronto-woodpecker-column':{
      D(0,0,-.17,8.17,.27,0x32233b,.23,24);P(0,0,.28,8);
      // Keep the projecting bird solid only at its height on the shaft.
      P(-.28,.25,.117,4.2,3.75);P(-.37,.25,.12,4.34,4.12);
      for(let j=0;j<31;j++)for(let k=0;k<8;k++){
       const t=k*PI/4+j*.08,r=.27-.00123*j;
       R([r*.96*sin(t),.3+j*.24,r*.96*cos(t)],[(r+.007)*sin(t),.3+j*.24,(r+.007)*cos(t)],.025,j%4?dark:gold,.025,6);
      }
      O(-.28,4,.25,.117,.28,.107,dark,.24);O(-.37,4.23,.25,.13,.11,.11,pale);
      R([-.37,4.29,.25],[-.23,4.36,.25],.087,red,.005);
      R([-.46,4.23,.25],[-.64,4.26,.25],.036,iron,0);
      O(-.386,4.255,.35,.02,.02,.02,dark,0,0,6);
      R([-.28,4,.25],[-.19,3.52,.26],.089,dark,.019);
      O(-.3,4,.33,.086,.2,.04,iron,.23);
      break;
    }
    case 'toronto-tropos':{
      for(const s of sides){
       const xs=s<0?[-.65,-1.02,-.88,-.39,-.87,-.52]:[.84,.47,.88,.61,1.02,.61];
       let prev;
       xs.forEach((a,j)=>{
         const y=j?j*(s<0?1.32:1.09):grade(a,0)-.1,t=j*.97*s;
         const ring=[0,1,2,3].map(k=>[a+.48*cos(t+k*PI/2),y+.16*sin(k*PI/2),.48*sin(t+k*PI/2)]);
         if(prev)ring.forEach((p,k)=>{const m=(k+1)%4;F([prev[k],prev[m],ring[m],p],[gold,0xf2d686,bronze,0xd5b161][k])});
         if(j===5)F(ring,gold);prev=ring;
       });
       C(.78*s,0,1.05,.97,5.4);
      }
      break;
    }
    // Small relief features and tapered architectural members.
    function inscription(a,y,b,w,h,n,c=iron){
      for(let j=0;j<n;j++)for(let k=0;k<5;k++){
        const l=.11+.07*cos(k*17+j);
        B(a+(k-2)*w/5,y+h*(.5-(j+.5)/n),b,w*l,h/n*.28,.012,c);
      }
    }
    function taper(y,h,w,d,u,v,c){
      for(const s of sides){
        F([[-w,y,s*d],[w,y,s*d],[u,y+h,s*v],[-u,y+h,s*v]],c);
        F([[s*w,y,-d],[s*w,y,d],[s*u,y+h,v],[s*u,y+h,-v]],c);
      }
      B(0,y+h,0,u*2,.018,v*2,c);
    }
    function bust(y,c,female){
      const k=female?.89:1;
      O(0,y+.1,0,.34*k,.14,.18,c);O(0,y+.26,0,.13,.2,.12,c);
      O(0,y+.47,0,.158*k,.212,.168,c);
      O(0,y+.4,.058,.134*k,.142,.133,c);
      O(0,y+.58,-.039,.17*k,.131,.167,iron,0,-.23);
      for(const s of sides){
        O(s*.145*k,y+.44,0,.028,.05,.03,c,0,0,8);
        O(s*.057,y+.478,.16,.046,.015,.02,c,s*.12,0,8);
        O(s*.058,y+.454,.167,.028,.009,.009,dark,0,0,7);
        if(female)O(s*.134,y+.454,-.04,.047,.157,.117,iron,-s*.17,0,9);
      }
      R([0,y+.404,.204],[0,y+.49,.16],.027,c,.01,7);
      O(0,y+.35,.184,.042,.006,.009,dark,0,0,8);
      if(female)O(0,y+.418,-.17,.108,.117,.078,iron);
      else O(0,y+.355,.157,.083,.024,.025,iron);
    }
    case 'toronto-forest-hill':{
      foot(0,0,3.6,2,.22,grey);B(0,2.1,0,2.54,3.8,.89,stone);
      B(0,4,0,2.73,.16,1.03,grey);
      B(0,2.35,.48,.085,1.7,.084,pale);B(0,2.84,.48,.87,.095,.085,pale);
      inscription(0,1.04,.45,1.45,.27,4,grey);C(0,0,2.57,.92,4);
      break;
    }
    case 'toronto-katyn':{
      foot(0,0,4.3,1.3,.2,grey);
      const edge=[0,.21,-.04,.19,-.24,-.14,-.4,-.25];
      for(const s of sides)for(let j=0;j<7;j++){
       const y=.2+j*.68,u=edge[j]+s*.083,v=edge[j+1]+s*.083;
       slab([[2*s,y],[u,y],[v,y+.68],[2*s,y+.68]],0,.85,s<0?0x484a4b:0x525354);
      }
      inscription(.99,.74,.431,1,.36,5,grey);C(0,0,4,.86,5);
      break;
    }
    case 'toronto-passage':{
      for(const s of sides)foot(1.85*s,0,.43,.64,1.82,rust);
      for(let j=-10;j<=10;j++){
       const u=j/10,a=u*5.12,k=1-u*u,y=1.62+.43*u*u;
       for(const s of sides)chain([[a,y,0],[a+.31*u,y+.32*k,s*.61*k],[a+.9*u,y+.68+1.41*k,s*1.27*k]],.078,0x84401e);
       if(j<10)R([a,y,0],[a+.512,1.62+.43*(u+.1)**2,0],.15,iron);
      }
      C(0,0,10.2,.68,2.1,0,1.49);
      break;
    }
    case 'toronto-gzowski':{
      foot(0,0,6,2.6,.22,grey);
      for(const s of sides){
       slab([[s*.84,.2],[s*2.96,.2],[s*1.87,6.2],[s*.47,6.2]],0,1.64,stone);
       // Sample each sloping pier halfway up each metre of stone.
       for(let j=0;j<6;j++){
        const t=(j+.5)/6,inner=.84-.37*t,outer=2.96-1.09*t;
        C(s*(inner+outer)/2,0,outer-inner,1.64,1.2+j,0,.2+j);
       }
      }
      B(0,5.12,0,1.23,2.16,1.64,stone);D(0,0,6.17,1.83,.36,green,0,8);
      C(0,0,1.23,1.64,6.2,0,4.04);
      for(let j=0;j<3;j++)P(0,0,.3-.12*j,6.78+.61*j,6.17+.61*j);
      for(let j=-2;j<=2;j++){O(j*.52,5.57,.91,.18,.26,.24,bronze);B(j*.52,5.36,.94,.38,.1,.44,iron)}
      B(0,.95,0,.67,1.52,.63,grey);bust(1.73,bronze,false);P(0,0,.4,2.4);
      break;
    }
    case 'toronto-mirrors':{
      for(const [a,b,y,t] of [[-.63,.24,1.14,.1],[.82,.17,1.31,.53],[0,-.8,1.9,3.54],[-1,-.2,1.9,-1.4]]){
       const pink=0xc12770,p=l=>[a+l*sin(t),y,b+l*cos(t)];
       foot(a,b,.73,.52,.11,pink);B(a,y/2,b,.111,y,.12,pink);P(a,b,.51,y+.42);
       R(p(-.32),p(.67),.17,pale,.52,18);R(p(.67),p(.74),.52,bronze,.53,18);
       R(p(.74),p(.75),.45,dark,.45,18);R(p(-.48),p(-.32),.12,pink,.16);
      }
      break;
    }
    case 'toronto-east-york':{
      foot(0,0,5,2,.16,grey);B(0,.25,0,3.58,.2,1.4,pale);
      B(0,2,0,2.65,3.5,.85,stone);C(0,0,2.65,.91,3.76);
      R([0,3,.42],[0,3,.49],.42,pale,.4,30);R([0,3,.49],[0,3,.5],.31,grey,.31,24);
      for(let j=0;j<12;j++)B(.35*sin(j*PI/6),3+.35*cos(j*PI/6),.51,.04,.08,.018,stone,0,-j*PI/6);
      inscription(0,1.64,.432,2.17,1.42,9,grey);
      break;
    }
    case 'toronto-highlanders':{
      foot(0,0,5,4,.32,grey);B(0,.55,0,4.2,.5,3.45,stone);C(0,0,4.2,3.45,.8);
      taper(.8,8.5,1.56,1.32,.94,.9,pale);C(0,0,3.13,2.7,9);
      for(let j=-1;j<=1;j++)for(const s of sides){
       B(.68*j,9,s*.91,.39,2.36-abs(j)*.51,.38,stone);
       R([.68*j,10.16-abs(j)*.25,s*.91],[.68*j,10.5-abs(j)*.25,s*.91],.24,stone,0,4);
      }
      B(0,3.1,1.23,.68,.95,.15,bronze);inscription(0,3.12,1.31,.55,.75,7,gold);
      break;
    }
    case 'toronto-lion':{
      foot(0,.35,4.4,4.3,.3,stone);taper(.3,2.7,1.62,1.35,1.17,1,pale);
      for(const [y,h,r,t] of [[3,.28,1.4,1.3],[3.28,6.17,1.04,.77],[9.45,.38,.79,1.1],[9.83,.7,1.06,.82],[10.53,.47,.72,.32]])D(0,0,y,h,r,0xdec998,t,12);
      P(0,0,1.66,10);O(0,1.05,1.47,.68,.85,.61,stone);
      for(const s of sides){O(.36*s,.91,1.84,.16,.62,.19,pale);O(.36*s,.46,2,.21,.13,.33,pale);O(.3*s,2.21,1.76,.14,.16,.11,pale)}
      for(let j=0;j<13;j++)O(.42*cos(j*.49),1.88+.51*sin(j*.49),1.68,.18,.31,.23,stone,j*.49,0,8);
      O(0,1.97,1.88,.39,.42,.39,pale);O(0,1.86,2.19,.26,.17,.21,stone);
      for(const s of sides)O(s*.17,2.07,2.213,.057,.036,.052,iron,0,0,7);
      O(0,1.95,2.37,.098,.057,.033,grey);C(0,1.76,1.38,1.21,2.4);
      break;
    }
    case 'toronto-pylon':{
      D(0,0,-.2,.48,1.43,pale,1.43,28);P(0,0,1.43,.28);
      for(let j=0;j<3;j++){
       const a=j*tau/3;B(.35*sin(a),4.47,.35*cos(a),.19,8.25,.92,stone,a,0,.034);
       B(.68*sin(a),4.52,.68*cos(a),.22,8.5,.12,pale,a);
      }
      for(let j=0;j<26;j++){
       const t=j*2.4,y=6+.36*sin(j*4);
       R([0,6,0],[1.22*sin(t),y,.99*cos(t)],.23,bronze,.083,6);
      }
      P(0,0,.89,8.7);
      break;
    }
    case 'toronto-vessel':{
      // Ilan Sandler, 5.7 m incl. the lip. Compress the steel winding
      // into spaced hoops on continuous ribs, with a clear open interior.
      const profile=[[.12,.55],[.43,.91],[1.09,1.22],[1.74,1.17],[2.64,.68],[3.45,.50],[4.40,.67],[5.55,1.15]];
      const warp=(a,y)=>.11*cos(a)*(y/5.55)**6;
      for(let i=0;i+1<profile.length;i++){
        const [ya,ra]=profile[i],[yb,rb]=profile[i+1];
        const rows=Math.round((yb-ya)/.14);
        for(let j=0;j<rows;j++){
          const t=j/rows,y=ya+t*(yb-ya),r=ra+t*(rb-ra);
          G(20,3,(u,v)=>[(r+.036*cos(tau*v))*sin(u*tau),y+.036*sin(tau*v)+warp(u*tau,y),(r+.036*cos(tau*v))*cos(u*tau)],j%3===0?0xb1b1ae:0x92989b);
        }
      }
      for(let i=0;i<10;i++){
        const a=tau*i/10;
        G(7,3,(u,v)=>{
          const [y,r]=profile[Math.round(u*7)],d=r-.022+.018*cos(v*tau);
          return [d*sin(a)+.018*sin(v*tau)*cos(a),y+warp(a,y),d*cos(a)-.018*sin(v*tau)*sin(a)];
        },0x82888c);
      }
      G(28,4,(u,v)=>[(1.15+.04*cos(tau*v))*sin(u*tau),5.55+.04*sin(tau*v)+.11*cos(tau*u),(1.15+.04*cos(tau*v))*cos(u*tau)],zinc);
      tube([[-.46,3.45,0],[-1.04,3.65,0],[-1.68,3.52,0],[-1.91,2.92,0],[-1.7,2.12,0],[-1.13,1.47,0]],.101,zinc,false,6,14);
      D(0,0,-.13,.285,.58,grey);P(0,0,1.26,5.7);
      C(-1.54,0,.92,.24,3.78,0,1.37);
      break;
    }
    case 'toronto-sefton':{
      foot(0,0,3.5,2.1,.23,grey);
      for(let j=-4;j<=4;j++)for(let k=-1;k<=1;k++){
       const h=3.31+.53*cos(j*3.7+k*5),a=j*.34,b=k*.48+.11*sin(j);
       B(a,.23+h/2,b,.29,h,.42,k?0x754c3d:iron);
       B(a,.22+h,b,j===0?.286:.29,.18,.41,rust,0,j*.22);
       B(a,.31+h,b,.04,.53,.25,iron);
      }
      C(0,0,3.1,1.63,3.6);
      break;
    }
    case 'toronto-sibelius':{
      foot(0,0,.75,.72,1.91,0x2e2b2c);bust(1.91,green,false);
      inscription(0,1.38,.37,.53,.31,3,pale);inscription(0,.33,.37,.55,.42,8,grey);
      break;
    }
    case 'toronto-loring':{
      foot(0,0,.75,.68,.13,grey);B(0,.81,0,.64,1.36,.57,stone);
      B(0,1.53,0,.72,.12,.65,pale);C(0,0,.74,.65,1.6);
      g.frame(0,0,work.yaw-.34);bust(1.6,0x51504d,true);
      for(const s of sides)O(.125*s,1.71,.139,.057,.159,.037,green,-s*.71,0,10);
      break;
    }
    case 'toronto-cloud-sensor':{
      for(const [a,y,w,d,t] of [[-.18,.51,1.3,1.15,.08],[.1,1.71,.84,.85,-.07],[.35,2.9,.49,.51,.08]]){
       B(a,y,0,w,1.29,d,stone,.12,t);
       for(let j=0;j<15;j++)B(a+(.5-j/14)*t,y-.53+j*.075,d*.48,w*.85,.017,.042,grey,.12,t);
      }
      D(.4,0,3.45,2.35,.093,zinc,.055,12);
      for(let i=0;i<28;i++)D(.4,0,3.51+i*.08,.023,.097,grey,.097,10);
      C(0,0,1.64,1.21,3.5);
      break;
    }
    case 'toronto-eruption':{
      foot(0,0,3.8,3.8,.17,grey);
      for(let j=0;j<4;j++){
       g.frame(0,0,work.yaw+j*PI/2);
       B(.51,1.57,.51,.91,2.88-j*.09,.91,0xb9b9bd);
       for(let k=0;k<17;k++)B(.51,.25+k*.154,.975,.88,.063,.05+.032*cos(k),zinc);
       slab([[.45,.17],[1.79,.17],[.82,1.32],[.45,1.42]],0,.35,stone);
       C(1.2,0,1.22,.37,1.18);
      }
      C(0,0,2,2,3);
      break;
    }
    case 'toronto-natural-development':{
      foot(0,1.65,.73,.73,grade(0,1.65)+.73,0x946a55);
      for(const s of sides){
       foot(.65*s,0,.55,1.43,.53,grey);foot(0,s*.55,.76,.33,.53,stone);
      }
      B(0,.37,0,.73,.19,.73,0xab7962);
      foot(0,-1.62,1.75,1.28,grade(0,-1.62)+.71,stone);
      for(let j=-4;j<=4;j++)B(j*.17,.7+grade(0,-1.62),-1.62,.17,.06+.04*cos(j),1.19,grey,0,j*.04);
      break;
    }
    case 'toronto-ode-sun':{
      for(let j=0;j<3;j++){
       const a=.67*sin(j*tau/3),b=-.67*cos(j*tau/3),y=grade(a,b)-.12;
       D(a,b,y,3.22-y,.159,grey,.112,14);P(a,b,.16,3.24);
       for(let k=0;k<22;k++)D(a,b,.13+k*.138,.038,.163-.002*k,stone,.15-.002*k,12);
      }
      const rim=[[.145,3.21],[.87,3.21],[.87,3.65],[.145,3.65],[.145,3.21]];
      G(40,4,(u,v)=>{const [r,y]=rim[v*4];return [r*sin(tau*u),y,r*cos(tau*u)]},grey);
      break;
    }
    case 'toronto-quiet-water':{
      slab([[-1.73,-.13],[1.36,-.13],[1.84,.61],[-1.24,.55]],0,.71,grey);
      for(const s of sides)B(0,.722,s*.31,4.7,.46,.38,stone);
      B(0,.62,0,4.7,.21,.27,grey);
      for(let j=-12;j<=12;j++)B(j*.17,.73,.5,.032,.42,.011,j%3?0xaba799:grey,0,.095*sin(j));
      C(0,0,4.7,1,.96);
      break;
    }
    case 'toronto-reaching-cloud':{
      taper(-.15,5.67,.56,.56,.27,.27,0x703921);
      // Follow the square taper, then the dense core of the radial branches.
      for(let j=0;j<6;j++){
       const w=1.12-.58*(j+.5)/6;
       C(0,0,w,w,-.15+.945*(j+1),0,j?-.15+.945*j:-Infinity);
      }
      P(0,0,.72,5.2,4.82);
      P(0,0,1.12,5.65,5.2);
      P(0,0,1.3,6.43,5.65);
      P(0,0,1.12,6.88,6.43);
      P(0,0,.72,7.26,6.88);
      for(let j=0;j<39;j++){
       const t=j*2.4,h=2*(j+.5)/39-1,k=sqrt(1-h*h);
       const p=[1.27*k*cos(t),6.04+1.22*h,1.27*k*sin(t)];
       R([0,5.8,0],p,.052,zinc,.057,5);
       for(let i=0;i<3;i++)R(p,[p[0]+.52*cos(t+i*2),p[1]+.51*sin(i*2+j),p[2]+.45*sin(t+i*2)],.062,i?pale:zinc,.043,5);
      }
      break;
    }
    case 'toronto-magri-stecchi':{
      for(const s of sides){
       const bottom=Math.min(grade(1.3*s,0)-.14,1.78);
       B(1.3*s,(bottom+1.86)/2,0,2,1.86-bottom,.66,stone);
       for(const k of sides)B(1.3*s+k*.618,2.07,0,.764,.42,.66,pale);
       B(1.3*s,2.53,0,2,.5,.66,stone);C(1.3*s,0,2,.66,3.34);
      }
      B(0,3.06,0,4.6,.56,.68,pale);
      // Bridge the pier contacts only at the height of the lintel.
      C(0,0,.6,.68,3.34,0,2.78);
      D(0,.66,-.11,.24,1.01,iron,1,28);D(0,.66,.13,1.39,.109,bronze,.109,12);
      R([0,1.5,.66],[.53,1.3,.66],.055,iron);P(0,.66,.97,1.52);
      break;
    }
    case 'toronto-city-hall-sundial':{
      D(0,0,-.1,.72,.22,grey,.15);P(0,0,.82,2.21);
      for(const [t,r,b,w] of [[0,.82,0,.04],[1.12,.85,0,.03],[-.81,.84,0,.024],[.48,.31,.78,.067],[.48,.31,-.78,.067]]){
       G(40,6,(u,v)=>{
       const a=(r+w*cos(v*tau))*sin(u*tau),y=b+w*sin(v*tau);
       return [a*cos(t)-y*sin(t),1.44+a*sin(t)+y*cos(t),(r+w*cos(v*tau))*cos(u*tau)];
       },green);
      }
      R([.42,.61,0],[-.42,2.27,0],.019,bronze);
      for(const s of sides)tube([[0,.6,0],[s*.76,1.1,0],[s*.63,2,0],[0,2.27,0]],.028,green,false,6,18);
      break;
    }
    case 'toronto-time-track':{
      O(0,-.12,0,.95,.45,.88,0xa77d65,0,0,24);P(0,0,.94,.4);
      for(let j=0;j<5;j++){
       g.frame(0,0,work.yaw+j*1.24);
       O(0,.285,.46,.13+.035*cos(j),.091,.298,green,0,.21,10);
       R([0,.369,.14],[0,.316,.76],.015,bronze,.007);
       for(let k=0;k<4;k++)for(const s of sides)R([0,.38-k*.009,.29+.074*k],[s*.106,.34,.39+.074*k],.009,stone,.004,5);
      }
      O(.24,.36,-.3,.19,.139,.17,green);
      break;
    }
    case 'toronto-bell':{
      foot(0,0,1,1,.12,dark);
      for(let j=0;j<6;j++)B(0,.235+j*.239,0,1.07,.222,1.07,stone);
      C(0,0,1.1,1.1,1.6);tube([[-.42,1.54,0],[-.39,2.21,0],[0,2.46,0],[.39,2.21,0],[.42,1.54,0]],.042,iron,false,8,18);
      D(0,0,1.7,.12,.34,bronze,.24);D(0,0,1.82,.39,.24,bronze,.17);O(0,2.2,0,.17,.14,.17,bronze);
      D(0,0,2.29,.17,.044,iron);O(0,1.69,0,.057,.085,.057,dark);
      break;
    }
    case 'toronto-approaching-red':{
      for(const s of sides){
       const point=(u,v,r)=>[s*(.91+2.15*cos(3.84*u-.71)+.56*v),-.1+v*(2.76+.39*cos(5*u)),s*(r*sin(3.84*u-.71)-.21)];
       for(const r of [1.12,1.2])G(30,2,(u,v)=>point(u,v,r),r>1.15?0xcd172d:0xa60820);
       G(30,1,(u,v)=>point(u,1,1.12+.08*v),red);
       for(let j=0;j<12;j++){const [a,,b]=point(j/12,0,1.16);P(a,b,.34,2.76)}
      }
      break;
    }
    case 'toronto-pi':{
      const patina=0x48454b;
      // Bury only the bottom rim and its cap, preserving the sculpted profile.
      const baseY=y=>y===.02?-.08:y;
      for(const [l,h,start,end] of [[.02,.93,-PI,PI],[.93,1.8,-PI,0]]){
       G(36,12,(u,v)=>{
        const t=start+u*(end-start),y=l+v*(h-l),w=.81-.22*(1-Math.min(y/.62,1));
        return [w*sin(t),baseY(y),.64*cos(t)+.11*Math.exp(-((y-.29)**2)*18)];
       },patina);
       for(const y of [l,h])G(32,1,(u,v)=>[v*(y<.1?.59:.81)*sin(start+u*(end-start)),baseY(y),v*.67*cos(start+u*(end-start))],patina);
      }
      B(-.022,1.36,0,.045,.87,1.28,patina);
      O(-.345,1.37,.579,.226,.139,.091,dark);O(-.345,1.37,.64,.14,.109,.077,iron);
      O(-.344,1.37,.708,.068,.074,.024,dark);
      for(const s of sides)tube([[-.56,1.38,.57],[-.35,1.37+s*.121,.71],[-.13,1.37,.66]],.034,patina);
      O(-.36,1.58,.56,.341,.079,.127,iron,.11);
      slab([[-.179,.9],[0,.868],[0,1.49],[-.066,1.42]],.719,.285,patina);
      for(const s of sides)O(.15*s,.56,.722,.19,.059,.076,patina,-.12*s);
      O(0,.439,.742,.293,.07,.08,patina);O(0,.157,.633,.38,.135,.183,iron);P(0,0,.83,1.8);
      break;
    }
    case 'toronto-red-orange-green':{
      D(0,0,-.18,4.18,.15,zinc,.074,12);P(0,0,.2,4);
      for(let j=0;j<20;j++){
       const a=tau*j/20,p=[1.05*cos(a),2.74+sin(a),0];
       R([0,2.32+.035*j,0],p,.051,grey,.028,6);
       for(const s of sides)O(p[0]+s*.094,p[1],s*.117,.31,.15,.038,j%3?pale:zinc,a+s*.41,0,8);
      }
      B(0,2.6,.24,.063,2.54,.087,zinc);C(0,0,2.49,.42,3.9,0,1.44);
      break;
    }
    case 'toronto-snowman':{
      for(const [y,r] of [[.67,.94],[2,.658],[3,.435]]){
       O(0,y,0,r,r,r,0x26242b,0,0,20);
       for(let j=0;j<18;j++){
       const t=j*2.4,v=1-j/9,k=sqrt(1-v*v);
       O(.986*r*sin(t)*k,y+r*v,.986*r*cos(t)*k,r*.078,r*.061,r*.073,0x333039,0,0,6);
       }
      }
      O(.87,.105,.43,.139,.121,.14,iron);
      // Keep the walking footprint and narrow the upper contacts with the bronze tiers.
      P(0,0,.966,1.36);
      P(0,0,.68,2.59,1.36);
      P(0,0,.45,3.3,2.59);
      P(0,0,.31,3.46,3.3);
      break;
    }
    case 'toronto-starburst-clock':{
      D(0,0,-.17,6.84,.28,grey,.22,18);P(0,0,.36,6.8);
      D(0,0,3.87,.32,.56,iron,.56,12);
      for(let j=0;j<8;j++){
       const t=j*PI/4,s=j%2?1:-1;
       g.frame(0,0,work.yaw+t);
       R([0,6.63,0],[0,6.63+s*1.22,1.48],.21,zinc);
       g.frame(1.56*sin(work.yaw+t),1.56*cos(work.yaw+t),work.yaw+t);
       const y=6.63+s*1.31;
       B(0,y,0,1.48,1.48,1.13,pale,0,s*.58);
       B(0,y,.58,1.33,1.33,.05,dark,0,s*.58);
       for(let k=0;k<12;k++)B(.571*sin(k*PI/6),y+.571*cos(k*PI/6),.612,.045,.1,.022,pale,0,-k*PI/6);
       R([0,y,.64],[.33,y+.34,.64],.03,zinc);R([0,y,.64],[-.25,y+.13,.64],.044,pale);
      }
      break;
    }
    case 'toronto-le-taureau':{
      for(const s of sides){
       slab([[-2,.18],[-.71,2.85],[1.62,.14],[.22,1.21]],s*.42,.14,red);
       slab([[-2.23,3.66],[1.3,3],[1.64,.11]],s*.56,.14,0xc71928);
       for(const a of [-1.95,1.51]){foot(a,s*.57,.32,.32,1.53,red);B(a,1.99,s*.56,.27,1.89,.22,red)}
       for(let k=0;k<8;k++)O(-1.86+k*.41,3.48-.079*k,s*.65,.047,.047,.038,0x8f1622,0,0,6);
      }
      slab([[1.28,1.4],[2.34,3.94],[1.85,4.5],[1.24,3.4]],0,1.25,red);
      for(const s of sides)R([1.85,4,s*.47],[2.46,4.53,s*.8],.21,red,.017);
      for(let j=0;j<4;j++){
       const a=-1.72+j*.59,y=3.73-.113*j;
       O(a,y,.53,.145,.092,.071,red,.11,0,8);O(a+.1,y+.085,.53,.06,.06,.06,red,0,0,7);
       R([a-.07,y,.53],[a-.26,y+.09,.53],.05,red,0);
      }
      C(0,0,4.44,1.47,3.31);
      break;
    }
    case 'toronto-thomson-canoe':{
      for(const r of [1,.92])G(36,16,(u,v)=>{
       const a=2*u-1,k=1-a*a;
       return [4.5*a,1.13+.86*a**6-r*k*sin(v*PI)*1.12,r*k*cos(PI*v)];
      },r===1?0xe73519:0xb71e15);
      for(const s of sides)tube(Array.from({length:15},(_,j)=>{const a=j/7-1;return [4.5*a,1.13+.86*a**6,s*(1-a*a)]}),.065,red,false,6,32);
      for(let j=-3;j<=3;j++){const r=1-(j/4.5)**2;C(j,0,1,r*2,1.14)}
      for(const s of sides)foot(s*.92,0,.28,.37,.17,dark);
      break;
    }
    case 'toronto-weston':{
      foot(0,0,6.4,1.6,.3,grey);
      for(let j=0;j<28;j++){
       const w=j<7?6.22:j<11?3.5:2.41-.014*j;
       B(0,.357+j*.13,0,w,.121,j<7?1.26:1.04,j%3?0x928574:stone);
       for(let i=-1;i<2;i++)B((i+(j%2)*.37)*w*.31,.357+j*.13,.522,.016,.121,.015,iron);
      }
      for(const s of sides){B(s*.48,2.44,.55,.73,1.24,.06,bronze);inscription(.48*s,2.44,.59,.63,1,15,stone)}
      C(0,0,6.24,1.28,1.23);C(0,0,2.3,1.12,3.94);
      break;
    }
    case 'toronto-zen-west':{
      foot(0,0,3.1,1.52,.09,grey);
      for(const [a,y,w,h,t] of [[-.86,1.19,.83,2.38,.39],[.5,1.09,.82,2.32,.68],[0,2.64,3.84,.72,-.12]]){
       B(a,y,0,w,h,.81,zinc,0,t);
       for(const s of sides)B(a-s*(h/2-.021)*sin(t),y+s*(h/2-.021)*cos(t),0,w+.009,.022,.825,grey,0,t);
      }
      // Envelope both leaning legs up to walking head height, then follow their upper ends.
      C(.03,0,3.06,.83,1.61);
      C(-1.14,0,1.13,.83,2.45,0,1.61);C(.03,0,1.17,.83,2.25,0,1.61);
      C(0,0,3.85,.85,3.2,0,2.12);
      break;
    }
    case 'toronto-echo-acorn':{
      foot(0,0,1.86,1.77,.27,0x925f52);D(0,0,.27,.62,.48,rust,.3,18);
      O(0,1.68,0,.739,.903,.739,0xdbbfb2,0,0,24);
      D(0,0,.88,.58,.42,0x916e61,.74,30);
      for(let j=0;j<20;j++)for(const s of sides){
       const a=tau*j/20;
       chain([0,.33,.66,1].map(k=>[(.43+.314*k)*sin(a+s*k*.37),.88+.58*k,(.43+.314*k)*cos(a+s*k*.37)]),.013,bronze,4);
      }
      for(let j=0;j<4;j++){
       g.frame(0,0,work.yaw+j*PI/2+.63);
       O(0,.5,.63,.14,.239,.17,iron,-.1,.28,9);O(0,.723,.53,.118,.124,.119,dark,0,0,9);
       tube([[0,.37,.68],[.15,.36,.84],[.17,.69,.91],[.12,.74,.79]],.087,iron,false,7,11);
       for(const s of sides){R([s*.07,.78,.55],[s*.08,.911,.58],.043,iron,.005,6);
       R([s*.12,.57,.57],[s*.13,.85,.433],.046,bronze,.027,6)}
      }
      P(0,0,.87,2.36);
      // Taper the climb surface to the acorn crown.
      P(0,0,.39,2.51,2.36);P(0,0,.21,2.583,2.51);
      break;
    }
    case 'toronto-galaxy':{
      for(const s of sides)for(const k of sides){
       const a=1.21*s,b=1.21*k;
       foot(a,b,.31,.31,.13,grey);R([a,.11,b],[a,1,b],.047,zinc);R([a,1,b],[-a,1,b],.04,grey);
       R([a,1,b],[0,.33,0],.027,zinc);
      }
      const hoop=(j,t)=>{const r=1.76-.085*j;return [r*cos(t),1.24+.573*j+r*sin(t)*sin(.29*j),r*sin(t)*cos(.29*j)]};
      for(let j=0;j<5;j++){
       chain(Array.from({length:29},(_,k)=>hoop(j,k*tau/28)),.042,zinc,6);
       if(j)for(let k=0;k<28;k++)R(hoop(j-1,k*tau/28),hoop(j,k*tau/28+.87),.009,grey,.009,4);
      }
      O(0,2.26,0,.88,.57,1.24,grey,.24,.36);C(0,0,3.4,3.4,3.5);
      break;
    }
    case 'toronto-primrose':{
      const coat=0x626468;
      O(0,1.81,0,.61,.66,1.21,coat,-.03,.04,20);
      R([0,1.75,.65],[-.14,2.59,1.15],.51,coat,.35,16);
      O(-.15,2.63,1.23,.354,.423,.43,coat,0,.36,18);
      O(-.16,2.39,1.55,.289,.268,.43,grey,0,.56);
      O(-.16,2.23,1.81,.269,.186,.21,0x4c4d50);
      for(const s of sides){
       const a=s*.34,b=.71+s*.05;
       O(a,1.56,b,.242,.46,.236,coat);
       D(a,b,grade(a,b)-.06,1.48-grade(a,b),.199,0xe0acca,.241,16);
       D(a,b,1.35,.078,.245,0xdebfd4,.249,16);P(a,b,.25,1.69);
       R([a,1.72,-.68],[a,.81,-.91],.318,coat,.125);
       R([a,.88,-.91],[a,grade(a,-.84)+.08,-.84],.142,grey,.087);
       O(a,grade(a,-.84)+.09,-.84,.13,.102,.162,dark);P(a,-.84,.2,1.83);
       O(-.15+s*.216,3.179,1.16,.104,.441,.143,coat,-s*.248,-.117);
       O(-.15+s*.217,3.22,1.27,.061,.332,.052,iron,-s*.248);
       O(-.15+s*.274,2.695,1.46,.067,.053,.068,dark);
       O(-.15+s*.126,2.276,1.98,.042,.033,.041,dark);
      }
      for(let j=0;j<10;j++)O(-.13,2.34+j*.065,.63+j*.039,.102,.11,.12,iron,0,0,7);
      tube([[0,1.97,-1],[.18,1.53,-1.32],[.2,.83,-1.31]],.048,iron);
      C(0,0,1.14,2.23,2.36,0,1.19);
      // Keep the space under the raised head and muzzle open.
      P(-.15,1.23,.34,3.03,2.24);P(-.16,1.56,.28,2.65,2.14);P(-.16,1.81,.21,2.41,2.05);
      break;
    }
    case 'toronto-freedom-hungary':{
      D(0,0,-.13,.97,1.94,grey,1.94,40);P(0,0,1.95,2.46);
      R([0,1.85,0],[0,5.65,0],.49,0x304742,.008,5);
      for(let j=0;j<10;j++){
       const t=j*2.4,a=1.65*sin(t),b=1.65*cos(t),h=.87+j*.16;
       const p=[a,h,b],q=[a*.62+.42*cos(t),h+.27,b*.62-.42*sin(t)],r=[-.31*sin(t),2.53-j*.141,-.31*cos(t)];
       F([p,q,r],j%2?green:bronze);F([p,[q[0],q[1]-.1,q[2]],r],iron);R(p,r,.024,green,.049,5);
       if(j%3===0)R([a*.6,.84,b*.6],r,.039,iron);
      }
      for(let j=-12;j<=12;j++)B(1.95*sin(j*.105),.57,1.95*cos(j*.105),.085,.13,.027,gold,j*.105);
      inscription(0,.32,1.95,.53,.13,1,gold);
      break;
    }
    case 'toronto-northern-gateway':{
      for(const [a,b,t] of [[-1,-.4,.07],[.58,-.43,.12],[.45,.62,-.12]]){
       const y=grade(a,b);
       R([a,y-.11,b],[t,7.59,b*.29],.091,iron,.043,9);
       O(a,y+.18,b,.53,.38,.61,stone,a,.15,7);P(a,b,.55,.68);
      }
      R([-.22,7.59,-.18],[.15,7.59,.17],.051,grey);
      for(const [y,r,t] of [[3,1.43,.27],[5.42,.98,.55]]){
       const pts=Array.from({length:29},(_,j)=>[r*cos(j*PI/14),y-r*t*cos(j*PI/14),r*sin(j*PI/14)]);
       chain(pts,.038,grey);
       R(pts[0],pts[14],.054,gold);
       for(const k of [0,14])R(pts[k],[0,y+1.14,0],.012,iron);
      }
      C(0,0,1.46,1.2,5);
      break;
    }
    case 'toronto-leaping-lamps':{
      const enamel=0x00854d;
      const rings=[[-.13,.57,-.21],[.18,.64,-.21],[.36,.61,-.18],[.49,.41,-.17],[1.05,.34,-.13],[1.18,.4,-.12],[1.31,.26,-.09],[2.5,.16,.04],[2.61,.26,.08],[2.75,.18,.12],[3.01,.156,.16],[4.42,.078,.28],[4.57,.15,.29],[4.89,.074,.29],[5.02,.19,.29],[5.19,.117,.29]];
      for(let j=1;j<rings.length;j++){
       const [y,r,a]=rings[j-1],[v,q,u]=rings[j];R([a,y,0],[u,v,0],r,enamel,q,16);
      }
      D(.29,0,5.17,.55,.128,0xbcddcc,.24,6);
      for(let k=0;k<6;k++){const t=k*PI/3;R([.29+.13*sin(t),5.17,.13*cos(t)],[.29+.24*sin(t),5.73,.24*cos(t)],.022,enamel)}
      D(.29,0,5.72,.21,.31,enamel,.047,6);D(.29,0,5.92,.18,.06,enamel,0,8);
      R([.13,2.8,0],[.54,2.48,0],.064,enamel);D(.54,0,2.21,.29,.093,enamel,.057,9);P(-.16,0,.66,3);
      break;
    }
    case 'toronto-model-home':{
      const paint=0xeeeeed;
      for(const a of [-2.5,-.64,.78,2.5]){
       foot(a,-1.5,.095,.114,.12,paint);B(a,1.48,-1.5,.076,3,.087,paint);C(a,-1.5,.076,.087,2.98);
      }
      B(0,2.91,-1.5,5.1,.13,.12,paint);
      // Only the left bay is filled with shelves. Keep both open bays clear below the beam.
      C(0,-1.5,5.1,.12,2.975,0,2.845);
      C(-1.56,-1.5,1.93,.37,2.49);
      for(let j=0;j<4;j++){
       const y=.48+j*.56;
       B(-1.56,y,-1.5,1.93,.057,.37,paint);
       for(let k=0;k<=j;k++)B(-2.26+.134*k,y+.16,-1.5,.092,.29,.17,paint,0,.09*j);
       D(-1, -1.5,y,.19,.092,paint,.139,9);D(-1,-1.5,y+.19,.14,.139,paint,.067,9);
      }
      for(const a of [-1.02,1.02])for(const b of [.32,1.54])foot(a,b,.089,.089,.41,paint);
      B(0,.424,.93,2.25,.1,1.39,paint);C(0,.93,2.25,1.39,.49);
      for(const a of [.98,2.21]){
       B(a,1.1,-.36,.1,2.2,.083,paint);P(a,-.36,.094,2.2);
      }
      B(1.6,.84,-.36,1.31,.089,.59,paint);C(1.6,-.36,1.31,.59,.88);
      D(1.32,-.36,.84,.44,.032,paint);D(1.32,-.36,1.28,.28,.24,paint,.134,12);
      break;
    }
    case 'toronto-rising':{
      const trunk=[[-6.9,4.66,0],[-6.16,3,.05],[-3.84,2.82,.18],[-1.5,2,-.21],[1.4,2.72,.07],[4.17,2.33,.38],[6.26,3.2,0],[6.89,5.67,-.1]];
      for(let i=1;i<trunk.length;i++)R(trunk[i-1],trunk[i],.15+.37*sin((i-1)*PI/7),zinc,.15+.37*sin(i*PI/7),12);
      for(const [a,b,u] of [[-3,.88,-2],[-1.86,-.7,-2],[3.78,-.53,3],[6,.71,4]]){
       tube([[a,grade(a,b)-.07,b],[a*.96,.64,b],[u,1.73,b*.52],[u,2.51,0]],.159,zinc,false,8,14);
       P(a,b,.29,.88);C((a+u)/2,b*.5,abs(a-u)+.33,.64,2.38);
      }
      for(let i=0;i<112;i++){
       const j=i%7,p=trunk[j],q=trunk[j+1],t=(i+.5)/112;
       const a=p[0]+t*(q[0]-p[0]),y=p[1]+t*(q[1]-p[1])+.57*sin(i*2.4),b=.62*cos(i*2.4);
       R([a-.19,y-.05,b],[a+.16,y+.09,b],.041,pale,.076,5);
       for(const s of sides)F([[a-.15,y,b],[a+.13,y+.07,b],[a+.22*sin(i),y+.37+.21*sin(i),b+s*.34],[a-.12,y+.19,b+s*.27]],s>0?zinc:pale);
      }
      C(-2,0,4.15,1.57,2.6,0,1.39);
      // Only the low fork and its birds reach a standing player's head.
      if(store){
        const [u,,v]=g.point(-1.35,0,.02),base=offset.y+g.base;
        store.add({x:x+offset.x+u,z:z+offset.z+v,r:.45,lo:base+1.46,top:base+2.51,
          kind:'thing',fixed:true,crossbar:true});
      }
      break;
    }
    case 'toronto-peace-friendship':{
      foot(0,0,2.3,2.3,.4,grey);B(0,1.63,0,1.29,2.48,1.29,0x563733);C(0,0,1.32,1.32,2.92);
      for(let j=0;j<4;j++){
       g.frame(0,0,work.yaw+j*PI/2);
       for(const s of sides)B(s*.56,1.64,.65,.018,2.29,.016,gold);
       inscription(0,1.93,.657,.92,1.46,19,gold);
      }
      g.frame(0,0,work.yaw);chain([[-.22,1.01,.67],[-.11,1.1,.67],[.04,.84,.67],[.24,.72,.67],[.19,.63,.67]],.057,gold);
      B(0,2.88,0,1.41,.09,1.41,iron);
      for(const s of sides){
       R([s*.163,2.92,0],[s*.092,3.62,0],.092,green,.118);O(.155*s,2.96,.05,.112,.067,.18,iron);
       R([s*.19,3.9,0],[s*.25,3.58,.12],.084,green,.06);O(s*.24,3.54,.146,.052,.079,.065,bronze);
      }
      D(0,0,3.46,.53,.251,green,.194,9);O(0,4.14,0,.155,.206,.159,green);
      D(0,0,4.29,.04,.319,green);D(0,0,4.33,.13,.18,green,.139);R([0,4.15,.13],[0,4.1,.21],.041,bronze,.02);
      for(const s of sides)O(s*.06,4.165,.142,.028,.013,.016,dark,0,0,7);
      break;
    }
    case 'toronto-canadian-volunteers':{
      foot(0,0,4.9,4.9,.41,grey);
      for(const [y,h,w] of [[.41,.9,4],[1.31,.23,4.4],[1.54,1.5,3.55],[3.04,.34,4],[3.38,1.19,2.65],[4.57,2.99,1.7],[7.56,.26,2.54],[7.82,1.39,1.51],[9.21,.22,1.85]])B(0,y+h*.5,0,w,h,w,0x806f66);
      // Walking clearance follows the widest projecting ledge of each tier.
      C(0,0,4.4,4.4,1.54);
      C(0,0,4,4,3.38);
      C(0,0,2.65,2.65,4.57);
      C(0,0,1.7,1.7,7.56);
      C(0,0,2.54,2.54,7.82,0,7.56);
      C(0,0,1.51,1.51,9.21);
      C(0,0,1.85,1.85,9.43,0,9.21);
      for(let j=0;j<4;j++){
       g.frame(0,0,work.yaw+j*PI/2);
       for(const s of sides){D(s*.96,.89,4.4,3.2,.137,grey,.11,10);B(s*.96,7.42,.89,.39,.25,.39,iron)}
       B(0,2.25,1.794,1.04,1.19,.081,iron);inscription(0,2.25,1.84,.91,.95,10,grey);
      }
      g.frame(0,0,work.yaw);
      for(const s of sides){
       R([s*.18,4.57,1.09],[s*.083,5.58,1.08],.127,pale,.146);
       R([s*.2,6.09,1.11],[s*.33,5.52,1.16],.1,pale,.067);
       O(s*.33,5.46,1.16,.064,.092,.07,stone);O(.178*s,4.65,1.17,.13,.082,.18,pale);
      }
      D(0,1.09,5.32,.77,.285,pale,.226,11);g.frame(1.11*sin(work.yaw),1.11*cos(work.yaw),work.yaw);
      bust(5.96,pale,false);g.frame(0,0,work.yaw);
      D(0,0,9.43,1.29,.427,stone,.197,12);bust(10.68,stone,true);
      for(let j=0;j<9;j++){const a=tau*j/9;R([.38*sin(a),9.48,.38*cos(a)],[.18*sin(a+.54),10.54,.18*cos(a+.54)],.071,pale,.037)}
      R([-.23,10.77,0],[-.49,10.23,.14],.107,stone,.062);
      chain([[.23,10.77,0],[.37,10.49,.19],[.13,10.63,.27]],.084,stone);
      O(.12,10.64,.27,.068,.095,.072,pale);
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
    vertexColors:true,side:T.DoubleSide,roughness:.54,metalness:.21
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
