// Group reconstructions, not specimen identifications. All components feed the
// same vertex-colour mesh. A portrait can spend more facets than a dive batch.
import {greenTurtle} from './greenTurtle.js';
const {sin,cos,PI}=Math,tau=2*PI;
export function seaForm(kind,id,spec,{face,oval,tube,stitch,blade}){
  const fine=spec.portrait,n=fine?16:8,ink=0x162238,ivory=0xffebc6,teal=0x61c3ba;
  const shell=[0xde8761,0xd2624e,0x9f7380,0xba795a,0xcd9155][id%5];
  const gold=0xf8c355,blue=0x446586,sea=0x348e91;
  const dot=(p,r,c)=>oval(...p,r,r,r,c,fine?8:4);
  const rod=(a,b,r,c)=>tube(a,b,r,r*.56,c,5);
  const polar=(a,r,h)=>[r*cos(a),h,r*sin(a)];
  const sides=[-1,1];
  if(kind==='turtle'){greenTurtle(face);return}
  if(kind==='plesiosaur'||kind==='mosasaur'){
    const longNeck=kind==='plesiosaur',skin=0x567375;
    oval(0,0,0,.238,.082,.114,skin,n);
    const neck=longNeck?.52:.237;
    tube([.134,0,0],[neck,.054,0],.062,longNeck?.023:.058,skin,8);
    oval(neck+.033,.056,0,longNeck?.052:.126,longNeck?.027:.056,longNeck?.026:.063,skin,n);
    tube([-.132,0,0],[longNeck?-.33:-.49,-.023,0],.069,.009,skin,8);
    if(!longNeck)face([-.39,0,0],[-.535,.087,0],[-.496,-.079,0],skin);
    for(const s of sides){
      dot([neck+.031,.064,s*(longNeck?.024:.061)],.009,ink);
      for(const x of [-.136,.122]){
        const a=[x,-.016,s*.063],b=[x-.07,-.054,s*.214];
        tube(a,b,.041,.019,skin);
        face(a,b,[x-.196,-.066,s*(longNeck?.312:.236)],skin);
      }
    }
  }else if(kind==='limpet'){
    oval(0,.045,0,.49,.048,.34,sea,n);
    for(let j=0;j<30;j++){
      const point=i=>[.49*cos(i*tau/30),.066,.35*sin(i*tau/30)];
      const apex=[.1,.39,0];
      face(point(j),apex,point(j+1),j%3?shell:ivory);
      rod(apex,point(j),.009,shell);
    }
  }else if(kind==='annelid'||kind==='myriapod'||kind==='trilobite'){
    const tri=kind==='trilobite',legs=kind==='myriapod',centipede=spec.row.life?.cl==='Chilopoda';
    const count=tri?12:legs?15+id%6:26;
    const axis=t=>[t-.5,tri?.084:.071,tri?0:.095*sin(7*t)];
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,p=axis(t),width=tri?.28*(1-.55*(1-t)**3):legs?.065:.05;
      const r=width*(.57+.43*sin(t*PI)**.35);
      oval(...p,.78/count,r*(tri?.39:1),r,i%2?shell:0xaa735a,8);
      if(tri){
        oval(p[0],.155,0,.072,.062,r*.39,0x866c55,8);
        if(i===count-2)for(const s of sides)dot([p[0],.172,s*.127],.026,ink);
      }else if(legs)for(const s of sides){
        const knee=[p[0]-.02,.047,p[2]+s*r*1.48];
        rod(p,knee,.012,shell);
        rod(knee,[p[0]-.056,.006,p[2]+s*r*(centipede?3.4:1.8)],.009,shell);
        if(!i)rod(p,[p[0]-.21,.127,p[2]+s*.09],.009,ivory);
      }
    }
  }else if(kind==='orthocone'){
    tube([-.54,0,0],[.23,0,0],.008,.147,shell,12);
    for(let j=1;j<10;j++){
      const t=j/10,r=.011+.136*t;
      oval(-.54+.77*t,0,0,.012,r,r,ivory,10);
    }
    oval(.245,0,0,.132,.12,.126,0xb56849,n);
    for(let j=0;j<10;j++){
      const a=j*tau/10;
      rod([.31,.075*cos(a),.075*sin(a)],[.56,.15*cos(a),.15*sin(a)],.024,shell);
    }
  }else if(kind==='rotifer'||kind==='spore'||kind==='larvacean'){
    const rot=kind==='rotifer',tail=kind==='larvacean';
    oval(0,0,0,rot?.28:.18,.151,.132,teal,n);
    for(const s of sides){
      oval(.061,.03,s*.065,.081,.058,.064,ivory,n);
      if(rot){
        oval(.266,s*.079,0,.077,.089,.079,sea,n);
        for(let j=0;j<14;j++){
          const a=j*tau/14;
          rod([.3,s*.079+.074*cos(a),.074*sin(a)],[.389,s*.079+.1*cos(a),.1*sin(a)],.007,ivory);
        }
        rod([-.21,0,0],[-.44,.06*s,0],.039,teal);
      }
    }
    if(tail)for(let i=0;i<16;i++){
      const p=t=>[-.11-.7*t,.103*sin(t*7),0];
      tube(p(i/16),p((i+1)/16),.048-i*.0028,.0452-i*.0028,sea);
    }
  }else if(kind==='particle'){
    // Schematic only, not intended as a structural reconstruction.
    oval(0,0,0,.35,.35,.35,0x557eab,10);
    for(let j=0;j<38;j++){
      const y=1-2*(j+.5)/38,r=Math.sqrt(1-y*y);
      dot(polar(j*2.4,.34*r,.34*y),.044,teal);
    }
  }else if(kind==='imprint'){
    const spines=spec.row[1].startsWith('Hallucigenia'),wide=spec.row[1].startsWith('Dickinsonia');
    for(let j=0;j<24;j++){
      const x=j/24-.5,z=(wide?.33:.08)*Math.sqrt(1-4*x*x);
      for(const s of sides){
        rod([x,.05,0],[x-.033,.05,s*z],.024,shell);
        if(spines&&j%3===1){
          tube([x,.05,0],[x-.051,.29,s*.091],.016,0,ivory);
          rod([x,.05,0],[x+.031,-.108,s*.059],.016,shell);
        }
      }
    }
  }else if(kind==='tubeFossil'){
    const genus=spec.row[1].split(' ')[0];
    const p=t=>genus==='Microconchus'?[.41*t*cos(t*11),.41*t*sin(t*11),0]:
      genus==='Hamites'?[.36*cos(t*PI*2),.16*sin(t*PI*2)+.32*t,0]:[t-.5,0,0];
    const width=t=>genus==='Skolithos'?.084:.023+.091*t;
    for(let i=1;i<=36;i++)tube(p((i-1)/36),p(i/36),width((i-1)/36),width(i/36),i%3?ivory:shell,12);
  }else if(kind==='range'){
    // Where taxonomy cannot resolve anatomy, plot the actual reported cells.
    oval(0,0,0,.44,.44,.44,0x275478,32);
    for(const key of spec.cells||[]){
      const a=(key%360-179.5)*PI/180,b=(Math.floor(key/360)-89.5)*PI/180;
      dot([.448*cos(b)*sin(a),.448*sin(b),.448*cos(b)*cos(a)],.018,gold);
    }
  }else if(kind==='diatom'||kind==='radiolarian'){
    const rays=kind==='radiolarian',segments=30+(id%5)*4;
    oval(0,0,0,.395,rays?.39:.104,.395,0x58a4aa,32);
    for(let i=0;i<segments;i++){
      const a=i*tau/segments;
      if(rays){
        const y=1-(i+.5)*2/segments,r=Math.sqrt(1-y*y);
        const q=d=>polar(i*2.4,d*r,d*y);
        tube(q(.37),q(.58),.027,0,ivory);
        dot(q(.38),.035,0x1b5063);
      }else{
        rod(polar(a,.074,.105),polar(a,.38,.04),.01,ivory);
        for(let j=1;j<=5;j++)dot(polar(a,.08+j*.055,.111-.0026*j*j),.011,0x275d69);
        rod(polar(a,.389,.039),polar(a,.389,-.039),.015,gold);
      }
    }
  }else if(kind==='foram'){
    const linear=spec.row.life.cl==='Nodosariata';
    for(let i=0;i<15;i++){
      const t=i/14,r=.025+.14*t**2,a=t*9.8,d=.017+.206*t**1.7;
      const x=linear?t-.5:d*cos(a),y=linear?0:d*sin(a);
      oval(x,y,0,r*.92,r,r*.84,i%2?0xd89c64:ivory,16);
      for(let j=0;j<6;j++)dot([x+r*.63*cos(j),y+r*.63*sin(j),r*.64],r*.064,0x9d6e4c);
    }
  }else if(['cell','ciliate','microbe'].includes(kind)){
    const rodCell=kind==='microbe';
    oval(0,0,0,.4,.225,.23,rodCell?sea:0x569682,24);
    for(let i=0;i<32;i++){
      const a=i*tau/32;
      dot([.32*cos(a),.168*sin(a),.142],.023,i%3?teal:gold);
      if(kind==='ciliate')rod([.392*cos(a),.225*sin(a),0],[.46*cos(a+.07),.28*sin(a+.07),0],.008,ivory);
    }
    if(!rodCell)oval(.05,.01,.218,.117,.081,.025,0xd5b960,16);
    for(let j=0;j<2;j++){
      const p=t=>[-.37-.44*t,.065*sin(t*10+j*2),j*.07];
      for(let i=1;i<=18;i++)rod(p((i-1)/18),p(i/18),.009,teal);
    }
  }else if(['amphipod','isopod','copepod','bear','arthropod','insect','spider','ostracod'].includes(kind)){
    const cope=kind==='copepod',arch=kind==='amphipod',flat=kind==='isopod',spider=kind==='spider';
    const legs=kind==='bear'||spider?4:kind==='insect'?3:cope?5:7;
    const y=t=>arch?.12+.21*sin(t*PI):spider?.29:.15;
    const scale=spider?.45:1;
    for(let i=0;i<11;i++){
      const t=i/10,x=scale*(.34-.7*t),r=spider?.055:cope?.028+.105*(1-t):.073+.047*sin(t*PI);
      oval(x,y(t),0,scale*.089,flat?r*.62:r,flat?r*1.84:r,i%3?shell:0xf1b580,fine?10:6);
    }
    for(const s of sides){
      for(let j=0;j<legs;j++){
        const t=(j+.5)/legs,x=scale*(.32-.62*t),z=s*(spider?.33:flat?.24:.165),bend=(.5-t)*(spider?.57:.16);
        const k=[x+bend,y(t)+(spider?.13:-.045),z];
        rod([x,y(t),0],k,spider?.018:.022,shell);
        rod(k,[x+bend*1.35,.005,z*1.38],.014,ivory);
      }
      if(kind!=='bear'&&!spider){
        const k=[.48,y(0)+.11,s*.16];
        rod([.36,y(0),s*.043],k,.014,gold);
        rod(k,[cope?-.18:.69,y(0)+.23,s*(cope?.44:.22)],.009,ivory);
      }
      dot([.389*scale,y(0)+.042,s*.064],.027,ink);
      if(cope)rod([-.36,.15,0],[-.57,.17,s*.074],.012,ivory);
      if(kind==='ostracod')oval(-.02,.18,s*.097,.39,.21,.107,shell,n);
    }
  }else if(['colony','hydroid','hypha','vascular'].includes(kind)){
    const fungus=kind==='hypha',plant=kind==='vascular',c=plant?0x608648:fungus?ivory:shell;
    for(let i=0;i<7;i++){
      const a=i*2.4,h=.53+.36*sin(2.7*i+1+(id%37)*.13),end=polar(a,.31,h);
      rod([0,0,0],end,.034,c);
      for(let j=1;j<=5;j++){
        const u=j/6,p=polar(a,u*.31,u*h),q=polar(a+(j%2?.38:-.38),u*.31+.12,u*h+.135);
        if(plant){blade(p,q,.064,0x91b963);continue}
        rod(p,q,.018,c);
        if(kind==='colony'){
          for(let m=0;m<3;m++){
            const b=q.map((x,k)=>x+(p[k]-x)*m*.26);
            // At this scale a four-sided cup and contrasting mouth
            // replace two overlapping spheres per zooid.
            const [x,y,z]=b;
            const rim=[[x+.021,y+.014,z],[x,y+.014,z+.021],[x-.021,y+.014,z],[x,y+.014,z-.021]];
            for(let k=0;k<4;k++)face([x,y-.024,z],rim[k],rim[(k+1)%4],ivory);
            face(rim[0],rim[1],rim[2],0x88453a);
            face(rim[0],rim[2],rim[3],0x88453a);
          }
        }else dot(q,.023,fungus?0xe6ad6d:0xe7c898);
      }
    }
  }else if(['tunicate','barnacle','salp','comb'].includes(kind)){
    const fixed=kind==='tunicate'||kind==='barnacle',barn=kind==='barnacle';
    for(let i=0;i<(fixed?5:1);i++){
      const a=i*2.4,x=fixed?.29*cos(a):0,z=fixed?.28*sin(a):0,r=fixed?.154:.29;
      const h=fixed?(barn?.17:.38)+.09*cos(a):.7,b=fixed?0:-h*.5;
      if(barn)tube([x,b,z],[x,h,z],r,r*.54,0xb6a591,8);
      else oval(x,b+h*.5,z,r,h*.5,r,kind==='tunicate'?shell:teal,n);
      for(let j=0;j<(kind==='tunicate'?2:1);j++){
        const q=[x+j*r*.76,b+h*(1-j*.26),z];
        tube([x,q[1]-.13,z],q,r*.45,r*.38,ivory,8);
        oval(...q,r*.32,.009,r*.32,ink,8);
      }
      if(!fixed||barn)for(let k=0;k<8;k++){
        const ang=k*tau/8;
        if(barn)rod([x+r*cos(ang),0,z+r*sin(ang)],[x+.54*r*cos(ang),h,z+.54*r*sin(ang)],.012,ivory);
        else for(let j=1;j<12;j++)dot(polar(ang,r*sin(j*PI/12),.35*cos(j*PI/12)),.021,[ivory,gold,0x97d6ff][j%3]);
      }
    }
  }else if(kind==='brittle'||kind==='crinoid'){
    const feather=kind==='crinoid',steps=fine?14:7;
    oval(0,.056,0,.112,.043,.112,shell,n);
    for(let i=0;i<(feather?10:5);i++){
      const a=i*tau/(feather?10:5);
      const point=t=>polar(a+.24*sin(t*6+i),.063+.42*t,feather?.05+.55*t*t:.04);
      for(let j=1;j<=steps;j++){
        const t=j/steps,p=point(t);
        tube(point(t-1/steps),p,.028-.021*t,.026-.021*t,j%4?shell:ivory,fine?5:4);
        if(feather)for(const s of sides)rod(p,[p[0]+s*.064*sin(a),p[1]+.051,p[2]-s*.064*cos(a)],.009,gold);
      }
    }
  }else if(['slug','chiton','tusk','thread','ribbon','eel','snake'].includes(kind)){
    const thin=kind==='thread'||kind==='snake',eel=kind==='eel',slug=kind==='slug',tusk=kind==='tusk';
    let last;
    const count=fine?36:18;
    for(let i=0;i<=count;i++){
      const t=i/count,x=t-.5,r=tusk?.012+.134*t:(thin?.024:eel?.067:.157)*(.22+.78*sin(PI*t)**.44);
      const y=tusk?.34*(1-t)**2+.13:thin?.028:eel?.09:.074;
      const z=tusk||kind==='chiton'?0:(thin?.12:.046)*sin(t*9);
      const ring=Array.from({length:n},(_,k)=>[x,y+r*(kind==='ribbon'?.075:thin||eel||tusk?1:.52)*cos(k*tau/n),z+r*sin(k*tau/n)]);
      if(last)stitch(last,ring,tusk?i%4?ivory:shell:slug?0x7153b6:eel?sea:shell);
      if((i%2===0||!fine)&&t>.1&&t<.88&&slug)for(const s of sides)rod([x,y+.03,z+s*.068],[x-.031,y+.153,z+s*.096],.028,gold);
      last=ring;
    }
    if(kind==='chiton')for(let i=0;i<8;i++)oval(i*.105-.37,.123,0,.08,.05,.145-.005*(i-4)**2,i%2?0xa18d64:0x6b663f,n);
    if(slug)for(const s of sides)rod([.36,.11,.05*s],[.43,.24,.07*s],.02,gold);
    if(eel||kind==='snake')for(const s of sides)dot([.425,eel?.113:.038,(thin?.12:.046)*sin(.925*9)+s*(eel?.035:.012)],eel?.011:.006,ink);
  }else if(kind==='hermit'||kind==='nautilus'||kind==='pteropod'){
    const hermit=kind==='hermit',h=hermit?.27:0;
    oval(-.108,h,0,.316,.27,.22,ivory,n);
    for(const s of sides){
      for(let i=1;i<=32;i++){
        const p=j=>[-.12+.009*j*cos(j*.42),h+.008*j*sin(j*.42),s*(.226-.000132*j*j)];
        rod(p(i-1),p(i),.01+.00051*i,shell);
      }
      if(kind==='pteropod')blade([0,h,0],[.27,h+.29,s*.48],.17,teal);
      for(let i=0;i<4;i++){
        const p=[.21+i*.052,h+.04,s*(.31-i*.04)];
        rod([.12,h-.056,s*.1],p,.038,shell);
        rod(p,[p[0]+.07,h-.253,p[2]],.021,hermit?shell:ivory);
      }
      if(hermit){
        oval(.244,.18,s*.11,.139,.116,.103,shell,n);
        oval(.401,.185,s*.17,.104,.062,.072,shell,n);
        for(const t of sides)tube([.457,.185+.036*t,s*.17],[.559,.185+.019*t,s*.17],.033,.008,ivory);
      }
      rod([.18,h,0],[.29,h+.12,s*.053],.019,ivory);
      dot([.29,h+.12,s*.053],.031,ink);
    }
  }else if(kind==='cuttle'){
    oval(-.11,0,0,.345,.15,.208,shell,n);
    oval(.174,0,0,.167,.119,.164,0xdb9962,n);
    for(const s of sides){
      dot([.233,.054,s*.14],.038,ink);
      for(let i=0;i<5;i++)rod([.231,0,s*.028*i],[.53-.015*i,-.058,s*.046*i],.035,shell);
      for(let j=0;j<12;j++)blade([j*.05-.41,0,0],[j*.05-.36,.03*sin(j),s*(.084+.2*sin(j*PI/12))],.065,ivory);
    }
  }else if(kind==='ray'||kind==='flatfish'){
    const ray=kind==='ray';
    oval(.062,.069,0,.323,.068,.205,0x997a54,n);
    for(const s of sides){
      const tip=[-.09,.095,s*(ray?.54:.29)];
      for(let i=0;i<14;i++)face([.32-.04*i,.072,0],[.28-.04*i,.072,0],tip,i%2?0xb39369:0x997a54);
      dot([.256,.12,s*.068],.023,gold);dot([.26,.133,s*.068],.014,ink);
      if(!ray)face([-.23,.067,0],[-.423,.071,s*.107],[-.43,.07,0],shell);
    }
    if(ray)tube([-.13,.073,0],[-.78,.12,0],.044,.003,0x825946);
  }else if(['puffer','pipefish','whale','dolphin','seal','sirenian'].includes(kind)){
    const pipe=kind==='pipefish',fish=pipe||kind==='puffer',dolphin=kind==='dolphin',seal=kind==='seal';
    const r=pipe?.039:fish?.23:dolphin?.113:.148,c=fish?0xd19c4d:seal?0x906e5d:blue;
    oval(.086,0,0,.322,r,r*.86,c,n);
    oval(.118,-.39*r,0,.266,r*.64,r*.74,ivory,n);
    tube([.04,0,0],[-.402,0,0],r*.93,r*.18,c,12);
    if(pipe||dolphin)tube([.31,0,0],[.51,-.009,0],r*.39,r*.2,c,8);
    if(dolphin||kind==='whale')face([-.14,.05,0],[-.166,.204,0],[.022,.082,0],c);
    for(const s of sides){
      face([-.323,0,0],[-.51,fish?r*s:0,fish?0:.173*s],[-.454,0,0],c);
      face([.184,0,s*r*.76],[-.054,-r,s*r*1.62],[.069,-r*.45,s*r*.74],c);
      dot([.328,.22*r,s*r*.56],r*.103,ink);
      if(kind==='puffer')for(let i=0;i<10;i++)dot([.1+.19*cos(i*.628),.121*sin(i*.628),s*.16],.014,0x684a35);
    }
  }else if(['bird','reptile','mammal','frog'].includes(kind)){
    const bird=kind==='bird',frog=kind==='frog',c=bird?0xe8e7d9:frog?0x748d4d:0x816d52;
    oval(0,.23,0,.307,.153,.163,c,n);
    oval(.264,bird?.392:.265,0,.137,.119,.122,c,n);
    if(bird)tube([.337,.386,0],[.553,.349,0],.045,.008,gold);
    if(!frog)tube([-.184,.229,0],[-.56,.262,0],.106,.013,0x62574b);
    for(const s of sides){
      dot([.308,bird?.425:.315,s*.105],.019,ink);
      if(bird)oval(-.062,.267,s*.116,.264,.102,.064,blue,n);
      for(const x of bird?[-.05]:[-.17,.161]){
        rod([x,.197,s*.085],[x-.022,.025,s*.127],.04,bird?gold:c);
        oval(x+.01,.022,s*.13,.069,.019,.033,bird?gold:c);
      }
    }
  }else throw Error('Unsupported marine form '+kind);
}
