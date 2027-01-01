// North 19th opposite Baldwin Park. OpenStreetMap contributors via
// OpenFreeMap, z14 4770/6204. Street views May 2019 and October 2026.
// Estimated dimensions from the two balcony stacks and aerial roof outline.
import {preserved} from '../handmade.js';

const outline = [[3790,3673],[3843,3682],[3824,3797],[3770,3788],
  [3778,3739],[3799,3742],[3802,3720],[3782,3717]];
const id = 'north-19th-park-front';

function stock(h) {
  return !preserved(h) && !h.authored && !h.model && !h.campusArt &&
    !h.part && !h.lift && !h.profile && !h.tiered && !h.edited &&
    !h.reviewedShell && !h.roofHeight && !h.pitchedRoof && !h.surveyHeight &&
    !h.styleInfo && !h.interior && !h.openings?.length && !h.outlets?.length &&
    !h.tenants?.length && !h.entryId && !h.hidden && !h.draw &&
    h.height === 39 && h.rim?.length === 1 && h.rim[0].length === 8;
}

export function apply(data, frame, key, i, j) {
  if (i !== 4770 || j !== 6204) return;
  const unit = frame.span / 4096;
  const x0 = (i-frame.ox)*frame.span, z0 = (j-frame.oz)*frame.span;
  for (const cell of data.cells.values()) for (const h of cell.houses) {
    if (!stock(h) || h.mappedEntry || h.doorType || h.shape || h.levels ||
        (h.design && !['glass','masonry'].includes(h.design))) continue;
    const ring = h.rim[0];
    if (!outline.every(([u,v],k) =>
      Math.hypot((ring[k][0]-x0)/unit-u,(ring[k][1]-z0)/unit-v)<.05)) continue;
    if (cell.sites.some(s=>s.id===id) || data.authoredSpans?.some(s=>s.matchesSpan?.(h))) return;

    // East edge runs north to south. Keep a single shared street sill,
    // leaf pair and glazing pass. The pedestrian entry is north of centre.
    const [a,b] = ring[1], dx = ring[2][0]-a, dz = ring[2][1]-b;
    const len = Math.hypot(dx,dz);
    h.mappedEntry = [a+dx*.36,b+dz*.36];
    h.doorType = 'glass';
    h.design = 'masonry';
    h.shape = 'flat';
    h.colour ??= '#a16957';
    h.tile ??= '#586979';
    cell.sites.push({id,kind:'monument',x:h.x,z:h.z,detailTier:3,
      draw(site,ground,{tri}) {
        if (!stock(h) || h.rim[0] !== ring) return;
        const y = Number.isFinite(h.base) ? h.base : ground(h.x,h.z);
        const top = Number.isFinite(h.eave) ? h.eave : y+h.height;
        if (!(top-y>35 && top-y<41)) return;
        function sheet(p,q,r,s,color) {
          tri(p,q,r,color); tri(p,r,s,color);
          tri(r,q,p,color); tri(s,r,p,color);
        }
        // Mitred metal skirt follows both returns of the west recess.
        function inset(k,d,height) {
          const [x,z] = ring[k];
          const normal = n => {
            const u = ring[n][0]-x, v = ring[n][1]-z;
            return [-v/Math.hypot(u,v),u/Math.hypot(u,v)];
          };
          const [nx,nz] = normal((k+1)%8), [px,pz] = normal((k+7)%8);
          const scale = d/(1-nx*px-nz*pz);
          return [x+(nx-px)*scale,height,z+(nz-pz)*scale];
        }
        for (let k=0;k<8;k++) {
          const m = (k+1)%8;
          const p = inset(k,-.86,top+.17), q = inset(m,-.86,top+.17);
          const r = inset(m,3.7,top+1.72), s = inset(k,3.7,top+1.72);
          sheet(p,q,r,s,['#657e93','#738ca2','#829bad','#506477'][k%4]);
          sheet(p,q,inset(m,-.86,top-.12),inset(k,-.86,top-.12),'#344654');
          sheet(s,r,inset(m,3.7,top),inset(k,3.7,top),'#475767');
        }
        // Repeated projecting floors with open metal railings. Stay above
        // the double-height lobby and leave the paths and doors untouched.
        const pt = (u,v,w) => [a+(dx*u+dz*w)/len,v,b+(dz*u-dx*w)/len];
        const pitch = (top-y)/11;
        for (const center of [.32*len,.68*len]) for (let row=2;row<=9;row++) {
          const level = y+pitch*row;
          const l = center-1.95, r = center+1.95;
          const face = (u,v,lo,hi,w,color) =>
            sheet(pt(u,lo,w),pt(v,lo,w),pt(v,hi,w),pt(u,hi,w),color);
          sheet(pt(l,level,0),pt(r,level,0),pt(r,level,1.55),pt(l,level,1.55),'#bcb1a4');
          face(l,r,level-.18,level,1.55,'#e4dbca');
          face(l,r,level+.99,level+1.06,1.51,'#eee9da');
          for (let n=0;n<=12;n++) {
            const u = l+(r-l)*n/12;
            face(u-.022,u+.022,level,level+1,1.51,'#c9c8bf');
          }
          for (const u of [l,r]) {
            sheet(pt(u,level+.99,0),pt(u,level+.99,1.51),
              pt(u,level+1.06,1.51),pt(u,level+1.06,0),'#eee9da');
          }
        }
      }
    });
    return;
  }
}
