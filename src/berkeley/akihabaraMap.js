// Outdoor wayfinding for the eight surveyed streetPilot frontages.
// OSM way IDs from the matched sites, never inferred from a POI or a
// nearby building. These are labels for the modeled exteriors only.
const labels=new Map([
  [47072151,'Sumitomo'],[80511955,'Shimura Musen'],
  [89181577,'Kitabayashi'],[1481439623,'Tsukumo Reuse'],
  [89181572,'Yoshinoya'],[89181597,'Daikokuya'],
  [89181593,'Mitsuwa'],[89181596,'Kogure']
]);

// Collect on the existing street cache rebuild. Retain no house or tile.
export function akihabaraLabel(b){
  const way=b.campusArt?.site?.way,name=labels.get(way);
  if(!name||!b.anchor||!b.rim?.[0]?.length)return;
  return {way,name,x:b.x,z:b.z};
}

export function drawAkihabara(ctx,places,x,z,yaw,ppm,size){
  if(!places?.length)return;
  const c=Math.cos(yaw),s=Math.sin(yaw),radius=size/2-5;
  ctx.save();
  ctx.translate(x,z);
  ctx.rotate(-yaw);
  ctx.scale(1/ppm,1/ppm);
  ctx.textAlign='center';
  ctx.textBaseline='middle';
  ctx.font='bold 10px system-ui';
  ctx.lineJoin='round';
  ctx.strokeStyle='#462f3b';
  ctx.lineWidth=3;
  ctx.fillStyle='#fff4ce';
  // Keep the player clear and all four corners inside the round crop.
  // Stable order avoids exchanging adjacent names on slight turns.
  const drawn=[];
  for(const p of places){
    const dx=(p.x-x)*ppm,dz=(p.z-z)*ppm;
    const u=c*dx-s*dz,v=s*dx+c*dz;
    if(Math.abs(u)>radius||Math.abs(v)>radius)continue;
    const half=ctx.measureText(p.name).width/2+3;
    if((Math.abs(u)+half)**2+(Math.abs(v)+8)**2>radius**2)continue;
    if(Math.abs(v)<20&&Math.abs(u)<half+12)continue;
    if(drawn.some(q=>Math.abs(q.v-v)<16&&Math.abs(q.u-u)<half+q.half))continue;
    ctx.strokeText(p.name,u,v);
    ctx.fillText(p.name,u,v);
    drawn.push({u,v,half});
    if(drawn.length===3)break;
  }
  ctx.restore();
}
