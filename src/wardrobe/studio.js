// A lightweight fitting room for reviewing character art. No saved game,
// streaming, multiplayer, physics or continuous render loop.
import { WebGLRenderer } from 'three';
import { designer, gladeClub } from './designer.js';
import { mirrorView } from './mirrorView.js';

const canvas=document.querySelector('canvas');
const renderer=new WebGLRenderer({canvas,antialias:true,alpha:true,powerPreference:'low-power'});
let ticket=0;
function request(){if(!ticket)ticket=requestAnimationFrame(draw);}
const mirror=mirrorView(document,request,true);
const studio=designer(document.querySelector('.title-card'),()=>true,(id,look)=>{
  mirror.dress({frame:look?.frame},look);
},true);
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
