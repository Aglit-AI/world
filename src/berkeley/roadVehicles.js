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

// Estimated liveries within the existing vehicle class, never extra trips.
const primeMarkets=new Set('US CA GB DE FR IT ES JP'.split(' '));
const parcelMarkets=new Set('US CA GB DE FR IT ES JP AU NL BE AT IE CH MX BR IN SG NZ PL PT SE'.split(' '));
const coats={Prime:'#263c52',DHL:'#ffcf19',FedEx:'#fafafa'};
export function carrier(kind,code,hour){
  if(!parcelMarkets.has(code)||!['van','boxTruck','semi'].includes(kind))return '';
  const roll=Math.random(),day=hour>=7&&hour<21;
  if(roll>=(day?.24:kind==='van'?.025:.105))return '';
  const pick=Math.random();
  if(primeMarkets.has(code)&&pick<.46)return 'Prime';
  return pick<(code==='US'||code==='CA'?.9:.62)?'FedEx':'DHL';
}

// Side-panel lettering baked into each shared mesh. No texture downloads.
function parcelPanel(name,side,w,y,z,span,height,face){
  const glyphs={
    P:'e99e888',R:'e99eca9',I:'e44444e',M:'9ff9999',E:'f88e88f',
    D:'e99999e',H:'999f999',L:'888888f',F:'f88e888',X:'9966699'
  };
  const word=name.toUpperCase(),unit=Math.min(span/(word.length*5+3),height/12);
  const point=(u,v)=>[side*(w+.016),y+unit*v,z-side*unit*u];
  const ink=name==='DHL'?'#cb1832':name==='Prime'?'#f5faff':'#532683';
  for(let i=0;i<word.length;i++){
    const glyph=glyphs[word[i]];
    for(let row=0;row<7;row++){
      const bits=parseInt(glyph[row],16),top=3.5-row+(name==='Prime'?1:0);
      for(let j=0;j<4;j++){
        if(!(bits&(8>>j)))continue;
        const x=i*5+j-(word.length*5-1)/2;
        let end=j+1;
        while(end<4&&(bits&(8>>end)))end++;
        const b=x+end-j;
        face(point(x,top),point(b,top),point(b,top-1),point(x,top-1),
          name==='FedEx'&&i>=3?'#ff671b':ink);
        j=end-1;
      }
    }
  }
  if(name!=='Prime')return;
  const curve=x=>-4.8+.018*x*x,blue='#36c6ff';
  for(let x=-9;x<9;x+=2)face(point(x,curve(x)),point(x+2,curve(x+2)),
    point(x+2,curve(x+2)-.85),point(x,curve(x)-.85),blue);
  face(point(7,-3),point(10,-3),point(9,-5.6),point(8.8,-3.9),blue);
}

