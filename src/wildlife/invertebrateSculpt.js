// Offline, metres, Y up, head toward +Z. Render thin wings double sided.
// Illustrative family silhouettes, exemplar markings and stable specimen
// variation. Sizes and colors are estimates. Fine appendages are simplified.
const {sin,cos,PI,sqrt}=Math,T=2*PI,sides=[-1,1],ink=0x25212a,cream=0xffedce;
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const tone=(c,k)=>Math.min(255,(c>>16)*k)<<16|Math.min(255,(c>>8&255)*k)<<8|Math.min(255,(c&255)*k)|0;
const sizes={
 'Danaus plexippus':.098,'Vanessa cardui':.063,'Vanessa atalanta':.061,'Papilio rutulus':.097,
 'Apis mellifera':.013,'Bombus vosnesenskii':.017,'Coccinella septempunctata':.007,
 'Phidippus audax':.012,'Latrodectus hesperus':.011,'Argiope aurantia':.022,
 'Ariolimax columbianus':.17,'Cornu aspersum':.046,'Aplysia californica':.24,
 'Mytilus californianus':.13,'Octopus rubescens':.23,'Octopus tetricus':.72,
 'Pisaster ochraceus':.23,'Dendraster excentricus':.08,'Limulus polyphemus':.4
};
const otherOrders=new Set('Decapoda Isopoda Actiniaria Xiphosurida Polydesmida Camarodonta Scolopendromorpha Balanomorpha Forcipulatida Scutigeromorpha Anthoathecata Echinolampadacea Valvatida Diadematoida Phyllodocida Julida Pollicipedomorpha'.split(' '));

