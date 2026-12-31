import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original low-poly studies. Local +Z is the presentation side. Measurements
// within the estimated envelopes (including face angles) are interpretive.
export function bohemia({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {block:B,oval:O,beam:L,disk:D,tube:Tub,hoop:H,face:F,grade,contact:C,post:P,grid}=g;
  const {sin,cos,PI}=Math, tau=2*PI, sides=[-1,1];
  const stone=0xbca484, light=0xdfcba9, grey=0x928982, chalk=0xe2ddd1, bronze=0x495f58,
    dark=0x293633, gold=0xbd9255, black=0x202329, steel=0x8998a1, rust=0x944728;
  const repeat=(n,fn)=>{for(let j=0;j<n;j++)fn(j*tau/n,j)};
  const ball=(a,y,b,r,c)=>O(a,y,b,r,r,r,c,0,0,8);
  const line=(p,r,c)=>Tub(p,r,c,false,6,p.length*2);
  const yaw=Math.atan2(work.pose[0][0],work.pose[0][2]);
  g.frame(0,0,yaw);
  function base(w,h,d,c=grey){
    B(0,h*.08-.07,0,w,h*.16+.14,d,c);
    B(0,h*.55,0,w*.88,h*.8,d*.88,c);
    B(0,h*.95,0,w*.96,h*.1,d*.96,c);
    C(0,0,w,d,h);
  }
  // Two metres from soles to crown at scale one. Custom elbow, wrist,
  // knee and ankle coordinates allow a different load-bearing line per pose.
  function figure(a,y,b,s,c,arms,legs=[],lean=0,robe=0,hair=0,nose=0){
    const pt=([u,v,w])=>[a+s*u,y+s*v,b+s*w];
    const rod=(p,q,r,t=r,col=c)=>L(pt(p),pt(q),s*r,col,s*t,8);
    const egg=(p,w,h,d,col=c,t=0)=>O(...pt(p),s*w,s*h,s*d,col,t,0,8);
    const shade=new T.Color(c).multiplyScalar(.57),high=new T.Color(c).multiplyScalar(1.16);
    rod([0,.88,0],[lean,1.48,0],.18,.262);
    egg([lean,1.43,0],.32,.16,.184);
    rod([lean,1.48,0],[lean,1.76,0],.119,.092);
    const f=lean+nose;
    egg([f,1.816,.025],.151,.19,.158);
    egg([f,1.73,.082],.11,.094,.105);
    rod([f,1.852,.163],[f,1.778,.227],.035,.022,high);
    rod([f-.055,1.73,.182],[f+.047,1.728,.182],.01,.007,shade);
    egg([f,1.914,-.013],.16,.111,.17,shade);
    if(robe){
      rod([0,.05,0],[0,1.19,0],robe,.18);
      for(let j=-3;j<=3;j++)rod([j*.044,1.15,.119],[j*robe*.27,.06,robe*Math.sqrt(1-j*j*.075)],.021,.047,j%2?c:high);
    }
    for(const [i,k] of sides.entries()){
      rod([f+k*.022,1.85,.176],[f+k*.108,1.855,.134],.018,.014,high);
      egg([f+k*.066,1.821,.165],.031,.014,.012,shade);
      egg([f+k*.145,1.797,.011],.026,.048,.034);
      for(let j=0;j<hair;j++)egg([f+k*(.132-j*.019),1.89-j*.043,-.04-j*.019],.059,.079,.094,shade);
      const [e,w]=arms[i],r=[lean+k*.246,1.45,0];
      rod(r,e,.103,.083);rod(e,w,.088,.048);egg(e,.084,.083,.085);
      egg(w,.064,.087,.056);
      egg([w[0]-k*.052,w[1]+.01,w[2]+.027],.025,.043,.029,high,.44*k);
      for(let j=-1;j<2;j++)rod([w[0]+j*.027,w[1],w[2]+.045],[w[0]+j*.023,w[1]-.071,w[2]+.035],.013,.01);
      if(!robe||legs[i]){
        const [knee,foot]=legs[i]||[[k*.138,.52,0],[k*.166,.08,0]];
        rod([k*.103,.939,0],knee,.14,.098);rod(knee,foot,.106,.061);
        egg([foot[0],foot[1]-.012,foot[2]+.06],.087,.069,.166);
      }
    }
  }
  function horse(h,c,stretch=1){
    // Broadside, muzzle to left. Each hoof meets its own pavement height.
    for(const i of sides)for(const j of sides){
      const a=i*.91+j*.13,b=j*.32,t=grade(a,b);
      B(a,t+.04,b,.23,.2,.19,dark);
      const knee=[a+i*.09,h*.5,b];
      L([a,t+.1,b],knee,.071,c,.1);L(knee,[i*.81,h,b],.1,c,.22);
      O(i*.81,h,b,.31,.51,.19,c);
      P(a,b,.14,h);
    }
    O(0,h+.21,0,1.42,.61,.59,c);
    L([-.86,h+.21,0],[-1.26,h+1.33,0],.56,c,.25);
    O(-1.54,h+1.26,0,.58,.27,.26,c,.58);
    O(-1.94,h+.99,0,.22,.19,.21,dark);
    for(const j of sides){
      L([-1.28,h+1.4,j*.12],[-1.31,h+1.78,j*.18],.104,c,.01);
      ball(-1.57,h+1.39,j*.241,.051,gold);
      line([[-1.8,h+1,j*.19],[-1,h+.77,j*.46],[-.33,h+1.32,j*.24]],.025,dark);
    }
    line([[1.05,h+.46,0],[1.49,h+.04,0],[1.62,h-.63*stretch,.13],[1.46,h-1.14*stretch,.15]],.17,dark);
    if(store){
      // Match the 14 meridians and five upper bands of the body oval.
      const X=x+offset.x,Z=z+offset.z,Y=g.base+offset.y+h+.21;
      const edges=[];
      repeat(14,t=>{
        const [a,,b]=g.point(1.42*cos(t),0,.59*sin(t));
        const [u,,v]=g.point(1.42*cos(t+tau/14),0,.59*sin(t+tau/14));
        const dx=u-a,dz=v-b,len=Math.hypot(dx,dz);
        edges.push({a,b,dx,dz,len,nx:dz/len,nz:-dx/len,k:a*dz-b*dx});
      });
      function project(px,pz,out,rim=false){
        const u=px-X,v=pz-Z;
        let best=Infinity,inside=true;
        for(const e of edges){
          const a=u-e.a,b=v-e.b;
          if(a*e.nx+b*e.nz>0)inside=false;
          const t=Math.min(1,Math.max(0,(a*e.dx+b*e.dz)/(e.len*e.len)));
          const d=(a-t*e.dx)**2+(b-t*e.dz)**2;
          if(d<best){
            best=d;out.x=X+e.a+t*e.dx;out.z=Z+e.b+t*e.dz;
            out.nx=e.nx;out.nz=e.nz;
          }
        }
        if(rim)return out;
        if(inside){out.x=px;out.z=pz}
        out.u=(out.x-X)*cos(yaw)-(out.z-Z)*sin(yaw);
        out.v=(out.x-X)*sin(yaw)+(out.z-Z)*cos(yaw);
        return inside?0:Math.sqrt(best);
      }
      function sampleTop(px,pz){
        let r=0;
        for(const e of edges)r=Math.max(r,((px-X)*e.dz-(pz-Z)*e.dx)/e.k);
        const step=PI/10,t=Math.min(4,Math.floor(Math.asin(Math.min(1,r))/step))*step;
        const f=(Math.min(1,r)-sin(t))/(sin(t+step)-sin(t));
        return Y+.61*(cos(t)*(1-f)+cos(t+step)*f);
      }
      store.add({x:X,z:Z,hx:1.42,hz:.59,c:cos(yaw),s:sin(yaw),kind:'thing',fixed:true,
        lo:Y-.61,top:Y+.61,project,sampleTop,boundary:(a,b)=>project(a,b,{},true)});
    }
  }
  switch(id){
    case 'bohemia-slavoj': {
      base(3.6,.82,1.95,stone);
      for(const i of sides){
       figure(i*.63,.82,0,1.48,stone,i<0?[[[-.48,1.22,.1],[-.6,1.54,.19]],[[.46,1.65,0],[.86,1.59,0]]]:[[[-.46,1.45,-.2],[-.86,1.5,-.21]],[[.49,1.09,.18],[.23,.95,.32]]],[[[-.24,.5,.12],[-.31,.08,.13]],[[.23,.53,-.01],[.32,.08,-.11]]],-i*.11,0,4,-i*.08);
       O(i*.75,2,-.33,.51,1.1,.31,stone,i*.14);
      }
      L([-1.61,.8,.33],[-1.49,3.72,.27],.06,light);L([-1.49,3.72,.27],[-1.46,4,.27],.108,stone,.01);
      break;
    }
    case 'bohemia-lumir': {
      base(3.4,.87,1.72,stone);
      figure(-.54,.87,0,1.55,stone,[[[-.39,1.18,.18],[-.23,1.29,.42]],[[.38,1.11,.2],[.26,1.02,.45]]],[],.03,.36,6);
      figure(.64,.87,-.11,1.34,light,[[[-.4,1.45,0],[-.67,1.57,.12]],[[.48,1.17,.23],[.19,.88,.26]]],[],.09,.33,5);
      line([[-1.18,3,.74],[-1.05,2.23,.74],[-.61,2,.74],[-.21,2.27,.74],[-.11,3,.74]],.069,light);
      B(-.65,2.9,.74,1.05,.08,.09,stone);
      for(let i=-3;i<=3;i++)L([-.64+i*.111,2.12+Math.abs(i)*.06,.74],[-.64+i*.111,2.91,.74],.014,stone);
      break;
    }
    case 'bohemia-libuse': {
      base(3.8,.99,2,stone);
      figure(.54,.99,0,1.65,light,[[[-.4,1.22,.17],[-.53,1.11,.33]],[[.54,1.61,.05],[.83,1.78,.13]]],[],0,.385,6);
      figure(-.78,.99,-.2,1.51,stone,[[[-.48,1.25,.2],[-.51,1.45,.31]],[[.38,.98,.17],[.34,.73,.24]]],[],.11,.33,3);
      D(.54,.03,4.06,.17,.268,stone,.29,12);repeat(8,t=>ball(.54+.24*sin(t),4.27,.03+.24*cos(t),.06,light));
      L([-1.53,1,.28],[-1.55,3.63,.28],.05,light);
      break;
    }
    case 'bohemia-sarka': {
      base(3.7,.88,1.9,stone);
      O(.57,1.35,-.2,.85,.77,.65,stone);
      figure(-.67,.88,-.15,1.53,stone,[[[-.26,1.11,.21],[-.38,.86,.29]],[[.48,1.1,.28],[.71,.98,.32]]],[[[-.21,.47,.13],[-.39,.08,0]],[[.36,.78,.2],[.21,.42,.39]]],.21,0,4,.08);
      figure(.61,1.02,.03,1.13,light,[[[-.42,1,.18],[-.49,.92,.4]],[[.41,1.29,-.12],[.29,1.58,-.32]]],[[[-.28,.81,.41],[-.42,.08,.49]],[[.18,.71,.46],[.06,.08,.56]]],-.1,0,6);
      L([1.03,.91,-.45],[.91,3.68,-.45],.21,stone,.09);
      break;
    }
    case 'bohemia-courage': {
      horse(4.32,bronze,1.65);
      figure(0,3.42,0,2.09,bronze,[[[-.36,1.17,.24],[-.44,1.1,.41]],[[.41,1.26,.09],[.47,1.48,.27]]],[[[-.26,.74,-.34],[-.18,.27,-.36]],[[-.26,.74,.34],[-.18,.27,.36]]],-.09);
      O(-.19,7.27,0,.41,.51,.4,dark);B(-.49,7.29,0,.26,.056,.56,black);
      L([.98,3,.57],[.98,7.65,.57],.045,bronze);L([.98,7.65,.57],[.98,8,.57],.11,gold,.005);
      O(-.81,5.99,.82,.73,.89,.13,bronze);H(-.81,5.99,.92,.62,.043,dark);
      break;
    }
    case 'bohemia-clock': {
      D(0,0,-.1,.26,.84,black,.73);
      for(let j=0;j<4;j++){
       const t=j*PI/2;
       for(let k=1;k<11;k++){const u=t+k*PI/22;B(.598*sin(u),1.03,.598*cos(u),.096,1.74,.19,black,u)}
      }
      D(0,0,1.89,1.42,.698,black,.68);
      for(let j=0;j<13;j++)D(0,0,3.31+j*.198,.198,.68*Math.sqrt(1-(j/13)**2),j%3?black:0x313337,.68*Math.sqrt(1-((j+1)/13)**2));
      for(const h of [.24,1.88,2.98,3.34,4.09])H(0,h,0,h>4?.647:.69,.021,steel,PI/2);
      P(0,0,.82,5.9); // Include the flared granite foot on the downhill side.
      break;
    }
    case 'bohemia-loos': {
      // Bury only the concrete feet below the sloping plaza. Keep the cap and sill level.
      const bury=.02-Math.min(0,...sides.flatMap(i=>[grade(i*1.351,-.76),grade(i*1.351,.78)]));
      B(0,1.2-bury/2,-.55,2.7,2.4+bury,.42,grey);
      for(const i of sides){
       B(i*.946,1.2-bury/2,.2,.81,2.4+bury,1.1,chalk);
       B(i*.543,1.02,.21,.018,1.98,1.06,0xd5aa73);
      }
      B(0,2.2,.2,1.16,.4,1.1,chalk);B(0,.1-bury/2,.23,1.14,.2+bury,1.1,grey);
      C(0,0,2.7,1.54,2.4);
      break;
    }
    case 'bohemia-streda': {
      figure(0,0,0,1.145,bronze,[[[-.32,1.11,.22],[-.04,1.19,.33]],[[.33,1.11,.21],[.03,1.24,.32]]],[],.028,.36,2);
      O(0,1.53,-.074,.438,.396,.29,dark);
      L([0,1.56,.35],[0,1.25,.36],.021,gold);B(0,1.47,.36,.18,.035,.03,gold);
      // The cylindrical plinth meets the robe. Seat the separate ball on its own paving.
      D(0,0,-.09,.166,.45,bronze);
      const seat=grade(.32,.49);
      ball(.32,seat+.183,.49,.19,0x8d7953);P(0,0,.48,2.31);P(.32,.49,.2,seat+.373);
      break;
    }
    case 'bohemia-mozart': {
      D(0,0,-.12,.37,.54,dark,.42);D(0,0,.25,2.73,.236,bronze,.19);
      B(0,3,0,1.24,.19,.63,dark);
      for(let i=-8;i<=8;i++){B(i*.069,3.103,.22,.064,.04,.22,bronze);if(i%3)B(i*.069,3.14,.15,.034,.04,.12,black)}
      figure(0,3.12,0,.65,0x776751,[[[-.61,1.27,.04],[-.92,1.52,.09]],[[.38,1.23,0],[.71,1.46,.17]]],[[[-.14,.49,0],[-.04,.08,.02]],[[.34,.61,-.13],[.62,.59,-.25]]],-.19,0,5,-.09);
      O(-.19,4.31,0,.18,.18,.16,bronze);for(let i=0;i<5;i++)O(.21+i*.039,4.19,-.15,.047,.33-i*.028,.064,bronze,-.6);
      P(0,0,.508,3.1); // Widest exposed radius of the tapered plinth on the square.
      break;
    }
    case 'bohemia-justice': {
      D(0,0,-.1,.21,1.41,grey);
      for(const i of sides){
       L([i*.57,.12,0],[i*.36,.76,0],.244,bronze);
       L([i*.36,.76,0],[i*.18,1.14,-.18],.244,bronze);
       L([i*.39,1.38,0],[i*.69,1.72,.14],.157,bronze);
       L([i*.69,1.72,.14],[i*.62,2.06,.34],.146,bronze);
      }
      L([0,.9,-.14],[0,1.57,.08],.413,bronze);
      ball(0,1.69,.22,.266,bronze);
      L([-1.1,2.18,0],[1.1,2.18,0],.414,dark,.414,24);
      P(0,0,.82,2);C(0,0,2.2,.83,2.6,0,1.76);
      break;
    }
    case 'bohemia-suit': {
      for(const i of sides){
       const a=i*.34,b=i*.42;
       O(a,.14,b+.13,.19,.14,.36,dark);
       L([a,.19,b],[i*.23,1.37,0],.152,bronze,.237);
       L([i*.66,2.42,0],[i*.63,1.25,i*.28],.19,bronze,.145);
       P(a,b,.23,1.4);
      }
      D(0,0,1.17,1.32,.59,bronze,.661,14);
      D(0,0,2.46,.05,.38,black);
      H(0,2.52,0,.35,.071,bronze,PI/2);
      for(const i of sides)L([0,1.65,.58],[i*.31,2.48,.51],.062,dark);
      figure(0,2,0,.855,dark,[[[-.43,1,.24],[-.41,.78,.51]],[[.42,1.11,.27],[.27,.89,.57]]],sides.map(i=>[[i*.55,.65,.64],[i*.47,.19,.67]]),0,0,1);
      C(0,0,1.54,1.12,2.5,1.12);
      P(0,0,.21,3.32,2.5);
      P(0,.02,.135,3.73,3.32);
      break;
    }
    case 'bohemia-kafka': {
      // Černý's 42 steel leaves, caught just as the face aligns. Interpolate
      // from chin to crown. Each section has its own width, front and back.
      D(0,0,-.14,.65,2.23,0x51565a);
      const profile=[[0,1.21,2.31,1.76],[2,1.92,3.07,2.27],[5,2.41,3.04,2.86],
        [9,2.75,3.03,3.26],[14,2.97,3.09,3.63],[17,3.22,3.16,3.76],
        [21,3.21,3.02,3.84],[24,3.12,3.33,3.91],[29,3.25,3.27,3.79],
        [33,3.24,3.06,3.45],[37,2.82,2.57,2.8],[40,1.85,1.76,1.94],[41,.99,1.12,1.38]];
      // Spend the extra folds on the bridge and corners of the mouth.
      const half=[0,.071,.147,.226,.295,.369,.445,.535,.65,.78,.946,1.125,1.31,1.49,1.61,1.738,1.89,2.08,2.31,2.55,2.83,PI];
      const angles=[...half,...half.slice(1,-1).reverse().map(t=>-t)];
      const highlight=[0xc8d2df,0xdfe5ea,0x92a4b5,0x8796a7,0xc9d1d8,0xb9c8d6,0x9faeb9,0xe3e7ed];
      for(let j=0;j<42;j++){
        const y=.51+j*.24,top=y+.227;
        const i=profile.findIndex(row=>row[0]>=j)||1,prev=profile[i-1],cur=profile[i];
        const dim=n=>prev[n]+(cur[n]-prev[n])*(j-prev[0])/(cur[0]-prev[0]);
        const t=-.27+(j<8?.19*sin(j*.53):j>30?.115*sin((j-30)*.46):.009*sin(j*.5));
        const bell=(v,w)=>Math.exp(-((v/w)**2));
        const bottom=angles.map(a=>{
          const sn=sin(a),cs=cos(a),p=Math.abs(sn),f=Math.max(cs,0);
          const nose=bell(p,.121)*(1.28*bell(j-15.6,2.98)+.72*bell(j-19,4.43));
          const nostril=bell(p-.149,.075)*.54*bell(j-14.6,1.29);
          const lips=bell(p,.276)*(.48*bell(j-10.6,1.15)+.29*bell(j-8.8,.83)-.12*bell(j-9.7,.39));
          const socket=bell(p-.4,.224)*(.56*bell(j-21,1.74)-.18*bell(j-20.5,.58));
          const cheek=.345*bell(p-.59,.243)*bell(j-16.7,2.86);
          const brow=bell(p-.36,.31)*.302*bell(j-23.8+.97*p,1.28);
          const ear=bell(cs+.11,.177)*(.72*bell(j-19,5.14)-.27*bell(j-18,2.43));
          const X=sn*(dim(1)+ear);
          const Z=cs*(cs<0?dim(3):dim(2))+f*(nose+nostril+lips+brow+cheek-socket)+.89*f**6*bell(j-2,2.42);
          return [X*cos(t)+Z*sin(t),y,Z*cos(t)-X*sin(t)];
        });
        const upper=bottom.map(([x,,z])=>[x,top,z]);
        const low=[0,y,0],high=[0,top,0];
        for(let k=0;k<bottom.length;k++){
          const b=(k+1)%bottom.length,q=Math.abs((angles[k]+angles[b])*.5);
          const inEye=q>.22&&q<.63&&(j===21||j===22);
          const shade=inEye||j===10&&q<.25?0x566779:
            j===23&&q<.76&&q>.14?0x758799:highlight[(k+Math.floor(j*.155))%8];
          F([bottom[k],bottom[b],upper[b],upper[k]],shade);
          F([low,bottom[b],bottom[k]],0x435367);
          F([high,upper[k],upper[b]],0x91a0ab);
        }
      }
      P(0,0,3.15,10.6);
      break;
    }
    case 'bohemia-babies': {
      for(let j=-1;j<=1;j++){
       g.frame(2.88*j*cos(yaw),-2.88*j*sin(yaw),yaw+j*.51);
       const y=grade(0,0);
       O(0,y+1,0,.69,.64,1.14,bronze);
       O(0,y+1.48,1.04,.77,.8,.73,bronze);
       B(0,y+1.47,1.743,.91,.64,.106,dark);
       for(let k=-6;k<=6;k++)B(k*.064,y+1.47,1.804,.023+.007*(k%3),.6,.025,bronze);
       for(const i of sides){
        L([i*.49,y+1,.48],[i*.63,y+.17,.87],.22,bronze,.15);
        const palm=grade(i*.64,1)+.113;
        O(i*.64,palm,1,.181,.113,.31,bronze);
        O(i*.39,y+.45,-.54,.33,.46,.52,bronze);
        L([i*.45,y+.22,-.55],[i*.51,y+.19,-1.38],.237,bronze,.136);
        for(let k=-2;k<=2;k++)ball(i*.64+.061*k,palm-.025,1.226,.047,bronze);
       }
       C(0,.21,1.642,3.22,y+2.28);
      }
      break;
    }
    case 'bohemia-vera': {
      D(0,0,-.15,.53,1.04,dark);
      L([0,.3,0],[0,4.52,0],.315,steel,.17);
      for(const [j,c] of [0x194983,0xdcdeda,0xc63338].entries()){
       const t=j*2.094;
       const p=(a,b,z)=>[a*cos(t)+b*sin(t),4.67+b*cos(t)-a*sin(t),z+j*.34];
       L(p(0,-.94,0),p(0,.86,0),.22,c,.36);
       ball(...p(0,1.3,0),.34,c);
       for(const i of sides){
        L(p(i*.2,.76,0),p(i*2.88,2.11,0),.174,c,.076);
        L(p(i*.09,-.79,0),p(i*1.15,-3.47,.17),.23,c,.094);
       }
      }
      P(0,0,.72,4.8);
      break;
    }
    case 'bohemia-lamp': {
      D(0,0,-.12,.48,.74,grey,.69,8);
      for(let j=0;j<6;j++){
       // Each upper edge shares the next course's narrower hexagon.
       const r=.42-.034*j,h=.36+j*.54,top=(.42-.034*Math.min(j+1,5))*.69;
       for(let i=0;i<6;i++){
        const t=i*PI/3,p=(a,y,w)=>[sin(a)*w,y,cos(a)*w];
        const a=p(t,h,r*.69),b=p(t+PI/3,h,r*.69),d=p(t+PI/6,h+.27,r),e=p(t-PI/6,h+.27,r),f=p(t,h+.54,top);
        F([a,b,d],chalk);F([a,d,e],grey);F([f,e,d],light);F([f,d,p(t+PI/3,h+.54,top)],stone);
       }
      }
      D(0,0,3.6,.67,.19,0xffe7aa,.39,6);D(0,0,4.27,.33,.49,dark,.05,6);
      repeat(6,t=>L([.19*sin(t),3.6,.19*cos(t)],[.39*sin(t),4.27,.39*cos(t)],.024,dark));
      P(0,0,.65,4.6);
      break;
    }
    case 'bohemia-palach': {
      // OSM 1377787726 and 1377787727 have distinct bearings.
      // Keep the roof level and bury the low edge on the sloping bank.
      for(const i of [0,1]){
       g.frame((i-.5)*5.84,(i-.5)*7.74,i ? .63 : -.30);
       const c=i?rust:steel,h=grade(0,0),r=1.35;
       const bottom=Math.min(grade(-r,-r),grade(-r,r),grade(r,-r),grade(r,r))-.07;
       const roof=h+3.61;
       B(0,(roof+bottom)/2,0,2*r,roof-bottom,2*r,c);
       for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){
        L([a*.385,roof-.01,b*.385],[a*.385,h+7.3,b*.385],.26,c,.005,4);
       }
       B(0,h+1.73,r+.005,.42,.13,.03,black);
       C(0,0,2*r,2*r,h+7.3);
      }
      break;
    }
    case 'bohemia-heart': {
      const red=0xc71c27;
      const edge=Array.from({length:40},(_,j)=>{const t=j*tau/40;return [sin(t)**3,1+.057*(13*cos(t)-5*cos(2*t)-2*cos(3*t)-cos(4*t)),0]});
      for(let j=0;j<40;j++){
       const a=edge[j],b=edge[(j+1)%40];
       for(const i of sides)F([a,b,[0,.99,i*.31]],red);
      }
      C(0,0,1.79,.52,1.66);
      break;
    }
    case 'bohemia-nemcova': {
      base(1.3,2.2,1.3,grey);
      figure(0,2.2,0,1.34,bronze,[[[-.39,1.08,.24],[-.14,1.21,.32]],[[.39,.91,.13],[.42,.67,.12]]],[],.033,.43,4,-.06);
      O(.14,4.61,-.22,.141,.141,.14,dark);
      for(let j=0;j<6;j++)line([[.22,4.21,-.16],[.31+j*.04,3.43,-.28],[.55+j*.046,2.31,-.38]],.067,bronze);
      break;
    }
    case 'bohemia-smetana': {
      base(.9,1.14,1.8,grey);
      B(0,1.54,-.34,.86,.79,.89,bronze);
      figure(0,.83,-.25,1.38,bronze,[[[-.33,1.09,.23],[-.18,.97,.54]],[[.34,1.06,.23],[.25,.93,.53]]],sides.map(i=>[[i*.22,.89,.55],[i*.23,.28,.83]]),.02,0,4);
      O(0,3.18,-.022,.146,.129,.11,dark);
      for(const i of sides)H(i*.088,3.35,.002,.081,.013,gold);
      break;
    }
    case 'bohemia-dvorak': {
      // Keep the plinth level and bury its downhill edge on the sloping square.
      const bottom=Math.min(-.14,grade(-.95,-.84)-.04,grade(.95,-.84)-.04,
        grade(-.95,.84)-.04,grade(.95,.84)-.04);
      B(0,(.2112+bottom)/2,0,1.9,.2112-bottom,1.68,grey);
      B(0,.726,0,1.672,1.056,1.4784,grey);
      B(0,1.254,0,1.824,.132,1.6128,grey);
      C(0,0,1.9,1.68,1.32);
      figure(0,1.32,0,1.42,bronze,[[[-.38,1.11,.18],[-.09,1.02,.29]],[[.35,1.18,.19],[.18,1.43,.24]]],[],.03,0,2);
      O(.04,3.71,.212,.18,.222,.128,dark);
      for(const i of sides)B(i*.238,2.68,-.12,.32,1.27,.44,bronze,0,i*.094);
      B(-.1,2.73,.42,.49,.34,.064,dark,.11,.12);
      break;
    }
    case 'bohemia-macha': {
      base(1.74,1.12,1.33);B(-.57,1.72,-.19,.42,1.19,.59,grey);
      figure(0,1.12,0,1.23,bronze,[[[-.46,1.08,.09],[-.47,1.01,.3]],[[.39,1.34,.25],[.16,1.61,.32]]],[[[-.25,.48,.16],[-.36,.08,.24]],[[.13,.54,0],[.12,.08,-.1]]],.085,0,3,.05);
      for(const i of sides)B(-.59+i*.13,2.29,.33,.27,.042,.37,bronze,0,-i*.19);
      for(let i=0;i<7;i++){L([.19,3,.39],[.15+i*.033,3.28,.38],.013,dark);O(.14+i*.034,3.26+.033*sin(i),.36,.047,.107,.047,bronze,i*.1)}
      H(-.36,.65,.63,.21,.039,bronze);
      break;
    }
    case 'bohemia-neruda': {
      base(1.34,.3,1.21);
      figure(0,.3,0,1.49,bronze,sides.map(i=>[[i*.32,1.14,-.26],[i*.071,.96,-.33]]),[[[-.14,.52,.1],[-.12,.08,.27]],[[.16,.51,-.13],[.18,.08,-.16]]],.064,.29,2);
      O(.09,2.83,.24,.147,.149,.128,dark);O(0,1.51,-.56,.36,.37,.079,dark);O(0,1.51,-.65,.238,.23,.19,bronze);
      for(const i of sides)L([i*.26,2.52,.18],[.07,2.11,.33],.048,dark);
      break;
    }
    case 'bohemia-sokol': {
      base(1.29,1.36,1.14);
      O(0,1.68,0,.26,.45,.25,bronze,.61);ball(-.26,1.98,.1,.178,bronze);
      L([-.35,2,.16],[-.54,1.91,.21],.081,dark,.013);
      for(const i of sides){
       ball(-.28+i*.108,2.029,.21,.032,gold);
       for(let j=0;j<9;j++){
       const p=[i*(1.49-.065*j),i>0?2.77-.08*j:1.06+.064*j,-.29+.08*j];
       L([0,1.72,0],p,.093,bronze,.016);
       }
      }
      L([.11,1.56,-.12],[.62,1.44,-.46],.17,dark,.066);
      break;
    }
    case 'bohemia-loss': {
      // Dropped fragments, individual risers. Face east down the slope.
      g.frame(0,0,PI/2);
      for(let j=0;j<7;j++){
       const z=5.4-j*1.8,h=Math.max(grade(0,z),j*.51-1.53);
       for(let k=0;k<3;k++)B(0,h-.17*k-.27,z+.6*k,4.1,.54,.61,grey);
       C(0,z+.59,4.1,1.8,h);
       const a=sin(j*2)*.24;
       for(const i of sides){
        if(j>3&&i<0)continue;
        L([a+i*.16,h,z+i*.23],[a+i*.13,h+(j===6?.39:1),z],.066,bronze,.13);
        if(j<3||i===1&&j===3)L([a+i*.29,h+1.52,z],[a+i*.39,h+.79,z-i*.19],.083,bronze,.047);
       }
       if(j<5)O(a,h+1.22,z,.307-j*.035,.47,.18,bronze,.04*j);
       if(j<4){O(a,h+1.83,z,.147,.202,.161,bronze);L([a,h+1.72,z],[a,h+1.53,z],.09,bronze);ball(a,h+1.82,z+.15,.041,bronze)}
       if(j<5)P(a,z,.32,h+1.74,h);
      }
      break;
    }
    case 'bohemia-jungmann': {
      base(3.7,.67,3.33);B(0,2.18,0,2.04,3.21,2.22,grey);B(0,3.88,0,2.51,.24,2.59,stone);C(0,0,2.12,2.24,4);
      H(0,2.31,1.13,.5,.08,gold);B(0,4.43,-.29,1.24,.93,1.26,dark);
      figure(0,3.8,-.26,1.36,bronze,[[[-.41,1.14,.18],[-.3,1.22,.54]],[[.38,1.09,.29],[.19,.98,.61]]],sides.map(i=>[[i*.19,.88,.66],[i*.26,.22,.91]]),.04,.32,2);
      L([-.53,5.25,.42],[-.16,5.77,.58],.018,gold);L([.08,5.16,.56],[.67,5.29,.49],.074,bronze);
      break;
    }
    case 'bohemia-charles': {
      base(4,.81,4);D(0,0,.81,3.51,1.55,dark,1.46,8);
      repeat(4,t=>{
       const p=(r,h)=>[r*sin(t),h,r*cos(t)];
       L(p(1.45,1.28),p(1.45,2.46),.36,bronze,.17);ball(...p(1.46,2.67),.207,bronze);
       for(const k of sides){const a=t+k*.38;L([1.51*sin(a),.81,1.51*cos(a)],[1.51*sin(a),3.45,1.51*cos(a)],.097,bronze);L([1.51*sin(a),3.45,1.51*cos(a)],p(1.52,3.98),.085,bronze)}
      });
      D(0,0,4.21,.23,1.68,bronze,1.75,8);P(0,0,1.66,4.44);
      figure(0,4.44,0,1.6,bronze,[[[-.38,1.17,.12],[-.43,1.07,.28]],[[.42,1.21,.14],[.27,1.36,.33]]],[],.014,.39,6);
      D(0,0,7.51,.34,.28,bronze,.32,10);repeat(10,t=>ball(.326*sin(t),7.88,.326*cos(t),.048,gold));
      B(.46,6.67,.59,.44,.67,.078,bronze,0,.24);L([-.69,4.51,.46],[-.69,6.56,.46],.057,dark);
      break;
    }
    case 'bohemia-hus': {
      O(0,.33,0,7,.87,4.6,grey);O(0,1.21,0,4.9,1.19,2.72,stone);
      C(0,0,14,2.6,1.52);
      C(0,0,12.4,4.8,1.52);
      C(0,0,10,6.6,1.52);
      C(0,0,7,8,1.52);
      C(0,0,4,8.97,1.52);
      figure(0,2.21,0,2.36,bronze,[[[-.33,1.06,.16],[-.14,.93,.29]],[[.34,1.08,.27],[.12,.96,.29]]],[],.035,.39,4);
      O(.09,6.26,.39,.24,.34,.19,dark);
      for(const i of sides)for(let j=0;j<6;j++){
       const a=i*(1.32+j*.76),h=1.71-.17*j,b=.84*sin(j*2);
       L([a,h-.48,b],[a+i*.32,h+1.2,b],.56,bronze,.28);
       ball(a+i*.39,h+1.49,b,.239,bronze);
       L([a+i*.24,h+1,b],[a+i*.96,h+(i<0?1.61:.52),b+.2],.114,bronze,.071);
      }
      L([-3.31,1,.4],[-4.42,5.11,.4],.057,dark);F([[-4.42,5.09,.4],[-5.96,4.39,.22],[-4.16,4.06,.39]],bronze);
      break;
    }
    case 'bohemia-stulc': {
      base(1.26,.47,1.16);B(0,1.11,0,.68,1.36,.65,stone);B(0,1.79,0,.84,.16,.76,grey);P(0,0,.47,1.84);
      O(0,1.99,0,.45,.22,.25,bronze);D(0,0,2.04,.19,.158,dark);
      O(0,2.37,0,.216,.287,.224,bronze);O(0,2.51,-.058,.227,.161,.224,dark);O(0,2.34,.223,.037,.075,.064,bronze);
      for(const i of sides){O(i*.083,2.397,.206,.044,.019,.011,dark);L([0,1.88,.22],[i*.23,2.13,.14],.046,dark)}
      break;
    }
    case 'bohemia-karlach': {
      base(1.31,.39,1.29,stone);
      figure(0,.39,0,1.055,grey,[[[-.29,1.15,.21],[-.11,1.08,.29]],[[.34,1.04,.19],[.14,1.28,.27]]],[],.021,.423,2);
      B(-.12,1.54,.32,.36,.44,.081,stone,.1,.21);
      L([.077,1.75,.32],[.077,1.49,.33],.015,light);B(.077,1.68,.33,.15,.032,.035,light);
      O(0,1.87,-.06,.39,.22,.25,grey);
      break;
    }
    case 'bohemia-streams': {
      const rim=[[-2,.2,0],[-1.56,.2,-.78],[-.82,.2,-1.14],[-.32,.2,-.76],[.15,.2,-.84],[.32,.2,-.41],[1.17,.2,-.51],[2.19,.2,-.16],[1.49,.2,.83],[.63,.2,.74],[.07,.2,.59],[-.78,.2,1.13],[-1.7,.2,.73]];
      Tub(rim,.105,grey,true);
      rim.forEach((p,i)=>F([[0,.17,0],p,rim[(i+1)%rim.length]],0x719696));
      for(const i of sides){
       g.frame(i*.91*cos(yaw),-i*.91*sin(yaw),yaw-i*1.16);
       figure(0,.19,0,1,bronze,sides.map(k=>[[k*.33,1.12,.18],[k*.07,.9,.27]]));
       line([[0,1.08,.3],[0,1.11,.49],[0,.88,.72],[.11,.21,.95]],.016,0x9cbebf);
       P(0,0,.34,2.15);
      }
      break;
    }
    case 'bohemia-jirasek': {
      base(2.31,1.63,2.25);
      B(0,2.12,-.35,1.23,1,1.24,dark);B(0,2.67,-.84,1.34,1.67,.21,bronze);
      figure(0,1.31,-.41,1.41,bronze,[[[-.39,1.23,.29],[-.29,1.19,.48]],[[.45,1.09,.23],[.29,.95,.52]]],sides.map(i=>[[i*.26,.86,.57],[i*.24,.29,.94]]),.028,0,2);
      L([-.31,2.83,.26],[-.56,3.19,.29],.023,gold);
      O(0,3.69,-.18,.191,.21,.16,dark);
      for(const i of sides)H(i*.108,3.88,-.173,.077,.012,steel);
      break;
    }
    case 'bohemia-eliska': {
      base(1.58,.91,1.49,grey);
      // Seat the hem on the cap and keep raised walkers outside the marble.
      D(0,0,.9,.078,.48,chalk,.47,8);
      P(0,0,.47,2.55,.91);
      P(0,0,.18,3.1375,2.55);
      figure(0,.91,0,1.1,chalk,sides.map(i=>[[i*.34,1.14,.12],[i*.105,1.02,.29]]),[],.016,.43,3);
      D(0,0,2.13,.422,.49,chalk,.217,16);ball(0,2.51,.24,.071,light);
      L([-.32,2.06,.32],[.28,2.01,.34],.055,light);
      O(0,2.96,-.17,.126,.129,.111,chalk);
      break;
    }
    case 'bohemia-joseph': {
      D(0,0,-.13,.52,2.12,grey,2.21,12);D(0,0,.39,.03,1.94,0x749391);
      D(0,0,.39,1.12,1.03,stone,.78,8);D(0,0,1.5,3.58,.422,light,.34);
      for(const i of [1.52,4.98,5.17])D(0,0,i,.19,.55,stone,.63,8);
      repeat(4,t=>{
       const p=(a,h)=>[a*sin(t),h,a*cos(t)];
       ball(...p(.92,1.08),.228,stone);ball(...p(1.1,1),.111,dark);
       line([p(1.11,.99),p(1.34,.93),p(1.62,.42)],.026,steel);
      });
      figure(0,5.34,0,.99,stone,[[[-.32,1.15,.12],[-.43,1.34,.19]],[[.39,1.14,.26],[.21,1.19,.33]]],[],.026,.33,4);
      figure(.34,6.43,.28,.33,light,sides.map(i=>[[i*.39,1.32,0],[i*.53,1.56,0]]));
      P(0,0,2.17,.48);P(0,0,.94,1.63);
      break;
    }
    case 'bohemia-halek': {
      B(0,1.49,-.53,1.75,3.08,.92,stone);C(0,-.53,1.76,.96,3.1);
      for(let i=-7;i<=7;i++){
       const a=i*.182,u=3.22*sin(a),w=2.71-3.22*cos(a);
       B(u,.22,w,.64,.48,.69,light,-a);C(u,w,.64,.69,.47,-a);
      }
      D(0,.36,.43,.34,.44,grey,.71);
      H(0,1.7,.01,.54,.13,light);O(0,1.67,.08,.31,.39,.21,grey);O(0,1.59,.26,.158,.13,.12,stone);
      O(0,3.21,-.48,.5,.24,.29,bronze);O(0,3.65,-.48,.255,.33,.268,bronze);
      O(0,3.48,-.24,.164,.159,.095,dark);O(0,3.87,-.54,.28,.175,.257,dark);
      for(const i of sides)ball(i*.093,3.692,-.24,.027,dark);
      break;
    }
    case 'bohemia-roezl': {
      for(let j=0;j<5;j++)D(0,0,j*.112,.122,2.5-.23*j,grey,2.5-.23*j,20);
      B(0,1.5,0,1.55,1.96,1.71,stone);B(0,2.47,0,1.94,.21,1.91,light);
      figure(-.21,2.57,0,1.29,bronze,[[[-.39,1.12,.21],[-.31,.83,.36]],[[.41,1.18,.19],[.38,1.32,.36]]],[[[-.17,.52,0],[-.21,.08,-.17]],[[.16,.54,.22],[.26,.08,.38]]]);
      D(-.21,0,4.97,.064,.49,dark);D(-.21,0,5,.29,.253,bronze,.22);
      B(-.62,3.58,.46,.32,.44,.11,dark,0,-.22);
      L([.28,4.13,.46],[.41,4.63,.4],.024,bronze);repeat(6,t=>ball(.41+.086*sin(t),4.63+.086*cos(t),.4,.061,gold));
      figure(.59,2.55,-.39,.59,bronze,sides.map(i=>[[i*.38,1,.25],[i*.21,.83,.51]]),sides.map(i=>[[i*.31,.66,.45],[i*.24,.08,.68]]));
      P(0,0,1.61,.6);C(0,0,1.88,1.91,2.58);
      break;
    }
    case 'bohemia-purkyne': {
      base(1.99,.92,1.89);
      B(0,1.67,-.19,1.22,.15,1.03,bronze);B(0,2.12,-.71,1.28,1.04,.12,dark);
      for(const i of sides)for(const j of sides){
       const a=i*.49,b=-.16+j*.39;
       D(a,b,.9,.78,.087,bronze);for(const y of [1.04,1.39,1.51])D(a,b,y,.066,.124,bronze);
      }
      figure(0,.71,-.25,1.31,bronze,[[[-.41,1.18,.21],[-.44,1.53,.39]],[[.47,1.22,-.03],[.44,1.25,-.32]]],sides.map(i=>[[i*.24,.82,.57],[i*.21,.23,.8]]),.04);
      for(let j=0;j<6;j++)line([[j*.09,1.23,-.81],[j*.09,2.71,-.75],[j*.09,2.61,-.43]],.073,bronze);
      break;
    }
    case 'bohemia-svetla': {
      for(let j=0;j<3;j++){
        const y=.074+j*.15,w=2.69-j*.24,h=.16,d=1.54-j*.12;
        B(0,y,0,w,h,d,grey);
        C(0,0,w,d,y+h/2);
      }
      B(0,1.27,0,1.13,1.66,1.01,grey);
      for(const i of sides)B(i*.77,.75,0,.47,.71,.94,grey);
      O(0,2.26,0,.67,.31,.33,bronze);O(-.04,2.73,0,.25,.331,.261,bronze);
      O(-.07,2.89,-.1,.273,.228,.27,dark);ball(.13,2.79,-.25,.157,dark);
      O(-.04,2.71,.251,.052,.087,.066,bronze);
      for(const i of sides){
       O(-.04+i*.098,2.775,.239,.043,.017,.018,dark);
       line([[i*.46,2.44,.08],[i*.21,2.28,.32],[i*.09,2.11,.34]],.083,dark);
      }
      C(0,0,1.24,1.12,2.34);
      for(const i of sides)C(i*.77,0,.47,.94,1.105);
      break;
    }
    case 'bohemia-palacky': {
      D(0,-1,0,1.02,6.6,grey,6.48,20);D(0,-2.4,1,8.54,3.26,grey,1.63,8);
      D(0,-2.4,9.45,.69,2.15,stone,1.97,12);
      repeat(16,t=>O(1.91*sin(t),9.59,-2.4+1.91*cos(t),.17,.48,.15,bronze,.26));
      B(0,2,1.6,3.71,2,3.19,stone);
      figure(0,1.27,1.56,2.41,grey,sides.map(i=>[[i*.43,1.08,.12],[i*.31,.92,.44]]),sides.map(i=>[[i*.23,.87,.53],[i*.24,.31,.81]]),0,.38,3);
      for(const i of sides){
       B(i*5.36,1.76,.31,3.12,2.64,3.54,grey);
       for(let j=0;j<4;j++){
       const a=i*(4.28+j*.69),y=3.74+.86*sin(j);
       L([a,3,.2],[a+i*.43,y+.69,.13],.43,bronze,.27);ball(a+i*.44,y+.91,.12,.246,bronze);
       L([a,y,.18],[a+i*.86,y+i*1.2,.4],.17,bronze,.084);
       }
       C(i*5.36,.31,3.18,3.55,3.11);
      }
      P(0,-1,6.6,1);C(0,1.6,3.71,3.19,3);
      break;
    }
    case 'bohemia-mushrooms': {
      for(const [a,b,h,r] of [[-1.67,0,3.41,1.1],[0,-.32,5,1.34],[1.78,.12,2.77,.92]]){
       const y=grade(a,b);
       const lean=a>0?-.24:.25;
       line([[a,y-.14,b],[a+lean*.5,y+h*.19,b+.067],[a+lean,y+h*.47,b],[a-.14,y+h-.53,b]],.119,0xd38177);
       O(a-.14,y+h-.56,b,r,.55,r,0xe1977b,0,0,13);
       O(a-.14,y+h-.705,b,r*.955,.438,r*.955,0xffbd65,0,0,13);
       repeat(26,t=>{
         const edge=(u,v)=>[a-.14+r*u*sin(t),y+h-v,b+r*u*cos(t)];
         L(edge(.07,1.146),edge(.64,1.043),.022,0xffe6ac);
         L(edge(.64,1.043),edge(.958,.736),.022,0xffd890);
       });
       P(a,b,.29,y+h-.46);
      }
      break;
    }
    case 'bohemia-legions': {
      base(8.21,1.69,5.16);
      D(0,0,1.61,12.34,1.68,grey,.84,4);D(0,0,13.95,1.05,.84,grey,.01,4);
      for(const i of sides)for(let j=0;j<3;j++){
       const a=i*(1.02+j*1.09),b=1.47-j*.49;
       L([a,1.69,b],[a,3.49,b],.36,bronze,.289);
       ball(a,3.84,b,.24,bronze);D(a,b,3.96,.15,.285,dark,j===1?.31:.21,10);
       L([a-.26,3.28,b],[a+.31,2.64,b+.28],.103,bronze);
       L([a+.24,1.72,b+.33],[a+.41,4.19,b+.28],.046,dark);
      }
      B(0,5.84,1.092,.94,1.42,.09,bronze,PI/4);
      break;
    }
    case 'bohemia-peas': {
      D(0,0,-.12,.32,.79,dark);
      for(let j=0;j<4;j++){
       const a=j*1.53,p=(r,h)=>[r*sin(a),h,r*cos(a)];
       line([p(.3,.12),p(.61,1.14),p(1.14,2.27),p(.89,3.23),p(1.45,3.82)],.078,bronze);
       const q=p(1.45,3.82);
       line(Array.from({length:16},(_,k)=>[q[0]+.31*cos(k*.55),q[1]+.23+.26*sin(k*.55),q[2]+.014*k]),.028,bronze);
       for(let k=0;k<4;k++){
        const i=j*4+k,h=1.66+k*.416,r=1.2+.14*sin(k),c=i<12?gold:0x598055;
        const [a,y,b]=p(r,h);
        if(i<9||i>=12&&i<15)ball(a,y,b,.198,c);
        else {B(a,y,b,.31,.32,.33,c,k,.27);ball(a+.088,y+.041,b,.129,c)}
       }
       for(const i of sides)O(...p(.69,1.42+.22*i),.57,.091,.259,bronze,i*.57);
      }
      P(0,0,.83,1.31);P(0,0,1.43,3.53,1.28);
      break;
    }
    case 'bohemia-edison': {
      // Interlocking open wire envelopes, two long and two squat.
      for(let j=0;j<4;j++){
       const t=j*PI/2+.32,s=j%2?1.38:1.73;
       const p=(h,r,u)=>[(h+.38)*cos(t)-r*sin(t)*cos(u),1.83+r*sin(u)+h*.24,(h+.38)*sin(t)+r*cos(t)*cos(u)];
       const profile=[[-1,.29],[-.68,.37],[-.38,.58],[.09,.98],[.57,1.13],[.83,.96],[.97,.49],[1,.03]];
       for(let i=0;i<profile.length;i++){
        const [h,r]=profile[i];
        repeat(8,a=>{
         const q=p(h*s,r,a);
         L(q,p(h*s,r,a+tau/8),.017,steel,.017,3);
         if(i)L(q,p(profile[i-1][0]*s,profile[i-1][1],a),.017,steel,.017,3);
        });
       }
       L(p(-s,0,0),p(-s-.55,0,0),.31,steel,.26);
      }
      for(const i of sides)L([i*.77,0,0],[i*.44,1.17,.17],.074,steel);
      C(0,0,3.93,3.94,3.14);
      break;
    }
    case 'bohemia-cube': {
      D(0,0,-.1,.22,2.65,grey);D(0,0,.12,.026,2.54,0x52666a);
      B(0,.28,0,2.64,.3,2.64,dark);B(0,1.98,0,3.14,3.14,3.14,0x1d252a);
      for(const i of sides)for(let j=-16;j<=16;j++){
       const a=.093*j,w=.003+.003*(1+sin(j*19));
       B(a,1.86,i*1.573,w,3.36,.006,0x627477);
       B(i*1.573,1.86,a,.006,3.36,w,0x627477);
      }
      P(0,0,2.65,.16);C(0,0,3.15,3.15,3.55);
      break;
    }
    case 'bohemia-flag': {
      base(5.9,1.26,5.1,stone);
      B(0,2.73,0,3.21,3.02,2.94,grey);B(0,4.22,0,3.49,.25,3.16,stone);C(0,0,3.49,3.16,4.35);
      figure(0,4.34,0,2,bronze,[[[-.44,1.03,.23],[-.616,.89,.153]],[[.58,1.62,.21],[.87,1.89,.31]]],[[[-.27,.55,-.15],[-.35,.08,-.24]],[[.22,.59,.25],[.36,.08,.34]]],.09);
      D(.18,0,8.14,.36,.41,bronze,.26);B(.18,7.11,0,1.35,.137,.94,dark);
      L([-2.63,4.51,.63],[.56,8.19,-.11],.067,bronze);
      for(let j=0;j<7;j++)line([[-1.1,6.14,.4],[-1.53,5.42,.38+j*.071],[-2.41+j*.131,4.37,.29]],.114,bronze);
      break;
    }
    case 'bohemia-masaryk': {
      D(0,0,-.12,.31,1.17,grey);D(0,0,.19,1.26,.95,grey,.93);P(0,0,1.17,1.45);
      figure(0,1.45,0,1.48,bronze,sides.map(i=>[[i*.32,1.11,.14],[i*.23,.82,.22]]),[],.02,.31);
      O(0,4.01,.22,.127,.17,.111,dark);
      for(const i of sides){
       H(i*.108,4.14,.284,.081,.012,dark);
       L([i*.27,3.78,.18],[.02,3.28,.34],.048,dark);
      }
      for(let i=-1;i<=1;i++)B(.09*i,.94,.938,.037,.11,.023,[chalk,0xa63830,0x34517e][i+1]);
      break;
    }
    case 'bohemia-standard': {
      base(1.92,2.31,1.79,stone);
      figure(0,2.31,0,1.23,light,[[[-.41,1.17,.12],[-.39,.91,.27]],[[.41,1.21,.21],[.52,1.37,.22]]],[],.01,.39,3);
      D(0,0,4.61,.219,.25,stone,.12);ball(0,4.88,0,.072,light);
      O(-.43,3.39,.42,.45,.61,.088,stone);B(-.43,3.4,.52,.071,.79,.041,grey);B(-.43,3.55,.52,.49,.081,.041,grey);
      L([.64,2.3,.27],[.64,5,.27],.041,grey);
      F([[.64,4.89,.27],[1.15,4.63,.21],[.97,4.11,.28],[.64,4.17,.27]],stone);
      break;
    }
    case 'bohemia-cerberus': {
      B(0,1.74,-.91,3.84,3.56,.4,grey);
      for(let j=0;j<15;j++){const a=PI*j/14;B(1.63*cos(a),3.01+1.44*sin(a),-.78,.36,.46,.69,stone,0,a-PI/2)}
      D(0,.61,-.11,.58,1.52,stone,1.94,18);
      for(let j=-6;j<=6;j++)O(j*.18,1.02,.88,.24,.134,.63,light,-j*.04);
      figure(0,1.56,-.19,1.24,stone,[[[-.52,1.63,.12],[-.44,1.94,.22]],[[.46,.99,.37],[.34,.61,.58]]],[[[-.27,.46,.11],[-.45,.08,0]],[[.24,.71,.3],[.46,.15,.32]]],.11,0,4);
      L([-.52,3.91,.12],[-1.22,4.35,.15],.08,stone,.2);
      for(let j=-1;j<=1;j++){
       const a=j*.54;O(a,1.87,.65,.31,.34,.42,stone);O(a,1.82,.99,.187,.137,.22,grey);
       line([[a,1.79,1.19],[a,1.61,1.44],[a,.47,1.72]],.028,steel);
      }
      C(0,.21,3.94,3.31,3.49);
      break;
    }
    case 'bohemia-ardo': {
      base(6.56,.64,4.82);B(0,1.61,0,4.19,2.03,2.38,grey);C(0,0,4.2,2.4,2.63);
      for(const i of sides)for(const j of sides){
       const a=i*2.19,b=j*1.48;
       D(a,b,.61,.38,.59,grey);
       L([a,.98,b],[a,3.36,b],.49,bronze,.28);
       ball(a,3.61,b,.241,bronze);L([a-.29,3.06,b],[a+.26,2.57,b+.32],.116,bronze);
       L([a+i*.34,1.17,b+.22],[a+i*.35,3.84,b+.22],.037,dark);
       P(a,b,.56,3.65);
       L([i*1.02,2.61,j*.31],[i*.94,3.69,j*.31],.098,bronze,.178);
      }
      O(0,3.87,0,1.55,.62,.61,bronze);L([-1,3.92,0],[-1.42,5.05,0],.48,bronze,.27);
      O(-1.61,4.93,0,.61,.29,.26,bronze,.76);
      for(const i of sides){
       ball(-1.68,5.04,i*.244,.05,gold);
       L([-1.31,5.13,.14*i],[-1.28,5.47,.19*i],.091,dark,.01);
       line([[-1.98,4.57,.14*i],[-1.03,4.39,.47*i],[-.44,5.09,.31*i]],.032,dark);
      }
      line([[1.32,4,0],[1.72,3.59,.08],[1.88,2.78,.11]],.166,dark);
      figure(0,3.09,0,1.52,bronze,[[[-.39,1.18,.27],[-.33,1.29,.27]],[[.43,1.23,.14],[.57,1.38,.26]]],sides.map(i=>[[-.19,.71,i*.45],[-.04,.31,i*.49]]));
      D(0,0,6.02,.32,.28,dark,.046);L([.86,3,.39],[.86,7.2,.39],.038,bronze);
      F([[.86,7.01,.39],[1.97,6.79,.35],[1.53,6.35,.35],[.86,6.38,.39]],bronze);
      break;
    }
    case 'bohemia-churchill': {
      base(2.25,1.24,2.04);
      figure(0,1.24,0,1.56,bronze,[[[-.39,1.11,.26],[-.54,.88,.49]],[[.39,1.16,-.04],[.23,1.03,.21]]],[[[-.15,.52,.25],[-.24,.08,.32]],[[.24,.51,0],[.29,.08,-.09]]],-.12,.39,0,-.04);
      O(.14,3.09,-.27,.67,1.21,.42,dark,.26);
      O(-.26,4.24,.08,.264,.217,.245,bronze);
      L([-.89,1.24,.79],[-.84,2.66,.77],.036,dark);L([-.99,2.65,.77],[-.67,2.66,.77],.046,dark);
      break;
    }
    case 'bohemia-rivers': {
      D(0,0,-.1,.54,2.4,stone,2.56,24);D(0,0,.44,.05,2.29,0x779697);
      for(let j=0;j<4;j++){
       const t=yaw+j*PI/2,a=1.77*sin(t),b=1.77*cos(t);
       g.frame(a,b,t+.42);
       const i=j%2?1:-1;
       L([0,.48,0],[i*.17,1.64,0],.089,bronze,.21);
       L([i*.12,1.39,0],[-i*.52,.84,.24],.11,bronze,.043);
       L([i*.17,1.52,0],[0,2.12,.08],.154,bronze,.23);
       O(0,2.36,.14,.159,.218,.165,bronze,-i*.33,0,8);
       B(0,2.39,.27,.32,.09,.066,dark);
       for(const k of sides){
        L([k*.17,2.02,.1],[k*.43,1.82,.22],.072,bronze);
        L([k*.43,1.82,.22],[k*.21,1.94+j*.091,.37],.071,bronze,.035);
       }
       if(j===0){O(-.12,1.91,.36,.19,.29,.077,bronze,-.43);L([-.05,2,.36],[.43,2.47,.37],.054,gold)}
       if(j===1)L([-.26,2.31,.32],[.74,2.13,.41],.029,gold);
       if(j===2){O(.26,2.13,.39,.23,.09,.073,bronze);L([-.19,1.81,.43],[.36,2.69,.44],.017,gold)}
       if(j===3){H(0,2,.37,.19,.038,gold);L([.11,2,.37],[.44,2.18,.42],.041,gold,.16)}
      }
      g.frame();P(0,0,2.53,.52);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.69}));
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,g.base,z);mesh.name=work.name;mesh.castShadow=true;
  parent.add(mesh);
  geometry.addEventListener('dispose',()=>material.dispose());
}
