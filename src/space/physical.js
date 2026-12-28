export const LIGHT_SPEED=299792.458; // km/s

// NASA Solar System Temperatures and Sun Facts. Giant-planet values
// refer to the one-bar level. These are references, not local weather.
const temperatures={Sun:5500,Mercury:167,Venus:464,Earth:15,Mars:-65,
  Jupiter:-110,Saturn:-140,Uranus:-195,Neptune:-200,Pluto:-225};
// Estimate the surface facing the observer, not the temperature of space.
// NASA Moon Facts gives ~100 K in darkness and ~400 K in full sunlight.
// Interpolate radiated power with solar incidence. No local shadow or
// thermal-inertia data: this is a reference, not a weather measurement.
// https://science.nasa.gov/moon/facts/
export function temperature(body,incidence){
  if(body?.id==='Moon'&&Number.isFinite(incidence))
    return (100**4+(400**4-100**4)*Math.max(0,Math.min(1,incidence)))**.25-273.15;
  return body?temperatures[body.id]:undefined;
}

// JPL DE440 planetary/system and JPL satellite gravity parameters, km³/s².
// https://ssd.jpl.nasa.gov/astro_par.html · https://ssd.jpl.nasa.gov/sats/phys_par/
const GM={Sun:132712440041.279419,Mercury:22031.868551,Venus:324858.592,
  Earth:398600.435507,Moon:4902.800118,Mars:42828.375816,Jupiter:126712764.1,
  Saturn:37940584.8418,Uranus:5794556.4,Neptune:6836527.10058,
  Phobos:.0007087,Deimos:.0000962,Io:5959.91547,Europa:3202.7121,
  Ganymede:9887.83275,Callisto:7179.2834,Mimas:2.50349,Enceladus:7.21037,
  Tethys:41.21353,Dione:73.11607,Rhea:153.94175,Titan:8978.1371,
  Iapetus:120.51511,Ariel:83.5,Umbriel:85.1,Titania:226.9,Oberon:205.3,Miranda:4.3,Triton:1428.49546};
export function mu(body){
  return GM[body.id]||body.gm||body.gravity*body.radius**2/1000||0;
}
export function gravity(body,altitude){
  return 1000*mu(body)/(body.radius+altitude/1000)**2;
}
