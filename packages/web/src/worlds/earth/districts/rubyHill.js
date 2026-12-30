import * as T from 'three';
import {skier} from './skiModels.js';
import {t} from '../../../i18n.js';

// Metres in the projected district. s follows the fall line, u crosses it.
const start=[39.68837,-105.00383], yaw=2.48;
const dx=Math.sin(yaw), dz=Math.cos(yaw);
export const places=[{
  buildingId:'denver-ruby-hill-rail-yard', tier:0, status:'draft', outdoor:true,
  name:t('ski.ruby','Denver · Ruby Hill Rail Yard · Ski slope'),
  searchTerms:'ski skiing downhill snow Ruby Hill Rail Yard esquí nieve descenso Winter Park 2007',
  loc:start, yaw, resume:true, view:{pitch:-.28}
}];

const clamp=x=>Math.max(0,Math.min(1,x));
const blend=x=>clamp(x)**2*(3-2*clamp(x));

export function rubyHill(G,root,origin,{frame,outer,ground}){
  let ox,oz,span,x0,z0,revision,profile,scene,skis;
  let riding=false,speed=0,turn=0;
  const post={id:'ruby_hill_ski',kind:'sport',label:'',enabled:false,auto:false,radius:0,
    use(){
      if(!post.enabled||G.mode!=='play'||G.uiHold||!eligible())return false;
      if(riding)stop();
      else {riding=true;speed=2;G.player.yaw=yaw}
      return true;
    }};
  function stop(){
    if(riding)G.player.vel.x=G.player.vel.z=0;
    speed=turn=0;riding=false;
    skis?.removeFromParent();
    post.enabled=false;
    if(G.focus===post)G.focus=null;
  }
  const locals=[];
  function releaseSlope(){
    if(scene){
      scene.removeFromParent();
      scene.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
      scene=null;
    }
    profile=null;
  }
  function clear(){
    stop();
    releaseSlope();
    for(const actor of locals)actor.free();
    locals.length=0;
  }
  function downhillTraffic(){
    // Stagger two skiers on opposite edges, leaving the centre line clear.
    for(let i=0;i<2;i++){
      const actor=locals[i]??=skier(root,i);
      const time=(G.time.playSec+i*10)%20;
      if(time>=16){actor.hide();continue}
      const s=time<12?time*7:(84+7*(time-12)-.875*(time-12)**2);
      const phase=s*.16+i*Math.PI, u=(i?6:-6)+1.55*Math.sin(phase);
      const grade=Math.atan((snow(s-.5,u)-snow(s+.5,u)));
      actor.pose(X(s,u),snow(s,u),Z(s,u),yaw-Math.atan(.248*Math.cos(phase)),grade,Math.sin(phase));
    }
  }
  function locate(){
    if(frame.home)return false;
    if(ox!==frame.ox||oz!==frame.oz||span!==frame.span||x0===undefined){
      clear();
      ({ox,oz,span}=frame);
      [x0,z0]=frame.position(...start);
    }
    return true;
  }
  const X=(s,u)=>x0+s*dx-u*dz, Z=(s,u)=>z0+s*dz+u*dx;
  // Keep the groomed lane above the streamed ground. Fit the profile uphill
  // from the apron, feathering the banks back into the surrounding park.
  function prepare(){
    if(profile&&revision===outer.revision)return;
    revision=outer.revision;
    profile=[];
    for(let i=24;i>=0;i--){
      const s=i*4;
      let y=-Infinity;
      for(let u=-12;u<=12;u+=3)y=Math.max(y,ground(X(s,u),Z(s,u)));
      profile[i]=Math.max(y+.24,i===24?-Infinity:profile[i+1]+(s<76?.54:.1));
    }
  }
  function height(s,u,base){
    const d=Math.max(0,Math.min(96,s))/4,i=Math.min(23,Math.floor(d));
    const y=profile[i]+(profile[i+1]-profile[i])*(d-i);
    return base+Math.max(.035,y-base)*blend((26-Math.abs(u))/16)*blend((s+26)/26)*blend((108-s)/12);
  }
  function surface(x,z,base){
    if(!locate()||Math.abs(x-x0)>140||Math.abs(z-z0)>140)return base;
    const s=(x-x0)*dx+(z-z0)*dz,u=(z-z0)*dx-(x-x0)*dz;
    if(s<=-26||s>=108||Math.abs(u)>=26)return base;
    prepare();
    return height(s,u,base);
  }
  const snow=(s,u)=>height(s,u,ground(X(s,u),Z(s,u)));
  function block(parent,color,w,h,l,x,y,z){
    const m=new T.Mesh(new T.BoxGeometry(w,h,l),new T.MeshStandardMaterial({color}));
    m.position.set(x,y,z);parent.add(m);
    return m;
  }
  function build(){
    const group=new T.Group();
    group.position.set(x0,0,z0);group.rotation.y=yaw;
    const vertices=[],faces=[],colors=[];
    for(let s=-26;s<=108;s+=2){
      for(let u=-26;u<=26;u+=2){
        const i=vertices.length/3;
        vertices.push(-u,snow(s,u)+.018,s);
        const c=Math.abs(u)>10?.86:.97-.025*Math.cos(u*1.57);
        colors.push(c*.88,c*.95,c);
        if(s<108&&u<26)faces.push(i,i+1,i+27,i+1,i+28,i+27);
      }
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
    geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geo.setIndex(faces);geo.computeVertexNormals();
    const piste=new T.Mesh(geo,new T.MeshStandardMaterial({vertexColors:true,roughness:.94}));
    piste.receiveShadow=true;group.add(piste);
    for(const s of [3,20,38,56,74,94])for(const side of [-1,1]){
      const u=side*10,y=snow(s,u),color=s%4===0?0x1378ba:0xe73927;
      block(group,color,.07,1.8,.07,u,y+.9,s);
      block(group,color,1.1,.52,.045,u+side*.53,y+1.46,s);
      block(group,0xffffff,1.1,.09,.05,u+side*.53,y+1.39,s);
    }
    group.userData.revision=revision;
    root.add(group);
    return group;
  }
  function eligible(){
    const p=G.player;
    if(!scene||G.sys.real?.arrivalPending||!p.grounded||p.state!=='ground'||p.ride||p.deck||p.seat||p.shape||p.action||p.climb?.on)return false;
    const x=p.pos.x-origin.x-x0,z=p.pos.z-origin.z-z0,s=x*dx+z*dz,u=z*dx-x*dz;
    return s>=-3&&s<(riding?96:74)&&Math.abs(u)<9.5&&Math.abs(p.pos.y-origin.y-snow(s,u))<.55;
  }
  function update(){
    const p=G.player;
    if(!locate()||Math.hypot(p.pos.x-origin.x-x0,p.pos.z-origin.z-z0)>360){
      if(scene||profile)clear();
      return;
    }
    if(scene&&scene.userData.revision!==outer.revision)releaseSlope();
    prepare();
    if(!scene)scene=build();
    downhillTraffic();
    if(!eligible()){stop();return}
    post.enabled=!G.uiHold;
    post.prompt=riding?t('ski.stop','Stop skiing'):t('ski.go','Ski downhill');
    Object.assign(post,{x:p.pos.x,y:p.pos.y,z:p.pos.z});
    if(!riding||!p.hum)return;
    if(!skis){
      skis=new T.Group();
      for(const u of [-.105,.105]){
        block(skis,0x153259,.115,.045,1.65,u,.048,.05);
        block(skis,0xff512e,.115,.05,.24,u,.092,.96).rotation.x=-.36;
      }
    }
    if(skis.parent!==p.hum.root)p.hum.root.add(skis);
    const s=(p.pos.x-origin.x-x0)*dx+(p.pos.z-origin.z-z0)*dz;
    const i=Math.max(0,Math.min(23,Math.floor(s/4)));
    skis.rotation.x=Math.atan((profile[i]-profile[i+1])/4)*Math.cos(turn);
  }
  function glide(dt,wx,wz){
    if(!riding)return false;
    if(!eligible()){stop();return false}
    const p=G.player,x=p.pos.x-origin.x-x0,z=p.pos.z-origin.z-z0;
    const s=x*dx+z*dz,u=z*dx-x*dz;
    const steer=Math.max(-1,Math.min(1,wz*dx-wx*dz));
    const target=.65*steer-.72*Math.sign(u)*blend((Math.abs(u)-6)/2);
    turn+=(target-turn)*(1-Math.exp(-7*dt));
    const brake=Math.max(0,-wx*dx-wz*dz);
    speed=Math.min(13,Math.sqrt(Math.max(0,9*(96-s))),speed+dt*(2.7-9*brake));
    if(speed<.4){stop();return false}
    p.yaw=yaw-turn;
    p.vel.x=Math.sin(p.yaw)*speed;p.vel.z=Math.cos(p.yaw)*speed;
    return true;
  }
  return {post,update,surface,glide,stop,clear,get riding(){return riding}};
}
