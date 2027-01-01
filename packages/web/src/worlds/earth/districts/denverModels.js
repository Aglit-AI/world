import {box as solid} from '../../../mechanics/climb/solids.js';
import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Commons Park. Limit the estimated stone apron to the area around
// the steel, short of the mapped sidewalk. Coordinates are east and south.
const arcCourt=[[-3.4,-3.6],[3,-3.6],[3,2.8],[-3.4,2.8]];
denver.pavingOutline=id=>id==='denver-arc-five'?arcCourt:null;

function arcPaving({grade,face}){
  const [[west,north],,[east,south]]=arcCourt;
  const stone=[0xc88c70,0xd5a083,0xb77d64,0xd3a58c,0xc79379,0xbf896f];
  // Shared samples keep the running bond on grade without moving the base.
  const rows=16,cols=16,dx=(east-west)/cols,dz=(south-north)/rows;
  const heights=Array.from({length:rows+1},(_,j)=>
    Array.from({length:cols+1},(_,i)=>grade(west+i*dx,north+j*dz)));
  for(let j=0;j<rows;j++){
    for(let i=0;i<cols;){
      const end=Math.min(cols,i+(i===0&&j%2?1:2));
      const corner=(k,l,lift)=>[west+k*dx,heights[l][k]+lift,north+l*dz];
      const slab=[corner(i,j,.014),corner(i,j+1,.014),corner(end,j+1,.014),corner(end,j,.014)];
      // Narrow inset stone face over a darker joint. No extra mesh or collider.
      face(slab,0x805d4d);
      const top=slab.map(([x,y,z],n)=>{
        const opposite=slab[(n+2)%4];
        return [x+Math.sign(opposite[0]-x)*.006,y+.004,z+Math.sign(opposite[2]-z)*.006];
      });
      face(top,stone[(i*7+j*5+i*j)%stone.length]);
      i=end;
    }
  }
}

