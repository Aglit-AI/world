// Door-local metres. The stock room and its facade share a sill and rise.
// Unsupported storeys retain their original exterior-only treatment.
export function roomPitch(floor,eave,levels){
  const pitch=Math.min(6,(eave-floor-.12)/levels);
  if(Number.isFinite(floor+eave)&&Number.isInteger(levels)&&levels>0&&levels<=200&&pitch>=2.95)return pitch;
}

// Keep only panes in the plane of the actual frontage. Return local
// rectangles, not references to the building, mesh or district batch.
export function frontWindows(door,openings){
  const nx=Math.sin(door.normal),nz=Math.cos(door.normal),holes=[];
  for(const p of openings){
    if(!(p.w>0&&p.hi>p.lo&&nx*p.nx+nz*p.nz>.9999))continue;
    const dx=p.x-door.x,dz=p.z-door.z;
    if(Math.abs(nx*dx+nz*dz)>.08)continue;
    const x=nx*dz-nz*dx;
    if(Math.abs(x)>14+p.w/2)continue;
    holes.push({l:x-p.w/2,r:x+p.w/2,lo:p.lo-door.stockSill,hi:p.hi-door.stockSill});
  }
  // strips consumes apertures in ascending sill order.
  return holes.sort((a,b)=>a.lo-b.lo);
}
