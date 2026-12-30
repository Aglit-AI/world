import * as T from 'three';
import {sculpture} from './artGeometry.js';

// Standalone civic sculpture meshes in World metres. Published envelopes and
// collection dates are documented in atlanticArt. Faces, bearings, reliefs,
// colour, kinetic timing and unmeasured profiles are interpretations.
const tau=2*Math.PI;
const {cos,sin,PI}=Math;
const iron='#536674',basalt='#313842';
const ochre='#a67f45',gold='#efbc4d',ivory='#efeadd',bronze='#604938';
const radial=(a,r,y)=>[r*sin(a),y,r*cos(a)];
const vec=p=>new T.Vector3(...p);

// One indexed mesh per work. A shared local frame keeps rotated details,
// ground contacts and the world collision shapes on the same axes.
export function atlantic({id,x,z,work},ground,{parent},store,offset){
  const {base,vertices,rgb,indices,frame,point,grade,contact,post,face,grid,block,oval,beam,disk,tube,hoop,path}=sculpture(x,z,ground,store,offset);
  // Horizontal sections: height, width radius, depth radius, centre x, centre z.
  // Squaring the section slightly keeps the cut planes on carved stone.
  function loft(levels,ink,n=20,power=1){
    const signed=t=>Math.sign(t)*Math.abs(t)**power;
    grid(n,levels.length-1,(u,t)=>{
      const [y,w,d,a=0,b=0]=levels[Math.round(t*(levels.length-1))];
      return [a+w*signed(sin(tau*u)),y,b+d*signed(cos(tau*u))];
    },ink);
  }
  const sides=[-1,1],stone='#c7bfb2',shade='#9e958a',patina='#475954',edge='#84705c';
  // Deterministic marks and bar patterns stay put across tile unloads.
  let seed=72613;
  function rand(){seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296}
  let motion;
  switch(id){
    case 'dub-spire':{
      // 120 × 3 m. The etched and polished surface stops ten metres up.
      disk(0,0,-.18,.23,2.31,'#89744e',2.31,64);
      disk(0,0,.05,.01,1.56,basalt,1.56,64);
      const radius=y=>1.5-1.425*y/120;
      disk(0,0,.06,109.94,1.5,'#b6c2cc',radius(110),60);
      const at=(a,y,r=0)=>radial(a,radius(y)+r,y);
      for(let i=0;i<34;i++){
        const y=i*.29+.09;
        grid(112,1,(u,j)=>{
          const t=u*tau;
          const h=y+.066*sin(3*t+.42*i)+.04*sin(7*t-.2*i)+j*(.07+.045*cos(6*t+i));
          return at(t,h,.009);
        },i%3?'#e6e8e5':'#8b999f');
      }
      for(const k of sides)grid(160,1,(u,t)=>at(u*tau*2.07+k*PI/2+t*.084,u*9.9+.08,.017),'#889cac');
      disk(0,0,110,10,radius(110),'#f1f8f9',.075,32);
      for(let i=0;i<30;i++){
        const y=110+.31*i;
        disk(0,0,y,.068,radius(y)+.003,'#afc6cb',radius(y+.068)+.003,20);
      }
      post(0,0,1.5,120);
      break;
    }
    case 'dub-moai':{
      frame(0,0,-2.45);
      const lava='#625c56',shadow='#433f3b',plane='#746c61';
      disk(0,0,-.23,.42,1.11,shade);
      disk(0,0,.19,.06,1.13,stone);
      loft([[.25,.68,.44],[.91,.75,.46],[1.1,.67,.44],[1.22,.44,.4],[1.4,.41,.39],
        [1.47,.43,.47,0,.06],[1.9,.46,.47,0,.01],[2.33,.48,.43],[2.59,.52,.42],
        [2.81,.54,.46,0,.035],[3.16,.51,.46],[3.25,.41,.39],[3.25,0,0]],lava,20,.61);
      for(const e of sides){
        // Broad brow with cut-back sockets and elongated ears.
        oval(e*.24,2.47,.411,.197,.104,.025,shadow,e*.09);
        tube([[e*.012,2.526,.516],[e*.18,2.626,.5],[e*.371,2.655,.43],[e*.51,2.59,.195]],.086,plane);
        oval(e*.495,2.2,.043,.098,.426,.158,lava,-e*.05);
        oval(e*.573,2.25,.111,.027,.289,.059,shadow);
        oval(e*.142,2.061,.57,.079,.063,.105,plane);
        tube([[e*.598,1.082,.235],[e*.68,.93,.286],[e*.644,.59,.34],[e*.453,.32,.402]],.049,shadow);
      }
      loft([[2.006,.144,.121,0,.559],[2.087,.171,.195,0,.54],[2.48,.091,.116,0,.443],[2.63,.063,.095,0,.423]],plane,10,.71);
      tube([[-.25,1.737,.483],[-.11,1.782,.518],[0,1.775,.522],[.14,1.77,.517],[.24,1.733,.485]],.043,plane);
      oval(0,1.692,.516,.215,.056,.057,lava);
      oval(0,1.737,.551,.218,.014,.012,shadow);
      post(0,0,1.13,.25);contact(0,0,1.39,.97,3.25);
      break;
    }
    case 'dub-luke-kelly':{
      frame(0,0,.29);
      const white='#ebe4d8',half='#cdbba8',dark='#9a8171',copper=['#a54d32','#944428','#743929','#c46a3d'];
      block(0,.211,0,2.22,.65,1.86,'#999897');
      block(0,.567,0,2.26,.072,1.9,stone);
      loft([[.6,.45,.46],[.85,.545,.54],[1.18,.62,.661],[1.37,.644,.714],[1.555,.639,.678],
        [1.66,.64,.701],[2.01,.65,.677],[2.29,.5,.5],[2.51,0,0]],white,36);
      for(const e of sides){
        oval(e*.277,1.391,.614,.291,.227,.08,white);
        oval(e*.25,1.5,.65,.176,.117,.055,'#e3d7c9');
        tube([[e*.106,1.519,.703],[e*.239,1.485,.708],[e*.386,1.523,.639]],.014,dark);
        tube([[e*.082,1.646,.706],[e*.239,1.685,.692],[e*.446,1.63,.552]],.043,half);
        oval(e*.628,1.358,.017,.143,.238,.1,white);
        oval(e*.117,1.259,.742,.098,.061,.092,white);
        oval(e*.1,1.228,.803,.04,.021,.025,dark);
      }
      loft([[1.215,.086,.084,0,.765],[1.301,.127,.15,0,.729],[1.634,.08,.081,0,.672]],white,16);
      oval(0,1.1,.733,.182,.062,.031,dark);
      oval(0,1.032,.739,.134,.053,.038,half);
      // Irregular overlapping loops of copper over a dark underlayer, kept
      // clear of the forehead, nose and singing mouth.
      oval(0,1.86,-.22,.934,.915,.83,copper[2],.1,0,24);
      oval(0,.846,.22,.555,.31,.52,copper[2]);
      function curl(a,y,b,r,angle){
        const pts=path(11,t=>{
          const u=t*tau,r1=r*(1+rand()*.25);
          return [a+cos(angle)*r1*sin(u)+.025*sin(2*u),y+r1*cos(u),b-r1*sin(angle)*sin(u)+.037*cos(3*u)];
        });
        tube(pts,.014+.01*rand(),copper[Math.floor(4*rand())],true,3,10);
      }
      for(let i=0;i<245;i++){
        const a=rand()*tau,q=rand()*(1.97-.68*cos(a));
        const p=.904*sin(q),y=1.84+.837*cos(q);
        curl(p*sin(a),y,p*cos(a)-.145,.108+rand()*.114,a);
      }
      for(let i=0;i<104;i++){
        const a=rand()*3.8-1.9;
        curl(.55*sin(a),.745+.385*rand()+.28*(1-cos(a)),.65*cos(a)+.097,.06+rand()*.072,a);
      }
      for(const e of sides)for(let i=0;i<14;i++)curl(e*(.088+.016*i),1.159-i*.005,.782-i*.003,.045+rand()*.021,0);
      contact(0,0,2.26,1.9,2.88);
      break;
    }
    case 'dub-wilde':{
      const jade='#456955',fold='#2c4639',pink='#ad6d79',pale='#eadccb',dark='#312f31',hair='#584639';
      frame(0,0,.48);
      // Inclined granite boulder, fractured edges receding behind his elbow.
      const baseRing=[[-1.25,-.19,-.23],[-.75,-.19,-.67],[.25,-.19,-.62],[1.27,-.19,-.19],[1.14,-.19,.57],[.42,-.19,.72],[-.83,-.19,.64],[-1.23,-.19,.32]];
      const shoulder=[[-1.15,1.13,-.16],[-.78,1.35,-.43],[.23,1.07,-.34],[.99,.54,-.12],[.89,.56,.3],[.27,.8,.43],[-.65,1.03,.41],[-1.07,.94,.16]];
      for(let i=0;i<8;i++){
        const j=(i+1)%8;
        face([baseRing[i],shoulder[i],shoulder[j]],['#86766f','#948378','#a6927f'][i%3]);
        face([baseRing[i],shoulder[j],baseRing[j]],i%2?'#807166':'#786960');
        face([shoulder[i],shoulder[j],[-.42,1.23,-.12]],'#ac9c8e');
      }
      oval(-.042,1.092,.149,.249,.157,.194,dark);
      for(const e of sides){
        const hip=[-.02,1.116,.149+e*.089],knee=[.421,1.096-e*.102,.195+e*.099],ankle=[.812,.798+e*.039,.292-e*.066];
        beam(hip,knee,.126,dark,.09,14);
        oval(...knee,.096,.094,.104,dark);
        beam(knee,ankle,.094,dark,.058,14);
        oval(ankle[0]+.073,ankle[1]-.035,ankle[2],.148,.06,.075,'#171a1e',-.45);
        beam([ankle[0]-.038,ankle[1]+.014,ankle[2]],[ankle[0]+.011,ankle[1]-.024,ankle[2]],.069,'#535157');
      }
      oval(-.269,1.312,.1,.226,.408,.178,jade,-.79);
      oval(-.323,1.41,.204,.139,.264,.103,ivory,-.8);
      tube([[-.585,1.492,.165],[-.466,1.344,.253],[-.186,1.241,.315]],.044,pink);
      tube([[-.434,1.621,.21],[-.296,1.479,.303],[-.186,1.241,.315]],.045,pink);
      for(const e of sides)oval(-.414+e*.048,1.504+e*.026,.313,.056,.034,.021,hair,.41);
      for(let i=0;i<3;i++)oval(-.136+i*.039,1.217-i*.043,.287,.015,.014,.011,gold);
      for(const [a,b,q] of [[[-.531,1.494,.104],[-.708,1.337,.275],[-.777,1.113,.378]],[[-.343,1.512,-.014],[-.042,1.419,.053],[.201,1.252,.198]]]){
        beam(a,b,.105,jade,.082);oval(...b,.086,.087,.091,fold);
        beam(b,q,.09,jade,.063);beam(vec(q).lerp(vec(b),.19).toArray(),q,.071,pink,.07);
        oval(q[0],q[1]-.054,q[2]+.017,.062,.092,.047,pale,-.18);
        for(let i=-2;i<=1;i++)oval(q[0]+i*.022,q[1]-.113,q[2]+.033,.013,.046,.018,pale,.15);
      }
      beam([-.456,1.513,.117],[-.527,1.689,.184],.083,pale);
      oval(-.53,1.726,.183,.144,.181,.136,hair,.16);
      oval(-.513,1.697,.261,.112,.142,.095,pale,.071);
      for(const e of sides){
        oval(-.515+.051*e,1.717+.008*e,.344,.027,.007,.008,hair,.13*e);
        oval(-.51+.051*e,1.737+.009*e,.34,.032,.005,.01,hair,-e*.18);
        oval(-.523+e*.113,1.716,.257,.031,.12,.063,hair,.22*e);
      }
      oval(-.505,1.688,.355,.019,.032,.02,pale,-.17);
      tube([[-.55,1.657,.34],[-.505,1.65,.35],[-.459,1.662,.341]],.0049,'#91594f');
      for(let i=0;i<7;i++)tube([[-.585+i*.022,1.78,.32],[-.562+i*.016,1.874,.233],[-.641+i*.027,1.763,.09]],.031,i%2?hair:'#674e3f');
      contact(0,.0375,2.33,1.265,1.37);break;
    }
    case 'dub-joyce':{
      frame(0,0,1.405);
      const coat='#4e4f42',rim='#988259',skin='#8b7859',dark='#343b35';
      block(0,.071,0,1.16,.36,1.08,shade);
      block(0,.267,0,1.19,.086,1.1,stone);
      block(0,.335,0,.88,.052,.87,patina);
      for(const e of sides){
        const foot=[-.12+e*.072,.401,.075-e*.126],knee=[-.033-e*.027,.981,.015-e*.093];
        oval(foot[0],foot[1]+.022,foot[2],.093,.061,.186,coat);
        oval(foot[0],foot[1]+.042,foot[2]+.11,.07,.045,.084,edge);
        beam(foot,knee,.096,coat,.083,14);
        beam(knee,[e*.109,1.44,0],.085,coat,.127,14);
      }
      loft([[1.18,.289,.197],[1.46,.243,.162,.029],[1.63,.215,.146,.06],[1.966,.279,.161,.106],[2.033,.174,.119,.112],[2.04,.052,.087,.118]],coat,18,.86);
      face([[-.031,2.039,.153],[.228,2.029,.153],[.108,1.707,.177]],rim);
      tube([[.078,2.015,.176],[.121,1.933,.184],[.112,1.784,.183]],.03,dark);
      for(const e of sides){
        tube([[.108+e*.109,2.037,.166],[.103+e*.182,1.895,.143],[.059,1.64,.172],[.028+e*.08,1.224,.198]],.023,edge);
        const elbow=[.127+.283*e,1.618,-.058],wrist=e===1?[.486,1.406,.17]:[-.196,1.41,.126];
        beam([.105+.198*e,1.963,0],elbow,.108,coat,.078);
        oval(...elbow,.082,.082,.085,coat);
        beam(elbow,wrist,.084,coat,.059);
        oval(...wrist,.07,.092,.064,skin);
      }
      beam([.483,1.416,.155],[.476,.304,.256],.021,dark);
      oval(.482,1.406,.193,.083,.032,.049,rim);
      for(let i=0;i<4;i++)oval(.053-i*.011,1.625-i*.093,.179,.012,.012,.012,rim);
      disk(.116,0,1.96,.208,.088,skin);
      oval(.119,2.189,.018,.137,.186,.154,skin,-.06,-.21);
      oval(.117,2.099,.108,.092,.079,.066,skin);
      for(const e of sides){
        oval(.119+e*.13,2.175,0,.029,.046,.028,rim);
        hoop(.117+e*.055,2.225,.177,.043,.007,rim,-.062);
        oval(.117+e*.055,2.225,.165,.024,.007,.011,dark);
        oval(.117+e*.028,2.151,.168,.045,.013,.015,dark,-e*.171);
      }
      oval(.117,2.187,.179,.022,.047,.032,rim);
      block(.117,2.226,.182,.035,.012,.011,dark);
      oval(.123,2.355,-.026,.247,.024,.224,coat,.107,-.153);
      oval(.126,2.407,-.037,.167,.108,.169,coat,.107,-.153);
      oval(.127,2.369,-.024,.174,.036,.177,dark,.107,-.153);
      contact(0,0,1.18,1.11,.31);post(.019,0,.355,2.52);post(.48,.213,.067,1.42);break;
    }
    case 'dlr-eclipse':{
      frame(0,0,-.23);
      const rock='#89837b';
      // Stone rim with chamfered edges, held upright by its own weight.
      beam([0,1.018,-.325],[0,1.018,.325],1.039,rock,1.039,56);
      for(const e of sides){
        beam([0,1.018,.325*e],[0,1.018,.374*e],1.039,'#aaa39a',.99,56);
        hoop(0,1.018,.373*e,.985,.013,'#736d63',0,0,60);
      }
      beam([.558,1.661,0],[.89,2.026,0],.23,rock,.238,30);
      beam([.885,2.023,0],[.91,2.052,0],.24,'#a8a096',.208,30);
      contact(0,0,2.09,.741,2.15);break;
    }
    case 'dlr-blackrock-dolmen':{
      const brown='#594b3d',high='#7f7057';
      for(let i=0;i<3;i++){
        const t=.38+i*tau/3;
        frame(.94*sin(t),.94*cos(t),t+PI);
        const h=grade(0,0);
        for(const e of sides){
          oval(.137*e,h+.055,.045,.097,.097,.22,brown);
          beam([.137*e,h+.08,0],[e*.121,.827,.045],.061,brown,.086);
          beam([e*.121,.827,.045],[.11*e,1.67,0],.09,brown,.132);
          const p=[e*.395,2.992,.066],q=[e*.506,3.633,.036];
          beam([e*.181,2.506,0],p,.082,brown,.061);
          beam(p,q,.064,brown,.044);
          oval(...q,.081,.075,.123,high,.264*e);
          for(let j=0;j<4;j++)oval(q[0]+e*(.066-j*.018),3.674,.051+j*.018,.023,.077,.037,high,-.22*e);
        }
        loft([[1.48,.143,.139],[1.69,.235,.163],[1.982,.13,.129,0,-.016],[2.32,.212,.143],[2.47,.244,.122],[2.54,.075,.071]],brown,16);
        beam([0,2.4,0],[0,2.706,-.016],.079,brown,.067);
        oval(0,2.8,0,.122,.204,.144,high,0,-.42);
        oval(0,2.82,.121,.027,.049,.045,high);
        post(0,0,.28,2.98);
      }
      frame();
      const border=[];
      for(let i=0;i<3;i++){
        const a=.38+i*tau/3;
        border.push(radial(a-.314,1.745,3.646),radial(a-.101,1.978,3.66),radial(a+.234,1.797,3.64),radial(a+.639,1.33,3.642));
      }
      const top=border.map(([a,,b])=>[a*(.68+.21*rand()),4.051+.24*rand(),b*(.73+.15*rand())]);
      for(let i=0;i<border.length;i++){
        const j=(i+1)%border.length;
        face([border[i],border[j],[.1,3.654,0]],'#463f38');
        face([border[i],border[j],top[j]],i%2?'#6b5d49':'#584e41');
        face([border[i],top[j],top[i]],i%2?'#796751':'#6c5c4d');
        face([top[i],top[j],[0,4.385,.2]],high);
      }
      post(0,0,1.83,4.38,3.64);break;
    }
    case 'dlr-cecil-king':{
      frame(0,0,-.215);
      const red='#c82729';
      block(-.315,1.68,-.214,1.14,3.456,.122,red);
      block(-.315,3.41,-.214,1.14,.024,.122,'#ee5542');
      block(-.845,1.666,-.159,.071,3.365,.194,'#aa1f22');
      // Folded low leg beside the standing plane.
      block(.614,.521,-.116,1.37,.131,.859,red,0,-.849);
      block(.209,.549,-.115,.096,1.132,.86,'#af2125');
      block(1.091,.062,-.118,.221,.129,.862,red);
      contact(-.315,-.216,1.14,.185,3.43);
      contact(.669,-.115,.98,.86,1.077);
      break;
    }
    case 'uk-angel-north':{
      const rust='#91442b',rib='#ac5837',rim='#bc6641',deep='#6d3527';
      // The steel diaphragms stand proud of the skin across the entire span.
      // Each half advances by 3.5 degrees towards the viewer.
      for(const e of sides){
        const yaw=-e*3.5*PI/180;
        frame(14.19*e,.77,yaw);
        block(0,14.29,0,25.64,4.28,.471,rust);
        for(const k of sides){
          block(0,14.29+k*2.11,0,25.68,.136,.954,rim);
          block(0,14.29,.306*k,25.6,.093,.163,deep);
        }
        for(let i=0;i<=20;i++){
          const x=-12.76+i*1.276;
          block(x,14.29,0,.096,4.217,.941,rib);
          block(x,14.29,.472,.11,4.181,.024,rim);
        }
        contact(0,0,25.63,.951,16.43,0,12.15);
      }
      frame();
      function plated(sections){
        loft(sections,rust,24);
        for(let i=0;i<12;i++){
          const t=i*tau/12;
          grid(1,sections.length-1,(u,j)=>{
            const [h,w,d,a=0,b=0]=sections[Math.round(j*(sections.length-1))];
            return [a+(w+.175*u)*sin(t),h,b+(d+.171*u)*cos(t)];
          },rib);
          tube(sections.map(([h,w,d,a=0,b=0])=>[a+(w+.174)*sin(t),h,b+(d+.171)*cos(t)]),.039,rim,false,4,sections.length*2);
        }
        for(const [h,w,d,a=0,b=0] of sections)if(w>.2){
          grid(28,1,(u,t)=>[a+(w+.17*t)*sin(u*tau),h,b+(d+.17*t)*cos(u*tau)],deep);
          tube(path(22,t=>[a+(w+.16)*sin(t*tau),h,b+(d+.16)*cos(t*tau)]),.047,rib,true,5,24);
        }
      }
      for(const e of sides){
        const a=e*.679;
        plated([[-.27,.446,.571,a,.16],[.52,.471,.696,a,.07],[1.28,.412,.501,a],[2.7,.484,.65,a,-.05],[4.15,.433,.502,a,.027],
          [4.95,.501,.502,a,.109],[6.44,.578,.661,a],[7.698,.626,.803,a],[8.902,.691,.872,a]]);
        post(a,.08,.67,9.1);
      }
      plated([[8.04,1.09,.726],[8.89,1.49,.867],[10.21,1.351,.915],[11.52,1.216,.757],[12.74,1.528,.88],
        [14,1.861,1.01],[15.29,1.995,.923],[16.218,1.9,.788],[16.682,.763,.645],[17.33,.667,.596]]);
      plated([[17.24,.67,.634],[17.68,.841,.808,0,.109],[18.63,.918,.889],[19.32,.798,.793],[19.78,.489,.587],[19.943,.048,.05]]);
      post(0,0,1.57,16.68,8.03);break;
    }
    case 'london-cleopatra':{
      // The two guardians face each other along the embankment.
      const bearing=.37,granite='#b88169',lower='#8f7869',carve='#7e5344';
      frame(0,0,bearing);
      for(const [y,w,h,col] of [[-.2,4.36,.6,lower],[.4,4.07,.254,stone],[.654,3.75,2.042,lower],[2.696,3.966,.2,stone],[2.896,3.553,.28,lower],[3.176,3.207,.304,stone]]){
        block(0,y+h/2,0,w,h,w,col);
      }
      const r=y=>1.234-(y-3.48)*.0279;
      for(let j=0;j<4;j++){
        frame(0,0,bearing+j*PI/2);
        block(0,1.685,1.899,2.57,1.378,.073,bronze);
        block(0,1.685,1.949,2.421,1.227,.04,'#414a43');
        for(let k=0;k<11;k++)block(0,2.147-k*.093,1.976,k%4===0?1.149:1.86,.017,.018,edge);
        const top=22.315;
        face([[-r(3.48),3.48,r(3.48)],[r(3.48),3.48,r(3.48)],[r(top),top,r(top)],[-r(top),top,r(top)]],granite);
        face([[-r(top),top,r(top)],[r(top),top,r(top)],[0,24.36,0]],'#c59173');
        // Three vertical registers, with fine geometric relief marks rather
        // than invented transcriptions of the hieroglyphs.
        for(const e of sides)beam([e*.38,3.73,r(3.73)],[e*.224,22.25,r(22.25)],.013,carve,.01,5);
        for(let i=-1;i<=1;i++)for(let k=0;k<33;k++){
          const y=3.982+k*.551,w=r(y),a=i*w*.577,m=w*.139;
          const key=(j*3+i+k*7+9)%5;
          if(key===0)hoop(a,y,w+.013,m,.023,carve,-.027,0,11);
          else if(key===1)oval(a,y,w+.017,m*.661,.179,.02,carve,0,-.027,8);
          else {
            face([[a-m,y+.152,w+.012],[a+m,y+.148,w+.012],[a+(key-3)*m,y-.087,w+.021]],carve);
            block(a,y-.168,w+.021,m*2.25,.045,.023,carve);
          }
        }
      }
      contact(0,0,4.36,4.36,3.48);contact(0,0,2.45,2.45,24.36,0,3.48);
      for(const e of sides){
        frame(e*5.775*cos(bearing),-e*5.775*sin(bearing),bearing-e*PI/2);
        block(0,.39,0,1.932,1.06,4.214,lower);
        block(0,.961,0,2.021,.176,4.319,stone);
        block(0,1.109,0,1.76,.127,3.991,patina);
        const dark='#314a43',glint='#60796a';
        oval(0,1.582,-.217,.671,.501,1.435,patina);
        oval(0,2.057,.571,.545,.779,.55,patina);
        for(const k of sides){
          oval(.454*k,1.606,-.961,.361,.439,.758,dark);
          oval(.402*k,1.36,.967,.236,.183,.823,patina);
          for(let j=-1;j<=1;j++)oval(.4*k+j*.126,1.32,1.683,.091,.115,.203,glint);
          oval(k*.403,2.685,.537,.228,.607,.302,dark,k*.11);
          for(let j=0;j<8;j++)oval(k*(.393+.017*j),3.104-.105*j,.705,.161,.031,.133,glint);
          oval(.129*k,2.879,1.02,.085,.022,.016,dark,.122*k);
        }
        oval(0,2.813,.661,.382,.447,.383,glint);
        oval(0,3.123,.536,.532,.277,.431,patina);
        oval(0,2.796,1.03,.055,.107,.062,glint);
        oval(0,2.657,1.021,.109,.021,.018,dark);
        beam([0,2.564,.956],[0,2.157,1.038],.084,dark,.057);
        oval(0,3.196,.952,.068,.166,.091,glint);
        contact(0,0,1.98,4.31,1.172);contact(0,0,1.47,3.465,2.191,0,1.16);
        post(0,.546,.598,3.495,2.19);
      }
      break;
    }
    case 'london-monument':
    case 'london-nelson':{
      const fire=id==='london-monument',baseStone=fire?'#cec6b4':'#a9a7a1',trim=fire?'#e1dac7':'#c4bcb1';
      const r=fire?2.57:1.813,foot=fire?8.22:11.822,head=fire?46.1:41.28,w=fire?3.226:3.011;
      // Square stone bases, projecting mouldings and recessed relief panels.
      for(let j=0;j<4;j++){
        const size=fire?7.73-j*.351:13.13-j*1.02;
        block(0,j*.337+.101,0,size,.375,size,j%2?baseStone:trim);
        contact(0,0,size,size,j*.337+.288);
      }
      block(0,(foot+.37)/2,0,2*w,foot-2.164,2*w,baseStone);
      for(const [y,h,size,col] of [[1.336,.231,w*2+.563,trim],[1.568,.421,w*2+.274,shade],[foot-1.003,.247,w*2+.38,shade],
        [foot-.759,.272,w*2+.68,trim],[foot-.487,.226,w*2+.9,trim],[foot-.261,.263,w*2+.12,baseStone]])block(0,y+h/2,0,size,h,size,col);
      for(let j=0;j<4;j++){
        frame(0,0,PI*j/2);
        for(let y=2.45;y<foot-1;y+=.708)block(0,y,w,2*w,.033,.02,shade);
        const y=(foot+1)/2;
        block(0,y,w+.052,2*w-.6,3.187,.167,fire?trim:patina);
        block(0,y,w+.15,2*w-.825,2.94,.072,fire?baseStone:'#313e3c');
        if(fire&&j!==3){
          for(let k=0;k<18;k++)block(0,y+1.179-k*.142,w+.19,k%7?4.328:3.006,.033,.021,shade);
        }else for(let k=0;k<11;k++){
          const a=(k-5)*.397,h=y-.421+rand()*.984,b=w+.191;
          const col=fire?'#d7cfbc':'#696c55';
          oval(a,h,b,.221,.539,.092,col,rand()-.5,0,7);
          oval(a,h+.602,b,.135,.17,.089,col,0,0,6);
          beam([a,h+.146,b],[a-.276,h+rand(),b],.056,col,.056,5);
        }
      }
      frame();
      contact(0,0,w*2+.268,w*2+.268,foot,0,1.226);
      for(let k=0;k<5;k++)disk(0,0,foot+k*.185,.202,r*(1.24-k*.044),k%2?baseStone:trim);
      const flutes=fire?20:24;
      grid(flutes*8,8,(u,t)=>radial(u*tau,r*(1-t*.157+.019*sin(PI*t)-.039*Math.abs(sin(u*flutes*PI))**.65),foot+.91+(head-foot-.91)*t),baseStone);
      post(0,0,r,head,foot);
      if(fire){
        // Doric capital, observation cage, gilded urn and tongues of flame.
        for(let i=0;i<5;i++)disk(0,0,head+i*.362,.377,2.236+i*.187,i%2?baseStone:trim,2.436+i*.187);
        block(0,48.223,0,6.67,.853,6.67,trim);
        block(0,48.7,0,6.779,.186,6.779,shade);
        for(let i=0;i<4;i++){
          frame(0,0,i*PI/2);
          for(const h of [48.937,49.934,50.223,50.97])block(0,h,3.218,6.463,.064,.058,basalt);
          for(let k=-13;k<=13;k++){
            const a=k*.24;
            beam([a,48.758,3.218],[a,50.976,3.218],.019,basalt,.019,5);
            beam([a,50.976,3.218],[a*.457,52.195,1.473],.016,iron,.016,4);
          }
        }
        frame();
        disk(0,0,48.758,3.534,1.799,baseStone,1.595);
        disk(0,0,52.25,.501,1.911,trim);
        loft([[52.743,1.46,1.46],[53.181,.838,.838],[53.919,.883,.883],[54.49,1.605,1.605],[55.395,1.831,1.831],[55.795,1.65,1.65],[56.27,1.339,1.339]],ochre,40);
        for(const y of [52.859,54.45,55.439,56.193])hoop(0,y,0,y<54?1.323:y>56?1.435:1.767,.105,gold,PI/2);
        for(let j=0;j<27;j++){
          const t=j*tau/27,a=cos(t),b=sin(t),h=3.06+1.083*rand();
          loft([[56.18,.36,.36,a,b],[57.414,.42,.35,1.225*a-.244,1.225*b],[56.15+h*.791,.243,.237,.911*a+.121,.911*b],[56.15+h,0,0,.772*a-.244,.772*b]],j%3?gold:'#da952c',8);
        }
        loft([[56.06,1.03,1.03],[58.707,.728,.728,.222],[60.11,.393,.393,-.294],[61.57,0,0,.217]],'#ffd574',14);
      }else{
        // Bronze Corinthian capital. Acanthus leaves curl away from the core.
        disk(0,0,head,3.512,1.617,patina,2.634);
        hoop(0,41.44,0,1.671,.11,edge,PI/2);
        for(let i=0;i<16;i++){
          frame(0,0,tau*i/16);
          for(let j=0;j<2;j++){
            const z=1.608+j*.462,h=head+.19+j*1.296;
            grid(4,8,(u,t)=>[(u-.5)*.794*sin(t*PI)**.6,h+1.765*t,z+.869*t*t+.134*sin(u*PI)],j?'#576451':'#646b55');
            tube([[0,h,z],[0,h+.678,z+.331],[0,h+1.383,z+.625],[0,h+1.726,z+.879],[0,h+1.565,z+1.042]],.052,edge,false,4,7);
          }
          if(i%4===2)hoop(0,44.327,2.987,.295,.104,patina);
        }
        frame();
        block(0,44.995,0,5.739,.484,5.739,patina);
        disk(0,0,45.243,1.347,2.168,baseStone,1.677);
        const statue='#cec5b1',shadow='#aa9c85';
        for(const e of sides){
          oval(e*.284,46.722,.151,.206,.154,.365,shadow);
          beam([e*.284,46.746,0],[e*.232,48.813,0],.169,statue,.267);
          beam([e*.264,46.918,0],[e*.269,47.811,0],.213,shadow,.214);
        }
        loft([[48.032,.636,.565,0,-.223],[48.946,.447,.367],[49.838,.611,.442],[50.246,.656,.423],[50.351,.282,.301]],statue,18,.82);
        for(const e of sides){
          oval(.584*e,50.187,0,.299,.169,.393,shadow);
          beam([.58*e,50.136,0],[.784*e,49.382,.056],.205,statue,.138);
          tube([[e*.264,50.304,.326],[e*.327,49.984,.412],[e*.093,49.231,.384]],.051,shadow);
        }
        beam([.774,49.399,.043],[.368,48.999,.424],.157,statue,.103);
        beam([.371,49.003,.431],[1.056,46.62,.217],.067,shadow);
        // Empty right sleeve pinned across the coat.
        beam([-.776,49.369,.069],[-.208,49.677,.442],.124,statue,.136);
        oval(.013,50.711,.047,.318,.424,.322,statue);
        oval(0,50.68,.349,.052,.104,.091,shadow);
        oval(0,51.115,0,.713,.165,.456,shadow);
        oval(0,51.27,0,.404,.316,.331,shadow);
        for(let i=0;i<4;i++){
          const t=PI*(.25+.5*i);
          frame(7.495*sin(t),7.495*cos(t),t);
          const dark='#2c3937',fur='#435048',light='#596255';
          block(0,.624,0,3.527,1.422,7.331,baseStone);
          block(0,1.43,0,3.596,.196,7.422,trim);
          block(0,1.581,0,3.236,.151,6.994,patina);
          // At this scale the lions' small facial features need fewer
          // subdivisions than the body. Preserve the modeled mane and paws.
          const detail=(a,y,b,w,h,d,ink,lean=0,pitch=0)=>
            oval(a,y,b,w,h,d,ink,lean,pitch,Math.max(w,h,d)>1?11:8);
          detail(0,2.477,-.63,1.133,.91,2.396,fur);
          detail(0,3.084,1.099,1.174,1.484,1.139,dark);
          detail(0,3.902,1.504,.881,.966,.836,fur);
          for(const e of sides){
            detail(e*.779,2.403,-1.622,.644,.914,1.414,fur);
            detail(e*.731,1.946,1.829,.431,.376,1.541,fur);
            detail(e*.749,2.481,1.377,.46,.991,.564,fur,.061*e,.288);
            for(let k=-1;k<=1;k++)detail(e*.761+k*.232,1.879,3.097,.169,.215,.307,light);
            detail(e*.646,4.375,1.327,.242,.276,.245,dark);
            detail(e*.247,3.75,2.231,.378,.294,.295,light);
            detail(e*.355,4.121,2.248,.135,.069,.043,dark,.218*e);
            detail(e*.423,4.236,2.111,.298,.122,.151,fur,.262*e);
          }
          detail(0,3.923,2.451,.271,.137,.129,dark);
          detail(0,3.523,2.176,.384,.206,.293,fur);
          for(let k=0;k<21;k++){
            const a=k*tau/21;
            tube([[.66*sin(a),3.965+.814*cos(a),1.782],[1.05*sin(a),3.747+1.074*cos(a),1.569],
              [1.165*sin(a+.168),3.335+1.134*cos(a),1.228],[.95*sin(a),3.121+.94*cos(a),.911]],.156,k%3===0?light:fur,false,4,6);
          }
          tube([[0,2.046,-2.721],[.812,1.808,-3.024],[1.421,1.717,-1.743],[1.141,1.745,-.832]],.105,dark);
          contact(0,0,3.59,7.416,1.649);contact(0,-.051,2.515,6.207,3.139,0,1.649);
          post(0,1.173,1.114,4.851,3.139);
        }
      }
      break;
    }
    case 'london-single-form':{
      // Original bronze 3.12 × 2 × .254 m, .08 × 1.22 × .91 m self-base.
      // A rolled outer edge and a continuous bore, with irregular chased faces.
      const cast='#48645d';
      block(0,.032,0,1.22,.096,.91,'#394e46');
      const outline=new T.CatmullRomCurve3([[-.614,.088],[-.823,.246],[-.99,.986],[-.876,2.193],[-.495,2.93],[-.061,3.109],
        [.454,3.068],[.856,2.673],[1.008,1.697],[.885,.647],[.627,.138],[.454,.086],[-.227,.086]].map(([x,y])=>new T.Vector3(x,y,0)),true);
      // Parameterise both edges by direction from the aperture to prevent
      // crossing faces where the distance to the rim is shortest.
      const arc=path(96,u=>outline.getPoint(u));
      function shell(u,t,z){
        const p=arc[Math.round(u*arc.length)%arc.length],a=Math.atan2(p.y-2.425,p.x-.228);
        const x=p.x*t+(1-t)*(.228+.263*cos(a)),y=p.y*t+(1-t)*(2.425+.263*sin(a));
        return [x,y,z+.0058*sin(x*24+y*5)*sin(21*y-x*4)+.0034*sin(x*43+y*13)];
      }
      for(const e of sides)grid(96,32,(u,t)=>shell(u,t,e*(.12-.046*Math.exp(-t*51)-.075*Math.exp((t-1)*44))),cast);
      for(const t of [0,1])grid(96,1,(u,v)=>shell(u,t,(v-.5)*(t?.091:.149)),'#385048');
      block(0,.117,.731,.431,.235,.231,stone,0,0,-.173);
      block(0,.212,.768,.359,.116,.022,bronze,0,0,-.752);
      contact(0,0,1.22,.91,.081);contact(0,0,1.836,.249,3.12,0,.081);break;
    }
    case 'london-quantum-cloud':{
      // Compact triangular-section bars, no object allocation per shard.
      // Two sampling densities give the figure a permeable silhouette.
      frame(0,0,-1.353);
      for(const a of sides)for(const b of sides){
        disk(a*2.678,b*1.529,-2,3.27,1.269,'#756555',1.157,16);
        disk(a*2.678,b*1.529,1.27,.377,1.184,iron,1.184,16);
        post(a*2.678,b*1.529,1.27,1.65);
      }
      const color=new T.Color(),up=new T.Vector3(0,1,0);
      function vertex(a,y,b){vertices.push(...point(a,y,b));rgb.push(color.r,color.g,color.b)}
      function shard(x,y,z,r,dark){
        const p=new T.Vector3(x,y,z),dir=new T.Vector3(rand()-.5,rand()-.5,rand()-.5).normalize();
        const a=p.clone().addScaledVector(dir,-.79),b=p.clone().addScaledVector(dir,.79);
        const j=vertices.length/3;
        color.set(dark?rand()>.55?'#52616a':'#6a7e84':rand()>.5?'#8b9fa6':'#b2b9b7');
        const unit=new T.Vector3().crossVectors(dir,up).normalize().multiplyScalar(r);
        for(let k=0;k<3;k++){
          vertex(a.x+unit.x,a.y+unit.y,a.z+unit.z);vertex(b.x+unit.x,b.y+unit.y,b.z+unit.z);
          unit.applyAxisAngle(dir,tau/3);
          const u=j+2*k,v=j+2*((k+1)%3);
          indices.push(u,u+1,v+1,u,v+1,v);
        }
      }
      function cloud(n,x,y,z,w,h,d,dark=true){
        for(let i=0;i<n;){
          const a=rand()*2-1,b=rand()*2-1,c=rand()*2-1;
          if(a*a+b*b+c*c>1)continue;
          shard(x+w*a,y+h*b,z+d*c,dark?.062:.036,dark);i++;
        }
      }
      cloud(1930,0,15.83,0,7.31,13.79,4.233,false);
      cloud(210,0,24.65,0,1.132,1.651,1.307);
      cloud(602,0,18.393,0,2.427,5.059,1.413);
      cloud(222,0,13.328,0,2.021,2.072,1.443);
      for(const e of sides){
        cloud(356,e*1.113,7.201,0,.917,5.643,.916);
        cloud(196,e*2.639,17.287,0,.603,4.793,.813);
        cloud(72,e*1.153,2.075,.404,.724,.464,1.311);
      }
      block(0,1.535,0,7.693,.37,4.683,iron);contact(0,0,7.69,4.68,1.72);
      break;
    }
    case 'uk-dream':{
      frame(0,0,-.803);
      const dolomite='#f1ede4',joint='#d0ccc3',shadow='#b6afa0';
      disk(0,0,-.29,.514,8.5,stone,8.5,72);
      disk(0,0,.222,.078,8.45,dolomite,8.45,72);
      // Continuous contours of the forehead, jaw and back of the head.
      const sections=[[.3,3.128,3.071,-.69],[1.93,2.898,2.938,-.675],[4.8,2.86,2.945,-.699],
        [5.531,2.89,3.463,-.382],[6.012,2.942,4.138,.07],[6.715,3.219,4.343,.138],
        [7.754,3.538,4.514,.142],[8.995,3.726,4.654,.121],[10.539,3.902,4.72,-.024],
        [11.604,3.898,4.618,-.096],[12.574,3.863,4.844,-.067],[14.731,3.727,4.779,-.213],
        [16.39,3.526,4.555,-.383],[17.486,3.176,4.293,-.411],[18.497,2.743,3.749,-.431],
        [19.134,2.23,2.924,-.398],[19.511,1.696,2.16,-.243],[19.886,.926,1.165,-.167],[20,0,0,0]];
      const profile=new T.CatmullRomCurve3(sections.map(([y,w])=>new T.Vector3(w,y,0)));
      const depth=new T.CatmullRomCurve3(sections.map(([y,,d,z])=>new T.Vector3(d,y,z)));
      const bell=(x,y,rx,ry)=>Math.exp(-(x*x/rx/rx+y*y/ry/ry));
      function form(u,t){
        const {x:w,y}=profile.getPoint(t),{x:d,z:b}=depth.getPoint(t);
        const a=u*tau,x=w*sin(a),v=Math.abs(x);
        // Model the cheeks, bridge and philtrum in the same surface as the face.
        const relief=.379*bell(v-1.794,y-10.209,1.216,1.056)-.152*bell(v-1.306,y-11.593,1.368,.676)
          +.343*bell(v-1.133,y-12.354,.968,.377)+.7*bell(x,y-10.89,.445,1.935)
          +.716*bell(x,y-9.533,.528,.663)+.348*bell(x,y-7.86,1.145,.643)+.261*bell(x,y-6.532,.89,.51);
        return [x,y,b+d*cos(a)+Math.max(0,cos(a))*relief];
      }
      grid(104,96,form,dolomite);
      for(let i=1;i<15;i++)grid(96,1,(u,v)=>{
        const p=form(u,(i+v*.012)/15);
        p[0]*=1.002;p[2]*=1.002;return p;
      },joint);
      for(const e of sides){
        oval(e*1.433,11.519,4.192,.962,.412,.255,dolomite,.018*e,-.13,34);
        tube([[e*.484,11.394,4.68],[e*.918,11.246,4.522],[e*1.381,11.2,4.439],
          [e*1.884,11.269,4.323],[e*2.249,11.493,4.076]],.038,shadow,false,7,30);
        oval(e*.477,9.344,4.973,.399,.315,.435,dolomite);
        oval(e*.489,9.205,5.338,.177,.047,.086,shadow,.151*e);
        oval(e*3.735,10.735,-.087,.317,1.295,.663,dolomite,0,.111,22);
        oval(e*3.982,10.821,-.073,.093,.786,.397,joint);
        oval(e*.44,7.939,4.88,.644,.165,.21,dolomite,-.119*e);
      }
      oval(0,7.643,4.887,.92,.209,.194,dolomite);
      tube([[-.953,7.826,4.948],[-.467,7.799,5.038],[0,7.812,5.066],[.467,7.799,5.038],[.953,7.826,4.948]],.032,shadow);
      post(0,0,8.5,.301);post(0,-.536,3.126,5.8);post(0,0,4.316,18,5.8);
      break;
    }
    case 'wlg-bucket-fountain':{
      // 13.28 × 5 × 7.5 m overall, Public Art Heritage Aotearoa.
      const yaw=1.247,black='#313b43',red='#da3021',yellow='#fec72a',blue='#1970c5',water='#80c3d4';
      frame(0,0,yaw);
      block(0,.041,0,13.272,.385,4.997,stone);
      block(0,.303,0,12.842,.169,4.536,'#4c99b0');
      for(const e of sides){
        block(0,.343,2.378*e,13.281,.424,.24,shade);
        block(0,.535,2.378*e,13.278,.121,.291,stone);
        block(6.514*e,.341,0,.25,.437,4.746,stone);
        for(let k=0;k<39;k++)block(k*.329-6.283,.421,e*2.234,.312,.157,.031,k%3?'#3b7b91':'#4d8ca7');
      }
      disk(0,0,.325,6.754,.102,black);
      oval(0,7.146,0,.356,.353,.356,red);
      motion=[];
      for(let k=-1;k<=1;k++){
        const x=k*1.93,z=k===0?.591:-.334;
        tube([[0,7.142,0],[x*.57,7.156,z*.54],[x,7.049,z],[x,6.826,z]],.059,black);
        beam([x,6.83,z],[x,5.782,z],.043,water);
        for(const side of sides)disk(x,z+side*.578,.335,5.918-k*.173,.054,black);
        for(let j=0;j<4;j++){
          const a=x+(j%2?.482:0)*(k===1?-1:1),y=5.945-j*1.465-.178*k;
          const paint=[yellow,red,blue,yellow,blue,red][(j+2*k+6)%6];
          beam([a-.139,y,z-.612],[a-.139,y,z+.612],.043,black);
          for(const e of sides)beam([x,y,z+e*.578],[a-.139,y,z+e*.578],.048,black);
          const lo=vertices.length/3;
          // Open curved scoops, flared lips, dark interior, two pivot bosses.
          for(const e of sides){
            const r=e===1?.492:.454;
            grid(18,1,(u,t)=>[a+r*cos(PI*(1-u)),y+.161-r*sin(PI*u),z+(t-.5)*1.058],e===1?paint:'#675236');
            const pts=path(19,(_,i)=>[a+.492*cos(i*PI/18),y+.161-.492*sin(i*PI/18),z+e*.531]);
            face(pts,paint);
            block(a+e*.478,y+.156,z,.054,.041,1.107,paint);
            oval(a-.139,y,z+e*.544,.071,.071,.037,black);
          }
          block(a,y+.045,z,.865,.019,.98,water);
          motion.push([lo,vertices.length/3,a-.139,y,(k+1)*2.23-j*.954,k===1?-1:1]);
        }
        for(let q=0;q<3;q++)hoop(x+.292,.392,z,.189+q*.185,.012,'#a0dae0',PI/2);
      }
      contact(0,0,13.28,5,.601);contact(0,0,5.16,2.488,6.731,0,.598);
      break;
    }
    default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const metal=id==='dub-spire'||id==='london-single-form';
  const finish=new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:metal?0x9eacb2:0x37383b,shininess:metal?72:31});
  const mesh=new T.Mesh(geometry,finish);
  if(motion){
    const clock={value:0},axles=new Float32Array(4*vertices.length/3);
    for(const [lo,hi,a,y,phase,sign] of motion)for(let i=lo;i<hi;i++)axles.set([a,y,phase,sign],4*i);
    geometry.setAttribute('pivot',new T.BufferAttribute(axles,4));
    finish.onBeforeCompile=shader=>{
      shader.uniforms.time=clock;
      shader.vertexShader='attribute vec4 pivot; uniform float time;\n'+shader.vertexShader
        .replace('#include <beginnormal_vertex>',`
          #include <beginnormal_vertex>
          float bucketPhase=sin(time*1.2+pivot.z);
          float angle=-pivot.w*(.08+.98*smoothstep(.49,.98,bucketPhase));
          vec3 along=vec3(cos(1.247),0.,-sin(1.247));
          mat2 turn=mat2(cos(angle),sin(angle),-sin(angle),cos(angle));
          vec2 n=vec2(dot(along,objectNormal),objectNormal.y);
          vec2 dn=turn*n-n;
          objectNormal+=dn.x*along+vec3(0.,dn.y,0.);
        `).replace('#include <begin_vertex>',`
          #include <begin_vertex>
          vec2 p=vec2(dot(along,position),position.y)-pivot.xy;
          vec2 delta=turn*p-p;
          transformed+=along*delta.x+vec3(0.,delta.y,0.);
        `);
    };
    mesh.onBeforeRender=()=>{clock.value=performance.now()*.001};
    geometry.boundingSphere=new T.Sphere(new T.Vector3(0,3.75,0),8.37);
  }
  geometry.addEventListener('dispose',()=>finish.dispose());
  mesh.name=work.name;
  mesh.position.set(x,base,z);
  mesh.castShadow=!motion;mesh.receiveShadow=true;
  parent.add(mesh);
}
