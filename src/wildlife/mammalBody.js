// Related species share joint layout. Length, proportions and coat vary by
// taxon. Sizes are illustrative unless the survey supplies mass in grams.
export function mammalBody(row,{solid,tube,eye,rnd,pick,setScale},lowDetail=false){
  const [,name,,,,,family,order,,traits]=row;
  const genus=name.split(' ')[0],is=pattern=>pattern.test(family);
  const elephant=order==='Proboscidea',rhino=family==='Rhinocerotidae';
  const hippo=family==='Hippopotamidae',giraffe=family==='Giraffidae'&&genus==='Giraffa';
  const horse=family==='Equidae',camel=family==='Camelidae',deer=family==='Cervidae';
  const bovine=family==='Bovidae',pig=is(/^(Suidae|Tayassuidae)$/);
  const hoof=/^(Artiodactyla|Perissodactyla)$/.test(order);
  const primate=order==='Primates',ape=is(/^(Hominidae|Hylobatidae)$/);
  const bear=family==='Ursidae',cat=family==='Felidae',dog=family==='Canidae';
  const mustelid=family==='Mustelidae',otter=/^(Lutra|Lontra|Enhydra|Aonyx|Amblonyx|Pteronura)$/.test(genus);
  const shrew=/^(Eulipotyphla|Afrosoricida|Macroscelidea|Notoryctemorphia)$/.test(order);
  const spiny=is(/^(Erethizontidae|Hystricidae|Tachyglossidae)$/)||/^(Erinaceus|Atelerix|Hemiechinus)$/.test(genus);
  const armored=/^(Cingulata|Pholidota)$/.test(order);
  const squirrel=family==='Sciuridae',beaver=family==='Castoridae',platypus=family==='Ornithorhynchidae';
  const rodent=order==='Rodentia',hare=family==='Leporidae';
  const long=mustelid||is(/^(Herpestidae|Viverridae)$/),compact=spiny||bear||beaver||hippo||rhino;
  const heavy=elephant||hippo||rhino;
  const pale=0xeee4cd,ink=0x282328,skin=0xba8776;
  const fur=name==='Vulpes lagopus'?0xe9e6df:heavy?0x847e7a:giraffe?0xe8be73:bear?(name==='Ursus maritimus'?pale:0x40312b):
    cat?0xc29762:otter?0x654332:shrew?0x655c59:pick([0x996840,0x705548,0x817469,0x876449,0x605554]);
  const length=name==='Ursus maritimus'?2.35:otter?.78:elephant?5:rhino||hippo?3.4:giraffe?2.8:horse||camel?2.2:bear?1.65:
    hoof?1.23:beaver?.83:shrew?.096:rodent?(squirrel?.27:.16):primate?.6:hare?.42:long?.38:cat||dog?.88:.43;
  const mass=traits?.mass;
  setScale((mass>0?Math.cbrt(mass/1000)*(compact?.31:long?.52:.39):length)*(.94+.12*rnd()));
  // Keep the catalogue scale and the dedicated mammalDetail models.
  // Here +X is forward, Y is height and Z separates the paired limbs.
  const smallCat=genus==='Felis',wolf=genus==='Canis',ursine=genus==='Ursus';
  if(smallCat||wolf||ursine){
    const snow=name==='Ursus maritimus',black=name==='Ursus americanus';
    const coat=ursine?(snow?0xe6dfcb:black?0x352f2c:0x654736):wolf?0x887c70:0xb88959;
    const shade=ursine?(snow?0xcfc6b3:black?0x252329:0x50392e):wolf?0x514f50:0x754e39;
    const cream=ursine?(snow?0xf5efdc:0xaa825e):wolf?0xdecba8:0xf1ddbb;
    const H=ursine?.455:wolf?.47:.393,B=ursine?.253:wolf?.178:.154,W=ursine?.198:wolf?.138:.124;
    const ball=(x,y,z,a,b,c,color,tilt=0)=>solid(x,y,z,a,b,c,color,tilt,lowDetail?8:12,lowDetail?5:7);
    ball(-.025,H,0,.412,B,W,coat);
    ball(-.252,H+.013,0,.188,B*.96,W*.94,coat);
    ball(.209,H+.015,0,.202,B*1.09,W*1.04,coat);
    if(!ursine)ball(.14,H-B*.53,0,.18,B*.58,W*.8,cream);
    if(ursine&&!snow&&!black)ball(.157,H+.17,0,.186,.143,.163,coat,.15);
    const X=ursine?.494:wolf?.482:.431,Y=H+(ursine?.093:wolf?.195:.151),R=ursine?.155:wolf?.134:.144;
    ball(.326,(H+Y)*.5,0,.242,R*1.07,R*.93,coat,ursine?.31:.65);
    ball(X,Y,0,R*1.08,R,R*.93,coat);
    const noseX=X+R*(smallCat?1.12:wolf?1.93:1.66);
    const muzzleY=Y-R*.315;
    ball((X+R*.48+noseX)/2,muzzleY,0,(noseX-X)*.44,R*.405,R*.51,cream,-.11);
    ball(noseX,muzzleY+.017,0,R*.176,R*.147,R*.246,ink);
    for(const s of [-1,1]){
      const ez=s*R*.522,ex=X+R*.74,ey=Y+R*.135;
      ball(ex,ey,ez,R*.148,R*.131,R*.112,shade);
      ball(ex+.006,ey,ez+s*.006,R*.119,R*.108,R*.09,ursine?ink:0xc69544);
      ball(ex+.014,ey,ez+s*.013,.009,.013,.009,ink);
      ball(ex+.019,ey+.006,ez+s*.018,.0035,.0035,.0035,0xfff6da);
      const ear=[X-R*.38,Y+R*.68,s*R*.56];
      if(ursine){
        ball(...ear,.058,.061,.038,coat);
        ball(ear[0]+.028,ear[1]+.013,ear[2]+s*.023,.03,.036,.025,shade);
      }else{
        const tip=[X-R*.49,Y+R*(wolf?1.68:1.46),s*R*.77];
        tube(ear,tip,R*.48,.005,shade,9);
        tube([ear[0]+.037,ear[1]+.018,ear[2]],[tip[0]+.011,tip[1]-.022,tip[2]],.031,.003,0xc38d78,7);
        ball(noseX-.033,muzzleY-.012,s*.031,.046,.037,.04,cream);
      }
      for(const rear of [false,true]){
        const x=(rear?-.259:.238)+s*(rear?.042:-.034),z=s*W*.69,k=ursine?.087:wolf?.055:.049;
        const knee=[x+(rear?.066:-.034),H*.62,z],ankle=[x+(rear?-.055:-.012),H*.245,z];
        const paw=[ankle[0]+.025,.04,z];
        ball(x,H*.84,z,k*(rear?1.78:1.36),H*.41,k*1.28,coat,rear?.36:-.17);
        tube([x,H,z],knee,k*1.23,k,coat,9);
        tube(knee,ankle,k,k*(ursine?.81:.58),coat,9);
        ball(...ankle,k*.68,k*.72,k*.66,coat);
        tube(ankle,paw,k*(ursine?.81:.58),k*.63,coat,8);
        ball(paw[0]+.018,.036,z,ursine?.098:.065,.036,k*.85,ursine?shade:cream);
      }
    }
    if(!ursine){
      const tail=wolf?[[-.34,H+.044,0,.067],[-.54,H-.044,.012,.081],[-.71,.221,.041,.085],[-.83,.147,.066,.059],[-.93,.104,.095,.004]]:
        [[-.36,H,.012,.033],[-.54,H-.044,.036,.032],[-.693,.398,.075,.03],[-.756,.577,.113,.028],[-.743,.737,.109,.027],[-.679,.788,.089,.023]];
      // Round the bends while retaining the two attachment endpoints.
      const curve=[tail[0]];
      for(let i=1;i<tail.length;i++)for(const t of [.25,.75])
        curve.push(tail[i].map((v,k)=>v*t+tail[i-1][k]*(1-t)));
      curve.push(tail.at(-1));
      curve.forEach(([x,y,z,r],i)=>{
        if(!i)return;
        const tone=i>=curve.length-2?shade:coat;
        tube(curve[i-1].slice(0,3),[x,y,z],curve[i-1][3],r,tone,8);
        if(i<curve.length-1||smallCat)solid(x,y,z,r,r,r,tone,0,lowDetail?5:7,4);
      });
    }
    return family;
  }
  const h=(giraffe?.92:heavy?.42:hoof&&!pig?.56:long?.168:shrew?.182:primate?.41:cat||dog?.4:compact?.295:.24)+rnd()*.026;
  const r=Math.min(h*.89,(heavy?.308:compact?.249:long?.113:hoof?.202:.169)*(.93+.14*rnd()));
  const w=r*(.78+.16*rnd()),side=[-1,1];
  const neck=giraffe?.84:horse||camel?.34:deer||bovine?.24:primate?.295:bear?.088:long?.045:.095;
  const x=primate?.235:giraffe?.58:hoof?.49:.403,y=h+neck;
  const head=elephant?.224:hippo?.234:hoof?.117:primate?.189:long?.114:.148;
  const muzzle=platypus?.211:shrew||armored||horse||dog?.183:primate||cat?.054:hoof?.148:.098;
  const nose=x+head*.69+muzzle;
  solid(0,h,0,.427,r,w,fur,primate?.53:0,10,6);
  solid(-.214,h+.015,0,.221,r*1.03,w*.99,fur);
  if(!heavy&&!armored)solid(.03,h-r*.57,0,.302,r*.48,w*.78,otter||rodent||hare?pale:fur);
  tube([.21,h,0],[x,y,0],Math.min(r,.168),head*.79,fur,9);
  solid(x,y,0,head*1.08,head,head*.91,fur,0,10,6);
  solid(nose-muzzle*.69,y-head*.32,0,muzzle*.79,head*(platypus?.17:.48),head*.65,platypus?0x4f4140:cat||otter?pale:fur,-.12);
  if(!elephant&&!platypus)solid(nose,y-head*.36,0,.023,head*(pig?.34:.16),head*(pig?.51:.26),pig?skin:ink);
  if(elephant){
    const a=[x+.154,y,0],b=[x+.284,y-.19,0],c=[x+.316,.109,0];
    tube(a,b,.103,.074,fur,9);tube(b,c,.074,.046,fur,9);tube(c,[x+.442,.15,0],.046,.035,fur);
  }
  if(rhino)tube([nose-.062,y+.012,0],[nose+.008,y+.231,0],.065,0,pale,8);
  if(camel&&genus==='Camelus')solid(-.09,h+r*.85,0,.162,.14,.108,fur);
  if(armored||spiny)for(let i=0;i<10;i++){
    const u=i/10,a=-.38+u*.69,b=h+r*Math.sqrt(1-(a/.446)**2);
    if(armored)solid(a,b-.073,0,.064,.108,w*1.05,i%2?0x64544c:0x8d7766,-.32);
    else for(let j=-3;j<=3;j++){
      const p=[a,b-.041-.014*Math.abs(j),j*w*.26];
      tube(p,[a-.128,b+.083-.021*Math.abs(j),j*w*.4],.032,0,(i+j)%2?0x54433b:0xd6c39e,4);
    }
  }
  for(const s of side){
    eye(x+head*.55,y+head*.17,s*head*.728,head*(shrew?.076:.127));
    if(elephant){
      solid(x-.068,y,s*.216,.162,.22,.042,fur,-.33);
      tube([x+.138,y-.11,s*.072],[x+.387,y-.15,s*.105],.031,0,pale);
    }else if(!shrew&&!platypus&&!otter){
      const ear=hare?.221:horse||dog?.099:rodent?.068:.056;
      const a=[x-head*.55,y+head*.7,s*head*.54];
      if(cat||dog||horse)tube(a,[a[0]-.025,a[1]+ear+.05,s*head*.84],head*.43,0,fur);
      else solid(a[0],a[1]+ear*.34,a[2],.042,ear,.033,fur,.46);
    }
    if(bovine||giraffe||deer){
      const a=[x-.046,y+head*.76,s*.045],b=[x-.104,y+head+(giraffe?.07:.14),s*.11];
      tube(a,b,.021,.012,giraffe?fur:0x74553e);
      if(deer)for(let j=0;j<3;j++)tube([b[0]+.02*j,b[1]-.04*j,b[2]-.02*j],[b[0]+.05+j*.047,b[1]+.09-j*.04,b[2]],.013,0,0x74553e);
      else if(giraffe)solid(...b,.021,.024,.021,ink);
      else tube(b,[x-.17,b[1]+.055,s*.129],.013,0,ink);
    }
    if(giraffe||/^(Panthera pardus|Panthera onca|Acinonyx jubatus)$/.test(name)){
      for(let i=0;i<14;i++){
        const dx=(i%7-3)*.092,dy=(i<7?-.32:.32)*r;
        solid(dx,h+dy,s*w*Math.sqrt(1-(dx/.427)**2-.32**2),.036,.037,.017,0x633b22);
      }
    }
    if(/^Panthera tigris$/.test(name)||horse&&name!=='Equus caballus'&&/quagga|zebra|grevyi/.test(name)){
      for(let j=-3;j<=3;j++)tube([j*.086,h+r*.77,s*w*.47],[j*.086+.058,h-r*.47,s*w*.86],.037,0,ink);
    }
    for(const back of [true,false]){
      const a=(back?-.253:.24)+s*(back?.029:-.018),b=s*w*.62;
      const k=(heavy?.092:long?.039:hoof?.054:.058)*(back?1.17:1);
      const knee=[a+(heavy?0:back?.068:-.041),h*.57,b],ankle=[a+(back?-.049:.009),h*.23,b];
      const foot=[a+(back?-.02:.032),.025,b];
      solid(a,h*.88,b,k*1.47,h*.34,k*1.1,fur,back?.31:-.13);
      tube([a,h,b],knee,k,k*.79,fur,7);
      tube(knee,ankle,k*.8,k*(heavy?.77:.44),fur,7);
      tube(ankle,foot,k*(heavy?.77:.44),k*(heavy?.8:.37),fur);
      solid(foot[0]+.021,.026,b,back&&hare?.149:heavy?.09:hoof?.04:.067,.026,heavy?.077:k*.69,hoof||primate?ink:fur);
    }
  }
  if(beaver||platypus)solid(-.545,h*.52,0,.245,.04,.114,0x483833,.41);
  else if(squirrel){
    const a=[-.34,h,0],b=[-.54,h+.25,0],c=[-.4,h+.581,0];
    tube(a,b,.064,.133,fur,9);tube(b,c,.133,.102,fur,9);tube(c,[-.154,h+.549,0],.102,.008,fur,8);
  }else if(!ape&&!bear&&!spiny&&!is(/^(Caviidae|Vombatidae|Hylobatidae|Phascolarctidae)$/)){
    const l=hare?.074:deer?.136:hoof?.32:cat||primate?.81:dog?.52:.39+.34*rnd();
    const a=[-.37,h,0],b=[-.406-l*.52,h*.57,.027],c=[-.4-l,Math.max(.042,h*.23),.084];
    const radius=rodent||shrew?.015:dog?.081:long?.048:.033;
    tube(a,b,radius,radius*.82,fur,7);tube(b,c,radius*.82,cat?.026:.008,cat?ink:fur,7);
  }
  return family||order||'mammal';
}
