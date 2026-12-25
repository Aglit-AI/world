// Warm the three campus files without evaluating the district renderer.
const cache=new Map();
const fetchData=async name=>{
  const r=await fetch(new URL(name,import.meta.url),{signal:AbortSignal.timeout(30000)});
  if(!r.ok)throw Error('Could not load '+name);
  return name.endsWith('.bin')?r.arrayBuffer():r.json();
};
export function asset(name){
  if(!cache.has(name))cache.set(name,fetchData(name).catch(e=>{cache.delete(name);throw e}));
  return cache.get(name);
}
export function preload(){return Promise.all([asset('model.json'),asset('places.json'),asset('campus.json')])}
