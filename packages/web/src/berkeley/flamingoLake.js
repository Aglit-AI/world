import * as T from 'three';

// SF Zoo Flamingo Lake, OpenFreeMap water 56959103 and exhibit 3827980352.
// https://www.sfzoo.org/animals-exhibits/a-to-z/chilean-flamingo/
// Estimated flock, not wild range evidence. Metres from the central island.
// East, south, facing clockwise from south, posture (0 watch, 1 feed, 2 rest).
const birds=[
  [-6,-5,1,1],[-4,-6,.6,0],[-2,-6,-1,1],[1,-6,2,2],[4,-5,-2,0],
  [6,-4,-1,1],[6,-2,2,2],[-3,.4,-1,0],[-4,2,1.6,1],
  [-1,.1,-2,2],[1.4,.4,1,0],[.4,2.8,-1,1],[2.4,3.4,2.8,0]
];
// Eagle Island, OpenFreeMap 3828050572. Illustrative raft on the west side.
// https://www.sfzoo.org/animals-exhibits/a-to-z/pink-backed-pelican/
const pelicans=[
  [-16,2,1.8,1],[-15,4,-.9,0],[-14,6,-1.1,0],[-12,4,2,1],
  [-13,-1,-2,0],[-10,1,.2,0],[-9,6,2.7,1],[-6,8,-1,0]
];
function pelican(oval,link,point,phase,feeding){
  const rose='#e4b7ac',silver='#d1d1c9',slate='#787b83',ink='#29252b';
  const dip=feeding?Math.pow(.5+.5*Math.sin(phase),4):0;
  const rise=.024*Math.sin(phase*2);
  oval(0,.14+rise,0,.245,.21,.49,silver);
  oval(0,.28+rise,-.085,.19,.113,.365,rose);
  oval(0,.19+rise,-.435,.129,.072,.173,slate);
  for(const side of [-1,1]){
    oval(side*.18,.2+rise,-.08,.094,.145,.356,'#aaa9aa');
    for(let j=0;j<5;j++)oval(side*(.219-j*.017),.22+rise-j*.016,-.16-j*.038,.043,.079,.203,slate);
  }
  const h=.68+rise-.44*dip,f=.32+.35*dip;
  const bend=point(0,.45+rise-.17*dip,.16+.3*dip);
  link(point(0,.19,.31),bend,.117,silver);
  link(bend,point(0,h,f),.087,silver);
  oval(0,h,f,.116,.113,.16,'#eee9d9');
  for(const side of [-1,1]){
    oval(side*.102,h+.019,f+.05,.021,.025,.024,'#f9cb72');
    oval(side*.117,h+.021,f+.05,.011,.013,.014,ink);
  }
  const tip=point(0,h-.14-.21*dip,f+.43-.11*dip);
  link(point(0,h-.057,f+.06),tip,.064,'#db9456');
  link(point(0,h+.006,f+.1),tip,.034,'#ffdb82');
}

// North Lake Merced. Illustrative year-round group near the sandy bank.
// https://sfrecpark.org/DocumentCenter/View/19694/Birds-of-Herons-Head-Park-Complete-Guide#page=18
// https://www.allaboutbirds.org/guide/American_Coot/id
const coots=[[-4,-.9,1.3,0],[-2.7,-2.1,.4,1],[-1,.1,-1.2,0],
  [1.1,-1.7,1.1,0],[2.2,.3,-.65,1],[3.9,-.8,-1.7,0]];
export function mercedCoots(frame,ground,root){
  return lakeBirds(frame,ground,root,coots,37.727026,-122.499670,'American coots');
}
function coot(oval,link,point,phase,feed){
  const slate='#414650',black='#1f232b',white='#fffdf2';
  const bob=.012*Math.cos(phase*3),dip=feed?Math.max(0,Math.sin(phase))**5:0;
  oval(0,.065+bob,0,.109,.105,.197,slate);
  oval(0,.109+bob,-.17,.06,.05,.067,black);
  for(const side of [-1,1]){
    oval(side*.061,.087+bob,-.029,.056,.069,.148,'#363944');
    oval(side*.047,.082+bob,-.177,.019,.022,.043,white);
  }
  const h=.211+bob-.15*dip,f=.146+.022*Math.sin(phase*3)+.082*dip;
  link(point(0,.11,.115),point(0,h,f),.057,black);
  oval(0,h,f,.067,.078,.074,black);
  for(const side of [-1,1])oval(side*.062,h+.01,f+.026,.009,.011,.01,'#d14530');
  oval(0,h+.011,f+.067,.023,.039,.014,white);
  oval(0,h+.049,f+.057,.017,.01,.01,'#922920');
  link(point(0,h,f+.065),point(0,h-.023,f+.118),.021,white);
}

