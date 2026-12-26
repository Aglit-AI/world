import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Local metres. Original faceted studies, with estimated profiles and patinas.
export function brussels({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,contact,post,face,grid,block:B,oval,beam:L,disk:D,tube:C,hoop:H}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math,tau=2*PI,S=[-1,1];
  const b='#51665a',k='#303f3b',e='#829588',g='#aaa89e',i='#353639',w='#eae8df',r='#a25637';
  const O=(x,y,z,a,h,d,col=b,t=0,p=0)=>oval(x,y,z,a,h,d,col,t,p,9);
  function slab(a,h,d,col=g){
    B(0,h/2-.04,0,a,h+.08,d,col);
    B(0,h-.03,0,a+.04,.06,d+.04,col);
    contact(0,0,a,d,h);
  }
  function limb(points,r,col=b,end=.58){
    for(let j=1;j<points.length;j++){
      const f=(1-end)/(points.length-1),a=r*(1-f*j);
      L(points[j-1],points[j],a+r*f,col,a,8);
      O(...points[j],a,a*1.09,a,col);
    }
  }
  function head(x,y,z,a,col=b,t=0){
    O(x,y,z,a,1.2*a,a,col,t);
    O(x,y-.39*a,z+.4*a,.74*a,.81*a,.63*a,col,t);
    L([x,y+.25*a,z+.87*a],[x,y-.31*a,z+1.26*a],.12*a,col,.2*a,5);
    for(const s of S){
      O(x+s*a*.42,y+.09*a,z+.94*a,.28*a,.09*a,.07*a,k,s*.15);
      O(x+s*a*.96,y-.14*a,z,.16*a,.31*a,.18*a,col);
    }
  }
  function loft(rows,col=b,n=12){
    const pt=(j,m)=>{const [x,y,z,a,d]=rows[m],t=tau*j/n;return [x+a*cos(t),y,z+d*sin(t)]};
    for(let m=1;m<rows.length;m++)for(let j=0;j<n;j++)
      face([pt(j,m-1),pt(j,m),pt(j+1,m),pt(j+1,m-1)],col);
    for(const m of [0,rows.length-1])face(Array.from({length:n},(_,j)=>pt(j,m)),col);
  }
  switch(id){
  case 'brussels-beam-drop':{
    slab(8,.28,8);
    for(let j=0;j<96;j++){
      const a=j*2.4,u=3.7*Math.sqrt(j/96),t=.45*sin(j*7.2),h=7.8+2.9*sin(j*4.18),d=.18+.085*cos(j*5);
      for(const s of [-1,0,1]){
        const v=u+h*sin(t)/2+s*d*.48*cos(t);
        B(v*cos(a),.21+h*cos(t)/2-s*d*.48*sin(t),-v*sin(a),s?.025:d,h,s?d:.025,[r,'#66392d','#ba6640'][j%3],a,-t);
      }
    }
    post(0,0,4.35,5);
    break;
  }
  case 'brussels-endless-ribbon':{
    slab(1.4,.29,1.1);
    const p=(u,v,h)=>{const a=tau*u,d=.87+v*cos(a/2)-h*sin(a/2);return [d*sin(a),1.17-d*cos(a),v*sin(a/2)+h*cos(a/2)]};
    for(const s of S){
      grid(72,3,(u,v)=>p(u,(v-.5)*.59,s*.073),'#c0c2bc');
      grid(72,1,(u,v)=>p(u,.295*s,(v-.5)*.146),'#858983');
    }
    post(0,0,.93,2.25);
    break;
  }
  case 'brussels-stone-book':{
    slab(1.78,.41,1.19,i);
    for(const s of S){
      B(s*.48,.471,0,.95,.115,1.32,'#64584e',0,s*.08);
      for(let j=0;j<8;j++)B(s*.462,.54+j*.03,0,.904,.029,1.247,j%2?g:'#c7bfb0',0,s*.104);
      grid(12,2,(u,v)=>[s*u*.92,.72+.102*sin(u*2.5)+u*.026,(v-.5)*1.25],w);
    }
    L([0,.67,-.61],[0,.67,.61],.05,i);
    break;
  }
  case 'brussels-polar-bear':{
    slab(3.5,.23,1.24);
    O(-.22,1.05,0,1.12,.61,.47,w);
    O(.69,1.24,0,.7,.405,.373,w,-.17);
    O(1.2,1.1,0,.42,.265,.263,w,-.21);
    O(1.53,1.035,0,.095,.088,.14,g);
    for(const s of S){
      O(1.04,1.45,.207*s,.085,.091,.061,w);
      O(1.29,1.18,.244*s,.028,.023,.015,i);
      for(const a of S){
        const f=a*.77+s*a*.27;
        loft([[f,.23,s*.26,.19,.133],[f,.38,s*.26,.159,.131],[a*.75,.79,s*.24,.25,.18],[a*.71,1.31,s*.19,.31,.218]],w);
        O(f+.086,.3,s*.26,.245,.077,.143,w);
      }
    }
    O(-1.27,1.02,0,.14,.17,.12,w);
    break;
  }
  case 'brussels-balzac':{
    slab(1.95,.49,1.6);
    loft([[0,.49,0,.84,.67],[-.08,.9,0,.73,.58],[0,1.91,0,.5,.46],[.05,2.45,0,.63,.47],[.11,2.82,-.09,.45,.36],[.13,2.94,-.1,.23,.21]],k);
    for(let j=-3;j<=3;j++)C([[.08+j*.12,2.69,.21],[j*.119,2.1,.45-.028*j*j],[j*.218,.54,.66-.038*j*j]],.052,b);
    head(.135,3.12,-.11,.215,b,-.17);
    for(let j=0;j<11;j++)O(.1+.248*sin(j*.54),3.21+.11*cos(j*2),-.21+.152*cos(j*.54),.082,.121,.098,k);
    O(.16,3.02,.122,.143,.051,.044,k);
    C([[-.45,2.7,.09],[-.17,2.51,.41],[.48,2.79,.21]],.088,e);
    break;
  }
  case 'brussels-ammonite':{
    slab(2,.29,.85);
    const p=t=>[.065*t*cos(t),1.15+.065*t*sin(t),0];
    for(let j=1;j<=64;j++){
      const a=j*.217,d=.022+a*.019;
      L(p(a-.217),p(a),d,b,d+.018);
      if(j%2===0)O(...p(a),d*1.13,d*1.12,d*1.16,k);
    }
    post(0,0,.96,2);
    break;
  }
  case 'brussels-fenster':{
    for(const s of S){
      B(1.27*s,1.68,0,.28,3.44,.48,g);
      B(0,1.75+s*1.49,0,2.38,.31,.48,'#bdbbb3');
      for(let j=0;j<5;j++)O(s*1.27,.42+.62*j,.242,.033,.033,.008,i);
    }
    B(0,.12,0,3,.29,.8,g);
    contact(0,0,2.83,.58,3.4);
    break;
  }
  case 'brussels-tennis-wall':{
    B(0,1.53,0,8,3.14,.26,i);
    for(let j=0;j<8;j++){
      B(j-3.5,1.55,.146,.994,3.07,.044,j%2?'#96b9bf':'#aac6c6');
      face([[j-4,2,.17],[j-3,2.72,.17],[j-3,2.94,.17],[j-4,2.22,.17]],'#c7dad9');
    }
    B(0,.92,.18,8,.052,.02,w);
    contact(0,0,8,.4,3.1);
    break;
  }
  case 'brussels-green-white':{
    slab(4.9,.21,1.52);
    for(const s of S)for(let j=0;j<35;j++){
      const f=j/34,a=s*(4.42*f-2.21),h=.44+2.54*f,d=.094-.063*f;
      B(a,.21+h/2,s*.34,d,h,.087,s>0?'#30964c':w);
    }
    contact(0,0,4.6,.87,3.2);
    break;
  }
  case 'brussels-funhouse':{
    const p=u=>[5*u-2.5,1.4*sin(tau*u)];
    for(let j=0;j<24;j++){
      const [a,d]=p(j/24),[c,f]=p((j+1)/24),t=Math.atan2(d-f,c-a),len=Math.hypot(c-a,f-d);
      for(const y of [.065,2.57])B((a+c)/2,y,(d+f)/2,len+.03,.105,.11,g,t);
      for(let n=0;n<10;n++)B((a+c)/2,.19+.241*n,(d+f)/2,len,.129,.031,n%3?'#9cbebe':'#c9ddda',t);
      if(j%4===0)B(a,1.3,d,.092,2.6,.092,i);
      contact((a+c)/2,(d+f)/2,len,.13,2.65,t);
    }
    B(2.5,1.3,0,.09,2.6,.09,i);
    break;
  }
  default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,shininess:36,specular:0x454849});
  const mesh=new T.Mesh(geo,finish);
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>finish.dispose());
  parent.add(mesh);
}