// Metric sculpture studies. A single indexed mesh per installation, including
// the relief details. +Z is the local front, +Y up. No textures or scene timers.
import * as T from 'three';
import {sculpture} from './artGeometry.js';

export function nile({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,face,block,oval,beam,disk,hoop,tube}=sculpture(x,z,ground,store,offset);
  const {PI,sin,cos,abs,pow}=Math,tau=PI*2,both=[-1,1],mix=(a,b,s)=>a+(b-a)*s;
  const sq=t=>Math.sign(t)*pow(abs(t),.56);
  // Cross sections are [elevation,half width,half depth,forward shift,lateral shift].
  function rings(sections,n,inks,expo=1,wear=0){
    let previous;
    for(let j=0;j<sections.length;j++){
      const [y,w,d,z=0,x=0]=sections[j],next=[];
      for(let i=0;i<n;i++){
        const a=tau*i/n,u=sin(a),v=cos(a),k=1+wear*sin(12*i+1.7*j)*cos(i+j);
        next.push([x+w*Math.sign(u)*pow(abs(u),expo)*k,y+wear*sin(12*i+j),z+d*Math.sign(v)*pow(abs(v),expo)*k]);
      }
      if(previous)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        face([previous[i],previous[k],next[k],next[i]],inks[(j-1)%inks.length]);
      }
      previous=next;
    }
    face(previous,inks[0]);
  }
  const corners=(a,b,y,w,d)=>[[a-w,y,b-d],[a-w,y,b+d],[a+w,y,b+d],[a+w,y,b-d]];
  function tier(a,b,y,h,w,d,u,v,c){
    const p=corners(a,b,y,w,d),q=corners(a,b,y+h,u,v);
    for(let i=0;i<4;i++)face([p[i],p[(i+1)%4],q[(i+1)%4],q[i]],c);
    face(q,c);
  }
  switch(id){
  case 'nile-sphinx':{
    frame(0,0,PI/2);
    const clay=0xb98353,honey=0xe7bc86,sand=0xdbac74,buff=0xf3cf97,ochre=0xc28e59,dusk=0x93623e;
    // Longitudinal profile through the rump, saddle and shoulders.
    // Lehner, section 5.3. 72.55 m haunch to paw, 12.38 m at the
    // high point of the back. Last column sets the width of the upper bed.
    const stations=[[-36.275,0,1.3,0],[-35.5,4.62,4.5,.6],[-34,7.53,6.8,1.84],[-31,9.09,8.62,2.68],[-27,9.55,10.1,3.9],[-22,9.35,10.72,4.25],[-18,8.27,10.87,3.51],[-15,7.3,10.95,2.79],[-11.2,6.72,11.07,2.24],[-10.65,6.53,10.34,1.88],[-10.25,6.46,11.16,1.8],[-8,6.46,11.3,1.91],[-4,6.25,11.56,2.34],[0,6.35,11.72,3.5],[4,6.56,12.03,4.29],[6.85,6.68,12.38,4.75],[10,6.87,11.84,4.56],[13,6.36,10.69,3.72],[15.6,5.76,9.23,2.73],[17,4.75,7.85,1.7],[18.1,3.02,5.4,.65],[18.38,0,4.4,0]];
    const bands=[[-.17,.93,sand],[.08,1,honey],[.22,.99,sand],[.25,.986,ochre],[.38,.97,honey],[.47,.945,ochre],[.52,.958,sand],[.6,.926,clay],[.65,.92,ochre],[.695,.942,sand],[.8,.9,honey],[.88,.84,ochre],[.925,.75,sand],[1,0,honey]];
    for(const s of both){
      function skin(i,j){
        const [b,w,h,top]=stations[i],[u,r]=bands[j];
        return [s*((j===bands.length-1?top:w*r)+.007*w*sin(i*1.7+2*j)*r),u*h+.06*r*sin(.7*i+j),b];
      }
      for(let i=1;i<stations.length;i++)for(let j=1;j<bands.length;j++)
        face([skin(i-1,j-1),skin(i,j-1),skin(i,j),skin(i-1,j)],bands[j][2]);
      for(let i=1;i<stations.length;i++){
        const [a,,h]=stations[i],[b,,g]=stations[i-1],k=bands.length-1;
        face([[0,g,b],skin(i-1,k),skin(i,k),[0,h,a]],honey);
      }
      // Long front legs with a squared shoulder, inward ankle and four toes.
      const fore=[[6.8,5.2,1.45,4.65],[10.66,6.34,2.91,5.45],[14.2,6.04,2.41,4.14],[16.5,5.44,2.35,3.72],[20.5,4.65,2,2.86],[27.8,4.31,1.95,2.35],[31.7,4.2,2.04,2.68],[33.7,4.18,2.27,2.46],[35.4,4.18,2.12,1.88]];
      const p=(i,j)=>{
        const [z,x,w,h]=fore[i],a=PI*j/10;
        return [s*x+w*sq(cos(a)),h*sq(sin(a))-.14,z];
      };
      for(let i=1;i<fore.length;i++)for(let j=0;j<10;j++)
        face([p(i-1,j),p(i,j),p(i,j+1),p(i-1,j+1)],j===0||j===9?ochre:(j===1||j===8?sand:honey));
      for(const i of [0,fore.length-1])face(Array.from({length:11},(_,j)=>p(i,j)),sand);
      for(let j=0;j<4;j++){
        const a=s*(2.57+j*1.065);
        oval(a,.68,34.685-(s>0?.26:0),.632,1.07-.07*j,1.59-.075*abs(1-j),j%2?sand:honey,0,.12,10);
      }
      contact(4.43*s,26.4,4.34,19.64,2.25);contact(6.61*s,12.98,4.77,8.79,4.31);
      // Folded rear leg emerging from the rock.
      rings([[-.5,1.96,8,-20,7.11*s],[1.28,2.26,8.3,-20,7.03*s],[2.5,1.91,7.51,-21.34,7.31*s],[4.41,1.85,6.48,-23.3,7.25*s],[6.28,1.26,4.46,-26.25,7.07*s],[7.56,.39,1.8,-27,6.9*s]],16,[sand,ochre,honey,sand,ochre],.77,.02);
    }
    contact(0,-24.5,17.48,21.5,9.6);contact(0,1.5,12.51,32.6,10.4);
    tube([[0,2.5,-36],[4,.95,-35.59],[8,.57,-33.5],[9.56,.43,-29],[9.34,.42,-24],[9.35,1.34,-21.8],[9.26,1.83,-23.32]],.42,sand,false,7,22);
    // Nemes, tapering nape and broken lappets. Keep the edges angular.
    rings([[6.8,5.31,6.16,10.3],[9.34,4.75,5.08,10.66],[10.6,3.78,4.75,11.14],[11,3.59,4.56,11.36],[12.16,3.44,4.32,11.9],[14.3,3.45,4.04,12.15],[16,4.6,3.95,12.85],[17.78,4.68,3.81,13.1],[19.15,3.46,3.32,13.21],[20,2.32,2.53,13.31]],16,[ochre,sand,clay,honey,sand,ochre,clay,sand,honey],.78,.016);
    for(const s of both){
      const folds=[[8.1,2.37,5.75,15.4],[9.7,2.38,5.32,15.86],[11.14,2.54,4.36,15.4],[12.3,2.36,4.83,15.44],[15.7,2.18,5.24,15.39],[16.65,2.32,5.06,15.23],[18.05,2.48,4.9,15.2],[19.56,2.18,3.32,14.89]];
      const edge=(i,t,p=0)=>{const [y,l,r,z]=folds[i];return [s*mix(l,r,t),y,z-t*1.44-p]};
      for(let j=1;j<folds.length;j++){
        face([edge(j-1,0),edge(j-1,1),edge(j,1),edge(j,0)],j%2?sand:honey);
        face([edge(j-1,1),edge(j-1,1,2.54),edge(j,1,2.54),edge(j,1)],ochre);
        face([edge(j-1,1,2.54),edge(j-1,0,5.1),edge(j,0,5.1),edge(j,1,2.54)],clay);
      }
      oval(2.81*s,15.14,15.89,.47,1.07,.47,ochre,-.12*s,0,10);
    }
    // Cheeks, damaged nose bridge, worn lips and recessed eyelids.
    rings([[11.45,1.34,1.44,15.92],[11.93,1.88,1.98,15.89],[12.54,2.05,2.16,15.84],[13.91,2.47,2.3,15.71],[14.96,2.64,2.3,15.52],[15.81,2.62,2.26,15.44],[16.41,2.57,2.39,15.47],[17.51,2.59,2.24,15.5],[17.62,2.76,2.35,15.5],[18.87,2.42,2.14,15.09],[19.71,1.55,1.59,14.8]],20,[ochre,sand,honey,sand,ochre,honey,sand,clay,sand,honey],.77,.015);
    for(const s of both){
      beam([.18*s,16.18,17.96],[1.3*s,16.22,17.63],.091,sand,.145,7);
      beam([1.3*s,16.22,17.63],[2.01*s,16.22,17.02],.145,sand,.065,7);
      oval(1.04*s,15.66,17.56,.78,.288,.19,dusk,.09*s,0,10);
      oval(1.04*s,15.62,17.68,.64,.18,.128,honey,.09*s,0,10);
      beam([.04*s,13.55,18.07],[1.09*s,13.52,17.82],.135,ochre,.07,7);
    }
    face([[-.36,16,17.74],[.36,16,17.74],[.56,14.41,18.05],[.1,14.18,18.27],[-.48,14.47,18.01]],ochre);
    oval(.06,13.22,18.04,.97,.14,.16,sand,0,0,10);
    rings([[17.41,.37,.41,17.3],[18.25,.61,.62,16.92],[19.23,.52,.45,16.34],[20.22,.18,.29,15.43]],8,[ochre,sand,ochre],.85);
    // The monument is carved from a single ledge. The terrain tile can
    // slope away by several metres between the shoulders and the toes.
    // Extend a bed of limestone down to the local grade without moving the
    // surveyed crest or changing the unequal lengths of the two forelegs.
    const apron=[[8.8,7.45],[13,8.1],[18,7.2],[22.4,6.93],[27.3,6.86],[32,6.8],[35.6,6.68],[36.6,6.05]];
    const floor=Math.min(...apron.flatMap(([z,w])=>[-w,0,w].map(a=>grade(a,z))));
    if(floor<-.12){
      const bed=apron.map(([z,w])=>[z,w,Math.min(-.38,grade(-w,z),grade(0,z),grade(w,z))-.75]);
      const edge=(i,s,h=0)=>[s*(bed[i][1]+h*.28),-.09+h*(bed[i][2]+.09),bed[i][0]];
      const strata=[0,.15,.21,.59,1],rock=[honey,clay,buff,sand];
      for(let i=1;i<bed.length;i++){
        face([edge(i-1,-1),edge(i,-1),edge(i,1),edge(i-1,1)],sand);
        const [z,w]=bed[i],[a,r]=bed[i-1];
        contact(0,(z+a)/2,w+r,z-a,-.09);
        for(let j=1;j<strata.length;j++){
          const h=strata[j-1],l=strata[j];
          for(const s of both)face([edge(i-1,s,h),edge(i,s,h),edge(i,s,l),edge(i-1,s,l)],rock[j-1]);
          if(i===bed.length-1)face([edge(i,1,h),edge(i,-1,h),edge(i,-1,l),edge(i,1,l)],rock[j-1]);
        }
      }
    }
    // The rose granite Dream Stela has a round head above a field of text.
    block(0,1.28,18.96,2.21,2.65,.61,0x935d49);
    beam([0,2.59,18.66],[0,2.59,19.26],1.1,0x935d49,1.1,22);
    for(let i=0;i<13;i++)block(0,.48+i*.15,19.276,1.9,.036,.022,0x653e33);
    contact(0,18.96,2.21,.62,3.69);
    break;
  }
  case 'nile-djoser':{
    frame(0,0,-.069);
    const courses=[0,11.4,22.2,32.9,43.3,53.5,63],colors=[0xd6b385,0xdabc91,0xe1c298,0xe8cda9,0xd9b88e,0xe3c194];
    // Horizontal coursing changes at each set-back. The top stones oversail
    // the shadow course by a few centimetres, even in the distance.
    const low=Math.min(-.75,...both.flatMap(s=>both.map(t=>grade(60*s,54*t)-.5)));
    tier(0,0,low,-low,60.5,54.5,60.5,54.5,0xbc976e);
    for(let j=0;j<6;j++){
      const w=60.5-9.42*j,d=54.5-8.59*j,y=courses[j],h=courses[j+1]-y;
      const n=12-j;
      for(let k=0;k<n;k++){
        const a=k/n,b=(k+1)/n,t=2.36*a,r=2.36*b;
        tier(0,0,y+h*a,h/n-.089,w-t,d-t,w-r,d-r,colors[(k+j*2)%6]);
        tier(0,0,y+h*b-.09,.095,w-r-.076,d-r-.076,w-r-.05,d-r-.05,0xae875e);
      }
      contact(0,0,2*w,2*d,y+h);
    }
    // Lower southern doorway with a recessed lintel and battered jambs.
    block(0,1.47,54.32,2.51,3.1,.46,0x513f31,0,0,-.205);
    for(const s of both)block(1.56*s,1.62,54.31,.66,3.44,.68,0xe3c9a4,0,0,-.205);
    block(0,3.5,53.99,4.2,.69,.79,0xd6b285);
    break;
  }
  case 'nile-memnon':{
    const dark=0x87634e;
    for(const s of both){
      const m=s>0,ochre=m?0xbd9270:0xb7865f,pale=m?0xd4ae87:0xd2a477,mid=m?0xc19773:0xc39369;
      // Northern colossus carries a distinctly jointed, Roman-era repair.
      frame(s*1.21,-s*8.84,PI/2-.136);
      const g=grade(0,0);
      tier(0,0,g-1,2.32,4.14,5.31,4.06,5.02,ochre);
      tier(0,0,g+1.32,.56,4.06,5.04,3.78,4.82,pale);
      tier(0,-2.18,g+1.88,5.58,3.29,2.67,3.05,2.45,mid);
      tier(0,-3.43,g+7.42,5.31,2.16,.88,1.93,.72,ochre);
      rings([[g+7.31,2.53,2.33,-.94],[g+8.46,2.12,2.21,-1.12],[g+9.12,2.17,2.12,-1.17],[g+10.16,2.31,2.13,-1.44],[g+11.45,2.78,2.21,-1.57],[g+12.51,2.96,2.29,-1.67],[g+13.34,2.73,1.92,-1.65],[g+13.79,1.68,1.53,-1.65]],14,[mid,pale,ochre,mid,pale,mid,ochre],.86,.056);
      for(const k of both){
        const leg=1.35*k;
        oval(leg,g+7.34,.64,1.39,1.51,2.85,mid,0,.02,12);
        beam([leg,g+2.3,2.27],[leg,g+7.5,2.29],.86,ochre,1.23,10);
        oval(leg,g+2.39,3.06,1.01,.68,1.64,pale,0,0,10);
        for(let i=0;i<5;i++)oval(leg+k*(i-2)*.343,g+2.27,4.27-.072*i,.22,.28,.48,pale,0,0,6);
        beam([2.56*k,g+12.38,-1.56],[2.58*k,g+9.06,-.87],.92,ochre,.69,9);
        beam([2.58*k,g+9.06,-.87],[leg,g+8.89,1.76],.69,mid,.5,9);
        oval(leg,g+8.78,2.04,.51,.4,.88,pale,0,.25,9);
        const h=m&&k<0?3.62:4.12;
        // Smaller standing figures flank the legs at dramatically different scale.
        const tx=k*2.94;
        tier(tx,.97,g+1.89,h*.69,.445,.51,.306,.36,ochre);
        beam([tx,g+1.9+.63*h,.97],[tx,g+1.9+.82*h,.97],.35,mid,.49,7);
        oval(tx,g+1.86+.91*h,1.03,.37,.49,.4,pale,0,0,8);
        oval(tx,g+1.86+.97*h,.94,.48,.33,.43,ochre,0,0,8);
      }
      rings([[g+12.91,1.22,1.34,-1.44],[g+13.66,1.34,1.63,-1.18],[g+14.57,1.5,1.79,-1.1],[g+15.4,1.66,1.77,-1.13],[g+16.42,1.73,1.79,-1.29],[g+17.26,1.56,1.57,-1.36],[g+17.89,1.13,.97,-1.39]],13,[ochre,mid,pale,mid,pale,ochre],.83,.107);
      for(const k of both){
        const tx=k*1.63;
        tier(tx,-1.21,g+12.9,2.79,.38,1.46,.82,1.37,ochre);
        tier(tx,-1.21,g+15.69,1.55,.83,1.4,.19,.9,pale);
        if(!m)beam([.08*k,g+15.82,.66],[1.12*k,g+15.87,.12],.18,mid,.08,6);
        else beam([.1*k,g+15.68,.65],[1.12*k,g+15.75,.37],.137,mid,.079,6);
        beam([.89*k,g+8.66,1.41],[.89*k,g+8.5,2.48],.16,mid,.11,6);
      }
      oval(.04,g+15.09,.58,.28,.43,.21,ochre,.16,0,7);
      oval(-.03,g+14.33,.59,.52,.12,.16,mid,.047,0,8);
      if(m)for(const [y,w,b,d] of [[9.5,4.21,-1.43,4],[11,4.68,-1.54,4.25],[12.49,5.17,-1.62,4.14],[14.18,2.76,-1.19,3.27],[15.43,3.29,-1.16,3.22],[16.69,3.06,-1.32,3.19]]){
        block(.03,g+y,b,w,.082,d,dark);
        tier(0,b,g+y+.045,.73,w*.5,d*.5,w*.456,d*.484,mid);
      }
      else tube([[-1.81,g+8.7,1.59],[-1.24,g+9,.54],[-.87,g+9.7,.68],[-.61,g+10.34,.71],[.03,g+11.69,.66]],.063,dark,false,5,7);
      contact(0,0,8.19,10.14,g+1.91);contact(0,-1.48,6.63,6.72,g+12.21);contact(0,2,4.92,2.3,g+8.73);
    }
    break;
  }
  case 'nile-pompey':{
    const baseStone=0xca9c85,rose=0xc4816a,light=0xe2b295,recess=0x995b4d;
    block(0,.015,0,5.02,.92,5.02,0xb39579);
    block(0,.67,0,4.19,.44,4.19,baseStone);
    tier(0,0,.89,.31,2.17,2.17,1.86,1.86,light);
    block(0,1.984,0,3.72,1.57,3.72,rose);
    tier(0,0,2.77,.37,1.82,1.82,2.13,2.13,baseStone);
    block(0,3.19,0,4.26,.14,4.26,light);
    disk(0,0,3.26,.46,1.62,recess,1.39);
    for(const [h,r,t] of [[3.39,1.58,.14],[3.62,1.43,.092],[3.75,1.38,.067]])hoop(0,h,0,r,t,light,PI/2,0,24);
    disk(0,0,3.74,20.75,1.35,rose,1.15,40);
    disk(0,0,24.49,.15,1.21,light,1.24,24);
    disk(0,0,24.64,1.8,1.16,recess,1.69,24);
    // Two staggered whorls of folded acanthus leaves and volutes.
    for(let i=0;i<16;i++){
      frame(0,0,i*tau/16);
      for(const [j,h] of [[0,24.64],[1,25.31]]){
        const b=1.16+.23*j;
        face([[-.22,h,b],[0,h+.78,b+.62],[.24,h+.57,b+.41]],rose);
        face([[-.22,h,b],[-.24,h+.57,b+.41],[0,h+.78,b+.62]],light);
        face([[0,h+.78,b+.62],[-.24,h+.57,b+.41],[0,h+.48,b+.69],[.24,h+.57,b+.41]],baseStone);
      }
    }
    for(const s of both)for(const t of both)hoop(1.32*s,26.16,1.32*t,.26,.105,light,0,s*t*.79,12);
    frame();tier(0,0,26.42,.27,1.66,1.66,1.91,1.91,baseStone);
    block(0,26.77,0,3.82,.16,3.82,light);
    contact(0,0,4.99,4.99,.49);contact(0,0,4.16,4.16,3.28);post(0,0,1.37,24.49);
    break;
  }
  case 'nile-hatshepsut':{
    const rose=0xc68465,warm=0xe4ac89,old=0xa66a53,shadow=0x92573e;
    frame(0,0,.42);
    tier(0,0,-.34,.59,2.17,2.17,2.14,2.14,0xb08b68);
    block(0,.555,0,3.71,.61,3.71,warm);
    tier(0,0,.86,26.12,1.29,1.29,.85,.85,rose);
    tier(0,0,26.98,2.52,.85,.85,.002,.002,warm);
    const d=h=>1.29-.44*(h-.86)/26.12;
    for(let i=0;i<4;i++){
      frame(0,0,.42+i*PI/2);
      function mark(a,b,y,h,c){
        face([[a*d(y),y,d(y)+.007],[b*d(y),y,d(y)+.007],[b*d(y+h),y+h,d(y+h)+.007],[a*d(y+h),y+h,d(y+h)+.007]],c);
      }
      for(const s of both)for(const x of [.28,.76])mark(s*x-.01,s*x+.01,1.36,24.8,old);
      for(let j=0;j<33;j++){
        const t=1.8+j*.732;
        mark(-.2,.2,t,.052,old);
        mark(-.135,.138,t+.12,.13,shadow);
        mark(j%2?-.16:-.08,j%2?.04:.14,t+.34,.17,old);
        if(j%3===0)for(const s of both){
          mark(s*.38,s*.66,t,.035,old);mark(s*.47,s*.53,t+.18,.62,old);
          mark(s*.41,s*.58,t+.81,.13,old);
        }
      }
    }
    contact(0,0,4.19,4.19,.25);contact(0,0,3.71,3.71,.86);contact(0,0,2.58,2.58,26.98);
    break;
  }
  case 'nile-aksum':{
    const stone=0xada598,ash=0xbfb5a6,light=0xd3cab7,shade=0x686158;
    const turn=-.19,w=h=>1.16-h*.011,d=h=>.63-h*.0063;
    frame(0,0,turn);
    tier(0,0,-.18,.37,1.75,1.13,1.72,1.1,stone);
    tier(0,0,.19,22.83,w(.19),d(.19),w(23.02),d(23.02),stone);
    // The upper edge is rounded across the wide faces and flat in profile.
    for(let i=0;i<12;i++){
      const p=(j,s)=>[w(23)*cos(j*PI/12),23.01+.99*sin(PI*j/12),s*d(23)];
      face([p(i,-1),p(i+1,-1),p(i+1,1),p(i,1)],ash);
      for(const s of both)face([[0,23,s*d(23)],p(i,s),p(i+1,s)],ash);
    }
    const dh=1.874;
    for(let i=0;i<4;i++){
      frame(0,0,turn+i*PI/2);
      const slim=i%2,depth=slim?w:d,breadth=slim?d:w;
      if(!slim){
        // Recessed false door, lintel, projecting ends and ring pull.
        block(0,1.39,.631,1.29,2.4,.046,shade);
        block(0,1.39,.658,1.11,2.23,.046,stone);
        block(0,1.39,.686,.028,2.19,.032,shade);
        for(const s of both)block(s*.717,1.4,.694,.135,2.39,.159,light);
        for(const h of [.29,2.54])block(0,h,.708,1.84,.155,.181,ash);
        hoop(.175,1.45,.721,.117,.024,shade,0,0,11);
      }
      for(let j=0;j<11;j++){
        const y=2.64+j*dh,b=breadth(y),a=depth(y);
        block(0,y+.074,a,b*2+.04,.148,.15,light);
        for(const k of both)block(k*b*.75,y+.27,a,.142,.15,.19,ash);
        if(j===10)break;
        for(const k of slim?[0]:both){
          const x=k*.48*b,z=depth(y+1),r=slim?.62*b:.31*b;
          block(x,y+1,z,2*r,1.01,.052,shade);
          block(x,y+1,z+.03,r*1.71,.858,.019,ash);
          block(x,y+1,z+.062,.054,.91,.064,light);
          block(x,y+1.18,z+.062,r*1.85,.056,.061,light);
          block(x,y+.462,z+.038,r*2.32,.098,.136,light);
        }
      }
    }
    frame(0,0,turn);
    contact(0,0,2.43,1.56,23);contact(0,0,3.5,2.26,.19);
    break;
  }
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.92});
  const mesh=new T.Mesh(g,mat);
  mesh.position.set(x,base,z);mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());parent.add(mesh);
}
