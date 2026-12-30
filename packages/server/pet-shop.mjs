import {createHmac,randomBytes,timingSafeEqual} from 'node:crypto';
import {premium,isPremium,petsFree,priceCents} from '#game/pets/catalog.js';

// The offline game host never needs a Stripe API key. A random purchase reference
// connects a hosted Payment Link to a signed-in player without sending their name.
export function petPurchases(db){
  db.exec(`CREATE TABLE IF NOT EXISTS pet_orders(
    player TEXT NOT NULL REFERENCES player_names(player) ON DELETE CASCADE,
    pet TEXT NOT NULL, live INTEGER NOT NULL, reference TEXT UNIQUE NOT NULL,
    PRIMARY KEY(player,pet,live)
  ) STRICT;
  CREATE TABLE IF NOT EXISTS pet_receipts(
    session TEXT PRIMARY KEY, intent TEXT NOT NULL UNIQUE,
    reference TEXT NOT NULL REFERENCES pet_orders(reference) ON DELETE CASCADE
  ) STRICT;
  CREATE INDEX IF NOT EXISTS pet_receipt_lookup ON pet_receipts(reference);
  CREATE TABLE IF NOT EXISTS pet_reversals(intent TEXT PRIMARY KEY) STRICT;`);
  const owned=db.prepare(`SELECT DISTINCT pet FROM pet_orders JOIN pet_receipts USING(reference)
    LEFT JOIN pet_reversals USING(intent) WHERE player=? AND live=? AND pet_reversals.intent IS NULL`);
  const order=db.prepare('INSERT OR IGNORE INTO pet_orders VALUES (?,?,?,?)');
  const lookup=db.prepare('SELECT reference FROM pet_orders WHERE player=? AND pet=? AND live=?');
  const paid=db.prepare(`INSERT OR IGNORE INTO pet_receipts SELECT ?,?,reference FROM pet_orders
    WHERE reference=? AND pet=? AND live=?`);
  // Dashboard links need not copy product metadata to the charge. Keep only
  // known pet refunds, or tagged ones delivered ahead of their checkout.
  const reverse=db.prepare(`INSERT OR IGNORE INTO pet_reversals SELECT ?
    WHERE ? OR EXISTS (SELECT 1 FROM pet_receipts WHERE intent=?)`);
  return {
    list:(player,live)=>owned.all(player,+live).map(row=>row.pet),
    order(player,id,live){
      order.run(player,id,+live,randomBytes(24).toString('hex'));
      return lookup.get(player,id,+live).reference;
    },
    pay:(session,id,live)=>paid.run(session.id,session.payment_intent,session.client_reference_id,id,+live),
    reverse:(intent,tagged)=>reverse.run(intent,+tagged,intent)
  };
}

function settings(env,live){
  const secret=env.WORLD_PET_WEBHOOK_SECRET;
  if(!secret?.startsWith('whsec_'))return;
  let raw;
  try{raw=JSON.parse(env.WORLD_PET_LINKS)}catch{return}
  const links=new Map(),ids=new Set();
  for(const pet of Object.keys(premium)){
    const link=raw?.[pet];
    if(!link)continue;
    if(!/^plink_[A-Za-z0-9]+$/.test(link.id)||ids.has(link.id)||
        !/^https:\/\/buy\.stripe\.com\/[A-Za-z0-9_]+$/.test(link.url)||
        link.url.includes('/test_')===live)return;
    links.set(pet,link);ids.add(link.id);
  }
  if(links.size)return {links,secret};
}

// Verify Stripe's signature over the unmodified bytes before reading the event.
async function signed(req,secret){
  const fields=String(req.headers['stripe-signature']||'').split(',');
  const stamp=fields.find(f=>f.startsWith('t='))?.slice(2);
  if(!/^\d{10}$/.test(stamp)||Math.abs(Date.now()/1000-Number(stamp))>300)return;
  const chunks=[];let size=0;
  for await(const chunk of req){
    size+=chunk.length;
    if(size>262144)return;
    chunks.push(chunk);
  }
  const raw=Buffer.concat(chunks);
  const expected=createHmac('sha256',secret).update(stamp+'.').update(raw).digest();
  if(!fields.some(f=>/^v1=[a-f0-9]{64}$/.test(f)&&timingSafeEqual(expected,Buffer.from(f.slice(3),'hex'))))return;
  try{return JSON.parse(raw)}catch{return}
}
export function petShop({store,accountOf,origin,live,env=process.env}){
  const config=settings(env,live),db=store.petPurchases;
  const list=player=>petsFree?Object.keys(premium):player?db.list(player,live):[];
  async function handle(req,res){
    const send=(code,obj={})=>{
      res.writeHead(code,{'Content-Type':'application/json','Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'});
      res.end(JSON.stringify(obj));
    };
    if(req.url==='/pet-shop/webhook'&&req.method==='POST'){
      if(!config)return send(503);
      const event=await signed(req,config.secret);
      if(!event||event.livemode!==live)return send(400);
      const data=event.data?.object;
      if(!data||data.livemode!==live)return send(400);
      if(['checkout.session.completed','checkout.session.async_payment_succeeded'].includes(event.type)){
        const pet=[...config.links].find(([,link])=>link.id===data.payment_link)?.[0];
        const tax=data.total_details?.amount_tax??0;
        if(pet&&data.object==='checkout.session'&&data.mode==='payment'&&data.payment_status==='paid'&&
          data.currency==='usd'&&data.amount_subtotal===priceCents&&
          Number.isSafeInteger(tax)&&tax>=0&&!data.total_details?.amount_discount&&!data.total_details?.amount_shipping&&
          (data.amount_total===priceCents||data.amount_total===priceCents+tax)&&
          /^cs_/.test(data.id)&&/^pi_/.test(data.payment_intent)&&/^[a-f0-9]{48}$/.test(data.client_reference_id))
          db.pay(data,pet,live);
      }else if(event.type==='charge.refunded'&&data.object==='charge'&&data.refunded&&/^pi_/.test(data.payment_intent)){
        db.reverse(data.payment_intent,isPremium(data.metadata?.world_pet));
      }
      return send(200);
    }
    const player=accountOf(req);
    if(!player)return send(401);
    const owned=list(player);
    if(req.method==='GET'&&req.url==='/pet-shop')
      return send(200,{owned,available:!petsFree&&config?[...config.links.keys()]:[],owner:store.journeyOwner(player)});
    if(req.method!=='POST'||req.headers.origin!==origin||
      req.headers['x-journey-owner']!==store.journeyOwner(player))return send(403);
    const pet=/^\/pet-shop\/checkout\/([a-z_]+)$/.exec(req.url)?.[1];
    if(!isPremium(pet))return send(404);
    if(owned.includes(pet))return send(409,{owned});
    const link=config?.links.get(pet);
    if(!link)return send(503);
    const url=new URL(link.url);
    url.searchParams.set('client_reference_id',db.order(player,pet,live));
    return send(200,{url:url.href});
  }
  return {
    owns:(player,id)=>list(player).includes(id),
    handle(req,res){return handle(req,res).catch(()=>{
      if(!res.headersSent)res.writeHead(500,{'Cache-Control':'no-store'});
      res.end();
    })}
  };
}
