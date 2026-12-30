// OpenFreeMap 3828162082. Estimated rockwork, viewing screen and cat route.
// https://www.sfzoo.org/animals-exhibits/a-to-z/snow-leopard/
import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';
const center=frame=>frame.position(37.732075,-122.501201);
function shelf(x,z,ground){return ground(x,z+1.6)+1.04}
export function snowSite(frame,key,k,sites){
  const [x,z]=center(frame);
  if(key(x,z)===k)sites.push({x,z,kind:'monument',type:'snowLeopard',draw:expedition});
}
function expedition({x,z},ground,{box,tri,parent},store,offset){
  const y=shelf(x,z,ground),top=y+4.18,iron='#364548',lines=[],panes=[];
  function barrier(a,b,w,d,lo,hi,wall=true){
    if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,0,lo+offset.y,hi+offset.y,wall?'smooth':'rock',{noTraversal:wall}));
  }
  for(const s of [-1,1])for(const along of [true,false]){
    const width=along?12:10;
    for(let i=0;i<width;i++){
      const a=x+(along?i-6:6*s),b=z+(along?5*s:i-5),h=ground(a,b);
      if(i%2===0)box(a,(top+h)/2,b,.115,top-h+.4,.115,0,iron);
      const u=a+(along?.5:0),v=b+(along?0:.5),g=ground(u,v);
      box(u,g+.03,v,along?1.05:.28,.6,along?.28:1.05,0,'#776d64');
      box(u,top,v,along?1.03:.14,.15,along?.14:1.03,0,iron);
      barrier(u,v,along?1.03:.22,along?.22:1.03,g-.4,top+.08);
      for(let j=0;j<4;j++){
        const m=a+(along?j/4:0),n=b+(along?0:j/4);
        lines.push(m,along&&s===1?y+1.85:ground(m,n),n,m,top,n);
        if(s===1)lines.push(m,top,n,m-(along?0:12),top,n-(along?10:0));
      }
      if(along&&s===1){
        const r=y+1.85;
        box(u,r,v,1.02,.075,.09,0,iron);
        panes.push(a,g,b,a+1,g,b,a+1,r,b,a,g,b,a+1,r,b,a,r,b);
      }
    }
    for(let h=top-.25;h>(along&&s===1?y+1.85:y-1.9);h-=.25){
      if(along)lines.push(x-6,h,z+s*5,x+6,h,z+s*5);
      else lines.push(x+s*6,h,z-5,x+s*6,h,z+5);
    }
  }
  barrier(x,z,12,10,top-.05,top+.05);
  // Flat top on the front shelf, irregular faces along the climbing spurs.
  function outcrop(u,v,w,d,height){
    const a=x+u,b=z+v,lo=ground(a,b)-.5,hi=y+height;
    const ring=(i,f)=>{
      const t=i*Math.PI/5,r=(1-.28*f)*(1+.08*Math.sin(3*t+u));
      return [a+w*r*Math.cos(t),lo+(hi-lo)*f,b+d*r*Math.sin(t)];
    };
    for(let i=0;i<10;i++){
      const A=ring(i,0),B=ring(i+1,0),C=ring(i+1,1),D=ring(i,1);
      tri(A,D,C,i%2?'#736e69':'#807976');tri(A,C,B,i%3?'#8d8581':'#756e68');
      tri(D,[a,hi,b],C,'#aaa098');
    }
    barrier(a,b,w*1.34,d*1.34,lo,hi,false);
  }
  for(const rock of [[-4,-3,1.87,1.64,1.46],[-1.52,-3,1.97,1.8,2.67],[.69,-3,1.67,1.72,1.95],
    [3.65,-3,2.04,1.56,2.43],[4.33,-.92,1.44,1.48,1.25],[-4,-.46,1.69,1.8,.78],
    [-2,-.74,1.67,1.48,.53],[1.7,-.74,1.51,1.62,.72],[4.29,2.18,1.37,1.14,-.31],[-4,2.63,1.5,1.13,-.43]])outcrop(...rock);
  box(x,y-.69,z+1.6,7.38,1.31,2.69,0,'#766961');
  box(x,y-.105,z+1.6,7.56,.21,2.87,0,'#a69989');
  barrier(x,z+1.6,7.56,2.87,y-1.34,y,false);
  for(let i=0;i<7;i++)outcrop(-3+i,3.06,.77,.57,-.39-.23*Math.cos(i*3));
  if(!parent)return;
  function screen(data,mat,wire){
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(data,3));
    geo.addEventListener('dispose',()=>mat.dispose());
    parent.add(wire?new T.LineSegments(geo,mat):new T.Mesh(geo,mat));
  }
  screen(lines,new T.LineBasicMaterial({color:iron,transparent:true,opacity:.2,depthWrite:false}),true);
  screen(panes,new T.MeshBasicMaterial({color:'#c6e6ee',transparent:true,opacity:.075,depthWrite:false,side:T.DoubleSide}),false);
  const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=198;
  const ctx=canvas.getContext('2d');ctx.fillStyle='#274351';ctx.fillRect(0,0,1000,198);ctx.fillStyle='#eef8f9';
  ctx.textAlign='center';ctx.font='bold 74px sans-serif';ctx.fillText('Snow Leopard Expedition',500,90,958);
  ctx.font='italic 55px serif';ctx.fillText('Panthera uncia',500,162);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(2.92,.58),mat=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{map.dispose();mat.dispose()});
  const panel=new T.Mesh(geo,mat);panel.position.set(x+3.8,ground(x+3.8,z+5)+.8,z+5.1);parent.add(panel);
}

