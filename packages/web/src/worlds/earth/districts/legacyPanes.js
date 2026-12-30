import {strips} from '../../../buildings/architecture/glassOpenings.js';

// Resolve only panes explicitly tagged by an elevation, against that same
// building's parallel wall. Keep detached artwork and other batches intact.
export function openPanes(batch,start,trimStart,boxStart,walls,glaze){
  const rows=batch.panes;
  if(!walls.length||rows.length===start)return;
  const faces=walls.map(([a,b,low])=>{
    const dx=b[0]-a[0],dz=b[2]-a[2],length=Math.hypot(dx,dz);
    return {x:a[0],z:a[2],nx:dz/length,nz:-dx/length,length,low,high:Math.max(a[1],b[1])};
  });
  const cuts=[];
  let write=start;
  for(let j=start;j<rows.length;j++){
    const row=rows[j],[x,y,z,w,h,d,yaw]=row;
    const sx=Math.sin(yaw),cz=Math.cos(yaw);
    let face,offset=1.55;
    if(w>.08&&h>.08&&d>0&&d<=.25)for(const f of faces){
      if(!(f.length>.01)||y+h/2>f.high+.05||y-h/2<f.low||
         Math.abs(sx*f.nx+cz*f.nz)<.9999)continue;
      const dx=x-f.x,dz=z-f.z,t=dz*f.nx-dx*f.nz;
      if(t<-.01||t>f.length+.01)continue;
      const gap=dx*f.nx+dz*f.nz;
      if(Math.abs(gap)<Math.abs(offset)){face=f;offset=gap}
    }
    if(!face){rows[write++]=row;continue}
    const {nx,nz}=face;
    glaze(x-offset*nx,y,z-offset*nz,nx,nz,w,h,offset+Math.sign(offset)*d/2);
    cuts.push({x,z,nx,nz,w,h,lo:y-h/2,hi:y+h/2,offset});
  }
  rows.length=write;
  if(!cuts.length)return;
  cuts.sort((a,b)=>a.lo-b.lo);
  // A frame or door leaf was often a solid rectangle under the pane.
  // Retain its border, as well as all narrow mullions, rails and handles.
  function hollow(parts,first){
    const end=parts.length;
    for(let i=first;i<end;i++){
      const [x,y,z,w,h,d,yaw,color]=parts[i];
      if(d>.75||w<.32||h<.32)continue;
      const nx=Math.sin(yaw),nz=Math.cos(yaw),holes=[];
      for(const p of cuts){
        if(p.lo>=y+h/2)break;
        if(p.hi<=y-h/2||p.w>w+.02||p.h>h+.02||Math.abs(nx*p.nx+nz*p.nz)<.9999)continue;
        const dx=p.x-x,dz=p.z-z,t=dx*nz-dz*nx;
        if(Math.abs(t)+p.w/2>w/2+.02||Math.abs((p.lo+p.hi)/2-y)+p.h/2>h/2+.02)continue;
        const gap=(dx*p.nx+dz*p.nz)*Math.sign(p.offset);
        if(gap<-.012||gap>Math.abs(p.offset)+.04)continue;
        holes.push({l:t-p.w/2,r:t+p.w/2,lo:p.lo,hi:p.hi});
      }
      if(!holes.length)continue;
      parts[i]=null;
      strips(-w/2,w/2,y-h/2,y+h/2,holes,(l,r,lo,hi)=>{
        const t=(l+r)/2;
        parts.push([x+nz*t,(lo+hi)/2,z-nx*t,r-l,hi-lo,d,yaw,color]);
      });
    }
    let n=first;
    for(let j=first;j<parts.length;j++)if(parts[j])parts[n++]=parts[j];
    parts.length=n;
  }
  hollow(batch.trim,trimStart);
  hollow(batch.boxes,boxStart);
}

// Only consume explicit pane boxes from this building's part of the batch.
// Keep authored apertures authoritative. The room builder still checks floor,
// ceiling, wall width, and available space before opening either skin.
export function registerPanes(host,rows,start,ground){
  if(rows.length===start||host.part||host.lift)return;
  for(const door of host.doors){
    if(door.id||door.gallery||door.stairs||door.streetPanes||!Number.isFinite(door.normal))continue;
    const nx=Math.sin(door.normal),nz=Math.cos(door.normal);
    const floor=door.havilandSill??door.chemSill??door.y??ground(door.x,door.z);
    if(!Number.isFinite(floor))continue;
    const candidates=[];
    for(let i=start;i<rows.length;i++){
      const [x,y,z,width,height,depth,yaw]=rows[i];
      if(!Number.isFinite(width+height+depth+yaw+y)||width<.45||height<.52||depth<=0||depth>.2||Math.abs(Math.cos(yaw-door.normal))<.9999)continue;
      const lo=y-height/2,hi=y+height/2;
      if(lo<floor-.1||lo>floor+3||hi<floor+.72||hi>floor+5.1)continue;
      const dx=x-door.x,dz=z-door.z,v=dz*nx-dx*nz;
      const face=dx*nx+dz*nz+depth/2;
      if(!(face>.01&&face<.82&&Math.abs(v)+width/2<14))continue;
      if(Math.abs(v)+width/2<=1.22&&lo<floor+1.9&&hi>floor+1.38){
        if(width>=.55)door.glazedEntry??=true;
        continue;
      }
      if(Math.abs(v)-width/2<1.35)continue;
      const eye=floor+1.55;
      candidates.push({v,width,lo,hi,face,id:'legacy-'+(i-start),
        priority:Math.max(0,lo-eye,eye-hi)*20+Math.abs(v)});
    }
    // One opening per horizontal span. Prefer eye-level glazing to a
    // transom even when the artist drew the transom first.
    const panes=[];
    for(const q of candidates.sort((a,b)=>a.priority-b.priority)){
      if(panes.some(p=>Math.abs(p.v-q.v)<(p.width+q.width)/2+.02))continue;
      panes.push(q);
      if(panes.length===12)break;
    }
    if(panes.length)door.streetPanes=panes;
  }
}
