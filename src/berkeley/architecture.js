import * as T from 'three';

// Work from local patterns, never a list of cities. Nearby street names
// describe historic lanes even where individual buildings are unmapped.
export function characterize(cells,names){
  let han=0,kana=0,french=0;
  const old=[],grid=[];
  for(const [name,x,z] of names){
    if(/[\u3400-\u9fff]/u.test(name))han++;
    if(/[\u3040-\u30ff]/u.test(name))kana++;
    if(/^(Rue|Quai|Allée|Chemin|Impasse|Place|Boulevard) (de |des |du |la |aux |[A-ZÉ])/u.test(name))french++;
    if(/胡同|四合院|牌楼|宮殿|宫殿|故宫|王府|古街|古城|寺庙|古迹|古蹟|hutong/i.test(name))old.push([x,z]);
    if(/\b(?:avenue|broadway|\d+(?:th|st|nd|rd) street)\b/i.test(name))grid.push([x,z]);
  }
  const localScript=han>8&&han>names.length*.32;
  const japanese=kana>=8&&kana>han*.13;
  const stoneBlocks=french>=16;
  for(const [key,data] of cells){
    const [i,j]=key.split(',').map(Number);
    let high=0,total=0,homes=0;
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      const group=cells.get(u+','+v);
      if(group)for(const b of group.houses){
        total++;
        if(b.height>=24)high++;
        if(!b.kind&&!b.part&&!b.lift&&b.height<=13&&b.size>=55&&b.size<=350)homes++;
      }
    }
    const dense=high>=6&&high>=total*.23;
    const near=(dots,r)=>dots.some(([x,z])=>(x-i*128-64)**2+(z-j*128-64)**2<r*r);
    const lanes=localScript&&near(old,205);
    const avenue=near(grid,350);
    for(const h of data.houses){
      const name=h.name||'';
      const historic=localScript&&/寺$|道观$|神社$|大殿$|宫$|皇庙$|佛堂$/.test(name);
      if(historic&&!h.kind){h.kind='place_of_worship';h.style='traditional'}
      const low=h.height<15&&!['industry','clinic','station'].includes(h.kind);
      const hall=historic||localScript&&h.kind==='place_of_worship'&&['buddhist','taoist','shinto','traditional'].includes(h.style);
      const lane=low&&localScript&&(lanes||h.rim.length>1&&h.size>240);
      const row=!localScript&&avenue&&h.height<29&&h.size<750;
      // Avoid turning every small avenue home into a mid-rise brick facade.
      if(row&&!japanese&&!stoneBlocks&&!dense&&homes>=12&&homes>=total*.45&&
         !h.kind&&!h.name&&!h.part&&!h.lift&&!h.model&&!h.profile&&!h.campusArt&&
         !h.styleInfo&&!h.design&&!h.outlets?.length&&!h.metadata?.historic&&
         !h.metadata?.architecture&&h.rim.length===1&&h.height<=13&&h.size>=55&&h.size<=350){
        const ring=h.rim[0];
        let longest=0,c=1,s=0;
        for(let n=0;n<ring.length;n++){
          const a=ring[n],b=ring[(n+1)%ring.length];
          const dx=b[0]-a[0],dz=b[1]-a[1],length=Math.hypot(dx,dz);
          if(length>longest){longest=length;c=dx/length;s=dz/length}
        }
        // A light well or bay can split both long walls. Use the full spans
        // along the wall axes, even when the longest edge is the frontage.
        let u0=Infinity,u1=-Infinity,v0=Infinity,v1=-Infinity;
        for(const [x,z] of ring){
          const u=x*c+z*s,v=z*c-x*s;
          u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);
        }
        const depth=Math.max(u1-u0,v1-v0),width=Math.min(u1-u0,v1-v0);
        if(!h.shape&&depth>=12&&h.size/depth<=9&&width<=10.5&&h.size>=.7*width*depth)h.design='rowhouse';
        continue;
      }
      if(hall||lane)h.design=hall?'hall':japanese?'timber':'court';
      else if(japanese&&low&&!h.kind&&h.size<300)h.design='compact';
      else if(stoneBlocks&&!h.kind&&h.height>=11&&h.height<30&&h.size>85)h.design='limestone';
      else if(row)h.design='brick';
      else if(h.height>28||dense&&h.height>16)h.design=avenue&&h.height<70?'masonry':'glass';
      else if(dense||localScript)h.design='urban';
    }
  }
}

const schemes={
  rowhouse:[['#e5daca','#c2d1cd','#d9c5b9'],'#625b58','#61574f'],
  compact:[['#eee7d9','#d3d2c9','#c3b6a6'],'#465160','#62594f'],
  limestone:[['#e9dcc3','#e7d5b7','#e8dfce'],'#586477','#968574'],
  court:[['#a69e90','#c1b7a6','#938e88'],'#465267','#903e30'],
  timber:[['#dfd0b7','#f0debf','#c69770'],'#394663','#5c3a32'],
  hall:[['#bc4336','#aa4234','#c65539'],'#df9e39','#762e2e'],
  brick:[['#a05747','#975140','#b57455'],'#514353','#5d3940'],
  masonry:[['#b99c86','#c7b5a1','#d2bea0'],'#514c57','#7d6358'],
  glass:[['#7193ac','#709a9d','#587591'],'#374c62','#37526a'],
  urban:[['#d6cbbd','#dec5af','#d3d6cd'],'#657480','#63677a']
};
// Neighbour evidence is a rendering hint only. Never feed it back into
// matching, survey coverage, roof sampling or subsequent votes.
export function nearbyFinish(neighbours,field){
  if(!neighbours||neighbours.length<3)return;
  const counts=new Map();
  let total=0,most=0,result;
  for(const sample of neighbours){
    const value=sample[field];
    if(!value)continue;
    total++;
    const n=(counts.get(value)||0)+1;
    counts.set(value,n);
    if(n>most){most=n;result=value}
  }
  if(most>=3&&most*3>=total*2)return result;
}

