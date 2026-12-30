// Resolve labels before selecting a render kit. Only explicit species tags
// can identify a mapped plant. No nearby sighting upgrades a surveyed point.
const synonyms = new Map([
  ["Arbutus 'Marina'",'Hybrid strawberry tree'],['Chamaerops humilis','Mediterranean fan palm'],
  ['Quercus virginiana','Southern live oak'],
  ['Ginkgo biloba','Ginkgo'],['은행나무','Ginkgo'],
  ['Quercus agrifolia','Coast live oak'],['Quercus suber','Cork Oak'],
  ['Sequoia sempervirens','Coast redwood'],['Magnolia × soulangeana','Saucer magnolia'],
  ['Magnolia x soulangeana','Saucer magnolia'],['Platanus x acerifolia','London plane'],
  ['Platanus x hispanica','London plane'],
  ['Platanus × acerifolia','London plane'],['Platanus × hispanica','London plane'],
  ['Heteromeles arbutifolia','Toyon'],['Ribes sanguineum','Red-flowering currant'],
  ['Ceanothus thyrsiflorus','Blueblossom'],['Frangula californica','California coffeeberry'],
  ['Baccharis pilularis','Coyote brush'],['Dietes bicolor','Yellow fortnight lily'],
]);
export const plantId=id=>synonyms.get(id)??id;
// Hand-fitted inventory overrides shared by the map and its Journal.
// Kit, width, rise, tint and optional height in metres.
export const inventoryTrees=new Map([
  ['Hybrid strawberry tree',['tree_round_b',.54,.73,'#54744e']],
  ['Mediterranean fan palm',['fanPalm',.76,1,null,4.2]],
  ['Ginkgo',['tree_round_b',.48,.72,'#94b84c']],
  ['Southern live oak',['tree_round_a',.84,.86,'#476f48']],
]);
// An explicit inventory silhouette is already fitted at its own scale.
export const thirdEvergreens=new Set(['Hybrid strawberry tree','Mediterranean fan palm','Southern live oak']);
const treeKinds=new Map([['Ginkgo','tree_round_a'],['London plane','tree_round_a'],['Coast live oak','coastOak'],
  ['Coast redwood','redwood'],['Fan palm','fanPalm'],['Feather palm','featherPalm']]);
export function treeKind(mapped){
  if(!mapped?.label||mapped.spread||mapped.kind==='shrub')return mapped?.kind??mapped;
  return treeKinds.get(plantId(mapped.label))??mapped.kind;
}
export function mappedName(tags) {
  for(const raw of [tags.species,tags.taxon]){
    const name=raw?.trim?.();
    if(!name||name.length>70)continue;
    if(synonyms.has(name))return synonyms.get(name);
    if(/^[A-Z][a-z]+ (?:× )?[a-z][a-z-]+$/.test(name)&&!/(?: sp| spp| hybrid| species| unknown)$/.test(name))return name;
  }
}
// Mesh, foliage, relative height and flower colour. Shape changes only
// vertically so the district's horizontal clearance check stays valid.
export const gardenShrubs = new Map([
  ['Toyon',['bush','#44673d',1.48]],['California coffeeberry',['bush','#47724d',1.19]],
  ['Coyote brush',['bush','#88a052',.76]],['Blueblossom',['bush_flowers','#486d50',.88,'#6685e4']],
  ['Red-flowering currant',['bush_flowers','#648343',1.21,'#dc5374']],
]);
// These are regional examples in generated understory, never surveyed IDs.
export function bayShrub(x,z,bloom){
  const seed=Math.abs(Math.sin(x*4.17+z*7.35)*827.51)%1;
  return bloom?(seed<.51?'Blueblossom':'Red-flowering currant'):
    seed<.32?'Toyon':seed<.68?'California coffeeberry':'Coyote brush';
}
