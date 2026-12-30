// Shared architectural families. Style and date take precedence over shape.
// A survey supplies storeys and edge heights even on a hillside.
export function buildingStyle(b,row,metadata={}){
  const year=row?.[6]||metadata.year||0,floors=row?.[4]||b.levels||Math.round((b.eave-b.base)/3.85);
  const classic=['Q54111','Q1268134'].includes(metadata.architecture)||year>=1895&&year<1945;
  const historic=metadata.architecture==='Q27958342'||year>0&&year<1895;
  const steep=b.height-(b.eave-b.base)>7;
  const size=b.rim[0].length;
  const library=b.kind==='library'||row?.[5]==='library'||/library/i.test(b.name);
  const concrete=!classic&&!historic&&(floors>=8||year>=1955&&year<1980||metadata['building:material']==='concrete');
  const terrace=!concrete&&!historic&&!classic&&steep&&floors>=4&&size<=8&&(b.eave-b.base)/floors<2.9;
  const drum=floors<=2&&size>=16&&b.height<9&&!b.pitched;
  const arcade=b.arcade&&b.height<=14&&!year&&!concrete&&b.shape!=='flat';
  const collegiate=b.collegiate&&b.height<24&&!year&&!concrete;
  // Low, broad classroom wings with no roof survey often have a light
  // membrane roof. A tagged pitch, clay imagery or a historic style wins.
  const wing=b.kind==='school'&&b.style==='school'&&b.size>200&&!classic&&!historic&&!b.roofWarm&&
    (!b.shape||b.shape==='flat')&&!arcade&&!collegiate;
  const type=wing?(floors===1?'modern':'concrete'):b.residential?'apartments':arcade?'arcade':collegiate?'victorian':historic?'victorian':concrete?'concrete':terrace?'terrace':drum?'drum':
    classic||library&&year&&year<1950||!year&&!row&&['library','museum','bank'].includes(b.kind)&&size<=12&&b.height>=8&&b.height<25&&b.size>300&&b.design!=='glass'?'classical':b.pitched?'clay':'modern';
  const [coat,tile,frame]={
    apartments:['#ece3d3','#585966','#4e5058'],
    arcade:['#d6b380','#b85331','#966044'],
    victorian:['#ad5440','#46505e','#673832'],
    concrete:['#baa990','#928c80','#736b60'],
    terrace:['#699089','#557976','#31565b'],
    drum:['#d2c1a5','#8d887b','#63554b'],
    classical:['#e9dbc4','#ab5c40','#a79583'],
    clay:['#e5d1b4','#b96348','#997960'],
    modern:['#d0c5b5','#858585','#736560']
  }[type];
  return {type,coat,tile,frame,library,mode:wing||b.residential?'flat':!row&&(arcade||type==='clay'||collegiate)&&b.height<19?'simple':undefined,floors:Math.max(1,Math.min(24,floors))};
}

// A roof allowance or uneven terrain can leave slightly less than 2.65 m
// per mapped storey. Reject implausibly short floors, including basements.
export function windowRows(rise,floors){
  return Math.max(1,Math.min(Math.round(floors),Math.floor(rise/2.4)));
}

