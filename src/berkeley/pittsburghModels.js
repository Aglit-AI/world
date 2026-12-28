import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

export function pittsburgh({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,block,contact,beam,face}=g;
  const seam=0x637079, glint=0xe0e8e9, silver=0xb5c1c7;

  // Keep a level plinth over the sampled grade, extending only its skirt.
  function slab(w,d,h,c){
    const low=Math.min(0,...[-1,1].flatMap(a=>[-1,1].map(b=>grade(a*w/2,b*d/2))))-.06;
    block(0,(h+low)/2,0,w,h-low,d,c);
    contact(0,0,w,d,h);
  }

  switch(id){
    case 'pittsburgh-five-factors':{
      // The five folded skins share a low rectangular bed. Each ridge
      // runs obliquely between the narrower and wider ends of its face.
      frame(0,0,.29);
      slab(6.2,4.35,.115,0x988c7e);
      for(const a of [-1.55,0,1.55])block(a,.116,0,.009,.002,4.33,0x716b62);
      for(const b of [-.72,.72])block(0,.116,b,6.18,.002,.009,0x716b62);
      function marker(a,b,turn,h,w,d,top,shift,fall,ridge){
        frame(a,b,turn);
        const ring=(y,u,v,dx,dy)=>[
          [dx-u,y-dy,-v],[dx+u,y+dy,-v],[dx+u,y+dy,v],[dx-u,y-dy,v]
        ];
        const base=ring(.118,w/2,d/2,0,0);
        const cap=ring(h,top/2,d*.46,shift,fall);
        for(const p of cap)p[2]+=(p[0]-shift)*(ridge?.31:-.26);
        face(cap,glint);
        for(let j=0;j<4;j++){
          const k=(j+1)%4;
          const p=base[j],q=base[k],r=cap[k],s=cap[j];
          // Alternating triangular facets stay flat even at the sloping cap.
          const reverse=(j+ridge)%2;
          face(reverse?[p,q,s]:[p,q,r],[silver,0x96a6ab,0xa6b2b7,seam][j]);
          face(reverse?[s,q,r]:[p,r,s],[0x909fa4,0x70808b,glint,0x94a2a6][j]);
          beam(p,s,.009,glint,.009,4);
          beam(s,r,.012,silver,.012,4);
          beam(reverse?q:p,reverse?s:r,.007,0x89969c,.007,4);
        }
        block(0,.134,0,w+.045,.038,d+.045,seam);
        contact(shift*.21,0,Math.max(w,top)+Math.abs(shift)*.56,d,h);
      }
      marker(-2.29,-.57,-.12,2.88,.98,.58,.50,.21,.16,1);
      marker(-.92,-1.13,1.21,3.12,.58,.66,1.03,-.48,-.19,0);
      marker(-.38,.14,-.79,2.66,.84,.54,.21,-.46,.12,1);
      marker(1.53,-1.24,.62,3.03,.69,.52,.91,.41,-.08,1);
      marker(1.79,.72,.12,3.42,.93,.68,.66,-.46,.13,0);
      break;
    }
    case 'pittsburgh-steelcityscape':{
      frame(0,0,-.61);
      slab(3.26,2.64,.14,0x8b8580);
      // Rolled rectangular stock. Connect the four broad faces separately
      // so the inner satin edges remain legible through the openings.
      function loop(a,y,b,w,h,r,band,depth,roll,yaw,tilt){
        const {sin,cos,PI}=Math;
        function point(u,v,t){
          const U=u*cos(roll)-v*sin(roll), V=u*sin(roll)+v*cos(roll);
          const Z=t*cos(tilt)+V*sin(tilt);
          return [a+U*cos(yaw)+Z*sin(yaw),y+V*cos(tilt)-t*sin(tilt),b+Z*cos(yaw)-U*sin(yaw)];
        }
        const rings=[];
        for(let j=0;j<4;j++)for(let k=0;k<=6;k++){
          const theta=(j+k/6)*PI/2;
          const cx=(j===0||j===3?1:-1)*(w/2-r),cy=(j<2?1:-1)*(h/2-r);
          rings.push([[0,1],[band,1],[band,-1],[0,-1]].map(([d,s])=>
            point(cx+(r-d)*cos(theta),cy+(r-d)*sin(theta),s*depth/2)));
        }
        rings.forEach((p,i)=>{
          const q=rings[(i+1)%rings.length];
          for(let j=0;j<4;j++){
            const k=(j+1)%4;
            face([p[j],p[k],q[k],q[j]],[glint,0x85939b,silver,0xa9b2b3][j]);
          }
        });
      }
      // The upright narrows toward the cluster, with a broad shoe at grade.
      const section=(y,w,d)=>[[-w,-d],[w,-d],[w,d],[-w,d]].map(([a,b])=>[a+.73,y,b-.26]);
      const shoe=section(.14,.32,.26),neck=section(3.67,.135,.14);
      for(let j=0;j<4;j++){
        const k=(j+1)%4;
        face([shoe[j],shoe[k],neck[k],neck[j]],[seam,silver,glint,0x94a2aa][j]);
      }
      face(neck,silver);
      contact(.73,-.26,.64,.52,3.67);
      loop(-.25,1.08,.12,1.98,1.88,.39,.11,.28,0,.12,0);
      loop(-.62,.98,.56,1.27,1.30,.39,.105,.48,.46,-.63,.34);
      loop(-.66,.99,.52,.89,.94,.405,.08,.53,.46,-.63,.34);
      contact(-.62,.53,1.38,.92,1.65,-.63);
      contact(-1.18,.23,.14,.3,1.94,.12);
      contact(-.25,.12,1.93,.29,2.02,.12,1.91);
      loop(.73,1.13,-.3,1.82,1.98,.43,.12,.25,-.04,1.39,0);
      contact(.73,-.3,1.82,.26,2.12,1.39);
      loop(.06,2.89,.18,1.89,1.99,.37,.13,.28,.49,-.37,.09);
      loop(.12,3.23,-.16,2.12,1.75,.38,.128,.25,-.22,1.03,-.19);
      loop(.22,3.57,.08,2.44,1.89,.37,.11,.22,.07,-.19,1.18);
      loop(.18,4.40,-.11,1.51,1.45,.31,.113,.20,.73,.12,.08);
      contact(.12,.04,1.92,1.34,4.04,0,1.86);
      break;
    }
    case 'pittsburgh-january-sprinter':{
      // A suspended shallow saddle, built in strips to carry the rippled
      // highlight up the ends and break it at the folded, split corner.
      frame(0,0,-.45);
      slab(4.24,3.51,.095,0x988d80);
      block(.06,.275,-.11,1.33,.36,1.21,0x535851);
      const stripes=[0xb7bfb9,0xc4c9c5,0x969f9e,0xd2d7d4,0xb3b9b7,0x8d9b99];
      function profile(u,v,t){
        const bulge=1-u*u;
        const a=u*1.74-.085*v*v*u;
        const b=1.29*v+.055*bulge-.12*u;
        const fold=Math.exp(-(((u-.31)*11)**2))*Math.max(0,v);
        return [a,.43+.29*u*u+.082*v*v+.085*u*v+t*(.59+.047*v)-fold*.12,b+.06*fold];
      }
      const levels=[0,.065,.18,.31,.47,.68,.76,.9,1];
      for(let i=0;i<32;i++){
        const u=i/16-1,U=u+.0625;
        for(let j=0;j<16;j++){
          const v=j/8-1,V=v+.125;
          for(const t of [0,1])face([profile(u,v,t),profile(U,v,t),profile(U,V,t),profile(u,V,t)],
            t?stripes[(j+2)%6]:seam);
        }
        for(const v of [-1,1])for(let j=1;j<levels.length;j++){
          const t=levels[j-1],T=levels[j];
          face([profile(u,v,t),profile(U,v,t),profile(U,v,T),profile(u,v,T)],stripes[(j+3)%6]);
        }
      }
      for(const u of [-1,1])for(let j=1;j<levels.length;j++){
        const t=levels[j-1],T=levels[j];
        g.grid(14,1,(v,k)=>profile(u,v*2-1,t+(T-t)*k),stripes[j%6]);
      }
      // Blunt pleats fan across the near lip, exposing a deep dark crease.
      for(let i=-3;i<=3;i++){
        const u=.31+i*.052;
        const a=profile(u,1,1),b=profile(u,1,0);
        b[0]+=i*.055;b[1]-=.07;b[2]+=.068;
        a[2]+=.023;
        face([a,b,[b[0]+.119,b[1],b[2]-.046],[a[0]+.09,a[1],a[2]-.02]],i===0?seam:stripes[i+3]||silver);
        beam(a,b,.009,glint,.009,4);
      }
      contact(0,.04,3.48,2.65,1.46,0,.4);
      contact(.06,-.11,1.33,1.21,.46);
      break;
    }
    case 'pittsburgh-sculpturescape':{
      // Yellow box sections traced in plan on the Frank Curto lawn.
      // The short sides of each rectangular contact follow its own beam.
      const foot=(a,b)=>[a,grade(a,b)+.14,b];
      function girder(p,q,w=.42){
        const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2];
        const run=Math.hypot(dx,dz),len=Math.hypot(run,dy);
        const yaw=Math.atan2(-dz,dx),tilt=Math.atan2(dy,run);
        const mid=p.map((v,i)=>(v+q[i])/2);
        block(...mid,len,w,w,0xe9a322,yaw,tilt);
        for(const sign of [-1,1]){
          const edge=P=>[P[0]+sign*dz/run*w*.48-dx/run*dy/len*w*.48,
            P[1]+run/len*w*.48,P[2]-sign*dx/run*w*.48-dz/run*dy/len*w*.48];
          beam(edge(p),edge(q),.013,0xffce55,.013,4);
        }
        const count=Math.ceil(run/.66);
        for(let i=0;i<count;i++){
          const t=(i+.5)/count, h=p[1]+dy*t,dh=Math.abs(dy)/(2*count)+w*.52;
          contact(p[0]+t*dx,p[2]+t*dz,run/count+.05,w,h+dh,yaw,h-dh);
        }
      }
      const heel=foot(-7.35,2.37),peak=[2.23,2.61,-4.33],joint=[4.42,1.6,-1.32];
      girder(foot(11.32,-7.39),joint);
      girder(joint,peak);
      girder(peak,heel);
      girder(foot(-9.56,1.06),heel,.39);
      girder(foot(-4.36,.42),[4.59,1.68,-1.34]);
      girder(foot(7.58,.21),[4.08,1.81,-1.57]);
      girder(foot(-3.19,1.26),[-5.71,3.98,-3.91],.46);
      girder(foot(-1.33,-.75),[-1.95,5.83,-4.06],.46);
      break;
    }
    case 'pittsburgh-cubed-tension':{
      // Rust-red twins face across a dark slot. The lower outer corners
      // turn through a quarter circle and stop short of the top block.
      frame(0,0,.24);
      const red=0xc7352c,hot=0xde4737,shadow=0x86241e;
      const h=grade(0,0);
      block(0,h+.035,0,1.48,.12,1.32,0x45423b);
      function panel(points,z0,z1,ink){
        const front=points.map(([a,y])=>[a,y+h,z1]),back=points.map(([a,y])=>[a,y+h,z0]);
        face(front,ink);face(back,ink);
        for(let j=0;j<points.length;j++){
          const k=(j+1)%points.length;
          face([front[j],back[j],back[k],front[k]],points[k][0]<points[j][0]?hot:red);
        }
      }
      for(const side of [-1,1]){
        const lo=side>0?.085:-1.12,hi=side>0?1.12:-.085;
        const boundary=[[-1.19,.92]];
        for(let j=1;j<=12;j++){
          const t=Math.PI*j/24;
          boundary.push([-.33-.86*Math.cos(t),.92-.86*Math.sin(t)]);
        }
        boundary.push([1.19,.06],[1.19,1.08],[-1.19,1.08]);
        panel(boundary,lo,hi,red);
        block(-.79,h+1.71,(lo+hi)/2,.8,1.27,hi-lo,red);
        block(.605,h+1.945,(lo+hi)/2,1.17,1.09,hi-lo,side>0?hot:red);
        block(-.19,h+1.89,(lo+hi)/2,.44,.59,.69,shadow);
        contact(0,(lo+hi)/2,2.38,hi-lo,h+1.08);
        contact(-.79,(lo+hi)/2,.8,hi-lo,h+2.35);
        contact(.605,(lo+hi)/2,1.17,hi-lo,h+2.49,0,h+1.4);
      }
      block(-.68,h+1.1,0,.42,1.68,.19,shadow);
      break;
    }
    case 'pittsburgh-hiker':{
      const {disk,oval,post}=g;
      const patina=0x49544e,deep=0x2c3632,rub=0x687364,granite=0xb1a28f;
      frame(0,0,-2.78);
      const o=(a,y,b,w,h,d,c=patina,r=0,p=0)=>oval(a,y,b,w,h,d,c,r,p,8);
      const rod=(p,q,r,c=patina,t=r)=>beam(p,q,r,c,t,7);
      const rim=(y,h,r,t,c)=>disk(0,0,y,h,r,c,t,24);
      rim(-.12,.28,1.21,1.21,granite);
      rim(.16,.18,1.17,1.03,0xa39888);
      rim(.34,.09,1.03,1.03,granite);
      rim(.43,1.04,1.01,.87,granite);
      rim(1.47,.1,.92,.99,0x9e9181);
      rim(1.57,.14,1,1,granite);
      rim(1.71,.095,.84,.76,deep);
      rim(1.805,.105,.72,.68,patina);
      post(0,0,1.18,1.81);
      post(0,0,.62,4.76,1.8);
      block(0,1.06,.945,1.02,.42,.085,deep);
      for(const s of [-1,1]){
        for(let i=0;i<5;i++)rod([s*(.64+i*.041),.5,.69-i*.042],[s*(.59+i*.041),1.39,.64-i*.042],.022,0xc2b5a0);
        for(let j=0;j<7;j++)o(s*(.12+.07*j),.57+.02*j*j,.985-.031*j,.036,.087,.022,0xd1c4ae,s*(1.19-j*.145));
        for(const y of [.905,1.215])o(s*.456,y,.995,.019,.019,.014,rub);
      }
      // One knee is loose, the other leg bears the thrust of the hip.
      for(const s of [-1,1]){
        const a=s<0?-.36:.29,b=s<0?.14:-.14;
        o(a,1.985,b+.075,.137,.098,.268,deep,s*.08);
        rod([a,1.97,b],[a,2.25,b],.117,deep,.104);
        const knee=[s<0?-.285:.24,2.61,b+.075];
        rod([a,2.18,b],knee,.1,patina,.135);
        rod(knee,[.06+s*.175,3.32,-.04],.146,patina,.213);
        o(...knee,.153,.166,.149);
        for(let j=0;j<4;j++)o(knee[0],2.59+j*.066,knee[2]-.018,.164,.043,.158,j%2?rub:patina,s*(.16-j*.098));
        for(let i=0;i<3;i++)rod([a-.068,2.066+i*.04,b+.098],[a+.065,2.073+i*.04,b+.106],.009,rub);
      }
      o(.054,3.26,-.04,.36,.261,.226);
      rod([.05,3.27,-.04],[-.075,3.92,0],.268,patina,.344);
      o(-.066,3.89,0,.463,.231,.238);
      for(let j=0;j<4;j++)o(.013,3.49+j*.076,0,.33,.082,.256,j%2?patina:deep,.11-j*.072);
      o(.044,3.385,-.012,.354,.082,.263,deep,.065);
      block(.05,3.39,.252,.139,.096,.027,rub);
      for(let i=0;i<8;i++)block(-.29+i*.033,3.38,.203+i*.005,.026,.12,.044,0x596154);
      rod([-.39,3.38,.102],[.228,4.037,.17],.065,deep,.061);
      rod([-.34,3.4,-.14],[.221,4.025,-.172],.06,deep);
      // Rolled sleeves and the projecting left elbow, hand braced on belt.
      for(const s of [-1,1]){
        const shoulder=[-.07+s*.36,3.941,.01];
        const elbow=s===1?[.595,3.754,-.046]:[-.565,3.60,-.08];
        const wrist=s===1?[.34,3.415,.06]:[-.478,3.19,.172];
        rod(shoulder,elbow,.16,patina,.108);
        o(...shoulder,.145,.152,.156);
        o(...elbow,.122,.107,.125,rub);
        rod(elbow,wrist,.097,patina,.065);
        o(...wrist,.081,.105,.074);
        for(let j=0;j<4;j++){
          const [a,y,b]=wrist;
          rod([a-.044+j*.026,y-.01,b+.054],[a-.061+j*.027,y-.109,b+.036],.015,rub,.012);
        }
      }
      // Long rifle alongside the dropped arm, butt on the bronze ground.
      rod([-.585,1.88,.13],[-.499,2.88,.226],.081,deep,.048);
      rod([-.499,2.86,.226],[-.429,3.91,.291],.034,deep,.023);
      rod([-.461,3.38,.265],[-.433,3.83,.293],.042,patina,.034);
      rod([-.074,3.97,0],[-.123,4.28,.058],.132);
      o(-.14,4.334,.092,.185,.24,.194,patina,.12,.22);
      o(-.156,4.233,.166,.138,.124,.127);
      for(const s of [-1,1]){
        o(-.14+s*.177,4.324,.087,.034,.057,.034,rub);
        o(-.168+s*.072,4.35,.26,.055,.021,.018,deep);
        o(-.164+s*.075,4.383,.257,.069,.021,.027,rub,s*.16);
      }
      rod([-.174,4.364,.269],[-.187,4.28,.322],.022,rub,.034);
      o(-.174,4.216,.28,.065,.012,.009,deep);
      o(-.139,4.49,.079,.355,.033,.338,deep,.11,.19);
      o(-.139,4.573,.055,.211,.15,.217,patina,.13,.08);
      o(-.136,4.521,.055,.232,.047,.224,deep,.13,.08);
      o(-.155,4.686,.047,.109,.073,.126,patina);
      break;
    }
    case 'pittsburgh-washington-memorial':{
      frame(0,0,Math.PI/2);
      const pale=0xd7cbb8, ash=0xafa698,cut=0x887e72;
      const o=(a,y,b,w,h,d,c=pale,r=0,t=0)=>g.oval(a,y,b,w,h,d,c,r,t,8);
      const line=(p,q,r,c=pale,t=r)=>beam(p,q,r,c,t,7);
      slab(4.93,2.76,.24,ash);
      for(const [y,h,w,d,c] of [[.24,.23,4.7,2.54,pale],[.47,.11,4.55,2.42,ash],[.58,1.77,4.31,2.24,pale],[2.35,.14,4.52,2.39,ash],[2.49,.17,4.66,2.51,pale],[2.66,.29,4.18,2.15,pale]]){
        block(0,y+h/2,0,w,h,d,c);
      }
      contact(0,0,4.41,2.33,2.95);
      // Wings and crossed standards stand proud of the recessed panels.
      for(const s of [-1,1]){
        const b=s*1.133;
        block(0,1.48,b,2.42,1.35,.043,ash);
        o(0,1.49,b,.17,.32,.114);
        o(.09,1.768,b,.122,.092,.132);
        for(const a of [-1,1]){
          block(1.67*a,1.47,b,.675,1.38,.04,ash);
          line([a*.84,.944,b],[a*-.864,1.922,b],.042,pale);
          for(let k=0;k<7;k++){
            line([a*.095,1.57,b+s*.064],[a*(.46+k*.093),1.7+.22*Math.sin(k*.398),b+s*.075],.058,pale,.028);
            o(a*1.67+.171*Math.cos(k*.897),1.5+.39*Math.sin(k*.897),b+s*.055,.079,.135,.06,pale,k*.897);
          }
        }
        for(const j of [-1,1])line([2.18*s,.94,.5*j],[2.18*s,1.94,0],.053,ash);
        line([2.18*s,1.61,-.43],[2.18*s,1.22,0],.052,ash);
        line([2.18*s,1.22,0],[2.18*s,1.61,.43],.052,ash);
      }
      // Broad haunch, tucked belly, deep breast, arched neck and lowered head.
      o(-.18,4.545,0,1.228,.547,.482);
      o(-1.045,4.596,0,.581,.607,.531);
      o(.713,4.616,0,.626,.679,.532);
      o(1.027,5.088,0,.446,.786,.408,pale,-.431);
      o(1.349,5.563,0,.451,.326,.297,pale,-.188);
      o(1.646,5.273,0,.232,.492,.232,pale,.411);
      o(1.807,4.947,0,.215,.172,.213);
      for(let j=0;j<8;j++)o(.669+.084*j,4.973+.11*j,-.074,.146,.211,.281,ash,-.36);
      for(const s of [-1,1]){
        line([1.293,5.754,s*.118],[1.268,6.029,s*.192],.083,pale,.016);
        o(1.573,5.523,s*.243,.057,.047,.029,cut);
        o(1.89,4.99,s*.17,.043,.03,.022,cut);
        line([1.396,5.75,s*.253],[1.756,5.038,s*.226],.028,ash);
        g.tube([[1.778,5.024,s*.237],[1.476,4.913,s*.36],[.889,5.069,s*.441],[.418,5.523,s*.117]],.024,ash,false,5,12);
      }
      function leg(a,b,k,f,hoof){
        const start=[a,4.461,b];
        line(start,k,.237,pale,.124);
        o(...k,.141,.143,.121);
        line(k,f,.108,pale,.073);
        line(f,hoof,.08,pale,.107);
        o(...hoof,.148,.09,.108,ash);
      }
      leg(-1.104,.29,[-1.359,3.76,.33],[-1.215,3.187,.344],[-1.117,3.012,.342]);
      leg(-.926,-.314,[-.741,3.713,-.315],[-.392,3.132,-.325],[-.278,3.015,-.321]);
      leg(.91,-.289,[1.12,3.787,-.31],[1.338,3.168,-.31],[1.448,3.013,-.31]);
      leg(.924,.329,[1.353,3.984,.352],[1.257,3.592,.357],[1.306,3.398,.359]);
      for(let k=-1;k<=1;k++)g.tube([[-1.343,4.88,k*.071],[-1.727,4.68,k*.074],[-1.791,4.006,k*.087],[-1.617,3.46,k*.067],[-1.682,3.209,k*.052]],.085,ash,false,6,13);
      // Seated coat tails, breeches, heels and separate stirrup straps.
      o(-.19,5.015,0,.713,.199,.585,ash);
      for(const s of [-1,1]){
        o(-.239,4.889,s*.467,.531,.366,.109,ash);
        line([-.17,5.26,s*.165],[.332,4.937,s*.59],.186,pale,.142);
        line([.332,4.937,s*.59],[.193,4.255,s*.626],.121,ash,.095);
        o(.297,4.223,s*.632,.213,.094,.119,ash);
        line([-.125,5.073,s*.591],[.178,4.134,s*.673],.027,pale);
        o(-.422,5.185,s*.302,.438,.103,.216,pale,.16);
      }
      line([-.126,5.139,0],[-.192,5.991,0],.267,pale,.326);
      o(-.181,5.955,0,.247,.193,.431);
      for(const s of [-1,1]){
        const elbow=s===1?[-.129,5.551,.449]:[.068,5.623,-.354];
        line([-.176,5.994,s*.307],elbow,.132,pale,.101);
        line(elbow,[.388,5.565,s*.092],.102,pale,.069);
        o(.393,5.557,s*.09,.108,.079,.072);
        line([.054,5.964,s*.152],[.126,5.546,0],.041,ash);
      }
      line([-.17,6,0],[-.137,6.297,0],.121);
      o(-.123,6.369,0,.19,.243,.176);
      o(.007,6.295,0,.101,.139,.14);
      o(.082,6.355,0,.061,.049,.038);
      for(const s of [-1,1]){
        o(.029,6.411,.09*s,.032,.017,.036,cut);
        o(-.226,6.392,.132*s,.103,.142,.061,ash);
      }
      o(-.33,6.23,0,.091,.142,.11,ash);
      o(-.14,6.553,0,.303,.051,.307,ash);
      o(-.155,6.635,0,.178,.121,.197);
      contact(-.021,0,3.575,1.325,5.1,0,2.95);
      contact(-.108,0,1.13,1.02,6.76,0,5.05);
      break;
    }
    case 'pittsburgh-mountaintop':{
      frame(0,0,-.24);
      const mortar=0xaaa293;
      slab(.84,.84,.085,mortar);
      block(0,.645,0,.746,1.12,.746,mortar);
      // Running bond, with half bricks at alternate corners.
      for(let row=0;row<14;row++)for(let j=0;j<4+(row%2);j++){
        const odd=(row+j)%2;
        const col=[0x944935,0x9f543e,0x874334,0xa85c47][(row*7+j)%4];
        for(const side of [-1,1]){
          const y=.125+row*.08,u=Math.max(-.3325,Math.min(.3325,(j-1.5-(row%2)*.5)*.19)),w=Math.abs(u)>.32?.087:.182;
          block(u,y,side*.375,w,.071,.018,col);
          block(side*.375,y,u,.018,.071,w,odd?col:0x914837);
        }
      }
      block(0,1.237,0,.86,.074,.86,0xc5c1b6);
      block(0,1.295,0,.91,.052,.91,0x878989);
      block(0,.972,.392,.195,.228,.022,0xb69a72);
      // Ridge drifts from the foot to the left shoulder and back to the peak.
      const stone=[0x99938b,0xc8bfb2,0xbcb2a6,0x968b81,0x797571,0xada79f];
      let previous;
      for(const [y,a,w,d,r] of [[1.32,0,.139,.16,.02],[1.64,.008,.146,.184,.013],[2.05,-.02,.209,.23,-.035],[2.51,-.025,.348,.284,-.106],[2.73,-.06,.325,.24,-.092],[3.05,-.031,.182,.164,.04],[3.37,.053,.053,.057,.06],[3.42,.064,0,0,.064]]){
        const ring=[[a-w,y,0],[a-.62*w,y,d*.56],[r,y,d],[a+w,y,d*.09],[a+w*.44,y,-d*.86],[a-w*.45,y,-d]];
        if(previous)for(let j=0;j<6;j++){
          const k=(j+1)%6;
          face([previous[j],previous[k],ring[k],ring[j]],stone[j]);
          if(j===1||j===3)for(let n=1;n<7;n++){
            const mix=(u,v,t)=>u.map((x,i)=>x+(v[i]-x)*t);
            const p=mix(previous[j],ring[j],n/7),q=mix(previous[k],ring[k],n/7);
            beam(mix(p,q,.19),mix(p,q,.66),.004,0x968e84,.002,4);
          }
        }
        previous=ring;
      }
      contact(0,0,.84,.84,1.32);
      g.post(0,0,.325,3.42,1.32);
      break;
    }
    case 'pittsburgh-point-of-view':{
      frame(0,0,-.65);
      const pat=0x536560,dark=0x344542,hi=0x758578;
      const o=(a,y,b,w,h,d,c=pat,r=0,t=0)=>g.oval(a,y,b,w,h,d,c,r,t,8);
      const limb=(p,q,r,t,c=pat)=>beam(p,q,r,c,t,7);
      const crease=(arr,r=.014,c=hi)=>g.tube(arr,r,c,false,5,7);
      const G=grade(-.89,0),W=grade(.9,0);
      // Guyasuta sits low on his heels. His near knee projects toward the
      // viewer while his opposite arm reaches into the centre of the group.
      o(-.94,G+.457,0,.319,.256,.369,dark);
      o(-.822,G+.879,0,.29,.548,.358,pat,-.332);
      o(-.72,G+1.127,0,.252,.221,.424,pat,-.26);
      for(const s of [-1,1]){
        const knee=s>0?[-.56,G+.637,.482]:[-.21,G+.514,-.28];
        const ankle=s>0?[-.795,G+.157,.465]:[-.36,G+.159,-.324];
        limb([-.94,G+.464,s*.212],knee,.199,.149);
        o(...knee,.17,.15,.156);
        limb(knee,ankle,.136,.076,dark);
        o(ankle[0]+.073,G+.082,ankle[2],.223,.105,.096);
        for(let j=0;j<4;j++)o(ankle[0]+.027*j,G+.19+j*.062,ankle[2],.098+j*.011,.031,.101,hi,-.1);
      }
      // Broad draped hide with a standing edge and ridges down the back.
      for(let j=0;j<8;j++){
        const z=(j-3.5)*.085;
        crease([[-.838,G+1.269,z],[-1.113,G+.874,z*1.3],[-1.198,G+.468,z*1.39],[-1.319,G+.068,z*1.38]],.063,j%3?dark:pat);
      }
      for(const s of [-1,1]){
        const shoulder=[-.813,G+1.112,s*.314],elbow=s>0?[-.91,G+.776,.481]:[-.478,G+.777,-.281];
        const hand=s>0?[-.383,G+.543,.481]:[-.067,G+.562,-.079];
        o(...shoulder,.18,.205,.158);
        limb(shoulder,elbow,.147,.099);
        limb(elbow,hand,.109,.061);
        o(...hand,.094,.067,.082);
        for(let j=0;j<4;j++)limb([hand[0]+.045,hand[1],hand[2]+j*.026-.039],[hand[0]+.126,hand[1]-.073,hand[2]+j*.026-.04],.016,.011,hi);
      }
      limb([-.674,G+1.159,0],[-.533,G+1.38,0],.148,.116);
      o(-.47,G+1.47,0,.204,.234,.168,pat,.182);
      o(-.363,G+1.41,0,.129,.159,.142,pat,.16);
      limb([-.28,G+1.494,0],[-.202,G+1.389,0],.042,.032,hi);
      o(-.271,G+1.306,0,.049,.046,.069);
      o(-.249,G+1.356,0,.022,.012,.073,dark);
      for(const s of [-1,1]){
        o(-.296,G+1.478,s*.096,.034,.019,.038,dark);
        o(-.312,G+1.506,s*.096,.046,.026,.055,hi);
        o(-.502,G+1.449,s*.16,.044,.066,.023,hi);
        g.hoop(-.498,G+1.372,s*.17,.044,.01,hi,Math.PI/2,0,10);
        o(-.82,G+1.475,s*.109,.097,.331,.042,dark,-.76);
        limb([-.602,G+1.706,s*.104],[-1.035,G+1.226,s*.109],.015,.005,hi);
      }
      // Washington's long coat opens along the thigh on the planted side.
      o(.896,W+.497,0,.303,.233,.346,dark);
      o(.773,W+.942,0,.292,.569,.339,pat,.332);
      o(.664,W+1.199,0,.283,.195,.409);
      for(let j=0;j<7;j++){
        const z=(j-3)*.109;
        crease([[.803,W+1.293,z],[1.074,W+.814,z*1.26],[1.196,W+.441,z*1.27],[1.299,W+.092,z*1.37]],.076,j%3?pat:dark);
      }
      for(const s of [-1,1]){
        const knee=s>0?[.433,W+.505,.372]:[.756,W+.18,-.364];
        const ankle=s>0?[.785,W+.16,.453]:[1.112,W+.166,-.299];
        limb([.904,W+.523,s*.173],knee,.212,.153);
        o(...knee,.181,.158,.157);
        limb(knee,ankle,.134,.084,dark);
        o(ankle[0]-.106,W+.083,ankle[2],.251,.098,.128,dark,.08);
        if(s>0)for(let j=0;j<3;j++)o(.702+j*.036,W+.215-j*.025,.447,.12,.038,.126,pat,.14);
        const shoulder=[.744,W+1.17,.353*s],elbow=s>0?[.908,W+.815,.459]:[.538,W+.861,-.373];
        const hand=s>0?[.474,W+.653,.372]:[.114,W+.609,-.056];
        o(...shoulder,.184,.183,.153);
        limb(shoulder,elbow,.161,.129);
        limb(elbow,hand,.128,.069);
        limb(elbow,elbow.map((v,j)=>v*.37+hand[j]*.63),.141,.132,dark);
        o(...hand,.113,.059,.078,hi);
        for(let j=0;j<4;j++)limb([hand[0]-.052,hand[1],hand[2]+j*.03-.051],[hand[0]-.151,hand[1]-.031,hand[2]+j*.028-.055],.017,.012,pat);
        crease([[.792,W+1.363,.25*s],[.43,W+1.214,.211*s],[.544,W+.8,.286*s]],.034,hi);
      }
      limb([.612,W+1.23,0],[.478,W+1.431,0],.151,.148,hi);
      o(.436,W+1.49,0,.203,.227,.184,pat,.346);
      o(.322,W+1.425,0,.119,.132,.148);
      o(.249,W+1.343,0,.064,.057,.081);
      limb([.238,W+1.503,0],[.163,W+1.412,0],.034,.031,hi);
      o(.211,W+1.38,0,.02,.013,.06,dark);
      for(const s of [-1,1]){
        o(.269,W+1.494,.093*s,.039,.015,.034,dark);
        o(.272,W+1.523,.088*s,.052,.023,.057,hi);
        for(let j=0;j<4;j++)crease([[.249+j*.041,W+1.6+j*.028,.094*s],[.464,W+1.514+j*.038,.179*s],[.649,W+1.406+j*.024,.079*s]],.034,j%2?pat:hi);
      }
      o(.726,W+1.391,0,.148,.078,.113,dark,-.37);
      contact(-.812,0,1.16,1.22,G+1.68);
      contact(.807,0,1.16,1.16,W+1.72);
      break;
    }
    case 'pittsburgh-myford-grandview':{
      // Two continuous waists. The split crowns step in opposite directions
      // front to back, so the shorter facets emerge in profile.
      frame(0,0,-.38);
      slab(1.8,1.28,.44,0xb6a99c);
      block(0,.46,0,1.82,.04,1.3,0xc6bdb0);
      block(0,.493,0,1.65,.026,1.14,0x908d86);
      block(0,.53,0,1.62,.048,1.11,0xd9d6cb);
      block(-.66,.31,.644,.23,.152,.012,0x676452);
      for(const side of [-1,1]){
        contact(side*.42,0,.43,.81,side<0?3.64:3.43);
        function blade(rows){
          let prev;
          for(const [y,u,z0,w,d,lean,cut] of rows){
            const ring=[[-1,-1],[-1,1],[1,1],[1,-1]].map(([a,b])=>
              [side*u+a*w+b*lean,y+a*cut,z0+b*d]);
            if(!prev)face([...ring].reverse(),silver);
            else for(let j=0;j<4;j++){
              const k=(j+1)%4;
              const tint=[0xa3a6a4,0xe5e4df,0xc4c6c2,0xd3d3cd][j];
              face([prev[j],prev[k],ring[k]],tint);
              face([prev[j],ring[k],ring[j]],tint);
            }
            prev=ring;
          }
          face(prev,0xf5f3e9);
        }
        const left=side<0;
        blade([[.55,.431,0,.217,.4,0,0],[.79,.45,0,.196,.346,.016,0],
          [1.27,.49,0,.151,.245,.032,0],[1.79,.493,0,.118,.158,.029,0],
          [2.07,.472,0,.122,.174,.012,0],[2.4,.464,0,.138,.227,-.013,0],
          [left?2.91:3.06,.465,0,.179,.315,-.04,0]]);
        blade(left?[[2.91,.445,.145,.179,.17,-.02,0],[3.37,.42,.19,.204,.197,-.028,-.025],
          [3.59,.367,.17,.166,.17,-.026,-.05]]:
          [[3.06,.485,-.17,.179,.145,-.02,0],[3.39,.488,-.213,.194,.183,-.014,.04]]);
      }
      break;
    }
    case 'pittsburgh-sacrifice':{
      // View from the stairs. The two stone returns enclose a recessed
      // figure whose forearms and transverse blade bridge the opening.
      frame(0,0,2.14);
      const stone=0xc1bcb0,lit=0xd5d1c7,fold=0xaaa595,cut=0x777568,tablet=0x52564c;
      const o=(a,y,b,w,h,d,c=stone,r=0,p=0)=>g.oval(a,y,b,w,h,d,c,r,p,7);
      const link=(a,b,r,t,c=stone)=>beam(a,b,r,c,t,7);
      slab(2.42,1.92,.23,fold);
      block(0,.33,0,2.25,.2,1.79,stone);
      block(0,.485,0,2.14,.11,1.68,lit);
      contact(0,0,2.13,1.65,3.27);
      block(0,1.85,-.34,1.97,2.64,.75,fold);
      for(const side of [-1,1]){
        const a=side*.815;
        block(a,1.84,0,.38,2.62,1.49,stone);
        block(a,3.11,0,.435,.16,1.55,lit);
        block(a,2.99,.748,.385,.055,.05,fold);
        block(side*1.01,1.81,-.016,.035,2.18,1.1,tablet);
        block(side*.46,1.81,-.727,.84,2.18,.041,tablet);
        for(const v of [-1,1]){
          block(side*1.036,1.81,v*.54-.016,.025,2.2,.038,cut);
          block(side*.46+v*.415,1.81,-.756,.034,2.2,.025,cut);
        }
        for(let i=0;i<28;i++){
          const y=2.72-i*.066;
          block(side*1.03,y,0,.008,.012,i%5?.89:.69,0x83806b);
          block(side*.46,y,-.75,i%5?.73:.58,.012,.008,0x83806b);
        }
        link([side*.37,4.06,.26],[side*.57,3.68,.38],.144,.108);
        link([side*.57,3.68,.38],[side*.76,3.28,.64],.109,.07,lit);
        o(side*.77,3.253,.68,.107,.079,.112);
        for(let j=0;j<4;j++)o(side*(.706+j*.041),3.22,.77,.022,.067,.033,lit);
        o(side*.39,4.03,.24,.153,.173,.175);
      }
      block(0,.696,.378,1.19,.315,.75,stone);
      block(0,.872,.378,1.21,.05,.765,lit);
      o(-.24,.985,.519,.158,.107,.206);
      for(let j=0;j<5;j++)o(-.34+j*.052,.962,.715,.034,.044,.042,lit);
      // Broken diagonal hem exposes the foot on the lower step.
      const rim=[[-.613,1.83,.49],[-.39,1.65,.58],[-.125,1.5,.68],
        [.056,1.38,.65],[.114,.944,.495],[.296,.91,.63],[.586,.94,.51]];
      const waist=rim.map(([a,,b])=>[a*.76,3.25,b+.014]);
      for(let i=0;i<6;i++){
        face([rim[i],rim[i+1],waist[i+1],waist[i]],i%2?stone:lit);
        face([rim[i+1],rim[i],[rim[i][0],rim[i][1],0],[rim[i+1][0],rim[i+1][1],0]],fold);
        link(rim[i],waist[i],.019,.045,i%2?fold:lit);
      }
      block(0,2.4,.234,1.22,1.63,.422,fold);
      link([0,3.08,.27],[0,3.99,.25],.373,.422);
      o(0,3.96,.264,.453,.252,.312);
      o(.21,3.62,.553,.319,.445,.136,lit,-.096);
      for(let j=0;j<5;j++)link([.05+j*.075,3.76,.675],[.12+j*.05,3.36,.647],.012,.009,fold);
      for(let j=0;j<3;j++)block(.196,3.81+j*.043,.679,.434,.019,.015,fold);
      for(let j=0;j<4;j++)link([-.367,3.36+j*.157,.462],[-.063,3.28+j*.12,.614],.043,.021,lit);
      block(0,3.198,.718,1.74,.127,.116,stone);
      block(0,3.242,.783,1.59,.024,.017,lit);
      link([0,4.065,.26],[0,4.36,.329],.157,.117);
      o(0,4.47,.304,.191,.238,.186,stone,0,-.31);
      o(0,4.411,.431,.124,.118,.088,lit,0,-.37);
      for(const s of [-1,1]){
        o(s*.077,4.53,.485,.051,.017,.019,cut);
        o(s*.078,4.558,.477,.071,.023,.029,lit,-s*.14);
        o(s*.174,4.465,.314,.029,.057,.038);
      }
      link([0,4.546,.484],[0,4.48,.556],.026,.035,lit);
      o(0,4.434,.526,.054,.009,.009,cut);
      o(0,4.54,.217,.215,.19,.175,fold);
      for(let j=0;j<16;j++){
        const t=j*.392699;
        o(.193*Math.sin(t),4.59+.066*Math.cos(t),.293+.175*Math.cos(t),.048,.069,.045,j%2?lit:stone,.51);
      }
      break;
    }
    case 'pittsburgh-maine':{
      // Fit the round bed inside the west-facing recess in the Aviary wall.
      frame(0,0,-1.34);
      const iron=0x454747,edge=0x6d6861,rust=0x655044,black=0x201f1d;
      g.disk(0,0,-.17,.226,2.21,0x544c42,2.21,36);
      g.post(0,0,2.26,1.79);
      // Separate voussoirs, with an open centre and a shallow recessed floor.
      const p=(t,r,y)=>[Math.sin(t)*r,y,Math.cos(t)*r];
      for(let j=0;j<32;j++){
        const a=j*Math.PI/16+.002,b=a+.192;
        const low=Math.min(-.06,grade(Math.sin(a)*2.25,Math.cos(a)*2.25)-.04);
        const ring=y=>[p(a,1.98,y),p(a,2.26,y),p(b,2.26,y),p(b,1.98,y)];
        const top=ring(.228),bottom=ring(low);
        face(top,j%3===1?0xb7b19e:0xbfb9a9);
        for(let k=0;k<4;k++){
          const n=(k+1)%4;
          face([bottom[k],bottom[n],top[n],top[k]],k===1?0x969080:0x777267);
        }
      }
      // Sloping salvaged plate. Form the port as a hole through both skins.
      const wall=(u,v,d)=>[u-.26,v,.09-.383*v+.073*u+d];
      for(let j=0;j<24;j++){
        const angle=j*Math.PI/12;
        const section=t=>{
          const a=Math.cos(t),b=Math.sin(t);
          const k=Math.min((a>0?1.33:1.12)/Math.max(.0001,Math.abs(a)),.75/Math.max(.0001,Math.abs(b)));
          return [wall(a*.208,.81+b*.208,.084),wall(a*k,.81+b*k,.084),
            wall(a*k,.81+b*k,-.084),wall(a*.208,.81+b*.208,-.084)];
        };
        const l=section(angle),r=section(angle+Math.PI/12);
        for(let i=0;i<4;i++)face([l[i],l[(i+1)%4],r[(i+1)%4],r[i]],i===0?edge:i===3?black:iron);
        if(j%2===0)beam(wall(.28*Math.cos(angle),.81+.28*Math.sin(angle),.079),
          wall(.28*Math.cos(angle),.81+.28*Math.sin(angle),.13),.026,rust,.024,6);
      }
      const tube=(r,t)=>[.58+Math.sin(t)*r, .877+Math.cos(t)*r];
      function sleeve(z,h,r,c){
        for(let j=0;j<20;j++){
          const end=(t,d,s)=>[...tube(s,t),d];
          const a=j*Math.PI/10,b=(j+1)*Math.PI/10;
          face([end(a,z,r),end(a,z+h,r),end(b,z+h,r),end(b,z,r)],c);
          face([end(a,z+h,r),end(a,z+h,.304),end(b,z+h,.304),end(b,z+h,r)],edge);
          face([end(a,z,.304),end(b,z,.304),end(b,z+h,.304),end(a,z+h,.304)],black);
        }
      }
      beam([.58,.877,-.86],[.58,.877,.09],.406,iron,.392,20);
      sleeve(.08,1.41,.35,iron);
      sleeve(.077,.146,.494,rust);
      sleeve(.26,.12,.422,edge);
      sleeve(1.39,.144,.382,edge);
      for(let j=0;j<12;j++){
        const q=tube(.457,j*Math.PI/6);
        beam([...q,.215],[...q,.267],.032,iron,.032,6);
      }
      for(const s of [-1,1]){
        beam([.58+s*.286,.109,.32],[.58+s*.28,.744,.45],.11,iron,.086,7);
        beam([-.84,.082,s*.565],[-.85,1.41,-.446],.077,rust,.049,6);
      }
      face([[.71,1.4,-.549],[.82,1.79,-.71],[1.19,1.24,-.32],[1.14,.76,-.14]],iron);
      break;
    }
    case 'pittsburgh-mellon-fountain':{
      // Octagonal copings. The free-standing garden bronzes were removed.
      const warm=0xa18b73,light=0xbba791,shadow=0x685849,old=0x83715f,cream=0xd6c6af;
      const rim=(y,h,r,c,t=r)=>g.disk(0,0,y,h,r,c,t,8);
      frame(0,0,.196);
      const low=Math.min(-.09,...Array.from({length:8},(_,i)=>grade(2.24*Math.cos(i*Math.PI/4),2.24*Math.sin(i*Math.PI/4))-.07));
      rim(low,.43-low,2.2,light);
      rim(.43,.082,2.2,cream,2.27);
      rim(.512,.065,2.27,cream);
      rim(.577,.012,2.052,0x668889);
      rim(.589,.115,1.265,old,1.18);
      rim(.704,.548,1.16,warm);
      rim(1.252,.075,1.19,light,1.28);
      rim(1.327,.045,1.28,cream);
      rim(1.372,.012,1.16,0x697b76);
      rim(1.384,.078,.588,old,.523);
      rim(1.462,1.24,.47,old);
      rim(2.702,.073,.51,light,.59);
      rim(2.775,.054,.59,cream);
      rim(2.829,.066,.535,old,.418);
      rim(2.895,.97,.348,shadow,.303);
      rim(3.865,.088,.426,warm,.455);
      rim(3.953,.084,.455,light,.355);
      rim(4.037,.095,.298,warm,.244);
      g.post(0,0,2.21,.59);
      g.post(0,0,1.25,1.38);
      g.post(0,0,.58,4.14);
      for(let i=0;i<8;i++){
        frame(0,0,.196+i*Math.PI/4);
        const twig=(a,b,r,c,t=r)=>beam(a,b,r,c,t,5);
        const bud=(x,y,z,a,b,d,c,lean=0)=>g.oval(x,y,z,a,b,d,c,lean,0,6);
        // Carved lower panels meet at narrow vertical outlets.
        block(0,.992,1.155,.104,.57,.1,light);
        block(0,1.218,1.197,.176,.097,.131,old);
        twig([0,1.221,1.251],[0,1.221,1.299],.039,shadow);
        twig([0,1.215,1.302],[0,.59,1.395],.013,0x9ebabb,.009);
        block(0,2.075,.467,.072,1.266,.102,light);
        block(0,2.616,.49,.116,.092,.109,cream);
        // The figures alternate turns around the darker core.
        const u=i%2?1:-1;
        twig([-.061*u,2.892,.411],[.044*u,3.315,.365],.115,old,.074);
        twig([.044*u,3.29,.372],[-.027*u,3.599,.371],.086,warm,.129);
        bud(-.035*u,3.735,.406,.085,.115,.087,light,u*.21);
        bud(-.041*u,3.798,.37,.101,.069,.093,old);
        bud(-.022*u,3.736,.492,.017,.031,.022,cream);
        for(const side of [-1,1]){
          const elbow=[side*.147,side===u?3.426:3.665,.423];
          twig([side*.081,3.559,.381],elbow,.046,warm,.033);
          twig(elbow,[side*.065,side===u?3.351:3.82,.47],.035,light,.026);
          twig([side*.052,3.307,.414],[side*.094-.052*u,2.935,.484],.017,light,.03);
        }
        bud(0,4.053,.349,.065,.083,.104,light);
        frame(0,0,.196+(i+.5)*Math.PI/4);
        block(0,.99,1.074,.646,.412,.018,old);
        for(const side of [-1,1]){
          twig([side*.14,2.229,.466],[side*.087,2.407,.48],.025,warm);
          twig([side*.087,2.407,.48],[0,2.499,.485],.025,light);
          twig([side*.225,.854,1.095],[0,1.115,1.096],.021,warm);
          bud(side*.117,1.029,1.098,.043,.085,.026,light,side*.67);
        }
      }
      break;
    }
    case 'pittsburgh-allegheny-soldiers':{
      // The lake side of the terrace. Only the pedestal and spire,
      // not the retaining walls or the much larger Monument Hill complex.
      frame(0,0,1.295);
      const buff=0xb1a18e,limestone=0xc6b8a3,age=0x887866,shade=0x72685c;
      slab(3.56,3.56,.34,age);
      const square=(y,h,w,c)=>block(0,y+h/2,0,w,h,w,c);
      square(.34,.35,3.25,buff);
      square(.69,.32,2.96,limestone);
      square(1.01,.81,2.56,age);
      square(1.82,.14,2.73,limestone);
      square(1.96,.17,2.49,buff);
      square(2.13,.35,2.17,age);
      square(2.48,.16,2.27,limestone);
      contact(0,0,2.96,2.96,1.01);
      contact(0,0,2.56,2.56,2.64);
      const ledge=(y,h,r,t,c)=>g.disk(0,0,y,h,r,c,t,8);
      for(let j=0;j<10;j++){
        const r=1.107-j*.025;
        ledge(2.64+j*1.1,1.083,r,r-.024,j%3===0?limestone:buff);
        ledge(3.723+j*1.1,.017,r-.027,r-.027,age);
      }
      g.post(0,0,1.1,13.65);
      ledge(13.64,.21,.91,1.015,age);
      ledge(13.85,.47,.978,1.31,buff);
      ledge(14.32,.151,1.32,1.32,limestone);
      ledge(14.471,.13,1.265,1.095,age);
      ledge(14.601,.214,.98,.798,buff);
      ledge(14.815,1.05,.798,.491,age);
      ledge(15.865,.216,.508,.689,buff);
      ledge(16.081,.117,.693,.693,limestone);
      const stick=(a,b,r,t,c)=>beam(a,b,r,c,t,6);
      const carve=(a,y,b,w,h,d,c,tilt=0)=>g.oval(a,y,b,w,h,d,c,tilt,0,7);
      for(let i=0;i<8;i++){
        frame(0,0,1.295+i*Math.PI/4);
        stick([0,13.825,.916],[0,14.319,1.246],.061,.117,limestone);
        carve(0,14.253,1.219,.134,.118,.104,age);
        stick([0,14.719,.787],[0,15.821,.466],.084,.043,buff);
        if(i%2===0){
          block(0,1.41,1.284,1.865,.59,.024,shade);
          for(const v of [-1,1]){
            block(v*.962,1.41,1.312,.055,.675,.078,buff);
            block(0,1.411+v*.312,1.312,1.951,.046,.078,limestone);
          }
        }
      }
      frame(0,0,1.295);
      const robe=0x938879,pale=0xb2a791;
      ledge(16.198,.124,.514,.48,age);
      stick([0,16.31,-.02],[.076,17.8,0],.437,.238,robe);
      for(let i=0;i<14;i++){
        const a=i*Math.PI/7;
        stick([.449*Math.sin(a),16.31,.432*Math.cos(a)],
          [.092+.237*Math.sin(a+.42),17.82,.226*Math.cos(a+.42)],.059,.028,i%3?buff:age);
      }
      stick([.076,17.72,0],[0,18.262,.018],.242,.343,robe);
      carve(0,18.25,0,.398,.204,.295,pale);
      stick([0,18.29,0],[.051,18.557,.023],.131,.115,buff);
      carve(.043,18.681,.048,.172,.234,.196,pale,-.154);
      carve(.012,18.76,-.057,.182,.187,.158,age);
      carve(.103,18.675,.232,.038,.064,.045,buff);
      for(const v of [-1,1]){
        carve(.089+v*.065,18.729,.207,.038,.015,.022,shade);
        carve(v*.316,18.223,.019,.14,.146,.131,robe);
      }
      stick([-.314,18.216,.004],[-.489,17.898,.111],.119,.086,robe);
      stick([-.489,17.898,.111],[-.183,17.974,.277],.089,.064,buff);
      carve(-.121,17.986,.278,.1,.066,.068,pale);
      stick([.303,18.211,.05],[.487,18.434,.209],.121,.089,robe);
      stick([.487,18.434,.209],[.317,18.792,.136],.092,.059,pale);
      carve(.292,18.824,.112,.076,.109,.069,buff);
      for(const s of [-1,1]){
        const root=[s*.181,17.915,-.21],tip=[s*.381,18.971,-.389];
        for(let j=0;j<6;j++){
          const edge=[s*(.35+.036*j),18.849-.187*j,-.413-.073*j];
          face([root,edge,tip],robe);
          stick(root,edge,.058,.022,j%2?buff:age);
        }
      }
      break;
    }
    case 'pittsburgh-doughboy':{
      frame(0,0,-.627);
      const tan=0xc0ab8e,sand=0xb6a084,edge=0xd6c5a9,tablet=0x504b42;
      const bronze=0x4d504b,high=0x6a6d63,low=0x303634;
      const drum=(y,h,r,t,c)=>g.disk(0,0,y,h,r,c,t,24);
      const min=Math.min(-.08,...Array.from({length:8},(_,i)=>grade(1.56*Math.sin(i*.7854),1.56*Math.cos(i*.7854))-.04));
      drum(min,.22-min,1.56,1.56,sand);
      drum(.22,.16,1.45,1.4,edge);
      drum(.38,1.56,1.302,1.302,tablet);
      // Name panels on the added drum are recessed between narrow stone ribs.
      for(let j=0;j<12;j++){
        frame(0,0,-.627+j*Math.PI/6);
        block(0,1.17,1.3,.068,1.61,.052,sand);
        frame(0,0,-.627+(j+.5)*Math.PI/6);
        for(let k=0;k<13;k++)block(0,1.76-k*.104,1.302,k===0?.29:.494,.013,.009,0x79715f);
      }
      frame(0,0,-.627);
      drum(1.94,.094,1.345,1.411,sand);
      drum(2.034,.102,1.427,1.427,edge);
      drum(2.136,.121,1.297,1.116,tan);
      drum(2.257,.15,.957,.795,sand);
      drum(2.407,.525,.75,.75,tan);
      for(let j=-3;j<=3;j++){
        frame(0,0,-.627+j*.258);
        block(0,2.659,.752,.19,.388,.017,tablet);
      }
      frame(0,0,-.627);
      drum(2.932,.102,.758,.7,edge);
      drum(3.034,.13,.69,.567,tan);
      drum(3.164,.084,.567,.535,bronze);
      g.post(0,0,1.47,2.15);
      g.post(0,0,.83,3.2);
      const o=(a,y,b,w,h,d,c=bronze,r=0,p=0)=>g.oval(a,y,b,w,h,d,c,r,p,7);
      const rod=(a,b,r,t,c=bronze)=>beam(a,b,r,c,t,6);
      for(const s of [-1,1]){
        const toe=s<0?.251:.074;
        const ankle=[s*.233,3.39,toe-.105],knee=[s*.219,3.91,toe-.017];
        o(s*.241,3.316,toe,.097,.072,.187,low);
        o(s*.241,3.291,toe,.101,.044,.191);
        rod(ankle,knee,.076,.107);
        for(let k=0;k<7;k++){
          const h=3.435+k*.058,z=toe-.097+k*.01;
          rod([s*.235,h,z],[s*.235,h+.025,z+.004],.09+.003*k,.087+.003*k,high);
        }
        o(s*.218,3.93,toe-.008,.129,.148,.132,bronze,s*.103);
        rod(knee,[s*.117,4.29,0],.138,.169);
        o(s*.185,4.093,toe-.056,.159,.203,.166,bronze,-s*.32);
      }
      rod([0,4.099,.03],[-.034,4.491,.017],.339,.24);
      rod([-.034,4.455,.017],[.026,4.946,-.054],.249,.319);
      o(.017,4.881,-.043,.39,.196,.258);
      block(.005,4.773,-.321,.502,.542,.216,low);
      block(.005,4.946,-.352,.526,.152,.237,bronze);
      for(const s of [-1,1]){
        rod([s*.213,4.982,-.038],[s*.139,4.56,.244],.039,.036,high);
        block(s*.156,4.806,.231,.158,.126,.042,bronze);
        block(s*.156,4.856,.258,.17,.036,.024,high);
      }
      rod([-.285,4.335,.167],[.263,4.51,.186],.06,.055,low);
      for(let j=0;j<5;j++)o(-.214+j*.092,4.358+j*.028,.249,.052,.076,.045,high,-.3);
      rod([-.31,4.917,-.016],[-.452,4.575,.014],.123,.088);
      rod([-.452,4.575,.014],[-.405,4.291,.191],.096,.072);
      o(-.391,4.228,.19,.073,.103,.071,high);
      rod([.329,4.883,-.058],[.479,4.631,.012],.131,.095);
      rod([.479,4.631,.012],[.336,4.899,.223],.095,.071);
      rod([.384,4.078,.233],[.303,5.093,.173],.054,.033,low);
      rod([.303,5.093,.173],[.245,5.588,.126],.023,.013,low);
      o(.323,4.898,.217,.073,.101,.081);
      for(let j=0;j<4;j++)o(.307,4.845+j*.031,.277,.052,.018,.021,high);
      rod([0,4.952,0],[.035,5.14,.024],.135,.11,low);
      o(.036,5.221,.044,.149,.182,.158,bronze,-.109);
      o(.073,5.151,.133,.109,.097,.077);
      for(const s of [-1,1]){
        o(.092+s*.058,5.235,.181,.035,.013,.02,low);
        o(.092+s*.058,5.257,.184,.045,.016,.022,high);
      }
      o(.102,5.207,.202,.026,.046,.031,high);
      o(.096,5.158,.212,.039,.009,.01,low);
      o(.024,5.337,.002,.24,.032,.222,low,.083);
      o(.024,5.346,.008,.187,.123,.177,bronze,.083);
      break;
    }
    case 'pittsburgh-song-to-nature':{
      // Basin diameter traced from the OSM water feature. Local +z
      // looks toward the plaza, away from Frick Fine Arts.
      frame(0,0,2.92);
      const rose=0x936658,stone=0xc4b5a2,light=0xd9cdb6,grey=0x978d80;
      const bronze=0x584f43,patina=0x627669,lit=0x897762,dark=0x393937;
      const dish=(y,h,r,t,c,n=16)=>g.disk(0,0,y,h,r,c,t,n);
      const o=(x,y,z,w,h,d,c=bronze,r=0,t=0)=>g.oval(x,y,z,w,h,d,c,r,t,7);
      const b=(p,q,r,t,c=bronze)=>beam(p,q,r,c,t,6);
      const foot=Math.min(-.1,...Array.from({length:16},(_,j)=>grade(8.48*Math.sin(j*.392699),8.48*Math.cos(j*.392699))-.08));
      dish(foot,.34-foot,8.43,8.43,grey,48);
      dish(.34,.143,8.51,8.51,light,48);
      dish(.483,.012,7.92,7.92,0x668078,48);
      g.post(0,0,8.48,.51);
      dish(.495,.17,2.11,2.11,stone);
      dish(.665,.78,1.97,1.91,grey);
      dish(1.445,.16,2.04,1.94,light);
      dish(1.605,.86,1.89,1.38,stone);
      dish(2.465,.21,1.45,1.63,light);
      dish(2.675,.25,1.89,2.88,grey,12);
      dish(2.925,.89,2.88,3.72,stone,12);
      dish(3.815,.13,3.84,3.84,light,12);
      dish(3.945,.012,3.59,3.59,0x627775,12);
      dish(3.957,.487,1.56,1.56,rose);
      dish(4.444,.128,1.61,1.53,rose);
      dish(4.572,.23,1.57,1.465,patina);
      dish(4.802,.24,1.43,1.18,bronze);
      for(let i=0;i<4;i++){
        frame(0,0,2.92+i*Math.PI/2);
        block(0,4.15,1.56,.99,.236,.026,0x704f44);
        for(let k=0;k<3;k++)block(0,4.21-.063*k,1.58,.73-k*.058,.018,.016,0xc29473);
        o(0,3.965,3.547,.283,.165,.385,patina);
        o(0,3.962,3.963,.108,.097,.163);
        for(const s of [-1,1]){
          o(s*.226,3.878,3.745,.078,.056,.177,bronze,s*.32);
          o(s*.063,4.006,4.055,.021,.018,.023,dark);
        }
        let last=[0,3.943,4.099];
        for(let k=1;k<=6;k++){
          const q=[0,3.943-3.45*(k/6)**2,4.099+k*.44];
          b(last,q,.021,.016,0x9cb6ba);last=q;
        }
      }
      frame(0,0,2.92);
      // Pan braces himself on one elbow. One leg turns up below the robe.
      o(-.38,5.12,-.09,.892,.44,.601,bronze,-.13);
      b([-.47,5.23,-.07],[-1.063,6.026,.13],.362,.509);
      o(-1.02,6.012,.11,.448,.392,.522,bronze,-.217);
      b([-1.044,6.163,.147],[-.979,6.513,.209],.221,.176);
      o(-.985,6.635,.202,.294,.378,.315,bronze,-.4);
      o(-.798,6.564,.329,.167,.22,.187,lit,-.462);
      o(-.653,6.651,.376,.091,.066,.07,lit);
      o(-.743,6.718,.436,.042,.02,.029,dark);
      o(-.773,6.415,.396,.18,.201,.156,dark,.34);
      for(const s of [-1,1]){
        b([-1.037,6.824,.208+s*.194],[-1.17,7.148,.213+s*.241],.091,.011,lit);
        b([-1.116,6.647,.208+s*.191],[-1.291,6.763,.21+s*.392],.079,.016);
        for(let k=0;k<4;k++)o(-1.21+.117*k,6.85+.091*Math.sin(k),.191+s*.186,.097,.112,.095,dark);
      }
      b([-1.164,6.054,-.246],[-1.389,5.488,-.381],.159,.12);
      b([-1.389,5.488,-.381],[-1.197,4.985,-.407],.131,.078);
      b([-1.086,6.013,.485],[-.719,5.621,.659],.188,.126);
      b([-.719,5.621,.659],[-.183,5.837,.624],.14,.087);
      o(-.124,5.857,.607,.158,.089,.113,lit,.357);
      b([-.362,5.18,.272],[.466,5.431,.521],.258,.176);
      b([.466,5.431,.521],[1.183,5.106,.385],.197,.102);
      o(1.21,5.086,.349,.206,.128,.133,dark);
      b([-.269,5.14,-.338],[.587,5.246,-.545],.213,.151);
      b([.587,5.246,-.545],[1.27,4.876,-.347],.171,.09);
      // Long diagonal folds sweep from the bent waist down across Pan.
      const hip=[.966,7.635,-.104];
      b([-.748,4.961,.684],[.548,6.22,.24],.221,.411);
      b([.548,6.22,.24],hip,.408,.539);
      for(let j=0;j<11;j++){
        const d=j*.616;
        const a=[-.737+.229*Math.cos(d),4.989+.175*Math.cos(d),.693+.173*Math.sin(d)];
        const mid=[.426+.447*Math.cos(d),6.173-.178*Math.cos(d),.323+.38*Math.sin(d)];
        const end=[.963+.502*Math.cos(d),7.572,-.128+.476*Math.sin(d)];
        b(a,mid,.039,.086,j%3?lit:dark);
        b(mid,end,.087,.064,j%3?bronze:patina);
      }
      b(hip,[1.176,7.965,-.176],.41,.312);
      b([1.176,7.965,-.176],[.91,8.48,-.046],.303,.372);
      o(.895,8.48,-.039,.342,.274,.456,bronze,.47);
      b([.906,8.477,-.04],[.624,8.672,.04],.172,.138);
      o(.536,8.775,.022,.227,.279,.233,bronze,.631);
      o(.406,8.695,.081,.14,.169,.151,lit,.538);
      o(.615,8.901,-.004,.239,.243,.225,dark);
      o(.284,8.693,.138,.045,.042,.05,lit);
      o(.366,8.755,.195,.041,.017,.025,dark);
      for(const s of [-1,1]){
        const elbow=s>0?[.281,8.94,.486]:[.554,8.037,-.341];
        const hand=s>0?[-.051,8.626,.288]:[.039,8.351,.085];
        b([.857,8.512,s*.318],elbow,.142,.109);
        b(elbow,hand,.112,.063,lit);
        o(...hand,.087,.124,.072,bronze,-.34);
        for(let k=0;k<4;k++)o(hand[0]-.04+k*.022,hand[1]-.088,hand[2]+.032,.014,.063,.018,lit);
        b([.005,8.171,.174],[.016,8.624,.17+s*.211],.051,.033,lit);
      }
      b([.016,8.597,-.045],[.016,8.597,.388],.028,.028,lit);
      for(let k=-2;k<=2;k++)b([.021,8.209,.171],[.021,8.601,.171+.068*k],.008,.008,lit);
      break;
    }
    case 'pittsburgh-robert-burns':{
      // Conservatory behind the poet in the city view. Front faces the road.
      frame(0,0,.69);
      const ash=0x90837b,granite=0xad9e90,rim=0xc2b3a1;
      const patina=0x554339,lit=0x85634b,deep=0x372f2e,green=0x586257;
      const o=(u,y,v,a,b,d,c=patina,r=0,t=0)=>g.oval(u,y,v,a,b,d,c,r,t,7);
      const b=(p,q,r,t,c=patina)=>beam(p,q,r,c,t,6);
      slab(2.56,2.32,.31,ash);
      block(0,.365,0,2.47,.11,2.23,rim);
      block(0,.517,0,2.21,.194,1.97,granite);
      block(0,.654,0,2.04,.08,1.8,ash);
      block(0,1.79,0,1.74,2.2,1.54,granite);
      block(0,2.91,0,1.76,.04,1.56,rim);
      block(0,2.963,0,1.59,.066,1.39,deep);
      contact(0,0,1.76,1.56,3);
      // Shallow block capitals across the front of the shaft.
      ['110101110101110','101101101101111','110101110101101','100110101011001','111100111001111'].forEach((s,j)=>{
        for(let i=0;i<s.length;i++)if(s[i]==='1')
          block((j-2)*.157+(i%3-1)*.035,2.46-Math.floor(i/3)*.034,.771,.036,.035,.004,ash);
      });
      // The right leg carries his weight. Left knee advances beyond the coat.
      for(const side of [-1,1]){
        const a=side<0?-.13:.41,z=side<0?-.17:.15;
        const heel=[a,3.115,z],knee=[a-.03,3.786,z+.125];
        o(a,3.065,z+.098,.12,.071,.232,deep);
        o(a,3.114,z+.05,.114,.089,.168);
        b(heel,knee,.072,.11,lit);
        o(a-.018,3.51,z+.055,.104,.21,.115,patina,.04,-.17);
        b(knee,[.095+side*.115,4.384,-.047],.139,.191);
        o(a-.03,3.809,z+.121,.144,.164,.143);
        b([a-.028,3.71,z+.112],knee,.128,.144,deep);
        for(let i=0;i<3;i++)o(a+.071,3.757+i*.047,z+.214,.017,.017,.016,lit);
      }
      // Long open riding coat, split skirts and a fitted waistcoat.
      b([.09,4.239,0],[.028,4.706,-.063],.323,.264);
      b([.028,4.669,-.063],[-.038,5.137,-.065],.268,.35);
      o(-.018,5.102,-.055,.416,.193,.264);
      o(.059,4.781,.14,.262,.489,.137,lit,.135);
      for(const s of [-1,1]){
        const shoulder=[s*.279-.05,5.19,.064],waist=[s*.22+.039,4.618,.174];
        b(shoulder,waist,.129,.085,deep);
        b([-.045+s*.119,5.302,.157],waist,.065,.019,lit);
        for(let j=0;j<5;j++){
          const u=s*(.268-j*.044),v=.112-.111*j;
          b([u+.052,4.675,v],[u*1.44+.063,3.816-.067*j,v-.145],.096,.112,j%2?deep:patina);
        }
      }
      for(let i=0;i<6;i++)o(.092-i*.014,4.57+i*.092,.272,.019,.019,.015,0xaf8863);
      // Plough stock and curved grip under the extended left hand.
      b([-.67,3.036,-.16],[.583,3.893,-.146],.126,.065,green);
      b([.583,3.893,-.146],[.817,3.866,-.12],.066,.055);
      b([.817,3.866,-.12],[.862,3.766,-.115],.055,.045,lit);
      b([-.578,3.013,.195],[-.688,4.069,.044],.16,.063,deep);
      b([-.67,3.927,.066],[-.283,3.31,-.113],.057,.081);
      o(-.616,3.29,.085,.187,.352,.192,green,-.19);
      for(let j=0;j<7;j++)b([-.63,3.59,.106],[-.64+.162*Math.cos(j),3.798+.049*(j%3),.114+.133*Math.sin(j)],.057,.005,green);
      o(-.688,4.068,.044,.047,.069,.048,lit);
      b([.285,5.116,-.061],[.46,4.577,-.131],.14,.099);
      b([.46,4.577,-.131],[.629,4.026,-.119],.104,.078);
      o(.651,3.97,-.116,.081,.106,.085,lit,.24);
      for(let j=0;j<4;j++)b([.611+j*.031,3.946,-.043],[.624+j*.03,3.852,-.047],.019,.014,lit);
      // Bent right arm and the tiny flower held between finger and thumb.
      b([-.392,5.093,-.033],[-.561,4.622,.098],.143,.111);
      b([-.561,4.622,.098],[-.282,4.698,.356],.115,.078);
      o(-.235,4.719,.378,.101,.082,.063,lit);
      for(let j=0;j<4;j++)b([-.26,4.67+.028*j,.424],[-.144,4.69+j*.026,.412],.017,.013,lit);
      b([-.247,4.783,.372],[-.15,4.765,.398],.027,.019,lit);
      b([-.157,4.676,.392],[-.091,4.92,.403],.008,.006,green);
      for(let j=0;j<7;j++)o(-.091+.031*Math.cos(.898*j),4.92+.031*Math.sin(.898*j),.403,.014,.018,.012,0xaf8961);
      b([-.039,5.157,0],[-.064,5.466,.084],.141,.126,lit);
      o(-.05,5.295,.177,.176,.072,.094,deep);
      o(-.072,5.548,.066,.181,.221,.182,deep);
      o(-.04,5.506,.154,.143,.196,.141,lit,.05,.129);
      for(const s of [-1,1]){
        o(-.049+s*.145,5.493,.137,.038,.061,.035,lit);
        o(-.024+s*.058,5.53,.279,.035,.011,.012,deep,s*.08);
        o(-.026+s*.062,5.56,.273,.053,.017,.023,patina,s*.12);
        for(let j=0;j<4;j++)o(-.068+s*.152,5.598-j*.044,.087-j*.035,.055,.061,.058);
      }
      b([-.019,5.544,.274],[.001,5.461,.321],.019,.032,lit);
      o(-.014,5.417,.268,.047,.009,.012,deep);
      o(-.019,5.368,.23,.067,.043,.052,lit);
      o(-.083,5.692,.089,.218,.039,.214,deep,.166);
      o(-.109,5.733,.073,.236,.081,.216,patina,.166);
      o(-.113,5.82,.053,.044,.039,.043,lit);
      break;
    }
    case 'pittsburgh-joy-of-life':{
      // The present circular pool at Baum Square, not the old mall base.
      const granite=0xa68570,edge=0xd0b397,iron=0x573933,light=0xa16a4b;
      const low=Math.min(-.06,...Array.from({length:16},(_,i)=>grade(4.1*Math.sin(i*.3927),4.1*Math.cos(i*.3927))-.05));
      const ring=(y,h,r,t,c,n=32)=>g.disk(0,0,y,h,r,c,t,n);
      ring(low,.17-low,4.12,4.12,0x73665e);
      ring(.17,.08,4.12,4.09,granite);
      ring(.25,.017,3.85,3.85,0x536467);
      for(let i=0;i<32;i++){
        frame(0,0,i*Math.PI/16);
        block(0,.252,3.96,.013,.006,.228,0x6c574b);
      }
      frame(0,0,0);
      g.post(0,0,4.12,.267);
      ring(.263,.14,1.33,1.3,edge,12);
      ring(.403,.69,1.18,.777,granite,8);
      ring(1.093,.29,.777,.85,0x937460,8);
      ring(1.383,.52,.85,2.018,granite,16);
      ring(1.903,.155,2.044,2.044,edge);
      ring(2.058,.035,1.852,1.852,0x72513c);
      ring(2.093,.063,1.57,1.57,iron);
      // Folded steel. Each link has a high ridge and a dark return.
      function plate(p,q,w,t,ink=iron){
        const a=new T.Vector3(...p),d=new T.Vector3(...q).sub(a).normalize();
        const u=new T.Vector3(-d.y,d.x,0);
        if(u.lengthSq()<.001)u.set(1,0,0);
        u.normalize();
        const v=new T.Vector3().crossVectors(d,u);
        const section=(pt,r)=>[[1,0],[.14,.84],[-1,.15],[-.6,-.55],[.65,-.48]].map(([m,n])=>
          new T.Vector3(...pt).addScaledVector(u,m*r).addScaledVector(v,n*r).toArray());
        const start=section(p,w),end=section(q,t);
        face(start.slice().reverse(),iron);
        face(end,ink);
        for(let j=0;j<5;j++){
          const k=(j+1)%5;
          face([start[j],start[k],end[k],end[j]],[ink,light,0x714837,0x382927,0x482e29][j]);
        }
      }
      // Uneven rhythm of planted feet, flexed knees and outward tipping heads.
      const dancers=[
        [[-.62,2.15,.59],[-.96,3.34,.78],[-.79,3.75,.76],[-1.26,4.86,.65],[-1.55,5.18,.72]],
        [[.29,2.15,1.18],[.02,3.23,1.19],[.45,3.69,1.08],[.23,4.99,1.4],[.07,5.32,1.55]],
        [[1.23,2.15,.06],[1.02,2.94,.32],[1.34,3.67,.05],[1.66,4.64,-.04],[1.95,4.85,-.17]],
        [[.45,2.15,-1],[.72,3.26,-1.21],[.57,3.76,-.92],[.33,4.82,-1.37],[.47,5.13,-1.47]],
        [[-.91,2.15,-.69],[-.51,3.14,-1.03],[-.92,3.57,-.79],[-1.06,4.63,-1.09],[-1.22,4.82,-1.43]]
      ];
      const feet=[[.02,.52],[.91,.61],[.88,-.41],[-.36,-1.02],[-1.32,.03]];
      dancers.forEach(([foot,knee,hip,chest,head],i)=>{
        const [a,z]=feet[i],other=[a,2.15,z];
        const bend=[a*.64+hip[0]*.36+.12*Math.sin(i*2),3.12+.17*Math.cos(i),z*.51+hip[2]*.49];
        plate(foot,knee,.045,.139);
        plate(knee,hip,.166,.224);
        plate(other,bend,.042,.105);
        plate(bend,hip,.111,.206);
        const waist=hip.map((v,j)=>v*.65+chest[j]*.35);
        plate(hip,waist,.285,.171);
        plate(waist,chest,.177,.377,i%2?light:iron);
        plate(chest,head,.092,.167);
        const crown=head.map((v,j)=>v+.49*(v-chest[j]));
        plate(head,crown,.227,.159);
        const next=dancers[(i+1)%5][3];
        const hands=next.map((v,j)=>(v+chest[j])*.5+(j===1?(i%2?.147:-.14):0));
        plate(chest,hands,.193,.088);
        plate(hands,next,.103,.187,0x744637);
        beam(foot,other,.036,iron,.036,4);
      });
      break;
    }
    case 'pittsburgh-honus-wagner':{
      // Front tablet looks out from home plate across the corner plaza.
      frame(0,0,-2.39);
      const marble=0xc4c1b8,shadow=0x989894,lit=0xe0dfd5;
      const metal=0x37413e,hi=0x58615a,low=0x242d2d;
      const o=(a,y,b,w,h,d,c=metal,r=0,t=0)=>g.oval(a,y,b,w,h,d,c,r,t,7);
      const rod=(a,b,r,t,c=metal)=>beam(a,b,r,c,t,6);
      slab(2.16,1.82,.178,shadow);
      block(0,.218,0,2.08,.08,1.74,marble);
      block(0,1.394,0,1.524,2.272,1.314,marble);
      contact(0,0,1.524,1.314,2.53);
      block(0,2.567,0,1.461,.074,1.243,low);
      block(0,2.016,.67,.956,.194,.045,shadow);
      for(let j=0;j<3;j++)block(0,2.065-.051*j,.694,.824-j*.107,.009,.008,marble);
      // Raised name band above the smaller dedication.
      for(const [j,s] of ['101101111111101','010101111101101','111100101101111','101111111111101','111100110100111','110101110101101'].entries()){
        for(let k=0;k<15;k++)if(s[k]==='1')
          block((j-2.5)*.156+(k%3-1)*.035,2.276-Math.floor(k/3)*.032,.669,.036,.033,.027,shadow);
      }
      // Shallow carved spectators on the side, one reaching past the other.
      for(const [z,h,s] of [[-.25,1.12,-1],[.028,1.46,1],[.307,1.01,1]]){
        const a=-.763;
        o(a,h,z,.044,.137,.104,lit,.05,s*.25);
        o(a,h+.071,z-.026*s,.054,.079,.119,marble);
        o(a,h+.015,z+.099*s,.044,.028,.039,lit);
        o(a,h-.306,z,.051,.23,.137,marble);
        rod([a,h-.161,z],[a,h-.026,z+.165*s],.047,.039,lit);
        rod([a,h-.026,z+.165*s],[a,h+.174,z+.216*s],.039,.023,lit);
        for(const t of [-1,1])rod([a,h-.476,z+t*.052],[a,.328,z+t*.087],.055,.035,lit);
      }
      // Weight transferred to the forward foot. Trailing heel clear of the plate.
      o(.335,2.666,.082,.203,.066,.112);
      o(.391,2.638,.082,.16,.038,.115,low);
      o(-.498,2.727,-.046,.168,.069,.102,metal,.61);
      rod([-.468,2.77,-.051],[-.202,3.095,-.014],.074,.112);
      rod([.299,2.698,.078],[.322,3.132,.154],.075,.119);
      for(const s of [-1,1]){
        const knee=s<0?[-.202,3.095,-.014]:[.322,3.132,.154];
        const seat=[.09+s*.112,3.538,-.057];
        rod(knee,seat,.143,.181);
        o(knee[0],knee[1]+.048,knee[2],.156,.139,.155,metal,-s*.27);
        for(let j=0;j<3;j++)rod([knee[0]-.101,knee[1]+j*.049,knee[2]+.101],
          [knee[0]+.097,knee[1]+j*.042-.024,knee[2]+.093],.019,.009,hi);
      }
      o(.088,3.535,-.053,.296,.22,.222);
      rod([.088,3.564,-.064],[.094,3.64,-.064],.268,.265,low);
      rod([.094,3.639,-.064],[.046,4.084,.019],.266,.311);
      o(.021,4.078,.026,.364,.185,.237);
      for(let j=-2;j<=2;j++)rod([.09+j*.071,3.661,.154],[.015+j*.087,3.954,.281-.018*j*j],.021,.008,hi);
      // Forearms cross the jersey in the follow-through, wrists stacked.
      rod([.295,4.143,.04],[.387,3.96,.245],.139,.112);
      rod([.387,3.96,.245],[-.097,4.133,.325],.099,.061,hi);
      rod([-.259,4.089,.013],[-.388,3.871,.099],.138,.097);
      rod([-.388,3.871,.099],[-.207,4.061,.319],.096,.06);
      const butt=[-.073,3.945,.372],tip=[-.38,4.996,-.258];
      rod(butt,tip,.019,.052,hi);
      rod([-.066,3.921,.386],butt,.039,.04);
      for(const t of [.12,.219]){
        const [a,y,b]=butt.map((v,k)=>v+(tip[k]-v)*t);
        o(a,y,b,.079,.068,.068,metal,.16);
        for(let k=0;k<4;k++)o(a-.01,y+.018*k-.024,b+.048,.058,.016,.021,hi,-.2);
      }
      rod([.076,4.141,0],[.115,4.35,.035],.124,.102);
      o(.112,4.377,.051,.144,.187,.139,metal,.071);
      o(.176,4.349,.124,.117,.142,.117,hi);
      o(.25,4.359,.212,.026,.047,.038,hi);
      o(.223,4.293,.219,.042,.009,.012,low);
      for(const s of [-1,1]){
        o(.195+s*.045,4.395,.218-s*.027,.024,.009,.013,low);
        o(.112+s*.125,4.367,.061-s*.039,.028,.044,.034,hi);
      }
      o(.105,4.502,.043,.159,.1,.162,metal);
      o(.203,4.473,.18,.143,.021,.125,low,.05,.104);
      o(.102,4.599,.043,.023,.014,.023,hi);
      break;
    }
    case 'pittsburgh-willie-stargell':
    case 'pittsburgh-roberto-clemente':{
      const willie=id.endsWith('stargell');
      const black=0x333334,steel=0x92918b,bronze=0x50433a,lit=0x796151,deep=0x302d2c;
      const b=(p,q,r,t,c=bronze)=>beam(p,q,r,c,t,7);
      const o=(x,y,z,w,h,d,c=bronze,r=0,t=0)=>g.oval(x,y,z,w,h,d,c,r,t,7);
      const angle=willie?1.32:-1.63,R=willie?2.34:2.54;
      const groundMin=Math.min(-.05,...Array.from({length:12},(_,j)=>grade(R*Math.cos(j*.5236),R*Math.sin(j*.5236))-.05));
      g.disk(0,0,groundMin,.098-groundMin,R,black,R,32);
      g.disk(0,0,.098,.018,R-.135,willie?0x656363:0x48484b,R-.135,32);
      if(willie){
        // Inlaid five-point awards around the edge of the circular platform.
        for(let i=0;i<12;i++){
          frame(0,0,angle+i*Math.PI/6);
          const star=Array.from({length:10},(_,k)=>{
            const a=k*Math.PI/5,r=k%2?.052:.115;
            return [r*Math.sin(a),.119,2.023+r*Math.cos(a)];
          });
          for(let k=0;k<10;k++)face([[0,.119,2.023],star[k],star[(k+1)%10]],0xb8a070);
        }
      }else{
        // Leave the last interval empty on the steel timeline.
        for(let i=0;i<15;i++){
          frame(0,0,angle+i*Math.PI/8);
          block(0,.118,2.334,.76,.011,.147,steel);
          for(let j=0;j<3;j++)block(0,.125,2.29+.043*j,.52-j*.076,.005,.012,black);
        }
        for(let i=0;i<4;i++){
          frame(0,0,angle+i*Math.PI/2);
          block(0,.12,1.667,.27,.013,.27,i?0x9dada7:steel);
          b([0,.122,1.667],[1.667,.122,0],.019,.019,steel);
        }
      }
      frame(0,0,angle);
      // Keep the shallow rim walkable, blocking just the planted shoes.
      function cleat(x,z,turn){
        o(x,.21,z,.157,.098,.29,deep,0,turn);
        o(x,.255,z-.044,.151,.117,.205,bronze,0,turn);
        for(let j=0;j<4;j++)b([x-.083,.342-j*.012,z+.04*j],[x+.083,.345-j*.012,z+.04*j],.012,.012,lit);
        contact(x,z,.37,.58,.45);
      }
      function features(x,y,z,scale,look){
        const f=(a,h,d,w,k,l,c)=>o(x+a*scale,y+h*scale,z+d*scale,w*scale,k*scale,l*scale,c);
        f(0,0,0,.197,.247,.196,bronze);
        f(look*.05,-.045,.059,.169,.184,.164,lit);
        for(const s of [-1,1]){
          f(s*.183,-.004,0,.04,.077,.038,bronze);
          f(look*.066+s*.077,.018,.197-s*look*.032,.044,.013,.018,deep);
          f(look*.066+s*.077,.052,.201-s*look*.032,.058,.019,.024,bronze);
        }
        f(look*.092,-.026,.221,.046,.059,.051,lit);
        f(look*.073,-.102,.195,.068,.012,.013,deep);
        f(look*.058,-.161,.146,.086,.053,.068,lit);
        f(0,.15,-.014,.221,.141,.22,deep);
        f(.092*look,.107,.212,.209,.026,.159,bronze);
        f(0,.291,-.014,.026,.015,.026,lit);
      }
      if(willie){
        // Broad left-handed stance. The lead leg stretches away from the bent back knee.
        cleat(-.874,.116,.02);cleat(.716,-.132,.02);
        b([-.868,.286,.077],[-.484,1.027,.136],.107,.167);
        b([-.484,1.027,.136],[-.064,1.674,-.084],.188,.256);
        b([.718,.287,-.16],[.605,1.016,.049],.113,.179);
        b([.605,1.016,.049],[.254,1.714,-.093],.206,.273);
        for(const s of [-1,1]){
          const a=s<0?-.484:.605,z=s<0?.136:.049;
          o(a,1.026,z,.197,.211,.191,bronze,-s*.31);
          for(let j=0;j<4;j++)b([a-.117,1+j*.046,z+.136],[a+.115,1.072+j*.034,z+.15],.018,.008,lit);
        }
        o(.105,1.692,-.095,.461,.387,.347);
        b([.115,1.813,-.079],[.129,1.89,-.064],.426,.415,deep);
        b([.124,1.899,-.069],[.192,2.662,.022],.421,.524);
        o(.159,2.643,.021,.58,.314,.395);
        for(let j=0;j<5;j++)b([-.22,2.04+j*.112,.193],[.357,2.238+j*.111,.392],.032,.013,lit);
        b([.17,2.724,.082],[.068,3.107,.185],.191,.16);
        features(.024,3.304,.205,1.157,-1);
        o(-.058,3.206,.426,.101,.025,.026,deep);
        b([-.265,2.708,.095],[.005,2.435,.555],.212,.151);
        b([.005,2.435,.555],[.622,2.552,.563],.149,.093,lit);
        b([.568,2.68,-.011],[.959,2.303,.119],.201,.158);
        b([.959,2.303,.119],[.738,2.705,.458],.146,.105);
        b([.549,2.425,.68],[.595,2.459,.632],.056,.052,deep);
        b([.586,2.448,.649],[1.182,3.522,-.116],.027,.068,deep);
        for(let j=0;j<2;j++){
          const p=.655+j*.084,h=2.57+j*.146,z=.564-j*.106;
          o(p,h,z,.113,.115,.11,lit);
          for(let k=0;k<4;k++)o(p-.025+k*.017,h-.064+k*.035,z+.079,.075,.026,.03,bronze,-.37);
        }
      }else{
        // Clemente's stride starts on the bent front leg. The rear cleats have lifted.
        cleat(-.212,.421,.025);
        b([-.214,.272,.372],[-.356,1.034,.497],.095,.145);
        b([-.356,1.034,.497],[.034,1.691,.008],.181,.233);
        o(-.356,1.04,.497,.191,.186,.171);
        b([.109,1.694,-.097],[.41,.989,-.036],.228,.166);
        b([.41,.989,-.036],[.493,.681,-.756],.143,.099);
        o(.495,.538,-.743,.123,.098,.251,deep,.08,-1.18);
        for(let k=0;k<4;k++)o(.43+.045*k,.44,-.844,.019,.023,.018,lit);
        for(let j=0;j<4;j++){
          b([-.46,1.075+j*.066,.584-j*.052],[-.211,1.108+j*.046,.571-j*.039],.023,.007,lit);
          b([.27,1.047+j*.071,.075],[.51,1.081+j*.061,.083],.02,.008);
        }
        o(.067,1.698,-.03,.385,.278,.304);
        b([.062,1.811,-.008],[.054,1.884,.009],.358,.363,deep);
        b([.051,1.874,.012],[-.081,2.763,.159],.355,.418);
        o(-.08,2.781,.171,.526,.257,.309,bronze,-.14);
        for(let j=0;j<4;j++)b([-.234,1.926+j*.084,.238],[.297,2.061+j*.093,.348],.026,.007,lit);
        b([-.073,2.839,.175],[-.137,3.144,.196],.163,.138);
        features(-.166,3.346,.223,1.02,-1);
        b([-.495,2.856,.158],[-.879,2.331,.081],.164,.113);
        b([-.879,2.331,.081],[-1.091,2.033,.396],.118,.069,lit);
        o(-1.107,1.992,.416,.092,.112,.081);
        for(let i=0;i<4;i++)b([-1.163+i*.033,1.96,.441],[-1.207+i*.041,1.831,.471],.021,.014,lit);
        b([.326,2.718,.154],[.765,2.297,-.104],.172,.113);
        b([.765,2.297,-.104],[.984,1.867,.011],.107,.072,lit);
        o(.993,1.824,.011,.087,.121,.085);
        b([.991,1.927,.033],[1.19,.153,.252],.025,.073,deep);
        b([.988,1.968,.028],[.991,1.927,.033],.053,.05,lit);
        for(let i=0;i<4;i++)b([.961,1.863-i*.037,.053],[1.046,1.851-i*.039,.089],.019,.012,lit);
        contact(1.19,.252,.144,.144,1.95);
      }
      break;
    }
    case 'pittsburgh-bill-mazeroski':{
      // No raised plinth here. The one planted shoe meets the terrace directly.
      frame(0,0,-2.91);
      const bronze=0x5b473a,light=0x87694c,dark=0x332b29;
      const o=(a,y,b,w,h,d,c=bronze,r=0,p=0)=>g.oval(a,y,b,w,h,d,c,r,p,7);
      const b=(p,q,r,t,c=bronze)=>beam(p,q,r,c,t,7);
      const foot=grade(-.304,.103);
      o(-.304,foot+.064,.118,.136,.084,.261,dark);
      o(-.304,foot+.124,.084,.127,.102,.207);
      for(let i=0;i<4;i++)b([-.38,foot+.213-i*.012,.07+i*.034],[-.238,foot+.213-i*.012,.07+i*.034],.009,.009,light);
      contact(-.304,.103,.34,.56,.93);
      b([-.301,foot+.147,-.012],[-.168,.799,.067],.087,.139,dark);
      b([-.182,.674,.056],[-.168,.772,.061],.136,.148,light);
      o(-.169,.865,.079,.155,.188,.159);
      b([-.179,.836,.077],[.007,1.45,.029],.162,.214);
      // Kicked-back leg and cleats visible from the river side.
      b([.243,1.446,-.031],[.624,1.02,-.323],.219,.167);
      o(.612,1.027,-.315,.17,.175,.186);
      b([.632,1.035,-.32],[.958,1.44,-.829],.135,.082,dark);
      b([.649,1.055,-.346],[.702,1.116,-.414],.141,.134,light);
      o(.976,1.371,-.903,.126,.249,.113,bronze,-.21,-.245);
      o(1.013,1.361,-.989,.124,.25,.042,dark,-.21,-.245);
      for(let i=0;i<6;i++)o(1.014+.061*(i%2?1:-1),1.227+.133*(i>>1),-1.032,.019,.025,.018,light);
      for(let j=0;j<4;j++){
        b([-.299,.85+j*.057,.186],[-.044,.891+j*.044,.19],.021,.009,light);
        b([.463,1.05+j*.056,-.229],[.721-j*.05,1.128+j*.043,-.219],.019,.012,light);
      }
      o(.119,1.471,-.013,.362,.247,.269);
      b([.128,1.581,.012],[.11,1.657,.01],.323,.328,dark);
      block(.099,1.615,.342,.113,.06,.019,light);
      b([.107,1.656,.021],[.007,2.348,.061],.336,.411);
      o(.006,2.394,.057,.463,.253,.309,bronze,.088);
      for(let j=0;j<5;j++){
        b([-.179,1.709+j*.068,.196],[.312,1.82+j*.074,.267],.024,.005,light);
        o(.079-j*.01,1.953+j*.098,.414,.014,.014,.015,light);
      }
      // Raised right hand grips the brim, left fingers splayed open.
      b([-.327,2.457,.073],[-.612,2.649,.12],.181,.143);
      b([-.605,2.644,.12],[-.911,2.912,.083],.126,.095,light);
      b([-.91,2.91,.083],[-1.052,3.295,.152],.099,.064,light);
      o(-1.073,3.341,.16,.084,.106,.068,light);
      o(-1.11,3.501,.16,.223,.156,.215,dark,.405);
      o(-1.058,3.419,.283,.204,.028,.188,bronze,.405);
      for(let j=0;j<4;j++)o(-1.129+j*.032,3.383+j*.011,.223,.019,.052,.027,light,-.25);
      b([.334,2.387,.052],[.666,2.364,.044],.17,.145);
      b([.624,2.364,.044],[.937,2.355,.129],.128,.094,light);
      b([.934,2.351,.129],[1.391,2.415,.107],.095,.053,light);
      o(1.451,2.426,.115,.102,.067,.042,light,.168);
      for(let j=0;j<4;j++)b([1.486,2.388+.027*j,.113],[1.604+.023*Math.sin(j),2.354+.056*j,.136],.016,.011,light);
      b([1.423,2.454,.114],[1.513,2.535,.142],.026,.016,light);
      b([-.006,2.466,.057],[-.062,2.715,.113],.156,.121);
      o(-.067,2.858,.107,.189,.236,.198,dark);
      o(-.053,2.832,.187,.163,.211,.159,light);
      for(const s of [-1,1]){
        o(-.063+s*.172,2.827,.134,.038,.068,.037);
        o(-.046+s*.068,2.886,.327,.042,.013,.021,dark);
        o(-.046+s*.069,2.916,.321,.054,.014,.019,bronze,.1*s);
        for(let j=0;j<3;j++)o(-.068+s*.136,2.961-j*.036,.21-j*.026,.041,.044,.038,dark);
      }
      o(-.046,2.847,.346,.034,.057,.04,light);
      o(-.043,2.764,.337,.064,.043,.014,dark);
      o(-.043,2.795,.346,.046,.009,.011,0xb29976);
      o(-.048,2.689,.291,.074,.046,.039,light);
      break;
    }
    case 'pittsburgh-colonel-anderson':{
      // Federal Street side. Reconstructed exedra, not the lost original.
      frame(0,0,1.82);
      const stone=0xb99c89,cap=0xd2baa7,rose=0x987767,
        patina=0x547468,lit=0x809785,deep=0x314841;
      const o=(a,y,b,w,h,d,c=patina,r=0,p=0)=>g.oval(a,y,b,w,h,d,c,r,p,7);
      const line=(p,q,r,t=r,c=patina)=>beam(p,q,r,c,t,6);
      // Faceted arc, with the seat projecting inward beyond the coping.
      for(let i=-5;i<=5;i++){
        const t=i*.15,s=Math.sin(t),c=Math.cos(t);
        function segment(r,w,d,h,y,col){
          block(r*s,y,4.35-r*c,w,h,d,col,-t);
        }
        const low=Math.min(0,grade(4.42*s,4.35-4.42*c))-.08;
        segment(4.42,.685,.46,.49-low,(low+.49)/2,stone);
        segment(4.31,.673,.76,.111,.525,cap);
        segment(4.55,.711,.307,.576,.869,stone);
        segment(4.55,.716,.38,.071,1.18,cap);
        contact(4.36*s,4.35-4.36*c,.69,.83,1.22,-t);
        if(Math.abs(i)===5){
          segment(4.33,.67,.88,.66,.885,stone);
          segment(4.33,.7,.92,.087,1.256,cap);
        }
      }
      slab(1.72,1.38,.13,rose);
      block(0,.44,0,1.63,.62,1.26,stone);
      block(0,.78,0,1.69,.1,1.3,cap);
      block(0,1.871,-.103,1.45,2.09,.987,stone);
      block(0,2.92,-.103,1.535,.072,1.06,rose);
      block(0,3.009,-.103,1.68,.108,1.17,cap);
      block(0,3.113,-.103,1.56,.1,1.07,stone);
      contact(0,0,1.63,1.32,3.17);
      const bottom=Math.min(0,grade(0,1.27))-.05;
      block(0,(.669+bottom)/2,.982,1.23,.669-bottom,.937,stone);
      block(0,.72,.982,1.276,.102,.99,cap);
      block(0,.46,1.464,.84,.33,.034,deep);
      block(0,.46,1.484,.806,.299,.009,patina);
      for(let j=-3;j<=3;j++)block(0,.46+j*.033,1.491,.724-.024*j*j,.008,.005,deep);
      contact(0,1,1.24,.958,1.56);
      // Flared socle, lapels, high collar and swept hair of the portrait.
      g.disk(0,-.1,3.163,.11,.257,deep,.17,10);
      o(0,3.39,-.1,.357,.188,.202);
      o(0,3.534,-.075,.139,.153,.139,deep);
      o(0,3.738,-.063,.159,.209,.166,lit);
      o(0,3.66,.021,.12,.115,.097);
      o(0,3.84,-.117,.171,.129,.168,deep);
      for(const s of [-1,1]){
        face([[s*.283,3.441,.017],[s*.107,3.586,.046],[s*.035,3.281,.098]],lit);
        line([s*.145,3.537,.047],[0,3.472,.117],.024,.031,deep);
        o(s*.151,3.722,-.057,.027,.052,.029);
        o(s*.064,3.75,.086,.044,.015,.014,deep);
        line([s*.021,3.782,.103],[s*.105,3.773,.063],.015,.009,lit);
        for(let j=0;j<4;j++)o(s*(.144-j*.019),3.815+j*.036,-.035,.042,.048,.088,patina);
      }
      line([0,3.775,.092],[0,3.69,.151],.014,.027,lit);
      line([-.049,3.64,.115],[.046,3.64,.115],.008,.007,deep);
      // Labor Reading. The anvil horn projects past the left thigh.
      block(0,.79,.98,1.015,.048,.865,deep);
      block(0,.872,.799,.529,.127,.432,patina);
      block(0,1.08,.79,.316,.35,.337,deep);
      block(0,1.269,.786,.7,.095,.449,patina);
      line([.325,1.269,.786],[.622,1.293,.786],.095,.029,lit);
      o(0,1.403,.776,.308,.176,.276,deep);
      for(const s of [-1,1]){
        const k=s*.228,f=s*.183,front=s<0?1.306:1.212;
        line([s*.176,1.427,.79],[k,1.414,1.18],.149,.119);
        o(k,1.409,1.184,.127,.123,.129);
        line([k,1.38,1.176],[f,.912,front-.115],.115,.079,deep);
        for(let j=0;j<5;j++)line([f-.07,1.328-j*.079,1.239],[f+.077,1.283-j*.079,1.238],.016,.01,patina);
        o(f,.891,front,.106,.076,.171,deep,-s*.08);
        o(f,.841,front,.111,.028,.177,patina);
        line([s*.187,1.468,.809],[s*.258,1.988,.943],.083,.115);
        o(s*.131,1.903,1.017,.161,.104,.103,patina,-s*.145,.18);
      }
      o(0,1.726,.835,.241,.344,.185,patina,0,.24);
      o(0,1.98,.9,.344,.165,.174);
      line([0,1.994,.923],[-.033,2.149,1.036],.117,.096);
      o(-.035,2.161,1.087,.129,.167,.147,deep,.13,.52);
      o(-.037,2.102,1.163,.093,.097,.096,patina,0,.51);
      line([-.036,2.148,1.222],[-.04,2.086,1.268],.017,.021,lit);
      o(-.039,2.273,1.063,.148,.116,.155,patina,0,.43);
      o(-.04,2.228,1.128,.194,.024,.195,lit,0,.42);
      for(const s of [-1,1]){
        o(-.035+s*.123,2.163,1.074,.022,.042,.033,lit);
        line([-.038+s*.019,2.144,1.227],[-.038+s*.072,2.15,1.206],.009,.006,deep);
        block(s*.126,1.598,1.254,.263,.038,.291,deep,0,s*.137,.19);
        block(s*.122,1.629,1.259,.244,.029,.275,lit,0,s*.137,.19);
        for(let j=0;j<3;j++)block(s*.124,1.613+j*.009,1.399,.236,.003,.004,patina,0,s*.137);
      }
      line([-.292,1.997,.915],[-.376,1.74,1.119],.103,.07);
      line([-.376,1.74,1.119],[-.088,1.688,1.289],.075,.046,lit);
      o(-.077,1.681,1.305,.086,.04,.061);
      line([.298,1.984,.885],[.418,1.689,.837],.102,.066);
      line([.418,1.689,.837],[.527,1.384,.815],.076,.047);
      o(.537,1.357,.838,.071,.066,.063);
      for(let j=0;j<4;j++){
        line([-.118+j*.027,1.681,1.322],[-.103+j*.031,1.64,1.383],.014,.011,lit);
        line([.489+j*.029,1.359,.878],[.494+j*.026,1.277,.884],.015,.012,lit);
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
    vertexColors:true,side:T.DoubleSide,metalness:.36,roughness:.44
  })));
  mesh.position.set(x,g.base,z);
  mesh.name=work.name;
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mesh.material.dispose());
  parent.add(mesh);
}
