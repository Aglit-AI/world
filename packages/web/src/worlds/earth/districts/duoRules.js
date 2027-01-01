// Positions are metres from the existing court centre, time is room seconds.
// Seats 0/1 and 2/3 are pairs. Each transition owns exactly one incoming pass.
export const team=i=>i>>1;
export const base=(g,i)=>g===2?[(i<2?-1:1)*5,(i%2?1:-1)*2.9]:[[-2.25,.85],[-.85,-2.25],[2.25,-.85],[.85,2.25]][i];
export const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export const goal=side=>side?-1:1;
export const centre=g=>g===2?[-146,-109]:[-181,-96.3];
function phase(s,now,kind,i,to,seconds,from=s.to){
 s.seq++;
 Object.assign(s,{kind,i,from,to,start:now,end:now+seconds});
}
function serve(s,now,receiver){
 const server=receiver^2,home=base(s.g,server);
 s.touches=0;s.rallies=0;
 if(s.g===2){
   const a=base(2,receiver^1);
   phase(s,now,'throw',receiver^1,a,3.4,a);
 }else phase(s,now,'serve',server,home,3,home);
}
export function newDuo(g,now,seat){
 const s={g,seq:0,points:[0,0],round:0};
 serve(s,now,seat);
 return s;
}
function result(s,t,side){
 s.points[side]++;s.round++;
 const won=s.points[side]>=3&&(s.g===2||s.points[side]-s.points[1-side]>=2);
 phase(s,t,won?'won':'point',side*2,s.to,won?4:2);
}
function turnOver(s,t){
 const i=s.i^2;
 s.touches=0;
 phase(s,t,'throw',i,[Math.max(-6,Math.min(6,s.to[0])),s.to[1]],3);
}
function throwDisc(s,t){
 const dir=goal(team(s.i)),to=s.i^1;
 const x=dir*Math.min(8,Math.max(-2,dir*s.to[0]+5));
 phase(s,t,'catch',to,[x,(to%2?1:-1)*(2.2+.45*(s.seq%3))],2.45);
}
function strike(s,t){
 const i=s.i,kind=s.kind;
 if(kind==='serve'||kind==='spike'){
   const receiver=i^2^(kind==='spike'&&s.rallies%2===0?1:0);
   const a=Math.atan2(-s.to[1],-s.to[0])+.48*Math.sin(s.seq*1.43);
   const r=kind==='serve'?3.15:3.7;
   s.touches=0;s.rallies++;
   phase(s,t,'dig',receiver,[r*Math.cos(a),r*Math.sin(a)],kind==='serve'?2.12:1.85);
 }else if(kind==='dig'){
   s.touches=1;
   const a=Math.atan2(s.to[1],s.to[0])+(i%2?-1:1)*1.16;
   phase(s,t,'set',i^1,[2*Math.cos(a),2*Math.sin(a)],1.38);
 }else{
   s.touches=2;
   const a=Math.atan2(s.from[1],s.from[0])-.38;
   phase(s,t,'spike',i^1,[1.13*Math.cos(a),1.13*Math.sin(a)],1.39);
 }
}
export function canReach(s,i,t,feet){
 if(s.kind==='point'||s.kind==='won')return false;
 const block=s.kind==='catch'&&team(i)!==team(s.i);
 if(i!==s.i&&!block)return false;
 const hold=s.kind==='throw'||s.kind==='serve';
 const radius=block?1:s.kind==='catch'?1.36:1.14;
 return t>=s.start+(hold?.22:0)&&t>=s.end-(hold?4:block?.58:.4)&&t<=s.end+.42&&dist(feet,s.to)<=radius&&
    (s.kind!=='catch'||Math.abs(s.to[0])<7||goal(team(s.i))*feet[0]>=7);
}
// A click is never replayed on another phase. The room checks the sender's
// own last position. Local practice uses the identical rules.
export function advance(s,t,seats,play=null){
 if(s.kind==='won'||s.kind==='point'){
   if(t>=s.end){
     if(s.kind==='won')s.points=[0,0];
     serve(s,t,s.i^2^(s.round%2));
   }
   return false;
 }
 const held=s.kind==='serve'||s.kind==='throw',human=!!seats[s.i];
 const hit=!!play&&play.seq===s.seq&&canReach(s,play.i,t,play.feet);
 if(hit&&s.i!==play.i){
   s.touches=0;phase(s,t,'throw',play.i,s.to,3.1);return true;
 }
 if(!hit){
   if(t<(human?s.end+.42:held?s.start+(s.seq===1?2.25:1.25):s.end))return false;
   // NPCs cover gaps. A sustained run of clean attacks can beat their reach.
   const beaten=!human&&s.kind==='dig'&&s.rallies>=4&&seats.some((p,i)=>p&&team(i)!==team(s.i));
   if(human||beaten){
     if(s.g===2)turnOver(s,t);
     else result(s,t,1-team(s.i));
     return false;
   }
 }
 if(s.g===0)strike(s,t);
 else if(s.kind==='throw')throwDisc(s,t);
 else if(goal(team(s.i))*s.to[0]>=7)result(s,t,team(s.i));
 else {s.touches++;phase(s,t,'throw',s.i,s.to,3.2)}
 return hit;
}
export function flight(s,t){
 const a=s.from,b=s.to,q=Math.max(0,Math.min(1,(t-s.start)/(s.end-s.start)));
 const lerp=(a,b,q)=>a+(b-a)*q;
 if(s.kind==='point'||s.kind==='won')return [...b,.11];
 if(s.kind==='throw'||s.kind==='serve')return [...b,1.22];
 if(s.kind==='dig'){
   const u=Math.min(1,q/.18),v=Math.max(0,(q-.18)/.82);
   return [a[0]*(1-u)+b[0]*v,a[1]*(1-u)+b[1]*v,1.65-1.36*u+.69*v+5.5*v*(1-v)];
 }
 const disc=s.g===2;
 return [lerp(a[0],b[0],q),lerp(a[1],b[1],q),disc?1.28+1.2*q*(1-q):
   lerp(s.kind==='set'?1:1.25,s.kind==='set'?1.25:1.65,q)+(s.kind==='set'?4.3:6)*q*(1-q)];
}
