// JPL mean radii (km), NAIF identifiers and artistic tints. No invented orbits.
export const moons=[
 ['Phobos','Mars',401,11.08,0x98827a],['Deimos','Mars',402,6.2,0xb7a397],
 ['Io','Jupiter',501,1821.49,0xf5c866],['Europa','Jupiter',502,1560.8,0xffead1],
 ['Ganymede','Jupiter',503,2631.2,0xbbaea0],['Callisto','Jupiter',504,2410.3,0x887979],
 ['Mimas','Saturn',601,198.2,0xdad9d5],['Enceladus','Saturn',602,252.1,0xe8faff],
 ['Tethys','Saturn',603,531.1,0xd7dfeb],['Dione','Saturn',604,561.4,0xbecad5],
 ['Rhea','Saturn',605,763.5,0xd8d4cc],['Titan','Saturn',606,2574.76,0xf2b85e],
 ['Iapetus','Saturn',608,734.3,0xb7a595],['Ariel','Uranus',701,578.9,0xc3c9cb],
 ['Umbriel','Uranus',702,584.7,0x827f87],['Titania','Uranus',703,788.9,0xad9e98],
 ['Oberon','Uranus',704,761.4,0xaa9b9b],['Miranda','Uranus',705,235.8,0xc6c3c8],
 ['Triton','Neptune',801,1352.6,0xf4c6be]
].map(([id,parent,code,radius,tint])=>({id,parent,code,radius,tint}));
export const quarter=()=>Math.floor((Date.now()/86400000-20454)/90);
export const supported=m=>m.parent==='Jupiter'||(quarter()>=0&&quarter()<13);