export function snowLeopard(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),tint=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(px,pz,t){
    const [x,z]=center(frame);
    if(Math.hypot(px-x,pz-z)>85){reset();return}
    const y=shelf(x,z,ground);
    if(!Number.isFinite(y))return;
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,9),new T.MeshStandardMaterial(),170);
      mesh.name='Snow Leopard Expedition';mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
      mesh.frustumCulled=false;root.add(mesh);
    }
    mesh.visible=true;
    // Slow at the ends and turn through the viewing side.
    const phase=t*.32,dx=2.13*Math.sin(phase),speed=Math.cos(phase);
    const yaw=Math.atan2(speed,.13),c=Math.cos(yaw),s=Math.sin(yaw);
    // Accumulate distance in both directions. Include the arc of each
    // shoulder about the pivot so the paws keep stepping through turns.
    const leg=Math.floor((phase+Math.PI/2)/Math.PI);
    const distance=4.26*leg+(leg%2?-dx:dx)+2.13;
    const turn=leg%2?yaw+1.441:1.441-yaw;
    const step=(distance+.36*(leg*2.882+turn))/.79;
    const bob=.014*Math.cos(step*4*Math.PI);
    let count=0;
    const coat='#b6afa2',cream='#f6f3e6',charcoal='#3e4040';
    function part(l,h,n,w,r,d,color,lean=0){
      pose.position.set(x+dx+l*c+n*s,y+h,z+1.6+n*c-l*s);
      pose.rotation.set(lean,yaw,0,'YXZ');pose.scale.set(w,r,d);pose.updateMatrix();
      mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,tint.set(color));
    }
    part(0,.51+bob,0,.206,.226,.58,coat);
    part(0,.414+bob,0,.173,.136,.475,cream);
    part(0,.607+bob,.41,.183,.19,.283,coat,-.37);
    const head=.678+bob+.034*Math.sin(t*1.07);
    part(0,head,.607,.186,.166,.182,coat);
    for(const side of [-1,1]){
      for(const end of [-1,1]){
        const a=(step+(side<0?.5:0)+(end<0?.23:0))%1;
        // During stance each paw travels backward at the walking speed.
        const swing=Math.max(0,(a-.52)/.48);
        const sweep=a<.52?.79*(.26-a):.2054*(6*swing*swing-4*swing*swing*swing-1);
        const lift=.087*Math.sin(swing*Math.PI);
        const l=side*.122,n=end*.364;
        part(l,.427+bob,n+sweep*.32,.114,.222,.141,coat,-sweep);
        part(l,.212+lift/2,n+sweep*.78,.07,.167,.074,coat,-sweep*1.54);
        part(l,.059+lift,n+.043+sweep,.081,.064,.113,cream);
        for(let j=0;j<3;j++)part(side*.223,.365+j*.06+bob,n+sweep*.32+.043*Math.sin(j*4),.015,.021,.023,charcoal);
      }
      for(let j=0;j<14;j++){
        const n=(j%7-3)*.113+.029*Math.sin(j*4+side),g=(j<7?.026:.133)+.028*Math.cos(j*2+side);
        const l=side*.206*Math.sqrt(1-(n/.58)**2-(g/.226)**2);
        part(l,.51+bob+g,n,.019,.04,.044,charcoal);
        part(l*1.055,.51+bob+g,n,.017,.023,.025,coat);
      }
      part(side*.122,head+.121,.559,.056,.073,.05,charcoal);
      part(side*.122,head+.121,.588,.046,.052,.034,cream);
      part(side*.072,head+.02,.76,.037,.026,.021,charcoal);
      part(side*.071,head+.024,.778,.014,.015,.008,'#bfcf9b');
      part(side*.055,head-.057,.759,.073,.062,.074,cream);
      for(let j=0;j<4;j++)part(side*(.03+.031*j),head+.112-.008*j,.719-.01*j,.014,.017,.014,charcoal);
    }
    part(0,head-.013,.819,.042,.026,.027,charcoal);
    for(let i=0;i<20;i++){
      const f=i/19,r=.072-.013*f;
      part(.36*f*Math.sin(t*1.4-f),.51+bob-.36*Math.sin(2.26*f),-.48-.83*f,r,r,.074,i%4<2?coat:charcoal);
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}
