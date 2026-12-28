// The compressed name index predates several model families. Resolve its
// original class as well as the older, coarser rendering key. Illustrations
// alone never grant a sighting, a depth range or a spawning location.
const forms=new Map();
function register(shape,classes){
  for(const cl of classes.split(' '))forms.set(cl,shape);
}
register('fish','Teleostei Chondrostei Holostei Cladistii Dipnoi Actinistia Holocephali');
register('eel','Petromyzonti Myxini Leptocardii');
register('bivalve','Bivalvia Rhynchonellata Strophomenata Lingulata Craniata Rostroconchia Paterinata Kutorginata Obolellata Chileata');
register('tusk','Scaphopoda Cricoconarida');
register('chiton','Polyplacophora Monoplacophora Polyplacotomia Uniplacotomia');
register('thread','Chromadorea Enoplea Gordioida Eoacanthocephala Archiacanthocephala Palaeacanthocephala Polyacanthocephala');
register('ribbon','Trematoda Monogenea Cestoda Pilidiophora Hoplonemertea Palaeonemertea Arhynchocoela');
register('bristle','Polychaeta');
register('annelid','Clitellata Enteropneusta Sipunculidea Phascolosomatidea Caudofoveata Solenogastres Cyclorhagida Allomalorhagida');
register('sponge','Calcarea Hexactinellida Demospongiae Homoscleromorpha');
register('colony','Stenolaemata Gymnolaemata Phylactolaemata Pterobranchia');
register('tunicate','Ascidiacea');
register('salp','Thaliacea');
register('comb','Tentaculata Nuda Scleroctenophora');
register('jelly','Scyphozoa Cubozoa Staurozoa');
register('hydroid','Hydrozoa');
register('fan','Octocorallia');
register('star','Asteroidea');
register('brittle','Ophiuroidea');
register('crinoid','Crinoidea');
register('urchin','Echinoidea');
register('cucumber','Holothuroidea');
register('ostracod','Ostracoda');
register('copepod','Copepoda Mystacocarida Tantulocarida');
register('arthropod','Branchiopoda Remipedia Cephalocarida Merostomata Euthycarcinoidea');
register('trilobite','Trilobita');
register('spider','Pycnogonida');
register('bear','Eutardigrada Heterotardigrada Mesotardigrada');
register('insect','Collembola Protura');
register('myriapod','Chilopoda Diplopoda Pauropoda Symphyla');
register('rotifer','Eurotatoria Pararotatoria Eucycliophora Micrognathozoa');
register('larvacean','Appendicularia Sagittoidea');
register('spore','Myxozoa Rhombozoa');