// Metres. Local +Z faces the viewer before the site rotation. Internal dimensions
// and surface colours are estimates from the two city photographs per record.
export function denver({id,x,z,work,outlineOnly=false},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,post,face,grid,block,oval,beam,disk,tube}=g;
  if(!outlineOnly&&id==='denver-arc-five')arcPaving(g);
  const {sin,cos,PI,sqrt,hypot}=Math, tau=2*PI;
  const steel=0xb9c3c8, iron=0x303337, rust=0x8f482e, stone=0xc7bbaa, red=0xcd2d23;
  function bar([a,y,b],[u,v,w],width,depth,c){
    const dx=u-a,dz=w-b,h=v-y;
    block((a+u)/2,(y+v)/2,(b+w)/2,width,hypot(dx,h,dz),depth,c,Math.atan2(-dz,dx),-Math.atan2(hypot(dx,dz),h));
  }
  function foot(a,b,r,h,c){
    const bottom=grade(a,b)-.08;
    disk(a,b,bottom,Math.max(.05,h-bottom),r,c,r,12);
    post(a,b,r,h);
  }
  function plate(poly,z,d,c,edge=c){
    const f=poly.map(([x,y])=>[x,y,z+d/2]),b=poly.map(([x,y])=>[x,y,z-d/2]);
    face(f,c); face(b.slice().reverse(),c);
    f.forEach((p,i)=>{const j=(i+1)%f.length;face([p,f[j],b[j],b[i]],edge)});
  }
  switch(id){
    case 'denver-red-diamonds':{
      frame(0,0,.23);
      for(const [u,v] of [[-1.58,.87],[1.58,.87],[0,-1.86]]){
        foot(u,v,.14,.26,iron);
        const ring=[[-1.58,-1.58],[1.58,-1.58],[1.58,1.58],[-1.58,1.58]].map(([a,b])=>[u+a,2.36,v+b]);
        ring.forEach((p,i)=>{
          const q=ring[(i+1)%4];
          face([p,q,[u,4.6,v]],0xe93723);
          face([q,p,[u,.12,v]],0xb82015);
          beam(p,q,.015,0xc32a19,.015,4);
        });
        contact(u,v,2.7,2.7,3.2);
      }
      break;
    }
    case 'denver-vertical-black-red':{
      frame(0,0,-.35);
      for(const [u,v,t,w,h,c] of [[-.68,-.2,-.43,1.5,4.97,0x201f2a],[0,0,1.46,2.1,5.3,iron],[.57,.24,.32,1.46,4.98,red],[.88,-.18,-.9,1.13,4.88,0xb52219],[-.73,.45,.87,1.34,4.92,0x29242c]]){
        const y=grade(u,v)-.12;
        block(u,(h+y)/2,v,w,h-y,.23,c,t,u*.065);
        block(u,h-.05,v,w+.025,.09,.26,c,t);
        contact(u,v,w,.3,h,t);
      }
      break;
    }
    case 'denver-king-dedication':{
      frame(0,0,.4);
      const pts=[[-2,.19,.1],[-3.75,.4,.25],[1.45,3.28,.25],[3.5,.15,-.55]];
      for(let j=0;j<3;j++){
        bar(pts[j],pts[j+1],.52,.94,0x25262b);
        const [a,y,b]=pts[j], [u,h,v]=pts[j+1];
        for(let k=0;k<4;k++)contact(a+(u-a)*(k+.5)/4,b+(v-b)*(k+.5)/4,Math.abs(u-a)/4+.2,1,Math.max(y,h)+.24,0,Math.min(y,h)-.3);
      }
      for(const u of [-3.48,3.5])foot(u,u<0?.22:-.55,.36,.21,stone);
      break;
    }
    case 'denver-jazz':{
      const curve=new T.CatmullRomCurve3([[-3.25,1.29,1],[-4.1,1.6,1],[-4.45,.38,1],[-3,.09,1],[-1.9,.6,.9],[-1,3,.55],[.6,3.18,0],[1.7,1,-.6],[1.4,.16,-1.25],[0,.25,-1.6],[-1.4,1.58,-1.5],[-.5,2.5,-1.2],[1,2.4,-.9],[2.6,.35,-.6],[3.78,.15,0],[4.21,1.78,.6]].map(p=>new T.Vector3(...p)));
      function rim(t,w,d){
        const p=curve.getPointAt(t),q=curve.getTangentAt(t);
        return [p.x-q.y*d,p.y+q.x*d+grade(p.x,p.z),p.z+w];
      }
      for(let i=0;i<22;i++){
        for(const s of [-1,1])grid(5,1,(t,w)=>rim((i+t)/22,(w-.5)*1.36,s*.035),s===1?red:0xe0d7ba);
        const t=i/22;
        beam(rim(t,-.68,0),rim(t,.68,0),.044,0x923a2c,.044,6);
        for(const w of [-.51,.51])beam(rim(t,w,-.06),rim(t,w,.06),.045,steel,.045,6);
        const [u,y,v]=rim((i+.5)/22,0,0);
        contact(u,v,1.14,1.4,y+.55,0,y-.57);
      }
      break;
    }
    case 'denver-arc-five':{
      frame(0,0,2.96);
      for(let j=-2;j<=2;j++){
        const patina=[0x643828,0x81412b,0x703522,0x894930,0x603122][j+2];
        const ring=(t,r,d)=>[r*sin(t),2.47-r*cos(t),j*.255+d];
        const at=u=>(u*222.5-111.25+j*26.1)*PI/180;
        for(const s of [-1,1]){
          // Keep the cut profile square and orient the two skins outwards.
          grid(40,1,(u,v)=>ring(at(u),2.34-s*.13*(2*v-1),s*.122),patina);
          grid(40,1,(u,v)=>ring(at(u),2.34+s*.13,s*.244*(v-.5)),s>0?0x593020:0x48271c);
          const t=at((s+1)/2);
          const cut=[[2.21,-.122],[2.47,-.122],[2.47,.122],[2.21,.122]];
          face((s<0?cut:cut.reverse()).map(([r,d])=>ring(t,r,d)),0x9c5838);
        }
      }
      for(let i=-9;i<=9;i++){
        const t=i*.30;
        contact(2.35*sin(t),0,.76,1.28,2.9-2.35*cos(t),0,1.99-2.35*cos(t));
      }
      // Recess the shoe into the paving at the common tangent.
      block(0,-.035,0,1.05,.11,1.27,0x47332c);
      break;
    }
    case 'denver-national-velvet':{
      disk(0,0,-.16,2.16,1.54,steel,1.48,4);
      disk(0,0,1.96,.06,1.52,iron,1.52,4);
      beam([0,2,0],[0,5.95,0],.93,0x921626,.12,12);
      for(let j=0;j<13;j++){
        const n=11-Math.floor(j*.55),r=.86-j*.058;
        for(let i=0;i<n;i++){
          const t=i*tau/n+j*2.37;
          oval(r*cos(t),2.19+j*.301+.064*sin(t*4),r*sin(t),.27-.008*j,.21+.04*cos(t),.26-.008*j,i%3?0xc6172b:0xa51620,t,.3,6);
        }
      }
      oval(0,5.91,0,.19,.186,.19,red,0,0,8);
      post(0,0,1.22,6.09);
      break;
    }
    case 'denver-anemotive-tower-6':{
      foot(0,0,.18,.25,iron);
      disk(0,0,.2,7.07,.097,0x175c46,.043,10);
      post(0,0,.097,7.27,.2);
      for(let j=0;j<9;j++){
        const t=j*2.4,y=4.3+j*.32,r=1.58-Math.abs(j-4)*.16;
        const u=r*cos(t),v=r*sin(t);
        beam([0,y-.54,0],[u,y,v],.035,iron);
        for(let k=0;k<3;k++){
          const a=k*tau/3+j*.74,c=[0x21955a,0xe9bf34,0x3b596e,0xb54927][(j+k)%4];
          const p=[u+.48*cos(a),y+.48*sin(a),v];
          beam([u,y,v],p,.016,steel,.016,5);
          beam(p,[p[0]-.2*sin(a),p[1]+.2*cos(a),v],.082,c,.16,8);
        }
      }
      break;
    }
    case 'denver-valedictorian':{
      frame(0,0,-.28);
      for(const side of [-1,1]){
        const a=side*.23;
        foot(a,0,.14,1.27,0x802427);
        block(a,2.52,0,.17,4.12,.18,0x962222);
        for(let j=0;j<24;j++){
          const t=j*1.516/23;
          bar([a,1.27,0],[a+side*3.41*cos(t),1.27+3.41*sin(t),0],.116,.24,j%3?0xb12b26:0x96211e);
          beam([a+side*.93*cos(t),1.27+.93*sin(t),-.13],[a+side*.93*cos(t),1.27+.93*sin(t),.13],.022,iron,.022,5);
        }
        contact(side*1.9,0,3.6,.31,3.8,0,1.18);
      }
      break;
    }
    case 'denver-union-spire':{
      // The bridge approach slopes away under the downhill rim.
      let bottom=-.08;
      for(let i=0;i<12;i++){
        const t=tau*i/12;
        bottom=Math.min(bottom,grade(.48*sin(t),.48*cos(t))-.08);
      }
      disk(0,0,bottom,.16-bottom,.48,stone,.48,12);
      post(0,0,.48,.16);
      disk(0,0,.16,3.8,.36,iron,.36,8);
      const p=(j,y,r=.364)=>[r*sin(j*PI/4),y,r*cos(j*PI/4)];
      for(let j=0;j<8;j++)for(let i=0;i<12;i++){
        const y=.17+i*.303,d=j%2?.14:0;
        face([p(j,y+d),p(j+1,y+.14-d),p(j+1,y+.28-d),p(j,y+.14+d)],0xf5c725);
      }
      grid(180,1,(u,v)=>p(u*112,3.95+u*2.56+.065*v,.195),red);
      for(let j=0;j<8;j+=2)for(let i=0;i<6;i++)for(const k of [0,2])
        beam(p(j+k,3.95+i*.44,.26),p(j+2-k,4.39+i*.44,.26),.017,iron,.017,5);
      disk(0,0,6.59,.1156,.29,0xd8ba42,.24,8);
      post(0,0,.38,6.7);
      break;
    }
    case 'denver-drums-of-peace-and-dignity':{
      foot(0,0,.94,.27,0x925779);
      for(let j=0;j<5;j++){
        const y=.27+j*.906,r=.49-.045*j,c=[0x633928,0x743b27,0x813531,0x48382d,0x634131][j];
        disk(0,0,y,.79,r*.87,c,r,17);
        disk(0,0,y+.79,.116,r+.018,[stone,0xe3b236,red,0xe6cc97,steel][j],r+.018,17);
        for(let k=0;k<16;k++){
          const a=k*tau/16,b=a+PI/16;
          beam([r*cos(a),y+.8,r*sin(a)],[.93*r*cos(b),y+.39,.93*r*sin(b)],.024,k%2?iron:stone,.014,5);
        }
      }
      post(0,0,.52,4.8);
      break;
    }
    case 'denver-flame-of-compassion':{
      frame(0,0,-1.47);
      disk(0,0,-.12,1.54,1.08,0xab8071,.73,4);
      block(0,.87,.653,.56,.39,.05,iron,0,0,-.22);
      disk(0,0,1.42,1.21,.08,0xb35490,.69,24);
      disk(0,0,2.63,.04,.69,0x67245b,.66,24);
      for(const side of [-1,1])tube(Array.from({length:13},(_,j)=>[side*.94*sin(PI*j/12),1.42+3.92*j/12,0]),.033,steel,false,7,20);
      for(let j=-7;j<=7;j++)beam([j*.077,2.64,0],[j*.023,5.22,0],.008,steel,.008,4);
      disk(0,0,5.2,.2,.18,iron,.29,12);
      contact(0,0,1.57,1.57,2.68);
      break;
    }
    case 'denver-fire-house':{
      frame(0,0,-2.42);
      for(const j of [-1,1]){
        for(const z of [-.74,.74]){
          const p=(y,k)=>[j*(1.54-.37*y)+k,y,z];
          for(const a of [-.18,.18])bar(p(grade(j*1.54+a,z)-.08,a),p(2.64,a),.058,.064,steel);
          for(let y=.15;y<2.65;y+=.23)bar(p(y,-.18),p(y,.18),.036,.05,steel);
          contact(j*1.12,z,1.24,.52,2.68);
        }
        bar([j*1.04,2.55,0],[0,3.37,0],.074,1.81,steel);
        for(let i=0;i<14;i++){
          block(0,1.32+i*.09,j*.79,1.8,.068,.045,steel);
          block(j*.9,1.32+i*.09,0,.045,.066,1.61,steel);
        }
        for(let i=-5;i<=5;i++)block(i*.155,2.81-Math.abs(i)*.057,j*.79,.038,.55-.1*Math.abs(i),.05,steel);
      }
      contact(0,0,1.85,1.63,3.4,0,1.3);
      break;
    }
    case 'denver-indeterminate-line':{
      const yaw=-1.21;
      frame(0,0,yaw);
      const line=new T.CatmullRomCurve3([[-5,6.9,-2],[-2,7.23,-1],[1,5.9,0],[3,.23,.7],[.2,.48,1],[-2.9,2.8,1],[-2.1,5.98,.6],[1.63,6.42,.1],[3.58,3.26,-.4],[.8,.28,-.9],[-2.5,1.23,-1.4],[-3,4.71,-2],[-.2,6.5,-2.5],[4.9,.18,-3]].map(p=>new T.Vector3(...p)));
      const pts=line.getSpacedPoints(94);
      pts.slice(1).forEach((p,i)=>{
        bar(pts[i].toArray(),p.toArray(),.48,.51,i%9?rust:0x84462d);
        if(!store)return;
        // Project each tilted steel bar onto its own horizontal axis.
        // Include torso contact while keeping the high loops walkable below.
        const q=pts[i],dx=p.x-q.x,dz=p.z-q.z,dy=p.y-q.y;
        const run=hypot(dx,dz),half=.24/hypot(run,dy);
        const [u,,v]=g.point((q.x+p.x)/2,0,(q.z+p.z)/2);
        const base=offset.y+g.base;
        store.add(solid(offset.x+x+u,offset.z+z+v,run/2+half*Math.abs(dy),.255,
          yaw+Math.atan2(-dz,dx),base+Math.min(q.y,p.y)-half*run,
          base+Math.max(q.y,p.y)+half*run,'thing',{fixed:true,crossbar:true}));
      });
      break;
    }
    case 'denver-combustion':{
      foot(0,0,.91,.19,stone);
      block(.1,.75,0,2.35,.83,1.09,steel,.51,-.44,.18);
      block(-.41,.89,.12,.87,1.66,1.24,0x9baab5,-.42,-.61);
      for(const side of [-1,1]){
        grid(16,6,(t,v)=>[side*(1.44-1.27*t),.46+1.79*t-.47*sin(PI*t)-v*.43*t,side*(.64-v*1.23+.22*sin(PI*t))],0xd5dce0);
        bar([side*1.43,.46,side*.64],[side*.16,1.82,-side*.56],.105,.09,steel);
      }
      contact(0,0,2.76,1.92,1.89);
      break;
    }
    case 'denver-tulga':{
      disk(0,0,-.11,.32,2.35,stone,2.35,36);
      for(let i=0;i<4;i++){
        // Legs face the four compass points. Open work between rails lets sky through.
        frame(0,0,i*PI/2);
        const rail=(t,w)=>[w*(.15+.085*t),.19+5.04*t,1.12+.93*(1-t)**3];
        grid(12,1,(t,v)=>rail(t*.56,2*v-1),steel);
        for(const side of [-1,1]){
          grid(12,1,(t,v)=>rail(t,side*(.83+.17*v)),0xdde1e5);
          for(let j=0;j<4;j++)grid(8,1,(t,v)=>rail(.56+.44*t,side*(j*.205+.074*v)),steel);
        }
        for(let j=0;j<21;j++)grid(1,1,(t,v)=>rail(.558+.021*j+.0075*t,2*v-1),steel);
        bar([0,.19,2.05],[0,2.21,1.33],.13,.12,steel);
        plate([[-.23,5.08],[-.08,5.63],[.04,5.8],[.35,5.47],[.11,5.49],[.18,5.08]],1.12,.12,steel);
        contact(0,1.68,.44,1.13,5.5);
      }
      frame();
      for(let n=0;n<4;n++){
        frame(0,0,n*PI/2);
        for(let i=0;i<2;i++){
          block(-.29,.212,.29+.28*i,1.22,.013,.07,0x8a7763,0);
          block(.29+.28*i,.212,.29,.07,.013,1.22,0x8a7763,0);
        }
        bar([.535,.218,.904],[.897,.218,.566],.057,.057,0x967d66);
      }
      for(const y of [3.13,4.16,5.16])diskRing(y);
      function diskRing(y){grid(40,1,(t,v)=>[1.22*cos(t*tau),y+.14*v,1.22*sin(t*tau)],steel)}
      post(0,0,2.35,.21);
      break;
    }
    case 'denver-current':{
      frame(0,0,-.92);
      for(let j=0;j<3;j++){
        const u=-1.5+j*.24,h=5.38+j*.47;
        const v=u+.36*j;
        beam([u,grade(u,0)-.06,0],[v,h,0],.098,rust,.065,9);
        for(let k=0;k<6;k++)tube(Array.from({length:10},(_,i)=>[v+(.28+.035*k)*cos(tau*i/10),h-.48+.1*k+.1*sin(i*3+k),(.28+.035*k)*sin(tau*i/10)]),.019,iron,true,5,12);
        contact(u+.22,0,.68,.36,h);
      }
      for(let i=0;i<9;i++){
        const t=i*.18-.67,u=1.3+2.44*sin(t),v=2.45*cos(t)-2.56,y=grade(u,v);
        block(u,y+.25,v,.435,.54,.68,0xc3bdb5,t);
        contact(u,v,.435,.68,y+.52,t);
      }
      break;
    }
    case 'denver-connections':{
      frame(0,0,-.51);
      foot(0,0,.37,.31,steel);
      disk(0,0,.27,7.26,.137,iron,.082,12);
      tube(Array.from({length:20},(_,i)=>[.78*cos(i*PI/10),8+.78*sin(i*PI/10),0]),.085,steel,true,7,26);
      for(let i=0;i<9;i++){
        const t=i*tau/9,r=1.64+.44*cos(t*3);
        const p=[r*cos(t),8+r*sin(t)*.8,.54*cos(t*2)];
        beam([.76*cos(t),8+.76*sin(t),0],p,.054,iron,.025,7);
        oval(...p,.45,.074,.132,steel,t,.4,8);
      }
      post(0,0,.22,7.6);
      break;
    }
    case 'denver-coral-sphere':{
      foot(0,0,.54,.41,iron);
      for(let i=0;i<9;i++){
        const point=(u,v,r)=>{
          const a=i*tau/9+u*.59+.48*sin(PI*v),t=.35+v*2.44;
          return [r*cos(t),1.65+r*sin(t)*cos(a),r*sin(t)*sin(a)];
        };
        for(const s of [0,1]){
          grid(5,22,(u,v)=>point(u,v,1.13+s*.13),s?0x193ab4:0x14266e);
          grid(1,22,(u,v)=>point(s,v,1.13+u*.13),0x0f2585);
          // Close each cut end across the steel thickness, leaving the axial hole open.
          grid(5,1,(u,v)=>point(s?u:1-u,s,1.13+v*.13),0x0f2585);
        }
      }
      post(0,0,1.26,2.91);
      break;
    }
    case 'denver-face-the-sun':{
      foot(0,0,1.64,.16,0xb0a599);
      disk(0,0,.16,.29,1.28,stone,1.28,36);
      for(let j=0;j<3;j++){
        frame(0,0,j*tau/3+.29);
        const h=[1.97,2.2,1.73][j],color=[0xbbdfac,0xebae6b,0xb9d9e5][j];
        disk(0,.427,.45,.36,.248,iron,.248,20);
        disk(0,.427,.81,h-.364,.219,color,.219,20);
        disk(0,.427,.45+h-.012,.014,.22,steel,.22,20);
        // Thin silhouettes follow the curved acrylic, without a mesh per flower.
        const skin=(a,y)=>[sin(a)*.225,y,.427+cos(a)*.225];
        for(let k=0;k<13;k++){
          const t=k*2.4+j,y=.986+(h-.69)*(k/13),reach=.067+.03*sin(k*4);
          grid(5,1,(u,v)=>skin(t+.48*(1-u)+.046*v,.81+(y-.81)*u),iron);
          for(let n=0;n<7;n++){
            const petal=(i,r)=>skin(t+cos(i)*r/.22,y+sin(i)*r);
            const q=n*tau/7;
            face([skin(t,y),petal(q-.36,reach*.73),petal(q,reach),petal(q+.36,reach*.73)],j===1?0x763527:0x294337);
          }
        }
        post(0,.427,.25,h+.45);
      }
      break;
    }
    case 'denver-old-city-hall-bell':{
      frame(0,0,.78);
      block(0,.13,0,2.2,.37,2.2,stone);
      disk(0,0,.3,.79,1.51,0xad9e8b,1.06,4);
      for(const [a,h,r,t] of [[1.09,.09,.76,.75],[1.18,.16,.76,.6],[1.34,.55,.6,.471],[1.89,.21,.471,.43],[2.1,.12,.43,.18],[2.22,.1,.18,.16]])disk(0,0,a,h,r,0x564e40,t,32);
      for(const y of [1.25,1.31,1.83,1.91,2.06])disk(0,0,y,.026,y<1.4?.71:.485,0x877352,y<1.4?.71:.485,28);
      contact(0,0,2.22,2.22,1.1);post(0,0,.72,2.32);
      break;
    }
    case 'denver-antique-chinese-sundial':{
      disk(0,0,-.08,.16,2.19,0xc69987,2.19,40);
      const c=[0,1.1,0],p=s=>[0,1.1+.64*s,.768*s];
      beam(p(-.18),p(.18),1.39,0xc78b7c,1.39,48);
      beam(p(-1.67),p(1.67),.047,0x605748,.047,10);
      for(let i=0;i<24;i++){
        const t=i*PI/12;
        for(const s of [-1,1]){
          const edge=r=>[r*cos(t),1.1+.119*s+.768*r*sin(t),.142*s-.64*r*sin(t)];
          beam(edge(1.16),edge(1.36),.012,0x865f54,.012,4);
        }
      }
      post(0,0,2.19,.08);contact(0,0,2.8,1.94,2.22);
      break;
    }
    case 'denver-legend':{
      frame(0,0,2.26);
      foot(0,0,.48,.29,stone);
      disk(0,0,.27,3.67,.34,0x876947,.28,8);
      disk(0,0,3.91,.19,1.07,0x35625d,1.19,18);
      for(let j=0;j<2;j++){
        frame(0,0,2.26+j*PI/2);
        grid(24,1,(t,v)=>[(.75+.26*v)*cos(t*PI),4.17+(.95+.26*v)*sin(t*PI),0],0x1e4247);
        for(let k=0;k<=6;k++)bar([0,4.11,0],[.99*cos(k*PI/6),4.17+1.14*sin(k*PI/6),0],.085,.09,iron);
      }
      disk(0,0,4.05,2.15,.098,0xa78652,.031,9);post(0,0,.4,4.05);
      break;
    }
    case 'denver-empathy':{
      frame(0,0,.93);
      block(0,1.48,0,1.14,3.08,.56,0xd1c8b8);
      block(-.39,1.66,-.1,.47,3.44,.68,0xaaa391);
      plate([[-.48,.83],[.62,.62],[.62,2.94],[-.48,2.74]],.32,.13,0xeee4d2,stone);
      plate([[-.52,.08],[.22,.08],[.22,.66],[-.52,.8]],.39,.17,0xb6ac9c);
      block(.46,.27,.37,.29,.54,.34,stone);
      // Keep the projecting step low and the recessed sides clear.
      contact(0,0,1.14,.56,3.02);
      contact(-.39,-.1,.47,.68,3.38);
      contact(.07,.32,1.1,.13,2.94,0,.62);
      contact(-.15,.39,.74,.17,.8,0,.08);
      contact(.46,.37,.29,.34,.54);
      break;
    }
    case 'denver-camino':{
      frame(0,0,-1.4);
      block(0,.06,0,2.3,.21,1.27,stone);
      for(const j of [-1,1]){
        plate([[j*.55,.15],[j*1.01,.15],[j*.92,3.9],[j*.69,3.83],[j*.52,2.14]],0,.69,0xe0d7bd,stone);
        contact(j*.79,0,.56,.72,3.9);
      }
      for(let i=0;i<3;i++){
        const w=.4-.116*i;
        block(.06*i,.68+i*1.11,0,2*w,1.11,.28,steel);
        block(.06*i,.68+i*1.11,.144,w*.34,1.11,.021,0x798285);
      }
      contact(0,0,1.1,.55,3.42);
      break;
    }
    case 'denver-aegis':{
      frame(0,0,1.47);
      const wing=(t,s)=>[-4+8*t,.27+5.33*(2*t-t*t),s*(.28+.58*sin(PI*t))];
      for(const j of [-1,1]){
        foot(-4,j*.28,.19,.35,steel);
        for(let i=0;i<18;i++)bar(wing(i/18,j),wing((i+1)/18,j),.17,.15,steel);
        beam([2,grade(2,j*1.4),1.4*j],wing(.65,j),.076,steel);
        beam([2,0,1.4*j],wing(.87,j),.054,steel);
        post(2,j*1.4,.22,5.25);
      }
      for(let i=0;i<=18;i++)beam(wing(i/18,-1),wing(i/18,1),.053,steel,.053,7);
      contact(-3.42,0,1.56,1.36,2.56);
      break;
    }
    case 'denver-city-of-dreams':{
      foot(0,0,.48,.31,iron);
      disk(0,0,.29,5.95,.33,rust,.26,12);
      for(let i=0;i<10;i++){
        const t=i*2.4,r=i===9?0:1.7,h=4.38+i*.24,u=r*cos(t),v=r*sin(t);
        beam([0,h-.53,0],[u,h,v],.12,iron);
        for(let k=0;k<2;k++)disk(u,v,h+.63*k,.26,.86,rust,.86,18);
        for(let j=0;j<14;j++){
          const a=tau*j/14;
          block(u+.8*sin(a),h+.44,v+.8*cos(a),.23,.42,.09,0x9f5227,a);
        }
      }
      post(0,0,.36,5);
      break;
    }
    case 'denver-woven-light':{
      frame(0,0,2.82);
      for(const [n,r,h,y] of [[108,4,3.06,0],[52,1.84,2.54,3.06]]){
        for(let i=0;i<n;i++){
          const t=i*tau/n,u=r*sin(t),v=r*cos(t);
          if(!y&&Math.abs(sin(t))<.27)continue;
          const l=y||grade(u,v)-.06;
          block(u,(h+y+l)/2,v,.151,y+h-l,.103,i%8?0xa88560:[0x659c98,0xc09553,0x7e89b4][i%3],t+.25);
          if(!y)contact(u,v,.26,.19,h,t);
        }
        for(const b of [y+.22,y+h-.08])grid(n,1,(t,v)=>[r*sin(t*tau),b+v*.075,r*cos(t*tau)],0x67452c);
      }
      for(let i=0;i<8;i++)bar([0,3,0],[4*sin(i*PI/4),3,4*cos(i*PI/4)],.105,.11,0x8f704c);
      break;
    }
    case 'denver-infinite-span':{
      frame(0,0,.87);
      for(const j of [-1,1]){
        foot(4.7*j,0,.22,.21,steel);
        beam([4.7*j,.14,0],[5.58*j,5.1,0],.149,steel,.083,9);
        for(const k of [-1,1])beam([5.58*j,5.06,0],[0,4.18,k*1.6],.014,steel,.014,5);
        beam([5.58*j,5.06,0],[1.78*j,4.18,0],.018,steel);
        contact(5.12*j,0,1.18,.35,5.1);
      }
      for(let i=0;i<4;i++){
        const edge=j=>[1.78*cos(j*PI/2),4.18,1.6*sin(j*PI/2)];
        face([edge(i),edge(i+1),[0,3.72,0]],i%2?0x829ca9:0xd2e1eb);
        face([edge(i+1),edge(i),[0,4.39,0]],steel);
      }
      break;
    }
    case 'denver-rondure':{
      grid(64,32,(u,v)=>{
        const a=tau*u,b=PI*v;
        const r=1.13+.029*sin(27*a+sin(b*8))+.012*cos(19*a-14*b);
        return [r*cos(a)*sin(b),1.1303*(1-cos(b)),r*sin(a)*sin(b)];
      },0x504337);
      for(let j=0;j<29;j++){
        const a=j*tau/29;
        tube(Array.from({length:9},(_,i)=>{
          const b=.26+.32*i,t=a+.039*sin(i*4+j);
          return [1.152*cos(t)*sin(b),1.13*(1-cos(b)),1.152*sin(t)*sin(b)];
        }),.017,j%2?0x796550:0x392f29,false,5,10);
      }
      post(0,0,1.11,2.26);
      break;
    }
    case 'denver-que-viva-paco':{
      frame(0,0,-.74);
      foot(0,0,.56,.14,iron);
      for(const [x,y,z,a,b,c] of [[0,.84,0,.63,.12,0x1258bb],[.28,2.12,.03,0,.08,0xeee9d9],[-.18,3.44,-.02,-.41,-.38,red]]){
        const p=t=>[x+t*a,y+t*b,z+t*sqrt(1-a*a-b*b)];
        beam(p(-.083),p(.083),.762,c,.762,36);
        beam(p(-.092),p(.092),.249,0xffca14,.249,22);
        beam(p(-.098),p(.098),.027,iron);
      }
      bar([-.48,.49,.29],[.36,2.17,-.11],.16,.15,0x228556);
      contact(0,0,1.74,1.01,4.2);
      break;
    }
    case 'denver-light-chamber':{
      for(let i=0;i<24;i++){
        const a=tau*i/24,pt=(r,h)=>[r*cos(a),h,r*sin(a)];
        // Seat each tilted tube rim below the sloping plaza.
        const toe=(r,depth)=>pt(r,grade(r*cos(a),r*sin(a))-depth);
        tube([toe(1.02,.02),pt(1.76,4),pt(1.48,6.6),pt(.46,8.95)],.041,steel,false,5,11);
        if(i%6===0)tube([toe(2.27,.045),pt(3,3.5),pt(4.46,5.6),pt(5,5.85)],.11,steel,false,6,10);
      }
      for(let i=0;i<14;i++){
        const y=i*.59,r=1.1+.67*sin(y*.41);
        grid(26,1,(u,v)=>{
          const x=r*cos(u*tau),z=r*sin(u*tau);
          return [x,(i?y:grade(x,z))+v*.051,z];
        },iron);
      }
      for(let j=0;j<4;j++)for(let k=0;k<11;k++)grid(12,1,(t,v)=>{
        const a=(t+j)*PI/2,r=2.3+k*.108;
        // Ease the grade out over the first three bands to keep them apart.
        const x=r*cos(a),z=r*sin(a),rise=k*(.46-.21*sin(t*PI));
        return [x,rise+.11*v+(k<3?(1-k/3)*grade(x,z):0),z];
      },steel);
      post(0,0,2.96,5);
      break;
    }
    case 'denver-promenade':{
      frame(0,0,2.41);
      for(const j of [-1,1]){
        const u=.42*j,h=j===1?3.44:3.26;
        const r=t=>.041+.341*sin(PI*t)**1.56+.009*sin(247*t);
        const bronze=j===1?0xad874f:0x977547,base=grade(u,0);
        const rim=(a,t)=>[u+r(t)*cos(tau*a),t*h+base*(1-t),r(t)*.69*sin(tau*a)];
        grid(14,84,rim,bronze);
        // Close the casting at both ends using the exact elliptical edge.
        const cap=t=>Array.from({length:14},(_,i)=>rim(i/14,t));
        face(cap(0),bronze);
        face(cap(1).reverse(),bronze);
        for(let i=1;i<32;i++)disk(u,0,h*i/32,.009,r(i/32)*.72,0x785633,r(i/32)*.72,9);
        post(u,0,.38,h);
      }
      break;
    }
    case 'denver-upper-main-street-clothesline':{
      frame(0,0,1.45);
      for(const j of [-1,1]){
        foot(j*3.8,0,.27,.16,iron);
        tube([[j*3.8,0,0],[j*4,2.4,0],[j*3.7,4.79,0]],.068,steel,false,8,14);
        post(j*3.8,0,.23,4.8);
      }
      tube([[-3.7,4.58,0],[0,3.65,0],[3.7,4.58,0]],.018,iron);
      for(let j=0;j<6;j++){
        const x=j*1.08-2.7,y=3.65+.068*x*x,c=[red,0xe3b234,0x2c63b3,0x42a354,0xf05036,0xedb620][j];
        beam([x,y,-.11],[x,y,.11],.094,steel);
        for(let i=0;i<7;i++){
          const a=tau*i/7+j;
          const p=(t,r,z)=>[x+r*cos(t),y+r*sin(t),z];
          face([p(a,.06,0),p(a+.24,.54,.12),p(a+.84,.48,-.1),p(a+.39,.09,0)],c);
        }
      }
      break;
    }
    case 'denver-hogback':{
      frame(0,0,-.21);
      for(const j of [-1,1]){
        let a=1.68;
        for(const [i,h] of (j===1?[3.16,2.29,2.64,1.61,1.34]:[2.73,2.26,1.84,1.46,1.19]).entries()){
          const b=a+.85+.23*sin(i*8),z=.18*cos(i*7),y=grade(a*j,z)-.14;
          plate([[a*j,y],[b*j,y],[b*j,h-.31],[(a+.22)*j,h],[a*j,h-.12]],z,.38,i%2?0xb98465:0xc99772,0x955f48);
          contact(j*(a+b)/2,z,b-a,.43,h);
          a=b+.035;
        }
      }
      break;
    }
    case 'denver-the-denver':{
      frame(0,0,-2.69);
      for(const j of [-1,1]){
        const a=j*.76,h=j<0?3.18:2.73;
        foot(a,0,.135,h-.31,iron);
        for(let k=0;k<6;k++){
          const y=.52+k*.32,t=k*1.7;
          beam([a,y,0],[a+.32*cos(t),y+.16,.26*sin(t)],.08,0x745036,.13,8);
          disk(a,0,y,.052,.181,0x584833,.18,9);
        }
        disk(a,0,h-.35,.35,.04,steel,.04,7);
        if(j<0)for(let k=0;k<4;k++){
          const t=k*PI/2,x=a+.34*cos(t),z=.34*sin(t);
          beam([a,h-.14,0],[x,h-.14,z],.02,iron);
          oval(x,h-.14,z,.13,.095,.11,iron);
        }else tube([[a,h,0],[a+.17,h+.24,0],[a,h+.41,0],[a-.14,h+.27,0]],.057,iron);
        post(a,0,.37,h);
      }
      break;
    }
    case 'denver-villa-park-gateway':{
      frame(0,0,-.74);
      const c=0x203e86;
      block(0,.31,0,2.66,.72,.72,0xb77461);
      for(const x of [-1.23,1.23])block(x,1.21,0,.074,1.27,.081,c);
      for(const y of [.72,1.12,1.29,1.78])block(0,y,0,2.5,.065,.057,c);
      for(let i=-4;i<=4;i++){
        const x=i*.255,y=2.12-.26*x*x;
        for(let j=0;j<7;j++)oval(x+.1*sin(j*.898),y+.098*cos(j*.898),0,.039,.058,.026,c,-j*.898,0,6);
        bar([x,1.78,0],[x,y,0],.037,.05,c);
      }
      for(let j=0;j<6;j++){
        const x=j*.39-.99;
        plate([[x-.17,.86],[x+.17,.86],[x+.17,.99],[x,1.1],[x-.17,.99]],0,.05,c);
      }
      const letters={V:'101101101101010',I:'111010010010111',L:'100100100100111',A:'010101111101101',P:'110101110100100',R:'110101110101101',K:'101101110101101'};
      [...'VILLA PARK'].forEach((l,j)=>[...(letters[l]||'')].forEach((v,k)=>{if(v==='1')block(-1.14+j*.236+k%3*.066,1.7-.085*Math.floor(k/3),0,.069,.089,.057,c)}));
      contact(0,0,2.66,.73,2.26);
      break;
    }
    case 'denver-first-rose':{
      frame(0,0,-1.81);
      for(let i=0;i<4;i++){
        const u=(i-1.5)*.82,z=i%2*.32;
        for(const a of [u-.39,u+.39])foot(a,z,.032,2.43,steel);
        block(u,1.41,z,.74,1.78,.047,[0x5174ba,0x559eb3,0x5670a2,0x7592bd][i]);
        for(let k=0;k<14;k++){
          const a=k*tau/14;
          if(i===0)bar([u,.74,z+.04],[u+.35*cos(a/2),1.84+.29*sin(a/2),z+.04],.046,.049,k%2?red:0xe57570);
          if(i===1)block(u,1+.055*k,z+.04,.67,.042,.03,k%2?0x23518b:0x55c6cc,0,.09*sin(k));
          if(i===2&&k<5)plate([[u,1.5],[u+.33*sin(k*tau/5),1.5+.46*cos(k*tau/5)],[u+.18*sin((k+.5)*tau/5),1.5+.19*cos((k+.5)*tau/5)]],z+.04,.03,stone);
          if(i===3)oval(u+.29*sin(a)**3,1.46+.28*cos(a)-.12*cos(2*a),z+.04,.068,.068,.03,red,0,0,6);
        }
      }
      block(0,.47,.8,2.26,.09,.54,steel);
      for(const u of [-.86,.86])foot(u,.8,.062,.46,iron);
      contact(0,.5,3.29,1.15,2.39);
      break;
    }
    case 'denver-i-see-what-you-mean':{
      frame(0,0,-.78);
      const blue=0x17559b;
      function hide(rows){
        const ring=([y,z,w,d],i)=>Array.from({length:13},(_,j)=>{
          const a=(j+.36*(i%2))*tau/13;
          return [w*sin(a),y+.048*cos(a*3+i),z+d*cos(a)];
        });
        const rings=rows.map(ring);
        rings.slice(1).forEach((row,i)=>row.forEach((p,j)=>{
          const k=(j+1)%13,q=rings[i];
          face([q[j],row[k],p],blue);face([row[k],q[j],q[k]],0x18589e);
        }));
      }
      hide([[1.9,-.49,.83,1.1],[3.45,-.54,1.78,1.8],[4.98,-.74,1.98,2.13],[6.5,-.59,1.72,1.72],[8.3,.13,1.86,1.78],[9.39,.86,1.77,1.77],[10.27,1.7,1.52,1.65],[11.43,2.14,1.26,1.1],[11.93,2.2,.1,.13]]);
      for(const j of [-1,1]){
        const y=grade(j,-.81);
        // One angular ankle and foot, widening towards the glass at ground level.
        const footRing=([h,b,w,d],i)=>Array.from({length:10},(_,k)=>{
          const t=(k+.32*(i%2))*tau/10;
          return [j+w*sin(t),y+h,b+d*cos(t)];
        });
        const paw=[[-.08,-.53,.83,1.29],[.33,-.51,.84,1.28],
          [.89,-.78,.72,.96],[1.85,-.99,.78,.91],[3.32,-1,.92,1.04]].map(footRing);
        face(paw[0].slice().reverse(),blue);
        paw.slice(1).forEach((row,i)=>row.forEach((p,k)=>{
          const n=(k+1)%row.length,lower=paw[i];
          face([lower[k],lower[n],p],blue);
          face([p,lower[n],row[n]],0x195ca2);
        }));
        oval(j*.98,3.02,-1.25,.93,1.96,1.11,blue,0,-.27,10);
        tube([[j*1.25,9,.43],[j*1.85,8.26,2.22],[j*1.79,9.2,3.68]],.65,blue,false,9,10);
        oval(j*1.77,9.54,3.91,.56,.95,.39,blue,j*.16,.16,9);
        oval(j*.97,11.64,1.92,.38,.54,.31,blue,-j*.46,0,8);
        oval(j*.78,10.95,3.14,.14,.11,.09,0x14376c);
        contact(j,-.58,1.74,2.7,4.6);
      }
      beam([0,10.71,2.59],[0,10.49,4.19],.92,blue,.54,9);
      oval(0,10.58,4.18,.51,.31,.17,0x15437b);
      contact(0,-.6,3.65,3.67,9.56,0,2.28);
      break;
    }
    case 'denver-sun-spot':{
      frame(0,0,.25);
      const silver=0x94a4ae;
      oval(-.32,2.84,0,1.44,2.7,1.12,silver,-.53,0,16);
      oval(-1.46,1.41,0,1.55,1.39,1.24,silver);
      beam([.48,3.44,0],[.88,6.14,0],1.04,silver,.81,14);
      oval(1.11,6.16,0,1.13,.97,.94,silver);
      beam([1.39,6.34,0],[2.89,6.69,0],.538,steel,.286,12);
      beam([1.49,5.85,0],[2.67,6.08,0],.44,silver,.182,12);
      beam([1.63,6.01,0],[2.63,6.286,0],.435,0x293845,.103,10);
      oval(2.89,6.74,0,.221,.22,.326,0x586671);
      // Hang small reflective plates tangent to the skin, on both flanks.
      function tag(x,y,z,a,i){
        const dx=.072*cos(a),dz=-.072*sin(a);
        face([[x-dx,y,z-dz],[x,y-.102,z],[x+dx,y,z+dz],[x,y+.068,z]],
          [0xd7dfe2,0x697781,0xbac6ce,0xf1f3ef,0x83939e][i%5]);
      }
      for(let i=0;i<17;i++){
        const a=i*tau/17;
        const x=.894+.899*cos(a),z=.892*sin(a),y=5.19-.143*cos(a);
        const p=(u,v)=>[x+u*sin(a),y+v,z-u*cos(a)];
        face([p(-.065,0),p(0,.079),p(.065,0),p(.061,-.108),p(0,-.148),p(-.061,-.108)],i%2?0xdbe3ed:0x687c88);
      }
      for(const j of [-1,1]){
        const y=grade(1.53,j*.64);
        // Exposed concrete beneath each planted forepaw, within its contact.
        block(1.57,y-.13,j*.68,1.1,.32,.7,0x999891);
        block(1.57,y+.045,j*.68,1.11,.05,.71,0xc2bfb5);
        beam([.69,3.58,j*.62],[1.5,y+.29,j*.68],.48,steel,.245,10);
        oval(1.67,y+.29,j*.68,.46,.25,.34,steel);
        oval(-1.13,1.04,j*.74,1.24,.95,.72,silver,.47);
        oval(-.47,.26,j*.94,1.26,.33,.39,steel);
        beam([.55,6.56,j*.51],[.35,7.36,j*.72],.41,silver,.23,7);
        beam([.35,7.36,j*.72],[.33,7.6,j*.76],.23,steel,.083,7);
        oval(1.81,6.57,j*.637,.148,.11,.093,iron);
        oval(1.84,6.61,j*.717,.037,.028,.025,steel,0,0,6);
        for(let row=0;row<6;row++){
          const t=.16+.116*row;
          for(let n=0;n<9;n++){
            const a=.21+n*.335+.08*(row%2),r=1.06-.23*t;
            const x=.48+.4*t+.989*r*cos(a),y=3.44+2.7*t-.147*r*cos(a),z=j*r*sin(a);
            tag(x,y,z,Math.atan2(cos(a),j*sin(a)),n+row*2);
          }
        }
        contact(1.57,j*.68,1.11,.71,3.6);
      }
      tube([[-2.1,1,0],[-2.84,.85,.48],[-3.21,1.25,.58],[-3.18,1.93,.49],[-3.03,2.24,.4]],.19,steel);
      for(let i=0;i<390;i++){
        const v=1-2*i/390,a=i*2.4,r=sqrt(1-v*v),u=1.45*cos(a)*r;
        const x=-.32+cos(.53)*u+2.72*sin(.53)*v,y=2.84-sin(.53)*u+2.72*cos(.53)*v,z=1.14*r*sin(a);
        tag(x,y,z,Math.atan2(cos(.53)*r*cos(a)/1.44+sin(.53)*v/2.7,r*sin(a)/1.12),i);
      }
      contact(-1.26,0,3.55,2.66,3.96);
      break;
    }
    case 'denver-family-pillar':{
      const orange=0xee7e21,blue=0x25498a,gold=0xefbe3b;
      foot(0,0,.69,.23,gold);
      disk(0,0,.2,2.64,.47,orange,.45,12);
      block(0,2.95,0,1.21,.23,1.21,gold,.1);
      disk(0,0,3.08,.28,.48,blue,.57,8);
      block(0,3.43,0,1.6,.18,1.04,red,-.15,.07);
      for(const j of [-1,1]){
        bar([j*.38,3.5,0],[j*.53,4.34,0],.41,.42,j>0?orange:blue);
        bar([j*.53,4.34,0],[j*.21,4.94,0],.39,.39,blue);
        tube([[j*.3,5.29,0],[j*.84,5.57,0],[j*.72,6.31,0]],.135,red,false,7,7);
        beam([j*.72,6.3,0],[j*.23,6.7,0],.151,gold,.108,7);
        bar([j*.65,6.29,.06],[j*.18,6.85,0],.22,.23,orange);
        bar([j*.21,7.27,0],[j*.76,6.66,.01],.16,.17,red);
        beam([0,8.15,0],[j*.56,8.37,0],.079,iron,.052,6);
        for(let k=0;k<5;k++)block(j*(.4+k*.036),3.64+k*.14,0,.436,.027,.451,stone);
      }
      disk(0,0,4.79,.66,.29,blue,.51,7);
      oval(0,5.71,0,.28,.34,.28,gold);
      disk(0,0,6.72,.59,.21,red,.39,6);
      oval(0,7.56,0,.21,.25,.21,orange);
      disk(0,0,7.79,.45,.22,orange,.105,6);
      oval(0,8.38,0,.137,.1544,.13,gold);
      post(0,0,.67,8.53);
      break;
    }
    case 'denver-la-veleta-the-weathervane':{
      frame(0,0,-.93);
      foot(0,0,.94,.38,stone);
      const inks=[0x886546,0x758385,0xcc7041,0xb8aa85,0x45576c,0x667b69,0x375048];
      for(let i=0;i<7;i++){
        const y=.38+i*1.6,c=inks[i];
        disk(0,0,y,1.62,.77,c,.81,9);
        for(let k=0;k<15;k++)for(let n=0;n<5;n++){
          const a=(k+.5*(n%2))*tau/15;
          block(.779*sin(a),y+.16+n*.3,.779*cos(a),.303,.277,.033,((n+k*3+i)%7)?c:stone,a);
        }
        const r=i===4?.31:.14;
        for(const j of [-1,1]){
          beam([j*.36,y+.96,.63],[j*.36,y+.96,.86],r+.061,i===4?0xdd9a34:stone,r+.04,10);
          oval(j*.36,y+.96,.87,r*.63,r*.69,.051,iron,0,0,7);
          if(i===1||i===2)beam([j*.52,y+1.31,.42],[j*.72,y+1.92,.46],.22,c,.014,5);
        }
        beam([0,y+.61,.61],[0,y+.43,i===2?1.48:1.13],i===4?.16:.41,i===4?0xe9b534:stone,i===4?0:.17,7);
        if(i!==4)oval(0,y+.48,i===2?1.47:1.12,.18,.12,.12,iron,0,0,7);
      }
      disk(0,0,11.58,.32,.79,inks[6],.42,9);
      post(0,0,1,11.9);
      break;
    }
    case 'denver-petros':{
      frame(0,0,-2.32);
      const gold=0xeab44e,teal=0x3c9385,plum=0x783753;
      for(let i=-2;i<=2;i++){
        const a=i*2.16,y=grade(a,0),c=[plum,iron,0xc77946,teal,0x98533e][i+2];
        for(const j of [-1,1])block(a+j*.13,.69+y,0,.145,.53,.105,i===0?gold:c);
        if(!i){
          plate([[-.43,1.51+y],[0,.79+y],[.43,1.51+y]],0,.11,c);
          for(let k=-4;k<=4;k++)block(.092*k,1.55+y+(.46-.096*Math.abs(k))/2,0,.094,.46-.096*Math.abs(k),.11,k%2?teal:plum);
          plate([[0,1.82+y],[.21,2.13+y],[0,2.45+y],[-.21,2.13+y]],0,.1,teal);
          beam([0,1.24+y,0],[0,1.24+y,.085],.111,steel);
        }else{
          for(let k=0;k<6;k++)block(a,.99+y+.176*k,0,.48+.07*cos(k+i),.18,.118,k%2?c:gold);
          for(const j of [-1,1]){
            const high=i<0||(i===2&&j===1);
            bar([a+j*.21,1.81+y,0],[a+j*(high?.58:.36),y+(high?2.09:1.13),0],.131,.12,high?teal:plum);
          }
          block(a,2.14+y,0,i===-2?.61:.34,.31,.13,i%2?gold:teal,0,i===2?.71:0);
          for(const j of [-1,1])block(a+j*.074,2.16+y,.071,.047,.064,.022,iron);
        }
        contact(a,0,1.12,.17,2.48+y);
      }
      break;
    }
    case 'denver-the-yearling':{
      frame(0,0,.26);
      const paint=0xb71c27,brown=0x552f27,cream=0xe8ddca;
      for(const u of [-1.33,1.33])for(const v of [-1.35,1.35]){
        const y=grade(u,v)-.09,h=v<0?6.4008:3.47;
        block(u,(y+h)/2,v,.388,h-y,.37,paint);contact(u,v,.39,.38,h);
      }
      block(0,3.54,0,3.048,.32,3.06,paint);
      for(const j of [-1,1]){
        block(0,3.21,1.32*j,2.71,.46,.18,paint);
        block(j*1.31,3.21,0,.19,.46,2.69,paint);
      }
      contact(0,0,3.05,3.06,3.7,0,2.98);
      block(0,5.69,-1.35,2.84,.65,.32,paint);
      block(0,6.29,-1.35,2.84,.2216,.32,paint);
      contact(0,-1.35,2.99,.36,6.4,0,5.36);
      oval(-.12,4.78,0,.81,.39,.33,cream);
      oval(-.63,4.81,0,.36,.39,.35,brown);
      oval(.41,4.78,0,.38,.4,.34,brown);
      beam([.37,4.78,0],[.79,5.25,0],.304,brown,.178,12);
      oval(.94,5.21,0,.312,.181,.156,brown,-.48);
      oval(1.17,5.05,0,.143,.108,.126,0x31231e);
      for(const j of [-1,1]){
        beam([.79,5.32,j*.084],[.76,5.529,j*.11],.059,brown,.008,6);
        oval(.965,5.245,j*.142,.028,.026,.019,iron,0,0,6);
        for(const k of [-1,1]){
          const a=k*.564-.061+j*.067,b=j*.156,u=a+(k<0?-.133:.013);
          beam([a,4.76,b],[u,4.22,b],k<0?.153:.101,brown,.057,8);
          beam([u,4.22,b],[a,3.78,b],.058,k===j?cream:brown,.046,8);
          oval(a+.025,3.755,b,.089,.061,.066,iron);
        }
      }
      for(let i=0;i<6;i++)tube([[-.88,4.98,0],[-1.05,4.58,i*.021],[-1.09+i*.027,3.88,i*.024]],.032,0x392525,false,5,8);
      break;
    }
    case 'denver-prairie-dogs-and-one-room-schoolhouse':{
      const bronze=0x74543b,dark=0x493829;
      function dog(u,v,h,a,reader){
        const y=grade(u,v);
        frame(u,v,a);
        const blob=(x,b,z,w,l,d,c,t=0)=>oval(h*x,y+h*b,h*z,h*w,h*l,h*d,c,0,t,9);
        blob(0,.34,0,.203,.34,.193,bronze,-.11);
        blob(0,.64,-.04,.144,.24,.142,bronze,.13);
        blob(0,.866,.012,.155,.134,.181,bronze,.18);
        blob(0,.88,.146,.105,.069,.082,dark);
        for(const j of [-1,1]){
          blob(.138*j,.89,.071,.022,.019,.021,iron);
          blob(.15*j,.864,-.048,.026,.055,.039,dark);
          blob(.126*j,.075,.062,.083,.079,.151,dark);
          beam([.118*h*j,y+.68*h,0],[.105*h*j,y+.55*h,.223*h],.059*h,bronze,.036*h,7);
          if(reader)block(.106*j,y+.556,.252,.217,.032,.231,dark,0,.19*j,-.17);
        }
        tube([[0,y+.23*h,-.11*h],[0,y+.067,-.26*h],[.18*h,y+.04,-.45*h]],.038,bronze);
        post(0,0,.21*h,h+y);
      }
      dog(-2.64,0,1.04,.48,true);
      dog(-.28,.03,.813,1.52,false);
      dog(.075,.03,.91,-1.52,false);
      dog(2.58,0,1.3716,-.32,false);
      const y=grade(-3.98,-.28);
      frame(-3.98,-.28,.1);
      block(0,y+.24,0,.6096,.48,.66,dark);
      for(const j of [-1,1]){
        bar([0,y+.73,0],[j*.358,y+.48,0],.04,.76,bronze);
        plate([[-.305,y+.47],[0,y+.72],[.305,y+.47]],.33*j,.033,dark);
      }
      block(.19,y+.677,0,.073,.27,.076,bronze);
      block(0,y+.16,.344,.151,.32,.02,iron);
      contact(0,0,.67,.74,y+.81);
      break;
    }
    case 'denver-colorado-miner':{
      const c=0x464b49,d=0x303636;
      block(0,.31,0,1.94,.8,1.31,stone);
      block(0,.46,.666,.42,.26,.025,d);
      grid(30,1,(t,v)=>[1.12*sin((t-.5)*2.29),.69+v*(2.14+.16*cos(t*16)+.13*cos(t*32)),-.65*cos((t-.5)*2.29)],d);
      oval(-.07,1.11,-.04,.57,.58,.43,c);
      oval(-.08,1.67,-.04,.31,.42,.23,c,-.15,.14);
      portrait(-.14,2.12,.07,.16,c,d,.37,.09);
      oval(-.16,2.24,.06,.21,.091,.205,d,-.11);
      oval(-.088,2.055,.216,.083,.026,.038,d);
      for(const j of [-1,1]){
        const knee=[.31*j,1.55+j*.051,.46],ankle=[.37*j,1.02,.51-j*.079];
        beam([j*.133,1.43,0],knee,.153,c,.13,9);
        beam(knee,ankle,.122,c,.085,9);
        oval(ankle[0],.956,ankle[2]+.072,.101,.093,.178,d);
        for(let k=0;k<4;k++)oval(.33*j,1.28+.051*k,.47,.13,.04,.119,c,.17*j);
      }
      tube([[-.28,1.95,.02],[-.37,1.69,.27],[-.129,1.52,.55]],.079,c);
      tube([[.116,1.98,0],[.414,1.89,.14],[.314,1.736,.4]],.084,c);
      fingers([.314,1.736,.4],[.313,1.69,.51],.069,c);
      fingers([-.129,1.52,.55],[-.095,1.465,.62],.073,c);
      beam([-.109,.73,.63],[-.09,1.56,.63],.036,d);
      tube([[-.44,.713,.62],[-.105,.78,.63],[.16,.714,.64]],.031,d);
      contact(0,0,1.96,1.41,2.28);
      break;
    }
    case 'denver-taking-the-heat':{
      const c=0x63655a,d=0x353c37;
      foot(0,0,.91,.16,stone);
      block(0,.20,0,1.07,.14,.97,d);
      // Four courses of hose, a coupling and the dark bore of the nozzle.
      for(let i=0;i<4;i++)disk(.153,.19,.27+i*.048,.047,.236,i%2?c:d,.235,18);
      beam([.34,.362,.22],[.267,.317,.486],.064,c,.061,10);
      beam([.267,.317,.486],[.203,.286,.549],.074,d,.074,12);
      beam([.203,.286,.549],[.057,.218,.713],.064,c,.032,12);
      beam([.058,.219,.712],[.052,.216,.719],.024,0x242726,.024,10);
      for(const j of [-1,1]){
        const a=j*.143,k=[a,.84,j>0?.293:.031],y=j>0?.46:.27;
        beam([a,1.19,0],k,.145,c,.135,9);
        beam(k,[a,y+.105,.061],.145,c,.102,9);
        oval(a,y+.087,.17,.116,.103,.215,d);
        for(let i=0;i<4;i++)oval(a,y+.19+.042*i,.107,.137,.042,.127,d,.15*sin(i*2));
        bar([a,1.13,.161],[a*1.2,1.77,.1],.05,.052,d);
      }
      oval(0,1.46,0,.27,.408,.18,c);
      disk(0,0,1.15,.082,.234,d,.21,12);
      portrait(-.024,1.939,.06,.148,c,d,-.22,.24,6);
      oval(-.059,1.84,.194,.082,.023,.031,d);
      tube([[.23,1.67,0],[.33,1.47,.07],[.026,1.49,.198]],.085,c);
      tube([[-.21,1.67,.02],[-.317,1.4,.18],[-.253,1.19,.323]],.074,c);
      fingers([.026,1.49,.198],[-.055,1.48,.196],.059,c);
      fingers([-.253,1.19,.323],[-.215,1.131,.355],.059,c);
      oval(-.237,1.08,.36,.205,.041,.209,d);
      oval(-.237,1.02,.36,.154,.126,.16,c);
      for(let i=0;i<5;i++)oval(.235+i*.03,1.23,.164+.056*sin(i*3),.058,.342,.068,i%2?d:c,.09*i);
      oval(-.32,.548,.47,.149,.301,.127,d);
      oval(-.33,.831,.48,.139,.131,.13,c);
      oval(-.33,.79,.598,.084,.064,.092,d);
      for(const j of [-1,1]){
        oval(-.33+j*.113,.836,.514,.054,.107,.05,d,.28*j);
        beam([-.31+j*.073,.624,.53],[-.31+j*.072,.28,.626],.041,c);
      }
      for(let j=0;j<4;j++)block(-.32,.685,.622,.107,.039,.017,0xa39c7a,0,j*PI/2);
      contact(0,.12,1.08,1.24,1.85);
      break;
    }
    case 'denver-pinhorn-statue-and-fountain':{
      frame(0,0,-2.03);
      const c=0x455651,d=0x273e3a;
      block(0,.047,0,.82,.164,.79,stone);
      block(0,.629,0,.61,1.016,.61,0xa69586);
      block(0,.79,.313,.34,.41,.021,0x695345);
      disk(-.476,0,.802,.109,.101,c,.246,22);
      disk(-.476,0,.91,.015,.226,d,.229,20);
      tube([[-.27,.75,0],[-.46,.749,0],[-.47,.957,0]],.034,c);
      oval(.073,1.268,.051,.182,.157,.182,c);
      oval(.018,1.462,.086,.164,.243,.143,c,.57,.41);
      portrait(-.114,1.711,.205,.128,c,d,-.86,.44,11);
      tube([[.086,1.254,.114],[.193,1.237,.347],[.127,.974,.393]],.082,c);
      tube([[.058,1.237,.128],[-.173,1.398,.291],[-.255,1.15,.317]],.074,c);
      for(const j of [-1,1]){
        const p=[-.185+j*.064,1.421,.317];
        tube([[j*.096,1.559,.12],[j*.184,1.477,.227],p],.052,c);
        fingers(p,[-.211+j*.054,1.381,.366],.043,c);
      }
      contact(-.064,0,1.22,.851,1.87);
      break;
    }
    case 'denver-childrens-fountain':{
      const c=0xe3dbcb,d=0xc4b9a5;
      disk(0,0,-.11,.31,1.46,d,1.42,34);
      grid(42,6,(t,v)=>[(1.33+.104*sin(v*PI))*cos(t*tau),.17+.32*v,(1.33+.104*sin(v*PI))*sin(t*tau)],c);
      grid(42,1,(t,v)=>[(1.33-.19*v)*cos(t*tau),.49-.03*v,(1.33-.19*v)*sin(t*tau)],c);
      grid(42,1,(t,v)=>[(1.14-.12*v)*cos(t*tau),.46-.26*v,(1.14-.12*v)*sin(t*tau)],d);
      oval(0,.863,-.67,.986,.817,.61,c);
      for(let i=-1;i<=1;i++){
        const x=i*.39,y=1.71-.094*i*i,z=-.427+.06*i;
        oval(x,y-.187,z-.215,.21,.17,.353,c,.15*i,.26);
        portrait(x,y+.08,z+.063,.151,c,d,-.42*i,.53,7);
        for(const j of [-1,1]){
          const a=x+.142*j;
          const p=[a,y-.427,z+.19];
          tube([[a,y-.126,z],[a+.034*j,y-.286,z+.147],p],.056,c);
          fingers(p,[a,y-.468,z+.239],.04,c);
        }
        const u=.296*i,v=.757-.089*i*i,patina=0x385345;
        oval(u,.255,v,.114,.083,.15,patina);
        oval(u,.314,v-.075,.111,.078,.091,patina);
        for(const j of [-1,1]){
          oval(u+j*.072,.367,v-.114,.035,.032,.029,iron,0,0,6);
          tube([[u,.25,v+.02],[u+.139*j,.24,v+.11],[u+.105*j,.24,v+.207]],.037,patina,false,5,6);
        }
      }
      post(0,0,1.46,.49);contact(0,-.66,1.96,1.14,1.96);
      break;
    }
    case 'denver-wynken-blynken-and-nod':{
      frame(0,0,-1.99);
      const c=0xe8decb,d=0xc8bda9;
      oval(0,.178,0,1.58,.304,.92,d);
      grid(42,7,(t,v)=>[1.46*cos(t*tau)*(.74+.26*v),.31+v*(.44+.26*cos(t*tau)**4+.16*cos(t*tau)),.65*sin(t*tau)*(.69+.31*v)],c);
      oval(0,.61,0,1.34,.187,.55,c);
      oval(1.12,.831,0,.42,.245,.45,c,.49);
      oval(.392,1.138,.02,.241,.425,.23,c,.12);
      portrait(.444,1.653,.014,.182,c,d,.68,.06,8);
      for(const j of [-1,1]){
        tube([[.4,.92,j*.124],[.82,1.008,j*.17],[1.067,.763,j*.2]],.122,c);
        tube([[.371,1.411,j*.159],[.55,1.181,j*.285],[.713,1.143,.39+j*.086]],.081,c);
        fingers([.713,1.143,.39+j*.086],[.729,1.112,.41+j*.086],.059,c);
      }
      beam([.976,.278,.816],[.643,1.423,.306],.038,d);
      oval(.94,.475,.748,.119,.276,.062,d,.26,-.37);
      beam([-.093,.679,0],[.076,1.658,0],.375,c,.177,12);
      for(let i=0;i<7;i++)bar([-.354+i*.085,.702,.217],[.021+i*.016,1.525,.17],.04,.055,d);
      portrait(.109,1.886,0,.176,c,d,.52,.051,12);
      for(const j of [-1,1])tube([[.157,1.64,j*.16],[.37,1.532,j*.24],[.558,1.491,.04*j]],.066,c);
      oval(-.78,.948,.06,.213,.271,.191,c,-.423);
      portrait(-.684,1.194,.161,.14,c,d,.34,.59,5);
      tube([[-.911,1.023,.193],[-.842,.982,.31],[-.634,1.075,.26]],.052,c);
      contact(0,0,2.98,1.55,1.062);contact(.14,0,1.26,.58,2.12);
      break;
    }
    case 'denver-broncho-buster':{
      frame(0,0,2.83);
      const c=0x534c40,d=0x302e28;
      block(0,.113,0,3.26,.41,1.88,stone);
      block(0,1.01,0,2.84,1.43,1.49,0xb6a894);
      block(0,1.742,0,3.13,.174,1.67,stone);
      oval(0,1.846,0,1.49,.103,.724,d);
      oval(-.137,3.173,0,1.195,.608,.48,c,-.26);
      oval(-.954,3.437,0,.612,.569,.54,c);
      oval(.615,2.969,0,.562,.631,.491,c);
      tube([[.745,3.107,0],[1.141,3.015,0],[1.314,2.543,0]],.359,c,false,11,9);
      oval(1.21,2.395,0,.263,.428,.241,c,-.43);
      oval(1.068,2.087,0,.195,.171,.203,d);
      for(let i=0;i<8;i++){
        tube([[-1.29,3.559,.05*i-.19],[-1.794,3.213,.08*i-.31],[-1.754+.06*i,2.757,.091*i-.36]],.067,d,false,5,8);
        beam([.53+i*.107,3.428-.027*i,0],[.454+i*.111,3.633-.042*i,.068*sin(i)],.097,d,.035,6);
      }
      for(const j of [-1,1]){
        const z=j*.31;
        beam([.635,2.877,z],[.48,2.338,z],.173,c,.104,9);
        beam([.48,2.338,z],[.721+j*.094,1.962,z],.103,c,.081,8);
        oval(.734+j*.094,1.954,z,.14,.094,.112,d);
        tube([[-.99,3.423,z],[-.82,3.02,z],[-1.384,2.87,z],[-1.553,3.13,z]],.142,c,false,8,10);
        oval(-1.568,3.154,z,.137,.141,.124,d);
        beam([1.35,2.715,z*.42],[1.563,2.686,z*.53],.072,c,.006,6);
        oval(1.265,2.475,j*.216,.051,.046,.025,d);
        tube([[-.11,4.034,0],[.752,3.603,j*.45],[1.298,2.477,j*.246],[1.058,2.128,j*.188]],.023,d);
        tube([[-.42,3.789,j*.19],[.016,3.624,j*.544],[.136,3.033,j*.652]],.144,c,false,8,10);
        oval(.204,3.023,j*.655,.234,.11,.103,d,.194);
        for(let k=0;k<7;k++)beam([-.067,3.589-k*.055,j*.62],[-.27,3.45-k*.056,j*.687],.019,c,.006,4);
      }
      oval(-.37,3.725,0,.561,.165,.541,d,-.216);
      oval(-.548,4.17,0,.312,.563,.317,c,.37);
      portrait(-.708,4.798,.041,.19,c,d,.926,.196);
      oval(-.732,5.008,.02,.524,.052,.421,d,.086);
      disk(-.744,0,5,.24,.257,c,.219,12);
      tube([[-.436,4.461,.218],[-.304,4.183,.387],[-.084,4.037,.045]],.092,c);
      tube([[-.661,4.448,-.237],[-1.009,4.54,-.442],[-1.409,4.766,-.594]],.103,c);
      fingers([-1.409,4.766,-.594],[-1.514,4.804,-.649],.079,c);
      fingers([-.084,4.037,.045],[.03,4.03,.044],.081,c);
      contact(0,0,3.26,1.88,1.85);contact(0,0,3.12,1.34,4.2,0,1.85);
      break;
    }
    default:return;
  }
  // Small carved features. Positions stay in each figure's own site frame.
  function portrait(a,y,b,r,c,hair,turn=0,nod=0,curls=0){
    const at=(u,v,w)=>[a+r*(u*cos(turn)+w*sin(turn)),y+r*(v-w*nod),b+r*(w*cos(turn)-u*sin(turn)+v*nod)];
    const dot=(u,v,w,l,h,d,ink)=>oval(...at(u,v,w),r*l,r*h,r*d,ink,0,nod,7);
    dot(0,0,0,.9,1.09,.91,c);
    dot(0,-.41,.28,.71,.67,.68,c);
    dot(0,.55,-.12,.96,.74,.96,hair);
    for(let i=0;i<curls;i++){
      const t=tau*i/curls;
      dot(.8*sin(t),.51+.14*cos(t*3),.78*cos(t),.24,.26,.24,hair);
    }
    for(const j of [-1,1]){
      dot(j*.86,-.12,0,.15,.27,.18,c);
      dot(j*.34,.015,.867,.172,.047,.039,hair);
      beam(at(.12*j,.18,.91),at(.6*j,.25,.72),r*.079,c,r*.048,5);
    }
    beam(at(0,.13,.84),at(0,-.27,1.08),r*.077,c,r*.145,6);
    dot(0,-.54,.926,.205,.041,.039,hair);
  }
  function fingers(p,q,r,c){
    const [x,y,z]=q;
    beam(p,q,r,c,.83*r,7);
    for(let i=0;i<4;i++){
      const u=x+(i-1.5)*.39*r;
      beam([u,y,z],[u,y-.86*r,z+.48*r],.22*r,c,.16*r,5);
    }
    beam(p,[x+.79*r,y+.11*r,z+.41*r],.36*r,c,.22*r,5);
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.61,metalness:.17
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
