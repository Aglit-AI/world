// Visual fits only. Keep this module stateless so Dev can replace it while playing.
import * as T from 'three';

function tint(rgb) {
  if (!Array.isArray(rgb) || rgb.length !== 3 ||
      !rgb.every(v => Number.isFinite(v) && v >= 0 && v <= 255)) throw Error('Invalid survey colour');
  return new T.Color().setRGB(rgb[0]/255, rgb[1]/255, rgb[2]/255, T.SRGBColorSpace).getHex();
}
const shade = (colour, intensity) => new T.Color(colour).multiplyScalar(intensity).getHex();
// trimPaint recognizes these exact sRGB swatches. Use its existing per-room
// lighting, edge shadow and reflections instead of shading glass as masonry.
function glazing(colour) {
  const sample = new T.Color(colour);
  let closest, distance = Infinity;
  for (const hex of [0x304960,0x263e50,0x324d5b,0x49617a,0x44484a,0x345969,0x475f72,0x43576a,0x384862]) {
    const c = new T.Color(hex);
    const delta = (c.r-sample.r)**2 + (c.g-sample.g)**2 + (c.b-sample.b)**2;
    if (delta<distance) { closest=hex; distance=delta; }
  }
  return closest;
}

// Follow the sampled edge exactly, including height changes on terrace
// roofs. All three strips share corner points and the existing facade batch.
function eaveBand(start,end,point,sign,tri,quad,roof,fascia,soffit,pitched) {
  const rim = [];
  for (let i=start;i<end;i++) rim.push(point(i));
  if (sign<0) rim.reverse(); // courtyard edges project into the courtyard
  const n = rim.length, reach = pitched ? .46 : .35;
  if (n<3) return;
  const edges = rim.map(([x,,z],i)=>{
    const [u,,v] = rim[(i+1)%n], len = Math.hypot(u-x,v-z);
    return [(v-z)/(len||1),(x-u)/(len||1),len];
  });
  const corners = rim.map(([x,y,z],i)=>{
    const [a,b,l] = edges[(i+n-1)%n], [c,d,r] = edges[i];
    // Intersect the two offset lines. Clip spikes at acute corners and
    // limit reflex miters to leave room in short recessed bays.
    const turn = a*d-b*c;
    let k = reach/Math.max(.5,1+a*c+b*d);
    if (turn<0) k=Math.min(k,.45*Math.min(l,r)/-turn);
    const u=x+k*(a+c), v=z+k*(b+d), h=y-(pitched?.14:0);
    return [[u,h,v],[u,h-.18,v],[x,y-.18,z]];
  });
  for (let i=0;i<n;i++) {
    const j=(i+1)%n, [a,b,c]=corners[i], [d,e,f]=corners[j];
    tri(rim[i],rim[j],d,roof,true);
    tri(rim[i],d,a,roof,true);
    quad(a,d,e,b,fascia);
    quad(c,b,e,f,soffit);
  }
}

