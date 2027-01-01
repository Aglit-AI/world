import * as T from 'three';
import {box as floor} from '../../../mechanics/climb/solids.js';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Survey dimensions are in metres. Internal profiles, panel counts and colour
// are artistic estimates. Local faces look along +Z before site rotation.
export function adria({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,post,contact,grid,face,block,oval,beam,disk,tube,hoop,path}=g;
  const {sin,cos,PI,abs,pow}=Math, tau=2*PI, both=[-1,1];
  const chalk=0xe9dfcc,stone=0xbcb6ab,shade=0x88847f,white=0xf3f1e9,
    steel=0xc1d3d9,glint=0xeef7fa,iron=0x485862,black=0x262a2c,
    bronze=0x52635c,edge=0x85917b,rust=0x925138,gold=0xc09651;
  // Ruled lofts. Each section is an ordered polygon in local coordinates.
  function loft(rings,c=stone,rim=c){
    face([...rings[0]].reverse(),rim);
    for(let j=1;j<rings.length;j++){
      const a=rings[j-1],b=rings[j];
      a.forEach((p,i)=>{
        const k=(i+1)%a.length;
        face([p,a[k],b[k],b[i]],Array.isArray(c)?c[i%c.length]:c);
      });
    }
    face(rings.at(-1),rim);
  }
  const rect=(a,y,b,w,d)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[a+i*w/2,y,b+j*d/2]);
  const taper=(rows,c,rim)=>loft(rows.map(r=>rect(...r)),c,rim);
  function slab(w,h,d,c=stone,y=0){
    block(0,y+h/2,0,w,h,d,c);
    contact(0,0,w,d,y+h);
  }
  switch(id){
  case 'adria-moslavina':{
    frame(0,0,3.02);
    taper([[0,-.35,0,8,4],[0,.7,0,7,3.6],[0,3.6,0,4,3.4]],shade);
    contact(0,0,7.6,4,3.6);
    for(const s of both){
      const n=s<0?2:3;
      for(let i=0;i<n;i++){
        const y=2.8+i*4.8/n,k=4.65/n;
        loft([[1,y,2.9],[4,y+.2,4.2],[9.98-i*.65,y+2.55,2.7]].map(([a,b,d])=>
          [[0,-1],[k,-1],[k,1],[0,1]].map(([v,t])=>[s*a,b+v,t*d/2])),[stone,chalk,stone,shade],chalk);
      }
      block(0,5.12,s*1.6,5.7,5.72,.68,shade);
      for(let i=-12;i<=12;i++)block(i*.22,5.12,2*s,.14,5.57,.21,stone);
      hoop(0,5.15,2.08*s,2.3,.19,iron);
      for(let i=0;i<24;i++)for(let j=0;j<7;j++){
        grid(2,2,(u,v)=>{
          const t=tau*(i+.96*u)/24,p=1.57*(j+.95*v)/7;
          return [2.23*cos(t)*cos(p),5.15+2.23*sin(t)*cos(p),s*(2.04+.58*sin(p))];
        },[steel,glint,0x849aa6,0xb2b9b9][(i*3+j*j)%4]);
      }
    }
    break;
  }
  case 'adria-stone-flower':{
    for(let i=0;i<6;i++){
      frame(0,0,i*PI/3+.14);
      const petal=(u,v,s)=>{
        const t=u*2-1,q=abs(t),r=2.1+15.2*v*v-.9*q*v;
        return [t*(1+6.5*v*v),7.8+16.2*v-4.2*q*q*v+s*.42,r-.58*s];
      };
      for(const s of [0,1]){
        grid(14,14,(u,v)=>petal(u,v,s),s?shade:chalk);
        grid(14,1,(v,t)=>petal(s,v,t),stone);
      }
      grid(14,1,(u,t)=>petal(u,1,t),chalk);
      taper([[0,-.55,6.8,1,10],[0,2.2,5,1.2,7],[0,5,2.9,1.7,3.8],[0,8.4,1.8,2.2,1.6]],stone);
      contact(0,6.7,1.15,10,2.3);
      contact(0,2.7,1.9,3.8,7);
    }
    break;
  }
  case 'adria-gull':{
    frame(0,0,.68);
    slab(10,.42,9,chalk);
    for(const s of both){
      const rows=s<0?[[0,.4,3,4],[1,7,2.7,5],[2.7,16,2,6],[3.8,26,1.1,4.6],[4.3,32,.13,2]]:
        [[0,.4,3,4],[1.6,8,2.4,5],[4,13,2,5.7],[7,15,1.5,5.3],[14,16,.25,2.5]];
      loft(rows.map(([a,y,w,d])=>[[s*a-w/2,y,-d/2],[s*a-w*.7,y,0],[s*a-w/2,y,d/2],[s*a+w/2,y,d/2],[s*a+w*.7,y,0],[s*a+w/2,y,-d/2]]),[white,chalk,stone,chalk,white,stone],white);
      for(const t of both)tube(rows.map(([a,y,w,d])=>[s*a,y,t*d*.5]),.09,white);
    }
    contact(0,0,3.8,4.5,6);
    break;
  }
  case 'adria-dotrscina':{
    frame(0,0,-1.1);
    slab(1.12,.21,.83,shade);
    for(const s of both){
      const a=[-.14,.16,0],b=[2*s,1.04+s*.18,.17],c=[1.18*s,1.78+s*.22,-.32],d=[.08,1.24,-.77],e=[.45*s,1.12,.74];
      [[a,b,e],[e,b,c],[c,d,e],[e,d,a],[a,d,b],[b,d,c]].forEach((p,i)=>face(p,[iron,glint,steel,0x83a09b,shade,white][i]));
    }
    contact(0,0,3.75,1.42,1.7);
    break;
  }
  case 'adria-podhum':{
    disk(0,0,-.4,21.95,2.15,shade,1.62,13);
    post(0,0,3.1,22);
    for(let i=0;i<13;i++)for(let j=0;j<7;j++){
      const a=j*tau/7+.21*i,r=2.05-i*.036;
      frame(sin(a)*r,cos(a)*r,a);
      const y=1+i*1.65+.15*sin(j*2);
      oval(0,y,0,.88,1.04,.88+.27*sin(i+j),i%3?stone:chalk,0,.21,7);
    }
    break;
  }
  case 'adria-vodice':{
    disk(0,0,-.16,.44,5,stone,4.86);
    post(0,0,4.95,.28);
    disk(0,0,.28,5,.97,chalk,.55);
    post(0,0,1.2,5);
    for(let i=0;i<8;i++){
      frame(0,0,i*PI/4);
      taper([[0,.28,.94,.5,.42],[0,4.6,.57,.44,.38],[0,7,1.15,.88,.7],[0,9,2.22,1.6,.46],[0,10,2.39,.1,.09]],[white,chalk,white,stone],white);
    }
    break;
  }
  case 'adria-zaostrog':{
    frame(0,0,-2.25);slab(4,.24,3,stone);slab(2.5,.53,2,chalk,.24);
    taper([[0,.77,0,1.6,1.4],[0,7,0,.93,.87],[0,9.6,0,.58,.52]],chalk);
    contact(0,0,1.6,1.4,9);
    block(0,1.96,.66,.95,1.48,.12,iron,0,0,-.06);
    for(let i=0;i<11;i++)block(0,2.5-i*.11,.76,.68-i%3*.08,.021,.025,steel);
    for(let i=0;i<6;i++){
      frame(0,0,i*PI/3);
      taper([[0,5.65,.4,.42,.14],[0,8,.76,.78,.57],[0,9.6+i%2*.4,1.66,1.42,.18]],[stone,white,chalk,white],white);
    }
    break;
  }
  case 'adria-sinj':{
    disk(0,0,4.55,.45,1.51,chalk,1.51,3);
    for(let i=0;i<3;i++){
      frame(0,0,PI+i*tau/3);
      const y=grade(0,4);
      taper([[0,y-.3,4,.65,.82],[0,y+.16,4,.74,.88],[0,4.62,.71,2.55,.63]],[shade,stone,chalk,stone],chalk);
      beam([0,y,4.42],[0,4.64,1.05],.07,chalk);
      contact(0,3,1.29,3,3.1);
    }
    break;
  }
  case 'adria-december':{
    frame(0,0,-.27);
    slab(8.2,.24,1.9,shade);
    for(let i=-3;i<=3;i++){
      const a=i*1.09,b=.35*sin(i),h=4.48+.32*cos(i*2);
      for(let j=0;j<2;j++){
        const y=.36+j*(h/2),r=h/2;
        const pts=[[0,0],[.59,.16],[.51,.79],[.12,1],[-.56,.84],[-.51,.19]].map(([u,v])=>[a+u,y+r*v,b+.17*u]);
        for(let k=0;k<6;k++)beam(pts[k],pts[(k+1)%6],.17,k%2?stone:shade,.215,5);
        beam([a,y,b],[a+.12,y+r,b],.019,black);
      }
    }
    contact(0,0,7.9,1.3,4.8);
    break;
  }
  case 'adria-pleso':{
    for(const s of both){
      const rings=path(33,t=>{
        const a=.055+t*PI*1.013,b=sin(a),c=cos(a),r=5.5/Math.max(b,abs(c)),z=s*.8*(1+c)/2;
        return [[2,-1],[2,1],[r,1],[r,-1]].map(([d,j])=>[s*b*d,5.5+c*d,z+j*(1.1-.38*c)]);
      });
      loft(rings,[shade,chalk,stone,chalk],stone);
    }
    contact(0,0,10.9,3.1,3.5);
    break;
  }
  case 'adria-elm':{
    disk(0,0,-.5,14,1.9,stone,1.39,15);
    post(0,0,2.3,14);
    for(let i=0;i<19;i++){
      const a=i*tau/19,r=4.9+cos(3*a),y=grade(r*sin(a),r*cos(a));
      frame(0,0,a);
      taper([[0,y-.34,r/2,.56,r],[0,1.65,1.86,.52,3.7],[0,8,1.36,.39,2.7],[0,13+sin(a*4),1.73,.32,3.4]],[stone,white,chalk,shade],white);
      contact(0,r*.6,.54,r*.78,1.6);
    }
    break;
  }
  case 'adria-istria':{
    disk(0,0,-.24,.49,3.9,stone);
    post(0,0,3.9,.25);
    for(let i=0;i<3;i++){
      frame(0,0,i*tau/3);
      taper([[0,.24,1,3.2,.51],[0,8,1,2.65,.48],[.75,12,1,1.1,.48]],chalk);
      contact(0,1,3.2,.6,8);
      block(0,6,1.26,2.5,3.18,.08,iron);
      for(let j=-6;j<=6;j++)for(let k=0;k<24;k+=2){
        const u=j+2*sin(i+k*.17),d=abs(u),fig=u*u+(k-19)**2<6||d<2&&k>7&&k<17||abs(d-(16-k)*1.6)<1.5&&k>10&&k<17||k<10&&abs(d-5+k*.43)<1.4;
        block(j*.18,4.55+k*.127,1.31,.167,.24,.04,fig?[gold,chalk,rust][i]:[0x405c69,0x63848c,iron][abs(j+k)%3]);
      }
    }
    break;
  }
  case 'adria-dudik':{
    for(let i=0;i<5;i++){
      const a=i*tau/5,r=7.4+.64*sin(a*2),u=r*sin(a),v=r*cos(a),y=grade(u,v);
      frame(u,v,a);
      for(let j=0;j<12;j++){
        const w=3.35-j*.137;
        disk(0,0,y+j*.75,.74,w,[shade,stone,0xa39a90][j%3],w-.13,15);
      }
      disk(0,0,y+8.98,9.02,1.74,0x54867c,.04,16);
      for(let k=0;k<16;k++)beam([1.74*sin(k*PI/8),y+9,1.74*cos(k*PI/8)],[0,y+18,0],.038,bronze,.02,5);
      post(0,0,3.35,y+18);
    }
    for(let i=0;i<8;i++){frame(0,0,i*PI/4);oval(0,.16,.68,.47,.16,.81,chalk,0,0,8)}
    post(0,0,1.44,.31);
    break;
  }
  case 'adria-iron-lace':{
    for(const [x,y,z,w] of [[-2.6,0,0,3],[0,1.33,-.6,3.65],[2.46,0,.6,2.86]]){
      const p=(i,j,k)=>[x+w*(i-.5),y+w*j,z+w*(k-.5)];
      for(const f of [0,1])for(let axis=0;axis<3;axis++){
        const q=(u,v)=>axis===0?p(f,u,v):axis===1?p(v,f,u):p(u,v,f);
        for(let j=0;j<=4;j++){
          beam(q(0,j/4),q(1,j/4),.034,iron,.034,5);
          for(let i=0;i<4&&j<4;i++)for(const t of [0,1])beam(q(i/4,j/4),q((i+t)/4,(j+1)/4),.022,steel,.022,4);
        }
      }
      if(!y)contact(x,z,w,w,w);
      else contact(x,z,w,w,w+y,0,y);
    }
    break;
  }
  case 'adria-ciglenica':{
    slab(2.5,.32,1.78,shade);
    for(let i=0;i<8;i++){
      const y=.32+i*.96;
      block(0,y+.47,0,1.72,.94,.56,bronze);
      for(const s of both)cameo(s*.37,y+.07,.3,.81,.14*sin(i+s),cos(i+s),i%2?edge:0x9a8a64);
      block(0,y,.33,1.79,.045,.11,black);
    }
    contact(0,0,1.8,.78,8);
    break;
  }
  case 'adria-brigade':{
    frame(0,0,-.57);slab(5.1,.22,2.5,stone);
    block(0,1.7,-.68,4.9,3.4,.42,chalk);contact(0,-.68,4.9,.42,3.4);
    for(const s of both){
      block(s*1.07,2,-.44,2,2.19,.1,bronze);
      for(let j=0;j<17;j++)block(s*1.07,2.86-j*.106,-.38,1.4+.18*cos(j),.019,.025,edge);
    }
    for(let i=-1;i<=1;i++){
      let h=1.57-.21*abs(i);
      taper([[i*.79,.22,.47,.73,.72],[i*.75,h,.52,.53,.42],[i*.72,h+.17,.74,.43,.35]],shade);
      block(i*.72,h+.13,1,.37,.45,.36,stone,0,i*.16,.63);
    }
    contact(0,.65,2.35,1.28,1.84);
    break;
  }
  case 'adria-liberation':{
    frame(0,0,-.61);slab(3.7,.54,2.3,shade);
    for(const s of both){
      for(let j=-3;j<=3;j++)block(j*.47,1.44,s*.81,.22,2.16+.2*cos(j),.31,steel,0,.07*j);
      block(s*1.56,1.4,0,.29,2.21,1.55,iron);
    }
    for(let i=0;i<9;i++){
      const x=(i%3-1)*.96,y=1.1+Math.floor(i/3)*.81;
      for(const s of both)beam([x,y,1],[x+s*.45,y+.29+.16*sin(i+s),1.2],.13,glint,.026,5);
      oval(x,y,1.08,.13,.18,.27,steel,0,-.48,7);
    }
    contact(0,0,3.65,2.58,2.8);
    break;
  }
  case 'adria-frieze':{
    for(let i=-4;i<=4;i++){
      const a=i/8,t=.59-a;
      frame(8*(sin(.59)-sin(t)),8*(cos(.59)-cos(t)),t);
      for(let j=0;j<6;j++)block(0,.217+j*.432,0,1,.427,.63,j%2?stone:chalk);
      block(0,1.56,.36,.985,1.66,.14,i===3?iron:bronze);
      cameo(-.22,.79,.46,1.13,.19*sin(i),sin(i),edge);
      cameo(.15,1.17,.49,1.07,.18*cos(i),-cos(i),0x93846a);
      contact(0,.08,1,.87,2.6);
    }
    break;
  }
  case 'adria-slabinja':{
    frame(0,0,-1.42);
    for(let i=0;i<15;i++){
      const r=1.08-i*.065;
      disk(0,0,i,.994,r,i%2?steel:glint,r-.063,5);
    }
    post(0,0,1.17,15);
    loft(both.map(s=>[[-3.9,.05,.24*s],[-1.38,.05,.24*s],[4.43,11.65,.24*s]]),0x912c24,0xcb3829);
    contact(-2.13,0,3.6,.51,2.7);
    break;
  }
  case 'adria-lepoglava':{
    disk(0,0,-.16,.45,2,shade,1.74,8);
    for(let i=0;i<7;i++){
      const a=i*tau/7,h=i===0?5:3.35+sin(a*3);
      frame(0,0,a);
      loft([[[0,.24,0],[.48,.24,.9],[-.48,.24,.9]],[[0,2,.14],[.84,2.5,1.77],[-.78,1.8,2.42]],[[.32,h,1.26],[.38,h-.05,1.29],[.26,h-.05,1.37]]],[iron,steel,glint],white);
    }
    post(0,0,2.46,4.2);
    break;
  }
  case 'adria-danica':{
    frame(0,0,1.35);
    for(const s of both)for(const t of both){
      const x=s*2.54,z=t*2.46,y=grade(x,z);
      block(x,(6.2+y)/2,z,.87,6.6-y,.87,rust);
      contact(x,z,.9,.9,6.3);
      beam([x,3.2,z],[s*1.05,6.5,t*1.05],.42,rust,.42,4);
      block(x,6.8,0,1.38,1.28,7.97,0xac6148);
      block(0,7.48,z,7.96,1.04,.98,rust);
    }
    hoop(0,6.17,0,1.63,.42,0xb76854,PI/2);
    break;
  }
  case 'adria-freedom':{
    for(const s of both){
      frame(0,0,PI-s*.21);
      taper([[s*.26,-.14,0,.54,.98],[s*1.83,5,0,3.68,.55]],chalk);
      block(s*1.31,3.72,.36,2.26,1.78,.19,bronze);
      for(let i=-1;i<=1;i++)cameo(s*1.31+i*.61,2.97,.49,1.39,.16*i,s>0?.95:-.38);
      if(s<0)beam([-2,3.53,.58],[-.61,3.66,.57],.154,bronze,.09);
      contact(s*.96,0,1.92,1,2.74);
    }
    break;
  }
  case 'adria-pomorac':{
    slab(3,.85,5.1,stone);
    for(const s of both){
      for(let j=0;j<37;j++)block(0,j+.5,2.22*s,3,.99,.56,chalk);
      block(1.33*s,18.75,0,.23,36.3,3.91,0x497068);
      for(let i=-3;i<=3;i++)for(let j=0;j<67;j++){
        const y=1.26+j*.533;
        face(path(8,t=>[1.46*s,y+.191*cos(t*tau),i*.53+.191*sin(t*tau)]),j%4?steel:glint);
      }
    }
    block(0,37.5,0,3,1,5,white);contact(0,0,3,5,38);
    break;
  }
  case 'adria-internees':{
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(1.92*a,.815*b))));
    slab(3.84,.63-foot,1.63,shade,foot);
    block(0,1.45,0,.59,2,.5,bronze);
    oval(0,2.16,0,.92,.83,.4,bronze);
    for(let i=0;i<43;i++){
      const t=i*tau/43,r=1.36+.38*cos(t*7);
      beam([.51*sin(t),2.16+.51*cos(t),.14],[r*sin(t),2.16+r*cos(t),.36*sin(3*t)],.133,i%3?bronze:edge,.035,5);
    }
    contact(0,0,3.22,.83,3.41);
    break;
  }
  case 'adria-sea-organ':{
    // Krvavica et al., Ocean Engineering, fig. 2 and table 1. Front
    // crests vary by bay. Positive x runs northwest, +z reaches the quay.
    const [span,depth,bearing]=work.inspectionFootprint;
    frame(0,0,bearing);
    const bay=span/7,crests=[-.05,.20,.35,.50,.65,.81,.95];
    const top=1.55;
    for(let j=0;j<7;j++){
      const a=(3-j)*bay,count=10-j,edge=crests[j];
      const tread=(depth-1.18)/count;
      for(let i=0;i<=count;i++){
        const d=i===count?1.18:tread,b=-depth*.5+tread*i+d*.5;
        const y=edge+(top-edge)*i/count;
        for(let k=-2;k<=2;k++){
          const u=a+bay*k/5;
          block(u,(y-.42)/2,b,bay/5-.012,y+.42,d-.006,(j+i+k)%3?chalk:white);
          block(u,y-.023,b-d*.5,.995*bay/5,.038,.017,stone);
        }
        contact(a,b,bay,d,y);
      }
      const back=depth*.5;
      for(let i=-2;i<=2;i++){
        const u=a+i*1.5,b=back-.61;
        disk(u,b,top+.001,.007,.132,black,.132,12);
        disk(u,b,top+.009,.003,.061,shade,.061,10);
        block(u,top-.088,back-1.187,.33,.073,.02,iron);
      }
      // Bridge coarse DEM elevation differences at the landward edge.
      // Keep the approach beyond the apron on the mapped pedestrian way.
      if(store){
        const run=3.5,end=back+run,far=grade(a,end)+.018;
        const bridge=rect(a,0,(back+end)/2,bay,run);
        face(bridge.map(([u,,v])=>[u,v>end-.01?far:top,v]),stone);
        for(const t of both){
          const u=a+t*bay/2;
          face([[u,top,back],[u,far,end],[u,far-.55,end],[u,-.42,back]],shade);
        }
        const [cx,,cz]=g.point(a,0,back+run/2);
        store.add(floor(x+offset.x+cx,z+offset.z+cz,bay/2,run/2,bearing,
          -Infinity,offset.y+g.base+top,'thing',{tilt:far-top,thick:3}));
      }
    }
    break;
  }
  case 'adria-salutation':{
    // Keep the inlaid glass close to grade on the sloping promenade.
    // Interpolate a sparse grid once, shared by all 300 panels and the bezel.
    const samples=store?Array.from({length:13},(_,i)=>
      Array.from({length:13},(_,j)=>grade(i*2-12,j*2-12))):null;
    function level(a,b){
      if(!samples)return 0;
      const u=a*.5+6,v=b*.5+6,i=Math.floor(u),j=Math.floor(v);
      const line=k=>samples[k][j]*(1-v+j)+samples[k][j+1]*(v-j);
      return line(i)*(1-u+i)+line(i+1)*(u-i);
    }
    grid(90,11,(u,v)=>{
      const a=11*v*sin(u*tau),b=11*v*cos(u*tau);
      return [a,level(a,b)+.035,b];
    },iron);
    for(let i=0;i<300;i++){
      const j=Math.floor(i/30),k=i%30;
      grid(3,1,(u,v)=>{
        const a=(k+u*.976)*tau/30,r=.04+1.078*(j+v*.965);
        return [r*sin(a),level(r*sin(a),r*cos(a))+.055,r*cos(a)];
      },[0x123267,0x235eb0,0x22b9d6,0x7fe1e0,0x6853ba,0xce6996][Math.floor(2.98+2.95*sin(k*.42+j*.66))]);
    }
    for(let i=0;i<120;i++){
      const a=i*tau/120;
      block(10.87*sin(a),level(10.87*sin(a),10.87*cos(a))+.049,10.87*cos(a),.042,.018,i%5?.11:.23,steel,a);
    }
    break;
  }
  case 'adria-grounded':{
    const segments=42, stride=segments+1;
    oval(0,.99,0,1,1,1,0xbf8b39,0,0,segments);
    // Share the bronze sphere's UV seam and poles before averaging normals.
    const south=g.vertices.length/3-stride;
    for(let i=0;i<g.indices.length;i++){
      const j=g.indices[i];
      if(j<stride)g.indices[i]=0;
      else if(j>=south)g.indices[i]=south;
      else if(j%stride===segments)g.indices[i]=j-segments;
    }
    disk(0,0,-.08,.108,.27,0x714e2c,.23);
    for(let i=0;i<32;i++){
      const t=i*2.4;
      grid(4,2,(u,v)=>{
        const a=t+u*.16,b=-.68+.61*sin(i)+.018*v+.026*sin(u*4);
        return [1.002*cos(b)*sin(a),.99+1.002*sin(b),1.002*cos(b)*cos(a)];
      },i%2?0x926729:0xd8ad5b);
    }
    post(0,0,1,1.99);
    break;
  }
  case 'adria-onofrio':{
    // Seat the downhill edge without moving the level basin.
    let foot=-.3;
    for(let i=0;i<16;i++){
      const a=i*PI/8;
      foot=Math.min(foot,grade(4.45*sin(a),4.45*cos(a))-.02);
    }
    disk(0,0,foot,.38-foot,4.45,stone,4.45,16);
    disk(0,0,.38,.36,4.28,chalk,4.36,16);
    disk(0,0,.74,.015,4.03,0x638881,4.03,16);
    disk(0,0,.75,3.47,3.41,stone,3.41,16);
    for(let i=0;i<16;i++){
      const t=(i+.5)*PI/8;
      frame(0,0,t);
      block(0,2.5,3.37,1.18,2.92,.13,chalk);
      disk(.654,3.36,.8,3.32,.094,white,.103,8);
      oval(0,1.88,3.52,.37,.44,.24,stone,0,0,8);
      for(const s of both){
        oval(s*.137,1.98,3.72,.074,.046,.027,shade,0,0,6);
        beam([s*.04,2.04,3.75],[s*.24,2.08,3.65],.055,chalk,.035,6);
      }
      beam([0,2.03,3.75],[0,1.83,3.85],.04,chalk,.094,6);
      beam([0,1.69,3.67],[0,1.69,3.92],.068,iron,.06,7);
    }
    disk(0,0,4.1,.33,3.6,chalk,3.84,16);
    for(let j=0;j<13;j++){
      const r=i=>3.46*Math.sqrt(1-(i/13)**2);
      disk(0,0,4.43+j*.197,.197,r(j),j%2?0xa07960:0xb28a70,r(j+1),24);
    }
    post(0,0,4.4,7);
    break;
  }
  case 'adria-little-onofrio':{
    for(const [y,h,r,t] of [[-.12,.32,1.2,1.16],[.2,.49,1,1.17],[.69,.16,1.19,1.21],[.85,.91,.36,.29],[1.76,.29,.29,.82],[2.05,.13,.83,.79],[2.18,.41,.27,.17],[2.59,.25,.19,.41],[2.84,.41,.41,.02]])disk(0,0,y,h,r,chalk,t,10);
    disk(0,0,.85,.02,1.06,0x739c96);
    for(let i=0;i<10;i++){
      frame(0,0,i*PI/5);
      block(0,.475,1.034,.49,.33,.12,stone,0,0,.3);
      oval(0,1.84,.46,.15,.18,.145,stone,0,0,8);
      beam([0,1.79,.5],[0,1.73,.74],.047,iron);
      for(const s of both)tube([[0,2.13,.73],[s*.12,2.26,.6],[0,2.46,.28]],.042,white);
    }
    post(0,0,1.21,2.2);
    break;
  }
  case 'adria-makarska':{
    for(let j=0;j<11;j++){
      const x=9-j*1.86,z=j<7?-.7+.63*cos(j):1-(j-7)*1.4,h=10-abs(j-6)*7/6,y=grade(x,z);
      frame(x,z,.43+j*.092);
      taper([[0,y-.32,0,.77,2.23],[0,y+h-.48,0,.48,2],[.03,y+h,-.57,.48,.86]],[chalk,white,stone,white],white);
      contact(0,0,.79,2.23,y+h);
    }
    break;
  }
  case 'adria-ski':{
    slab(3.5,.36,1.43,shade);
    for(let i=0;i<3;i++){
      const h=.43+i*.57,x=i*.28-3;
      const ski=(a,b,u,v,w)=>loft([[a,u,.18],[b,v,w]].map(([q,y,d])=>rect(q,y,0,.08,.84).map(([m,n,z])=>[q,n+(m-q)*d*12,z])),[bronze,edge,bronze,iron],edge);
      ski(x,i===2?.42:2.81,h,h+(i===2?.68:1.09),.09);
      if(i===2)ski(.68,3.17,2.09,2.74,.044);
      beam([-.8,.25,0],[-.17,h+.46,0],.22,bronze,.14,6);
    }
    contact(0,0,6,.94,2.7);
    break;
  }
  case 'adria-poet':{
    frame(0,0,-.46);
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(1.115*a,.83*b))));
    slab(2.23,.23-foot,1.66,shade,foot);
    loft([[.2,-.3,.46,.5],[.69,.14,.91,.79],[1.36,0,1.16,.91],[2.01,-.12,.96,.73],[2.35,-.28,.48,.32]].map(([y,x,w,d])=>path(7,t=>[x+w*sin(t*tau),y,d*cos(t*tau)])),[stone,chalk,stone,shade,chalk,white,stone],chalk);
    face([[-.33,1.72,.89],[.1,1.83,.87],[.29,1.1,1.16]],chalk);
    face([[.1,1.83,.87],[.29,1.1,1.16],[.47,1.16,.76]],shade);
    for(const s of both)beam([s*.15,1.59,.87],[s*.64,1.71,.64],.065,shade,.022,5);
    beam([-.19,.9,.82],[.52,.89,.79],.034,shade);
    contact(0,0,2.2,1.96,2.32);
    break;
  }
  case 'adria-milkmaid':{
    frame(0,0,2.02);
    const {arm,head,leg}=carving(.94);
    for(const s of both){
      leg([s*.109,.83,-.05],[s*.121,.47,.12+s*.18],[s*.14,.092,s*.24]);
      tube([[s*.18,1,-.38],[s*.21,1.48,.14],[s*.15,1.21,.29],[s*.21,.94,-.1]],.032,edge);
    }
    disk(0,-.04,.22,.64,.36,bronze,.23,14);
    beam([0,.77,-.1],[0,1.34,.19],.21,bronze,.237);
    oval(0,1.19,-.242,.31,.43,.245,bronze,0,.32);
    for(let i=0;i<8;i++)hoop(0,.943+i*.071,-.32+i*.022,.231,.017,edge,1.89,0,15);
    head([0,1.52,.31],-.13);
    oval(0,1.6,.24,.143,.15,.151,bronze);
    arm([-.19,1.36,.19],[-.31,1.06,.34],[-.17,1.22,.39],-1);
    arm([.19,1.36,.19],[.34,1.07,.24],[.42,.82,.43],1);
    hoop(.44,.68,.5,.103,.014,edge);
    disk(.44,.5,.37,.23,.083,0x927445,.082,8);
    for(const y of [.36,.58])disk(.44,.5,y,.04,.103,black,.09,8);
    for(let j=0;j<12;j++){
      const a=tau*j/12;
      beam([.306*sin(a),.915,-.29+.235*cos(a)],[.244*sin(a),1.47,-.198+.238*cos(a)],.011,edge,.008,5);
      beam([.349*sin(a),.227,-.04+.349*cos(a)],[.217*sin(a),.826,-.04+.217*cos(a)],.014,edge,.007,5);
    }
    post(0,0,.5,1.75);
    break;
  }
  case 'adria-barica':{
    frame(0,0,.82);
    const {head,arm}=carving(.9);
    for(const s of both)oval(.127*s,.08,.14*s,.101,.077,.173,bronze);
    disk(0,0,.155,.84,.385,bronze,.19,19);
    for(let i=0;i<17;i++){
      const a=i*tau/17;
      beam([.376*sin(a),.165,.376*cos(a)],[.186*sin(a),.96,.186*cos(a)],.028,edge,.014,6);
    }
    oval(0,1.15,0,.252,.354,.198,bronze);
    head([0,1.53,.069],.08);
    oval(0,1.58,-.022,.146,.137,.155,bronze);
    tube([[-.16,1.41,0],[.025,1.31,.205],[.17,1.41,0]],.047,edge);
    arm([-.18,1.32,0],[-.37,1.56,.055],[-.28,1.79,.18],-1);
    arm([.18,1.32,0],[.32,1.04,.04],[.32,.75,.12],1);
    disk(0,0,1.685,.29,.245,bronze,.426,22);
    for(let j=0;j<6;j++)hoop(0,1.713+.05*j,0,.268+.032*j,.013,edge,PI/2,0,24);
    for(let j=0;j<11;j++)oval(.27*sin(j*2.4),1.963,.27*cos(j*2.4),.082,.074,.08,edge,0,0,7);
    for(let j=0;j<18;j++){
      const a=tau*j/18;
      beam([.245*sin(a),1.697,.245*cos(a)],[.427*sin(a+.061),1.967,.427*cos(a+.061)],.009,bronze,.011,5);
    }
    post(0,0,.433,2);
    break;
  }
  case 'adria-maiden':{
    frame(0,0,1.21);
    if(store){
      // Irregular outcrop, descending beneath the water.
      loft([[-1.65,1.93],[-.23,1.39],[.022,.61]].map(([y,r])=>path(11,t=>{
        const a=t*tau,f=r*(1+.12*sin(5*a)+.07*cos(3*a));
        return [f*cos(a),y+(r<1?0:.18*sin(3*a)),.84*f*sin(a)];
      })),[stone,shade,0x8d8b81,0xb5a78d],stone);
      post(0,0,1.15,.09);
    }
    const {head,arm,leg}=carving(1.08,0x455953,edge);
    disk(0,0,-.24,.39,.5,iron,.34,8);
    leg([-.08,1.08,0],[-.12,.69,.08],[-.14,.247,.13],.082);
    leg([.09,1.08,0],[.165,.67,-.03],[.19,.247,-.12],.087);
    oval(0,1.11,0,.196,.213,.149,bronze);
    loft([[1.05,0,.181],[1.31,-.04,.146],[1.59,.025,.214],[1.72,.049,.174]].map(([y,x,r])=>path(12,t=>[x+r*cos(t*tau),y,.136*sin(t*tau)])),bronze,bronze);
    head([.056,1.86,.04],-.16);
    for(let i=-3;i<=3;i++)tube([[.05+i*.028,1.94,-.03],[-.036+i*.027,1.79,-.14],[-.36+i*.034,1.54,-.28],[-.6+i*.041,1.43,-.26]],.036,bronze);
    arm([-.151,1.64,0],[-.303,1.37,-.074],[-.36,1.11,-.14],-1,.061);
    arm([.211,1.64,.012],[.49,1.54,.158],[.74,1.619,.32],1,.063);
    oval(.826,1.775,.35,.185,.089,.087,edge,.12);
    oval(.689,1.88,.35,.074,.069,.061,bronze);
    beam([.65,1.882,.35],[.515,1.872,.35],.032,gold,.003);
    for(const s of both){
      beam([.81+s*.043,1.74,.35],[.819+s*.035,1.65,.35],.012,edge);
      face([[.68,1.78,.35],[.863,2.12,.35+s*.31],[1.18,1.98,.35+s*.49],[.93,1.78,.35]],bronze);
    }
    // Separate the primaries and fold the trailing edge back from the beak.
    for(const t of both){
      for(let j=0;j<5;j++){
        const a=.964+.036*j;
        face([[.81,1.784,.35+t*.052],[a,1.97+.097*cos(j*.78),.35+t*(.291+.017*j)],
          [a+.042,1.915+.105*cos(j*.78),.35+t*(.296+.017*j)],[.939,1.778,.35+t*.034]],j%2?edge:bronze);
      }
      oval(.677,1.892,.35+t*.056,.014,.012,.01,black,0,0,5);
    }
    // The hem and hair stream away from the sea together.
    for(let j=0;j<9;j++){
      grid(2,5,(u,v)=>{
        const a=(j+u)*tau/9,r=.217+.066*(1-v)+.021*cos(9*a);
        return [-.081*(1-v)+r*sin(a),.56+.533*v+.037*(1-v)*cos(3*a),.051+.673*r*cos(a)];
      },j%4?bronze:0x465b53);
    }
    post(0,0,.48,2);
    break;
  }
  case 'adria-orlando':{
    frame(0,0,2.84);
    // A low conservation rail in Luža. Only the carving belongs in the Journal.
    if(store){
      const corners=[[-1.43,-1.24],[1.43,-1.24],[1.43,1.24],[-1.43,1.24]];
      for(let j=0;j<4;j++){
        const [a,b]=corners[j],[c,d]=corners[(j+1)%4],y=grade(a,b);
        disk(a,b,y-.06,.81,.036,iron,.036,8);
        disk(a,b,y+.75,.03,.046,steel,.04,8);
        for(const h of [.27,.72])beam([a,y+h,b],[c,grade(c,d)+h,d],.019,iron,.019,6);
      }
      contact(0,0,2.86,2.48,.76);
    }
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(.97*a,.83*b))));
    slab(1.94,.27-foot,1.66,stone,foot);slab(1.56,.33,1.24,chalk,.27);
    block(0,2.71,-.18,1.16,4.29,.82,chalk);
    contact(0,0,1.25,1.26,5);
    for(const s of both){
      disk(s*.544,.256,.64,3.99,.093,white,.093,8);
      beam([s*.54,3.82,.32],[0,4.48,.32],.082,white);
    }
    for(let i=0;i<3;i++)slab(1.34+.086*i,.113,1.15+.08*i,i%2?stone:white,4.831+i*.113);
    const {arm,leg,head}=carving(1.47,chalk,white,shade);
    for(const s of both)leg([s*.176,2.06,.42],[s*.21,1.36,.48],[s*.22,.777,.41]);
    disk(0,.436,1.74,.61,.465,stone,.248,10);
    beam([0,2.14,.45],[0,2.83,.43],.293,chalk,.385);
    head([0,3.178,.463],.087,stone);
    for(let i=-3;i<=3;i++)oval(i*.072,3.314-.014*i*i,.532,.06,.095,.088,stone,0,0,7);
    arm([-.27,2.8,.42],[-.53,2.34,.5],[-.61,2.73,.68],-1);
    arm([.27,2.8,.42],[.47,2.34,.5],[.08,2.37,.72],1);
    beam([-.62,2.58,.71],[-.75,4.35,.71],.048,steel,.018,5);
    beam([-.82,2.94,.71],[-.46,2.96,.71],.044,iron);
    taper([[.3,1.71,.84,.04,.13],[.3,2.16,.84,.71,.13],[.3,2.7,.84,.79,.13]],stone);
    for(let i=0;i<3;i++)block(.3,2.1+i*.22,.919,.52,.105,.041,white);
    break;
  }
  case 'adria-gregory':{
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(1.915*a,1.53*b))));
    slab(3.83,.34-foot,3.06,shade,foot);
    const {head,arm}=carving(4.12,0x34453e,edge);
    for(const s of both)oval(s*.65,.532,1.01,.45,.27,.88,bronze);
    for(let i=0;i<5;i++)oval(-.41-i*.152,.581,1.89-i*.05,.134-i*.012,.139,.214,i?edge:0xe1ac4c);
    loft([[.51,1.8,1.4],[3.95,1.14,.85],[5.54,1.51,1],[6.39,.87,.63]].map(([y,w,d])=>path(26,t=>[w*cos(t*tau),y,d*sin(t*tau)])),0x364b44,bronze);
    for(let i=0;i<18;i++){
      const a=i*tau/18;
      tube([[1.81*sin(a),.59,1.38*cos(a)],[1.37*sin(a+.21),2.56,1.12*cos(a+.21)],[1.15*sin(a),4.27,.87*cos(a)],[1.44*sin(a),5.57,cos(a)]],.112,bronze);
    }
    head([0,6.873,.36],.13);
    for(let i=-3;i<=3;i++)beam([i*.125,6.72,.765],[.09*i,5.49+abs(i)*.2,1.04],.141,edge,.033);
    disk(0,.33,7.13,1.03,.48,bronze,.61,12);
    disk(0,.33,8.16,.34,.61,bronze,.035,12);
    arm([-1.08,5.54,0],[-1.94,5.56,.59],[-1.89,6.92,.91],-1,.121);
    beam([-1.824,7.16,1],[-1.721,7.99,.969],.092,edge,.073);
    arm([1.1,5.63,0],[1.81,4.2,.37],[1.051,4.43,1.13],1,.119);
    block(1,4.87,1.12,1.27,1.69,.34,iron,-.34,.12);
    block(1,4.87,1.31,1.19,1.59,.067,edge,-.34,.12);
    for(const t of both){
      beam([.59,4.87+t*.71,1.23],[1.62,5+t*.71,1.599],.024,bronze);

    }
    block(0,8.348,.513,.068,.307,.079,edge);
    block(0,8.39,.53,.227,.069,.071,edge);
    for(let j=0;j<4;j++){
      const a=7.31+j*.205;
      disk(0,.33,a,.045,.514+.026*j,edge,.521+.026*j,14);
    }
    contact(0,.1,3.56,3.33,6);
    break;
  }
  case 'adria-matos':{
    frame(0,0,.16);
    // Estimated promenade furnishings, entirely behind the seat or at its ends.
    const patina=0x24443f;
    for(const side of both){
      const a=side*1.68,b=-.19,y=grade(a,b);
      disk(a,b,y-.12,.24,.24,shade,.24,8);
      disk(a,b,y+.12,.36,.18,stone,.31,8);
      disk(a,b,y+.48,.065,.33,chalk,.33,8);
      post(a,b,.31,y+.55);
      oval(a,y+.55,b,.32,.14,.32,0x436335,0,0,8);
      for(let j=0;j<12;j++){
        const t=j*tau/12,h=y+.61+.06*sin(5*t);
        oval(a+.24*cos(t),h,b+.24*sin(t),.09,.082,.09,j%3?0xb62e47:0xffdfce,0,0,6);
      }
      const u=side*1.14,v=-.54,k=grade(u,v);
      disk(u,v,k-.09,.4,.135,patina,.092,8);
      disk(u,v,k+.31,2.04,.068,patina,.04,8);
      for(const h of [.33,2.18,2.32])disk(u,v,k+h,.055,.09,gold,.09,8);
      disk(u,v,k+2.35,.13,.07,patina,.19,4);
      disk(u,v,k+2.48,.43,.17,0xffdf98,.24,4);
      for(const [i,j] of [[1,0],[-1,0],[0,1],[0,-1]])
        beam([u+i*.17,k+2.48,v+j*.17],[u+i*.24,k+2.91,v+j*.24],.019,patina,.019,5);
      disk(u,v,k+2.91,.22,.32,patina,.035,4);
      disk(u,v,k+3.13,.105,.046,gold,0,8);
      post(u,v,.13,k+3.24);
    }
    for(const s of both){
      const y=grade(s*1.09,0);
      block(s*1.09,(.449+y)/2,0,.107,.53-y,.5,iron);
      block(s*1.09,.66,-.246,.077,.42,.048,iron);
    }
    for(let j=0;j<4;j++)block(0,.467,j*.13-.19,2.63,.067,.12,steel);
    for(let j=0;j<3;j++)block(0,.61+j*.126,-.256,2.63,.118,.072,steel);
    const {head,leg,arm}=carving(.9,steel,glint,iron);
    oval(-.31,.788,.022,.223,.356,.188,steel,0,-.23);
    head([-.275,1.223,.021],.19,iron);
    for(const s of both)leg([-.31+s*.083,.61,0],[-.31+s*.14,.492,.451],[-.32+s*.176,.089,.622]);
    arm([-.48,1.01,-.09],[-.814,.953,-.19],[-1.1,.958,-.203],-1);
    arm([-.11,1.01,-.05],[.199,.93,-.191],[.506,.903,-.222],1);
    tube([[-.343,1.178,.12],[-.265,1.159,.164],[-.213,1.181,.114]],.013,iron);
    contact(0,0,2.63,.59,.94);contact(-.34,.49,.68,.66,.59);
    break;
  }
  case 'adria-fisherman':{
    let foot=-.12;
    for(let i=0;i<40;i++){
      const t=tau*i/40;
      foot=Math.min(foot,grade(2.59*sin(t),2.59*cos(t))-.01);
    }
    disk(0,0,foot,.31-foot,2.59,stone);
    disk(0,0,.31,.03,2.48,0x689490);
    hoop(0,.34,0,2.51,.099,chalk,PI/2);
    post(0,0,2.6,.38);
    oval(0,.45,0,.82,.29,.66,iron);
    const {head,leg,arm}=carving(.96);
    leg([0,1.03,0],[-.37,.727,.24],[-.1,.74,-.23]);
    leg([.115,1,0],[.46,1.14,.27],[.512,.69,.48]);
    beam([0,1,0],[-.18,1.56,-.19],.154,bronze,.237);
    head([-.166,1.789,-.087],-.37);
    arm([-.34,1.56,-.14],[-.554,1.731,.149],[-.297,1.991,.23],-1);
    arm([.04,1.56,-.13],[.32,1.616,.022],[.29,1.94,.227],1);
    tube([[.53,.75,0],[.54,1,.46],[-.04,1.18,.32],[-.594,1.09,.09],[-.61,1.687,.24],[-.26,2.054,.235],[.12,2.238,.23],[.28,2.015,.231],[.501,1.859,.39]],.043,edge);
    oval(.516,1.852,.38,.083,.047,.066,edge);
    for(let j=0;j<4;j++){
      const a=-.11+j*.075;
      beam([a-.076,1.447,-.01],[a,1.082,.157],.016,edge,.012,5);
    }
    for(const t of both)oval(.534,1.864,.38+t*.046,.019,.014,.014,black,0,0,6);
    post(0,0,.69,2.28);
    break;
  }
  case 'adria-marulic':{
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(1.16*a,.98*b))));
    slab(2.32,.39-foot,1.96,stone,foot);slab(1.73,1.68,1.43,chalk,.39);slab(1.87,.164,1.54,stone,2.07);
    const {head,arm}=carving(1.45);
    disk(0,0,2.23,1.89,.596,bronze,.38,13);
    for(let i=-4;i<=4;i++)beam([.124*i,2.269,.59-.016*i*i],[.084*i,3.947,.34-.009*i*i],.057,edge,.038);
    oval(0,4,0,.411,.395,.299,bronze);
    head([0,4.577,.093],.07);
    disk(0,.081,4.691,.135,.24,iron,.182,12);
    block(.04,3.803,.349,.566,.743,.161,iron,-.21,-.15);
    block(.04,3.803,.446,.52,.687,.048,edge,-.21,-.15);
    arm([-.291,4.107,.02],[-.481,3.691,.12],[-.144,3.777,.482],-1,.131);
    arm([.284,4.113,.02],[.46,3.667,.08],[.22,3.43,.42],1,.127);
    post(0,0,.68,4.83);
    break;
  }
  case 'adria-preradovic':{
    frame(0,0,-2.54);
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(1.545*a,1.435*b))));
    slab(3.09,.35-foot,2.87,shade,foot);slab(2.59,.427,2.29,stone,.35);
    taper([[0,.77,0,2.03,1.93],[0,2.87,0,1.71,1.54]],chalk);
    slab(2.09,.251,1.95,stone,2.87);
    const {head,arm,leg}=carving(1.54);
    for(const s of both)leg([s*.158,4.453,0],[s*.23,3.817,s*.17],[s*.24,3.26,s*.24]);
    disk(0,0,4.12,1.082,.421,bronze,.291,10);
    oval(0,5.108,0,.39,.264,.288,bronze);
    head([0,5.63,.045],-.145,iron);
    for(const s of both){
      beam([0,5.576,.247],[s*.119,5.514,.185],.032,iron,.018);
      for(let j=0;j<6;j++)oval(s*.097,4.65+j*.114,.34,.026,.026,.032,edge,0,0,6);
    }
    arm([-.32,5.161,0],[-.482,4.721,.134],[-.152,4.943,.357],-1);
    arm([.32,5.16,0],[.479,4.723,-.02],[.47,4.332,.132],1);
    beam([.522,4.59,.179],[.614,3.301,-.19],.048,iron);
    post(0,0,.7,5.9);
    break;
  }
  case 'adria-luca':{
    frame(0,0,2.48);
    disk(0,0,0,.15,1.01,stone,.96,24);
    disk(0,0,.15,.04,.86,iron,.86,24);
    block(0,.21,-.28,.89,.22,1.07,shade);
    const {head,arm,leg}=carving(.78);
    for(const s of both){
      leg([s*.12,.59,-.35],[s*.145,.415,.006],[s*.15,.401,-.611]);
      arm([s*.15,.926,.014],[s*.23,.72,.212],[s*.084,.88,.352],s);
      oval(s*.054,.921,.354,.063,.031,.078,edge);
    }
    beam([0,.506,-.363],[0,.868,-.037],.219,bronze,.149,11);
    oval(0,.911,0,.185,.104,.134,bronze);
    beam([0,.93,0],[0,1.063,.18],.067,bronze);
    head([0,1.052,.203],-.1,iron);
    oval(0,1.14,.108,.109,.091,.124,iron);
    tube([[0,.19,.56],[0,.64,.56],[0,.72,.498],[0,.703,.418]],.029,bronze);
    post(0,0,1,1.24);
    break;
  }
  case 'adria-moravice':{
    frame(0,0,-1.79);
    slab(3.55,.22,1.94,stone);slab(3.16,1.38,1.58,iron,.22);
    for(const s of both){
      block(s*1.588,.91,0,.048,.99,1.34,bronze);
      frame(s*1.62*cos(-1.79),-s*1.62*sin(-1.79),0,s*PI/2-1.79);
      for(let j=-1;j<=1;j++)cameo(.393*j,.46,0,.88,-.09,s*.69);
    }
    frame(0,0,-1.79);
    const {head,leg,arm}=carving(1.34);
    leg([.37,2.72,-.19],[.66,2.17,-.18],[.93,1.72,-.33]);
    leg([.19,2.73,-.15],[-.08,2.25,.19],[.17,1.72,.26]);
    beam([.32,2.48,-.17],[.187,3.44,0],.373,bronze,.233,11);
    oval(.191,3.46,0,.343,.186,.194,bronze);
    head([.145,3.861,.049],.32,iron);
    arm([-.082,3.45,0],[-.472,3.71,.082],[-.93,3.82,.18],-1);
    arm([.459,3.44,0],[.884,3.524,.13],[1.29,3.784,.21],1);
    for(const s of both)leg([-.36,1.82,.27],[.065,2.013+s*.172,.394+s*.15],[.62,1.72,.46+s*.139]);
    beam([-.31,1.82,.27],[-.963,2.314,.27],.195,bronze,.289);
    head([-1.211,2.502,.25],.86);
    arm([-.871,2.413,.07],[-.54,2.637,.01],[-.24,2.887,.08],1);
    arm([-.991,2.157,.47],[-1.32,1.983,.498],[-1.48,1.716,.61],-1);
    break;
  }
  case 'adria-delnice':{
    frame(0,0,PI);
    slab(2.81,.21,1.94);slab(2.21,1.62,1.53,shade,.21);
    const {head,arm,leg}=carving(1.44);
    for(const s of both)leg([.324+s*.158,3.103,-.26],[.34+s*.29,2.554,-.19+s*.2],[.37+s*.358,1.956,-.23+s*.23]);
    beam([.345,2.96,-.26],[.215,3.922,-.201],.261,bronze,.332);
    head([.17,4.249,-.18],.06);oval(.16,4.403,-.152,.209,.072,.233,iron);
    arm([-.069,3.88,-.19],[-.275,3.49,.05],[-.114,3.942,.191],-1);
    arm([.505,3.87,-.21],[.802,3.547,.082],[.692,4.001,.169],1);
    beam([-.53,3.928,.19],[.671,4.119,.19],.09,iron,.115);
    beam([.671,4.119,.19],[1.47,4.247,.19],.055,black);
    disk(.42,.19,4.121,.081,.196,iron,.193,12);
    leg([-.331,2.412,.251],[-.867,2.532,.32],[-.931,1.958,.388]);
    leg([-.211,2.343,.27],[.209,2.001,.39],[.651,1.96,.35]);
    beam([-.251,2.319,.26],[-.584,3.081,.381],.223,bronze,.285);
    head([-.723,3.431,.46],.19);
    arm([-.853,3.05,.36],[-1.099,2.861,.551],[-.929,3.374,.648],-1);
    arm([-.341,3.047,.35],[-.122,2.681,.501],[-.614,2.56,.578],1);
    break;
  }
  case 'adria-kranjcevic':{
    frame(0,0,.69);
    slab(1.26,.34,1.08,shade);
    const {head,arm,leg}=carving(1.37);
    leg([-.13,1.56,0],[-.241,1.03,.185],[-.32,.459,.238]);
    leg([.13,1.56,0],[.191,1.04,-.084],[.301,.459,-.233]);
    taper([[.104,.87,-.198,.72,.43],[0,1.64,0,.49,.391],[-.103,2.271,.031,.647,.348]],bronze);
    beam([-.09,2.21,0],[-.167,2.58,.103],.13,bronze);
    head([-.169,2.596,.102],.17,iron);
    for(const s of both){
      face([[s*.22-.092,2.27,.209],[-.049,1.817,.21],[-.083,2.214,.258]],edge);
      beam([-.17,2.532,.278],[-.17+s*.112,2.481,.229],.023,iron,.016);
    }
    arm([-.378,2.212,0],[-.873,2.29,.175],[-1.308,2.573,.259],-1);
    arm([.192,2.21,0],[.398,1.79,-.064],[.232,1.434,.134],1);
    post(0,0,.55,2.83);
    break;
  }
  case 'adria-talaca':{
    slab(6.17,.24,1.9,shade);slab(5.85,.382,1.54,stone,.24);
    const poses=[[-2.392,.23,-.31,2.04],[-1.727,-.07,.26,2.29],[-1.04,.14,-.2,2.17],[-.363,.328,.04,2.53],[.379,.26,.094,2.561],[1.05,-.182,.23,2.32],[1.754,.14,-.264,2.13],[2.393,-.143,.223,2.19]];
    poses.forEach(([a,b,u,h],j)=>{
      const y=.62+h*.803,k=a+u,w=j===1||j===6;
      beam([a,1.64,b],[k,y,b],.209,bronze,.29,8);
      if(w)beam([a,.872,b],[a,1.89,b],.355,bronze,.213,9);
      for(const s of both){
        const knee=[a+s*.174+u*.26,1.21,b+.139];
        beam([a+s*.112,1.763,b],knee,.148,bronze,.12,6);
        beam(knee,[a+s*.181,.69,b+.043*s],.123,bronze,.087,6);
        oval(a+s*.181,.7,b+.132+s*.043,.116,.081,.212,bronze,0,0,6);
        beam([k+s*.229,y-.07,b],[a+s*.328,y-.46,b-.202],.115,bronze,.083,6);
        beam([a+s*.328,y-.46,b-.202],[a,y-.684,b-.251],.091,bronze,.061,6);
        if(j===3||j===4)oval(k+s*.136,y-.143,b+.15,.165,.163,.102,edge,0,0,7);
      }
      beam([k,y-.09,b],[k+u*.23,y+.247,b+abs(u)],.119,bronze);
      const p=k+u*.31,q=b+abs(u),v=y+.244;
      oval(p,v,q,.151,.209,.169,bronze,-u,0,8);
      oval(p,v+.09,q-.042,.159,.137,.163,iron,-u,0,6);
      beam([p,v+.049,q+.149],[p,v-.057,q+.194],.022,edge,.034,5);
      for(const s of both)beam([p+s*.018,v+.037,q+.167],[p+s*.094,v+.046,q+.132],.014,black,.011,5);
    });
    break;
  }
  case 'adria-ban':{
    const foot=Math.min(0,...both.flatMap(a=>both.map(b=>grade(2*a,2.5*b))));
    slab(4,.32-foot,5,shade,foot);slab(3.6,.44,4.53,stone,.32);
    slab(2.88,.32,4.01,chalk,.76);slab(2.49,3.51,3.65,stone,1.08);
    slab(2.77,.27,3.92,chalk,4.59);slab(2.99,.24,4.16,shade,4.86);
    block(0,3,1.84,1.27,.84,.055,bronze);
    for(let j=0;j<3;j++)block(0,3.179-.17*j,1.873,.84-.145*j,.039,.016,gold);
    oval(0,6.932,0,.56,.714,1.569,bronze);
    oval(0,6.989,-1.062,.602,.714,.808,bronze);
    for(const s of both){
      const lift=s<0?.71:0;
      for(const t of both){
        const fore=t>0,k=fore?lift:0,a=s*.36;
        const p=[a,6.842,t*1.109],q=[a*1.12,6.01+k,fore?1.29+k:-1.48],r=[a*1.17,5.29+k,t*1.273+.29*s];
        beam(p,q,fore?.238:.342,bronze,.126);
        beam(q,r,.118,bronze,.085);
        disk(r[0],r[2],r[1]-.19,.218,.161,black,.114,8);
      }
      tube([[s*.12,7.33,-1.58],[s*.15,6.79,-1.99],[s*.12,5.91,-1.83],[s*.25,5.21,-2.05]],.146,bronze);
    }
    beam([0,7.01,.97],[0,8.099,1.494],.579,bronze,.299,12);
    beam([0,8.082,1.451],[0,7.553,2.199],.322,bronze,.216);
    for(const s of both){
      beam([s*.149,8.248,1.53],[s*.237,8.65,1.472],.098,bronze,.016);
      oval(s*.263,8.039,1.778,.063,.062,.071,black,0,0,7);
      oval(s*.167,7.65,2.279,.039,.054,.057,iron,0,0,6);
      tube([[s*.213,7.581,2.084],[s*.435,7.316,1.393],[s*.399,7.83,.513]],.027,edge);
      block(s*.523,7.117,-.247,.12,.846,1.28,iron,0,0,.156);
    }
    for(let j=0;j<8;j++)beam([0,8.21-j*.094,1.284-j*.061],[0,8.09-j*.097,.98-j*.067],.121,iron,.064);
    const {head,leg,arm}=carving(1.53);
    for(const s of both)leg([s*.282,7.618,-.126],[s*.658,7.14,.418],[s*.709,6.508,.154]);
    beam([0,7.48,-.184],[0,8.526,-.24],.323,bronze,.411);
    head([0,8.919,-.195],.137,iron);
    disk(0,-.19,9.047,.25,.207,iron,.243,12);
    beam([-.144,9.16,-.199],[-.409,9.452,-.305],.073,edge,.024);
    arm([.291,8.452,-.164],[.582,8.013,.017],[.409,7.909,.459],1);
    arm([-.292,8.474,-.133],[-.791,8.322,.166],[-1.244,8.308,.529],-1);
    beam([-1.272,8.171,.624],[-1.553,8.511,.586],.036,gold);
    beam([-1.409,8.339,.616],[-2.423,8.506,1.311],.053,edge,.032);
    beam([-2.423,8.506,1.311],[-2.981,8.746,1.659],.032,edge,.004);
    break;
  }
  case 'adria-sisak':{
    slab(3.29,.36,2.88,shade);
    taper([[0,.36,0,2.45,2.15],[0,5.749,0,1.847,1.732]],stone);
    slab(2.068,.251,1.923,chalk,5.749);
    block(0,.925,1.417,7.65,1.85,.659,stone);
    block(0,.948,1.764,7.31,1.52,.104,bronze);
    contact(0,1.417,7.65,.78,1.85);
    for(let j=-6;j<=6;j++)cameo(.541*j,.224,1.824,1.27+.091*cos(2*j),.162*sin(j),.8*sin(4*j));
    const {head,leg,arm}=carving(1.71);
    leg([-.052,7.39,.143],[-.516,6.881,.456],[-.667,6.149,.262]);
    leg([.174,7.378,0],[.686,6.937,-.289],[.937,6.456,-.744]);
    beam([.066,7.111,-.047],[-.347,8.132,.231],.422,bronze,.329,10);
    beam([-.364,8.124,.218],[-.574,8.592,.326],.178,bronze);
    head([-.567,8.628,.34],.216,iron);
    arm([-.64,8.116,.198],[-1.067,8.379,.461],[-1.473,8.626,.727],-1);
    arm([-.048,8.027,.17],[.561,7.894,-.061],[.997,7.438,.063],1);
    for(let j=0;j<4;j++)beam([-.473,8.71,.26],[.124+j*.111,8.467-.071*j,-.194],.089,iron,.022);
    break;
  }
  case 'adria-zdenac':{
    disk(0,0,0,.093,1.765,stone,1.72,32);
    disk(0,0,.089,.683,1.093,bronze,.991,28);
    disk(0,0,.771,.018,.974,iron,.974,28);
    hoop(0,.805,0,.995,.057,edge,PI/2,0,32);
    post(0,0,1.62,1.25);
    const bathers=[[0,0,.977,-.29],[.758,.133,1.095,.02],[1.187,-.132,1.067,.049],[1.927,-.187,.861,-.075],[2.562,.137,1.113,.03],[3.013,-.141,1.084,.03],[3.692,.16,.911,-.123],[4.231,-.096,.956,-.024],[4.97,.121,1.067,.037],[5.421,-.166,1.097,.023]];
    bathers.forEach(([t,u,h,b],j)=>{
      frame(sin(t)*1.167,cos(t)*1.167,t);
      const c=j===0?edge:bronze;
      oval(0,.334,.072,.184,.189,.157,c,0,0,7);
      beam([0,.353,.07],[u,h-.192,b],.127,c,.168,7);
      beam([u,h-.184,b],[u,h,b],.082,c,.069,6);
      oval(u,h,b,.097,.13,.112,c,-u,.29,8);
      oval(u,h+.064,b+.034,.101,.086,.098,j===0?stone:iron,-u,0,7);
      if(!j)beam([0,h-.056,b-.07],[0,.797,-.405],.07,edge,.029);
      for(const s of both){
        const k=[s*.151+u*.62,.187,.264],e=[u+s*.273,h-.294+s*u,.104];
        beam([s*.083,.314,.08],k,.095,c,.074,6);
        beam(k,[s*.294-u,.145,.087],.071,c,.038,6);
        beam([u+s*.11,h-.203,b],e,.061,c,.05,6);
        beam(e,[s*.33+u,h-.22+s*u,j?.028:-.211],.052,c,.032,6);
      }
    });
    break;
  }
  case 'adria-batina':{
    const yaw=-1.128;
    frame(0,0,yaw);
    disk(0,0,0,.48,5.93,shade,5.93,10);
    disk(0,0,.48,.61,5.37,stone,5.37,10);
    post(0,0,5.93,1.09);
    const star=(y,r)=>path(10,(t,i)=>[sin(t*tau)*r*(i%2?.61:1),y,cos(t*tau)*r*(i%2?.61:1)]);
    loft([star(1.09,3.7),star(18.63,1.89)],[chalk,stone],chalk);
    loft([star(18.63,2.053),star(19,2.06)],white);
    post(0,0,3.42,19);
    for(let j=0;j<5;j++){
      const t=yaw+(j+.5)*tau/5;
      frame(1.788*sin(t),1.788*cos(t),t);
      block(0,8.23,.267,1.83,.356,1.059,stone);
      cameo(0,8.39,.479,3.71,.054*sin(j),.39*cos(j),chalk);
      beam([-.736,8.711,.732],[-.33,11.874,.847],.074,stone);
      if(j%2)disk(0,.49,11.774,.147,.398,stone,.322,8);
    }
    frame(0,0,yaw);
    for(const s of both){
      const a=s*2.68,h=3.86+s*.397;
      beam([a,1.09,2.7],[a+s*.271,2.24,3.079],.192,bronze,.273);
      beam([a+s*.271,2.24,3.079],[a,2.747,2.863],.275,bronze,.34);
      beam([a-s*.929,1.09,2.189],[a,2.747,2.863],.178,bronze,.303);
      beam([a,2.61,2.839],[a+s*.313,h,3.344],.394,bronze,.466);
      oval(a+s*.391,h+.391,3.521,.254,.349,.27,bronze,-s*.219,0,8);
      oval(a+s*.388,h+.569,3.53,.304,.169,.312,iron,0,0,7);
      beam([a,h,3.332],[a-.481*s,h-.659,3.816],.151,bronze,.112);
      beam([a+s*.61,h-.08,3.363],[a+s*1.321,h+s*.3,3.924],.162,bronze,.113);
      beam([a+s*1.321,h+s*.3,3.924],[a+s*1.817,h+s*.507,4.556],.116,bronze,.071);
      post(a,3,.942,h+.74);
    }
    const {head,arm}=carving(2.69,bronze,edge);
    beam([0,19,0],[.097,21.636,0],1.083,bronze,.533,11);
    for(let j=0;j<9;j++){
      const t=tau*j/9;
      beam([sin(t),19.061,cos(t)],[.097+.474*sin(t),21.65,.473*cos(t)],.107,edge,.041,5);
    }
    beam([.097,21.433,0],[0,22.947,0],.54,bronze,.71);
    beam([0,22.81,0],[0,23.497,.104],.275,bronze);
    head([0,23.573,.124],.146,iron);
    arm([-.482,22.887,0],[-.938,23.654,.122],[-1.078,24.532,.21],-1);
    arm([.494,22.907,0],[1.199,22.352,.336],[1.517,21.647,.536],1);
    beam([1.664,21.786,.547],[2.338,19.398,.894],.102,edge,.02);
    beam([1.246,21.382,.62],[1.984,21.624,.62],.057,bronze);
    beam([-1.127,24.417,.22],[-1.127,25.431,.22],.094,bronze,.171);
    const tip=j=>[-1.127+sin(PI*j/5)*(j%2?.263:.59),25.41+cos(PI*j/5)*(j%2?.263:.59),.22];
    for(let j=0;j<10;j++)for(const s of both)face([[-1.127,25.41,.22+s*.131],tip(j),tip(j+1)],s>0?edge:bronze);
    break;
  }
  default:return;
  }
  // Small raised silhouettes in the narrative panels, modelled in local relief.
  function cameo(a,y,b,h,lean,reach,c=edge){
    const pt=(u,v,d=0)=>[a+h*(u+lean*v),y+h*v,b+h*d];
    oval(...pt(0,.88),.082*h,.118*h,.06*h,c,-lean,0,7);
    beam(pt(0,.39),pt(0,.75),.086*h,c,.138*h,6);
    for(const s of both){
      const knee=pt(.127*s,.22,.01),elbow=pt(.2*s,.62+reach*s*.15,.03);
      beam(pt(.05*s,.43),knee,.068*h,c,.04*h,5);
      beam(knee,pt(.19*s,0),.046*h,c,.024*h,5);
      beam(pt(.1*s,.71),elbow,.049*h,c,.033*h,5);
      beam(elbow,pt(.29*s,.6+reach*s*.36,.05),.038*h,c,.025*h,5);
    }
  }
  // Joint positions in metres, authored separately for each pose. Sizes in
  // units of a 1.8 m adult. Keep facial relief legible at phone resolution.
  function carving(s=1,c=bronze,l=edge,d=black){
    function head([x,y,z],tilt=0,hair=c){
      const p=(u,v,w)=>[x+s*(u*cos(tilt)-v*sin(tilt)),y+s*(v*cos(tilt)+u*sin(tilt)),z+s*w];
      // Let the jaw narrow below the cheekbones. Rounded planes under
      // the lids catch the fill light without extra eyes or light sources.
      const planes=[[-.138,.036,.047,.052],[-.111,.068,.073,.038],
        [-.052,.089,.098,.016],[-.009,.106,.112,.003],[.035,.109,.119,0],
        [.099,.095,.102,-.017],[.147,.049,.066,-.024]];
      grid(14,planes.length-1,(u,v)=>{
        const [y,w,d,b]=planes[Math.round(v*(planes.length-1))];
        return p(w*sin(tau*u),y,b+d*cos(tau*u));
      },c);
      oval(...p(0,.074,-.032),.116*s,.098*s,.122*s,hair,tilt,0,9);
      for(const i of both){
        // Brow, hollow of the temple, eyelid, cheek and lip corners.
        const brow=p(.049*i,.036,.117),corner=p(.073*i,.012,.091);
        face([p(.012*i,.019,.121),brow,p(.081*i,.026,.083),corner,p(.041*i,.016,.117)],l);
        face([p(.014*i,.005,.12),p(.043*i,.012,.115),corner,p(.047*i,-.001,.114)],d);
        face([p(.016*i,-.009,.113),p(.046*i,-.002,.115),corner,p(.078*i,-.036,.084),p(.047*i,-.046,.107)],c);
        face([p(0,.026,.121),p(.012*i,.023,.116),p(.021*i,-.033,.122),p(0,-.034,.153)],c);
        face([p(0,-.034,.153),p(.021*i,-.033,.122),p(0,-.048,.124)],l);
        face([p(0,-.064,.123),p(.016*i,-.062,.122),p(.034*i,-.071,.111),p(0,-.072,.122)],c);
        face([p(0,-.072,.122),p(.034*i,-.071,.111),p(.017*i,-.077,.118),p(0,-.078,.121)],d);
        face([p(0,-.078,.121),p(.024*i,-.075,.116),p(.016*i,-.087,.111),p(0,-.087,.116)],l);
        oval(...p(i*.104,-.019,.004),.017*s,.031*s,.018*s,c,tilt,0,6);
      }
      // Short neck tucked into the collar. Varying arm positions do not
      // require a separate skeleton or a joint update every frame.
      beam(p(0,-.088,-.009),p(0,-.241,-.028),s*.061,c,s*.083,8);
    }
    function arm(a,b,q,i,r=.082){
      beam(a,b,s*r,c,s*r*.73,8);
      const f=new T.Vector3(...q).sub(new T.Vector3(...b)).normalize();
      const side=new T.Vector3(0,0,1);
      if(abs(f.z)>.92)side.set(0,1,0);
      side.cross(f).normalize().multiplyScalar(i);
      const palm=new T.Vector3().crossVectors(f,side).multiplyScalar(i);
      const p=(t,u=0,v=0)=>q.map((x,j)=>x+s*(f.getComponent(j)*t+side.getComponent(j)*u+palm.getComponent(j)*v));
      const mid=b.map((x,j)=>x+.31*(q[j]-x));
      beam(b,mid,s*r*.755,c,s*r*.816,7);
      beam(mid,q,s*r*.816,c,s*.036,7);
      // Keep knuckles in the plane of the palm, even for outstretched arms.
      beam(q,p(.073),.037*s,c,.043*s,7);
      for(let j=0;j<4;j++){
        const u=(j-1.5)*.019,end=.147-.011*abs(j-1);
        const knuckle=p(.105,u*1.085,.006);
        beam(p(.059,u),knuckle,s*.011,c,s*.01,5);
        beam(knuckle,p(end,u*1.095,.018+.004*j),s*.01,l,s*.007,5);
      }
      beam(p(.027,.026),p(.087,.053,.026),s*.017,c,s*.011,6);
    }
    function leg(a,b,q,w=.116){
      beam(a,b,s*w,c,s*w*.77,8);
      beam(b,q,s*w*.77,c,s*w*.55,8);
      oval(q[0],q[1]-.027*s,q[2]+.057*s,.084*s,.064*s,.16*s,c,0,0,7);
    }
    return {head,arm,leg};
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.59,metalness:.14
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
