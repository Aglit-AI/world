import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original metric studies from Taipei's descriptions. Local +Z faces the approach.
// Kinetic pieces and water are shown in one phase. All profiles are interpretive.
export function formosa({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,face,grid,block:B,oval:O,beam:L,disk:D,tube:Tub,hoop:H,path}=sculpture(x,z,ground,store,offset);
  const {sin:S,cos:C,PI:P}=Math, tau=P*2, pair=[-1,1];
  const steel=0xb4c3ca,gold=0xe7ae42,bronze=0x685338,black=0x292d34,red=0xce302b,
    white=0xece9db,water=0x83cdda,green=0x49895e,stone=0xa69e93,blue=0x2676ab;
  const ring=(n,f)=>path(n,(u,i)=>f(u*tau,i));
  const ball=(x,y,z,r,c)=>O(x,y,z,r,r,r,c);
  function leaf(a,b,r,c){
    const m=a.map((v,i)=>(v+b[i])/2);
    L(a,m,r*.12,c,r,6);L(m,b,r,c,.008,6);
  }
  function head(x,y,z,r,c){
    O(x,y,z,r*.77,r,r*.88,c);
    O(x,y-r*.13,z+r*.8,r*.18,r*.27,r*.21,c);
    for(const k of pair)O(x+k*r*.72,y,z,r*.13,r*.23,r*.16,c);
  }
  frame(0,0,work.yaw);
  switch(id){
    case 'formosa-hare': {
      D(0,0,0,.13,.44,black);
      ball(0,.69,0,.42,bronze);
      ring(4,a=>Tub([[0,.1,0],[.37*C(a),.38,.37*S(a)],[.42*C(a),.68,.42*S(a)],[.32*C(a),.91,.32*S(a)]],.064,bronze));
      O(.04,2.07,0,.21,.55,.18,bronze,-.23);
      O(.16,2.64,0,.17,.22,.15,bronze);
      O(.29,2.58,.06,.14,.1,.1,bronze);
      ball(-.17,1.76,0,.09,bronze);
      for(const k of pair){O(.11+k*.095,3.05,0,.059,.314,.049,bronze,.23-k*.15);
      Tub([[0,1.87,0],[k*.23,1.62,.15],[k*.12,1.34,-.13],[k*.11,1.1,0],[k*.13,1.09,.2]],.077,bronze);
      Tub([[.09,2.35,0],[k*.35,2.22,.08],[k*.55,2.46,.1]],.054,bronze)}post(0,0,.46,3.35);
      break;
    }
    case 'formosa-love': {
      // Keep the lettering on one local paving course across the coarse hillside.
      const rim=[[-1.88,-.97],[0,-.97],[1.88,-.97],[1.88,0],[1.88,.97],[0,.97],[-1.88,.97],[-1.88,0]];
      const rise=Math.max(0,...rim.map(([u,v])=>grade(u,v)))+.027;
      for(let j=0;j<rim.length;j++){
        const [a,b]=rim[j],[u,v]=rim[(j+1)%rim.length];
        face([[a,grade(a,b)-.08,b],[a,rise-.024,b],[u,rise-.024,v],[u,grade(u,v)-.08,v]],0x857e75);
      }
      B(0,rise-.014,0,3.76,.028,1.94,0xaca8a0);
      const start=vertices.length;
      // The slab serifs form load-bearing joints across both rows.
      function letter(outline){
        const pts=outline.map(([u,v])=>new T.Vector2(u,v));
        const cap=T.ShapeUtils.triangulateShape(pts,[]);
        for(const tri of cap)for(const sign of pair)
          face(tri.map(i=>[...outline[i],sign*.915]),red);
        for(let j=0;j<outline.length;j++){
          const a=outline[j],b=outline[(j+1)%outline.length];
          face([[...a,-.915],[...a,.915],[...b,.915],[...b,-.915]],0x226086);
        }
      }
      letter([[-1.83,1.83],[-.02,1.83],[-.02,2.602],[-.315,2.602],[-.39,2.124],
        [-.956,2.124],[-.956,3.365],[-.714,3.365],[-.714,3.66],[-1.83,3.66],
        [-1.83,3.365],[-1.595,3.365],[-1.595,2.124],[-1.83,2.124]]);
      letter([[-1.83,1.83],[-.87,1.83],[-.87,1.545],[-1.034,1.545],
        [-.674,.469],[-.326,1.545],[-.538,1.545],[-.538,1.83],[0,1.83],[0,1.545],
        [-.068,1.545],[-.604,0],[-1.089,0],[-1.64,1.545],[-1.83,1.545]]);
      letter([[.018,0],[1.83,0],[1.83,.671],[1.562,.671],[1.49,.29],[.868,.29],
        [.868,.79],[1.29,.79],[1.29,1.071],[.868,1.071],[.868,1.54],[1.49,1.54],
        [1.564,1.179],[1.83,1.179],[1.83,1.83],[.018,1.83],[.018,1.54],[.221,1.54],
        [.221,.29],[.018,.29]]);
      for(let j=0;j<48;j++){
        const f=(i,inside,z)=>{
          const a=tau*i/48,u=C(a),v=S(a);
          return inside?[.915+.31*u+.326*v,2.745-.147*u+.692*v,z]:
            [.915+.915*u,2.745+.915*v,z];
        };
        for(const k of pair)face([f(j,0,k*.915),f(j,1,k*.915),f(j+1,1,k*.915),f(j+1,0,k*.915)],red);
        for(const s of [0,1])face([f(j,s,-.915),f(j,s,.915),f(j+1,s,.915),f(j+1,s,-.915)],0x226086);
      }
      for(let i=start+1;i<vertices.length;i+=3)vertices[i]+=rise;
      contact(0,0,3.76,1.94,3.66+rise);
      break;
    }
    case 'formosa-moon': {
      for(let i=0;i<14;i++){const t=i/14;
      O(-1.22*t,.08+t*1.38,0,4.5-3.95*t,.14,3-2.42*t,i%2?0x596067:0x67747b,0,0,17)}ball(-1.22,1.9,0,.45,black);
      ring(16,a=>Tub([[-1.22+.48*C(a),1.52,.48*S(a)],[-.7+2.63*C(a),.9,1.84*S(a)],[4.44*C(a),.16,2.97*S(a)]],.024,water));
      // Follow the 9 × 6 m oval without blocking the open corners.
      for(let i=-7;i<=7;i++){
        const edge=Math.max(0,Math.abs(i)-.5)/7.5;
        contact(i*.6,0,.602,6*Math.sqrt(1-edge*edge),1.51);
      }
      post(-1.22,0,.46,2.35);
      break;
    }
    case 'formosa-dragons': {
      // Fit the 15 m run along the frontage. The registered point lies
      // on the south lip, clear of the Taipei 101 wall behind it.
      frame(0,-3.35,0);
      O(0,.07,0,7.5,.12,3.75,black,0,0,40);
      grid(40,1,(u,v)=>{
        const a=7.5*C(tau*u),b=3.75*S(tau*u);
        return [a,v?.07:Math.min(-.05,grade(a,b)-.025),b];
      },black);
      for(const k of pair)for(let i=0;i<100;i++){const t=i/99,a=k*(1.2+5.7*t),b=k*2.05*S(t*6);
      L([a,.13,b],[a,.42+(1-t)*(1.4+.7*C(t*16)),b],.052,i%4?water:white,.014,5)}ring(25,(a,i)=>L([C(a),.15,S(a)],[.5*C(a),3.25+.35*S(a*3),.5*S(a)],.096,i%3?0xabe5ef:gold,.041,7));
      // Narrow the walkable plinth toward each end of the ellipse.
      for(let i=-7;i<=7;i++)contact(i,0,1,7.5*Math.sqrt(1-(i/7.5)**2),.19);
      break;
    }
    case 'formosa-heavens': {
      ring(8,(a,i)=>{const x=3*C(a),z=3*S(a);
      // Keep the eight dome profiles intact and close exposed rims on the slope.
      grid(22,9,(u,v)=>{
        const t=Math.max(0,(v*9-1)/8)*P/2,r=.98*C(t);
        const px=x+r*C(u*tau),pz=z+r*S(u*tau);
        return [px,v?S(t):Math.min(0,grade(px,pz))-.02,pz];
      },i%2?0xc69484:0xb9887b);
      post(x,z,.98,1)});
      break;
    }
    case 'formosa-wise-fish': {
      D(0,0,0,1.05,1.18,blue);
      ring(32,(a,i)=>{for(let j=0;j<4;j++)B(1.18*S(a),.13+j*.26,1.18*C(a),.22,.24,.05,[blue,water,0x205663][(i+j)%3],a)});
      D(0,0,1,.47,.48,steel,1.04);
      D(0,0,1.47,.04,1,water);
      Tub([[0,1.48,0],[-.29,2.21,0],[.25,3,0],[0,3.8,0]],.19,steel);
      O(.17,4.04,0,.58,1.1,.4,bronze,-.59);
      for(const k of pair){leaf([-.36,3.37,0],[-1.25,3.3+k*.56,0],.24,bronze);
      ball(.68,4.51,.31*k,.082,gold);
      leaf([.3,4,k*.3],[-.32,3.81,k*.88],.2,bronze)}

      // The tiled drum and high fish project beyond the narrow titanium support.
      post(0,0,1.211,1.52);
      post(0,0,.47,2.72,1.52);
      post(0,0,1.255,5.01,2.72);
      break;
    }
    case 'formosa-genes': {
      for(const k of pair){const h=k>0?3.8:2.5,r=h*.12,x=k*.72;
      B(x,.12,0,2*r+.16,.24,2*r+.16,black);
      const f=(t,s)=>[x+s*r*C(t*9),.24+t*(h-.3),s*.13*S(t*9)];
      for(const s of pair)Tub(path(33,u=>f(u*33/32,s)),.055,steel);
      for(let j=1;j<21;j++)L(f(j/21,1),f(j/21,-1),.023,j%3?gold:white);
      post(x,0,r+.1,h)};
      break;
    }
    case 'formosa-sun-flight': {
      D(0,0,0,5.12,.12,steel,.07);
      for(const [y,r,c,n] of [[2.04,1.13,green,10],[3.65,.68,red,5],[5.02,.98,gold,12]]){L([0,y,0],[0,y,.43],.1,steel);
      ring(n,a=>O(.58*r*C(a),y+.58*r*S(a),.42,.42*r,.125*r,.06,c,a+.2,.25,9));
      ball(0,y,.47,.19,c===red?white:red)}post(0,0,.33,5.2);
      break;
    }
    case 'formosa-spinning-wind': {
      D(0,0,0,.32,.84,black);
      D(0,0,.32,6.49,.092,steel,.055);
      Tub(path(80,u=>[(1-u)*C(u*26),.33+u*6.49,(1-u)*S(u*26)]),.055,steel,false,6,140);
      L([-2.66,6.8,0],[2.66,6.8,0],.058,black);
      for(const s of pair){O(s*2.41,6.8,0,.34,.19,.17,steel);
      L([0,6.14,0],[2*s,6.8,0],.021,steel)}post(0,0,1,7);
      break;
    }
    case 'formosa-memo': {
      for(let i=0;i<7;i++){const x=(i-3)*.7,z=.23*S(i*2);
      for(let j=0;j<11;j++)D(x,z,j*.2,.198,.232,[0x843935,0xc27c43,0xc5b387,0x628568,0x384754,0xe9ddad,0x976453][(j+i*i+j*i)%7],.232,16);
      post(x,z,.24,2.2)};
      break;
    }
    case 'formosa-soar': {
      D(0,0,0,.32,.63,bronze);
      D(0,0,.32,1.4,.36,bronze,.28);
      head(0,2,0,.69,bronze);
      for(const k of pair){H(.49*k,2,0,.22,.048,gold,0,P/2);
      for(let i=0;i<7;i++)leaf([.44*k,2,.08-i*.045],[k*(.87-.035*i),3.2-i*.11,-.55+i*.14],.074,gold)}post(0,0,.68,3.2);
      break;
    }
    case 'formosa-openness': {
      for(const k of pair){Tub([[k*.74,0,.4*k],[k*.39,1.6,0],[k*.78,3.48,-.2*k],[0,3.84,0]],.128,steel,false,4,12);
      B(k*.55,1.1,-.1,.25,2.19,.24,black,0,-k*.24);
      L([k*.75,3.48,0],[k*.31,2.55,.57],.13,steel,.06,4)}H(0,4.29,0,.398,.11,steel,.25,.3);
      // The legs stand at opposite depths. Keep the projecting arms above walkers.
      for(const k of pair)contact(k*.55,k*.15,.78,.76,2.22);
      contact(0,.14,1.88,.98,4.8,0,2.18);
      break;
    }
    case 'formosa-sublimation': {
      O(0,.38,0,.54,.38,.89,black,.03,.09,25);
      O(-.12,.81,-.32,.38,.74,.48,0x333539,.21,.28,26);
      O(-.23,1.39,-.19,.24,.21,.3,black);
      Tub([[.35,.41,.59],[.41,.68,.17],[.25,1.14,-.14],[-.14,1.36,-.27]],.117,black);
      contact(0,0,1.04,1.7,1.58);
      break;
    }
    case 'formosa-uplift': {
      for(const k of pair){B(k*1.12,.24,0,.73,.48,4.87,black,k*.5);
      contact(k*1.12,0,.73,4.87,.48,k*.5)}for(let i=0;i<9;i++)Tub(path(21,t=>[(t-.47)*4,.49+1.92*S(t*P)+.11*C(t*12+i*.3),i*.09-1.24+.28*C(t*8)]),.037,i%3?steel:bronze);
      O(.32,.19,1.45,.29,.19,.43,bronze);
      Tub([[.32,.18,1.1],[.68,.08,.55],[-.22,.08,.34],[0,.32,-1]],.026,bronze);
      post(.32,1.45,.32,.39);
      contact(0,-.9,3.5,.68,2.56);
      break;
    }
    case 'formosa-vitality': {
      Tub([[-.51,.43,0],[-.98,2,-.52],[-.55,4.13,-.48],[.44,5.57,-.61]],.422,stone,false,11,25);
      O(.09,.62,.74,.54,.68,.5,white,-.47);
      O(.86,1.81,-.03,.55,1.96,.71,0xbba88e,-.21);
      O(-.11,.29,-.31,1.34,.3,.84,stone);
      // Keep the approach clear beside the seed and follow the high stone's bend.
      post(.09,.74,.58,1.28);
      contact(.86,-.03,1.38,1.44,3.73);
      contact(-.11,-.31,2.68,1.68,.59);
      contact(-.75,-.27,1.32,1.38,3.65);
      contact(-.38,-.5,1.54,.96,4.85,3.65);
      contact(.13,-.56,1.34,.96,5.81,4.85);
      break;
    }
    case 'formosa-earth': {
      grid(36,24,(u,v)=>{const r=.18+.42*S(v*2.04);
      return [r*C(tau*u),v*3.39+.11*S(v*P/2)*C(tau*u),r*.55*S(tau*u)]},stone);
      O(0,3.35,0,.563,.12,.31,stone,.19);
      for(let i=-3;i<=3;i++)Tub(path(16,t=>[i*(.036+t*.11),t*3.5,.12+.21*S(t*2)-.013*i*i]),.016,0x827f7b);
      contact(0,0,1.2,.70,3.51);
      break;
    }
    case 'formosa-rising': {
      O(0,.42,0,.34,.43,.34,bronze);
      D(0,0,.39,4,.089,bronze,.027);
      Tub(path(72,t=>[.32*C(13*t),.21+4.02*t,.32*S(13*t)]),.06,bronze);
      for(const k of pair)Tub([[0,3.17,0],[k*.31,3.19,0],[k*.31,3.74,0],[0,3.75,0]],.058,bronze,false,7,20);
      post(0,0,.4,4.4);
      break;
    }
    case 'formosa-daan-flower': {
      B(0,2.25,0,.16,4.5,.21,green);
      for(const k of pair){leaf([0,1.8,0],[k*.86,3,.04],.14,green);
      L([k*.086,.5,.12],[k*.086,4.5,.12],.021,steel)}ring(12,(a,i)=>{O(.79*C(a),4.51+.79*S(a),0,.5,.175,.072,[red,gold,0xec6c35][i%3],a);
      L([0,4.51,.083],[.59*C(a),4.51+.59*S(a),.083],.019,steel)});
      O(0,4.51,.085,.32,.32,.066,gold);
      H(0,.84,.15,.29,.043,steel);
      post(0,0,.33,4.5);
      break;
    }
    case 'formosa-oasis': {
      D(0,0,0,.18,.65,steel);
      ring(15,(a,i)=>{const f=(r,y)=>[r*C(a+y*.23),y,r*S(a+y*.23)];
      Tub([f(.51,.14),f(.54,1.55),f(.46,2.12),f(.19,2.65),f(.19,3.38+.07*C(a))],.055,[steel,green,water,blue,gold][i%5],false,4,20)});
      post(0,0,.63,3.5);
      break;
    }
    case 'formosa-fragrance': {
      D(0,0,0,2.23,.09,steel,.05);
      D(0,0,2.13,.13,.15,black);
      O(0,2.39,0,.48,.2,.2,white,.18);
      ball(.39,2.57,0,.18,white);
      L([.52,2.57,0],[.72,2.54,0],.074,gold,.006);
      leaf([.66,2.54,0],[.89,2.33,0],.063,green);
      for(const k of pair){ball(.46,2.61,k*.14,.028,black);
      for(let i=0;i<6;i++)leaf([.18-i*.05,2.39,0],[-.15-i*.13,3-i*.085,k*.51],.08,white)}post(0,0,.26,2.3);
      break;
    }
    case 'formosa-nurture': {
      for(const s of [1,.51]){const x=s===1?0:-.38,z=s===1?0:.53;
      O(x,1.48*s,z,1.52*s,.63*s,.55*s,bronze);
      L([x+s,1.47*s,z],[x+1.53*s,2.34*s,z],.45*s,bronze,.23*s);
      O(x+1.81*s,2.34*s,z,.51*s,.32*s,.27*s,bronze,-.45);
      for(const k of pair){O(x+1.57*s,2.52*s,z+k*.33*s,.19*s,.082*s,.16*s,bronze);
      ball(x+1.92*s,2.42*s,z+k*.22*s,.04*s,black);
      for(const j of pair)L([x+j*s,1.47*s,z+k*.28*s],[x+j*s*1.19,.04,z+k*.32*s],.21*s,bronze,.085*s)}}contact(0,0,3.5,1.5,2.5);
      break;
    }
    case 'formosa-gourd': {
      D(0,0,0,.23,.87,black);
      for(let i=0;i<26;i++){const t=i/26,r=.18+.7*Math.abs(S(t*5.88))*(1-.29*t);
      D(0,0,.22+i*.158,.156,r,[0xaa5134,0xd09956,0xbd6841,0x607e76][i%4],.18+.7*Math.abs(S((t+.038)*5.88))*(1-.29*t),24)}Tub([[0,4.29,0],[.1,4.66,0],[.41,4.74,0]],.078,bronze);
      post(0,0,.89,4.82);
      break;
    }
    case 'formosa-care': {
      D(0,0,0,1.15,.53,stone,.45,7);
      for(const k of pair){const y=k>0?2.77:2.37;
      L([.09*k,1.14,0],[k*.27,y-.24,0],.15,bronze,.11);
      O(k*.26,y,0,.217,.38,.1,0xb5714b,.21*k);
      for(let i=-2;i<3;i++){const x=k*.24+i*.082;
      Tub([[x,y+.09,0],[x-.065*k,y+.39-.04*i*i,.04],[x-.12*k,y+(k>0?.56:.27)-.043*i*i,k>0?.08:.28]],.042,0xb5714b)}}post(0,0,.54,3.37);
      break;
    }
    case 'formosa-birdman': {
      B(0,2.5,0,.4,5,.4,stone);
      D(0,0,5,.19,.31,black);
      O(0,6,0,.4,.88,.46,bronze);
      O(0,6,.4,.31,.61,.087,steel);
      ball(0,6.91,0,.35,bronze);
      Tub([[0,6.96,.23],[0,6.9,.61],[0,6.69,.68]],.09,gold);
      for(const k of pair){ball(k*.24,6.97,.23,.048,black);
      for(let i=0;i<8;i++)leaf([.25*k,6.45-i*.09,0],[k*(1.25-.045*i),7.5-.19*i,-.35],.126,bronze)}post(0,0,.32,5.3);
      break;
    }
    case 'formosa-angels': {
      for(let i=-1;i<=1;i++){const x=i*1.61,y=1.33+.1*i;
      head(x,y,0,.31,bronze);
      O(x,.84,0,.34,.44,.28,bronze);
      for(const k of pair){L([x+.13*k,.57,0],[x+.2*k,.03,.08],.129,bronze,.087);
      Tub([[x+.18*k,1,0],[x+.37*k,.91,.14],[x+.56*k,1.17+i*k*.34,.15]],.09,bronze)}post(x,0,.49,1.73)}ring(22,a=>{const x=2.28*C(a),z=.73*S(a);
      O(x,.07,z,.1,.064,.056,white,0,0,7);
      O(x+.073,.135,z,.039,.04,.04,white,0,0,7)});
      break;
    }
    case 'formosa-egrets': {
      for(let i=-3;i<=3;i++){const x=1.44*i,y=1.51+.24*S(i*2),r=i===0?.825:i>0?.69:.65;
      for(const k of pair){const u=x+k*r;
      face([[x,y,0],[x+k*r*.46,y+.32,0],[u,y+.23*k,.03],[x+k*r*.59,y+.16,.025],[x,y-.12,0]],steel);
      face([[x,y,0],[x+k*r*.28,y-.22,.03],[x,y-.11,.09]],white)}Tub([[x,y,0],[x,y+.17,.12],[x+.19,y+.18,.19]],.025,steel);
      L([x,0,0],[x,y,0],.019,steel)}contact(0,0,10,.2,1.93);
      break;
    }
    case 'formosa-brush': {
      D(0,0,0,1.13,.026,black,.147);
      D(0,0,1.13,4.99,.15,steel,.11);
      for(let i=0;i<32;i++)D(0,0,1.18+i*.15,.14,.155-i*.0012,[gold,0x936037,0xb87d39,bronze][i%4]);
      H(0,6.23,0,.13,.035,bronze);
      ring(12,a=>L([.02*C(a),.05,.02*S(a)],[.15*C(a),1.11,.15*S(a)],.008,stone));
      post(0,0,.2,6.4);
      break;
    }
    case 'formosa-peace': {
      D(0,0,0,.64,1.65,stone,1.14,12);
      D(0,0,.64,3.91,.09,steel);
      for(const k of pair){const f=t=>[k*(.27+.76*S(t*P)),.64+3.74*t,.37*k*C(t*P)];
      Tub(path(24,f),.082,steel);
      for(let i=1;i<14;i++){const [x,y,z]=f(i/15);
      leaf([x,y,z],[x+.31*k,y+.39,z+.13],.082,steel)}for(let i=0;i<10;i++)leaf([0,4.35,0],[k*(1.64-i*.085),5.85-i*.138,k*.51],.102,steel)}post(0,0,1.6,.64);
      post(0,0,1.1,4.4);
      break;
    }
    case 'formosa-heart-hill': {
      for(const k of pair){const c=k>0?0x73aa99:0xf2b696;
      O(k*.88,1.06,0,.84,1.16,.95,c,-k*.18);
      O(k*.67,2,0,.39,.85,.56,c,k*.43);
      Tub([[k*1.1,1.03,.62],[k*.58,1.77,.78],[k*.29,1.85,.76],[0,1.55,.76]],.176,c);
      for(const j of pair)ball(k*.96+j*.15,1.27,.9,.046,black);
      O(k*2.12,.24,0,.88,.25,.69,c);
      post(k*.87,0,.88,2.77);
      post(k*2.12,0,.75,.49)};
      break;
    }
    case 'formosa-oak': {
      D(0,0,0,2.51,.42,bronze,.21);
      for(let i=-3;i<=3;i++){const x=i*.55,y=2.51-.097*i*i;
      Tub([[0,.58,0],[.48*x,1.48,0],[x,y,0]],.112,bronze);
      H(x,y,0,.31,.061,green);
      O(x,y,0,.288,.288,.05,[gold,blue,red,water][i+3&3]);
      L([x-.15,y, .07],[x+.15,y,.07],.023,white)}O(0,3,.13,.49,.51,.35,bronze);
      ball(.18,3.51,.16,.273,black);
      L([.31,3.49,.31],[.56,3.38,.46],.105,gold,.012);
      ball(.34,3.56,.35,.044,gold);
      for(const k of pair)for(let i=0;i<6;i++)leaf([0,3.18,0],[k*(1.42-.1*i),3.41-.18*i,-.13],.12,bronze);
      post(0,0,.53,3);
      contact(0,0,3.7,.54,2.6);
      break;
    }
    case 'formosa-idea': {
      // Extend the plinth downhill while keeping the crank and deck level.
      const foot=Math.min(0,grade(-1.6,-.65),grade(1.6,-.65),
        grade(-1.6,.65),grade(1.6,.65))-.02;
      B(0,(.5+foot)/2,0,3.2,.5-foot,1.3,bronze);
      D(0,0,.5,2.84,.153,bronze);
      for(let i=0;i<6;i++)D(0,0,3.24+i*.087,.068,.33,steel);
      ring(16,a=>{const f=(y,r)=>[r*C(a),y,r*S(a)];
      Tub([f(3.73,.29),f(4.24,.62),f(4.81,.61),f(5.23,.24),f(5.27,.01)],.029,gold)});
      Tub([[-.18,3.72,0],[-.18,4.52,0],[0,4.36,0],[.18,4.52,0],[.18,3.72,0]],.044,white);
      H(.98,.91,0,.36,.068,black);
      L([.98,.92,0],[1.27,1.11,0],.054,steel);
      L([1.27,1.11,0],[1.27,1.11,.47],.06,bronze);
      contact(0,0,3.2,1.3,.5);
      post(0,0,.3,3.7);
      post(.98,0,.4,1.3);
      break;
    }
    case 'formosa-gate': {
      for(let i=0;i<9;i++){const z=i*1.08-4.32,w=2.63+.27*C(i*.79),h=7.67-.83*S(i*P/8);
      for(const k of pair){
      // Seat each post on the downhill edge without tilting the lintel.
      const a=k*w,foot=Math.min(0,grade(a-.21,z-.27),grade(a+.21,z-.27),
        grade(a-.21,z+.27),grade(a+.21,z+.27))-.02;
      B(a,(h+foot)/2,z,.42,h-foot,.54,0x484745);
      contact(k*w,z,.42,.54,h);
      B(k*w,h*.47,z+.28,.095,h*.84,.023,steel)}B(0,h,z,w*2+.42,.54,.54,0x5e5854);
      contact(0,z,w*2,.54,h+.27,0,h-.27)};
      break;
    }
    case 'formosa-floating': {
      O(0,.17,0,2.29,.18,1.06,0xacc4c5);
      for(let i=-2;i<=2;i++){const x=i*.82,h=2.95-.42*Math.abs(i);
      Tub([[x*.24,.17,0],[x*.66,h*.45,.2*S(i)],[x,h-.58,0]],.099,white);
      ring(5,a=>O(x+.23*C(a),h-.46,.24*S(a),.14,.43,.12,white,-.58*C(a),.61*S(a),9))}contact(0,0,4.4,2.09,1.89);
      break;
    }
    case 'formosa-eddy': {
      // Seat the level marble foot below the downhill corner.
      const bottom=Math.min(0,...pair.flatMap(i=>pair.map(j=>grade(i*.25,j*.1))))-.003;
      B(0,(.14+bottom)/2,0,.5,.14-bottom,.2,white);
      // Close both end rings of each solid curl using the existing tube vertices.
      function curl(points,r,ink,n,segments){
        const first=vertices.length/3,last=first+segments*(n+1);
        Tub(points,r,ink,false,n,segments);
        for(let j=1;j<n-1;j++){
          indices.push(first,first+j,first+j+1,last,last+j+1,last+j);
        }
      }
      curl([[-.11,.11,0],[.14,.63,0],[-.14,1.13,0],[0,1.48,0],[.166,1.28,0],[.05,1.13,0]],.081,white,12,42);
      curl([[.14,.11,0],[-.14,.59,0],[.05,.97,0]],.069,0xdad8ca,7,6);
      contact(0,0,.502,.22,1.55);
      break;
    }
    case 'formosa-water-dance': {
      for(const k of pair){const h=k>0?1.6:1.25,w=k>0?.29:.57;
      grid(24,25,(u,v)=>[.76*k+.27*S(5*v+k)+w*C(tau*u)*(.95-.72*v),v*h,.25*S(tau*u)*(1-v*v)],k>0?white:0xd1a099);
      O(.76*k+.27*S(5+k),h-.035,0,.25*w,.039,.04,white);
      post(.75*k,0,w+.15,h)};
      break;
    }
    case 'formosa-grove': {
      for(const [x,z,w,h,d] of [[-2.9,0,2.1,1.1,.9],[-.9,-.5,1.75,2.2,.75],[1.05,-.6,1.9,1.2,.6],[2.6,.5,2.5,.7,.7],[-.21,.81,.8,.4,.5]]){
        const start=vertices.length/3, first=indices.length;
        grid(21,16,(u,v)=>[x+w*.5*C(u*tau)*C(v*P/2)+.17*S(4*v),h*S(v*P/2),z+d*.5*S(tau*u)*C(v*P/2)],white);
        // Share the meridian and apex so each stone has continuous normals.
        const weld=i=>start+((i-start)%17===16?16:(i-start)%(21*17));
        const shell=indices.splice(first);
        for(let i=0;i<shell.length;i+=3){
          const a=weld(shell[i]),b=weld(shell[i+1]),c=weld(shell[i+2]);
          if(a!==b&&b!==c&&a!==c)indices.push(a,c,b);
        }
        contact(x,z,w,d,h);
      }
      break;
    }
    case 'formosa-wave': {
      for(let i=0;i<33;i++){B(i-16,.9,0,.975,1.8,.12,0xaac8ca);
      B(i-16,.09,0,.996,.18,.3,steel)}for(let i=0;i<6;i++)Tub(path(84,u=>[33.32*u-16.45,.9+.58*S(28*u+.26*i)+.064*i-.16,.08]),.019,i%2?blue:0x4aa8ce,false,5,92);
      contact(0,0,33,.3,1.8);
      break;
    }
    case 'formosa-mist': {
      // Five poles in Taipower's south plaza. Spacing and nozzle layout estimated.
      const poles=[[-1.54,-.42,4.03],[-.78,.84,4.52],[0,-.91,4.86],[.74,.72,3.91],[1.52,-.36,4.34]];
      for(const [x,z,h] of poles){
        const y=grade(x,z);
        D(x,z,y-.06,h+.15,.115,steel,.073);
        post(x,z,.116,y+h+.09);
      }
      poles.forEach(([x,z,h],i)=>{
        const y=grade(x,z)+h;
        for(const side of i===1||i===3?pair:[1]){
          const b=z+side*.23,u=y-(side<0?.58:0);
          Tub([[x,u-.64,z],[x,u-.24,z+side*.07],[x,u,b]],.045,steel);
          L([x-.48,u,b],[x+.48,u,b],.041,steel);
          contact(x,b,.97,.09,u+.045,0,u-.045);
          post(x,z,.28,u+.045,u-.68);
          for(const k of pair){
            const a=x+k*.37;
            L([a,u,b],[a,u+.29,b],.074,white);
            post(a,b,.075,u+.29,u);
            for(let j=0;j<5;j++)O(a+.14*S(j*4),u+.31+.18*S(j),b+.14*C(j),.017,.047,.016,water,0,0,6);
          }
        }
      });
      break;
    }
    case 'formosa-mirror': {
      for(let i=0;i<18;i++){const a=i*tau/18,f=(t,h)=>[1.36*C(t+h*.36),h*(4.67+.41*C(t)),1.11*S(t+h*.36)];
      face([f(a,0),f(a,1),f(a+tau/18,1),f(a+tau/18,0)],[0x899da9,0xcfdde0,0x9badb2,0x65767e][i%4]);
      face([f(a,1),[0,4.67,0],f(a+tau/18,1)],steel)}post(0,0,1.31,5.08);
      break;
    }
    case 'formosa-flow': {
      for(const k of pair){for(let j=0;j<32;j++){const a=P*(j+.5)/32,x=k*(6.27+7.48*C(a)),z=k*8.89*S(a),t=-Math.atan2(k*8.89*C(a),-k*7.48*S(a));
      B(x,4.16,z,.89,.68,1.04,0x9c4f32,t);
      if(j%4===0){B(x,1.92,z,.16,3.84,.96,0x84422e,t);
      contact(x,z,.16,.96,3.84,t)}contact(x,z,.89,1.04,4.5,t,3.82)}};
      break;
    }
    case 'formosa-frogs': {
      B(0,.58,0,.56,1.16,.3,0x995535);
      for(let j=0;j<7;j++){const x=.15*S(j*3.81),y=.14+j*.17,z=.17*C(j*P);
      O(x,y,z,.091,.077,.059,green);
      for(const k of pair){ball(x+.038*k,y+.064,z,.029,gold);
      O(x+k*.083,y-.04,z,.044,.071,.031,green,k*.48)}}post(0,0,.32,1.29);
      break;
    }
    case 'formosa-guardian': {
      B(0,.41,0,2.74,.82,3.51,stone);
      D(0,0,.82,2.56,1.25,black,.88,6);
      O(0,4.21,0,1,1.13,.89,bronze);
      O(0,3.94,.83,.57,.39,.31,bronze);
      ring(16,a=>ball(1.03*C(a),4.54+1.12*S(a),.17,.243,bronze));
      for(const k of pair){ball(k*.39,4.56,.79,.14,gold);
      Tub(path(30,t=>[k*(.58+.64*t*C(t*10)),2+.74*t*S(t*10),1.23]),.109,bronze)}O(0,4.18,1.11,.29,.16,.12,black);
      contact(0,0,2.74,3.52,.82);
      post(0,0,1.25,5.5);
      break;
    }
    case 'formosa-dance': {
      const butter=0xf5da86;
      O(0,1.89,0,.42,.83,.37,butter,-.43);
      head(.45,2.81,0,.37,butter);
      for(const k of pair){Tub([[.21,2.26,0],[k*.81,2.44,.19],[1.26*k,2.78+k*.63,.02]],.155,butter);
      ball(1.26*k,2.78+k*.63,.02,.192,butter)}Tub([[-.21,1.52,0],[-.51,.91,0],[-.36,.17,0]],.204,butter);
      Tub([[-.13,1.5,0],[.61,1.24,.09],[1.19,1.76,.23]],.18,butter);
      O(-.45,.13,.13,.39,.135,.32,butter);
      post(-.38,0,.48,2.1);
      contact(.51,0,1.7,.6,1.91,0,1);
      break;
    }
    case 'formosa-rest': {
      for(let i=0;i<6;i++)B(0,.416,(i-2.5)*.083,2.3,.061,.072,i===3?white:red);
      for(const k of pair)for(let i=0;i<6;i++){const x=-1.11+i*.37,z=k*.2;
      L([x,0,z],[x+.37,.39,z],.023,red);
      L([x,.39,z],[x+.37,0,z],.022,white);
      L([x,0,z],[x+.37,0,z],.027,red)}contact(0,0,2.3,.5,.45);
      break;
    }
    case 'formosa-jonah': {
      for(let i=0;i<39;i++){const t=i/39,x=-2.89+t*5.28,r=.11+.85*S(P*t)**.7*(1.24-t);
      for(let j=-4;j<=4;j++)B(x,.016,j*r/4,.127,.032,.234*r,[0x194b69,blue,water,0x588d97][(i+j+4)%4])}for(const k of pair)O(2.48,.026,k*.39,.32,.022,.64,blue,0,0,14);
      ball(-2.31,.047,.38,.066,black);
      for(const k of pair)face([[-.8,.04,k*.12],[.25,.75,0],[.08,.36,k*.085],[.41,.04,k*.12]],water);
      contact(-.18,0,1.19,.27,.75);
      break;
    }
    case 'formosa-rain': {
      O(0,.15,0,1.73,.152,1.03,white);
      for(let i=0;i<5;i++){const y=.43+i*.46;
      O(0,y,0,.219,.279,.21,white);
      L([0,y,0],[0,y+.43,0],.205,white,.035)}ring(14,(a,i)=>{const r=1+.33*C(a*2);
      Tub([[0,.17,0],[.61*r*C(a),.25,.51*S(a)],[r*C(a),.53+.17*S(3*a),.82*S(a)]],.093,white);
      ball(r*C(a),.54+.17*S(3*a),.82*S(a),.11,white)});
      contact(0,0,3.3,1.92,.48);
      post(0,0,.28,2.7);
      break;
    }
    case 'formosa-road': {
      const curve=(t,v)=>[-5.62+11.1*t+.26*C(t*11)*v,.58+.43*S(t*13)+1.31*t*t+.11*v,1.54*S(t*8)+v*.47];
      grid(70,5,(u,v)=>curve(u,v*2-1),steel);
      for(const k of pair)Tub(path(61,t=>curve(t*61/60,k)),.05,white);
      for(let i=0;i<15;i++){const t=i/15,[x,y,z]=curve(t,0);
      L([x,y+.025,z],curve(t+.029,0),.027,gold);
      O(x,y*.46,z,.36,y*.51,.41,stone,0,0,8);
      post(x,z,.49,y+.1)}H(4.82,1.39,1.24,.68,.076,steel);
      break;
    }
    case 'formosa-giant': {
      D(0,0,0,.32,.47,gold);
      D(0,0,.32,3.8,.23,gold,.26);
      D(0,0,4.12,5.6,.26,gold,.55);
      D(0,0,9.72,3.05,.55,gold);
      O(0,12.77,0,.55,.23,.55,gold);
      post(0,0,.47,13);
      for(let i=0;i<5;i++){const r=[.3,.5,.75,1,1.25][i],x=[-4.2,-3,-1.46,1.46,3.91][i],z=i%2?1.46:-.71;
      ball(x,r,z,r,white);
      for(const k of pair)Tub(path(20,t=>[x+k*r*.43,r+.91*r*C(t*tau),z+.91*r*S(t*tau)]),.014,red,true,4,24);
      post(x,z,r,r*2)};
      break;
    }
    case 'formosa-pyramid': {
      for(let i=0;i<18;i++){const w=11.7-i*.65,y=.31*i;
      B(0,y+.155,0,w,.31,w,i%3===0?0xd4caba:stone);
      contact(0,0,w,w,y+.31);
      for(const k of pair){B(0,y+.21,k*w*.5,w*.27,.13,.019,bronze);
      B(k*w*.5,y+.21,0,.019,.13,w*.27,bronze)}}O(0,5.7,0,.26,.15,.26,bronze);
      break;
    }
    case 'formosa-caterpilly': {
      B(0,.62,0,14,.12,1.36,steel);
      contact(0,0,14,1.36,.68);
      for(let i=0;i<16;i++){const x=i*.86-6.55,c=[green,gold,0x95b844,0xe47a40][i%4];
      H(x,1.6,0,.98,.094,c,0,P/2,21);
      for(const k of pair){Tub([[x,1.36,k*.91],[x+.21,.54,k*.97],[x+.31,grade(x+.31,k*1.06)-.045,k*1.06]],.072,steel,false,5,6);
      post(x,.96*k,.14,2.14)}}O(6.56,1.59,0,.81,.98,.99,green);
      for(const k of pair){ball(7.21,1.91,k*.44,.18,white);
      ball(7.36,1.94,k*.44,.084,black);
      L([6.64,2.1,.31*k],[6.86,2.69,.68*k],.034,steel);
      ball(6.86,2.69,.68*k,.081,red)}post(6.58,0,.9,2.56);
      break;
    }
    default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.46,metalness:.32});
  reliefFinish(mat);
  const mesh=new T.Mesh(g,mat);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
