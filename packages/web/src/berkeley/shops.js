// A venue is a tenant, not necessarily the whole building. Let several
// businesses share a long street wall without changing the surveyed shell.
import {mergeListing} from '../worlds/earth/food/businessMatch.js';
const recipes=[
  ['florist','florist garden_centre',/florist|flower shop|fleuriste|花店|花屋/i,'#9a4666'],
  ['books','books bookstore',/bookstore|bookshop|\bbooks\b|librairie|書店|书店|書房/i,'#39516e'],
  ['pharmacy','pharmacy',/pharmacy|apothecary|pharmacie|薬局|药房|藥局/i,'#258474'],
  ['bike','bicycle',/bicycle|bike shop|cyclery|自転車|自行车/i,'#366482'],
  ['bakery','bakery pastry confectionery',/bakery|doughnuts?|donuts?|boulangerie|p[aâ]tisserie|bread|パン屋|面包|麵包|糕点/i,'#b56239'],
  ['icecream','ice_cream frozen_yogurt',/ice cream|gelato|sorbet|冰淇淋|アイスクリーム/i,'#de7886'],
  ['tea','tea bubble_tea',/\b(tea|teahouse|matcha|boba)\b|茶館|茶馆|奶茶|抹茶/i,'#497854'],
  ['noodles','ramen noodle',/ramen|noodle|udon|ラーメン|うどん|そば|面馆|麵館|拉面|拉麵/i,'#a42f33'],
  ['coffee','coffee coffee_shop',/coffee|espresso|roaster|caf[f]?[éeè]|咖啡|珈琲|カフェ/i,'#86436b'],
  ['produce','supermarket greengrocer marketplace grocery',/grocer|produce|fruit|青果|果蔬|菜市场/i,'#477a48'],
  ['bar','bar pub biergarten wine',/\b(pub|brewery|taproom|tavern)\b|酒吧|居酒屋/i,'#58406e'],
  ['restaurant','restaurant fast_food food_court',/restaurant|bistro|pizza|grill|食堂|饭店|餐厅/i,'#b64739'],
  ['market','shop convenience retail mall',/\bmarket\b|商店/i,'#476085']
].map(([type,keys,re,tint])=>({type,keys:keys.split(' '),re,tint}));
const match=new Map(recipes.flatMap(r=>r.keys.map(k=>[k,r])));
export function recipe(kind,style,name=''){
  if(kind&&!['cafe','restaurant','market','clinic'].includes(kind))return;
  if(kind==='clinic'&&style!=='pharmacy')return;
  const typed=match.get(style);
  if(typed&&!['restaurant','market'].includes(typed.type))return typed;
  return recipes.find(r=>r.re.test(name))||typed||match.get(({cafe:'coffee',market:'shop',restaurant:'restaurant'})[kind]);
}
export function tenant(h,p){
  const theme=recipe(p.kind,p.style,p.name);
  if(!theme)return;
  const shops=h.tenants??=[];
  if(mergeListing(shops,p)||shops.length>=12)return;
  if(shops.some(t=>t.listing?.node&&p.listing?.node
    ?t.listing.node===p.listing.node
    :t.name&&t.name===p.name||Math.hypot(p.x-t.x,p.z-t.z)<1))return;
  shops.push({...p,theme});
}

export function winding(ring){
  let area=0;
  for(let i=0;i<ring.length;i++){
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length];
    area+=x*v-u*z;
  }
  return Math.sign(area)||1;
}

