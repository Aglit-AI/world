import {G,on,emit} from '../../../core.js';
import {locale} from '../../../i18n.js';
import {locationKey} from './atlas.js';
const say=(a,b)=>locale.startsWith('es')?b:a,id='pocketHoops';
function mount(host){
  const owner=locationKey(),key=owner+'.sports.glade_hoops';
  let best=0;
  try{best=Math.max(0,Math.min(5,Number(localStorage.getItem(key))||0))}catch{}
  const box=document.createElement('div');
  box.innerHTML=`<style>
  #ui-root .mp-pocketHoops{width:min(620px,96vw);height:auto;max-height:94dvh}
  #ui-root .mp-pocketHoops .menu-body{overflow:auto;padding:10px}
  .ph-wrap{display:grid;gap:8px;text-align:center;color:#173c4a;font:700 16px/1.3 var(--f-body)}
  .ph-wrap svg{display:block;width:min(100%,68dvh);height:auto;margin:auto;border-radius:16px;touch-action:manipulation;cursor:pointer}
  #ui-root .ph-wrap button{background:#176164;color:white;border-radius:18px;min-height:48px;font:inherit;touch-action:manipulation}
  </style><strong></strong>
  <svg viewBox="0 0 500 326" aria-hidden="true">
    <defs><linearGradient id="ph-sky" x2="0" y2="1"><stop stop-color="#25396b"/><stop offset="1" stop-color="#ee8e84"/></linearGradient></defs>
    <path fill="url(#ph-sky)" d="M0 0h500v326H0z"/>
    <circle cx="82" cy="85" r="39" fill="#ffdcad"/>
    <path fill="#414975" d="M0 182V91h26v50h37v-15h28v29h31V96h24v28h36v72h137V96h39v55h15v-19h50v30h17V90h31v28h29v208H0"/>
    <path fill="#162f4b" d="M0 326V199h39v-41h31v64h21v-44h49v34h90V57h40v156h75v-33h43v-23h22v55h47v-67h43v181"/>
    <g stroke="#fff4d6" stroke-width="6"><path d="M34 52h8M394 69h6M442 36h6M309 155h7M184 146h6"/></g>
    <rect x="153" y="21" width="194" height="96" rx="9" fill="#dbf6ff" fill-opacity=".72" stroke="#fff" stroke-width="6"/>
    <path fill="none" stroke="#fb573e" stroke-width="5" d="M215 99V59h70v40"/>
    <path d="M202 100l18 52h60l18-52M209 120h82M215 137h71M217 100l18 52m-1-52 14 52m35-52-18 52m1-52-14 52" stroke="#fff6df" stroke-width="3" fill="none"/>
    <g data-ball><circle r="26" fill="#ff872d" stroke="#422437" stroke-width="4"/><path d="M-26 0h52M0-26v52M-16-20Q4 0-16 20M16-20Q-4 0 16 20" stroke="#52273c" stroke-width="3" fill="none"/></g>
    <rect x="197" y="96" width="106" height="10" rx="5" fill="#ff4929" stroke="#702331" stroke-width="2"/>
    <rect x="38" y="280" width="424" height="22" rx="11" fill="#556d91"/>
    <rect data-zone y="280" height="22" rx="7" fill="#65f6b5"/>
    <path data-pin d="M-8 269h16v36l-8 8-8-8z" fill="#fff3c7" stroke="#382445" stroke-width="3"/>
  </svg><button type="button"></button><div role="status"></div>`;
  box.className='ph-wrap';host.append(box);
  const get=s=>box.querySelector(s),ball=get('[data-ball]'),pin=get('[data-pin]'),zone=get('[data-zone]'),go=get('button'),score=get('strong'),hint=get('[role=status]');
  let made=0,shots=0,phase=-1.5,last=performance.now(),raf,flight=null,done=false;
  const width=()=>54-5*shots;
  const count=()=>{score.textContent=say('Scored ','Canastas ')+made+' / 5  ·  '+say('Best ','Récord ')+best+' / 5'};
  function ready(){
    const w=width();
    zone.setAttribute('x',250-w);zone.setAttribute('width',2*w);
    go.textContent=say('Shoot','Tirar')+'  '+(shots+1)+' / 5';
    count();
  }
  function shoot(){
    if(flight||locationKey()!==owner)return;
    if(done){done=false;made=shots=0;phase=-1.5;hint.textContent=guide;ready();last=performance.now();raf=requestAnimationFrame(draw);return}
    const dx=200*Math.sin(phase);
    flight={dx,hit:Math.abs(dx)<=width(),elapsed:0};shots++;
  }
  function draw(now){
    const dt=Math.min(.06,Math.max(0,(now-last)/1000));last=now;
    if(flight){
      const f=flight,u=Math.min(1,(f.elapsed+=dt)/.76);
      const target=f.hit?f.dx*.31:Math.sign(f.dx)*(68+Math.abs(f.dx)*.37);
      const t=u/.78;
      ball.setAttribute('transform','translate('+(250+target*t)+' '+(233-130*t-360*t*(1-t))+') scale('+(1-.38*u)+') rotate('+(u*450)+')');
      if(u===1){
        if(f.hit)made++;
        if(made>best&&locationKey()===owner){
          best=made;try{localStorage.setItem(key,String(best))}catch{}
        }
        if(f.hit&&made===3&&locationKey()===owner)emit('world:viewpoint',{id:'glade_hoops'});
        hint.textContent=f.hit?say('Swish!','¡Canasta!'):f.dx<0?say('Wide left','A la izquierda'):say('Wide right','A la derecha');
        flight=null;count();
        if(shots===5){
          done=true;go.textContent=say('Play again','Otra ronda');
          hint.textContent=made>=3?say('Half court outfit · Outfit → Quests','Media cancha · Ropa → Misiones'):guide;
          return;
        }
        phase=shots%2?1.5:-1.5;ready();draw(now);return;
      }
    }else{
      phase+=dt*(2.1+.32*shots);
      pin.setAttribute('transform','translate('+(250+200*Math.sin(phase))+' 0)');
      ball.setAttribute('transform','translate(250 233)');
    }
    raf=requestAnimationFrame(draw);
  }
  const guide=say('Shoot on green. Make three of five for the Half court outfit.','Tira en verde. Encesta tres de cinco para ganar Media cancha.');
  hint.textContent=guide;go.onclick=shoot;get('svg').onclick=shoot;
  ready();draw(last);
  return ()=>{cancelAnimationFrame(raf);go.onclick=get('svg').onclick=null};
}
export function pocketHoops(){
  let dispose=null;
  const off=[];
  function clear(){dispose?.();dispose=null;for(const fn of off.splice(0))fn()}
  function update(){if(dispose&&(G.mode!=='menu'||G.menu!==id))clear()}
  function start(){
    const ui=G.sys.ui;if(G.mode!=='play'||!ui?.registerPanel)return false;
    ui.registerPanel(id,say('Free throws','Tiros libres'),{contextual:true,build(host){
      clear();dispose=mount(host);off.push(on('mode:changed',update),on('ui:open',update),on('ui:close',e=>{if(e.menu===id)clear()}));
    }});
    ui.openMenu(id);return !!dispose&&G.menu===id;
  }
  return {start,update,clear,get active(){return !!dispose&&G.mode==='menu'&&G.menu===id}};
}
