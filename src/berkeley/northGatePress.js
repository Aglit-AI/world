// North Gate courtyard. The existing pilot fits the envelope and owns the
// grade, threshold, door sweep and unload. No classroom or rear-door access.
export function northGatePress({slab,panel=slab,half,depth,ceiling,thing}){
  const seats=[], cedar='#895438',ink='#303f42',paper='#f5e7cc',brass='#cf994c';
  const back=-depth, mid=back/2, cut=-Math.min(3.6,depth*.44);
  // Recessed print gallery beyond the entry bay. Preserve the central aisle.
  for(const side of [-1,1]){
    const span=half-1.43, v=side*(half-span/2);
    slab(cedar,cut,ceiling/2,v,.19,ceiling,span);
    thing(cut,v,.19,span,ceiling,true);
    slab(ink,cut,ceiling-.12,side*.715,.21,.24,1.43);
    for(let u=-.55;u>back+.3;u-=1.12){
      slab(cedar,u,ceiling-.075,side*half/2,.095,.15,half);
      slab(brass,u,.64,side*(half-.055),.055,1.26,.06);
    }
    slab(cedar,mid,.65,side*(half-.04),depth,.065,.08);
    panel(paper,mid,ceiling-.11,side*.93,depth-.6,.05,.15);
  }
  // Wooden reading bench and a wall of broadsheet layouts. No copied text.
  const u=(back+cut)/2, v=half-.41, length=Math.min(2.6,cut-back-.8);
  for(let i=-2;i<=2;i++)slab(cedar,u,.42,v+i*.103,length,.08,.094);
  for(const s of [-1,1])slab(ink,u+s*(length/2-.16),.19,v,.11,.38,.46);
  thing(u,v,length,.51,.46);
  seats.push({x:u,y:0,z:v,yaw:Math.PI,width:length,height:.46});
  for(let i=-1;i<=1;i++){
    const z=i*1.04;
    slab(cedar,back+.05,1.57,z,.1,1.56,.99);
    slab(paper,back+.11,1.57,z,.026,1.4,.87);
    slab(ink,back+.13,2.12,z,.015,.1,.72);
    slab(i===0?brass:ink,back+.13,1.82,z+i*.12,.015,.36,.48);
    for(let col=-1;col<=1;col++)for(let line=0;line<8;line++)
      slab(ink,back+.13,1.52-line*.078,z+col*.247,.012,.021,line===7?.13:.21);
  }
  thing(back+.07,0,.14,3.1,2.36,true);
  return seats;
}
