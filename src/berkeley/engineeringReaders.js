// Fictional students, 2026-12-28. Coordinates and +Z yaw in mapAt plan metres.
// Host integration: Evans Hall · 5-west, Cory Hall and McLaughlin Hall · east
// use group.localToWorld(-z,floor.y,x), yaw += group.rotation.y - PI/2.
// Evans and Cory supply floor.furniture, no site.obstacles. McLaughlin has
// site.obstacles but no entrance tag. Soda is reviewed scenery, not a room
// group. Use its planAngle and live surface (L3 slopes above floor.y).
// Evans reception uses a standing desk anchor. Use the shared yield-on-approach seat routine.
export const engineeringReaders={
  // evansHall.js West lobby. Straight transfer off the oak bench toward the
  // aisle. Anchor clears its edge by 1 m. 450 is historical.
  // https://computing.stat.berkeley.edu/getting-started/history/
  'campus-slot-5':{G:[
    ['Sadaf','Statistics · Computing history',1.98,3,-2.44,'F','#246572',
     'I’m drawing a family tree for my laptop. I’ve hit a snag with Room 450.',
     'Ken Thompson debugged Unix here on a PDP-11/45. The machine room had a sunken floor. How do you draw a computer with a basement?',
     'My laptop’s family tree is turning into a floor plan.',{activity:'browse',seat:[3.29,3,-Math.PI/2,.47]}]
  ],'6':[
    ['Zareen','Economics · Study break',-5.54,1.45,Math.PI/2,'F','#545d82',
     'I’m making flash cards in the Peixotto Room.',
     'I write down a graph and leave the axes blank. If I can label both from memory, I keep the card.',
     'My stack is getting smaller.',{activity:'browse',seat:[-5.538,3.402,Math.PI/2,.46]}]
  ],'7':[
    ['Pavlo','Math · Office hours',19.993,3.12,-Math.PI/2,'M','#865046',
     'My first week here I kept missing 727.',
     'I was counting windows from the wrong end of the hall. Now I follow the odd numbers north.',
     'Last one in this row.',{activity:'browse',seat:[19.993,1.954,-Math.PI/2,.465]}]
  ],'8':[
    ['Eluned','Math · Reading group',-1.769,34.18,-Math.PI/2,'F','#207361',
     'Could you settle a bet? Which side of the hall is 838 on?',
     'We’re on the east windows. Go around to the south elevators and turn into the middle hallway. Look on the west side.',
     'I drew arrows on my notes.',{activity:'browse',seat:[-1.769,35.356,-Math.PI/2,.465]}]
  ],'9':[
    ['Kesavan','Math · MUSA lounge',11.02,12.65,Math.PI,'M','#38668a',
     'I’m looking for a book I borrowed from MUSA last term.',
     'The lending shelf here in 938 got me through my first proofs class. I remember the cover better than the title.',
     'Blue spine. Maybe green.','browse'],
    ['Yuliana','Math · Reception',-7.30,25.50,Math.PI,'F','#82554c',
     'Looking for a seminar? Check the last two digits.',
     'For 959 and 961, take the east hallway. The two rooms are right next to each other, facing the windows.',
     'The counter here is 970.','desk']
  ],'10':[
    ['Anselmo','Statistics · Seminar',-14,1.48,Math.PI,'M','#386356',
     'I’m early for the seminar in the Jerzy Neyman room.',
     'Everyone else is still next door in 1015. I wanted a minute by the window before we start.',
     'You found 1011.','observe']
  ]},
  // coryHall.js SW1. Sketch the gold traces between benches (7.32..12.68).
  // Keep the whole east stair partition and both landing turns clear.
  // https://eecs.berkeley.edu/people/staff/awards-2/zeilinger/
  // https://bwrcs.eecs.berkeley.edu/Classes/IcBook/SPICE/
  'campus-slot-1':{
    '1':[
      ['Zubin','Electrical engineering · Circuit design',-4.12,9.46,-1.52,'M','#854731',
       'I’m turning those gold lines into a circuit for SPICE. It’s a simulator that started here at Berkeley.',
       'Look where each line ends. I can put in all the resistors I want, but I still need a way back to the battery.',
       'I’ve drawn seven ways out. Count the ways back.','observe']
    ],
    '2':[
      ['Petra','Mechanical engineering · Design history',-3.25,14,1.04,'F','#4d5685',
       'My design assignment is to add a floor while people keep working underneath it.',
       'Wil Zeilinger became Cory’s first department engineer in 1974. One of his jobs was extending a mezzanine over a research lab. I’d love to see his drawings.',
       'I’ve drawn the extra floor. Now I’m trying to get the beams in.',{activity:'browse',seat:[-4.84,14,Math.PI/2,.52]}]
    ]
  },
  // reviewed/campus.js and reviewed/sodaArrival.js. L3 u=-18.18+t,
  // t=6.32, a=+1.01. Abacus at t=7.74, cabinet on opposite side.
  // L4 u=18.30-t, t=6.1. Both beyond the door arc. No lab access.
  // https://dac.berkeley.edu/node/2013
  // https://people.eecs.berkeley.edu/~sequin/soda/f3.flpl.gif
  'cal-soda':{
    '3':[
      ['Minh','Computer science · Tutoring',-11.86,-5.99,2.12,'G','#367263',
       'My tutee asked what happens when you run out of fingers. So we came to the giant abacus.',
       'Try adding one to ninety-nine. Watch how much work that little one makes for the next two columns.',
       'Ready for the version with nine hundred and ninety-nine?','observe']
    ],
    '4':[
      ['Femi','Computer science · Peer orientation',12.2,-8.06,.98,'M','#52568e',
       'I’m testing the directions for our tour. Which floor did you think you were on?',
       'Le Roy brings you in on four. The plaza brings you in on three. I’ve crossed out “meet on the ground floor” in red.',
       'The new invitation says “Le Roy, fourth floor.” I’m keeping the red pen handy.','browse']
    ]
  },
  // mclaughlinLobby.js only models the east entry. West of the sill,
  // 0.93 m from side wall. No implied connection to 412 or O’Brien.
  // https://its.berkeley.edu/library
  // https://dac.berkeley.edu/wayfinding/campus-buildings/mclaughlin-hall
  'campus-slot-55':{east:[
    ['Lorena','Transportation planning · Wayfinding',-1.62,3.84,2.47,'F','#873e57',
     'I’m timing the walk to the transportation library. I stopped the clock at the wrong door.',
     'The library’s in 412. For the accessible entrance you go through the O’Brien breezeway onto level two. My first map just had a dot on the building.',
     'I’ve replaced the dot with an arrow. Want to check my directions?','observe']
  ]}
};
