import {roadLocation} from './worlds/earth/streets/traffic/trafficWorld.js';
import {menuItem} from './foodRegistry.js';

// These are examples from the 3D library, never a claim about a branch's menu.
export const groups=[
  [/onban|온반/,['onban','raengmyon','mandu']],
  [/pyongyang|raengmyon|평양|랭면|옥류관|okryu/,['raengmyon','onban','mandu','rice']],
  [/korean|한식|한국|조선료리/,['mandu','rice','raengmyon']],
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
// Starter selections for unnamed cuisines. Extend these with stable dish keys
// as regional models arrive. Branch menus bypass this module entirely.
const regions=[
  ['KP','raengmyon onban mandu rice'],['KR','mandu rice raengmyon'],
  ['JP','udon maki katsu'],['CN HK MO','dumplings xiaolongbao friedRice'],
  ['TW','xiaolongbao friedRice boba'],['VN','pho sandwich coldTea'],
  ['TH ID MY SG PH','friedRice skewers coldTea'],['IN','dosa dal lassi'],
  ['PK BD NP','dal naan chai'],['LK','dal rice chai'],
  ['IT VA SM','ravioli spaghetti gelato'],['FR MC','crepe croissant espresso'],
  ['ES','paella croissant espresso'],['BE','waffle fries espresso'],
  ['GB IE','sandwich fries latte'],['AT DE CH NL','sandwich fries espresso'],
  ['TR GR CY LB IL JO SY EG PS','pita skewers salad'],['MA TN DZ','couscous skewers orangeJuice'],
  ['MX','taco birria regularBurrito'],['US','hamburger fries cheese'],
  ['CA','bagel fries sandwich'],['AU NZ','latte sandwich salad'],
  ['BR AR CL PE CO ZA','skewers salad orangeJuice']
];
export const byCountry=new Map(regions.flatMap(([codes,keys])=>codes.split(' ').map(code=>[code,keys.split(' ')])));
export const localSelections=[
  {code:'US',name:'New York City',bounds:[40.37,-74.38,41.09,-73.58],keys:['cheese','bagel','sandwich']},
  {code:'US',name:'California',bounds:[32.5,-124.6,42,-114],keys:['regularBurrito','taco','salad']}
];
export const generic=['salad','rice','sandwich'];
function regional(code,coords){
  const [lat,lon]=coords||[];
  const area=localSelections.find(({code:c,bounds:[s,w,n,e]})=>
    c===code&&lat>s&&lat<n&&lon>w&&lon<e);
  return area?.keys||byCountry.get(code);
}

export function examples(name,info,country,coords){
  const code=country||roadLocation(...(coords||[])).code;
  const clues=[info.cuisine,info.brand,name,info.nameEn,info.style,info.theme,info.amenity];
  let ids;
  for(const clue of clues){
    if(!clue)continue;
    const text=String(clue).toLowerCase().replaceAll('_',' ');
    if((code==='KP'||code==='KR')&&/^(korean|noodles?)$|국수|냉면/.test(text)){
      ids=byCountry.get(code);
      break;
    }
    ids=groups.find(([pattern])=>pattern.test(text))?.[1];
    if(ids)break;
  }
  return (ids||regional(code,coords)||generic).map(key=>[...menuItem(key),code]);
}