// Illustrative winter raft off the Harding Road shore, separate from sightings.
// https://goldengatebirdalliance.org/wp-content/uploads/2023/05/CCSF-Bird-Species-of-Conservation-Concern-2023.pdf#page=12
// https://www.allaboutbirds.org/guide/Western_Grebe/id
const grebes=[[-5,-1,1.2,0],[-3.1,.2,1.5,0],[-.6,-2.3,-1.9,1],
  [1.7,-.4,-1.3,0],[4.3,-1.2,-1.6,1],[6.1,-3.1,1,0]];
export function mercedGrebes(frame,ground,root){
  return lakeBirds(frame,ground,root,grebes,37.727040,-122.500113,'Western grebes');
}
function grebe(oval,link,point,phase,preen){
  const dark='#252e38',white='#fffdf2',back='#46515c';
  const rise=.012*Math.sin(phase*2),bend=preen?.5+.5*Math.sin(phase):.1;
  oval(0,.052+rise,0,.112,.098,.265,white);
  oval(0,.102+rise,-.025,.11,.073,.26,back);
  for(const s of [-1,1])oval(s*.069,.091+rise,-.04,.053,.059,.189,dark);
  const top=.39+rise-.17*bend,reach=.207-.26*bend;
  const base=point(0,.099+rise,.168),mid=point(0,.235+rise-.076*bend,.126-.065*bend);
  link(base,mid,.048,white);
  link(mid,point(0,top,reach),.036,white);
  link(point(0,.15+rise,.105),point(0,.235+rise-.076*bend,.094-.065*bend),.022,dark);
  link(point(0,.235+rise-.076*bend,.094-.065*bend),point(0,top,reach-.034),.021,dark);
  oval(0,top,reach,.059,.061,.092,white);
  oval(0,top+.025,reach-.009,.061,.048,.094,dark);
  for(const s of [-1,1])oval(s*.057,top+.009,reach+.024,.008,.011,.011,'#ba391f');
  link(point(0,top,reach+.068),point(0,top-.008,reach+.167),.015,'#d5bc51');
  link(point(0,top-.008,reach+.15),point(0,top-.012,reach+.197),.008,'#b0a03b');
}

