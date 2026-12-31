import * as T from 'three';
import {carvedStone as sculpture,reliefFinish} from './carvedStone.js';

// Dimensions in metres. +Z faces the viewer before site rotation.
export function slovakia({id,x,z,work},ground,{box,quad,tri,parent},store,offset){
  const g=sculpture(x,z,ground,store,offset);
  const {frame,grade,contact,post,block,oval,beam,disk}=g;
  const pair=[-1,1], {sin,cos,PI}=Math;
  const egg=(a,y,b,w,h,d,c,t=0,p=0,n=6)=>oval(a,y,b,w,h,d,c,t,p,n);
  function stroke(points,r,c,n=6){
    for(let j=1;j<points.length;j++)beam(points[j-1],points[j],r,c,r,n);
  }
  function foot(a,b,w,d,h,c){
    const low=Math.min(-.04,...pair.flatMap(i=>pair.map(j=>grade(a+i*w/2,b+j*d/2)-.025)));
    block(a,(low+h)/2,b,w,h-low,d,c);
    contact(a,b,w,d,h);
  }
  // Portrait proportions use cheek half-width. Hair and clothing belong to the individual.
  function portrait(a,y,b,u,c,shade,tilt=0){
    egg(a,y,b,u,1.28*u,.99*u,c,tilt,0,9);
    egg(a,y-.71*u,b+.32*u,.74*u,.69*u,.68*u,c,tilt);
    for(const s of pair){
      egg(a+s*.96*u,y-.11*u,b,.17*u,.37*u,.21*u,c,s*.13);
      const ex=a+s*.39*u, ey=y+s*.39*u*tilt;
      egg(ex,ey,b+.91*u,.225*u,.074*u,.055*u,shade);
      egg(ex,ey+.129*u,b+.92*u,.32*u,.104*u,.128*u,c,-s*.16+tilt);
    }
    beam([a,y+.16*u,b+.94*u],[a,y-.42*u,b+1.18*u],.09*u,c,.175*u,6);
    egg(a,y-.74*u,b+1.004*u,.3*u,.047*u,.04*u,shade,tilt);
  }

  if(id==='slovakia-hummel'){
    // Estimated from Commons views 01–06. The projecting Carrara lyre
    // and the player share the front of the stepped base.
    frame(0,0,-1.19);
    const m=0xeee6da, cool=0xc8c3be, patina=0x423936, dark=0x272526, leaf=0x61554a;
    foot(0,0,2,1.88,.14,cool);
    block(0,.23,0,1.82,.18,1.7,m);
    block(0,.39,0,1.53,.14,1.44,cool);
    block(0,.56,0,1.33,.2,1.22,m);
    block(0,.72,0,1.13,.12,1.04,m);
    block(0,1.904,0,.92,2.25,.86,m);
    block(0,3.07,0,1.02,.1,.95,cool);
    block(0,3.18,0,1.12,.12,1,m);
    contact(0,0,1.82,1.7,.32);
    contact(0,0,1.53,1.44,.46);
    contact(0,0,1.33,1.22,.66);
    contact(0,0,1.13,1.04,.78);
    contact(0,0,1,1,4.19);
    block(0,3.29,0,.79,.1,.59,patina);
    egg(0,3.395,0,.433,.147,.247,patina,0,0,11);
    disk(0,0,3.41,.29,.188,patina,.124,12);
    portrait(-.018,3.841,.045,.205,patina,dark,.09);
    for(const s of pair){
      beam([s*.31,3.38,.137],[s*.078,3.53,.19],.066,leaf,.02);
      for(let i=0;i<5;i++)egg(s*(.194+.02*sin(i*2))-.017,3.78+i*.054,-.014,.066,.084,.135,dark,s*.44);
      for(let i=0;i<11;i++){
        const y=3.12-i*.129;
        beam([s*.523,y,.506],[s*.523,y-.16,.5],.065,patina,.085,7);
        beam([s*.53,y,.55],[s*.59,y-.117,.57],.038,leaf,.005,5);
      }
    }
    for(let i=0;i<6;i++)egg(-.145+.051*i,4.048+.036*sin(i*.76),.055,.064,.072,.128,patina,-.45);
    for(let i=0;i<18;i++){
      const t=i*PI/18,q=t+PI/18;
      const p=[.52*cos(t),3.134-.494*sin(t),.516];
      beam(p,[.52*cos(q),3.134-.494*sin(q),.516],.086,patina,.087,7);
      beam(p,[p[0]-.094*sin(t),p[1]-.078*cos(t),.612],.046,leaf,.007,5);
    }
    // Shallow incised Roman capitals.
    ['060003232026','06002026','0006132620','0006132620','260600201303','060020'].forEach((d,i)=>{
      const pt=j=>[(i-2.5)*.1-.033+Number(d[j])*.033,2.2+Number(d[j+1])*.021,.433];
      if(i===0||i===4){
        const lines=i===0?[[0,6,0,0],[0,3,2,3],[2,0,2,6]]:[[2,6,0,6],[0,6,0,0],[0,0,2,0],[0,3,1.7,3]];
        for(const [u,v,w,h] of lines)beam([(i-2.5)*.1-.033+u*.033,2.2+v*.021,.433],[(i-2.5)*.1-.033+w*.033,2.2+h*.021,.433],.005,0x938884,.005,4);
      }else stroke(Array.from({length:d.length/2},(_,k)=>pt(k*2)),.005,0x938884,4);
    });
    // Seated putto, one leg draped down the side, the other folded.
    egg(.54,.68,.61,.19,.155,.16,m);
    egg(.496,.914,.64,.162,.272,.142,m,.26);
    portrait(.46,1.276,.685,.127,m,0xa5998c,.24);
    for(let i=0;i<9;i++)egg(.46+.119*cos(i*.57),1.302+.13*sin(i*.57),.678+.05*cos(i*2),.055,.062,.069,cool);
    stroke([[.51,.659,.68],[.64,.59,.827],[.713,.278,.942]],.085,m);
    egg(.713,.25,.981,.072,.062,.132,m,0,.41);
    stroke([[.45,.67,.659],[.31,.776,.865],[.216,.56,.819]],.079,m);
    egg(.206,.546,.834,.11,.059,.071,m);
    stroke([[.35,1.067,.626],[.17,1.184,.587],[.061,1.526,.485]],.061,m);
    stroke([[.594,1.033,.67],[.56,.902,.842],[.245,.912,.933]],.061,m);
    for(const [a,y,b] of [[.061,1.54,.48],[.236,.926,.92]]){
      egg(a,y,b,.063,.08,.041,m);
      for(let k=-1;k<=2;k++)beam([a+k*.021,y+.034,b],[a+k*.024,y+.104,b-.029],.012,m,.008,5);
    }
    for(const s of pair)stroke([[.035,.487,.825],[.035+s*.193,.631,.825],[.035+s*.211,.922,.825],[.035+s*.156,1.064,.825]],.036,m);
    block(.035,1.011,.826,.4,.034,.056,cool);
    for(let k=-3;k<=3;k++)beam([.035+k*.039,.59,.827],[.035+k*.039,1,.827],.006,cool,.006,4);
    contact(.23,.8,1.19,.49,1.58);
  }else if(id==='slovakia-liszt'){
    frame(0,0,-.23);
    const rock=0xa9a094,trim=0xd1c7b6,c=0x514c40,h=0x34342e;
    foot(0,0,1,.8,.24,rock);
    block(0,.37,0,.77,.26,.66,trim);
    block(0,1.035,0,.62,1.07,.56,rock);
    for(const y of [.54,1.31,1.49,1.61])block(0,y,0,.72,.071,.65,trim);
    block(0,1.71,0,.49,.14,.44,rock);
    contact(0,0,.8,.69,2.69);
    egg(0,1.974,0,.284,.256,.145,c);
    egg(-.017,2.068,0,.434,.17,.192,c,-.08);
    disk(0,0,2.12,.24,.134,h,.098,9);
    portrait(-.025,2.455,.026,.139,c,h,.095);
    for(const s of pair){
      block(s*.229,1.984,.093,.173,.403,.166,c,0,-s*.22);
      stroke([[s*.093,2.237,.124],[s*.241,2.141,.188],[s*.172,2.094,.202],[s*.198,2.063,.19],[s*.09,1.788,.15]],.026,0x756956);
      for(let j=0;j<5;j++)beam([-.029+s*(.083+.012*j),2.568,.042-j*.034],[-.025+s*(.143+.016*j),2.212+.017*j,.044-j*.027],.053,h,.019,7);
    }
    for(let j=0;j<4;j++)egg(0,2.055-j*.069,.165,.013,.013,.019,trim);
    stroke([[-.111,2.233,.117],[0,2.174,.163],[.111,2.233,.117]],.026,h);
    // The five horizontal rails of the musical staff bow around the portrait.
    for(let k=-5;k<=5;k++){
      const a=k*.181,b=1.09-.41*a*a,y=grade(a,b);
      beam([a,y,b],[a,y+.72,b],.012,h);
      if(k===5)continue;
      const next=a+.181,z1=1.09-.41*next*next;
      for(let j=0;j<5;j++)beam([a,.21+j*.108,b],[next,.21+j*.108,z1],.011,h,.011,5);
      if(k%3===0){
        const y1=.32+.054*(k+3);
        egg(a-.038,y1,b,.05,.031,.023,h,.4);
        beam([a,y1,b],[a,y1+.19,b],.009,h);
      }
      contact(a+.09,(b+z1)/2,.22,.086,.73,Math.atan2(b-z1,.181));
    }
  }else if(id==='slovakia-bernolak'){
    frame(0,0,-1.83);
    const stone=0xd5d3c8,c=0x424447,h=0x22272a;
    foot(0,0,1.06,1,.14,0xb2afa5);
    block(0,.216,0,.925,.152,.87,stone);
    block(0,1.008,0,.565,1.432,.556,stone);
    contact(0,0,.93,.88,.3);
    contact(0,0,.58,.57,2.55);
    disk(0,0,1.72,.086,.195,c,.21,12);
    beam([0,1.785,0],[0,1.982,0],.187,c,.235,10);
    egg(0,1.981,0,.351,.122,.171,c);
    for(const s of pair){
      beam([s*.322,1.943,0],[s*.075,2.067,0],.063,c,.127,8);
      egg(s*.126,2.313,-.044,.053,.124,.106,h,-s*.19);
      for(let j=0;j<3;j++)egg(s*.116,2.3+j*.062,-.075,.045,.054,.074,c);
    }
    disk(0,0,2.065,.133,.12,h,.103,12);
    block(0,2.136,.102,.068,.046,.031,0xa3a09a);
    portrait(.007,2.334,.026,.132,c,h,-.035);
    egg(-.024,2.475,-.022,.127,.051,.105,h,.17);
    for(let i=0;i<5;i++)egg(0,2.04-.047*i,.169,.012,.012,.013,h);
    // Raised dates on the narrow cast-stone face.
    const digits=['1111110','0110000','1101101','1111001','0110011','1011011','1011111','1110000','1111111','1111011'];
    for(const [i,d] of [...'1762 1813'].entries()){
      if(d===' ')continue;
      const a=(i-4)*.045;
      for(const [j,[u,v,w,l]] of [[0,1,.033,.006],[1,.5,.006,.032],[1,-.5,.006,.032],[0,-1,.033,.006],[-1,-.5,.006,.032],[-1,.5,.006,.032],[0,0,.033,.006]].entries()){
        if(digits[d][j]==='1')block(a+u*.015,1.191+v*.031,.282,w,l,.01,c);
      }
    }
  }else if(id==='slovakia-donner'){
    frame(0,0,1.49);
    const c=0x625849,h=0x433e35,clay=0x847463,pink=0xb49983;
    foot(0,0,.98,.92,.17,pink);
    block(0,1.013,0,.682,1.686,.635,pink);
    block(0,1.871,0,.714,.047,.668,0xd3bca8);
    contact(0,0,.73,.69,2.88);
    egg(.022,2.114,0,.281,.246,.19,c,-.19);
    egg(0,2.22,0,.388,.172,.21,c,-.087);
    disk(-.027,0,2.28,.23,.149,h,.105,10);
    portrait(-.078,2.616,.033,.151,c,h,.17);
    for(const s of pair){
      for(let j=0;j<4;j++)egg(-.084+s*.145,2.518+j*.069,-.057,.071,.073,.11,h);
      stroke([[s*.118,2.392,.059],[s*.292,2.252,.162],[s*.165,2.19,.219],[.024,1.94,.151]],.037,clay);
    }
    for(let j=0;j<4;j++)stroke([[-.012,2.326-.048*j,.189],[.117,2.253-.055*j,.224],[.261,2.244-.047*j,.141]],.017,h);
    egg(-.061,2.747,-.037,.155,.092,.136,h,.15);
    // Scrolled railing salvaged from the Maria Theresa monument.
    for(let j=-4;j<=4;j++){
      const a=j*.217,b=.896-.386*a*a,y=.591+.23*a*a;
      beam([a,grade(a,b),b],[a,y+.08,b],.017,h);
      egg(a,y+.088,b,.027,.04,.027,clay);
      post(a,b,.027,y+.128);
      if(j===4)continue;
      const k=a+.217,l=.896-.386*k*k;
      for(const d of [0,.316])beam([a,y-d,b],[k,.591+.23*k*k-d,l],.018,h);
      for(const s of pair){
        const path=Array.from({length:10},(_,i)=>{
          const r=.103-.009*i,t=i*.6,u=a+.109+s*r*cos(t);
          return [u,y-.158+s*r*sin(t),.896-.386*u*u];
        });
        stroke(path,.009,c,5);
      }
      // Follow the sloping top rail independently of the taller finials.
      for(const t of [.25,.75]){
        contact(a+.217*t,b+(l-b)*t,Math.hypot(.217,l-b)/2,.036,
          y+.23*(k*k-a*a)*t+.018,Math.atan2(b-l,.217));
      }
    }
  }else if(id==='slovakia-pribina'){
    frame(0,0,-.19);
    const c=0x494a41,l=0x736955,h=0x2e312f;
    foot(0,0,1.71,1.49,.963,0xc8b7a4);
    // Deep central cleft in the ankle-length tunic. Paired fists cradle the sword.
    for(const s of pair){
      block(.279*s,1.022,.11,.382,.12,.61,h);
      beam([.295*s,1.04,0],[.17*s,3.03,0],.365,c,.298,8);
      block(.52*s,2.072,-.242,.232,2.2,.352,c,0,.066*s);
      for(let i=0;i<4;i++)beam([s*(.066+.138*i),1.03,.313-.018*i],[s*(.061+.097*i),3.06,.294-.014*i],.052,i%2?h:l,.019,5);
      beam([s*.522,3.809,0],[s*.763,3.286,.212],.276,c,.195,8);
      beam([s*.763,3.286,.212],[s*.256,3.416,.599],.193,c,.109,9);
      beam([s*.436,3.37,.459],[s*.347,3.399,.533],.167,l,.148,9);
      egg(s*.206,3.436,.63,.139,.108,.119,c);
      for(let k=0;k<4;k++)beam([s*(.126+.048*k),3.49,.709],[s*(.135+.048*k),3.36,.716],.023,l,.019,6);
      stroke([[s*.193,4.013,.197],[s*.381,3.887,.365],[s*.13,3.519,.582]],.047,l);
    }
    beam([0,2.95,0],[0,3.907,0],.438,c,.62,9);
    disk(0,0,2.948,.132,.477,h,.476,14);
    for(let j=-4;j<=4;j++)block(.46*sin(j*.31),3.012,.46*cos(j*.31),.101,.097,.045,l,j*.31);
    beam([-.898,3.462,.635],[.414,3.462,.635],.021,l,.059,4);
    beam([.41,3.455,.635],[.689,3.455,.635],.043,c);
    beam([.41,3.255,.635],[.41,3.649,.635],.034,l);
    egg(.701,3.455,.635,.074,.083,.077,l);
    disk(0,0,3.827,.4,.245,c,.176,10);
    portrait(0,4.251,.05,.219,c,h,-.049);
    beam([0,4.157,.192],[0,3.837,.296],.199,h,.054,9);
    for(let j=-3;j<=3;j++)beam([.046*j,4.123,.343-.007*j*j],[.026*j,3.847+.012*j*j,.322],.023,c,.009,5);
    egg(0,4.413,-.035,.251,.149,.235,h);
    for(const s of pair)egg(.21*s,4.219,-.077,.08,.211,.135,h,s*.19);
    contact(0,0,1.37,.91,4.57);
  }else if(id==='slovakia-solunski-bratia'){
    frame(0,0,.22);
    const c=0x56584f,h=0x3a413e,l=0x808678;
    foot(0,0,3.5,1.76,.162,0xa19c91);
    block(0,.196,0,2.29,.074,1.062,c);
    // A deep loop of cloth falls from the cross-bearing arm.
    beam([-.443,.231,-.097],[-.434,2.456,-.08],.486,c,.343,10);
    for(let j=0;j<6;j++)beam([-.94+j*.142,.236,.193],[-.724+j*.098,2.461,.165],.069,j%2?h:c,.035,6);
    egg(-.412,2.399,0,.475,.283,.318,c,.04);
    stroke([[-.77,2.32,.14],[-.83,2.001,.353],[-.577,2.129,.451]],.128,c);
    stroke([[-.821,2.08,.393],[-.809,1.307,.434],[-.564,.981,.483],[-.363,.879,.476],[-.078,1.023,.457]],.051,l);
    beam([-.568,1.841,.491],[-.568,2.499,.491],.028,l);
    block(-.568,2.362,.491,.269,.047,.049,l);
    egg(-.563,2.131,.504,.08,.109,.068,c);
    portrait(-.394,2.813,.087,.182,c,h,-.038);
    egg(-.39,2.954,.01,.19,.113,.188,h);
    beam([-.395,2.71,.194],[-.363,2.406,.271],.151,h,.061,8);
    // Open panels and exposed shoe on the right.
    beam([.392,.23,-.115],[.41,2.48,-.08],.46,h,.324,9);
    block(.445,1.262,.19,.437,1.991,.274,c,0,-.065);
    egg(.411,.316,.357,.121,.083,.234,l);
    egg(.421,2.36,0,.445,.301,.257,c,-.09);
    beam([.74,2.38,.043],[.826,1.274,.112],.211,c,.193,7);
    for(let j=0;j<3;j++)beam([.636+j*.112,2.115,.244],[.625+j*.161,1.243,.306],.054,l,.025,6);
    beam([.675,.221,.368],[.675,2.078,.368],.026,l);
    stroke([[.675,2.078,.368],[.623,2.137,.368],[.549,2.077,.368]],.026,l);
    egg(.673,1.92,.364,.098,.076,.083,c);
    portrait(.396,2.781,.092,.192,c,h,.137);
    beam([.397,2.677,.227],[.43,2.245,.247],.168,h,.044,8);
    for(let k=-3;k<=3;k++)egg(.4+k*.055,2.957-.006*k*k,.017,.076,.095,.169,l);
    // Glagolitic book, raised crucifix and the small Roman pyxis.
    block(.046,1.976,.457,.49,.639,.063,h,0,.146);
    block(.046,1.976,.478,.451,.593,.062,0xb2bebb,0,.146);
    block(.085,2.312,.521,.028,.209,.018,l,0,.146);
    block(.092,2.354,.52,.131,.023,.021,l,0,.146);
    disk(.694,.398,1.825,.158,.082,l,.081,12);
    disk(.694,.398,1.969,.024,.09,c,.09,12);
    egg(.694,2.008,.398,.035,.031,.035,l);
    for(let j=0;j<6;j++)for(let k=0;k<4;k++)block(-.112+.089*k+.01*j,2.168-j*.071+.014*k,.513,.059,.02,.012,l,0,.15);
    for(const s of pair){
      beam([s*.26,2.331,.219],[s*.142,2.224,.494],.115,c,.075);
      for(let j=-1;j<=2;j++)beam([s*.138+j*.026,2.244,.511],[s*.129+j*.026,2.181,.528],.014,c,.012,5);
    }
    contact(0,0,2.18,1.161,3.07);
  }else if(id==='slovakia-nitra-immaculata'){
    // Cross-shaped memorial outline. One assembly includes the entire Marian cycle.
    const stone=0xd2cfc6,ash=0xaca9a2,l=0xeee9dc,gold=0xd3a239,axis=.278;
    frame(0,0,axis);
    for(const s of pair)foot(0,0,s===1?4.36:2.36,s===1?2.36:4.36,.35,ash);
    for(const [y,t,r,top,c] of [[.34,.37,2.071,1.91,stone],[.71,1.9,1.583,1.26,stone],[2.59,.218,1.599,1.671,l],[2.808,1.257,1.153,.907,stone],[4.065,.19,.96,1.062,l],[4.255,2.234,.786,.374,stone],[6.489,1.758,.398,.315,l],[8.247,.322,.338,.657,stone]])disk(0,0,y,t,r,c,top,8);
    for(let j=0;j<4;j++){
      frame(0,0,axis+j*PI/2);
      egg(0,1.743,1.379,.52,.742,.131,ash);
      for(let k=0;k<10;k++){
        const t=k*PI/5,u=t+PI/5;
        beam([.512*cos(t),1.74+.7*sin(t),1.458],[.512*cos(u),1.74+.7*sin(u),1.458],.053,l,.053,5);
      }
      for(const s of pair){
        beam([s*.176,1.36,1.513],[s*.119,1.922+.061*s,1.506],.143,stone,.08,6);
        egg(s*.117,2+.061*s,1.531,.093,.117,.086,l);
        beam([s*.344,5.521,.561],[s*.14,6.682,.399],.093,l,.036,5);
      }
      disk(0,.776,4.236,.35,.102,l,.214,8);
      disk(0,.776,4.586,.299,.214,l,.097,8);
      beam([0,4.885,.776],[.083,5.181,.776],.102,gold,0,6);
      frame(0,0,axis+j*PI/2+PI/4);
      stroke([[0,.628,1.92],[0,1.013,2.077],[0,1.337,1.799],[0,2.227,1.421],[0,2.642,1.624]],.172,l);
      egg(0,1.119,1.914,.242,.283,.24,stone);
      beam([0,1.33,1.888],[0,1.81,1.757],.165,l,.126,6);
      egg(0,1.934,1.786,.134,.14,.134,l);
      for(const s of pair)beam([0,1.56,1.688],[s*.417,1.994,1.6],.136,stone,.026,5);
      beam([.12,1.731,1.846],[.272,1.986,1.925],.054,l);
      disk(.27,1.925,1.99,.184,.064,gold,.093,5);
      const turn=[-.12,.09,.151,-.058][j];
      beam([0,2.808,1.277],[turn,3.912,1.22],.303,l,.191,8);
      egg(turn,3.952,1.22,.273,.195,.193,stone);
      egg(turn,4.219,1.253,.139,.177,.143,l);
      disk(turn,1.253,4.368,j===3?.293:.099,.127,l,j===3?.031:.154,6);
      for(const s of pair)beam([turn+s*.175,3.999,1.29],[s*.256,3.713+turn*s,1.46],.095,l,.065,6);
      beam([.246,3.27,1.469],[.274,4.316+j*.09,1.469],.023,gold,.021,5);
      stroke([[0,4.352,.974],[0,4.783,1.083],[0,5.419,.695],[0,6.067,.428],[0,6.241,.592],[0,6.484,.532]],.086,l);
    }
    frame(0,0,axis);
    egg(0,8.827,0,.399,.353,.399,ash);
    beam([0,9.034,0],[-.079,10.141,0],.382,gold,.165,9);
    egg(-.061,10.15,0,.293,.217,.18,gold);
    egg(-.096,10.476,0,.156,.21,.134,gold,-.186);
    for(const s of pair)stroke([[s*.172,10.198,.086],[s*.229,9.882,.149],[0,10.137,.281]],.067,gold);
    for(let i=0;i<12;i++){
      const t=i*PI/6;
      disk(-.09+.321*cos(t),-.068,10.451+.332*sin(t),.069,.037,gold,.018,5);
    }
    post(0,0,2.113,2.84);
    post(0,0,1.084,10.86);
  }else if(id==='slovakia-sviecky'){
    // Flush triangular paving. Lamp spacing and azimuth estimated from the gallery.
    const stone=0xc3beb6, rim=0x88827b;
    const corners=[[-3.51,.016,2.035],[3.51,.016,2.035],[0,.016,-4.068]];
    // Follow the plaza grade, keeping the stone ball level on its centre pad.
    const low=Math.min(...Array.from({length:32},(_,k)=>grade(.22*cos(k*PI/16),.22*sin(k*PI/16))))-.005;
    disk(0,0,low,.016-low,.22,0xaaa69f,.22,32);
    const paving=(x,z)=>[x,.016+grade(x,z),z];
    const center=[0,.016,0];
    for(let i=0;i<3;i++){
      const [x,,z]=corners[i], [u,,v]=corners[(i+1)%3];
      let prev=paving(x,z);
      for(let j=1;j<=8;j++){
        const next=paving(x+(u-x)*j/8,z+(v-z)*j/8);
        g.face([center,next,prev],0x726c65);
        stroke([prev,next],.017,rim);
        prev=next;
      }
    }
    const profile=[[0,.22],[.052,.332],[.14,.454],[.243,.544],[.37,.608],[.52,.644],[.63,.65],[.742,.641],[.827,.622],[.836,.601],[.851,.601],[.861,.613],[.94,.576],[.96,.569]];
    for(let i=1;i<profile.length;i++){
      const [h,r]=profile[i-1],[top,R]=profile[i];
      disk(0,0,.016+h,top-h,r,i===13?0x343638:i===10?0x645f59:i<4?0xaaa69f:stone,R,32);
    }
    for(const [a,b,r] of [[-.29,-.16,.075],[.046,-.28,.11],[.321,.036,.084],[-.14,.041,.13],[.024,.331,.062]]){
      disk(a,b,.976,.008,r,0x9f9279,r,14);
      disk(a,b,.984,.004,r*.85,0xe0dac1,r*.85,14);
      egg(a-r*.32,.989,b,r*.16,.003,r*.49,0xfff4d2);
    }
    post(0,0,.65,.99);
  }else if(id==='slovakia-druzba'){
    const pink=0xa68379, cut=0x805f56,light=0xb99689;
    disk(0,0,-.09,2.29,.25,pink,.25,32);
    post(0,0,.255,2.2);
    for(const s of pair){
      frame(0,0,-.64+(s<0?PI:0));
      for(const [y,h] of [[.83,.51],[1.605,.79]]){
        // Shadowed, curved beds follow the cylinder.
        for(let j=-5;j<=5;j++){
          const a=.027*j;
          block(a,y,Math.sqrt(.0625-a*a),.028,h,.013,cut);
        }
        for(const k of pair)block(0,y+k*h/2,.244,.169,.012,.018,light);
      }
      for(let i=0;i<(s>0?4:7);i++){
        const w=.093-.008*(i%3);
        stroke([[-w,1.66-i*.045,.24],[0,1.66-i*.045,.259],[w,1.66-i*.045,.24]],.005,pink,4);
      }
      const line=(pts,r=.012)=>stroke(pts.map(([a,h])=>[a,h,Math.sqrt(.0676-a*a)]),r,light,5);
      line([[-.103,.977],[.103,.977],[.103,.792],[.079,.727],[0,.682],[-.079,.727],[-.103,.792],[-.103,.977]]);
      if(s>0){
        for(let k=0;k<5;k++){
          const ray=t=>[.11*sin(t),1.843+.11*cos(t),.257];
          g.face([[0,1.843,.276],ray(k*PI*.4),ray((k+2)*PI*.4)],light);
        }
        for(let k=-1;k<=1;k++)block(.061*k,.855,.256,.041,k?.117:.167,.024,pink);
        line([[-.031,.768],[-.031,.815],[0,.842],[.031,.815],[.031,.768]]);
      }else{
        line([[-.08,1.746],[.051,1.901]]);
        line([[.003,1.943],[.092,1.865]],.021);
        line([[-.035,1.946],[-.098,1.874],[-.09,1.812],[-.037,1.769],[.032,1.768],[.088,1.826]]);
        line([[0,.745],[0,.93]]);
        for(const k of pair)line([[0,.823],[k*.067,.883],[k*.064,.933],[0,.892]]);
      }
    }
  }else if(id==='slovakia-havel'){
    frame(0,0,1.97);
    const brass=0xac8847,iron=0x49483f,oak=0x9b6442,red=0xb52827,bark=0x655342;
    // The living maple threads the table. Its changing crown is approximate.
    disk(0,0,.723,.058,.5,iron,.5,32);
    disk(0,0,.78,.008,.484,brass,.484,32);
    disk(0,0,.788,.005,.439,iron,.439,32);
    disk(0,0,.793,.005,.135,0x302f26,.135,16);
    for(let i=0;i<48;i++){
      const a=PI*i/24;
      if(i%7)beam([.45*cos(a),.79,.45*sin(a)],[.471*cos(a),.79,.471*sin(a)],.003,iron,.003,4);
    }
    post(0,0,.5,.79);
    beam([0,-.07,0],[.042,2.81,-.043],.076,bark,.039,9);
    post(0,0,.093,2.8);
    for(let i=0;i<7;i++){
      const a=i*2.4,u=.56*cos(a),v=.55*sin(a),y=2.36+i*.148;
      beam([.03,y-.65,-.03],[u,y,v],.032,bark,.012);
      egg(u,y+.2,v,.57,.58,.51,i%2?0x607f39:0x79924a,.28*sin(a));
    }
    for(const s of pair){
      const a=s*.887;
      // Keep the seat clear between the arm rails and the sloping back.
      contact(a,0,.47,.51,.48);
      contact(a+s*.24,0,.114,.566,1.1);
      contact(a+s*.274,0,.074,.15,1.2);
      for(const k of pair)contact(a,k*.232,.462,.038,.705);
      beam([s*.3,.744,0],[a,.436,0],.037,iron);
      for(const k of pair){
        for(const l of pair){
          const u=a+l*.214,v=k*.222;
          beam([u+l*.042,grade(u+l*.042,v)-.022,v],[u,.46,v],.022,iron);
        }
        stroke([[a-s*.211,.425,k*.232],[a-s*.212,.687,k*.232],[a+s*.215,.687,k*.232],[a+s*.261,1.095,k*.232]],.018,brass);
        beam([a+s*.21,.421,k*.232],[a+s*.216,.69,k*.232],.019,iron);
        stroke(Array.from({length:15},(_,i)=>{
          const t=i*.53,r=.093-i*.0056;
          return [a-s*.116+s*r*sin(t),.59+r*cos(t),k*.232];
        }),.01,brass,5);
      }
      for(let j=-3;j<=3;j++){
        block(a+j*.067,.464,0,.059,.032,.51,oak);
        beam([a+s*.212,.48,j*.065],[a+s*.267,1.08,j*.065],.029,oak,.03,4);
      }
      beam([a+s*.27,1.08,-.263],[a+s*.27,1.08,.263],.02,brass);
      const ornament=(h,b)=>[a+s*.274,h,b];
      if(s===1){
        for(const k of pair){
          egg(a+s*.274,1.157,k*.027,.034,.042,.038,red);
          beam(ornament(1.16,k*.028),ornament(1.08,0),.037,red,.006);
        }
      }else stroke(Array.from({length:16},(_,i)=>ornament(1.147-(.066-i*.004)*cos(i*.56),(.066-i*.004)*sin(i*.56))),.011,red);
    }
  }else if(id==='slovakia-razus'){
    frame(0,0,.886);
    const black=0x22262b,edge=0x44494c,glass=0x446270,etch=0xabc2c4;
    foot(0,0,.7,.68,.07,black);
    contact(0,0,.72,.7,3);
    for(let j=0;j<13;j++){
      const h=(3-.07)/13,y=.07+j*h,angle=.026*sin(j*3.72);
      block(0,y+.01,0,.645,.023,.634,edge);
      block(0,y+h/2+.009,0,.69,h-.018,.668,j%3===0?0x303438:black,angle);
      if(j!==6&&j!==7){
        for(let k=-3;k<=3;k++){
          const a=k*.028;
          block(a,y+.12,.335-a*angle,.018,.014+.009*cos(j+k),.004,edge);
        }
      }
    }
    for(const s of pair){
      block(0,1.65,s*.343,.671,.79,.029,glass);
      block(s*.345,1.65,0,.022,.79,.664,glass);
      for(let i=0;i<12;i++)block(s*.358,1.92-.048*i,0,.003,.006,.41+.08*cos(i),etch);
    }
    // Laser portrait reduced to overlapping tonal planes and etched contours.
    const line=(arr,r=.006)=>stroke(arr.map(([a,h])=>[a,h,.372]),r,etch,4);
    egg(-.01,1.718,.36,.132,.179,.008,0x77929c,-.08,0,12);
    line([[-.265,1.371],[-.218,1.467],[-.102,1.532],[-.094,1.593],[-.149,1.706],[-.142,1.833],[-.083,1.906],[.018,1.921],[.098,1.884],[.136,1.806],[.115,1.692],[.09,1.58],[.023,1.534],[-.05,1.555],[-.094,1.593]]);
    line([[-.1,1.534],[.015,1.381],[.1,1.54],[.23,1.466],[.268,1.363]]);
    line([[.019,1.765],[.046,1.674],[.009,1.662]]);
    for(const s of pair){
      line([[.018+s*.011,1.757],[.017+s*.063,1.773],[.015+s*.091,1.757]]);
      line([[.018,1.647],[.017+s*.059,1.631],[.013+s*.075,1.608]],.011);
      line([[s*.122,1.488],[s*.142,1.451],[s*.081,1.386]]);
    }
  }else if(id==='slovakia-holly'){
    frame(0,0,.166);
    const rose=0xbea093,polish=0xa98679,b=0x373838,lit=0x53524b,deep=0x202326;
    foot(0,0,1.38,1.965,.145,polish);
    block(0,.292,0,1.29,.294,1.82,rose);
    block(0,1.0945,0,1.17,1.311,1.65,rose);
    contact(0,0,1.29,1.82,.439);
    contact(0,0,1.17,1.65,1.75);
    contact(0,0,1.17,1.48,4.4);
    for(const [h,n] of [[1.39,14],[1.22,8],[1.066,9]]){
      for(let i=0;i<n;i++){
        const a=(i-(n-1)/2)*.75/n;
        if(i!==n/2)block(a,h,.831,.43/n,i%3?.051:.069,.016,b);
      }
    }
    block(0,1.788,0,1.144,.076,1.57,b);
    block(0,2.22,-.392,.93,.82,.704,deep);
    egg(0,2.677,-.154,.546,.356,.586,b,0,0,11);
    egg(0,3.244,-.242,.529,.706,.355,b,0,.087,12);
    egg(0,3.653,-.166,.615,.25,.318,b,0,0,10);
    disk(0,-.141,3.732,.235,.192,deep,.143,12);
    disk(0,-.141,3.826,.071,.192,lit,.174,12);
    portrait(.018,4.093,-.062,.209,b,deep,-.056);
    egg(.012,4.272,-.12,.227,.128,.206,lit,0,0,9);
    for(const s of pair){
      egg(.184*s,4.145,-.163,.073,.167,.165,lit);
      for(let j=0;j<4;j++)egg(s*(.126+.022*j),4.294-.022*j,-.029,.047,.047,.13,b,-.25*s,.24);
      const u=s*.321,v=s>0?.048:-.027;
      egg(u,1.926,.512+v,.174,.116,.284,deep,0,.07,8);
      egg(u,2.041,.37+v,.144,.183,.153,b);
      beam([u,2.777,.334+v],[s*.27,2.737,-.366],.239,b,.29,10);
      beam([u,2.027,.322+v],[u,2.753,.334+v],.245,b,.236,11);
      egg(u,2.723,.336+v,.246,.241,.254,b,0,0,9);
      for(let j=-2;j<=2;j++){
        const a=u+.088*j;
        beam([a,2.043+.046*cos(j),.569+v-.02*j*j],[a,2.74,.563+v-.02*j*j],.044,j%2?lit:b,.018,5);
      }
      const elbow=[s*.611,3.125,-.042],wrist=[s*.392,2.994,.284+v];
      beam([s*.455,3.641,-.173],elbow,.196,b,.157,10);
      egg(...elbow,.156,.155,.154,b);
      beam(elbow,wrist,.165,b,.127,9);
      egg(...wrist,.127,.103,.11,deep);
      egg(s*.352,2.966,.376+v,.112,.073,.132,lit,.21*s);
      for(let j=0;j<4;j++){
        const a=s*(.265+j*.047);
        stroke([[a,2.975,.407+v],[a-.014*s,2.93,.513+v],[a-.023*s,2.841+.013*j,.552+v]],.021,lit);
      }
      beam([s*.302,2.998,.34+v],[s*.216,2.93,.43+v],.032,lit,.024);
    }
    g.grid(18,10,(u,v)=>{
      const a=(u-.5)*.814;
      return [a,2.015+.072*cos(11*u)+v*(.77-.072*cos(11*u)),.501+.054*cos(29*u)-.069*sin(v*PI)+.052*v];
    },b);
    stroke([[0,3.813,.104],[0,3.438,.13],[0,3.091,.132],[0,2.906,.42],[0,2.739,.556]],.017,deep);
    for(let j=0;j<7;j++)egg(.001,3.718-j*.101,.141-.039*Math.pow((j-3)/3,2),.023,.023,.023,lit);
  }else if(id==='slovakia-kryl'||id==='slovakia-fleischmann'){
    // Broken edges follow the two stones separately. Front planes carry cut lettering.
    const kryl=id==='slovakia-kryl';
    frame(0,0,kryl?.52:-.55);
    const c=kryl?0x98958f:0xc5ba9f,shadow=kryl?0x585659:0x736a57;
    const outline=kryl?
      [[-.67,-.07],[-.41,.016],[-.15,-.052],[.31,.062],[.51,-.03],[.713,.093],[.8,.38],[.681,.74],[.707,1.23],[.46,1.327],[-.27,1.376],[-.71,1.4],[-.8,1.176],[-.699,.552],[-.764,.272]]:
      [[-.915,.09],[-.5,-.045],[.16,.012],[.394,.129],[.61,.264],[.746,.63],[.488,.807],[.21,.954],[.086,1.129],[-.118,1.15],[-.511,.914],[-.889,.865],[-1,.464]];
    const front=outline.map(([a,h])=>[a,h,kryl?.39:.415]);
    const mid=outline.map(([a,h],i)=>[a*(.97+.03*sin(i))+(kryl?0:.18),h*(.96+.04*cos(i)),.125*sin(i*3.8)]);
    const back=outline.map(([a,h],i)=>[a*.77+(kryl?-.08:.35),h*(.853+.1*sin(i)),(kryl?-.574:-.53)+.08*cos(i)]);
    for(let i=0;i<front.length;i++){
      const j=(i+1)%front.length;
      g.face([[0,.6,front[i][2]],front[i],front[j]],c);
      g.face([[0,.57,-.58],back[j],back[i]],shadow);
      for(const [p,q] of [[front,mid],[mid,back]]){
        g.face([p[i],q[i],q[j]],i%3?c:shadow);
        g.face([q[j],p[j],p[i]],i%4?c:0xada797);
      }
    }
    if(kryl){
      block(-.028,1.042,.391,1.304,.178,.008,0xaba8a2);
      for(const y of [.953,1.131])block(-.028,y,.396,1.3,.009,.009,shadow);
    }else{
      g.face([[.61,.264,.415],[.982,.383,.023],[.746,.63,.415]],0x968c7b);
      g.face([[.746,.63,.415],[.982,.383,.023],[.677,.791,-.267]],c);
    }
    // Glyph strokes on a 3 by 3 construction grid, top to bottom.
    const letters={K:'06 2368 38',A:'6128 35',R:'6012543 38',L:'068',O:'0268',V:'0782',I:'02 17 68',Y:'042 47',G:'206854',S:'203586',F:'206 34',E:'2068 34',C:'2068',H:'06 28 35',M:'60428',N:'6082'};
    letters.O='02860';letters.K='06 238';letters.A='618 35';letters.V='072';
    const word=kryl?'KARLOVI KRYLOVI':'GISI FLEISCHMANN';
    [...word].forEach((ch,i)=>{
      if(ch===' ')return;
      for(const path of letters[ch].split(' '))stroke([...path].map(n=>[(i-(word.length-1)/2)*.079+(n%3-1)*.026-.03,(kryl?1.042:.604)+(1-Math.floor(n/3))*.048,kryl?.399:.417]),.0056,shadow,4);
    });
    contact(0,0,kryl?1.6:2,1.05,kryl?1.4:1.15);
  }else if(id==='slovakia-biatec'){
    frame(0,0,-1.35);
    const patina=0x645d47,rim=0x857659,light=0xa29271,deep=0x383932;
    foot(0,0,1.69,1.69,.098,0xd0cec6);
    disk(0,0,.098,.26,.689,0xeeeae0,.689,24);
    block(0,.114,.749,.74,.035,.28,deep,0,0,.17);
    disk(0,0,.358,1.16,.393,patina,.072,3);
    beam([0,2.263,-.14],[0,2.263,.142],1.585,patina,1.585,48);
    beam([0,2.263,.141],[0,2.263,.185],1.536,rim,1.558,48);
    beam([0,2.263,.184],[0,2.263,.204],1.483,patina,1.483,48);
    contact(0,0,3.17,.82,3.85);
    // Galloping horse, bent forelegs and trailing tail in high relief.
    egg(-.122,2.164,.236,.788,.326,.239,rim,.089,0,11);
    egg(-.597,2.143,.264,.357,.374,.224,rim);
    egg(.58,2.417,.244,.258,.529,.184,rim,-.6);
    egg(.957,2.68,.265,.316,.153,.162,light,-.69);
    egg(1.064,2.532,.39,.045,.027,.016,deep);
    egg(.917,2.754,.424,.029,.029,.021,deep);
    for(let i=0;i<7;i++)beam([.735-.055*i,2.827-.06*i,.293],[.555-.06*i,2.852-.06*i,.266],.061,light,.017);
    stroke([[-.8,2.288,.251],[-1.141,2.227,.265],[-1.298,1.915,.25],[-1.359,1.967,.24]],.079,rim);
    for(const leg of [[[-.7,2.13],[-.58,1.874],[-1.06,1.535]],[[-.55,2.061],[-.764,1.867],[-.668,1.528]],[[.36,2.02],[.71,1.929],[.873,1.574]],[[.502,2.186],[1.014,2.023],[.856,1.84]]]){
      const pts=leg.map(([a,y])=>[a,y,.339]);
      beam(pts[0],pts[1],.123,rim,.069);
      beam(pts[1],pts[2],.066,light,.044);
      egg(...pts[2],.081,.051,.051,rim);
    }
    egg(-.193,2.706,.286,.183,.364,.145,light,-.177);
    portrait(-.129,3.147,.304,.121,light,deep);
    for(let j=-3;j<=3;j++)egg(-.129+.043*j,3.296-.009*j*j,.364,.026,.064,.033,rim,-j*.3);
    stroke([[-.27,2.865,.331],[-.539,2.71,.372],[-.88,2.89,.338]],.066,light);
    stroke([[-.04,2.87,.338],[.191,2.641,.386],[.54,2.662,.398]],.066,light);
    stroke([[-.18,2.463,.421],[.141,2.242,.497],[.033,1.932,.466],[.18,1.902,.455]],.085,light);
    stroke([[-.915,2.77,.336],[-.817,3.215,.323]],.019,light);
    for(let j=-1;j<=1;j++)egg(-.84+j*.124,3.11+.121*cos(j*2),.33,.074,.119,.036,light,-j*.72);
    for(const y of [1.152,1.473])block(0,y,.225,1.706,.036,.054,rim);
    ['60312435876','02 17 68','618 35','02 17','2068 34','2068'].forEach((paths,i)=>{
      for(const path of paths.split(' '))stroke([...path].map(n=>[(i-2.5)*.225+(n%3-1)*.075,1.304+(1-Math.floor(n/3))*.111,.258]),.021,light,5);
    });
    stroke([[-.38,2.161,-.164],[-.159,2.161,-.164],[-.363,2.588,-.164],[-.268,2.834,-.164],[0,2.937,-.164],[.268,2.834,-.164],[.363,2.588,-.164],[.159,2.161,-.164],[.38,2.161,-.164]],.069,rim);
    for(let j=0;j<3;j++)block(0,1.95-j*.114,-.154,1.45-.156*j,.041,.03,rim);
  }else if(id==='slovakia-mendelejev'){
    frame(0,0,1.31);
    const steel=0x969695,bright=0xd1cec8,shade=0x5c5854;
    // Tilt the entire periodic array in the same plane as the portrait.
    const P=(a,h,d)=>[a,.985+.767*h+.642*d,.642-.642*h+.767*d];
    disk(0,0,-.062,.236,.46,shade,.356,18);
    g.grid(36,10,(u,v)=>{
      const r=1.25*cos(v*PI/2);
      return P(r*cos(2*PI*u),r*sin(2*PI*u),-1.151*sin(v*PI/2));
    },steel);
    beam(P(0,0,-.04),P(0,0,0),1.25,shade,1.25,36);
    beam(P(0,0,0),P(0,0,.156),.465,steel,.442,28);
    for(let j=0;j<24;j++){
      const t=j*PI/12,n=j>=10&&j<=14?1:4+Math.round(3*Math.abs(cos(t)));
      const R=(r,q,d)=>P(r*sin(t+q),r*cos(t+q),d);
      for(let k=0;k<n;k++){
        const a=.476+k*.766/n,b=.476+(k+1)*.766/n-.008,h=.087+.044*cos(t);
        g.face([R(a,-.101,h),R(a,.101,h),R(b,.101,h),R(b,-.101,h)],j%2?steel:bright);
        for(const s of pair)g.face([R(a,s*.101,0),R(a,s*.101,h),R(b,s*.101,h),R(b,s*.101,0)],shade);
        g.face([R(b,-.101,0),R(b,-.101,h),R(b,.101,h),R(b,.101,0)],steel);
        if(n>1)beam(R(a+.046,-.034,h+.004),R(a+.046,.034,h+.004),.009,shade,.009,4);
      }
    }
    egg(...P(0,.064,.182),.173,.216,.082,bright,0,-.697,9);
    for(const s of pair){
      egg(...P(s*.083,.079,.264),.054,.014,.013,shade);
      for(let j=0;j<3;j++)beam(P(s*(.12+.038*j),.201,.203),P(s*(.168+.048*j),-.123,.203),.054,steel,.027);
    }
    beam(P(0,.09,.255),P(0,-.025,.327),.02,bright,.04);
    for(let j=-3;j<=3;j++)beam(P(.043*j,-.079,.239),P(.026*j,-.342+.015*j*j,.211),.046,bright,.021);
    contact(0,.262,2.49,2.47,2);
  }else if(id==='slovakia-masaryk'){
    // Survey bearing 270°. The 2010 outdoor cast stands on the museum plaza.
    frame(0,0,-PI/2);
    const b=0x544539,l=0x77644f,d=0x332e29,stone=0xa7a29f;
    foot(0,0,1.52,1.42,.19,stone);
    block(0,.361,0,1.18,.342,1.14,0x7b7774);
    block(0,1.544,0,1.04,2.024,.989,stone);
    block(0,2.578,0,.926,.044,.835,b);
    contact(0,0,1.18,1.14,4.8);
    for(let j=0;j<3;j++)block(0,1.016-j*.121,.501,.684-.084*j,.039,.014,b);
    for(const s of pair){
      const a=.146*s,z=s*.123;
      egg(a,2.675,z+.074,.108,.079,.201,d,0,.057,8);
      beam([a,2.686,z],[s*.133,3.388,z*.46],.091,b,.126,9);
      beam([a,2.766,z+.091],[a,3.173,z+.132],.014,l,.021);
    }
    // Narrow tailored coat with a split hem, high collar and two lapels.
    g.grid(24,12,(u,v)=>{
      const t=u*2*PI,r=.369-.102*sin(v*PI*.85);
      return [r*sin(t),3.104+1.237*v+.047*cos(5*t)*(1-v),(.262-.062*v)*cos(t)+.014*cos(9*t)*(1-v)];
    },b);
    egg(0,4.233,0,.354,.152,.198,b,0,0,9);
    disk(0,0,4.287,.151,.135,d,.105,11);
    for(const s of pair){
      g.face([[s*.104,4.374,.123],[s*.211,4.235,.179],[0,3.893,.235]],l);
      const e=[s*.331,3.884,.101],w=[s*.116,3.599,.296];
      beam([s*.253,4.254,0],e,.119,b,.093,8);
      egg(...e,.09,.094,.099,b);
      beam(e,w,.094,b,.078,8);
      egg(...w,.073,.084,.062,l);
      for(let j=0;j<4;j++)beam([s*(.069+.023*j),3.604,.352],[s*(.06+.024*j),3.536,.333],.012,l,.01,5);
    }
    beam([-.207,3.52,.304],[.222,3.625,.308],.036,l,.038,9);
    stroke([[0,3.103,.287],[0,3.468,.273],[0,3.918,.251]],.009,d);
    for(let i=0;i<4;i++)egg(-.021,3.756+i*.076,.248,.015,.015,.014,l);
    portrait(0,4.589,.04,.143,b,d,-.049);
    egg(0,4.453,.155,.101,.089,.061,l);
    for(const s of pair){
      egg(s*.115,4.612,.017,.036,.088,.105,l);
      egg(s*.042,4.49,.191,.062,.022,.027,b,-s*.27);
      stroke(Array.from({length:11},(_,j)=>[s*.056+.041*cos(j*PI/5),4.588+.034*sin(j*PI/5),.19]),.005,l,4);
    }
    beam([-.019,4.6,.19],[.019,4.6,.19],.006,l);
  }else if(id==='slovakia-bohun'){
    frame(0,0,-.076);
    const chalk=0xe0dacf,cool=0xbfb9ac,d=0x827c73;
    foot(0,0,1.32,1.25,.095,0x918b83);
    block(0,.193,0,1.13,.196,1.069,0xb9ada0);
    contact(0,0,1.13,1.069,.291);
    block(0,1.046,0,.764,1.51,.749,0xbab3aa);
    contact(0,0,.92,.92,3.52);
    for(let i=0;i<9;i++)block((i-4)*.056,1.37,.384,.031,i%2?.041:.075,.021,d);
    egg(0,1.828,0,.451,.097,.412,cool,0,0,10);
    // The three-quarter portrait grows out of a rough cushion, without feet.
    for(let j=0;j<15;j++)egg(.392*cos(j*.419),1.844,.353*sin(j*.419),.072,.056+.021*cos(5*j),.075,chalk,0,0,5);
    egg(-.025,2.121,-.041,.344,.427,.219,chalk,.051,0,10);
    egg(.019,2.655,-.024,.319,.501,.207,chalk,-.124,0,11);
    beam([.049,2.971,.008],[.06,3.132,.01],.145,cool,.113);
    portrait(.073,3.244,.072,.149,chalk,d,.083);
    egg(.055,3.407,.044,.181,.105,.165,cool);
    for(let j=0;j<8;j++)egg(.061+.154*cos(j*.807),3.361+.034*sin(2*j),.051+.143*sin(j*.807),.055,.076,.053,chalk,.33*cos(j));
    for(const s of pair){
      egg(.079+s*.043,3.143,.223,.061,.022,.028,cool,-s*.235);
      g.face([[s*.125,3.049,.135],[s*.227,2.919,.177],[-.038,2.497,.244]],cool);
      beam([s*.123,2.513,.15],[s*.254,1.871,.125],.102,chalk,.139);
    }
    stroke([[-.223,2.93,-.011],[-.348,2.563,.109],[-.077,2.346,.254]],.11,chalk,8);
    stroke([[.265,2.887,-.091],[.367,2.543,-.134],[.299,2.218,.068]],.094,chalk,8);
    egg(-.037,2.332,.263,.084,.097,.074,chalk);
    for(let j=0;j<4;j++)beam([-.084+.029*j,2.332,.326],[-.051+.029*j,2.219,.287],.015,cool,.014);
    egg(.294,2.091,.164,.155,.233,.049,cool,-.31);
    egg(.251,2.197,.214,.033,.039,.01,d);
    beam([.157,1.927,.241],[.354,2.312,.216],.013,chalk,.009);
    for(let j=0;j<12;j++)egg(.29+.151*cos(j*PI/6),1.978+.097*sin(j*PI/6),.232,.047,.021,.032,chalk,j*PI/6);
  }else if(id==='slovakia-partizani'){
    frame(0,0,-.46);
    const bronze=0x444e47,high=0x697365,dark=0x293732;
    foot(0,0,2.2,2.2,.109,0x91877c);
    block(0,.561,0,2.048,.904,2.048,0x847a71);
    block(0,.581,1.027,1.092,.53,.041,0xd1cbbf);
    for(let j=0;j<3;j++)block(0,.699-j*.097,1.05,.814-.071*j,.023,.007,0x977e51);
    block(0,1.057,0,1.7,.086,1.7,bronze);
    contact(0,0,2.048,2.048,1.013);
    contact(0,0,1.7,1.7,1.1);
    contact(0,0,1.89,1.48,4.51);
    // Weight on the upright partisan's forward boot. His companion sags across his arm.
    for(const [a,v,k,t] of [[-.53,.393,-.413,.38],[-.082,-.368,-.11,-.182]]){
      egg(a,1.216,v,.164,.117,.277,dark);
      beam([a,1.23,v-.081],[k,1.969,t],.118,bronze,.171,8);
      beam([k,1.969,t],[-.298,2.71,.007],.19,bronze,.251,9);
      egg(k,1.954,t,.186,.194,.18,bronze);
    }
    egg(-.347,3.176,0,.439,.718,.309,bronze,.113,0,10);
    egg(-.38,3.623,.013,.523,.228,.267,bronze,.018);
    egg(-.321,2.776,0,.474,.266,.319,dark);
    disk(-.411,.026,3.727,.326,.153,high,.15,9);
    portrait(-.43,4.133,.104,.216,bronze,dark,.143);
    egg(-.454,4.343,.071,.234,.151,.212,dark,.136);
    stroke([[-.618,4.202,.163],[-.51,4.141,.324],[-.434,4.117,.347],[-.221,4.01,.13]],.047,high);
    stroke([[-.761,3.635,.01],[-.859,3.002,.142],[-.775,2.456,.25]],.144,bronze,8);
    egg(-.775,2.4,.249,.11,.162,.117,high);
    beam([-.902,1.313,.389],[-.751,3.126,.188],.042,dark,.032);
    beam([-.901,1.312,.39],[-.845,2.083,.309],.095,dark,.066);
    stroke([[-.047,3.601,-.044],[.217,3.241,-.347],[.522,3.105,.047],[.482,3.11,.347]],.15,bronze,8);
    for(let j=0;j<4;j++)beam([.48,3.057+j*.037,.348],[.341,3.039+j*.037,.38],.022,high,.017);
    egg(.249,3.041,.081,.362,.607,.3,bronze,.414,.15,10);
    egg(.462,2.568,.099,.363,.335,.292,dark,.36);
    for(const s of pair){
      const a=.777+.109*s,v=.078+.242*s;
      beam([.453,2.593,.096+s*.145],[a,1.975,v+.124],.204,bronze,.161,9);
      beam([a,1.975,v+.124],[a+.049,1.271,v],.168,bronze,.11,8);
      egg(a+.05,1.222,v+.075,.126,.11,.242,dark,-.142,.12);
    }
    beam([.108,3.35,.131],[-.036,3.543,.349],.154,bronze,.131);
    portrait(-.061,3.521,.422,.19,bronze,dark,.552);
    egg(-.122,3.651,.391,.205,.16,.197,dark,.572);
    stroke([[.107,3.32,.279],[.213,2.862,.508],[.318,2.321,.49]],.114,bronze,8);
    egg(.326,2.235,.5,.093,.129,.081,high);
    for(let j=0;j<4;j++)beam([.273+.033*j,2.205,.526],[.291+.033*j,2.071+.015*j,.53],.016,high,.014);
    stroke([[.073,3.344,-.074],[-.198,3.773,-.267],[-.648,3.721,-.181],[-.71,3.523,.15]],.114,bronze,8);
  }else if(id==='slovakia-segner'){
    const grey=0xc9c8c0,flute=0x99988e,resin=0x66564b,shadow=0x332e2a;
    foot(0,0,.7,.294,3.75,grey);
    // Fluting fans out like falling water in the lower third of the pier.
    for(let i=-2;i<=2;i++){
      const a=i*.135;
      block(a,2.475,.149,.054,2.55,.008,flute);
      for(const s of pair){
        stroke([[a+s*.047,3.748,.163],[a+s*.047,1.21,.163],[a+s*.052,1.045,.166],[a+s*.058,.951,.172],[a+s*.063,.893,.174]],.018,grey,5);
        g.grid(5,8,(u,v)=>[a+s*(.011+.053*u),.875*v+.216*sin(PI*u)*v-.02,.15+.034*sin(PI*u)*sin(v*PI)],grey);
      }
    }
    block(0,2.473,.266,.409,.101,.274,flute);
    contact(0,.248,.7,.582,3.22);
    egg(0,2.58,.369,.238,.073,.153,resin);
    beam([0,2.544,.361],[0,2.802,.399],.093,resin,.126);
    portrait(0,2.874,.419,.166,resin,shadow,-.027);
    egg(0,3.047,.391,.186,.118,.16,0x766359);
    for(const s of pair){
      for(let i=0;i<5;i++)egg(s*(.159+.019*sin(i)),3.002-i*.087,.381,.069,.079,.132,i%2?resin:0x806c5d,.13*s);
      beam([s*.154,2.614,.444],[0,2.566,.521],.032,shadow,.016);
    }
    for(let j=-4;j<=4;j++)block(j*.061,2.186,.193,.029,j%2?.046:.083,.023,shadow);
  }else if(id==='slovakia-materstvo-v'){
    frame(0,0,-2.67);
    const pale=0xdcd6c8,warm=0xc7bdab;
    foot(0,0,1.012,.974,.53,0xa6a49c);
    contact(0,0,.895,.701,2.096);
    // Negative spaces between the bent arms, knees and cradled child.
    egg(-.029,.721,-.054,.398,.209,.313,warm,-.131,0,11);
    egg(-.198,.876,.104,.202,.256,.238,pale,.475,0,10);
    egg(.141,.829,.209,.249,.173,.16,pale,-.32,0,10);
    egg(-.117,1.223,-.126,.218,.456,.165,pale,-.207,0,11);
    egg(-.072,1.547,-.124,.343,.221,.201,pale,.127,0,11);
    egg(-.12,1.839,.015,.212,.256,.192,pale,.46,.31,12);
    egg(-.048,1.762,.136,.144,.152,.109,warm,.45);
    const arc=(fn,n,r)=>{
      for(let i=0;i<n;i++)beam(fn(i/n),fn((i+1)/n),r,warm,r,8);
    };
    arc(t=>[-.212-.237*sin(t*PI)+.14*t,1.581-.529*t,.299*t],12,.096);
    arc(t=>[.122+.264*sin(t*PI)-.052*t,1.616-.509*t,.276*t],11,.084);
    egg(.074,1.243,.21,.124,.224,.118,pale,-.546,.214,10);
    egg(.165,1.459,.218,.137,.14,.129,pale,0,0,10);
    egg(-.048,1.098,.314,.19,.077,.076,pale,-.153);
    egg(.147,1.143,.313,.121,.066,.067,pale,.26);
  }else if(id==='slovakia-okridlena'){
    frame(0,0,.634);
    const metal=0x604b3c,rib=0x907055,cut=0x3c302b;
    foot(0,0,1.27,.947,.241,0x784638);
    block(0,.293,0,1.18,.104,.879,cut);
    block(0,.373,0,1.02,.056,.775,metal);
    contact(0,0,1.25,.98,2.14);
    contact(-.304,0,1.36,1.747,3.401,0,1.72);
    for(const s of pair){
      const a=.324+s*.118,z=.11*s;
      beam([a,.394,z],[.114+s*.108,1.036,z],.093,metal,.137,8);
      beam([.114+s*.108,1.036,z],[-.061,1.521,z],.137,metal,.211,8);
      beam([a-.058,.442,z+.063],[.054+s*.108,1.076,z+.084],.027,rib,.022);
    }
    egg(-.105,1.536,0,.245,.302,.286,metal,.26,0,9);
    beam([-.119,1.586,0],[-.379,2.172,0],.189,metal,.286,9);
    egg(-.404,2.118,0,.254,.245,.294,metal,.417);
    // Folded wing planes separated by deep diagonal slots. No head or arms.
    for(const s of pair){
      const W=(u,v)=>[-.591+u*.888+.087*sin(v*PI),2.003+.641*u+.757*v-.173*u*u*v,s*(.116+.57*v+.174*u)];
      for(let i=0;i<7;i++){
        const a=i/7,b=(i+.94)/7;
        g.grid(8,2,(u,v)=>W(u,a+v*(b-a)),metal);
        stroke(Array.from({length:7},(_,j)=>W(j/6,b)),.021,rib,5);
        if(i<6)stroke([W(0,a),W(1,a)],.013,cut,4);
      }
      stroke([W(0,1),W(0,0),[-.215,1.895,s*.12]],.05,metal);
    }
  }else if(id==='slovakia-avion'){
    // The rubble cone is the nozzle housing. The rim is cast in curved sections.
    const cast=0xb8b3ac,water=0x75acbb;
    disk(0,0,-.07,.284,3.25,0x928d86,3.25,48);
    disk(0,0,.214,.028,3.067,water,3.067,48);
    post(0,0,3.25,.32);
    for(let i=0;i<28;i++){
      const p=(u,r,y)=>[r*cos((i+u)*PI/14),y,r*sin((i+u)*PI/14)];
      g.grid(3,1,(u,v)=>p(u*.991,3.05+.2*v,.319),cast);
      for(const r of [3.05,3.25])g.grid(3,1,(u,v)=>p(u*.991,r,.21+.109*v),i%4?cast:0xaaa7a2);
    }
    for(let j=0;j<3;j++){
      const count=10-j*3,r=.362-j*.112;
      for(let i=0;i<count;i++){
        const t=i*PI*2/count+j*.73;
        egg(r*cos(t),.328+j*.182+.033*sin(3*t),r*sin(t),.169,.148,.141,[0xb4a384,0xd4c7b3,0x988367][(i+j)%3],.41*sin(t),.27*cos(t),5);
      }
    }
    disk(0,0,.709,.226,.074,0x515651,.063,10);
    disk(0,0,.935,.065,.087,0x777873,.074,10);
    disk(0,0,.999,.002,.042,0x252825,.042,9);
  }else if(id==='slovakia-barinka'){
    frame(0,0,-1.29);
    foot(0,0,3.8,1,.095,0x918e85);
    const blue=0x416475,cut=0x626560;
    function crag(outline,z,d,c){
      const rim=outline.map(([a,y],i)=>[a,y,z-.028*(i%3)]);
      const back=rim.map(([a,y])=>[a*.97,y,z-d]);
      const core=[rim.reduce((s,p)=>s+p[0],0)/rim.length,rim.reduce((s,p)=>s+p[1],0)/rim.length,z+.022];
      rim.forEach((p,i)=>{
        const j=(i+1)%rim.length;
        g.face([core,p,rim[j]],c+0x030303*(i%4));
        g.face([p,back[i],back[j],rim[j]],c-0x101010);
        g.face([[core[0],core[1],z-d],back[j],back[i]],c);
      });
    }
    crag([[-1.7,.08],[-1.74,1.78],[-1.43,2.28],[-.84,2.5],[-.19,2.37],[.03,2.11],[-.12,.08]],-.05,.43,0x95988f);
    crag([[-.14,.08],[.02,2.08],[.34,2.32],[1.18,2.25],[1.57,1.88],[1.68,.08]],-.08,.39,0x878982);
    crag([[-1.61,.09],[-1.88,.56],[-1.79,1.17],[-1.44,1.46],[-.63,1.4],[-.24,1.26],[.19,1.55],[1.39,1.75],[1.81,1.46],[1.9,.8],[1.54,.09]],.42,.54,0xa1a298);
    block(-.93,1.94,-.017,.063,.89,.025,cut);
    block(-.93,2.09,-.016,.55,.06,.025,cut);
    for(let j=0;j<2;j++)for(let i=0;i<7+j*2;i++)
      block(-1.33+.098*i-.098*j,1.04-.145*j,.453,.066,.076,.012,cut,0,.06*sin(i));
    for(const j of [0,1]){
      const a=.48+j*.15,y=.78+j*.35,c=j?cut:blue;
      stroke([[a-.22,y+.12,.46],[a-.09,y+.26,.46],[a+.11,y+.2,.46],[a+.19,y,.46],[a+.1,y-.02,.46],[a+.09,y-.15,.46],[a-.06,y-.19,.46],[a-.21,y-.05,.46]],.022,c);
      egg(a+.04,y+.08,.46,.056,.019,.015,c);
    }
    for(const s of pair){
      const a=.67+s*.52;
      egg(a,.88,.456,.13,.18,.04,0xc0bdb2,-s*.32);
      for(let i=-2;i<=2;i++)beam([a+i*.046,.96,.47],[a+i*.061+s*.067,1.19-.029*i*i,.47],.024,0xb8b8ae,.016,5);
      stroke([[a-.19,.38,.504],[a+.16,1.47,.504]],.032,blue);
    }
    contact(0,0,3.66,.97,2.5);
  }else if(id==='slovakia-satinsky'){
    frame(0,0,-1.26);
    const steel=0xb9bec3,glint=0xe5eaed,dark=0x575e65;
    foot(0,0,1,3,.04,0x48494b);
    block(0,.049,.99,.68,.018,.58,0x877359);
    for(let i=0;i<5;i++)block(0,.061,.86+i*.059,.39+.09*cos(i),.008,.013,0xbca980);
    for(const s of pair){
      beam([s*.29,.04,-1.12],[s*.28,1.58,-.74],.084,steel,.052,7);
      beam([s*.36,.04,.48],[s*.27,1.57,-.36],.055,dark,.086,7);
      egg(s*.35,.08,.51,.087,.067,.16,steel);
      stroke([[s*.28,1.48,-.35],[s*.39,1.7,-.03],[s*.48,1.68,.08]],.035,glint);
    }
    contact(0,-.31,.82,1.72,2.8);
    block(0,1.55,-.56,.8,.1,.73,steel);
    g.grid(32,5,(u,v)=>{
      const t=2*PI*u,r=.42+v*(.07*sin(7*t)+.07);
      return [r*cos(t),1.61-v*(.28+.12*cos(3*t)),r*sin(t)-.56];
    },glint);
    beam([0,1.57,-.16],[0,1.46,.09],.12,dark,.15,10);
    egg(0,1.46,.09,.126,.124,.064,glint);
    egg(0,1.98,-.54,.39,.47,.32,steel,.06,0,11);
    egg(.04,1.87,-.34,.31,.29,.204,glint);
    portrait(.04,2.53,-.52,.192,steel,dark,-.1);
    egg(.03,2.66,-.57,.204,.13,.19,dark);
    for(const s of pair){
      egg(.04+s*.074,2.44,-.326,.09,.045,.038,dark,-s*.23);
      stroke([[s*.23,2.33,-.38],[s*.11,2.21,-.23],[0,2.06,-.18]],.023,glint);
    }
    stroke([[-.27,2.22,-.53],[-.48,2.59,-.48],[-.51,3.13,-.47]],.082,steel,8);
    egg(-.51,3.17,-.47,.075,.095,.072,glint);
    beam([-.55,3.21,-.46],[-.56,3.4,-.46],.024,glint,.016,6);
    stroke([[.29,2.21,-.58],[.55,2.16,-.39],[.3,2.49,-.5]],.091,steel,8);
    egg(.28,2.54,-.5,.054,.112,.092,glint);
    for(let i=0;i<4;i++){
      beam([.29,2.55,-.56+i*.034],[.245,2.67-i*.012,-.55+i*.034],.017,steel,.012,5);
      egg(-.5+i*.022,3.18,-.41,.016,.038,.021,steel);
    }
  }else if(id==='slovakia-vodny-pramen'){
    frame(0,0,.13);
    const patina=0x617d70,rim=0x9a9a91;
    disk(0,0,-.12,.27,5.5,rim,5.5,48);
    disk(0,0,.15,.16,5.28,0x817f77,5.28,48);
    disk(0,0,.31,.009,5.04,0x829e9f,5.04,48);
    post(0,0,5.5,.32);
    for(const s of pair){
      const a=s*1.68;
      g.grid(14,12,(u,v)=>{
        const t=2*PI*u,r=.19+.39*v**4+.16*(1-v)**6;
        return [a+s*.26*v+r*cos(t),.3+2.19*v,r*1.7*sin(t)];
      },patina);
      post(a,0,.44,2.5);
      for(let i=0;i<3;i++)stroke([[a+s*(.37+i*.12),.32,0],[a+s*(.37+i*.12),2.03,-.04],[a+s*.27,2.37,0]],.033,0x798780);
    }
    g.grid(52,18,(u,v)=>{
      const a=2*u-1,t=2*PI*v,k=Math.abs(a),w=.026+.95*(1-k**5);
      const y=2.58+.32*cos(a*5)+1.01*k**8+.55*Math.exp(-170*(a-.17)**2);
      return [3.57*a,y+w*(.28*cos(t)+.17*sin(t*2)+.18*a*sin(t)),w*sin(t)];
    },patina);
    for(const s of pair)for(let j=0;j<12;j++){
      const a=(j-5.5)*.38;
      stroke(Array.from({length:8},(_,i)=>{
        const t=i/7;
        return [a*(1+.27*t),2.45+.25*cos(a*1.4)-t*t*(2.13+.25*cos(a*1.4)),s*(.42+2.25*t)];
      }),.015,0xc2d9d6,4);
    }
  }else if(id==='slovakia-kmet'){
    frame(0,0,.71);
    const stone=0xb2b1a7,cut=0x75756d;
    foot(0,.21,2.3,2.16,.14,cut);
    block(0,.21,0,2.22,.14,1.72,stone);
    block(0,1.58,0,.44,2.6,.38,stone);
    contact(0,0,.45,.4,2.88);
    // Shallow portrait carved out of the stele itself.
    block(0,2.35,.193,.392,.86,.01,0x97988e);
    portrait(0,2.48,.126,.137,stone,cut);
    for(const s of pair){
      egg(.109*s,2.5,.208,.038,.117,.04,0xa5a496,.19*s);
      egg(.05*s,2.408,.265,.072,.033,.03,stone,-.28*s);
      beam([0,2.24,.218],[s*.177,2.11,.209],.077,stone,.03,7);
    }
    egg(0,2.303,.225,.106,.143,.065,stone);
    for(let i=-3;i<=3;i++)beam([i*.027,2.38,.28],[i*.016,2.21,.273],.012,0xaaa99f,.005,4);
    for(let i=0;i<6;i++)block(0,1.725-i*.072,.192,[.31,.19,.33,.29,.35,.21][i],.014,.005,cut);
  }else if(id==='slovakia-don-bosco'){
    frame(0,0,.61);
    const c=0x886643,h=0xb59368,d=0x513b27;
    foot(0,0,.755,.7,.98,0xc6b9a2);
    for(let i=0;i<3;i++)block(0, .72-i*.18,.352,i===1?.48:.32,.016,.006,0x756753);
    block(0,.995,0,.61,.03,.53,d);
    for(const s of pair)egg(s*.13,1.048,.12,.078,.043,.16,d);
    g.grid(44,9,(u,v)=>{
      const a=2*PI*u,w=.29-.114*v+.019*cos(13*a)*(1-.54*v);
      return [w*cos(a),1.05+1.26*v+.016*sin(7*a)*(1-v),w*.84*sin(a)-.035*(1-v)];
    },c);
    for(let i=-3;i<=3;i++)beam([i*.072,1.07,.223-i*i*.012],[i*.042,2.24,.14-i*i*.006],.012,h,.006,5);
    for(let i=0;i<13;i++)egg(0,1.25+i*.078,.216-i*.005,.011,.012,.012,d);
    g.grid(32,5,(u,v)=>{
      const a=u*2*PI,r=.074+v*.25+.015*sin(9*a);
      return [r*cos(a),2.48-.238*v+.025*sin(a*4)*v,r*.72*sin(a)];
    },h);
    stroke([[-.216,2.28,0],[-.354,2.09,.05],[-.502,1.969,.19]],.064,c);
    stroke([[.221,2.28,0],[.399,2.197,.038],[.489,2.39,.125]],.068,c);
    egg(-.54,1.963,.212,.065,.026,.043,h,.24);
    egg(.504,2.427,.139,.045,.064,.029,h,-.15);
    for(let i=0;i<4;i++){
      beam([-.56,1.96,.19+.016*i],[-.632+.006*i,1.928,.208+.017*i],.009,h,.006,5);
      beam([.48+.016*i,2.46,.15],[.462+.023*i,2.53-.012*i,.154],.01,h,.006,5);
    }
    portrait(-.022,2.614,.025,.108,c,d,.07);
    egg(-.025,2.704,.001,.119,.073,.109,d);
    for(let i=0;i<9;i++)egg(.104*cos(.65*i)-.02,2.685+.014*sin(3*i),.095*sin(.65*i),.034,.042,.032,d);
    disk(0,0,2.452,.035,.081,0xcab58d,.079,9);
    contact(0,0,.61,.48,2.76);
  }else if(id==='slovakia-miksik-rings'){
    frame(0,0,.29);
    const stone=0x393839,brass=0xc2a55c;
    foot(0,0,2.55,2.34,.3,0x6a6867);
    block(0,2.32,0,2.12,4.04,1.93,stone);
    contact(0,0,2.12,1.93,4.34);
    for(let j=1;j<=4;j++)block(0,.3+j*.8,0,2.129,.021,1.936,0x565458);
    for(const s of pair)block(.89*s,2.32,.969,.026,4,.01,0x797676);
    for(let j=0;j<3;j++){
      const t=.28+2.094*j;
      g.grid(32,7,(u,v)=>{
        const a=2*PI*u,b=2*PI*v,r=1.29+.072*cos(b);
        const q=r*sin(a)*.66+.072*sin(b)*.75;
        return [r*cos(a)*cos(t)+q*sin(t),5.19+r*sin(a)*.75-.072*sin(b)*.66,q*cos(t)-r*cos(a)*sin(t)];
      },brass);
    }
    for(let j=0;j<3;j++)g.grid(18,3,(u,v)=>[2.05*u-1.025,4.2+.19*sin(5*u)-.17*j-.16*v,1.016+.11*sin(v*PI)],j===1?0xb2a278:0xd1cfbf);
  }else if(id==='slovakia-miksik-fountain'){
    frame(0,0,.21);
    // Rounded crowns in descending ranks, with the water at pavement level.
    block(0,.008,0,3.98,.016,3.98,0x88847c);
    for(let i=-5;i<=5;i++)for(let j=-5;j<=5;j++){
      const k=Math.abs(i)+Math.abs(j);
      if(k>5)continue;
      const a=i*.338,b=j*.338,h=[.8,.642,.388,.282,.194,.129][k],c=k<2?0xaca996:0x766a64;
      block(a,(h-.105)/2,b,.286,h-.105,.218,c);
      g.grid(8,1,(u,v)=>[a+.143*cos(PI*u),h-.105+.105*sin(PI*u),b+.218*(v-.5)],c);
      for(const s of pair)g.face(Array.from({length:9},(_,n)=>[a+.143*cos(PI*n/8),h-.105+.105*sin(PI*n/8),b+.109*s]),c);
      if(k<3)block(a,h-.125,b+.112,.163,.009,.008,0xd8d2c2);
    }
    post(0,0,1.76,.8);
  }else if(id==='slovakia-kukorelli'){
    frame(0,0,-1.39);
    const stone=0x403e40,c=0x67716b,shadow=0x343c3b;
    foot(0,.16,1.41,1.16,.074,stone);
    block(0,.875,0,.44,1.6,.38,stone);
    contact(0,0,.44,.38,1.68);
    block(0,.163,0,.82,.175,.64,0x504e50);
    block(0,1.638,0,.485,.074,.416,0x534f4c);
    for(let i=0;i<6;i++)block(0,1.47-i*.056,.193,i===1?.35:.24,.018,.007,0xb59960);
    block(0,.234,.426,.36,.36,.31,stone);
    block(0,.439,.426,.394,.047,.4,0x716864,0,0,.43);
    contact(0,.426,.4,.39,.55);
    g.grid(22,6,(u,v)=>{
      const t=u*2*PI,r=.34-.219*v*v;
      return [r*cos(t),1.675+.277*v,r*.61*sin(t)];
    },c);
    portrait(0,2.13,.035,.151,c,shadow,-.065);
    egg(0,2.277,.002,.167,.098,.162,shadow,-.1);
    for(let i=-3;i<=3;i++)egg(.037*i,2.287-.004*i*i,.103-.006*i*i,.048,.05,.077,c,-.52);
    for(const s of pair)stroke([[s*.116,1.95,.04],[s*.197,1.83,.136],[s*.034,1.706,.199]],.017,shadow);
  }else if(id==='slovakia-milenium'){
    frame(0,0,.46);
    foot(0,0,2.5,2.5,.082,0x8e908a);
    const panes=[0x97a5a2,0xced8d3,0x828f84,0xafbbb7,0x667b73,0xc7c8b8];
    for(const s of pair)for(const t of pair){
      const a=.81*s,b=.81*t;
      block(a,3.17,b,.55,6.2,.55,0x5b625f);
      contact(a,b,.644,.644,6.3);
      for(let j=0;j<4;j++){
        const angle=j*PI/2;
        function corner(i,k){
          const seam=(j+(i>0?1:0))%4;
          const dz=.304+.018*sin(2*k+seam),dx=i*dz;
          return [a+dx*cos(angle)+dz*sin(angle),.08+.62*k+(k&&k<10?.19*cos(k+seam):0),b+dz*cos(angle)-dx*sin(angle)];
        }
        for(let k=0;k<10;k++){
          const p=corner(-1,k),q=corner(1,k),r=corner(1,k+1),l=corner(-1,k+1);
          g.face([p,q,r],panes[(j+k)%6]);
          g.face([p,r,l],panes[(j+k+2)%6]);
        }
      }
    }
    for(let i=0;i<4;i++){
      frame(0,0,.46+i*PI/2);
      block(0,5.79,.81,1.68,.97,.555,0x899a96);
      for(let j=0;j<2;j++)block(0,5.32+j*.946,.81,1.72,.031,.59,0xb8c3bd);
      egg(0,5.805,1.1,.428,.428,.021,0xebece1,0,0,20);
      stroke([[-.18,5.93,1.13],[0,5.805,1.13],[.21,6.06,1.13]],.021,0x222827,5);
      egg(0,5.805,1.136,.036,.036,.016,0x313435);
    }
  }else if(id==='slovakia-daxner'){
    frame(0,0,-2.48);
    disk(0,0,-.13,.39,.45,0xb5b2a6,.281,16);
    disk(0,0,.26,1.64,.281,0xc3c0b3,.281,16);
    post(0,0,.45,2.9);
    const c=0x404548,d=0x252c30;
    disk(0,0,1.9,.13,.33,c,.179,16);
    egg(0,2.46,0,.268,.432,.233,c,0,0,12);
    egg(0,2.224,.088,.286,.249,.204,c,0,0,11);
    for(const s of pair){
      egg(s*.106,2.622,.196,.088,.043,.025,d,-s*.14);
      egg(s*.103,2.61,.212,.046,.022,.018,c);
      egg(s*.115,2.682,.193,.132,.048,.048,c,-s*.134);
      egg(s*.118,2.417,.243,.155,.049,.043,c,-s*.39);
      egg(s*.265,2.5,0,.039,.09,.052,c);
      stroke([[s*.027,2.432,.272],[s*.146,2.371,.27],[s*.238,2.302,.218]],.012,d);
    }
    beam([0,2.655,.19],[0,2.476,.292],.031,c,.063,7);
    egg(0,2.329,.285,.091,.012,.017,d);
  }else if(id==='slovakia-hlinka'){
    frame(0,0,-1.32);
    const stone=0x353331,c=0x78634c,d=0x47392b;
    foot(0,0,1.3,1.49,.16,stone);
    block(0,1.81,-.185,.82,3.3,.425,stone);
    contact(0,-.185,.83,.44,3.46);
    block(0,1.81,.034,.797,3.26,.014,0x47413c);
    for(let j=0;j<6;j++)block(0,1.18-j*.061,.046,j<2?.46:.29,.014,.009,0x938471);
    g.face([[-.155,1.85,.05],[.155,1.85,.05],[.14,1.59,.05],[0,1.49,.05],[-.14,1.59,.05]],0x211f1c);
    block(0,1.686,.06,.026,.22,.011,c);
    for(let j=0;j<2;j++)block(0,1.68+j*.064,.061,.16-j*.05,.016,.012,c);
    g.grid(18,7,(u,v)=>[(.365-.226*v)*cos(u*2*PI),2.25+.432*v,.15+.208*(1-.36*v)*sin(2*PI*u)],c);
    disk(0,.17,2.58,.129,.168,d,.158,12);
    block(0,2.66,.334,.08,.059,.013,0xc1a782);
    portrait(0,3.013,.236,.225,c,d,.043);
    for(const s of pair){
      egg(.193*s,3.07,.192,.055,.148,.127,d,.13*s);
      egg(.069*s,2.888,.457,.083,.027,.035,d,-.16*s);
      stroke([[.179*s,2.574,.23],[.248*s,2.44,.284],[.12*s,2.296,.339]],.015,d);
    }
  }else if(id==='slovakia-vejar'){
    frame(0,0,.032);
    const steel=0x979c9e,wall=0xb0afa5;
    // Semi-ellipse, chord behind the fan. Keep the central opening clear.
    const arc=(u,r,y)=>[7.825*r*cos(PI*u),y,5.7*r*sin(PI*u)-1.45];
    g.grid(44,1,(u,v)=>arc(u,v,.053),0x738687);
    g.grid(44,1,(u,v)=>arc(u,1,-.13+.39*v),wall);
    g.grid(44,1,(u,v)=>arc(u,1-.045*v,.26),wall);
    g.grid(44,1,(u,v)=>arc(u,.955,.05+.21*v),0x82847d);
    block(0,.131,-1.45,15.65,.288,.29,wall);
    contact(0,-1.45,15.65,.29,.28);
    for(let j=0;j<16;j++){
      const [a,,b]=arc((j+.5)/16,.975,0);
      contact(a,b,1.58,.36,.26,-Math.atan2(5.7*cos(PI*(j+.5)/16),-7.825*sin(PI*(j+.5)/16)));
    }
    block(0,.66,0,.44,1.32,.72,steel);
    contact(0,0,.46,.73,1.4);
    for(let i=-2;i<=2;i++){
      const R=2.41-.22*Math.abs(i);
      function fan(u,r,b){return [r*cos(PI*u),3.35-r*sin(PI*u),.184*i+b]}
      for(const s of pair){
        g.grid(25,1,(u,v)=>fan(u,1.12+(R-1.12)*v,s*.091),i%2?0xa6aaab:steel);
        g.grid(25,1,(u,v)=>fan(u,s>0?R:1.12,.182*v-.091),0x72797c);
        block(s*(R+1.12)/2,3.345,i*.184,R-1.12,.01,.181,0xc4cbcb);
      }
    }
    for(let i=1;i<36;i++){
      const p=fanPoint(i/36);
      if(Math.abs(p[0])>.23)beam(p,[p[0]*1.23,.06,.02],.016,0xc7dcdd,.01,4);
    }
    function fanPoint(u){return [2.41*cos(PI*u),3.35-2.41*sin(PI*u),.02]}
  }else if(id==='slovakia-mozaikova'){
    frame(0,0,-2.23);
    disk(0,0,-.13,.352,.97,0x797771,.97,32);
    disk(0,0,.222,.256,1.5275,0xd0cfc7,1.5275,40);
    disk(0,0,.478,.015,1.52,0xd8be79,1.52,40);
    post(0,0,1.53,.49);
    const tiles=[0xd2c299,0xc08452,0x853e33,0x984d2d,0xce9d51,0x938268,0x9caa93,0xc5c1aa];
    for(let k=0;k<5;k++){
      frame(0,0,k*2*PI/5);
      const petal=(u,v,b)=>{
        const r=.58+.80*v*v*(3-2*v);
        return [(u-.5)*(.62+.2*v),.49+2.04*v,r+b];
      };
      for(const s of pair){
        for(let j=0;j<8;j++)for(let i=0;i<9;i++){
          const a=(j+(i%2)*.09)/8,b=i/9;
          g.face([petal(a,b,.103*s),petal(a+.124,b,.103*s),petal(a+.124,b+.11,.103*s),petal(a,b+.11,.103*s)],tiles[(j+k+(i%4===1&&j===3?1:0))%8]);
        }
        g.grid(10,1,(u,v)=>petal((s+1)/2,u,.206*v-.103),0xa99075);
      }
      g.grid(1,1,(u,v)=>petal(u,1,.206*v-.103),0xe1c994);
      contact(0,1,.73,1,2.53);
    }
    for(let j=0;j<19;j++){
      const a=2.4*j,h=2.41+.16*cos(5*j);
      stroke([[0,.49,0],[.106*cos(a),1.82,.106*sin(a)],[.21*cos(a),h,.21*sin(a)],[.49*cos(a),h-.59,.49*sin(a)]],.033,0xd1e5e4,4);
    }
  }else if(id==='slovakia-svadba'){
    frame(0,0,1.77);
    const red=0x9e2636,light=0xb8404c,shade=0x661d2d;
    foot(0,0,1.15,.82,.1,shade);
    block(0,2.53,0,.58,5.1,.67,red);
    contact(0,0,.98,.82,5.32);
    for(const s of pair){
      block(s*.392,2.62,0,.213,5.22,.78,s>0?light:red,0,s*.034);
      block(s*.52,3.71,0,.115,2.57,.99,shade);
      block(s*.23,4.99,0,.186,.66,.9,light);
    }
    function fold(p,c){
      for(const s of pair)g.face(p.map(([a,y])=>[a,y,s*.35]),c);
      p.forEach(([a,y],i)=>{
        const [b,h]=p[(i+1)%p.length];
        g.face([[a,y,-.35],[b,h,-.35],[b,h,.35],[a,y,.35]],i%2?shade:light);
      });
    }
    fold([[-.5,4.96],[-1.41,5.21],[-1.45,4.67],[-.58,4.59]],red);
    fold([[-.53,4.52],[-1.18,4.48],[-1.39,3.93],[-.5,3.77]],light);
    fold([[-.48,3.74],[-1.49,3.59],[-1.09,3.13],[-.51,3.47]],red);
    fold([[-.51,3.22],[-1.38,2.91],[-1.01,2.59],[-.51,2.97]],shade);
    fold([[.42,4.83],[1.16,5.16],[.91,4.66],[.64,4.5],[.82,3.13],[.5,2.67]],red);
    for(const s of pair){
      block(-.996,4.24,s*.415,.62,.46,.22,shade,0,.12);
      block(-.89,3.437,s*.442,.91,.09,.27,light,0,.29);
      beam([-.29,2.41,s*.52],[-.26,4.93,s*.46],.056,light,.107,4);
    }
  }else if(id==='slovakia-kvet-drienova'){
    frame(0,0,-.63);
    foot(0,0,2.84,2.67,.2,0x878379);
    for(let i=0;i<6;i++){
      frame(0,0,-.63+i*PI/3);
      const edge=(u,v,s)=>{
        const bend=Math.sin(PI*u)**1.24;
        return [s*(.1+.106*bend)+.085*sin(2*PI*u+i),.2+3*u,.29+(1.09+.09*cos(i))*bend+.59*u+v*(.44+.085*bend)];
      };
      for(const s of pair){
        g.grid(16,1,(u,v)=>edge(u,v,s),s<0?0xb1b3b1:0xd2d3cf);
        g.grid(16,1,(u,v)=>edge(u,(s+1)/2,2*v-1),i%2?0x929894:0xb8bcb9);
      }
      g.grid(1,1,(u,v)=>edge(1,u,2*v-1),0xd2d0c9);
      contact(0,1.35,.49,1.82,3.2);
    }
  }else if(id==='slovakia-zrod-zivota'){
    frame(0,0,-.89);
    foot(0,0,2.49,1.63,.14,0xc0beb4);
    const signed=(v)=>Math.sign(v)*Math.abs(v)**.44;
    function ring(w,h,b,thick,c){
      const p=(u,v,d)=>[(w-v)*signed(cos(2*PI*u)),1.22+(h-v)*signed(sin(2*PI*u)),b+d];
      for(const s of pair){
        g.grid(36,1,(u,v)=>p(u,v*thick,.118*s),c);
        g.grid(36,1,(u,v)=>p(u,(1+s)*thick/2,.236*v-.118),0x999a94);
      }
    }
    ring(1.029,1.078,0,.158,0xd9dbd5);
    contact(0,0,2.06,.45,2.3);
    frame(0,0,-.27);
    ring(.762,.846,0,.166,0xb8bbb6);
    frame(0,0,-1.31);
    ring(.513,.623,0,.142,0xe4e2d8);
    egg(.013,1.23,0,.232,.385,.152,0x979d9b,-.17,0,10);
    for(const s of pair)beam([0,1.23+s*.31,0],[0,1.23+s*.944,0],.026,0x777e7c,.026,6);
  }else if(id==='slovakia-dzurilla'){
    frame(0,0,-1.97);
    const steel=0xb2b9c1,edge=0x606874;
    disk(0,0,-.12,4.82,.56,0xa4a3a2,.51,16);
    post(0,0,.56,6.9);
    function sheet(p,c){
      for(const s of pair)g.face(p.map(([a,y])=>[a,y,.126*s]),c);
      p.forEach(([a,y],i)=>{
        const [b,h]=p[(i+1)%p.length];
        g.face([[a,y,.126],[b,h,.126],[b,h,-.126],[a,y,-.126]],edge);
      });
    }
    sheet([[-.59,5.79],[-.37,6.42],[.13,6.57],[.98,6.29],[1.57,6.43],[1.46,6.04],[.52,5.71]],steel);
    sheet([[-.41,6.41],[-.8,6.27],[-1.29,5.53],[-.97,5.3],[-.37,5.97]],0x969fab);
    sheet([[-.38,5.99],[.19,5.88],[.32,4.72],[-.41,4.7]],steel);
    sheet([[-.41,6],[-.85,5.19],[-.55,4.82],[.04,5.81]],0x838d99);
    block(-1.29,5.43,0,.47,.59,.39,steel,0,-.55);
    stroke([[-1.39,5.35,.24],[-.728,4.766,.25],[-.27,5.51,.24]],.082,edge,4);
    disk(.06,0,6.44,.46,.175,edge,.202,8);
    block(.06,6.69,.17,.29,.28,.074,0x42484e);
    for(let i=0;i<3;i++)block(.06,6.61+i*.067,.209,.297,.017,.026,steel);
    stroke([[1.39,6.13,0],[1.61,6.21,0],[1.78,6.36,0],[1.82,6.59,0]],.106,steel,5);
    block(1.38,6.439,0,.24,.412,.33,steel,0,-.2);
    for(let i=0;i<3;i++)block(-.066,5.615+i*.09,.148,1.037,.054,.044,edge,0,-.247);
  }else if(id==='slovakia-stefanik'){
    // Local -Z meets lion node 4953350157, 1.775 m east and 8.706 m north.
    frame(0,0,-.2011);
    const marble=0xded7c7,br=0x504c42,d=0x2f312d,lit=0x777062;
    foot(0,-4.43,5.13,13.08,.23,marble);
    block(0,1.865,0,3.03,3.27,2.76,marble);
    contact(0,0,3.03,2.76,3.5);
    block(0,2.36,1.39,1.82,.65,.049,br);
    for(let i=0;i<3;i++)block(0,2.52-i*.157,1.42,1.38-i*.21,.05,.02,lit);
    block(0,3.545,0,2.98,.09,2.65,d);
    for(const s of pair){
      const a=.62*s,b=-.33*s;
      egg(a,3.73,b+.21,.33,.19,.66,d,.01,0,9);
      beam([a,3.79,b],[a*.88,5.12,b],.28,d,.375,9);
      disk(a*.88,b,5.04,.133,.401,br,.397,9);
      beam([a*.88,5.16,b],[s*.411,6.98,0],.375,br,.521,10);
      for(let j=0;j<4;j++)egg(a*.86,5.28+j*.32,b+.273-j*b*.12,.367,.079,.097,lit,s*.18*cos(j));
    }
    g.grid(24,12,(u,v)=>{
      const t=2*PI*u,w=.94-.154*sin(v*PI)+.193*v;
      return [w*cos(t),6.61+2.59*v,w*.66*sin(t)];
    },br);
    disk(0,0,7.27,.26,.948,d,.943,16);
    block(0,7.398,.941,.375,.213,.043,lit);
    for(const s of pair){
      block(s*.49,8.27,.558,.55,.62,.14,br,0,-s*.11);
      block(s*.49,8.52,.638,.591,.157,.098,lit);
      stroke([[s*.91,9.13,.05],[s*.55,8.91,.563],[s*.12,8.53,.68]],.093,d);
      egg(.89*s,9.012,0,.516,.283,.517,br,-s*.13);
    }
    for(let j=0;j<5;j++)egg(0,7.71+.262*j,.652,.058,.054,.043,lit);
    beam([-1.03,9,0],[-1.28,8.03,.17],.368,br,.27,9);
    beam([-1.28,8.03,.17],[-.327,8.24,.85],.291,br,.213,8);
    beam([-.64,8.45,.88],[-.257,9.36,.897],.105,lit,.107,9);
    egg(-.405,8.295,.849,.252,.223,.193,br);
    stroke([[1.053,9,0],[1.234,7.96,.016],[1.219,6.85,.178]],.304,br,9);
    egg(1.216,6.654,.19,.193,.299,.199,br);
    for(let j=0;j<4;j++){
      beam([1.11+j*.067,6.617,.324],[1.1+j*.067,6.319+.026*j,.25],.043,br,.034,5);
      egg(-.55+j*.073,8.32-j*.064,1.01,.092,.06,.063,lit,.313);
    }
    disk(0,0,9.069,.529,.561,d,.633,12);
    portrait(0,10.086,.04,.595,br,d,.034);
    egg(0,10.507,-.086,.69,.592,.648,d,0,0,12);
    for(const s of pair){
      egg(.562*s,10.008,-.037,.182,.469,.374,d);
      egg(.296*s,10.58,.527,.278,.199,.116,lit,-s*.12);
      egg(.296*s,10.58,.59,.221,.149,.088,d,-s*.12);
      stroke([[.569*s,10.039,.086],[.431*s,9.563,.465],[0,9.409,.509]],.064,d);
    }
    const rear=-8.885;
    block(0,10.915,rear,3.61,21.37,3.38,marble);
    contact(0,rear,3.61,3.38,21.6);
    for(let i=1;i<13;i++)block(0,.23+1.641*i,rear,3.619,.019,3.39,0xc5beaf);
    block(0,2.55,rear-1.71,2.34,2.84,.071,br);
    for(const s of pair)block(1.82*s,2.1,rear,.053,1.91,1.65,br);
    // Striding lion, mane and shield above the second pier.
    egg(0,22.66,rear,.613,.648,1.57,br,0,-.12,10);
    egg(0,23.075,rear+1.132,.759,.84,.686,d,0,0,10);
    portrait(0,23.51,rear+1.391,.403,br,d);
    egg(0,23.344,rear+1.82,.347,.216,.279,lit);
    egg(0,23.43,rear+2.048,.125,.082,.081,d);
    for(const s of pair){
      egg(s*.384,23.863,rear+1.329,.144,.184,.141,br);
      for(let i=0;i<6;i++)egg(s*(.494+.12*sin(i)),23.71-.21*i,rear+1.34,.158,.309,.205,br,-s*.28);
      stroke([[s*.357,22.69,rear-1.051],[s*.44,22.14,rear-1.49],[s*.45,21.68,rear-1.592]],.199,br);
      stroke([[s*.428,22.936,rear+.96],[s*.533,22.22,rear+1.191],[s*.487,21.699,rear+1.554]],.178,br);
      egg(s*.48,21.694,rear+1.61,.235,.113,.32,br);
    }
    stroke([[0,22.82,rear-1.27],[-.317,22.58,rear-1.91],[-.228,22.01,rear-2.25],[-.033,22.28,rear-2.51]],.073,d);
    block(.18,22.184,rear+1.934,.854,1.078,.162,br,0,-.14);
    block(.18,22.22,rear+2.024,.097,.746,.049,lit);
    for(let i=0;i<2;i++)block(.18,22.247+i*.224,rear+2.026,.573-i*.196,.079,.052,lit);
  }else if(id==='slovakia-benka'){
    frame(0,0,.654);
    const c=0x4c574f,d=0x303932,h=0x788073;
    foot(0,0,.85,1.3,1.66,0xc3b9a4);
    block(0,1.693,0,1.09,.067,.82,d);
    stroke([[-.339,1.31,.663],[-.311,1.458,.664],[-.27,1.335,.664],[-.19,1.44,.664],[-.199,1.3,.664],[.012,1.389,.664],[-.04,1.301,.664],[.217,1.341,.664],[.301,1.382,.664]],.012,c);
    for(const s of pair){
      egg(s*.21,1.786,.067,.111,.072,.21,d);
      beam([s*.213,1.813,.006],[s*.117,2.834,0],.088,c,.153,8);
      beam([s*.157,1.854,.082],[s*.164,2.619,.132],.015,h,.024,5);
    }
    g.grid(28,9,(u,v)=>{
      const t=u*PI*2,r=.426-.107*sin(PI*v)+.018*sin(t*8);
      return [r*cos(t),2.491+1.326*v+.048*cos(t*3)*(1-v),r*.697*sin(t)];
    },c);
    contact(0,0,.89,.68,4.26);
    for(const s of pair){
      stroke([[s*.128,3.849,.036],[s*.249,3.667,.204],[.03,3.253,.274]],.029,d);
      beam([s*.31,3.721,0],[s*.47,3.42,.134],.129,c,.102,8);
    }
    beam([-.47,3.42,.134],[-.146,3.558,.359],.112,c,.072,8);
    beam([.47,3.42,.134],[.179,3.384,.403],.113,c,.069,8);
    egg(.117,3.394,.429,.285,.049,.162,d,-.17,.38,12);
    for(const s of pair){
      egg(s*.145,3.46-s*.087,.399,.076,.061,.076,h);
      for(let j=0;j<4;j++)egg(s*.145+.024*j,3.436-s*.087,.457,.014,.033,.023,c);
    }
    beam([-.239,3.694,.384],[.034,3.439,.489],.012,h,.009,5);
    disk(0,0,3.74,.177,.119,d,.1,9);
    portrait(.022,4.014,.034,.163,c,d,-.146);
    egg(.026,4.158,-.017,.174,.105,.17,d,-.14);
    for(let i=-3;i<=3;i++)egg(i*.043,4.164-.005*i*i,.084,.037,.052,.079,c,.39);
  }else if(id==='slovakia-milenci'){
    frame(0,0,-1.19);
    const bronze=0x48514e,lit=0x727b72;
    disk(0,0,-.129,.398,3.92,0x979695,3.92,40);
    disk(0,0,.27,.012,3.666,0x79949a,3.666,40);
    post(0,0,3.92,.282);
    block(0,.6,0,2.06,.68,1.08,0xa78667);
    contact(0,0,2.06,1.08,2.07);
    for(const s of pair){
      const a=s*.389,b=-s*.143;
      egg(a,1.094,b,.264,.158,.193,bronze,-s*.09);
      egg(a*.735,1.46,b,.144,.424,.161,bronze,s*.39,.02,9);
      egg(a*.409,1.918,b,.114,.155,.113,lit,s*.422,0,9);
      beam([a*.632,1.717,b],[a*.429,1.828,b],.075,bronze,.057,7);
      beam([a,1.087,b],[a*1.651,1.492,b],.127,bronze,.082,8);
      beam([a*1.651,1.492,b],[s*.899,.996,b],.081,bronze,.041,7);
      egg(s*.885,.987,b,.103,.042,.071,bronze);
      stroke([[a,1.074,b-s*.074],[a*.321,1.34,b-s*.154],[-s*.526,1.016,b-s*.165]],.079,bronze,7);
      stroke([[a*.78,1.65,b],[.067*s,1.81,b+.071],[-.288*s,1.707,-b]],.05,lit,7);
      stroke([[a*.67,1.68,b],[a*1.149,1.46,b+.122],[a*1.62,1.462,b+.082]],.045,bronze);
      egg(a*1.621,1.47,b+.07,.073,.044,.047,lit);
    }
    for(let j=0;j<10;j++){
      const t=j*PI/5;
      stroke(Array.from({length:13},(_,i)=>{
        const u=i/12,r=3.34-2.26*u;
        return [r*cos(t),.284+8.89*u*(1-u),r*sin(t)];
      }),.016,0xc2ddde,4);
    }
  }else if(id==='slovakia-maria'){
    frame(0,0,-.1);
    const c=0xc5c3b3,d=0x83827a;
    foot(0,0,12,15,.123,0xb0a696);
    block(0,.132,0,11.56,.019,14.56,0x859a99);
    // Splitting the rising handle leaves an opening under the vanes.
    for(const s of pair){
      g.grid(24,8,(u,v)=>{
        const a=2*v*PI;
        return [s*(.068+.25*sin(u*PI*.82)+.086*cos(a)),.142+1.638*u,.124*sin(a)];
      },c);
      g.grid(28,8,(u,v)=>{
        const t=2*PI*u;
        return [s*(.24+.732*v),1.65+(.396-.073*v)*cos(t),.414*sin(t)+s*.096*v];
      },s<0?c:0xb0a281);
      egg(s*.973,1.65,s*.096,.036,.323,.411,d);
      for(let j=0;j<4;j++)egg(s*.122,1.061+.222*j,.136,.113,.103,.12,c);
    }
    post(0,0,.993,2.5);
    disk(0,0,1.72,.48,.084,d,.064,10);
    egg(0,2.303,0,.194,.197,.194,0xb6a787,0,0,12);
    for(let j=0;j<26;j++){
      const a=PI*j/13;
      stroke(Array.from({length:9},(_,i)=>{
        const t=i/8;
        return [1.54*cos(a)*t,2.421+.356*t-2.63*t*t,1.54*sin(a)*t];
      }),.012,0xc8dedc,4);
    }
  }else if(id==='slovakia-slnko-buducnost'){
    frame(0,0,-.83);
    foot(0,0,.48,.49,.13,0xada79c);
    const metal=0x696d69;
    disk(0,0,.13,6.86,.117,metal,.081,10);
    post(0,0,.166,7.13);
    for(let j=-11;j<=11;j++){
      const y=5.969+.102*j,r=Math.sqrt(1.36-(j*.102)**2);
      for(let k=-1;k<=1;k++){
        const angle=.049*j+.36*k;
        block(0,y,0,2*r*(1-.07*Math.abs(k)),.054,.062,k?metal:0x979a96,angle);
      }
    }
    for(const s of pair)beam([.058*s,4.73,0],[.058*s,7.13,0],.034,0x494e4b,.024,6);
    for(const s of pair)block(s*.149,3.36,0,.077,1.131,.208,0x464847);
  }else if(id==='slovakia-kvet-horvatha'){
    frame(0,0,-2.25);
    const stone=0xb8ae93;
    disk(0,0,-.106,1.98,.191,0xc6c0ae,.271,10);
    post(0,0,.28,1.89);
    post(0,0,.88,3.25,1.74);
    // Each returning lip curls away from the central slit.
    const profile=[[.18,1.784],[.624,1.823],[.85,1.954],[.875,2.24],[.81,2.413],[.62,2.559],[.273,2.74],[.149,2.855],[.14,3.046],[.26,3.25]];
    for(let j=0;j<3;j++){
      frame(0,0,j*PI*2/3+.12);
      function leaf(u,v,b){
        const i=Math.min(8,Math.floor(v*9)),d=v*9-i;
        const [r,y]=profile[i].map((q,k)=>q+(profile[i+1][k]-q)*d);
        const t=(u-.5)*(1.993-.19*sin(v*PI));
        return [(r-b)*sin(t),y-.11*(u-.5)**2,(r-b)*cos(t)];
      }
      for(const s of pair){
        g.grid(14,18,(u,v)=>leaf(u,v,s>0?0:.061),s>0?stone:0x897f65);
        g.grid(18,1,(u,v)=>leaf((s+1)/2,u,.061*v),0xcebea1);
      }
      g.grid(14,1,(u,v)=>leaf(u,1,.061*v),0xd2c8ac);
    }
  }else if(id==='slovakia-svetovy-postar'){
    frame(0,0,-2.66);
    const br=0x74928c,steel=0xabb0b0;
    const low=Math.min(-.079,...Array.from({length:12},(_,j)=>grade(2.29*cos(j*PI/6),2.29*sin(j*PI/6))-.025));
    disk(0,0,low,.093-low,2.32,0xaca69b,2.32,40);
    post(0,0,2.32,.093);
    block(0,.156,0,2.91,.136,2.91,0x789495);
    contact(0,0,2.91,2.91,.224);
    for(let j=0;j<4;j++){
      frame(0,0,-2.66+j*PI/2);
      block(0,.269,1.45,3,.36,.094,0x879b9c);
      block(0,.476,1.441,3,.062,.15,0xb2aea5);
      block(1.419,.305,1.419,.18,.424,.18,steel);
      contact(0,1.45,3,.15,.511);
    }
    frame(0,0,-2.66);
    post(0,0,.286,2.48);
    for(let i=0;i<8;i++)disk(0,0,.211+i*.207,.208,.174+.009*i,br,.139+.01*i,10);
    disk(0,0,1.85,.36,.15,br,.522,18);
    disk(0,0,2.212,.018,.489,0x4c706d,.489,18);
    g.grid(48,5,(u,v)=>{
      const r=.16+.424*u,t=4.8*PI*u;
      return [r*cos(t),1.9+.53*u+.11*v,r*sin(t)];
    },0x92a8a0);
    g.grid(36,7,(u,v)=>{
      const a=u*2*PI,b=v*2*PI,r=.479+.063*cos(b);
      return [r*cos(a)+.084,2.906+r*sin(a),.063*sin(b)];
    },br);
    egg(.511,3.12,.024,.09,.17,.064,br,-.64);
    egg(.633,3.224,.023,.071,.077,.063,br);
    stroke([[.456,3.056,0],[.28,3.091,0],[.147,3.008,0]],.036,br);
    stroke([[.49,3.081,0],[.283,3.232,0],[.113,3.247,0]],.031,br);
    stroke([[.57,3.19,0],[.349,3.461,0],[-.201,3.581,0]],.026,br);
    g.face([[.504,3.283,.021],[.157,3.481,.021],[-.412,3.529,.021],[.281,3.374,.021]],0x396caa);
    for(let j=0;j<10;j++){
      const t=j*PI/5;
      stroke([[.43*cos(t),2.29,.43*sin(t)],[.58*cos(t),1.92,.58*sin(t)],[.71*cos(t),.225,.71*sin(t)]],.01,0xa9c6c9,4);
    }
  }else if(id==='slovakia-postova-schranka'){
    frame(0,0,3.12);
    const metal=0x484d49,br=0x707465,d=0x373c37,shine=0x969985;
    const b=grade(.49,0);
    disk(.49,0,b-.09,3.255-b,.068,metal,.055,10);
    post(.49,0,.092,3.165);
    for(let i=0;i<3;i++)disk(.49,0,1.38+i*.052,.043,.095,metal,.094,9);
    block(.02,1.162,0,.87,.61,.481,metal);
    block(.02,1.504,0,.96,.086,.522,0x565957);
    contact(.02,0,.99,.538,1.552);
    block(.02,1.353,.245,.471,.047,.018,0x242928);
    block(.02,1.405,.259,.53,.029,.072,br,0,0,-.19);
    egg(.02,1.022,.251,.067,.067,.012,0x973d36);
    stroke([[-.013,1.04,.266],[.018,1.009,.266],[.05,1.04,.266]],.009,0xe0c084,4);
    // One sitter high on the box, torso turned across the street.
    egg(-.36,1.62,0,.178,.105,.132,br);
    egg(-.446,1.902,-.014,.114,.323,.117,br,.214);
    beam([-.48,2.127,0],[-.462,2.241,.015],.046,br,.04,6);
    portrait(-.446,2.317,.032,.091,br,d,-.18);
    egg(-.483,2.351,-.017,.11,.124,.107,d);
    egg(-.541,2.217,-.056,.076,.137,.073,metal,.23);
    for(const s of pair){
      const z=s*.097;
      beam([-.32,1.628,z],[.103,1.859+s*.038,z],.088,br,.061,8);
      beam([.103,1.859+s*.038,z],[.426+s*.036,1.391,z],.069,br,.036,8);
      egg(.505+s*.036,1.368,z,.12,.044,.056,shine,-.27);
      stroke([[-.443,2.09,z],[-.56,1.856,z*1.44],[-.363,1.593,z*1.68]],.039,br,7);
      egg(-.328,1.578,z*1.68,.071,.023,.038,br);
    }
    // Second sitter braces one arm on the paving and folds a leg sideways.
    const y=grade(.623,.29);
    egg(.62,y+.126,.284,.179,.113,.132,br);
    egg(.635,y+.444,.286,.138,.29,.102,br,-.073);
    beam([.66,y+.655,.283],[.67,y+.815,.295],.051,br,.047,7);
    portrait(.665,y+.893,.327,.093,br,d,.158);
    egg(.681,y+.954,.293,.109,.101,.108,d);
    for(let j=0;j<7;j++)egg(.69+.096*cos(j),y+.934+.031*cos(j*3),.282+.087*sin(j),.039,.049,.044,metal);
    stroke([[.742,y+.665,.294],[.858,y+.383,.273],[.972,grade(.972,.27)+.051,.27]],.044,br,7);
    egg(1.013,grade(1.013,.27)+.027,.27,.079,.028,.039,br);
    beam([.519,y+.13,.334],[.259,y+.485,.558],.097,br,.067,8);
    beam([.259,y+.485,.558],[.197,grade(.197,.869)+.07,.869],.065,br,.039,8);
    stroke([[.69,y+.132,.334],[.919,y+.099,.543],[.533,grade(.533,.9)+.065,.9]],.071,br,7);
    stroke([[.517,y+.665,.31],[.393,y+.499,.544],[.527,y+.109,.821]],.043,br,7);
    for(const a of [.201,.525]){
      egg(a,grade(a,.96)+.047,.96,.056,.047,.118,shine);
      for(let k=-2;k<=2;k++)egg(a+.019*k,grade(a,.96)+.037,1.057-.004*k*k,.011,.016,.028,br);
    }
    // Keep the paving beside the feet clear of the seated torso.
    contact(.645,.285,.35,.29,y+1.06);
    contact(.917,.278,.35,.112,y+.44);
    contact(.333,.504,.298,.25,y+.556);
    contact(.716,.57,.55,.238,y+.202);
    for(const a of [.201,.525])contact(a,.863,.14,.444,grade(a,.96)+.158);
  }else if(id==='slovakia-rozarium'){
    frame(0,0,2.84);
    const stone=0xa08181;
    disk(0,0,-.105,.233,.623,0x706260,.623,24);
    post(0,0,.702,.5);
    // Two segments divided at the flaw. Empty fixings remain in place of the rose.
    for(const s of pair){
      function slice(u,v,low=false){
        const b=-.211+s*(.006+u*(s<0?.482:.91));
        return [(v*2-1)*Math.sqrt(Math.max(0,.49-b*b)),low?.123:s>0?.351:.35+.15*u,b];
      }
      g.grid(21,1,slice,stone);
      for(const end of [0,1])g.grid(21,1,(u,v)=>slice(u,end,v===0),0x80666a);
      g.grid(1,1,(u,v)=>slice(0,u,v===0),0x705559);
    }
    for(let i=0;i<4;i++)for(let j=0;j<16-i*2;j++)block((j-7.5+i)*.038,.371+.026*i,-.275-.084*i,.024,.005,.031,0x6c5153,0,0,.301);
    for(let i=0;i<9;i++)disk(.183*cos(i*2.14),.153+.129*sin(i*2.14),.351,.004,.011,0x524344,.011,5);
  }else if(id==='slovakia-holubice'){
    const pale=0xddd7c8,alloy=0xbab6ab;
    disk(0,0,-.146,.226,7.45,0xaaa092,7.45,56);
    post(0,0,7.45,.081);
    for(let j=0;j<3;j++){
      const r=7.28-j*.77;
      g.grid(52,5,(u,v)=>{
        const t=2*PI*u,w=r+.15*cos(v*2*PI);
        return [w*cos(t),.163+.131*sin(v*2*PI),w*sin(t)];
      },j?0xc4bdaf:0xaba192);
    }
    // Dry, radial relief bed. No working five-metre jet in the survey.
    for(let j=0;j<12;j++){
      frame(0,0,j*PI/6);
      for(const s of pair){
        g.grid(10,3,(u,v)=>{
          const a=.073+.728*u+.489*sin(PI*u),w=.09+.12*u;
          return [s*(a+w*v),.105+.07*sin(v*PI)+.041*cos(u*PI),1.51+4.06*u];
        },pale);
        stroke([[s*.151,.143,2.21],[s*.35,.16,4.248],[s*.12,.178,5.599]],.044,0xcac4b7,4);
      }
      disk(0,2.55,.086,.061,.11,0x716b5e,.11,7);
    }
    disk(0,0,.08,.671,.427,alloy,.294,16);
    disk(0,0,.751,.332,.294,alloy,1.19,20);
    disk(0,0,1.083,.096,1.19,pale,1.207,20);
    disk(0,0,1.18,.011,.993,0x908f87,.993,20);
    post(0,0,1.25,3);
    for(let j=0;j<3;j++){
      frame(0,0,j*2*PI/3+.41);
      egg(0,1.544,.838,.296,.434,.39,alloy,0,-.36,8);
      for(const s of pair){
        g.grid(12,6,(u,v)=>{
          const w=.062+.344*sin(PI*u);
          return [s*(.174+u*.438+w*v),1.317+1.053*u+.272*v,1.014-.47*u+.157*sin(PI*v)];
        },pale);
        stroke([[s*.194,1.405,1.037],[s*.51,1.849,.871],[s*.704,2.382,.552]],.064,alloy,5);
      }
      beam([0,1.72,.761],[0,2.17,.49],.229,alloy,.148,8);
      beam([0,2.17,.49],[0,2.722,.762],.148,alloy,.184,8);
      egg(0,2.754,.753,.185,.239,.194,pale,0,.38,8);
      beam([0,2.809,.68],[0,2.946,.411],.097,alloy,.012,6);
    }
  }else return;

  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geo.setIndex(g.indices);
  geo.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.64,metalness:.12
  }));
  const mesh=new T.Mesh(geo,material);
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
