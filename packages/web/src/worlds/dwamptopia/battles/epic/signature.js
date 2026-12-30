// One recyclable cut-in per side. Never cover the centre or pause a shared fight.
import { affinity } from '../../creatures/shapes/elements.js';
import { G, on } from '../../../../core.js';
import { HEROES, BOSSES, ELEMENTS } from '../../content/data.js';
import { faceOf } from '../../../../characters/portraits.js';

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
    if (G.sys.real) return;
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
  const clockMoves = new Map([['lich','Last Midnight'],['rimewing','Winter Stillness'],['npc_mikelex','Clock Override']]);
  const clock = document.createElement('div');
  clock.style.cssText = 'position:absolute;top:18%;left:50%;transform:translateX(-50%);pointer-events:none;color:#e4fbff;background:#0a2147e6;border:1px solid #75e5ff;border-radius:16px;padding:6px 15px;letter-spacing:1px;font-weight:700;font-size:12px';
  clock.hidden = true;
  root.append(clock);
  let readyAt = 0, clockFrame;
  on('game:start', () => {
    readyAt = G.time.frozenUntil = 0;
    clock.hidden = true;
    cancelAnimationFrame(clockFrame);
  });
  function countdown() {
    const remaining = G.time.frozenUntil - G.time.now;
    clock.hidden = remaining <= 0 || G.mode === 'title';
    if (clock.hidden) return;
    const label = 'TIME STOP  ·  ' + remaining.toFixed(1) + ' s';
    if (clock.textContent !== label) clock.textContent = label;
    clockFrame = requestAnimationFrame(countdown);
  }
  function ultimate({heroId,kind,friend}) {
    if (G.sys.real || kind!=='ult' || G.mode!=='play') return;
    const hero=HEROES[heroId], lane=lanes[0];
    if (!hero) return;
    const shape=friend ? friend.shape?.s : G.world.shape?.s;
    const stop = clockMoves.get(shape);
    const element = affinity(shape) || ELEMENTS[hero.element];
    let move = shape === 'sahur' ? 'Midnight Knocks' : hero.ult.name;
    // Nearby allies share a lockout, preventing an endless chain of time stops.
    if (stop && G.time.now >= readyAt) {
      G.time.frozenUntil = G.time.now + 2.5;
      readyAt = G.time.now + 18;
      move = stop + ' · Time Stop';
      cancelAnimationFrame(clockFrame);
      countdown();
    } else {
      if (friend && performance.now()<lane.until) return;
      if (stop) move += ' · Time stop in ' + Math.ceil(readyAt-G.time.now) + 's';
    }
    lane.until=performance.now()+1250;
    const who=friend ? friend.name : G.sys.names?.playerName() || hero.name;
    show(lane,who+'  /  '+element.name,move,element.color,shape ? portrait(shape) : faceOf(heroId));
    if (!friend && !reduced.matches && G.settings.flashes!=='reduced') {
      const {x,y,z}=G.player.pos;
      G.sys.fx?.spawn('ring',{x,y:y+0.1,z,radius:5.5,dur:0.56,element:element.id});
      G.sys.fx?.spawn('aura',{follow:G.player,element:element.id,dur:0.85,count:9});
    }
  }
  const warning=document.createElement('div');
  warning.className='final-mark'; warning.hidden=true;
  warning.innerHTML='<b>LETHAL · PARRY OR ROLL</b><div></div>';
  root.append(warning);
  let frame;
  on('creator:warning',({dur,enemy})=>{
    if (G.sys.real) return;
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
