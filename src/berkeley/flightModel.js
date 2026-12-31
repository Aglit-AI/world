// Small flight rig for the regional population. Local +Z points along the
// flight path. The same mirrored wing joint as the tower falcons moves the
// primaries and their normals in the existing instanced wildlife material.
import {Float32BufferAttribute} from 'three';
import {sculpt} from '../worlds/earth/regions/us/berkeley/campusWildlife.js';
import {wildlifeSpecies} from '../worlds/earth/ecology/wildlifeModels.js';
import {dimensions} from '../animalScale.js';

import {birdColors,canFly,wingChord} from '../wildlife/birdTraits.js';
const ink=0x202532,cream=0xf2ede0;
// Flight colours for existing, identified survey rows. Shapes are simplified
// at distance and use the catalogue's wing, tail and culmen measurements.
const special={
  // https://birdlife.org.au/bird-profiles/galah/
  // https://afo.birdlife.org.au/afo/index.php/afo/article/viewFile/781/763#page=1
  'Eolophus roseicapilla':[0xe3849d,0x888e9c,0xe07a97,0x535866,0xe8d9c0],
  // https://dlnr.hawaii.gov/wildlife/birds/kolea/
  'Pluvialis fulva':[0xa38861,0x947447,0xe2d6b8,0x5b513e,ink,0xeee1c8,0xd5b97b],
  // https://www.allaboutbirds.org/guide/Java_Sparrow
  'Padda oryzivora':[ink,0x858795,0xc4acb2,0x494e62,0xd65460,cream],
  // https://datazone.birdlife.org/species/factsheet/kikuyu-white-eye-zosterops-kikuyuensis
  'Zosterops kikuyuensis':[0xa2b337,0x91a43f,0xdad73f,0x56563c,ink],
  // https://www.allaboutbirds.org/guide/Great_Kiskadee
  'Pitangus sulphuratus':[ink,0x785137,0xffd434,0x96492c,ink,cream],
  // As in birdDetail.js. Use the broad kingfisher bill and barred tail.
  'Dacelo novaeguineae':[0xf8eed5,0x694934,0xeee4ce,0x47362f,0x29262a,0x493226,0x557d92]
};
// Adult field marks at flight distance. Length and span are in metres.
// Use individual adult plumages in dimorphic species. These records do not
// prescribe a range or override the survey's activity and habitat fields.
const studies={
  // https://animaldiversity.org/accounts/Ara_macao/
  'Ara macao':{length:.84,span:1.04,longTail:true,shoulder:0xf4b81d,
    ring:0xfaf0da,paint:[0xce2824,0xe43524,0xdd3122,0x195ea6,0xe6cfaa,0xfaf0da]},
  // https://www.allaboutbirds.org/guide/common_raven/id
  'Corvus corax':{length:.63,maxCount:2,paint:[ink,0x232733,0x20232e,0x171b26,0x171820],
    longTail:true,slender:true},
  // https://www.agriculture.taichung.gov.tw/media/1112381/台中常見鳥類手冊-56p.pdf#page=33
  // Folded wing, in metres, from the museum's Pica pica serica specimen.
  // https://collections.culture.tw/ntm_collectionsweb/Collection?GID=0BMAMI0AMB
  'Pica serica':{length:.48,chord:.193,paint:[ink,ink,cream,0x243a59,ink],
    shape:'magpie',maxCount:2,throat:ink,vent:ink,shoulder:cream,longTail:true,slender:true},
  // https://animaldiversity.org/accounts/Ceryle_rudis/
  // https://bris.linnaeus.naturalis.nl/linnaeus_ng/app/views/species/nsr_taxon.php?id=112426
  'Ceryle rudis':{length:.26,paint:[ink,ink,cream,ink,ink,cream],
    shape:'pied',maxCount:1,bankOnly:true,crest:.019,brow:cream,throat:cream,square:true},
  // https://npcil.nic.in/WriteReadData/CMS/201712231246255244288Birds_of_Kaiga.pdf#page=70
  'Vanellus indicus':{length:.35,paint:[ink,0x938072,cream,ink,0xd5322c,cream],
    shape:'lapwing',maxCount:2,bankOnly:true,throat:ink,ring:0xcf2827,rump:cream,square:true},
  // https://www.nzbirdsonline.org.nz/species/kea
  // https://southernlakessanctuary.org.nz/kea/
  // https://parrots.org/encyclopedia/kea/
  'Nestor notabilis':{length:.46,span:1,paint:[0x666642,0x606e37,0x777948,0x263946,0x3a3940,0x514c37],
    shape:'kea',maxCount:2,rump:0xe85b2b,ring:0x797774,square:true},
  // https://www.nzbirdsonline.org.nz/species/chaffinch
  'Fringilla coelebs':{length:.145,span:.27,paint:[0x69809a,0x995637,0xcd785f,ink,0x6a7883,0xd5816b,cream],
    wing:ink,shoulder:cream,notch:.012},
  // https://www.unearthetheridge.com.au/files/assets/tourism/v/1/attractions/documents/book_3_birds.pdf#page=255
  // https://wcma.vic.gov.au/wp-content/uploads/2022/05/flora-and-fauna-guide-for-buloke-woodlands-in-the-wimmera-2005.pdf#page=39
  'Acanthagenys rufogularis':{length:.24,paint:[0x776f61,0x776e60,0xe1d9c0,0x423d38,0xd67774,cream],
    ring:0xa8d3e6,throat:0xc28859,slender:true},
  // https://www.allaboutbirds.org/guide/Red-vented_Bulbul/id
  'Pycnonotus cafer':{length:.21,paint:[0x191a22,0x64554b,0xc6b8a9,0x362f2c,ink],
    crest:.062,rump:cream,throat:0x191a22,vent:0xdc2929},
  // https://www.allaboutbirds.org/guide/Common_Bulbul/id
  // Leave out the regionally variable vent colour.
  'Pycnonotus barbatus':{length:.18,paint:[0x352e2d,0x736253,0xe0dcd1,0x3c3430,ink],
    crest:.025,throat:0x534843},
  // https://www.enature.qa/specie/bulbul-white-eared/
  'Pycnonotus leucotis':{length:.18,paint:[ink,0x928b85,0xe1ddd0,0x363536,ink,cream],
    crest:.022,throat:ink,vent:0xffbc13,tailTip:cream},
  // https://www.traffic.org/site/assets/files/5608/commonly_traded_south_african_indigenous_birds.pdf#page=21
  'Lagonosticta senegala':{length:.10,paint:[0xb33b3f,0x815041,0xd9ac78,0x513329,0xef4245],
    crown:0x825343,throat:0xc5393b,spots:cream,rump:0xbf232d,conical:true},
  // https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/guias-de-aves/guiadeavesdaflorestanacionaldarestingadecabedelosousaetal20231.pdf#page=156
  'Sicalis flaveola':{length:.14,paint:[0xffdb26,0xacac3b,0xffe12d,0x766c31,0xa99173],
    crown:0xf7991b,conical:true},
  // https://www.allaboutbirds.org/guide/Tropical_Kingbird/id
  'Tyrannus melancholicus':{length:.21,paint:[0x909497,0x868c73,0xffda1b,0x4f453e,ink,0x535457],
    throat:cream,notch:.022,wing:0x61544a},
  // https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/guias-de-aves/guiadeavesdaflorestanacionaldarestingadecabedelosousaetal20231.pdf#page=134
  'Myiozetetes similis':{length:.175,paint:[0x393738,0x7e7044,0xffdf20,0x544331,ink,0x181923],
    brow:cream,throat:cream},
  // https://www.gov.br/icmbio/pt-br/centrais-de-conteudo/publicacoes/guias-de-aves/2019-pan-aves-da-mata-atlantica-guia-identificacao-aves-traficadas.pdf#page=94
  'Thraupis episcopus':{length:.165,paint:[0xa5bdcb,0x8da7b2,0xc0d0d9,0x317395,ink],
    shoulder:cream,wing:0x488daf},
  // https://www.allaboutbirds.org/guide/Great-tailed_Grackle/id
  'Quiscalus mexicanus':{length:.42,span:.53,paint:[0x27283c,0x292e46,0x24223a,0x181b28,0x121421],
    ring:0xf7d85d,longTail:true,keel:true},
  // https://www.wildlifewatch.org.uk/wildlife-explorer/birds/larks-sparrows-pipits-wagtails-and-dunnock/grey-wagtail
  'Motacilla cinerea':{length:.185,paint:[0x727f8a,0x71818e,0xf5e570,0x292d36,ink],
    rump:0xffdf21,vent:0xffdf21,longTail:true,slender:true,tailEdge:cream},
  // https://www.bird-research.jp/1_shiryo/seitai/seguro.pdf#page=1
  // https://www.bird-research.jp/1/seitai/2_x_grandis.pdf#page=1
  'Motacilla grandis':{length:.211,paint:[ink,0x242a35,cream,ink,ink],
    throat:ink,brow:cream,shoulder:cream,longTail:true,slender:true,tailEdge:cream},
  // https://www.rspb.org.uk/birds-and-wildlife/mistle-thrush
  'Turdus viscivorus':{length:.27,paint:[0x867b69,0x827868,0xeee6d3,0x594e43,0x4a3c30],
    spots:0x372e27,tailEdge:cream},
  // https://avifauna.hkbws.org.hk/species/0390/047200
  'Turdus eunomus':{length:.23,paint:[0x4c413a,0x564d45,0xa49b89,0x473c36,0x362f2a],
    wing:0xa35331,throat:cream,brow:cream},
  // https://www.allaboutbirds.org/guide/Inca_Dove/id/
  'Columbina inca':{length:.205,paint:[0xaba192,0xa3927e,0xcfc2ae,0x5f5249,0x605557],
    shoulder:0xb76840,slender:true,tailEdge:cream,longTail:true,square:true},
  // https://www.allaboutbirds.org/guide/Zebra_Dove/id
  'Geopelia striata':{length:.21,paint:[0x8e9493,0x96826a,0xd2b697,0x635547,0x5d5e57],
    ring:0x9bcaca,throat:0xba898a,longTail:true,slender:true,tailEdge:ink,bars:true}
};
const profiles={
  Corvus:[ink,0x292c39,0x262932,0x383b4a,0x171820],
  Columba:[0x4d6165,0x81848e,0xa1a4ae,0x45465b,ink],
  Streptopelia:[0xaa9a94,0x8e7b69,0xd9c9b9,0x554e4e,ink],
  Spilopelia:[0xa18a7a,0x916e58,0xcdab96,0x514948,ink],
  Zenaida:[0xa38b7c,0x967c69,0xd2b09c,0x62504a,ink],
  Larus:[cream,0x8594a3,cream,0x282e37,0xd69640],
  Chroicocephalus:[cream,0x9da9b4,cream,0x252736,0xa24537],
  Hirundo:[0x202c43,0x2d4460,0xe0c29b,ink,ink],
  Apus:[0x363337,0x3f3b3c,0x4b4544,0x2b2c33,ink],
  Aerodramus:[0x383437,0x454141,0x746c64,0x302f36,ink],
  Cyanocitta:[0x2a4976,0x355b90,0xadbaca,0x213965,ink]
};
export function flightType(e){
  if(!canFly(e))return;
  const {family,order,name}=e,genus=name.split(' ')[0];
  const def=wildlifeSpecies('Aves',e),study=studies[name];
  const swift=family==='Apodidae'||family==='Hemiprocnidae'||family==='Hirundinidae';
  const gull=family==='Laridae',crow=genus==='Corvus',dove=family==='Columbidae';
  const kook=name==='Dacelo novaeguineae',galah=name==='Eolophus roseicapilla';
  const owl=order==='Strigiformes',parrot=order==='Psittaciformes',hummer=family==='Trochilidae';
  const raptor=/^(Accipitriformes|Cathartiformes|Falconiformes)$/.test(order);
  const soaring=raptor&&order!=='Falconiformes'||family==='Pelecanidae'||family==='Ciconiidae';
  const wader=/^(Ardeidae|Ciconiidae|Threskiornithidae|Gruidae|Phoenicopteridae)$/.test(family);
  const marine=/^(Procellariiformes|Phaethontiformes|Suliformes)$/.test(order)||family==='Alcidae';
  const water=/^(Anseriformes|Podicipediformes|Gaviiformes)$/.test(order);
  const burst=/^(Galliformes|Tinamiformes)$/.test(order)||family==='Rhinocryptidae'||family==='Rallidae';
  const offshore=marine||e.habitat==='Marine';
  const aerial=study?.shape==='lapwing'||marine||wader||water||hummer||family==='Apodidae'||family==='Hemiprocnidae';
  const finch=/^(Passeridae|Passerellidae|Fringillidae|Emberizidae|Cardinalidae|Estrildidae|Ploceidae)$/.test(family);
  return {study,def,family,order,swift,gull,crow,dove,kook,galah,owl,parrot,hummer,raptor,soaring,wader,
    marine,water,offshore,burst,aerial,finch,eyeRing:genus==='Zosterops',
    paint:def?.paint||study?.paint||special[name]||profiles[genus],
    maxCount:study?.maxCount??(owl||raptor||hummer||burst||kook?1:wader||marine?2:4),
    bankOnly:!!study?.bankOnly,
    urban:e.habitat==='Human Modified'||swift||galah||(!e.habitat&&(crow||dove)),
    length:study?.length??(galah?.35:kook?.43:(dimensions(name)?.[1]||0)*.01)};
}

