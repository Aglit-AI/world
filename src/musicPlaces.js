// Approved Dev recordings. Search and playback use the same catalog.
const titles = new Map([
  ['where-the-ferns-open', 'Where the Ferns Open'],
  ['papel-de-sol', 'Papel de Sol'],
  ['paint-still-wet', 'Paint Still Wet'],
  ['signal-bloom', 'Signal Bloom'],
  ['blanket-hill', 'Blanket Hill'],
  ['margins-in-blue', 'Margins in Blue'],
  ['kite-thread', 'Kite Thread'],
  ['velvet-crosswalk', 'Velvet Crosswalk'],
  ['record-bin-saturday', 'Record Bin Saturday'],
  ['lake-in-amber', 'Lake in Amber'],
  ['slow-breakers', 'Slow Breakers'],
  ['wheatpaste-waltz', 'Wheatpaste Waltz'],
  ['brownstone-hour', 'Brownstone Hour'],
  ['courtyard-brass', 'Courtyard Brass'],
  ['chalk-on-the-steps', 'Chalk on the Steps'],
  ['the-rehearsal-room', 'The Rehearsal Room'],
  ['blue-tile-shadows', 'Blue Tile Shadows'],
  ['ink-on-water', 'Ink on Water'],
  ['last-train-in-peach', 'Last Train in Peach'],
  ['jacaranda-patio', 'Jacaranda Patio'],
]);
// The first two songs in each cycle are Suno. Cycle the guest slot independently.
// These are recording IDs, never URLs or values from downloaded district data.
export const rotations = new Map([
  ['where-the-ferns-open', ['the-rehearsal-room', 'beyond-the-mist', 'rowboats-at-noon', 'red-tile-rain', 'borrowed-starlight', 'margins-in-gold', 'quarter-past-blue', 'office-hours']],
  ['papel-de-sol', ['paint-still-wet', 'courtyard-indigo', 'salt-on-the-strings', 'paint-and-wheels']],
  ['paint-still-wet', ['papel-de-sol', 'painted-sunlight', 'paint-and-wheels', 'steps-in-color']],
  ['signal-bloom', ['last-train-in-peach', 'tomorrows-garden', 'pocket-circuit', 'copper-traces', 'canopy-carousel']],
  ['blanket-hill', ['record-bin-saturday', 'above-the-palms', 'rowboats-at-noon', 'office-hours']],
  ['margins-in-blue', ['brownstone-hour', 'midnight-poetry', 'margins-in-gold', 'quarter-past-blue', 'ink-on-columbus', 'market-umbrellas']],
  ['kite-thread', ['ink-on-water', 'lantern-workshop', 'courtyard-pines']],
  ['velvet-crosswalk', ['last-train-in-peach', 'marquee-after-rain', 'neon-fireflies']],
  ['record-bin-saturday', ['blanket-hill', 'used-vinyl', 'a-slice-at-midnight', 'prism-thrift', 'bruin-matinee']],
  ['lake-in-amber', ['brownstone-hour', 'gold-on-the-lake', 'windows-on-the-bay', 'copper-horizon']],
  ['slow-breakers', ['blanket-hill', 'last-light-west', 'wheel-marks', 'tide-tables']],
  ['wheatpaste-waltz', ['chalk-on-the-steps', 'paper-constellations', 'paste-up', 'cut-paper-city', 'under-the-span', 'gallery-monsoon']],
  ['brownstone-hour', ['lake-in-amber', 'velvet-staircase', 'silver-skyline']],
  ['courtyard-brass', ['brownstone-hour', 'balcony-parade', 'open-air-rehearsal']],
  ['chalk-on-the-steps', ['the-rehearsal-room', 'charcoal-portrait', 'under-the-arches']],
  ['the-rehearsal-room', ['where-the-ferns-open', 'gilded-wings', 'swans-in-the-rotunda', 'rooms-of-stone', 'sailcloth-at-dawn']],
  ['blue-tile-shadows', ['jacaranda-patio', 'laundry-above-the-steps', 'across-the-strait', 'tide-tables']],
  ['ink-on-water', ['kite-thread', 'moon-over-west-lake', 'vermilion-steps', 'courtyard-pines', 'footsteps-on-wood', 'glass-orchard']],
  ['last-train-in-peach', ['velvet-crosswalk', 'neon-fireflies', 'local-to-somewhere', 'pocket-circuit']],
  ['jacaranda-patio', ['blue-tile-shadows', 'courtyard-indigo', 'salt-on-the-strings']],
]);

