// Selected centerlines only. Derived database © OpenStreetMap contributors,
// ODbL 1.0 https://opendatacommons.org/licenses/odbl/1-0/
// Source https://www.openstreetmap.org/way/765677509 and ways below.
// Station levels corroborated by https://511.org/media/423/show
// Street normalized to 0. Floor offsets in metres are gameplay estimates.
// No inferred walls, platform extent, access hours or fare permissions.
export const downtownBerkeley={
  id:'downtown-berkeley-bart',name:'Downtown Berkeley BART',
  attribution:'© OpenStreetMap contributors https://www.openstreetmap.org/copyright',
  levels:{
    0:{name:'Street',offset:0},
    '-1':{name:'Concourse',offset:-4},
    '-2':{name:'Platform',offset:-8}
  },
  nodes:{
    B1:[37.870985,-122.268377,0,'entrance'],
    bend:[37.8708812,-122.2683653,null],
    north:[37.87081,-122.2683573,-1],
    corner:[37.8707525,-122.2683311,-1],
    west:[37.8707552,-122.2682952,-1],
    junction:[37.8706595,-122.2682827,-1],
    gate:[37.8706618,-122.2682516,-1,'turnstile'],
    paid:[37.8706643,-122.2682187,-1],
    stairs:[37.870686,-122.2682212,-1],
    platform:[37.8707572,-122.2682301,-2],
    lift:[37.8704794,-122.2682592,-1],
    crossing:[37.8703705,-122.2682449,-1],
    east:[37.8703805,-122.2681189,-1],
    plaza:[37.8701518,-122.2680912,-1],
    turn:[37.8701583,-122.2680001,-1],
    hall:[37.8701112,-122.2679947,-1],
    south:[37.8701099,-122.2680096,-1],
    B3:[37.8700941,-122.2682449,0,'entrance']
  },
  ways:[
    [765677509,'steps','B1','bend','north'],
    [765677514,'corridor','west','corner','north'],
    [765677534,'corridor','west','junction','lift','crossing'],
    [765677527,'corridor','junction','gate','paid','stairs'],
    [765677506,'steps','stairs','platform'],
    [765677532,'corridor','east','crossing'],
    [765677538,'corridor','east','plaza'],
    [765677536,'corridor','plaza','turn','hall'],
    [765677504,'corridor','hall','south'],
    [765677498,'steps','B3','south']
  ]
};
