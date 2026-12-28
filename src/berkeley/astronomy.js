// Low-precision mean-of-date astronomy for a game sky. UTC approximates UT1.
// USNO sidereal time https://aa.usno.navy.mil/faq/GAST
// Meeus, Astronomical Algorithms, chs. 21, 25, 47 (largest lunar terms).
// Coordinates in the game are metres east, up and south.
// A fixed UTC instant for comparing the same scene at different times.
// Keep simulation time, weather freshness, storage and network clocks live.
// Reject millisecond timestamps rather than silently displaying a remote year.
const timeParam=new URLSearchParams(globalThis.location?.search||'').get('time');
const previewMs=/^-?\d{1,10}(?:\.\d{1,3})?$/.test(timeParam??'')?Math.round(Number(timeParam)*1000):null;
export const sceneTime=()=>previewMs??Date.now();

const rad=Math.PI/180;
const sin=x=>Math.sin(x*rad),cos=x=>Math.cos(x*rad);
const clamp=x=>Math.max(0,Math.min(1,x));
const unit=([x,y,z])=>{const r=Math.hypot(x,y,z);return [x/r,y/r,z/r]};
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];

let orbitSky;
export function useOrbitSky(provider){orbitSky=provider;}
export function skyAt(lat,lon,ms){
  const d=ms/86400000-10957.5,t=d/36525;
  const lst=(280.46061837+360.98564736629*d+.000387933*t*t+lon)%360;
  const c=cos(lst),s=sin(lst),u=sin(lat),v=cos(lat);
  const horizon=[[-s,c,0],[v*c,v*s,u],[u*c,u*s,-v]];
  const e=23.43929-.0130042*t;
  function direction(lambda,beta,km){
    const a=cos(lambda)*cos(beta),b=sin(lambda)*cos(beta),h=sin(beta);
    const equ=[a,b*cos(e)-h*sin(e),b*sin(e)+h*cos(e)];
    const ray=horizon.map(row=>dot(row,equ)*km);
    ray[1]-=6371;
    return ray;
  }
  const M=357.52911+.98560028*d,L=280.46646+.98564736*d;
  // Use the observer-to-centre distance, just like the orbital renderer.
  // The shader measures a radius in the tangent axes of a unit view ray.
  const sunRange=149597870.7*(1.00014-.01671*cos(M)-.00014*cos(2*M));
  const solar=direction(L+1.9146*sin(M)+.01999*sin(2*M)+.00029*sin(3*M),0,sunRange);
  const precise=orbitSky?.(lat,lon,ms);
  const sun=precise?.sun??unit(solar),sunRadius=precise?.sunRadius??695700/Math.hypot(...solar);
  const mean=218.31645+13.17639648*d;
  const D=mean-L,F=93.2721+13.22935024*d,m=134.9634+13.06499295*d;
  const lambda=mean+6.289*sin(m)+1.274*sin(2*D-m)+.658*sin(2*D)+.214*sin(2*m)
    -.186*sin(M)-.114*sin(2*F)+.059*sin(2*D-2*m)+.057*sin(2*D-M-m)
    +.053*sin(2*D+m)+.046*sin(2*D-M)+.041*sin(m-M)-.035*sin(D)-.031*sin(M+m);
  const beta=5.128*sin(F)+.281*sin(m+F)+.278*sin(m-F)+.173*sin(2*D-F)
    +.055*sin(2*D+F-m)+.046*sin(2*D-F-m)+.033*sin(2*D+F)+.017*sin(2*m+F);
  const range=385001-20905*cos(m)-3699*cos(2*D-m)-2956*cos(2*D)-570*cos(2*m);
  const lunar=direction(lambda,beta,range);
  const moon=precise?.moon??unit(lunar),moonRadius=precise?.moonRadius??1737.4/Math.hypot(...lunar);
  const phase=(1-dot(sun,moon))*.5;
  // Send a single matrix to the star field, including precession from J2000.
  const a=(2306.2181+.30188*t)*t/3600,b=(2306.2181+1.09468*t)*t/3600,h=(2004.3109-.42665*t)*t/3600;
  const precess=([x,y,z])=>{
    const p=x*cos(a)-y*sin(a),q=x*sin(a)+y*cos(a),r=p*cos(h)-z*sin(h);
    const eq=[r*cos(b)-q*sin(b),r*sin(b)+q*cos(b),p*sin(h)+z*cos(h)];
    return horizon.map(row=>dot(row,eq));
  };
  const rotation=[...precess([1,0,0]),...precess([0,1,0]),...precess([0,0,1])];
  const pole=precess([-.86766615,-.19807637,.45598378]);
  const elevation=Math.asin(sun[1])/rad;
  const dusk=sun[0]<0;
  const light=unit(sun[1]>-.05?[sun[0],Math.max(.17,sun[1]),sun[2]]:
    moon[1]>0&&phase>.06?[moon[0],Math.max(.25,moon[1]),moon[2]]:[.22,.86,-.36]);
  // Remap the painted colour keys by solar altitude, leaving civil time alone.
  const w=clamp(-elevation/14),day=clamp(elevation/46);
  const paintHour=dusk?18.9+2.6*w-6.9*day:6-2*w+6*day;
  const night=clamp((-elevation-2)/10);
  return {sun,moon,sunRadius,moonRadius,phase,light,rotation,pole,paintHour,night};
}
