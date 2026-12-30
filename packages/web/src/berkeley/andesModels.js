import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Sculptural studies in World metres. See andesArt for artwork, artist,
// material and location sources. Relief and fine detail are interpretive.
// Each model remains local to its own loaded cell.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;

const white='#ecebe1',silver='#afc1cb',shine='#e0eeee',steel='#8493a1';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function andes({id,x,z,work},ground,{parent},store,offset){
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
  // Historic Boedo walk. Masonry courses and boundary rails follow
  // the sloping street independently, with each carving in local axes.
  function paseo(w,d,h,west,brick=true){
    frame(0,0,west?1.477:-1.664);
    const x=w*.5+.176,z=d*.5+.169;
    slab(0,0,w,d,h-.074,brick?'#78513f':grey);
    if(brick)for(let j=0;j<Math.floor((h-.072)/.083);j++){
      const y=.033+j*.083,n=Math.floor(w/.222);
      for(let k=0;k<n;k++)for(const e of sides){
        block((k-(n-1)/2)*w/n,y,e*d*.5,w/n-.009,.074,.014,j%3===k%2?'#a16147':'#8d523c');
      }
      for(const e of sides)block(e*w*.5,y,0,.013,.075,d-.016,j%2?'#9b6147':'#8d513c');
    }
    block(0,h-.042,0,w+.077,.084,d+.073,shade);
    block(0,h-.196,d*.5+.024,.317,.164,.021,bronze);
    marks(0,h-.194,d*.5+.038,.256,.118,5,cream);
    for(const e of sides){
      for(const q of sides){
        const p=x*e,r=z*q;
        disk(p,r,grade(p,r)-.101,.733,.021,graphite,.021,7);
        oval(p,grade(p,r)+.628,r,.037,.037,.037,black,0,0,7);
      }
      for(const k of [.086,.54]){
        beam([-x,k+grade(-x,z*e),z*e],[x,k+grade(x,z*e),z*e],.013,black,.013,6);
        beam([x*e,k+grade(x*e,-z),-z],[x*e,k+grade(x*e,z),z],.013,black,.013,6);
      }
      for(let j=-4;j<=4;j++)for(const [a,b] of [[x*j/5,z*e],[x*e,z*j/5]]){
        disk(a,b,grade(a,b)+.086,.459,.009,graphite,.009,5);
      }
    }
    contact(0,0,x*2,z*2,.634);
  }
  function limb(a,b,c,r,tint,hand=.43){
    beam(a,b,r,tint,r*.73);
    oval(...b,r*.81,r*.808,r*.81,tint,0,0,10);
    beam(b,mix(b,c,.32),r*.735,tint,r*.809);
    beam(mix(b,c,.316),c,r*.805,tint,r*hand);
    oval(...c,r*hand*1.23,r*hand*1.35,r*hand*1.21,tint,0,0,9);
  }
  function flag(x,y,z,w,h){
    for(let j=0;j<3;j++)grid(14,2,(u,v)=>[x+w*u,y-(j+v)*h/3-h*.24*u+.101*sin(7*u),z+.271*u*sin(7*u+.382*(j+v))],j===1?white:'#85bce2');
    oval(x+w*.5,y-h*.63-.039,z-.121,.109,.109,.035,gold);
  }
  function flight(x,y,z,s,t,ink){
    for(let i=0;i<11;i++){
      const k=i/10;
      const a=[x+.09*s*t*k,y+1.236*s*k,z-.14*k];
      const b=[x+(1.427-.849*k)*s*t,y+s*(.636+2.063*k),z-.321-.315*k];
      plate([a,[b[0]+.108*s*t,b[1]-.102*s,b[2]],b,addY(a,.254*s)],[0,0,.086*s],ink,slate);
      beam(addY(a,.114),b,.035*s,verdigris,.014*s);
    }
  }
  function facet([x,y,z],w,h,d,ink){
    const loop=[[x-w,y,z],[x,y,z+d],[x+w,y,z],[x,y,z-d]];
    for(let i=0;i<4;i++){
      const a=loop[i],b=loop[(i+1)%4];
      face([a,b,[x,y+h,z]],ink);face([b,a,[x,y-h,z]],ink);
    }
  }
  switch(id){
    // Parque de la Memoria. Envelopes in the park's collection records.
    case 'andes-1125852285':{
      // Transparency of the laminated glass suggested with open sections
      // and overlapping planes in the red roofs of three tumbling houses.
      frame(0,0,-.31);
      const red='#bc2930',light='#de5039',dark='#7f2223';
      for(const [x,y,theta] of [[-2.15,1.67,.685],[1.94,1.67,-.64],[-.05,4.15,-.242]]){
        const p=(u,h,v)=>[x+u*cos(theta)-h*sin(theta),y+h*cos(theta)+u*sin(theta),v];
        for(const e of sides){
          const z=1.355*e;
          plate([p(-1.119,.78,z),p(1.119,.78,z),p(0,1.925,z)],[0,0,-.034*e],e>0?red:dark,light);
          for(const h of [-1.186,.78])bar(p(-1.127,h,z),p(1.127,h,z),.081,.079,steel);
          for(const d of sides){
            bar(p(1.103*d,-1.215,z),p(1.103*d,.78,z),.093,.091,iron);
            bar(p(1.127*d,.78,z),p(0,1.925,z),.073,.085,silver);
            for(const h of [-1.15,.778])bar(p(1.077*d,h,0),p(1.077*d,h,z),.075,.075,steel);
          }
          face([p(e*1.111,.78,-1.346),p(e*1.111,.78,1.346),p(0,1.916,1.346),p(0,1.916,-1.346)],e<0?light:red);
          for(let j=-3;j<=3;j++)bar(p(1.099*e,-1.157,j*.341),p(1.099*e,.799,j*.341),.024,.026,silver);
          face([p(1.083*e,-1.146,-1.325),p(1.083*e,-1.146,1.325),p(1.083*e,.757,1.325),p(1.083*e,.757,-1.325)],e<0?'#99a4a9':'#818b90');
        }
        face([p(-1.09,-1.163,-1.311),p(-1.09,-1.163,1.311),p(1.09,-1.163,1.311),p(1.09,-1.163,-1.311)],slate);
        bar(p(0,1.935,-1.35),p(0,1.935,1.35),.074,.082,silver);
        contact(x,0,2.701,2.762,y+1.93,0,y<2?-Infinity:2.54);
      }
      break;
    }
    case 'andes-5346135809':{
      frame(0,0,-.2);
      for(let j=-5;j<=5;j++){
        block(0,.059,.274*j,3,.194,.229,j%2?bronze:'#956340');
        for(let k=-5;k<=5;k++){
          const x=k*.264,z=j*.274;
          disk(x,z,.157,.046,.044,iron,.044,7);
          beam([x,.19,z],[x+.045*sin(j*1.57+k),5.98+.019*cos(k-j),z+.048*cos(j+k*.461)],.015,
            [steel,shine,silver][(j+2*k+15)%3],.011,6);
        }
      }
      contact(0,0,2.681,2.795,6);
      break;
    }
    case 'andes-5346135810':{
      // Overscale mace with five tapering ranks of radial spikes.
      const dark='#633521';
      lathe([[-.26,.408],[.15,.411],[.32,.354],[3.75,.406],[3.89,.57],[4.48,.961],[5.42,1.065],
        [6.18,.95],[6.62,.672],[6.95,.321],[7.74,0]],rust,18);
      for(let j=0;j<5;j++){
        const y=4.025+j*.615,r=[.61,.956,1,.962,.789][j];
        around(9,(a,k)=>{
          a+=(j%2)*PI/9;
          const A=radial(a,r-.11,y),B=radial(a,r+.754+.069*cos(j),y+(j-1)*.192);
          beam(A,B,.248,(k+j)%2?dark:rust,.002,5);
          beam(A,add(A,radial(a,.115,.018)),.273,lightRust,.246,7);
        });
        hoop(0,y-.268,0,r-.068,.035,dark,PI/2,0,18);
      }
      for(let j=0;j<4;j++)hoop(0,.351+j*1.075,0,.39,.039,dark,PI/2,0,18);
      post(0,0,.435,3.87);post(0,0,1.852,7.74,3.813);
      break;
    }
    case 'andes-5346135812':{
      // A stylized two-tone portrait projected from the inspection eye
      // onto staggered posts. Keep each strip at its actual depth.
      const ink='#232525',pale='#e4e2db';
      function shadeAt(x,y){
        const u=x+.078*(y-1.9),v=y-2.24;
        const ellipse=(a,b,w,h)=>((u-a)/w)**2+((v-b)/h)**2<1;
        if(y<.98-.27*Math.abs(x)&&Math.abs(x)<1.42-y*.44)return Math.abs(x)>.308||y<.251;
        if(ellipse(.026,-1.131,.432,.409))return u>.045;
        if(!ellipse(-.032,.1,.912,1.398))return false;
        if(v>.746+.111*sin(6.72*u)+.209*cos(2.92*u)||Math.abs(u)>.708+.09*v)return true;
        const side=Math.sign(u);
        return ellipse(.363*side,.245-.124*u,.249,.066)||ellipse(.329*side,.093-.066*u,.174,.051)
          ||(u>.51+.291*v&&v<.25)||ellipse(.081,-.293,.15,.064)
          ||(Math.abs(u-.012)<.057&&v<.014&&v>-.32)||ellipse(.056,-.612,.278,.054)
          ||(v<-.972+.286*Math.abs(u));
      }
      for(let j=0;j<5;j++)for(let k=0;k<5;k++){
        const z=(j-2)*.588,x=((k-2)*5+j-2)*.119*(8-z)/8;
        block(x,2,z,.12,4,.12,pale);
        post(x,z,.069,4);
        let lo=-1;
        for(let l=0;l<=107;l++){
          const y=l*4/107,scale=8/(8-z-.061);
          const on=l<107&&shadeAt(x*scale,2.15+(y-2.15)*scale);
          if(on&&lo<0)lo=y;
          if(!on&&lo>=0){block(x,(y+lo)/2,z+.058,.12,y-lo,.012,ink);lo=-1}
        }
      }
      break;
    }
    case 'andes-5346135813':{
      // Letter openings are empty all the way through each block. Coalesce
      // solid runs to keep the number of quads down in the perforated steel.
      const font={P:[30,17,17,30,16,16,16],E:[31,16,16,30,16,16,31],N:[17,25,25,21,19,19,17],
        S:[15,16,16,14,1,1,30],A:[14,17,17,31,17,17,17],R:[30,17,17,30,20,18,17],U:[17,17,17,17,17,17,14],
        H:[17,17,17,31,17,17,17],C:[15,16,16,16,16,16,15],O:[14,17,17,17,17,17,14],V:[17,17,17,17,10,10,4],
        L:[16,16,16,16,16,16,31],I:[14,4,4,4,4,4,14],' ':[0,0,0,0,0,0,0]};
      frame(0,0,-.29);
      const lines=['PENSAR',' ES UN','HECHO ','REVOLU','CIONAR','  IO  '];
      for(const e of sides){
        const x=e*1.064;
        block(x,.884,0,2,1.992,.8,rust);
        block(x,5.868,0,2,.264,.8,rust);
        for(let j=0;j<6;j++)for(let k=0;k<8;k++){
          const chars=lines[j].slice(e===1?3:0,e===1?6:3);
          let start=0;
          for(let col=0;col<=21;col++){
            const i=col-2;
            const hole=i>=0&&i<18&&k<7&&i%6<5&&(font[chars[Math.floor(i/6)]][k]&(16>>(i%6)));
            if(hole||col===21){
              if(start<col)block(x-1+(start+col)/21,5.736-(j*8+k+.5)*.0804,0,2*(col-start)/21,.0804,.8,(j+k)%5?rust:'#94482c');
              start=col+1;
            }
          }
        }
        for(const d of sides)block(x+d*.973,3,0,.054,6,.811,corten);
        contact(x,0,2,.8,6);
      }
      break;
    }
    case 'andes-5346135814':{
      frame(0,0,-.35);
      for(const [x,h,w,z] of [[-1.684,3.186,1.42,.08],[-.05,3.885,1.404,-.243],[1.63,3.518,1.472,.295]]){
        const d=.178,top=h-.703,r=.339;
        for(const e of sides){
          block(x+e*(w-d)/2,top/2,z,d,top,.765,'#554b3d');
          block(x+e*(w-d)/2,top/2,z+.395,d,top,.046,patina);
        }
        block(x,.047,z,w,.259,.825,patina);
        block(x,top-d/2,z,w,d,.834,patina);
        beam([x,h-r,z-.361],[x,h-r,z+.361],r,patina,r,28);
        hoop(x,h-r,z+.364,r*.938,.02,verdigris);
        contact(x,z,w,.796,h);
      }
      break;
    }
    case 'andes-5346135815':{
      frame(0,0,.218);
      const stone='#d8d5c6';
      const path=[[-2.353,5.275],[-2.361,.751],[1.631,.732],[2.339,4.341],[1.089,6.826],[-.823,6.992]];
      for(let i=1;i<path.length;i++){
        const [a,b]=path[i-1],[c,d]=path[i];
        const p=[a,b,0],q=[c,d,0];
        const dx=c-a,dy=d-b,length=Math.hypot(dx,dy),t=Math.atan2(-dx,dy);
        block((a+c)/2,(b+d)/2,0,1.223,length+.53,1.298,stone,0,t);
        for(let j=0;j<38;j++){
          const v=mix(p,q,random()),offset=(random()-.5)*1.145;
          block(v[0]+offset*cos(t),v[1]+offset*sin(t),.653,.023+random()*.14,.025+random()*.095,.019,
            j%3?shade:alabaster,0,random()*2.4);
        }
      }
      slab(-.25,0,5.476,1.3,.246,shade);
      contact(-2.352,0,1.231,1.314,5.372);
      contact(1.831,0,1.43,1.316,5.27);
      contact(.37,0,3.463,1.311,7.618,0,5.769);
      break;
    }
    // Miguelete campus. Open spaces between pages, compass arms,
    // crossed tubes and individual letterforms are part of the silhouette.
    case 'andes-12015931361':{
      for(const [x,z,t,w,h,d] of [[-.748,.098,-.48,.798,1.352,.318],[.749,-.134,.587,.632,1.758,.464]]){
        frame(x,z,t);
        for(const e of sides){
          const leaf=(u,v,back=0)=>[e*u*w,h*v-.055+.083*sin(u*PI),.264*u+.158*sin(PI*u)-back];
          grid(14,3,leaf,white);
          grid(14,3,(u,v)=>leaf(u,v,d),shade);
          grid(14,1,(u,v)=>leaf(u,1,v*d),alabaster);
          grid(1,1,(u,v)=>leaf(1,v,u*d),alabaster);
          for(let j=0;j<6;j++){
            const y=(j+.5)/6;
            beam(leaf(y,0,.013),leaf(y,1,.013),.011,alabaster,.012,5);
            beam(leaf(1,0,y*d),leaf(1,1,y*d),.007,shade,.008,4);
          }
          contact(e*w*.5,.16,w,d+.056,h,-e*.35);
        }
        disk(0,-.131,-.091,h+.09,.139,alabaster,.142,18);
      }
      break;
    }
    case 'andes-12015931362':{
      frame(0,0,.273);
      const pivot=[0,5.422,0];
      for(const e of sides){
        const q=[e*1.936,.669,e*.061];
        plate([[e*2.389,.293,-.163],[e*1.672,.293,-.163],[e*.049,5.226,-.163],[e*.456,5.522,-.163]],[0,0,.341],rust,corten);
        bar(q,[0,5.422,e*.121],.186,.136,lightRust);
        beam([e*2.064,-.143,0],q,.104,iron,.203,8);
        slab(e*2.059,0,.632,.694,.09);
        post(e*1.915,0,.396,1.165);
        post(e*1.42,0,.369,2.72,.957);
        post(e*.623,0,.779,5.438,2.701);
      }
      for(const [r,d,color] of [[.692,.318,rust],[.423,.372,corten],[.264,.418,lightRust],[.114,.444,iron]])
        beam([0,pivot[1],-d],[0,pivot[1],d],r,color,r,32);
      beam([-1.444,3.104,0],[1.449,3.104,0],.076,corten);
      for(let j=-23;j<=23;j++)disk(j*.056,0,3.03,.148,.025,rust,.027,6);
      disk(0,0,2.878,.461,.149,lightRust,.148,12);
      block(0,6.126,0,.311,.742,.279,corten);
      break;
    }
    case 'andes-12015931363':{
      frame(0,0,-.37);
      slab(0,0,1.118,1.173,.192,grey);
      hoop(0,2.206,0,2.021,.117,silver,0,0,76);
      hoop(0,2.206,.076,2.074,.039,shine,0,0,76);
      beam([0,.176,0],[0,4.228,0],.052,steel);
      for(const e of sides){
        const sail=(u,v)=>[e*1.823*sin(v*PI)*u,2.209+3.79*(v-.5),e*(.63*sin(PI*u+.26)*sin(PI*v)+.276*u*(2*v-1))];
        grid(11,23,sail,e<0?steel:shine);
        tube(path(18,(_,j)=>sail(1,j/17)),.041,silver);
        for(const h of [.369,4.061])disk(0,0,h,.138,.117,iron);
      }
      contact(0,0,4.211,.718,4.331,.007);
      break;
    }
    case 'andes-12015931364':{
      frame(0,0,.216);
      const strands=[
        [[-1.524,0,-.373],[-1.445,3.453,-.444],[-.342,4.128,.123],[1.289,3.027,.373],[1.417,.913,.364],[.758,.619,-.166],[-.55,2.326,-.407]],
        [[-.931,0,.36],[-1.21,1.889,.379],[.528,3.747,-.214],[1.243,3.954,-.258],[1.236,1.936,-.533],[-.693,.82,-.156],[-1.406,1.417,.667]],
        [[.832,0,.246],[.603,.724,.212],[-.686,3.847,.795],[-1.38,4.127,.111],[-1.27,2.786,-.578],[.386,1.884,.636],[1.758,2.461,.323]]
      ];
      for(const [j,curve] of strands.entries()){
        tube(curve,.062,j===1?steel:shine,false,9,44);
        const [a,,b]=curve[0];
        slab(a,b,.419,.399,.125,steel);
        post(a,b,.208,3.37);
        oval(...curve.at(-1),.063,.063,.063,slate,0,0,9);
      }
      contact(0,0,3.303,1.124,4.192,0,.736);
      break;
    }
    case 'andes-12015931365':{
      frame(0,0,.25);
      const surface=(u,v,face)=>{
        const a=u*tau,x=sin(a),y=cos(a),t=.152+.086*y,R=1-t*v;
        return [R*x,1.075-R*y,.09*sin(2*a)+t*face*.48];
      };
      for(const side of sides){
        grid(72,3,(u,v)=>surface(u,v,side),graphite);
        grid(72,2,(u,v)=>surface(u,side>0?1:0,v*2-1),side>0?edge:black);
      }
      slab(0,0,.79,.535,.092,slate);
      contact(0,0,2,.38644,2.075);
      break;
    }
    case 'andes-12015931366':{
      disk(0,0,-.37,.481,5.479,shade);
      disk(0,0,.101,.081,5.402,alabaster);
      disk(0,0,.18,23.715,.242,silver,.061);
      oval(0,23.945,0,.105,.104,.105,gold);
      around(8,(a,i)=>{
        const curve=path(23,(_,j)=>{
          const u=j/22,angle=a+.478*sin(3*PI*u)+u*2.63;
          const r=.285+(4.31+.411*cos(3*a))*(1-u)**2*(.67+.29*cos(3*PI*u+a))+.54*sin(PI*u);
          return radial(angle,r,.17+(12.19+.763*sin(a))*u);
        });
        tube(curve,.081,i%2?steel:iron,false,8,40);
        post(curve[0][0],curve[0][2],.23,2.279);
      });
      post(0,0,.353,24);
      for(let i=0;i<3;i++)grid(16,2,(u,v)=>[.063+4.64*u,23.48-.81*(i+v)-.415*u+.122*sin(8*u),u*.481*sin(9*u+.33*(i+v))],i===1?white:'#6bafd7');
      const z=.24*sin(5);
      oval(2.375,22.055,z,.187,.184,.032,gold);
      break;
    }
    case 'andes-12015931367':{
      frame(0,0,.368);
      // Glass tesserae wrap the folded surfaces. Color changes follow
      // each face and small chips in the mosaic pick up the sun.
      const blue='#194e8d',deep='#153469',tile='#2f73b2';
      const strike=[[-.46,-.09],[.513,-.09],[.56,1.39],[1.348,2.341],[.521,2.143],[.86,3.481],[1.63,4.604],
        [.53,4.253],[.38,5.341],[-.112,5.501],[-.292,4.322],[-1.452,4.995],[-.885,3.438],[-1.038,2.109],[-.292,2.756]];
      const g=new T.Shape(strike.map(([x,y])=>new T.Vector2(x,y)));
      const shell=new T.ExtrudeGeometry(g,{depth:.518,bevelEnabled:true,bevelThickness:.019,bevelSize:.013,bevelSegments:1});
      shape(shell.translate(0,0,-.259),blue);
      const inside=(u,v)=>{
        let hit=false;
        for(let i=0,j=strike.length-1;i<strike.length;j=i++){
          const [x,y]=strike[i],[a,b]=strike[j];
          if((v>y)!==(v>b)&&u<(a-x)*(v-y)/(b-y)+x)hit=!hit;
        }
        return hit;
      };
      for(let i=0;i<1053;i++){
        const x=Math.floor(random()*38)*.081-1.426,y=Math.floor(random()*66)*.081+.056;
        if(inside(x,y))for(const e of sides){
          const z=e*.28;
          face([[x-.03,y-.03,z],[x+.03,y-.03,z],[x+.03,y+.03,z],[x-.03,y+.03,z]],i%2?tile:deep);
        }
      }
      contact(0,0,1.081,.58,5.51);
      contact(0,0,2.27,.565,4.94,0,1.735);
      break;
    }
    case 'andes-12015931368':{
      frame(0,0,PI/2);
      const stone='#9a8170';
      profiles([[1.14,.385,.32],[1.59,.63,.494],[2.48,.529,.45,-.065],[2.955,.773,.328],[3.29,.244,.175]],
        stone,15,.067);
      for(const e of sides){
        const a=[.891*e,-.194,.075];
        beam(a,[.211*e,1.736,0],.072,stone,.391,8);
        post(.74*e,0,.279,1.5);
        oval(.497*e,2.874,0,.294,.294,.316,stone);
        const elbow=[e*1.537,e>0?3.492:3.094,-.049],hand=e<0?[-2.739,3.333,.17]:[1.673,4.655,.226];
        beam([e*.474,2.901,0],elbow,.251,stone,.176,8);
        beam(elbow,hand,.188,stone,.038,8);
        for(let i=0;i<3;i++)beam(mix(elbow,hand,.806),add(hand,[e*.089*i,.094*i,.032*i]),.052,stone,.012,6);
      }
      oval(0,3.487,.013,.247,.388,.251,stone,-.221);
      oval(-.069,3.528,.23,.046,.139,.067,bronze);
      contact(0,0,1.36,.798,3.9,0,1.146);
      contact(-.43,0,4.06,.467,3.284,0,2.673);
      break;
    }
    case 'andes-12015992669':{
      frame(0,0,.55);
      // Eight-metre field of independently leaning steel reeds.
      for(const e of sides)slab(0,e*.932,3.61,.32,.234,grey);
      for(let i=0;i<14;i++){
        const x=(i-6.5)*.245;
        block(x,.261,0,.162,.101,2.556,slate);
        for(let j=0;j<17;j++){
          const z=(j-8)*.139,t=sin(z*3.3+x*1.13);
          const tip=[x+.143*t,7.77+.218*cos(x*1.95+z),z+.196*cos(1.63*x-z)];
          beam([x,.311,z],tip,.014,i%3?steel:silver,.009,5);
        }
      }
      contact(0,0,3.38,2.491,7.99);
      break;
    }
    case 'andes-12015992670':{
      const strokes=['6082 8200 2343','0060 0030 3041 4162 6233 3364 6465 6536 3606','6000 0006 0666','0006 0040 4062 6264 6446 4606',
        '6000 0006 0363 0666','6000 0006 0353','6000 0006 0666 6663 6333','0006 6066 0363','0060 3036 0666','0060 6065 6556 5616 1605',
        '0006 0360 0366','0006 0666','0600 0034 3460 6066','0600 0066 6660','0060 6066 6606 0600','0600 0060 6063 6303','0060 6066 6606 0600 3366',
        '0600 0060 6063 6303 3366','6000 0003 0363 6366 6606','0060 3036','0006 0666 6660','0036 3660','0006 0633 3366 6660','0066 0660','0033 6033 3336','0060 6006 0666'];
      slab(0,0,3.143,2.976,.133,shade);
      for(let i=0;i<26;i++){
        const a=i*tau/9+Math.floor(i/9)*.285;
        frame(1.256*sin(a),1.256*cos(a),a);
        const y=.636+Math.floor(i/9)*.879,tilt=.486*sin(i*3.77);
        for(const seg of (i===0?'0630 3066 1454':strokes[i]).split(' ')){
          const f=k=>{
            const u=(+seg[k]-3)*.123,v=(3-seg[k+1])*.136;
            return [u*cos(tilt)-v*sin(tilt),y+v*cos(tilt)+u*sin(tilt),.031*cos(a)];
          };
          bar(f(0),f(2),.108,.193,[rust,corten,lightRust][i%3]);
        }
      }
      frame();
      post(0,0,1.647,2.992);
      break;
    }
    case 'andes-10817743566':{
      frame(0,0,.42);
      const wire='#855035',copper='#b77745';
      // Woven metal instead of a solid equestrian silhouette.
      const neck=[[0,.64,.631,-.12],[.766,.68,.762,-.187],[1.74,.435,.594,-.257],[2.613,.311,.493,-.212],[3.408,.327,.383,.078]];
      const loop=(row,a)=>[row[1]*sin(a),row[0],row[3]+row[2]*cos(a)];
      for(let i=0;i<4;i++)for(let k=0;k<5;k++){
        const r=mix(neck[i],neck[i+1],k/5);
        tube(path(14,a=>loop(r,a*tau)),.019,wire,true,4,14);
      }
      around(19,a=>tube(neck.map((p,j)=>loop(p,a+.129*j)),.022,copper,false,4,11));
      const nose=(u,v)=>[.191*sin(u)*(.89+.714*v),2.596+v*.788+.193*cos(u),1.147-v*1.013+.13*cos(u)];
      for(let j=0;j<10;j++)tube(path(13,u=>nose(u*tau,j/9)),.022,wire,true,5,13);
      around(14,a=>beam(nose(a,0),nose(a,1),.022,copper,.017,4));
      for(const e of sides){
        oval(e*.285,3.214,.417,.067,.073,.065,bronze);
        tube([[.226*e,3.371,.168],[.294*e,3.998,-.063],[.09*e,3.467,.061]],.041,wire);
        for(let j=0;j<5;j++)tube([[.093*e,3.369,-.144],[.102*e,3.206,-.762-j*.06],[.11*e,1.129,-1.193]],.025,wire,false,4,9);
        const feather=(u,v)=>[e*(.381+u*(1.349+.72*v)),.985+.373*v+u*(.813+1.369*v)+.41*sin(u*PI),-.195+.3*sin(PI*u)-.88*u*v+.1*v];
        for(let k=0;k<19;k++)tube(path(9,(_,j)=>feather(j/8,k/18)),.02,k%2?wire:copper,false,4,10);
        for(let j=0;j<13;j++)beam(feather(j/12,0),feather(j/12,1),.014,copper,.016,4);
      }
      post(0,-.129,.744,3.49);
      contact(0,-.479,3.829,.6,2.6,0,1.376);
      break;
    }
    // Paseo de las Esculturas, Avenida Boedo.
    case 'andes-4429821620':{
      paseo(1.238,.8,.438,false,false);
      const plane=(p,depth,shade)=>plate(p.map(([a,b])=>[a,b+.438,-depth*.5]),[0,0,depth],shade,black);
      plane([[-.549,0],[.143,0],[-.171,1.345],[-.562,.83]],.514,'#424547');
      plane([[.118,.044],[.596,.671],[.352,.98],[-.312,.573]],.473,'#585b59');
      plane([[-.211,.838],[.486,.533],[.571,1.377],[.131,1.69]],.344,graphite);
      plate([[-.458,.745,.301],[.505,1.168,.306],[.492,1.301,.211],[-.532,1.03,.211]],[0,0,-.05],slate,graphite);
      contact(0,0,1.11,.55,2.129);
      break;
    }
    case 'andes-4429983980':{
      frame(0,0,-1.643);
      disk(0,0,-.212,.379,.637,grey);
      disk(0,0,.167,.126,.541,shade,.432);
      function twist(u,v,back){
        const a=v*4.341-.894,w=u*(.383-.177*sin(v*PI)),t=back*(.19-.107*v+.021*cos(4*u));
        return [w*cos(a)+t*sin(a),.293+1.65*v-.211*v**6*(1-u)/2,t*cos(a)-w*sin(a)];
      }
      for(const e of sides){
        grid(8,26,(u,v)=>twist(2*u-1,v,e),e<0?graphite:slate);
        grid(2,26,(u,v)=>twist(e,v,2*u-1),edge);
      }
      grid(8,2,(u,v)=>twist(2*u-1,1,2*v-1),grey);
      for(const e of sides)tube(path(19,(_,i)=>twist(e,i/18,1)),.017,iron);
      post(0,0,.535,1.932);
      break;
    }
    case 'andes-4429989003':{
      paseo(1.75,.68,.398,false,false);
      // The perimeter box ends at the post axes. Include the four projecting finials.
      for(const a of [-1.051,1.051])for(const b of [-.509,.509]){
        const y=grade(a,b);
        post(a,b,.037,y+.665,y+.591);
      }
      // Seat the plaque against the unbrickfaced plinth.
      block(0,.202,.347,.309,.156,.018,bronze);
      const hide='#a69c8d',joint='#8a8071';
      profiles([[.391,.652,.259],[.622,.742,.32],[.919,.593,.298,-.071],[1.134,.382,.233,-.246]],
        hide,14,.067);
      oval(.507,.851,.012,.26,.307,.216,hide,-.442);
      oval(.52,.843,.121,.213,.132,.197,joint,-.38);
      for(const e of sides){
        oval(-.46,.734,.136*e,.309,.261,.158,joint,-.65);
        oval(.314,.613,.224*e,.129,.234,.129,hide,.151);
        oval(.425,1.114,.134*e,.071,.099,.062,shade,.3);
      }
      tube([[-.643,.687,-.176],[-.782,.979,-.103],[-.66,1.239,.027],[-.445,1.254,.108]],.089,joint);
      contact(0,0,1.61,.676,1.344);
      break;
    }
    case 'andes-4429992167':{
      paseo(.989,.738,.803,true);
      const stone='#cbc2ae';
      const outside=[[-.427,.801],[.413,.801],[.381,1.867],[-.218,1.996],[-.456,1.629]];
      const hole=[[-.171,1.105],[.224,1.17],[.076,1.475],[-.05,1.694],[-.102,1.54]];
      for(let i=0;i<5;i++){
        const j=(i+1)%5;
        plate([[...outside[i],-.277],[...outside[j],-.26],[...hole[j],-.246],[...hole[i],-.245]],
          [0,0,.53],i%2?stone:alabaster,shade);
      }
      face([[.413,.802,.284],[.381,1.867,.278],[.224,1.17,.302]],lime);
      contact(0,0,.851,.529,1.996);
      break;
    }
    case 'andes-4429992168':{
      paseo(1.024,.698,.544,true,false);
      const tint='#647468',dark='#435747';
      profiles([[.544,.416,.193],[.921,.302,.162],[1.242,.329,.133]],tint,10);
      for(const e of sides){
        const top=e>0?2.243:2.015;
        plate([[.045*e,1.211,-.11],[.326*e,1.119,-.111],[.358*e,top,-.097],[.177*e,top-.113,-.115]],[0,0,.246],tint,dark);
        for(let j=0;j<4;j++)beam([e*(.088+.05*j),.742,.17],[e*(.176+.041*j),top-.15,.139],.015,j%2?dark:verdigris,.009,5);
      }
      contact(0,0,.786,.347,2.251);
      break;
    }
    case 'andes-4429998669':{
      paseo(.931,.864,.737,false,false);
      const granite='#bcb4a1';
      for(const [x,y,z,w,h,d,t] of [[-.117,.932,.023,.332,.224,.311,-.41],[.179,1.091,.106,.256,.276,.218,.232],
        [-.15,1.194,-.125,.274,.395,.182,-.56],[.117,1.467,-.08,.281,.268,.29,.92],[-.057,1.408,.181,.145,.229,.161,.743]])
        oval(x,y,z,w,h,d,granite,t,-t*.32);
      tube([[-.383,.889,.166],[-.298,1.239,.21],[-.162,1.44,.112],[.006,1.604,.096]],.063,shade);
      contact(0,0,.83,.71,1.759);
      break;
    }
    case 'andes-4429998670':{
      paseo(.972,.719,.513,true);
      const stone='#967d69',light='#b19a84',dark='#695448';
      profiles([[.515,.385,.311],[.728,.423,.312],[1.031,.348,.286],[1.261,.334,.203],[1.345,.197,.164]],stone,26,.025);
      bust(0,1.434,.073,.362,light,stone,dark);
      for(const e of sides){
        tube([[e*.204,1.256,.013],[.327*e,1.023,.104],[-.143*e,1.076+.063*e,.268]],.095,light);
        oval(e*.144,1.077-.061*e,.269,.104,.064,.071,stone);
        oval(e*.185,1.309,.037,.056,.198,.082,dark);
      }
      disk(0,.063,1.526,.05,.323,stone,.312);
      disk(0,.063,1.575,.136,.19,dark,.157);
      post(0,0,.427,1.712);
      break;
    }
    case 'andes-4430022795':{
      paseo(1.172,.881,.689,true);
      const amber='#a47043',clay='#865439',brown='#563c2c';
      profiles([[.691,.421,.264], [.932,.271,.214,-.14],[1.221,.187,.206,-.092],[1.55,.236,.232,.162],
        [1.818,.253,.169,.21],[1.992,.119,.11,.348]],clay,14,.07);
      tube([[.313,.778,.019],[.114,1.028,.15],[-.227,1.379,.019],[-.245,1.648,-.146],[-.083,1.771,-.089]],.171,amber);
      tube([[-.399,1.552,-.061],[-.194,1.649,.254],[.155,1.631,.235],[.365,1.42,.143]],.067,brown);
      oval(-.144,1.811,-.079,.117,.154,.151,bronze,-.301);
      oval(.296,1.95,.012,.148,.165,.093,bronze,-.537);
      contact(0,0,.93,.602,2.12);
      break;
    }
    case 'andes-4430027823':{
      paseo(.989,.874,.702,false);
      const limestone='#ad9f8b';
      tube([[-.334,.797,.031],[-.353,1.261,.068],[-.125,1.615,.067],[.258,1.557,-.087],[.238,1.241,-.149],[-.091,1.04,.019]],.137,limestone,true,9,30);
      tube([[.276,.755,.045],[.362,1.082,.148],[-.134,1.34,.137],[-.252,1.649,-.051],[.023,1.733,-.116]],.112,shade,false,10,24);
      oval(.076,.769,.071,.391,.105,.249,limestone);
      contact(0,0,.934,.645,1.869);
      break;
    }
    case 'andes-4430032696':{
      paseo(1.089,.788,.717,true,false);
      grid(54,17,(u,v)=>{
        const a=u*tau,t=a+v*1.097,fold=.075*sin(8*a+.6*v)+.026*cos(14*a-.773*v);
        const r=.194+.212*(1-v)**2+fold*(1-.64*v);
        return [.171*(v-.41)+r*cos(t),.709+1.046*v+.116*(1-v)**3*(sin(a)+1),r*.685*sin(t)];
      },'#ad8c6c');
      oval(.108,1.691,0,.199,.073,.138,'#b0967b');
      block(-.089,.79,0,.312,.16,.339,shade);
      contact(0,0,.878,.577,1.761);
      break;
    }
    // Wider city walks.
    case 'andes-667537028':{
      const rot=2.316,red='#994f43',step=.061;
      for(let j=-12;j<=12;j++){
        const a=j*step,r=18.1,u=r*sin(a),v=r*(1-cos(a))-2.08;
        frame(u*cos(rot)+v*sin(rot),v*cos(rot)-u*sin(rot),rot-a);
        block(0,.19,0,1.165,.723,1.178,red);
        block(0,1.584,0,1.137,2.536,.62,red);
        block(0,1.547,.328,1.033,1.755,.085,'#302c2c');
        block(0,2.818,0,1.142,.137,.744,'#ae6a57');
        for(let k=0;k<26;k++){
          const L=.463+random()*.359;
          face([[-.411,2.313-k*.061,.374],[-.411+L,2.313-k*.061,.374],[-.411+L,2.296-k*.061,.374],[-.411,2.296-k*.061,.374]],shade);
        }
        block(0,2.652,.321,.813,.069,.011,bronze);
        contact(0,0,1.134,1.127,2.878);
      }
      frame(0,0,rot);
      disk(0,-1.776,2.82,.636,.271,shade,.282);
      disk(0,-1.776,3.456,.109,.366,bronze,.388);
      for(const e of sides)oval(.081*e,3.736,-1.776,.074,.215,.092,gold,.31*e);
      break;
    }
    case 'andes-1957798546':{
      frame(0,0,-.727);
      const dark='#43382d',skin='#675139',lit='#837055';
      slab(0,0,1.447,1.472,1.346,grey);
      block(0,1.381,0,1.517,.109,1.568,shade);
      profiles([[1.436,.532,.602,0,-.045],[1.564,.491,.559,0,-.058],[1.825,.492,.391,0,-.171],[2.048,.376,.304,0,-.226]],dark,14,.197);
      oval(0,2.068,-.191,.318,.22,.306,skin);
      for(const e of sides){
        const knee=[e*.262,2.15,e<0 ? .379:.432],ankle=[e*.244,1.62,e<0 ? .317:.514];
        limb([e*.147,2.057,-.181],knee,ankle,.181,skin,.388);
        oval(e*.248,1.577,ankle[2]+.079,.092,.068,.168,skin);
        oval(e*.211,2.544,.084,.138,.197,.171,skin,0,.481);
      }
      profiles([[2.017,.179,.224,0,-.122],[2.247,.214,.213,0,-.069],[2.496,.314,.224,0,.028],[2.745,.332,.191,0,.124],[2.848,.141,.117,0,.174]],skin);
      limb([-.286,2.672,.104],[.171,2.199,.337],[.03,2.711,.536],.117,skin,.55);
      limb([.312,2.696,.127],[.464,2.369,.297],[-.166,2.242,.415],.114,skin,.56);
      oval(.014,2.739,.522,.096,.073,.076,lit);
      bust(-.017,2.96,.346,.399,skin,lit,dark,.382);
      oval(-.019,3.05,.302,.172,.193,.206,dark,0,.57);
      for(let j=0;j<13;j++)oval(.136*cos(j),3.124+.036*sin(j*1.44),.319+.139*sin(j),.066,.062,.073,dark,0,0,8);
      contact(0,0,1.221,1.318,3.26);
      break;
    }
    case 'andes-2831272224':{
      frame(0,0,.26);
      // Rocinante breaks through the white, irregular La Mancha ground.
      profiles([[-.237,2.737,1.844],[.739,2.393,1.611],[1.342,1.721,1.342,-.13],[2.37,1.53,1.116,-.44],[3.489,.836,.842,-.559],[3.91,.512,.526,-.498]],alabaster,19,.12);
      for(let j=0;j<34;j++){
        const a=j*2.4,y=.261+random()*2.78,r=2.425-y*.44;
        oval(r*sin(a)-.16*y,y,r*.64*cos(a),.404,.47,.279,j%3?alabaster:shade,a,.31,8);
      }
      const horse='#554338';
      oval(.147,3.68,-.141,.789,1.143,.72,horse,-.444);
      tube([[.123,3.842,.002],[.779,4.812,.04],[1.361,4.874,.211]],.35,horse);
      oval(1.569,4.801,.192,.68,.325,.311,horse,-.319);
      for(const e of sides){
        limb([.484,3.838,e*.43],[1.565,4.238,e*.482],[1.739,3.668,e*.551],.153,horse,.565);
        beam([1.29,4.971,.219+e*.16],[1.374,5.44,.203+e*.273],.088,bronze,.018);
        oval(1.764,4.926,.221+e*.259,.052,.062,.039,amber);
      }
      profiles([[4.05,.391,.32,-.511],[4.765,.314,.341,-.58],[5.506,.367,.23,-.77],[5.804,.178,.179,-.867]],bronze,9,.071);
      bust(-.944,6.055,.064,.529,bronze,amber,black);
      disk(-.944,.064,6.215,.051,.441,bronze,.42,22);
      oval(-.998,6.311,.046,.243,.198,.24,darkBronze);
      beam([-.937,5.973,.259],[-.832,5.563,.348],.134,bronze,.019);
      limb([-1.046,5.481,.134],[-1.73,5.923,.212],[-1.609,6.579,.268],.123,bronze,.687);
      limb([-.486,5.507,.061],[.089,5.106,.33],[.451,5.124,.151],.123,bronze,.583);
      beam([-1.662,6.313,.27],[-1.298,8.039,.27],.056,bronze,.018);
      beam([-1.858,6.821,.226],[-1.269,6.723,.298],.039,bronze);
      contact(0,0,4.691,3.252,1.764);contact(0,0,3.551,1.682,5.797,0,1.422);
      break;
    }
    case 'andes-3237238557':{
      for(let j=0;j<3;j++)disk(0,0,j*.14-.18,.331,3.99-j*.649,j===0?grey:shade);
      post(0,0,3.99,.411);
      lathe([[.418,1.623],[.632,1.621],[.717,1.412],[.928,1.253],[1.061,1.227],[1.18,1.121],[3.379,1.122],
        [3.594,1.269],[3.777,1.312],[3.875,1.226],[4.763,1.228],[4.898,1.381],[5.021,1.38],[5.157,1.191],[5.429,.827],[5.602,.433],[5.622,0]],alabaster,56);
      post(0,0,1.391,5.613);
      around(8,a=>{
        const x=1.115*sin(a),z=1.115*cos(a);
        frame(x,z,a);
        block(0,2.296,0,.517,1.613,.043,shade);
        for(const e of sides)block(.317*e,2.335,0,.082,1.927,.191,white);
        beam([0,4.319,.093],[0,4.319,.191],.331,shade,.33,24);
        hoop(0,4.319,.185,.339,.043,alabaster,0,0,23);
        for(let j=0;j<4;j++)oval(-.355+.222*j,5.018,.112,.075,.044,.046,white,0,0,6);
      });
      frame();
      disk(0,0,5.6,.374,.278,bronze,.131);
      for(let j=0;j<4;j++)hoop(0,6.431,0,.5,.019,bronze,0,j*PI/4,28);
      for(const y of [-.218,0,.218])hoop(0,6.431+y,0,Math.sqrt(.25-y*y),.021,amber,PI/2,0,32);
      hoop(0,6.431,0,.522,.041,bronze,1.123,.387);
      break;
    }
    case 'andes-3237239468':{
      frame(0,0,.309);
      slab(0,0,1.794,.787,1.148,grey);
      block(0,1.183,0,1.912,.122,.849,shade);
      const hide='#486450';
      oval(.013,1.848,0,.6,.193,.208,hide,.037);
      oval(.521,1.82,0,.238,.282,.224,hide);
      oval(-.479,1.916,0,.254,.364,.216,hide,.343);
      oval(-.72,2.063,.086,.231,.173,.166,hide);
      oval(-.854,2.019,.228,.16,.071,.115,patina);
      for(const e of sides){
        beam([-.712,2.173,e*.106+.084],[-.667,2.427,e*.188+.081],.074,hide,.001,7);
        oval(-.803,2.11,.121+e*.119,.027,.022,.021,black);
        limb([.573,1.785,e*.132],[.659,1.509,e*.137],[.613,1.269,e*.142],.087,hide);
        limb([-.489,1.81,e*.13],[-.432,1.531,e*.156],[-.487,1.277,e*.157],.063,hide);
        oval(.166*e,1.437,.124,.102,.128,.079,patina,-e*.314);
        oval(.139*e,1.577,.091,.071,.071,.064,verdigris);
        limb([e*.167,1.449,.152],[e*.288,1.564,.177],[e*.213,1.674,.115],.027,verdigris);
        oval(.2*e,1.298,.117,.144,.063,.067,verdigris);
      }
      tube([[.641,1.971,0],[.764,1.795,-.063],[.611,1.397,-.124]],.041,hide);
      contact(0,0,1.79,.601,2.448);
      break;
    }
    case 'andes-4005050121':{
      const stone='#a9a297';
      lathe([[-.243,.724],[.112,.726],[.169,.582],[.278,.537],[.392,.32],[.483,.268],[.539,.187],[1.194,.179],[1.294,.241],[1.445,.249],[1.548,.401]],stone,12);
      disk(0,0,1.511,.137,.536,shade,.549,6);
      around(6,a=>{
        const p=radial(a,.331,1.65);
        block(p[0],1.862,p[2],.121,.48,.108,stone,a);
      });
      disk(0,0,2.076,.105,.46,grey,.454,6);
      lathe([[2.179,0],[2.182,.748],[2.277,.76],[2.321,.613],[2.439,.348],[2.598,.134]],stone,6);
      around(6,a=>tube([radial(a,.122,2.578),radial(a,.453,2.417),radial(a,.757,2.338)],.031,shade));
      oval(0,2.736,0,.139,.181,.139,stone);
      disk(0,0,2.829,.166,.102,stone,.013);
      post(0,0,.588,2.999);
      break;
    }
    case 'andes-4382003990':{
      frame(0,0,-.867);
      pedestal([[-.25,2.235,2.23,.427,grey],[.177,2.09,2.09,.146,shade],[.323,1.861,1.861,.146,grey],[.47,1.484,1.484,1.526,shade],[1.996,1.617,1.617,.163,alabaster],[2.159,1.361,1.36,.159,grey]]);
      marks(0,1.195,.748,.978,.251,2,bronze);
      for(const e of sides){
        limb([e*.123,3.139,.096],[e*.156,2.831,.259],[e*.219,2.346,-.161],.161,patina,.543);
        flight(e*.234,3.576,.086,.839,e,patina);
        limb([e*.283,3.682,.338],[e*.617,3.516,.524],[e*.896,3.807,.731],.098,verdigris,.6);
      }
      oval(0,3.448,.267,.251,.518,.267,patina,0,.493);
      oval(0,3.677,.368,.366,.231,.198,patina);
      bust(0,3.981,.594,.418,verdigris,patina,black);
      contact(0,0,2.168,2.17,2.253);contact(0,0,2.931,1.196,5.876,0,2.212);
      break;
    }
    case 'andes-4418465298':{
      frame(0,0,-.466);
      pedestal([[-.184,1.734,1.725,.363,grey],[.179,1.464,1.464,.177,shade],[.356,1.209,1.186,.909,alabaster],
        [1.265,1.34,1.34,.121,shade],[1.386,1.471,1.471,.109,alabaster]]);
      block(0,1.557,0,1.051,.146,1.043,patina);
      profiles([[1.622,.489,.372],[1.874,.477,.287],[2.611,.332,.244,.076],[2.94,.264,.191],[3.231,.374,.249],
        [3.429,.32,.179],[3.497,.144,.138]],patina,52,.083);
      for(let j=0;j<5;j++)tube([[-.292,3.428-j*.06,.075],[-.121,3.183-j*.055,.241],[.274,3.013-j*.061,.093]],.028,verdigris);
      limb([.293,3.347,0],[.459,2.956,.174],[.282,2.981,.367],.142,patina,.491);
      block(.344,3.146,.276,.276,.414,.085,verdigris,.192,-.367);
      limb([-.245,3.376,0],[-.413,3.825,.057],[-.516,4.216,.141],.104,verdigris,.62);
      bust(0,3.657,.011,.371,verdigris,patina,black);
      disk(0,0,3.741,.069,.227,patina);
      for(let j=-3;j<=3;j++){
        const a=j*.499;
        beam([.181*sin(a),3.742+.093*cos(a),0],[.423*sin(a),3.741+.341*cos(a),0],.037,patina,.002,6);
      }
      disk(-.516,.14,4.118,.286,.036,patina,.094);
      disk(-.516,.14,4.399,.042,.14,verdigris);
      oval(-.513,4.529,.141,.069,.111,.068,amber,-.238);
      contact(0,0,1.702,1.702,1.494);post(0,0,.489,4.661,1.47);
      break;
    }
    case 'andes-4423810745':{
      frame(0,0,.524);
      const red='#ba271c',dark='#751713',orange='#e24124';
      slab(0,0,3.733,2.02,.423,grey);
      const joints=[[-1.801,.753,0],[-1.274,1.538,-.11],[-.581,.987,.134],[.098,1.912,.146],[.816,1.366,-.112],[1.517,1.833,-.174],[1.788,1.289,-.26]];
      for(let j=0;j<joints.length-1;j++){
        const a=joints[j],b=joints[j+1];
        bar(a,b,.333,.609,j%2?red:orange,.063);
        if(j>0&&j<5)for(const e of sides){
          const out=add(a,[e*.191,-.284,e*.639]),tip=[out[0]+.236,.425,e*.853];
          bar(a,out,.25,.242,red);bar(out,tip,.202,.208,j%2?dark:red);
        }
      }
      contact(0,0,3.59,1.952,2.108);
      break;
    }
    case 'andes-4461045172':{
      // Square lower platform, open lintels and the octagonal pavilion.
      frame(0,0,.126);
      const s='#b9b7ab',l='#d7d3c3';
      slab(0,0,3.722,3.722,.241,grey);
      block(0,.533,0,2.618,.662,2.618,shade);
      block(0,.946,0,2.885,.176,2.885,l);
      around(4,a=>{
        frame(0,0,.126+a);
        for(let j=0;j<5;j++)block(0,.258+.135*j,1.996-.145*j,1.053,.161,.155,s);
        for(const e of sides)bar([e*.62,.179,2.159],[e*.62,1.128,1.28],.214,.254,l);
        block(.869,1.705,.869,.289,1.403,.289,s);
        for(const h of [1.128,2.226,2.384])block(.869,h,.869,.479,.168,.481,l);
        block(0,2.43,1.014,2.456,.164,.201,s);
        for(let k=-2;k<=2;k++)block(.492*k,2.92,1.15,.096,.503,.096,s);
        block(0,3.136,1.161,2.403,.073,.076,l);
      });
      frame(0,0,.126);
      for(const e of sides)block(0,1.719,0,1.607,1.348,.362,s,e*PI/4);
      block(0,2.599,0,2.783,.171,2.783,l);
      for(const [y,r,h] of [[2.696,1.08,.209],[2.904,.944,.148],[3.803,1.004,.227],[4.564,1.12,.149],[4.705,.994,.102]])
        disk(0,0,y,h,r,l,r*.968,8);
      around(8,a=>{
        for(const y of [3.041,4.012]){
          const A=radial(a,.718,y),B=radial(a,.718,y+(y>4 ? .566:.761));
          beam(A,B,.091,s,.094,8);
          for(const t of [.08,.873])oval(...mix(A,B,t),.124,.074,.117,l,0,0,8);
        }
        beam(radial(a,.985,4.682),radial(a,.236,5.038),.067,l,.057,6);
      });
      lathe([[4.744,1.047],[4.79,.931],[4.986,.541],[5.039,.338],[5.19,.275],[5.408,.224],[5.557,.091],[5.976,0]],s,8);
      for(let k=0;k<3;k++)disk(0,0,5.149+k*.197,.086,.394-k*.067,l,.361-k*.067,8);
      contact(0,0,2.913,2.915,2.707);
      post(0,0,1.11,5.982,2.701);
      break;
    }
    case 'andes-4464270791':{
      frame(0,0,.479);
      disk(0,0,-.144,.399,1.051,shade,1.051,8);
      const granite='#825850';
      block(0,.61,0,.851,.789,.844,granite);
      block(0,1.021,0,.921,.094,.921,'#644840');
      for(let j=0;j<8;j++)block(0,.371+j*.077,.428,.491,.021,.018,bronze);
      profiles([[1.068,.255,.242],[1.346,.151,.212,-.044],[1.746,.22,.2,-.064],
        [2.057,.169,.145,.027],[2.428,.252,.18,.032],[2.597,.178,.148,-.022],[2.827,.163,.131,-.071],
        [2.991,.118,.083,-.108],[3.063,.038,.024,-.149]],alabaster,24);
      for(const e of sides)tube([[.001,1.088,.114],[.224*e,1.498,.045],[.063*e,2.003,.16],[.286*e,2.424,.016],[-.015,2.825,-.032]],.053,white);
      post(0,0,1,.255);contact(0,0,.898,.887,1.06);post(0,0,.314,3.066,1.061);
      break;
    }
    case 'andes-4911783421':{
      frame(0,0,.112);
      slab(0,0,3.171,3.176,.439,shade);
      block(0,.548,0,2.738,.234,2.738,grey);
      lathe([[.661,1.24],[.811,1.321],[1.03,1.154],[1.27,1.034],[1.31,.866],[1.583,.681],[12.69,.612],
        [12.889,.672],[13.312,.858],[13.627,1.132],[13.785,.826],[14.508,1.052],[14.621,1.113]],'#a19d89',36);
      around(32,a=>{
        beam(radial(a,.689,1.53),radial(a,.621,12.691),.051,shade,.046,6);
        if(cos(16*a)>0)tube([radial(a,.621,12.726),radial(a,.776,13.134),radial(a,1.117,13.656)],.068,lime);
      });
      for(const y of [1.383,1.579,12.722,13.664,14.504])hoop(0,y,0,y<13 ? .732:1.066,.069,shade,PI/2,0,36);
      block(0,15.719,0,1.341,2.188,1.341,shade);
      around(4,a=>{
        frame(0,0,.112+a);
        for(const e of sides){
          block(e*.527,15.669,.719,.172,1.794,.177,grey);
          for(const s of sides){
            const h=15.709+s*.774;
            tube(path(23,u=>[e*(.517+.419*(1-u)*sin(3.6*PI*u)),h+s*.429*(1-u)*cos(3.6*PI*u),.861]),.078,lime,false,6,22);
          }
        }
      });
      frame(0,0,.112);
      block(0,16.934,0,2.41,.27,1.892,shade);
      for(const e of sides){
        oval(e*.529,17.629,0,.937,.566,.571,grey);
        oval(e*1.334,18.289,0,.385,.528,.472,shade,-.181*e);
        oval(e*1.549,18.046,0,.272,.263,.36,grey);
        for(const q of sides){
          tube([[1.183*e,18.362,.273*q],[1.143*e,18.711,.516*q],[1.285*e,19,.523*q]],.078,lime);
          oval(1.525*e,18.394,q*.371,.047,.061,.057,edge);
          oval(e*.711,17.228,.484*q,.54,.161,.143,shade);
        }
      }
      post(0,0,1.147,1.453);post(0,0,.732,16.875,1.4);
      break;
    }
    case 'andes-6250893185':{
      frame(0,0,-.579);
      slab(0,0,2.761,2.293,.174,graphite);
      const panel=(i,k)=>{
        const t=i/38,theta=-.746+1.491*t,turn=1.391*t;
        const x=(k&1?1:-1)*(i%2 ? .623:.831),z=(k&2?1:-1)*(i%2 ? .5:.691);
        const c=x*cos(turn)+z*sin(turn);
        return [1.884*(1-cos(theta))-.422+c*cos(theta),1.993+(1.886-c)*sin(theta),z*cos(turn)-x*sin(turn)];
      };
      const order=[0,1,3,2];
      for(let i=0;i<=38;i++){
        for(let k=0;k<4;k++){
          const a=order[k],b=order[(k+1)%4];
          if(i)face([panel(i-1,a),panel(i-1,b),panel(i,b),panel(i,a)],i%2?steel:silver);
          if(i%2===0)beam(panel(i,a),panel(i,b),.026,shine,.026,6);
        }
        if(i===0||i===38)face(order.map(j=>panel(i,j)),iron);
      }
      for(const e of sides)for(const q of sides)block(e*.937,.192,q*.768,.598,.041,.373,grey);
      contact(0,0,2.078,1.744,3.825);
      break;
    }
    case 'andes-11199068715':{
      frame(0,0,.432);
      const metal='#514232',shadow='#382f28',ill='#6e5641';
      slab(0,0,2.749,2.297,1.242,grey);
      block(0,1.269,0,2.81,.115,2.39,shade);
      profiles([[1.336,.681,.442],[1.526,.879,.611],[1.891,.986,.743],[2.551,.944,.79],[2.992,.853,.791],
        [3.721,.987,.752],[4.392,1.211,.706],[4.678,1.178,.638],[4.81,.872,.499],[4.947,.441,.356],
        [5.197,.398,.372]],metal,36);
      oval(0,2.86,.25,.87,.879,.572,metal);
      oval(0,2.713,.821,.043,.031,.018,shadow);
      for(const e of sides){
        oval(e*.462,3.918,.404,.597,.496,.396,metal);
        oval(e*.934,4.297,.064,.304,.439,.43,metal);
        oval(e*.451,2.342,-.338,.532,.688,.471,metal);
        oval(e*.469,1.892,.043,.513,.54,.622,metal);
        oval(e*.689,3.763,.748,.066,.037,.032,ill,0,0,10);
        tube([[0,4.569,.543],[e*.242,4.651,.498],[e*.712,4.704,.335]],.043,ill);
      }
      oval(0,4.938,.286,.162,.135,.083,metal);
      contact(0,0,2.483,1.649,5.222,0,1.235);
      break;
    }
    case 'andes-11471964076':{
      // Galvanized trunk of sixteen tubes, hand-patterned ceramic lower
      // courses, artificial pond and a crown of small lights at 34 m.
      disk(0,0,-.32,.603,7.74,grey,7.751,70);
      disk(0,0,.286,.049,7.54,water,7.55,70);
      disk(0,0,.305,.206,3.45,shade,3.395,54);
      hoop(0,.283,0,7.567,.108,shade,PI/2,0,66);
      const glaze=['#712e55','#de986d','#be5475','#c28865','#32736d','#80a0a6'];
      around(16,(a,i)=>{
        const h=23.79+(i%4)*2.181,r=2.661+3.064*(1-((i*5)%16)/16);
        const b0=radial(a,1.207,.485),b1=radial(a,.905,13.462),b2=radial(a+.096,1.453,19.143),b3=radial(a+.185,r,h);
        beam(b0,b1,.217,steel,.161,8);
        beam(b1,b2,.161,silver,.139,8);beam(b2,b3,.139,silver,.084,8);
        for(let j=0;j<10;j++){
          const A=mix(b0,b1,j*.0153),B=mix(b0,b1,(j+1)*.0153);
          beam(A,B,.229,glaze[(i*3+j)%6],.229,9);
        }
        for(let j=0;j<4;j++){
          const origin=mix(b2,b3,.397+.201*j);
          const target=radial(a+(j%2 ? .421:-.123),r+1.291*sin(j+.4),h+(j-1)*.624);
          beam(origin,target,.081,steel,.059,7);
          for(let k=0;k<4;k++){
            const sprout=mix(origin,target,.391+.189*k),leaf=add(target,radial(a+k*.831,1.336,.804+1.613*random()));
            beam(sprout,leaf,.052,silver,.029,5);
            facet(leaf,.169,.124,.191,k===0?'#ffefbb':'#f5e6d4');
            if(k%2===0)facet(mix(sprout,leaf,.831),.112,.141,.109,'#f6ce8c');
          }
        }
      });
      for(let j=0;j<41;j++){
        const p=radial(j*2.399,1.481+1.728*random(),.514);
        around(6,(a,k)=>{
          const r=radial(a,.105,.015);
          facet(add(p,r),.068,.041,.109,glaze[(j+k)%glaze.length]);
        });
        facet(addY(p,.034),.066,.042,.066,gold);
      }
      post(0,0,7.756,.35);post(0,0,3.408,.573);post(0,0,1.424,22);
      break;
    }
    case 'andes-13593338931':{
      frame(0,0,.22);
      const skin='#475445',dark='#343e35';
      slab(0,0,3.148,1.496,.956,grey);
      block(0,1.019,0,3.242,.161,1.533,shade);
      profiles([[1.098,1.429,.591],[1.241,1.278,.431],[1.378,1.047,.321]],dark,17,.162);
      profiles([[1.117,.382,.404,.866],[1.412,.362,.296,.917],[1.677,.18,.21,.945],[1.909,.093,.18,1.066]],dark,10,.133);
      oval(-.23,1.469,0,.238,.193,.197,skin);
      limb([-.206,1.518,.071],[.339,1.751,.083],[.99,1.972,.104],.154,skin,.36);
      limb([-.279,1.533,-.055],[-.78,1.409,-.148],[-1.258,1.305,-.007],.157,skin,.332);
      oval(.971,1.978,.121,.061,.168,.059,skin,-.323);
      oval(-.236,1.812,.055,.178,.425,.173,skin,.243);
      oval(-.315,2.027,.037,.282,.185,.183,skin);
      bust(-.202,2.237,.034,.264,skin,verdigris,black);
      const bow=[.716,2.151,.175],pull=[-.231,2.191,.179];
      limb([-.23,2.079,.123],[.267,2.111,.192],bow,.084,skin,.51);
      limb([-.432,2.081,-.061],[-.925,2.161,-.066],pull,.097,skin,.513);
      tube([[.61,1.489,.175],[.766,1.747,.175],bow,[.674,2.467,.175],[.514,2.769,.175]],.026,dark);
      for(const p of [[.61,1.489,.175],[.514,2.769,.175]])beam(p,pull,.009,skin,.009,5);
      beam(pull,[1.13,2.135,.175],.012,bronze);
      contact(0,0,2.991,1.14,2.762,0,.923);
      break;
    }
    case 'andes-459804440':{
      // OSM way 459804440. Boundary measured in its local frame is
      // approximately 32.7 by 22.7 m with a long axis 34° south of east.
      const yaw=-.588;
      frame(0,0,yaw);
      const stone='#cbc4af',ochre='#aaa089';
      const ellipse=(u,y,k)=>[16.28*k*sin(tau*u),y,11.362*k*cos(tau*u)];
      for(let j=0;j<4;j++){
        const h=.101+j*.145,r=1-.028*j;
        grid(76,1,(u,v)=>{
          const p=ellipse(u,h,r);
          if(!v)p[1]=j?h-.147:Math.min(h-.741,grade(p[0],p[2])-.25);
          return p;
        },j%2?shade:grey);
        grid(76,1,(u,v)=>ellipse(u,h,r-.029*v),stone);
      }
      face(path(76,u=>ellipse(u,.5,.89)),water);
      for(let j=0;j<7;j++){
        const r=7.068-j*.744,y=.613+j*.22;
        const arc=(u,v,h)=>[(r+v)*sin(PI*(u-.5)),h,-1.019+(r+v)*cos(PI*(u-.5))];
        grid(35,1,(u,v)=>arc(u,.767,y-.23*v),shade);
        grid(35,1,(u,v)=>arc(u,.771*v,y),stone);
        grid(7,1,(u,v)=>arc(.284+.436*u,.773*v,y+.013),'#91bec1');
      }
      block(0,1.72,-3.419,19.21,3.411,1.438,shade);
      block(0,3.468,-3.419,19.93,.252,1.741,stone);
      for(let i=-8;i<8;i++){
        const x=(i+.5)*1.102;
        plate([[x-.406,2.584,-4.172],[x+.407,2.584,-4.172],[x+.374,1.945,-4.172],
          [x,1.689,-4.172],[x-.374,1.945,-4.172]],[0,0,-.104],patina,bronze);
        for(let j=-1;j<=1;j++)block(x+j*.183,2.191,-4.284,.089,.472,.041,verdigris,0,(i%3)*.23);
      }
      block(0,2.419,-2.511,4.68,1.62,2.31,stone);
      block(0,3.331,-2.548,5.096,.24,2.66,ochre);
      for(let k=-6;k<=6;k++)tube([[k*.193,3.461,-1.364],[k*.203,3.149,-.567],[k*.213,1.957,.251]],.068,foam,false,5,8);
      for(const e of sides){
        const u=9.562*e;
        block(u,1.561,-1.076,4.281,3.03,5.928,shade);
        block(u,3.219,-1.076,4.649,.331,6.219,stone);
        marks(u,2.103,1.901,2.61,.617,4,ochre);
        contact(u,-1.069,4.528,6.214,6.84);
        const a=yaw,faceX=(x,z)=>[x*cos(a)+z*sin(a),z*cos(a)-x*sin(a)];
        for(let j=0;j<(e===1?3:1);j++){
          const p=faceX(u+(e>0?(j-1)*1.184:.979),e>0?-.718+.398*cos(j*2):-.193);
          frame(p[0],p[1],a+e*(.18-j*.126));
          const h=5.983+.189*sin(j*2);
          profiles([[4.523,.316,.239],[4.975,.263,.238],[h-.367,.421,.239],[h-.212,.304,.234]],stone,17);
          for(const side of sides){
            limb([side*.181,4.808,0],[side*.326,4.117,side*.374],[side*.354,3.501,side*.197],.213,stone,.58);
            limb([side*.317,h-.363,0],[side*.549,h-.831,.19],[side*.239,h-1.067,.42],.16,stone,.61);
          }
          bust(0,h+.113,.076,.465,stone,shade,grey);
          if(e>0&&j===0){
            beam([-.487,3.46,.513],[.257,5.483,.486],.043,grey);
            oval(-.416,3.628,.517,.166,.226,.033,shade,.29);
          }
        }
        frame(0,0,yaw);
      }
      // Livestock group. A low bull turns his head toward the figure.
      oval(-10.088,4.699,-.739,1.243,.671,.689,stone);
      oval(-10.992,4.609,.07,.481,.518,.484,stone);
      oval(-11.178,4.324,.348,.372,.275,.328,shade);
      for(const e of sides){
        for(const s of sides)beam([-10.049+.793*e,4.445,-.733+.436*s],[-10.091+.83*e,3.331,-.738+s*.503],.177,stone,.12);
        tube([[-10.986+e*.341,4.814,.041],[-10.957+e*.567,4.888,.072],[-10.967+e*.654,5.179,.047]],.074,stone);
      }
      for(let j=-4;j<=4;j++){
        const v=j*2.427;
        contact(0,v,32.531*Math.sqrt(1-(v/11.611)**2),2.432,.547);
      }
      contact(0,-3.4,20,1.833,3.586);
      post(0,-1.035,7.111,2.242);
      break;
    }
    case 'andes-460421889':{
      frame(0,0,-.291);
      const ash='#9b6049',dark='#784431',light='#bc8163';
      slab(0,0,2.743,2.641,.131,grey);
      block(0,.223,0,2.398,.206,2.104,shade);
      block(0,.407,.211,1.928,.181,.957,ash);
      block(0,1.908,.271,1.456,2.849,.443,dark);
      for(const e of sides){
        block(e*.681,1.918,.529,.127,2.833,.129,ash);
        for(let j=0;j<12;j++){
          const y=.64+j*.233;
          hoop(.645*e,y,.609,.098,.019,light,0,0,13);
          oval(e*.645,y,.617,.033,.036,.024,ash,0,0,8);
        }
      }
      for(const [y,w,h] of [[2.107,.189,1.718],[2.376,1.069,.166],[2.977,.372,.099],[2.371,1.129,.061]])
        block(0,y,.551,w,h,.103,light);
      for(const e of sides){
        block(e*.526,2.373,.547,.063,.315,.128,ash);
        tube([[e*.081,1.493,.581],[e*.39,1.728,.575],[e*.464,1.986,.569],[e*.278,2.037,.561],[e*.242,1.902,.58]],.031,light);
        tube([[e*.066,2.612,.558],[e*.274,2.79,.552],[e*.379,3.021,.578],[e*.486,3.067,.574]],.031,ash);
      }
      for(const r of [.388,.288,.124])hoop(0,1.011,.568,r,.031,light,0,0,31);
      around(14,a=>oval(.215*sin(a),1.013+.215*cos(a),.593,.028,.116,.031,ash,-a+.337,0,7));
      block(0,3.364,.272,1.57,.128,.587,ash);
      block(0,3.476,.271,1.642,.09,.638,light);
      block(0,.494,-.669,1.451,.4,.853,shade);
      block(0,.691,-.669,1.303,.043,.727,darkBronze);
      contact(0,.233,1.788,.847,3.52);contact(0,-.667,1.503,.864,.703);
      break;
    }
    case 'andes-461063149':{
      // Surveyed bearing from OSM way 461063149. The published 39 m
      // wall occupies the central run. Subdued marks represent impressions
      // of casts, without making up names or reproducing individual labels.
      frame(0,0,.605);
      const width=39/38,row=4/3;
      slab(0,0,40.995,3.99,.092,shade);
      function impression(x,y,z,w,h,d,c,turn=0,t=0){
        const p=(u,v)=>[x+w*u*cos(t)-h*v*sin(t),y+w*u*sin(t)+h*v*cos(t),z+d*.5];
        face([p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],c);
      }
      function imprintRing(x,y,z,r,w,c){
        grid(10,1,(u,v)=>[x+(r-w*v)*sin(tau*u),y+(r-w*v)*cos(tau*u),z+.009],c);
      }
      for(let j=0;j<3;j++)for(let k=0;k<38;k++){
        const a=(k-18.5)*width,y=.086+row*(j+.5),b=(random()-.5)*.092,z=b+.551;
        const cast=['#c7c2b6','#beb8aa','#d3cdbd','#c7c4bc'][(k+j*2)%4],inset='#9a948c';
        block(a,y,b,width-.012,row-.013,1.098,cast);
        // Books, shirts, keys, combs, glasses, radios and umbrellas.
        for(const e of sides){
          const x=a+e*.211,h=y+.107*sin(k+j);
          const shape=(j+k*2+(e+1)*2)%7;
          if(shape===0){
            for(const s of sides)impression(x+s*.072,h,z,.136,.254,.013,inset,0,.192*s);
          }else if(shape===1){
            impression(x,h,z,.197,.33,.012,inset);
            for(const s of sides)impression(x+s*.097,h+.097,z,.133,.104,.012,inset,0,-.459*s);
          }else if(shape===2){
            imprintRing(x,h+.129,z,.064,.014,inset,0,0,11);impression(x,h-.054,z,.027,.247,.018,inset);
            impression(x+.03,h-.142,z,.061,.036,.018,inset);
          }else if(shape===3){
            impression(x,h,z,.04,.379,.013,inset);
            for(let m=0;m<7;m++)impression(x+.044,h+m*.051-.153,z,.083,.014,.014,inset);
          }else if(shape===4){
            for(const s of sides)imprintRing(x+s*.077,h,z,.056,.012,inset,0,0,10);
            impression(x,h,z,.045,.017,.014,inset);
          }else if(shape===5){
            impression(x,h,z,.317,.207,.014,inset);impression(x,h+.073,z+.009,.271,.021,.01,cast);
            impression(x+.08,h+.178,z,.018,.196,.014,inset,0,-.535);
          }else{
            impression(x,h,z,.021,.42,.015,inset);face([[x-.164,h+.111,z],[x,h+.245,z],[x+.164,h+.116,z]],inset);
          }
        }
        for(let t=0;t<4;t++){
          const x=a-.383+.205*t;
          impression(x,y-.469+random()*.086,z,.023+random()*.112,.038+random()*.091,.014,inset);
        }
      }
      contact(0,0,39,1.18,4.068);
      block(0,.274,2.353,1.513,.59,.954,alabaster);
      block(0,.592,2.353,1.57,.094,1.037,shade,0,0,.178);
      block(0,.647,2.353,1.217,.026,.668,bronze,0,0,.178);
      contact(0,2.353,1.566,.983,.732);
      break;
    }
    case 'andes-720034699':{
      // Historic core, later white casing and the four corner figures.
      const stone='#e9e6d6';
      frame(0,0,.056);
      pedestal([[-.197,4.281,4.358,.445,grey],[.248,4.151,4.213,.193,shade],
        [.441,3.741,3.89,.348,alabaster],[.789,3.351,3.448,2.493,stone],
        [3.282,3.664,3.736,.145,shade],[3.427,3.801,3.889,.207,alabaster],[3.634,3.453,3.461,.274,stone],
        [3.908,2.834,2.915,.334,alabaster],[14.893,1.135,1.154,.344,shade],[15.237,1.291,1.297,.173,alabaster]]);
      for(const e of sides){
        face([[-1.329,4.227,1.328*e],[1.329,4.227,1.328*e],[.506,14.91,.506*e],[-.506,14.91,.506*e]],stone);
        face([[1.329*e,4.227,-1.328],[1.329*e,4.227,1.328],[.506*e,14.91,.506],[.506*e,14.91,-.506]],alabaster);
        marks(0,1.966,e*1.728,1.136,.65,3,grey);
        for(const q of sides){
          bar([1.277*e,4.271,1.277*q],[.478*e,14.844,.478*q],.136,.136,white);
          block(1.78*e,.624,1.78*q,.842,.701,.84,alabaster);
        }
      }
      contact(0,0,4.332,4.354,3.72);
      contact(0,0,2.677,2.671,15.436,0,3.648);
      around(4,(a,j)=>{
        const theta=a+.84,p=radial(theta,2.514,0);
        frame(p[0],p[2],theta);
        profiles([[.959,.314,.286],[1.591,.238,.163,.054],[2.079,.17,.152,.053],[2.337,.239,.158],[2.465,.169,.13]],white,28,.042);
        bust(0,2.587,.024,.253,stone,shade,grey);
        for(const e of sides)limb([.183*e,2.329,.013],[.241*e,2.03,.156],[e*.094,2.019,.288],.068,alabaster,.605);
        if(j===0)oval(0,2.038,.296,.149,.162,.151,shade);
        if(j===1)hoop(0,1.861,.299,.214,.036,shade);
        if(j===2)beam([-.103,1.166,.28],[.236,2.451,.324],.033,shade);
        if(j===3)block(.117,2.048,.31,.261,.241,.061,shade,.139,-.295);
        post(0,0,.355,2.81);
      });
      frame(0,0,.056);
      disk(0,0,15.377,.383,.699,stone,.601);
      profiles([[15.753,.577,.476],[16.06,.532,.437],[16.939,.398,.335,-.076],
        [17.49,.315,.246],[17.93,.438,.308],[18.236,.279,.243]],stone,54,.092);
      bust(0,18.537,.018,.544,stone,shade,grey);
      oval(-.067,18.74,-.039,.258,.263,.301,alabaster,-.221);
      limb([-.373,18.011,0],[-.637,17.68,.159],[-.837,17.896,.18],.115,stone,.674);
      limb([.356,18.04,0],[.686,17.527,.136],[.636,17.19,.251],.125,stone,.644);
      beam([-.81,15.716,.177],[-.857,19.048,.197],.036,shade);
      beam([-.857,19.008,.197],[-.863,19.277,.197],.083,grey,.004,7);
      beam([.741,16.924,.048],[.77,16.924,.23],.647,shade,.625,27);
      break;
    }
    case 'andes-827589382':{
      frame(0,0,PI);
      // Hydroponic BA. Sample small leaves only inside the strokes;
      // most of the color comes from the coarser planting panels.
      const mint=['#3f652e','#6e9036','#86ac39','#355836','#57712b','#647834','#68414f'];
      function wall(a,b,w,h,t){
        block(a,b,0,w,h,1.547,mint[0],0,t);
        const pos=(u,v,z)=>[a+u*cos(t)-v*sin(t),b+u*sin(t)+v*cos(t),z];
        for(const e of sides){
          const nx=Math.ceil(w/.555),ny=Math.ceil(h/.532);
          for(let j=0;j<nx;j++)for(let k=0;k<ny;k++){
            const x=w*(j/nx-.5),y=h*(k/ny-.5),z=.781*e;
            face([pos(x,y,z),pos(x+w/nx,y,z),pos(x+w/nx,y+h/ny,z),pos(x,y+h/ny,z)],mint[Math.floor(random()*7)]);
          }
          for(let i=0;i<w*h*14;i++){
            const x=(random()-.5)*w,y=(random()-.5)*h,z=e*(.779+random()*.071);
            face([pos(x-.079,y-.084,z),pos(x+.115,y+.043,z),pos(x-.057,y+.123,z+e*.049)],mint[Math.floor(random()*7)]);
          }
        }
      }
      wall(-5.967,3.232,1.687,6.474,0);
      for(const h of [.721,3.201,5.747])wall(-3.544,h,3.412,1.431,0);
      for(const q of sides){
        wall(-1.529,3.239+q*1.269,1.516,1.789,0);
        for(const e of sides)wall(-1.992,3.245+q*1.292+e*.882,1.291,1.517,e*.672);
      }
      for(const e of sides)wall(3.622+e*1.507,3.245,1.751,6.372,e*.313);
      wall(3.628,2.092,3.641,1.26,0);
      wall(3.622,5.912,2.136,1.084,0);
      contact(-3.776,0,6.179,1.651,6.492);
      contact(3.623,0,5.965,1.651,6.445);
      break;
    }
    case 'andes-17076041':{
      frame(0,0,-.46);
      const stone='#904f43',horse='#374c42',coat='#405d51',light='#688576';
      pedestal([[-.26,5.231,2.824,.481,grey],[.221,4.929,2.597,.29,shade],[.511,4.451,2.217,.412,stone],
        [.923,4.174,1.929,1.577,stone],[2.5,4.343,2.13,.261,stone],[2.761,4.668,2.294,.182,shade],
        [2.943,4.399,2.163,.157,horse]]);
      for(const e of sides){
        marks(0,1.617,e*.969,2.054,.527,4,lime);
        for(let j=-12;j<=12;j++)disk(.213*j,1.436*e,0,.612,.018,graphite,.014,5);
        for(const h of [.136,.507])beam([-2.603,h,1.436*e],[2.603,h,1.436*e],.021,iron);
      }
      contact(0,0,5.253,2.883,3.157);
      // The rider turns in the saddle, right arm raised to the flag.
      oval(-.11,4.383,.017,1.283,.611,.493,horse,.124);
      oval(-1.188,4.216,.01,.606,.673,.527,horse);
      oval(.883,4.541,.01,.63,.666,.554,horse);
      tube([[.792,4.629,.013],[1.126,5.124,0],[1.554,5.392,.092]],.35,horse,false,12,12);
      oval(1.836,5.293,.121,.604,.303,.301,horse,-.516);
      oval(2.231,5.076,.116,.22,.184,.239,patina,-.637);
      for(const e of sides){
        const front=e>0?[[1.021,4.418,.287],[1.163,3.766,.294],[1.315,3.182,.301]]:
          [[1.024,4.414,-.326],[1.789,4.322,-.302],[1.52,3.839,-.366]];
        const back=[[-1.101,4.129,e*.288],[-1.479,3.697,e*.349],[-1.184+e*.218,3.182,e*.325]];
        for(const p of [front,back]){
          limb(...p,.186,horse,.507);
          oval(...p[2],.141,.096,.113,darkBronze);
        }
        beam([1.592,5.49,e*.157+.097],[1.643,5.984,e*.192+.097],.089,horse,.008,7);
        oval(1.922,5.416,e*.241+.091,.041,.034,.05,black);
        tube([[2.048,5.303,e*.239+.112],[1.421,4.762,e*.397],[.328,5.384,e*.161]],.02,light);
        limb([-.216,4.887,e*.283],[.289,4.547,e*.625],[.166,3.881,e*.564],.158,coat,.681);
        oval(.267,3.849,.599*e,.237,.085,.099,graphite);
      }
      for(let i=0;i<5;i++)tube([[-1.484,4.509,i*.036],[-1.859,4.258,.012],[-1.914,3.67,.041*i],[-2.105,3.271,.04*i]],.071,horse);
      profiles([[4.747,.395,.441,-.221],[5.249,.227,.233,-.311],[5.814,.307,.356,-.368],[5.952,.169,.179,-.343]],coat);
      for(let j=0;j<5;j++)oval(-.249,5.807-.097*j,.326,.023,.024,.026,light,0,0,7);
      bust(-.327,6.209,.038,.429,light,patina,black);
      oval(-.377,6.346,-.013,.236,.18,.207,horse);
      limb([-.107,5.779,-.168],[.122,5.451,-.201],[.391,5.373,-.099],.131,coat,.555);
      limb([-.559,5.794,.189],[-.837,6.041,.302],[-1.098,6.261,.291],.126,coat,.594);
      beam([-1.096,4.83,.291],[-1.103,8.167,.285],.038,verdigris);
      flag(-1.107,8.022,.286,-1.667,1.031);
      oval(-1.103,8.187,.286,.061,.096,.064,bronze);
      contact(0,0,4.456,1.347,6.241,0,3.071);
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
