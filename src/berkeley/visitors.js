// Fictional visitors near public approaches. Offsets are metres east/south
// from each anchor, checked against the same OpenFreeMap tiles as the game.
// The conversation service imports this plain data without loading Three.
function guide(id,name,title,east,south,base,height,skin,style,color,top,extras,...line){
  return {id,name,title,east,south,base,height,skin,style,color,top,extras,line};
}
export const visitorGroups=[
  // Summer 2024 walking tour p3, west arc of the Beckman Mall footpath.
  // https://thisis.caltech.edu/documents/33801/Walking_Tour_Revision-Summer-2024-booklet.pdf
  {place:'Beckman Mall, Caltech',lat:34.138884,lon:-118.125687,people:[
    guide('caltech_ines','Inés','Architecture sketcher',0,1,'F',1.65,'#bc805e','ponytail','#332737','#ad512d',['satchel'],
      'I keep losing count whenever someone walks between the columns.',
      'There are 32 around Beckman Auditorium. Look up at the hanging lamps. They’re shaped like clusters of atoms.')
  ]},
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
  // Stanford Shopping Center, on the west paving laid out in stanfordGarden.
  // Each lap starts on the west side at the north bend. [straight length,
  // turning radius, walking speed, initial distance] in metres and seconds.
  {place:'Garden Walk at Stanford Shopping Center, Palo Alto',lat:37.441913,lon:-122.172294,
    entrance:'stanford-shopping-apple',people:[
      {...guide('garden_noelle','Noelle','Window shopper',-3.5,1.7,'F',1.68,'#e5ac80','ponytail','#4b3034','#387769',['satchel'],
        'Does that roof look like it’s floating?',
        'The glass fins hold it up. I keep going into Apple for a closer look and coming out with another cable.'),
        walk:[20.3,.9,1.21,8]},
      {...guide('garden_ezra','Ezra','Design student',2.05,1.1,'M',1.8,'#935d43','curly','#292131','#af6540',['glasses','backpack'],
        'Tell me if you see a green notebook.',
        'I stopped to draw the flower beds by the reflecting pool. Then I went past the Apple store to those lime umbrellas. My notebook made half the trip.'),
        walk:[19.2,.86,1.36,28]},
      {...guide('garden_mari','Mari','Garden walker',-11.65,-21.7,'S',1.61,'#f3bf97','bun','#35243c','#b84f66',['glasses'],
        'One more lap before my coffee gets cold.',
        'I take the long way around the pool. Come back in a different season and the flower beds here can look completely different.'),
        walk:[14.5,1.03,.96,3]},
      {...guide('garden_devi','Devi','Lunch regular',-1.36,26.9,'F',1.72,'#ab6e47','long','#302633','#3d6494',['satchel'],
        'The table under the green umbrella, they said.',
        'Turns out there’s more than one. Next time I’m meeting everyone by the reflecting pool. It’s just past the glass storefront.'),
        walk:[10.1,1.3,1.07,6]}
    ]},
  {place:'1515 Third Street, Mission Bay',lat:37.769031916,lon:-122.389101241,people:[
    guide('plaza_tibo','Tibo','Third Street guide',1.65,-1.93,'M',1.74,'#b87451','messy','#3c3142','#18746f',['satchel'],
      'Should I reset quota today?',
      'I was going to flip a coin, but I’ve hit my daily limit.')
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
