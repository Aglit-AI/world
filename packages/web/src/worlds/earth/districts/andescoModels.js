import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';

// Original silhouette studies. Coordinates in each drawing use a local ruler,
// normalized to the survey height after assembly. Local +Z faces the visitor.
// Placement angles are interpretive, not measured compass bearings.
export function andesco({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset), H=work.height||work.estimatedHeight;
  if(!Number.isFinite(H)||H<=0)return;
  if(id==='andesco-rio'&&!(work.width>0&&work.depth>0))return;
  const [ex,,ez]=work.pose[0], yaw=work.yaw??Math.atan2(ex,ez);
  g.frame(0,0,yaw);
  const B='#635044', P='#997148', D='#302c2b', G='#45615a', S='#c5b5a0', W='#e5d8c4', F='#49403b';
  const sides=[-1,1], {sin,cos,PI}=Math;
  const o=(x,y,z,a,b,c,k=B,t=0,p=0,n=9)=>g.oval(x,y,z,a,b,c,k,t,p,n);
  const b=g.block,l=g.beam,d=g.disk;
  const t=(pts,r,k=B,closed=false)=>g.tube(pts,r,k,closed,6);
  const ring=(x,y,z,r,w,k=B,p=0,a=0)=>g.hoop(x,y,z,r,w,k,p,a,22);
  const supports=[];
  // Each separate foot has its own pad and ground sample.
  function pad(x,z,w,h,k=B){supports.push([x,z,w,h,k])}
  function plinth(w,h,depth,k=S){
    b(0,h*.47,0,w,h*.94,depth,k);
    b(0,h*.96,0,w*1.04,h*.09,depth*1.04,k);
    for(const i of sides)for(const j of sides)pad(i*w*.25,j*depth*.25,w*.501,depth*.501,k);
  }
  function palm(x,y,z,s,angle=0,k=B){
    const pt=(u,v,w)=>[x+s*(u*cos(angle)-v*sin(angle)),y+s*(u*sin(angle)+v*cos(angle)),z+s*w];
    o(x,y,z,s*3.3,s*3.7,s*2,k,angle);
    for(let j=-1.5;j<=1.5;j++){
      const tip=pt(j*1.48,6.7-Math.abs(j-.4),.8);
      l(pt(j*1.38,2,0),tip,s*.85,k,s*.69,6);
      o(...tip,s*.72,s*.86,s*.72,k,angle);
    }
    l(pt(-2,0,0),pt(-4.2,3,1.8),1.3*s,k,.93*s,7);
  }
  function portrait(x,y,z,s,k=B,hair=D,style='crop'){
    const e=(a,h,c,w,r,q,col=k,tilt=0)=>o(x+a*s,y+h*s,z+c*s,w*s,r*s,q*s,col,tilt,0,w>5?10:6);
    e(0,0,0,8.6,10,8.1);e(0,-4,2,7.7,6,6.1);
    e(0,-7,4,4.6,3,3.3);e(0,-.6,8,1.15,2.45,1.6);
    e(0,-2,8.8,1.6,.92,1.2);e(0,-4.5,8,2.1,.46,.55,F);
    e(0,-5.1,7.9,1.65,.45,.54,k);
    for(const j of sides){
      e(j*8,0,0,1.4,2.4,1.6);e(j*8.45,0,1,.65,1.2,.85,F);
      e(j*3,1,7.55,1.24,.52,.5,D);e(j*3,2.4,7.3,2,.39,.53,hair,-j*.13);
      e(j*4.1,-2,6,2.7,2.35,1.48);
    }
    if(style==='bare')return;
    e(0,6,-1,9,5.5,8.8,hair);
    for(let i=-3;i<=3;i++)e(2.2*i,6.5-.22*i*i,5.4-.26*i*i,2.3,1.9,2,hair,i*.18);
    if(style==='bun'){e(0,5,-8,5.8,5.4,5.4,hair);e(0,1,-5,8.7,8,5,hair)}
    if(style==='hat'){e(0,6,0,13,1.5,11,hair);e(0,9,0,8.7,5.6,8,hair)}
  }
  function limb(a,m,c,r,k=B){
    o(...a,r,r,r,k);l(a,m,r,k,r*.81);o(...m,r*.82,r*.85,r*.82,k);l(m,c,r*.8,k,r*.52);
  }
  function boot(x,y,z,s,k=D){
    o(x,y+3*s,z+3*s,5*s,3.5*s,8*s,k);o(x,y+2.8*s,z+8*s,5*s,2.7*s,4*s,k);
    pad(x,z+3*s,7*s,10*s,k);
  }
  function roundFigure(mode){
    const mother=mode==='mother', soldier=mode==='soldier', walk=mode==='walk';
    const suit=walk||mode==='suit',dress=mode==='dress',lady=mother||dress||mode==='eve'||mode==='fruit';
    const k=suit?F:B;
    for(const j of sides){
      const a=j*(walk?18:9),f=walk?j*9:0;
      limb([j*9,43,0],[j*10,24,f*.7],[a,5,f],10,k);
      boot(a,0,f,1.24,suit||soldier?D:B);
    }
    const hip=lady?26:walk?17:21, shoulders=lady?16:walk?20:22;
    o(0,45,-1,hip,19,lady?19:16,k,0,0,18);
    o(0,59,0,shoulders,22,16,k,0,0,18);
    o(0,51,5,20,18,14,k);o(0,73,0,18,8,12,k);
    d(0,0,74,11,7,B,6);
    portrait(0,87,1,1,B,D,lady?'bun':suit?'hat':'crop');
    if(dress||soldier){
      d(0,0,soldier?33:23,soldier?22:38,soldier?25:28,k,16,20);
      for(let i=-5;i<=5;i++)l([i*4.2,soldier?33:23,14*Math.sqrt(1-(i/6)**2)],[i*3,54,13],1,F,.6);
      o(0,56,0,22,2,19,D);
    }
    if(suit){
      for(const j of sides)g.face([[0,55,19.5],[j*12,76,11],[j*3,79,13]],B);
      for(let i=0;i<4;i++)o(0,58-i*5,18.9,1,1,1,P);
      o(0,72,14,2,6,1.2,D);
    }
    for(const j of sides){
      let end=[j*22,40,8],elbow=[j*25,55,3],angle=PI;
      if(mode==='adam'){end=[j*21,37,7];elbow=[j*25,54,3];angle=PI-j*.19}
      if(mode==='eve'&&j===1){end=[19,46,15];elbow=[27,57,2];angle=2.3}
      if(dress){end=[j*14,44,18];elbow=[j*24,54,7];angle=PI+j*.74}
      if(walk){end=[j*19,44,-j*16];elbow=[j*23,57,-j*10]}
      if(mother||mode==='fruit'&&j===1){end=[j*7,56,23];elbow=[j*26,51,11];angle=j*1.18}
      if(soldier&&j===1){end=[31,61,12];elbow=[26,53,1];angle=0}
      limb([j*16,71,0],elbow,end,8,k);
      palm(...end,1,angle);
    }
    if(mother){
      o(1,64,20,8,11,6,B,-.5);portrait(-4,73,21,.56);
      for(const j of sides)limb([j*4,61,22],[j*6,54,24],[j*6,49,25],3);
    }
    if(mode==='fruit'){o(7,63,21,7,7,7,P);l([7,69,21],[9,73,20],.9,D);o(5,71,21,3,1,1,G,-.4)}
    if(mode==='eve'){
      o(-22,35,11,4.6,4.7,4.5,P);
      l([-22,39,11],[-23,41,10],.61,D);
    }
    if(mode==='adam')for(const j of sides)o(j*8,68,10,11,9,7,B,j*.14,0,15);
    if(soldier){
      o(0,92,1,11,9,11,G);o(0,91,2,13,1.4,13,P);
      t([[0,97,11],[0,105,0],[0,103,-11],[0,94,-17]],3.6,D);
      l([31,0,12],[31,105,12],1.1,D);l([31,103,12],[31,115,12],3,P,.1);
      o(-23,44,13,14,18,3,G);o(-23,44,16,5,5,2,P);
    }
  }
  function beast(kind){
    const cat=kind==='cat', dog=kind==='dog', sph=kind==='sphinx', bull=kind==='europa', horse=!(cat||dog||sph||bull);
    const y=horse?47:sph?23:34, head=horse?70:sph?48:43;
    o(-2,y,0,39,22,21,B,0,0,16);
    o(-23,y+1,0,21,21,20);o(21,y,0,20,22,19);
    for(const i of sides)for(const j of sides){
      const u=i*24,a=sph&&i>0?44:u+j*3;
      limb([u,y,j*11],[u-i*4,y*.48,j*13],[a,6,j*14],horse?8:10);
      o(a+2,4,j*14,horse?6:9,4,6,horse?D:B);
      pad(a+2,j*14,9,9);
      if(!horse)for(let f=-1;f<=1;f++)o(a+8,3,j*14+f*3,3,2.6,2,P);
    }
    o(25,(head+y)/2,0,15,(head-y)/2+13,15,B,-.34);
    if(sph){
      portrait(28,head,0,1.65,B,D,'bun');
      for(const j of sides)for(let i=0;i<5;i++)o(9-i*5,39-i*2,j*14,18,4,4,F,-.65);
    }else{
      o(35,head,0,cat?18:15,15,15);
      o(48,head-(horse?9:5),0,horse?15:10,9,11,B,horse?-.42:0);
      o(56,head-(horse?12:4),0,4,4,7,D);
      for(const j of sides){
        o(43,head+2,11*j,2.3,2.1,1.6,D);
        if(dog)o(29,head-2,14*j,7,14,4,F,-.3);
        else l([31,head+10,j*7],[29,head+(cat?23:21),j*12],5,B,.6);
        if(bull)t([[34,head+7,j*10],[37,head+13,j*22],[45,head+20,j*24]],2.1,P);
        if(cat)for(let i=-1;i<=1;i++)l([48,head-4,j*8],[52,head-5+i*4,j*20],.37,P);
      }
    }
    if(horse){
      for(let i=0;i<9;i++)o(10+i*2,57+i*2,0,4,7,6,D,-.44);
      if(kind!=='horse')for(const j of sides)t([[27,78,8*j],[40,66,j*14],[52,54,8*j],[15,55,19*j],[-5,70,j*8]],1.1,P);
    }
    t(cat||dog?[[-36,y,0],[-49,y+9,0],[-51,y+30,2],[-40,y+34,1],[-38,y+27,0]]:[[-33,y+8,0],[-45,y,0],[-48,19,3],[-44,6,6]],horse?5:3,F);
    if(kind==='rider'||bull){
      const h=y+18;
      o(-6,h+12,0,13,17,13,bull?B:F);portrait(-6,h+34,0,.86,B,D,bull?'bun':'hat');
      for(const j of sides){
        limb([-6,h,j*7],[3,h-6,j*21],[bull?12:0,h-23,j*22],6);
        limb([-3,h+20,j*9],[6,h+10,j*15],[17,h+15,j*8],4);
        palm(17,h+15,j*8,.68,-1);
      }
    }
  }
  function lounge(mode){
    const sitting=mode==='seat',mirror=mode==='mirror',ger=mode==='gertrudis';
    const cx=sitting?0:-21,cy=sitting?52:mirror?32:ger?24:36;
    o(0,sitting?31:18,0,23,17,18);
    o(cx*.72,cy-4,0,20,24,16,B,sitting?0:.81,0,15);
    o(cx,cy,0,18,15,14);
    portrait(cx-(sitting?0:13),cy+(sitting?21:10),0,1.03,B,D,'bun');
    for(const j of sides){
      const knee=sitting?[j*12,27,26]:[26,ger?14:j>0?12:32,j*9];
      const toe=sitting?[j*12,4,29]:[j>0?54:48,5,j*10];
      limb([j*8,20,j*7],knee,toe,12);o(...toe,7,4.8,7);pad(toe[0],toe[2],10,9);
      const end=sitting?[j*12,36,22]:j<0?[-38,cy+4,2]:[7,29,15];
      limb([cx+j*12,cy+5,4],sitting?[j*22,37,8]:j<0?[-45,6,-4]:[-14,20,18],end,7);
      palm(...end,1,sitting?PI:j<0?0:-1.2);
    }
    if(sitting)plinth(35,17,32,F);
    else {pad(0,0,23,18);pad(-44,-4,9,8)}
    if(mirror){l([7,29,15],[12,48,16],1.5,P);o(12,48,16,8,10,1.5,P);o(12,48,17,7,9,1,G)}
  }
  switch(id){
    case 'andesco-cabeza':
      d(0,0,-1,5,8,F,7);portrait(0,12,0,1.2,B,D,'bun');pad(0,0,10,10);break;
    case 'andesco-pensamiento':
      o(0,5,0,14,5,10);portrait(-1,14,0,1.32,B,F,'bare');
      o(-2,24,-2,10,5,9,D);o(-2,29,-2,4,5,4);portrait(-2,34,-1,.27);
      limb([-4,28,0],[-7,26,3],[-4,32,2],1.3);pad(0,0,15,11);break;
    case 'andesco-mano':
      d(0,0,-2,24,18,B,21);palm(0,34,0,7,-.16);
      for(let j=-1.5;j<=1.5;j++)o(j*10+7,75-7*Math.abs(j-.4),10,3.2,4,1.2,P,-.16);
      pad(0,0,24,24);break;
    case 'andesco-caballo':beast('horse');break;
    case 'andesco-bridas':beast('bridle');break;
    case 'andesco-jinete':beast('rider');break;
    case 'andesco-europa':beast('europa');break;
    case 'andesco-gato':beast('cat');break;
    case 'andesco-perro':beast('dog');break;
    case 'andesco-esfinge':beast('sphinx');break;
    case 'andesco-sentada':lounge('seat');break;
    case 'andesco-espejo':lounge('mirror');break;
    case 'andesco-reclinada':lounge('recline');break;
    case 'andesco-caminante':roundFigure('walk');break;
    case 'andesco-vestido':roundFigure('suit');break;
    case 'andesco-vestida':roundFigure('dress');break;
    case 'andesco-maternidad':roundFigure('mother');break;
    case 'andesco-fruta':roundFigure('fruit');break;
    case 'andesco-adan':roundFigure('adam');break;
    case 'andesco-eva':roundFigure('eve');break;
    case 'andesco-soldado':roundFigure('soldier');break;
    case 'andesco-herido':
    case 'andesco-paz':{
      // Lorena Aristizábal, El pájaro, Back Projection 10, pp. 69–73.
      // The beaks and the memorial tablet face the plaza (+Z). Centimetres
      // from the top of the stone. The two casts share the same upper form.
      const torn=id==='andesco-herido',h=110;
      const bronze=torn?'#504039':'#492f28',glaze=torn?'#665248':'#664333';
      const ox='#514137',edge='#967c56',dark='#211c1c',weld='#774735',wear='#997150';
      const stone=torn?'#85807a':'#393537',joint=torn?'#686762':'#24232a';
      const V=(x,y,z)=>[x,h+y,z],lerp=(p,q,t)=>p.map((n,i)=>n+(q[i]-n)*t);
      const smooth=u=>{u=Math.max(0,Math.min(1,u));return u*u*(3-2*u)};
      const oval=(p,a,r,q,c=bronze,tilt=0,pitch=0,n=12)=>o(...p,a,r,q,c,tilt,pitch,n);
      // Gray aggregate behind the name tablet and nearly black panel
      // cladding beneath the later cast. Supports follow the plaza grade.
      const w=226,depth=188;
      b(0,h/2,0,w-1.4,h,depth-1.4,joint);
      for(const k of sides)for(const j of sides)pad(k*w/4,j*depth/4,w/2,depth/2,joint);
      for(const k of sides){
        const n=torn?16:3,m=torn?13:3;
        for(let i=0;i<n;i++){
          const tint=torn?['#84837c','#797971','#797770','#81837d','#888881'][i%5]:stone;
          b(w*((i+.5)/n-.5),h/2,k*(depth/2-.52),w/n-.38,h-1.1,1.18,tint);
        }
        for(let i=0;i<m;i++){
          const tint=torn?['#87877c','#808078','#797971','#80817d'][i%4]:stone;
          b(k*(w/2-.51),h/2,depth*((i+.5)/m-.5),1.12,h-1.1,depth/m-.44,tint);
        }
      }
      b(0,h-1,0,w,2,depth,stone);
      if(torn){
        b(0,34.8,94.9,204,57,2.2,'#534f4b');
        for(const k of sides)b(k*50.43,34.8,96.37,100.27,55.6,.85,'#c0bfb9');
        for(const k of sides)for(const j of sides)l([k*96,34.8+j*23.3,96.3],[k*96,34.8+j*23.3,97.43],1.65,ox,1.54,7);
        // Fine inscription rows in relief, no invented names.
        for(let col=0;col<4;col++)for(let row=0;row<8;row++){
          const len=26+13*Math.abs(sin(31*row+4*col));
          b(-89+46*col+len/2,47.7-4.33*row,96.88,len,.89,.26,'#777572');
        }
        b(0,55,96.9,145,1.51,.26,'#696860');
      }else{
        b(0,h+5.2,0,209,10.4,171,bronze);
        b(0,h+10.8,0,210,1.22,171.6,glaze);
        b(0,70,94.7,42,21,1.6,ox);
        for(let i=0;i<4;i++)b(0,75-3.53*i,95.65,32-i*2,.88,.31,wear);
      }
      // Horizontal body sections [level, half width, rear, front].
      // A smooth rear saddle leads into the little round head. The
      // shoulders, chest, throat and crown form one continuous skin.
      const form=[[55,2,5,8],[59,30,-25,35],[66,54,-53,63],
        [76,72,-72,79],[88,87,-84,96],[106,99,-94,113],[121,104,-96,122],
        [137,105,-94,126],[151,101,-88,124],[164,91,-77,118],[174,81,-60,112],
        [182,69,-40,107],[188,58,-19,104],[193,51,2,104],[199,46,13,105],
        [207,44,18,106],[216,42,21,104],[225,38,25,100],[233,32,31,94],
        [239,24,39,86],[243,15,47,78],[245,0,62,62]];
      function section(y){
        let i=0;
        while(i<form.length-2&&y>form[i+1][0])i++;
        const p=form[i],q=form[i+1],t=Math.max(0,Math.min(1,(y-p[0])/(q[0]-p[0])));
        const A=i?form[i-1]:p,Z=form[i+2]||q;
        return p.map((v,j)=>v+(q[j]-v)*smooth(t)+t*(1-t)*(q[0]-p[0])*
          ((1-t)*(q[j]-A[j])/(q[0]-A[0])-t*(Z[j]-v)/(Z[0]-p[0])));
      }
      // Interpolate the oxidation on the bronze itself. Kept subtle so
      // the patina follows the relief under the game's directional light.
      function skin(cols,rows,fn,col=bronze){
        const start=g.rgb.length;
        g.grid(cols,rows,fn,col);
        for(let i=start;i<g.rgb.length;i+=3){
          const a=g.vertices[i],u=g.vertices[i+1]-h,z=g.vertices[i+2];
          const stain=.09*sin(.147*a+.069*z)+.067*cos(.243*u+.077*a)+.038*cos(.527*z-.32*a);
          const f=.79+.35*smooth((u+6)/162)+stain;
          g.rgb[i]*=f;g.rgb[i+1]*=f+stain*.17;g.rgb[i+2]*=f+stain*.33;
        }
      }
      function surface(j,y,a,depth=0){
        const [,r,L,R]=section(y),rx=r-depth,rz=(R-L)*.5-depth;
        return V(j*rx*sin(a),y,(L+R)*.5+rz*cos(a));
      }
      if(!torn){
        skin(44,29,(u,v)=>surface(1,55+190*(.5-.5*cos(PI*v)),2*PI*u));
      }else{
        // Two open, hollow cheeks. The front rip forks below the neck,
        // the back is almost entirely open. The two edges are independent
        // and there is no tube joining the front and rear openings.
        const lips=[
          [111,108,105,95,93,101,97,101,98,86,83,87,76,70,79,73,79,84,98,93,101],
          [106,99,98,92,101,107,104,101,103,93,88,83,91,89,93,82,72,83,78,93,104]
        ];
        for(const j of sides){
          const lip=lips[j<0?0:1];
          const cheek=(u,v,inside=0)=>{
            const i=Math.round(u*20),start=lip[i];
            const y=start+(245-start)*(.5-.5*cos(PI*v));
            const gap=1-smooth((y-105)/65),split=1-smooth((y-158)/34);
            const front=(.41+(j===1?.062:-.044))*gap+.046*split;
            const rear=1.175*(1-smooth((y-98)/91));
            const a=front+u*(PI-rear-front),p=surface(j,y,a,inside);
            const f=(1-smooth(v/.252)),curl=f*(3+4*sin(18*u+j)+3*sin(46*u));
            p[0]+=j*curl+split*Math.exp(-u*15)*(4*sin(y*.086)-4);
            p[2]+=f*(5*sin(14*u+4*j)-13*smooth((u-.72)/.28));
            return p;
          };
          skin(20,22,(u,v)=>cheek(u,v));
          g.grid(20,11,(u,v)=>cheek(u,v*.77,2.18),dark);
          g.grid(20,1,(u,v)=>cheek(u,0,v*2.18),edge);
          for(const end of [0,1])g.grid(15,1,(u,v)=>cheek(end,u*.74,2.18*v),end?ox:glaze);
          for(const n of [1,4,7,11,15,18]){
            const a=cheek(n/20,0),c=cheek((n+1)/20,0);
            const m=lerp(a,c,.36),p=[m[0]+j*(n%3?4:-3),m[1]-3-n%7,m[2]+6*cos(n)];
            g.face([a,c,p],n%2?bronze:glaze);
            g.face([p,c,[p[0]-j*1.8,p[1]+1,p[2]-1.4]],edge);
          }
        }
      }
      // Drooping folded wings, tapered at the tail. Uneven break surfaces
      // reveal the thin metal returns and the darker undersides.
      for(const j of sides){
        const wing=(u,v,s=0)=>{
          const z=-101+186*u,mid=105+37*u+13*sin(PI*u);
          const r=43*Math.pow(Math.max(0,sin(PI*u)),.664);
          const low=mid-r+(torn?(7*sin(25*u+j)+4*cos(63*u))*(1-u):0);
          const y=low+(mid+r*.65-low)*v;
          const x=65+48*Math.pow(Math.max(0,sin(PI*u)),.66)+12*sin(PI*v)*sin(PI*u)-21*Math.pow(2*v-1,2);
          return V(j*(x-s),y,z);
        };
        skin(24,10,(u,v)=>wing(u,v),torn?'#604a3b':'#533529');
        g.grid(24,3,(u,v)=>wing(u,v,26),dark);
        for(let k=0;k<=1;k++)g.grid(24,2,(u,v)=>wing(u,k,26*v),k?glaze:bronze);
        for(let i=0;i<2;i++){
          const pts=g.path(11,u=>wing(.031+.49*u,.221+.22*i+.398*u,-.67));
          g.tube(pts,.91,i?glaze:ox,false,5,13);
        }
      }
      // Bead eyes on the dome and a short, sharply tipped bronze bill.
      for(const j of sides){
        const eye=V(29.8*j,217,91);
        oval(eye,5.47,5.43,5.15,bronze,0,0,10);
        oval(V(32.03*j,217.2,93.8),3.51,3.42,3.46,dark,0,0,10);
        oval(V(33.06*j,219.1,96.02),1.11,.94,.66,glaze,0,0,7);
      }
      for(const j of sides){
        skin(12,7,(u,v)=>{
          const theta=PI*u,r=Math.pow(1-v,.72);
          return V(16.67*r*cos(theta),210+5*v+j*(.39+(j===1?12.41:7.21)*r*sin(theta)),99+40*v);
        },j>0?glaze:bronze);
      }
      g.grid(2,8,(u,v)=>V((u-.5)*33.2*Math.pow(1-v,.72),210+5*v,99+40*v),dark);
      // Each foot sits transverse to the plinth, with large blunt toes
      // curling over its front lip. The damaged feet spread apart.
      for(const j of sides){
        const x=j*(torn?62:47),base=torn?0:11.32;
        const lean=torn?-.164*j:.041*j;
        oval(V(x,base+48,3),torn?31:32,49,39,bronze,lean,.071,13);
        oval(V(x-j*2,base+67,-7),35,31,47,bronze,lean,.143,12);
        oval(V(x,base+16,22),31,16.8,49,bronze,lean,0,12);
        for(let m=-1;m<=1;m++){
          const a=x+m*19.3+j*(torn?5:0),z=(torn?90:71)-7*Math.abs(m);
          const pt=(u,v)=>{
            const theta=PI*2*u,r=Math.pow(Math.max(0,sin(PI*v)),.44);
            return V(a+(v-.62)*m*9+10.9*r*cos(theta),base+13.87+12.71*r*sin(theta)-(torn?22:1.73)*v**4,26+(z-14)*v);
          };
          skin(10,9,pt,glaze);
          oval(V(a+2.5*m,base+(torn?2:12),z+7),9.17,10.91,7.42,torn?'#775945':'#78503a',0,-.43,9);
        }
      }
      if(!torn){
        // Shallow fluting unites the feather lobes on an upswept fan.
        const fan=(u,v)=>{
          const a=2*PI*u,sc=sin(a),cs=cos(a);
          const broad=(31+42*sin(v*PI*.63))*Math.sqrt(1-v**8);
          const lobes=1+.054*cos(5*PI*sc);
          return V(broad*sc,98+54*v+cs*(15+7*sin(PI*v))*lobes*Math.sqrt(1-v**8),-49-121*v+16*sc*sc*v*(1-v**8));
        };
        skin(32,12,fan,bronze);
        for(let i=-2;i<=2;i++){
          const u=Math.asin(.331*i)/(2*PI);
          g.tube(g.path(8,v=>fan(u,.396+.66*v)),.91,glaze,false,5,9);
        }
      }else{
        // The surviving rear apron fell outwards. Its broad bent pieces,
        // bright chipped returns and steel straps are visible from behind.
        const panels=[
          [[-76,53,-12],[-83,41,-61],[-94,34,-109],[-72,48,-151],[-46,57,-161]],
          [[-29,27,-3],[-47,14,-48],[-55,8,-101],[-52,21,-133],[-49,32,-154]],
          [[11,34,-3],[8,21,-47],[3,15,-91],[3,23,-137],[8,39,-155]],
          [[32,44,-12],[40,33,-55],[49,26,-99],[62,34,-129],[69,49,-144]],
          [[72,81,-21],[88,72,-55],[113,54,-79],[107,55,-119],[95,69,-146]]
        ];
        for(let i=0;i<4;i++){
          const bent=(u,v,k)=>{
            const j=Math.min(3,Math.floor(4*u)),s=4*u-j;
            const p=lerp(lerp(panels[i][j],panels[i][j+1],s),lerp(panels[i+1][j],panels[i+1][j+1],s),v);
            return V(p[0]+(i===1?1.4:-.56),p[1]-k-8*sin(PI*v)+u*u*(5*cos(i*5+v*11)-i*1.4),p[2]+u*u*(6*sin(v*8+i)-4));
          };
          g.grid(8,7,(u,v)=>bent(u,v,0),i%2?'#776754':'#8d795e');
          g.grid(8,7,(u,v)=>bent(u,v,1.65),i%2?bronze:ox);
          for(let j=0;j<2;j++){
            g.grid(8,1,(u,v)=>bent(u,j,v*1.65),edge);
            g.grid(7,1,(u,v)=>bent(j,u,v*1.65),edge);
          }
        }
        for(let j of sides){
          l(V(38*j,0,-72),V(47*j,28,-117),2.1,dark,2.1,7);
          l(V(65*j,5,-33),V(83*j,102,-47),2.33,dark,2.33,7);
          b(51*j,h+29,-112,13.24,1.8,42,weld,0,.17*j,.131);
          for(let k of sides)oval(V(51*j,30.6-k*1.91,-112+14*k),1.6,1.3,1.6,edge,0,0,7);
        }
        // Curl the fractured front wall under the chest on one side.
        const flap=[[5,157,108],[14,141,124],[32,114,132],[38,97,117],[24,84,100],[15,99,99],[12,115,102]];
        for(let i=1;i<flap.length;i++){
          const a=flap[i-1],z=flap[i];
          const side=(p,j)=>V(p[0]+j*(21-.39*i),p[1]+j*(3-i),p[2]-j*(13-.5*i));
          g.face([side(a,0),side(z,0),side(z,1),side(a,1)],i<4?bronze:dark);
          l(side(a,0),side(z,0),.93,i<4?glaze:edge,.87,5);
        }
        for(const [a,y,r] of [[-17,225,1.84],[9,238,1.26],[-34,217,1.18],[28,195,1.61],[34,218,1.03],[-15,180,1.31]]){
          const [,rw,A,Z]=section(y),c=(A+Z+(Z-A)*Math.sqrt(1-(a/rw)**2))*.5;
          oval(V(a,y,c),r*1.45,r*1.35,1.66,glaze,0,0,7);
          oval(V(a,y,c+1.02),r,r,.911,dark,0,0,7);
        }
      }
      break;
    }
    case 'andesco-berrio':
      plinth(38,8,31,F);
      for(const j of sides){
        o(j*8,13,1,10,8,12);o(j*15,30,-2,15,17,18);
        o(j*9,51,10,11,11,10);
      }
      o(0,36,0,24,25,19);o(0,47,-1,21,19,15);
      d(0,0,60,6,7,B,5);o(0,65,0,5,1,5,P);break;
    case 'andesco-gertrudis':lounge('gertrudis');break;
    case 'andesco-rio':{
      // Cali's city tourism inventory gives the bronze and base separately.
      // Work in a local frame to size the cast before raising it onto the stone.
      g.frame();
      const copper='#995f3c',edge='#c18b51',dark='#543424';
      o(-2,39,-2,32,39,24,copper,0,0,24);
      o(-12,28,-4,33,28,23,copper,.24,0,20);
      o(3,76,0,32,23,22,copper,0,0,26);
      for(const j of sides){
        // Triangular ears rise out of the skull and taper to a turned point.
        for(const z of [-1,1])g.face([[3+j*8,93,z*6],[3+j*31,79,z*7],[3+j*30,109,1]],copper);
        g.face([[3+j*31,79,7],[3+j*31,79,-7],[3+j*30,109,1]],copper);
        g.face([[3+j*8,93,6],[3+j*8,93,-6],[3+j*30,109,1]],edge);
        g.face([[3+j*16,93,6.9],[3+j*29,86,7.1],[3+j*28,104,3.3]],dark);
        o(3+j*13.5,79,19,8.6,8.2,3.4,dark,0,0,17);
        o(3+j*13.5,79,20.5,7.1,6.9,3,edge,0,0,16);
        o(3+j*13.5,79,22.8,2.2,5.4,1.2,D,0,0,12);
        o(3+j*7,67,20,8,6,5,copper,0,0,15);
        l([j*11,46,15],[j*12,6,19],9,copper,6.4,14);
        o(j*12,5,20,10,5,10,copper,0,0,16);
        for(let i=-1;i<=1;i++){
          const h=68+i*4;
          t([[3+j*7,68+i*1.9,24],[3+j*23,h,23],[3+j*36,h+i*4,19],[3+j*37,h+i*4+3.8,18],[3+j*33,h+i*4+4.5,18],[3+j*33,h+i*4+2.5,18]],.73,dark);
          o(j*12+i*4.7,4,27,3.6,3.2,3.7,copper);
        }
      }
      o(3,71,24,4,2.7,2,dark);
      t([[-24,17,-6],[-46,12,2],[-60,29,3],[-57,51,1],[-45,57,0],[-36,48,1],[-41,39,1],[-48,44,1]],4.8,copper);
      for(const j of sides)l([-46+j*1.4,59,0],[-45+j*1.4,65,1],.56,dark);
      o(-45,66,0,6,3.8,3.4,dark,-.15);
      o(-41,70,0,3.3,3.3,3.2,dark);
      l([-39,70,0],[-35,69,0],1.25,edge,.12);
      l([-49,66,0],[-56,68,0],1.85,dark,.62);
      const pts=g.vertices;
      let x1=Infinity,x2=-Infinity,z1=Infinity,z2=-Infinity,y1=Infinity,y2=-Infinity;
      for(let i=0;i<pts.length;i+=3){
        x1=Math.min(x1,pts[i]);x2=Math.max(x2,pts[i]);
        y1=Math.min(y1,pts[i+1]);y2=Math.max(y2,pts[i+1]);
        z1=Math.min(z1,pts[i+2]);z2=Math.max(z2,pts[i+2]);
      }
      g.frame(0,0,yaw);
      for(let i=0;i<pts.length;i+=3){
        const a=work.width*((pts[i]-x1)/(x2-x1)-.5);
        const y=1.5+3.5*(pts[i+1]-y1)/(y2-y1);
        const c=work.depth*((pts[i+2]-z1)/(z2-z1)-.5);
        [pts[i],pts[i+1],pts[i+2]]=g.point(a,y,c);
      }
      plinth(3.64,1.5,2.25,'#afa693');
      b(0,.85,1.13,1.46,.74,.048,'#533c2a');
      for(let i=-2;i<=2;i++)b(0,.86+.1*i,1.16,i===2?.65:1.12,.018,.01,edge);
      break;
    }
    case 'andesco-isaacs':{
      plinth(88,12,52,S);
      for(let i=-3;i<=3;i++)o(i*10,16,-7,14,18-3*Math.abs(i),14,W,i*.15);
      for(const j of sides){
        const x=j*13;
        o(x,42,-2,12,19,10,W,j*.21);portrait(x*.74,64,-1,.92,W,S,j>0?'bun':'crop');
        for(const a of sides){
          limb([x+a*7,53,0],[x+a*14,39,8],[x+a*7,34,16],4,W);
          limb([x+a*5,30,0],[x+a*7,28,14],[x+a*8,14,19],6,W);
        }
      }
      o(15,23,17,14,10,13,W);
      o(-30,19,14,10,6,5,W);o(-24,25,14,5,6,5,W);
      for(const j of sides)o(-25,24,14+j*4,2,5,2,S);
      o(31,28,-6,7,4,3,S);l([35,29,-6],[41,28,-6],2,S,0);break;
    }
    case 'andesco-domino':
    case 'andesco-ajedrez':{
      const chess=id==='andesco-ajedrez',iron='#82422d',rust='#af6740';
      b(0,28,0,33,2,29,iron);l([0,0,0],[0,28,0],3,D);pad(0,0,15,15,D);
      for(const j of sides){
        const x=j*30;
        b(x,17,0,17,1.5,19,iron);
        for(const i of sides){
          l([x,17,i*7],[x+j*5,0,i*8],1,D);pad(x+j*5,i*8,3,3,D);
          t([[x,20,i*5],[j*18,18,i*6],[j*16,3,i*7],[j*10,2,i*7]],2,iron);
          t([[x,40,i*7],[j*20,32,i*10],[j*(i===j?5:14),31,i*6]],1.5,iron);
          o(j*(i===j?5:14),31,i*6,3,1,2,rust);
        }
        l([x,17,0],[x-j*4,42,0],6,iron,9,7);
        o(x-j*6,48,0,6,8,6,iron);o(x-j*12,47,0,3,2,2,rust);
        if(chess||j<0){o(x-j*6,53,0,10,1,9,D);d(x-j*6,0,53,5,6,iron,4)}
        else for(let i=-2;i<=2;i++)o(x-j*5+i*2,54,0,2,3,5,D);
      }
      if(chess){
        for(let i=0;i<8;i++)for(let j=0;j<8;j++)b((i-3.5)*2.7,29.2,(j-3.5)*2.7,2.7,.5,2.7,(i+j)%2?P:D);
        for(const i of [-3,-2,2,3])for(const j of [-3,-1,1,3]){
          d(i*2.7,j*2.7,29.5,2,1,i<0?D:W,.5);o(i*2.7,32,j*2.7,.8,1,.8,i<0?D:W);
        }
      }else for(let i=-3;i<=3;i++){
        b(i*3,29.5,i>1?4:0,2.7,1,5,W);
        for(let p=0;p<3;p++)d(i*3+.5*(p-1),p-1+(i>1?4:0),30,.15,.27,D);
      }
      break;
    }
    case 'andesco-palacios':{
      plinth(97,10,51);b(0,35,0,75,50,34,S);b(0,62,0,86,6,41,W);b(0,35,17,39,22,1,F);
      o(0,103,0,32,15,12,G);o(-21,102,0,16,16,13,G);
      for(const j of sides)for(const i of sides){
        const high=j===1&&i===1;
        limb([j*21,102,i*7],[j*26,high?96:84,i*8],[j*(high?38:29),high?86:67,i*9],5,G);
        o(j*(high?38:29),high?85:67,i*9,4,3,3,D);
      }
      o(24,118,0,10,20,10,G,-.35);o(35,129,0,15,8,8,G,-.51);
      t([[-31,111,0],[-42,100,0],[-46,78,3]],4,F);
      o(-2,130,0,9,17,10,G);portrait(-2,151,0,.76,G,D);
      for(const j of sides){
        l([29,134,j*4],[28,144,j*6],3,G,.3);
        limb([-2,119,j*6],[8,109,j*13],[0,95,j*14],4,G);
        limb([0,141,j*7],[6,131,j*13],[16,130,j*8],3,G);
        t([[16,130,j*8],[33,113,j*11],[43,124,j*6]],.75,D);
      }
      break;
    }
    case 'andesco-cayzedo':
    case 'andesco-belalcazar':{
      const flag=id==='andesco-cayzedo';
      plinth(50,9,43);b(0,32,0,36,46,31,W);b(0,56,0,42,5,36,S);
      b(0,34,16,24,17,1,flag?S:F);
      for(const j of sides){
        limb([j*5,91,0],[j*7,76,j*3],[j*9,61,j*4],5,G);
        o(j*9,60,j*4+2,4,2.5,7,F);
      }
      o(0,103,0,12,20,9,G);portrait(0,127,0,.89,G,F,flag?'crop':'bare');
      if(flag){
        l([13,58,6],[13,150,6],1.3,P);
        g.grid(14,8,(u,v)=>[13-22*u+8*v,145-52*v-6*u,6+4*sin(u*12)+5*v],G);
        limb([-10,114,1],[-14,98,11],[10,108,16],4,G);
        limb([10,114,1],[19,104,6],[14,117,7],4,G);palm(13,117,8,.73,.6,G);
      }else{
        o(0,132,0,10,6,10,F);o(0,130,0,12,1,12,P);
        limb([-9,114,0],[-26,116,2],[-42,117,5],4,G);
        palm(-43,117,5,.7,PI/2,G);l([-45,119,5],[-53,120,5],.9,G,.58);
        limb([10,115,0],[16,101,1],[12,94,10],4,G);
        l([12,100,10],[16,59,11],1.5,F,.55);b(12,92,10,12,1.7,2,P);
      }
      break;
    }
    // Bogotá. Rulers include the architectural supports.
    case 'andesco-pola':{
      // Las Aguas, Bogotá. The long folds turn across two knees. The post
      // and the wrists are exposed by a three-quarter sightline.
      const bronze='#405951', high='#577269', folds='#334b43', hair='#243834';
      plinth(55,6,50,S);
      b(0,9,0,49,5,44,S);b(0,28,0,42,34,38,'#bcb5a6');
      b(0,45,0,45,3,41,S);b(0,48,0,51,3,47,W);
      b(0,28,19.2,25,15,.8,'#473c30');
      for(let i=-2;i<=2;i++)b(0,28+i*1.7,19.7,i===2?11:17,.3,.23,P);
      b(0,50,0,30,1,31,folds);
      g.frame(0,0,yaw-.52);
      for(const j of sides){
        for(const a of sides)l([10*j,50,-4+a*8],[8*j,69,-4+a*7],1.45,hair,1);
        b(0,56,-4+8*j,19,1.7,1.5,folds);
      }
      b(0,69,-4,21,2,18,folds);
      b(0,76,-13,3.8,52,4,hair);b(0,102,-13,5,1.6,5,high);
      // Rings follow the lap, shins, hem and upper body separately.
      function fabric(rings,pleats,n,ink){
        g.grid(48,rings.length-1,(u,v)=>{
          const [y,xc,zc,w,d,amp,tilt]=rings[Math.round(v*(rings.length-1))];
          const a=u*2*PI;
          const ripple=amp*(sin(n*a+y*.072)+.45*cos((n+2)*a-.03*y));
          return [xc+cos(a)*(w+ripple),y+tilt*sin(a),zc+sin(a)*(d+ripple*pleats)];
        },ink);
      }
      fabric([[51,0,7,13,12,.6,1],[53,0,7,13.7,12.5,.85,1],[58,.4,7,12,12.5,.9,.4],
        [66,0,7,11,12,.94,0],[71,0,6,10.2,12.3,.56,1],[74,0,5,10,12,.56,.2],
        [76,0,3,10,11,.52,0],[77,0,0,8.5,8,.43,.25],[80,0,-3,7,6,.25,0]],1.38,12,bronze);
      for(const j of sides){
        o(j*5.5,51.5,17.5,3.1,1.55,6,hair,-.04,0,14);
        o(j*4.6,73.5,11.6,4.7,3.2,5.9,bronze,.1*j,0,15);
        t([[j*6.9,81,0],[j*10.3,74,7.4],[j*10.8,68,11],[j*12,52,12]],.47,high);
      }
      fabric([[76,0,-3,8.7,6.3,.2,.1],[79,0,-3,7,6,.21,0],[82,0,-3.4,6.6,5.3,.06,0],
        [86,0,-3.9,7.8,5.8,.2,.3],[90,0,-4.4,8.8,6.1,.28,.55],[93,0,-4.9,9,4.8,.17,.2],
        [95,0,-5,5,3.3,.15,.2],[95.4,0,-5,3.2,3.2,0,0]],1,9,bronze);
      d(0,-5,93,7,3,bronze,2.5,14);
      for(const j of sides){
        const shoulder=[j*8.4,91,-5.3],elbow=[j*11.1,81,-11.8],wrist=[j*2.4,77,-16.8];
        o(...shoulder,3.8,3.9,3.6,bronze);
        l(shoulder,elbow,3.5,bronze,2.1,12);o(...elbow,2.2,2.3,2.3,bronze);
        l(elbow,wrist,2.3,bronze,1.52,12);
        o(j*1.7,76.9,-17.2,2,1.8,1.6,high);
        t([[j*7,94,-2.3],[j*5.7,92,.6],[0,88.6,2.3]],.44,high);
        t([[j*9,91,-2.3],[j*6.4,88,.7],[j*2.1,87.1,2.1]],.29,high);
      }
      ring(0,77,-16.7,3.1,.58,F,PI/2);
      b(0,87,2.5,.56,3,.5,P);b(0,87.6,2.5,1.8,.55,.5,P);
      o(0,102,-4.3,5.5,7,5.6,bronze,0,-.16,22);
      o(0,99.7,-2.7,4.45,4.34,4,bronze,0,-.24,17);
      o(0,104.8,-6,5.95,5.35,5.6,hair,0,0,16);
      o(0,102,-10.7,4.3,4.2,4,hair);
      for(const j of sides){
        for(let i=0;i<5;i++)o(j*(1.05+i),107.4-i*.78,-1-i*.84,1.9,1.52,2.4,hair,-j*.46);
        o(j*5,100.5,-4,1,1.8,1,bronze);
        o(j*2.25,102.55,.76,1.45,.4,.56,folds,j*.07);
        o(j*2.25,103.58,.38,1.85,.5,.6,bronze,-j*.11);
        t([[j*4.9,104,-4.5],[j*5.1,100,-6.4],[j*4.5,96,-6],[j*5.6,93,-8]],.83,hair);
      }
      o(0,101.7,1.14,.86,1.7,1.3,high);
      o(0,99,1.23,1.4,.3,.54,folds);o(0,98.42,1.23,1.24,.37,.39,high);
      g.frame(0,0,yaw);
      break;
    }
    case 'andesco-rebeca':
    case 'andesco-ave':
    case 'andesco-danzarina':{
      const dance=id==='andesco-danzarina',child=id==='andesco-ave',k=dance?G:W;
      d(0,0,-2,3,40,S,40);ring(0,1,0,39,1.8,W,PI/2);
      d(0,0,0,.3,37,'#748985');d(0,0,0,9,14,S,10);pad(0,0,18,18,S);
      if(dance){
        limb([0,47,0],[-3,28,0],[-2,10,0],5,G);
        limb([3,46,1],[19,35,-1],[27,46,-8],5,G);
        o(0,57,0,8,16,7,G,-.23);portrait(5,75,0,.64,G,D,'bun');
        limb([-3,66,0],[-17,75,2],[-13,88,3],3,G);palm(-13,89,3,.59,0,G);
        limb([10,66,0],[23,62,4],[31,69,5],3,G);palm(32,70,5,.54,-1,G);
        g.grid(23,5,(u,v)=>{const a=u*PI*2,r=7+v*(9+3*sin(a*5));return [cos(a)*r,51-v*(8+6*sin(a)),sin(a)*r]},G);
      }else if(child){
        for(const j of sides)limb([j*4,33,0],[j*6,22,1],[j*7,10,2],4.3,W);
        o(0,40,0,10,15,9,W);portrait(-1,59,0,.87,W,S);
        o(1,41,10,9,7,6,S);t([[6,40,10],[11,49,10],[9,55,9]],2.6,W);
        o(8,55,9,4,3,3,W);l([5,55,9],[1,54,10],1.8,S,.3);
        for(const j of sides)limb([j*7,49,1],[j*12,39,8],[j*2,40,16],3.6,W);
      }else{
        o(0,15,-1,13,8,10,W);o(-3,32,-1,10,19,8,W,.27);portrait(-9,52,0,.87,W,S,'bun');
        limb([-6,17,0],[-16,12,10],[-3,10,14],6,W);
        limb([7,18,1],[14,28,4],[18,8,11],6,W);
        limb([-11,42,0],[-19,30,2],[-22,19,10],3.5,W);
        limb([4,41,0],[12,33,9],[4,29,17],3.5,W);
        d(4,17,27,4,2,W,7);o(-22,12,9,6,8,6,S);d(-22,9,17,6,3,W,4);
        ring(-27,17,9,4,1,W);
      }
      break;
    }
    case 'andesco-santander':
    case 'andesco-tenerani':
    case 'andesco-sucre':
    case 'andesco-caldas':
    case 'andesco-templete':{
      const temple=id==='andesco-templete',civic=id==='andesco-caldas',law=id==='andesco-santander',sucre=id==='andesco-sucre';
      const foot=temple?19:civic?58:law?44:sucre?49:54;
      if(temple){
        d(0,0,-2,5,58,S,56);d(0,0,3,4,53,W);d(0,0,7,12,17,S,14);
        for(let i=0;i<8;i++){
          const a=(i+.5)*PI/4,u=43*cos(a),v=43*sin(a);
          d(u,v,7,6,7,S,6);d(u,v,13,73,4.6,W,4);
          d(u,v,86,6,5,W,7);b(u,92,v,13,2,13,S,-a);pad(u,v,9,9,W);
        }
        d(0,0,93,9,52,W);d(0,0,102,3,55,S);
        g.grid(36,10,(u,v)=>[49*cos(u*PI*2)*cos(v*PI/2),105+25*sin(v*PI/2),49*sin(u*PI*2)*cos(v*PI/2)],G);
        for(let i=0;i<16;i++){
          const a=i*PI/8;
          t(g.path(10,v=>[49*cos(a)*cos(v*1.7),105+25*sin(v*1.7),49*sin(a)*cos(v*1.7)]),.7,F);
        }
        d(0,0,129,5,4,P);o(0,136,0,3,3,3,P);pad(0,0,23,23);
      }else{
        plinth(law?42:49,7,40);b(0,foot/2+3,0,33,foot-7,29,civic?F:S);
        b(0,foot-2,0,39,4,35,W);b(0,11,0,38,5,34,S);b(0,foot*.58,15,23,13,1,law?G:B);
        if(!civic&&!law&&!sucre)for(const j of sides)b(j*16.6,30,0,1,17,22,B);
      }
      const y=foot,k=civic?B:G;
      for(const j of sides){
        limb([j*4,y+29,0],[j*(sucre?8:5),y+17,j*3],[j*(sucre?9:6),y+3,j*4],4.2,k);
        o(j*(sucre?9:6),y+2,j*4+2,3,2,6,D);
      }
      o(0,y+37,0,9,15,7,k);d(0,0,y+25,11,11,k,7,14);
      portrait(0,y+57,1,.69,k,F);
      if(!civic){
        for(const j of sides)o(j*9,y+46,0,4,1.7,6,P);
        for(let i=0;i<6;i++)o(0,y+44-i*2,7,.71,.71,.55,P);
        l([9,y+34,1],[15,y+2,-4],1.1,D,.7);
      }
      if(law){
        limb([-8,y+45,0],[-16,y+36,1],[-22,y+39,10],3.5,k);
        l([-24,y+37,9],[-20,y+44,10],2,S);
        limb([8,y+45,0],[13,y+34,2],[9,y+29,5],3.5,k);
      }else if(civic){
        limb([-8,y+45,0],[-12,y+33,4],[-2,y+37,11],3.5,k);
        b(1,y+38,11,12,2,8,D,.25);b(1,y+39,11,11,1,7,P,.25);
        limb([8,y+45,0],[12,y+36,2],[4,y+50,7],3,k);
        b(-13,y+14,-1,8,28,9,B);o(-13,y+31,-1,6,6,6,G);
      }else{
        for(let i=-4;i<=4;i++)l([i*3+3,y+6,-10+sin(i*2)],[i*2,y+46,-4],2.4,k,1.65);
        limb([-8,y+45,0],[-14,y+39,3],sucre?[-20,y+32,8]:temple?[-26,y+51,7]:[-4,y+44,9],3.5,k);
        limb([8,y+45,0],[13,y+35,-1],[9,y+32,3],3.4,k);
        if(sucre)o(-20,y+31,8,6,3,3,D);
        if(temple)palm(-27,y+52,7,.52,1.2,G);
      }
      break;
    }
    case 'andesco-genio':
    case 'andesco-gandhi':
    case 'andesco-gardel':{
      const big=id==='andesco-genio',thin=id==='andesco-gandhi',y=big?9:44;
      plinth(big?38:26,5,26,S);
      b(0,y/2+2,0,big?30:20,y-4,19,F);b(0,y,0,big?35:23,2,22,S);
      if(!big)b(0,27,10,14,9,1,P);
      o(0,y+5,0,big?18:15,6,9,G);d(0,0,y+4,11,7,G,5);
      portrait(0,y+(big?21:17),0,big?1.61:1,G,D,thin?'bare':big?'crop':'hat');
      if(thin){
        for(const j of sides){
          ring(j*3.6,y+18,8.6,2.6,.28,P);
          l([j*6,y+18,8.6],[j*8,y+18,1],.26,P);
          o(j*1.6,y+13.8,8.5,1.7,.62,.7,F,-.15*j);
        }
        b(0,y+18,8.8,2.4,.5,.5,P);
      }else if(big){
        for(let i=-3;i<=3;i++)o(i*3.4,y+34-i*i*.4,-5,4,6,8,F,-i*.23);
        for(const j of sides)o(j*6,y+23,12,5,1,2,G,j*.3);
      }else{
        for(const j of sides)b(j*6,y+5,7,4,11,2,F,0,-j*.53);
        o(0,y+4,9,1.5,4,1,P);o(0,y+12.7,8,2.4,.58,.5,W);
      }
      break;
    }
    case 'andesco-mariposa':{
      const red='#c23729',hot='#e94a31';
      plinth(48,6,32,F);
      for(const j of sides){
        b(j*8,23,0,9,38,17,red,0,-j*.23);
        for(let i=0;i<4;i++){
          const r=35-6*i;
          // Broad folded ribbons, open slots between the laminae.
          g.grid(28,5,(u,v)=>{
            const a=-1.63+4.66*u;
            return [j*(32+r*cos(a)+5*v),56+r*sin(a)+8*v,(v-.5)*17+6*sin(a*2)+i*1.5];
          },i%2?red:hot);
          for(let n=0;n<8;n++){
            const a=-1.63+n*.59;
            o(j*(37+r*cos(a)),64+r*sin(a),8.5+6*sin(a*2)+i*1.5,1,1,1,F,0,0,6);
          }
          b(j*(19+i*5),30+i*2,0,6,45+i*2,14,red,0,-j*.48);
        }
      }
      b(0,43,0,8,57,19,hot);break;
    }
    case 'andesco-malabarista':{
      plinth(29,5,22,F);d(0,0,4,64,2.6,F);d(0,0,66,3,10,D);
      limb([-3,87,0],[-7,78,-1],[-5,70,0],3,G);
      limb([3,87,0],[12,82,1],[15,88,1],3,G);
      o(0,95,0,7,12,6,G,.14);portrait(-2,111,0,.56,G,F);
      for(const j of sides){
        limb([j*6,102,0],[j*13,94,0],[j*19,105,1],2.5,G);
        palm(j*19,106,1,.46,-j*.46,G);
      }
      t([[-19,108,0],[-13,121,0],[0,126,0],[15,120,0],[19,108,0]],.45,F);
      for(const [a,h] of [[-18,111],[-7,125],[13,122]])o(a,h,0,3,3,3,P);
      break;
    }
    case 'andesco-cascada':{
      const blue='#254986',light='#4275ae';
      plinth(64,5,43,F);
      for(let i=-3;i<=3;i++){
        const x=i*8,h=86-4*i*i,z=-10+Math.abs(i)*2;
        b(x,h/2,z,6.7,h,5,blue);
        for(let j=0;j<3;j++){
          const y=h-j*17;
          g.grid(16,3,(u,v)=>[x+6*(v-.5),y+9*sin(4.8*u)-u*9,z+10-10*cos(4.8*u)+j*3],j%2?blue:light);
          b(x,y-9,z+11+j*3,6,16,1,blue,0,0,-.29);
          o(x,y-11,z+13+j*3,.73,.73,.73,P,0,0,6);
        }
      }
      break;
    }
    case 'andesco-jacob':{
      plinth(40,5,34,F);
      const rail=(j,u)=>[j*(15-7*u)+9*sin(3*u),4+92*u,12*u-7+j*4*sin(5*u)];
      for(const j of sides)t(g.path(17,v=>rail(j,v*17/16)),2.5,F);
      for(let i=0;i<11;i++){
        const u=.05+i*.089;
        l(rail(-1,u),rail(1,u),1.9,B);
        for(const j of sides)o(...rail(j,u),2.7,2.7,2.7,P);
      }
      break;
    }
    case 'andesco-catedral':{
      plinth(72,6,43,S);
      for(const j of sides)for(let i=0;i<4;i++){
        const a=j*(7+i*7),h=93-i*14,z=i*6-10,k=['#b53427','#ed9d26','#2c4b88','#bd3a25'][i];
        b(a,h/2+4,z,4,h,14,k);
        b(a+j*4,h*.61,z+6,9,h*.7,3,k);
        g.face([[a-5,h,z+7],[a+5,h,z+7],[a-j*5,h+14,z+7]],k);
        b(a*.54,h*.78,z-5,Math.abs(a)+2,4,5,k,0,j*.21);
      }
      b(0,30,-16,7,50,8,'#294e8b');break;
    }
    case 'andesco-escalonado':{
      const rust=['#743c29','#9a5131','#67382c'];
      for(let i=0;i<7;i++){
        const x=(i-3)*11,y=6+i*9,z=(i-3)*-4;
        b(x,y,z,12,3,30,rust[i%3]);b(x-5,y-5,z,2.3,10,30,rust[(i+1)%3]);
        b(x,y,z+14,12,4,2,rust[2]);
        if(i===0||i===6){b(x,y/2,z-9,9,y,10,rust[0]);pad(x,z-9,9,10,rust[0])}
      }
      break;
    }
    default:return;
  }
  const {vertices:v,rgb,indices}=g;
  let peak=0;
  for(let i=1;i<v.length;i+=3)peak=Math.max(peak,v[i]);
  const scale=H/peak;
  for(let i=0;i<v.length;i++)v[i]*=scale;
  for(const [u,w,a,c,k] of supports){
    const X=u*scale,Z=w*scale,slope=g.grade(X,Z);
    const h=Math.min(0,slope)-(id==='andesco-pensamiento' ? .09 : .06),top=Math.max(.09,slope+.025);
    b(X,(h+top)/2,Z,a*scale,top-h,c*scale,k);
    g.contact(X,Z,a*scale,c*scale,.23*H);
  }
  // A tight oriented body collider above the independent ground contacts.
  let left=Infinity,right=-Infinity,front=-Infinity,back=Infinity;
  for(let i=0;i<v.length;i+=3){
    const a=v[i]*cos(yaw)-v[i+2]*sin(yaw),c=v[i]*sin(yaw)+v[i+2]*cos(yaw);
    left=Math.min(left,a);right=Math.max(right,a);front=Math.max(front,c);back=Math.min(back,c);
  }
  if(id==='andesco-templete')g.post(0,0,17*scale,H*.65);
  else if(['andesco-ave','andesco-rebeca','andesco-danzarina'].includes(id)){
    g.post(0,0,41*scale,4*scale);g.post(0,0,15*scale,H);
  }else g.contact((left+right)/2,(front+back)/2,right-left,front-back,H,0,.14*H);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(v,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.65,metalness:.26}));
  const mesh=new T.Mesh(geometry,material);
  mesh.position.set(x,g.base,z);mesh.castShadow=true;mesh.receiveShadow=true;
  parent.add(mesh);geometry.addEventListener('dispose',()=>material.dispose());
}
