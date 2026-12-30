// OpenFreeMap 3828162072. Estimated arrangement around the existing park marker.
// https://www.sfzoo.org/greenies-conservation-corner/
// https://www.cpc.outsidelands.org/shacks.php
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.732257,-122.502666);
export function gardenSite(frame,key,k,sites){
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({x,z,kind:'monument',type:'conservationGarden',draw:garden});
}
function garden({x,z},ground,{box,tri,quad,parent},store,offset){
  const grade=(u,v)=>ground(x+u,z+v),green='#346448',trim='#faeac4',wood='#92633f';
  function part(u,h,v,w,r,d,color,hard=false,yaw=0){
    box(x+u,h,z+v,w,r,d,yaw,color);
    if(store&&hard)store.add(solid(x+u+offset.x,z+v+offset.z,w/2,d/2,yaw,h+offset.y-r/2,h+offset.y+r/2,'thing'));
  }
  function cottage(shift){
    const front=z+shift;
    function local(u,h,v,...args){part(u,h,v+shift,...args)}
    const y=ground(x+2.6,front-3.4);
    local(2.6,y+.9,-3.4,3.55,2.58,4.64,green,true);
    for(let i=0;i<18;i++)local(.9+.2*i,y+1.1,-1.07,.026,2.16,.032,'#254f38');
    for(let i=0;i<23;i++)local(.81,y+1.1,-5.6+.2*i,.04,2.16,.026,'#254f38');
    for(const s of [-1,1]){
      const p=(u,h,v)=>[x+2.6+s*u,y+h,front+v];
      for(const v of [-1.08,-5.72]){
        tri(p(0,2.15,v),p(1.78,2.15,v),p(0,3.21,v),green);
        tri(p(0,3.21,v),p(1.78,2.15,v),p(0,2.15,v),green);
      }
      for(let i=0;i<12;i++){
        const u=i*.17,h=3.24-u*.58,color=i%2?'#624637':'#795746';
        const a=p(u,h,-5.97),b=p(u,h,-.82),c=p(u+.19,h-.09,-.82),d=p(u+.19,h-.09,-5.97);
        quad(a,b,c,d,color);quad(d,c,b,a,color);
      }
      local(2.6+s*1.76,y+1.1,-1.04,.104,2.26,.104,trim);
    }
    local(2.6,y+2.17,-1,3.66,.13,.1,trim);
    local(1.74,y+1,-1,.91,2,.12,'#734c34');
    local(2.04,y+.98,-.91,.09,.09,.09,'#d6a54b');
    local(1.74,y-.03,-.71,1.25,.25,.6,wood,true);
    for(const [u,v,side] of [[3.35,-.99,false],[.74,-3.5,true]]){
      const pane=(a,h,w,r,d,color)=>local(u+(side?0:a),y+h,v+(side?a:0),side?d:w,r,side?w:d,color);
      pane(0,1.32,1.08,1.14,.07,'#517782');
      for(const i of [-1,0,1]){
        pane(i*.54,1.32,.067,1.21,.1,trim);
        pane(0,1.32+i*.57,1.14,.07,.1,trim);
      }
    }
    // Gutter, downspout and banded rain barrel.
    local(.55,y+2.04,-3.4,.11,.12,5.21,'#777c72');
    local(.55,y+1.5,-1.53,.11,1.12,.11,'#777c72');
    for(let i=0;i<4;i++)local(.29,y+.42,-1.53,.68,1.03,.32,'#345c65',i===0,i*Math.PI/4);
    for(const h of [.12,.77])for(let i=0;i<4;i++)local(.29,y+h,-1.53,.71,.055,.35,'#9ca9a6',false,i*Math.PI/4);
  }
  cottage(-.92);
  // Raised beds and paired drip lines.
  for(const [u,v] of [[-6.4,-1],[-4.4,-1],[-6.4,3],[-4.4,3],[4.6,2.8]]){
    const g=grade(u,v);
    part(u,g+.16,v,1.35,.63,3.18,wood,true);
    part(u,g+.49,v,1.21,.044,3.05,'#503220');
    for(const s of [-1,1]){
      part(u+s*.29,g+.52,v,.033,.033,3,'#272626');
      for(let j=-2;j<=2;j++){
        const a=x+u+s*.29,b=z+v+j*.58;
        for(let i=0;i<9;i++){
          const t=i*2.4+j,k=Math.cos(t),l=Math.sin(t),h=g+.79+.13*Math.sin(i*4);
          const A=[a,g+.5,b],B=[a+.14*k-.084*l,h,b+.14*l+.084*k],C=[a+.29*k,h+.05,b+.29*l],D=[a+.14*k+.084*l,h,b+.14*l-.084*k];
          quad(A,B,C,D,i%2?'#70a049':'#4a7e38');quad(D,C,B,A,'#649343');
        }
        if(v>0)part(a-x,g+.76,b-z,.075,.51,.075,'#b63c3e');
      }
    }
  }
  const f=grade(.9,2.44);
  part(.9,f+.24,2.44,.66,.75,.66,'#997660',true);
  for(let i=0;i<4;i++){
    part(.9,f+.65,2.44,1.7,.23,.74,'#bba181',i===0,i*Math.PI/4);
    part(.9,f+.77,2.44,1.48,.03,.66,'#578c96',false,i*Math.PI/4);
  }
  part(2.43,f+.54,2.44,.12,1.46,.12,'#6f7464',true);
  part(2.43,f+1.28,2.44,1.04,.11,.84,'#253f5a');
  for(let i=-2;i<=2;i++)part(2.43+i*.24,f+1.34,2.44,.02,.02,.83,'#b2c7c4');
  // Estimated exhibit layout. Keep the walkway through the beds open.
  for(const [u,v] of [[-4.42,-4.92],[-3.25,-4.92],[-2.08,-4.92]]){
    const g=grade(u,v);
    for(const side of [-1,1])part(u+.23*side,g+.17,v,.11,.56,.56,wood);
    part(u,g+.43,v,.78,.09,.79,'#694d36');
    for(let j=0;j<3;j++){
      const h=g+.6+j*.235;
      part(u,h,v,.65,.226,.63,j===1?'#e5aa39':'#f7e2ac');
      part(u,h,v+.32,.22,.039,.023,'#956030');
    }
    part(u,g+1.23,v,.78,.097,.76,'#a1aba9');
    part(u,g+.502,v+.33,.46,.045,.032,'#362818');
    part(u,g+.47,v+.395,.54,.029,.16,'#dc9842');
    if(store)store.add(solid(x+u+offset.x,z+v+offset.z,.38,.4,0,g+offset.y-.11,g+offset.y+1.28,'thing'));
  }
  // Paired roost boxes on a single mast, with grooved landing boards.
  const bat=grade(-.74,-5.96);
  part(-.74,bat+1.95,-5.96,.14,4.32,.14,wood,true);
  part(-.74,bat+3.55,-5.96,1.46,.17,.18,wood);
  for(const u of [-1.08,-.4]){
    part(u,bat+3.54,-5.82,.55,.94,.08,'#805638');
    part(u,bat+3.67,-5.72,.55,.72,.16,'#54392c');
    part(u,bat+4.06,-5.77,.64,.08,.38,'#354f49');
    part(u,bat+3.305,-5.74,.48,.043,.12,'#211b19');
    for(let j=0;j<5;j++)part(u,bat+3.1+j*.038,-5.77,.51,.012,.025,'#34251e');
  }
  // Worm compost demonstration with a cutaway front and stacked trays.
  const wx=-2.47,wz=-1.76,wg=grade(wx,wz);
  part(wx,wg+.39,wz,1.2,1.06,.68,'#385c4c',true);
  for(let j=0;j<3;j++){
    const h=wg+.33+j*.208;
    part(wx,h,wz+.348,1.06,.18,.026,j===2?'#71513a':'#452e23');
    part(wx,h+.098,wz+.361,1.18,.024,.047,'#b58855');
    for(let l=0;l<4;l++)for(let i=0;i<7;i++){
      const a=wx-.48+l*.25+i*.026;
      part(a,h+.032*Math.sin(i+l+j),wz+.366,.034,.018,.016,'#eb937f');
    }
  }
  part(wx,wg+.966,wz,1.29,.09,.76,'#866345');
  if(parent){
    function label(text,u,h,v,w){
      const canvas=document.createElement('canvas');canvas.width=640;canvas.height=128;
      const ctx=canvas.getContext('2d');ctx.fillStyle='#244e3e';ctx.fillRect(0,0,640,128);
      ctx.fillStyle=trim;ctx.font='bold 86px sans-serif';ctx.textAlign='center';ctx.fillText(text,320,94,600);
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
      const geo=new T.PlaneGeometry(w,w/5),mat=new T.MeshBasicMaterial({map});
      geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
      const panel=new T.Mesh(geo,mat);panel.position.set(x+u,h,z+v);parent.add(panel);
    }
    label('Worm farm',wx,wg+1.115,wz+.33,1.18);
    part(wx,wg+1.1,wz+.29,1.2,.26,.06,green);
    label('Bat houses',-.74,bat+2.79,-5.845,1.18);
    part(-.74,bat+2.79,-5.89,1.2,.26,.06,green);
    label('Beehives',-3.25,grade(-3.25,-4.92)+1.435,-4.59,1.13);
    part(-3.25,grade(-3.25,-4.92)+1.414,-4.63,1.15,.284,.06,green);
  }
  const pole=grade(-6,-5);
  part(-6,pole+2.36,-5,.15,5.22,.15,'#a9b2b6',true);
  for(const u of [-6.4,-4.4])part(u,grade(-5.4,5)+.47,5,.12,1.57,.12,wood,true);
  if(!parent)return;
  const canvas=document.createElement('canvas');canvas.width=1080;canvas.height=216;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#254737';ctx.fillRect(0,0,1080,216);
  ctx.fillStyle=trim;ctx.textAlign='center';ctx.font='bold 90px sans-serif';ctx.fillText('Greenie’s',540,94);
  ctx.font='bold 81px sans-serif';ctx.fillText('Conservation Corner',540,185,1030);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(2.55,.51),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  const sign=new T.Mesh(geo,mat);sign.position.set(x-5.4,grade(-5.4,5)+1,z+5.07);parent.add(sign);
}

