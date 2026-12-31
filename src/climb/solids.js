// =============================================================================
// World — climb/solids.js
// Every built thing with its real height (CLIMB.md). Pure: no three.js, no DOM, so the game and the server ask the same questions.
//
//   a solid   { x, z, r } or { x, z, hx, hz, c, s }   its footprint; c, s = cos and sin of its yaw
//             lo, top     world height of its underside (-Infinity: down into the ground) and of its top (Infinity: nobody gets up there)
//             ridge, rise a pitched roof: ridge runs along local 'x' or 'z', top is the height at the eaves, rise what the ridge adds
//             dome        a round roof: what the middle adds
//             tilt, thick a ramp: top is its height along local -z, the surface climbs by tilt to local +z, its underside lies thick below it
//             kind        'wall' | 'rock' | 'thing' | 'roof' | 'smooth' | 'plant' | 'folk'
//
// A solid stands in the way of feet at height y only where lo <= y < its surface. Above that it is a floor, below lo it is a ceiling.
// =============================================================================
const CS = 8, KEY = (i, j) => (i + 4096) * 8192 + (j + 4096), clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

export function box(x, z, hx, hz, yaw = 0, lo = -Infinity, top = Infinity, kind = 'wall', more = null) { return { x, z, hx, hz, c: Math.cos(yaw), s: Math.sin(yaw), lo, top, kind, ...more }; }
// Index one contact per rectangular paving patch, using the same vertex
// buffer and diagonal as the renderer. No scene traversal or per-step mesh
// queries. Grid rows run along the local negative Z axis.
export function supportGrid(store,offset,p,cols,rows){
  if(!store||!offset||!cols||!rows)return;
  const stride=(cols+1)*3,end=rows*stride+cols*3;
  const dx=p[cols*3]-p[0],dz=p[cols*3+2]-p[2],w=Math.hypot(dx,dz);
  const depth=Math.hypot(p[rows*stride]-p[0],p[rows*stride+2]-p[2]);
  if(!(w>.01&&depth>.01))return;
  const x=offset.x+p[0],z=offset.z+p[2],c=dx/w,s=dz/w;
  let lo=Infinity,hi=-Infinity;
  for(let k=1;k<p.length;k+=3){lo=Math.min(lo,p[k]);hi=Math.max(hi,p[k])}
  const sampleTop=(a,b)=>{
    const u=clamp(((a-x)*c+(b-z)*s)*cols/w,0,cols);
    const v=clamp(((a-x)*s-(b-z)*c)*rows/depth,0,rows);
    const i=Math.min(cols-1,Math.floor(u)),j=Math.min(rows-1,Math.floor(v));
    const k=i*3+j*stride+1,t=u-i,r=v-j;
    return offset.y+p[k]*(1-Math.max(t,r))+p[k+stride+3]*Math.min(t,r)+
      (t>r?p[k+3]*(t-r):p[k+stride]*(r-t));
  };
  store.add(box(offset.x+(p[0]+p[end])/2,offset.z+(p[2]+p[end+2])/2,
    w/2,depth/2,-Math.atan2(dz,dx),offset.y+lo-.04,offset.y+hi,'floor',{sampleTop,noGrip:true,fixedDeck:true}));
}

export function round(x, z, r, lo = -Infinity, top = Infinity, kind = 'wall', more = null) { return { x, z, r, lo, top, kind, ...more }; }

// Register once over the swept opening. Narrow phase follows the centre
// of the rendered leaf in door-local metres, including a hinge offset.
export function doorLeaf(store, x, y, z, yaw, center = 0) {
  const c = Math.cos(yaw), s = Math.sin(yaw);
  const leaf = store.add(box(x, z, .06, .6, yaw, y, y + 2.76, 'smooth',
    { noGrip: true, sweepRadius: 2.6 }));
  return (u, v, angle = 0) => {
    leaf.c = Math.cos(yaw + angle);
    leaf.s = Math.sin(yaw + angle);
    leaf.x = x + u*c + v*s + center*leaf.s;
    leaf.z = z - u*s + v*c + center*leaf.c;
  };
}

