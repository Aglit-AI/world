import {t} from '../../../i18n.js';

function stop(id,name,loc,yaw,pitch,terms){
  const buildingId='iran-'+id;
  return {buildingId,areaId:buildingId,name,loc,yaw,view:{pitch},resume:true,
    outdoor:true,tier:0,status:'draft',subjectFirst:true,category:'Trails',
    searchTerms:'iran ایران '+terms};
}
export const places=[
  stop('damavand',t('atlas.damavand','Mount Damavand · Mazandaran, Iran'),
    [35.95437,52.11034],Math.PI,-.24,'دماوند کوه دماوند alborz volcano crater Zahhak ضحاک'),
  stop('sabalan',t('atlas.sabalan','Sabalan Crater Lake · Ardabil, Iran'),
    [38.26693,47.83675],-3.10,-.27,'سبلان دریاچه سبلان savalan lake thermal springs aguas termales'),
  stop('alam-kuh',t('atlas.alamKuh','Alam-Kuh · Mazandaran, Iran'),
    [36.37569,50.96171],2.39,.14,'علم کوه علم‌کوه alam kuh alam kooh alborz Anjoman Iranian Alpine Club'),
  stop('stars',t('atlas.starsValley','Valley of Stars · Qeshm, Iran'),
    [26.87028,56.12361],0,.09,'دره ستارگان قشم stars valley hormozgan geopark Estareh Kafteh Staleh Kafteh fallen star estrella caída'),
  stop('kaluts',t('atlas.shahdad','Shahdad Kaluts · Lut Desert, Iran'),
    [30.787699,57.783641],.39,.09,'کلوت شهداد دشت لوت kalouts dasht e lut kerman yardangs wind erosion erosión eólica')
];
