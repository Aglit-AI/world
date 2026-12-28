// A page-local switch. Never infer permission from multiplayer, history or #dev.
export const localCapture=globalThis.location?.origin==='http://localhost:8801';
let enabled=false,next=0,tab='',pending=null,version=0;
const listeners=new Set();
function post(cell){
  return fetch('/dev/wtw',{method:'POST',mode:'same-origin',credentials:'omit',cache:'no-store',
    headers:{'X-WTW-Tab':tab,'X-WTW-Cell':cell},keepalive:cell==='off',signal:AbortSignal.timeout(3500)});
}
function set(on){
  if(!localCapture||enabled===on)return;
  enabled=on;version++;next=0;
  if(on){
    tab=crypto.randomUUID().replaceAll('-','');
    window.addEventListener('pagehide',disable);
    document.addEventListener('visibilitychange',hidden);
  }else{
    window.removeEventListener('pagehide',disable);
    document.removeEventListener('visibilitychange',hidden);
    post('off').catch(()=>{});
  }
  for(const draw of listeners)draw(enabled);
}
function disable(){set(false)}
function hidden(){if(document.hidden)disable()}
export function watchCapture(button,label){
  if(!localCapture||!button)return;
  const draw=on=>{button.setAttribute('aria-pressed',String(on));button.classList.toggle('gold',on);button.querySelector('span').textContent=label(on)};
  draw(enabled);listeners.add(draw);
  button.onclick=()=>set(!enabled);
  return ()=>{listeners.delete(draw);button.onclick=null};
}
export function updateCapture(frame,x,z){
  if(!enabled||pending||performance.now()<next)return;
  const [lat,lon]=frame.coords(x,z);
  if(!Number.isFinite(lat+lon)||Math.abs(lat)>80||Math.abs(lon)>179.99)return disable();
  const n=262144,i=Math.floor((lon+180)*n/360),j=Math.floor((1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)*n/2);
  const id=version,token=tab;
  next=performance.now()+5000;
  pending=post(i+','+j).then(r=>{
    if(id===version&&r.status!==204)disable();
    else if(id!==version&&r.status===204&&token===tab)post('off').catch(()=>{});
  }).catch(()=>{if(id===version)disable()}).finally(()=>{pending=null});
}
