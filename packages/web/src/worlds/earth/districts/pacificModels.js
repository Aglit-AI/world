import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Local metres. Static studies of moving parts, with inferred profiles and bearings.
// Distributed installations group their components around the municipal point.
export function pacific({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const {base,vertices,rgb,indices,frame,shape,contact,post,grid,face,block:B,oval:O,beam:L,disk:D,tube:C,hoop:H,path:P}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math, tau=2*PI, sides=[-1,1];
  const iron=0x30353c,steel=0xc2ced3,edge=0xe3ebea,ash=0x788992,rust=0x9c4829,
    bronze=0x574536,gold=0xd39642,patina=0x568579,red=0xd63823,blue=0x246289;
  const ring=(r,y,t,c)=>H(0,y,0,r,t,c,PI/2);
  function radial(n,fn){for(let i=0;i<n;i++)fn(i*tau/n,i)}
  function plate(points,z,d,c){
    const outline=new T.Shape(points.map(([a,b])=>new T.Vector2(a,b)));
    const g=new T.ExtrudeGeometry(outline,{depth:d,bevelEnabled:false});
    shape(g.translate(0,0,z-d/2),c);
  }
  // City Hall reliefs. Keep the wall approach open underneath each body.
  const copper=0xb86940;
  function legs(y,w,len){
    for(const s of sides)for(let j=-1;j<=1;j++){
      const a=[0,y+j*.07,0],b=[s*w,y+j*.125,.09],c=[s*len,y+j*.181,-.06];
      L(a,b,.013,copper);L(b,c,.009,bronze);O(...b,.018,.018,.018,gold,0,0,6);
    }
  }
  function feelers(y,w,h){
    for(const s of sides)C([[0,y,0],[s*w*.43,y+.06,.07],[s*w,y+h,.04]],.007,bronze);
  }
  // Copper reliefs on City Hall's white exterior. Include the local
  // mounting face so the relief remains attached even before infill loads.
  function support(){
    const white=0xeee7dc;
    B(0,1.97,-.357,.86,4.1,.39,white);
    B(0,.214,-.356,.95,.45,.51,0xb5aa99);
    B(0,.51,-.356,.91,.13,.45,0xd7cbb7);
    B(0,3.91,-.356,.97,.21,.51,white);
    for(const s of sides)L([s*.04,2.32,-.18],[s*.04,2.32,0],.016,bronze,.016,6);
    contact(0,-.357,.86,.39,4.02);
  }
  switch(id){
    case 'pacific-herd-instinct':{
      frame(0,0,3.142);
      for(let i=0;i<12;i++){
        frame((i%4-1.5)*2.36,Math.floor(i/4)*1.72-1.8,.45*sin(i*7));
        const t=.49*sin(i*5),y=.94+.15*cos(i),c=i%2?bronze:0x71543c;
        B(0,y,0,1.37,.08,.78,c,0,t);
        B(0,y-.06,0,1.2,.09,.67,bronze,0,t);
        for(const s of sides)for(const b of sides){
          const a=.53*s,f=a+.38*sin(i+b+s),v=.3*b;
          C([[a,y+a*sin(t)-.05,v],[a+.12,.45,v],[f,.14,v*1.2],[f-.05,.02,v*1.25]],.047,c,false,5,6);
          O(f-.05,.05,v*1.25,.066,.05,.06,c,0,0,7);
        }
        contact(0,0,1.48,.86,y+.25);
      }
      break;
    }
    case 'pacific-night-flight':{
      frame(0,0,1.571);
      // Bury the downhill rim while keeping the bronze seat level.
      D(0,0,-.02,.12,.38,bronze);
      for(const s of sides){
        const pts=[[.015,.1],[.28,.22],[.39,.94],[.32,1.42],[.17,1.79],[.05,1.83],[-.01,1.2],[.09,.91],[.01,.67]];
        plate(pts.map(([u,y])=>[u*s,y]),-.05,.41,bronze);
        for(let i=0;i<9;i++)O(s*(.1+.05*sin(i)),.31+.154*i,.16,.1,.165,.099,i%2?0x957d9f:0x675278,s*.28,0,6);
        for(let j=0;j<7;j++)O(s*(.19+.09*sin(j*.55)),.33+j*.19,-.04,.105,.22,.25,0x42362d,.16*s,0,7);
      }
      post(0,0,.39,1.83);
      break;
    }
    case 'pacific-big-chair':{
      frame(0,0,0.785);
      const c=0x75422e;
      B(0,1.25,0,1.83,.15,1.64,c);
      B(0,2.44,-.78,1.83,2.44,.13,c);
      for(const s of sides){
        B(s*.84,1.89,0,.15,.15,1.64,c);
        for(const t of sides)B(s*.84,.94,t*.73,.15,1.89,.16,c);
        B(s*.84,.52,0,.12,.13,1.52,c);
      }
      contact(0,0,1.83,1.7,3.66);
      break;
    }
    case 'pacific-relic':{
      frame(0,0,0);
      for(const s of sides){
        B(s*1.14,.51,0,.13,1.02,.3,iron);B(s*1.14,.06,0,.57,.12,.93,ash);
      }
      B(0,.99,0,3.67,.13,.45,iron);
      plate([[-1.83,1.05],[1.82,1.05],[1.75,1.91],[1.82,2.48],[.5,2.55],[-1.77,2.46]],0,.31,0x555254);
      plate([[.86,1.09],[.86,1.99],[-.75,1.99],[-.75,2.26],[-1.36,1.85],[-.75,1.44],[-.75,1.73],[.6,1.73],[.6,1.09]],.16,.014,0xdddaca);
      for(let i=0;i<24;i++)O(1.67*cos(i*7),1.28+.06*(i%18),-.16,.15,.09,.047,i%3?0x748142:0x485633,0,0,6);
      contact(0,0,3.67,.65,2.55);
      break;
    }
    case 'pacific-celestial-motor':{
      frame(0,0,1.571);
      D(0,0,0,.11,.38,iron);D(0,0,.11,1.32,.103,red);
      for(let j=0;j<6;j++)H(0,2.22,0,.84-.094*j,.042,red,j*.37,j*.56);
      radial(24,a=>B(.455*cos(a),2.22+.455*sin(a),0,.105,.068,.13,red,0,a));
      H(0,2.22,0,.416,.052,red);
      radial(6,a=>L([0,2.22,0],[.42*cos(a),2.22+.42*sin(a),0],.027,red));
      L([0,2.22,-.74],[0,2.22,.74],.062,iron);
      post(0,0,.26,1.43);post(0,0,.82,3.1,1.4);
      break;
    }
    case 'pacific-two-figures':{
      frame(0,0,-0.785);
      for(const s of sides){
        frame(1.096*s,1.096*s,-.785+s*.36);
        const h=s>0?1:1.64;
        const start=vertices.length;
        B(0,.09,0,1.06,.18,1.01,bronze);
        // Fit the underside in the baked figure frame, keeping the top level.
        const corners=new Map();
        for(let i=start;i<vertices.length;i+=3){
          if(vertices[i+1]>.09)continue;
          const u=vertices[i],v=vertices[i+2],key=u+","+v;
          if(!corners.has(key))corners.set(key,Math.min(.14,ground(x+u,z+v)-base-.002));
          vertices[i+1]=corners.get(key);
        }
        for(const t of sides)L([.19*t,.17,.32],[.12*t,h-.1,s>0?.34:0],.16,bronze,.107,6);
        if(s>0)B(0,.63,-.17,.68,.98,.62,0x685345);
        O(0,h,0,.34,.21,s>0?.57:.25,bronze);
        L([0,h,-.19],[.08,h+.59,-.08],.21,bronze,.35,6);
        O(.15,h+.73,-.04,.139,.196,.17,0x796049,-.19,0,7);
        L([-.24,h+.52,0],[-.29,h+.07,.2],.087,patina,.06);
        contact(0,0,1.06,1.12,h+.91);
      }
      break;
    }
    case 'pacific-bird-houses':{
      frame(0,0,1.571);
      for(let j=0;j<7;j++){
        frame(sin(j*2),-(j-3)*1.88,1.57+.39*cos(j));
        const t=.13*sin(j*4);
        D(0,0,0,3.66,.049,ash);D(0,0,0,.12,.15,steel);
        plate([[-.23,3.65],[.23,3.65],[.23,4.03],[t,4.29],[-.17,4.16],[-.23,3.91]],0,.48,steel);
        L([0,3.94,.239],[0,3.94,.25],.068,iron);
        L([0,3.81,.23],[0,3.81,.38],.016,edge);
        post(0,0,.16,4.29);
      }
      break;
    }
    case 'pacific-all-together-now':{
      frame(0,0,-0.611);
      for(let i=0;i<4;i++){
        const u=i*.72-1.1,v=i%2?.37:-.37,h=1.5+.32*i,c=i%2?ash:steel;
        for(const s of sides)L([u+.35*s-.22,-.05,v+s*.36],[u,h,v],.077,c,.14);
        L([u,h,v],[u+.26,h+1.12,v],.161,c,.27);
        O(u+.33,h+1.49,v,.21,.313,.22,c,-.17);
        for(const s of sides)C([[u+.25,h+1,v],[u+.25+s*.27,h+1+s*.13,v],[u+.25+s*.36,h+1+s*.16,0]],.099,c);
      }
      contact(0,0,3.14,1.53,4.26);
      break;
    }
    case 'pacific-angels-hand':{
      frame(0,0,0.785);
      D(0,0,-.035,.245,1.38,ash);D(0,0,.21,.02,1.28,patina);
      for(const s of sides){
        plate([[-.58,.2],[.24,.2],[.48,1.73],[1.22,2.33],[1.31,3.28],[.86,2.63],[.21,2.25],[-.34,2.02]].map(([u,y])=>[u*s,y]),s*.22,.035,rust);
        C([[s*.19,.29,0],[s*.21,1.98,0],[s*1.08,2.5,0],[s*1.3,3.26,0]],.052,bronze);
      }
      O(0,3,0,.62,.9,.37,0xba6b38,-.42);
      post(0,0,1.38,.23);post(0,0,.61,2.25);
      break;
    }
    case 'pacific-aquatic-circus':{
      const yaw=1.571;
      frame(0,0,yaw);
      B(0,2.39,-.24,3.1,4.34,.13,rust);
      for(let i=0;i<5;i++){
        const u=(i-2)*.58,c=[patina,bronze,gold,blue,rust][i];
        O(u,2.47,0,.52,1.6+.37*sin(i),.12,c,.19*cos(i));
        for(let j=0;j<8;j++)B(u,1+j*.39,.13,.46,.049,.027,i%2?steel:bronze,0,.36*sin(j));
        L([u,3.97,.21],[u,.28,.29],.022,0x8ecbd0);
      }
      // Seat the bronze base at all four corners while keeping its lip level.
      let bottom=0;
      for(const a of sides)for(const b of sides){
        const u=a*1.67,v=b*.465;
        bottom=Math.min(bottom,ground(x+u*cos(yaw)+v*sin(yaw),z+v*cos(yaw)-u*sin(yaw))-base-.005);
      }
      B(0,(.34+bottom)/2,0,3.34,.34-bottom,.93,bronze);B(0,.35,0,3,.02,.72,patina);
      contact(0,0,3.34,.93,4.57);
      break;
    }
    case 'pacific-commuter':{
      frame(0,0,3.142);
      const horse=[[-.96,.87],[-.79,1.36],[.36,1.3],[.73,1.81],[.79,1.63],[1.21,1.44],[1.14,1.27],[.8,1.34],[.57,.86],[.86,.1],[.67,.1],[.28,.81],[-.51,.79],[-.94,.08],[-1.12,.08],[-.8,.71]];
      // Seat the plinth below the downhill edge without moving its level top.
      let bottom=0;
      for(const dx of sides)for(const dz of sides)
        bottom=Math.min(bottom,ground(x+dx*1.22,z+dz*.455)-base-.005);
      B(0,(.104+bottom)/2,0,2.44,.104-bottom,.91,iron);
      plate(horse,0,.15,rust);plate(horse,.09,.03,steel);
      C([[-.76,1.29,0],[-1.13,1.17,0],[-1.19,.61,0]],.06,iron);
      O(-.17,1.68,0,.179,.44,.092,iron,.14);
      O(-.24,2.25,0,.16,.19,.096,rust);
      for(const s of sides){
        C([[-.19,1.33,.16*s],[.2,1.17,.17*s],[.05,.65,.17*s]],.077,iron);
        C([[-.2,1.91,.09*s],[.21,1.57,.1*s],[.74,1.54,.1*s]],.04,bronze);
      }
      contact(0,0,2.44,.91,2.44);
      break;
    }
    case 'pacific-eclipse-seven':{
      frame(0,0,-1.571);
      B(0,.135,0,2.1,.37,.83,bronze);
      radial(3,(a,i)=>{
        const c=[patina,bronze,steel][i];
        const arc=(t,r)=>[r*cos(a+t*2.38),1.67+r*sin(a+t*2.38),.22*cos(t*PI)];
        grid(18,5,(t,v)=>arc(t,.69+v*.66),c);
        for(const r of [.69,1.35])C(P(19,t=>arc(t*19/18,r)),.042,c);
      });
      contact(0,0,2.77,.83,3.05);
      break;
    }
    case 'pacific-kinetic-disks':{
      frame(0,0,0);
      for(let j=0;j<3;j++){
        frame((j-1)*2.43,0,j*.49);
        D(0,0,0,2.49,.058,ash);D(0,0,0,.38,.34,iron,.42);
        grid(33,7,(u,v)=>{
          const t=u*5.79+j,r=.09+v*.66;
          return [r*cos(t),2.49+r*sin(t),.54*(u-.5)+r*.16*sin(t*(j+1))];
        },steel);
        post(0,0,.43,2.49);
        post(0,0,.75,3.24,1.74);
      }
      break;
    }
    case 'pacific-platter-143':{
      frame(0,0,1.571);
      B(0,.87,0,.52,1.74,.62,bronze);
      B(0,.13,0,1.83,.26,.91,ash);
      for(const s of sides){
        grid(18,8,(u,v)=>{
          const a=(u-.5)*PI;
          return [s*(.03+.98*v*cos(a)),2.33+.81*sin(a)*v,.39*v*v];
        },s>0?steel:0x948675);
        C(P(21,t=>[s*(.03+.98*sin(t*PI*1.05)),2.33-.81*cos(t*PI*1.05),.39]),.046,bronze);
      }
      L([0,2.49,.08],[0,.29,.37],.029,0x91cbdb);contact(0,0,1.92,.91,3.15);
      // The raised front rim extends past the central contact on both sides.
      contact(0,.39,2.112,.094,3.186,0,1.473);
      break;
    }
    case 'pacific-sol-and-lunas':{
      frame(0,0,-1.571);
      for(const s of sides){
        const h=s>0?3.3:2.74;
        grid(18,22,(u,v)=>{
          const r=.16+.36*sin(v*PI),t=tau*u;
          return [s*(.76+.24*sin(tau*v))+r*cos(t),v*h,.45*r*sin(t)*Math.abs(sin(t))];
        },s>0?bronze:patina);
        D(s*.76,0,-.04,.13,.54,iron);
        D(s*.76,0,h-.03,.03,.16,bronze);
        post(s*.76,0,.6,h);
      }
      break;
    }
    case 'pacific-three-spaces':{
      frame(0,0,0);
      for(let i=0;i<3;i++){
        const u=(i-1)*8.4;
        D(u,0,-.06,.097,4.08,0xc4b8a2);
        for(let j=1;j<9;j++){
          const r=.42*j,start=i+j*(i+1)*PI/2;
          // The rings are paving inlays. Fit a shallow folded strip to
          // the disk surface without modeling its buried underside.
          grid(36,2,(t,v)=>{
            const a=start+t*6.08,rho=r+(v-.5)*.096;
            return [u+rho*cos(a),v===.5?.057:.041,rho*sin(a)];
          },ash);
          L([u+r*cos(start),.04,r*sin(start)],[u+(r+.42)*cos(start),.04,(r+.42)*sin(start)],.045,ash);
        }
        for(const s of sides){
          B(u+s*1.37,.3,-3.23,2.55,.6,.63,0xa79983);
          B(u+s*1.37,.8,-3.47,2.55,.48,.13,0xbcb29f);
          contact(u+s*1.37,-3.23,2.55,.63,1.04);
        }
      }
      break;
    }
    case 'pacific-your-way':{
      frame(0,0,0.262);
      for(let i=0;i<2;i++){
        const r=1.23,s=i?1:-1;
        for(let j=0;j<13;j++){
          const t=i*PI+(j-6)*.32,u=s*.93+r*cos(t),v=1.49*sin(t),w=.31;
          const yaw=Math.atan2(-1.21*cos(t),-sin(t));
          B(u,1.11,v,w,2.22,.055,j%2?edge:steel,yaw);
          B(u,.085,v,w,.17,.067,ash,yaw);
          contact(u,v,w,.075,2.22,yaw);
        }
      }
      break;
    }
    case 'pacific-saverio-daisy':{
      frame(0,0,-0.524);
      const orange=0xf6751e;
      C(P(90,t=>{
        const a=tau*t,r=1-.104*cos(10*a);
        return [1.28*r*cos(a),1.51+.83*r*sin(a),0];
      }),.091,orange,true);
      for(let i=0;i<3;i++)H(-1.22+.22*i,.114+i*.231,0,.074+i*.052,.04,orange);
      for(const s of sides){B(s*.68,.39,0,.06,.78,.095,orange);B(s*.68,.04,0,.43,.08,.61,orange);}
      contact(0,0,2.95,.57,2.44);
      break;
    }
    case 'pacific-dna':{
      frame(0,0,1.571);
      D(0,0,0,6.91,.15,ash);
      for(let j=0;j<5;j++){
        const y=.73+1.38*j;
        O(0,y,0,.704,.66,.704,0x2c9293);
        radial(12,a=>C(P(11,t=>{
          const b=t*3.455,r=.745*sin(b);
          return [r*cos(a+b+j),y-.7*cos(b),r*sin(a+b+j)];
        }),.021,0x15505e,false,4,14));
        for(let k=-3;k<=3;k++){
          const h=y+k*.172,r=.74*Math.sqrt(1-k*k/16);
          grid(24,4,(u,v)=>{
            const a=u*tau,b=v*tau,rho=r+.018*cos(b);
            return [rho*cos(a),h+.018*sin(b),rho*sin(a)];
          },0x93d6ca);
        }
      }
      post(0,0,.76,7);
      break;
    }
    case 'pacific-hi':{
      frame(0,0,0.524);
      for(let i=0;i<8;i++)for(let j=0;j<8;j++){
        const u=(i-3.5)*.224,v=(j-3.5)*.224;
        D(u,v,0,3.05,.025,ash,.025,6);
        if(['10010010','10010000','11110010','10010010','10010010','10010010'][j]?.[i]==='1'){
          B(u,2.74-.29*j,v,.219,.28,.22,0x163358);
          B(u,2.74-.29*j,v+.111,.215,.27,.009,0xee712a);
        }
      }
      contact(0,0,1.83,1.83,3.05);
      break;
    }
    case 'pacific-milestone':{
      frame(0,0,0);
      B(0,.27,0,.29,.54,.29,rust);D(0,0,.54,.14,.19,0xcaa477,.146);
      for(let i=0;i<5;i++){
        const r=.184-.024*i;
        O(.034*sin(i*3.7),.78+.168*i-.019*i*i,0,r,r*.508,r*.84,[ash,bronze,steel,iron,gold][i],.126*cos(i));
      }
      post(0,0,.2,1.22);
      break;
    }
    case 'pacific-temescal-waterdrop':{
      frame(0,0,0.175);
      // Inventory says 11 inches despite the plaza description. Assume feet pending field review.
      // Each short strut ends in a welded joint or a rivet. Five
      // open sides per strut keep the silhouette, with no hidden end caps.
      const wire=(a,b,r,c)=>{
        const axis=new T.Vector3(...b).sub(new T.Vector3(...a));
        if(axis.lengthSq()<1e-8)return;
        axis.normalize();
        const side=new T.Vector3(Math.abs(axis.y)>.9?1:0,Math.abs(axis.y)>.9?0:1,0).cross(axis).normalize();
        const up=new T.Vector3().crossVectors(axis,side);
        grid(5,1,(t,h)=>{
          const x=r*cos(t*tau),y=r*sin(t*tau),p=h?b:a;
          return [p[0]+x*side.x+y*up.x,p[1]+x*side.y+y*up.y,p[2]+x*side.z+y*up.z];
        },c);
      };
      const levels=[[.06,.56],[.53,1],[1.29,1.08],[2.04,.74],[2.68,.34],[3.36,0]];
      function p(i,j){const [h,r]=levels[j],a=i*tau/10+j*.21;return [r*cos(a),h,r*sin(a)]}
      for(let j=0;j<5;j++)for(let i=0;i<10;i++){
        const a=p(i,j),b=p(i+1,j),c=p(i,j+1),d=p(i+1,j+1);
        wire(a,b,.039,bronze);wire(a,c,.037,gold);wire(b,c,.035,gold);
        for(const corners of j===4?[[a,b,c]]:[[a,b,c],[c,b,d]]){
          const mid=a.map((_,k)=>corners.reduce((n,v)=>n+v[k]/3,0));
          for(const v of corners)wire(mid,v,.027,bronze);
          O(...mid,.085,.085,.085,gold,0,0,6);
        }
      }
      post(0,0,1.08,2.05);
      break;
    }
    case 'pacific-modified-social-bench':{
      frame(0,0,1.571);
      for(let j=-3;j<=3;j++)B(0,.47,j*.108,4.2,.066,.095,red);
      for(let i=0;i<4;i++)C(P(30,t=>[4.2*t*30/29-2.1,.65+i*.125,.334*cos(t*tau*1.54)]),.053,red);
      for(let j=-3;j<=3;j++){
        B(j*.66,.74,.334*cos((j*.66+2.1)*2.23),.075,.55,.071,red);
        if(j%2)for(const s of sides)B(j*.66,.23,.29*s,.087,.46,.075,red);
      }
      contact(0,0,4.2,.79,1.06);
      break;
    }
    case 'pacific-chocolate-cake':{
      frame(0,0,1.571);
      radial(10,t=>O(.85*cos(t),.13,.36*sin(t),.37,.13,.22,0xf57d9c));
      for(let i=0;i<7;i++){
        const c=[red,bronze,steel,bronze,gold,bronze,0xf991bc][i];
        plate([[-1.15,.23+i*.3],[1.14,.23+i*.3],[1.14,.534+i*.3],[-1.15,.534+i*.3]],0,.31,c);
        for(const s of sides)face([[-1.15,.23+i*.3,0],[1.14,.23+i*.3,s*.45],[1.14,.53+i*.3,s*.45],[-1.15,.53+i*.3,0]],c);
        for(let j=0;j<14;j++){
          const u=j*.16-1.04,v=.19+j*.021;
          if(i===4)B(u,1.58,v,.057,.25,.06,[blue,red,edge,patina][j%4],0,sin(j*4));
          if(i===0||i===2)O(u,.38+.3*i,v,.091,.138,.087,i?edge:[blue,gold,red][j%3],0,0,7);
        }
      }
      radial(8,t=>O(.64+.21*cos(t),2.5,.21*sin(t),.16,.23,.134,0xe45189,t));
      contact(0,0,2.44,.93,2.74);
      contact(0,0,1.28,1.116,.26);
      contact(.82,.51,.82,.094,1.72,0,.23);
      break;
    }
    case 'pacific-drawn-to-luna':{
      frame(0,0,1.571);
      D(0,0,0,.61,.055,bronze);H(0,1.15,0,.597,.023,rust);
      for(let j=-3;j<=3;j++)grid(6,15,(u,v)=>{
        const t=(j+u*.8-.4)*.417,b=PI*v;
        return [.55*sin(b)*sin(t),1.15+.55*cos(b),.16*sin(b)*cos(t)];
      },j%2?bronze:rust);
      post(0,0,.33,1.77);
      break;
    }
    case 'pacific-tidal':{
      frame(0,0,1.571);
      for(let i=0;i<5;i++){
        const u=i-2;
        plate([[u-.48,2.03],[u+.48,2.03],...P(33,t=>[u+.48-.99*t,.8+.16*sin(4*PI*t+i)+.2*cos(i)])],0,.041,i%2?rust:0xb66539);
        B(u-.43,1,0,.051,2,.09,bronze);
      }
      contact(0,0,5.1,.16,2.03);
      break;
    }
    case 'pacific-personages':{
      frame(0,0,-0.436);
      // Interpret contradictory 102 and 105 foot labels as inches for human-scale forms.
      for(let i=0;i<4;i++){
        const u=[-2.6,-1.37,1.37,2.6][i],c=[red,blue,gold,patina][i];
        const profile=t=>.29+.21*sin(t*PI*(2+i%2)+i)*sin(t*PI);
        grid(18,24,(t,v)=>[u+profile(v)*cos(t*tau)+.1*sin(v*6+i),v*2.49,.13*sin(t*tau)],c);
        O(u+.1*sin(6+i),2.49,0,.29,.18,.13,c);
        for(let j=1;j<14;j++)B(u+.1*sin(j*.42+i),.17*j,.13,.32,.011,.012,c,0,.27*cos(j));
        post(u,0,.5,2.67);
      }
      break;
    }
    case 'pacific-city-hall-ant':{
      frame(0,0,-1.571);support();
      legs(2.28,.159,.25);feelers(2.48,.14,.17);
      O(0,2.095,0,.118,.158,.113,copper);
      O(0,2.29,0,.066,.094,.065,bronze);O(0,2.437,0,.081,.084,.079,copper);
      for(const s of sides)O(.047*s,2.46,.058,.021,.022,.023,iron);
      contact(0,0,.51,.24,2.65,0,1.91);
      break;
    }
    case 'pacific-city-hall-stag':{
      frame(0,0,1.571);support();
      legs(2.33,.129,.205);
      for(const s of sides){
        O(.059*s,2.28,0,.063,.173,.057,copper,.05*s);
        C([[s*.051,2.49,0],[s*.103,2.59,0],[s*.04,2.7,0]],.019,bronze);
        L([s*.086,2.6,0],[s*.029,2.59,0],.011,copper);
      }
      O(0,2.46,0,.111,.08,.069,bronze);contact(0,0,.41,.15,2.71,0,2.08);
      break;
    }
    case 'pacific-city-hall-grasshopper':{
      frame(0,0,3.142);support();
      O(-.04,2.29,0,.336,.083,.107,copper,.13);O(.25,2.36,0,.09,.104,.099,bronze);
      for(const s of sides){
        const v=s*.09;
        L([.03,2.29,v],[-.19,2.49,v],.054,copper,.026);
        L([-.19,2.49,v],[-.43,2.12,v],.014,bronze);
        C([[.19,2.27,v],[.24,2.2,v],[.15,2.125,v]],.014,copper);
        C([[.27,2.42,v],[.33,2.5,v],[.465,2.56,v]],.006,bronze);
      }
      contact(0,0,.92,.3,2.56,0,2.08);
      break;
    }
    case 'pacific-city-hall-mosquito':{
      frame(0,0,-1.571);support();
      legs(2.4,.21,.34);
      L([0,2.4,0],[0,2.04,0],.06,copper,.016);
      O(0,2.42,0,.074,.095,.074,bronze);
      L([0,2.48,0],[.076,2.75,.1],.015,copper,.004);
      for(const s of sides){
        O(s*.173,2.32,.083,.069,.216,.019,0xd69865,s*.99);
        L([0,2.44,.1],[s*.349,2.2,.1],.009,bronze);
      }
      contact(0,0,.76,.29,2.75,0,2.03);
      break;
    }
    case 'pacific-basking':{
      frame(0,0,0.349);
      const c=0xdacdb5;
      O(0,.71,-.38,.65,.75,.43,c);
      O(0,1.53,-.47,.397,.36,.379,c,0,-.42);
      O(0,1.63,-.107,.071,.07,.08,c);
      for(const s of sides){
        O(.35*s,.39,.22,.38,.32,.66,c);O(.42*s,.19,.82,.29,.19,.28,c);
        O(.68*s,.85,0,.201,.224,.54,c,0,.56);
        B(.21*s,.89,.37,.433,.083,.47,0xb4a78c,0,s*.2);
        for(let j=0;j<3;j++)B(.21*s,.94+.014*j,.37,.419,.014,.46,0xeaddc5,0,s*.2);
        O(.15*s,1.72,-.166,.067,.027,.032,0x9e8c73);
      }
      contact(0,.08,1.67,1.86,1.89);
      break;
    }
    case 'pacific-tanglefoot':{
      frame(0,0,2.793);
      for(const s of sides)B(.39*s,1.41,0,.09,2.82,.18,rust);
      for(let j=0;j<3;j++){
        const y=.65+j*1.08;
        L([0,y,-.29],[0,y,.29],.558,0xaa7848);
        H(0,y,.29,.555,.047,rust);
        for(let i=0;i<25;i++){
          const r=.09*Math.sqrt(i),t=2.4*i;
          L([r*cos(t),y+r*sin(t),.285],[r*cos(t),y+r*sin(t),.305],.034+.016*cos(i),iron,.034,7);
        }
      }
      plate([[-.43,3.18],[0,3.66],[.44,3.18]],0,.25,rust);
      contact(0,0,1.22,.61,3.66);
      break;
    }
    case 'pacific-butterflies':{
      frame(0,0,-1.833);
      D(0,0,0,2.36,1.14,patina);D(0,0,2.36,.2,1.14,ash,.76);
      for(let i=0;i<6;i++)ring(1.14,.16+i*.43,.032,iron);
      for(const s of sides){
        L([s*.69,2.36,0],[s*.69,3.01,0],.034,bronze);
        for(const t of sides){
          O(s*.69+t*.29,2.99,0,.21,.36,.044,gold,-t*.67);
          O(s*.69+t*.185,2.74,0,.182,.162,.039,red);
          O(s*.69+t*.35,3.06,.04,.074,.1,.013,iron);
        }
      }
      for(let j=0;j<9;j++)O(.76-.19*j,1+.14*sin(j),1.14*cos((4-j)*.18),.12,.14,.094,0x88af39);
      post(0,0,1.17,2.56);
      break;
    }
    case 'pacific-peace-towers':{
      frame(0,0,-1.745);
      for(const s of sides){
        const h=s<0?4.88:3.96;
        D(s*.62,0,0,h,.076,iron);
        for(let i=0;i<9;i++){
          const y=.22+(h-.58)*i/8;
          D(s*.62,0,y,.24,.36,i%2?patina:gold,.14,8);
          H(s*.62,y,0,.366,.023,red,PI/2);
          D(s*.62,0,y+.24,.09,.14,blue,.24,8);
        }
        post(s*.62,0,.38,h);
      }
      break;
    }
    case 'pacific-delft-pagoda':{
      frame(0,0,1.257);
      D(0,0,0,6.89,.17,blue);
      for(let i=0;i<9;i++){
        const y=.78+i*.73,r=.76-i*.036;
        D(0,0,y-.42,.43,r*.49,edge,r*.41,6);
        D(0,0,y,.21,r,blue,.21,6);ring(r*.91,y,.034,edge);
        if(i<6){
          const s=i%2?1:-1;
          C([[0,y,0],[s*.58,y+.21,0],[s*.63,y+.55,0]],.026,patina);
          for(let j=-1;j<=1;j++)O(s*.63+.064*j,y+.6,0,.062,.144,.09,red,-j*.34);
        }
      }
      O(0,6.83,0,.119,.18,.119,edge);post(0,0,.73,7.01);
      break;
    }
    case 'pacific-oakland-totems':{
      frame(0,0,0.209);
      for(let j=0;j<5;j++){
        const u=(j-2)*1.16,h=2.48+.26*sin(j*4),c=[0x5a964b,gold,ash][j%3];
        D(u,0,0,h,.072,iron);
        D(u,0,h-.45,.45,.23,c,.14,5);
        if(j%2===0){
          B(u,h+.16,0,.51,.36,.41,c);
          plate([[u-.37,h+.34],[u,h+.62],[u+.37,h+.34]],0,.52,iron);
          B(u,h+.12,.21,.13,.27,.021,iron);
        }else for(let i=0;i<4;i++)H(u,h+.27,0,.31,.023,c,0,i*.78);
        post(u,0,.27,h+.6);
      }
      break;
    }
    case 'pacific-african-daisy':{
      frame(0,0,0.698);
      for(const s of sides){
        D(s,0,0,1.55,.061,patina);post(s,0,.21,1.71);
      }
      C(P(22,t=>[cos(t*3.29),1.55+sin(t*3.29),0]),.061,patina);
      for(let i=0;i<15;i++){
        const a=(i-3)*PI/8,u=cos(Math.max(0,Math.min(PI,a))),y=1.55+(i<3?(i-3)*.43:i>11?(11-i)*.43:sin(a));
        radial(9,t=>O(u+.14*cos(t),y+.14*sin(t),.07,.082,.043,.027,i%2?gold:edge,t,0,6));
        L([u,y,.05],[u,y,.14],.089,bronze);
      }
      break;
    }
    case 'pacific-manta':{
      frame(0,0,-1.571);
      const arc=(u,v)=>[(u-.5)*3.6,.07+1.3*(1-cos(v*PI/2)),1.2-2.4*sin(v*PI/2)];
      grid(14,21,arc,0xb8b5a9);
      for(const s of sides){
        const u=(s+1)/2;
        grid(20,2,(v,t)=>[1.8*s,arc(u,v)[1]*t,arc(u,v)[2]],ash);
      }
      B(0,.68,-1.2,3.6,1.36,.12,ash);L(arc(0,1),arc(1,1),.042,steel);
      for(let j=0;j<10;j++)contact(0,1.08-j*.24,3.6,.24,.07+1.3*(1-Math.sqrt(1-((j+.5)/10)**2)));
      break;
    }
    case 'pacific-seashell-tower':{
      frame(0,0,0.175);
      for(const s of sides){
        const h=s>0?2.26:3.25,r=s>0?.71:.49,u=s*.91;
        D(u,0,-.035,h+.035,r,blue,r*.84,20);
        radial(18,(t,i)=>{
          for(let j=0;j<13;j++){
            const a=r*(1-.16*j/13);
            B(u+a*sin(t),h*(j+.5)/13,a*cos(t),a*.316,h*.071,.041,[patina,blue,0x65b9c7,edge][Math.floor(j+3+2*sin(i*.68))%4],t);
          }
        });
        O(u,h*.52,r,.37,.166,.079,gold,.22);
        plate([[u-.31,h*.5],[u-.53,h*.55],[u-.53,h*.42]],r,.06,gold);
        O(u+.22,h*.55,r+.071,.033,.033,.023,iron);
        post(u,0,r,h);
      }
      break;
    }
    case 'pacific-wing-triangles':{
      frame(0,0,0);
      for(const s of sides){
        const u=s*.57;
        B(u,.62,0,.41,1.24,.26,ash);
        B(u,1.26,0,.46,.08,.29,iron);
        plate([[u-s*.15,1.29],[u+s*.49,2.03],[u+s*.34,1.5],[u+s*.15,1.29]],0,.114,bronze);
        for(let j=0;j<5;j++)L([u,1.33,.07],[u+s*(.35+j*.034),1.54+j*.12,.066],.029,steel,.008);
        contact(u,0,.46,.29,2.03);
      }
      break;
    }
    case 'pacific-equilibre':{
      frame(0,0,3.142);
      for(let i=0;i<6;i++){
        const t=i<3?.32:-1.25,r=i%3,u=i<3?-.72+r*.18:.05+r*.15,y=i<3?1.84:.75+r*.12,v=(r-1)*.29;
        const h=i<3?3.09:2.85;
        for(const s of sides){
          B(u+.38*s*cos(t),y+.38*s*sin(t),v,.12,h,.14,iron,0,t);
          B(u-s*h*.5*sin(t),y+s*h*.5*cos(t),v,.88,.12,.14,iron,0,t);
        }
      }
      B(0,.09,0,2.12,.18,.96,ash);
      contact(0,0,3.1,.94,1.64);contact(-.82,0,1.37,.83,3.56,0,1.64);
      break;
    }
    case 'pacific-momentum':{
      frame(0,0,1.571);
      D(0,0,-.085,.315,2.13,ash);post(0,0,2.13,.23);
      radial(4,(a,i)=>{
        const h=7.09-.38*(i%2);
        const p=(v,w)=>{
          const t=a+v*.85,r=1.76-1.29*sin(PI*v)+w;
          return [r*cos(t),.23+h*v,r*sin(t)];
        };
        grid(12,30,(u,v)=>{
          const t=a+v*.85,r=.29*(1-v*.89),[x,y,z]=p(v,r*cos(tau*u));
          return [x-r*.58*sin(tau*u)*sin(t),y,z+r*.58*sin(tau*u)*cos(t)];
        },i%2?steel:edge);
        C(P(22,t=>p(t*22/21,-.3*(1-.89*t))),.027,0x99dae8);
        const [u,,v]=p(.13,0);post(u,v,.53,2.36);
      });
      break;
    }
    case 'pacific-wind-and-stone':{
      frame(0,0,2.967);
      for(const s of sides){
        const h=s<0?4.57:3.66;
        for(let j=0;j<10;j++){
          const c=[0x928f89,0xa9a49a,0x807e7a,0xb7b3a9][(j+2+s)%4];
          const edgeAt=t=>s*(.18+2.64*(1-t)+.55*sin(PI*t));
          const t=j/10,b=(j+1)/10;
          plate([[s*.16,h*t],[edgeAt(t),h*t],[edgeAt(b),h*b-.012],[s*.16,h*b-.012]],s*.26,.5,c);
        }
        contact(s*1.48,s*.26,2.68,.51,h);
      }
      break;
    }
    case 'pacific-orange-happiest':{
      frame(0,0,-1.571);
      for(const s of sides){D(2.92*s,0,0,3.25,.058,ash);post(s*2.92,0,.1,3.25)}
      L([-2.94,3.16,0],[2.94,3.16,0],.031,iron);
      for(let j=0;j<6;j++){
        const u=(j-2.5)*.95,c=[0xef7224,0x95ba54,red,blue,0x6db5ce,gold][j];
        for(const s of sides){
          B(u+s*.403,2.64,0,.064,1.04,.036,c);
          B(u,2.64+s*.416,0,.79,.189,.031,c);
        }
        radial(5+j,t=>O(u+.21*cos(t),2.64+.21*sin(t),0,.145,.051,.022,c,t,0,6));
        for(let i=-2;i<=2;i++)H(u+.155*i,2.12,0,.07,.019,c,0,0,12);
      }
      contact(0,0,5.84,.1,3.18,0,2.03);
      break;
    }
    case 'pacific-floating-point':{
      frame(0,0,0.785);
      // Warped aluminum space frame. Each tube runs from the high
      // outer edge through the low central web, then rises on the far side.
      // Study of Rob Ley's portfolio image, 3.6 x 2.5 x 2.5 m.
      for(let i=0;i<56;i++){
        const a=tau*i/56,u=cos(a),v=sin(a),q=.18*sin(i*2.7),h=4+.1*cos(3*a);
        const at=(r,y,t)=>[1.76*r*u-.35*v*t,y,1.21*r*v+.33*u*t];
        C([at(.72,5.07+.15*sin(i),0),at(.91,h+.37,q),at(.96,h+.06,q*2),
          at(.69,h-.42,.36),at(.26,h-.91+q,.73),at(-.38,h-.95+.19*sin(5*a),.52),
          at(-.79,h-.42,.19),at(-.95,h+.14,-.2),at(-.73,4.79+.29*cos(i),q)],
          .017,i%4?steel:edge,false,4,17);
      }
      for(const s of sides)for(const t of sides)D(s*1.04,t*.56,4.23,1.15,.011,ash,.011,5);
      contact(0,0,3.6,2.5,5.22,0,2.76);
      break;
    }
    case 'pacific-pigs':{
      frame(0,0,-1.571);
      // The street label conflicts with the inventory point. Follow the city pin by the Oaks.
      for(let i=-4;i<=4;i++)H(-.06+.139*i,.66,0,.406-.012*i*i,.043,i%2?rust:iron,0,PI/2);
      L([-.72,.67,0],[.73,.67,0],.118,bronze);
      O(.59,.7,0,.29,.26,.29,rust);
      L([.78,.69,0],[1,.69,0],.141,iron);
      for(const s of sides){
        for(const t of sides)L([s*.45,.52,t*.19],[s*.49,.02,t*.21],.07,iron,.051);
        O(.58,.95,.15*s,.083,.135,.06,bronze,.36);
        O(.77,.799,s*.189,.038,.038,.038,steel);
      }
      C(P(31,t=>[-.61-.4*t,.7+.1*cos(19*t),.1*sin(19*t)]),.021,ash);
      L([-.29,1.16,-.048],[-.29,1.16,.048],.173,ash);
      radial(14,t=>B(-.29+.17*cos(t),1.16+.17*sin(t),0,.09,.042,.064,iron,0,t));
      O(-.11,1.3,0,.092,.092,.092,rust);L([-.03,1.32,0],[.14,1.28,0],.055,gold,.006);
      contact(0,0,2.14,.84,1.39);
      break;
    }
    case 'pacific-at-the-oaks':{
      frame(0,0,1.571);
      D(0,0,0,.8,.154,bronze);D(0,0,.8,.09,.67,patina);
      for(const s of sides){
        const u=s*.91,c=s>0?blue:red;
        B(u,.58,0,.5,.99,.57,c,0,-s*.08);
        for(const t of sides){
          B(u-.21*s,.28,.19*t,.19,.56,.17,bronze);
          L([u,1,.28*t],[s*.46,.96,.23*t],.104,c);
          O(s*.43,.97,.23*t,.093,.092,.096,bronze);
          O(u+t*.096,1.418,.232,.035,.026,.026,iron);
        }
        O(u,1.366,0,.26,.32,.244,0x95623e,0,0,9);
        C([[u-.106,1.32,.23],[u,1.278,.24],[u+.106,1.32,.23]],.019,edge);
        D(u,0,1.57,.05,.328,gold);D(u,0,1.62,.12,.214,gold);
        for(let j=-1;j<=1;j++)B(s*.42+j*.047,1.092,.218+j*.011,.092,.14,.012,edge,0,-.42*j);
      }
      contact(0,0,2.46,1.32,1.74);
      break;
    }
    case 'pacific-cosmos-eyes':{
      frame(0,0,-0.698);
      const c=0x387344;
      for(const s of sides){
        B(s*.416,1.22,0,.074,2.44,.083,c);
        for(const h of [1.88,2.393])B(s*.23,h,0,.41,.081,.101,c);
        C([[s*.4,1.98,0],[s*.18,2.18,0],[s*.069,2.04,0],[s*.062,1.64,.16]],.033,c);
        B(s*.416,.048,0,.119,.096,.61,bronze);
      }
      O(0,1.66,.14,.133,.133,.133,gold);contact(0,0,.92,.61,2.44);
      break;
    }
    case 'pacific-sphinx-moth':{
      frame(0,0,0.262);
      D(0,0,0,1.54,.071,red);
      H(0,1.39,0,.49,.059,red);
      radial(12,(t,i)=>{
        const u=cos(t),v=sin(t),r=i%2?.88:1.01;
        if(i%2)H(r*u,1.39+r*v,0,.19,.031,red,0,.35);
        else{
          for(const s of sides)B(.786*u-s*.125*v,1.39+.786*v+s*.125*u,0,.64,.05,.063,red,0,t);
          B(1.1*u,1.39+1.1*v,0,.056,.3,.065,red,0,t);
        }
        L([.47*u,1.39+.47*v,0],[.72*u,1.39+.72*v,0],.033,red);
      });
      for(const s of sides)L([0,1.02,0],[0,.03,1.17*s],.046,red);
      contact(0,0,.22,2.39,1.45);contact(0,0,2.3,.21,2.48,.29);
      break;
    }
    default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const metal=/steel|bronze|aluminum|metal/i.test(work.material);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,
    roughness:metal ? .41 : .74,metalness:metal ? .39 : .04});
  const mesh=new T.Mesh(g,mat);
  mesh.position.set(x,base,z);mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}
