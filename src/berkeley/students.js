import * as T from 'three';
import {C,G} from '../core.js';
import {NPCS,DIALOGUES} from '../data.js';
import {dressStudent} from './studentLooks.js';
import {prepareActivity} from './studentMotion.js';

// The routes follow surveyed walks. Round the turns and cache arc-length
// samples so a wide corner takes longer to run than a narrow one.
function circuit(path){
  const curve=new T.CatmullRomCurve3(path.map(([x,z])=>new T.Vector3(x,0,z)),true,'catmullrom',.24);
  const length=curve.getLength(),n=Math.ceil(length*2),points=curve.getSpacedPoints(n);
  return (out,distance)=>{
    const t=((distance%length)+length)%length*n/length,i=Math.floor(t);
    const a=points[i],b=points[i+1],prev=points[(i+n-1)%n],next=points[(i+2)%n];
    out.x=a.x+(b.x-a.x)*(t-i);out.z=a.z+(b.z-a.z)*(t-i);
    out.yaw=Math.atan2(next.x-prev.x,next.z-prev.z);
  };
}
export function students(ground,origin,slacklines,root){
  const band=circuit([[6.4,8.2],[12.6,6.4],[9.8,-2.7],[6.9,-12.3],[-2.8,-9.4],[-12,-6.7],[-9.2,2.4],[-6.3,12],[-.4,10.3]]);
  const doe=circuit([[-112,-63],[-128,-65.5],[-159,-56.6],[-190.8,-47.2],[-203,-43],[-205.7,-13],[-209.6,-.2],[-200,29],[-188,36],[-183,56],[-113,35.8],[-91,29],[-101,10],[-112,-46]]);
  const south=circuit([[-44,14],[-22,10],[-15,32],[-7,38],[10,48],[7,37],[3,23],[0,10],[7,8],[10,20],[15,41],[11,49],[-14,75],[-21,73],[-34,35]]);
  const west=circuit([[-205.7,-13],[-209.6,-.2],[-200,29],[-188,36],[-187,20],[-193,-4]]);
  const glade=circuit([[-192,-108],[-185,-130],[-176,-145],[-126,-148],[-101,-138],[-98,-99],[-125,-90],[-151,-93],[-180,-90],[-194,-94]]);
  const green=circuit([[11,19],[14,35],[10,47],[-7,38],[-15,32],[-21,11],[-11,4],[-7,12],[1,11],[7,10]]);
  const cast=[];
  const disc=new T.Mesh(new T.CylinderGeometry(.18,.19,.04,24),new T.MeshToonMaterial({color:'#ff712b'}));
  disc.name='Memorial Glade flying disc';disc.visible=false;root.add(disc);
  const game=[[-155,-109],[-146,-117],[-137,-109]];
  const throwTime=()=>G.time.playSec/2.65;
  function thrower(i,t,out){
    const [x,z]=game[i];
    out.x=x+Math.sin(t*2.1+i*1.4)*1.4;
    out.z=z+Math.sin(t*1.57-i)*1.26;
    out.y=ground(out.x,out.z)+1.28;
    out.yaw=Math.atan2(-146-out.x,-111-out.z);
    return out;
  }
  const a={},b={};
  function follow(x,z){
    disc.visible=(x+146)**2+(z+111)**2<85**2;
    if(!disc.visible)return;
    const t=throwTime(),turn=Math.floor(t),u=T.MathUtils.smoothstep(t-turn,.14,1);
    thrower(turn%3,t,a);thrower((turn+1)%3,t,b);
    const bow=u*(1-u);
    disc.position.set(a.x+(b.x-a.x)*u+bow*2,a.y+(b.y-a.y)*u+bow*6.6,a.z+(b.z-a.z)*u-bow*2);
    disc.rotation.z=.32*(u-.5);
  }
  const movingStops=new Map();
  function arrive(name){
    const track=movingStops.get(name);
    if(track){
      const {route,speed,delay}=track,d=G.time.playSec*speed-delay;
      route(a,d);
      route(b,d+(route===band?5:10));
      // Look across the walk, giving the group room to go past.
      const x=b.x+1.35*Math.cos(b.yaw),z=b.z-1.35*Math.sin(b.yaw);
      G.sys.player.teleport(origin.x+x,origin.z+z,Math.atan2(a.x-x,a.z-z));
      return true;
    }
    const stop=stops.find(([key])=>key===name);
    if(!stop)return false;
    const [,x,z,dx,dz]=stop;
    G.sys.player.teleport(origin.x+x,origin.z+z,Math.atan2(dx-x,dz-z));
    return true;
  }
  const stops=[
    ['Campanile steps',-32,9.8,0,0],
    ['Memorial Glade',-146,-94,-146,-112],['Flying disc · Memorial Glade',-146,-94,-146,-112],
    ['CS study group · Jules and Rumi at Soda Hall',-75,-362,-75,-366],
    ['Doughnut fishing · Poppy at Sather Gate',-145,194,-141,189],
    ['Lucas · Campanile wall',-5.2,11.7,-5,15],
    ['Fox squirrels · Campanile lawn',14.2,19,11,14],
    ['Rachel · Doe Memorial Library',-156,-60,-154.8,-56],
    ['Florian · Dance practice at Lower Sproul',-218,312,-222,314],
    ['Slackline club · Nia and Ari',-4,-22,2,-24]
  ];
  function student(name,title,role,x,z,yaw,top,style,extras,line,delay=0){
    const k=cast.length,id='cal_'+name.toLowerCase();
    const model={height:[1.69,1.76,1.64,1.8][k%4],skin:['#b1714e','#ffdebd','#815039','#efb685','#d8946e'][k%5],
      hair:{style,color:['#34293c','#783b2c','#211f2e','#d78b36'][k%4]},extras,
      outfit:{style:'jacket',top,trim:'#ffca48',bottom:'#242e4b',boots:'#fff3dd',accent:'#f8f0d4'}};
    if(role==='dance'){
      model.height=1.96;
      model.hair.color='#f7cc68';
      model.hair.shade='#b57436';
    }
    dressStudent(id,name,role,model,k);
    const route=role==='walk'?(delay<0?west:south):role==='run'?(delay<0?glade:delay>=400?green:doe):['snare','trumpet','tuba','clarinet'].includes(role)?band:null;
    const lineRig=role==='balance'?slacklines[delay]:null;
    const speed=role==='walk'?1.21+.09*(k%4):role==='run'?3.56+.13*(k%5):role==='disc'?1.19:route===band?1.52:lineRig?0.52:0;
    const pos={x,z,yaw};
    if(name==='Zuri')movingStops.set('Doe running club · Zuri and Pax',{route,speed,delay});
    if(name==='Brian'){
      movingStops.set('Brian · Clarinet in the marching band',{route,speed,delay});
      movingStops.set('Campus marching band · Campanile',{route,speed,delay});
    }
    const routine={
      move(n){
        if(n.down)return;
        const t=G.time.playSec;
        if(route)route(pos,t*speed-delay);
        if(role==='disc')thrower(delay,throwTime(),pos);
        if(role==='dance'){
          pos.x=x+Math.sin(t*2.7)*.46;
          pos.yaw=yaw+Math.sin(t*2.7)*.39+Math.PI*2*T.MathUtils.smoothstep(t%9,7.6,8.65);
        }
        let height;
        if(lineRig){
          const phase=t*.27+delay*2,walk=Math.sin(phase);
          const v=lineRig.bend(.5+.34*walk,.25-.09*walk*walk+.018*Math.sin(6*t));
          pos.x=v.x;pos.z=v.z;height=v.y+.025;
          pos.yaw=lineRig.yaw+Math.PI*T.MathUtils.smoothstep(-Math.cos(phase),-.12,.12);
        }
        n.x=pos.x+origin.x;n.y=(height??ground(pos.x,pos.z))+origin.y;n.z=pos.z+origin.z;n.yaw=pos.yaw;
        n._it.x=n.x;n._it.y=n.y;n._it.z=n.z;
        if(n.humanoid){
          n.humanoid.root.position.set(n.x,n.y,n.z);
          n.humanoid.root.rotation.y=n.yaw;
        }
      },
      animate(h,dt){
        const t=G.time.playSec;
        const anim=role==='run'?'run':speed?'walk':'idle';
        if(h.anim!==anim)h.setAnim(anim);
        if(role!=='run'&&role!=='walk')prepareActivity(h,role,delay);
        // Advance from distance along the route. A character who was
        // culled can re-enter mid-stride even on a slow rendering frame.
        if(route){
          h.cycleM=route===band?1.52:(role==='run'?2.7:1.5)*h.k;
          const travelled=speed*(t-dt)-(route===band?0:delay);
          h.phase=2*Math.PI*(travelled%h.cycleM)/h.cycleM;
          h.blendT=1;
        }
        h.update(dt,speed/C.SPRINT_SPEED);
      }
    };
    cast.push({id,name,title,model,x:x+origin.x,z:z+origin.z,yaw,services:[],routine,
      talk:[{when:null,dialogue:id}],barks:[line[0]],line});
  }
  student('Nia','Slackline club','balance',-10,-21,0,'#147f85','ponytail',['backpack'],
    ['Look at the tree, not your toes.','My first time up here I made it halfway before I remembered to breathe.']);
  student('Ari','Slackline club','balance',2,-24,0,'#db622d','messy',[],
    ['Still counting that as a landing!','We wrap the trunks before we tighten the lines. The trees have enough knots already.'],1);
  student('Zuri','Doe running club','run',-128,-65,0,'#2e63a7','bun',[],
    ['One more lap around Doe!','My study partner promised to save my seat. That was four laps ago.']);
  student('Pax','Doe running club','run',-158,-57,0,'#eb9632','short',['earmuffs'],
    ['Library voices on the north steps.','We sprint the straightaway and whisper on the way back.'],12);
  for(const [name,delay] of [['Kavi',95],['Fern',202],['Pia',287],['Remy',-16],['Asha',-86],['Sven',-148],['Lou',410],['Noel',461]])
    student(name,'Running club','run',-144,-92,0,['#387590','#da7836','#6c5090'][cast.length%3],delay%2?'ponytail':'short',[],['See you at the next turn!'],delay);
  ['Joss','Dara','Cleo'].forEach((name,i)=>student(name,'Flying disc club','disc',...game[i],0,
    ['#148e74','#ed7546','#4a56ae'][i],['bun','short','ponytail'][i],[],['Go long!'],i));
  student('Poppy','Strawberry Creek angler','fishing',-141.8,191.5,Math.PI,'#a53e60','braid',['satchel'],
    ['I got a bite! Wait. That was me.','Glazed in the morning, sprinkles by noon. The really big ones lurk under Sather Gate.']);
  student('Jules','CS study group','study',-74,-366,-.36,'#355296','messy',['glasses','backpack'],
    ['My shower reminder hit a stack overflow.','I wrote a scheduler for finals. Somehow a shower is still waiting for a free thread.']);
  student('Rumi','CS study group','study',-76,-365.7,.52,'#4b8874','bun',['glasses'],
    ['I can smell the deadline.','My code finally passed. Now I just have to pass the exam. And find some soap.']);
  const roles=['clarinet','snare','trumpet','trumpet','tuba'];
  ['Brian','Tess','Omar','Miko','Dax'].forEach((name,i)=>student(name,i===0?'Marching band · Clarinet':'Campus marching band',roles[i],6,8,0,'#153465','short',i===0?['glasses']:[],
    [['Glasses up, clarinet out!','If I lose my place, I follow the snare. If Tess loses hers, we both follow the squirrels.'],
     ['Left foot first!','If I miss a turn, the entire brass section ends up in the bushes.'],
     ['Keep the line straight!','I use the tower clock to count down to rehearsal.'],
     ['Watch the plume!','I can march backward all the way to Doe. I just need somebody to steer.'],
     ['Make room for the big brass!','Found a squirrel in the bell this morning. Best seat on campus.']][i],i*1.83));
  student('Florian','Dance club','dance',-222,314,1.41,'#463777','messy',[],
    ['Save me eight counts!','I love dancing here. I can see my footwork reflected in the windows.']);
  for(const [name,style,delay,line] of [
    ['Selma','braid',3,'I’m racing the clock to my next class.'],
    ['Dev','short',42,'My sandwich is missing. Has anyone seen a squirrel with a baguette?'],
    ['Lani','long',81,'We’re meeting by the little trees. Look for the yellow slackline.'],
    ['Emil','curly',132,'I always take the long way back past the tower.'],
    ['Teo','spiky',-8,'Quiet, please. The library windows are open.'],
    ['Faye','ponytail',-57,'I found a four-leaf clover by the steps.']
  ])student(name,'Berkeley student','walk',-44,14,0,['#467d69','#b44757','#4657a1'][cast.length%3],style,
    [delay%2?'backpack':'satchel'],[line],delay);
  return {
    follow,arrive,
    get names(){
      const pins=[['Campanile steps',-32,9.8,true],['Flying disc · Memorial Glade',-146,-94,true],['Florian · Dance practice at Lower Sproul',-218,312,true],['Slackline club · Nia and Ari',-4,-22,true],['Doe running club · Zuri and Pax',-155,-57,true],
      ['Doughnut fishing · Poppy at Sather Gate',-144,194,true],['CS study group · Jules and Rumi at Soda Hall',-75,-362,true],
      ['Brian · Clarinet in the marching band',6.4,8.2,true],['Campus marching band · Campanile',6,9,true]];
      for(const pin of pins){
        const track=movingStops.get(pin[0]);
        if(!track)continue;
        track.route(a,G.time.playSec*track.speed-track.delay);
        pin[1]=a.x;pin[2]=a.z;
      }
      return pins;
    },
    activate(){
      for(const def of cast){
        NPCS[def.id]=def;
        DIALOGUES[def.id]={lines:def.line.map(text=>[def.id,text])};
      }
    },
    deactivate(){
      for(const def of cast){delete NPCS[def.id];delete DIALOGUES[def.id]}
    }
  };
}
