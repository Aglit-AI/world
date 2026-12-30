// Golden Gate Park. Local +z faces the viewer. SFAC dimensions in metres.
// Each installation is baked once in its street block, including cast relief.
import * as T from 'three';
import {sculpture,reliefFinish} from './artGeometry.js';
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
    // Mora, 1916. SFAC 1916.1.a-c. The viewer approaches from behind
    // the two figures. Their ledge is part of the chert, not a separate base.
    const metal=0x574f44,fold=0x393b37,pale=0x837660,rim=0x978364,black=0x2b2c29,
      dark=0x464641,armor=0x635d50,seal=0x475753;
    const rock=[0x886651,0xa58169,0x96715a,0xad8a6d,0x9b7860,0x735646,0xab8977,0x91705d];
    const ledge=1.085, seat=3.3528;
    // Broken, inclined beds of chert. Individual stones are truncated at
    // their support planes so that the feet and the portrait sit flush.
    function crag(a,b,w,d,lo,hi,lean,drift,seed,flat=false){
      const rows=[0,.2,.73,1].map((u,j)=>Array.from({length:9},(_,i)=>{
        const t=i*tau/9,cut=.83+.114*sin(i*16+seed+j*.77),k=[.91,1.02,1,.77][j]*cut;
        const h=j===0||flat&&j===3?u:u-.076*cos(i*12+seed)-.052*sin(t);
        return [a+u*lean+w*k*sin(t),Math.min(hi,lo+(hi-lo)*h),b+u*drift+d*k*cos(t)];
      }));
      for(let j=0;j<3;j++)for(let i=0;i<9;i++){
        const k=(i+1)%9,p=rows[j],q=rows[j+1],ink=rock[(seed+i*3+j)%8];
        face([p[i],p[k],q[k]],ink);
        face([p[i],q[k],q[i]],(i+seed)%3?ink:rock[(i+j+seed)%8]);
      }
      face(rows[3],rock[(seed+3)%8]);
      face(rows[0].slice().reverse(),rock[5]);
    }
    const plan=[[-1.905,-.24],[-1.39,-1.068],[-.32,-1.6764],[.82,-1.375],[1.56,-.91],
      [1.905,-.135],[1.666,.617],[1.174,1.297],[.412,1.6764],[-.61,1.594],[-1.35,1.09],[-1.796,.39]];
    const floor=plan.map(([a,b])=>[a,-.16,b]),ridge=plan.map(([a,b],i)=>[a*.85,.64+.18*cos(i*2.5),b*.88]);
    for(let j=0;j<plan.length;j++){
      const k=(j+1)%plan.length;
      face([floor[k],floor[j],ridge[j],ridge[k]],rock[(j+4)%8]);
    }
    face(ridge.slice().reverse(),rock[1]);
    crag(-1.193,.443,.616,.824,-.124,.906,.119,-.058,3);
    crag(-.994,1.108,.554,.489,-.087,.866,.046,-.103,6);
    crag(-.278,1.076,.714,.611,-.124,ledge,-.018,-.058,11,true);
    crag(.618,1.021,.61,.559,-.09,.91,-.044,.056,7);
    crag(1.313,.313,.53,.754,-.12,.837,-.067,-.064,5);
    crag(1.021,-.48,.659,.731,.182,1.668,-.447,-.185,1);
    crag(-.145,-.907,.901,.761,.205,1.985,.069,.398,9);
    crag(-.998,-.527,.702,.826,.141,1.609,.271,.14,2);
    crag(-.071,-.031,1.13,1.022,.354,1.948,.074,-.4,4);
    crag(-.588,-.135,.52,.665,.505,1.707,.124,-.138,12);
    crag(.198,.233,.795,.255,.51,1.085,-.014,-.089,17,true);
    // The exposed, flat ledge projects toward the path.
    const lip=[[-.855,.394],[-.723,1.119],[-.427,1.509],[.13,1.537],[.606,1.481],
      [.941,1.228],[.895,.728],[.74,.419],[.396,.276],[-.512,.317]];
    const cap=lip.map(([a,b])=>[a,ledge,b]);
    for(let i=0;i<cap.length;i++){
      const j=(i+1)%cap.length,p=cap[i],q=cap[j];
      const lower=([a,,b])=>[a*.845,.848+.043*sin(a*11+b),b*.903];
      face([lower(p),lower(q),q,p],rock[(i+4)%8]);
      face([p,q,[.123,ledge,.977]],rock[1+i%3]);
    }
    // Squared, fractured upper stone with a sloping shoulder and short
    // projecting shelf. The bronze scroll occupies its front face.
    const ends=[[-1,.71],[-.73,1],[.2,1],[.909,.958],[1,.38],[.778,-.931],[-.43,-1],[-.963,-.77]];
    const upright=[[1.12,.741,.632,-.42],[1.593,.578,.585,-.417],[2.152,.458,.486,-.431],
      [2.699,.438,.431,-.417],[2.997,.381,.383,-.416],[3.193,.33,.326,-.423],[seat,.327,.289,-.436]]
      .map(([y,w,d,b],j)=>ends.map(([x,z],i)=>[x*w+.021*sin(i+j*2),y+(j===6?0:.055*cos(i*5+j)),b+z*d]));
    for(let j=1;j<upright.length;j++)for(let i=0;i<8;i++){
      const p=upright[j-1],q=upright[j],k=(i+1)%8;
      face([p[i],p[k],q[k]],rock[(i+2*j+1)%5]);
      face([p[i],q[k],q[i]],rock[(i+j+3)%5]);
    }
    face(upright[6],rock[3]);
    crag(-.398,-.133,.185,.255,1.339,2.603,.082,-.092,2);
    crag(.317,-.276,.265,.296,1.217,2.31,.037,-.055,4);
    crag(.076,.068,.595,.444,1.172,1.713,.022,-.146,10);
    for(const [a,y,b,len] of [[-.25,2.152,.057,.157],[.11,2.755,.015,.166],[-.273,3.05,-.052,.137],
      [-.062,2.411,.024,.216],[.217,2.046,.076,.109]]){
      face([[a,y,b],[a+len,y+.094,b-.01],[a+.057,y+.011,b-.009]],rock[5]);
    }
    // Folded ends and lower point of the little name scroll.
    block(.710,.445,1.516,.214,.128,.014,seal,.5544,0,-.0152);
    block(.702,.445,1.503,.231,.144,.025,fold,.5544,0,-.0152);
    const scroll=[[-.211,2.998,.011],[-.205,2.922,.011],[0,2.747,.011],[.205,2.922,.011],[.211,2.998,.011]];
    face(scroll,armor);
    for(const s of pair){
      line([s*.211,2.921,.011],[s*.211,2.999,.011],.0176,pale);
      line([s*.21,2.921,.013],[0,2.747,.013],.008,metal);
      block(s*.193,2.918,-.031,.025,.116,.101,fold);
    }
    chip(0,2.758,.019,.036,.013,.008,pale);
    // Smooth tapered sections for cast metal. Rows give y, x, z and radii.
    function castSkin(rows,c,n=12){
      grid(n,rows.length-1,(u,v)=>{
        const [h,x,z,w,d]=rows[Math.round(v*(rows.length-1))];
        return [x+w*sin(tau*u),h,z+d*cos(tau*u)];
      },c);
    }
    // Collar assembled from two tiers of fluted tubular pleats. A dark
    // aperture runs inside each fold. The collar lifts behind the ears.
    const zc=-.412;
    block(0,seat+.031,zc,.372,.062,.232,dark);
    castSkin([[seat+.031,0,zc,.176,.112],[3.478,0,zc,.208,.139],[3.594,0,zc-.017,.179,.108],
      [3.676,0,zc,.088,.079]],metal);
    for(let row=0;row<2;row++)circle(16,t=>{
      const a=sin(t),b=cos(t),h=3.503+.047*row-.071*b,r=.208-.012*row;
      line([.116*a,h+.018,zc+.116*b],[r*a,h,zc+r*b],.018,row?armor:metal,.031);
      chip(r*a,h,zc+r*b,.023,.019,.023,black);
    });
    // Receding hairline, hooded eyes, hooked bridge and parted moustache.
    castSkin([[3.539,0,zc+.075,.045,.058],[3.61,0,zc+.065,.092,.083],
      [3.694,0,zc+.036,.122,.103],[3.736,0,zc+.019,.126,.117],[3.788,0,zc+.012,.12,.118],
      [3.812,0,zc,.132,.128],[3.89,0,zc-.014,.128,.12],[3.938,0,zc-.026,.094,.089],
      [3.9624,0,zc-.034,.028,.032],[3.9624,0,zc-.034,0,0]],armor,16);
    castSkin([[3.474,0,zc+.183,.012,.017],[3.519,0,zc+.159,.056,.046],
      [3.59,0,zc+.139,.077,.05],[3.659,0,zc+.097,.084,.047]],dark,10);
    for(const s of pair){
      oval(.119*s,3.758,zc-.026,.026,.056,.039,metal,.1*s,0,7);
      oval(.053*s,3.739,zc+.121,.032,.012,.018,black,.16*s,0,7);
      line([.014*s,3.764,zc+.137],[.096*s,3.786,zc+.092],.018,metal,.01);
      line([.012*s,3.633,zc+.172],[.085*s,3.606,zc+.128],.019,fold,.008);
      line([.01*s,3.654,zc+.153],[.038*s,3.653,zc+.152],.016,metal,.012);
      for(let k=0;k<4;k++)line([.014*k*s,3.57,zc+.173],[.009*k*s,3.487+.012*k,zc+.194],.009,metal,.004);
    }
    line([0,3.78,zc+.118],[0,3.654,zc+.177],.013,armor,.022);
    for(let i=-5;i<=5;i++){
      const t=.36*i;
      chip(.126*sin(t),3.836-.026*cos(t),zc-.117*cos(t)-.017,.035,.07,.029,fold);
    }
    const p=(x,y,z)=>[x,ledge+y,z];
    const form=(rows,ink,n=10)=>castSkin(rows.map(([h,...q])=>[ledge+h,...q]),ink,n);
    const limbCast=(a,b,r,c,e=r)=>line(p(...a),p(...b),r,c,e);
    const roundCast=(a,h,b,w,d,l,col,t=0)=>oval(a,ledge+h,b,w,d,l,col,0,t,8);
    // Sancho, kneeling on both knees. Undersides of the boots and the
    // diagonally slung horn are visible from the path.
    for(const s of pair){
      const a=-.225+s*.097;
      limbCast([a,.414,.954],[a,.101,.76],.109,metal,.087);
      roundCast(a,.094,.769,.091,.095,.115,metal);
      limbCast([a,.093,.773],[a-.037,.077,1.252],.083,armor,.063);
      limbCast([a-.019,.082,1.07],[a-.041,.084,1.295],.088,dark,.071);
      roundCast(a-.041,.13,1.282,.069,.135,.083,metal,.073);
      roundCast(a-.041,.122,1.346,.064,.128,.032,pale,.073);
      limbCast([a-.077,.208,1.37],[a-.01,.208,1.37],.024,metal);
    }
    form([[.243,-.23,.95,.166,.15],[.315,-.225,.966,.191,.162],[.431,-.24,.976,.196,.177],
      [.539,-.241,.967,.191,.181],[.616,-.254,.961,.19,.165],[.727,-.253,.944,.198,.131],
      [.784,-.245,.941,.117,.105],[.823,-.246,.935,.079,.069]],metal,14);
    form([[.319,-.222,.958,.201,.181],[.341,-.222,.956,.217,.194],[.444,-.232,.97,.184,.164],
      [.469,-.236,.967,.206,.195],[.505,-.237,.963,.201,.189]],dark);
    for(let i=-2;i<=2;i++){
      const t=.581*i;
      limbCast([-.231+.176*sin(t),.452,.97+.167*cos(t)],[-.222+.207*sin(t),.337,.958+.183*cos(t)],.011,armor,.023);
    }
    limbCast([-.441,.704,.944],[-.536,.522,.851],.079,metal,.062);
    limbCast([-.5444,.524,.851],[-.4954,.436,.66],.058,dark,.035);
    roundCast(-.494,.43,.653,.04,.054,.054,metal);
    limbCast([-.5,.516,.699],[-.303,.618,1.116],.017,pale);
    limbCast([-.098,.525,1.134],[-.359,.761,1.034],.06,armor,.025);
    limbCast([-.145,.57,1.121],[-.082,.515,1.14],.056,metal,.076);
    limbCast([-.409,.612,1.072],[-.473,.044,1.081],.022,fold,.031);
    for(let i=0;i<4;i++)limbCast([-.417,.589-i*.023,1.072],[-.421,.581-i*.023,1.072],.028,pale);
    // The knight's left greave runs back to a raised heel. His other
    // shoe plants on the ledge, under his bent right knee and gauntlet.
    limbCast([.129,.477,1.003],[.079,.097,.944],.103,metal,.084);
    limbCast([.079,.09,.945],[.033,.082,1.462],.083,metal,.049);
    roundCast(.074,.092,.946,.087,.092,.099,metal);
    limbCast([.053,.079,1.18],[.028,.084,1.462],.076,armor,.054);
    roundCast(.03,.141,1.518,.062,.147,.067,metal,.13);
    roundCast(.03,.1358,1.573,.056,.143,.031,pale,.12);
    limbCast([.008,.209,1.605],[.056,.209,1.605],.024,metal);
    limbCast([.247,.439,.975],[.436,.437,.629],.115,metal,.082);
    roundCast(.432,.446,.637,.085,.081,.088,dark);
    limbCast([.436,.442,.631],[.501,.071,.623],.056,armor,.039);
    limbCast([.44,.373,.638],[.467,.278,.626],.069,rim,.062);
    roundCast(.506,.058,.588,.059,.063,.116,metal);
    limbCast([.503,.06,.593],[.583,.049,.396],.055,armor,.039);
    limbCast([.57796,.05,.41044],[.58896,.04,.36844],.045,dark,.029);
    // Slashed, gathered breeches below the flared edge of the cuirass.
    form([[.309,.162,.999,.119,.098],[.348,.15,.995,.184,.15],[.425,.148,.986,.222,.184],
      [.493,.141,.988,.201,.163],[.545,.142,.976,.14,.126]],fold,13);
    circle(13,(t,i)=>{
      const a=sin(t),b=cos(t);
      limbCast([.151+.151*a,.368,1+.112*b],[.141+.194*a,.434,.988+.152*b],.041,metal,.057);
      limbCast([.141+.194*a,.434,.988+.152*b],[.145+.144*a,.51,.987+.112*b],.056,i%3?armor:metal,.041);
      chip(...p(.141+.232*a,.43,.988+.204*b),.015,.026,.015,pale);
    });
    form([[.479,.15,.99,.207,.166],[.521,.144,.989,.218,.175],[.594,.144,.991,.174,.134],
      [.699,.138,1.008,.172,.131],[.81,.128,1.014,.203,.144],[.893,.119,1.028,.222,.137],
      [.972,.121,1.033,.198,.106],[1.01,.125,1.044,.082,.075],[1.078,.127,1.058,.06,.056]],armor,14);
    form([[.494,.143,.99,.219,.179],[.516,.143,.99,.223,.179],[.532,.143,.99,.214,.172]],pale);
    form([[.56,.143,.991,.189,.157],[.578,.143,.991,.189,.155],[.59,.143,.991,.182,.143]],dark);
    form([[.984,.122,1.04,.122,.104],[1.002,.122,1.04,.113,.091],[1.027,.122,1.047,.083,.079]],metal);
    for(const s of pair){
      roundCast(.124+.19*s,.895,1.026,.095,.113,.122,metal,.29);
      tube([p(.113+.205*s,.798,1.086),p(.118+.126*s,.821,1.142),p(.118+.103*s,.887,1.151),
        p(.124+.141*s,.972,1.109)],.009,pale,false,5,9);
      for(let k=0;k<3;k++)chip(...p(.127+.15*s,.887+.026*k,1.135),.009,.009,.01,rim);
    }
    limbCast([.138,.595,1.127],[.12,.9,1.162],.008,metal,.01);
    // Left arm laid across Sancho's shoulder. His outer hand rests above
    // the upturned knee. Each overlapping arm plate has a rolled edge.
    limbCast([-.053,.891,1.025],[-.12,.661,1.126],.084,metal,.067);
    roundCast(-.119,.656,1.125,.077,.071,.069,armor);
    limbCast([-.12,.656,1.126],[-.336,.773,1.031],.058,armor,.044);
    limbCast([-.336,.773,1.031],[-.391,.739,.954],.051,metal,.036);
    for(let i=0;i<4;i++)limbCast([-.381+i*.014,.763,1.013],[-.398+i*.013,.74,.945],.008,rim);
    limbCast([.298,.894,1.01],[.372,.705,.989],.077,metal,.056);
    roundCast(.371,.7,.989,.067,.072,.071,armor);
    limbCast([.37,.707,1],[.429,.521,.701],.068,armor,.042);
    roundCast(.433,.513,.675,.058,.038,.073,metal);
    for(let i=0;i<4;i++)limbCast([.413+i*.016,.514,.662],[.421+i*.016,.481,.597],.009,pale);
    for(let i=0;i<3;i++){
      limbCast([.318+i*.018,.843-i*.045,1.008],[.336+i*.018,.8-i*.045,1.003],.081-i*.006,armor,.079-i*.005);
      limbCast([.332+i*.018,.81-i*.045,1.003],[.337+i*.018,.798-i*.045,1.002],.083-i*.005,pale);
    }
    // Both faces look inward and upward. The knight's head tilts farther
    // back, exposing the corded neck and the tip of his pointed beard.
    function traveler(x,y,z,r,turn,tilt,knight){
      function at(a,b,d){
        const f=cos(tilt)*d-sin(tilt)*b;
        return p(x+r*(a*cos(turn)+f*sin(turn)),y+r*(b*cos(tilt)+d*sin(tilt)),z+r*(a*sin(turn)-f*cos(turn)));
      }
      const base=at(0,-.59,-.09);
      line(p(x,y-.19,z-.055),base,.064,metal,.056);
      oval(...at(0,0,0),r*.847,r*1.015,r*.985,armor,0,tilt,10);
      oval(...at(0,-.475,.32),r*.731,r*.571,r*.613,metal,0,tilt,9);
      for(const s of pair){
        oval(...at(.79*s,-.068,.04),.022,.03,.025,pale,0,tilt,6);
        line(at(.074*s,.188,.868),at(.641*s,.161,.586),.011,metal,.007);
        line(at(.17*s,.064,.892),at(.465*s,.067,.78),.007,black);
        if(knight)line(at(0,-.426,1.025),at(.69*s,-.247,.725),.014,dark,.004);
      }
      line(at(0,.133,.836),at(0,-.308,1.216),.011,armor,.016);
      line(at(-.31,-.506,.942),at(.31,-.506,.942),.005,black);
      if(knight)line(at(0,-.71,.816),at(0,-1.393,1.052),.048,dark,.006);
      circle(12,(t,i)=>{
        if(knight&&cos(t)>.39)return;
        const h=(knight?.062:.463)+.079*cos(t*5);
        chip(...at(.757*sin(t),h,.787*cos(t)),.029,.043,.035,i%3?dark:metal);
      });
      if(!knight)oval(...at(0,.438,-.078),r*.872,r*.724,r*.921,dark,0,tilt,9);
    }
    traveler(-.249,.882,.946,.113,.163,.566,false);
    traveler(.129,1.178,1.079,.116,-.145,.72,true);
    // Shared rock support, low front ledge, upper spine and unified group.
    post(0,0,1.612,.845);
    contact(0,.916,1.682,1.223,ledge);
    post(.012,-.335,.975,1.643);
    contact(0,-.424,.971,.993,seat,0,1.607);
    contact(0,.978,1.156,.912,ledge+.968,0,ledge);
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
    // SFAC 1919.1. Measured granite and cast heights, 43 + 92 inches.
    // Front and side views at the Academy of Sciences, not the DC plinth.
    const bronze=0x565852,ridge=0x696c65,fold=0x3f4543,dusk=0x343834,
      wear=0x81857a,faceTone=0x686960,stone=0xcecdc6;
    const foot=Math.min(-.12,...pair.flatMap(s=>pair.map(t=>grade(s*.425,t*.47)-.05)));
    course(0,0,foot,.102,.8509,.9398,.8509,.9398,0xbebdb7);
    course(0,0,.102,.133,.8509,.9398,.791,.875,0xdad9d2);
    course(0,0,.133,1.015,.791,.875,.791,.875,stone);
    course(0,0,1.015,1.035,.791,.875,.748,.823,0xdeddd8);
    course(0,0,1.035,1.0922,.748,.823,.748,.823,stone);
    // Dark strokes on the stone face. No per-instance text texture.
    // Row-major 3 by 5 grid with the top-left at 0.
    const paths={H:'0c 2e 68',R:'c01576 7e',O:'139db51',B:'c01576 67bdc',E:'20ce 68',
      T:'02 1d',M:'c072e',I:'02 1d ce',P:'c01576',A:'c315e 68',S:'2137bdc',
      U:'09db2',X:'0e 2c',C:'2139de',D:'c015bdc',N:'c0e2',L:'0ce',G:'2139db87',
      Y:'072 7d',2:'315ce',0:'139db51',1:'31d ce',8:'31579db73',
      3:'0257bdc',5:'2067bdc','.':'ad',',':'ac'};
    function lettering(text,y,h,w){
      const dx=w/text.length;
      for(let i=0;i<text.length;i++){
        if(!paths[text[i]])continue;
        const point=k=>[dx*(i+.5-text.length/2+(k%3-1)*.32),y+h*(.5-Math.floor(k/3)*.25)];
        for(const path of paths[text[i]].split(' '))for(let t=1;t<path.length;t++){
          const [a,b]=point(parseInt(path[t-1],16)),[c,d]=point(parseInt(path[t],16));
          const f=.057*h/hypot(c-a,d-b),u=(b-d)*f,v=(c-a)*f;
          face([[a-u,b-v,.439],[c-u,d-v,.439],[c+u,d+v,.439],[a+u,b+v,.439]],dusk);
        }
      }
    }
    lettering('ROBERT EMMET',.752,.077,.654);
    lettering('IRISH PATRIOT',.58,.038,.423);
    lettering('EXECUTED IN DUBLIN',.518,.038,.603);
    lettering('SEPT. 20, 1803',.456,.038,.446);
    lettering('AGED 25 YEARS',.394,.038,.426);
    contact(0,0,.8509,.9398,1.0922);
    // The casting includes a rough slab with a raised ridge under the right heel.
    const rim=[[-.3556,-.269],[-.254,-.381],[.26,-.381],[.3556,-.261],
      [.343,.32],[.244,.381],[-.286,.353],[-.3556,.239]];
    function edge(i,y){const [x,z]=rim[i%8];return [x,y,z]}
    for(let i=0;i<8;i++){
      const a=edge(i,1.238+.017*sin(i*4)),b=edge(i+1,1.238+.017*sin((i+1)%8*4));
      face([edge(i,1.0922),a,b,edge(i+1,1.0922)],i%2?fold:bronze);
      face([a,[-.115,1.284,.037],b],bronze);
    }
    contact(0,0,.7112,.762,1.253,0,1.0922);
    // Horizontal sections follow the weight on the straighter right leg.
    function skin(rows,c,n=10){
      grid(n,rows.length-1,(u,v)=>{
        const [y,a,b,w,d,t=0]=rows[Math.round(v*(rows.length-1))],x=w*sin(tau*u),z=d*cos(tau*u);
        return [a+x*cos(t)+z*sin(t),y,b+z*cos(t)-x*sin(t)];
      },c);
    }
    for(const s of pair){
      const a=s<0?-.142:.115,b=s<0?.075:-.104,k=s<0?-.124:.145;
      const toe=s<0?-.15:.78;
      const shoe=(u,v,y,r)=>[a+u*cos(toe)+v*sin(toe),y,b+v*cos(toe)-u*sin(toe),r];
      function boot(y,z,w,d){const [cx,,cz]=shoe(0,z,y);return [y,cx,cz,w,d,toe]}
      skin([boot(1.215,.072,.071,.156),boot(1.272,.077,.083,.169),boot(1.301,.086,.079,.161),
        boot(1.322,.059,.078,.129),boot(1.377,0,.071,.078),boot(1.381,0,.04,.04)],fold,12);
      block(...shoe(0,.123,1.33,.087),.014,.049,ridge,toe,0,.25);
      block(...shoe(0,.124,1.337,.057),.009,.026,dusk,toe,0,.25);
      skin([[1.31,a,b,.059,.063],[1.396,a,b,.052,.064],[1.469,a,b-.006,.047,.059],
        [1.64,k,b-.022,.076,.091],[1.7,k,b-.016,.081,.093],[1.791,k,b+.002,.067,.072],
        [1.86,k,b+.026,.077,.089]],bronze);
      skin([[1.765,k,b,.071,.076],[1.794,k,b,.086,.095],[1.81,k,b,.079,.09],
        [1.837,k,b+.02,.09,.097],[1.876,k,b+.027,.082,.098],
        [1.9,k,b+.025,.092,.103],[1.942,k,b+.017,.083,.089],[2.05,k,b,.104,.116],
        [2.217,s*.109,b*.6,.124,.136],[2.39,s*.103,b*.24,.127,.137],
        [2.501,s*.093,0,.12,.126]],bronze,12);
      for(let j=0;j<3;j++){
        const y=1.817+.043*j;
        line([k-.052,y-.014*s,b+.087],[k+.052,y+.014*s,b+.092],.01,ridge,.004);
      }
      chip(k+s*.086,1.782,b,.016,.026,.021,wear);
    }
    // High waist, two cutaway tails and a narrow fob at his right hip.
    skin([[2.282,0,0,.124,.114],[2.41,-.002,0,.226,.154],[2.5,0,0,.216,.146],
      [2.626,.005,0,.186,.133],[2.646,.005,0,.154,.114]],bronze,14);
    for(const s of pair){
      grid(8,7,(u,v)=>{
        const t=.12+1.54*u-.145*(1-v),w=.236-.042*v;
        return [s*(.023*(1-v)+w*sin(t)),1.847+.752*v+.14*u*(1-v),
          -.065*(1-v)-(.164+.025*(1-v))*cos(t)+.013*cos(18*u)];
      },fold);
      line([s*.027,1.85,-.238],[s*.018,2.585,-.155],.012,bronze,.021);
    }
    line([-.141,2.578,.104],[-.175,2.431,.112],.013,fold,.018);
    chip(-.175,2.433,.12,.031,.027,.013,ridge);
    skin([[2.545,.008,0,.193,.145],[2.571,.008,.002,.203,.152],[2.609,.005,-.003,.196,.149],
      [2.68,.008,-.008,.184,.143],[2.765,.011,-.008,.201,.16],[2.865,.02,.002,.222,.169],
      [2.952,.02,.006,.248,.146],[3.01,.023,-.002,.245,.121],
      [3.061,.021,-.008,.181,.111],[3.093,.021,-.009,.097,.099]],bronze,16);
    for(const s of pair){
      const x=u=>.014+s*u;
      face([[x(.005),2.797,.167],[x(.18),3.016,.094],[x(.101),3.049,.13],
        [x(.143),3.045,.11],[x(.092),3.137,.029],[x(.041),3.062,.128]],ridge);
      line([x(.16),3.012,.108],[x(.017),2.84,.168],.009,fold,.006);
      face([[x(.009),2.996,.172],[x(.068),3.026,.16],[x(.026),2.867,.196]],wear);
      for(let j=0;j<4;j++)chip(x(.065+.006*j),2.665+j*.075,.142+(j<2?0:.017),.012,.012,.009,ridge);
    }
    face([[-.018,2.818,.161],[.139,2.772,.126],[.174,2.575,.096],[.06,2.54,.155]],bronze);
    line([-.012,2.883,.178],[.06,2.54,.155],.006,ridge,.008);
    // His right palm opens to the audience, his left hand hangs by his thigh.
    for(const s of pair){
      const a=s<0?-.32:.348,b=s<0?.112:-.022;
      skin([[2.298,a,b,.052,.056],[2.349,a,b,.074,.068],[2.387,a,b,.067,.076],
        [2.483,s<0?-.292:.337,.024,.078,.079],[2.548,s<0?-.27:.329,0,.066,.073],
        [2.585,s<0?-.262:.318,-.011,.081,.079],[2.65,s<0?-.261:.307,-.023,.069,.075],
        [2.703,s<0?-.253:.289,-.027,.08,.091],[2.812,s<0?-.24:.271,-.012,.081,.09],
        [2.948,s<0?-.213:.254,-.004,.082,.089],[2.999,s<0?-.208:.243,-.001,.064,.075],
        [3.034,s<0?-.199:.232,0,.017,.016]],bronze,11);
      line([a-s*.017,2.37,b-.006],[a,2.304,b],.076,fold,.081);
      line([a,2.32,b],[a,2.29,b+.007],.082,ridge,.073);
      const t=s<0?-.27:.323;
      for(let j=0;j<3;j++)line([t-.041,2.54+j*.049,.055-.012*j],[t+.038,2.581+j*.035,.049-.012*j],.012,ridge,.005);
    }
    line([-.318,2.317,.119],[-.35,2.245,.147],.038,faceTone,.042);
    oval(-.378,2.23,.163,.052,.078,.032,faceTone,-.71,-.32,9);
    line([-.392,2.262,.182],[-.468,2.25,.198],.019,wear,.01);
    line([.346,2.31,-.016],[.33,2.24,.008],.036,faceTone,.041);
    oval(.33,2.216,.02,.036,.071,.05,faceTone,-.15,-.18,8);
    line([.31,2.246,.052],[.261,2.174,.056],.018,faceTone,.011);
    for(let i=0;i<4;i++){
      const x=-.447+i*.021,y=2.123+i*.007,z=.237-i*.022;
      line([x+.028,2.203,z-.042],[x,y+.026,z],.014,faceTone,.012);
      line([x,y+.026,z],[x-.005,y,z+.02],.012,faceTone,.008);
      const u=.045-i*.02,h=2.106+.009*i;
      line([.344,2.181,u],[.343,h,u+.014],.013,bronze,.012);
      line([.343,h,u+.014],[.313,h-.006,u+.018],.012,bronze,.008);
    }
    // Turn the chin toward the open hand. The raked eye line and parting
    // follow the San Francisco bronze. The rear curls are interpretive.
    skin([[3.018,.023,0,.102,.094],[3.13,.022,0,.077,.078],
      [3.201,.021,.003,.085,.098],[3.235,.018,.003,.08,.073]],faceTone);
    const chin=-.18,turn=-.37;
    function portrait(x,y,z){
      const d=z*cos(chin)+y*sin(chin);
      return [.017+x*cos(turn)+d*sin(turn),3.2887+y*cos(chin)-z*sin(chin),.012+d*cos(turn)-x*sin(turn)];
    }
    const section=[[-.135,.033,.04,.066],[-.121,.068,.073,.042],[-.079,.085,.097,.021],
      [-.035,.096,.107,.008],[.007,.096,.103,.002],[.039,.099,.113,-.001],
      [.086,.096,.098,-.008],[.117,.076,.073,-.013],[.132,.035,.045,-.019]];
    grid(14,section.length-1,(u,v)=>{
      const [h,a,b,z]=section[Math.round(v*(section.length-1))];
      return portrait(a*sin(u*tau),h,z+b*cos(u*tau));
    },faceTone);
    for(const s of pair){
      const point=(a,h,b)=>portrait(s*a,h,b);
      oval(...point(.097,-.009,-.01),.016,.032,.021,bronze,0,-.08,6);
      face([point(.012,.009,.107),point(.07,.009,.077),point(.042,-.003,.104)],dusk);
      line(point(.012,.021,.106),point(.066,.016,.086),.011,ridge,.006);
      face([point(0,.021,.11),point(.021,-.04,.112),point(0,-.04,.144)],s>0?ridge:faceTone);
      face([point(0,-.04,.144),point(.021,-.04,.112),point(0,-.052,.116)],fold);
      line(point(0,-.072,.122),point(.032,-.077,.111),.005,dusk,.003);
    }
    grid(15,5,(u,v)=>{
      const t=tau*u,p=(1-v)*(1.61-.68*cos(t))+.001;
      return portrait(.109*sin(t)*sin(p),.008+.132*cos(p),-.012+.132*cos(t)*sin(p));
    },fold);
    circle(12,(t,j)=>{
      const d=.044+.049*cos(t)+.008*sin(5*t);
      oval(...portrait(.09*sin(t),d,.098*cos(t)-.02),.023,.033,.027,j%3?fold:bronze,.52,.27,6);
    });
    line(portrait(.074,.072,.071),portrait(.014,.109,.075),.018,bronze,.023);
    line(portrait(.014,.109,.075),portrait(-.069,.077,.083),.023,bronze,.012);
    post(0,0,.239,3.055,1.242);
    post(.018,0,.106,3.429,3.045);
    contact(-.297,.075,.178,.208,2.941,0,2.215);
    contact(.309,0,.169,.151,2.935,0,2.151);
    break;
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
    // SFAC 1908.1. Local +Z looks out toward Eighth Avenue. The upper
    // plinth, steps and contacts share the same approximate 3DEP fit.
    frame(.63,.05,yaw-.49044265);
    const stone=0xb9b4a8,lip=0xcdc7bc,weather=0x999889,bright=0xdad4c5,
      recess=0x756f61,figure=0x48534d,cloth=0x395048,seam=0x2e413e,
      sheen=0x64766b,wear=0x877961,shade=0x273331,land=1.4224,plinth=2.9464;
    // Chamfered stair landings and the near-octagonal pedestal die.
    function oct(y,w,d,c){
      const a=w/2,b=d/2;
      return [[-a+c,y,b],[a-c,y,b],[a,y,b-c],[a,y,-b+c],[a-c,y,-b],[-a+c,y,-b],[-a,y,-b+c],[-a,y,b-c]];
    }
    function bed(rows,ink){
      const layers=rows.map(r=>oct(...r));
      for(let j=1;j<layers.length;j++){
        const p=layers[j-1],q=layers[j];
        for(let i=0;i<8;i++){
          const k=(i+1)%8;
          face([p[i],p[k],q[k],q[i]],ink[j-1]);
        }
      }
      face(layers[layers.length-1],ink[ink.length-1]);
    }
    for(let j=0;j<3;j++){
      const w=5.1816-j*.617,d=3.2258-j*.302,c=.815-j*.095,h=(j+1)*.173;
      bed([[j ? .173*j-.012 : -.244,w,d,c],[h-.024,w,d,c],[h,w-.047,d-.047,c]],[weather,stone]);
      contact(0,0,w,d-2*c+.36,h);
      contact(0,0,w-2*c+.36,d,h);
    }
    bed([[.513,2.927,2.406,.669],[1.117,2.927,2.406,.669],
      [1.15,2.884,2.363,.656],[1.168,2.225,2.167,.459],[1.238,2.224,2.165,.46],
      [1.32,2.049,2.063,.357],[land,1.885,1.939,.295]],[stone,lip,stone,weather,lip,stone]);
    // The 1970 granite verse tablet replaced a stolen bronze relief.
    block(0,.826,1.211,1.434,.552,.034,recess);
    block(0,.826,1.23,1.376,.509,.016,0x716d65);
    for(const s of pair)for(const t of pair)
      chip(s*.623,.826+.195*t,1.243,.016,.017,.009,0x494843);
    for(const [j,w] of [.215,.842,.745,.812,.834,.595,.742,1.083].entries())
      block(0,1.016-j*.053,1.239,w,.006,.003,0x99978c);
    bed([[land,1.7018,1.7521,.245],[2.411,1.7018,1.7521,.245],
      [2.443,1.616,1.685,.234],[2.462,1.419,1.568,.20],[2.58,1.398,1.49,.213],
      [2.628,1.286,1.388,.228],[2.693,1.197,1.28,.204],[2.756,1.166,1.232,.208],
      [2.792,1.221,1.26,.246],[2.836,1.221,1.26,.246],[2.871,1.17,1.219,.244],
      [plinth,1.055,1.062,.23]],[lip,stone,weather,lip,stone,lip,lip,stone,bright,stone,lip]);
    // BURNS in cut capitals, above a carved garland tied with ribbons.
    const letters=[
      [[0,0],[0,1],[.63,1],[.93,.87],[.93,.66],[.64,.52],[0,.52],[.66,.52],[1,.36],[1,.16],[.72,0],[0,0]],
      [[0,1],[0,.21],[.22,.03],[.51,0],[.79,.03],[1,.21],[1,1]],
      [[0,0],[0,1],[.68,1],[.96,.83],[.96,.63],[.69,.5],[0,.5],[.53,.5],[1,0]],
      [[0,0],[0,1],[1,0],[1,1]],
      [[.97,.87],[.78,1],[.25,1],[.024,.84],[.024,.659],[.22,.55],[.74,.445],[.97,.33],[.97,.18],[.73,0],[.21,0],[0,.139]]
    ];
    for(let k=0;k<5;k++){
      const path=letters[k];
      for(let i=1;i<path.length;i++){
        const [x,y]=path[i-1],[u,v]=path[i],a=(k-2)*.165-.058,b=2.134;
        const dx=.116*(u-x),dy=.18*(v-y),s=.0065/hypot(dx,dy);
        const pt=(i,j,r)=>[a+i*.116+r*dy*s,b+j*.18-r*dx*s,.87785];
        face([pt(x,y,1),pt(u,v,1),pt(u,v,-1),pt(x,y,-1)],recess);
      }
    }
    for(const s of pair){
      const bow=(t,d=0)=>[s*.674*t,1.65+.453*t*t,.91785-.077*t**8+d];
      tube(Array.from({length:13},(_,j)=>bow(j/12)),.084,stone,false,6,14);
      for(let j=1;j<=12;j++){
        const [a,y,z]=bow(j/13,.084);
        for(const k of pair){
          const tip=[a+s*(.067-k*.037),y+.061*k+.046*j/13,z-.013];
          face([[a-.041*s,y,z-.017],[a,y+.016*k,z+.026],tip,[a+.054*s,y+.018*k,z]],k===1?bright:weather);
          face([[a-.041*s,y,z-.017],[a+.025*s,y+.069*k,z],tip,[a,y+.016*k,z+.026]],k===1?stone:lip);
        }
      }
      oval(s*.672,2.219,.82985,.114,.16,.093,stone,.22*s,0,9);
      oval(s*.659,2.25,.89485,.071,.114,.049,bright,.26*s,0,7);
      tube([[s*.632,2.114,.90085],[s*.737,2.193,.85085],[s*.763,2.347,.81685],[s*.677,2.39,.85485]],.03,lip,false,5,8);
      block(0,1.683,1.03685,.081,.299,.035,s<0?stone:lip,0,.552*s);
    }
    contact(0,0,2.805,2.156,1.19);
    contact(0,0,1.742,1.94,plinth);
    // Bronze on a shallow bevel. Tapered sections allow the stance to
    // narrow toward the shoes without losing the stockings or coat tails.
    function skin(rows,ink,n=12){
      grid(n,rows.length-1,(u,v)=>{
        const [h,x,z,w,d]=rows[Math.round(v*(rows.length-1))];
        return [x+w*sin(u*tau),h,z+d*cos(u*tau)];
      },ink);
    }
    disk(0,0,plinth,.037,.4572,seam,.4572,20);
    disk(0,0,plinth+.037,.062,.4572,figure,.301,20);
    const foot=plinth+.099;
    for(const s of pair){
      const ankle=-.007+s*.083,knee=.009+s*.144,z=-.029*s;
      oval(ankle,foot+.047,z+.054,.083,.06,.171,seam,0,.021,10);
      block(ankle,foot+.014,z+.06,.148,.032,.264,shade,-s*.1);
      block(ankle,foot+.099,z+.099,.103,.02,.057,sheen,0,0,.143);
      skin([[3.068,ankle,z,.058,.067],[3.17,ankle,z-.027,.063,.077],
        [3.237,ankle+s*.011,z-.034,.057,.062],[3.406,ankle+s*.03,z-.061,.076,.085],
        [3.531,knee-.006,z-.042,.101,.115],[3.648,knee,z,.091,.092],
        [3.765,knee,z+.019,.098,.105]],figure,10);
      for(let k=-2;k<=2;k++){
        const a=.439*k;
        tube([[ankle+.058*sin(a),3.194,z-.029+.065*cos(a)],
          [ankle+.03*s+.077*sin(a),3.406,z-.063+.087*cos(a)],
          [knee-.006+.101*sin(a),3.531,z-.042+.117*cos(a)],
          [knee+.095*sin(a),3.71,z+.009+.099*cos(a)]],.0065,k%2?seam:sheen,false,4,6);
      }
      // Buttons and cross folds at the bottom of each pair of breeches.
      skin([[3.703,knee,z+.011,.105,.11],[3.766,knee,z+.025,.109,.121],
        [3.828,knee,z+.032,.119,.126],[3.955,knee,z+.012,.114,.13],
        [4.113,knee*.951,z,.133,.151],[4.255,s*.125,0,.151,.174],
        [4.371,.109*s,-.018,.138,.163]],cloth);
      for(let k=0;k<3;k++){
        chip(knee+s*.111,3.746+.043*k,z+.049,.013,.013,.013,sheen);
        line([knee-.082,3.751+k*.047,z+.119],[knee+.074,3.755+k*.047+.032*s,z+.128],.011,figure,.005);
      }
    }
    skin([[4.137,0,0,.144,.081],[4.208,0,0,.24,.164],[4.337,0,-.004,.224,.149],
      [4.425,0,-.025,.212,.153],[4.679,0,-.036,.249,.163],
      [4.859,0,-.042,.283,.148],[4.918,0,-.049,.202,.116],[4.976,0,-.053,.101,.086]],cloth,14);
    // Open jacket, lapels standing away from the cravat. Full skirts
    // fall behind the knees while the waistcoat is cut short in front.
    for(const s of pair){
      const tail=[[3.748,.169,-.21,.122,.063],[3.839,.177,-.196,.123,.066],
        [4.031,.164,-.177,.121,.069],[4.226,.155,-.13,.131,.071],[4.477,.119,-.117,.12,.08]];
      skin(tail.map(([y,x,z,w,d])=>[y,s*x,z,w,d]),seam,9);
      for(let k=0;k<3;k++)line([s*(.066+.064*k),3.757,-.26],[s*(.061+.044*k),4.252,-.198],.019,cloth,.012);
      const flap=[[4.297,.204,.028,.066,.122],[4.356,.183,.039,.063,.124],
        [4.538,.157,.054,.072,.119],[4.744,.161,.051,.099,.114],[4.869,.191,0,.103,.144],
        [4.947,.131,-.03,.057,.115]];
      skin(flap.map(([y,x,z,w,d])=>[y,s*x,z,w,d]),figure,9);
      face([[s*.065,4.473,.164],[s*.102,4.815,.19],[s*.226,4.893,.121],[s*.214,4.792,.157]],cloth);
      line([s*.093,4.364,.157],[s*.111,4.809,.191],.014,sheen,.011);
      line([s*.115,4.82,.188],[s*.157,4.983,.072],.041,figure,.023);
      line([s*.049,4.446,.124],[s*.069,4.761,.132],.014,wear,.011);
      for(let j=0;j<5;j++)chip(s*.062,4.454+j*.074,.142,.016,.016,.014,sheen);
    }
    for(let j=0;j<4;j++)
      tube([[-.137,4.485+j*.079,.146],[0,4.439+j*.079,.154],[.132,4.476+j*.079,.147]],.012,figure,false,5,6);
    // The right hand hangs open, its index pointing down. The left
    // elbow bends beside the waist and the small book is seen edge-on.
    skin([[4.245,-.299,.143,.069,.069],[4.278,-.301,.14,.09,.091],
      [4.311,-.306,.122,.079,.071],[4.442,-.333,.071,.091,.089],
      [4.532,-.346,.019,.087,.078],[4.732,-.311,-.011,.093,.093],
      [4.836,-.277,-.016,.099,.111],[4.874,-.234,-.037,.066,.068]],figure,10);
    line([-.32,4.288,.145],[-.273,4.217,.18],.058,figure,.065);
    oval(-.277,4.19,.195,.053,.073,.037,figure,.325,.01,8);
    for(let j=0;j<4;j++){
      const a=-.307+.023*j,b=.194+.007*j;
      line([a,4.207,b],[a+.017,4.142,b+.008],.016,sheen,.014);
      line([a+.017,4.142,b+.008],[a+.035,j===3?4.051:4.111,b-.009],.014,figure,.011);
    }
    line([-.302,4.226,.218],[-.241,4.19,.234],.026,figure,.015);
    skin([[4.37,.336,.058,.066,.074],[4.42,.346,.059,.095,.104],
      [4.512,.334,.036,.092,.091],[4.662,.322,-.021,.081,.082],
      [4.788,.291,-.04,.098,.094],[4.86,.265,-.038,.091,.092],
      [4.891,.214,-.041,.05,.064]],figure,10);
    line([.35,4.434,.048],[.299,4.462,.227],.087,figure,.072);
    line([.326,4.435,.173],[.306,4.442,.239],.089,cloth,.084);
    oval(.269,4.416,.241,.079,.054,.071,figure,-.17,.34,9);
    block(.227,4.463,.222,.069,.171,.213,shade,.115,.084,-.046);
    block(.226,4.463,.222,.044,.16,.217,wear,.115,.084,-.046);
    line([.205,4.382,.311],[.258,4.383,.306],.012,seam);
    for(let j=0;j<4;j++){
      const z=.234+j*.023;
      line([.297,4.403,z],[.247,4.382,z-.01],.016,sheen,.012);
    }
    line([.272,4.451,.266],[.254,4.486,.285],.019,figure,.013);
    for(const s of pair)for(let j=0;j<3;j++)
      line([s*.296,4.487+j*.057,.104],[s*.399,4.465+j*.057,.053],.014,sheen,.009);
    line([-.003,4.856,-.054],[-.007,5.176,-.063],.106,figure,.086);
    for(let j=0;j<3;j++){
      const y=4.943+j*.039;
      tube([[-.14,y,.005],[-.085,y-.03,.091],[0,y-.039,.109],[.093,y-.024,.088],[.139,y,.001]],.032,j===0?cloth:sheen,false,6,8);
    }
    for(const s of pair)face([[s*.106,4.973,.09],[s*.158,5.033,.032],[s*.151,4.928,-.085],
      [s*.206,4.867,.066],[s*.125,4.82,.141]],cloth);
    chip(.011,4.908,.112,.061,.051,.037,figure);
    // Wind-swept curls above a raised chin, prominent bridge and
    // slightly parted lips. The portrait turns toward the hanging hand.
    const look=-.224;
    function portrait(a,y,b){
      return [-.012+a*cos(look)+b*sin(look),y+.157*b,-.063+b*cos(look)-a*sin(look)];
    }
    skin([[5.071,-.027,.061,.056,.049],[5.112,-.021,.044,.112,.09],
      [5.18,-.015,-.004,.139,.132],[5.232,-.016,-.035,.158,.169],
      [5.281,-.012,-.057,.159,.162],[5.345,-.012,-.075,.172,.186],
      [5.421,-.008,-.089,.161,.164],[5.485,-.012,-.094,.119,.108],
      [5.5,-.018,-.094,.058,.051]],figure,14);
    for(const s of pair){
      oval(...portrait(.151*s,5.214,-.025),.036,.061,.038,figure,s*.247,.06,7);
      line(portrait(s*.022,5.299,.158),portrait(s*.107,5.291,.122),.019,sheen,.011);
      line(portrait(s*.027,5.267,.163),portrait(s*.098,5.263,.134),.01,shade,.008);
      chip(...portrait(.088*s,5.218,.149),.038,.026,.029,sheen);
      chip(...portrait(.034*s,5.193,.184),.019,.016,.014,cloth);
      line(portrait(s*.167,5.292,.015),portrait(s*.146,5.174,.021),.026,seam,.012);
    }
    line(portrait(0,5.302,.159),portrait(0,5.194,.223),.019,figure,.024);
    line(portrait(-.053,5.142,.184),portrait(.057,5.139,.182),.008,shade);
    line(portrait(-.031,5.127,.18),portrait(.032,5.127,.181),.011,sheen);
    skin([[5.28,-.003,-.196,.148,.085],[5.351,-.012,-.124,.18,.154],
      [5.445,-.014,-.089,.188,.196],[5.513,-.01,-.073,.117,.143],
      [5.5372,-.012,-.048,.044,.053],[5.5372,-.014,-.048,0,0]],seam);
    circle(16,(t,i)=>{
      const a=.144*sin(t),b=-.114+.169*cos(t),y=5.313+.117*cos(t)+.017*cos(5*t);
      oval(a,y,b,.052,.053,.048,i%4?seam:cloth,.4*sin(t),.25,6);
      chip(a+.009,y+.036,b+.012,.049,.039,.052,cloth);
    });
    tube([[-.14,5.383,.021],[-.094,5.416,.092],[-.039,5.451,.116],[.028,5.44,.108]],.027,cloth,false,6,9);
    tube([[.023,5.453,.09],[.077,5.416,.091],[.136,5.392,.05]],.025,cloth,false,6,7);
    post(0,0,.397,5.5372,plinth);
    break;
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
    // SFAC 1894.2.a-b. Local +z is the spout. Approximate cross-post
    // orientation from 3DEP returns. The worker stands behind the screw.
    frame(0,0,yaw-.432292);
    const bronze=0x635847,worn=0x967957,ridge=0x78654c,cool=0x4e4b40,
      shade=0x383831,green=0x4d594e,edge=0x77684f,black=0x282a24;
    function skin(rows,ink,n=10){
      grid(n,rows.length-1,(u,v)=>{
        const [h,a,b,w,d,turn=0]=rows[Math.round(v*(rows.length-1))],t=tau*u;
        return [a+w*sin(t)*cos(turn)+d*cos(t)*sin(turn),h,b+d*cos(t)*cos(turn)-w*sin(t)*sin(turn)];
      },ink);
    }
    // Rounded transverse sections follow each bend, including the wrists.
    function model(rows,ink,n=8){
      const centers=rows.map(([x,y,z])=>new T.Vector3(x,y,z));
      const along=centers[centers.length-1].clone().sub(centers[0]).normalize();
      const side=along.clone().cross(abs(along.y)>.74?new T.Vector3(1,0,0):new T.Vector3(0,1,0)).normalize();
      const bands=centers.map((o,i)=>{
        const axis=centers[Math.min(i+1,rows.length-1)].clone().sub(centers[Math.max(i-1,0)]).normalize();
        const height=side.clone().cross(axis).normalize();
        return [o,height.clone().cross(axis).multiplyScalar(rows[i][3]),height.multiplyScalar(rows[i][4]??rows[i][3])];
      });
      grid(n,rows.length-1,(u,v)=>{
        const [o,a,b]=bands[Math.round(v*(rows.length-1))];
        return o.clone().addScaledVector(a,cos(tau*u)).addScaledVector(b,sin(tau*u)).toArray();
      },ink);
    }
    // Flat granite with clipped arrises, eased top and four plaque anchors.
    const slab=(y,inset)=>{
      const w=.8763-inset,d=.9906-inset,c=.061;
      return [[-w+c,y,d],[w-c,y,d],[w,y,d-c],[w,y,-d+c],[w-c,y,-d],[-w+c,y,-d],[-w,y,-d+c],[-w,y,d-c]];
    };
    const foot=slab(-.15,0),shoulder=slab(.67,0),table=slab(.7112,.034);
    for(let j=0;j<8;j++){
      const k=(j+1)%8;
      face([foot[j],foot[k],shoulder[k],shoulder[j]],0xc7ac8a);
      face([shoulder[j],shoulder[k],table[k],table[j]],0xd3bb98);
    }
    face(table,0xd9c19f);
    block(0,.355,.995,.594,.29,.019,shade);
    block(0,.355,1.005,.57,.267,.009,ridge);
    for(const i of pair)for(const j of pair)chip(i*.26,.355+j*.11,1.012,.013,.013,.01,black);
    // Separate receiving basin. The rim is open beneath the projecting lip.
    const x=-.034,z=.353;
    function turn(a,b,rows,ink,n=12){
      skin(rows.map(([h,r])=>[h,a,b,r,r]),ink,n);
    }
    turn(x,.801,[[.7112,.152],[.72,.17],[.85,.173],[.877,.1778],[.877,.154],[.739,.151],[.738,0]],cool,16);
    for(const h of [.734,.75,.846,.863])turn(x,.801,[[h-.005,.17],[h,.1778],[h+.005,.17]],worn,16);
    for(const s of pair){
      block(x+.164*s,.917,.801,.021,.096,.07,bronze);
      chip(x+.176*s,.934,.801,.003,.012,.012,black);
    }
    // Cast floor broken away beneath the tray. Simulated timber and iron
    // are all part of the bronze. A twist of leaves trails over the ledge.
    step(.7112,1.3462,.201,.9652+.606,cool,0,(.606-.9652)/2);
    step(.898,1.32,.027,1.51,green,0,-.164);
    step(.92,1.112,.128,.702,bronze,x,.324);
    step(1.042,1.14,.026,.711,shade,x,.324);
    for(const i of pair){
      block(x+.156*i,1.001,.775,.166,.118,.302,bronze,i*.295);
      block(x+.069*i,1.034,.851,.029,.064,.23,edge);
    }
    step(.968,.146,.046,.287,cool,x,.821);
    step(1.013,.109,.008,.206,black,x,.859);
    disk(x,z,1.063,.846,.286,black,.285,18);
    circle(20,(a,i)=>{
      const h=.836+.012*sin(i*4);
      block(x+.3*sin(a),1.066+h*.5,z+.3*cos(a),.089,h,.04,[cool,bronze,edge,bronze][i%4],a);
    });
    for(const h of [1.29,1.755]){
      disk(x,z,h-.029,.058,.329,shade,.329,20);
      block(x+.044,h,z+.327,.092,.068,.031,edge);
      for(const s of pair)chip(x+.044+s*.028,h,z+.347,.013,.013,.013,black);
    }
    for(const s of pair){
      const a=x+s*.418;
      step(1.04,.127,1.157,.146,cool,a,z);
      course(a,z,2.197,2.218,.126,.145,.095,.112,edge);
      block(a+s*.081,2.056,z,.048,.085,.074,bronze);
      block(a+s*.067,1.958,z,.014,.202,.036,green,0,0,.45);
      block(a+s*.07,1.832,z-.043,.022,.094,.031,shade);
    }
    block(x,2.052,z,1.041,.106,.117,bronze);
    disk(x,z,1.91,.556,.043,shade,.043,10);
    grid(88,2,(u,v)=>{
      const a=11*tau*u,r=.044+.012*sin(PI*v);
      return [x+r*sin(a),2.104+.35*u+.027*v,z+r*cos(a)];
    },worn);
    disk(x,z,2.421,.088,.061,edge,.08,10);
    // Four-sided lever through a horizontal, round-ended socket.
    const lever=.832, ax=t=>x-sin(lever)*t, az=t=>z-cos(lever)*t;
    line([ax(-.093),2.538,az(-.093)],[ax(.093),2.538,az(.093)],.086,cool);
    block(ax(.297),2.491,az(.297),.082,.078,.872,edge,lever,0,-.155);
    block(ax(-.112),2.555,az(-.112),.069,.061,.061,ridge,lever);
    // Narrow-necked handled jug.
    const jx=-.503,jz=.589;
    turn(jx,jz,[[1.064,.084],[1.081,.071],[1.19,.114],[1.281,.124],[1.321,.117],[1.414,.055],[1.452,.054],[1.468,.068],[1.468,.041],[1.438,.043]],bronze);
    tube([[jx-.052,1.453,jz],[jx-.118,1.433,jz],[jx-.141,1.369,jz],[jx-.111,1.274,jz]],.012,edge,false,5,8);
    // The far foot is on the press, the near knee flexes forward over the
    // crouching child. Both are part of the casting's structural supports.
    model([[.057,1.94,-.813,.018],[.095,1.956,-.719,.143,.134],[.133,1.883,-.575,.138,.122],
      [.139,1.768,-.43,.118,.108],[.12,1.627,-.251,.087,.078],[.114,1.559,-.154,.076],[.111,1.531,-.122,.02]],bronze,10);
    oval(.114,1.553,-.149,.072,.071,.078,bronze,0,0,8);
    model([[.113,1.62,-.174,.032],[.11,1.549,-.159,.072],[.101,1.486,-.196,.07],
      [.106,1.387,-.27,.092],[.098,1.238,-.333,.071],[.085,1.05,-.386,.046],[.088,.982,-.393,.052]],cool,9);
    model([[.09,.964,-.456,.026],[.087,.996,-.384,.064,.078],[.083,.977,-.299,.066,.057],
      [.075,.958,-.219,.08,.04],[.07,.95,-.139,.066,.034],[.07,.95,-.124,.012]],bronze);
    model([[-.067,1.994,-.811,.029],[-.089,2,-.69,.129],[-.146,2.056,-.561,.135],
      [-.198,2.134,-.381,.128,.104],[-.229,2.208,-.233,.088,.083],[-.239,2.24,-.151,.079],
      [-.252,2.24,-.09,.018]],bronze,10);
    oval(-.232,2.24,-.154,.078,.077,.091,bronze,0,.14,9);
    model([[-.239,2.245,-.198,.052],[-.24,2.241,-.145,.079],[-.256,2.209,-.011,.082],
      [-.326,2.168,.103,.073],[-.395,2.151,.256,.046],[-.413,2.192,.315,.047]],cool);
    model([[-.379,2.14,.195,.033],[-.4,2.164,.286,.066,.059],[-.425,2.195,.387,.074,.063],
      [-.44,2.228,.454,.073,.038],[-.442,2.237,.507,.06,.028],[-.44,2.237,.527,.012]],green);
    // Waist, rib cage and shoulders twist across the diagonal of the lever.
    skin([[1.866,.023,-.68,.036,.06],[1.922,.009,-.681,.16,.118],[2.023,-.006,-.681,.185,.143],
      [2.12,-.021,-.72,.159,.122,-.143],[2.205,-.036,-.751,.149,.12,-.23],
      [2.326,-.05,-.744,.189,.134,-.29],[2.465,-.068,-.721,.232,.154,-.34],
      [2.558,-.066,-.692,.268,.149,-.36],[2.633,-.058,-.68,.224,.115,-.386],
      [2.682,-.043,-.685,.097,.081],[2.702,-.035,-.67,.071,.064]],bronze,14);
    skin([[2.015,-.006,-.681,.19,.145],[2.056,-.014,-.699,.185,.14],[2.112,-.021,-.72,.165,.128]],cool,12);
    for(const s of pair){
      oval(-.119+.094*s,2.509,-.604+.032*s,.119,.092,.045,bronze,-s*.2,0,8);
      line([-.043,2.665,-.68],[s*.176-.061,2.586,-.657+s*.066],.057,bronze,.074);
    }
    line([-.029,2.604,-.672],[-.036,2.808,-.676],.091,bronze,.078);
    // Shoulder, triceps, bent elbow, forearm and wrist along the same sweep.
    model([[-.211,2.559,-.728,.031],[-.288,2.581,-.779,.096],[-.343,2.555,-.742,.081],
      [-.39,2.529,-.645,.074],[-.425,2.498,-.517,.054],[-.439,2.492,-.449,.069],
      [-.48,2.465,-.319,.062],[-.511,2.445,-.19,.046],[-.52,2.438,-.08,.044]],bronze,10);
    model([[.11,2.556,-.647,.05],[.161,2.593,-.608,.113],[.176,2.596,-.54,.123],
      [.144,2.573,-.451,.088],[.091,2.538,-.367,.084],[.034,2.517,-.284,.061],
      [-.023,2.494,-.246,.066],[-.116,2.474,-.193,.078],[-.227,2.467,-.12,.064],
      [-.362,2.454,-.052,.044],[-.436,2.453,-.009,.048]],bronze,11);
    oval(.152,2.593,-.58,.108,.111,.127,bronze,0,.1,9);
    oval(-.269,2.584,-.755,.093,.087,.098,bronze,0,.1,9);
    line([.135,2.615,-.494],[-.003,2.54,-.232],.042,ridge,.017);
    for(const t of [.533,.654]){
      oval(ax(t),2.549-t*.156,az(t),.074,.063,.065,bronze,.36,0,8);
      for(let k=-1.5;k<=1.5;k++){
        const f=t+k*.026;
        line([ax(f)+.009,2.577-f*.156,az(f)+.034],[ax(f)+.027,2.5-f*.156,az(f)+.049],.016,ridge,.013);
      }
      chip(ax(t)-.032,2.499-t*.156,az(t)+.015,.029,.021,.042,cool);
    }
    // The chin looks across the raised shoulder, not down the handle.
    const look=1.063, cx=-.019,cz=-.662;
    function brow(a,h,b){return [cx+cos(look)*a+sin(look)*b,h-.226*b,cz+cos(look)*b-sin(look)*a]}
    skin([[2.712,.044,-.626,.049,.041,look],[2.751,.02,-.639,.081,.093,look],
      [2.785,-.002,-.65,.093,.112,look],[2.85,cx,cz,.106,.128,look],[2.916,cx,cz,.108,.13,look],
      [2.994,-.024,-.671,.095,.103,look],[3.011,-.024,-.671,.045,.051,look]],bronze,12);
    for(const s of pair){
      oval(...brow(.103*s,2.849,-.005),.023,.04,.027,edge,0,-.2,7);
      line(brow(s*.015,2.916,.121),brow(s*.079,2.925,.091),.019,ridge,.012);
      line(brow(s*.019,2.898,.121),brow(s*.068,2.898,.095),.01,shade,.006);
      chip(...brow(s*.056,2.861,.107),.022,.027,.021,bronze);
    }
    line(brow(0,2.911,.12),brow(0,2.846,.157),.013,edge,.021);
    line(brow(-.023,2.844,.145),brow(.023,2.844,.145),.014,bronze);
    line(brow(-.026,2.793,.136),brow(.029,2.793,.136),.01,ridge);
    line(brow(-.037,2.806,.139),brow(.037,2.806,.139),.008,shade);
    chip(...brow(0,2.773,.132),.019,.027,.03,bronze);
    skin([[2.91,-.036,-.681,.104,.129,look],[2.96,-.035,-.673,.125,.138,look],
      [3.015,-.029,-.68,.095,.109,look],[3.048,-.031,-.681,.024,.034,look],[3.048,-.032,-.681,0,0]],shade);
    circle(16,(a,k)=>{
      const p=brow(.1*sin(a),2.929+.021*cos(3*a)+.045*cos(a),.103*cos(a)-.008);
      chip(...p,.033,.034,.034,k%3?cool:bronze);
      chip(p[0]-.023,p[1]+.034,p[2]-.019,.035,.028,.031,k%2?cool:shade);
    });
    // Bent shins fold behind the child. One palm steadies the body
    // against the post while the other cups the apple underneath.
    for(const s of pair){
      const a=.409+s*.072;
      oval(a,1.015,-.168,.072,.079,.061,bronze,0,.39,7);
      oval(a,.971,-.559,.057,.054,.094,bronze,0,.41,7);
      model([[a,1.085,-.66,.03],[a,1.04,-.594,.037],[a,.985,-.552,.06],
        [a,.977,-.428,.058],[a,.992,-.313,.067],[a,1.01,-.16,.063],[a,1.024,-.113,.023]],bronze,7);
      model([[a,1.026,-.134,.047],[a,1.041,-.199,.067],[a,1.082,-.352,.083],
        [a,1.117,-.469,.095],[a,1.118,-.548,.072]],bronze,7);
    }
    model([[.409,1.023,-.476,.077],[.409,1.117,-.487,.158,.097],[.409,1.185,-.47,.137,.102],
      [.409,1.241,-.424,.116,.098],[.411,1.324,-.348,.118,.087],[.412,1.383,-.25,.128,.083],
      [.414,1.419,-.202,.101,.066],[.413,1.407,-.149,.056,.049]],bronze,10);
    oval(.424,1.382,-.094,.097,.113,.105,bronze,0,.48,10);
    oval(.425,1.42,-.075,.103,.096,.102,green,0,.32,9);
    circle(10,(a,i)=>chip(.425+.083*sin(a),1.414+.018*sin(a*3),-.072+.081*cos(a),.038,.049,.039,i%2?cool:green));
    model([[.459,1.391,-.24,.048],[.506,1.396,-.232,.061],[.538,1.373,-.181,.051],
      [.575,1.312,-.059,.039],[.568,1.289,-.027,.04],[.533,1.244,.058,.037],
      [.462,1.198,.218,.027],[.453,1.188,.282,.039]],bronze,7);
    oval(.444,1.188,.283,.038,.047,.026,bronze,.47,.21,7);
    model([[.36,1.385,-.24,.028],[.312,1.383,-.218,.049],[.266,1.215,-.187,.041],
      [.274,1.178,-.156,.036],[.311,1.161,-.037,.033],[.367,1.158,.047,.025],
      [.382,1.167,.084,.037]],cool,7);
    bead(.38,1.202,.088,.043,ridge);
    oval(.406,1.14,-.507,.151,.11,.085,bronze,0,-.54,8);
    tube([[.406,1.502,.427],[.401,1.197,.513],[.392,1.099,.617],[.281,.929,.656],[.247,.87,.628]],.012,green,false,5,10);
    for(let i=0;i<9;i++){
      const a=.394-.124*(i/9)**2,b=.432+.024*i,h=1.427-.062*i,s=i%2?1:-1;
      const tip=[a+s*.108,h-.049+.042*sin(i*4),b+.025];
      const mid=[a+s*.054,h+.009,b+.043];
      for(const k of pair)face([[a,h,b],mid,tip,[a+s*.057,h-.024+k*.043,b+.015]],k===1?green:edge);
      if(i%3===2)bead(a,h,b-.015,.046,bronze);
    }
    contact(0,0,1.7526,1.9812,.7112);
    contact(0,-.166,1.3462,1.573,1.06,0,.7);
    contact(x,z,1.03,.65,2.215,0,1.04);
    post(-.028,-.677,.251,3.048,.92);
    break;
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
    // R. Hinton Perry, SFAC 1906.1. The rough bronze footing beds into
    // the boulder. The 43-inch casting and 26-inch stone overlap (61 in).
    const bronze=0x50615c,high=0x66756a,dark=0x343d3a,rub=0x73604f,lip=0x271e1a;
    const locks=[0x414b47,0x535851,0x48554e,0x514c42];
    // Closed cross-sections along the leg or spine. Each row gives its
    // centre and two radii. Share the rings so the bronze reads smoothly.
    function loft(rows,col,n=10,spine=false){
      const at=(u,i)=>{
        const [a,h,b,w,d]=rows[i],t=tau*u;
        return spine?[a+w*cos(t),h+d*sin(t),b]:[a+w*sin(t),h,b+d*cos(t)];
      };
      const last=rows.length-1;
      grid(n,last,(u,v)=>at(u,Math.round(v*last)),col);
      face(Array.from({length:n},(_,i)=>at(1-i/n,0)),col);
      face(Array.from({length:n},(_,i)=>at(i/n,last)),col);
    }
    // The stone is a wider, warm, broken ledge visible around the cast.
    const rock=[[.05,1.1049],[.48,.92],[.84,.61],[.952,.19],[.87,-.41],[.59,-.96],[.09,-1.1049],
      [-.47,-1.04],[-.83,-.64],[-.953,-.13],[-.88,.43],[-.61,.87],[-.27,1.06]];
    const ledge=rock.map(([a,b],i)=>[a*.72,i===6?.5404:.495+.025*sin(i*5)+.014*cos(i*7),b*.738]);
    for(let i=0;i<rock.length;i++){
      const edge=j=>{
        const [a,b]=rock[j];
        return [[a,-.12,b],[a*(.93+.05*sin(3*j)),.182+.087*cos(5*j),b*.91],ledge[j]];
      };
      const p=edge(i),q=edge((i+1)%rock.length);
      for(let k=0;k<2;k++){
        face([p[k],q[k],p[k+1]],i%3===1?0x9d7454:0x936444);
        face([q[k],q[k+1],p[k+1]],i%2?0xaf8461:0xa57a56);
      }
      face([p[2],q[2],[0,.504,0]],0xae835d);
    }
    const foot=(j,i)=>{
      const t=tau*j/16,r=[1,.99,.97,.94][i]*(1+.022*sin(j*8)+.009*cos(j*5));
      const flatten=x=>Math.sign(x)*abs(x)**.64;
      return [.37558*r*flatten(sin(t)),[.4572,.532+.028*cos(j*5),.586+.018*sin(j*3),.633][i],.553*r*flatten(cos(t))-.045];
    };
    for(let j=0;j<16;j++)for(let i=0;i<3;i++)
      face([foot(j,i),foot((j+1)%16,i),foot((j+1)%16,i+1),foot(j,i+1)],i===0?0x42483e:j%4?bronze:0x53665f);
    face(Array.from({length:16},(_,j)=>foot(j,3)),0x565b51);
    // A high arched back dropping into the seated rump. Keep daylight
    // between the belly and the footing, and behind each foreleg.
    loft([[0,.8,-.472,.037,.048],[0,.849,-.425,.129,.148],[0,.938,-.316,.183,.208],
      [0,.993,-.174,.197,.248],[0,1.062,-.015,.18,.236],[0,1.098,.107,.187,.232],
      [0,1.132,.207,.175,.204],[0,1.193,.29,.106,.135]],bronze,14,true);
    const paw=(a,b)=>{
      oval(a,.671,b,.071,.041,.08,bronze,0,0,9);
      for(let i=-1;i<=1;i++)oval(a+i*.041,.663,b+.045-.012*abs(i),.027,.03,.044,0x66685c,0,.09,6);
    };
    for(const s of pair){
      const shift=s*.024;
      oval(.154*s,.809,-.25,.13,.15,.196,bronze,.09*s,-.23,12);
      loft([[.199*s,.678,-.398,.057,.04],[.209*s,.68,-.299,.071,.046],
        [.228*s,.677,-.18,.05,.041],[.25*s,.675,-.103,.053,.036]],bronze,8,true);
      paw(.25*s,-.102);
      loft([[.095*s,.665,.215+shift,.057,.038],[.099*s,.713,.207+shift,.05,.055],
        [.121*s,.824,.181+shift,.047,.057],[.145*s,.938,.148+shift,.061,.074],
        [.135*s,.996,.143+shift,.082,.099],[.119*s,1.08,.128+shift,.105,.116],
        [.111*s,1.173,.105+shift,.069,.076]],bronze,10);
      paw(.092*s,.244+shift);
    }
    cord([[0,.894,-.403],[.028,.796,-.463],[.082,.691,-.493],[.161,.651,-.438],[.194,.661,-.389]],.03,dark);
    // Pointed, curling tresses, swept in three overlapping rows. The
    // shorter cheek locks frame the chin above the long split chest ruff.
    function lock(a,h,b,dx,dy,dz,w,col){
      const curl=dx<0?-w:w;
      const plume=(t,k,bend)=>[a+t*dx+curl*bend,h+t*dy,b+t*dz+w*bend*.64,w*k,.84*w*k];
      loft([plume(0,.63,0),plume(.39,1,.05),plume(.79,.71,.34),plume(1,.2,-.18)],col,5);
    }
    oval(0,1.238,.182,.226,.24,.201,dark,0,.33,13);
    for(let j=-5;j<=5;j++){
      const t=.292*j;
      lock(.167*sin(t),1.317,.15+.157*cos(t),.062*sin(t),-.25-.129*cos(t)+.025*sin(j*4),
        .045*cos(t),.059+.009*cos(j*3),locks[(j+8)%4]);
    }
    for(const s of pair)for(let i=0;i<6;i++){
      const z=.238-.047*i;
      lock(s*(.136+.049*sin(i*.68)),1.458-.024*i,z,s*(.07-.011*i),
        -.236-.069*sin(i*.74)+.024*cos(5*i+s),-.025-.052*sin(i*.65),.061,locks[i%4]);
      if(i<4)lock(s*(.088+.012*i),1.493-.029*i,z,s*.103,-.124-.038*sin(i*2+s),-.077,.052,locks[(i+2)%4]);
    }
    // Turn the face independently of the paws. The bridge rises toward
    // a worn nose and a narrow parted mouth. The bronze eyes are half shut.
    frame(.312*sin(yaw),.312*cos(yaw),yaw+.39);
    oval(0,1.353,0,.159,.148,.152,bronze,0,-.16,13);
    for(let j=-3;j<=3;j++){
      const t=.36*j;
      lock(.104*sin(t),1.442-.038*abs(t),.031,.072*sin(t),.1074-.034*abs(t)+.007*sin(j*2),-.098,.041,locks[(j+4)%4]);
    }
    for(const s of pair){
      oval(.141*s,1.415,-.028,.05,.044,.022,bronze,-.45*s,0,8);
      oval(.146*s,1.416,-.009,.031,.027,.009,dark,-.45*s,0,7);
      for(let i=0;i<3;i++)lock(s*(.11+.027*i),1.387-.01*i,.067-.041*i,
        s*(.009-.007*i),-.183-.021*i,.09,.051,locks[i]);
      oval(.084*s,1.336,.084,.077,.068,.075,bronze,0,0,8);
      oval(.075*s,1.385,.13,.046,.012,.016,lip,.22*s,0,7);
      oval(.075*s,1.4,.126,.051,.016,.022,high,.235*s,-.11,7);
      oval(.074*s,1.376,.132,.041,.008,.013,bronze,.17*s,0,6);
    }
    loft([[0,1.353,.085,.086,.09],[0,1.36,.162,.073,.068],
      [0,1.365,.217,.067,.044],[0,1.386,.248,.043,.021]],0x706656,10,true);
    oval(0,1.296,.172,.086,.018,.071,lip,0,-.18,9);
    oval(0,1.251,.15,.081,.048,.078,rub,0,-.19,9);
    for(const s of pair){
      oval(.039*s,1.338,.195,.054,.043,.058,rub,-.21*s,-.23,9);
      oval(.023*s,1.39,.244,.024,.015,.014,deep,.35*s,0,7);
      line([0,1.372,.25],[.023*s,1.4,.244],.012,deep,.009);
    }
    frame(0,0,yaw);
    contact(0,0,1.75,2.08,.51);contact(0,-.045,.708,1.04,.633);
    contact(0,.253,.456,.56,1.5494);contact(0,-.173,.516,.531,1.237);break;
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
      face([[u-.04,a,v],[w-.04,b,r],[w+.04,b,r],[u+.04,a,v]],deep);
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
          const side=[bottom[i],bottom[n],top[n],top[i]];
          face(s<0?side.reverse():side,i<2?0x826954:0xc8ad8d);
        }
        // Fan from the recessed fracture vertex so the cap stays inside its rim.
        const cap=[...top.slice(1),top[0]];
        face(s<0?[cap[0],...cap.slice(1).reverse()]:cap,0xe1c8a5);contact(u+w*.483*s,b,w*.928,.878,h);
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
      contact(2.946*sin(t),2.946*cos(t),.799,.594,.422,t,-.002);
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
  // Use the same scene-lit relief finish as the Perth bronzes. The dark
  // castings should retain their folds and facial planes in the park at night.
  if(id==='concourse-cervantes'||id==='concourse-emmet'||id==='concourse-burns'||id==='concourse-cider')reliefFinish(material);
  const mesh=new T.Mesh(geometry,material);
  mesh.name=work.name;mesh.position.set(x,base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  geometry.addEventListener('dispose',()=>material.dispose());
  parent.add(mesh);
}
