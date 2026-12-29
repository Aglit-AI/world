import {credit} from './artCredits.js'
// © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
// OSM way 568455193, four corners. The north approach is estimated.
// Source sizes refer to the Versailles marble. The Louvre lead replica,
// its pedestal and viewing position are estimates, not survey dimensions.
export const courroyaleArt={
  'courroyale-568455193':{
    name:'Louis XIV sous les traits de Marcus Curtius',
    artist:'Gian Lorenzo Bernini · François Girardon',year:1988,yearEvent:'installation of the lead replica',
    material:'Lead on a stone pedestal',type:'sculpture',place:'Cour Napoléon, Louvre, Paris, France',
    tags:['Louis XIV','Sun King','Roi Soleil','Statue équestre','Equestrian statue','Louvre Pyramid','Q18156060'],
    credits:[
      credit('gian-lorenzo-bernini','sculptor','https://sculptures-jardins.chateauversailles.fr/notice/notice.php?id=80'),
      credit('francois-girardon','sculptor','https://sculptures-jardins.chateauversailles.fr/notice/notice.php?id=80')
    ],
    hint:'West of the Louvre Pyramid, look for two hooves suspended above the paving.',
    fact:'Follow the flames under the horse up to the crest on the rider’s helmet. François Girardon reworked Bernini’s portrait of Louis XIV into the Roman hero Marcus Curtius. This lead cast came to the Louvre courtyard in December 1988. The marble is at Versailles.',
    source:'https://sculptures-jardins.chateauversailles.fr/notice/notice.php?id=79',
    dimensionsSource:'https://sculptures-jardins.chateauversailles.fr/notice/notice.php?id=80',
    mapPoint:'https://www.openstreetmap.org/way/568455193',
    survey:'Mapped pedestal outline. Height, details, facing and approach estimated from photographs and the Versailles original.',
    center:[48.8610669,2.334981825],view:[48.8611422,2.3348965],pitch:-.20,
    model:'courroyale',estimatedHeight:7.47,clearance:0,radius:1.95,
    buildingFootprint:[3.14,2.30,2.794],inspectionFootprint:[3.14,2.30,2.794],
    pose:[[-5.5,4.62,-11.25],[0,3.76,0],40],status:'draft',trainingEligible:false
  }
}
