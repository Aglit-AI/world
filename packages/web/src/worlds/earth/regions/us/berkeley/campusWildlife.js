import * as T from 'three';
import {conditions} from '../../../../../wildlife/activity.js';
import {G,hash2,makeRng} from '../../../../../core.js';
import {compactGraphics} from '../../../../../rendering/quality/index.js';
import {channel} from '../../../../../berkeley/creeks.js';
import {foxLawns} from './campusResidents.js';

// Shared indexed rings for fur, shells, whiskers and fins. Part numbers
// let one instanced draw articulate every animal of the same shape.
const tau=2*Math.PI;
export function sculpt(palette){
  const v=[],c=[],index=[],joints=[],tint=new T.Color();
  const tangent=new T.Vector3(),across=new T.Vector3(),up=new T.Vector3();
  const rng=makeRng(177);
  function tube(bone,color,rows,n=6,vertical=false){
    let prev,prevPole;
    for(let i=0;i<rows.length;i++){
      const [x,y,z,r,h=r]=rows[i],a=rows[Math.max(i-1,0)],b=rows[Math.min(i+1,rows.length-1)];
      tangent.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
      if(i===0){
        const upright=vertical||Math.abs(tangent.x)>.9;
        across.set(upright?0:1,upright?1:0,0);
      }
      up.crossVectors(tangent,across).normalize();across.crossVectors(up,tangent);
      // A single tip vertex lets neighbouring faces share a smooth normal.
      // Skip zero-area triangles at both ends of each oval and tapered tuft.
      const first=v.length/3,pole=r===0&&h===0;
      for(let j=0;j<(pole?1:n);j++){
        const co=Math.cos(tau*j/n),si=Math.sin(tau*j/n),w=co*r,d=si*h;
        v.push(x+across.x*w+up.x*d,y+across.y*w+up.y*d,z+across.z*w+up.z*d);
        const hex=typeof color==='function'?color(co,si,i,j):color;
        tint.set(palette?.[hex]||hex);
        tint.multiplyScalar(rng.range(.91,1.08));
        c.push(tint.r,tint.g,tint.b);joints.push(bone);
      }
      if(i)for(let j=0;j<n;j++){
        const next=(j+1)%n;
        if(!prevPole)index.push(prev+j,prev+next,pole?first:first+j);
        if(!pole)index.push(prevPole?prev:prev+next,first+next,first+j);
      }
      prev=first;prevPole=pole;
    }
  }
  function oval(bone,color,x,y,z,w,h=w,d=w,n=7){
    const rows=[];
    for(let i=0;i<=5;i++){
      const a=Math.PI*(i/5-.5);
      const width=i===0||i===5?0:Math.cos(a);
      rows.push([x,y,z+d*Math.sin(a),w*width,h*width]);
    }
    tube(bone,color,rows,n);
  }
  function finish(){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(v,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(c,3));
    geo.setAttribute('joint',new T.Uint8BufferAttribute(joints,1));
    geo.setIndex(index);geo.computeVertexNormals();
    return geo;
  }
  return {tube,oval,finish};
}

