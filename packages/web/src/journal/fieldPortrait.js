// Reuse the game's single offscreen photo studio. Render at most one visible
// model per frame. Only small encoded portraits survive after the model is freed.
import { dressable } from '../pets/outfits.js';
import { G } from '../core.js';
import { nativeSpecies } from '../wildlife/nativeSpecies.js';
import { fieldSketch } from './fieldSketch.js';
import { menuIcon } from '../ui/worldMenu.js';

const cache = new Map(), pending = [];
let running = false;
let visible;
function observe(box) {
  // The observer is created only on clients, on first opening a gallery.
  visible ||= new IntersectionObserver(onVisible);
  visible.observe(box);
}
function onVisible(rows) {
  for (const row of rows) if (row.isIntersecting) {
    visible.unobserve(row.target);
    pending.push(row.target);
  }
  if (!running && pending.length) { running = true; requestAnimationFrame(next); }
}
const requests = new WeakMap();

function show(box, url) {
  const img = new Image();
  img.alt = '';
  img.draggable = false;
  img.onload = () => box.replaceChildren(img);
  img.src = url;
}
// A discovery shouldn't flash another species while its model is loading.
function placeholder(entry) {
  return ['art','fossil','material'].includes(entry.kind)
    ? fieldSketch(entry) : menuIcon('Journal');
}
export function portrait(entry) {
  const box = document.createElement('span');
  box.className = 'field-portrait';
  box.setAttribute('aria-hidden', 'true');
  if (entry.image) { show(box, entry.image); return box; }
  const { id, kind } = entry;
  const look = entry.look ?? currentLook(id);
  const {form,catalog,taxon,row,name}=entry;
  const key = JSON.stringify([kind,id,form,catalog,look,taxon]);
  if (cache.has(key)) { show(box, cache.get(key)); return box; }
  if (kind !== 'pet') box.innerHTML = placeholder(entry);
  if (kind === 'art') return box;
  requests.set(box, { id, kind, key, look, form, catalog, taxon, row, name });
  observe(box);
  return box;
}

// The photo studio hides flat ground shadows (<2 cm) and frames a subject
// with a minimum radius of 20 cm. A life-sized bee can be smaller than both.
// Fit only this disposable, single-mesh miniature, never a scene actor.
function fitMiniature(figure) {
  const obj=figure?.obj;
  if(!obj?.isMesh)return;
  if(!obj.geometry.boundingBox)obj.geometry.computeBoundingBox();
  const {min,max}=obj.geometry.boundingBox;
  const height=(max.y-min.y)*Math.abs(obj.scale.y);
  const span=Math.max((max.x-min.x)*Math.abs(obj.scale.x),height,(max.z-min.z)*Math.abs(obj.scale.z));
  if(!(span>0&&Number.isFinite(span)))return;
  if(span<.5||span>12||height<.02){
    obj.scale.multiplyScalar(1/span);
    if(height<span*.025)obj.rotation.x-=.32;
  }
}

async function next() {
  let box;
  while ((box = pending.shift())) {
    if (!box.isConnected) continue;
    const request = requests.get(box), { key } = request;
    try {
      if (!cache.has(key) && G.three?.renderer) {
        const { photographFigure } = await import('../buildings/creator/photo.js');
        if (!box.isConnected) continue;
        const figure=await fieldFigure(request);
        if(!box.isConnected||!G.three?.renderer){figure?.free();continue}
        if(request.kind!=='pet')fitMiniature(figure);
        const url = photographFigure(figure,request.kind==='pet');
        if (url) {
          if (cache.size >= 64) cache.delete(cache.keys().next().value);
          cache.set(key, url);
        }
      }
      if (cache.has(key)) show(box, cache.get(key));
    } catch (error) { console.warn('Unable to preview', request.id, error); }
    if (!cache.has(key) && !box.firstChild) box.innerHTML = placeholder(request);
    break;
  }
  if (pending.length) requestAnimationFrame(next);
  else running = false;
}

