import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Original metric studies. +Z faces the approach in each local frame.
// Published envelopes, estimated profiles, seams, supports and resting angles.
// Kinetic pieces show one instant. Tints suggest reflections in the shared batch.
export function ube({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {block:B,oval:O,beam:L,disk:D,tube,hoop,grade,contact,post,grid,face}=g;
  const {PI,sin,cos,abs,sqrt}=Math,tau=2*PI, sides=[-1,1];
  const silver=0xb7c6ce,light=0xe5edef,blue=0x688395,dark=0x303943,iron=0x493936,
    rust=0x9c482d,chalk=0xe3dbcc,sand=0xb7a592,ash=0x908982,coal=0x27262e;
  const yaw=work.yaw;
  const frame=(a=0,b=0,t=0)=>g.frame(a*cos(yaw)+b*sin(yaw),b*cos(yaw)-a*sin(yaw),yaw+t);
  frame();
  const each=(n,fn)=>{for(let i=0;i<n;i++)fn(i,i/n)};
  const line=(p,q,r,c)=>L(p,q,r,c,r,6);
  // Fill a rectangular footing down to the lowest of its four terrain samples.
  function foot(a,b,w,d,h,c){
    let y=0;
    for(const i of sides)for(const j of sides)y=Math.min(y,grade(a+i*w/2,b+j*d/2));
    B(a,(h+y)/2-.04,b,w,h-y+.08,d,c);
    contact(a,b,w,d,h);
  }
  // Loft matching closed sections. Use separate facets on folded sheet metal.
  function loft(n,m,fn,c,caps=true){
    let prev;
    for(let i=0;i<=n;i++){
      const row=Array.from({length:m},(_,j)=>fn(i/n,j*tau/m,j));
      if(caps&&(!i||i===n))face(i?row:[...row].reverse(),c);
      if(i)each(m,j=>{
        const k=(j+1)%m;
        face([prev[j],prev[k],row[k],row[j]],c);
      });
      prev=row;
    }
  }
  const rim=(a,y,b,r,t,c)=>hoop(a,y,b,r,t,c,PI/2);
  function rock(a,y,b,w,h,d,c,seed=0){
    grid(18,11,(u,v)=>{
      const t=tau*u,p=PI*(v-.5),k=cos(p)*(1+.07*sin(5*t+seed+3*p)+.04*cos(7*t-5*p));
      return [a+w*(k*cos(t)+.12*sin(p)),y+h*(sin(p)+.065*k*cos(t*3+p)),b+d*k*sin(t)];
    },c);
  }
  switch(id){
    case 'ube-450': { // AFFINITY－K
      each(4,i=>{
        frame(0,0,i*PI/2);
        for(let j=-4;j<4;j++)grid(4,12,(u,v)=>{
          const r=3.75-3.05*v;
          return [r*(j+u)/4,.025+.54*v*v+.014*sin(PI*u),r];
        },j%2?silver:0xabb5bd);
        B(0,.32,.69,1.41,.59,.06,blue);
        L([-.76,.66,.69],[.76,.66,.69],.14,light,.14,18);
        contact(0,2,4.9,3.3,.54);
      });
      B(0,.54,0,1.42,.08,1.42,dark);
      post(0,0,1,.8);
      break;
    }
    case 'ube-451': { // UNTITLED 01-A
      for(const s of sides){
        B(2.55*s,.73,0,3.86,.71,.61, silver,0,-s*.112);
        B(2.54*s,1.097,0,3.88,.035,.66,light,0,-s*.112);
        foot(3.9*s,0,.56,.42,.25,ash);
        contact(s*2.54,0,3.9,.7,1.34);
        L([s*.42,.9,-.21],[s*.73,.94,.14],.9,blue,.86,28);
        L([s*.73,.91,.14],[s*.76,.92,.17],.78,light,.78,28);
        each(9,i=>line([s*.7,1.38,i*.05-.2],[s*4.42,.88,i*.05-.2],.009,dark));
      }
      O(0,.9,0,.46,.7,.9,dark);
      post(0,0,1,1.8);
      break;
    }
    case 'ube-466': { // UMIE
      rock(-4.24,.42,0,.77,.55,.82,sand);
      rock(-2.17,.53,0,.61,.73,.7,ash,1);
      B(.36,1.46,0,9.44,.46,.54,0xb12620,0,.212);
      [0xdc3925,0xf18529,0xefc74a,0x407953,0x438198,0x414875,0x62396c].forEach((c,i)=>
        B(.31,1.693,i*.076-.23,9.43,.025,.075,c,0,.212));
      B(4.94,2.45,0,.12,.44,.51,silver,0,.212);
      contact(0,0,10,1,2.68);
      contact(-3.34,0,3.4,1.8,1.28);
      break;
    }
    case 'ube-467': { // WIG - A
      const curl=(v,t)=>[.64*cos(t),.04+3.94*v-.4*v**6+.785*sin(t)*v**5,-.545+1.71*v**6+.655*sin(t)*(1-v**5)];
      grid(36,32,(u,v)=>curl(v,u*tau),silver);
      each(6,i=>tube(g.path(28,t=>curl(i/6,t*tau)),.012,blue,true,5,30));
      face(g.path(36,t=>curl(1,t*tau)),light);
      tube(g.path(36,t=>curl(1,t*tau)),.035,dark,true);
      D(0,-.545,-.1,.17,.675,blue,.655);
      contact(0,-.545,1.35,1.31,3.9);
      break;
    }
    case 'ube-470': { // Cosmic Series '87 (The Message of Four Seasons)
      for(const s of sides){
        foot(s*.39,-1.94,.74,.91,2.42,chalk);
        grid(18,2,(u,v)=>[s*(.02+.38*sin(PI*u)),2.89-.47*cos(PI*u),-2.395+.91*v],ash);
        loft(18,4,(u,t,j)=>[s*(j<2?.02+.38*sin(PI*u):.76),2.89-.47*cos(PI*u),-1.94+(j%3?.455:-.455)],chalk,false);
        B(s*.39,3.58,-1.94,.74,.44,.91,chalk);
      }
      foot(0,.26,.84,.65,.26,sand);
      L([0,.39,1.72],[0,.39,2.5],.39,chalk,.39,24);
      contact(0,2.1,.8,.8,.8);
      break;
    }
    case 'ube-471': { // Cosmic View Ⅰ
      foot(-2.1,0,1.8,1.8,.72,ash);
      B(-2.1,1.84,0,1.8,.82,1.85,sand);
      each(3,i=>{
        const a=i*2-2;
        for(const s of sides){
          B(a,1.07+s*.355,0,2,.036,.11,0x407e86);
          B(a+s*.979,1.07,0,.035,.7,.11,0x578d8e);
        }
        each(6,j=>B(a, .79+j*.096,0,1.94,.022,.055,0x86c2c7));
        B(a,.35,0,1.99,.7,.24,0x477d78);
      });
      contact(0,0,6,.3,1.45);
      break;
    }
    case 'ube-472': { // Unazuki
      const trunk=v=>[.16*sin(5*v)-.06*v,7.3*v,.036*sin(v*13)];
      each(24,i=>L(trunk(i/24),trunk((i+1)/24),.117-i*.0041,iron,.113-i*.0041,9));
      each(9,i=>tube(g.path(20,v=>{
        const [a,y,b]=trunk(v);
        return [a+(.114-.098*v)*cos(i*.7+v),y,b+(.114-.098*v)*sin(i*.7+v)];
      }),.009,i%3?0x594c40:coal,false,4,23));
      each(6,i=>{
        const [a,y,b]=trunk(.23+i*.128);
        L([a,y,b],[a+(i%2?.13:-.12),y+.28,b+.04],.043,iron,.012);
      });
      D(0,0,-.15,.22,.15,iron,.12);
      post(0,0,.25,7.3);
      break;
    }
    case 'ube-476': { // Mountain Scape 73-2
      for(const s of sides){
        each(11,i=>{
          const r=2.38-.145*i;
          loft(1,38,(v,t)=>[s*(2.03+.03*i)+r*cos(t)*(1+.09*sin(3*t)),i*.052+v*.052-.03,(r+.249)*sin(t)+.38*s],i%2?0x244942:0x33534a);
        });
        post(s*2,.38*s,2.45,.56);
      }
      O(-2.32,.5,-.38,.56,.5,.56,light);
      for(const s of sides){
        L([1.55,.58,.38+s*.32],[3,.58,.38+s*.32],.3,silver,.3,22);
        B(2.27,.51,.38+s*.32,1.48,.16,.62,blue);
      }
      break;
    }
    case 'ube-477': { // Floating Stone
      foot(-3.36,0,.53,.92,4.6,chalk);
      foot(1.12,0,5,.16,1.31,0x773629);
      B(1.12,1.29,0,5,.05,.23,rust);
      rock(-2.24,1.58,0,1.01,.55,.54,sand,2);
      contact(-2.25,0,1.88,1,2.16,0,.99);
      each(17,i=>B(-1.23+i*.28,.51+.18*sin(i),.083,.017,.61+.28*cos(i),.012,0x6a3628));
      break;
    }
    case 'ube-478': { // Endless Core
      foot(0,0,1.42,1.08,.67,blue);
      O(0,1.34,0,.51,.51,.51,light);
      for(const s of sides){
        each(7,i=>{
          const edge=t=>.16*(i%2?1:-1)*(2*t-1)+s*.036;
          loft(1,4,(t,a,j)=>[j<2?s*.7:edge(t),.67+(i+t)*.205,j%3?.54:-.54],i%2?silver:0xa8b7bd);
        });
        B(s*.38,2.16,0,.65,.16,.98,light);
        B(.708*s,1.48,0,.021,.57,.38,dark);
      }
      contact(0,0,1.43,1.1,2.24);
      break;
    }
    case 'ube-499': { // Harmony with the breeze
      each(3,i=>{
        const a=1.45*cos(i*tau/3),b=.821*sin(i*tau/3);
        tube([[a,grade(a,b)-.1,b],[a*.79,2.8,b*.8],[a*.38,4.3,b*.35],[0,4.84,0]],.093,rust);
        post(a,b,.36,2.8);
      });
      L([0,4.7,0],[0,5.24,0],.11,dark);
      for(const s of sides)loft(18,8,(v,t)=>[s*4.75*v,5.2+.715*v+.17*sin(v*PI)+.085*cos(t),.54*(1-v*.97)*sin(t)+.24*v*v],silver);
      break;
    }
    case 'ube-501': { // The Memory of the Wind No.6
      foot(0,0,.98,.6,.86,chalk);
      for(const s of sides){
        loft(30,16,(v,t)=>[.27*s+(.221-.037*sin(PI*v))*cos(t),.82+3.68*v,.287*sin(t)+s*.019],chalk);
        tube([[s*.18,.85,.24],[s*.17,2,.235],[s*.21,4.39,.26]],.023,sand);
      }
      O(0,4.45,0,.49,.51,.296,chalk);
      contact(0,0,.98,.6,4.96);
      break;
    }
    case 'ube-514': { // A Spider's Thread
      // Ube's three views show a cylindrical skirt, a gated rear opening
      // and an inclined web set into a round cut through the curved crown.
      const r=2.475,h=1.515,tilt=.664,web=.876,delta=Math.asin(web/r);
      const rimDepth=sqrt(r*r-web*web),steel=0x67747d,trim=0xdfe3df;
      const span=tau/16;
      const wall=(t,y,dr=0)=>{
        const radius=sqrt(Math.max(0,r*r-Math.max(y-h,0)**2))+dr;
        return [radius*sin(t),y,radius*cos(t)];
      };
      const gate=y=>Math.max(0,.433-Math.max(y-2.47,0)*1.118);
      const levels=[-.14,.125,h,1.94,2.47,2.857,3.48,3.77,3.936,3.99];
      for(let i=0;i<=14;i++)levels.push(h+r*sin(tilt-delta*cos(PI*i/14)));
      levels.sort((a,b)=>a-b);
      const limits=y=>{
        const dy=y-h,rad=sqrt(Math.max(0,r*r-Math.max(0,dy)**2));
        const gap=dy>0&&rad>.01?Math.acos(Math.min(1,(rimDepth-dy*sin(tilt))/(rad*cos(tilt)))):0;
        return [gap,PI-Math.asin(gate(y)/Math.max(.5,rad))];
      };
      // Split the panels at both openings, including the silver frame strips.
      for(let j=0;j<levels.length-1;j++){
        const y=levels[j],z=levels[j+1],[a,b]=limits(y),[c,d]=limits(z);
        for(const sign of sides){
          function band(l,u,dr,col){
            const cut=(t,m,n)=>sign*Math.max(m,Math.min(n,t));
            if(u<=Math.min(a,c)||l>=Math.max(b,d))return;
            face([wall(cut(l,a,b),y,dr),wall(cut(u,a,b),y,dr),
              wall(cut(u,c,d),z,dr),wall(cut(l,c,d),z,dr)],col);
          }
          each(16,i=>band(i*span/2,(i+1)*span/2,0,[0xbcc5c8,0xb7c1c5,0xb1bcc1,0xbac4c8][i>>2]));
          each(8,i=>{
            const t=span*(i+.5);
            band(t-.012,t+.012,.016,steel);
          });
        }
      }
      for(const y of [.12,h,2.857,3.65])for(const s of sides){
        const [a,b]=limits(y);
        grid(24,1,(u,v)=>wall(s*(a+(b-a)*u),y+.043*v,.024),steel);
        grid(32,1,(u,v)=>wall(s*(a+(b-a)*u),y+.014*v,.03),trim);
      }
      for(let i=-3;i<=3;i++){
        const x=i*.144,z=-sqrt(r*r-x*x);
        const top=2.857-abs(x)*.9;
        L([x,0,z],[x,h,z],i%3?.012:.023,trim,.014,5);
        L([x,h,z],[x,top,-sqrt(r*r-x*x-(top-h)**2)],.014,trim,.014,5);
      }
      for(const s of sides){
        line([s*.433,2.47,-2.252],[0,2.857,-2.09],.027,steel);
        line([s*.433,0,-2.438],[s*.433,h,-2.438],.024,steel);
      }
      line([-.438,h,-2.438],[.438,h,-2.438],.021,steel);
      const hole=(x,y,z=0)=>[x,h+sin(tilt)*(rimDepth+z)+cos(tilt)*y,cos(tilt)*(rimDepth+z)-sin(tilt)*y];
      const webPt=(t,q,z)=>hole(q*cos(t),q*sin(t),z);
      grid(48,1,(u,v)=>webPt(u*tau,web-.02+v*.056,.012),steel);
      grid(48,1,(u,v)=>webPt(u*tau,web-.027+v*.019,.018),trim);
      grid(48,1,(u,v)=>webPt(u*tau,web-.026,-.11*v),dark);
      // A dark inner lining keeps the web legible in ambient light.
      for(const s of sides){
        grid(12,5,(u,v)=>wall(s*(.58+u*(PI-.58-.206)),.12+3.48*v,-.074),0x282631);
        grid(12,2,(u,v)=>wall(s*(.58+u*(PI-.58)),3.60+.22*v,-.084),0x282631);
      }
      // Thin two-sided ribbons keep the web legible without tube tessellation.
      each(12,i=>{
        const t=i*tau/12;
        grid(1,1,(u,v)=>webPt(t+(v-.5)*.016/(.043+u*.836),.043+u*.836,.009),light);
        each(7,j=>{
          const r0=.119+.103*j;
          grid(2,1,(u,v)=>webPt(t+u*PI/6,r0*(1-.052*sin(PI*u))+.011*v,.011),trim);
        });
      });
      const body=hole(0,-.006,-.004);
      O(...body,.083,.126,.064,iron,0,-tilt,8);
      O(...hole(0,.115,0),.056,.055,.05,coal,0,0,6);
      for(const s of sides)each(4,i=>{
        const joint=hole(.165*s,.103*i-.11,.033);
        line(hole(0,.063*i-.041,0),joint,.014,coal);
        line(joint,hole((.28-.054*abs(i-1.5))*s,.233*i-.28,0),.009,iron);
      });
      D(0,0,-.11,.245,2.454,0xd2cabb,2.454,32);
      line([0,.14,body[2]],[body[0],body[1],body[2]],.008,silver);
      // Sixty-eight small casts. Five on the thread, the rest converging
      // across the pale bed. The count on the thread is estimated.
      each(68,i=>{
        const climb=i<5,t=(i-5)*2.399963,rho=climb?0:2.13*sqrt((i-4)/63);
        const x=climb?.045*cos(i*2.3):rho*cos(t),z=climb?body[2]-.025:rho*sin(t);
        const y=climb?.58+i*.47:.22;
        const dx=climb?0:-.031*cos(t),dz=climb?-.015:-.031*sin(t);
        if(!climb){
          // Close the floor poses with two small connected faceted forms.
          const p=(j,v)=>[x+.041*cos(j*PI/2)+dx*v,y+.045*v,z+.041*sin(j*PI/2)+dz*v];
          each(4,j=>{
            face([p(j,-1),p(j+1,-1),p(j+1,1),p(j,1)],iron);
            face([p(j,1),p(j+1,1),[x+dx,y+.109,z+dz]],0x997654);
          });
          return;
        }
        L([x-dx,y-.041,z-dz],[x+dx,y+.038,z+dz],.034,iron,.047,5);
        L([x+dx,y+.042,z+dz],[x+dx,y+.105,z+dz],.048,0x926e50,.037,5);
        for(const s of sides){
          line([x,y+.033,z],[s*.046,y+.12+s*.03,body[2]],.016,iron);
          line([x,y-.038,z],[x+.045*s,y-.113,z-.016],.017,iron);
        }
      });
      post(0,0,2.49,3.99);
      break;
    }
    case 'ube-520': { // Beat
      foot(0,0,1.56,.7,.27,ash);
      grid(64,26,(u,v)=>{
        const t=u*tau,r=.616+.35*cos(v*tau);
        return [1.1387*r*cos(t),1.234+r*sin(t)+.29*(.966-r),.349*sin(v*tau)];
      },coal);
      hoop(0,1.43,0,.27,.017,blue);
      contact(0,0,2.2,.7,2.2);
      break;
    }
    case 'ube-521': { // Koh-Ei-Tai (Object of Light and Shadow)
      foot(0,0,1.36,1.36,.16,ash);
      D(0,0,.16,.89,.72,silver,.72,8);
      D(0,0,1.05,.78,.72,0xd99819,1.4,8);
      D(0,0,1.83,.82,1.4,0xffdc56,.33,8);
      B(0,1,.91,.67,1.8,.07,light,0,0,.39);
      B(.24,1,1,.055,.21,.14,dark);
      post(0,0,1.39,2.65);
      break;
    }
    case 'ube-524': { // The City
      foot(0,0,.84,.84,5.23,blue);
      each(31,i=>B(0,.08+i*.171,0,.9,.055,.9,i%4?light:silver));
      each(4,i=>{
        frame(0,0,i*PI/2);
        each(6,j=>B(j*.157-.393,2.65,.436,.024,5.3,.025,silver));
      });
      break;
    }
    case 'ube-526': { // Konzai (Exterior-a-Interior)
      for(const s of sides){
        foot(s*.691,-.17,.218,1.2,2.4,blue);
        B(s*.394,1.65,-.73,.67,1.1,.065,dark);
        B(0,1.65+s*.33,-.73,.17,.54,.066,dark);
      }
      B(0,2.29,-.16,1.6,.22,1.19,silver);
      B(0,1.07,0,1.57,.12,1.4,light);
      L([-.79,1.32,.51],[.79,1.32,.51],.264,silver,.264,30);
      grid(2,22,(u,v)=>[1.4*u-.7,.07+.97*v,.55-.56*sin(PI*v)],silver);
      contact(0,0,1.6,1.55,1.57);
      break;
    }
    case 'ube-532': { // Sun Saddle '87
      const saddle=(u,v)=>[4.3*u-2.15,.49-.18*sin(PI*u)*sin(PI*v),(.46+.19*sin(PI*u))*(2*v-1)];
      grid(32,14,saddle,0x434652);
      each(4,i=>grid(28,1,(u,v)=>{
        const [a,y,b]=i<2?saddle(u,i):saddle(i-2,u);
        return [a*(1-.13*v),y-.55*v,b*(1-.21*v)];
      },coal));
      each(47,i=>tube(g.path(9,t=>saddle(.03+i*.02,t*1.11)),.004,i%4?blue:light,false,3,9));
      contact(0,0,4.3,1.3,.5);
      break;
    }
    case 'ube-538': { // Work 1969 — Reversed Smoke
      for(const s of sides){
        const a=s*1.01,b=-s*.56;
        D(a,b,grade(a,b)-.15,5.15-grade(a,b),.38,silver,.38,26);
        rim(a,4.94,b,.38,.026,blue);
        post(a,b,.4,5);
        loft(26,16,(u,t)=>{
          const r=.15+.15*sin(u*PI)**2+.11*cos(4*PI*u);
          return [s*(1.75-3.5*u),.31+r*sin(t)+.1*sin(u*tau),s*(.81+.38*sin(PI*u))+r*cos(t)];
        },light);
      }
      contact(0,0,3.5,3.2,.64);
      break;
    }
    case 'ube-539': { // Work 65-3
      each(7,i=>D((i-3)*.35,0,-.08,.69,.18,sand,.172,12));
      each(3,i=>{
        const a=(i-1)*.833;
        const shape=(t,j)=>Math.sign(t)*abs(t)**(j===1?.99:.38);
        loft(36,4,(v,t,j)=>{
          const w=j<2?.41:.16+.055*i;
          return [a+w*shape(cos(v*tau),j<2?0:i),1+(j<2?.4:.29)*shape(sin(v*tau),j<2?0:i),j%3?.2:-.2];
        },i===1?sand:chalk,false);
      });
      contact(0,0,2.5,.4,1.4);
      break;
    }
    case 'ube-541': { // Three Oblong Blocks
      for(const s of sides){
        frame(1.877*s,-.35,s*PI/6);
        foot(0,0,3.95,1.51,1.07,blue);
        B(0,1.05,0,3.95,.04,1.51,silver);
        B(0,.51,.757,3.94,.96,.012,0x85919b);
      }
      frame();
      B(0,1.635,1.23,4.02,1.13,1.48,silver);
      B(0,1.082,1.23,4.02,.024,1.49,dark);
      contact(0,1.23,4.02,1.48,2.2,0,1.07);
      break;
    }
    case 'ube-542': { // Mountain and River
      each(10,(i,v)=>{
        const a=(i-4.5)*.434,y=.39+.71*sin((i+.5)*PI/10),b=.11*cos(i*.48);
        const c=[ash,coal,0xb5816d,chalk][i%4],t=.49*sin(i*.39)-.14;
        B(a,y,b,.445,1.31,1.05,c,0,t,.33*cos(i*.66));
        for(const s of sides)B(a+s*.22,y+s*.33,b,.29,.29,1.09,c,0,t,.33*cos(i*.66));
        contact(a,b,.49,1.54,y+.78);
      });
      break;
    }
    case 'ube-545': { // Spiral (120°)
      for(const s of sides)each(3,i=>{
        const spiral=(u,v)=>{
          const t=i*tau/3+u*4.6+v*1.29;
          return [s*4.3*(1-u),-.31+2.24*sin(u*PI/2)+.565*cos(t),.565*sin(t)];
        };
        grid(42,7,spiral,i===1?blue:silver);
        tube(g.path(29,v=>spiral(v*29/28,0)),.02,light,false,5,32);
      });
      each(14,i=>contact((i-6.5)*.611,0,.62,1.16,.36+2.21*sin(PI*(i+.5)/14)));
      break;
    }
    case 'ube-547': { // Working Point
      frame(.91,0,PI/2);
      for(const s of sides)foot(.64*s,.83,.33,.79,2.5,sand);
      B(0,2.29,.83,1.01,.42,.79,ash);
      foot(0,.83,1.01,.79,.27,ash);
      foot(0,2.3,.95,1.8,.58,sand);
      each(5,i=>{
        const a=.17*sin(i*4),b=-.16-i*1.145;
        rock(a,grade(a,b)+.12,b,.59-i*.048,.37-i*.035,.47,i%2?ash:sand,i);
        post(a,b,.57,.51);
      });
      break;
    }
    case 'ube-548': { // SEED Proliferation
      // Extend only the buried edge on downhill paving. Keep the top at +.21 m.
      let bottom=-.11;
      each(28,i=>{const t=tau*i/28;bottom=Math.min(bottom,grade(.96*cos(t),.96*sin(t))-.02)});
      D(0,0,bottom,.21-bottom,.96,blue,.96,28);
      // Fit the sampled shell to the 2 m collection envelope, including the seams.
      const rows=44;
      const profile=v=>(.19+.81*(1-Math.exp(-25*(v-.51)**2)))*
        sqrt(Math.max(0,1-(Math.max(0,abs(v-.5)-.304)/.196)**2));
      let widest=0;
      for(let j=0;j<=rows;j++)widest=Math.max(widest,profile(j/rows));
      const seed=v=>profile(v)/widest;
      grid(44,rows,(u,v)=>{
        const r=seed(v);
        return [r*cos(tau*u),.07+5.58*v,r*sin(tau*u)];
      },silver);
      each(4,i=>rim(0,.67+1.12*i,0,seed((.6+1.12*i)/5.58),.01,blue));
      post(0,0,1,5.65);
      break;
    }
    case 'ube-550': { // Fastened Pyramid
      const stone=(u,v)=>{
        const r=.8*(1-.72*v**1.7),t=u*tau;
        return [r*cos(t),1.4*v,r*.877*sin(t)];
      };
      grid(48,22,stone,0x635960);
      D(0,0,1.385,.015,.23,0x635960);
      for(const s of sides)each(2,i=>tube(g.path(50,u=>stone(u,.31+i*.34+s*.174*sin(tau*u+i))),.024,coal,true,6,60));
      post(0,0,.81,1.4);
      break;
    }
    case 'ube-552': { // Thinking Space 9·69
      // Fibreglass shell with a rolled, capsule-shaped doorway. Leave the
      // top open and split the wall contacts so the opening stays passable.
      const wall=(t,y,r)=>[r*sin(t),y,r*cos(t)];
      const half=.82,steel=0x9ca7b1;
      const opening=(t,s)=>s>0?1.92+.431*sqrt(Math.max(0,1-(t/half)**2)):
        .428-.40*sqrt(Math.max(0,1-(t/half)**2));
      function panel(t,u,a,b,c,d){
        const hue=.5+.5*cos(2*t+.47),outer=hue>.76?0xe4e7e6:hue>.2?0xc9cfd0:0xaebac3;
        for(const r of [.745,.713])
          face([wall(t,a,r),wall(u,b,r),wall(u,d,r),wall(t,c,r)],r>.73?outer:0x5e666e);
      }
      each(36,i=>{
        const t=half+(tau-2*half)*i/36,u=half+(tau-2*half)*(i+1)/36,m=(t+u)/2;
        panel(t,u,-.09,-.09,12.2,12.2);
        frame(.729*sin(m),.729*cos(m),m);
        contact(0,0,.103,.047,12.2);
        frame();
      });
      each(16,i=>{
        const t=-half*cos(PI*i/16),u=-half*cos(PI*(i+1)/16);
        const a=opening(t,1),b=opening(u,1),c=opening(t,-1),d=opening(u,-1);
        panel(t,u,a,b,12.2,12.2);
        panel(t,u,-.09,-.09,c,d);
        for(const [y,h] of [[a,b],[c,d]])
          face([wall(t,y,.712),wall(t,y,.746),wall(u,h,.746),wall(u,h,.712)],steel);
      });
      for(const t of [-half,half])line(wall(t,.428,.73),wall(t,1.92,.73),.022,steel);
      for(const y of [.042,12.179])grid(48,1,(u,v)=>wall(tau*u,y,.747-.036*v),steel);
      for(const y of [2.46,5.11,7.73,10.36,12.14])
        grid(48,1,(u,v)=>wall(tau*u,y+.018*v,.748),steel);
      // Ube City describes progressively smaller 空 signs on the outside.
      // Their spacing and elevations are estimated. Wrap each stroke to the drum.
      const strokes=[[0,0,0,.17],[-.34,-.05,.34,-.05],[-.33,-.05,-.33,-.22],
        [.33,-.05,.33,-.22],[-.1,-.16,-.27,-.33],[.1,-.16,.26,-.32],
        [-.24,-.43,.24,-.43],[0,-.43,0,-.7],[-.32,-.7,.32,-.7]];
      each(7,i=>{
        const scale=1.04*.84**i,level=3.57+1.305*i;
        const p=(u,v)=>[.762*sin(u*scale/.762),level+v*scale,.762*cos(u*scale/.762)];
        for(const [ax,ay,bx,by] of strokes){
          const n=Math.max(1,Math.ceil(abs(bx-ax)*scale/.18));
          const at=j=>p(ax+(bx-ax)*j/n,ay+(by-ay)*j/n);
          each(n,j=>line(at(j),at(j+1),.021*scale,0x53616b));
        }
      });
      break;
    }
    case 'ube-555': { // Weight
      grid(192,10,(u,v)=>{
        const t=u*tau,r=1.61+.099*sin(PI*v*1.6)-.44*v*v+.056*cos(48*t+.9*v);
        return [r*cos(t),v*(1.94+.055*sin(t*9)),r*sin(t)];
      },0xb66d47);
      rim(0,1.924,0,1.076,.047,0xc48457);
      D(0,0,1.64,.04,1.23,iron);
      post(0,0,1.72,2);
      break;
    }
    case 'ube-557': { // Gravity Space – Red
      D(0,0,-.08,.14,3.57,ash,.0+3.57,56);
      each(130,i=>{
        const a=i*2.4,r=sqrt(i/130)*3.42;
        D(r*cos(a),r*sin(a),.06,.047,.091,i%2?sand:chalk,.055,5);
      });
      const red=0xc42c20;
      foot(-2.97,0,.65,1.58,2.93,red);
      B(0,2.28,0,6.56,1.3,1.59,red,0,-.023);
      loft(1,3,(u,t,j)=>[[-.82,.04],[.82,.04],[0,1.65]][j].concat(1.56*u-.78),silver);
      grid(28,1,(u,v)=>[2.09+1.29*sin(PI*u/2),.06+1.97*cos(PI*u/2),1.59*v-.795],red);
      contact(0,0,6.73,1.62,3);
      break;
    }
    case 'ube-558': { // Gravity Defied Ring '03
      foot(-2,0,1.58,1.5,3.9,coal);
      B(-1.19,3.39,0,1.05,.31,.4,iron);
      L([-1.45,3.36,0],[-.91,3.36,0],.23,silver);
      loft(64,4,(v,t,j)=>{
        const r=j<2?2:1.76;
        return [.8+r*cos(tau*v),j%3?3.89:3.03,r*sin(tau*v)];
      },dark,false);
      rim(.8,3.868,0,1.976,.026,blue);
      contact(.8,0,4,4,3.91,0,3);
      break;
    }
    case 'ube-559': { // Circulation / Möbius
      foot(0,0,.78,.2,.53,ash);
      L([0,.53,0],[0,.53,.09],.33,ash,.33,24);
      B(0,.66,0,.66,.36,.2,ash);
      each(3,i=>{
        const at=(v,r,b=0)=>[r*sin(tau*(i+v)/3),1.405+r*cos(tau*(i+v)/3),b];
        const c=i%2?blue:silver;
        tube([at(-.19,.49),at(.04,.461),at(.27,.444),at(.46,.48)],.039,c);
        O(...at(.06,.46),.081,.09,.064,c,-i*tau/3,0,9);
        O(...at(-.09,.4,.02),.048,.056,.052,light,0,0,9);
        O(...at(-.103,.4,.071),.009,.012,.011,silver,0,0,6);
        for(const s of sides){
          tube([at(.01,.454),at(-.19,.45+s*.065),at(-.43,.49)],.021,light);
          each(15,j=>L(at(.17+j*.027,.447+s*.041,-.053),at(.17+j*.027,.447+s*.041,.054),.026-j*.00075,j%2?blue:silver,.022,5));
          O(...at(.568,.49,.015*s),.037,.02,.022,light,0,0,6);
        }
      });
      contact(0,0,1.13,.22,1.97,0,.82);
      break;
    }
    case 'ube-566': { // STARDUST 95-X-3
      for(const s of sides)for(const t of sides){
        const a=s*.43,b=t*.86;
        L([a,grade(a,b)-.09,b],[a,4.98,b],.052,iron);
        each(6,i=>line([a,i*.8,b],[-a,(i+1)*.8,b],.025,rust));
      }
      each(32,i=>{
        const a=.17*sin(i*3),y=.27+i*.14,b=.69*cos(i*4.1),r=.16+.118*abs(cos(i));
        grid(12,4,(u,v)=>{
          const ring=r+.038*cos(tau*v),dy=ring*sin(u*tau),dz=.038*sin(v*tau);
          return [a+ring*cos(u*tau),y+dy*cos(i*.38)-dz*sin(i*.38),b+dz*cos(i*.38)+dy*sin(i*.38)];
        },i%3?iron:rust);
        B(a,y,b,.33,.112,.43,i%4?iron:ash,i,0,i*.27);
        line([a,y,b],[.42*Math.sign(a),y+.21,.85*Math.sign(b)],.04,blue);
        each(6,j=>B(a+r*sin(j*PI/3),y+r*cos(j*PI/3),b,.077,.06,.09,0x896847,0,j));
      });
      contact(0,0,1,2,5);
      break;
    }
    case 'ube-578': { // A Balance of the Sky
      rock(.42,1.21,0,.61,1.38,.56,0x88735e);
      B(.35,2.5,0,.37,.16,.37,dark);
      B(0,2.62,0,3.2,.09,.46,light);
      rock(-1.29,2.89,0,.31,.26,.33,0xb89063,4);
      rock(.96,2.9,0,.61,.3,.49,0x927349,1);
      B(-.79,2.59,.233,1.25,.032,.012,blue);
      post(.42,0,.68,2.65);
      contact(0,0,3.2,1,3.2,0,2.55);
      break;
    }
    case 'ube-597': { // Let’s Sail to the Moon
      rock(.15,.58,0,1.15,.68,.82,0x8e7965);
      loft(36,24,(v,t)=>{
        const r=sin(v*PI)**.54;
        return [4*v-2,2.43-.94*v-.35*r+.35*r*sin(t),1.07*r*cos(t)];
      },coal);
      grid(32,8,(u,v)=>[4*u-2,2.43-.94*u+.035*sin(v*PI),1.05*sin(u*PI)**.58*(v*2-1)],ash);
      each(8,i=>B(.21*i-.88,2.16-i*.049,0,.085,.14,.88,sand,0,-.23));
      post(.1,0,1.18,1.21);
      contact(0,0,4,2.15,2.5,0,1);
      break;
    }
    case 'ube-603': { // Under Current
      foot(0,0,2.84,2.3,3.26,0x716968);
      B(0,3.49,0,3.6,.62,3,ash);
      each(12,i=>{
        const a=(i-5.5)*.225;
        B(a,1.48,1.155,.21,2.94,.14,i%2?iron:dark);
        each(10,j=>{
          const y=.16+j*.289,r=.075+.08*abs(sin(i*12+j*6.7));
          L([a,y,1.17],[a+.045*cos(j),y+.06,1.29+.09*sin(i*j)],r,[sand,ash,0x554e48][(i+j)%3],.071,5);
        });
      });
      each(9,i=>line([-1.42,.27+i*.327,1.401],[1.42,.27+i*.327,1.401],.014,iron));
      contact(0,0,3.6,3,3.8,0,3.18);
      break;
    }
    case 'ube-606': { // Transfiguration “LINK” VII
      foot(0,0,1.57,1.57,.22,coal);
      D(0,0,.22,.94,.68,coal,.49,20);
      each(30,i=>loft(1,3,(v,t)=>{
        const a=tau*(i+v*.994)/30,b=t+a*4/3,r=.83+.39*cos(b);
        return [r*sin(a),2.38+r*cos(a),.854*sin(2*a)+.39*sin(b)];
      },i%3?silver:0x98acb8));
      contact(0,0,2.4,2.4,3.6,0,1.06);
      break;
    }
    case 'ube-611': { // Docking No.26
      grid(80,20,(u,v)=>{
        const r=.39+2.11*v;
        return [r*sin(tau*u),.018+.76*(1-v**.72),r*cos(tau*u)];
      },silver);
      grid(40,1,(u,v)=>[(.31+.08*v)*cos(tau*u),.2+.58*v,(.31+.08*v)*sin(tau*u)],blue);
      D(0,0,.195,.022,.31,0x8abfdc,.38,40);
      rim(0,.76,0,.4,.024,light);
      each(24,i=>{
        const t=tau*i/24;
        tube(g.path(10,v=>[(.39+2.11*v/.9)*sin(t),.019+.76*(1-(v/.9)**.72),(.39+2.11*v/.9)*cos(t)]),.007,blue,false,4,10);
      });
      post(0,0,2.49,.76);
      break;
    }
    case 'ube-626': { // Twisted Rods ’81-A-B
      for(const s of sides){
        loft(38,3,(v,t)=>{
          const p=t+s*PI*v+.35,r=.41;
          return [5*v-2.5,.38+.38*sin(PI*v)+s*.425*sin(PI*v)+r*cos(p),s*1.09*cos(PI*v)+r*sin(p)];
        },s>0?chalk:0xc9c4b6);
        each(8,i=>contact((i-3.5)*.625,s*1.09*cos(PI*(i+.5)/8),.72,1.05,1.17+s*.425*sin(PI*(i+.5)/8)));
      }
      break;
    }
    case 'ube-640': { // Monument
      foot(0,0,.91,.43,2.08,iron);
      each(2,i=>{
        B(0,1+i*2,0,1.14,1.934,.55,0x845c4d);
        for(const s of sides)each(17,j=>{
          B(s*(.566+.024*sin(j*5)),.083+i*2+j*.115,0,.113,.147,.49,j%3?0x875f50:0x744f43,.06*cos(j),.18*sin(j));
        });
      });
      contact(0,0,1.3,.55,4);
      break;
    }
    case 'ube-657': { // Future-Telling Table
      foot(0,0,1.35,1.04,.28,coal);
      loft(1,36,(v,t)=>{
        const squish=a=>Math.sign(a)*abs(a)**.46;
        return [.9*squish(cos(t)),.24+.26*v,.745*squish(sin(t))];
      },0x44414a);
      each(11,i=>each(21,j=>{
        const a=(j-10)*.071,b=(i-5)*.108;
        // Inlaid strokes sit above the table. No invisible undersides.
        const mark=(z,w,d,c,t)=>{
          const p=(x,y)=>[a+x*cos(t)+y*sin(t),.502,z+y*cos(t)-x*sin(t)];
          face([p(-w,-d),p(-w,d),p(w,d),p(w,-d)],c);
        };
        mark(b,.0065,.026,ash,(i%2?.12:.7)*cos(i*j));
        if(i%2)mark(b-.033,.009,.009,sand,.78);
        mark(b+.009,.023,.0045,ash,.36*sin(j));
      }));
      contact(0,0,1.8,1.49,.52);
      break;
    }
    case 'ube-659': { // Untitled No.95 1985
      D(0,0,-.14,2.24,.156,blue,.113,20);
      D(0,0,1.88,.23,.31,dark,.38,18);
      B(0,2.66,0,3.06,1.28,2.34,0x752d23);
      for(const s of sides){
        B(0,2.029,s*1.167,3.06,.059,.026,iron);
        B(1.516*s,2.66,0,.034,1.28,2.34,rust);
        each(9,i=>D((i-4)*.32,s,2,.035,.025,iron,.025,6));
      }
      post(0,0,.21,2.1);
      contact(0,0,3.06,2.34,3.3,0,1.99);
      break;
    }
    case 'ube-664': { // Forest (杜)
      for(const s of sides){
        const a=1.08*s,b=.27*s;
        for(const t of sides){
          const x=a+t*1.43,y=grade(x,b);
          L([x,y-.1,b],[x,4.31,b],.226,0x993422,.219,18);
          D(x,b,y-.03,.12,.261,iron,.26,14);
          post(x,b,.27,4.31);
        }
        loft(38,12,(u,t)=>{
          const r=1.43+.22*sin(t);
          return [a+r*cos(PI*u),4.3+r*sin(PI*u),b+.33*cos(t)];
        },0xb74728);
        grid(30,7,(u,v)=>[a+1.43*cos(PI*u),4.3+1.43*sin(PI*u)-v*.48*sin(PI*u),b+.36*cos(PI*v)],rust);
      }
      break;
    }
    case 'ube-670': { // Re-Creation
      hoop(0,2.48,0,2.42,.067,iron,0,0,56);
      for(const s of sides)hoop(0,2.48,.41*s,2.32,.038,iron);
      each(24,i=>{
        const t=i*tau/24;
        line([0,2.48,0],[2.42*cos(t),2.48+2.42*sin(t),0],.023,iron);
        line([2.32*cos(t),2.48+2.32*sin(t),-.41],[2.32*cos(t),2.48+2.32*sin(t),.41],.037,rust);
      });
      each(26,i=>{
        const t=i*2.4,r=2.04*sqrt(i/25),a=r*cos(t),y=2.48+r*sin(t),b=.23*sin(i);
        grid(10,4,(u,v)=>{
          const ring=.307+.026*cos(v*tau);
          return [a+ring*cos(u*tau),y+ring*sin(u*tau),b+.026*sin(v*tau)];
        },i%3?iron:blue);
        each(4,j=>B(a+.139*cos(t+j*PI/2),y+.139*sin(t+j*PI/2),b,.273,.068,.048,i%4?iron:rust,0,t+j*PI/2,.38));
      });
      foot(0,0,1.55,1.5,.21,iron);
      contact(0,0,4.94,1.02,5);
      break;
    }
    case 'ube-673': { // Upheaved Layers
      each(12,i=>{
        const point=(v,t)=>{
          const y=(i+v*.977)/12,r=1-.16*y+.036*sin(19*y+t*3);
          const sq=a=>Math.sign(a)*abs(a)**.45;
          return [1.45*r*sq(cos(t)),y*(1.86+.12*sin(t*3))+.071*sin(6*t+8*y)*sin(y*PI),.72*r*sq(sin(t))];
        };
        loft(2,36,point,[0xb96e44,0xba7950,0xcf8554,0xbd7448][i%4]);
        each(5,j=>line(point(0,j*tau/5+i*.14),point(1,j*tau/5+i*.14),.013,0x935239));
      });
      contact(0,0,2.94,1.47,2);
      break;
    }
    case 'ube-1844': { // Watching the Watchers
      each(6,i=>{
        const t=i*tau/6,a=1.65*sin(t),b=1.24*cos(t);
        frame(a,b,t+.43);
        const y=1.21+.26*sin(4*i),h=grade(0,0),c=i%2?0x70422f:0x59382e;
        for(const s of sides)B(s*.331,h+1,0,.57,2,.072,c);
        B(0,h+(y-.072)/2,0,.092,y-.072,.072,c);
        B(0,h+(y+2.072)/2,0,.092,1.928-y,.072,c);
        B(0,h+.031,0,1.24,.062,.15,iron);
        contact(0,0,1.23,.12,h+2);
      });
      break;
    }
    case 'ube-1872': { // Forest (森)
      each(3,i=>{
        const a=(i-1)*1.42,y=i===1?1.48:0;
        loft(32,4,(u,t,j)=>{
          const r=1.226+(j<2?.041:0);
          return [a+r*cos(PI*u),y+r*sin(PI*u),.88*(j%3?1:-1)];
        },i===1?0xaa4231:0x913729,false);
        for(const s of sides){
          const p=a+s*1.24;
          if(i===1)B(p,1.34,0,.072,.32,1.75,rust);
          else B(p,grade(p,0)/2-.035,0,.075,abs(grade(p,0))+.1,1.76,iron);
        }
      });
      contact(0,0,5.45,1.8,2.75);
      break;
    }
    case 'ube-2009': { // Self-consciousness
      // Ube 21658. The yellow opening faces local +Z (the path).
      // Mitred bronze rim, with a bevel on both lips and a darker inner wall.
      const corners=[[1,0],[0,1],[-1,0],[0,-1]];
      const profile=[
        [1.255,.700,-.175,0xd5a839],[1.255,.700,.175,0xffdc6b],
        [1.213,.676,.200,0xe6b33a],[.993,.549,.200,0xf8cd60],
        [.950,.525,.175,0x916421],[.950,.525,-.175,0xdbab47],
        [.993,.549,-.200,0xcd9530],[1.213,.676,-.200,0xe2b854]
      ];
      const rings=profile.map(([w,h,d])=>corners.map(([i,j])=>[i*w,.8+j*h,d+.09*i*w]));
      each(rings.length,i=>{
        const a=rings[i],b=rings[(i+1)%rings.length];
        each(4,j=>{
          const k=(j+1)%4;
          face([a[j],a[k],b[k],b[j]],profile[i][3]);
        });
      });
      // Bound the existing bronze in its own frame. The old 4.4 x 1.3
      // contact filled both empty corners right beside the hill path.
      // Keep the low aperture impassable and retain the original footing.
      const [half,halfHeight]=profile[0];
      const lip=Math.max(...profile.map(p=>Math.abs(p[2])));
      contact(0,0,2*half,2*(lip+.09*half),.8+halfHeight);
      function arm(x,w,y,rise,z,dr,r,delta,paint){
        loft(1,8,(v,t)=>{
          const radius=r+delta*v;
          return [x+w*v,y+rise*v+radius*cos(t),z+dr*v+radius*sin(t)];
        },paint);
        // Linear segments. Exact extrema of both edges occur at the ends.
        // Each short contact includes the complete tapered section.
        const n=Math.ceil(w/.35);
        for(let i=0;i<n;i++){
          const a=i/n,b=(i+1)/n;
          const lo=Math.min(z+dr*a-(r+delta*a),z+dr*b-(r+delta*b));
          const hi=Math.max(z+dr*a+r+delta*a,z+dr*b+r+delta*b);
          const top=y+r+Math.max((rise+delta)*a,(rise+delta)*b);
          contact(x+w*(a+b)/2,(lo+hi)/2,w/n,hi-lo,top);
        }
      }
      arm(-1.27,3.47,.21,1.10,-.21,-.27,.13,.04,0x645548);
      arm(-2.2,2.03,.46,-.32,.568,-.448,.082,.034,0x84653e);
      foot(0,0,.38,.57,.16,iron);
      L([0,.11,-.16],[0,.59,-.31],.068,0x645548,.061,6);
      contact(0,-.235,.136,.286,.658);
      break;
    }
    case 'ube-2225': { // block
      foot(0,0,2.2,1.8,1.25,light);
      each(4,i=>{
        frame(0,0,i*PI/2);
        const n=i%2?8:10,b=i%2?1.101:.901;
        each(3,j=>each(n,k=>{
          const a=(k-(n-1)/2)*.208,y=.295+j*.333;
          // A pale chamfer slopes into a dark inset on each face.
          const rim=(t,r,d)=>[a+cos(t)*r,y+sin(t)*r,b+d];
          grid(10,1,(u,v)=>rim(u*tau,.074-.013*v,.009-.008*v),ash);
          face(g.path(10,t=>rim(t*tau,.061,.001)),dark);
        }));
      });
      break;
    }
    case 'ube-2259': { // Unity of Opposites
      // Keep the marble rigid. Seat against both bottom vertices of each ring.
      const profile=(v,t)=>{
        const edge=Math.min(1,sqrt(Math.min(v,1-v)*38)),k=.59*(1-v)**2+.102*v;
        const y=.59+.39*sin(PI*v*.87)+k*edge*sin(t);
        return [4.5*v-2.25,(y-.093769275)*1.2/1.097867407,.5*edge*cos(t)];
      };
      let seat=-Infinity;
      each(49,i=>{
        for(const j of [16,17]){
          const [a,y,b]=profile(i/48,j*tau/22);
          seat=Math.max(seat,grade(a,b)-y);
        }
      });
      loft(48,22,(v,t)=>{
        const [a,y,b]=profile(v,t);
        return [a,seat+y,b];
      },light);
      each(9,i=>contact(i*.5-2,0,.5,1,seat+1.2));
      break;
    }
    case 'ube-654': { // MIURA ’78
      // Read the 176 cm dimension along the straight edge. The offset of the
      // two ends and the two narrow stone bridges follow the Ube front view.
      const stone=0xd5d4ce,lip=0xf3eee3,cut=0xb2b3b8;
      const pt=(u,y,z)=>[1.76*(u-.5)+.495*(.5-y)/.91,y,z];
      for(const s of sides){
        const edge=.495+s*.455;
        function section(u,j){
          const mid=1-abs(2*u-1),a=tau*(6*u+.131*s);
          const mouth=.05+.218*mid+.028*sin(a)+.009*sin(11*u+s);
          const neck=.012+.022*(1+cos(7*tau*u-.5*s));
          const y=[edge,edge-s*.009,.495+s*(mouth+.01),.495+s*mouth,
            .495+s*(mouth*.69+neck*.31),.495+s*(mouth*.22+neck*.78),.495+s*neck];
          const z=[.265,.275,.275,.267,.228,.134,0];
          const k=j<=6?j:12-j;
          return pt(u,y[k],j<=6?z[k]:-z[k]);
        }
        const tints=[lip,stone,lip,0xd8d5d0,cut,0x898d96];
        each(12,j=>grid(64,1,(u,v)=>section(u,j+v),tints[j<6?j:11-j]));
        const a=section(0,0),b=section(1,0);
        face([a,b,section(1,12),section(0,12)],s>0?lip:cut);
        for(const u of [0,1])each(6,j=>face([section(u,j),section(u,j+1),section(u,11-j),section(u,12-j)],j<2?stone:cut));
      }
      for(const u of [.249,.758])loft(6,12,(v,t)=>{
        const y=.495+.34*(v-.5),r=.086+.061*(2*v-1)**2;
        return [1.76*(u-.5)+r*cos(t),y,.035+1.21*r*sin(t)];
      },0xb7b7b6,false);
      foot(.247,0,1.795,.55,.038,0x59626c);
      B(.247,.037,0,1.78,.009,.541,silver);
      contact(0,0,2.26,.55,.95);
      break;
    }
    default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.48,metalness:.24
  }));
  const mesh=new T.Mesh(geo,material);
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
