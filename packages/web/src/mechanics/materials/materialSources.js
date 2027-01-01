// Additional locality evidence. The map credits the source for the selected item.
const mrds=['USGS · MRDS','https://mrdata.usgs.gov/mrds/'];
const nasa=['NASA · The Meteoritical Society','https://data.nasa.gov/dataset/meteorite-landings'];
const pass=['MP Materials · Mountain Pass','https://mpmaterials.com/images/mediakit/mpmaterials-2026-sustainability-report.pdf'];
const sources={
  oil:[mrds,['CalGEM · WellSTAR','https://gis.conservation.ca.gov/server/rest/services/WellSTAR/Wells/MapServer/0']],
  lava:[['USGS · Kīlauea Iki','https://www.usgs.gov/volcanoes/kilauea/science/1959-kilauea-iki-eruption']],
  ash:[['NPS · Keonehelelei','https://www.nps.gov/havo/learn/historyculture/footprints.htm']],
  hotwater:[mrds,['NPS · Yellowstone','https://www.nps.gov/yell/learn/kidsyouth/places.htm']],
  pearl:[['Toba · Mikimoto Pearl Island','https://www.toba.travel/spots/mikimoto-pearl-island']],
  shell:[['NPS · Fort Matanzas','https://www.nps.gov/foma/learn/nature/shells.htm']],
  seasalt:[['France · Guérande','https://www.france.fr/en/article/salt-guerande/']],
  nodule:[['H. C. Jenkyns (1970) · PANGAEA 858460','https://doi.org/10.1594/PANGAEA.858460'],['CC BY 3.0','https://creativecommons.org/licenses/by/3.0/']],
  amber:[['VisitDenmark · Blåvand','https://www.visitdenmark.com/denmark/plan-your-trip/the-beach-by-blavandshuk-lighthouse-blaavand-beach-gdk765526']],
  resin:[['NPS · Big Thicket','https://www.nps.gov/thingstodo/hike-the-longleaf-pine-trail.htm']],
  rubber:[['NParks · Singapore Botanic Gardens','https://www.nparks.gov.sg/-/media/nparks-real-content/learning/learning-journeys/guided-walks/botanic-gardens-heritage/diy-trail-guide.pdf#page=3']],
  beeswax:[['UC Davis · Laidlaw','https://beebiology.ucdavis.edu/about']],
  dinosaur:[['NPS · Dinosaur National Monument','https://www.nps.gov/dino/planyourvisit/quarry-exhibit-hall.htm']],
  ammonite:[['Lyme Regis Museum','https://www.lymeregismuseum.co.uk/fossil-facts/ammonite-facts/']],
  woodfossil:[mrds,['NPS · Crystal Forest','https://www.nps.gov/places/crystal-forest-trail.htm']],
  meteorite:[nasa],moonrock:[nasa],
  tektite:[['Museums Victoria · E 17734','https://collections.museumsvictoria.com.au/specimens/1793932']],
  neodymium:[mrds,pass],cerium:[mrds,pass],lanthanum:[mrds,pass],
  dysprosium:[['Northern Minerals · Browns Range','https://invest.northernminerals.com.au/browns-range-hre'],['Mindat · Wolverine','https://www.mindat.org/loc-446168.html']],
};
export const materialSources=id=>sources[id]||[mrds];

export function materialCredits(){
  return new Map(Object.values(sources).flat().map(([label,url])=>[url,label]));
}