export function decode(b, p, signature) {
  const faces = new Map();
  function face(r, i) {
    if (!Number.isInteger(r) || !Number.isInteger(i) || !b.rim[r]?.[i]) throw Error('Missing wall');
    const edge = b.rim[r][i];
    if (!faces.has(edge)) faces.set(edge, { windows: [], doors: [] });
    return faces.get(edge);
  }
  const wall = tint(p.wall), glass = tint(p.glass), roof = tint(p.top);
  const finish = [5,6,7,3][p.finish?.[0]];
  let n = 0;
  for (const [r,i,c] of p.surfaceRGB || []) face(r,i).colour = tint(c);
  for (const [r,i,windows] of p.learned) {
    const side = face(r,i);
    for (const [d,y,w,h] of windows) {
      if (![d,y,w,h].every(Number.isFinite) || ++n > 600) throw Error('Invalid window data');
      side.windows.push([d/10, y/10 + b.base, w/10, h/10]);
    }
  }
  if (!n) throw Error('No facade evidence');
  for (const [r,i,d,w,h] of p.openings || []) {
    if (![d,w,h].every(Number.isFinite)) throw Error('Invalid door data');
    face(r,i).doors.push([d/10,w/10,h/10]);
  }
  const pane = glazing(glass);
  const masonry = finish===3 || finish===7;
  for (const side of faces.values()) {
    const surface = side.colour ?? wall;
    // Retain the surveyed cast of each elevation in both sash and stone.
    const mix = new T.Color(surface).lerp(new T.Color(glass),masonry?.54:.76);
    side.surround = mix.getHex();
    side.sash = mix.lerp(new T.Color(surface),masonry?.48:.27).getHex();
    side.sill = shade(surface,masonry?1.16:1.06);
  }
  function decorate(edge,at,ground,top,length,primary,reportDoor,reportPane) {
    const side = faces.get(edge);
    if (!side?.windows.length && !side?.doors.length) return false;
    const {surround,sash,sill} = side;
    // The caller passes the lowest sampled roof edge. Reserve room for
    // the pitched fascia below it and sample grade across the whole trim.
    const ceiling = top - .36;
    function grade(d,r) {
      let y = Math.max(ground(d-r),ground(d),ground(d+r));
      if (r>1.25) y = Math.max(y,ground(d-r/2),ground(d+r/2));
      return y;
    }
    const doors = [], occupied = [];
    function reserve(d,r,bottom,head) {
      const left=d-r, right=d+r;
      for (const box of occupied) {
        if (left<box.right+.04 && right>box.left-.04 &&
            bottom<box.head+.04 && head>box.bottom-.04) return false;
      }
      occupied.push({left,right,bottom,head});
      return true;
    }
    function doorway(d,width,h) {
      const room=Math.min(d,length-d)-.05;
      const w=Math.min(width,2*(room-.17));
      if (w<.55 || w<width*.75) return;
      const canopy=Math.min(w+.65,2*room);
      const y=grade(d,w/2+.17), height=Math.min(h,ceiling-y-.27);
      if (height>1.55 && reserve(d,canopy/2,y,y+height+.27))
        doors.push([d,w,height,y,canopy]);
    }
    for (const [d,w,h] of side.doors) doorway(d,w,h);
    const panes=[];
    for (const [d,y,width,height] of side.windows) {
      // Keep the measured center. The sill projects 12 cm on each side
      // and almost 10 cm below the pane. Reject slivers at wall ends.
      const w=Math.min(width,2*(Math.min(d,length-d)-.17));
      if (w<.28 || w<width*.75) continue;
      const floor=grade(d,w/2+.12)+.15;
      const h=Math.min(height,2*(ceiling-y-.075),2*(y-floor));
      if (h<.28 || h<height*.75) continue;
      panes.push({d,y,w,h,clipped:w<width || h<height});
    }
    // Prefer intact observations, preserving survey order within each group.
    panes.sort((a,b)=>a.clipped-b.clipped);
    for (const {d,y,w,h} of panes) {
      if (!reserve(d,w/2+.12,y-h/2-.0975,y+h/2+.075)) continue;
      // at() centers each box on the wall. Keep the backing and glass
      // at the 20 cm structure threshold or above so both survive trim
      // culling. Their visible faces are only 13 mm apart.
      const span=Math.min(w,h);
      const frame=Math.min(masonry?.074:.055,span*.085);
      const bar=Math.min(frame*.84,.028+span*.015);
      const ledge=Math.min(masonry?.096:.072,span*.13);
      at(d,y,w+2*frame,h+2*frame,surround,.2);
      at(d,y,w,h,pane,.226);
      // Lap the lower rail into the opening. The frame cannot peek out
      // below the sill, even on the smallest surviving pane.
      at(d,y-h/2-ledge*.42,w+frame*3,ledge,sill,masonry?.376:.316);
      const divisions=w>3.2?3:w>1.65?2:1;
      reportPane?.(d,y,w,h,divisions>1,h>1.6?y+h/2-Math.min(h*.34,masonry?.62:.48):null);
      for (let j=1;j<divisions;j++)
        at(d+w*(j/divisions-.5),y,bar,h+frame,sash,.256);
      if (h>1.6) {
        const head=Math.min(h*.34,masonry?.62:.48);
        at(d,y+h/2-head,w+frame,bar,sash,.274);
      }
    }
    // A guessed entrance cannot displace an observation or claim an
    // otherwise empty wall. Let the original survey draw empty faces.
    if (!occupied.length) return false;
    if (!doors.length && primary && length>4 && top-ground(length/2)>3.35) {
      // Keep the wide lobby entrance for public buildings. A narrow home
      // frontage only needs a single leaf when no mapped door is available.
      const single=p.estimated && !b.outlets?.length && b.height<=13 && length<12 &&
        (b.residential || !b.kind || ['building','house','residential','detached','terrace'].includes(b.kind));
      if (single) doorway(length/2,1.05,2.2);
      else doorway(length/2,2.25,2.85);
    }
    for (const [d,w,h,y,canopy] of doors) {
      reportDoor?.(d,w,h,y);
      const jamb=Math.min(masonry?.12:.09,w*.1);
      const rail=Math.min(.085,w*.065), split=h-Math.min(.54,h*.19);
      at(d,y+(h+jamb)/2,w+2*jamb,h+jamb,surround,.218);
      at(d,y+h/2,w,h,pane,.246);
      at(d,y+split,w+jamb,rail,sash,.29);
      if (w>1.55) at(d,y+split/2,rail,split,sash,.272);
      at(d,y+h+jamb,canopy,.15,sill,.88);
    }
    return true;
  }
  const fascia=shade(roof,.72), soffit=shade(wall,.68);
  function eaves(start,end,point,sign,tri,quad) {
    eaveBand(start,end,point,sign,tri,quad,roof,fascia,soffit,p.finish?.[1]===1);
  }
  return {wall,roof,finish,decorate,eaves,experimental:p.experimental===1,
    colour:edge=>faces.get(edge)?.colour ?? wall, signature};
}
