import * as T from 'three';
import {lotusHall,lotusCourt} from './lotusHall.js';
import {muang,muangBase,muangCourt} from './muang.js';
import {burapha} from './burapha.js';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original proportional studies, +z is the face of the work before yaw.
// All the modelling helpers below take local metres except figure (fraction of height).
siam.muangBase=muangBase;
siam.pavingOutline=id=>id==='siam-muang'?muangCourt:id==='siam-lotus'?lotusCourt:id==='siam-glass'?glassCourt:null;
export function siam({id,x,z,work,outlineOnly},ground,{box,quad,tri,parent},store,offset){
  const kit=sculpture(x,z,ground,store,offset);
  const {vertices,rgb,indices,base,frame,grade,post,contact,block:B,oval:O,
    beam:L,disk:D,tube:C,hoop:H,grid:G,path}=kit;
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
    const stand=walk,u=stand?.114:.17;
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
      // OSM 581896132 (© OpenStreetMap contributors). Local +z follows
      // the long axis east. Heights and stair counts are estimates.
      const yaw=PI/2+.044,deck=1.92,clay=0xbe7759,marble=0xf1e5d1;
      frame(0,0,yaw);
      // Keep paving out of the map silhouette so the flights are legible.
      if(!outlineOnly){
        D(0,0,-.3,.38,39,clay,39,128);post(0,0,39,.08);
        for(const r of [37.9,38.55])H(0,.078,0,r,.052,stone,PI/2,0,128);
        B(0,-.08,46,6,.32,15,clay);contact(0,46,6,15,.08);
      }
      const slab=(u,v,w,d,h,k)=>{
        B(u,h/2,v,w,h,d,k);contact(u,v,w,d,h);
      };
      slab(0,9.5,29.25,41,deck,marble);
      // Concentric risers form the curved east approach. The top landing
      // overlaps the deck, and each tread shares its radius with collision.
      for(let j=0;j<=12;j++){
        const r=9.15-.32*j,h=deck-(12-j)*(deck-.08)/13;
        D(0,27.5,0,h-.006,r,j%2?white:marble,r,96);
        post(0,27.5,r,h);
      }
      for(const s of sides){
        B(s*14.63,1.63,9.5,.12,.17,41,white);
        B(s*14.63,.27,9.5,.24,.34,41,stone);
        B(s*13.9,deck+.005,9.5,.16,.01,40,stone);
      }
      // Side and rear flights are cast against the same solid as their treads.
      function stairs(u,v,w,run,axis){
        for(let j=0;j<12;j++){
          const d=run/12,t=(j+.5)*d,h=deck-(j+1)*(deck-.08)/13;
          slab(u+axis*t,v-(axis?0:t),axis?d:w,axis?w:d,h,j%2?white:0xded3c2);
        }
      }
      stairs(-14.625,0,12.5,5.8,-1);stairs(14.625,0,12.5,4,1);stairs(0,-11,13.2,5.42,0);
      for(const s of sides){
        for(const v of [-9,-6.65,6.65,13,20,27,29.5]){
          const u=s*14;
          slab(u,v,.68,.68,deck+1.04,white);
          D(u,v,deck+1.04,.15,.44,stone,.32,8);
          O(u,deck+1.43,v,.24,.29,.24,white);post(u,v,.34,deck+1.72);
        }
        for(const [v,d] of [[-7.82,2.34],[18.1,22.8]]){
          slab(s*14,v,.26,d,deck+.56,white);
          B(s*14,deck+.61,v,.38,.1,d,stone);
        }
      }
      // Low offering table and matched flower vessels on the eastern axis.
      slab(0,7,2.8,1.05,deck+.82,deep);
      B(0,deck+.88,7,3.05,.12,1.2,red);
      for(const s of sides){
        D(s,7,deck+.94,.48,.14,gold,.23,12);
        for(let j=-2;j<=2;j++){
          const u=s+j*.14,h=deck+1.91-.055*j*j;
          L([s,deck+1.32,7],[u,h,7],.019,0x647047);
          O(u,h,7,.105,.12,.1,j%2?sun:white);
        }
      }
      D(0,7,deck+.94,.29,.28,bronze,.42,16);
      for(let j=-2;j<=2;j++)L([j*.04,deck+1.21,7],[j*.075,deck+1.71,7],.014,red);
      turn([[deck,.24,5.25,5.25,stone],[2.16,.27,5.1,4.65,white],
        [2.43,1.17,4.47,4.47,marble],[3.6,.3,4.47,4.86,white],[3.9,.17,4.86,4.86,stone]],64);
      post(0,0,5.25,2.16);post(0,0,4.65,4.07);
      lotus(4.07,2.52,bronze);
      frame(0,0,yaw);sage(4.8,15.875,bronze,true);
      break;
    }
    case 'siam-roi':{
      burapha(kit,{parent,x,z,work,outlineOnly,store});
      const yaw=work.buildingFootprint?.[2]??1.53779633;
      frame(0,0,yaw);
      turn([[6.06,.41,6.22,6.22,edge],[6.47,.76,6,5.6,gold],[7.23,.73,5.6,6.1,sun],[7.96,.39,6.1,6,gold]],56);
      post(0,0,6.22,8.35,6.06);
      ring(42,5.87,()=>O(0,7.52,0,.435,.61,.29,gold,0,.28,7));
      frame(0,0,yaw);
      for(const k of sides){
        L([k*2,8.9,0],[k*2,20,0],1.31,gold,1.86);
        O(k*2,9.05,1.29,1.41,.81,2.77,gold);
        for(let j=-2;j<=2;j++)O(k*(2+j*.49),8.86,3.86-j*.13,.27,.36,.61,sun,0,0,8);
      }
      // Narrow continuous robe from ankle to shoulder. Section radii also
      // locate the incised curved hems so the seams follow the drape.
      const rows=[[15.25,5.01,3.66],[27.2,4.77,3.66],[37.6,4.71,3.41],[44,4.58,3.35],
        [50,5.6,3.84],[52.4,5.8,3.34],[54.1,2.18,2.02]];
      G(56,rows.length-1,(u,v)=>{
        const [h,a,b]=rows[Math.round(v*(rows.length-1))];
        return [a*sin(tau*u),h,b*cos(tau*u)];
      },gold);
      D(0,0,15.24,.16,3.7,gold);
      for(let j=0;j<8;j++){
        C(path(35,u=>{
          const a=(u-.5)*3.8,h=16+j*4.06+(1-cos(a))*2.91+j*.29*sin(a);
          const k=rows.findIndex(r=>r[0]>=h),[y,w,d]=rows[k-1],[top,W,R]=rows[k],f=(h-y)/(top-y);
          return [(w+f*(W-w))*sin(a),h,(d+f*(R-d))*cos(a)];
        }),.073,0xb07523,false,5,36);
      }
      C([[1.08,52.6,3.3],[.94,50,3.82],[.82,44,3.41],[.77,38,3.47],[-1.02,37.95,3.43]],.12,sun);
      D(0,0,53,3.5,2.02,gold,1.78);
      face(58.3,6.27,gold,gold);
      for(let j=0;j<7;j++){
        const r=3.02*Math.sqrt(1-(j/7)**2),h=60.03+j*.51,n=30-j*3;
        for(let k=0;k<n;k++){
          const a=tau*(k+j*.5)/n;
          D(r*sin(a),-.19+r*cos(a),h,.72,.31,gold,.025,6);
        }
      }
      D(0,-.19,62.42,1.7,1.22,gold,.84);
      D(0,-.19,64.12,3.43,.84,sun,.04);
      for(const k of sides){
        const elbow=[k*6.08,41.95,.65];
        O(k*5.17,50.53,.07,1.44,2.08,1.57,gold);
        L([k*5.17,51,.07],elbow,1.49,gold,1.16);
        O(...elbow,1.16,1.16,1.16,gold);
      }
      L([6.08,41.95,.65],[5.44,50.35,4.9],1.18,gold,.84);
      O(5.44,51.56,4.98,1.19,1.93,.66,gold);
      L([4.53,51.2,5.07],[4.08,52.76,5.36],.38,gold,.27);
      L([-6.08,41.95,.65],[-6.56,30.48,1.59],1.17,gold,.78);
      O(-6.56,30.32,2.67,1.08,.62,1.84,gold,0,-.19);
      for(let j=0;j<4;j++){
        L([4.77+j*.46,52.48,5],[4.77+j*.46,55.42-.15*(j-1)**2,5.18],.24,gold,.186);
        L([-7.21+j*.44,30.47,3.46],[-7.21+j*.44,31.12,5.48-.12*j],.23,gold,.18);
      }
      break;
    }
    case 'siam-glass':{
      glassHall(kit,{parent,x,z,work,store,outlineOnly});
      break;
    }
    case 'siam-lotus':{
      lotusHall(kit,{parent,x,z,store,outlineOnly});
      break;
    }
    case 'siam-muang':{
      muang(kit,{parent,x,z,store,outlineOnly});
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
      // The radial approach is west of the court. Use the same site frame
      // for contact boxes, crowns, flowers and the sculpture sequence.
      const angle=work.gateYaw??0;
      const station=t=>frame(8*sin(t+angle),8*cos(t+angle),t+angle);
      for(let j=1;j<16;j++){
        station(j*PI/8);
        const foot=grade(0,0),cap=foot+.43,h=1.65+.85*sin(j*PI/16);
        const low=Math.min(foot,grade(-1,0),grade(1,0),grade(0,-1),grade(0,1))-.12;
        D(0,0,low,cap-low,1,stone,1,16);
        // Cast the draped hem into the cap and return it inside the torso.
        const waist=cap+h*.38;
        D(0,0,cap-.03,waist-cap+.03,.47,stone,.35,16);
        for(let k=-2;k<=2;k++){
          const t=k*.48;
          L([.45*sin(t),cap,.45*cos(t)],[.32*sin(t),waist,.32*cos(t)],.036,stone,.018,6);
        }
        O(0,cap+h*.49,0,.44,h*.37,.41,stone,0,0,10);
        O(0,cap+h*.92,0,.32,.4,.37,stone,0,0,10);
        for(const s of sides)L([s*.26,cap+h*.65,0],[s*.51,foot+h*(.75+s*.3*sin(j)),.31],.122,stone);
        post(0,0,.97,cap+.4+h*.92);
      }
      frame(0,0,angle);
      D(0,0,-.19,.48,1.23,deep,1.23,24);
      O(0,2.39,0,1.19,2.28,1.17,stone);
      post(0,0,1.23,4.67);
      const gate=grade(0,8);
      // Estimated mouth tunnel. The lower arc returns below the path,
      // leaving the same opening through both lips and the lining.
      const lip=(u,b,r=0)=>[(1.38+r)*cos(tau*u),gate+1.13+(1.37+r)*sin(tau*u),b];
      G(48,4,(u,v)=>lip(u,6.94+2.12*v),0x706658);
      G(48,4,(u,v)=>lip(u,6.94+2.12*v,.38),stone);
      for(const b of [6.94,9.06]){
        G(48,2,(u,v)=>lip(u,b,.38*v),stone);
        H(0,gate+1.13,b,1.56,.19,stone);
      }
      // Paired swept brows. No lettering without a legible transcription.
      for(const [z0,w,low,high] of [[7.25,2.32,3.14,4.53],[8.92,1.99,2.63,3.47]]){
        const brow=(u,v,d=0)=>{
          const a=2*u-1;
          return [w*a*(.88+.12*v),gate+low-.42*a*a+v*(high-low+.66*a*a+.17*cos(2*PI*a)),z0+d-.24*a*a];
        };
        G(36,4,(u,v)=>brow(u,v,.16),stone);
        G(36,4,(u,v)=>brow(u,v,-.16),deep);
        for(const k of [0,1]){
          G(36,1,(u,v)=>brow(u,k,.32*v-.16),stone);
          G(1,4,(u,v)=>brow(k,v,.32*u-.16),stone);
        }
        for(const v of [.08,.21,.94])C(path(37,(_,i)=>brow(i/36,v,.185)),.047,deep);
        for(let j=0;j<=24;j++){
          const [a,y,b]=brow(j/24,1);
          L([a,y,b],[a*1.025,y+.13,b],.052,stone,.009,5);
        }
      }
      for(const s of sides){
        O(s*1.54,gate+2.42,8,.49,.85,1.11,stone,s*.26);
        O(s*1.53,gate+2.43,9.1,.33,.34,.15,deep);
        O(s*1.53,gate+2.43,9.19,.24,.24,.15,stone);
        contact(s*1.54,8,.77,2.32,gate+3.35);
        // Flower offerings on the neighboring stone figures.
        station(s*PI/8);
        const flowers=grade(0,0)+1.78;
        for(let j=0;j<=16;j++){
          const a=j*PI/16;
          O(.37*cos(a),flowers-.49*sin(a),.36,.077,.081,.079,
            j%4===0?white:j%3===0?0xd94451:0xffaa17,0,0,6);
        }
        frame(0,0,angle);
      }
      contact(0,8,2.38,2.25,gate+3.59,0,gate+2.48);
      contact(0,7.25,4.48,.43,gate+4.94,0,gate+3.04);
      frame();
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

// Wat Muang, OSM 1314582905. The upper floor uses slab contacts.
// Lower museum openings, case positions and dimensions are estimates.
const glassYaw=1.712,glassC=Math.cos(glassYaw),glassS=Math.sin(glassYaw);
const glassCourt=[[-8,-15],[8,-15],[8,15],[4,15],[4,23],[-4,23],[-4,15],[-8,15]]
  .map(([u,v])=>[glassC*u+glassS*v,glassC*v-glassS*u]);
function glassHall(kit,{parent,x,z,work,store,outlineOnly}){
  const {frame,block:B,contact,post,base,beam:L,disk:D,tube:C,oval:O,face,point}=kit;
  const {PI,cos,sin,abs}=Math,tau=2*PI,sides=[-1,1],yaw=glassYaw,c=glassC,s=glassS;
  const lower=.12,upper=3.36,count=18,tread=.355,landing=14.7;
  const foot=landing+count*tread,apron=1.9,portal=12.66,halfRun=2.755;
  const stepTop=n=>upper-(upper-lower)*n/count;
  const silver=0xc7cbd2,pearl=0xe7e5dc,gold=0xeeb34a,red=0xaa2f2c,bronze=0x684638,
    dark=0x303437,jade=0x18504c,wood=0x763524;
  const at=(u=0,v=0,t=0)=>frame(c*u+s*v,c*v-s*u,yaw+t);
  at();
  function solid(u,v,w,d,a,b,k){
    B(u,(a+b)/2,v,w,b-a,d,k);
    contact(u,v,w,d,b,0,a);
  }
  function peak(u,h,v,r,height,k){
    for(let n=0;n<4;n++)D(u,v,h+height*.118*n,height*.118,r*(1-.18*n),n%2?k:pearl,r*(.87-.18*n),8);
    D(u,v,h+height*.472,height*.528,r*.32,k,.012,8);
  }
  const museumHalf=1.16-.06,entryHalf=1.34-.045;
  solid(0,0,13.2,26,-.32,lower,0xb6aba0);
  // The upper slab ends flush with tread zero. Keep the museum clear below.
  const soffit=upper-.26;
  solid(0,(landing-13)/2,13.5,landing+13,soffit,upper,0xe5ded4);
  solid(0,-12.84,13.2,.32,lower,10.34,silver);
  solid(0,12.83,13.2,.34,lower,upper-.25,0xbab8b5);
  for(const i of sides){
    for(const [a,b] of [[-13,4.85],[7.15,13]])solid(i*6.4,(a+b)/2,.4,b-a,lower,3.12,silver);
    solid(i*6.4,6,.4,2.32,2.56,3.14,jade);
    solid(i*7.2,6,1.2,3,-.15,lower,0xb6aba0);
    for(const m of sides)solid(i*6.4,6+(museumHalf+.06)*m,.56,.12,lower,2.675,gold);
    solid(i*6.42,0,.36,25.7,upper,4.49,pearl);
    B(i*6.42,8.62,0,.36,3.5,25.7,silver);
    for(let n=-3;n<=3;n++){
      const v=n*4.15;
      solid(i*6.42,v,.36,2.57,4.49,6.88,0xbcc5c7);
      if(n===3)continue;
      const a=v+2.075;
      for(const h of [4.49,6.89])B(i*6.45,h,a,.57,.16,2.03,pearl);
      B(i*6.45,5.68,a,.11,2.32,.062,silver);
      for(const k of sides){
        B(i*6.53,5.68,a+k*.81,.49,2.46,.11,pearl);
        L([i*6.67,6.9,a+k*.92],[i*6.67,7.91,a],.085,pearl);
      }
      peak(i*6.66,7.68,a,.16,.88,silver);
    }
    solid(i*3.97,12.66,5.24,.32,upper,10.34,silver);
    B(i*2.14,4.74,12.86,1.52,2.72,.095,0x495763);
    for(const k of [entryHalf+.045,2.91])solid(i*k,12.66,.09,.72,upper,6.2,pearl);
    for(const h of [3.55,6.12])B(i*2.13,h,12.96,1.56,.12,.12,pearl);
    solid(i*3.11,14.37,.32,4.2,lower,upper-.1,0x958c82);
    // Twin naga rails and contrasting dragons on vermilion columns.
    const k=i<0?gold:silver,u=i*2.93;
    D(u,14.08,upper,6.78,.237,red);
    post(u,14.08,.39,10.17,upper);
    const coil=Array.from({length:52},(_,j)=>{
      const t=j/51;
      return [u+.36*cos(t*6*PI),upper+.17+t*6.73,14.08+.36*sin(t*6*PI)];
    });
    C(coil,.144,k,false,6,55);
    for(let j=2;j<50;j+=2){
      const [a,h,b]=coil[j];
      L([a,h,b],[a+(a-u)*.59,h+.29,b+(b-14.08)*.59],.084,k,.006,5);
    }
    O(u,10.36,14.34,.46,.34,.32,k);
    O(u-i*.46,10.38,14.42,.29,.14,.18,k);
    O(u-i*.21,10.51,14.6,.057,.055,.05,red);
    L([u,10.51,14.3],[u+i*.72,10.99,14.1],.09,k,.01);
    L([u,upper+.7,14.61],[u,.94,21.14],.24,k);
    L([i*2.47,upper+.82,14.61],[i*2.47,1.06,21.14],.046,pearl);
    for(let j=0;j<=6;j++){
      const t=j/6,h=upper-(upper-lower)*t,v=14.67+6.4*t;
      contact(u,v,.54,1.02,h+.84,0,0);
      // Close the gaps along the inner handrail without blocking the treads.
      if(j<6){
        const dz=6.4/6;
        contact(i*2.47,v+dz/2,.092,dz,h+.87,0,h-(upper-lower)/6);
      }
      L([i*2.47,h,v],[i*2.47,h+.82,v],.042,silver);
      B(u,.5*h,v,.42,h+.57,1.13,pearl);
    }
    for(let j=-2;j<=2;j++){
      const a=u+.293*j,h=2.31-.21*abs(j);
      L([u,.63,21],[a,h,21.24],.135,k,.098,7);
      O(a,h,21.3,.157,.185,.303,k,0,0,9);
      L([a,h+.07,21.19],[a+.076*j,h+.53,21.04],.128,k,.009,6);
      O(a,h-.07,21.51,.105,.063,.121,red,0,0,7);
    }
    post(u,21.21,.67,2.53);
  }
  B(0,8.29,12.66,2.72,4.23,.34,silver);
  B(0,6.52,12.89,5.88,.67,.09,0x5a6971);
  B(0,7.41,12.95,5.78,.62,.11,jade);
  solid(0,(13+landing)/2,5.72,landing-13,.02,soffit,0xafa898);
  solid(0,foot+apron/2,6.42,apron,-.08,lower,0xcabfb3);
  for(let n=0;n<count;n++)
    solid(0,landing+(n+.5)*tread,2*halfRun,tread,-.08,stepTop(n),n%2?0xcabfb3:0xd1c8be);
  B(0,10.26,0,14.9,.23,29.78,0xb8bbc0);
  for(const i of sides){
    const v=i*14.89;
    face([[0,13.41,i*10.84],[7.49,10.36,v],[-7.49,10.36,v]],silver);
    face([[i*7.49,10.36,-14.89],[i*7.49,10.36,14.89],[0,13.41,10.84],[0,13.41,-10.84]],0x99a5b7);
    B(0,10.15,v,15,.22,.19,gold);
    B(i*7.4,10.15,0,.19,.22,29.8,gold);
    for(const j of sides){
      L([0,13.45,i*10.84],[j*7.5,10.43,v],.12,pearl);
      L([j*7.5,10.43,v],[j*7.7,11.39,v+i*.3],.113,pearl,.013);
    }
    B(i*1.88,13.14,0,5.77,.19,24.43,0xc4cad9,0,-i*.85);
    face([[-3.76,11.02,i*12.2],[3.76,11.02,i*12.2],[0,15.34,i*12.2]],0xa3977b);
    for(const k of sides)L([k*3.76,11.02,i*12.23],[0,15.34,i*12.23],.13,pearl);
    peak(0,15.31,i*12.2,.21,1.38,pearl);
  }
  B(0,14.93,0,5.9,4.14,6.8,pearl);
  for(let j=0;j<6;j++){
    const w=7.82-.99*j;
    B(0,16.2+j*.63,0,w,.38,w,j%2?0xa0abaf:silver);
    B(0,16.47+j*.63,0,w-.3,.17,w-.3,j%2?pearl:gold);
  }
  peak(0,19.83,0,1.29,7.6,pearl);
  if(outlineOnly||!store||!parent)return;
  const museum=[],shrine=[],columns=[],stops=[];
  function detail(id,name,fact,h,u,v,reach,eye,focus,fov){
    const [a,,b]=point(u,0,v);
    const shot=q=>{const [i,j,k]=point(...q);return [i-a,j-h,k-b]};
    stops.push({id:'siam-glass-'+id,x:x+a,z:z+b,viewBase:base+h,reach,
      work:{name,fact,pose:[shot(eye),shot(focus),fov],fixedPortraitEye:true}});
  }
  function seated(u,h,v,r,k,clothing=k,monk=false){
    const ball=(a,b,d,w,t,l,col=k,n=9)=>O(u+r*a,h+r*b,v+r*d,r*w,r*t,r*l,col,0,0,n);
    const pos=q=>[u+q[0]*r,h+q[1]*r,v+q[2]*r];
    const link=(a,b,w,d,col=k)=>L(pos(a),pos(b),r*w,col,r*d,8);
    ball(0,.19,0,1.01,.22,.51,clothing);
    ball(0,.81,0,.49,.59,.37,clothing);
    ball(0,1.17,0,.61,.258,.342,clothing);
    ball(0,1.44,0,.18,.23,.18);
    ball(0,1.77,0,.326,.425,.314,k,r>1?15:9);
    ball(0,1.68,.065,.286,.309,.278);
    if(!monk){
      ball(0,1.97,-.044,.35,.295,.344,bronze);
      link([0,2.19,0],[0,2.62,0],.145,.009);
      if(r>1)for(let j=0;j<19;j++)ball(.326*sin(j*tau/19),1.975,.34*cos(j*tau/19)-.036,.051,.065,.052,k,6);
    }
    for(const i of sides){
      ball(i*.317,1.73,0,.056,.164,.063);
      if(r>.4)ball(i*.12,1.795,.318,.068,.015,.018,dark,6);
      link([i*.52,1.21,0],[i*.68,.75,.045],.135,.109);
      const hand=i<0?[-.755,.27,.4]:[.034,.41,.449];
      link([i*.68,.75,.045],hand,.109,.068);
      ball(...hand,.106,i<0?.188:.063,.088);
      link([i*.79,.21,.32],[-i*.27,.275,.55],.141,.095);
    }
    ball(0,1.723,.35,.039,.074,.058);
    ball(0,1.591,.332,.066,.013,.019,bronze);
    link([.35,1.387,.23],[-.28,.6,.34],.113,.122,clothing);
  }
  function tiers(u,h,v,r){
    for(let i=0;i<5;i++)D(u,v,h+i*.103*r,.104*r,(1.31-.055*i)*r,i%2?red:gold,(1.26-.055*i)*r,16);
  }
  function blooms(u,v,h){
    D(u,v,h,.42,.126,bronze,.169,10);
    for(let j=0;j<9;j++){
      const a=j*2.39,q=[u+.24*cos(a),h+1.14-.049*j,v+.23*sin(a)];
      L([u,h+.32,v],q,.016,0x367049,.01,5);
      O(...q,.091,.121,.093,j%3?0xe077ad:pearl,0,0,6);
    }
  }
  B(0,lower+.009,0,2.27,.017,22,0x863739);
  for(let j=-2;j<=2;j++){
    const u=1.88*j;
    solid(u,-11.46,1.46,1.21,lower,.61,wood);
    museum.push([u,-11.46,1.46,1.21]);
    seated(u,.61,-11.46,.69,bronze,j%2?0xb16330:0xa67747,true);
  }
  for(const i of sides){
    for(const v of [-8,-3.75,.5,9.65]){
      const u=i*3.59;
      museum.push([u,v,1.22,2.89]);
      solid(u,v,1.22,2.89,lower,1.04,wood);
      B(u,1.053,v,1.17,.038,2.84,0x204341);
      for(const j of sides)for(const k of sides)B(u+j*.587,1.36,v+k*1.417,.039,.66,.039,gold);
      for(const j of sides){
        B(u+j*.582,1.68,v,.052,.049,2.89,gold);
        B(u,1.68,v+j*1.418,1.19,.049,.057,gold);
      }
      if(v===.5||v===9.65){
        for(let j=-3;j<=3;j++)for(let m=-1;m<=1;m++){
          const a=u+.325*m,b=v+.38*j,k=(j+m)%2?gold:0xcb9369;
          B(a,1.084,b,.24,.028,.296,0x823131);
          D(a,b,1.1,.036,.096,k,.091,8);
          O(a,1.151,b,.047,.027,.051,bronze,0,0,6);
          O(a,1.153,b-.061,.027,.026,.028,bronze,0,0,6);
        }
      }else{
        for(let n=-2;n<=2;n++){
          const a=u+.23*(n%2),b=v+n*.532;
          D(a,b,1.07,.056,.116,gold);
          D(a,b,1.126,.194,.1,n%2?bronze:0x659495,.194,10);
          D(a,b,1.32,.099,.195,n%2?gold:0x96bcb4,.098,10);
          D(a,b,1.42,.066,.107,bronze,.119,10);
        }
      }
    }
    const side=i>0?'north':'south';
    detail(side+'-amulets','Amulet case','Small devotional images are among the objects collected in the museum beneath the mirrored hall.',
      lower,i*2.14,.55,1.59,[i*2.21,2.68,1.54],[i*3.58,1.34,.57],52);
    detail(side+'-vessels','Museum collection','The lower level brings together older objects and amulets. The broad exterior staircase leads to the silver Buddha above.',
      lower,i*2.13,-3.68,1.58,[i*1.88,1.98,-2.75],[i*3.59,1.45,-3.72],54);
  }
  detail('teachers','Monastic teachers','These seated figures represent revered monks. Look for their shaved heads and folded robes.',
    lower,0,-9.29,1.88,[0,1.32,-6.74],[0,1.43,-11.47],49);
  B(0,upper+.015,.75,4.17,.03,14.84,0x982531);
  for(const i of sides){
    for(const a of [1.78,1.98])B(i*a,upper+.034,.75,.054,.01,14.84,gold);
    for(let j=-6;j<=7;j++)B(i*1.875,upper+.04,j,.119,.012,.119,pearl,PI/4);
    for(const v of [-10,-6,-2,2,6,10]){
      const u=i*2.81;
      columns.push([u,v,.54,.54]);
      post(u,v,.27,10.26,upper);
      for(const h of [upper,9.72])for(let k=0;k<3;k++){
        const r=.425-.048*k;
        D(u,v,h+k*.128,.128,r,k===1?gold:silver,r-.024,12);
      }
    }
    for(const v of [-9.1,-4,1,5.8,10.35]){
      const u=i*5.17;
      solid(u,v,1.4,1.74,upper,upper+.64,wood);
      shrine.push([u,v,1.4,1.74]);
      at(u,v,-i*PI/2);
      tiers(0,upper+.64,0,.56);
      seated(0,upper+.93,0,.56,v===10.35?bronze:gold,v===1?red:gold);
      at();
    }
    for(const v of [-6.85,8.99])blooms(i*3.71,v,upper);
  }
  for(const v of [-5.23,0,5.23,10.46]){
    D(0,v,8.52,1.71,.033,gold);
    for(let n=0;n<4;n++){
      const r=.21+n*.116;
      D(0,v,8.19+n*.147,.131,r,0xffedb7,r+.098,12);
      D(0,v,8.32+n*.147,.026,r+.098,gold,r+.098,12);
    }
    for(let j=0;j<12;j++)D(.55*sin(j*PI/6),v+.55*cos(j*PI/6),8.28,.41,.039,pearl,.021,5);
  }
  solid(0,-9.8,4.91,4.16,upper,upper+.89,wood);
  shrine.push([0,-9.8,4.91,4.16],[0,-7.05,3.23,.83]);
  for(let j=0;j<6;j++){
    const w=4.88-.149*j;
    B(0,4.21+j*.16,-10,w,.167,3.67,j%2?gold:red);
    for(let m=-8;m<=8;m++)B(m*w/18,4.21+j*.16,-8.157,.085,.085,.052,pearl,0,PI/4);
  }
  tiers(0,5.09,-10.04,1.27);
  seated(0,5.743,-10.04,1.32,0xb9aba0);
  solid(0,-7.05,3.23,.83,upper,4.02,wood);
  for(const i of sides){
    tiers(i*1.43,5.1,-8.58,.55);
    seated(i*1.43,5.388,-8.58,.56,gold,0xf99925);
    blooms(i*2.05,-8.06,4.21);
  }
  for(let j=-1;j<=1;j++){
    B(j*.94,4.069,-7.05,.79,.065,.52,silver);
    seated(j*.94,4.103,-7.05,.171,gold);
  }
  detail('silver','Silver Buddha','The right hand reaches down past the knee. This gesture marks the Buddha’s victory over Mara.',
    upper,0,-4.15,2.63,[0,6.41,-2.03],[0,6.91,-9.75],49);
  detail('mirrors','Mirror mosaic','Small pieces of mirror cover the columns and ceiling. Look up to see the carpet and chandeliers repeated overhead.',
    upper,0,3.97,2.32,[.67,5.05,7.66],[-1,9.33,1.38],65);
  detail('trays','Offering trays','Small Buddha images line the low table in front of the altar. Two robed figures sit higher up on either side.',
    upper,0,-6.09,1.08,[1.11,4.96,-5.34],[0,4.21,-7.08],48);
  (parent.userData.inspectionStops??={})['siam-glass']=stops;
  const stairs={kind:'stairs',connectionId:'glass-naga',name:'Naga staircase',x:0,confidence:'inferred'};
  const obstacles=[...museum.map(([u,v,w,d])=>[u,lower,v,w,.49,d]),
    ...[...shrine,...columns].map(([u,v,w,d])=>[u,upper,v,w,.64,d])];
  const exits=sides.map(i=>({id:'glass-museum-'+(i>0?'north':'south'),kind:'exit',name:'Museum entrance',x:i*6.4,z:6,outdoors:true,publicEntry:true,to:[]}));
  const plans=[
    {building:'siam-glass',id:'1',revision:3,floorLabel:'F1',y:lower,
      rooms:[{name:'Amulets and antiques',x:-6.4,z:-12.84,w:12.8,d:25.67,kind:'gallery'},
        {name:'Naga staircase',x:-halfRun,z:landing,w:2*halfRun,d:foot-landing,kind:'stairs'},
        {name:'Lower landing',x:-3.21,z:foot,w:6.42,d:apron,kind:'terrace'}],
      doors:sides.map(i=>[i*6.4,6,0,2*museumHalf]),doorIds:exits.map(e=>e.id),windows:[],furniture:museum,
      features:[...exits,{...stairs,id:'glass-up',z:20.94,to:['2']}]},
    {building:'siam-glass',id:'2',revision:3,floorLabel:'F2',y:upper,
      rooms:[{name:'Silver Buddha',x:-6.4,z:-12.84,w:12.8,d:25.5,kind:'hall'},
        {name:'Naga staircase',x:-halfRun,z:portal,w:2*halfRun,d:foot-portal,kind:'stairs'}],
      doors:[[0,12.66,2*entryHalf,0]],doorIds:['glass-east'],windows:[],
      glazingLines:sides.flatMap(i=>Array.from({length:6},(_,n)=>{
        const v=(n-2.5)*4.15;
        return [i*6.42,v-.755,i*6.42,v+.755];
      })),
      furniture:[...shrine,...columns],features:[{...stairs,id:'glass-down',z:15,to:['1']},
        {kind:'exit',id:'glass-east',name:'Prayer hall entrance',x:0,z:12.66,outdoors:true,publicEntry:true,to:[]}]}];
  const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c];
  parent.userData.glassFloor={
    door:{x,z},
    walkAt(X,Z){
      const [u,v]=local(X,Z);
      // The museum end wall starts at the portal plane. Inside, use slab contacts.
      if(abs(u)<=halfRun&&v>=portal&&v<foot){
        const n=Math.max(0,Math.min(count-1,Math.floor((v-landing)/tread)));
        return base+stepTop(n);
      }
      if(abs(u)<=3.21&&v>=foot&&v<=foot+apron)return base+lower;
      if(abs(u)<=6.6&&abs(v)<=13||abs(u)<=7.8&&abs(v-6)<=1.5)return base+lower;
    },
    mapAt(X,Z,h){
      const [u,v]=local(X,Z),pad=abs(u)<=3.21&&v>=foot&&v<=foot+apron;
      const stair=pad||(abs(u)<=halfRun&&v>=portal&&v<foot);
      if(h<-.7||h>upper+1.37||(!stair&&(abs(u)>6.41||v< -12.84||v>12.83)))return;
      const top=h>1.78;
      return {name:work.name,room:pad?'Lower landing':stair?'Naga staircase':top?'Silver Buddha':'Amulets and antiques',
        id:top?'2':'1',plans,x:u,z:v,planAngle:-yaw,obstacles,outline:true,outdoors:stair};
    },
    outdoorTitleAt(X,Z,feet){return this.mapAt(X,Z,feet-base)?.room}
  };
  glassMirrors(parent,x,base,z,columns);
}

