// Additional road users share the traffic paint mask and instance batches.
// Half length, half width, waist, roof in metres. Local +Z is forward.
export const vehicles={
  bicycle:[.91,.32,.84,1.7],motorcycle:[1.08,.41,.84,1.58],scooter:[.94,.36,.8,1.63],
  rickshaw:[1.36,.69,.85,1.78],van:[2.70,1,1.04,2.36],minibus:[3.04,1.03,1.02,2.55],
  bus:[5.27,1.23,1.1,3.12],doubleDecker:[5.43,1.24,1.04,4.35],coach:[5.81,1.24,1.38,3.54],
  boxTruck:[3.75,1.19,1.15,3.37],semi:[7.18,1.25,1.28,3.92],tanker:[4.48,1.24,1.24,3.38],
  refuse:[4.17,1.2,1.2,3.14],fireEngine:[4.08,1.21,1.18,3.19],
  ambulance:[2.96,1.06,1,2.62],police:[2.43,.96,.95,1.69]
};
export const narrow=kind=>kind==='bicycle'||kind==='scooter'||kind==='motorcycle';

export function drawVehicle(kind,box,face){
  const [l,w,h,roof]=vehicles[kind],ink='#202837',metal='#adbcca',glass='#36556b',
    paper='#f7f5ea',red='#ce323c',amber='#ffbd32',blue='#2254af',lamp='#fff5c9';
  const sides=[-1,1];
  function wheel(x,z,r,depth){
    const p=(i,f,d)=>[x+d*depth,r+r*f*Math.sin(i*Math.PI/9),z+r*f*Math.cos(i*Math.PI/9)];
    for(let i=0;i<18;i++){
      face(p(i,1,-.5),p(i+1,1,-.5),p(i+1,1,.5),p(i,1,.5),ink);
      for(const s of sides){
        const f=kind==='bicycle'?.88:.55;
        face(p(i,1,.5*s),p(i+1,1,.5*s),p(i+1,f,.5*s),p(i,f,.5*s),ink);
        if(kind!=='bicycle'||i%3===0)
          face(p(i,f,.5*s),p(i+1,f,.5*s),p(i+1,0,.53*s),p(i,0,.53*s),i%3?metal:glass);
      }
    }
  }
  // Square tubes in the bike's sagittal plane: fork, frame and bent limbs.
  function rod(x,y,z,Y,Z,r,color){
    const k=r/Math.hypot(Y-y,Z-z),a=(Z-z)*k,b=(y-Y)*k;
    const p=(i,j,t)=>[x+i*r,(t?Y:y)+j*a,(t?Z:z)+j*b];
    for(const s of sides){
      face(p(s,-1,0),p(s,1,0),p(s,1,1),p(s,-1,1),color);
      face(p(-1,s,0),p(1,s,0),p(1,s,1),p(-1,s,1),color);
    }
  }
  if(narrow(kind)){
    const pedal=kind==='bicycle',small=kind==='scooter',r=pedal?.33:small?.23:.31,a=l-r;
    for(const s of sides)wheel(0,s*a,r,pedal?.045:.155);
    rod(0,r,a,1,.39,.034,metal);rod(0,r,-a,.34,.04,.036,ink);
    rod(0,r,-a,.85,-.15,.03,null);rod(0,.85,-.15,.34,.04,.035,null);
    rod(0,.34,.04,.91,.42,.042,null);rod(0,.85,-.15,.91,.42,.035,null);
    if(!pedal){
      box(0,.54,-.27,.38,.35,.66,null);
      box(0,small?.69:.74,.28,small?.36:.42,small?.55:.3,.37,null);
      box(0,.9,.5,.24,.15,.12,lamp);
      box(0,.68,-a,.21,.09,.1,red);
    }
    box(0,.87,-.18,.25,.078,.42,ink);box(0,1,.39,w*2,.045,.04,metal);
    const shoulder=roof-.39;
    rod(0,.96,-.15,shoulder,.02,.157,null);
    box(0,roof-.16,.075,.29,.32,.32,ink);
    box(0,roof-.158,.232,.28,.12,.044,glass);
    box(0,roof-.053,.074,.3,.107,.33,paper);
    for(const s of sides){
      const x=.166*s,foot=pedal?.34+s*.11:.32;
      rod(x,.94,-.14,.69,.18,.078,glass);rod(x,.69,.18,foot,.04,.063,ink);
      box(x,foot,.108,.15,.084,.27,ink);
      rod(x,shoulder,.02,1.08,.19,.056,null);rod(x,1.08,.19,1,.39,.05,ink);
      box(x,1,.39,.11,.1,.12,ink);
    }
    return;
  }
  const bus=['bus','doubleDecker','coach','minibus'].includes(kind);
  const truck=['boxTruck','semi','tanker','refuse','fireEngine'].includes(kind);
  const emergency=['ambulance','fireEngine','police'].includes(kind);
  const auto=kind==='rickshaw',police=kind==='police';
  const body=kind==='fireEngine'?red:emergency?paper:auto?'#248264':kind==='doubleDecker'?red:null;
  const r=truck||bus&&l>4?.452:auto?.21:.344;
  const axle=l-(bus?1.48:truck?1.16:.69);
  box(0,.37,0,w*1.77,.24,2*l-.16,ink);
  box(0,(h+.41)/2,0,w*2,h-.41,2*l,body);
  for(const s of sides){
    wheel(s*(w-.08),-axle,r,.23);
    if(!auto)wheel(s*(w-.08),axle,r,.23);
    if(truck)wheel(s*(w-.08),-axle+1.08,r,.23);
    if(kind==='semi')for(const z of [l-3.1,l-4.15])wheel(s*(w-.08),z,r,.23);
    box(s*w*.73,h-.22,l,.35,.14,.06,lamp);
    box(s*w*.74,h-.24,-l,.2,.29,.046,red);
    box(s*(w+.07),h+.41,l-(police?1.15:.35),.16,.27,.12,ink);
  }
  if(auto)wheel(0,l-.26,r,.15);
  const cabEnd=truck?l-(kind==='fireEngine'?3.32:2.32):police?-1.56:-l+.035;
  const front=l-(police?1.02:auto?.38:.104);
  const top=truck?Math.min(2.85,roof-.18):roof-(emergency?.21:.12);
  const depth=front-cabEnd,mid=(front+cabEnd)/2;
  box(0,(h+top)/2,mid,2*w-.024,top-h,depth,body);
  box(0,top+.06,mid,2*w,.12,depth,auto?amber:body);
  const glassTop=kind==='doubleDecker'?2.25:top;
  box(0,(h+glassTop)/2,front,2*w-.29,glassTop-h-.16,.036,glass);
  box(0,h-.23,l,w*.84,.29,.04,ink);
  box(0,.54,-l,.41,.14,.04,paper);
  if(bus||police||auto)box(0,(h+glassTop)/2,cabEnd,2*w-.26,glassTop-h-.21,.05,glass);
  for(const s of sides){
    const count=bus?Math.round(depth/1.33):police||auto?2:1;
    const bay=bus||police||auto?depth/count:1.25;
    for(let i=0;i<count;i++){
      const z=front-(i+.5)*bay;
      box(w*s,(h+glassTop)/2,z,.034,glassTop-h-.23,bay-.095,glass);
      if(kind==='doubleDecker')box(w*s,3.39,z,.034,1.21,bay-.095,glass);
    }
    box(w*s,h-.07,mid,.048,.104,depth,emergency?blue:metal);
    if(bus){
      for(const z of [front-.67,mid-.4])for(const k of sides)
        box((w+.026)*s,1.41,z+k*.268,.04,1.86,.49,ink);
    }
    if(emergency){
      box(w*s,h-.26,mid,.05,.19,depth,police?ink:red);
      box(.38*s,top+.166,front-.56,.72,.094,.28,s>0?red:blue);
    }
  }
  if(bus){
    if(kind==='doubleDecker')box(0,3.39,front,2*w-.22,1.24,.05,glass);
    box(0,glassTop-.21,front+.032,1.6,.28,.05,ink);
    box(0,glassTop-.21,front+.065,1.08,.065,.02,amber);
  }
  if(!truck)return;
  const rear=-l+.08,end=cabEnd-.18,span=end-rear,z=(end+rear)/2;
  if(kind==='tanker'){
    const p=(i,d)=>[1.09*Math.sin(i*Math.PI/10),roof-1.1+1.1*Math.cos(i*Math.PI/10),d];
    for(let i=0;i<20;i++){
      face(p(i,rear),p(i+1,rear),p(i+1,end),p(i,end),i%10===5?amber:metal);
      for(const d of [rear,end])face(p(i,d),p(i+1,d),[0,roof-1.1,d],[0,roof-1.1,d],metal);
    }
  }else{
    box(0,(h+roof)/2,z,2*w,roof-h,span,kind==='refuse'?'#35856c':emergency?red:paper);
    for(const s of sides){
      box(w*s,h+.21,z,.05,.18,span,emergency?paper:null);
      if(emergency)for(let i=0;i<3;i++)box(w*s,h+.79,rear+(i+.5)*span/3,.06,.97,span/3-.12,metal);
      box(.86*w*s,(h+roof)/2,rear,.08,roof-h,.067,metal);
    }
    if(kind==='refuse')box(0,h+.55,rear,w*1.62,1.09,.19,ink);
    if(emergency){
      for(const s of sides)box(.43*s,roof+.04,z,.08,.08,span,metal);
      for(let i=0;i<11;i++)box(0,roof+.04,rear+(i+.5)*span/11,.86,.06,.06,metal);
    }
  }
}
