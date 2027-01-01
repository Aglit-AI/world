// Keep movement and camera input native. One shared button for mouse,
// controller, keyboard and touch. This view owns no lasting HUD settings.
import {G} from '../../../core.js';
import {say} from './gladeSportsData.js';
import * as T from 'three';
export function matchFocus(post,leave){
 const root=document.createElement('div');
 const style=document.createElement('style');
 style.textContent=`
 body:has(.world-match:not([hidden])) #ui-root :is(.tc-pad,.tc-more,.hud-tr,.hud-tl,.hud-br,.hud-prompt,.hud-hints,.hud-choices,.hud-area,.hud-narr,.tracker,.hud-combo,.hud-tc){display:none!important}
 .world-match{position:fixed;inset:0;z-index:104;pointer-events:none;font:700 15px/1.25 system-ui;color:white}
 .world-match button{font:inherit;pointer-events:auto;position:absolute;border-radius:24px;padding:12px 16px;box-shadow:0 4px 18px #00102744;color:white;border:2px solid #ffffff55;background:#10243ceb;touch-action:manipulation;min-height:46px;cursor:pointer}
 .world-match .leave-game{top:max(10px,env(safe-area-inset-top));right:12px}
 .world-match .match-hit{bottom:max(7%,env(safe-area-inset-bottom));right:5%;width:min(220px,46vw);min-height:84px;display:grid;place-content:center;gap:5px}
 .world-match small{font-size:12px;font-weight:600;letter-spacing:1px}
 .world-match .hit-now{background:#7bf1bc;color:#053428;border-color:white;transform:scale(1.045)}
 .world-match .beat-track{display:block;width:100%;height:6px;border-radius:5px;background:#aac9e55c;overflow:hidden}
 .world-match .beat-track i{display:block;height:100%;background:#ffda62;transform-origin:left}
 `;
 const button=document.createElement('button'),exit=document.createElement('button'),label=document.createElement('span'),hint=document.createElement('small');
 const track=document.createElement('div'),bar=document.createElement('i');
 track.className='beat-track';track.append(bar);root.className='world-match';
 button.type=exit.type='button';exit.className='leave-game';button.className='match-hit';
 exit.textContent=say('Leave','Salir')+' ×';button.append(hint,label,track);
 root.append(style,button,exit);document.body.append(root);
 let hud,line,caption,strip,cursor,feedback,until=0,view,saved;
 function coach(title,cue,delta,window,perfect=.1){
   if(!hud){
     const make=(parent,css)=>{const el=document.createElement('div');el.style.cssText=css;parent.append(el);return el};
     hud=make(root,'position:absolute;top:calc(env(safe-area-inset-top,0px) + 55px);left:50%;transform:translateX(-50%);width:min(340px,82vw);padding:8px 12px;border-radius:16px;text-align:center;background:#0a2038ed;color:white;font:700 14px/1.4 system-ui');
     caption=make(hud,'');line=make(hud,'font-size:17px;color:#ffe584');
     strip=make(hud,'position:relative;height:12px;border-radius:8px;margin:8px 4px');
     cursor=make(strip,'position:absolute;top:-4px;bottom:-4px;width:4px;transform:translateX(-50%);background:white;box-shadow:0 0 0 2px #112035;border-radius:3px');
     feedback=make(hud,'font-weight:900');
   }
   if(caption.textContent!==title)caption.textContent=title;
   if(line.textContent!==cue)line.textContent=cue;
   feedback.hidden=performance.now()>=until;
   strip.hidden=delta==null;
   if(delta==null)return;
   const pct=d=>Math.min(100,Math.max(0,100*(1.6+d)/(1.6+window)))+'%';
   const open=pct(-window),a=pct(-perfect),b=pct(perfect);
   strip.style.background='linear-gradient(90deg,#42516a '+open+',#f2aa34 '+open+' '+a+',#fff4ad '+a+' '+b+',#f2aa34 '+b+')';
   cursor.style.left=pct(delta);
 }
 function result(text,good){
   if(!feedback)return;
   feedback.textContent=text;feedback.style.color=good?'#95ffdf':'#ffb098';
   feedback.hidden=false;until=performance.now()+900;
 }
 function camera(x,z,yaw,dist,pitch,dt){
   if(!G.cam)return;
   if(!view){
     saved={yaw:G.cam.yaw,dist:G.cam.dist,pitch:G.cam.pitch};
     view=G.sys.courtView={x,z,amount:0};
   }
   const k=1-Math.exp(-5*dt);
   view.amount+=(1-view.amount)*k;view.x=x;view.z=z;
   if(view.amount<.96)G.cam.yaw+=Math.atan2(Math.sin(yaw-G.cam.yaw),Math.cos(yaw-G.cam.yaw))*k;
   G.cam.dist+=(dist-G.cam.dist)*k;G.cam.pitch+=(pitch-G.cam.pitch)*k;
 }
 function direction(dx,dz){
   const angle=(G.cam?.yaw||0)-Math.atan2(dx,dz);
   return ['↑','↗','→','↘','↓','↙','←','↖'][(Math.round(angle*4/Math.PI)%8+8)%8]+' '+Math.ceil(Math.hypot(dx,dz))+' m';
 }
 let pulse=0,stroke='',queued=false;
 const rot=new T.Quaternion(),euler=new T.Euler();
 function hit(){
   if(G.mode!=='play'||G.uiHold||G.sys.matchAction!==api)return;
   if(post.use()!==false){pulse=1;stroke=api.kind}
   else if(api.progress!=null&&api.progress>.62)api.buffer=performance.now()+155;
 }
 for(const el of [button,exit]){
   el.onpointerdown=e=>{e.stopPropagation();e.preventDefault();if(el===button)queued=true;else leave()};
   el.onclick=e=>{e.stopPropagation();if(e.detail===0){if(el===button)queued=true;else leave()}};
 }
 const api={kind:'',hit,leave,coach,result,camera,direction,
   step(){
     root.hidden=G.mode!=='play';
     if(queued){queued=false;hit()}
     else if(api.ready&&api.buffer>performance.now()){api.buffer=0;hit()}
     const text=post.prompt||post.label;
     if(label.textContent!==text)label.textContent=text;
     const prompt=(G.intent.device==='touch'||globalThis.matchMedia?.('(pointer:coarse)').matches)?say('TAP','TOCA'):G.intent.device==='gamepad'?'A / X':say('SPACE','ESPACIO');
     if(hint.textContent!==prompt)hint.textContent=prompt;
     button.classList.toggle('hit-now',!!api.ready);
     track.hidden=api.progress==null;bar.style.transform='scaleX('+(api.progress||0)+')';
   },
   pose(h,dt){
     pulse=Math.max(0,pulse-dt*3.1);
     const k=Math.max(Math.sin(pulse*Math.PI),api.wind||0);
     const b=h.skin?.bones;if(!b||k<.01)return;
     const high=['spike','jump','smash','serve'].includes(stroke||api.kind);
     for(const [side,sign] of [['right',1],['left',-1]]){
       const arm=b[side+'UpperArm'],elbow=b[side+'LowerArm'];
       if(!arm||!elbow)continue;
       const over=high&&sign===1;
       arm.quaternion.slerp(rot.setFromEuler(euler.set(0,sign*(over?.64:1.26),sign*(over?-1.2+pulse*.84:.33))),k);
       elbow.quaternion.slerp(rot.setFromEuler(euler.set(0,.25*sign,0)),k);
     }
     if(high)h.root.position.y+=.34*Math.sin(pulse*Math.PI);
     if(!pulse)stroke='';
   },
   clear(){if(view&&G.sys.courtView===view){delete G.sys.courtView;Object.assign(G.cam,saved)}root.remove();if(G.sys.matchAction===api)delete G.sys.matchAction}
 };
 G.sys.matchAction=api;api.step();return api;
}
