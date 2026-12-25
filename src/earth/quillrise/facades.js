// One batch per material per hall, built and released with the streamed campus.
// The walls correspond to halls.js. Keep entrances to both courtyards clear.
import { HALLS } from './halls.js';
import { kit, TAU } from './parts.js';

function hall(group, site) {
  const { box, rod, ring, lamp, leaves } = kit(group);
  const slab = site.id === 'q_evans', tile = site.id === 'q_soda';
  const wall = tile ? 'copper' : slab ? 'old' : 'stone';
  for (const [x,z,w,d,h] of site.wings) {
    if (h === undefined) {
      // Pimentel is a lecture drum with a deeply scalloped concrete roof.
      rod('dark', w, w, d+1, x, d/2-.5, z, 40);
      for (let i=0;i<32;i++) {
        const a=i*TAU/32, s=Math.sin(a), c=Math.cos(a);
        box('old', .46, 9.6, .8, s*w, 4.35, c*w, a);
        box('trim', 2.5, .55, 3.1, s*w, d-.3, c*w, a, -.17);
        if (i%2) box('lamp', 1.6, 2, .16, s*w, 6.65, c*w, a, 0, 0, false);
      }
      rod('slab', w+.3, w+1.4, .92, 0, d-.51, 0, 40);
      for (const s of [-1,1]) {
        box('copper', 2, 3.85, .2, s*1.08, 1.85, 12.3);
        box('brass', .15, 1.4, .23, s*.39, 1.82, 12.42);
      }
      ring('brass', 1.17, .09, 0, 5.3, 12.35);
      for (let i=0;i<3;i++) lamp(Math.sin(i*TAU/3)*1.17,5.3+Math.cos(i*TAU/3)*1.17,12.35,.54);
      continue;
    }
    box(wall,w,h+1,d,x,h/2-.5,z);
    box(tile?'copper':'trim',w+.75,.52,d+.75,x,h-.25,z);
    const levels = slab ? 10 : Math.floor(h/3.4);
    const bays = Math.max(2,Math.round(w/3.5)), step = w/bays;
    for (const sign of [-1,1]) {
      const face=z+sign*(d/2+.06);
      for (let row=0;row<levels;row++) {
        const y=(row+.55)*(h-.6)/levels;
        box('dark',w-.5,1.85,.15,x,y,face,0,0,0,false);
        for (let k=0;k<bays;k++) {
          const a=x-w/2+step*(k+.5);
          if ((k*3+row*7)%5===0) box('lamp',step*.65,1.35,.11,a,y,face+sign*.12,0,0,0,false);
        }
        box(slab?'copper':'slab',w+.18,.28,.46,x,y-1,face);
      }
      for (let k=0;k<=bays;k++) box(wall,slab ? .45 : .74,h-.48,.5,x-w/2+step*k,(h-.48)/2,face);
      for (let i=0;i<3;i++) box(tile?'trim':'slab',.34,h-.56,.8,x+sign*w/2,h/2,z+(i-1)*d*.29);
    }
  }

  if (slab) {
    // Evans has narrow concrete ribs and continuous recessed strips of glass.
    for (const s of [-1,1]) box('slab',2.45,31.4,1.3,s*11.15,15.65,8.4);
    box('copper',18,.38,3.2,0,4.28,9.2);
  } else if (tile) {
    // Green tile wings around an open alcove with a glass bridge above it.
    box('copper',16.5,3,4,0,10,8);
    box('dark',16,1.9,.2,0,10,10);
    for (let i=-3;i<=3;i++) box('trim',.2,2.4,.34,2*i,10,10.1);
    for (const s of [-1,1]) {
      box('brass',.44,12,1,s*8.4,7,12.5);
      lamp(6.7*s,7.6,9,1.45);
    }
  } else if (site.id === 'q_dwinelle') {
    // Uneven rooflines surround the courtyard. The south passage stays open.
    for (const s of [-1,1]) {
      lamp(s*3.3,4.7,13,1.4);
      for(let i=0;i<4;i++) leaves(s*(4.8+i*1.4),.66,13.6,.87,.58,i%2?'leaf':'bloom');
    }
    ring('brass',3.02,.16,0,6.2,12,0,0,Math.PI);
  } else if (site.id === 'q_hearst') {
    // Three monumental arches with radial fanlights at the mining school.
    for (const x of [-5,0,5]) {
      box('dark',4.5,9,.75,x,4.4,6.7);
      ring('trim',2.27,.26,x,8.85,7.15,0,0,Math.PI);
      for (const dx of [-1,0,1]) box('lamp',.68,4.7,.26,x+dx,6.25,7.13,0,0,0,false);
      for (let i=-2;i<=2;i++) box('brass',.12,2,.2,x+Math.sin(i*.56),8.85+Math.cos(i*.56),7.24,0,0,-i*.56);
    }
  } else {
    // Wheeler's south portico and fluted columns.
    for(let i=-3.5;i<=3.5;i++) {
      const x=i*2.85;
      rod('trim',.44,.54,9.6,x,4.8,10,10);
      for(const y of [.29,9.5]) box('slab',1.4,.55,1.4,x,y,10);
    }
    box('trim',23,1,2.5,0,10,10);
    box('stone',24,.56,3,0,10.77,10);
  }
  if(site.id!=='q_dwinelle') {
    const z=tile ? -.25 : slab ? 8.85 : site.id==='q_hearst' ? 7.3 : 9.4;
    box('wood',3.65,3.95,.3,0,1.96,z);
    for (const s of [-1,1]) box('brass',.16,1.1,.25,s*.3,1.8,z+.16);
  }
}

export const HALL_BUILDERS = Object.fromEntries(HALLS.map(site => [site.id, group => hall(group,site)]));
