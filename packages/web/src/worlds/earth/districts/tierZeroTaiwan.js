import {t} from '../../../i18n.js';

// Outdoor approaches on pedestrian polygons and footways, OpenFreeMap 20261227,
// © OpenStreetMap contributors. Face the gate, theater and warehouse walk.
function arrival(city,buildingId,name,searchTerms,loc,yaw,pitch){
  return {city,buildingId,areaId:buildingId,name,searchTerms,loc,yaw,view:{pitch},
    placeFirst:true,resume:true,outdoor:true,tier:0,status:'draft'};
}

export const places=[
  arrival('taipei','taipei-liberty-square',t('atlas.libertySquare','Taipei · Liberty Square'),
    'Taiwan 台灣 臺灣 台北 臺北 自由廣場 自由廣場門 Liberty Square Gate Paifang 大中至正',[25.03628,121.51848],-2.067,-.12),
  arrival('taichung','taichung-theater-plaza',t('atlas.taichungPlaza','Taichung · National Taichung Theater Plaza'),
    'Taiwan 台灣 臺灣 台中 臺中 臺中國家歌劇院 台中國家歌劇院 National Taichung Theater Plaza 風的花 花的風 藤江和子 Kazuko Fujie sky garden jardín sexto piso',[24.162552352256238,120.64109766625249],-2.2459348158001733,-.23),
  arrival('kaohsiung','kaohsiung-pier-2',t('atlas.pierTwo','Kaohsiung · Pier-2 Art Center'),
    'Taiwan 台灣 臺灣 高雄 駁二藝術特區 Pier 2 Pier2 Art Center',[22.62022,120.28151],-2.70,-.055),
  // The atlas takes the first stop per city for Popular. Keep Pier-2 above
  // this search approach. Face the Dayong corner along the Bixin sidewalk.
  arrival('kaohsiung','twpg01','Kaohsiung · 普高精舍 (Pugao)',
    '中台禪寺普高精舍 Pu Gao Chung Tai Chan Monastery 高雄 鹽埕 大勇路 必信街 Bixin Dayong 上雲藝術中心 art center centro de arte',
    [22.620774,120.281998],1.22,-.105),
  // Footways 2671630350 and 1106785400. Keep the city starts first.
  arrival('taipei','twdh01','Taipei · 東和禪寺 (Donghe Temple)',
    '台北 臺北 東和禅寺 Dong He Zen Temple Chan Buddhist 觀音禪堂 Guanyin Renai 仁愛路',
    [25.03925792,121.52262734],2.9617,-.11),
  arrival('taichung','twhl01','Taichung · 惠來里福德祠 (Huilai Fude Shrine)',
    '臺中 台中 惠來里土地公廟 惠来里福德祠 Huilai Li Fude Temple Earth God 市政公園 惠中路 Huizhong',
    [24.16044931,120.64445282],.9705,-.09)
];
