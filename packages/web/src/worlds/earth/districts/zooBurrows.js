import * as T from 'three';
import {box as solid} from '../../../mechanics/climb/solids.js';

// OpenFreeMap 3827980322 and 3827980312. Captive groups only.
// https://www.sfzoo.org/animals-exhibits/a-to-z/black-tailed-prairie-dog/
// https://www.sfzoo.org/wp-content/uploads/2026/09/SFZoo-Activity-Guide-Grades-4-5.pdf
const exhibits=[[37.734221,-122.503919,'Black-tailed prairie dogs'],
  [37.734338,-122.503885,'Meerkats']];
export function burrowSites(frame,key,k,sites){
  const [tx,tz]=frame.position(...treehouse);
  if(key(tx,tz)===k)sites.push({x:tx,z:tz,kind:'monument',type:'pandaHouse',draw:pandaHouse});
  for(const [lat,lon,label] of exhibits){
    const [x,z]=frame.position(lat,lon);
    if(key(x,z)===k)sites.push({x,z,label,kind:'monument',type:'burrows',draw:pen});
  }
}
function pen({x,z,label},ground,{box,parent,quad,tri},store,offset){
  const frame='#4c5142',panes=[];
  const meer=label==='Meerkats';
  const pt=(u,v)=>[x+u,ground(x+u,z+v)+.055,z+v];
  for(let i=-7;i<7;i++)for(let j=-7;j<7;j++){
    const u=i*.5,v=j*.5;
    quad(pt(u,v),pt(u,v+.5),pt(u+.5,v+.5),pt(u+.5,v),meer?'#d6b382':'#b69a67');
  }
  for(const [u,v] of [[-2.7,2.6],[.3,-2.93],[2.72,-1.35],[2.68,2.62],[-.38,.43]]){
    const [a,y,b]=pt(u,v);
    for(let i=0;i<19;i++){
      const t=i*2.4,r=.29*Math.sqrt(i/19),dx=Math.cos(t),dz=Math.sin(t);
      const l=a+dx*r,n=b+dz*r;
      tri([l-.043*dz,y-.05,n+.043*dx],[l+.043*dz,y-.05,n-.043*dx],
        [l+.13*dx,y+.13+.15*Math.abs(dx),n+.13*dz],i%2?'#787a36':'#abb250');
    }
  }
  if(meer)for(const [u,v,r] of [[2.5,-2.4,.73],[1.6,-2.7,.48],[2.8,-1.7,.36],[-1,2.72,.43]]){
    const [a,y,b]=pt(u,v);
    for(let j=0;j<3;j++)box(a+j*.038,y+r*(.14+j*.27),b,2*r*(1-j*.18),r*.34,r*(1.42-j*.18),.31+j*.09,j===1?'#9b7758':'#ad8965');
    if(store)store.add(solid(a+offset.x,b+offset.z,r*.87,r*.65,.31,y+offset.y-.13,y+offset.y+.85*r,'rock'));
  }
  // High termite mounds in the arid plain exhibit.
  // https://www.sfzoo.org/animals-exhibits/a-to-z/slender-tailed-meerkat/
  if(meer)for(const [u,v,r,h] of [[2.42,-2.36,.58,1.94],[1.86,-2.52,.36,1.26],[2.69,-1.94,.3,1.05]]){
    const [a,y,b]=pt(u,v);
    const ring=(i,t,w)=>{
      const angle=i*Math.PI/8,size=r*w*(i%2?.83:1);
      return [a+Math.cos(angle)*size-.14*t,y+h*t,b+Math.sin(angle)*size+.06*t];
    };
    for(let i=0;i<16;i++){
      let l=ring(i,0,1.32),right=ring(i+1,0,1.32);
      for(const [t,w] of [[.42,.91],[.69,.59],[.93,.32],[1,.17]]){
        const m=ring(i,t,w),n=ring(i+1,t,w);
        quad(l,m,n,right,i%2?'#ba7847':'#ce9059');
        l=m;right=n;
      }
      tri(l,ring(i,1.02,0),right,'#e0a668');
    }
    if(store)store.add(solid(a+offset.x-.1,b+offset.z,r*.56,r*.56,0,y+offset.y-.1,y+offset.y+h,'rock'));
  }
  for(const side of [-1,1])for(const horizontal of [true,false]){
    const u=horizontal?1:0,v=1-u;
    for(let i=-2;i<=2;i++){
      const a=x+3.5*side*v+i*1.4*u,b=z+3.5*side*u+i*1.4*v,h=ground(a,b);
      const w=u?1.42:.14,d=v?1.42:.14;
      box(a,h+.055,b,w,.39,d,0,'#99765a');
      box(a,h+.82,b,w,.066,d,0,frame);
      box(a-.7*u,h+.36,b-.7*v,.075,.95,.075,0,frame);
      if(store)store.add(solid(a+offset.x,b+offset.z,w/2,d/2,0,h+offset.y-.2,h+offset.y+.86,'smooth',{noTraversal:true}));
      const l=a-.7*u,r=a+.7*u,f=b-.7*v,g=b+.7*v,lo=h+.24,hi=h+.81;
      panes.push(l,lo,f,r,lo,g,r,hi,g,l,lo,f,r,hi,g,l,hi,f);
    }
  }
  if(!parent)return;
  const glass=new T.BufferGeometry(),tint=new T.MeshBasicMaterial({color:'#b0dbdc',transparent:true,opacity:.12,depthWrite:false,side:T.DoubleSide});
  glass.setAttribute('position',new T.Float32BufferAttribute(panes,3));
  glass.addEventListener('dispose',()=>tint.dispose());parent.add(new T.Mesh(glass,tint));
  exhibitSign(parent,x,z,ground,label);
}
function exhibitSign(parent,x,z,ground,label){
  const canvas=document.createElement('canvas');canvas.width=768;canvas.height=128;
  const c=canvas.getContext('2d');
  c.fillStyle='#234436';c.fillRect(0,0,768,128);c.fillStyle='#ffeabd';
  c.font='bold 57px sans-serif';c.textAlign='center';c.fillText(label,384,84,728);
  const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;
  const geo=new T.PlaneGeometry(1.8,.3),mat=new T.MeshBasicMaterial({map});
  const sign=new T.Mesh(geo,mat);
  sign.position.set(x-3.59,ground(x-3.5,z+1.4)+.7,z+1.4);
  sign.rotation.y=-Math.PI/2;parent.add(sign);
  geo.addEventListener('dispose',()=>{mat.dispose();map.dispose()});
}

