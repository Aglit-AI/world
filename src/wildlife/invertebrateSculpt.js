// Offline, metres, Y up, head toward +Z. Render thin wings double sided.
// Illustrative family silhouettes, exemplar markings and stable specimen
// variation. Sizes and colors are estimates. Fine appendages are simplified.
const {sin,cos,PI,sqrt}=Math,T=2*PI,sides=[-1,1],ink=0x25212a,cream=0xffedce;
const add=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const mix=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);
const tone=(c,k)=>Math.min(255,(c>>16)*k)<<16|Math.min(255,(c>>8&255)*k)<<8|Math.min(255,(c&255)*k)|0;
const sizes={
 'Aglais io':.062,'Aglais urticae':.048,'Hypolimnas bolina':.081,
 'Cacyreus marshalli':.022,'Pararge aegeria':.044,'Danaus chrysippus':.076,
 'Papilio polytes':.093,'Papilio demoleus':.09,'Lampides boeticus':.029,'Junonia villida':.043,
 'Graphium sarpedon':.078,'Pieris rapae':.047,'Pseudozizeeria maha':.026,'Hypolimnas misippus':.073,
 'Acraea horta':.051,'Vanessa itea':.055,'Vanessa kershawi':.052,'Vanessa annabella':.048,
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
  if(name==='Hylephila phyleus'&&f==='Hesperiidae'&&o==='Lepidoptera'){
   // Male exemplar. Illinois DNR and Missouri DC, Fiery Skipper.
   // 34 mm spread. In the basking pose only the front pair stands up.
   S=.034;
   const umber=0x533021,coal=0x301f1c,honey=0xf7af36,straw=0xffce68;
   const thorax=[0,.081,.044],skull=[0,.09,.135];
   oval(thorax,.058,.052,.083,0x9c5822,8);
   oval([0,.114,.055],.04,.025,.067,0xcb7927,7);
   oval(skull,.046,.042,.04,0xb57025,7);
   oval([0,.072,-.077],.035,.032,.098,0x8e4b20,7);
   link([0,.072,-.121],[0,.069,-.188],.031,.009,0xac6524,7);
   for(let j=0;j<4;j++)
    oval([0,.101-j*.002,-.042-j*.028],.023-j*.002,.006,.009,0xdf9130,5,false);
   for(const s of sides){
    const eye=add(skull,s*.034,.005,.016);
    oval(eye,.021,.022,.022,0x261c1d,6);
    dot(add(eye,s*.01,.014,.012),.004,0xffe6b3);
    oval(add(skull,.014*s,-.013,.038),.014,.018,.021,straw,5);
    // Short clubs, curved back at the tips.
    const root=add(skull,s*.026,.026,.024),bend=add(root,.043*s,.022,.041);
    const tip=add(bend,.015*s,.004,.017);
    link(root,bend,.0034,.003,coal);
    link(bend,tip,.005,.008,umber,5);
    link(tip,add(tip,-.005*s,-.004,.011),.008,0,honey,5);
    for(const j of [-1,0,1]){
     const hip=add(thorax,s*.021,-.012,j*.04);
     const joint=add(hip,s*.058,.004,.032*j);
     const foot=[s*(.119-.013*j),.009,.029+j*.125];
     link(hip,joint,.007,.0055,umber);
     link(joint,foot,.0055,.0036,0xd89139);
     link(foot,add(foot,s*.008,-.007,.026),.0036,0,coal);
    }
    for(const fore of [false,true]){
     // Outline in spread-wing coordinates, costa to inner margin.
     const rim=fore?[[.081,.079],[.167,.124],[.282,.17],[.395,.206],[.479,.215],
      [.468,.164],[.444,.094],[.403,.021],[.347,-.046],[.294,-.091],[.17,-.074],[.072,-.052],[.002,0]]:
      [[.057,.057],[.205,.042],[.341,-.007],[.376,-.074],[.37,-.136],[.338,-.192],
       [.286,-.231],[.231,-.247],[.176,-.251],[.127,-.241],[.076,-.208],[.045,-.124],[.002,0]];
     const angle=fore ? .68 : .075,dx=cos(angle),dy=sin(angle);
     const wing=(x,z,h=0)=>[s*(.021+x*dx-h*dy),(fore ? .105 : .089)+x*dy+h*dx,(fore ? .069 : -.008)+z];
     const pt=([x,z],h=0)=>wing(x,z,h);
     const upper=(a,b,c,color)=>s>0?face(a,b,c,color):face(a,c,b,color);
     const center=fore?[.185,.038]:[.154,-.089];
     const hub=pt(center),back=pt(center,-.002);
     const margin=fore?[.93,.89,.92,.81,.66,.79,.68,.81,.68,.85,.93,.94,.98]:
      [.96,.92,.83,.77,.86,.72,.86,.72,.87,.76,.9,.94,.98];
     const inside=rim.map((p,i)=>pt(mix(center,p,margin[i])));
     for(let j=0;j<rim.length;j++){
      const k=(j+1)%rim.length,a=pt(rim[j]),b=pt(rim[k]),A=inside[j],B=inside[k];
      const edge=j===rim.length-1?0x965321:j===0?0xb96a24:umber;
      upper(hub,A,B,[0xf6a527,0xffb536,0xf9a42b,0xf29821][j%4]);
      const fringe=j>=3&&j<10;
      const u=fringe?mix(a,hub,.04):a,v=fringe?mix(b,hub,.04):b;
      upper(A,u,v,edge);upper(A,v,B,tone(edge,1.12));
      upper(back,pt(rim[k],-.002),pt(rim[j],-.002),j%2?0xefad4b:0xf7bb50);
      if(fringe){upper(a,b,u,straw);upper(b,v,u,straw);}
     }
     if(fore){
      // Dark oblique stigma, with a shorter distal stroke and apical flecks.
      const a=wing(.118,-.032,.003),b=wing(.219,.073,.003),c=wing(.24,.074,.003);
      upper(a,b,c,coal);upper(a,c,wing(.187,.011,.003),coal);
      upper(wing(.205,.094,.003),wing(.276,.115,.003),wing(.258,.094,.003),umber);
      for(const [x,z] of [[.364,.148],[.386,.112],[.384,.085]]){
       upper(wing(x-.012,z,.003),wing(x,z+.008,.003),wing(x+.012,z,.003),straw);
       upper(wing(x-.012,z,.003),wing(x+.012,z,.003),wing(x,z-.008,.003),straw);
      }
     }
     // Small spots on the paler ventral surface.
     for(const [x,z] of fore?[[.28,.061],[.34,.112],[.369,.045],[.323,-.012]]:
       [[.136,-.094],[.187,-.057],[.25,-.084],[.3,-.116],[.255,-.164],[.202,-.189],[.148,-.171]]){
      const a=wing(x-.012,z,-.004),b=wing(x+.012,z,-.004);
      upper(a,b,wing(x,z+.009,-.004),umber);
      upper(b,a,wing(x,z-.009,-.004),umber);
     }
    }
   }
   return 'butterfly';
  }
  // Adult field marks. Museums Victoria, Plague Soldier Beetle, UC IPM,
  // Mealybug Destroyer, and Australia's BMSB field guide (Erthesina).
  // Metre-scale estimates for art only. Location comes from survey data.
  const soldier=name==='Chauliognathus lugubris',destroyer=name==='Cryptolaemus montrouzieri';
  const spotted=name==='Erthesina fullo',marmorated=name==='Halyomorpha halys';
  const seven=name==='Coccinella septempunctata',asian=name==='Harmonia axyridis',transverse=name==='Coccinella transversalis';
  const marked=seven||asian||transverse,round=marked||destroyer;
  if(marked||soldier||destroyer||spotted||marmorated){
   S=marked?(transverse?.006:.007):soldier?.015:destroyer?.0037:spotted?.019:.016;
   const shield=spotted||marmorated,orange=0xe79132,coal=0x23232b,ochre=0xf1c255;
   const w=soldier?.139:round?.327:.319,y=round?.211:soldier?.139:.165;
   const shell=spotted?0x49362b:marmorated?0x795242:coal;
   const head=[0,y+.018,.398],leg=shield?0x644431:destroyer?0x843e20:coal;
   oval(head,soldier?.092:.117,.081,.105,destroyer?orange:shell,9);
   eyes(head,soldier?.082:.105,.02,.031,.025);
   // Articulated legs, antenna segments and two clubbed tips on the ladybird.
   for(const s of sides){
    for(let i=-1;i<=1;i++){
     const a=[s*w*.56,y-.04,.05+i*.191],b=[s*(w+.092),y+.024,.057+i*.292];
     const c=[s*(w+.16),.023,.02+i*(soldier?.51:.38)];
     link(a,b,.021,.016,leg,5);link(b,c,.014,.009,leg,4);
     if(spotted)link(mix(b,c,.35),mix(b,c,.61),.014,.013,ochre);
     link(c,add(c,s*.052,-.016,i*.052),.011,.004,leg);
    }
    let u=add(head,.052*s,.021,.069);
    const n=round?4:soldier?10:5;
    for(let j=0;j<n;j++){
     const v=add(u,s*(round?.034:.043+.024*sin(j*.7)),.014,(round?.024:.066)+.014*cos(j));
     link(u,v,.011,.009,leg,4);
     if(marmorated&&j>=3)link(u,mix(u,v,.35),.012,.011,cream,4);
     u=v;
    }
    if(round)oval(u,.019,.017,.036,0x78341e,5);
   }
   if(!shield){
    oval([0,y,.237],w*.85,soldier?.079:.142,.151,asian?cream:destroyer?orange:coal,10);
    oval([0,y-.018,-.121],w,soldier?.079:.132,.38,marked?coal:orange,12);
    if(soldier)oval([0,y+.011,.174],w*.89,.081,.035,orange,10);
    // Paired tapered elytra share a median seam. The soldier's shorter
    // covers expose a narrow strip of orange abdomen on either side.
    for(const s of sides){
     let prev;
     for(let i=0;i<=10;i++){
      const t=i/10,z=(soldier?.145:.253)-t*(soldier?.568:.704);
      const taper=Math.sqrt(Math.max(.004,1-(2*t-1)**2));
      const span=w*(soldier?.85*(.58+.42*taper):taper);
      const row=[];
      for(let j=0;j<=6;j++){
       const a=j*PI/12;
       const h=soldier?.082+.035*taper:.252*taper;
       row.push([s*(.003+span*sin(a)),y+.012+h*cos(a),z]);
       if(!j||!prev)continue;
       const c=marked?tone(seven?0xed341c:asian?0xff9022:0xff5321,1.08-j*.052):soldier?[0x364333,0x5d703c,0x808a47,0x53653e,0x465637,0x293d31][j-1]:
         [0x26262b,0x373941,0x46474a,0x37373c,0x282932,0x20232a][j-1];
       face(prev[j-1],prev[j],row[j],c);face(prev[j-1],row[j],row[j-1],tone(c,.94));
      }
      prev=row;
     }
    }
    // Adult forms after University of Maine Extension and Sydney Olympic Park.
    // Show one common orange succinea example of variable H. axyridis.
    if(marked){
     const surface=(x,z)=>[x*w,y+.017+.252*Math.sqrt(Math.max(0,1-x*x-z*z)),-.099+.352*z];
     const mark=(x,z,r,color=coal)=>{
      const edge=a=>surface(x+r*cos(a),z+r*sin(a));
      for(let i=0;i<9;i++)face(surface(x,z),edge(i*T/9),edge((i+1)*T/9),color);
     };
     const band=(a,b,r)=>{
      for(let i=0;i<16;i++){
       const p=(j,t)=>surface(a[0]+(b[0]-a[0])*j/16+t*r,a[1]+(b[1]-a[1])*j/16);
       face(p(i,-1),p(i,1),p(i+1,1),coal);
       face(p(i,-1),p(i+1,1),p(i+1,-1),coal);
      }
     };
     if(transverse)band([0,-.99],[0,.99],.092);
     else mark(0,.715,seven?.164:.112);
     for(const s of sides){
      if(transverse){
       for(const z of [.27,-.31]){
        band([s*.16,z+.18],[s*.44,z-.08],.099);
        band([s*.44,z-.08],[s*.69,z+.12],.099);
       }
      }else{
       const dots=seven?[[.29,.066],[.71,.18],[.39,-.505]]:
        [[.38,.619],[.69,.41],[.209,.32],[.51,.13],[.801,-.054],[.231,-.121],[.599,-.334],[.33,-.51],[.129,-.737]];
       for(const [x,z] of dots)mark(s*x,z,seven?.139:.09);
      }
      if(asian){
       const a=[s*.158,y+.114,.334],b=[s*.083,y+.151,.242];
       link(a,b,.022,.026,coal,5);link(b,[0,y+.139,.315],.026,.02,coal,5);
      }else oval([s*.176,y+.092,.288],.056,.025,.061,transverse?orange:cream,7);
     }
    }
    return soldier?'soldier beetle':'ladybird';
   }
   oval([0,y-.017,-.09],.289,.107,.397,shell,12);
   const ridge=[0,y+.146,.126],tip=[0,y+.064,-.314];
   for(const s of sides){
    const shoulder=[s*.347,y+.052,.162],neck=[s*.125,y+.085,.358],base=[s*.205,y+.096,.109];
    face(neck,[0,y+.119,.36],ridge,tone(shell,1.14));
    face(neck,ridge,shoulder,shell);face(shoulder,ridge,base,tone(shell,.86));
    face(ridge,base,tip,tone(shell,1.34));
    const tail=[0,y+.013,-.492];
    face(tip,base,tail,tone(shell,.83));
    let p=shoulder;
    for(let j=1;j<=12;j++){
     const t=j/12,q=[s*(.334-.012*t)*sqrt(1-t*t),y+.085-.068*t,.162-.654*t];
     const a=mix(p,[0,y+.155,.03],.108),b=mix(q,[0,y+.155,.03],.108);
     const col=j%2?coal:spotted?ochre:0xe6cba0;
     face(p,q,a,col);face(a,q,b,col);face(a,b,base,tone(shell,.84+.24*rnd()));
     p=q;
    }
    for(let j=0;j<32;j++){
     const a=mix(base,j%2?neck:tip,rnd()),p=mix(a,ridge,rnd()*.9);
     dot(add(p,0,.005,0),.006+.006*rnd(),spotted?ochre:(j%3?0x432d24:0xcba883));
    }
   }
   if(spotted){
    link([0,y+.105,.487],[0,y+.13,.353],.011,.013,ochre,5);
    link([0,y+.13,.353],ridge,.013,.011,ochre,5);
    link(ridge,mix(ridge,tip,.6),.012,.003,ochre,5);
   }
   return 'shield bug';
  }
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
   // Machu Picchu. Dorsal marks and proportions are illustrative.
   // Inkaterra butterfly guide no. 13 and Learn Butterflies, Brazilian Painted Lady.
   // Dorsal exemplars, not sex records. Naturalis (Graphium), SANBI (Hypolimnas),
   // Babbel Blues 5 (Acraea), Australian Museum and BAMONA (Vanessa).
   const bottle=name==='Graphium sarpedon',smallWhite=name==='Pieris rapae',grassBlue=name==='Pseudozizeeria maha';
   const eggfly=name==='Hypolimnas misippus',garden=name==='Acraea horta';
   const admiral=name==='Vanessa itea',aussie=name==='Vanessa kershawi',west=name==='Vanessa annabella';
   // Exemplars from NParks Singapore, CDFA, OBSAM, Australian Museum and Naturblick.
   const mormon=name==='Papilio polytes',lime=name==='Papilio demoleus',pea=name==='Lampides boeticus';
   const meadow=name==='Junonia villida',redAdmiral=name==='Vanessa atalanta',painted=name==='Vanessa cardui';
   // Dorsal adult examples. Butterfly Conservation Europe and Yorkshire,
   // Ionian Butterfly Conservation, Australian Lepidoptera and NParks.
   const peacock=name==='Aglais io',tortoise=name==='Aglais urticae',wood=name==='Pararge aegeria';
   const bronze=name==='Cacyreus marshalli',great=name==='Hypolimnas bolina',plain=name==='Danaus chrysippus';
   if(peacock||tortoise||wood||bronze||great||plain||
      mormon||lime||pea||meadow||redAdmiral||painted||
      bottle||smallWhite||grassBlue||eggfly||garden||admiral||aussie||west||
      name==='Battus madyes'||name==='Vanessa braziliensis'){
    const madyes=name==='Battus madyes',dark=madyes?0x162b29:0x2e2225;
    const gold=0xffdf65,salmon=0xf88753,pearl=0xfff4dc;
    // Each sector follows one vein. Forewing projects just above the hindwing.
    const fore=madyes||bottle||lime||mormon?[[.044,.09],[.17,.176],[.32,.23],[.449,.258],[.5,.244],[.472,.169],[.439,.094],[.398,.026],[.349,-.025],[.265,-.062],[.134,-.054],[.028,-.024]]:
     [[.044,.079],[.171,.165],[.316,.218],[.442,.244],[.49,.222],[.475,.177],[.491,.144],[.441,.086],[.425,.029],[.372,-.019],[.297,-.054],[.145,-.055],[.025,-.025]];
    const hind=madyes||bottle||lime||mormon?[[.046,.005],[.183,.016],[.312,-.011],[.366,-.061],[.384,-.128],[.354,-.195],[.309,-.252],[.249,-.296],[.184,-.313],[.126,-.292],[.076,-.243],[.033,-.122]]:
     [[.04,.009],[.15,.012],[.258,.002],[.33,-.038],[.371,-.093],[.369,-.155],[.34,-.214],[.286,-.257],[.216,-.274],[.15,-.258],[.089,-.217],[.03,-.107]];
    for(const s of sides)for(const edge of [hind,fore]){
     const front=edge===fore;
     const root=[s*.018,h+(front?.026:.009),front?.063:.012];
     const rounded=bronze||wood||great||pea||grassBlue||smallWhite||eggfly;
     const wing=edge.map(([x,z],j)=>{
      if(rounded&&front){
       // Convex margin instead of the Vanessa notch.
       const arc=[[.372,.229],[.442,.197],[.476,.135],[.462,.073],[.425,.02],[.376,-.02]];
       if(j>=3&&j<=8)[x,z]=arc[j-3];
      }
      if((pea||grassBlue||bronze)&&!front){x*=1.08;z*=1.1}
      if(bottle&&!front)z*=1.12;
      if(garden){x*=front?1:.88;z*=front?.78:1.07}
      return add(root,s*x,.29*x+.017*sin(7*x),z);
     });
     function spot(p,r,c){
      for(let i=0;i<8;i++){
       const point=a=>add(p,s*r*cos(a),.29*r*cos(a),.83*r*sin(a));
       face(p,point(i*PI/4),point((i+1)*PI/4),c);
      }
     }
     for(let i=0;i<wing.length-1;i++){
      const a=wing[i],b=wing[i+1],mid=mix(a,b,.5);
      const rim=mix(root,mid,front?.996:madyes?.946:.974);
      const raised=(p,t)=>add(p,0,t,0);
      const mark=(t,r,c,l=.003)=>spot(raised(mix(root,mid,t),l),r,c);
      if(peacock||tortoise||wood||bronze||great||plain){
       const night=0x211c21,brown=0x573729,sun=0xf68c2b;
       const deep=peacock?0x9f3221:tortoise?(front?sun:0x44271d):wood?brown:bronze?0x684735:great?0x1e1a28:0xe78027;
       const cap=front&&i>=2&&i<=6;
       const field=plain&&cap?night:tortoise&&!front?sun:deep;
       const u=mix(root,a,.54),v=mix(root,b,.54),p=mix(root,a,.867),q=mix(root,b,.867);
       const edge=bronze&&i%2?0xe8d8bf:peacock?0x4d3533:night;
       face(root,u,v,deep);face(u,p,q,field);face(u,q,v,field);
       face(p,a,rim,edge);face(p,rim,q,edge);face(q,rim,b,edge);
       if(peacock){
        if(front&&i===1)mark(.71,.029,night);
        if(i===(front?4:5)){
         mark(.674,.069,front?0xffd662:0x544743);
         mark(.674,.055,night,.005);mark(.679,.035,0x485ebc,.007);
         mark(.693,.016,0xbde4fa,.009);
        }
        if(front&&i>=6&&i<=8)mark(.798,.011,pearl);
       }
       if(tortoise){
        if(front&&i<=4)mark(.788,i===4?.022:.032,i%2?gold:night);
        if(front&&(i===6||i===8))mark(.544,.023,night);
        if(i>=4&&i<=9)mark(.924,.012,0x6f9ddd);
       }
       if(wood){
        if((front&&i>=2&&i<=8)||(!front&&i>=4&&i<=8))mark(.72,.029,0xf3ce91);
        if(front?i===4:(i===4||i===6||i===8)){
         mark(.72,.021,night,.005);mark(.72,.006,pearl,.007);
        }
        if(i===3||i===6||i===8)mark(.408,.015,0xffdb9a);
       }
       if(bronze&&!front&&i===8){
        face(mix(a,b,.34),add(mid,-s*.014,0,-.087),mix(a,b,.66),night);
        mark(.804,.023,pearl);mark(.804,.019,night,.005);
       }
       if(great&&i===5){
        mark(.547,front?.082:.091,0x56369e);
        mark(.547,front?.058:.069,0xfffcfa,.005);
       }
       if(great&&front&&i===3)mark(.779,.018,pearl);
       if(plain){
        if(cap)mark(.624,i<=3?.026:.016,pearl);
        if(i>=3&&i<=9)mark(.918,.008,pearl);
        if(!front&&(i===5||i===7))mark(.53,.014,night);
       }
       continue;
      }
      if(mormon||lime||pea||meadow||redAdmiral){
       const night=0x211f28,redBand=0xf04624,lemon=0xffeb92;
       const ground=pea?0x8984c9:meadow?0x79533a:night;
       const inside=redAdmiral?(front?.42+i*.023:.765):.47;
       const outside=pea?.92:redAdmiral?(front?inside+.166:.945):meadow?.86:.714;
       const band=redAdmiral?(!front||i>=1&&i<=9?redBand:night):
        (mormon||lime)&&!front&&i>=2&&i<=8?(mormon?pearl:lemon):ground;
       const step=redAdmiral&&front?.023:0;
       const u=mix(root,a,inside),v=mix(root,b,inside+step),p=mix(root,a,outside),q=mix(root,b,outside+step);
       face(root,u,v,ground);face(u,p,q,band);face(u,q,v,band);
       face(p,a,rim,night);face(p,rim,q,night);face(q,rim,b,night);
       if(!redAdmiral)face(raised(u,.001),raised(a,.001),raised(mix(a,b,pea?.028:.071),.001),night);
       if(!front&&((mormon&&i===6)||(pea&&i===8))){
        const tip=add(mid,-s*.021,-.01,mormon?-.127:-.069);
        face(mix(a,b,mormon?.22:.42),tip,mix(a,b,mormon?.78:.58),night);
        if(mormon)spot(add(tip,0,0,.012),.013,night);
       }
       if(mormon&&i>=3&&i<=8)mark(.881,front?.007:.01,pearl);
       if(lime){
        if(i>=2&&i<=9)mark(.858,i%2?.013:.018,lemon);
        if(front&&i>=1&&i<=9)mark(.53+.12*sin(i*.82),i%3?.021:.032,lemon);
        if(!front&&i===8){mark(.752,.033,0xc9391d);mark(.62,.019,0x5280cf,.005)}
       }
       if(pea&&!front&&(i===7||i===8)){
        mark(.788,.023,0xf5af45);mark(.788,.016,night,.005);
       }
       if(meadow){
        if(front&&(i===2||i===3||i===7))mark(.71,.024,0xf7d6a9);
        if(i===5||i===8){
         const r=i===5?.042:.027;
         mark(.68,r,night);mark(.68,r*.84,0xf68d3b,.004);
         mark(.68,r*.61,night,.005);mark(.68,r*.36,0x75b5da,.006);
        }
        if(i>=3&&i<=9)mark(.928,.01,0xe1b98a);
       }
       if(redAdmiral&&i>=2&&i<=7)mark(front?.829:.858,front&&i===2?.03:.011,front?pearl:night);
       continue;
      }
      if(bottle||smallWhite||grassBlue||eggfly||garden){
       const base=smallWhite?0xfffcec:grassBlue?0x94ade4:garden?0xe34e26:0x1d2027;
       const turquoise=front?0x50dad3:0x91ede0;
       const tip=smallWhite&&front&&i>=2&&i<=5;
       const inner=bottle?(front?.48:.32):garden&&front?.51:.65;
       const outer=bottle?(front?.72:.61):grassBlue?.884:garden?.93:tip?.78:.975;
       const stripe=bottle?(front?i>=2&&i<=9:i<=6)?turquoise:base:
        garden&&front?0xb99c85:base;
       const border=smallWhite&&!tip?0xb7b79e:garden&&front?0x55443b:dark;
       const u=mix(root,a,inner),v=mix(root,b,inner),p=mix(root,a,outer),q=mix(root,b,outer);
       face(root,u,v,base);face(u,p,q,stripe);face(u,q,v,stripe);
       face(p,a,rim,border);face(p,rim,q,border);face(q,rim,b,border);
       if(!eggfly&&!smallWhite){
        const vein=grassBlue?0x627cae:dark;
        face(raised(u,.001),raised(a,.001),raised(mix(a,b,bottle&&i<6?.09:.036),.001),vein);
       }
       if(bottle&&!front&&i>=3&&i<=8)mark(.838,.012,turquoise);
       if(smallWhite&&((front&&i===7)||(!front&&i===3)))mark(.66,.02,0x484642);
       if(grassBlue&&!front&&i>=4&&i<=8)mark(.929,.006,0xccdef4);
       if(eggfly){
        if(i===5){
         mark(.57,front?.073:.078,0x4d45a2);
         mark(.57,front?.055:.061,0xfffbee,.005);
        }
        if(front&&i===3)mark(.815,.029,0xfffbee);
        if(i>=3&&i<=9)mark(.918,.007,0xb2a497);
       }
       if(garden){
        if(front&&i===5)mark(.53,.022,dark);
        if(!front&&i>=2&&i<=9){
         mark(.938,.011,base);
         mark(.52+.098*sin(i*2),.014,dark);
        }
       }
       continue;
      }
      const inner=madyes?(front?.692:.626):.6;
      const start=mix(root,a,inner),end=mix(root,b,inner);
      const left=mix(root,a,.853),right=mix(root,b,.853);
      const stripe=admiral?(front?(i>=6&&i<=9?0xffdf74:dark):0xd45026):madyes?(i>=2&&i<=8?gold:dark):
       front?(i>=2&&i<=6?dark:salmon):0xffa265;
      const core=painted&&front&&i===5?dark:admiral?(front?0x3e2e2a:0x6d3925):
       aussie&&front&&i%3===0?0x84472b:west&&front&&i===2?0xf2963f:madyes?(i%2?0x192c29:0x233b36):front&&[1,3,7,9].includes(i)?dark:salmon;
      face(root,start,end,core);
      face(start,left,right,stripe);face(start,right,end,stripe);
      face(left,a,rim,dark);face(left,rim,right,dark);face(right,rim,b,dark);
      const lift=(p,y)=>add(p,0,y,0);
      face(lift(mix(root,a,.19),.001),lift(a,.001),lift(mix(a,b,.045),.001),dark);
      if(west&&front&&i===1){
       face(raised(start,.003),raised(left,.003),raised(right,.003),0xff9d41);
       face(raised(start,.003),raised(right,.003),raised(end,.003),0xff9d41);
      }
      if(madyes&&front&&i===5)spot(lift(mix(root,mid,.765),.002),.024,dark);
      if(!madyes&&front&&i>=2&&i<=6)spot(lift(mix(root,mid,i===2?.72:.811),.003),i===2?.032:.012,pearl);
      if(!front&&i>=4&&i<=(west||aussie||admiral||painted?7:8)){
       const c=mix(root,mid,.754);
       if(!madyes){
        spot(lift(c,.002),.018,dark);
        if(!painted)spot(lift(c,.003),west?.012:aussie?.006:.008,aussie?0x55cafa:0x86bdce);
       }
       spot(lift(mix(root,mid,.912),.003),.007,madyes?gold:pearl);
      }
     }
    }
    return 'butterfly';
   }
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
