import * as T from 'three';
import {G} from '../../../core.js';

// Folded curtain seen above the treeline. Fade by the local solar cycle.
function northernLights(scene,y){
  const geo=new T.PlaneGeometry(265,46,108,1);
  const mat=new T.ShaderMaterial({
    transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
    uniforms:{clock:{value:0},strength:{value:0}},
    vertexShader:`
      uniform float clock;
      varying vec2 st;
      void main(){
        st=uv;
        vec3 p=position;
        p.y+=6.*sin(uv.x*13.+clock*.22)+2.*sin(uv.x*32.-clock*.4);
        p.z+=12.*sin(uv.x*18.-clock*.16);
        gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
      }`,
    fragmentShader:`
      varying vec2 st;
      uniform float clock,strength;
      void main(){
        float a=st.x+.018*sin(30.*st.x+clock*.26)+.002*clock;
        float bands=.57+.16*sin(a*55.)+.18*sin(a*190.)+.08*cos(a*480.);
        float fade=smoothstep(0.,.13,st.y)*pow(1.-st.y,1.6)*sin(3.14159*st.x);
        gl_FragColor=vec4(mix(vec3(.07,1.,.57),vec3(.45,.21,.9),st.y),strength*bands*fade);
      }`
  });
  const curtain=new T.Mesh(geo,mat);
  curtain.position.set(0,y+61,125);scene.add(curtain);
  return time=>{
    const night=G.sys.real?.sky?.night||0;
    curtain.visible=night>.06;
    mat.uniforms.strength.value=night*.85;
    mat.uniforms.clock.value=time;
  };
}
import {parts,animals,vehicle,balloon} from './tourModels.js';