// Local offsets, heading and scale are illustrative.
const group=[[-2,-1.3,-1.5,1],[-1.6,.35,-2.1,.93],[.4,-1.7,-1,.8],
  [1.9,.55,-.7,1],[-.34,2,-2.4,.91],[1.2,1.9,2.1,.7]];
export function zooBurrows(frame,ground,root){
  let mesh,last=-1;
  const pose=new T.Object3D(),color=new T.Color();
  function reset(){
    if(!mesh)return;
    mesh.removeFromParent();mesh.geometry.dispose();mesh.material.dispose();mesh.dispose();mesh=null;last=-1;
  }
  function follow(x,z,t){
    const [a,b]=frame.position(exhibits[0][0],exhibits[0][1]);
    if(Math.abs(x-a)>118||Math.abs(z-b)>108){reset();return}
    if(!mesh){
      mesh=new T.InstancedMesh(new T.SphereGeometry(1,12,8),new T.MeshStandardMaterial({roughness:.95}),512);
      mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.frustumCulled=false;
      mesh.name='Zoo burrow habitats';root.add(mesh);
    }
    mesh.visible=true;
    if(t>=last&&t-last<.06)return;
    last=t;
    let count=0;
    for(const [m,[lat,lon]] of exhibits.entries()){
      const [cx,cz]=frame.position(lat,lon);
      for(const [i,[dx,dz,angle,k]] of group.entries()){
        const ox=cx+dx+(m?.24*Math.sin(i*3.8):0),oz=cz+dz+(m?.29*Math.cos(i*2):0),y=ground(ox,oz)+.055;
        if(!Number.isFinite(y))continue;
        const phase=t*.91+i*2.4+m,watch=i===0?1:T.MathUtils.smoothstep(Math.sin(phase*.56),-.38,.43);
        const yaw=angle+.32*Math.sin(phase);
        let c=Math.cos(angle),s=Math.sin(angle);
        const fur=m?'#b1946d':'#bb7840',cream=m?'#ebd7ad':'#e4b379',ink='#271c1a';
        function oval(u,h,v,w,r,d,tint,lean=0){
          pose.position.set(ox+k*(u*c+v*s),y+k*h,oz+k*(v*c-u*s));
          pose.rotation.set(lean,v<-.39||w>.7?angle:yaw,0,'YXZ');pose.scale.set(k*w,k*r,k*d);
          pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,color.set(tint));
        }
        // Broad mound and dark den entrance behind each animal.
        oval(0,-.045,-.1,.77,.205,.84,i%2?'#b88d60':'#cba171');
        oval(0,.141,-.41,.127,.018,.144,'#493223');
        c=Math.cos(yaw);s=Math.sin(yaw);
        const lean=1.34*(1-watch)+.11,body=m?.176:.143;
        const h=.247+body*.59*Math.cos(lean),v=.085*Math.sin(lean);
        const width=m?.079:.103;
        oval(0,h,v,width,body,width,fur,lean);
        oval(0,h-.046*Math.sin(lean),v+.05*Math.cos(lean),width*.77,body*.88,width*.63,cream,lean);
        const length=m?.345:.143;
        oval(0,.199,-length*.54,.026,.027,length*.61,fur);
        oval(0,.194,-length*1.07,.024,.025,.053,ink);
        const head=h+body*.98*Math.cos(lean),nose=v+body*1.09*Math.sin(lean)+.031;
        oval(0,head,nose,.083,.084,.088,fur);
        oval(0,head-.02,nose+.062,.061,.047,.059,cream);
        oval(0,head-.012,nose+.115,.024,.017,.016,ink);
        for(const side of [-1,1]){
          oval(side*.055,.179,.033,.036,.023,.077,fur);
          oval(side*.063,.249,0,.047,.078,.059,fur,-.42);
          oval(side*.061,h-.031,v+.081,.024,.067,.026,fur,-.44);
          oval(side*.068,head+.035,nose-.032,.022,.03,.018,m?ink:cream);
          if(m)oval(side*.049,head+.011,nose+.062,.033,.03,.016,'#49352a');
          oval(side*.048,head+.013,nose+.075,.012,.013,.01,ink);
          oval(side*.046,head+.017,nose+.084,.004,.004,.003,'#fff9df');
        }
      }
    }
    const [px,pz]=frame.position(...treehouse),floor=ground(px,pz)+2.55;
    if(Number.isFinite(floor)){
      const rust='#c34e21',dark='#261c1c',white='#fff0d2';
      function part(u,h,v,w,r,d,tint){
        pose.position.set(px+u,floor+h,pz+v);
        pose.rotation.set(0,0,0);pose.scale.set(w,r,d);
        pose.updateMatrix();mesh.setMatrixAt(count,pose.matrix);mesh.setColorAt(count++,color.set(tint));
      }
      part(-.61,.27,.04,.186,.184,.356,dark);
      part(-.61,.344,.04,.195,.156+.009*Math.sin(t*3),.35,rust);
      const h=.46+.036*Math.sin(t*1.45),v=-.22+.061*Math.sin(t*.92);
      part(-.83,h,v,.19,.179,.217,rust);
      for(const s of [-1,1]){
        for(const k of [-1,1])part(-.61+.103*s,.127,k*.205,.077,.135,.082,dark);
        part(-.81,h+.153,v+s*.147,.056,.101,.069,white);
        part(-.855,h+.16,v+s*.147,.031,.068,.041,dark);
        part(-.949,h-.042,v+s*.129,.045,.076,.081,white);
        part(-.994,h+.062,v+s*.089,.024,.032,.049,white);
        part(-1.01,h+.009,v+s*.084,.021,.024,.024,dark);
      }
      part(-1.014,h-.056,v,.061,.06,.093,white);
      part(-1.069,h-.029,v,.025,.021,.035,dark);
      for(let j=0;j<13;j++){
        const r=.083-.002*j;
        part(-.6-.026*j+.075*Math.sin(t*1.7)*j/12,.31-.014*j,.31+j*.05,r,r,.059,j%4<2?rust:'#e79a51');
      }
    }
    mesh.count=count;mesh.instanceMatrix.needsUpdate=true;if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true;
  }
  return {follow,reset,hide(){if(mesh)mesh.visible=false}};
}

