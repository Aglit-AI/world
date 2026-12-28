// Fictional students and student workers. Sources checked 2026-12-28.
// Keys are playable floor.building and floor.id. Coordinates and yaw in
// floor-map axes (+z forward). In all three MLK rooms mapAt maps (u,v) to
// (v,-u), so the host transform is (-z,y,x) and local yaw is yaw - PI/2.
// MLK has furniture rectangles instead of site.obstacles. Eshleman uses
// its own permanent root and unrotated plan coordinates. Registration,
// host selection and activity playback belong to libraryStudents.js.
// The Eshleman study seat yields to players. No lift queues or door sweeps.
// https://ctml.berkeley.edu/sites/default/files/pauley_navigation_map.pdf
// https://creativelab.berkeley.edu/wp-content/uploads/2023/02/Monitors-Map-MLK-Eshleman.pdf
export const unionReaders={
 'mlk-lobby':{'2':[
  // mlkLobby desk back edge z=11.6. The desk serves both buildings.
  // https://studentunion.berkeley.edu/lost-n-found/
  ['Zélie','Student staff · Information Desk',1.8,12.32,Math.PI,'F','#284f73',
   'Did you lose something in Eshleman? You’re at the right desk.',
   'We take lost-and-found inquiries for both buildings. If it’s a black umbrella, give me one detail that would convince you it’s yours.',
   'I’m sorting the lost-and-found reports. What did you leave behind?','desk'],
  // Coffee counter back edge z=6.6, outside the passage starting at z=8.
  // https://studentunion.berkeley.edu/food/
  ['Tobin','Barista · Goldie’s',-6.92,7.27,Math.PI,'M','#386557',
   'Can you see the stairs from here? I’m watching for a friend.',
   'I said Goldie’s on two. He walked in from Upper Sproul, waved at me and went straight upstairs. We were already on two.',
   'If someone comes down asking for Goldie’s, could you wave them over?','desk'],
  // At the plaza glazing. No claim about where a print hangs today.
  // https://newsarchive.berkeley.edu/news/media/releases/2002/05/17_mlk-photo.html
  // https://studentunion.berkeley.edu/about/
  ['Orly','Photography · Sproul history project',-4.35,1.74,2.92,'G','#913b55',
   'I’m trying to frame the steps across the plaza without getting my reflection.',
   'Helen Nestor photographed Dr. King speaking on those steps in 1967. In 2002 she came back to campus for the gift of that photograph.',
   'See the steps across Upper Sproul? I’m working on a then-and-now shot.','observe']
 ]},
 'mlk-amazon':{'2':[
  // mlkAmazon counter z=8.2..9.2, rear wall z=10.6. Stand at the monitor.
  // https://callink.berkeley.edu/event/857483
  // https://www.hercampus.com/school/uc-berkeley/amazonasuc-student-union/
  ['Sedona','Pickup counter · Student shift',5.65,9.88,Math.PI,'F','#354d67',
   'Picking up a parcel? Check whether it says locker or counter.',
   'The lockers are along the wall. I’ve got the big boxes back here. Somebody ordered a laundry basket and came to get it on a skateboard.',
   'I’m matching the boxes to the pickup slips. Which kind of pickup did you get?','desk']
 ]},
 // mlkEntries salesFloor, Bancroft. Browse the books at z=6.9 from
 // the aisle between the clothing and book displays. No checkout modeled.
 // https://studentunion.berkeley.edu/ia/
 // https://thecalstudentstore.com/
 'mlk-store':{'bancroft':[
  ['Fenella','Course materials · Textbook shopper',-4.3,5.61,0,'F','#733652',
   'I came in to check how thick my reading list is.',
   'Our professor picked a digital book through Inclusive Access. I still wanted to see how much weight I’m saving on the walk uphill.',
   'Does a thousand-page book feel shorter on a screen?','browse']
 ]},
 'cal-eshleman':{'1':[
  // eshleman.js hall [-91,-67] × [52,56]. West of the -86 door and
  // both lifts. The 1994 office was in the previous building, now gone.
  // https://newsarchive.berkeley.edu/news/berkeleyan/1994/1019/dailycal.html
  // https://news.berkeley.edu/2012/08/03/32586/
  // https://studentunion.berkeley.edu/about/
  ['Blythe','Student paper · Archive research',-89.36,54.57,1.94,'F','#8b492e',
   'Help me check a photo caption. How many floors do you count here?',
   'The Daily Cal moved back to Eshleman in 1994. Editor Julie Aguilar’s newsroom was on six. That was the old hall. This one stops at five.',
   'I’ve got a sixth-floor newsroom and a lift with five buttons.','browse'],
  // Ground floor study table at (-77,58.76). Approach along the open
  // gap between benches. Sit at the east end and yield back into the gap.
  // https://studentunion.berkeley.edu/about/
  ['Dov','Environmental design · Field notes',-75.05,57.34,-1.57,'M','#386255',
   'I’m sketching where the rain goes around Lower Sproul.',
   'The Student Union project included a rain garden to catch runoff. I drew every roof and forgot the one thing the water lands in.',
   'I’ve got a whole page of arrows and nowhere for them to end.',{seat:[-76.54,57.34,0,.52]}]
 ]}
};