export function facade(style,{at,pane,glaze,l,wall,wallTop,base,door,primary,shops,groundAt,plate,arch}){
  const {type,coat,frame,library}=style;
  const classic=type==='classical',brick=type==='victorian',ribbon=['concrete','modern','terrace','drum'].includes(type);
  const stone=type==='arcade'?'#ffe3b5':brick?'#f3cf9f':classic?'#f6ead4':type==='terrace'?'#8bb4a4':'#d3c6b0';
  const dark='#343544',glass=type==='terrace'?'#345969':type==='concrete'?'#44484a':'#49617a';
  const rise=wall-base;
  if(rise<1||l<.3)return;
  // Align the storeys across the footprint. Stop at each wing's own roof.
  const full=Math.max(rise,wallTop-base),levels=windowRows(full,style.floors);
  const step=full/levels;
  at(l/2,wall-.23,l+.2,.44,stone,.86);
  at(l/2,wall-.56,l+.1,.18,frame,.69);
  if(classic||brick){
    at(l/2,wall-.86,l+.48,.31,stone,1.21);
    at(l/2,base+.56,l,1.15,frame,.53);
  }
  if(l<1.25)return;
  const pitch=classic?4.65:type==='apartments'?3.45:brick?2.85:ribbon?3.6:3.45;
  const cols=Math.max(1,Math.round(l/pitch)),bay=l/cols;
  const grade=Array.from({length:cols},(_,k)=>groundAt((k+.5)*bay));
  const doorY=groundAt(l/2);
  const entry=door&&wall-doorY>3.7;
  for(let j=0;j<levels;j++){
    const y=base+j*step;
    if(y+1.55>wall)break;
    const double=classic&&library&&j===levels-2&&levels>2;
    if(classic&&library&&levels>2&&j===levels-1)continue;
    const h=double?step*2:step;
    if(j>0)at(l/2,y,l+.09,ribbon?.5:.19,stone,.47);
    for(let k=0;k<cols;k++){
      const d=(k+.5)*bay;
      if(entry&&Math.abs(d-l/2)<2.25+bay*.34&&y<doorY+3.35)continue;
      if(shops.some(s=>Math.abs(s.d-d)<s.w+bay*.38&&y<s.y+3.45))continue;
      const balcony=type==='apartments'&&j>0&&k%4===1&&bay>2.6;
      const w=bay*(balcony?.79:ribbon?.88:classic?.57:.49),wh=Math.min(h*.63,wall-y-h*.22-.84);
      if(wh<.48||y+h*.2+wh<grade[k]+.3)continue;
      const cy=y+h*.2+wh/2;
      if(glaze){
        glaze(d,cy,w,wh,false);
        for(const s of [-1,1]){
          at(d+s*(w+.09)/2,cy,.09,wh,dark,.24);
          at(d,cy+s*(wh+.11)/2,w+.18,.11,dark,.24);
        }
      }
      else at(d,cy,w,wh,glass,.34);
      if(!j)pane?.(d,cy,w,wh,true,!ribbon||type==='terrace'?cy+wh*.21:null);
      at(d,cy,.085,wh,frame,.44);
      if(!ribbon||type==='terrace'){
        at(d,cy+wh*.21,w,.078,stone,.49);
        at(d,cy-wh/2-.09,w+.36,.18,stone,.62);
      }
      if(type==='apartments'){
        if(k%4===2)at(d-bay*.47,y+h/2,.53,h,'#9c6046',.66);
        if(balcony){
          at(d,y+.16,bay,.23,stone,2.56);
          at(d,y+1.18,bay,.08,frame,2.54);
          for(const side of [-1,1])at(d+side*bay*.47,y+.68,.095,1,frame,2.51);
        }
      }
      if(brick||classic){
        at(d,cy+wh/2+.14,w+.38,.24,stone,.58);
        at(d,cy+wh/2+.29,.38,.19,stone,.64);
      }
    }
  }
  if(type==='arcade'&&rise>3.1&&l>=6){
    const count=Math.max(1,Math.floor(l/4.3)),span=l/count;
    const top=Math.min(wall-.5,base+4.65),r=Math.min(span*.44,2.05,(top-base)*.43);
    at(l/2,top+.05,l,.29,frame,1.35);
    for(let k=0;k<=count;k++){
      const d=k*span,y=groundAt(d),h=top-r-y;
      if(h>.3){
        at(d,y+h/2,.54,h,coat,1.12);
        at(d,y+.23,.83,.46,stone,1.38);
        at(d,top-r,.81,.29,stone,1.46);
      }
      if(k<count)arch(d+span/2,top-r,span*.5,r,stone);
    }
  }
  if(classic&&l>10&&rise>7){
    const h=rise-2.7;
    for(let k=0;k<=cols;k++){
      const d=k*bay;
      if(entry&&Math.abs(d-l/2)<2.55)continue;
      at(d,base+1.15+h/2,.69,h,stone,1.16);
      for(const v of [base+1.35,wall-1.64])at(d,v,1.04,.39,stone,1.45);
      at(d,wall-1.33,1.22,.18,frame,1.54);
    }
  }
  if(!entry)return;
  const width=Math.min(5.6,l-.5);
  if(glaze){
    for(const s of [-1,1])at(l/2+s*(width/2+1.19)/2,doorY+1.62,width/2-1.19,3.25,frame,.95);
    at(l/2,doorY+.46,2.38,.93,dark,1.1);
    at(l/2,doorY+2.93,2.38,.63,dark,1.1);
    at(l/2,doorY+1.77,.18,1.69,dark,1.1);
  }else{
    at(l/2,doorY+1.62,width,3.25,frame,.95);
    at(l/2,doorY+1.45,Math.min(3.15,width-.32),2.93,dark,1.1);
  }
  for(const s of [-1,1]){
    if(glaze)glaze(l/2+s*.64,doorY+1.77,1.10,1.69,true);
    else at(l/2+s*.66,doorY+1.77,1.16,1.69,glass,1.21);
    at(l/2+s*.12,doorY+1.2,.055,.5,'#d8a055',1.39);
    at(l/2+s*(width/2-.16),doorY+1.56,.34,3.15,stone,1.42);
  }
  at(l/2,doorY+3.46,width+.4,.24,stone,1.92);
  at(l/2,doorY+3.05,width,.61,classic?coat:dark,1.34);
  // Recess the doors behind a projecting portico on large historic halls.
  if(primary&&l>13&&wall-doorY>8){
    const span=Math.min(18,l*.81),h=Math.min(wall-doorY-1.35,classic?12:7);
    const navy='#193d69',gold='#e5ad3b';
    if(classic){
      const count=span>15?6:4;
      at(l/2,doorY+h,span+.65,.56,stone,4.6);
      at(l/2,doorY+h-.42,span+.38,.28,frame,4.2);
      at(l/2,doorY+h+.42,span+1,.25,stone,5);
      for(let i=0;i<count;i++){
        const side=i<count/2?-1:1;
        const gap=width*.5+.67;
        const fraction=(Math.abs(i-(count-1)/2)-.5)/(count/2-1);
        const d=l/2+side*(gap+(span*.45-gap)*fraction),g=groundAt(d);
        const top=doorY+h-.62;
        at(d,(top+g)*.5,.63,top-g,stone,3.45);
        at(d,g+.32,1,.64,frame,3.91);
        at(d,top-.25,1.09,.45,stone,4);
        at(d,top-.61,.87,.29,frame,3.81);
      }
    }
    for(const side of [-1,1]){
      const d=l/2+side*(span*.45-.03),y=doorY+5.1,depth=classic?4.25:1.52;
      at(d,y+1.5,1.36,.09,gold,depth+.18);
      at(d,y,1.14,2.92,navy,depth);
      at(d,y-1.19,1.18,.13,gold,depth+.05);
      for(let k=-2;k<=2;k++)at(d+k*.16,y+.3,.17,.87-Math.abs(k)*.21,gold,depth+.06);
    }
  }
  if(plate)plate(doorY,width);
}
