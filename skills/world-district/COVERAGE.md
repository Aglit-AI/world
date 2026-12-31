# World building coverage

**Tier 3 first for Lucky arrivals and outward expansion.** Prioritize visible default buildings along the arrival, reverse view and first connected streets. Fit a documented handmade example to each eligible footprint, street orientation, height and local building use. Record rule version, reference, affected edges and revision in the private receipt. Preserve stronger work. Add Tier 2 features where matched aerial samples actually inform them and Tier 1 details where exact photographs support them. Keep those evidence scopes separate. Follow the full district requirements for interiors and context.

Judge the silhouette from the approach and the depth at walking distance. Check roof pitch, ridges, eaves, wall thickness, reveals, openings, glazing and ground contact against local examples. Avoid repeated identical boxes, painted-on windows and oversized trim. Keep courtyard holes and passageways open. Palette changes alone do not satisfy a building repair. Inspect nearby generic shells after streaming settles. A missing, duplicated or displaced shell needs a separate geometry or loading fix. Record unresolved work and defer unavailable views without claiming a pass.

**Batch terminal use.** Reuse one task-owned terminal for related source reads. Group independent checks into one bounded command and return only the relevant lines. Avoid nested persistent shells, large recursive scans and repeated polling. Close only shells you created after confirming their commands and any required services have finished. Never terminate a shared terminal or another worker’s session.

Verify the assigned project and file access before drafting. On a denied save or stale mount, stop writes and check whether the original change landed. Keep the same owner and record the original task, path, candidate hash and recoverable draft reference in the existing private handoff. Use only the registered project workflow. Never copy a checkout or create a competing draft. Mark source delivery pending until canonical readback matches.

**Guest entry check.** In your reserved isolated QA slot, load the assigned pose on World Dev or its loopback Dev server with exactly one `dev=1` query parameter before the URL fragment. Keep the other pose parameters. Use the lowest settings, 6 fps and muted audio. Confirm the Dev version marker and use guest Play. Sign-in opens a separate agreement review. Never use sign-in for these walks. If the prompt appears, check the final URL and build once. If a corrected guest launch still requires confirmation, leave the prompt untouched and hand off pending QA. Do not fabricate a consent receipt, change cookies or reuse a player's session. Close your own QA tab and verify closure.

**Batch artist handoff.** When the assignment allows deferred verification, finish supported work and return the draft for review as soon as the remaining step requires a reserved guest, personal confirmation, an agreement or an independent reviewer. Leave one pending walk in the designated private receipt with the owner, site, revision, inputs, exact pose, blocked step and next check as required in the main skill. Include the receipt reference and any known failures in the result. Close only your own verification tabs and confirm closure. Never accept terms or sign in on someone’s behalf.

Do not open a separate task, request a reply, poll for a slot or set a wake timer solely for that deferred check. The coordinator batches walks in eligible reserved sessions and routes failures back to the original owner. Keep verification and acceptance pending. Honor explicit holds and assignments that require a live check before proceeding.

**Fast frontage lookup.** For an assigned z14 tile, first read `tools/_local/world-frontages/arrival_X_Y.json` if available. This private shortlist uses local map packs and is ordered by distance to the first arrival. Check the origin and pack hash against the active tile. Each candidate has a ring in 4096 tile units, a zero-based nearest edge and a local ring key. Reuse the outline and source feature ID when present. Confirm the actual exposed frontage and ownership before editing. Record the changed ring key, affected edges and source in the private receipt. Never credit an entire footprint to a path, trim, or a facade change.

**Optional facade studies.** If listed in `tools/_local/world-frontages/drafts/manifest.csv`, read the matching draft JSON alongside the shortlist. Skip missing or mismatched drafts immediately. Match the source hash, origin, ring key and points against the current shell. Each inferred box gives role, x, y, z, width, height, depth and yaw in radians. Use metres east and south of the packet origin for x and z, with y above that shell’s own base. Refit to the live edge and grade. Check materials, openings, local style and adjacent structures before adapting any detail. A roof edge alone earns no building upgrade. Never bulk-register studies or include private packets in commits.

