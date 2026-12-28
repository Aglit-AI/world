// This is a relative encounter model, not a population-density estimate.
// Evidence and calibration: tools/species.md. No network calls or per-frame work.
const clamp=t=>Math.min(1,Math.max(0,t));
const blend=t=>{t=clamp(t);return t*t*(3-2*t)};

// The same sun the player sees. At high latitudes daylight can last all night,
// or never arrive. The local clock is a fallback during scene startup only.
export function conditions(real,hour){
  const sun=real?.sky?.sun,weather=real?.climate;
  const altitude=Number.isFinite(sun?.[1])?Math.asin(Math.max(-1,Math.min(1,sun[1])))*180/Math.PI:
    48*Math.sin((hour-6)*Math.PI/12);
  const day=blend((altitude+1)/14),night=blend((-altitude-1)/11);
  const month=weather?.monthPosition??new Date().getUTCMonth();
  const wet=weather?.weather;
  const rain=wet==='storm'||wet==='snow'?1:wet==='rain'?clamp(weather.rainScale??.65):0;
  return {day,night,twilight:1-day-night,altitude,month,rain,storm:wet==='storm',snow:wet==='snow',
    // Half-hour windows start at different times per cell. Pause menus
    // and repeated steps within the same window cannot reroll a site.
    window:Date.now()/1800000};
}

const daylight=[100,32,0],both=[100,100,100],nighttime=[0,58,100];
const butterflies=new Set(['Nymphalidae','Pieridae','Papilionidae','Lycaenidae','Hesperiidae','Riodinidae']);

// Exact-name evidence takes precedence over coarse taxonomic defaults.
export function rhythm(e){
  if(e.curve)return e.curve;
  const a=e.active;
  if(a?.length){
    const d=a.includes('day'),t=a.includes('twilight'),n=a.includes('night');
    if(d||n||t)return [d?100:0,t?100:42,n?100:0];
  }
  // Fallback only for encounters lacking measured or catalogued activity.
  if(['Mephitis mephitis','Procyon lotor','Didelphis virginiana','Urocyon cinereoargenteus'].includes(e.name))return nighttime;
  if(e.name==='Puma concolor'||e.name==='Lynx rufus'||e.name==='Canis latrans'||e.name==='Vulpes vulpes')return [24,100,74];
  if(e.order==='Chiroptera'||e.family==='Caprimulgidae'||e.order==='Strigiformes')return nighttime;
  if(e.cl==='Aves'||e.order==='Odonata'||butterflies.has(e.family)||e.family==='Sciuridae')return daylight;
  return both;
}

export function activity(e,c){
  const w=rhythm(e);
  let strength=(w[0]*c.day+w[1]*c.twilight+w[2]*c.night)*.01;
  // A sunlit flight window for butterflies. Don't classify every moth as a butterfly.
  if(butterflies.has(e.family)||e.order==='Odonata'||e.motion==='butterfly')
    strength*=blend((c.altitude-1)/13)*(1-c.rain)**2;
  else if(e.motion==='flutter'||e.motion==='bat')strength*=1-c.rain;
  else if(e.motion==='bird'||e.cl==='Aves')strength*=c.storm?.16:1-.48*c.rain;
  else if(e.cl==='Amphibia'&&!c.snow)strength*=1+.35*c.rain;
  else if(e.motion!=='swim'&&c.storm)strength*=.48;
  return strength;
}

// Bins are centred on the middle of each month, or Jan/Apr/Jul/Oct.
// Smooth between bins, including across New Year. Missing evidence is neutral.
export function season(weights,month){
  if(!weights?.length)return 1;
  const n=weights.length,f=(month-.5)*n/12+n;
  const k=Math.floor(f),t=f-k;
  return ((1-t)*weights[k%n]+t*weights[(k+1)%n])*.01;
}

// A sparse patch can stay empty. Both number and strength of locally supported
// candidates matter. Saturate before dense reporting can fill every clearing.
export function chance(peak,total){
  return Math.min(.82,1-Math.exp(-.041*peak-.052*Math.log1p(total)));
}
