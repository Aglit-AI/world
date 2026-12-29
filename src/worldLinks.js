// Native apps only transport the URL. Keep all destination semantics here.
// Never navigate to an embedded party URL or put an invite in the query.
const rad = Math.PI / 180;
const uuid = /^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i;
export const isPartyCode = value => typeof value === 'string' && /^Party[a-f0-9]{32}$/.test(value);
export function partyCode(value) {
  return isPartyCode(value) ? value : uuid.test(value) ? 'Party' + value.replaceAll('-', '').toLowerCase() : '';
}
export function partyId(code) {
  return code.slice(5).replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, '$1-$2-$3-$4-$5');
}

// A branded URL can carry a World ID. Extract the fragment without fetching
// the wrapper or trusting another domain's query string.
export function partyFrom(value) {
  if (partyCode(value)) return partyCode(value);
  if (!value || value.length > 4096) return '';
  try {
    const u = new URL(value);
    if (!['https:', 'aglitworld:'].includes(u.protocol) || u.username || u.password) return '';
    const h = new URLSearchParams(u.hash.slice(1));
    return partyCode(h.get('party') || h.get('secret'));
  } catch { return ''; }
}

function decimal(value) {
  if (value == null || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(value.trim())) return NaN;
  return Number(value);
}
const between = (x, a, b) => Number.isFinite(x) && x >= a && x <= b;
const queryKeys = ['go','lat','lon','lng','depth','x','y','z','ly','unit','heading','tilt','distance','feet','altitude','roll','zoom','start','look','room','with','time'];
const inviteKeys = ['party','secret','channel'];

// Also used for warm launches and text pasted into Join Party. Rebuild the
// target against the current game origin, including only recognized fields.
export function worldLink(value, origin = location.origin) {
  if (typeof value !== 'string' || !value || value.length > 8192) return null;
  let input;
  try { input = new URL(value); } catch { return null; }
  if (input.username || input.password) return null;
  const q = input.searchParams, h = new URLSearchParams(input.hash.slice(1));
  if (input.protocol === 'aglitworld:') {
    if (input.port || (input.pathname && input.pathname !== '/')) return null;
    const route = input.hostname.toLowerCase();
    if (route !== 'open') {
      if (q.has('go') && q.get('go') !== route) return null;
      q.set('go',route);
    }
  } else if (input.origin !== origin || input.pathname !== '/') return null;
  if (queryKeys.some(k => q.getAll(k).length > 1) ||
      inviteKeys.reduce((count,k) => count + h.getAll(k).length,0) > 1) return null;
  const wrapped = h.get('party');
  const party = partyFrom(wrapped) || (h.has('party') ? '' : partyCode(h.get('secret')));
  // A full World invite inside #party may contain its own view. Only copy
  // coordinates and angles, and let explicit outer options take precedence.
  if (party && wrapped && !partyCode(wrapped)) {
    const inner = new URL(wrapped);
    if (inner.origin === origin && inner.pathname === '/') {
      if ((!q.has('go') || q.get('go') === 'party') && !q.has('lat') && !q.has('start')) {
        q.delete('go');
        for (const key of ['go','lat','lon','lng','depth','x','y','z','ly','unit','start'])
          if (inner.searchParams.has(key)) q.set(key,inner.searchParams.get(key));
      }
      for (const key of ['heading','tilt'])
        if (!q.has(key) && inner.searchParams.has(key)) q.set(key,inner.searchParams.get(key));
    }
  }
  const url = new URL('/',origin);
  for (const k of queryKeys) if (q.has(k)) url.searchParams.set(k,q.get(k));
  if (party && wrapped) url.hash = 'party=' + partyId(party);
  else if (h.has('party')) return null;
  else if (h.has('secret')) {
    if (!party && !/^[a-z0-9]{1,64}$/i.test(h.get('secret'))) return null;
    url.hash = `secret=${h.get('secret')}`;
  } else if (h.has('channel')) {
    if (!/^(?:[1-9]|[1-4]\d|50)$/.test(h.get('channel'))) return null;
    url.hash = 'channel=' + h.get('channel');
  }
  const number = key => decimal(q.get(key));
  const heading = q.has('heading') ? number('heading') : undefined;
  const tilt = q.has('tilt') ? number('tilt') : undefined;
  if ((heading !== undefined && !between(heading,0,360)) ||
      (tilt !== undefined && !between(tilt,0,180))) return null;
  const kind = q.get('go') ?? (q.has('start') || q.has('lat') ? 'earth' : 'party');
  const link = { kind, url, party, heading, tilt };
  if (kind === 'earth' || kind === 'ocean') {
    const loc = q.has('start') ? q.get('start').split(',').map(decimal)
      : [number('lat'), number(q.has('lon') ? 'lon' : 'lng')];
    if (loc.length !== 2 || !between(loc[0],-85,85) || !between(loc[1],-180,180)) return null;
    link.loc = loc;
    if (q.has('distance')) {
      link.distance = number('distance');
      if (!between(link.distance,1,20)) return null;
    }
    if (kind === 'earth' && (q.has('feet') || q.has('altitude'))) {
      if (q.has('feet') && q.has('altitude')) return null;
      if (q.has('feet')) {
        link.feet = number('feet');
        if (!between(link.feet,-155,11903)) return null;
      } else {
        link.altitude = number('altitude');
        if (!between(link.altitude,0,20000)) return null;
      }
    }
    if (kind === 'ocean' && (q.has('depth') || q.has('z'))) {
      link.depth = q.has('depth') ? number('depth') : Math.abs(number('z'));
      if (!between(link.depth,0,11000)) return null;
    }
  } else if (kind === 'space') {
    // Equatorial J2000, Sun at the origin. Optional ly is light-years per unit.
    const scale = q.has('ly') ? number('ly') : 1;
    const xyz = ['x','y','z'].map(key => number(key) * scale);
    if ((q.has('unit') && q.get('unit') !== 'ly') || !(scale > 0) ||
        !between(Math.hypot(...xyz),0,1e11)) return null;
    link.xyz = xyz;
    if (q.has('roll')) {
      link.roll = number('roll');
      if (!between(link.roll,-180,180)) return null;
    }
    if (q.has('zoom')) {
      link.zoom = number('zoom');
      if (!between(link.zoom,.04,3)) return null;
    }
  } else if (kind !== 'party' || (!url.hash && !q.get('room'))) return null;
  return link;
}

