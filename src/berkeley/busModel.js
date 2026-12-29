// Static vehicle geometry, in metres. +Z forward. Build once per service
// style and reuse through the same instance batches as the other vehicles.
export const liveries={
  EastBay:['#f1f4eb','#267e57','#70c69a','#25483e'],
  Muni:['#e0e3e4','#cb3540','#943347','#464554'],
  Metro:['#f4f4ee','#204f98','#56bada','#233952'],
  London:['#db353d','#ac202f','#ee6653','#932337'],
  Kyoto:['#fff5d4','#35836c','#7eb9a0','#345950'],
  Tokyo:['#f3f5e6','#2d9960','#f89a38','#21554a'],
  Harbour:['#e1c99f','#ac3d38','#e4ae47','#7e3940'],
  Coach:['#e5eaf0','#235d83','#42b9c5','#203550'],
  City:['#e9f2f3','#176784','#25bfad','#1d3653']
};
export function busStyle(type,region,left){
  const city=region?.area;
  const key=type==='coach'?'Coach':region?.code==='HK'?'Harbour':
    city==='London'||type==='doubleDecker'?'London':city==='sf'?'Muni':
    city==='berkeley'||city==='oakland'?'EastBay':region?.taxi==='NY'?'Metro':
    city==='Kyoto'?'Kyoto':city==='Tokyo'?'Tokyo':'City';
  return key+(left?'L':'R');
}
export function drawBus(kind,style,open,dimensions,box,face,pane){
  const [l,w,,roof]=dimensions,curb=style.endsWith('L')?1:-1;
  const [body,stripe,accent,skirt]=liveries[style.slice(0,-1)]||liveries.City;
  const tall=kind==='doubleDecker',mini=kind==='minibus',tour=kind==='coach';
  const ink='#152331',seal='#101a28',silver='#abbeca',lamp='#fff8dc',brake='#ed4555',amber='#ffb23e';
  const belt=tour?1.39:mini?1.01:1.11,cap=roof-(tall?.09:mini?.12:.24);
  const top=tall?2.18:cap-.19,r=mini?.335:.448;
  const sides=[-1,1],inset=mini?.16:.24;
  const front=l-(mini?1.64:tour?2.39:2.34),back=-l+(mini?1.3:tour?2.64:2.22);
  // A convex, continuous body rolls under the nose and tapers in at
  // the roof. Corner radii remain aligned across the colored bands.
  function section(y,x,z0,z1,rad){
    const a=[];
    for(let j=0;j<4;j++){
      const u=(j===0||j===3?1:-1)*(x-rad),v=j<2?z1-rad:z0+rad;
      for(let k=0;k<=3;k++){
        const angle=(j+k/3)*Math.PI/2;
        a.push([u+rad*Math.cos(angle),y,v+rad*Math.sin(angle)]);
      }
    }
    return a;
  }
  let ring=section(.22,w-.1,-l+.14,l-.14,inset);
  function layer(y,color,dx=0,frontStep=0,rearStep=0,radius=inset,windows=false){
    const next=section(y,w-dx,-l+rearStep,l-frontStep,radius);
    for(let i=0;i<ring.length;i++){
      const j=(i+1)%ring.length;
      // The corners remain solid pillars. Long faces between corners
      // are openings for the side windows and both windscreens.
      if(!windows||!pane||i%4!==3)face(next[i],next[j],ring[j],ring[i],color);
    }
    ring=next;
  }
  function close(color){
    const center=[0,ring[0][1],0];
    for(let i=0;i<ring.length;i+=2)face(center,ring[i],ring[i+1],ring[(i+2)%ring.length],color);
  }
  close(seal);
  layer(.33,ink,.018,.018,.018);
  layer(.45,skirt);
  layer(belt-.23,body);
  layer(belt-.12,stripe);
  layer(belt-.075,accent);
  layer(belt,body);
  const rake=tour?.33:mini?.18:.125;
  if(!open){
    layer(top,seal,0,rake,0,inset,true);
    if(pane){
      const floor=mini?.48:tall?.51:.65;
      box(0,floor-.04,0,2*w-.12,.08,2*l-.3,'#465464');
      box(0,belt-.045,l-.29-rake,2*w-.42,.13,.39,ink);
      if(tall)box(0,2.52,-.06,2*w-.12,.13,2*l-.4,ink);
      for(const side of sides){
        const x=side*(w-.43);
        for(let i=-Math.floor((l-1.72)/.85);i<=(l-1.72)/.85;i++){
          const z=i*.85;
          if(side!==curb||mini||tour||Math.abs(z+.56)>.74){
            box(x,floor+.77,z,.56,.75,.116,'#284764');
            box(x,floor+1.15,z,.44,.06,.12,silver);
          }
          if(tall)box(x,3.01,z,.56,.83,.12,'#284764');
        }
        box(side*(w-.32),top-.135,0,.04,.04,2*l-1.2,amber);
        for(const z of [-l+1.47,l-1.67])
          box(side*(w-.32),(floor+top)/2,z,.043,top-floor,.043,amber);
      }
    }
    if(tall){
      layer(2.62,body,0,rake);
      layer(cap-.21,seal,0,rake+.065,0,inset,true);
    }
    layer(cap-.105,body,.014,rake+.088,.035);
    layer(cap-.035,body,.071,rake+.17,.094);
    layer(cap,body,.17,rake+.28,.18);
    close(body);
    if(!tall){
      box(0,cap+.035,-.42,1.51,.09,mini?1.48:3.66,silver);
      box(0,cap+(roof-cap)*.54,-.42,1.42,(roof-cap)*.86,mini?1.37:3.52,'#e5ecee');
      for(let i=-3;i<=3;i++)box(0,roof-.004,-.5+i*.113,.87,.014,.053,'#748798');
    }
  }else{
    // Seat anchors match transit.pin. Lower the inner floor visually
    // without moving the boarding surface or changing collision heights.
    box(0,.76,0,w*1.91,.12,2*l-.38,'#657788');
    box(0,.825,0,.59,.012,2*l-.46,'#435266');
    for(const side of sides){
      box(side*(w-.065),1.16,0,.11,.16,l*2-.5,skirt);
      box(side*.304,.841,0,.023,.017,2*l-.55,amber);
      const count=mini?2:4;
      for(let row=-count;row<=count;row++){
        const x=side*.64;
        box(x,1,row,.18,.36,.2,ink);
        box(x,1.207,row,.54,.14,.54,'#30557a');
        box(x,1.48,row-.245,.54,.58,.112,'#243d5d');
        box(x,1.51,row-.18,.458,.438,.055,'#397fa1');
        box(x,1.746,row-.24,.38,.056,.128,accent);
        if(!(row%2))box(side*.343,1.423,row-.24,.037,1.16,.037,amber);
      }
    }
    box(0,1.17,l-.22,w*1.74,.245,.34,ink);
    box(0,1.17,-l+.19,w*1.72,.23,.26,skirt);
  }
  function panel(side,z0,z1,y0,y1,color,bottom=color,offset=.009){
    const x=side*(w+offset);
    face([x,y1,z0],[x,y1,z1],[x,y0,z1],[x,y0,z0],color,bottom);
  }
  function windowRow(s,start,end,y0,y1){
    const count=Math.max(1,Math.round((end-start)/(tour?1.68:1.29)));
    const bay=(end-start)/count;
    for(let i=0;i<count;i++){
      const z=start+i*bay+.033,b=z+bay-.066;
      if(pane){
        const x=s*w;
        pane([x,y1,z],[x,y1,b],[x,y0,b],[x,y0,z]);
        panel(s,z-.034,z,y0,y1,ink);panel(s,b,b+.034,y0,y1,ink);
      }else panel(s,z,b,y0,y1,'#779bb5','#243950');
      panel(s,z,b,y1-.145,y1-.12,ink,ink,.016);
      const x=s*(w+.014);
      if(pane&&i%3!==1)pane([x,y1-.15,z+.07],[x,y1-.15,z+bay*.38],
        [x,y0+.04,z+bay*.69],[x,y0+.04,z+bay*.57],.065);
      if(!pane&&i%3!==1)face([x,y1-.15,z+.07],[x,y1-.15,z+bay*.38],
        [x,y0+.04,z+bay*.69],[x,y0+.04,z+bay*.57],'#8cabbf','#324c62');
    }
  }
  function doors(s,mid,width){
    const a=mid-width/2,b=mid+width/2;
    panel(s,a,b,.32,pane?belt:top-.025,seal,seal,.021);
    if(pane)panel(s,a,b,top-.115,top,seal);
    for(const start of [a,mid]){
      const end=start+width/2;
      panel(s,start+.045,end-.045,.46,pane?belt:top-.115,'#66859b','#1d2e43',.024);
      if(pane){
        const x=s*(w+.024);
        pane([x,top-.115,start+.045],[x,top-.115,end-.045],[x,belt,end-.045],[x,belt,start+.045]);
        panel(s,start,start+.045,belt,top,seal);panel(s,end-.045,end,belt,top,seal);
      }
      panel(s,start+.09,start+.116,.61,top-.31,amber,amber,.027);
      panel(s,start+.043,end-.043,belt-.035,belt+.045,ink,ink,.028);
    }
    panel(s,a+.03,b-.03,.335,.38,amber,amber,.026);
  }
  function wheel(s,z){
    // Wheel arch behind a stepped tire, recessed hub and inset rim.
    const p=(i,scale,d)=>[s*(w+d),r+r*scale*Math.sin(i*Math.PI/10),z+r*scale*Math.cos(i*Math.PI/10)];
    for(let i=0;i<20;i++){
      if(i<10)face(p(i,1.13,.016),p(i+1,1.13,.016),p(i+1,.88,.016),p(i,.88,.016),ink);
      face(p(i,1,-.21),p(i+1,1,-.21),p(i+1,1,.043),p(i,1,.043),'#17202b');
      face(p(i,1,.043),p(i+1,1,.043),p(i+1,.89,.078),p(i,.89,.078),'#313844');
      face(p(i,.89,.078),p(i+1,.89,.078),p(i+1,.56,.078),p(i,.56,.078),'#151d29');
      face(p(i,.56,.078),p(i+1,.56,.078),p(i+1,.42,.067),p(i,.42,.067),silver);
      face(p(i,.42,.067),p(i+1,.42,.067),p(i+1,.26,.08),p(i,.26,.08),i%2?'#536273':ink);
      face(p(i,.26,.08),p(i+1,.26,.08),p(i+1,0,.1),p(i,0,.1),'#ced8db');
    }
  }
  for(const s of sides){
    wheel(s,back);wheel(s,front);
    if(tour)wheel(s,back-1.12);
    const rear=-l+inset+.01,nose=l-inset-rake-.035;
    if(!open){
      if(pane){
        panel(s,rear-.014,nose+.19,belt,belt+.05,seal);
        panel(s,rear-.014,nose+.19,top-.055,top,seal);
        panel(s,nose,nose+.036,belt,top,seal);
        if(tall){
          panel(s,rear-.014,nose,2.62,2.68,seal);
          panel(s,rear-.014,nose,cap-.275,cap-.21,seal);
          panel(s,nose-.08,nose,2.62,cap-.21,seal);
        }
      }
      if(s===curb){
        const width=mini?.86:1.18,d=nose-width/2-.05;
        doors(s,d,width);
        if(pane)panel(s,d+width/2,nose,belt,top,ink);
        if(!mini&&!tour){
          const mid=-.56;
          doors(s,mid,width);
          windowRow(s,rear,mid-width/2,belt+.05,top-.055);
          windowRow(s,mid+width/2,d-width/2,belt+.05,top-.055);
        }else windowRow(s,rear,d-width/2,belt+.05,top-.055);
      }else windowRow(s,rear,nose,belt+.05,top-.055);
      if(tall)windowRow(s,rear,nose-.08,2.68,cap-.275);
      box(s*(w+.11),top-.21,l-.35-rake,.28,.048,.067,ink);
      box(s*(w+.228),top-.392,l-.35-rake,.135,.39,.167,ink);
      box(s*(w+.228),top-.392,l-.438-rake,.106,.303,.017,silver);
    }
    const x=s*(w+.012);
    // Swept belt graphic, rear ventilation, marker lamps and skirt seams.
    const end=back-.73;
    if(!mini&&!tour)face([x,belt-.065,end],[x,belt-.065,end+.54],[x,.42,end+1.03],[x,.42,end+.42],stripe);
    if(!mini&&!tour)face([x,belt-.065,end+.57],[x,belt-.065,end+.73],[x,.42,end+1.25],[x,.42,end+1.08],accent);
    if(!mini&&!tour)for(let i=0;i<5;i++)panel(s,rear+.08,end-.13,.49+i*.058,.52+i*.058,skirt);
    for(const z of [back+.8,front-.84])panel(s,z,z+.017,.45,belt-.23,silver);
    for(const z of [rear+.08,front+.66])panel(s,z,z+.12,.525,.579,amber);
  }
  function endPanel(s,a,b,y0,y1,color,bottom=color,offset=.012,clear=false){
    const z=y=>s*(l+offset)-(s<0?0:rake*Math.max(0,Math.min(1,(y-belt)/(top-belt)))+
      (tall&&y>2.62?.065*(y-2.62)/(cap-.21-2.62):0));
    if(clear&&pane)return pane([a,y1,z(y1)],[b,y1,z(y1)],[b,y0,z(y0)],[a,y0,z(y0)]);
    face([a,y1,z(y1)],[b,y1,z(y1)],[b,y0,z(y0)],[a,y0,z(y0)],color,bottom);
  }
  const extent=w-inset;
  if(!open){
    const upper=top-(mini?.235:.31);
    // Continuous dark windscreen surround and swept wipers.
    endPanel(1,-extent,extent,.905,belt,ink);
    endPanel(1,-extent,extent,pane?upper:belt,top,ink);
    if(pane){
      for(const s of sides)endPanel(1,s*extent,s*(extent-.046),belt,upper,ink);
      endPanel(-1,-extent,extent,belt,belt+.1,ink);
      endPanel(-1,-extent,extent,top-.12,top,ink);
      for(const s of sides)endPanel(-1,s*extent,s*(extent-.05),belt+.1,top-.12,ink);
      if(tall)for(const s of sides){
        endPanel(s,-extent,extent,2.62,2.68,ink);
        endPanel(s,-extent,extent,cap-.265,cap-.21,ink);
      }
    }
    endPanel(1,-extent+.046,extent-.046,.964,belt,'#3c586b','#233649',.021);
    endPanel(1,-extent+.046,extent-.046,belt,upper,'#91b3c7','#3c586b',.021,true);
    const wind=(x,y)=>[x,y,l+.032-rake*Math.max(0,(y-belt)/(top-belt))];
    if(pane)pane(wind(-.81,upper-.01),wind(-.47,upper-.01),wind(-.08,belt),wind(-.23,belt),.08);
    else face(wind(-.81,upper-.01),wind(-.47,upper-.01),wind(-.08,1.07),wind(-.23,1.07),'#b7ccda','#374e5f');
    if(!pane)face(wind(.035,upper-.01),wind(.12,upper-.01),wind(.5,1.07),wind(.44,1.07),'#abc5d8','#3c5367');
    endPanel(1,-.018,.018,.964,belt,ink,ink,.036);
    endPanel(1,-.018,.018,belt,upper,ink,ink,.036);
    endPanel(-1,-extent+.05,extent-.05,belt+.1,top-.12,'#688ba7','#233749',.012,true);
    if(tall)for(const side of sides)endPanel(side,-extent,extent,2.68,cap-.265,'#82a9bd','#283d54',.012,true);
    for(const s of sides){
      const z=l+.043;
      face([s*.09,1.01,z],[s*.105,1.038,z],[s*.76,1.224,z],[s*.76,1.197,z],ink);
      endPanel(1,s*.52,s*.73,top-.096,top-.065,amber);
    }
    // A small amber service display. Avoid claiming a real route number.
    const letters={C:[7,4,4,4,7],I:[7,2,2,2,7],T:[7,2,2,2,2],Y:[5,5,2,2,2],
      E:[7,4,6,4,7],X:[5,5,2,5,5],P:[6,5,6,4,4],B:[6,5,6,5,6],U:[5,5,5,5,7],S:[7,4,7,1,7]};
    const text=tour?'EXP':mini?'BUS':'CITY',unit=mini?.032:.041;
    for(let i=0;i<text.length;i++)for(let j=0;j<5;j++)for(let k=0;k<3;k++){
      if(!(letters[text[i]][j]&(4>>k)))continue;
      const x=(4*i+k-2*text.length+.5)*unit,y=(top+upper)/2+(1.5-j)*unit;
      endPanel(1,x,x+unit*.92,y,y+unit*.92,'#ffc34a',undefined,.026);
    }
  }
  endPanel(1,-.395,.395,.55,.61,skirt);
  endPanel(1,-.286,.286,.624,.655,skirt);
  endPanel(1,-.085,.085,.741,.815,silver);
  endPanel(1,-.052,.052,.759,.794,stripe,stripe,.015);
  for(let i=0;i<5;i++)endPanel(-1,-.55,.55,.54+i*.063,.576+i*.063,ink);
  for(const s of sides){
    const x=s*(extent-.137);
    box(x,.665,l+.015,.398,.228,.066,ink);
    box(x-s*.127,.622,l+.06,.044,.089,.015,lamp);
    box(x,.713,l+.06,.316,.038,.017,lamp);
    box(x,.665,l+.052,.147,.049,.016,lamp);
    box(x+s*.102,.611,l+.052,.072,.04,.016,amber);
    box(x,.731,-l-.018,.179,.497,.064,ink);
    for(let i=0;i<3;i++)box(x,.598+i*.133,-l-.054,.121,.085,.022,i===2?amber:i===1?brake:lamp);
    box(0,.41,s*(l+.015),w*1.61,.124,.07,ink);
    box(0,.437,s*(l+.057),.415,.109,.02,lamp);
  }
}
