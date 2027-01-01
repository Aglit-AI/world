import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original low-poly studies. Local front is +Z toward the approach.
// Profiles, bearings, patina and element spacing estimated from HAM photos.
const {sin,cos,PI}=Math, tau=2*PI;
const steel='#a4b6bd',light='#e2eced',dark='#39464e',rock='#908780',red='#bc352f',bronze='#49675d',gold='#c49455';
const polar=(a,r,y)=>[r*sin(a),y,r*cos(a)];
export function nordic({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,grade,vertices,rgb,indices,frame,contact,post,shape,grid,block:B,oval:O,beam:L,disk:D,tube:C,hoop:H,path:P}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1];
  const line=(p,r,c,n=8)=>p.slice(1).forEach((v,j)=>L(p[j],v,r,c,r,n));
  const slab=(w,h,d,c=rock,y=0)=>{B(0,y+h/2-.03,0,w,h+.06,d,c);contact(0,0,w,d,y+h)};
  frame(0,0,Math.atan2(work.pose[0][0],work.pose[0][2]));
  switch(id){
  case 'nordic-pars-pro-toto':{ // Pars Pro Toto
    const stones=[[-4,2,.54],[-3.2,1,.66],[-5,-2,.38],[-1,-2,.61],[1,2,.85],[3,-1,.55],[4.9,-2,.77],[4,1,.35]];
    stones.forEach(([a,b,r],i)=>{
      const c=['#585455','#94918b','#343d40','#b08978','#828381','#434646','#aea398','#65524d'][i];
      O(a,r,b,r,r,r,c,0,0,22);
      for(let k=-3;k<=3;k++){
        const t=k*.215,u=Math.sqrt(1-t*t);
        C(P(22,p=>{const X=u*cos(p*tau),Y=t+.018*sin(p*tau*3);
          return [a+r*(X*.8-Y*.6),r*(1+X*.6+Y*.8),b+r*u*sin(p*tau)]}),r*.012,k%2?dark:steel,true,4,30);
      }
      post(a,b,r,r*2);
    });
    break;
  }
  case 'nordic-big-be-hide':{ // Big Be-Hide
    slab(5.5,.18,2.7,dark);
    B(0,1.38,0,.09,2.4,2.5,dark);
    for(const s of sides){
      B(s*.05,1.38,0,.015,2.32,2.42,'#bfdbeb');
      for(let j=0;j<4;j++)B(s*.061,.5+j*.16,0,.012,.16,2.41,[dark,rock,steel,'#8ea1a7'][j]);
      O(s*1.52,.75,0,.94,.71,.86,s<0?rock:steel,s*.32,0,8);
      O(s*1.94,.58,.26,.55,.45,.5,s<0?'#78695d':light,-s*.2,0,7);
      post(s*1.55,0,.99,1.46);
    }
    contact(0,0,.12,2.5,2.6);
    break;
  }
  case 'nordic-early-one-morning':{ // Early One Morning, Eternity Sculpture
    // Seat the downhill end in the square without tilting the bench runs.
    const foot=Math.min(0,grade(-4,1));
    const p=[[-4,foot,1],[-4,2.7,1],[-4,2.7,-1],[-4,.5,-1],[-2,.5,-1],[-2,.5,2],[-2,1.6,2],[0,1.6,2],[0,1.6,-3],[0,0,-3],[2,0,-3],[2,4,-3],[2,4,-1],[2,.5,-1],[4,.5,-1],[4,.5,2],[1,.5,2],[1,0,2]];
    p.slice(1).forEach(([a,y,b],i)=>{
      const [u,h,v]=p[i],w=Math.abs(a-u)+.24,d=Math.abs(b-v)+.24;
      B((a+u)/2,(h+y)/2,(b+v)/2,w,Math.abs(y-h)+.24,d,i%3?'#ec8db6':'#f69cc3');
      contact((a+u)/2,(b+v)/2,w,d,Math.max(h,y)+.12,0,Math.min(h,y)-.12);
    });
    break;
  }
  case 'nordic-arch':{ // Arch
    for(const a of sides){
      B(a*1.94,3.52,0,1.02,7.34,1.23,'#dedcd1');
      B(a*1.94,7.26,0,1.36,.28,1.63,rock);
      contact(a*1.94,0,1.08,1.25,7.4);
      for(const b of sides)B(a*1.94,7.84,b*.72,3.5,.87,.32,'#a9aca9');
    }
    B(0,8.41,0,7,.38,2.6,'#d6d7cd');
    for(let i=-3;i<=3;i++)B(i,8.1,0,.1,.25,2.43,steel);
    contact(0,0,7,2.6,8.6,0,7.3);
    break;
  }
  case 'nordic-dandelion':{ // Dandelion
    C([[0,-.2,0],[-.16,1,.03],[-.1,2,.08],[.12,2.66,0]],.062,steel);
    post(0,0,.23,2.68);
    for(let i=0;i<38;i++){
      const a=i*2.4,t=Math.acos(1-2*(i+.5)/38);
      const p=(r,u=0,v=0)=>[.12+r*sin(t)*sin(a)+u*cos(a),2.66+r*cos(t)+v,r*sin(t)*cos(a)-u*sin(a)];
      L(p(0),p(.69),.013,dark);
      line([p(.7,-.07,-.07),p(.7,0,.085),p(.7,.07,-.07)],.016,light);
      L(p(.7,-.04,0),p(.7,.04,0),.012,steel);
    }
    break;
  }
  case 'nordic-silver-tree':{ // Hopeinen puu / Silver Tree
    grid(48,12,(u,v)=>[(1.3+.97*cos(v*tau))*sin(u*tau),.24+.36*sin(v*tau),(.87+.57*cos(v*tau))*cos(u*tau)],steel);
    contact(0,0,4.2,2.62,.57);
    C([[0,0,0],[.04,1,0],[-.08,2,0],[.14,3.5,0]],.077,'#645145');
    post(0,0,.14,3);
    for(let j=0;j<13;j++){
      const p=polar(j*2.4,1.1-j*.064,2.15+j*.124);
      L([0,p[1]-.83,0],p,.042,rock,.014);
      O(...p,.48,.36,.45,j%2?'#748044':'#536d42',0,0,8);
      O(p[0],p[1]-.33,p[2],.09,.07,.1,'#bf482f',0,0,6);
    }
    break;
  }
  case 'nordic-exhaust':{ // Pakokaasu / Exhaust
    for(let a=-4;a<=4;a++)for(let b=-3;b<=3;b++)B(a*.33,.01,b*.33,.32,.18,.32,(a+b)%2?rock:'#777372');
    for(const [a,y,r] of [[-.82,.38,.34],[-.37,.59,.54],[.19,.9,.7],[.44,1.55,.58],[.24,2,.44],[-.08,1.54,.37]]){
      O(a,y,0,r,r,r*.78,'#bf9078',.1,0,12);
      for(let k=-1;k<=1;k++)O(a+k*r*.4,y,r*.48,r*.37,r*.71,r*.36,'#c99a80',-.3,0,9);
      post(a,0,r*.9,y+r);
      // Cover the two exposed ends without widening the front and back.
      if(a===-.82||a===.44)post(a+Math.sign(a)*r*.4,0,r*.6,y+r*.8);
    }
    break;
  }
  case 'nordic-water-gate':{ // Vesiportti / Water Gate
    slab(3.5,.14,1.7,'#725443');
    for(const s of sides){
      B(s*1.21,1.31,0,.66,2.34,.82,steel);
      contact(s*1.21,0,.68,.84,2.55);
      for(let i=0;i<14;i++)B(s*1.21,.24+i*.155,.43,.64,.078,.08+.08*cos(i*1.3),i%3?light:steel,0,.055*sin(i));
    }
    B(0,2.36,0,3.08,.38,.85,light);
    contact(0,0,3.1,.86,2.55,0,2.17);
    break;
  }
  case 'nordic-eye':{ // The Eye
    D(0,0,-.12,.15,1.8,dark);
    D(0,0,.03,.024,.89,'#d2e4ec');
    for(let i=0;i<5;i++){
      const r=1+i*.176,n=30+i*6;
      for(let j=0;j<n;j++){
        const a=tau*(j+.5*(i%2))/n;
        B(...polar(a,r,.032),tau*r/n-.008,.031,.168,(i+j)%3?steel:light,a);
      }
    }
    H(0,.05,0,.9,.018,light,PI/2);
    // Both inlaid discs share the paving slope. Keep the mirror planar.
    const dx=(ground(x+1.8,z)-ground(x-1.8,z))/3.6;
    const dz=(ground(x,z+1.8)-ground(x,z-1.8))/3.6;
    for(let i=0;i<vertices.length;i+=3)vertices[i+1]+=vertices[i]*dx+vertices[i+2]*dz;
    break;
  }
  case 'nordic-himmeli':{ // Himmeli
    const feet=[[-1.36,0,.79],[1.36,0,.79],[0,0,-1.57]],top=[0,3.32,0];
    feet.forEach((p,i)=>{
      const q=feet[(i+1)%3],m=[(p[0]+q[0])/2,2.05,(p[2]+q[2])/2];
      line([p,m,q],.122,red,4);
      L(p,top,.13,'#a02423',.13,4);
      for(const end of [m,top])for(let j=0;j<5;j++){
        const t=j*.2;post(p[0]*(1-t)+end[0]*t,p[2]*(1-t)+end[2]*t,.22,(t+.2)*end[1],t*end[1]-.1);
      }
    });
    break;
  }
  case 'nordic-atom-piece':{ // Atomiteos / Atom Piece
    D(0,0,-.1,.94,.45,dark);
    D(0,0,.84,.08,.4,bronze);
    for(let k=0;k<3;k++){
      const a=k*tau/3;
      C([polar(a,.25,.88),polar(a+.3,.31,1.19),polar(a,.24,1.55)],.117,'#836948');
    }
    O(0,1.68,0,.52,.34,.47,'#a2855d');
    O(0,1.59,.376,.25,.128,.11,dark);
    post(0,0,.49,2);
    break;
  }
  case 'nordic-crescendo':{ // Crescendo
    slab(.86,.68,.86);
    for(let k=0;k<7;k++){
      const a=k*2.4,r=.34+k*.12,y=3.36-k*.22;
      grid(9,16,(u,v)=>{
        const t=(u-.5)*.97*sin(PI*v);
        return [r*v*sin(a)+t*cos(a),.68+(y-.68)*v+.11*sin(t*7),r*v*cos(a)-t*sin(a)+.24*sin(v*PI)];
      },k%2?light:steel);
      C([[0,.62,0],polar(a,r*.55,(y+.68)/2),polar(a,r,y)],.034,steel);
    }
    post(0,0,.73,2.18);
    break;
  }
  case 'nordic-omfalomiini':{ // Omfalomiini
    grid(36,24,(u,v)=>{
      const r=.874*Math.pow(sin(PI*v),.23)*(1+.04*sin(v*6));
      return polar(tau*u,r,2.45*v);
    },steel);
    D(0,0,-.12,.28,.62,dark);
    for(const s of sides)C([[s*.19,1.97,.78],[s*.25,1.42,.87],[s*.14,.56,.74]],.017,light);
    post(0,0,.89,2.44);
    break;
  }
  case 'nordic-tea-for-two':{ // Tea for two
    D(0,0,-.1,.9,.14,bronze);
    slab(1.6,.067,.92,'#847553',.78);
    for(const s of sides){
      D(s*.52,.21,.85,.023,.13,gold);
      D(s*.52,.21,.87,.11,.05,bronze,.094);
      H(s*.617,.925,.21,.038,.01,gold);
      for(let j=0;j<13;j++)L([j*.126-.75,.84,s*.46],[j*.126-.75,.03,s*.49],.007,steel);
    }
    D(-.37,-.2,.85,.33,.034,gold);
    D(-.37,-.2,1.18,.035,.08,bronze);
    O(.24,1.1,-.15,.19,.22,.17,bronze);
    D(.24,-.15,.85,.14,.13,gold,.07);
    D(.24,-.15,1.27,.05,.17,gold,.046);
    C([[.24,1.09,0],[.24,1.07,.13],[.24,1.14,.18]],.027,gold);
    contact(0,0,1.6,.92,1.33);
    break;
  }
  case 'nordic-alfa':{ // Alfa
    for(let k=0;k<3;k++){
      const a=k*tau/3;
      L(polar(a,1.93,-.1),polar(a,.18,6.91),.135,'#f9c31a',.135,4);
      L(polar(a,.18,6.91),polar(a+tau/3,.18,6.91),.122,'#edab19');
      for(let i=0;i<8;i++){
        const [u,y,v]=polar(a,1.93-.219*i,i*.86);
        post(u,v,.226,y+.93,y-.12);
      }
    }
    break;
  }
  case 'nordic-tesseract':{ // Tesseraktin varjo / The Shadow of Tessaract
    L([0,-.15,0],[0,3.04,0],.095,steel);
    post(0,0,.13,2.97);
    const node=(i,r)=>[((i&1)?1:-1)*r,4.12+((i&2)?1:-1)*r,((i&4)?1:-1)*r];
    for(let i=0;i<8;i++){
      L(node(i,.68),node(i,1.19),.041,gold);
      for(const n of [1,2,4])if(!(i&n))for(const r of [.68,1.19])L(node(i,r),node(i+n,r),.054,r<1?gold:steel,.054,4);
    }
    contact(0,0,2.48,2.48,5.35,0,2.88);
    break;
  }
  case 'nordic-peace-slab':{ // Rauhanpaasi / Peace Slab
    slab(3.8,2.16,.68,'#a59086');
    for(const s of sides)for(let j=0;j<6;j++){
      const p=[];
      for(let i=0;i<=32;i++){
        const a=i*.42,r=.035+i*.009;
        p.push([(j%3-1)*1.19+r*1.63*cos(a),.56+Math.floor(j/3)+r*sin(a),s*.34]);
      }
      C(p,.021,'#594c44',false,4,44);
    }
    for(let i=-3;i<=3;i++)B(i*.52,2.113,0,.53,.096,.67,rock,0,.06*sin(i));
    break;
  }
  case 'nordic-kuru':{ // Kuru / Steelsculpture
    D(0,0,-.12,.28,2.85,rock);
    D(0,0,.16,.02,2.67,'#738f9b');
    for(const s of sides){
      const f=(u,v)=>[2.25*cos(u*PI),.17+sin(u*PI)*(.89+.39*cos(v*tau)+.49*s*cos(u*PI))*(s>0?2:1.34),s*(.69+.57*sin(v*tau)*sin(u*PI))];
      grid(36,16,f,steel);
      for(let j=1;j<44;j++)C(P(15,v=>f(j/44,v)),.017,j%3?light:dark,true,4,18);
      // Follow the crest and tapered ends of each steel bank.
      for(let j=-4;j<=4;j++){
        const u=Math.acos(j/4.5)/PI;
        contact(j*.5,s*.69,.5,1.14*sin(u*PI)+.034,f(u,0)[1]+.017);
      }
    }
    post(0,0,2.85,.16);
    post(0,0,2.67,.18);
    break;
  }
  case 'nordic-temple-of-love':{ // Rakkauden temppeli / Temple of Love
    slab(3.5,.14,3.5);
    for(const a of sides)for(const b of sides){
      B(1.17*a,1.67,b*1.17,.67,3.1,.67,'#a96e63');
      contact(1.17*a,1.17*b,.67,.67,3.2);
      for(let k=0;k<4;k++)B(.83*a,.85+k*.46,b*1.17,.025,.29,.3,k%2?light:bronze);
    }
    B(0,3.39,0,3.04,.47,3.04,'#b47a69');
    O(0,3.15,0,1.19,.15,1.19,gold);
    D(0,0,3.62,1,2.14,'#91554b',.11,4);
    L([0,4.42,0],[0,4.85,0],.046,dark);
    for(const s of sides)O(s*.09,4.92,0,.13,.219,.09,bronze,-s*.56);
    contact(0,0,3,3,4.62,0,3);
    break;
  }
  case 'nordic-crane-landed':{ // Kurki on laskeutunut / The Crane Has Landed
    slab(2.7,.28,1.7);
    for(const s of sides){
      line([[s*.17,.27,.19],[s*.1,.72,-.12],[s*.12,1,.05]],.035,bronze);
      for(let j=0;j<12;j++){
        const t=j/11;
        L([0,1.07,.33-t*.62],[s*(.86+.43*t),1.99-t*.72,.27-t*.93],.128,bronze,.026);
      }
    }
    O(0,1.04,0,.275,.21,.64,bronze);
    C([[0,1,.38],[0,1.23,.54],[0,1.23,.94],[0,1.11,1.12]],.072,bronze);
    O(0,1.12,1.11,.1,.105,.15,dark);
    L([0,1.1,1.19],[0,1,1.52],.063,gold,.002);
    contact(0,0,2.5,1.46,1.76,0,.77);
    post(0,0,.3,1);
    break;
  }
  case 'nordic-lotura':{ // Lotura I
    for(const s of sides){
      const c=s>0?'#79412e':'#8f5038';
      B(s*.21,1,s*.09,.405,2.12,.65,c);
      B(s*.26,2.16,s*.12,.26,.59,.51,c,s*.23,-s*.19);
      B(s*.38,1.97,-s*.22,.54,.21,.29,c,0,s*.67);
      B(s*.07,1.71,-s*.33,.17,.54,.17,dark);
    }
    contact(0,0,.93,.92,2.49);
    break;
  }
  case 'nordic-wave':{ // Vooki / The Wave
    const shaftRadius=.33;
    D(0,0,-.18,3.14,shaftRadius,steel);
    post(0,0,shaftRadius,3.2);
    for(let i=-18;i<=18;i++){
      const u=i/18;
      grid(2,21,(a,t)=>{
        const r=.19+2.28*Math.pow(sin(Math.min(1,t*1.36)*PI/2),2);
        return [u*r,2.7+9.3*t,(a-.5)*(.3+1.45*t)+sin(4*t+u*3)*r*.27];
      },i%4===0?light:steel);
    }
    contact(0,0,5,3,12,0,3.1);
    break;
  }
  case 'nordic-wise-mouse':{ // Viisas hiiri / Wise Mouse
    slab(.75,.95,.52,'#b09b93');
    O(0,1.065,0,.063,.124,.059,dark,-.22);
    O(.032,1.19,.01,.067,.057,.054,bronze);
    L([.06,1.2,.01],[.145,1.175,.012],.041,dark,.009);
    for(const s of sides){
      O(.01,1.234,.039*s,.034,.036,.01,bronze);
      O(.073,1.203,.043*s,.008,.008,.008,gold);
      O(.037,.964,s*.037,.072,.015,.017,dark);
      L([0,1.12,s*.036],[.052,1.145,s*.09],.014,bronze);
    }
    C([[-.04,.99,0],[-.13,.96,.05],[-.21,.96,.03],[-.3,.96,.12]],.007,bronze);
    L([-.29,1.244,.079],[.31,1.075,.079],.017,bronze,.017,6);
    L([.31,1.075,.079],[.36,1.06,.079],.017,gold,.002);
    break;
  }
  case 'nordic-false-cube':{ // Valekuutio / False Cube
    const node=(j,r)=>{let u=j&1?r:-r,v=j&2?r:-r;return [u*.91-v*.414,1.37+u*.414+v*.91,j&4?r:-r]};
    for(const r of [.65,1.02])for(let i=0;i<8;i++)for(const k of [1,2,4])if(!(i&k)){
      const p=node(i,r),q=node(i+k,r);
      L(p,q,.072,r<1?'#172026':dark,.072,4);
      if(k===1)L([p[0],p[1]-.1,p[2]],[q[0],q[1]-.1,q[2]],.068,'#ffbf1f',.068,4);
      for(let j=1;j<6;j++){
        const a=p.map((v,b)=>v+(q[b]-v)*j/6);
        L(a,a.map(v=>v*.91),.02,steel);
      }
    }
    contact(0,0,2.73,2.12,2.75);
    break;
  }
  case 'nordic-spring':{ // Spring / UKK Monument
    const rim=(a,r)=>[4.1*sin(a)*r*(1+.35*cos(a)),.09,5.35*r*cos(a)];
    grid(56,6,(u,v)=>rim(tau*u,v),'#73a7ae');
    C(P(50,u=>rim(tau*u,1)),.088,steel,true);
    for(let i=-4;i<=4;i++)contact(0,i*1.1,8.1*Math.sqrt(1-(i/5)**2)*(1+.35*i/5),1.16,.12);
    for(let j=0;j<4;j++){
      const a=(j-1.5)*1.37,y=2.91+.4*sin(j);
      C([[a,0,-4.3],[a,y-.46,-4.3],[a-.18,y,-3.88]],.064,steel);
      post(a,-4.3,.11,y);
      O(a-.18,y,-3.79,.116,.05,.147,bronze);
      for(let i=-2;i<=2;i++)L([a-.18+i*.042,y,-3.73],[a-.18+i*.061,y+.021,-3.51-.025*i*i],.022,bronze,.014);
    }
    break;
  }
  case 'nordic-steel-construction':{ // Teräskonstruktio / Steel Construction
    slab(2,.56,1.44);
    for(const s of sides)for(let i=0;i<4;i++){
      const r=2.7-i*.38;
      C([[s*.12,.53,0],[s*r,2.66,i*.22],[s*r*.74,4.71-i*.25,0],[s*.29,3.3,-i*.17],[s*.12,.53,0]],.058,i%2?steel:light);
      L([s*r,2.66,i*.22],[0,1.2,0],.04,steel);
    }
    L([0,.5,0],[0,4.81,0],.095,steel);
    contact(0,0,3.86,1.06,3,0,.85);
    break;
  }
  case 'nordic-tanners-gate':{ // Tanner's Gate
    slab(1.84,1.18,1.55,'#ac7569');
    B(0,1.27,0,3.58,.25,1.56,dark);
    for(const s of sides){
      B(1.24*s,2.23,-.27,1.03,1.77,.81,'#403e38');
      B(1.24*s,3.12,-.27,1.03,.22,.86,bronze,0,.18*s);
      contact(s*1.21,-.27,1.12,1,3.28,0,1.14);
    }
    for(let j=0;j<5;j++){
      const a=(j-2)*.31,b=.34*sin(j*2)+.26;
      O(a,1.84,b,.168,.48,.14,bronze,-.09);
      O(a+.041,2.34,b,.112,.15,.12,dark);
    }
    contact(0,0,1.85,1.48,2.48);
    break;
  }
  case 'nordic-unmelting-black':{ // Unmelting Black (Snowman 1:1)
    for(const [r,y,h] of [[.88,.34,.47],[.65,1.05,.38],[.41,1.55,.28]]){
      O(0,y,0,r,h,r,'#282831',0,0,26);
      O(-r*.22,y+h*.82,r*.38,r*.25,h*.069,r*.145,'#484957',.18,.33);
      post(0,0,r,y+h,y-h);
    }
    break;
  }
  case 'nordic-stoa':{ // Stoa
    // Keep the deck level and sink its downhill edge into the square.
    const foot=Math.min(0,grade(-3.4,-3.4),grade(-3.4,3.4),grade(3.4,-3.4),grade(3.4,3.4))-.06;
    B(0,(.15+foot)/2,0,6.8,.15-foot,6.8,'#8a92aa');
    contact(0,0,6.8,6.8,.15);
    for(const a of sides)for(const b of sides){
      D(a*1.81,b*1.81,.15,6,.53,'#174397',.53,24);
      for(let i=0;i<13;i++){
        const t=i*2.4;
        L([a*1.81+.529*sin(t),.15,b*1.81+.529*cos(t)],[a*1.81+.529*sin(t),6.14,b*1.81+.529*cos(t)],.009,i%2?'#2a56af':'#10357f');
      }
      post(a*1.81,b*1.81,.54,6.15);
    }
    break;
  }
  case 'nordic-rumba':{ // Rumba
    const black='#26282b';
    for(let i=0;i<7;i++){
      const a=i*2.4;
      C([polar(a,1.25,0),polar(a+.3,1.64,5),polar(a-.2,2.23,9),polar(a,2.71,13)],.41,black);
      post(1.35*sin(a),1.35*cos(a),.65,6);
    }
    for(let i=0;i<22;i++){
      const a=i*2.4,y=2+i*.48,r=5.1+4*sin(i*1.34)**2;
      C([polar(a,1.5,y),polar(a+.45,4,y+1.95),polar(a,r-.7,y+1.25),polar(a-.15,r,y+2.44)],.32,black);
      for(const s of sides)C([polar(a,4,y+1.5),polar(a+s*.48,r*.72,y+.54),polar(a+s*.58,r*.86,y+1.53)],.22,black);
    }
    post(0,0,2.05,12);
    break;
  }
  case 'nordic-pipe-propeller':{ // Putki- ja propelliveistokset / Pipe and propeller sculptures
    for(let i=0;i<4;i++){
      const a=(i-1.5)*2,b=.4*cos(i*2),c=i%2?'#68635e':'#474749';
      B(a,.55,b,1.51,1.27,1.12,c);
      contact(a,b,1.52,1.22,1.22);
      if(i%2){
        O(a,.61,b+.57,.15,.15,.14,rock);
        for(let j=0;j<4;j++){
          const t=j*PI/2+i;
          O(a+.34*sin(t),.61+.34*cos(t),b+.56,.15,.29,.11,rock,-t+.41);
        }
      }else C([[a-.72,.38,b+.55],[a-.19,.38,b+.55],[a,.9,b+.56],[a+.7,.9,b+.55]],.13,rock);
    }
    break;
  }
  case 'nordic-ode-to-lakes':{ // Oodi 60 000 järvelle / The Ode to the 60,000 Lakes
    for(const s of sides){
      L([s*2.92,0,0],[s*2.92,10,0],.066,steel);
      post(s*2.92,0,.12,10);
    }
    for(let j=0;j<26;j++){
      const y=.37+j*.38;
      L([-2.93,y,0],[2.93,y,0],.022,steel);
      for(let i=-5;i<=5;i++)O(i*.51,y,0,.245,.154,.021,(i+j)%3?light:steel,0,1.4*sin(j*.64+i*.8),8);
    }
    contact(0,0,6,.3,10);
    break;
  }
  case 'nordic-omega':{ // Omega / The Omega
    for(let j=0;j<3;j++){
      const a=j*PI/3;
      grid(52,5,(u,v)=>{
        const t=tau*u,r=1.67+.09*sin(t*3+j),w=.42*(v-.5);
        return [r*cos(t)*cos(a)+w*sin(a),1.77+r*sin(t),r*cos(t)*sin(a)-w*cos(a)];
      },j===1?'#325fc4':'#173576');
      C(P(40,u=>[1.68*cos(tau*u)*cos(a),1.77+1.68*sin(tau*u),1.68*cos(tau*u)*sin(a)]),.043,'#192d6d',true);
    }
    post(0,0,1.55,3.45);
    break;
  }
  case 'nordic-module':{ // Moduli (Rakentajaveistos) / The Module
    for(let i=0;i<4;i++){
      const a=i*PI/2;
      B(1.03*sin(a),2.04,1.03*cos(a),2.21,4.22,1.31,'#d2c7b8',a);
      B(1.68*sin(a),3.12,1.68*cos(a),1.58,1.58,.84,'#e0d5c6',a,.79);
      B(1.35*sin(a),4.14,1.35*cos(a),1.53,.88,1.12,'#c8bcab',a);
      for(let k=-3;k<=3;k++)B(1.691*sin(a)+k*.26*cos(a),1.28,1.691*cos(a)-k*.26*sin(a),.013,2.64,.017,rock,a);
    }
    contact(0,0,3.48,3.48,4.59);
    break;
  }
  case 'nordic-seafarers':{ // Merenkulun muistomerkki/ Memorial for Seafarers
    for(const s of sides){
      const y=s>0?11.25:12;
      grid(4,1,(u,v)=>{
        const a=PI/4+u*tau,r=1.13-v*.86;
        return [s*(1.15-.73*v)+r*sin(a),v*y-.04,r*cos(a)*1.61];
      },'#dfdcd2');
      B(s*.42,y-.05,0,.4,.11,.61,rock);
      contact(s*1.06,0,1.64,2.6,y);
    }
    D(0,0,-.05,.23,.32,bronze);
    D(0,1.68,0,.09,.57,bronze);
    for(let i=0;i<8;i++)B(.29*sin(i*PI/4),.095,1.68+.29*cos(i*PI/4),.048,.021,.46,gold,i*PI/4);
    B(.98,1.17,1.06,.58,.42,.059,'#85533d');
    break;
  }
  case 'nordic-profit':{ // Liikevoitto / Profit
    D(0,0,-.12,.52,1.8,dark);
    D(0,0,.41,.02,1.69,'#466e78');
    post(0,0,1.8,.45);
    for(const s of sides){
      const y=1.61+s*.33;
      C([[0,.39,0],[s*.04,.99,0],[s*.46,y,0]],.052,bronze);
      O(s*.46,y,0,.5,.146,.15,bronze,.14*s);
      O(s*.87,y+.05,0,.136,.14,.128,dark);
      L([s*.94,y,0],[s*1.25,y-.069,0],.063,bronze,.003);
      for(const k of sides){
        L([s*.36,y,0],[s*.19,y+.54,k*.42],.14,bronze,.086);
        L([s*.19,y+.54,k*.42],[-s*.38,y+.78,k*.85],.09,bronze,.008);
      }
    }
    O(1.14,1.88,0,.045,.052,.22,steel);
    L([1.14,1.88,.16],[1.14,1.88,.24],.01,steel,.075);
    break;
  }
  case 'nordic-leaf':{ // Lehti / The Leaf
    const f=(v,s,b=0)=>[s*2.16*sin(PI*v)**.74+.26*v,5.58*v,b+.45*sin(v*5)];
    for(const s of sides){
      for(let j=-3;j<=3;j++)C(P(25,(_,k)=>f(k/24,s,j*.15)),.078,dark);
      for(let i=1;i<19;i++){
        const t=i/20;
        L(f(t,s),f(t+.05,-s),.024,steel);
        L(f(t,s,-.49),f(t,s,.49),.034,rock);
      }
    }
    C(P(25,(_,k)=>f(k/24,0)),.112,steel);
    contact(0,0,3.65,1.62,5.5);
    break;
  }
  case 'nordic-lifting-power':{ // Lifting power
    slab(2.54,1.28,1.58,'#ac8d7b');
    O(-.2,1.62,0,.67,.34,.4,bronze);
    O(-.12,2.17,0,.38,.69,.3,bronze,-.38);
    O(.14,2.84,0,.193,.25,.21,bronze);
    for(const s of sides){
      C([[-.32,1.62,s*.22],[s*.68,1.57,s*.33],[s*.91,1.35,s*.41]],.163,bronze);
      C([[s*.27,2.51,0],[s*.91,2.45,0],[s*.79,3.2,.05]],.112,bronze);
      O(s*.76,3.25,0,.13,.175,.125,bronze);
    }
    H(0,3.29,0,.67,.049,bronze);
    for(let i=1;i<=4;i++)H(0,3.29,0,.66,.024,bronze,0,i*PI/5);
    H(0,3.29,0,.67,.032,bronze,PI/2);
    contact(0,0,2,1,3.99);
    break;
  }
  case 'nordic-shoe':{ // The Shoe
    O(-.13,.53,0,1.5,.59,.73,'#dad5c8');
    D(.66,0,.48,1.46,.72,light,.82);
    D(.66,0,1.94,.045,.76,dark);
    H(.66,1.97,0,.78,.051,red,PI/2);
    for(let j=0;j<13;j++)for(let i=0;i<27;i++){
      const t=i*tau/27+j*.045;
      B(.66+.78*sin(t),.52+j*.112,.78*cos(t),.16,.096,.08,[red,'#ef6447',gold,light,light,'#83a5c0'][(i*3+j*j+i*j)%6],t,.1*sin(i));
    }
    for(const s of sides){
      for(let i=-1;i<=1;i++)O(-.99+i*.17,.61,.59*s,.071,i?.084:.043,.046,i?dark:red);
      C([[-1.29,.48,.53*s],[-1,.39,.62*s],[-.71,.48,.69*s]],.034,red);
    }
    contact(-.13,0,3,1.46,1);
    post(.66,0,.84,2);
    break;
  }
  case 'nordic-engagement':{ // Engagement
    for(const s of sides){
      // Seat each rigid band and its house on the sloping square.
      const a=s*2.63,dy=grade(a,0);
      H(a,dy+2.57,0,2.66,.127,'#a3945c',0,.21*s);
      for(const k of sides){
        L([a+k*.94,dy+5,0],[a+s*.46+k*1.19,dy+5.69,0],.082,steel);
        B(a+s*.46+k*.7,dy+6.91,0,1.61,.119,2.19,light,0,-k*.48);
        for(let j=-1;j<=1;j++)B(a+s*.46+j*1.36,dy+6.09,k*1.05,.073,1.18,.068,steel);
        post(a+k*2.3,0,.36,dy+2.8,dy+.96);
      }
      B(a+s*.46,dy+6.06,0,2.74,1.14,2.06,'#dbf1ed');
      B(a+s*.46,dy+5.52,0,2.88,.11,2.2,steel);
      contact(a,0,3.96,.6,dy+.83);
    }
    break;
  }
  case 'nordic-weightlessness':{ // Painottomuus / Weightlessness
    // Embed the downhill plinth edge while retaining the level bronze supports.
    const foot=Math.min(0,grade(-1.97,-.955),grade(-1.97,.955),grade(1.97,-.955),grade(1.97,.955))-.06;
    B(0,(.39+foot)/2,0,3.94,.39-foot,1.91,rock);
    contact(0,0,3.94,1.91,.39);
    for(const s of sides){
      const p=(a,y,b=0)=>[a*s,y+.15*s,s*(.35+b)];
      O(...p(-.11,1.03),.68,.222,.28,bronze,s*.34);
      O(...p(.59,1.32),.193,.218,.201,bronze);
      O(...p(.72,1.33,.09),.11,.09,.09,dark);
      for(const k of sides){
        C([p(-.56,.93,k*.12),p(-1.05,1.18+k*.37,k*.22),p(-1.78,1.48+k*.25,k*.37)],.103,bronze);
        C([p(.22,1.21,k*.16),p(.76,1.12+k*.44,k*.23),p(1.51,1.29+k*.64,k*.31)],.078,bronze);
        O(...p(1.53,1.29+k*.64,k*.31),.137,.07,.081,bronze);
      }
      L(p(-.44,.2),p(-.34,.96),.14,dark);
    }
    contact(0,0,3.53,1.55,2.07,0,.37);
    break;
  }
  case 'nordic-rock-sun':{ // Kallioaurinko / The Rock Sun
    D(0,0,-.12,.17,2.13,'#885f53');
    for(let j=0;j<48;j++){
      const a=tau*j/48;
      grid(3,6,(u,v)=>polar(a+u*.124,.64+v*1.48,.054+.106*Math.sin(PI*v)),j%3?'#b18a77':'#a27a6b');
      L(polar(a,.64,.064),polar(a,2.11,.069),.012,dark);
    }
    D(0,0,.051,.017,.63,'#6c858c');
    H(0,.069,0,.64,.031,rock,PI/2);
    break;
  }
  case 'nordic-dinner-table':{ // Dinner Table
    slab(4.38,.19,1.61,'#bbb8ae',.88);
    for(const s of sides){
      B(1.71*s,.44,0,.49,.93,1.49,'#aaa9a2',0,-s*.09);
      for(let i=0;i<6;i++)D((i-2.5)*.67,.48*s,1.068,.009,.206,'#777e7d');
      for(let j=-9;j<=9;j++)B(j*.224,.52,s*.73,.21,.94,.12,'#c5c2b8',0,.026*cos(j),-.081*s);
    }
    contact(0,0,4.38,1.61,1.07);
    break;
  }
  case 'nordic-helsinki-arch':{ // The Helsinki Arch
    for(const s of sides){
      grid(42,1,(u,v)=>[11.2*(u-.5),2.01*(2*u-1)**2+v*.77,.62*s],'#694c3d');
      grid(42,1,(u,v)=>[11.2*(u-.5),2.01*(2*u-1)**2+(s+1)*.385,1.24*(v-.5)],s>0?'#925d43':dark);
      B(5.59*s,2.39,0,.04,.78,1.24,'#794e3c');
    }
    for(let j=-7;j<=7;j++){
      const y=2.01*(j/7.5)**2;
      contact(j*.748,0,.756,1.26,y+.85,0,y-.22);
    }
    break;
  }
  case 'nordic-flock-of-geese':{ // Hanhiparvi / Flock of geese
    for(const [a,b,s,h] of [[-1.74,0,-1,.78],[-.96,-.55,-1,.9],[-.31,.47,1,.67],[.48,-.18,1,.92],[1.47,.13,1,.69]]){
      const y=grade(a,b);
      O(a,y+.36,b,.36,.203,.19,bronze,-.1*s);
      for(const k of sides){
        const foot=grade(a+k*.08,b+.04);
        L([a+k*.076,y+.29,b],[a+k*.083,foot+.03,b],.024,dark);
        O(a+k*.08,foot+.032,b+.04,.068,.034,.11,bronze);
        O(a-.076*s,y+.414,b+.13*k,.284,.133,.078,'#53746b',-.22*s);
      }
      C([[a+.19*s,y+.38,b],[a+.31*s,y+.59,b],[a+.26*s,y+h,b]],.064,bronze);
      O(a+.28*s,y+h,b,.11,.09,.084,bronze);
      L([a+.35*s,y+h,b],[a+.51*s,y+h-.048,b],.05,dark,.018);
      if(a===1.47)for(const side of sides)for(let i=0;i<9;i++)L([1.39,y+.41,.12],[1.39+side*(.88-i*.031),y+1.21-i*.055,.26-i*.069],.081,bronze,.016);
      post(a,b,.38,y+h+.09);
    }
    break;
  }
  case 'nordic-fazer-rooster':{ // The Fazer Rooster
    slab(2.36,.16,1.06,dark);
    D(0,0,.15,1.51,.52,'#273638',.17,8);
    O(0,1.65,0,.88,.31,.36,dark,.09);
    O(.53,1.93,0,.29,.4,.23,bronze,.42);
    L([.7,2,0],[1.15,1.96,0],.159,dark,.011,5);
    for(let j=0;j<4;j++){
      B(-.67,1.87+j*.117,0,.88-j*.106,.141,.45,dark,0,-.27);
      O(.34+j*.11,2.27,0,.077,.157,.093,bronze,.23);
    }
    post(0,0,.52,1.71);
    contact(.019,0,2.266,.81,2.423,0,1.37);
    break;
  }
  case 'nordic-yesterday-today-tomorrow':{ // Eilen Tänään Huomenna/ Yesterday Today Tomorrow
    const spiral=t=>[1.45*t*cos(t*8*PI),1+.96*t*sin(t*8*PI),.05*sin(t*12)];
    grid(128,1,(u,v)=>{const [x,y,z]=spiral(u);return [x,y,z+(v-.5)*.18]},bronze);
    C(P(124,(_,k)=>spiral(k/123)),.037,'#70573a',false,5,170);
    for(let i=0;i<9;i++)L(spiral(.51+i*.03),spiral(.76+i*.03),.026,bronze);
    for(const s of sides)L([s*.36,0,0],[s*.44,.34,0],.044,dark);
    contact(0,0,2.86,.31,2);
    break;
  }
  case 'nordic-civil-war-crescendo':{ // Crescendo — Memorial to the Victims of the 1918 Civil War
    slab(4.26,1.19,2.06,'#af7869');
    B(0,.78,1.046,1.76,.41,.042,bronze);
    for(let i=0;i<24;i++){
      const a=(i-11.5)*.23,h=2.84+.32*sin(i*.37)+.14*sin(i*1.8);
      const depth=.23*sin(i),turn=.26*cos(i),lean=.035*sin(i);
      B(a,1.16+h/2,depth,.38,h,1.42,'#443b36',turn,lean);
      // The two turned end folds extend beyond the common bronze body.
      if(i===0||i===23)contact(a,depth,.38+h*Math.abs(sin(lean)),1.42,1.17+h,turn,1.15);
      if(i%3===1){
        const y=2.45+.66*sin(i*3.4),b=depth+.77;
        if(b+.292>1.07)post(a,b+.05,.242,y+.32,y-.32);
        O(a,y,b,.214,.32,.24,'#605045',.29*sin(i));
        O(a,y,b+.212,.072,.11,.08,bronze);
        O(a,y-.149,b+.199,.078,.072,.028,'#261f1c');
        for(const s of sides)O(a+.089*s,y+.091,b+.21,.067,.032,.038,dark,-s*.32);
      }
    }
    contact(0,.05,5.76,2.04,4.5,0,1.13);
    break;
  }
  case 'nordic-open-arms':{ // Open Arms
    const c='#ac8274';
    for(const s of sides){
      B(s*1.03,.24,0,.31,.55,.76,c);
      B(s*1.23,.64,0,.26,.34,.85,c);
      contact(s*1.23,0,.26,.85,.81,0,.47);
    }
    slab(2.83,.21,.92,c,.39);
    B(0,.93,-.36,2.76,.76,.24,c);
    for(let j=-2;j<=2;j++){
      const y=1.25+.083*cos(j*3);
      O(j*.52,y,-.32,.272,.226,.147,c);
      for(const s of sides){
        O(j*.52+.08*s,y,-.178,.031,.026,.012,'#775449');
        L([j*.52,.94,-.19],[j*.52+.25*s,1.09,-.19],.066,'#b78c7e');
      }
      O(j*.52,y-.058,-.163,.044,.063,.032,c);
    }
    contact(0,-.34,2.83,.33,1.52);
    break;
  }
  case 'nordic-avarte':{ // Avarte
    slab(4.84,.44,1.5);
    H(-.45,2.03,0,1.57,.063,steel);
    H(-.45,2.03,0,1.5,.034,light,0,.25);
    for(const s of sides){
      line([[-.48+s*.13,.42,.03],[-.48+s*.13,3.62,.03],[2.31,2.1+s*1.37,.04]],.058,steel);
      C([[-1.94,2.08+s*1.24,-.2],[-.6,2.1+s*.43,.14],[.66,2+s*.72,0],[1.66,2+s*1.19,-.25]],.038,light);
    }
    for(let i=0;i<6;i++)L([-.93,.47+i*.23,0],[.61,2.66+i*.14,.21],.021,steel);
    contact(-.38,0,3.35,.57,3.65,0,.4);
    break;
  }
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.49,metalness:.24});
  const mesh=new T.Mesh(g,mat);
  mesh.position.set(x,base,z);
  mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
