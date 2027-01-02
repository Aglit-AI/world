import {htmlText as msg, t} from './i18n.js';
import {materialCredits} from './materialSources.js';

// Keep the tile provider visible on the map even when this disclosure is closed.
export function mapCredits(){
  return `<p><b>${msg('map.sources','Map data')}</b>
      <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">© OpenStreetMap contributors</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL 1.0</a>) ·
      <a href="https://doi.org/10.6084/m9.figshare.31569370.v2" target="_blank" rel="noopener">Hanyu Yin · BMAT v2</a> (adapted, <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) ·
      <a href="https://docs.overturemaps.org/attribution/" target="_blank" rel="noopener">© Overture Maps Foundation</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>) ·
      <a href="https://doi.org/10.2905/85005901-3A49-48DD-9D19-6261354F56FE" target="_blank" rel="noopener">© European Commission JRC · Pesaresi &amp; Politis · GHS-BUILT-H R2023A (2018 → 400 m)</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · <a href="https://www.mlit.go.jp/plateau/" target="_blank" rel="noopener">MLIT PLATEAU</a> (modified) · <a href="https://photon.komoot.io/" target="_blank" rel="noopener">Photon</a> ·
      <a href="https://www.geonames.org/" target="_blank" rel="noopener">GeoNames</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) ·
      <a href="https://openfreemap.org/" target="_blank" rel="noopener">OpenFreeMap</a> · <a href="https://openmaptiles.org/" target="_blank" rel="noopener">© OpenMapTiles</a></p>
    <p><b>${msg('map.terrain','Terrain and imagery')}</b>
      <a href="https://www.gebco.net/data-products/undersea-feature-names" target="_blank" rel="noopener">IHO-IOC GEBCO Gazetteer of Undersea Feature Names</a> · GEBCO 2020 · Mapzen Terrarium · <a href="https://www.gmrt.org/" target="_blank" rel="noopener">GMRT Synthesis</a> (CC BY 4.0) ·
      Roof colours adapted from <a href="https://www.pdok.nl/-/luchtfoto-2025-nu-beschikbaar-bij-pdok" target="_blank" rel="noopener">Beeldmateriaal Nederland · Het Waterschapshuis / PDOK</a> and <a href="https://pnoa.ign.es/pnoa-imagen/ortofotos-pnoa-maxima-actualidad" target="_blank" rel="noopener">Ortofoto PNOA Máxima Actualidad © Sistema Cartográfico Nacional · IGN España / scne.es</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · <a href="https://www.swisstopo.admin.ch/en/orthoimage-swissimage-10" target="_blank" rel="noopener">© swisstopo · SWISSIMAGE</a> · <a href="https://www.usgs.gov/3d-elevation-program" target="_blank" rel="noopener">USGS 3DEP / The National Map</a> · © IGN France <a href="https://www.data.gouv.fr/datasets/bd-ortho-r" target="_blank" rel="noopener">BD ORTHO</a> / <a href="https://www.data.gouv.fr/datasets/rge-alti-r" target="_blank" rel="noopener">RGE ALTI</a> (modified) ·
      <a href="https://maps.gsi.go.jp/development/ichiran.html" target="_blank" rel="noopener">地理院タイル · GSI Japan seamless aerial imagery</a> (modified) · <a href="https://github.com/tilezen/joerd/blob/master/docs/attribution.md" target="_blank" rel="noopener">Mapzen</a></p>
    <p><b>${msg('map.conditions','Weather and transport')}</b>
      Weather adapted from <a href="https://api.met.no/" target="_blank" rel="noopener">MET Norway</a> (<a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a>) · <a href="https://www.weather.gov/" target="_blank" rel="noopener">NWS</a> · GTFS via <a href="https://mobilitydatabase.org/" target="_blank" rel="noopener">MobilityData</a> ·
      <a href="https://mvgo.org/developers/" target="_blank" rel="noopener">MVgo</a> (<a href="https://opendatacommons.org/licenses/by/1-0/" target="_blank" rel="noopener">ODC-BY</a>) ·
      Aircraft © <a href="https://www.adsb.lol/" target="_blank" rel="noopener">adsb.lol contributors</a> (<a href="https://opendatacommons.org/licenses/odbl/1-0/" target="_blank" rel="noopener">ODbL</a>, delayed, landings inferred) · Signal timing simulated</p>`;
}

export function speciesCredits(source){
  source('Natural Earth · 1:110m','https://www.naturalearthdata.com/');
  source('iNaturalist','https://www.inaturalist.org/');
  source('Bánki et al. · Catalogue of Life 2026 Base · CC BY 4.0','https://doi.org/10.48580/dgzzv');
  source('GBIF · CC0','https://www.gbif.org/occurrence/search');
  source('M. Trekels (2026) · Global Biodiversity Data Cube v2 · CC BY 4.0','https://doi.org/10.5281/zenodo.18474988');
  source('GBIF · 2026-01-05','https://doi.org/10.15468/dl.7q6xex');
  source(t('heat.sample','Sampled records · 1950–2025'),new URL('../assets/species/cube-credits.json',import.meta.url));
  source('GeoNames · CC BY 4.0','https://www.geonames.org/');
  source('Imani et al. (2026) · eBird · Cornell Lab of Ornithology · GBIF','https://doi.org/10.15468/aomfnb');
  source('CC BY 4.0','https://creativecommons.org/licenses/by/4.0/');
  source('eBird + GBIF',new URL('../assets/species/bird-credits.json',import.meta.url));
  source('OBIS · UNESCO',new URL('../assets/species/obis-credits.json',import.meta.url));
  source('OBIS · speciesgrids',new URL('../assets/species/sea-credits.json',import.meta.url));
}

export function journalCredits(artworks){
  const page=document.createElement('section');
  page.className='scroll journal-credits';
  page.tabIndex=0;
  page.setAttribute('aria-label',t('journal.credits','Credits & Licenses'));
  page.innerHTML=mapCredits();

  function group(title){
    const details=document.createElement('details');
    const summary=document.createElement('summary');
    summary.textContent=title;
    details.append(summary);
    page.append(details);
    return details;
  }
  function link(parent,label,url){
    const a=document.createElement('a');
    a.textContent=label;
    a.href=url;
    a.target='_blank';
    a.rel='noopener noreferrer';
    parent.append(a);
  }
  const nature=group(t('credits.nature','Species and observations'));
  speciesCredits((label,url)=>link(nature,label,url));
  const materials=group(t('credits.materials','Materials and fossils'));
  for(const [url,label] of materialCredits()) link(materials,label,url);
  const art=group(t('credits.art','Public art and contributors'));
  for(const work of Object.values(artworks)){
    const people=(work.credits||[]).filter(person=>person?.name && /^https?:\/\//.test(person.source));
    if(!people.length && !/^https?:\/\//.test(work.source)) continue;
    const row=document.createElement('div');
    const title=work.name || work.title;
    if(/^https?:\/\//.test(work.source)) link(row,title,work.source);
    else row.append(title);
    for(const person of people){
      row.append(' · ');
      link(row,person.name,person.source);
    }
    art.append(row);
  }
  const places=group(t('credits.places','Place descriptions and building data'));
  link(places,'Wikipedia · CC BY-SA 4.0','https://www.wikipedia.org/');
  link(places,'CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/');
  link(places,'Wikidata · CC0','https://www.wikidata.org/');
  return page;
}
