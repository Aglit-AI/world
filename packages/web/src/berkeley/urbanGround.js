// Only for the global surface DEM. A neighbourhood building-height estimate
// is evidence of development, never a height to subtract from the ground.
// Look for a raised return surrounded by lower land on multiple sides.
export function urbanGround(raw,i,j,grid,survey){
  if(!grid)return;
  const rad=Math.PI/180,lat=y=>Math.atan(Math.sinh(Math.PI*(1-(j+y/256)/8192)))/rad;
  const metres=40075016.686*Math.cos(lat(128)*rad)/(16384*256);
  if(metres<3)return;
  // Keep the second lowest land sample per 4x4 block. An isolated pit
  // cannot pull down the street. Exclude mixed water and shoreline blocks.
  let pronounced=0;
  const low=new Float32Array(4096),base=new Float32Array(4096),weight=new Float32Array(4096);
  for(let y=0;y<64;y++)for(let x=0;x<64;x++){
    let a=Infinity,b=Infinity;
    for(let v=0;v<4;v++)for(let k=y*1024+x*4+v*256,end=k+4;k<end;k++){
      const h=raw[k];
      if(h<a){b=a;a=h}else if(h<b)b=h;
    }
    low[y*64+x]=a<=-96?NaN:b;
  }
  // Four overlapping sectors extend about 130 m from each anchor.
  // Require similar low points around the anchor, rejecting sustained
  // grades and ridges with a high side. Fade before tile boundaries.
  const radius=Math.round(130/(4*metres));
  for(let y=radius;y<64-radius;y++){
    const north=lat(4*y+2);
    for(let x=radius;x<64-radius;x++){
      const p=y*64+x,height=grid(north,(i+(4*x+2)/256)*360/16384-180);
      if(height<5)continue;
      let min=Infinity,max=-Infinity,total=0;
      for(let dir=0;dir<4;dir++){
        const dx=dir&1?1:-1,dy=dir&2?64:-64;
        let a=Infinity,b=Infinity;
        for(let v=1;v<=radius;v++)for(let u=1;u<=radius;u++){
          const h=low[p+dx*u+dy*v];
          if(h<a){b=a;a=h}else if(h<b)b=h;
        }
        min=Math.min(min,b);max=Math.max(max,b);total+=b;
      }
      if(!Number.isFinite(max)||max-min>=9||!Number.isFinite(low[p]))continue;
      // Require a raised patch, not just ordinary street undulations.
      const peak=raw[y*1024+x*4+514]-total/4;
      if(peak<=3||peak>=65)continue;
      base[p]=total/4+1;
      if(peak>=9)pronounced++;
      weight[p]=Math.min(1,(peak-3)/4,(65-peak)/20,(9-(max-min))/5,(height-4)/5,
        (Math.min(x,y,63-x,63-y)-radius+1)/3);
    }
  }
  // A bare-earth tile may already include gently rolling streets.
  // Require repeated strong returns before touching the tile at all.
  if(pronounced<12)return;
  // Spread confidence over adjacent anchors to avoid sharp changes in
  // the correction where a single sector loses support.
  const original=weight.slice();
  for(let p=65;p<4031;p++){
    if(!original[p])continue;
    weight[p]=Math.min(original[p],(4*original[p]+original[p-1]+original[p+1]+original[p-64]+original[p+64])/8);
  }
  // Interpolate the supported grade and confidence separately. Never
  // raise valleys, override surveyed pixels or replace large escarpments.
  for(let y=2;y<254;y++)for(let x=2;x<254;x++){
    const k=y*256+x;
    if(survey&&survey[k])continue;
    const u=(x-1.5)/4,v=(y-1.5)/4,p=(v|0)*64+(u|0);
    const fx=u-(u|0),fy=v-(v|0);
    const a=weight[p]*(1-fx)*(1-fy),b=weight[p+1]*fx*(1-fy),
      c=weight[p+64]*(1-fx)*fy,d=weight[p+65]*fx*fy,w=a+b+c+d;
    if(!w)continue;
    const rise=raw[k]-(base[p]*a+base[p+1]*b+base[p+64]*c+base[p+65]*d)/w;
    if(rise>0)raw[k]-=w*Math.min(rise,45);
  }
}

// Decode only the coarse neighbourhood evidence here. The player, roads
// and building contacts all consume the resulting single terrain tile.
if(typeof WorkerGlobalScope!=='undefined'&&self instanceof WorkerGlobalScope){
  const grids=import('./neighborhoodGrid.js');
  self.onmessage=async({data:{id,i,j,raw,survey}})=>{
    try{
      const {neighborhoodGrid}=await grids;
      urbanGround(raw,i,j,await neighborhoodGrid(i,j),survey);
      self.postMessage({id,raw},[raw.buffer]);
    }catch{self.postMessage({id})}
  };
}
