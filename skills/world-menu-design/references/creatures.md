# Creature entries in the Journal

## How to add an entry

Look up the stable ID from `src/journal/fieldJournal.js` in `creatureGuide(entry)` from `src/journal/creatureGuide.js`. Keep these fields independent of the saved name, chosen language and location of discovery.

- Give a wild species its accepted scientific name, a short habitat label and one or two sentences describing a visible field mark or behavior. Check the identification against `src/wildlife/nativeSpecies.js`. Retain legacy save keys if a classification changes.
- Use supported survey areas for mapped animals. Include a reference for each additional checklist or authored site. Never infer a distribution from an example pin, a player's recording or a named animal's route.
- A generic bee, bird or crayfish only gets the group that the model supports. Domestic companions have no native-range pins. An original creature has an empty scientific name and uses the world's own habitats and field notes. Keep the live island catalog behind its existing loader.
- Add Spanish equivalents to `src/locales/creatures.js`. Keep scientific names, IDs and map coordinates stable. Check the same animal in both languages and confirm that opening a map leaves the recorded place and catch totals untouched. Check that several named companions of one species produce a single Journal entry. Custom looks stay in Pets and the world.
- Keep sources in this file. Use local release pages for surveyed animals. Use original wording and review the range again when adding a destination.

## Native-range examples and identification sources

The regions below identify which part of a species' range each example represents. Migrants may use that region only seasonally. A city name gives the map a useful center within a wider area.

### Mammals

