// Aglit World marine mammal illustrations. X points to the snout, Y up.
// LOD lengths in metres are representative estimates. Coats and markings
// depict one possible adult. Both sea lions and the orca use male profiles.
// References: NOAA Fisheries, https://www.fisheries.noaa.gov/species/
// Each final column gives the corresponding species page slug.
const profiles = {
 // Adult offshore form. NOAA Fisheries, pantropical spotted dolphin.
 'Stenella attenuata':[2.1,0x324453,0x899fa9,0xd2dedd,'pantropical-spotted-dolphin'],
 // WDC species guides, Amazon river dolphin and tucuxi.
 'Inia geoffrensis':[2.15,0x987c86,0xd59797,0xe8bfb3,'amazon-river-dolphin'],
 'Sotalia fluviatilis':[1.4,0x455768,0x798992,0xcbbcb6,'tucuxi'],
 'Megaptera novaeangliae': [13.6,0x253037,0x424d52,0xd9dfdb,'humpback-whale'],
 'Eschrichtius robustus': [13.1,0x686e73,0x858988,0xa0a09c,'gray-whale'],
 'Orcinus orca': [7.3,0x141b24,0x141b24,0xf6f3e7,'killer-whale'],
 'Delphinus delphis': [2.09,0x293542,0x97a6af,0xf2f1df,'short-beaked-common-dolphin'],
 'Tursiops truncatus': [2.76,0x495d69,0x82969f,0xd1d9d8,'common-bottlenose-dolphin'],
 'Phocoena phocoena': [1.52,0x303d48,0x78858a,0xe8e7df,'harbor-porpoise'],
 'Eumetopias jubatus': [2.96,0xb98b60,0x9f704a,0x74503a,'steller-sea-lion'],
 'Zalophus californianus': [2.23,0x513b2c,0x644636,0x765849,'california-sea-lion'],
 'Phoca vitulina': [1.59,0x858580,0x9f9d91,0xc8bfae,'harbor-seal']
};
const {sin,cos,PI}=Math,tau=PI*2,ink=0x12191e,white=0xf7f5e9;
const offset=(p,x,y,z)=>[p[0]+x,p[1]+y,p[2]+z];
const lerp=(p,q,t)=>p.map((v,i)=>v+(q[i]-v)*t);