// Visual demonstration of a fountain and turbine. No utility simulation.
export function gardenMotion(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const [x,z]=center(frame);
    if(Math.hypot(px-x,pz-z)>75){reset();return}
    const y=ground(x-6,z-5)+4.94,f=ground(x+.9,z+2.44)+.8;
    if(!Number.isFinite(y+f))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,10,8),new T.MeshStandardMaterial(),112);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.04)return;
    last=t;
    let count=0;
    function oval(a,h,b,w,r,d,angle,color){
      pose.position.set(x+a,h,z+b);pose.rotation.set(0,0,angle);pose.scale.set(w,r,d);pose.updateMatrix();
      mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
    }
    oval(-6,y,-4.87,.18,.18,.3,0,'#70898b');
    for(let j=0;j<3;j++){
      const a=t*1.62+j*2*Math.PI/3;
      oval(-6+.76*Math.cos(a),y+.76*Math.sin(a),-4.72,.77,.115,.064,a,'#ecede1');
    }
    for(let j=0;j<6;j++)for(let i=0;i<9;i++){
      const a=j*Math.PI/3,p=(i/9+t*1.46)%1,r=.55*p;
      oval(.9+r*Math.cos(a),f+2.48*p*(1-p),2.44+r*Math.sin(a),.028,.068,.028,0,i%2?'#a9deed':'#e4faf8');
    }
    const hiveGround=[-4.42,-3.25,-2.08].map(u=>ground(x+u,z-4.92));
    // Short loops between the hive entrances and the planted rows.
    for(let j=0;j<10;j++){
      const phase=t*(.84+j*.039)+j*2.4,travel=.5-.5*Math.cos(phase);
      const u=-4.42+(j%3)*1.17+travel*(-1.65+.42*Math.sin(j*4))+.13*Math.sin(phase*6);
      const v=-4.48+travel*(3.3+Math.cos(j*3)),h=hiveGround[j%3]+.55+.55*travel+.51*Math.sin(Math.PI*travel)+.1*Math.sin(phase*4);
      oval(u,h,v,.035,.033,.056,0,'#dda427');
      oval(u,h,v,.037,.035,.015,0,'#392817');
      for(const side of [-1,1])oval(u+.036*side,h+.03,v,.039,.011,.025,side*Math.sin(phase*32),'#d3e6e6');
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
