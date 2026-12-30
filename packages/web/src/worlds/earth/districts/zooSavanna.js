import * as T from 'three';

// OpenFreeMap Giraffe Viewpoint 38603215201. Estimated exhibit positions.
// https://www.sfzoo.org/animals-exhibits/a-to-z/reticulated-giraffe/
// Offsets east/south of the overlook, yaw, relative size.
const herd=[[-10,-8,1.15,1],[-15,-17,-.56,.91],[-6,-24,2.4,1.06]];

// A periodic irregular cell pattern. Texture seams join across the animal.
function coat(){
  const canvas=document.createElement('canvas');
  canvas.width=256;canvas.height=128;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(256,128);
  const seeds=Array.from({length:128},(_,i)=>[
    .5+.38*Math.sin(i*71.35),.5+.38*Math.cos(i*21.84),Math.round(17*Math.cos(i*15.5))]);
  for(let i=0;i<256*128;i++){
    const u=i%256/16,v=Math.floor(i/256)/16;
    let best=10,next=10,tone=0;
    for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++)
      for(let k=Math.floor(u)-1;k<=Math.floor(u)+1;k++){
        const [a,b,t]=seeds[((j+8)%8)*16+(k+16)%16],d=(u-k-a)**2+(v-j-b)**2;
        if(d<best){next=best;best=d;tone=t}else if(d<next)next=d;
      }
    const m=Math.min(1,Math.max(0,(Math.sqrt(next)-Math.sqrt(best)-.062)*22));
    pixels.data.set([253+(tone-87)*m,216+(tone-136)*m,155+(tone-115)*m,255],4*i);
  }
  ctx.putImageData(pixels,0,0);
  const texture=new T.CanvasTexture(canvas);
  texture.colorSpace=T.SRGBColorSpace;texture.wrapS=texture.wrapT=T.RepeatWrapping;
  return texture;
}

