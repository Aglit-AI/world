import { sampleGuide, sampleRange } from '../mechanics/materials/materials.js';
import { G } from '../core.js';
import { t } from '../i18n.js';
import { menuIcon } from '../ui/worldMenu.js';
import { creatureView } from './creatureView.js';
import { speciesGuide } from './speciesExam.js';
import { sightingsFor } from '../maps/sightingMap.js';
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
  const food = tab === 'foods';
  const title = food ? t('journal.foods','Foods') : fossils ? t('journal.fossils','Fossils') : tab === 'materials' ? t('journal.materials','Materials') : tab === 'art' ? t('journal.art','Art') :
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
  let model,lookup;
  function select(entry) {
    lookup?.abort();
    model?.dispose();
    selection[tab] = entry.id;
    for (const [i,button] of buttons.entries()) {
      button.setAttribute('aria-pressed',String(entries[i] === entry));
      if (entries[i] === entry) button.scrollIntoView({block:'nearest',inline:'nearest'});
    }
    const guide = fossils ? {scientific:entry.taxon} : tab === 'materials' ? sampleGuide(entry) : tab === 'art' || food ? {} : speciesGuide(entry);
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
    if(guide.details?.length){
      const list=node('ul');
      for(const line of guide.details)list.append(node('li','',line));
      bio.append(list);
    }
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
    const plant=entry.kind==='plant',catalog=plant&&Number.isSafeInteger(entry.catalog)?entry.catalog:undefined;
    const scientific=guide.scientific||(catalog?entry.id:'');
    const observations = !food && !fossils && G.sys.real && (tab==='materials' ? sampleRange(entry) :
      sightingsFor(entry.name,plant?{...guide,scientific,group:'Plantae'}:guide,catalog?'catalog_'+catalog:entry.id));
    // An authored garden may have only a saved label. Resolve the scientific
    // identity from the field guide, never from translated display text.
    const plantLookup=G.sys.real&&plant&&!guide.marineId&&scientific.includes(' ');
    if (guide.scientific === 'Sciurus niger') {
      bio.append(node('p','',t('guide.foxRange','Native to the central and eastern United States and parts of Canada and Mexico. Introduced populations also live in California.')));
    }
    if (observations||plantLookup) {
      const view = node('button','sighting-button',t('guide.real','Locations'));
      view.insertAdjacentHTML('afterbegin',menuIcon('Map'));
      bio.append(view);
      if(!plantLookup)view.onclick=()=>openRegion(observations);
      else{
        const status=node('small');
        status.setAttribute('role','status');bio.append(status);
        view.onclick=async()=>{
          const {signal}=lookup=new AbortController();
          view.disabled=true;status.textContent=t('guide.locationsLoading','Loading locations…');
          try{
            const {journalRange}=await import('../wildlife/distribution.js');
            const group='Plantae';
            const {id,areas}=await journalRange({scientific,group,local:catalog},signal);
            if(signal.aborted||!view.isConnected)return;
            const region=sightingsFor(entry.name,{...guide,scientific,group,areas},id);
            if(region)openRegion(region);
            else status.textContent=t('guide.noLocations','No mapped areas are available for this species.');
          }catch(error){
            if(signal.aborted)return;
            if(observations)openRegion(observations);
            else status.textContent=t('guide.locationError','Locations could not load. Reopen the map to try again.');
          }finally{view.disabled=false}
        };
      }
    }
    page.replaceChildren(stage,bio);
    page.scrollTop = 0;
    const makeFigure = food ? async () => {
      const {foodFigure}=await import('../worlds/earth/food/foodModels.js');
      return stage.isConnected ? foodFigure(entry.id,true) : undefined;
    } : fossils ? async () => {
      if(entry.id==='bio-skull'){
        const {skullPair}=await import('../worlds/earth/districts/koshlandSkulls.js');
        return stage.isConnected ? skullPair() : undefined;
      }
      const { specimenFigure } = entry.id.startsWith('ucmp-')
        ? await import('../worlds/earth/districts/wallaceAtrium.js') : await import('../worlds/earth/districts/deepTime.js');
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
  return () => {lookup?.abort();model?.dispose()};
}
