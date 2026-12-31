import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Metric studies from BKOR descriptions and dimensions. Local +Z faces the
// selected pavement. Rotation, depth, small details and plinths are estimates.
export function polder({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,shape:addShape,contact:C,post:P,face:F,grid:G,block:B,
    oval:oval,beam:L,disk:D,tube:Tub,hoop:H,path}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI,atan2,hypot}=Math, tau=2*PI, pair=[-1,1];
  const [ex,,ez]=work.pose[0],yaw=atan2(ex,ez);
  function local(a=0,b=0,t=0){frame(a*cos(yaw)+b*sin(yaw),b*cos(yaw)-a*sin(yaw),yaw+t)}
  local();
  const rust=0xa34528,red=0xde3023,yellow=0xffc22b,blue=0x225cbf,green=0x52aa75,
    white=0xf7f3df,black=0x24242a,steel=0xc0cdd1,slate=0x646775,rock=0xbcb5a5,
    bronze=0x547169,dark=0x30423e,gold=0xb88d54,wood=0x975335,pink=0xe86b90;
  const colors=[red,yellow,blue,green,pink,white];
  function O(a,h,b,w,v,d,c,t=0,p=0,n=9){oval(a,h,b,w,v,d,c,t,p,n)}
  function bar(a,b,w,c,d=w){
    const [u,v,k]=b.map((m,i)=>m-a[i]);
    B(a[0]+u/2,a[1]+v/2,a[2]+k/2,w,hypot(u,v,k),d,c,atan2(u,k),0,atan2(hypot(u,k),v));
  }
  function slab(w,h,d,c=rock){B(0,h/2,0,w,h,d,c);C(0,0,w,d,h)}
  function rim(y,r,t,c){H(0,y,0,r,t,c,PI/2,0,24)}
  function sheet(points,c,depth=.04){
    const shape=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    const g=new T.ExtrudeGeometry(shape,{depth,bevelEnabled:false});
    g.translate(0,0,-depth/2);
    // Append through the same indexed geometry builder.
    addShape(g,c);
  }
  switch(id){
    case 'polder-space-time-ii': {
      for(let j=0;j<4;j++){
        local([0,-.8,.64,.1][j],[0,.5,-.3,.35][j],.27*j);
        for(const a of pair)for(const b of pair){
          B(a*1.41,1.5+3*j,b*1.41,.18,3,.18,black);
          B(0,1.5+3*j+a*1.41,b*1.41,2.82,.18,.18,black);
          B(a*1.41,1.5+3*j+b*1.41,0,.18,.18,2.82,black);
        }
        B(-.45,1.5+3*j,1.39,1.65,2.68,.07,[white,blue,red,white][j]);
        B(1.4,1.15+3*j,0,.07,1.9,2.7,j%2?white:slate);
        if(!j)C(0,0,3,3,3);
      }
      break;
    }
    case 'polder-de-witte-bollen': {
      D(0,0,0,.09,.49,rock);
      G(36,7,(u,v)=>[v*sin(tau*u),.07+.18*v*v,v*cos(tau*u)],white);
      rim(.25,1,.025,white);
      O(-.13,.61,0,.76,.57,.7,white,-.15,0,24);
      O(.15,1.54,.09,.72,.57,.69,0xe8e9e1,.24,0,24);
      O(-.06,2.46,-.04,.62,.54,.6,white,-.25,0,24);
      P(0,0,.79,3);
      break;
    }
    case 'polder-mobile': {
      for(const s of pair){
        local(2.4*s,0,s*.25);
        D(0,0,0,.24,.54,slate);D(0,0,.24,4.09,.15,steel);
        D(0,0,4.2,.46,.24,slate);
        Tub([[-2.55*s,4.55,0],[0,4.55,0],[2*s,4.55,0],[2.5*s,5,0],[2.27*s,5.7,0],[1.6*s,5.88,0],[1.16*s,5.54,0]],.12,steel,false,10,36);
        L([-2.55*s,4.55,0],[-1.95*s,4.55,0],.21,black);
        P(0,0,.54,.24);P(0,0,.15,4.33,.24);P(0,0,.24,4.66,4.2);
      }
      break;
    }
    case 'polder-de-pinguins': {
      D(0,0,0,.14,2.5,0xdbc8a2);
      for(let j=1;j<=5;j++)rim(.14,.46*j,.014,white);
      for(let j=0;j<16;j++)B(0,.144,0,4.94,.012,.016,white,j*PI/16);
      P(0,0,2.5,.15);
      for(const s of pair){
        local(.65*s,0,-.51*s);
        O(0,.98,0,.39,.79,.39,dark,0,-.11,16);
        O(0,.91,.13,.34,.67,.31,bronze);
        O(0,1.75,.03,.28,.34,.27,dark);
        L([0,1.8,.21],[0,1.75,.59],.12,gold,.01);
        for(const k of pair){
          O(.18*k,1.84,.23,.035,.035,.03,gold);
          O(.4*k,1.08,0,.083,.52,.14,bronze,k*.26);
          O(.15*k,.21,.15,.15,.07,.27,dark);
        }
        P(0,0,.56,2.09);
      }
      break;
    }
    case 'polder-divergence': {
      for(const s of pair){
        Tub(path(48,u=>{const t=tau*u;return [s*.81*(1-cos(t)),1+.94*sin(t),s*.42*sin(2*t)]}),.05,steel,true,10,64);
        B(.81*s,.04,0,.31,.08,.3,slate);P(.81*s,0,.73,1.95);
      }
      break;
    }
    case 'polder-houten-spiralen': {
      for(const s of pair){
        local(.76*s,0,s);
        for(let j=0;j<24;j++)G(4,8,(u,v)=>{
          const t=(j+u)/24,a=12*t*s,r=.45-.26*t;
          return [r*sin(a),3*t+v*(1-t)*1.34,r*cos(a)];
        },[wood,0xb46a35,0xa95f35][j%3]);
        D(0,0,0,.12,.47,wood);P(0,0,.46,2.95);
      }
      break;
    }
    case 'polder-baken': {
      D(0,0,0,.36,1.22,rock,1.43);D(0,0,.36,.1,1.43,0xd5cfc0);
      D(0,0,.46,3.63,.16,steel);P(0,0,1.43,.46);P(0,0,.21,4.1);
      for(let j=0;j<3;j++){
        local(0,0,j*tau/3);
        L([0,3.35,0],[.62,3.35,0],.07,steel);
        D(.62,0,2.64+j*.2,1.96,.27,white);
        for(const y of [2.64,4.54])D(.62,0,y+j*.2,.06,.28,steel);
        D(.62,0,4.605+j*.2,.01,.225,black);
      }
      break;
    }
    case 'polder-hommage-aan-oud-en-van-doesburg': {
      for(let j=0;j<3;j++){
        local((j-1)*.5,(j-1)*.83,(j-1)*.13);
        B(0,5.3,0,7.5,7.5,.2,[0xe6e6dc,white,0xf5f6ef][j],0,PI/4);
        for(let k=0;k<5;k++)C(0,0,1+k,.21,1+k*.5,0,k*.5);
      }
      break;
    }
    case 'polder-de-boeg': {
      slab(7,.8,5);
      for(const s of pair){
        G(8,30,(u,v)=>[s*u*(2.9-2.45*v),.8+45.2*v,(1-v)*2.1-u*(3.9-3.2*v)+.55*v],s>0?steel:0x95a7af);
        for(let j=1;j<=7;j++)L([s*.36*j,.8,2.1-.48*j],[s*.056*j,46,.55-.087*j],.035,slate);
      }
      C(0,0,5,4,40);
      for(let j=-2;j<=2;j++){
        const a=j*1.18,h=2.2+.29*cos(j*2);
        O(a,h,2.43,.45,.92,.34,bronze,j*.18);
        O(a,h+1.08,2.4,.29,.34,.3,dark);
        for(const s of pair){
          L([a+s*.16,h-.3,2.4],[a+s*.32,.78,2.27],.19,dark,.12);
          L([a+s*.31,h+.45,2.39],[a+s*.67,h+.6+s*.59,2.7],.16,bronze,.1);
        }
      }
      break;
    }
    case 'polder-marathonbeeld': {
      // Seat the plinth on sloped pavement without moving the plaque rows.
      const bottom=Math.min(0,grade(-1.3,-.825),grade(-1.3,.825),grade(1.3,-.825),grade(1.3,.825))-.01;
      B(0,(.77+bottom)/2,0,2.6,.77-bottom,1.65,slate);
      C(0,0,2.6,1.65,.77);
      for(let j=0;j<14;j++)B((j%7-3)*.34,.24+.32*Math.floor(j/7),.83,.29,.22,.025,gold);
      // Twenty colours for the nations of the marathon. Hues approximated.
      const flags=[...colors,0xa31644,0xe58f28,0x1392a6,0xf97a46,0x743e89,
        0x8ea638,0x253477,0x84c5e3,0x398348,0xa44232,0xcc4880,0x692c33,0x547caf,0xf8df92];
      for(let j=0;j<15;j++)for(let k=0;k<9;k++){
        G(2,2,(u,v)=>{
          const t=(k+u)*tau/9,f=(j+v)/15,r=.27+.54*sin(PI*f)+.15*sin(5*PI*f);
          return [.32*sin(7*f)+r*cos(t),.77+4.73*f,r*.77*sin(t)];
        },flags[(j*7+k*5+Math.floor(j*k/4))%20]);
      }
      P(0,0,.84,5.5);
      break;
    }
    case 'polder-schietschijf': {
      for(const s of pair){
        B(.38*s,.58,0,.1,1.16,.2,red,0,s*.09);
        B(.43*s,.05,0,.41,.1,.62,red);
      }
      for(let j=0;j<5;j++)L([0,1.5,-.085-.015*j],[0,1.5,.085+.015*j],.85-.165*j,j%2?yellow:red,undefined,36);
      C(0,0,1.55,.44,2.34);
      break;
    }
    case 'polder-elevazione': {
      for(let j=0;j<4;j++){
        local(0,0,j*PI/2+.4);
        // Seat each leaning alder below its own grade while keeping the crown fixed.
        L([2.38,grade(2.38,0)-.025,0],[2.13,4.1,0],.15,wood,.08);
        P(2.38,0,.18,4.1);
        Tub([[0,3,0],[.48,2.55,0],[1.7,2.21,.1],[2.29,2.33,0],[2.66,2.02,.07]],.125,dark);
        for(let k=0;k<4;k++){
          const m=.43+k*.43;
          L([m,2.5-.1*k,0],[m+.52,1.92-.12*k,.38*sin(k*2)],.095,bronze,.021);
        }
      }
      L([0,2.45,0],[.19,9,.18],.45,dark,.21,17);
      for(let j=0;j<17;j++){
        const a=tau*j/17;
        Tub([[.45*sin(a),2.56,.45*cos(a)],[.39*sin(a),4,.39*cos(a)],[.13+.29*sin(a),6.3,.1+.29*cos(a)],[.19+.21*sin(a),9,.18+.21*cos(a)]],.032,bronze);
      }
      P(0,0,.46,9,2.4);
      break;
    }
    case 'polder-zwarte-kraai': {
      sheet([[-3,1.52],[-1.4,2.74],[-.73,4.4],[.38,5.24],[.72,5.83],[1.31,6],[1.88,5.85],[2.16,5.5],[2.87,5.25],[3,5.02],[2,4.98],[2.03,4.09],[1.69,3.07],[1,2.42],[.47,2.22],[-.48,2.2],[-1.7,1.61]],black,.13);
      for(const s of pair){
        bar([.46*s,2.54,0],[.6*s-.25,1.43,0],.19,black);
        bar([.6*s-.25,1.43,0],[.68*s,.1,0],.14,black);
        B(.68*s+.17,.09,0,1.04,.17,.18,black);
      }
      C(0,0,2.42,.24,2.7);
      break;
    }
    case 'polder-everzwijn': {
      slab(.61,.67,.38);
      O(-.07,.824,0,.206,.16,.134,dark,.32);
      O(.1,.948,0,.144,.12,.123,bronze,-.36);
      L([.13,.96,0],[.272,.896,0],.094,dark,.055);
      for(const s of pair){
        O(-.134,.765,.092*s,.108,.092,.06,bronze);
        O(.06,1.045,.067*s,.041,.061,.024,dark,.37);
        O(.165,.967,.096*s,.013,.014,.01,gold);
        L([.097,.86,.075*s],[.133,.68,.093*s],.039,dark,.027);
        Tub([[.203,.86,.063*s],[.243,.858,.064*s],[.252,.892,.074*s]],.009,gold);
      }
      break;
    }
    case 'polder-twee-harten': {
      B(0,2.32,0,.106,.53,.008,red);
      let crown=0;
      for(const y of [.29,2.54]){
        const edge=path(60,u=>{const a=tau*u;return [1.175*sin(a)**3,y+.082*(17+13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))]});
        sheet(edge,red,.008);
        for(const [,h] of edge)crown=Math.max(crown,h);
      }
      bar([0,0,.55],[0,.32,0],.025,red,.22);
      B(0,.022,.61,.58,.044,.41,red);
      C(0,0,2.35,.14,crown);C(0,.38,.57,.78,.32);
      break;
    }
    case 'polder-de-dobber': {
      D(0,0,0,.2,.74,rock);
      D(0,0,.2,8.8,.18,red);
      for(const y of [3.5,6.45]){
        O(0,y,0,1.02,1.1,1.02,red,0,0,24);
        rim(y,1.01,.022,0xb82c22);
        for(const s of pair)D(0,0,y+s*1.08-.08,.16,.245,rust);
      }
      P(0,0,.67,.2);P(0,0,.21,9);
      break;
    }
    case 'polder-appels': {
      for(const [a,b,t] of [[-2.5,0,.32],[-1,-1.54,-.25],[-.35,.52,.13],[3.45,-.2,-.42]]){
        local(a,b,t);
        for(let j=0;j<12;j++)G(4,12,(u,v)=>{
          const angle=(j+u)*tau/12,r=sin(v*PI)*(1+.032*cos(5*angle)-.09*cos(v*PI));
          return [r*sin(angle),.973-1.09*cos(v*PI)+.28*cos(v*PI)**15,r*cos(angle)];
        },[wood,0xb67945,0xa16637,0x985935][j%4]);
        L([0,1.61,0],[t,2.25,.12],.11,0x654633,.069);
        P(0,0,.99,1.85);
      }
      break;
    }
    case 'polder-vijf-papieren-boten': {
      for(let j=0;j<5;j++){
        local((j-2)*4.35,.78*sin(3*j+1),.29*cos(j*4));
        const c=[pink,blue,green,yellow,0xf57931][j];
        for(const s of pair){
          F([[0,1.16,s*.92],[-2,1.51,0],[-1.22,0,s*.63],[1.22,0,s*.63],[2,1.51,0]],c);
          F([[-1.35,.51,0],[0,3,0],[1.35,.51,0],[0,.62,s*.83]],c);
          L([0,1.16,s*.92],[s*2,1.51,0],.028,white);
        }
        C(0,0,3.5,1.58,1.5);
      }
      break;
    }
    case 'polder-fauteuils': {
      for(const s of pair){
        local(s*.96,0,-s*.24);
        const c=s>0?pink:blue;
        // Keep the seat level and extend the ceramic base to the low corner.
        const bottom=Math.min(0,grade(-.69,-.64),grade(-.69,.64),grade(.69,-.64),grade(.69,.64))-.015;
        B(0,(.62+bottom)/2,0,1.38,.62-bottom,1.28,c);
        O(0,.62,.1,.68,.16,.63,yellow);
        O(0,.94,-.5,.75,.56,.23,c);
        for(const j of pair){
          O(.575*j,.72,.09,.18,.32,.68,green);
          H(.575*j,.76,.73,.119,.04,red,0,0,16);
        }
        for(let j=0;j<9;j++){
          O(.4*cos(j*tau/9),1.09+.24*sin(j*tau/9),-.295,.074,.077,.038,colors[j%6]);
          B((j-4)*.146,.35,.65,.116,.23,.043,colors[(j+1)%6]);
        }
        C(0,0,1.46,1.41,1.32);
      }
      break;
    }
    case 'polder-konijn': {
      O(-.28,.36,0,.87,.41,.46,wood,0,0,18);
      O(.66,.39,0,.45,.37,.38,wood);
      O(-1.09,.39,0,.16,.16,.16,white);
      for(const s of pair){
        O(.25,.71,.16*s,.51,.092,.12,wood,-.02);
        O(.83,.49,.32*s,.05,.05,.032,black);
        O(.86,.11,.21*s,.39,.11,.14,wood);
        for(let j=0;j<6;j++){
          const t=.68*j-1.7;
          const a=.63*sin(t),h=.205*cos(t);
          O(-.28+a,.36+h,s*.46*Math.sqrt(1-(a/.87)**2-(h/.41)**2),.097,.088,.04,white);
        }
      }
      C(0,0,2.32,.84,.71);
      break;
    }
    case 'polder-spiraal-ii': {
      for(let j=0;j<14;j++){
        const a=j*.4;
        local(1.1*sin(a),1.1*cos(a),a);
        for(const s of pair)G(10,3,(u,v)=>[.54*u*u*s+.29*u,.085+2.1*u,.25*v+.31*u*s],s>0?steel:slate);
        B(0,.085,.13,.22,.17,.29,slate);P(0,.1,.29,1.9);
      }
      break;
    }
    case 'polder-de-pelikaan': {
      slab(1.24,1.1,.59,rust);
      for(let j=1;j<=12;j++)B(0,j*.084,0,1.25,.008,.6,rock);
      O(0,1.45,0,.31,.34,.21,white);
      for(const s of pair){
        for(let j=0;j<7;j++)O(s*(.37+.084*j),1.61+.047*j,-.08,.35+.03*j,.071,.097,white,.36*s);
      }
      Tub([[0,1.57,0],[-.12,1.88,0],[.11,1.93,.12],[.19,1.82,.18]],.105,white);
      L([.19,1.83,.18],[0,1.54,.23],.081,rock,.018);
      for(let j=-1;j<=1;j++)O(j*.18,1.24,.19,.105,.142,.091,white);
      C(0,0,.59,.46,1.9);
      break;
    }
    case 'polder-bospoldervos': {
      const fur=0xb45026,coat=0xd06933;
      O(-.7,4.64,0,4.62,1.72,1.58,fur,-.06,0,17);
      O(3.14,4.99,0,2.25,1.67,1.51,coat,.15);
      O(4.99,5.14,0,1.76,1.53,1.5,fur);
      L([5.7,5.15,0],[7.66,4.45,0],1.13,coat,.33);
      O(7.62,4.47,0,.38,.32,.39,black);
      for(const s of pair){
        L([4.64,6,.88*s],[4.24,7.96,1.29*s],.79,black,.03,5);
        F([[4.19,6.19,1.46*s],[5.22,6.23,1.4*s],[4.24,7.71,1.35*s]],rust);
        O(5.91,5.51,1.19*s,.25,.12,.14,black,.22);
        for(const k of pair){
          const a=k*3.23-.51,b=s*.84,f=a+.95*s*k;
          L([a,4.42,b],[a+.59*k,2.2,b],.84,fur,.41);
          L([a+.59*k,2.2,b],[f,.32,b],.41,dark,.33);
          O(f+.23,.29,b,.68,.29,.39,black);P(f,b,.55,2.35);
        }
        Tub([[6.31,3.05,.51*s],[6.8,4.36,0],[7.48,3.09,.48*s]],.093,white);
      }
      O(6.94,2.08,0,.96,1.36,.71,white,-.18);
      P(6.92,0,.95,3.4,.68);
      Tub([[-3.9,4.74,0],[-6.25,5.28,0],[-6.81,7.29,.15],[-6.39,8.59,.48]],1.18,fur,false,12,20);
      L([-6.53,8.25,.42],[-5.29,9.99,.61],1.18,white,.02);
      C(-.4,0,8.6,3,6.1,0,2.85);
      break;
    }
    case 'polder-twee-kolommen': {
      for(const s of pair){
        local(s*.91,.34*s,.17*s);
        B(0,3.5,0,.6,7,.6,red);
        B(-.292,3.5,.303,.017,6.99,.01,0xff6750);
        B(0,6.986,0,.61,.028,.61,rust);
        B(0,.055,0,.82,.11,.82,slate);
        for(const a of pair)for(const b of pair)D(a*.35,b*.35,.11,.05,.034,steel);
        C(0,0,.62,.62,7);
      }
      break;
    }
    case 'polder-cone-male': {
      slab(1.18,.56,1.43);
      for(let j=0;j<9;j++){
        G(5,7,(u,v)=>{
          const a=(j+1.19*u)*tau/9,r=.74-.67*v+.048*u;
          return [r*cos(a),.48+2.77*v,1.64*v-.23+r*sin(a)];
        },[dark,bronze,0x6d8067][j%3]);
      }
      C(0,.31,1.41,1.9,2.32);
      break;
    }
    case 'polder-menhir': {
      B(0,2.25,0,.63,4.5,.55,wood);
      for(let j=0;j<7;j++)B(.086*j-.27,1.62,.276,.012,3.24,.01,0x764026);
      G(40,8,(u,v)=>{
        const a=tau*u,r=.48+.29*(1-v)+.08*cos(6*a);
        return [r*sin(a),3.18+1.21*v+.1*sin(3*a),r*cos(a)];
      },bronze);
      D(0,0,4.28,.1,.52,dark);C(0,0,.64,.56,4.5);
      break;
    }
    case 'polder-groeielementen': {
      for(const s of pair){
        local(s*.82,.22*s);
        const h=s>0?7:6.33,c=s>0?red:blue;
        G(24,56,(u,v)=>{
          const r=.21+.36*sin(PI*v)**.5*(.5+.5*cos(PI*v*(s>0?8:6)));
          return [r*sin(tau*u),v*h,r*cos(tau*u)];
        },c);
        D(0,0,h-.025,.025,.215,c);P(0,0,.49,h);
      }
      break;
    }
    case 'polder-obelisk': {
      slab(2.5,.38,2.5);
      for(const a of pair)for(const b of pair)O(a*.74,.74,b*.74,.38,.38,.38,black,0,0,14);
      for(let j=0;j<46;j++){
        const w=2.14-j*.038,y=1.1+j*.15;
        B(0,y+.075,0,w,.143,w,j%3?0x299e9c:0x388f90);
        for(const s of pair)for(let k=-1;k<=1;k++){
          const p=w*(k+.22*(j%2))*.29;
          B(p,y+.075,s*w/2,.009,.144,.014,slate);
          B(s*w/2,y+.075,p,.014,.144,.009,slate);
        }
      }
      C(0,0,2.1,2.1,8);
      break;
    }
    case 'polder-spelende-beertjes': {
      slab(.72,.38,.57,rock);
      for(const s of pair){
        const a=.147*s,h=.624+.038*s;
        O(a,h,0,.122,.188,.125,dark,s*.28);
        O(a*.71,h+.132,0,.104,.09,.103,bronze);
        O(.035*s,h+.116,.041,.052,.048,.059,dark);
        for(const k of pair){
          O(a*.88,h+.2,k*.064,.035,.031,.03,dark);
          O(.185*s,.432,k*.086,.093,.064,.052,bronze);
          L([a,h+.043,k*.094],[-.045*s,h+.097,k*.101],.047,bronze,.036);
        }
      }
      C(0,0,.56,.39,.83);
      break;
    }
    case 'polder-de-stoel-van-ficheroux': {
      D(0,0,.435,.041,.218,dark);
      rim(.236,.19,.014,black);
      for(const a of pair)for(const b of pair)L([.163*a,0,.171*b],[.134*a,.45,.137*b],.018,black,.022);
      for(const r of [.187,.124]){
        Tub([[-r,.44,-.14],[-r,.73,-.19],[0,.71+r,-.23],[r,.73,-.19],[r,.44,-.14]],.018,black,false,8,26);
      }
      for(let j=0;j<4;j++)rim(.477,.049+.042*j,.003,bronze);
      P(0,0,.24,.9);
      break;
    }
    case 'polder-question-of-balance': {
      for(let j=0;j<6;j++){
        const h=[2.5,3.7,5,4.2,3.1,2.8][j],c=[blue,pink,green,0x80d8fa,yellow,red][j];
        local((j-2.5)*.94,.34*sin(j*2),.24*cos(j));
        // Extend only the steel into the paving, keeping the neon and tops level.
        const foot=Math.min(0,grade(-.2,-.11),grade(.2,-.11),grade(-.2,.2),grade(.2,.2))-.01;
        B(0,(h+foot)/2,0,.4,h-foot,.22,slate);
        for(const s of pair){
          B(.171*s,(h+foot)/2,.13,.058,h-foot,.14,steel);
          L([.063*s,.15,.156],[.063*s,h-.12,.156],.052,c);
          B(.063*s,h/2,.209,.016,h-.36,.01,white);
        }
        C(0,.04,.45,.36,h);
      }
      break;
    }
    case 'polder-nieuwe-delftse-poort': {
      const orange=0xe14c22;
      // Keep the lintels level and extend each footing to its lowest corner.
      function footing(a,b,w,h,d,ink){
        let bottom=0;
        for(const i of pair)for(const j of pair)
          bottom=Math.min(bottom,grade(a+i*w/2,b+j*d/2)-.015);
        B(a,(h+bottom)/2,b,w,h-bottom,d,ink);
      }
      for(const s of pair){
        local(0,8.8*s);
        for(const k of pair){
          for(const w of [3,4.15,7.52,8.8]){
            B(w*k,4.57,0,.19,9.14,.29,orange);
            footing(w*k,0,.42,.7,.54,orange);
            C(w*k,0,.43,.54,9.12);
          }
          B(5.91*k,5.84,0,5.81,.18,.28,orange);
          bar([8.84*k,9.6,0],[0,12.89,0],.21,orange);
          bar([7*k,9.58,0],[0,12.16,0],.13,orange);
          footing(k*5.9,-s,1.42,2.08,1.3,rock);
          O(k*5.9,2.34,-s,.77,.42,.55,0x928b7e,.14);
          C(k*5.9,-s,1.45,1.36,2.69);
        }
        for(const y of [8.86,9.24,9.57])B(0,y,0,18,.16,.38,orange);
        for(const r of [3,3.37])Tub(path(21,u=>[r*cos(u*PI*1.05),5.49+r*sin(u*PI*1.05),0]),.12,orange,false,6,30);
        local(s*8.8,0);
        for(const h of [6,8.86,9.57])B(0,h,0,.23,.18,17.6,orange);
        for(const w of [-4,4]){
          footing(0,w,.21,9.26,.21,orange);C(0,w,.27,.27,9.28);
        }

      }
      local();B(0,12.9,0,.25,.19,17.72,orange);
      break;
    }
    case 'polder-gekrulde-linten': {
      for(const s of pair){
        local(.33*s,.36*s,s*.72);
        B(0,1.56,0,.19,3.12,.2,red);
        let p=[0,3.12,0];
        for(let j=1;j<=36;j++){
          const a=j*.148,r=.93-.015*j,q=[s*(.93-r*cos(a)),3.12+r*sin(a),.01*j];
          bar(p,q,.2,red);p=q;
        }
        // Keep the plate seated and restrict its wider contact to ankle height.
        const bottom=Math.min(0,grade(-.21,-.2),grade(-.21,.2),grade(.21,-.2),grade(.21,.2))-.01;
        B(0,(.09+bottom)/2,0,.42,.09-bottom,.4,rust);
        C(0,0,.42,.4,.09);C(0,0,.19,.2,3.2);
      }
      break;
    }
    case 'polder-scheepshoorn': {
      D(0,0,-.025,.165,.45,slate);
      D(0,0,.14,1.32,.095,steel);D(0,0,1.24,.22,.134,slate);
      Tub([[0,1.2,0],[-.4,1.5,-.21],[-.42,1.67,-.52],[0,1.6,-.44]],.079,steel);
      G(40,20,(u,v)=>{
        const a=u*tau,r=.077+.515*v**3;
        return [r*sin(a),1.6+r*cos(a),v*1.2-.47+.048*sin(5*a)*v];
      },steel);
      Tub(path(40,u=>[.592*sin(tau*u),1.6+.592*cos(tau*u),.73+.048*sin(5*tau*u)]),.019,slate,true);
      P(0,0,.38,1.36);C(0,.16,1.14,1.18,2.18,0,1);
      break;
    }
    case 'polder-de-palm': {
      D(0,0,0,5.08,.21,steel);
      for(let j=0;j<20;j++)D(0,0,j*.24,.33,.24,colors[j%6],.36,9);
      for(let j=0;j<12;j++){
        local(0,0,j*tau/12);
        const h=j%2?.71:1.15;
        for(const s of pair)G(14,2,(u,v)=>[2.38*u/h,.24*v*sin(PI*u)+4.79+4*h*u*(1-u)-u*.55,s*.31*v*sin(PI*u)],j%2?green:0x299675);
      }
      P(0,0,.34,5);
      break;
    }
    case 'polder-koe': {
      slab(2.55,.09,.97,rock);
      O(-.28,.94,0,.96,.53,.41,white);
      O(.56,1.15,0,.42,.31,.31,white,.54);
      O(.94,1.19,0,.27,.4,.25,white,.45);
      O(1.11,.96,0,.19,.16,.24,0xe0d7bf);
      O(-.71,.5,0,.24,.16,.19,0xeee2d1);
      for(const s of pair){
        for(const a of [-.98,.42])L([a,.09,s*.23],[a+.06*s,.92,s*.24],.103,white,.171);
        O(.85,1.43,.28*s,.15,.06,.11,white,.2);
        L([.8,1.41,.17*s],[.74,1.6,.35*s],.081,rock,.021);
        O(1.21,.99,.16*s,.046,.027,.027,slate);
      }
      Tub([[-1.09,1.22,0],[-1.25,1,.07],[-1.19,.42,.16]],.046,rock);
      C(-.14,0,2.15,.79,1.43);
      break;
    }
    case 'polder-container-origami': {
      const folds=[[-1.3,0,-1],[1.2,1.42,-.48],[-1.4,3.12,.59],[.84,4.48,-.48],[-.6,7,.17]];
      for(let j=0;j<4;j++){
        const [a,h,b]=folds[j],[u,v,w]=folds[j+1];
        G(48,3,(m,n)=>[a+(u-a)*n+.044*cos(m*24*PI),h+(v-h)*n,b+(w-b)*n+(m-.5)*2.16],j%2?rust:0xbe552f);
        for(const s of pair)bar([a,h,b+s*1.08],[u,v,w+s*1.08],.108,0x77382b);
        B(a,h,b,.13,.135,2.27,rust);
      }
      C(0,-.43,2.68,2.54,2.92);
      break;
    }
    case 'polder-de-grutto-op-het-ei': {
      O(0,.52,0,.39,.56,.39,white,0,0,16);
      for(let j=0;j<3;j++){
        const a=1.43*cos(j*2.1),b=1.21*sin(j*2.1);
        O(a,.26,b,.45,.3,.29,white,j*.06);
        C(a,b,.83,.52,.51);
      }
      O(0,1.17,0,.29,.136,.13,bronze,.13);
      L([-.11,1.16,0],[-.41,1.23,0],.1,dark,.018);
      O(.21,1.32,0,.08,.17,.078,dark,.26);
      O(.25,1.426,0,.101,.078,.08,bronze);
      L([.32,1.433,0],[.69,1.452,0],.027,dark,.008);
      P(0,0,.39,1.29);
      break;
    }
    case 'polder-het-rotterdamse-trekpaard': {
      slab(1.18,.74,.52);
      O(-.08,1.22,0,.4,.225,.196,bronze);
      O(.251,1.407,0,.135,.254,.141,dark,.49);
      O(.392,1.486,0,.097,.175,.098,bronze,.55);
      Tub([[-.39,1.29,0],[-.51,1.12,.01],[-.5,.89,.071]],.061,dark);
      O(0,1.606,0,.099,.204,.101,dark,.07);
      O(0,1.865,0,.074,.081,.076,bronze);
      for(const s of pair){
        for(const a of [-.33,.19])L([a+.052*s,.74,s*.11],[a,1.23,.11*s],.047,dark,.086);
        L([0,1.49,0],[.058,1.13,.198*s],.067,dark,.041);
        L([.025,1.71,.079*s],[.209,1.58,.127*s],.034,bronze);
        L([.34,1.59,.061*s],[.31,1.717,.08*s],.034,dark,.006);
        Tub([[.21,1.57,.13*s],[.31,1.4,.132*s],[.45,1.41,.09*s]],.009,gold);
      }
      C(0,0,.94,.4,1.7);
      break;
    }
    case 'polder-de-paraplu': {
      Tub([[0,3.85,0],[0,1.26,0],[0,.3,0],[.28,.077,0],[.55,.25,0],[.55,.54,0]],.083,red,false,10,38);
      for(let j=0;j<10;j++){
        local(0,0,j*tau/10);
        G(8,8,(u,v)=>[1.96*v*sin(u*tau/10),3.88-.87*v*v+.13*sin(PI*u)*v,1.96*v*cos(u*tau/10)],j%2?red:0xec4129);
        Tub([[0,3.85,0],[0,3.64,.98],[0,3.01,1.96]],.03,rust);
        L([0,2.51,0],[0,3.57,1.1],.024,steel);
      }
      D(0,0,3.84,.16,.067,red);P(0,0,.14,3.9);C(.28,0,.65,.18,.59);
      break;
    }
    case 'polder-parabola-blues': {
      // Seat the concrete below the lowest corner without raising the stairs.
      let drop=0;
      for(const a of pair)for(const b of pair)drop=Math.max(drop,.01-grade(a*.875,b*.65));
      B(0,(2.45-drop)/2,0,1.75,2.45+drop,1.3,rock);
      C(0,0,1.75,1.3,2.45);
      for(let j=1;j<7;j++)B(0,j*.35,0,1.76,.018,1.31,slate);
      for(const s of pair){
        for(const b of pair)bar([0,2.38,.55*b],[3.74*s,6.28,.55*b],.15,blue);
        for(let j=0;j<18;j++){
          const a=(j+.5)/18;
          B(s*3.71*a,2.52+a*3.89,0,.24,.071,1.24,0x224069);
          L([-3.71*a,2.54+a*3.89,s*.43],[3.71*(1-a),2.54+(1-a)*3.89,s*.43],.018,0xeeb942,.018,6);
        }
      }
      for(let j=0;j<6;j++)C(0,0,1.27*(j+1),1.22,3.12+j*.65,0,2.39+j*.65);
      break;
    }
    case 'polder-schitterende-scherf': {
      const corners=[[-.85,.9,-.44],[.74,.74,-.27],[.91,.95,.46],[-.65,.79,.49]];
      corners.forEach(([a,h,b],j)=>{
        const q=corners[(j+1)%4];
        F([[0,.89,0],[a,h,b],q],slate);
        bar([a,h,b],q,.061,steel);
        // Continue each leg along its axis below the sloping pavement.
        const drop=Math.max(0,.02-grade(a*.93,b*1.04));
        bar([a,h,b],[a*(.93-.07*drop/h),-drop,b*(1.04+.04*drop/h)],.048,slate);
      });
      const pane=[corners[0],[-.64,2.12,-.46],[.08,1.94,-.35],[.74,2.2,-.29],corners[1]];
      for(let j=1;j<pane.length;j++)bar(pane[j-1],pane[j],.077,slate);
      bar([.08,1.94,-.35],[-.1,.84,-.28],.04,slate);
      F([[-.49,.66,.16],[.35,1.74,.06],[.19,.68,.22]],steel);
      bar([-.49,.66,.16],[.35,1.74,.06],.019,white);
      C(0,0,1.76,.96,1);C(0,-.35,1.58,.21,2.2);
      break;
    }
    case 'polder-der-stein-des-weisen': {
      local(-2.27,0);
      slab(1.59,.29,1.38,slate);
      B(0,1.19,0,1.08,1.82,.86,rock);
      for(const y of [.42,.58,1.98,2.15])B(0,y,0,1.28,.135,1.09,rock);
      for(const s of pair){
        for(const k of pair)B(.78*s,1.28,.67*k,.025,2.49,.025,steel);
        B(0,2.51,.67*s,1.58,.025,.025,steel);
        B(.78*s,2.51,0,.025,.025,1.34,steel);
      }
      for(let j=0;j<6;j++)B(0,1.64-j*.126,.435,.75-.04*j,.026,.014,slate);
      C(0,0,1.6,1.4,2.53);
      local(1.06,0);
      L([-1.7,0,0],[-.6,2.98,0],.12,steel,.83);
      O(0,3.11,0,2.34,1.59,.94,steel,0,0,20);
      for(let j=0;j<7;j++){
        const t=tau*j/7;
        O(1.68*cos(t),3.1+1.18*sin(t),0,.92,.74,.72,steel,0,0,14);
      }
      P(-1.43,0,.51,1.92);C(0,0,4.69,1.64,4.92,0,1.63);
      break;
    }
    case 'polder-schaduwboom': {
      D(0,0,0,.25,3,rock);P(0,0,3,.25);
      D(0,0,.25,1.6,.25,slate);P(0,0,.25,1.85);
      for(const s of pair){
        const c=s>0?slate:black,h=s>0?.27:.29;
        B(.82*s,h,0,1.5,.04,.32,c);
        for(let j=0;j<12;j++){
          const a=tau*j/12;
          O(1.68*s+.67*cos(a),h,.87*sin(a),.46,.036,.53,c);
          B(1.7*s,h,0,1.68,.033,.12,c,a);
        }
      }
      break;
    }
    case 'polder-de-ommoordse-kip': {
      O(0,.86,0,.76,.55,.47,white,.08,0,17);
      O(.49,1.32,0,.29,.39,.27,white);
      for(let j=0;j<4;j++){
        O(.31+j*.11,1.68+.026*sin(j),0,.088,.099,.062,red);
        O(-.66-j*.063,1.054,0,.121,.39-.037*j,.19,white,.62);
      }
      L([.69,1.45,0],[.99,1.39,0],.12,yellow,.008);
      O(.73,1.27,0,.068,.117,.065,red);
      for(const s of pair){
        O(.58,1.52,s*.232,.05,.05,.029,black);
        O(-.1,.94,s*.381,.48,.267,.14,white,-.17);
        L([0,0,.21*s],[0,.54,.21*s],.064,yellow);
        for(let j=-1;j<=1;j++)L([0,.035,.21*s],[.23,.035,.21*s+j*.12],.033,yellow);
        const eggX=s*1.21,eggBase=grade(eggX,.63);
        O(eggX,eggBase+.33,.63,.36,.33,.52,0xf5e9ca);
        P(eggX,.63,.43,eggBase+.66);
      }
      C(0,0,1.45,.88,1.32);
      break;
    }
    case 'polder-nijlpaard': {
      O(-.16,.558,0,.588,.407,.36,rock,0,0,16);
      O(.39,.59,0,.285,.29,.336,rock);
      O(.574,.49,0,.188,.221,.34,rock);
      for(const s of pair){
        for(const a of [-.52,.17])L([a,0,s*.17],[a,.475,s*.17],.116,rock,.157);
        O(.28,.845,s*.182,.071,.088,.055,rock);
        O(.681,.646,s*.158,.037,.031,.044,slate);
      }
      for(const a of [-.43,-.13,.113]){
        const h=.968-.64*(a+.16)**2;
        for(let j=0;j<6;j++)O(a+.069*cos(j*PI/3),h,.07*sin(j*PI/3),.041,.016,.041,0x978e79);
        O(a,h+.009,0,.034,.021,.034,white);
      }
      C(0,0,1.41,.66,.91);
      break;
    }
    case 'polder-fikkie': {
      O(0,.183,-.035,.109,.167,.12,dark,0,.31);
      O(0,.393,.039,.108,.106,.111,bronze);
      O(0,.376,.142,.068,.049,.076,bronze);
      O(0,.396,.207,.032,.021,.021,black);
      for(const s of pair){
        O(.105*s,.398,.044,.042,.083,.059,dark,s*.31);
        O(.043*s,.428,.13,.014,.014,.011,gold);
        O(.083*s,.079,-.066,.066,.079,.089,dark);
        L([s*.051,.241,.041],[s*.062,.031,.111],.034,bronze,.024);
        O(.062*s,.023,.131,.036,.024,.055,bronze);
      }
      Tub([[-.05,.056,-.14],[-.183,.033,-.19],[-.21,.031,-.055]],.022,dark);
      Tub(path(18,u=>[.28+.054*(1-u)*cos(11*u),.02+.075*u,.22+.054*(1-u)*sin(11*u)]),.02,bronze);
      P(0,0,.18,.48);P(.28,.22,.075,.091);
      break;
    }
    case 'polder-the-long-thin-yellow-legs-of-architecture': {
      for(const [a,b,u,v,h] of [[-3,-1,.9,1,11.9],[2.61,-1,-1,1.4,9.6],[.8,2.47,-.7,-1,10.8]]){
        // Extend along the leg axis so the entire slanted cut meets the pavement.
        const foot=Math.min(0,grade(a,b)-.09);
        bar([a+(u-a)*foot/h,foot,b+(v-b)*foot/h],[u,h,v],.19,yellow,.3);
        for(let j=0;j<4;j++){
          const f=(j+.5)*.7/h;
          P(a+(u-a)*f,b+(v-b)*f,.32,(j+1)*.7,j?j*.7:foot);
        }
      }
      bar([-4.1,5.81,0],[3.93,9.41,.8],.39,white,.48);
      bar([-2,10.49,-1],[3.1,4.14,1],.36,blue);
      bar([-3.4,7,1.6],[3.2,6,-1.53],.22,black);
      F([[-3,7.2,1.34],[.8,11.95,.97],[1.6,7.08,.2]],white);
      F([[.2,5.83,-1.26],[3.87,9.38,.77],[-1.93,7.01,1.23]],0x239ddd);
      for(let j=0;j<6;j++)bar([-2.88+j*.37,7.21,1.31],[.8,11.95,.97],.048,steel);
      break;
    }
    case 'polder-muskusos': {
      slab(2.34,.16,1.07,slate);
      O(-.22,1.14,0,.87,.615,.473,wood,.086,0,14);
      for(let j=0;j<13;j++){
        const a=j*.125-.974,h=1.1+.58*sin((j+1)*PI/14),w=.21+.247*sin((j+1)*PI/14);
        for(const s of pair)B(a,(h+.41)/2,w*s,.13,h-.41,.041,j%2?0x956234:0x805131,0,.046,-s*.06);
      }
      O(.723,.99,0,.335,.462,.356,dark,.28);
      O(.925,.78,0,.19,.166,.269,wood);
      for(const s of pair){
        for(const a of [-.794,.34])L([a,.16,.253*s],[a,1,.253*s],.101,dark,.162);
        Tub([[.72,1.41,0],[.71,1.36,s*.354],[.75,.944,s*.476],[.94,.895,s*.534],[1.043,1.06,s*.52]],.071,gold);
        O(.926,1.096,.232*s,.038,.043,.029,gold);
      }
      C(0,0,2.15,.98,1.71);
      break;
    }
    case 'polder-hondjes': {
      slab(2,.51,1,rock);
      for(let j=-1;j<=1;j++){
        local(j*.71,0,j?0:PI/2);
        O(0,.801,0,.177,.16,.342,0xd2c9b6);
        O(0,.947,.257,.166,.153,.149,rock);
        O(0,.901,.387,.123,.084,.091,rock);
        for(const s of pair){
          O(.142*s,.956,.227,.065,.107,.077,slate);
          O(.065*s,.985,.373,.018,.018,.021,slate);
          for(const k of pair)B(.092*s,.62,k*.192,.109,.22,.138,rock);
        }
        L([0,.79,-.31],[.03,.97,-.431],.064,rock,.034);
        C(0,0,.42,.88,1.06);
      }
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const shiny=/aluminium|stainless/i.test(work.material);
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    metalness:shiny?.56:.14,roughness:shiny?.31:.65});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
