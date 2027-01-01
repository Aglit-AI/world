import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original faceted interpretations. Profiles, colours and orientations estimated.
// Stations face the reliefs. Bearings can be refined separately after site review.
export function hibernia({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,block:B,beam:R,
    disk:D,oval,grid:G,tube:t,hoop:H,face}=sculpture(x,z,ground,store,offset);
  const {PI:P,sin:S,cos:C}=Math,Tau=2*P,sides=[-1,1];
  const stone=0xb4afa5,light=0xd7d1bf,slate=0x676768,metal=0x91a5aa,bronze=0x546660,
    dark=0x323837,gold=0xb58b51,rust=0x954830,white=0xeee9dc;
  const O=(x,y,z,w,h,d,c,a=0,b=0,n=8)=>oval(x,y,z,w,h,d,c,a,b,n);
  const line=(pts,r,c,n=6)=>t(pts,r,c,false,n,pts.length*2);
  const ring=(x,y,z,r,a,c)=>H(x,y,z,r,a,c,P/2,0,24);
  const arc=(n,fn)=>Array.from({length:n+1},(_,i)=>fn(i/n));
  const bearing=Math.atan2(work.pose[0][0],work.pose[0][2]);
  function at(a=0,b=0,turn=0){
    frame(a*C(bearing)+b*S(bearing),b*C(bearing)-a*S(bearing),turn+bearing);
  }
  at();
  function plinth(h,w,d,c=stone){
    B(0,.035,0,w*1.2,.23,d*1.2,slate);
    B(0,.165,0,w*1.12,.1,d*1.12,c);
    B(0,h/2,0,w,h-.16,d,c);
    B(0,h-.065,0,w*1.13,.13,d*1.13,c);
    B(0,h-.16,0,w*1.04,.065,d*1.04,slate);
    const footprint=(id==='hibernia-christ-king'||id==='hibernia-mathew'||id==='hibernia-gray'||id==='hibernia-grattan'||id==='hibernia-countess'||id==='hibernia-ohiggins'||id==='hibernia-parnell')?1.2:1.16;
    contact(0,0,w*footprint,d*footprint,h);
  }
  // Stacked elliptical sections [height, width and depth radii, lateral and forward drift].
  function carve(rows,c,n=12){
    G(n,rows.length-1,(u,v)=>{
      const [y,w,d,x=0,z=0]=rows[Math.round(v*(rows.length-1))];
      return [x+w*S(u*Tau),y,z+d*C(u*Tau)];
    },c);
  }
  function head(x,y,z,s,c,hair=dark,style=''){
    const p=(a,b,d)=>[x+a*s,y+b*s,z+d*s];
    const part=(a,b,d,w,h,l,m=c,angle=0)=>O(...p(a,b,d),w*s,h*s,l*s,m,angle);
    carve([[-.13,.012,.02,.048],[-.103,.067,.084,.031],[-.028,.094,.105,.016],[.062,.099,.112,0],[.126,.055,.071,-.018],[.139,0,0,0]].map(([b,w,d,l])=>[y+b*s,w*s,d*s,x,z+l*s]),c);
    for(const e of sides){
      part(e*.095,-.014,0,.019,.037,.022);
      part(e*.044,.014,.112,.039,.012,.014,c,-e*.12);
      part(e*.043,-.003,.112,.019,.006,.007,dark);
    }
    R(p(0,-.041,.135),p(0,.032,.103),.018*s,c,.008*s,6);
    part(0,-.077,.118,.03,.005,.006,hair);
    if(style.includes('bald'))return;
    part(0,.086,-.019,.112,.076,.125,hair);
    if(style.includes('curl'))for(let i=-3;i<=3;i++)part(i*.035,.101-.006*i*i,.073-.007*i*i,.045,.049,.048,hair);
    if(style.includes('long'))part(0,-.048,-.086,.119,.184,.076,hair);
    if(style.includes('hat')){
      D(x,z,y+s*.083,s*.019,s*.164,hair,s*.164,14);
      D(x,z,y+s*.099,s*.066,s*.112,hair,s*.085,12);
    }
    if(style.includes('beard'))part(0,-.108,.076,.079,.081,.059,hair);
    if(style.includes('spec'))for(const e of sides)H(...p(e*.045,0,.123),s*.039,s*.004,hair,0,0,10);
  }
  // Joint coordinates in a 1.8 m study. Hand positions are independent of elbows.
  function figure(y,s,c,arms,opts={}){
    const {lean=0,seat=false,skirt=0,hair=dark,style='',feet=[[-.15,0,.09],[.15,0,-.07]],thin=1}=opts;
    const p=([a,b,d])=>[s*a,y+s*b,s*d];
    const waist=seat?.55:.94,dy=waist-.94;
    const q=(a,b,d=0)=>p([a,b+dy,d+lean*(b-.94)*1.7]);
    const rod=(a,b,w,d,m=c)=>R(a,b,s*w*thin,m,s*d*thin,7);
    if(skirt)carve([[0,.31,.27],[.13,.33,.27],[.76,.23,.19],[1.05,.15,.14]].map(([b,w,d])=>[y+s*b,w*s*skirt,d*s*skirt]),c);
    carve([[.83,.17,.135],[.95,.197,.151],[1.14,.153,.128],[1.36,.211,.15],[1.444,.234,.112],[1.51,.092,.083]].map(([b,w,d])=>[q(0,b)[1],w*s*thin,d*s*thin,0,q(0,b)[2]]),c);
    rod(q(0,1.48),q(0,1.61),.082,.069);
    head(...q(0,1.65,.027),s,c,hair,style);
    for(const [i,e] of sides.entries()){
      if(!skirt){
        const [a,b,d]=feet[i],knee=seat?p([a,.51,.42]):p([(a+e*.11)/2,.49+b*.55,d*.52+.046]);
        const foot=seat?p([a,.074,.47+d]):p([a,.074+b,d]);
        rod(q(e*.105,.94),knee,.108,.073);rod(knee,foot,.079,.055);
        O(foot[0],foot[1],foot[2]+.058*s,.073*s,.069*s,.145*s,c);
      }else for(let j=0;j<3;j++)rod(p([e*(.055+j*.078),.04,.26-.039*j]),q(e*(.03+j*.045),1,.105),.025,.009);
      const [el,hand]=arms[i],b=p(el),h=p(hand);
      rod(q(e*.183,1.42),b,.082,.065);rod(b,h,.065,.039);
      O(...h,.052*s,.073*s,.047*s,c);
      for(let j=-1;j<3;j++)rod([h[0]+j*.017*s,h[1],h[2]+.034*s],[h[0]+j*.015*s,h[1]-.064*s,h[2]+.031*s],.009,.008);
    }
  }
  // Turned stone courses with a recessed dedication panel.
  function monument(h,w,c){
    plinth(h,w,w*.89,c);
    for(let j=0;j<3;j++)B(0,.22+j*.1,0,w*(1.17-j*.06),.095,w*(1.06-j*.06),c);
    B(0,h*.58,w*.45,w*.67,h*.38,.035,c===white?light:slate);
    for(let j=-2;j<=2;j++)B(0,h*.58+j*.076,w*.45+.022,w*(.42-.045*Math.abs(j)),.017,.012,c);
  }
  function bust(h,c,hair,style){
    carve([[h,.28,.2],[h+.18,.39,.24],[h+.39,.49,.22],[h+.51,.29,.19],[h+.54,.156,.13],[h+.68,.129,.125]],c,15);
    for(const e of sides)face([[0,h+.12,.235],[e*.25,h+.47,.161],[e*.11,h+.55,.18]],hair);
    head(0,h+.79,0,1.66,c,hair,style);
  }
  function bench(w,c){
    for(let i=0;i<5;i++)B(0,.46,.1*i-.22,w,.057,.088,c);
    for(let i=0;i<4;i++)B(0,.62+.106*i,-.245-.016*i,w,.081,.048,c);
    for(let e of sides){
      B(e*w*.4,.49,-.24,.067,1,.067,c,0,0,-.1);
      B(e*w*.4,.21,.18,.065,.47,.069,c);
      R([e*w*.4,.413,-.27],[e*w*.4,.413,.24],.047,c);
    }
    contact(0,0,w,.61,.98);
  }
  function dog(y,s,c){
    O(0,y+.44*s,0,.41*s,.167*s,.141*s,c);
    R([.26*s,y+.47*s,0],[.39*s,y+.69*s,0],.117*s,c,.085*s);
    O(.42*s,y+.72*s,0,.136*s,.12*s,.096*s,c);
    O(.541*s,y+.674*s,0,.119*s,.063*s,.074*s,c);
    for(let e of sides){
      O(.357*s,y+.722*s,e*.091*s,.066*s,.116*s,.034*s,dark);
      for(let j of sides)R([e*.26*s,y+.402*s,j*.082*s],[(e*.29+j*.055)*s,y,j*.09*s],s*.061,c,s*.032);
    }
    line([[-.34*s,y+.49*s,0],[-.51*s,y+.35*s,0],[-.68*s,y+.29*s,.07*s]],s*.026,c);
  }
  switch(id){
    case 'hibernia-peter-ned':{
      for(const e of sides){at(.51*e,0,-e*.69);
      figure(grade(0,0),e<0?.94:1,bronze,[[[-.27,1.13,0],[-.12,1,.21]],[[.29,1.19,.03],[.23,e<0?1.38:.92,.24]]],{lean:e*.11,style:e<0?'hat':'bald'});
      post(0,0,.34,1.72)};
      break;
    }
    case 'hibernia-celestial-mountain':{
      for(let i=0;i<9;i++){const r=1.43-i*.13;
      D(0,0,i*.135-.04,.17,r,i%2?stone:light,r-.045,18);
      for(let j=0;j<6;j++){let a=i*.67+j*.045;
      B(r*S(a),i*.135+.04,r*C(a),.029,.043,.035,slate,a)}}line(arc(90,u=>[(1.41-1.19*u)*S(13*u),.14+1.1*u,(1.41-1.19*u)*C(13*u)]),.036,slate);
      post(0,0,1.42,1.24);
      break;
    }
    case 'hibernia-pagan':{
      for(const [a,b,h,w] of [[-1.52,.2,1.92,.38],[0,-.27,2.85,.45],[1.29,.11,2.33,.31]]){at(a,b,a*.24);
      const y=grade(0,0);
      carve([[y-.16,w,.32],[y+.28,w*1.06,.36],[h*.83,w*.76,.26,.12],[h,.2,.19,-.03],[h,0,0]],stone,5);
      post(0,0,w,h)};
      break;
    }
    case 'hibernia-necromancy':{
      at(.92,0,-.66);
      for(let i=-5;i<=5;i++)B(i*.059,.74,0,.052,1.68-.024*i*i,.25,i%2?dark:slate,0,i*.026);
      head(0,1.63,0,1.84,slate,dark,'bald');
      for(let j=0;j<4;j++)R([-.23,1.34+j*.04,0],[-1.1,.98+j*.04,.54],.034,slate,.021,5);
      O(-1.1,1.04,.55,.16,.06,.095,slate);
      post(0,0,.38,1.9);
      at(-1.08,0,1);
      head(0,grade(0,0)+.16,0,2.5,slate,dark,'bald');
      post(0,0,.32,.51);
      break;
    }
    case 'hibernia-solitary':{
      carve([[-.12,.17,.045],[.87,.21,.046,.08],[1.21,.16,.05,.11],[1.98,.43,.052],[2.08,.14,.048],[2.17,.078,.043],[2.32,.18,.04,.03],[2.55,0,0,.14]],metal,8);
      for(const e of sides)line([[e*.38,1.97,0],[e*.49,1.7,0],[e*.25,1.27,0]],.042,metal);
      contact(.04,0,.55,.16,2.54);
      break;
    }
    case 'hibernia-freewheeling':{
      H(0,.89,0,.734,.14,stone);
      for(let i=0;i<36;i++){const a=i*Tau/36;
      B(.75*S(a),.89+.75*C(a),.132,.025,.076,.018,slate,0,-a)}for(const [a,y,r] of [[-.17,.94,.36],[.31,.72,.15]]){H(a,y,0,r,.043,bronze);
      for(let i=0;i<24;i++){const b=i*Tau/24;
      B(a+r*S(b),y+r*C(b),0,.041,.147,.075,bronze,0,-b);
      if(i%4===0)R([a,y,0],[a+r*S(b),y+r*C(b),0],.025,gold)}}B(0,.054,0,.96,.19,.55,stone);
      contact(0,0,1.63,.43,1.71);
      break;
    }
    case 'hibernia-cut-out-people':{
      for(const e of sides)for(const a of [0,P/2]){at(e*.62,.12*e,a);
      const c=a?0x326598:0xd45b39,y=grade(0,0);
      O(0,y+1.93,0,.169,.192,.024,c);
      B(0,y+1.36,0,.32,.81,.04,c,0,e*.19);
      for(const f of sides){B(.25*f,y+.51,0,.135,1.13,.04,c,0,.41*f);
      B(.44*f,y+1.61+f*e*.18,0,.87,.115,.04,c,0,e*.41)}for(let i=0;i<4;i++)B(0,y+1.21+i*.103,0,.29,.045,.046,gold);
      if(!a)post(0,0,.59,2.12)};
      break;
    }
    case 'hibernia-repose':{
      O(0,.32,0,1.44,.38,.54,stone,0,0,18);
      O(-.69,.53,0,.64,.35,.39,stone,-.42);
      head(-1.04,.84,.06,1.77,light,stone,'long');
      head(-.43,.65,.39,.81,light,stone,'bald');
      O(-.14,.53,.4,.32,.126,.138,light,-.27);
      line([[-1,.62,.2],[-.82,.34,.51],[-.26,.39,.56],[.18,.58,.41]],.116,stone);
      contact(0,0,2.71,1,1.1);
      break;
    }
    case 'hibernia-gift':{
      carve([[-.07,.33,.26],[.49,.19,.16,.14],[1.03,.13,.14,-.11],[1.46,.25,.14,-.21],[1.61,.084,.07,-.17]],bronze);
      O(-.1,1.71,.03,.122,.18,.116,bronze,-.44);
      for(const e of sides)line([[-.2+e*.17,1.4,0],[e*.29,1.13,.23],[e*.21,1.24,.43]],.053,bronze);
      D(0,.42,1.19,.17,.107,gold,.325);
      ring(0,1.36,.42,.32,.015,bronze);
      post(0,0,.41,1.81);
      break;
    }
    case 'hibernia-christ-king':{
      plinth(.61,1.32,1.3);
      D(0,0,.61,4.97,.59,bronze,.48,8);
      for(let i=0;i<3;i++){let y=.66+i*1.61;
      D(0,0,y,.092,.64,dark,.62,8);
      at(0,.505-i*.035);
      figure(y,.826,bronze,[[[-.42,1.4,.01],[-.63,1.27+i*.21,0]],[[.42,1.42,.02],[.63,1.27+i*.21,0]]],{style:'long beard',skirt:i===2?1:0});
      at()}D(0,0,5.48,.12,.58,gold);
      break;
    }
    case 'hibernia-george-iv':{
      D(0,0,-.17,1.08,2.12,slate,1.21,11);
      B(0,.99,0,2.13,.23,2.13,stone);
      for(let a of sides)for(let b of sides)O(a*.66,1.48,b*.66,.4,.4,.4,light,0,0,14);
      B(0,1.99,0,2.02,.28,2.02,stone);
      D(0,0,2.13,3.37,1.03,stone,.67,4);
      D(0,0,5.5,.3,.67,light,0,4);
      // Trace the exposed foot of the tapered granite on the sloping pier.
      if(store){
        const rim=Array.from({length:11},(_,i)=>{
          const a=i*Tau/11,u=S(a),v=C(a);
          let r=2.12;
          for(let j=0;j<4;j++){
            const rise=Math.min(1.08,Math.max(0,grade(r*u,r*v)+.17));
            r=2.12-.91*rise/1.08;
          }
          return [r*u,r*v];
        });
        for(let i=0;i<11;i++){
          const [a,b]=rim[i],[d,e]=rim[(i+1)%11];
          const t=Math.atan2(b-e,d-a);
          contact((a+d)/2-.16*S(t),(b+e)/2-.16*C(t),Math.hypot(d-a,e-b),.32,.91,t);
        }
        post(0,0,1.76,.91);
        contact(0,0,2.13,2.13,2.13,0,.875);
        post(0,0,1.03,5.8,2.13);
      }
      break;
    }
    case 'hibernia-mothership':{
      const shell=(a,b,r)=>[r*S(b)*C(a),1.23+r*S(b)*S(a),.79*r*C(b)];
      G(50,22,(u,v)=>shell(Tau*u,P*v,1.14+.058*C(5*Tau*u)*S(P*v)),bronze);
      for(let i=0;i<25;i++)for(let j=1;j<12;j++){let a=Tau*i/25,b=P*j/12;
      R(shell(a,b,1.065),shell(a,b,1.31+.053*S(i+j)),.052,metal,.009,5)}H(0,1.23,.887,.218,.063,dark);
      for(let i=0;i<8;i++){const a=1.18+i*.23,b=.26*S(i);
      O(a,grade(a,b)+.034,b,.121-i*.009,.061,.078,metal)}post(0,0,1.23,2.5);
      break;
    }
    case 'hibernia-archer':{
      line([[-.64,0,0],[.02,1,.03],[-.19,1.57,0],[-.88,1.71,0]],.118,slate);
      R([.03,1,0],[.49,-.07,0],.109,slate);
      O(-.21,1.82,0,.15,.19,.142,slate);
      line([[.6,.56,0],[1.02,1.43,0],[.65,2.13,0]],.061,metal);
      R([-.19,1.54,0],[1,1.43,0],.07,slate);
      for(let h of [.56,2.13])R([.63,h,0],[-.64,1.67,0],.014,metal);
      contact(.07,0,1.85,.31,2);
      break;
    }
    case 'hibernia-celebration':{
      carve([[-.08,.36,.26],[.45,.21,.16],[.9,.32,.22],[1.28,.21,.17],[1.44,.1,.1]],stone);
      O(0,1.47,0,.158,.2,.16,stone);
      for(let e of sides)line([[e*.16,1.21,0],[e*.44,1.56,0],[e*.22,1.86,.05]],.089,stone);
      O(.09,1.946,0,.245,.207,.21,light);
      O(-.165,2.02,.015,.148,.148,.151,light);
      line([[.24,2,.07],[.095,1.83,.17],[-.12,1.89,.12]],.066,light);
      post(0,0,.4,2.16);
      break;
    }
    case 'hibernia-sun-worshipper':{
      at(0,0,P/2-bearing);
      for(let z of [-.074,.074]){line([[.6,.05,z],[.42,.61,z],[-.38,.56,z],[-.46,1.39,z],[-.29,1.65,z]],.088,bronze);
      O(-.29,1.61,z,.153,.19,.078,bronze);
      R([-.39,1.32,z],[.36,.65,z],.056,bronze)}B(0,.035,0,1.56,.11,.48,slate);
      B(-.39,.31,0,.29,.57,.24,bronze);
      contact(0,0,1.44,.46,1.67);
      break;
    }
    case 'hibernia-vigil':{
      D(0,0,-.09,.32,.79,slate);
      for(let i=-2;i<=2;i++){let h=3.55-.57*Math.abs(i);
      G(6,20,(u,v)=>[.24*i*v+.21*S(v*7+i*.83)+.19*S(P*v)*C(u*Tau),.2+v*(h-.2),i*.089+.13*S(Tau*u)*S(v*P)],i%2?gold:rust)}post(0,0,.68,3.51);
      break;
    }
    case 'hibernia-dalkey-head':{
      carve([[-.1,.58,.43],[.35,.39,.33],[.6,.31,.39],[1.36,.44,.45],[2,.4,.39],[2.24,.16,.14],[2.24,0,0]],stone,9);
      for(const e of sides){O(e*.19,1.57,.39,.152,.048,.055,slate);
      O(e*.19,1.68,.38,.211,.07,.082,light,e*.13)}R([0,1.11,.49],[0,1.72,.405],.103,light,.052,5);
      O(0,.89,.402,.184,.028,.04,slate);
      post(0,0,.52,2.22);
      break;
    }
    case 'hibernia-theatre':{
      for(let i=0;i<13;i++){let actor=i<6,a=actor?(i-2.5)*.49:(i-9)*.41,r=actor?2.21:3.1;
      at(r*S(a),(actor?-1:1)*r*C(a),actor?-a:P+a);
      const y=grade(0,0),h=actor?1.28+.12*S(i*2):.74;
      carve([[y-.08,.25,.23],[y+h*.61,.151,.145],[y+h,.27,.17],[y+h+.04,.08,.08]],i%2?stone:light,7);
      O(0,y+h+.123,0,.133,.153,.134,stone);
      if(actor)R([0,y+h-.1,0],[.32,y+h+.19*S(i),.19],.057,stone);
      post(0,0,.27,y+h+.24)};
      break;
    }
    case 'hibernia-ballinclea':{
      plinth(.56,.91,.76);
      G(17,22,(u,v)=>[.48*S(v*P)*S((u-.5)*4.73)-.19*v,.56+1.41*v,.35*S(P*v)*-C((u-.5)*4.73)],bronze);
      O(-.13,1.74,0,.132,.176,.13,bronze);
      O(.079,1.42,.15,.102,.104,.099,gold);
      line([[-.31,1.56,.05],[-.21,1.21,.31],[.27,1.27,.22],[.32,1.44,0]],.071,bronze);
      break;
    }
    case 'hibernia-daedalus':{
      R([-.3,-.1,0],[.16,1.82,0],.28,slate,.147);
      O(.18,2,.04,.144,.216,.143,metal,-.31);
      for(let e of sides)for(let i=0;i<7;i++){let w=1.92-i*.14;
      face([[.05,1.24+i*.06,0],[e*w,2.82-i*.19,-.31],[e*(w-.14),2.52-i*.19,-.26],[.05,1.1+i*.06,.02]],i%2?metal:slate);
      R([0,1.42,.02],[e*w,2.82-i*.19,-.31],.037,metal,.011)}post(-.18,0,.37,2.04);
      break;
    }
    case 'hibernia-cromlech':{
      for(let e of sides){at(e*1.13,0);
      let y=grade(0,0);
      carve([[y-.17,.53,.48],[1.68,.62,.52,.08*e],[2.49+e*.11,.53,.41],[2.49+e*.11,0,0]],stone,6);
      post(0,0,.62,2.49)}at();
      B(0,2.14,0,1.67,.42,.59,bronze);
      for(let i=-5;i<=5;i++)B(.116*i,2.14,.305,.035,.41,.049,dark,0,.14);
      break;
    }
    case 'hibernia-sunflowers':{
      for(let e of sides){at(e*.61,0);
      B(0,1.29,0,1.14,1.38,.15,stone);
      R([e*.12,.62,.089],[0,1.44,.089],.042,light);
      O(-e*.12,.91,.093,.186,.061,.044,light,-e*.42);
      for(let i=0;i<18;i++){let a=i*Tau/18;
      O(.28*S(a),1.46+.28*C(a),.104,.064,.17,.055,light,-a)}O(0,1.46,.122,.18,.18,.066,slate);
      for(let i=0;i<29;i++)O(.028*Math.sqrt(i)*S(i*2.4),1.46+.028*Math.sqrt(i)*C(i*2.4),.181,.021,.021,.02,stone);
      contact(0,0,1.14,.32,1.98)};
      break;
    }
    case 'hibernia-hobblers':{
      D(0,0,-.12,.41,.91,slate);
      for(let i=0;i<8;i++){let a=i*P/4;
      line(arc(10,u=>[(.61-.32*S(P*u))*S(a+u),.26+3.91*u,(.61-.32*S(P*u))*C(a+u)]),.072,bronze)}for(let j=0;j<=6;j++)ring(0,.32+j*.64,0,.61-.32*S(P*j/6),.048,gold);
      D(0,0,4.18,.12,.65,bronze);
      post(0,0,.72,4.3);
      break;
    }
    case 'hibernia-gaoth':{
      for(let i=-1;i<=1;i++){at(i*1.05,i*.22,i*.52);
      let y=grade(0,0),h=4.6-.91*Math.abs(i);
      R([-.39,y-.08,0],[-.39,h,0],.076,slate,.027);
      G(12,12,(u,v)=>[-.39+u*1.41*(1-v*v),y+.17+v*(h-y-.17)+.19*u*(1-v),.45*S(u*P)*(1-v)],metal);
      R([-.39,y+.17,0],[1.02,y+.36,0],.046,slate);
      contact(.19,0,1.36,.49,h)};
      break;
    }
    case 'hibernia-serpentine':{
      // Four runs of the same mosaic. Offsets in metres from DLR inventory
      // point 47. OSM contributors, bench ways 380169856, 853, 854 and 857.
      frame();
      const runs=[[[2.09,-11.82],[2.73,-12.35],[3.25,-13.22],[3.49,-14.04],[3.61,-14.92],[3.55,-16.09],[3.31,-17.19]],[[2.14,-2.89],[1.27,-3.65],[0.86,-4.46],[0.63,-5.29],[0.45,-6.04],[0.39,-6.8],[0.57,-7.85],[0.86,-8.85],[1.21,-9.61],[1.56,-10.36]],[[-0.83,8.14],[-0.89,6.79],[-0.6,5.57],[-0.07,4.86],[0.51,4.17],[1.21,3.35],[1.74,2.42],[2.32,1.19],[2.49,0.55],[2.43,-1.15]],[[-3.11,17.35],[-2.12,16.83],[-1.12,15.9],[-0.54,14.96],[-0.01,13.8],[-0.01,12.69],[-0.07,11.52],[-0.54,9.83]]];
      const glazes=[0x2d6586,0x29948e,0x503f80,0x7094b2,0x38b6b2,0x304776,0x728fc8,0x2a7d87,0x705ca2,0x9ec4ca];
      let step=0;
      for(const run of runs){
        for(let i=1;i<run.length;i++){
          const [x0,z0]=run[i-1],[x1,z1]=run[i],dx=x1-x0,dz=z1-z0;
          const len=Math.hypot(dx,dz),rot=-Math.atan2(dz,dx);
          const px=(x0+x1)/2,pz=(z0+z1)/2,h0=grade(x0,z0),h1=grade(x1,z1);
          const h=(h0+h1)/2,tilt=Math.atan2(h1-h0,len);
          B(px,h+.152,pz,len+.087,.652,.623,0x4b7085,rot,tilt);
          contact(px,pz,len,.648,h+.526,rot);
          const n=Math.ceil(len/.192);
          for(let j=0;j<n;j++,step++){
            const u=(j+.5)/n;
            for(let k=-1;k<=1;k++){
              const a=x0+dx*u+S(rot)*k*.214,b=z0+dz*u+C(rot)*k*.214;
              const glaze=glazes[(step+3*k+Math.floor(step/7)+10)%10];
              B(a,h0+(h1-h0)*u+.479,b,Math.hypot(len,h1-h0)/n-.006,.067,.207,glaze,rot,tilt);
            }
          }
        }
      }
      break;
    }
    case 'hibernia-moore':{
      monument(2.39,1.44,stone);
      at(0,-.19);
      carve([[2.41,.41,.18],[3.1,.27,.19,-.07],[4.04,.34,.16],[4.16,.16,.12]],bronze);
      at();
      figure(2.39,1.18,bronze,[[[-.26,1.22,.06],[-.075,1.31,.236]],[[.29,1.14,0],[.21,.91,.13]]],{style:'curl',lean:.055,feet:[[-.15,-.009,.09],[.15,-.009,-.07]]});
      B(.26,3.42,.16,.22,.28,.066,dark,0,.25);
      break;
    }
    case 'hibernia-obrien':{
      monument(2.69,1.65,stone);
      figure(2.69,1.39,white,[[[-.29,1.14,.04],[-.275,.92,.126]],[[.28,1.22,.069],[.06,1.29,.18]]],{hair:light,style:'curl',feet:[[-.18,-.009,-.08],[.13,-.009,.17]]});
      for(let e of sides)B(e*.23,3.82,-.101,.162,.91,.41,white,0,e*.12);
      R([-.39,3.94,.16],[-.39,3.47,.19],.062,light);
      break;
    }
    case 'hibernia-gray':{
      monument(2.61,1.59,slate);
      figure(2.61,1.39,white,[[[-.32,1.13,.06],[-.21,1.04,.24]],[[.32,1.12,-.01],[.26,.85,.08]]],{hair:light,style:'beard',lean:.044});
      B(-.44,3.16,-.11,.288,1.1,.33,light);
      B(-.34,3.98,.282,.29,.39,.091,white,0,-.17);
      for(let i=0;i<6;i++)O(0,4.06+i*.077,.213,.016,.016,.014,light);
      break;
    }
    case 'hibernia-grattan':{
      monument(2.52,1.62,light);
      figure(2.52,1.34,bronze,[[[-.49,1.54,.07],[-.76,1.84,.17]],[[.29,1.13,-.12],[.18,.99,.1]]],{style:'curl',lean:-.081,feet:[[-.18,0,.15],[.21,0,-.147]]});
      for(let e of sides)R([e*.196,4.45,0],[e*.31,3.11,-.235],.12,dark,.162);
      O(0,4.4,.102,.12,.149,.097,bronze);
      break;
    }
    case 'hibernia-mathew':{
      monument(2.26,1.52,stone);
      figure(2.26,1.48,light,[[[-.39,1.25,.09],[-.59,1.47,.26]],[[.36,1.18,.09],[.49,1.28,.35]]],{skirt:1,hair:stone});
      for(let i=0;i<10;i++)O(0,3.71+.067*i,.21,.02,.02,.019,stone);
      B(0,4.45,.118,.153,.066,.084,white);
      break;
    }
    case 'hibernia-parnell':{
      plinth(1.19,3.48,3.44,slate);
      D(0,0,1.19,15.64,1.62,stone,.77,4);
      D(0,0,16.83,.97,.77,stone,0,4);
      for(let i=0;i<14;i++)B(0,1.51+i*1.06,0,2.18-i*.079,.026,2.18-i*.079,slate,P/4);
      at(0,1.61);
      monument(2.07,1.63,slate);
      figure(2.07,1.57,bronze,[[[-.42,1.41,.24],[-.59,1.37,.5]],[[.32,1.09,-.07],[.227,.96,.14]]],{style:'beard'});
      B(0,3.41,-.22,.72,1.85,.29,dark);
      break;
    }
    case 'hibernia-yeats':{
      plinth(1.21,.79,.71,stone);
      bust(1.21,bronze,dark,'spec');
      O(-.045,2.154,.122,.181,.058,.086,dark,-.33);
      B(0,.832,.364,.44,.27,.024,bronze);
      break;
    }
    case 'hibernia-tribute':{
      plinth(1.13,.78,.71,stone);
      D(0,0,1.13,.32,.259,bronze,.22);
      head(0,1.596,0,2.82,bronze,dark,'bald');
      for(let e of sides)O(.119*e,1.59,.319,.084,.024,.033,bronze,-e*.072);
      O(0,1.414,.338,.106,.014,.018,dark);
      break;
    }
    case 'hibernia-misneach':{
      plinth(1.55,3.51,1.42,stone);
      O(0,3.09,0,1.26,.554,.48,bronze,0,0,15);
      O(-.73,3.14,0,.64,.593,.49,bronze);
      R([.76,3.16,0],[1.28,4.04,0],.471,bronze,.24);
      O(1.5,3.89,0,.473,.221,.207,bronze,-.68);
      line([[-1.09,3.35,0],[-1.48,2.99,.04],[-1.57,2.03,.19]],.144,dark);
      for(let e of sides){O(1.28,4.19,e*.115,.069,.164,.048,dark,-.29);
      O(1.54,3.992,e*.192,.042,.038,.029,gold);
      for(let j of sides){const a=.83*j,b=.26*e,c=a+.19*e;
      R([a,3,b],[c,2.24,b],.193,bronze,.104);
      R([c,2.24,b],[c+.11*j,1.64,b],.098,bronze,.069);
      O(c+.11*j,1.62,b,.145,.097,.123,dark)}}at(0,0,P/2);
      figure(3.12,1.1,bronze,[[[-.28,.78,.24],[-.23,.78,.51]],[[.28,.78,.24],[.23,.78,.51]]],{seat:true,style:'long',feet:[[-.43,0,-.26],[.43,0,-.26]]});
      for(let e of sides)line([[e*.25,3.98,.55],[e*.34,3.61,1.04],[e*.193,3.72,1.72]],.022,dark);
      break;
    }
    case 'hibernia-liberty-bell':{
      for(let e of sides){let a=e*1.09;
      R([a,grade(a,0)-.08,0],[e*.52,3.27,0],.109,0x406b79);
      post(a,0,.182,2.61)}R([-.56,3.28,0],[.56,3.28,0],.14,slate);
      R([0,3.25,0],[0,.85,0],.058,dark);
      O(0,.871,0,.141,.162,.141,gold);
      carve([[1.01,.94,.94],[1.13,.91,.91],[1.28,.74,.74],[1.85,.582,.582],[2.37,.516,.516],[2.55,.36,.36],[2.61,.041,.041]],bronze,26);
      for(let h of [1.11,1.18,2.29])ring(0,h,0,h>2?.533:.9,.031,gold);
      post(0,0,.88,2.6,.79);
      break;
    }
    case 'hibernia-wind-sail':{
      D(0,0,-.08,.36,.99,slate);
      R([0,.27,0],[0,5.5,0],.169,white,.062);
      for(let e of sides){G(9,13,(u,v)=>[e*u*(1-v)*(1.9+.26*e),1.76+.65*e+v*3.06+.83*u*(1-v),.71*S(u*P)*(1-v)*e],e<0?0x38779b:white);
      R([0,1.76+.65*e,0],[e*(1.9+.26*e),2.59+.65*e,0],.055,metal)}post(0,0,.92,5.51);
      break;
    }
    case 'hibernia-meeting-place':{
      // Keep the seat level and bury the downhill edge. The shoes project forward.
      B(0,.16575,0,2.57,.5715,.74,stone);
      contact(0,.187,2.57,1.114,1.48);
      for(let e of sides){at(e*.59,0,-e*.49);
      figure(.02,1,bronze,[[[-.36,.76,.08],[-.14,.67,.37]],[[.31,.77,.12],[.14,e<0?.97:.62,.33]]],{seat:true,style:e<0?'curl':'long',lean:.087});
      at(e*.94,.511);
      B(0,.21,0,.32,.41,.21,bronze,0,e*.11);
      H(0,.421,0,.102,.019,dark,0,0,14)};
      break;
    }
    case 'hibernia-anna-livia':{
      head(-1.93,1.108,0,2.06,bronze,dark,'long');
      O(-1.13,.71,0,1.04,.423,.5,bronze,-.43);
      for(let e of sides){line([[-1.72,.891,e*.358],[-1.33,.255,e*.628],[-.43,.202,e*.47]],.129,bronze);
      line([[-.53,.445,e*.2],[.53,.29,e*.33],[1.31,.51+e*.25,e*.29],[2.53,.09,e*.28]],.214,bronze)}for(let i=-4;i<=4;i++)line([[-1.94,1.25,.051*i],[-2.24,.615,.076*i],[-2.73,.04,.142*i]],.049,dark);
      contact(0,0,5.41,1.46,1.34);
      break;
    }
    case 'hibernia-talbot':{
      D(0,0,-.05,.24,.61,slate,.55);
      figure(.19,1.096,bronze,[[[-.22,1.12,.055],[-.036,1.04,.248]],[[.23,1.14,.052],[.04,1.09,.26]]],{lean:.137,style:'hat',thin:.84});
      for(let e of sides)B(.125*e,1.4,.168,.067,.53,.072,dark,0,.34*e);
      line([[-.043,1.31,.28],[0,1.09,.287],[.049,1.34,.273]],.011,gold);
      post(0,0,.56,2.1);
      break;
    }
    case 'hibernia-molly':{
      // Keep the top at .159 m and bury the downhill corner on Suffolk Street.
      B(0,.047,0,2.83,.224,1.44,stone);
      contact(0,0,2.83,1.44,2);
      at(-.82,0,1.1);
      figure(.16,1.02,bronze,[[[-.26,1.18,.23],[-.29,.92,.42]],[[.28,1.15,.14],[.287,.95,.41]]],{style:'curl long',skirt:1.15,lean:.12});
      at();
      for(let e of sides){R([-.65,1.09,e*.31],[1.14,.74,e*.31],.046,dark);
      R([.14,.88,e*.32],[.057,.151,e*.32],.046,bronze);
      B(.58,1.046,e*.359,1.31,.31,.055,bronze,0,-.081)}B(.58,.92,0,1.31,.111,.74,dark);
      H(.967,.492,0,.317,.045,bronze);
      for(let i=0;i<12;i++)R([.967,.492,0],[.967+.316*C(i*P/6),.492+.316*S(i*P/6),0],.016,bronze);
      for(let i=0;i<32;i++)O(.023+i%8*.156,1.19+.052*C(i),-.253+Math.floor(i/8)*.16,.089,.069,.082,i%3?bronze:gold,i,0,6);
      break;
    }
    case 'hibernia-collins':{
      plinth(1.31,.862,.71,stone);
      bust(1.31,bronze,dark,'');
      O(.025,2.279,0,.211,.084,.207,dark,.16);
      O(0,2.22,.179,.19,.035,.113,bronze);
      for(let e of sides)B(.279*e,1.749,.05,.217,.042,.172,bronze,0,-e*.19);
      O(0,2.284,.194,.031,.038,.018,gold);
      break;
    }
    case 'hibernia-kavanagh':{
      bench(2.19,bronze);
      at(-.4,.048,.21);
      figure(0,1.02,bronze,[[[-.31,.724,.094],[-.141,.551,.376]],[[.44,.836,-.199],[.72,.856,-.238]]],{seat:true,style:'spec',lean:-.072,feet:[[-.16,0,.108],[.236,0,.158]]});
      B(-.063,.562,.36,.31,.041,.19,dark,0,-.11);
      contact(0,.43,.73,.57,.57);
      break;
    }
    case 'hibernia-mellows':{
      monument(1.17,1.19,slate);
      figure(1.17,1.128,bronze,[[[-.289,1.13,.03],[-.22,.867,.107]],[[.278,1.165,.029],[.058,1.11,.216]]],{style:'hat',feet:[[-.15,0,.12],[.164,0,-.12]]});
      D(0,0,2.283,.082,.219,dark);
      R([-.229,2.746,.073],[.188,2.316,.172],.032,dark);
      for(let e of sides)B(e*.144,2.574,.151,.126,.107,.052,bronze);
      break;
    }
    case 'hibernia-ohiggins':{
      plinth(1.55,1,.84,stone);
      bust(1.55,bronze,dark,'curl');
      for(let e of sides){O(e*.379,1.968,.013,.142,.077,.2,gold);
      for(let i=0;i<7;i++)R([e*(.27+i*.034),1.96,.111],[e*(.28+i*.036),1.82,.133],.012,bronze)}for(let i=0;i<4;i++)B(0,1.71+i*.064,.247,.42,.019,.022,gold);
      break;
    }
    case 'hibernia-famine':{
      for(let i=0;i<6;i++){at(1.71*(i-2.5),.54*S(4*i),1.27+.24*S(i));
      let y=grade(0,0),h=1.84+.27*C(i*4);
      carve([[y+.41,.23,.15],[y+1,.161,.131],[y+h-.39,.198,.123,0,.106],[y+h-.26,.072,.068,0,.131]],dark,8);
      O(0,y+h-.17,.16,.092,.156,.119,bronze,0,.35);
      for(let e of sides){O(e*.043,y+h-.14,.263,.028,.014,.017,dark);
      R([e*.102,y+.72,0],[e*.129,y+.066,e*.26],.071,bronze,.039,5);
      O(.126*e,y+.051,.26*e+.064,.066,.054,.145,dark);
      R([e*.176,y+h-.4,.093],[e*.236,y+1.071,.123],.057,bronze,.038,5);
      R([e*.236,y+1.071,.123],[e*.109,y+.9+i*.09,.29],.038,bronze,.032,5)}if(i%2)O(0,y+1.13,.342,.238,.19,.196,bronze);
      if(i===2){O(.22,y+h,.012,.089,.12,.094,bronze);
      R([.2,y+h-.1,0],[-.22,y+h-.25,-.1],.125,bronze)}post(0,0,.363,y+h)}at(-5.34,.52);
      const dogBase=grade(0,0);
      dog(dogBase,.82,dark);
      // Match the downhill bronze from tail to muzzle.
      contact(-.0132,0,1.109,.34,dogBase+.689);
      break;
    }
    case 'hibernia-countess':{
      plinth(.609,2.04,1.23,stone);
      at(-.31,0);
      figure(.61,1.048,bronze,[[[-.27,1.148,.022],[-.207,.91,.131]],[[.34,1.177,.056],[.404,.944,.158]]],{style:'hat long',skirt:.91});
      R([-.19,2.087,.089],[.18,1.65,.165],.038,dark);
      at(.485,0,-.61);
      dog(.61,1.06,bronze);
      break;
    }
    case 'hibernia-linesman':{
      figure(.02,1.12,bronze,[[[-.12,1.137,.266],[.123,1.22,.491]],[[.35,1.144,.164],[.43,1.079,.375]]],{lean:-.28,style:'hat',feet:[[-.41,0,-.21],[.36,0,.31]]});
      line([[-1.35,.033,.17],[-.39,.36,.31],[.118,1.36,.554],[.48,1.211,.42],[1.472,.25,.28]],.048,dark);
      for(let i=0;i<3;i++)ring(-.891,.047+.079*i,0,.46-i*.042,.044,bronze);
      contact(.0555,.0355,2.901,1.135,1.98);
      break;
    }
    case 'hibernia-jokers-chair':{
      for(let e of sides){for(let b of sides)R([e*.446,-.071,b*.378],[e*.366,.57,b*.305],.052,bronze,.083);
      line([[e*.34,.51,.31],[e*.474,.783,.146],[e*.371,.891,-.32],[e*.448,1.393,-.39]],.063,bronze)}B(0,.529,0,.789,.112,.71,bronze);
      O(0,1.034,-.333,.381,.537,.077,bronze);
      for(let i=-1;i<=1;i++){line([[i*.169,1.35,-.28],[i*.314,1.748-.094*i*i,-.281],[i*.619,1.57,.021]],.083,bronze);
      O(i*.619,1.51,.028,.079,.086,.079,gold)}
      contact(0,-.009,1.034,.878,1.82);
      // The jester cap extends past the arms only near the centreline.
      contact(0,.014,1.396,.19,1.66);
      break;
    }
    case 'hibernia-lynott':{
      D(0,0,-.03,.282,.72,slate);
      figure(.252,1.16,bronze,[[[-.34,1.131,.104],[-.132,.974,.291]],[[.461,1.104,.08],[.616,1.19,.29]]],{style:'curl',feet:[[-.28,0,.12],[.25,0,-.163]]});
      for(let i=0;i<15;i++)O(.162*S(i*Tau/15),2.235+.137*C(i*Tau/15),-.052,.092,.098,.103,dark);
      O(-.261,1.319,.301,.323,.223,.083,dark,.24);
      O(-.031,1.371,.311,.192,.178,.076,dark);
      B(.491,1.56,.318,1.324,.103,.062,bronze,0,.277);
      B(1.154,1.743,.318,.241,.156,.073,dark,0,.277);
      for(let i=0;i<4;i++){R([-.36,1.328+i*.014,.393],[1.189,1.753+i*.014,.39],.004,gold,.004,4);
      O(1.051+i*.058,1.824+i*.018,.329,.021,.031,.019,gold)}R([-.402,1.431,.168],[.207,1.944,.101],.047,dark);
      post(0,0,.69,2.4);
      break;
    }
    case 'hibernia-crosbie':{
      plinth(.817,1.027,.934,light);
      figure(.819,.827,bronze,[[[-.26,1.11,-.09],[-.074,.984,-.211]],[[.298,1.162,.006],[.106,1.266,.233]]],{style:'curl',lean:-.142});
      for(let e of sides)B(e*.101,1.458,.01,.174,.36,.289,dark,0,e*.058);
      O(0,2.108,-.049,.059,.046,.083,bronze);
      line([[-.14,1.97,-.166],[.038,1.881,.142],[.24,1.95,.019]],.032,dark);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.63,metalness:.22});
  reliefFinish(finish);
  const mesh=new T.Mesh(geometry,finish);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>finish.dispose());
  parent.add(mesh);
}
