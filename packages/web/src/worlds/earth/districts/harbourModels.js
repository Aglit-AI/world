import * as T from 'three';
import {box as pierBox} from '../../../mechanics/climb/solids.js';
import {sculpture} from './artGeometry.js';

// Sculptural studies in World metres. See harbourArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1',silver='#afc1cb',shine='#e0eeee',steel='#8493a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function harbour({id,x,z,work,outlineOnly=false},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1],iron='#45515a';
  const rust='#90442a',corten='#653626',lightRust='#b66135';
  const lime='#cdc0a1',cream='#e1d4ba',grey='#92908b';
  const black='#20262a',graphite='#35383b',edge='#4d5354';
  let seed=197568;
  const random=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  const mix=(a,b,u)=>a.map((x,i)=>x+(b[i]-x)*u);
  const add=(a,b)=>a.map((x,i)=>x+b[i]);
  function plate(points,d,col,rim,back=col){
    const q=points.map(p=>add(p,d));
    face(points,col);face(q.slice().reverse(),back);
    for(let i=0;i<q.length;i++){
      const j=(i+1)%q.length;
      face([points[i],points[j],q[j],q[i]],rim);
    }
  }
  function bar(p,q,w,d,col,twist=0){
    const a=vec(p),b=vec(q),delta=b.clone().sub(a),length=delta.length();
    if(length<.0001)return;
    const center=a.lerp(b,.5),turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),delta.normalize());
    shape(new T.BoxGeometry(w,length,d).rotateY(twist).applyQuaternion(turn).translate(center.x,center.y,center.z),col);
  }

  const darkBronze='#433228',bronze='#73513a',gold='#d9a452',amber='#ac7744',patina='#385348',verdigris='#5b786b';
  const alabaster='#e0dfd1',shade='#aea99e',slate='#6b7270',water='#518898',foam='#b1dce0';
  const around=(n,fn)=>{for(let j=0;j<n;j++)fn(tau*j/n,j)};
  const addY=(p,h)=>[p[0],p[1]+h,p[2]];
  // Stacked cross sections for masonry and drapery. A level is
  // [height,xRadius,zRadius,xOffset,zOffset]. Stagger folds with height.
  function profiles(rows,ink,n=24,pleats=0){
    const at=(row,a)=>{
      const [h,w,d,x=0,z=0]=row,f=1+pleats*cos(13*a+.48*h);
      return [x+w*f*sin(a),h,z+d*f*cos(a)];
    };
    grid(n,rows.length-1,(u,v)=>at(rows[Math.round(v*(rows.length-1))],tau*u),ink);
    face(path(n,u=>at(rows.at(-1),u*tau)),ink);
    face(path(n,u=>at(rows[0],-u*tau)),ink);
  }
  function lathe(rows,ink,n=48){
    grid(n,rows.length-1,(u,v)=>{
      const [y,r]=rows[Math.round(v*(rows.length-1))];
      return radial(tau*u,r,y);
    },ink);
  }
  function pedestal(levels){
    for(const [y,w,d,h,col] of levels)block(0,y+h/2,0,w,h,d,col);
  }
  // Indicate lettering as rows of shallow chisel marks. No transcribed
  // inscriptions, guessed names, text textures or imported photographs.
  function marks(x,y,z,w,h,n,col){
    for(let j=0;j<n;j++){
      const length=w*(.57+random()*.42);
      block(x-w/2+length/2,y+h*(.5-(j+.5)/n),z,length,.37*h/n,.008,col);
    }
  }
  function bust(x,y,z,s,col,shadow,eye,tilt=0){
    const Y=a=>y+a*s,Z=a=>z+a*s;
    oval(x,Y(-.42),Z(-.08),.26*s,.39*s,.26*s,col,0,tilt);
    oval(x,y,z,.39*s,.506*s,.448*s,col,0,tilt);
    oval(x,Y(-.21),Z(.174),.322*s,.305*s,.276*s,col,0,tilt);
    for(const e of sides){
      oval(x+e*.387*s,Y(-.057),z,.082*s,.133*s,.069*s,col,0,tilt,9);
      oval(x+e*.149*s,Y(.009),Z(.418),.105*s,.028*s,.024*s,eye,-e*.081,0,8);
      oval(x+e*.146*s,Y(.081),Z(.397),.148*s,.038*s,.041*s,shadow,-e*.104,0,9);
    }
    oval(x,Y(-.088),Z(.43),.069*s,.135*s,.081*s,col,0,-.26,9);
    oval(x,Y(-.268),Z(.435),.117*s,.019*s,.02*s,eye,0,0,8);
  }


  function slab(a,b,w,d,h,ink=shade){
    const g=Math.min(-.12,grade(a,b)-.12);
    block(a,(h+g)/2,b,w,h-g,d,ink);
    contact(a,b,w,d,h);
  }
  function limb(a,b,c,r,tint,hand=.43){
    beam(a,b,r,tint,r*.73);
    oval(...b,r*.81,r*.808,r*.81,tint,0,0,10);
    beam(b,mix(b,c,.32),r*.735,tint,r*.809);
    beam(mix(b,c,.316),c,r*.805,tint,r*hand);
    oval(...c,r*hand*1.23,r*hand*1.35,r*hand*1.21,tint,0,0,9);
  }
  function facet([x,y,z],w,h,d,ink){
    const loop=[[x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d]];
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4];
      face([a,b,[x,y+h,z]],ink);face([b,a,[x,y-h,z]],ink);
    }
  }
  switch(id){
    // Each kinetic piece is posed in one instant of a breeze. No animation
    // subscriptions or per-frame geometry changes in unloaded cells.
    case 'harbour-2630651463':{
      disk(0,0,-.48,.72,1.28,grey,1.16);
      disk(0,0,.24,.18,.87,iron);
      const pivot=[0,7.68,0],end=[-11.7,30,-2.95];
      for(const k of sides){
        const p=[k*.6,.38,k*.31],q=[k*.139,7.7,k*.134];
        beam(p,q,.275,steel,.152,14);
        beam(p,mix(p,q,.065),.32,iron,.31);
        beam(mix(p,q,.915),q,.187,silver,.168);
      }
      beam([-.11,7.68,-.56],[.11,7.68,.56],.39,graphite);
      const counter=mix(pivot,end,-.155);
      beam(counter,pivot,.286,'#c04c17',.17);
      oval(...counter,.608,.98,.58,'#ec6119',.47,-.08,24);
      beam(pivot,mix(pivot,end,.195),.172,'#e3570d',.238,18);
      beam(mix(pivot,end,.194),end,.238,'#ff8316',.038,18);
      beam(mix(pivot,end,.974),end,.054,'#ffb135',.041);
      post(0,0,.754,7.9);
      break;
    }
    case 'harbour-8998444607':{
      const palette=['#ea2253','#f48617','#ffee1c','#07af60','#27c5d2','#1563ba','#8058b8','#ee52a1'];
      // Three centres measured relative to the middle pole from the map.
      for(const [x,z,t] of [[-3.72,-3.43,0],[0,0,1],[3.64,3.48,2]]){
        frame(x,z);
        const h=grade(0,0);
        disk(0,0,h-.44,.54,.67,grey);
        disk(0,0,h+.1,8.92,.128,white,.085);
        for(let i=0;i<5;i++){
          const a=(.523+i*1.09+t*1.38),y=h+3.48+i*1.218;
          frame(x,z,a);
          const c=k=>palette[(t*3+i*5+k)%8];
          block(0,y,0,1.106,1.099,1.106,c(0));
          for(const k of sides){
            block(0,y,k*.563,1.113,1.11,.03,c(k+3));
            block(k*.563,y,0,.03,1.11,1.115,c(k+5));
          }
          disk(0,0,y-.64,.088,.182,steel);
        }
        post(0,0,.2,h+9);
      }
      break;
    }
    case 'harbour-2693692960':{
      disk(0,0,-.25,.41,.82,slate,.7);
      disk(0,0,.16,.41,.38,graphite,.28);
      disk(0,0,.57,7.26,.174,silver,.136);
      const spectrum=['#55e3cb','#45e7af','#47e980','#87e957','#c2eb40','#f4e53c','#ffd739','#ffb43b','#fd8d36','#f56739','#eb4234','#fd3738'];
      around(4,a=>{
        beam(radial(a,.91,3.3),radial(a,.91,7.56),.028,iron);
        for(let y of [3.31,5.42,7.56])beam(radial(a,.11,y),radial(a,.95,y),.042,steel);
      });
      spectrum.forEach((c,i)=>hoop(0,3.37+.375*i,0,.935,.049,c,PI/2,0,30));
      disk(0,0,7.78,1.22,.085,graphite);
      around(2,a=>grid(15,4,(u,v)=>radial(a+PI*u+.5*v,.365*sin(u*PI*.86),7.84+v*1.13),'#9f392c'));
      post(0,0,.34,9);
      break;
    }
    case 'harbour-10711376520':{
      // Individual tapered strips in staggered bunches. Two spans give
      // each stem its own bend with only four triangles per reed.
      for(let j=-1;j<=1;j++){
        const x=3.18*j,z=-1.18*j*j;
        frame(x,z);
        const b=grade(0,0);
        for(let i=0;i<(j?517:516);i++){
          const a=i*2.399963,r=.97*Math.sqrt(i/517);
          const dx=r*sin(a),dz=r*cos(a);
          const h=6.08-r*1.24-.18*j*j-random()*.51;
          const lean=.08+random()*.51;
          grid(1,2,(u,v)=>{
            const width=(u-.5)*(.025-.014*v);
            return [dx+(dx*.62-lean)*v*v+width*cos(a),b-.08+v*h,dz+(dz*.27+.14)*v*v-width*sin(a)];
          },['#8c452c','#bf5a31','#a82a1a','#de7d41','#984029','#9e6739'][i%6]);
        }
        post(0,0,.913,b+4.4);
      }
      break;
    }
    case 'harbour-2738946664':{
      for(let i=0;i<7;i++){
        const theta=i*.936,r=.44+i*.43;
        frame(r*sin(theta),r*cos(theta));
        const b=grade(0,0);
        disk(0,0,b-.16,.22,.238,slate);
        disk(0,0,b+.06,10.9,.114,silver,.042,12);
        around(3,(a,j)=>{
          const p=path(28,u=>{
            const t=u*28/27,twist=11.2*t+1.38*sin(t*6+a)+theta;
            const r=.29+.141*cos(t*9+a);
            return radial(twist+a,r,b+5.94+5*t+.245*sin(10*t+theta+a));
          });
          tube(p,.024,['#0574ec','#4097fc','#0f66cf'][j],false,5,28);
          for(const k of [0,14,27])beam([0,Math.min(p[k][1],b+10.93),0],p[k],.016,steel,.013,5);
        });
        post(0,0,.16,b+10.96);
      }
      break;
    }
    case 'harbour-5213502531':{
      disk(0,0,-.19,.28,.43,steel);
      post(0,0,.43,.09,-.19);
      const k=[.135,4.29,-.04];
      beam([0,.09,0],k,.161,graphite,.097,16);
      const pod=(p,q,w,c)=>{
        const a=vec(p),b=vec(q),u=b.clone().sub(a),L=u.length(),m=a.lerp(b,.5);
        const turn=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),u.normalize());
        shape(new T.SphereGeometry(1,20,12).scale(w,L/2,w*.766).applyQuaternion(turn).translate(m.x,m.y,m.z),c);
      };
      for(const [a,b,d,w,c] of [
        [[-.68,4.62,.26],[-1.52,4.79,.57],[.17,4.11,.03],.455,'#8fba26'],
        [[.86,4.14,-.22],[.14,4.45,-.15],[1.86,3.95,-.5],.395,'#b5d722'],
        [[-.25,5.76,-.72],[-.96,6.48,-.89],[.37,5.22,-.31],.528,'#b3d82a'],
        [[.81,6.3,.34],[.18,5.82,.33],[1.61,6.74,.55],.521,'#a6cc24']]){
        beam(k,a,.075,iron,.086);
        pod(b,d,w,c);
      }
      post(0,0,.197,4.55);
      break;
    }
    case 'harbour-1460638343':{
      // Reflect broad sky, skyline and planting bands in the steel skin.
      // A smooth indexed teardrop leaves the sole contact at the tip.
      const first=rgb.length;
      grid(56,45,(u,v)=>{
        const a=tau*u,r=1.755*Math.pow(sin(PI*v),.524)*Math.pow(v,.604)*1.342;
        return radial(a,r,5.5*v);
      },shine);
      const tint=new T.Color(),sky=new T.Color('#bddeef');
      for(let i=0;i<=56;i++)for(let j=0;j<=45;j++){
        const a=tau*i/56,t=j/45,b=.611+.021*sin(7*a)+.009*cos(13*a);
        const band=t-b;
        tint.set(band<-.165?'#8b9e86':band<-.05?'#788269':band<0?'#415e67':band<.032?'#ecfaf9':'#91bde0');
        tint.lerp(sky,.4+.38*sin(a*3+6*t)).multiplyScalar(.72+.23*cos(2*a-.62)+.43*t);
        tint.lerp(new T.Color(shine),.66*Math.pow(Math.max(0,cos(4*a+4*t)),16));
        tint.toArray(rgb,first+3*(i*46+j));
      }
      disk(0,0,-.25,.4,.089,steel);
      // Keep the path clearance below the shoulder. Follow the upper
      // mesh rings so landings reach the crown of the drop.
      post(0,0,1.06,2.2);
      post(0,0,1.432,2.81,2.2);
      post(0,0,1.71,4.4,2.81);
      post(0,0,1.558,4.77,4.4);
      post(0,0,1.349,5.01,4.77);
      post(0,0,1.134,5.26,5.01);
      post(0,0,.816,5.38,5.26);
      post(0,0,.576,5.5,5.38);
      break;
    }
    case 'harbour-3322805380':{
      around(4,a=>{
        let [x,,z]=radial(a+.71,1.551,0),b=grade(x,z);
        disk(x,z,b-.28,.44,.234,slate);
        disk(x,z,b+.16,4.46-b,.119,cream,.089);
        beam([x,4.61,z],radial(a+.71,1.26,4.73),.112,steel);
        post(x,z,.138,4.72);
      });
      hoop(0,4.71,0,1.302,.12,graphite,PI/2);
      hoop(0,4.71,0,1.04,.075,bronze,PI/2-.21);
      beam([-1.48,4.71,0],[-.94,4.71,0],.086,steel);
      beam([1.48,4.71,0],[.94,4.71,0],.086,steel);
      lathe([[1.19,.172],[1.29,.21],[4.49,.77],[4.72,.82],[5.12,.94],[5.58,1.36],[5.93,1.94],[5.99,2],[5.94,1.84],[5.58,1.29],[5.11,.89],[4.5,.72],[1.19,.148],[1.19,.172]],'#4f6257',32);
      for(let i=0;i<21;i++)hoop(0,1.31+i*.16,0,.214+i*.028,.043,i%3?iron:patina,PI/2,0,16);
      hoop(0,5.962,0,1.96,.039,amber,PI/2);
      post(0,0,.55,4.89,1.19);
      break;
    }
    case 'harbour-3322806501':{
      disk(0,0,-.16,.31,1.34,slate,1.126,25);
      for(const [x,y,z,w,h,d,s,c] of [
        [0,.39,0,.862,.384,.801,-.08,'#585855'],
        [.041,1,-.038,.627,.302,.642,.12,'#454643'],
        [-.057,1.46,.067,.696,.221,.57,-.065,'#515252'],
        [.049,1.922,-.035,.539,.29,.49,.121,'#3e4241'],
        [-.04,2.454,0,.639,.342,.564,-.03,'#5c5a51']]){
        oval(x,y,z,w,h,d,c,s,-s*.8,17);
      }
      disk(-.07,0,2.737,.016,.281,water);
      hoop(-.064,2.756,0,.18,.005,'#84b0b0',PI/2);
      post(0,0,.777,2.8);
      break;
    }
    case 'harbour-4518250749':{
      const blue='#2760a5',light='#5085c9',dark='#193b72';
      slab(0,0,1.47,1.47,.31,slate);
      block(0,.6,0,1.235,.58,1.235,grey);
      block(0,.932,0,1.363,.1,1.363,shade);
      lathe([[.96,.601],[1.043,.612],[1.119,.494],[1.213,.456],[1.294,.431],[4.09,.389],[4.135,.456],[4.24,.398],[4.513,.52],[4.689,.64]],blue);
      around(24,a=>beam(radial(a,.432,1.28),radial(a,.385,4.11),.026,light,.023,6));
      around(8,a=>{
        frame(0,0,a);
        oval(0,4.382,.479,.107,.226,.076,light,0,.28,10);
        hoop(0,4.603,.598,.123,.04,blue,0,0,16);
        hoop(0,4.603,.603,.049,.035,dark,0,0,12);
      });
      frame();
      block(0,4.761,0,1.33,.139,1.33,blue);
      oval(-.06,5.136,0,.796,.44,.679,gold,.14,0,12);
      around(12,(a,i)=>{
        const [x,y,z]=radial(a,.59,5.07+.092*cos(3*a));
        oval(x,y,z,.24,.253,.246,i%3?'#f5bb33':'#d89729',a,.17,8);
      });
      around(6,(a,i)=>{
        const p=radial(a,.46,5.19),q=radial(a,.87,5.91+.13*sin(3*a+1.4));
        beam(p,q,.056,amber,.046);
        oval(...q,.098,.196,.098,'#ffeda9',-.44*sin(a),.41*cos(a),9);
      });
      disk(0,0,5.34,.81,.047,amber);
      oval(0,6.19,0,.119,.226,.112,'#fff2ba');
      contact(0,0,1.363,1.363,.982);
      post(0,0,.532,4.85);
      break;
    }
    case 'harbour-2581963252':{
      // The film-thin house reads in silhouette from Karo Drive. Windows,
      // the porch and balustrades have actual openings in the siding.
      frame(0,0,PI-.13);
      const red='#ab3131',c='#bd3c39',deep='#792627';
      for(let i=0;i<=5;i++){
        const x=(i-2.5)*2.46,b=grade(x,0);
        block(x,(b+6.37)*.5,0,.186,6.83-b,.27,deep);
        block(x,6.89,.157,.311,.243,.448,red);
        block(x,7.27,.081,.28,.45,.346,c);
        block(x,7.551,.081,.42,.123,.41,red);
        oval(x,7.74,.088,.131,.172,.131,deep,0,0,8);
        post(x,0,.156,7.9);
      }
      for(let i=-2;i<=2;i++){
        const x=i*2.46;
        for(let j=0;j<41;j++){
          const y=.045+j*.16;
          const hole=y<3.18||y>4.14&&y<6.03;
          for(let k of sides)if(hole){
            block(x+k*1.004,y,.006,.343,.144,.098,j%3?red:c);
          }
          if(!hole)block(x,y,.006,2.34,.146,.103,j%3?red:c);
        }
        for(const s of sides)block(x+s*.827,5.073,.072,.131,2.12,.163,c);
        for(const y of [3.12,3.996,6.14])block(x,y,.132,1.97,.144,.196,c);
        block(x,5.08,.023,.073,2,.096,deep);
        block(x,5.12,.017,1.667,.095,.091,deep);
        for(let q=-3;q<=3;q++)block(x+q*.266,6.85,.067,.128,.59,.163,red);
        contact(x,0,2.46,.146,7.1,3.11);
        for(const k of sides)contact(x+k*1.034,0,.418,.18,3.15);
      }
      for(const [y,h,d] of [[3.24,.17,.47],[3.45,.1,.62],[6.68,.18,.45],[7.18,.168,.316]])block(0,y,0,12.5,h,d,red);
      for(const s of sides){
        for(const z of [.24,1.91,3.61])block(s*1.12,1.64,z,.134,3.51,.154,red);
        block(s*1.12,3.21,1.97,.195,.237,3.8,deep);
        for(let i=0;i<15;i++)block(s*1.12,3.895,.12+i*.252,.064,.8,.057,c);
        block(s*1.12,4.315,1.97,.081,.11,3.84,red);
        post(s*1.12,1.91,.11,3.4);post(s*1.12,3.61,.11,3.4);
      }
      block(0,3.48,1.93,2.47,.071,3.89,c);
      block(0,4.315,3.659,2.3,.109,.1,red);
      for(let i=-5;i<=5;i++)block(i*.21,3.89,3.657,.064,.84,.052,c);
      break;
    }
    case 'harbour-2623038766':{
      // Keep the pool level and seat its downhill wall below the waterfront grade.
      let foot=-.53;
      for(let i=0;i<40;i++)foot=Math.min(foot,grade(4.43*cos(i*tau/40),4.43*sin(i*tau/40))-.08);
      disk(0,0,foot,.163-foot,4.43,grey);
      disk(0,0,.163,.094,4.25,water);
      hoop(0,.212,0,4.304,.121,cream,PI/2,0,64);
      frame(0,0,-1.68);
      const wing=(rows,tint)=>{
        const points=rows.map(([x,y,z])=>[x,y,z]);
        const line=new T.CatmullRomCurve3(points.map(vec));
        grid(24,18,(u,v)=>{
          const q=line.getPoint(u),n=line.getTangent(u);
          const t=u*(rows.length-1),i=Math.min(Math.floor(t),rows.length-2);
          const [,,,w,d]=mix(rows[i],rows[i+1],t-i),a=tau*v;
          return [q.x-n.y*w*sin(a),q.y+n.x*w*sin(a),q.z+d*cos(a)];
        },tint);
      };
      wing([[-3.91,.287,0,.01,.01],[-2.79,.585,.126,.419,.625],[-1.68,1.15,.187,.644,.784],[-.98,2.34,.073,.423,.587],[-.37,3.21,-.09,.264,.315],[.372,3.42,-.191,.011,.013]],white);
      wing([[3.94,.315,-.051,.01,.01],[2.94,.638,-.16,.398,.461],[1.539,1.149,-.436,.592,.723],[.85,1.899,-.399,.482,.372],[.31,2.31,-.16,.016,.008]],'#dee3dd');
      wing([[-1.35,.31,.897,.01,.01],[-.52,.72,1.05,.481,.467],[.39,.93,1.04,.477,.416],[1.48,1.026,.89,.012,.014]],'#f0eee4');
      for(const [x,z] of [[-2.67,.89],[1.97,.64],[-.34,1.42]])for(let i=0;i<3;i++)hoop(x,.266,z,.25+i*.131,.008,foam,PI/2,0,24);
      post(0,0,4.32,.31);
      // Stepped landings along the two tapered wings and the lower third form.
      for(const [x,z,w,d,h] of [
        [-3.4,.09,.7,.56,.82],[-2.8,.13,.6,1.16,1.1],[-2.25,.18,.5,1.4,1.56],
        [-1.75,.18,.5,1.51,2.18],[-1.25,.12,.5,1.34,2.81],[-.77,0,.46,.9,3.31],
        [-.13,-.13,.82,.56,3.48],[.54,-.26,.52,.59,2.34],[1.06,-.4,.52,1.02,2.25],
        [1.57,-.44,.5,1.4,1.88],[2.07,-.32,.5,1.23,1.51],[2.6,-.22,.56,1.02,1.24],
        [3.15,-.14,.54,.8,1],[3.63,-.09,.42,.35,.65],
        [-.87,1,.62,.65,1.05],[0,1.05,1.12,.9,1.38],[.93,.97,.74,.54,1.26]
      ])contact(x,z,w,d,h);
      break;
    }
    case 'harbour-2639549985':{
      // Nine shell tests. A fivefold star of ribs and stippled pitting
      // traverses each from its aperture to the rim.
      for(const [x,z,r,b,a] of [[-4.45,.42,1.14,-.35,.3],[-2.46,-.76,1.44,-.14,.17],[.37,-.94,1.46,-.23,.03],[3.04,-.52,1.5,-.11,-.55],[4.37,.97,1.129,-.49,-.16],[-3,1.22,1.152,-.36,.52],[-.89,1.181,1.08,-.14,-.4],[1.302,1.212,1.149,-.33,-.23],[-1.249,.21,1.25,.18,.18]]){
        frame(x,z,a*1.87);
        const shell=(u,v)=>{
          const t=3.46*v-1.798,q=tau*u,w=cos(t)*(1+.036*cos(5*q)+.03*cos(10*q)),y=.72*sin(t);
          return [r*w*sin(q),b+r*(y*cos(a)-w*cos(q)*sin(a)),r*(y*sin(a)+w*cos(q)*cos(a))];
        };
        grid(30,8,(u,v)=>shell(u,.93*v),r>1.25?'#b1b9a6':'#91a99c');
        const hole=path(16,u=>shell(u,.928));
        face(hole,'#48564c');
        for(let i=0;i<10;i++)for(let j=0;j<4;j++){
          const p=shell(i/10,.529+j*.106);
          facet(p,r*.048,.057,.058,(j+i)%3?'#dbd4bb':'#819586');
        }
        // Follow the rounded shoulders instead of carrying the crown
        // height out to the rim. Keep each rise within a walking step.
        post(0,0,r*.922,b+r*.32);
        post(0,0,r*.825,b+r*.46);
        post(0,0,r*.68,b+r*.59);
        post(0,0,r*.46,b+r*.71);
      }
      break;
    }
    case 'harbour-2921380711':{
      frame(0,0,-2.86);
      const skin='#8d4f35',dark='#633926';
      for(const s of sides){
        const a=s*.098;
        oval(a,.066,.066,.061,.066,.167,skin,0,0,12);
        limb([a,1.012,.342],[a,.556,.245],[a,.122,.02],.119,skin,.429);
        oval(a,.886,.238,.115,.134,.109,skin);
        limb([s*.237,1.522,.555],[s*.288,1.168,.265],[s*.32,.891,-.065],.088,skin);
        oval(s*.318,.856,-.108,.042,.091,.046,skin,0,.81,10);
        oval(s*.099,1.42,.615,.119,.102,.07,skin,-.084*s,.29);
      }
      profiles([[.864,.156,.103,0,.29],[.985,.211,.151,0,.346],[1.197,.163,.142,0,.424],[1.359,.221,.167,0,.487],[1.524,.26,.148,0,.559],[1.604,.114,.087,0,.594],[1.678,.079,.079,0,.612]],skin,27);
      bust(0,1.807,.659,.309,skin,dark,dark,-.58);
      post(0,0,.226,1.15);
      post(0,.483,.298,1.938,.894);
      break;
    }
    case 'harbour-3866822439':{
      slab(0,0,1.725,1.145,.124,graphite);
      const rings=[[.123,.621,.404,.055],[.327,.728,.426,-.006],[.749,.588,.485,-.04],[1.281,.711,.594,.085],[1.866,1.091,.713,.036],[2.32,1.303,.869,.01],[2.694,1.236,.807,-.046],[3.131,.934,.654,-.195],[3.39,.613,.457,-.278],[3.565,.49,.363,-.373],[3.81,.328,.248,-.589],[4.091,.171,.184,-.598],[4.182,.066,.04,-.514],[4.208,.004,.006,-.457]];
      grid(40,rings.length-1,(u,v)=>{
        const [h,w,d,x]=rings[Math.round(v*(rings.length-1))],a=u*tau,t=sin(v*PI);
        return [x+w*sin(a)+.176*t*sin(a*2-.592),h+.158*t*cos(a-.695),d*cos(a)*(1-.418*t*cos(a+.399))+.207*t*cos(a*2+.826)];
      },'#926c3b');
      post(0,0,.66,3.68);
      break;
    }
    case 'harbour-5903627931':{
      const alloy='#b5c6cf';
      disk(0,0,-.169,.202,.851,steel);
      post(0,0,.851,.033,-.169);
      // Short inlaid strokes stand in for the rhythm of laser cutting.
      // No invented quotations or text copied from the artist.
      const cuts=(rows,n)=>{
        profiles(rows,alloy,40);
        for(let i=0;i<n;i++){
          const y=rows[0][0]+(i+.49)*(rows.at(-1)[0]-rows[0][0])/n;
          const j=rows.findIndex(p=>p[0]>y);
          const [h,w,d]=mix(rows[j-1],rows[j],(y-rows[j-1][0])/(rows[j][0]-rows[j-1][0]));
          around(Math.floor(14+21*w),(a,k)=>{
            if(k%8===i%4)return;
            const t=a+random()*.065,dx=.015+random()*.028;
            const spot=(t,e)=>[(w+.006)*sin(t),h+e,(d+.006)*cos(t)];
            face([spot(t-dx,-.018),spot(t+dx,-.019),spot(t+dx,.019),spot(t-dx,.019)],iron);
          });
        }
      };
      cuts([[.075,.794,.569],[.35,.739,.538],[1.24,.522,.338],[1.73,.341,.243],[1.89,.294,.211],[2.22,.39,.274],[2.427,.435,.223],[2.486,.157,.161],[2.67,.129,.119]],34);
      cuts([[2.56,.129,.158],[2.71,.245,.237],[3.033,.276,.261],[3.212,.225,.202],[3.3,.078,.079]],10);
      for(const k of sides){
        oval(.241*k,2.944,-.094,.097,.302,.234,steel,.093*k,-.113,11);
        const a=[k*.414,2.385,.021],b=[k*.494,1.969,-.021],c=[k*.511,1.543,.148];
        limb(a,b,c,.09,alloy,.46);
        for(let i=0;i<5;i++)beam([k*(.464+.019*i),1.545,.146],[k*(.467+.022*i),1.366+.018*Math.abs(i-2),.205],.011,shine,.008,6);
        block(.113*k,2.943,.246,.089,.012,.02,graphite,0,.061*k);
      }
      plate([[-.04,2.803,.263],[0,2.948,.25],[.04,2.803,.263]],[0,0,.066],steel,shine);
      block(0,2.753,.255,.105,.012,.011,iron);
      post(0,0,.708,2.51);
      break;
    }
    case 'harbour-5907517951':{
      frame(0,0,-1.629);
      const umber='#634634';
      slab(0,0,3.598,.913,.257,slate);
      block(0,.309,0,3.491,.117,.812,darkBronze);
      profiles([[.34,.436,.212],[.878,.483,.341],[1.181,.403,.331],[1.505,.292,.249],[1.905,.401,.29],[2.149,.47,.263],[2.325,.193,.185],[2.54,.121,.122]],umber,28);
      for(let k of sides){
        oval(k*.176,1.92,.225,.191,.156,.142,bronze);
        const spine=[[.552,.335,.067],[1.295,.645,.052],[1.517,1.423,.029],[1.183,2.208,-.076],[1.187,2.98,-.062],[1.65,3.781,.017]];
        const line=new T.CatmullRomCurve3(spine.map(vec));
        grid(25,20,(u,v)=>{
          const p=line.getPoint(u),n=line.getTangent(u),a=tau*v,r=.296*Math.pow(sin(PI*u),.484);
          return [(p.x+n.y*r*sin(a))*k,p.y-n.x*r*sin(a),p.z+.753*r*cos(a)];
        },k>0?'#664437':'#78523d');
      }
      for(let k of sides)oval(k*.105,2.787,.023,.219,.246,.271,bronze,.12*k);
      beam([0,2.955,0],[.043,3.168,.018],.038,darkBronze,.019);
      contact(0,0,3.422,.705,2.974);
      // Keep the apple stem and both rising leaf tips above the main contact.
      post(0,.023,.16,3.033,2.96);
      post(.043,.018,.038,3.168,3.02);
      for(const k of sides){
        contact(k*1.19,-.048,.37,.31,3.27,0,2.96);
        contact(k*1.38,-.019,.31,.24,3.55,0,3.24);
        contact(k*1.57,.009,.20,.14,3.781,0,3.52);
      }
      break;
    }
    case 'harbour-6087473131':{
      const top=(a,r,h)=>{
        const y=r*cos(a),s=.819,c=.574;
        return [y*c+h*s,1.179-y*s+h*c,r*sin(a)];
      };
      const silhouette=[[-1.744,0],[-1.677,.109],[-1.099,.19],[-.63,.851],[-.253,1.275],[.062,1.43],[.309,1.399],[.476,1.29],[.493,.276],[.564,.211],[1.456,.116],[1.743,.014]];
      grid(38,silhouette.length-1,(u,v)=>{
        const [y,r]=silhouette[Math.round(v*(silhouette.length-1))];
        return top(tau*u,r,y);
      },silver);
      for(const [r,h] of [[1.427,.099],[1.268,.481],[.818,.501],[.321,.513],[.832,-.655]])tube(path(36,u=>top(u*tau,r,h)),.021,steel,true,6,36);
      around(18,(a,i)=>{
        const q=top(a,1.033,.494);
        if(i%3===0){
          for(let k=0;k<3;k++)beam(top(a-.086,k*.066+.924,.502),top(a+.086,k*.066+.924,.502),.013,graphite,.015,6);
        }else{
          const t=path(9,u=>top(a+.092*sin(u*tau),1.04+.116*cos(u*tau),.506));
          tube(t,.014,slate,true,4,10);
          beam(top(a,.988,.509),q,.014,slate);
        }
      });
      post(0,0,1.31,2.359);
      break;
    }
    case 'harbour-9742537006':{
      frame(0,0,-.69);
      for(const [x,z,y,r,h,d,k,c,n] of [[-.592,-.221,.994,.637,1.015,.42,-.387,'#8ebbb4',17],[.106,-.221,1.413,.599,1.565,.53,.164,'#80afb4',13],[.731,.067,.908,.666,1.079,.535,.69,'#8ca89e',14],[-.725,.46,.397,.757,.379,.495,-.34,'#c6c4b9',19],[.487,.561,.468,.963,.432,.413,.39,'#afc1a7',16]]){
        const shell=(u,v,b=0)=>{
          const a=tau*u,q=(v-.5)*PI,y0=h*sin(q),d0=cos(q)*(.92+.105*v+.051*cos(n*a+v*k*5))+b;
          const x0=r*sin(a)*d0*(1+.293*sin(q));
          return [x+x0*cos(k)+y0*sin(k),y+y0*cos(k)-x0*sin(k),z+d*d0*cos(a)];
        };
        grid(n*2,13,(u,v)=>shell(u,v),c);
        for(let j=0;j<29;j++){
          const t=random()*.416-.224,p=shell(t,.14+.72*random(),.015);
          facet(p,.043,.057,.046,j%2?shade:cream);
        }
      }
      // Keep the two low shells' projecting lips below the upright cluster.
      contact(0,0,2.637,1.317,2.19);
      contact(-.725,.635,1.59,.73,.78);
      contact(.487,.68,1.94,.68,.90);
      contact(1.44,.065,.48,.71,1.56);
      contact(.106,-.665,.64,.16,2.19);
      break;
    }
    case 'harbour-10213463747':{
      // Square section charred timbers, individual cut edges and copper caps.
      const posts=[[-3.22,.43,.96],[-2.825,-1.35,1.86],[-2.025,.86,1.46],[-1.984,-2.39,.36],[-1.39,-.47,1.92],[-.97,1.86,.69],[-.42,-2.38,2.46],[.24,-.83,.47],[.47,.581,1.48],[.38,2.53,.86],[1.69,-2.57,1.756],[1.88,-1.33,1.35],[1.649,.167,.73],[2.23,1.456,2.42],[2.91,-.737,.84],[3.45,.614,.431]];
      for(const [x,z,h] of posts){
        frame(x,z,x+.178*z);
        const g=grade(0,0);
        block(0,g+h/2-.16,0,.294,h+.32,.285,'#2d2926');
        for(const k of sides){
          for(let i=0;i<7;i++){
            block(k*.147,g+h*i/7,random()*.17-.088,.009,h*.127,.043,'#3e342e',0,0,.15);
            block(random()*.172-.09,g+h*i/7,k*.146,.032,h*.124,.007,'#493934',0,.12);
          }
        }
        block(0,g+h+.016,0,.441,.131,.428,'#a6623a');
        block(0,g+h+.094,0,.372,.035,.351,'#bd8057');
        // Low copper heads project beyond the timber at walking height.
        if(h<=1.61)contact(0,0,.441,.428,h+g+.1115);
        else contact(0,0,.378,.375,h+g+.107);
      }
      break;
    }
    case 'harbour-11467325410':{
      // Mānuka Path, Sculpture Trail (garden brochure p.3). Natural ground
      // continues through the work. No sill or separate indoor floor.
      // https://wellingtongardens.nz/assets/botanic-garden-map-brochure-WEB.pdf
      // https://www.sculpture.org.nz/thesculptureshtml/rudderstone
      // https://commons.wikimedia.org/wiki/File:WellingtonBotGardensSculpture.JPG
      // Trust views 1, 6, 10, 15, 16 and Commons checked 2026-12-28.
      // Published outside dimensions. Reveal profile and joints estimated.
      const end=6.19/2,top=3.5,depth=.25,front=-depth/2;
      const jamb=-.88,split=jamb+.052,head=2.16;
      const foot=Math.min(-.42,...[-end,jamb,0,.76,end].flatMap(a=>
        [grade(a,front)-.08,grade(a,-front)-.08]));
      // From the dark face the straight slab is on the left. The curved
      // slab returns over the opening but never closes the slit to the sky.
      const profile=[[foot,.76],[0,.76],[.38,.93],[.7,1],[1.04,1.01],
        [1.27,.96],[1.48,.86],[1.65,.73],[1.79,.55],[1.92,.32],
        [2.02,.05],[2.1,-.26],[2.14,-.55],[head,split],[2.94,split],[top,split]];
      function course(y,h,a,b,c,d){
        const blue=y>=.38&&y<1.27||y>=head&&y<2.94;
        const ink=blue?'#537fa2':white;
        const corners=[[a,y,front],[b,y,front],[d,h,front],[c,h,front]];
        face(corners,ink);
        face(corners.map(([u,v])=>[u,v,-front]).reverse(),'#252628');
        // Expose only the perimeter, never doubled caps between courses.
        for(const [i,j] of [[1,2],[3,0]]){
          const p=corners[i],q=corners[j];
          face([p,q,add(q,[0,0,depth]),add(p,[0,0,depth])],ink);
        }
        if(h===top)face([[c,h,front],[d,h,front],[d,h,-front],[c,h,-front]],grey);
        // Keep each vein inside its tapered panel, including the crown.
        const at=(t,r)=>[a+(c-a)*r+t*((b-a)*(1-r)+(d-c)*r),y+(h-y)*r,front-.001];
        for(let j=0;j<(blue?6:1);j++){
          const phase=random()*tau,u=.13+j*.14;
          const row=t=>u+.047*sin(8*t+phase)+.019*sin(19*t+phase);
          for(let i=0;i<5;i++){
            const l=i/5,r=(i+1)/5;
            face([at(l,row(l)),at(r,row(r)),at(r,row(r)+.024),at(l,row(l)+.024)],
              blue?(j%2?'#94adbb':'#365977'):'#d6d6d1');
          }
        }
      }
      for(let i=1;i<profile.length;i++){
        const [y,a]=profile[i-1],[h,c]=profile[i];
        course(y,h,-end,jamb,-end,jamb);
        course(y,h,a,end,c,end);
      }
      const solidSpan=(a,b,lo)=>contact((a+b)/2,0,b-a,depth,top,0,lo);
      solidSpan(-end,jamb,-Infinity);
      solidSpan(1.01,end,-Infinity);
      // Vertical strips approximate the overhang without horizontal ledges.
      // Argument six is yaw. Only argument seven sets the underside.
      for(let i=1;i<profile.length;i++){
        const [y,a]=profile[i-1],[h,c]=profile[i];
        if(c<a){
          // Keep the sloping reveal within 18 mm of its contact underside.
          const n=Math.ceil((h-y)/.036);
          for(let j=0;j<n;j++)solidSpan(c+(a-c)*j/n,c+(a-c)*(j+1)/n,h-(h-y)*(j+.5)/n);
        }
        // The lower return flares out only below the widest point.
        if(c>a)contact((a+c)/2,0,c-a,depth,h,0,-Infinity);
      }
      if(outlineOnly)break;
      // Wellington Botanic Garden ki Paekākā · hill clearing, not a building.
      // https://www.sculpture.org.nz/store/images/Rudderstone-1.jpg
      // https://www.sculpture.org.nz/store/images/Rudderstone-6.jpg
      // https://www.sculpture.org.nz/store/images/Rudderstone-15.jpg
      // Trust photographs inspected 2026-12-28 (capture dates unknown).
      // The two returns show tall fluted trunks and low fronds either side
      // of the bare opening. Counts, species, spacing and heights estimated.
      // OpenFreeMap 20261220_080001_pt 14/16145/10258: nearest west bend
      // (-6.4,10.2), east path (8.9,-6.5) to (21.4,25.9). Leave an open
      // fan from the arch towards the west path; no new trail over the bank.
      // Keep the trees out of the artwork's mesh, material and pick bounds.
      const grove=sculpture(x,z,ground,store,offset);
      const greens=['#38513a','#496440','#5e7743','#768645','#879653'];
      const bark=['#674d39','#806147','#503e31','#70523c'];
      function crown(a,y,b,r){
        // Layer broken sprays instead of a solid canopy across the view.
        for(let j=0;j<7;j++){
          const t=j*2.4,w=r*(.31+random()*.36);
          const cx=a+.48*r*sin(t),cz=b+.48*r*cos(t),cy=y+r*(.06*j-.22);
          const p=[cx,cy+.31*w,cz],q=[cx,cy-.34*w,cz];
          const edge=i=>[cx+w*cos(i*tau/7),cy+.11*w*sin(3*i*tau/7),cz+.83*w*sin(i*tau/7)];
          for(let i=0;i<7;i++){
            const u=edge(i),v=edge(i+1);
            grove.face([p,v,u],greens[1+(i+j)%3]);
            grove.face([q,u,v],greens[j%2]);
          }
        }
      }
      function fern(a,b,r){
        const root=[a,grove.grade(a,b)-.035,b];
        for(let j=0;j<10;j++){
          const t=j*2.4,size=r*(.72+.28*random());
          const pt=(u,v)=>add(root,[size*(u*sin(t)+v*cos(t)),
            size*(1.84*u-1.44*u*u+.12*(j%3)*u),size*(u*cos(t)-v*sin(t))]);
          for(let k=0;k<5;k++){
            const u=k*.2,v=u+.2,w=.085*sin(PI*v);
            for(const side of sides){
              const p=pt(u,side*.085*sin(PI*u)),q=pt(v,side*w);
              const ink=greens[1+(k+j+(side>0?1:0))%4];
              if(k===0)grove.face([root,q,pt(v,0)],ink);
              else if(k===4)grove.face([pt(u,0),p,pt(v,0)],ink);
              else grove.face([pt(u,0),p,q,pt(v,0)],ink);
            }
          }
        }
      }
      for(const [a,b,r,h] of [[-4.48,1.54,.27,8.7],[4.39,2.25,.32,10.4],
        [5.81,5.37,.19,8.4],[2.96,7.83,.29,11.2],[-4.94,5.04,.21,9.1]]){
        const y=grove.grade(a,b);
        grove.post(a,b,r,y+h,y-.85);
        const shaft=(t,u)=>[a+r*sin(t)*u,y,b+r*cos(t)*u];
        for(let j=0;j<15;j++){
          const t=j*tau/15,u=(j+1)*tau/15;
          const edge=(angle,v,height)=>add(shaft(angle,v),[0,height,0]);
          const beamAt=(angle,k)=>edge(angle,k===0?1.13:k===1?1:.63,[-.85,1.3,h][k]);
          for(let k=0;k<2;k++)grove.face([beamAt(t,k),beamAt(u,k),beamAt(u,k+1),beamAt(t,k+1)],bark[j%4]);
          if(j%3===0){
            const [ax,,bz]=shaft(t,2.45);
            grove.face([edge(t,1,.46),[ax,grove.grade(ax,bz)-.055,bz],edge(u,1,-.12)],bark[0]);
          }
        }
        for(let j=0;j<6;j++){
          const t=j*2.4+a,sy=y+h*(.49+.077*j);
          const tip=[a+1.62*sin(t),sy+1.24,b+1.62*cos(t)];
          grove.beam([a,sy,b],tip,r*.39,bark[2],.036,6);
          crown(...tip,1.62);
        }
        crown(a,y+h,b,1.87);
        for(let j=0;j<6;j++)fern(a+.67*sin(j*2.4),b+.67*cos(j*2.4),.56+random()*.45);
      }
      const foliage=new T.BufferGeometry();
      foliage.setAttribute('position',new T.Float32BufferAttribute(grove.vertices,3));
      foliage.setAttribute('color',new T.Float32BufferAttribute(grove.rgb,3));
      foliage.setIndex(grove.indices);
      foliage.computeVertexNormals();
      const matte=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
      const stand=new T.Mesh(foliage,matte);
      stand.position.set(x,grove.base,z);
      stand.receiveShadow=stand.castShadow=true;
      foliage.addEventListener('dispose',()=>matte.dispose());
      parent.add(stand);
      break;
    }
    case 'harbour-5903627930':{
      for(const k of sides){
        frame(k*.982,-.06,-k*1.092);
        const b=grade(0,0);
        block(0,b+1.248,0,1.35,2.704,.127,silver);
        block(0,b+1.276,.07,1.299,2.58,.014,'#93a4ad');
        for(const e of sides){
          block(e*.663,b+1.268,.071,.022,2.611,.021,shine);
          block(0,b+1.302+e*1.277,.071,1.324,.022,.023,shine);
        }
        // Model the relief and scale of the raised dots only. This is not
        // a transcription of Beatson’s poem.
        for(let i=0;i<8;i++)for(let j=0;j<6;j++){
          let pattern=[19,38,13,45,24,55,26,6,23,18,9,22][Math.floor(random()*12)];
          for(let l=0;l<6;l++)if(pattern&(1<<l)){
            const x=(j-2.5)*.198+(l<3?-.038:.038),y=b+.228+i*.301+(.073*(l%3));
            beam([x,y,.072],[x,y,.124],.035,shine,.024,6);
          }
        }
        contact(0,0,1.353,.143,b+2.61);
      }
      break;
    }
    case 'harbour-2189594691':{
      frame(0,0,-2.54);
      const brass='#836642',deep='#493e34',brass2='#a7825a';
      around(3,(a,i)=>{
        const foot=radial(a,2.812,0),knee=radial(a,1.774,2.77),hip=radial(a,.439,4.54);
        foot[1]=grade(foot[0],foot[2])+.185;
        const side=radial(a+PI/2,.135,0);
        bar(foot,knee,.341,.309,deep,a);
        bar(knee,hip,.367,.389,brass,a);
        for(const k of sides){
          const q=side.map(n=>n*k*1.436);
          beam(add(foot,q),add(knee,q),.065,brass2,.062);
          beam(add(knee,q),add(hip,q),.096,deep,.074);
          beam(add(mix(hip,knee,.226),q),add(mix(hip,knee,.682),q),.124,brass2);
        }
        beam(add(knee,side.map(x=>-2*x)),add(knee,side.map(x=>2*x)),.283,brass);
        for(let j=0;j<7;j++){
          const p=mix(foot,knee,(j+1)/8);
          bar(p,add(p,[0,.17,0]),.453,.423,j%3?brass:bronze,a);
          for(const k of sides)facet(add(p,radial(a+k*.53,.279,.077)),.044,.047,.043,amber);
        }
        const p=add(mix(foot,knee,.671),radial(a,.207,0));
        block(...p,.374,.533,.129,brass2,a);
        block(...add(p,radial(a,.077,.096)),.242,.208,.049,black,a);
        tube([hip,add(knee,radial(a,.543,-.248)),add(foot,radial(a,.074,.09))],.036,deep);
        block(...foot,.721,.42,.944,graphite,a);
        post(foot[0],foot[2],.429,foot[1]+.897);
        post(knee[0],knee[2],.34,3.43,1.57);
      });
      disk(0,0,4.27,.34,.669,bronze);
      block(0,5.017,0,1.143,.929,1.433,deep);
      for(let i=0;i<6;i++)block(0,4.754+i*.121,0,1.264,.049,1.282,brass);
      for(const e of sides){
        const z=e*.489;
        beam([-.42,5.811,z],[.42,5.811,z],.568,brass);
        for(const k of sides){
          hoop(.431*k,5.811,z,.528,.061,brass2,0,PI/2,25);
          around(6,a=>beam([.441*k,5.811+.33*sin(a),z+.33*cos(a)],[.473*k,5.811+.33*sin(a),z+.33*cos(a)],.114,deep,.119,9));
          beam([.42*k,5.811,z],[.505*k,5.811,z],.097,amber);
        }
      }
      for(let j=0;j<5;j++){
        const z=.684+j*.148;
        beam([0,5.084,z],[0,5.084,z+.154],.288+j*.033,j%2?bronze:graphite,.313+j*.035,21);
      }
      beam([0,5.084,1.438],[0,5.084,1.466],.349,'#2d3a3d',.35,24);
      beam([-.32,5.29,-.71],[-.34,5.281,-1.075],.129,bronze,.211);
      break;
    }
    case 'harbour-9441':{
      disk(0,0,-.197,.294,.674,grey);
      lathe([[.084,.439],[.126,.448],[.189,.315],[.279,.276],[.872,.207],[.937,.27],[.982,.28],[1.054,.16]],patina,28);
      const cy=1.474,phi=.721;
      for(const [r,a,t,c] of [[.553,0,PI/2,bronze],[.528,PI/2,0,amber],[.5,phi,0,patina],[.479,PI/2-phi,0,bronze]]){
        hoop(0,cy,0,r,.018,c,a,t,36);
      }
      around(48,(a,i)=>{
        const p=r=>[sin(a)*r,cy+cos(a)*cos(phi)*r,cos(a)*sin(phi)*r];
        beam(p(.49),p(i%2?.514:.54),.0057,gold,.0057,5);
      });
      const q=t=>[0,cy+t*sin(phi),-t*cos(phi)];
      beam(q(-.71),q(.69),.021,bronze);
      beam(q(.584),q(.758),.067,amber,.002);
      for(let k of sides)oval(...q(k*.556),.053,.053,.053,amber,0,0,9);
      post(0,0,.373,1.999);
      break;
    }
    case 'harbour-9442':{
      disk(0,0,-.139,.158,1.333,water);
      for(let j=0;j<3;j++)hoop(0,.025,0,.71+j*.173,.005,foam,PI/2);
      lathe([[-.14,.532],[.131,.537],[.227,.364],[.282,.326],[.316,.251],[.374,.168],[.593,.157],[.677,.225],[.748,.278],[.787,.374],[.88,.336]],grey,12);
      disk(0,0,.872,.031,.341,slate,.339,6);
      around(6,a=>{
        const [x,,z]=radial(a,.264,.934);
        block(x,1.064,z,.073,.39,.079,shade,a);
      });
      disk(0,0,.907,.128,.118,black,.087);
      oval(0,1.127,0,.067,.122,.076,'#d67925',-.1,0,12);
      oval(.002,1.108,.019,.049,.082,.066,'#ffdf72',-.18,0,12);
      lathe([[1.248,0],[1.251,.301],[1.279,.501],[1.324,.532],[1.372,.389],[1.532,.131],[1.571,.121],[1.592,.065]],grey,6);
      disk(0,0,1.577,.062,.095,shade,.083,10);
      oval(0,1.681,0,.08,.089,.08,grey);
      disk(0,0,1.712,.099,.078,grey,.012);
      post(0,0,.56,1.79);
      break;
    }
    case 'harbour-9443':{
      // The 41.28-degree latitude sets the short semi-axis of this
      // analemmatic dial. Noon is due south in the southern hemisphere.
      const a=3.075,b=a*sin(.7205);
      disk(0,0,-.26,.282,3.367,'#b4aaa0',3.35,52);
      for(let i=0;i<15;i++){
        const t=(i-7)*PI/12,x=a*sin(t),z=b*cos(t);
        disk(x,z,.017,.187,.137,patina,.11,9);
        disk(x,z,.197,.049,.121,amber,.12,12);
        for(let k=0;k<3;k++)block(x+.045*(k-1),.225,z+.119,.013,.024,.012,darkBronze);
        post(x,z,.107,.239);
      }
      block(0,.038,0,.506,.047,a*.694,shade);
      block(0,.062,0,.334,.012,a*.679,bronze);
      for(let i=0;i<24;i++){
        const z=a*.326*cos(i*PI/12);
        block(i<12?-.077:.078,.073,z,.15,.009,.012,gold);
      }
      for(const k of sides)block(k*.146,.07,0,.011,.01,2.01,gold);
      break;
    }
    case 'harbour-9473':{
      frame(0,0,1.364);
      const coat='#504234',tan='#886d4b',fur='#614933';
      for(const k of sides){
        const q=[k*.103,.108,.281*k],p=[k*.109,.499,.051+.162*k];
        beam([k*.109,.888,0],p,.116,coat,.108);
        beam(p,q,.111,coat,.083);
        oval(q[0],.076,q[2]+.068,.08,.074,.162,bronze,0,0,11);
      }
      profiles([[.667,.269,.237,0,-.069],[.941,.238,.191],[1.275,.229,.163],[1.393,.266,.176],[1.474,.103,.078]],coat);
      for(let k of sides){
        plate([[k*.197,1.43,.11],[0,1.154,.202],[k*.046,1.372,.187]],[0,0,.01],bronze,darkBronze);
      }
      for(let i=0;i<4;i++)oval(0,.942+i*.08,.201,.019,.018,.016,tan,0,0,7);
      limb([-.219,1.344,0],[-.317,1.101,.117],[-.32,1.018,.388],.101,coat);
      limb([.208,1.358,0],[.254,1.108,-.113],[.296,.89,-.211],.104,coat);
      beam([-.32,1.021,.387],[-.35,.007,.572],.022,tan,.014);
      beam([-.32,1.043,.305],[-.32,1.014,.453],.024,tan);
      bust(0,1.563,.043,.28,tan,bronze,darkBronze);
      oval(0,1.467,.141,.098,.115,.068,bronze,0,-.23,9);
      disk(0,.034,1.657,.031,.204,coat);
      disk(0,.034,1.678,.195,.133,coat,.149);
      disk(0,.034,1.692,.037,.139,tan);
      post(0,0,.317,1.873);
      // Fritz balances on three feet with his nose tipped up.
      frame(.573,-.081,1.064);
      const g=grade(0,0);
      oval(0,g+.283,0,.108,.131,.241,fur,0,.04,11);
      for(let k of sides)for(const l of sides){
        const paw=[k*.073,g+(k*l===1&&k===1?.14:.035),l*.211+.032];
        beam([.064*k,g+.291,.138*l],paw,.043,fur,.031);
        oval(...paw,.041,.036,.064,tan,0,0,8);
      }
      tube([[0,g+.26,-.188],[-.045,g+.391,-.345],[0,g+.502,-.371],[.062,g+.534,-.284]],.022,fur);
      oval(0,g+.411,.245,.127,.144,.129,fur);
      oval(-.037,g+.43,.378,.066,.06,.094,tan);
      oval(-.051,g+.452,.449,.035,.03,.034,darkBronze,0,0,9);
      for(const k of sides){
        oval(.062*k,g+.538,.216,.057,.083,.042,darkBronze,-k*.18,0,9);
        oval(.051*k,g+.483,.351,.014,.015,.012,black,0,0,7);
      }
      post(0,0,.263,g+.541);
      break;
    }
    case 'harbour-9479':{
      const tip=[0,3.571,-.08];
      const corners=[[-1.85,.022,1.57],[-1.85,.022,-1.724],[1.85,.022,-1.724],[1.85,.022,1.57]];
      slab(0,0,3.86,3.42,.035,grey);
      const tiles=['#1a3c6b','#265c7e','#518099','#60abb3','#64cbc3','#83baaa','#395e8e','#2c5881'];
      // Glaze each tile separately, so the sinuous bands run continuously
      // over the three slopes while the grout stays visible close up.
      for(let f=0;f<3;f++){
        const a=corners[f],b=corners[f+1];
        face([a,b,tip],slate);
        const d=[[ -.012,0,0],[0,0,-.012],[.012,0,0]][f];
        const p=(x,y)=>add(mix(mix(a,b,x),tip,y),d);
        for(let j=0;j<25;j++){
          const n=25-j;
          for(let i=0;i<n;i++){
            let w=.52+.44*sin(7*i/n+j*.14+3*f)+.22*cos(j*.74+i*.183);
            const c=tiles[Math.floor(8*w+18)%8];
            const s=(i+.022)/n,t=(i+.978)/n,u=(j+.022)/25,v=(j+.98)/25;
            face([p(s,u),p(t,u),p(t,v),p(s,v)],c);
          }
        }
      }
      face([corners[3],corners[0],tip],iron);
      for(let j=0;j<15;j++){
        const n=14-j;
        for(let i=0;i<n;i++){
          let x=(i-(n-1)*.5)*.24,y=.12+j*.228;
          const z=1.601-y*.467;
          facet([x,y,z],.213,.189,.113,[slate,edge,grey,iron][(i+j)%4]);
        }
      }
      for(let j=0;j<3;j++){
        block(0,.44+j*.356,1.523-.173*j,1.278-j*.149,.273,.084,bronze,0,0,-.43);
        marks(0,.442+j*.356,1.581-.173*j,.978-.114*j,.117,3,cream);
      }
      oval(0,1.622,1.026,.53,.247,.191,bronze);
      bust(0,2.047,.937,.541,bronze,darkBronze,graphite);
      contact(0,0,3.16,2.85,1.364);
      break;
    }
    case 'harbour-9566':{
      const cloth='#514232',skin='#846746';
      slab(0,0,1.267,1.235,.135,slate);
      pedestal([[.135,1.074,1.03,.556,graphite],[.691,1.149,1.1,.073,edge]]);
      block(0,.449,.524,.704,.313,.026,bronze);
      marks(0,.458,.545,.529,.186,5,cream);
      for(const k of sides){
        const a=[k*.099,.829,k*.166];
        beam(a,[k*.1,1.325,k*.108],.052,skin,.073);
        oval(a[0],.806,a[2]+.055,.067,.042,.15,skin,0,0,10);
      }
      profiles([[1.057,.211,.193],[1.447,.194,.176],[1.689,.206,.153,0,.036],[1.93,.187,.139,0,.068],[2.091,.09,.108,0,.117]],cloth,36,.055);
      for(let i=0;i<6;i++){
        let y=1.89+i*.039;
        tube([[-.173,y,.092],[-.041,y-.138,.221],[.118,y-.33,.157],[.189,y-.328,.085]],.019,bronze);
      }
      limb([-.181,1.941,.059],[-.214,1.627,.089],[-.254,1.765,.329],.071,skin);
      limb([.167,1.91,.023],[.189,1.669,-.037],[.218,1.42,.113],.075,cloth);
      beam([-.291,.775,.463],[-.237,2.082,.294],.016,bronze,.022);
      bust(0,2.171,.185,.273,skin,darkBronze,darkBronze,.169);
      for(const k of sides){
        hoop(k*.044,2.168,.313,.036,.0044,amber,0,0,15);
        beam([k*.075,2.175,.312],[k*.104,2.179,.191],.004,bronze);
      }
      beam([-.017,2.175,.311],[.017,2.175,.311],.004,amber);
      // Use the projecting cap as the continuous pedestrian boundary.
      contact(0,0,1.149,1.1,.764);
      post(0,0,.233,2.312);
      break;
    }
    case 'harbour-9579':{
      frame(0,0,.526);
      profiles([[-.244,.698,.623],[.282,.784,.621],[.458,.709,.577],[.612,.573,.471],[.714,.491,.423]],'#565251',11);
      for(const s of sides){
        block(.382*s,2.388,0,.234,3.602,.253,'#795038');
        for(let i=0;i<13;i++)for(let e of sides){
          const y=.877+i*.247;
          plate([[s*.277,y+.113,e*.132],[s*.488,y,e*.132],[s*.484,y+.084,e*.132],[s*.277,y+.184,e*.132]],[0,0,.019*e],'#955b39','#573b2a');
        }
        block(s*.381,2.383,.124,.023,3.515,.019,'#482d22');
        block(s*.382,4.209,0,.218,.058,.224,'#573526');
      }
      for(let i=0;i<6;i++){
        let s=i%2?1:-1,y=1.01+i*.473;
        tube(path(28,u=>{
          const a=u*tau*1.39,r=.239*(1-u)+.014;
          return [s*r*cos(a),y+r*sin(a),0];
        }),.04,bronze,false,6,28);
        beam([.25*s,y,0],[-.25*s,y+.432,0],.033,amber);
      }
      post(0,0,.662,.679);
      contact(0,0,.978,.29,4.19);
      break;
    }
    case 'harbour-9702177736':{
      const stone='#bb9b76',deep='#765b45',top='#c7ab89';
      profiles([[-.25,.681,.537],[.557,.672,.508],[1.036,.591,.391],[1.21,.713,.413],[1.353,.482,.37],[1.578,.443,.411],[1.796,.469,.397],[2.444,.506,.441],[2.678,.564,.502],[2.857,.513,.427],[2.954,.39,.316]],stone,15);
      for(const k of sides){
        block(.493*k,2.192,.034,.087,.759,.248,stone,0,.052*k,.11);
        block(.228*k,2.426,.396,.352,.077,.093,deep,0,k*.136);
        block(.233*k,2.509,.421,.444,.145,.193,top,0,k*.159);
        bar([k*.603,1.129,.036],[k*.507,.436,.28],.123,.184,top);
        for(let j=0;j<4;j++)beam([k*.537,.427+.048*j,.281],[k*.149,.374+.048*j,.482],.022,top,.016,6);
      }
      plate([[-.067,2.579,.479],[.067,2.579,.479],[.164,2.009,.585],[-.164,2.009,.585]],[0,0,-.29],top,stone);
      block(0,1.799,.436,.438,.077,.091,top);
      block(0,1.751,.429,.376,.021,.091,deep);
      block(0,1.681,.429,.409,.089,.103,stone);
      post(0,0,.665,2.954);
      break;
    }
    case 'harbour-9468':{
      frame(0,0,-PI/2);
      const oak='#47372e',tile='#624e46';
      for(const k of sides){
        slab(k*1.337,0,.321,2.67,.916,cream);
        for(let i=0;i<5;i++){
          block(k*1.337,.094+i*.184,0,.338,.165,2.698,i%2?lime:alabaster);
          for(let j=0;j<5;j++)block(k*1.337,.094+i*.184,-1.227+j*.524+i%2*.215,.342,.165,.012,grey);
        }
        for(let j=-1;j<=1;j++)block(k*1.342,1.677,j*1.221,.179,1.544,.194,oak);
        block(k*.974,.452,0,.454,.115,2.271,oak);
        block(k*1.341,2.491,0,.24,.203,3.27,oak);
        contact(k*.944,0,.456,2.35,.493);
        contact(k*1.341,0,.312,2.68,2.557);
        const e=k*1.281;
        plate([[-1.377,2.45,e],[1.377,2.45,e],[0,3.64,e]],[0,0,k*.071],alabaster,shade);
        for(let j=-2;j<=2;j++){
          const h=1.141-.412*Math.abs(j);
          block(j*.46,2.457+h*.5,e+k*.095,.105,h,.077,oak);
        }
        block(0,2.407,e+.1*k,2.892,.186,.227,oak);
        for(let q of sides)bar([q*1.34,1.951,e],[q*.891,2.388,e],.113,.114,oak);
        for(let j=0;j<12;j++){
          const t=j/12,u=t+1/12;
          const a=v=>[1.738*k*v,3.789-v*1.552,-1.667];
          const p=a(t),r=a(u);
          plate([p,r,add(r,[0,0,3.334]),add(p,[0,0,3.334])],[0,-.066,0],j%3?tile:darkBronze,oak);
          beam(r,add(r,[0,0,3.334]),.014,iron,.014,6);
        }
        for(let j=0;j<8;j++)bar([0,3.712,j*.454-1.59],[k*1.784,2.131,j*.454-1.59],.096,.094,oak);
        // Open leaves folded against the sides.
        for(let i=0;i<9;i++)block(k*1.138,.655,1.221-i*.117,.076,.927,.068,oak);
        for(let y of [.276,1.093])block(k*1.135,y,.753,.089,.112,1.056,oak);
      }
      beam([0,3.813,-1.698],[0,3.813,1.698],.068,tile);
      break;
    }
    case 'harbour-9475':{
      const paint='#dad6be',trim='#acae9f';
      disk(0,0,-.293,.336,2.356,slate);
      for(let j=0;j<3;j++)disk(0,0,.035+j*.16,.161,2.182-.162*j,grey,2.18-.162*j,8);
      around(8,a=>{
        a+=PI/8;
        const [x,,z]=radial(a,1.526,0);
        frame(x,z,a);
        block(0,.622,0,.408,.209,.414,paint);
        disk(0,0,.717,.171,.22,trim,.173);
        disk(0,0,.882,2.071,.151,paint,.119,16);
        for(let i=0;i<10;i++){
          let q=i*tau/10;
          beam(radial(q,.151,.885),radial(q,.119,2.961),.008,trim,.008,5);
        }
        disk(0,0,2.942,.133,.139,paint,.202);
        block(0,3.124,0,.43,.117,.43,paint);
        post(0,0,.185,3.232);
      });
      frame();
      lathe([[3.147,1.356],[3.147,1.782],[3.214,1.838],[3.267,1.804],[3.479,1.804],[3.527,1.907],[3.653,1.887],[3.647,1.681],[3.615,1.406],[3.147,1.356]],paint,40);
      around(32,(a,i)=>{
        const p=radial(a,1.795,3.374);
        if(i%2)beam(p,radial(a,1.837,3.374),.073,trim,.073,10);
        else for(let k=-1;k<=1;k++)block(...radial(a+k*.027,1.822,3.374),.027,.192,.042,trim,a);
      });
      grid(48,9,(u,v)=>radial(tau*u,1.79*cos(v*PI/2),3.641+1.061*sin(v*PI/2)),trim);
      for(let y of [3.588,3.694])hoop(0,y,0,1.761,.03,paint,PI/2);
      disk(0,0,.51,.32,.298,graphite,.17,12);
      disk(0,0,.83,.551,.146,edge,.069,12);
      disk(0,0,1.31,.138,.089,iron,.353,24);
      disk(0,0,1.447,.023,.308,graphite);
      post(0,0,.238,1.465);
      break;
    }
    case 'harbour-9488':{
      frame(0,0,3.04);
      const granite='#988981',cloak='#415047';
      pedestal([[-.237,4.15,3.9,.441,grey],[.204,3.79,3.57,.209,shade],[.413,3.16,3.16,.203,granite],[.616,2.648,2.648,.181,grey],[.797,2.285,2.285,2.515,granite],[3.312,2.432,2.432,.182,grey],[3.494,2.281,2.281,.379,granite],[3.873,2.12,2.12,.227,slate]]);
      around(4,(t,i)=>{
        frame(0,0,3.04+t);
        block(0,2.041,1.149,1.762,1.766,.036,graphite);
        for(const k of sides){
          block(k*.852,2.041,1.177,.04,1.773,.039,bronze);
          block(0,2.041+k*.857,1.177,1.71,.043,.039,bronze);
        }
        if(i===0)marks(0,2.039,1.186,1.247,1.135,9,amber);
        else for(let j=-2;j<=2;j++){
          const x=j*.29,y=2.391+.117*cos(i+j);
          facet([x,y-.487,1.198],.194,.53,.056,patina);
          oval(x,y,1.205,.108,.134,.062,verdigris,0,0,8);
          beam([x-.154,y-.5,1.191],[x+.141,y-.269,1.205],.052,verdigris,.045,6);
        }
      });
      frame(0,0,3.04);
      profiles([[4.09,.873,.819,0,-.09],[4.288,.906,.828,0,-.077],[5.137,.674,.581],[5.523,.512,.462],[5.902,.447,.338],[6.189,.461,.37],[6.439,.214,.217]],cloak,42,.055);
      profiles([[4.099,.493,.305,0,.522],[4.647,.425,.291,0,.414],[5.266,.32,.205,0,.299],[5.461,.239,.154,0,.278]],patina,30,.077);
      for(let k of sides){
        tube([[k*.107,6.426,.139],[k*.384,6.184,.295],[k*.256,5.551,.417],[k*.481,4.107,.599]],.04,verdigris);
        limb([k*.401,6.163,.066],[k*.574,5.802,.074],[k*.579,5.854,.594],.192,cloak);
      }
      bust(0,6.646,.082,.459,patina,verdigris,graphite);
      disk(0,.057,6.801,.144,.155,bronze,.166);
      around(7,a=>beam(radial(a,.151,6.929),[0,7.084,.029],.026,patina,.021,6));
      disk(0,.034,7.016,.131,.026,verdigris);
      beam([-.541,5.41,.594],[-.784,6.797,.589],.024,bronze,.017);
      oval(-.786,6.815,.589,.058,.091,.069,verdigris);
      oval(.579,6.132,.595,.182,.182,.182,verdigris);
      beam([.579,6.287,.591],[.58,6.595,.622],.061,bronze,.032);
      for(let k of sides)facet([.58+k*.069,6.535,.581],.077,.176,.058,verdigris);
      contact(0,0,3.796,3.567,.418);
      contact(0,0,2.311,2.312,4.185);
      break;
    }
    case 'harbour-9564':{
      const g='#a29a8f';
      frame(0,0,1.231);
      pedestal([[-.517,5.21,5.21,1.176,grey],[.659,4.391,4.391,.359,shade],[1.018,3.304,3.304,.181,grey],[1.199,2.697,2.697,2.311,g],[3.51,2.83,2.83,.21,shade],[3.72,2.11,2.11,.428,g],[4.148,1.956,1.956,.19,grey]]);
      around(4,a=>{
        frame(0,0,1.231+a);
        block(0,2.302,1.367,1.744,1.585,.072,slate);
        marks(0,2.312,1.419,1.411,1.106,11,alabaster);
        for(let i=0;i<18;i++){
          const w=.697-i*.006;
          if(a===0)block(0,4.589+i*.534,0,2*w,.533,2*w,i%3?g:grey);
          block(0,4.849+i*.534,w,1.99*w,.011,.024,slate);
        }
        for(let i=-4;i<=4;i++)facet([i*.152,14.295,.778],.076,.221,.087,shade);
      });
      block(0,14.029,0,1.37,.205,1.37,grey);
      block(0,14.301,0,1.57,.389,1.57,g);
      block(0,14.584,0,1.863,.204,1.863,shade);
      block(0,14.834,0,1.427,.298,1.427,grey);
      profiles([[14.959,.562,.501],[15.352,.539,.439],[16.417,.317,.282],[16.97,.371,.294],[17.224,.417,.278],[17.467,.198,.149]],patina,40,.079);
      for(const k of sides){
        limb([k*.364,17.278,0],[k*.434,16.798,.117],[k*.113,16.667,.348],.151,patina);
        tube([[k*.129,17.432,.062],[k*.247,17.056,.304],[k*.149,16.415,.268],[k*.384,15.039,.327]],.036,verdigris);
      }
      bust(0,17.676,.166,.485,patina,verdigris,graphite,.34);
      oval(0,17.764,-.011,.241,.238,.216,patina,0,.24);
      contact(0,0,5.216,5.216,.669);
      contact(0,0,3.062,3.062,4.02);
      break;
    }
    case 'harbour-9568':{
      const arc=2.155;
      disk(0,0,-.347,.4,4.06,shade,4.04,56);
      const point=(a,r,y)=>[r*sin(a),y,-r*cos(a)];
      for(let i=0;i<35;i++){
        const a=arc*(2*i/35-1),b=a+2*arc/35-.002;
        const h=.46+1.305*cos((a+b)*PI/(4*arc))**2;
        const arcPanel=(r0,r1,y,height,color)=>plate([point(a,r0,y),point(b,r0,y),point(b,r1,y),point(a,r1,y)],[0,height,0],color,color);
        arcPanel(2.125,3.235,.058,.192,grey);
        arcPanel(2.353,3.058,.229,h,i%3?alabaster:white);
        arcPanel(2.311,3.087,.229+h,.077,cream);
        const m=(a+b)/2;
        contact(2.696*sin(m),-2.696*cos(m),.343,.704,h+.293,-m);
      }
      block(0,1.175,-2.302,1.468,1.18,.167,alabaster);
      marks(0,1.182,-2.212,1.18,.853,11,slate);
      block(0,.807,-1.277,.76,1.513,.724,grey);
      block(0,1.592,-1.277,.835,.131,.795,cream);
      oval(0,1.848,-1.265,.455,.249,.251,bronze);
      bust(0,2.282,-1.27,.522,bronze,darkBronze,graphite);
      oval(0,2.474,-1.297,.21,.134,.239,darkBronze,-.051);
      contact(0,-1.277,.82,.79,2.587);
      for(let i=0;i<5;i++)face([radial(tau*i/5,.478,.059),radial(tau*(i+.38)/5,.208,.059),[0,.059,0],radial(tau*(i-.38)/5,.208,.059)],white);
      break;
    }
    case 'harbour-17694':{
      frame(0,0,PI);
      disk(0,0,-.524,1.316,3.914,shade,3.943,8);
      disk(0,0,.789,.121,4.039,cream,4.017,8);
      disk(0,0,.909,.052,3.922,grey,3.922,8);
      for(let i=0;i<5;i++){
        const z=4.733-i*.277,h=.19*(i+1);
        block(0,h/2,z,1.921,h,.286,shade);
        contact(0,z,1.931,.288,h);
      }
      around(8,(a,i)=>{
        frame(0,0,PI+a);
        const x=1.446,z=3.445;
        block(x,2.68,z,.359,3.574,.347,cream,PI/8);
        block(x,4.419,z,.488,.251,.443,shade,PI/8);
        if(i){
          block(0,1.278,z,2.648,.678,.269,cream);
          block(0,1.655,z,2.693,.089,.341,shade);
          contact(0,z,2.692,.309,1.661);
          block(0,.457,3.658,1.286,.506,.038,i===4?bronze:alabaster);
          marks(0,.466,3.686,1.016,.373,9,slate);
        }
        contact(x,z,.401,.406,4.48,PI/8);
      });
      frame();
      disk(0,0,4.514,.283,4.026,cream,4.11,8);
      disk(0,0,4.793,.146,4.188,shade,4.175,8);
      grid(8,8,(u,v)=>radial(tau*u+PI/8,4.04*cos(PI*.5*v),4.921+1.172*sin(PI*.5*v)),grey);
      post(0,0,3.687,.959);
      break;
    }
    case 'harbour-18898':{
      frame(0,0,2.823);
      const width=t=>1.119*(1-t*t)+.074;
      const point=(s,t,d=0)=>[width(t)*s,grade(width(t)*s,8.5*t)+.074+d,8.5*t];
      for(let j=0;j<52;j++){
        const t=j/26-1,t1=(j+1)/26-1;
        for(let k of sides){
          const c=j<9||j>43?(j%2?'#806049':'#907661'):shade;
          const p=point(0,t),q=point(k,t),r=point(k,t1),s=point(0,t1);
          plate([p,q,r,s],[0,-.167,0],c,slate);
          if(j>=9&&j<=43){
            const v=(t+t1)/2;
            face([point(.055*k,v,.009),point(.49*k,t,.009),point(.936*k,v,.009),point(.51*k,t1,.009)],j%2?slate:grey);
          }
          bar(q,r,.094,.094,'#70553d');
        }
      }
      for(const k of sides)for(const t of [-.607,-.21,.17,.611]){
        const p=point(k*1.057,t);
        const q=add(p,[k*.501,2.567,.156]);
        beam(addY(p,-.24),q,.165,black,.134,12);
        for(const v of [.818,.885])beam(mix(p,q,v),mix(p,q,v+.033),.147,'#a73124',.147,12);
        post(p[0],p[2],.219,q[1]);
      }
      break;
    }
    case 'harbour-20095':{
      frame(0,0,-.158);
      for(let s of sides){
        const x=1.839*s;
        slab(x,0,1.365,1.178,.47,shade);
        block(x,1.755,0,1.156,2.631,.95,alabaster);
        for(let k of sides){
          block(x,1.77,k*.48,.895,2.101,.066,white);
          marks(x,1.807,k*.516,.692,1.853,29,slate);
        }
        block(x,3.024,0,1.328,.2,1.102,shade);
        block(x,3.829,0,1.186,1.43,.946,alabaster);
        for(let k of sides){
          hoop(s*2.235,4.263,k*.485,.212,.064,cream,0,0,18);
          hoop(s*2.235,4.263,k*.494,.087,.046,shade,0,0,12);
        }
        contact(x,0,1.18,.986,4.617);
      }
      const arch=(a,r)=>[r*cos(a),3.038+r*sin(a),-.492];
      for(let i=0;i<24;i++){
        const a=i*PI/24,b=(i+1)*PI/24;
        plate([arch(a,1.232),arch(b,1.232),arch(b,1.549),arch(a,1.549)],[0,0,.984],i%4?alabaster:white,shade);
        const p=arch(a,1.484),q=arch(b,1.484);
        plate([p,q,[q[0],4.584,-.491],[p[0],4.584,-.491]],[0,0,.982],alabaster,grey);
      }
      block(0,4.711,0,4.93,.38,1.075,white);
      block(0,4.971,0,5.119,.159,1.16,shade);
      marks(0,4.736,.541,2.657,.189,1,grey);
      for(let j=0;j<3;j++){
        const z=.74+j*.34,h=.169*(3-j);
        block(0,h/2,z,2.56,h,.352,shade);contact(0,z,2.56,.352,h);
      }
      block(0,.261,0,2.541,.524,1.168,grey);
      contact(0,0,2.541,1.178,.521);
      contact(0,0,2.46,1.12,5.019,3.89);
      break;
    }
    case 'harbour-2623038796':{
      frame(0,0,-1.49);
      slab(0,0,1.973,3.714,.387,slate);
      block(0,.512,0,1.794,.286,3.53,grey);
      contact(0,0,1.794,3.53,.655);
      // The forward end curves up around the party on the prow.
      const waka=(t,k,v)=>[k*(.739*(1-t**3)+.057)*(.43+.57*v),.594+.413*v+.657*t**5,-1.703+3.489*t];
      for(const k of sides){
        grid(22,4,(u,v)=>waka(u,k,v),patina);
        tube(path(22,u=>waka(u*22/21,k,1)),.073,bronze,false,6,22);
        for(let j=0;j<15;j++){
          let p=waka(j/15,k,.713),q=waka((j+.736)/15,k,.996);
          beam(p,q,.027,verdigris,.035,6);
        }
      }
      grid(24,1,(u,v)=>waka(u,2*v-1,1),darkBronze);
      bar([0,1.336,1.731],[0,2.113,1.908],.117,.156,bronze);
      for(const k of sides)hoop(k*.094,1.879,1.844,.149,.037,verdigris,0,PI/2,16);
      for(const [x,z,h,k] of [[-.23,1.031,1.085,0],[.173,-.109,1.089,1],[-.231,-1.187,.936,2]]){
        const root=1.027,head=root+h*(k===1?2.475:2.126);
        for(let s of sides){
          let p=[x+s*.172,root+.822,z],q=[x+s*.214,root+.46,z+.048+s*.156],r=[x+s*.187,root+.076,z+.096+s*.135];
          beam(p,q,.126,patina,.099,8);
          beam(q,r,.102,patina,.064,8);
          oval(...r,.076,.062,.155,bronze,0,0,8);
        }
        for(let j=0;j<18;j++){
          const a=j*tau/18;
          bar([x+.252*sin(a),root+1.052,z+.174*cos(a)],[x+.348*sin(a+.16),root+.43+(j%3)*.052,z+.269*cos(a+.16)],.119,.071,j%2?bronze:patina,a);
        }
        profiles([[root+.845,.288,.227,x,z],[root+1.152,.241,.206,x,z],[head-.451,.329,.236,x,z+.054],[head-.216,.172,.165,x,z+.069]],patina,13);
        const y=head-.393;
        for(const s of sides){
          const p=[x+s*.28,y,z+.043];
          const [q,r]=k===0&&s<0?[[x-.386,y+.108,z+.461],[x-.439,y+.174,z+.876]]:k===1&&s>0?[[x+.635,y+.244,z+.2],[x+.429,y+.556,z+.377]]:[[x+s*.408,y-.371,z+.137],[x+s*.255,y-.599,z+.266]];
          beam(p,q,.11,patina,.078,9);
          beam(q,r,.085,patina,.046,9);
          oval(...r,.064,.066,.106,bronze,0,0,8);
          if(!k&&s<0)beam(r,add(r,[-.006,.037,.224]),.019,bronze,.011);
        }
        oval(x,head,z+.094,.18,.231,.202,verdigris,0,0,12);
        oval(x,head+.096,z+.042,.188,.164,.192,patina,0,0,9);
        oval(x,head+.206,z-.053,.101,.106,.114,darkBronze,0,0,8);
        facet([x,head-.032,z+.276],.037,.064,.066,bronze);
        for(let s of sides)block(x+s*.073,head+.019,z+.273,.098,.016,.027,darkBronze,0,s*.094);
        if(k===2)beam([x-.356,.937,z+.37],[x-.386,head+.312,z+.26],.033,bronze);
      }
      contact(0,0,1.639,3.31,2.946);
      break;
    }
    case 'harbour-9484':{
      frame(0,0,1.574);
      const g='#d8d5ca',ink='#3e574d';
      for(let j=0;j<4;j++){
        const h=-.249+j*.181;
        block(0,h+.086,0,14.1-.44*j,.181,6.7-.41*j,slate);
      }
      for(let k of sides){
        block(k*3.798,2.337,0,4.529,4.021,3.662,g);
        block(k*3.798,4.402,0,4.788,.254,3.901,shade);
        block(k*3.798,3.261,1.866,4.323,.82,.095,patina);
        for(let j=-4;j<=4;j++){
          const x=3.799*k+j*.44;
          facet([x,3.312,1.952],.209,.353,.091,j%2?verdigris:bronze);
        }
        marks(k*3.811,1.945,1.851,2.46,.684,4,grey);
        // Bronze lions flanking the approach.
        const x=k*4.18;
        block(x,.813,2.717,1.489,.947,2.104,grey);
        oval(x,1.768,2.748,.492,.532,.922,ink,0,.083,10);
        oval(x,2.167,3.23,.514,.599,.471,patina,0,0,11);
        oval(x,2.205,3.476,.359,.389,.335,verdigris,0,0,10);
        for(let s of sides){
          oval(x+s*.276,1.404,3.366,.141,.147,.484,ink,0,0,9);
          oval(x+s*.162,2.517,3.481,.095,.123,.077,ink,0,0,8);
          oval(x+s*.114,2.077,3.744,.144,.132,.163,ink,0,0,8);
          oval(x+s*.139,2.23,3.733,.052,.029,.051,black,0,0,7);
        }
        contact(x,2.755,1.532,2.112,2.564);
      }
      block(0,3.335,0,4.352,6.149,4.263,alabaster);
      block(0,3.228,2.172,3.488,4.125,.126,shade);
      for(let j=-2;j<=2;j++){
        const y=3.592+.655*cos(j*1.162);
        beam([j*.579,1.733,2.281],[j*.484,y-.347,2.284],.265,g,.212,8);
        oval(j*.484,y,2.27,.219,.281,.171,g,0,0,9);
      }
      for(let i=0;i<19;i++){
        const w=3.894-.062*i;
        block(0,6.672+i*.518,0,w,.515,w,alabaster);
      }
      block(0,16.318,0,2.927,.257,2.927,shade);
      block(0,16.631,0,2.652,.409,2.651,g);
      // Pegasus faces across the forecourt with the rider above the wings.
      oval(0,17.968,-.109,.524,.534,1.012,ink,0,-.143,13);
      beam([0,17.94,.361],[0,18.791,.956],.406,patina,.246);
      oval(0,18.711,1.115,.218,.264,.406,verdigris,0,.395,11);
      tube([[0,18.212,-.961],[.078,17.946,-1.373],[.037,17.113,-1.416]],.109,ink);
      for(let k of sides){
        for(let s of sides){
          const a=[k*.244,17.791,.692*s],b=[k*.304,17.339,.631*s-.178],c=[k*.348,16.819,.78*s];
          beam(a,b,.143,ink,.088);beam(b,c,.091,ink,.063);
        }
        for(let i=0;i<10;i++){
          const u=i/9,p=[k*.347,18.045,.263-.63*u],q=[k*(1.646-.41*u),19.33-u*1.037,-1.232-.591*u];
          plate([p,q,addY(q,.157),addY(p,.22)],[k*.063,0,0],i%2?patina:verdigris,ink);
        }
        beam([0,18.275,-.134],[k*.496,17.732,.167],.119,ink,.091);
        beam([k*.496,17.732,.167],[k*.537,17.402,-.126],.095,ink,.063);
      }
      oval(0,18.688,-.087,.341,.565,.218,ink,0,-.124,12);
      limb([.268,19.039,-.127],[.537,19.24,.071],[.681,19.777,.263],.099,patina);
      limb([-.258,19.039,-.127],[-.381,18.662,.093],[-.186,18.598,.576],.099,patina);
      oval(0,19.357,-.132,.163,.222,.194,verdigris,0,-.417,11);
      hoop(.681,19.981,.267,.211,.039,patina,0,0,18);
      contact(0,0,12.287,3.731,4.524);
      contact(0,0,4.329,4.412,16.697);
      break;
    }
    case 'harbour-2640328306':{
      // Frank Kitts Park pier. Estimated deck profile follows the streamed
      // waterfront rise. Keep the shared ocean open below each span.
      const landing=.65,shore=grade(-19,0)+.08;
      const profile=[[-19,shore],[-6.76,grade(-6.76,0)+.31],[-5.36,grade(-5.36,0)+.35],[-1,landing],[1.27,landing]];
      for(let i=1;i<profile.length;i++){
        const [a,h]=profile[i-1],[b,k]=profile[i],span=b-a;
        function panel(center,width,lift,depth,ink){
          const top=h+lift,end=k+lift;
          const q=[[a,top,center-width/2],[a,top,center+width/2],[b,end,center+width/2],[b,end,center-width/2]];
          plate(q,[0,-depth,0],ink,iron);
          store?.add(pierBox(x+offset.x+(a+b)/2,z+offset.z+center,width/2,span/2,PI/2,
            base+offset.y+Math.min(top,end)-depth,base+offset.y+top,'thing',
            {fixed:true,tilt:end-top,thick:depth}));
        }
        panel(0,2.4,0,.19,'#978575');
        for(const side of sides){
          const edgeZ=1.14*side;
          panel(edgeZ,.09,1.04,1.04,steel);
          const count=Math.ceil(span/1.65);
          for(let j=0;j<count;j++)block(a+span*j/count,h+(k-h)*j/count+.52,edgeZ,.085,1.04,.12,graphite);
        }
      }
      block(1.23,landing+.52,0,.08,1.04,2.4,steel);
      contact(1.23,0,.08,2.4,landing+1.04,0,landing);
      const first=vertices.length;
      // Pause the spray part-way through the sweep. Thin open ribbons
      // trace the jets from the mast and lose width as the water falls.
      const stem=t=>[.267*t+1.846*t*t,.273+11.73*t,.134*t*t];
      disk(0,0,-.311,.455,.779,graphite);
      disk(0,0,.144,.182,.416,steel,.284);
      tube(path(26,u=>stem(26*u/25)),.068,white,false,8,27);
      for(let j=0;j<23;j++){
        const t=.066+j*.042,p=stem(t);
        const q=1.91*t+.176*t*t;
        for(let k of sides){
          const spray=(u,v)=>{
            const a=q-v*.74,r=k*v*(2.551+1.17*sin(3*t));
            return add(p,[r*sin(a)+.576*v*v,(u-.5)*(.047-.027*v)+v*(1.715-1.77*t)-(p[1]+1.708-1.77*t)*v*v,r*cos(a)]);
          };
          grid(1,15,spray,j%3?foam:shine);
          for(let i=0;i<4;i++)facet(add(spray(.5,.8+.194*random()),[.168*random(),.222*random(),.124*random()]),.016,.063,.017,foam);
        }
      }
      for(let i=first+1;i<vertices.length;i+=3)vertices[i]+=landing;
      post(0,0,.779,landing+.144,landing-.311);
      post(0,0,.46,landing+2.72,landing);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x373937,shininess:37});
  const mesh=new T.Mesh(geometry,finish);
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
