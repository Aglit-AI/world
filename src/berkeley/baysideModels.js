import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Sculptural studies in World metres. See baysideArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1',silver='#afc1cb',shine='#e0eeee',steel='#8493a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function bayside({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,contact,post,shape,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const sides=[-1,1];
  const lime='#cdc0a1',cream='#e1d4ba',grey='#92908b';
  const black='#20262a';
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

  const bronze='#73513a',gold='#d9a452',amber='#ac7744',patina='#385348',verdigris='#5b786b';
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

  switch(id){
    case 'bayside-birds':{
      // A rising, widening flock. Each book has two bowed page blocks,
      // a distinct cover, a narrow spine and a hanger to its strand.
      frame(0,0,-.49);
      const rows=[[-3.4,3],[-1.64,5],[.07,6],[1.73,5],[3.42,4]];
      let book=0;
      for(const [x,count] of rows){
        const first=[x,6.8+x*.185,-3.05],last=[x,6.47+x*.185,3.05];
        beam(first,last,.009,steel,.009,4);
        for(let j=0;j<count;j++){
          const anchor=mix(first,last,(j+.36+random()*.23)/count);
          const center=add(anchor,[(random()-.5)*.67,-.88-random()*1.97,(random()-.5)*.33]);
          beam(anchor,center,.007,steel,.007,4);
          const turn=.7+random()*2,bank=(random()-.5)*.99;
          const length=.55+random()*.22,width=.36+random()*.19,open=-.19+random()*1.11;
          const local=(u,h,v)=>{
            const a=cos(bank)*u-sin(bank)*h,b=sin(bank)*u+cos(bank)*h;
            return add(center,[cos(turn)*a+sin(turn)*v,b,cos(turn)*v-sin(turn)*a]);
          };
          for(const side of sides){
            const angle=open+random()*.11;
            const leaf=(u,v,h)=>local(side*width*u*cos(angle),width*u*sin(angle)+h+.085*sin(PI*u),length*(v-.5));
            grid(5,1,(u,v)=>leaf(u,v,0),book%3===1?'#fff9df':'#f8ffff');
            grid(5,1,(u,v)=>leaf(u,v,-.047),'#d5e6ed');
            for(const e of [0,1])grid(5,1,(u,v)=>leaf(u,e,-.047*v),white);
            grid(1,1,(u,v)=>leaf(1,v,-.047*u),shine);
            grid(5,1,(u,v)=>leaf(u*(.65+.2*sin(book)),v,.085*u),white);
          }
          beam(local(0,-.035,-.51*length),local(0,-.035,.51*length),.039,silver,.039,6);
          book++;
        }
      }
      for(const e of sides){
        const left=[-3.4,6.8-.629-(e===1 ? .33 : 0),e*3.05],right=[3.42,6.8+.633-(e===1 ? .33 : 0),e*3.05];
        beam(left,right,.011,steel,.011,5);
        for(const p of [left,right]){
          const lo=grade(p[0],p[2])-.15;
          beam([p[0],lo,p[2]],p,.055,slate,.032);
          post(p[0],p[2],.06,p[1]);
        }
      }
      for(let i=0;i<53;i++){
        const a=tau*random(),r=3.52*Math.sqrt(random()),p=radial(a,r,0);
        frame(p[0],p[2],tau*random());
        const y=ground(x+p[0],z+p[2])-base+.013;
        for(let j=0;j<5;j++)block(j*.053,y,0,.013+.022*random(),.009,.088*(.52+random()*.46),bronze);
      }
      break;
    }
    case 'bayside-peace':{
      // SF Planning's survey gives 12 posts, five 46' to 34' roofs and
      // a nine-ring kurin. Keep the gaps open between the radial posts.
      const concrete='#d4cdbc',roof='#688b81';
      for(let j=0;j<3;j++)disk(0,0,j*.157-.19,.346,4.44-j*.37,j===0?shade:alabaster);
      disk(0,0,.47,.45,3.42,concrete,3.17);
      disk(0,0,.92,.125,3.22,shade);
      post(0,0,3.34,1.05);
      around(12,a=>{
        const r=1.81,x=r*sin(a),z=r*cos(a);
        block(x,10.17,z,.49,18.28,.73,concrete,a);
        block(x,1.3,z,.58,.57,.86,shade,a);
        post(x,z,.4,19.3,1);
      });
      for(let j=0;j<5;j++){
        const y=4.15+3.39*j,r=(23-1.5*j)*.3048;
        const curve=t=>y+1.48*(1-t)**2+.25*(1-t)+.08*t**7;
        const top=(u,v)=>radial(u*tau,1.38+(r-1.38)*v,curve(v));
        grid(64,10,top,roof);
        grid(64,8,(u,v)=>addY(top(u,v),-.166),shade);
        lathe([[y+.08,r-.13],[y+.082,r+.048],[y-.036,r+.048],[y-.11,r-.03]],'#77968a',64);
        disk(0,0,y+.22,.44,2.44,shade,2.42);
        around(48,(a,i)=>{
          const A=radial(a,1.68,y+.63),B=radial(a,r-.09,y-.245);
          bar(A,B,.147,.222,concrete,a);
          block(B[0],B[1],B[2],.152,.226,.19,alabaster,a);
          if(i%2===0)for(let k=0;k<4;k++)beam(top(i/48,k/4),top(i/48,(k+1)/4),.026,'#446963',.026,5);
        });
        if(j===4)disk(0,0,y+.79,.97,2.3,roof,1.4);
        post(0,0,r,curve(0),y-.34);
      }
      disk(0,0,19.4,.65,1.06,bronze,.67);
      disk(0,0,20.03,8.55,.246,bronze,.148);
      for(let j=0;j<9;j++){
        const y=20.32+j*.907,r=1.148-.072*j;
        disk(0,0,y,.085,r,amber,r);
        disk(0,0,y+.085,.192,r,bronze,.22);
        hoop(0,y,0,r,.047,gold,PI/2,0,28);
      }
      oval(0,28.93,0,.4,.63,.4,gold);
      around(7,a=>tube([radial(a,.18,28.52),radial(a+.62,.46,29.17),[0,29.96,0]],.069,gold,false,5,6));
      disk(0,0,29.7,.61,.082,bronze);
      oval(0,30.315,0,.165,.165,.165,gold);
      break;
    }
    case 'bayside-lotta':{
      // 216 by 74 inches in the civic inventory. Small turned sections
      // pick out the iron balusters and rolled lips of the drinking bowls.
      const metal='#784226',bright='#bc7842',shadow='#462e24',rim='#d89754';
      frame(0,0,.17);
      pedestal([[-.2,1.64,1.64,.29,shade],[.09,1.46,1.46,.11,shadow],[.2,1.38,1.38,.09,bright],
        [.29,1.06,1.06,1.12,metal],[1.41,1.21,1.21,.077,bright],[1.487,1.12,1.12,.64,metal],
        [2.127,1.24,1.24,.053,bright],[2.18,1.37,1.37,.099,shadow],[2.279,1.4,1.4,.065,bright],
        [3.63,1.25,1.25,.14,metal],[3.77,1.44,1.44,.079,bright]]);
      contact(0,0,1.63,1.63,2.34);
      around(4,(a,j)=>{
        frame(0,0,.17+a);
        block(0,1.807,.57,.82,.53,.035,shadow);
        for(const e of sides){
          block(e*.425,1.804,.601,.036,.554,.058,bright);
          block(0,1.804+e*.267,.601,.88,.035,.058,bright);
        }
        if(!(j%2)){
          plate([[-.34,1.765,.61],[.34,1.765,.61],[.224,1.652,.61],[-.19,1.652,.61]],[0,0,.03],amber,metal);
          for(let k=-1;k<=1;k++){
            block(k*.15,1.875,.617,.015,.308,.032,bright);
            face([[k*.15,2.032,.647],[k*.15,1.799,.647],[k*.15-.13,1.818,.647]],rim);
          }
        }else for(let k=0;k<6;k++)block(.103*k-.256,1.762,.615,.096,.161+.16*random(),.048,amber);
        block(0,.605,.552,.71,.487,.036,shadow);
        for(const e of sides)block(e*.371,.608,.592,.053,.55,.069,bright);
        // Lion masks on the four corners.
        frame(0,0,.17+a+PI/4);
        oval(0,1.223,.759,.132,.158,.094,bright);
        around(10,k=>oval(.121*sin(k),1.226+.141*cos(k),.758,.04,.061,.037,metal,-k,0,7));
        for(const e of sides)oval(e*.054,1.242,.839,.017,.016,.013,black,0,0,7);
        oval(0,1.176,.84,.073,.059,.048,rim,0,0,9);
        beam([0,1.15,.866],[0,1.13,.952],.027,shadow);
        disk(0,.954,.716,.172,.072,metal,.281,16);
        disk(0,.954,.886,.039,.286,bright,.301,20);
        disk(0,.954,.923,.006,.242,shadow,.242,20);
        hoop(0,.929,.954,.291,.019,rim,PI/2,0,20);
        post(0,.96,.276,.94,.687);
        disk(0,.603,2.344,.201,.123,metal,.092,12);
        disk(0,.603,2.545,.853,.072,metal,.061,16);
        disk(0,.603,3.398,.232,.064,bright,.138,12);
        for(const y of [2.374,2.5,2.598,3.368,3.49,3.588])disk(0,.603,y,.032,.102,bright,.102,12);
        frame(0,0,.17+a);
        for(const e of sides){
          tube([[e*.403,3.201,.434],[e*.294,3.476,.434],[0,3.602,.434]],.032,bright);
          hoop(e*.278,3.544,.434,.081,.02,metal,0,0,14);
          oval(e*.572,4.002,.572,.079,.165,.079,bright);
        }
      });
      frame(0,0,.17+PI/4);
      lathe([[3.847,.986],[3.912,.886],[4.07,.627],[4.168,.39],[4.386,.23],[4.455,.066]],metal,4);
      for(const y of [4.038,4.184,4.381])disk(0,0,y,.052,4.65-y,bright,4.66-y,8);
      disk(0,0,4.424,.258,.156,shadow,.101);
      disk(0,0,4.665,.072,.189,bright,.221);
      oval(0,5.082,0,.37,.404,.37,'#ffefca',0,0,20);
      break;
    }
    case 'bayside-dewey':{
      frame(0,0,.16);
      pedestal([[-.25,3.43,3.43,.48,shade],[.23,3.34,3.34,.18,alabaster],
        [.41,3.06,3.06,.192,shade],[.602,2.93,2.93,1.44,alabaster],[2.042,3.17,3.17,.133,shade],
        [2.175,3.41,3.41,.228,alabaster],[2.403,2.96,2.96,.211,shade]]);
      contact(0,0,3.43,3.43,2.62);
      around(4,a=>{
        frame(0,0,.16+a);
        marks(0,1.291,1.469,1.43,1.04,11,'#938e85');
        for(const e of sides)block(e*1.307,1.3,1.484,.126,1.425,.072,cream);
      });
      frame(0,0,.16);
      lathe([[2.61,1.447],[2.77,1.46],[2.85,1.28],[3.05,1.2],[3.21,1.15],[3.45,1.06],
        [3.59,1.04],[14.51,.964],[25.35,.826],[25.58,.913],[25.69,.916],[25.81,.821],
        [26.74,1.124],[27.32,1.373],[27.49,1.394],[27.58,0]],alabaster,48);
      for(const [y,r,t] of [[2.924,1.233,.132],[3.322,1.142,.078],[3.494,1.079,.047],[25.513,.888,.048],[25.919,.9,.065],[27.442,1.37,.084]])hoop(0,y,0,r,t,white,PI/2);
      around(20,(a,j)=>{
        const base=radial(a,.853,25.686),top=radial(a,1.286,26.443);
        for(const h of [0,.542]){
          const A=addY(base,h),B=addY(top,h),L=radial(a-.137,1.196,26.18+h),R=radial(a+.137,1.196,26.18+h);
          face([A,R,B],white);face([A,B,L],cream);
          beam(A,B,.044,alabaster,.081,7);
        }
        if(j%5===0)hoop(1.29*sin(a),27.144,1.29*cos(a),.203,.074,white,0,a,18);
      });
      block(0,27.591,0,2.96,.207,2.96,shade);
      block(0,27.792,0,3.08,.195,3.08,alabaster);
      disk(0,0,27.885,.31,1.282,white,1.107);
      disk(0,0,28.195,.224,.801,patina,.72);
      post(0,0,1.04,27.58,2.6);
      // Victory, looking south. Deliberately separate wreath and fork
      // from her silhouette at a distance above the square.
      profiles([[28.41,.58,.398,0,-.07],[28.77,.48,.381,.023,-.11],[29.49,.36,.302,.08,-.04],
        [29.77,.303,.271,.036],[30.11,.253,.229],[30.5,.389,.291],[30.679,.361,.222],[30.784,.186,.161]],patina,56,.087);
      bust(0,31.027,0,.474,verdigris,patina,black);
      oval(0,31.146,-.047,.237,.207,.257,patina);
      oval(0,31.309,-.076,.059,.152,.235,bronze);
      for(const e of sides){
        const hand=e>0?[1.054,30.996,.217]:[-.746,30.349,.321];
        const elbow=e>0?[.76,30.518,.058]:[-.601,30.19,.053];
        beam([e*.33,30.566,0],elbow,.143,patina,.09);
        beam(elbow,hand,.1,patina,.062);
        oval(...hand,.081,.107,.071,verdigris);
        tube([[e*.312,30.595,-.145],[e*.462,30.095,-.338],[e*.508,29.607,-.408],[e*.402,29.38,-.374]],.099,patina);
      }
      hoop(1.106,31.347,.214,.325,.042,verdigris,0,-.23,24);
      around(17,a=>oval(1.106+.321*sin(a),31.354+.322*cos(a),.224,.039,.093,.046,patina,-a+.64,0,7));
      beam([-.606,28.423,.321],[-.836,31.987,.321],.035,bronze,.035);
      for(const e of sides)tube([[-.817,31.444,.321],[-.817+e*.189,31.553,.321],[-.832+e*.184,31.878,.321]],.026,bronze);
      beam([-.836,31.987,.321],[-.844,32.13,.321],.067,amber,.002);
      break;
    }
    case 'bayside-asawa':{
      // A continuous bronze panorama, modeled in high and low relief.
      // The tiny skyline and scenes are interpretations of the plaques.
      const ash='#4b4335',marsh='#887554',glint='#b99b73';
      disk(0,0,-.247,.468,2.47,shade,2.469,64);
      disk(0,0,.215,.716,2.12,ash,2.122,80);
      hoop(0,.261,0,2.14,.043,bronze,PI/2,0,72);
      hoop(0,.947,0,2.142,.049,marsh,PI/2,0,72);
      post(0,0,2.446,.962);
      disk(0,0,.94,.011,2.127,water,2.126,80);
      for(const r of [.48,.995,1.62])hoop(0,.949,0,r,.006,'#83b6b6',PI/2,0,52);
      around(41,(a,j)=>{
        frame(2.115*sin(a),2.115*cos(a),a);
        block(0,.604,.014,.318,.644,.047,j%2?bronze:'#69533b');
        for(let k=0;k<3;k++){
          const h=.24+.31*random(),x=(k-1)*.098;
          block(x,.32+h/2,.049,.09,h,.035,marsh);
          for(let i=0;i<3;i++)block(x,.37+i*h*.26,.071,.054,.022,.01,ash);
        }
        if(j%10===0){
          disk(0,.099,.43,.35,.101,glint,.096,12);
          oval(0,.099+.698,.099,.091,.102,.087,marsh,0,0,9);
          beam([0,.871,.099],[0,.932,.099],.02,glint);
          for(const e of sides)block(e*.123,.472,.108,.082,.184,.071,glint);
        }else if(j%8===1){
          beam([-.07,.322,.087],[.008,.916,.08],.081,glint,.005,4);
          block(.101,.552,.084,.06,.38,.062,bronze);
        }else if(j%4===2){
          block(0,.466,.11,.244,.16,.064,glint);
          block(0,.568,.113,.273,.032,.091,marsh);
          for(const e of sides){
            block(e*.064,.514,.149,.066,.058,.014,ash);
            oval(e*.068,.375,.136,.034,.034,.017,ash,0,0,8);
          }
        }
      });
      frame();
      around(12,a=>{
        const p=radial(a,.834,.96);
        const q=radial(a,.074,1.053);
        tube([p,radial(a,.612,1.225),radial(a,.316,1.265),q],.016,foam,false,5,8);
      });
      break;
    }
    case 'bayside-spire':{
      // Center log, then 6, 12 and 18 trunks inside a fifteen-foot root
      // circle. Vary the cut heights and bark ridges independently.
      const bark=['#3c3231','#47372f','#644e40','#574338','#352e2c','#705749'];
      for(let j=0;j<4;j++){
        around(Math.max(1,6*j),(a,i)=>{
          a+=j*.169;
          const p=radial(a,j*.642,0),r=.306+.06*random(),h=j?30.31-j*(1.55+2*random()):30.35;
          p[1]=Math.min(-.2,grade(p[0],p[2])-.1);
          const lean=.02+random()*.037;
          const log=(t,s=0,dr=0)=>{
            const u=1-t*.948,dis=(r+dr)*u;
            const v=(30.9-h*t)/30.9;
            return [p[0]*v+lean*sin(11*t+a)+dis*sin(s),p[1]*(1-t)+h*t,p[2]*v+lean*cos(10*t+a)+dis*cos(s)];
          };
          const color=bark[(i+2*j)%bark.length];
          grid(9,10,(u,v)=>log(v,tau*u,.038*sin(8*tau*u+.81*a+4*v)),color);
          face(path(9,u=>log(1,u*tau)),amber);
          if(j===3){
            for(const dt of [-.82,-.32,.31,.89]){
              const s=a+dt,t=.53+.39*random();
              grid(1,8,(u,v)=>log(t*v,s+.16*u+.1*sin(v*9),.037),random()<.6?'#302927':'#816759');
            }
            for(let k=0;k<3;k++){
              const t=.132+random()*.62;
              beam(log(t,a),add(log(t,a),radial(a,.126,.167)),.062,color,.038,6);
            }
          }
        });
      }
      post(0,0,2.23,7);
      post(0,0,1.66,15,7);
      post(0,0,1,22,15);
      post(0,0,.46,30.35,22);
      break;
    }
    case 'bayside-organ':{
      // Local east end of the breakwater. Leave the western side open
      // for pedestrians and the middle at grade between listening bays.
      const stones=[alabaster,grey,shade,'#baab99','#c8c3bf','#c6bbac'];
      const startAngle=2.24;
      for(let i=0;i<21;i++){
        const a=startAngle-i*.222;
        const d=5.63+.24*sin(i*2.42);
        frame(d*cos(a),d*sin(a),-a-PI/2);
        const h=grade(0,0),hi=h+.322+random()*.207;
        block(0,h-.073,-.19,1.44,.84,1.75,slate,.08*(random()-.5));
        block(0,hi-.091,0,1.36,.234,1.56,stones[i%6]);
        block(0,h+.598,-.633,1.353,.451,.506,stones[(i+2)%6]);
        contact(0,-.155,1.322,1.758,h+.821);
        for(let j=0;j<3;j++){
          const k=(random()-.5)*1.28,b=-1.29-random()*.58;
          block(k,h-.09,b,.68+random()*.35,.61+random()*.3,.72+random()*.27,stones[(i+j)%6],2*random(),.41*random(),.37);
        }
      }
      // Uprights and elbows turn inward, each with a recessed dark bore.
      for(let i=0;i<25;i++){
        const a=startAngle-.182*i-.052*sin(i*2.45),d=5.37+.35*sin(i*1.76);
        frame(d*cos(a),d*sin(a),-a-PI/2);
        const r=.078+.076*random(),h=grade(0,0),y=h+.79+.7*random(),turn=.3*sin(i);
        const metal=i%4?shade:alabaster;
        tube([[0,h-.24,0],[0,y-.298,0],[0,y-.074,.05],[turn*.54,y,.181],[turn,y,.347]],r,metal,false,10,10);
        const end=[turn,y,.347],lip=add(end,[turn*.35,0,.146]);
        beam(end,lip,r*1.28,metal,r*1.28,14);
        beam(lip,add(lip,[turn*.009,0,.004]),r*.922,black,r*.922,14);
        post(0,0,.151,y+.128);
      }
      for(const [a,b,w] of [[1.81,-1.09,1.42],[-1.66,-2.34,1.85],[2.11,2.26,1.288]]){
        frame(a,b,Math.atan2(-a,-b));
        const h=grade(0,0);
        for(const e of sides)block(e*w*.33,h+.11,0,.25,.562,.6,shade);
        block(0,h+.415,0,w,.163,.636,alabaster);
        contact(0,0,w,.64,h+.495);
      }
      break;
    }
    case 'bayside-venus':{
      // Steel ribbon sweeps through an offset hip, waist and shoulder.
      // Crest, trough and folded edges each have their own normals.
      frame(0,0,-.49);
      const levels=[
        [0,.88,.88,0,0],[1.4,1.19,1.08,.1,0],[4,2.23,1.74,.28,-.27],
        [7,3.43,2.48,.92,-.3],[10.6,4.27,3.18,1.12,-.26],[12.52,4.43,3.35,1,-.01],
        [14.7,3.37,2.714,.36,.26],[16.3,2.85,2.453,-.17,.31],[18.12,3.29,2.61,-.53,.16],
        [19.96,4.43,3.28,-.574,.12],[21.37,4.924,2.963,-.61,.028],[22.69,4.153,2.42,-.56,-.057],
        [23.61,1.96,1.73,-.61,.16],[24.27,1.561,1.641,-.57,.31],[25.39,1.754,1.926,-.677,.596],
        [26.73,1.86,2.09,-.895,.443],[27.44,1.667,1.785,-.975,.209],[28.04,.04,.032,-.989,.1]
      ];
      function ribbon(y,a,fold){
        y=Math.max(0,Math.min(28.04,y));
        const i=levels.findIndex(l=>l[0]>=y)||1;
        const low=levels[i-1],hi=levels[i];
        const [h,w,d,x,z]=mix(low,hi,(y-low[0])/(hi[0]-low[0]));
        const twist=.58*sin(y*.29+.67)+.27*cos(y*.58);
        const q=fold*(.82+.18*sin(2*a+h))*(1-.881*Math.max(0,(h-27.33)/.71));
        const u=(w+q)*sin(a),v=(d+q)*cos(a);
        return [x+u*cos(twist)+v*sin(twist),h,z+v*cos(twist)-u*sin(twist)];
      }
      const course=(u,v)=>ribbon(29.42*u-1.3+v*1.232,u*tau*23.4,.34*sin(PI*v)**.58);
      grid(23*31,6,course,shine);
      grid(23*31,1,(u,v)=>ribbon(29.42*u-1.3+1.232+v*.029,u*tau*23.4,-.015),slate);
      disk(0,0,-.16,.251,1.278,steel);
      post(0,0,1.382,2.69);
      for(const [y,r,d,x,z] of levels.slice(2,-1))post(x,z,Math.min(r,d),y+.96,y-1.4);
      break;
    }
    case 'bayside-brigade':{
      // 40 by 8 feet, three registers of panels. A combination of
      // incised lines and tonal silhouettes suggests the archival media.
      const bronzeFrame='#664938',rails='#715341';
      frame(0,0,.87);
      const span=12.192,dx=span/15,h=2.438,dy=(h-.13)/3;
      block(0,.011,0,span+.27,.247,.663,slate);
      contact(0,0,span+.27,.656,h);
      for(let k=0;k<16;k++)block(dx*(k-7.5),h/2,0,.049,h,.254,bronzeFrame);
      for(let k=0;k<4;k++)block(0,.108+k*dy,0,span,.042,.245,rails);
      for(let j=0;j<3;j++)for(let k=0;k<15;k++){
        const i=k+j*15;
        if(i===15)continue;
        const x=dx*(k-7),y=.108+dy*(j+.5);
        const colors=['#a89271','#d1bc99','#bdad91','#dac6a8','#ad9376','#dcc99c'];
        block(x,y,0,dx-.039,dy-.035,.122,colors[(k+3*j)%6]);
        for(const e of sides){
          if(i%5===0||i%5===3){
            const dx=-.098+.17*random();
            oval(x+dx,y+.083,.065*e,.144,.178,.012,bronze,0,0,10);
            oval(x+dx,y-.181,.065*e,.274,.126,.014,rails,0,0,11);
            for(const s of sides)block(x+dx+s*.058,y+.09,.078*e,.045,.013,.005,shade);
          }else{
            marks(x,y,.066*e,.577,.496,7,bronze);
          }
        }
      }
      break;
    }
    case 'bayside-portals':{
      frame(0,0,-.14);
      pedestal([[-.59,8.82,3.91,.79,shade],[.2,8.36,3.52,.15,alabaster],[.35,7.91,3.21,.12,shade]]);
      contact(0,0,8.67,3.62,.46);
      const marble='#dedbd0';
      for(const e of sides){
        block(3.51*e,1.74,-.97,.844,2.721,1.15,cream);
        block(3.51*e,3.87,-.97,.772,1.65,1.06,alabaster);
        contact(3.51*e,-.97,.84,1.13,4.72);
        for(let j=0;j<13;j++)block(3.51*e,.599+j*.153,-.395,.837,.01,.012,shade);
        for(const [x,z] of [[1.47,.871],[3.016,.871],[2.248,-.841]]){
          block(e*x,.562,z,.782,.209,.782,marble);
          disk(e*x,z,.661,.294,.377,marble,.31,24);
          disk(e*x,z,.947,3.376,.291,marble,.241,24);
          for(const [y,r] of [[.761,.362],[.929,.313],[4.276,.261],[4.388,.311]])hoop(e*x,y,z,r,.034,alabaster,PI/2,0,20);
          around(16,a=>beam([e*x+.29*sin(a),1,z+.29*cos(a)],[e*x+.24*sin(a),4.24,z+.24*cos(a)],.019,white,.016,5));
          block(e*x,4.441,z,.75,.179,.611,marble);
          for(const side of sides){
            hoop(e*x+side*.287,4.395,z+.31,.105,.035,white,0,0,15);
            oval(e*x+side*.287,4.395,z+.297,.062,.062,.035,shade,0,0,8);
          }
          block(e*x,4.579,z,.777,.106,.758,alabaster);
          post(e*x,z,.36,4.671,.4);
        }
      }
      pedestal([[4.631,7.93,3.38,.18,shade],[4.811,8.07,3.54,.104,marble],
        [4.915,7.97,3.52,.415,alabaster],[5.33,8.201,3.726,.153,marble],[5.483,8.312,3.84,.114,shade],
        [5.597,8.421,3.92,.097,alabaster],[5.694,8.126,3.704,.194,marble]]);
      for(const e of sides)for(let j=-22;j<=22;j++)block(j*.18,5.309,e*1.797,.104,.145,.118,white);
      contact(0,0,8.391,3.91,5.89,4.63);
      break;
    }
    case 'bayside-cross':{
      frame(0,0,.15);
      const stone='#858d82',shadow='#636d65',moist='#727e6d',rim='#9aa092';
      pedestal([[-.73,5.49,5.49,.983,grey],[.253,5.239,5.239,.299,rim],[.552,4.843,4.843,1.22,stone],[1.772,5.05,5.05,.255,rim],[2.027,4.792,4.792,.131,shadow],
        [2.158,3.41,3.41,.33,stone],[2.488,2.93,2.93,1.166,moist],[3.654,2.988,2.988,.213,rim]]);
      contact(0,0,5.485,5.485,2.16);
      contact(0,0,3.41,3.41,3.867);
      for(let j=0;j<14;j++){
        const y=3.867+j*.806,r=1.222-j*.037,t=.915-j*.022;
        block(0,y+.403,0,2*r,.806,2*t,[stone,moist,stone,rim][j%4]);
        block(0,y+.014,0,2*r+.026,.028,2*t+.027,shadow);
        if(j<4)for(const e of sides)marks(0,y+.38,e*(t+.002),1.99-.06*j,.599,4,shadow);
      }
      contact(0,0,2.39,1.81,15.168,3.867);
      const cy=15.801;
      block(0,cy,0,7.096,1.384,1.291,stone);
      block(0,17.919,0,1.47,2.973,1.254,stone);
      block(0,19.399,0,1.82,.218,1.426,rim);
      for(const e of sides){
        block(e*3.483,cy,0,.232,1.77,1.448,moist);
        for(const h of [cy-.614,cy+.614])block(e*2.11,h,0,2.667,.056,1.366,rim);
        if(e>0)for(let i=0;i<5;i++)block(0,16.685+i*.499,0,1.501,.017,1.295,shadow);
        beam([0,cy,e*.644],[0,cy,e*.739],.743,moist,.717,24);
        hoop(0,cy,e*.737,.622,.045,rim,0,0,28);
        around(8,a=>oval(.326*sin(a),cy+.326*cos(a),e*.742,.086,.202,.041,stone,-a,0,8));
      }
      around(32,(a,j)=>{
        const p=(d,z)=>[d*sin(a),cy+d*cos(a),z];
        plate([p(1.923,-.47),p(2.575,-.47),[2.575*sin(a+tau/32),cy+2.575*cos(a+tau/32),-.47],
          [1.923*sin(a+tau/32),cy+1.923*cos(a+tau/32),-.47]],[0,0,.94],j%2?stone:moist,shadow);
      });
      for(const e of sides)hoop(0,cy,.473*e,2.401,.062,rim,0,0,36);
      contact(0,0,7.144,1.423,16.721,14.899);
      break;
    }
    case 'bayside-gandhi':{
      frame(0,0,.94);
      const dark='#3e3c33',lit='#817259',cloth='#635843';
      pedestal([[-.13,3.024,3.024,.31,grey],[.18,2.43,2.43,.192,shade],[.372,1.819,1.819,1.057,'#b5ada2'],[1.429,1.865,1.865,.12,shade],[1.549,1.55,1.55,.051,dark]]);
      contact(0,0,3.02,3.02,.18);
      contact(0,0,1.84,1.84,1.6);
      block(0,.93,.922,.884,.557,.026,bronze);
      marks(0,.928,.939,.71,.37,8,lime);
      for(const e of sides){
        const y=1.664+(e<0 ? .062 : 0);
        const leg=[e*.124,2.208,e*.151+.076],heel=[e*.17,y+.02,e*.39];
        oval(e*.17,y,e*.39+.072,.092,.069,.204,cloth,0,e<0 ? .392 : 0);
        oval(e*.17,y-.046,e*.39+.068,.098,.03,.211,dark,0,e<0 ? .402 : 0);
        beam(heel,leg,.06,cloth,.087);
        oval(...mix(heel,leg,.649),.08,.184,.084,cloth,0,.26);
        beam(leg,[e*.1,2.776,-.063],.083,cloth,.133);
      }
      profiles([[2.091,.311,.39,0,.093],[2.48,.305,.312,0,-.01],[2.765,.321,.232,0,-.049],[2.961,.242,.19,0,-.007],
        [3.141,.232,.193,0,.037],[3.31,.297,.217,0,.107],[3.429,.178,.167,0,.127]],cloth,52,.081);
      // Shawl over the left shoulder and around the ribs.
      for(let i=0;i<5;i++){
        const y=3.408-i*.053;
        tube([[.242,y,-.068],[.287,y,.193],[.166,y-.197,.344],[-.09,y-.371,.213],[-.279,y-.419,.038]],.036,i%2?lit:cloth,false,7,10);
      }
      plate([[.226,3.388,-.086],[.371,3.245,-.064],[.389,2.463,-.269],[.17,2.362,-.431]],[.03,0,.033],cloth,lit);
      const hand=[-.449,2.989,.479];
      for(const [shoulder,elbow,palm] of [[[-.24,3.33,.105],[-.35,3.009,.215],hand],[[.217,3.317,.116],[.373,2.962,.112],[.333,2.621,.009]]]){
        beam(shoulder,elbow,.087,cloth,.061);
        oval(...elbow,.065,.083,.061,cloth);
        beam(elbow,palm,.069,cloth,.046);
        oval(...palm,.064,.089,.054,lit);
      }
      beam([-.509,1.604,.656],[-.427,3.438,.417],.021,bronze,.026);
      bust(0,3.6,.214,.372,lit,cloth,dark,.14);
      for(const e of sides){
        hoop(e*.055,3.597,.381,.049,.005,dark,0,0,20);
        beam([e*.102,3.602,.38],[e*.144,3.603,.22],.005,dark);
      }
      beam([-.011,3.601,.392],[.011,3.601,.392],.005,dark);
      oval(0,3.533,.379,.066,.022,.023,dark);
      post(0,0,.44,3.831,1.586);
      break;
    }
    case 'bayside-west':{
      // USGS CA_SanFrancisco_1_B23. The wall retains an uphill bank.
      // Take the finished floor from the visitor side, away from the crest.
      frame(0,0,0);
      const floor=Math.max(-.65,Math.min(.35,grade(-5.8,6.9)))+.025;
      const ash='#c1c2bf', light='#d8d8d1', seam='#93958f', letters='#999c9b';
      const stone='#d1d1c9', pale='#e1e1d9', shadow='#aaa99f', recess='#767974';
      // Tangent facets around the measured 20.755 m radius. Thin engraved
      // strokes are part of the mesh, with no generated names or textures.
      const R=20.755,start=-.206,step=.751/8,half=R*Math.tan(step/2);
      function streak(a,b,h,t,c,z=.313){
        face([[a,h,z],[b,h,z],[b,h+t,z],[a,h+t,z]],c);
      }
      function tablet(l,r,y,h,n){
        for(let j=0;j<n;j++){
          const d=(r-l)/4,top=y-h*(j+.5)/n;
          for(let u=0;u<4;u++){
            const x=l+d*u;
            streak(x,x+d*(.52+.41*random()),top,.011,letters);
          }
        }
      }
      function relief(y,s){
        // A low, spread-winged emblem above the dedication.
        for(const side of sides){
          for(let j=0;j<5;j++){
            const x=side*(.15+j*.071)*s, t=(.09+j*.04)*s;
            plate([[0,y,.324],[x*.83,y+t-.085*s,.336],[x,y+t,.335],
              [x*.93,y+t+.044*s,.331],[0,y+.058*s,.335]],[0,0,-.04],light,seam);
          }
          for(let j=0;j<4;j++){
            const x=side*(.1+j*.066)*s;
            oval(x,y-.128*s+.035*s*j,.338,.071*s,.031*s,.028,light,side*.32,0,6);
          }
        }
        oval(0,y,.35,.072*s,.144*s,.045,light,0,0,8);
        oval(-.034*s,y+.147*s,.354,.071*s,.048*s,.042,light,0,0,7);
      }
      for(let i=0;i<8;i++){
        const a=start+(i+.5)*step;
        frame(-20.065+R*cos(a),-2.404+R*sin(a),-PI/2-a);
        const low=Math.min(floor-.22,grade(-half,.27)-.09,grade(half,.27)-.09);
        const crest=floor+3.72;
        // Bevel the ends to meet the neighbouring stone on the radial joint.
        const panel=(u,v,y)=>[u*half*(1-v/R),y,v];
        const corners=y=>[panel(-1,-.30,y),panel(-1,.30,y),panel(1,.30,y),panel(1,-.30,y)];
        const top=corners(crest),bottom=corners(low);
        face(top,light);
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          face([bottom[j],bottom[k],top[k],top[j]],j===1?ash:'#b0b2af');
        }
        contact(0,0,2*half+.024,.614,crest);
        const w=half*(1-.30/R);
        streak(-w,-w+.014,floor,3.719,seam,.305);
        for(let j=1;j<=6;j++)streak(-w,w,floor+.598*j,.011,j===6?light:seam,.306);
        if(i===0){
          relief(floor+2.625,1.43);
          for(let j=0;j<9;j++){
            const a=j===0?.64:j===8?.41:.74;
            streak(-a,a,floor+1.998-.121*j,.024,letters);
          }
        }else{
          for(const s of sides){
            streak(.64*s-.034,.64*s+.034,floor+3.296,.013,seam);
            streak(.64*s-.007,.64*s+.007,floor+3.269,.067,seam);
          }
          streak(-.47,.47,floor+3.28,.036,letters);
          if(i===7){
            tablet(-.86,.86,floor+3.155,.38,8);
            relief(floor+2.36,.68);
            streak(-.47,.47,floor+1.757,.035,letters);
            tablet(-.86,.86,floor+1.68,.48,10);
            relief(floor+.756,.68);
          }else tablet(-.876,.876,floor+3.151,2.844,i===1?65:66);
        }
      }
      // Columbia stands free of the taller screen. Its granite returns
      // continue into the bank, leaving a narrow passage behind the plinth.
      frame(-5.82,8.6,-PI/2-.665);
      const high=floor+4.35;
      const backing=(a,b,w,d)=>{
        const low=Math.min(floor-.24,grade(a,b)-.12);
        block(a,(high+low)/2,b,w,high-low,d,ash);
        contact(a,b,w,d,high);
      };
      backing(0,-1.781,4.84,.656);
      for(const s of sides)backing(2.126*s,-2.544,.582,.89);
      for(let j=1;j<=7;j++)streak(-2.419,2.419,floor+j*.598,.012,seam,-1.448);
      const plinth=Math.min(floor-.16,grade(0,0)-.1);
      block(.047,(plinth+floor+1.214)/2,-.148,1.144,floor+1.214-plinth,1.28,ash);
      block(.047,floor+1.27,-.148,1.162,.112,1.296,light);
      block(.047,floor+1.395,-.148,1.022,.138,1.15,stone);
      contact(.047,-.148,1.162,1.296,floor+3.912);
      const foot=floor+1.464;
      const p=(x,y,z)=>[x,foot+y,z-.155];
      const round=(x,y,z,w,h,d,c,t=0,n=8)=>oval(...p(x,y,z),w,h,d,c,t,0,n);
      const run=(a,b,r,c,end=r,n=7)=>beam(p(...a),p(...b),r,c,end,n);
      const ridge=(row,r,c)=>tube(row.map(q=>p(...q)),r,c,false,5,8);
      const folds=(rows,c,n=20,k=0)=>profiles(rows.map(([h,w,d,x=0,z=0])=>[foot+h,w,d,x,z-.155]),c,n,k);
      // Narrow, almost architectural pleats. The left knee steps forward
      // under the mantle, and both sandals come out from the hem.
      folds([[.022,.276,.188,-.015,0],[.075,.3,.198,-.012,.012],[.272,.276,.183,-.006,.011],
        [.645,.282,.216,.013,.037],[.834,.284,.221,.013,.032],[1.126,.247,.194,-.006,.008],
        [1.45,.202,.158,-.018,0],[1.53,.237,.156,-.014,0]],stone,40,.036);
      for(const s of sides){
        const f=s>0?.106:.031;
        round(.164*s,.044,.136+f,.081,.052,.149,light);
        for(let j=0;j<4;j++)round(.16*s+.031*(j-1.5),.035,.253+f,.017,.024,.033,pale,0,6);
      }
      for(let j=-3;j<=3;j++){
        const a=j*.061;
        const z=.214-.78*a*a;
        ridge([[a-.029,.077,z-.013],[a-.018,.45,z+.003],[a,.773,z+.039],
          [.92*a-.012,1.134,z-.006],[.72*a-.019,1.51,z-.061]],.012,j%2?light:shadow);
      }
      // Folded shoulder cape and a long panel falling behind the lowered arm.
      folds([[.045,.125,.094,.293,-.226],[.24,.146,.119,.265,-.215],
        [.931,.116,.123,.249,-.165],[1.61,.086,.112,.264,-.073],[1.782,.078,.102,.251,-.043]],ash,15,.026);
      folds([[1.428,.232,.179,-.013],[1.467,.252,.184,-.014],[1.507,.244,.172,-.015],
        [1.67,.29,.189,-.016],[1.802,.337,.178,-.018],[1.921,.326,.145,-.022],
        [1.986,.112,.123,-.017]],light,24,.018);
      for(let j=0;j<3;j++)ridge([[-.21,1.939,.114],[-.105,1.859-.055*j,.17],
        [-.012,1.833-.057*j,.184],[.102,1.867-.05*j,.164],[.23,1.92,.107]],.01,j===1?stone:pale);
      for(const s of sides){
        run([s*.276,1.905,-.01],[s*.336,1.446,.009],.098,stone,.088,10);
        run([s*.336,1.446,.009],[s*.362,1.186,.11],.083,light,.054,9);
        for(let j=0;j<3;j++)ridge([[s*.241,1.824-j*.12,.126],[s*.313,1.774-j*.117,.11],
          [s*.392,1.688-j*.119,.032],[s*.306,1.682-j*.119,-.09]],.015,ash);
        round(.359*s,1.134,.127,.059,.092,.071,light);
        for(let j=-1;j<=2;j++)run([s*.368+.018*j,1.161,.172],[s*.345+.019*j,1.069,.18],.012,pale,.009,5);
      }
      // Upright round shield. A shallow radial relief and two narrow rims
      // remain readable from the north side of the terrace.
      const shield=(u,v,t)=>p(-.386+.464*u-.886*t,.561+v,-.035+.886*u+.464*t);
      const rim=(a,r,t)=>shield(r*sin(a),r*cos(a),t);
      for(let j=0;j<36;j++){
        const a=tau*j/36,b=tau*(j+1)/36;
        face([rim(a,.554,.022),rim(b,.554,.022),shield(0,0,.094)],j%2?stone:ash);
        face([rim(a,.554,-.054),rim(b,.554,-.054),rim(b,.554,.022),rim(a,.554,.022)],shadow);
        face([rim(b,.554,-.054),rim(a,.554,-.054),shield(0,0,-.045)],ash);
      }
      for(const r of [.505,.554])tube(path(32,u=>rim(u*tau,r,.027)),.012,pale,true,5,32);
      beam(shield(0,0,.081),shield(0,0,.124),.093,light,.078,13);
      // The branch is in her left hand, on the viewer's right.
      ridge([[.422,1.172,.083],[.34,1.08,.171],[.215,1.027,.222],[.055,.988,.235]],.012,ash);
      for(let j=0;j<6;j++){
        const a=.087+j*.052,h=.992+.015*j+.0018*j*j;
        round(a,h+(j%2?.02:-.02),.241-.0027*j*j,.051,.018,.026,j%2?pale:stone,j%2?.68:-.16,7);
      }
      // Small bird form beside the train at the viewer's right.
      round(.39,.23,-.31,.091,.201,.105,ash,-.24);
      round(.435,.394,-.264,.071,.064,.067,light);
      run([.426,.406,-.244],[.412,.384,-.153],.035,stone,.008);
      for(let j=0;j<4;j++)round(.396+j*.023,.18+.018*j,-.255,.017,.148,.045,stone,-.159,6);
      // Long neck, smooth cheek planes, level gaze and the rolled hair.
      folds([[1.927,.105,.097,-.014],[2.015,.082,.089,-.013],[2.136,.087,.091,-.014,.012]],stone,15);
      folds([[2.069,.043,.055,-.007,.084],[2.09,.079,.085,-.006,.061],
        [2.143,.107,.111,-.01,.037],[2.203,.12,.115,-.012,.028],
        [2.248,.118,.119,-.012,.026],[2.302,.112,.114,-.014,.021],[2.348,.081,.085,-.015,.014]],light,16);
      round(-.021,2.263,-.037,.148,.172,.141,ash,0,11);
      round(-.012,2.393,.018,.103,.054,.104,stone,0,10);
      for(const s of sides){
        round(s*.113-.017,2.186,-.028,.05,.099,.089,ash,.122*s);
        round(s*.101-.015,2.188,.036,.022,.044,.026,stone);
        round(.042*s-.01,2.209,.138,.027,.009,.008,recess,.05*s);
        round(.043*s-.01,2.226,.139,.042,.008,.011,stone,-.065*s);
        run([-.01,2.123,.153],[.029*s-.01,2.121,.145],.004,shadow,.002,5);
        for(let j=0;j<6;j++)round(.012*s-.014+s*.021*j,2.347-.0022*j*j,.116-.0026*j*j,
          .019,.048,.027,stone,s*.51,6);
      }
      run([-.01,2.234,.136],[-.011,2.164,.173],.011,light,.015);
      round(-.011,2.164,.161,.021,.011,.014,pale);
      round(-.009,2.112,.15,.027,.006,.007,pale);
      break;
    }
    case 'bayside-sun':{
      frame(0,0,-.32);
      const rose='#905242',tawny='#a36955';
      pedestal([[-.15,2.019,1.834,.268,slate],[.118,1.78,1.537,.126,tawny],[.244,1.643,1.464,.773,rose],
        [1.017,1.718,1.532,.082,tawny]]);
      marks(0,.621,.737,1.23,.414,5,cream);
      contact(0,0,1.99,1.826,1.101);
      profiles([[1.097,.623,.451],[1.454,.57,.434],[2.071,.528,.416],[3.347,.474,.397],
        [4.368,.593,.444],[4.642,.647,.424],[4.801,.542,.377],[4.911,.304,.263]],silver,36);
      for(const e of sides){
        tube([[e*.462,4.593,0],[e*.497,3.992,.063],[e*.427,3.811,.172],[e*.176,3.925,.349]],.164,silver,false,14,14);
        oval(e*.113,3.941,.434,.171,.089,.095,tawny,e*.239,0);
      }
      disk(0,0,4.841,.142,.302,steel,.283,32);
      bust(0,5.296,0,.724,tawny,rose,bronze);
      oval(0,5.174,.313,.127,.043,.032,bronze);
      for(let j=0;j<6;j++)oval(.058,4.742-j*.124,.406,.027,.024,.032,steel,0,0,8);
      post(0,0,.611,5.67,1.07);
      break;
    }
    case 'bayside-dragon':{
      const jade='#176455',glaze='#328162',tile='#255049',ochre='#cca747',warm='#ba5931',ash='#b3aca0';
      frame(0,0,.166);
      // Four stone piers, three unobstructed openings. The curvature
      // increases in both directions near each corner of the roofs.
      for(const e of sides)for(const [r,h,w] of [[4.46,6.97,.866],[7.862,4.29,.694]]){
        const x=e*r,g=grade(x,0)-.241;
        block(x,(h+g)/2,0,w,h-g,w*1.01,alabaster);
        block(x,g+.62,0,w+.204,1.304,w+.214,shade);
        for(const y of [g+1.204,h-.466,h-.244])block(x,y,0,w+.197,.151,w+.22,ash);
        block(x,h,0,w+.387,.369,w+.439,alabaster);
        contact(x,0,w+.209,w+.214,h);
      }
      function roof(a,y,half,depth,lift,count){
        block(a,y-.615,0,half*1.735,1.321,.614,alabaster);
        for(const k of [0,1])block(a,y-1.235+1.139*k,0,half*1.914,.151,.88,shade);
        block(a,y-.593,0,half*.844,.834,.746,'#253836');
        for(const s of sides)block(a,y-.594+.396*s,0,half*.87,.052,.797,ochre);
        for(const e of sides){
          const roofAt=(u,v)=>[a+u*half*(.811+.189*v),y+lift*(.11+.82*(1-v)**2+.28*(Math.abs(u)**7)*(1+v)),e*v*depth];
          grid(count,7,(u,v)=>roofAt(2*u-1,v),jade);
          grid(count,5,(u,v)=>addY(roofAt(2*u-1,v),-.131),tile);
          grid(count,1,(u,v)=>addY(roofAt(2*u-1,1),-.133*v),glaze);
          for(let k=0;k<=count;k++){
            const t=2*k/count-1;
            for(let j=0;j<4;j++)beam(roofAt(t,j/4),roofAt(t,(j+1)/4),.054,k%2?glaze:'#467959',.053,6);
            const tip=roofAt(t,1);
            beam(tip,add(tip,[0,-.028,e*.085]),.068,tile,.064,8);
            if(k%4===0){
              const q=a+t*half*.831;
              block(q,y-.136,e*.56,.243,.224,.481,shade);
              block(q,y+.027,e*.656,.367,.118,.643,alabaster);
            }
          }
          for(const sign of sides)tube([roofAt(sign,0),roofAt(sign,.52),roofAt(sign,.936),add(roofAt(sign,1),[.093*sign,.189,.039*e])],.085,tile,false,7,8);
        }
        tube(path(13,(_,j)=>[a+half*.83*(j/6-1),y+lift*(1+.295*(j/6-1)**8),0]),.095,glaze,false,8,18);
        contact(a,0,half*1.97,depth*2,y+1.48*lift,0,y-1.32);
      }
      roof(0,7.05,5.433,1.54,1.235,42);
      for(const e of sides){
        roof(e*6.16,4.506,2.53,1.169,.896,18);
        // A pair of serpentine dragons facing the central pearl.
        const back=path(23,(_,j)=>{
          const t=j/22;
          return [e*(4.18-3.584*t),8.739+.243*cos(t*tau*2.1)+.188*(1-t),.13*sin(t*tau)];
        });
        tube(back,.106,ochre,false,8,31);
        for(let j=0;j<21;j+=2)beam(back[j],add(back[j],[e*.088,.191,0]),.078,warm,.005,5);
        oval(e*.631,9.034,0,.274,.161,.154,ochre,e*.21);
        oval(e*.392,9.054,.02,.127,.087,.122,amber);
        for(const s of sides){
          beam([e*.739,9.088,s*.067],[e*.944,9.382,s*.172],.049,ochre,.006);
          oval(e*.568,9.078,s*.146,.036,.033,.027,black,0,0,8);
        }
        for(const j of [4,13,18]){
          const a=back[j],b=add(a,[.117*e,-.202,.143]);
          beam(a,b,.058,ochre,.045);beam(b,add(b,[-.186*e,-.152,-.045]),.047,ochre,.039);
        }
      }
      disk(0,0,8.26,.417,.074,glaze);
      oval(0,8.807,0,.179,.179,.179,warm);
      // South-facing inscription runs right to left, 天下為公.
      const lettering=[
        [[1,1,7,1],[0,3,8,3],[4,1,4,3,3,6,0,8],[4,3,5,6,8,8]],
        [[0,1,8,1],[4,1,4,8],[4,3,7,5]],
        [[1,0,2,1],[4,0,3,4,0,7],[1,1.6,5.8,1.6,5.3,3],[3,3,6.5,3,6.1,4.3],[3,4.3,7.3,4.3,6.8,7.8,5.9,8],
          [2,6,1.4,7.7],[3,5.8,3.2,7.5],[4,5.7,4.5,7],[5.2,5.7,5.8,6.8]],
        [[3,0,2,2,0,4],[5,0,6,2,8,4],[4,3,1,7,6.7,6.5],[5.4,5,7.5,8]]
      ];
      lettering.forEach((glyph,i)=>{
        for(const line of glyph){
          const pt=j=>[(1.5-i)*.945+(line[j]-4)*.078,6.756-line[j+1]*.075,.389];
          for(let j=2;j<line.length;j+=2)beam(pt(j-2),pt(j),.031,ochre,.029,6);
        }
      });
      for(const e of sides){
        const x=e*4.46,z=1.129,g=grade(x,z)-.091;
        block(x,g+.453,z,1.144,.971,1.261,ash);
        block(x,g+.969,z,1.211,.112,1.339,alabaster);
        contact(x,z,1.212,1.339,g+2.45);
        const stone='#bdb7aa';
        oval(x,g+1.455,z-.09,.379,.541,.422,stone);
        oval(x,g+1.986,z+.12,.398,.391,.364,alabaster);
        oval(x,g+1.887,z+.405,.246,.112,.147,stone);
        oval(x,g+1.96,z+.502,.094,.058,.071,shade);
        for(const s of sides){
          oval(x+s*.199,g+1.207,z-.111,.249,.219,.371,stone);
          const foot=[x+s*.186,g+1.105+(s===-e ? .229 : 0),z+.402];
          beam([x+s*.2,g+1.757,z+.071],foot,.13,alabaster,.102);
          oval(...foot,.144,.086,.177,stone);
          oval(x+s*.137,g+2.058,z+.456,.051,.037,.028,slate);
          oval(x+s*.258,g+2.274,z+.082,.116,.112,.068,shade);
        }
        around(12,a=>oval(x+.384*sin(a),g+1.984+.356*cos(a),z+.116,.091,.089,.079,stone,0,0,8));
        if(e<0)oval(x+.171,g+1.177,z+.388,.152,.152,.152,shade);
        else{
          oval(x-.134,g+1.15,z+.362,.209,.133,.119,shade);
          oval(x-.218,g+1.178,z+.484,.119,.112,.109,stone);
        }
      }
      break;
    }
    case 'bayside-rideout':{
      // Park survey's 50' pool surrounds the much smaller 173" bowl
      // measured by the Arts Commission. The carving is 60" high.
      const basin='#bcb7a9',puma='#918d82',dark='#6b6a60',snake='#78796a';
      lathe([[-.52,7.622],[.173,7.622],[.26,7.598],[.311,7.473],[.311,7.169],[.192,7.117],[.044,7.117]],basin,88);
      disk(0,0,.066,.121,7.178,water,7.178,88);
      hoop(0,.246,0,7.559,.047,alabaster,PI/2,0,80);
      for(let j=0;j<3;j++)hoop(0,.187,0,2.291+.23*j,.012,'#82b4bb',PI/2,0,66);
      lathe([[.172,.881],[.447,.785],[.564,.804],[.643,.729],[.833,.816],[1.04,1.529],[1.205,2.119],[1.318,2.197],[1.367,2.179],[1.367,2.036],[1.208,2.01]],shade,60);
      disk(0,0,1.237,.087,2.058,water,2.058,64);
      hoop(0,1.335,0,2.166,.044,cream,PI/2,0,56);
      around(28,(a,j)=>{
        const t=radial(a,2.195,1.329),r=.025+.013*(j%4);
        tube([t,radial(a,2.239,1.187),radial(a,2.264,.831),radial(a,2.282,.197)],r,'#9ecdd3',false,5,6);
        hoop(2.282*sin(a),.191,2.282*cos(a),.081+r,.009,foam,PI/2,0,11);
      });
      post(0,0,7.594,.3);
      post(0,0,2.186,1.368);
      post(0,0,.485,2.923);
      disk(0,0,1.323,.216,.397,puma,.323);
      oval(.004,1.738,0,.267,.289,.264,puma);
      oval(-.062,2.138,-.023,.183,.471,.195,puma,-.177,.025);
      oval(.035,2.427,.032,.213,.21,.229,puma);
      oval(.088,2.653,.117,.181,.164,.186,puma);
      for(const e of sides){
        oval(e*.147,1.731,.089,.124,.228,.183,puma,0,.216);
        oval(.087+e*.123,2.792,.077,.064,.086,.046,dark,e*.43);
        oval(.086+e*.088,2.68,.273,.036,.022,.015,dark,0,0,7);
        oval(.078+e*.053,2.594,.282,.082,.052,.071,shade);
        const paw=[-.119+e*.083,2.199+.093*e,.244];
        tube([[.041+e*.16,2.435,.029],[.117+e*.145,2.279,.13],paw],.075,puma,false,8,9);
        oval(...paw,.071,.071,.088,shade);
      }
      oval(.078,2.633,.336,.048,.024,.033,dark);
      tube([[.149,1.634,-.117],[.289,1.616,-.117],[.24,1.723,.173],[.054,1.657,.264],[-.269,1.58,.082]],.046,puma);
      tube(path(35,(_,i)=>{
        const t=i/34,a=t*tau*1.736;
        return [.269*sin(a),1.539+t*1.097,.259*cos(a)];
      }),.053,snake,false,8,40);
      oval(-.267,2.648,-.009,.068,.079,.056,snake);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x3d4244,shininess:44});
  const mesh=new T.Mesh(geometry,finish);
  // Shade reflective steel with a view-dependent approximation of the
  // surrounding walls and sky. No cube maps or off-screen scene passes.
  if(id==='bayside-venus'||id==='bayside-sun'){
    finish.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(diffuseColor.b>.49){
          vec3 ray=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
          float phase=ray.x*4.+ray.z*6.;
          float horizon=.08+.23*step(.32,sin(phase))+.16*step(.6,cos(phase*.6));
          vec3 wall=mix(vec3(.117,.157,.165),vec3(.61,.54,.46),smoothstep(-.19,.67,sin(phase*2.)));
          vec3 sky=mix(vec3(.888,.912,.97),vec3(.203,.459,.776),max(0.,ray.y));
          float bright=smoothstep(horizon-.052,horizon+.061,ray.y);
          outgoingLight=mix(outgoingLight,mix(wall,sky,bright),.76);
        }
        #include <opaque_fragment>
      `);
    };
  }else if(id==='bayside-birds'){
    // LEDs in the translucent books pulse locally. Updates cease as soon
    // as the parent cell leaves the view. No animation loop or timers.
    const clock={value:0};
    finish.onBeforeCompile=shader=>{
      shader.uniforms.flockTime=clock;
      shader.vertexShader='varying vec3 bookCentre;\n'+shader.vertexShader.replace(
        '#include <begin_vertex>','#include <begin_vertex>\nbookCentre=position;');
      shader.fragmentShader='uniform float flockTime; varying vec3 bookCentre;\n'+shader.fragmentShader.replace(
        '#include <opaque_fragment>',`
          if(diffuseColor.r>.64 && bookCentre.y>1.){
            float phase=flockTime*1.14+bookCentre.x*.89+bookCentre.z*.6;
            outgoingLight+=vec3(.68,.632,.545)*(.32+.52*pow(.5+.5*cos(phase),3.));
          }
          #include <opaque_fragment>
        `);
    };
    mesh.onBeforeRender=()=>{clock.value=performance.now()*.001};
  }

  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
