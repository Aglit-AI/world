// Stanford's 2021 installation, distinct from the Helsinki work of 2022.
// Andrew Brodhead, overhead 0040 and pair 0039 on the artist's page.
// Offsets in east and south metres from the largest stone. Fitted to
// five SEQ planting beds, not the OSM label. Individual sizes estimated.
import {credit} from './artCredits.js'
export const disks=[
  [0,0,1.245],[1.27,-1.69,.79],[-3.47,36.61,.55],[-8.60,17.01,.64],
  [4.48,14.67,.57],[-28.05,6.34,.76],[-28.43,-5.83,.78],[-27.69,-4.92,.205],
  [16.06,.06,.84],[26.6,-3.72,.98],[25.23,-9.17,.72],[50.31,-11.58,.39]
]
const source='https://engineering.stanford.edu/news/new-installation-brings-public-art-science-engineering-quad'
const reference='https://alicjakwade.com/works/pars-pro-toto'
export const stanfordquadArt={
  'stanford-pars-pro-toto':{
    name:'Pars pro Toto',place:'Science and Engineering Quad, Stanford University, California',
    model:'stanfordquad',type:'sculpture',year:2021,artist:'Alicja Kwade',material:'Natural stone',
    credits:[credit('alicja-kwade','sculptor',reference)],source,reference,
    tags:['SEQ','Huang Engineering Center','Science & Engineering Quad','stone spheres','geology','esferas de piedra'],
    center:[37.42848114,-122.17464482],view:[37.42846587,-122.17458939],pitch:-.095,
    height:2.49,radius:52.2,clearance:0,inspectionDisks:disks,
    pose:[[5.2,1.87,2.1],[.43,1.02,-.68],46],
    hint:'Start with the gray and peach pair near the tree with curved seats. Look across the plaza for the other spheres.',
    fact:'Alicja Kwade tossed tiny spheres onto a model of the quad to decide where the twelve spheres would land. Their colors and veins come from stone from eight countries.',
    status:'draft',trainingEligible:false
  }
}