// Reflect a simplified plan with eye-dependent parallax. No second scene
// render and no moving actors in the mirror.
function glassMirrors(parent,x,h,z,columns){
  const canvas=document.createElement('canvas');
  canvas.width=512;canvas.height=1024;
  const p=canvas.getContext('2d');
  p.scale(40,40);p.translate(6.4,12.8);
  const rect=(x,z,w,d,k)=>{p.fillStyle=k;p.fillRect(x-w/2,z-d/2,w,d)};
  rect(0,0,12.8,25.6,'#cecbc3');
  rect(0,.75,4.15,14.8,'#a52236');
  for(const i of [-1,1]){
    rect(i*1.88,.75,.08,14.8,'#e1b147');
    for(const v of [-9.1,-4,1,5.8,10.35]){
      rect(i*5.17,v,1.4,1.74,'#713937');
      rect(i*5.17,v,.83,.93,'#f7c04b');
    }
    for(let j=-6;j<8;j++)rect(i*1.55,j,.19,.19,'#f5d781');
  }
  for(const [u,v] of columns)rect(u,v,.53,.53,'#80736c');
  rect(0,-9.8,4.9,4.16,'#ac602a');
  rect(0,-9.8,3.93,3.4,'#e1a446');
  rect(0,-10.04,2.42,1.5,'#dad4bc');
  for(const v of [-5.23,0,5.23,10.46]){
    p.beginPath();p.arc(0,v,.66,0,Math.PI*2);p.fillStyle='#efb554';p.fill();
    p.beginPath();p.arc(0,v,.5,0,Math.PI*2);p.fillStyle='#ffebbc';p.fill();
  }
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;
  map.wrapS=map.wrapT=T.MirroredRepeatWrapping;
  const geo=new T.PlaneGeometry(12.48,25.36);
  geo.rotateX(Math.PI/2);
  const mat=new T.MeshBasicMaterial({map});
  mat.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec3 viewLocal;\nvarying vec2 posLocal;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      viewLocal=(modelViewMatrix*vec4(position,1.)).xyz*mat3(modelViewMatrix);
      posLocal=position.xz;`);
    shader.fragmentShader='varying vec3 viewLocal;\nvarying vec2 posLocal;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      vec2 grid=posLocal*2.84;
      vec2 edge=abs(fract(grid)-.5);
      vec2 bounce=posLocal+viewLocal.xz*(6.7/max(.6,viewLocal.y));
      float facet=fract(dot(floor(grid),vec2(.743,.361)));
      vec2 sampleUV=vec2(.5)+bounce/vec2(12.8,-25.6)+(facet-.5)*.014;
      vec3 reflection=texture2D(map,sampleUV).rgb;
      vec3 tint=mix(reflection,vec3(.7,.77,.84),.19+facet*.18);
      float seam=smoothstep(.45,.49,max(edge.x,edge.y));
      diffuseColor.rgb*=mix(tint,vec3(.85,.89,.92),seam);`);
  };
  const ceiling=new T.Mesh(geo,mat);
  ceiling.position.set(x,h+10.127,z);ceiling.rotation.y=glassYaw;
  ceiling.name='Wihan Kaeo · mirror ceiling';
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  parent.add(ceiling);
  const cylinder=new T.CylinderGeometry(.26,.26,6.48,16);
  const metal=new T.MeshStandardMaterial({color:0xbfc5c9,metalness:.21,roughness:.24,emissive:0x4d5052});
  metal.onBeforeCompile=shader=>{
    shader.vertexShader='varying vec2 pane;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\npane=uv*vec2(13.,52.);');
    shader.fragmentShader='varying vec2 pane;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      vec2 a=vec2(pane.x+pane.y,pane.y-pane.x);
      vec2 b=abs(fract(a)-.5);
      float facet=fract(dot(floor(a),vec2(.761,.431)));
      outgoingLight=outgoingLight*(.58+facet*.65)+vec3(.21,.24,.29)*facet;
      outgoingLight=mix(outgoingLight,vec3(.88),smoothstep(.43,.495,max(b.x,b.y)));
      #include <opaque_fragment>`);
  };
  const posts=new T.InstancedMesh(cylinder,metal,columns.length);
  posts.name='Wihan Kaeo · glass columns';
  posts.position.set(x,h,z);posts.rotation.y=glassYaw;
  columns.forEach(([u,v],i)=>posts.setMatrixAt(i,new T.Matrix4().makeTranslation(u,6.76,v)));
  cylinder.addEventListener('dispose',()=>{metal.dispose();posts.dispose()});
  parent.add(posts);
}
