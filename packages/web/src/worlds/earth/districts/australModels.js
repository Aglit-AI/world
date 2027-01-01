import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original low-poly interpretations. Dimensions and bearings estimated unless noted.
// Kinetic pieces captured at a single phase. All dimensions in metres.
export function austral({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {shape:draw,base,vertices,rgb,indices,frame,contact,post,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math, tau=2*PI;
  const steel=0x9faeb8,light=0xdce6e7,iron=0x30353a,rust=0x9d4929,bronze=0x685039,
    gold=0xd6a14e,stone=0xc6bfb1,red=0xca3427,blue=0x1755a5,patina=0x40675e;
  const sides=[-1,1];
  function around(n,fn){for(let i=0;i<n;i++)fn(i*tau/n,i)}
  // Closed outline in the vertical plane with a narrow return along its edge.
  function plate(points,z,d,color){
    const outline=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    const g=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false});
    g.translate(0,0,z-d/2);
    draw(g,color);
  }
  switch(id){
    case 'austral-nested-arks': {
      for(const s of sides){
        const hull=t=>[1.75*t,.76+.23*t*t,s*.61*(1-t*t)];
        grid(20,4,(u,v)=>{const [a,h,b]=hull(2*u-1);return [a*(.76+.24*v),v*h,b*(.34+.66*v)]},stone);
        tube(path(21,t=>hull(2.1*t-1)),.08,light);
      }
      oval(0,.66,0,1.42,.045,.49,0x487781);
      oval(0,.76,0,.96,.23,.29,light);
      oval(0,.94,0,.62,.025,.16,steel);
      contact(0,0,3.4,1.22,1);
      break;
    }
    case 'austral-woden-droplet': {
      grid(28,24,(u,v)=>{
        const r=1.55*Math.sqrt(v)*(1-v)*(1.9-v);
        return [r*cos(tau*u),3*v,r*sin(tau*u)];
      },light);
      disk(0,0,-.06,.17,.48,steel);
      post(0,0,.94,2.2);
      break;
    }
    case 'austral-arboretum-nest': {
      around(7,(t,i)=>oval(1.3*cos(t),.55,1.2*sin(t),1.06,1+i%3*.24,.95,i%2?stone:0x958674,t,0,7));
      oval(0,1.3,0,1.6,1.25,1.6,stone,0,0,8);
      around(58,(t,i)=>{
        const y=2+i%7*.13;
        beam([2*cos(t),y,2*sin(t)],[2.35*cos(t+1.5),y+.32,2.35*sin(t+1.5)],.055,i%3?rust:iron,.027,5);
      });
      oval(0,3.26,0,.52,1,.53,iron,-.4);
      for(const s of sides)for(let i=0;i<6;i++)oval(-.35+i*.1,3.25,s*.43,.13,.83-i*.04,.12,bronze,-.61);
      oval(.45,4.15,0,.42,.36,.36,bronze);
      tube([[.7,4.2,0],[1,4.12,0],[.97,3.96,0]],.09,iron);
      post(0,0,2.2,2.9);
      break;
    }
    case 'austral-young-eagle': {
      disk(0,0,-.1,1.78,.28,bronze,.16);
      beam([-.56,1.49,0],[.46,1.86,0],.12,patina,.06);
      oval(0,2.12,0,.36,.55,.34,bronze,-.46);
      for(const s of sides){
        for(let i=0;i<7;i++)oval(s*(.24+i*.085),2.27-i*.068,-.13,.105,.48,.14,i%2?bronze:patina,s*.42);
        beam([s*.14,2,0],[s*.15,1.71,.14],.04,bronze);
      }
      oval(.23,2.45,.24,.21,.21,.23,patina);
      beam([.25,2.42,.37],[.28,2.24,.59],.1,bronze,.01);
      // Keep the taper clear of the path and catch the spread wings above it.
      post(0,0,.28,1.68);
      contact(0,-.13,1.94,.28,2.71,0,1.36);
      post(0,0,.36,2.67,1.57);
      post(.23,.32,.24,2.66,2.2);
      break;
    }
    case 'austral-belconnen-owl': {
      disk(0,0,-.18,5.6,1.02,0x95816b,1.34,14);
      oval(0,5.11,0,1.4,2.89,1.24,0xc0ac93);
      for(const s of sides){
        oval(s*1.04,4.4,-.1,.49,2.66,.86,0x94806c,s*.075);
        oval(s*.52,6.83,.94,.58,.71,.23,0xd3c0a4,s*-.26);
        oval(s*.52,6.97,1.14,.14,.12,.065,iron);
        beam([0,7,1.24],[s*.97,7.4,.9],.13,bronze,.07);
        for(let i=0;i<4;i++)beam([s*(.25+.13*i),1,.93],[s*(.36+.12*i),5,1.04],.031,bronze);
      }
      beam([0,6.94,1.2],[0,6.28,1.38],.21,bronze,.02);
      post(0,0,1.38,7.6);
      break;
    }
    case 'austral-dna-cubes': {
      frame(0,0,.27);
      for(let i=-1;i<=1;i++)for(let j=0;j<3;j++)for(let k=-1;k<=1;k++){
        block(i,.5+j,k,.976,.976,.976,i===0&&j===1&&k===1?light:[rust,0x87412d,0xa55232][(i+j-k+3)%3]);
      }
      contact(0,0,3,3,3);
      break;
    }
    case 'austral-times-fountain': {
      disk(0,0,-.15,.44,3.1,steel);
      disk(0,0,.29,.04,2.88,0x60959d);
      around(42,(t,i)=>{
        const r=.62+i%3*.16,h=3.45+1.76*cos(t)**2;
        disk(r*cos(t),r*sin(t),.31,h,.055,i%2?steel:light,.055,6);
        tube(path(9,(_,j)=>{
          const u=j/8,reach=r+1.51*u;
          return [reach*cos(t),.31+h*(1-u*u)+.55*u*(1-u),reach*sin(t)];
        }),.017,0xbcdde0,false,4,9);
      });
      post(0,0,3.08,.36);post(0,0,1.04,5.4);
      break;
    }
    case 'austral-two-to-tango': {
      for(const s of sides){
        const curve=t=>[s*(.72+.67*sin(t*6+s*.65)),4.7*t,s*.43+.43*sin(t*4)];
        grid(20,2,(u,v)=>{const [a,h,b]=curve(u);return [a+.55*(v-.5),h,b+.37*(v-.5)]},blue);
        tube(path(18,t=>curve(t*18/17)),.074,0x203975);
        const [a,,b]=curve(0);post(a,b,.62,2.65);
        // Follow the steel where it bends away from the foot at walking height.
        for(const t of [.1,.2,.3,.35]){
          const [u,h,v]=curve(t);post(u,v,.45,h+.24);
        }
      }
      break;
    }
    case 'austral-the-parcel': {
      // Carry the marble and bindings below the sloping plaza, keeping their tops fixed.
      block(0,.585,0,1.94,1.23,1.34,0x365f50);
      for(const s of sides){
        block(s*.52,.595,0,.063,1.25,1.37,light);
        for(const k of sides)face([[s*.97,.04,k*.68],[s*.97,1.2,k*.68],[s*.46,.64,k*.68]],patina);
        tube([[s*.9,1.21,-.57],[s*.68,1.24,-.1],[s*.87,1.21,.6]],.022,patina);
      }
      block(0,.5975,0,1.98,1.255,.065,light);
      block(.24,1.235,.29,.29,.02,.22,stone,.15);
      contact(0,0,2,1.4,1.25);
      break;
    }
    case 'austral-eternity': {
      block(0,.25,0,2.45,.58,1,iron);
      plate([[-.98,.48],[-.72,1.56],[-.48,.78],[.54,.78],[.9,1.38],[1,.48]],0,.47,iron);
      hoop(0,2,0,1.25,.15,gold,.1);
      hoop(0,2,.018,1.14,.052,bronze,.1);
      // Keep the deep plinth below the thinner, pitched ring.
      contact(0,0,2.45,1,.54);
      contact(0,0,2.8,.55,3.4,0,.54);
      break;
    }
    case 'austral-dream-lens': {
      frame(0,0,-.24);
      disk(0,0,-.12,.28,1,iron);
      for(const s of sides)grid(54,10,(u,v)=>{
        const t=tau*u,p=t/2+tau*v,r=.91+s*.17*cos(t/2)+.158*cos(p);
        return [r*cos(t),1.27+r*sin(t),s*.17*sin(t/2)+.155*sin(p)];
      },s===1?0x787a79:0x979998);
      contact(0,0,2.48,.67,2.5);
      break;
    }
    case 'austral-tumbling-cubes': {
      for(let i=-2;i<=2;i++){
        const a=i*1.49,t=.33+i*.47;
        block(a,.86,.39*sin(i),1.39,1.39,1.39,i%2?light:steel,t*.37,t,.26);
        contact(a,.39*sin(i),1.61,1.61,1.92,t*.37);
      }
      break;
    }
    case 'austral-diminish-and-ascend': {
      for(let i=0;i<43;i++){
        const scale=.95**i,p=6.7*(1-scale);
        block(p-3,p,0,.35*scale,.34*scale,1.64*scale,i%2?steel:light);
        block(p-3,p+.17*scale,0,.34*scale,.016*scale,1.67*scale,light);
      }
      beam([-3,-.15,0],[2.97,5.79,0],.19,steel,.015,6);
      contact(-1.91,0,2.61,1.66,2.4);
      break;
    }
    case 'austral-erratic': {
      oval(0,.33,0,1.73,.52,1.5,0x666668,0,0,26);
      for(let i=0;i<99;i++){
        const t=Math.sqrt(i)*3.5,r=Math.sqrt(i/125);
        oval(1.73*r*cos(t),.33+.52*Math.sqrt(1-r*r),1.5*r*sin(t),.105,.117,.105,0x888889,0,0,6);
      }
      post(0,0,1.63,.93);
      break;
    }
    case 'austral-he-toki-maitai': {
      plate([[-1,.05],[.96,.05],[.53,2.18],[.32,4.47],[-.37,4.47],[-.59,2.21]],0,.46,rust);
      for(const s of sides){
        face([[-1,.05,0],[.96,.05,0],[.81,.61,s*.25],[-.89,.61,s*.25]],0xb6663e);
        beam([s*.88,.52,.23],[s*.31,4.43,.23],.024,bronze);
      }
      contact(0,0,1.93,.51,4.47);
      break;
    }
    case 'austral-ka-mua-ka-muri': {
      for(const s of sides){
        frame(s*.76,0,s*.31);
        grid(16,4,(u,v)=>{
          const t=tau*u,r=1.49+.23*cos(tau*v),y=1.72+r*sin(t);
          return [r*cos(t)-s*(y-1.7)*.35,y,.27*sin(tau*v)];
        },s>0?steel:light);
        contact(s*.55,0,1.82,.54,.65);
      }
      break;
    }
    case 'austral-stay-2': {
      const c=0x573526;
      for(const s of sides){
        block(s*.096,.07,.04,.159,.14,.31,c);
        block(s*.103,.47,0,.174,.84,.19,c,s*.03);
        block(s*.253,1.18,.02,.112,.67,.148,0x70422b,0,s*.046);
        block(s*.246,.83,.044,.093,.17,.113,c);
      }
      block(0,1.06,-.03,.39,.43,.26,c);
      block(.015,1.41,0,.44,.35,.28,0x603822);
      block(0,1.69,.02,.18,.29,.19,c);
      block(0,1.75,.115,.16,.15,.079,c);
      // Separate the broad arm span from the narrower torso and head.
      contact(0,.0175,.44,.355,1.585);
      contact(0,.02,.649,.148,1.52);
      contact(0,.04,.18,.23,1.835,0,1.545);
      break;
    }
    case 'austral-te-aika': {
      for(const s of sides){
        const foot=Math.min(-.01,...sides.flatMap(i=>sides.map(j=>ground(x+s*3.82+i*.23,z+j*.35)-base-.01)));
        block(s*3.82,(3.09+foot)/2,0,.46,3.09-foot,.7,light);
        beam([s*4.64,2.38,0],[-s*.59,5.94,0],.28,light,.14,4);
        for(let i=0;i<18;i++){
          const a=4.47-i*.233,h=2.5+i*.158;
          plate([[s*a,h],[s*(a-.23),h+.15],[s*(a-.44),h-.59],[s*(a-.53),h-.99]],0,.28,i%2?light:0xf7f4ec);
        }
        contact(s*3.82,0,.56,.75,3.4);
      }
      break;
    }
    case 'austral-the-pool': {
      const aqua=0x65bbb9;
      plate([[-1.53,0],[-.74,0],[-.57,1.8],[1.61,2.31],[-1.41,2.31]],0,.85,aqua);
      block(.17,2.39,0,3.83,.17,1.02,0xf0dcb0);
      for(const s of sides){
        tube([[-1.53,2.47,s*.49],[-1.53,3.09,s*.49],[-.67,3.11,s*.49],[-.58,2.48,s*.49]],.036,steel);
      }
      contact(-1,0,1.05,.94,2.45);contact(.22,0,3.74,1.03,2.46,0,2.14);
      break;
    }
    case 'austral-tree-houses-for-swamp-dwellers': {
      for(let i=0;i<10;i++){
        frame(i%5*2.35-4.7,i<5?-1.2:1.2,i*.54);
        const h=2.7+.36*(i%3);
        disk(0,0,-.08,h,.15,light,.12,8);
        disk(0,0,h-.8,.87,.17,light,.94,8);
        around(8,t=>{
          beam([.12*cos(t),h-.99,.12*sin(t)],[cos(t),h+.12,sin(t)],.035,steel);
          oval(.65*cos(t),h+.19,.65*sin(t),.2,.45,.22,patina,.43*cos(t),0,6);
        });
        // Keep the wider contact at the braces and follow the shaft below.
        post(0,0,.15,h);
        post(0,0,.26,h,h-.99);
      }
      break;
    }
    case 'austral-vaka-a-hina': {
      // SCAPE publishes the 16 m height.
      function hull(t,s,k){
        const w=Math.sin(PI*t);
        return [s*(.21+2.17*w)+.61*t,16*t,k*(.18+.75*w)];
      }
      for(const k of sides)for(const s of sides){
        tube(path(25,t=>hull(t*25/24,s,k)),.105,rust);
        for(let j=0;j<16;j++){
          const p=hull(j/16,s,k),q=hull((j+1)/16,-s,k);
          beam(p,q,.054,j%2?bronze:rust,.054,5);
          beam(p,hull((j+1)/16,s,-k),.061,rust,.061,5);
        }
      }
      disk(0,0,-.14,.32,.83,bronze);
      contact(.1,0,2.65,1.27,3);
      break;
    }
    case 'austral-inukshuk': {
      for(const s of sides){
        block(s*.49,.24,0,.67,.54,.74,0x908983,s*.13,.04*s);
        block(s*.46,.76,0,.51,.57,.61,stone,-s*.2,-.07*s);
      }
      block(0,1.22,0,1.65,.41,.81,0x887f79,.08);
      block(0,1.61,0,2.49,.39,.6,stone,-.06,.02);
      block(-.07,1.94,0,1.24,.29,.68,0x998f83,.17);
      block(.04,2.29,0,.59,.44,.58,stone,-.2,-.07);
      contact(0,0,1.63,.8,2.5);
      break;
    }
    case 'austral-sandgate-pelican': {
      for(const s of sides){
        oval(.19,.53,s*.19,.46,.23,.13,patina,.16);
        beam([s*.12,.09,0],[s*.1,.45,0],.045,bronze);
        oval(s*.11,.05,.1,.09,.04,.18,bronze);
      }
      oval(.06,.49,0,.51,.31,.29,bronze);
      tube([[-.27,.53,0],[-.19,.82,0],[-.33,1,0]],.125,bronze);
      oval(-.36,1,0,.17,.13,.13,bronze);
      beam([-.43,1,0],[-.99,.69,0],.071,patina,.017);
      oval(-.65,.79,0,.27,.08,.078,bronze,.5);
      for(const s of sides)oval(-.4,1.03,s*.124,.024,.024,.017,iron);
      post(0,0,.56,.99);
      break;
    }
    case 'austral-bronze-canoe': {
      grid(26,10,(u,v)=>{
        const t=u*2-1,p=(v-.5)*PI;
        return [2*t,.39*t*t+.32*(1-cos(p)),.49*(1-t*t)*sin(p)];
      },bronze);
      for(const s of sides)tube(path(17,t=>{const x=2.125*t-1;return [2*x,.32+.39*x*x,s*.49*(1-x*x)]}),.035,patina);
      oval(.58,.18,0,.29,.15,.21,patina);
      hoop(.58,.32,0,.19,.024,bronze);
      oval(-.41,.11,0,.12,.067,.12,bronze);
      around(8,t=>beam([-.41,.12,0],[-.41+.24*cos(t),.073,.22*sin(t)],.019,patina));
      contact(0,0,3.91,.91,.51);
      break;
    }
    case 'austral-big-red': {
      oval(.07,.35,0,.67,.31,.29,bronze,.17);
      beam([-.34,.34,0],[-1.59,.045,-.16],.22,bronze,.025);
      oval(.59,.66,0,.19,.41,.19,bronze,.32);
      oval(.69,.93,0,.23,.14,.15,bronze,-.25);
      oval(.87,.87,0,.086,.081,.11,iron);
      for(const s of sides){
        oval(.6,1.08,s*.097,.056,.17,.049,bronze,.31,s*.29);
        oval(.73,.97,s*.133,.027,.026,.018,iron);
        oval(-.18,.32,s*.21,.39,.2,.16,bronze,.43);
        tube([[.04,.39,s*.23],[-.32,.11,s*.32],[.31,.06,s*.37]],.062,bronze);
        tube([[.46,.56,s*.14],[.45,.27,s*.24],[.74,.08,s*.27]],.052,bronze);
      }
      // Keep the reclining body's width off the tapered tail.
      contact(.165,0,1.53,.79,.87);
      const tailYaw=-Math.atan2(.16,1.25);
      contact(-.84,-.064,.54,.38,.46,tailYaw);
      contact(-1.34,-.128,.52,.22,.25,tailYaw);
      break;
    }
    case 'austral-whale-tails': {
      for(let i=-1;i<=1;i++){
        const h=3.54+i*.49;
        frame(i*2.21,i*i*.44,.43*i);
        disk(0,0,-.18,h+.18,.19,bronze,.155,12);
        disk(0,0,h-.15,.24,.181,0xac694a,.17);
        for(const s of sides){
          const p=[0,h-.03,0],q=[s*.38,h+.55,.08],r=[s*1.05,h+.71,-.18];
          face([p,[0,h+.37,0],q,r],steel);
          face([p,r,[s*.49,h+.14,.17]],patina);
        }
        post(0,0,.22,h);
      }
      break;
    }
    case 'austral-freshwater-eel': {
      const spine=t=>[3*t-1.5,.24,.41*sin(t*7)];
      grid(34,12,(u,v)=>{
        const [a,h,b]=spine(u),r=.286*(1-u**5);
        return [a,h+r*cos(tau*v),b+r*sin(tau*v)];
      },0x617766);
      oval(-1.49,.24,0,.37,.25,.28,patina);
      for(const s of sides)oval(-1.69,.36,s*.18,.047,.047,.047,iron);
      for(let i=0;i<9;i++){const [a,,b]=spine(i/9);post(a,b,.34,.54)}
      break;
    }
    case 'austral-stingless-bee': {
      oval(-.21,.28,0,.33,.2,.2,bronze);
      oval(.13,.31,0,.2,.19,.2,patina);
      oval(.36,.34,0,.14,.14,.16,bronze);
      for(const s of sides){
        oval(.4,.36,s*.119,.074,.082,.047,iron);
        oval(-.09,.49,s*.22,.38,.032,.16,0xa38b64,-.21,s*.44);
        beam([.42,.43,s*.07],[.55,.59,s*.17],.013,bronze);
        for(let i=-1;i<=1;i++)tube([[.09,.25,0],[.1+i*.16,.24,s*.23],[.08+i*.26,.01,s*.31]],.024,bronze);
      }
      for(let i=0;i<3;i++)hoop(-.31+i*.1,.28,0,.198,.018,iron,0,PI/2,16);
      contact(0,0,1,.63,.62);
      break;
    }
    case 'austral-open-door': {
      for(const s of sides){
        block(s*.89,1.22,0,.32,2.5,.47,stone);
        contact(s*.89,0,.32,.47,2.46);
      }
      block(0,2.49,0,2.11,.3,.47,0x9c9488);
      frame(-.41,.63,-1.11);
      block(0,1.15,0,1.39,2.31,.16,0x686967);
      block(.49,1.07,.13,.12,.24,.089,stone);
      contact(0,0,1.39,.2,2.31);
      break;
    }
    case 'austral-venus-rising': {
      function shell(t,p){
        const r=.11+3.51*(1-t)**.76;
        return [r*cos(p+5*t)+1.43*t,23*t,r*sin(p+5*t)];
      }
      around(32,p=>tube(path(19,t=>shell(t*19/18,p)),.045,light,false,5,22));
      for(let i=0;i<22;i++)tube(path(22,t=>shell(i/22,t*tau)),.051,steel,true,5,25);
      post(0,0,3.63,4);
      break;
    }
    case 'austral-large-arcs': {
      for(let i=0;i<3;i++){
        frame((i-1)*.81,(i-1)*.69,i*.47);
        const r=1.21+i*.25;
        tube(path(19,u=>[r*cos(u*PI*19/18),(2.61+i*.45)*sin(u*PI*19/18),0]),.063,gold);
        for(const s of sides){
          post(s*r,0,.15,1.82);
          for(let j=0;j<4;j++)oval(s*r+.13*cos(j*2),.28,.12*sin(2*j),.078,.37,.09,patina,j*.34,0,7);
        }
      }
      break;
    }
    case 'austral-hibiscus-sundial': {
      disk(0,0,-.06,.24,.72,stone,.65);
      disk(0,0,.18,.65,.42,0xcba477,.33,12);
      disk(0,0,.83,.14,.48,stone,.66);
      disk(0,0,.97,.04,.58,bronze);
      plate([[-.36,1.01],[.3,1.01],[.3,1.34]],0,.028,patina);
      around(24,(t,i)=>beam([.51*cos(t),1.015,.51*sin(t)],[(i%2?.44:.35)*cos(t),1.015,(i%2?.44:.35)*sin(t)],.009,gold));
      around(10,t=>oval(.38*cos(t),.49,.38*sin(t),.063,.24,.065,stone));
      post(0,0,.72,1.25);
      break;
    }
    case 'austral-platypus-seat': {
      for(const s of sides){
        block(s*.5,.46,0,.93,.11,.61,bronze);
        block(s*.5,.71,-.29,.91,.56,.09,patina,0,0,-.17);
        for(const k of sides){
          const a=s*.83,b=k*.22,r=.052;
          const foot=Math.min(0,...sides.flatMap(i=>sides.map(j=>ground(x+a+i*r,z+b+j*r)-base-.01)));
          beam([a,foot,b],[a,.48,b],r,bronze);
        }
      }
      block(0,.58,0,.14,.22,.57,bronze);
      oval(0,.77,0,.124,.091,.23,bronze);
      oval(0,.78,.184,.09,.074,.105,bronze);
      oval(0,.76,.299,.083,.024,.084,patina);
      oval(0,.76,-.219,.076,.035,.16,patina);
      for(const s of sides)oval(s*.06,.812,.232,.012,.012,.012,iron);
      contact(0,0,1.99,.68,1);
      break;
    }
    case 'austral-west-end-goanna': {
      oval(-.25,.39,0,1.18,.4,.51,0xb3723b);
      oval(-1.42,.54,0,.48,.27,.37,0xc78b50);
      const tail=[[.32,.39,0],[1.2,.3,.3],[1.94,.19,.08],[2.34,.11,-.53]];
      for(let i=0;i<3;i++)beam(tail[i],tail[i+1],.37-i*.116,0x995633,.254-i*.116);
      for(const s of sides){
        oval(-1.56,.64,s*.31,.076,.068,.045,iron);
        for(const k of sides)tube([[k*.67-.26,.36,0],[k*.8-.26,.21,s*.65],[k*.45-.43,.13,s*.83]],.112,0xa66732);
      }
      for(let j=-5;j<=5;j++)for(let i=-2;i<=2;i++){
        const a=j*.17,b=i*.152;
        oval(a-.25,.39+.4*Math.sqrt(1-(a/1.18)**2-(b/.51)**2),b,.068,.039,.059,(i+j)%2?gold:patina,0,0,6);
      }
      contact(-.35,0,2.96,1.38,.78);contact(1.53,0,1.74,.91,.53);
      break;
    }
    case 'austral-oxley-mayfly': {
      disk(0,0,-.1,1.91,.099,iron,.064);
      for(let i=0;i<9;i++)oval(-1.06+i*.17,1.71+.033*i,0,.126,.075+.009*i,.08+i*.01,i%2?rust:iron);
      oval(.45,2,0,.2,.18,.19,bronze);
      for(const s of sides){
        const tip=[-.49,3.34,s*.75];
        tube([[.16,1.96,0],tip,[-.86,3.04,s*.57],[-.34,2.24,s*.23]],.035,steel,true);
        for(let j=0;j<4;j++)beam([.08,1.99,0],[-.84+j*.12,2.96+j*.11,s*.61],.017,iron);
        beam([-1,1.71,0],[-1.76,1.65,s*.4],.018,steel);
        for(let j=-1;j<=1;j++)tube([[.21,1.92,0],[j*.36,1.8,s*.33],[j*.58,1.36,s*.57]],.026,iron);
      }
      post(0,0,.17,2);contact(-.31,0,2.6,1.23,2.15,0,1.32);
      break;
    }
    case 'austral-cloudland-arch': {
      for(let j=0;j<4;j++){
        const r=2.46+j*.195;
        tube(path(29,t=>[r*cos(PI*t*29/28),(3.76+j*.18)*sin(PI*t*29/28),0]),.073,j%2?light:steel);
      }
      for(const s of sides){
        block(s*2.74,.22,0,.88,.49,.65,steel);
        contact(s*2.74,0,.94,.65,2.3);
      }
      for(let i=1;i<16;i++){
        const t=i*PI/16;
        beam([2.46*cos(t),3.76*sin(t),0],[3.05*cos(t),4.3*sin(t),0],.033,steel);
      }
      break;
    }
    case 'austral-dinornis-maximus': {
      // ACT register height 11 m, rotors shown at rest.
      disk(0,0,-.21,7.66,.23,steel,.108);
      disk(0,0,0,.21,.54,iron,.35);
      for(const s of sides){
        const a=s*1.47,h=7.52+s*.67;
        beam([0,7.52,0],[a,h,0],.16,iron,.095);
        beam([a,h,-.24],[a,h,.27],.19,steel);
        for(const k of sides){
          const blade=[[0,0],[.15,.9],[.64,2.15],[.54,2.76],[.21,2.34],[-.21,.49]];
          plate(blade.map(([u,v])=>[a+s*k*u,h+k*v]),.29,.11,k>0?0x395e71:steel);
        }
      }
      post(0,0,.49,7.6);
      break;
    }
    case 'austral-choice-of-passage': {
      for(const s of sides){
        const a=1.48*s;
        plate([[a-.45,0],[a+.45,0],[a+.44+s*.26,2.7],[a+s*.54,3.32],[a-.46+s*.1,2.46]],s*.32,.71,s>0?red:0xcc5426);
        disk(a,s*.32,-.07,.15,.61,iron);
        contact(a,s*.32,1.07,.8,3.2);
      }
      tube([[-2,2.68,-.31],[-.86,3.32,-.21],[.76,3.49,.24],[1.95,2.84,.32]],.22,red);
      contact(0,0,3.1,.78,3.7,0,2.7);
      break;
    }
    case 'austral-angel-wings': {
      // ACT register height 10 m.
      disk(0,0,-.12,7.78,.205,steel,.095);
      disk(0,0,-.17,.32,.52,iron);
      beam([0,7.62,-.46],[0,7.62,.46],.23,steel);
      for(const s of sides){
        grid(18,5,(u,v)=>{
          const w=sin(PI*u)*(.71+.41*u);
          return [s*(2.86*u+.36*sin(PI*u)),7.61+2.32*u*u+(v-.5)*w,s*(.32+.72*sin(PI*u))+.12*sin(PI*v)];
        },s>0?0xda4229:0xfd7821);
        tube(path(15,t=>{const u=t*15/14;return [s*(2.86*u+.36*sin(PI*u)),7.61+2.32*u*u,s*(.32+.72*sin(PI*u))]}),.058,red);
      }
      post(0,0,.45,7.63);
      break;
    }
    case 'austral-gravity-circle': {
      // Seat the plinth on the sloping forecourt without moving its top.
      const foot=Math.min(-.01,...sides.flatMap(i=>sides.map(j=>ground(x+i*1.335,z+j*.5)-base-.01)));
      block(0,(.19+foot)/2,0,2.67,.19-foot,1,steel);
      plate([[-.69,.17],[.69,.17],[0,1.44]],0,.7,steel);
      block(0,1.51,0,4.05,.19,.48,light,0,.057);
      hoop(-.83,2.23,0,.61,.093,0xbd1428);
      disk(1.39,0,1.68,.29,.42,0xbd1428);
      beam([0,1.41,-.38],[0,1.41,.38],.11,iron);
      contact(0,0,4.04,.74,1.69);
      break;
    }
    case 'austral-bogong-moths': {
      for(let i=-1;i<=1;i++){
        frame(2.28*i,.52*cos(i*3),i*.48);
        oval(0,.24,0,.23,.25,1.02,0x968877);
        for(const s of sides){
          oval(s*.37,.27,.09,.49,.22,1.16,stone,0,.14);
          oval(s*.43,.491,.1,.091,.026,.137,0x827667);
          for(let j=-1;j<2;j++)beam([s*.21,.45,-.62],[s*(.49+j*.14),.43,.74],.014,0x92816f);
        }
        oval(0,.41,-.77,.24,.23,.29,0x756756);
        contact(0,0,1.65,2.27,.61);
      }
      break;
    }
    case 'austral-decollete': {
      plate([[-1.74,0],[.41,0],[1.69,2.91],[.59,2.31],[-1.06,1.61]],-.26,.19,0x28465b);
      grid(24,2,(u,v)=>[3.89*u-1.95,.32+v*(1+.54*sin(6*u)),.35+.44*sin(tau*u)],blue);
      plate([[-1.29,.06],[-.67,2.31],[.47,1.32],[.81,.09]],-.72,.24,iron);
      contact(0,0,3.82,1.58,2.11);
      break;
    }
    case 'austral-lakefront-dancers': {
      for(let j=-1;j<=1;j++){
        frame(1.73*j,.39*sin(j*2));
        disk(0,0,-.13,.28,.49,iron);
        around(24,(t,i)=>{
          const h=3.1+1.17*sin(i*31)**2,r=.12+.23*(i%5)/5;
          tube([[r*cos(t),.07,r*sin(t)],[r*cos(t),h*.48,r*sin(t)],[.63*cos(t)+.48*j,h,.65*sin(t)]],.027,i%3?red:0xed6127,false,5,6);
        });
        post(0,0,.51,3);
      }
      break;
    }
    case 'austral-sky-shard': {
      const p=[0,0,0],a=[-1.39,2.74,.48],b=[.34,4.1,-.24],c=[1.74,2.93,.74],d=[.91,1.63,-.81];
      face([p,a,b],blue);face([p,b,c],0x307dc9);
      face([p,c,d],0x124474);face([a,b,d],0x264da2);
      face([p,d,a],0x17397a);
      beam(p,b,.027,0x5793de);
      disk(0,0,-.13,.23,.29,iron);
      contact(0,0,1.83,1.04,2.61);
      break;
    }
    case 'austral-culture-fragment': {
      const copper=0xb26b44;
      for(let i=0;i<12;i++){
        const a=(i-5.5)*.218;
        tube(path(25,(t,j)=>[a,2.7*t*25/24,.07*cos(j*PI/2+PI*i)]),.05,i%3?copper:0x8d5539,false,6,30);
        tube(path(25,(t,j)=>[2.7*t*25/24-1.35,a+1.35,-.07*cos(j*PI/2+PI*i)]),.05,0xc67c54,false,6,30);
        if(i%2===0)tube([[a,2.7,0],[a+.11,2.8,0],[a+.218,2.7,0]],.05,copper);
      }
      contact(0,0,2.7,.28,2.8);
      break;
    }
    case 'austral-life-cycle': {
      for(const s of sides){
        function spiral(t,z){
          const r=.17+1.21*t;
          return [s*r*cos(9*t),1.47+s*r*sin(9*t),z];
        }
        for(const z of [-.13,.13])tube(path(46,t=>spiral(t*46/45,z)),.026,steel,false,5,55);
        for(let i=0;i<43;i++){
          const t=Math.sqrt((i+.1)/43),p=spiral(t,0);
          oval(...p,.125,.127,.128,[stone,0x746859,0x99958a][i%3],t,0,6);
          if(i%3===0)beam(spiral(t,-.16),spiral(t,.16),.019,steel);
        }
      }
      block(0,.13,0,1.57,.28,.56,steel);
      beam([0,.24,0],[0,.82,0],.064,steel);
      contact(0,0,1.57,.56,.27);
      contact(0,0,2.63,.36,2.83);
      break;
    }
    case 'austral-illumicube': {
      block(0,.17,0,3,.36,3,iron);
      block(0,1.81,0,2.81,2.88,2.81,steel);
      const hues=[0x5781c3,0x75bfd2,0xb878ba,0xed9570,0xe2bb71];
      around(4,t=>{
        frame(0,0,t);
        for(let i=-3;i<=3;i++)for(let j=0;j<7;j++)block(i*.41,.57+j*.41,1.422,.393,.393,.061,hues[(i+3+j)%5]);
      });
      block(0,3.26,0,2.93,.08,2.93,steel);
      contact(0,0,3,3,3.3);
      break;
    }
    case 'austral-centenary-column': {
      block(0,.23,0,2.04,.49,2.04,0x575556);
      disk(0,0,.47,7.15,.98,steel,.44,4);
      disk(0,0,7.62,.38,.44,light,.005,4);
      around(4,t=>{
        frame(0,0,t+PI/4);
        for(let i=0;i<26;i++)block(0,.65+i*.266,.699-i*.014,.34,.246,.045,[0x5b8e99,0x95b6bc,0x36687b][i%3],0,0,-.053);
      });
      frame(); // The square plinth sits on the world axes, unlike the tiled faces.
      contact(0,0,2.05,2.05,.5);post(0,0,.89,7.8);
      break;
    }
    case 'austral-casuarina-pods': {
      for(let i=-1;i<=1;i++){
        frame(i*2.16,.66*sin(i*2),i*.63);
        oval(0,.68,0,.59,.58,.88,iron);
        around(9,(t,j)=>{
          for(let k=-2;k<=2;k++){
            const p=t+.26*k,r=.61-.06*k*k;
            oval(r*cos(p),.69+r*sin(p),k*.35,.129,.18,.226,j%2?bronze:0x816344,p-.97,0,7);
            oval(.97*r*cos(p+.23),.69+.97*r*sin(p+.23),k*.35,.049,.048,.108,gold,0,0,6);
          }
        });
        beam([0,.68,-.73],[.12,.88,-1.13],.086,bronze,.05);
        contact(0,0,1.5,1.97,1.47);
      }
      break;
    }
    case 'austral-horticultural-plenty': {
      disk(0,0,-.14,.32,.91,iron);
      around(20,t=>beam([.73*cos(t),.13,.73*sin(t)],[1.54*cos(t),2.29,1.54*sin(t)],.043,steel));
      for(let j=0;j<6;j++)hoop(0,.23+j*.41,0,.79+j*.15,.046,steel,PI/2);
      around(13,(t,i)=>{
        const r=.76+i%4*.37,h=3.53+i%5*.38,a=r*cos(t),b=r*sin(t);
        tube([[0,.17,0],[a*.47,2.28,b*.47],[a,h,b]],.033,steel);
        around(5,p=>oval(a+.21*cos(p),h,b+.21*sin(p),.142,.28,.14,i%2?0xffb659:light,.52*cos(p),.54*sin(p),7));
        oval(a,h+.12,b,.13,.16,.13,gold);
      });
      post(0,0,1.49,2.32);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.54,metalness:.24});
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