// The listing describes the trade. Joinery, fabrics and stock are
// estimates, independent of the wall finish and the entrance position.
const trade=new Map([
  ['clothes','fashion'],['fashion','fashion'],['boutique','fashion'],
  ['hairdresser','salon'],['beauty','salon'],['barber','salon'],
  ['shoes','shoes'],['jewelry','jewelry'],['jewellery','jewelry'],
  ['mobile_phone','devices'],['electronics','devices'],['computer','devices']
]);
const accents={
  fashion:['#373d46','#804053','#325950'],salon:['#75505c','#245250','#403840'],
  shoes:['#814b32','#3d4b64','#343432'],jewelry:['#234a43','#413352','#262d38'],
  devices:['#213d5c','#24676c','#343943']
};
// A restaurant pin can carry multiple cuisine values. Choose a service
// layout from the full listing, never from a tenant name or address.
function serviceStyle(t,stock){
  const food=typeof t.listing?.cuisine==='string'?t.listing.cuisine.toLowerCase().split(';').map(s=>s.trim()):[];
  if(stock==='icecream')return 'dessert';
  if(stock==='noodles')return 'noodle';
  if(stock!=='restaurant')return;
  if(food?.some(k=>/^(shawarma|kebab|gyros|doner|falafel)$/.test(k)))return 'grill';
  if(food?.some(k=>/^(indian|pakistani|nepalese|curry)$/.test(k)))return 'dining';
  if(food?.includes('pizza'))return 'pizza';
  if(food?.some(k=>/^(noodle|ramen|udon|soba)$/.test(k)))return 'noodle';
  if(food?.some(k=>/^(burger|sandwich|hot_dog|burrito|tacos)$/.test(k)))return 'counter';
}
const shopfronts={
  dessert:['#ae315c','#486856','light','stripe',4],
  grill:['#225953','#303b39','plain','fascia',7],
  dining:['#963e27','#593121','framed','canvas',8],
  noodle:['#902e26','#402b28','framed','curtain',10],
  pizza:['#913328','#284738','band','stripe',6],
  counter:['#2d4964','#4e3931','plain','valance',5]
};
function fitted(h,t,front){
  const outlet={...t,front,eave:h.eave,design:h.design};
  if(h.campusArt||h.authored||h.profile||h.model||h.part||h.tiered||!t.theme)return outlet;
  const style=trade.has(t.style)?t.style:t.listing?.style||t.style;
  const stock=trade.get(style)||(t.theme.type==='market'?'goods':t.theme.type);
  let hash=2166136261;
  for(const c of (t.name||String(h.seed??style)))hash=Math.imul(hash^c.codePointAt(0),16777619)>>>0;
  const fabric=h.streetscape?.fabric;
  const arcade=fabric==='plaza'||fabric==='terracotta',compact=fabric==='compact';
  const colors=accents[stock]||(arcade?[t.theme.tint,'#284e5c','#9b402c','#336451','#834458']:
    compact?[t.theme.tint,'#263748','#7c392d','#385248','#524046']:
    [t.theme.tint,'#324854','#614338','#36584a','#713f42']);
  const frame=['#49362c','#29383d','#73543b','#344944'][(hash>>>5)&3];
  const flat=['jewelry','devices','salon','bike','pharmacy','books'].includes(stock);
  const cover=front.space<1.65||flat?'fascia':
    compact&&['tea','noodles','restaurant'].includes(stock)?'curtain':
    stock==='fashion'?'canvas':arcade&&front.space>2.2?(hash&1?'stripe':'valance'):
    stock==='noodles'||stock==='tea'&&h.design==='court'?'curtain':
    ['canvas','stripe','fascia','valance'][(hash>>>10)&3];
  // Estimate the sign treatment from the host and the fitted bay.
  // Keep a chain's palette stable across differently sized branches.
  const material=h.metadata?.['building:material']?.trim().toLowerCase();
  const year=h.metadata?.year;
  const traditional=year>0&&year<1945||['brick','stone','wood','timber'].includes(material)||
    ['brick','masonry','rowhouse'].includes(h.design)||!material&&!year&&(fabric==='stone'||fabric==='canal');
  const lettering=stock==='devices'||material==='glass'?'plain':
    ['jewelry','fashion','salon'].includes(stock)?'light':
    traditional||['books','bakery','tea'].includes(stock)?'framed':
    cover==='fascia'?'plain':'band';
  outlet.theme={...t.theme,stock,lettering,tint:colors[hash%colors.length],frame,cover,estimated:true};
  // A tenant pin locates a business, not a door. Keep only entrances
  // supported by the shop record or a matching mapped threshold.
  const type=t.doorType??t.listing?.door;
  front.displayOnly=!(type&&!/^(no|none|unknown)$/i.test(type))&&
    !(h.mappedEntry&&Math.hypot(h.mappedEntry[0]-front.a,h.mappedEntry[1]-front.c)<1.2);
  const service=serviceStyle(t,stock);
  if(service&&front.l>=4.5&&!h.protected&&!(h.detailTier<=2)){
    const [tint,frame,lettering,cover,pane]=shopfronts[service];
    Object.assign(outlet.theme,{service,tint,frame,lettering,pane,cover:front.space>=1.65?cover:'fascia'});
  }
  return outlet;
}