// Folded wing chord, tail and culmen are in mm. These are approximate
// flight proportions. Never put inferred values in a taxon record.
export function flightSize(type,traits){
  const {length,swift,gull,crow,dove,wader,water,marine,hummer,owl,raptor,burst}=type;
  const chord=(!traits?.wing&&type.study?.chord)||wingChord(type.family,type.order,traits);
  const tail=(traits?.tail||0)*.001,culmen=(traits?.culmen||0)*.001;
  const factor=swift?1.13:gull||marine?1.38:crow?1.53:wader?2.44:water?2.15:burst?2.3:
    raptor?1.39:hummer?1.79:owl?1.57:dove?1.65:1.93;
  const useTail=tail&&!swift&&!gull&&!marine&&!crow&&!wader&&!water&&!raptor;
  const body=length||(useTail?chord+tail+culmen:chord*factor);
  const span=type.study?.span??chord*(marine?3.76:burst?2.96:3.15);
  const bill=culmen?Math.min(hummer||wader||marine?.25:.17,Math.max(.035,culmen/body)):0;
  // Wingbeat is angular velocity for the shader. Quicker bursts for short
  // wings and continuous flight for hummers. Gliding is controlled by pose.
  const beat=hummer?85:Math.min(57,Math.max(13,(burst?41:water?38:raptor?19:32)*Math.sqrt(.31/body)));
  return {body,span,bill,beat};
}
export function flightModel(type,size,name){
  const {swift,gull,crow,dove,galah,study:mark={},owl,raptor,wader,marine,water,parrot,hummer,burst}=type;
  const snowy=owl&&/^(Bubo scandiacus|Nyctea scandiaca)$/.test(name);
  const barn=owl&&type.family==='Tytonidae';
  const tuft=owl&&!snowy&&/^(Bubo|Asio|Otus|Megascops|Ketupa) /.test(name);
  let {paint}=type;
  if(snowy)paint=[0xffffff,0xe1e6ec,0xf9fafc,0xcbd1da,ink];
  if(!paint){
    const [back,breast,head,bill]=birdColors(name,type.family,type.order);
    paint=[head,back,breast,((back&0xfefefe)>>>1)+0x0b0c10,bill];
  }
  const [head,back,breast,primary,bill,cheek,bar]=paint;
  const {tube,oval,finish}=sculpt(),half=.5*size.span/size.body;
  const kea=mark.shape==='kea',pied=mark.shape==='pied',lapwing=mark.shape==='lapwing';
  const magpie=mark.shape==='magpie';
  const girth=swift||hummer?.085:mark.slender||wader?.095:dove||parrot||water||burst||owl?.133:.114;
  const cap=owl?(snowy?.153:barn?.141:.128):swift||wader||marine?.064:pied?.119:lapwing?.076:parrot?.108:.09;
  const billLength=pied?.247:kea?.105:galah?.081:size.bill||(hummer||wader?.196:crow||gull||water||marine?.124:swift?.044:.069);
  const neck=.50-billLength-cap;
  const rear=mark.longTail?.64:1;
  if(pied){
    // Compact body for the large head and long straight bill. Two distinct
    // dark bands across the male's otherwise white breast.
    tube(0,(_,y,i)=>y>.05?back:(i===3||i===5?ink:breast),[
      [0,.007,-.32,0],[0,.006,-.24,.061,.056],[0,0,-.117,.107,.097],
      [0,0,-.073,.116,.104],[0,0,-.031,.122,.109],[0,.002,.016,.119,.105],
      [0,.012,.067,.105,.09],[0,.04,neck,.073,.068],[0,.04,neck+.05,0]],10);
  }else if(wader||water){
    // Narrow neck and long projected bill, with the flight feathers
    // attached to the shoulder rather than the neck.
    tube(0,(_,y)=>y>0?back:breast,[
      [0,0,-.34,0],[0,0,-.26,.068,.063],[0,0,-.10,girth,girth],
      [0,0,.02,girth,.095],[0,.01,.10,.06,.058],[0,.027,.15,.039,.038],
      [0,.038,neck,.037,.036],[0,.046,neck+.03,0]],9);
  }else tube(0,(_,y,i)=>{
    if(magpie&&i>=3)return ink;
    if(lapwing&&i>=3)return Math.abs(y)<.4?cream:ink;
    if(y>0)return i<=1&&mark.rump?mark.rump:back;
    if(i<=1&&mark.vent)return mark.vent;
    if(i>=4&&mark.throat)return mark.throat;
    return breast;
  },[
    [0,.007,-.30*rear,0],[0,.006,-.21*rear,.052,.055],[0,0,-.04,girth,girth*.93],
    [0,0,.116,girth*1.05,girth],[0,.012,.21,.088,.084],[0,.038,neck,.05,.048],[0,.043,neck+.04,0]],9);
  oval(1,(_,y)=>y>.48&&mark.crown?mark.crown:y<-.45&&mark.throat?mark.throat:head,
    0,.046,neck,cap,cap*.94,cap,8);
  if(mark.crest)tube(1,head,[[0,.098,neck+.018,.053,.032],
    [0,.131,neck-.016,.031,.024],[0,.13+mark.crest,neck-.051,0]],6);
  if(lapwing){
    tube(1,(_,h,j)=>j<2?bill:ink,[[0,.038,neck+.048,.02,.017],
      [0,.037,.455,.014,.012],[0,.033,.478,.011,.009],[0,.03,.50,0]],6);
  }else if(kea){
    // Long, narrow upper mandible curves down over the shorter lower bill.
    tube(1,bill,[[0,.023,neck+.076,.036,.026],[0,.009,.438,.026,.024],[0,.014,.469,0]],6);
    tube(1,bill,[[0,.058,neck+.072,.041,.036],[0,.063,.435,.034,.031],
      [0,.046,.475,.021,.022],[0,.012,.496,.011,.013],[0,-.018,.491,0]],7);
  }else if(galah){
    // Raised crest and a down-curved maxilla follow the idle head turn.
    for(const s of [-1,0,1]){
      const x=s*.034;
      tube(1,0xffcfda,[[x,.114,neck+.053,.032,.026],[x,.144,neck,.039,.029],
        [x,.167,neck-.069,.023,.017],[x,.174,neck-.104,0]],6);
    }
    tube(1,bill,[[0,.045,neck+.078,.046,.043],[0,.043,.461,.047,.038],
      [0,.025,.483,.027,.017],[0,-.023,.486,0]],7);
  }else if(parrot||raptor||owl){
    tube(1,bill,[[0,.047,neck+cap*.63,.037,.033],[0,.045,.453,.034,.029],
      [0,.027,.488,.019,.021],[0,-.014,.49,0]],7);
  }else if(hummer){
    tube(1,bill,[[0,.047,neck+.048,.01,.008],[0,.044,.46,.005],[0,.04,.5,0]],5);
  }else if(water){
    tube(1,bill,[[0,.038,neck+.043,.03,.02],[0,.025,.476,.039,.012],[0,.024,.50,.024,.006],[0,.024,.502,0]],7);
  }else if(mark.conical||type.finch)tube(1,bill,[[0,.038,neck+cap*.68,.045,.043],
    [0,.038,neck+cap,.034,.035],[0,.032,.50,0]],6);
  else tube(1,bill,[[0,.038,neck+cap*.65,.036,.026],[0,.036,neck+cap,.027,.019],[0,.025,.50,0]],5);
  for(const s of [-1,1]){
    if(lapwing)oval(1,bill,s*cap*.77,.053,neck+.046,.015,.021,.027,6);
    if(mark.brow)oval(1,mark.brow,s*cap*.78,.084,neck,.012,.012,.063,6);
    if(mark.ring||type.eyeRing)oval(1,mark.ring||cream,s*cap*.91,.062,neck+.017,.011,.021,.022,6);
    if(owl){
      if(tuft)tube(1,back,[[s*.078,.125,neck,.034,.028],[s*.127,.218,neck-.033,0]],6);
      oval(1,barn?cream:breast,s*.054,.051,neck+cap-.035,.072,barn?.102:.082,.046,9);
      if(snowy)for(const z of [-.09,-.01,.07]){
        oval(0,0x525969,s*.088,.093,z,.031,.009,.012,6);
        oval(0,0x525969,s*.115,-.046,z,.013,.022,.008,6);
      }
      oval(1,barn||name.startsWith("Strix ")?0x483329:tuft?0xff992b:0xffd639,s*.053,.063,neck+cap+.009,.031,.032,.012,8);
      oval(1,ink,s*.053,.063,neck+cap+.019,.017,.018,.007,7);
    }else oval(1,ink,s*cap*.94,.062,neck+.017,.012,.011,.012,5);
    if(cheek)oval(1,cheek,s*cap*.87,.033,neck-.019,.008,.022,.036,5);
    if(mark.spots)for(let i=0;i<4;i++){
      const lateral=i%2?.66:.42;
      oval(0,mark.spots,s*girth*lateral,-girth*(lateral>.5?.73:.85),-.015+.044*i,.011,.012,.016,5);
    }
    if(mark.bars)for(const z of [.016,.054,.092]){
      tube(0,0x594a43,[[s*girth*.51,-girth*.83,z,.006],[s*girth*.88,-girth*.52,z,.007],
        [s*girth*1.06,0,z,.006],[s*girth*.83,girth*.52,z,.005]],4);
    }
    // Tapered vanes form a spread tail. Swifts and swallows have a fork.
    for(let i=0;i<3;i++){
      const x=s*(i+.5)*(mark.longTail?.032:.043);
      const end=-.5+(swift?(2-i)*.057:mark.notch?(2-i)*mark.notch:mark.square?0:i*(magpie?.07:mark.longTail&&crow?.043:.014));
      const edge=i===2?(mark.tailEdge||(dove?cream:primary)):primary;
      const vane=type.kook?(_,h,j)=>j===1?0xb35b32:primary:
        mark.tailTip?(_,h,j)=>j>=2?mark.tailTip:edge:edge;
      const y=.018+(mark.keel?i*.025:0);
      if(kea||lapwing||pied){
        // Subterminal bands on the kea and kingfisher. Black tips on the lapwing.
        const tail=(_,h,j)=>{
          if(lapwing)return j<2?cream:ink;
          if(pied)return j===1||j>=4?cream:ink;
          return j===2||j===3?ink:h>.3?0xbd973a:0x386555;
        };
        tube(0,tail,[
          [x*.28,0,-.185,.024,.008],[x*.8,y,-.39,.029,.009],
          [x,y,-.439,.028,.008],[x,y,-.477,.027,.007],[x,y,end,.025,.006],[x,y,end-.006,0]],6);
      }else tube(0,vane,[[x*.28,0,-.185*rear,.023,.008],
        [x*.71,y*.67,magpie?-.28:-.35,.027,.009],[x,y,end,.021,.006],[x,y,end-.006,0]],5);
    }
    // Shoulder, elbow, wrist and a swept hand. A broad corvid wing
    // separates into fingers. Pointed wings narrow quickly past the wrist.
    const fingers=crow||type.soaring||wader;
    const bend=swift?.16:gull||galah||marine?.13:.09,tip=swift?-.24:galah||marine?-.16:fingers?-.018:-.10;
    const width=hummer?.077:swift||marine?.095:galah?.13:kea||lapwing?.18:fingers||owl||burst?.19:.151;
    tube(8,(up,across,i)=>{
      if(magpie&&i===3)return cream;
      if(pied&&i<5&&Math.abs(across)>.6&&Math.abs(across)<.9)return cream;
      if(lapwing&&i<4)return up<-.35||s*across<-.55?cream:back;
      if(kea){
        if(up<-.35&&i<4)return 0xf35f22;
        if(i===3)return 0x286376;
      }
      if(i>=4)return primary;
      if(i===1&&mark.shoulder)return mark.shoulder;
      return up<-.35&&gull?breast:mark.wing||back;
    },[
      [s*.027,0,.036,.044,width*.86],[s*half*.28,.028,.018,.036,width],
      [s*half*.54,.048,bend,.025,width*.87],[s*half*.71,.038,bend*.83,.018,width*.67],
      [s*half*.87,.01,tip*.39+.044,.012,width*(fingers||kea||lapwing||owl?.50:.32)],[s*half,-.024,tip,0]],8,true);
    for(let i=0;i<5;i++){
      const r=.17+i*.11;
      const feather=kea?(up,_,j)=>up<-.35&&j===1?0xe5ac36:primary:
        pied&&i%2===0?cream:i===1&&bar?bar:primary;
      tube(8,feather,[[s*half*r,.02,.018,.008,.03],
        [s*half*(r+.106),.017,-width*.58,.013,.059],
        [s*half*(r+.17),.008,-width*(1.04-i*.07),0]],5,true);
    }
    if(fingers)for(let i=0;i<4;i++){
      tube(8,i%2?primary:head,[[s*half*.67,.028,.05-i*.025,.01,.027],
        [s*half*.86,.007,.039-i*.043,.013,.034],
        [s*half*(1-i*.024),-.025,.031-i*.058,0]],5,true);
    }
  }
  // Model in the planted pose. The ankle and the splayed toes share a
  // pivot so the toes can curl back when the legs tuck under the tail.
  const footColor=gull?bill:dove?0x9c5550:0x3c3432;
  for(const side of [-1,1]){
    const hip=side*girth*.43,x=side*girth*.54;
    if(lapwing||wader){
      // Long legs trail behind the tail, clear of the folded ankle rig.
      tube(0,lapwing?0xe9b93d:footColor,[[hip,-.067,-.064,.014],[x,-.102,-.198,.009],
        [x,-.061,-.352,.008],[x,-.042,-.464,.007],[x,-.039,wader?-.71:-.515,0]],5);
      continue;
    }
    tube(3,breast,[[hip,-girth*.48,.015,.028],[hip,-.109,-.008,.026],
      [x,-.15,-.031,.012]],6);
    tube(3,footColor,[[x,-.138,-.027,.012],[x,-.158,-.034,.012],
      [x,-.221,.009,.009],[x,-.242,.015,.009]],5);
    for(const toe of [-1,0,1,2]){
      const rear=toe===2,dx=rear?0:toe*.036;
      const dz=rear?-.056:toe===0?.09:.067;
      tube(4,footColor,[[x,-.242,.015,.008],[x+dx*.72,-.242,.015+dz*.73,.007],
        [x+dx,-.25,.015+dz,0]],4);
    }
  }
  const geo=finish(),n=geo.attributes.position.count;
  // Each species has its own neck pivot, shoulder width and folded chord.
  // Keep these with the geometry so every species shares one shader program.
  const fit=new Float32BufferAttribute(new Float32Array(4*n),4);
  const tucked=(swift?.57:gull?.54:.49)/half;
  for(let i=0;i<n;i++)fit.setXYZW(i,neck,girth,tucked,swift?.49:crow?.48:.6);
  return geo.setAttribute('flightFit',fit);
}

