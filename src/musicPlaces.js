// Approved Dev recordings. Search and playback use the same catalog.
const titles = new Map([
  ['brass-in-the-shade', 'Brass in the Shade'],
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
// One representative district per additional recording. These centres also
// cover gaps in streamed labels. Discovery pins do not trigger playback.
const secondary = [
  ["lake-of-letters","Lake of Letters","Old Quarter, Hanoi",21.0343,105.8514],
  ["ferry-at-dusk","Ferry at Dusk","Tha Tien, Bangkok",13.7464,100.4906],
  ["red-earth-radio","Red Earth Radio","City Centre, Nairobi",-1.2864,36.822],
  ["balconies-at-five","Balconies at Five","Downtown Cairo",30.048,31.241],
  ["arches-of-light","Arches of Light","Chandni Chowk, Delhi",28.6562,77.2301],
  ["the-last-table","The Last Table","San Telmo, Buenos Aires",-34.6208,-58.3715],
  ["late-checkers","Late Checkers","Osu, Accra",5.556,-0.182],
  ["paper-and-rain","Paper and Rain","Bukchon, Seoul",37.5826,126.983],
  ["after-the-encore","After the Encore","Hongdae, Seoul",37.554,126.922],
  ["river-in-glass","River in Glass","Gangnam Station, Seoul",37.49795,127.02762],
  ["breakwater-radio","Breakwater Radio","Gwangalli Beach, Busan",35.1532,129.1187],
  ["shadow-of-bamboo","Shadow of Bamboo","Sagano, Kyoto",35.02002,135.67883],
  ["canal-lights","Canal Lights","Dōtonbori, Osaka",34.6687,135.5013],
  ["coral-stairs","Coral Stairs","Kokusai Street, Naha",26.2162,127.687],
  ["a-slice-at-midnight","A Slice at Midnight","East Village, New York",40.7266,-73.9818],
  ["above-the-palms","Above the Palms","Leblon, Rio de Janeiro",-22.984,-43.223],
  ["across-the-strait","Across the Strait","Üsküdar, Istanbul",41.025,29.015],
  ["balcony-parade","Balcony Parade","French Quarter, New Orleans",29.958,-90.065],
  ["beyond-the-mist","Beyond the Mist","Presidio, San Francisco",37.798,-122.466],
  ["borrowed-starlight","Borrowed Starlight","Los Feliz, Los Angeles",34.109,-118.289],
  ["bruin-matinee","Bruin Matinee","Westwood, Los Angeles",34.061,-118.445],
  ["canopy-carousel","Canopy Carousel","Parkville, Melbourne",-37.797,144.956],
  ["charcoal-portrait","Charcoal Portrait","Montparnasse, Paris",48.841,2.326],
  ["copper-horizon","Copper Horizon","Financial District, New York",40.707,-74.01],
  ["copper-traces","Copper Traces","Huaqiangbei, Shenzhen",22.545,114.087],
  ["courtyard-indigo","Courtyard Indigo","San Ángel, Mexico City",19.345,-99.19],
  ["courtyard-pines","Courtyard Pines","Seochon, Seoul",37.58,126.966],
  ["cut-paper-city","Cut Paper City","Fitzroy, Melbourne",-37.799,144.979],
  ["footsteps-on-wood","Footsteps on Wood","Nishijin, Kyoto",35.03,135.745],
  ["gallery-monsoon","Gallery Monsoon","Colaba, Mumbai",18.915,72.826],
  ["gilded-wings","Gilded Wings","Theater District, New York",40.76,-73.985],
  ["glass-orchard","Glass Orchard","Orchard, Singapore",1.304,103.832],
  ["gold-on-the-lake","Gold on the Lake","Lagoa, Rio de Janeiro",-22.973,-43.21],
  ["ink-on-columbus","Ink on Columbus","North End, Boston",42.365,-71.054],
  ["lantern-workshop","Lantern Workshop","Asakusa, Tokyo",35.714,139.796],
  ["last-light-west","Last Light West","Camps Bay, Cape Town",-33.952,18.378],
  ["laundry-above-the-steps","Laundry Above the Steps","Mouraria, Lisbon",38.716,-9.134],
  ["local-to-somewhere","Local to Somewhere","Porter Square, Cambridge",42.389,-71.119],
  ["margins-in-gold","Margins in Gold","Bloomsbury, London",51.522,-0.126],
  ["market-umbrellas","Market Umbrellas","De Pijp, Amsterdam",52.354,4.895],
  ["marquee-after-rain","Marquee After Rain","Hollywood, Los Angeles",34.101,-118.327],
  ["midnight-poetry","Midnight Poetry","Saint-Germain-des-Prés, Paris",48.854,2.333],
  ["moon-over-west-lake","Moon Over West Lake","Xixi, Hangzhou",30.269,120.062],
  ["neon-fireflies","Neon Fireflies","Kabukichō, Tokyo",35.695,139.703],
  ["office-hours","Office Hours","Mid-Cambridge, Cambridge",42.371,-71.106],
  ["open-air-rehearsal","Open Air Rehearsal","Brixton, London",51.462,-0.115],
  ["paint-and-wheels","Paint and Wheels","Bushwick, New York",40.698,-73.923],
  ["painted-sunlight","Painted Sunlight","Fruitvale, Oakland",37.776,-122.224],
  ["paper-constellations","Paper Constellations","South Bank, London",51.506,-0.116],
  ["paste-up","Paste Up","Friedrichshain, Berlin",52.511,13.46],
  ["pocket-circuit","Pocket Circuit","Sham Shui Po, Hong Kong",22.33,114.162],
  ["prism-thrift","Prism Thrift","Wicker Park, Chicago",41.908,-87.679],
  ["quarter-past-blue","Quarter Past Blue","Glebe, Sydney",-33.88,151.185],
  ["red-tile-rain","Red Tile Rain","Les Corts, Barcelona",41.385,2.13],
  ["rooms-of-stone","Rooms of Stone","Jamestown, Accra",5.534,-0.212],
  ["rowboats-at-noon","Rowboats at Noon","Tiergarten, Berlin",52.514,13.35],
  ["sailcloth-at-dawn","Sailcloth at Dawn","Darling Harbour, Sydney",-33.873,151.201],
  ["salt-on-the-strings","Salt on the Strings","Copacabana, Rio de Janeiro",-22.97,-43.186],
  ["silver-skyline","Silver Skyline","Canary Wharf, London",51.505,-0.021],
  ["steps-in-color","Steps in Color","El Carmel, Barcelona",41.42,2.155],
  ["swans-in-the-rotunda","Swans in the Rotunda","Charlottenburg, Berlin",52.52,13.296],
  ["tide-tables","Tide Tables","Kitsilano, Vancouver",49.269,-123.166],
  ["tomorrows-garden","Tomorrow’s Garden","One-North, Singapore",1.299,103.787],
  ["under-the-arches","Under the Arches","Barri Gòtic, Barcelona",41.383,2.177],
  ["under-the-span","Under the Span","Dumbo, New York",40.703,-73.989],
  ["used-vinyl","Used Vinyl","Brunswick, Melbourne",-37.766,144.962],
  ["velvet-staircase","Velvet Staircase","West End, Vancouver",49.287,-123.134],
  ["vermilion-steps","Vermilion Steps","Yonghegong, Beijing",39.947,116.417],
  ["wheel-marks","Wheel Marks","Venice, Los Angeles",33.991,-118.469],
  ["windows-on-the-bay","Windows on the Bay","Coal Harbour, Vancouver",49.29,-123.124],
].map(([trackId,title,place,lat,lon]) => {
  titles.set(trackId,title);
  return {trackId,title,place,lat,lon,radius:650,visit:[lat,lon]};
});

export const approvedRecording = id => titles.has(id);

const primary = [
  ["ink-on-water","Huzhou · Qiusong Hall",30.86086095,120.10326919,60,[30.8607774,120.1031772]],
  ["signal-bloom","North Gate Hall, Berkeley",37.874787,-122.259541,40,[37.874787,-122.259541]],
  ["margins-in-blue","Pier 14, San Francisco",37.7926,-122.3899,124,[37.7926,-122.3899]],
  ["wheatpaste-waltz","SFMOMA, San Francisco",37.78572,-122.40087,98,[37.78572,-122.40087]],
  ["signal-bloom","Googleplex, Mountain View",37.42169,-122.081055,180,[37.42169,-122.081055]],
  ["signal-bloom","Cory Hall, Berkeley",37.87503,-122.25767,55,[37.874846,-122.25802]],
  ["where-the-ferns-open","Doe Library, Berkeley",37.872187,-122.259513,72,[37.87218,-122.25953]],
  ["where-the-ferns-open","Campanile, Berkeley",37.87206,-122.257832,60,[37.87206,-122.25781]],
  ["record-bin-saturday","Telegraph Avenue, Berkeley",37.867338,-122.258838,170,[37.86734,-122.25884]],
  ["signal-bloom","La Vals, Berkeley",37.875554,-122.26055,55,[37.87555,-122.26055]],
  ["where-the-ferns-open","Stanford Main Quad",37.42749,-122.17025,150,[37.42749,-122.17025]],
  ["where-the-ferns-open","Hoover Tower, Stanford",37.42801,-122.16686,80,[37.428395,-122.166726]],
  ["last-train-in-peach","Palo Alto Caltrain",37.443452,-122.16461,145,[37.44345,-122.16461]],
  ["the-rehearsal-room","Palace of Fine Arts, SF",37.80308,-122.447124,235,[37.80308,-122.447124]],
  ["margins-in-blue","North Beach, SF",37.79905,-122.4075,290,[37.7987,-122.4074]],
  ["kite-thread","Chinatown, SF",37.7941,-122.4078,240,[37.7941,-122.4078]],
  ["record-bin-saturday","Haight Ashbury, SF",37.7692,-122.4481,390,[37.7692,-122.4481]],
  ["velvet-crosswalk","Castro, SF",37.7616,-122.435,325,[37.7616,-122.435]],
  ["slow-breakers","Ocean Beach, SF",37.7603,-122.5102,740,[37.7603,-122.5102]],
  ["margins-in-blue","Ferry Building, SF",37.7955,-122.3937,225,[37.7955,-122.3937]],
  ["lake-in-amber","Oakland Lake Merritt",37.8045,-122.2585,880,[37.8045,-122.2585]],
  ["bruin-matinee","UCLA Royce Hall",34.07216,-118.44218,185,[34.07216,-118.44218]],
  ["chalk-on-the-steps","USC Bovard",34.020735,-118.285,165,[34.020735,-118.285]],
  ["where-the-ferns-open","Griffith Observatory, LA",34.1184,-118.30051,355,[34.11843,-118.3004]],
  ["wheel-marks","Venice Beach, LA",33.987,-118.475,530,[33.987,-118.475]],
  ["margins-in-blue","Pike Place, Seattle",47.6095,-122.3424,315,[47.6095,-122.3424]],
  ["brownstone-hour","Chicago Millennium Park",41.88265,-87.6233,385,[41.88265,-87.6233]],
  ["courtyard-brass","Frenchmen Street, New Orleans",29.9639,-90.05775,245,[29.9635,-90.0576]],
  ["brownstone-hour","Harlem Apollo, NYC",40.81,-73.9501,355,[40.81,-73.9501]],
  ["blanket-hill","Central Park Bethesda, NYC",40.77755,-73.9689,545,[40.774,-73.97095]],
  ["wheatpaste-waltz","Lower East Side, NYC",40.71865,-73.9892,385,[40.7185,-73.9883]],
  ["under-the-span","Brooklyn Dumbo",40.7033,-73.989,395,[40.7033,-73.9882]],
  ["lake-in-amber","Statue of Liberty, NYC",40.68925,-74.0445,330,[40.68925,-74.0445]],
  ["chalk-on-the-steps","Montmartre, Paris",48.8865,2.3408,425,[48.8865,2.3408]],
  ["the-rehearsal-room","Paris Opera Garnier",48.87198,2.3316,190,[48.87198,2.3316]],
  ["wheatpaste-waltz","Shoreditch, London",51.5245,-0.0761,495,[51.5245,-0.078]],
  ["the-rehearsal-room","Berlin Museum Island",52.51925,13.3995,430,[52.5169,13.401]],
  ["blue-tile-shadows","Lisbon Alfama",38.7111,-9.1295,430,[38.7111,-9.1295]],
  ["paint-still-wet","Barcelona El Raval",41.3832,2.1669,345,[41.3832,2.1669]],
  ["jacaranda-patio","Mexico City Coyoacan",19.3495,-99.162,550,[19.3495,-99.162]],
  ["salt-on-the-strings","Rio Ipanema",-22.98575,-43.2026,650,[-22.9846,-43.203]],
  ["brass-in-the-shade","Lagos Freedom Park",6.4489,3.3965,260,[6.4489,3.3965]],
  ["last-light-west","Cape Town Bo Kaap",-33.921,18.4144,380,[-33.921,18.4144]],
  ["across-the-strait","Istanbul Galata",41.0256,28.9742,415,[41.0256,28.9742]],
  ["gallery-monsoon","Mumbai Kala Ghoda",18.92765,72.832,350,[18.928,72.8325]],
  ["ink-on-water","Beijing Hall of Supreme Harmony",39.91511,116.39093,295,[39.91511,116.39093]],
  ["courtyard-pines","Seoul Gyeongbokgung",37.578015,126.97699,310,[37.578015,126.97699]],
  ["last-train-in-peach","Tokyo Akihabara",35.6988,139.7721,410,[35.6984,139.7731]],
  ["footsteps-on-wood","Kyoto Gion",35.0036,135.775,410,[35.0036,135.775]],
  ["tomorrows-garden","Singapore Gardens by the Bay",1.282,103.86394,555,[1.2816,103.8636]],
  ["the-rehearsal-room","Sydney Opera House",-33.8568,151.2153,350,[-33.8568,151.2153]]
].map(([trackId,place,lat,lon,radius,visit]) => ({
  trackId, title: titles.get(trackId), place, lat, lon, radius, visit,
}));

const shared = [
  ["signal-bloom","UC Berkeley · Evans Hall main stairs",37.87296,-122.257706,29],
  ["signal-bloom","UC Berkeley · Evans Hall west entrance",37.87363,-122.2582,30],
  ["signal-bloom","UC Berkeley · Stanley Hall",37.87375,-122.25679,43],
  ["where-the-ferns-open","UC Berkeley · Valley Life Sciences entrance",37.8720855,-122.2623699,34],
  ["where-the-ferns-open","UC Berkeley · Wellman Hall",37.8726745,-122.262615,25],
  ["where-the-ferns-open","UC Berkeley · Clark Kerr courtyard",37.86364563,-122.24968167,51],
  ["record-bin-saturday","UC Berkeley · Unit 2",37.86607,-122.25484,56],
  ["the-rehearsal-room","Downtown Berkeley BART",37.8706618,-122.2682516,74],
  ["last-train-in-peach","Apple · Stanford Shopping Center",37.441779,-122.172285,47],
  ["last-train-in-peach","Mountain View · Caltrain Station",37.3945,-122.075956,118],
  ["blanket-hill","UC Davis · Arboretum Water Tower",38.534844,-121.751103,98],
  ["wheatpaste-waltz","Seoul · GOTO Mall, Exit 8-1",37.5060148,127.0038235,125],
  ["last-train-in-peach","Taipei City Mall · Entrance Y3",25.0487981,121.5180143,140],
  ["slow-breakers","Santa Monica · Downtown",34.0119,-118.4952,310],
  ["where-the-ferns-open","San Diego · Balboa Park Botanical Building",32.73164,-117.14922,135],
  ["where-the-ferns-open","Joshua Tree · Hidden Valley Nature Trail",34.01237,-116.168,325],
  ["blanket-hill","Seattle · Space Needle",47.6205,-122.3493,205],
  ["balcony-parade","New Orleans · French Quarter",29.9584,-90.0644,265],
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
  ["shadow-of-bamboo","Kyoto · Arashiyama Bamboo Grove",35.01725,135.672,185],
  ["slow-breakers","Sydney · Mrs Macquarie’s Chair",-33.85937,151.22229,170],
  ["copper-traces","Soda Hall, Berkeley",37.875674,-122.258724,57],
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

// Optional artist bindings, independent of map publication and the regional
// pins above. Use a stable site ID, approved recording ID and a tight polygon
// of [latitude, longitude] pairs. List smaller nested places first.
// No media URLs, proximity radii or map imports belong here.
export const placeSoundtracks = [
  // Chilsong Gate (칠성문), OpenFreeMap 14/13915/6259, POI 4080050992.
  // Bound the wooded apron and its approach inside the park. Leave the
  // boulevard, theatre, Chollima and Mansudae on their existing mix.
  {buildingId:'pyongyang-chilsong-gate',trackId:'courtyard-pines',footprint:[
    [39.03641805,125.75395767], [39.03635517,125.75403862],
    [39.03624737,125.75450120], [39.03617550,125.75459371],
    [39.03581618,125.75457058], [39.03562753,125.75442025],
    [39.03572635,125.75380733], [39.03612160,125.75388828],
  ]},
  // Fushimi's existing Kyoto district recording (1857910). Follow the
  // reviewed/fushimi.js west approach, gate returns and hall at yaw .071.
  {buildingId:'kyoto-fushimi',trackId:'footsteps-on-wood',footprint:[
    [34.96714080,135.77230048], [34.96715228,135.77249730],
    [34.96717136,135.77249564], [34.96717646,135.77258312],
    [34.96725710,135.77257612], [34.96726284,135.77267453],
    [34.96720997,135.77267912], [34.96722463,135.77293061],
    [34.96707051,135.77294398], [34.96705585,135.77269249],
    [34.96700298,135.77269708], [34.96699725,135.77259867],
    [34.96707789,135.77259167], [34.96707280,135.77250420],
    [34.96709188,135.77250254], [34.96708041,135.77230572],
  ]},
  // Hall footprint and the public gate apron, projected from reviewed/qiusong.js.
  {buildingId:'huzhou-qiusong',trackId:'ink-on-water',footprint:[
    [30.86096254, 120.10326593],
    [30.86086375, 120.10338754],
    [30.86074631, 120.10325806],
    [30.86078336, 120.10321246],
    [30.86075726, 120.10318368],
    [30.86078196, 120.10315328],
    [30.86080806, 120.10318205],
    [30.8608451, 120.10313645]
  ]},
  // Soda Hall survey ring (campus.json, building 100) with short, 2.8 m
  // wide approach strips at the reviewed cal-soda-3 and cal-soda-4 doors.
  {buildingId:'cal-soda-3', trackId:'copper-traces', footprint:[
    [37.87539088,-122.25887668], [37.87544388,-122.25846928],
    [37.87573906,-122.25852999], [37.87574468,-122.25848618],
    [37.87576951,-122.25849129], [37.87576389,-122.25853509],
    [37.87593613,-122.25857284], [37.87588313,-122.25898024],
    [37.87571135,-122.25894486], [37.87570573,-122.25898867],
    [37.87568091,-122.25898356], [37.87568652,-122.25893976],
  ]},
];

export function listeningAreas(regionAt) {
  // Resolve each pin once without streaming district data. A nearby signature
  // area can override a pin, so use the actual score for both search lists.
  return musicPlaces.map(p => {
    const trackId = regionAt(...p.visit) || 'where-the-ferns-open';
    return { ...p, trackId, title: titles.get(trackId) };
  });
}

// Keep the existing resolver and mixer keyed by recording across direct travel.
export const musicPlaces = [...secondary, ...primary, ...shared].filter(p => approvedRecording(p.trackId)).map(p => ({...p, id: p.trackId}));
