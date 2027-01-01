// River of Stars — a pocket folktale. Logical coordinates keep touch and
// keyboard paths identical. Render only while a run or its final burst is live.
import {G,on,emit} from '../../../core.js';
import {locale} from '../../../i18n.js';
import {locationKey} from './atlas.js';
const say=(en,es)=>locale.startsWith('es')?es:en,id='riverStars';
const W=720,H=440,pi=Math.PI,clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const story=[
 say('A storm shook the stars out of the canopy. Ferry 15 lights home before dawn.','La tormenta sacudió las estrellas de la selva. Lleva 15 luces a casa antes del alba.'),
 say('The roots wake. Each gold light remembers a different path.','Las raíces despiertan. Cada luz dorada recuerda un camino distinto.'),
 say('The last bend! Follow the twin lights under the flowering trees.','¡La última curva! Sigue las luces gemelas bajo los árboles en flor.'),
 say('The river gives the sky its stars back. Find your wings in Outfit → Quests.','El río devuelve las estrellas al cielo. Busca tus alas en Ropa → Misiones.')
];
function mount(host){
  const add=(tag,parent=host)=>{const el=document.createElement(tag);parent.append(el);return el};
  add('style').textContent=`
  #ui-root .mp-riverStars{width:min(820px,96vw);height:auto;max-height:94dvh}
  #ui-root .mp-riverStars .menu-body{display:grid;gap:8px;padding:10px;overflow:auto;font:600 16px/1.25 var(--f-body);color:#203e50}
  .rs-art{display:block;width:min(100%,86dvh);aspect-ratio:18/11;height:auto;justify-self:center;border-radius:16px;touch-action:none;user-select:none;background:#10213a}
  .rs-caption{min-height:2.5em}.rs-rail{display:flex;align-items:center;gap:8px;justify-content:space-between}
  #ui-root .rs-rail button{background:#176164;color:#ffffe5;border-radius:20px;min-height:46px;padding:6px 16px;font:700 16px var(--f-body)}
  #ui-root .rs-rail button[hidden]{display:none}
  @media(max-height:520px){#ui-root .mp-riverStars .menu-body{font-size:13px;gap:3px;padding:4px}.rs-art{width:min(100%,73dvh)}.rs-caption{min-height:0}}`;
  const rail=add('div');rail.className='rs-rail';
  const score=add('strong',rail),play=add('button',rail);play.type='button';
  const screen=add('canvas');screen.className='rs-art';screen.width=W;screen.height=H;
  const help=add('div');help.className='rs-caption';help.setAttribute('role','status');
  const guide=say('Steer with touch, mouse or ← →. Catch gold. Dodge pink thorns.','Usa el dedo, ratón o ← →. Atrapa luces y esquiva espinas rosas.');
  screen.setAttribute('aria-label',guide);
  const ctx=screen.getContext('2d'),back=document.createElement('canvas');
  back.width=W;back.height=H;
  const bg=back.getContext('2d'),reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  const sky=bg.createLinearGradient(0,0,0,H);
  [ [0,'#0f163f'],[.32,'#2a657a'],[.55,'#eea370'],[.56,'#44848b'],[1,'#0b2742'] ].forEach(([a,b])=>sky.addColorStop(a,b));
  bg.fillStyle=sky;bg.fillRect(0,0,W,H);
  function disk(c,x,y,r,color){c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,2*pi);c.fill()}
  function glow(c,x,y,r,color){
    const grad=c.createRadialGradient(x,y,0,x,y,r);grad.addColorStop(0,color+'aa');grad.addColorStop(1,color+'00');
    disk(c,x,y,r,grad);
  }
  glow(bg,360,124,154,'#ffdc86');disk(bg,360,124,61,'#fff2bb');
  for(let i=0;i<120;i++)disk(bg,i*131%W,i*91%183,i%3*.55+.45,'#fff2c899');
  for(let j=0;j<3;j++){
    for(let i=0;i<68;i++){
      const x=i*11,y=226-((x-360)/360)**2*(109+j*20)+j*12+13*Math.sin(i*2+j);
      const col=['#275063','#14394c','#092839'][j];
      bg.fillStyle=col;bg.fillRect(x,y,12,260-y);disk(bg,x,y,10+i%6,col);
    }
  }
  for(let i=0;i<58;i++){
    const a=i/58;bg.fillStyle='#ffd7844a';bg.fillRect(360+Math.sin(i*5)*73*a-9-i*.35,260+i*3,18+i*.75,2);
  }
  for(const edge of [0,W]){
    bg.save();bg.translate(edge,0);if(edge)bg.scale(-1,1);
    for(let i=0;i<26;i++){
      bg.save();bg.translate(i*7,0);bg.rotate(-.65+.044*i);bg.fillStyle=i%2?'#073143':'#102436';
      bg.beginPath();bg.ellipse(0,0,14,30+47*(1-i/26),0,0,2*pi);bg.fill();bg.restore();
      if(i%4===0){bg.fillStyle='#0d3541';bg.fillRect(i*6,0,3,140-i*4);disk(bg,i*6,138-i*4,6,'#ef9261')}
    }
    bg.restore();
  }
  // Curved lianas and split leaves frame the riverbanks on the cached layer.
  for(const side of [0,W]){
    bg.save();bg.translate(side,0);if(side)bg.scale(-1,1);
    for(let i=0;i<5;i++){
      const y=205+i*47;
      bg.beginPath();bg.moveTo(-10,y+30);bg.quadraticCurveTo(60,y-30,108-i*9,y-19);
      bg.strokeStyle='#08383d';bg.lineWidth=4;bg.stroke();
      for(let j=0;j<9;j++){
        const x=j*(12-i),v=y+22-j*9+j*j*.44;
        bg.save();bg.translate(x,v);bg.rotate(j%2?-.98:.63);
        bg.fillStyle=['#14514a','#10645b','#092e39','#167064'][j%4];
        bg.beginPath();bg.moveTo(0,0);bg.quadraticCurveTo(7,-15,35-j,0);bg.quadraticCurveTo(8,12,0,0);bg.fill();bg.restore();
      }
    }
    bg.restore();
  }
  const owner=locationKey(),key=owner+'.riverStars.v1';
  let best=0;try{best=clamp(Number(localStorage.getItem(key))||0,0,99999)}catch{}
  let raf=0,previous=0,time=0,next=0,wave=0,x=360,target=x,held=0,playing=false,n=0,combo=0,points=0,shield=0,stage=0,shown='',ended=0;
  const drops=[],sparks=[],abort=new AbortController();
  function listen(node,event,fn,capture=false){node.addEventListener(event,fn,{signal:abort.signal,capture})}
  function start(){
    if(playing)return;
    n=combo=points=wave=time=next=previous=shield=stage=ended=held=0;target=x=360;playing=true;screen.dataset.flying='1';
    drops.length=sparks.length=0;help.textContent=guide;play.hidden=true;
    cancelAnimationFrame(raf);raf=requestAnimationFrame(frame);
  }
  play.onclick=start;
  const steer=e=>{
    if(!playing)return;
    const rect=screen.getBoundingClientRect();target=clamp((e.clientX-rect.left)*W/rect.width,42,W-42);
  };
  listen(screen,'pointerdown',e=>{if(!playing)return;screen.setPointerCapture(e.pointerId);steer(e)});
  listen(screen,'pointermove',e=>{if(e.pointerType==='mouse'||screen.hasPointerCapture(e.pointerId))steer(e)});
  const direction=e=>e.code==='ArrowLeft'||e.code==='KeyA'?-1:e.code==='ArrowRight'||e.code==='KeyD'?1:0;
  listen(window,'keydown',e=>{if(!playing||G.menu!==id||!direction(e)||e.altKey||e.ctrlKey||e.metaKey)return;e.preventDefault();e.stopImmediatePropagation();held=direction(e)},true);
  listen(window,'keyup',e=>{if(direction(e)===held)held=0},true);
  listen(window,'blur',()=>{held=previous=0});
  listen(document,'visibilitychange',()=>{previous=held=0});
  function burst(u,v,color,amount){
    if(reduced)amount=4;
    for(let j=0;j<amount&&sparks.length<100;j++){
      const a=j*2.4,r=65+j%5*50;
      sparks.push({x:u,y:v,vx:r*Math.cos(a),vy:r*Math.sin(a)-65,t:.58,color});
    }
  }
  function finish(){
    playing=false;delete screen.dataset.flying;ended=.85;held=0;
    if(points>best){best=points;try{if(owner===locationKey())localStorage.setItem(key,String(best))}catch{}}
    if(n>=15&&locationKey()===owner){
      emit('world:viewpoint',{id:'river_stars'});help.textContent=story[3];
      burst(x,300,'#ffea77',56);burst(360,124,'#97fff5',36);
    }else help.textContent=say('Dawn broke. Catch 15 gold lights for the winged outfit.','Amaneció. Atrapa 15 luces para ganar el traje con alas.');
    play.textContent=say('Fly again','Otra vez');play.hidden=false;
  }
  function step(dt){
    if(playing){
      time+=dt;shield=Math.max(0,shield-dt);
      if(held)target=clamp(target+held*dt*650,42,W-42);
      x+=(target-x)*(1-Math.exp(-19*dt));
      if(time>=next&&time<28){
        const lane=wave===0?2:Math.floor(Math.random()*5),speed=148+time*3.6;
        const spawn=(l,bad,delay=0)=>drops.push({x:104+128*l,y:-24-delay,bad,speed});
        spawn(lane,false);
        if(wave>1)spawn((lane+1+wave%3)%5,true);
        if(wave>10)spawn((lane+4)%5,true);
        if(wave%4===3)spawn(lane,false,63);
        next=time+1.14-.012*time;wave++;
      }
      for(let j=drops.length-1;j>=0;j--){
        const d=drops[j];d.y+=dt*d.speed;
        if(Math.abs(d.y-357)<(d.bad?28:40)&&Math.abs(d.x-x)<(d.bad?36:57)){
          drops.splice(j,1);
          if(d.bad){
            if(shield<=0){combo=0;shield=.6;burst(x,356,'#ff608c',14)}
          }else{
            combo++;n++;points+=10+Math.min(10,combo)*2;
            burst(d.x,d.y,combo%4?'#ffe989':'#55fff3',combo%4?14:36);
            if(n===5||n===10)help.textContent=story[++stage];
          }
        }else if(d.y>H+20){drops.splice(j,1);if(!d.bad)combo=0}
      }
      if(time>=31||n>=15)finish();
    }else ended-=dt;
    for(let j=sparks.length-1;j>=0;j--){
      const s=sparks[j];s.t-=dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.vy+=dt*350;
      if(s.t<=0)sparks.splice(j,1);
    }
  }
  function paint(){
    ctx.drawImage(back,0,0);
    for(const d of drops){
      ctx.save();ctx.translate(d.x,d.y);
      const tint=d.bad?'#f44b86':'#ffda55';glow(ctx,0,0,49,tint);
      ctx.rotate(reduced?0:time*(d.bad?2.6:.85));ctx.beginPath();
      const edges=d.bad?16:8;
      for(let i=0;i<edges;i++){
        const a=i*pi*2/edges,r=i%2?10:24;ctx.lineTo(Math.cos(a)*r,Math.sin(a)*r);
      }
      ctx.closePath();ctx.fillStyle=d.bad?'#8d174d':'#fff4a2';ctx.fill();ctx.strokeStyle=tint;ctx.lineWidth=3;ctx.stroke();
      disk(ctx,0,0,5,d.bad?'#ff93ab':'white');ctx.restore();
    }
    ctx.save();ctx.translate(x,357);
    ctx.rotate(clamp((target-x)/490,-.32,.32));glow(ctx,0,0,82,shield?'#ff6393':'#74fff1');
    for(const sign of [-1,1]){
      ctx.save();ctx.scale(sign,1);ctx.rotate(reduced?0:Math.sin(time*9)*.14);
      ctx.beginPath();ctx.moveTo(0,2);ctx.quadraticCurveTo(-16,-34,-58,-28);ctx.quadraticCurveTo(-46,2,0,8);ctx.fillStyle='#64e9da';ctx.fill();
      ctx.strokeStyle='#eaffcb';ctx.lineWidth=3;ctx.stroke();
      ctx.beginPath();ctx.moveTo(0,4);ctx.lineTo(-38,20);ctx.lineTo(-12,19);ctx.closePath();ctx.fillStyle='#ffae61';ctx.fill();ctx.restore();
    }
    disk(ctx,0,0,15,'#ef7d47');disk(ctx,0,0,10,'#fff5a1');ctx.restore();
    for(const s of sparks)disk(ctx,s.x,s.y,6*s.t,s.color);
    if(playing){
      ctx.fillStyle='#ffd976';ctx.fillRect(0,H-6,W*(1-time/31),6);
      if(combo>=2){ctx.fillStyle='#fff6c8';ctx.font='bold 28px system-ui';ctx.fillText('×'+combo,24,H-24)}
    }
    const label='✦ '+n+'/15  ·  '+points+'  ·  '+say('Best ','Récord ')+best;
    if(label!==shown){score.textContent=shown=label}
  }
  function frame(now){
    if(!host.isConnected||G.menu!==id||owner!==locationKey()){if(owner!==locationKey()&&G.menu===id)G.sys.ui.closeMenu();return}
    let dt=previous?clamp((now-previous)/1000,0,.1):0;previous=now;
    while(dt>0){const h=Math.min(dt,1/90);step(h);dt-=h}
    paint();if(playing||ended>0)raf=requestAnimationFrame(frame);
  }
  help.textContent=story[0]+' '+guide;play.textContent=say('Launch','Empezar');paint();
  return ()=>{abort.abort();cancelAnimationFrame(raf)};
}
export function rainLantern(){
  let dispose=null;
  const off=[];
  function clear(){dispose?.();dispose=null;for(const fn of off.splice(0))fn()}
  function update(){if(dispose&&(G.mode!=='menu'||G.menu!==id))clear()}
  function start(){
    const ui=G.sys.ui;if(G.mode!=='play'||!ui?.registerPanel)return false;
    ui.registerPanel(id,say('River of Stars','Río de estrellas'),{contextual:true,build(host){
      clear();dispose=mount(host);off.push(on('mode:changed',update),on('ui:open',update),on('ui:close',e=>{if(e.menu===id)clear()}));
    }});
    ui.openMenu(id);return !!dispose&&G.menu===id;
  }
  return {start,update,clear,get active(){return !!dispose&&G.mode==='menu'&&G.menu===id}};
}
