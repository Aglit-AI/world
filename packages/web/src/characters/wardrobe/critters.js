// Quest, cosmetic id, labels, plush shell, ear/face design.
export const critters=[
 ['campfire_chef','chickenHat','Chicken hat','Gorro de gallina','#fff4d3','comb'],
 ['puma_rhythm','frogHat','Frog hat','Gorro de rana','#78d849','frog'],
 ['northstar_run','penguinHat','Penguin hat','Gorro de pingüino','#273458','bird'],
 ['ruby_run','bunnyHat','Snow bunny','Conejo de nieve','#ffe8ee','long'],
 ['glade_roundnet','beeHat','Bumblebee','Abejorro','#ffbe29','bee'],
 ['big_c','bearHat','Honey bear','Oso de miel','#b86838','round'],
 ['tower_watch','owlHat','Bell owl','Búho de la torre','#8b62ac','owl'],
 ['puma_bird','macawHat','Scarlet macaw','Guacamayo rojo','#ed4646','bird'],
 ['pip_pal','puppyHat','Puppy hat','Gorro de cachorro','#ffbf73','flop'],
 ['kite_weaver','foxHat','Sky fox','Zorro del cielo','#ff722a','point'],
 ['river_stars','axolotlHat','Star axolotl','Ajolote estelar','#ffa6c6','gills'],
 ['trail_race','pandaHat','Racing panda','Panda veloz','#fff8ea','round'],
];
// Ellipsoids in millimetres relative to the hat base. Shared by the avatar and the illustrated prize cards.
export function plush([,id,,,fur,kind],draw,band='#51cec6'){
 const dark='#282039',milk='#fff7e3',pink='#ff7996',beak='#ff981f',frog=kind==='frog';
 const bird=['bird','comb','owl'].includes(kind),panda=id==='pandaHat';
 draw(fur,0,14,0,118,80,121);
 draw(band,0,-9,0,122,13,124);
 for(const s of [-1,1]){
   const add=(color,x,y,z,w,h,d,tilt=0)=>draw(color,s*x,y,z,w,h,d,s*tilt);
   if(frog)add(fur,55,78,41,36,36,34);
   if(kind==='round')add(panda?dark:fur,81,73,0,37,36,22);
   if(kind==='long'||kind==='flop'){
     const up=kind==='long';
     add(up?fur:'#91452e',up?56:109,up?119:21,0,28,74,24,up?-.22:.25);
     if(up)add(pink,56,120,17,13,55,10,-.22);
   }
   if(kind==='bee'){add(dark,46,96,0,5,26,5,-.35);add(dark,54,121,0,12,12,12)}
   if(kind==='point'||kind==='owl')add(fur,74,73,0,24,52,23,-.49);
   if(kind==='gills')for(let j=-1;j<=1;j++)add('#e83873',124,32+j*31,0,36,12,12,j*.61);
   if(kind==='bird'||kind==='owl'||panda)add(panda?dark:milk,42,38,100,37,34,14);
   const x=frog?55:43,y=frog?84:39,z=frog?74:114;
   add(panda?milk:dark,x,y,z,10,13,7);
   if(!panda)add(milk,x-2,y+4,z+6,3,3,2);
   if(!panda)add(pink,68,21,99,12,6,5);
 }
 if(kind==='comb')for(let j=-1;j<=1;j++)draw('#ef3439',j*22,97-7*Math.abs(j),0,16,27,16,-j*.47);
 if(bird)draw(beak,0,25,122,23,13,23);
 else if(frog||kind==='bee'||kind==='gills')draw(dark,0,24,121,17,3,4);
 else {draw(milk,0,21,119,30,18,12);draw(dark,0,27,131,12,7,6)}
}
