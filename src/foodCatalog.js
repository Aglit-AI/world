// Stable recipe keys for menu authors. ID order is irrelevant. Keep slugs
// stable across releases and only assign items a restaurant actually offers.
// Each row is a family, a list of forms, mains, and finishes. Flavour and
// garnish indices also select pieces in foodRecipes.js, so keep their order.
export const baseFoods=Object.freeze(['latte','lemon','egg','oats','pizza','pepperoni','veggie','wings']);
const savoury='tomato mushroom chicken tofu avocado salmon beef shrimp aubergine squash';
const herbs='basil scallions sesame radish chilli onion olives sweetcorn feta peppers';
const berries='strawberry blueberry mango peach cherry raspberry banana kiwi pineapple blackberry';
const sweets='almonds chocolate mint pistachio coconut sprinkles caramel hazelnuts pecan wafers';
const cafe='vanilla cocoa matcha caramel hazelnut strawberry cinnamon mocha coconut pistachio';
const sets=[
  ['Bakery','pizza flatbread focaccia crostini bagel toast tartine pita naan bruschetta',savoury,herbs],
  ['Street food','burger slider baguette sub sandwich panini taco tostada quesadilla wrap',savoury,herbs],
  ['Bowls','rice-bowl poke-bowl grain-bowl donburi curry-rice risotto fried-rice quinoa-bowl couscous paella',savoury,herbs],
  ['Pasta & noodles','ramen udon pho soba spaghetti linguine penne ravioli gnocchi fusilli',
    'tomato mushroom chicken tofu spinach salmon beef shrimp aubergine squash',herbs],
  ['Small plates','salad skewers nachos dumplings maki fries baked-potato omelette quiche rice-cakes',savoury,herbs],
  ['Breakfast','pancakes waffle french-toast porridge yoghurt granola chia-pudding crepe oats smoothie-bowl',berries,sweets],
  ['Patisserie','cupcake cheesecake tart muffin doughnut layer-cake brownie eclair shortcake swiss-roll',berries,sweets],
  ['Desserts','sundae gelato sorbet parfait ice-cream-cone pudding panna-cotta mousse trifle custard',berries,sweets],
  ['Cold drinks','lemonade iced-tea fruit-punch soda spritzer slush smoothie lassi cooler agua-fresca',berries,
    'lime orange lemon mint basil cucumber ginger rosemary lychee boba'],
  ['Café','latte cappuccino flat-white macchiato cold-brew frappe milkshake iced-latte steamer milk-tea',cafe,
    'cream cacao-nibs marshmallow almonds biscuit pearls white-chocolate nutmeg caramel-drizzle wafer'],
  ['Classics','hamburger cheeseburger double-cheeseburger plain-fries plain-naan croissant espresso orange-juice chai lasagna cheese-sticks shrimp-tempura potato-croquette dosa dal burrito birria breakfast-burrito ham-croissant lanzhou-beef spicy-noodles bone-noodles xiaolongbao folded-wrap meatball-sub chicken-katsu pyongyang-raengmyon pyongyang-onban popcorn corn-dog','plain','none']
];

export const families=sets.map(([name,forms,mains,finishes])=>({
  name,forms:forms.split(' '),mains:mains.split(' '),finishes:finishes==='none'?['none']:[...finishes.split(' '),'none']
}));
const forms=new Map();
for(const [group,family] of families.entries()){
  family.forms.forEach((form,index)=>forms.set(form,{group,index,family}));
}
export const recipeCount=families.reduce((n,f)=>n+f.forms.length*f.mains.length*f.finishes.length,0);
export const words=slug=>slug.replaceAll('-',' ');
export function recipe(id){
  if(typeof id!=='string')return null;
  const [form,main,finish,extra]=id.split('/');
  const base=forms.get(form);
  if(!base||extra!==undefined)return null;
  const {family,group,index}=base;
  const a=family.mains.indexOf(main),b=family.finishes.indexOf(finish);
  if(a<0||b<0)return null;
  return {id,form,main,finish,group,index,a,b};
}
export function* recipes(query='',category=''){
  const terms=words(query.toLowerCase()).split(/[^a-z0-9]+/).filter(Boolean);
  for(const f of families){
    if(category&&category!==f.name)continue;
    for(const form of f.forms)for(const main of f.mains)for(const finish of f.finishes){
      const id=[form,main,finish].join('/');
      const text=words(id);
      if(terms.every(term=>text.includes(term)))yield id;
    }
  }
}
