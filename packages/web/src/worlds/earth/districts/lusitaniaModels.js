import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Local +Z is the display face. Dimensions in metres, details interpreted
// from the municipal descriptions. Shared parts are cast in a single mesh.
export function lusitania({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,indices,rgb,frame,grade,block:b,beam:l,oval:o,face,grid,disk:d,tube:t,hoop:h,post,contact}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math, tau=2*PI, pair=[-1,1], yaw=work.yaw;
  const B=0x43685e,D=0x243e39,G=0x789687,W=0xeee6d6,S=0xb8afa2,K=0x28282c,R=0xa74a30,A=0xc79957,F=0x60696d;
  const set=(a=0,c=0,r=0)=>frame(a*cos(yaw)+c*sin(yaw),c*cos(yaw)-a*sin(yaw),yaw+r);
  const ball=(a,y,c,r,m)=>o(a,y,c,r,r,r,m,0,0,8);
  const loop=(n,fn)=>{for(let i=0;i<n;i++)fn(tau*i/n,i)};
  function slab(w,y,q,m=S){b(0,y/2,0,w,y,q,m);contact(0,0,w,q,y)}
  function arc(a,y,c,r,start,end,m,s){
    t(Array.from({length:17},(_,i)=>[a+r*cos(start+(end-start)*i/16),y+r*sin(start+(end-start)*i/16),c]),s,m);
  }
  set();
  switch(id){
    case 'lusitania-horas':{
      set();
      for(const angle of [0,PI/2]){
        frame(-3.5,-3.5,angle);
        grid(32,10,(u,v)=>[(.28+v*1.19)*cos(tau*u),1.5+(.28+v*1.19)*sin(tau*u),9*v],K);
        for(const v of [0,.33,.67,1])h(0,1.5,9*v,.28+1.19*v,.036,F);
        for(const z of [1,7]){
          const foot=grade(0,z)-.015;
          b(0,(1.2+foot)/2,z,.18,1.2-foot,.24,K);
        }
        // Bound the taper at each metre's wide end, including the steel rim.
        for(let i=0;i<9;i++)contact(0,i+.5,2*(.316+1.19*(i+1)/9),1,3);
      }
      break;
    }
    case 'lusitania-rizoma':{
      for(let i=0;i<9;i++){
        const row=Math.floor(i/3),k=i%3-1;
        set(k*(.22+row*.48),.28*cos(i*2),i*2);
        const y=row*1.57;
        o(0,y+1.08,0,.21,.39,.145,D);
        o(0,y+1.56,0,.109,.146,.12,B);
        for(const s of pair){
          l([s*.085,y+.82,0],[s*.19,y,.12],.103,D,.052);
          l([s*.17,y+1.3,0],[s*.46,y+1.59,.06],.078,B,.065);
          l([s*.46,y+1.59,.06],[s*.57,y+1.93,-.09],.066,B,.044);
        }
      }
      set();post(0,0,1.35,5.1);
      break;
    }
    case 'lusitania-sol':{
      for(const s of pair){
        l([s*2,0,0],[s*.32,8,0],.85,R,.38,4);
        l([s*.32,8,0],[-s*1.3,13,s*.23],.49,R,.33,4);
        l([0,9,0],[s*4.6,12+s,0],.45,R,.24,4);
        l([s*4.6,12+s,0],[s*3.7,15+s,0],.28,R,.08,4);
        arc(s*3.7,16+s,0,1.2,3.2,6.2,R,.25);
        post(s*1.65,0,1.16,6);
      }
      l([0,11,0],[0,17,0],.4,R);
      arc(0,17.2,0,2.45,.1,5.3,R,.34);
      o(0,17.1,0,1.26,1.45,.29,R);post(0,0,.52,14);
      break;
    }
    case 'lusitania-sobre':{
      set(-.34,0);slab(2.04,1.08,1.28,0x784332);
      for(const s of pair)b(0,.55,s*.644,1.97,.99,.009,0x894d38);
      set(.38,.06,.19);b(0,1.69,0,2.38,1.22,1.37,W);contact(0,0,2.38,1.37,2.3);
      break;
    }
    case 'lusitania-cursiva':{
      for(const s of pair){
        const r=s<0?2.4:1.6;
        for(let j=0;j<34;j++){
          const a=j*.235,q=r*(1-j/49),u=s*(2.3+q*cos(a)),v=q*sin(a),y=r*(1+.57*sin(a*.7));
          set(u*cos(yaw)+v*sin(yaw),v*cos(yaw)-u*sin(yaw),s*a);
          b(0,y/2,0,.17,y,q*.26,0x348661);
          b(0,y,0,.21,.055,q*.26,0x77ad7c);contact(0,0,.19,q*.26,y);
        }
      }
      break;
    }
    case 'lusitania-muralha':{
      for(let j=-2;j<=2;j++){
        set(j*1.53,.64*cos(j*2),j*.96);
        for(let i=0;i<21;i++)for(let p=-4;p<=4;p++){
          const k=Math.abs(p);
          if(i>17?k>1:i>15?k>0:i>8?k>3||k===2&&i<14:k===0||k>2)continue;
          if((i*7+p*3+j*11)%23===0&&k>1)continue;
          b(p*.1,.05+i*.1,0,.097,.097,.075,(i+p+j)%3?0x85462e:0x663722);
        }
        contact(0,0,.7,.19,2.1);
      }
      break;
    }
    case 'lusitania-montanha':{
      for(let j=0;j<4;j++)for(let i=0;i<26;i++){
        const a=(i+.5)*PI/26,r=4.6-j*.51;
        set(r*cos(a),r*sin(a),-a);slab(.54,.16*(j+1),r*.125,S);
      }
      set();b(0,1.6,0,9.6,3.2,.35,0xc7c6bf);contact(0,0,9.6,.35,3.2);
      b(0,.53,.53,7,.27,.7,S);contact(0,.53,7,.7,.67);
      b(-.9,.92,1.69,2.3,2.14,1.73,F,.13,.24);post(-.9,1.69,1.45,2);
      break;
    }
    case 'lusitania-oliveiras':{
      for(let j=0;j<50;j++){
        const y=.05+j*.1,w=y<1.95?.22+.09*cos(3*y):1.44*Math.sqrt(1-((y-3.45)/1.56)**2)+.12*sin(11*y);
        b(-1.45,y,.36,2*w,.101,.12,D);
        for(const s of pair)b(1.28+s*(1.76+w)/2,y,-.35,1.76-w,.101,.12,B);
      }
      contact(-1.45,.36,.65,.2,5);contact(1.28,-.35,3.52,.16,5);
      break;
    }
    case 'lusitania-perfeito':{
      grid(84,20,(u,v)=>{
        const a=u*5.94,q=.7+1.55*u,r=9.65+q*cos(tau*v);
        return [r*cos(a),(.77+2.73*u**3)*(1+sin(tau*v)),r*sin(a)];
      },B);
      o(9.8,2.35,-1.35,1.68,2.05,1.76,D,.28);
      for(let i=0;i<32;i++){const a=i*.19;post(9.65*cos(a),9.65*sin(a),1.12+i*.045,1.5+5.5*(i/31)**3)}
      break;
    }
    case 'lusitania-girafa':{
      // Fragateiro's almost white, unpatterned cast. The feet are staggered,
      // with a narrow mane, small ossicones and a turn toward the glass.
      const resin=0xf0ede2,shade=0xd1ccbd;
      o(-.55,1.82,0,.86,.433,.326,resin,.21);
      o(-1.05,1.76,0,.412,.41,.343,resin);
      o(.02,1.96,0,.379,.444,.315,resin);
      for(const s of pair)for(const u of pair){
        const a=-.5+.54*s,front=s>0;
        const end=a+.119*s+.121*u;
        const ankle=[end,.18,.211*u],knee=[a+(front?.063:-.163)+.06*u,.866,u*.226];
        const heel=grade(end,.211*u);
        l([a,front?1.98:1.75,.17*u],knee,.144,resin,.057);
        o(...knee,.079,.09,.074,resin,0,0,8);
        l(knee,ankle,.049,resin,.043);
        l(ankle,[end,heel+.022,.211*u],.061,shade,.077);
        o(end+.031,heel+.038,.211*u,.099,.058,.064,shade,0,0,9);
      }
      l([.039,2,0],[.706,3.58,0],.25,resin,.136,16);
      t([[-.33,2.21,0],[.083,2.6,0],[.465,3.4,0],[.554,3.65,0]],.061,shade);
      o(.766,3.546,0,.241,.227,.181,resin,-.12);
      o(1.052,3.444,0,.339,.139,.138,resin,-.27);
      o(1.317,3.379,0,.139,.101,.136,shade);
      for(const s of pair){
        l([.783,3.66,.084*s],[.75,3.862,.102*s],.045,resin,.025);
        ball(.75,3.862,.102*s,.046,shade);
        o(.618,3.689,.179*s,.15,.065,.064,resin,-.48);
        o(.895,3.567,.153*s,.044,.034,.022,0x847e70,0,0,9);
        o(1.37,3.409,.109*s,.035,.016,.011,0x958f83,0,0,8);
      }
      t([[-1.375,1.88,0],[-1.529,1.46,-.04],[-1.5,1,.12]],.031,resin);
      o(-1.497,.926,.14,.053,.138,.062,shade);
      b(1.675,1.91,0,.078,4.2,2.14,0x9fa9ae);
      // Distinct glass face. Its colour identifies the surface to the shader.
      face([[1.632,.012,-1.043],[1.632,.012,1.043],[1.632,3.989,1.043],[1.632,3.989,-1.043]],0x2dd4ec);
      contact(1.675,0,.13,2.14,4);contact(-.42,0,2.3,.86,3.9);
      break;
    }
    case 'lusitania-salto':{
      sport(1.55,.85);
      figure(.55,B,[0,.91],[.31,1.39],[[[-.31,.48],[-.49,.06]],[[.53,1,.1],[.89,.81]]],[[[-.22,1.39],[-.44,1.6]],[[.69,1.62],[.91,1.76]]]);post(0,0,.45,2);
      break;
    }
    case 'lusitania-corredor':{
      sport(1.85,.77);
      figure(.55,D,[-.1,.78],[.17,1.24],[[[-.48,.5,-.12],[-.86,.67,-.16]],[[.41,.58,.15],[.58,.056,.19]]],[[[-.33,1.07,.19],[-.56,1.28,.22]],[[.56,.98,-.15],[.75,1.26,-.14]]]);post(0,0,.47,2.1);
      break;
    }
    case 'lusitania-americano':{
      sport(1.55,1);
      figure(.55,B,[-.15,.73],[.11,1.12,.2],[[[-.43,.4],[-.68,.06]],[[.31,.46,.25],[.25,.06,.33]]],[[[-.37,.85,.22],[-.12,1,.38]],[[.52,1.1,.28],[.8,1.22,.36]]]);
      o(-.17,1.58,.34,.19,.103,.1,D,.36);post(0,.1,.54,2);
      break;
    }
    case 'lusitania-martelo':{
      sport(1.54,1);
      figure(.55,B,[0,.76],[-.27,1.27],[[[-.38,.38,.11],[-.49,.06]],[[.29,.4,-.09],[.51,.06]]],[[[-.07,1.22,.29],[.28,1.27,.37]],[[.19,1.23,.16],[.33,1.28,.34]]]);
      l([.28,1.82,.37],[1.59,2.08,.41],.018,D);ball(1.59,2.08,.41,.109,D);contact(.53,.16,2.35,.59,2.2);
      break;
    }
    case 'lusitania-peso':{
      sport(1.42,.89);
      figure(.55,D,[0,.85],[0,1.41],pair.map(s=>[[s*.28,.45,.1],[s*.33,.06]]),pair.map(s=>[[s*.32,1.68],[s*.41,2]]));
      l([-1.19,2.55,0],[1.19,2.55,0],.032,G);
      for(const s of pair)for(let i=0;i<3;i++)l([s*(.79+i*.1),2.55,0],[s*(.87+i*.1),2.55,0],.278-i*.047,B);
      post(0,0,.44,2.6);
      break;
    }
    case 'lusitania-disco':{
      sport(1.62,.95);
      figure(.55,B,[0,.71],[-.26,1.14,.18],[[[-.41,.42,.13],[-.27,.06]],[[.4,.31,-.13],[.71,.06,-.16]]],[[[-.64,1.01,.31],[-.88,.83,.34]],[[.31,1.21],[.66,1.32,-.22]]]);
      o(.72,1.9,-.22,.139,.038,.139,G,.29,.7);post(0,0,.51,1.98);
      break;
    }
    case 'lusitania-esquiadora':{
      d(0,0,0,.52,.75,S);post(0,0,.75,2.12);
      figure(.58,B,[0,.75,-.1],[0,1.21,.21],pair.map(s=>[[s*.15,.44,.19],[s*.15,.07]]),pair.map(s=>[[s*.33,.97,.04],[s*.42,1.04,.38]]));
      o(0,2.08,.21,.14,.09,.15,D);
      for(const s of pair){
        l([s*.42,1.76,.44],[s*.57,.53,-.63],.019,G);
        t([[s*.15,.56,-.91],[s*.15,.56,.69],[s*.15,.68,.97]],.049,D);
      }
      break;
    }
    case 'lusitania-atleta':{
      sport(1.17,1.17);
      figure(.55,B,[0,.86],[-.12,1.4],[[[-.22,.43],[-.37,.06]],[[.19,.49,.21],[.34,.06,.31]]],[[[-.54,1.48],[-.49,1.75]],[[.42,1.24,.22],[.69,1.04,.31]]]);
      ball(-.49,2.42,0,.134,D);post(0,0,.47,2.4);
      break;
    }
    case 'lusitania-universitario':{
      arc(0,1.76,0,1.47,PI,tau,F,.29);
      for(const s of pair){
        set(s*1.47,0,-s*.53);
        d(0,0,1.75,2.65,.29,F);post(0,0,.32,5.7);
        figure(4.4,B,[0,.87],[.11*s,1.4],pair.map(k=>[[k*.2,.43],[k*.13,.06]]),pair.map(k=>[[k*.43,1.22],[k*.7,1.4+k*s*.32]]),.74);
      }
      set();contact(0,0,2.95,.59,1.6);
      break;
    }
    case 'lusitania-eusebio':{
      d(0,0,0,.46,1.36,F,1.24);d(0,0,.46,.08,1.26,S);
      figure(.54,B,[0,.86],[-.24,1.36],[[[-.13,.46],[-.18,.06]],[[.5,.81,.14],[.94,.97,.26]]],[[[-.65,1.51],[-.92,1.62]],[[.34,1.19,-.25],[.58,.94,-.38]]],1.51);
      o(-.16,2.19,0,.37,.42,.25,D,-.33);ball(1.62,2.15,.49,.17,G);post(0,0,1.37,2.5);
      break;
    }
    case 'lusitania-lusitania':{
      slab(3,2,3);d(0,0,2,1.62,1.31,S,.67,4);
      set(0,0,.82);
      l([0,4,-5.1],[0,4.15,3.4],.13,F,.67,16);
      for(const s of pair){
        o(0,5.41+s*1.19,1,7.02,.128,1.09,0xb1c1c8);
        for(const a of [2,5])for(const v of [0,1.65]){
          l([s*a,4.22,v],[s*a,6.6,v],.044,F);
          l([s*a,4.22,v],[s*(a-1.89),6.6,v],.016,F);
        }
        o(s*1.26,2.53,1,.37,.31,2.72,F);
        for(const v of [-.4,2.4])l([s*1.26,2.55,v],[s*.31,4,v],.08,F);
        o(0,4.19+s*.86,3.73,.134,.94,.08,D,-.58);
      }
      o(0,4.51,-4.44,.08,.86,.83,F);o(0,4.12,-4.2,1.94,.083,.81,F);
      for(const v of [-.9,.04]){o(0,4.53,v,.32,.21,.46,K);head(0,4.85,v,.35,B)}
      contact(0,0,2.95,6,4);
      break;
    }
    case 'lusitania-wolf':{
      // Keep the granite top level and bury the downhill rim.
      let foot=0;
      loop(40,t=>{foot=Math.min(foot,grade(.81*cos(t),.81*sin(t))-.01)});
      d(0,0,foot,.19-foot,.81,S);
      post(0,0,.81,.19);post(0,0,.6,2.2);
      l([0,.19,0],[0,1.76,0],.24,B,.32,9);
      for(const s of pair){
        l([s*.22,1.86,0],[s*.31,2.19,-.05],.133,D,.01,5);
        for(const y of [.54,1.11,1.77]){
          o(s*.16,y,.248,.14,.09,.042,G,s*.32);
          ball(s*.16,y,.292,.05,K);
          arc(0,y-.08,.317,.193,3.42,6.03,D,.025);
        }
      }
      o(0,1.79,0,.37,.29,.32,B);o(0,1.63,.37,.183,.119,.314,B);o(0,1.68,.64,.143,.076,.074,K);
      break;
    }
    case 'lusitania-arched':{
      slab(4.6,.16,1.97,F);
      o(-1.76,1.29,0,.36,.54,.32,B,-.31);o(-1.49,.74,0,.71,.65,.61,B,-.6);
      o(-.43,.51,0,1.12,.35,.63,G,.14);
      t([[-.62,.56,.15],[.15,1.32,.14],[.7,2,.23],[1.39,1.33,.3],[1.97,.39,.18]],.262,B);
      o(.92,.52,-.34,1.21,.36,.43,B,-.13);o(-1.87,1.37,.26,.085,.127,.067,D);
      contact(0,0,4.4,1.45,1.7);
      break;
    }
    case 'lusitania-caixa':{
      for(const [a,c,v] of [[0,0,0],[-1.22,0,.14],[1.22,0,-.2],[0,-1.2,0],[0,1.2,0],[0,-1.84,1.56]]){
        set(a,c);const y=.08+.61*Math.abs(sin(v));
        b(0,y,0,1.2,.06,1.2,F,0,0,v);b(0,y+.032*cos(v),.032*sin(v),1.17,.012,1.17,v?0x96b5c5:0xc1d7d9,0,0,v);
        const sv=Math.abs(sin(v)),cv=cos(v);
        contact(0,0,1.2,2*Math.max(.6*cv+.03*sv,.585*cv+.038*sv),y+Math.max(.6*sv+.03*cv,.585*sv+.038*cv));
      }
      break;
    }
    case 'lusitania-guitarra':{
      slab(1.9,.83,1.48);
      for(const s of pair){
        face([[-.88,.83,0],[.56,.83,0],[1.48,1.91,0],[-1,1.32,s*.68]],D);
        l([-1,1.32,s*.68],[1.48,1.91,0],.07,G);
      }
      o(0,1.96,0,.62,.77,.19,B,-.27);o(.1,2.15,.18,.178,.178,.03,K);
      l([.18,2.37,0],[.55,3.41,0],.108,B,.076,5);o(.57,3.43,0,.177,.19,.083,B);
      for(let i=-3;i<=3;i++)l([-.15+i*.035,1.57,.2],[.55+i*.019,3.44,.11],.007,A);post(0,0,.73,3.6);
      break;
    }
    case 'lusitania-castle':{
      for(const [a,y,c,r] of [[-.52,0,0,0],[.52,0,0,1.57],[0,1.02,0,.2],[0,2.04,0,1.57],[0,3.06,0,0]]){
        set(a,c,r);for(const s of pair){
          b(0,y+.51+.4*s,0,1.02,.22,1.02,S);
          b(s*.4,y+.51,0,.22,.58,1.02,0x948e87);
        }
        // Keep head contact under the rotated cube without extending its corners to ground.
        if(!y)contact(0,0,1.02,1.02,1.02);
        else if(store)store.add({x:x+offset.x,z:z+offset.z,hx:.51,hz:.51,c:cos(yaw+r),s:sin(yaw+r),
          lo:offset.y+base+y,top:offset.y+base+y+1.02,kind:'thing',fixed:true,crossbar:true});
      }
      break;
    }
    case 'lusitania-maos':{
      slab(1.38,.86,1.38);
      for(const s of pair){
        l([s*.49,.85,0],[s*.31,1.36,0],.18,D,.14);
        o(s*.3,1.52,0,.237,.33,.121,B,-s*.3);
        for(let i=0;i<4;i++){
          const a=s*(.12+i*.112),y=2.22-.06*(i-1)**2;
          t([[a,1.59,0],[a+s*.05,1.91,.037],[a+s*.02,y,.148]],.052,B);
          ball(a+s*.02,y,.148,.052,G);
        }
        l([s*.26,1.38,.07],[s*.038,1.68,.22],.094,B,.061);
      }
      // Above the square plinth, the wrists span 1.30 m and the thumbs project forward.
      contact(0,.065,1.304,.424,2.272,0,.86);
      break;
    }
    case 'lusitania-reminiscencia':{
      for(const s of pair){
        h(1.11*s,3.43,0,.83,.094,K);d(0,0,0,.04,.13,K);
        o(1.11*s,3.45,0,.26,.52,.065,K);
        l([.13*s,4.29,0],[2.49*s,4.85,0],.139,K,.213,4);
        l([1.73*s,2.87,0],[3.4*s,0,0],.08,K);
        l([.48*s,2.9,0],[.22*s,0,0],.06,K);post(3.26*s,0,.33,1.1);
      }
      l([-.26,3.71,0],[.61,1.4,0],.08,K);l([.61,1.4,0],[-.39,1.25,0],.072,K);contact(0,0,4.4,.18,4.7);
      break;
    }
    case 'lusitania-leme':{
      slab(1.45,1.45,1.45);
      o(0,1.66,0,1.07,.29,.66,S);
      for(let i=-4;i<=4;i++)t([[i*.19,1.61,-.5],[i*.19,1.95-i*i*.009,0],[i*.19,1.56,.61]],.029,W);
      figure(1.86,W,[0,.81],[-.19,1.32],[[[-.36,.5],[-.46,.05]],[[.32,.41],[.39,.05]]],[[[-.52,1.08,.2],[-.44,.94,.43]],[[.32,1.04,.19],[.4,.9,.41]]],1.16);
      l([-.74,3.01,.51],[.65,2.85,.47],.086,S);l([.64,2.85,.47],[.79,1.49,.41],.13,S);
      // Follow the oval net overhang while leaving the square plinth faces clear.
      post(0,0,.66,3.795);
      for(const side of pair){
        post(side*.38,0,.58,1.95);
        post(side*.65,0,.42,1.95);
      }
      break;
    }
    case 'lusitania-grade':{
      for(let j=0;j<5;j++)l([-2.38,.49+j*.41,0],[2.38,.49+j*.41,0],.035,R);
      for(let i=-5;i<=5;i++){
        const y=1.31+.41*Math.round(2*sin(4*i));
        l([i*.45,0,0],[i*.45,2.54,0],.046,R);
        o(i*.45,y,0,.18,.31,.119,R,i*.51);o(i*.45,y,.115,.056,.124,.029,0x772e21,i*.51);
      }
      contact(0,0,4.8,.24,2.6);
      break;
    }
    case 'lusitania-intolerancia':{
      for(const s of pair){
        set(s*.54,0);slab(.61,2.4,.54,W);
        b(0,2.37,0,.65,.06,.57,S);
      }
      // Seat both pillars on the sloping forecourt without tilting the band.
      for(let i=0;i<vertices.length;i+=3){
        if(vertices[i+1]<.01)vertices[i+1]=ground(x+vertices[i],z+vertices[i+2])-base-.01;
      }
      set();b(0,1.3,0,1.79,.53,.63,F);
      for(let i=0;i<6;i++)for(const s of pair)b(s*.383,1.46-i*.066,.318,.68-.06*(i%3),.013,.012,S);
      contact(0,0,1.79,.63,1.57);
      break;
    }
    case 'lusitania-memoria':{
      d(0,0,0,.2,1.29,S);
      // Seat the lower rim on the sloped square while keeping the cap level.
      for(let i=0;i<vertices.length;i+=3){
        if(vertices[i+1]<.1)vertices[i+1]=Math.min(.19,ground(x+vertices[i],z+vertices[i+2])-base-.01);
      }
      grid(40,14,(u,v)=>{
        const a=PI*v/2,q=1.14*cos(a),y=q*sin(tau*u),z=-1.14*sin(a);
        return [q*cos(tau*u),1+y*.82+z*.57,.39-y*.57+z*.82];
      },S);
      const pt=a=>[.93*cos(a),1+.76*sin(a),.397-.53*sin(a)];
      loop(6,a=>{face([[0,1,.39],pt(a+PI/2),pt(a+PI/2+PI/3)],W);l(pt(a+PI/2),pt(a+PI/2+tau/3),.033,F)});
      for(let i=-2;i<=2;i++)b(0,1+i*.071,.417-i*.05,.63-.07*Math.abs(i),.016,.018,F);
      post(0,0,1.15,1.95);
      break;
    }
    case 'lusitania-portas':{
      for(const s of pair){
        set(s*.82,0,-s*.46);
        for(const j of pair){
          b(j*.79,1.25,0,.28,2.5,.19,S);contact(j*.79,0,.28,.19,2.5);
          if(s<0)for(let i=0;i<42;i++){
            const y=.025+i*.05,w=y>1.8?.14+.07*cos((y-1.93)*19):y>1.57?.1:y>1?.29+.073*j:.24+.06*sin(6*y);
            b(j*(.65-w*.5),y,0,w,.052,.14,D);
          }
        }
        b(0,2.3,0,1.6,.4,.19,S);contact(0,0,1.6,.19,2.5,2.1);
        for(let i=0;i<3;i++)b(0,2.41-i*.09,.099,1.07-i*.12,.015,.008,K);
      }
      break;
    }
    case 'lusitania-kit':{
      for(let i=0;i<32;i++){
        const a=i*.29-4.5,q=a*.97,c=.92*sin(q),r=-Math.atan(.92*cos(q)),red=0xc5222d;
        set(a,c,r);
        for(let j=0;j<5;j++)b(0,.46,.07+j*.11,.37,.075,.09,red);
        l([0,0,0],[0,1.28,0],.033,red);
        l([0,0,.49],[0,.45,.49],.027,red);
        if(i%2===0){h(0,.91,0,.241,.024,red,0,0,14);o(0,1.34+.21*sin(i),-.43,.59,.87,.57,0x557136,0,0,7)}
        contact(0,0,.38,1.26,1.4);
      }
      break;
    }
    case 'lusitania-ouranos':{
      slab(1.08,.75,.69,S);
      o(-.12,1.46,0,.41,.81,.115,D,-.39);
      o(-.44,1.74,0,.246,.96,.09,B,.57);
      o(.25,2.12,0,.17,.56,.089,B,.18);
      face([[.17,2.55,0],[1.07,2.31,0],[.23,2.19,0]],D);
      for(const s of pair){
        ball(.23,2.44,.084*s,.046,G);
        for(let i=0;i<5;i++)l([-.33+i*.078,1.37,.107*s],[-.97+i*.11,2.33,.097*s],.016,G);
      }
      post(0,0,.58,2.64);
      break;
    }
    case 'lusitania-poder':{
      for(let i=0;i<6;i++){
        set(0,1.99-i*.31);slab(2.24,.15*(i+1),.31,W);
      }
      set(0,-.75);slab(2.24,.9,2.08,W);
      for(const s of pair){
        b(.83*s,1.65,0,.16,1.5,1.58,B);
        b(.83*s,2.41,0,.22,.08,1.62,G);
      }
      b(0,2.55,-.76,1.8,3.3,.17,D);b(0,1.77,0,1.59,.14,1.85,B,0,0,.51);
      contact(0,0,1.85,1.72,2.48);contact(0,-.76,1.8,.18,4.2);
      break;
    }
    case 'lusitania-passagens':{
      for(let i=0;i<6;i++){
        set((i-2.5)*1.68,(i-2.5)*1.39,.81);
        for(let j=0;j<19;j++){
          const a=PI*(j+.5)/19;
          b(2.41*cos(a),2.57+2.41*sin(a),0,.44,.415,.32,0xc52721,0,a);
        }
        for(const s of pair){b(s*2.41,1.29,0,.44,2.58,.32,0xc52721);contact(s*2.41,0,.44,.32,3.4)}
      }
      set(-3.5,3);for(let j=-5;j<=5;j++)b(3.1*sin(j*.093),3.36-3.1*cos(j*.093),0,.31,.46,1.39,S,0,j*.093);
      contact(0,0,3.16,1.39,.81);
      break;
    }
    case 'lusitania-adamastor':{
      // A single rough outcrop splits into the forearms, a furrowed brow
      // and streaming locks. The bronze sits clear of the sloping lawn.
      const stone=0xd3d4cc,low=0xadb6b5,light=0xe7e4d9,cut=0x7d8380;
      const apron=Math.max(0,grade(0,1.74),grade(-1.9,.91),grade(1.9,.91));
      const rim=(a,r,y)=>[3.12*r*cos(a),y,1.97*r*sin(a)];
      const shell=[];
      loop(31,(a,i)=>{
        const k=1+.047*sin(i*23);
        const v=rim(a,k,0);
        v[1]=Math.min(-.13,grade(v[0],v[2])-.14);
        shell.push([v,rim(a,k,.34+apron+.059*cos(i*8)),rim(a,k*.84,.56+apron+.18*cos(i*2)),rim(a,.51,1.34+.13*sin(i*3))]);
      });
      shell.forEach((r,i)=>{
        const s=shell[(i+1)%shell.length];
        for(let k=0;k<3;k++){
          face([s[k],r[k],r[k+1]],k===0?low:stone);
          face([s[k],r[k+1],s[k+1]],i%4===0?low:stone);
        }
      });
      o(0,1.62,-.28,2.01,1.31,1.193,stone);
      o(0,2.9,.14,1.069,1.153,.946,stone,-.09,.15,22);
      o(-.05,2.45,.53,.804,.805,.624,stone,.05);
      for(const s of pair){
        o(s*1.67,1.964,-.062,.93,1.211,.951,stone,s*.939);
        o(s*2.278,1.344,.267,.694,.662,.834,stone,s*1.29);
        o(s*1.869,1.147,.929,.966,.49,.547,stone,s*.2,.37);
        o(s*1.412,1.009,1.356,.501,.357,.3,light,-s*.24);
        for(let i=0;i<4;i++){
          const x=s*(1.07+i*.175);
          o(x,.855-.02*i,1.553-.046*i,.117,.32-.027*i,.111,stone,-s*.31,.16,9);
          o(x+s*.036,1.037,1.482-.046*i,.125,.16,.129,light,-s*.34,0,8);
        }
        o(s*.945,1.187,1.409,.161,.327,.16,stone,s*.94);
        // Carved sockets, eyelids and cheeks share the marble palette.
        o(s*.39,3.042,1.012,.395,.178,.124,low,s*.22);
        o(s*.375,2.998,1.104,.208,.076,.06,cut,s*.16,.11);
        o(s*.388,3.016,1.146,.134,.062,.047,stone);
        o(s*.389,3.197,1.073,.451,.153,.165,light,s*.384);
        o(s*.538,2.748,.976,.303,.34,.162,stone,-s*.387);
        o(s*.164,2.65,1.203,.166,.108,.132,stone);
        o(s*.22,2.395,1.181,.329,.115,.108,light,-s*.36);
        for(let i=0;i<5;i++){
          const x=.695+.099*i;
          t([[s*(x-.452),3.74+.034*i,.564-.204*i],[s*x,3.648,.798-.189*i],
            [s*(x+.209),3.046,.711-.166*i],[s*(x+.397),2.44,.578-.166*i],
            [s*(x+.776),2.068,.836-.146*i]],.126,i%2?low:stone,false,6,9);
        }
        for(let i=0;i<5;i++){
          const x=.064+i*.162;
          t([[s*x,2.122+i*.092,1.098-.045*i],[s*(x+.115),1.97,1.182-.023*i],
            [s*(x+.078),1.724,1.169-.031*i],[s*(x+.267),1.264+.053*i,1.27-.056*i]],
            .113,i%2?low:stone,false,6,9);
        }
      }
      o(0,2.883,1.17,.181,.405,.174,light,0,-.35);
      o(0,2.655,1.334,.223,.169,.138,stone);
      o(0,2.234,1.134,.316,.127,.073,cut,-.13);
      o(0,2.131,1.139,.297,.078,.084,stone,-.13);
      for(let i=0;i<3;i++)t([[-.48,3.493+.107*i,.849-.072*i],[-.18,3.41+.107*i,1.004-.073*i],
        [.047,3.472+.107*i,.977-.07*i],[.426,3.466+.107*i,.91-.07*i]],.042,light,false,5,8);
      b(0,apron+.421,1.689,.979,.205,.791,low);
      set(.008,1.788,-.34);
      figure(apron+.517,0x685c4a,[0,.8],[0,1.31],pair.map(s=>[[s*.12,.41],[s*.14,.06]]),
        [[[-.296,.922],[-.111,.771,.21]],[[.312,1.109],[.113,1.442,.21]]],.484);
      set();contact(0,.122,5.81,3.64,2.4);
      break;
    }
    case 'lusitania-pessoa':{
      const coat=0x665541,pants=0x544a39,shine=0xaa8756,bronze=0x89734f,patina=0x5a6655;
      const y=Math.max(.027,grade(-.59,0),grade(.59,0),grade(0,.57))+.037;
      for(const s of pair){
        set(s*.59,0,-s*.39);
        for(const u of pair)for(const v of pair)l([u*.21,grade(u*.21,v*.2)-.05,v*.2],[u*.19,y+(v<0?.91:.45),v*.18],.019,patina);
        d(0,0,y+.429,.04,.236,bronze);
        h(0,y+.281,0,.259,.014,patina,PI/2,0,18);
        for(let i=0;i<3;i++)t([[-.2,y+.741+i*.058,-.178],[0,y+.74+i*.058,-.223],[.2,y+.741+i*.058,-.178]],.023,bronze,false,6,6);
        contact(0,0,.5,.5,y+.91);
      }
      set(-.59,0,.39);
      // Tailored coat, parted lapels, crossed legs and lifted right toe.
      o(0,y+.737,0,.219,.308,.139,coat,-.065,-.041,16);
      o(0,y+.547,.065,.233,.104,.185,pants);
      const knees=[[-.049,.531,.431],[-.128,.619,.41]];
      const shoes=[[.028,.052,.49],[-.299,.214,.625]];
      for(const [i,s] of pair.entries()){
        const [kx,ky,kz]=knees[i],[fx,fy,fz]=shoes[i];
        const knee=[kx,y+ky,kz],foot=[fx,i?y+fy:grade(fx,fz)+fy,fz];
        l([.094*s,y+.541,.049],knee,.106,pants,.079);
        o(...knee,.081,.079,.094,coat,0,0,9);
        l(knee,foot,.078,coat,.054);
        o(fx-.017,foot[1],fz+.06,.069,.052,.148,0x483923,0,i?.44:0);
        const elbow=i?[.273,y+.814,.161]:[-.299,y+.727,.079];
        const hand=i?[.438,y+.799,.377]:[-.079,y+.679,.339];
        o(s*.176,y+.932,0,.117,.115,.128,coat);
        l([s*.205,y+.94,0],elbow,.094,coat,.067);
        l(elbow,hand,.071,coat,.053);
        o(...hand,.072,.042,.078,shine);
        for(let j=-1;j<3;j++)l([hand[0]+j*.021,hand[1],hand[2]+.036],[hand[0]+j*.022,hand[1]-.015,hand[2]+.103],.011,shine,.008,5);
        face([[s*.121,y+1.023,.103],[s*.158,y+.941,.12],[s*.089,y+.931,.14],[s*.141,y+.902,.125],[0,y+.721,.153]],bronze);
        face([[0,y+1.016,.112],[s*.089,y+1.024,.087],[0,y+.756,.151]],shine);
        o(s*.052,y+.99,.151,.063,.03,.027,pants,s*.27);
        l([s*.117,y+1.217,.14],[s*.103,y+1.211,-.028],.005,0x4d3927);
        o(s*.109,y+1.164,.009,.021,.044,.027,bronze);
      }
      for(const v of [.69,.746,.801])ball(.01,y+v,.144,.012,shine);
      d(0,0,y+.99,.153,.078,bronze,.081,10);
      o(0,y+1.177,.022,.111,.153,.119,bronze,0,.091,18);
      o(0,y+1.111,.079,.081,.071,.066,bronze);
      l([0,y+1.224,.129],[0,y+1.155,.182],.014,shine,.022);
      for(const s of pair){
        h(s*.052,y+1.198,.148,.044,.006,0x392d22,0,0,20);
        o(s*.047,y+1.199,.128,.018,.009,.011,0x453723);
        o(s*.036,y+1.131,.15,.045,.016,.017,0x403322,-s*.194);
        o(s*.052,y+1.236,.114,.041,.009,.01,pants,.07*s);
      }
      o(0,y+1.096,.143,.038,.006,.008,pants);
      o(0,y+1.268,.013,.218,.018,.199,coat,-.065,.063,24);
      d(0,0,y+1.26,.139,.141,coat,.117,24);
      d(0,0,y+1.285,.041,.141,0x433723,.136,24);
      o(0,y+1.397,0,.116,.019,.116,bronze);
      set(0,.57);
      const foot=Math.max(grade(-.29,0),grade(.29,0),grade(0,.29),grade(0,-.29))+.022;
      d(0,0,y+.731,.04,.43,bronze);d(0,0,y+.755,.011,.437,shine);
      d(0,0,foot,y+.75-foot,.072,patina,.045);
      d(0,0,foot-.14,.142,.29,patina);
      d(0,0,foot,.074,.29,bronze,.125);d(0,0,foot+.07,.046,.126,coat,.069);
      post(0,0,.443,y+.78);
      break;
    }
    case 'lusitania-cauteleiro':{
      figure(0,B,[0,.89],[0,1.41],[[[-.17,.43],[-.21,.055+grade(-.21,.061)]],[[.16,.49,.19],[.21,.055+grade(.21,.261),.2]]],[[[-.34,1.08,.14],[-.38,1.31,.39]],[[.31,1.12],[.15,.95,.31]]]);
      d(0,0,1.69,.086,.151,D,.094);o(0,1.7,.092,.158,.032,.13,B);
      b(0,1,.224,.48,.31,.071,D);
      for(let j=-3;j<=3;j++){
        b(j*.063,1,.264,.055,.23,.017,G);
        b(-.38+j*.04,1.41,.39+j*.009,.067,.22,.01,A,0,-j*.19);
      }
      l([-.15,1.37,.115],[.19,1.04,.261],.02,D);post(0,0,.45,1.78);
      break;
    }
    case 'lusitania-calceteiro':{
      // Follow the sloping praça with the calçada and its inset boat.
      grid(6,5,(u,v)=>[6*u-3,.045,2.5-5*v],W);
      for(const sign of pair){
        grid(6,1,(u,v)=>[6*u-3,.045-.08*v,sign*2.5],W);
        grid(5,1,(u,v)=>[sign*3,.045-.08*v,5*u-2.5],W);
      }
      for(let i=-2.5;i<3;i++)for(let j=-2;j<=2;j++)
        contact(i,j,1,1,.045+grade(i,j));
      for(let i=-12;i<=12;i++){
        const a=i*.18;
        for(let j=0;j<3;j++)b(a,.055,.78+j*.16-.005*i*i,.173,.015,.155,K);
        if(i%2===0)b(a,.056,1.64+.12*cos(i),.33,.016,.089,K,cos(i)*.4);
      }
      b(0,.06,-.18,.09,.02,2.14,K);face([[.11,.08,-1.27],[.11,.08,.42],[1.65,.08,.42]],K);
      for(let i=0;i<vertices.length;i+=3)
        vertices[i+1]+=ground(x+vertices[i],z+vertices[i+2])-base;
      // Keep each bronze rigid, including its tools and contact.
      let start=vertices.length;
      set(-1,-.24,.76);
      const seated=grade(0,.17);
      figure(.05,B,[0,.36],[0,.77,.33],pair.map(s=>[[s*.23,.36,.41],[s*.22,.05,.17]]),[[[-.28,.51,.49],[-.12,.16,.68]],[[.36,.58,.51],[.27,.42,.68]]]);
      l([.27,.47,.68],[.05,.29,.69],.026,D);b(.04,.29,.69,.18,.116,.118,D);post(0,.2,.51,1.16+seated);
      for(let i=start+1;i<vertices.length;i+=3)vertices[i]+=seated;
      start=vertices.length;
      set(.72,-.54,-.66);
      const standing=grade(0,0);
      figure(.05,D,[0,.89],[0,1.39,.2],pair.map(s=>[[s*.18,.44],[s*.28,.06]]),pair.map(s=>[[s*.31,1.06,.29],[0,1.05+s*.12,.5]]));
      l([0,.21,.5],[0,1.4,.5],.037,B);d(0,.5,.09,.28,.15,B);d(0,.2,1.7,.078,.158,B);post(0,.18,.57,1.8+standing);
      for(let i=start+1;i<vertices.length;i+=3)vertices[i]+=standing;
      break;
    }
    case 'lusitania-onda':{
      for(let i=0;i<40;i++){
        const a=(i-19.5)*.2,u=i/39,m=.6+2.68*sin(PI*u)**2,v=.7*sin(tau*u);
        set(a,v);b(0,m/2,0,.195,m,.21,0x9caeb9);
        for(let j=0;j<Math.floor(m/.2);j++)b(0,.1+.2*j,.113,.189,.188,.018,(i+j)%4===0?W:0x316d99);
        l([0,m,0],[0,m-.23,.34],.09,0xc4d2da);
        contact(0,0,.21,.3,m);
      }
      break;
    }
    case 'lusitania-cubo':{
      d(0,0,0,.31,2.19,F);d(0,0,.31,.02,2.06,0x688b8c);
      b(0,1.53,0,1.61,1.61,1.61,D,.37,.7854,.6155);
      for(let i=0;i<4;i++){
        const a=i*PI/2;
        l([1.88*cos(a),.33,1.88*sin(a)],[1.96*cos(a),.33,1.96*sin(a)],.048,B);
      }
      post(0,0,2.2,.34);
      // The corner-balanced cube projects to a hexagon. Span each
      // pair of opposite edges with one rectangle.
      const side=1.61*Math.sqrt(2/3);
      for(let i=0;i<3;i++)contact(0,0,side*Math.sqrt(3),side,2.9243,.37+i*PI/3);
      break;
    }
    case 'lusitania-ardina':{
      figure(0,D,[0,.89],[.08,1.4],[[[-.16,.42],[-.24,.06]],[[.21,.46,.22],[.22,.06,.27]]],[[[-.32,1.09,.16],[-.11,1.03,.39]],[[.4,1.44],[.56,1.64,.19]]]);
      o(.08,1.68,0,.162,.083,.167,B,-.23);o(.08,1.67,.135,.144,.02,.109,D);
      for(let j=0;j<6;j++)b(-.18,1.09+j*.027,.28,.48,.022,.24,j%2?G:B,-.2,.17);
      b(.59,1.68,.23,.31,.28,.037,G,.27,.28);for(let j=0;j<4;j++)b(.59,1.62+j*.046,.26,.24,.011,.013,D,.27,.28);
      post(0,0,.48,1.75);
      // The tilted newspaper projects beyond the body, including its raised print.
      contact(.59,.24,.376,.058,1.858,.27);
      break;
    }
    case 'lusitania-abundancia':{
      d(0,0,0,.24,1.35,F);d(0,0,.24,.96,.89,W,.68);d(0,0,1.2,.14,.96,S);
      loop(3,a=>{
        set(.37*sin(a),.37*cos(a),a);
        figure(1.34,A,[0,.79],[0,1.22],pair.map(s=>[[s*.21,.43],[s*.28,.07]]),pair.map(s=>[[s*.43,1.37],[s*.39,1.74]]),.73);
      });
      set();d(0,0,2.57,.39,.52,A,1.04);d(0,0,2.92,.09,1.07,A);
      loop(19,(a,j)=>{ball(.87*cos(a),3.02+.077*sin(5*a),.87*sin(a),.14,A);if(j%3===0)ball(1.04*cos(a),2.89,1.04*sin(a),.099,0xbb803b)});
      o(0,3,0,.83,.24,.83,A);post(0,0,1.3,3.24);
      break;
    }
    case 'lusitania-treze':{
      // Shallow tiers of inward-facing groups. The heads follow a shared
      // joke, with each body's weight and line of sight set separately.
      const coat=0x55655d,faceMetal=0x8e917a;
      for(let j=0;j<4;j++){
        const a=j*PI/2,dx=3.4*sin(a),dz=3.4*cos(a);
        set(dx,dz,a+PI);
        const n=j===0?4:3,g=grade(0,0),w=n*.785+.47;
        b(0,g+.49,0,w,.12,.74,0x87837c);contact(0,0,w,.81,g+1.8);
        for(const s of pair){
          const x=s*(w/2-.32),foot=grade(x,0)-.14;
          b(x,(foot+g+.49)/2,0,.121,g+.49-foot,.69,K);
        }
        for(let i=0;i<n;i++){
          const seed=4*j+i,q=(i-(n-1)/2)*.795,lean=.124*sin(3*seed),back=.106*cos(seed*4.75);
          const high=i===(j+1)%n,y=g+.55+(high?.319:0);
          set(dx-q*cos(a),dz+q*sin(a),a+PI+(1-i)*.47+.31*sin(seed));
          if(high)b(0,g+.709,0,.713,.319,.601,F);
          o(lean*.66,y+.328,back*.5,.235,.363,.176,coat,-lean*2,back,8);
          const x=lean,r=y+.711,z=back;
          o(x,r,z,.136,.174,.146,faceMetal,-lean*2,-.25,9);
          o(x,r-.037,z+.128,.071,.041,.021,0x342d29,lean,0,6);
          l([x-.054,r-.022,z+.151],[x+.054,r-.022,z+.151],.009,0xc7c1a1,.009,5);
          l([x,r+.039,z+.13],[x,r+.011,z+.174],.019,faceMetal,.027,5);
          for(const s of pair){
            l([x+s*.022,r+.049,z+.127],[x+s*.09,r+.077,z+.103],.009,0x444538,.006,5);
            const elbow=[s*.311+lean,y+.207,.181],knee=[s*.142,y+.07,.37];
            const hand=(seed+s)%3===0?[s*.133+x,r-.049,z+.117]:[s*.107,y+.192+back,.291];
            l([x+s*.153,y+.527,z],elbow,.086,coat,.069,6);
            l(elbow,hand,.067,coat,.043,6);
            o(...hand,.049,.062,.048,faceMetal,0,0,6);
            l([s*.11,y+.094,.031],knee,.114,coat,.094,6);
            l(knee,[s*.188,y-.422,.48+back],.092,coat,.058,6);
            o(s*.188,y-.435,.521+back,.071,.053,.118,D,0,0,6);
          }
        }
      }
      break;
    }
    case 'lusitania-flora':{
      d(0,0,0,.17,.81,F);d(0,0,.17,.84,.57,S,.46);d(0,0,1.01,.13,.59,S);
      figure(1.14,B,[0,.89],[-.08,1.42],pair.map(s=>[[s*.14,.45],[s*.19,.06]]),[[[-.39,1.19],[-.28,1.39,.18]],[[.32,1.06],[.21,.87,.29]]]);
      grid(35,9,(u,v)=>{const a=u*tau,r=.18+.21*v+.027*sin(10*a+v);return [r*cos(a),2.16-v,r*sin(a)]},B);
      loop(9,(a,j)=>{ball(.21+.12*cos(a),2.09+.11*sin(a),.32,.06,G);l([.2,1.89,.26],[.21+.12*cos(a),2.09+.11*sin(a),.32],.014,D)});
      post(0,0,.77,2.88);
      break;
    }
    case 'lusitania-vimara':{
      slab(4.19,2.07,1.68,S);b(0,2.14,0,4.26,.17,1.74,F);
      contact(0,0,4.26,1.74,2.225,0,2.055);
      o(0,3.86,0,1.4,.64,.53,D);
      for(const s of pair)for(const v of pair){
        const a=s*.92,c=v*.31;
        l([a,3.89,c],[a-.14*s,3,c],.24,B,.132);
        l([a-.14*s,3,c],[a+s*.18+v*.17,2.33,c],.127,B,.086);
        d(a+s*.18+v*.17,c,2.22,.15,.137,K);
      }
      l([.8,3.9,0],[1.35,5,0],.58,D,.29);
      o(1.62,4.84,0,.62,.291,.291,B,-.55);
      for(const s of pair){
        l([1.32,5.06,s*.14],[1.25,5.39,s*.16],.088,B,.01);
        ball(1.68,4.96,s*.25,.047,K);
        t([[1.91,4.56,s*.21],[1.13,4.42,s*.4],[.49,4.98,s*.21]],.024,G);
      }
      t([[-1.17,4.06,0],[-1.56,3.71,0],[-1.7,2.66,.16]],.157,B);
      set(0,0,PI/2);
      figure(3.56,B,[0,.64],[0,1.24],pair.map(s=>[[s*.42,.39,.21],[s*.41,.05,.06]]),pair.map(s=>[[s*.26,.91,.26],[s*.15,1.01,.43]]),1.61);
      d(0,0,5.97,.33,.24,D,.03);b(0,4.92,-.35,1.05,1.4,.163,D,0,0,-.25);
      break;
    }
    case 'lusitania-porto':{
      slab(1.54,.86,1.51,F);b(0,.95,0,1.67,.18,1.66,S);
      contact(0,0,1.67,1.66,1.04,0,.86);
      figure(1.04,S,[0,.84],[0,1.35],pair.map(s=>[[s*.19,.44],[s*.23,.06]]),[[[-.38,1.08],[-.5,1.2,.1]],[[.38,.97],[.44,.84,.25]]],1.49);
      d(0,0,3.39,.25,.24,S,.18);o(0,3.6,-.087,.095,.176,.33,S);
      d(0,0,1.94,.64,.53,S,.28,12);
      l([-.75,1.04,.18],[-.75,3.47,.18],.036,F);
      o(.65,1.85,.48,.49,.71,.094,W);
      for(let j=-2;j<=2;j++)b(.65+j*.125,1.89,.578,.075,.57-.08*Math.abs(j),.04,S);
      post(0,0,.98,3.5);
      break;
    }
    case 'lusitania-duque':{
      slab(.69,.98,.62,F);
      b(0,.78,.317,.43,.19,.016,B);for(let j=0;j<3;j++)b(0,.83-j*.047,.33,.32-.06*j,.011,.01,A);
      o(0,1.14,0,.53,.24,.251,D);
      l([0,1.12,0],[0,1.46,0],.189,D,.159);
      head(0,1.56,0,.69,B);
      o(0,1.81,-.06,.27,.099,.279,D,-.13);o(0,1.77,.188,.248,.036,.206,D);
      for(const s of pair)l([s*.26,1.32,.09],[0,1.09,.236],.058,G,.013);
      // Project the broad shoulders separately from the head and cap.
      contact(0,0,1.06,.502,1.38);
      post(0,0,.395,1.915);
      break;
    }
    default:return;
  }
  // Joint chains are individually posed, hip and shoulder anchors in metres.
  function figure(y,m,hip,neck,legs,arms,k=1){
    const p=([a,u,c=0])=>[a*k,y+u*k,c*k],end=p(neck);
    const limb=(a,b,r,q)=>l(p(a),p(b),k*r,m,k*q,8);
    limb(hip,neck,.142,.194);
    o(...p(hip),.182*k,.16*k,.138*k,m,0,0,9);
    o(end[0],end[1]+.175*k,end[2],.113*k,.157*k,.131*k,m,0,0,10);
    o(end[0],end[1]+.263*k,end[2]-.016*k,.119*k,.085*k,.135*k,m,0,0,8);
    l([end[0],end[1]+.18*k,end[2]+.1*k],[end[0],end[1]+.14*k,end[2]+.161*k],.032*k,m,.013*k);
    for(const [i,s] of pair.entries()){
      const a=[hip[0]+s*.09,hip[1],hip[2]||0],q=[neck[0]+s*.185,neck[1]-.05,neck[2]||0];
      const [knee,foot]=legs[i],[elbow,hand]=arms[i];
      limb(a,knee,.108,.077);limb(knee,foot,.082,.043);
      const f=p(foot);o(f[0],f[1],f[2]+.061*k,.063*k,.055*k,.14*k,m,0,0,8);
      limb(neck,q,.118,.09);limb(q,elbow,.082,.054);limb(elbow,hand,.062,.036);
      ball(...p(hand),.064*k,m);ball(...p(knee),.078*k,m);
    }
  }
  function sport(w,q){slab(w,.5,q);b(0,.52,0,w+.05,.07,q+.05,W);b(0,.3,q/2,.32,.16,.03,D)}
  function head(a,y,c,k,m){
    o(a,y,c,.37*k,.48*k,.39*k,m);
    for(const s of pair){
      o(a+s*.157*k,y+.065*k,c+.332*k,.143*k,.04*k,.046*k,m,s*.17);
      o(a+s*.145*k,y+.003*k,c+.35*k,.077*k,.024*k,.021*k,K);
      o(a+s*.36*k,y,c,.069*k,.106*k,.058*k,m);
    }
    l([a,y+.09*k,c+.35*k],[a,y-.088*k,c+.465*k],.032*k,m,.074*k);
    o(a,y-.18*k,c+.349*k,.126*k,.023*k,.023*k,m);
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.74}));
  if(['lusitania-treze','lusitania-pessoa','lusitania-adamastor','lusitania-girafa','lusitania-lusitania'].includes(id))reliefFinish(mesh.material);
  if(id==='lusitania-girafa'){
    // Intersect a compact proxy for the giraffe only on the mirror pixels.
    // The garden and sky are approximate, without a second scene render.
    const cast=mesh.material.onBeforeCompile;
    mesh.material.onBeforeCompile=shader=>{
      cast(shader);
      shader.uniforms.resinBearing={value:new T.Vector2(cos(yaw),sin(yaw))};
      const vary='varying vec3 glassPoint, glassView;\n';
      shader.vertexShader=vary+'uniform vec2 resinBearing;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        mat2 axes=mat2(resinBearing.x,resinBearing.y,-resinBearing.y,resinBearing.x);
        vec3 sight=(cameraPosition-(modelMatrix*vec4(position,1.)).xyz)*mat3(modelMatrix);
        glassPoint=position;
        glassPoint.xz=axes*position.xz;
        glassView=sight;
        glassView.xz=axes*sight.xz;
      `);
      shader.fragmentShader=vary+`
        void resin(in vec3 ray,in vec3 centre,in vec3 radii,in vec3 colour,inout vec3 reflected,inout float nearHit){
          vec3 v=ray/radii, q=(glassPoint-centre)/radii;
          float d=dot(v,v),t=-dot(q,v)/d;
          vec3 closest=t*v+q;
          float disc=1.-dot(closest,closest);
          if(disc<0.)return;
          float depth=t-sqrt(disc/d);
          if(depth<=0.||depth>=nearHit)return;
          nearHit=depth;
          vec3 n=normalize((q+depth*v)/radii);
          reflected=colour*(.54+.38*max(0.,dot(n,vec3(.46,.76,.46))));
        }
      `+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(diffuseColor.r<.05 && diffuseColor.b>.7){
          vec3 ray=normalize(glassView*vec3(1.,-1.,-1.));
          float horizon=ray.y+.025*sin(19.*ray.z);
          vec3 land=mix(vec3(.15,.19,.115),vec3(.13,.245,.18),smoothstep(-.5,-.1,horizon));
          vec3 sky=mix(vec3(.74,.81,.88),vec3(.17,.46,.74),clamp(ray.y,0.,1.));
          vec3 seen=mix(land,sky,smoothstep(.02,.105,horizon));
          vec3 whiteStone=vec3(.94,.902,.84);
          float hit=30.;
          resin(ray,vec3(-.55,1.82,0.),vec3(.86,.455,.326),whiteStone,seen,hit);
          for(int j=0;j<8;j++){
            float f=float(j)/7.;
            resin(ray,vec3(.039+.667*f,2.+1.58*f,0.),vec3(.25-.11*f,.32-.106*f,.25-.11*f),whiteStone,seen,hit);
          }
          resin(ray,vec3(.766,3.546,0.),vec3(.241,.227,.181),whiteStone,seen,hit);
          resin(ray,vec3(1.052,3.444,0.),vec3(.339,.141,.138),whiteStone,seen,hit);
          resin(ray,vec3(1.317,3.379,0.),vec3(.139,.101,.136),whiteStone*.85,seen,hit);
          for(int i=0;i<2;i++){
            float side=float(i)*2.-1.;
            resin(ray,vec3(.76,3.761,.092*side),vec3(.042,.139,.041),whiteStone,seen,hit);
            resin(ray,vec3(.895,3.567,.153*side),vec3(.044,.034,.022),vec3(.22),seen,hit);
            resin(ray,vec3(.07,.95,.218*side),vec3(.085,.957,.072),whiteStone,seen,hit);
            resin(ray,vec3(-1.15,.88,.218*side),vec3(.086,.906,.078),whiteStone,seen,hit);
          }
          outgoingLight=seen*vec3(.78,.88,.94)*skyFill+vec3(.028,.042,.052);
        }
        #include <opaque_fragment>
      `);
    };
  }
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  mesh.name=work.name;
  g.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
