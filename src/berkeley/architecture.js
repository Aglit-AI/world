import * as T from 'three';
import {districtLook,finishFor,inferredFinish} from './buildingRegions.js';
import {preserved} from './handmade.js';
import {kpFinish} from './kpFinish.js';

// Work from local patterns, never a list of cities. Nearby street names
// describe historic lanes even where individual buildings are unmapped.
export function characterize(cells,names,coords){
  let han=0,kana=0,french=0,south=0,lowlands=0,central=0,streets=0;
  const old=[],grid=[],streetsSeen=new Set();
  for(const [name,x,z] of names){
    if(/[\u3400-\u9fff]/u.test(name))han++;
    if(/[\u3040-\u30ff]/u.test(name))kana++;
    // A named road may span dozens of vector tile segments.
    // Count its vocabulary once, keeping all points for proximity below.
    if(!streetsSeen.has(name)){
      streetsSeen.add(name);
      if(/^(Rue|Quai|Allée|Chemin|Impasse|Place|Boulevard) (de |des |du |la |aux |[A-ZÉ])/u.test(name))french++;
      if(/^(Calle|Carrer|Rua|Travessa|Praça|Piazza|Via|Plaza|Passeig|Largo) /i.test(name))south++;
      if(/(?:straat|gracht|kade|plein|steeg|laan|dijk)$/i.test(name))lowlands++;
      if(/(?:straße|strasse|gasse|platz|allee)$/i.test(name))central++;
      if(/ (Street|Road|Lane|Crescent|Terrace|Avenue)$/i.test(name))streets++;
    }
    if(/胡同|四合院|牌楼|宮殿|宫殿|故宫|王府|古街|古城|寺庙|古迹|古蹟|hutong/i.test(name))old.push([x,z]);
    if(/\b(?:avenue|broadway|\d+(?:th|st|nd|rd) street)\b/i.test(name))grid.push([x,z]);
  }
  const localScript=han>8&&han>names.length*.32;
  const japanese=kana>=8&&kana>han*.13;
  const stoneBlocks=french>=16;
  for(const [key,data] of cells){
    const [i,j]=key.split(',').map(Number);
    let high=0,total=0,homes=0,flats=0,small=0,built=0,mid=0,observed=0,gables=0,hips=0;
    let examples,walls,roofs,dated=0,early=0,specified=0,brick=0;
    // Read only source finishes in the neighbourhood pass. These small
    // distributions are shared by the block and never become mapped tags.
    for(let u=i-1;u<=i+1;u++)for(let v=j-1;v<=j+1;v++){
      const group=cells.get(u+','+v);
      if(group)for(const b of group.houses){
        total++;
        if(b.height>=24)high++;
        if(b.part||b.lift||b.tiered||b.size<25||b.size>1500)continue;
        // Hand-authored ordinary buildings can supply a roof family.
        // Never use an inferred neighbour, landmark or secondary volume.
        if((b.authored||b.campusArt||b.profile)&&!b.inferred&&!b.stepped&&!b.paletteTile&&
           !b.metadata?.historic&&(!b.kind||b.kind==='residential')&&b.height<17&&b.size<600&&
           (b.shape==='gabled'||b.shape==='hipped'||b.shape==='flat')&&b.rim.length===1)
          (examples??=[]).push(b);
        built+=b.size;
        if(b.height<10&&b.size<145)small++;
        if(b.height>=10&&b.height<24)mid++;
        if(b.shape&&!b.inferred&&!b.stepped&&!b.model&&b.height<17&&b.size<600){
          observed++;
          if(b.shape==='flat')flats++;
          else if(b.shape==='gabled')gables++;
          else if(b.shape==='hipped')hips++;
        }
        if(b.height<25&&(!b.kind||b.kind==='residential')&&!b.model&&!b.authored&&!b.campusArt){
          const meta=b.metadata;
          if(meta?.year>0){dated++;if(meta.year<1945)early++}
          const material=meta?.['building:material'];
          if(material){
            specified++;
            if(/^(brick|bricks|brickwork|red_brick|yellow_brick|buff_brick)$/i.test(material))brick++;
          }
          if(b.colour)(walls??=[]).push(b.colour);
          if(b.tile&&!b.paletteTile)(roofs??=[]).push(b.tile);
        }
        if(!b.kind&&!b.part&&!b.lift&&b.height<=13&&b.size>=55&&b.size<=350)homes++;
      }
    }
    const dense=high>=6&&high>=total*.23;
    // Street vocabulary can bias an estimated finish, never a material
    // tag or a building's dimensions. Use density and height to separate
    // different kinds of streets within the same region.
    const compact=small>=12&&small>=total*.44;
    const urban=built>40000||mid>=8&&mid>total*.42;
    const fabric=dense?'central':japanese?'compact':localScript?'urban':
      lowlands>=6&&lowlands>south&&lowlands>french?'canal':
      south>=6&&south>french?(urban||compact?'plaza':'terracotta'):
      stoneBlocks?'stone':urban?'urban':compact?'compactLots':
      homes>=6&&homes>=total*.45?'garden':'mixed';
    // Weak context affects joinery and colour only. Keep it independent
    // of density so a taller block does not erase the street's character.
    const joinery=japanese?'screen':localScript?'panel':
      lowlands>=6&&lowlands>south&&lowlands>french?'canal':
      south>=6&&south>french?'shutter':central>=6?'render':
      french>=6?'stone':streets>=6?'sash':null;
    // Resolve once per occupied 128 m block, including streamed infill.
    const place=coords&&data.houses.length?districtLook(...coords(i*128+64,j*128+64)):null;
    const district={fabric,joinery,place,wallTone:middleTone(walls),roofTone:middleTone(roofs),
      old:dated>=5&&early*4>=dated*3,
      brick:specified>=5&&brick*4>=specified*3,walls:walls?.length>=4?walls:null,roofs:roofs?.length>=4?roofs:null,
      flat:flats>=5&&flats>=total*.6,
      roof:observed<4?null:flats*3>=observed*2?'flat':gables*3>=observed*2?'gable':
        hips*3>=observed*2?'hip':null};
    const near=(dots,r)=>dots.some(([x,z])=>(x-i*128-64)**2+(z-j*128-64)**2<r*r);
    const lanes=localScript&&near(old,205);
    const avenue=near(grid,350);
    for(const h of data.houses){
      if(preserved(h)||h.authored||h.campusArt||h.styleInfo?.spec)continue;
      if(!h.part&&!h.lift&&!h.model&&!h.authored&&!h.profile&&!h.campusArt&&!h.tiered)h.streetscape=district;
      const name=h.name||'';
      if(examples?.length>=2&&h.streetscape===district&&!h.shape&&!h.inferred&&
         !h.metadata?.architecture&&!h.metadata?.historic&&(!h.kind||h.kind==='residential')&&
         h.size>=25&&h.size<=600&&h.height<17&&h.rim.length===1&&!district.roof){
        let shape,first,votes=0;
        for(const e of examples){
          if(e===h||e.rim===h.rim||(e.x-h.x)**2+(e.z-h.z)**2>85**2||
             Math.abs(e.height-h.height)>3.6||e.size<h.size*.55||e.size>h.size*1.8||
             e.metadata?.use&&h.metadata?.use&&e.metadata.use!==h.metadata.use)continue;
          if(first&&(first.x-e.x)**2+(first.z-e.z)**2<9)continue;
          if(shape&&shape!==e.shape){votes=0;break}
          first??=e;shape=e.shape;votes++;
        }
        if(votes>=2)h.streetscape={...district,roof:shape==='gabled'?'gable':shape==='hipped'?'hip':'flat',nearbyHandmade:true};
      }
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
// Fallback swatches only. Preserve variation within the same row and
// between blocks. Separate palette indices keep roofs independent.
const finishes={
  canal:['#874e40','#784336','#b36646','#d6c4a8','#a35a43','#69433b','#b38a67','#e6dfcf'],
  plaza:['#ebd7ae','#c18161','#ded8c5','#e9b776','#e7dfcd','#bd8e7d','#c4c8b9','#f2e6ce'],
  terracotta:['#f0e6d3','#e8d4b1','#f3eddb','#c9d8d3','#d6ac84','#f1ddc7','#e1bd9d','#e7e6de'],
  stone:['#dfd4bc','#dac9ae','#e7ddc7','#d3bfab','#e4d9c2','#b5ab9f','#e8e3d6','#c8bda8'],
  compact:['#ebe8df','#b8b6b0','#e1d7be','#929ca1','#f0e8da','#857267','#cbc3bb','#bfcdc7'],
  garden:['#e2dcc7','#b4c4c7','#d2c4b3','#bac7ae','#e7d3b4','#ebebe3','#a4b4ba','#d4b6a7'],
  compactLots:['#cfb9a2','#dee2d4','#bbc7bd','#e7d8c2','#ccaa93','#ece4d5','#c4b8ab','#b6b5a8'],
  urban:['#c5b6a7','#ece3d4','#adaeab','#d2c4b5','#bba18d','#d8d8cf','#c9c7b8','#ded0bc'],
  central:['#8f9a9e','#b9bcb8','#d5c9b7','#ada699','#d7d6cf','#979691','#c4af95','#b8c2c2']
};
const slateRoof=['#454e58','#646a72','#495767','#6a7175','#576168','#4f555e','#686967','#4f5867'];
const brickCoat=['#a75f4c','#b7735e','#ad6752','#975846'];
// Use a robust local centre, so one painted storefront cannot tint a block.
// Compute once per cell from source samples only. Never write inferred paint
// into a neighbour vote, an imagery record or a mapped material.
const hexTone=/^#[0-9a-f]{6}$/i;
function middleTone(samples){
  if(!samples||samples.length<4)return;
  const colors=samples.filter(v=>hexTone.test(v)).map(v=>parseInt(v.slice(1),16));
  if(colors.length<4)return;
  return [16,8,0].map(k=>colors.map(v=>v>>k&255).sort((a,b)=>a-b)[colors.length>>1]);
}
function harmonize(color,anchor){
  if(!anchor||!hexTone.test(color))return color;
  const n=parseInt(color.slice(1),16);
  let out=0;
  for(let i=0;i<3;i++){
    const v=n>>(16-i*8)&255;
    out=out*256+Math.round(v+Math.max(-32,Math.min(32,(anchor[i]-v)*.42)));
  }
  return '#'+out.toString(16).padStart(6,'0');
}
// Transfer the wall, trim and roof relationships of Sotokanda commercial
// fronts, Sogyeok lanes and Saint-Honoré stone blocks. No landmark details.
const steel=['#bbc3c3','#c7c8c4','#aebabb','#d3d2c9'];
const render=['#e6dfd1','#d6cfc1','#ece6d9','#dcd6ca'];
const limestone=['#e2d6c2','#d6c8b5','#e7dfd0','#dcd1c1'];
// Broad oblique-photo cues, never an identification of a particular facade.
// Family numbers are private keys into the reference notes in COVERAGE.md.
const cityTones=[
 ['#b5baba','#dddcd4','#4c5965','#858f99'],
 ['#ccd0ce','#55585e','#a38e80','#757477'],
 ['#bcb5a4','#60858b','#b18b7a','#677594'],
 ['#e6e4de','#d5d7d7','#efede7','#dcdedc']
];
function skylineFamily([lat,lon],b){
 if(lat>35.68&&lat<35.70&&lon>139.682&&lon<139.703)return 0;
 if(lat>37.558&&lat<37.576&&lon>126.969&&lon<126.989)return 1;
 if(lat>31.223&&lat<31.242&&lon>121.46&&lon<121.486)return 2;
 if(lat>37.503&&lat<37.522&&lon>127.08&&lon<127.115&&b.height<145&&
    (b.residential||b.kind==='residential'||/^(apartments|residential)$/.test(b.metadata?.use)))return 3;
}
function blockFinish(b,look,seed,coords){
  const c=b.streetscape,m=b.metadata;
  if(!c||seed==null||preserved(b)||b.authored||b.campusArt||b.styleInfo||b.profile||
     b.model||b.lift||b.part||b.tiered||b.stepped||b.edited||b.draw||b.heritage||b.east||
     b.kp||b.reviewedShell||b.houseDistrict||b.entryId||b.surveyHeight||b.measured||
     b.detailTier!=null&&b.detailTier!==4||m?.historic||m?.architecture||
     !(b.size>=25&&b.height>=3)||b.kind&&!ordinaryUses.has(b.kind)||
     b.design&&!ordinaryDesigns.has(b.design))return look;
  const high=b.height>30||b.design==='glass',stone=c.joinery==='stone'||b.design==='limestone';
  const deck=b.shape?b.shape==='flat':!b.pitched&&(high||c.flat||look.mode==='flat'||b.height>16);
  const i=seed>>>6&3,j=seed>>>13&7;
  const zone=high&&coords&&b.height<220?skylineFamily(coords(b.x,b.z),b):undefined;
  const pattern=c.place&&finishFor(c.place,seed);
  const tones=pattern&&inferredFinish(pattern,seed,high,deck);
  const family=zone!=null?cityTones[zone]:high?steel:stone?limestone:c.joinery==='panel'||c.joinery==='screen'?render:null;

  if(!b.colour&&!b.nearCoat&&!m?.['building:material']&&!b.glass){
    const base=family&&b.design!=='brick'&&!c.brick?family[i]:look.coat||finishes[c.fabric]?.[i]||render[i];
    const local=tones&&zone==null&&!c.nearbyHandmade&&b.design!=='brick'&&!c.brick&&
      !c.wallTone&&!m?.year&&!b.houseDistrict;
    look.coat=harmonize(local?tones.wall:base,c.wallTone);
    if(local){
      look.districtStyle=pattern;
      look.frame=pattern.trim;
    }
    look.frame??=high?'#49565d':stone?'#776f65':'#554e47';
    look.wallTier=local||family||c.wallTone?3:4;
    if(zone!=null&&!c.brick&&b.design!=='brick')look.skylineFamily=zone;
  }
  if(!b.tile&&!b.nearTile&&!m?.roofMaterial&&!b.roofWarm){
    const base=deck?flatRoof[j]:look.tile||((c.fabric==='terracotta'||c.fabric==='plaza')?clayRoof[j&3]:slateRoof[j]);
    // Muted green waterproofing interspersed with mineral decks around
    // Seoul Plaza. Only infer it where neither roof nor neighbour is known.
    const green=zone===1&&deck&&!c.roofTone&&j<3;
    const regional=tones&&!c.roofTone&&!c.nearbyHandmade&&zone==null;
    look.tile=green?['#82988a','#8c9f8a','#779387'][j]:harmonize(regional?tones.tile:base,c.roofTone);
    look.roofTier=regional||green||c.nearbyHandmade||c.roofTone?3:4;
  }
  return look;
}
const ordinaryUses=new Set(['residential','office','commercial','shop','market','cafe','restaurant','hotel']);
const ordinaryDesigns=new Set(['compact','urban','limestone','rowhouse','brick','masonry','glass']);
// A compact screened plant room on an otherwise unrecorded tower deck.
// The clearance disk contains the entire cap even on concave footprints.
export function roofPlant(b,seed){
  if(!(b.height>=32&&b.size>=320)||b.rim.length!==1||b.rim[0].length>96||
     preserved(b)||b.authored||b.profile||b.styleInfo||b.campusArt||b.part||b.model||
     b.stepped||b.tiered||b.lift||b.east||b.edited||b.draw||b.entryId||b.reviewedShell||b.roofEvidence||
     b.heritage||b.surveyHeight||b.measured||b.roofHeight||b.fittings?.length||
     b.metadata?.historic||b.metadata?.architecture||b.metadata?.roofMaterial||
     b.shape&&b.shape!=='flat'||b.kind&&!ordinaryUses.has(b.kind)||
     b.design&&!ordinaryDesigns.has(b.design)||b.detailTier!=null&&b.detailTier!==4)return;
  const r=b.rim[0],{x,z}=b;
  let inside=false,best=0,yaw=0,clear=144;
  for(let i=0;i<r.length;i++){
    const [a,c]=r[i],[u,v]=r[(i+1)%r.length],dx=u-a,dz=v-c,d=dx*dx+dz*dz;
    if(!d)continue;
    if((c>z)!==(v>z)&&x<a+dx*(z-c)/dz)inside=!inside;
    const k=Math.max(0,Math.min(1,((x-a)*dx+(z-c)*dz)/d));
    clear=Math.min(clear,(a+dx*k-x)**2+(c+dz*k-z)**2);
    if(d>best){best=d;yaw=-Math.atan2(dz,dx)}
  }
  if(!inside||clear<35)return;
  const radius=Math.sqrt(clear)-2;
  return {x,z,yaw,w:radius*1.45,d:radius*.83,h:2.3+((seed>>>11)&3)*.35,
    side:['#737b7f','#888980','#66757b','#92938d'][(seed>>>15)&3],lid:'#c9cbc6',coverageTier:3};
}
export function palette(b,style,seed=b.seed,coords){
  return blockFinish(b,basePalette(b,style,seed),seed,coords);
}
function basePalette(b,style,seed){
  const localStock=b.kp&&kpFinish(b,seed);
  if(localStock)return localStock;
  const s=schemes[b.design];
  const look=s?{coat:b.colour||s[0][style%3],tile:s[1],frame:s[2],
    mode:b.design==='hall'?'temple':['court','timber','compact'].includes(b.design)?'simple':'flat'}:{};
  if(seed===undefined||b.model||b.profile||b.campusArt||b.authored||b.lift||b.part||b.tiered||
     b.styleInfo||(b.kind&&!['residential','market','cafe','restaurant'].includes(b.kind))||b.height>30||b.size<25||b.size>1500||
     (b.design&&!['compact','urban','limestone','rowhouse','brick','masonry'].includes(b.design)))return look;
  // The same geographic seed drives both distances. Independent bits
  // prevent a given wall shade always receiving the same roof.
  const home=!b.kind&&b.height<=13&&b.size<450;
  const flat=b.shape?b.shape==='flat':!home&&!b.pitched;
  // Vary only estimates for common material swatches. Direct finishes
  // always win, including imagery sampled after the neighbourhood pass.
  const wall=b.nearCoat==='#ad6752'?brickCoat[(seed>>>6)&3]:b.nearCoat;
  const roof=b.nearTile==='#b75940'?clayRoof[(seed>>>13)&3]:b.nearTile;
  const context=b.streetscape,f=context?.fabric;
  const regional=finishes[f],wi=(seed>>>6)&7,ri=(seed>>>13)&7;
  const local=context?.walls,tiles=context?.roofs;
  const residential=home||b.kind==='residential';
  const likelyBrick=context?.brick&&!b.metadata?.['building:material']&&residential&&b.height<25;
  const wallSet=likelyBrick?brickCoat:b.design==='brick'?brickCoat:regional;
  if(!b.colour)look.coat=wall||(local&&residential&&wi<6?local[(seed>>>16)%local.length]:null)||
    (wallSet?wallSet[wi%wallSet.length]:look.coat)||(home?plaster:masonry)[wi];
  if(!b.tile){
    const clay=f==='plaza'||f==='terracotta'||f==='canal';
    const slate=f==='compact'||f==='stone';
    const deck=flat||!b.shape&&(look.mode==='flat'||context?.flat);
    look.tile=roof||(tiles&&residential&&!b.shape&&ri<6?tiles[(seed>>>3)%tiles.length]:null)||
      (b.roofWarm||!deck&&clay&&ri<7?clayRoof[ri&3]:deck?flatRoof[ri]:slate?slateRoof[ri]:lowRoof[ri]);
  }
  return look;
}

// Unknown use is eligible only for a substantial generic tower. Never
// promote an estimate to a building tag, visit, address or navigable floor.
export function officePattern(b){
  if(b.height<14||b.size<260||b.lift||b.part||b.tiered||b.stepped||b.model||
     b.authored||b.edited||b.protected||b.profile||b.styleInfo||b.campusArt||
     b.detailTier!=null&&b.detailTier!==4||b.surveyHeight||b.reviewedShell||
     b.residential||b.residence||b.kp||b.east||b.heritage||b.steps||b.draw||
     b.metadata?.historic||b.metadata?.architecture||b.interiorDoors||
     b.outlets?.length||b.tenants?.length||b.listing||b.booked||!b.faces?.length)return;
  const use=b.metadata?.use;
  if(use&&use!=='yes'&&use!=='office'&&use!=='commercial')return;
  if(b.kind&&b.kind!=='office'&&b.kind!=='commercial')return;
  if(!b.kind&&(!use||use==='yes')&&(b.height<=32||b.size<420))return;
  if(b.height>32&&b.design!=='glass'&&b.design!=='masonry')return;
  if(['hall','court','timber','limestone'].includes(b.design))return;
  const seed=b.seed>>>0;
  return {seed,bay:[2.45,2.95,3.35,2.7][seed&3],pitch:[3.5,3.7,3.85,4][seed>>>5&3],
    fins:[2,4,3,5][seed>>>10&3],band:[0,4,6,8][seed>>>15&3]};
}

// One roll per session. Rebuilding a streamed block never toggles a light.
const evening=(Math.random()*4294967296)>>>0;
export function officeDecks(b,plan,levels,top,batch){
  const {points,faces,base}=b;
  if(levels<2||faces.length*levels>24000)return;
  const tower=top-base>32,first=tower?base+3.95:base+(top-base)/levels;
  const ceiling=tower?top-.82:top-.08;
  const pitch=(ceiling-first)/(levels-1);
  if(pitch<2.2)return;
  const data=batch.decks??={v:[],room:[],indices:[]};
  let state=(plan.seed^evening)>>>0;
  const roll=()=>((state=Math.imul(state,1664525)+1013904223)>>>0)/4294967296;
  const busy=roll(),warm=roll(),occupancy=busy<.17?0:busy<.7?.27:.68;
  // Reuse the shell triangulation, including courtyard cuts. The upper
  // surface and the ceiling below it share one plane behind real glass.
  for(let k=0;k<levels;k++){
    const y=first+k*pitch,offset=data.v.length/3;
    const on=roll()<occupancy,zone=roll()*83,heat=warm*.65+roll()*.35;
    for(let j=0;j<points.length;j+=3){
      data.v.push(points[j],y,points[j+2]);
      data.room.push(on?1:0,zone,heat);
    }
    for(const index of faces)data.indices.push(index+offset);
  }
}
export function officeMaterial(night){
  const mat=new T.MeshBasicMaterial({side:T.DoubleSide});
  mat.onBeforeCompile=shader=>{
    shader.uniforms.officeNight=night;
    const vary='varying vec3 vOffice; varying vec2 vFloor;\n';
    shader.vertexShader=vary+'attribute vec3 room;\n'+shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\n vOffice=room; vFloor=position.xz;');
    shader.fragmentShader=vary+'uniform float officeNight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
      // Broad pools of light and recessed ceiling strips. Filter fine
      // detail with distance and leave unoccupied floors dark at night.
      vec2 grid=vFloor/3.6;
      vec2 zone=floor(grid/3.)+vOffice.y;
      float lit=vOffice.x*step(.23,fract(sin(dot(zone,vec2(13.19,71.39)))*4171.7));
      vec2 p=abs(fract(grid)-.5);
      vec2 aa=clamp(fwidth(grid),vec2(.003),vec2(.24));
      vec2 strip=1.-smoothstep(vec2(.31,.065)-aa,vec2(.31,.065)+aa,p);
      float panel=strip.x*strip.y*(1.-smoothstep(.08,.24,max(aa.x,aa.y)));
      vec3 glow=mix(vec3(.70,.85,1.),vec3(1.,.66,.32),vOffice.z);
      outgoingLight=mix(vec3(.17,.21,.24),vec3(.009,.014,.025),officeNight);
      outgoingLight+=glow*lit*(.06+.39*officeNight+panel*(.35+.85*officeNight));
      #include <opaque_fragment>
    `);
  };
  return mat;
}

// A tiled sheet per facade keeps skyscrapers affordable. Pane lighting is
// baked into a repeating pattern with mipmaps, not thousands of small boxes.
export function towerPaint(stone){
  const c=document.createElement('canvas');c.width=c.height=512;
  const ctx=c.getContext('2d');
  const rect=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
  const shade='rgba(12,19,31,.26)',shine='rgba(255,255,255,.32)';
  rect(0,0,512,512,stone?'#c8ad94':'#405264');
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64,w=stone?40:56,left=x+(64-w)/2;
    // Only the opaque frame belongs to the atlas. The continuous
    // transparent sheet behind it is shared by the entire elevation.
    rect(left-2,y+3,w+4,50,shade);
    ctx.clearRect(left,y+5,w,46);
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
  return new T.MeshToonMaterial({map,side:T.DoubleSide,alphaTest:.5});
}