// Only IDs are queued. Audio is requested one recording at a time.
export function rotationOrder(base) {
  const pool = rotations.get(base);
  if (!pool) return [];
  const [partner, ...guests] = pool;
  return guests.flatMap(guest => [base, partner, guest]);
}

for (const [, ...guests] of rotations.values()) {
  for (const id of guests) {
    const title = id.split('-').map((word, i) =>
      i && ['at', 'in', 'on', 'of', 'the', 'and', 'to'].includes(word) ? word :
      word[0].toUpperCase() + word.slice(1)).join(' ');
    titles.set(id, id === 'tomorrows-garden' ? "Tomorrow’s Garden" : title);
  }
}
export const approvedRecording = id => titles.has(id);

const primary = [
  ["where-the-ferns-open","North Gate Hall, Berkeley",37.874787,-122.259541,40,[37.874787,-122.259541],"office-hours"],
  ["lake-in-amber","Pier 14, San Francisco",37.7926,-122.3899,124,[37.7926,-122.3899],"windows-on-the-bay"],
  ["wheatpaste-waltz","SFMOMA, San Francisco",37.78572,-122.40087,98,[37.78572,-122.40087],"paper-constellations"],
  ["signal-bloom","Googleplex, Mountain View",37.42169,-122.081055,180,[37.42169,-122.081055],"canopy-carousel"],
  ["signal-bloom","Cory Hall, Berkeley",37.87503,-122.25767,55,[37.874846,-122.25802],"copper-traces"],
  ["where-the-ferns-open","Doe Library, Berkeley",37.872187,-122.259513,72,[37.87218,-122.25953],"margins-in-gold"],
  ["where-the-ferns-open","Campanile, Berkeley",37.87206,-122.257832,60,[37.87206,-122.25781],"quarter-past-blue"],
  ["record-bin-saturday","Telegraph Avenue, Berkeley",37.867338,-122.258838,170,[37.86734,-122.25884],"used-vinyl"],
  ["record-bin-saturday","La Vals, Berkeley",37.875554,-122.26055,55,[37.87555,-122.26055],"a-slice-at-midnight"],
  ["where-the-ferns-open","Stanford Main Quad",37.42749,-122.17025,150,[37.42749,-122.17025],"red-tile-rain"],
  ["blanket-hill","Hoover Tower, Stanford",37.42801,-122.16686,80,[37.428395,-122.166726],"above-the-palms"],
  ["last-train-in-peach","Palo Alto Caltrain",37.443452,-122.16461,145,[37.44345,-122.16461],"local-to-somewhere"],
  ["the-rehearsal-room","Palace of Fine Arts, SF",37.80308,-122.447124,235,[37.80308,-122.447124],"swans-in-the-rotunda"],
  ["margins-in-blue","North Beach, SF",37.79905,-122.4075,290,[37.7987,-122.4074],"ink-on-columbus"],
  ["kite-thread","Chinatown, SF",37.7941,-122.4078,240,[37.7941,-122.4078],"lantern-workshop"],
  ["record-bin-saturday","Haight Ashbury, SF",37.7692,-122.4481,390,[37.7692,-122.4481],"prism-thrift"],
  ["velvet-crosswalk","Castro, SF",37.7616,-122.435,325,[37.7616,-122.435],"marquee-after-rain"],
  ["slow-breakers","Ocean Beach, SF",37.7603,-122.5102,740,[37.7603,-122.5102],"last-light-west"],
  ["blue-tile-shadows","Ferry Building, SF",37.7955,-122.3937,225,[37.7955,-122.3937],"tide-tables"],
  ["lake-in-amber","Oakland Lake Merritt",37.8045,-122.2585,880,[37.8045,-122.2585],"gold-on-the-lake"],
  ["record-bin-saturday","UCLA Royce Hall",34.07216,-118.44218,185,[34.07216,-118.44218],"bruin-matinee"],
  ["chalk-on-the-steps","USC Bovard",34.020735,-118.285,165,[34.020735,-118.285],"under-the-arches"],
  ["where-the-ferns-open","Griffith Observatory, LA",34.1184,-118.30051,355,[34.11843,-118.3004],"borrowed-starlight"],
  ["slow-breakers","Venice Beach, LA",33.987,-118.475,530,[33.987,-118.475],"wheel-marks"],
  ["margins-in-blue","Pike Place, Seattle",47.6095,-122.3424,315,[47.6095,-122.3424],"market-umbrellas"],
  ["brownstone-hour","Chicago Millennium Park",41.88265,-87.6233,385,[41.88265,-87.6233],"silver-skyline"],
  ["courtyard-brass","Frenchmen Street, New Orleans",29.9639,-90.05775,245,[29.9635,-90.0576],"balcony-parade"],
  ["brownstone-hour","Harlem Apollo, NYC",40.81,-73.9501,355,[40.81,-73.9501],"velvet-staircase"],
  ["blanket-hill","Central Park Bethesda, NYC",40.77755,-73.9689,545,[40.774,-73.97095],"rowboats-at-noon"],
  ["wheatpaste-waltz","Lower East Side, NYC",40.71865,-73.9892,385,[40.7185,-73.9883],"cut-paper-city"],
  ["wheatpaste-waltz","Brooklyn Dumbo",40.7033,-73.989,395,[40.7033,-73.9882],"under-the-span"],
  ["lake-in-amber","Statue of Liberty, NYC",40.68925,-74.0445,330,[40.68925,-74.0445],"copper-horizon"],
  ["chalk-on-the-steps","Montmartre, Paris",48.8865,2.3408,425,[48.8865,2.3408],"charcoal-portrait"],
  ["the-rehearsal-room","Paris Opera Garnier",48.87198,2.3316,190,[48.87198,2.3316],"gilded-wings"],
  ["wheatpaste-waltz","Shoreditch, London",51.5245,-0.0761,495,[51.5245,-0.078],"paste-up"],
  ["the-rehearsal-room","Berlin Museum Island",52.51925,13.3995,430,[52.5169,13.401],"rooms-of-stone"],
  ["blue-tile-shadows","Lisbon Alfama",38.7111,-9.1295,430,[38.7111,-9.1295],"laundry-above-the-steps"],
  ["paint-still-wet","Barcelona El Raval",41.3832,2.1669,345,[41.3832,2.1669],"paint-and-wheels"],
  ["jacaranda-patio","Mexico City Coyoacan",19.3495,-99.162,550,[19.3495,-99.162],"courtyard-indigo"],
  ["jacaranda-patio","Rio Ipanema",-22.98575,-43.2026,650,[-22.9846,-43.203],"salt-on-the-strings"],
  ["courtyard-brass","Lagos Freedom Park",6.4489,3.3965,260,[6.4489,3.3965],"open-air-rehearsal"],
  ["paint-still-wet","Cape Town Bo Kaap",-33.921,18.4144,380,[-33.921,18.4144],"steps-in-color"],
  ["blue-tile-shadows","Istanbul Galata",41.0256,28.9742,415,[41.0256,28.9742],"across-the-strait"],
  ["wheatpaste-waltz","Mumbai Kala Ghoda",18.92765,72.832,350,[18.928,72.8325],"gallery-monsoon"],
  ["ink-on-water","Beijing Hall of Supreme Harmony",39.91511,116.39093,295,[39.91511,116.39093],"vermilion-steps"],
  ["ink-on-water","Seoul Gyeongbokgung",37.578015,126.97699,310,[37.578015,126.97699],"courtyard-pines"],
  ["last-train-in-peach","Tokyo Akihabara",35.6988,139.7721,410,[35.6984,139.7731],"pocket-circuit"],
  ["ink-on-water","Kyoto Gion",35.0036,135.775,410,[35.0036,135.775],"footsteps-on-wood"],
  ["ink-on-water","Singapore Gardens by the Bay",1.282,103.86394,555,[1.2816,103.8636],"glass-orchard"],
  ["the-rehearsal-room","Sydney Opera House",-33.8568,151.2153,350,[-33.8568,151.2153],"sailcloth-at-dawn"]
].map(([trackId,place,lat,lon,radius,visit,guest]) => ({
  trackId, title: titles.get(trackId), place, lat, lon, radius, visit, guest,
}));

