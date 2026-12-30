// Fixed CelesTrak public GP queries. Share each result across players.
const fleet=[25544,20580,48274];
let expires=0,request;
const latest=new Map();
async function refresh(){
  for(const id of fleet){
    try{
      const response=await fetch('https://celestrak.org/NORAD/elements/gp.php?CATNR='+id+'&FORMAT=TLE',
        {signal:AbortSignal.timeout(4500)});
      if(!response.ok)continue;
      const [,one,two]=(await response.text()).trim().split(/\r?\n/);
      if(one?.startsWith('1 '+id)&&two?.startsWith('2 '+id)&&one.length===69&&two.length===69)
        latest.set(id,[one,two]);
    }catch{/* Retain the last epoch. The viewer checks its age. */}
  }
  return Object.fromEntries(latest);
}
export async function spacecraft(res){
  if(!request||Date.now()>expires){
    expires=Date.now()+7200000;
    request=refresh();
  }
  const body=await request;
  if(res.destroyed)return;
  res.writeHead(200,{'Content-Type':'application/json','Cache-Control':'public, max-age=1800'});
  res.end(JSON.stringify(body));
}
