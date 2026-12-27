import {meadowDetail} from './meadowDetail.js';
import {birdDetail} from './birdDetail.js';
import {diveProfiles} from './diveProfiles.js';
import {shoalSculpt} from './shoalSculpt.js';
import {greenTurtle} from './greenTurtle.js';
import {marineSculpt} from './marineSculpt.js';
// Original metre-scale illustrations. Scientific identity is independent of labels.
// Lengths derived from wing, culmen, tail or mass are approximations.
import {invertebrateSculpt} from './invertebrateSculpt.js';
export function animalSculpt(row,tri,compact=false){
 if(row?.[1]==='Danaus plexippus')return meadowDetail(row,tri,compact);
 if(row[5]==='Aves'){
   const figure=birdDetail(row,tri,compact);
   if(figure)return figure;
 }
 const [,name,,,kind,cl,fam,order,,traits]=row,gen=name.split(' ')[0];
 if(cl==='Actinopterygii'&&diveProfiles[row[0]]){
   const [length,tint]=diveProfiles[row[0]],scalePoint=p=>p.map(x=>x*length);
   shoalSculpt(name,fam,tint,(a,b,c,color)=>tri(scalePoint(a),scalePoint(b),scalePoint(c),color));
   return 'schooling fish';
 }
 if(name==='Chelonia mydas')return greenTurtle(tri);
 if(/^(Balaenopteridae|Eschrichtiidae|Phocidae|Phocoenidae|Otariidae|Delphinidae)$/.test(fam))return marineSculpt(row,tri);
 const ray=/Myliobatiformes|Rhinopristiformes/.test(order);
 const shark=/Carcharhiniformes|Heterodontiformes|Orectolobiformes/.test(order);
 if(!ray&&!shark&&['Insecta','Arachnida','Mollusca','Animalia'].includes(cl))return invertebrateSculpt(row,tri);
 let seed=1;
 for(const c of name)seed=Math.imul(seed^c.charCodeAt(0),16777619);
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
 const pick=arr=>arr[Math.floor(rnd()*arr.length)];
 const {cos,sin,PI,pow}=Math,black=0x1c2328,white=0xf0ead7,amber=0xd69640;
 const base=pick([0x97775e,0x79624d,0x6a5c4f,0xa18a76,0x605d58]),slate=0x515964,green=0x557843;
 const palette={
  Corvus:[0x1e2532,0x252835,0x303448,black],Turdus:[0x595649,0xbc6033,0x494640,amber],
  'Turdus merula':[black,black,0x313135,amber],Anas:[0x877764,0xbab0a1,0x255947,amber],
  'Branta canadensis':[0x685847,0xede2c2,black,black],Pelecanus:[white,white,white,amber],
  Egretta:[white,white,white,black],Ardea:[0x7d8f9e,white,0x9aaab5,amber],
  'Cardinalis cardinalis':[0xba3330,0xcf3c31,0xbc2824,0xff7543],Aphelocoma:[0x346399,0xddd4b5,0x31568c,black],
  'Cyanocitta stelleri':[0x244780,0x3665a5,0x1f2632,black],Phoenicopterus:[0xffafa1,0xffd9cf,0xffc2b9,black],
  'Pelecanus occidentalis':[0x635d56,0x796958,0xe4cfa0,0xd09549],Cyanocitta:[0x446da4,white,0x4175ad,black],Junco:[slate,white,0x333640,0xe5b094],
  Sialia:[0x306eb6,0xbe673d,0x2364ae,black],Zenaida:[0x967c69,0xd2b09c,0xa38b7c,black],
  Columba:[0x81848e,0xa1a4ae,0x4d6165,black],Larus:[0x8594a3,white,white,amber],
  'Buteo jamaicensis':[0x633d2c,0xe1d7b7,0x5f432f,black],'Calypte anna':[0x466531,0x9ca48e,0xb32b65,black],
  'Spinus psaltria':[0x31352a,0xdccb34,black,black],Poecile:[0x867e75,white,black,black],
 };
 let scale=1;
 const v=([x,y,z])=>[x*scale,y*scale,z*scale];
 const face=(a,b,c,color)=>tri(v(a),v(b),v(c),color);
 function solid(x,y,z,a,b,c,col,angle=0,n=7,s=4){
   function point(i,j){
    const p=PI*(j/s-.5),q=2*PI*i/n,dx=a*cos(q)*cos(p),dy=b*sin(p);
    return [x+dx*cos(angle)-dy*sin(angle),y+dy*cos(angle)+dx*sin(angle),z+c*sin(q)*cos(p)];
   }
   for(let j=0;j<s;j++)for(let i=0;i<n;i++){
    const p=point(i,j),q=point(i+1,j),r=point(i+1,j+1),t=point(i,j+1);
    if(j>0)face(p,t,q,col);
    if(j<s-1)face(q,t,r,col);
   }
 }
 function tube(a,b,r,t,col,n=5){
   const [x,y,z]=a.map((u,i)=>b[i]-u),l=Math.hypot(x,y,z),h=Math.hypot(x,y);
   if(!l)return;
   const u=h?[-y/h,x/h,0]:[1,0,0],w=[-z*u[1]/l,z*u[0]/l,(x*u[1]-y*u[0])/l];
   const p=(q,size,i)=>q.map((v,k)=>v+size*(u[k]*cos(2*PI*i/n)+w[k]*sin(2*PI*i/n)));
   for(let i=0;i<n;i++){
    face(p(a,r,i),p(a,r,i+1),p(b,t,i),col);
    if(t)face(p(b,t,i),p(a,r,i+1),p(b,t,i+1),col);
   }
 }
 const eye=(x,y,z,r)=>solid(x,y,z,r,r,r*.6,black,0,5,3);
 const sides=[-1,1];
 if(fam==='Macropodidae'){
   const grey=gen==='Macropus',fur=grey?0x8d8781:0x684733,dark=grey?0x4d4842:0x3b302a;
   scale=grey?1.24:.81;
   solid(0,.55,0,.341,grey?.183:.207,grey?.163:.176,fur,grey?1.08:.986,9,6);
   tube([.094,.775,0],[.217,.968,0],.106,.071,fur,7);
   solid(.24,.978,0,.137,.084,.078,fur,-.19);
   solid(.343,.956,0,.041,.043,.063,dark);
   for(const s of sides){
     eye(.267,.993,.074*s,.015);
     solid(.18,1.069,.051*s,.037,grey?.108:.084,.029,fur,.36,6,4);
     solid(-.033,.349,.125*s,.125,.221,.081,fur,-.58);
     tube([.05,.214,.135*s],[-.173,.063,.145*s],.068,.029,fur);
     solid(-.024,.031,.145*s,grey?.182:.154,.029,.035,dark,0,6,3);
     tube([.113,.704,.112*s],[.095,.498,.153*s],.047,.03,fur);
     tube([.095,.498,.153*s],[.261,.422,.145*s],.031,.016,dark);
   }
   tube([-.106,.326,0],[-.464,.091,0],.101,.053,fur,7);
   tube([-.464,.091,0],[grey?-.934:-.783,.034,0],.054,.007,dark);
   return 'macropod';
 }
 if(fam==='Spheniscidae'||fam==='Alcidae'){
   const penguin=fam==='Spheniscidae',little=gen==='Eudyptula',puffin=gen==='Fratercula';
   scale=penguin?(little?.313:.616):.33+(traits.mass||630)/8500;
   const coat=little?0x324969:black,width=.164+rnd()*.035;
   solid(0,.478,0,.404,.224,width,coat,1.29,9,6);
   solid(.109,.439,0,.318,.164,width*.95,white,1.26);
   solid(.133,.839,0,.158,.151,width*.81,coat);
   tube([.256,.828,0],[puffin?.487:.404,.79,0],puffin?.092:.052,puffin?.028:0,puffin?0xde6934:black);
   for(const s of sides){
     if(!little)solid(.164,.842,s*width*.675,.106,.085,.025,white,.1);
     eye(.196,.851,s*width*.806,.018);
     solid(-.071,.501,s*width,.083,.271,.039,coat,-.44);
     solid(.078,.043,s*.091,.12,.039,.073,little||puffin?amber:black);
     tube([.02,.244,.09*s],[.055,.047,.09*s],.054,.031,coat);
   }
   return penguin?'penguin':'auk';
 }
 if(fam==='Casuariidae'||fam==='Struthionidae'){
   const emu=gen==='Dromaius',coat=emu?0x69533d:0x29272a,skin=emu?0x4a5350:0xcc978a;
   scale=emu?1.69:2.25;
   solid(0,.47,0,.243,.175,.147,coat,.04,10,6);
   tube([.14,.511,0],[.231,.761,0],.076,.04,coat,7);
   tube([.231,.759,0],[.257,.939,0],.041,.028,skin,7);
   solid(.274,.941,0,.068,.053,.049,emu?black:0x847871);
   tube([.313,.941,0],[.385,.933,0],.031,0,skin);
   if(!emu)solid(-.211,.542,0,.112,.065,.121,white,-.45);
   for(const s of sides){
     eye(.303,.953,s*.043,.011);
     tube([.021,.413,.065*s],[-.046,.211,.065*s],.046,.019,skin);
     tube([-.046,.211,.065*s],[.024,.022,.065*s],.019,.012,skin);
     for(let j=0;j<(emu?3:2);j++)tube([.024,.02,.065*s],[.116,.01,.065*s+.025*(j-.5)],.012,0,skin);
     if(!emu)solid(.013,.445,s*.142,.141,.068,.024,white,.22);
     for(let j=0;j<6;j++)tube([.086-.046*j,.531,.114*s],[-.037-.041*j,.359,.123*s],.037,0,coat);
   }
   return 'ratite';
 }

 if(kind==='bird'){
   const flamingo=gen==='Phoenicopterus',pelican=gen==='Pelecanus',water=order==='Anseriformes'||pelican,wader=/Ardeidae|Gruidae|Ciconiidae|Threskiornithidae|Phoenicopteridae/.test(fam);
   const shore=order==='Charadriiformes'&&fam!=='Laridae',owl=order==='Strigiformes',parrot=order==='Psittaciformes';
   const raptor=owl||parrot||/Accipitriformes|Falconiformes/.test(order),swift=/Apodidae|Hirundinidae/.test(fam);
   const finch=/Fringillidae|Passerellidae|Cardinalidae/.test(fam),hummer=fam==='Trochilidae';
   const [back,breast,head,bill]=palette[name]||palette[gen]||(parrot?[green,0x8dba48,green,slate]:[base,pick([0xd8c3a4,white,0xbea384]),base,black]);
   const wing=(traits.wing||Math.cbrt(traits.mass||38)*24)/1000;
   scale=wing*(water?1.22:swift?.74:.96);
   const tail=(traits.tail?traits.tail*.001/scale:.54),beak=(traits.culmen?traits.culmen*.001/scale:finch?.099:.18);
   const thick=water?.345:owl?.36:.245+rnd()*.065,hip=(wader?.92:shore?.54:water?.13:.245)+thick;
   const angle=owl?1.04:water?.04:.25+rnd()*.27,neck=wader?.87:water?.39:.12;
   const hx=owl?.24:water?.56:.38+rnd()*.10,hy=hip+neck+(owl?.41:.21),hr=owl?.265+rnd()*.045:hummer?.167:.179+rnd()*.045;
   solid(0,hip,0,.53,thick,thick*.87,breast,angle,9,5);
   solid(-.05,hip+thick*.39,0,.475,thick*.72,thick*.83,back,angle);
   if(wader){
     const curve=[[.21,hip+.09,0],[.406,hip+.362,0],[.266,hip+.735,0],[hx,hy,0]];
     for(let j=0;j<3;j++)tube(curve[j],curve[j+1],.098-.012*j,.088-.012*j,flamingo?head:0xb8b6ad,8);
   }else tube([.21,hip+.09,0],[hx,hy,0],.2,hr*.78,head,8);
   solid(hx,hy,0,hr*1.08,hr,hr,head,0,9,5);
   if(/Cyanocitta|Cardinalis|Lophophanes|Upupa|Vanellus/.test(gen))tube([hx,hy+hr*.8,0],[hx-hr*.78,hy+hr*1.65,0],hr*.51,0,head);
   const tip=hx+hr*.86+beak;
   tube([hx+hr*.72,hy,0],[tip,hy-.026,0],hummer?.016:finch||raptor?.078:water?.066:.044,water?.043:raptor?.033:0,bill,6);
   if(gen==='Ardea'){
     solid(hx,hy+hr*.51,0,hr*.91,hr*.56,hr*.97,white);
     for(const side of sides)tube([hx+.077,hy+.071,.151*side],[hx-.331,hy+.003,.046*side],.039,0,black);
   }
   if(pelican)solid(hx+hr+beak*.35,hy-.073,0,beak*.49,.096,.066,amber,.08);
   if(flamingo)tube([tip-.021,hy-.016,0],[tip+.066,hy-.137,0],.041,.021,black);
   if(raptor)tube([tip,hy-.026,0],[tip-.02,hy-.106,0],.036,0,bill);
   for(const s of sides){
     eye(hx+hr*.43,hy+hr*.2,hr*.87*s,owl?.062:.033);
     solid(-.089,hip+.012,s*thick*.75,swift?.56:.412,thick*.58,.083,back,angle*.81,8,4);
     const tailColor=name==='Buteo jamaicensis'?0x9f4932:back;
     for(let i=0;i<3;i++){
       const root=[-.3,hip-.09,s*i*.038],end=[-.34-tail,hip-.1-tail*(swift?.1:.23),s*(i+1)*(swift?.069:.046)];
       tube(root,end,.056,.023,tailColor,4);
       const y=hip+thick*(.42-.26*i);
       tube([.08,y,s*thick*.95],[-.54-i*.04,y-.18,s*.135],.045,0,i===1&&/Poecile|Anas|Columba|Spinus/.test(gen)?white:back,4);
     }
     const knee=[-.11,hip*.37,s*.10],foot=[.023,.022,s*.12],leg=flamingo?0xd47071:water?amber:slate;
     tube([.048,hip-.12,s*.09],knee,.036,.019,leg);
     tube(knee,foot,.019,.016,leg);
     for(const t of [-1,0,1])tube(foot,[.163,.012,s*.12+.055*t],water?.032:.013,0,leg,4);
   }
   return wader?'long-necked wader':water?'waterfowl':owl?'owl':parrot?'parrot':raptor?'raptor':hummer?'hummingbird':shore?'shorebird':swift?'aerial insectivore':finch?'conical bill':'folded wings';
 }
 if(cl==='Actinopterygii'||shark||ray){
   const trout=name==='Oncorhynchus mykiss',long=/Syngnathidae|Anguillidae|Belonidae/.test(fam),flat=/Pleuronectidae|Paralichthyidae/.test(fam);
   scale=(ray?1.4:shark?1.16:/Salmonidae|Cyprinidae/.test(fam)?.4:long?.23:.142)*(.67+rnd()*.77);
   const d=ray?.058+rnd()*.023:long?.034+rnd()*.014:shark?.105:flat?.045:.105+rnd()*.108,w=ray?.26+rnd()*.163:flat?.22:long?.026+rnd()*.016:.076+rnd()*.036;
   const col=trout?0x667a60:pick([0x597773,0x52738e,0x86774f,0x7c8872,0x8f9d9c]),h=d+.085;
   solid(0,h,0,.41,d,w,col,0,10,6);
   solid(.04,h-d*.31,0,.35,d*.72,w*.86,0xc5c8b3);
   tube([-.24,h,0],[-.5,h,0],Math.min(w,d)*.79,.027,col,7);
   if(ray)tube([-.38,h,0],[-1.17,h-.045,0],.034,0,slate);
   else {
    for(const i of sides)face([-.46,h,0],[-.666,h+i*d*.98,0],[-.59,h,0],col);
    face([-.21,h+d*.65,0],[-.12,h+d*(shark?2.29:1.54),0],[.15,h+d*.81,0],slate);
   }
   for(const s of sides){
    face([.17,h,s*w*.65],[-.26,h-.04,s*w*(ray?1.41:2.1)],[-.07,h+.025,s*w*.84],col);
    eye(.294,h+d*.23,s*w*.62,.022);
    if(trout){
      solid(.017,h+.001,s*w*.917,.333,d*.139,w*.151,0xdc9197,0,10,4);
      for(let i=0;i<14;i++){
        const x=.22-rnd()*.446,y=.22+rnd()*.51;
        eye(x,h+y*d,s*w*Math.sqrt(Math.max(0,1-(x/.41)**2-y*y)),.008);
      }
    }else if(!long&&!ray)for(let i=0;i<5;i++)solid(.175-i*.083,h+.016,s*(w*.97-.009),.017,d*(.12+rnd()*.31),.011,slate,.19,4,2);
   }
   return ray?'ray':shark?'shark':long?'elongate fish':'fin and tail';
 }
 const snake=order==='Squamata'&&/Colubridae|Elapidae|Viperidae|Natricidae|Boidae|Pythonidae|Dipsadidae|Typhlopidae|Homalopsidae|Lamprophiidae|Leptotyphlopidae|Pareidae|Xenopeltidae|Psammodynastidae|Psammophiidae/.test(fam);
 if(snake||gen==='Anguis'){
   scale=.59+rnd()*.73;
   const point=t=>[(t-.5)*.71,.024+.049*t**12,.105*sin(9*t+1.8*rndPhase)];
   const rndPhase=rnd(),viper=fam==='Viperidae';
   for(let i=0;i<22;i++)tube(point(i/22),point((i+1)/22),.003+.018*Math.sin(i/9),.003+.018*Math.sin((i+1)/9),i%3?base:0x473832,7);
   const [x,y,z]=point(1);
   solid(x,y,z,.041,.023,viper?.038:.024,base);
   for(const s of sides)eye(x+.013,y+.008,z+s*.021,.005);
   return 'serpentine';
 }
 const mammal=cl==='Mammalia',frog=order==='Anura',turtle=order==='Testudines',croc=order==='Crocodylia',bat=order==='Chiroptera';
 const deer=/Cervidae|Bovidae|Camelidae/.test(fam),hare=order==='Lagomorpha',rodent=order==='Rodentia',squirrel=fam==='Sciuridae';
 const long=/Mustelidae|Talpidae/.test(fam),cat=fam==='Felidae',canine=fam==='Canidae',prim=order==='Primates';
 scale=mammal?(traits.mass?Math.cbrt(traits.mass/1000)*.327:rodent?.19:bat?.094:.46):frog?.043+rnd()*.052:croc?1.43:turtle?.21+rnd()*.14:.081+rnd()*.09;
 const fox=gen==='Urocyon'||gen==='Vulpes',grizzled=gen==='Urocyon',rust=0xb95e36,newt=gen==='Taricha';
 const color=grizzled?0x766e68:fox?rust:newt?0x63432c:mammal?base:pick([0x505d32,0x818957,0x77643d,0x756c59,0x597947]);
 const toad=fam==='Bufonidae',arboreal=/Hylidae|Rhacophoridae/.test(fam);
 const h=deer?.91:frog?.242+rnd()*.061:long?.242:mammal?.39+rnd()*.114:.183;
 const r=turtle?.29:long?.14:frog?(toad?.292:arboreal?.214:.248)+rnd()*.036:mammal?.213+rnd()*.042:.132;
 const x=deer?.59:.429,y=h+(deer?.49:prim?.39:mammal?.173:.052),snout=croc?.39:frog||prim||cat?.12:mammal?.202:.21;
 solid(0,h,0,frog?.359:.45,r,turtle?.32:r*.91,color,0,9,5);
 if(turtle){
   solid(-.05,h+.08,0,.45,.272,.345,0x4b4c32,0,9,5);
   for(let i=0;i<5;i++)solid(-.31+i*.132,h+.329-.75*(i*.132-.264)**2,0,.09,.035,.107,base,0,5,2);
 }
 tube([.268,h,0],[x,y,0],r*.69,mammal?.116:.08,color,7);
 solid(x,y,0,.19,frog?.16:mammal?.178:.098,frog?.242:.155,color,0,8,4);
 solid(x+snout*.59,y-.04,0,snout*.77,.085,.117,color);
 if(fox){
   solid(.241,h-.018,0,.265,.181,.196,white,.26);
   solid(x+.017,y-.054,0,.167,.114,.159,white,.21);
   for(const side of sides)solid(x-.053,y-.028,.127*side,.131,.114,.049,rust,.25);
 }
 if(newt)solid(.016,h-.063,0,.381,.08,.118,0xe48931);
 if(mammal)solid(x+snout*1.323,y-.014,0,.034,.029,.042,black);
 for(const s of sides){
   eye(x+.079,y+(frog?.126:.042),s*(frog?.174:.132),frog?.044:.027);
   if(newt)solid(x+.087,y+.021,s*.132,.037,.015,.022,0xe2b45d);
   if(mammal){
     const earH=hare?.31:bat?.166:deer?.125:.078+rnd()*.045;
     if(cat||canine||bat)tube([x-.054,y+.111,s*.085],[x-.091,y+.135+earH,s*.115],.078,0,color);
     else solid(x-.073,y+.119+earH*.48,s*.108,.059,earH*.73,.041,base,.4,6,3);
   }
   if(bat){
     const tip=[-.08,h+.41,s*1.22];
     for(let i=0;i<4;i++)face(tip,[.32-i*.205,h,s*.119],[.115-i*.205,h,s*.119],0x493e3c);
   }
   for(const dir of [-1,1]){
     const x0=.261*dir,z0=r*.61*s,back=dir<0,k=frog&&back?(toad?.181:.146):deer?.069:.089;
     const joint=[x0+(back?.095:-.065),h*.46,z0*(mammal?1.12:1.94)],foot=[x0+(frog&&back?-.16:.036),.042,z0*(mammal?1.11:2.15)];
     tube([x0,h,z0],joint,k,k*.59,fox?rust:color,6);
     tube(joint,foot,k*.57,k*.341,fox?rust:color,5);
     if(frog){
       for(let toe=-1;toe<=1;toe++){
         const tip=[foot[0]+.128,.019,foot[2]+toe*.065];
         tube(foot,tip,.015,.009,color,4);
         if(arboreal)solid(...tip,.023,.012,.022,color,0,4,2);
       }
     }
     solid(foot[0]+.039,.034,foot[2],deer?.054:.101,.035,k*.67,deer?slate:color,0,5,3);
   }
 }
 if(fox){
   tube([-.321,h+.05,0],[-.771,h-.148,.038],.102,.14,color,8);
   tube([-.771,h-.148,.038],[-1.074,h-.204,.094],.14,.032,grizzled?black:white,8);
   if(grizzled)tube([-.37,h+.135,0],[-.828,h-.011,.041],.022,.048,black,5);
 }else if(!frog&&!bat){
   const len=hare?.092:deer?.18:mammal?.39+rnd()*.41:.58+rnd()*.49;
   const p=[-.348,h,0],q=[-.385-len*.6,squirrel?h+.268:h*.69,0];
   tube(p,q,squirrel?.113:.082,squirrel?.143:.046,color,7);
   tube(q,[squirrel?-.38:-.36-len,squirrel?h+.547:h*.46,.056],squirrel?.143:.046,0,color,7);
 }
 return frog?'frog':turtle?'turtle':bat?'bat':croc?'crocodilian':deer?'ungulate':hare?'lagomorph':squirrel?'squirrel':mammal?'quadruped':'sprawling limbs';
}
