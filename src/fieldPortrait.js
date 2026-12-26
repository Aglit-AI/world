// Reuse the game's single offscreen photo studio. Render at most one visible
// model per frame. Only small encoded portraits survive after the model is freed.
import { G } from './core.js';
import { nativeSpecies } from './wildlife/nativeSpecies.js';
import { fieldSketch } from './fieldSketch.js';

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
export function portrait(entry) {
  const box = document.createElement('span');
  box.className = 'field-portrait';
  box.setAttribute('aria-hidden', 'true');
  if (entry.image) { show(box, entry.image); return box; }
  const { id, kind } = entry;
  const look = currentLook(id);
  const key = id + ':' + JSON.stringify(look);
  if (cache.has(key)) { show(box, cache.get(key)); return box; }
  if (kind !== 'pet') box.innerHTML = fieldSketch(entry);
  if (kind === 'art') return box;
  requests.set(box, { id, kind, key, look });
  observe(box);
  return box;
}

async function next() {
  let box;
  while ((box = pending.shift())) {
    if (!box.isConnected) continue;
    const request = requests.get(box), { key } = request;
    try {
      if (!cache.has(key) && G.three?.renderer) {
        const { photographFigure } = await import('./creator/photo.js');
        if (!box.isConnected) continue;
        const url = photographFigure(await fieldFigure(request));
        if (url) {
          if (cache.size >= 64) cache.delete(cache.keys().next().value);
          cache.set(key, url);
        }
      }
      if (cache.has(key)) show(box, cache.get(key));
    } catch (error) { console.warn('Unable to preview', request.id, error); }
    if (!cache.has(key) && !box.firstChild) box.innerHTML = fieldSketch(request);
    break;
  }
  if (pending.length) requestAnimationFrame(next);
  else running = false;
}

function currentLook(id) {
  return id === 'pet_slime' ? G.sys.pet?.getLook() : id === 'cat_horse' ? G.sys.mount?.getLook() : null;
}
export async function fieldFigure(entry) {
  const { id, kind, look = currentLook(id) } = entry;
  if (kind === 'plant') return (await import('./plantFigure.js')).plantFigure(entry);
  if (kind === 'art') return (await import('./artFigure.js')).artFigure(entry);
  if (/^stray_[012]$/.test(id)) {
    const { makeFigure } = await import('./strays/figure.js');
    const model = makeFigure(Number(id.slice(-1)));
    model.update(.016, { x:0, y:0, z:0, yaw:0, act:'sit', k:0, v:0, vy:0, s:-1, n:0, ground:true }, {floor:() => 0});
    return { obj:model.root, free:() => model.dispose() };
  }
  if (id === 'campus_bee') {
    const THREE = await import('three');
    const { bee } = await import('./berkeley/parks.js');
    const obj = new THREE.Group(), mesh = bee().mesh(obj);
    obj.scale.setScalar(5);
    return { obj, free(){ mesh.geometry.dispose(); mesh.material.dispose(); } };
  }
  if (kind === 'fish') {
    const { fishModel } = await import('./fishing/gear.js');
    const obj = fishModel(id);
    obj.rotation.y = -.8;
    return { obj, free: () => obj.traverse(o => o.geometry?.dispose()) };
  }
  const def = nativeSpecies.get(id) || G.sys.real?.wildlife?.species(id)?.def;
  if (def || id.startsWith('campus_')) {
    const THREE = await import('three');
    const { wildlifeModel, peregrine } = await import('./berkeley/wildlifeModels.js');
    const geo = def ? wildlifeModel(def) : id === 'campus_peregrine_falcon' ? peregrine() :
      (await import('./berkeley/campusPets.js')).campusPetGeometry(id);
    if (!geo) return null;
    const paint = new THREE.MeshStandardMaterial({ vertexColors:true });
    const obj = new THREE.Mesh(geo, paint);
    obj.scale.setScalar(4);
    return { obj, free() { geo.dispose(); paint.dispose(); } };
  }
  const { KIND } = await import('./wildlife/kinds.js');
  if (Object.hasOwn(KIND, id)) {
    const { makeKit, assemble } = await import('./wildlife/body.js');
    const kit = makeKit(KIND[id]), pet = assemble(KIND[id], kit, true);
    pet.shadow.visible = false;
    return { obj:pet.root, free() {
      for (const geo of Object.values(kit)) { geo.userData.far?.dispose(); geo.dispose(); }
    }};
  }
  let model;
  if (id === 'pet_slime' && look) {
    const { buildSlime } = await import('./pet/model.js');
    model = buildSlime(look);
  } else {
    const { buildMount, mountLook, companion } = await import('./mount/companion.js');
    if (id !== 'cat_horse' && id !== 'winged_buffalo' && !companion(id)) return null;
    model = buildMount(mountLook(look, id));
  }
  if (model.shadow) model.shadow.visible = false;
  return { obj:model.root, free: () => model.dispose() };
}
