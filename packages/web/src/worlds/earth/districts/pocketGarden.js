// A twelve-plot portable planter. Each tap advances one stage. No clock.
import {G,on} from '../../../core.js';
import {locale,t} from '../../../i18n.js';
import {locationKey} from './atlas.js';

const id='pocketGarden';
const say=(key,en,es)=>t(id+'.'+key,locale.startsWith('es')?es:en);
const flowers=[
  [say('poppy','Poppy','Amapola'),'#ff9541','#e35f26',4,11],
  [say('daisy','Daisy','Margarita'),'#fffbee','#e7d4ac',13,3.5],
  [say('cosmos','Cosmos','Cosmos'),'#ff8cbd','#bd437c',8,6.8],
  [say('flax','Flax','Lino'),'#91c9ff','#4863ce',5,9]
];
const key=()=>locationKey()+'.pocketGarden.v1';
// 0 is bare soil. Each flower has three successive codes, seedling to bloom.
function restore(owner){
  try{
    const plots=JSON.parse(localStorage.getItem(owner));
    if(Array.isArray(plots)&&plots.length===12&&plots.every(x=>Number.isInteger(x)&&x>=0&&x<=12))return plots;
  }catch{}
  return Array(12).fill(0);
}
const svg=body=>'<svg viewBox="0 0 64 64" aria-hidden="true">'+body+'</svg>';
function bloom(kind,angle){
  const [,face,edge,n,r]=flowers[kind];
  let petals='';
  for(let j=0;j<n;j++)petals+='<g transform="rotate('+360*j/n+')"><ellipse cy="-10" rx="'+r+'" ry="11" fill="'+edge+'"/><ellipse cy="-12" rx="'+r*.9+'" ry="8.5" fill="'+face+'"/><path d="M0 -6L-1 -16L2 -6" fill="#fff" opacity=".35"/></g>';
  return '<g transform="rotate('+angle+')">'+petals+'<circle r="7" fill="#bc671e"/><circle cy="-1" r="6" fill="#ffd452"/><path d="M-3 -2L0 -4M1 1L3 -1" stroke="#fff6ab" stroke-width="2"/></g>';
}
function plant(code,i){
  const kind=Math.floor((code-1)/3),lean=i%2?4:-4;
  const soil='<ellipse cx="32" cy="53" rx="20" ry="6" fill="#421f27" opacity=".48"/>';
  if(!code)return svg('<ellipse cx="32" cy="39" rx="22" ry="14" fill="#63372b"/><path d="M25 39h14m-7 -7v14" stroke="#e9bd91" stroke-width="3" stroke-linecap="round"/>');
  const stem='<path d="M32 55Q32 39 '+(32+lean)+' 23" stroke="#9fd96e" stroke-width="4" fill="none"/><path d="M32 53Q11 55 8 36Q28 34 32 53" fill="#74c268"/><path d="M32 50Q36 31 57 34Q49 52 32 50" fill="#bada62"/><path d="M32 52L17 42M32 49L48 39" stroke="#36845c" stroke-width="2"/>';
  const top=code%3===0?bloom(kind,i*23):'<path d="M0 12Q-19 5 0 -11Q19 5 0 12" fill="'+flowers[kind][1]+'"/><path d="M0 12Q-11 9 -10 -1L0 6L10 -1Q11 9 0 12" fill="#6cbe59"/>';
  return svg(soil+'<g transform="'+(code%3===1?'translate(11 19) scale(.66)':'translate(0 0)')+'">'+stem+'<g transform="translate('+(32+lean)+' 23)">'+top+'</g></g>');
}
const css=`
.pg-box{display:grid;gap:9px;max-width:440px;margin:auto;text-align:center;font:600 16px/1.2 var(--f-body);color:var(--world-ink)}
.pg-box .pg-strip,.pg-box .pg-bed{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px}
.pg-box button{font:inherit;min-width:44px;min-height:44px;cursor:pointer;touch-action:manipulation;background:#fffbf0;color:inherit;border:1px solid var(--world-line);border-radius:13px;padding:4px 1px}
.pg-box .pg-strip button{font-size:clamp(12px,3.6vw,16px);overflow-wrap:anywhere}
.pg-box button:disabled{opacity:.48}
.pg-box button[aria-pressed=true]{background:var(--world-active);box-shadow:inset 0 0 0 3px #24796b}
.pg-box button:focus-visible{outline:3px solid #00849a;outline-offset:1px;z-index:1}
.pg-box button:active:enabled{transform:scale(.94)}
.pg-box svg{display:block;width:100%;margin:auto;pointer-events:none}
.pg-box .pg-strip svg{width:40px}
.pg-box .pg-bed{gap:2px;background:#764331;border:6px solid #dd965c;border-radius:20px;box-shadow:0 4px #9e5739,inset 0 4px 8px #43262088;padding:4px;margin-bottom:4px}
.pg-box .pg-bed button{padding:0;background:radial-gradient(#a96c49,#8d543d);border:0}
.pg-box .pg-bed button[aria-pressed=true]{box-shadow:inset 0 0 0 3px #ffdf69}
.pg-box .pg-bed svg{max-height:min(14dvh,86px);min-height:44px}
.pg-box .pg-feedback{min-height:2.4em}
@media(prefers-reduced-motion:no-preference){.pg-box .pg-sprout{animation:pg-grow .34s ease-out;transform-origin:center bottom}}
@keyframes pg-grow{0%{transform:scale(.65) rotate(-9deg)}65%{transform:scale(1.06) rotate(4deg)}}
`;

