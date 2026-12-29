import {credit} from './artCredits.js';

const source='https://newsroom.ucla.edu/stories/happy-35th-to-the-bruin';
const reference='https://alumni.ucla.edu/about-us/';

// UCLA Alumni gives the dimensions of the bronze without the stone base.
// OSM node 566579946. The plaza-facing alignment is a visual estimate.
const waterworks='https://newsroom.ucla.edu/magazine/inverted-fountain-howard-troller'
export const bruinplazaArt={
  'ucla-inverted-fountain':{
    name:'Inverted Fountain',artist:'Howard Troller',type:'fountain',year:1968,
    model:'bruinplaza',place:'Franz Hall Court, UCLA, Los Angeles',
    material:'Brick, stone and water',credits:[credit('howard-troller','designer',waterworks)],
    source:waterworks,reference:'https://www.asucla.ucla.edu/ucla/inverted-fountain-ucla',
    tags:['UCLA','Westwood','Pritzker Hall','Ostin Music Center','Knudsen Hall','Franz Hall','California','Fuente Invertida'],
    center:[34.070076915,-118.440787196],view:[34.07015801,-118.440787196],
    radius:7.7,width:15.4,height:.51,clearance:0,pitch:-.083,
    pose:[[-5,8.6,-10],[0,.05,.65],62],
    hint:'Find the low brick circle between the music buildings and Pritzker Hall.',
    fact:'Look for the uneven ring of stones around the waterfall. Howard Troller chose the stones in Claremont and set the well off center. Water travels in from the rim, then drops five feet into the opening.',
    status:'draft',trainingEligible:false
  },
  'ucla-the-bruin':{
    model:'bruinplaza',name:'The Bruin',artist:'Billy Fitzgerald',year:1984,
    place:'Bruin Plaza, UCLA, Los Angeles',type:'sculpture',material:'Bronze',
    height:1.8288,width:.9144,length:3.048,
    credits:[credit('billy-fitzgerald','sculptor',source),
      credit('ucla-alumni-association','donor',reference)],
    tags:['Bruin Bear','UCLA','Westwood Plaza','Los Angeles','oso','California'],
    mapAliases:['Bruin Bear','UCLA Bear','Bruin Plaza'],
    source,reference,
    hint:'Look along the low stone base toward the raised muzzle and parted jaws.',
    fact:'One front paw reaches forward while the opposite hind leg stretches back. Billy Fitzgerald captured that long stride in bronze. The UCLA Alumni Association unveiled this ten-foot bear on September 30, 1984, as a gift celebrating its fiftieth anniversary.',
    center:[34.0709416,-118.4450130],view:[34.0709668,-118.4449738],
    pose:[[3.68,1.74,-3.52],[0,1.23,0],47],pitch:-.06,
    radius:5.3,clearance:0,status:'draft',trainingEligible:false
  }
};
