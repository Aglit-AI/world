// Forecasts are shared by destination grid cell. Only rounded, fictional map
// positions leave this server. Never forward a visitor's headers or address.
const cache = new Map();
let windowStart = 0, starts = 0, cooling = 0;
const hour = 3600000;

async function refresh(key, cell, now) {
  const headers = { 'User-Agent': 'World/1.0 world.aglit.ai https://github.com/Aglit-AI/world' };
  if (cell.modified) headers['If-Modified-Since'] = cell.modified;
  try {
    const r = await fetch('https://api.met.no/weatherapi/locationforecast/2.0/compact?' + key,
      { headers, signal: AbortSignal.timeout(6500), redirect: 'manual' });
    if (r.status === 429) cooling = now + Math.max(60000, Number(r.headers.get('retry-after')) * 1000 || 300000);
    if (r.status !== 304) {
      if (!r.ok) { cell.failure = 'upstream-' + r.status; throw Error('Unavailable'); }
      const data = await r.json();
      const periods = [];
      for (const row of data.properties.timeseries) {
        const start = Date.parse(row.time), next = row.data.next_1_hours;
        if (start > now + 6 * hour) break;
        const code = next?.summary?.symbol_code?.split('_')[0];
        if (start + hour > now && /^[a-z]{2,48}$/.test(code || '')) {
          const percent = row.data.instant?.details?.cloud_area_fraction;
          const cloudCover = Number.isFinite(percent) && percent >= 0 && percent <= 100 ? percent / 100 : undefined;
          const c = row.data.instant?.details?.air_temperature;
          periods.push({ start, code, cloudCover, temperatureC: Number.isFinite(c) ? c : undefined });
        }
      }
      if (!periods.length) throw Error('No current period');
      cell.periods = periods;
      cell.modified = r.headers.get('last-modified');
    }
    cell.until = Math.max(now + 600000, Date.parse(r.headers.get('expires')) || 0);
  } catch (error) {
    cell.failure ||= error?.name === 'TypeError' ? 'fetch' : 'forecast';
    cell.until = now + 120000;
  }
}

// The existing World address can serve the same cache upstream of the
// hosted game. Skip requests to the external service from the game host.
/** @returns {Promise<[number, {code?:string, cloudCover?:number, temperatureC?:number, end?:number, ttl?:number}?]>} */
export async function forecast(url) {
  const match = /^\/weather\?lat=(-?\d{1,2}\.\d\d)&lon=(-?\d{1,3}\.\d\d)$/.exec(url);
  if (!match || Math.abs(+match[1]) > 90 || Math.abs(+match[2]) > 180) return [400];
  const key = 'lat=' + (+match[1]).toFixed(2) + '&lon=' + (+match[2]).toFixed(2);
  const now = Date.now();
  let cell = cache.get(key);
  if (!cell?.pending && !(now < cell?.until)) {
    if (now - windowStart >= 1000) { windowStart = now; starts = 0; }
    if (now < cooling || starts >= 6) return [503];
    if (!cell) {
      if (cache.size >= 4096) {
        for (const [k,v] of cache) if (!v.pending && v.until <= now) cache.delete(k);
        if (cache.size >= 4096) return [503];
      }
      cell = {};
      cache.set(key, cell);
    }
    starts++;
    cell.pending = refresh(key, cell, now).finally(() => { cell.pending = null; });
  }
  await cell.pending;
  const time = Date.now(), p = cell.periods?.find(p => p.start <= time && time < p.start + hour);
  if (!p) return [503,{code:cell.failure || 'missing'}];
  const end = p.start + hour;
  return [200,{code:p.code,cloudCover:p.cloudCover,temperatureC:p.temperatureC,end,ttl:Math.max(0,Math.floor((Math.min(end,cell.until)-time)/1000))}];
}

export async function weather(req,res) {
  const [status,body={}] = req.method==='GET'&&req.headers['sec-fetch-site']!=='cross-site'
    ? await forecast(req.url) : [400];
  if (res.destroyed) return;
  res.writeHead(status, { 'Content-Type': 'application/json', 'X-Content-Type-Options': 'nosniff',
    'Cache-Control': status === 200 ? 'public, max-age=' + body.ttl : 'no-store' });
  res.end(JSON.stringify(body));
}
