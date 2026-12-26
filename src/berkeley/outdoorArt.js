// Geographic center and pedestrian viewing position are deliberately distinct.
// Only the mounted mesh supplies the interaction. Routes work before tile load.
export const outdoorArt={
  'berkeley-rondo-ii':{
    name:'Rondo II',artist:'Bruce Beasley',material:'Stainless steel',type:'sculpture',
    place:'Hearst Mining Circle, UC Berkeley',tags:['silver','loops','rings','pool','fountain','circles'],
    fact:'Follow one ring around the pool with your eyes. Each ring depends on the others to hold the sculpture together.',
    source:'https://inspire.berkeley.edu/o/graduate-students-at-the-center-of-interconnected-circles/',
    center:[37.873684,-122.256997],view:[37.873576,-122.256997],pitch:-.05
  },
  'paris-eiffel':{
    name:'Eiffel Tower',year:1889,material:'Iron',type:'tower',place:'Paris, France',tags:['tour eiffel','lattice'],
    fact:'Built for the Paris world’s fair, the tower later served as a radio station. Its height made it an ideal place for early wireless experiments.',
    source:'https://www.toureiffel.paris/en/the-monument/key-figures',
    center:[48.85826,2.2945],view:[48.85787,2.29524],pitch:-.78
  },
  'paris-triomphe':{
    name:'Arc de Triomphe',type:'arch',place:'Paris, France',tags:['eternal flame','unknown soldier'],
    fact:'Beneath the arch lies the Tomb of the Unknown Soldier. Each evening a ceremony rekindles the flame in memory of those who died for France.',
    source:'https://www.paris-arc-de-triomphe.fr/en/teachers/the-rekindling-of-the-flame-ceremony',
    center:[48.87379,2.29503],view:[48.87369,2.29536],pitch:-.54
  },
  'tokyo-tower':{
    name:'Tokyo Tower',artist:'Tachū Naitō',year:1958,type:'tower',place:'Minato, Japan',tags:['red','white','broadcast','東京タワー'],
    fact:'At 333 metres, Tokyo Tower overtook the Eiffel Tower when it opened. Construction took just a year and a half.',
    source:'https://gallery.tokyotower.co.jp/en/index.html',
    center:[35.65858,139.74543],view:[35.65819,139.74596],pitch:-.78
  },
  'ny-liberty':{
    name:'Statue of Liberty',artist:'Frédéric Auguste Bartholdi',year:1886,material:'Copper',type:'statue',
    place:'Liberty Island, New York',tags:['green','torch','crown','lady liberty','USA'],
    fact:'The green surface is a protective layer that formed as the copper weathered. Look up at the torch. Its flame is covered in gold leaf.',
    source:'https://www.nps.gov/stli/learn/statue-of-liberty-facts.htm',
    center:[40.68925,-74.0445],view:[40.68893,-74.04413],pitch:-.69,model:'liberty'
  },
  'beijing-mutianyu-14':{
    name:'Great Wall of China · Mutianyu',type:'fortification',place:'Huairou, Beijing',tags:['watchtower','Ming','长城','wall','tower 14'],
    fact:'This section dates to the Ming dynasty. Look along the ridge at the repeating gaps in the parapets. Defenders could watch both sides of the wall.',
    source:'https://english.beijing.gov.cn/travellinginbeijing/attractions/202603/t20260325_4566115.html',
    center:[40.440539,116.560119],view:[40.440398,116.560119],pitch:-.23,model:'wall'
  },
  'giza-khufu':{
    name:'Great Pyramid of Khufu',type:'pyramid',place:'Giza, Egypt',tags:['Cairo','Cheops','pyramids of giza','seven wonders'],
    fact:'Khufu’s tomb originally rose 146.5 metres. One of its three chambers was cut into the bedrock below the pyramid.',
    source:'https://egymonuments.gov.eg/en/monuments/the-great-pyramid',
    center:[29.979235,31.134203],view:[29.98048,31.134203],pitch:-.31,model:'pyramid',width:230.4,height:138.5
  },
  'giza-khafre':{
    name:'Pyramid of Khafre',type:'pyramid',place:'Giza, Egypt',tags:['Cairo','Khefren','pyramids'],
    fact:'Khafre built on higher ground than his father Khufu. Look near the summit for a surviving band of the smooth outer casing.',
    source:'https://egymonuments.gov.eg/en/monuments/pyramid-complex-of-khafre-khefren',
    center:[29.976045,31.13049],view:[29.97724,31.13049],pitch:-.31,model:'pyramid',width:215.3,height:136.4
  },
  'giza-menkaure':{
    name:'Pyramid of Menkaure',type:'pyramid',place:'Giza, Egypt',tags:['Cairo','Mykerinos','pyramids'],
    fact:'The smallest of the three royal pyramids has a base less than a quarter the area of either neighbour. Red granite still lines its lower courses.',
    source:'https://egymonuments.gov.eg/en/monuments/pyramid-complex-of-menkaure',
    center:[29.9725,31.12825],view:[29.97315,31.12825],pitch:-.31,model:'pyramid',width:104,height:61
  },
  'chicago-cloud-gate':{
    name:'Cloud Gate',artist:'Anish Kapoor',material:'Stainless steel',type:'sculpture',place:'Millennium Park, Chicago',
    tags:['the bean','silver','mirror','skyline'],
    fact:'The surface looks continuous, but it is made of polished steel plates. The arch underneath lets visitors walk into the curve of the sculpture.',
    source:'https://chicago.gov/city/en/depts/dca/supp_info/chicago_s_publicartcloudgateinmillenniumpark.html',
    center:[41.88266,-87.623305],view:[41.88254,-87.623305],pitch:-.17,model:'bean'
  },
  'dc-washington':{
    name:'Washington Monument',type:'obelisk',place:'National Mall, Washington DC',tags:['white','marble','USA'],
    fact:'Look for a change in the colour of the marble partway up. After a long pause in construction, builders had to find stone from a different quarry.',
    source:'https://www.nps.gov/wamo/index.htm',
    center:[38.889484,-77.035279],view:[38.889484,-77.03475],pitch:-.74,model:'obelisk',height:169.3,width:16.8
  },
  'buenos-aires-obelisco':{
    name:'Obelisco de Buenos Aires',artist:'Alberto Prebisch',year:1936,type:'obelisk',place:'Plaza de la República, Argentina',tags:['9 de Julio','Corrientes'],
    fact:'The city raised this monument four centuries after its first founding. Prebisch also designed the nearby Gran Rex Theatre.',
    source:'https://turismo.buenosaires.gob.ar/en/atractivo/obelisco-obelisk',
    center:[-34.60374,-58.38157],view:[-34.60392,-58.38157],pitch:-.68,model:'obelisk',height:67.5,width:6.8
  }
};
export const artRoutes=Object.values(outdoorArt).map(w=>[
  w.name,w.place,...w.view,...w.center,[w.place,w.type,w.artist,...w.tags,'art monument'].join(' '),w.pitch
]);
