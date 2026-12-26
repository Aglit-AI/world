import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original proportional studies, +z is the face of the work before yaw.
// All the modelling helpers below take local metres except figure (fraction of height).
export function siam({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {vertices,rgb,indices,base,frame,grade,post,contact,block:B,oval:O,
    beam:L,disk:D,tube:C,hoop:H,grid:G,path}=sculpture(x,z,ground,store,offset);
  const {PI,sin,cos}=Math,tau=2*PI, sides=[-1,1];
  const bronze=0x52645d,shade=0x293937,edge=0x97815c,gold=0xe4af43,sun=0xffdb75,
    white=0xeee8d9,stone=0xb4a68f,deep=0x77695c,brick=0xa3573b,red=0xbf3822;
  const ring=(n,r,fn,start=0)=>{for(let j=0;j<n;j++){
    const t=start+tau*j/n;frame(r*sin(t),r*cos(t),t);fn(j,t);
  }frame()};
  function pad(w,d,h,k=stone){
    const low=Math.min(-.18,...sides.flatMap(i=>sides.map(j=>grade(i*w/2,j*d/2)-.15)));
    B(0,(low+h*.13)/2,0,w,h*.13-low,d,deep);
    B(0,h*.55,0,w*.82,h*.86,d*.82,k);
    B(0,h*.92,0,w*.92,h*.16,d*.92,k);
    B(0,h*.22,0,w*.9,h*.08,d*.9,k);contact(0,0,w,d,h);
  }
  function turn(profile,n=24){
    for(const [y,h,r,t,k] of profile)D(0,0,y,h,r,k,t,n);
  }
  function face(y,u,k,hair=shade,b=0){
    const e=(a,v,c,w,h,d,m=k,l=0)=>O(a*u,y+v*u,b+c*u,w*u,h*u,d*u,m,l,0,7);
    e(0,0,0,.47,.6,.49);e(0,-.23,.14,.367,.37,.37);
    e(0,.34,-.055,.49,.35,.5,hair);e(0,-.11,.485,.083,.166,.105);
    e(0,-.31,.468,.143,.029,.043,deep);
    for(const s of sides){
      e(s*.46,-.07,0,.094,.18,.1);
      e(s*.18,.078,.449,.145,.044,.048,k,.17*s);
      e(s*.18,.002,.449,.104,.021,.035,shade,.07*s);
    }
  }
  // Right and left wrists, in fractions of the standing height.
  function figure(y,h,hat,R,A,robe=.48,k=bronze,trim=edge,riding=false){
    const p=([a,v,b])=>[a*h,y+v*h,b*h];
    const rod=(a,b,r,t=r,m=k)=>L(p(a),p(b),h*r,m,h*t,8);
    const egg=(a,w,v,d,m=k)=>O(...p(a),h*w,h*v,h*d,m,0,0,6);
    for(const s of sides){
      const foot=[s*(riding?.175:.071),riding?.27:.026,s*.045];
      const knee=[s*(riding?.184:.06),riding?.444:.275,riding?.19:.04];
      rod([s*.052,.51,0],knee,.071,.05);rod(knee,foot,.048,.03);
      egg(foot,.045,.032,.086,shade);
      const hand=s<0?R:A, elbow=[s*.155,.60+Math.max(0,hand[1]-.59)*.49,.04];
      rod([s*.101,.769,0],elbow,.052,.039);rod(elbow,hand,.039,.023);
      egg(hand,.034,.045,.03);egg([hand[0]-s*.029,hand[1]+.012,hand[2]+.014],.014,.025,.014);
      for(let j=0;j<3;j++)egg([hand[0],hand[1]+j*.013-.019,hand[2]+.023],.023,.006,.01);
    }
    egg([0,.736,0],.145,.084,.083);
    rod([0,.51,0],[0,.76,0],.088,.117);
    rod([0,robe,0],[0,.575,0],.131,.089);
    rod([0,.555,0],[0,.579,0],.105,.102,trim);
    rod([0,.758,0],[0,.88,0],.045);
    rod([-.102,.78,.061],[.086,.567,.069],.014,.012,trim);
    face(y+h*.885,h*.092,k);
    if(hat==='cap'||hat==='helm')D(0,0,y+h*.922,h*.01,h*(hat==='helm'?.118:.072),k,undefined,16);
    D(0,0,y+h*.925,h*.043,.054*h,k,h*(hat==='cap'?.068:.034),12);
    if(hat!=='cap')D(0,0,y+h*.968,h*(hat==='spire'?.092:.031),h*.034,trim,h*.006,10);
  }
  function cavalry(taksin){
    const y=taksin?4.1:6.25;
    pad(2.55,5.5,y);
    B(0,2.5,2.27,1.46,1.6,.09,bronze);
    O(0,y+2,0,.61,.73,1.57,bronze);
    O(0,y+2.06,-1.05,.66,.79,.73,bronze);
    L([0,y+2,1],[0,y+3.18,1.55],.61,bronze,.32);
    O(0,y+3.07,1.89,.3,.35,.73,bronze,0,.56);
    C([[0,y+2.32,-1.42],[0,y+2,-1.92],[.28,y+.5,-2.18]],.147,shade);
    for(const s of sides){
      L([s*.16,y+3.33,1.62],[s*.22,y+3.73,1.55],.09,bronze,.01);
      O(s*.263,y+3.19,1.92,.05,.06,.05,shade);
      C([[s*.23,y+2.91,2.31],[s*.4,y+2.76,1.4],[s*.23,y+3.12,.5]],.033,edge);
      for(const j of sides){
        const lift=s===-1&&j===1;
        const knee=[s*.42,y+1+(lift?.49:0),j*1.17+(lift?.61:0)];
        const hoof=[s*.46,y+(lift?.84:.09),j*1.19+s*.28];
        L([s*.4,y+2.1,j*1.06],knee,.285,bronze,.15);
        L(knee,hoof,.14,bronze,.1);O(...hoof,.16,.14,.22,shade);
      }
    }
    B(0,y+2.51,0,1.2,.25,1.1,shade);
    figure(y+1.17,3.8,taksin?'helm':'cap',taksin?[-.24,.81,.16]:[-.048,.56,.17],[.07,.55,.18],.46,bronze,edge,true);
    if(taksin)L([-.9,y+4,.55],[-1.21,y+5.36,1.83],.075,edge,.014);
  }
  function lotus(y,r,k){
    D(0,0,y,r*.29,r,k,r*.94);
    ring(24,r*.92,()=>O(0,y+r*.16,0,r*.126,r*.197,r*.061,sun,0,.39,7));
    post(0,0,r,y+r*.29);
  }
  function sage(y,h,k,walk=false){
    const m=k===gold?sun:k===bronze?edge:white;
    const p=(a,v,b)=>[a*h,y+h*v,b*h];
    const egg=(a,v,b,w,l,d,c=k,t=0)=>O(...p(a,v,b),w*h,l*h,d*h,c,t,0,10);
    const limb=(a,b,r,t)=>L(p(...a),p(...b),r*h,k,t*h);
    const stand=walk||id==='siam-roi',u=stand?.114:.17;
    if(stand){
      for(const s of sides){
        const q=walk?.083*s:0;
        limb([s*.052,.43,0],[s*.05,.039,q],.072,.033);
        egg(s*.05,.027,q+.027,.042,.029,.084);
      }
      D(0,0,y+.122*h,.44*h,.134*h,k,.083*h);
      for(let j=-4;j<=4;j++)limb([j*.025,.125,.087-.003*j*j],[j*.015,.55,.077-.002*j*j],.009,.004);
    }else{
      egg(0,.125,0,.34,.14,.22);
      for(const s of sides){
        egg(s*.19,.103,.066,.155,.095,.139);
        egg(-s*.08,.077,.159,.208,.053,.085,k,s*.16);
      }
    }
    const shoulder=stand?.74:.62,belly=stand?.55:.32,wide=stand?.119:.194;
    egg(0,belly,0,wide*.89,stand?.22:.244,wide*.73);
    egg(0,shoulder-.05,0,wide*1.12,wide*.83,wide*.71);
    limb([0,shoulder,0],[0,.837,0],u*.58,u*.42);
    for(let j=0;j<3;j++)C([p(wide*.75,shoulder+.024,.051),p(.042,shoulder-.06-j*.018,wide*.76),p(-wide*.87,belly,.048)],h*.008,m);
    face(y+h*(stand?.862:.791),h*u,k,k);
    egg(0,.916,-.01,u*.27,.047,u*.28);
    limb([0,.936,0],[0,1,.015],u*.184,.002);
    for(const s of sides){
      egg(s*u*.45,stand?.82:.728,0,u*.077,u*.31,u*.11);
      const raised=stand&&s===(walk?1:-1),down=!stand&&s<0;
      const a=[s*wide*.91,shoulder-.046,0],b=[s*wide*1.24,stand?.54:.369,.042];
      const c=raised?[s*.147,.69,.146]:stand?[s*.139,.371,.04]:down?[-.281,.152,.183]:[.027,.21,.18];
      limb(a,b,wide*.33,wide*.25);limb(b,c,wide*.25,wide*.14);
      egg(...c,.032,.043,.022);
      for(let j=-2;j<3;j++)limb([c[0]+j*.011,c[1],c[2]],[c[0]+j*.013,c[1]+(raised?.078:-.071)+.003*j*j,c[2]+.02],.006,.004);
    }
  }
  function royal(hat,right,left,hem,coat=false){
    frame(0,0,PI/2);pad(8.8,7.8,3.8,deep);
    B(0,2,3.23,4,1.42,.17,bronze);
    figure(3.8,13.9,hat,right,left,hem,bronze,edge);
    if(coat)for(let j=0;j<6;j++)O(0,12+j*.39,1.52,.105,.102,.1,edge,0,0,6);
    for(const s of sides)B(s*1.47,14.58,0,1.18,.31,1.44,edge,0,s*-.19);
  }
  function blade(a,y,b,c,v,d){
    L([a,y,b],[c,v,d],.172,edge,.049);
    B(a,y,b,1.02,.21,.29,edge);
    L([a,y,b],[a,y-.84,b],.13,shade);
  }
  // Painted gate guardians. The small faces are raised masks, not flat badges.
  function mask(y,r,k,b=0){
    O(0,y,b,r,r*.98,r*.92,k,0,0,10);
    O(0,y-.39*r,b+.68*r,.83*r,.45*r,.39*r,red,0,0,8);
    for(const s of sides){
      const e=(a,v,z,w,h,d,m,l=0)=>O(a*r*s,y+r*v,b+r*z,w*r,h*r,d*r,m,l*s,0,7);
      e(.45,.14,.83,.37,.23,.13,white,.19);e(.42,.16,.95,.114,.15,.066,shade);
      e(.48,.41,.78,.48,.102,.104,gold,.31);
      e(.32,-.35,1,.34,.093,.094,white);
      L([s*.58*r,y-.59*r,b+.95*r],[s*.91*r,y+.03*r,b+1.11*r],.14*r,white,.006,7);
      L([s*.88*r,y-.35*r,b],[s*1.4*r,y+.82*r,b-.18*r],.28*r,gold,.002,8);
    }
    O(0,y-.098*r,b+.95*r,r*.25,r*.16,r*.23,k,0,0,7);
  }
  function sentry(yaw,k,cloth,crown,trunk=0){
    frame(0,0,yaw);pad(1.93,1.66,.53);
    for(const s of sides){
      const a=.34*s;
      L([a,.69,0],[a*.75,2.29,0],.214,k,.34);
      O(a,.717,.148,.243,.172,.433,k,0,0,9);
      for(const v of [.862,1.02,1.6])D(a,0,v,.082,.263,gold,.256,10);
      for(let j=0;j<4;j++)B(a,.92+j*.158,.23,.114,.114,.065,cloth,0,.78);
      L([s*.47,3.35,0],[s*.79,2.72,.21],.28,k,.221);
      L([s*.79,2.72,.21],[0,2.95+s*.16,.79],.216,k,.161);
      L([s*.62,3.12,0],[s*.98,3.91,-.11],.25,gold,.012);
      O(s*.054,2.95+s*.16,.79,.253,.182,.2,k,0,0,8);
      for(let j=-1;j<3;j++)O(s*.047,2.93+s*.16+j*.066,.926,.177,.042,.071,k,0,0,6);
      B(s*.32,2,.41,.48,1.05,.17,cloth,0,s*.36);
      B(s*.37,2,.515,.08,1.1,.07,gold,0,s*.36);
    }
    turn([[1.73,.64,.685,.441,cloth],[2.37,.9,.44,.657,k],[3.27,.31,.67,.37,gold]]);
    for(let j=0;j<5;j++)D(0,0,2.13+.084*j,.053,.561-.016*j,j%2?cloth:gold,undefined,16);
    for(let j=-3;j<=3;j++)B(j*.137,3.4,.56-.013*j*j,.104,.104,.05,cloth,0,PI/4);
    L([0,.55,.79],[0,3.27,.79],.19,gold,.102);
    for(let j=0;j<12;j++)D(0,.79,.61+j*.18,.092,.207-j*.006,j%2?cloth:gold,undefined,10);
    O(0,3.32,.79,.145,.182,.145,sun);
    mask(3.931,.484,k);
    if(trunk)C([[0,3.91,.5],[0,3.6,.784],[trunk*.248,3.48,.92],[trunk*.37,3.69,.913]],.105,k);
    D(0,0,4.18,.21,.576,gold,.544);
    for(let j=0;j<5;j++)D(0,0,4.39+j*.134,.133,.49-j*.083,j%2?cloth:gold,.38-j*.082,14);
    if(crown==='naga'||crown==='tail'||crown==='feather'){
      for(let j=-3;j<=3;j++){
        const y=5.31-.041*j*j,b=crown==='tail'?-.87:-.07;
        C([[j*.11,4.4,0],[j*.21,4.78,-.21],[j*.231,y,b]],.067,gold);
        if(crown==='naga')O(j*.231,y,b,.104,.17,.149,k,0,0,7);
        else O(j*.231,y-.11,b,.108,.27,.066,cloth,-j*.21,crown==='tail'?-.72:0,7);
      }
    }
    if(crown==='single'||crown==='feather')mask(5,.202,k,.162);
    if(crown==='tiers'||crown==='host'){
      for(const s of sides){
        frame(.271*s*cos(yaw),-.271*s*sin(yaw),yaw);mask(4.59,.172,k,.39);
        if(crown==='host')mask(4.89,.105,k,.25);
      }
      frame(0,0,yaw);mask(4.59,.174,k,.47);
      mask(4.94,.149,k,.198);
    }
    D(0,0,5,.43,.116,gold,.002);
    post(0,.79,.205,3.46);
  }
  function forest(beast,crest,wrists,wings=false){
    if(id==='siam-kinnon'||id==='siam-asurawayuphak')frame(0,0,PI);
    D(0,0,-.17,.56,.64,white,.63,8);D(0,0,.39,.11,.58,gold,.51,8);post(0,0,.64,2.26);
    const lion=beast==='lion';
    O(0,1,-.21,.287,.276,lion?.548:.36,gold);
    for(const s of sides){
      for(const j of lion?[1,-1]:[1]){
        const a=.168*s,b=lion?j*.36-.23:s*.093;
        L([a,.97,b],[a,.734,b-.068],.112,gold,.06);
        L([a,.734,b-.068],[a,.54,b],.057,gold,.039);
        O(a,.548,b+.066,.083,.06,.138,sun);
        for(let f=-1;f<=1;f++)O(a+f*.047,.54,b+.166,.025,.038,.05,gold,0,0,6);
      }
      const h=wrists[s<0?0:1];
      L([s*.168,1.534,0],[s*.311,1.287,.06],.074,gold,.058);
      L([s*.311,1.287,.06],h,.055,gold,.037);
      O(...h,.064,.066,.054,sun);
      for(let f=-1;f<=1;f++)O(h[0]+f*.022,h[1]+.044,h[2]+.031,.014,.052,.012,gold,-s*.28,0,6);
      if(wings)for(let f=0;f<5;f++)L([s*.235,1.45-f*.04,0],[s*(.65-f*.05),1.64-f*.104,-.22],.052,sun,.004);
    }
    if(lion)C([[0,1,-.61],[.16,1.19,-.94],[.124,1.53,-.87],[0,1.4,-.82]],.046,gold);
    else for(let j=-4;j<=4;j++)C([[0,.94,-.21],[.061*j,.94,-.58],[.092*j,1.61-j*j*.028,-.93]],.049,j%2?gold:sun);
    O(0,1.316,0,.181,.309,.126,gold);O(0,1.49,0,.239,.137,.134,gold);
    D(0,0,1.1,.085,.21,0x997029,.169);D(0,0,1.57,.19,.101,sun,.068);
    if(crest==='giant')mask(1.79,.157,gold);
    else {face(1.776,.229,gold,gold);if(crest==='monkey')O(0,1.72,.099,.126,.078,.105,sun)}
    for(let j=0;j<5;j++)D(0,0,1.88+j*.067,.069,.159-.028*j,gold,.126-.028*j,12);
  }
  function throne(){
    pad(3.6,3.6,.89,white);
    turn([[.89,.32,1.45,1.02,gold],[1.21,.47,1,1.21,0x16796d],[1.68,.13,1.36,1.36,gold]],8);
    for(const i of sides)for(const j of sides){
      const a=i*.81,b=j*.81;
      D(a,b,1.81,1.81,.095,gold,.079,8);
      D(a,b,3.29,.33,.094,sun,.23,8);
      O(i*1.29,1.22,j*1.29,.224,.243,.311,bronze);
      O(i*1.29,1.31,j*1.53,.19,.219,.2,bronze);
      L([i*1.29,1.29,j*1.68],[i*1.29,.98,j*1.82],.061,bronze,.041);
      for(const s of sides)B(i*1.29+s*.103,1,j*1.29,.104,.32,.306,bronze);
    }
    for(let j=0;j<6;j++){
      const r=1.76-j*.25;
      D(0,0,3.6+j*.24,.246,r,j%2?gold:0x147565,r-.4,4);
      D(0,0,3.6+j*.24,.054,r+.04,sun,undefined,4);
    }
    D(0,0,5,.89,.192,gold,.004);
  }
  function elephants(n,r,y,w){
    for(let j=0;j<n;j++){
      if(j===0)continue;
      const s=j%4,t=PI/2*Math.floor(j/4),a=(s-2)*r*.49;
      frame(a*cos(t)+r*sin(t),r*cos(t)-a*sin(t),t);
      O(0,y+w*.67,w*.35,w*.51,w*.64,w*.79,stone,0,0,8);
      O(0,y+w*.86,w*.92,w*.4,w*.46,w*.44,stone,0,0,8);
      for(const i of sides){
        L([i*w*.28,y,w*.52],[i*w*.28,y+w*.68,w*.52],.15*w,stone,.188*w,6);
        O(i*.41*w,y+.83*w,.74*w,w*.22,w*.37,w*.12,deep,0,0,6);
        L([i*.215*w,y+.72*w,w*1.22],[i*.258*w,y+.43*w,1.61*w],.069*w,white,.002,6);
      }
      L([0,y+.82*w,1.24*w],[0,y+.09*w,1.42*w],w*.139,stone,w*.068,7);
    }
    frame();
  }
  switch(id){
    case 'siam-swing':{
      turn([[-.3,.62,6,6,white],[.32,.34,5.5,5.3,stone]]);
      for(const i of sides){
        const a=3.55*i;
        D(a,0,.66,20,.51,red,.34);
        for(const j of sides)L([a+i*.85,.65,j*.65],[a,19,j*.34],.29,red,.2);
        for(const y of [1,1.6,15.5,18.4,19.6])D(a,0,y,.16,.61,0x89291c);
        post(a,0,1.1,20);
        C([[0,20,0],[a,20.44,0],[i*5,21,0],[i*5.6,21.7,0]],.18,red);
        for(let j=0;j<7;j++)L([i*j*.74,19,0],[i*(j+.48)*.74,20+j*j*.022,0],.115,red);
      }
      B(0,19,0,10.7,.61,.93,red);B(0,16.5,0,8,.52,.69,red);post(0,0,5.9,.66);
      break;
    }
    case 'siam-democracy':{
      turn([[-.3,1,10,10,stone],[.7,1,9,7,white],[1.7,3.8,4,4,white],[5.5,.54,4.6,4.6,stone],[6.04,1,1.2,2.8,gold],[7.04,.65,1.2,2.36,sun]],6);
      B(0,8,0,3,.74,1.63,gold);post(0,0,9,2);
      ring(4,19,()=>{
        pad(6,9,3);
        for(let j=0;j<7;j++){
          const h=21-j*1.78;
          B(0,3+h/2,2.7-j*.94,2.24+j*.1,h,1.04,white,0,0,.064);
          for(const s of sides)B(s*(1.16+j*.05),3+h*.49,2.7-j*.94,.09,h*.97,.18,stone,0,0,.064);
        }
        for(const s of sides)for(let j=0;j<6;j++){
          O(s*2.49,2.16,j-2.55,.22,.3,.24,deep);
          L([s*2.49,.65,j-2.36],[s*2.49,1.94,j-2.55],.32,deep,.41);
        }
      },PI/4);
      break;
    }
    case 'siam-victory':{
      turn([[-.4,2.4,16,15,stone],[2,3,12,10,deep],[5,2,9,8,stone],[7,4,5,5,deep]],10);
      post(0,0,15,7);
      ring(5,2.5,()=>{
        B(0,10,0,3.6,6,3.4,stone);
        G(4,1,(u,v)=>[(1-v)*1.93*sin(tau*u),12+37*v,(1-v)*1.53*cos(tau*u)-v*2.5],white);
        L([0,12,1.53],[0,48,-2.42],.13,stone,.025);
        B(0,12,1.4,4,.62,1.9,white);
      });
      ring(5,6.3,j=>{
        const a=.5+j*.065;
        L([0,8.8,0],[0,10.19,0],.33,bronze,.54);O(0,10.62,0,.273,.38,.281,bronze,0,0,8);
        D(0,0,10.87,.17,j%2?.32:.41,shade,.24,9);
        for(const s of sides){
          L([s*.29,7,s*.13],[s*.223,8.88,0],.149,bronze,.248);
          L([s*.41,10.09,0],[s*.59,9.33,.19],.193,bronze,.137);
          L([s*.59,9.33,.19],[s*.48,7+a*4,.5],.132,bronze,.084);
        }
        if(j<3)L([-.68,7,.58],[-.66,11,.6],.083,shade);
      });
      break;
    }
    case 'siam-rider':{
      frame(0,0,.74);cavalry(false);
      break;
    }
    case 'siam-taksin':{
      frame(0,0,1.57);cavalry(true);
      break;
    }
    case 'siam-founders':{
      frame(0,0,PI/2);pad(5.7,2.95,1.65);
      frame(.35,1.4,1.89);figure(1.65,2.7,'spire',[-.16,.45,.05],[.14,.62,.15],.25);
      frame(0,0,PI/2);figure(1.65,2.7,'spire',[-.11,.57,.13],[.27,.64,.24],.29);
      frame(.35,-1.4,1.18);figure(1.65,2.7,'spire',[-.12,.69,.15],[.06,.58,.13],.24);
      L([-.29,1.67,.28],[-.3,3.41,.32],.048,edge);
      break;
    }
    case 'siam-walking':{
      frame(0,0,PI/2);pad(6.3,5.8,1.5);lotus(1.5,2.5,bronze);sage(2.2,15.875,bronze,true);
      break;
    }
    case 'siam-roi':{
      pad(17,14,8.35);sage(8.35,59.2,gold);
      for(const s of sides)L([s*7,15,-1],[s*6,49,-1],1.7,gold,1.1);
      break;
    }
    case 'siam-muang':{
      frame(0,0,PI/2);D(0,0,-1,3.4,32,deep);post(0,0,32,11);sage(2.4,89.6,gold);
      for(let j=0;j<5;j++)O(-25+j*1.28,10+j*.29,18,.71,5.1,.88,sun,0,0,8);
      break;
    }
    case 'siam-erawan':{
      turn([[-1,3,18,17,deep],[2,10,15,15,0xc48073],[12,3,17,18,0xb45848]]);
      post(0,0,17,15);ring(24,14.9,()=>B(0,7,0,1.3,10,1.2,0x9e5242));
      O(0,31,-3,9,9.1,12,shade);
      for(const s of sides)for(const t of sides){
        L([s*5,15,t*6-3],[s*5,31,t*6-3],2.36,shade,3.23);
        D(s*5,t*6-3,16,.58,2.52,edge);
      }
      for(let i=-1;i<=1;i++){
        frame(0,-2,i*1.09);
        O(0,36,10,5.45,6.3,6,shade);
        for(const s of sides){
          O(s*4.98,35,8,3.6,5.69,1,shade,s*.35);
          O(s*3.4,35,14,.56,.39,.51,edge);
          C([[s*2,32,13],[s*3,29,17],[s*3.4,30,21]],.51,edge);
        }
        C([[0,35,14],[0,29,16],[1,22,18],[3,24,19]],1.51,shade);
        for(let j=0;j<3;j++)D(0,10,40+j,.82,4-j,edge,3-j,14);
        D(0,10,42.5,1.5,1.4,shade,.1);
      }
      break;
    }
    case 'siam-naga':{
      turn([[-.4,1.5,6,6,deep],[1.1,1.2,6,5,stone]]);
      for(let j=0;j<4;j++)H(0,2.6+j,0,4.3-j*.19,.68,stone,PI/2,0,24);
      post(0,0,6,6);sage(5.8,10,stone);
      for(let j=-3;j<=3;j++){
        const a=j*2.03,y=23-j*j*.56;
        C([[0,2,-3],[j,12,-4],[a,y-3,-3],[a,y,-1]],.81,deep);
        O(a,y-1,-2,1.13,2.2,1.17,stone,-j*.17,0,9);
        O(a,y,-.55,.88,.76,1.65,stone,0,0,9);
        L([a,y,-1],[a+j*.17,y+2,-1.56],.54,deep,.01);
        for(const s of sides)O(a+s*.61,y+.15,.34,.16,.18,.16,shade,0,0,6);
      }
      break;
    }
    case 'siam-wheel':{
      D(0,0,-.31,.45,10,deep,10,36);
      ring(16,8,j=>{
        if(!j)return;
        const h=1.65+.85*sin(j*PI/16);
        D(0,0,-.1,.53,1,stone,1,10);
        O(0,.43+h*.49,0,.44,h*.37,.41,stone,0,0,7);
        O(0,.43+h*.92,0,.32,.4,.37,stone,0,0,7);
        for(const s of sides)L([s*.34,h*.83,0],[s*.51,h*(.75+s*.3*sin(j)),.31],.122,stone);
        post(0,0,.97,3);
      });
      O(0,2.39,0,1.19,2.28,1.17,stone);
      H(0,1.83,8,1.86,.63,stone);O(0,4,8,2,1.26,1.1,stone);
      for(const s of sides){O(s*.74,4,9,.34,.36,.17,shade);post(s*1.97,8,.6,4)}
      post(0,0,1.18,4);
      break;
    }
    case 'siam-hands':{
      for(const s of sides){
        B(s*2.41,.05,0,3.21,.35,6.8,deep);
        contact(s*2.41,0,3.21,6.8,1.6);
        for(let j=0;j<19;j++){
          const a=s*(1.19+j%5*.59),b=Math.floor(j/5)*1.54-2.44,y=.82+.32*sin(j*9+s);
          L([a,.14,b],[a-.18*s,y,b],.108,white,.062,6);
          O(a-.18*s,y+.1,b,.14,.16,.069,white,s*.21,0,6);
          for(let f=-2;f<=2;f++)L([a-.18*s+.046*f,y+.14,b],[a-.23*s+.087*f,y+.44-.038*f*f,b+.07],.027,white,.014,4);
        }
      }
      break;
    }
    case 'siam-kinnaree':{
      for(const s of sides){
        frame(s*2,0,-s*.55);D(0,0,-.15,.48,.91,white);post(0,0,.86,2.7);
        figure(.3,2.68,'spire',[-.031,.74,.16],[.031,.74,.16],.41,white,white);
        O(0,1.4,-.38,.61,.47,.86,white);
        for(let j=-4;j<=4;j++)C([[0,1.36,-.27],[j*.108,1.61,-1],[j*.135,2.49-j*j*.043,-1.75]],.077,white);
      }
      break;
    }
    case 'siam-gate':{
      for(const s of sides){
        frame(s*2.36,0,-s*.29);pad(2,2,.73);
        figure(.73,4.1,s<0?'spire':'helm',[-.19,.72,.23],[.131,.66,.19],.27,white,stone);
        O(0,4.31,.03,.41,.44,.4,white);
        for(const i of sides){
          O(i*.17,4.38,.39,.098,.079,.046,shade);
          L([i*.23,4.13,.39],[i*.34,4.39,.51],.086,white,.009);
          for(let j=0;j<6;j++)C([[i*.4,2+j*.21,0],[i*.94,2.36+j*.2,-.32],[i*1.1,2.89+j*.28,-.59]],.074,white);
        }
      }
      break;
    }
    case 'siam-ram':{
      royal('spire',[-.12,.58,.1],[.09,.63,.14],.28);
      L([-1.7,11.9,1.3],[2.55,6,.46],.29,shade,.19);
      break;
    }
    case 'siam-naresuan':{
      royal('helm',[-.21,.69,.16],[.154,.53,.11],.36);
      blade(-2.92,13.4,2.2,-4.31,18,3.81);
      break;
    }
    case 'siam-narai':{
      royal('spire',[-.141,.46,.11],[.149,.701,.15],.33);
      L([2.07,4,2.08],[2.07,14.6,2.08],.135,edge);O(2.07,14.7,2.08,.27,.4,.28,gold);
      break;
    }
    case 'siam-thonburi':{
      royal('helm',[-.217,.552,.17],[.121,.57,.139],.412);
      blade(-3,11.45,2.36,-4.6,6.28,3.04);
      break;
    }
    case 'siam-rama':{
      royal('spire',[-.116,.61,.156],[.136,.539,.123],.21);
      L([-1.62,12.28,2.17],[1.92,11.32,1.71],.22,edge);
      for(let j=0;j<4;j++)D(0,0,16.93+j*.32,.31,.72-j*.13,edge,.59-j*.13,10);
      break;
    }
    case 'siam-mongkut':{
      royal('cap',[-.14,.51,.127],[.13,.67,.16],.252,true);
      L([-1.94,4,1.77],[-1.94,11.19,1.77],.118,edge);
      D(0,0,16.86,.9,.84,bronze,.43);
      break;
    }
    case 'siam-chula':{
      royal('cap',[-.138,.467,.098],[.154,.563,.107],.463,true);
      blade(2.14,11.62,1.49,2.69,4.03,1.4);
      for(const s of sides)O(s*.208,15.9,.58,.27,.084,.089,shade,-s*.29);
      break;
    }
    case 'siam-suriyaphop':{
      sentry(-PI/2,red,0x126550,'shoot');
      break;
    }
    case 'siam-intarachit':{
      sentry(-PI/2,0x167644,0x972924,'shoot');
      break;
    }
    case 'siam-mangkonkan':{
      sentry(-PI/2,0x318252,0x23477b,'naga');
      break;
    }
    case 'siam-wirunhok':{
      sentry(-PI/2,0x193977,red,'naga');
      break;
    }
    case 'siam-thotsakhirithon':{
      sentry(PI,0x90282a,0x236959,'shoot',1);
      break;
    }
    case 'siam-thotsakhiriwan':{
      sentry(PI,0x117354,red,'shoot',-1);
      break;
    }
    case 'siam-chakkrawat':{
      sentry(PI/2,white,0x1e8071,'feather');
      break;
    }
    case 'siam-atsakanmala':{
      sentry(PI/2,0x743c82,0x286e51,'single');
      break;
    }
    case 'siam-thotsakan':{
      sentry(PI/2,0x147346,0xa42c2a,'tiers');
      break;
    }
    case 'siam-sahatsadecha':{
      sentry(PI/2,white,0x265f8c,'host');
      break;
    }
    case 'siam-maiyarap':{
      sentry(PI/2,0xb891cc,0x277460,'tail');
      break;
    }
    case 'siam-wirunchambang':{
      sentry(PI/2,0x202e69,0x9a2d3b,'tail');
      break;
    }
    case 'siam-theppaksi':{
      forest('bird','man',[[-.4,1.37,.31],[.19,1.62,.204]],true);
      L([-.4,1.29,.28],[-.61,2.07,.47],.041,sun,.004);B(-.4,1.43,.31,.22,.038,.046,gold);
      break;
    }
    case 'siam-thepnorasi':{
      forest('lion','man',[[-.127,1.51,.21],[.366,1.55,.19]]);
      L([.366,1.46,.19],[.366,1.79,.19],.013,gold);
      for(let j=-2;j<=2;j++)O(.366+j*.037,1.799,.19,.039,.092,.051,sun,-j*.34);
      break;
    }
    case 'siam-singhaphanon':{
      forest('lion','monkey',[[-.412,1.56,.163],[.117,1.31,.216]]);
      D(-.412,.163,.73,1.19,.026,gold);O(-.412,1.92,.163,.081,.124,.081,sun);
      break;
    }
    case 'siam-apsonsi':{
      forest('lion','woman',[[-.049,1.549,.244],[.049,1.549,.244]]);
      for(const s of sides)C([[s*.16,1.54,0],[s*.31,1.19,-.14],[s*.32,1.05,-.52]],.041,sun);
      break;
    }
    case 'siam-asurapaksi':{
      forest('bird','giant',[[-.43,1.65,.09],[.367,1.22,.202]],true);
      for(const s of sides)L([s*.19,1.39,0],[s*.401,1.84,-.123],.09,sun,.004);
      break;
    }
    case 'siam-kinnon':{
      forest('bird','man',[[-.14,1.56,.23],[.41,1.59,.052]]);
      for(const s of sides)for(let j=0;j<5;j++)O(s*(.22+j*.019),1.11+j*.072,-.3,.055,.22,.096,sun,s*.27,-.62,7);
      break;
    }
    case 'siam-asurawayuphak':{
      forest('bird','giant',[[-.31,1.389,.229],[.197,1.56,.202]]);
      L([-.37,1.372,.239],[.49,1.683,.189],.034,gold,.048);O(.49,1.68,.189,.115,.138,.116,sun);
      break;
    }
    case 'siam-seals':{
      throne();D(0,0,1.81,.63,.39,gold,.082);
      for(const s of sides)for(let j=0;j<6;j++)L([0,2.51,.31],[s*(.31+j*.053),2.99-j*.048,.24],.067,sun,.022);
      O(0,2.58,.29,.179,.211,.19,gold);
      for(let j=-1;j<2;j++){B(j*.25,3.17,0,.197,.304,.31,gold);D(j*.25,0,3.32,.226,.162,gold,.009,4)}
      break;
    }
    case 'siam-crown':{
      throne();turn([[1.81,.21,.719,.62,sun],[2.02,.46,.58,.43,gold],[2.48,.38,.49,.25,sun],[2.86,.69,.26,.003,gold]]);
      for(const i of sides)C([[i*.51,2.16,0],[i*.689,2.36,0],[i*.625,2.64,0]],.061,gold);
      break;
    }
    case 'siam-coronet':{
      throne();O(0,2.41,0,.451,.51,.45,deep);
      for(let j=0;j<5;j++)D(0,0,1.82+j*.104,.079,.519-j*.016,gold);
      ring(10,.436,()=>L([0,2.12,0],[0,2.69,.06],.12,sun,.006));
      D(0,0,2.79,.34,.249,gold,.001);
      break;
    }
    case 'siam-pig':{
      pad(1.78,1.31,.47);
      for(let j=0;j<9;j++)O(.49*sin(j*2),.57+j*.076,.23*cos(j*2),.48,.37,.381,deep,j*.32);
      O(0,1.59,0,.616,.346,.294,gold);O(.489,1.62,0,.309,.296,.252,gold);
      O(.776,1.516,0,.128,.104,.148,sun);
      for(const s of sides){
        O(.628,1.689,s*.202,.031,.033,.029,shade);
        L([.442,1.78,s*.148],[.37,2,s*.217],.112,gold,.005);
        O(.88,1.526,s*.067,.012,.031,.025,deep);
        for(const j of sides)L([j*.39,1.56,s*.167],[j*.37,1.105,s*.177],.1,gold,.047);
      }
      C([[-.58,1.66,0],[-.733,1.79,0],[-.658,1.872,.04],[-.621,1.815,.039]],.022,gold);post(0,0,.85,1.83);
      break;
    }
    case 'siam-hermit':{
      frame(0,0,-PI/2);pad(1.72,1.32,1.12);
      O(0,1.31,0,.682,.218,.483,bronze);O(0,1.77,0,.32,.528,.243,bronze);
      face(2.39,.307,bronze);D(0,0,2.49,.4,.239,shade,.066);
      O(0,2.194,.144,.115,.181,.078,shade);
      for(const i of sides){
        L([i*.229,2.054,0],[i*.374,1.571,.28],.103,bronze,.065);
        O(i*.37,1.556,.29,.086,.076,.125,edge);
        O(i*.198,1.331,.237,.382,.114,.163,bronze,i*.17);
      }
      D(0,1.36,-.18,.57,.44,stone);O(0,.4,1.36,.278,.082,.246,deep);post(0,1.36,.44,.46);
      break;
    }
    case 'siam-angkor':{
      pad(11.8,7.26,.91);
      for(let j=0;j<3;j++){
        const a=5.26-1.61*j,b=3.16-.829*j,y=1+j*.321;
        B(0,y,0,2*a,.29,2*b,stone);
        for(const s of sides){
          B(0,y+.29,b*s,a*2,.261,.29,deep);B(a*s,y+.29,0,.29,.26,b*2,deep);
          for(let k=-8;k<=8;k++)B(a*k/9,y+.29,b*s,.059,.46,.331,stone);
          for(let k=-5;k<=5;k++)B(a*s,y+.29,b*k/6,.33,.46,.058,stone);
          for(const t of sides)D(s*a,t*b,y+.36,.56,.345,stone,.07,8);
        }
      }
      for(let j=0;j<5;j++){
        const a=j?1.29*(j%2?1:-1):0,b=j?1.02*(j<3?1:-1):0;
        for(let i=0;i<8;i++)D(a,b,1.78+i*(j?.169:.265),j?.18:.28,.46-i*.046,stone,.379-i*.046,8);
      }
      break;
    }
    case 'siam-chang':{
      pad(15,15,2.6);B(0,4,0,12,3,12,deep);elephants(16,6,2.59,2.15);
      turn([[5.46,.88,9,8,stone],[6.34,2.42,7.69,5.55,stone],[8.76,.75,6,5,gold]],8);
      turn([[9.51,1,4.98,4.1,gold],[10.51,4.6,4.1,1.72,gold],[15.11,1,1.95,1.86,sun],[16.11,6,1.7,.04,gold]]);
      post(0,0,8.6,6);
      break;
    }
    case 'siam-luang':{
      pad(54,54,8,brick);B(0,14,0,43,12,43,brick);
      elephants(16,21.6,13,3.29);
      for(let j=0;j<8;j++)B(0,20+3*j,0,38-2.55*j,3.16,38-2.55*j,j%3?brick:deep);
      ring(4,20,()=>{
        contact(0,9,9,16,9);
        for(let j=0;j<14;j++)B(0,j*.72,j*-1+16,8,1.48,1.48,deep);
        B(0,22,0,8,15,4,brick);B(0,21,2.12,5,8,.44,shade);O(0,20,2.49,1.31,2,1,gold);
        for(const i of sides)L([i*4,1,16],[i*4,12,1],.55,stone);
      });
      for(let j=0;j<13;j++)B(6*sin(j*2),45+j*.17,5*cos(j*2),4,3+j%4,4,brick,j);
      contact(0,0,43,43,20);
      break;
    }
    case 'siam-suan':{
      pad(30,30,4);turn([[4,3,17,14,white],[7,3,14,11,gold],[10,2,11,12,gold],[12,4,12,9,gold],[16,8,9,4,gold],[24,3,4.2,4,sun],[27,21,3.8,.008,gold]]);
      ring(4,14,()=>{
        B(0,2,5,5,.45,11,white,0,0,.39);contact(0,5,5,11,4);
        for(const s of sides){
          L([s*2.5,.64,10],[s*2.5,4.74,0],.32,gold);
          O(s*2.5,.98,10,.61,.72,.86,white,0,0,8);
          for(let j=-3;j<=3;j++)L([s*2.5,1.22,10],[s*2.5+j*.24,2.44-.064*j*j,10.29],.145,gold,.068,6);
        }
      });
      break;
    }
    default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const mat=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.55,metalness:.22}));
  const mesh=new T.Mesh(geo,mat);
  mesh.name=work.name;mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
