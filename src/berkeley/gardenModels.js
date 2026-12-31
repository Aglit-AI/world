import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Paris La Défense outdoor collection in World metres. Published envelopes and
// collection dates are documented in gardenArt. Faces, bearings, reliefs,
// colour, kinetic timing and unmeasured profiles are interpretations.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;
const iron='#536674',basalt='#313842';
const ivory='#ece8da',silver='#b6c4cd',shine='#e0eeee',steel='#8696a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function garden({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,point,grade,contact,post,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  // Horizontal sections: height, width radius, depth radius, centre x, centre z.
  // Squaring the section slightly keeps the cut planes on carved stone.
  function loft(levels,ink,n=20,power=1){
    const signed=t=>Math.sign(t)*Math.abs(t)**power;
    grid(n,levels.length-1,(u,t)=>{
      const [y,w,d,a=0,b=0]=levels[Math.round(t*(levels.length-1))];
      return [a+w*signed(sin(tau*u)),y,b+d*signed(cos(tau*u))];
    },ink);
  }
  const axis=-.437,stone='#c0bdb6',pale='#dfdcd3',shadow='#727373',sides=[-1,1];
  const paint=['#d8322b','#f8c73a','#1858ab','#f3dfbe','#329c84'];
  const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  let seed=9216;
  function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
  function sheet(pts,d,front,edge,back=front){
    const q=pts.map(p=>p.map((v,i)=>v+d[i]));
    face(pts,front);face(q.slice().reverse(),back);
    for(let i=0;i<pts.length;i++){
      const j=(i+1)%pts.length;
      face([pts[i],pts[j],q[j],q[i]],edge);
    }
  }
  function bevel(a,y,b,r,h,col){
    disk(a,b,y,h*.14,r*.927,col,r,28);
    disk(a,b,y+h*.14,h*.72,r,col,r,28);
    disk(a,b,y+h*.86,h*.14,r,col,r*.927,28);
  }
  let mirror,water;
  switch(id){
    case 'pld-ikaria':{
      frame(0,0,-.38);
      const cast='#40504c',light='#647067',dark='#2f3837',cut='#7c7b66';
      block(0,.138,0,2.15,.415,1.88,stone);
      block(0,.535,0,1.998,.441,1.713,pale);
      block(0,.777,0,2.036,.071,1.775,ivory);
      const calf=[-.375,1.679,-.034],ankle=[-.39,1.029,.003];
      oval(-.395,.917,.224,.207,.16,.48,cast);
      for(let i=0;i<5;i++)oval(-.532+.072*i,.91,.588,.06,.058,.107+.018*i,light);
      beam(ankle,calf,.139,cast,.192);
      oval(-.386,1.647,-.084,.214,.482,.198,cast);
      beam(calf,[-.364,2.181,.19],.187,cast,.211);
      oval(-.347,2.136,.203,.213,.254,.224,light);
      beam([-.365,2.21,.159],[-.291,3.214,0],.217,cast,.351);
      beam([.283,3.156,.029],[.571,2.222,.439],.364,cast,.226);
      oval(.578,2.19,.426,.228,.246,.239,light);
      beam([.592,2.209,.401],[.612,1.906,-.064],.211,cast,.199);
      beam([.615,1.909,-.034],[.723,1.523,-.66],.217,cast,.127);
      oval(.709,1.379,-.598,.146,.324,.167,light,-.106,-.36);
      loft([[2.953,.442,.312],[3.232,.662,.433],[3.49,.627,.395],[3.87,.49,.347],[4.31,.558,.369],
        [4.632,.767,.44],[4.965,.851,.421],[5.108,.504,.345],[5.264,.211,.256],[5.411,.199,.213],[5.412,0,0]],cast,26);
      for(const e of sides){
        oval(.309*e,4.664,.332,.394,.236,.147,light,.108*e);
        oval(.731*e,4.875,0,.223,.251,.284,cast);
        oval(.809*e,4.745,.029,.183,.078,.289,cut,e*.41);
        // Tapered, overlapping wing planes with a broken edge and raised spars.
        const feathers=[[.63,4.95],[1.361,5.392],[2.693,5.877],[3.604,5.995],[3.196,5.052],[2.131,4.12],[.791,4.29]];
        const wing=feathers.map(([a,y])=>[e*a,y,-.133-.183*a]);
        sheet([wing[0],wing[1],wing[2],wing[3],wing[4],wing[5],wing[6]],[0,0,-.159],cast,dark);
        for(let j=0;j<9;j++){
          const p=mix(wing[6],wing[0],j/8),q=mix(wing[5],wing[3],j/8);
          p[2]+=.028;q[2]+=.061;
          const center=mix(p,q,.68);center[1]+=.096;
          tube([p,center,q],.032,j%3?light:dark,false,5,5);
        }
        beam(wing[0],wing[2],.084,light,.031);
        for(let j=0;j<3;j++)oval(.155*e,4.395-j*.233,.333,.165,.137,.064,cast,.14*e);
      }
      // Detached hand wrapped around the planted ankle.
      oval(-.728,1.104,.077,.247,.386,.287,cast,-.471);
      for(let j=0;j<4;j++)tube([[-.754,1.371-j*.105,.165],[-.587,1.446-j*.104,.267],[-.352,1.419-j*.11,.229],[-.23,1.386-j*.113,.095]],.066,light);
      tube([[-.727,1.051,.008],[-.621,1.179,-.201],[-.382,1.369,-.211]],.091,light);
      contact(0,0,2.16,1.882,.812);post(-.412,0,.392,3.3);post(.606,0,.46,3.3,1.157);
      contact(0,-.383,6.836,.671,6,0,4.11);break;
    }
    case 'pld-oiseau-mecanique':{
      frame(0,0,.18);
      block(0,.136,0,2.312,.421,1.722,stone);
      sheet([[-.812,.33,.37],[.776,.33,.37],[.567,3.294,.17],[-.431,3.761,.17]],[0,0,-.62],pale,shadow);
      beam([0,3.245,0],[-.147,6.37,0],.206,steel,.103,14);
      // Curved, folded fins rotate about the spine. The creases are built as
      // separate patches so the sky-facing and shaded facets keep a crisp fold.
      for(const [a,y,w,h,bend] of [[.44,3.446,2.67,2.717,.62],[1.722,3.813,1.813,2.591,.61],[3.082,3.528,2.43,3.433,-.523],[4.77,3.432,1.882,2.19,.782],[5.84,4.032,1.135,3.047,-.371]]){
        frame(0,0,a);
        const wing=(u,v)=>[w*(.082+v*.862)*u+.061*v,y+h*v+.582*u*(1-v),.041+bend*(.7*sin(v*PI)+.62*u*u-.76*Math.abs(u-.54))];
        for(const e of sides)grid(6,12,(u,t)=>wing(.54+(e===1?.46:-.54)*u,t),e===1?silver:steel);
        for(const j of [0,.54,1])tube(path(11,(_,k)=>wing(j,k/10)),.029,shine,false,5,16);
        tube(path(8,(_,k)=>wing(k/7,1)),.038,shine);
      }
      // Cover the asymmetric foot and the rear lean at head height.
      frame(0,0,.18);
      contact(0,0,2.331,1.752,.36);
      contact(-.018,0,1.588,.74,3.71);
      break;
    }
    case 'pld-cheminees':{
      // World offsets ±3.88 m east and ±2.23 m south follow the two OSM nodes.
      for(const e of sides){
        frame(3.886*e,2.227*e,-.524);
        const height=e===1?9.362:11.735,h=grade(0,0);
        // Seat the downhill corners without moving the stone tread or flue.
        const tread=h+.2175;
        block(0,tread-.2,0,2.305,.4,2.106,stone);
        contact(0,0,2.305,2.106,tread);
        disk(0,0,h+.209,height-.428,.719,iron,.741,24);
        for(let j=0;j<6;j++){
          const t=j*tau/6;
          const strip=(u,v)=>{
            const a=t+u*1.03+.164*sin(v*PI*1.43+e);
            return radial(a,.91+.11*u+.097*sin(u*PI),h+.179+v*(height-.19+.284*cos(t+e)+u*.105));
          };
          grid(5,9,strip,[silver,shine,'#9eafbc',silver,steel,'#c8d6da'][j]);
          tube(path(9,(_,i)=>strip(.996,i/8)),.021,shine,false,4,10);
          for(const k of [.24,.58,.94])tube(path(6,(_,i)=>strip(i/5,k)),.011,iron,false,4,6);
        }
        post(0,0,1.129,h+height);
      }
      break;
    }
    case 'pld-terre':{
      frame(0,0,-.263);
      const green='#497268',light='#688775';
      disk(0,0,-.193,.336,1.761,stone);
      bevel(0,.142,0,1.551,.199,green);
      for(const e of sides){
        const top=[1.978*e,4.901,.091*e],hip=[1.003*e,2.531,-.244*e];
        // The paired torsos turn past one another. Arms pick up the circle
        // described by their outstretched legs.
        for(const k of sides){
          const knee=[e*(k>0?2.832:.804),k>0?2.11:1.317,e*k*.337];
          const foot=[e*(k>0?4.21:.206),k>0?2.578:.394,e*k*.274];
          beam(hip,knee,.375,green,.25);
          oval(...knee,.268,.273,.271,green);
          beam(knee,foot,.251,light,.132);
          oval(...foot,.301,.128,.143,green,e*(k>0?.366:-.121));
          const shoulder=[top[0]+k*.226,top[1]-.119,top[2]+k*.381];
          const elbow=[e*(k>0?2.977:1.11),k>0?4.312:5.636,e*k*.361];
          const hand=[e*(k>0?3.927:.049),k>0?3.477:5.848,e*k*.301];
          beam(shoulder,elbow,.224,green,.142);
          beam(elbow,hand,.158,light,.109);
          oval(...hand,.229,.127,.141,green,-.35*e);
        }
        oval(...hip,.573,.644,.602,green,-.48*e);
        oval(1.384*e,3.356,-.19*e,.467,1.086,.435,green,-.419*e);
        oval(1.797*e,4.349,.072*e,.638,.925,.563,light,-.331*e);
        beam([1.911*e,4.791,0],[2.149*e,5.212,.04],.268,green,.183);
        oval(2.124*e,5.515,.029,.374,.537,.413,green,.371*e,-.23);
        oval(1.851*e,5.49,.211,.134,.19,.171,light,-.41*e);
        post(e*.427,-e*.305,.449,1.811);
        contact(e*2.662,.123,3.306,1.174,2.726,0,1.807);
      }
      post(0,0,1.761,.342);break;
    }
    case 'pld-slat':{
      frame(0,0,axis);
      // Two diagonally opposed entries stay open. A separate divider creates
      // the narrower passage on the left, without a bounding-box collider.
      const plates=[[[-3.26,-2.312],[1.695,-2.312],.16],[[3.188,-2.314],[3.188,2.309],-.095],
        [[3.19,2.308],[-1.678,2.308],.115],[[-3.251,2.314],[-3.251,-2.31],-.118],[[-1.097,-1.441],[.632,1.659],.11]];
      for(const [[a,b],[x1,z1],tilt] of plates){
        const dx=x1-a,dz=z1-b,len=Math.hypot(dx,dz),n=[-dz/len*.073,0,dx/len*.073];
        const panel=(u,t)=>[a+dx*u+dx*t*tilt,12*t-.049*(1-t),b+dz*u+dz*t*tilt];
        sheet([panel(0,0),panel(1,0),panel(1,1),panel(0,1)],n,'#975037','#c07148','#884531');
        for(let i=0;i<52;i++){
          const u=random()*.943,t=random()*.212,l=.003+random()*.029,v=.37+random()*.631;
          const q=(k,h)=>{const p=panel(k,h);return [p[0]+n[0]*1.021,p[1],p[2]+n[2]*1.021]};
          face([q(u,t),q(u+l,t),q(u+l*.413,v),q(u,v)],['#864533','#8f4c34','#994d32','#813e2c'][i%4]);
        }
        contact((a+x1)/2,(b+z1)/2,len,.094,12,-Math.atan2(dz,dx));
      }
      break;
    }
    case 'pld-banc-public':{
      frame(0,0,axis);
      const green='#15664d',rail='#1a453d',gleam='#388463';
      for(const e of sides){
        for(let j=0;j<3;j++){
          const z=e*(.311+.357*j);
          block(0,1.065,z,5.04,.171,.329,green);
          block(0,1.149,z+.144,5.022,.012,.02,gleam);
          for(const a of sides)disk(a*1.706,z,1.141,.024,.041,rail,.039,8);
        }
        contact(0,e*.675,5.046,1.08,1.162,0,.971);
        block(0,1.71+e*.176,0,5.05,.319,.167,green);
        block(0,1.852+e*.175,.076,5.051,.028,.022,gleam);
        const a=1.704*e;
        block(a,1.43,0,.128,1.373,.214,rail);
        beam([a,.839,-1.177],[a,.839,1.177],.101,rail);
        for(const k of sides){
          // Seat stays level. Fit each shoe over the local pavement slope.
          const b=.898*k, rise=grade(a,b);
          const bottom=Math.min(...sides.flatMap(u=>sides.map(v=>grade(a+.201*u,b+.2545*v))))-.009;
          tube([[a,.846,.207*k],[a,.719,.621*k],[a,.263+.65*rise,.771*k],[a,.082+rise,.948*k]],.102,rail);
          block(a,(bottom+rise+.107)/2,b,.402,rise+.107-bottom,.509,rail);
          hoop(a,.663,.185*k,.173,.046,rail,0,PI/2,14);
          disk(a,.997*k,.088+rise,.042,.047,steel);
        }
        contact(a,0,.339,2.32,1.11);
        for(let i=0;i<4;i++)beam([a-.034,1.434+i*.171,-.103],[a-.034,1.434+i*.171,.106],.037,steel,.037,8);
      }
      contact(0,0,5.05,.178,2.094,0,1.129);break;
    }
    case 'pld-voiture-sur-lampadaire':{
      frame(0,0,axis);
      disk(0,0,-.153,.279,.469,iron,.438,16);
      disk(0,0,.121,.62,.257,basalt,.198,20);
      disk(0,0,.741,6.731,.159,iron,.096,18);
      for(let j=0;j<4;j++)disk(0,0,6.974+j*.143,.079,.124+j*.071,basalt);
      beam([-.71,7.405,0],[.846,7.405,0],.085,basalt);
      // Inverted sedan. Section widths narrow from the window sills to the roof.
      const enamel='#f2efe4',glass='#334e60',tyre='#202729';
      loft([[7.424,1.008,.631,.173],[7.473,1.125,.649,.161],[7.902,1.581,.788,.167],
        [8.008,1.794,.799,.146],[8.113,2.27,.837],[8.359,2.36,.882],[8.644,2.329,.824],[8.71,2.233,.781],[8.715,0,0]],enamel,28,.289);
      for(const e of sides){
        const window=(a,b,c,d)=>face([[a,7.526,.688*e],[b,7.526,.688*e],[c,7.989,.818*e],[d,7.989,.818*e]],glass);
        window(-.811,.094,.075,-1.424);window(.166,1.107,1.656,.151);
        face([[1.203*e+.174,7.511,-.621],[1.203*e+.174,7.511,.621],[1.727*e+.144,7.995,.745],[1.727*e+.144,7.995,-.745]],glass);
        block(0,8.312,e*.874,4.371,.083,.048,basalt);
        for(const k of sides){
          const a=k*1.434;
          oval(a,8.594,e*.797,.405,.388,.038,basalt);
          beam([a,8.586,e*.723],[a,8.586,e*.978],.339,tyre,.339,22);
          beam([a,8.586,e*.973],[a,8.586,e*.999],.219,silver,.216,20);
          for(let j=0;j<6;j++)oval(a+.146*sin(j*PI/3),8.586+.146*cos(j*PI/3),e,.046,.047,.018,iron);
          oval(a,8.586,1.012*e,.074,.068,.024,pale);
          block(k*.626+.33,8.061,e*.846,.19,.053,.031,iron);
        }
        oval(-1.131,8.044,e*.933,.152,.078,.114,enamel);
        block(-2.311,8.271,e*.513,.096,.156,.426,'#ffe199');
        block(2.322,8.252,e*.529,.071,.16,.377,'#af291e');
        block(e*2.355,8.487,0,.068,.129,1.434,iron);
        block(e*2.397,8.427,0,.012,.139,.492,ivory);
      }
      block(0,8.729,0,4.252,.087,1.493,basalt);
      for(const e of sides)beam([e*1.434,8.771,-.837],[e*1.434,8.771,.837],.069,iron);
      tube([[2.392,8.68,.613],[1.872,8.769,.619],[1.072,8.798,.054],[-1.844,8.76,.161]],.05,steel);
      post(0,0,.25,.741);
      post(0,0,.159,6.974,.741);
      post(0,0,.337,7.482,6.974);
      contact(0,0,4.728,1.966,8.966,0,7.411);break;
    }
    case 'pld-signaux':{
      frame(0,0,axis);
      // Seventeen separate springs with directional beacons, 6.5–11.5 m.
      for(let i=0;i<17;i++){
        const a=4.12*(i%5-2)+(i<15?.5:5.943),b=4.592*Math.floor(i/5)-6.477;
        const y=grade(a,b),top=y+6.5+(i*7%17)*.3125,ink=paint[(3*i+2)%5];
        disk(a,b,y-.15,.349,.289,basalt,.219,14);
        disk(a,b,y+.191,top-y-1.04,.071,basalt,.061,8);
        tube(path(81,(_,j)=>[a+.132*cos(j*PI/4),y+.664+j*(top-y-1.855)/80,b+.132*sin(j*PI/4)]),.025,'#303a44',false,4,80);
        disk(a,b,top-1.121,.407,.192,basalt,.181,10);
        const h=top-.44,t=i*.782;
        const q=v=>[a+v*sin(t),h,b+v*cos(t)];
        beam(q(-.288),q(.203),.436,basalt,.441,18);
        beam(q(.202),q(.239),.371,ink,.37,18);
        beam(q(.239),q(.262),.231,ink,.222,18);
        hoop(...q(.219),.39,.024,steel,0,t,18);
        post(a,b,.247,top);
      }
      break;
    }
    case 'pld-cheminee-vegetalisee':{
      frame(0,0,axis);
      const copper='#76543e',reed='#a18b68',leaf=['#547044','#415c36','#698744','#739453','#627843'];
      const skin=(u,y,r=1)=>[r*5.74*Math.sign(sin(u))*Math.abs(sin(u))**.53,y,r*3.59*Math.sign(cos(u))*Math.abs(cos(u))**.53];
      grid(80,1,(u,t)=>skin(u*tau,15.656*t-.171,.936),'#334831');
      for(let j=0;j<17;j++)tube(path(52,t=>skin(t*tau,.069+j*.971,.956)),.051,copper,true,5,52);
      for(let j=0;j<74;j++){
        const a=tau*(j+.36)/74;
        beam(skin(a,-.082,.995),skin(a+.022,15.611+.375*random(),.978),.063,reed,.046,6);
      }
      // Irregular low-poly leaf clusters project beyond a recessed trellis.
      for(let i=0;i<682;i++){
        const t=tau*random(),y=.427+15.04*random(),r=.366+random()*.498;
        const p=skin(t,y,.962);
        const stem=[p[0],y-r,p[2]],tip=[p[0]+.344*sin(t),y+.79*r,p[2]+.343*cos(t)];
        const l=skin(t-.113,y,.968),q=skin(t+.121,y,.968),mid=skin(t,y+.11,1.041);
        face([l,stem,mid],leaf[i%3]);face([stem,q,mid],leaf[1+i%3]);
        face([q,tip,mid],leaf[1+i%4]);face([tip,l,mid],leaf[i%5]);
      }
      for(let j=0;j<8;j++)block((j-3.5)*1.392,15.475,0,1.256,.178,5.311,iron);
      // Follow the rounded trellis corners while keeping both axial extents.
      contact(0,0,11.57,4,15.822);
      contact(0,0,11.1,5.06,15.822);
      contact(0,0,10.44,5.94,15.822);
      contact(0,0,9.461,6.64,15.814);
      contact(0,0,8,7.34,15.814);break;
    }
    case 'pld-personnages-fantastiques':{
      frame(0,0,PI+axis);
      const cobalt='#1645a9',yellow='#ffc224',vermilion='#dc3125',black='#252530';
      // Separate hand-formed envelopes, the yellow trunk narrowing beneath
      // its blue head and the second figure leaning towards its companion.
      loft([[-.18,1.466,1.29,-2.815],[.677,1.612,1.432,-2.698],[2.792,1.377,1.291,-2.876],[4.905,1.587,1.202,-2.724],
        [7.658,1.424,1.346,-2.887],[8.492,1.185,1.127,-2.72],[9.474,.806,.951,-2.823],[9.476,0,0,-2.82]],yellow,28,.74);
      loft([[.012,1.542,1.37,-2.815],[.889,1.636,1.458,-2.702],[1.716,1.565,1.445,-2.76],[2.274,1.497,1.394,-2.815]],vermilion,28,.738);
      oval(-2.763,10.139,.067,1.907,1.84,1.69,cobalt,.367,.088,32);
      for(const e of sides){
        oval(-2.764+e*.686,10.207,1.601,.313,.501,.115,vermilion,e*.291);
        oval(-2.778+e*.727,10.297,1.704,.097,.108,.026,ivory);
      }
      tube([[-3.516,9.378,1.389],[-2.768,9.721,1.711],[-2.334,9.118,1.345]],.083,black);
      tube([[-3.416,7.772,1.264],[-2.632,6.975,1.35],[-3.21,6.169,1.182],[-2.389,4.988,1.229]],.123,vermilion);
      loft([[-.137,1.807,1.453,3.47],[.653,2.041,1.607,3.228],[2.013,1.817,1.674,2.943],[3.093,1.293,1.378,2.734],
        [5.288,1.256,1.261,2.079],[8.573,1.476,1.389,1.866],[10.538,1.462,1.217,1.433],[11.497,.931,.943,1.306],
        [11.889,.488,.364,1.215],[11.942,0,0,1.15]],cobalt,32,.862);
      const claw=t=>[2.237+2.16*sin(-.523+3.955*t),5.664+2.417*cos(-.523+3.955*t),.791+.451*sin(PI*t)];
      for(let i=0;i<24;i++){
        const r=t=>.054+.59*Math.max(0,sin(PI*t))**.828;
        beam(claw(i/24),claw((i+1)/24),r(i/24),vermilion,r((i+1)/24),14);
      }
      oval(1.748,9.198,1.28,.545,.794,.165,yellow,.306);
      oval(1.78,9.282,1.414,.143,.296,.076,black,.128);
      for(const [x,z,r] of [[-2.742,0,1.582],[3.237,0,1.885]])post(x,z,r,3.471);
      post(3.67,0,1.617,1.65);post(2.765,0,1.645,2.35);
      post(2.062,0,1.488,11.97,3.471);post(-2.788,0,1.647,12,3.471);break;
    }
    case 'pld-fontaine-boire':{
      frame(0,0,.538);
      const bronze='#4e675a',high='#778475',dark='#233831',lip='#898469';
      disk(0,0,-.077,.151,.923,stone);
      bevel(0,0,.073,.941,.204,bronze);
      // Two nested mouths. The tiny frog's spout faces out of the larger jaw.
      function frog(a,y,b,r){
        const p=(x,h,z)=>[a+x*r,y+h*r,b+z*r];
        const ell=(x,h,z,w,c,d,ink,tilt=0)=>oval(...p(x,h,z),w*r,c*r,d*r,ink,tilt,0,r<1?9:20);
        ell(0,.481,-.154,.649,.534,.577,bronze);
        ell(0,.719,.161,.633,.457,.476,bronze);
        ell(0,.658,.591,.494,.26,.127,dark);
        tube(path(28,t=>p(.506*cos(t*tau),.66+.266*sin(t*tau),.694-.118*cos(t*tau)**2)),.044*r,lip,true,6,30);
        ell(0,.349,.423,.449,.171,.304,high);
        for(const e of sides){
          ell(e*.346,1.051,.197,.219,.213,.214,high);
          ell(e*.346,1.076,.357,.142,.137,.067,lip);
          ell(e*.344,1.073,.408,.106,.048,.045,dark);
          ell(e*.377,1.098,.451,.019,.015,.009,ivory);
          ell(e*.587,.333,-.245,.266,.303,.495,high,e*.418);
          ell(e*.578,.156,.076,.243,.135,.462,bronze);
          beam(p(e*.526,.62,.198),p(e*.578,.088,.464),r*.089,bronze,r*.059);
          for(let k=-1;k<=1;k++)ell(e*(.569+.067*k),.072,.501+.022*k,.049,.043,.131,lip);
        }
      }
      frog(0,.236,0,1);frog(0,.655,.721,.283);
      beam([0,.841,.894],[0,.841,.984],.032,dark);
      post(0,0,.928,1.473);
      for(const i of [1,2,3,5,6,7]){
        const t=tau*i/8;
        frame(3.187*sin(t),3.187*cos(t),t);
        const h=grade(0,0);
        block(0,h+.192,0,1.671,.563,.438,shadow);
        block(0,h+.477,0,2.04,.173,.601,stone);
        contact(0,0,2.04,.598,h+.564);
      }
      break;
    }
    case 'pld-pouce':{
      // A tilted taper with a separate nail plate and ridges that follow the
      // bronze surface. The fingerprint is an interpretation, not a scan.
      frame(0,0,-.232);
      const gold='#997044',light='#b68855',groove='#735034';
      const outline=new T.CatmullRomCurve3([[2.135,-.15,-.19],[2.318,.951,-.171],[2.114,2.482,-.242],[1.862,4.297,-.219],
        [1.938,5.496,-.113],[1.805,6.055,-.034],[1.826,7.036,.169],[1.847,8.819,.351],
        [1.675,10.143,.372],[1.223,11.334,.455],[.637,11.876,.482],[.031,12,.515]].map(vec));
      const surface=(a,t,r=0)=>{
        const p=outline.getPoint(t),y=p.y;
        const crease=.082*Math.exp(-((y-5.842)**2)/.043)+.043*Math.exp(-((y-5.581)**2)/.036);
        const w=p.x+r-crease+.012*sin(7*a+t*53)+.009*cos(9*a-t*34);
        return [p.z+w*sin(a),y,w*cos(a)*(.924+.116*cos(a))-.106*t];
      };
      grid(64,69,(u,t)=>surface(tau*u,t),gold);
      for(let j=0;j<11;j++){
        const h=.428+j*.009;
        tube(path(21,(_,i)=>surface((i-10)*.144,h+.012*sin(i*.326+j*.144),.017)),j%3?.018:.032,j%3?light:groove,false,4,25);
      }
      for(let j=1;j<22;j++){
        const t=j/22;
        tube(path(38,u=>surface(PI+.932*t*cos(u*tau)+.142*sin(tau*u),.683+t*.167*sin(u*tau),.015)),
          .013,j%2?light:groove,true,4,38);
      }
      function nail(u,t,r){
        const a=(u-.5)*(1.088+.482*sin(PI*t));
        return surface(a,.574+.244*t+.046*cos(a*1.86),r+.036*sin(PI*t));
      }
      grid(24,21,(u,t)=>nail(u,t,.038),light);
      for(const u of [0,1])tube(path(15,(_,k)=>nail(u,k/14,.047)),.048,groove);
      for(const t of [0,1])tube(path(23,(_,k)=>nail(k/22,t,.051)),.038,t?light:groove);
      for(let j=1;j<10;j++)tube(path(15,(_,k)=>nail(j/10,k/14,.047)),.012,'#a97d4a',false,4,17);
      // Follow the leaning bronze and the rounded tip. The asymmetric
      // section bulges toward the nail, shifting its contact centre.
      post(-.19,.24,2.324,2);
      post(-.23,.19,2.094,3.6,2);
      post(-.16,.17,1.93,6,3.6);
      post(.092,.15,1.856,7.5,6);
      post(.334,.13,1.87,9.65,7.5);
      post(.374,.11,1.704,10.72,9.65);
      post(.428,.064,1.438,11.35,10.72);
      post(.47,.014,1.193,11.68,11.35);
      post(.49,-.014,.911,11.92,11.68);
      post(.5,-.06,.623,12,11.92);
      break;
    }
    case 'pld-grand-toscano':{
      frame(0,0,-.347);
      const cast='#455450',light='#63726b',cut='#898373',dark='#283737';
      block(0,.075,0,2.511,.368,1.552,stone);
      block(0,.398,0,2.338,.272,1.397,shadow);
      loft([[.529,.77,.481],[.946,.918,.553],[1.293,.832,.541],[1.715,.764,.501],
        [2.018,.858,.514],[2.342,1.074,.611],[2.774,1.215,.622],[3.028,1.122,.563],
        [3.154,.712,.495],[3.295,.401,.363],[3.652,.327,.342],[3.653,0,0]],cast,30);
      for(const e of sides){
        oval(.536*e,2.591,.463,.544,.363,.225,light,e*.109);
        oval(1.048*e,2.831,-.021,.338,.321,.484,cast,e*-.16);
        oval(1.159*e,2.684,.04,.249,.103,.494,cut,.416*e);
        tube([[.111*e,2.867,.586],[.59*e,3.003,.439],[.931*e,3.126,.213]],.044,light);
        for(let j=0;j<3;j++)oval(.243*e,2.103-j*.309,.45,.247,.181,.102,cast,e*.091);
        tube([[.805*e,1.288,.147],[.606*e,.893,.459],[.364*e,.569,.506]],.039,light);
      }
      // Small face set into the chest and eroded joints across the casting.
      block(.155,2.365,.645,.716,.851,.125,dark);
      oval(.154,2.399,.734,.246,.333,.134,cut,-.128);
      oval(.146,2.223,.788,.159,.192,.084,cut,-.14);
      for(const e of sides){
        oval(.156+.097*e,2.416,.849,.066,.019,.019,dark,e*.084);
        oval(.149+.098*e,2.463,.851,.086,.023,.016,light,e*.161);
      }
      oval(.142,2.339,.871,.039,.108,.04,light);
      oval(.123,2.222,.873,.075,.013,.01,dark);
      tube([[-.752,2.788,.635],[-.65,2.649,.701],[-.592,2.426,.669],[-.535,2.233,.569]],.017,dark);
      tube([[.549,1.972,.419],[.362,1.764,.515],[.531,1.48,.387]],.013,light);
      post(0,0,1.095,3.61);break;
    }
    case 'pld-les-trois-arbres':{
      frame(0,0,axis);
      // 850 m² at 28.5 m tall implies a developed perimeter of ~29.82 m.
      // Broad tile patches keep the trunks legible against pale ceramic.
      const w=7.45,colors=['#d8d6bd','#c9bfac','#dad6cb','#eddbbf','#cbcbbf','#a39c89'];
      block(0,14.129,0,w,28.714,w,'#928f82');
      const bark=['#9c5435','#b46333','#d49444','#7f543f','#a05634','#cd6a31'];
      for(let j=0;j<4;j++){
        frame(0,0,axis+j*PI/2);
        for(let a=0;a<17;a++)for(let b=0;b<54;b++){
          const y=b/54,x=(a+.5)/17-.5,axisX=.068*sin(6*y+j*1.65)+.136*cos(2.73*j);
          let tree=false;
          if(j<3){
            tree=Math.abs(x-axisX)<.072+.022*sin(y*8);
            if(y>.365)for(let branch=0;branch<6;branch++){
              const distance=Math.abs(x-axisX);
              if(Math.abs(y-(.34+branch*.101+distance*(.88+branch*.088)))<.032&&distance<.483-branch*.034)tree=true;
            }
          }
          const col=tree?bark[~~(random()*6)]:colors[~~(random()*6)],u=a*w/17-w/2,v=28.5*y;
          const h=w/17-.012;
          face([[u,v,3.731],[u+h,v,3.731],[u+h,v+.517,3.731],[u,v+.517,3.731]],col);
        }
        block(0,28.452,w/2,w+.017,.097,.087,stone);
      }
      frame(0,0,axis);contact(0,0,w,w,28.5);break;
    }
    case 'pld-point-growth':{
      frame(0,0,.14);
      // Seat the offset plinth in the plaza while keeping its upper face level.
      bevel(0,-.02,-.077,1.341,.314,stone);
      post(0,-.077,1.341,.294);
      disk(0,0,.207,.158,.723,shadow,.692);
      mirror=[vertices.length/3];
      oval(0,1.489,0,1.219,1.218,1.22,shine,0,0,42);
      mirror.push(vertices.length/3);
      oval(.025,2.684,.017,.452,.057,.174,basalt,.01);
      const stem=t=>[.246*sin(t*PI*1.27),2.68+1.394*t,.111*sin(t*PI)];
      tube(path(20,(_,k)=>stem(k/19)),.099,steel);
      for(const e of sides){
        const leaf=(u,v)=>{
          const p=stem(e===1?.524:.761),r=.312*sin(v*PI);
          return [p[0]+e*1.013*v,p[1]+.969*v+.199*sin(v*PI)+.083*u*u,p[2]+u*r+.161*sin(PI*v)-.137*Math.abs(u)*sin(v*PI)];
        };
        for(const k of sides)grid(5,18,(u,v)=>leaf(u*k,v),k>0?'#92815d':'#ad956a');
        tube(path(13,(_,i)=>leaf(0,i/12)),.024,shine);
      }
      post(0,0,1.285,2.7);break;
    }
    case 'pld-araignee-rouge':{
      const red='#cf3020',light='#ef4729',seam='#9b2217';
      // Folded steel legs meet at different elevations. The inner profiles are
      // steeper than the outer ones, leaving a walkable opening below each arch.
      const legs=[[-.198,9.987,14.91,2.74],[.717,8.522,13.723,2.84],[1.679,11.179,14.632,3.176],
        [2.71,8.633,13.831,2.84],[3.46,10.997,14.93,3.172],[4.72,12.83,14.617,3.885]];
      for(const [t,length,height,width] of legs){
        frame(0,0,t+axis);
        function leg(u,v){
          const out=(length+.336)*(1-u**1.123),inside=(length-.499)*(1-u**2.674);
          const y=height*sin(PI*u*.5);
          return [(v-.54)*.495+.315*sin(PI*u),y-v*width*sin(PI*u*.501),out+v*(inside-out)];
        }
        for(let j=0;j<32;j++){
          const a=j/32,b=(j+1)/32;
          sheet([leg(a,0),leg(a,1),leg(b,1),leg(b,0)],[.091,0,0],red,seam,red);
          const p=leg(a,.037),q=leg(b,.037);
          beam(p,q,.076,light,.077,5);
          if(j%4===1){
            const start=leg(a,.019),end=leg(a,.971);
            beam(start,end,.041,seam,.048,5);
            for(let i=1;i<6;i++){
              const h=mix(start,end,i/6);
              beam([h[0]-.036,h[1],h[2]],[h[0]+.152,h[1],h[2]],.052,light,.053,6);
            }
          }
        }
        // The return fold at the foot spreads the load across a triangular shoe.
        sheet([leg(0,1),leg(0,0),[-.857,-.05,length+.138],leg(.225,.186)],[.046,0,0],red,seam);
        // Keep the arch side clear behind the projecting return shoe.
        contact(.05,length-.112,.76,.984,4.49);
        contact(-.59,length+.07,.54,.52,4.49);
      }
      frame(0,0,axis);
      for(const e of sides){
        sheet([[0,14.978,0],[e*2.195,13.499,.315],[e*3.299,10.589,-.086],[0,11.616,-.397]],[0,0,.104],light,seam,red);
        sheet([[0,11.019,-.387],[0,14.953,0],[.312,13.177,e*3.211]],[.11,0,0],red,seam);
      }
      post(0,0,2.336,15,10.3);break;
    }
    case 'pld-utsurohi':{
      frame(0,0,axis);
      // The district inventory identifies 25 columns, 30 cm in diameter.
      const points=[];
      for(let i=0;i<25;i++){
        const t=i*tau/25,a=8.603*sin(t),b=5.381*cos(t),y=grade(a,b),h=3.672+.813*cos(2*t-.439);
        disk(a,b,y-.084,.331,.251,steel,.208,12);
        disk(a,b,y+.232,h-.289,.15,'#dfefef',.15,12);
        disk(a,b,y+h-.108,.146,.151,silver,.149,12);
        disk(a,b,y+h+.032,.158,.066,iron,.038,8);
        // Recess the open rod ends so even the tilted rims sit inside the caps.
        points.push([a,y+h+.16,b]);post(a,b,.161,y+h+.181);
      }
      for(let i=0;i<25;i++){
        const a=points[i],b=points[(i+6)%25],level=2.58+.529*cos(i*.529);
        const arc=path(23,(_,j)=>{
          const t=j/22,p=mix(a,b,t),k=sin(t*PI);
          p[0]+=k*1.293*sin(i*1.314);p[1]+=level*k;p[2]+=k*.877*cos(i*.838);
          return p;
        });
        tube(arc,.025,i%3?iron:silver,false,4,24);
      }
      break;
    }
    case 'pld-fontaine-monumentale':{
      // Water plane transverse to the Paris historical axis. The district's
      // inventory says 86 m, but the local Puteaux sheet and French catalogue
      // specify a 57 × 26 m basin, distinct from the 86 enamel colours. Using
      // 57 m also keeps the southern walkway and Point Growth unobstructed.
      // https://clg-leclerc-puteaux.ac-versailles.fr/IMG/pdf/fontaine_d_agam_lise_t.pdf
      // https://fr.wikipedia.org/wiki/Fontaine_%28Agam%29
      const yaw=axis+PI/2;
      frame(0,0,yaw);
      const w=57,d=26;
      block(0,-.447,0,w,1.286,d,'#708688');
      for(const e of sides){
        block(e*28.512,-.116,0,.556,1.316,26.600,shadow);
        block(0,-.116,e*13.023,57.556,1.316,.558,shadow);
        for(let i=0;i<38;i++)block(-27.714+i*1.498,.556,e*13.021,1.469,.148,.652,stone);
        for(let i=0;i<17;i++)block(e*28.521,.556,-12.073+i*1.509,.669,.148,1.486,stone);
      }
      // Shallow zigzags in the enamel catch a different colour from either
      // end of the esplanade. Jet markers animate in the existing draw call.
      const colors=['#3377a6','#518db5','#91b9c3','#d0d4c7','#ae493e','#45769c','#29628a','#227b85','#d1ac56','#584e74','#db7850','#75adba'];
      const enamel=path(86,(_,j)=>new T.Color(colors[j%12]).lerp(new T.Color(colors[(j+3)%12]),(j%7)*.076));
      for(let i=0;i<164;i++){
        const a=-28.31+i*56.62/164;
        for(let j=0;j<18;j++){
          const b=-12.809+j*25.64/18,x=a+.069*sin(j*.624+i*.04),x1=a+.069*sin((j+1)*.624+i*.04);
          const shift=~~(3*sin(i*.214+j*.534)+3.1);
          const p=[x,.196,b],q=[x1,.196,b+1.424],m=[x+.177,.263,b],n=[x1+.177,.263,b+1.424];
          face([p,m,n,q],enamel[(i*13+shift+12*j)%86]);
          face([m,[x+.347,.196,b],[x1+.347,.196,b+1.424],n],enamel[(i*7+shift+12*j+2)%86]);
        }
      }
      water=[];
      for(let i=0;i<22;i++)for(let k=-1;k<=1;k++){
        const a=(i-10.5)*2.492,b=k*5.93;
        disk(a,b,.245,.087,.235,iron,.189,10);
        // Two narrow bands at water level. The underside of a torus is
        // submerged, so a single strip suffices for each ring.
        for(let q=0;q<2;q++)grid(16,1,(u,v)=>{
          const r=.452+q*.382+.062*v;
          return [a+r*cos(u*tau),.292,b+r*sin(u*tau)];
        },q?'#abd5da':'#e1f2ea');
        const start=vertices.length/3;
        const top=.296+(1-.345*Math.abs(k))*(6.12+8.88*sin(PI*i/21));
        beam([a,.296,b],[a,top,b],.13,'#cdebf0',.049,6);
        // Vertical spray keeps the same phase, count and axis lengths.
        // Use faceted drops instead of hundreds of tiny sphere geometries.
        const spray=(x,y,z,rx,ry,rz,ink)=>{
          const ring=[[x+rx,y,z],[x,y,z+rz],[x-rx,y,z],[x,y,z-rz]];
          const apex=[x,y+ry,z],tip=[x,y-ry,z];
          for(let n=0;n<4;n++){
            const p=ring[n],q=ring[(n+1)%4];
            face([apex,q,p],ink);face([tip,p,q],ink);
          }
        };
        spray(a,top-.211,b,.191,.447,.178,'#f2fcfe');
        for(let j=0;j<6;j++)spray(a+.281*sin(j*3),top*(.63+.358*random()),b+.254*cos(j*3),.076,.197,.06,'#d8edf0');
        water.push([start,vertices.length/3,i*.422+k*.956]);
      }
      contact(0,0,w+.711,d+.694,.632);break;
    }
    case 'pld-doubles-lignes-indeterminees':{
      frame(0,0,.15);
      // Swept rectangular steel sections with continuous bends, rolled about
      // their own axes. Each rests on the paving at a different pair of feet.
      const lines=[
        [[-3.913,.234,-.449],[-4.953,2.852,.347],[-4.46,7.238,1.486],[-1.674,10.96,1.998],[1.886,11.634,1.03],[3.523,9.11,-.303],[1.488,6.73,-1.369],[-2.81,6.337,-1.496],[-4.384,3.218,-.592],[-1.691,.284,1.081],[1.832,1.277,1.467],[4.471,6.113,.213]],
        [[4.913,2.101,-1.34],[3.564,.272,-2.087],[.459,1.735,-2.473],[-1.993,5.586,-1.998],[-2.856,9.889,-.603],[-.834,11.531,-.361],[1.884,9.989,.261],[3.036,5.419,1.976],[1.672,2.794,2.622],[-.216,3.299,1.124],[.817,6.041,-.353],[4.294,5.778,-.987],[5.325,1.77,.329],[4.468,.245,1.343]]
      ];
      for(const pts of lines){
        const curve=new T.CatmullRomCurve3(pts.map(vec)),frames=curve.computeFrenetFrames(164,false);
        // Seat the steel feet on sloping paving. Keep the high arcs fixed
        // and use the same adjusted centerline for contact and rendering.
        const seated=u=>{
          const p=curve.getPointAt(u);
          if(p.y<2.5){
            const t=Math.min(1,(2.5-p.y)/2);
            // A near-vertical cut end has less steel below its center
            // than a horizontal bend. Blend over the last four sections.
            const end=Math.max(0,1-41*Math.min(u,1-u));
            p.y+=Math.min(0,grade(p.x,p.z)+.06-.16*end)*t*t*(3-2*t);
          }
          return p;
        };
        const section=(i,j)=>{
          const a=j*PI/2+.785;
          return seated(i/164).addScaledVector(frames.normals[i],cos(a)*.362)
            .addScaledVector(frames.binormals[i],sin(a)*.358).toArray();
        };
        for(let j=0;j<4;j++)grid(164,1,(u,t)=>section(Math.round(u*164),j+t),['#3e4145','#262c30','#46474a','#262729'][j]);
        for(const n of [0,164])face([0,1,2,3].map(j=>section(n,j)),basalt);
        for(let i=0;i<=80;i++){
          const p=seated(i/80);
          if(p.y<2.622)post(p.x,p.z,.291,p.y+.266,p.y-.271);
        }
      }
      break;
    }
    case 'pld-moretti':{
      // All 672 tubes share a core. The diameters partition its circumference,
      // so the colour changes follow actual curved surfaces all the way up.
      frame(0,0,axis);
      const palette=['#ea3d26','#cd2331','#ee6423','#faa229','#ffd12b','#f0dfa7','#839d45','#329367','#2b7f88',
        '#304b9a','#1071b8','#56b5c6','#633775','#994772','#c67182','#5a474c','#f1ebe1','#90999e','#412e3d'];
      const widths=path(672,(_,j)=>j%67===0?.294:.02+.125*random()**3.25);
      const length=widths.reduce((a,b)=>a+b,0),r=length/tau;
      // Sink the shaft and tube skirts below the downhill rim without
      // moving the level crown or changing the painted tube pattern.
      let skirt=-.11;
      for(let i=0;i<96;i++){
        const [u,,v]=radial(tau*i/96,r,0);
        skirt=Math.min(skirt,grade(u,v)-.06);
      }
      const bottom=Math.min(-.26,skirt);
      disk(0,0,bottom,31.896-bottom,r-.014,iron,r-.014,96);
      let cursor=0;
      post(0,0,r+.086,32);
      for(let j=0;j<672;j++){
        const radius=widths[j]*.496,angle=(cursor+radius)/r;
        const [a,,b]=radial(angle,r,0);
        const col=palette[(~~(j/27)*4+~~(random()*8)+~~(j/5))%19];
        grid(8,1,(u,t)=>[a+radius*sin(tau*u),t?32:skirt,b+radius*cos(tau*u)],col);
        if(widths[j]>.074)face(path(8,t=>[a+radius*sin(tau*t),32,b+radius*cos(tau*t)]),col);
        // Only the ten oversize tubes project beyond the central contact.
        if(radius>.086)post(a,b,radius,32);
        cursor+=widths[j];
      }
      hoop(0,31.981,0,r-.082,.068,iron,PI/2,0,95);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const metallic=!!mirror||id==='pld-oiseau-mecanique'||id==='pld-cheminees'||id==='pld-pouce';
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:metallic?0x87969b:0x38393a,shininess:metallic?74:32});
  const mesh=new T.Mesh(geometry,finish);
  if(mirror){
    // A camera-dependent stylised skyline, confined to the polished sphere.
    const polished=new Float32Array(vertices.length/3);
    polished.fill(1,mirror[0],mirror[1]);geometry.setAttribute('polished',new T.BufferAttribute(polished,1));
    finish.onBeforeCompile=shader=>{
      shader.vertexShader='attribute float polished; varying float vMirror;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nvMirror=polished;');
      shader.fragmentShader='varying float vMirror;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(vMirror>.5){
          vec3 reflected=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float a=atan(reflected.z,reflected.x)*3.5;
          float band=floor(a);
          float h=.12+.67*fract(sin(band*57.01)*1236.73);
          float sky=smoothstep(h-.011,h+.011,reflected.y);
          vec3 blue=mix(vec3(.78,.89,.97),vec3(.17,.46,.82),max(0.,reflected.y));
          vec3 tower=mix(vec3(.085,.149,.19),vec3(.47,.56,.59),fract(a));
          tower+=.13*step(.89,fract(reflected.y*34.));
          vec3 road=vec3(.37,.32,.251)+vec3(.055)*sin(reflected.x*15.);
          vec3 scene=mix(road,mix(tower,blue,sky),smoothstep(-.13,.045,reflected.y));
          outgoingLight=mix(outgoingLight,scene,.84);
        }
        #include <opaque_fragment>
      `);
    };
  }
  if(water){
    // Each jet has its own phase. The rim and mosaic stay fixed, and no
    // per-frame CPU geometry rebuild or timer survives an unloaded cell.
    const phases=new Float32Array(vertices.length/3);
    for(const [lo,hi,t] of water)phases.fill(t+3,lo,hi);
    geometry.setAttribute('jet',new T.BufferAttribute(phases,1));
    const clock={value:0};
    finish.onBeforeCompile=shader=>{
      shader.uniforms.jetTime=clock;
      shader.vertexShader='attribute float jet; uniform float jetTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        if(jet>.01){
          float pulse=.5+.5*sin(jetTime*1.15+jet+.77*sin(jetTime*.73-jet*1.91));
          transformed.y=.296+(transformed.y-.296)*(.167+.833*pulse);
          transformed.x+=.009*transformed.y*sin(jetTime*3.+position.y*.582);
        }
      `);
    };
    mesh.onBeforeRender=()=>{clock.value=performance.now()*.001};
  }
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=!water;mesh.receiveShadow=true;
  parent.add(mesh);
}
