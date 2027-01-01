// Read-only reference data. Latitude and longitude are representative points
// inside the native range, independent of the player's record or live spawns.
// See skills/world-menu-design/references/creatures.md for source notes.
import {marineByName} from '../worlds/ocean/life/marineLife.js';
import { G } from '../core.js';
import { BIOMES } from '../worlds/dwamptopia/content/data.js';
import { FISH_BY_ID, WATERS } from '../mechanics/fishing/fish.js';
import { nativeSpecies } from '../wildlife/nativeSpecies.js';
import { t,number } from '../i18n.js';
import { dimensions } from './animalScale.js';
import { journalId } from './animalIdentity.js';

const regions = {
  berkeley: { name: "Berkeley, California", lat: 37.873015, lon: -122.259835 },
  yosemite: { name: t('guide.place.yosemite', "Yosemite Valley, California"), lat: 37.7456, lon: -119.5936 },
  sedona: { name: "Sedona, Arizona", lat: 34.8697, lon: -111.7609 },
  tucson: { name: "Tucson, Arizona", lat: 32.22, lon: -110.97 },
  utah: { name: "Salt Lake City, Utah", lat: 40.7608, lon: -111.891 },
  seattle: { name: "Seattle, Washington", lat: 47.6205, lon: -122.3493 },
  vancouver: { name: t('guide.place.vancouver', "Vancouver, Canada"), lat: 49.2827, lon: -123.1207 },
  chicago: { name: "Chicago, Illinois", lat: 41.8826, lon: -87.6226 },
  missouri: { name: t('guide.place.missouri', "St. Louis, Missouri"), lat: 38.64, lon: -90.28 },
  newyork: { name: t('guide.place.newyork', "New York, USA"), lat: 40.7812, lon: -73.9665 },
  florida: { name: "Miami, Florida", lat: 25.79, lon: -80.23 },
  ontario: { name: t('guide.place.ontario', "Toronto, Canada"), lat: 43.65, lon: -79.46 },
  london: { name: t('guide.place.london', "London, England"), lat: 51.507, lon: -0.167 },
  cambridge: { name: t('guide.place.cambridge', "Cambridge, England"), lat: 52.2, lon: 0.12 },
  madrid: { name: t('guide.place.madrid', "Madrid, Spain"), lat: 40.414, lon: -3.681 },
  scotland: { name: t('guide.place.scotland', "North Uist, Scotland"), lat: 57.599, lon: -7.16 },
  tokyo: { name: t('guide.place.tokyo', "Tokyo, Japan"), lat: 35.685, lon: 139.71 },
  kyoto: { name: t('guide.place.kyoto', "Kyoto, Japan"), lat: 35.0116, lon: 135.7681 },
  delhi: { name: "Delhi, India", lat: 28.59, lon: 77.22 },
  brisbane: { name: "Brisbane, Australia", lat: -27.47, lon: 153.03 },
  santiago: { name: "Santiago, Chile", lat: -33.44, lon: -70.65 },
  bryce: { name: t('guide.place.bryce', "Bryce Canyon, Utah"), lat: 37.628, lon: -112.168 },
};

// Each entry uses the original scientific name from nativeSpecies. Translated
// names and custom pet names never participate in these lookups.
const guide = new Map();
function add(id, scientific, habitat, description, places = []) {
  guide.set(id, { scientific, habitat: t('guide.' + id + '.habitat', habitat),
    description: t('guide.' + id + '.description', description), regions: places });
}

function species(taxon, places, habitat, description) {
  // A legacy observation ID survives the merger of these two crow taxa.
  const current = taxon === 'Corvus caurinus' ? 'Corvus brachyrhynchos' : taxon;
  add(taxon, current, habitat, description, places);
}

// Regional bird pages supply the encounter areas. The 48 cm adult study
// follows John & Jemi Holmes, https://avifauna.hkbws.org.hk/species/0260/033600
species('Pica serica', [], 'Open farmland, villages and urban green spaces in East Asia',
  'In Korea this bird is called kkachi (까치). Look for the white shoulders above blue-green wings. The black bib ends at a white belly. The central tail feathers extend well beyond the outer pairs.');

// Flight cues for offshore encounters. The marine catalogue owns the range.
species('Diomedea exulans', [], 'Southern Ocean',
  'Watch how far this bird travels between wingbeats. It gains speed by crossing layers of air moving at different speeds above the waves.');
species('Phoebastria immutabilis', [], 'North Pacific',
  'A Laysan albatross can sit on the water to feed. On windy days its long, narrow wings carry it in sweeping loops.');
species('Phoebastria nigripes', [], 'North Pacific',
  'Look for the dark body as it banks. Even from below it looks very different from the white-bellied Laysan albatross.');
