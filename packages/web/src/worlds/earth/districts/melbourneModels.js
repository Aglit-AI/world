import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Melbourne's municipal asset numbers match melbourneArt.js. Dimensions in
// metres follow the linked installation records. Bearings, secondary curves,
// unmeasured details and the spacing of grouped elements are approximations.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;
const silver='#b1c3ce',bright='#e6f0ef',iron='#536674',slate='#49535d',basalt='#313842';
const ochre='#a67f45',gold='#efbc4d',ivory='#efeadd',bronze='#604938';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function melbourne({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,point,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const art=id.slice(4);
  const metal=art==='1092464'||art==='1092462'||art==='1092463'||art==='1636851';
  let motion;
  switch(art){
    // Reed Vessel. Virginia King specifies an 18 × 2.5 × 6.5 m installation.
    case '1092463':{
      const hull=(u,t)=>{
        const a=(2*u-1),r=Math.pow(Math.max(0,1-a*a),.7);
        return [9*a,4.1+2.4*a*a+1.47*r*t*t,1.25*r*t];
      };
      for(let side of [-1,1]){
        for(let j=0;j<8;j++){
          const t=j/8;
          grid(42,3,(u,v)=>hull(u,side*(t+.096*v)),j%2?silver:'#8da6b2');
        }
        tube(path(38,u=>hull(u*38/37,side)),.057,bright);
        // Paired louvres between the footbridge and suspended hull.
        for(let j=0;j<22;j++){
          const y=.32+j*.165;
          block(0,y,side*(1.18-.13*y),9.9,.115,.13,j%3?silver:iron,0,0,side*.32);
        }
        for(let a of [-4.9,0,4.9])beam([a,0,side*1.24],[a,4.9,side*.5],.074,iron);
        for(let j=0;j<32;j++){
          const a=-4.8+.309*j;
          beam([a,.13,side*1.35],[a,3.94,side*.79],.016,j%3?'#89bcc3':'#d6efec',.012,5);
        }
        contact(0,side*1.07,10,.32,4);
        block(0,.042,side*2.52,17.2,.085,3.25,'#4c8290');
        block(0,.06,side*4.145,17.5,.17,.19,slate);
        contact(0,side*4.145,17.5,.19,.145);
      }
      for(let j=1;j<39;j++){
        const u=j/39;
        tube(path(11,t=>hull(u,t*2.2-1)),.027,bright,false,5,11);
      }
      for(let j=0;j<100;j++)block(-8.91+.18*j,.115,0,.168,.18,1.94,j%3?'#977b62':'#b09778');
      contact(0,0,18,1.94,.205,0,-Infinity,'roof');
      contact(0,0,13,2.5,6.4,0,4.05);
      break;
    }
    // Aurora. Bartlett's own dimensions are 12 m, correcting the municipal unit label.
    case '1092464':{
      const net=(u,t)=>{
        const a=u*tau,r=4.6*(.26+.74*sin(PI*t*.78));
        return [r*sin(a)+.95*(t-.5),4.98+5.3*t+1.7*t*sin(3*a+.42)+.42*cos(a),r*cos(a)];
      };
      for(let j=0;j<3;j++){
        const a=j*tau/3+.38,X=5.76*sin(a),Z=5.76*cos(a);
        const spine=t=>[sin(a)*(5.76-3.1*sin(PI*t*.92)),grade(X,Z)*(1-t)+11.84*t,cos(a)*(5.76-3.1*sin(PI*t*.92))];
        for(let k=0;k<22;k++)beam(spine(k/22),spine((k+1)/22),.41-k*.013,silver,.397-k*.013,12);
        const top=net(a/tau,1);
        beam(spine(1),top,.125,bright);
        beam(spine(.46),net(a/tau,.15),.11,iron);
        disk(X,Z,grade(X,Z)-.15,.28,.53,iron);
        post(X,Z,.45,3);
        // The legs sweep inward by about 1.2 m at walking head height.
        for(const t of [1.5/22,3/22]){
          const [u,y,v]=spine(t);
          post(u,v,.41,y+.55);
        }
      }
      for(let j=0;j<36;j++)tube(path(16,t=>net(j/36,t*16/15)),.047,j%4?silver:bright,false,6,20);
      for(let j=0;j<=16;j++)tube(path(48,u=>net(u,j/16)),(j===16||j===0) ? .13 : .038,j%3?bright:silver,true,6,72);
      break;
    }
    // Great Petition. A continuous rolled sheet, with narrow folded edges.
    case '1291344':{
      const rise=grade(9.9,0)-grade(-9.9,0);
      const edge=(a,y,b)=>[a,.34+y+rise*a/20,b];
      const control=[[-8.15,1.3],[-7.97,.79],[-8.64,.58],[-9.3,1.18],[-8.73,1.91],[-7.79,1.87],[-7.35,.66],[-8.48,.04],[-9.6,.54],[-9.86,1.83],[-8.7,2.8],[-6.5,2.11],[-4,.28],[-1.2,.07],[2,.27],[5.9,1.96],[7.81,3.18],[9.61,2.39],[9.76,.81],[8.33,.04],[7.01,.6],[7.03,1.89],[8.3,2.42],[9.2,1.6],[8.39,.69],[7.78,1.12],[8.19,1.58]];
      const curve=new T.CatmullRomCurve3(control.map(([a,h])=>new T.Vector3(a,h,0)));
      const strip=(u,t,d)=>{
        const p=curve.getPoint(u),n=curve.getTangent(u);
        return edge(p.x-d*n.y,p.y+d*n.x,t*1.05);
      };
      for(const sign of [-1,1]){
        grid(224,1,(u,v)=>strip(u,v*2-1,sign*.048),sign===1?'#fffff9':'#d6dfdf');
        grid(224,1,(u,v)=>strip(u,sign,(v*2-1)*.048),'#f8f8ee');
      }
      for(let j=0;j<20;j++){
        const a=j-9.5,top=.32+rise*a/20;
        block(a,top-.27,0,.996,.54,2.42,j%2?slate:'#505960',0,Math.atan(rise/20));
      }
      contact(-8.31,0,3.34,2.2,3.18);contact(8.33,0,3.37,2.2,3.52);
      // Follow the rising sheet between the two rolls at half-metre intervals.
      if(store){
        const width=13.3/27;
        let i=0,left=strip(0,0,.048),right=left;
        for(let j=-13;j<=13;j++){
          const a=j*width;
          while(right[0]<a&&i<224){
            left=right;
            right=strip(++i/224,0,.048);
          }
          const t=(a-left[0])/(right[0]-left[0]);
          contact(a,0,width,2.18,left[1]+t*(right[1]-left[1]));
        }
      }
      break;
    }
    // Woodward's open C. Separate the falling threads from the steel header.
    case '1091146':{
      // Keep the basin level and extend its skirt to the downhill rim.
      let bottom=-.22;
      for(let i=0;i<32;i++){
        const [a,,b]=radial(i*tau/32,5.05,0);
        bottom=Math.min(bottom,grade(a,b)-.12);
      }
      disk(0,0,bottom,.06-bottom,5.05,slate,5.05,64);
      disk(0,0,.06,.03,4.82,'#488591',4.82,64);
      disk(0,0,.09,.05,2.64,'#78858a');
      const angle=t=>.56+(tau-1.12)*t;
      for(const r of [2.89,4.07])for(let y of [3.04,3.39]){
        tube(path(36,t=>radial(angle(t*36/35),r,y)),.063,bright,false,7,60);
      }
      for(let j=0;j<=25;j++){
        const t=angle(j/25);
        for(const h of [3.04,3.39])beam(radial(t,2.89,h),radial(t,4.07,h),.041,silver);
        if(!(j%5)){
          for(const r of [2.89,4.07]){
            beam(radial(t,r,.05),radial(t,r,3.39),.078,iron);
            const [a,,b]=radial(t,r,0);post(a,b,.11,3.39);
          }
        }
        if(j===25)continue;
        for(let k=0;k<8;k++){
          const a=angle((j+k/8)/25),r=3.46+.23*cos(k*.9);
          const [X,,Z]=radial(a,r,0);
          beam([X,.1,Z],radial(a,r*.98,3.1),.02,k%3?'#9bd1d9':'#f1ffff',.011,5);
          if(k%2===0)oval(X,.104,Z,.135,.039,.12,'#a1d3d9',0,0,7);
        }
      }
      post(0,0,5.05,.09,-Infinity,'roof');
      post(0,0,2.64,.14,-Infinity,'roof');
      break;
    }
    // Armstrong's Eagle. Swept wooden silhouette within the 25 m envelope.
    case '1559938':{
      frame(0,0,-.62);
      const chalk='#ecece3',ash='#d0d4cb';
      const outline=[
        [-.6,-.26,1.71,1.32],[.6,-.29,1.72,1.38],[5.2,-.67,1.76,1.7],
        [9.5,-.77,2.35,2.1],[13,-.64,3.16,2.82],[17.8,-.14,3.44,3.04],
        [20.7,.19,3.08,2.49],[22.58,.55,2.56,2.15],[23.81,.8,1.92,1.97],
        [24.6,.62,1.6,1.36],[25,.42,.54,.56],[25,.42,0,0]
      ];
      const bird=(a,t)=>{
        const f=t*(outline.length-1),j=Math.min(Math.floor(f),outline.length-2);
        const [y,x,w,d]=outline[j].map((p,i)=>p+(f-j)*(outline[j+1][i]-p));
        return [x+w*cos(a),y,d*sin(a)];
      };
      grid(36,44,(u,t)=>bird(u*tau,t),chalk);
      for(let d of [-1,1]){
        oval(-.48,14.28,d*2.02,2.04,6.93,1.18,ash,-.25,0,18);
        oval(1.85,22.82,d*1.83,.28,.3,.18,'#302f32');
        oval(1.98,22.9,d*1.95,.064,.069,.047,ivory);
        tube([[-1,8.32,d*1.64],[.9,13.85,d*2.45],[1.55,18,d*2.62]],.076,'#b4b7b0');
      }
      const tip=[4.86,21.12,0],brow=[3.82,23.45,0];
      for(const d of [-1,1]){
        const a=[2.06,24.02,d*1.08],b=[2,21.7,d*1.05],m=[4.88,22.77,d*.33];
        face([a,b,m,brow],ivory);face([b,m,tip],ash);
        face([m,tip,brow],chalk);face([a,brow,[2.05,24.15,0]],chalk);
      }
      // Fit the oval lower trunk without blocking the narrow sides at grade.
      post(-.45,0,1.51,3);
      for(const d of [-1,1])post(-.45+d*.44,0,1.30,3);
      post(-.45,0,1.82,25,3);
      break;
    }
    // Federation Bells. Model all 39 inverted bowls, including their inner
    // walls and bronze lips. Ring positions approximate the middle terrace.
    case '1517305':{
      for(let row=0;row<3;row++){
        const n=[8,13,18][row];
        for(let j=0;j<n;j++){
          const t=(j+.32*row)*tau/n,r=[2.1,4.63,7.8][row];
          const a=sin(t)*r*1.17,b=cos(t)*r*.79,h=grade(a,b);
          const variation=((j*17+row*5)%23)/22;
          const size=row===2&&j===4?1.36:.23+.48*variation;
          const y=h+2+((j*7+row*3)%13)/3;
          disk(a,b,h-.11,.21,.33,slate,.29,12);
          disk(a,b,h+.1,y-h-.1,.132,iron,.099,10);
          disk(a,b,y-.21,.19,.18,bronze,.2,12);
          const rim=y+1.24*size;
          const contour=[[0,0],[.42,0],[.65,.18],[.76,.55],[.88,1.01],[1,1.22],[.93,1.24],[.78,.99],[.65,.51],[.5,.23],[0,.14]];
          shape(new T.LatheGeometry(contour.map(([r,h])=>new T.Vector2(r*size,h*size)),20).translate(a,y,b),j%3?'#ad8045':'#8b714f');
          hoop(a,rim,b,.964*size,.036*size,'#e4b774',PI/2,0,20);
          beam([a,y+.1,b],[a,rim-.22*size,b],.026,basalt);
          post(a,b,.14,y);
          // Carry feet on the inner bronze floor without filling the open bowl.
          post(a,b,.42*size,y+.14*size,y);
        }
      }
      break;
    }
    // Vault. Separate the heavy plate faces, their cut edges and weld ribs.
    case '1086752':{
      const yellow='#ffcd08',light='#ffdf25',dark='#d69904';
      function plate(corners,ink){
        const [a,b,c]=corners.map(vec);
        const normal=b.sub(a).cross(c.sub(a)).normalize().multiplyScalar(.087);
        const back=corners.map(p=>vec(p).sub(normal).toArray());
        face(corners,ink);face(back.slice().reverse(),ink);
        corners.forEach((p,i)=>{
          const j=(i+1)%corners.length;
          face([p,corners[j],back[j],back[i]],i%2?dark:light);
        });
      }
      plate([[-5.92,-.23,2.9],[-2.04,-.22,4.97],[-.28,5.15,.13]],yellow);
      plate([[-5.92,-.23,2.9],[-.28,5.15,.13],[-4.12,4.17,-2.62]],light);
      plate([[-4.12,4.17,-2.62],[-.28,5.15,.13],[.87,6.15,-4.98]],yellow);
      plate([[-.28,5.15,.13],[.87,6.15,-4.98],[4.87,3.84,-2.25]],light);
      plate([[.87,6.15,-4.98],[4.87,3.84,-2.25],[4.1,-.24,-4.88]],'#f0ac06');
      plate([[4.1,-.24,-4.88],[4.87,3.84,-2.25],[5.92,-.18,2.46]],yellow);
      plate([[4.87,3.84,-2.25],[5.92,-.18,2.46],[2.92,-.15,3.92]],light);
      plate([[-.28,5.15,.13],[4.87,3.84,-2.25],[2.92,-.15,3.92]],yellow);
      plate([[-.28,5.15,.13],[2.92,-.15,3.92],[.39,2.63,4.32]],'#f0b600');
      beam([-.28,5.15,.13],[4.87,3.84,-2.25],.075,dark,.075,4);
      contact(-3.68,3.14,4.63,1.29,2.6,-.5);contact(4.94,-1.2,1.45,8.03,3.95,.24);
      contact(3.62,2.95,3.16,1.64,2.78,.38);contact(0,0,8.12,4.17,5.8,0,3.42);
      break;
    }
    case '1086510':{
      // Rough granite podium, inset inscription panels and a polished taper.
      const rock='#a6a099',red='#825848';
      for(const [y,h,w,ink] of [[-.24,.44,4.1,slate],[.2,.24,3.68,rock],[.44,.24,3.15,'#81796f'],[.68,.25,2.73,rock],[.93,1.63,2.17,'#bcb2a8'],[2.56,.14,2.39,red],[2.7,.12,2.51,rock],[2.82,.25,2.16,red],[3.07,.25,1.91,rock],[3.32,.22,1.48,'#756c63']]){
        block(0,y+h*.5,0,w,h,w,ink);
        // Support the four granite steps outside the central shaft contact.
        if(w>2.65)contact(0,0,w,w,y+h);
      }
      for(let j=0;j<4;j++){
        frame(0,0,j*PI*.5);
        block(0,1.75,1.095,1.56,1.21,.1,red);
        for(let k=0;k<8;k++)block(0,2.13-.115*k,1.148,k%3?1.21:.78,k? .018:.04,.014,'#d8c39d');
        const corner=(y,w)=>[[-w,y,w],[w,y,w]];
        face([...corner(3.54,.65),...corner(7.93,.338).reverse()],j%2?'#8a8177':'#94877e');
        beam([-.65,3.54,.65],[-.338,7.93,.338],.026,'#cec1b4');
      }
      frame();
      block(0,7.98,0,.87,.11,.87,bronze);
      for(let k=-1;k<=1;k++){
        hoop(.39*k,8.21,0,.171,.044,gold);
        hoop(.39*k,8.53,0,.154,.044,gold);
      }
      disk(0,0,8.65,.11,.42,bronze);
      oval(0,9.27,0,.578,.578,.578,gold,0,0,24);
      for(let k=0;k<4;k++)hoop(0,9.27,0,.591,.018,ochre,0,k*PI/4);
      hoop(0,9.27,0,.628,.055,bronze,1.32);
      disk(0,0,9.79,.2,.13,ochre,.256);
      for(let j=0;j<6;j++)tube([radial(j*tau/6,.23,9.96),radial(j*tau/6,.19,10.12),[0,10.17,0]],.033,gold);
      oval(0,10.19,0,.088,.09,.088,gold);
      contact(0,0,2.65,2.65,10.27);
      break;
    }
    // Fitzroy Gardens, ten Corinthian columns on a circular bluestone base.
    case '1088152':{
      disk(0,0,-.53,.62,4.15,slate);
      disk(0,0,.09,.16,3.86,'#757774');
      disk(0,0,.25,.15,3.64,'#cbc5b5');
      for(let j=0;j<10;j++){
        const t=(j+.5)*tau/10,a=3*sin(t),b=3*cos(t);
        block(a,.51,b,.64,.22,.64,ivory,t);
        for(const [h,r] of [[.63,.29],[.76,.243],[3.83,.22],[4.22,.34]])disk(a,b,h,.093,r,'#e8e1cd',r,18);
        disk(a,b,.72,3.23,.224,ivory,.178,20);
        for(let k=0;k<12;k++){
          const p=k*tau/12;
          beam([a+.213*sin(p),.87,b+.213*cos(p)],[a+.177*sin(p),3.82,b+.177*cos(p)],.016,'#fff8e4',.014,5);
          const q=[a+.264*sin(p),4.14,b+.264*cos(p)];
          beam([a+.156*sin(p),3.87,b+.156*cos(p)],q,.032,ivory,.062,6);
          hoop(...q,.056,.026,'#e3dac4',0,p,10);
        }
        block(a,4.33,b,.76,.14,.76,ivory,t);
        post(a,b,.29,4.43);
      }
      for(const [y,h,r,t,ink] of [[4.39,.15,3.56,3.59,ivory],[4.54,.33,3.45,3.45,'#cac2af'],[4.87,.12,3.6,3.69,ivory],[4.99,.13,3.82,3.75,'#e2d9c4']])disk(0,0,y,h,r,ink,t,64);
      for(let j=0;j<60;j++)block(...radial(j*tau/60,3.46,4.76),.12,.18,.155,ivory,j*tau/60);
      grid(64,14,(u,v)=>radial(u*tau,3.67*cos(v*PI/2),5.11+1.47*sin(v*PI/2)),'#dfded0');
      for(let j=0;j<10;j++)tube(path(13,t=>radial(j*tau/10,3.67*cos(1.7*t),5.12+1.47*sin(1.7*t))),.055,ivory);
      disk(0,0,6.48,.27,.2,'#bab4a2',.14);
      post(0,0,3.86,.25,-Infinity,'roof');post(0,0,3.64,.4,-Infinity,'roof');post(0,0,3.6,6.6,4.39,'roof');
      break;
    }
    case '1092465':{
      const ink='#171c24',glaze='#222934';
      // Keep the plinth top level while seating its downhill edge on Waterview Walk.
      const drop=-Math.min(0,grade(-1.385,-.95),grade(-1.385,.95),grade(1.385,-.95),grade(1.385,.95));
      block(0,.035-drop/2,0,2.77,.18+drop,1.9,'#a5a59d');
      oval(-.33,.98,0,.94,.91,.78,ink,.11,0,28);
      oval(.47,1.52,0,.54,.84,.61,glaze,.19,0,24);
      oval(.56,2.22,0,.67,.62,.61,ink,-.09,0,24);
      for(let d of [-1,1]){
        oval(.236,3.04,d*.27,.218,.813,.192,ink,.31+d*.145,0,22);
        oval(-.63,.76,d*.44,.53,.61,.38,glaze,-.48);
        oval(.71,.319,d*.36,.508,.228,.29,ink,-.05);
      }
      oval(-1.15,.98,0,.155,.25,.24,ink);
      contact(0,0,2.33,1.46,2.81);
      break;
    }
    // Wang's eight identical 92 cm casts. Local +z faces the meeting.
    case '1636858':{
      const lacquer='#d52929',deep='#9f2020',red='#e04234';
      for(let i=0;i<8;i++){
        const t=i*tau/8,a=1.57*sin(t),b=1.57*cos(t);
        frame(a,b,t+PI);
        const y=grade(0,0);
        // Hip, hunched back and chest wrap around the two raised knees.
        oval(0,y+.265,-.127,.209,.126,.167,deep,0,0,10);
        oval(0,y+.477,-.068,.163,.274,.146,lacquer,0,.46,12);
        oval(0,y+.63,.057,.227,.127,.145,lacquer,0,.45,12);
        beam([0,y+.652,.05],[0,y+.772,.136],.096,deep,.081);
        oval(0,y+.813,.15,.093,.113,.112,lacquer,0,.16,15);
        oval(0,y+.774,.19,.08,.079,.081,lacquer,0,.38,11);
        oval(0,y+.787,.259,.02,.033,.021,red,0,.2,8);
        for(const s of [-1,1]){
          const shoulder=[.204*s,y+.633,.07],elbow=[s*.258,y+.475,.192];
          const sole=grade(s*.14,.157);
          const hip=[.136*s,y+.254,-.119],knee=[s*.184,y+.415,.214],ankle=[s*.14,sole+.082,.081];
          beam(hip,knee,.112,lacquer,.087);beam(knee,ankle,.074,deep,.053);
          oval(...knee,.086,.091,.08,lacquer,0,0,8);
          oval(s*.14,sole+.049,.157,.071,.061,.163,lacquer,0,0,9);
          oval(...shoulder,.079,.078,.083,lacquer,0,0,9);
          beam(shoulder,elbow,.075,lacquer,.06);
          oval(...elbow,.06,.059,.06,deep,0,0,8);
          const wrist=[s*.044,y+.471+s*.017,.316];
          beam(elbow,wrist,.058,red,.037);
          oval(...wrist,.078,.034,.047,lacquer,-.12,0,9);
          oval(s*.086,y+.8,.139,.019,.031,.021,deep,0,0,7);
          beam([s*.018,y+.807,.253],[s*.061,y+.812,.236],.007,deep,.006,5);
        }
        post(0,.035,.34,y+.92);
      }
      break;
    }
    case '1092462':{
      // Each pair of cups rotates about its own axle on the stationary rim.
      const hues=['#258ec0','#db5163','#f3b635','#76ae99','#f2783f'];
      const center=7.4,r=5.67,axles=[];
      disk(0,0,-.37,.61,1.43,slate,1.38);
      post(0,0,1.38,.24); // Walkable top of the tapered plinth.
      for(let side of [-1,1]){
        beam([side*.65,.2,0],[side*1.5,2.12,0],.28,silver,.17);
        hoop(0,center,.12*side,r,.12,silver);
        contact(side*.73,0,.72,1,2.5);
      }
      for(let j=0;j<22;j++){
        const t=j*tau/22,X=cos(t)*r,Y=center+sin(t)*r;
        const length=Math.min(.98+.84*(.5+.5*cos(t*5)),Y-.32,14.68-Y),depth=j%2 ? .71 : -.71;
        beam([X,Y,-.86],[X,Y,.86],.081,iron);
        const low=vertices.length/3;
        beam([X-length,Y,depth],[X+length,Y,depth],.044,bright);
        for(const d of [-1,1]){
          const u=X+d*length,hue=hues[(j+(d+1))%hues.length],radius=.197+.063*sin(t*7)**2;
          shape(new T.SphereGeometry(radius,12,7,0,tau,0,PI/2).rotateX(d<0?PI:0).translate(u,Y,depth),hue);
          hoop(u,Y,depth,radius,.022,silver,PI/2,0,14);
        }
        axles.push([low,vertices.length/3,X,Y,(j%2?1:-1)*(.42+.28*sin(t*3))]);
      }
      motion={axles,time:{value:0}};
      break;
    }
    case '1636851':{
      // Two species of granite cone beneath a woven crescent of steel.
      disk(0,0,-.18,.25,2.87,slate);
      disk(0,0,.07,.03,2.56,'#84847b');
      hoop(0,.11,0,2.6,.026,ochre,PI/2);
      for(let j=0;j<24;j++){
        const t=j*tau/24;
        beam(radial(t,2.52,.109),radial(t+.14,1.29,.109),.014,'#c28456');
      }
      for(let j=0;j<24;j++){
        const strand=t=>{
          const a=.35+t*(tau-1.13),phase=j*tau/24+(j%2?-1:1)*t*tau*2;
          const width=.041+.38*sin(PI*t),r=1.63+width*cos(phase);
          return [r*cos(a),2.14+r*sin(a),-.35+width*sin(phase)];
        };
        tube(path(107,u=>strand(u*107/106)),.041,j%3?bright:silver,false,6,108);
      }
      for(const side of [-1,1]){
        const a=.676*side,b=.63,h=side<0 ? .58 : .71,rows=side<0?6:8;
        oval(a,.12+h,b,.53,h,.48,'#928b7f',-.21*side);
        for(let i=1;i<rows;i++){
          const t=(i+.1)*PI/rows,diam=sin(t);
          for(let j=0;j<9;j++){
            const p=(j+i*.47)*tau/9,X=a+.5*diam*sin(p)+.09*side*cos(t);
            oval(X,.12+h+h*cos(t),b+.455*diam*cos(p),.146,.162,.143,
              (i+j)%3?'#c7bdac':'#b9afa2',-.32*sin(p),.18*cos(p),8);
          }
        }
        post(a,b,.58,h*2+.2);
      }
      post(0,0,2.86,.1,-Infinity,'roof');contact(0,-.35,2.4,.86,.98);
      break;
    }
    case '1088163':{
      // Low, rounded granite seat. Steel clasp follows the gathered seam.
      const rose='#a36460',dark='#794b4c',rim='#c2c2bf';
      const profile=(a,t)=>{
        const y=.248+.237*sin(t),q=Math.pow(Math.max(.001,cos(t)),.47);
        const body=q*(1-.17*sin(t)+.045*cos(4*a));
        return [.922*body*cos(a),y,.677*body*sin(a)];
      };
      grid(52,24,(u,v)=>profile(u*tau,PI*(v-.5)),rose);
      for(const d of [-1,1]){
        const arch=t=>[.914*cos(PI*t),.174+.324*Math.max(0,sin(t*PI))**.61,d*(.053+.061*sin(t*PI)**2)];
        tube(path(36,t=>arch(t*36/35)),.035,rim,false,8,45);
        oval(.092*d,.577,.021*d,.077,.073,.076,bright);
        beam([.103*d,.467,.096*d],[.09*d,.59,.011*d],.033,iron);
        oval(.919*d,.171,0,.052,.063,.11,iron);
        for(let j=-1;j<=1;j++)tube([[.85*d,.37,j*.25],[.934*d,.236,j*.194],[.755*d,.016,j*.139]],.012,dark);
      }
      post(0,0,.69,.48,-Infinity,'roof');
      break;
    }
    case '1086745':{
      // Spronk's sunken library corner. Both cornices disappear below grade.
      frame(0,0,-1.4);
      const peak=[.57,2.5,.98],left=[-3.5,-.22,.98],right=[3.5,-.22,-1.13],back=[.46,-.22,-1.52];
      face([left,peak,back],'#636974');face([right,peak,back],'#485360');
      for(const [edge,end] of [[left,1],[right,-1]]){
        const bottom=[peak[0],-.22,peak[2]];
        face([edge,peak,bottom],end>0?'#343e48':'#465563');
        const span=(t,dy,off)=>{
          const p=edge.map((v,i)=>v+t*(peak[i]-v));
          p[1]+=dy;
          if(end>0)p[2]+=off;
          else{p[0]+=.584*off;p[2]+=.812*off}
          return p;
        };
        for(const [y,h,d,col] of [[0,.12,.19,'#848993'],[-.12,.08,.13,'#657080'],[-.2,.17,.085,'#52606e'],[-.37,.076,.134,'#788491'],[-1.16,.115,.117,'#69778a'],[-1.275,.067,.09,slate]]){
          face([span(0,y,d),span(1,y,d),span(1,y-h,d),span(0,y-h,d)],col);
          face([span(0,y,d),span(1,y,d),span(1,y,0),span(0,y,0)],'#9aa0a9');
          face([span(0,y-h,d),span(1,y-h,d),span(1,y-h,0),span(0,y-h,0)],basalt);
        }
        for(let j=2;j<12;j++){
          const p=span(j/12,-.299,.109);block(...p,.117,.156,.058,'#89929c',end>0?0:.62,end*.53);
        }
        for(let j=1;j<4;j++)beam(span(j/4,-.45,.003),span(j/4,-1.15,.003),.008,basalt);
        if(end===1){
          // Last exposed letters on the angled frieze.
          const strokes=[
            [[0,0],[0,1],[.56,1],[.81,.79],[.74,.55],[0,.51]],
            [[.37,.51],[.86,0]],[[1.21,1],[1.64,.52],[2.04,1]],[[1.64,.52],[1.64,0]]
          ];
          const textPoint=([a,b])=>span(.654+a*.128,-1.078+.025*a+.42*b,.022);
          for(const path of strokes)for(let j=1;j<path.length;j++)beam(textPoint(path[j-1]),textPoint(path[j]),.025,gold,.025,6);
        }
      }
      // Follow the receding right cornice instead of blocking the empty corner.
      contact(-1,0,3.8,2.2,2.5);
      for(let i=0;i<5;i++){
        const x=.9+.4*i,front=1.17-(x-.57)*2.11/2.93;
        contact(x+.2,(front-1.1)/2,.4,front+1.1,2.5-(x-.57)*2.72/2.93);
      }
      break;
    }
    case '1092460':{
      const bark='#5b4840',shadow='#342e2c',light='#786458',hide='#f1eee4',patch='#232323';
      // Bare, tapering forks. Raised strands follow the bend of the branch.
      function limb(points,start,end){
        const curve=new T.CatmullRomCurve3(points.map(vec));
        const frames=curve.computeFrenetFrames(30,false);
        const skin=(u,t)=>{
          const p=curve.getPointAt(u),j=Math.round(30*u),a=t*tau;
          const r=(start+(end-start)*u)*(1+.09*cos(a*5-u*3)+.053*sin(a*3+u*5));
          return p.addScaledVector(frames.normals[j],cos(a)*r)
            .addScaledVector(frames.binormals[j],sin(a)*r).toArray();
        };
        grid(30,15,skin,bark);
        for(let j=0;j<4;j++)tube(path(16,u=>skin(u*16/15,j/4+.075*u)),.017,j%2?shadow:light,false,5,21);
      }
      limb([[0,-.35,0],[.17,1.4,.05],[-.15,3.11,.05],[.13,4.8,0],[.39,5.95,-.12]],.53,.245);
      limb([[-.04,3.4,0],[-.71,4.58,.08],[-1.12,5.7,.17],[-1.8,6.67,.26],[-1.83,7.79,.25]],.245,.064);
      limb([[.21,4.97,0],[1.14,5.52,.14],[1.54,6.51,.41],[2.15,7.12,.32]],.239,.046);
      limb([[.78,5.35,0],[1.13,6.8,-.44],[1.46,7.98,-.31]],.156,.031);
      limb([[-.87,4.99,0],[-1.48,5.59,-.17],[-2.37,5.84,-.42]],.142,.029);
      limb([[-1.75,6.56,.26],[-2.25,6.97,.03],[-2.47,7.49,.04]],.104,.025);
      // The upturned animal lies along the crook, with its long neck
      // hanging below the trunk's fork. Black patches wrap over the ribs.
      const cow=(u,t,q=1)=>{
        const a=t*tau,h=PI*(u-.5),r=q*Math.pow(Math.max(0,cos(h)),.69);
        const x=1.35*sin(h);
        return [x,6.24+.616*r*sin(a)+x*.16,.19+.505*r*cos(a)];
      };
      grid(38,30,cow,hide);
      for(const [a,b,w,h] of [[.313,.03,.14,.144],[.68,.26,.175,.15],[.865,.04,.096,.18],[.53,.61,.195,.146],[.39,.86,.12,.056],[.737,.905,.072,.057]]){
        grid(22,5,(u,v)=>{
          const t=tau*u,k=v*(1+.165*cos(4*t)+.135*sin(3*t));
          return cow(a+w*k*sin(t),b+h*k*cos(t),1.015);
        },patch);
      }
      beam([-1.02,6.12,.31],[-1.78,5.18,.65],.345,hide,.164,16);
      beam([-1.34,5.73,.45],[-1.59,5.4,.565],.275,patch,.214,16);
      oval(-1.86,5.09,.676,.24,.327,.231,patch,-.42);
      oval(-1.74,4.87,.793,.22,.148,.209,hide,-.22);
      for(let sign of [-1,1]){
        oval(-1.948,5.28,.69+sign*.242,.103,.072,.131,patch,.23*sign);
        oval(-1.812,5.176,.69+sign*.204,.044,.051,.043,hide);
        oval(-1.813,5.176,.69+sign*.233,.025,.031,.024,shadow);
        oval(-1.688,4.803,.789+sign*.16,.037,.023,.029,shadow);
        tube([[-2.016,5.19,.69+sign*.143],[-2.17,5.22,.69+sign*.31],[-2.22,5.1,.69+sign*.4]],.032,ivory);
        for(const front of [-1,1]){
          const x=front*.84,b=.2+sign*.281,y=6.52+x*.16;
          const knee=[x+.219*front,y+.598,b+.17*sign],ankle=[x+.349*front,y+1.01,b+.125*sign];
          beam([x,y,b],knee,.174,front*sign>0?patch:hide,.088);
          oval(...knee,.104,.126,.101,hide);
          beam(knee,ankle,.088,hide,.062);
          oval(ankle[0]-.056,ankle[1]+.055,ankle[2],.129,.079,.085,patch,.33);
        }
      }
      tube([[1.23,6.43,.09],[1.63,6.15,.21],[1.694,5.52,.52],[1.81,5.25,.57]],.038,hide);
      oval(1.848,5.156,.575,.07,.169,.068,patch,.35);
      // Enclose the leaning trunk and raised bark at walking height.
      post(.075,.015,.595,4.88);contact(0,.24,4.55,1.38,7.96,0,4.71);
      break;
    }
    default:return;
  }

  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({
    vertexColors:true,side:T.DoubleSide,specular:metal?0x90a3ad:0x363537,shininess:metal?66:29
  });
  const mesh=new T.Mesh(geometry,finish);
  if(motion){
    const spins=new Float32Array(vertices.length);
    for(const [lo,hi,a,b,speed] of motion.axles){
      for(let i=lo;i<hi;i++){spins[3*i]=a;spins[3*i+1]=b;spins[3*i+2]=speed}
    }
    geometry.setAttribute('axle',new T.BufferAttribute(spins,3));
    finish.onBeforeCompile=shader=>{
      shader.uniforms.breeze=motion.time;
      shader.vertexShader='attribute vec3 axle; uniform float breeze;\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          float theta=axle.z*(breeze+1.36*sin(breeze*.43)+axle.x*2.);
          float sn=sin(theta),cs=cos(theta);
          mat2 swivel=mat2(cs,sn,-sn,cs);
          objectNormal.xy=swivel*objectNormal.xy;
        `)
        .replace('#include <begin_vertex>',`
          #include <begin_vertex>
          transformed.xy=axle.xy+swivel*(position.xy-axle.xy);
        `);
    };
    mesh.onBeforeRender=()=>{motion.time.value=performance.now()*.001};
    geometry.boundingSphere=new T.Sphere(new T.Vector3(0,7.4,0),8.6);
  }
  if(art==='1088163'){
    // Keep granite grain local to the stone, off the polished clasp.
    finish.onBeforeCompile=shader=>{
      shader.vertexShader='varying vec3 rockPoint;\n'+shader.vertexShader.replace('#include <begin_vertex>',
        '#include <begin_vertex>\nrockPoint=position;');
      shader.fragmentShader='varying vec3 rockPoint;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
        #include <color_fragment>
        vec3 cell=floor(rockPoint*148.);
        float grain=fract(sin(dot(cell,vec3(23.11,4.67,97.14)))*4187.33);
        float fade=1.-smoothstep(.003,.016,length(fwidth(rockPoint)));
        if(diffuseColor.r>1.32*diffuseColor.b)diffuseColor.rgb*=1.+fade*(grain-.5)*.63;
      `);
    };
  }
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=!motion;mesh.receiveShadow=true;
  parent.add(mesh);
}