export function eagleLake(frame,ground,root){
  return lakeBirds(frame,ground,root,pelicans,37.73272795,-122.49909818,'Pink-backed pelicans');
}
export function flamingoLake(frame,ground,root){
  return lakeBirds(frame,ground,root,birds,37.733502,-122.503237,'Chilean flamingos');
}
function lakeBirds(frame,ground,root,birds,lat,lon,name){
  let flock,last=-1;
  const pose=new T.Object3D(),color=new T.Color(),up=new T.Vector3(0,1,0),axis=new T.Vector3();
  function reset(){
    if(!flock)return;
    flock.removeFromParent();flock.geometry.dispose();flock.material.dispose();flock.dispose();
    flock=null;last=-1;
  }
  function follow(x,z,t){
    const [a,b]=frame.position(lat,lon);
    if(Math.abs(x-a)>85||Math.abs(z-b)>85){reset();return}
    if(!flock){
      flock=new T.InstancedMesh(new T.SphereGeometry(1,10,7),
        new T.MeshStandardMaterial({roughness:.88}),birds.length*40);
      flock.instanceMatrix.setUsage(T.DynamicDrawUsage);
      flock.name=name+(birds===grebes||birds===coots?' · Lake Merced':' · SF Zoo');
      flock.frustumCulled=false;
      root.add(flock);
    }
    flock.visible=true;
    if(t>=last&&t-last<.06)return;
    last=t;
    let n=0;
    function part(dx,h,dz,w,r,d,tint,rotation){
      pose.position.set(dx,h,dz);
      pose.scale.set(w,r,d);
      if(typeof rotation==='number')pose.rotation.set(0,rotation,0);
      else pose.quaternion.setFromUnitVectors(up,rotation);
      pose.updateMatrix();
      flock.setMatrixAt(n,pose.matrix);flock.setColorAt(n++,color.set(tint));
    }
    for(const [i,[u,v,yaw,mode]] of birds.entries()){
      const swimming=birds===pelicans;
      const drift=birds===grebes||birds===coots ? .57*Math.sin(t*.26+i) : swimming ? .42*Math.sin(.31*t+i) : 0;
      const ox=a+u+drift,oz=b+v+drift*.5,y=ground(ox,oz);
      if(!Number.isFinite(y))continue;
      const s=Math.sin(yaw),c=Math.cos(yaw),phase=t*.85+i*2.3;
      const pink=['#ffb2ac','#ffd1c3','#ffa19d'][i%3],dark='#302331',joint='#ee6476';
      function point(side,h,f){return [ox+c*side+s*f,y+h,oz-s*side+c*f]}
      function oval(side,h,f,w,r,d,paint){part(...point(side,h,f),w,r,d,paint,yaw)}
      function link(p,q,r,paint){
        axis.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
        const length=axis.length();
        part((p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2,r,length*.57+r*.45,r,paint,axis.normalize());
      }
      if(birds===coots){
        coot(oval,link,point,phase,mode);
        continue;
      }
      if(birds===grebes){
        grebe(oval,link,point,phase,mode);
        continue;
      }
      if(swimming){
        pelican(oval,link,point,phase,mode);
        continue;
      }
      for(const j of [-1,1]){
        const leg=j*.073,tuck=mode===2&&j===1;
        const knee=point(leg,.37,-.055);
        link(point(leg,.72,0),knee,.018,'#ada393');
        link(knee,point(leg,tuck?.59:.005,tuck?.19:.02),.015,'#a49d8e');
        oval(leg,.37,-.055,.027,.033,.03,joint);
        if(!tuck)oval(leg,.026,.07,.044,.018,.084,joint);
      }
      oval(0,.72,0,.186,.173,.34,pink);
      for(const j of [-1,1]){
        oval(j*.095,.704,-.23,.064,.071,.18,dark);
        oval(j*.119,.74,-.144,.075,.107,.218,'#ed5e70');
        oval(j*.122,.784,-.05,.078,.111,.244,pink);
      }
      // Sweep the bill across the shallows or tuck it against the scapulars.
      const feed=mode===1,rest=mode===2,turn=Math.sin(phase)*.12;
      const reach=feed?.49:rest?-.11:.28+turn*.28;
      const high=feed?.158+.024*Math.sin(phase*2):rest?.975:1.35+.045*Math.sin(phase);
      const side=rest?.11:turn;
      const p=point(0,.74,.23),q=point(0,feed?.64:1.03,.49),
        r=point(side,feed?.25:rest?1.16:1.16,feed?.32:rest?.19:-.065),
        end=point(side,high,reach);
      let prev=p;
      for(let k=1;k<=10;k++){
        const f=k/10,g=1-f;
        const next=p.map((val,j)=>val*g**3+3*q[j]*g*g*f+3*r[j]*g*f*f+end[j]*f**3);
        link(prev,next,.038,pink);prev=next;
      }
      oval(side,high,reach,.071,.075,.097,pink);
      const dir=rest?-1:1;
      for(const j of [-1,1])oval(side+j*.065,high+.018,reach+dir*.018,.012,.013,.013,dark);
      link(end,point(side,high-.022,reach+dir*.14),.042,'#efbab4');
      link(point(side,high-.022,reach+dir*.14),point(side,high-.12,reach+dir*.185),.035,dark);
    }
    flock.count=n;flock.instanceMatrix.needsUpdate=true;
    if(flock.instanceColor)flock.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(flock)flock.visible=false}};
}