// OpenFreeMap 3828014912. Estimated layout and colors.
// https://www.sfzoo.org/wp-content/uploads/2021/09/RedPandaFactSht2021-1.pdf
// https://www.youtube.com/watch?v=IkDm5Cnl1rg
const treehouse=[37.733882,-122.504436];
function pandaHouse({x,z},ground,{box,quad,tri,parent},store,offset){
  if(parent)exhibitSign(parent,x,z,ground,'Red Panda Treehouse');
  const y=ground(x,z),wood='#825032',trim='#532f21';
  function beam(u,h,v,w,r,d,color,yaw=0,hard=false){
    box(x+u,y+h,z+v,w,r,d,yaw,color);
    if(hard&&store)store.add(solid(x+u+offset.x,z+v+offset.z,w/2,d/2,yaw,y+offset.y+h-r/2,y+offset.y+h+r/2,'thing'));
  }
  beam(0,1.3,0,.64,3.4,.64,wood,.28,true);
  for(const side of [-1,1]){
    beam(-.91,1,side*.92,.19,2.9,.19,wood,.1,true);
    beam(-.91,3.12,side*.92,.13,1.55,.13,trim);
  }
  beam(0,2.42,0,2.65,.16,2.65,trim,0,true);
  for(let i=-6;i<=6;i++)beam(0,2.52,i*.2,2.68,.06,.193,i%2?wood:'#b77c45');
  // Open front, vertical cedar slats and a flared two-slope canopy.
  for(let i=-5;i<=5;i++){
    beam(1,3.22,i*.18,.12,1.4,.17,i%2?wood:'#af6636');
    for(const s of [-1,1])beam(.54+i*.09,3.22,s*.96,.085,1.4,.1,wood);
  }
  const pt=(i,r,h)=>[x+Math.cos(i*Math.PI/4)*r,y+h,z+Math.sin(i*Math.PI/4)*r];
  for(let i=0;i<8;i++){
    const a=pt(i,1.96,3.84),b=pt(i+1,1.96,3.84),c=pt(i,.88,4.11),d=pt(i+1,.88,4.11);
    quad(a,c,d,b,i%2?'#426456':'#537263');
    quad(a,b,pt(i+1,1.96,3.73),pt(i,1.96,3.73),trim);
    tri(c,[x,y+4.87,z],d,i%2?'#335447':'#466654');
  }
  // Log ladder from the south side of the platform.
  for(let i=0;i<12;i++){
    const h=2.45-i*.201,v=1.32+i*.16;
    for(const s of [-1,1])beam(s*.36,h-.08,v,.114,.34,.24,trim);
    beam(0,h,v,.85,.105,.15,i%2?'#bf8b55':wood,.04*Math.sin(i),true);
  }
  for(let i=0;i<29;i++){
    const u=2.65+.51*Math.sin(i*5),v=3*Math.cos(i*2.4),h=1.75+1.25*Math.sin(i*4);
    beam(u,h*.5-.1,v,.054,h+.5,.054,'#81953c');
    for(let j=0;j<7;j++){
      const a=j*2.4+i,l=x+u,n=z+v,b=y+h-j*.16;
      tri([l,b,n],[l+.38*Math.cos(a),b+.23,n+.38*Math.sin(a)],[l,b+.14,n],j%2?'#50833c':'#87a346');
    }
  }
  for(const s of [-1,1])for(const cross of [true,false]){
    for(let i=-3;i<=3;i++){
      const a=x+(cross?i:s*3.5),b=z+(cross?s*3.5:i),f=ground(a,b);
      box(a,f+.38,b,cross?1.02:.12,1,cross?.12:1.02,0,'#745239');
      box(a,f+.9,b,cross?1.02:.18,.08,cross?.18:1.02,0,'#b78351');
      box(a,f+.44,b,.15,1.15,.15,0,trim);
      if(store)store.add(solid(a+offset.x,b+offset.z,cross?.51:.07,cross?.07:.51,0,f+offset.y-.12,f+offset.y+.96,'smooth',{noTraversal:true}));
    }
  }
}
