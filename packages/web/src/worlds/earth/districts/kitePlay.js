// Wind Weaver. Everything lives in the district's local metre frame. The
// flier keeps normal World movement, camera, collision and interaction.
import * as T from 'three';
import {G,emit} from '../../../core.js';
import {locationKey} from './atlas.js';
import {locale} from '../../../i18n.js';
import {miniature} from './miniatures.js';

const say=(en,es)=>locale.startsWith('es')?es:en;
const toast=text=>emit('toast',{kind:'info',text});
const night=0x133354,sun=0xffbc32,silk=0xfff4d1,reef=0x18c7b9,red=0xff583c;
const course=[.78,-.77,.53,-.56,.82];
const clamp=(x,min,max)=>Math.max(min,Math.min(max,x));

// A bowed swallow sail. Folds rise away from the spars and the two
// forked points carry separate fluttering tails.
function build(parent){
  const rig=new T.Group(),sail=new T.Group();
  rig.name='Wind Weaver';rig.add(sail);
  const v=[],colors=[],tint=new T.Color();
  function patch(a,b,c,color){
    tint.set(color);
    for(const p of [a,b,c]){v.push(...p);colors.push(tint.r,tint.g,tint.b)}
  }
  const ribs=miniature();
  for(const side of [-1,1]){
    const n=[0,.8,0],tip=[1.12*side,.23,0],bend=[.53*side,-.17,.12];
    const tail=[.72*side,-.78,0],keel=[0,-.34,-.13],centre=[0,.11,-.22];
    const joint=[.47*side,.25,.16],star=[.21*side,.51,.055];
    patch(n,tip,joint,night);patch(n,joint,star,sun);patch(n,star,centre,silk);
    patch(star,joint,centre,red);patch(centre,joint,bend,reef);
    patch(joint,tip,bend,sun);patch(centre,bend,keel,night);
    patch(keel,bend,tail,red);
    ribs.rod(silk,n,tip,.015);ribs.rod(night,tip,bend,.015);
    ribs.rod(sun,bend,tail,.017);ribs.rod(sun,tail,keel,.015);
    ribs.rod(silk,centre,tip,.012);ribs.rod(sun,centre,keel,.014);
    ribs.rod(silk,[0,.01,-.45],[side*.43,.16,-.14],.008);
  }
  ribs.rod(silk,[0,.01,-.45],[0,-.34,-.13],.008);
  ribs.bead(sun,0,.11,-.235,.105,.105,.045);
  ribs.mesh(sail);
  const cloth=new T.BufferGeometry();
  cloth.setAttribute('position',new T.Float32BufferAttribute(v,3));
  cloth.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  cloth.computeVertexNormals();
  sail.add(new T.Mesh(cloth,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide})));
  const hoop=new T.Mesh(new T.TorusGeometry(.86,.047,7,48),new T.MeshBasicMaterial({color:sun}));
  rig.add(hoop);
  const beads=miniature();
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4;
    beads.bead(silk,.86*Math.cos(a),.86*Math.sin(a),0,.075);
  }
  beads.mesh(hoop);
  function strand(isLine,color){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.BufferAttribute(new Float32Array(21*(isLine?3:6)),3).setUsage(T.DynamicDrawUsage));
    if(!isLine){
      const index=[];
      for(let i=0;i<40;i+=2)index.push(i,i+1,i+2,i+2,i+1,i+3);
      g.setIndex(index);
    }
    const obj=isLine?new T.Line(g,new T.LineBasicMaterial({color})):
      new T.Mesh(g,new T.MeshBasicMaterial({color,side:T.DoubleSide}));
    obj.frustumCulled=false;rig.add(obj);return obj;
  }
  const line=strand(true,silk),tails=[strand(false,red),strand(false,reef)];
  // A tiny burst of foil diamonds follows the last catch or loop.
  const stars=new T.InstancedMesh(new T.OctahedronGeometry(.072),
    new T.MeshBasicMaterial({color:0xffdf71}),18);
  stars.frustumCulled=false;stars.visible=false;rig.add(stars);
  // Tiny swallowtail pennants mark ten-metre intervals along the line.
  const pennants=new T.InstancedMesh(new T.ConeGeometry(.078,.34,3),
    new T.MeshBasicMaterial({color:0xffffff}),8);
  pennants.frustumCulled=false;pennants.count=0;
  for(let i=0;i<8;i++)pennants.setColorAt(i,new T.Color([sun,reef,red,silk][i%4]));
  rig.add(pennants);
  parent.add(rig);return {rig,sail,hoop,line,tails,stars,pennants};
}
export function kitePlay(root,origin,ground,frame){
  let kit,time=0,score=0,side=0,vx=0,aim=0,hold=0,flash=0,checkAt=0,prevX,prevZ;
  const hand=new T.Vector3(),end=new T.Vector3(),scratch={};
  let drag=null,lift=0,reach=0,room=0,scale=1,span=1,vertical=1;
  let roll=0,dir=1,loops=0,burst=0,blocked=0;
  let paid=12,meters=0,best=0,recordKey='',recordNotice=0,spoolHint=false;
  let gateSide=0,gateLift=0,gateTime=0,nextWave=0,closeSky=false;
  function keepDistance(){
    const distance=Math.round(meters);
    if(distance<=best||locationKey()+'.kite.gate.v1'!==recordKey)return false;
    best=distance;
    try{localStorage.setItem(recordKey,String(best))}catch{}
    recordNotice=2.3;
    return true;
  }
  const foil=new T.Object3D(),spark=new T.Vector3(),screen=new T.Vector3();
  const action={id:'wind_weaver_loop',kind:'sport',radius:.5,enabled:false,auto:false,
    label:say('Swallow kite','Cometa golondrina'),prompt:'',use:loop};
  function loop(){
    if(!kit||!action.enabled||G.mode!=='play'||G.uiHold||roll>0)return false;
    dir=side>.12?-1:side<-.12?1:-dir;
    roll=1;
    return true;
  }
  // Only grab the actual kite or target. The rest of the sky still turns
  // the camera, and every HUD button keeps its usual touch handling.
  function down(e){
    const canvas=G.three.canvas,cam=G.three.camera;
    if(!kit||drag||G.mode!=='play'||G.uiHold||!canvas||!cam?.isCamera||e.button!==0||
      (e.target!==canvas&&!e.target?.matches?.('.tc-look, .tc-stickzone, .stick-zone')))return;
    const box=canvas.getBoundingClientRect();
    const ppm=box.height*Math.abs(cam.projectionMatrix.elements[5])*.5;
    function locate(obj){
      screen.copy(obj.position).add(origin);
      const depth=-screen.clone().applyMatrix4(cam.matrixWorldInverse).z;
      if(depth<=0)return null;
      screen.project(cam);
      const x=box.left+(screen.x+1)*box.width*.5,y=box.top+(1-screen.y)*box.height*.5;
      const radius=Math.max(51,1.32*ppm*obj.scale.x/depth);
      return Math.hypot(e.clientX-x,e.clientY-y)<radius?{x,y,unit:ppm/depth}:null;
    }
    const sail=locate(kit.sail),ring=!sail&&kit.hoop.visible&&locate(kit.hoop);
    if(!sail&&!ring)return;
    e.stopPropagation();e.preventDefault();
    drag={id:e.pointerId,node:e.target,x:e.clientX,y:e.clientY,t:time,unit:(sail||ring).unit,
      from:ring?gateSide:side,up:ring?gateLift:lift,moved:!!ring};
    drag.side=drag.from;drag.lift=drag.up;
    try{e.target.setPointerCapture(e.pointerId)}catch{}
  }
  function move(e){
    if(!drag||drag.id!==e.pointerId)return;
    e.stopPropagation();e.preventDefault();
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>6)drag.moved=true;
    drag.side=clamp(drag.from+dx/(drag.unit*span),-1,1);
    drag.lift=clamp(drag.up-dy/(drag.unit*vertical),-1,1);
  }
  function drop(e){
    if(!drag||(e?.pointerId!=null&&drag.id!==e.pointerId))return;
    const old=drag;drag=null;
    if(e?.type==='pointerup'&&!old.moved&&time-old.t<.4)loop();
    try{old.node.releasePointerCapture(old.id)}catch{}
  }
  function listen(on){
    if(typeof window==='undefined')return;
    for(const [name,fn] of [['pointerdown',down],['pointermove',move],['pointerup',drop],
      ['pointercancel',drop],['lostpointercapture',drop],['blur',drop]])
      window[on?'addEventListener':'removeEventListener'](name,fn,true);
  }
  function clear(){
    listen(false);drop();action.enabled=false;
    const i=G.interactables.indexOf(action);
    if(i>=0)G.interactables.splice(i,1);
    if(G.focus===action)G.focus=null;
    if(!kit)return;
    kit.rig.removeFromParent();kit.stars.dispose();kit.pennants.dispose();
    kit.rig.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});
    kit=null;
  }
  function allowed(){
    const p=G.player;
    return p&&!p.ride&&!p.deck&&!p.seat&&!p.shape&&!p.climb?.on&&
      G.sys.real?.climate?.weather!=='storm'&&!['dead','swim','glide','climb'].includes(p.state);
  }
  // Shorten the line in an alley rather than ending the entire flight
  // when just the wingtip touches a tree or the ground mesh changes.
  function available(x,z,y,s,c){
    const resolve=G.sys.climb?.solids;
    // Sweep the actual sightline. Near the player the samples need to
    // clear small ledges. In the distance use overlapping wider samples.
    const length=Math.max(1,reach),grade=clamp((kit.sail.position.y-y-1.2)/length,.09,.44);
    const drift=clamp(side*span/length,-.5,.5);
    const limit=Math.min(80,paid+1);
    for(let i=1;i<=limit;i+=i<8?1:i<24?1.6:2.5){
      const u=x+i*s-drift*i*c,v=z+i*c+drift*i*s,h=y+1.2+grade*i;
      const radius=clamp(.2+i*.085,.2,1.4);
      if(ground(u,v)>h-.32||resolve?.resolve?.(u+origin.x,v+origin.z,radius,h+origin.y,scratch)?.hit)
        return Math.max(.55,i-radius-.65);
    }
    return 80;
  }
  function start(){
    clear();
    const p=G.player,yaw=G.cam.yaw;
    if(!allowed()||!p.grounded){
      toast(say('Launch on foot outside in calm weather.','Despega a pie al aire libre y con buen tiempo.'));
      return false;
    }
    kit=build(root);
    time=score=side=vx=hold=flash=checkAt=lift=roll=loops=burst=blocked=0;
    aim=yaw;prevX=p.pos.x-origin.x;prevZ=p.pos.z-origin.z;
    reach=.55;room=12;paid=12;meters=0;span=1;
    recordNotice=gateTime=nextWave=0;spoolHint=closeSky=false;
    recordKey=locationKey()+'.kite.gate.v1';best=0;
    try{const stored=Number(localStorage.getItem(recordKey));if(Number.isInteger(stored)&&stored>0&&stored<=80)best=stored}catch{}
    listen(true);
    G.interactables.push(action);
    update(prevX,prevZ,false);
    toast(say('Hold a high drag or walk forward for more line. Pull down to reel in.',
      'Arrastra hacia arriba o avanza para soltar hilo. Baja para recogerlo.'));
    return true;
  }
  function update(x,z,inside){
    if(!kit)return;
    const dt=G.mode==='play'&&!G.uiHold?clamp(G.time.dt,0,.08):0;
    if(!dt)drop();
    blocked=inside||!allowed()?blocked+dt:0;
    if(blocked>.9||Math.hypot(x-prevX,z-prevZ)>12){
      clear();toast(say('Kite packed. Relaunch outdoors.','Cometa guardada. Vuelve a lanzarla al aire libre.'));return;
    }
    prevX=x;prevZ=z;
    const p=G.player;
    time+=dt;
    const {sail,hoop,line,tails,stars,pennants}=kit;
    const yaw=G.cam.yaw;
    aim+=Math.atan2(Math.sin(yaw-aim),Math.cos(yaw-aim))*(1-Math.exp(-8*dt));
    const s=Math.sin(aim),c=Math.cos(aim),cross=clamp(G.env.windZ*s-G.env.windX*c,-1,1);
    const high=clamp((reach-12)/53,0,1);
    const gust=(.12*cross+.09*Math.sin(1.55*time)+.04*Math.sin(3.37*time))*(1+high*.85);
    const control=drag?drag.lift:clamp(G.intent.moveZ||0,-1,1);
    const spool=Math.sign(control)*clamp((Math.abs(control)-.5)*2,0,1);
    paid=clamp(paid+spool*dt*13,2,80);
    recordNotice=Math.max(0,recordNotice-dt);
    if(!spoolHint&&time>4){
      spoolHint=true;
      toast(say('Steer through rings. Tap the kite to loop.','Cruza los aros. Toca la cometa para girar.')+
        (best?' · '+say('Best ','Récord ')+best+' m':''));
    }
    const pull=clamp(G.intent.moveX||0,-1,1);
    if(drag){
      const step=(drag.side-side)*(1-Math.exp(-22*dt));
      side+=step;vx=dt?clamp(step/dt,-2.4,2.4):0;
    }else for(let rest=dt;rest>0;rest-=.016){
      const h=Math.min(rest,.016);
      vx+=(19*pull+5*(gust-side)-6.5*vx)*h;
      side=clamp(side+vx*h,-1,1);
      if(side*vx>0&&Math.abs(side)>=1)vx=0;
    }
    lift+=(control-lift)*(1-Math.exp(-(drag?20:5)*dt));
    const y=p.pos.y-origin.y;
    if(time>=checkAt){checkAt=time+.14;room=available(x,z,y,s,c)}
    const constrained=Math.min(paid,room);
    if(room<paid-2&&!closeSky&&time>1){
      closeSky=true;
      toast(say('Short line by buildings. Turn toward open sky to extend it.',
        'Hilo corto junto a edificios. Gira hacia el cielo abierto para extenderlo.'));
    }else if(room>=paid-.5)closeSky=false;
    // Let the kite sail back out gently when the street opens up. Do not
    // forget what the flier paid out just because a roof passed overhead.
    const speed=reach>constrained?16:time<1?4:3;
    reach+=clamp((constrained-reach)*(1-Math.exp(-speed*dt)),-110*dt,20*dt);
    const space=Math.min(1,reach/6),aspect=G.three.camera?.aspect||1;
    const far=Math.max(0,reach-6);
    // Preserve a readable silhouette and a touch-sized target at distance.
    scale=(.56+.49*space+far*.041)*clamp(aspect*1.4,.72,1);
    span=clamp(aspect*3.15,1.22,2.8)*(.61+.39*space)+far*clamp(aspect*.21,.098,.25);
    vertical=.62+.59*space+far*.091;
    const pitch=clamp(G.cam.pitch||0,-.45,.65);
    const base=2.72+space*.74-clamp(pitch-.1,0,.35)*2.2+far*clamp(.29-pitch,.065,.49);
    const turn=dir*2*Math.PI*(1-roll),circle=Math.sin(Math.PI*roll);
    const dy=base+vertical*(lift+.14*Math.sin(time*1.9)+.14*gust+circle*.82);
    const dx=span*(side+.17*Math.sin(turn));
    // Project onto the tether sphere, so lifting or sweeping to the side
    // trades forward reach for height or width instead of stretching line.
    const anchor=1.15,range=Math.hypot(reach,dx,dy-anchor);
    const ratio=reach<5?1:Math.min(1,reach/range);
    const ahead=reach*ratio,lateral=dx*ratio,altitude=anchor+(dy-anchor)*ratio;
    sail.position.set(x+ahead*s-lateral*c,y+altitude,z+ahead*c+lateral*s);
    meters=clamp(Math.hypot(ahead,lateral,altitude-anchor),0,80);
    sail.rotation.set(.18+gust*.2+.54*circle,aim,turn-vx*.24-side*.24+.06*Math.sin(3*time),'YXZ');
    sail.scale.setScalar(scale*(.6+.4*clamp(time*3,0,1)));
    if(roll>0){
      roll=Math.max(0,roll-dt/.77);
      if(!roll){loops++;burst=.52;spark.copy(sail.position)}
    }
    sail.updateMatrix();
    if(p.hum?.handR?.getWorldPosition){
      p.hum.handR.getWorldPosition(hand).sub(origin);
    }else hand.set(x-.25*c,y+1.1,z+.25*s);
    end.set(0,.01,-.45).applyMatrix4(sail.matrix);
    const points=line.geometry.attributes.position;
    const bow=1+far*.095;
    for(let i=0;i<=20;i++){
      const t=i/20,b=t*(1-t)*bow;
      points.setXYZ(i,hand.x+(end.x-hand.x)*t-b*gust*c,hand.y+(end.y-hand.y)*t-b*.61,hand.z+(end.z-hand.z)*t+b*gust*s);
    }
    points.needsUpdate=true;
    pennants.count=Math.min(8,Math.floor((meters-.25)/10));
    for(let i=0;i<pennants.count;i++){
      const t=(i+1)*10/meters,b=t*(1-t)*bow;
      foil.position.lerpVectors(hand,end,t);
      foil.position.x-=b*gust*c;foil.position.z+=b*gust*s;foil.position.y-=b*.61;
      foil.rotation.set(.6*Math.cos(time*5+i),aim,1.3+.42*Math.sin(time*6+i));
      foil.scale.setScalar(1+i*.3);foil.updateMatrix();pennants.setMatrixAt(i,foil.matrix);
    }
    pennants.instanceMatrix.needsUpdate=true;
    for(let j=0;j<2;j++){
      const dir=j?1:-1,strip=tails[j].geometry.attributes.position;
      end.set(dir*.72,-.78,0).applyMatrix4(sail.matrix);
      for(let i=0;i<=20;i++){
        const t=i/20,phase=time*5-t*8+j;
        const along=t*scale*(.72+.19*Math.cos(phase)),drift=t*scale*(dir*.34+.32*Math.sin(phase)-vx*.55);
        const height=end.y-t*scale*(1.1+.19*Math.cos(phase*.67)-circle*.85);
        for(let k=0;k<2;k++){
          const width=drift+(k?1:-1)*(.048-.02*t)*scale;
          strip.setXYZ(i*2+k,end.x+along*s-width*c,height,end.z+along*c+width*s);
        }
      }
      strip.needsUpdate=true;
    }
    flash=Math.max(0,flash-dt);
    // First five rings teach the controls. Beyond them the rings drift
    // across the wind. Every new pass is an attempt at a farther catch.
    const driftMode=score>=course.length;
    hoop.visible=time>=nextWave||flash>0;
    if(hoop.visible){
      if(!flash){
        gateTime+=dt;
        const rate=Math.min(1.7,.78+high*.43+Math.max(0,score-5)*.055);
        gateSide=course[score%5]*(driftMode ? .86 : 1)+(driftMode ? .18*Math.sin(gateTime*rate*2.2):0);
        gateLift=driftMode ? .52*Math.sin(gateTime*rate+score):0;
      }
      const u=gateSide*span,h=base+gateLift*vertical;
      const r=reach<5?1:Math.min(1,reach/Math.hypot(reach,u,h-anchor));
      hoop.position.set(x+(reach*r+.18)*s-u*r*c,y+anchor+(h-anchor)*r,z+(reach*r+.18)*c+u*r*s);
      hoop.rotation.set(0,aim,time*(driftMode?1.25:.34));
      hoop.scale.setScalar(scale*(1+.32*Math.sin(flash*7)));
      const hit=Math.hypot((lateral-u*r)*.88,altitude-anchor-(h-anchor)*r)<.74*scale&&time>.47;
      hoop.material.color.set(hit||flash?reef:driftMode?0xfc69af:sun);
      hold=hit&&!flash?hold+dt:0;
      if(hold>.083){
        score++;hold=gateTime=0;flash=.42;burst=.52;spark.copy(hoop.position);
        keepDistance();
        if(score===course.length){
          for(const tail of tails)tail.material.color.set(sun);
          emit('world:viewpoint',{id:'kite_weaver'});
          toast(say('Golden ribbons! Catch the pink wind rings farther out.',
            '¡Cintas doradas! Atrapa los aros rosas a mayor distancia.'));
          nextWave=time+1.8;
        }else if(score>5&&score%5===0){
          toast(say('Wind rings','Aros de viento')+' ×'+(score-5)+' · '+say('Best ','Récord ')+best+' m');
        }
      }
    }
    burst=Math.max(0,burst-dt);stars.visible=burst>0;
    if(stars.visible){
      const q=1-burst/.52;
      for(let i=0;i<stars.count;i++){
        const a=i*2.4,r=scale*(.28+q*(1.3+i%4*.25));
        foil.position.set(spark.x+c*r*Math.cos(a),spark.y+r*Math.sin(a)-q*q*.5,spark.z-s*r*Math.cos(a));
        foil.rotation.set(q*6,a,q*5);foil.scale.setScalar((1-q)*1.9*scale);
        foil.updateMatrix();stars.setMatrixAt(i,foil.matrix);
      }
      stars.instanceMatrix.needsUpdate=true;
    }
    if(!G.interactables.includes(action))G.interactables.push(action);
    Object.assign(action,{x:p.pos.x,y:p.pos.y,z:p.pos.z,enabled:true,
      prompt:say('Loop','Giro')+(loops?' ×'+loops:'')+' · '+Math.round(meters)+' m · '+
        (recordNotice>0?say('Best ','Récord ')+best+' m':score<=5?score+'/5':'✦ '+(score-5))});
  }
  return {update,clear,start,get active(){return !!kit}};
}
