// Original adult studies. Dimensions in mm, with shared profiles for both levels of detail.
// Proportions and field marks from San Diego Zoo (capybara), UW Primate Info Net
// (olive baboon), Tama Zoological Park (tanuki), and UC IPM (roof and Norway rats).
export function mammalDetail(row,tri,compact=false){
  const name=row[1],sides=[-1,1],ink=0x1b1920,glint=0xfff7db;
  const {cos,sin,PI,hypot}=Math,round=compact?8:12;
  let scale=1;
  const v=([x,y,z])=>[x*.001*scale,y*.001*scale,z*.001*scale];
  const face=(a,b,c,color)=>tri(v(a),v(b),v(c),color);
  // Sections from rump to snout. Each gives x, lower and upper y, half-width.
  function profile(rows,coat,belly,top=coat){
    let prev;
    for(const [x,lo,hi,r] of rows){
      const loop=[];
      for(let i=0;i<round;i++){
        const angle=i*PI*2/round;
        loop.push([x,(hi+lo+(hi-lo)*cos(angle))*.5,r*sin(angle)]);
      }
      if(prev)for(let i=0;i<round;i++){
        const j=(i+1)%round,up=cos((i+.5)*PI*2/round);
        const c=up<-.57?belly:typeof top==='function'?top(up,x):up>.8?top:coat;
        if(prev[0][1]!==prev[round/2][1])face(prev[i],prev[j],loop[i],c);
        if(r)face(loop[i],prev[j],loop[j],c);
      }
      prev=loop;
    }
  }
  function oval(x,y,z,a,b,d,c,angle=0,n=compact?5:8,m=compact?3:4){
    function point(i,j){
      const u=i*2*PI/n,w=(j/m-.5)*PI,dx=a*cos(u)*cos(w),dy=b*sin(w);
      return [x+dx*cos(angle)-dy*sin(angle),y+dx*sin(angle)+dy*cos(angle),z+d*sin(u)*cos(w)];
    }
    let prev;
    for(let j=0;j<=m;j++){
      const next=Array.from({length:n},(_,i)=>point(i,j));
      if(prev)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        if(j>1)face(prev[i],next[i],prev[k],c);
        if(j<m)face(prev[k],next[i],next[k],c);
      }
      prev=next;
    }
  }
  // Continuous tapered limbs and tails, sharing vertices at each bend.
  function stroke(joints,c,n=compact?5:7){
    let prev;
    for(let j=0;j<joints.length;j++){
      const [x,y,z,r,color=c]=joints[j],p=joints[Math.max(0,j-1)],q=joints[Math.min(joints.length-1,j+1)];
      const dx=q[0]-p[0],dy=q[1]-p[1],dz=q[2]-p[2],h=hypot(dx,dy),l=hypot(h,dz);
      const a=h?-dy/h:1,b=h?dx/h:0,loop=[];
      for(let i=0;i<n;i++){
        const u=i*2*PI/n,s=r*sin(u),t=r*cos(u);
        loop.push([x+a*t-b*dz/l*s,y+b*t+a*dz/l*s,z+h/l*s]);
      }
      if(prev)for(let i=0;i<n;i++){
        const k=(i+1)%n;
        face(prev[i],prev[k],loop[i],color);
        if(r)face(prev[k],loop[k],loop[i],color);
      }
      prev=loop;
    }
  }
  function eye(x,y,z,r,s){
    oval(x,y,s*z,r,r,r*.75,ink);
    if(!compact)oval(x+.24*r,y+.26*r,s*(z+.68*r),r*.23,r*.23,r*.14,glint,0,5,3);
  }
  // Adult silhouettes in mm. Field marks and cover references, Dec 2026:
  // https://www.nps.gov/prsf/learn/nature/striped-skunk.htm
  // https://www.nps.gov/grca/learn/nature/mt-lion.htm
  // https://www.nps.gov/bith/learn/nature/bobcat.htm
  // https://www.nps.gov/cwdw/learn/nature/gray-fox.htm
  const white=0xf5f0df;
  if(name==='Mephitis mephitis'||name==='Procyon lotor'||name==='Didelphis virginiana'){
    const skunk=name==='Mephitis mephitis',possum=name==='Didelphis virginiana';
    const fur=skunk?0x24232b:possum?0x858285:0x807568,faceFur=possum?white:fur;
    scale=skunk?1:1.28;
    const skin=0xd89689;
    profile([[-218,149,149,0],[-197,83,213,59],[-139,69,251,96],[-47,65,237,92],[58,69,208,76],[114,89,184,56],[144,128,128,0]],fur,skunk?ink:0xa79e90,
      skunk?(up,x)=>up>.38&&(x>=58||up<.91)?white:fur:fur);
    profile([[76,146,146,0],[115,95,200,58],[158,92,187,55],[208,94,147,32],[249,108,132,13],[252,118,118,0]],faceFur,skunk?ink:white);
    oval(247,122,0,13,11,16,possum?skin:ink);
    for(const s of sides){
      oval(119,187,s*47,20,possum?30:20,10,ink);
      if(!skunk&&!possum){
        oval(179,151,s*42,40,22,12,ink,-.16);
        oval(179,171,s*39,32,7,10,white,-.22);
      }
      oval(180,149,s*40,11,11,8,skunk?0x886449:0xc59559);
      eye(182,149,46,8,s);
      for(const back of [true,false]){
        const x=(back?-145:75)+s*10,z=s*(back?56:48);
        stroke([[x,143,z,41],[x+(back?17:-10),76,z,26],[x-7,21,z,15,ink],[x,9,z,12,ink]],fur);
        oval(x+11,10,z,29,10,16,possum?skin:ink);
      }
    }
    if(skunk){
      stroke([[148,190,0,7],[174,178,0,5],[209,147,0,3],[236,133,0,1]],white);
      stroke([[-178,160,0,29],[-250,225,0,54],[-279,315,0,76],[-260,400,0,85],[-195,453,0,64],[-120,458,0,0]],fur,10);
      for(const s of sides)stroke([[-196,188,s*23,11],[-260,249,s*55,17],[-277,320,s*69,21],[-254,400,s*78,20],[-195,454,s*56,15],[-124,457,0,0]],white);
    }else if(possum){
      stroke([[-182,145,0,22],[-260,85,0,16],[-345,36,6,12,skin],[-455,14,32,8,skin],[-524,16,86,4,skin],[-542,39,112,0,skin]],ink);
    }else{
      stroke([[-183,136,0,36],[-231,117,0,47,ink],[-272,91,0,49],[-316,71,0,49,ink],[-357,58,5,46],[-401,51,16,44,ink],[-441,49,34,38],[-477,52,50,26,ink],[-499,57,61,0,ink]],0xc5b9a7,9);
    }
    return name;
  }
  const bob=name==='Lynx rufus',cat=bob||name==='Puma concolor';
  const red=name==='Vulpes vulpes',gray=name==='Urocyon cinereoargenteus',fox=red||gray;
  if(cat||fox||name==='Canis latrans'){
    // Scale the entire rig, including feet and markings, for smaller adults.
    scale=bob?.61:fox?.53:cat?1:.82;
    const coat=bob?0xb18a61:cat?0xc78e56:red?0xc45928:gray?0x827f7a:0xa68b68;
    const light=0xefd8b4,dark=cat?0x423028:0x504439;
    const flank=gray?0xbe6135:coat;
    profile([[-610,531,531,0],[-563,391,678,118],[-420,335,750,157],[-196,362,712,135],[53,308,702,150],[232,286,738,174],[354,366,759,135],[447,605,605,0]],coat,light,cat?coat:gray?0x55535a:red?coat:0x726755);
    stroke([[254,548,0,161],[394,653,0,138],[508,726,0,108]],coat,10);
    const nose=cat?709:801;
    profile([[393,723,723,0],[469,622,838,101],[558,610,850,123],[636,623,806,95],[nose,649,718,40],[nose+8,680,680,0]],coat,light);
    for(const s of sides){
      const z=86*s;
      if(cat&&!bob)oval(489,829,z,51,58,29,dark,-.3);
      else stroke([[489,789,z,61],[467,bob?912:959,112*s,18],[450,bob?954:985,121*s,0,dark]],coat);
      oval(510,835,z,30,cat?34:51,23,0xbf8268,-.22);
      oval(616,750,s*91,33,21,15,dark,.24);
      oval(623,752,s*99,18,15,10,0xe4bb62);
      eye(628,753,105,10,s);
      oval(nose-38,664,s*37,56,37,42,white);
      if(cat)oval(650,681,s*76,24,12,12,dark,-.68);
      for(const hind of [true,false]){
        const x=(hind?-417:251)+s*(hind?40:-37),w=s*105;
        oval(x,469,w,hind?140:96,hind?224:198,79,coat,hind?.49:-.15);
        stroke([[x,460,w,88],[x+(hind?60:-23),305,w,68],[x-(hind?84:6),159,w,43],[x-(hind?50:0),48,w,36,red?ink:flank]],flank);
        oval(x+(hind?-17:34),33,w,cat?77:62,33,49,red?ink:light);
      }
      if(bob)for(let i=0;i<8;i++)oval(-318+i*73,494+61*(i%2),s*(i<5?133:146),22,15,13,dark,.49);
    }
    oval(nose,699,0,28,22,45,ink);
    if(bob)stroke([[-551,562,0,47],[-674,521,0,48],[-742,490,0,32,dark],[-763,475,0,0,dark]],coat);
    else if(cat)stroke([[-535,554,0,56],[-720,476,0,46],[-849,253,0,40],[-992,103,0,39],[-1144,82,15,40],[-1251,129,43,43,dark],[-1278,170,64,30,dark],[-1276,191,72,0,dark]],coat,9);
    else stroke([[-540,549,0,55],[-725,440,0,98],[-905,261,0,fox?126:92],[-1081,168,0,90,gray?ink:coat],[-1238,139,0,0,red?white:ink]],coat,9);
    return name;
  }
  if(name==='Hydrochoerus hydrochaeris'){
    const tawny=0xac774e,light=0xca9666,dark=0x684535,feet=0x503731;
    profile([[-565,406,406,0],[-527,265,545,118],[-431,190,625,197],[-255,167,652,218],[-32,163,625,209],[153,179,598,189],[276,247,594,143],[369,346,532,75],[390,443,443,0]],tawny,light,0x936041);
    profile([[166,473,473,0],[246,371,632,116],[345,345,666,142],[447,338,643,135],[571,350,595,115],[615,389,563,92],[629,472,472,0]],0xb67e50,light,tawny);
    oval(569,454,0,72,93,113,0x80533b);
    oval(608,536,0,32,29,85,0x543a30);
    for(const s of sides){
      oval(621,551,s*51,18,10,19,ink);
      oval(290,646,s*97,44,53,25,dark,.39);
      if(!compact)oval(291,651,s*114,29,35,12,0x37282a,.39);
      oval(446,558,s*107,48,24,22,0x84502f,.14);
      eye(456,562,125,15,s);
      stroke([[635,429,0,4],[619,421,s*54,4],[577,425,s*101,1]],0x47312c);
      for(const back of [true,false]){
        const x=(back?-335:176)+s*(back?31:-21),z=125*s;
        oval(x,321,z,back?130:89,168,back?87:70,tawny,back?.28:-.16);
        stroke([[x,307,z,77],[x+(back?47:-14),189,z,53],[x+(back?-36:0),94,z,34,dark],[x,34,z,28,dark]],tawny);
        oval(x+14,23,z,57,22,38,feet);
        if(!compact)for(let i=0,k=back?3:4;i<k;i++)oval(x+55,15,z+20*(i-(k-1)/2),36,14,13,0x382a26,-.08,5,3);
      }
      if(!compact)for(let i=0;i<7;i++){
        const x=-314+i*59,z=s*(209-.00021*(x+187)**2);
        face([x,449,z],[x+23,432,z],[x-41,366,z+s*7],i%2?0x986643:0xbf885b);
      }
    }
    return 'Capybara';
  }
  if(name==='Papio anubis'){
    const olive=0x81754d,mane=0x665937,shade=0x50462f,skin=0x373035;
    profile([[-323,438,438,0],[-289,325,513,82],[-201,309,550,119],[-57,290,562,111],[88,268,615,135],[188,300,638,125],[261,391,605,90],[295,498,498,0]],olive,0x988965,mane);
    // The tail rises off the rump before bending sharply downward.
    stroke([[-264,470,0,29],[-339,513,0,23],[-402,551,0,20],[-425,545,5,19],[-452,485,12,17],[-475,367,26,15],[-473,259,47,14],[-447,200,72,13],[-439,189,75,0]],mane);
    oval(236,558,0,133,145,121,mane,.45);
    oval(300,588,0,101,106,99,shade);
    profile([[288,555,555,0],[337,474,663,92],[382,453,626,71],[430,440,560,59],[481,444,533,51],[499,476,505,36],[502,492,492,0]],skin,0x443638,0x413739);
    for(const s of sides){
      const z=s*83,fx=157+s*36,hx=-215-s*38;
      oval(hx,369,z,83,136,60,olive,.34);
      stroke([[hx,380,z,61],[hx+78,242,z,45],[hx-11,82,z,26,shade],[hx+3,34,z,20,skin]],olive);
      oval(hx+35,21,z,68,19,27,skin,-.06);
      stroke([[fx,480,z,58],[fx-23,304,z*1.21,42],[fx+50,86,z*1.26,25,shade],[fx+59,34,z*1.31,20,skin]],mane);
      oval(fx+79,21,z*1.31,41,20,29,skin,-.18);
      for(let i=0;i<(compact?3:6);i++){
        const x=214-i*(compact?70:36),y=540-i*(compact?22:11);
        stroke([[x,y,s*99,45],[x-24,y-68,s*121,29],[x-48,y-144,s*136,0]],i%2?mane:0x73633e,5);
      }
      oval(265,587,s*111,27,34,15,skin);
      oval(359,621,s*62,42,17,26,0xb29870,-.19);
      oval(382,598,s*57,15,13,14,0xcb8b3e);
      eye(390,599,63,9,s);
      oval(491,505,s*22,12,9,12,ink,.26);
      stroke([[501,472,0,3],[484,467,s*44,4],[439,480,s*59,1]],ink);
    }
    return 'Olive baboon';
  }
  if(name==='Nyctereutes viverrinus'){
    const fur=0x8a775e,soot=0x352d2b,silver=0xccc0a2,dark=0x554537;
    profile([[-280,193,193,0],[-246,132,267,72],[-179,103,300,94],[-52,91,313,104],[75,96,300,104],[146,111,284,92],[191,173,245,66],[200,213,213,0]],fur,0xada085,dark);
    stroke([[-220,205,0,36],[-294,175,2,46],[-356,124,14,40],[-410,99,25,28,soot],[-438,92,32,0,soot]],dark,8);
    oval(155,235,0,104,92,100,0xb29e7d,-.25);
    oval(199,245,0,74,69,77,fur);
    oval(244,217,0,55,29,42,silver,-.15);
    oval(291,221,0,14,12,17,ink);
    for(const s of sides){
      const z=57*s;
      for(const back of [true,false]){
        const x=(back?-163:101)+(back?-s:s)*17;
        stroke([[x,169,z,42],[x+(back?28:-11),106,z,28],[x+(back?-12:0),50,z,19,soot],[x,19,z,15,soot]],dark);
        oval(x+11,13,z,27,12,19,soot);
      }
      oval(159,303,s*51,27,38,23,soot,.29);
      oval(166,310,s*64,14,20,10,0x907361,.31);
      oval(176,219,s*74,58,41,29,silver,.17);
      oval(202,249,s*69,58,26,24,soot,.2);
      oval(240,253,s*43,24,23,25,soot);
      oval(217,279,s*57,31,9,15,silver,.03);
      eye(238,258,67,9,s);
      if(!compact)for(let i=0;i<4;i++){
        const x=123-i*13,y=227+i*15;
        stroke([[x,y,s*83,20],[x-47,y-43,s*113,0]],i%2?fur:0x9e8c70);
      }
    }
    return 'Japanese raccoon dog';
  }
  if(name!=='Rattus rattus'&&name!=='Rattus norvegicus')return;
  const roof=name==='Rattus rattus',coat=roof?0x494344:0x836449,bib=roof?0xa09990:0xbda78b,skin=roof?0x966966:0xc6897c;
  const r=roof?1:1.21;
  profile([[-93*r,41,41,0],[-85*r,17,66,22],[-59*r,10,83,34*r],[-24*r,10,82,35*r],[18*r,11,71,31*r],[52*r,14,65,25*r],[82*r,17,50,17*r],[105*r,22,36,7],[109*r,28,28,0]],coat,bib);
  const tail=roof?0x524043:0x99716a,t=roof?1:.94;
  stroke([[-84*r,34,0,5],[-126*r,16,10,4.5],[-181*t,5,28,4],[-220*t,4,25,3],[-262*t,3,1,2.5],[-291*t,2,-4,1.6],[-316*t,2,7,0]],tail);
  oval(107*r,30,0,5,4,6,skin);
  for(const s of sides){
    const ear=roof?13:10;
    oval(40*r,67,s*17,ear,ear*1.17,6,coat,.47);
    oval(41*r,68,s*21,ear*.76,ear*.92,4,skin,.47);
    eye(70*r,48,20*r,roof?5:4.7,s);
    for(const back of [true,false]){
      const x=(back?-55:34)*r+s*6,z=s*22*r;
      oval(x,29,z,back?21*r:11,23,back?13:9,coat,back?.6:-.26);
      stroke([[x,30,z,10],[x+(back?-13:4),10,z,5],[x+4,5,z,4,skin]],coat);
      oval(x+11,3.8,z,17,3.6,6,skin);
    }
    if(!compact)for(let i=-1;i<2;i++)stroke([[90*r,29,s*12,.6],[110*r,31+9*i,s*48,0]],0xd5bba2,3);
  }
  return roof?'Black rat':'Brown rat';
}
