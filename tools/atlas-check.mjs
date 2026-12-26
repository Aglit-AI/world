import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {suggestions,geography,districtHit,resolveDistrict,parseRows,describe} from '../src/berkeley/placeGuide.js';
const [mission]=suggestions('La Mision');
assert.equal(mission.name,'Mission District, San Francisco');
assert.equal(suggestions('The Mission')[0],mission);
assert.equal(suggestions('Dog Patch')[0].name,'Dogpatch, San Francisco');
assert.ok(suggestions('Mission Bay').length>=2);
assert.equal(suggestions('SF Mission Bay')[0].name,'Mission Bay, San Francisco');
assert.equal(geography({}).summary,'');
assert.equal(geography({city:'Paris',district:'Montmartre',state:'Île-de-France',countrycode:'FR'}).summary,
  'Located in Montmartre, Paris, Île-de-France, France.');
const rows=readFileSync(new URL('../assets/atlas/5391959.es.txt',import.meta.url),'utf8');
assert.equal(parseRows(rows,'San Francisco','es').size,4);
assert.equal(parseRows(rows,'Other City','es').size,0);
const hit=(city,coordinates,osm_value='suburb')=>({
  properties:{name:'Mission',city,osm_value},geometry:{type:'Point',coordinates}
});
const loc=[-122.4191376,37.75993];
const features=[hit('San Francisco',[-122.42,37.775]),hit('Other',loc),
  hit('San Francisco',[0,0]),hit('San Francisco',loc,'school')];
const {signal}=new AbortController();
const original=globalThis.fetch;
try{
  globalThis.fetch=async()=>({ok:true,json:async()=>({features}),text:async()=>rows});
  assert.equal(districtHit(mission,features,signal),undefined);
  features.push(hit('San Francisco',loc));
  const item=await resolveDistrict(mission,signal);
  assert.deepEqual(item.loc,[loc[1],loc[0]]);
  let text='';
  await describe(item,signal,value=>text=value);
  assert.match(text,/Balmy Alley/);
  assert.match(text,/Pacific Ocean/);
  await describe(item,AbortSignal.abort(),()=>assert.fail('stale update'));
}finally{globalThis.fetch=original}
console.log('Passed district aliases, namesakes, geographic fallback, guide rows, exact place selection, guard rejection and cancellation.');
