import {meadowDetail} from './meadowDetail.js';
import {canopy} from './canopy.js';
// Procedural field-guide LOD. Local Y up, metres. Use two-sided leaves.
// Heights, pigment and habit choices are illustrative. A genus-level pattern
// and a deterministic specimen seed do not establish species-level anatomy.
const PI=Math.PI, TAU=2*PI, spiral=2.39996323, O=[0,0,0];
const {sin,cos}=Math;
const move=(p,a,r,h=0)=>[p[0]+cos(a)*r,p[1]+h,p[2]+sin(a)*r];
const between=(p,q,t)=>[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t,p[2]+(q[2]-p[2])*t];
function light(c,f){
  return Math.min(255,(c>>16)*f)<<16|Math.min(255,((c>>8)&255)*f)<<8|Math.min(255,(c&255)*f)|0;
}
// Representative silhouettes and focal colours for locally prominent plants.
const exemplars={
 'Sequoia sempervirens':[47,0x28584b], 'Sequoiadendron giganteum':[43,0x346044],
 'Quercus agrifolia':[14,0x405938], 'Quercus lobata':[21,0x6f8942],
 'Quercus suber':[11,0x506640], 'Heteromeles arbutifolia':[3.2,0x325d39,0xbe362a],
 'Frangula californica':[2.6,0x486741,0x392634], 'Baccharis pilularis':[1.4,0x5e803e,0xe8e4cf],
 'Ceanothus thyrsiflorus':[2.8,0x3a6e50,0x8aaaf3], 'Ribes sanguineum':[2,0x699331,0xce537a],
 'Eschscholzia californica':[.37,0x679f80,0xff9418], 'Lupinus arboreus':[1.75,0x618953,0xf6d256],
 'Helianthus annuus':[1.7,0x587436,0xffc61a], 'Iris douglasiana':[.5,0x406951,0x8866c1],
 'Dietes bicolor':[.8,0x526e40,0xffe58d], 'Eucalyptus globulus':[26,0x597f75],
 'Salix babylonica':[13,0x88aa48], 'Pinus radiata':[24,0x385e39],
 'Pinus pinea':[16,0x48663f], 'Ginkgo biloba':[16,0x89a73d],
 'Cocos nucifera':[15,0x567839], 'Carnegiea gigantea':[9,0x60845d],
 'Agave americana':[1.6,0x628886], 'Opuntia ficus-indica':[2.2,0x73925e,0xf2ba39],
 'Victoria amazonica':[.17,0x518835,0xf5eedb], 'Nelumbo nucifera':[1,0x508c69,0xfc9fbc]
};
const floral={
 Papaver:[0xe34e32,0xff8730,0xf4e9dd],Eschscholzia:[0xfcb647],Ceanothus:[0xb2cbe9,0xf5f6e5,0x889be3],
 Lupinus:[0x786bb9,0x687ed6,0xdbd9ff],Salvia:[0xb8506c,0x7876cd,0x7362b8],Iris:[0x9580c2,0xf6ea9d],
 Helianthus:[0xffbc29],Taraxacum:[0xffd327],Magnolia:[0xfff2dc,0xf2cfdb],Prunus:[0xffeff3,0xf7cdd7],
 Orchidaceae:[0xdb81b8,0xdfecad,0xffedd5,0xe7ca59],Asteraceae:[0xffd252,0xf5f0df,0xb68ad7],
 Rosaceae:[0xf7ebe0,0xf3abbd],Brassicaceae:[0xffdc43,0xfff7e7,0xc8aadf],
 Fabaceae:[0xf6d367,0xdb8eb6,0xebdfd0],Ericaceae:[0xf5cdce,0xf8e6db],
 Iridaceae:[0x896eb8,0xffca4c,0xfff8dc],Lamiaceae:[0x9a7fc7,0xf7ebf1],Apiaceae:[0xf7f2dd,0xe9d994],
 Liliaceae:[0xfc8555,0xfcd064,0xf6f1d4],Amaryllidaceae:[0xffedd6,0xffd261,0xcc728b]
};
export function plantSculpt(row,tri,compact=false){
 if(row?.[1]==='Eschscholzia californica')return meadowDetail(row,tri,compact);
 if(!row||row[4]!=='plant'||!row[1]||typeof tri!=='function')return null;
 const name=row[1],g=name.split(' ')[0],f=row[6]||'',tr=row[9]||{};
 const habit=[tr.form,tr.habit,tr.life].flat().filter(Boolean).join(' ').toLowerCase();
 const dry=/desert|dry shrub|seasonally dry/.test(tr.climate),wet=/wet tropical/.test(tr.climate);
 const species=exemplars[name]||[];
 let seed=2166136261;
 for(let i=0;i<name.length;i++)seed=Math.imul(seed^name.charCodeAt(i),16777619);
 const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
 const range=(l,h)=>l+rnd()*(h-l),pick=a=>a[Math.floor(rnd()*a.length)];
 const spin=rnd()*TAU;
 const green=species[1]||light(pick(dry?[0x7a8c50,0x608463,0x788f69]:wet?[0x266746,0x36844e,0x477e35]:[0x578439,0x4b743e,0x76903d,0x307554]),range(.91,1.07));
 const bark=/^(Arctostaphylos|Arbutus|Sequoia|Sequoiadendron)$/.test(g)?0x964d34:/^(Betula|Platanus|Eucalyptus)$/.test(g)?0xb9ae93:pick([0x75533e,0x69574a,0x725241,0x84705c]);
 const flower=species[2]||pick(floral[g]||floral[f]||[0xe5dbaa,0xf2f0d4,0xd9db98,0xdca9a5]);
 const shrub=/shrub|bush/.test(habit),tree=/\btree\b/.test(habit),vine=/climb|liana|vine|scrambl|twiner/.test(habit);
 const annual=habit.startsWith('annual'),epi=/epiphyt/.test(habit);
 let H=1;
 function size(a,b){H=species[0]||range(a,b)}
 function face(a,b,c,k){
  tri([a[0]*H,a[1]*H,a[2]*H],[b[0]*H,b[1]*H,b[2]*H],[c[0]*H,c[1]*H,c[2]*H],k);
 }
 // Tapered stem in the plane normal to its axis. Radius is relative to H.
 function stem(p,q,r,t,c=green,N=3){
  const x=q[0]-p[0],y=q[1]-p[1],z=q[2]-p[2],L=Math.sqrt(x*x+y*y+z*z);
  if(L<1e-8)return;
  const h=Math.sqrt(x*x+z*z),u=h?z/h:1,v=h?-x/h:0;
  const ring=(P,w,a)=>{
   const k=w*cos(a),m=w*sin(a)/L;
   return [P[0]+u*k+y*v*m,P[1]+(z*u-x*v)*m,P[2]+v*k-y*u*m];
  };
  let l=ring(p,r,spin),b=ring(q,t,spin);
  for(let i=1;i<=N;i++){
   const a=spin+TAU*i/N,j=ring(p,r,a),k=ring(q,t,a),color=light(c,.93+.08*sin(a));
   face(l,j,b,color);if(t)face(b,j,k,color);l=j;b=k;
  }
 }
 // Irregular closed lobes for foliage masses, fruit, spawn pads and florets.
 function bulb(p,r,h,w,c,n=5,a=spin,jitter=0){
  const top=move(p,0,0,h),bot=move(p,0,0,-h);
  let last;
  for(let i=0;i<=n;i++){
   const t=TAU*i/n,s=i===0||i===n?1:1+jitter*(rnd()-.5);
   const cur=move(move(p,a,r*cos(t)*s,h*(s-1)),a+PI/2,w*sin(t)*s);
   if(i){face(last,top,cur,light(c,.98+.08*cos(t)));face(last,cur,bot,light(c,.78+.07*cos(t)))}
   last=cur;
  }
 }
 // Two lamina halves meet at a lifted midrib. Arch also gives drooping leaves a knee.
 function leaf(p,a,r,h,w,c=green,arch=.08){
  const end=move(p,a,r,h),mid=move(p,a,r*.54,h*.54+arch*(r+Math.abs(h)));
  const left=move(mid,a+PI/2,w,-w*.3),right=move(mid,a-PI/2,w,-w*.3);
  face(p,left,mid,c);face(mid,left,end,light(c,1.08));face(p,mid,right,light(c,.83));face(mid,end,right,c);
  return end;
 }
 function tuft(p,n,r,w,drop=0){
  for(let j=0;j<n;j++)leaf(p,spin+j*spiral,range(.65,1)*r,r*range(-.15,.55)-drop,w,light(green,range(.85,1.18)));
 }
 function bloom(p,r,n=5,col=flower,cup=.36){
  for(let k=0;k<n;k++){
   const a=spin+k*TAU/n;
   leaf(p,a,r,cup*r,r*Math.min(.56,2/n),light(col,1-.06*(k%3)),.07);
  }
  bulb(move(p,0,0,.14*r),r*.32,.24*r,r*.32,g==='Helianthus'?0x62381f:0xe5aa34,5);
 }
 function frond(p,a,len,lift,width,N=6){
  const b=move(p,a,len*.48,len*.23+lift*.55),q=move(p,a,len,lift);
  stem(p,b,width*.053,width*.032);stem(b,q,width*.032,0);
  for(let j=0;j<N;j++){
   const t=(j+.7)/(N+.4),u=t<.5?between(p,b,t*2):between(b,q,t*2-1),w=width*(.38+.62*sin(PI*t));
   for(const side of [-1,1]){
    const m=move(u,a+side*(1.26-t*.52),w,-w*.25);
    face(u,m,move(u,a,w*.28,w*.08),light(green,.9+.15*t+.06*side));
   }
  }
 }
 const palm=f==='Arecaceae',cycad=/^(Cycadaceae|Zamiaceae)$/.test(f);
 const fern=/^(Cyatheaceae|Dicksoniaceae|Dryopteridaceae|Aspleniaceae|Dennstaedtiaceae|Athyriaceae|Pteridaceae|Polypodiaceae|Blechnaceae|Thelypteridaceae|Osmundaceae|Gleicheniaceae|Hymenophyllaceae|Marattiaceae|Nephrolepidaceae|Lomariopsidaceae|Davalliaceae|Woodsiaceae|Ophioglossaceae|Schizaeaceae)$/.test(f);
 if((palm&&!vine)||cycad||fern){
  const high=palm?!shrub:cycad?tree:/^(Cyathea|Dicksonia|Alsophila|Sphaeropteris)$/.test(g);
  size(...(high?(palm?[5,17]:[2,7]):cycad||palm?[.8,2.4]:[.16,.85]));
  let p=O;
  if(high||cycad){
   const base=high?.78:.22,r=palm?.018:.04;
   for(let k=1;k<=5;k++){
    const q=move(O,spin,(g==='Cocos'?.095:.023)*sin(k*.45),k*base/5);
    stem(p,q,r*1.19,r*.91,light(bark,1+.08*(k%2)),5);p=q;
   }
  }
  const fan=/^(Washingtonia|Sabal|Trachycarpus|Livistona|Chamaerops|Borassus|Licuala|Coccothrinax|Copernicia)$/.test(g);
  const broad=/^(Asplenium|Microsorum|Platycerium|Elaphoglossum)$/.test(g);
  const l=high?.25:cycad?.71:.85;
  for(let j=0;j<(fan?8:10);j++){
   const a=j*spiral+spin,t=j/10,len=l*(1-t*.47),lift=l*((high?-.33:.02)+t*1.23);
   const s=high||cycad?p:move(p,a,len*.32,lift*.46+.15);
   if(s!==p)stem(O,s,.011,.008);
   if(fan){
    const b=move(s,a,len*.52,lift*.59);stem(s,b,.008,.004);
    for(let i=-4;i<=4;i++)leaf(b,a+i*.31,len*.61,lift*.43+.045-.003*i*i,.021,light(green,i%2?.93:1.14));
   }else if(broad)leaf(s,a,len,lift*.55,len*.2,light(green,1.12),.28);
   else frond(s,a,len,s===p?lift:lift*.54,l*(palm?.36:.31),palm?8:6);
  }
  return fan?'fan palm':palm?'pinnate palm':cycad?'cycad':high?'tree fern':broad?'strap fern':'pinnate fern';
 }
 if(/^(Pinaceae|Cupressaceae|Araucariaceae|Taxaceae|Podocarpaceae|Sciadopityaceae)$/.test(f)&&!shrub&&name!=='Pinus pinea'){
  const giant=/^(Sequoia|Sequoiadendron)$/.test(g),spire=/^(Cupressus|Thuja|Juniperus)$/.test(g);
  size(9,31);
   if(giant)return canopy(name,tri,{height:H,green,bark,flower},compact);
  const R=giant?.123:spire?.135:range(.16,.245),clear=giant?.27:g==='Pinus'?.3:spire?.035:.11;
  stem(O,[0,.99,0],giant?.038:.028,.003,bark,7);
  for(let j=0;j<7;j++){
   const t=j/7,h=clear+(.84-clear)*t,r=R*(spire?1-t*t*.72:1-.79*t);
   const p=[0,h,0],top=[0,Math.min(1,h+.26),0],base=[0,h-.018,0];
   let first,prev;
   for(let k=0;k<=10;k++){
    const a=k*TAU/10+spin+j*.9;
    const q=k===10?first:move(p,a,range(.82,1.12)*r,r*range(-.095,.08));
    if(k){
     const m=move(between(prev,q,.5),a-.31,-r*.09,r*.21);
     const c=light(green,.76+j*.049+range(-.06,.09));
     face(prev,top,m,c);face(m,top,q,light(c,1.12));face(prev,q,base,light(c,.68));face(prev,m,q,light(c,.74));
    }else first=q;
    prev=q;
   }
  }
  return giant?'redwood':spire?'columnar conifer':'tiered conifer';
 }
 if(f==='Cactaceae'&&!epi&&!vine){
  const pads=/^(Opuntia|Nopalea|Brasiliopuntia|Consolea)$/.test(g);
  const globe=/^(Mammillaria|Echinocactus|Ferocactus|Rebutia|Gymnocalycium|Astrophytum|Parodia|Peyote|Lophophora|Coryphantha)$/.test(g);
  size(...(pads?[.55,2]:globe?[.1,.45]:tree?[3,9]:[.5,2.5]));
  if(pads){
   const base=[0,.16,0];bulb(base,.132,.16,.05,green,9);
   for(let j=0;j<4;j++){
    const a=spin+j*spiral;
    let p=base;
    for(let k=0;k<2;k++){
     p=move(p,a,.122,.187+j*.022);
     bulb(p,.154,.19,.044,light(green,1+k*.08),9,a);
     for(let i=-1;i<=1;i++){const b=move(move(p,a+PI/2,.042),a,.062*i);stem(b,move(b,a+PI/2,.029,.024),.012,0,0xf1d8a1)}
    }
    bloom(move(p,0,0,.172),.062,6);
   }
  }else{
   const stalk=(p,h,w)=>{
    const q=move(p,0,0,h-.77*w);
    stem(p,q,w,w,green,12);bulb(q,w,w*.78,w,light(green,1.05),12);
    for(let k=0;k<9;k++){
     const a=k*TAU/9;stem(move(p,a,w*.96),move(q,a,w*.96),w*.074,w*.061,light(green,1.31));
    }
   };
   stalk(O,1,globe?.39:.077);
   if(!globe)for(let i=0;i<2;i++){
    const p=[0,.29+i*.19,0],q=move(p,spin+i*PI,.235,.075);
    stem(p,q,.055,.056,green,6);stalk(q,.36,.055);
   }
   else bloom([0,1,0],.18,9);
  }
  return pads?'paddle cactus':globe?'barrel cactus':'columnar cactus';
 }
 if(/bamboo/.test(habit)||/^(Bambusa|Phyllostachys|Dendrocalamus|Fargesia|Chusquea|Sasa)$/.test(g)){
  size(2,11);
  for(let k=0;k<4;k++){
   const a=spin+spiral*k,h=1-k*.086;let p=move(O,a,.047);
   for(let j=1;j<=6;j++){
    const q=move(O,a,.047+.003*j*j,h*j/6);
    stem(p,q,.011,.008,j%2?green:light(green,1.15),4);
    if(j>3)tuft(q,4,.13,.012,.038);
    p=q;
   }
  }
  return 'bamboo';
 }
 if(/graminoid/.test(habit)||/^(Poaceae|Juncaceae|Cyperaceae|Restionaceae|Typhaceae|Equisetaceae)$/.test(f)){
  const sedge=f==='Cyperaceae',rush=f==='Juncaceae',reed=f==='Typhaceae';
  size(...(reed||g==='Phragmites'?[1.5,3]:[.22,1.05]));
  for(let i=0;i<27;i++){
   const a=spin+i*spiral,r=range(.08,.51);
   leaf(move(O,a,.026),a,r,.8-r*.94,reed?.035:.015,light(green,range(.75,1.29)),.24);
  }
  for(let i=0;i<5;i++){
   const a=spin+i*spiral,p=move(O,a,range(.05,.27),range(.73,.97));
   stem(O,p,.009,.006);
   if(reed)bulb(p,.024,.1,.024,0x734526,6);
   else for(let j=0;j<5;j++){
    const d=a+j*spiral,q=move(move(p,0,0,-j*.025),d,sedge?.072:rush?.035:.018,.025);
    if(sedge||rush)stem(move(p,0,0,-j*.025),q,.004,.003,green);
    bulb(q,.014,rush?.018:.043,.013,sedge?0x856432:0xc8a966,3,d);
   }
  }
  return sedge?'sedge':rush?'rush':reed?'cattail':'graminoid';
 }
 if(/^(Nymphaeaceae|Nelumbonaceae|Hydrocharitaceae|Pontederiaceae)$/.test(f)||/^(Lemna|Nuphar|Nymphaea|Nelumbo|Eichhornia)$/.test(g)){
  const high=g==='Nelumbo'||g==='Pontederia';size(...(high?[.34,.89]:g==='Lemna'?[.002,.006]:[.07,.25]));
  for(let j=0;j<5;j++){
   const a=spin+j*spiral,r=high?.27:g==='Victoria'?3.5:.57;
   const p=move(O,a,r*1.53,high?range(.4,.73):.06);
   if(high)stem(O,p,.014,.011);
   for(let i=0;i<12;i++){
    const M=k=>move(p,a+k*(high?TAU:5.95)/12,r,r*(high?.15:.025));
    face(p,M(i+1),M(i),light(green,.93+.08*cos(i)));
   }
  }
  if(g!=='Lemna'){const p=[0,.76,0];stem(O,p,.032,.026);bloom(p,.42,12);bloom(p,.32,9,flower,.72)}
  return 'aquatic pads';
 }
 if(vine&&!/Orchidaceae/.test(f)){
  size(...(/liana/.test(habit)?[2.5,8.5]:[.7,2.2]));
  const woody=/liana/.test(habit),twist=woody?range(.61,.95):1.04;
  let p=O;
  for(let j=1;j<=16;j++){
   const a=spin+j*twist,q=move(O,a,.059,j/16);
   if(woody)stem(p,q,.017-j*.00053,.0165-j*.00053,bark,5);
   else stem(p,q,.009,.006);
   p=q;
   const u=move(q,a,.046,.01);stem(q,u,.004,.002);
   if(f==='Fabaceae')frond(u,a,.12,.026,.066,4);
   else if(g==='Hedera'||g==='Vitis'||f==='Cucurbitaceae')for(let k=-1;k<=1;k++)leaf(u,a+k*.68,k?.088:.123,-.044,.035,green);
   else leaf(u,a,.116,-.037,f==='Convolvulaceae'?.061:.044,light(green,range(.95,1.25)));
   if(j%6===0&&floral[f])bloom(q,.041,5);
  }
  return /liana/.test(habit)?'liana':'twining vine';
 }
 const rosette=/^(Agave|Yucca|Aloe|Haworthia|Echeveria|Dudleya|Sempervivum|Aeonium|Gasteria|Furcraea|Hesperaloe)$/.test(g)||f==='Bromeliaceae';
 if(rosette||(/succulent/.test(habit)&&!shrub&&!tree)){
  const trunk=tree||g==='Yucca'&&shrub;size(...(trunk?[1.5,5]:/^(Agave|Yucca|Furcraea)$/.test(g)?[.5,1.7]:[.09,.45]));
  const p=trunk?[0,.77,0]:[0,.027,0],len=trunk?.31:.9;
  if(trunk)stem(O,p,.06,.042,bark,7);
  for(let j=0;j<30;j++){
   const a=spin+j*spiral,t=j/30,w=len*(f==='Bromeliaceae'?.047:g==='Yucca'?.031:.105)*(1-t*.61);
   const c=light(green,.76+.42*t),r=len*(1-.92*t),h=len*(t*.88+.045);
   const end=leaf(p,a,r,h,w,c,.085);
   if(g==='Agave'||g==='Aloe')stem(end,move(end,a,.029,.018),.008,0,0x884d31);
  }
  if(f==='Bromeliaceae'&&!trunk){
   const q=[0,1.33,0];stem(p,q,.017,.009);
   for(let j=0;j<11;j++)leaf([0,.86+.043*j,0],spin+j*spiral,.12-j*.007,.13,.045,j%2?0xcf492b:0xf79039);
  }
  return trunk?'tree rosette':f==='Bromeliaceae'?'bromeliad':rosette?'succulent rosette':'succulent';
 }
 if(tree||shrub||/^(Quercus|Acer|Betula|Salix|Populus|Magnolia|Prunus|Sequoia|Eucalyptus|Platanus|Ginkgo|Fagus|Arbutus|Arctostaphylos)$/.test(g)){
  const bush=shrub&&(!tree||habit.indexOf('shrub')<habit.indexOf('tree'));
  const oak=g==='Quercus',umbrella=/^(Vachellia|Acacia|Albizia|Samanea|Delonix)$/.test(g)||name==='Pinus pinea';
  const falling=g==='Salix'||g==='Eucalyptus',slim=/^(Betula|Populus|Alnus)$/.test(g);
  const low=/subshrub/.test(habit);
  size(...(bush?(low?[.27,.94]:[.8,3.2]):shrub?[3.5,7.5]:wet?[9,24]:[6,17]));
  return canopy(name,tri,{height:name==='Magnolia grandiflora'?14:H,green,bark,flower,shrub:bush,narrow:slim,pendulous:falling,umbrella},compact);
 }
 const orchid=f==='Orchidaceae',aroid=f==='Araceae';
 const lily=/^(Iridaceae|Amaryllidaceae|Liliaceae|Asparagaceae|Asphodelaceae|Colchicaceae|Hyacinthaceae)$/.test(f);
 const banana=/^(Musaceae|Heliconiaceae|Strelitziaceae|Zingiberaceae|Cannaceae)$/.test(f);
 if(orchid||lily||aroid||banana||epi){
  size(...(banana?[1.2,3.9]:epi?[.12,.42]:[.21,.78]));
  const origin=banana?[0,.57,0]:O;
  if(banana)stem(O,origin,.056,.037,green,6);
  if(/pseudobulb/.test(habit))for(let j=0;j<3;j++)bulb(move(O,j*spiral,.074,.115),.059,.114,.06,green);
  for(let i=0;i<(lily?14:8);i++){
   const a=spin+i*spiral,t=i/(lily?14:8),r=banana?.5:aroid?.39:lily?.24:.35;
   const h=banana?.12+t*.33:t*.49+.21;
   if(aroid){
    const q=move(O,a,.22,h);stem(O,q,.014,.008);
    leaf(q,a,r,-.073,.139,green);for(const s of [-1,1])leaf(q,a+s*1.48,.157,.042,.088,green);
   }else leaf(origin,a,r*(1-t*.74),h,lily?.026:banana?.087:.071,light(green,range(.84,1.18)),.162);
  }
  const tip=[.073,.88,0];
  if(!banana)stem(O,tip,.013,.008);
  if(orchid){
   const spread=range(.078,.119),lip=range(.046,.084);
   for(let i=0;i<3;i++){
    const p=between(O,tip,.72+i*.14),a=spin+i*2.72,q=move(p,a,.137,.044);
    stem(p,q,.006,.005);
    // Three sepals, two petals and a contrasting labellum in a forward-facing plane.
    for(let k=0;k<6;k++){
     const m=k*PI/3,u=move(q,a+PI/2,sin(m)*spread,cos(m)*spread);
     const b=move(between(q,u,.47),a,k===3?lip:.023);
     const w=k%2?.042:.025,c=k===3?0xc55b63:flower;
     const l=move(b,a+PI/2,cos(m)*w,-sin(m)*w),r=move(b,a+PI/2,-cos(m)*w,sin(m)*w);
     face(q,l,u,c);face(q,u,r,light(c,.86));
    }
    bulb(move(q,a,.026),.022,.019,.02,0xffda76,4);
   }
   return epi?'epiphytic orchid':'ground orchid';
  }
  if(aroid){leaf(tip,spin,.11,.21,.112,0xe5edb6);stem(tip,move(tip,spin,.106,.135),.02,.014,0xecc961,6);return 'spathe and spadix'}
  if(banana)return 'paddle leaf';
  if(f==='Iridaceae'){
   for(let k=0;k<3;k++){
    const a=spin+TAU*k/3;leaf(tip,a,.158,-.038,.056,flower,.33);leaf(tip,a,.072,.046,.015,0xefb843);
    leaf(tip,a+PI/3,.069,.132,.042,light(flower,1.1));
   }
   return 'iris';
  }
  if(lily)bloom(tip,.158,6,flower,.72);
  return lily?'six tepals':'strap epiphyte';
 }
 if(!habit&&!f)return null;
 const disk=f==='Asteraceae',umbel=f==='Apiaceae',pea=f==='Fabaceae',poppy=f==='Papaveraceae';
 const whorls=pea||f==='Lamiaceae'||g==='Digitalis'||g==='Delphinium';
 const mat=/creep|prostrate|mat-form/.test(habit);
 size(...(mat?[.05,.17]:annual?[.14,.54]:[.19,.78]));
 const stems=g==='Helianthus'?1:whorls?2:3;
 for(let i=0;i<stems;i++){
  const a=spin+i*spiral,q=move(O,a,stems===1?.035:range(.14,.36),(.87-i*.116)*(mat?.56:1));
  stem(O,q,.016,.008);
  for(let j=0;j<5;j++){
   const b=a+j*spiral,p=between(O,q,.099+j*.117);
   if(g==='Lupinus')for(let k=0;k<7;k++)leaf(p,b+k*TAU/7,.136,.045,.017);
   else if(poppy||umbel||pea)frond(p,b,.176,.038,.072,4);
   else leaf(p,b,.235-j*.022,.046,stems===1?.084:.047,light(green,range(.82,1.19)));
  }
  if(disk){
   const r=g==='Helianthus'?.176:.119;
   bloom(q,r,stems===1?18:12,flower,.18);
   bulb(move(q,0,0,r*.18),r*.49,r*.18,r*.49,g==='Helianthus'?0x74401d:0xe4b345,9);
  }else if(umbel){
   for(let k=0;k<7;k++){
    const e=move(q,k*spiral,.119,.097);stem(q,e,.006,.003);
    bulb(e,.052,.032,.052,flower,4);
   }
  }else if(whorls){
   for(let k=0;k<11;k++){
    const p=between(O,q,1-.027*k),e=move(p,a+spiral*k,.058,.012);
    leaf(p,a+k*spiral,.081,.062,.031,flower);
    bulb(e,.03,.027,.032,light(flower,1.09),3);
   }
  }else if(floral[f]||floral[g]||poppy)bloom(q,poppy?.152:.107,poppy||f==='Brassicaceae'?4:5,flower,poppy?.74:.34);
  else tuft(q,5,.12,.028);
 }
 return disk?'composite head':umbel?'umbel':whorls?'flower spike':poppy?'poppy':mat?'creeping herb':'leafy herb';
}
