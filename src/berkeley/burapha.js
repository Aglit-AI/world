// Wat Burapha Phiram. Local +z is east toward the park, +x north.
// Survey and open questions in the site receipt. The base contains a shrine
// and museum, with stairs behind. Partitions and tread counts are inferred.
export function burapha(kit,{parent,x,z,work,outlineOnly,store}){
  const {base,frame,block:B,disk:D,oval:O,hoop:H,beam:L,tube:C,face,grid,contact,post}=kit;
  const yaw=work.buildingFootprint?.[2]??1.53779633,c=Math.cos(yaw),s=Math.sin(yaw);
  const gold=0xe2ab3f,sun=0xffd975,ochre=0xb87528,ivory=0xf1e3c6,rose=0xdec1a6,
    red=0x922b20,tile=0x983c2b,wood=0x653626,bronze=0x534034,dark=0x352c27;
  const sides=[-1,1],pi=Math.PI,tau=2*pi;
  const at=(u=0,v=0)=>frame(c*u+s*v,c*v-s*u,yaw);
  at();
  function box(u,v,w,d,lo,h,k){
    B(u,(lo+h)/2,v,w,h-lo,d,k);
    contact(u,v,w,d,h,0,lo);
  }
  function peak(u,v,y,r,h){
    D(u,v,y,h*.19,r,gold,r*.73,10);
    D(u,v,y+h*.19,h*.17,r*.82,ochre,r*.98,10);
    D(u,v,y+h*.36,h*.64,r*.85,sun,.012,10);
  }
  function frameDoor(u,v,y,w,h){
    for(const i of sides){
      B(u+i*w/2,y+h/2,v,.21,h,.22,gold);
      L([u+i*(w/2+.22),y+h-.1,v],[u,y+h+w*.55,v],.12,sun,.055);
    }
    B(u,y+h,v,w+.42,.21,.26,ochre);
    face([[u-w/2,y+h,v],[u+w/2,y+h,v],[u,y+h+w*.51,v]],red);
    peak(u,v,y+h+w*.19,.2,.76);
  }
  function votive(u,v,y,h,standing){
    D(u,v,y,h*.15,h*.25,ochre,h*.22,12);
    const a=standing?.68:.48;
    if(!standing)O(u,y+h*.24,v,h*.27,h*.105,h*.17,gold,0,0,8);
    D(u,v,y+h*.15,h*(a-.15),h*(standing?.12:.18),gold,h*.11,12);
    O(u,y+h*a,v,h*.16,h*.102,h*.09,sun,0,0,8);
    O(u,y+h*(a+.154),v,h*.092,h*.12,h*.092,gold,0,0,9);
    peak(u,v,y+h*(a+.24),h*.06,h*.118);
  }
  function altar(u,v,y,h){
    box(u,v,4,1.6,y,y+.48,wood);
    B(u,y+.5,v,4.1,.08,1.72,red);
    votive(u,v,y+.54,h,false);
    for(const i of sides){
      D(u+i*1.6,v+.4,y+.54,.46,.15,bronze,.24,12);
      for(let j=-2;j<=2;j++){
        const p=[u+i*1.6+j*.13,y+1.54-.067*j*j,v+.4];
        L([u+i*1.6,y+.94,v+.4],p,.021,0x4c6e45);
        O(...p,.1,.125,.1,j%2?sun:0xf3c7c4,0,0,7);
      }
    }
    D(u,v+.64,y+.54,.26,.28,bronze,.38,16);
    for(let j=-2;j<=2;j++)L([u+.04*j,y+.79,v+.64],[u+.08*j,y+1.2,v+.64],.013,red);
  }
  // The east gate, central aisle and side galleries have independent
  // openings. The floor slab does not seal the western stairwell.
  const floor=.12,roof=6.06;
  box(0,0,21,16,-.35,floor,ivory);
  box(0,0,21,16,5.55,roof,rose);
  for(const i of sides){
    box(i*10.36,0,.28,16,floor,5.55,ivory);
    box(i*6,7.87,9,.26,floor,5.55,ivory);
    box(i*5,1.7,.22,6.8,floor,5.55,rose);
    box(i*5,-6,.22,4,floor,5.55,rose);
    box(i*7.95,-7.86,5.1,.28,floor,5.55,ivory);
    box(i*6.08,-10.4,.24,4.8,-.4,26.5,rose);
    for(let j=0;j<4;j++){
      const y=8.2+4.6*j;
      B(i*6.22,y,-10.4,.13,2.16,1.06,wood);
      B(i*6.3,y,-10.4,.09,1.85,.8,dark);
      for(const q of sides)L([i*6.27,y+1,-10.4+q*.73],[i*6.27,y+1.94,-10.4],.096,gold);
    }
    for(let j=0;j<4;j++){
      const u=i*(2.4+2.32*j);
      box(u,8.43,.38,.42,floor,4.45,ivory);
      B(u,4.29,8.43,.62,.33,.58,gold);
    }
  }
  box(0,7.87,3,.26,3.2,5.55,ivory);
  frameDoor(0,8.06,floor,3,3.08);
  B(0,4.8,8.62,21.8,.16,2.86,gold,0,0,.33);
  B(0,5.65,8.08,21.35,.38,.22,ochre);
  B(0,5.93,8.08,21.4,.13,.27,sun);
  // The two flights share a broad turning landing. The central and upper
  // walls stop short of the corresponding doorway at each end.
  box(0,-12.69,12.4,.22,-.4,26.5,rose);
  box(0,-10.4,12.4,4.8,26.5,26.86,ivory);
  box(0,-10.4,12.4,4.8,-.4,floor,ivory);
  box(1,-7.9,9,.22,floor,26.5,rose);
  box(-4.8,-7.9,2.6,.22,3.25,roof,rose);
  box(-4.8,-7.9,2.6,.22,roof+3.1,26.5,rose);
  box(-4.78,-9.18,2.36,2.36,roof-.22,roof,ivory);
  box(4.78,-10.4,2.36,4.4,2.84,3.09,ivory);
  for(let j=0;j<18;j++){
    const u=-3.4+j*.4,h=floor+(j+1)*2.97/19;
    box(u,-11.45,.4,2.04,h-.24,h,ivory);
    box(-u,-9.24,.4,2.04,h+2.73,h+2.97,ivory);
  }
  box(0,-10.36,7.2,.13,floor,roof+.95,rose);
  box(-4.78,-10.36,2.36,.13,roof,roof+.95,gold);
  box(0,-10.4,12.4,4.8,9.45,9.8,rose);
  for(const i of sides){
    for(const v of [-6.8,6.8]){
      const u=i*9.2;
      D(u,v,roof,.48,.68,gold,.51,12);
      for(let j=0;j<7;j++)D(u,v,roof+.48+j*.44,.29,1.06-j*.115,ivory,.83-j*.1,16);
      peak(u,v,roof+3.4,.32,1.4);post(u,v,.63,roof+4.8,roof);
    }
    box(i*10.32,0,.15,15.6,roof,roof+.98,bronze);
    box(i*8.25,-7.81,4.14,.16,roof,roof+.96,bronze);
  }
  // Leave a gap in the rear rail for access from the upper landing.
  box(0,7.81,20.64,.16,roof,roof+.96,bronze);
  // Shrine and museum displays. The miniatures repeat the standing pose.
  altar(0,-4.5,floor,3.6);
  for(const i of sides){
    for(const v of [-4.6,1.25,5.25]){
      box(i*8.97,v,1.18,2.35,floor,1.04,wood);
      B(i*8.97,1.09,v,1.24,.1,2.42,red);
      for(let j=-1;j<=1;j++)votive(i*8.97,v+j*.68,1.14,j?.68:1.05,true);
    }
    for(let j=0;j<4;j++)B(i*3.1,.136,1.55*j-1.8,1.72,.025,1.08,red);
  }
  if(!store&&!outlineOnly)return;
  // Enclosure and raised gable over the east entry. Passage aligns with
  // the service lane, well clear of the two side gate pillars.
  for(const i of sides){
    box(i*8.36,13.1,12.72,.45,-.35,.85,ivory);
    box(i*8.36,13.1,12.72,.26,.85,1.78,wood);
    B(i*8.36,1.81,13.1,12.74,.14,.53,gold);
    for(let j=0;j<5;j++){
      const u=i*(2.34+j*3.02);
      box(u,13.1,.58,.62,-.35,2.26,ivory);
      peak(u,13.1,2.26,.48,j?1.48:3.17);
    }
    for(let j=0;j<32;j++)B(i*(2.25+j*.38),1.29,13.27,.13,.8,.14,ochre);
    box(i*14.42,0,.45,26,-.35,1.7,ivory);
    B(i*14.42,1.77,0,.54,.14,26,gold);
    for(let j=0;j<8;j++)peak(i*14.42,11-j*3,1.84,.39,1.34);
    box(i*9,-13,10.8,.45,-.35,1.72,ivory);
  }
  frameDoor(0,13.1,0,4.42,3.25);
  // Southern hall. Repeated transverse gables with upturned finials,
  // lower side eaves, freestanding porch supports and a recessed doorway.
  at(-39,-10);
  box(0,0,14,30,-.65,.88,ivory);
  for(let j=0;j<5;j++)box(0,15.2+j*.4,5,.4,-.24,.88-(j+1)*.14,ivory);
  box(0,-12,11,.4,.88,10.7,ivory);
  for(const i of sides){
    box(i*3.4,10,4.2,.4,.88,10.7,ivory);
    box(i*5.3,-1,.4,22,.88,10.7,ivory);
    for(let j=0;j<6;j++){
      const v=-10+j*3.6;
      B(i*5.53,5.64,v,.15,4.6,1.64,wood);
      B(i*5.62,5.64,v,.055,4.12,1.35,red);
      for(const q of sides)L([i*5.66,7.96,v+q*.98],[i*5.66,9.5,v],.105,gold);
      B(i*5.61,3.27,v,.27,.24,1.98,gold);
    }
    for(const v of [-13.8,-10,-6,-2,2,6,10,13.8]){
      box(i*6.24,v,.46,.46,.88,10.5,ivory);
      B(i*6.24,1.21,v,.68,.42,.68,ochre);
      D(i*6.24,v,9.32,.88,.29,gold,.62,8);
    }
    for(let j=0;j<3;j++){
      const a=1.42+j*2.22,b=18.8-j*3.16,len=24+2.6*j;
      B(i*a,b,0,4.15,.27,len,tile,0,-i*.96);
      B(i*(a+1.18),b-1.64,0,.17,.32,len+.24,red);
      for(const q of sides){
        const v=q*(len/2+.04);
        L([i*(a-1.2),b+1.7,v],[i*(a+1.2),b-1.7,v],.136,gold);
        C([[i*(a+1.18),b-1.65,v],[i*(a+1.54),b-1.52,v],[i*(a+1.75),b-.73,v]],.095,sun);
      }
    }
    for(let j=0;j<6;j++)B(i*2.4,.905,7.7-j*2.25,2,.048,1.35,red);
  }
  for(const q of sides){
    const v=q*12;
    face([[-6.82,10.44,v],[6.82,10.44,v],[0,20.64,v]],red);
    for(const i of sides)L([i*6.8,10.5,v+q*.09],[0,20.6,v+q*.09],.145,gold);
    for(let j=0;j<5;j++)H(0,13.3,v+q*.15,.46+j*.39,.068,gold);
    peak(0,v,20.27,.35,2.08);
  }
  B(0,20.38,0,.58,.45,24.4,ochre);
  box(0,0,13.8,28,10.25,10.52,wood);
  box(0,10,2.6,.36,4.68,10.4,ivory);
  frameDoor(0,10.26,.88,2.6,3.8);
  altar(0,-8,.88,6.4);
  at();
  if(store&&!outlineOnly){
    // Sample only the occupied level. Treads and the upper terrace use
    // slab contacts so there is no terrain cliff at the stair opening.
    const local=(X,Z)=>[(X-x)*c-(Z-z)*s,(X-x)*s+(Z-z)*c];
    const shrine='Luangpho Yai',hall='Wat Burapha Phiram';
    const exhibits=sides.flatMap(i=>[-4.6,1.25,5.25].map(v=>[i*8.97,v,1.18,2.35]));
    const galleryDoors=sides.flatMap(i=>[[i*5,-2.85,0,2.3],[i*5,6.4,0,2.6]]);
    const flight={kind:'stairs',name:hall,x:-4.72,confidence:'inferred'};
    const plans=[
      {building:'siam-roi',id:'1',revision:2,floorLabel:'F1',y:floor,
       rooms:[{x:-5,z:-8,w:10,d:16,name:shrine,kind:'hall'},
        ...sides.map(i=>({x:i<0?-10.5:5,z:-8,w:5.5,d:16,name:hall,kind:'gallery'})),
        {x:-6.2,z:-12.8,w:12.4,d:4.8,name:hall,kind:'stairs'}],
       furniture:[[0,-4.5,4,1.6],...exhibits],windows:[],doors:[[0,8,3,0],[-4.77,-8,2.37,0],...galleryDoors],
       features:[{...flight,id:'roi-ascent',z:-11.45,to:['2']},
         {kind:'exit',id:'roi-east',name:hall,x:0,z:8,outdoors:true,publicEntry:true,to:[]}]},
      {building:'siam-roi',id:'2',revision:2,floorLabel:'F2',y:roof,
       rooms:[{x:-10.5,z:-8,w:21,d:16,name:shrine,kind:'terrace'},
         {x:-6.2,z:-12.8,w:12.4,d:4.8,name:hall,kind:'stairs'}],
       footprints:[{kind:'partition',points:Array.from({length:36},(_,j)=>[6.22*Math.sin(tau*j/36),6.22*Math.cos(tau*j/36)])}],
       furniture:[],windows:[],doors:[[-4.77,-8,2.37,0]],
       features:[{...flight,id:'roi-descent',z:-9.24,to:['1']}]}];
    const south=[{building:'siam-roi-hall',id:'1',revision:1,floorLabel:'F1',y:.88,
      rooms:[{x:-5.5,z:-12,w:11,d:22,name:hall,kind:'hall'}],furniture:[[0,-8,4,1.6]],windows:[],
      doors:[[0,10,2.6,0]],features:[{kind:'exit',id:'roi-hall-east',name:hall,x:0,z:10,outdoors:true,publicEntry:true,to:[]}]}];
    parent.userData.buraphaFloor={
      door:{x,z},
      walkAt(X,Z){
        const [u,v]=local(X,Z);
        if(Math.abs(u)<=10.5&&Math.abs(v)<=8)return base+floor;
        if(Math.abs(u+39)<=7&&Math.abs(v+10)<=15)return base+.88;
      },
      mapAt(X,Z,height){
        const [u,v]=local(X,Z);
        if(Math.abs(u+39)<5.5&&v> -22&&v<0&&Math.abs(height-.88)<1.4)
          return {name:hall,room:hall,id:'1',plans:south,x:u+39,z:v+10,planAngle:-yaw,obstacles:[],outline:true};
        const stair=v<=-8&&v>=-12.8&&Math.abs(u)<=6.2;
        if(!stair&&(Math.abs(u)>10.5||Math.abs(v)>8))return;
        if(height< -1||height>roof+1.3)return;
        return {name:hall,room:stair||Math.abs(u)>5?hall:shrine,id:height>4.7?'2':'1',plans,x:u,z:v,planAngle:-yaw,obstacles:[],outline:true};
      }
    };
  }
}
