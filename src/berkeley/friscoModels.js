// Original metric studies. One batched draw per site. Only the touched street
// cell owns geometry and material, even when a work spans a group of sculptures.
import * as T from 'three';
import {sculpture} from './artGeometry.js';

const seeingCenters=[[-3.03,-7.9],[-8.39,.39],[-2.19,8.15],[6.56,-5.28],[7.05,4.64]];

export function frisco({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,grade,shape,contact,post,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  const {PI,cos,sin,sqrt}=Math,tau=2*PI;
  const silver=0xb9cbd2,bright=0xeef8fd,edge=0x637888,gold=0xe9ac42,bronze=0x99613b,blue=0x237bb1,
    ink=0x1b2030,cream=0xf5e5c9,red=0xc52d30,rose=0xef6962;
  const pair=[-1,1],around=(n,fn)=>{for(let i=0;i<n;i++)fn(i*tau/n,i)};
  const rod=(p,q,r,c)=>beam(p,q,r,c,r,6);
  function loop(pts,r,c){
    for(let j=0;j<pts.length;j++)rod(pts[j],pts[(j+1)%pts.length],r,c);
  }
  function triangle(a,b,c,color){face([a,b,c],color)}
  function baseRing(r,h=.16){disk(0,0,-.15,h+.15,r,edge,r*.97)}
  function eye(a,h,b,r){
    oval(a,h,b,r,r,r,ink,0,0,10);
    oval(a+.2*r,h+.35*r,b+.81*r,.21*r,.21*r,.19*r,bright,0,0,6);
  }
  function profile(pts,d,c){
    const s=new T.Shape(pts.map(([x,y])=>new T.Vector2(x,y)));
    shape(new T.ExtrudeGeometry(s,{depth:d,bevelEnabled:false}).translate(0,0,-d/2),c);
  }
  function head(mask){
    const col=mask?0x637589:0xceb6a0;
    const center=mask?2.8:2.16;
    const bands=[[-2,.46,.79],[-1.55,1.21,1.39],[-.73,1.54,1.56],[0,1.64,1.59],[.85,1.69,1.55],[1.58,1.35,1.26],[2.04,.81,.69],[2.2,.13,.13]];
    const scale=mask?1.11:1;
    function at(i,j){
      const [h,w,d]=bands[j],a=i*tau/16;
      return [w*sin(a),center+h*scale,d*cos(a)];
    }
    for(let i=0;i<16;i++)for(let j=0;j<7;j++){
      if(!mask&&((i===2||i===3)&&j>3||i>10&&i<14&&j<4||i===15&&j===6))continue;
      const a=at(i,j),b=at(i+1,j),c=at(i+1,j+1),d=at(i,j+1);
      triangle(a,b,c,col+((i+j)%3)*0x060607);
      triangle(a,c,d,col);
      if(mask){
        const tint=[0x4bceff,0x6dfdeb,0xbc7bff,0x489dd5][(i+j)%4];
        rod(a,c,.025,tint);rod(a,b,.022,tint);rod(a,d,.022,tint);
      }
    }
    for(const s of pair){
      oval(.64*s,center+.04,1.44,.43,.095,.06,ink,s*.12);
      beam([.12*s,center+.25,1.59],[1.22*s,center+.34,1.18],.16,col,.07);
    }
    for(const s of pair)triangle([0,center+.28,1.62],[.38*s,center-.55,1.53],[0,center-.58,2.04],col);
    tube([[-.52,center-.98,1.4],[0,center-.93,1.55],[.5,center-.96,1.4]],.064,ink);
    disk(0,0,-.15,center-1.68,.96,edge,.76);post(0,0,1.5,center+2.3);
  }
  switch(id){
  case 'sf-crows':{
    // Champion's birds have very different throats and stances. Loft the
    // figures in profile, then run the pinions down into their supporting tails.
    for(const side of pair){
      const tall=side===1;
      frame(3.62*side,.09*side,tall?PI-.045:.055);
      const coat=0x202331,jet=0x151822,rim=0x353b4a;
      const h=tall?1.84:1.51;
      function skin(stations,col,segments=14){
        grid(stations.length-1,segments,(u,v)=>{
          const [a,y,r,w]=stations[Math.round(u*(stations.length-1))];
          return [a,y+r*cos(tau*v),w*sin(tau*v)];
        },col);
      }
      skin([[-1.01,.68,.025,.025],[-.81,.81,.178,.21],[-.51,.94,.32,.32],
        [-.22,1.02,.39,.389],[.04,tall?1.13:1.066,.381,.377],
        [.32,tall?1.35:1.14,tall?.36:.33,.325],[.57,h-.409,.282,.306],
        [.8,h-.309,.252,.251],[1.03,h-.227,.179,.19],[1.115,h-.205,.022,.03]],coat);
      skin([[.36,h-.4,.082,.113],[.52,h-.27,.177,.209],[.73,h-.202,.19,.236],
        [.855,h-.17,.175,.226],[1.038,h-.17,.143,.171],[1.18,h-.16,.078,.11],[1.24,h-.155,.021,.029]],0x252836);
      const gape=h-.19;
      skin([[.997,gape,.06,.131],[1.115,gape+.035,.087,.13],[1.29,gape+.078,.059,.105],
        [1.5,gape+(tall?.124:.075),.045,.068],[1.692,gape+(tall?.146:.061),.025,.031],[1.765,gape+(tall?.13:.032),.004,.004]],rim,10);
      skin([[.9,gape-.103,.079,.146],[1.14,gape-.119,.069,.115],[1.38,gape-.154,.045,.083],
        [1.55,gape-(tall?.169:.177),.034,.065],[1.698,gape-(tall?.16:.178),.006,.008]],jet,10);
      for(const t of pair){
        oval(.937,h-.147,t*.206,.048,.048,.023,0x705b3d,0,0,10);
        oval(.94,h-.145,t*.219,.039,.039,.022,jet,0,0,10);
        oval(.952,h-.128,t*.238,.011,.011,.008,bright,0,0,6);
        oval(1.204,gape+.081,t*.109,.057,.017,.014,ink,.13,0,7);
        const hip=-.14+.127*t,ankle=hip-.14;
        const foot=ankle+.286,depth=t*.198;
        const y=grade(foot,depth)+.042;
        const knee=[ankle,.49,depth],toe=[foot,y,depth];
        beam([hip,.97,t*.166],knee,.143,jet,.068,9);
        beam(knee,toe,.063,coat,.042,8);
        for(let i=0;i<6;i++){
          const k=.15+i*.13;
          beam([ankle+.286*k,.49+(y-.49)*k,depth],[ankle+.286*(k+.035),.49+(y-.49)*(k+.035),depth],.067-.023*k,rim,.062-.02*k,7);
        }
        for(const d of [-1,0,1]){
          const b=depth+.117*d;
          tube([toe,[foot+.143,y+.014,depth+.07*d],[foot+.306-.039*Math.abs(d),grade(foot+.27,b)+.022,b]],.025,coat,false,5,5);
        }
        // Tapered, overlapping flight feathers, folded against the flank.
        oval(-.28,tall?1.139:1.087,t*.267,.663,.284,.161,coat,tall?.49:.33);
        for(let j=0;j<7;j++){
          const a=.1-j*.073,b=.282+.029*sin(j*.8),f=tall?.17:.035;
          const front=[a,1.27+f-.057*j,t*b];
          const back=[-1.44+j*.096,.42-.021*j,t*(.124+.032*j)];
          beam(front,back,.122,j%2?0x262b37:0x303441,.018,8);
        }
        for(let j=0;j<4;j++)for(let k=0;k<4;k++){
          const a=.061-.133*k-.058*j,y=1.234-.034*k-.082*j+(tall?.075:0);
          oval(a,y,t*(.376+.044*sin((k+1)*.65)-.017*j),.161,.062,.033,(k+j)%2?0x303441:0x292d3a,tall?.52:.35,0,7);
        }
      }
      for(let j=-3;j<=3;j++){
        const b=.096*j,end=-1.816+.027*Math.abs(j);
        tube([[-.48,.951,j*.039],[-.973,.697,b*.51],[-1.384,.34,b*.78],[end,grade(end,b)+.044,b]],.083,(j&1)?jet:coat,false,7,8);
      }
      for(let j=0;j<5;j++)beam([.661+j*.045,h-.443,.026],[.486+j*.038,h-.695,.01],.079,ink,.007,6);
      contact(-.213,0,1.87,.86,h-.123);
      contact(-1.431,0,.758,.68,.54);
    }break;
  }
  case 'sf-jax':
    for(const [a,b,t,col] of [[-4,-.8,-.2,red],[-2,1.54,1,blue],[0,-1.3,-.51,gold],[2.3,1.46,.63,0x699348],[4.31,-1.6,.2,0xd46028]]){
      frame(a,b,t);
      around(3,(v,j)=>{
        for(const s of pair){
          const p=[.95*cos(v)*s,.69+.67*s,.95*sin(v)*s];
          beam([0,.69,0],p,.143,col,j===0?.032:.111);
          if(j!==0)oval(...p,.194,.194,.194,col);
        }
      });post(0,0,.6,1.32);
    }break;
  case 'sf-smile':case 'sf-kind':{
    const word=id==='sf-kind'?'K ND':'SM LE';
    const strokes={K:'00 04/02 34/02 30',N:'00 04 30 34',D:'00 04 24 33 31 20 00',S:'34 04 02 32 30 00',
      M:'00 04 1.52 34 30',L:'04 00 30',E:'34 04 00 30/02 22'};
    for(let i=0;i<word.length;i++){
      const c=word[i];
      if(c===' ')continue;
      frame((i-(word.length-1)/2)*1.79,0,0);
      for(const part of strokes[c].split('/')){
        const p=part.split(' ').map(s=>[(Number(s.slice(0,-1))-1.5)*.394,Number(s.at(-1))*.442+.176]);
        for(let j=1;j<p.length;j++){
          const [a,y]=p[j-1],[b,h]=p[j],l=Math.hypot(b-a,h-y),t=Math.atan2(h-y,b-a);
          block((a+b)/2,(y+h)/2,0,l+.335,.347,.55,0x997456,0,t);
          block((a+b)/2,(y+h)/2,.282,l+.305,.324,.02,0xe0c19a,0,t);
        }
      }
      contact(0,0,1.49,.59,2.14);
    }break;
  }
  case 'sf-naga':{
    const col=0x71979a;
    // Three separate crests suggest the underwater length of the body.
    for(let i=0;i<3;i++){
      const a=7.55-i*7.84,r=3.78-i*.28;
      const spine=t=>[a-r*cos(t),-.35+(3.58-i*.56)*sin(t),.68*sin(2*t)];
      tube(path(19,u=>spine(u*PI*19/18)),.91-i*.14,col,false,12,24);
      for(let j=1;j<14;j++){
        const t=j*PI/14,p=spine(t),h=.91-i*.14;
        beam(p,[p[0]+.42,p[1]+h+.66,p[2]],.37,silver,.016,6);
        for(const s of pair)oval(p[0],p[1]+.1,p[2]+s*h*.87,.43,.48,.11,j%2?silver:0x58898a,-.4);
      }
    }
    tube([[-10,0,0],[-11.8,2,.2],[-11.56,4.3,0],[-12.32,5.73,.2]],1.12,col);
    oval(-12.41,5.77,0,1.55,1.13,1.23,silver);
    oval(-13.82,5.38,0,1.29,.64,.93,col,.18);
    for(const s of pair){
      beam([-12,6,s*.64],[-10.99,7.62,s*1.16],.29,bright,.03);
      oval(-13,5.95,s*.96,.35,.29,.2,gold);
      oval(-13.07,5.95,s*1.12,.12,.18,.09,ink);
      tube([[-14.6,5.29,s*.66],[-15,4.3,s*1.28],[-13.6,3.62,s*2.08]],.069,gold);
    }
    break;
  }
  case 'sf-spinner':{
    baseRing(.78,.24);disk(0,0,.21,.24,.34,ink);
    const g=new T.DodecahedronGeometry(1,1),v=g.attributes.position;
    for(let i=0;i<v.count;i++){
      const a=v.getX(i),h=v.getY(i),b=v.getZ(i),s=1+.091*sin(a*8+b*6+h*3.3);
      v.setXYZ(i,(a*1.36-.34*h)*s,Math.max(.41,Math.min(3.05,1.69+1.47*h*s)),b*1.14*s);
    }
    shape(g,0x90867c);post(0,0,1.08,3.02);break;
  }
  case 'sf-seed':
    for(const s of pair){
      frame(.57*s,0);
      function seed(u,v){
        const a=u*PI,h=4.53*v,r=1.81*Math.pow(sin(PI*v),.58)*(1.26-v*.64);
        return [s*r*sin(a),h,r*cos(a)];
      }
      for(let j=0;j<=14;j++)tube(path(18,u=>seed(j/14,u*18/17)),.039,silver);
      for(let j=1;j<14;j++)tube(path(17,u=>seed(u*17/16,j/14)),.038,0xe2c68f);
      oval(.48*s,.46,0,.71,.11,1.23,cream);contact(s*.56,0,1.03,2.4,.52);
    }break;
  case 'sf-axis':{
    // Planes at |x|=2 and |x|+|y|+|z|=3 cut the exact truncated octahedron.
    const verts=[];
    for(let a=-2;a<=2;a++)for(let b=-2;b<=2;b++)for(let c=-2;c<=2;c++)
      if(a*a+b*b+c*c===5)verts.push(new T.Vector3(a,b,c));
    for(const v of verts)for(const u of verts)if(v.distanceToSquared(u)===2&&verts.indexOf(v)<verts.indexOf(u)){
      const at=t=>[1.21*t.x,2.46+1.21*t.y,1.21*t.z];
      rod(at(v),at(u),.073,bronze);
      const mid=v.clone().lerp(u,.5);
      for(const n of [new T.Vector3(Math.sign(mid.x),Math.sign(mid.y),Math.sign(mid.z)),new T.Vector3(...mid.toArray().map(x=>Math.abs(x)===2?Math.sign(x):0))]){
        if(!n.lengthSq())continue;
        const a=at(v),b=at(u),o=at(n.multiplyScalar(n.lengthSq()===1?2:1));
        const A=k=>o.map((v,i)=>v+(a[i]-v)*k),B=k=>o.map((v,i)=>v+(b[i]-v)*k);
        face([a,b,B(.82),A(.82)],0xbb8841);rod(o,a,.026,gold);
        face([A(.3),B(.3),B(.46),A(.46)],bronze);
        rod(A(.52),B(.88),.029,bronze);rod(B(.52),A(.88),.029,bronze);
      }
    }
    post(0,0,2.23,4.84);break;
  }
  case 'sf-octavius':{
    const palette=[0xde713a,0x2396a2,0x289fae,0x523976,0xe9b04f];
    oval(0,1.16,-.51,1,1.02,1.27,palette[1],0,.33);
    around(8,(a,j)=>{
      frame(0,0,a);
      const line=path(24,u=>[.79*sin(5*u+.66)+.42*sin(10*u),.24+.27*cos(6*u)+.4*u,.41+(4.19-.81*Math.abs(sin(a)))*u]);
      tube(line,.246,palette[j%2?1:3],false,9,34);
      line.forEach(([x,h,z],i)=>{
        oval(x,h+.202,z,.158,.059,.129,palette[(j+i)%5],0,0,6);
        if(i%2===0)oval(x+.201,h,z,.069,.105,.083,cream,0,0,6);
      });
    });
    frame();
    for(const s of pair){
      oval(.58*s,1.22,.43,.33,.32,.21,gold);
      eye(.58*s,1.23,.59,.174);
    }
    around(16,(a,i)=>{for(let j=0;j<4;j++){
      const b=.28*j;
      oval(cos(a)*cos(b),1.23+.97*sin(b),-.51+1.25*sin(a)*cos(b),.145,.113,.099,palette[(i+j)%5],0,0,6);
    }});
    post(0,0,1.04,2.1);break;
  }
  case 'sf-whispers':
    baseRing(.74,.52);
    disk(0,0,.5,.93,.22,ink);
    oval(0,2.36,0,.76,1.34,.48,0x634f40);
    for(let i=-5;i<=5;i++)beam([.13*i,1.43+.04*Math.abs(i),.15],[.14*i,3.88-.14*Math.abs(i),.07],.086,i%2?bronze:edge,.063,6);
    for(const s of pair){
      hoop(.32*s,2.65,.48,.22,.066,bronze);
      oval(.31*s,2.65,.46,.19,.078,.1,ink);
      rod([0,3.1,.5],[.7*s,2.83,.32],.065,gold);
      tube([[.4*s,2.86,0],[.75*s,3.53,.12],[.48*s,3.96,0]],.076,edge);
    }
    beam([0,2.19,.78],[0,3.24,.51],.16,bronze,.06,6);
    oval(0,1.8,.44,.34,.078,.1,ink);post(0,0,.68,3.92);break;
  case 'sf-archeology':head(false);break;
  case 'sf-neural':head(true);break;
  case 'sf-launch':{
    const tip=[3.94,3.86,0],heel=[-3.2,.12,0];
    for(const s of pair){
      const ridge=[-3,1.41,.37*s],corner=[-3.84,1.35,2.94*s];
      triangle(tip,ridge,corner,s===1?bright:silver);triangle(tip,ridge,heel,s===1?edge:silver);
      loop([tip,ridge,corner],.048,silver);rod(ridge,heel,.048,silver);
    }
    rod(tip,heel,.063,edge);contact(-2.6,0,1.26,.56,1.56);break;
  }
  case 'sf-unsafe':
    profile([[-2.06,-.2],[-1.6,.68],[-1.26,1.77],[-.58,2.66],[.09,3.19],[1.2,3.86],[.85,2.98],[.69,2.03],[.82,1.35],[1.49,.31],[1.83,-.2]],.48,silver);
    for(let j=0;j<8;j++)beam([-1.58+.298*j,.05,.24],[1.03,3.65,.24],.015,bright,.007,5);
    contact(0,0,3.42,.5,2.85);break;
  case 'sf-penny':{
    const penny=0xb0683e,coin=0xdb9761,dark=0x694637;
    pair.forEach(s=>{
      beam([s*.43,0,0],[s*.4,1.64,0],.18,dark,.215);
      oval(s*.52,.085,.23,.35,.12,.61,dark);
    });
    oval(0,1.69,0,1.29,.91,1.54,penny);
    tube([[0,2,.84],[0,2.78,1.21],[0,3.95,.99],[0,4.48,1.46]],.297,dark);
    oval(0,4.45,1.52,.45,.42,.63,dark);
    oval(0,4.36,2.17,.288,.153,.52,ink);
    for(const s of pair){
      oval(.36*s,4.36,1.51,.105,.19,.32,cream);
      oval(.362*s,4.59,1.77,.061,.064,.071,ink);
      oval(1.67*s,2.78,0,.62,1.8,.38,penny,-s*.74);
      for(let i=0;i<7;i++)oval((1.39+i*.184)*s,3.18+.68*sin(.54*i),-.74+.235*i,.164,.85,.21,i%2?penny:coin,-s*(.36+i*.093));
      for(let j=0;j<6;j++)for(let i=0;i<7;i++)oval((.87+.207*i+.124*j)*s,1.84+.19*i+.34*j,.38,.166,.193,.04,(i+j)%2?coin:penny,0,0,7);
    }
    post(0,0,.92,2.5);break;
  }
  case 'sf-desert':{
    const colors=[0x34859f,0x62b6c3,0x4673a7,0xe68b3c,0x64c8b9,cream];
    function skin(u,v){
      const a=tau*v,r=Math.pow(Math.max(.001,sin(PI*u)),.58)*(1.35-.95*u);
      return [-3.49+u*6.17,1.42+cos(a)*r+.29*sin(4*u),sin(a)*r+.58*sin(u*6)];
    }
    for(let j=0;j<24;j++)for(let k=0;k<16;k++){
      const at=(a,b)=>skin((j+a)/24,(k+b)/16);
      face([at(0,0),at(1,0),at(1,1),at(0,1)],colors[k>=5&&k<=10?5:(k+2*j)%5]);
    }
    profile([[-1.16,2.22],[.14,3.61],[.18,2.81],[.67,2.12]],.15,blue);
    profile([[2.2,1.39],[3.86,2.89],[3.16,1.31],[3.71,.14],[2.17,1.11]],.28,0x288e9c);
    for(const s of pair){
      triangle([-.91,1.44,.4+.8*s],[.17,1.4,.53+.68*s],[.87,.45,.38+2.04*s],blue);
      oval(-2.54,1.96,.46+.74*s,.136,.12,.07,ink);
      for(let j=0;j<4;j++)rod([-1.87+.17*j,1.56,.63+s*.96],[-1.78+.17*j,2.09,.63+s*.96],.026,ink);
    }
    for(const a of [-1,.99])disk(a,0,0,1.55,.13,edge);
    contact(0,0,4.4,1.22,2.12);break;
  }
  case 'sf-pulse':{
    const tint=[0x00b1d6,0x6c54d3,0xf4914a,0xf74899,0x60dcc6,0xb288fa];
    for(let j=0;j<12;j++){
      const a=j*PI/12,b=(j+1)*PI/12;
      function p(t,k,s){return [cos(t)*(2.5+k*1.18),-.12+sin(t)*(4.28+k*1.44),s*(.46+.4*k)]}
      const peak=[3.94*cos((a+b)/2),6.1*sin((a+b)/2),0];
      for(const s of pair){
        const v=[p(a,0,s),p(a,1,s),p(b,1,s),p(b,0,s)];
        v.forEach((q,i)=>triangle(q,v[(i+1)%4],peak,tint[(j+i+(s===1?0:2))%6]));
        loop(v,.044,silver);rod(v[0],peak,.035,bright);
        triangle(v[0],v[3],p(a,0,-s),tint[j%6]);
      }
    }
    pair.forEach(s=>contact(s*3.1,0,1.25,1.69,2.4));break;
  }
  case 'sf-frame':
    for(const s of pair){
      for(let i=0;i<5;i++){
        const c=[0xb37a20,0xefbe51,0x9f6220,0xffdf8a,0xe7a633][i],r=i*.081;
        block(s*(2.23-r),1.83,0,.1,3.66-2*r,i%2?.41:.31,c);
        block(0,1.83+s*(1.78-r),0,4.44-2*r,.1,i%2?.41:.31,c);
      }
      for(const t of pair)for(let j=0;j<6;j++)oval(s*(2.06+.15*cos(j*PI/3)),1.83+t*1.59+.15*sin(j*PI/3),.22,.117,.116,.066,gold);
      contact(s*2.06,0,.46,.44,3.66);
    }contact(0,0,4.46,.46,.38);break;
  case 'sf-atabey':
    oval(.1,2.72,0,1.33,2.64,.92,silver,-.37);
    for(const s of pair){
      for(let j=0;j<10;j++){
        const t=-1+j*.22,r=cos(t),m=1+Math.floor(3*r);
        for(let i=-m;i<=m;i++){
          const u=i/(m+.5),a=1.33*r*u,h=2.64*sin(t);
          oval(.1+.934*a+.358*h,2.72+.934*h-.358*a,s*.926*r*sqrt(1-u*u),.22,.233,.066,(i+j)%2?bright:silver,-.37,0,7);
        }
      }
      oval(1.4,4.45,s*.61,.22,.209,.084,gold);oval(1.4,4.45,s*.675,.123,.109,.076,ink);
      triangle([0,3,s*.92],[.7,2.81,s*.82],[-.6,1.75,s*2.16],edge);
    }
    hoop(1.04,5.03,0,.41,.115,silver,PI/2-.34);
    triangle([-1.19,.15,0],[-2.04,2.92,0],[-.82,2.17,0],edge);
    post(-.45,0,.87,3.91);break;
  case 'sf-louis':
    for(let j=0;j<5;j++){
      const radius=[3.24,3.03,2.6,1.93,.92][j],n=[13,13,12,9,5][j];
      around(n,(a,i)=>{
        if(j<3&&i===0)return;
        const t=a+j*.08;
        frame(radius*sin(t),radius*cos(t),t);
        const w=radius*PI/n+.031,h=.44+.03*sin(13*i);
        const rim=(v,b)=>[w*cos(v),.39+j*.842+h*sin(v),b-.21*j*sin(v)];
        grid(16,1,(u,v)=>rim(tau*u,v*1.1-.55),i%2?0xa25030:0x8e422d);
        for(const s of pair)loop(path(16,u=>rim(tau*u,s*.55)),.025,0xbd7548);
        if(!j)contact(0,0,w*2,1.03,2.32);
      });
    }break;
  case 'sf-lips':
    for(const s of pair)grid(32,10,(u,v)=>{
      const a=Math.abs(2*u-1),t=v*tau;
      const r=(1-a*a)*(s===1?.53+.17*sin(a*PI*1.78):.64);
      return [(2*u-1)*3.26,1.35+s*(.029+r*(1.06+sin(t))+.14*a*a),r*cos(t)];
    },s===1?0xe9273f:0xc51332);
    block(0,.078,0,3.8,.21,1.11,ink);contact(0,0,5.1,1.24,2.4);break;
  case 'sf-cupids-span':{
    // USGS CA_SanFrancisco_1_B23. The limbs meet the berm at very
    // different angles. Use measured centerlines, not a mirrored arc.
    const limbs=[
      [[-3.97,-.54,-8],[-4.12,3.1,-10.31],[-4.37,7.5,-11.8],[-4.76,11.1,-14.51],[-4.91,13.5,-17.1],[-5.7,14.6,-19.54]],
      [[2.21,-.5,8.32],[3.38,2.43,11.42],[4.74,4.27,14.2],[6.05,4.33,16.7],[7.29,3.56,19.3]]
    ];
    const knock=[2.45,18.2,1.18];
    for(const limb of limbs){
      const curve=new T.CatmullRomCurve3(limb.map(p=>new T.Vector3(...p)));
      for(let i=0;i<22;i++){
        const a=curve.getPoint(i/22).toArray(),b=curve.getPoint((i+1)/22).toArray();
        const r=i=>.97-.59*(i/22);
        beam(a,b,r(i),i===18||i===20?0x583529:0xbb6331,r(i+1),12);
      }
      rod(limb.at(-1),knock,.122,0x433b31);
      post(limb[0][0],limb[0][2],1.1,2.45);
    }
    const start=[-3.65,-.58,-2.04],tip=[3.02,20.1,1.45];
    beam(start,tip,.51,0xe7bd73,.46,16);
    function feather(h,w,a){return [start[0]+(h+.58)*.322+w*cos(a),h,start[2]+(h+.58)*.169+w*sin(a)]}
    around(3,a=>{
      a+=PI/2;
      for(let j=0;j<12;j++){
        const h=11.85+j*.62;
        face([feather(h,.36,a),feather(h-1.33,2.84,a),feather(h-.78,2.84,a),feather(h+.57,.36,a)],j%2?0xc52c26:0xe73726);
      }
      triangle(feather(19.19,.35,a),feather(17.94,2.84,a),feather(20.12,.36,a),red);
    });
    post(-3.32,-1.82,.7,3.68);
    break;
  }
  case 'sf-aurora':{
    // A strip of 120 creased triangles closes into an upright wheel.
    // Its plane follows the high returns over the Bayside Plaza basin.
    const pool=0x37808b,teal=0x296677;
    disk(0,0,-.46,.68,3.32,0x64676d,3.33,64);
    disk(0,0,.22,.11,3.28,teal,3.28,64);
    disk(0,0,.33,.035,3.1,pool,3.1,64);
    hoop(0,.318,0,3.19,.095,0xa0a8ad,PI/2,0,64);
    for(const r of [2.3,2.78])hoop(0,.369,0,r,.006,0x78bcc0,PI/2,0,53);
    frame(0,0,1.963);
    const radii=[1.9812,1.414,.827,1.414],depth=[0,.617,0,-.617];
    const point=(j,i)=>{
      const t=tau*(i+(j%2)*.5)/15;
      return [radii[j]*sin(t),2.133+radii[j]*cos(t),depth[j]];
    };
    const colors=[bright,0xc1d1d2,0x859499,silver,0x9baeb3,0xcad7de];
    for(let j=0;j<4;j++)for(let i=0;i<15;i++){
      const k=(j+1)%4,m=i+j%2;
      const a=point(j,i),b=point(j,i+1),c=point(k,m),d=point(k,m-1);
      triangle(a,b,c,colors[(i+2*j)%6]);
      triangle(a,c,d,colors[(i+2*j+3)%6]);
      rod(a,c,.008,0x839297);
    }
    // Thin falling threads break into rings in the tiled pool.
    for(const side of pair)for(let i=0;i<5;i++){
      const a=side*(1.69+i*.066),b=.15*sin(i*1.63);
      beam([a,.367,b],[a,2.14-.12*i,b],.012,0x9fd3dc,.006,5);
      if(i%2===0)hoop(a,.37,b,.093+.011*i,.007,0xa0e3ed,PI/2,0,16);
    }
    post(0,0,3.27,.39);
    contact(0,0,3.96,1.18,4.11);
    break;
  }
  case 'sf-buckyball':{
    if(store){
      // The tidal mask runs over the pier. Drape only the plaza apron
      // within Pier 15 (way 1390720125), outside the rotating miniature.
      const panel=(u,v)=>{
        const a=-15.68+u*38+v*12.8,b=-4.49-u*12.48+v*18.44;
        return [a,grade(a,b)+.088,b];
      };
      for(let i=0;i<20;i++)for(let j=0;j<12;j++){
        const u=i/20,v=j/12,r=(i+1)/20,t=(j+1)/12;
        const a=panel(u,v),b=panel(u,t),c=panel(r,t),d=panel(r,v);
        face([a,b,c,d],[0xb4b1a8,0xb9b5ac,0xafaead,0xb4b0a9][(i*3+j*7)%4]);
        if(j===0){
          face([a,d,[d[0],d[1]-.76,d[2]],[a[0],a[1]-.76,a[2]]],0x514f48);
          const above=(p,h)=>[p[0],p[1]+h,p[2]];
          for(const h of [.54,1.13])rod(above(a,h),above(d,h),.033,edge);
          rod(a,above(a,1.14),.051,edge);
        }
      }
    }
    const raw=new T.IcosahedronGeometry(1,0),q=raw.attributes.position,pts=[];
    for(let j=0;j<q.count;j++){
      const p=new T.Vector3().fromBufferAttribute(q,j);
      if(!pts.some(v=>v.distanceTo(p)<.001))pts.push(p);
    }
    raw.dispose();
    const cut=[];
    for(const v of pts)for(const w of pts)if(v.distanceTo(w)>0&&v.distanceTo(w)<1.1)cut.push(v.clone().lerp(w,1/3).normalize());
    for(const r of [2.19,3.74]){
      const at=p=>[r*p.x,3.87+r*p.y,r*p.z];
      cut.forEach((a,i)=>{
        for(let j=0;j<i;j++){
          const b=cut[j];if(a.distanceTo(b)>.43)continue;
          const c=[0x6ee5fb,0xbd9ffb,0x60cddb,0x506df6,0xf2c7ff][(i+j)%5];
          rod(at(a),at(b),.073,c);
        }
        oval(...at(a),.089,.089,.089,ink,0,0,5);
      });
    }
    baseRing(1.34,.386);
    for(const p of cut)if(p.y<-.925)rod([p.x*3.74,.337,p.z*3.74],[p.x*3.74,3.87+p.y*3.74,p.z*3.74],.09,ink);
    post(0,0,3.29,7.62);break;
  }
  case 'sf-skygate':
    for(let j=0;j<3;j++){
      const pts=path(61,u=>{
        const t=u*61/60*PI,r=.92*sin(t)+.19,a=j*tau/3+4.6*t;
        return [(5.31+r*cos(a))*cos(t),-.21+(7.42+r*cos(a))*sin(t),r*sin(a)];
      });
      tube(pts,.209,[silver,bright,0x91a7b3][j],false,9,68);
    }
    pair.forEach(s=>post(s*5.31,0,.7,3.7));break;
  case 'sf-seeing':
    // Centers fitted to 133 survey returns across the five mirror caps.
    for(const [east,south] of seeingCenters){
      frame(east,south,Math.atan2(east,south));
      // Mirror plane faces the center, truncating the inward pole.
      grid(32,18,(u,v)=>{
        const t=2.08*v,r=2.4*sin(t);
        return [r*cos(tau*u),2.4+r*sin(tau*u),2.4*cos(t)];
      },0x849eae);
      const p=path(48,u=>[2.1*sin(tau*u),2.4+2.1*cos(tau*u),-1.17]);
      face(p,0xd2e8ef);hoop(0,2.4,-1.18,2.09,.066,bright);
      post(0,0,2.31,4.8);
    }break;
  case 'sf-barnacles':
    for(const [a,b,r,h] of [[-3,-.4,1.23,.82],[-1.34,1,.89,.51],[-.65,-1.46,1.06,.84],[1.06,-.23,1.1,.73],[3.16,-.85,.84,.93],[2.6,1.21,1.02,.49]]){
      disk(a,b,-.08,h+.08,r,0xb4aa99,r*.8,9);
      disk(a,b,h,.028,r*.55,edge,r*.54,9);
      disk(a,b,h+.028,.012,r*.46,0x574e47,r*.46,9);
      post(a,b,r*.9,h);
    }break;
  case 'sf-islais':
    baseRing(1.58,.19);
    function water(t,u){
      const a=t+1.4*u,r=.69+.18*cos(4*a)+u*(.63+.32*sin(3*t));
      return [cos(a)*r,.18+u*(5.36+.56*sin(3*t)),sin(a)*r];
    }
    grid(42,10,(u,v)=>water(tau*u,v),0x0671ad);
    around(33,(t,i)=>{
      const curve=path(10,u=>{const [a,h,b]=water(t,u*10/9);return [a*1.16,h,b*1.16]});
      tube(curve,.042,i%2?silver:bright,false,5,13);
    });
    post(0,0,1.09,5.81);break;
  case 'sf-hilltop':
    baseRing(11,.08);
    for(let i=0;i<4;i++){
      const r=10-i*.62;
      hoop(0,.12+i*.114,0,r,.25,0xa89885,PI/2);
    }
    for(const s of pair){
      triangle([.66*s,.14,8.5],[.66*s,.14,-7.6],[.095*s,21.34,-9.43],0xf7c32b);
      beam([.68*s,.12,8.46],[.08*s,21.36,-9.48],.24,0xfde03f,.19);
    }
    face([[-.66,.14,-7.6],[.66,.14,-7.6],[.095,21.34,-9.43],[-.095,21.34,-9.43]],0xf3ab13);
    contact(0,.21,1.4,16.2,8);break;
  case 'sf-ingleside':
    disk(0,0,-.13,.3,5.18,0xdecdb1);
    hoop(0,.19,0,5.04,.137,cream,PI/2);
    for(let i=-6;i<=6;i++){
      const a=Math.atan2(.61*sin(i*PI/12),cos(i*PI/12));
      frame(0,0,a);
      block(0,.191,-3.18,.049,.036,2.47,0x867364);
      block(0,.206,-4.61,.14,.05,.39,0x7d6b5a);
    }
    frame();
    for(const s of pair){
      triangle([.31*s,.19,3.4],[.31*s,.19,-3.3],[.31*s,5.18,-3.3],cream);
      beam([.31*s,.26,3.44],[.31*s,5.16,-3.31],.12,0xc2b099);
    }
    face([[-.31,.19,3.4],[.31,.19,3.4],[.31,5.18,-3.3],[-.31,5.18,-3.3]],0xf5ebda);
    block(0,2.61,-3.32,.72,5.1,.19,cream);
    contact(0,0,.75,6.7,3.12);break;
  default:return;
  }
  const g=new T.BufferGeometry();
  g.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  g.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  g.setIndex(indices);g.computeVertexNormals();
  const metal=['sf-skygate','sf-seeing','sf-aurora','sf-islais','sf-atabey'].includes(id);
  const mat=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:metal?.26:.62,metalness:metal?.49:.14});
  if(id==='sf-seeing'){
    // The five mirrors share one draw. Reflect the other surveyed spheres
    // analytically and approximate the surrounding plaza, avoiding five
    // secondary cameras. The journal turns the entire group, so use the
    // object's local axes throughout.
    mat.onBeforeCompile=shader=>{
      shader.uniforms.plazaCenters={value:seeingCenters.map(([a,b])=>new T.Vector3(a,2.4,b))};
      const vs='varying vec3 plazaPosition,plazaNormal,plazaEye;\n';
      shader.vertexShader=vs+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        plazaPosition=position;
        plazaNormal=normal;
        vec3 sight=cameraPosition-(modelMatrix*vec4(position,1.)).xyz;
        plazaEye=sight*mat3(modelMatrix);
      `);
      shader.fragmentShader=vs+'uniform vec3 plazaCenters[5];\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        vec3 incident=-normalize(plazaEye);
        vec3 ray=reflect(incident,normalize(plazaNormal));
        float heading=ray.x*4.5+ray.z*2.7;
        float roof=0.08+0.19*step(0.2,sin(heading))+0.24*step(0.45,cos(heading*1.7));
        vec3 glass=mix(vec3(0.106,0.136,0.16),vec3(0.59,0.52,0.46),smoothstep(-0.4,0.47,sin(heading*3.)));
        vec3 tile=mix(vec3(0.20,0.21,0.24),vec3(0.58,0.52,0.43),smoothstep(-1.,-0.08,ray.y));
        vec3 reflected=mix(tile,glass,smoothstep(-0.1,0.01,ray.y));
        vec3 sky=mix(vec3(0.85,0.92,1.),vec3(0.12,0.38,0.70),max(0.,ray.y));
        reflected=mix(reflected,sky,smoothstep(roof-0.06,roof+0.06,ray.y));
        // The inward circular panes have a sharper reflection than the shell.
        float pane=step(0.52,diffuseColor.r);
        if(pane>0.5){
          for(int i=0;i<5;i++){
            vec3 delta=plazaCenters[i]-plazaPosition;
            float depth=dot(delta,ray);
            float r2=dot(delta,delta)-depth*depth;
            float hit=step(2.5,depth)*(1.-smoothstep(5.42,5.9,r2));
            vec3 shell=mix(vec3(0.13,0.18,0.23),vec3(0.63,0.78,0.86),smoothstep(-0.55,1.2,depth*ray.y-delta.y));
            reflected=mix(reflected,mix(shell,vec3(.93,.98,1.),smoothstep(4.6,5.42,r2)),hit);
          }
        }
        float light=clamp(.32+dot(outgoingLight,vec3(.57,1.14,.19)),.32,1.);
        outgoingLight=mix(outgoingLight,reflected*light,.68+.21*pane);
        if(diffuseColor.r>.83)outgoingLight+=vec3(.75,.82,.88);
        #include <opaque_fragment>
      `);
    };
  }
  const mesh=new T.Mesh(g,mat);
  mesh.position.set(x,base,z);mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  g.addEventListener('dispose',()=>mat.dispose());parent.add(mesh);
}