export function zooSavanna(frame,ground,root){
  let parts,map,last=-1;
  const pose=new T.Object3D(),color=new T.Color(),axis=new T.Vector3(),up=new T.Vector3(0,1,0);
  function reset(){
    if(!parts)return;
    for(const m of parts){m.removeFromParent();m.geometry.dispose();m.material.dispose();m.dispose()}
    map.dispose();parts=map=null;last=-1;
  }
  function make(){
    map=coat();
    parts=[new T.SphereGeometry(1,12,9),new T.SphereGeometry(1,16,12),
      new T.CylinderGeometry(.59,1,1,14)].map((geo,i)=>{
      if(i===2){
        const uv=geo.attributes.uv;
        for(let j=0;j<uv.count;j++)uv.setXY(j,uv.getX(j)*.25,uv.getY(j)*1.15);
      }
      const m=new T.InstancedMesh(geo,new T.MeshStandardMaterial({map:i?map:null,roughness:.9}),i?32:410);
      m.name='African Savanna';m.instanceMatrix.setUsage(T.DynamicDrawUsage);
      m.frustumCulled=false;root.add(m);return m;
    });
  }
  function follow(x,z,time){
    const [a,b]=frame.position(37.732038,-122.504521);
    if(Math.abs(x-a)>112||Math.abs(z-b)>112){reset();return}
    if(!parts)make();
    for(const m of parts)m.visible=true;
    if(time>=last&&time-last<.055)return;
    last=time;
    const counts=[0,0,0];
    function draw(i,p,w,h,d,yaw,paint,lean=0){
      const m=parts[i],j=counts[i]++;
      pose.position.fromArray(p);pose.scale.set(w,h,d);
      if(yaw===null)pose.quaternion.setFromUnitVectors(up,axis);
      else pose.rotation.set(lean,yaw,0,'YXZ');
      pose.updateMatrix();m.setMatrixAt(j,pose.matrix);m.setColorAt(j,color.set(paint));
    }
    function rod(p,q,r,tint,index=0){
      axis.set(q[0]-p[0],q[1]-p[1],q[2]-p[2]);
      const len=axis.length();axis.normalize();
      draw(index,[(p[0]+q[0])/2,(p[1]+q[1])/2,(p[2]+q[2])/2],r,index===2?len:len*.57,r,null,tint);
    }
    for(const [i,[dx,dz,yaw,k]] of herd.entries()){
      const ox=a+dx,oz=b+dz,y=ground(ox,oz);
      if(!Number.isFinite(y))continue;
      const t=time*.73+2.1*i,s=Math.sin(yaw),c=Math.cos(yaw);
      const point=(u,h,v)=>[ox+k*(u*c+v*s),y+k*h,oz+k*(v*c-u*s)];
      const dark='#392827',gold='#dfa45e',cream='#ffe3b2',fur=[0xffffff,0xffe5cb,0xe2c7ac][i];
      draw(1,point(0,2.34,0),.47*k,.66*k,1.13*k,yaw,fur,-.16);
      draw(1,point(0,2.57,.65),.44*k,.65*k,.56*k,yaw,fur);
      for(const f of [-1,1])for(const side of [-1,1]){
        const u=.267*side,v=.74*f+.09*side;
        const foot=point(u,0,v);
        foot[1]=ground(foot[0],foot[2])+.08*k;
        const knee=point(u,1.06,v-(f<0?.16:.025));
        rod(foot,knee,.07*k,cream);
        draw(0,foot,.092*k,.093*k,.127*k,yaw,dark);
        draw(0,knee,.09*k,.125*k,.098*k,yaw,gold);
        rod(knee,point(u,2.23,v),.115*k,gold);
        draw(1,point(u,2.02,v),.19*k,.5*k,.25*k,yaw,fur,.09*f);
      }
      const swish=.34*Math.sin(t*2);
      const tip=point(swish,1.37,-1.27);
      rod(point(0,2.37,-.95),tip,.038*k,gold);
      rod(tip,point(swish*1.35,1.02,-1.31),.068*k,dark);
      const angle=.35+.12*Math.sin(t)+.06*i,reach=.72+1.87*Math.sin(angle),height=2.77+1.87*Math.cos(angle);
      const nape=point(0,height,reach);
      rod(point(0,2.77,.72),nape,.278*k,fur,2);
      rod(point(0,3.08,.53),point(0,height,reach-.15),.055*k,dark);
      const turn=yaw+.42*Math.sin(t*.83);
      const head=(u,h,v)=>[nape[0]+k*(u*Math.cos(turn)+v*Math.sin(turn)),nape[1]+h*k,nape[2]+k*(v*Math.cos(turn)-u*Math.sin(turn))];
      draw(0,head(0,.06,.17),.17*k,.2*k,.326*k,turn,gold,.19);
      draw(0,head(0,-.032,.46),.144*k,.119*k,.206*k,turn,cream,.22);
      for(const side of [-1,1]){
        rod(head(.11*side,.16,0),head(.36*side,.265,-.045),.072*k,gold);
        rod(head(.078*side,.14,.085),head(.095*side,.396,.05),.037*k,gold);
        draw(0,head(.095*side,.396,.05),.052*k,.057*k,.052*k,turn,dark);
        draw(0,head(.155*side,.111,.21),.036*k,.042*k,.043*k,turn,'#1d1618');
        draw(0,head(.078*side,-.014,.622),.029*k,.021*k,.028*k,turn,dark);
      }
    }
    // https://www.sfzoo.org/animals-exhibits/a-to-z/ostrich/
    // Estimated pair on the grassy side of the viewpoint.
    for(const [dx,dz,yaw,k,male] of [[-5,-10,.78,1,true],[-2,-14,-.8,.89,false]]){
      const x=a+dx,z=b+dz,y=ground(x,z);
      if(!Number.isFinite(y))continue;
      const t=time*1.22+dx,c=Math.cos(yaw),s=Math.sin(yaw);
      const pt=(u,h,v)=>[x+k*(u*c+v*s),y+k*h,z+k*(v*c-u*s)];
      const plume=male?'#272530':'#816b5b',edge=male?'#fffaeb':'#bdab92',skin='#d5b29d';
      draw(0,pt(0,1.16,0),.34*k,.39*k,.62*k,yaw,plume,-.1);
      for(const side of [-1,1]){
        const u=side*.14,v=side*.13;
        const foot=pt(u,0,v);
        foot[1]=ground(foot[0],foot[2])+.044*k;
        const joint=pt(u,.52,v-.17);
        rod(foot,joint,.037*k,skin);
        rod(joint,pt(u,1.05,.09),.064*k,skin);
        draw(0,foot,.05*k,.05*k,.135*k,yaw,skin);
        draw(0,pt(u,.91,.04),.13*k,.23*k,.19*k,yaw,plume);
        draw(0,pt(side*.28,1.21,0),.11*k,.235*k,.48*k,yaw,plume,-.24);
        draw(0,pt(side*.29,1.12,-.24),.094*k,.133*k,.31*k,yaw,edge,-.28);
        rod(pt(0,1.19,-.39),pt(side*.13,1.5,-.79),.112*k,edge);
      }
      const sway=.16*Math.sin(t),bend=.27+.22*Math.cos(t*.7);
      const mid=pt(sway*.35,1.72,.55),head=pt(sway,1.72+.56*Math.cos(bend),.55+.56*Math.sin(bend));
      rod(pt(0,1.28,.41),mid,.084*k,skin);
      rod(mid,head,.062*k,skin);
      draw(0,head,.084*k,.098*k,.116*k,yaw,'#e3cfb6');
      const face=(u,h,v)=>[head[0]+k*(u*c+v*s),head[1]+k*h,head[2]+k*(v*c-u*s)];
      draw(0,face(0,-.027,.134),.062*k,.034*k,.103*k,yaw,'#df9371',.13);
      for(const side of [-1,1])draw(0,face(side*.075,.022,.031),.018*k,.021*k,.023*k,yaw,'#16131a');
    }
    // https://www.sfzoo.org/animals-exhibits/a-to-z/waldrapp-ibis/
    // Match the two rails in aviaryFlight.
    const perch=ground(a-3.5,b+28.5)+1.5;
    if(Number.isFinite(perch))for(const [i,dz] of [24.5,26.45,29.52,30.6,31.6].entries()){
      const yaw=-1.42+.72*Math.sin(i*4.1),c=Math.cos(yaw),s=Math.sin(yaw);
      const pt=(u,h,v)=>[a-4.5+c*u+s*v,perch+h,b+dz+c*v-s*u];
      const ink='#242337',red='#cb4939',t=time*1.3+i*2;
      draw(0,pt(0,.25,0),.113,.14,.245,yaw,ink,-.25);
      rod(pt(0,.25,-.11),pt(0,.14,-.36),.065,ink);
      for(const side of [-1,1]){
        draw(0,pt(.081*side,.26,-.04),.053,.108,.208,yaw,i%2?'#284745':'#413553',-.3);
        rod(pt(.052*side,0,0),pt(.052*side,.21,.02),.014,red);
        draw(0,pt(.052*side,.008,.02),.023,.016,.072,yaw,red);
      }
      const h=.49+.046*Math.sin(t),u=.04*Math.cos(t);
      rod(pt(0,.28,.13),pt(u,h,.21),.071,ink);
      draw(0,pt(u,h,.23),.065,.077,.081,yaw,red);
      for(const side of [-1,1]){
        rod(pt(u+.034*side,h+.03,.18),pt(u+.065*side,h-.075,.05),.027,ink);
        draw(0,pt(u+.058*side,h+.013,.251),.013,.014,.014,yaw,'#ffce62');
      }
      rod(pt(u,h,.283),pt(u,h-.035,.391),.021,red);
      rod(pt(u,h-.035,.39),pt(u,h-.109,.463),.014,red);
    }
    // OpenFreeMap 3827967852. Estimated west viewing group.
    // https://www.sfzoo.org/animals-exhibits/a-to-z/western-lowland-gorilla/
    for(const [i,[dx,dz,yaw,k]] of [[-27,65,-1.02,1],[-25,69,-2.14,.84],[-23,67,-1.74,.61]].entries()){
      const x=a+dx,z=b+dz,y=ground(x,z);
      if(!Number.isFinite(y))continue;
      const s=Math.sin(yaw),c=Math.cos(yaw),t=time*.81+i*4;
      const pt=(u,h,v)=>[x+k*(u*c+v*s),y+k*h,z+k*(v*c-u*s)];
      const fur=i===0?'#343239':'#493a36',skin='#272327',face='#50474a';
      const lift=.018*Math.sin(t);
      draw(0,pt(0,.63,0),.38*k,.45*k,.48*k,yaw,fur);
      draw(0,pt(0,.87+lift,.24),.49*k,.42*k,.39*k,yaw,fur,.38);
      draw(0,pt(0,.81+lift,.48),.33*k,.32*k,.19*k,yaw,face);
      if(!i)draw(0,pt(0,.76,-.17),.39*k,.34*k,.38*k,yaw,'#908d92',.4);
      for(const side of [-1,1]){
        const hip=pt(side*.21,.57,-.22),knee=pt(side*.26,.32,-.04);
        const foot=pt(side*.24,0,-.28),hand=pt(side*.46,0,.67+.04*side);
        for(const q of [foot,hand])q[1]=ground(q[0],q[2])+.092*k;
        rod(hip,knee,.196*k,fur);
        rod(knee,foot,.143*k,fur);
        draw(0,foot,.115*k,.1*k,.19*k,yaw,skin);
        const shoulder=pt(side*.41,.94+lift,.25),elbow=pt(side*.53,.54,.44);
        draw(0,shoulder,.202*k,.223*k,.24*k,yaw,fur);
        rod(shoulder,elbow,.186*k,fur);
        rod(elbow,hand,.142*k,fur);
        draw(0,hand,.134*k,.118*k,.14*k,yaw,skin);
        for(let j=-1;j<=1;j++)draw(0,[hand[0]+j*.056*k*c,hand[1]-.03*k,hand[2]-j*.056*k*s],.036*k,.069*k,.147*k,yaw,skin);
      }
      const turn=yaw+.48*Math.sin(t),origin=pt(0,1.13+lift+.035*Math.sin(t*1.4),.48);
      const head=(u,h,v)=>[origin[0]+k*(u*Math.cos(turn)+v*Math.sin(turn)),origin[1]+h*k,origin[2]+k*(v*Math.cos(turn)-u*Math.sin(turn))];
      draw(0,head(0,.04,0),.232*k,(i?.244:.304)*k,.233*k,turn,fur);
      draw(0,head(0,0,.147),.178*k,.198*k,.114*k,turn,skin);
      draw(0,head(0,-.084,.226),.135*k,.097*k,.088*k,turn,face);
      draw(0,head(0,-.109,.309),.079*k,.009*k,.009*k,turn,'#171518');
      draw(0,head(0,-.024,.271),.087*k,.052*k,.049*k,turn,skin);
      for(const side of [-1,1]){
        draw(0,head(.202*side,0,.035),.047*k,.065*k,.044*k,turn,face);
        draw(0,head(.074*side,.092,.23),.098*k,.04*k,.043*k,turn,face);
        draw(0,head(.068*side,.051,.251),.021*k,.018*k,.018*k,turn,'#a87746');
        draw(0,head(.035*side,-.024,.315),.019*k,.012*k,.012*k,turn,'#110f13');
      }
    }
    parts.forEach((m,i)=>{m.count=counts[i];m.instanceMatrix.needsUpdate=true;if(m.instanceColor)m.instanceColor.needsUpdate=true});
  }
  return {follow,reset,hide(){if(parts)for(const m of parts)m.visible=false}};
}