// Compose an invite from a code or an existing invite URL. The location is
// the avatar's virtual position. This never uses device geolocation.
export function partyLink(invite, view, origin = location.origin) {
  const code = partyFrom(invite);
  if (!code) return null;
  const url = new URL('/',origin);
  url.hash = 'party=' + partyId(code);
  if (!view) return worldLink(invite,origin)?.url.href ?? url.href;
  url.search = new URLSearchParams(view);
  return worldLink(url.href,origin)?.url.href ?? null;
}

export function sharedView(G, point = G.sys.real?.surveyPoint?.()) {
  if (G.sys.space) return G.sys.space.linkView();
  const {real} = G.sys, {cam} = G;
  if (!point) return null;
  const {lat,lon} = point, depth = real.underwater?.depth;
  return {
    go:depth > 0 ? 'ocean' : 'earth', lat, lon,
    ...(depth > 0 ? {depth} : {}),
    heading:((180 - cam.yaw / rad) % 360 + 360) % 360,
    tilt:Math.max(0,Math.min(180,90 - cam.pitch / rad)),
    distance:cam.dist
  };
}

export function faceLink(link, G, C) {
  // World +Z is south and +X is east. Leave omitted angles to the landmark.
  if (link.heading !== undefined) G.cam.yaw = G.player.yaw = (180 - link.heading) * rad;
  if (link.distance !== undefined)
    G.cam.dist = Math.max(C.CAM_DIST_MIN, Math.min(C.CAM_DIST_MAX, link.distance));
  if (link.tilt !== undefined) {
    const pitch = (90 - link.tilt) * rad;
    G.cam.pitch = link.kind === 'ocean' ? pitch : Math.max(C.CAM_PITCH_MIN, Math.min(C.CAM_PITCH_MAX, pitch));
  }
}
