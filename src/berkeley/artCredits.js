// Stable contributor IDs span works and cities. A name in the label may
// also be a patron, a donor, or the subject. Never infer authorship from text.
const contributors={
  'howard-troller':{name:'Howard Troller',aliases:[]},
  'andy-goldsworthy':{name:'Andy Goldsworthy',aliases:[]},
  'larry-bell':{name:'Larry Bell',aliases:[]},
  'scott-burton':{name:'Scott Burton',aliases:[]},
  'mark-lere':{name:'Mark Lere',aliases:[]},
  'josef-albers':{name:'Josef Albers',aliases:[]},
  'john-mclaughlin':{name:'John McLaughlin',aliases:[]},
  'ad-reinhardt':{name:'Ad Reinhardt',aliases:[]},
  'ellsworth-kelly':{name:'Ellsworth Kelly',aliases:[]},
  'richard-serra':{name:'Richard Serra',aliases:[]},
  'auguste-rodin':{name:'Auguste Rodin',aliases:['François Auguste René Rodin']},
  'alexander-calder':{name:'Alexander Calder',aliases:['Sandy Calder']},
  'david-smith':{name:'David Smith',aliases:['Roland David Smith']},
  'alicja-kwade':{name:'Alicja Kwade',aliases:[]},
  'billy-fitzgerald':{name:'Billy Fitzgerald',aliases:[]},
  'ucla-alumni-association':{name:'UCLA Alumni Association',aliases:[]},
  'takeshi-ando':{name:'Takeshi Andō',aliases:['安藤士','Takeshi Ando','Ando Takeshi']},
  'miyamasu-kobayashi-subject':{name:'小林總一郎',aliases:['小林総一郎','Kobayashi']},
  'miyamasu-udagawa-poet':{name:'宇田川麗哉',aliases:['麗哉','Udagawa']},
  'matsuo-basho':{name:'Matsuo Bashō',aliases:['松尾芭蕉','芭蕉翁','Basho','Bashou']},
  'miyamasu-tada':{name:'多田端穂',aliases:['多田瑞穂','Tada']},
  'paul-kos':{name:'Paul Kos',aliases:[]},
  'jaume-plensa':{name:'Jaume Plensa',aliases:[]},
  'elizabeth-conner':{name:'Elizabeth Conner',aliases:[]},
  'gian-lorenzo-bernini':{name:'Gian Lorenzo Bernini',aliases:['Bernini','Gianlorenzo Bernini','Le Bernin']},
  'francois-girardon':{name:'François Girardon',aliases:['Girardon']},
  'clement-meadmore':{name:'Clement Meadmore',aliases:[]},
  'lynn-dixon-johnston':{name:'Lynn Dixon Johnston',aliases:['Lynn Johnston']},
  'robert-f-johnston':{name:'Robert F. Johnston',aliases:[]},
  'softlab':{name:'SOFTlab',aliases:['SOFTlab NYC']},
  'gerard-tsutakawa':{name:'Gerard Tsutakawa',aliases:['Gerry Tsutakawa']},
  'julie-speidel':{name:'Julie Speidel',aliases:[]},
  'beatrice-haverfield':{name:'Beatrice Haverfield',aliases:[]},
  'campbell-neon':{name:'Campbell Neon',aliases:[]},
  'mansudae-art-studio':{name:'Mansudae Art Studio',aliases:['만수대창작사','Mansudae Art Studio of Pyongyang']},
  'gutzon-borglum':{name:'Gutzon Borglum',aliases:['Gutzon de la Mothe Borglum']},
  'tom-hardy':{name:'Tom Hardy'},
  'noelle-nunez':{name:'Noelle Nunez',aliases:['Noelle Nuñez']},
  'jean-antoine-houdon':{name:'Jean-Antoine Houdon',aliases:['Jean Antoine Houdon','Houdon']},
  'clinton-day':{name:'Clinton Day'},
  'john-galen-howard':{name:'John Galen Howard'},
  'emanuel-leutze':{name:'Emanuel Leutze',aliases:['Emanuel Gottlieb Leutze']},
  'tom-shray':{name:'Tom Shray'},
  'john-mitchell':{name:'John Mitchell'},
  'douglas-van-howd':{name:'Douglas Van Howd',aliases:['Douglas VanHowd','Doug Van Howd']},
  'lynn-waldorf':{name:'Lynn Waldorf',aliases:['Pappy Waldorf','Lynn “Pappy” Waldorf']},
  'jane-sather':{name:'Jane K. Sather',aliases:['Jane Kroemer Sather']},
  'bruce-beasley':{name:'Bruce Beasley'},
  'gustave-eiffel':{name:'Gustave Eiffel',aliases:['Alexandre Gustave Eiffel','Eiffel and Company']},
  'maurice-koechlin':{name:'Maurice Koechlin'},
  'emile-nouguier':{name:'Émile Nouguier'},
  'stephen-sauvestre':{name:'Stephen Sauvestre'},
  'jean-francois-chalgrin':{name:'Jean-François Chalgrin',aliases:['Jean François Thérèse Chalgrin']},
  'jean-arnaud-raymond':{name:'Jean-Arnaud Raymond'},
  'abel-blouet':{name:'Abel Blouet',aliases:['Guillaume Abel Blouet']},
  'napoleon-i':{name:'Napoleon I',aliases:['Napoléon Bonaparte']},
  'tachu-naito':{name:'Tachū Naitō',aliases:['Naito Tachu','内藤多仲']},
  'frederic-bartholdi':{name:'Frédéric Auguste Bartholdi',aliases:['Auguste Bartholdi','Frédéric Bartholdi']},
  'richard-morris-hunt':{name:'Richard Morris Hunt'},
  'ming-builders':{name:'Ming dynasty builders',aliases:['Ming masons']},
  'xu-da':{name:'Xu Da',aliases:['徐达','徐達']},
  'khufu':{name:'Khufu',aliases:['Cheops']},
  'merer':{name:'Merer'},
  'khafre':{name:'Khafre',aliases:['Khefren','Chephren']},
  'menkaure':{name:'Menkaure',aliases:['Mykerinos','Mycerinus']},
  'anish-kapoor':{name:'Anish Kapoor',aliases:['Sir Anish Kapoor']},
  'robert-mills':{name:'Robert Mills'},
  'thomas-casey':{name:'Thomas Lincoln Casey',aliases:['Thomas Casey']},
  'alberto-prebisch':{name:'Alberto Prebisch'},
  'frances-hellman':{name:'Frances Hellman'},
  'warren-breslau':{name:'Warren Breslau'},
  'donald-glaser':{name:'Donald Glaser',aliases:['Donald A. Glaser']},
  'albert-bender':{name:'Albert Bender'},
  'melvin-earl-cummings':{name:'Melvin Earl Cummings',aliases:['Earl Cummings','M. Earl Cummings']},
  'lawrence-halprin':{name:'Lawrence Halprin'},
  'masako-miki':{name:'Masako Miki'},
  'futureforms':{name:'FUTUREFORMS',aliases:['Future Forms']},
  'antonio-paoletti':{name:'Antonio Paoletti'},
  'salviati':{name:'Salviati & Co.',aliases:['Salviati and Company']},
  'lorenzo-zampato':{name:'Lorenzo Zampato'},
  'tiffany':{name:'Tiffany & Co.',aliases:['Tiffany and Company']},
  'war-classes':{name:'Berkeley War Classes'},
  'dick-ohanlon':{name:'Dick O’Hanlon',aliases:['Richard O’Hanlon','Dick Ohanlon','Richard Ohanlon']},
  'richard-deacon':{name:'Richard Deacon',aliases:[]},
  'richard-hunt':{name:'Richard Hunt'},
  'ellah-hays':{name:'Ellah Hays'}
};

// Only these roles count for creator collections. Supporting credits remain
// searchable, but a donor or a nearby plaza designer does not own the work.
const creativeRoles=new Set(['sculptor','engineer','architect','completion architect',
  'pedestal architect','designer','studio','mosaic workshop','mosaicist','seal designer','builders','fountainhead sculptor','painter']);

function list(value){return Array.isArray(value)?value:[]}

export function credit(id,role,source){
  const {name,aliases}=contributors[id]??{};
  return {id,name,aliases:list(aliases),role,creator:creativeRoles.has(role),source};
}

// Use the same folded search terms for remote travel and mounted objects.
// Locations and alternate spellings are never prepended to the label.
export function artTerms(work){
  if(!work)return '';
  const people=list(work.credits).flatMap(c=>[c?.name,...list(c?.aliases),c?.role]);
  return [work.name,work.title,work.place,work.type,work.year,work.material,
    ...people,...list(work.tags),...list(work.mapAliases),'art','artwork'].filter(Boolean).join(' ');
}