const shared = [
  ["where-the-ferns-open","UC Berkeley · Evans Hall main stairs",37.87296,-122.257706,29],
  ["where-the-ferns-open","UC Berkeley · Evans Hall west entrance",37.87363,-122.2582,30],
  ["where-the-ferns-open","UC Berkeley · Stanley Hall",37.87375,-122.25679,43],
  ["the-rehearsal-room","UC Berkeley · Valley Life Sciences entrance",37.8720855,-122.2623699,34],
  ["where-the-ferns-open","UC Berkeley · Wellman Hall",37.8726745,-122.262615,25],
  ["where-the-ferns-open","UC Berkeley · Clark Kerr courtyard",37.86364563,-122.24968167,51],
  ["record-bin-saturday","UC Berkeley · Unit 2",37.86607,-122.25484,56],
  ["record-bin-saturday","Downtown Berkeley BART",37.8706618,-122.2682516,74],
  ["signal-bloom","Apple · Stanford Shopping Center",37.441779,-122.172285,47],
  ["last-train-in-peach","Mountain View · Caltrain Station",37.3945,-122.075956,118],
  ["blanket-hill","UC Davis · Arboretum Water Tower",38.534844,-121.751103,98],
  ["wheatpaste-waltz","Seoul · GOTO Mall, Exit 8-1",37.5060148,127.0038235,125],
  ["last-train-in-peach","Taipei City Mall · Entrance Y3",25.0487981,121.5180143,140],
  ["slow-breakers","Santa Monica · Downtown",34.0119,-118.4952,310],
  ["where-the-ferns-open","San Diego · Balboa Park Botanical Building",32.73164,-117.14922,135],
  ["where-the-ferns-open","Joshua Tree · Hidden Valley Nature Trail",34.01237,-116.168,325],
  ["blanket-hill","Seattle · Space Needle",47.6205,-122.3493,205],
  ["courtyard-brass","New Orleans · French Quarter",29.9584,-90.0644,265],
  ["signal-bloom","Cambridge · MIT",42.3601,-71.0942,188],
  ["where-the-ferns-open","Cambridge · Harvard University",42.3744,-71.1169,170],
  ["velvet-crosswalk","New York · Times Square",40.758,-73.9855,235],
  ["blue-tile-shadows","New York · Grand Central",40.7527,-73.9772,187],
  ["the-rehearsal-room","New York · Rockefeller Plaza",40.75859,-73.97842,158],
  ["slow-breakers","New York · Coney Island",40.5755,-73.98,275],
  ["wheatpaste-waltz","Queens · Gantry Plaza waterfront",40.74528,-73.95889,212],
  ["the-rehearsal-room","Paris · Louvre Pyramid",48.86103,2.33571,268],
  ["blanket-hill","Paris · Luxembourg Gardens",48.84694,2.33722,234],
  ["where-the-ferns-open","London · Kew Gardens Palm House",51.4791,-0.2928,147],
  ["the-rehearsal-room","Rome · Piazza Navona",41.89871,12.47316,140],
  ["wheatpaste-waltz","Bengaluru · Lalbagh Glass House",12.9499,77.58714,165],
  ["ink-on-water","Kyoto · Arashiyama Bamboo Grove",35.01725,135.672,185],
  ["slow-breakers","Sydney · Mrs Macquarie’s Chair",-33.85937,151.22229,170],
  ["signal-bloom","Soda Hall, Berkeley",37.875674,-122.258724,57],
  // Include the authored Third Street arrival 127 m from the centre.
  ["signal-bloom","OpenAI, Mission Bay",37.768722,-122.389464,145],
  ["signal-bloom","Anthropic, SoMa",37.78857,-122.39625,95],
  // Discovery pins use existing district footprints only.
  ["papel-de-sol","24th Street, Mission, San Francisco",37.7523,-122.4183,100],
  ["paint-still-wet","Balmy Alley, Mission, San Francisco",37.7516,-122.4125,100],
  ["paint-still-wet","Clarion Alley, Mission, San Francisco",37.7634,-122.4204,100],
  ["blanket-hill","Mission Dolores Park, San Francisco",37.7596,-122.4269,100],
  ["ink-on-water","West Lake, Hangzhou",30.25,120.14,100],
  ["last-train-in-peach","Shimokitazawa, Tokyo",35.6613,139.6668,100],
].map(([trackId,place,lat,lon,radius]) => ({
  // A centre pin only offers travel if search finds an authored pedestrian route.
  trackId, title: titles.get(trackId), place, lat, lon, radius, visit: [lat,lon],
}));

// Search can point to a guest's listening area without giving it a new footprint.
export function listeningAreas(regionAt) {
  // Resolve each pin once without streaming district data. A nearby signature
  // area can override a pin, so use the actual score for both search lists.
  const areas = musicPlaces.map(p => {
    const trackId = regionAt(...p.visit) || 'where-the-ferns-open';
    return { ...p, trackId, title: titles.get(trackId) };
  });
  const guests = [];
  for (const [trackId, title] of titles) {
    if (rotations.has(trackId)) continue;
    const matches = areas.filter(p => rotations.get(p.trackId)?.includes(trackId));
    const area = matches.find(p => p.guest === trackId) || matches[0];
    if (area) guests.push({ ...area, trackId, title });
  }
  return [...areas, ...guests];
}

// Keep the existing resolver and mixer keyed by recording across direct travel.
export const musicPlaces = [...primary, ...shared].filter(p => approvedRecording(p.trackId)).map(p => ({...p, id: p.trackId}));