export function drawVehicle(kind,box,face,name='',paneFace=face){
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
    // The rider is a World resident attached to the moving saddle.
    if(pedal)box(0,.34,.04,.36,.04,.04,metal);
    return;
  }
  const electric=kind==='van'&&name==='Prime';
  const truck=['boxTruck','semi','tanker','refuse','fireEngine'].includes(kind);
  const emergency=['ambulance','fireEngine','police'].includes(kind);
  const auto=kind==='rickshaw',police=kind==='police';
  const body=coats[name]||(kind==='fireEngine'?red:emergency?paper:auto?'#248264':null);
  const r=truck?.452:auto?.21:.344;
  const axle=l-(truck?1.16:.69);
  box(0,.37,0,w*1.77,.24,2*l-.16,ink);
  // Keep daylight beneath a trailer. The tractor, fuel tanks and box
  // have separate silhouettes rather than one continuous slab.
  if(truck){
    const cab=kind==='fireEngine'?3.32:2.32;
    box(0,(h+.41)/2,l-cab/2,w*2,h-.41,cab,body);
    box(0,h-.1,-cab/2-.03,w*2,.2,2*l-cab-.1,metal);
    for(const s of sides){
      box(w*.75*s,.69,l-cab-.5,.44,.49,.94,metal);
      box(s*(w-.09),.641,l-.33,.194,.085,.57,ink);
    }
  }else box(0,(h+.41)/2,0,w*2,h-.41,2*l,body);
  for(const s of sides){
    wheel(s*(w-.08),-axle,r,.23);
    if(!auto)wheel(s*(w-.08),axle,r,.23);
    if(truck)wheel(s*(w-.08),-axle+1.08,r,.23);
    if(kind==='semi')for(const z of [l-3.1,l-4.15])wheel(s*(w-.08),z,r,.23);
    if(!electric){
      box(s*w*.73,h-.22,l,.39,.192,.054,ink);
      box(s*w*.73,h-.196,l+.027,.325,.084,.018,lamp);
      box(s*(w*.73+.112),h-.26,l+.03,.087,.038,.018,amber);
    }
    box(s*w*.74,h-.24,-l,.2,.29,.046,red);
    box(s*(w+.052),h+.41,l-(police?1.15:kind==='van'&&!electric||kind==='ambulance'?.99:.48),.16,.27,.12,ink);
  }
  if(auto)wheel(0,l-.26,r,.15);
  const cabEnd=truck?l-(kind==='fireEngine'?3.32:2.32):police?-1.56:-l+.035;
  const panelVan=kind==='van'||kind==='ambulance';
  const front=l-(police?1.02:auto?.38:panelVan&&!electric?.58:.104);
  const top=truck?Math.min(2.85,roof-.18):roof-(emergency?.21:.12);
  const depth=front-cabEnd,mid=(front+cabEnd)/2;
  const swept=panelVan||truck||police;
  if(swept){
    const rake=panelVan&&!electric?.43:police?.52:truck?.2:.24;
    function rim(y,width,nose,tail,cut){
      return [[width,y,nose-cut],[width-cut,y,nose],[-width+cut,y,nose],[-width,y,nose-cut],
        [-width,y,tail+cut],[-width+cut,y,tail],[width-cut,y,tail],[width,y,tail+cut]];
    }
    const low=rim(h,w-.014,front,cabEnd,.115),high=rim(top,w-.062,front-rake,cabEnd+.025,.142);
    const cap=rim(top+.112,w-.144,front-rake-.102,cabEnd+.13,.132);
    for(let i=0;i<8;i++){
      const j=(i+1)%8;
      // Keep cargo walls solid and cut the actual cab windows through.
      if(i===1||i===3||i===7||police&&i===5){
        if(!police&&i!==1){
          const side=i===3?-1:1;
          const edge=front-1.36;
          face([side*(w-.062),top,edge],[side*(w-.062),top,cabEnd+.025+.142],
            [side*(w-.014),h,cabEnd+.115],[side*(w-.014),h,edge],body);
        }
        if(i===5)paneFace(high[i],high[j],low[j],low[i],glass);
      }else face(high[i],high[j],low[j],low[i],body);
      face(cap[i],cap[j],high[j],high[i],body);
      const center=[0,top+.112,mid];
      face(cap[i],cap[j],center,center,body);
    }
    const pane=(x,y)=>[x,y,front+.012-rake*(y-h)/(top-h)];
    function wind(a,b,c,d,color,base=color){
      paneFace(pane(a,top-.083),pane(b,top-.083),pane(c,h+.075),pane(d,h+.075),color,base);
    }
    // Edge gaskets bridge the swept shell to the inset panes. Keep the
    // dashboard and headrests below eye level so the driver remains visible.
    face(high[1],high[2],pane(.22-w,top-.083),pane(w-.22,top-.083),ink);
    face(low[1],low[2],pane(.17-w,h+.075),pane(w-.17,h+.075),ink);
    for(const s of sides){
      const j=s>0?1:2;
      face(high[j],pane(s*(w-.22),top-.083),pane(s*(w-.17),h+.075),low[j],ink);
      const z=police?.17:front-1.05;
      box(s*w*.48,h+.11,z,.5,.43,.11,ink);
      box(s*w*.48,h+.38,z,.31,.16,.1,'#394656');
    }
    box(0,h+.034,front-.21,w*1.61,.065,.37,ink);
    wind(.22-w,w-.22,w-.17,.17-w,'#87adc3','#283d53');
    wind(.3-w,.58-w,.85-w,.71-w,'#adc6d5','#3d566c');
    if(truck){
      for(let j=0;j<4;j++)box(0,h-.35+j*.081,l+.043,w*.81,.03,.037,metal);
      for(const k of [-1,0,1])box(.61*k,top+.041,front-rake-.02,.125,.067,.078,amber);
      if(kind==='semi'||kind==='boxTruck'){
        const fair=(s,y,z)=>[s*(w-.21),y,z];
        for(const s of sides)face(fair(s,roof-.07,cabEnd+.1),fair(s,top+.11,front-rake-.29),
          fair(s,top+.08,front-rake-.29),fair(s,top+.08,cabEnd+.1),body);
        face(fair(-1,roof-.07,cabEnd+.1),fair(1,roof-.07,cabEnd+.1),
          fair(1,top+.11,front-rake-.29),fair(-1,top+.11,front-rake-.29),body);
      }
    }
    for(const s of sides){
      const side=(z,y)=>[s*(w-.006-.048*(y-h)/(top-h)),y,z];
      const rear=police?cabEnd+.22:front-1.36;
      const upper=side(front-rake-.17,top-.093),lower=side(front-.151,h+.092);
      const left=side(rear,top-.093),right=side(rear,h+.092);
      const back=police?cabEnd+.167:rear,base=police?cabEnd+.115:rear;
      const a=side(back,top),b=side(front-rake-.142,top),c=side(front-.115,h),d=side(base,h);
      face(a,b,upper,left,ink);face(b,c,lower,upper,ink);
      face(c,d,right,lower,ink);face(d,a,left,right,ink);
      paneFace(side(rear,top-.093),side(front-rake-.17,top-.093),side(front-.151,h+.092),
        side(rear,h+.092),'#7599ad','#273d52');
      box(s*(w+.008),h-.133,rear+.18,.042,.062,.226,ink);
      if(police)box(s*(w-.03),h+(top-h)*.51,mid,.073,top-h-.12,.091,ink);
    }
  }else{
    box(0,top+.06,mid,2*w,.12,depth,amber);
    for(const sign of sides){
      const edge=sign>0?front:cabEnd;
      paneFace([-w,top,edge],[w,top,edge],[w,h,edge],[-w,h,edge],glass);
      paneFace([w*sign,top,front],[w*sign,top,cabEnd],[w*sign,h,cabEnd],[w*sign,h,front],glass);
      for(const z of [front,mid,cabEnd])box(w*sign,(h+top)/2,z,.052,top-h,.056,ink);
    }
  }
  if(electric){
    // Dark front fascia with ring lights and an over-door brake strip.
    box(0,h-.18,l,1.88,.34,.055,ink);
    box(0,1.34,-l,1.67,1.72,.081,'#159eda');
    box(0,roof-.085,-l,1.86,.062,.12,'#ed4555');
    box(0,.4,-l-.045,1.87,.126,.18,ink);
    box(0,.98,-l-.053,.44,.076,.04,ink);
    for(const s of sides){
      box(s*.91,1.39,-l,.062,1.78,.12,'#ed4555');
      box(s*.737,top+.012,front-.24,.128,.05,.056,amber);
      box(s*.94,.52,0,.136,.18,2*l-.28,ink);
      const ring=(i,r)=>[s*.706+Math.cos(i*Math.PI/8)*r,h-.18+Math.sin(i*Math.PI/8)*r,l+.031];
      for(let i=0;i<16;i++)face(ring(i,.135),ring(i+1,.135),ring(i+1,.084),ring(i,.084),lamp);
    }
  }else box(0,h-.23,l,w*.84,.29,.04,ink);
  box(0,.54,electric?-l-.05:-l,.41,.14,.04,paper);
  for(const s of sides){
    box(w*s,h-.07,mid,.048,.104,depth,emergency?blue:metal);
    if(emergency){
      box(w*s,h-.26,mid,.05,.19,depth,police?ink:red);
      box(.38*s,top+.166,front-.56,.72,.094,.28,s>0?red:blue);
    }
  }
  if(kind==='ambulance')for(const s of sides){
    box(s*w,1.61,-.9,.025,.605,.181,red);
    box(s*w,1.61,-.9,.026,.181,.605,red);
  }
  if(kind==='van'&&!electric){
    box(0,(top+h)/2,-l+.024,.032,top-h,.046,ink);
    for(const s of sides){
      box(s*(w-.12),h+.21,-l+.022,.095,.62,.05,'#ed4555');
      box(s*.17,h+.1,-l+.019,.16,.045,.054,ink);
    }
  }
  if(kind==='van'&&name)for(const s of sides)
    parcelPanel(name,s,w,(top+h+.12)/2,mid-.66,depth-1.5,top-h-.16,face);
  if(!truck)return;
  const rear=-l+.08,end=cabEnd-.18,span=end-rear,z=(end+rear)/2;
  if(kind==='tanker'){
    const p=(i,d)=>[1.09*Math.sin(i*Math.PI/10),roof-1.1+1.1*Math.cos(i*Math.PI/10),d];
    for(let i=0;i<20;i++){
      face(p(i,rear),p(i+1,rear),p(i+1,end),p(i,end),i%10===5?amber:metal);
      for(const d of [rear,end])face(p(i,d),p(i+1,d),[0,roof-1.1,d],[0,roof-1.1,d],metal);
    }
  }else{
    box(0,(h+roof)/2,z,2*w,roof-h,span,coats[name]||(kind==='refuse'?'#35856c':emergency?red:paper));
    for(const s of sides){
      if(name)parcelPanel(name,s,w,(h+roof+.3)/2,z,span-.25,roof-h-.39,face);
      box(w*s,h+.21,z,.05,.18,span,name?metal:emergency?paper:null);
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
