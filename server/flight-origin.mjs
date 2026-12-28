// Match a low, climbing point in the current callsign's leg to a nearby
// airport. Never use the beginning of an aircraft's entire daily trace.
import airports from './flight-airports.mjs';
import {gunzipSync} from 'node:zlib';

export function departure(trace,plane){
  if(trace.icao!==plane.id||!Array.isArray(trace.trace)||!Number.isFinite(trace.timestamp))return null;
  const rows=trace.trace;
  let last=-1,start=-1,airborne=false;
  for(let i=rows.length-1;i>=0;i--){
    const row=rows[i],ident=row[8]?.flight?.trim();
    if(ident&&ident!==plane.flight)break;
    if(last<0){
      if(!ident)continue;
      const age=plane.at/1000-trace.timestamp-row[0];
      if(!Number.isFinite(age)||age>1800||age< -120)return null;
      last=i;
    }
    if(i<last&&rows[i+1][0]-row[0]>600&&row[3]<12000&&rows[i+1][3]<12000)break;
    // Skip arrival taxi points. Stop at the first ground report on
    // the departure side of the airborne segment, even with a reused ID.
    if(row[3]==='ground'){
      if(airborne)break;
      continue;
    }
    if(!Number.isFinite(row[3]))continue;
    airborne=true;
    if(ident)start=i;
  }
  if(start<0)return null;
  // Some ADS-B points lack identities. Reach back at most two minutes
  // within the same continuous climb, never across a callsign change.
  const identifiedAt=rows[start][0];
  while(start>0&&rows[start][0]-rows[start-1][0]<60&&
    !rows[start-1][8]?.flight?.trim()&&rows[start-1][3]!=='ground'&&
    rows[start][0]-rows[start-1][0]>=0&&rows[start][3]>=rows[start-1][3]){
    if(identifiedAt-rows[start-1][0]>120)break;
    start--;
  }
  const [time,lat,lon,feet]=rows[start];
  if(![time,lat,lon,feet].every(Number.isFinite)||feet>15000)return null;
  let climbing=false;
  for(let i=start+1;i<=last&&rows[i][0]-time<180;i++){
    if(rows[i][3]>feet+500){climbing=true;break}
  }
  if(!climbing)return null;
  let nearest=Infinity,second=Infinity,airport;
  const scale=Math.cos(lat*Math.PI/180);
  for(const [code,a,b,elevation] of airports){
    if(Math.abs(a-lat)>.32||feet-elevation>11000||feet-elevation< -500)continue;
    const d=111.2*Math.hypot(lat-a,scale*((lon-b+540)%360-180));
    if(d<nearest){second=nearest;nearest=d;airport=code}
    else if(d<second)second=d;
  }
  return nearest<=Math.min(32,4+Math.max(0,feet)*.003)&&second>nearest*1.5+2?airport:null;
}

export async function lookup(plane){
  const response=await fetch('https://api.adsb.lol/1/trace/full/'+plane.id,
    {redirect:'error',signal:AbortSignal.timeout(5000)});
  if(!response.ok){await response.body?.cancel();return null}
  const chunks=[];
  let size=0;
  for await(const chunk of response.body){
    size+=chunk.length;
    if(size>2097152)return null;
    chunks.push(chunk);
  }
  let bytes=Buffer.concat(chunks);
  if(bytes[0]===31&&bytes[1]===139)bytes=gunzipSync(bytes,{maxOutputLength:2097152});
  return departure(JSON.parse(bytes.toString('utf8')),plane);
}
