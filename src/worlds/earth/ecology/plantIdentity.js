// Resolve labels before selecting a render kit. Only explicit species tags
// can identify a mapped plant. No nearby sighting upgrades a surveyed point.
const synonyms = new Map([
  ['Musa','Banana plant'],['Musa × paradisiaca','Banana plant'],['Musa x paradisiaca','Banana plant'],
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
const treeKinds=new Map([['Banana plant','banana'],['Ginkgo','tree_round_a'],['London plane','tree_round_a'],['Coast live oak','coastOak'],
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
  ['Baccharis latifolia',['bush','#518149',1.1]],
  ['Fuchsia boliviana',['bush_flowers','#356347',1.16,'#ce294c']],
  ['Toyon',['bush','#44673d',1.48]],['California coffeeberry',['bush','#47724d',1.19]],
  ['Coyote brush',['bush','#88a052',.76]],['Blueblossom',['bush_flowers','#486d50',.88,'#6685e4']],
  ['Red-flowering currant',['bush_flowers','#648343',1.21,'#dc5374']],
]);
// Illustrative understory from the local Plantae page (cube 186, cell 27467).
// Keep surveyed stems and routes intact. Cultivated Musa is a modern valley
// garden example only, never a species observation or an Inca crop.
// The hotel garden paths in OpenFreeMap 14/4891/8796 have no garden
// polygon. These illustrative offsets sit inside the eastern path loop,
// east of the pool. Run them through normal water, wall and route checks.
const valleyBeds=[
  [10,-7,'banana','Banana plant'],[18,-5,'banana','Banana plant'],
  [8,1,'shrub','Fuchsia boliviana'],[15,2,'shrub','Baccharis latifolia'],
  [22,1,'shrub','Fuchsia boliviana']
];
function valleyPlants(frame,rows,block,cell){
  const [cx,cz]=frame.position(-13.158,-72.523);
  const [i,j]=block.split(',').map(Number);
  if(cx+22<i*cell||cx+8>=(i+1)*cell||cz+2<j*cell||cz-7>=(j+1)*cell)return rows;
  const out=rows.slice();
  for(const [east,south,kind,label] of valleyBeds){
    const x=cx+east,z=cz+south;
    if(Math.floor(x/cell)!==i||Math.floor(z/cell)!==j)continue;
    // Keep surveyed and authored plants. Only displace anonymous filler
    // in this bed, before the normal road, wall and water checks.
    const near=([a,b])=>(a-x)**2+(b-z)**2<16;
    if(out.some(row=>near(row)&&(row[2]==='mapped'||row[3]!=null)))continue;
    for(let n=out.length-1;n>=0;n--)if(near(out[n]))out.splice(n,1);
    out.push([x,z,'garden',{kind,label}]);
  }
  return out;
}
export function sanctuaryPlants(frame,rows,block,cell){
  if(block)rows=valleyPlants(frame,rows,block,cell);
  if(!rows.length)return rows;
  const [a,b]=frame.coords(rows[0][0],rows[0][1]);
  if(Math.abs(a+13.16)>.04||Math.abs(b+72.54)>.05)return rows;
  return rows.map(row=>{
    const [x,z,habitat,mapped]=row;
    if(mapped||!['wood','forest','scrub','orchard','garden'].includes(habitat))return row;
    const [lat,lon]=frame.coords(x,z);
    const seed=Math.abs(Math.sin(Math.round(lat*111320)*4.17+Math.round(lon*108400)*7.35)*827.51)%1;
    if(habitat==='garden'||habitat==='orchard'){
      if(Math.abs(lat+13.1558)<.005&&Math.abs(lon+72.524)<.007&&seed<.32)
        return [x,z,habitat,{kind:'banana',label:'Banana plant'}];
      return row;
    }
    if(Math.abs(lat+13.163)>.012||Math.abs(lon+72.545)>.012||seed>(habitat==='scrub'?.76:.18))return row;
    return [x,z,habitat,{kind:'shrub',label:seed<(habitat==='scrub'?.52:.09)?'Baccharis latifolia':'Fuchsia boliviana'}];
  });
}

// These are regional examples in generated understory, never surveyed IDs.
export function bayShrub(x,z,bloom){
  const seed=Math.abs(Math.sin(x*4.17+z*7.35)*827.51)%1;
  return bloom?(seed<.51?'Blueblossom':'Red-flowering currant'):
    seed<.32?'Toyon':seed<.68?'California coffeeberry':'Coyote brush';
}
