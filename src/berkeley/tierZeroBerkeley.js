// Public arrival points only. Preserve private evidence in the shared review folder.
// Arrive on the public side of each door. resume preserves the approach
// and heading in mapTravel, which still checks the outdoor collision grid.
// Doe shares its entrance and plan with the underground Stacks.
export const places=[
  {buildingId:'cal-vlsb-north',name:'VLSB · Wallace Atrium & Koshland Bioscience Library',
   loc:[37.87189030,-122.26230110],yaw:.298,floorMapId:'wallace-atrium',status:'draft',tier:0,
   resume:true,view:{gallery:'wallace-atrium'}},
  {buildingId:'cal-hmmb-south',name:'Hearst Memorial Mining Building · Moore Lobby',
   loc:[37.87407332,-122.25713017],yaw:-2.81612,floorMapId:'moore',status:'draft',tier:0,
   resume:true,view:{gallery:'moore'}},
  {buildingId:'cal-doe-main',name:'Doe Memorial Library · Main Stacks',
   loc:[37.87263239,-122.25966378],yaw:.28425670,floorMapId:'cal-doe-main',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-122',name:'UC Berkeley · Wheeler Hall · Wheeler 150',
   loc:[37.87099095,-122.25903858],yaw:-2.86253628,floorMapId:'campus-slot-122',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-29',name:'UC Berkeley · Moffitt Library · Free Speech Movement Café',
   loc:[37.87225414,-122.26093383],yaw:-2.87505184,floorMapId:'campus-slot-29',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-22',name:'UC Berkeley · Bancroft Library · Koret Lobby',
   loc:[37.87232728,-122.25856934],yaw:-1.28055397,floorMapId:'campus-slot-22',status:'draft',tier:0,resume:true},
  {buildingId:'campus-slot-11',name:'UC Berkeley · C. V. Starr East Asian Library',
   loc:[37.87359498,-122.25988830],yaw:-1.28641155,floorMapId:'campus-slot-11',status:'draft',tier:0,resume:true}
];