// Local z follows the departure bearing. The same centre line drives the
// vehicle, water ribbon, zip cable and chart. Heights follow live terrain.
export function course(site){
  const {type,length}=site;
  const bend={jet:6,canal:3,cave:1.2,silfra:.42,buggy:7,sled:6,safari:9,balloon:10}[type]||0;
  return z=>bend*Math.sin(z/Math.max(1,length)*Math.PI*2);
}
function child(parent){
  const g=new T.Group();parent.add(g);return g;
}
function seeded(n){const x=Math.sin(n*731.417+1.8)*6317;return x-Math.floor(x)}
export function setUp(scene,site,height){
  const {type,length}=site,path=course(site);
  const {oval,box,rock,rod,light,finish}=parts(scene);
  const moving=child(scene),actors=[],pets=[];
  const lights=type==='sled'?northernLights(scene,height(0,0)):null;
  let board=null;
  if(!['penguin','bungy','jet'].includes(type))vehicle(moving,type);
  if(type==='buggy'){
    board=child(scene);vehicle(board,'board');board.visible=false;
  }
  function animal(kind,x,z,angle){
    const g=child(scene);animals(g,kind);
    g.position.set(x,height(x,z),z);g.rotation.y=angle;
    actors.push([g,angle,x,z]);return g;
  }
  if(type==='penguin'){
    for(let j=0;j<12;j++){
      const x=seeded(j)*8-4,z=4+seeded(j+32)*5;
      animal('penguin',x,z,2.1+seeded(j+4)*2.3).scale.setScalar(.77+.38*seeded(j+14));
    }
    for(let i=0;i<17;i++){
      const x=seeded(i+55)*16-8,z=10+seeded(i)*4,r=.5+seeded(i+2)*1.22;
      rock(i%2?0xc1ae96:0xa7a19a,x,height(x,z),z,r,r*.81,r*.86,.3,i*.8);
    }
  }
  if(type==='safari'){
    for(const [kind,z,x] of [['giraffe',15,11],['giraffe',20,12],['elephant',39,-11],['elephant',49,-12],['lion',71,11],['lion',74,9]])
      animal(kind,path(z)+x,z,-Math.sign(x)*1.25);
    for(let i=0;i<12;i++){
      const x=(i%2?1:-1)*(20+seeded(i)*24),z=seeded(i+6)*105,y=height(x,z);
      rod(0x664935,[x,y,z],[x+1,y+4,z],.18);
      for(let j=-1;j<=1;j++){
        rod(0x664935,[x+.65,y+2.7,z],[x+j*2,y+5,z],.108);
        // Flat-topped umbrella thorn sprays.
        for(let k=0;k<7;k++){
          const u=x+j*2+Math.cos(k*2.4)*1.92,v=z+Math.sin(k*2.4)*1.83;
          rod(0x634324,[x+j*2,y+5,z],[u,y+5.53,v],.042);
          rock(k%2?0x71813e:0x849443,u,y+5.6,v,1.26,.48,1.22,0,k);
        }
      }
    }
  }
  if(type==='balloon'){
    for(let j=0;j<5;j++){
      const g=child(scene);balloon(g,[0x336689,0xe1803e,0x2e9385,0xb43333,0x6062a2][j]);
      g.position.set((j%2?-1:1)*(32+12*j),height(0,0)+24+seeded(j)*45,30+j*20);
    }
    for(let i=0;i<30;i++){
      const x=(i%2?1:-1)*(28+seeded(i)*61),z=seeded(99+i)*124,y=height(x,z),h=5+seeded(i+5)*10;
      for(let j=0;j<5;j++)rock(j===4?0x956546:0xe2b98f,x,y+h*j*.205,z,4-j*.49,h*.27,3.7-j*.44,0,i);
    }
  }
  if(type==='sled'||type==='zip'){
    if(type==='sled')for(const s of [-1,1])for(const z of [3,5.6]){
      const dog=child(moving);animals(dog,'husky');dog.position.set(.56*s,-.23,z);pets.push(dog);
    }
    for(let i=0;i<46;i++){
      const z=seeded(i)*length,x=path(z)+(i%2?1:-1)*(6+seeded(i+81)*9),y=height(x,z);
      const h=6+seeded(i+33)*9;
      rod(0x64503b,[x,y,z],[x,y+h,z],.19);
      if(type==='zip'){
        // Cloud forest laurel with epiphytic bromeliad rosettes.
        for(let j=0;j<8;j++){
          const u=x+2.45*Math.sin(j*2.4),v=z+2.45*Math.cos(j*2.4),b=y+h-j*.55;
          rod(0x58462c,[x,b-2,z],[u,b,v],.114);
          rock(j%2?0x27603d:0x488145,u,b,v,1.98,1.64,2.15,.3,i+j);
          if(j%3===0)for(let k=0;k<6;k++){
            const angle=k*Math.PI/3;
            oval(k%2?0x97b641:0x569744,x+.16*Math.sin(angle),b-.89,z+.16*Math.cos(angle),.054,.28,.065,.74,angle);
          }
        }
      }else for(let j=0;j<18;j++){
        // Narrow northern spruce whorls, snow on the upper faces.
        const r=2.05*(1-j/20),a=j*2.4+i,b=y+h*(.31+.039*j);
        const u=x+.54*r*Math.sin(a),v=z+.54*r*Math.cos(a);
        rod(0x4a3d31,[x,b+.34,z],[u,b-.08,v],.039);
        rock(0x214539,u,b,v,.51*r,.62,r*.87,.32,a);
        rock(0xe3eef5,u,b+.23,v,.5*r,.5,r*.85,.32,a);
      }
    }
  }
  function cable(z){
    const f=z/length;
    return T.MathUtils.lerp(height(0,0)+17,height(0,length)+12,f)-2.9*Math.sin(f*Math.PI);
  }
  if(type==='zip'){
    for(const z of [0,length]){
      for(const s of [-1,1]){
        rod(0x68482c,[s,height(0,z),z],[s,cable(z)+.25,z],.149);
        rod(0x353c3a,[s,cable(z)+.25,z],[0,cable(z),z],.063);
      }
    }
    for(let j=0;j<32;j++){
      const z=j*length/32,v=(j+1)*length/32;
      rod(0x272c30,[0,cable(z),z],[0,cable(v),v],.037);
    }
  }
  if(['cave','canal','silfra','sled'].includes(type)){
    const cave=type==='cave',ice=type==='silfra',snow=type==='sled';
    const w=cave?3.7:ice?1.75:snow?2.48:4.25;
    for(let j=-2;j<=length+3;j++){
      const z=j,x=path(z),y=height(x,z),dx=path(z+.5)-path(z-.5);
      const slope=Math.atan2(height(path(z+.5),z+.5)-height(path(z-.5),z-.5),1);
      box(snow?0xe4eef4:ice?0x199da3:cave?0x103341:0x427c67,x,y+.016,z,w*2,.068,1.22,-slope,Math.atan(dx));
      for(const s of [-1,1]){
        if(ice||cave){
          const h=ice?.9+seeded(j+s)*2:5.1;
          rock(ice?0x34484b:0x423b37,x+s*(w+.55),y+h*.36,z,1.28,h*.86,1.53,0,j*.135);
        }else if(!snow&&j%4===0){
          const a=x+s*5.4;
          rod(0x715b32,[a,y,z],[a,y+4,z],.16);
          // Ahuejote willow along the chinampa edge.
          for(let k=0;k<11;k++){
            const u=a+Math.sin(k*2.4)*.92,v=z+Math.cos(k*2.4)*.8,h=6+seeded(j+k)*3;
            rod(0x684732,[a,y+2.42,z],[u,y+h,v],.046);
            oval(k%2?0x657f35:0x798c46,u,y+h-.49,v,.43,1.73,.49,0,k,.12*Math.cos(k));
          }
        }
      }
      if(cave&&j>=4){
        rock(0x312d2b,x,y+6.8,z,6.2,1.99,2.12);
        for(let i=0;i<25;i++){
          const k=j*25+i,r=.012+.027*seeded(k+4);
          light(i%3?0x75edff:0xbad9ff,x+seeded(k)*5.7-2.85,y+4.5+seeded(k+2)*.25,z+seeded(k+5),r,r*1.6,r);
        }
      }
    }
  }
  finish();
  return {moving,board,cable,animate(time,speed){
    lights?.(time);
    for(const [g,yaw,x,z] of actors){
      g.rotation.y=yaw+.17*Math.sin(time*.72+z);
      g.position.y=height(x,z);
      g.rotation.x=.052*Math.sin(time*1.8+x);
    }
    pets.forEach((dog,i)=>{
      const phase=time*12+i*2;
      dog.position.y=-.23+speed*.056*Math.abs(Math.sin(phase));
      dog.rotation.x=speed*.078*Math.cos(phase);
      for(const [leg,sign] of dog.userData.legs||[]){
        leg.rotation.x=sign*speed*.64*Math.sin(phase);
        leg.position.y=.42+Math.max(0,sign*Math.cos(phase))*.07*speed;
      }
    });
  }};
}
