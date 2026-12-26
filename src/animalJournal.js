import { G } from './core.js';
import { t } from './i18n.js';
import { menuIcon } from './worldMenu.js';
import { creatureView } from './creatureView.js';
import { creatureGuide } from './creatureGuide.js';
import { plantGuide } from './plantFigure.js';
import { sightingsFor } from './sightingMap.js';

function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  if (tag === 'button') n.type = 'button';
  return n;
}

// One selected model, even in a long collection. Keep the list text only.
export function fieldGuide(host, tab, entries, selection, openRegion, visitArt) {
  const root = node('section','animal-book');
  const index = node('nav','animal-index scroll');
  const title = tab === 'art' ? t('journal.art','Art') :
    tab === 'plants' ? t('journal.plants','Plants') : t('journal.animals','Animals');
  index.setAttribute('aria-label', title);
  const page = node('article','animal-page scroll');
  const buttons = entries.map(entry => {
    const button = node('button','animal-choice',entry.name);
    button.onclick = () => select(entry);
    index.append(button);
    return button;
  });
  root.append(index,page);
  host.append(root);
  let model;
  function select(entry) {
    model?.dispose();
    selection[tab] = entry.id;
    for (const [i,button] of buttons.entries()) {
      button.setAttribute('aria-pressed',String(entries[i] === entry));
      if (entries[i] === entry) button.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    const guide = tab === 'plants' ? plantGuide(entry.id) : tab === 'art' ? {} : creatureGuide(entry);
    const stage = node('div','animal-stage');
    const bio = node('div','animal-bio');
    const name = node('h2','',entry.name);
    bio.append(name);
    if (guide.scientific) bio.append(node('i','animal-scientific',guide.scientific));
    if (guide.description || entry.note) bio.append(node('p','',guide.description || entry.note));
    const facts = node('dl');
    function fact(label, value) {
      if (!value) return;
      facts.append(node('dt','',label),node('dd','',value));
    }
    fact(t('guide.habitat','Habitat'),guide.habitat);
    const owned = tab === 'animals' && (G.world?.pets?.list?.find(p => p.k === entry.id)?.n ||
      (G.world?.stable && G.sys.mount?.stableInfo?.().find(p => p.id === entry.id)?.name));
    if (owned && owned !== entry.name) fact(t('guide.pet','Your pet'),owned);
    if (entry.kind === 'fish') fact(t('guide.catches','Fishing log'),entry.detail);
    else if (tab === 'art') {
      if (!entry.note && entry.detail && entry.detail !== title) bio.append(node('p','',entry.detail));
      if (entry.destination && visitArt && G.sys.real?.visitArt) {
        const travel = node('button','sighting-button',t('common.teleport','Teleport'));
        travel.setAttribute('aria-label',t('art.teleport','Teleport to {name}',{name:entry.name}));
        travel.onclick = () => visitArt(entry.destination);
        bio.append(travel);
      }
    } else fact(t('guide.sighting','First recorded'),entry.place);
    bio.append(facts);
    const observations = G.sys.real && sightingsFor(entry.name,guide);
    if (guide.scientific === 'Sciurus niger') {
      bio.append(node('p','',t('guide.foxRange','Native to the central and eastern United States and parts of Canada and Mexico. Introduced populations also live in California.')));
    }
    if (observations) {
      const view = node('button','sighting-button',t('guide.real','Real-world sightings'));
      view.insertAdjacentHTML('afterbegin',menuIcon('Map'));
      view.onclick = () => openRegion(observations);
      bio.append(view);
    }
    if (guide.regions?.length && guide.scientific !== 'Sciurus niger') {
      bio.append(node('h3','',t('guide.nativeExamples','Examples in the native range')));
      const places = node('div','animal-regions');
      for (const region of guide.regions) {
        const link = node(G.sys.real ? 'button' : 'span','',region.name);
        if (G.sys.real) {
          link.insertAdjacentHTML('afterbegin',menuIcon('Map'));
          link.setAttribute('aria-label',t('guide.locate','Show {region} on the map',{region:region.name}));
          link.onclick = () => openRegion({name:entry.name,regions:guide.regions,selected:region});
        }
        places.append(link);
      }
      bio.append(places);
    }
    page.replaceChildren(stage,bio);
    page.scrollTop = 0;
    model = creatureView(stage,entry,() => {
      stage.replaceChildren(node('p','',t('guide.unavailable','Model unavailable')));
    });
    for (const side of [-1,1]) {
      const turn = node('button',side < 0 ? 'turn-left' : 'turn-right');
      turn.innerHTML = menuIcon('Next');
      turn.setAttribute('aria-label',side < 0 ? t('guide.left','Rotate left') : t('guide.right','Rotate right'));
      turn.onclick = () => model.rotate(side*Math.PI/6);
      stage.append(turn);
    }
  }
  select(entries.find(e => e.id === selection[tab]) || entries[0]);
  return () => model?.dispose();
}
