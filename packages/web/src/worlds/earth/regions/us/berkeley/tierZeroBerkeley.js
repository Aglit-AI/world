// Public arrival points only. Preserve private evidence in the shared review folder.
// Arrive on the public side of each door. resume preserves the approach
// and heading in mapTravel, which still checks the outdoor collision grid.
// Doe shares its entrance and plan with the underground Stacks.
export const places=[
  {buildingId:'mlk-lobby',searchTerms:"Martin Luther King speech discurso",name:'MLK Student Union · Upper Sproul',
   loc:[37.86908059,-122.25930544],yaw:-1.41579633,floorMapId:'mlk-lobby',status:'draft',tier:0,resume:true},
  {buildingId:'cal-vlsb-north',name:'VLSB · Wallace Atrium & Koshland Bioscience Library',
   loc:[37.87189030,-122.26230110],yaw:.298,floorMapId:'wallace-atrium',status:'draft',tier:0,
   resume:true,view:{gallery:'wallace-atrium'}},
  {buildingId:'cal-hmmb-south',searchTerms:"mine shaft pozo mina",name:'Hearst Memorial Mining Building · Moore Lobby',
   loc:[37.87407332,-122.25713017],yaw:-2.81612,floorMapId:'moore',status:'draft',tier:0,
   resume:true,view:{gallery:'moore'}},
  {buildingId:'cal-doe-main',name:'Doe Memorial Library · Main Stacks',
   loc:[37.87263239,-122.25966378],yaw:.28425670,floorMapId:'cal-doe-main',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-122',searchTerms:"Wheeler Auditorium fire incendio 1969",name:'UC Berkeley · Wheeler Hall · Wheeler 150',
   loc:[37.87099095,-122.25903858],yaw:-2.86253628,floorMapId:'campus-slot-122',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-29',searchTerms:"Mario Savio police car protesta FSM",name:'UC Berkeley · Moffitt Library · Free Speech Movement Café',
   loc:[37.87225414,-122.26093383],yaw:-2.87505184,floorMapId:'campus-slot-29',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-22',searchTerms:"Mark Twain at Play Rotunda Gallery",name:'UC Berkeley · Bancroft Library · Koret Lobby',
   loc:[37.87232728,-122.25856934],yaw:-1.28055397,floorMapId:'campus-slot-22',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-5',searchTerms:"campus computing informática",name:'UC Berkeley · Evans Hall · West Entrance',
   loc:[37.87354673,-122.25814363],yaw:2.02009524,floorMapId:'campus-slot-5',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-56',searchTerms:"Wiechert seismometer sismómetro péndulo",name:'UC Berkeley · McCone Hall · South Entrance',
   loc:[37.87374770,-122.25958178],yaw:-2.85150572,floorMapId:'campus-slot-56-south',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-57',searchTerms:"radio laboratories laboratorios",name:'UC Berkeley · Hesse Hall · North Entrance',
   loc:[37.87448580,-122.25944651],yaw:0.28854598,floorMapId:'campus-slot-57',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-11',searchTerms:"bronze screens China bronce",name:'UC Berkeley · C. V. Starr East Asian Library',
   loc:[37.87339669,-122.25990884],yaw:-3.06,floorMapId:'campus-slot-11',status:'draft',tier:0,resume:true}
];