A missing pack or empty shortlist does not establish empty land. Check existing authored sources and the local site receipt, then move to the next supported feature. A candidate does not establish a default, permission, visual evidence, tier or approval. Keep private packets out of commits.

**Keep the expansion queue moving.** In a batch, check the existing receipt, local maps and the most relevant available reference first. When those leave a gap, record the missing evidence and the next useful source once. Continue with a supported feature in the assigned area. Missing floor plans do not block exterior work. Use a lower tier only when its own requirements are met. Preserve stronger existing evidence.

If no supported change remains, return the assignment with “no change” and the reason so the scheduler can dispatch the next eligible site. Do not hold a worker, set a retry timer or repeat the same search solely because data is missing. Keep deferred verification on the original receipt. Respect ownership, access restrictions, reservations and explicit holds. Never take over another assignment.

For every actual change, include the mapped feature ID or georeferenced outline, component, level, evidence tier, source, prior and served revision hashes in the private receipt when available. Identify the actual surface for paths and facade details. Exclude unchanged features and unknown areas from expansion measurements.

**Detail and evidence are separate.** Follow [Living streets and floor plans](SKILL.md#living-streets-and-floor-plans-at-every-tier). Even Tier 3 includes ambient NPCs, contextual artwork, plausible local vegetation and fauna, and floor plans inferred from windows, floor elevations, stairs, landings and entries. At Tiers 2, 1 and 0 aim for full detail inside and outside. A roof image cannot verify a floor plan. Mark inferred and mixed layouts per floor, keep unresolved details open and retain higher-quality evidence. Verify the integrated result in play.

**Precedence is 0 → 1 → 2 → 3 → 4.** Resolve overlaps at the exact covered footprint, level and component. Retain higher-priority work through loading and refresh. A lower tier may fill a gap without downgrading the owner.

Use the strongest evidence actually used for the named feature and revision. Record coverageTier separately from engine detailTier, review status, source permissions and training eligibility. These numbers are internal. Never label a whole city from a single building or a whole building from a roof.

| Tier | Required evidence | What it establishes |
| --- | --- | --- |
| 0 · Interior and exterior maps | Exact site and exterior map plus aligned plans for every level, with the exterior and surroundings documented. Match playable geometry, entrances, connections and both live maps. | Whole-building coverage requires independent review on that revision. A scoped pass covers that scope alone. |
| 1 · Site photography | Inspected exterior photos of this particular building and its surroundings, tied to the modeled location. | Site-specific facade, approach and context. Inferred interiors stay separately recorded. |
| 2 · Aerial reconstruction | Georeferenced aerial imagery sampled over the footprint and used to produce a feature in bulk. Retain provider, location and contribution. | Only the features derived from the image, such as roof colour. A provider region, footprint, height tag or available image by itself earns no credit. |
| 3 · Rules from examples | A reusable rule derived from handmade places and fitted to local measurements or footprint. Record the rule and version. | Plausible generated geometry, such as a repeated floor plate, room pattern or lift core. Never present inferred layouts as observed. |
| 4 · Default | Base renderer with no stronger contribution for this feature. | Ordinary fallback appearance. No coverage record means unknown, not a confirmed Tier 4 result. |

## Exterior passes

Prioritize visible coverage before new interiors. Use the evidence table above per component. Record distinct affected building IDs, the rule version or image evidence, unchanged control examples and the actual frontage inspected. Count overlapping passes once per feature at the strongest supported tier. Report verified exterior coverage separately from implemented, served, walked and independently reviewed whole buildings. Never count the radius of a rule as completed coverage. Leave unbuilt interiors on the same owner's backlog.

## Applying the rubric

Record buildingId, revision, scope, coverageTier, sourceIds and method in the private revision receipt. Keep each floor and feature distinct. A roof can be Tier 2 while the rooms are Tier 3. A map legend must state whether it shows candidates, generated output or verified gameplay. For mutually exclusive footprint counts, label the strongest observed contribution and keep other contributions inspectable. A draft, old numeric marker or listing cannot establish a pass. Missing evidence stays unknown. Protect authored work and keep all levels in scope. When evidence arrives, revise only affected areas and recheck dependent routes and maps.

## Delivery checklist

- Before more work, reconcile unintegrated receipts with the original owner. Pin the canonical site ID, file, input SHA-256 or confirmed absence, and expected output SHA-256.
- Record private draft, accepted, installed, registered, served, visible and walked separately for each revision. Trace the loader and tile or direct registration to the intended file. Check the Popular registry ID, aliases and arrival against that site.
- Compare canonical and served hashes on the same build. Confirm the intended geometry appears at the arrival and reverse view after settling. A served file alone cannot prove visibility.
- At bends, verify both wall segments, maps and collision use the same world coordinates for each opening. Walk the sill both ways and check leaf contacts through the full swing. Record the nearest outstanding gaps and any blocked checks.
- When World rendering is deferred, public reference research in a temporary tab remains allowed unless separately restricted. Keep walkthrough evidence pending.

## Previous conventions

- Tier 0 was independent approval for handmade work. Earlier reviews scoped to public areas cannot establish a complete building. Retain their component evidence.
- Tier 1 was the default for handmade work, including provisional interiors. The runtime uses it to protect authored content. Retain that protection when evidence is missing.
- Tier 2 appears on original survey and model outputs in src/berkeley/originalRegistry.js and originalTiles/index.json. This alone does not establish aerial use.
- The previous map grouped inferred styles under “Inferred style” in src/berkeley/coverage.js. No separate universal Tier 3 requirement was found. Reusable rules derived from handmade examples now belong here.
- Tier 4 included default procedural shells and some regional rules. Plain fallback remains Tier 4. A documented rule transferred from examples qualifies for Tier 3 on its fitted scope.

The old appearance panel grouped custom artwork, survey or material data, inferred style and defaults. Its categories do not map one-to-one onto evidence tiers. Preserve its historical numbers and do not migrate review status automatically.

## Private draft inventory

Run `node tools/building-coverage.mjs` to produce one local z14 sample tile per atlas city, listed campus anchor and selected district. Duplicate tiles are processed once. Run `python3 tools/building-roofs.py` with Pillow to sample available imagery. Both write only under tools/_local/workspace/generated/coverage-v1. Keys identify tile-local draft shapes, not ownership. The private batches are measurements of candidate geometry. Runtime fitting additionally checks actual frontages, grades, registered sites and existing interiors. Never publish raw evidence or replace stronger geometry from this inventory.

## Oblique aerial photographs and district rules

A high-angle photograph showing the sides of many buildings can support Tier 2 on individual visible features when the photo is matched to those footprints and used directly in bulk. A shared palette suggested by the view is Tier 3. Record which buildings and sides are visible, preserve better evidence and leave hidden sides and floors inferred. A skyline photo alone does not qualify the area for Tier 1. Top-down imagery can also inform a Tier 3 rule.

The first four skylineFamily entries in architecture.js use the following district references. The four linked angled photos were inspected directly on 29 December 2026. The chosen colors are illustrative. No exact facade match, camera calibration, source pixel measurement or training permission is implied.

0. [West Shinjuku](https://www.artefactoryimages.com/27609782/) — vary glass and pale solid framing within the office cluster.
1. [Seoul City Hall and plaza](https://data.si.re.kr/photo/05X11442Dc5000) — mix charcoal glazing with light frames and warm grey walls.
2. [Shanghai People's Square](https://service.shanghai.gov.cn/sheninfo/specialdetail.aspx?Id=c66e4740-d80c-4f68-90e8-cd972feec624) — mix blue-green glass, warm masonry and stone tones on towers around the square.
3. [Jamsil from Lotte World Tower](https://en.sedaily.com/finance/2026/07/26/ultra-pricey-single-homes-over-66-billion-won-got-461) — related white and grey finishes on residential towers only.

The map counts the saved footprint and roof batch separately from these runtime paint rules. The comparison previews reconstruct generic palettes on draft footprints using inferred heights and simplified rendering. They do not establish in-game appearance or independent approval.

## Worldwide skyline coverage

The distant preview and the settled neighborhood use the same regional lookup per 128 m cell. Country hints are approximate, particularly on islands and near borders. The nearest city profile holds full weight for the inner third of its radius and fades to zero at the edge. The default radius is 12 km. Check the optional ninth preset field for shorter ranges. The twelve city references from Kinshasa through Alexandria use 4–10 km. Keep metal pitches on low homes even when the tallest buildings in a skyline have roof terraces. The Kano through Surabaya batch uses 4–8 km radii. Chennai and Surabaya retain regional finishes on a seeded quarter of small homes. Ankara and Bursa allow fitted mid-rise ridges. Treat these proportions as estimates. Liwan and Zhujiang New Town have separate profiles. The Liwan through Zhengzhou group uses 3–7 km radii. Only qualifying apartment blocks in Hefei, Dalian and Qingdao get additional ridges. Tower examples in Weifang, Shenyang, Jinan and Zhengzhou leave small homes on regional finishes.

The Caracas through Fort Worth profiles extend 3–6 km. Check border samples in Tijuana, Mexicali, Ciudad Juárez and Asunción against the neighboring country. Retain regional homes where the source describes only larger blocks. The seeded terrace mix in Santo Domingo, Santiago de los Caballeros and Port-au-Prince is a Tier 3 estimate. Preserve mapped shapes and stronger evidence.

The Luanda through Khartoum North profiles use 3–7 km radii. Camayenne uses a 750 m apartment example within Conakry, leaving small homes on the broader profile. Check both sides of Brazzaville, Lomé and N’Djamena where borders constrain the transfer. Verify actual facade rule counts separately from tile changes. The terrace share is a seeded estimate among eligible buildings, one half in Mogadishu and one quarter in Ouagadougou, Abobo and Douala.

Kanpur through Kota use 3–6 km radii, except for the 1.5 km Kashmir village example. The two Hanjishart points share one profile, as do Pimpri and Pimpri-Chinchwad. Keep Hyderabad in Sindh separate from Hyderabad in Telangana. Population fields can represent a district and must never imply a building count. Most small homes retain regional terraces where a single house or market inspired the pitched roof. Gazipur mixes terraces with sheet roofs. Treat proportions, renderings and transferred architectural examples as Tier 3.

New Territories through Zamboanga use 1.5–7 km radii. Preserve regional roof forms where evidence supports only color or material. Use the same small-building exemptions for infill, raised sections, ordinary schools and larger blocks. Dedicated Korean stock and authored campuses keep precedence. The Budta anchor has no demonstrated change on mapped geometry. Keep population anomalies for Budta and Malingao visible in the coverage report. References to historic cores and business districts in China use 3.5–6 km. Their roof colors and facade materials are Tier 3 interpretations of aerial descriptions. This is the influence of a style rule. Never record the circle as a surveyed area. City reference URLs and notes stay in the private generated/city-references-v1.json file. The draft lookup reports the regional candidate separately from direct evidence.

Use the Node 24 command `node tools/building-skyline.mjs` after building the private draft inventory for regional finish counts. Add a quoted city name for paired mesh exports or `--all` for every sampled tile. Outputs stay in tools/_local/workspace/generated/skyline-v1. The comparison holds draft footprint geometry, heights, seed and directly sampled colors fixed. Its horizon meshes do not contain live road, terrain, artist, street or collision overrides. A matched pair cannot establish a completed gameplay review.

Compare the first horizon, settled skyline and street view before giving visual credit. Check the deck color after failed pitch fits, the top of every inferred ridge against the existing building height, the roof collision surface, the name on the entry canopy and any mapped or authored overrides. Small secondary footprints may inherit a finish without introducing new doors, window bays or storeys.

For a campus comparison use `node tools/building-skyline.mjs --campuses`. This holds the district finish in the baseline and enables the campus estimate in the second frame. The radius applies to eligible footprint centers, never an entire district or a claim of university ownership. Treat the colors as Tier 3. Keep URLs, cues and radii in the private generated/campus-references-v1.json inventory. Check matching draft IDs with `node tools/building-sources.mjs TILE/ID`. Count only the sampled tile, including when the campus extends beyond its edge.

## Settlement sampling

Use the GeoNames cities15000 export (https://download.geonames.org/export/dump/, CC BY 4.0). Run `node tools/region-points.mjs /path/to/cities15000.txt` to rebuild the private settlement sample and local reference file. Review the emitted rows against buildingRegions.js before updating them. These are fallback finish adjustments around settlements where the timezone would imply a different regional style. They do not establish boundaries, building ownership or visual accuracy. Apply only when the original conflicting hint is present. Keep a competing settlement outside the adjustment radius.

Use `node tools/building-coverage.mjs --settlements` and then `node tools/building-skyline.mjs --settlements`. Keep the settlement manifest separate from the city and campus series. Both share draft IDs. The first populated place by GeoNames population per code excluding PPLX is a sampling anchor. A tile may cross a border, contain almost no mapped stock or miss the actual center. Report absent tiles, empty samples, unchanged counts and geographic gaps separately. Do not sum overlapping series. The Kralendijk and Macau harbor estimates use smaller local radii than major cities. Look up the source by tile and draft ID. Neither constitutes direct photo coverage of an individual shell.

## Aerial roof refresh

For a US draft tile with existing center observations, use `node tools/building-usgs.mjs 'Stanford · Main Quad'` to inspect gaps. Add `--save` to retain only accepted colors and source metadata. The sampler excludes missing images, footprints crossing the mosaic edge and previously covered roofs. Individual `roof.imagery` takes precedence over tile imagery for that roof. Keep the earlier tile record for previous observations. Run `node tools/building-skyline.mjs --roof-fill --all` to check that expanding paint leaves geometry and window layout unchanged. This reviews saved drafts. The game obtains its own resident imagery.

When adding an imagery source, verify the actual GetMap or tile response accepts the game origin. Check the served connect-src header for both game pages and keep server/csp.mjs synchronized with the exact provider paths. An offline response alone cannot establish live access.

The live skyline and nearby building pass share a footprint color cache. The renderer requests no extra imagery to refresh distant cells. Only resident patches supply fresh observations. If a fresh sample is unavailable, use a matching saved aerial color before the ordinary regional finish. Run `node tools/building-roof-packs.mjs` after refreshing the private inventory. The optional files in src/berkeley/roofColors preserve provider, color, sample count, an opaque source ID and a signature of every ring. Resolve IDs with `node tools/building-sources.mjs TILE/ID`. Preserve the original draft revision for source lookup. Match the original tile and all rings before applying, recheck stronger evidence at draw time and never infer new coverage from neighboring signatures. Reject edges, transparent pixels, courtyards, vegetation and weak samples. A direct roof observation has its own Tier 2 source record. Do not propagate its tier to the shell, layout or floors. In the private draft inventory the top-level tier applies to the draft layout or fallback shell, with roof.coverageTier separate. Run `python3 tools/building-roofs.py --migrate` for older roof records.

For an offline comparison use `python3 tools/building-roofs.py --compare Paris Tokyo Osaka 'San Francisco'`. The provider mosaic is passed in memory to building-aerial.mjs. This compares the game skyline on the same saved footprints before and after a photo revision. Keep source URLs with the sampled footprints. The older atlas uses a separate polygon mask and median sampler. Counts can differ from the live sampler. A comparison proves neither an in-game walkthrough nor a surveyed roof shape.

## Segmented high-rises

A tall mapped building may consist of adjacent full-height sections. Use a shared finish seed only for a compact group of at least three polygons joined by identical reversed edges at one height. Point contacts, nearby addresses and a shared name are insufficient. Leave every ring, floor, collision, entry, axis and authored module in place. Recheck the guard on each part when stronger metadata arrives. Paint provides no evidence of a tapered volume or a working floor.

For the 29 December 2026 finish review, the [Salesforce Tower architect](https://pcparch.com/news/salesforce-tower-celebrates-its-grand-opening) describes light metal accents and a screened crown. [KPF](https://www.kpf.com/news/lotte-world-tower-opens-in-seoul) describes silver glazing and white metal on Lotte World Tower. The two Tier 3 profiles are confined to the recorded coordinates, heights and section groups. Their per-building notes and candidate fragment IDs are in the private generated/tower-references-v1.json inventory. Use `node tools/building-sources.mjs Q14684154` and `node tools/building-sources.mjs Q494895`. Do not count the separately authored Mission entrance as whole-building coverage.

The [Salesforce facade team](https://www.permasteelisagroup.com/project/salesforce-tower/) and [Lotte architect](https://www.kpf.com/project/lotte-world-tower) inform the silhouette only. In skyline and rail views, towerOutline.js scales upper widths around a shared center after all expected section counts, areas, heights and location match. These Tier 3 estimates leave walkable geometry and floor plans unchanged. Run node tools/building-profiles.mjs to compare straight and tapered meshes and check joints on level and sloped ground.

### Raised sections

Use `node tools/building-vector-review.mjs` for the skyline sample and add `--cached --views` for paired meshes. The private vector-review-v1 directory stores pinned source tiles, per-section outlines and component estimates in each *-raised.json, and the tile inventory. Treat these as visible vector sections before street-level overrides. They include raised parts that are deliberately absent from the ground-plan draft registry. Keep paint and roof evidence independent. A raised section can inherit Tier 3 colors without creating a new address or inferring access. Thin bands below 3 m receive no new window rhythm. Retain explicit posts, canopies, handmade parts, map colors and roof photos. Small supports below 10 square meters need separate identification.

### Regional roof fits

Keep roof shape and finish separate. Inferred gable and hip fits use the mapped outline and total envelope. A default five-meter extrusion is weak evidence. Never turn it into a surveyed ridge, floor count or private access decision. Existing roof tags, attached edges, reviewed work and survey data take priority. Skip notches and courtyards for the convex cut. Use the same clipped planes for slope triangles and walking height. Direct imagery colors override inferred paint.

Tier 3 color families for small roofs use aerial reference descriptions. [Manila](https://www.abc.net.au/news/2026-04-04/philippines-south-east-asia-gas-crisis/106530030) has mixed colored sheets. [Bangkok](https://www.fotoref.com/products/bangkok-old-market-street-drone-view) and [Khlong Toei](https://www.pond5.com/stock-footage/item/159688660-bangkok-4k-klong-toey-slums) inform weathered metal and gray-blue accents. [Hanoi](https://onetripwithlocal.com/blog/self-guided-tour-hanoi-old-quarter/) combines tile, green sheet and mineral tones. [Lagos](https://www.freepik.com/videos/lagos-slum) informs rust and weathered browns. The proportions are design choices. None of these references establishes individual roof geometry or exact paint.

The private generated/roof-study-v1/pitch/records.json rows contain tile key, center latitude and longitude, area, envelope height, inferred form, rise, corner count and outline clipping. Join to inventory.json by key for vector source. This is an offline skyline comparison before street-level overrides.

### Neighborhood height estimates

The skyline may replace an untagged five-meter extrusion using the median storey count from at least three comparable buildings within 80 m. With fewer close observations, a 160 m search requires at least six observations, narrower area matching for the outer ring and 80 percent agreement within one storey. The first ring must be compatible. Each vote comes from the original observations, never a prior estimate. These are Tier 3 heights only. Preserve floors, surveyed models, stronger height evidence and authored geometry. Street rendering can refine the estimate when structural, use or level data arrives.

Run `node tools/building-vector-review.mjs --cached` with the existing private inventory to regenerate per-tile *-heights.json. For the original withheld-map comparison see generated/roof-study-v1/height/{inventory,blocks}.json. Report evaluation denominators separately. Only places with enough evidence receive the estimate. Neither evaluation measures physical height on site.