export function invertebrateSculpt(row,tri){
 if(!row?.[1]||typeof tri!=='function')return null;
 const [,name,,,,group,f,o]=row,g=name.split(' ')[0];
 if(group==='Animalia'?!otherOrders.has(o):!['Insecta','Arachnida','Mollusca'].includes(group))return null;
 let seed=2166136261;
 for(const ch of name)seed=Math.imul(seed^ch.charCodeAt(0),16777619);
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const range=(a,b)=>a+(b-a)*rnd(),pick=a=>a[Math.floor(rnd()*a.length)];
 const brown=pick([0x583427,0x8c5b37,0x74503d,0x774535,0x61442c]),green=pick([0x78913c,0x55914a,0x9aa653,0x40754e]);
 const amber=pick([0xe7a13c,0xf5c54d,0xe68b2e]),red=pick([0xc43e25,0xe05931,0xb33922]);
 // Vary the head, limb, shell and body proportions independently of scale.
 const breadth=.92+(seed>>>0)/4294967296*.16;
 const reachRatio=.9+((Math.imul(seed,747796405)>>>0)/4294967296)*.2;
 let S;
 function size(a,b){S=sizes[name]||range(a,b)}
 const scaled=p=>[S*p[0],S*p[1],S*p[2]];
 const face=(p,q,r,c)=>tri(scaled(p),scaled(q),scaled(r),c);
 // Rounded segments with two latitude rings. Use a smaller single ring for spots and eyes.
 function oval(p,x,y,z,c,n=6,round=true){
  x*=breadth;z*=reachRatio;
  const top=add(p,0,y,0),base=add(p,0,-y,0);
  let u,v;
  for(let i=0;i<=n;i++){
   const a=T*(i%n)/n,dx=cos(a)*x,dz=sin(a)*z;
   const m=add(p,dx,round?y*.38:0,dz),l=round?add(m,0,-.76*y,0):m;
   if(i){
    face(u,top,m,c);face(v,l,base,tone(c,.78));
    if(round){face(v,u,l,c);face(u,m,l,c)}
   }
   u=m;v=l;
  }
 }
 function dot(p,r,c){oval(p,r,r,r,c,4,false)}
 // Tapered round links with a true triangle fan at a pointed end.
 function link(p,q,r,t,c=ink,n=3){
  const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],d=sqrt(x*x+y*y+z*z);
  if(d<1e-9)return;
  const m=sqrt(x*x+z*z),u=m?z/m:1,v=m?-x/m:0;
  const ring=(P,w,a)=>{
   const k=w*cos(a),j=w*sin(a)/d;
   return add(P,u*k+y*v*j,(z*u-x*v)*j,v*k-y*u*j);
  };
  let a=ring(p,r,0),b=ring(q,t,0);
  for(let i=1;i<=n;i++){
   const h=T*(i%n)/n,j=ring(p,r,h),k=t?ring(q,t,h):q;
   face(a,j,b,c);if(t)face(b,j,k,c);a=j;b=k;
  }
 }
 function limb(p,q,end,r,c=ink){
  link(p,q,r,r*.78,c);link(q,end,r*.78,0,c);
 }
 function eyes(p,x,y,z,r,c=ink){
  for(const s of sides)dot(add(p,s*x,y,z),r,c);
 }
 function feelers(p,l,w,club=false){
  for(const s of sides){
   const mid=add(p,w*.52*s,l*.34,l*.5),tip=add(p,w*s,l*.51,l);
   limb(p,mid,tip,l*.036);
   if(club)oval(tip,l*.065,l*.061,l*.135,ink,4,false);
  }
 }
 function pincers(p,s,r,c){
  oval(p,r,r*.6,r*1.14,c,5);
  for(const k of sides)limb(add(p,k*s*r*.48,0,r*.45),add(p,k*s*r*.52,r*.12,r*1.25),add(p,k*s*.13*r,r*.21,r*1.93),r*.39,c);
 }
 // Domed shell following an expanding spiral around a transverse or vertical axis.
 function shell(p,r,c,upright=false){
  r*=breadth;
  const rings=19,n=6;let old;
  for(let i=0;i<=rings;i++){
   const t=i/rings,a=-T*(upright?2.64:1.62)*reachRatio*(1-t),w=r*(.045+.49*t*t),d=r*(.05+.46*t*t);
   const next=[];
   for(let k=0;k<n;k++){
    const h=T*k/n,b=d+w*cos(h),lat=w*sin(h)+r*(1-t)*(upright?(f==='Turritellidae'?2.18:1.43):f==='Planorbidae'?.12:.47);
    next.push(upright?add(p,b*sin(a),lat,b*cos(a)):add(p,lat,-b*sin(a),b*cos(a)));
   }
   if(i)for(let k=0;k<n;k++){
    const j=(k+1)%n,col=tone(c,k===1||k===4?.65:.9+(i%2)*.1);
    face(old[k],next[k],old[j],col);face(old[j],next[k],next[j],col);
   }
   old=next;
  }
 }
 if(group==='Insecta'){
  const lep=o==='Lepidoptera',odon=o==='Odonata',beetle=o==='Coleoptera',ant=f==='Formicidae',bee=f==='Apidae',
   fly=o==='Diptera',wasp=o==='Hymenoptera'&&!ant&&!bee,grass=o==='Orthoptera',mantis=o==='Mantodea',
   stick=o==='Phasmida',bug=o==='Hemiptera',skate=f==='Gerridae',lady=f==='Coccinellidae',stag=f==='Lucanidae',
   leaf=f==='Phylliidae',hopper=f==='Tettigoniidae',ear=o==='Dermaptera',bumble=g==='Bombus',cicada=f==='Cicadidae';
  // Field marks: https://hort.extension.wisc.edu/articles/rove-beetles-staphylinidae/
  // Separate the wing covers from the abdomen, including the exposed
  // flexible segments of a rove beetle. Both sides share one set of ratios.
  const rove=f==='Staphylinidae',weevil=f==='Curculionidae',scarab=f==='Scarabaeidae';
  const runner=f==='Carabidae',jewel=f==='Buprestidae',longhorn=f==='Cerambycidae';
  const crane=/^(Limoniidae|Tipulidae|Pediciidae)$/.test(f),mosquito=f==='Culicidae';
  const hopperWing=f==='Cicadellidae',caddis=o==='Trichoptera',thrips=o==='Thysanoptera';
  const aphid=f==='Aphididae',flea=o==='Siphonaptera',silver=o==='Zygentoma'||o==='Archaeognatha';
  const damselfly=odon&&/^(Coenagrionidae|Calopterygidae|Lestidae|Euphaeidae|Platycnemididae)$/.test(f);
  const butterfly=lep&&/^(Nymphalidae|Pieridae|Papilionidae|Hesperiidae|Lycaenidae|Riodinidae)$/.test(f);
  const blue=pick([0x3087ae,0x57b8ce,0x29758b]);
  const body=odon?(/^(Sympetrum|Crocothemis)$/.test(g)?red:pick([green,blue,blue])):mantis||leaf||hopper?green:
   g==='Xylocopa'||ant||bee||wasp||fly||lep?ink:beetle?pick([0x283633,0x285559,ink,brown]):grass?pick([green,brown]):brown;
  if(lep){
   size(...(f==='Saturniidae'?[.085,.145]:f==='Papilionidae'?[.071,.115]:f==='Lycaenidae'?[.023,.039]:butterfly?[.04,.075]:[.021,.059]));
  }else if(odon)size(...(damselfly?[.03,.046]:[.036,.079]));
  else if(lady||ant)size(.004,.01);
  else if(stick||mantis)size(.05,.115);
  else if(stag||grass||cicada)size(.023,.054);
  else if(bee)size(.011,.022);
  else if(fly)size(.006,.014);
  else size(.009,.025);
  // Lepidopteran scale is wingspan. Other insect scale is approximate body length.
  const slender=stick||mantis||skate,slim=slender||odon||mosquito||crane||thrips;
  const h=lep?.071:crane?.32:mosquito?.24:slender?.22:odon?.13:lady?.204:range(.144,.193);
  const head=[0,h+(mantis?.245:stick?.045:0),lep?.126:odon?.404:.391];
  const chest=[0,h,lep?.056:odon?.29:mantis?.093:.199];
  const abd=[0,h+(grass?.036:0),lep?-.076:odon?-.098:ant||wasp?-.27:-.152];
  const width=rove?.113:scarab?.269:jewel||longhorn||hopperWing?.149:runner?.184:flea?.061:aphid?.19:lep?(butterfly?.031:.047):slim?.045:lady?.321:leaf?.19:bee?.163:ant?.123:beetle?.218:grass?.112:.154;
  const radius=lep?.039:odon?.074:mantis?.087:stick?.052:lady?.111:.106;
  oval(head,radius,radius*.84,radius*.94,lady?ink:body);
  eyes(head,radius*.72,radius*.21,radius*.51,radius*(odon||fly?.63:.31),odon?0x193931:fly?0x742925:0x100f15);
  if(weevil||mosquito){
    const tip=add(head,0,weevil?-.09:.02,(weevil?.213:.36)*reachRatio);
    link(head,tip,weevil?.049:.009,weevil?.028:.001,body,6);
    if(weevil)feelers(mix(head,tip,.72),.137,.084,true);
  }
  if(!odon&&!weevil)feelers(head,caddis?.59:lep?.118:f==='Cerambycidae'?.81:grass&&f!=='Acrididae'?.62:fly?.056:.196,lep?.083:fly?.05:.206,butterfly);
  oval(chest,lep?.041:slim?.072:lady?.234:.145,lep?.04:slim?.067:.127,lep?.074:.132,bumble?amber:body);
  if(mantis||stick)link(chest,head,.054,.039,body,5);
  if(ant||wasp)link(chest,abd,.043,.024,body,5);
  for(const s of sides)for(let i=0;i<3;i++){
   const j=1-i,l=crane?.87:mosquito?.585:runner?.445:lep?.147:odon?.178:skate?.86:slender?.53:.34;
   const p=add(chest,s*l*.125,-l*.099,(lep?.034:.087)*j);
   const k=add(p,s*l*.65,l*.22,l*.48*j);
   const end=[s*l*(i===1?1.18:.957),.004,chest[2]+l*.99*j];
   if((grass||flea)&&i===2){
    const knee=add(p,s*.184,.234,-.41),heel=[s*.227,.032,-.122];
    link(p,knee,.093,.034,body,5);link(knee,heel,.025,.017,brown);link(heel,add(heel,s*.02,-.023,-.19),.017,0,brown);
   }else if(mantis&&i===0){
    const wrist=add(head,s*.146,-.044,.175),elbow=add(p,s*.135,.04,.092);
    link(p,elbow,.024,.04,body);link(elbow,wrist,.043,.032,body,5);link(wrist,add(wrist,-s*.024,-.196,-.066),.027,0,body);
   }else limb(p,k,end,lep?.007:slim?.013:.021,slender||grass?body:ink);
  }
  if(lep){
   oval(abd,width*.78,width*.71,butterfly?.113:.144,body);
   const tail=(f==='Papilionidae'&&g!=='Parnassius'&&name!=='Battus polydamas')||g==='Actias';
   const monarch=g==='Danaus'||name==='Limenitis archippus',white=f==='Pieridae',tiger=/^(rutulus|glaucus|eurymedon|machaon|xuthus|zelicaon)$/.test(name.split(' ')[1]);
   const stripe=/^(Limenitis|Neptis|Adelpha)$/.test(g)&&!monarch;
   const eyespot=/^(Junonia|Mycalesis|Antheraea|Saturnia|Actias)$/.test(g)||name==='Aglais io';
   const orange=monarch||/^(Vanessa|Argynnis|Polygonia|Melitaea|Dione|Phyciodes)$/.test(g);
   const color=monarch?0xf88321:g==='Actias'?0xa7ce99:stripe||name==='Vanessa atalanta'?ink:orange?0xde7234:
    white?(/^(Colias|Eurema)$/.test(g)?0xf6d84d:0xfff7d9):f==='Papilionidae'?(tiger?0xf2d162:ink):
    f==='Lycaenidae'||g==='Morpho'?pick([0x649ed4,0x9289ce,0x5080a4]):butterfly?pick([brown,amber,red]):pick([brown,0xba9977,0xb0a78e,0x766760]);
   const rise=range(.047,.138),length=range(.91,1.1),hawk=f==='Sphingidae';
   for(const s of sides)for(const fore of [false,true]){
    const p=add(chest,.014*s,fore?.021:.009,fore?.028:-.052);
    // Sweep each wing from costa to trailing edge. Dark wedges are vein shadows.
    const raw=fore?[[.08,.065],[.223,.126],[.389,.183],[.486,.171],[.435,.049],[.363,-.051],[.265,-.092],[.111,-.083]]:
      [[.1,.017],[.266,-.008],[.356,-.065],[.343,-.158],[.281,-.224],[.177,-.248],[.087,-.197],[.052,-.083]];
    const bounds=raw.map(([x,z],i)=>{
     const d=g==='Polygonia'&&i%2?.93:1;
     return add(p,s*x*d*(hawk&&!fore?.78:1),rise*x*2+.016*sin(i*.7),z*length-(butterfly?0:x*(hawk?.6:.331)));
    });
    for(let i=0;i<bounds.length-1;i++){
     const a=bounds[i],b=bounds[i+1],A=mix(p,a,.59),B=mix(p,b,.59),u=mix(p,a,.842),v=mix(p,b,.842);
     const band=stripe?cream:name==='Vanessa atalanta'?red:monarch?color:tiger&&i%2?ink:f==='Papilionidae'&&!tiger?blue:tone(color,1.11);
     const edge=butterfly?(white&&i>4?cream:ink):tone(color,.75);
     face(p,A,B,tiger&&i%3===0?ink:tone(color,.88+.08*(i%3)));
     face(A,u,B,band);face(u,v,B,band);face(u,a,b,edge);face(u,b,v,edge);
     if(monarch||i%3===0)face(add(p,0,.001,0),add(a,0,.001,0),add(mix(a,b,.08),0,.001,0),edge);
     if((monarch||orange||stripe)&&i%2===0)dot(add(mix(u,b,.49),0,.004,0),.008,cream);
    }
    if(tail&&!fore){
     const q=add(bounds[4],-.043*s,-.024,g==='Actias'?-.225:-.118);
     face(bounds[4],q,mix(bounds[4],bounds[5],.54),color);
    }
    if(eyespot||white&&fore){
     const spot=add(mix(p,bounds[3],.64),0,.006,0);
     oval(spot,.042,.005,.04,ink,6,false);
     if(eyespot)oval(add(spot,0,.005,0),.025,.005,.024,amber,5,false);
    }
   }
   return tail?'tailed lepidopteran':butterfly?'butterfly':hawk?'hawk moth':'moth';
  }
  if(odon){
   const r=(damselfly?.018:.034)*breadth;
   for(let i=0;i<9;i++){
    const p=add(chest,0,.021*sin(i*.48),-.084*i*reachRatio-.046),q=add(chest,0,.021*sin((i+1)*.48),-.084*(i+1)*reachRatio-.046);
    link(p,q,r,r*.87,i===8?ink:body,5);link(mix(p,q,.86),q,r*.96,r,ink,4);
   }
  }else{
   const chitin=lady?(g==='Chilocorus'||g==='Exochomus'?ink:g==='Illeis'||g==='Psyllobora'?amber:red):body;
   const high=scarab?.19:rove?.082:hopperWing?.074:flea?.158:lep?.031:slim?.047:lady?.218:beetle?.148:bee?.144:grass?.115:.099;
   const len=wasp||ant?.217:rove?.31:aphid?.257:.348;
   oval(abd,width,high,len,chitin,lady?10:7);
   if(rove||silver){
     for(let j=0;j<6;j++){
       const taper=1-j*.092;
       oval(add(abd,0,.007*j,-.012-j*.068),width*taper,high*taper,.068,j%2?body:tone(body,1.27),6);
     }
     if(silver)for(const s of [-1,0,1])link(add(abd,0,.04,-.34),add(abd,.134*s,.074,-.67),.009,0,cream);
   }
   if(aphid)for(const s of sides)link(add(abd,.093*s,.054,-.145),add(abd,.118*s,.142,-.21),.019,.011,ink);
   if(caddis||hopperWing||thrips){
     const spread=thrips?.061:hopperWing?.139:.188;
     for(const s of sides){
       const a=add(chest,0,.148,.033),b=add(chest,s*spread,0,.025);
       const p=add(abd,0,.119,-.426),q=add(abd,s*spread*.54,-.01,-.392);
       face(a,b,p,body);face(b,q,p,tone(body,1.38));
       link(a,p,.009,.005,tone(body,1.55));
     }
   }
   if(beetle||ear||grass||bug&&!aphid&&!hopperWing||o==='Blattodea'){
    for(const s of sides){
     const e=add(abd,s*width*.44,high*.39,rove?.199:0);
     oval(e,width*.553,high*.69,len*(rove?.391:.923),rove?tone(chitin,1.42):chitin,7);
     if(jewel||runner||scarab){
       const edge=tone(chitin,jewel?1.6:.73);
       for(const stripe of [.25,.59]){
         const p=add(abd,s*width*stripe,high*.92,len*.159);
         link(p,add(p,0,-.037,-len*.77),.008,.004,edge);
       }
     }
     if(lady&&g!=='Cycloneda'){
      const n=name==='Adalia bipunctata'?1:g==='Psyllobora'?8:3;
      for(let j=0;j<n;j++){
       const a=j*T/n;
       const pos=add(e,width*.229*cos(a),high*(n===1?.54:.528),len*.54*sin(a));
       oval(pos,.054,.038,.057,chitin===ink?red:ink,4,false);
      }
     }
     if(ear||stag){
      const p=add(stag?head:abd,s*.062,0,stag?.056:-.305),t=stag?1:-1;
      limb(p,add(p,s*.096,.018,t*.165),add(p,-s*.049,.052,t*.263),.042,ink);
     }
    }
    if(name==='Coccinella septempunctata')dot(add(abd,0,.164,.168),.052,ink);
   }
   if((bee&&g!=='Xylocopa')||wasp||f==='Syrphidae'){
    const n=bumble?2:4;
    for(let i=0;i<n;i++){
     const t=(i+.5)/n-.5,r=1.12-Math.abs(t)*.65;
     oval(add(abd,0,0,len*t*1.51),width*r,high*r,len*.154,bumble&&i===0&&g==='Bombus'&&name==='Bombus terrestris'?cream:amber,6,false);
    }
   }
  }
  if(odon||fly||bee||wasp||cicada||o==='Neuroptera'||o==='Mecoptera'||o==='Plecoptera'){
   const span=odon?(damselfly?.51:.77):fly?.487:.432,wing=f==='Calopterygidae'?0x296078:pick([0x9ababb,0xbbcbca,0xbccbd4]);
   for(const s of sides)for(let i=0;i<(fly?1:2);i++){
    const p=add(chest,.043*s,.061,-.095*i),r=span*(1-i*.143),back=odon?i*.24:.49+i*.148;
    const q=add(p,s*r,.088,-back),mid=mix(p,q,.57);
    const a=add(mid,s*.023,.023,odon?.071:.137),b=add(mid,-s*.052,-.008,odon?.115*(-1):-.12);
    const l=add(q,-s*.061,0,.054),v=add(q,-s*.04,0,-.044);
    face(p,a,b,wing);face(a,l,b,wing);face(l,v,b,tone(wing,1.06));face(l,q,v,wing);
    link(p,a,.006,.004,brown);link(a,l,.004,.002,brown);
   }
  }
  return odon?damselfly?'damselfly':'dragonfly':lady?'ladybird':beetle?'beetle':ant?'ant':bee?'bee':wasp?'wasp':fly?'fly':mantis?'mantis':stick?leaf?'leaf insect':'stick insect':grass?'jumping insect':ear?'earwig':cicada?'cicada':bug?'true bug':'six-legged insect';
 }
 if(group==='Arachnida'){
  // https://extension.umn.edu/garden-and-home/home-maintenance/household-insects/pseudoscorpions
  const harvest=o==='Opiliones',pseudo=o==='Pseudoscorpiones';
  const acari=/^(Sarcoptiformes|Trombidiformes|Mesostigmata|Opilioacarida|Holothyrida)$/.test(o);
  const mite=f==='Eriophyidae',tick=o==='Ixodida',jump=f==='Salticidae',scorp=o==='Scorpiones',widow=g==='Latrodectus',
   web=f==='Nephilidae'||g==='Argiope',chunky=f==='Theraphosidae',crab=f==='Thomisidae';
  size(...(acari&&!mite?[.00024,.0012]:pseudo?[.002,.005]:mite?[.00014,.00027]:tick?[.002,.005]:chunky?[.045,.066]:scorp?[.024,.043]:web?[.016,.032]:jump?[.004,.012]:[.006,.018]));
  const c=widow||g==='Phidippus'?0x19191e:g==='Misumena'?0xeee182:g==='Peucetia'?green:web?amber:brown;
  const body=[0,.168,.184],abd=[0,.189,-.159],w=jump?.199:web?.159:widow?.276:.235;
  if(harvest)oval([0,.165,.016],.177,.151,.275,c,9);
  else if(mite||tick||acari)oval([0,.123,0],mite?.115:.336,.123,.479,c,9);
  else{
   oval(body,jump?.234:.16,.151,.243,c,7);
   oval(abd,w,w*.9,.33,name==='Phidippus johnsoni'?red:c,9);
   if(web){
    for(let i=-2;i<=2;i++)oval(add(abd,0,.113-.014*i*i,i*.11),w*(.91-.121*i*i),.032,.026,ink,5,false);
   }else if(name==='Latrodectus hasselti')oval(add(abd,0,.225,0),.051,.039,.187,red,6,false);
   else if(g==='Araneus'||name==='Phidippus audax'){
    for(let i=-1;i<=1;i++)dot(add(abd,.072*i,w*.81,.089-Math.abs(i)*.14),.034,cream);
   }
  }
  const reach=(harvest||f==='Pholcidae'?1.65:acari?.45:web?1.37:tick?.561:jump?.56:scorp?.532:range(.77,1.12))*reachRatio;
  for(const s of sides){
   for(let i=0;i<(mite?2:4);i++){
    const j=1.5-i,r=reach*(1-.106*Math.abs(j))*(crab&&i<2?1.42:1);
    const p=add(body,.084*s,-.044,j*.088),k=add(p,s*r*.55,.245,r*j*.287),a=add(p,s*r*.79,.119,r*j*.442);
    const rad=harvest||f==='Pholcidae'?.011:chunky?.072:jump?.038:tick?.046:.024;
    link(p,k,rad,rad*.78,c);link(k,a,rad*.82,rad*.63,web?ink:c);link(a,[s*r,.004,r*j*.676+.17],rad*.67,0,c);
   }
   if(scorp||pseudo){
    const q=add(body,s*.391,.023,.392);
    link(body,q,.047,.073,c);pincers(q,s,.105,c);
   }else if(!mite&&!tick){
    dot(add(body,.069*s,.046,.184),jump?.075:.038,0x100f16);
    dot(add(body,.154*s,.051,.135),jump?.036:.018,ink);
    oval(add(body,.067*s,-.059,.211),.052,.051,.079,g==='Phidippus'?0x2c9781:c,5,false);
   }
  }
  if(scorp){
   let p=add(abd,0,0,-.201);
   for(let k=1;k<=6;k++){
    const t=k*PI/6,q=add(abd,0,.341*(1-cos(t)),-.2-.39*sin(t));
    link(p,q,.093,.071,c,5);p=q;
   }
   link(p,add(p,0,-.123,.199),.061,0,ink,5);
  }
  return harvest?'harvestman':pseudo?'pseudoscorpion':mite?'gall mite':acari?'mite':tick?'tick':scorp?'scorpion':jump?'jumping spider':web?'orb weaver':'spider';
 }
 if(group==='Mollusca'){
  if(/^(Myopsida|Sepiida|Octopoda|Spirulida)$/.test(o)){
   const oct=o==='Octopoda',cut=o==='Sepiida',c=oct?red:cut?brown:0xd49588;
   size(...(cut?[.24,.49]:o==='Spirulida'?[.035,.056]:[.18,.36]));
   const q=[0,.16,.056];oval(q,.115,.085,.116,c,8);
   oval([0,.19,-.192],oct?.17:cut?.157:.086,oct?.17:.102,.279,c,9);
   if(!oct)oval([0,.174,cut?-.196:-.351],.211,.031,cut?.252:.109,tone(c,1.28),8);
   eyes(q,.109,.039,.045,.035);
   for(let i=0;i<(oct?8:10);i++){
    const a=i*PI/4,t=oct?a:(i-4.5)*.115,L=i>=8?.609:.407;
    const k=add(q,sin(t)*L*.64,-.075,cos(t)*L*.64);
    const b=add(k,sin(t+.42)*L*.3,-.04,cos(t+.42)*L*.3);
    link(q,k,oct?.051:.024,.019,c,5);limb(k,b,add(b,.057*cos(t),.037,.04*sin(t)),.021,c);
   }
   return oct?'octopus':cut?'cuttlefish':'squid';
  }
  if(/^(Unionida|Venerida|Cardiida|Mytilida|Pectinida)$/.test(o)){
   size(.036,.108);
   const mussel=o==='Mytilida'||o==='Unionida',c=mussel?0x383544:0xb99974;
   for(const s of sides)oval([0,.182+s*.068,0],mussel?.22:.387,.115,.493,c,10);
   for(let i=-4;i<=4;i++){
    const a=i*.212*breadth;
    limb([0,.228,-.327],[sin(a)*.221,.353,.027],[sin(a)*.292,.237,.436*cos(a)],.011,tone(c,1.36));
   }
   return mussel?'mussel':'bivalve';
  }
  if(/^(Nacellida|Lepetellida|Siphonariida)$/.test(o)){
   size(.022,.057);oval([0,.049,0],.36,.049,.49,brown,12);
   for(let i=0;i<16;i++){
    const edge=k=>[.367*sin(k*T/16),.059,.49*cos(k*T/16)];
    face(edge(i),edge(i+1),[0,.314,.104],i%2?0x9d9075:0x76644b);
   }
   return 'limpet';
  }
  const slug=/^(Ariolimacidae|Limacidae|Agriolimacidae|Arionidae|Milacidae|Veronicellidae|Philomycidae)$/.test(f),nud=/^(Chromodorididae|Discodorididae|Dorididae|Flabellinidae|Aplysiidae|Polyceridae)$/.test(f)||o==='Nudibranchia'||o==='Aplysiida'||o==='Cephalaspidea'||g==='Elysia';
  const whelk=/^(Neogastropoda|Littorinimorpha)$/.test(o)||/^(Achatinidae|Bulimulidae|Orthalicidae|Lymnaeidae|Epitoniidae|Turritellidae|Conidae|Muricidae|Cerithiidae|Pyramidellidae)$/.test(f);
  const c=g==='Ariolimax'?0xe6c62d:g==='Rostanga'?red:g==='Elysia'?green:g==='Doris'?0xecd357:nud?pick([cream,red,brown]):0x99764e;
  size(...(slug?[.067,.144]:nud?[.025,.072]:[.014,.057]));
  const p=[0,.108,.296];oval([0,.086,-.055],nud?.202:.111,.085,.452,c,8);
  oval(p,.12,.097,.137,c);
  for(const s of sides){
   const q=add(p,s*.121,.178*reachRatio,.092);
   link(p,q,.021,.009,c,4);dot(q,.023,nud?amber:ink);
   link(p,add(p,s*.124,.052,.157),.018,0,c);
  }
  if(nud){
   oval([0,.147,-.047],.162,.126,.322,c,9);
   for(let i=0;i<8;i++){
    const a=T*i/8;link([0,.203,-.217],[.079*cos(a),.332,-.217+.079*sin(a)],.026,.013,tone(c,.81));
   }
  }else if(!slug){
   oval([0,.247,-.09],.209,.19,.225,brown,7);
   shell([0,.297,-.08],.277,g==='Janthina'?0x8767a8:g==='Cepaea'?0xe3bf5f:0xc99761,whelk);
  }else{
   oval([0,.144,.124],.133,.077,.162,c,7);
   if(g==='Limax')for(let i=0;i<11;i++)dot([range(-.078,.078),.165,range(-.31,-.017)],.023,ink);
  }
  return nud?'sea slug':slug?'slug':whelk?'spired shell':'coiled snail';
 }
 if(o==='Decapoda'||o==='Xiphosurida'){
  const long=/^(Cambaridae|Cambaroididae|Astacidae|Palinuridae)$/.test(f),horseshoe=o==='Xiphosurida',hermit=f==='Paguridae',mole=f==='Hippidae';
  const c=g==='Cancer'?red:horseshoe?0x575147:pick([red,brown,0x65564e]);
  size(...(horseshoe?[.24,.45]:long?[.115,.275]:[.036,.122]));
  const p=[0,.173,.056],w=long?.139:mole?.19:horseshoe?.254:.418;
  oval(p,w,.148,horseshoe?.241:.286,c,10);eyes(p,w*.62,.086,.222,.034);
  if(horseshoe){
   oval([0,.161,-.186],.186,.087,.156,c,8);
   link([0,.147,-.258],[0,.113,-.718],.043,0,c,6);
  }
  if(long){
   for(let i=0;i<5;i++)oval([0,.154-i*.009,-.194-.06*i],.13-i*.009,.092,.067,c,6,false);
   for(let k=-1;k<=1;k++)oval([k*.087,.088,-.528],.071,.032,.099,c,5,false);
   feelers([0,.213,.27],.48,.279);
  }
  if(hermit)shell([0,.341,-.101],.397,0xc1a16d);
  for(const s of sides){
   for(let j=0;j<4;j++){
    const root=add(p,w*.61*s,-.035,.071-.067*j),l=(horseshoe?.129:long?.234:.465)*reachRatio;
    limb(root,add(root,s*l*.601,.043,(1.5-j)*.067),[s*(w*.61+l),.005,.01+(1.5-j)*.223],.039,c);
   }
   if(!horseshoe&&!mole&&f!=='Palinuridae'){
    const k=add(p,w*1.21*s,.018,.173),q=add(k,-s*.08,.037,.26);
    link(p,k,.064,.057,c,4);link(k,q,.052,.063,c,4);
    pincers(q,s,hermit&&s<0?.149:.088,f==='Sesarmidae'?0xb26d86:c);
   }
  }
  return horseshoe?'horseshoe crab':long?'long-tailed decapod':hermit?'hermit crab':'crab';
 }
 if(o==='Camarodonta'||o==='Diadematoida'){
  const l=o==='Diadematoida',c=g==='Mesocentrotus'?0xb64339:l?ink:0x653e7c;
  size(...(l?[.24,.44]:[.081,.175]));const p=[0,.292,0],r=l?.181:.317;
  oval(p,r,r*.84,r,c,12);
  for(let i=0;i<93;i++){
   const a=i*2.39996323,h=i/93*1.53-.541,k=sqrt(1-h*h),d=range(.416,.516);
   const at=t=>add(p,t*k*sin(a),h*t,t*k*cos(a));
   link(at(r*.65),at(d),l?.01:.022,0,tone(c,range(.71,1.28)));
  }
  return 'sea urchin';
 }
 if(/^(Forcipulatida|Valvatida|Echinolampadacea)$/.test(o)){
  const flat=o==='Echinolampadacea',c=flat?0x694665:g==='Dermasterias'?red:name==='Pisaster brevispinus'?0xe29f9d:0xc97331;
  size(.154,.331);const p=[0,flat?.057:.086,0];
  oval(p,flat?.483:.166,flat?.057:.086,flat?.49:.166,c,15);
  for(let k=0;k<5;k++){
   const a=T*k/5,at=(t,y)=>[cos(a)*t,y,sin(a)*t];
   if(flat)link(at(.05,.12),at(.324,.095),.018,0,0xd7b9a5);
   else{
    const q=at(.262,.074);link(p,q,.108,.073,c,7);link(q,at(.504,.031),.073,0,c,7);
    for(let j=0;j<4;j++)dot(at(.129+.067*j,.166-.023*j),.016,tone(c,1.29));
   }
  }
  return flat?'sand dollar':'sea star';
 }
 if(o==='Actiniaria'||o==='Anthoathecata'){
  const sail=g==='Velella',jelly=o==='Anthoathecata';
  const c=sail?0x2685ac:g==='Actinia'||jelly?0xc63e37:g==='Anthothoe'?cream:0x659783;
  size(...(sail?[.044,.084]:jelly?[.004,.012]:[.058,.158]));
  const p=[0,jelly?.453:.218,0];
  oval(p,sail?.25:.287,sail?.036:.218,sail?.495:.287,c,12);
  if(sail)oval(add(p,0,.097,0),.039,.125,.348,0xa0c7ce,8);
  for(let i=0;i<30;i++){
   const a=i*2.39996,h=jelly?-.312:range(.351,.551),r=sail?.195:range(.1,.214);
   const at=(d,y,b)=>add(p,d*sin(b),y,d*cos(b)*(sail?1.88:1));
   limb(at(r,sail?0:jelly?-.082:.094,a),at(r*1.32,h*.62,a+.28),at(r*1.94,h,a+.46),jelly?.012:.034,tone(c,range(.86,1.26)));
  }
  return sail?'sailing hydrozoan':jelly?'jelly':'anemone';
 }
 if(o==='Balanomorpha'||o==='Pollicipedomorpha'){
  const gooseneck=o==='Pollicipedomorpha';
  size(...(gooseneck?[.04,.1]:[.01,.035]));
  const p=[0,gooseneck?.626:0,0];if(gooseneck)link([0,0,0],p,.119,.143,brown,8);
  link(p,add(p,0,.302,0),gooseneck?.164:.477,.206,cream,8);
  for(let i=0;i<8;i++){
   const a=T*i/8;
   link(add(p,.19*sin(a),.283,.19*cos(a)),add(p,.049*sin(a),.405,.049*cos(a)),.061,.023,0xc5b99c,4);
  }
  return gooseneck?'stalked barnacle':'acorn barnacle';
 }
 // Woodlice, myriapods and segmented worms. Legs compressed for distant use.
 const wood=o==='Isopoda',mill=o==='Julida'||o==='Polydesmida',worm=o==='Phyllodocida',house=o==='Scutigeromorpha';
 size(...(wood?[.012,.021]:house?[.025,.046]:[.038,.112]));
 const n=wood?7:15,r=wood?.243:mill?.052:.043,c=wood?0x625c58:mill?ink:worm?green:brown;
 for(let i=0;i<n;i++){
  const t=i/n,p=[wood?0:.074*sin(T*t),wood?.114:.054,.44-.9*t];
  oval(p,r,wood?.109:.044,.69/n,c,wood?7:5,false);
  for(const s of sides){
   const leg=house?.46:wood?.279:worm?.095:mill?.069:.124;
   const q=add(p,s*leg*.68,-.014,-.024),end=[p[0]+s*leg,.003,p[2]-(house?.27:.045)];
   limb(p,q,end,wood?.023:.009,mill?amber:c);
  }
  if(!i&&!worm)feelers(p,wood?.153:.119,.095);
 }
 return wood?'woodlouse':mill?'millipede':worm?'paddle worm':'centipede';
}
