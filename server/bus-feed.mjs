// https://mvgo.org/developers/ publishes this GTFS-RT feed under ODC-BY.
// One fixed upstream per process, on demand, independent of player coordinates.
const source='https://mtma.tripshot.com/v1/gtfs/realtime/feed/mvgo?types=VehiclePosition';
const limit=256*1024;
const credit='Contains MVgo data (https://mvgo.org/developers/) under ODC-BY https://opendatacommons.org/licenses/by/1-0/';

// Read only the scalar and nested fields needed from gtfs-realtime.proto.
// No recursion into unknown messages. Reject malformed lengths and wire types.
function* fields(bytes){
  const view=new DataView(bytes.buffer,bytes.byteOffset,bytes.length);
  let i=0;
  function integer(){
    let n=0;
    for(let shift=0;shift<70;shift+=7){
      const b=view.getUint8(i++);
      n+=(b&127)*2**shift;
      if(b<128)return n;
    }
    throw Error('Invalid varint');
  }
  while(i<bytes.length){
    const key=integer(),id=Math.floor(key/8),wire=key%8;
    if(!id||id>536870911)throw Error('Invalid field');
    if(wire===0)yield [id,wire,integer()];
    else if(wire===2){
      const size=integer(),end=i+size;
      if(end>bytes.length)throw Error('Invalid length');
      yield [id,wire,bytes.subarray(i,end)];
      i=end;
    }else if(wire===5){
      yield [id,wire,view.getFloat32(i,true)];
      i+=4;
    }else if(wire===1&&i+8<=bytes.length)i+=8;
    else throw Error('Invalid wire type');
  }
}
function field(bytes,id,wire){
  for(const [k,w,value] of fields(bytes))if(k===id&&w===wire)return value;
}
function positions(bytes){
  const now=Date.now()/1000,buses=[];
  const header=field(bytes,1,2);
  if(!header||field(header,2,0))throw Error('Expected full feed');
  for(const [k,w,entity] of fields(bytes)){
    if(k!==2||w!==2||field(entity,2,0))continue;
    const vehicle=field(entity,4,2);
    if(!vehicle)continue;
    const point=field(vehicle,2,2),time=field(vehicle,5,0);
    if(!point||!(time>=now-90&&time<=now+5))continue;
    const lat=field(point,1,5),lon=field(point,2,5);
    if(!(lat>=37.35&&lat<=37.46&&lon>=-122.15&&lon<=-122.01))continue;
    buses.push({lat,lon,time});
    if(buses.length===48)break;
  }
  return {credit,buses};
}
async function refresh(){
  const response=await fetch(source,{redirect:'error',signal:AbortSignal.timeout(6000)});
  if(!response.ok||Number(response.headers.get('content-length'))>limit){
    if(response.status===429){
      const retry=response.headers.get('retry-after');
      const until=/^\d+$/.test(retry) ? Date.now()+Number(retry)*1000 : Date.parse(retry);
      if(Number.isFinite(until))next=Math.max(next,until);
    }
    await response.body?.cancel();
    throw Error('Unavailable feed');
  }
  const chunks=[];
  let size=0;
  for await(const chunk of response.body){
    size+=chunk.length;
    if(size>limit)throw Error('Feed too large');
    chunks.push(chunk);
  }
  const bytes=new Uint8Array(size);
  let start=0;
  for(const chunk of chunks){bytes.set(chunk,start);start+=chunk.length}
  return positions(bytes);
}
let pending,next=0,snapshot={credit,buses:[]};
function current(){
  const remaining=Math.max(0,next-Date.now());
  const ttl=Math.floor(remaining/1000);
  return snapshot.unavailable
    ? {...snapshot,ttl,retry:Math.ceil(remaining/1000)}
    : {...snapshot,ttl};
}
export function busFeed(){
  if(pending)return pending;
  if(Date.now()<next)return current();
  pending=refresh().then(data=>{
    next=Date.now()+30000;
    snapshot=data;
  }).catch(()=>{
    next=Math.max(next,Date.now()+120000);
    snapshot={credit,buses:[],unavailable:true};
  }).then(current).finally(()=>{pending=null});
  return pending;
}
