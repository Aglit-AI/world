// Sol, Kiyoshi Takahashi. OSM artwork 5604929855 on pedestrian way 1302366205.
// The two cut spheres are already built by magueyModels. Google Open Buildings
// also traced them as houses in the Overture z14 layer:
// 94d37efc-127f-4994-ac93-0bde92dc89c9 and e0f44139-756a-4ff8-a9f0-d48ae656ee55.
// Match only their vertex means (footprints.js) during late outline fill.
export function apply(data,frame,key,i,j){
  if(i!==3678||j!==7296)return
  const scale=frame.span/4096
  const x=(i-frame.ox)*frame.span,z=(j-frame.oz)*frame.span
  const west=x+32.5*scale,westZ=z+1666.25*scale
  const east=x+46.25*scale,eastZ=z+1665*scale
  const masks=data.artFootprints??=[]
  masks.push((a,b)=>
    (Math.abs(a-west)<.01&&Math.abs(b-westZ)<.01)||
    (Math.abs(a-east)<.01&&Math.abs(b-eastZ)<.01))
}