species('Phoebetria palpebrata', [], 'Southern Ocean',
  'The mantle is the upper back. Look for the pale saddle between the long dark wings when the bird turns.');
species('Thalassarche chrysostoma', [], 'Southern Ocean',
  'Look for a grey hood above a white breast. A long glide gives you time to spot it before the next turn.');
species('Thalassarche melanophris', [], 'Southern Ocean',
  'A dark line through each eye gives this white-headed albatross its distinctive frown.');
species('Procellaria aequinoctialis', [], 'Southern Ocean',
  'The white chin can be surprisingly hard to spot. A pale bill stands out against the dark feathers from farther away.');
species('Puffinus gravis', [], 'Open Atlantic',
  'A dark cap and white belly flash into view in turn as this bird banks low over the swells.');
species('Puffinus griseus', [], 'Open ocean',
  'Watch the rhythm of its flight. A quick run of wingbeats gives way to a long glide just above the waves.');
species('Puffinus puffinus', [], 'Open ocean',
  'From above this bird looks dark. As it banks, the bright underside can make it seem to change colour in an instant.');
species('Puffinus tenuirostris', [], 'Open Pacific',
  'The tail is short compared with the long wings. Watch the silhouette as the bird skims a wave crest.');
species('Oceanites oceanicus', [], 'Open ocean',
  'This tiny bird sometimes patters its feet on the water while picking up food. Look for the white patch just above its tail.');
species('Fulmarus glacialis', [], 'Northern seas',
  'A fulmar can look like a gull until it turns. Watch for stiff wings held straight out as it glides.');
species('Fulmarus glacialoides', [], 'Southern Ocean',
  'The pale grey back blends into the sea from above. A bank reveals the bright underside of the wings.');
species('Rissa tridactyla', [], 'Northern seas',
  'The black tips of the wings look dipped in ink. This small gull can pick food from the sea in flight.');
species('Sterna hirundo', [], 'Coasts and open water',
  'Look for the deeply forked tail and pointed wings. This tern can dive headfirst for small fish.');
species('Sterna paradisaea', [], 'Open ocean',
  'Arctic terns chase summer across the globe. Birds that breed in the far north can spend the southern summer around Antarctic ice.');

species("Chelonia mydas", [], "Tropical and subtropical seas, especially seagrass beds",
  "Look for a smooth oval shell and long front flippers. Adult green turtles often graze on seagrass and algae.");
species("Stenella attenuata", [], "Tropical and subtropical seas worldwide",
  "The long beak has a white tip. Calves are born unspotted. As they mature, pale spots appear on the dark back and dark spots on the lighter belly.");
species("Tursiops truncatus", [], "Warm and temperate coastal and offshore waters",
  "A short beak and curved dorsal fin distinguish this dolphin. It uses clicks to locate prey.");
species("Sciurus niger", [regions.chicago, regions.missouri], "Oak groves and open woodland",
  "This large tree squirrel buries nuts one by one. Some of its forgotten caches grow into new trees.");
species("Sciurus carolinensis", [regions.newyork, regions.ontario], "Deciduous forests and wooded parks",
  "A broad, bushy tail helps this squirrel keep its balance on branches. It stores acorns for winter.");
species("Sciurus griseus", [regions.yosemite], "Oak and pine forests",
  "Look for a silver back and a long plume of a tail. This squirrel eats pine seeds as well as acorns.");
species("Sylvilagus floridanus", [regions.missouri, regions.chicago], "Fields with brushy edges",
  "At dusk it leaves cover to graze. A flash of white under its tail gives away a rabbit bounding back to safety.");
species("Sylvilagus audubonii", [regions.tucson, regions.sedona], "Dry scrub and desert grassland",
  "Long ears help this rabbit shed heat. It rests in the shade during the hottest hours of the day.");
species("Sylvilagus bachmani", [regions.berkeley], "Coastal scrub and chaparral",
  "This small rabbit rarely strays far from dense brush. It follows narrow paths under the branches.");
species("Sylvilagus nuttallii", [regions.bryce], "Sagebrush and rocky hillsides",
  "This solitary cottontail grazes near cover and slips between rocks or into brush when startled.");
species("Oryctolagus cuniculus", [regions.madrid], "Dry grassland with soft soil",
  "Groups dig networks of tunnels called warrens. Their many entrances offer several quick ways underground.");
species("Falco peregrinus", [regions.berkeley, regions.newyork], "Cliffs and tall buildings",
  "It climbs high above a bird, folds its wings and dives. A tower ledge can double as a nesting cliff.");
species("Corvus brachyrhynchos", [regions.chicago, regions.newyork], "Open woods, fields and towns",
  "Listen for a rough caw. Family members often stay together and help raise the next brood.");
species("Spinus psaltria", [regions.berkeley, regions.tucson], "Scrub and open woodland",
  "Small flocks cling to seed heads, sometimes upside down. The short, pointed bill plucks out one seed at a time.");
