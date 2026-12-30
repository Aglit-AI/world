// Offline only. With no arguments, print a component inventory for photo review.
// With a decisions file and a NEW output path, write a candidate facade package.
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';

const args = process.argv.slice(2);
if (args.length !== 0 && args.length !== 2)
  throw Error('Usage: node tools/review-existing-facades.mjs [decisions.json candidate.json]');
const read = path => JSON.parse(readFileSync(path,'utf8'));
const data = file => read(new URL('../src/worlds/earth/districts/'+file+'.json', import.meta.url));
const facades = data('generatedFacades');
const buildings = data('model').buildings;
const components = new Map();

// Rank diagonal repetitions for inspection. Stairwell windows can be perfectly
// genuine, and internal flights may also be invisible to this heuristic.
function diagonals(boxes) {
  const sorted = boxes.slice().sort((a,b)=>a.dm[0]-b.dm[0]);
  const runs = [];
  for (const [i,a] of sorted.entries()) {
    const [x,y,w,h] = a.dm;
    const similar = ([,,width,height]) =>
      Math.abs(width-w)<=w*.35 && Math.abs(height-h)<=h*.35;
    for (const b of sorted.slice(i+1)) {
      const dx = b.dm[0]-x, dy = b.dm[1]-y;
      if (dx>45) break;
      if (dx<4 || Math.abs(dy)<3 || Math.abs(dy)>22 || !similar(b.dm)) continue;
      for (const c of sorted.slice(i+2)) {
        if (Math.abs(c.dm[0]-x-2*dx)<=dx*.25 &&
            Math.abs(c.dm[1]-y-2*dy)<=Math.abs(dy)*.3 && similar(c.dm))
          runs.push([a.id,b.id,c.id]);
      }
    }
  }
  return runs;
}

const inventory = facades.map(record=>{
  const [x,z,profile] = record;
  const matches = buildings.filter(b=>b.x===x && b.z===z);
  if (matches.length!==1) throw Error('Ambiguous footprint '+[x,z]);
  const building = matches[0];
  const revision = createHash('sha256').update(JSON.stringify([building,record])).digest('hex');
  const walls = profile.learned.map(([ring,edge,windows],row)=>{
    const boxes = windows.map((dm,index)=>{
      const id = [x,z,row,index].join('/');
      if (components.has(id)) throw Error('Duplicate '+id);
      components.set(id,{revision,dm});
      return {id,dm};
    });
    return {ring,edge,boxes,reviewOnly:diagonals(boxes)};
  });
  return {x,z,name:building.name,revision,walls};
});

if (!args.length) {
  console.log(JSON.stringify(inventory,null,2));
} else {
  const decisions = read(args[0]);
  if (!Array.isArray(decisions) || !decisions.length) throw Error('Expected review records');
  const removed = new Set();
  for (const d of decisions) {
    const target = components.get(d.id);
    if (!target || target.revision!==d.revision || removed.has(target.dm))
      throw Error('Unknown, duplicate or stale component '+d.id);
    const fields = [d.reviewer,d.frontView,d.secondView,d.depthEvidence,d.glazingEvidence];
    if (d.action!=='remove-false-pane' || fields.some(v=>typeof v!=='string'||!v.trim()) ||
        d.frontView.trim()===d.secondView.trim() || d.activeLayerVerified!==true)
      throw Error('Incomplete review for '+d.id);
    removed.add(target.dm);
  }
  for (const [x,z,p] of facades) {
    for (const row of p.learned) row[2] = row[2].filter(box=>!removed.has(box));
    if (!p.learned.some(row=>row[2].length)) throw Error('Cannot empty facade '+[x,z]);
  }
  writeFileSync(args[1],JSON.stringify(facades)+'\n',{flag:'wx'});
}
