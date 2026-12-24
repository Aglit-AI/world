// One recyclable cut-in per side. Never cover the centre or pause a shared fight.
import { G, on } from '../core.js';
import { HEROES, BOSSES, ELEMENTS } from '../data.js';
import { faceOf } from '../anime/portraits.js';

export function signatures(root, portrait) {
  const lanes = ['hero','boss'].map(side=>{
    const box=document.createElement('div');
    box.className='signature sig-'+side;
    box.hidden=true;
    box.innerHTML='<img alt=""><span><small></small><strong></strong></span>';
    root.append(box);
    return {box, image:box.firstChild, label:box.querySelector('small'), move:box.querySelector('strong'), until:0};
  });
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function show(lane,who,move,color,photo) {
    const {box,image,label}=lane;
    label.textContent=who; lane.move.textContent=move;
    box.style.setProperty('--tint',color);
    if (photo) image.src=photo;
    image.hidden=!photo;
    box.hidden=false;
    box.classList.toggle('quiet', reduced.matches || G.settings.flashes==='reduced');
    box.classList.remove('enter');
    void box.offsetWidth;
    box.classList.add('enter');
    clearTimeout(lane.timer);
    lane.timer=setTimeout(()=>{box.hidden=true;},1450);
  }
  function ultimate({heroId,kind,friend}) {
    if (kind!=='ult' || G.mode!=='play') return;
    const hero=HEROES[heroId], lane=lanes[0];
    if (!hero || (friend && performance.now()<lane.until)) return;
    lane.until=performance.now()+1250;
    const shape=friend ? friend.shape?.s : G.world.shape?.s;
    const who=friend ? friend.name : G.sys.names?.playerName() || hero.name;
    show(lane,who+'  /  '+ELEMENTS[hero.element].name,hero.ult.name,ELEMENTS[hero.element].color,shape ? portrait(shape) : faceOf(heroId));
    if (!friend && !reduced.matches && G.settings.flashes!=='reduced') {
      const {x,y,z}=G.player.pos;
      G.sys.fx?.spawn('ring',{x,y:y+0.1,z,radius:5.5,dur:0.56,element:hero.element});
      G.sys.fx?.spawn('aura',{follow:G.player,element:hero.element,dur:0.85,count:9});
    }
  }
  const warning=document.createElement('div');
  warning.className='final-mark'; warning.hidden=true;
  warning.innerHTML='<b>LETHAL · PARRY OR ROLL</b><div></div>';
  root.append(warning);
  let frame;
  on('creator:warning',({dur,enemy})=>{
    cancelAnimationFrame(frame);
    const meter=warning.lastChild;
    function draw() {
      const remaining=dur-enemy.stateT;
      if (!enemy.alive || enemy.removed || enemy.state!=='windup' || remaining<=0) { warning.hidden=true; return; }
      warning.hidden=false;
      meter.style.transform='scaleX('+Math.min(1,remaining/dur)+')';
      warning.firstChild.textContent=remaining<.14 ? 'NOW' : 'LETHAL · PARRY OR ROLL';
      frame=requestAnimationFrame(draw);
    }
    draw();
  });
  on('action:start',ultimate); on('ally:ultimate',ultimate);
  on('boss:signature',({name,move})=>show(lanes[1],name,move,'#ff9569'));
  on('boss:phase',({id,phase,name})=>{ if (phase>0 && name) show(lanes[1],BOSSES[id]?.name || G.boss.name,name,'#ff9569'); });
}
