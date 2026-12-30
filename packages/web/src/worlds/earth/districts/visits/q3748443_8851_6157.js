// Foro di Pompei VII.8. © OpenStreetMap contributors, ODbL.
// https://www.openstreetmap.org/way/395802069 (court), 240715566 (podium),
// 1089813306 (western arch). Archaeological Park, Guide to the Pompeii
// Excavations pp.84,87. Surviving drum heights and paving losses estimated.
import * as T from 'three';
import {handmade} from '../handmade.js';
import {sculpture} from '../artGeometry.js';
import {t} from '../../../../i18n.js';

const stone=['#c9b694','#b7a587','#d9c9ad','#a79376','#c7bba5'];
const brick=['#955c42','#aa7051','#b37d59','#8b5844'];
const sides=[-1,1];
export function apply(data,frame,key,i,j){
  if(i!==8851||j!==6157)return;
  const [ox,oz]=frame.position(40.7498099,14.4845832);
  const [sx,sz]=frame.position(40.74884865,14.4851186);
  const yaw=Math.atan2(sx-ox,sz-oz),c=Math.cos(yaw),s=Math.sin(yaw);
  const length=Math.hypot(sx-ox,sz-oz);
  function cell(x,z){
    const k=key(x,z);
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]});
    return data.cells.get(k);
  }
  function area(x,z,feet,ground){
    const u=(x-ox)*c-(z-oz)*s,v=(x-ox)*s+(z-oz)*c;
    if(Math.abs(u)<16.85&&v>=0&&v<=length&&Math.abs(feet-ground(x,z))<.8)
      return t('atlas.pompeiForum','Pompeii Forum');
  }
  for(let x=Math.floor((ox-18)/128);x<=Math.floor((sx+18)/128);x++)
    for(let z=Math.floor((oz-8)/128);z<=Math.floor((sz+8)/128);z++)
      (cell(128*x,128*z).outdoorAreas??=[]).push(area);

  // Keep each batch near its own streaming centre. Local +z runs south.
  function section(tag,v,build){
    const x=ox+s*v,z=oz+c*v;
    cell(x,z).sites.push({...handmade,kind:'monument',id:'q3748443-'+tag,x,z,
      draw(site,ground,{parent},store,offset){
        const kit=sculpture(x,z,ground,store,offset);
        kit.frame(-s*v,-c*v,yaw);
        build(kit);
        const g=new T.BufferGeometry();
        g.setAttribute('position',new T.Float32BufferAttribute(kit.vertices,3));
        g.setAttribute('color',new T.Float32BufferAttribute(kit.rgb,3));
        g.setIndex(kit.indices);
        g.computeVertexNormals();
        const mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.96,side:T.DoubleSide});
        const mesh=new T.Mesh(g,mat);
        mesh.position.set(x,kit.base,z);
        mesh.receiveShadow=mesh.castShadow=true;
        g.addEventListener('dispose',()=>mat.dispose());
        parent.add(mesh);
      }});
  }
  function shaft({beam,block,post},x,y,z,h,r,standing){
    block(x,y+.06,z,2.55*r,.24,2.55*r,stone[1]);
    const n=Math.ceil(h/.78);
    for(let k=0;k<n;k++){
      const a=k/n,b=(k+1)/n;
      beam([x,y+.18+a*h,z],[x,y+.18+b*h-.009,z],r*(1-.16*a),
        stone[(k+Math.round(Math.abs(z)))%5],r*(1-.16*b),16);
    }
    if(standing){
      beam([x,y+h+.18,z],[x,y+h+.4,z],r*.85,stone[2],r*1.32,16);
      block(x,y+h+.51,z,2.9*r,.22,2.9*r,stone[0]);
    }
    post(x,z,r,y+h+(standing?.62:.18),y-.12);
  }
  const west=[.6,1.4,0,.4,3.8,3.8,3.8,1,0,0,.5,1.8,.7,0,0,.4,0,1.3,3.8,3.8,3.8,3.8,0,0,0,.8,.4,1.7,0,.5,3.8,3.8];
  const east=[0,.5,0,1.7,.6,0,0,.7,.4,0,1.1,0,0,.5,3.8,3.8,3.8,3.8,.9,0,0,.4,1.4,.5,0,0,0,0,1,.7,.4,0];
  const bay=length/32;
  for(let part=0;part<4;part++)section('court-'+part,(8*part+4)*bay,kit=>{
    const {grade,face,block,contact,beam}=kit;
    const corner=(x,z)=>[x,grade(x,z)+.036,z];
    for(let k=8*part;k<8*part+8;k++){
      const z=(k+.5)*bay;
      for(let row=0;row<3;row++){
        const a=(k+row/3)*bay,b=a+bay/3-.022;
        for(let col=0;col<18;col++){
          const seed=(k*113+row*71+col*47+col*k*3)%101;
          const x=-16.8+col*1.86+(row%2)*.42;
          if(seed<13&&Math.abs(x)<13)continue;
          const right=Math.min(x+1.835,16.8);
          face([corner(x,a),corner(x,b),corner(right,b),corner(right,a)],stone[seed%5]);
        }
      }
      for(const side of sides){
        const heights=side<0?west:east,h=heights[k],x=side*16.5,y=grade(x,z);
        if(h)shaft(kit,x,y,z,h,.36,h===3.8);
        if(h===3.8&&heights[k+1]===h){
          const end=grade(x,z+bay)+4.7;
          beam([x,y+4.7,z],[x,end,z+bay],.52,stone[2],.52,4);
          contact(x,z+bay/2,.8,bay,Math.max(y+4.7,end)+.35,0,Math.min(y+4.7,end)-.35);
        }
        if(!(side<0?[3,10,17,28]:[7,13,21,30]).includes(k))continue;
        const u=side*12.4,f=grade(u,z);
        block(u,f+.1,z,2.7,.4,3.5,stone[3]);
        for(let n=0;n<4;n++)block(u,f+.47+n*.35,z,2.25,.345,3.1,stone[(k+n)%5]);
        block(u,f+1.8,z,2.52,.21,3.32,stone[2]);
        contact(u,z,2.52,3.32,f+1.905);
      }
    }
  });
  section('capitolium',-13,kit=>{
    const {block,contact,grade,beam}=kit;
    const y=grade(0,-2),top=y+2.52;
    for(let k=0;k<14;k++){
      const z=-1.85-k*.4,h=(k+1)*.18;
      block(0,y+h/2-.35,z,12.9,h+.7,.4,stone[k%5]);
      contact(0,z,12.9,.4,y+h);
    }
    block(0,top-2,-19.45,13,4,24.4,'#91745b');
    contact(0,-19.45,13,24.4,top);
    for(const side of sides){
      for(let k=0;k<12;k++){
        const z=-10.7-k*1.78,h=.32+((k*7+side+3)%9)*.26;
        block(side*6,top+h/2,z,.98,h,1.78,brick[k%4]);
        contact(side*6,z,.98,1.78,top+h,0,top);
      }
    }
    [.72,1.4,.45,.92,6.6,.5].forEach((h,k)=>shaft(kit,(k-2.5)*2.22,top,-8.4,h,.52,false));
    // Brick arch west of the podium. Keep the central passage clear.
    const x=-12,z=-2,f=grade(x,z);
    for(const side of sides){
      for(let k=0;k<19;k++)block(x+side*2.16,f+.1+k*.2,z,1.36,.196,1.92,brick[k%4]);
      contact(x+side*2.16,z,1.36,1.92,f+3.8);
    }
    for(let k=0;k<19;k++){
      const a=Math.PI*(k+.5)/19;
      block(x+2.08*Math.cos(a),f+3.8+2.08*Math.sin(a),z,1.22,.395,1.92,brick[k%4],0,a);
    }
    contact(x,z,5.35,1.92,f+6.5,0,f+4.9);
  });
}