// A low crown is a one-way foothold, never a trunk, wall or ceiling.
// The same contact carries the plant identity for Examine.
const foliage = q => q.low && q.kind === 'plant';
const _l = { d: 0, x: 0, z: 0, u: 0, v: 0 };
/** How far (x, z) is from the footprint of q (0 inside). _l keeps the nearest point, in world metres and in the solid's own. */
function near(q, x, z) {
  const dx = x - q.x, dz = z - q.z;
  // An irregular solid can supply the closest point on its actual rim.
  // Keep the ordinary circle and rectangle queries allocation-free.
  if (q.project) return (_l.d = q.project(x, z, _l));
  if (q.footprint && (Math.abs(dx) > q.hx || Math.abs(dz) > q.hz || !q.footprint(x, z))) return (_l.d = Infinity);
  if (q.r !== undefined) { const d = Math.hypot(dx, dz), k = d > q.r ? q.r / d : 1; _l.u = dx * k; _l.v = dz * k; _l.x = q.x + _l.u; _l.z = q.z + _l.v; return (_l.d = Math.max(0, d - q.r)); }
  const u = dx * q.c - dz * q.s, v = dx * q.s + dz * q.c, a = clamp(u, -q.hx, q.hx), b = clamp(v, -q.hz, q.hz);
  _l.u = a; _l.v = b; _l.x = q.x + a * q.c + b * q.s; _l.z = q.z - a * q.s + b * q.c; return (_l.d = Math.hypot(u - a, v - b));
}
/** Height of the surface of q over the point near() found last. */
function surface(q) {
  if (q.sampleTop) return q.sampleTop(_l.x, _l.z);
  if (q.tilt) return q.top + q.tilt * (_l.v / q.hz + 1) / 2;
  if (q.ridge) return q.top + q.rise * (q.ridge === 'x' ? 1 - Math.abs(_l.v) / q.hz : 1 - Math.abs(_l.u) / q.hx);
  if (q.dome) return q.top + q.dome * Math.sqrt(Math.max(0, 1 - (_l.u * _l.u + _l.v * _l.v) / (q.r * q.r)));
  return q.top;
}
/** Height of its underside there. */
const HEAD = 1.15, under = (q) => (q.sampleTop && q.kind === 'roof' && !q.boundary ? surface(q) - 0.22 : q.tilt ? surface(q) - q.thick : q.lo);
export function surfaceOf(q, x, z) { near(q, x, z); return surface(q); }
// A swept vertical interval at the closest point of the real footprint.
export function overlapsColumn(q,x,z,pad,bottom,top){
  return !foliage(q)&&q.lo<=top&&near(q,x,z)<=pad&&surface(q)>bottom&&under(q)<=top;
}
export const covers = (q, x, z, pad = 0) => near(q, x, z) <= pad;

/** A set of solids that rarely changes, in a grid. */
export function createStore(cell = CS) {
  let detail;
  let grid = new Map(), all = [];
  let left=Infinity, top=Infinity, right=-Infinity, bottom=-Infinity;
  return {
    get all() { return all; },
    // Small compound objects keep the usual lifetime and inventory, but
    // approaching a single tube need not visit the whole assembly.
    addDetail(q) { all.push(q); return (detail ??= createStore(.75)).add(q); },
    add(q) {
      all.push(q);
      // Long, fixed floor panels only need the cells touched by their
      // projected bounds. Moving doors still reserve their entire sweep.
      let rx,rz;
      if(q.fixedDeck&&q.sweepRadius==null&&q.r===undefined){
        rx=Math.abs(q.c)*q.hx+Math.abs(q.s)*q.hz;
        rz=Math.abs(q.s)*q.hx+Math.abs(q.c)*q.hz;
      }else rx=rz=q.sweepRadius??(q.r!==undefined?q.r:Math.hypot(q.hx,q.hz));
      left=Math.min(left,q.x-rx);right=Math.max(right,q.x+rx);
      top=Math.min(top,q.z-rz);bottom=Math.max(bottom,q.z+rz);
      for(let j=Math.floor((q.z-rz)/cell);j<=Math.floor((q.z+rz)/cell);j++)
        for(let i=Math.floor((q.x-rx)/cell);i<=Math.floor((q.x+rx)/cell);i++){
          const k=KEY(i,j),l=grid.get(k);
          if(l)l.push(q);else grid.set(k,[q]);
        }
      return q;
    },
    clear() { detail = null; grid = new Map(); all = []; left=top=Infinity; right=bottom=-Infinity; },
    /** visit(q) for all that may touch the circle; some more than once. */
    near(x, z, r, visit) {
      // Most streamed blocks are too far away for this footstep or handhold.
      detail?.near(x,z,r,visit);
      if (x+r<left || x-r>right || z+r<top || z-r>bottom) return;
      for (let j = Math.floor((z - r) / cell); j <= Math.floor((z + r) / cell); j++) for (let i = Math.floor((x - r) / cell); i <= Math.floor((x + r) / cell); i++) { const l = grid.get(KEY(i, j)); if (l) for (let n = 0; n < l.length; n++) visit(l[n]); } },
  };
}