species("Turdus migratorius", [regions.seattle, regions.newyork], "Lawns and woodland edges",
  "Watch for a few quick steps and a sudden pause. That orange-breasted bird is hunting earthworms in the grass.");
species("Junco hyemalis", [regions.yosemite, regions.vancouver], "Forest floors and brushy clearings",
  "It hops over leaf litter in search of seeds. White outer tail feathers flash as it flies for cover.");
species("Melospiza melodia", [regions.seattle, regions.ontario], "Thickets and wetland margins",
  "Its streaked breast often has a dark central spot. Each male sings several variations on his own song.");
species("Poecile atricapillus", [regions.ontario, regions.newyork], "Leafy woods and parks",
  "A black cap and bib frame white cheeks. This tiny bird hides seeds in many places and remembers where to look.");
species("Poecile rufescens", [regions.seattle, regions.vancouver], "Damp coastal conifer forests",
  "A chestnut back stands out against the dark cap. Small flocks search the tips of branches for insects.");
species("Corvus corone", [regions.london, regions.cambridge], "Farmland, woods and parks",
  "Look for a black bill and glossy black feathers. A pair often guards the same patch of ground all year.");
species("Corvus macrorhynchos", [regions.tokyo, regions.kyoto], "Forests and city parks",
  "The heavy bill curves down from a high forehead. This forest crow has also made a home in Japanese cities.");
species("Corvus caurinus", [regions.vancouver], "Pacific shores and coastal towns",
  "Look along the waterline for this coastal crow. Once called the Northwestern Crow, it is now grouped with the American Crow.");
species("Corvus orru", [regions.brisbane], "Open woodland and riverbanks",
  "Adults have striking pale eyes. Watch the wings just after landing for a little shuffle that helps identify this crow.");
species("Turdus merula", [regions.london, regions.madrid], "Hedgerows, woods and gardens",
  "The male has black feathers and a bright yellow bill. Listen at dusk for a fluting song from a rooftop or tree.");
species("Erithacus rubecula", [regions.london, regions.cambridge], "Gardens and shady undergrowth",
  "Both sexes wear an orange-red bib. Young robins have speckled brown feathers until their first autumn.");
species("Passer domesticus", [regions.london, regions.madrid], "Villages and city streets",
  "These sociable sparrows chirp together on rooftops. They often raise their young in gaps under the eaves.");
species("Passer montanus", [regions.cambridge, regions.tokyo], "Farmland, hedges and villages",
  "A black spot marks each white cheek. Both males and females wear the same chestnut cap.");
species("Zonotrichia capensis", [regions.santiago], "Open scrub and gardens",
  "A rusty collar wraps around the back of its neck. Its song changes from one region to another.");
species("Parus major", [regions.london, regions.madrid], "Broadleaf woods and gardens",
  "A dark stripe runs down its yellow belly. Listen for two notes repeated in a steady rhythm.");
species("Sialia mexicana", [regions.berkeley, regions.sedona], "Oak savanna and open pine woods",
  "It watches from a low branch, then drops to the ground to catch an insect. Old woodpecker holes make good nests.");
species("Sialia sialis", [regions.missouri, regions.chicago], "Pastures and scattered trees",
  "A rusty breast contrasts with blue wings. A nest box can take the place of the tree hole where it normally breeds.");
species("Aphelocoma californica", [regions.berkeley], "Oak woodland and chaparral",
  "This blue jay has no crest. It carries acorns away from an oak and hides them in the ground for later.");
species("Aphelocoma woodhouseii", [regions.sedona, regions.utah], "Dry pinyon and juniper woodland",
  "Look for dusty blue wings and a nearly unbroken pale chest. Its slim bill can reach seeds inside pine cones.");
species("Sturnus vulgaris", [regions.london, regions.cambridge], "Pastures, gardens and towns",
  "Sunlight brings out purple and green in the dark feathers. At dusk whole flocks turn together above a shared roost.");
species("Zenaida macroura", [regions.tucson, regions.missouri], "Fields, yards and roadsides",
  "A soft coo carries across open ground. The high whistle you hear at takeoff comes from its wings.");
species("Columba livia", [regions.scotland], "Sea cliffs and rocky ledges",
  "Wild rock doves nest on cliff ledges. Their domestic descendants use similar ledges on city buildings.");
species("Columba palumbus", [regions.london, regions.madrid], "Woodland, farmland and parks",
  "Adults have a white patch on each side of the neck. White bands flash across the wings in flight.");
species("Zosterops japonicus", [regions.tokyo, regions.kyoto], "Woodland and flowering gardens",
  "A neat white ring surrounds each eye. Watch for this tiny green bird sipping nectar among the blossoms.");
