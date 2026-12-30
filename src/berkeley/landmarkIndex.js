import {worldAreas} from './worldLandmarkWalks.js';
import {districtAreas} from './districtSights.js';
import {sightAreas} from './popularLandmarks.js';
import {artAreas} from './artNeighborhoods.js';
// [latitude, longitude, lazy regional detail] in the Popular arrival frame.
const Europe=()=>import('./landmarkEurope.js');
const West=()=>import('./landmarkWest.js');
const East=()=>import('./landmarkEast.js');
const Pacific=()=>import('./landmarkPacific.js');
const South=()=>import('./landmarkSouth.js');
const Americas=()=>import('./landmarkAmericas.js');
const Squares=()=>import('./landmarkSquares.js');
// Overlapping load centres keep each 530 m district available as the player
// moves past its edge. landmarkDetail deduplicates the shared loader.
const blocks=[
  [46.050383,14.501651,()=>import('./landmarkBlock1.js')],
  [35.701316,139.413848,()=>import('./landmarkBlock2.js')],
  [-41.289771,174.779258,()=>import('./landmarkBlock3.js')],
  [53.349115,-6.260928,()=>import('./landmarkBlock4.js')],
  [51.220462,4.399969,()=>import('./landmarkBlock5.js')],
  [41.880259,-87.622395,()=>import('./landmarkBlock6.js')],
  [39.958452,-75.171074,()=>import('./landmarkBlock7.js')],
  [48.141469,17.108412,()=>import('./landmarkBlock8.js')],
  [42.360141,-71.089897,()=>import('./landmarkBlock9.js')],
  [47.370524,8.540694,()=>import('./landmarkBlock10.js')],
  [47.800737,13.042333,()=>import('./landmarkBlock11.js')],
  [-35.279791,149.130044,()=>import('./landmarkBlock12.js')],
  [51.180225,4.413202,()=>import('./landmarkBlock13.js')],
  [45.811795,15.978635,()=>import('./landmarkBlock14.js')],
  [44.970364,-93.289596,()=>import('./landmarkBlock15.js')],
  [40.433054,-3.687257,()=>import('./landmarkBlock16.js')],
  [60.39175,5.321731,()=>import('./landmarkBlock17.js')],
  [41.141654,-8.611925,()=>import('./landmarkBlock18.js')],
  [37.788697,-122.401554,()=>import('./landmarkBlock19.js')],
  [54.351061,18.649793,()=>import('./landmarkBlock20.js')],
  [55.860902,-4.23893,()=>import('./landmarkBlock21.js')],
  [48.891593,2.239671,()=>import('./landmarkBlock22.js')],
  [37.778715,-122.419034,()=>import('./landmarkBlock23.js')],
  [37.77114,-122.4678,()=>import('./landmarkBlock24.js')],
  [-22.909295,-43.178051,()=>import('./landmarkBlock25.js')],
  [37.840452,-122.290406,()=>import('./landmarkBlock26.js')],
  [45.196138,5.732637,()=>import('./landmarkBlock27.js')],
  [51.919731,4.479949,()=>import('./landmarkBlock28.js')],
  [56.948432,24.109762,()=>import('./landmarkBlock29.js')],
  [39.737946,-104.989288,()=>import('./landmarkBlock30.js')],
];
export const neighborhoods=[
  ...blocks.flatMap(([a,b,load])=>{
    const d=.0024,e=d/Math.cos(a*Math.PI/180);
    return [[a,b,load],[a-d,b-e,load],[a-d,b+e,load],[a+d,b-e,load],[a+d,b+e,load]];
  }),
  ...artAreas,
  ...sightAreas,
  ...districtAreas,
  ...worldAreas,
  [41.89042638,12.4906233,Europe], // Colosseum · Rome
  [52.51635356,13.37879154,Europe], // Brandenburg Gate · Berlin
  [43.72221858,10.39662798,Europe], // Leaning Tower of Pisa · Pisa
  [41.00812025,28.97899042,Europe], // Hagia Sophia · Istanbul
  [37.97169136,23.72594213,Europe], // Parthenon · Athens
  [50.0864888,14.4113397,Europe], // Charles Bridge · Prague
  [45.43403,12.33831,Europe], // Piazza San Marco · Venice
  [43.76967,11.25549,Europe], // Piazza della Signoria · Florence
  [41.00612,28.97562,Europe], // Sultanahmet Square · Istanbul
  [41.40309026,2.1747639,West], // Sagrada Família · Barcelona
  [51.50099671,-0.12361199,West], // Big Ben · London
  [51.50723827,-0.0767502,West], // Tower Bridge · London
  [51.17926321,-1.82479451,West], // Stonehenge · Wiltshire
  [50.94131,6.95676506,West], // Kölner Dom · Cologne
  [50.84672,4.35248,West], // Grand Place · Brussels
  [38.707591,-9.136518,West], // Praça do Comércio · Lisbon
  [37.37715,-5.98703,West], // Plaza de España · Seville
  [27.17356696,78.04205427,East], // Taj Mahal · Agra
  [18.92254644,72.83444798,East], // Gateway of India · Mumbai
  [28.55415785,77.25819024,East], // Lotus Temple · Delhi
  [25.19449008,55.27603657,East], // Burj Khalifa · Dubai
  [30.32279021,35.45211375,East], // Al-Khazneh · Petra
  [-1.28978093,36.82255797,East], // Kenyatta International Convention Centre · Nairobi
  [39.65436,66.97568,East], // Registan Square · Samarkand
  [13.41249641,103.86289716,Pacific], // Angkor Wat · Siem Reap
  [-7.60782552,110.20464222,Pacific], // Borobudur · Central Java
  [35.71036347,139.80808368,Pacific], // Tokyo Skytree · Tokyo
  [35.71164661,139.79642576,Pacific], // Kaminarimon Gate · Tokyo
  [25.03279539,121.56265325,Pacific], // Taipei 101 · Taipei
  [3.15700556,101.71293381,Pacific], // Petronas Twin Towers · Kuala Lumpur
  [-33.85798089,151.21460755,Pacific], // Sydney Opera House · Sydney
  [-36.84930329,174.76327456,Pacific], // Sky Tower · Auckland
  [1.2868302,103.854369,Pacific], // Merlion Park · Singapore
  [-37.81791,144.96922,Pacific], // Federation Square · Melbourne
  [-33.8605582,151.2130182,Pacific], // Circular Quay · Sydney
  [30.02999426,31.26007679,South], // Mosque of Muhammad Ali · Cairo
  [-25.77540695,28.1758064,South], // Voortrekker Monument · Pretoria
  [40.74933291,-73.98477804,Americas], // Empire State Building · New York
  [43.64119912,-79.38637555,Americas], // CN Tower · Toronto
  [-13.51697925,-71.97848447,Americas], // Catedral del Cusco · Cusco
  [-15.79733801,-47.87575185,Americas], // Catedral Metropolitana · Brasília
  [-34.6082844,-58.37135472,Americas], // Casa Rosada · Buenos Aires
  [-33.437811,-70.65121963,Americas], // Catedral Metropolitana · Santiago
  [-0.00217259,-78.45535398,Americas], // Mitad del Mundo · Quito
  [-12.04538,-77.03072,Americas], // Plaza de Armas · Lima
  [45.5077692,-73.5530628,Americas], // Place Jacques-Cartier · Montréal
  [38.88945,-77.03427,Americas], // Washington Monument · Washington DC
  [51.50807,-0.12808,Squares], // Trafalgar Square · London
  [34.6687272,135.5012699,Squares], // Ebisubashi Bridge · Osaka
];