function mount(host,owner){
  let plots=restore(owner),tool=0,from=-1,saved=true;
  const history=[];
  function add(parent,tag,cls,label=''){
    const node=document.createElement(tag);node.className=cls;node.textContent=label;
    parent.append(node);return node;
  }
  function button(parent,label,fn){
    const b=add(parent,'button','',label);b.type='button';b.onclick=fn;return b;
  }
  const box=add(host,'div','pg-box');
  add(box,'style','',css);
  const progress=add(box,'div','pg-progress');
  const palette=add(box,'div','pg-strip');
  const seeds=flowers.map(([name],k)=>{
    const b=button(palette,name,()=>choose(k));
    b.innerHTML=svg('<g transform="translate(32 32) scale(1.46)">'+bloom(k,18)+'</g>');
    add(b,'span','',name);return b;
  });
  const bed=add(box,'div','pg-bed');
  const cells=plots.map((_,i)=>button(bed,'',()=>tap(i)));
  const bar=add(box,'div','pg-strip');
  const move=button(bar,say('move','Move','Mover'),()=>choose(4));
  const remove=button(bar,say('pull','Pull','Quitar'),()=>choose(5));
  const rain=button(bar,say('water','Water all','Regar'),()=>commit(plots.map(x=>x%3?x+1:x)));
  const undo=button(bar,say('undo','Undo','Deshacer'),()=>{
    if(history.length)commit(history.pop(),false);
  });
  const feedback=add(box,'div','pg-feedback');feedback.setAttribute('role','status');
  function choose(k){tool=k;from=-1;render()}
  function commit(next,remember=true){
    if(owner!==key())return;
    if(remember){history.push(plots);if(history.length>50)history.shift()}
    const old=plots;plots=next;from=-1;
    try{localStorage.setItem(owner,JSON.stringify(plots));saved=true}catch{saved=false}
    render(old);
  }
  function tap(i){
    const next=plots.slice();
    if(tool===4){
      if(from===-1||from===i){from=from===i||!next[i]?-1:i;render();return}
      [next[i],next[from]]=[next[from],next[i]];
    }else if(tool===5){
      if(!next[i])return;
      next[i]=0;
    }else if(!next[i])next[i]=tool*3+1;
    else if(next[i]%3)next[i]++;
    else{choose(Math.floor((next[i]-1)/3));return}
    commit(next);
  }
  const stages=[say('bloom','Bloom','Flor'),say('sprout','Sprout','Brote'),say('bud','Bud','Capullo')];
  function render(old){
    const open=plots.filter(x=>x&&x%3===0);
    progress.textContent=(new Set(open).size===4?'✦ ':'')+say('open','In bloom','En flor')+' '+open.length+'/12 · '+say('types','Varieties','Variedades')+' '+new Set(open).size+'/4';
    [...seeds,move,remove].forEach((b,i)=>b.setAttribute('aria-pressed',String(tool===i)));
    cells.forEach((b,i)=>{
      const x=plots[i];
      if(!b.firstChild||old&&old[i]!==x){
        b.innerHTML=plant(x,i);
        if(x&&old)b.firstChild.classList.add('pg-sprout');
      }
      b.setAttribute('aria-pressed',String(from===i));
      b.setAttribute('aria-label',(i+1)+' · '+(x?flowers[Math.floor((x-1)/3)][0]+' · '+stages[x%3]:say('empty','Soil','Tierra')));
    });
    undo.disabled=!history.length;rain.disabled=!plots.some(x=>x%3);
    feedback.textContent=!saved?say('fail','This browser could not save your garden.','No se pudo guardar el jardín.'):
      tool===5?say('pullHelp','Tap a plant to remove it.','Toca una planta para quitarla.'):
      tool===4?from<0?say('moveHelp','Pick a plant to move.','Elige una planta para moverla.'):say('swap','Tap a spot to move or swap.','Toca otra casilla para mover o intercambiar.'):
      open.length===12?say('done','Full bloom! Move flowers to make a pattern.','¡Todo en flor! Mueve las flores para crear un diseño.'):
      say('help','Tap soil to plant. Tap twice more to water and bloom. Changes save here.','Toca la tierra para plantar y dos veces más para regar y florecer. Se guarda aquí.');
  }
  render();
  return box;
}

export function pocketGarden(root,origin,ground,frame,options){
  let box,owner;
  const off=[];
  function clear(){
    for(const fn of off.splice(0))fn();
    box?.remove();box=null;
  }
  function update(){
    if(!box)return;
    if(G.mode!=='menu'||G.menu!==id){clear();return}
    if(owner!==key()){clear();G.sys.ui.closeMenu()}
  }
  function start(){
    const ui=G.sys.ui;
    if(G.mode!=='play'||!ui?.registerPanel||!ui.openMenu)return false;
    ui.registerPanel(id,say('title','Pocket garden','Jardín de bolsillo'),{
      contextual:true,build(host){
        clear();owner=key();box=mount(host,owner);
        off.push(on('mode:changed',update),on('ui:open',update),on('ui:close',e=>{if(e.menu===id)clear()}));
      }
    });
    ui.openMenu(id);return !!box&&G.menu===id;
  }
  return {start,clear,update,get active(){return !!box&&G.mode==='menu'&&G.menu===id}};
}