species("Acridotheres tristis", [regions.delhi], "Open fields and towns",
  "A yellow patch of bare skin frames each eye. It walks across short grass, picking up insects as it goes.");
species("Danaus plexippus", [regions.chicago, regions.ontario], "Meadows and milkweed patches",
  "Black veins divide orange wings into small panels. Monarch caterpillars feed on milkweed, even when the adults visit other flowers.");
species("Vanessa cardui", [regions.berkeley, regions.tucson], "Open fields and flower gardens",
  "White spots dot the black tips of its orange wings. Its caterpillars eat many kinds of plants, including thistles.");
species("Vanessa atalanta", [regions.seattle, regions.newyork], "Woodland edges and streams",
  "Bright red bands cross dark wings. The caterpillar folds a nettle leaf around itself to make a shelter.");
species("Pieris rapae", [regions.london, regions.cambridge], "Gardens and fields",
  "The small dark tips of its wings help distinguish it from the large white. It lays eggs one at a time on cabbage relatives.");
species("Pieris brassicae", [regions.london, regions.cambridge], "Vegetable gardens and farmland",
  "Broad black tips mark the forewings. Its yellow eggs hatch in groups, and the young caterpillars feed side by side.");
species("Colias eurytheme", [regions.berkeley, regions.missouri], "Alfalfa fields and meadows",
  "Orange washes over the yellow wings of the male. Look for a broad dark border when the wings open in flight.");
species("Phoebis sennae", [regions.florida], "Sunny gardens and open roadsides",
  "Males have bright yellow wings. A female lays single eggs on the young leaves or flower buds of senna plants.");
species("Gonepteryx rhamni", [regions.cambridge], "Hedgerows and sunny woodland edges",
  "The pointed wings look like leaves when folded. Adults spend winter tucked into dense vegetation.");

add("campus_bee", "Anthophila", "Flower beds and meadows",
  "Bees carry pollen from flower to flower as they gather food. Many species nest alone.");
add("cat", "Felis catus", "Homes and gardens",
  "A domestic cat can turn its ears toward a faint rustle. Soft paw pads help it approach quietly.");
add("dog", "Canis lupus familiaris", "Homes and walking paths",
  "A domestic dog reads a trail with its nose. The scents left along a path can tell it who passed by.");
add("bird", "Aves", "Campus paths",
  "This little companion follows a familiar route across campus. Its species is unknown.");
add("pet_slime", "", "Alongside a traveler",
  "This soft companion bounces along after its friend. Its colors and accessories can change while its Journal entry stays the same.");
add("cat_horse", "", "Open trails",
  "A long-striding pony with a golden bill and downy winglets. Call it to go for a ride.");
add("winged_buffalo", "", "Open sky",
  "Short horns peek out beside a red comb. Broad wings carry Buffalo Chicken into the sky.");
add("chicken", "Gallus gallus domesticus", "Farmyards and pastures",
  "A chicken scratches the ground with its feet, then pecks at the seeds and insects it uncovers.");

export function creatureGuide(entry) {
  const id = journalId(entry.id,entry);
  const taxon = nativeSpecies.get(id)?.taxon ||
    (id === 'campus_peregrine_falcon' ? 'Falco peregrinus' : entry.taxon);
  const marine=marineByName.get(taxon);
  if(marine){
    const label=marine.mode==='water'?t('dive.waterColumn','Water column'):t('dive.bottom','Seabed');
    return {scientific:taxon,habitat:t('dive.simRange','{zone} · {min}–{max} m in World',{zone:label,min:marine.min,max:marine.max}),
      description:t('dive.trait.'+marine.shape,marine.note),regions:[]};
  }
  const found = guide.get(taxon) || guide.get(id);
  const measure=dimensions(taxon);
  if (found && measure) return {...found,[measure[0]]:number(measure[1])+' cm'};
  if (found) return found;

  // Fishing targets and original island creatures use the game's own ecology.
  // Keep the island catalog out of the normal World import graph.
  if (Object.hasOwn(FISH_BY_ID, id)) {
    const fish = FISH_BY_ID[id];
    return {
      scientific: id === 'fish_crayfish' ? 'Astacidea' : '',
      description: t('fish.' + id + '.note', fish.note),
      habitat: fish.water.map(w => t('water.' + w + '.name', WATERS[w].name)).join(' · '),
      regions: [],
    };
  }
  const animal = G.sys.wildlife?.kinds?.().find(k => k.id === id);
  const water = {
    shore: t('guide.shore', 'Seashore'),
    sea: t('guide.sea', 'Open sea'),
    water: t('guide.water', 'Fresh water'),
  };
  return {
    scientific: taxon || '',
    description: animal?.line ? t('animal.' + id + '.line', animal.line) : entry.note || '',
    habitat: BIOMES[animal?.biome]?.name || water[animal?.biome] || '',
    regions: [],
  };
}
