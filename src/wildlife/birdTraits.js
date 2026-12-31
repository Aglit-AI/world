// Shared by the perched illustration and the moving rig. Exact markings
// and museum measurements win. Remaining colours are illustrative, never
// a source of identity, regional eligibility or scientific measurements.
const black=0x1c2328,white=0xf0ead7,amber=0xd69640,slate=0x515964;
const snowOwl=[0xe1e6ec,0xf9fafc,0xffffff,black];
const palette={
  'Bubo scandiacus':snowOwl,'Nyctea scandiaca':snowOwl,
  Bubo:[0x745039,0xe2bf90,0x885633,black],
  Tyto:[0xb68b58,0xfff3da,0xd3a373,0xb99c7b],
  Strix:[0x564b43,0xd8cab8,0x756456,0xd7af62],
  Asio:[0x725239,0xefcd94,0x804423,black],
  'Calypte anna':[0x37814d,0xc3d0b8,0xe02465,0x171924],
  'Falco peregrinus':[0x596e82,0xf3e5c5,0x212d40,0x394553],
  'Turdus migratorius':[0x656466,0xcf612e,0x33343c,0xffae24],
  // Keep the flight and field colours together across the two poses.
  // https://birdlife.org.au/bird-profiles/galah/
  'Eolophus roseicapilla':[0x888e9c,0xe07a97,0xe3849d,0xe8d9c0],
  // https://www.nzbirdsonline.org.nz/species/kea
  'Nestor notabilis':[0x606e37,0x777948,0x666642,0x3a3940],
  'Pica serica':[0x243a59,0xefece3,0x202532,black],
  'Thraupis episcopus':[0x8da7b2,0xc0d0d9,0xa5bdcb,black],
  Corvus:[0x1e2532,0x252835,0x303448,black],Turdus:[0x595649,0xbc6033,0x494640,amber],
  'Turdus merula':[black,black,0x313135,amber],Anas:[0x877764,0xbab0a1,0x255947,amber],
  'Branta canadensis':[0x685847,0xede2c2,black,black],Pelecanus:[white,white,white,amber],
  Egretta:[white,white,white,black],Ardea:[0x7d8f9e,white,0x9aaab5,amber],
  'Cardinalis cardinalis':[0xba3330,0xcf3c31,0xbc2824,0xff7543],Aphelocoma:[0x346399,0xddd4b5,0x31568c,black],
  'Cyanocitta stelleri':[0x244780,0x3665a5,0x1f2632,black],Phoenicopterus:[0xffafa1,0xffd9cf,0xffc2b9,black],
  'Pelecanus occidentalis':[0x635d56,0x796958,0xe4cfa0,0xd09549],Cyanocitta:[0x446da4,white,0x4175ad,black],Junco:[slate,white,0x333640,0xe5b094],
  Sialia:[0x306eb6,0xbe673d,0x2364ae,black],Zenaida:[0x967c69,0xd2b09c,0xa38b7c,black],
  Columba:[0x81848e,0xa1a4ae,0x4d6165,black],Larus:[0x8594a3,white,white,amber],
  'Buteo jamaicensis':[0x633d2c,0xe1d7b7,0x5f432f,black],
  'Spinus psaltria':[0x31352a,0xdccb34,black,black],Poecile:[0x867e75,white,black,black],
 };
export function birdColors(name,family,order){
  if(name==='Ara macao')return [0xca2a24,0xe23622,0xdf3022,0xe6cfaa];
  const known=palette[name]||palette[name.split(' ')[0]];
  if(known)return known;
  if(order==='Psittaciformes')return [0x557843,0x8dba48,0x557843,slate];
  if(family==='Alcidae'||family==='Spheniscidae')return [black,white,black,black];
  if(family==='Laridae')return [0x8594a3,white,white,black];
  if(family==='Trochilidae')return [0x436952,0xb6c797,0x315845,black];
  if(family==='Anatidae')return [0x786453,0xb7a48a,0x624e43,0x927047];
  let seed=1;
  for(const c of name)seed=Math.imul(seed^c.charCodeAt(0),16777619);
  const mantle=[0x97775e,0x79624d,0x6a5c4f,0xa18a76,0x605d58][(seed>>>0)%5];
  const belly=[0xd8c3a4,white,0xbea384][(seed>>>8)%3];
  return [mantle,belly,mantle,black];
}

