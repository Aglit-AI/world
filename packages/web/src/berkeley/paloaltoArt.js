import {credit} from './artCredits.js'

const source='https://museum.stanford.edu/exhibitions/richard-serra-sequence'
const albers='https://www.albersfoundation.org/art/highlights/stanford-wall'
export const paloaltoArt={
  'stanford-wall-albers':{
    name:'Stanford Wall',artist:'Josef Albers',year:1980,model:'paloalto',
    type:'sculpture',material:'Brick, granite and steel',
    place:'East of the Oval, Stanford University, California',
    source:albers,reference:'https://api.drum.lib.umd.edu/server/api/core/bitstreams/952d44b2-2e25-44ab-92ba-b35efe461af5/content#page=100',
    mapPoint:'https://www.openstreetmap.org/node/12064311257',
    credits:[credit('josef-albers','sculptor',albers)],
    tags:['Stanford','Oval','Palm Drive','Roth Way','relief','wall','muro','granito'],
    center:[37.4309214,-122.1681511],view:[37.43090398,-122.16819325],pitch:-.062,
    width:16.5,height:2.75,depth:.305,radius:8.26,clearance:0,
    inspectionFootprint:[16.5,.33,-1.091021084],
    pose:[[-12.242,2.38,6.37],[0,1.36,0],51],
    hint:'Follow the path east of the Oval until you see short dark lines on pale brick.',
    fact:'Follow one dark line across the bricks until it stops. Josef Albers fitted steel rods into the horizontal joints. Walk around the end of the wall and the lines turn silver against black granite, folding into shapes that seem to come off the surface.',
    status:'draft',trainingEligible:false
  },
  'stanford-serra-sequence':{
    name:'Sequence',year:2006,artist:'Richard Serra',type:'sculpture',
    place:'Doris and Donald Fisher Terrace, Cantor Arts Center, Stanford University',
    material:'Weathering steel',model:'paloalto',source,
    reference:'https://www.sfmoma.org/artwork/FC.795/',
    surveySource:'https://www.moma.org/documents/moma_press-release_387134.pdf#page=3',
    survey:'SFMOMA dimensions 19.868 × 12.405 × 3.886 m. Plan, taper and stance estimated from Stanford terrace views.',
    credits:[credit('richard-serra','sculptor',source)],
    tags:['Stanford','Cantor Arts Center','North Lawn','California','Fisher Terrace','SFMOMA','spiral'],
    hint:'Follow the walk around the north side of the Cantor Arts Center to the rust-colored curves.',
    fact:'Try a different opening on your second walk through. Richard Serra joined two spirals so that one route opens into a pocket of sky and another winds through to the far side. Twelve steel plates make up the sculpture, which returned to Stanford in 2019.',
    center:[37.43331647,-122.17088163],view:[37.43326749,-122.17098087],
    height:3.886,radius:10.15,clearance:0,pitch:-.125,
    inspectionDisks:[[-3.19,-3.44,5.4],[0,0,3.1],[3.19,3.44,5.4]],
    pose:[[-16.5,12,13.8],[0,1.4,0],52]
  }
}
