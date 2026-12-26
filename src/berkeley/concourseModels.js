// Golden Gate Park. Local +z faces the viewer. SFAC dimensions in metres.
// Each installation is baked once in its street block, including cast relief.
import * as T from 'three';
import {sculpture} from './artGeometry.js';
export function concourse({id,x,z,work},ground,{parent},store,offset) {
  const {base,vertices,rgb,indices,frame,grade,contact,post,face,grid,block,oval,beam,disk,tube,hoop}=sculpture(x,z,ground,store,offset);
  const {sin,cos,PI,sqrt,abs,atan2,hypot}=Math,tau=PI*2,pair=[-1,1];
  const patina=0x477269,cast=0x36544d,highlight=0x658574,shadow=0x233c3a,old=0x715541,deep=0x342f2d,
    gray=0xb1aca1,pink=0xc39280,rust=0x9f6150,limestone=0xdecfb8,cream=0xeee5d5;
  const yaw=work.yaw;
  frame(0,0,yaw);
  function circle(n,fn){for(let j=0;j<n;j++)fn(j*tau/n,j)}
  const bead=(a,y,b,r,c)=>oval(a,y,b,r,r,r,c,0,0,7);
  const line=(p,q,r,c,e=r)=>beam(p,q,r,c,e,7);
  const cord=(v,r,c)=>tube(v,r,c,false,5,v.length*2);
  // A chip of patina, small enough for eight planes in profile.
  function chip(x,y,z,w,h,d,c){
    const ring=[[x+w,y,z],[x,y,z+d],[x-w,y,z],[x,y,z-d]];
    for(let j=0;j<4;j++){
      const a=ring[j],b=ring[(j+1)%4];
      face([a,[x,y+h,z],b],c);
      face([b,[x,y-h,z],a],c);
    }
  }
  function collar(a,b,h,r,w,c){hoop(a,h,b,r,w,c,PI/2,0,20)}
  function profile(rows,col,n=12){
    // [height, horizontal radius, axial radius, centre x, centre z]
    const at=(i,j)=>{
      const [h,u,v,a=0,b=0]=rows[i],t=j*tau/n;
      return [a+u*sin(t),h,b+v*cos(t)];
    };
    for(let i=1;i<rows.length;i++)for(let j=0;j<n;j++)
      face([at(i-1,j),at(i-1,j+1),at(i,j+1),at(i,j)],Array.isArray(col)?col[(i-1)%col.length]:col);
    face(Array.from({length:n},(_,i)=>at(rows.length-1,i)),Array.isArray(col)?col[0]:col);
  }
  function course(x,z,lo,hi,w,d,u,v,c){
    const row=(y,a,b)=>[[x-a/2,y,z-b/2],[x-a/2,y,z+b/2],[x+a/2,y,z+b/2],[x+a/2,y,z-b/2]];
    const p=row(lo,w,d),q=row(hi,u,v);
    for(let j=0;j<4;j++)face([p[j],p[(j+1)%4],q[(j+1)%4],q[j]],c);
    face(q,c);
  }
  function step(y,w,h,d,c,a=0,b=0){block(a,y+h/2,b,w,h,d,c)}
  function tablet(y,z,w,h,c=cast,a=0){
    block(a,y,z,w,h,.04,c);
    for(const s of pair){
      block(a+s*(w/2-.025),y,z+.02,.019,h-.04,.026,highlight);
      block(a,y+s*(h/2-.026),z+.02,w-.05,.018,.026,highlight);
    }
    for(let i=-2;i<=2;i++)block(a,y+h*i*.128,z+.022,w*(i===2?.42:.65),.013,.012,shadow);
  }
  // Sculpted heads use narrow bridge planes, recessed eyes and distinct hairlines.
  function head(x,y,z,r,c=cast,style='short',bow=0){
    function p(a,b,d){return [x+r*a,y+r*(b*cos(bow)-d*sin(bow)),z+r*(d*cos(bow)+b*sin(bow))]}
    const bulb=(a,b,d,w,h,l,col,n=8)=>oval(...p(a,b,d),w*r,h*r,l*r,col,0,bow,n);
    bulb(0,.11,-.06,.8,.99,.91,c,12);
    bulb(0,-.32,.24,.68,.73,.67,c,10);
    for(const s of pair){
      bulb(.78*s,-.04,-.04,.135,.28,.15,c,6);
      bulb(.32*s,.005,.826,.24,.058,.045,shadow,6);
      line(p(.1*s,.21,.92),p(.55*s,.173,.707),r*.09,c,r*.066);
      face([p(0,.17,.924),p(.17*s,-.33,.886),p(0,-.31,1.16)],c);
    }
    line(p(-.28,-.567,.84),p(.28,-.567,.84),.038*r,shadow);
    if(style==='beard'||style==='ruff'){
      bulb(0,-.847,.37,.68,style==='ruff'?.42:.7,.59,shadow);
      for(const s of pair)line(p(0,-.41,.99),p(.51*s,-.57,.76),r*.114,shadow,r*.064);
    }
    if(style!=='bare'){
      bulb(0,.72,-.19,.84,.45,.91,shadow,9);
      bulb(0,.12,-.65,.78,style==='long'?1.28:.76,.47,shadow,8);
      circle(style==='curls'?12:7,(t,j)=>{
        if(style==='baretop'&&cos(t)>.12)return;
        const k=style==='curls'?.3:.2;
        chip(...p(.72*sin(t),.46+.28*cos(t)+.09*sin(j*8),.75*cos(t)-.07),r*k*1.1,r*(k+.17),r*k*1.1,j%2?cast:shadow);
      });
    }
  }
  function limb(a,b,c,r,ink=cast,bare=false){
    line(a,b,r,ink,.79*r);bead(...b,.81*r,ink);
    line(b,c,.78*r,ink,.53*r);
    oval(...c,r*(bare?.82:.66),.87*r,.71*r,ink,0,0,7);
  }
  function bust(a,y,b,h,style,col=cast){
    const pt=(v,w,d,z=0)=>[y+v*h,h*w,h*d,a,b+z*h];
    profile([pt(0,.235,.16),pt(.135,.46,.21),pt(.28,.47,.223),pt(.35,.36,.205),pt(.43,.153,.144),pt(.62,.135,.131)],col);
    for(const s of pair){
      face([[a+s*.23*h,y+.404*h,b+.014*h],[a+s*.37*h,y+.31*h,b+.16*h],[a,y+.037*h,b+.195*h]],patina);
      line([a+s*.135*h,y+.425*h,b+.117*h],[a,y+.21*h,b+.235*h],.023*h,shadow,.007*h);
    }
    head(a,y+.706*h,b+.02*h,h*(style==='curls'?.236:.244),col,style);
  }
  // Metric rig with hand-placed elbows, wrists, stance, coat cut and drapery.
  function standing(a,y,b,h,options){
    const {lean=0,advance=0,feet=.069,coat=.36,turn=0,bow=0,hair='short',dress=false,
      arms,ink=cast}=options;
    const p=(i,j,k)=>[a+h*(i+j*lean),y+j*h,b+h*(k+j*advance)];
    const row=(t,w,d,f=0)=>[y+t*h,w*h,d*h,a+t*lean*h,b+h*(t*advance+f)];
    for(const s of pair){
      const x=s*feet,v=turn*s;
      if(!dress){
        const ankle=p(x,.034,v),knee=p(x*.92,.276,v*.64+.016);
        line(p(s*.065,.498,0),knee,.062*h,ink,.047*h);
        line(knee,ankle,.052*h,ink,.038*h);
        oval(...p(x,.048,v),.042*h,.039*h,.041*h,ink,0,0,7);
      }
      oval(...p(x,.027,v+.023),.045*h,.032*h,.077*h,shadow,0,0,8);
    }
    profile([row(coat,dress?.238:.151,dress?.153:.113),row(coat+.053,dress?.224:.145,dress?.148:.106),
      row(.517,.121,.088),row(.6,.111,.085),row(.741,.153,.092),row(.798,.134,.082),row(.84,.056,.045),row(.88,.044,.045)],ink);
    if(dress){
      circle(13,(t,j)=>{
        const end=p(.231*sin(t),.018+.024*(j%2),.151*cos(t));
        line(p(.096*sin(t),.556,.08*cos(t)),end,h*.008,patina,h*.016);
      });
    }else if(coat<.48){
      for(const s of pair)face([p(.075*s,.819,.061),p(.108*s,.744,.077),p(0,.57,.092)],patina);
      for(let j=0;j<4;j++)bead(...p(0,.51+j*.071,.091),.008*h,highlight);
      // Lapel folds and front seam are cast in relief.
      for(const s of pair)line(p(s*.085,.811,.072),p(s*.014,.634,.102),h*.012,highlight,h*.005);
      line(p(0,.52,.086),p(.013,coat,.114),.007*h,shadow);
    }
    for(let j=0;j<2;j++){
      const [e,w]=arms[j];
      limb(p(pair[j]*.135,.757,0),p(...e),p(...w),h*.049,ink);
    }
    head(...p(0,.916,.011),h*.067,ink,hair,bow);
    return p;
  }
  function tome(p,w,h,d,tilt=0){
    block(...p,w,h,d,shadow,0,tilt);
    block(p[0],p[1],p[2]+d*.08,w*1.01,h*.86,d*.89,0x819085,0,tilt);
    block(p[0],p[1],p[2]+d*.51,w,h,.013,cast,0,tilt);
  }
  switch(id){
  case 'concourse-cervantes':{
    const rock=[0x885540,0xb5785f,0x754e40,0x96604b];
    for(let j=0;j<7;j++){
      const r=1.23-.133*j;
      disk(0,-.29,-.12+j*.48,.58,r,rock[j%4],r-.09,9);
      circle(9,(t,i)=>oval(r*.79*sin(t+j),.15+j*.481,-.29+r*.78*cos(t+j),.412-.022*j,.38,.437-.026*j,rock[(i+j)%4],.58*sin(i*4+j),0,6));
    }
    step(3.24,.68,.11,.56,gray,0,-.32);
    bust(0,3.35,-.32,.612,'ruff');
    collar(0,-.32,3.635,.174,.041,patina);
    for(const s of pair){
      const tall=s<0,u=1.035*s,h=tall?1.29:1.023,c=tall?cast:patina;
      const p=(i,j,k)=>[u+s*i,h*j,k+1.079];
      for(const k of pair){
        line(p(k*.139,.48,0),p(.03,.16,-.22+k*.123),.115,c,.104);
        line(p(.03,.16,-.22+k*.123),p(k*.158,.063,.354),.11,c,.077);
      }
      const w=tall?.19:.283;
      oval(...p(0,.535,0),w,h*.31,w,c,.06,s*.06,10);
      head(...p(-.026,.92,-.054),tall?.135:.158,c,tall?'beard':'short',-.42);
      disk(u-s*.035,1.021,h*1.017,.042,tall?.22:.286,c);
      if(tall){
        oval(u-s*.035,h*1.053,1.021,.145,.101,.142,cast);
        line(p(.245,.05,-.18),p(.316,1.81,-.32),.024,shadow,.016);
        line(p(.316,1.81,-.32),p(.318,1.97,-.33),.037,patina,.002);
      }
      for(const k of pair)limb(p(.12*k,.72,.02),p(k*.208,.472,-.042),p(k*.12,.51,-.302),tall?.078:.102,c);
      line(p(0,.374,.07),p(.029,.232,-.026),w*.83,cast,w*.79);
      if(tall)line(p(.158,.753,.045),p(.294,.81,-.19),.066,cast,.044);
      else collar(u,1.082,.503,.269,.032,shadow);
      post(u,1.077,.392,h);
    }
    post(0,-.29,1.36,3.37);
    break;
  }
  case 'concourse-king':{
    profile([[-.25,2.82,1.89],[.21,2.82,1.89],[.48,2.59,1.68]],pink,28);
    course(0,0,.48,.93,3.64,1.78,2.72,1.52,rust);
    course(0,0,.93,3.08,2.08,1.41,1.87,1.31,pink);
    step(3.07,2.24,.14,1.52,rust);step(3.21,2.12,.19,1.38,pink);
    for(const s of pair){
      block(s*1.21,1.6,0,.61,1.52,1.2,pink,0,s*.22);
      beam([s*1.31,1.18,-.681],[s*1.31,1.18,.681],.483,pink,.483,16);
      for(const t of pair)cord(Array.from({length:17},(_,j)=>{
        const a=j*.43,r=.52-j*.025;
        return [s*(1.32+cos(a)*r),1.18+sin(a)*r,.681*t];
      }),.068,rust);
    }
    tablet(1.94,.708,1.16,.73);
    const p=standing(0,3.4,0,2.59,{turn:.066,coat:.282,hair:'curls',arms:[[[-.16,.586,.04],[-.12,.64,.157]],[[.184,.59,.02],[.15,.456,.1]]]});
    tome(p(-.088,.651,.177),.323,.431,.119,-.29);
    face([p(.15,.65,.019),p(.189,.485,.031),p(.253,.091,-.005),p(.093,.083,.031)],shadow);
    for(let j=0;j<5;j++)line(p(.16+j*.006,.51,.054),p(.143+j*.024,.097,.076-.02*j),.037,cast,.066);
    contact(0,0,4.37,2.48,.47);contact(0,0,2.48,1.57,3.41);break;
  }
  case 'concourse-pershing':{
    step(-.11,2.146,.237,2.146,gray);
    course(0,0,.127,.36,1.25,1.25,1.1,1.1,limestone);
    course(0,0,.36,1.51,1.1,1.1,1.03,1.03,gray);
    step(1.51,1.23,.14,1.23,limestone);
    tablet(.883,.542,.7,.58);
    const p=standing(0,1.65,0,2.23,{turn:.057,coat:.421,arms:[[[-.172,.586,-.05],[-.144,.46,.059]],[[.16,.584,-.016],[.141,.437,.04]]]});
    disk(0,.022,3.832,.084,.179,shadow,.202,16);
    oval(0,3.831,.145,.167,.015,.142,cast);
    profile([[2.886,.266,.206],[2.995,.261,.199]],shadow,14);
    block(0,2.943,.213,.105,.074,.017,highlight);
    for(const s of pair){
      const x=s*.162;
      disk(x,s*.123,1.795,.54,.093,shadow,.112,9);
      block(s*.249,3.223,.029,.184,.024,.156,patina);
      block(s*.14,3.167,.183,.144,.065,.042,highlight);
    }
    contact(0,0,2.15,2.15,.128);contact(0,0,1.23,1.23,1.65);break;
  }
  case 'concourse-goethe':{
    for(let j=0;j<3;j++)step(j*.139-.085,3.08-j*.32,.225,2.33-j*.23,rust);
    course(0,0,.414,.736,2.46,1.86,2.16,1.53,pink);
    course(0,0,.736,2.612,2.16,1.52,2.08,1.49,0x8e4f49);
    step(2.61,2.29,.14,1.67,pink);step(2.75,2.41,.18,1.84,rust);
    step(2.93,2.13,.109,1.46,cast);
    for(const s of pair)tablet(1.81,.768,.79,.225,0x623c31,s*.481);
    const p=standing(-.51,3.04,0,3.61,{turn:.052,coat:.281,hair:'short',
      arms:[[[-.147,.583,.102],[.033,.648,.169]],[[.243,.794,-.064],[.398,.768,-.028]]]});
    const q=standing(.51,3.04,0,3.57,{turn:-.091,coat:.354,lean:.015,hair:'long',
      arms:[[[-.18,.609,.105],[-.216,.64,.164]],[[.171,.6,.035],[.168,.471,.067]]]});
    const [a,y,b]=p(.033,.648,.169);
    // Different coats and collars distinguish the two writers.
    for (const t of pair)line(q(t*.083,.8,.088),q(0,.719,.137),.066,highlight,.031);
    block(...p(-.02,.788,.11),.208,.084,.086,patina,0,.031);
    hoop(a+.054,y-.207,b,.299,.052,patina,.08,.13,26);
    circle(16,t=>oval(a+.054+.302*cos(t),y-.207+.302*sin(t),b,.099,.045,.046,highlight,t,0,6));
    line(q(.175,.408,.038),q(.153,.52,.108),.061,patina);
    cord([q(.138,.83,-.032),q(.188,.591,-.012),q(.197,.394,.06),q(.139,.184,.044)],.121,cast);
    contact(0,0,2.76,1.99,.42);contact(0,0,2.31,1.68,3);break;
  }
  case 'concourse-emmet':{
    step(-.105,.851,.27,.94,gray);
    course(0,0,.165,.922,.758,.855,.692,.79,0xa19d93);
    tablet(.56,.419,.419,.391);
    step(.922,.849,.165,.914,gray);
    const p=standing(0,1.087,0,2.342,{coat:.337,hair:'long',turn:-.071,lean:.032,
      arms:[[[-.188,.692,.136],[-.235,.731,.296]],[[.205,.588,-.033],[.083,.542,.131]]]});
    for(let i=0;i<4;i++)line(p(-.232+i*.009,.735,.302),p(-.258+i*.016,.748,.36),.013,patina,.009);
    for(const s of pair)line(p(.063*s,.833,.093),p(.022*s,.721,.122),.049,patina,.022);
    contact(0,0,.85,.94,1.09);break;
  }
  case 'concourse-mclaren':{
    const p=standing(0,.02,0,1.663,{bow:.51,coat:.341,turn:.06,advance:.054,hair:'beard',
      arms:[[[-.16,.545,.077],[-.052,.719,.229]],[[.163,.58,-.035],[.126,.46,-.058]]]});
    // Cone scales spiral up from the curled palm.
    const [x,h,z]=p(-.054,.729,.233);
    oval(x,h+.049,z,.047,.086,.049,old,0,0,8);
    circle(21,(t,j)=>bead(x+.033*sin(t*8),h+.119*j/21,z+.034*cos(t*8),.014,patina));
    line(p(.14,0,-.049),p(.126,.472,-.056),.013,shadow);
    post(0,0,.27,1.68);break;
  }
  case 'concourse-burns':{
    for(let j=0;j<4;j++)step(-.1+j*.234,5.18-.66*j,.34,3.22-.337*j,gray);
    course(0,0,.936,1.42,3.2,2.2,1.714,1.862,gray);
    step(1.42,1.71,1.237,1.93,0xa39c90);step(2.657,1.7,.293,1.86,limestone);
    block(0,2.073,.974,1.44,.845,.043,shadow);
    // Plough horses and the farmer in the inset bronze panel.
    for(const s of pair){
      const x=s*.262;
      oval(x,2.15,1.007,.213,.103,.051,patina,0,0,9);
      line([x+.141,2.15,1.01],[x+.174,2.311,1.012],.062,patina,.041);
      oval(x+.218,2.312,1.016,.084,.047,.042,highlight,-.3,0,6);
      for(const h of pair)line([x+.128*h,2.14,1.009],[x+.159*h,1.914,1.015],.031,cast,.016);
    }
    bead(-.565,2.206,1.01,.064,highlight);
    line([-.565,2.162,1.01],[-.601,1.887,1.01],.052,patina,.028);
    for(let j=0;j<3;j++)block(0,1.723+.05*j,.999,1.2,.014,.022,highlight);
    const p=standing(0,2.95,0,2.585,{hair:'curls',coat:.292,turn:.059,
      arms:[[[-.178,.588,.065],[-.077,.554,.121]],[[.161,.583,.079],[.134,.456,.121]]]});
    tome(p(.147,.404,.121),.247,.344,.108,-.22);
    line(p(-.09,.82,.064),p(.07,.75,.119),.071,patina,.032);
    contact(0,0,3.33,2.2,1.4);contact(0,0,1.71,1.94,2.95);
    contact(0,0,5.18,3.22,.24);contact(0,0,4.5,2.88,.49);contact(0,0,3.88,2.55,.72);break;
  }
  case 'concourse-grant':{
    step(-.14,2.74,.36,2.74,gray);step(.22,2.14,.161,2.14,limestone);
    course(0,0,.381,.645,2.14,2.14,1.6,1.6,gray);
    step(.645,1.65,.103,1.65,limestone);
    for(const s of pair)for(let j=-1;j<=1;j++){
      bead(j*.47,.926,s*.49,.204,shadow);
      if(!j)bead(.49*s,.926,0,.204,shadow);
    }
    step(1.099,1.431,.115,1.431,gray);
    course(0,0,1.214,3.07,1.088,1.088,.816,.816,0xaaa9a2);
    step(3.07,1.091,.145,1.091,gray);step(3.215,1.013,.109,1.013,limestone);
    tablet(2.067,.5,.516,.628);
    bust(0,3.324,0,.761,'beard');
    for(const s of pair)block(s*.269,3.577,.045,.121,.032,.188,highlight,0,-.15*s);
    contact(0,0,2.74,2.74,.22);contact(0,0,1.67,1.67,.77);contact(0,0,1.09,1.09,3.325);
    break;
  }
  case 'concourse-verdi':{
    step(-.14,4.547,.38,3.556,gray);
    course(0,-.14,.24,.61,4.53,3.23,3.932,2.86,limestone);
    step(.61,3.955,.158,2.884,gray,0,-.14);
    course(0,-.573,.768,1.152,2.99,1.886,2.33,1.68,gray);
    profile([[1.14,1.15,.87,0,-.59],[1.434,.947,.826,0,-.59],[3.401,.76,.689,0,-.59],[3.511,.87,.76,0,-.59]],gray,20);
    disk(0,-.59,3.51,.426,.845,cast,.91,24);
    collar(0,-.59,3.522,.843,.044,patina);collar(0,-.59,3.923,.909,.041,highlight);
    circle(4,a=>{
      frame(.876*sin(a)*cos(yaw)-.59*sin(yaw)+.876*cos(a)*sin(yaw),
        -.876*sin(a)*sin(yaw)-.59*cos(yaw)+.876*cos(a)*cos(yaw),yaw+a);
      head(0,3.71,0,.177,highlight,'bare');
    });
    frame(0,0,yaw);
    disk(0,-.59,3.96,.155,1.03,limestone,.915,24);
    bust(0,4.115,-.592,2.129,'beard');
    standing(-.296,.752,.661,2.49,{dress:true,coat:.024,lean:-.05,turn:.024,hair:'long',ink:patina,
      arms:[[[-.23,.734,.011],[-.311,1.13,-.042]],[[.215,.791,.07],[.414,.909,.079]]]});
    line([-1.009,.882,.451],[-1.143,3.9,.646],.041,cast);
    grid(7,5,(u,v)=>[-1.117+.652*u,3.882-.89*v-.21*u,.596+.106*sin(u*7+v)],patina);
    hoop(.87,3.24,.897,.24,.047,highlight,.33,.08,21);
    for(const s of pair){
      const x=1.018*s;
      oval(x,1.166,.964,.238,.311,.176,cast,-.28*s,0,8);
      head(x-s*.12,1.567,1,.16,cast,'short');
      for(const t of pair){
        limb([x+.112*t,1.313,1.007],[x+.152*t,1.537,1.093],[x+.116*t-s*.18,1.75,1.01],.076,patina);
        line([x+.084*t,.965,.98],[x+.14*t,.824,1.25],.095,cast,.065);
      }
    }
    contact(0,0,4.55,3.55,.25);contact(0,-.14,3.98,2.89,.77);post(0,-.59,1.031,4.1);contact(0,.842,2.39,.718,1.69);break;
  }
  case 'concourse-beethoven':{
    step(-.121,2.693,.324,2.693,gray);
    step(.203,2.387,.255,2.387,limestone);
    step(.458,1.99,.437,2.014,gray);
    course(0,-.21,.895,1.104,1.749,1.49,1.361,1.256,limestone);
    course(0,-.21,1.104,3.621,1.36,1.242,1.077,1.04,gray);
    course(0,-.21,3.621,3.817,1.093,1.044,1.597,1.454,limestone);
    step(3.817,1.614,.141,1.457,gray,0,-.21);
    bust(0,3.957,-.21,1.414,'curls');
    standing(-.257,.875,.743,1.556,{dress:true,coat:.024,hair:'long',lean:.056,bow:.195,
      arms:[[[-.147,.551,.045],[.065,.531,.151]],[[.189,.712,.07],[.241,.67,.086]]]});
    cord([[.082,1.107,.949],[.179,1.483,.966],[.46,1.951,.937],[.69,2.19,.951],[.72,2.321,.958]],.037,highlight);
    line([.075,1.107,.949],[.071,2.086,.945],.047,cast,.032);
    cord([[.071,2.086,.945],[.242,2.012,.943],[.523,2.11,.934],[.699,2.31,.963]],.041,patina);
    for(let j=1;j<10;j++)line([.078+.051*j,1.124+.097*j,.948],[.078+.051*j,2.008+.018*j,.95],.006,highlight);
    contact(0,0,2.69,2.69,.21);contact(0,0,2.03,2.03,.9);contact(0,0,1.371,1.89,3.96);break;
  }
  case 'concourse-cider':{
    profile([[-.18,.992,.876],[.18,.992,.876],[.582,.824,.722],[.711,.981,.861]],gray,18);
    const p=standing(-.369,.715,-.007,2.27,{coat:.48,lean:.128,advance:.109,feet:.105,turn:.098,hair:'curls',bow:.44,
      arms:[[[-.214,.661,.083],[-.031,.735,.213]],[[.243,.736,.086],[.14,.786,.209]]]});
    // Staves of the crusher and the threaded spindle.
    const x=.387,b=.39;
    disk(x,b,.703,.824,.362,cast,.376,14);
    circle(14,t=>block(x+.355*sin(t),1.122,b+.355*cos(t),.154,.771,.049,patina,t));
    for(let i=0;i<3;i++)collar(x,b,.777+.348*i,.377,.034,shadow);
    disk(x,b,1.539,.909,.056,shadow,.066,10);
    for(let i=0;i<9;i++)collar(x,b,1.618+.076*i,.073,.019,highlight);
    for(const s of pair)line([x+.363*s,.723,b],[x+.363*s,2.028,b],.05,cast);
    line([x-.38,2.031,b],[x+.38,2.031,b],.073,cast);
    line([-.709,2.278,.719],[.776,2.464,.296],.053,patina);
    oval(-.418,1.029,.631,.138,.241,.139,cast,-.44,0,9);
    head(-.269,1.21,.667,.115,cast,'short',.31);
    for(const s of pair)limb([-.45,.921,.651],[-.232,.98,.672+.097*s],[-.36,.771,.79+.066*s],.075,cast);
    for(let j=0;j<5;j++)bead(-.187-j*.12,.768,.326+.074*sin(j*2),.064,patina);
    post(0,0,.936,.712);contact(0,0,1.53,1.31,2.38);break;
  }
  case 'concourse-pioneer':{
    step(-.16,2.31,.396,1.981,gray);
    course(0,0,.235,.841,2.16,1.88,1.938,1.621,0x968773);
    step(.841,2.17,.098,1.791,cast);
    standing(0,.94,-.149,3.604,{coat:.03,dress:true,bow:.153,hair:'long',ink:patina,
      arms:[[[-.196,.631,-.017],[-.216,.478,.093]],[[.213,.654,.019],[.235,.52,.11]]]});
    for(const s of pair){
      const x=s*.476;
      oval(x,1.506,.499,.256,.416,.218,cast,s*.32,0,10);
      head(x-s*.138,2.027,.509,.198,patina,'curls',-.207);
      for(const t of pair){
        limb([x+.122*t,1.379,.541],[x+.159*t,1.229,.785],[x+.143*t,1,.843],.092,patina);
        limb([x+.181*t,1.681,.516],[x+.263*t,1.699,.663],[x+.125*t-s*.165,1.928,.707],.093,cast);
      }
    }
    contact(0,0,2.27,1.93,.94);post(0,0,.912,3.91);break;
  }
  case 'concourse-vase':{
    disk(0,0,-.162,.307,.915,gray,.914);
    disk(0,0,.145,.712,.837,limestone,.832);
    disk(0,0,.857,.209,.85,gray,.914);
    const profileR=[[1.066,.671],[1.194,.674],[1.257,.572],[1.411,.47],[1.682,.368],[1.854,.437],[2.01,.652],[2.253,.806],[2.657,.88],[3.369,.793],[3.79,.634],[4.004,.491],[4.16,.49],[4.543,.697],[4.647,.74],[4.72,.743],[4.718,.687],[4.536,.632],[4.212,.435],[3.93,.402],[3.45,.643],[3.02,.698]];
    profile(profileR.map(([h,r])=>[h,r,r]),cast,24);
    for(const [h,r] of [[1.12,.652],[1.392,.49],[1.721,.387],[2.078,.708],[4.095,.499],[4.597,.698]])collar(0,0,h,r,.044,highlight);
    circle(8,(a,j)=>{
      const points=[];
      for(let i=0;i<11;i++){
        const [h,r]=profileR[3+i],t=a+.38*sin(3*h+a*5);
        points.push([(r+.029)*sin(t),h,(r+.029)*cos(t)]);
      }
      tube(points,.029,patina,false,4,14);
      const [x,y,z]=points[j%4+4];
      for(let k=0;k<6;k++)chip(x+.065*sin(k*2+a),y-.051*k,z+.066*cos(k*2+a),.065,.067,.065,highlight);
      // A relief figure on every other vine, its limbs circling the bowl.
      if(j%2)return;
      frame(sin(yaw+a)*.806,cos(yaw+a)*.806,yaw+a);
      head(.046,3.612,.013,.119,patina,'curls');
      oval(0,3.283,0,.162,.277,.067,patina,.33,0,8);
      for(const s of pair){
        line([.089*s,3.419,0],[.271*s,3.343+s*.129,-.027],.05,patina,.037);
        line([-.064+.068*s,3.112,0],[.115*s,2.88,.05],.081,patina,.05);
      }
      frame(0,0,yaw);
    });
    post(0,0,.914,4.71);break;
  }
  case 'concourse-lion':{
    profile([[-.14,.952,1.104],[.298,.932,1.09],[.481,.837,.996],[.612,.705,.937]],0x938878,9);
    oval(.027,.88,-.039,.387,.308,.713,cast,0,-.097);
    for(const s of pair){
      oval(.283*s,.782,-.477,.187,.224,.324,patina,0,0,9);
      line([.23*s,.811,.326],[.352*s,.65,.858],.132,cast,.094);
      oval(.343*s,.651,.899,.112,.082,.164,patina,0,0,9);
    }
    cord([[.07,.753,-.756],[.376,.633,-.831],[.541,.586,-.53],[.478,.651,-.212]],.042,patina);
    oval(0,1.114,.416,.366,.386,.389,shadow);
    circle(13,t=>oval(.293*cos(t),1.125+.294*sin(t),.494,.087,.172,.213,cast,t+.97,0,7));
    oval(.012,1.244,.683,.227,.218,.208,patina);
    for(const s of pair){
      oval(.209*s,1.39,.571,.064,.083,.061,cast,0,0,7);
      oval(.105*s,1.272,.85,.048,.024,.031,shadow,0,0,6);
      oval(.076*s,1.137,.882,.092,.071,.091,highlight,0,0,8);
    }
    oval(0,1.196,.942,.084,.048,.056,shadow,0,0,7);
    contact(0,0,1.75,2.08,.62);post(0,.118,.579,1.23);break;
  }
  case 'concourse-sphinxes':{
    // Two georeferenced plinths. The upper level of each sphinx rests
    // independently on its own end of the sloped museum walk.
    for(const [a,b] of [[0,0],[8.42,-7.26]]){
      frame(a,b,yaw);
      const h=grade(0,0),c=0xb7aa93;
      step(h-.155,1.524,.428,3.658,gray);
      step(h+.273,1.316,.497,3.425,c);
      step(h+.77,1.478,.157,3.554,limestone);
      profile([[h+.927,.406,1.452],[h+1.217,.396,1.354],[h+1.439,.34,.827,0,-.404],[h+1.541,.259,.631,0,-.442]],limestone,15);
      oval(0,h+1.442,.593,.366,.423,.458,limestone,0,0,13);
      for(const s of pair){
        oval(.247*s,h+1.095,.985,.159,.154,.551,limestone,0,0,10);
        oval(.262*s,h+1.204,-.973,.177,.265,.405,limestone,0,0,10);
        for(let j=-1;j<=1;j++)oval(.246*s+.069*j,h+1.03,1.447,.052,.098,.071,c,0,0,6);
        block(.244*s,h+1.907,.583,.213,.663,.357,c,0,.309*s,-.059);
      }
      profile([[h+1.581,.288,.304,0,.523],[h+2.04,.386,.328,0,.548],[h+2.298,.298,.309,0,.552],[h+2.401,.165,.185,0,.556]],limestone,12);
      oval(0,h+2.029,.788,.221,.265,.163,limestone,0,0,11);
      for(const s of pair)oval(.089*s,h+2.047,.94,.056,.011,.016,0x726655,.06*s,0,7);
      line([0,h+2.091,.94],[0,h+1.991,1.01],.018,c,.035);
      line([-.079,h+1.918,.948],[.076,h+1.918,.948],.012,0x937558);
      contact(0,0,1.52,3.65,h+.933);contact(0,.112,.809,2.778,h+1.588);
    }
    break;
  }
  case 'concourse-pin':{
    const blue=0x215ac0,lip=0x5395df,silver=0xbccad4;
    // The point rises loose, the opposite side folds into the enamel shield.
    // 3DEP returns reach 6.58 m over the clasp. The free branch
    // sweeps northwest over the path. Refit the pin in that vertical plane.
    const curve=[[-.22,.18,-.06],[-.29,1.363,-.053],[-.476,1.96,-.048],[-.413,4.61,-.046]];
    for(let j=0;j<=29;j++){
      const t=PI-j/29*PI*2.55;
      curve.push([.161+.567*cos(t),5.939+.567*sin(t),-.094+j*.0068]);
    }
    curve.push([1.067,6.32,.11],[1.943,6.023,.111],[4.208,5.282,.097],[5.146,4.936,.093]);
    tube(curve,.084,silver,false,9,74);
    line([5.146,4.936,.093],[6.007,4.635,.081],.085,silver,.002);
    const lipPoints=[[-3.212,0],[-3.19,1.033],[-2.996,1.534],[-2.43,1.747],[-1.953,1.604],[-1.702,.987],[-1.556,.528],[-1.712,.409],[-2.319,.899],[-2.301,0]];
    for(const s of pair){
      const sh=new T.Shape(lipPoints.map(([u,v])=>new T.Vector2(u,v)));
      const solid=new T.ExtrudeGeometry(sh,{depth:.074,bevelEnabled:true,bevelSegments:1,bevelSize:.034,bevelThickness:.028});
      const points=solid.getAttribute('position');
      for(let j=0;j<points.count;j+=3)face([0,1,2].map(k=>[(points.getX(j+k)+2.62)*.82,points.getY(j+k),s*(.1+points.getZ(j+k))]),blue);
      solid.dispose();
      line([-.462,.041,s*.172],[-.438,.998,s*.172],.024,lip);
    }
    step(-.112,.779,.169,.443,blue,-.079);
    contact(.04,.01,1.08,.443,1.52);post(-.403,-.046,.116,5.95,1.35);
    break;
  }
  case 'concourse-drawn':{
    // Each slab is split all the way through. The fracture line follows
    // the axis of the mapped artwork and conforms to the local paving.
    const dx=i=>.37*sin(i*.383)+.078*cos(2.6*i)+.112*cos(.92*i);
    for(let i=0;i<52;i++){
      const v=i*.621-16.146,r=v+.621;
      const u=dx(i),w=dx(i+1);
      const a=grade(u,v)+.043,b=grade(w,r)+.043;
      face([[u-.04,a,v],[u+.04,a,v],[w+.04,b,r],[w-.04,b,r]],deep);
    }
    for(let j=0;j<8;j++){
      const k=[3,9,15,21,27,32,38,47][j],b=k*.621-16.146;
      for(const s of pair){
        const w=1.01+.51*(1+sin(j*2.44+s)),v=dx(k);
        const y=grade(v,b),h=y+.416+.119*cos(j*2);
        const u=v+s*.037;
        const top=[[u,h,b-.466],[u+.068*s,h,b],[u-.032*s,h,b+.436],[u+w*s*.862,h,b+.512],[u+w*s,h,b+.126],[u+w*.924*s,h,b-.487]];
        const bottom=top.map(([x,,z])=>[x,y-.184,z]);
        for(let i=0;i<6;i++){
          const n=(i+1)%6;
          face([bottom[i],bottom[n],top[n],top[i]],i<2?0x826954:0xc8ad8d);
        }
        face(top,0xe1c8a5);contact(u+w*.483*s,b,w*.928,.878,h);
      }
    }
    break;
  }
  case 'concourse-gems':{
    // Open radial section, with a gap in the berm for the entrance and
    // a second, smaller opening in the ceiling to see the sky.
    const section=[[5.94,-.51],[5.82,.19],[5.24,1.33],[4.26,2.49],[3.29,3.12],[2,3.313],[1.54,3.35],[1.52,3.21],[2.36,3.081],[2.949,2.669],[3.29,2.158],[3.29,-.11]];
    const ramp=(j,i)=>{
      const [r,h]=section[i],t=.205+j*(tau-.41)/48;
      return [r*sin(t),h,r*cos(t)];
    };
    for(let i=0;i<11;i++)for(let j=0;j<48;j++){
      const color=i<5?[0x597851,0x7d9b5e,0x8aa967,0x96b573,0xabc17d][i]:i===5?0xcbbfb2:cream;
      face([ramp(j,i),ramp(j+1,i),ramp(j+1,i+1),ramp(j,i+1)],color);
    }
    for(const j of [0,48])face(section.map((r,i)=>ramp(j,i)),0xaba496);
    for(let i=3;i<10;i++){
      const a=ramp(0,i),b=ramp(48,i),c=ramp(48,i+1),d=ramp(0,i+1);
      face([a,b,c,d],i<5?0x899e65:cream);
    }
    // Lintel and plaster soffit over the grass-lined entry.
    face([ramp(48,10),ramp(0,10),ramp(0,3),ramp(48,3)],0xbbb6a7);
    for(let j=0;j<22;j++){
      const t=.306+j*((tau-.612)/21);
      contact(4.512*sin(t),4.512*cos(t),1.29,2.38,2.69,t);
      block(2.946*sin(t),.21,2.946*cos(t),.799,.424,.594,limestone,t);
    }
    disk(0,0,-.116,.136,3.326,0xd3cbbc);
    break;
  }
  default:return;
  }
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geometry.setIndex(indices);geometry.computeVertexNormals();
  const metal=id==='concourse-pin'||id==='concourse-vase';
  const material=new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:metal?.37:.69,metalness:metal?.52:.12});
  const mesh=new T.Mesh(geometry,material);
  mesh.name=work.name;mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
