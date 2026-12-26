// Fixed descriptions only. Even browser-generated messages can contain player input.
const descriptions=[
  [/undefined is not an object|cannot read (?:properties|property) of undefined/i,'Cannot read property of undefined'],
  [/null is not an object|cannot read (?:properties|property) of null/i,'Cannot read property of null'],
  [/is not a function/i,'Value is not a function'],
  [/is not a constructor/i,'Value is not a constructor'],
  [/not defined|can.t find variable/i,'Variable is not defined'],
  [/maximum call stack|too much recursion/i,'Maximum call stack exceeded'],
  [/array buffer allocation|out of memory|allocation failed|canvas memory/i,'Memory allocation failed'],
  [/load failed|failed to fetch|networkerror/i,'Network request failed'],
  [/webgl.*context|context lost/i,'WebGL context unavailable'],
  [/invalid array length/i,'Invalid array length'],
  [/unexpected token/i,'Unexpected token'],
];
export function messageFor(text,reason){
  return descriptions.find(([pattern])=>pattern.test(String(text||'').slice(0,512)))?.[1]||reason;
}
const key='world.pendingDiagnostics.v1';
const pending=new Set(),sending=new Set();
const enabled=globalThis.location?.origin==='https://world.aglit.ai';
function persist(){
  try{
    if(pending.size)sessionStorage.setItem(key,JSON.stringify([...pending]));
    else sessionStorage.removeItem(key);
  }catch{}
}
function transmit(item){
  if(sending.has(item))return;
  if(Date.now()-item.at>600000||item.at>Date.now()){
    pending.delete(item);persist();return;
  }
  sending.add(item);
  fetch('/diagnostics',{method:'POST',body:item.body,credentials:'omit',mode:'same-origin',
    redirect:'error',referrerPolicy:'no-referrer',cache:'no-store',keepalive:true,
    headers:{'Content-Type':'application/json'}}).then(response=>{
    if(response.status===204||response.status===400){pending.delete(item);persist()}
  }).catch(()=>{}).finally(()=>sending.delete(item));
}
export function retry(){
  if(enabled)for(const item of pending)transmit(item);
}
export function deliver(report){
  if(!enabled||pending.size>=8)return;
  const item={body:JSON.stringify(report),at:Date.now()};
  pending.add(item);persist();transmit(item);
  setTimeout(retry,15000);
}
if(enabled){
  try{
    for(const item of JSON.parse(sessionStorage.getItem(key)||'[]').slice(-8)){
      if(typeof item?.body==='string'&&item.body.length<=384&&Number.isFinite(item.at))pending.add(item);
    }
  }catch{}
}
