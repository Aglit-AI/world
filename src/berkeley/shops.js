// A venue is a tenant, not necessarily the whole building. Let several
// businesses share a long street wall without changing the surveyed shell.
import {mergeListing} from '../businessMatch.js';
const recipes=[
  ['florist','florist garden_centre',/florist|flower shop|fleuriste|花店|花屋/i,'#9a4666'],
  ['books','books bookstore',/bookstore|bookshop|\bbooks\b|librairie|書店|书店|書房/i,'#39516e'],
  ['pharmacy','pharmacy',/pharmacy|apothecary|pharmacie|薬局|药房|藥局/i,'#258474'],
  ['bike','bicycle',/bicycle|bike shop|cyclery|自転車|自行车/i,'#366482'],
  ['bakery','bakery pastry confectionery',/bakery|boulangerie|p[aâ]tisserie|bread|パン屋|面包|麵包|糕点/i,'#b56239'],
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

export function fitShops(h,paths){
  if(!h.tenants?.length)return [];
  const ring=h.rim[0],slots=[],sign=winding(ring);
  // Keep adjacent addresses on their shared street, including corner tenants
  // whose pin falls just past the last rectangular bay.
  const street=h.tenants[0].listing?.street;
  let row;
  if(street&&h.tenants.length>1&&h.tenants.every(t=>t.listing?.street===street)){
    for(let i=0;i<ring.length;i++){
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
    if(row&&row.i!==i)continue;
    const [x,z]=ring[i],[u,v]=ring[(i+1)%ring.length],len=Math.hypot(x-u,z-v);
    if(len<4.5)continue;
    const nx=sign*(v-z)/len,nz=sign*(x-u)/len,dx=(u-x)/len,dz=(v-z)/len;
    const count=row?row.tenants.length:Math.min(10,Math.max(1,Math.floor(len/6.6))),l=len/count;
    for(let j=0;j<count;j++){
      const a=x+(j+.5)*l*dx,c=z+(j+.5)*l*dz;
      let street=36,space=5;
      for(const [px,pz,sx,sz,width] of paths){
        const rx=px-a,rz=pz-c,away=rx*nx+rz*nz;
        if(away<0||away>36)continue;
        const along=Math.abs(rx*dx+rz*dz);
        if(along>30)continue;
        street=Math.min(street,Math.hypot(away,along));
        if(along<l*.5+1)space=Math.min(space,away-width*.5);
      }
      slots.push({a,c,nx,nz,l,i,street,space,yaw:Math.atan2(nx,nz)});
    }
  }
  if(row)return row.tenants.map((t,j)=>({...t,front:slots[j],eave:h.eave,design:h.design}));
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
    out.push({...t,front:best,eave:h.eave,design:h.design});
    if(out.length===5)break;
  }
  return out;
}
