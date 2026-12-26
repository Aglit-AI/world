// Mission Bay scenery observations only. No legal or routing inference.
// SFMTA, MTA.signs layer 6, retrieved 2026-12-26. ASSET_ID, install date,
// WGS84, traffic facing, size in inches, posted mph. IS, light pole,
// no arrows or supplementary hours. Retired S213529 (30) is excluded.
// https://services.sfmta.com/arcgis/rest/services/Traffic/traffic/MapServer/6
// Curb sides checked against Parking/digitalcurb/MapServer/1.
// Separate numerical supervision from renderer offsets. Null = unobserved.
// Columns: asset, YYYYMMDD, lat, lon, approach degrees clockwise from north,
// width in, height in, mph, no-parking fire lane, arrow, start, end, days.
export const scenerySignTargets=[
  [55687,20260122,37.769876149,-122.389238359,0,36,45,25,0,null,null,null,null],
  [55688,20260123,37.769869258,-122.389536754,180,36,45,25,0,null,null,null,null],
  [58441,20260507,37.770664440,-122.389233994,90,24,30,15,0,null,null,null,null]
];

// Approximate curb registration in the simplified tile. Third's asphalt
// extends beyond both city points. Preserve the observed side and face.
const fixtures=scenerySignTargets.map(([id,,lat,lon,,w,h,mph],i)=>{
  const [dx,dz,ux,uz]=[[1,.09,-.09,-1],[-2.3,.17,.075,1],[.06,.7,1,-.075]][i];
  return {id,lat,lon,dx,dz,ux,uz,w:w*.0254,h:h*.0254,mph};
});
// THERE, Uber San Francisco, exterior totem 02 (project completed 2022).
// https://therestudio.com/work/uber-san-francisco-signage-wayfinding-placemaking/
// West-facing white plate south of the removable steel bollard, black post.
// Anchor © OpenStreetMap contributors, node 9634270327 (ODbL). Relative
// placement and proportions estimated. Exclude from measured supervision.
fixtures.push({id:'pierpoint-fire',lat:37.7698146,lon:-122.3891529,
  dx:-.7,dz:1.05,ux:.997,uz:-.075,w:.36,h:.54,fire:true});

// Stroke glyphs share the district's existing geometry. No texture, new
// material, frame callback or per-sign draw call. Coordinates in a 4x6 grid.
const alphabet={
  S:'400003434606',P:'0600404303',E:'40000646 0343',D:'06003041453606',
  L:'000646',I:'0040 2026 0646',M:'0600224046',T:'0040 2026',
  N:'06004640',O:'103041453616050110',A:'060110304146 0343',
  R:'0600404303 1346',K:'0006 400346',G:'4010010516464323',
  F:'060040 0333',1:'012026 0646',2:'011030414223040646',5:'400003334445361605'
};
const ink='#18212a',paper='#faf9ed';
function draw({x,z,sign:s,pole},ground,{box,quad}){
  const y=ground(x,z);
  if(!Number.isFinite(y))return;
  const {w,h}=s,len=Math.hypot(s.ux,s.uz),u=s.ux/len,v=s.uz/len;
  const at=(a,b,d)=>[x-a*v-u*d,y+b,z+a*u-v*d];
  const mid=s.fire?1.75:2.28+h/2;
  const bar=(b,d,W,H,D,color)=>box(...at(0,b,d),W,H,D,Math.atan2(-u,-v),color);
  const height=s.fire?mid+h/2-.035:pole?.streetStyle?.lampHeight||7.5;
  bar(height/2,0,s.fire ? .05:.115,height,s.fire ? .05:.115,s.fire?ink:'#68757c');
  if(s.fire)bar(.06,0,.17,.18,.17,ink);
  if(!s.fire){
    bar(.24,0,.21,.48,.21,'#4c5562');
    bar(height,0,.34,.095,.34,'#808b94');
  }
  bar(mid,.078,w,h,.036,'#8f979c');
  if(!s.fire)bar(mid,.1,w*.965,h*.97,.013,ink);
  bar(mid,.11,w*(s.fire?1:.924),h*(s.fire?1:.935),.012,paper);
  function text(word,line,size,weight){
    const height=h*size,scale=Math.min(height/6,w*.8/(word.length*6-2));
    for(let i=0;i<word.length;i++){
      const left=(6*i+1-word.length*3)*scale;
      for(const path of alphabet[word[i]].split(' '))for(let j=2;j<path.length;j+=2){
        const a=left+path[j-2]*scale,b=mid+h*line-path[j-1]*height/6;
        const c=left+path[j]*scale,d=mid+h*line-path[j+1]*height/6;
        const k=height*weight/Math.hypot(c-a,d-b),r=(c-a)*k,t=(d-b)*k;
        quad(at(a-r+t,b-t-r,.12),at(c+r+t,d+t-r,.12),
          at(c+r-t,d+t+r,.12),at(a-r-t,b-t+r,.12),ink);
      }
    }
  }
  if(s.fire){
    ['NO','PARKING','FIRE','LANE'].forEach((word,i)=>text(word,.26-i*.14,.095,.075));
  }else{
    text('SPEED',.39,.14,.085);text('LIMIT',.19,.14,.085);
    text(String(s.mph),-.03,.34,.079);
  }
}

export function placeRoadSigns(frame,k,key,sites,parts,houses,inside){
  for(const s of fixtures){
    const [a,b]=frame.position(s.lat,s.lon);
    let x=a+s.dx,z=b+s.dz;
    if(key(x,z)!==k)continue;
    // Fold a coincident mapped light pole into this same site. The regular
    // lamp pass skips monuments, so no second shaft is built.
    const pole=!s.fire&&sites.find(p=>p.kind==='lamp'&&Math.hypot(p.x-x,p.z-z)<.35);
    if(pole){x=pole.x;z=pole.z}
    if(sites.some(p=>p.kind==='monument'&&Math.hypot(p.x-x,p.z-z)<.65)||
       houses.some(b=>!b.lift&&b.rim?.length&&inside(x,z,b.rim[0])))continue;
    const overlaps=([a,b,u,v,w])=>{
      const t=Math.max(-.5,Math.min(.5,((x-a)*u+(z-b)*v)/(u*u+v*v||1)));
      return (x-a-u*t)**2+(z-b-v*t)**2<(w/2+.12)**2;
    };
    if(parts(x,z,10).some(p=>p.rails.some(overlaps)||
       p.roads.some(r=>!r.deck&&!r[7]&&r.road?.drivable&&overlaps(r))))continue;
    sites.push({kind:'monument',type:'roadSign',x,z,sign:s,pole,draw});
  }
}