/** The questions, over several sources: each { near(x, z, r, visit) }. */
export function createSolids(sources) {
  // A walk-in room can replace the solid shell for a bounded volume.
  // Keep the live sources intact for street, roof and remote queries.
  const each = (x, z, r, visit, y) => {
    const local = api.localSource?.(x, z, y);
    if (local) return local.near(x, z, r, visit);
    for (let n = 0; n < sources.length; n++) sources[n].near(x, z, r, visit);
  };
  /** Push a circle at foot height y out of what is in its way there. out: { x, z, hit }. */
  function resolve(x, z, r, y, out, from, walking = false) {
    out.tree=null;
    let px = x, pz = z, hit = false, moved = false;
    const stride = walking ? Math.hypot(x - from.x, z - from.z) : 0;
    let lastX = 0, lastZ = 0, lastClearance = 0;
    const push = (q) => {
      // Open frames have individual crossbars at torso height. Check only
      // the occupied vertical interval, leaving the space below open.
      if (foliage(q) || q.lo > y + (q.crossbar ? HEAD : 0)) return;
      // For a walking circle, clip the requested displacement against a
      // supporting plane of each convex footprint. The whole segment stays
      // on the starting side, even across a thin rail. Existing overlap
      // spends no movement budget and can only stay constant or decrease.
      if (walking && !q.project && !q.footprint && !q.boundary && !q.tilt &&
          !q.sampleTop && !q.ridge && !q.dome) {
        if (q.top <= y) return;
        const gap = near(q, from.x, from.z);
        if (gap > r + stride) return;
        let nx, nz;
        if (gap > 1e-7) {
          nx = (from.x - _l.x) / gap; nz = (from.z - _l.z) / gap;
        } else if (q.r !== undefined) {
          const len = Math.hypot(_l.u, _l.v);
          if (len < 1e-7) return; // Any direction leaves the centre of a post.
          nx = _l.u / len; nz = _l.v / len;
        } else {
          // A newly streamed box may already cover the centre. Keep
          // the nearest face fixed for this step, including on rotated rails.
          if (q.hx - Math.abs(_l.u) < q.hz - Math.abs(_l.v)) {
            const side = _l.u < 0 ? -1 : 1;
            nx = side * q.c; nz = -side * q.s;
          } else {
            const side = _l.v < 0 ? -1 : 1;
            nx = side * q.s; nz = side * q.c;
          }
        }
        const into = (from.x - px) * nx + (from.z - pz) * nz - Math.max(0, gap - r);
        if (into <= 1e-9) return;
        // At a rail joint a separating plane at the destination can
        // prove a parallel step clear even when the start tangent can't.
        const end = near(q, px, pz);
        if (end >= r - 1e-9 && (from.x - _l.x) * (px - _l.x) +
            (from.z - _l.z) * (pz - _l.z) >= r * end - 1e-9) return;
        px += nx * into; pz += nz * into;
        // At a jamb beside a wall, the second projection can undo the
        // first. Slide along the second tangent to their intersection
        // instead of alternating until the entire step is discarded.
        const lost = (from.x - px) * lastX + (from.z - pz) * lastZ - lastClearance;
        const det = nx * lastZ - nz * lastX;
        if (lost > 1e-9 && Math.abs(det) > 1e-6) {
          px -= nz * (lost / det); pz += nx * (lost / det);
        }
        lastX = nx; lastZ = nz; lastClearance = Math.max(0, gap - r);
        moved = hit = true;
        if (q.tree) out.tree = q;
        return;
      }
      const d = near(q, px, pz); if (d >= r - (walking ? 1e-9 : 0) || surface(q) <= y || ((q.tilt || q.sampleTop) && under(q) > y + HEAD)) return;
      lastX = lastZ = lastClearance = 0;
      const nx = _l.x, nz = _l.z, u = _l.u, v = _l.v; moved = hit = true;
      if(q.tree)out.tree=q;
      if (d > 1e-4) { const k = r / d; px = nx + (px - nx) * k; pz = nz + (pz - nz) * k; return; }
      // A solid polygon may be concave or have courtyards. Exit across the
      // actual nearest face, never the axis-aligned bounds of the whole block.
      if (q.boundary) {
        // A step into a higher terrace should stop at the riser. Only
        // project to an outside edge when already embedded in a shell.
        if (from && (near(q, from.x, from.z) > 0 || surface(q) <= y)) {
          let a = 0, b = 1;
          const dx = px - from.x, dz = pz - from.z;
          for (let i = 0; i < 7; i++) {
            const t = (a + b) / 2;
            if (near(q, from.x + dx * t, from.z + dz * t) === 0 && surface(q) > y) b = t;
            else a = t;
          }
          px = from.x + a * dx; pz = from.z + a * dz;
          return;
        }
        const edge = q.boundary(px, pz);
        px = edge.x + edge.nx * r; pz = edge.z + edge.nz * r;
        return;
      }
      if (q.r !== undefined) { const l = Math.hypot(u, v), R = q.r + r; if (l > 1e-4) { px = q.x + u / l * R; pz = q.z + v / l * R; } else px = q.x + R; return; }
      if (q.tilt && surface(q) - q.thick > y - 0.3) { const k = ((y + HEAD + q.thick - q.top) / q.tilt * 2 - 1) * q.hz + 0.01; if (k <= q.hz) { px += (k - v) * q.s; pz += (k - v) * q.c; return; } }     // under a ramp: back to where the head has room
      let a = u, b = v; if (q.hx - Math.abs(u) < q.hz - Math.abs(v)) a = (u < 0 ? -1 : 1) * (q.hx + r); else b = (v < 0 ? -1 : 1) * (q.hz + r);
      px = q.x + a * q.c + b * q.s; pz = q.z - a * q.s + b * q.c;
    };
    for (let n = 0; n < 3; n++) {
      moved = false;
      if (walking) each(from.x, from.z, r + stride, push, y);
      else each(px, pz, r, push, y);
      if (!moved) break;
    }
    // Conflicting contacts or a deep insertion must never eject the player.
    if (walking && (moved || Math.hypot(px - from.x, pz - from.z) > stride + 1e-8 ||
        (px - from.x) * (x - from.x) + (pz - from.z) * (z - from.z) < -1e-9)) {
      px = from.x; pz = from.z;
    }
    out.x = px; out.z = pz; out.hit = hit; return out;
  }
  /** The highest top at or below y that carries feet at (x, z), or -1e9. pad: how far over the edge a foot still holds. */
  function floor(x, z, y, pad = 0.3, feet = -Infinity) {
    let h = -1e9;
    each(x, z, pad, q => {
      if (foliage(q)) {
        // Do not apply the walking step allowance or toe overhang to
        // leaves. Only descending feet or a foot already on top can land.
        if (feet < q.top || near(q, x, z) > 0) return;
        const t = surface(q);
        if (t <= feet + .025 && t > h) h = t;
        return;
      }
      if ((!q.sampleTop && !(q.tilt < 0) && q.top > y) || near(q, x, z) > pad) return;
      const t = surface(q);
      // Allow a tread to reject toe overhang without losing its riser grip or body collision.
      if (t <= y && t > h && (!q.supportsFeet || q.supportsFeet(x, z))) h = t;
    }, y);
    return h;
  }
  /** The lowest underside above y over (x, z), or Infinity. */
  function ceiling(x, z, y) { let h = Infinity; each(x, z, 0.1, (q) => { if (!foliage(q) && (q.tilt || q.sampleTop || (q.lo > y && q.lo < h)) && near(q, x, z) <= 0.1) { const u = under(q); if (u > y && u < h) h = u; } }, y); return h; }
  /** What fills the point (x, z) at height y, or null. */
  function at(x, z, y, gripHeight = y) { let f = null; each(x, z, 0.01, (q) => { if (!f && !foliage(q) && near(q, x, z) <= 0.01 && under(q) <= (q.crossbar ? gripHeight : y) && surface(q) > y) f = q; }, y); return f; }
  /** Going up from height y at (x, z) through everything that is stacked there: where it ends. what.q = the solid on top. */
  function column(x, z, y, what = {}) {
    let t = y, go = true; what.q = null;
    for (let n = 0; go && n < 8; n++) { go = false; each(x, z, 0.01, (q) => { if (foliage(q) || near(q, x, z) > 0.01 || under(q) > t + 0.6) return; const h = surface(q); if (h > t + 1e-4) { t = h; what.q = q; go = true; } }, t); }
    return t;
  }
  const api = { sources, each, resolve, floor, ceiling, at, column, localSource: null };
  return api;
}

