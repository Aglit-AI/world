// Metres east and south of each landmark. Add detail on the shared
// ten-metre terrain grid so collision, scenery and the visible slopes agree.
// Rim profiles and eroded spurs are interpretations at this resolution.
const {sin,cos,hypot,abs,max,min}=Math;
function fade(r,inner,outer){
  const t=max(0,min(1,(r-inner)/(outer-inner)));
  return 1-t*t*(3-2*t);
}

// USGS/Smithsonian summit report: 150 m crater, depth ~20 m, frozen core.
function damavand(x,z,y){
  const r=hypot(x,z),rim=75+4*sin(x/21)+3*cos(z/17);
  const lip=5596+3*sin(x/23)-2*cos(z/24);
  const bowl=lip-20*fade(r,20,rim)-.32*max(0,r-rim);
  return y+(bowl-96-y)*fade(r,80,155);
}
// Lake envelope from OpenStreetMap way 328218853. Feather the shoreline
// into the raw heights. Keep the upland lake independent of sea level.
function lakeRadius(x,z){
  return hypot((x-.25*z)/73,(z+.12*x)/40);
}
function sabalan(x,z,y){
  const r=lakeRadius(x,z);
  return y+(4778-96-y)*fade(r,1,1.62+.42*fade(abs(x),12,60)*(1-fade(z,0,32)));
}

// Stars Valley: leave the central approach open between paired buttresses.
// Each crown has a narrow cap and a wider skirt of softer, eroded material.
const spurs=[
  [-38,17,18,24,11],[32,28,16,19,14],[-27,57,14,18,16],
  [49,68,23,32,17],[-71,42,20,32,12],[8,92,19,20,11],
  [-52,-27,22,24,9],[68,-18,31,20,10]
];
function stars(x,z,y){
  let rise=0;
  for(const [a,b,w,d,h] of spurs){
    const r=hypot((x-a)/w,(z-b)/d);
    rise=max(rise,h*(.32*fade(r,0,1.4)+.68*fade(r,.34,.87)));
  }
  return y+rise;
}

// Shahdad: long wind-parallel fins, blunt upwind heads, tapering tails.
const fins=[[-105,-85,190,19,14],[-46,-55,163,17,11],[12,60,118,22,16],
  [66,-125,186,26,18],[103,35,132,17,10],[-67,145,107,15,9]];
function kaluts(x,z,y){
  const along=.36*x+.933*z,cross=.933*x-.36*z;
  let rise=0;
  for(const [a,b,length,w,h] of fins){
    const t=(along-b)/length;
    if(t<-.18||t>1)continue;
    const side=abs(cross-a-3*sin(along/22))/(w*(1-.55*t));
    rise=max(rise,h*fade(-t,0,.18)*fade(t,.2,1)*fade(side,.4,1.2));
  }
  return y+rise;
}

export const sites=[
  {id:'damavand',at:[35.95504,52.11034],radius:4900,grade:damavand,
    cover:(x,z,y,s)=>hypot(x,z)<23?'snow':z>48&&z<104&&abs(x+18)<24?'sand':
      y>3990+90*sin(x/130)*cos(z/120)&&s<.83?'snow':'stone'},
  {id:'sabalan',at:[38.26766,47.83671],radius:3300,grade:sabalan,
    cover:(x,z,y,s)=>lakeRadius(x,z)<1?'water':y>3900&&s<.67?'snow':'stone'},
  {id:'alamKuh',at:[36.37579,50.96184],radius:2400,
    cover:(x,z,y,s)=>y>3830&&s<(z<0?.58:.76)+.09*sin(x/60)?'snow':'stone'},
  {id:'stars',at:[26.87028,56.12361],radius:200,grade:stars,
    cover:(x,z,y,s)=>s>.48&&sin(y*.63)>.17?'stone':'sand'},
  {id:'kaluts',at:[30.787699,57.783641],radius:580,grade:kaluts,
    cover:(x,z,y,s)=>s>.38&&sin(y*.71+x*.012)>.05?'rust':'sand'}
];

// Cache one projection per frame, including a cheap miss outside Iran.
export function iranRelief(frame){
  let ox,oz,span,near=[];
  function local(x,z){
    if(ox!==frame.ox||oz!==frame.oz||span!==frame.span){
      ({ox,oz,span}=frame);
      near=sites.map(site=>{
        const [a,b]=frame.position(...site.at);
        return {...site,a,b};
      }).filter(p=>abs(p.a)<50000&&abs(p.b)<50000);
    }
    for(let i=0;i<near.length;i++){
      const p=near[i];
      if((x-p.a)**2+(z-p.b)**2<p.radius**2)return p;
    }
  }
  return {
    grade(x,z,y){
      const p=local(x,z);
      return p?.grade?p.grade(x-p.a,z-p.b,y):y;
    },
    cover(x,z,y,slope,ground){
      const p=local(x,z);
      return p?.cover(x-p.a,z-p.b,(y??ground(x,z))+96,slope);
    }
  };
}
