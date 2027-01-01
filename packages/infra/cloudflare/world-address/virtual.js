// The only Google destination for gameplay geography is World (Virtual).
// Never forward browser headers, cookies, URLs, coordinates or game identities.
const recent=new Map();
const place=/^[\p{L}\p{M} .’'()-]{1,64}$/u;
export async function reportCity(request,env){
  const reply=status=>new Response(null,{status,headers:{'Cache-Control':'no-store'}});
  if(request.method!=='POST'||request.headers.get('Sec-Fetch-Site')!=='same-origin'||
     request.headers.get('Origin')!==new URL(request.url).origin||
     request.headers.get('Content-Type')!=='application/json')return reply(403);
  const length=Number(request.headers.get('Content-Length'));
  if(!Number.isInteger(length)||length<1||length>3200)return reply(400);
  if(!env.WORLD_VIRTUAL_SECRET)return reply(503);
  let input;
  try{input=await request.json()}catch{return reply(400)}
  if(!Array.isArray(input)||input.length!==3)return reply(400);
  try{return reply(await deliver(input,env)?204:400)}catch{return reply(502)}
}
// Older open tabs still send batches in gameplay headers.
export async function relayCities(request,env){
  const raw=request.headers.get('X-World-Cities');
  if(!env.WORLD_VIRTUAL_SECRET||request.method!=='GET'||!raw||raw.length>3200||
    request.headers.get('Sec-Fetch-Site')!=='same-origin')return;
  const input=JSON.parse(decodeURIComponent(raw));
  if(!Array.isArray(input)||input.length<3||input.length>26)return;
  return deliver(input,env);
}
async function deliver(input,env){
  const [id,start,...rows]=input,now=Date.now();
  if(!Number.isInteger(id)||id<0||id>4294967295||!Number.isSafeInteger(start)||start<1||start*1000>now+60000)return;
  // Per-isolate best effort only. No account, address or city in this cache.
  const client=id+'.'+start;
  if(recent.size>=4096)recent.delete(recent.keys().next().value);
  let accepted=false;
  for(const row of rows){
    const {city,country,regionId,label,visit,at}=row||{};
    if(typeof city!=='string'||!place.test(city)||typeof country!=='string'||!/^[A-Z]{2}$/.test(country)||
      typeof label!=='string'||label.length>100||label.split(', ')[0]!==city||!label.split(', ').every(v=>place.test(v))||
      typeof regionId!=='string'||(regionId&&(!/^[A-Z]{2}-[A-Z0-9]{1,3}$/.test(regionId)||!regionId.startsWith(country+'-')))||
      (country==='US'&&!/^US-[A-Z]{2}$/.test(regionId))||!Number.isInteger(visit)||visit<1||visit>128||
      !Number.isSafeInteger(at)||at<now-360000||at>now+60000)continue;
    if(visit<=(recent.get(client)||0)){accepted=true;continue}
    const location={city,country_id:country};
    if(regionId)location.region_id=regionId;
    const body={client_id:client,user_location:location,timestamp_micros:Math.min(now,at)*1000,
      consent:{ad_user_data:'DENIED',ad_personalization:'DENIED'},
      events:[{name:'game_city_visit',params:{game_city:label,session_id:start}}]};
    if(Number.isSafeInteger(row.engagement)&&row.engagement>0&&row.engagement<=86400000)
      body.events[0].params.engagement_time_msec=row.engagement;
    // Each Measurement Protocol request has a single geography.
    const result=await fetch('https://www.google-analytics.com/mp/collect?measurement_id=G-C81B1493P2&api_secret='+encodeURIComponent(env.WORLD_VIRTUAL_SECRET),
      {method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),signal:AbortSignal.timeout(4000)});
    if(!result.ok)throw new Error("City report failed");
    recent.set(client,visit);accepted=true;
  }
  return accepted;
}