/**
 * The way over what stands ahead of feet at (x, z, y), looking along the unit vector (ux, uz), or null when nothing is there.
 *   d      metres to its face        kind   of the solid that is touched        top   where the wall ends, seen from here
 *   lip    { x, z, y } the outer edge up there (a roof reaches further out than its wall)   or null: something covers it
 *   land   { x, z, y } a place to stand just behind that edge, or null: no room
 *   into   1 when looking straight at the face, 0 along it; nx, nz points away from it
 *   deep   how thick it is up there, at most 1.6 m measured       over  { x, z } just behind it
 */
export function survey(S, x, z, y, ux, uz, far, step, ground, manual = false) {
  // On a jump edge, narrow the sampling interval to catch thin bars
  // between the normal four-centimetre probes.
  const stride = manual ? .02 : .04;
  let d = 0, q = null; for (d = 0.2; d <= far + 1e-9; d += stride) { q = S.at(x + ux * d, z + uz * d, y + step, y + 1.45); if (q) break; }
  // noGrip suppresses automatic grabs. A deliberate World jump can use
  // static walls and rails, never walking surfaces or moving door leaves.
  if (!grippable(q, manual) || ((q.ridge || q.dome || q.tilt) && near(q, x, z) <= (q.tilt ? far + 0.4 : 0.35) && Math.abs(surface(q) - y) < 0.5)) return null;     // the roof one is standing on is a slope, not a wall
  // Polygon footprints reject outside points without writing the scratch
  // projection. Use the actual facade, including courtyard and passage edges.
  const distance = near(q, x, z);
  let nx, nz;
  if (!Number.isFinite(distance) || distance < 1e-6) {
    const edge = q.boundary?.(x, z);
    if (!edge) return null;
    const gap = Math.hypot(x - edge.x, z - edge.z);
    if (distance > 0 && gap > 1e-6) {
      nx = (x - edge.x) / gap; nz = (z - edge.z) / gap;
    } else if (gap < 1e-4) {
      nx = edge.nx; nz = edge.nz;
    } else {
      // A terrace riser inside the footprint has no exterior edge here.
      nx = -ux; nz = -uz;
    }
  } else {
    nx = (x - _l.x) / distance; nz = (z - _l.z) / distance;
  }
  // A hand can touch a narrow face while a point 6 cm deeper is
  // already behind it. Trace the stack and lip from the same solid.
  const depth = covers(q, x + ux * (d + .06), z + uz * (d + .06), .01) ? d + .06 : d;
  // An open rail can stop the torso while the foot probe passes underneath.
  const probe = q.crossbar ? Math.max(y + step, q.lo) : y + step;
  const w = {}, top = S.column(x + ux * depth, z + uz * depth, probe, w), out = { d, into: -(nx * ux + nz * uz), nx, nz, kind: q.kind, q, top, lip: null, land: null, deep: 0, over: null };
  // Apply the same traversal rules at the top of a stack as at the base.
  if (!grippable(w.q, manual)) return null;
  if (!Number.isFinite(top)) return out;
  // A deck under a low rail is not a projecting roof. Counting it as
  // one erases both edges of the rail, especially on sloped stairs.
  const roofAbove = top - y > 1.6;
  // outwards to the edge: over the hero's head a roof may stick out
  let e = depth; for (let n = 0; ; n++) { const t = S.at(x + ux * (e - 0.08), z + uz * (e - 0.08), top - 0.06) || roofAbove && overhang(S, x + ux * (e - 0.08), z + uz * (e - 0.08), top); if (!t) break; e -= 0.08; if (n > 20) return out; }
  const ex = x + ux * e, ez = z + uz * e; let ey = S.column(ex, ez, probe); if (S.at(ex, ez, probe) === null) ey = edgeTop(S, ex, ez, top); out.lip = { x: ex, z: ez, y: ey, e };
  for (; out.deep < 1.6; out.deep += 0.08) if (S.floor(ex + ux * out.deep, ez + uz * out.deep, top + 0.7, 0.01) < top - 0.5) break;
  out.over = { x: ex + ux * (out.deep + 0.5), z: ez + uz * (out.deep + 0.5) };
  const lx = ex + ux * Math.min(0.34, out.deep * 0.5), lz = ez + uz * Math.min(0.34, out.deep * 0.5), ly = Math.max(S.floor(lx, lz, top + 0.9, 0.01), ground(lx, lz));
  if (ly >= top - 0.5 && fits(S, lx, lz, ly, ground)) out.land = { x: lx, z: lz, y: ly };
  else if (ly < top - 0.5 && out.deep <= 0.08) {
    // A thin wall can end before the first half-stride. Use the known
    // contact only if it actually supports the feet and has headroom.
    const fx = x + ux * d, fz = z + uz * d;
    const fy = S.floor(fx, fz, top + 0.9, 0);
    if (Math.abs(fy - top) < 0.05 && fits(S, fx, fz, fy, ground)) out.land = { x: fx, z: fz, y: fy };
  }
  return out;
}
function grippable(q, manual) {
  if (!q || q.stair || q.fixedDeck || q.noTraversal) return false;
  if (!q.noGrip) return true;
  return manual && !q.sweepRadius && Number.isFinite(q.top) &&
    (q.kind === 'wall' || q.kind === 'smooth' || q.kind === 'roof' || q.kind === 'thing');
}
/** Part of a roof that ends a little lower than its wall touches it. */
function overhang(S, x, z, top) { let f = null; S.each(x, z, 0.01, (q) => { if (!f && !foliage(q) && (q.ridge || q.dome || q.lo > -Infinity) && near(q, x, z) <= 0.01 && under(q) <= top && surface(q) > top - 1.6) f = q; }, top - .06); return f; }
function edgeTop(S, x, z, top) { const q = overhang(S, x, z, top); return q ? surfaceOf(q, x, z) : top; }
/** Is there room for a hero to stand with feet at y? */
export function fits(S, x, z, y, ground) { if (ground(x, z) > y + 0.3 || S.ceiling(x, z, y + 0.1) < y + 1.5) return false; const o = S.resolve(x, z, 0.3, y + 0.46, _f); return Math.hypot(o.x - x, o.z - z) < 0.12; }
const _f = { x: 0, z: 0, hit: false };