- The University of Michigan's Animal Diversity Web places [fox squirrels](https://animaldiversity.org/accounts/Sciurus_niger/) in the central and eastern US, [eastern gray squirrels](https://animaldiversity.org/accounts/Sciurus_carolinensis/) in eastern North America and [western gray squirrels](https://animaldiversity.org/accounts/Sciurus_griseus/) in western forests. The examples use Illinois and Missouri, New York and southern Ontario, and the Sierra Nevada respectively.
- The [eastern cottontail](https://animaldiversity.org/accounts/Sylvilagus_floridanus/) examples are in the Midwest. The [desert cottontail](https://animaldiversity.org/accounts/Sylvilagus_audubonii/) examples are in Arizona. The [European rabbit](https://animaldiversity.org/accounts/Oryctolagus_cuniculus/) example is on the Iberian Peninsula.
- For the brush rabbit see the [US Forest Service California habitat account](https://www.fs.usda.gov/psw/publications/documents/psw_gtr037/psw_gtr037_03mammals.pdf#page=37). The mountain cottontail lives in [Bryce Canyon](https://www.nps.gov/brca/learn/nature/other-mammals.htm) in southern Utah.

### Birds in the Americas

- Cornell Lab of Ornithology's All About Birds covers the [American crow](https://www.allaboutbirds.org/guide/American_Crow), [American robin](https://www.allaboutbirds.org/guide/american_robin/overview), [song sparrow](https://www.allaboutbirds.org/guide/song_Sparrow/overview), [mourning dove](https://www.allaboutbirds.org/guide/Mourning_Dove/overview) and [peregrine falcon](https://www.allaboutbirds.org/guide/Peregrine_Falcon/maps-range). Examples span their broad North American ranges.
- Keep the old *Corvus caurinus* key for Pacific Northwest records. Cornell's [taxonomy update](https://www.allaboutbirds.org/news/elusive-cinereous-owl-gets-species-status-in-2021-taxonomy-update/) explains the change to *Corvus brachyrhynchos*.
- Western examples include the [lesser goldfinch](https://www.allaboutbirds.org/guide/Lesser_Goldfinch), [dark-eyed junco](https://www.allaboutbirds.org/guide/Dark-eyed_Junco), [western bluebird](https://www.allaboutbirds.org/guide/Western_Bluebird/maps-range), [California scrub-jay](https://www.allaboutbirds.org/guide/California_Scrub-Jay/lifehistory) and [Woodhouse’s scrub-jay](https://www.allaboutbirds.org/guide/woodhouses_Scrub-Jay/lifehistory). The last jay favors inland pinyon and juniper habitat.
- Compare the [chestnut-backed chickadee](https://www.allaboutbirds.org/guide/Chestnut-backed_Chickadee/lifehistory) of Pacific forests with the [black-capped chickadee](https://www.allaboutbirds.org/guide/black-capped_chickadee/overview) in the Northeast. Midwest pastures are typical [eastern bluebird](https://www.allaboutbirds.org/guide/Eastern_Bluebird) habitat.
- The [rufous-collared sparrow](https://animaldiversity.org/accounts/Zonotrichia_capensis/) example is in central Chile.

### Birds in Europe, Asia and Australia

- The RSPB covers British habitats of [carrion crows](https://www.rspb.org.uk/birds-and-wildlife/carrion-crow), [blackbirds](https://www.rspb.org.uk/birds-and-wildlife/blackbird), [robins](https://www.rspb.org.uk/birds-and-wildlife/robin), [great tits](https://www.rspb.org.uk/birds-and-wildlife/great-tit/), [woodpigeons](https://www.rspb.org.uk/birds-and-wildlife/woodpigeon), [starlings](https://www.rspb.org.uk/birds-and-wildlife/starling/) and [tree sparrows](https://www.rspb.org.uk/helping-nature/what-we-do/influence-government-and-business/farming/advice-for-farmers-helping-bird-species/tree-sparrow-advice-for-farmers). The [Natural History Museum](https://www.nhm.ac.uk/discover/house-sparrow-passer-domesticus.html) describes the house sparrow.
- Use the Outer Hebrides for wild [rock doves](https://www.rspb.org.uk/birds-and-wildlife/rock-dove-feral-pigeon). [Oxford researchers](https://www.queens.ox.ac.uk/news/postgraduate-student-publishes-paper-in-iscience/) distinguish these populations from city pigeons.
- See Japanese research on [large-billed crows in cities](https://www.jstage.jst.go.jp/article/janip/67/1/67_67.1.2/_article) and the Japanese government's [white-eye profile](https://www.gov-online.go.jp/pdf/hlj/20230601/highlighting_japan_june_2023.pdf#page=32). The [common myna](https://animaldiversity.org/accounts/Acridotheres_tristis/) example is in India. The [Australian Museum](https://australian.museum/learn/animals/birds/torresian-crow/) describes the Torresian crow in Brisbane.

### Butterflies

- Butterflies and Moths of North America documents the [monarch](https://www.butterfliesandmoths.org/species/Danaus-plexippus), [painted lady](https://www.butterfliesandmoths.org/species/Vanessa-cardui), [red admiral](https://www.butterfliesandmoths.org/species/Vanessa-atalanta), [orange sulphur](https://www.butterfliesandmoths.org/species/Colias-eurytheme) and [cloudless sulphur](https://www.butterfliesandmoths.org/species/Phoebis-sennae). The monarch example uses the Great Lakes summer range. The cloudless sulphur example points to southern Florida.
- Butterfly Conservation covers the [small white, large white and brimstone](https://butterfly-conservation.org/sites/default/files/butterflies-of-montgomeryshire-2017.pdf#page=12) and [large white caterpillar food plants](https://butterfly-conservation.org/news-and-blog/species-of-the-month-large-white). Use native British examples for both whites, including the small white which has spread beyond its original range.

### Companions, broader groups and original creatures

- See Animal Diversity Web for [domestic cats](https://animaldiversity.org/accounts/Felis_catus/) and [dogs](https://animaldiversity.org/accounts/Canis_lupus_familiaris/) and the [USDA agricultural thesaurus](https://lod.nal.usda.gov/nalt-core/en/page/?anylang=on&clang=en&uri=https%3A%2F%2Flod.nal.usda.gov%2Fnalt%2F42224) for chickens.
- A generic bee belongs to *Anthophila*. See the [Oxford University Museum of Natural History](https://oumnh.ox.ac.uk/wonderful-diversity-bees) and [US Geological Survey](https://www.usgs.gov/faqs/what-role-native-bees-united-states). Named campus birds are identified only as *Aves*. The generic crayfish entry uses the broader [infraorder Astacidea](https://www.ncbi.nlm.nih.gov/mesh?term=Astacoidea).
- Match companion IDs to `src/worlds/earth/regions/us/berkeley/campusPets.js` and `src/worlds/dwamptopia/settlements/strays/rules.js`. Fishing targets use `src/mechanics/fishing/fish.js`. Island wildlife supplies its own journal lines and biome IDs through `G.sys.wildlife.kinds()`.

### Possible Locations

- `src/wildlife/distribution.js` reads the active area pages for the world and the matching species pages for the map. For Cairo the [Metro environmental assessment, p. 120](https://www.eib.org/attachments/registers/47052553.pdf#page=130) lists five of the catalog birds. Keep the observation count empty for checklist-only areas.

- The [GBIF occurrence maps API](https://techdocs.gbif.org/en/openapi/v2/maps) supplies aggregated human observations. Use a verified GBIF taxon key and a coarse grid. Map coverage varies by place and observer effort. Record the accepted taxon at the level supported by the model, including genus when appropriate.
- The [fox squirrel](https://www.gbif.org/species/5219683) is *Sciurus niger*. [Animal Diversity Web](https://animaldiversity.org/accounts/Sciurus_niger/) describes its native distribution. [University of California IPM](https://ipm.ucanr.edu/home-and-landscape/tree-squirrels/) explains the introduced California populations. Identify the Berkeley campus as an introduced population.

## Scale and named dogs

Use the [Chihuahua](https://www.fci.be/Nomenclature/Standards/218g09-en.pdf), [Australian Shepherd](https://www.fci.be/Nomenclature/Standards/342g01-en.pdf), [Golden Retriever](https://www.fci.be/Nomenclature/Standards/111g08-en.pdf) and [Bulldog](https://www.fci.be/Nomenclature/Standards/149g02-en.pdf) breed standards. The AKC lists typical shoulder heights for [Chihuahuas](https://www.akc.org/dog-breeds/Chihuahua/) and [Bulldogs](https://www.akc.org/dog-breeds/bulldog/). See [the retriever’s history in Scotland](https://www.akc.org/expert-advice/news/golden-retrievers-scotland/). Keep all dogs together under the domestic taxon. Breed and coat belong to the individual. No breed is inferred from a name or colour.

Measure a standing dog from the floor to the withers. The model targets are 19 cm for Milly, 37 cm for George, 52 cm for Kaya, 55 cm for Buddy and 58 cm for Journey. These are illustration choices within breed ranges. They do not describe actual pets. Retain the coat and markings, distinctive ear shapes, natural stance, working gait and bend joints when improving the model. Keep the Journal and walking versions on the same geometry. The Journal ruler shows the current orthographic projection.

The lengths and wingspans in animalScale.js are approximate adult model targets. Compare [lesser goldfinch](https://www.audubon.org/field-guide/bird/lesser-goldfinch), [California scrub-jay](https://www.audubon.org/field-guide/bird/california-scrub-jay), [American crow](https://www.audubon.org/field-guide/bird/american-crow), [brush rabbit](https://animaldiversity.org/accounts/Sylvilagus_bachmani/) and [monarch](https://www.butterfliesandmoths.org/species/Danaus-plexippus). Use bill to tail for a bird, nose to tail for a rabbit, and the full spread for a butterfly. Nearby individuals can vary slightly in scale. For bird traits the [AVONET v7](https://doi.org/10.6084/m9.figshare.16586228.v7) eBird sheet provides species averages in millimetres for the culmen, folded wing and tail. Exclude inferred records. The folded wing measurement only covers the distance from the wrist to the tips of the primaries.
