import {roadLocation} from '../../../worlds/earth/streets/traffic/trafficWorld.js';

// Only the roof colour component can use these aerial observations.
// Ask for the Swiss orthophoto layer alone, excluding satellite backdrops.
const layers={
  "pdok": [
    "https://service.pdok.nl/hwh/luchtfotorgb/wms/v1_0",
    "Actueel_ortho25",
    "jpeg"
  ],
  "pnoa": [
    "https://www.ign.es/wms-inspire/pnoa-ma",
    "OI.OrthoimageCoverage",
    "png"
  ],
  "swissimage": [
    "https://wms.geo.admin.ch/",
    "ch.swisstopo.images-swissimage",
    "png"
  ]
};
export function roofService(lat,lon){
  if(lat<27||lat>54||lon< -19||lon>11)return;
  const {code}=roadLocation(lat,lon);
  if(code==='ES'&&(lat>35&&lat<44&&lon> -10&&lon<4.5||
     lat<30&&lon< -13&&lon> -18.5))return 'pnoa';
  if(code==='NL'&&lat>50.7&&lon>3.1&&lon<7.3)return 'pdok';
  if(code==='CH'&&lat>45.7&&lat<47.9&&lon>5.9&&lon<10.6)return 'swissimage';
}
export function roofRequest(source,bbox,width){
  const [host,layer,format]=layers[source];
  return host+'?SERVICE=WMS&VERSION=1.3.0&REQUEST=GetMap&LAYERS='+layer+
    '&STYLES=&CRS=EPSG:3857&BBOX='+bbox+'&WIDTH='+width+'&HEIGHT='+width+
    '&FORMAT=image/'+format+'&TRANSPARENT=TRUE';
}
export const paintOnly=source=>Object.hasOwn(layers,source);

