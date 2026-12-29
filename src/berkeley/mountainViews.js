// Approximate snowy-season limits in metres. Keep these local to each
// massif. Lava is illustrative scenery, independent of eruption reports.
import {iranRelief} from './iranRelief.js';
const peaks=[
  ['Mont Blanc',45.8326,6.8652,3100,7000,'alps chamonix france italy monte bianco'],
  ['Matterhorn',45.9763,7.6586,3050,5200,'alps zermatt switzerland cervino'],
  ['Mount Fuji',35.3606,138.7258,2700,4800,'japan fuji san fujisan 富士山'],
  ['Denali',63.0695,-151.0074,2200,15000,'alaska mount mckinley'],
  ['Mount Rainier',46.8523,-121.7603,2300,8500,'washington tacoma cascades'],
  ['Aoraki / Mount Cook',-43.595,170.1418,2250,7500,'new zealand southern alps'],
  ['Mount Everest',27.9881,86.925,6000,6500,'nepal tibet himalayas sagarmatha']
];
const vents=[
  ['Kīlauea',19.40708,-155.2834,15,'hawaii halemaumau halema uma u'],
  ['Erta Ale',13.6002,40.6634,10,'ethiopia afar danakil'],
  ['Nyiragongo',-1.5207,29.25,18,'mount congo virunga drc']
];

export const mountainViews=[
  ...peaks.map(([name,lat,lon,,,tags])=>
    [name,name,lat-.00045,lon,lat,lon,'snow snowy mountain glacier ice nieve glaciar montaña '+tags,.19]),
  ...vents.map(([name,lat,lon,r,tags])=>
    [name,name,lat-(r+5)/111320,lon,lat,lon,'lava lake volcano volcanoes crater volcan volcanes lago '+tags,.32])
];

// Surface sampling runs per vertex. Project only once per map recenter.
export function mountainCover(frame,ground){
  const iran=iranRelief(frame);
  let ox,oz,span,near;
  return (x,z,y,slope)=>{
    if(ox!==frame.ox||oz!==frame.oz||span!==frame.span){
      ({ox,oz,span}=frame);
      // A barren apron keeps streamed grass and trees out of the melt.
      const aprons=vents.map(([name,lat,lon,r])=>[name,lat,lon,null,r+65]);
      near=peaks.concat(aprons).map(([,lat,lon,line,r])=>{
        const [a,b]=frame.position(lat,lon);
        return {a,b,line,r};
      }).filter(p=>Math.abs(p.a)<50000&&Math.abs(p.b)<50000);
    }
    const cover=iran.cover(x,z,y,slope,ground);
    if(cover)return cover;
    for(const {a,b,line,r} of near){
      const d2=((x-a)**2+(z-b)**2)/(r*r);
      if(d2>=1)continue;
      if(line===null)return 'stone';
      if((y??ground(x,z))+96<line+1500*d2*d2)continue;
      return slope>.95?'stone':'snow';
    }
  };
}

const pulses=new WeakMap();
export function stirVent(frame,name){
  pulses.set(frame,{name,at:performance.now()*.001});
}
export function ventHeat(frame,name,now){
  const pulse=pulses.get(frame);
  return pulse?.name===name?Math.max(0,1-(now-pulse.at)/7):0;
}
export function mountainFeatures(frame){
  const ridges=peaks.map(([name,lat,lon,line])=>{
    const [x,z]=frame.position(lat-.00045,lon);
    return {name,x,z,line,kind:'iceRidge'};
  });
  return ridges.concat(vents.map(([name,lat,lon,radius])=>{
    const [x,z]=frame.position(lat,lon);
    return {name,x,z,radius,kind:'volcano',lava:true,frame};
  }));
}