export function catalogForm(row){
  const [,name,,,kind,group,family,order]=row;
  if(kind!=='animal'&&kind!=='bird')return;
  const cl=row.life?.cl||group;
  if(cl==='Mammalia'){
    if(order==='Sirenia'||/^(Dugongidae|Trichechidae)$/.test(family))return 'sirenian';
    if(/^(Otariidae|Phocidae|Odobenidae)$/.test(family))return 'seal';
    if(order==='Cetacea'||/^(Delphinidae|Phocoenidae|Iniidae|Pontoporiidae|Platanistidae|Monodontidae|Ziphiidae|Physeteridae|Kogiidae|Balaenidae|Balaenopteridae|Eschrichtiidae|Neobalaenidae)$/.test(family))
      return /^(Delphinidae|Phocoenidae|Iniidae|Pontoporiidae|Platanistidae)$/.test(family)?'dolphin':'whale';
    return;
  }
  if(cl==='Amphibia'&&order==='Gymnophiona')return 'annelid';
  if(cl==='Elasmobranchii'||cl==='Chondrichthyes')
    return /^(Rajiformes|Myliobatiformes|Torpediniformes|Rhinopristiformes|Rhinobatiformes)$/.test(order)?'ray':'shark';
  if(cl==='Malacostraca'){
    if(order==='Decapoda'||order==='Isopoda')return;
    if(order==='Amphipoda')return 'amphipod';
    if(order==='Euphausiacea')return 'krill';
    if(order==='Tanaidacea')return 'isopod';
    return 'shrimp';
  }
  if(cl==='Anthozoa'){
    if(order==='Actiniaria')return group==='Animalia'?undefined:'anemone';
    if(order==='Scleractinia')return /^Acropora /.test(name)?'branch':'plate';
    return order==='Antipatharia'?'fan':'anemone';
  }
  if(cl==='Cephalopoda'||group==='Mollusca'&&/^(Ammonoidea|Nautilida|Oegopsida|Sepiolida)$/.test(order)){
    if(/Octopod|Eledon|Argonaut|Cirrot(euth|haum)/.test(family)||order==='Octopoda')return 'octopus';
    if(/^(Nautilida|Ammonoidea|Tarphyceratida)$/.test(order)||family==='Nautilidae')return 'nautilus';
    if(/^(Sepiida|Sepiolida)$/.test(order))return 'cuttle';
    if(/ceratida$/.test(order))return 'orthocone';
    return 'squid';
  }
  if(cl==='Bivalvia'&&/^(Mytilida|Unionida)$/.test(order))return 'mussel';
  if(cl==='Teleostei'&&group==='Actinopterygii')return;
  if(group==='Animalia'&&order&&cl==='Animalia')return; // detailed survey invertebrates
  if(forms.has(cl))return forms.get(cl);
  if(!cl){
    if(/^(Peripatidae|Peripatopsidae)$/.test(family))return 'myriapod';
    if(/^(Scenellidae|Metoptomatidae|Maikhanellidae|Stenothecidae|Khairkhaniidae|Yochelcionellidae|Helcionellidae|Palaeacmaeidae)$/.test(family))return 'limpet';
    if(/^(Macluritidae|Coreospiridae|Pelagiellidae|Aldanellidae|Protoconchoididae)$/.test(family))return 'snail';
    if(family==='Securiconidae')return 'tusk';
    if(family==='Mickwitziidae')return 'bivalve';
    if(/^(Ctenorhabdotidae|Xanioascidae|Fasciculidae|Chordariidae)$/.test(family))return 'comb';
    if(/^(Phoronis|Phoronopsis|Actinotrocha) /.test(name))return 'worm';
    if(/^(Dikentrocephalus|Niobe) /.test(name))return 'trilobite';
    if(/^(Hyalaimus|Iotalaimus|Diplonchus) /.test(name))return 'thread';
    if(/^(Coloniales|Solitaria|Seticoronaria)$/.test(order))return 'colony';
    if(/^(Priapulomorpha|Halicryptomorpha|Meiopriapulomorpha|Chaetonotida|Macrodasyida|Nanaloricida)$/.test(order))return 'annelid';
    return 'ribbon';
  }
}

// The body dimensions are illustrative. Stable proportions distinguish
// relatives even when only their shared plan and scientific name are known.
export function proportions(name){
  let seed=2166136261;
  for(const c of name)seed=Math.imul(seed^c.charCodeAt(0),16777619);
  return [0,10,20].map(shift=>.91+.18*((seed>>>shift)&1023)/1023);
}

// Representative spans, in metres. Use the measured builders first.
const spans={
  thread:.004,spore:.00003,rotifer:.0003,copepod:.002,ostracod:.001,bear:.0006,
  larvacean:.006,annelid:.12,myriapod:.055,ribbon:.012,trilobite:.07,orthocone:.3,
  limpet:.03,snail:.04,bivalve:.065,mussel:.09,tusk:.06,chiton:.075,nautilus:.2,
  squid:.33,octopus:.56,cuttle:.27,spider:.04,insect:.003,arthropod:.023,
  fish:.24,shark:1.4,ray:.86,eel:.43,whale:9,dolphin:2.4,sirenian:3,seal:1.7,
  krill:.023,shrimp:.06,amphipod:.012,isopod:.018,bristle:.12,sponge:.23,
  tunicate:.13,salp:.066,comb:.087,jelly:.23,hydroid:.074,fan:.42,star:.19,
  brittle:.2,crinoid:.3,urchin:.11,cucumber:.26,branch:.38,plate:.37,
  colony:.16,anemone:.14,worm:.17
};
export function catalogSpec(row,shape){
  return {row,shape,size:spans[shape]??.1,regional:true,illustrative:true};
}
