// North Gate courtyard. The existing pilot fits the envelope and owns the
// grade, threshold, door sweep and unload. No classroom or rear-door access.
export function northGatePress({slab,panel=slab,half,depth,ceiling,thing}){
  const seats=[], cedar='#895438',ink='#303f42',paper='#f5e7cc',brass='#cf994c';
  const back=-depth, mid=back/2, cut=-Math.min(3.6,depth*.44);
  // UC Berkeley ODAC, South Entrance photo (undated, reviewed 2026):
  // https://odac.berkeley.edu/navigating-cal/buildings/north-gate-hall
  // Timber surround: confidence 2. Return profile, bench and layout: 1
  // (estimates). Local metres from the pilot sill, inward -X, floor Y=0.
  // Stay on the solid cheeks between the 1.20 jamb and 1.55 pane limit.
  const oak='#ab7854', shadow='#51392e';
  for(const side of [-1,1]){
    const jamb=side*1.32;
    slab(shadow,-.233,1.38,jamb,.046,2.76,.24);
    slab(oak,-.271,1.38,jamb,.03,2.76,.166);
    slab(cedar,-.30,.19,jamb,.028,.38,.19);
    slab(oak,-.30,2.63,jamb,.028,.12,.21);
  }
  const edge=-half+1.92;
  // Recessed print gallery beyond the entry bay. Preserve the central aisle.
  for(const side of [-1,1]){
    const reveal=side<0?Math.min(1.43,-edge-.055):1.43;
    const span=half-reveal, v=side*(half-span/2);
    slab(cedar,cut,ceiling/2,v,.19,ceiling,span);
    thing(cut,v,.19,span,ceiling,true);
    slab(ink,cut,ceiling-.12,side*reveal/2,.21,.24,reveal);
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
  // One uninterrupted inward-facing seat. Keep the posts behind the
  // slats and inside the furniture footprint, clear of the wall rail.
  for(const end of [-1,1]){
    const x=u+end*(length/2-.16);
    slab(ink,x,.19,v,.11,.38,.46);
    slab(shadow,x,.47,v+.285,.081,.94,.076);
  }
  slab(shadow,u,.245,v,length-.34,.09,.085);
  for(let row=0;row<3;row++)
    slab(row===2?oak:cedar,u,.595+row*.142,v+.226,length,.114,.042);
  thing(u,v,length,.51,.46);
  thing(u,v+.274,length,.098,.94);
  seats.push({x:u,y:0,z:v,yaw:Math.PI,width:length,height:.46});
  // Provisional single-user washroom, NOT a surveyed location. ODAC lists
  // one floor but supplies no plan. Confidence 1, 2026 artist estimate.
  // Fit inside the existing left bay. Use the same wall segments for solids.
  const entry=back+1.9, clear=1.18;
  const tile='#d2d9cc', porcelain='#f3f2e8', steel='#81908d';
  function partition(x,z,w,d){
    slab(tile,x,ceiling/2,z,w,ceiling,d);
    thing(x,z,w,d,ceiling,true);
  }
  const end=cut-.095, start=entry-clear/2, stop=entry+clear/2;
  partition((back+start)/2,edge,start-back,.11);
  partition((stop+end)/2,edge,end-stop,.11);
  const head=Math.min(2.16,ceiling-.12);
  slab(cedar,entry,(ceiling+head)/2,edge,clear,ceiling-head,.11);
  for(const x of [start-.04,stop+.04])
    slab(oak,x,head/2,edge,.08,head,.14);
  // Cistern, pedestal and open rim, backed by the existing rear wall.
  const pan=-half+.51, sink=edge-.47;
  slab(porcelain,back+.14,.51,pan,.23,.79,.43);
  slab(porcelain,back+.44,.2,pan,.42,.4,.30);
  slab(steel,back+.44,.402,pan,.4,.01,.28);
  for(const side of [-1,1]){
    slab(porcelain,back+.47,.43,pan+side*.17,.46,.06,.07);
    slab(porcelain,back+.47+side*.195,.43,pan,.07,.06,.27);
  }
  thing(back+.35,pan,.70,.43,.90);
  // Wall-hung basin, tap, framed mirror.
  slab(porcelain,back+.265,.775,sink,.48,.13,.59);
  slab(steel,back+.31,.842,sink,.30,.008,.43);
  slab(steel,back+.10,.922,sink,.04,.164,.04);
  slab(steel,back+.17,.988,sink,.10,.032,.04);
  slab(oak,back+.04,1.46,sink,.08,.76,.63);
  slab('#a7bebe',back+.091,1.46,sink,.022,.68,.55);
  thing(back+.26,sink,.52,.63,1.84);
  panel(paper,back+.87,ceiling-.19,edge-.96,.54,.06,.64);
  // Keep the broadsheets and their collision outside the washroom.
  const first=edge+.055< -1.55?-1:0;
  for(let i=first;i<=1;i++){
    const z=i*1.04;
    slab(cedar,back+.05,1.57,z,.1,1.56,.99);
    slab(paper,back+.11,1.57,z,.026,1.4,.87);
    slab(ink,back+.13,2.12,z,.015,.1,.72);
    slab(i===0?brass:ink,back+.13,1.82,z+i*.12,.015,.36,.48);
    for(let col=-1;col<=1;col++)for(let line=0;line<8;line++)
      slab(ink,back+.13,1.52-line*.078,z+col*.247,.012,.021,line===7?.13:.21);
  }
  thing(back+.07,(first+1)*.52,.14,1.02+(1-first)*1.04,2.36,true);
  return seats;
}
