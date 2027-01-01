import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original low-poly studies. Dimensions below are in hundredths of overall
// height. Pose the relief toward the surveyed path, not a surveyed compass yaw.
export function vistula({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI}=Math, s=(work.height||work.estimatedHeight)/100;
  const [ex,,ez]=work.pose[0];
  g.frame(0,0,work.yaw??Math.atan2(ex,ez));
  const m=p=>p.map(v=>v*s), B=(a,y,b,w,h,d,c,t=0,r=0,p=0)=>g.block(...m([a,y,b,w,h,d]),c,t,r,p),
    O=(a,y,b,w,h,d,c,r=0,p=0,n=9)=>g.oval(...m([a,y,b,w,h,d]),c,r,p,n),
    L=(a,b,r,c,e=r,n=9)=>g.beam(m(a),m(b),s*r,c,s*e,n),
    C=(p,r,c)=>g.tube(p.map(m),s*r,c,false,6),
    H=(a,y,b,r,t,c,p=0,u=0)=>g.hoop(...m([a,y,b,r,t]),c,p,u,24),
    F=(p,c)=>g.face(p.map(m),c), D=(y,h,r,c,e=r,n=20)=>g.disk(0,0,y*s,h*s,r*s,c,e*s,n),
    K=(a,b,w,d,h)=>g.contact(...m([a,b,w,d,h])),
    pair=f=>[-1,1].forEach(f), ring=(n,f)=>{for(let i=0;i<n;i++)f(i,2*PI*i/n)};
  const bronze=0x625044,green=0x467268,light=0x83968a,black=0x302e30,gray=0x999892,
    white=0xe7dfce,red=0x92544a,gold=0xd6ae5e,iron=0x494b50,silver=0xbac4c8;
  function base(h,w,d,c=gray,embed=0){
    B(0,h*.05-embed/2,0,w,h*.1+embed,d,c);
    B(0,h*.15,0,w*.88,h*.1,d*.88,c);
    B(0,h*.56,0,w*.72,h*.72,d*.72,c);
    B(0,h*.96,0,w*.82,h*.08,d*.82,c);
    K(0,0,w,d,h);
  }
  function head(a,y,b,r,c,hair=c){
    O(a,y,b,r*.78,r,r*.86,c);
    O(a,y+r*.5,b-r*.16,r*.9,r*.69,r*.92,hair,-.18);
    L([a,y+r*.28,b+r*.73],[a,y-r*.17,b+r],r*.09,c,r*.18);
    pair(i=>O(a+i*r*.31,y+r*.14,b+r*.76,r*.21,r*.07,r*.07,black));
    O(a,y-r*.57,b+r*.56,r*.46,r*.32,r*.28,c);
  }
  // Tailored coats with lapels, a separate hem and individually posed arms.
  function coat(y,h,c,arms,lean=0,stance=1,hair=c){
    const r=h/100,p=([a,b,d])=>[a*r,y+b*r,d*r];
    pair(i=>{
      const a=i*8*stance;
      L(p([a,3,i*4]),p([i*7,52,0]),5*r,c,8*r);
      O(...p([a,3,4+i*4]),6*r,3*r,10*r,c);
      const [elbow,hand]=arms[i<0?0:1];
      L(p([lean+i*14,74,0]),p(elbow),6*r,c,4*r);
      L(p(elbow),p(hand),4*r,c,3*r);
      O(...p(hand),3.7*r,5*r,3.5*r,c);
    });
    L(p([0,34,0]),p([lean,76,0]),16*r,c,13*r);
    O(...p([lean,74,0]),18*r,7*r,11*r,c);
    pair(i=>F([[lean+i*9,80,9],[lean,58,15],[lean+i*12,71,11]].map(p),hair));
    L(p([lean,75,0]),p([lean,88,0]),6*r,c);
    head(...p([lean,90,2]),9*r,c,hair);
  }
  function sit(y,h,c,left,right){
    const r=h/100,p=([a,b,d])=>[a*r,y+b*r,d*r];
    B(0,y+20*r,-6*r,40*r,40*r,32*r,c);
    pair(i=>{
      const knee=p([i*13,42,24+i*5]),foot=p([i*15,4,27-i*5]);
      L(p([i*8,42,0]),knee,13*r,c,9*r);
      L(knee,foot,8*r,c,5*r);
      O(...foot,6*r,4*r,10*r,c);
      C([p([i*16,71,0]),p([i*23,53,8]),p(i<0?left:right)],5*r,c);
      O(...p(i<0?left:right),5*r,5*r,4*r,c);
    });
    L(p([0,39,0]),p([-3,76,0]),19*r,c,15*r);
    O(...p([-2,73,0]),22*r,8*r,14*r,c);
    head(...p([-5,88,3]),11*r,c);
  }
  switch(id){
    case 'vistula-chopin': {
      base(18,100,65,red);
      sit(18,54,green,[-25,43,20],[24,44,21]);
      C([[42,18,-9],[31,52,-8],[38,81,-6],[4,94,-4],[-31,81,-5]],6,green);
      for(let i=0;i<9;i++)C([[34,50+i*3,-6],[16,82+i,-8],[-15,93-i*2,-7],[-55+i*4,58-i*3,-6]],2,green);
      F([[-9,56,1],[-49,26,0],[-4,18,13]],green);
      break;
    }
    case 'vistula-nike': {
      // Embed the bottom course by 8 cm on the sloped approach.
      base(67,23,20,gray,.08/s);
      L([-10,67,0],[0,76,0],4,green,6);
      L([0,76,0],[4,86,1],6,green,4);
      head(5,89,2,3,green);
      C([[2,84,0],[-6,90,1],[-9,97,0]],1.7,green);
      L([-11,97,0],[23,99,0],1.3,green,.1);
      L([-9,94,0],[-9,100,0],.6,green);
      L([7,84,1],[21,89,5],2,green,.9);
      F([[-23,73,0],[1,81,3],[3,68,0]],green);
      C([[0,76,0],[8,76,3],[12,68,5]],2.5,green);
      break;
    }
    case 'vistula-copernicus': {
      base(53,59,55);
      sit(53,47,bronze,[-28,45,28],[30,58,20]);
      for(const t of [0,.94,1.9])H(14,86,10,7,.55,gold,0,t);
      pair(i=>L([-13,75,13],[-13+i*3,67,14],.5,gold,.18));
      break;
    }
    case 'vistula-mermaid': {
      base(48,68,50);
      C([[19,50,0],[-9,54,0],[0,68,0]],6,green);
      pair(i=>O(19+i*4,55,0,3,8,2,green,-i*.6));
      L([0,65,0],[0,81,0],5,green,8);
      head(0,87,0,5,green);
      C([[-6,80,0],[-14,88,2],[-10,97,3]],2,green);
      L([-13,97,3],[16,99,3],1.2,light,.1);
      L([5,80,0],[14,76,6],2,green);
      O(14,75,9,12,12,2,green);
      H(14,75,10,11,1,light);
      O(14,75,11,4,4,1,green);
      break;
    }
    case 'vistula-insurgent': {
      g.post(0,0,12*s,96*s,27*s);
      base(27,54,49);
      coat(27,65,green,[[[-22,53,4],[-8,46,19]],[[20,54,3],[10,48,18]]]);
      O(0,93,2,12,7,12,green);
      O(0,90,2,14,1.4,14,green);
      B(0,58,14,42,4,4,black,0,.14);
      B(5,51,14,3,12,3,black);
      pair(i=>B(i*6,34,i*3,10,13,12,green));
      break;
    }
    case 'vistula-pilot': {
      base(60,28,22);
      coat(60,40,green,[[[-20,54,0],[-22,32,4]],[[23,51,1],[27,43,6]]],-2,1.25);
      pair(i=>O(12,76+i*8,3,2.2,8.5,1,green,-.12*i));
      O(12,76,4,3,3,2,bronze);
      B(0,89,5,8,1,1,bronze);
      break;
    }
    case 'vistula-prus': {
      base(9,49,45,gray,.02/s);
      g.post(0,0,12*s,96*s,9*s);
      coat(9,91,bronze,[[[-22,56,-9],[-1,43,-19]],[[21,51,-6],[0,42,-19]]],-6,1.55);
      L([0,23,-3],[-4,66,-3],19,bronze,14);
      pair(i=>H(-5+i*3,92,9,2.3,.46,gold));
      O(-5,88,10,5,1.5,1,black);
      break;
    }
    case 'vistula-mickiewicz': {
      base(56,53,46,red,.23/s);
      coat(56,44,green,[[[-22,53,6],[3,69,14]],[[21,52,1],[18,35,9]]],1,1,light);
      O(7,74,-3,6,17,5,green,.2);
      pair(i=>C([[i*10,46,17],[i*7,40,18],[0,38,18]],1,bronze));
      O(0,43,17,4,5,1,gold);
      break;
    }
    case 'vistula-sappers': {
      D(0,4,33,gray);
      ring(6,(i,t)=>{
       const x=sin(t),z=cos(t);
       F([[10*x-4*z,3,10*z+4*x],[10*x+4*z,3,10*z-4*x],[32*x,100-i%2*14,32*z]],iron);
       L([10*x,3,10*z],[32*x,100-i%2*14,32*z],2,silver,.18);
      });
      O(0,13,0,6,8,5,bronze,-.7);
      head(5,17,3,3,bronze);
      pair(i=>C([[-3,11,0],[i*6,7,1],[i*5,5,-6]],2,bronze));
      L([4,14,3],[8,5,6],1.6,bronze);
      g.post(0,0,s*15,s*22);
      break;
    }
    case 'vistula-east': {
      for(let i=-8;i<=8;i++)B(i*13,1,0,8,2,55,gray);
      pair(i=>{
       B(0,3,i*17,220,3,3,iron);
       B(0,32,i*25,116,25,3,bronze);
       for(const a of [-42,-27,27,42])L([a,13,i*15],[a,13,i*21],9,iron);
       for(let j=-4;j<=4;j++)B(j*13,32,i*27,2,26,2,black);
       B(i*57,32,0,3,25,50,bronze);
      });
      B(0,21,0,117,6,50,iron);
      for(let i=0;i<27;i++){
       const a=i%9*12-48,b=Math.floor(i/9)*14-14,h=52+(i*17)%48,t=sin(i)*.21;
       B(a,(h+32)/2,b,3,h-32,3,bronze,0,t);
       B(a-t*(h-52)/2,h-10,b,19,3,3,bronze,0,t);
      }
      K(0,0,117,54,90);
      break;
    }
    case 'vistula-owls': {
      for(const [a,h] of [[-58,77],[0,100],[57,64]]){
       const sand=0xb69d77;
       O(a,h*.45,0,27,h*.49,22,sand);
       O(a,h*.77,0,28,h*.23,23,sand);
       pair(i=>{
        O(a+i*11,h*.78,21,10,10,3,bronze);
        O(a+i*11,h*.78,23,6,7,2,sand);
        O(a+i*11,h*.78,25,3,4,1,black);
        O(a+i*21,h*.41,4,7,h*.25,14,sand,-i*.17);
       });
       L([a,h*.77,25],[a,h*.6,24],5,sand,.5);
       K(a,0,50,40,h);
      }
      break;
    }
    case 'vistula-sheep': {
      for(const [a,b,y,i] of [[-110,-31,58,1],[2,42,54,-1],[105,-36,58,1]]){
       O(a,y,b,53,32,31,gray,.08);
       pair(j=>pair(k=>L([a+j*30,0,b+k*14],[a+j*25,46,b+k*14],5,iron,7)));
       O(a+i*48,y+12,b,17,24,16,silver,i*.45);
       pair(j=>O(a+i*47,y+25,b+j*16,8,4,12,silver));
       O(a+i*56,y+15,b+13,3,3,2,black);
       K(a,b,105,54,89);
      }
      break;
    }
    case 'vistula-buffalo': {
      O(-12,53,0,58,36,28,gray,-.1);
      O(19,66,0,33,31,28,iron);
      pair(i=>{
       pair(j=>L([i*39,0,j*14],[i*33,48,j*14],7,iron,11));
       C([[46,61,13],[46+i*23,64,12],[46+i*28,78,10],[46+i*24,89,10]],3,silver);
      });
      O(46,49,14,19,25,18,silver);
      O(46,35,24,17,11,11,iron);
      pair(i=>O(46+i*9,56,30,3,3,2,black));
      K(0,0,129,55,89);
      break;
    }
    case 'vistula-cats': {
      pair(i=>{
       const a=i*36,y=i<0?78:62;
       O(a,y*.43,0,28,y*.47,25,gray,i*.12);
       O(a,y,4,23,19,21,silver);
       pair(j=>{
        L([a+j*14,y+9,4],[a+j*19,y+23,3],9,silver,.4);
        O(a+j*9,y+2,23,5,2,2,iron);
        O(a+j*9,6,18,8,6,14,silver);
       });
       C([[a,15,-9],[a+i*35,6,2],[a+i*47,13,7],[a+i*49,36,3]],4,silver);
       K(a,0,57,45,y+15);
      });
      break;
    }
    case 'vistula-hippo': {
      O(-14,54,0,75,43,42,gray);
      pair(i=>{
       pair(j=>O(i*44,21,j*22,14,23,14,gray));
       O(48,82,i*18,8,12,6,gray);
       O(60,75,i*22,6,6,6,iron);
       O(91,58,i*14,5,4,6,black);
      });
      O(51,57,0,36,28,30,gray);
      O(78,43,0,32,23,32,gray);
      C([[90,37,30],[107,34,12],[107,34,-12],[90,37,-30]],1.5,iron);
      K(0,0,182,76,83);
      break;
    }
    case 'vistula-notes': {
      for(const [a,h] of [[-67,62],[-12,97],[47,81]]){
       O(a,14,0,26,15,19,gray,.32);
       L([a+20,12,0],[a+20,h,0],2.6,bronze);
       C([[a+20,h,0],[a+35,h-14,0],[a+32,h-31,1]],3,bronze);
       K(a,0,48,36,31);
      }
      break;
    }
    case 'vistula-four-faces': {
      B(0,45,0,28,90,28,gray);
      D(89,10,23,gray,14,4);
      ring(4,(i,t)=>{
       g.frame(0,0,Math.atan2(ex,ez)+t);
       O(0,74,14,13,16,4,gray);
       pair(j=>O(j*6,78,18,4,1,1,iron));
       L([0,79,19],[0,71,19],1,gray,3);
       B(0,66,18,8,1,1,iron);
       pair(j=>L([j*11,54,15],[j*4,41+j*6,16],3,gray));
      });
      K(0,0,29,29,98);
      break;
    }
    case 'vistula-fish': {
      O(-9,49,0,69,34,19,gray);
      pair(i=>{
       F([[36,49,0],[85,50+i*37,0],[73,49,0]],gray);
       F([[-31,49+i*25,0],[0,49+i*51,0],[31,49+i*22,0]],gray);
       O(-51,55,i*14,5,5,2,iron);
       C([[-37,72,i*11],[-29,52,i*18],[-37,31,i*11]],2,iron);
      });
      B(0,9,0,59,18,23,gray);
      K(0,0,139,33,79);
      break;
    }
    case 'vistula-solar': {
      D(0,5,24,gray);
      D(5,45,3,iron);
      O(0,55,0,12,12,12,gold);
      ring(6,(i,t)=>{
       const r=18+i*5;
       H(0,55,0,r,1,silver,.33+i*.12,t*.25);
       O(r*cos(t)*cos(t*.25)+r*sin(t)*sin(.33+i*.12)*sin(t*.25),55+r*sin(t)*cos(.33+i*.12),-r*cos(t)*sin(t*.25)+r*sin(t)*sin(.33+i*.12)*cos(t*.25),3,3,3,iron);
      });
      g.post(0,0,34*s,94*s);
      break;
    }
    case 'vistula-passage': {
      // MOCAK 17 × 2.5 × 2.5 m. Keep the entrance and interior clear.
      pair(i=>{
        B(i*47,40,0,6,108,680,gray);
        K(i*47,0,6,680,100);
        B(i*35,97,0,30,6,680,gray);
      });
      const glyph={A:'75755',U:'55557',S:'74717',C:'74447',H:'55755',W:'55575',I:'72227',T:'72222',Z:'71247',E:'74647',L:'44447',K:'55655'};
      [...'AUSCHWITZWIELICZKA'].forEach((ch,i)=>{
        for(let j=0;j<5;j++)for(let k=0;k<4;k++)
          if(k===3||!(Number(glyph[ch][j])&(4>>k)))B((j-2)*8,97,(i*4+k-35.5)*9,8,6,9,gray);
      });
      pair(i=>B(0,97,i*332,40,6,16,gray));
      g.contact(0,0,2.5,17,2.5,0,2.35);
      break;
    }
    case 'vistula-salt': {
      base(12,42,42,iron,1.3);
      for(let i=0;i<22;i++){
       const p=t=>[sin(t*.45)*3,12+t*4,cos(t*.36)*2];
       L(p(i),p(i+1),9-i*.4,iron,8.6-i*.4,4);
      }
      break;
    }
    case 'vistula-chair': {
      pair(i=>{
       B(i*23,50,-18,5,100,5,white,0,0,-.14);
       B(i*22,25,1,5,55,5,white,0,0,.72);
       B(i*22,24,0,5,55,5,white,0,0,-.72);
       K(i*22,0,6,42,58);
      });
      for(let i=0;i<6;i++)B(0,46,i*7-18,52,4,6,white);
      for(let i=0;i<3;i++)B(0,78+i*9,-22-i,48,7,4,white);
      B(0,18,11,47,4,5,white);
      K(0,0,49,40,47);
      break;
    }
    case 'vistula-arena': {
      L([0,-2,0],[1,72,0],5,bronze,9);
      ring(13,(i,t)=>{
       const p=[24*sin(t),76+9*cos(3*t),24*cos(t)];
       L([0,65,0],p,5,0x488747,2);
       pair(j=>L(p,[38*sin(t+j*.26),88+j*11,36*cos(t+j*.26)],2,0x609f49,.25));
      });
      g.post(0,0,s*8,s*70);
      for(let i=0;i<6;i++){
       const t=.25+i*.51,a=119*cos(t),b=-119*sin(t);
       const y=g.grade(a*s,b*s)/s;
       L([a,y-1,b],[a,y+71,b],2,bronze);
       O(a,y+73,b,19,26,18,0x537249);
       g.post(a*s,b*s,2*s,(y+70)*s);
      }
      // Each seat stays level while its two feet follow the island slope.
      function seat(a,b,t,w,h,d,span,depth){
       const y=g.grade(a*s,b*s)/s;
       B(a,y+9,b,w,h,d,bronze,t);
       pair(j=>{
        const u=a+j*span*cos(t),v=b-j*span*sin(t);
        const foot=g.grade(u*s,v*s)/s-1,top=y+8;
        B(u,(foot+top)/2,v,3,top-foot,depth,iron,t);
       });
       g.contact(a*s,b*s,w*s,d*s,(y+11)*s,t);
      }
      ring(10,(i,t)=>seat(148*cos(t),148*sin(t),PI/2-t,41,3,11,14,6));
      seat(0,38,0,40,4,10,15,7);
      break;
    }
    case 'vistula-wanderer': {
      base(46,40,37,gray,.02/s);
      coat(46,54,bronze,[[[-24,56,6],[-26,54,15]],[[25,59,0],[8,62,15]]],2,1.4,iron);
      L([-16,46,12],[-14,82,7],.9,bronze);
      pair(i=>{
       O(i*14.5,25,0,1,11,9,white);
       pair(j=>O(i*15,26,j*4,1,6,2,gray,j*.2));
      });
      B(0,24,14,19,8,1,white);
      break;
    }
    case 'vistula-diana': {
      ring(8,(i,t)=>O(23*cos(t),13,20*sin(t),20,16+i%3*3,17,gray,t));
      coat(29,64,green,[[[-25,69,3],[-31,81,0]],[[21,54,0],[29,53,12]]],-2,1.65);
      L([-24,21,2],[-18,96,0],.9,green);
      L([-18,94,0],[-18,100,0],2,green,.1);
      pair(i=>{
       O(i*21,40,12,7,7,15,green,0,-.18);
       O(i*23,49,24,6,7,6,green);
       O(i*24,48,30,4,3,5,green);
       pair(j=>L([i*21+j*4,25,19],[i*21+j*3,40,21],2,green));
      });
      K(0,0,70,59,33);
      break;
    }
    case 'vistula-schiller': {
      D(0,4,40,gray);
      D(4,4,34,gray);
      D(8,55,15,white,12);
      D(63,4,17,white);
      O(0,72,0,19,7,10,white);
      head(0,86,0,12,white);
      pair(i=>{
       for(let j=0;j<10;j++){
        const a=i*(14+j*6),b=j*j*.39,h=53-j*4.3;
        B(a,h/2,b,8,h,10,white,i*j*.1);
        B(a,h,b,9,3,12,white,i*j*.1);
        K(a,b,8,10,h);
       }
      });
      g.post(0,0,16*s,93*s);
      break;
    }
    case 'vistula-bear': {
      // Seat the basin 34 mm into the sloping paving without raising its rim.
      D(-2,10,54,gray);
      H(0,10,0,50,4,white,PI/2);
      D(8,29,17,bronze,14,9);
      O(0,60,0,17,28,16,bronze);
      O(0,82,6,16,15,15,bronze);
      O(0,79,19,10,8,10,bronze);
      O(0,76,28,6,3,3,black);
      pair(i=>{
       O(i*13,94,5,6,6,4,bronze);
       O(i*7,86,19,2,2,2,black);
       O(i*9,41,4,8,12,10,bronze);
       C([[i*12,70,4],[i*19,62,11],[i*11,60,22]],5,bronze);
      });
      g.post(0,0,52*s,13*s);
      g.post(0,0,18*s,85*s);
      break;
    }
    case 'vistula-fredro': {
      base(49,39,40,white,1.2);
      sit(49,51,green,[-23,57,21],[23,47,30]);
      L([-12,75,11],[-19,91,9],.7,bronze);
      O(-17,87,10,1.8,6,.6,light,.42);
      L([7,70,14],[16,79,17],2,light);
      B(0,79,-9,22,26,3,green);
      break;
    }
    case 'vistula-katyn': {
      for(let i=0;i<4;i++){
       const a=(i-1.5)*23,h=i===1?74:56;
       B(a,h/2,-23,22,h,12,iron);
       K(a,-23,22,12,h);
      }
      O(-11,79,-21,7,14,6,black);
      head(-11,94,-20,5,black);
      pair(i=>F([[-11,89,-22],[-11+i*37,100,-24],[-11+i*14,71,-24]],bronze));
      O(0,17,13,13,18,9,bronze);
      head(0,37,13,6,bronze);
      O(-3,18,24,19,6,5,green,-.2);
      head(-24,23,24,5,green);
      pair(i=>C([[8,16,23+i*2],[20,15,23+i*3],[28,3,21+i*4]],3,green));
      K(0,17,52,29,31);
      break;
    }
    case 'vistula-nawa': {
      // Match opposite boundary samples of way 555279161. Each inflated
      // arch has its own spring points at the grade of the island path.
      const west=[[-6.55,-7.16],[-4.54,-3.29],[-4.05,-1.55],[-2.92,1.56],[-2.56,4.16],[-2.98,6.34]];
      const east=[[1.94,-6.25],[2.92,-2.94],[5.45,2.3],[6.38,5.04],[6.55,7.16]];
      function point(edge,u){
        const z=edge[0][1]*(1-u)+edge.at(-1)[1]*u;
        let j=1;
        while(j<edge.length-1 && edge[j][1]<z)j++;
        const [a,b]=edge[j-1],[c,d]=edge[j];
        return [a+(c-a)*(z-b)/(d-b),z];
      }
      for(let i=0;i<35;i++){
        const u=i/34,[a,b]=point(west,u),[p,q]=point(east,u);
        const h=7.76-2.08*sin(PI*u)**2,mid=(a+p)/2+.46*sin(u*PI*2);
        const panel=[[a,g.grade(a,b)-.12,b],[a+.18,h*.51,b],[a+.86,h*.827,b+.19],
          [mid,h,(b+q)/2],[p-.98,h*.862,q-.16],[p-.18,h*.53,q],[p,g.grade(p,q)-.12,q]];
        g.tube(panel,.178+.013*cos(i*.72),i%2?0xb9d4e0:0xe0e8ed,false,7,15);
        g.post(a,b,.234,h*.56);
        g.post(p,q,.234,h*.56);
      }
      break;
    }
    case 'vistula-axe': gdanskAxe(g); break;
    case 'vistula-post': {
      for(let i=0;i<6;i++){
       const a=i*10-32;
       C([[a,0,-5],[a+12,27,-6],[a-3,57+i*5,-7],[a+9,77+i*4,-8]],3,silver);
       pair(j=>F([[a+9,77+i*4,-8],[a+9+j*8,80+i*4,-8],[a+9+j*3,76+i*4,-6]],white));
      }
      L([0,28,3],[19,53,2],8,silver,5);
      head(21,59,2,5,silver);
      L([18,51,5],[-4,45,11],2,silver);
      L([-14,34,11],[13,61,11],1.4,iron);
      O(-9,28,8,7,16,7,silver,.67);
      head(-20,40,8,5,silver);
      B(-6,20,17,14,11,5,iron,0,.7);
      for(let i=0;i<6;i++)B(-i*4,16-i*2,20,5,3,1,white,0,i);
      K(0,0,66,35,52);
      break;
    }
    case 'vistula-hevelius': {
      base(8,72,55);
      sit(8,82,green,[-34,92,6],[30,47,30]);
      O(-5,82,-2,11,13,9,green,0,-.65);
      C([[-31,84,7],[-15,98,8],[6,98,7]],1.4,bronze);
      L([-31,84,7],[-14,69,6],1,bronze);
      L([-14,69,6],[6,98,7],1,bronze);
      for(let i=0;i<6;i++)L([i*5-17,21,17],[i*4-12,57,9],1.6,green);
      break;
    }
    case 'vistula-sobieski': {
      base(38,65,34,red,.2);
      O(0,58,0,23,11,10,green,.3);
      pair(i=>{
       C([[-14,55,i*6],[-22,46,i*8],[-18,39,i*8]],2.7,green);
       C([[15,62,i*5],[27,64+i*3,i*6],[25,53+i*4,i*7]],2,green);
       L([0,70,0],[8,55,i*10],3,bronze);
       L([8,55,i*10],[4,48,i*11],2,bronze);
      });
      O(18,70,0,7,14,7,green,.3);
      O(26,77,0,11,5,5,green,-.46);
      C([[-19,59,0],[-31,51,0],[-32,39,0]],3,green);
      L([-2,64,0],[-4,84,0],7,green,6);
      head(-4,89,0,5,green);
      L([-8,81,0],[-19,91,3],2,green);
      L([-20,89,3],[-25,97,3],1,bronze);
      O(-25,97,3,2,3,2,bronze);
      C([[1,81,2],[11,72,4],[29,74,5]],.8,bronze);
      break;
    }
    case 'vistula-duke': {
      base(18,47,45);
      coat(18,82,bronze,[[[-24,59,0],[-28,64,13]],[[22,53,3],[21,39,8]]],0,1.3,green);
      L([0,23,-7],[0,81,-4],21,green,15);
      O(18,49,9,14,21,4,green);
      B(18,49,12.25,2,29,2.5,bronze);
      B(18,55,12.15,18,2,2.5,bronze);
      L([-23,63,11],[-25,79,11],3,light);
      L([-15,21,2],[-12,56,5],1,bronze);
      break;
    }
    case 'vistula-martial': {
      B(0,4,0,578,16,206,gray);
      O(-64,43,0,122,33,71,bronze);
      O(-224,49,0,53,40,46,bronze);
      O(-225,83,10,16,13,9,bronze);
      pair(i=>{
       C([[-139,47,43*i],[-72,31,94*i],[26,27,78*i]],17,bronze);
       L([23,43,i*28],[227,34,i*41],34,bronze,18);
       O(241,49,i*42,24,39,21,bronze,.26);
      });
      K(0,0,578,206,99);
      break;
    }
    case 'vistula-shipyard': {
      ring(3,(i,t)=>{
       const a=10*sin(t),b=10*cos(t);
       B(a,50,b,3,100,3,iron,t);
       B(a,85,b,22,3,3,iron,t);
       const p=(j,y)=>[a+j*cos(t)+2*sin(t),y,b-j*sin(t)+2*cos(t)];
       L(p(0,85),p(0,71),.8,gold);
       L(p(-4,79),p(4,79),.75,gold);
       C([p(-6,76),p(-4,72),p(0,71),p(4,72),p(6,76)],.83,gold);
       for(let j=0;j<4;j++)B(a,2+j*3,b,4,2.8,4,bronze,t);
       K(a,b,5,5,100);
      });
      break;
    }
    case 'vistula-children': {
      B(0,5,0,243,10,81,gray);
      for(let i=0;i<5;i++){
       const a=i*44-88,h=[85,58,72,90,69][i],b=i%2*21-13;
       L([a,10+h*.3,b],[a,10+h*.76,b],14,bronze,10);
       head(a,10+h*.88,b,9,bronze);
       pair(j=>{
        L([a+j*6,10,b],[a+j*6,10+h*.42,b],4,bronze);
        O(a+j*6,13,b+4,5,3,9,black);
        L([a+j*10,10+h*.71,b],[a+j*15,10+h*.36,b+4],3,bronze);
       });
       B(a,10+h*.6,b-12,18,21,7,iron);
       B(a+12,21,b+16,19,22,9,bronze);
       H(a+12,32,b+16,4,1,iron);
      }
      K(0,0,243,81,97);
      break;
    }
    case 'vistula-marabou': {
      D(-1,11,29,iron); // Seat the downhill rim without raising the cap.
      O(-4,46,0,23,34,18,gray,.36);
      O(8,77,0,10,25,10,gray,.14);
      O(11,89,0,12,11,11,gray);
      L([18,88,0],[47,59,0],8,gray,.4);
      pair(i=>{
       O(13,92,i*10,2,2,1,iron);
       O(-10,46,i*14,14,30,6,iron,.43);
       L([0,9,i*6],[0,34,i*6],4,gray);
      });
      g.post(0,0,27*s,85*s);
      break;
    }
    case 'vistula-mayor': {
      for(let j=0;j<5;j++)B(0,38,j*8-13,166,4,7,bronze);
      pair(i=>B(i*64,18,0,6,36,36,iron));
      for(let j=0;j<3;j++)B(0,47+j*9,-18,166,8,4,bronze);
      pair(i=>B(i*64,40,-18,5,55,4,iron));
      g.frame(-36*s*ez/Math.hypot(ex,ez),36*s*ex/Math.hypot(ex,ez),Math.atan2(ex,ez));
      sit(0,99,bronze,[-9,46,23],[4,46,24]);
      pair(i=>H(-5+i*4,90,12,3.6,.7,black));
      g.frame(0,0,Math.atan2(ex,ez));
      K(0,0,166,42,65);
      break;
    }
    case 'vistula-uprising': {
      B(0,50,-8,24,100,18,gray);
      for(let j=0;j<9;j++)B(0,j*11,-8,24.2,.4,18.2,iron);
      B(0,40,-8,26,13,20,iron);
      pair(i=>{
       for(let j=0;j<5;j++)L([0,36,3],[i*(6+j),39+j*1.5,3],.8,gray);
       const angle=Math.atan2(ex,ez);
       g.frame((i*6*cos(angle)+13*sin(angle))*s,(13*cos(angle)-i*6*sin(angle))*s,angle);
       coat(0,26,green,[[[-22,51,0],[-16,34,9]],[[21,55,0],[20,76,8]]],i*2,1.4);
       B(0,24,0,6,2,6,green);
       L([6,1,3],[5,31,2],.65,bronze);
       K(0,0,10,9,26);
      });
      g.frame(0,0,Math.atan2(ex,ez));
      K(0,-8,26,20,100);
      break;
    }
    case 'vistula-kosciuszko': {
      base(47,50,43);
      coat(47,51,green,[[[-23,58,0],[-4,60,14]],[[24,57,0],[20,39,14]]],-3,1.5,bronze);
      L([-7,54,-2],[-4,78,-2],8,green,7);
      B(0,74,0,17,2,16,bronze);
      L([10,51,6],[12,73,6],.8,bronze);
      B(12,69,6,6,1,2,gold);
      O(-3,94,-4,7,6,4,bronze);
      break;
    }
    case 'vistula-lancer': {
      base(12,36,36,gray,.06/s);
      g.post(0,0,8*s,67*s,12*s);
      g.post(0,0,13*s,71*s,67*s);
      D(12,55,9,white,7);
      D(67,4,13,white);
      O(0,80,0,12,6,5,green,.25);
      O(9,86,0,4,8,4,green,.45);
      O(13,90,0,5,3,3,green,-.4);
      pair(i=>{
       L([-8,80,i*3],[-10,71,i*3],1.4,green);
       C([[7,80,i*3],[12,82,i*3],[16,78,i*3]],1.1,green);
       L([0,86,0],[2,77,i*5],1.6,green);
      });
      L([0,83,0],[-2,95,0],3,green);
      head(-2,97,0,2.4,green);
      B(-2,99,0,6,1.5,5,green);
      C([[-16,76,0],[-11,72,1],[4,72,4],[11,76,4]],2,bronze);
      L([-12,99,4],[13,72,4],.55,gold);
      L([-3,91,0],[-8,94,4],1,green);
      break;
    }
    case 'vistula-underground': {
      for(let i=0;i<6;i++){
       const a=(i%3)*26-26,b=i<3?-33:12,h=59+i%3*10;
       B(a,h/2,b,12,h,9,red,0,.07*(i-3));
       for(let j=0;j<4;j++)B(a,12+j*8,b+5,10,6,1,iron);
       K(a,b,19,12,h);
       const y=h+11;
       pair(j=>{
        F([[a,y,b],[a+j*8,y+11,b],[a+j*18,y+8,b],[a+j*6,y+2,b]],bronze);
        for(let n=0;n<4;n++)L([a+j*9,y+7,b],[a+j*(15+n),y+10-n*2,b],1,bronze,.2);
       });
       L([a,y-4,b],[a,y+3,b],2,bronze);
       L([a,h,b],[a,y,b],.55,iron);
      }
      B(0,3,-10,76,6,26,0x759399);
      for(let j=-3;j<=3;j++)B(j*10,6,-10,1,1,26,iron);
      K(0,-10,76,26,6);
      break;
    }
    case 'vistula-wilson': {
      base(57,41,39,red);
      B(0,64,0,34,14,22,gray);
      O(0,70,0,21,8,12,gray);
      L([0,71,0],[0,84,0],8,gray);
      head(0,87,0,11,gray,iron);
      pair(i=>{
       H(i*4,89,10,3.5,.6,iron);
       F([[0,59,12],[i*3,72,12],[i*11,75,11]],white);
      });
      B(0,68,12,3,9,1,iron);
      break;
    }
    case 'vistula-exile': {
      base(20,57,42,gray);
      coat(20,80,bronze,[[[-24,52,1],[-21,34,4]],[[23,55,0],[8,47,16]]],-2,1.3,iron);
      L([0,31,-2],[-2,77,-2],20,bronze,13);
      pair(i=>{
       F([[i*19,29,5],[i*12,71,4],[i*4,61,14],[i*3,32,16]],bronze);
       L([i*8,33,14],[i*6,64,12],.7,iron);
      });
      for(let j=0;j<4;j++)O(0,47+j*6,15,1,1,1,iron);
      break;
    }
    case 'vistula-unrecognized': {
      for(let i=0;i<112;i++){
       const a=(i%14-6.5)*104+24*sin(i*73),b=(Math.floor(i/14)-3.5)*126+35*cos(i*39);
       g.frame(a*s,b*s,i*2.4);
       const c=[0x7d4533,0x92533b,0x633b31,0x9b5a43][i%4],stride=9+6*sin(i),top=96+4*cos(i);
       pair(j=>{
        const foot=j*stride;
        L([j*8,5,foot],[j*7,49,0],4,c,7,3);
        B(j*8,3,foot+4,8,6,17,c);
       });
       L([0,44,0],[0,top-5,3],13,c,18,4);
       F([[-16,top-6,7],[0,top,9],[17,top-7,8],[10,51,10],[-10,51,11]],c);
       K(0,0,29,29,top);
      }
      break;
    }
    case 'vistula-seed': {
      base(37,124,104,iron);
      O(0,68,0,30,41,24,white,-.77,0,14);
      L([20,85,0],[42,99,0],12,white,.3);
      C([[-27,45,14],[0,65,24],[27,90,10]],1,gray);
      for(let j=0;j<4;j++){
       const p=g.path(20,t=>[51*sin(t*PI*2+j),47+7*cos(t*PI*6+j)+j*4,43*cos(t*PI*2+j)]);
       g.tube(p.map(m),s,bronze,true,4,32);
       for(const v of p)O(...v,3,3,3,j%2?bronze:red,0,0,5);
      }
      break;
    }
    case 'vistula-bamberka': {
      // Extend only the underside through the downhill paving.
      D(-2,10,44,gray);
      D(8,21,23,white,20,8);
      D(29,6,31,gray,35);
      H(0,36,0,32,3,white,PI/2);
      D(35,11,14,white);
      coat(46,49,green,[[[-25,61,0],[-35,74,2]],[[25,61,0],[35,74,2]]]);
      D(50,23,15,green,7,14);
      O(0,94,-2,7,6,6,green);
      C([[-24,80,0],[0,86,0],[24,80,0]],1.4,bronze);
      pair(i=>{
       L([i*24,80,0],[i*24,64,0],.6,bronze);
       L([i*24,52,0],[i*24,65,0],4,green,6);
       H(i*24,65,0,6,.7,bronze,PI/2);
      });
      g.post(0,0,42*s,37*s);
      g.post(0,0,17*s,90*s);
      break;
    }
    case 'vistula-industrialist': {
      base(62,37,33,iron,.05/s);
      B(0,46,12,16,10,1,bronze);
      L([0,62,0],[0,76,0],11,bronze,17);
      O(0,76,0,18,6,10,bronze);
      head(0,88,0,10,bronze,black);
      O(0,80,6,7,8,5,bronze);
      pair(i=>{
       O(i*4,85,10,5,1.6,1.6,black,-i*.22);
       B(i*5,71,11,4,14,1,iron,0,-i*.49);
      });
      B(0,75,11,6,3,2,black);
      break;
    }
    default:return;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.64,metalness:.22});
  reliefFinish(mat);
  if(id==='vistula-axe'){
    mat.roughness=.94;
    mat.metalness=0;
    const fill=mat.onBeforeCompile;
    mat.onBeforeCompile=shader=>{
      fill(shader);
      shader.vertexShader='varying vec3 stonePos;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nstonePos=position;');
      shader.fragmentShader='varying vec3 stonePos;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 grain=fract(floor(stonePos*164.)*vec3(.1031,.1030,.0973));
        grain+=dot(grain,grain.yzx+33.33);
        float fleck=fract((grain.x+grain.y)*grain.z);
        diffuseColor.rgb*=1.+(fleck-.5)*.48*(1.-smoothstep(.004,.03,length(fwidth(stonePos))));
      `);
    };
  }
  const mesh=new T.Mesh(geo,mat);
  mesh.position.set(x,g.base,z);
  mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mat.dispose());
  parent.add(mesh);
}

// Gdańsk, Podwale Staromiejskie. Decimetres above the plinth, west face
// toward +Z. Gedanopedia gives 52 x 68 excluding base. Depth and joints
// estimated from the two elevations and Oct 2025 oblique views.
function gdanskAxe(g){
  const stone=0xbcb6a9, ash=0xaaa699, light=0xcec9bb, cut=0x706d64, edge=0x918d81;
  const block=(x,y,z,w,h,d,c)=>g.block(x/10,y/10,z/10,w/10,h/10,d/10,c);
  for(const [i,w,d] of [[0,79,58],[1,72,49],[2,65,40]]){
    block(0,i*1.6+.7,0,w,1.5,d,0x555353);
    block(0,i*1.6+1.46,0,w+.3,.28,d+.3,0xa19e96);
    g.contact(0,0,w/10,d/10,(i+1)*.16);
  }
  block(-13,9.9,0,14,10.2,24,ash);
  block(1,9.9,0,13.94,10.2,21,stone);
  block(14,9.9,0,11.94,10.2,21,0xb3afa4);
  g.contact(-1.3,0,1.4,2.4,8.3);
  g.contact(.7,0,2.6,2.1,6.4);

  // Extrude each cut stone independently. Recessed bevels catch the light
  // along the bedding planes and around each projecting crest.
  function prism(points,z,depth,c,b=.12){
    const shape=new T.Shape(points.map(([x,y])=>new T.Vector2(x/10,(15+y)/10)));
    const geo=new T.ExtrudeGeometry(shape,{depth:(depth-2*b)/10,bevelEnabled:b>0,
      bevelThickness:b/10,bevelSize:b/10,bevelSegments:1});
    geo.translate(0,0,(z+b)/10);
    g.shape(geo,c);
  }
  function slab(p,d,c=stone){prism(p,-d,2*d,c,.14)}
  slab([[-19,.14],[-3,.14],[-4,13],[-22,13],[-22,4]],9,ash);
  slab([[-2.66,.14],[12,.14],[24,13],[-3.66,13]],9);
  slab([[-22,13.34],[-4,13.34],[-4,20],[-22,20]],9,0xb6b1a6);
  slab([[-3.66,13.34],[24.3,13.34],[25.86,17],[25,20],[-3.66,20]],9);
  slab([[-21.6,20.34],[.4,20.34],[.4,36],[-22,36]],9);
  slab([[.74,20.34],[13,20.34],[13,36],[.74,36]],9,0xb4afa4);
  slab([[13.34,20.34],[24.9,20.34],[21.4,36],[13.34,36]],9);
  slab([[-22,36.34],[-10,36.34],[-10,42],[-22,44]],9,ash);
  slab([[-9.66,36.34],[5,36.34],[5,40],[-9.66,42]],9);
  slab([[5.34,36.34],[13,36.34],[13,43],[8,44],[5.34,49]],9,0xb8b3a6);
  slab([[13.34,36.34],[21.3,36.34],[19,44],[13.34,43]],9);
  slab([[-22,44.34],[-10,42.34],[-10,52],[-18,55],[-22,54]],9);
  slab([[-9.66,42.34],[-5,41.7],[-5,53],[-9.66,53]],9.6,ash);
  slab([[-4.66,41.65],[5,40.34],[5,53],[-4.66,53]],8.7);
  slab([[-22.4,54.35],[-18,55.35],[-10,52.35],[-10,58],[-18,60],[-22.4,59]],10.4,ash);
  slab([[-9.66,53.34],[-5,53.34],[-5,58],[-9.66,58]],11.3);
  slab([[-4.66,53.34],[10,52],[12,53],[12,57],[-4.66,58]],11,light);
  slab([[-22.4,59.34],[-18,60.34],[-10,58.34],[-5,58.34],[-5,64],[-22,65]],9.5);
  slab([[-4.66,58.34],[8.6,57.6],[8.6,63],[-4.66,64]],7.8,ash);
  slab([[-22,65.34],[-10,64.64],[-10,67.86],[-21,67]],10);
  slab([[-9.66,64.62],[-4,64.3],[-4,67.86],[-9.66,67.86]],11.4,light);
  slab([[-3.66,64.24],[11,63.2],[10.5,66.5],[-3.66,67.86]],10.7);

  // Shallow, faceted relief. Draw in the viewer's coordinates on either side.
  let side=1;
  function tile(p,h=.52,c=light,base=9){
    prism(p.map(([x,y])=>[side*x,y]),side>0?base-.05:-base-h,h+.05,c,Math.min(.085,h*.25));
  }
  function stroke(p,w=.24,c=cut,h=.12,base=9){
    for(let i=1;i<p.length;i++){
      const [a,b]=p[i-1],[x,y]=p[i],k=w/(2*Math.hypot(x-a,y-b)),u=(y-b)*k,v=(a-x)*k;
      const corners=[[a+u,b+v],[x+u,y+v],[x-u,y-v],[a-u,b-v]];
      const layer=d=>corners.map(([r,t])=>[side*r/10,(15+t)/10,side*d/10]);
      const top=layer(base+h),foot=layer(base-.035);
      g.face(top,c);
      for(let j=0;j<4;j++){
        const n=(j+1)%4;
        g.face([foot[j],foot[n],top[n],top[j]],edge);
      }
    }
  }
  function wheel(x,y,r,n){
    const pt=(i,d)=>[x+d*Math.cos(i*Math.PI/n),y+d*Math.sin(i*Math.PI/n)];
    for(const d of [r,.34*r])stroke(Array.from({length:2*n+1},(_,i)=>pt(i,d)),.32,edge,.38);
    for(let i=0;i<2*n;i+=2)stroke([pt(i,.35*r),pt(i,r*1.18)],.25,light,.5);
  }
  function portrait(x,y,s,helmet){
    const p=a=>a.map(([u,v])=>[x+s*u,y+s*v]);
    tile(p([[-1,0],[.6,-.3],[1.1,.6],[1,2.4],[-1.1,2.3]]),.57,stone);
    tile(p(helmet?[[-1.5,2],[-1.1,3.2],[0,3.9],[1.4,3],[1.6,2.3]]:
      [[-1.2,2],[-1.3,3],[1.4,3.7],[1,2.6]]),.85,light);
    stroke(p([[-.92,1.65],[-.1,1.8],[.1,.87],[.54,.8]]),.14,cut,.12,9.57);
    stroke(p([[-.38,.42],[.5,.45]]),.12,cut,.11,9.57);
  }
  // Broken feather tips and the ridged banner over the helmets.
  for(let j=0;j<3;j++){
    const x=-20+j*2.5;
    tile([[x,37.6],[x+1,40+j*.42],[x+3.6,38.2],[x+2.5,36.2]],.48+j*.09);
    stroke([[x+.7,38],[x+2.2,37.3]],.17,edge,.14,9.48+j*.09);
  }
  tile([[-9.5,37.5],[-7.3,40.4],[-3,39.8],[4.4,36.7],[-4,37.7]],.51,stone);
  stroke([[-8,38.1],[-6,39.1],[2,37.1]],.36,light,.24,9.51);
  for(let j=0;j<3;j++)stroke([[-8+j,35.9],[1+j,35.3],[4,34.5-j*.52]],.23,edge,.23+j*.06);
  // Gabled roofs and spires behind the heraldic panels.
  for(const [x,h] of [[6,39],[8,41],[10,40],[12,38],[14,39],[16,41],[18,38]]){
    stroke([[x,36.6],[x,h],[x+.68,h+1.35],[x+1.36,h],[x+1.36,36.6]],.23,edge,.23);
    stroke([[x+.68,37],[x+.68,h]],.3,light,.35);
  }
  // Eagle, outspread pinions, tank tracks, anchor and ship's wheel.
  for(const dir of [-1,1]){
    for(let j=0;j<4;j++){
      const x=-13+dir*1.65,y=35-j*1.15;
      tile([[x,y],[x+dir*(6-j*.65),y+2.4],[x+dir*(5-j*.6),y+.85],[x,y-1]],.64-j*.06,j%2?stone:light);
    }
  }
  tile([[-15,35],[-13.6,37],[-15.6,37.6],[-13.3,39],[-12,38],[-11,34],[-13,30]],.86);
  for(let i=-1;i<=1;i++)tile([[-13,31],[-14+i*1.7,28.4],[-12.5+i*1.7,28.4]],.55,stone);
  stroke([[-19,22],[-10,22],[-8,24],[-18,24],[-19,22]],.45,edge,.42);
  tile([[-18,24.6],[-10,24.6],[-12,26.5],[-16,26.5]],.58);
  stroke([[-12,26],[-6,27]],.48,light,.65);
  for(let i=0;i<4;i++)wheel(-17+i*2,23,.73,4);
  wheel(-13,16.6,2.6,8);
  wheel(19,32,2.1,10);
  stroke([[-13,11],[-13,3],[-17,6],[-18,8]],.7,light,.64);
  stroke([[-13,3],[-9,6],[-8,8]],.7,light,.64);
  stroke([[-16,10],[-10,10]],.62,edge,.5);
  wheel(-13,11.8,.74,4);
  // The two sword bearers share the central vertical axis.
  for(const i of [-1,1]){
    const x=-2+i*3.25;
    portrait(x,29,1.34,i<0);
    tile([[x-2.6,19],[x+2.4,19],[x+2.4,27],[x,28.6],[x-2.6,27]],.5,stone);
    stroke([[x+i*2,26],[x+i*1.7,22],[x-i*2.4,21]],1.1,light,.47,9.5);
    stroke([[x-1.7,27],[x+1.4,23]],.3,edge,.18,9.5);
    const a=-2+i*1.1;
    tile([[a,1.6],[a+.59,4],[a+.59,18],[a-.59,18],[a-.59,4]],.77);
    stroke([[a,4],[a,17.7]],.13,edge,.1,9.77);
    stroke([[a,18],[a,22]],.53,ash,.94);
    stroke([[a-1,18],[a+1,18]],.64,light,1.05);
  }
  for(let j=0;j<3;j++){
    const x=7+j*4.1;
    tile([[x-1.8,30],[x+1.8,30],[x+1.55,23],[x,21],[x-1.5,23]],.42,ash);
    if(j===0){
      // Griffin in profile with raised forepaw and coiled tail.
      stroke([[x+.6,22.8],[x-.55,24],[x+.65,25.5],[x+.32,27.6],[x-.8,28.1],[x-.2,28.6]],.42,light,.32,9.42);
      stroke([[x+.5,26],[x-.72,25.7],[x-1,26.75]],.34,light,.33,9.42);
      stroke([[x-.3,24],[x+.82,24.1],[x+1,25]],.27,light,.3,9.42);
    }else if(j===2){
      for(const i of [-1,1])for(let n=0;n<3;n++)
        stroke([[x,24.4+n],[x+i*1.1,25.4+n]],.31,light,.25,9.42);
      stroke([[x,23],[x,28],[x-.62,28.3]],.46,light,.32,9.42);
    }else for(const y of [24.5,27.7]){
      stroke([[x-1,y],[x+1,y]],.38,light,.28,9.42);
      stroke([[x,y-1],[x,y+1]],.39,light,.31,9.42);
    }
    portrait(x,31,.87,j===1);
  }
  for(const x of [5,10]){
    stroke([[x,4],[x-1.7,6],[x-1.7,11],[x,12],[x+1.7,11],[x+1.7,6],[x,4]],.55,edge,.34);
    stroke([[x,5],[x,11]],.52,light,.55);
  }

  // Block-cut lettering. Each stroke has a dark bed and a sunlit lip.
  const alphabet={
    A:'002640 1434',C:'46060040',D:'00063645413000',E:'46060040 0333',
    G:'460600404323',K:'0006 460340',L:'060040',M:'0006234640',N:'00064046',O:'0006464000',
    P:'0006464303',R:'0006464303 2340',S:'460603434000',T:'0646 2620',
    Y:'062346 2320',Z:'06460040','Ś':'460603434000 2738','Ć':'46060040 2738',
    'Ń':'00064046 2738','Ź':'06460040 2738',
    0:'0006464000',1:'052620',3:'06464000 1343',4:'060343 4640',
    5:'460603434000',8:'0006464000 0343',9:'004046060343'
  };
  function line(str,x,y,s,d){
    for(const ch of str){
      if(ch!==' ')for(const path of alphabet[ch].split(' ')){
        const p=path.match(/../g).map(([u,v])=>[x+s*u,y+s*v]);
        stroke(p,.67*s,cut,.09,d);
        stroke(p.map(([a,b])=>[a+.29*s,b+.27*s]),.32*s,light,.11,d);
      }
      x+=s*6;
    }
  }
  line('1410',-19,-4.3,.48,12);
  line('1945',-19,-8.5,.48,12);
  line('TYM CO ZA',-5.4,-4.1,.42,10.5);
  line('POLSKOŚĆ GDAŃSKA',-5.4,-8.1,.26,10.5);

  side=-1;
  // Eastern panel, city roofs and crosses beneath the blade, grieving
  // mother shielding a child, fallen figures and a file of lances.
  for(let i=0;i<7;i++){
    const x=-20+i*2.45,y=28+(i*7%5);
    stroke([[x,21],[x,y],[x+1,y+1.6],[x+2,y],[x+2,21]],.36,edge,.31);
    for(let j=23;j<y;j+=2)stroke([[x+.7,j],[x+1.3,j]],.29,light,.54);
  }
  stroke([[-17,32],[-17,40]],.55,light,.67);
  stroke([[-19,38],[-15,38]],.5,light,.67);
  tile([[-4,14],[2,14],[1.7,23],[3,28],[1,30],[-2,29],[-3,23]],.61,stone);
  portrait(-1,30,1.15,false);
  portrait(1.7,25,.72,true);
  stroke([[-2.3,28],[-2,23],[1,22],[3,24]],.86,light,.6,9.61);
  for(const x of [-2,-.6,.8])stroke([[x,21],[x-.65,15]],.3,edge,.24,9.61);
  for(let j=0;j<4;j++){
    const x=6+j*3.4,y=28+j%2*2;
    portrait(x,y,.92,true);
    tile([[x-1.4,y-1],[x+1.3,y-1],[x+1.15,18],[x,16],[x-1.5,19]],.42,ash);
    stroke([[x-1,20],[x+1,24],[x+1,27]],.37,light,.28,9.42);
    stroke([[x+1.55,15],[x+1.55,35]],.27,edge,.74);
  }
  for(let j=0;j<3;j++){
    const x=-3+j*5,y=5+j*2.6;
    portrait(x,y,.7,false);
    stroke([[x+1,y+1],[x+4,y+.4],[x+7,y+1.4],[x+10,y+1.6]],.83,light,.57);
    stroke([[x+1,y+.3],[x+3,y-1],[x+6,y-.6]],.38,edge,.36);
  }
  // Broad horizontal weapon and the massed ranks above the procession.
  tile([[-3,39],[0,41],[15,40.7],[15,37],[0,37]],.4,stone);
  stroke([[-2.5,39],[1,39.7],[10,39.3]],.34,edge,.18,9.4);
  for(let i=0;i<4;i++){
    const x=8+i*1.9;
    stroke([[x,37.5],[x+.45,39],[x+1.5,39.4],[x+1.2,37.7]],.32,light,.29,9.4);
    stroke([[x+.9,37.4],[x+.6,36.85]],.22,edge,.25,9.4);
  }
  stroke([[16,30],[16,41],[17,44]],.65,light,.52);
  for(let j=0;j<5;j++)stroke([[16,32+j*1.6],[18,32+j*1.6]],.42,edge,.4);
  for(let j=0;j<4;j++){
    const x=6+j*3.4;
    stroke([[x-1,17.6],[x-.85,13.6],[x-1.4,13.5]],.46,stone,.51);
    stroke([[x+.2,17.1],[x+.45,13.65],[x,13.6]],.43,light,.48);
    stroke([[x-1,25],[x,23],[x+1,23]],.44,light,.36,9.42);
  }
  for(let j=0;j<3;j++){
    const x=-13+j*3;
    stroke([[x,14],[x+.5,17],[x+2.6,17],[x+2.6,19.5]],.48,edge,.36);
    stroke([[x+.4,19.5],[x+1.8,19.5],[x+1.8,18]],.36,light,.45);
  }
  line('1308',7.2,-6,.5,12);
  line('RZEŹ GDAŃSKA',-18.8,-5,.32,10.5);
}
