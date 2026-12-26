import { G } from './core.js';
import { t } from './i18n.js';
import { menuIcon } from './worldMenu.js';
import { creatureView } from './creatureView.js';
import { creatureGuide } from './creatureGuide.js';

function node(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text) n.textContent = text;
  if (tag === 'button') n.type = 'button';
  return n;
}

// One selected model, even in a long collection. Keep the list text only.
export function animalJournal(host, entries, selection, openRegion) {
  const root = node('section','animal-book');
  const index = node('nav','animal-index scroll');
  index.setAttribute('aria-label', t('journal.animals','Animals'));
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
    selection.animal = entry.id;
    for (const [i,button] of buttons.entries()) {
      button.setAttribute('aria-pressed',String(entries[i] === entry));
      if (entries[i] === entry) button.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    const guide = creatureGuide(entry);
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
    const owned = G.world?.pets?.list?.find(p => p.k === entry.id)?.n ||
      G.sys.mount?.stableInfo?.().find(p => p.id === entry.id)?.name;
    if (owned && owned !== entry.name) fact(t('guide.pet','Your pet'),owned);
    if (entry.kind === 'fish') fact(t('guide.catches','Fishing log'),entry.detail);
    else fact(t('guide.sighting','First recorded'),entry.place);
    bio.append(facts);
    if (guide.regions?.length) {
      bio.append(node('h3','',t('guide.regions','Native range')));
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
  select(entries.find(e => e.id === selection.animal) || entries[0]);
  return () => model?.dispose();
}
