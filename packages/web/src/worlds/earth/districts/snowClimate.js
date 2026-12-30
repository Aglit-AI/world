import {worldDate,selected} from './calendar.js';

// Approximate midwinter and late-summer snow lines (metres), bounded to
// mountain regions. This is scenery, not an avalanche or opening forecast.
const regions=[
  [38.4,40.2,-121.2,-119.3,1640,3700], // Tahoe and the northern Sierra
  [35,38.4,-120.4,-117,1950,4100],
  [35,52,-119,-103,1500,3850], // interior Rockies
  [44,53,-125,-119,520,2950], // Cascades and Coast Mountains
  [42,49,-80,-66,80,2450], // northeast
  [43,48.8,4,17,830,3240], // Alps
  [41.8,46,139,146,0,2450], // Hokkaido
  [35,41.8,136,141,650,3250],
  [-46,-42,167,174,970,2550], // Southern Alps
  [-39,-35,145,150,1400,2700],
  [-43,-29,-73,-68,1760,4100],
  [59,70,5,32,130,2050]
];
export function snowClimate(frame,ground){
  let line=Infinity,previous='',cold=false;
  let stationX,stationZ,reading;
  function update(x,z,weather,resort){
    const [lat,lon]=frame.coords(x,z),date=worldDate();
    const day=(date-Date.UTC(date.getUTCFullYear(),0,1))/86400000;
    const summer=.5-.5*Math.cos((day-29+(lat<0?182.62:0))*Math.PI/182.62);
    const region=regions.find(([s,n,w,e])=>lat>=s&&lat<=n&&lon>=w&&lon<=e);
    const height=ground(x,z)+96;
    if(reading!==weather.temperatureC||stationX==null||Math.hypot(stationX-x,stationZ-z)>3000){
      stationX=x;stationZ=z;reading=weather.temperatureC;
    }
    const station=ground(stationX,stationZ)+96;
    const live=!selected&&Number.isFinite(weather.temperatureC);
    const falling=!selected&&weather.weather==='snow';
    const latitude=Math.abs(lat);
    let floor=Infinity;
    if(lat>35.25&&lat<35.47&&lon>138.6&&lon<138.86)floor=2350+1650*summer;
    else if(region)floor=region[4]+(region[5]-region[4])*summer;
    else if(resort||latitude>=55||height>1800){
      const winter=Math.max(-250,5200-latitude*88);
      floor=winter+summer*Math.min(2350,latitude*47);
    }
    // A mapped ski area can have a colder valley than the regional mean.
    // Neither a calendar selection nor an operating tag guarantees snow.
    if(resort&&latitude>25){
      const base=resort.base;
      floor=Math.min(floor,base-370+summer*2150);
    }
    if(falling)floor=Math.min(floor,station-250);
    else if(live){
      const c=weather.temperatureC;
      // A warm afternoon alone does not erase the winter base.
      if(c>=7&&floor!==Infinity)floor+=Math.min(1050,(c-5)*85);
      else if(c<1)floor-=Math.min(180,(1-c)*32);
      if(c<=-3&&latitude>=45&&summer<.24)floor=Math.min(floor,station-45);
    }
    // Quantize to avoid rebaking a mountain as the viewer moves a metre.
    const next=Math.round(floor/40)*40;
    cold=height>=next||live&&weather.temperatureC<5;
    const key=[next,resort?.id||'',cold].join('/');
    if(previous===key)return false;
    previous=key;line=next;
    return true;
  }
  function snowy(x,z,y){
    if(line===Infinity)return false;
    const altitude=(y??ground(x,z))+96;
    if(altitude<=0||altitude<line-50)return false;
    if(altitude>line+50)return true;
    // Uneven melt margin fixed to the ground rather than to a camera.
    const u=frame.ox+x/frame.span,v=frame.oz+z/frame.span;
    return altitude>line+27*Math.sin(u*41+v*15)+17*Math.cos(v*79-u*22);
  }
  return {update,snowy,get line(){return line},get cold(){return cold}};
}
