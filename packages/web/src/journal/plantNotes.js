import {botanicalNames} from '../worlds/earth/districts/berkleafNames.js';
import {plantId} from '../worlds/earth/ecology/plantIdentity.js';
import {marineByName} from '../worlds/ocean/life/marineLife.js';
// The keys are saved plant IDs. Preserve the old Durant Hall 'Magnolia'
// key as an alias for the same garden hybrid. Sources in references/plants.md.
import {t,number} from '../i18n.js';

const notes=new Map([
  ['Banana plant',['Musa','New leaves unfurl from a cylinder of overlapping leaf bases. The stalk dies back after fruiting and new shoots grow from the base.','Cultivated in warm gardens. The valley garden example represents modern cultivation.']],
  ['Baccharis latifolia',['Baccharis latifolia','Look for toothed leaves with three strong veins and clusters of tiny flower heads.','Andean scrub and forest edges. The sanctuary planting illustrates a regional record.']],
  ['Fuchsia boliviana',['Fuchsia boliviana','Long red flower tubes hang in bunches below the leaves. Hummingbirds visit them for nectar.','Moist Andean forest margins. The sanctuary planting illustrates a regional record.']],
  ['Masdevallia veitchiana',['Masdevallia veitchiana','The orange flower of the wakanki orchid has three tapering tips.','Rocky slopes in the Peruvian Andes, including Machu Picchu.']],
  ['Amazon broadleaf tree',['','Look for the wide roots that flare out from some trunks. Compare the crowns above you with the young trees growing in gaps below.','The Puma plot at Tiputini in Ecuador has tall evergreen forest. When a tree falls, light reaches the forest floor and new growth fills the gap.']],
  ['Ginkgo',['Ginkgo biloba',
    'Fan-shaped leaves have repeatedly forked veins and often a central notch. They turn yellow in autumn.',
    'Native to China and cultivated in parks and streets. Ginkgos grow along Chollima Street in Pyongyang. Individual tree positions are estimated.']],
  ['Macrocystis pyrifera',['Macrocystis pyrifera','Gas bladders lift the blades of this large brown alga toward the sun.','Rocky reefs in cool coastal water.']],
  ['Thalassia testudinum',['Thalassia testudinum','Ribbon-shaped leaves grow from a creeping stem. This seagrass is a flowering plant.','Sunlit shallows in the Caribbean and Gulf of Mexico.']],
  ['Ulva',['Ulva','Thin green sheets distinguish this group of green algae.','Shallow coastal water and tidal rock pools.']],
  ['Cork Oak',['Quercus suber',
    'Look for deep ridges of soft cork along the trunk. The leathery leaves stay green all year. A shaggy cup holds each narrow acorn.',
    'Open woodland with dry summers in the western Mediterranean. The three cork oaks south of Durant Hall were planted here.',
    [['Alentejo',38.5,-8],['Andalucía',36.7,-5.6]]]],
  ['Saucer magnolia',['Magnolia × soulangeana',
    'Pink cups open on bare branches in late winter. Each flower has nine broad segments, pale inside and darker at the base. The low forks are easiest to see before leaves emerge.',
    'Sheltered gardens with moist, well-drained soil. This cultivated cross of M. denudata and M. liliiflora has no wild native range. Look west and southeast of Durant Hall.']],
  ['Manzanita',['Arctostaphylos',
    'Look below the small evergreen leaves for twisting, smooth red stems. Clusters of urn-shaped flowers give way to little apple-like fruit.',
    'Many California species grow on dry chaparral slopes. The Durant Hall planting account identifies the genus only.']],
  ['Fortnight Lily',['Dietes',
    'Stiff, flat leaves grow in overlapping fans. Slender stems carry short-lived, iris-like flowers. New buds open in successive flushes.',
    'The south garden at Durant Hall has a documented white-flowered planting. Flower color alone cannot distinguish the white Dietes species.']],
  ['Yellow fortnight lily',['Dietes bicolor',
    'Three dark brown spots mark the outer segments of a pale yellow flower. The long, narrow leaves spread in a fan from the base.',
    'Stream margins in southern Africa. Garden observations south of Durant Hall suggest this species. The clump position is approximate.',
    [['Eastern Cape',-33,27]]]],
  ['Coast live oak',['Quercus agrifolia',
    'Curled, oval leaves have prickly edges. Turn one over to find tufts of hair where side veins meet the midrib. Older trees spread wide, twisting limbs.',
    'Coastal valleys and hillsides from California into northern Baja California. A native member of Berkeley’s oak woodland.',
    [['California',37.87,-122.26],['Baja California',31.9,-116.4]]]],
  ['Coast redwood',['Sequoia sempervirens',
    'Look for fibrous red bark and flat sprays of needles with pale bands beneath. Small cones contrast with the height of the trunk.',
    'Foggy forests and sheltered ravines along the Pacific coast from southwestern Oregon to central California.',
    [['Humboldt',41,-124],['Santa Cruz',37.1,-122.1]]]],
  ['London plane',['Platanus × hispanica',
    'Patches of bark flake away to leave a mottled trunk. Broad, lobed leaves resemble maple leaves, but round seed heads hang on long stalks, often in pairs.',
    'A cultivated hybrid widely planted along city streets and campus walks. Look for the row north of the Campanile.']],
  ['Toyon',['Heteromeles arbutifolia',
    'Small teeth line the long evergreen leaves. Flat clusters of summer flowers become bunches of red fruit that attract birds in winter.',
    'Chaparral and woodland edges in California and Baja California. The generated understory represents regional flora.']],
  ['California coffeeberry',['Frangula californica',
    'Dark green leaves have curved side veins. Green, red and nearly black fruits sometimes share the same branch.',
    'Chaparral and woodland margins in western North America. Stanford planted it at Meyer Green.']],
  ['Coyote brush',['Baccharis pilularis',
    'Look for small, irregularly toothed leaves. In autumn the seed-bearing shrubs turn silvery as fluffy tufts catch the wind.',
    'Open coastal scrub, grassland edges and disturbed slopes along the Pacific coast.']],
  ['Blueblossom',['Ceanothus thyrsiflorus',
    'Three strong veins rise from each leaf base. Tiny blue flowers crowd into sprays at the tips of arching branches.',
    'Pacific coastal scrub and open woodland. A low-growing form is planted near Stanford’s Main Quad.']],
  ['Red-flowering currant',['Ribes sanguineum',
    'Hanging clusters of pink flowers appear as the lobed leaves unfold. The dark berries have a dusty bloom.',
    'Forest openings and brushy slopes along the Pacific coast of North America.']],
  ['Wild Daisy',['','The white rays around the edge and the tiny yellow florets in the center are separate flowers. Together they form one flower head.','Open grass and lawns.']],
  ['Dandelion',['Taraxacum','Each yellow head is made of many tiny flowers. The seed head opens into a sphere of parachutes above a rosette of toothed leaves.','Lawns, verges and open grass. Several species look alike.']],
  ['Fern',['','Watch for a frond uncurling from a tight coil. Spore clusters often form on the underside of a mature frond.','Many ferns favor sheltered ground. The frond alone does not establish the species.']],
  ['Pine',['Pinus','Pine needles grow in bundles. Count the needles in each bundle and compare the cone scales to narrow the identification.','Pines occupy many habitats from coastal dunes to mountains. A species has not been verified here.']],
  ['Sasanqua camellia',['Camellia sasanqua','Glossy evergreen leaves surround white flowers with a dense centre of golden stamens. Look for blooms in autumn and early winter.','Doe Library terrace, western return']],
  ['Cypress-family groundcover',['Cupressaceae','Short scales overlap along branching sprays. Look under the green mat for older reddish wood.','North walk by Doe Library']],
  ['Clipped broadleaf shrub',['','Several upright stems support a rounded crown. Look for alternating leaves along the outer shoots.','Doe Library terrace']],
  ['Strawberry tree',['Arbutus unedo','Look for rough red fruit among toothed evergreen leaves. The small bell-shaped flowers can appear alongside ripe fruit.','Doe Library terrace']],
  ['Lesser periwinkle',['Vinca minor','Pairs of leaves grow along creeping stems. Five violet petals twist like the blades of a pinwheel.','Below the strawberry trees at Doe Library']],
  ['Daffodil',['Narcissus','A trumpet rises from a ring of six petal-like segments. Narrow leaves emerge together from the bulb.','West of the Doe terrace']],
  ['Rough cat’s-ear',['Hypochaeris radicata','Unlike a dandelion, this plant sends up branching stalks with several yellow heads. Look for a rosette of hairy leaves at ground level.','East of the Doe terrace']],
  ['Shrub',['','Several woody stems branch close to the soil. Leaf arrangement, fruit and flower structure help separate similar shrubs.','This planting has no verified species tag.']],
  ['Flowering shrub',['','Compare the number of petals, the arrangement of flowers and whether leaves grow in pairs. Flower color alone is unreliable.','This planting has no verified species tag.']],
]);
export function plantGuide(id) {
  const key=id==='Magnolia'?'Saucer magnolia':plantId(id);
  const info=notes.get(key),marine=marineByName.get(key);
  if(!info&&marine?.mode==='plant')return {
    scientific:key,marineId:marine.row[0],description:t('dive.trait.'+marine.shape,marine.note),
    habitat:t('dive.simRange','{zone} · {min}–{max} m in World',{zone:t('dive.bottom','Seabed'),min:marine.min,max:marine.max})
  };
  if(!info&&botanicalNames.has(key))return {scientific:botanicalNames.get(key)};
  if(!info) return /^[A-Z][a-z]+ (?:× )?[a-z][a-z-]+$/.test(key)
    ? {scientific:key} : {};
  const [scientific,description,habitat,places]=info;
  const bounds=key==='Cork Oak'?[6,14]:key==='Saucer magnolia'?[4,7]:null;
  const surveyHeight=bounds?.map(h=>number(h*.3048,{maximumFractionDigits:2})).join('–');
  return {scientific,marineId:marine?.row[0],surveyHeight:surveyHeight&&'Durant Hall · '+surveyHeight+' m',description:t('botany.'+key+'.detail',description),habitat:t('botany.'+key+'.site',habitat),
    regions:places?.map(([name,lat,lon])=>({name,lat,lon}))};
}