// ---------- the server's question ----------
/** Does the straight way a -> b pass through the core of a wall that is higher than both ends? Starting inside is let go, so nobody is locked in. */
export function through(S, a, b, give = 0.7) {
  const y = Math.max(a.y, b.y) + give, mx = (a.x + b.x) / 2, mz = (a.z + b.z) / 2, R = Math.hypot(b.x - a.x, b.z - a.z) / 2; let bad = null;
  S.each(mx, mz, R + 0.1, (q) => {
    if (bad || foliage(q) || q.lo > y || (!q.sampleTop && q.top + (q.rise || q.dome || q.tilt || 0) <= y)) return;
    let t0 = 0, t1 = 1;
    if (q.r !== undefined) {
      const r = Math.max(0.05, q.r - 0.3), dx = b.x - a.x, dz = b.z - a.z, fx = a.x - q.x, fz = a.z - q.z, A = dx * dx + dz * dz, B = fx * dx + fz * dz, C = fx * fx + fz * fz - r * r, D = B * B - A * C;
      if (C <= 0 || A < 1e-9 || D <= 0) return; t0 = (-B - Math.sqrt(D)) / A; t1 = (-B + Math.sqrt(D)) / A; if (t0 > 1 || t1 < 0) return; t0 = Math.max(0, t0); t1 = Math.min(1, t1);
    } else {
      const hx = Math.max(0.03, q.hx - 0.3), hz = Math.max(0.03, q.hz - 0.3), ax = (a.x - q.x) * q.c - (a.z - q.z) * q.s, az = (a.x - q.x) * q.s + (a.z - q.z) * q.c, bx = (b.x - q.x) * q.c - (b.z - q.z) * q.s, bz = (b.x - q.x) * q.s + (b.z - q.z) * q.c;
      if (Math.abs(ax) <= hx && Math.abs(az) <= hz) return;
      for (const [p, d, h] of [[ax, bx - ax, hx], [az, bz - az, hz]]) { if (Math.abs(d) < 1e-9) { if (Math.abs(p) > h) return; continue; } const u = (-h - p) / d, v = (h - p) / d; t0 = Math.max(t0, Math.min(u, v)); t1 = Math.min(t1, Math.max(u, v)); }
      if (t0 > t1) return;
    }
    const t = (t0 + t1) / 2; if (near(q, a.x + (b.x - a.x) * t, a.z + (b.z - a.z) * t) === 0 && surface(q) > y && under(q) <= (q.tilt ? y + 0.4 : y)) bad = q;
  });
  return bad;
}