export function marineSculpt(row,tri){
 const name=row?.[1],profile=profiles[name];
 if(!Array.isArray(profile)||typeof tri!=='function')return null;
 const [L,back,side,belly,slug]=profile;
 const hump=slug==='humpback-whale',gray=slug==='gray-whale',orca=slug==='killer-whale';
 const common=slug==='short-beaked-common-dolphin',bottle=slug==='common-bottlenose-dolphin',porpoise=slug==='harbor-porpoise';
 const seal=slug==='harbor-seal',steller=slug==='steller-sea-lion',cal=slug==='california-sea-lion';
 const boto=slug==='amazon-river-dolphin',tucuxi=slug==='tucuxi';
 const spotted=slug==='pantropical-spotted-dolphin';
 const pin=seal||steller||cal,beak=spotted||common||bottle||boto||tucuxi;
 const point=p=>[p[0]*L,p[1]*L,p[2]*L];
 function face(a,b,c,col){tri(point(a),point(b),point(c),col)}
 // Stitch successive convex cross sections. Single-point end caps avoid
 // collapsed faces at the nose or at the tip of a flipper.
 function skin(rings,paint,mirror=false){
  const emit=mirror?(a,b,c,k)=>face(b,a,c,k):face;
  for(let i=1;i<rings.length;i++){
   const a=rings[i-1],b=rings[i],n=Math.max(a.length,b.length);
   for(let j=0;j<n;j++){
    const k=(j+1)%n,c=paint(i,j,n);
    if(a.length===1)emit(a[0],b[k],b[j],c);
    else if(b.length===1)emit(a[j],a[k],b[0],c);
    else{emit(a[j],a[k],b[j],c);emit(a[k],b[k],b[j],c)}
   }
  }
 }
 const ring=(n,build)=>Array.from({length:n},(_,i)=>build(tau*i/n));
 const axial=([x,y,h,w],n)=>h?ring(n,t=>[x,y+h*cos(t),w*sin(t)]):[[x,y,0]];
 // Compact octahedral details with independent radii.
 function oval(p,x,y,z,c,n=5){
  skin([[offset(p,-x,0,0)],ring(n,t=>offset(p,0,y*cos(t),z*sin(t))),[offset(p,x,0,0)]],()=>c);
 }
 // Sections are distance from the midplane, chord centre, elevation,
 // half-chord, and thickness. Paired foils have opposing winding.
 function foil(s,sections,c,under=c){
  const rings=sections.map(([z,x,y,w,h])=>w?ring(6,t=>[x+w*cos(t),y+h*sin(t),z*s]):[[x,y,z*s]]);
  skin(rings,(_,j)=>j<3?c:under,s<0);
 }
 function dorsal(x,y,sections,c){
  skin(sections.map(([dy,dx,w,r])=>w?ring(6,t=>[x+dx+w*cos(t),y+dy,-r*sin(t)]):[[x+dx,y+dy,0]]),()=>c);
 }
 // Axial stations are [x, centre height, vertical radius, half width].
 // Interpolate the surface for markings so they stay on the body in all views.
 const N=12;
 let stations;
 function surface(x,t){
  let i=1;
  while(i<stations.length-1&&stations[i][0]<x)i++;
  const a=stations[i-1],b=stations[i],p=lerp(a,b,(x-a[0])/(b[0]-a[0]));
  const k=t*N/tau,j=Math.floor(k);
  const q=m=>[x,p[1]+p[2]*cos(m*tau/N),p[3]*sin(m*tau/N)];
  return lerp(q(j),q(j+1),k-j);
 }
 function mark(s,x,t,rx,rt,color,n=7,slant=0){
  const at=(u,v)=>{
   const a=t+v*rt+slant*u;
   return offset(surface(x+rx*u,s*a),0,.0012*cos(a),s*.0012*sin(a));
  };
  const mid=at(0,0);
  let p=at(1,0);
  for(let i=1;i<=n;i++){
   const q=at(cos(tau*i/n),sin(tau*i/n));
   if(s>0)face(mid,q,p,color);else face(mid,p,q,color);
   p=q;
  }
 }
 if(pin){
  // Swimming pose with neck lifted and rear flippers trailing separately.
  const neck=steller?.147:seal?.083:.098,hy=seal?.219:steller?.296:.306;
  stations=[
   [-.361,.17,0,0],[-.323,.16,.04,.043],[-.23,.149,.083,.079],
   [-.088,.146,.119,.12],[.041,.153,steller?.146:.127,steller?.146:.127],
   [.164,seal?.155:.185,steller?.152:.117,steller?.151:.119],
   [.24,seal?.17:.217,neck,neck*.9],[.311,hy-.021,seal?.074:neck*.73,seal?.077:neck*.7],
   [.368,hy,seal?.092:cal?.09:.088,seal?.087:.075],
   [.415,hy-.001,seal?.071:.064,.065],[.453,hy-.017,.038,.045],[.491,hy-.013,.025,.026],[.5,hy-.01,0,0]
  ];
  skin(stations.map(p=>axial(p,N)),(i,j,n)=>{
   const k=cos(tau*(j+.5)/n);
   if(cal&&i===9&&k>.92)return 0xb68f60;
   if(steller&&i>=5&&i<=7&&k<.6)return 0x895a3a;
   return k>.44?back:k<-.63?belly:side;
  });
  const fin=seal?0x505452:0x282324;
  for(const s of [-1,1]){
   if(seal){
    foil(s,[[.058,.144,.111,.061,.026],[.126,.117,.089,.052,.023],[.173,.047,.064,.043,.016],[.191,.012,.062,0,0]],fin);
    for(let j=0;j<18;j++){
     const a=j*2.39996,x=-.231+.411*(j+.42)/18;
     mark(s,x,.91+.86*sin(a),.009+.004*cos(a),.096+.038*sin(2*a),j%3?0x555852:0x6a6961,5);
    }
   }else{
    foil(s,[[.065,.148,.166,.073,.038],[.148,.117,.122,.082,.023],[.247,.029,.073,.067,.014],[.329,-.058,.048,.034,.009],[.349,-.099,.057,0,0]],fin,0x393130);
    // Small external ear flap behind the eye.
    oval(surface(.336,s*1.3),.017,.011,.014,side,6);
   }
   // Paired hind flippers sweep back from the narrow pelvis.
   foil(s,[[.008,-.322,.154,.044,.019],[.039,-.384,.145,.099,.021],[.073,-.427,.144,.073,.013],[.091,-.485,.143,0,0]],fin);
   const eye=surface(.412,s*1.35);
   oval(eye,.012,.012,.008,ink,7);
   oval(offset(eye,.004,.004,s*.006),.003,.003,.003,white,4);
   const muzzle=[.465,hy-.023,s*.022];
   oval(muzzle,.034,.021,.028,seal?0xd1c0a7:steller?0xc2966a:0x956e51,7);
   for(let k=0;k<5;k++){
    const q=offset(muzzle,.018,-.011+k*.005,s*.013);
    const tip=offset(q,-.049+.014*k,-.021+.009*k,s*.074);
    face(offset(q,0,.0016,0),q,tip,0xe6ceaa);
   }
  }
  oval([.494,hy-.008,0],.01,.013,.026,ink,7);
  return seal?'harbor seal':steller?'Steller sea lion':'California sea lion';
 }

 // Cetaceans. Separate rostrum, forehead and crown profiles keep the
 // blunt porpoise head distinct from the beaked dolphin silhouette.
 const h=spotted?.071:boto?.103:orca?.121:porpoise?.111:hump?.111:gray?.101:bottle?.093:.079;
 const y=h+.082,waist=orca?.98:hump?.9:.88;
 stations=[
  [-.464,y+.035,0,0],[-.41,y+.028,.027,.017],[-.341,y+.012,.036,.023],
  [-.241,y,.051,.039],[-.126,y+.001,h*.726,h*.582],
  [0,y+.003,h*.94,h*.79],[.134,y,h,h*waist],[.24,y,h*.94,h*waist*.96]
 ];
 if(boto)stations.push([.289,y+.004,.092,.084],[.331,y-.006,.067,.067],
  [.348,y-.032,.023,.027],[.478,y-.036,.013,.014],[.5,y-.035,0,0]);
 else if(spotted)stations.push([.306,y,.063,.054],[.36,y-.004,.049,.041],
  [.388,y-.018,.023,.026],[.459,y-.024,.012,.014],[.49,y-.023,.009,.009],[.5,y-.022,0,0]);
 else if(beak)stations.push([.328,y,h*.79,h*.75],[.384,y-.003,h*.63,h*.552],[.425,y-.024,.021,.031],[.487,y-.025,bottle?.018:.012,bottle?.024:.014],[.5,y-.024,0,0]);
 else if(hump||gray)stations.push([.344,y,h*.754,h*.739],[.433,y+.005,h*.49,h*.527],[.49,y+.011,.021,.032],[.5,y+.015,0,0]);
 else stations.push([.369,y-.005,h*.81,h*.734],[.439,y-.01,h*.59,h*.538],[.485,y-.02,h*.29,h*.287],[.5,y-.024,0,0]);
 skin(stations.map(p=>axial(p,N)),(i,j,n)=>{
  const v=cos((j+.5)*tau/n),x=stations[i][0];
  if(spotted){
   if(x>.46)return white;
   if(x>.399)return v<0?belly:back;
   if(v>(x<-.241?.69:x<.29?.15:.45))return back;
   return v<-.46?belly:side;
  }
  if(porpoise&&x>.432&&v<-.35)return back;
  if(common){
   if(v<-.57)return belly;
   if(v>(Math.abs(x-.07)<.09?-.25:.42))return back;
   return x>.065?0xdab272:side;
  }
  if(orca)return v<-.6&&x>-.321?belly:back;
  if(x<-.28)return back;
  return v>.43?back:v<-.78?belly:side;
 });
 if(boto){
  // A long low keel instead of a falcate dorsal fin.
  dorsal(-.044,surface(-.044,0)[1],[[-.031,0,.144,.027],[.006,0,.089,.017],[.017,.018,0,0]],back);
 }else if(gray){
  const anchor=-.157;
  oval(surface(anchor,0),.048,.024,.032,back,7);
  for(let j=0;j<7;j++)oval(surface(anchor-.049-.027*j,0),.014,.014-.0011*j,.018,back,4);
 }else{
  const x=hump?-.144:orca?.019:.045,top=surface(x,0)[1];
  const profile=hump?[[-.026,0,.059,.026],[.008,0,.046,.014],[.028,-.016,.014,.008],[.047,-.041,0,0]]:
   orca?[[-.022,0,.084,.026],[.036,.005,.057,.022],[.113,.002,.037,.014],[.188,-.009,.015,.009],[.216,-.02,0,0]]:
   spotted?[[-.018,0,.065,.014],[.02,.002,.039,.009],[.049,-.006,.023,.006],[.074,-.026,.011,.003],[.088,-.056,0,0]]:
   porpoise?[[-.022,0,.079,.022],[.02,0,.047,.016],[.092,-.014,0,0]]:
   [[-.022,0,.089,.02],[.029,.001,.052,.013],[.074,-.013,.029,.007],[.114,bottle?-.071:-.044,0,0]];
  dorsal(x,top,profile,back);
 }
 for(const s of [-1,1]){
  const span=hump?.202:gray?.143:orca?.164:.134,tailY=y+.028;
  // Two chord profiles curve away from a notched trailing edge.
  foil(s,[[0,-.425,tailY,.029,.013],[span*.29,-.433,tailY+.002,.047,.013],
   [span*.68,-.455,tailY+.008,.036,.008],[span*.89,-.476,tailY+.014,.018,.005],[span,-.5,tailY+.02,0,0]],back,hump||orca?white:side);
  const shoulder=y-.031;
  if(hump)foil(s,[[.055,.192,shoulder,.042,.019],[.127,.155,shoulder-.023,.048,.014],
   [.203,.105,shoulder-.046,.042,.012],[.267,.056,shoulder-.069,.031,.009],[.321,-.015,shoulder-.094,.022,.006],[.348,-.062,shoulder-.109,0,0]],0xdadfdc,white);
  else if(orca||gray)foil(s,[[.054,.214,shoulder,.057,.021],[.137,.184,shoulder-.046,.073,.026],
   [.207,.121,shoulder-.075,.055,.016],[.231,.083,shoulder-.087,0,0]],back);
  else foil(s,[[.042,.25,shoulder,.037,.012],[.093,.215,shoulder-.031,.039,.011],[.154,.141,shoulder-.059,.024,.007],[.175,.091,shoulder-.068,0,0]],back);
  const ex=boto?.297:hump||gray?.278:beak?.342:.369;
  oval(surface(ex,s*1.61),hump||gray?.006:.011,.008,.006,ink,6);
  if(orca){
   mark(s,.309,1.21,.061,.229,white,10,.08);
   mark(s,-.081,.62,.066,.336,0x89949c,9,-.11);
   mark(s,-.174,2.113,.102,.32,white,9,.17);
  }
  if(gray){
   for(let j=0;j<20;j++){
    const a=j*2.39996;
    mark(s,-.339+.795*(j+.4)/20,1.14+.835*sin(a),.014+.007*cos(a),.109+.033*sin(a*3),j%3?0xa5a69f:0xcfcabe,5);
   }
  }
  if(hump)for(let i=0;i<6;i++)oval(surface(.319+i*.029,s*(.67+.093*(i%2))),.008,.008,.009,side,4);
  if(spotted){
   mark(s,.328,1.6,.04,.102,back,10,-.055);
   mark(s,.287,1.91,.058,.056,back,9,-.27);
   // Countershading reverses the spot colours above and below the flank.
   for(let i=0;i<84;i++){
    const x=-.282+.582*((i*37+(s>0?12:0))%89)/89;
    const a=.29+2.47*((i*13+7)%83)/83;
    const radius=.002+.0021*(1+sin(i*6.6+s))*.5;
    mark(s,x,a,radius,radius/(.068-.078*Math.abs(x)),a<1.3?0xb5cdd0:0x495f6c,6);
   }
  }
  if(common)mark(s,.305,1.93,.083,.064,back,7,-.28);
  // Thin jaw crease along the side of the rostrum.
  const front=beak?.486:.483,start=gray||hump?.288:beak?.39:.399;
  for(let i=0;i<4;i++){
   const p=start+(front-start)*i/4,q=start+(front-start)*(i+1)/4;
   const at=(x,t)=>offset(surface(x,s*t),0,0,.0012*s);
   const a=at(p,1.77),b=at(q,1.77),c=at(p,1.84),d=at(q,1.84);
   face(a,b,c,ink);face(c,b,d,ink);
  }
 }
 if(spotted||boto||tucuxi)return slug;
 return hump?'humpback whale':gray?'gray whale':orca?'orca':porpoise?'harbor porpoise':common?'common dolphin':'bottlenose dolphin';
}