// Approximate missing chords with the median of distinct measured species
// in this regional catalogue (mm), first by family and then by order.
// Tobias et al., AVONET v7, https://doi.org/10.6084/m9.figshare.16586228.v7
const median={
  Acanthizidae:54,Accipitridae:404,Acrocephalidae:69,Aegithalidae:54,Aegithinidae:62,Aegothelidae:136,
  Alaudidae:98,Alcedinidae:107,Alcidae:176,Anatidae:226,Anhimidae:517,Anhingidae:343,Anseranatidae:406,
  Apodidae:133,Aramidae:241,Ardeidae:285,Artamidae:145,Bombycillidae:107,Bucconidae:91,Bucerotidae:255,
  Burhinidae:229,Cacatuidae:284,Calcariidae:107,Callaeidae:107,Campephagidae:97,Capitonidae:72,
  Caprimulgidae:179,Cardinalidae:93,Casuariidae:124,Cathartidae:497,Certhiidae:64,Cettiidae:61,
  Charadriidae:183,Chloropseidae:93,Ciconiidae:548,Cinclidae:89,Cisticolidae:46,Climacteridae:87,
  Coliidae:95,Columbidae:162,Conopophagidae:65,Coraciidae:188,Corcoracidae:196,Corvidae:191,
  Cotingidae:89,Cracidae:253,Cuculidae:161,Dicaeidae:51,Dicruridae:138,Diomedeidae:476,Emberizidae:84,
  Estrildidae:52,Eurypygidae:216,Falconidae:249,Falcunculidae:90,Fregatidae:605,Fringillidae:77,
  Furnariidae:73,Galbulidae:78,Gaviidae:288,Glareolidae:147,Grallariidae:83,Gruidae:539,Haematopodidae:260,
  Hemiprocnidae:160,Hirundinidae:112,Icteridae:106,Irenidae:129,Jacanidae:129,Laniidae:94,
  Laridae:298,Leiothrichidae:101,Leiotrichidae:99,Locustellidae:59,Malaconotidae:96,Maluridae:48,
  Megalaimidae:104,Megapodiidae:290,Meliphagidae:86,Menuridae:281,Meropidae:112,Mimidae:104,
  Mohouidae:70,Momotidae:124,Monarchidae:79,Motacillidae:84,Muscicapidae:77,Nectariniidae:54,
  Neosittidae:79,Notiomystidae:104,Numididae:254,Nyctibiidae:256,Oceanitidae:147,Odontophoridae:121,
  Oriolidae:145,Orthonychidae:88,Otididae:395,Pachycephalidae:93,Pandionidae:468,Panuridae:60,
  Paradisaeidae:151,Paradoxornithidae:58,Pardalotidae:60,Paridae:64,Parulidae:62,Passerellidae:72,
  Passeridae:76,Pelecanidae:581,Pellorneidae:69,Petroicidae:78,Peucedramidae:71,Phaethontidae:300,
  Phalacrocoracidae:254,Phasianidae:202,Phoenicopteridae:400,Phylloscopidae:64,Picidae:127,
  Pittidae:121,Ploceidae:70,Podargidae:193,Podicipedidae:127,Polioptilidae:49,Pomatostomidae:108,
  Procellariidae:252,Promeropidae:94,Prunellidae:85,Psittacidae:177,Psittaculidae:138,Psophodidae:95,
  Ptiliogonatidae:93,Ptilonorhynchidae:156,Pycnonotidae:88,Rallidae:148,Ramphastidae:167,
  Recurvirostridae:222,Regulidae:55,Remizidae:55,Rhinocryptidae:64,Rhipiduridae:74,Rostratulidae:115,
  Scolopacidae:132,Scotocercidae:72,Sittidae:66,Spheniscidae:83,Stercorariidae:310,Strigidae:182,
  Strigopidae:284,Struthionidae:579,Sturnidae:128,Sulidae:412,Sylviidae:69,Thamnophilidae:67,
  Thinocoridae:139,Thraupidae:74,Threskiornithidae:353,Timaliidae:56,Tinamidae:162,Tityridae:72,
  Trochilidae:58,Troglodytidae:62,Turdidae:116,Turnicidae:99,Tyrannidae:82,Tytonidae:286,
  Upupidae:142,Vangidae:83,Viduidae:69,Vireonidae:70,Zosteropidae:57,Accipitriformes:406,
  Anseriformes:231,Apodiformes:52,Bucerotiformes:225,Caprimulgiformes:76,Casuariiformes:124,
  Cathartiformes:497,Charadriiformes:204,Ciconiiformes:548,Coliiformes:95,Columbiformes:162,
  Coraciiformes:116,Cuculiformes:161,Eurypygiformes:216,Falconiformes:249,Galbuliformes:91,
  Galliformes:218,Gaviiformes:288,Gruiformes:168,Otidiformes:395,Passeriformes:80,Pelecaniformes:313,
  Phaethontiformes:300,Phoenicopteriformes:400,Piciformes:126,Podargiformes:229,Podicipediformes:127,
  Procellariiformes:284,Psittaciformes:156,Sphenisciformes:83,Strigiformes:190,Struthioniformes:579,
  Suliformes:326,Tinamiformes:162,
};
export function wingChord(family,order,traits){
  return (traits?.wing||(traits?.mass>0&&Math.cbrt(traits.mass)*24)||
    median[family]||median[order]||(/^(Trogoniformes|Musophagiformes|Pterocliformes)$/.test(order)?158:80))*.001;
}

