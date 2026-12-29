import {t} from '../i18n.js';

// Outdoor approaches on pedestrian polygons, OpenFreeMap 20261227,
// © OpenStreetMap contributors. Face the gate, theater and warehouse walk.
function arrival(city,buildingId,name,searchTerms,loc,yaw,pitch){
  return {city,buildingId,areaId:buildingId,name,searchTerms,loc,yaw,view:{pitch},
    placeFirst:true,resume:true,outdoor:true,tier:0,status:'draft'};
}

export const places=[
  arrival('taipei','taipei-liberty-square',t('atlas.libertySquare','Taipei · Liberty Square'),
    'Taiwan 台灣 臺灣 台北 臺北 自由廣場 自由廣場門 Liberty Square Gate',[25.03628,121.51848],-2.067,-.12),
  arrival('taichung','taichung-theater-plaza',t('atlas.taichungPlaza','Taichung · National Taichung Theater Plaza'),
    'Taiwan 台灣 臺灣 台中 臺中 臺中國家歌劇院 台中國家歌劇院 National Taichung Theater Plaza',[24.16274,120.64111],-2.11,-.23),
  arrival('kaohsiung','kaohsiung-pier-2',t('atlas.pierTwo','Kaohsiung · Pier-2 Art Center'),
    'Taiwan 台灣 臺灣 高雄 駁二藝術特區 Pier 2 Pier2 Art Center',[22.62022,120.28151],-2.70,-.055)
];
