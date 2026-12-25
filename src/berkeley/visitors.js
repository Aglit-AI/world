// Fictional students near public approaches. Offsets are metres east/south
// from each anchor, checked against the same OpenFreeMap tiles as the game.
// The conversation service imports this plain data without loading Three.
function guide(id,name,title,east,south,base,height,skin,style,color,top,extras,...line){
  return {id,name,title,east,south,base,height,skin,style,color,top,extras,line};
}
export const visitorGroups=[
  // https://visit.stanford.edu/explore-campus
  // https://quake06.stanford.edu/4-repair-monuments
  // https://news.stanford.edu/stories/2016/06/stanford-class-2016-box
  // Walking route inspiration https://www.reddit.com/r/stanford/comments/1da65ku
  {place:'Main Quad by Memorial Church, Stanford',lat:37.427487,lon:-122.170262,people:[
    guide('quad_luz','Luz','First-week guide',-5,-4,'F',1.66,'#b67551','ponytail','#462742','#a82c43',['backpack'],
      'First time on the Farm? I’ve got the short tour down to one spin.',
      'Face Memorial Church. That’s the south side of the Quad. Now turn around. Memorial Court leads you back toward the Oval and Palm Drive.'),
    guide('quad_otto','Otto','Campus sketcher',8,7,'M',1.84,'#efbf96','messy','#b85437','#2e606c',['glasses','satchel'],
      'I ran out of gold pencil again.',
      'That mosaic above the church doors is my final project. The Venetian artists came back in 1914 to replace mosaics after the quake. I’m on my fourth attempt at the sky.'),
    guide('quad_imani','Imani','Class historian',-34,-9,'F',1.73,'#74402e','curly','#302437','#d27633',['satchel'],
      'What would you put in a time capsule?',
      'The class of 2016 buried one by the west gate. Someone gave them running shoes. I’d put in the bike key I finally found after selling my bike.'),
    guide('quad_tao','Tao','Sculpture club',5,-25,'M',1.72,'#e4a579','short','#202c43','#486640',['glasses','backpack'],
      'Hold that pose! I’m practicing hands.',
      'The Rodin figures in Memorial Court have these wonderfully expressive hands. I tried copying one in clay. My roommate uses it to hold bananas.')
  ]},
  // https://alc.ucla.edu/undergraduate/contract-courses/attachment/royce-hall-vertical/
  // https://www.asucla.ucla.edu/ucla/ucla-map
  {place:'Dickson Court by Royce Hall, UCLA',lat:34.072160,lon:-118.442180,people:[
    guide('royce_anouk','Anouk','Architecture student',3,-16,'S',1.69,'#b77658','bun','#442642','#256aa6',['glasses'],
      'Can you spot the difference between the towers?',
      'Count the openings up high on Royce Hall. Three on the west tower, two on the east. My first drawing had six.'),
    guide('royce_basil','Basil','Study group organizer',-4,17,'M',1.79,'#875540','curly','#252135','#d99d25',['backpack'],
      'My study group split in half again.',
      'Powell Library and Royce Hall face each other. If you text “meet by the arches,” prepare for a lot of waving across the court.')
  ]},
  // https://usc.edu/tommy-cam/
  // https://customsitesmedia.usc.edu/wp-content/uploads/sites/71/2012/04/17051950/USC_ArtArchitecture.pdf#page=6
  {place:'Hahn Plaza by Bovard, USC',lat:34.020735,lon:-118.285000,people:[
    guide('bovard_nico','Nico','Film club scout',-9,-9,'M',1.83,'#ce9168','spiky','#492b23','#8d2941',['satchel'],
      'I’m making a film with eight extras who never move.',
      'They’re the figures around the top of Bovard’s tower. Lincoln and Roosevelt take the north side. I can shoot all afternoon without a single blink.'),
    guide('bovard_simone','Simone','Campus photographer',-2,8,'F',1.59,'#f6c295','long','#273440','#167775',['glasses','satchel'],
      'Group photo? Everybody fits if you take two steps back.',
      'Tommy Trojan has been a meeting spot here since 1930. I meet people by Bovard instead. There’s usually another group waiting for the exact same photo.')
  ]},
  // https://library.ucdavis.edu/exhibit/water-tower-the-history-of-a-campus-icon/
  // https://agriculture.ucdavis.edu/news/articles/2017/01/living-laboratory
  {place:'Arboretum water tower, UC Davis',lat:38.534844,lon:-121.751103,people:[
    guide('davis_paz','Paz','Campus bike mechanic',9,-14,'F',1.77,'#ad6a48','ponytail','#522535','#194576',['backpack'],
      'Wrong water tower? Happens more than you’d think.',
      'Six legs means you’re by the Arboretum. The one by the stadium has four. My first bike delivery took the scenic route.'),
    guide('davis_wynn','Wynn','Wetland surveyor',-6,-6,'S',1.71,'#e3b57f','messy','#9b5827','#587538',['glasses','satchel'],
      'My field notebook smells a little like duckweed.',
      'The Arboretum Waterway follows an old channel of Putah Creek. I take the long loop to count water birds. One duck keeps following me.')
  ]}
];