// The fitted doorway, interaction point and room must share one axis.
// Preserve the offset counter layout only on existing custom cafes.
export function shopDoorOffset(shop){
  return shop.theme.type==='coffee'&&!shop.theme.estimated?-.345*Math.min(shop.front.l-.6,7.4):0;
}

// One elevation for a generated shop, in metres from its threshold.
// Keep the full window intact if an irregular footprint fits a narrower room.
export function shopElevation(shop,floor){
  const edge=Math.min(shop.front.l-.6,7.4)/2-.26;
  const hi=Math.min(shop.eave-floor-1.31,2.68);
  const lit=!['devices','salon','jewelry'].includes(shop.theme.stock);
  return {edge,lo:.56,hi,lit,inner:1.58,windows:edge>=2.04&&hi>=1.63};
}

export function fitShops(h,paths){
  if(!h.tenants?.length)return [];
  const ring=h.rim[0],slots=[],sign=winding(ring);
  // Keep adjacent addresses on their shared street, including corner tenants
  // whose pin falls just past the last rectangular bay.
  const street=h.tenants[0].listing?.street;
  let row;
  if(street&&h.tenants.length>1&&h.tenants.every(t=>t.listing?.street===street)){
    for(let i=0;i<ring.length;i++){
      if(h.shared?.has(i))continue;
      const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],len=Math.hypot(u-x,v-z);
      if(len<5*h.tenants.length)continue;
      const along=t=>((t.x-x)*(u-x)+(t.z-z)*(v-z))/len;
      const distances=h.tenants.map(t=>{
        const p=Math.min(1,Math.max(0,along(t)/len));
        return Math.hypot(t.x-x-p*(u-x),t.z-z-p*(v-z));
      });
      const cost=distances.reduce((s,d)=>s+d,0);
      if(Math.max(...distances)<7&&(!row||cost<row.cost))
        row={i,cost,tenants:[...h.tenants].sort((a,b)=>along(a)-along(b))};
    }
  }
  for(let i=0;i<ring.length;i++){
    if(row&&row.i!==i||!row&&h.shared?.has(i))continue;
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],len=Math.hypot(x-u,z-v);
    if(len<4.5)continue;
    const nx=sign*(v-z)/len,nz=sign*(x-u)/len,dx=(u-x)/len,dz=(v-z)/len;
    const count=row?row.tenants.length:Math.min(10,Math.max(1,Math.floor(len/6.6))),l=len/count;
    for(let j=0;j<count;j++){
      const a=x+(j+.5)*l*dx,c=z+(j+.5)*l*dz;
      let street=36,space=5;
      for(const path of paths){
        const rx=path[0]-a,rz=path[1]-c,away=rx*nx+rz*nz;
        if(away<0||away>36)continue;
        const along=Math.abs(rx*dx+rz*dz);
        if(along>30)continue;
        // A farther lane can still restrict space in front of the shop.
        // Only the distance calculation may use the tighter bound.
        if(!(away>street||along>street))street=Math.min(street,Math.hypot(away,along));
        if(along<l*.5+1)space=Math.min(space,away-path[4]*.5);
      }
      slots.push({a,c,nx,nz,l,i,street,space,yaw:Math.atan2(nx,nz)});
    }
  }
  if(row)return row.tenants.map((t,j)=>fitted(h,t,slots[j]));
  const out=[];
  for(const t of h.tenants){
    let best,score=Infinity;
    for(const f of slots){
      if(f.taken)continue;
      const cost=Math.hypot(f.a-t.x,f.c-t.z)+f.street*.72+(f.space<1.25?5:0);
      if(cost<score){best=f;score=cost}
    }
    if(!best||score>85)continue;
    best.taken=true;
    out.push(fitted(h,t,best));
    if(out.length===5)break;
  }
  return out;
}
