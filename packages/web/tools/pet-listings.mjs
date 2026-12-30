// Operator-only. Never bundle merchant credentials in the game or print a webhook secret.
// Use a server-side credential from the operator's secret store, scoped to this merchant.
import {premium,priceCents} from '../src/pets/catalog.js';

const live=process.argv.includes('--live');
const key=process.env.STRIPE_SECRET_KEY;
const account=process.env.STRIPE_ACCOUNT_ID;
if(!account||!key?.match(live?/^(sk|rk)_live_/:/^(sk|rk)_test_/))throw Error('Set the expected Stripe merchant ID and a matching Stripe API credential.');
async function api(route,body,idempotency){
  const headers={Authorization:'Bearer '+key};
  if(idempotency)headers['Idempotency-Key']=idempotency;
  const res=await fetch('https://api.stripe.com/v1/'+route,{
    method:body?'POST':'GET',headers,body:body?new URLSearchParams(body):undefined,
    redirect:'error',signal:AbortSignal.timeout(15000)
  });
  const data=await res.json();
  if(!res.ok){
    if(res.status===404&&data.error?.code==='resource_missing')return null;
    throw Error('Stripe '+res.status+' '+(data.error?.code||'request failed')+' '+(res.headers.get('request-id')||''));
  }
  return data;
}
const merchant=await api('account');
if(merchant.id!==account||live&&!merchant.charges_enabled)throw Error('Check merchant identity and payment availability.');
// Live products have artwork and tax codes in the Dashboard. Keep this path read-only.
const products=live?JSON.parse(process.env.WORLD_PET_PRODUCTS||'{}'):{};
const links={};
for(const [pet,{name}] of Object.entries(premium)){
  const id=live?products[pet]:'world_pet_'+pet;
  if(live&&!/^prod_[A-Za-z0-9]+$/.test(id))throw Error('Set WORLD_PET_PRODUCTS for '+pet);
  let product=await api('products/'+id);
  if(live&&!product)throw Error('Check existing product '+id);
  if(!product)product=await api('products',{
    id,name:'World · '+name,description:'One rideable, customizable premium pet for your World account.',
    'metadata[world_pet]':pet,'default_price_data[currency]':'usd',
    'default_price_data[unit_amount]':priceCents
  },id+'_v1');
  if(!product.active||product.metadata.world_pet!==pet||product.livemode!==live)throw Error('Review existing product '+id);
  const price=await api('prices/'+product.default_price);
  if(!price.active||price.type!=='one_time'||price.currency!=='usd'||price.unit_amount!==priceCents||price.product!==id)
    throw Error('Review price for '+id);
  let link,cursor='';
  do{
    const page=await api('payment_links?limit=100&active=true'+cursor);
    link=page.data.find(l=>l.metadata?.world_pet===pet);
    cursor=page.has_more?'&starting_after='+encodeURIComponent(page.data.at(-1).id):'';
  }while(!link&&cursor);
  if(live&&!link)throw Error('Check the active Dashboard link and world_pet metadata for '+id);
  if(!link)link=await api('payment_links',{
    'line_items[0][price]':price.id,'line_items[0][quantity]':1,
    'metadata[world_pet]':pet,'payment_intent_data[metadata][world_pet]':pet,
    'after_completion[type]':'hosted_confirmation',
    'after_completion[hosted_confirmation][custom_message]':'Thanks for supporting World! Return to Pets to meet '+name+'.'
  },id+'_link_v1');
  const items=await api('payment_links/'+link.id+'/line_items');
  if(link.livemode!==live||items.data.length!==1||items.data[0].price.id!==price.id||items.data[0].quantity!==1)
    throw Error('Review payment link for '+id);
  links[pet]={id:link.id,url:link.url};
}
console.log('WORLD_PET_LINKS='+JSON.stringify(links));
