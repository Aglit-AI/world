import { sampleGuide, sampleRange } from './materials.js';
import { G } from './core.js';
import { t } from './i18n.js';
import { menuIcon } from './worldMenu.js';
import { creatureView } from './creatureView.js';
import { speciesGuide } from './speciesExam.js';
import { sightingsFor } from './sightingMap.js';
import { artMapButton } from './artCollection.js';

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
  const fossils = tab === 'fossils';
  const title = fossils ? t('journal.fossils','Fossils') : tab === 'materials' ? t('journal.materials','Materials') : tab === 'art' ? t('journal.art','Art') :
    tab === 'plants' ? t('journal.plants','Plants') : t('journal.animals','Animals');
  index.setAttribute('aria-label', title);
  if(tab==='materials' && G.sys.real){
    const browse=node('button','sighting-button',selection.browseSamples ?
      t('sample.mine','My records') : t('sample.browse','Browse materials'));
    browse.dataset.act='browseSamples';
    index.append(browse);
  }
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
    const guide = fossils ? {scientific:entry.taxon} : tab === 'materials' ? sampleGuide(entry) : tab === 'art' ? {} : speciesGuide(entry);
    const stage = node('div','animal-stage');
    const bio = node('div','animal-bio');
    const name = node('h2','',entry.name);
    bio.append(name);
    if(entry.nearby!==undefined){
      bio.append(node('strong','animal-breed',entry.nearby ?
        t('sample.near','In this region') : t('sample.away','In other regions')));
      if(!entry.recorded)bio.append(node('p','',t('sample.unseen','Unrecorded. Find a sample and choose Record, then Pick.')));
    }
    if (guide.breed) bio.append(node('strong','animal-breed',guide.breed));
    if (guide.scientific && guide.scientific !== entry.name) bio.append(node('i','animal-scientific',guide.scientific));
    if (guide.description || entry.note) bio.append(node('p','',guide.description || entry.note));
    const facts = node('dl');
    function fact(label, value) {
      if (!value) return;
      facts.append(node('dt','',label),node('dd','',value));
    }
    if(guide.family)fact(t('exam.familyLabel','Family'),guide.family);
    if(guide.depth)fact(t('exam.spottedDepth','First sighting depth'),guide.depth);
    if(guide.range)fact(t('exam.depthReports','Depth reports'),guide.range);
    if(guide.shoulder)fact(t('guide.modelHeight','Shoulder height in World'),guide.shoulder);
    if(guide.history)fact(t('guide.history','Origin and size'),guide.history);
    if(guide.length)fact(t('guide.modelLength','Model length'),guide.length);
    if(guide.span)fact(t('guide.modelSpan','Model wingspan'),guide.span);
    if(guide.surveyHeight)fact(t('guide.surveyHeight','Inventory height'),guide.surveyHeight);
    if(tab==='materials'){
      fact(t('sample.ground','Where to look'),guide.habitat);
    }else fact(t('guide.habitat','Habitat'),guide.habitat);
    if (entry.kind === 'fish') fact(t('guide.catches','Fishing log'),entry.detail);
    else if (tab === 'art' || fossils) {
      if (fossils) {
        fact(t('museum.period','Period'),entry.period);
        fact(t('museum.mount','Display'),entry.material);
        if(entry.accession)fact(t('museum.accession','Accession'),entry.accession);
      }
      if (!entry.note && entry.detail && entry.detail !== title) bio.append(node('p','',entry.detail));
      if (entry.destination && visitArt && G.sys.real?.map) {
        const show = node('button','sighting-button');
        artMapButton(show,entry.name,() => visitArt(entry.destination,entry.id,entry.name));
        bio.append(show);
      }
    } else fact(t('guide.sighting','First recorded'),entry.place);
    bio.append(facts);
    const observations = !fossils && G.sys.real && (tab==='materials' ? sampleRange(entry) : entry.kind==='plant'&&Number.isSafeInteger(entry.catalog) ? sightingsFor(entry.name,{scientific:entry.id},'catalog_'+entry.catalog) : sightingsFor(entry.name,guide,entry.id));
    if (guide.scientific === 'Sciurus niger') {
      bio.append(node('p','',t('guide.foxRange','Native to the central and eastern United States and parts of Canada and Mexico. Introduced populations also live in California.')));
    }
    if (observations) {
      const view = node('button','sighting-button',t('guide.real','Possible Locations'));
      view.insertAdjacentHTML('afterbegin',menuIcon('Map'));
      view.onclick = () => openRegion(observations);
      bio.append(view);
    }
    page.replaceChildren(stage,bio);
    page.scrollTop = 0;
    const makeFigure = fossils ? async () => {
      const { specimenFigure } = entry.id.startsWith('ucmp-')
        ? await import('./berkeley/wallaceAtrium.js') : await import('./berkeley/deepTime.js');
      return stage.isConnected ? specimenFigure(entry.id) : undefined;
    } : undefined;
    model = creatureView(stage,entry,() => {
      stage.replaceChildren(node('p','',t('guide.unavailable','Model unavailable')));
    },makeFigure);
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