export function foxSquirrel(palette){
  const {tube,oval,finish}=sculpt(palette);
  const rust='#b66031',honey='#e49c50',cream='#ffe1a7',umber='#6e3925',ink='#241824';
  const coat=(_,h,i,j)=>h<-.24?cream:h>.45?(i+j)%3?'#945537':'#724130':honey;
  // Broad plume rolling back over the shoulders, with a dark saddle,
  // buff fringe, two rows of guard hairs and a pale tuft at the tip.
  const plume=[[0,.119,-.088,.03],[0,.17,-.196,.046],[0,.226,-.278,.066],
    [0,.31,-.324,.093],[0,.405,-.318,.105],[0,.487,-.264,.11],
    [0,.55,-.185,.094],[0,.54,-.106,.068],[0,.477,-.062,.039],[0,.442,-.048,0]];
  tube(1,(x,y,i,j)=>i>7||y>.7?cream:y<-.65?umber:Math.abs(x)>.92?honey:(i+j)%2?rust:'#bd7950',plume,12);
  for(let i=2;i<8;i++)for(const k of [-1,1]){
    const [,y,z,r]=plume[i],next=plume[i+1];
    tube(1,i%2?'#edb77b':'#84533c',[[k*r*.72,y,z,.026],
      [k*r*.97,y+.02,z+(next[2]-z)*.48,.019],[k*r*.96,next[1]+.03,next[2],0]],5);
  }
  oval(0,coat,0,.141,-.039,.107,.132,.155,12);
  oval(0,coat,0,.193,.058,.091,.145,.108,10);
  oval(0,cream,0,.18,.13,.064,.095,.039);
  // A single curved brow flows into a narrow muzzle. Keep the fur colours
  // in the squirrel palette so the grey species inherit the same markings.
  tube(2,coat,[[0,.287,.033,0],[0,.294,.064,.074,.075],
    [0,.296,.119,.105,.098],[0,.289,.168,.104,.091],
    [0,.277,.209,.077,.062],[0,.269,.241,.044,.033],[0,.269,.255,0]],14);
  for(const k of [-1,1]){
    tube(2,(_,y)=>y<-.4?honey:umber,[[k*.052,.338,.111,.024],
      [k*.062,.376,.101,.036,.026],[k*.07,.415,.091,.029,.018],[k*.073,.432,.089,0]],9);
    tube(2,'#ebad85',[[k*.058,.353,.129,.009],[k*.064,.379,.123,.024,.009],
      [k*.07,.406,.111,.015,.007],[k*.072,.419,.105,0]],8);
    oval(2,cream,k*.038,.257,.222,.05,.038,.04,9);
    oval(2,cream,k*.068,.305,.204,.034,.038,.026,10);
    oval(10,(_,h)=>h<-.45?'#7e4834':ink,k*.069,.309,.213,.031,.035,.029,11);
    oval(10,'#fffdf0',k*.069-.006,.32,.239,.01);
    oval(10,'#ffd898',k*.08,.297,.234,.004,.004,.004,5);
    tube(2,umber,[[0,.26,.256,.0024],[k*.01,.249,.254,.0022],[k*.022,.25,.257,0]],5);
    for(let j=-1;j<=1;j++)tube(2,'#684737',[[k*.053,.26,.238,.0023],[k*.10,.26+j*.013,.249,.0015],[k*.152,.264+j*.025,.229,0]],4);
    oval(4,rust,k*.078,.09,-.079,.061,.079,.098,8);
    oval(4,'#844326',k*.085,.026,-.019,.039,.025,.083);
    tube(3,honey,[[k*.065,.213,.073,.038],[k*.067,.157,.124,.035],[k*.038,.169,.183,.019]]);
    oval(3,umber,k*.031,.183,.187,.025,.027,.032);
    for(let j=-1;j<=1;j++)oval(4,honey,k*.086+j*.015,.017,.048,.008,.012,.024,5);
  }
  oval(2,ink,0,.272,.252,.023,.016,.013);
  oval(3,'#995126',0,.184,.207,.035,.037,.033);
  oval(3,(_,h,i,j)=>(i+j)%2?'#543826':'#774528',0,.203,.208,.039,.016,.037,10);
  tube(3,'#543826',[[0,.209,.21,.007],[.003,.222,.211,.005],[.011,.229,.211,0]],5);
  return finish();
}

function crawdad(){
  const {tube,oval,finish}=sculpt();
  const rust='#ba5541',red='#dc6042',dark='#763b39',gold='#f4975b';
  oval(0,rust,0,.042,.015,.045,.038,.074,10);
  for(let i=0;i<5;i++){
    const r=.039-i*.0038;
    oval(5,i%2?rust:dark,0,.033,-.051-i*.019,r,.026-i*.002,.023);
  }
  for(const k of [-1,1]){
    oval(5,red,.019*k,.019,-.149,.023,.009,.032);
    oval(0,'#242334',k*.026,.067,.068,.012);
    oval(0,'#ffffcf',k*.028,.073,.074,.004);
    tube(6,gold,[[k*.011,.05,.069,.004],[k*.029,.068,.127,.003],[k*.078,.079,.23,0]],4);
    tube(6,dark,[[k*.029,.031,.021,.012],[k*.087,.025,.042,.014],[k*.098,.046,.086,.012]]);
    oval(6,red,k*.103,.047,.108,.028,.018,.045);
    tube(6,red,[[k*.116,.044,.115,.019],[k*.117,.046,.15,.013],[k*.095,.047,.181,0]]);
    tube(6,gold,[[k*.088,.046,.114,.015],[k*.079,.045,.139,.01],[k*.09,.045,.16,0]]);
    for(let i=0;i<4;i++){
      const z=.03-i*.026;
      tube(7+i%2,rust,[[k*.027,.031,z,.0065],[k*.07,.045,z*1.35,.006],[k*.096,0,z*1.65,.002]],5);
    }
  }
  return finish();
}

