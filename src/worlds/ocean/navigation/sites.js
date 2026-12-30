import {t} from '../../../i18n.js';
export const diveSites=[
  ['ross',t('dive.ross','Ross Sea · Colossal squid'),-70,178],
  ['kelp',t('dive.kelp','Monterey · Giant kelp forest'),36.621,-121.955],
  ['keys',t('dive.keys','Florida Keys · Seagrass and reef'),24.55,-81.4],
  ['epr',t('dive.epr','East Pacific Rise · Hydrothermal vents'),9.83,-104.29],
  ['davidson',t('dive.davidson','Davidson Seamount · Deep coral'),35.72,-122.72],
  ['reef',t('dive.reef','Dive · Great Barrier Reef · Cairns'),-16.761667,145.968333],
  ['mariana',t('dive.mariana','Challenger Deep · Mariana Trench'),11.373,142.591],
  ['galapagos',t('dive.galapagos','Galápagos · Darwin Island'),1.66,-92.005],
  ['raja',t('dive.raja','Raja Ampat · Dampier Strait'),-.58,130.61],
  ['lostcity',t('dive.lostcity','Lost City · Mid-Atlantic Ridge'),30.124,-42.118],
  ['ningaloo',t('dive.ningaloo','Ningaloo Coast · Australia'),-22.05,113.84],
  ['socorro',t('dive.socorro','Socorro Island · Mexico'),18.72,-111.03],
  ['maldives',t('dive.maldives','Maldives · South Ari Atoll'),3.45,72.805],
  ['redsea',t('dive.redsea','Red Sea · Ras Mohammed'),27.715,34.275],
  ['azores',t('dive.azores','Azores · Faial Channel'),38.52,-28.58],
  ['monterey',t('dive.monterey','Dive · Monterey Bay Canyon'),36.8,-121.9],
  ['kona',t('dive.kona','Dive · Hawaiʻi · Kona Coast'),19.64,-156.06],
];

// The previous Cairns preset became shallower than dive clearance in GMRT.
// This affects the explicit map shortcut only, never a swimmer's location.
export function divePin(id,lat,lon){
  return id==='reef'?[lat+2.5/240,lon+1.75/240]:[lat,lon];
}
