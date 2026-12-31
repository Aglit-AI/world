import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original metric studies from the Faret trail. Local +z faces the walk.
// Profiles, cast details, rear surfaces and rotation are visual estimates.
export function sakura({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,contact,post,block:B,oval:O,beam:L,disk:D,
    tube:Tub,hoop:H,path:P,grid:G,face:F}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math, tau=PI*2;
  const steel=0xbac7cd,shadow=0x48515a,black=0x292732,stone=0xa29d98,
    bronze=0x714638,green=0x477b70,gold=0xe7b843,red=0xd52b38,white=0xece9dd;
  const pair=[-1,1];
  const plinth=(w,h,d,c=stone)=>B(0,h/2-.04,0,w,h+.08,d,c);
  switch(id){
  case 'sakura-bicycloid':{
    // Case dimensions from Faret no. 71. Model the seams without translucent faces.
    frame(0,0,PI/2);
    const stand=1.61,tyre=0x272630,ice=0xa4d8e4,enamel=0x2a6674;
    // Keep the neon legible at night without a per-work light or extra mesh.
    const pink=new T.Color(6.1,.093,.36),cyan=new T.Color(.18,2.8,3.8);
    const rod=(a,b,r=.008,c=steel)=>L(a,b,r,c,r,5);
    const bar=(x,y,u,v,r=.014,c=enamel,z=0)=>rod([x,stand+y,z],[u,stand+v,z],r,c);
    B(0,.048,0,.83,.16,.64,shadow);
    for(const s of pair){
      B(s*.144,.856,0,.035,1.49,.35,steel);
      for(const side of pair)B(s*.908,stand+.78,side*.348,.014,1.54,.014,ice);
      for(const y of [.015,1.545])B(0,stand+y,s*.341,1.83,.03,.027,steel);
    }
    B(0,.85,0,.25,1.51,.04,shadow);
    B(0,stand-.01,0,1.83,.095,.71,shadow);
    B(0,stand+.044,0,1.82,.025,.702,steel);
    for(const s of pair){
      const x=s*.52,y=stand+.557;
      H(x,y,0,.327,.023,tyre,0,0,32);
      H(x,y,.018,.295,.012,pink,0,0,32);
      H(x,y,-.018,.295,.01,pink,0,0,28);
      rod([x,y,-.084],[x,y,.084],.034,shadow);
      for(let i=0;i<16;i++){
        const a=i*PI/8;
        rod([x,y,i%2?.042:-.042],[x+.309*cos(a),y+.309*sin(a),0],.0045,steel);
      }
      for(const side of pair){
        rod([x,y,.05*side],[s>0?.354:-.184,stand+(s>0?.908:.891),.028*side],.011);
        rod([x,y,.048*side],[x,stand+.052,.085*side],.008,shadow);
      }
      Tub(P(12,t=>[x+.373*cos(.29+t*2.95),y+.373*sin(.29+t*2.95),0]),.016,steel,false,5,16);
    }
    bar(-.52,.557,-.044,.52,.017,enamel,.058);
    bar(-.044,.52,-.217,1.09);
    bar(.345,.89,.296,1.18,.022);
    for(const [dy,c] of [[0,enamel],[.084,cyan]]){
      Tub([[-.114,stand+.682+dy,0],[.077,stand+.694+dy,0],[.334,stand+.949+dy,0]],.015,c,false,6,9);
    }
    bar(.289,1.19,.35,.894,.008,pink,.024);
    rod([.295,stand+1.17,0],[.295,stand+1.25,0],.017);
    for(const s of pair){
      rod([.295,stand+1.248,0],[.21,stand+1.31,.233*s],.014);
      rod([.21,stand+1.31,.233*s],[.11,stand+1.31,.246*s],.022,tyre);
      bar(-.044,.52,-.044+.11*s,.52+.08*s,.012,steel,.09*s);
      B(-.044+.11*s,stand+.52+.08*s,.128*s,.091,.026,.099,tyre);
      bar(.453,1.012,.71,1.012,.009,shadow,.127*s);
      bar(.401,1.231,.762,1.231,.011,shadow,.17*s);
      for(let i=0;i<6;i++)rod([.453+i*.0514,stand+1.012,.127*s],[.401+i*.0722,stand+1.231,.17*s],.005,shadow);
    }
    for(const dx of [.401,.762])rod([dx,stand+1.231,-.17],[dx,stand+1.231,.17],.009,shadow);
    bar(.337,1.04,.54,1.012,.018,steel);
    bar(-.65,.955,-.223,.955,.012,steel);
    bar(-.65,.955,-.52,.557,.009,steel,-.06);
    O(-.221,stand+1.095,0,.122,.04,.076,tyre,0,0,10);
    H(-.044,stand+.52,.071,.083,.014,shadow,0,0,18);
    bar(-.52,.595,-.04,.601,.027,steel,.073);
    contact(0,0,.83,.64,stand);
    contact(0,0,1.83,.71,stand+1.56,0,stand-.06);
    break;
  }
  case 'sakura-bema':{
    frame(0,0,0);
    D(0,0,-.06,1.81,.2,stone,.19,13);for(let j=0;j<9;j++)B(.05,.42+j*.033,.185,.12,.019,.043,white);for(let y of [.95,1.43])O(-.07,y,.186,.042,.05,.012,black);for(let j=0;j<48;j++)O(.18*sin(j),.1+j*.033,.18*cos(j),.027,.07,.026,j%2?0x918c81:stone,0,0,6);
    // Round shaft and raised stone details, with the projecting steps on the walk side.
    post(0,0,.207,1.75);
    contact(.05,.185,.12,.043,.6935,0,.4105);
    break;
  }
  case 'sakura-shona':{
    frame(0,0,0);
    D(0,0,-.06,1.69,.19,0x52433c,.065,9);O(0,.45,.126,.111,.2,.05,bronze);for(let i=-3;i<=3;i++)L([0,.63,.144],[i*.03,1.22,.083-Math.abs(i)*.013],.008,black);for(let s of pair)O(s*.046,.49,.172,.025,.009,.009,black);L([0,.5,.177],[0,.42,.185],.012,stone);
    contact(0,0,.39,.32,1.63);
    break;
  }
  case 'sakura-crook':{
    frame(0,0,0);
    O(-.055,.325,0,.145,.385,.19,shadow,-.09);Tub([[.14,0,0],[.15,.38,0],[.16,.7,0],[.04,.81,0],[-.06,.66,0]],.041,bronze);for(let i=-1;i<=1;i++)O(-.055+i*.066,.665,.065,.057,.094,.061,bronze,-i*.22);
    post(0,0,.213,.86);
    break;
  }
  case 'sakura-spiral':{
    frame(0,0,0);
    for(let s of pair)L([s*.08,0,0],[s*.08,1.18,0],.014,green);Tub(P(55,t=>[.21*cos(t*13),.04+1.14*t,.21*sin(t*13)]),.016,green);for(let j=0;j<4;j++){D(.11*cos(j*3),0,.18+j*.284,.016,.124,green);O(.21*cos(j*3),.18+j*.284,0,.03,.03,.03,green)} contact(0,0,.5,.5,1.2);
    break;
  }
  case 'sakura-pillar':{
    frame(0,0,0);
    const layers=[];
    for(let i=0;i<5;i++){
      const t=[0,.12,-.1,.08,-.06][i],a=t*.19;
      function slab(y,w,h,d,color){
        B(a,y,0,w,h,d,color,t,t);
        layers.push({a,y,w:w/2,h:h/2,d:d/2,c:cos(t),s:sin(t)});
      }
      slab(i*.2+.097,.22,.207,.31,i%2?0x24232a:0x383941);
      slab(i*.2+.191,.222,.008,.311,shadow);
    }
    if(store){
      const cx=x+offset.x,cz=z+offset.z,foot=base+offset.y;
      // Keep one lateral contact. A vertical probe can land on an exposed
      // lower slab or on the narrow tilted side of the block above it.
      store.add({x:cx,z:cz,hx:.125,hz:.165,c:1,s:0,lo:-Infinity,
        top:foot+1.008,kind:'thing',fixed:true,
        sampleTop(px,pz){
          let height=0;
          for(const {a,y,w,h,d,c,s} of layers){
            const dx=px-cx-a,dz=pz-cz,u=dx*c-dz*s;
            if(Math.abs(dx*s+dz*c)>d||Math.abs(u)>w*c+h*Math.abs(s))continue;
            const cap=(h+u*s)/c;
            const side=s?(w-Math.sign(s)*u*c)/Math.abs(s):Infinity;
            height=Math.max(height,y+Math.min(cap,side));
          }
          // Keep the existing side guard in the narrow padding outside the mesh.
          return foot+(height||1);
        }});
    }
    break;
  }
  case 'sakura-nested':{
    frame(0,0,0);
    for(let i=0;i<10;i++)for(let j=0;j<(i<5?10:i===7||i===8?25:20);j++)B((i-4.5)*.05,.025+j*.05,0,.049,.049,j>=20?.1:.25,(i+j)%3?0xffdb14:0xf4c909);
    contact(-.125,0,.25,.25,.5);
    contact(.125,0,.25,.25,1);
    contact(.15,0,.1,.1,1.25,0,1);
    break;
  }
  case 'sakura-notch':{
    frame(0,0,0);
    plinth(.25,1.33,.25,0xbbacad);
    const pitch=.0104,width=.0105,heights=[];
    for(let j=0;j<24;j++){
      const h=.08*Math.abs(sin(PI*(j+.5)/12));
      heights.push(h);
      B((j-11.5)*pitch,1.33+h/2,0,width,h,.25,0xbbacad);
    }
    if(store){
      // One continuous bollard. At a seam the taller of the two strips wins.
      const cx=x+offset.x,ledge=offset.y+base+1.33;
      store.add({x:cx,z:z+offset.z,hx:.125,hz:.125,c:1,s:0,lo:-Infinity,
        top:ledge+Math.max(...heights),kind:'thing',fixed:true,
        sampleTop(px){
          const u=px-cx,i=Math.floor(u/pitch+11.5);
          let rise=0;
          for(let j=Math.max(0,i);j<=Math.min(23,i+1);j++)
            if(Math.abs(u-(j-11.5)*pitch)<=width/2)rise=Math.max(rise,heights[j]);
          return ledge+rise;
        }});
    }
    break;
  }
  case 'sakura-mirror':{
    frame(0,0,3.142);
    plinth(.4,.55,.4);for(let s of pair){O(s*.085,.608,.045,.079,.06,.12,shadow);L([s*.075,.61,0],[s*.06,.8,0],.05,shadow);L([s*.09,.88,0],[s*.16,.73,.04],.034,steel)}O(0,.84,0,.123,.14,.092,shadow);O(0,1.016,0,.11,.104,.079,steel);D(0,0,.98,.02,.095,steel);for(let i=0;i<15;i++)O(i%5*.055-.11,.49-.055*Math.floor(i/5),.201,.015,.015,.006,steel);
    contact(0,0,.4,.4,1.12);
    break;
  }
  case 'sakura-fruit':{
    frame(0,0,3.142);
    D(0,0,-.03,1.03,.048,bronze,.14,13);for(let i=0;i<37;i++)D(0,0,.12+i*.023,.006,.064+i*.0021,0x886548,.063+i*.0021,13);L([0,.98,0],[.045,1.23,0],.027,bronze);O(.019,1.212,0,.11,.117,.1,bronze,.28);
    post(0,0,.14,1.33);
    break;
  }
  case 'sakura-pleats':{
    frame(0,0,3.142);
    plinth(.17,1.2,.26,steel);D(-.149,0,.17,1,.054,red);B(0,.95,.14,.17,.25,.13,steel);for(let i=0;i<12;i++)B(.135,.144+i*.087,.06,.104,.104,.06,red,0,0,i%2?.54:-.54);
    contact(0,0,.409,.5,1.2);
    break;
  }
  case 'sakura-fissure':{
    frame(0,0,3.142);
    plinth(.34,.31,.18);for(let s of pair){B(s*.086,.73,0,.166,.85,.18,s>0?stone:0xb0adaa,0,-s*.007);B(s*.092,1.156,0,.156,.034,.18,stone,0,s*.08)} contact(0,0,.34,.18,1.18);
    break;
  }
  case 'sakura-perspective':{
    frame(0,0,3.142);
    for(let j=0;j<2;j++){G(18,16,(u,v)=>[(u+j-1)*.45*Math.min(1,v*2),v*(1+.15*sin(PI*u)),.19*sin(PI*u)*v-.095],steel)}F([[0,0,-.095],[-.45,.55,-.095],[-.45,1,-.095],[.45,1,-.095],[.45,.55,-.095]],shadow);
    contact(0,0,.9,.2,1.15);
    break;
  }
  case 'sakura-race':{
    frame(0,0,3.142);
    plinth(.4,.05,.48,bronze);B(0,.36,0,.34,.65,.38,bronze);O(0,.66,0,.17,.2,.19,bronze);O(-.18,.52,.1,.065,.16,.07,black);O(-.18,.7,.1,.057,.064,.066,black);for(let s of pair)O(-.18+s*.034,.789,.1,.021,.075,.022,bronze,-s*.24);O(0,.877,0,.113,.07,.109,black);O(.119,.88,0,.042,.043,.04,bronze);
    contact(0,0,.5,.5,.95);
    break;
  }
  case 'sakura-spindle':{
    frame(0,0,3.142);
    G(36,30,(u,v)=>{let r=.22*Math.sqrt(1-v*v);return [r*sin(tau*u),v*1.2,r*cos(tau*u)]},0x211934);D(0,0,-.06,.08,.22,black);
    contact(0,0,.44,.44,1.2);
    break;
  }
  case 'sakura-car':{
    frame(0,0,-1.571);
    B(0,.29,0,2.96,.36,.59,stone);B(0,.65,-.26,2.86,.51,.08,shadow);for(let s of pair){B(s*1.22,.57,0,.55,.38,.6,stone);B(s*.94,1.09,0,.13,.94,.59,stone,0,s*.65);B(s*1.45,.34,0,.1,.13,.6,white);for(let j=0;j<9;j++)B(s*1.22,.2,-.26+j*.065,.38,.4,.051,shadow);B(s*.47,.754,-.138,.53,.58,.16,shadow,0,0,-.14)}B(0,1.45,0,1.42,.1,.6,stone);for(let j=0;j<14;j++)B((j-6.5)*.137,.479,0,.132,.025,.58,0x898783);
    contact(0,0,3,.6,1.5);
    break;
  }
  case 'sakura-visitor':{
    frame(0,0,-1.571);
    D(0,0,-.12,3.68,1.68,shadow,.19);D(0,0,3.56,.56,.17,steel);Tub(P(25,t=>[1.78*cos(PI*t),5.6-1.6*sin(PI*t),0]),.074,steel);L([-1.84,5.46,0],[1.84,5.46,0],.08,black);for(let s of pair)G(18,6,(u,v)=>[s*(.06+1.61*v),5.46+1.28*cos(u*PI),s*1.26*sin(u*PI)],s>0?steel:black);
    contact(0,0,4.08,3.4,6.77);
    break;
  }
  case 'sakura-quiver':{
    frame(0,0,-1.571);
    for(let i=0;i<16;i++)O(0,.035+i*.043,0,.157+i*.005,.049,.133,i%2?green:0x579487,.11);O(0,.68,0,.203,.039,.114,0x8cb8a8,.11);
    contact(0,0,.465,.27,.73);
    break;
  }
  case 'sakura-ribs':{
    frame(0,0,-1.571);
    for(let j=0;j<6;j++)B(j*4-10,.39,0,3.87,.78,3.5,shadow);for(let i=0;i<=50;i++){let a=i*.5-12.5,h=2.95+.96*sin(i*.27),c=i<34?0x972978:0x7fb72c;for(let s of pair){L([a,.6,s*1.96],[a,h,s*1.96],.048,c,.048,4);if(i<50)for(let k=0;k<2;k++)L([a,.68+k*.81,s*1.96],[a+.5,h-k*.46,s*1.96],.019,c,.019,4)}L([a,h,-1.96],[a,h,1.96],.04,c,.04,4)} contact(0,0,25,4,4);
    break;
  }
  case 'sakura-crescent':{
    frame(0,0,0);
    G(24,4,(u,v)=>[.09*sin(u*7)+(v-.5)*(.12+.15*u),u*1.6,.1*sin(v*PI)],red);O(-.028,1.58,0,.114,.147,.09,red);G(24,4,(u,v)=>[.22*cos(PI*u),1.96-(.16+.12*v)*sin(PI*u),.07],gold);
    // The head and curved sheet span z = -.088 to .10 m.
    contact(0,.006,.44,.19,1.96);
    break;
  }
  case 'sakura-breeze':{
    frame(0,0,1.571);
    B(-2,1.1,0,3.6,2.2,3.84,bronze);Tub([[-3,.4,0],[-2.2,4,0],[-1,7,0],[1.7,7.8,0]],.096,shadow);Tub([[1.1,7.34,0],[1.62,8.67,0],[3.8,7.39,0]],.045,steel);for(let [a,y,r] of [[-2.18,4,.69],[1.63,7.8,.45],[3.73,7.45,.19]])O(a,y,0,r,r*1.33,r,green,.26);
    // Keep the suspended span solid above the walk and match the bronze base below.
    contact(-2,0,3.6,3.84,2.2);
    contact(0,0,8,4,8.8,0,2.2);
    break;
  }
  case 'sakura-bells':{
    frame(0,0,0);
    for(let [a,r,h,n] of [[-.98,2.49,2.56,37],[-.98,1.55,3.584,24],[2.91,.74,2,12]]){D(a,0,-.08,h,r-.16,shadow,r-.16,30);for(let i=0;i<n;i++)for(let j=0;j<6;j++){let t=tau*i/n;G(5,1,(u,v)=>[a+(r-.16)*sin(t)+(.185-.077*v)*sin(u*tau),h*(j+v)/6,(r-.16)*cos(t)+(.185-.077*v)*cos(u*tau)],(i+j)%3?0x70a59e:green)}} contact(0,0,7.5,5,3.584);
    break;
  }
  case 'sakura-watermark':{
    frame(0,0,-1.02);
    plinth(2.05,1.79,1.08,0xd5c5ae);for(let s of pair)B(.51*s,1.9,0,1.06,.08,1.1,white,0,-s*.23);B(0,.71,.546,1.29,.61,.025,shadow);B(-.53,1.38,.546,.34,.083,.04,black);B(.53,1.43,.546,.14,.27,.04,black);for(let s of pair)H(s*.31,.69,.571,.135,.032,steel);B(.99,1.69,0,.09,.54,.14,0x148893);
    contact(0,0,2.055,1.1,2.07);
    break;
  }
  case 'sakura-horse':{
    frame(0,0,-1.571);
    O(0,.89,0,.414,.218,.153,bronze);for(let s of pair)for(let t of pair)L([s*.32,0,t*.105],[s*.264,.91,t*.1],.037,bronze,.066);L([-.23,.87,0],[-.32,1.4,0],.133,bronze,.074);O(-.387,1.38,0,.177,.081,.086,bronze,.41);for(let s of pair)O(-.31,1.473,s*.054,.034,.087,.023,black);for(let j=0;j<9;j++)B(-.12-j*.01,1.061+j*.043,0,.099,.032,.089,black);for(let i=-2;i<=2;i++)L([.35,.91,0],[.51,1.07+i*.041,i*.041],.022,black);
    contact(0,0,1.05,.3,1.56);
    break;
  }
  case 'sakura-lipstick':{
    // Faret 28. The official photograph shows a straight rear and a
    // rounded apron on the passage side. Northwest normal estimated
    // from the trail map and GSI seamlessphoto 18/232590/103207.
    frame(0,0,-2.24);
    const rim=t=>[1.75*cos(t),.08+1.25*sin(t)];
    const slate=0x41454b;
    B(0,.045,-.735,3.5,.19,1.63,slate);
    contact(0,-.735,3.5,1.63,.14);
    for(let i=0;i<24;i++){
      const [a,b]=rim(i*PI/24),[c,d]=rim((i+1)*PI/24);
      F([[0,.14,.08],[c,.14,d],[a,.14,b]],slate);
      F([[a,-.05,b],[a,.14,b],[c,.14,d],[c,-.05,d]],black);
      const t=(i+.5)*PI/24;
      const u=1.86*cos(t),v=.08+1.36*sin(t);
      O(u,.094,v,.092,.09+.024*sin(i*5),.112,[0x769043,0x8eab50,0x526e3e][i%3],0,0,6);
      L([1.95*cos(i*PI/24),.04,.08+1.45*sin(i*PI/24)],
        [1.95*cos((i+1)*PI/24),.04,.08+1.45*sin((i+1)*PI/24)],.02,black,.02,5);
    }
    for(let i=0;i<6;i++){
      const z=(i+.5)/6;
      contact(0,.08+1.25*z,3.5*Math.sqrt(1-z*z),1.25/6,.14);
    }
    // Loose cap, with the dark open end facing the pedestrian.
    L([-1.28,.49,-.76],[-1.12,.49,-.04],.35,0xe2c478,.35,32);
    L([-1.12,.49,-.04],[-1.118,.49,-.032],.322,shadow,.322,32);
    contact(-1.2,-.4,.7,.75,.84,.219);
    L([-.11,1.16,-.6],[-.24,2.024,-.65],.3,0xffebd0,.3,32);
    L([-.11,1.16,-.6],[-.123,1.245,-.605],.304,0xf6cf9e,.304,32);
    Tub([[-.11,1.18,-.6],[-.034,.78,-.53],[.29,.519,-.38],
      [.73,.398,-.19],[.91,.19,.043]],.281,0xff635d,false,16,22);
    // Close the hollow tube against the painted stroke.
    O(.91,.19,.043,.282,.282,.282,0xff635d,0,0,16);
    contact(-.12,-.58,.74,.68,2.07);
    contact(.31,-.36,.45,.59,.86);
    contact(.78,-.09,.81,.76,.72);
    // Broad enamel streak curls forward, thinning to a point.
    G(32,6,(u,v)=>{
      const t=u*2.23,r=(.21+.71*sin(PI*u))*(v-.5)*(1-u*u);
      return [.88-2.40*u*u+r*cos(t),.149+.006*sin(PI*v),
        .015+(.99-.55*u*u*u)*sin(t)+r*sin(t)];
    },0xd91432);
    break;
  }
  case 'sakura-armchair':{
    frame(0,0,1.06);
    D(0,0,.84,.14,.45,bronze);O(0,1.62,-.26,.43,.82,.146,bronze);for(let s of pair){L([s*.29,0,.12],[s*.31,.88,.14],.056,bronze,.119);Tub([[s*.38,.9,.31],[s*.42,1.29,.3],[s*.35,1.33,-.22]],.06,bronze);O(s*.101,2.17,-.121,.056,.03,.035,black)}for(let r of [.19,.31,.41])H(0,2,-.125,r,.025,0x986841);Tub([[-.12,2.04,-.08],[0,1.98,-.07],[.12,2.04,-.08]],.021,black);
    contact(0,0,.9,.9,2.445);
    break;
  }
  case 'sakura-dialogue':{
    frame(0,0,0);
    for(let s of pair){for(let i=0;i<10;i++){let h=.14+.75*Math.exp(-i*i/10);O(s*(1.54-i*.092),h*.45,0,.15,h*.55,.15,i%2?shadow:0x465958)}contact(s*1.2,0,1,.3,.9)}
    break;
  }
  case 'sakura-mask':{
    frame(0,0,0);
    D(0,0,-.1,1.91,.377,bronze,.566,7);L([0,.82,.39],[0,1.69,.43],.111,bronze,.031);for(let i=0;i<56;i++){let a=(i-27.5)*.0315,b=1.61+Math.sqrt(Math.max(0,.026-(Math.abs(a)-.427)**2)),h=2.04+.45*Math.min(1,Math.max(0,(.653-Math.abs(a-.09))*6));B(a,(b+h)/2,.42,.032,h-b,.046,steel)} contact(0,0,1.78,.838,2.5);
    break;
  }
  case 'sakura-harvest':{
    frame(0,0,3.142);
    D(-.29,0,-.05,1.05,.14,shadow,.051);Tub([[-1.14,1.12,0],[-.89,1.17,0],[-.62,1.04,0],[-.29,1,0],[.69,.97,0]],.046,shadow);O(.76,.94,0,.414,.086,.15,shadow);O(.76,.993,0,.355,.044,.135,bronze);H(-1.04,1.096,0,.077,.021,steel);
    contact(0,0,2.35,.3,1.2);
    break;
  }
  case 'sakura-centaur':{
    frame(0,0,3.142);
    for(let s of pair){H(.32*s,.29,0,.223,.063,green,0,0,24);for(let j=0;j<10;j++)L([s*.32,.29,0],[s*.32+.22*sin(j*.628),.29+.22*cos(j*.628),0],.014,green,.014,6);Tub([[s*.32,.29,0],[.23,.86,.16*s],[-.24,.74,.3*s],[.04,1.04,0],[.35,1.09,.25*s]],.066,green);O(.213,1.471,s*.122,.078,.079,.073,green,0,0,10);O(.257,1.49,s*.15,.032,.034,.03,black,0,0,8)}O(-.02,1.1,0,.184,.31,.23,green,-.42);O(.196,1.339,0,.234,.119,.205,green);for(let j=0;j<11;j++)H(j*.058-.29,.28,.11,.037,.013,green,0,0,9);
    contact(0,0,1.2,.78,1.55);
    break;
  }
  case 'sakura-reader':{
    frame(0,0,-1.571);
    for(let s of pair)for(let t of pair)L([-.87+s*.25,0,t*.244],[-.87+s*.23,t<0?1.1:.51,t*.235],.025,bronze);B(-.87,.5,0,.54,.05,.53,bronze);for(let i=0;i<4;i++)B(-.87,.8+i*.08,-.234,.52,.057,.04,bronze);for(let s of pair)B(.91+s*.163,.26,0,.325,.515,.204,bronze,s*.51);O(-.12,.009,.64,.58,.009,.246,shadow);O(.52,.012,.63,.154,.01,.166,shadow);contact(-.87,0,.55,.54,1.1);contact(.91,0,.68,.42,.53);
    break;
  }
  case 'sakura-fold':{
    frame(0,0,1.571);
    B(0,.39,0,2.7,.125,.6,0xd8bea1);
    // Sink the ribs 15 mm into the sloping walk while keeping their tops level.
    for(let i=0;i<7;i++)B((i-3)*.43,.1725,0,.119,.375,.59,0xc4a589);
    for(let s of pair){B(s*.67,.56,0,1.39,.255,.093,0xe6cfaf,s*.319);B(s*.67,.56,-.21,1.35,.25,.074,white)} contact(0,0,2.7,.6,.69);
    break;
  }
  case 'sakura-waiting':{
    frame(0,0,-1.571);
    plinth(2.45,.42,.4,0x737980);
    D(-.95,0,.42,.09,.163,bronze,.132);
    D(.97,0,.42,.22,.218,bronze,.142);
    O(.97,.78,-.054,.17,.242,.114,bronze);
    O(.97,1.077,-.044,.088,.103,.092,bronze);
    O(.97,1.097,-.079,.096,.084,.07,0x47382f);
    for(let s of pair){let a=.97+s*.063;
    L([a,.095,.184],[a,.513,.163],.047,bronze,.067);
    O(a,.053,.222,.058,.05,.094,bronze);
    Tub([[.97+s*.128,.92,-.056],[.97+s*.148,.733,.047],[.97+s*.031,.662,.172]],.043,bronze);
    O(.97+s*.025,.663,.172,.046,.027,.048,0x916347)} contact(0,0,2.45,.4,1.18);
    break;
  }
  case 'sakura-thrones':{
    frame(0,0,-1.571);
    for(let s of pair){let a=s*1.05;
    B(a,.213,0,.35,.466,.45,black);
    B(a,.801,-.163,.35,.72,.124,0x36353e);
    for(let j=0;j<10;j++)B(a+(j-4.5)*.035,1.15+.016*sin(j*2+s),-.163,.035,.058,.124,shadow,0,.14*cos(j));
    contact(a,0,.35,.45,1.2)}
    break;
  }
  case 'sakura-shelter':{
    frame(0,0,-1.571);
    for(let j=0;j<12;j++)for(let k=0;k<12;k++)B(-2.75+.3*j,.016,-1.65+.3*k,.296,.066,.296,(j+k)%2?shadow:0x595962);
    O(2.3,.6,0,.6,.6,.6,black,0,0,28);
    for(let i=0;i<28;i++){let a=i===27?2.3:-1.1+1.53*cos(i*2.4)*Math.sqrt(i/27),b=i===27?.6:1.55*sin(i*2.4)*Math.sqrt(i/27);
    for(let j=0;j<5;j++){let t=tau*j/5;
    B(a+.029*sin(t),i===27?.6+.029*cos(t):.053,b+(i===27?0:.029*cos(t)),.014,.008,.066,white,t,0,i===27?1.57:0)}}contact(2.3,0,1.2,1.2,1.2);
    break;
  }
  case 'sakura-spheres':{
    frame(0,0,3.142);
    for(let i=0;i<4;i++){let a=(i-1.5)*1.51,h=[1.2,1.02,1.2,.84][i];
    for(let s of pair)G(16,16,(u,v)=>[a+.41*(2*u-1)*(1-1.53*v+.7*v*v),v*h,s*.404*cos(u*PI)*(1-v)**2],s>0?white:0xd4dce3);
    B(a,.036,0,.71,.077,.21,steel);
    contact(a,0,.73,.48,h)}
    break;
  }
  case 'sakura-springs':{
    frame(0,0,3.142);
    B(0,2.13,0,2.4,.14,.7,shadow);
    B(0,.49,0,1.32,.065,.56,steel);
    for(let s of pair){let a=.87*s;
    for(let j=0;j<3;j++){let y=j*.65;
    O(a,y+.47,0,.258,.206,.25,stone,0,0,12);
    Tub(P(42,t=>[a+.107*sin(t*26),y+.32*t,.107*cos(t*26)]),.028,shadow,false,5,42)}L([a,0,0],[a,2.1,0],.056,steel);
    L([s*.577,.5,0],[s*.577,2.13,0],.029,steel);
    O(s*.577,1.91,0,.113,.115,.113,white);
    contact(a,0,.56,.56,2.2)}contact(0,0,1.24,.56,.53);
    break;
  }
  case 'sakura-mountain':{
    frame(0,0,3.142);
    for(let [a,b,h,r] of [[-1.32,-.14,2.16,.92],[-.28,-.39,1.95,.76],[.22,.16,2.5,1],[1.43,-.27,2.12,.81]])for(let j=0;j<31;j++){let y=j*h/31,t=r*(1-j/32);
    D(a,b,y-.014,h/31+.015,t,[0xad5728,0xba6736,0x954922,0xb35d27][j%4],t-r/32,12)} contact(0,0,4.5,2.3,2.5);
    break;
  }
  case 'sakura-listening':{
    frame(0,0,3.142);
    B(0,.467,0,.51,.045,.5,white);
    for(let s of pair){for(let t of pair)B(s*.243,.31,t*.224,.027,.65,.027,steel);
    B(s*.243,.641,0,.029,.03,.49,steel);
    for(let a of [.24,1.13])L([s*a,0,-.07],[s*a,1.12,-.07],.017,shadow);
    L([s*.107,1.12,-.07],[s*1.25,1.12,-.07],.03,steel);
    for(let a of [.106,1.251])L([s*a,1.12,-.07],[s*(a+.002),1.12,-.07],.024,black);
    contact(s*1.13,-.07,.055,.055,1.15);
    contact(s*.67,-.07,1.14,.064,1.15,0,1.08)}contact(0,0,.52,.5,.66);
    break;
  }
  case 'sakura-seam':{
    frame(0,0,3.142);
    for(let j=0;j<2;j++){let h=j?.57:.93,y=j?.93:0;
    B(0,y+h/2,0,2.47,h-.006,.491,j?0xc1bcb6:0xb8b4af);
    for(let s of pair)for(let k=0;k<15;k++)B(s*1.23,y+(k+.5)*h/15,0,.028+.012*sin(k*2),h/15,.48+.019*cos(k),stone,.012*sin(k))}B(0,.93,0,2.43,.012,.483,shadow);
    contact(0,0,2.5,.5,1.5);
    break;
  }
  case 'sakura-worker':{
    frame(0,0,-1.571);
    for(let s of pair){B(s*.396,1.93,0,.59,3.94,.064,black,0,s*.037);
    B(s*.427,.124,0,.724,.26,.064,black);
    B(s*.846,4.98,0,.345,2.61,.064,black,0,-s*.049);
    O(s*.902,3.71,0,.183,.298,.032,black)}B(0,4.886,0,1.48,2.93,.064,black);
    O(0,6.214,0,1.026,.5,.032,black);
    B(0,6.81,0,.564,.624,.064,black);
    O(0,7.49,0,.513,.63,.032,black);
    B(-.861,2.827,0,.616,1.08,.064,black,0,-.064);
    B(-.903,3.414,0,.13,.32,.064,black);
    contact(0,0,2.34,.064,8.12);
    break;
  }
  case 'sakura-shell':{
    frame(0,0,-1.571);
    plinth(3.68,.24,3.68,shadow);
    for(let j=0;j<4;j++){frame(0,0,-1.571+j*PI/2);
    for(let k=0;k<6;k++)G(3,20,(u,v)=>{let r=1.84-1.32*v*v;
    return [r*((k+u*.991)/3-1),.24+4.28*v,r]},k%2?0x252731:0x303239);
    for(let i=0;i<12;i++)for(let l=0;l<4;l++)B((i-5.5)*.256,.43+l*.137,1.846-.009*l*l,.048,.062,.019,0x111219);
    B(0,1.31,1.794,.83,1.22,.179,black);
    for(let i=0;i<14;i++)B(0,.755+i*.085,1.901,.75,.027,.098,shadow,0,0,-.2)}B(0,4.49,0,1.06,.06,1.06,black);
    frame(0,0,-1.571);
    contact(0,0,3.7,3.7,4.52);
    break;
  }
  case 'sakura-lamp':{
    frame(0,0,-1.571);
    D(-.17,0,-.04,.19,.23,shadow);
    L([-.17,0,0],[-.19,.93,0],.135,0x23734a,.22);
    O(-.19,1.23,0,.319,.481,.239,0xda8c79,.29,0,9);
    Tub([[-.38,1.49,0],[-.733,1.45,0],[-.784,.93,0]],.111,0x283149);
    O(-.784,.83,0,.104,.195,.097,gold);
    L([.014,1.17,0],[.84,1.12,0],.117,0xe5997c);
    B(.704,1.27,0,.085,.59,.114,bronze,0,.071);
    D(-.239,0,1.654,.493,.143,white,.213,6);
    for(let s of pair)L([-.239+s*.143,1.63,0],[-.239+s*.22,2.15,0],.021,bronze);
    D(-.239,0,2.134,.216,.245,red,.012,7);
    contact(0,0,1.8,.5,2.35);
    break;
  }
  case 'sakura-conversation':{
    frame(0,0,0);
    for(let s of pair){let a=s*.515;
    O(a,.232,0,.293,.256,.57,0x193bd1);
    O(a,.588,-.299,.29,.329,.244,0x284fe4);
    O(a,.857,-.194,.21,.18,.21,s>0?red:white);
    for(let t of pair){O(a-s*.144,.898,-.16+.098*t,.057,.05,.056,white,0,0,9);
    O(a-s*.18,.903,-.137+.098*t,.027,.024,.029,black,0,0,8)}O(a-s*.175,.812,-.141,.072,.031,.117,gold,0,0,8);
    for(let k=0;k<11;k++){let y=.746-k*.048;
    O(a+s*.154,y,-.114+k*.063,.103,.097,.097,[green,red,gold,white][k%4],0,0,7);
    O(a+s*.236,y,-.088+k*.063,.027,.031,.029,black,0,0,6)}}O(0,.338,0,.693,.157,.544,0x1a3dc9);
    O(0,.512,-.381,.594,.289,.239,0x1e45d9);
    // Keep the seat below the curved back and the two raised figures.
    contact(0,0,1.62,1.24,.495);
    contact(0,-.381,1.19,.478,.801);
    for(let s of pair){
      contact(s*.515,-.299,.58,.488,.917);
      contact(s*.515,-.194,.42,.42,1.037);
    }
    break;
  }
  case 'sakura-vertical':{
    frame(0,0,0);
    B(-.59,.246,0,1.71,.51,.4,black);
    O(-.126,.61,0,.464,.238,.195,stone);
    B(-.612,.606,0,.934,.33,.38,stone);
    L([.167,.859,0],[.167,2.184,0],.008,red,.172);
    B(.708,.92,0,.19,1.955,.25,shadow,0,.379);
    Tub([[-1.417,.737,0],[-.53,.974,0],[.469,1.532,0],[1.407,2.279,0]],.028,black);
    // Beyond x=1.18 only the raised steel tip remains, above 2.05 m.
    contact(-.135,0,2.63,.4,2.3);
    contact(1.315,0,.27,.06,2.301,0,2.05);
    break;
  }
  case 'sakura-yellow':{
    frame(0,0,1.571);
    B(-.708,.019,0,1.089,.05,.789,bronze);
    B(.369,.308,0,1.735,.643,.814,stone);
    L([-.501,.608,0],[1.24,.608,0],.406,0xb2aca1,.397,11);
    L([-.49,.384,0],[-.699,.384,0],.129,gold,.056);
    for(let i=0;i<11;i++)B(-1.139+.049*sin(i*.46),.051+i*.103,0,.06,.115,.721-i*.06,0x955d45);
    // Keep the low bronze base between the stone and upright walkable.
    contact(-.708,0,1.089,.789,.044);
    contact(.36875,0,1.7425,.814,1.014);
    contact(-.5945,0,.209,.258,.513);
    contact(-1.139,0,.158,.721,1.1385);
    break;
  }
  case 'sakura-grid':{
    frame(0,0,0);
    for(let i=0;i<4;i++){let a=(i-1.5)*1.58,b=.075*cos(i*1.9);
    B(a,.282,b,.242,.608,.242,0x613c31);
    for(let k=0;k<2;k++)B(a,.688,b,.237,.224,.081,0x754937,k*PI/2);
    contact(a,b,.25,.25,.8)}
    break;
  }
  case 'sakura-log':{
    frame(0,0,0);
    L([-1.06,.249,0],[1.264,.227,0],.269,bronze,.221,15);
    for(let [a,b,c,d] of [[-.82,-1.196,.619,.04],[-.72,-.894,.37,.282],[.767,.95,.413,.238],[-.25,-.475,.43,-.226]]){L([a,.227,0],[b,c,d],.147,bronze,.085);
    L([b,c,d],[b-.002,c+.005,d],.086,0xb08058)}for(let j=0;j<12;j++){let t=j*tau/12;
    Tub(P(9,u=>[-1.007+2.382*u,.239+(.268-.04*u)*sin(t+.083*sin(11*u)),(.268-.04*u)*cos(t+.083*sin(11*u))]),.011,0x573d36,false,5,12)} contact(0,0,2.53,.65,.65);
    break;
  }
  case 'sakura-opening':{
    frame(0,0,1.571);
    for(let s of pair){B(s*.931,.807,-.069,.598,1.677,.192,0x383537,0,s*.047);
    B(s*1.187,.808,.031,.086,1.61,.46,black,0,s*.047)}B(0,.514,.213,1.386,1.071,.078,shadow);
    G(18,3,(u,v)=>[1.36*(v-.5),1.037+.231*sin(u*PI),.231*cos(u*PI)],shadow);
    B(0,.951,-.231,1.36,.19,.041,shadow);
    contact(0,0,2.54,.6,1.68);
    break;
  }
  case 'sakura-letters':{
    frame(0,0,1.571);
    D(0,0,-.076,.182,.23,bronze,.174);
    D(0,0,.103,1.337,.154,0x6a382d);
    for(let j=0;j<12;j++)for(let i=0;i<13;i++){let a=tau*(i+.32*(j%2))/13,y=.169+j*.106,k=(j*7+i)%5;
    frame(.157*sin(a),.157*cos(a),a);
    B(-.02,y,0,.011,.074,.017,0x975641);
    B(0,y+.033,0,.048,.011,.019,0x975641);
    if(k!==1)B(0,y-.032,0,.049,.011,.019,0x975641);
    if(k%2)B(0,y,0,.041,.01,.019,0x975641);
    if(k===2)B(.019,y,0,.011,.074,.017,0x975641)}frame(0,0,1.571);
    contact(0,0,.46,.46,1.44);
    break;
  }
  case 'sakura-island':{
    frame(0,0,3.142);
    O(0,.245,0,1.768,.213,.749,shadow,0,0,20);
    O(0,.451,0,2.135,.076,.915,steel,0,0,24);
    for(let s of pair)for(let j=-12;j<=12;j++){let a=j*.152,r=Math.sqrt(Math.max(0,1-(a/2)**2));
    Tub(P(11,t=>[a*(1-.48*t)+s*t*.97,.462+1.286*t*r,-.491*r-.257*sin(t*PI)+s*.018]),.017,steel,false,5,8);
    L([a,.167,-.16*r],[a*.89+s*.249,.416,.597*r],.013,steel,.013,5)}
    // Follow the oval seat ends while enclosing the flared steel rods.
    for(const [w,d] of [[2.34,1.83],[3.12,1.56],[3.84,1.30],[4.27,.90]])contact(0,0,w,d,1.67);
    break;
  }
  default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.53,metalness:.27});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