// Instance controls are flap angle, wing fold, leg extension and head yaw.
// Both the feather surfaces and their normals use the same articulated pose.
// Scale normals by the inverse stretch before applying the rigid rotations.
export function flightMotion(shader){
  shader.vertexShader=`
    attribute float joint;
    attribute vec4 motion;
    attribute vec4 flightFit;
    mat2 birdTurn(float angle){
      float c=cos(angle),s=sin(angle);
      return mat2(c,s,-s,c);
    }
  `+shader.vertexShader
    .replace('#include <beginnormal_vertex>',`
      #include <beginnormal_vertex>
      vec3 birdPose=position;
      if(joint==8.){
        float side=sign(position.x),fold=clamp(motion.y,0.,1.);
        mat2 flap=birdTurn(side*motion.x*(1.-fold));
        vec2 stretch=mix(vec2(1.),flightFit.zw,fold);
        birdPose.xz*=stretch;
        objectNormal.xz/=stretch;
        birdPose.xy=flap*birdPose.xy;
        objectNormal.xy=flap*objectNormal.xy;
        if(fold>0.){
          // Roll the wing onto its side, sweep the hand back along the
          // flank, then lower the primaries beside the tail.
          mat2 roll=birdTurn(1.57079633*fold);
          mat2 sweep=birdTurn(-side*1.68*fold);
          mat2 lower=birdTurn(-.15*fold);
          birdPose.yz=roll*birdPose.yz;
          objectNormal.yz=roll*objectNormal.yz;
          birdPose.xz=sweep*birdPose.xz;
          objectNormal.xz=sweep*objectNormal.xz;
          birdPose.yz=lower*birdPose.yz;
          objectNormal.yz=lower*objectNormal.yz;
          birdPose+=fold*vec3(side*(flightFit.y+.008),.035,.124);
        }
      }else if(joint==1.){
        mat2 yaw=birdTurn(-motion.w);
        vec2 neck=vec2(0.,flightFit.x);
        birdPose.xz=yaw*(birdPose.xz-neck)+neck;
        objectNormal.xz=yaw*objectNormal.xz;
      }else if((joint==3.||joint==4.)&&motion.z<1.){
        float tuck=1.-clamp(motion.z,0.,1.);
        if(joint==4.){
          mat2 toes=birdTurn(-1.16*tuck);
          vec2 ankle=vec2(-.242,.015);
          birdPose.yz=toes*(birdPose.yz-ankle)+ankle;
          objectNormal.yz=toes*objectNormal.yz;
        }
        mat2 leg=birdTurn(1.48*tuck);
        vec2 hip=vec2(-flightFit.y*.48,.015);
        birdPose.yz=leg*(birdPose.yz-hip)+hip;
        objectNormal.yz=leg*objectNormal.yz;
      }
    `).replace('#include <begin_vertex>',`
      #include <begin_vertex>
      transformed=birdPose;
    `);
}
