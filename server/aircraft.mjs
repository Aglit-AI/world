// Live positions © adsb.lol contributors, ODbL 1.0. Only rounded game
// coordinates reach the provider. Never forward cookies or player headers.
const cache = new Map();
const interval = 20000, maxCells = 18, maxLoads = 2;
let active = 0;
let credits = 18, last = 0, resume = 0;
const finite = Number.isFinite;

function compact(data) {
  if (!finite(data.now) || Math.abs(Date.now()-data.now)>30000 || !Array.isArray(data.ac))
    throw Error('Missing current aircraft data');
  const planes = [];
  for (const a of data.ac) {
    const surface = a.alt_baro === 'ground';
    const feet = finite(a.alt_geom) ? a.alt_geom : a.alt_baro;
    if (!/^[0-9a-f]{6}$/.test(a.hex) || !/^A[1-5]$/.test(a.category) ||
        ![a.lat,a.lon,a.seen_pos,a.gs].every(finite) || Math.abs(a.lat)>85.1 ||
        Math.abs(a.lon)>180 || a.seen_pos<0 || a.seen_pos>8 || a.gs<0 || a.gs>650 ||
        (!surface && (!finite(feet) || feet>55000 || feet< -1500))) continue;
    const course = a.track ?? a.true_heading;
    if (!finite(course) || course<0 || course>360) continue;
    if(planes.length===96)break;
    planes.push({id:a.hex, size:+a.category[1], lat:a.lat, lon:a.lon,
      at:Math.round(data.now-1000*a.seen_pos), height:surface ? null : Math.round(feet*.3048),
      course, speed:Math.round(a.gs*.514444),
      climb:Math.round((a.geom_rate ?? a.baro_rate ?? 0)*.0508)/10});
  }
  return {at:data.now, planes, source:'https://www.adsb.lol/',
    license:'https://opendatacommons.org/licenses/odbl/1-0/'};
}

async function load(key) {
  try {
    const response = await fetch('https://api.adsb.lol/v2/point/'+key+'/10',
      {redirect:'error', signal:AbortSignal.timeout(6000)});
    if (response.status===429) {
      const retry=response.headers.get('retry-after');
      resume=Math.max(resume,Date.now()+Math.max(60000,Number(retry)*1000 || Date.parse(retry)-Date.now() || 300000));
    }
    if(!response.ok||Number(response.headers.get('content-length'))>2097152){
      await response.body?.cancel();throw Error('No air traffic feed');
    }
    let size=0,text='';
    const decoder=new TextDecoder();
    for await(const chunk of response.body){
      size+=chunk.byteLength;
      if(size>2097152)throw Error('Aircraft feed too large');
      text+=decoder.decode(chunk,{stream:true});
    }
    return compact(JSON.parse(text+decoder.decode()));
  } catch {
    resume=Math.max(resume,Date.now()+60000);
    return null;
  }
}

// Same interface as forecast for the existing public address cache.
export async function airTraffic(url) {
  const match=/^\/aircraft\?lat=(-?\d{1,2}\.\d)&lon=(-?\d{1,3}\.\d)$/.exec(url);
  if (!match || Math.abs(+match[1])>85.1 || Math.abs(+match[2])>180) return [400];
  const key=Number(match[1])+'/'+Number(match[2]), now=Date.now();
  let cell=cache.get(key);
  if (!cell || now>=cell.until) {
    // Allow short observation sessions. One refill per 190 s keeps a
    // continuous process below 500 starts/day even with the initial burst.
    credits=Math.min(18,credits+(now-last)/190000);
    last=now;
    const wait=Math.max(resume-now,(1-credits)*190000);
    if (wait>0) return [503,{retry:Math.ceil(wait/1000)}];
    for (const [k,c] of cache) if (now>=c.until) cache.delete(k);
    // Reject excess misses without queuing them or spending provider credit.
    if (active>=maxLoads || cache.size>=maxCells) return [503,{retry:30}];
    credits--;
    active++;
    cell={until:now+interval,pending:load(key).finally(()=>{active--})};
    cache.set(key,cell);
  }
  const data=await cell.pending;
  return data ? [200,{...data,ttl:Math.max(0,Math.floor((cell.until-Date.now())/1000))}]
    : [503,{retry:Math.max(60,Math.ceil((resume-Date.now())/1000))}];
}

export async function aircraft(req,res) {
  const [status,body={}] = req.method==='GET' && req.headers['sec-fetch-site']!=='cross-site'
    ? await airTraffic(req.url) : [400];
  if (res.destroyed) return;
  res.writeHead(status,{'Content-Type':'application/json','X-Content-Type-Options':'nosniff',
    'Cache-Control':status===200?'public, max-age='+body.ttl:'no-store'});
  res.end(JSON.stringify(body));
}
