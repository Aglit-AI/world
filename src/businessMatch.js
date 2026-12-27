// Match identities, never just a cuisine or the nearest pin.
function words(value){
  return String(value??'').normalize('NFKD').toLowerCase().replace(/\p{M}/gu,'')
    .replace(/['’]/g,'').replace(/&/g,' and ').match(/[\p{L}\p{N}]+/gu)||[];
}
const filler=new Set('the a la of and restaurant berkeley downtown northside kitchen house bar grill cafe caffe coffee burger burgers noodles noodle pizza pizzeria tea food shop'.split(' '));
function identity(name){
  const tokens=words(name);
  return {full:tokens.join(''),brand:tokens.filter(w=>!filler.has(w)).join('')};
}
function oneEdit(a,b){
  if(a.length>b.length)return oneEdit(b,a);
  if(a.length<6||b.length-a.length>1)return false;
  let i=0;
  while(i<a.length&&a[i]===b[i])i++;
  return a.slice(i+(a.length===b.length?1:0))===b.slice(i+1);
}
function strength(a,b){
  if(a.full&&a.full===b.full&&!filler.has(a.full))return 3;
  if(a.brand.length>=4&&a.brand===b.brand)return 2;
  if(oneEdit(a.brand,b.brand))return 1;
  return 0;
}
const street=s=>words(s).join(' ').replace(/\b(avenue|street|road|boulevard|drive)$/g,
  k=>({avenue:'ave',street:'st',road:'rd',boulevard:'blvd',drive:'dr'})[k]);

// Distances are metres. Independent evidence is required for a spelling edit.
export function nearestBusiness(name,info,candidates,distance,limit=25){
  const query=identity(name);
  let best,rank=0,near=Infinity,second=Infinity;
  for(const item of candidates){
    const d=distance(item);
    if(!Number.isFinite(d)||d>limit)continue;
    const other=item.listing||item;
    if(info.number&&other.number&&String(info.number)!==String(other.number))continue;
    if(info.street&&other.street&&street(info.street)!==street(other.street))continue;
    let match=strength(query,identity(item.name));
    for(const alias of item.aliases||[])match=Math.max(match,Math.min(2,strength(query,identity(alias))));
    const address=info.number&&info.street&&other.number&&other.street;
    if(!match||(match===1&&!address)||(match===2&&!address&&d>12))continue;
    const score=match+(address?3:0);
    if(score>rank){
      rank=score;best=item;near=d;second=Infinity;
    }else if(score===rank){
      if(d<near){second=near;near=d;best=item;}
      else second=Math.min(second,d);
    }
  }
  return best&&second-near>=3?best:undefined;
}

export function mergeListing(shops,p){
  const info=p.listing;
  if(!info?.number||!info.street)return false;
  const other=shops.find(t=>t.listing?.number===info.number&&street(t.listing.street)===street(info.street)&&
    Math.hypot(p.x-t.x,p.z-t.z)<=3&&identity(t.name).full===identity(p.name).full);
  if(!other)return false;
  other.listing={...info,...other.listing};
  return true;
}
