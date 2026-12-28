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
    case 'pittsburgh-the-forks':{
      // From the north the broad terminal paddle climbs to the right.
      frame(0,0,-2.9);
      const cast=0xaaa9a1,sky=0xc9cac5,low=0x888984,lip=0xd5d2c7;
      const floor=Math.min(0,grade(-1,0),grade(1,0),grade(0,-1),grade(0,1))-.04;
      g.disk(0,0,floor,.325-floor,1.119,0x926e59,1.119,28);
      g.disk(0,0,.325,.043,1.119,0xad8e78,1.1,28);
      g.disk(0,0,.368,.377,.654,0x302e2c,.654,24);
      g.disk(0,0,.745,.037,.662,0x544f4b,.641,24);
      g.post(0,0,1.12,.368);
      g.post(0,0,.67,1.09);
      // Irregular flattened sections along the castings. A continuous row
      // of rings keeps the arcing sides smooth while the crotches stay open.
      function pour(nodes,base){
        let last;
        for(let j=0;j<nodes.length;j++){
          const [x,y,z,w,d,twist]=nodes[j];
          const a=nodes[Math.max(0,j-1)],b=nodes[Math.min(nodes.length-1,j+1)];
          const angle=Math.atan2(b[0]-a[0],b[1]-a[1]);
          const ring=[];
          for(let k=0;k<10;k++){
            const t=k*Math.PI/5,wt=w*Math.cos(t)*(1+.05*Math.sin(j+k)),
              dt=d*Math.sin(t),u=wt*Math.cos(twist)-dt*Math.sin(twist);
            ring.push([x+u*Math.cos(angle),y-u*Math.sin(angle),z+wt*Math.sin(twist)+dt*Math.cos(twist)]);
          }
          for(let k=0;k<10;k++){
            const n=(k+1)%10;
            if(last)face([last[k],ring[k],ring[n],last[n]],k===1?sky:k===8?low:base);
            if(!j||j===nodes.length-1)face([[x,y,z],ring[k],ring[n]],base);
          }
          last=ring;
        }
      }
      g.oval(.018,.824,0,.54,.108,.394,cast,.04,0,12);
      g.oval(.393,.949,.117,.353,.127,.169,sky,.469,-.05,10);
      pour([[-.173,.832,-.09,.102,.113,.13],[-.203,1.124,-.087,.082,.077,.35],
        [-.088,1.584,-.117,.057,.081,.59],[.023,1.98,-.142,.09,.109,.34],
        [.244,2.564,-.102,.136,.117,.29],[.483,2.93,-.068,.181,.149,.39],
        [.815,3.399,-.03,.154,.136,.11],[1.117,3.708,-.02,.129,.104,-.12],
        [1.179,3.814,-.021,.082,.069,-.21]],cast);
      pour([[.197,.851,.128,.084,.108,.27],[.172,1.151,.152,.075,.082,.1],
        [.234,1.69,.16,.044,.061,.29],[.407,2.443,.117,.063,.078,.63],
        [.618,2.971,.058,.092,.067,.47],[.91,3.485,-.007,.064,.071,.26]],sky);
      pour([[-.411,1.324,.202,.039,.026,.24],[-.401,1.369,.194,.117,.081,.26],
        [-.383,1.595,.179,.108,.103,.16],[-.249,1.963,.123,.074,.086,.21],
        [.027,2.409,.069,.101,.131,.22],[.266,2.787,.023,.173,.127,.31],
        [.594,3.052,.014,.082,.087,.12]],cast);
      pour([[-.585,2.399,-.135,.042,.059,.02],[-.538,2.43,-.12,.114,.084,.03],
        [-.429,2.493,-.105,.109,.071,.071],[-.169,2.683,-.085,.065,.067,.39],
        [.222,2.927,-.007,.101,.149,.15],[.624,3.258,-.071,.181,.148,.1],
        [.969,3.563,-.072,.119,.09,.19]],low);
      pour([[1.107,3.735,-.005,.093,.074,-.21],[1.19,3.825,.013,.117,.077,-.36],
        [1.278,3.948,.017,.225,.109,-.49],[1.391,4.091,.026,.268,.128,-.56],
        [1.452,4.21,.038,.193,.103,-.61],[1.484,4.26,.034,.09,.063,-.62],
        [1.5,4.281,.028,.018,.017,-.61]],cast);
      break;
    }
    case 'pittsburgh-hygeia':{
      // Estimated from the stepped square base and the long side tablets.
      frame(0,0,.73);
      const lime=0xd7cdb8,edge=0xeae1cb,cut=0xb4a995,
        bronze=0x685044,hi=0x94755a,shade=0x3e3832,green=0x53615a;
      const o=(a,y,b,w,h,d,c=bronze,r=0,p=0)=>g.oval(a,y,b,w,h,d,c,r,p,7);
      const b=(p,q,r,t=r,c=bronze,n=6)=>beam(p,q,r,c,t,n);
      slab(2.18,2.18,.138,cut);
      for(const [y,h,w,c] of [[.138,.144,1.94,lime],[.282,.102,1.69,edge],
        [.384,.172,1.42,lime],[.556,.054,1.31,cut],[.61,1.975,1.218,lime],
        [2.585,.065,1.178,edge],[2.65,.048,1.078,shade]]){
        block(0,y+h/2,0,w,h,w,c);
      }
      contact(0,0,1.42,1.42,2.69);
      block(0,1.044,.618,.34,.302,.024,shade);
      block(0,1.044,.633,.32,.282,.009,bronze);
      for(const s of [-1,1]){
        block(.616*s,1.62,0,.022,1.674,.885,shade);
        block(.631*s,1.62,0,.012,1.615,.838,bronze);
        for(let j=0;j<19;j++)for(const u of [-1,1]){
          block(.64*s,2.304-j*.075,u*.197,.005,.009,.326-.021*((j+u+4)%4),hi);
        }
      }
      for(let j=0;j<9;j++)block(0,2.313-j*.111,.611,[.38,.72,.46,.75,.81,.71,.76,.55,.32][j],.011,.006,cut);
      for(const s of [-1,1]){
        o(.175*s,2.738,-s*.185,.111,.052,.186,shade);
        o(.175*s,2.79,-s*.185,.092,.072,.151,bronze);
        for(let j=0;j<4;j++)o(.175*s-.06+j*.038,2.765,-s*.185+.127,.024,.028,.042,hi);
      }
      // A shifting hem, the leading knee and folds gathered at the girdle.
      const tiers=[
        [2.744,.453,.339,.058,-.03],[2.855,.457,.336,.048,-.027],
        [3.08,.398,.304,.013,.01],[3.44,.338,.28,-.056,.054],
        [3.74,.313,.253,-.035,.015],[4.006,.254,.196,.012,0],
        [4.095,.254,.19,.014,.006],[4.141,.302,.218,.01,.012],
        [4.355,.358,.247,0,.031],[4.55,.367,.184,-.008,.006],
        [4.636,.133,.117,.008,-.016]
      ];
      function fold(i,j){
        const [y,w,d,a,z]=tiers[j],t=i*Math.PI/16+.32*Math.sin(j*.45)+.053*j;
        const f=i%2?1.028:.939;
        return [a+w*Math.sin(t)*f,y+(j<2?.023*Math.sin(5*t):0),z+d*Math.cos(t)*f];
      }
      for(let i=0;i<32;i++)for(let j=0;j<tiers.length-1;j++){
        face([fold(i,j),fold(i+1,j),fold(i+1,j+1),fold(i,j+1)],j===5?shade:i%2?bronze:0x785e4c);
        if(j===0||j===5)b(fold(i,j+1),fold(i+1,j+1),.012,.012,hi,4);
      }
      for(let j=0;j<5;j++){
        const p=[.24,4.074-j*.099,.109],q=[.456,3.985-j*.132,-.071],r=[.289,3.906-j*.139,-.208];
        face([p,q,r],j%2?hi:bronze);
        b(p,q,.034,.047);
        b(q,r,.045,.027,shade);
      }
      // Neck, parted waves, deep sockets and rolled bun.
      b([0,4.531,-.013],[.016,4.786,.007],.12,.091);
      o(.009,4.877,.014,.153,.206,.164);
      o(.007,4.807,.094,.108,.114,.095);
      o(.009,4.966,-.048,.175,.145,.167,shade);
      o(.014,4.916,-.213,.113,.114,.081);
      for(const s of [-1,1]){
        o(s*.144,4.868,.008,.025,.048,.031,hi);
        for(let j=0;j<5;j++)o(s*(.041+.027*j),5.034-.022*j,.032-.012*j,.052,.069,.106,bronze,s*.46,.34);
        b([s*.021,4.911,.18],[s*.107,4.899,.133],.014,.01,hi);
        o(s*.059,4.88,.16,.038,.012,.013,shade);
        b([s*.036,4.787,.181],[0,4.792,.195],.007,.01,hi);
        b([s*.097,4.594,.092],[s*.29,4.522,.167],.038,.018,hi);
        b([s*.29,4.522,.167],[.014,4.419,.252],.016,.021);
      }
      b([.004,4.912,.17],[0,4.826,.218],.012,.024,hi);
      // Raised right arm, loose sleeve falling below the elbow.
      o(-.358,4.482,0,.136,.161,.167);
      b([-.356,4.509,0],[-.631,4.573,.074],.126,.081);
      for(let j=0;j<6;j++){
        const t=j*.2;
        const q=[-.467-.077*t,4.049+.149*t,.125-.268*t];
        b([-.323,4.556,.123-.242*t],q,.066,.024,j%2?shade:bronze);
        b(q,[-.536,4.59,.127-.197*t],.023,.038,bronze);
      }
      b([-.626,4.566,.078],[-.748,4.949,.194],.083,.048,hi);
      o(-.754,4.985,.197,.065,.085,.061);
      for(let i=0;i<4;i++)b([-.788,4.95+i*.025,.227],[-.709,4.95+i*.025,.232],.014,.012,hi);
      b([-.741,4.867,.199],[-.784,5.245,.208],.024,.054,shade);
      b([-.784,5.217,.208],[-.797,5.289,.21],.076,.146,bronze,10);
      g.disk(-.797,.21,5.28,.04,.152,hi,.151,12);
      for(let j=-2;j<=2;j++){
        const a=-.798+j*.042;
        b([a,5.315,.209],[a+.031,5.444,.212],.036,.045,green);
        b([a+.031,5.444,.212],[a-.042,5.684-.076*Math.abs(j),.207],.045,.004,hi);
      }
      // Left forearm supports the winged staff. Two opposing helices.
      o(.344,4.471,0,.164,.162,.177);
      b([.36,4.492,.015],[.449,4.155,.098],.122,.089);
      b([.449,4.155,.098],[.259,4.135,.347],.091,.054);
      o(.237,4.142,.352,.083,.059,.055,hi);
      for(let j=0;j<4;j++)b([.185+j*.027,4.145,.391],[.185+j*.027,4.081,.365],.014,.011);
      b([-.025,4.005,.307],[.565,4.306,.344],.024,.031,shade);
      for(const s of [-1,1]){
        function snake(j){
          const t=j*.449;
          return [.074+j*.023-s*.033*Math.cos(t),4.065+j*.011+s*.069*Math.cos(t),.332+s*.055*Math.sin(t)];
        }
        for(let j=0;j<19;j++)b(snake(j),snake(j+1),.013,.013,hi,5);
        o(...snake(19),.027,.022,.024,hi);
        for(let j=0;j<5;j++)b([.491,4.269,.344],[.553+j*.023,4.298+s*(.199-j*.024),.31],.029,.009,j%2?hi:bronze);
      }
      break;
    }
    case 'pittsburgh-the-builders':{
      // Read as one group. Foreground case, folded survey tripod and two
      // independently grounded men. Local front faces the river.
      frame(0,0,.236);
      const metal=0x637064,glow=0x879281,deep=0x3e4d46,seam=0x4e5a50;
      const b=(p,q,r,t=r,c=metal,n=6)=>beam(p,q,r,c,t,n);
      const o=(a,y,z,w,h,d,c=metal,lean=0,pitch=0)=>g.oval(a,y,z,w,h,d,c,lean,pitch,7);
      function boot(x,z,t){
        const y=grade(x,z);
        block(x,y+.027,z,.133,.061,.284,deep,t);
        o(x,y+.079,z,.082,.059,.151,seam);
        o(x,y+.123,z-.054,.072,.097,.084,deep);
        for(let i=0;i<4;i++)b([x-.044,y+.165-.011*i,z+.017*i],[x+.044,y+.164-.011*i,z+.017*i],.006,.006,glow,4);
        contact(x,z,.164,.3,.25,t);
        return [x,y+.145,z-.044];
      }
      const l=boot(-.901,-.351,-.42),r=boot(-.436,.056,.146);
      b(l,[-.78,.52,-.282],.077,.107,seam);
      b([-.78,.52,-.282],[-.68,.931,-.202],.104,.143);
      b(r,[-.478,.556,.016],.082,.096);
      b([-.478,.556,.016],[-.518,.935,-.135],.099,.144);
      for(let i=0;i<4;i++){
        b([-.557,.524+i*.032,.068],[-.41,.557+i*.028,.073],.012,.006,glow);
        b([-.84,.205+i*.032,-.302],[-.945,.221+i*.033,-.369],.014,.007,seam);
      }
      o(-.603,.939,-.177,.217,.152,.161);
      o(-.603,1.014,-.175,.216,.046,.16,deep);
      block(-.581,1.014,-.014,.081,.046,.018,glow);
      o(-.623,1.237,-.131,.229,.276,.167,metal,.085,.169);
      o(-.645,1.408,-.097,.283,.117,.158);
      for(const s of [-1,1]){
        face([[-.65+s*.114,1.512,-.034],[-.623+s*.075,1.364,.073],[-.627,1.408,.064]],glow);
        b([-.61+s*.191,1.064,-.101],[-.61+s*.12,1.164,.001],.021,.006,seam);
      }
      for(let j=0;j<5;j++)o(-.61,1.352-j*.055,.057-j*.011,.009,.009,.007,glow);
      block(-.508,1.283,.031,.095,.12,.016,seam,-.32);
      b([-.56,1.341,.029],[-.47,1.341,.058],.01,.01,glow);
      // Rolled short sleeves, broad plan board gripped along one edge.
      b([-.857,1.416,-.119],[-.937,1.173,-.066],.1,.085);
      b([-.936,1.198,-.07],[-.947,1.146,-.059],.09,.093,glow);
      b([-.945,1.167,-.059],[-.999,.908,.048],.067,.038);
      block(-1.037,.699,.032,.043,.531,.48,seam,.13,-.189,.23);
      b([-1.046,.93,-.179],[-1.015,1.001,.262],.019,.019,glow);
      o(-1.004,.941,.067,.056,.084,.048);
      b([-.426,1.412,-.068],[-.313,1.173,.046],.098,.084);
      b([-.338,1.217,.024],[-.31,1.169,.048],.094,.095,glow);
      b([-.306,1.173,.048],[-.593,1.138,.18],.075,.039);
      o(-.633,1.129,.193,.089,.043,.052,metal,.21);
      for(let i=0;i<4;i++){
        b([-.662,1.16-i*.016,.217],[-.751+i*.013,1.128-i*.019,.222],.012,.009,glow);
        b([-1.014,.95,.014+.021*i],[-1.043,.889,.014+.023*i],.01,.009);
      }
      b([-.641,1.446,-.11],[-.647,1.601,-.056],.082,.07);
      o(-.642,1.644,-.041,.108,.141,.12,metal,-.1,.032);
      o(-.611,1.583,.012,.081,.081,.079);
      for(const s of [-1,1]){
        o(-.644+s*.107,1.635,-.051,.023,.039,.023);
        o(-.607+s*.042,1.651,.068-.015*s,.026,.01,.013,deep);
        b([-.607+s*.012,1.677,.081],[-.605+s*.071,1.67,.06-.016*s],.011,.006,glow);
      }
      b([-.606,1.67,.081],[-.593,1.605,.111],.012,.018,glow);
      b([-.633,1.569,.086],[-.565,1.575,.081],.006,.005,deep);
      o(-.644,1.73,-.045,.143,.119,.159,glow);
      o(-.636,1.709,-.027,.169,.017,.189,seam);
      b([-.67,1.827,-.148],[-.609,1.83,.056],.012,.012,metal);
      contact(-.648,-.12,.658,.582,1.84);
      contact(-1.034,.026,.108,.521,1.016,.13);
      // The second surveyor stands a stride nearer the viewer and leans
      // toward the instrument, with his free hand tucked behind his hip.
      const u=boot(.426,.551,-.316),v=boot(.906,.013,.192);
      b(u,[.517,.554,.404],.085,.109);
      b([.517,.554,.404],[.676,.926,.243],.101,.145);
      b(v,[.878,.521,.093],.079,.103,seam);
      b([.878,.521,.093],[.828,.928,.184],.098,.14,seam);
      for(let j=0;j<5;j++)b([.435+.017*j,.488+.034*j,.483-.013*j],[.586+.012*j,.52+.031*j,.464-.009*j],.013,.006,glow);
      o(.757,.928,.215,.223,.183,.157);
      o(.748,1.013,.217,.227,.046,.165,deep);
      o(.701,1.242,.222,.226,.302,.174,metal,.216,.018);
      o(.647,1.432,.241,.284,.124,.157);
      block(.602,1.305,.391,.11,.126,.017,seam,.14,.074);
      for(let j=0;j<5;j++)b([.561,1.065+.037*j,.29],[.768,1.083+.033*j,.392],.016,.009,glow);
      b([.441,1.431,.242],[.328,1.196,.128],.095,.069);
      b([.33,1.196,.132],[.157,1.327,.081],.072,.045);
      o(.159,1.328,.078,.056,.062,.055);
      b([.871,1.438,.196],[1.006,1.185,.107],.101,.075);
      b([1.006,1.185,.107],[.927,1.01,.009],.074,.045);
      o(.908,.976,.013,.054,.082,.039);
      for(let i=0;i<4;i++){
        b([.178,1.36-i*.019,.122],[.101,1.351-i*.019,.117],.012,.009,glow);
        b([.883+i*.017,.966,.003],[.875+i*.016,.888,.027],.012,.009);
      }
      for(const s of [-1,1])face([[.612,1.48,.399],[.62+s*.126,1.546,.309],[.594+s*.071,1.365,.417]],glow);
      b([.646,1.461,.231],[.559,1.595,.282],.088,.079);
      o(.534,1.643,.29,.117,.142,.121,metal,.41,.21);
      o(.534,1.576,.34,.084,.085,.077,seam,.32,.13);
      o(.632,1.636,.269,.025,.044,.027,glow);
      for(const s of [-1,1]){
        o(.484+s*.039,1.639+s*.013,.395+s*.013,.026,.011,.013,deep,.21);
        b([.479+s*.014,1.662,.408],[.483+s*.067,1.66+s*.024,.384+s*.024],.012,.007,glow);
      }
      b([.483,1.66,.402],[.468,1.599,.434],.013,.021,glow);
      b([.47,1.553,.395],[.538,1.571,.419],.007,.006,deep);
      o(.506,1.73,.287,.143,.121,.159,metal,.388,.183);
      o(.507,1.713,.311,.178,.019,.195,glow,.389,.206);
      b([.502,1.793,.142],[.459,1.829,.361],.011,.012,glow);
      contact(.722,.224,.564,.564,1.792);
      // Tripod feet are close together in the installed group.
      for(const [a,z] of [[.041,.021],[.173,-.018],[.123,.144]]){
        const y=grade(a,z);
        b([a,y-.024,z],[a,y+.124,z],.012,.026,deep);
        b([a,y+.112,z],[a,1.433,z],.019,.024,metal);
        for(const h of [.243,.647,1.339])b([a,h,z],[a,h+.038,z],.029,.029,glow);
      }
      contact(.112,.055,.217,.229,1.661);
      g.disk(.112,.055,1.413,.051,.099,deep,.103,10);
      g.disk(.112,.055,1.464,.074,.052,metal,.066,10);
      block(.112,1.566,.055,.123,.108,.103,metal);
      b([.085,1.583,-.062],[.131,1.583,.187],.036,.049,seam,9);
      b([.131,1.583,.187],[.134,1.583,.197],.036,.036,deep,9);
      const floor=grade(-.235,.45);
      block(-.235,floor+.111,.45,.758,.236,.308,deep,-.132);
      block(-.235,floor+.227,.45,.762,.046,.315,seam,-.132);
      for(const a of [-.475,.006])block(a,floor+.191,.607+.132*(a+.235),.043,.075,.016,glow,-.132);
      for(const a of [-.302,-.17])b([a,floor+.246,.433],[a,floor+.289,.433],.012);
      b([-.302,floor+.289,.433],[-.17,floor+.289,.433],.012);
      contact(-.235,.45,.762,.315,floor+.288,-.132);
      break;
    }
    case 'pittsburgh-light-up':{
      // The two steel runs turn in plan. Give each fold its own plane,
      // including the return faces above the passage and the narrow arrises.
      frame(0,0,0);
      const sun=0xffc528,ochre=0xc38b12,edge=0xffdb56,amber=0xeda811;
      const west=grade(-2.44,-2.98),east=grade(2.76,-.39);
      const rows=[
        [[-3.38,west-.05,-3.35],[-1.68,west-.05,-3.88],[-1.29,west-.05,-2.37],[-2.92,west-.05,-1.83]],
        [[-3.1,1.46,-2.43],[-1.36,1.46,-3.01],[-.87,1.04,-1.31],[-2.53,1.04,-.76]],
        [[-2.18,4.13,.49],[-.62,4.13,-.09],[-.78,2.54,-.63],[-2.27,2.54,-.13]],
        [[-2.12,5.52,.43],[-.56,5.52,-.07],[.023,3.16,1.01],[-1.39,3.16,1.86]],
        [[-.98,6.2484,2.59],[-.12,6.2484,1.54],[1.069,3.28,.453],[.039,3.28,1.703]],
        [[.26,4.553,1.907],[1.23,4.553,.732],[1.662,2.58,-.04],[.805,2.58,1.13]],
        [[2.719,1.14,.277],[3.59,1.14,-.871],[2.34,.963,-.838],[1.526,.963,.259]],
        [[2.96,east-.048,.224],[3.79,east-.048,-.952],[2.601,east-.048,-.991],[1.814,east-.048,.15]]
      ];
      face(rows[0],ochre);
      face(rows[7],ochre);
      for(let i=1;i<rows.length;i++){
        const p=rows[i-1],q=rows[i];
        for(let k=0;k<4;k++){
          const h=(k+1)%4,col=[edge,amber,ochre,sun][k];
          face([p[k],p[h],q[h]],col);
          face([p[k],q[h],q[k]],col);
          if(k!==2)beam(p[k],q[k],.009,k===0?edge:amber,.009,4);
        }
      }
      contact(-2.36,-2.86,1.77,1.82,1.66,.3);
      contact(-1.94,-1.75,1.57,1.1,2.32,.3);
      contact(2.79,-.394,1.287,1.38,1.41,-.04);
      contact(2.21,-.038,1.11,1.26,2.18,-.62);
      break;
    }
    case 'pittsburgh-dippy':{
      frame();
      const hide=0x554e4b,flank=0x645d58,light=0x766d66,fold=0x453f3e;
      // Transverse ellipses follow the neck out toward Forbes, back over
      // the shoulders and down the whip tail beside the museum.
      const spine=[
        [-1.74,6.48,-3.64,.16,.18],[-2.48,6.46,-3.78,.19,.22],
        [-3.37,6.26,-3.82,.22,.25],[-4.23,5.82,-3.71,.26,.29],
        [-4.87,5.15,-3.44,.29,.34],[-5.05,4.47,-3.03,.33,.4],
        [-4.78,3.91,-2.62,.37,.43],[-4.13,3.47,-2.17,.4,.5],
        [-3.25,3.22,-1.93,.47,.55],[-2.35,3.12,-1.72,.55,.63],
        [-1.68,3.07,-1.53,.67,.81],[-1.15,3.02,-1.21,.88,1.02],
        [-.72,3.02,-.71,1.07,1.26],[-.38,3.07,-.04,1.18,1.43],
        [-.12,3.21,.75,1.21,1.53],[.08,3.37,1.47,1.13,1.45],
        [.28,3.46,2.04,.95,1.18],[.47,3.5,2.64,.69,.81],
        [.82,3.43,3.34,.51,.56],[1.4,3.28,3.99,.39,.43],
        [2.18,3.17,4.41,.31,.34],[3.14,3.13,4.56,.24,.27],
        [4.25,3.18,4.51,.19,.21],[5.47,3.36,4.25,.14,.16],
        [6.74,3.66,3.82,.1,.12],[7.97,4.04,3.26,.074,.085],
        [9.1,4.42,2.59,.045,.055],[10.12,4.64,1.8,.014,.015]
      ];
      let last;
      spine.forEach(([a,y,b,w,h],i)=>{
        const p=spine[Math.max(0,i-1)],q=spine[Math.min(i+1,spine.length-1)];
        const axis=new T.Vector3(q[0]-p[0],q[1]-p[1],q[2]-p[2]).normalize();
        const side=new T.Vector3(axis.z,0,-axis.x).normalize();
        const up=axis.clone().cross(side);
        const ring=Array.from({length:12},(_,j)=>{
          const t=j*Math.PI/6;
          return new T.Vector3(a,y,b).addScaledVector(side,w*Math.cos(t)).addScaledVector(up,h*Math.sin(t)).toArray();
        });
        if(last)for(let j=0;j<12;j++){
          const k=(j+1)%12;
          face([last[j],last[k],ring[k],ring[j]],j<6?(j===2||j===3?light:flank):j===8||j===9?fold:hide);
        }
        if(!i)face(ring.slice().reverse(),hide);
        if(i===spine.length-1)face(ring,hide);
        last=ring;
      });
      for(const [a,b,s,hind] of [[-1.68,-1.35,-1,false],[-.31,-1.72,1,false],[-.71,1.94,-1,true],[1.15,1.34,1,true]]){
        const floor=grade(a,b),r=hind?.46:.335,k=[a-.12*s,1.26,b+(hind?-.18:.19)];
        const hip=[a-.26*s,hind?3.23:2.77,b+(hind?-.15:.34)];
        g.oval(...hip,r*1.4,hind?1.18:.94,r*1.57,flank,0,hind?-.17:.13,10);
        beam(hip,k,r*1.32,hide,r*.92,10);
        beam(k,[a,floor+.17,b],r*.95,hide,r*.86,10);
        g.oval(...k,r, .32,r,hide,0,0,8);
        g.disk(a,b,floor-.05,.32,r*1.09,hide,r*.85,10);
        contact(a,b,1.94*r,1.94*r,2.6);
        for(let j=-1;j<=1;j++){
          if(!hind&&j!==-s)continue;
          g.oval(a+j*r*.48,floor+.12,b-r*(1-.12*Math.abs(j)),.1,.12,.13,0x897e6c,0,.23,6);
        }
      }
      contact(-.21,.32,1.89,2.78,4.52,.31,1.71);
      g.oval(-1.65,6.46,-3.63,.37,.2456,.211,flank,0,0,12);
      g.oval(-1.33,6.37,-3.59,.32,.16,.187,hide,-.12,0,10);
      for(const s of [-1,1]){
        g.oval(-1.59,6.52,-3.63+s*.197,.072,.061,.031,0x211d18,0,0,7);
        g.oval(-1.58,6.53,-3.63+s*.226,.017,.018,.01,0xc29652,0,0,6);
        g.oval(-1.2,6.45,-3.59+s*.143,.04,.024,.017,fold,0,0,6);
        beam([-1.63,6.36,-3.63+s*.186],[-1.09,6.3,-3.59+s*.119],.014,0x302928,.009,5);
      }
      break;
    }
    case 'pittsburgh-ever-watchful':{
      frame(0,0,.23);
      const patina=0x423d38,lit=0x716653,dark=0x2b2928,fur=0x50493d;
      slab(.94,.94,.72,0x343436);
      block(0,.744,0,.96,.048,.96,0x454446);
      block(0,.781,0,.83,.026,.79,dark);
      const egg=(a,y,b,w,h,d,col=patina,l=0,p=0)=>g.oval(a,y,b,w,h,d,col,l,p,8);
      const line=(p,q,r,col=lit,end=r)=>beam(p,q,r,col,end,6);
      // Weight on left heel, other knee released. Trousers fall over
      // the shoes in two stout ridges above the laces.
      for(const s of [-1,1]){
        const a=-.154+s*.143,b=.13+s*.078,k=[a,.0+1.242,b-.076];
        egg(a,.852,b-.06,.083,.065,.16,dark);
        block(a,.806,b-.06,.153,.024,.28,dark);
        line([a,.893,b],k,.085,patina,.096);
        line(k,[-.155+s*.097,1.694,.123],.096,patina,.122);
        for(const y of [.92,.972,1.224])egg(a,y,y>1?b-.074:b,.097,.037,.101,patina,s*.16);
        line([a,1.03,b-.116],[a,1.224,b-.172],.008);
      }
      egg(-.153,1.664,.118,.207,.162,.144);
      egg(-.146,1.914,.112,.245,.321,.163,patina,-.052);
      egg(-.151,1.751,.11,.221,.067,.173,dark);
      block(-.147,1.754,-.065,.087,.055,.019,lit);
      block(-.379,1.659,.079,.086,.214,.104,dark);
      line([-.368,1.72,.1],[-.374,1.799,.162],.032,dark);
      for(const s of [-1,1]){
        const a=-.145+s*.116;
        block(a,1.982,-.04,.104,.112,.024,patina);
        line([a-.05,2.026,-.056],[a,2.006,-.06],.009);
        line([a,2.006,-.06],[a+.05,2.026,-.056],.009);
        line([a,2.18,.053],[-.14+s*.026,2.07,-.06],.037,lit,.009);
        line([a,1.88,-.033],[a+s*.04,1.791,-.035],.012,lit,.004);
      }
      egg(-.262,2.061,-.056,.032,.044,.013,lit);
      for(let i=0;i<4;i++)egg(-.15,1.84+i*.068,-.052,.008,.008,.007,lit);
      line([-.345,2.087,.12],[-.423,1.85,.055],.094,patina,.07);
      line([-.423,1.85,.055],[-.35,1.64,-.067],.071,patina,.043);
      line([.046,2.09,.112],[.152,1.866,.015],.095,patina,.072);
      line([.152,1.866,.015],[-.025,1.795,-.117],.07,patina,.045);
      for(const [a,y,b] of [[-.35,1.611,-.069],[-.061,1.797,-.116]]){
        egg(a,y,b,.05,.059,.032,lit);
        for(let j=0;j<4;j++)line([a-.033+j*.019,y,b-.024],[a-.027+j*.019,y-.056,b-.018],.009,patina);
      }
      // Turned head and peaked service cap, visor over the brow.
      egg(-.123,2.19,.104,.084,.108,.08);
      frame(-.095,.108,-.91);
      egg(0,2.333,0,.106,.138,.109);
      egg(0,2.285,-.047,.089,.098,.083,lit);
      for(const s of [-1,1]){
        egg(s*.102,2.317,.005,.023,.038,.022,lit);
        egg(s*.04,2.333,-.121,.024,.009,.009,dark);
        line([s*.015,2.35,-.126],[s*.074,2.345,-.096],.012,patina);
      }
      line([0,2.346,-.121],[0,2.29,-.158],.012,lit,.022);
      line([-.036,2.255,-.127],[.033,2.254,-.127],.006,dark);
      g.disk(0,0,2.39,.057,.117,dark,.122,12);
      egg(0,2.463,-.009,.153,.054,.148,patina,0,.14);
      egg(0,2.396,-.123,.125,.016,.093,dark,0,-.14);
      egg(0,2.449,-.15,.026,.033,.009,lit);
      // Seated shepherd, nose lifted to the officer's hand.
      frame(0,0,.23);
      egg(.2,.964,-.173,.156,.18,.197,fur);
      egg(.143,1.113,-.139,.129,.247,.143,fur,-.39);
      for(const s of [-1,1]){
        const b=-.138+s*.082;
        egg(.183,.924,b,.144,.114,.071,patina,.42);
        line([.09,1.167,b],[.024,.835,b],.047,fur,.031);
        egg(-.017,.828,b,.081,.035,.044,lit);
        line([.077,1.285,b],[.184,1.139,b],.037,lit,.008);
      }
      line([.309,.906,-.18],[.371,.848,-.303],.044,fur,.036);
      line([.371,.848,-.303],[.164,.821,-.346],.037,fur,.01);
      line([.133,1.25,-.138],[.073,1.431,-.117],.118,fur,.087);
      line([.102,1.337,-.13],[.092,1.365,-.126],.109,dark);
      egg(.067,1.454,-.112,.105,.106,.088,fur);
      line([.022,1.46,-.114],[-.078,1.556,-.11],.067,fur,.038);
      egg(-.08,1.558,-.111,.033,.024,.039,dark);
      for(const s of [-1,1]){
        egg(.011,1.496,-.112+s*.066,.012,.013,.012,dark);
        line([.114,1.508,-.11+s*.046],[.15,1.636,-.11+s*.07],.043,fur,.003);
      }
      break;
    }
    case 'pittsburgh-forest-devil':{
      // Separate the compression members in depth at apparent crossings.
      frame(0,0,.303);
      const foot=(a,b)=>[a,grade(a,b)+.025,b];
      const bars=[
        [foot(.18,-1.69),[-.19,4.28,-.81],.071],
        [foot(1.87,.85),[-.64,3.68,1.38],.078],
        [foot(-1.49,1.27),[-.91,3.43,-.67],.072],
        [[.55,.52,-.52],[3.69,3.94,-.22],.089],
        [[.15,1.24,.61],[-3.76,4.07,.23],.082],
        [[-3.14,3.77,-1.04],[-.41,3.35,1.13],.056],
        [[-1.21,2.92,-.79],[1.07,2.7,.88],.051],
        [[-1.56,.97,.75],[.72,2.94,.24],.062],
        [[.09,.86,-.34],[1.61,2.57,-.52],.054],
        [[-.98,2.15,.98],[.68,1.29,-.65],.047]
      ];
      bars.forEach(([p,q,r],i)=>{
        beam(p,q,r,i%3===0?0xcbd2d2:0xa8b3b8,r,10);
        for(const [end,other] of [[p,q],[q,p]]){
          const span=Math.hypot(...other.map((v,k)=>v-end[k]));
          const at=d=>end.map((v,j)=>v+(other[j]-v)*d/span);
          beam(at(.018),at(.055),r+.004,seam,r+.004,10);
          beam(at(-.012),at(.009),r*.87,glint,r*.87,10);
          g.oval(...at(-.026),.027,.027,.027,0x727e82,0,0,6);
        }
        if(i<3){
          g.disk(p[0],p[2],p[1]-.103,.116,.143,seam,.109,8);
          contact(p[0],p[2],.27,.27,.38);
        }
        if(p[1]<1.9){
          const stop=q[1]>1.94?(1.94-p[1])/(q[1]-p[1]):1;
          const n=Math.max(1,Math.ceil(stop*Math.hypot(q[0]-p[0],q[2]-p[2])/.29));
          for(let j=0;j<n;j++){
            const [a,y,b]=p.map((v,k)=>v+(q[k]-v)*stop*(j+.5)/n);
            contact(a,b,.32,.32,y+.21,0,y-.21);
          }
        }
      });
      const tips=bars.flatMap(([p,q])=>[p,q]);
      for(const [i,ends] of [
        [0,[2,4,6,16]],[2,[4,6,13,17]],[4,[8,14,18]],
        [1,[3,5,7,9,12]],[3,[9,11,13,15]],[5,[10,12,14]],
        [6,[8,16,19]],[7,[13,17,19]],[8,[14,16,18]],
        [9,[10,12,14]],[10,[12,18]],[11,[13,15,18]],
        [12,[15,18]],[13,[15,17]],[14,[16,19]],[15,[17,19]],
        [16,[19]],[17,[19]]
      ])for(const j of ends)beam(tips[i],tips[j],.0075,0x65747a,.0075,4);
      break;
    }
    case 'pittsburgh-westinghouse':{
      // Project the segmented bronze screen onto the crescent visible in
      // the leaf-off aerial. The pond, terraces and trail stay independent.
      const yaw=-2.13,metal=0x866044,edge=0xb58a61,shade=0x503c33,stone=0x4c4849;
      const place=(a,b,t=0)=>frame(a*Math.cos(yaw)+b*Math.sin(yaw),b*Math.cos(yaw)-a*Math.sin(yaw),yaw+t);
      const rod=(p,q,r,c=edge,e=r)=>beam(p,q,r,c,e,5);
      const oval=(a,y,b,w,h,d,c,l=0)=>g.oval(a,y,b,w,h,d,c,l,0,7);
      function screen(w,h){
        slab(w,.65,.57,stone);
        block(0,.59,0,w+.06,.065,.69,0x736b68);
        block(0,.88,0,w,.52,.26,metal);
        for(const s of [-1,1])block(s*(w/2-.054),(h+.62)/2,0,.109,h-.62,.235,metal);
        for(const y of [1.13,h-.08])block(0,y,0,w,.12,.235,metal);
        for(const y of [1.16,h-.025])block(0,y,.122,w,.025,.035,edge);
        contact(0,0,w,.6,h);
      }
      place(0,-3.28);
      screen(2.32,3.68);
      block(0,1.81,0,1.21,1.39,.19,metal);
      block(0,.86,.14,1.76,.32,.06,stone);
      block(0,1.49,-.126,1.08,.59,.08,shade);
      for(let i=0;i<9;i++)block(0,1.26+i*.059,-.17,.88-(i%3)*.056,.013,.014,edge);
      for(const s of [-1,1]){
        rod([0,3.83,0],[s*1.15,3.66,0],.081,metal);
        rod([0,3.88,.073],[s*1.15,3.71,.073],.024);
        // The two workers project on both sides of the panel.
        const a=.81*s;
        oval(a,2.27,0,.212,.456,.198,metal,s*.06);
        oval(a,2.876,.022,.126,.175,.144,edge);
        oval(a,2.973,0,.136,.093,.139,shade);
        rod([a,2.9,.128],[a-.026*s,2.837,.181],.025);
        for(const j of [-1,1]){
          const k=[a+.105*j,1.61,j===s?.052:-.031];
          rod([a+.078*j,2.06,0],k,.113,metal,.089);
          rod(k,[a+.137*j,1.205,.012],.093,metal,.067);
          block(a+.134*j,1.217,.044,.137,.081,.242,shade);
          const elbow=[a+j*.18,2.26,.109];
          rod([a+j*.141,2.54,0],elbow,.084,metal,.058);
          rod(elbow,[a+j*.099,s===j?2.02:2.47,.205],.058,edge,.039);
        }
        rod([a-s*.08,2.48,.19],[a-s*.158,2.01,.19],.019,shade);
      }
      // Medallion and seated draftsman leaning toward the drawing.
      for(const [z,r,c] of [[.09,.586,edge],[.126,.526,shade]])
        beam([0,2.96,z-.093],[0,2.96,z],r,c,r,22);
      oval(-.111,2.91,.14,.212,.316,.082,metal,-.41);
      oval(.055,3.16,.155,.137,.162,.083,edge,-.32);
      oval(.15,3.101,.193,.072,.106,.058,metal,-.31);
      rod([-.23,3,.195],[-.119,2.723,.216],.076,edge,.061);
      rod([-.119,2.723,.216],[.285,2.858,.203],.061,edge,.029);
      rod([.177,2.98,.226],[.32,2.78,.225],.009,shade);
      for(let i=0;i<8;i++)block(0,1.81+i*.071,.11,.93-(i%3)*.07,.016,.015,edge);
      for(const s of [-1,1]){
        place(2.74*s,-2.31,-s*.64);
        screen(3.02,2.58);
        for(let i=-1;i<=1;i++){
          const a=i*.942;
          // Through openings under oak canopies. Branches stand proud
          // of the reverse and meet the frames above each relief.
          block(a,1.7,0,.85,.682,.123,metal);
          block(a,.86,.138,.816,.321,.038,stone);
          block(a,1.703,.069,.767,.563,.026,shade);
          rod([a,1.05,-.139],[a,2.21,-.136],.057,metal,.025);
          for(const j of [-1,1]){
            rod([a,1.89,-.137],[a+j*.36,2.38,-.122],.032,metal,.011);
            for(let k=0;k<3;k++)
              block(a+j*(.086+.119*k),2.29+.064*(k%2),-.108,.162,.14,.102,metal);
            block(a+j*.426,1.906,.015,.042,1.17,.157,edge);
            // Turtle supports, domed shell and projecting head.
            const u=a+j*.26;
            beam([u,1.194,.046],[u,1.338,.046],.121,metal,.059,7);
            rod([u,1.257,.122],[u,1.277,.214],.035,edge,.025);
          }
          const scene=(s<0?0:3)+i+1;
          if(scene===0||scene===4){
            for(let k=-1;k<=1;k++)beam([a+k*.185,1.599,.088],[a+k*.185,1.599,.124],.077,edge,.077,8);
            block(a,1.731,.098,.605,.13,.061,metal);
            block(a+.189,1.84,.105,.134,.134,.057,edge);
            if(scene===4)rod([a-.29,1.94,.106],[a+.32,1.94,.106],.013);
          }else if(scene===1||scene===3){
            for(let k=-2;k<=2;k++)block(a+.126*k,1.66,.105,.048,.223,.049,edge);
            block(a,1.797,.11,.664,.038,.064,metal);
            if(scene===1)oval(a,1.817,.113,.132,.108,.037,edge);
            else for(let k=0;k<4;k++)block(a,1.464+.031*k,.112,.69,.012,.035,edge);
          }else if(scene===2){
            rod([a-.24,1.472,.105],[a-.24,1.924,.105],.021);
            rod([a-.24,1.864,.105],[a+.17,1.742,.105],.029);
          }else{
            for(let k=-2;k<=2;k++)beam([a+.117*k-.042,1.72,.121],[a+.117*k+.042,1.72,.121],.118+.028*k,metal,.133+.028*k,7);
          }
        }
      }
      // Schoolboy faces the screen across the open paved strip.
      place(0,3.07,Math.PI);
      slab(.92,.93,.69,stone);
      block(0,.727,0,.798,.067,.78,0x625850);
      block(0,.792,0,.57,.068,.573,shade);
      for(const s of [-1,1]){
        const a=.088*s;
        oval(a,.887,.027,.078,.066,.167,shade);
        rod([a,.923,0],[a,1.305,.025],.055,metal,.079);
        rod([a,1.301,.025],[a,1.735,-.011],.087,metal,.113);
        oval(a,1.414,0,.107,.085,.109,metal);
      }
      oval(0,1.881,0,.206,.32,.143,metal,.044);
      g.disk(0,0,1.59,.333,.203,metal,.164,10);
      rod([0,2.116,0],[0,2.239,-.006],.074,metal);
      oval(0,2.324,.002,.113,.155,.12,metal);
      oval(0,2.397,-.026,.122,.103,.125,shade);
      rod([0,2.342,.111],[0,2.31,.145],.022,edge,.017);
      for(const s of [-1,1]){
        oval(s*.045,2.345,.109,.017,.007,.008,shade);
        rod([s*.092,2.152,.074],[0,2.04,.135],.017);
        const elbow=[s*.231,1.88,-.018];
        rod([s*.164,2.103,0],elbow,.079,metal,.061);
        const palm=s<0?[-.232,1.619,.054]:[.166,1.846,.148];
        rod(elbow,palm,.058,metal,.036);
        oval(...palm,.043,.069,.043,edge);
        for(let j=-1;j<=1;j++)rod([palm[0]+j*.016,palm[1],palm[2]+.03],[palm[0]+j*.016,palm[1]-.062,palm[2]+.024],.008,metal);
      }
      block(.191,1.859,.069,.067,.298,.202,shade);
      block(.191,1.862,.171,.048,.264,.01,edge);
      break;
    }
    case 'pittsburgh-pipe-dream':{
      // Two offset returns swept along the Liberty Avenue median.
      frame(0,0,.378);
      const orange=0xe4521c,lip=0xf66c29,cap=0xc13e14,r=.135;
      const low=grade(-.56,0)+r-.014;
      const route=[[-2.78,1.57,-.52],[-.85,1.57,-.52]];
      const bend=fn=>{
        for(let j=1;j<=8;j++)route.push(fn(Math.PI*j/16));
      };
      bend(t=>[-.85+.29*Math.sin(t),1.28+.29*Math.cos(t),-.52]);
      route.push([-.56,low+.46,-.52]);
      bend(t=>[-.56,low+.46-.46*Math.sin(t),-.06-.46*Math.cos(t)]);
      route.push([-.56,low,.06]);
      bend(t=>[-.56,low+.46-.46*Math.cos(t),.06+.46*Math.sin(t)]);
      route.push([-.56,1.93,.52]);
      bend(t=>[-.56+.19*Math.sin(t)**2,1.93+.38*Math.sin(t),.14+.38*Math.cos(t)]);
      route.push([-.34,2.31,-.14]);
      bend(t=>[-.34+.16*Math.sin(t)**2,1.93+.38*Math.cos(t),-.14-.38*Math.sin(t)]);
      route.push([-.18,.73,-.52]);
      bend(t=>[-.18+.38-.38*Math.cos(t),.73-.38*Math.sin(t),-.52]);
      route.push([.35,.35,-.52]);
      bend(t=>[.35+.38*Math.sin(t),.73-.38*Math.cos(t),-.52]);
      route.push([.73,1.28,-.52]);
      bend(t=>[1.02-.29*Math.cos(t),1.28+.29*Math.sin(t),-.52]);
      route.push([2.78,1.57,-.52]);
      const sections=route.map(p=>new T.Vector3(...p));
      let side=new T.Vector3(0,0,1),last;
      sections.forEach((p,i)=>{
        const left=i?new T.Vector3().subVectors(p,sections[i-1]).normalize():new T.Vector3(1,0,0);
        const right=i+1<sections.length?new T.Vector3().subVectors(sections[i+1],p).normalize():new T.Vector3(1,0,0);
        const axis=left.add(right).normalize();
        side.addScaledVector(axis,-side.dot(axis)).normalize();
        const up=axis.clone().cross(side);
        const ring=Array.from({length:14},(_,j)=>{
          const t=j*Math.PI/7;
          return p.clone().addScaledVector(side,r*Math.cos(t)).addScaledVector(up,r*Math.sin(t)).toArray();
        });
        if(last)for(let j=0;j<14;j++){
          const k=(j+1)%14;
          face([last[j],last[k],ring[k],ring[j]],orange);
        }
        last=ring;
      });
      for(const s of [-1,1]){
        beam([2.75*s,1.57,-.52],[2.78*s,1.57,-.52],.143,lip,.143,14);
        beam([2.78*s,1.57,-.52],[2.785*s,1.57,-.52],.126,cap,.126,14);
      }
      const y=grade(.27,-.52);
      block(.27,(.25+y)/2-.02,-.52,.19,Math.max(.04,.29-y),.16,0xa83a19);
      contact(-.56,0,.28,1.31,1.95);
      contact(.27,-.52,1.15,.27,1.47);
      contact(-1.72,-.52,2.14,.27,1.71,0,1.39);
      contact(1.81,-.52,1.97,.27,1.71,0,1.39);
      break;
    }
    case 'pittsburgh-korean-war':{
      // Surveyed wall chords, west to east. The two short arcs face
      // the fan across an open floor. No solid disk across the entry.
      const fan=[[-3.7,.3],[-2.6,1.6],[-1.2,2.3],[.1,2.5],[1.3,2.3],[2.4,1.8],[3.4,.8]];
      const west=[[-2.8,-1.7],[-2.1,-2.6],[-1.3,-3.2],[-.5,-3.5]];
      const east=[[2.1,-3.6],[2.7,-3.1],[3,-2.7],[3.3,-2]];
      const dark=0x242327,edge=0x484449,base=0x343336,etch=0x969188;
      function chord(path,i,t){
        const [a,b]=path[i],[c,d]=path[i+1];
        frame(a+(c-a)*t,b+(d-b)*t,Math.atan2(b-d,c-a));
        return Math.hypot(c-a,d-b);
      }
      for(let i=0;i<6;i++){
        const length=chord(fan,i,.5),n=i<2?5:4;
        const w=length/n;
        for(let j=0;j<n;j++){
          chord(fan,i,(j+.5)/n);
          const u=(i+(j+.5)/n)/3-1;
          const h=1.34+4.51*Math.cos(u*1.46);
          const foot=Math.min(grade(0,-.35),grade(0,.35))-.055;
          // Each fin has a narrow polished face, a broad foot and
          // an angled crown. Leave daylight between adjacent blades.
          const wide=w*.455,slim=w*.38;
          const ring=(y,r,f,b)=>[[-r,y,f],[r,y,f],[r,y,b],[-r,y,b]];
          const bottom=ring(foot,wide,-.43,.39);
          const shoulder=ring(h*.78,slim,-.24,.27);
          const top=ring(h,slim,-.08,.23);
          for(let k=0;k<4;k++){
            const l=(k+1)%4;
            face([bottom[k],bottom[l],shoulder[l],shoulder[k]],k===0?(j%2?base:dark):0x19191b);
            face([shoulder[k],shoulder[l],top[l],top[k]],k===0?edge:dark);
          }
          face(top,0x716d69);
          block(0,foot+.1,0,w,.2,.92,base);
          contact(0,0,w,.92,h);
          // Narrow bands of engraving follow the inward batter.
          if(Math.abs(u)<.76)for(let k=0;k<13;k++){
            const y=.91+k*.058;
            block(0,y,-.434+.19*(y-foot)/(.78*h-foot),w*(k%5===4?.41:.69),.009,.009,0x716e6b);
          }
        }
      }
      for(const path of [west,east])for(let i=0;i<3;i++){
        const w=chord(path,i,.5),y=Math.min(grade(-w/2,0),grade(w/2,0))-.04;
        block(0,y+.1,0,w+.04,.2,.58,base);
        block(0,y+.49,0,w,.62,.47,dark);
        block(0,y+.81,0,w+.012,.045,.505,edge);
        block(0,y+.843,0,w,.024,.49,0x77726c);
        for(let k=0;k<8;k++)block(0,y+.857,-.15+k*.041,w*(k%4===0?.52:.77),.004,.007,etch);
        contact(0,0,w,.58,y+.86);
      }
      // Flush radial inlay strips stop short of the stone benches.
      for(let j=-6;j<=6;j++){
        frame(.06,-.62,j*.153);
        const a=grade(0,-.12),b=grade(0,1.84);
        face([[-.036,a+.014,-.12],[.036,a+.014,-.12],[.052,b+.014,1.84],[-.052,b+.014,1.84]],0x787270);
        for(let k=0;k<6;k++)block(0,a+(b-a)*(.39+k*.021)+.018,.645+k*.041,.061,.005,.014,0xbdb6a9);
      }
      frame();
      break;
    }
    case 'pittsburgh-elongated-disc':{
      // Broad face toward the walk between apartment entrances.
      // Guide oblique gives a flared foot and a gently pinched stem.
      frame(0,0,.255);
      const foot=Math.min(...[-.59,.59].flatMap(a=>[-.5,.5].map(b=>grade(a,b))))-.035;
      const corners=(y,a,b)=>[[-a,y,-b],[a,y,-b],[a,y,b],[-a,y,b]];
      const stone=[corners(foot,.62,.54),corners(.08,.62,.54),
        corners(.65,.528,.449),corners(.68,.505,.426)];
      for(let k=1;k<stone.length;k++)for(let i=0;i<4;i++){
        const j=(i+1)%4,u=stone[k-1],v=stone[k];
        face([u[i],u[j],v[j],v[i]],[0,0x766f64,0x9e9688,0xb6ae9f][k]);
      }
      face(stone[3],0xbfb8aa);
      block(0,.695,0,.465,.034,.286,0x777a78);
      block(0,.718,0,.408,.022,.257,0xb6b9b4);
      // Cross sections of the cast foam pattern, with a thicker shoulder
      // and a small twist in the narrow edge. Close both ends explicitly.
      const sections=[
        [.72,.161,.104,0],[.79,.172,.111,0],[.93,.194,.117,-.007],
        [1.15,.257,.125,-.012],[1.43,.346,.139,-.014],[1.69,.454,.15,-.012],
        [1.96,.555,.163,-.005],[2.17,.596,.166,.004],[2.35,.586,.154,.011],
        [2.51,.541,.139,.015],[2.66,.452,.119,.017],[2.77,.326,.092,.014],
        [2.835,.198,.062,.009],[2.862,.081,.032,.005],[2.87,.013,.008,0]
      ];
      const n=32;
      let last;
      for(const [y,w,d,shift] of sections){
        const ring=Array.from({length:n},(_,i)=>{
          const t=i*2*Math.PI/n,u=Math.cos(t),v=Math.sin(t);
          const a=w*u+shift,b=d*Math.sign(v)*Math.abs(v)**.68;
          return [a,y,b+a*(y-1.6)*.074+.021*u*u];
        });
        if(!last)face(ring,0x979c9a);
        else for(let i=0;i<n;i++){
          const j=(i+1)%n;
          const color=[0xbfc3c0,0xc6c9c5,0xc3c7c4,0xc9ccc8][(i+Math.round(y*19))%4];
          face([last[i],ring[i],ring[j],last[j]],i%16===0?0xa4aba9:color);
        }
        last=ring;
      }
      face(last.slice().reverse(),0xe2e4df);
      contact(0,0,1.24,1.08,.68);
      contact(0,0,.64,.29,1.42,0,.68);
      contact(0,0,1.18,.35,2.87,0,1.42);
      break;
    }
    case 'pittsburgh-thomas-armstrong':{
      frame(0,0,.24);
      const granite=0xb1aaa0,lit=0xd3cec4,edge=0xc1bbb1,shade=0x89857e;
      const o=(a,y,b,w,h,d,c=granite,t=0,n=7)=>g.oval(a,y,b,w,h,d,c,t,0,n);
      const rod=(p,q,r,t,c=granite)=>beam(p,q,r,c,t,7);
      const tier=(y,h,r,t,c)=>g.disk(0,0,y,h,r,c,t,8);
      slab(1.74,1.58,.16,shade);
      block(0,.265,0,1.58,.21,1.44,granite);
      block(0,.427,0,1.46,.114,1.34,edge);
      tier(.484,.18,.817,.73,granite);
      tier(.664,.48,.73,.654,granite);
      tier(1.144,.082,.697,.697,lit);
      tier(1.226,.17,.676,.502,edge);
      tier(1.396,.11,.523,.523,shade);
      tier(1.506,1.49,.492,.444,granite);
      tier(2.996,.09,.472,.493,edge);
      tier(3.086,.16,.485,.633,shade);
      tier(3.246,.092,.646,.646,lit);
      tier(3.338,.21,.576,.452,edge);
      tier(3.548,.114,.464,.464,granite);
      tier(3.662,.105,.406,.387,edge);
      contact(0,0,1.5,1.4,1.23);
      g.post(0,0,.55,3.77);
      // Wreath and raised central shield on the shaft.
      o(0,2.27,.461,.221,.273,.048,shade);
      face([[-.138,2.39,.52],[.138,2.39,.52],[.103,2.18,.52],[0,2.1,.52],[-.103,2.18,.52]],edge);
      for(let s of [-1,1]){
        for(let j=0;j<11;j++){
          const t=.19+j*.251;
          o(s*.231*Math.sin(t),2.255-.304*Math.cos(t),.46-.095*Math.sin(t),.037,.076,.042,edge,-s*(t+.34),5);
        }
        rod([0,1.94,.467],[s*.117,1.875,.432],.022,.034,lit);
      }
      for(let i=-2;i<=2;i++)block(i*.035,2.248,.527,.013,.135,.011,granite);
      block(0,2.358,.527,.241,.044,.012,lit);
      // Staggered boots, pressed trousers and the long split back vent.
      for(let s of [-1,1]){
        const z=s<0?.054:-.042;
        o(.137*s,3.812,z+.05,.084,.061,.166,shade,s*.04);
        rod([s*.137,3.827,z],[s*.119,4.29,z+.025],.09,.106);
        rod([s*.119,4.265,z+.025],[s*.103,4.82,0],.109,.137,edge);
        rod([s*.132,3.919,z+.088],[s*.121,4.295,z+.129],.008,.014,lit);
        rod([s*.12,4.31,z+.125],[s*.095,4.77,.136],.01,.017,lit);
        block(s*.129,4.725,-.136,.249,.817,.117,granite,0,-s*.072);
        rod([s*.184,4.37,-.196],[s*.157,5.01,-.185],.019,.007,edge);
      }
      o(0,5.078,-.012,.281,.486,.191,granite,0,11);
      o(0,5.17,.074,.209,.328,.134,edge);
      for(let s of [-1,1]){
        face([[s*.06,5.566,.157],[s*.209,5.48,.124],[s*.135,5.406,.192],[s*.19,5.38,.165],[0,5.041,.224]],lit);
        rod([s*.182,5.452,.16],[0,5.04,.223],.018,.009,shade);
        rod([s*.208,5.419,-.008],[s*.319,5.073,-.012],.117,.09);
      }
      for(let j=0;j<4;j++)o(.023,4.926+j*.084,.211,.016,.017,.013,shade,0,5);
      rod([-.319,5.086,-.01],[-.344,4.752,.083],.094,.066);
      rod([.321,5.069,-.01],[.191,5.172,.243],.102,.071,edge);
      o(-.345,4.682,.094,.053,.094,.057,edge);
      o(.138,5.18,.261,.091,.055,.054,edge);
      for(let j=0;j<4;j++){
        rod([-.381+j*.022,4.68,.132],[-.37+j*.021,4.603,.119],.012,.009,lit);
        rod([.162,5.144+j*.022,.298],[.075,5.154+j*.021,.287],.012,.009,lit);
      }
      rod([.189,5.194,.27],[.142,5.238,.253],.024,.016,lit);
      rod([-.31,4.732,.119],[-.284,4.67,.129],.02,.014,lit);
      rod([0,5.431,0],[0,5.671,0],.106,.093,edge);
      for(const s of [-1,1])o(s*.046,5.511,.132,.053,.028,.026,shade,s*.18);
      o(-.011,5.744,.017,.131,.174,.141,edge,0,10);
      o(-.022,5.675,.06,.112,.098,.113,edge);
      o(0,5.813,-.028,.142,.125,.149,granite,-.11,9);
      for(const s of [-1,1]){
        o(s*.121,5.727,.002,.026,.05,.026,granite);
        rod([s*.105,5.829,.037],[s*.116,5.659,.053],.034,.022,shade);
        rod([-.026+s*.016,5.772,.152],[-.026+s*.086,5.765,.124],.014,.01,lit);
        o(-.026+s*.047,5.748,.151,.022,.008,.008,shade);
      }
      rod([-.022,5.761,.14],[-.034,5.701,.197],.016,.022,lit);
      rod([-.073,5.663,.157],[.018,5.662,.171],.006,.006,shade);
      o(-.027,5.621,.132,.061,.039,.041,edge);
      break;
    }
    case 'pittsburgh-the-flow':{
      // The slit narrows as the two folded webs rise. The upper lip
      // turns back over the seam, leaving a dark soffit from below.
      frame(0,0,.44);
      const rust=0x84472f,ox=0x613425,cut=0x422720,rim=0xa16547;
      function shell(rows,colors){
        face(rows[0].slice().reverse(),cut);
        for(let j=1;j<rows.length;j++){
          const a=rows[j-1],b=rows[j];
          for(let i=0;i<4;i++){
            const k=(i+1)%4;
            face([a[i],a[k],b[k],b[i]],colors[i]);
          }
        }
        face(rows[rows.length-1],rim);
      }
      for(const s of [-1,1]){
        const u=s*.66,v=s*.19,foot=grade(u,v);
        block(u,foot-.038,v,.95,.116,1.12,0x84786a);
        contact(u,v,.95,1.12,3.98);
        const ring=(y,i,o,z,w)=>[[s*i,y,z+w],[s*o,y,z+w*.43],
          [s*(o-.09),y,z-w],[s*i,y,z-w*.68]];
        shell([ring(foot,.21,1.1,v,.53),ring(.63,.2,1.04,v,.5),
          ring(3.76,.092,.673,v*.7,.36),ring(4.47,.034,.54,v*.5,.31),
          ring(4.94,0,.456,0,.27)],s<0?[ox,cut,rust,cut]:[rust,ox,ox,cut]);
        for(const b of [-1,1])g.disk(u+s*.35,v+b*.46,foot+.02,.032,.031,cut,.031,6);
      }
      shell([[[-.48,4.87,.22],[.45,4.87,.27],[.4,4.87,-.25],[-.44,4.87,-.26]],
        [[-.42,5.18,.17],[.55,5.16,.22],[.48,5.15,-.34],[-.44,5.19,-.32]],
        [[-.29,5.46,.09],[.77,5.4,.12],[.67,5.4,-.47],[-.33,5.48,-.43]],
        [[.03,5.74,-.06],[1.14,5.62,-.04],[1.06,5.63,-.6],[-.03,5.75,-.59]],
        [[.54,5.96,-.24],[1.48,5.89,-.23],[1.45,5.91,-.72],[.51,5.98,-.72]]],
        [ox,cut,rust,rim]);
      // Low slanted label on the street side of the second web.
      block(.69,grade(.66,.19)+.193,.747,.62,.31,.026,cut,0,0,-.24);
      block(.69,grade(.66,.19)+.193,.764,.588,.28,.013,0xc8bda6,0,0,-.24);
      break;
    }
    case 'pittsburgh-phoenix':{
      frame(0,0,-2.42);
      slab(.92,.87,2.38,0xb1a898);
      block(0,2.395,0,.89,.03,.84,0xc3baaa);
      // The dark cleft spirals down the front. Use a much shallower
      // opposing crease on the back, where the wings close together.
      const levels=[[2.41,.21,.20,0,.56],[2.6,.23,.205,0,.48],
        [3.06,.24,.22,-.02,.39],[3.45,.274,.233,-.028,.27],
        [3.93,.286,.247,-.018,.06],[4.33,.289,.253,0,-.26],
        [4.59,.275,.24,.012,-.59],[4.81,.251,.216,.01,-.96],
        [5.04,.222,.195,0,-1.21],[5.19,.166,.14,-.018,-1.32],
        [5.26,.085,.079,-.028,-1.36],[5.28,.015,.015,-.035,-1.4]];
      const bands=levels.map(([y,w,d,u,t],j)=>Array.from({length:24},(_,i)=>{
        const a=t+i*Math.PI/12;
        const notch=i===0&&j<9?.53:i===12?.84:i===1||i===23?.93:1;
        const r=notch*(1+.02*Math.sin(5*i+3*j));
        return [u+w*r*Math.sin(a),y,d*r*Math.cos(a)];
      }));
      face(bands[0],0x302821);
      for(let j=1;j<bands.length;j++){
        for(let i=0;i<24;i++){
          const k=(i+1)%24,a=bands[j-1],b=bands[j];
          const ink=(i===0||k===0)&&j<10?0x211e1a:
            [0x514337,0x584b3e,0x534738,0x4e4237][(i*7+j)%4];
          face([a[i],a[k],b[k],b[i]],ink);
          if((i===2||i===22||i===13)&&j<9)
            beam(a[i],b[i],.009,0x69594a,.007,5);
        }
      }
      face(bands[bands.length-1],0x615347);
      break;
    }
    case 'pittsburgh-ascent-to-woman':{
      // The light square paving stone is separate from the 14 ft carving.
      frame(0,0,-1.46);
      slab(1.08,1.08,.105,0xbab6ae);
      const pale=0xa8a497,green=0x898d80,dark=0x555d55,high=0xbdb9a9;
      const oval=(x,y,z,w,h,d,c,t=0,p=0)=>g.oval(x,y,z,w,h,d,c,t,p,9);
      // Two continuous, unevenly cut lobes. Their common groove sweeps
      // from the ankle round the hip and reappears at the shoulder.
      const levels=[[0,.387,.32,0,-1.06],[.17,.342,.29,.024,-.82],
        [.37,.294,.242,.051,-.47],[.58,.305,.22,.06,-.1],
        [.84,.293,.201,.056,.31],[1.18,.218,.19,.047,.46],
        [1.46,.226,.174,.01,.26],[1.66,.29,.192,-.014,.13],
        [1.9,.26,.213,-.004,-.05],[2.14,.218,.205,.034,-.42],
        [2.38,.205,.174,.069,-.93],[2.55,.194,.18,.064,-1.68],
        [2.81,.256,.186,.01,-2.32],[3.12,.206,.18,-.016,-2.76],
        [3.39,.19,.168,-.017,-3.22],[3.59,.219,.16,.006,-3.59],
        [3.75,.268,.155,.005,-3.85],[3.86,.155,.119,-.025,-4.01],
        [4.02,.103,.096,-.047,-4.24]];
      const bands=levels.map(([y,w,d,u,t])=>Array.from({length:20},(_,i)=>{
        const a=t+i*Math.PI/10,r=i%10===0?.66:i%10===1?.89:1;
        return [u+r*w*Math.sin(a),y+.105,r*d*Math.cos(a)];
      }));
      face(bands[0],green);
      for(let j=1;j<bands.length;j++)for(let i=0;i<20;i++){
        const k=(i+1)%20,a=bands[j-1],b=bands[j];
        face([a[i],a[k],b[k],b[i]],i%10===0?dark:i%10===9?high:i<10?pale:green);
      }
      face(bands[18],green);
      // Low face turned outward from the waist and the raised profile.
      oval(.048,2.14,.162,.174,.226,.115,pale,-.28);
      oval(.05,2.19,.251,.109,.026,.017,dark,-.19);
      oval(.047,2.145,.27,.039,.071,.028,high,-.17);
      oval(.068,2.06,.251,.072,.013,.014,green,-.26);
      oval(.031,2.289,.148,.18,.115,.12,green,.19);
      oval(.052,4.173,.018,.203,.1992,.166,pale,.15);
      oval(.174,4.174,.068,.139,.133,.104,green,-.22);
      oval(.196,4.215,.146,.08,.021,.017,dark,.1);
      oval(.275,4.162,.112,.065,.036,.042,high,-.25);
      oval(-.142,4.206,-.037,.159,.129,.14,green,.26);
      oval(-.299,4.22,-.054,.115,.071,.085,pale,-.24);
      oval(.005,3.856,.106,.292,.074,.091,high,-.28);
      const cut=(pts,r,c)=>pts.slice(1).forEach((q,i)=>beam(pts[i],q,r,c,r,6));
      cut([[-.21,3.77,.108],[-.245,3.45,.128],[-.2,3.16,.148],
        [.044,2.92,.172],[.217,2.744,.091]],.045,green);
      cut([[.21,3.75,-.054],[.236,3.37,-.042],[.194,3.11,-.095],
        [-.13,2.786,-.133]],.047,pale);
      for(let i=0;i<3;i++){
        const u=i*.049;
        cut([[-.299+u,.154,.213],[-.15+u,.365,.202],
          [.11+u,.693,.155],[.206+u*.4,.954,.093]],.013,high);
        oval(-.075+i*.047,4.19,.163,.015,.133-i*.011,.019,green,.2);
      }
      break;
    }
    case 'pittsburgh-bigelow':{
      frame(0,0,-.77);
      const stone=0xb2aaa1,light=0xc5beb5,shade=0x898580;
      const coat=0x45453c,edge=0x696555,recess=0x292d29,skin=0x565246;
      slab(3.24,3.24,.29,shade);
      const tier=(a,b,w,t,c)=>{
        const ring=(y,k)=>[[-k,y,k],[k,y,k],[k,y,-k],[-k,y,-k]];
        const p=ring(a,w/2),q=ring(b,t/2);
        for(let i=0;i<4;i++)face([p[i],p[(i+1)%4],q[(i+1)%4],q[i]],c);
        face(q,c);
      };
      tier(.29,.49,2.94,2.94,stone);
      tier(.49,.58,2.94,2.7,light);
      tier(.58,.74,2.53,2.53,shade);
      tier(.74,.82,2.58,2.33,light);
      tier(.82,1.35,2.17,2.13,stone);
      tier(1.35,1.56,2.13,1.69,light);
      tier(1.56,1.65,1.69,1.69,shade);
      tier(1.65,3.48,1.57,1.36,stone);
      tier(3.48,3.63,1.45,1.61,shade);
      tier(3.63,3.86,1.62,1.84,stone);
      tier(3.86,3.96,1.92,1.92,light);
      tier(3.96,4.06,1.71,1.54,shade);
      tier(4.06,4.23,1.4,1.29,stone);
      tier(4.23,4.32,1.04,.99,recess);
      contact(0,0,2.18,2.18,4.32);
      block(0,1.073,1.083,1.12,.301,.027,shade);
      block(0,1.073,1.1,1.02,.23,.018,stone);
      // Raised name on the lower course.
      const letters=['655656','722227','744557','746447','444447','755557','555775'];
      letters.forEach((rows,i)=>[...rows].forEach((row,j)=>{
        for(let k=0;k<3;k++)if(Number(row)&(4>>k))
          block((i-3)*.119+(k-1)*.026,1.14-j*.027,1.113,.026,.027,.009,shade);
      }));
      const o=(a,y,b,w,h,d,c,t=0,p=0)=>g.oval(a,4.32+y,b,w,h,d,c,t,p,8);
      const limb=(p,q,w,t,c)=>beam([p[0],4.32+p[1],p[2]],[q[0],4.32+q[1],q[2]],w,c,t,8);
      for(const s of [-1,1]){
        const z=s*.088;
        o(.155*s,.069,z+.092,.102,.069,.204,recess);
        limb([.155*s,.11,z],[s*.136,.7,z*.73],.104,.139,coat);
        limb([.136*s,.7,z*.73],[s*.15,1.32,0],.14,.17,coat);
        limb([s*.137,.21,z+.101],[s*.139,.68,z*.73+.132],.012,.008,edge);
      }
      // Bell-shaped skirts part above the forward knee.
      for(let i=0;i<16;i++){
        const a=i*.368+.198,b=a+.368;
        const at=(t,y,r,d)=>[r*Math.sin(t),4.32+y,d*Math.cos(t)];
        face([at(a,.85+.065*Math.cos(a),.38,.294),at(b,.85+.065*Math.cos(b),.38,.294),
          at(b,1.64,.301,.223),at(a,1.64,.301,.223)],i%4===1?0x393c35:coat);
        if(i%3===0)beam(at(a,.88,.38,.294),at(a,1.61,.3,.226),.019,edge,.005,5);
      }
      o(0,1.69,0,.328,.588,.233,coat);
      o(0,2.113,-.018,.403,.208,.232,coat);
      for(const s of [-1,1]){
        limb([s*.252,2.213,.151],[.012,1.974,.245],.062,.023,edge);
        limb([s*.282,2.025,.127],[s*.269,1.39,.17],.019,.013,recess);
        for(let j=0;j<4;j++)o(.107*s,1.89-j*.125,.222,.018,.018,.013,edge);
      }
      limb([-.348,2.142,-.02],[-.425,1.74,.025],.131,.098,coat);
      limb([-.425,1.74,.025],[-.429,1.34,.109],.106,.079,coat);
      o(-.425,1.25,.115,.073,.115,.062,skin);
      limb([.323,2.145,0],[.56,1.862,-.032],.133,.098,coat);
      limb([.56,1.862,-.032],[.375,1.583,.185],.112,.078,coat);
      o(.318,1.559,.193,.104,.067,.058,skin,.24);
      for(let i=0;i<4;i++){
        o(.265,1.526+i*.024,.232,.066,.014,.018,edge,.24);
        o(-.47+i*.028,1.19,.146,.015,.062,.021,skin,.15);
      }
      limb([0,2.23,0],[-.013,2.47,.035],.119,.104,skin);
      o(-.018,2.551,.044,.15,.1922,.163,skin,-.053,-.14);
      o(-.02,2.606,-.017,.156,.136,.14,recess);
      o(-.018,2.505,.183,.032,.066,.044,edge);
      for(const s of [-1,1]){
        o(-.018+s*.061,2.55,.193,.039,.014,.012,recess);
        o(-.018+s*.059,2.577,.19,.051,.013,.014,edge,-.125*s);
        o(-.018+s*.142,2.521,.03,.025,.048,.032,skin);
        o(-.018+s*.039,2.449,.185,.057,.022,.029,recess,-.26*s);
      }
      o(-.018,2.392,.123,.09,.058,.067,coat);
      break;
    }
    case 'pittsburgh-west-end-eagle':{
      const pale=0xc2b9ab,stone=0xaba599,lip=0xd4ccbf,bronze=0x454539,quill=0x64624f;
      slab(2.75,2.75,.29,0x88857c);
      // Curved foot resolved in courses. Half-widths of the chamfered shaft.
      const courses=[[.29,1.19],[.42,1.19],[.46,1.05],[.52,1.03],[.58,.91],
        [.78,.73],[1.06,.61],[1.48,.53],[2.06,.49],[4.53,.414],[4.59,.49],
        [4.68,.49],[4.72,.4],[4.98,.32],[5.05,.28]];
      function course([y,w]){
        const a=w*.81;
        return [[-a,w],[a,w],[w,a],[w,-a],[a,-w],[-a,-w],[-w,-a],[-w,a]].map(([u,v])=>[u,y,v]);
      }
      let prev=course(courses[0]);
      for(const r of courses.slice(1)){
        const next=course(r);
        for(let i=0;i<8;i++){
          const j=(i+1)%8;
          face([prev[i],prev[j],next[j],next[i]],i%2?stone:[.46,.58,4.72].includes(r[0])||r[0]===4.68?lip:pale);
        }
        prev=next;
      }
      face(prev,pale);
      block(0,3.36,.466,.712,1.79,.064,bronze);
      for(const s of [-1,1]){
        block(.344*s,3.36,.503,.024,1.8,.02,quill);
        block(0,3.36+s*.876,.503,.69,.026,.02,quill);
      }
      for(let i=0;i<23;i++)for(const s of [-1,1])
        block(.159*s,3.91-i*.059,.503,.24-.016*(i%4),.013,.012,quill);
      g.oval(0,5.22,0,.315,.299,.315,0x948972,0,0,12);
      g.oval(0,5.84,.01,.188,.43,.196,bronze,0,.25,10);
      g.oval(.034,6.16,.165,.131,.142,.138,quill,0,0,8);
      beam([.09,6.16,.225],[.24,6.127,.283],.066,bronze,.024,6);
      beam([.24,6.127,.283],[.231,6.063,.285],.028,bronze,.005,5);
      for(const s of [-1,1]){
        beam([.098*s,5.65,.07],[.121*s,5.456,.124],.057,bronze,.036,6);
        for(let j=-1;j<=1;j++)beam([.12*s,5.47,.12],[.12*s+j*.04,5.408,.213],.019,quill,.01,5);
        beam([.09*s,5.89,0],[.31*s,6.24,-.06],.136,bronze,.112,7);
        for(let i=0;i<7;i++){
          const u=i/6;
          beam([s*(.11+.203*u),5.85+.38*u,-.09],
            [s*(.198+.337*u),6.55+.58*u,-.23+.164*u],.064,i%2?quill:bronze,.009,5);
          beam([.07*s,5.79,-.08],[s*(.072+.11*u),5.35,-.36+.068*u],.045,bronze,.023,5);
        }
      }
      break;
    }
    case 'pittsburgh-leslie-victory':{
      frame(0,0,-1.04);
      const granite=0xb5ada4,cut=0x87817a,cap=0xc8c0b5;
      const patina=0x504e40,edge=0x726b54,deep=0x303733;
      slab(1.76,1.76,.17,cut);
      block(0,.226,0,1.59,.112,1.59,granite);
      const square=(y,w)=>[[-w,y,w],[w,y,w],[w,y,-w],[-w,y,-w]];
      const base=square(.282,.704),top=square(2.54,.614);
      for(let i=0;i<4;i++){
        const j=(i+1)%4;
        face([base[i],base[j],top[j],top[i]],granite);
        // Shallow incised rows on the surrounding granite faces.
        frame(0,0,-1.04+i*Math.PI/2);
        for(let row=0;row<28;row++){
          const y=.48+row*.063;
          for(const s of [-1,1])block(.255*s,y,.706-(y-.282)*.03986,.36+.019*((row+i)%4),.008,.005,cut);
        }
      }
      frame(0,0,-1.04);
      block(0,2.575,0,1.31,.07,1.31,cap);
      block(0,2.65,0,1.18,.08,1.18,granite);
      block(0,2.725,0,.94,.07,.84,deep);
      const o=(a,y,b,w,h,d,c,t=0,p=0)=>g.oval(a,2.76+y,b,w,h,d,c,t,p,9);
      const line=(a,b,w,c,v=w)=>beam([a[0],a[1]+2.76,a[2]],[b[0],b[1]+2.76,b[2]],w,c,v,6);
      // The exposed forward shoe breaks the hem on the palm side.
      o(-.154,.073,.207,.116,.079,.209,edge);
      o(.16,.064,.004,.104,.066,.16,patina);
      const rings=[[.036,.394,.275,0,-.043],[.4,.349,.256,.025,-.028],[.88,.33,.263,-.048,.029],[1.21,.29,.241,.017,0],[1.44,.242,.192,.026,0],[1.87,.36,.224,0,0],[1.99,.204,.159,-.025,0]];
      let old;
      for(const [y,w,d,u,v] of rings){
        const loop=Array.from({length:20},(_,i)=>{
          const a=i*Math.PI/10+.52*y,r=i%2?.88:1;
          return [u+w*r*Math.sin(a),2.76+y,v+d*r*Math.cos(a)];
        });
        if(old)for(let i=0;i<20;i++){
          const j=(i+1)%20;
          face([old[i],old[j],loop[j],loop[i]],i%2?patina:deep);
        }
        old=loop;
      }
      face(old,patina);
      for(let i=0;i<5;i++){
        line([-.33,.12+i*.158,.115],[.247,.69+i*.144,.173],.031,edge,.012);
        line([.342,.1+i*.123,-.14],[-.222,.62+i*.139,-.194],.021,patina,.046);
      }
      line([.295,1.866,0],[.388,1.46,.17],.122,patina,.091);
      line([.388,1.46,.17],[.167,1.514,.313],.089,edge,.059);
      line([-.28,1.86,.014],[-.39,1.48,.071],.126,patina,.089);
      line([-.39,1.48,.071],[-.443,1.442,.356],.096,edge,.056);
      o(-.443,1.46,.361,.077,.105,.069,patina);
      for(let i=0;i<4;i++){
        o(-.44,1.404+i*.033,.416,.061,.018,.019,edge);
        o(.12+i*.036,1.46,.399,.024,.061,.038,edge,.12);
      }
      line([-.438,1.265,.36],[-.57,2.54,.31],.017,edge,.008);
      for(let i=0;i<16;i++)for(const s of [-1,1]){
        const a=-.49-i*.0048,y=1.77+i*.044;
        line([a,y,.34],[a+s*(.086-i*.004),y+.144-i*.004,.313],.014,patina,.002);
      }
      o(.092,1.795,.334,.369,.372,.072,edge);
      o(.092,1.795,.356,.343,.346,.108,patina);
      o(.092,1.795,.452,.067,.066,.032,edge);
      o(-.026,2.01,0,.112,.164,.122,patina);
      o(-.045,2.221,-.047,.183,.215,.169,deep);
      o(-.057,2.18,.062,.138,.187,.143,patina,-.1,.095);
      o(-.084,2.168,.206,.029,.062,.032,edge);
      o(-.079,2.093,.183,.048,.012,.012,deep);
      for(const s of [-1,1]){
        o(-.076+.054*s,2.202,.19,.035,.014,.014,deep);
        o(-.076+.054*s,2.229,.188,.046,.014,.019,edge,-.13*s);
        for(let i=0;i<5;i++)o(-.05+s*(.142-i*.024),2.266+i*.032,.081,.047,.061,.068,edge,s*.3);
      }
      break;
    }
    case 'pittsburgh-herron-hill':{
      const stone=0xb6aaa0,light=0xc8bdb0,bronze=0x464538,bright=0x716b50,dark=0x282f29;
      const low=Math.min(0,...Array.from({length:12},(_,i)=>grade(1.64*Math.cos(i*Math.PI/6),1.64*Math.sin(i*Math.PI/6))))-.05;
      g.disk(0,0,low,.16-low,1.64,stone,1.64,28);
      g.disk(0,0,.16,.18,1.32,light,1.32,28);
      g.disk(0,0,.34,.16,.91,stone,.87,24);
      g.disk(0,0,.5,.97,.772,light,.716,24);
      g.disk(0,0,1.47,.087,.765,dark,.765,24);
      g.disk(0,0,1.557,.14,.735,bronze,.602,24);
      g.disk(0,0,1.697,.088,.61,bright,.61,24);
      g.disk(0,0,1.785,2.105,.565,bronze,.473,24);
      for(let i=0;i<12;i++){
        frame(0,0,i*Math.PI/6);
        beam([0,1.78,.566],[0,3.89,.474],.015,bright,.011,5);
        frame(0,0,(i+.5)*Math.PI/6);
        for(let j=0;j<30;j++){
          const y=1.9+j*.063;
          block(0,y,.561-(y-1.785)*.0437,.174+.014*((i+j)%4),.009,.007,bright);
        }
      }
      frame(0,0,-1.48);
      g.disk(0,0,3.89,.085,.511,dark,.511,24);
      g.disk(0,0,3.975,.068,.517,bright,.493,24);
      g.disk(0,0,4.043,.214,.49,bronze,.387,24);
      g.disk(0,0,4.257,.159,.387,bronze,.235,24);
      g.disk(0,0,4.416,.037,.235,dark,.235,20);
      for(let i=0;i<8;i++){
        const a=i*Math.PI/4+.3927;
        contact(.96*Math.sin(a),.96*Math.cos(a),.78,.67,.34,a);
      }
      contact(0,0,1.38,1.38,4.45);
      const o=(u,y,v,w,h,d,c,t=0)=>g.oval(u,y,v,w,h,d,c,t,0,9);
      o(0,4.787,0,.237,.351,.254,bronze);
      o(-.027,5.067,.091,.158,.213,.156,bright,.16);
      o(-.073,5.188,.13,.142,.116,.126,bronze);
      o(-.14,5.208,.225,.022,.018,.019,dark);
      beam([-.133,5.18,.173],[-.298,5.166,.211],.067,bright,.028,7);
      beam([-.298,5.166,.211],[-.293,5.094,.208],.03,bright,.006,5);
      for(const s of [-1,1]){
        beam([.113*s,4.652,.026],[.15*s,4.46,.097],.067,bronze,.04,6);
        for(let i=-1;i<=1;i++)beam([.15*s,4.472,.097],[.153*s+i*.054,4.429,.196],.022,bright,.012,5);
        o(.319*s,4.911,-.021,.194,.421,.118,bronze,-s*.54);
        // The outer primaries turn inward again above the head.
        for(let j=0;j<14;j++){
          const t=j/13,u=.238+.22*t,y=4.61+.52*t;
          const tip=.36+.28*Math.sin(t*2.72)+.046*t;
          const end=4.49+.97*t+.286*t*t;
          const mid=(u+tip)/2+.105*t*t;
          const ink=j%2?bright:bronze;
          beam([u*s,y,-.045],[mid*s,(y+end)/2,-.106],.056,ink,.059,6);
          beam([mid*s,(y+end)/2,-.106],[tip*s,end,-.147],.059,ink,.014,6);
          beam([u*s,y,.026],[mid*s,(y+end)/2,-.041],.012,bright,.005,5);
        }
        for(let j=0;j<4;j++)beam([.067*s,4.79,-.122],[(.052+j*.052)*s,4.361,-.316],.052,bronze,.03,5);
      }
      break;
    }
    case 'pittsburgh-snowmen':{
      // Truncate the three shells at their contact circles. Estimated
      // diameters from CMU's full-length view, with no separate pedestal.
      function shell(y,r,bottom,top,rows,sides,color){
        const start=Math.asin((bottom-y)/r),end=Math.asin(Math.min(1,(top-y)/r));
        let h=bottom;
        const width=v=>Math.sqrt(Math.max(0,r*r-(v-y)**2));
        for(let j=1;j<=rows;j++){
          const next=j===rows?top:y+r*Math.sin(start+(end-start)*j/rows);
          g.disk(0,0,h,next-h,width(h),color,width(next),sides);
          h=next;
        }
      }
      const low=Math.min(-.035,grade(.14,0),grade(-.14,0),grade(0,.14),grade(0,-.14))-.015;
      g.disk(0,0,low,.018-low,.144,0x484443,.144,16);
      shell(.584,.602,.004,1.152,16,28,0xffeee0);
      shell(1.516,.414,1.152,1.901,14,24,0x172132);
      shell(2.123,.27,1.901,2.393,12,22,0xffeee4);
      contact(0,0,1.02,1.02,1.15);
      break;
    }
    case 'pittsburgh-two-slender-lines':{
      // Still instant. The long blade on the west turns in toward its
      // partner. The published swept diameter is twice the long lever.
      frame(0,0,.26);
      const steel=0xb7bfc2,edge=0xe5e8e8,shadow=0x727d83;
      const low=Math.min(0,grade(.14,0),grade(-.14,0),grade(0,.14),grade(0,-.14))-.042;
      g.disk(0,0,low,.038-low,.145,shadow,.145,14);
      g.disk(0,0,.038,.047,.095,steel,.081,12);
      g.disk(0,0,.085,2.43,.047,steel,.036,12);
      for(const s of [-1,1]){
        for(const v of [-1,1])g.disk(.075*s,.075*v,.038,.014,.012,edge,.012,6);
        beam([0,2.515,0],[.346*s,2.515,0],.034,steel,.029,8);
        beam([.346*s,2.515,0],[.346*s,3.429,0],.029,shadow,.022,8);
        const a=s<0?.162:0,depth=.056*s;
        const pt=t=>[s*.346+Math.sin(a)*t,3.429+Math.cos(a)*t,depth];
        beam([.346*s,3.429,-.088],[.346*s,3.429,.088],.047,steel,.047,10);
        beam([.346*s,3.429,depth*1.5],[.346*s,3.429,depth*1.8],.021,shadow,.018,8);
        beam(pt(-.9144),pt(-.813),.024,shadow,.032,8);
        beam(pt(-.813),pt(0),.032,steel,.029,8);
        beam(pt(0),pt(2.85),.029,edge,.017,8);
        beam(pt(2.85),pt(3.6576),.017,steel,.008,8);
      }
      contact(0,0,.29,.29,2.52);
      break;
    }
    case 'pittsburgh-carnegie':{
      // Four exposed cut edges, alternately passing and stopping short
      // of the next plate. Keep the corner passages clear at ankle height.
      frame(0,0,.32);
      const plates=[
        [[-1.72,-1.66],[.84,-1.66],[-2.86,-2.68],[2.05,-2.68],0x713c2e],
        [[1.60,-1.99],[1.60,1.04],[2.37,-3.205],[2.37,2.63],0x563127],
        [[1.89,1.83],[-.79,1.83],[2.86,2.85],[-2.11,2.85],0x794331],
        [[-1.67,2.07],[-1.67,-.76],[-2.47,3.205],[-2.47,-2.35],0x64382c]
      ];
      for(const [a,b,c,d,oxide] of plates){
        const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
        const u=dz/length*.032,v=-dx/length*.032;
        const low=p=>Math.min(0,grade(...p))-.07;
        function skin(s){
          return [a,b,d,c].map((p,i)=>[p[0]+s*u,i<2?low(p):11.836,p[1]+s*v]);
        }
        const front=skin(1),back=skin(-1);
        face(front,oxide);
        face(back.slice().reverse(),0x452820);
        for(let i=0;i<4;i++){
          const j=(i+1)%4;
          face([front[i],back[i],back[j],front[j]],i===2?0xaf7454:0x91563c);
        }
        contact((a[0]+b[0])/2,(a[1]+b[1])/2,Math.abs(dx)+.14,Math.abs(dz)+.14,11.836);
      }
      break;
    }
    case 'pittsburgh-moore-reclining':{
      // The cast has its own thin bronze bed above the stone pedestal.
      frame(0,0,.32);
      const patina=0x504b38,high=0x827452,shade=0x39392e;
      slab(2.54,1.33,.31,0xb7aea0);
      block(0,.326,0,2.46,.032,1.28,0x655f50);
      block(0,.369,0,2.388,.054,1.219,shade);
      // Continuous changing sections through the hip, waist and shoulder.
      const rows=[
        [-.57,.65,-.07,.095,.14],[-.44,.649,-.04,.252,.31],
        [-.22,.703,-.05,.292,.421],[.02,.813,-.03,.185,.322],
        [.23,.958,.013,.137,.21],[.47,1.096,.012,.194,.255],
        [.66,1.19,-.025,.212,.325],[.80,1.224,-.045,.14,.224],
        [.879,1.18,-.066,.035,.07]
      ];
      function rim([x,y,z,h,w],i){
        const a=i*Math.PI/8;
        return [x,y+h*Math.cos(a)+w*.24*Math.sin(a),z+w*Math.sin(a)];
      }
      for(let j=1;j<rows.length;j++)for(let i=0;i<16;i++){
        const a=rows[j-1],b=rows[j];
        face([rim(a,i),rim(b,i),rim(b,i+1),rim(a,i+1)],i<2||i>13?high:i>5&&i<11?shade:patina);
      }
      for(const row of [rows[0],rows[8]])face(Array.from({length:16},(_,i)=>rim(row,i)),patina);
      // Bent legs leave a long opening over the almost level lower shin.
      g.oval(-.532,.62,-.21,.519,.206,.245,patina,-.12,0,14);
      g.oval(-.902,.552,-.245,.276,.151,.154,high,.1,0,12);
      beam([-.32,.826,.175],[-.72,1.066,.179],.186,patina,.148,12);
      g.oval(-.73,1.075,.18,.184,.162,.156,high,.23,0,12);
      beam([-.788,1.092,.17],[-1.079,.541,.117],.12,patina,.066,10);
      g.oval(-1.072,.475,.115,.117,.079,.099,shade);
      // The two elbows brace unequal arches beside the rib cage.
      beam([.752,1.273,-.217],[1.062,.883,-.278],.115,patina,.067,11);
      beam([1.062,.883,-.278],[.938,.418,-.294],.073,high,.048,10);
      beam([.953,.449,-.294],[.549,.439,-.23],.061,patina,.045,9);
      beam([.586,1.207,.218],[.837,.977,.409],.097,high,.068,10);
      beam([.837,.977,.409],[.738,.456,.436],.068,patina,.049,9);
      beam([.733,.449,.436],[.392,.43,.369],.057,shade,.033,8);
      beam([.666,1.313,-.019],[.731,1.523,-.061],.079,patina,.057,11);
      g.oval(.754,1.581,-.068,.126,.158,.119,patina,-.23,0,14);
      g.oval(.676,1.561,-.145,.067,.087,.046,high,-.22,0,10);
      beam([.654,1.616,-.176],[.62,1.539,-.183],.023,shade,.012,7);
      break;
    }
    case 'pittsburgh-millennium-panther':{
      frame(0,0,-1.03);
      const bronze=0x43382b,lit=0x66553c,deep=0x241e19,tip=0x9a7851;
      // Rough stone, with a flat spine under the three planted paws.
      const outline=[[-1.24,-.31],[-.99,-.58],[-.28,-.64],[.65,-.54],[1.12,-.4],[1.27,.11],[.97,.51],[.14,.61],[-.65,.54],[-1.19,.32]];
      const low=Math.min(0,...outline.map(([a,b])=>grade(a,b)))-.06;
      const ring=(s,y)=>outline.map(([a,b],i)=>[a*s,y+(y===low||y===.82?0:.062*Math.sin(i*7)),b*s]);
      let last=ring(1,low);
      for(const [s,y] of [[1.015,.29],[.965,.652],[.87,.82]]){
        const next=ring(s,y);
        for(let i=0;i<10;i++){
          const j=(i+1)%10;
          face([last[i],last[j],next[j],next[i]],[0x998e7f,0xa69b8b,0x877d72][i%3]);
        }
        last=next;
      }
      face(last,0xafa390);
      contact(0,0,2.32,1.04,.83);
      const mass=(a,y,b,w,h,d,c=bronze,t=0)=>g.oval(a,y,b,w,h,d,c,t,0,10);
      mass(-.62,1.42,0,.49,.329,.29,bronze,.12);
      mass(-.12,1.49,0,.608,.253,.246);
      mass(.39,1.516,0,.5,.349,.32);
      mass(.78,1.614,0,.4,.254,.248,bronze,.146);
      for(const s of [-1,1]){
        const z=.191*s,heel=s<0?-.99:-.55;
        mass(-.64,1.345,z,.299,.361,.166,bronze,-.39);
        beam([-.51,1.235,z],[heel,1.066,z],.15,bronze,.087,9);
        beam([heel,1.066,z],[heel+.067,.864,z],.087,bronze,.056,9);
        mass(.524,1.498,z,.21,.354,.166,bronze,.24);
        const x=s<0?.61:.965,y=s<0?.88:1.068;
        beam([.553,1.381,z],[.541,1.165,z],.137,bronze,.095,9);
        beam([.541,1.165,z],[x,y,z],.095,bronze,.065,9);
        for(const [u,v] of [[heel+.127,.883],[x+.063,y]]){
          mass(u,v,z,.131,.064,.086,lit);
          for(const k of [-1,0,1])mass(u+.081,v-.013,z+k*.042,.059,.047,.029,bronze);
        }
      }
      // A long, drooping hook behind the rock.
      const tail=[[-.89,1.524,0],[-1.18,1.37,.033],[-1.428,1.078,.073],[-1.562,.77,.103],[-1.584,.52,.147],[-1.511,.39,.183],[-1.391,.417,.216],[-1.347,.52,.219]];
      tail.slice(1).forEach((p,i)=>{
        const r=.084-i*.005;
        beam(tail[i],p,r,bronze,r-.005,8);
        g.oval(...p,r,r,r,bronze,0,0,8);
      });
      mass(1.09,1.674,0,.281,.236,.229);
      mass(1.313,1.587,0,.18,.122,.162);
      mass(1.36,1.521,0,.139,.06,.128,deep);
      for(const s of [-1,1]){
        mass(.986,1.85,s*.155,.092,.103,.063,bronze,-.28);
        mass(1.034,1.875,s*.176,.05,.064,.038,deep);
        mass(1.223,1.72,s*.178,.126,.045,.049,lit,-.14);
        mass(1.273,1.686,s*.181,.049,.024,.02,deep);
        mass(1.296,1.687,s*.195,.015,.014,.01,tip);
        mass(1.391,1.592,s*.084,.109,.077,.083,lit);
        beam([1.277,1.554,s*.141],[1.466,1.545,s*.087],.012,deep,.007,6);
      }
      mass(1.492,1.636,0,.055,.049,.084,deep);
      break;
    }
    case 'pittsburgh-mao-yisheng':{
      frame(0,0,1.29);
      const coat=0x4f4036,shade=0x302a26,edge=0x806549,skin=0x73583e;
      const limb=(p,q,r,s,c=coat)=>beam(p,q,r,c,s,8);
      const round=(a,y,b,w,h,d,c,l=0,p=0)=>g.oval(a,y,b,w,h,d,c,l,p,8);
      for(const s of [-1,1]){
        const a=s<0?-.19:.15,b=s<0?.13:-.08,f=grade(a,b);
        block(a,f+.04,b,.146,.08,.32,shade,-s*.14);
        round(a,f+.093,b+.03,.084,.067,.174,edge,0,.14);
        limb([a,f+.115,b-.03],[s*.14,.59,b*.8],.102,.114);
        limb([s*.14,.59,b*.8],[s*.108,1.14,0],.114,.135);
        limb([a,f+.16,b+.068],[s*.14,.59,b*.8+.111],.01,.006,edge);
        contact(a,b,.19,.34,.96);
      }
      round(0,1.35,-.038,.255,.453,.174,coat,-.06,-.11);
      round(.025,1.667,-.066,.334,.134,.155,coat,-.06);
      for(const s of [-1,1]){
        const hem=[s*.266,1.026,.11],neck=[s*.106,1.787,-.002];
        face([hem,[s*.071,1.12,.204],[0,1.448,.174],neck,[s*.3,1.695,-.011]],coat);
        face([hem,[s*.3,1.695,-.011],[s*.255,1.64,-.18],[s*.223,1.053,-.223]],coat);
        face([neck,[s*.19,1.68,.108],[s*.112,1.666,.131],[0,1.441,.187]],edge);
        limb([s*.215,1.264,.149],[s*.105,1.247,.177],.016,.014,shade);
      }
      face([[-.223,1.053,-.223],[.223,1.053,-.223],[.255,1.64,-.18],[-.255,1.64,-.18]],coat);
      limb([0,1.077,-.229],[0,1.68,-.233],.007,.005,shade);
      limb([0,1.767,.078],[0,1.46,.176],.035,.019,shade);
      for(const y of [1.39,1.31,1.23])round(.015,y,.187,.012,.012,.01,edge);
      limb([.025,1.72,-.07],[.025,1.926,-.06],.102,.086,skin);
      round(.023,1.987,-.057,.133,.172,.143,skin,.065,-.17);
      round(.023,2.067,-.092,.139,.101,.129,shade);
      round(.016,1.91,.024,.097,.072,.077,skin);
      for(const s of [-1,1]){
        round(.022+s*.128,1.976,-.06,.024,.042,.026,skin);
        round(.016+s*.052,2.017,.073,.043,.012,.015,shade,-s*.12);
        round(.016+s*.052,1.998,.076,.024,.007,.009,shade);
      }
      limb([.015,2.022,.078],[.012,1.963,.12],.013,.024,edge);
      limb([-.024,1.929,.1],[.051,1.933,.099],.006,.005,shade);
      // Outstretched sleeve, bent back at the cuff, palm turned upward.
      limb([-.24,1.664,-.039],[-.584,1.581,.091],.119,.093);
      limb([-.584,1.581,.091],[-.889,1.749,.167],.099,.061);
      limb([-.86,1.732,.16],[-.904,1.76,.172],.068,.059,edge);
      round(-.945,1.79,.177,.078,.036,.061,skin,-.54);
      for(let j=0;j<4;j++)limb([-.977,1.81,.134+j*.026],[-1.055+j*.007,1.888-j*.009,.123+j*.032],.013,.008,skin);
      limb([-.922,1.79,.145],[-.944,1.867,.11],.021,.011,edge);
      limb([.276,1.66,-.04],[.457,1.347,.058],.122,.087);
      limb([.457,1.347,.058],[.25,1.369,.298],.092,.061);
      round(.206,1.373,.303,.09,.043,.061,skin);
      const paper=(t,s)=>[.272-.7*t+.082*s,1.364-.17*t-.43*t*t+.046*s,.324+.192*t-.165*s];
      for(let i=0;i<9;i++){
        const a=i/9,b=(i+1)/9;
        face([paper(a,-1),paper(a,1),paper(b,1),paper(b,-1)],i%3?0x826649:0x886d50);
        for(const s of [-1,1])limb(paper(a,s),paper(b,s),.012,.012,edge);
      }
      for(let i=0;i<4;i++)limb([.157+i*.027,1.386,.329],[.138+i*.027,1.335,.382],.015,.011,skin);
      contact(0,0,.53,.36,1.8);
      break;
    }
    case 'pittsburgh-kraus-campo':{
      frame(0,0,0);
      // OSM way 1472123634, metres east and south, closure omitted.
      const rim=[[-5.9,5.6],[-4.7,5.5],[-2.7,5],[-0.4,4.1],[2.6,2.6],[5,1],[6.6,-0.9],
        [6.9,-2.7],[6.3,-4.2],[5.9,-4.8],[5.4,-5.2],[4.7,-5.5],[4,-5.6],[3.3,-5.4],
        [2.7,-5],[2.2,-4.5],[2,-3.7],[2.3,-3.7],[2.6,-3.7],[2.8,-3.5],[2.9,-3.4],
        [3,-3.2],[3,-2.9],[3,-2.7],[2.9,-2.5],[2.7,-2.4],[2,-2],[1.2,-1.6],
        [0.5,-1.5],[-0.2,-1.6],[-0.5,-1.9],[-0.7,-2.8],[-0.9,-3.3],[-2.4,-3.2],[-4.6,-2.8],
        [-5.3,-2.4],[-5.7,-1.9],[-6.3,-1.3],[-6.6,-0.6],[-6.8,0.2],[-6.7,1],[-6.4,1.8],
        [-5.9,2.2],[-5.5,2.4],[-5.1,2.4],[-4.8,2.4],[-4.5,2.2],[-4.2,2],[-4.1,1.7],
        [-4.1,1.4],[-4.1,1.1],[-4.2,0.8],[-4.2,0.5],[-4.2,0.3],[-4,0.1],[-3.8,0.2],
        [-3.6,0.4],[-3.4,0.8],[-3.2,1.3],[-3.2,1.9],[-3.6,2.6],[-5,3.6],[-6.2,4.1],
        [-6.5,4.3],[-6.6,4.5],[-6.6,4.8],[-6.6,5],[-6.5,5.2],[-6.4,5.4],[-6.2,5.5]];
      const top=.48,at=([a,b],h)=>[a,h,b];
      const outline=rim.map(([a,b])=>new T.Vector2(a,b));
      for(const ids of T.ShapeUtils.triangulateShape(outline,[])){
        face(ids.reverse().map(i=>at(rim[i],top)),0xcac5b8);
      }
      const foot=rim.map(([a,b])=>Math.min(.19,grade(a,b)-.07));
      for(let i=0;i<rim.length;i++){
        const j=(i+1)%rim.length,p=rim[i],q=rim[j];
        face([at(p,foot[i]),at(q,foot[j]),at(q,.22),at(p,.22)],0x626267);
        for(const [lo,hi,c] of [[.22,.32,0xc3b9a7],[.32,.35,0x805344],[.35,.45,0xd7cfc1],[.45,top,0xe5dfd6]])
          face([at(p,lo),at(q,lo),at(q,hi),at(p,hi)],c);
      }
      // Scan across the actual contour so the hooks remain open.
      function spans(b){
        const hits=[];
        rim.forEach(([u,v],i)=>{
          const [a,d]=rim[(i+1)%rim.length];
          if((v>b)!==(d>b))hits.push(u+(b-v)*(a-u)/(d-v));
        });
        return hits.sort((a,b)=>a-b);
      }
      const glyph=['012345','12','01643','01623','5612','05623','056432','012','0123456','501623'];
      function digit(a,b,n){
        const segments=[[0,-.14],[.09,-.07],[.09,.07],[0,.14],[-.09,.07],[-.09,-.07],[0,0]];
        for(const k of glyph[n]){
          const [u,v]=segments[k],w=u ? .014 : .094,d=u ? .07 : .014;
          face([[a+u-w,.487,b+v-d],[a+u-w,.487,b+v+d],[a+u+w,.487,b+v+d],[a+u+w,.487,b+v-d]],0x393638);
        }
      }
      for(let row=-11;row<=11;row++){
        const b=row*.48,hits=spans(b);
        for(let k=0;k<hits.length;k+=2){
          const l=hits[k],r=hits[k+1];
          if(r-l>.1)contact((l+r)/2,b,r-l,.48,top);
        }
        const bands=[spans(b-.229),hits,spans(b+.229)];
        for(let col=-14;col<=14;col++){
          const a=col*.48;
          if(!bands.every(line=>line.some((l,k)=>k%2===0&&a-.229>l&&a+.229<line[k+1])))continue;
          face([[a-.229,.483,b-.229],[a-.229,.483,b+.229],[a+.229,.483,b+.229],[a+.229,.483,b-.229]],(row+col)%3?0xf3f1eb:0xebeae4);
          digit(a,b,((row+11)*29+col+14)%10);
        }
      }
      break;
    }
    case 'pittsburgh-our-lady-of-craig-street':{
      frame(0,0,1.49);
      const stone=0xb7b1a4,lip=0xd0cabc,robe=0x858174,fold=0x68675c,lit=0xa39e8b;
      const line=(p,q,r,c,s=r)=>beam(p,q,r,c,s,6);
      const oval=(a,y,b,w,h,d,c,l=0,t=0)=>g.oval(a,y,b,w,h,d,c,l,t,9);
      slab(1.24,1.1,.32,stone);
      block(0,.368,0,1.25,.096,1.11,lip);
      block(0,.548,0,.48,.264,.46,stone);
      block(0,.71,0,.55,.064,.52,lip);
      block(0,.77,0,.39,.06,.38,stone);
      block(0,.187,.554,.8,.215,.016,0x989487);
      for(let i=0;i<6;i++)block(0,.253-i*.027,.566,i===5?.26:.66-i%3*.054,.007,.008,fold);
      oval(0,.884,0,.181,.115,.16,robe);
      for(const s of [-1,1])oval(s*.068,.986,.069,.059,.047,.122,lit,0,.23);
      // Cut deep alternating flutes into the skirt, flowing into the back of the mantle.
      const levels=[[.967,.145,.109,0],[1.05,.19,.148,.01],[1.39,.205,.148,.035],
        [1.7,.22,.15,.012],[1.89,.186,.139,-.01],[2.086,.242,.166,-.009],
        [2.228,.262,.139,0],[2.292,.132,.095,0]];
      let last;
      for(const [h,w,d,dx] of levels){
        const row=Array.from({length:32},(_,i)=>{
          const t=i*Math.PI/16+.085*Math.sin(5*h+i*.27),f=i%2 ? .88 : 1.04;
          return [dx+w*f*Math.sin(t),h,d*f*Math.cos(t)];
        });
        if(last)for(let i=0;i<32;i++){
          const j=(i+1)%32;
          face([last[i],last[j],row[j],row[i]],i%2?robe:0x999381);
        }
        last=row;
      }
      for(const s of [-1,1]){
        const shoulder=[s*.193,2.202,0],elbow=[s*.265,1.919,.048],wrist=[s*.194,1.756,.176];
        line(shoulder,elbow,.099,robe,.083);
        line(elbow,wrist,.095,robe,.057);
        line(wrist,[s*.161,1.688,.201],.036,lit,.042);
        for(let j=0;j<4;j++)line([s*(.134+.016*j),1.7,.21],[s*(.113+.02*j),1.623+.007*j,.197],.011,lit,.007);
        line([s*.138,1.733,.19],[s*.104,1.681,.216],.016,lit,.009);
        line([s*.28,1.96,.046],[s*.227,1.46,-.025],.083,fold,.029);
        line([s*.269,1.91,.105],[s*.22,1.49,.036],.035,lit,.012);
        line([s*.099,2.307,.088],[s*.251,2.083,.124],.045,lit,.029);
        line([s*.25,2.083,.124],[s*.159,1.97,.148],.029,lit,.014);
        line([s*.174,1.864,.098],[s*.069,1.135,.143],.022,lit,.009);
      }
      oval(0,2.293,0,.092,.105,.088,robe);
      oval(0,2.457,-.046,.164,.183,.151,fold,0,.2);
      oval(0,2.432,.057,.109,.136,.112,lit,0,.35);
      for(const s of [-1,1]){
        line([s*.121,2.52,.078],[s*.151,2.29,.001],.041,robe,.062);
        line([s*.151,2.29,.001],[s*.215,2.146,-.1],.063,robe,.042);
        line([s*.12,2.478,-.096],[s*.16,2.164,-.129],.059,robe,.074);
        line([s*.022,2.454,.168],[s*.072,2.463,.14],.008,fold,.005);
        line([s*.024,2.43,.164],[s*.065,2.434,.149],.005,fold,.004);
        oval(s*.027,2.149,.168,.036,.045,.024,lit,-s*.47);
      }
      line([0,2.453,.16],[0,2.394,.182],.009,lit,.017);
      line([-.026,2.37,.155],[.026,2.37,.155],.005,fold);
      line([0,2.144,.167],[0,2.075,.17],.052,lit,.004);
      line([0,2.18,.16],[0,2.228,.166],.007,lit);
      line([-.021,2.211,.165],[.021,2.211,.165],.006,lit);
      for(let i=0;i<12;i++){
        const t=i*Math.PI/12,u=(i+1)*Math.PI/12;
        line([.151*Math.cos(t),2.501+.119*Math.sin(t),.096],[.151*Math.cos(u),2.501+.119*Math.sin(u),.096],.019,lit);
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