function currentLook(id) {
  if(dressable(id))return {...(id==='cat_horse'?G.sys.mount?.getLook():{}),outfit:G.world?.outfits?.[id]};
  return id==='pet_slime'?G.sys.pet?.getLook():null;
}
export async function fieldFigure(entry, signal = new AbortController().signal) {
  const { id, kind, look = currentLook(id) } = entry;
  if (kind === 'food') {
    const {foodFigure}=await import('../worlds/earth/food/foodModels.js');
    return signal.aborted?null:foodFigure(id);
  }
  if (kind === 'material') return (await import('./sampleFigure.js')).sampleFigure(id);
  if (kind === 'plant' && entry.row?.[4]==='plant' && entry.row[1]===id &&
      (entry.catalog===entry.row[0]||entry.catalog==null&&entry.form==='marine')) {
    const {illustrate}=await import('../wildlife/illustration.js');
    return signal.aborted?null:illustrate(entry.row,signal);
  }
  if (kind === 'plant' && Number.isSafeInteger(entry.catalog)) {
    const {hasPlantFigure,plantFigure}=await import('./plantFigure.js');
    if(hasPlantFigure(id))return plantFigure(entry);
    const { lifeReference,exactSpecies }=await import('../worlds/dwamptopia/creatures/wildlife/life.js');
    let row=entry.form==='marine'?(await (await import('../worlds/ocean/life/seaCatalog.js')).seaRow(entry.catalog,signal)):(await lifeReference(entry.catalog,signal))?.[0];
    if(!signal.aborted&&(row?.[1]!==id||row[4]!=='plant'))row=await exactSpecies(id,'Plantae',signal);
    if(row?.[1]===id&&row[4]==='plant'&&!signal.aborted)return (await import('../wildlife/illustration.js')).illustrate(row,signal);
  }
  if (kind === 'plant') return (await import('./plantFigure.js')).plantFigure(entry);
  if (kind === 'art') return (await import('./artFigure.js')).artFigure(entry);
  if (!entry.makeGeometry && /^catalog_\d+$/.test(id)) {
    let row=entry.row;
    if(!row||'catalog_'+row[0]!==id||row[1]!==entry.taxon){
      const { animalRow } = await import('../wildlife/distribution.js');
      if (signal.aborted) return null;
      row=await animalRow(id,signal);
    }
    if(!row&&entry.taxon&&!signal.aborted){
      const {exactSpecies}=await import('../worlds/dwamptopia/creatures/wildlife/life.js');
      const candidate=await exactSpecies(entry.taxon,'Animalia',signal);
      if(candidate&&'catalog_'+candidate[0]===id)row=candidate;
    }
    if (!row || signal.aborted) return null;
    const { illustrate } = await import('../wildlife/illustration.js');
    return signal.aborted ? null : illustrate(row,signal,!!entry.compact);
  }
  if (/^stray_[012]$/.test(id)) {
    const { makeFigure } = await import('../worlds/dwamptopia/settlements/strays/figure.js');
    const model = makeFigure(Number(id.slice(-1)));
    model.update(.016, { x:0, y:0, z:0, yaw:0, act:id==='stray_0'?'stand':'sit', k:0, v:0, vy:0, s:-1, n:0, ground:true }, {floor:() => 0});
    return { obj:model.root, free:() => model.dispose() };
  }
  if(id==='dolphin_cat'){
    const {plush}=await import('../pets/plush.js');
    const model=plush(id,look);
    return {obj:model.root,free:model.dispose};
  }
  if (id === 'campus_bee') {
    const THREE = await import('three');
    const { bee } = await import('../worlds/earth/districts/parks.js');
    const obj = new THREE.Group(), mesh = bee().mesh(obj);
    obj.scale.setScalar(5);
    return { obj, free(){ mesh.geometry.dispose(); mesh.material.dispose(); } };
  }
  if (kind === 'fish') {
    const { fishModel } = await import('../mechanics/fishing/gear.js');
    const obj = fishModel(id);
    obj.rotation.y = -.8;
    return { obj, free: () => obj.traverse(o => o.geometry?.dispose()) };
  }
  const def = nativeSpecies.get(id) || G.sys.real?.wildlife?.species(id)?.def;
  // Detailed catalogue art belongs to the guide. Examine uses the world rig.
  const taxon=id==='campus_peregrine_falcon'?'Falco peregrinus':def?.taxon;
  if (!entry.closeUp && ['Danaus plexippus','Aphelocoma californica','Turdus migratorius',
       'Junco hyemalis','Corvus brachyrhynchos','Falco peregrinus'].includes(taxon)) {
    const butterfly=taxon==='Danaus plexippus';
    const {illustrate}=await import('../wildlife/illustration.js');
    if(signal.aborted)return null;
    const row=[id,taxon,'','',butterfly?'animal':'bird',butterfly?'Insecta':'Aves','','',[],{}];
    const figure=await illustrate(row,signal);
    if(figure&&butterfly)figure.obj.rotation.x=-1.08;
    return figure;
  }
  if (entry.makeGeometry || def || id.startsWith('campus_') || id === 'dog' || id === 'cat' || id === 'bird') {
    const THREE = await import('three');
    const { wildlifeModel, peregrine } = await import('../worlds/earth/ecology/wildlifeModels.js');
    const geo = entry.makeGeometry ? entry.makeGeometry() : def ? wildlifeModel(def) : id === 'campus_peregrine_falcon' ? peregrine() :
      (await import('../worlds/earth/regions/us/berkeley/campusPets.js')).campusPetGeometry(id);
    if (!geo) return null;
    const Material = entry.closeUp ? THREE.MeshToonMaterial : THREE.MeshStandardMaterial;
    const paint = new Material({ vertexColors:true });
    const obj = new THREE.Mesh(geo, paint);
    if(!entry.makeGeometry)obj.scale.setScalar(def?.size??1);
    return { obj, free() { geo.dispose(); paint.dispose(); } };
  }
  const { KIND } = await import('../worlds/dwamptopia/creatures/wildlife/kinds.js');
  if (Object.hasOwn(KIND, id)) {
    const { makeKit, assemble } = await import('../worlds/dwamptopia/creatures/wildlife/body.js');
    const kit = makeKit(KIND[id]), pet = assemble(KIND[id], kit, true);
    pet.shadow.visible = false;
    return { obj:pet.root, free() {
      for (const geo of Object.values(kit)) { geo.userData.far?.dispose(); geo.dispose(); }
    }};
  }
  let model;
  if (id === 'pet_slime' && look) {
    const { buildSlime } = await import('../pets/model.js');
    model = buildSlime(look);
  } else {
    const { buildMount, mountLook, companion } = await import('../mechanics/mount/companion.js');
    if (!dressable(id) && !companion(id)) return null;
    model = buildMount(mountLook(look, id));
    if (model.ready) await model.ready;
  }
  if (model.shadow) model.shadow.visible = false;
  return { obj:model.root, free: () => model.dispose() };
}
