import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// One local, metre-based mesh per mounted work. Photos, map sources and
// estimated dimensions are on the matching record. No per-frame callbacks.
export function mexplaza({id,x,z,work},ground,{parent},store,offset){
  const g=carvedStone(x,z,ground,store,offset);
  const {frame,face,grid,block,oval,beam,disk,hoop,contact,post}=g;
  const {sin,cos,PI}=Math, tau=2*PI, signs=[-1,1];
  const bone=0xfaf9ee, paper=0xe6e7df, cool=0xc6cdd1, ink=0x343638,
    concrete=0xc5bfb2, ash=0x918d85, cream=0xe5dbca, iron=0x403e3e;
  frame(0,0,work.yaw);
  const line=(pts,r,c,n=6)=>{
    for(let i=1;i<pts.length;i++)beam(pts[i-1],pts[i],r,c,r,n);
  };
  function loft(rows,colors,cap){
    face(rows[0].slice().reverse(),cap);
    for(let j=1;j<rows.length;j++){
      const a=rows[j-1],b=rows[j];
      a.forEach((p,i)=>{
        const k=(i+1)%a.length;
        face([p,a[k],b[k],b[i]],colors[i%colors.length]);
      });
    }
    face(rows.at(-1),cap);
  }
  const rect=(x,y,z,w,d)=>[[-1,-1],[-1,1],[1,1],[1,-1]].map(([i,j])=>[x+i*w/2,y,z+j*d/2]);
  function pillar(rows,colors){
    loft(rows.map(r=>rect(...r)),colors,colors[1]||colors[0]);
  }

  // Papyro. Coordinates are hundredths of each figure's height. Each fold
  // has an independent outline and a ridge or a flat field for the print.
  const unit=(work.height||work.estimatedHeight)/100;
  const metric=arr=>arr.map(a=>a*unit);
  const panel=(points,c)=>face(points.map(metric),c);
  function fold(outline,depth,ridge,colors=[paper,bone,cool,0xd9dcda]){
    const a=outline.map(([u,v,w=depth])=>[u,v,w]);
    for(const s of signs){
      const points=a.map(([u,v,w])=>[u,v,s*w]);
      if(ridge){
        const [u,v,w]=ridge;
        points.forEach((p,i)=>panel([p,points[(i+1)%points.length],[u,v,s*w]],colors[i%colors.length]));
      }else panel(points,s===1?colors[0]:colors[1]);
    }
    a.forEach(([u,v,w],i)=>{
      const [p,q,d]=a[(i+1)%a.length];
      panel([[u,v,w],[p,q,d],[p,q,-d],[u,v,-w]],colors[(i+2)%colors.length]);
    });
  }
  // Broken whorls on the main sheet, drawn as narrow curved ribbons.
  // The motif is illustrative, with no biometric data.
  function print(u,v,w,r,angle=0,slope=0){
    for(const s of signs)for(let j=0;j<10;j++){
      const start=.94*j+(j%3)*.13;
      grid(22,1,(t,b)=>{
        const theta=start+t*(tau-.22-j*.018);
        const R=r*(.12+.092*j+.047*b+.022*sin(theta*3+j*.23));
        const a=R*.71*cos(theta),h=R*sin(theta);
        const dx=a*cos(angle)-h*sin(angle),dy=a*sin(angle)+h*cos(angle);
        return metric([u+dx,v+dy,s*(w+.11+dx*slope)]);
      },ink);
    }
  }
  // A folded plate with a return along its perimeter.
  function plate(pts,shift,c,edge){
    const back=pts.map(p=>p.map((v,i)=>v+shift[i]));
    face(pts,c);face(back.slice().reverse(),c);
    pts.forEach((p,i)=>{
      const j=(i+1)%pts.length;
      face([p,pts[j],back[j],back[i]],edge);
    });
  }
  switch(id){
  case 'mexplaza-avion':{
    // Outer wing points sit just above grade. The central pleat projects forward.
    for(const s of signs){
      const nose=[-.66,5.8,0],tip=[1.2*s+.45,.025,-.29],a=[.49,.29,.44],b=[.28,1.62,.34];
      plate([nose,tip,b],[0,0,-.065],s===1?bone:paper,cool);
      plate([tip,a,b],[0,0,-.066],s===1?paper:cool,ash);
      if(s===1)plate([nose,b,a,[.48,.25,.12]],[.033,0,-.03],cool,paper);
      block(tip[0],0,tip[2]-.03,.09,.07,.11,ash);
      beam(nose,tip,.014,cream,.02,5);
      beam(tip,b,.012,0xa7adae,.009,5);
    }
    // Project the ink directly onto the sloping right wing.
    const plane=new T.Plane().setFromCoplanarPoints(new T.Vector3(-.66,5.8,0),
      new T.Vector3(1.65,.025,-.29),new T.Vector3(.28,1.62,.34));
    for(let j=0;j<10;j++)grid(24,1,(t,b)=>{
      const a=t*6+j*.53,r=.044+j*.035+.017*b;
      const X=.6+.65*r*cos(a)-.22*r*sin(a),Y=1.95+r*sin(a);
      const n=plane.normal;
      return [X,Y,.005-(n.x*X+n.y*Y+plane.constant)/n.z];
    },ink);
    contact(.42,0,2.38,.64,.34);
    break;
  }
  case 'mexplaza-conejo':{
    fold([[-19,0],[16,0],[19,10],[9,32],[-3,38],[-15,22]],10,[4,14,16]);
    fold([[-18,1],[-8,18],[3,29],[-3,4]],11,[0,11,17]);
    fold([[-7,35],[9,31],[4,48],[-13,49]],8,[-6,42,11]);
    fold([[-21,53],[-12,41],[3,45],[9,61],[-8,68],[-20,59]],9);
    fold([[-17,62],[-17,99,1],[-5,78],[-3,64]],4,[-12,71,8]);
    fold([[-5,64],[1,100,1],[10,72],[8,59]],5,[4,70,9]);
    fold([[14,9],[23,17,2],[14,23]],6,[17,17,9]);
    print(-6,55,9,8.7,-.22);
    contact(0,0,1.34,.99,.64);
    break;
  }
  case 'mexplaza-paloma':{
    fold([[-34,0],[12,0],[29,16],[-27,22]],12,[-16,7,17]);
    fold([[-55,46],[-28,8],[32,14],[12,61],[-48,94]],11,[-18,33,21]);
    fold([[0,48],[34,12],[71,12,3],[43,39]],9,[27,27,14]);
    fold([[-47,97],[6,74],[75,21],[8,32],[-21,51]],23);
    fold([[-48,97],[-70,81,1],[-54,80]],6,[-55,87,9]);
    fold([[-54,80],[-47,97],[-33,68],[-55,46]],11,[-44,73,15]);
    print(0,56,23,10,.46);
    contact(-.3,0,1.56,.8,.5);
    break;
  }
  case 'mexplaza-chihuahua':{
    fold([[-39,2],[-17,24],[19,25],[44,14],[47,0],[13,7],[-15,6]],10,[-8,14,18]);
    fold([[-40,0],[-22,1],[-11,29],[-32,34]],12,[-31,11,18]);
    fold([[17,9],[43,0],[49,20],[37,32]],12,[35,14,17]);
    fold([[37,19],[58,47,1],[51,10]],6,[46,23,10]);
    fold([[-35,15],[-12,21],[3,48],[-24,60],[-46,37]],20);
    fold([[-68,49,6],[-41,35],[-11,53],[-17,74],[-46,72]],15,[-43,56,22]);
    fold([[-74,53,2],[-63,43],[-49,51],[-56,62]],10,[-62,53,15]);
    for(const s of signs){
      const ear=[[-41,67,s*13],[-6,100,s*35],[0,72,s*25],[-14,55,s*16]];
      panel([ear[0],ear[1],ear[3]],bone);panel(ear.slice(1),cool);
      panel([ear[0],ear[1],[-25,73,s*5]],paper);
    }
    print(-21,34,20,8.6,.48);
    contact(-.73,0,.72,.85,.69);contact(.98,0,.9,.78,.43);
    break;
  }
  case 'mexplaza-beagle':{
    fold([[-45,0],[57,0],[43,25],[7,40],[-34,38]],17,[11,19,23]);
    fold([[38,16],[58,0],[69,39,2],[52,29]],10,[53,17,14]);
    fold([[-43,0],[-23,0],[-6,27],[-40,49]],15,[-26,14,22]);
    fold([[-57,18],[-38,50],[-18,37],[-34,12]],11,[-45,19,18]);
    fold([[-44,34],[-17,26],[-27,63],[-54,57]],13,[-34,44,17]);
    fold([[-82,69,4],[-51,53],[-25,57],[-36,99],[-65,87]],16,[-57,74,22]);
    fold([[-37,99],[-11,86],[11,38],[-12,23],[-36,42]],24);
    fold([[-37,99],[-35,42],[-45,48]],22,[-40,71,27]);
    print(-16,58,24,11,.33);
    contact(.1,0,2.52,.93,.69);
    break;
  }
  case 'mexplaza-barco':{
    // Open hull, doubled rim and four inner folds.
    for(const s of signs){
      const l=[-130,72,1*s],r=[130,72,1*s],k=[0,56,36*s],p=[0,0,19*s];
      panel([l,k,p,[-45,5,11*s]],bone);
      panel([p,k,r,[45,5,11*s]],paper);
      panel([[-130,72,1*s],[0,56,36*s],[0,54,33*s],[-125,69,1*s]],cool);
      panel([[130,72,1*s],[0,56,36*s],[0,54,33*s],[125,69,1*s]],cool);
      panel([[-59,36,0],[0,100,0],[0,42,24*s]],paper);
      panel([[59,36,0],[0,100,0],[0,42,24*s]],bone);
      // Follow the plane through port tip, rim midpoint and keel.
      for(let j=0;j<10;j++)grid(20,1,(t,b)=>{
        const a=t*6+j*.7,r=1.6+j*1.4+b*.68,X=-47+.72*r*cos(a),Y=39+r*sin(a);
        return metric([X,Y,s*(19+Y*17/56+X*(18+72*17/56)/130+.18)]);
      },ink);
    }
    for(const s of signs){
      panel([[0,0,19],[45*s,5,11],[45*s,5,-11],[0,0,-19]],cool);
      panel([[45*s,5,11],[130*s,72,1],[130*s,72,-1],[45*s,5,-11]],cool);
    }
    block(0,.04,0,1.75,.1,.86,paper);
    contact(0,0,2,.87,.33);
    break;
  }
  case 'mexplaza-ardilla':{
    fold([[-31,0],[5,0],[28,20],[24,46],[-6,62],[-28,29]],16,[4,23,24]);
    fold([[9,18],[33,28],[30,62],[16,80],[7,64]],12,[21,43,19]);
    fold([[9,61],[15,86],[31,100],[51,97],[64,79],[63,63],[44,68]],14,[34,82,23]);
    fold([[-34,20],[-8,13],[14,39],[4,68],[-27,67]],25);
    fold([[-23,32],[-44,45],[-51,56],[-35,54],[-18,46]],13,[-36,48,19]);
    fold([[-56,62,4],[-34,53],[-13,64],[-18,85],[-36,79]],17,[-32,69,22]);
    fold([[-32,74],[-20,94,3],[-15,77]],10,[-22,80,16]);
    print(-10,45,25,10,-.3);
    contact(-.3,0,1.6,1.2,.7);
    break;
  }
  case 'mexplaza-coyote':{
    fold([[-26,2],[19,1],[26,19],[14,38],[-6,50],[-25,33]],11,[6,18,18]);
    fold([[14,4],[50,0],[56,29,2],[39,14],[19,18]],8,[36,7,12]);
    fold([[-31,0],[-18,0],[-11,32],[-29,45]],12,[-21,13,16]);
    fold([[-25,22],[-5,18],[12,38],[-9,68],[-21,81],[-37,48]],19);
    fold([[-37,48],[-22,100,3],[-16,93],[-14,67]],9,[-26,72,15]);
    fold([[-23,83],[2,65,2],[-15,65]],14,[-11,71,20]);
    print(-14,41,19,11,.29);
    contact(-.17,0,2.12,.92,.8);
    break;
  }
  case 'mexplaza-gato':{
    fold([[-39,0],[27,0],[23,30],[-6,63],[-26,49]],14,[-7,22,24]);
    fold([[-39,1],[18,31],[27,0]],17,[9,9,24]);
    fold([[21,17],[47,57,3],[51,51,2],[25,11]],8,[36,37,12]);
    fold([[-33,23],[8,44],[-9,66],[-35,69]],25);
    fold([[-36,57],[-9,54],[-7,86],[-36,86]],19,[-22,68,22]);
    for(const a of [-36,-19])fold([[a,82],[a+12,82],[a+(a===-36?0:12),100,2]],14,[a+5,85,19]);
    print(-15,49,25,10,-.26);
    contact(-.15,0,1.91,1,.65);
    break;
  }
  case 'mexplaza-jirafa':{
    for(const s of signs)for(const a of [-1.18,1.33]){
      const b=s*.49;
      pillar([[a,0,b,.31,.32],[a*.98,1.6,b,.38,.36],[a*.92,3.65,b*.76,.69,.54],[a*.86,4.35,b*.6,.69,.59]],[bone,paper,cool,paper]);
      contact(a,b,.38,.36,3.52);
    }
    fold([[-17,37],[11,34],[17,43],[5,48],[-14,52]],6,[-4,42,9]);
    fold([[-16,43],[-6,46],[-18,92],[-23,91]],4,[-13,60,6]);
    fold([[-19,36],[-7,40],[-7,51],[-15,55],[-21,48]],10);
    fold([[-34,89,1],[-22,87],[-17,93],[-21,97],[-29,94]],4,[-24,92,6]);
    for(const s of signs){
      panel([[-21,94,s*2],[-16,100,s*5],[-17,92,s*2]],bone);
      beam([-2.26,9.48,s*.18],[-2.21,9.95,s*.23],.051,paper,.042);
    }
    print(-14,46,10,4.4,-.23);
    break;
  }
  case 'mexplaza-polvos':{
    // Broad rough wall, thin return fin and cantilever through the fork.
    const chalk=[cream,concrete,ash,0xd4cbb9];
    pillar([[-5.5,-.14,-.6,1.7,1.45],[-5.25,9.45,-.82,1.72,1.69]],chalk);
    pillar([[.1,-.12,.74,4.2,2.48],[.18,6.65,.52,.87,1.45],[-.6,12.9,.16,.61,.92],[-.26,15,.14,.045,.75]],chalk);
    pillar([[.26,5.6,.25,.38,.76],[.53,11,.11,.94,.85],[.45,13.48,.08,1.17,.61]],chalk);
    pillar([[-7.62,4.25,-1.65,.5,2.64],[-7.5,7.98,-1.65,.38,2.79],[-7.34,8.9,-1.65,.35,.08]],chalk);
    plate([[-8.94,4.8,.28],[-4.1,3.92,.31],[1.55,3.89,.34],[8.94,5.57,.19],[-2,5.28,.32]],[0,0,-1.7],concrete,cream);
    plate([[-1,5.08,2.74],[1,4.22,2.48],[1,5.55,-3.41],[-.7,5.68,-3.1]],[0,-.32,0],cream,ash);
    // Broken aggregate on the broad triangular section and upright.
    for(let j=0;j<156;j++){
      const t=(j*.618034)%1,w=sin(77*j)*.95,Y=t*6.4;
      const [u,y,d]=j%3?[.1+.08*t+w*(2.06-1.65*t),Y,1.96-.7*t]:[-5.5+.25*t+w*.8,t*9.38,.12-.1*t];
      face([[u-.11,y,d],[u+.16,y+.08,d],[u+.04,y+.18,d+.12]],j%4?0xb2a998:cream);
    }
    contact(-5.48,-.6,1.8,1.49,9.45);
    contact(.1,.74,4.15,2.42,1.55);
    break;
  }
  case 'mexplaza-ariadna':{
    block(0,.43,0,11.6,1.14,.64,concrete);
    contact(0,0,11.6,.64,1);
    contact(0,0,8,.35,7,0,1);
    for(const s of signs){
      const d=s*.158;
      for(const i of signs){
        block(i*3.96,4,d,.08,6,.034,paper);
        block(0,4+2.96*i,d,8,.08,.034,bone);
      }
      // Curved strands clipped inside both plates. Open air between the
      // ribbons makes a changing negative when looking through both sheets.
      for(let j=0;j<73;j++){
        const a=j*2.39996,r=.18+(j%21)*.052,wide=.024+.009*(j%5);
        const pt=t=>[3.89*Math.tanh(1.36*r*cos(a+t*3.7)+.58*sin(a*4)+.42*sin(8*t+a)),
          4+2.88*Math.tanh(1.42*r*sin(a+t*4.8)+.66*cos(a*3)-.48*cos(9*t-a))];
        grid(23,1,(t,b)=>{
          const [u,y]=pt(t),[du,dy]=pt(t+.001);
          const k=wide*(2*b-1)/Math.max(.0001,Math.hypot(du-u,dy-y));
          return [u+k*(dy-y),y-k*(du-u),d+.001*(j%9)];
        },j%3?bone:paper);
      }
      for(let i=-4;i<=4;i++)block(i*.9,1,d,.18,.55,.056,cream);
    }
    for(let j=0;j<=8;j++)block(j-4,6.96,0,.038,.07,.35,cool);
    break;
  }
  case 'mexplaza-grito':{
    const oxide=[0x843f24,0xad5d32,0x76371f,0x522c21,0x9d4924,0xb96c3f];
    const rings=[
      [0,-.12,1.72,1.5,0],[0,.62,1.72,1.5,0],[.32,1.12,1.26,1.38,.45],
      [-.12,1.74,1.96,1.45,.67],[-.32,2.58,1.64,1.44,.92],
      [.05,3.38,1.56,1.43,.55],[.1,4.35,1.62,1.42,.14],
      [-.18,5.35,1.42,1.38,-.34],[-.2,6.48,1.39,1.35,-.62],
      [.07,7.19,1.26,1.24,-.28],[.06,7.97,1.36,1.34,.36]
    ].map(([u,y,w,d,a])=>Array.from({length:6},(_,i)=>[u+w*.5*cos(a-i*tau/6),y,d*.5*sin(a-i*tau/6)]));
    loft(rings,oxide,oxide[2]);
    block(-.38,8.17,0,1.84,1.04,1.14,oxide[1],.12,-.4);
    block(-1.22,8.54,.1,.04,.89,.97,iron,.12,-.4);
    for(const [u,y,z,w] of [[-.12,2.26,.73,.46],[.31,4.17,.72,.28],[-.16,6.36,.655,.37]]){
      block(u,y,z,w,.26,.09,0x3d211a,.1,.22);
      block(u,y-.13,z+.025,w,.055,.15,oxide[5],.1,.22);
    }
    block(-.56,5.76,.51,.13,1.84,.29,oxide[5],0,.04);
    contact(0,0,1.67,1.47,1.8);
    break;
  }
  case 'mexplaza-luz':{
    const blue=0x19212d, black=0x10141d, rim=0x343843;
    block(0,.09,0,2.36,.26,1.86,iron);
    post(0,0,1.12,2.65);
    beam([0,.13,0],[0,9.4,0],.106,black,.07);
    // A cut-away cylinder, a tilted crescent, a bowl and a divided sun.
    function sector(y,r,turn,start,arc,depth,c){
      const p=(a,b,k=1)=>[r*k*cos(a)*cos(turn)+b*sin(turn),y+r*k*sin(a),b*cos(turn)-r*k*cos(a)*sin(turn)];
      grid(28,1,(t,b)=>p(start+t*arc,(b-.5)*depth),c);
      for(const s of signs){
        const d=s*depth/2;
        grid(28,1,(t,b)=>p(start+t*arc,d,.932+.068*b),rim);
        for(const a of [start,start+arc])face([p(a,d),p(a,d,0),p(a,-d,0),p(a,-d)],c);
      }
    }
    sector(1.58,1.36,.22,PI/2,PI,1.02,blue);
    sector(1.58,1.36,1.76,-PI/2,PI,.84,black);
    sector(3.66,1.1,-.94,-2.8,3.18,1.68,black);
    sector(5.26,1.4,.1,2.54,3.72,.83,blue);
    sector(6.95,.97,1.48,1.54,4.5,1.22,black);
    beam([0,8.4,-.145],[0,8.4,.145],1.02,blue,1.02,28);
    for(const s of signs)plate([[0,7.8,0],[0,10,0],[.085,9.14,s*.95],[.085,8.25,s*.91]],[.058,0,0],0xc8aa3d,0x987831);
    break;
  }
  case 'mexplaza-torcido':{
    // Two opposite bent squares share four long edges, without infill.
    const low=[[-7.4,.09,-5.75],[.5,.09,-7.4],[7.4,.09,4.5],[-3.1,.09,7.4]];
    const high=[[-7.4,11.3,-5.75],[.5,7.2,-7.4],[7.4,11.6,4.5],[-3.1,14.94,7.4]];
    function girder(p,q,c){
      const [dx,dy,dz]=q.map((v,j)=>v-p[j]),l=Math.hypot(dx,dz);
      const ends=[p,q].map(([u,y,v])=>l<.01?rect(u,y,v,.17,.17):
        [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>[u+a*.085*dz/l,y+.094*b,v-a*.085*dx/l]));
      loft(ends,[c,0x784333,0x4b2e25,0x915439],c);
    }
    low.forEach((p,i)=>{
      const k=(i+1)%4;
      girder(p,high[i],0x633528);
      girder(high[i],high[k],0x623728);
      girder(p,low[k],0x71412b);
      block(p[0],.055,p[2],.39,.21,.39,0x633c30);
      contact(p[0],p[2],.24,.24,high[i][1]);
    });
    // From a corner, the receding sides cross the inclined top edges.
    girder(high[0],low[3],0x724433);
    girder(high[2],low[1],0x71402c);
    break;
  }
  case 'mexplaza-torre':{
    const aqua=[0x84aaad,0xa0bfc1,0x63888c,0x527b80];
    disk(0,0,-.22,.54,2.85,0x627147,1.5,20);
    pillar([[0,.3,0,1.84,1.41],[.1,2.35,0,1.27,1.21],[-.05,4.39,0,1.73,1.3],[.32,7.95,0,.95,1.1]],aqua);
    // Ruled wings and narrow shelves on the shadow side of the tower.
    for(const s of signs){
      grid(22,3,(t,b)=>[s*(.5+.8*b+.28*sin(8*t+.6*s)),.38+7.64*t,.76-.83*b+.43*sin(10*t+s)*b],s>0?aqua[1]:aqua[0]);
      grid(19,2,(t,b)=>[s*(.46+.58*sin(t*PI)),.44+t*7.16,-.3-b*(.5+.47*sin(6*t))],aqua[2]);
    }
    for(const [y,w,a] of [[1.27,1.71,-.18],[2.11,2.15,.04],[2.72,1.86,.14],[7.84,1.42,.05],[8.2,1.9,-.08]])
      block(0,y,-.4,w,.085,1.73,aqua[0],.13,a);
    plate([[-1.2,1.75,.58],[.21,3.22,1.17],[-.41,6.74,.94],[-1.34,5.71,.62]],[0,0,-.075],aqua[1],aqua[2]);
    plate([[.21,3.22,1.17],[1.23,2.53,.55],[.66,7.65,.66],[-.41,6.74,.94]],[0,0,-.06],aqua[0],aqua[3]);
    contact(0,0,2.18,1.84,2.33);
    break;
  }
  case 'mexplaza-rizo':{
    // One rolled strip. Incoming and outgoing runs diverge in depth.
    const curve=new T.CatmullRomCurve3([
      [-4.37,.62,-1.83],[-3.22,.72,-1.55],[-.31,.56,-1.28],[1.72,1.13,-1.14],
      [2.61,3.22,-.73],[1.62,5.4,-.31],[-.48,6.02,0],[-2.13,4.92,.42],
      [-2.43,3.07,.77],[-1.31,1.24,1.02],[.76,.61,1.18],[3.01,.76,1.5],[4.37,.56,1.94]
    ].map(p=>new T.Vector3(...p)));
    const sections=Array.from({length:65},(_,j)=>{
      const t=j/64,p=curve.getPoint(t),dir=curve.getTangent(t);
      const v=new T.Vector3(0,0,1).cross(dir).normalize().applyAxisAngle(dir,PI*t+.3*sin(9*t));
      const u=dir.clone().cross(v).normalize();
      return [[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>p.clone().addScaledVector(v,a*.55).addScaledVector(u,b*.042).toArray());
    });
    for(const [u,v,h] of [[-3.22,-1.55,.72],[-.31,-1.28,.56],[.76,1.18,.61],[3.01,1.5,.76]])
      block(u,h*.5-.03,v,.28,h+.06,.13,0x563d31);
    loft(sections,[0x563d31,0x9c6742,0x402f2b,0xb27646],0x744d30);
    for(const [u,v,w] of [[-3,-1.5,2.7],[.1,-1.32,3.8],[.3,1.19,3.7],[3.2,1.64,2.5]])contact(u,v,w,.73,1.13,-.14);
    break;
  }
  case 'mexplaza-monolitos':{
    for(const s of signs){
      const X=t=>s<0?-5.13+8.94*t:5.13;
      const side=[0xb09e88,0xd3bfa6,0xc8b79f,0x967f6d];
      pillar([[X(0),-.18,0,1.3,1.3],[X(1),20,0,1.3,1.3]],side);
      // Horizontal casting lifts and pairs of recessed tie holes.
      for(let j=1;j<17;j++){
        const y=j*1.16,a=X((y+.18)/20.18);
        block(a,y,0,1.31,.017,1.31,0x97836e);
        for(const i of signs)for(const b of signs)
          beam([a+i*.39,y-.31,b*.645],[a+i*.39,y-.31,b*.657],.029,0x7a6959,.029,6);
      }
      contact(X(.025),0,s<0?2.1:1.3,1.3,2.1);
    }
    break;
  }
  case 'mexplaza-maiz':{
    const gold=0xffbc07, amber=0xe68b0a, sun=0xffd441;
    disk(0,0,-.1,.18,.48,amber,.44,12);
    for(let j=0;j<14;j++){
      const a=tau*j/14;
      grid(19,1,(t,b)=>{
        const r=.18+.18*sin(PI*t)+.68*t*t,phi=a+2*t+.15*sin(8*t+j);
        return [r*cos(phi)+.081*b,8.96*t,r*sin(phi)+.053*(1-b)];
      },j%2?gold:amber);
    }
    // Latticed ears in opposing ranks. Bands wrap around open centres.
    for(let j=0;j<6;j++){
      const a=j*2.4,h=.85+j*1.09,s=1-j*.057;
      const pt=(t,b,d=0)=>{
        const r=s*(.17+1.38*t+d),q=.47*s*sin(PI*t)*b;
        return [r*cos(a)-q*sin(a),h+s*(1.95*t-.33*sin(PI*t)),r*sin(a)+q*cos(a)];
      };
      for(let i=-3;i<=3;i++)grid(13,1,(t,b)=>pt(t,(i+.27*b)/3,.14*sin(PI*t)),i%2?gold:sun);
      for(let i=1;i<12;i++)grid(6,1,(t,b)=>{
        const u=(i+.36*b)/12;
        return pt(u,t*2-1,.14*sin(PI*u)+.008);
      },gold);
      for(const k of signs){
        grid(16,1,(t,b)=>pt(t,k*(1.1+b*.24),.23*sin(PI*t)),amber);
        line([pt(.8,k),pt(1,k),pt(1.12,k,.03),pt(1.29,k,.12)],.021,gold);
      }
    }
    post(0,0,.42,1.6);
    break;
  }
  case 'mexplaza-puerta':{
    // Splayed yellow reveal. The soffit drops as the jambs converge.
    const sun=0xffcd08,lemon=0xffdf1c,ochre=0xe9a50a;
    const backL=[.94,8.9,-2.1],backR=[3.04,8.9,-2.1];
    const left=[-5.05,17,4.07],right=[9.1,17,4.07];
    face([left,right,backR,backL],ochre);
    face([left,backL,[.94,-.12,-2.1],[-5.05,-.12,4.07]],lemon);
    face([backR,right,[9.1,-.12,4.07],[3.04,-.12,-2.1]],sun);
    face([left,right,[9.1,17,-2.35],[-5.05,17,-2.35]],bone);
    for(const s of signs){
      const X=s<0 ? -5.05 : 9.1,inner=s<0 ? .94 : 3.04;
      face([[X,-.1,4.07],[X,17,4.07],[X,17,-2.35],[X,-.1,-2.35]],s===1?paper:bone);
      block((X+inner)/2,8.45,-2.23,Math.abs(X-inner),17.1,.25,paper);
      contact((X+inner)/2,-2.2,Math.abs(X-inner),.33,17);
      contact(X,.85,.32,6.44,17);
      contact((X+inner)/2,1,Math.hypot(X-inner,6.17),.27,12,s*-.795);
    }
    block(1.99,12.95,-2.23,2.1,8.1,.25,cream);
    // The white side turns out onto the turf at one end.
    plate([[-5.05,2.66,4.07],[-5.05,2.66,-2.35],[-10.6,.18,-2.35],[-10.6,.18,4.07]],[0,-.22,0],bone,cream);
    face([[-10.6,.01,4.07],[-5.05,2.45,4.07],[-5.05,0,4.07]],ochre);
    face([[-10.6,.01,-2.35],[-5.05,2.45,-2.35],[-5.05,0,-2.35]],paper);
    for(let j=0;j<5;j++)contact(-10.04+1.12*j,.85,1.13,6.4,.43+j*.49);
    plate([[6.2,0,-2.32],[6.2,11.54,-2.32],[6.2,1.18,-11.6],[6.2,0,-11.6]],[2.9,0,0],paper,cream);
    contact(7.65,-6.96,2.9,9.28,1.15);
    break;
  }
  case 'mexplaza-hermana-agua':{
    // Chamfered reflecting basin, board-formed prisms and static spillways.
    const plan=[[-12.5,-3.4],[-10.05,-5.75],[10.2,-5.75],[12.5,-3.3],[12.5,3.33],[10.21,5.75],[-10.4,5.75],[-12.5,3.4]];
    const ring=(k,y)=>plan.map(([a,b])=>[k*a,y,k*b]);
    loft([ring(1,-.24),ring(1,.44)],[ash,concrete],0x86afa9);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      face([ring(1,.48)[i],ring(1,.48)[j],ring(.963,.48)[j],ring(.963,.48)[i]],cream);
    }
    contact(0,0,24.1,10.9,.47);
    const masses=[
      [-10,0,2.1,2.65,1.8],[-7.65,-.62,2.4,3.55,3.15],[-5.14,-1.05,2.42,3.76,4.55],
      [-4.84,2.14,2.22,2.35,2.28],[-2.22,-.88,3.1,4.03,6.63],[-.02,1.9,2.57,2.3,4.92],
      [.88,-1.65,2.9,3.44,7.8],[3.46,1.02,2.61,3.87,6.82],[6.19,-.54,2.55,4.15,4.02],
      [8.78,1.51,2.38,2.22,1.86],[9.39,-1.3,2.62,2.74,2.69]
    ];
    masses.forEach(([a,b,w,d,h],i)=>{
      const c=[0xa69c8d,0x948878,0xb0a89b,0x817566][i%4];
      const lip=i===7||i===4;
      block(a,h/2,b,w,h,d,c);
      if(lip)block(a+.29,h-1.32,b+.37,w+.6,2.64,d+.76,concrete);
      contact(a,b,w,d,h);
      for(let j=1;j<h/.29;j++){
        const y=h-.29*j;
        block(a,y,b,w+.018,.018,d+.018,0x776e63);
      }
      if(i%3!==2){
        const front=b+d/2+(lip ? .763 : .014);
        for(let j=0;j<7;j++){
          const X=a+w*(j-3)*.075;
          grid(6,1,(t,k)=>[X+k*w*.061+.028*sin(j*9+t*6),h+.015-(h-.44)*t*t,front+.28*t],j%3?0xadd5d4:0xdbeddf);
        }
        for(let j=0;j<5;j++)oval(a-.53+j*.26,.456,front+.28,.25,.035,.16,0xd9eee7,0,0,7);
      }
    });
    break;
  }
  case 'mexplaza-cubos':{
    // Ten paired courses. Corners exchange places at every lift.
    for(let j=0;j<10;j++)for(const s of signs){
      const a=1.5*s,b=a*(j%2?1:-1),y=1.5+3*j;
      const paint=[bone,paper,iron,ink,iron,bone,paper,ink,bone,iron][j];
      block(a,y,b,2.99,2.991,2.99,paint);
      for(const t of signs){
        const seam=j%3 ? .37 : -.37;
        block(a+seam,y,b+t*1.497,.013,2.96,.008,paint===iron||paint===ink?0x504e50:0xc4c5bd);
        block(a+t*1.497,y,b+seam,.008,2.96,.013,paint===iron||paint===ink?0x504e50:0xc4c5bd);
      }
      if(j===0)contact(a,b,3,3,3);
      if(j===1)contact(a,b,3,3,6,0,3);
    }
    for(const i of signs)for(const j of signs)
      beam([i*.11,0,j*.11],[i*.11,29.93,j*.11],.083,iron,.083,7);
    break;
  }
  case 'mexplaza-pajaro':{
    const red=0xe34221,light=0xf05428,deep=0xac291c;
    const contour=[[-6.53,-.12],[-6.53,5.62],[-2.24,4.85],[-1.71,7.39],[-7.5,9.12],
      [-1.45,8.86],[2.23,12.5],[.87,7.45],[7.5,5.08],[.92,5.7]];
    const levels=[.37,-.18].map(z=>contour.map(([u,v])=>[u,v,z]));
    const triangles=T.ShapeUtils.triangulateShape(contour.map(([u,v])=>new T.Vector2(u,v)),[]);
    for(const side of levels)for(const tri of triangles)face(tri.map(i=>side[i]),red);
    contour.forEach((_,i)=>{
      const j=(i+1)%contour.length;
      face([levels[0][i],levels[0][j],levels[1][j],levels[1][i]],deep);
    });
    plate([[-1.16,8.61,-.81],[1.46,12.5,-.8],[.23,7.43,-.8]],[0,0,.65],light,deep);
    // Out-of-plane buttress and its return flank.
    plate([[.2,6.08,-.16],[2.45,-.09,-4.74],[5.35,-.09,-2.13]],[0,0,.43],light,red);
    plate([[.2,6.08,-.16],[1,-.1,-1.5],[2.45,-.09,-4.74]],[-.41,0,0],deep,red);
    contact(-5.35,.1,2.38,.57,4.5);
    contact(2.98,-2.98,3.77,.56,1.7,-.73);
    contact(1.62,-2.94,3.39,.53,1.7,1.13);
    break;
  }
  case 'mexplaza-arbol':{
    const green=0x477d70,patina=0x60917d,shadow=0x234741,brass=0x9f7744;
    // Open occipital stair cut. Sculpt brow, orbits, cheeks and lips into
    // the shell instead of placing a spherical head behind the features.
    const bump=(u,v,a,b,w,h)=>Math.exp(-(((u-a)/w)**2+((v-b)/h)**2));
    function skull(t,y){
      const a=(t-.5)*5.76,u=2.11*sin(a)*(1-.028*(y-1.8)**2);
      let b=2.26*cos(a)*(1-.022*(y-1.85)**2);
      if(cos(a)>0){
        const X=Math.abs(u);
        b+=.29*bump(X,y,.88,2.85,.77,.3)-.28*bump(X,y,.88,2.26,.59,.37)
          +.18*bump(X,y,1.13,1.47,.66,.56)+.19*bump(u,y,0,.36,.81,.53);
      }
      return [u,y,b];
    }
    grid(58,22,(t,v)=>skull(t,v*4),green);
    grid(40,2,(t,b)=>{
      const [u,,v]=skull(t,4);return [u*(1-b*.14),4,v*(1-b*.14)];
    },patina);
    grid(40,1,(t,v)=>{
      const [u,,b]=skull(t,4);return [u*.86,2.6+1.4*v,b*.86];
    },shadow);
    disk(0,0,2.52,.15,1.58,0x544437,1.58,22);
    for(const s of signs){
      oval(s*.86,2.22,2.02,.56,.27,.24,patina,-s*.08,0,13);
      const lid=Array.from({length:10},(_,j)=>{
        const t=j/9;return [s*(.35+t*1.06),2.21-.085*sin(PI*t)+.04*t,2.256-.45*t*t+.075*sin(t*PI)];
      });
      line(lid,.041,shadow);
      line(lid.map(([u,y,b])=>[u,y+.09,b-.024]),.044,green);
      oval(s*2.06,1.71,.02,.28,.62,.35,patina,.08*s,-.19,12);
      oval(s*2.21,1.73,.095,.144,.44,.224,shadow,.1*s,-.21,10);
      oval(s*.32,1.14,2.34,.235,.21,.31,green,0,0,11);
      oval(s*.249,1.04,2.565,.12,.069,.12,shadow);
      oval(s*.285,.29,2.388,.39,.111,.098,brass,-s*.12,0,12);
    }
    oval(0,1.88,2.38,.29,.97,.302,green,0,-.27,16);
    oval(0,1.22,2.64,.36,.33,.29,patina,0,0,15);
    oval(0,.13,2.36,.64,.116,.114,0x795d3f,0,0,14);
    line([[-.61,.18,2.36],[0,.16,2.51],[.61,.18,2.36]],.026,shadow);
    for(let j=0;j<13;j++)block(0,.103+j*.2,-4.08+.23*j,.94,.17,.25,shadow);
    for(const s of signs){
      beam([s*.49,.72,-4.21],[s*.49,3.23,-1.34],.035,iron);
      for(let j=0;j<4;j++)beam([s*.49,.13+j*.8,-4.08+.92*j],[s*.49,.89+j*.8,-4.08+.92*j],.028,iron);
    }
    post(0,0,2.14,4);contact(0,-3.09,1,2.1,1.75);
    beam([0,2.6,0],[.1,6.89,-.06],.184,0x5c4934,.087);
    for(let j=0;j<15;j++){
      const a=j*2.4,r=1.76-.078*j,h=5.96+j*.105;
      const q=[r*cos(a),h,r*sin(a)];
      beam([.04,4.41+j*.135,0],q,.061,0x5c4934,.018,6);
      oval(...q,.73,.52,.66,[0x4c6934,0x607d3e,0x83924a][j%3],a*.13,0,8);
    }
    break;
  }
  case 'mexplaza-estela':{
    const verdigris=0x78988c,deep=0x455f59,high=0xa5b3a2;
    disk(0,0,-.21,.28,3.82,ash,3.82,44);
    disk(0,0,.07,.065,3.25,0x585d5b,3.25,44);
    disk(0,0,.135,.14,2.47,concrete,2.36,40);
    hoop(0,.19,0,3.49,.16,concrete,PI/2);
    block(0,.586,0,2.98,.63,1.88,ash);
    block(0,.94,0,3.09,.11,1.96,cream);
    contact(0,0,3.09,1.96,1);
    const sides=[[-.56,1,-.42],[-.56,1,.42],[.56,1,.42],[.56,1,-.42]];
    loft([sides,[[-1.16,6.09,-.56],[-1.16,6.09,.56],[1.16,7,.56],[1.16,7,-.56]]],
      [verdigris,deep,verdigris,deep],high);
    contact(0,0,1.23,.97,6.1);
    for(const s of signs){
      beam([s*.51,1,.43],[s*1.1,6.51+s*.435,.57],.047,high,.07);
      // Faces, reaching hands and folded arms emerge in different directions.
      for(const [u,y,a,r] of [[-.13,1.54,.4,.23],[.28,2.25,-.22,.22],[-.28,2.94,.24,.29],[.18,3.58,-.5,.34],
        [-.34,4.5,-.26,.3],[.32,5.02,.62,.28],[-.28,5.63,.39,.29],[.55,6.04,-.17,.235]]){
        const Z=s*(.44+.024*(y-1));
        const pt=(i,j,k)=>[s*(u+r*(i*cos(a)-j*sin(a))),y+r*(i*sin(a)+j*cos(a)),Z+s*r*k];
        oval(...pt(0,0,.14),r*.8,r,r*.48,verdigris,s*a,0,9);
        for(const e of signs){
          oval(...pt(e*.3,.18,.55),r*.18,r*.082,r*.074,deep,a*s,0,7);
          beam(pt(e*.22,-.81,.23),pt(e*1.17,-1.21,.2),r*.26,verdigris,r*.18,6);
          if(e*s>0){
            beam(pt(e*1.17,-1.21,.2),pt(e*1.43,.64,.36),r*.18,high,r*.13,6);
            for(let j=0;j<4;j++)beam(pt(e*1.43,.64,.36),pt(e*(1.12+j*.2),1.27,.35),r*.049,high,r*.034,5);
          }
        }
        beam(pt(0,.25,.52),pt(0,-.21,.67),r*.09,high,r*.155,6);
        oval(...pt(0,-.49,.55),r*.2,r*.08,r*.069,deep,s*a,0,7);
      }
    }
    break;
  }
  default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mesh=new T.Mesh(geo,reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.62,metalness:.13
  })));
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
