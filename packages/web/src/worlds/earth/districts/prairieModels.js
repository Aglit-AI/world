import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Original low-poly studies in metres. Dimensions other than catalog heights,
// orientation and profiles are estimates. Positive z points toward the viewer
// before rotating the study to its approach. Keep lightweight contact volumes.
export function prairie({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {block:B,oval:O,beam:L,disk:D,hoop:H,tube:U,grid:G,face:F,contact:C,post:P}=g;
  const {cos:c,sin:s,PI:pi}=Math,tau=2*pi;
  const silver=0xc3cbce,steel=0x79868a,stone=0xbeb3a2,pale=0xd9cfc0,black=0x282a29,
    bronze=0x43564d,light=0x63786a,dark=0x293a35,gold=0xc39a54,red=0xd94021;
  const yaw=Math.atan2(work.pose[0][0],work.pose[0][2]);
  const frame=(a=0,b=0,t=0)=>g.frame(a*c(yaw)+b*s(yaw),b*c(yaw)-a*s(yaw),yaw+t);
  frame();
  function radial(n,fn){
    for(let i=0;i<n;i++)fn(i*tau/n,i);
  }
  function plate(points,z,d,k){
    const edge=(i,b)=>[...points[i],z+b*d/2];
    for(const b of [-1,1])F(points.map((_,i)=>edge(i,b)),k);
    points.forEach((_,i)=>{
      const j=(i+1)%points.length;
      F([edge(i,-1),edge(i,1),edge(j,1),edge(j,-1)],k);
    });
  }
  function plinth(w,h,d=w,k=stone){
    B(0,.07*h,0,w,.14*h,d,k);
    B(0,.18*h,0,.91*w,.09*h,.91*d,k);
    B(0,.55*h,0,.77*w,.7*h,.77*d,k);
    B(0,.92*h,0,.88*w,.1*h,.88*d,k);
    B(0,.985*h,0,.81*w,.035*h,.81*d,k);
    C(0,0,w,d,h);
  }
  switch(id){
    case 'prairie-crown-fountain':{
      // OpenFreeMap 20261227_080001_pt 14/4204/6089. Tower centres are
      // 51.26 m apart. Flat Journal ground uses the identical paired study.
      // Artist dimensions https://jaumeplensa.com/works-and-projects/public-space/the-crown-fountain-2004
      // https://www.weoneil.com/project/crown-fountain-at-millennium-park/
      // A summer water study with original abstract light fields, no portraits.
      const angle=.02498,gap=51.256,wet=0x93d7e6;
      g.frame(0,0,angle);
      // Follow the walking surface. Narrow seams distinguish black pavers
      // from the glints of the thin water film. No solid across the pool.
      const pt=(a,b,h=.055)=>[a,g.grade(a,b)+h,b];
      for(let i=0;i<7;i++)for(let j=0;j<35;j++){
        const a=-7+2*i,b=-9.37+2*j;
        const k=(i*71+j*43)%11;
        F([pt(a,b),pt(a,b+2),pt(a+2,b+2),pt(a+2,b)],0x182933);
        const caustic=(i+j*2)%7;
        F([pt(a+.018,b+.018,.066),pt(a+.018,b+1.982,.066),
          pt(a+1.982,b+1.982,.066),pt(a+1.982,b+.018,.066)],
          i===0||i===6?0x394e56:[0x395965,0x2d5061,0x446573,0x325365][k%4]);
        const r=a+.28+k*.068,t=b+.2+caustic*.24;
        F([pt(r-.23,t,.076),pt(r+.23,t+.045,.076),pt(r+.5,t-.04,.076)],
          k%3?0x7899a8:0xa9cdd7);
      }
      const glazeStart=g.indices.length;
      for(const end of [0,1]){
        const sign=end?-1:1;
        g.frame(end*1.28,end*51.24,angle+end*pi);
        const floor=g.grade(0,0);
        // One solid per footprint. Independent datum at each end.
        C(0,0,6.64,4.52,floor+16);
        // Seat the downhill edge without moving the cap or contact volume.
        const foot=Math.min(floor,g.grade(-3.32,-2.26),g.grade(3.32,-2.26),
          g.grade(-3.32,2.26),g.grade(3.32,2.26));
        B(0,(foot+floor+.24)/2,0,6.64,floor+.24-foot,4.52,0x283742);
        B(0,floor+15.94,0,6.62,.12,4.5,0x5a8891);
        for(let side=0;side<4;side++){
          const w=side%2?4.52:6.64,d=side%2?3.32:2.26;
          const n=side%2?11:16;
          // Fused quads keep all four backed brick elevations in one batch.
          // The two broad luminous fronts face each other. Glazed returns
          // catch cooler blue-green light at the folded edges.
          const point=(u,v,q=0)=>[[u,floor+v,d+q],[d+q,floor+v,-u],
            [-u,floor+v,-d-q],[-d-q,floor+v,u]][side];
          const panel=(u,v,r,t,q,ink)=>F([point(u,v,q),point(r,v,q),point(r,t,q),point(u,t,q)],ink);
          panel(-w/2,.22,w/2,15.905,-.018,0x284652);
          for(let j=0;j<54;j++)for(let i=0;i<n;i++){
            const a=w*(i/n-.5),b=.22+j*.29,noise=(i*97+j*43+side*7)%17;
            const wave=s(i*.42+sign*j*.165)+.56*c(j*.32-i*.12);
            const tone=side?[0x6194a0,0x74a5a8,0x90babe,0x5796a4,0x86a7b3]:
              end?[0x314272,0x56649b,0x8278ad,0xe6a58c,0xf9cc93]:
              [0x184365,0x226885,0x399b9a,0x73bbbe,0xcbebe8];
            const m=side?noise%5:Math.max(0,Math.min(4,Math.floor(2.35+wave*1.4+noise*.018)));
            panel(a+.009,b+.008,a+w/n-.009,b+.28,0,tone[m]);
            if(noise%3===0)panel(a+.028,b+.249,a+w/n-.06,b+.269,.002,0xc6e1de);
          }
        }
        for(const a of [-3.31,3.31])for(const b of [-2.25,2.25])
          B(a,floor+8.04,b,.045,15.7,.045,0xa7d3db);
        // The nozzle sits in the inner wall. Taper to the actual surface
        // under the impact point. No collider or per-frame particle emitter.
        B(0,floor+3.42,2.278,.36,.16,.08,0x153943);
        const landing=g.grade(0,6.36)+.1;
        for(let i=0;i<14;i++){
          const jet=t=>[0,floor+3.42+.3*t+(landing-floor-3.72)*t*t,2.31+t*4.05];
          L(jet(i/14),jet((i+1)/14),.087-i*.003,wet,.084-i*.003,7);
        }
        for(let j=0;j<19;j++){
          const t=j*2.4,r=.22+j*.027;
          const a=c(t)*r,b=6.36+s(t)*r;
          F([pt(a-.052,b,.09),pt(a+.052,b,.09),pt(a*1.23,b+.036,.18+(j%5)*.073)],0xc2e3e6);
        }
        for(let j=0;j<13;j++){
          const a=-3.2+j*.53;
          F([[a,floor+15.85,2.275],[a+.043,floor+15.85,2.275],
            [a+.055,floor+1.33+(j%5)*.21,2.31]],0xb4dce2);
        }
      }
      const geo=new T.BufferGeometry();
      geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
      geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
      geo.setIndex(g.indices);geo.computeVertexNormals();
      geo.addGroup(0,glazeStart,0);geo.addGroup(glazeStart,g.indices.length-glazeStart,1);
      const pool=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.22});
      const brick=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.29,
        metalness:.09,emissive:0x102432});
      const mesh=new T.Mesh(geo,[pool,brick]);
      mesh.name=work.name;mesh.position.set(x,g.base,z);mesh.receiveShadow=true;
      parent.add(mesh);
      geo.addEventListener('dispose',()=>{pool.dispose();brick.dispose()});
      return;
    }
    case 'prairie-receptor':{
      G(40,12,(u,v)=>[2.52*v-1.26,1.26+(.32+.94*v)*s(tau*u),(.32+.94*v)*c(tau*u)],stone);
      for(let i=0;i<19;i++)H(-1.26+i*.14,1.26,0,.32+i*.052,.037,pale,0,pi/2,20);
      H(1.26,1.26,0,1.19,.1,stone,0,pi/2);
      L([-1.27,1.26,0],[-1.2,1.26,0],.31,steel);
      C(0,0,2.65,2.4,2.6);
      break;
    }
    case 'prairie-cubi-vii':{
      B(0,.055,0,1.45,.21,1,pale);
      B(-.24,.8,0,.42,1.3,.53,silver);
      B(.14,1.55,0,2.02,.36,.49,steel,0,.09);
      B(-.63,2.06,0,.63,.79,.6,silver,0,-.08);
      B(.58,2.19,.03,.49,1.16,.54,silver,0,.26);
      B(.64,2.77,0,1.08,.2,.47,steel,0,.05);
      for(let i=0;i<8;i++)B(-.39+i*.04,.8,.267,.009,1.19,.006,0xe0e3de,0,.025);
      C(0,0,1.65,1,1.8);
      break;
    }
    case 'prairie-flying-dragon':{
      for(const j of [-1,1]){
        frame(0,0,j*.58);
        // Extend only the lower edge of each foot to meet sloping ground.
        const foot=a=>[a,Math.min(0,g.grade(a,-.045),g.grade(a,.045))];
        plate([[0,2.66],foot(j*2.95),foot(j*2.1),[0,1.75]],0,.09,red);
        plate([[0,1.78],[-j*3.62,3.64],[-j*1.26,3.22],[0,2.7]],0,.09,red);
        C(j*1.83,0,2.25,.23,1.38);
        for(let i=0;i<10;i++)L([j*i*.16,2.4-i*.145,-.07],[j*i*.16,2.4-i*.145,.07],.036,0x9d2e1b);
      }
      frame();plate([[-.45,2.42],[1.8,3.31],[1.55,2.7],[.12,1.9]],0,.13,red);
      break;
    }
    case 'prairie-interior':{
      // Seat the downhill rim without tilting the top of the plinth.
      let bottom=0;
      radial(8,t=>{bottom=Math.min(bottom,g.grade(c(t),s(t)));});
      if(bottom<0)bottom-=.01;
      D(0,0,bottom,.18-bottom,1,stone);
      G(36,32,(u,v)=>{
        const r=.24+.59*Math.exp(-55*(v-.17)**2)+.26*Math.exp(-64*(v-.72)**2);
        return [.28*s(8*v)+r*c(tau*u),.18+2.79*v+.09*s(tau*u),.51*r*s(tau*u)+.14*c(7*v)];
      },bronze);
      O(.28,2.94,0,.245,.13,.17,light);
      U([[-.55,.45,0],[-.69,1,.1],[-.32,1.55,0],[-.6,2.13,.06]],.14,bronze);
      P(0,0,1,1.15);
      break;
    }
    case 'prairie-reading':{
      for(const j of [-1,1]){
        const pt=(u,v,b)=>{
          const a=j*(.86+4.6-(4.6-.56*v+b)*c(u)),depth=4.8*s(u);
          // Extend only the downhill foot of each steel face into the grade.
          return [a,v?v*5.1816:Math.min(0,g.grade(a,depth)-.01),depth];
        };
        for(const b of [0,.07])G(32,5,(u,v)=>pt(2*u-1,v,b),b?0x88412d:0x713a29);
        G(32,1,(u,v)=>pt(2*u-1,1,v*.07),0x9d5840);
        for(let i=0;i<16;i++){
          const a=i/8-.9375,[xx,,zz]=pt(a,0,0);
          C(xx,zz,.22,.68,5.18,j*a);
        }
      }
      break;
    }
    case 'prairie-cosmos':{
      D(0,0,0,.28,1.64,stone);D(0,0,.28,.22,1.28,bronze,.84);
      U([[-1.48,2.85,0],[-1.65,1.75,0],[-.93,.71,0],[0,.54,0],[1.47,1.39,0],[1.5,2.89,0],[.48,3.76,0]],.19,gold);
      H(0,2.16,0,1.63,.105,gold,.83);
      L([0,.52,1.8],[0,3.85,-1.8],.09,bronze,.04);
      radial(24,a=>L([1.56*c(a),2.16+1.05*s(a),1.15*s(a)],[1.72*c(a),2.16+1.16*s(a),1.27*s(a)],.018,black));
      P(0,0,1.8,2);
      break;
    }
    case 'prairie-galaxy':{
      D(0,0,0,.23,1.55,steel);
      for(const j of [-1,1]){
        const spiral=(u,v)=>{const a=4.9*u+.85,r=.22+1.93*u+v*(.68-.57*u);
          return [j*r*c(a),2.11+j*r*s(a),j*(v-.5)*(.8+u)];};
        G(60,7,spiral,silver);
        for(const v of [0,1])U(g.path(38,t=>spiral(t*38/37,v)),.052,steel);
      }
      L([0,.18,0],[0,2.12,0],.26,steel,.13);
      O(0,2.11,0,.35,.35,.35,silver);P(0,0,1.6,1.72);
      break;
    }
    case 'prairie-sky-landing':{
      radial(12,(a,i)=>{
        const r=1.7+i%2*.65,h=3.62-(i%4)*.4;
        frame(r*s(a),r*c(a),a);
        for(const j of [-1,1])G(12,18,(u,v)=>{
          const t=u*2-1,w=.22+.57*s(v*pi);
          return [t*w,h*v-.36*t*t*v,.9*v*v+.25*t*t+j*.105*(1-t*t)];
        },j>0?silver:steel);
        C(0,.15,1.15,.61,1.8);
      });
      break;
    }
    case 'prairie-floor-clock':{
      D(0,0,0,.06,5.9,stone);H(0,.075,0,5.78,.04,steel,pi/2);
      radial(60,(a,i)=>{
        frame(5.4*s(a),-5.4*c(a),-a);
        B(0,.09,0,.065,.04,i%5?.17:.42,black);
        if(i%5)return;
        const str=String(i/5||12);
        [...str].forEach((n,j)=>{
          for(const k of ['012456','25','02346','02356','1235','01356','013456','025','0123456','012356'][n]){
            const q=+k,m=q%3===0;
            B((j-(str.length-1)/2)*.63+(m?0:q%3===1?-.23:.23),.33,.97+(m?q/6-.5:q<3?-.25:.25),m?.58:.13,.56,m?.14:.5,steel);
          }
        });
        C(0,.97,1.24,1.15,.61);
      });
      break;
    }
    case 'prairie-eagles':{
      for(let i=0;i<3;i++){
        const h=3.4+.76*i;
        frame((i-1)*1.58,i===1?-.69:.3,i-.7);
        D(0,0,0,h-.5,.37,bronze,.24,7);
        for(let j=0;j<7;j++){
          const k=j%2?1:-1,b=h-1.45+j*.17;
          plate([[0,b],[k*(1.44-.1*j),b+1.21],[k*.54,b+.36],[0,b-.35]],.09*j-.27,.115,j%2?light:bronze);
        }
        P(0,0,.43,h-.5);
      }
      break;
    }
    case 'prairie-windform':{
      for(let i=0;i<60;i++){
        const t=i*.508-15,y=.61+.28*c(t*.9),z=1.4*s(.51*t),a=-Math.atan(.714*c(.51*t));
        B(t,y/2,z,.7,y,.86,pale,a);
        B(t,y*.65,z-.38,.68,1.28*y,.28,stone,a);
        C(t,z,.61,1.1,y,a);
      }
      break;
    }
    case 'prairie-canoes':{
      for(let i=0;i<3;i++){
        frame((i-1)*2.35,i===1?-1.6:1,.5*i-.45);
        const boat=(u,v)=>{const t=2*u-1;return [1.83*t,.03+ .44*(1-s(pi*v))+(.44-.15*i)*t**6,.57*c(pi*v)*(1-t**4)]};
        G(24,12,boat,[0xad5232,0xcf9049,0x805038][i]);
        for(const v of [0,1])U(g.path(17,t=>boat(t*17/16,v)),.047,black);
        for(const j of [-1,1])B(.67*j,.29,0,.32,.08,.91,stone);
        C(0,0,3.66,1.1,.5);
      }
      break;
    }
    case 'prairie-core-loc':{
      for(let i=0;i<4;i++){
        frame((i-1.5)*3.11,s(i*3.8),i*.72);
        B(0,1.12,0,2.58,.77,.83,stone);
        for(const j of [-1,1]){
          B(j*.92,1.12,0,.82,2.46,.86,pale,0,0,j*.62);
          B(j*.92,1.12,0,.88,.95,1.24,stone);
        }
        C(0,0,2.65,1.88,2.4);
      }
      break;
    }
    case 'prairie-courtyard':{
      for(const n of [24,32])radial(n,(a,i)=>{
        const r=n===24?4.7:7.1,h=.45+.23*(i%4);
        frame(r*s(a),r*c(a),a);B(0,h/2,0,1,h,.67,[0x865e55,steel,stone,0x595456][i%4]);
        C(0,0,1,.67,h);
      });
      radial(4,a=>{frame(1.36*s(a),1.36*c(a),a);B(0,.81,0,1.29,1.62,.89,pale);C(0,0,1.29,.89,1.62)});
      break;
    }
    case 'prairie-agora':{
      for(let i=0;i<106;i++){
        const a=i*2.39996,r=Math.sqrt(i);
        frame(1.32*r*c(a),2.06*r*s(a),i*1.89);
        const k=[0x743e2a,0x863f2a,0x683925][i%3];
        for(const j of [-1,1]){
          const b=j*.49*s(i);
          L([.23*j,.09,b],[.2*j,1.61,0],.117,k,.218,4);
          F([[.23*j-.12,.105,b-.09],[.23*j+.12,.105,b-.09],[.23*j+.12,.041,b+.34],[.23*j-.12,.041,b+.34]],k);
          P(.23*j,b,.19,1.5);
        }
        G(5,2,(u,v)=>[.5*c(u*pi),1.43+1.31*v,(-.42+.11*v)*s(u*pi)],k);
      }
      break;
    }
    case 'prairie-lituanica':{
      B(0,.22,0,7,.44,2.5,steel);
      for(const j of [-1,1]){
        for(let i=0;i<4;i++)B(j*(.94+i*.62),2.8-i*.43,0,.7,5.12-i*.86,1.42,0x674e49);
        O(j*1.18,2.07,.72,.49,.6,.09,bronze);
        O(j*1.18,2.14,.82,.26,.35,.09,light);
        B(j*2,1.11,.73,1.22,.65,.06,dark);
      }
      D(0,0,.43,2,.65,steel);
      O(0,3.13,0,.79,.79,.79,bronze);
      for(let i=0;i<6;i++)H(0,3.13,0,.8,.019,light,0,i*pi/6,22);
      H(0,3.13,0,.82,.044,gold,1.02);
      C(0,0,7,2.5,2.25);
      break;
    }
    case 'prairie-wallach':{
      plinth(2.09,.99,.98,pale);
      for(const j of [-1,1]){D(j*1.13,0,.11,.25,.26,pale,.48);D(j*1.13,0,.36,.016,.39,steel)}
      O(0,1.19,0,.54,.22,.2,bronze);
      L([.26,1.18,0],[.49,1.51,0],.16,bronze,.105);
      O(.55,1.53,0,.19,.12,.105,light,-.23);
      for(const j of [-1,1]){
        O(.46,1.63,.095*j,.06,.139,.033,bronze,.56);
        O(.59,1.56,.092*j,.021,.022,.017,black);
        U([[-.17,1.13,.15*j],[.17,1.02,.22*j],[.65,1.04,.18*j]],.055,light);
      }
      C(0,0,3.2,1,.45);
      break;
    }
    case 'prairie-snake':{
      const coil=t=>[10*t-5,.29+.59*t**9,1.18*s(t*11)];
      U(g.path(31,t=>coil(t*31/30)),.37,0x549687,false,12);
      for(let i=0;i<62;i++){
        const [a,y,b]=coil(i/62);
        B(a,y+.36,b,.128,.042,.23,i%2?gold:0x206995,i*.32);
        P(a,b,.37,y+.33);
      }
      O(5,.88,-1.18,.69,.44,.47,0x689e65);
      for(const j of [-1,1]){O(5.18,1.08,-1.18+j*.37,.13,.128,.1,gold);O(5.21,1.08,-1.18+j*.45,.041,.09,.033,black)}
      break;
    }
    case 'prairie-lions':{
      for(const j of [-1,1]){
        frame(j*13.1,0,-j*.13);
        plinth(2.1,1.23,3.9);
        // Keep the climb surface on the back and mane above the plinth.
        C(0,-.18,.88,2.12,2.9,0,1.68);
        C(0,1,1.08,1,3.48,0,1.94);
        O(0,2.29,0,.53,.61,1.42,bronze);
        for(const a of [-1,1])for(const b of [-1,1]){
          L([a*.38,1.34,b*1.11+.15*a*j],[a*.35,2.35,b*.87],.145,bronze,.254);
          O(a*.38,1.34,b*1.11+.15*a*j+.09,.18,.12,.27,light);
        }
        O(0,2.71,1,.69,.77,.61,dark);
        radial(12,a=>O(.47*c(a),2.69+.59*s(a),1.29,.16,.22,.2,bronze,a));
        O(0,2.86,1.46,.42,.43,.36,light);
        O(0,2.72,1.78,.28,.17,.19,bronze);
        O(0,2.81,1.94,.122,.075,.05,black);
        for(const a of [-1,1])O(a*.2,2.98,1.75,.066,.043,.05,dark);
        U([[0,2.39,-1],[-.48,1.89,-1.46],[-.72,1.65,-.75],[-.86,1.97+.56*j,-.3]],.078,bronze);
      }
      break;
    }
    case 'prairie-buckingham':{
      // Seat the stone skirt on the downhill side without tilting the pool.
      let bottom=0;
      radial(72,t=>{bottom=Math.min(bottom,g.grade(42*s(t),42*c(t)));});
      D(0,0,0,.43,42,stone,42,72);
      if(bottom<0){
        for(let i=1;i<g.vertices.length;i+=3)if(Math.abs(g.vertices[i])<1e-6)g.vertices[i]=bottom-.01;
      }
      D(0,0,.43,.08,41.4,0x648d91,41.4,72);
      H(0,.52,0,41.62,.38,pale,pi/2,0,84);
      for(let i=0;i<3;i++){
        const r=[15,8.4,3.6][i],y=.51+2.26*i;
        D(0,0,y,1.65,r*.51,stone,r);D(0,0,y+1.65,.38,r,pale);
        H(0,y+1.99,0,r,.22,stone,pi/2);
        D(0,0,y+2,.27,r-.17,0x85a8a9);
      }
      radial(4,a=>{for(const j of [-1,1]){
        frame(23*s(a)+j*2*c(a),23*c(a)-j*2*s(a),a);
        O(0,1.23,0,1.13,1.08,2.6,bronze,0,0,9);
        U([[0,1,0],[0,2.72,1.6],[0,4.12,1.25],[0,3.7,2.55]],.65,bronze);
        for(const q of [-1,1])L([.25*q,4,1.39],[.45*q,5,1.15],.26,light,.03);
      }});frame();P(0,0,42,.72);
      break;
    }
    case 'prairie-storks':{
      // Keep the rim level and extend the stone below the downhill lawn.
      let bottom=0;
      radial(40,t=>{bottom=Math.min(bottom,g.grade(8.6*s(t),8.6*c(t)));});
      if(bottom<0)bottom-=.01;
      D(0,0,bottom,.31-bottom,8.6,stone);
      D(0,0,.31,.1,8.28,0x759093);H(0,.42,0,8.44,.21,pale,pi/2);
      radial(4,a=>{
        frame(2*s(a),2*c(a),a);
        for(const j of [-1,1]){
          L([j*.19,.33,.29],[j*.18,1.4,0],.041,bronze);
          O(j*.31,1.49,-.22,.21,.31,.76,bronze,0,.36,9);
        }
        O(0,1.49,0,.4,.39,.87,light);
        U([[0,1.43,.46],[0,1.86,.82],[0,2.46,.47],[0,2.7,.87]],.136,bronze);
        L([0,2.72,.85],[0,2.06,1.63],.12,bronze,.013);
      });
      frame();radial(19,(a,i)=>{const p=[.78*s(a),2.52+.17*(i%5),.78*c(a)];
        L([0,.32,0],p,.038,bronze);O(...p,.075,.31,.075,dark,0,0,7)});
      P(0,0,8.6,.52);
      break;
    }
    case 'prairie-diver':{
      B(0,.14,0,2.24,.28,1.22,steel);
      // Extend only the underside below the sloping zoo path.
      const bottom=Math.min(0,g.grade(-1.12,-.61),g.grade(-1.12,.61),
        g.grade(1.12,-.61),g.grade(1.12,.61));
      if(bottom<0)for(let i=1;i<g.vertices.length;i+=3)
        if(g.vertices[i]<.001)g.vertices[i]=bottom-.01;
      O(-.24,.99,0,.91,.51,.48,pale,-.16);
      O(.54,.87,0,.64,.33,.355,pale,-.27);
      O(1.04,.68,0,.33,.246,.264,pale,-.19);
      O(1.31,.59,0,.12,.08,.14,steel);
      for(const j of [-1,1]){
        O(-.7,.68,.29*j,.33,.47,.21,pale,-.26);
        O(.52,.53,.28*j,.52,.17,.143,pale,.34);
        O(.96,.87,.18*j,.069,.084,.05,stone);
        O(1.14,.73,.21*j,.024,.024,.024,black);
      }C(.08,0,2.61,1.24,1.35);
      break;
    }
    case 'prairie-siblings':{
      plinth(3.43,.52,1.85);
      for(const j of [-1,1]){
        frame(0,.39*j,j<0?pi:0);
        O(-.16,.84,0,1,.33,.31,bronze);
        O(.58,1.02,0,.41,.37,.31,light,.49);
        O(.86,1.25,0,.264,.238,.24,bronze);
        O(1.06,1.19,.04,.166,.113,.16,light);
        for(const q of [-1,1]){
          O(.77,1.42,q*.17,.092,.114,.07,dark);
          O(1,1.29,q*.178,.042,.028,.026,black);
          L([.55,.75,.2*q],[1.34,.61,.2*q],.122,bronze,.083);
        }
        U([[-.7,.87,0],[-1.31,.65,.1],[-.83,.59,.43],[.08,.57,.41]],.058,bronze);
      }
      break;
    }
    case 'prairie-sunform':{
      D(0,0,0,.24,2.42,stone);
      for(const j of [-1,1])L([j*1.79,.23,0],[j*1.60,2.42,0],.42,pale,.31,8);
      U(g.path(25,(_,i)=>[2.08*c(i*pi/24),2.31,2.08*s(i*pi/24)]),.29,pale,false,9);
      L([0,.2,1.12],[0,3.35,-1.44],.48,stone,.076,6);
      for(let i=0;i<=12;i++){
        const a=i*pi/12;L([1.91*c(a),2.594,1.91*s(a)],[2.21*c(a),2.594,2.21*s(a)],.018,black);
      }P(0,0,2.4,.24);C(0,0,3.8,.8,2.31);C(0,.95,.84,1.10,1.35);
      for(const j of [-1,1])P(j*1.79,0,.42,1.55);
      break;
    }
    case 'prairie-sun-yat-sen':{
      B(0,.21,0,4.4,.42,3,stone);B(0,.23,0,4.08,.4,2.68,0x63878a);
      B(0,.99,0,.85,1.22,.75,pale);B(0,1.12,.39,.54,.56,.04,bronze);
      O(0,1.72,0,.53,.23,.25,bronze);
      portrait(-.59,2.94,bronze,dark);
      B(0,1.79,.195,.36,.096,.07,light);
      for(let i=0;i<4;i++)B(0,1.25-.1*i,.416,.38,.013,.013,gold);
      C(0,0,4.4,3,.44);C(0,0,1,.8,2.3);
      break;
    }
    case 'prairie-fish':{
      // Sink only the basin underside to meet the lowest rim sample.
      let bottom=0;
      radial(40,t=>{bottom=Math.min(bottom,g.grade(3.62*s(t),3.62*c(t)));});
      D(0,0,0,.33,3.62,stone);
      if(bottom<0){
        for(let i=1;i<g.vertices.length;i+=3)if(Math.abs(g.vertices[i])<1e-6)g.vertices[i]=bottom-.01;
      }
      D(0,0,.33,.05,3.4,0x457c8a);
      radial(13,(a,i)=>O(2.66*s(a),.39,2.66*c(a),.28,.02,.12,i%2?gold:red,0,0,7));
      D(0,0,.37,.48,.91,steel);
      figure(.84,3.87,[[-.21,.6,.15],[-.02,.6,.29]],[[.22,.61,.14],[.05,.55,.29]],{k:0xebe4d6,skin:0xc78b65,legs:black});
      O(0,3.13,.82,1.78,.54,.38,0x74a087,-.23);
      plate([[-1.33,3.44],[-2.19,4.16],[-2,3.48],[-2.26,2.96]],.82,.18,steel);
      O(1.36,2.99,1.02,.086,.086,.043,black);
      H(1.69,2.67,.82,.113,.037,bronze,0,pi/2);
      U([[1.69,2.67,.82],[2.09,2.5,.82],[2.42,.4,.82]],.03,0xb7dce0);P(0,0,3.61,.4);P(0,0,.94,2);
      break;
    }
    case 'prairie-cup':{
      D(0,0,0,.19,1.32,stone);D(0,0,.19,.76,.49,stone,.35);
      D(0,0,.65,.27,.45,pale,.88);H(0,.94,0,.85,.062,stone,pi/2);
      figure(.95,1.31,[[-.19,.64,.08],[-.07,.64,.28]],[[.18,.59,0],[.09,.52,.07]],{coat:.22});
      D(-.09,.39,1.76,.166,.061,light,.103);H(-.09,1.932,.39,.105,.013,bronze,pi/2);
      L([-.09,1.89,.49],[-.09,.94,.57],.008,silver);P(0,0,.97,1.04);
      break;
    }
    case 'prairie-drexel':{
      D(0,0,0,.42,7.5,pale);D(0,0,.42,.05,7.14,0x6c9798);
      D(0,0,.46,2,2,stone,.92);D(0,0,2.39,.6,1.07,pale,2.33);
      H(0,3,0,2.33,.11,stone,pi/2);D(0,0,3,1.27,.78,stone,.57);
      O(0,4.52,0,.74,.37,.37,bronze);portrait(1.44,4.12,bronze,dark,0,.02);
      radial(8,a=>{frame(1.45*s(a),1.45*c(a),a);
        O(0,1.53,0,.32,.41,.33,bronze);
        U([[0,1.49,.23],[0,1.84,1.42],[0,.47,2.68]],.038,silver)});
      frame();P(0,0,7.52,.53);
      break;
    }
    case 'prairie-lyre':{
      plinth(3.28,1.3,2.65);
      // Extend only the underside of the level plinth below the sloping garden.
      let bottom=0;
      for(const a of [-1.64,1.64])for(const b of [-1.325,1.325])
        bottom=Math.min(bottom,g.grade(a,b));
      if(bottom<0)for(let i=1;i<g.vertices.length;i+=3)
        if(g.vertices[i]<.001)g.vertices[i]=bottom-.01;
      figure(1.3,4.267,[[-.22,.61,.1],[-.14,.55,.22]],[[.2,.66,.16],[.13,.71,.23]],{coat:.012,hair:light});
      U([[-.69,4.81,1],[-.64,3.92,1],[0,3.48,1],[.64,3.92,1],[.69,4.81,1]],.086,light);
      B(0,4.61,1,1.41,.097,.14,light);
      for(let i=-4;i<=4;i++)L([i*.125,3.55+.057*Math.abs(i),1],[i*.125,4.61,1],.012,gold);
      O(0,3.64,1.09,.2,.27,.102,bronze);
      for(const j of [-1,1])O(.086*j,3.69,1.18,.045,.026,.016,dark);
      break;
    }
    case 'prairie-republic':{
      plinth(4.7,3.048,4.7,pale);
      figure(3.048,7.315,[[-.263,.73,.02],[-.31,.84,.05]],[[.24,.65,0],[.29,.76,.06]],{k:gold,hair:gold,coat:.01});
      O(-2.28,9.74,.38,.64,.64,.64,gold);
      for(const j of [-1,1])plate([[-2.28,10.28],[-2.28+j*.79,10.74],[-2.28+j*.24,10.27]],.38,.16,gold);
      L([2.13,3.06,.46],[2.13,10.15,.46],.078,gold);
      H(2.13,9.53,.46,.54,.093,gold);
      radial(14,a=>L([.47*c(a),10,.5*s(a)],[.68*c(a),10.46,.68*s(a)],.063,gold,.014));
      break;
    }
    case 'prairie-curve':{
      // Seat the lower edge of the steel plate on the sloping lawn.
      const arc=(u,v,d)=>{
        const a=3.1*(u-.5)+.5*v*v,b=1.15*v*v+.44*(u-.5)**2+d;
        return [a,v===0?Math.min(0,g.grade(a,b)-.01):12.192*v,b];
      };
      for(const b of [0,.16])G(12,32,(u,v)=>arc(u,v,b),b?silver:steel);
      for(const a of [0,1]){
        G(1,32,(u,v)=>arc(a,v,.16*u),silver);
        G(12,1,(u,v)=>arc(u,a,.16*v),steel);
      }C(0,.13,3.13,.39,12.19);
      break;
    }
    case 'prairie-grainne':{
      D(0,0,0,.39,.9,stone,.75);
      figure(.39,2.15,[[-.194,.61,.06],[-.093,.55,.14]],[[.31,.77,.02],[.32,1,.12]],{coat:.04,tilt:.13});
      for(let i=-3;i<=3;i++)U([[.051*i,2.47,0],[.073*i,2.35,-.12],[.09*i,1.72,-.19]],.049,dark);
      for(let i=0;i<4;i++)L([.641+i*.034,2.53,.26],[.63+i*.042,2.68-.013*Math.abs(i-2),.27],.018,bronze);
      H(0,1.71,0,.32,.045,light,pi/2);P(0,0,.86,1.41);
      break;
    }
    case 'prairie-andersen':{
      plinth(2.89,1.93,2.66);
      // Seat the downhill rim without changing the level steps or contact.
      let bottom=0;
      for(const a of [-1.445,1.445])for(const b of [-1.33,1.33])
        bottom=Math.min(bottom,g.grade(a,b));
      if(bottom<0)for(let i=1;i<g.vertices.length;i+=3)
        if(g.vertices[i]<.001)g.vertices[i]=bottom-.01;
      chair(1.93,2.44);
      figure(1.93,2.44,[[-.19,.63,.2],[-.14,.57,.32]],[[.21,.63,.14],[.09,.58,.33]],{seat:true,tilt:-.14});
      book(-.09,3.34,.84,.68,light);
      O(-.81,2.17,.6,.34,.24,.54,bronze);
      U([[-.84,2.19,.94],[-.99,2.51,1],[-.79,2.86,.83],[-.57,2.81,.8]],.081,light);
      L([-.58,2.81,.79],[-.38,2.72,.78],.067,bronze,.016);
      break;
    }
    case 'prairie-standing-lincoln':{
      D(0,0,0,.18,3.7,stone);D(0,0,.18,.21,3.22,pale);
      B(0,1.21,0,2.7,1.64,2.95,stone);
      frame(0,-.58);chair(2.03,3.17,bronze);
      O(0,4.75,-.94,.29,.26,.16,light);
      frame(0,.59);figure(2.03,3.41,[[-.2,.61,-.02],[-.1,.49,-.12]],[[.2,.62,.04],[.16,.47,.13]],{beard:.029,coat:.32,tilt:.13});
      for(const j of [-1,1])L([j*.35,4.69,.19],[0,4.09,.41],.054,light);
      frame();C(0,0,2.8,3,2.1);P(0,0,3.71,.39);
      break;
    }
    case 'prairie-seated-lincoln':{
      // Keep both tiers level while seating the full rim on the slope.
      let bottom=0;
      radial(40,t=>{bottom=Math.min(bottom,g.grade(3.8*c(t),3.8*s(t)));});
      if(bottom<0)bottom-=.01;
      D(0,0,bottom,.28-bottom,3.8,pale);D(0,0,.28,.19,3.35,stone);
      B(0,1.17,0,3,1.4,3.2,pale);chair(1.87,3.26,bronze);
      figure(1.87,3.26,[[-.22,.65,.1],[-.21,.56,.26]],[[.2,.64,.11],[.19,.58,.28]],{seat:true,beard:.039,tilt:-.08});
      for(const j of [-1,1]){
        B(.69*j,2.53,.12,.23,1.27,1.44,dark);
        L([.69*j,3.24,-.55],[.69*j,3.24,.94],.14,light);
      }C(0,0,3,3.2,1.9);P(0,0,3.8,.48);
      break;
    }
    case 'prairie-splitter':{
      plinth(2.9,1.07,2);
      figure(1.07,2.62,[[-.22,.66,.1],[-.08,.55,.22]],[[.23,.62,.07],[.18,.51,.19]],{coat:.49,step:.12});
      L([-.91,1.19,.56],[.68,2.79,.55],.06,light);
      plate([[-1.18,1.12],[-.74,1.49],[-.61,1.29],[-.88,1.07]],.56,.18,dark);
      for(let i=0;i<3;i++)L([-1.21,1.19,.18*i],[1.26,1.21,.18*i-.41],.118,bronze,.1,6);
      for(const j of [-1,1])L([j*.28,3.1,.14],[j*.17,2.44,.33],.035,dark);
      break;
    }
    case 'prairie-shakespeare':{
      plinth(2.48,.49,2.17);
      // Extend the lowest course downhill without moving the seat or steps.
      const bottom=Math.min(0,...[-1.24,1.24].flatMap(a=>[-1.085,1.085].map(b=>g.grade(a,b))));
      if(bottom<0){
        for(let i=1;i<g.vertices.length;i+=3)if(Math.abs(g.vertices[i])<1e-6)g.vertices[i]=bottom-.01;
      }
      chair(.49,2.34);
      figure(.49,2.34,[[-.19,.65,.11],[-.16,.59,.26]],[[.22,.62,.2],[.07,.55,.33]],{seat:true,beard:.018,tilt:.12});
      H(0,2.42,.04,.22,.061,light,pi/2);
      for(const j of [-1,1]){
        O(.19*j,1.66,.33,.205,.21,.34,bronze);
        O(.152*j,2.59,-.03,.092,.2,.134,dark);
      }
      book(.12,1.78,.78,.54,bronze);
      L([-.38,1.8,.59],[-.71,2.07,.6],.011,light,.045);
      break;
    }
    case 'prairie-burns':{
      plinth(2.91,2.83,2.59);
      for(const j of [-1,1]){B(0,1.49,1.01*j,1.62,1.23,.07,steel);B(0,1.49,1.06*j,1.51,1.12,.06,stone)}
      figure(2.83,2.56,[[-.21,.61,.08],[-.18,.47,.1]],[[.23,.64,.01],[.049,.69,.15]],{coat:.36,tilt:.1});
      B(-.47,3.98,.26,.33,.42,.1,light,0,-.19);
      plate([[-.34,4.85],[.04,4.47],[.25,4.85]],.24,.052,light);
      L([.57,2.84,-.14],[.51,4,-.21],.23,dark,.14,7);
      break;
    }
    case 'prairie-reuter':{
      plinth(3.1,3.28,3.1,steel);
      radial(4,a=>{frame(0,0,a);B(0,1.72,1.204,1.7,1.41,.041,stone);
        for(const j of [-1,1])B(.94*j,1.67,1.2,.096,1.82,.102,pale)});
      frame();figure(3.28,2.743,[[-.23,.65,.03],[-.12,.62,.17]],[[.2,.59,0],[.21,.44,.08]],{coat:.27,beard:.028});
      B(.54,4.37,.26,.16,.46,.37,light,.39);
      for(let i=0;i<6;i++)O(.03,5.32-i*.103,.33,.027,.027,.027,light);
      break;
    }
    case 'prairie-linne':{
      plinth(3.53,2.92,3.53,pale);
      for(const j of [-1,1])for(const q of [-1,1])D(j*1.44,q*1.44,0,1.4,.48,stone,.36,8);
      figure(2.92,2.74,[[-.19,.57,.12],[-.1,.68,.19]],[[.24,.63,.09],[.1,.59,.19]],{coat:.31});
      for(let i=0;i<6;i++)U([[-.34,5.08,-.06],[-.57,4.58-i*.041,.24],[0,4.49-i*.048,.51],[.32,4.6,.47]],.062,light);
      L([.27,4.51,.54],[.44,5,.58],.018,bronze);
      radial(6,a=>O(.44+.069*c(a),5+.069*s(a),.58,.055,.061,.032,light));
      break;
    }
    case 'prairie-gompers':{
      plinth(1.58,.54,1.31,steel);
      figure(.54,1.72,[[-.21,.64,.09],[-.069,.711,.127]],[[.23,.6,.08],[.136,.56,.185]],{coat:.39,hair:light});
      for(const j of [-1,1]){
        H(.056*j,2.126,.175,.043,.007,bronze,0,0,16);
        plate([[j*.22,1.916],[j*.074,1.91],[0,1.574]],.186,.04,dark);
      }
      B(0,.29,.518,.73,.23,.03,bronze);
      break;
    }
    case 'prairie-hamilton':{
      plinth(3.39,.92,2.51,0x955e51);
      // Seat the lowest course on the lawn while keeping the granite cap level.
      const bottom=Math.min(0,...[-1.695,1.695].flatMap(a=>[-1.255,1.255].map(b=>g.grade(a,b))));
      if(bottom<0){
        for(let i=1;i<g.vertices.length;i+=3)if(Math.abs(g.vertices[i])<1e-6)g.vertices[i]=bottom-.005;
      }
      figure(.92,4.31,[[-.224,.61,.05],[-.18,.46,.11]],[[.19,.67,.16],[.04,.7,.18]],{coat:.31,k:0x796744,hair:0x584930});
      for(const j of [-1,1]){
        plate([[j*.59,4.28],[j*.27,4.38],[0,3.48]],.42,.088,gold);
        L([j*.46,2.24,j*.24],[j*.45,1.02,j*.24],.225,dark,.16);
      }
      L([-.84,2.68,.32],[-.72,3.31,.56],.089,light);
      U([[0,5.03,-.25],[0,4.83,-.42],[0,4.39,-.38]],.12,dark);
      break;
    }
    case 'prairie-rizal':{
      plinth(2.24,1.71,1.93,steel);
      figure(1.71,2.38,[[-.21,.588,.08],[-.084,.65,.175]],[[.19,.65,.02],[.116,.56,.167]],{coat:.28,tilt:-.08});
      B(-.11,3.19,.37,.41,.52,.118,dark,0,.3);
      B(-.11,3.19,.44,.32,.416,.03,light,0,.3);
      for(const j of [-1,1])O(.073*j,3.794,.276,.079,.023,.034,dark,j*.29);
      B(0,.94,.76,1.05,.77,.044,bronze);
      for(let i=0;i<5;i++)B(0,1.16-.103*i,.788,.76-.04*i,.013,.01,gold);
      break;
    }
    case 'prairie-mckinley':{
      for(let i=-12;i<=12;i++){
        const a=i*.115;
        frame(5*s(a),-5*c(a),-a);
        B(0,.47,0,.61,.94,.72,pale);
        B(0,.27,.51,.61,.54,.52,stone);
        C(0,.2,.61,1.22,.97);
      }
      frame();plinth(3.45,2.49,2.86);
      figure(2.49,2.85,[[-.217,.61,.03],[-.246,.496,.126]],[[.22,.61,.11],[.174,.688,.21]],{coat:.335});
      B(-.876,3.17,.14,.62,1.36,.72,dark);
      B(-.876,3.86,.14,.81,.103,.86,light);
      for(let i=0;i<3;i++)B(.55+i*.031,4.49,.61+i*.02,.42,.63,.029,light,.1,i*.105,.21);
      break;
    }
    case 'prairie-humboldt':{
      plinth(3.1,2.64,2.67);
      figure(2.64,2.67,[[-.192,.61,.034],[-.17,.51,.15]],[[.234,.63,.04],[.141,.59,.152]],{coat:.35,hair:light,tilt:.11});
      O(-.67,3.52,-.076,.36,.34,.35,bronze);
      D(-.67,-.08,2.63,.62,.34,dark,.25);
      H(-.67,3.52,-.076,.371,.022,light,1.11);
      L([.14,4.18,.47],[.65,4.37,.48],.079,light);
      for(let j=0;j<5;j++)U([[.33,4.74,-.04],[.52+.04*j,4.06,-.13],[.47+.065*j,3.05,-.31]],.103,bronze);
      break;
    }
    case 'prairie-erikson':{
      O(0,.57,0,1.91,1.22,1.41,stone,.12,0,9);
      O(.83,.81,.23,.92,.85,.91,steel,.16,0,8);
      figure(1.69,2.62,[[-.25,.61,.02],[-.31,.57,.12]],[[.27,.85,.075],[.08,.944,.122]],{coat:.3,beard:.058,step:.139});
      D(0,.03,4.15,.24,.26,bronze,.093);
      L([-.89,.98,.35],[-.82,3.86,.33],.048,dark);
      plate([[-.82,3.71],[-1.18,3.81],[-1.24,3.48],[-.82,3.53]],.35,.09,light);
      B(0,.95,1.29,1.11,.49,.06,bronze);P(0,0,1.77,1.66);
      break;
    }
    case 'prairie-signal':{
      plinth(3.75,1.69,1.92);
      frame(0,0,1.24);mount(1.69,2.19,0,.06,-.69);rider(1.69,2.19,[.24,1.14,.22],0,false);
      L([.51,3.64,.49],[.56,5.23,.48],.027,dark);
      O(.58,5.01,.42,.059,.233,.035,light,.29);
      for(let j=0;j<5;j++)O(.03,4.43-j*.11,-.145-j*.044,.046,.235,.058,bronze,.19,-.69);
      break;
    }
    case 'prairie-sheridan':{
      plinth(4.29,2.35,2.05,steel);
      frame(0,0,-1.16);mount(2.35,2.61,.17,-.07,-.84);
      rider(2.35,2.61,[.22,.82,-.09],.022);
      L([.56,4.51,-.24],[.77,3.31,-1.23],.043,light);
      U([[-.38,5.05,-.13],[-.51,4.52,-.51],[-.4,4.18,-1.21]],.159,bronze);
      D(0,0,5.52,.029,.47,bronze);
      break;
    }
    case 'prairie-logan':{
      plinth(5.27,2.9,2.88);
      frame(0,0,.96);mount(2.9,3.28,.183,.04,-.65);rider(2.9,3.28,[.2,1.077,.23],.013,false);
      L([.54,4.63,.79],[.8,8.32,.55],.052,dark);
      G(22,8,(u,v)=>[.78+.16*s(10*u)+.28*u,8.2-1.26*v-.29*u+.13*s(7*u),.55-2.73*u],bronze);
      O(.8,8.36,.55,.077,.145,.077,light);
      for(const j of [-1,1])U([[.14*j,6.96,-.16],[.31*j,6.59,-.36],[.28*j,6.35,-.44]],.114,dark);
      break;
    }
    case 'prairie-grant':{
      for(const j of [-1,1]){
        for(let i=0;i<13;i++)B(j*4.26,.27+i*.54,0,3.27+.12*(i%2),.53,4.8,i%2?stone:pale);
        C(j*4.26,0,3.45,4.86,7.8);
      }
      for(let i=0;i<21;i++){
        const a=(i+.5)*pi/21;
        B(3.04*c(a),3.19+3.04*s(a),0,.94,.479,5,stone,0,a);
      }
      B(0,7.14,0,12.43,1.34,5.17,pale);C(0,0,12.43,5.17,7.81,0,6.47);
      frame(0,0,1.37);mount(7.81,4.22,0,-.019,-.58);
      rider(7.81,4.22,[.139,.894,.21],.041);
      for(let j=0;j<6;j++)O(0,11.19+.16*j,.474,.047,.051,.05,light);
      break;
    }
    default:return;
  }
  // Joint positions in units of figure height. Arms are independent polylines,
  // so hands can rest on the particular book, cup, reins or staff.
  function portrait(y,h,k,hair,tilt=0,beard=0){
    L([0,y+.75*h,0],[0,y+.89*h,.02*h],.055*h,k,.042*h);
    O(0,y+.911*h,.026*h,.072*h,.09*h,.082*h,k,tilt);
    O(0,y+.948*h,.004*h,.078*h,.061*h,.084*h,hair,tilt);
    L([0,y+.932*h,.098*h],[0,y+.897*h,.119*h],.008*h,k,.015*h,6);
    for(const j of [-1,1]){
      O(j*.069*h,y+.908*h,.015*h,.012*h,.021*h,.016*h,k,0,0,7);
      O(j*.029*h,y+.922*h,.099*h,.015*h,.006*h,.009*h,dark,tilt,0,7);
      L([j*.019*h,y+.937*h,.1*h],[j*.053*h,y+.932*h,.076*h],.006*h,hair);
    }
    if(beard)L([0,y+.877*h,.063*h],[0,y+(.844-beard)*h,.074*h],.061*h,hair,.018*h);
  }
  function figure(y,h,left,right,{k=bronze,hair=dark,tilt=0,beard=0,coat=.45,step=.06,seat=false,legs=k,skin=k}={}){
    const pt=([a,b,z])=>[a*h,y+b*h,z*h];
    for(const j of [-1,1]){
      const knee=pt([j*.094,seat?.48:.27,seat?.28:j*step+.032]),ankle=pt([j*.105,.052,seat?.32:j*step]);
      L(pt([j*.07,.49,0]),knee,h*.078,legs,h*.06);
      L(knee,ankle,h*.06,legs,h*.04);
      O(ankle[0],ankle[1]-.018*h,ankle[2]+h*.032,.05*h,.037*h,.093*h,legs);
      const [elbow,hand]=(j<0?left:right).map(pt);
      L(pt([j*.146,.772,0]),elbow,h*.059,k,h*.044);
      L(elbow,hand,.047*h,k,h*.034);
      O(...hand,h*.034,h*.046,h*.037,skin);
    }
    G(28,14,(u,v)=>{
      const a=u*tau,r=.126+.048*(1-v)**3+.053*v**5+.009*c(11*a);
      return [h*r*c(a),y+h*(coat+(.805-coat)*v),h*(.64*r*s(a)-.024*(1-v))];
    },k);
    O(0,y+.772*h,0,.179*h,.065*h,.094*h,k);
    portrait(y,h,skin,hair,tilt,beard);
  }
  function chair(y,h,k=dark){
    B(0,y+.409*h,.05*h,.41*h,.089*h,.35*h,k);
    B(0,y+.619*h,-.119*h,.44*h,.51*h,.056*h,k);
    for(const j of [-1,1]){
      for(const i of [-1,1])L([j*.17*h,y,(.04+.14*i)*h],[j*.17*h,y+.62*h,(.04+.14*i)*h],.024*h,k);
      B(j*.17*h,y+.615*h,.04*h,.057*h,.047*h,.39*h,k);
    }
  }
  function book(a,y,b,w,k){
    for(const j of [-1,1]){
      B(a+j*w*.246,y,b,w*.5,w*.117,w*.71,k,0,j*.21,.28);
      B(a+j*w*.247,y-.056*w,b,w*.52,w*.034,w*.75,dark,0,j*.21,.28);
    }
  }
  function mount(y,h,stride,head,tail,k=bronze){
    const p=(a,b,d)=>[a*h,y+b*h,d*h];
    O(...p(0,.52,0),.198*h,.218*h,.43*h,k);
    O(...p(0,.54,-.27),.204*h,.237*h,.229*h,k);
    L(p(0,.53,.24),p(0,.86,.42),.185*h,k,.094*h);
    U([p(0,.59,.08),p(0,.83,.23),p(0,.94,.43)],.069*h,dark);
    L(p(0,.881,.413),p(head,.717,.652),.122*h,k,.076*h);
    U([p(0,.66,-.43),p(0,.5,-.58),p(.046,.23,-.63),p(.11,.091,tail)],.054*h,dark);
    for(const j of [-1,1]){
      L(p(j*.054,.92,.418),p(j*.078,1.038,.421),.035*h,k,.006*h);
      O(...p(j*.088,.865,.498),.019*h,.019*h,.021*h,black);
      U([p(head+j*.069,.74,.61),p(j*.132,.53,.31),p(j*.071,.9,.16)],.009*h,dark);
      for(const q of [-1,1]){
        const lift=j===1&&q===1?stride:0;
        const foot=p(j*.114,.04+lift,q*.325+j*.08+lift*.5),knee=p(j*.129,.24+lift*.76,q*.32+.07*q*j+lift);
        L(p(j*.108,.53,.27*q),knee,.094*h,k,.046*h);
        L(knee,foot,.043*h,k,.027*h);
        O(...foot,.051*h,.04*h,.071*h,dark);
      }
    }
    B(...p(0,.695,-.04),.414*h,.083*h,.334*h,dark);
    for(const j of [-1,1]){
      L(p(0,.748,0),p(j*.205,.61,.136),.077*h,k,.056*h);
      L(p(j*.205,.61,.136),p(j*.219,.35,.062),.058*h,dark,.039*h);
      O(...p(j*.219,.35,.089),.053*h,.044*h,.105*h,black);
    }
  }
  function rider(y,h,hand,beard=0,cap=true){
    const p=(a,b,d)=>[a*h,y+b*h,d*h];
    L(p(0,.71,0),p(0,1.05,-.04),.125*h,bronze,.157*h);
    portrait(y+.055*h,1.22*h,bronze,dark,0,beard);
    for(const j of [-1,1]){
      const end=j===1?p(...hand):p(-.07,.9,.16);
      L(p(j*.124,1.018,-.025),p(j*.19,.867,.04),h*.048,bronze,.039*h);
      L(p(j*.19,.867,.04),end,.043*h,bronze,.028*h);
      O(...end,.043*h,.04*h,.043*h,light);
    }
    if(cap){D(0,0,y+h*1.23,h*.017,h*.147,bronze);D(0,0,y+h*1.24,h*.061,h*.089,dark)}
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.57});
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,g.base,z);
  mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
  geometry.addEventListener('dispose',()=>material.dispose());
}
