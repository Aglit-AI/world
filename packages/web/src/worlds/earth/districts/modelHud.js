import {G,on} from '../../../core.js';
import {fieldRenderer} from './fieldRenderer.js';

// Loopback gameplay starts inference regardless of the diagnostics hash.
// Only the optional status text requires walking mounted geometry.
export function modelHud({connectField}){
  const field=connectField(fieldRenderer);
  let box,reported=false;
  function update(){
    const dev=location.hash==='#dev',real=G.sys.real;
    const playing=!document.hidden&&real&&G.mode==='play';
    if(box)box.hidden=!dev||!playing;
    if(!playing)return;
    try{
      const {lat,lon}=real.visitorPosition();
      const scene=field.update(lat,lon,real.altitude||0,dev);
      reported=false;
      if(!dev)return;
      if(!box){
        box=document.createElement('output');
        box.id='world-nn-status';
        box.style.cssText='position:fixed;bottom:max(60px,env(safe-area-inset-bottom));left:8px;max-width:calc(100vw - 32px);padding:3px 7px;background:#10252deb;color:#bff9ec;border-radius:7px;z-index:2147482999;font:12px/1.4 system-ui;pointer-events:none';
      }
      if(!box.isConnected)document.body.append(box);
      const status=['Windows '+(scene.version?.slice(0,8)||'…'),scene.closest,
        scene.inference,scene.problem?'Survey unavailable':''].filter(Boolean).join(' · ');
      if(box.textContent!==status)box.textContent=status;
    }catch(error){
      if(!reported)console.error('[campus] Local inference refresh failed',error);
      reported=true;
    }
  }
  const off=on('mode:changed',update);
  const timer=setInterval(update,750);
  update();
  return ()=>{field.stop();off();clearInterval(timer);box?.remove()};
}
