import {mountGardnerStair} from './gardnerStair.js';
import {terraceFinish} from './stacksFinish.js';
import * as T from 'three';
import {X,Z,angle,deck,stacksSurface} from './stacksSurface.js';
import {addBench} from '../worlds/earth/benches.js';
import {box as obstacle} from '../mechanics/climb/solids.js';
import {terracePlanting} from './stacksPlanting.js';

const stone='#c6bfb2',cap='#e2dac8',shadow='#847e75',silver='#a5acad';
export function stacksTerrace({box,quad:plainFace,ground,city,store,offset,brass}){
  const {block:draw,face:quad,bake}=terraceFinish(city,box,plainFace);
  const {surface,flights,west,ramp}=stacksSurface(ground);
  function block(u,v,y,w,h,d,t,solid=false,yaw=angle){
    const x=X(u,v),z=Z(u,v);
    draw(x,y,z,w,h,d,yaw,t);
    const grip=t===stone||t===cap;
    if(solid&&store)store.add(obstacle(offset.x+x,offset.z+z,w/2,d/2,yaw,
      offset.y+y-h/2,offset.y+y+h/2,grip?'wall':'smooth',grip?null:{noGrip:true}));
  }
  const point=(u,v,y)=>[X(u,v),y,Z(u,v)];
  function slab(a,b,c,d,y=deck){
    // Preserve the continuous paving. Split only the fill and its solid.
    // Gardner A ceiling top -1.064, deck underside -.95 in district metres.
    block((a+b)/2,(c+d)/2,y-.067,b-a,.15,d-c,'#cfc6b7');
    function support(l,r,n,s,thin=false){
      if(l>=r||n>=s)return;
      const bottom=thin?y-.25:-7,u=(l+r)/2,v=(n+s)/2;
      block(u,v,(y+bottom-.142)/2,r-l,y-bottom-.142,s-n,shadow);
      if(store)store.add(obstacle(offset.x+X(u,v),offset.z+Z(u,v),
        (r-l)/2,(s-n)/2,angle,offset.y+bottom,offset.y+y+.008,'smooth',{noGrip:true}));
    }
    // The spiral already has an open soffit. Continue it across the lift
    // bank, circulation counter and Room 190 passage (gardner.js, Level A).
    // Bounds are projected onto the terrace axes with a small wall margin.
    if(y!==deck||c<21||d>37.26||a>=19.95||b<=-13.94){
      support(a,b,c,d,a>=1.7&&b<=14.1&&c>=0&&d<=21);
      return;
    }
    for(const [left,right,near,far] of [
      [-13.94,.35,26.43,32.68], [.35,3.56,24.18,34], [3.56,19.95,21,34]
    ]){
      const l=Math.max(a,left),r=Math.min(b,right);
      support(l,r,c,Math.min(d,near));
      support(l,r,Math.max(c,near),Math.min(d,far),true);
      support(l,r,Math.max(c,far),d);
    }
    support(Math.max(a,19.95),b,c,d);
    support(a,Math.min(-13.94,b),c,d);
  }
  // Open switchback well in the west edge. No horizontal roof across the flights.
  // Recess the circular light well. Paving stops at its stone collar.
  slab(0,1.8,0,13.2);slab(1.8,3.9,0,13.2);
  slab(11.9,14,0,13.2);slab(14,31.98,0,13.2);
  slab(3.9,11.9,0,2.45);slab(3.9,11.9,10.45,13.2);
  mountGardnerStair(city,X(7.9,6.45),Z(7.9,6.45),ground(-157.6,-52.2)+.98,offset,deck);
  slab(24.53,29.3,-2.3,0);slab(29.3,31.98,-.34,0);
  slab(3.56,14,13.2,21);slab(14,31.98,13.2,21);slab(3.56,31.98,21,23.8);slab(-11.8,31.98,23.8,26.5);
  slab(-13.94,-1.14,26.5,37.26);slab(-1.14,1.2,26.5,34.12);slab(1.2,31.98,26.5,37.26);
  slab(-1.36,3.56,21,23.8,west+1.71);
  slab(1.14,3.56,20.6,21,west+1.71);
  slab(33.65,35.75,.45,2.85,deck-1.12);
  function edge(axis,start,end,fixed,y,w,h,t,solid=false){
    const m=(start+end)/2,l=end-start;
    block(axis?fixed:m,axis?m:fixed,y,axis?w:l,h,axis?l:w,t,solid);
  }
  // Use the same continuous gradient for feet and side contact. Do not
  // expose the individual risers as full-height climbing obstacles.
  function contact(u,v,w,d,top,at){
    if(store)store.add(obstacle(offset.x+X(u,v),offset.z+Z(u,v),w/2,d/2,angle,
      offset.y-6.6,offset.y+top,'smooth',{noGrip:true,sampleTop:(x,z)=>offset.y+at(x-offset.x,z-offset.z)}));
  }
  // The two flat returns are already indexed by slab(). A thin ramp
  // bridges the south approach without filling the space below.
  if(store)store.add(obstacle(offset.x+X(10.075,38.195),offset.z+Z(10.075,38.195),
    16.125,.945,angle,offset.y+Math.min(deck,ramp(26.2))-.23,offset.y+Math.max(deck,ramp(26.2)),
    'roof',{noGrip:true,sampleTop:(x,z)=>offset.y+ramp(.96*(x-offset.x+116.6)-.28*(z-offset.z+84.6))}));
  // West switchback: the dressed wall projects .115 m into the flight,
  // its coping .29 m. Keep the two bars and their posts inside both.
  const outerU=3.56-.465,innerU=1.32+.11;
  for(const [axis,a,b,m,w,y,h,n] of flights){
    const center=(a+b)/2,run=Math.abs(b-a);
    contact(axis?m:center,axis?center:m,axis?w:run,axis?run:w,Math.max(y,h),(x,z)=>{
      const dx=x+116.6,dz=z+84.6,k=axis ? .28*dx+.96*dz:.96*dx-.28*dz;
      return y+(h-y)*Math.max(0,Math.min(1,(k-a)/(b-a)));
    });
    const step=(b-a)/n;
    for(let i=0;i<n;i++){
      const k=a+i*step,p=Math.min(k,k+step),top=y+(h-y)*(i+1)/n;
      // End the riser at the underside of its 68 mm coping. Inset the
      // hidden ends slightly so adjacent double-sided faces do not fight.
      const under=top-.068;
      edge(axis,p+.001,p+Math.abs(step)-.001,m,(under-6.6)/2,w,under+6.6,stone);
      edge(axis,p-.012,p+Math.abs(step)+.012,m,top-.034,w+.04,.068,cap);
    }
    for(const sign of [-1,1]){
      const upperWest=axis===1&&a===13.2&&b===20.6;
      const f=upperWest?(sign>0?outerU:innerU):m+sign*(w/2-.055);
      for(let i=0;i<=4;i++){
        const k=a+(b-a)*i/4;
        edge(axis,k-.027,k+.027,f,y+(h-y)*i/4+.36,.054,1.12,silver,true);
      }
      const rail=(k,o,l)=>axis?point(f+o,k,l):point(k,f+o,l);
      for(const height of [.53,.93]){
        const p=(o,l)=>rail(a,o,y+height+l),q=(o,l)=>rail(b,o,h+height+l);
        // West switchback only. Match the open bars between posts, leaving
        // the return and space beneath clear. Tilt runs from low v to high v.
        if(store&&(upperWest||(axis===1&&a===21&&b===16.95))){
          const start=a<b?y:h,finish=a<b?h:y;
          store.add(obstacle(offset.x+X(f,center),offset.z+Z(f,center),.03,run/2,angle,
            offset.y+Math.min(y,h)+height,offset.y+start+height+.055,'smooth',
            {crossbar:true,noGrip:true,tilt:finish-start,thick:.055}));
        }
        for(const s of [-.03,.03]){
          quad(p(s,0),q(s,0),q(s,.055),p(s,.055),silver);
          quad(p(-.03,s+.027),p(.03,s+.027),q(.03,s+.027),q(-.03,s+.027),silver);
        }
      }
    }
  }
  // Continue the outside handrail around the flat return. This keeps
  // the walker back from the two retaining faces during a camera turn.
  // Leave the crossing between the inner posts completely open.
  const lowerU=-1.36+.055,rearV=23.8-.465,landing=west+1.71;
  function returnRail(axis,start,end,fixed,spans){
    const mid=(start+end)/2,len=end-start;
    const u=axis?fixed:mid,v=axis?mid:fixed;
    for(const height of [.53,.93]){
      edge(axis,start,end,fixed,landing+height+.0275,.06,.055,silver);
      if(store)store.add(obstacle(offset.x+X(u,v),offset.z+Z(u,v),
        axis ? .03 : len/2,axis ? len/2 : .03,angle,offset.y+landing+height,
        offset.y+landing+height+.055,'smooth',{crossbar:true,noGrip:true}));
    }
    // The flights already supply the two end posts at the treads.
    for(let i=1;i<=spans;i++){
      if(!axis&&i===spans)break;
      const k=start+len*i/spans;
      edge(axis,k-.027,k+.027,fixed,landing+.36,.054,1.12,silver,true);
    }
  }
  returnRail(1,21,rearV-.03,lowerU,2);
  returnRail(1,20.6,rearV-.03,outerU,2);
  returnRail(0,lowerU-.03,outerU+.03,rearV,3);
  edge(0,33.65,35.75,2.82,deck-.65,.1,.94,silver,true);
  // Staggered dressed-stone panels with recessed joints and a projecting coping.
  function wall(axis,a,b,f,side,bal=false,door=null){
    const band=(s,e,y,d,h,t,out=.045,solid=false)=>edge(axis,s,e,f+side*out,y,d,h,t,solid);
    const tones=['#c8c2b6','#cec8bd','#c2bdb4','#d3cdc1'];
    for(let r=0;r<6;r++){
      const y=deck-.64-r*.98;
      for(let i=0,s=a;s<b-.001;i++){
        const e=Math.min(b,s+(i===0&&r%2?1.32:2.61));
        // The west retaining panels cross Room 190's connector. Stop
        // at its two side walls, retaining the exterior cap and rail.
        const start=axis&&f===-13.94?Math.max(s+.012,32.48):s+.012;
        if(start<e-.012)band(start,e-.012,y,.14,.956,tones[(r*7+i*3)%4]);
        s=e;
      }
    }
    if(door!=null){
      const foot=ground(X(f,door),Z(f,door));
      band(door-.62,door+.62,foot+1.19,.055,2.38,'#322f2d',.132);
      band(door-.5,door+.5,foot+1.09,.05,2.18,'#45423c',.165);
      for(const s of [-1,1])band(door+s*.59-.06,door+s*.59+.06,foot+1.18,.29,2.36,stone,.24);
      band(door-.67,door+.67,foot+2.38,.32,.13,cap,.24);
    }
    band(a,b,deck-.16,.33,.15,'#958e80');band(a,b,deck-.01,.49,.18,cap);
    const l=(b-a)*.17;
    if(bal){
      for(let i=0;i<7;i++){
        const k=a+l+(b-a-2*l)*(i+.5)/7;
        for(const [y,w,h] of [[.21,.27,.17],[.39,.215,.21],[.61,.13,.26],[.78,.23,.08]])
          band(k-w/2,k+w/2,deck+y,w,h,cap,0);
      }

    }else band(a,b,deck+.46,.32,.77,stone,0,true);
    if(bal)for(const s of [a,b-l])band(s,s+l,deck+.46,.37,.77,stone,0,true);
    band(a,b,deck+.9,.48,.18,cap,0,true);
  }
  // Private west recess below the upper switchback flight.
  block(1.23,15.16,(west+deck)/2,.18,deck-west,3.92,stone,true);
  block(1.127,14.42,west+1.13,.04,2.26,1.16,'#373633');
  block(1.098,14.42,west+1.08,.03,2.16,.96,'#524e43');
  wall(0,0,24.53,0,-1);wall(1,-2.3,0,24.53,-1,false,-1.25);
  wall(0,24.53,29.3,-2.3,-1,true);wall(1,-2.3,-.34,29.3,1);
  wall(0,29.3,31.98,-.34,-1);wall(1,2.88,37.26,31.98,1);
  wall(1,0,4.9,0,-1,true);wall(1,4.9,13.2,0,-1);
  wall(0,0,1.13,13.2,1);wall(1,13.2,23.8,3.56,-1);
  wall(0,-11.8,3.56,23.8,-1);wall(1,23.8,26.5,-11.8,-1,false,25.1);
  wall(0,-13.94,-11.8,26.5,-1);wall(1,26.5,37.26,-13.94,-1);
  wall(0,-13.94,-7.7,37.26,1);wall(0,-5.9,-1.14,37.26,1);wall(0,1.2,31.98,37.26,1);
  wall(1,34.12,37.26,1.2,-1);wall(1,34.12,37.26,-1.14,1);wall(0,-1.14,1.2,34.12,1);
  // South accessible path between the stacks and the Doe Annex (way 319201292).
  slab(-7.7,-6.05,37.25,39.14);
  const corner=(u,v,h)=>point(u,v,ramp(u)+h);
  quad(corner(-6.05,37.25,0),corner(-6.05,39.14,0),corner(26.2,39.14,0),corner(26.2,37.25,0),stone);
  for(const v of [37.28,39.11]){
    quad(corner(-6.05,v,0),corner(26.2,v,0),corner(26.2,v,-.23),corner(-6.05,v,-.23),shadow);
    quad(corner(-6.05,v,.86),corner(26.2,v,.86),corner(26.2,v,.93),corner(-6.05,v,.93),silver);
    for(let i=0;i<=18;i++){
      const u=-6.05+32.25*i/18;
      block(u,v,ramp(u)+.44,.062,.91,.07,silver,true);
    }
  }
  for(let i=1;i<=15;i++){
    const s=Math.sqrt(Math.max(0,16-(i*2-7.9)**2));
    for(const [a,b] of [[.2,6.45-s],[6.45+s,13]])block(i*2,(a+b)/2,deck+.011,.018,.009,b-a,'#a99f90');
  }
  for(let i=1;i<=8;i++){
    const s=Math.sqrt(Math.max(0,16-(i*1.5-6.45)**2));
    for(const [a,b] of [[.2,7.9-s],[7.9+s,31.8]])block((a+b)/2,i*1.5,deck+.012,b-a,.009,.02,'#a99f90');
  }
  for(const [u,v] of [[27,-1.2],[15.3,9.8]]){
    block(u,v,deck+.402,2.24,.13,.52,cap,true);
    for(const s of [-.79,.79])block(u+s,v,deck+.17,.22,.34,.46,stone);
    addBench(city,new T.Matrix4().makeRotationY(angle).scale({x:.8,y:.9,z:1}).setPosition(X(u,v),deck,Z(u,v)),offset);
  }
  // Low radial skylight. Solid curb surrounds the below-grade collection.
  for(let i=0;i<32;i++){
    const p=(k,r,y)=>point(7.9+r*Math.cos(k*Math.PI/16),6.45+r*Math.sin(k*Math.PI/16),deck+y);
    const outer=k=>p(k,4/Math.max(Math.abs(Math.cos(k*Math.PI/16)),Math.abs(Math.sin(k*Math.PI/16))),.008);
    quad(p(i,4,.008),p(i+1,4,.008),outer(i+1),outer(i),'#cfc6b7');
    const a=(i+.5)*Math.PI/16;
    block(7.9+4*Math.cos(a),6.45+4*Math.sin(a),deck+.36,.18,.15,.8,cap,true,angle-a);
  }
  // Annular corners carry the paving. The glazing supports weight only
  // in its own vertical band, never a column down through the stair.
  if(store){
    const x=offset.x+X(7.9,6.45),z=offset.z+Z(7.9,6.45);
    store.add(obstacle(x,z,4,4,angle,offset.y+deck-.22,offset.y+deck+.94,'smooth',{
      noGrip:true,sampleTop:(a,b)=>{
        const r=Math.hypot(a-x,b-z);
        return offset.y+deck+(r>4?.008:.94-r*.59/4);
      }
    }));
  }
  terracePlanting({block,ground,X,Z,deck,brass,city,angle,store,offset});
  bake();
  return (x,z,treads)=>{
    const a=x+116.6,b=z+84.6;
    if(Math.abs(a-16)>28||Math.abs(b-12)>30)return;
    const y=surface(x,z,treads);
    if(y!=null)return y;
    const u=.96*a-.28*b,v=.28*a+.96*b;
    if(v>=34.12&&v<37.25&&u> -1.14&&u<1.2)return;
    if(v>=0&&v<37.25&&u>=0&&u<=31.98)return deck;
    if(v<0&&v>=-2.3&&u>=24.53&&u<=29.3)return deck;
    if(v>=23.8&&v<37.25&&u<0&&u>=(v<26.5?-11.8:-13.94))return deck;
  };
}
