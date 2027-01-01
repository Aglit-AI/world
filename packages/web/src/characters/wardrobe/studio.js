// A lightweight fitting room for reviewing character art. No saved game,
// streaming, multiplayer, physics or continuous render loop.
import { WebGLRenderer } from 'three';
import { designer, gladeClub } from './designer.js';
import { mirrorView } from './mirrorView.js';

// The Dev root owns the import map and font and texture paths.
const canvas=document.getElementById('game-canvas')||document.querySelector('canvas');
if(!document.querySelector('.L-title.standalone')){
  const style=document.createElement('style');
  style.textContent=`
body{background:radial-gradient(ellipse at 34% 26%,#e3e6ee,#a5b0c6 57%,#65799a)}
#game-canvas,.L-title.standalone{position:fixed;inset:0;width:100%;height:100%}
.L-title.standalone,.L-title.standalone:has(>.make-look.editing){background:none;pointer-events:none}
.standalone .title-card{display:none}
.standalone .game-link{pointer-events:auto;position:fixed;bottom:max(20px,env(safe-area-inset-bottom));left:24px;border-radius:30px;background:#142a40;color:#fff1ce;padding:13px 23px;text-decoration:none;font:600 15px system-ui}
.standalone:has(.editing) .game-link{display:none}
.standalone .look-launch{left:auto;right:6vw}
`;
  document.head.append(style);
  document.getElementById('ui-root').hidden=true;
  document.body.insertAdjacentHTML('beforeend','<div class="L-title standalone"><a class="game-link" href="/" target="_blank" rel="noopener noreferrer">Open Aglit ↗</a><div class="title-card"></div></div>');
}
// Only read identity. The game's full account check can initialize a journey.
async function readCloset(){
  const response=await fetch('/auth/status',{credentials:'same-origin',cache:'no-store',signal:AbortSignal.timeout(6000)});
  if(response.status===403||response.status===404&&location.hostname==='localhost')return 'world.location.v1.guest';
  if(!response.ok)throw Error('Closet status unavailable');
  const status=await response.json();
  if(status.waiting||typeof status.available!=='boolean'||status.available&&typeof status.signedIn!=='boolean')throw Error('Closet status pending');
  if(!status.available||!status.signedIn)return 'world.location.v1.guest';
  if(!status.who||typeof status.who!=='string')throw Error('Missing closet owner');
  return 'world.location.v1.account.'+status.who;
}
const closetKey=await readCloset().catch(()=>{
  const label=document.getElementById('boot-label');
  if(label)label.textContent='Could not load your closet. Please reload.';
  return null;
});
if(closetKey)openStudio();
function openStudio(){
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
let ticket=0;
function request(){if(!ticket)ticket=requestAnimationFrame(draw);}
const mirror=mirrorView(document,request,true);
const studio=designer(document.querySelector('.title-card'),()=>true,(id,look)=>{
  mirror.dress({frame:look?.frame},look);
},true,null,null,undefined,()=>closetKey);
studio.start('maren',gladeClub());
studio.setVisible(true);
studio.open();

function draw(time){
  ticket=0;
  mirror.draw(studio,renderer,time);
}
function size(){
  mirror.reset();
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.65,1900/Math.max(innerWidth,innerHeight)));
  renderer.setSize(innerWidth,innerHeight,false);
  request();
}
for(const type of ['click','input','change','keydown'])document.addEventListener(type,request);
window.addEventListener('resize',size);
canvas.addEventListener('webglcontextrestored',size);
size();

const curtain=document.getElementById('boot-screen');
curtain?.classList.add('gone');
curtain?.remove();

// A shared browser may have switched accounts while the tab was hidden.
document.addEventListener('visibilitychange',async()=>{
  if(document.hidden){document.body.style.visibility='hidden';return}
  if(await readCloset().catch(()=>null)!==closetKey){location.reload();return}
  if(!document.hidden)document.body.style.visibility='';
});
}
