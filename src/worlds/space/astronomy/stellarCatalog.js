import {t} from '../../../i18n.js';

// Keep the five featured destinations consistent with their host records.
// Radii in solar units, effective temperatures in K. The three cool hosts
// use this build's NASA Exoplanet Archive composite values. Sirius A uses
// Bond et al. 2017 (doi:10.3847/1538-4357/aa6af8). Vega is oblate and its
// temperature varies with latitude. Leave its colour estimate labelled.
const references=new Map([
  ['Proxima Centauri',[.141,2900,'M','NASA Exoplanet Archive']],
  ["Barnard's Star",[.185,3195,'M','NASA Exoplanet Archive']],
  ['Ross 128',[.1967,3192,'M','NASA Exoplanet Archive']],
  ['Sirius',[1.711,9845,'A','Bond et al. (2017)']],
  ['Vega',[2.36,null,'A']]
]);
export const referenceStar=id=>references.get(id);

// D spectra in the shipped HYG names.json. This tiny subset avoids
// downloading the full spectral index on entry to a star's vicinity.
const degenerate=new Set([
  117955,117965,117968,117983,118002,118008,118009,118029,118040,118060,118072,118078,
  118086,118119,118124,118127,118150,118162,118173,118174,118184,118204,118219,118253,
  118270,118281,118293,118305,118311,118318,118323,118350,118359,118384,118397,118399,
  118400,118421,118424,118441,118442,118457,118458,118466,118478,118481,118495,118500,
  118501,118510,118542,118557,118582,118608,118642,118643,118650,118656,118661,118674,
  118678,118721,118729,118751,118770,118802,118809,118816,118834,118849,118850,118860,
  118872,118873,118902,118920,118922,118931,118970,118985,119006,119041,119070,119083,
  119085,119088,119096,119098,119107,119116,119130,119161,119184,119194,119214,119215,
  119222,119233,119235,119256,119277,119279,119295,119315,119326,119332,119338,119351,
  119364,119374,119375,119380,119393,119407,119410,119416,119430,119453,119456,119476,
  119531,119533,119536,119552,119565,119573,119580,119589,119596,119615
]);
export function identifyRemnant(b,host=b.id){
  if(b.type)return;
  if(host.startsWith('PSR ')){
    b.type='pulsar';b.radius=12;b.estimatedRadius=true;
  }else if(host.startsWith('WD ')||host==='DP Leo'||host==='ZTF J1230-2655'||host==='ZTF J1828+2308'||
      host==="Van Maanen's Star"||host==='Maru'||host.startsWith('HYG ')&&degenerate.has(+host.slice(4))){
    b.type='whiteDwarf';
    if(!b.radius||b.estimatedRadius){b.radius=6371;b.estimatedRadius=true;}
  }
}

export const isNeutronStar=b=>b.type==='pulsar'||b.type==='magnetar'||b.type==='neutron';
export function stellarName(b){
  if(b.type==='hole')return b.candidate?t('hole.candidate','Black hole candidate'):t('space.hole','Black hole');
  if(b.type==='whiteDwarf')return t('space.whiteDwarf','White dwarf');
  if(b.type==='magnetar')return t('star.magnetar','Magnetar');
  if(b.type==='neutron')return t('star.isolated','Isolated neutron star');
  if(b.type==='pulsar')return b.id==='PSR J0437-4715'?t('star.millisecond','Millisecond pulsar'):t('space.pulsar','Pulsar');
  if(b.giantCandidate)return t('star.giantCandidate','Red supergiant candidate');
  const spectral=referenceStar(b.id)?.[2];
  if(spectral==='M')return t('star.red','Red dwarf');
  if(spectral==='A')return t('star.a','A-type star');
  if(b.id==='Sun')return t('star.sun','G-type star');
  return b.spectrum||'';
}
export function starDetail(b){
  const name=stellarName(b);
  if(b.type==='pulsar'||b.type==='magnetar')
    return t('star.subtype','{kind} · Neutron star',{kind:name});
  return name;
}