// Include synonyms used by live catalogues. Steamer ducks are not all
// flightless: T. patachonicus can fly. Do not suppress the whole genus.
// https://www.tyrrellmuseum.com/sites/default/files/media/TRG_Raptors-in-Action_2022.pdf#page=7
// https://www.doc.govt.nz/nature/native-animals/birds/birds-a-z/weka/
const grounded=new Set([
  'Tribonyx mortierii','Gallinula mortierii','Porphyrio hochstetteri','Porphyrio mantelli',
  'Gallirallus australis','Ocydromus australis','Strigops habroptilus','Strigops habroptila',
  'Nannopterum harrisi','Phalacrocorax harrisi','Anas aucklandica','Anas nesiotis',
  'Tachyeres pteneres','Tachyeres leucocephalus','Tachyeres brachypterus',
  'Rollandia microptera','Podiceps taczanowskii','Hypotaenidia owstoni','Gallirallus owstoni',
  'Hypotaenidia okinawae','Gallirallus okinawae','Gallirallus sylvestris','Hypotaenidia sylvestris',
  'Gallirallus woodfordi','Hypotaenidia woodfordi','Gallirallus rovianae','Hypotaenidia rovianae',
  'Habroptila wallacii','Aramidopsis plateni','Megacrex inepta','Atlantisia rogersi','Laterallus rogersi',
  'Amaurornis inepta','Zapornia atra','Zapornia monasa','Gymnocrex talaudensis','Rhynochetos jubatus'
]);
export function canFly(e){
  return e.cl==='Aves'&&!!e.name&&!e.extinct&&
    !/^(Sphenisciformes|Apterygiformes|Casuariiformes|Struthioniformes|Rheiformes)$/.test(e.order)&&
    !/^(Spheniscidae|Apterygidae|Casuariidae|Struthionidae|Rheidae)$/.test(e.family)&&
    !/^(Apteryx|Casuarius|Dromaius|Struthio|Rhea|Aptenodytes|Eudyptes|Eudyptula|Megadyptes|Pygoscelis|Spheniscus) /.test(e.name)&&
    !grounded.has(e.name);
}
