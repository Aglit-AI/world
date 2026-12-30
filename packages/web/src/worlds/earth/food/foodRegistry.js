// Keys are translated menu labels. Stable model IDs also identify journal
// entries. Multiple labels may share a model, never a restaurant attribution.
import {families,recipe,recipes,words,baseFoods} from './foodCatalog.js';
import {t} from '../../../i18n.js';

const labels={
  popcorn:['Popcorn','popcorn/plain/none'],
  cornDog:['Corn dog','corn-dog/plain/none'],
  cheese:['Cheese slice','pizza'],
  pepperoni:['Pepperoni slice','pepperoni'],
  veggie:['Veggie slice','veggie'],
  cheeseburger:['Cheeseburger','cheeseburger/plain/none'],
  fries:['French fries','plain-fries/plain/none'],
  hamburger:['Hamburger','hamburger/plain/none'],
  regularBurrito:['Regular burrito','burrito/plain/none'],
  birria:['Beef birria tacos','birria/plain/none'],
  nachos:['Nachos','nachos/tomato/none'],
  maki:['Salmon maki','maki/salmon/none'],
  shrimp:['Shrimp tempura','shrimp-tempura/plain/none'],
  rice:['Rice bowl','rice-bowl/tofu/sesame'],
  ramen:['Ramen','ramen/beef/scallions'],
  udon:['Udon','udon/mushroom/scallions'],
  dumplings:['Dumplings','dumplings/chicken/scallions'],
  katsu:['Chicken katsu','chicken-katsu/plain/none'],
  xiaolongbao:['Shrimp and pork xiaolongbao','xiaolongbao/plain/none'],
  friedRice:['Fried rice','fried-rice/shrimp/scallions'],
  pho:['Beef pho','pho/beef/basil'],
  sandwich:['Chicken sandwich','sandwich/chicken/none'],
  coldTea:['Iced tea','iced-tea/peach/lemon'],
  dosa:['Dosa','dosa/plain/none'],
  dal:['Dal','dal/plain/none'],
  naan:['Naan','plain-naan/plain/none'],
  chai:['Chai','chai/plain/none'],
  spaghetti:['Spaghetti','spaghetti/tomato/basil'],
  lasagna:['Lasagna','lasagna/plain/none'],
  ravioli:['Ravioli','ravioli/spinach/none'],
  gelato:['Gelato','gelato/strawberry/none'],
  sorbet:['Mango sorbet','sorbet/mango/mint'],
  sundae:['Sundae','sundae/banana/chocolate'],
  boba:['Milk tea','milk-tea/vanilla/pearls'],
  matcha:['Matcha lemonade','lemon'],
  crepe:['Crepe','crepe/strawberry/chocolate'],
  orangeJuice:['Orange juice','orange-juice/plain/none'],
  espresso:['Espresso','espresso/plain/none'],
  croissant:['Croissant','croissant/plain/none'],
  muffin:['Blueberry muffin','muffin/blueberry/none'],
  latte:['Latte','latte'],
  meatballSub:['Meatball sub','meatball-sub/plain/none'],
  onban:['Pyongyang onban','pyongyang-onban/plain/none'],
  raengmyon:['Pyongyang cold noodles','pyongyang-raengmyon/plain/none'],
  mandu:['Mandu','dumplings/tofu/scallions'],
  skewers:['Chicken skewers','skewers/chicken/onion'],
  couscous:['Vegetable couscous','couscous/squash/onion'],
  pita:['Aubergine pita','pita/aubergine/none'],
  paella:['Shrimp paella','paella/shrimp/peppers'],
  waffle:['Strawberry waffle','waffle/strawberry/chocolate'],
  bagel:['Salmon bagel','bagel/salmon/onion'],
  lassi:['Mango lassi','lassi/mango/none'],
  taco:['Chicken taco','taco/chicken/onion'],
  salad:['Salad','salad/avocado/none'],
  nachoFries:['Chicken nacho fries','fries/chicken/chilli'],
  lanzhou:['Lanzhou beef noodles','lanzhou-beef/plain/none'],
  meatNoodles:['Spicy meat sauce noodles','spicy-noodles/plain/none'],
  boneNoodles:['Beef bone noodles','bone-noodles/plain/none'],
  crispyChicken:['Crispy chicken sandwich','sandwich/chicken/none'],
  steakSandwich:['Steak sandwich','sandwich/beef/none'],
  breakfastBurrito:['Breakfast burrito','breakfast-burrito/plain/none'],
  hamCroissant:['Ham and cheese croissant','ham-croissant/plain/none'],
  egg:['Egg and cheddar sandwich','egg'],
  oats:['Overnight oats with dried fruit','oats'],
  wings:['Chicken wings','wings'],
  cheeseSticks:['Fried cheese sticks','cheese-sticks/plain/none'],
};
const names=new Map();
for(const [key,[,id]] of Object.entries(labels)){
  if(!names.has(id))names.set(id,[]);
  names.get(id).push(key);
}

export function menuItem(key){
  if(!Object.hasOwn(labels,key))throw new RangeError('Unknown food label '+key);
  const [label,id]=labels[key];
  if(!baseFoods.includes(id)&&!recipe(id))throw new RangeError('Unknown food model '+id);
  return [t('biz.'+key,label),id];
}
export const menuItems=keys=>keys.split(' ').map(menuItem);

const stories={
  'pyongyang-onban':['onban','In this version of Pyongyang onban, rice sits in hot chicken broth beneath mushrooms and shredded chicken. A mung bean pancake topped with fine strips of egg crowns the bowl.',
    'https://exploredprk.com/cuisine/traditional-korean-dish-pyongyang-onban/'],
  'pyongyang-raengmyon':['raengmyon','Pyongyang’s cold buckwheat noodles are served in a brass bowl. The long strands symbolize a wish for a long life.',
    'https://ich.unesco.org/en/RL/pyongyang-raengmyon-custom-01695']
};

export function food(id){
  const r=recipe(id);
  if(!r&&!baseFoods.includes(id))return null;
  const form=r?.form||id;
  const main=r&&r.main!=='plain'?r.main:null;
  const finish=r&&r.finish!=='none'?r.finish:null;
  const aliases=(names.get(id)||[]).map(key=>menuItem(key)[0]);
  const title=[main,form].filter(Boolean).map(words).join(' ')+(finish?' with '+words(finish):'');
  const name=aliases[0]||title[0].toUpperCase()+title.slice(1);
  const story=Object.hasOwn(stories,form)?stories[form]:null;
  return {id,name,aliases,form,main,finish,category:r?families[r.group].name:'House dishes',
    builder:!r?'base':main?'recipe':'classic',
    note:story?t('journal.'+story[0],story[1]):'',reference:story?.[2]||null};
}

// Only authoring tools enumerate the entire combinatorial library.
export function* allFoods(){
  for(const id of baseFoods)yield food(id);
  for(const id of recipes())yield food(id);
}