const plaster=['#e6ddc9','#c6d3cf','#dad3c7','#ebd4b7','#c9b5a4','#e9e5dc','#c7beb2','#d6b7a1'];
const masonry=['#cbb8a4','#d9cebc','#c8c4bd','#ddd5c3','#c8b4a8','#d6c2ad','#b6b6af','#e5ddcf'];
const lowRoof=['#635953','#656971','#7b685e','#915b49','#555b62','#796e65','#766059','#615e5a'];
const flatRoof=['#95918b','#aca9a0','#838381','#797977','#94999b','#b4b1a8','#827f79','#9f9b92'];
const clayRoof=['#a85a42','#98523b','#b26348','#ad654c'];
const brickCoat=['#a75f4c','#b7735e','#ad6752','#975846'];
export function palette(b,style,seed=b.seed){
  const s=schemes[b.design];
  const look=s?{coat:b.colour||s[0][style%3],tile:s[1],frame:s[2],
    mode:b.design==='hall'?'temple':['court','timber','compact'].includes(b.design)?'simple':'flat'}:{};
  if(seed===undefined||b.model||b.profile||b.campusArt||b.authored||b.lift||b.part||b.tiered||
     b.styleInfo||(b.kind&&b.kind!=='residential')||b.height>30||b.size<25||b.size>1500||
     (b.design&&!['compact','urban','limestone','rowhouse','brick','masonry'].includes(b.design)))return look;
  // The same geographic seed drives both distances. Independent bits
  // prevent a given wall shade always receiving the same roof.
  const home=!b.kind&&b.height<=13&&b.size<450;
  const flat=b.shape?b.shape==='flat':!home&&!b.pitched;
  // Vary only estimates for common material swatches. Direct finishes
  // always win, including imagery sampled after the neighbourhood pass.
  const wall=b.nearCoat==='#ad6752'?brickCoat[(seed>>>6)&3]:b.nearCoat;
  const roof=b.nearTile==='#b75940'?clayRoof[(seed>>>13)&3]:b.nearTile;
  if(!b.colour)look.coat=wall||look.coat||(home?plaster:masonry)[(seed>>>6)&7];
  if(!b.tile)look.tile=roof||look.tile||(b.roofWarm?clayRoof[(seed>>>13)&3]:(flat?flatRoof:lowRoof)[(seed>>>13)&7]);
  return look;
}

// A tiled sheet per facade keeps skyscrapers affordable. Pane lighting is
// baked into a repeating pattern with mipmaps, not thousands of small boxes.
export function towerPaint(stone){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const shade='rgba(12,19,31,.26)',shine='rgba(255,255,255,.32)';
  const sky=ctx.createLinearGradient(0,0,128,128);
  sky.addColorStop(.52,'rgba(210,237,255,0)');
  sky.addColorStop(.57,'rgba(210,237,255,.18)');
  sky.addColorStop(.82,'rgba(210,237,255,.046)');
  sky.addColorStop(1,'rgba(210,237,255,0)');
  rect(0,0,512,512,stone?'#c8ad94':'#405264');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64,w=stone?40:56,left=x+(64-w)/2;
    const pattern=(i*37+j*97+i*j*13)%17,lit=pattern<3;
    const grad=ctx.createLinearGradient(0,y,0,y+56);
    grad.addColorStop(0,lit?'#d79458':stone?'#394259':'#426581');
    grad.addColorStop(1,lit?'#ffe2a3':stone?'#6b7d90':'#8fb7c6');
    rect(left-2,y+3,w+4,50,shade);rect(left,y+5,w,46,grad);
    // Reflections align in columns and continue across floor divisions.
    const horizon=35+Math.floor(Math.sin(i*1.6)*6);
    if(!lit){
      rect(left,y+horizon,w,51-horizon,'rgba(12,19,31,.17)');
      rect(left,y+horizon-1,w,1,'rgba(209,241,255,.24)');
      // Continue the diagonal sky band across neighbouring panes. Two
      // repetitions fit the sheet exactly, including the wrapped edges.
      const shift=((x+y)>>8)*256;
      ctx.save();ctx.translate(shift,0);rect(left-shift,y+5,w,46,sky);ctx.restore();
    }
    if(pattern%4===1)for(let t=6;t<17+pattern;t+=4)rect(left,y+t,w,2,shade);
    if(lit||pattern===6){
      rect(left+2,y+33,w*.25,18,shade);rect(x+35,y+42,w*.35,9,shade);
    }
    rect(left,y+5,w,5,shade);rect(left,y+5,2,46,shade);
    rect(x+31,y+5,2,46,stone?'#745951':'#34475c');rect(x+33,y+6,1,45,shine);
    rect(x,y+52,64,3,stone?'#eed3b8':'#a4bcc0');rect(x,y+55,64,3,shade);
    if(stone){
      rect(x,y,1,52,shade);rect(x+1,y,1,52,shine);
      for(const s of [x,left+w])for(const row of [y+18,y+39]){
        rect(s,row,12,1,shade);rect(s,row+1,12,1,shine);
      }
      rect(left-3,y+5,1,45,shine);rect(left+w,y+5,2,45,shade);
    }
    else rect(left+w-2,y+5,2,46,shine);
  }
  const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshToonMaterial({map,side:T.DoubleSide});
}
