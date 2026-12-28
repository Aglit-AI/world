// Shared north elevation, in metres from the midpoint of the Glade door.
// Room ownership follows the Doe floor plans. Sill and width are estimates.
// https://www.lib.berkeley.edu/sites/default/files/doe-floorplan-allfloors.pdf
// https://noehill.com/alameda/nat1982004639.asp
export const doeScale=.96;
export const gladeBays=[-1,1].flatMap(side=>Array.from({length:5},(_,i)=>({
  id:(side<0?'morrison':'study')+'-'+i,
  room:side<0?'Morrison Library':'Room 190 · Study Space',
  x:side*(7.5+5*i),width:2.8,sill:1.15,head:4.65,side
})));
