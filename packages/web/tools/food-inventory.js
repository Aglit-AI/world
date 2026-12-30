// Authoring/export only. Never load all menus or enumerate the registry at game startup.
import {allFoods,menuItem} from '../src/worlds/earth/food/foodRegistry.js';
import {branches} from '../src/worlds/earth/food/businessCatalog.js';
import {byCountry,groups,localSelections,generic} from '../src/worlds/earth/food/foodExamples.js';

// ISO region codes from the public domain IANA zoneinfo iso3166.tab.
const countries='AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI VN VU WF WS YE YT ZA ZM ZW'.split(' ');
export async function inventory(){
  const regions=new Intl.DisplayNames(['en'],{type:'region'});
  const foods=[...allFoods()];
  const index=new Map();
  for(const food of foods){
    if(index.has(food.id))throw Error('Duplicate food ID '+food.id);
    index.set(food.id,food);
    food.regions=[];
    food.areas=[];
    food.menus=[];
    food.examples=[];
  }
  function lookup(id){
    if(!index.has(id))throw Error('Missing food model '+id);
    return index.get(id);
  }
  const ids=keys=>keys.map(key=>lookup(menuItem(key)[1]).id);
  const coverage=[...new Set([...countries,...byCountry.keys()])].map(code=>{
    const dishes=ids(byCountry.get(code)||[]);
    for(const id of dishes)lookup(id).regions.push(code);
    return {code,name:regions.of(code),dishes};
  });
  const areas=localSelections.map(({name,code,bounds,keys})=>{
    const dishes=ids(keys);
    for(const id of dishes)lookup(id).areas.push(name);
    return {name,code,bounds,dishes};
  });
  const examples=groups.map(([pattern,keys])=>{
    const dishes=ids(keys);
    for(const id of dishes)lookup(id).examples.push(pattern.source);
    return {pattern:pattern.source,dishes};
  });
  const menus=await Promise.all(branches.filter(b=>b.loadItems).map(async b=>{
    const items=await b.loadItems();
    return {node:b.node,name:b.name,address:b.address,latitude:b.lat,longitude:b.lon,
      source:b.menu,sourceType:b.listing?'listing':'official',items:items.map(([name,id])=>({name,id}))};
  }));
  for(const menu of menus)for(const {id} of menu.items)lookup(id).menus.push(menu.node);
  return {schemaVersion:1,description:'World 3D food models. Only menus document branch offerings. Regional and cuisine examples are illustrative. Empty country selections indicate gaps. Generated combinations are visual variants.',
    coverage,areas,examples,generic:ids(generic),menus,foods};
}
