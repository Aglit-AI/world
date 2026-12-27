import {t} from './i18n.js';

// These are examples from the 3D library, never a claim about a branch's menu.
const groups=[
  [/pizz|ピザ|披萨|피자/,['cheese','pepperoni','veggie']],
  [/burger|hamburg|mcdonald|shake shack|バーガー|マクドナルド|汉堡|버거/,['cheeseburger','fries','hamburger']],
  [/taco|burrit|mexican|taquer[ií]a|メキシ/,['regularBurrito','birria','nachos']],
  [/sushi|寿司|鮨|스시/,['maki','shrimp','rice']],
  [/ramen|noodle|udon|ラーメン|うどん|麺|面馆|拉面|국수/,['ramen','udon','dumplings']],
  [/japanese|washoku|和食|日本料理|일식/,['katsu','udon','rice']],
  [/chinese|中華|餃子|小笼|点心/,['dumplings','xiaolongbao','friedRice']],
  [/vietnam|bánh mì|phở/,['pho','sandwich','coldTea']],
  [/indian|dosa|masala|curry|इंडियन/,['dosa','dal','naan','chai']],
  [/italian|pasta|trattoria|イタリア/,['spaghetti','lasagna','ravioli']],
  [/ice cream|icecream|gelato|frozen yogurt|アイス|冰淇淋/,['gelato','sorbet','sundae']],
  [/boba|bubble tea|milk tea|奶茶|タピオカ/,['boba','coldTea','matcha']],
  [/crepe|crêpe|クレープ/,['crepe','orangeJuice','espresso']],
  [/bakery|pastry|boulangerie|p[âa]tisserie|パン屋|面包/,['croissant','muffin','espresso']],
  [/cafe|café|coffee|caff|starbucks|espresso|roaster|喫茶|カフェ|咖啡|카페/,['latte','espresso','croissant','orangeJuice']],
  [/sandwich|deli\b|subway/,['sandwich','meatballSub','orangeJuice']],
  [/fast food/,['fries','sandwich','cheeseburger']]
];
const dishes={
  cheese:['Cheese slice','pizza'],pepperoni:['Pepperoni slice','pepperoni'],veggie:['Veggie slice','veggie'],
  cheeseburger:['Cheeseburger','cheeseburger'],fries:['French fries','plain-fries'],hamburger:['Hamburger','hamburger'],
  regularBurrito:['Regular burrito','burrito'],birria:['Beef birria tacos','birria'],nachos:['Nachos','nachos/tomato/none'],
  maki:['Salmon maki','maki/salmon/none'],shrimp:['Shrimp tempura','shrimp-tempura'],rice:['Rice bowl','rice-bowl/tofu/sesame'],
  ramen:['Ramen','ramen/beef/scallions'],udon:['Udon','udon/mushroom/scallions'],dumplings:['Dumplings','dumplings/chicken/scallions'],
  katsu:['Chicken katsu','chicken-katsu'],xiaolongbao:['Shrimp and pork xiaolongbao','xiaolongbao'],friedRice:['Fried rice','fried-rice/shrimp/scallions'],
  pho:['Beef pho','pho/beef/basil'],sandwich:['Chicken sandwich','sandwich/chicken/none'],coldTea:['Iced tea','iced-tea/peach/lemon'],
  dosa:['Dosa','dosa'],dal:['Dal','dal'],naan:['Naan','plain-naan'],chai:['Chai','chai'],
  spaghetti:['Spaghetti','spaghetti/tomato/basil'],lasagna:['Lasagna','lasagna'],ravioli:['Ravioli','ravioli/spinach/none'],
  gelato:['Gelato','gelato/strawberry/none'],sorbet:['Mango sorbet','sorbet/mango/mint'],sundae:['Sundae','sundae/banana/chocolate'],
  boba:['Milk tea','milk-tea/vanilla/pearls'],matcha:['Matcha lemonade','lemon'],crepe:['Crepe','crepe/strawberry/chocolate'],
  orangeJuice:['Orange juice','orange-juice'],espresso:['Espresso','espresso'],croissant:['Croissant','croissant'],
  muffin:['Blueberry muffin','muffin/blueberry/none'],latte:['Latte','latte'],meatballSub:['Meatball sub','meatball-sub'],
  salad:['Salad','salad/avocado/none']
};
export function examples(name,info){
  const clues=[info.cuisine,info.brand,name,info.nameEn,info.style,info.theme,info.amenity];
  let ids;
  for(const clue of clues){
    if(!clue)continue;
    const text=String(clue).toLowerCase().replaceAll('_',' ');
    ids=groups.find(([pattern])=>pattern.test(text))?.[1];
    if(ids)break;
  }
  return (ids||['salad','rice','sandwich']).map(key=>{
    const [label,model]=dishes[key];
    const basic=['pizza','pepperoni','veggie','lemon','latte'].includes(model);
    return [t('biz.'+key,label),basic||model.includes('/')?model:model+'/plain/none'];
  });
}
