// Additive to libraryStudents, keyed by the live map building and floor.
// Fictional speakers. The profile subjects come from the library guides,
// not interviews. Anchors in floor metres, facing +z at zero radians.
// Source and clearance review 2026-12-28. In-game clearance still pending.
const staff='desk';
export const campusReaders={
 // starrPlan, libraryWing info/display. L3 west side of Information,
 // behind the cap at x=-2.17. The east lobby and the stairs stay clear.
 // https://guides.lib.berkeley.edu/c.php?g=1152740&p=8585716
 // Ea 20, 1698, hand colored, 168 by 187 cm.
 'campus-slot-11':{'3':[
  // libraryWing shifts the east table set by (+12,+.56).
  // https://odac.berkeley.edu/wayfinding/campus-buildings/starr-east-asian-library
  ['Linnea','Art history · Starr reading room',7.05,-11.73,Math.PI/2,'F','#774864',
   'Do you ever read a book and wish you could feel the letters?',
   'Starr collects rubbings. I’m trying to draw the difference between an ink stroke and a mark cut into stone.',
   'Would you say this line looks carved or painted?',{seat:[8.27,-11.73,0,.4775]}],
  ['Mireya','Information · Starr',-2.96,-6.85,Math.PI/2,'F','#37665c',
   'Looking for old maps of Tokyo? Try searching for Edo.',
   'There’s a hand-colored one from 1698 that’s wider than I am tall. I start with the digital copy.',
   'I can show you my favorite map without clearing a single table.',staff]
 ]},
 // moffittLevels coordinates use the FSM origin even for main-south arrivals.
 // F3 south welcome podium faces +z. Use the short end of service
 // instead of wedging someone between its back and the stair rail.
 // welcomeHall: podium back z=-9.76, Orla stands .52 m clear at y=0.
 // The F3 envelope spans the plan seam at -10.1. Elio is .73 m from
 // the short end at -10.85, west of the first gate and its clear lanes.
 // https://www.lib.berkeley.edu/sites/default/files/moff-allfloors.pdf
 // https://www.berkeley.edu/map/free-speech-movement-cafe/
 'campus-slot-29':{
  '3':[
   ['Orla','Welcome desk · Moffitt',10.55,-10.28,0,'F','#285486',
    'Before I send you upstairs, are you rehearsing or reading?',
    'Four’s for working together. Five’s quiet. We’ve had a few very short choir rehearsals up there.',
    'How loud is this group project going to get?',staff],
   ['Elio','Service desk · Moffitt',6.65,-10.12,Math.PI,'M','#86502f',
    'Trying to find your friends at FSM?',
    'That’s the Free Speech Movement Café. It honors Mario Savio. I had to ask what those letters meant my first week, too.',
    'Have you cracked the three-letter café code?',staff]
  ],
  '4':[
   ['Zinnia','Technology help · Moffitt',12,-6.35,0,'G','#3d6079',
    'Do you want a second pair of eyes on that presentation?',
    'Try the last slide first. That way you’ll notice if your entire conclusion is still in the speaker notes.',
    'Did the conclusion make it onto the slide this time?',staff]
  ],
  // One chair at the quiet study table. Standing fallback is on the
  // east side, clear of both chairs and the player's approach.
  '5':[
   ['Pavel','Quiet study · Moffitt',25.45,-23.82,-Math.PI/2,'M','#956643',
    'You can hear my pencil rolling from three tables away up here.',
    'I switched to a hexagonal one. My grades haven’t changed, but it stays where I put it.',
    'Have you seen a perfectly round pencil go by?',{seat:[24,-23.82,0,.45]}]
  ]
 },
 // mcconePlan G, library desk 50. Staff side of the arc at bay 7,
 // beside the monitor, outside its stops. The hall root turns -PI/2
 // below the parent group. Use the root for both position and yaw.
 // https://www.lib.berkeley.edu/sites/default/files/eartfloorplan.pdf
 // https://guides.lib.berkeley.edu/maps/sanborn
 'campus-slot-56-south':{'G':[
  // Reading room 55, table at BEP (203,445), first chair on the south side.
  // https://guides.lib.berkeley.edu/maps/airphotos
  ['Ferran','Geography · Reading room 55',5.54,8.05,Math.PI/2,'M','#53724b',
   'I’m trying to date a photo of my block by the size of a tree.',
   'The library has over eighty thousand aerial photos. Watch me pick the one year somebody pruned it.',
   'How fast does a street tree grow, anyway?',{seat:[6.645,8.05,0,.475]}],
  ['Bex','Maps · McCone circulation',-2.35,29.9,Math.PI/2,'G','#4e6952',
   'What was on your block before your building went up?',
   'Give me a street and a year. A Sanborn fire insurance map might even tell us what the walls were made of.',
   'Still curious about that old address?',staff]
 ]},
 // koshlandPlan F2. Copper counters face east in the child frame
 // (+x). Backs of the physical desk stops end at -27.45.
 // https://guides.lib.berkeley.edu/Bioscience-Tour
 // https://guides.lib.berkeley.edu/cookbooks
 'wallace-atrium':{'2':[
  // West research computer, middle chair. The lobby case is at
  // (-19,33.95). Keep both reader positions away from the returns.
  ['Romy','Nutrition · Research computers',-29.62,50.55,-Math.PI/2,'G','#975542',
   'I searched the catalog for my grandmother’s soup.',
   'There’s a whole cookbook collection here. Still no luck with her unit of measurement, “the blue mug.”',
   'How many cups do you think a blue mug holds?',{seat:[-30.76,50.55,-Math.PI/2,.44]}],
  ['Suki','Circulation · Koshland',-28.06,32.94,Math.PI/2,'F','#80556c',
   'Did you spot both Triceratops skulls on your way in?',
   'The little one’s a cast. The big one’s a fossil. I still catch myself whispering around the baby.',
   'Want to know which skull in the lobby is the real thing?',staff],
  ['Tove','Paleontology · Library entrance',-17.72,31.85,-.56,'F','#926336',
   'I’m drawing the Triceratops skulls from the same distance.',
   'I had to tape on a second page for the big one. The baby fits on my library card.',
   'Can you hold this corner while I draw the frill?','observe'],
  ['Aldo','Reference · Koshland',-28.06,40.02,Math.PI/2,'M','#355c77',
   'Are you cooking dinner or writing a history paper?',
   'For dinner I’d start with the main floor cookbooks. For a history of dinner, try the mezzanine collection.',
   'What are we researching today, a recipe or the people who made it?',staff],
  // Same staff aisle as Sumiko (32.94), behind the F2 circulation counter.
  // Keep the two additions after the established readers to preserve their looks.
  ['Tong','Circulation · Koshland',-28.06,34.49,Math.PI/2,'M','#256962',
   'Returning a book? I can check it in right here.',
   'Sumiko taught me to look for forgotten bookmarks. Today I found a map of campus with a croissant drawn next to every café.',
   'Did you leave a pastry map in a cookbook by any chance?',
   {activity:staff,look:{height:1.76,skin:'#eabb92',style:'short',color:'#201f29',eye:'#503025',extras:['glasses','backpack']}}],
  ['Mariya','Course reserves · Koshland',-28.06,36,Math.PI/2,'F','#984461',
   'Here for a course reserve? Tell me the course number and I’ll look it up.',
   'If Tong asks, that pastry map is mine. I was timing the walk from the circulation desk to the nearest muffin.',
   'Back for another book, or did Tong send you over about my map?',
   {activity:staff,look:{height:1.67,skin:'#e4ac85',style:'braid',color:'#57352e',eye:'#48614c',extras:['satchel']}}]
 ]}
};