function minnow(){
  const {tube,oval,finish}=sculpt();
  tube(5,(_,h)=>h>.45?'#465f56':h<-.35?'#b4e6d9':h<.1?'#8fada9':'#6e9189',
    [[0,0,-.104,.007,.013],[0,0,-.063,.016,.021],[0,0,-.004,.034,.042],
      [0,0,.049,.031,.038],[0,0,.087,.021,.026],[0,0,.108,0]],10);
  for(const k of [-1,1]){
    oval(5,'#162d39',k*.021,.009,.068,.007,.008,.009);
    tube(5,'#d4a35e',[[k*.019,-.007,.032,.006],[k*.052,-.02,-.005,0]],5);
    tube(5,'#73988c',[[0,0,-.097,.007,.012],[0,.012*k,-.119,.005,.017],[0,.041*k,-.151,0]],6);
  }
  tube(5,'#6f886c',[[0,.034,-.024,.005],[0,.048,-.035,.008],[0,.057,-.055,0]]);
  for(const z of [-.013,.009,.032])tube(9,'#d7ebce',[[0,.034,z,.004],[0,.066,z-.008,0]],5);
  return finish();
}

function movement(shader){
  shader.vertexShader='attribute float joint; attribute vec4 motion;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    float swish=motion.x,beat=motion.y,dip=motion.z,run=motion.w;
    if(joint==0.){
      transformed.y-=dip*.067*smoothstep(-.13,.12,position.z);
    }else if(joint==1.){
      float reach=max(position.y-.115,0.);
      float curl=smoothstep(.16,.52,position.y);
      transformed.x+=swish*reach*(.52+curl)+.026*beat*curl;
      transformed.y-=reach*run*.62-.022*beat*curl;
      transformed.z-=reach*run*.55;
    }else if(joint==2. || joint==10.){
      // Pitch around the neck as the animal bends, keeping the eyes and
      // cheek tufts rigid. A brief blink replaces the long squint at rest.
      if(joint==10.) transformed.y=mix(position.y,.309,.91*smoothstep(.239,.25,swish));
      float nod=.54*dip;
      float rise=transformed.y-.203,forward=position.z-.083;
      float cosine=sqrt(1.-nod*nod);
      transformed.y=.203+rise*cosine-forward*nod-.071*dip;
      transformed.z=.083+rise*nod+forward*cosine+.041*dip;
    }else if(joint==3.){
      float paw=smoothstep(.064,.177,position.z);
      transformed.y-=dip*mix(.054,.142,paw)-max(0.,beat)*paw*.056;
      transformed.z+=paw*(dip*.034+beat*.061*sign(position.x));
      transformed.y+=paw*.024*max(0.,beat*sign(position.x));
    }else if(joint==4.){
      transformed.y+=max(0.,-beat)*.058;
      transformed.z-=beat*.068*sign(position.x);
    }else if(joint==5.){
      transformed.x+=swish*max(0.,-position.z-.016);
    }else if(joint==6.){
      float lever=max(0.,position.z-.036);
      transformed.x+=beat*sign(position.x)*lever*.15;
      transformed.y+=abs(beat)*lever*.19;
    }else if(joint==9.){
      transformed.y=mix(.023,position.y,dip);
    }else{
      transformed.z+=beat*(joint==7.?1.:-1.)*.011;
    }
  `);
}

export function batch(city,name,make,limit,animate=movement){
  let mesh,count=0,failed=false;
  function show(pose,x,y,z,w){
    if(failed)return;
    if(!mesh){
      // A broken cosmetic model must never unwind entering or updating
      // the whole district. Quarantine only this batch until disposal.
      let geo;
      try{
        geo=make();
        if(!geo?.isBufferGeometry)throw Error('Missing wildlife geometry');
      }catch(err){
        failed=true;
        console.warn('[World] Skipping wildlife model',name,err);
        return;
      }
      geo.setAttribute('motion',new T.InstancedBufferAttribute(new Float32Array(limit*4),4).setUsage(T.DynamicDrawUsage));
      const mat=new T.MeshToonMaterial({vertexColors:true});
      mat.onBeforeCompile=animate;
      mesh=new T.InstancedMesh(geo,mat,limit);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled=false;mesh.name=name;city.add(mesh);
    }
    pose.updateMatrix();
    mesh.setMatrixAt(count,pose.matrix);
    mesh.geometry.attributes.motion.setXYZW(count++,x,y,z,w);
  }
  function flush(){
    if(!mesh)return;
    mesh.count=count;mesh.visible=count>0;
    if(count){mesh.instanceMatrix.needsUpdate=true;mesh.geometry.attributes.motion.needsUpdate=true}
    count=0;
  }
  function dispose(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();
    mesh=null;count=0;
  }
  return {show,flush,dispose};
}

// Use only trunks actually drawn. The landscape omits some survey points
// at doors, and the esplanade has its own set of pollarded trees.
function territories(city,trees){
  const trunk=new Map(),patches=new Set(),rows=[];
  const base=city.parent.position;
  const key=(x,z)=>Math.round(x*10)*65536+Math.round(z*10);
  for(const q of city.userData.climb?.all||[])if(q.r)trunk.set(key(q.x-base.x,q.z-base.z),q.r);
  for(const [x,z,h] of trees){
    const radius=trunk.get(key(x,z));
    if(!radius)continue;
    const small=h===3.5,size=small?13:27,cell=Math.floor(x/size)+','+Math.floor(z/size)+','+size;
    if(patches.has(cell))continue;
    patches.add(cell);
    const rng=makeRng(key(x,z)),yaw=small?(x< -10?1.32:-1.72):rng()*tau;
    rows.push({x,z,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw),r:radius||Math.min(1,h*.055),
      time:rng()*19,pace:rng.range(.88,1.11),scale:rng.range(.9,1.16),
      run:rng.range(1.66,small?2.6:3.2),rise:small?1.55:Math.min(2.65,h*.30)});
  }
  return rows;
}

// Reserve short reaches of the same rounded, measured channel that the
// water shader uses. Stay off the survey boundaries and sharp corners.
function shoals(paths){
  const rows=[];
  for(const [width,path] of paths)if(!width){
    let last=-Infinity;
    channel(path,3.7,({x,z,a,b})=>{
      const length=Math.hypot(b[0]-a[0],b[1]-a[1]);
      if(a[4]-last<9||length<2||x< -505||x>335||z< -440||z>350)return;
      last=a[4];
      const rng=makeRng(Math.round(x*19+z*1333));
      rows.push({x,z,dx:(b[0]-a[0])/length,dz:(b[1]-a[1])/length,reach:Math.min(2.1,length*.4),
        time:rng()*tau,side:rng.sign()});
    });
  }
  return rows;
}

const clamp=x=>Math.max(0,Math.min(1,x));
function ease(x){x=clamp(x);return x*x*(3-2*x)}
function nearby(list,x,z,range,count){
  const rows=[];
  for(const q of list){
    const d=(x-q.x)**2+(z-q.z)**2;
    if(d>=range*range)continue;
    q.distance=d;rows.push(q);
  }
  return rows.sort((a,b)=>a.distance-b.distance).slice(0,count);
}

// Check indoor space along the whole route in every district. The extra
// tree, step and door checks are specific to the north campus survey.
export function campusRange(frame,roads,buildings,onSteps,ground){
  return (q,start,end,pad=.42,distributed=false)=>{
    const {x,z,dx,dz}=q;
    const north=frame.home&&x>=-265&&x<=65&&z>=-260&&z<=-60;
    const n=Math.ceil((end-start)/.42)||1;
    for(let i=0;i<=n;i++){
      const t=start+(end-start)*i/n,u=x+dx*t,v=z+dz*t;
      if(roads.indoorHabitat(u,v,ground(u,v),pad))return false;
      // Survey routes can cross a narrow plaza between their endpoints.
      // Authored residents retain their dedicated route and door checks.
      if(distributed){
        const surface=roads.surface(u,v);
        if(surface==='hard'||surface==='court'||surface==='water'||roads.fishingWater(u,v,true))return false;
      }
      if(!north)continue;
      if(!roads.campusTreeFits(u,v,pad)||onSteps(u,v)||
         onSteps(u+dz*pad,v-dx*pad)||onSteps(u-dz*pad,v+dx*pad)||
         roads.surface(u,v)==='hard'||roads.fishingWater(u,v,false,true)||
         !roads.clearSite(u,v,pad))return false;
    }
    if(!north)return true;
    // Include secondary doors and the clear space in front of the sill.
    for(const b of buildings){
      if(Math.abs(x-b.x)>b.radius+10||Math.abs(z-b.z)>b.radius+10)continue;
      for(const door of b.doors||[]){
        const a=door.x-x,c=door.z-z,t=Math.max(start,Math.min(end,a*dx+c*dz));
        if((a-dx*t)**2+(c-dz*t)**2<(2+pad)**2)return false;
      }
    }
    return true;
  };
}

export function campusWildlife(city,trees,paths,ground,roads){
  const animals=territories(city,trees),water=shoals(paths),pose=new T.Object3D();
  const landN=compactGraphics?5:9,waterN=compactGraphics?2:4;
  const fox=batch(city,'Fox squirrels',foxSquirrel,landN);
  const shell=batch(city,'Strawberry Creek crayfish',crawdad,waterN);
  const fish=batch(city,'Roach minnows and sticklebacks',minnow,4*waterN);
  let nextLight=-1,foraging=1,revision,nextCheck=0;
  let px=Infinity,pz=Infinity,land=[],pools=[],visible=false;
  // Lawn regulars share the tree squirrels' mesh, contact path and cap.
  for(const [x,z,yaw,run] of foxLawns){
    const rng=makeRng(hash2(Math.round(x*10),Math.round(z*10),541)*4294967296);
    animals.push({x,z,yaw,dx:Math.sin(yaw),dz:Math.cos(yaw),r:.22,
      time:rng()*19,pace:rng.range(.86,1.12),scale:rng.range(.95,1.12),run,rise:0,lawn:true});
  }
  let nearest=null,range=0;
  function forage(q,t,x,z){
    const phase=t*q.pace+q.time,u=phase%19;
    const face=ease((u-5.5)*2.4),back=ease((u-6)*.82),out=ease((u-14.75)*.79);
    const up=q.lawn?0:ease((u-7.24)*2.6)-ease((u-14.32)*2.6);
    const rise=ease((u-7.44)*.65)-ease((u-13.05)*.65);
    const flip=ease((u-12.12)*1.5);
    const walk=Math.max(Math.sin(Math.PI*back),Math.sin(Math.PI*out),Math.sin(Math.PI*rise));
    // Phase is distance driven on bark, including the trip down.
    const stride=rise*q.rise*24;
    const beat=Math.sin(up>.8?stride:phase*19)*walk;
    const radius=q.r+.22*(1-up)+(q.safeRun??q.run)*(1-back+out)-up*.009*q.scale;
    const a=q.x+q.dx*radius,b=q.z+q.dz*radius;
    const scale=q.scale*.73*ease((36-Math.hypot(x-a,z-b))/8);
    if(scale<.03)return;
    const dip=up*.84+(1-up)*(.52+.46*Math.sin(phase*2.79))*(1-walk)+walk*.79*(1-up);
    const lift=.24*up+q.rise*rise+(.057-.046*up)*Math.abs(beat);
    pose.position.set(a,ground(a,b)+lift,b);
    pose.rotation.set(-up*Math.PI*.5,q.yaw+face*Math.PI+.16*(1-up)*Math.sin(phase*2.2),0,'YXZ');
    pose.rotateY(flip*Math.PI);
    pose.scale.setScalar(scale);
    if(G.sys.real?.wildlife?.observe(q,'native_sciurus_niger','Fox squirrel',pose,lift>.42))return;
    const d=(x-pose.position.x)**2+(z-pose.position.z)**2;
    if(d<range){
      range=d;nearest=q;
      q.labelX=pose.position.x;q.labelZ=pose.position.z;q.labelY=pose.position.y+.77*scale;
    }
    fox.show(pose,.18*Math.sin(phase*3.2)+.08*Math.sin(phase*9.8),beat,dip,Math.max(walk,up));
    return true;
  }
  function swim(q,t,x,z){
    const phase=t+q.time,fade=ease((24-Math.hypot(x-q.x,z-q.z))/6);
    if(fade<.03)return;
    // Face upstream. Stocky red crawdads walk in the margins, the small
    // stickleback pauses at the opposite bank from the shoal and darts.
    for(let i=0;i<5;i++){
      const crab=i===0,stick=i===1,angle=phase*(crab?.58:1.2)+i*.77;
      const wave=Math.sin(angle),dart=Math.tanh(4*wave);
      const along=q.reach*(crab?.33*wave:stick?.36*dart:(i-3)*.35+.29*Math.sin(phase));
      const side=q.side*(crab?1.32+.082*wave:stick?-.98+.094*dart:(i-3)*.33+.11*wave);
      const a=q.x+q.dx*along+q.dz*side,b=q.z+q.dz*along-q.dx*side;
      const scale=(crab?1:stick?.58:.94)*fade;
      const heading=Math.atan2(-q.dx,-q.dz)+(crab?.72*q.side:.12)*Math.cos(angle);
      const y=ground(a,b),tilt=Math.atan2(ground(a+q.dx*.18,b+q.dz*.18)-y,.18);
      pose.position.set(a,y+.032+(crab?.002:.013)*scale,b);
      pose.rotation.set(tilt,heading,0,'YXZ');pose.scale.setScalar(scale);
      const stroke=Math.sin(angle*(crab?4:8));
      if(crab)shell.show(pose,stroke*.12,Math.sin(angle*3),0,0);
      else fish.show(pose,stroke*(stick?.28-.19*Math.abs(dart):.32),0,stick?1:0,0);
    }
  }
  return (x,z,time,home=true)=>{
    nearest=null;range=12*12;
    const active=home&&x>=-548&&x<=378&&z>=-485&&z<=398;
    if(!active&&!visible)return;
    visible=active;
    if(!visible){land=[];pools=[];px=Infinity}
    else if((x-px)**2+(z-pz)**2>16||
      (time>=nextCheck||time<nextCheck-1)&&revision!==roads.habitatVersion()+roads.waterVersion+roads.maskVersion){
      nextCheck=time+1;
      revision=roads.habitatVersion()+roads.waterVersion+roads.maskVersion;
      px=x;pz=z;
      land=nearby(animals,x,z,40,animals.length).filter(q=>{
        if(q.checked!==revision){
          q.checked=revision;
          // The lawn animation starts .44 m from its anchor. Tree runs
          // include the inward shift onto bark. Try a short run before
          // withholding a resident, and restore full travel after reload.
          const start=q.lawn ? .44 : q.r-.012;
          q.safeRun=q.run;
          q.safe=roads.campusRange(q,start,q.r+.22+q.run,.28);
          if(!q.safe){
            q.safeRun=q.run*.45;
            q.safe=roads.campusRange(q,start,q.r+.22+q.safeRun,.28);
          }
        }
        return q.safe||q.contact?.trapped||q.contact?.held;
      });
      pools=nearby(water,x,z,28,waterN);
    }
    if(time>=nextLight||time<nextLight-2){
      const c=conditions(G.sys.real,G.time.hours);
      foraging=(c.day+.32*c.twilight)*(c.storm?.18:1-.32*c.rain);
      nextLight=time+1;
    }
    // Filter before spending a slot. At night a few familiar lawn
    // residents remain available, while the wider population rests.
    let shown=0,regulars=0;
    for(const q of land){
      if(shown>=landN)break;
      const familiar=q.lawn&&regulars<2&&q.distance<24*24;
      if(!familiar&&!q.contact?.trapped&&hash2(Math.floor(q.x*10),Math.floor(q.z*10),541)>=foraging)continue;
      if(forage(q,time,x,z)){shown++;if(q.lawn)regulars++}
    }
    for(const q of pools)swim(q,time,x,z);
    fox.flush();shell.flush();fish.flush();
    return nearest;
  };
}
