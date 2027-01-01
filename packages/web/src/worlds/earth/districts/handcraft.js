// Portable beadwork. Only catalog bead indices are saved, never account names,
// positions, or user text. Each bracelet has twelve slots, clockwise from noon.
import * as T from 'three';
import {G,emit,on,setMode} from '../../../core.js';
import {locale,t} from '../../../i18n.js';
import {locationKey} from './atlas.js';
import {brandHeader,installMenuStyle,worldClose} from '../../../ui/worldMenu.js';
import {miniature} from './miniatures.js';

const text=(id,en,es,values)=>t('beads.'+id,locale.startsWith('es')?es:en,values);
const beads=[
  ['#f56949','●',text('poppy','Poppy','Coral')],
  ['#ffd552','◆',text('honey','Honey','Miel')],
  ['#47d2b2','▲',text('lagoon','Lagoon','Laguna')],
  ['#9dbaff','✦',text('sky','Sky','Cielo')],
  ['#d3a1fa','♥',text('orchid','Orchid','Lila')],
  ['#fff5d9','✚',text('pearl','Pearl','Perla')]
];
const recipes=[
  [text('free','Free design','Diseño libre'),''],
  [text('tide','Tide pool','Marea'),'232323232323'],
  [text('daisy','Daisy chain','Margaritas'),'511551155115'],
  [text('comet','Comet trail','Cometa'),'431050134232']
];
const valid=s=>typeof s==='string'&&/^[0-5]{12}$/.test(s);
const empty='------------';
function read(key){
  let data;
  try{data=JSON.parse(localStorage.getItem(key))}catch{}
  const rows=Array.isArray(data?.rows)?data.rows.filter(valid).slice(0,6):[];
  return {rows,worn:rows.includes(data?.worn)?data.worn:'',stars:(data?.stars|0)&14};
}
function bracelet(pattern){
  const group=new T.Group(),kit=miniature(),r=.046;
  group.name='Handmade bracelet';
  for(let i=0;i<12;i++){
    const a=i*Math.PI/6,x=Math.sin(a),z=Math.cos(a);
    const [color]=beads[Number(pattern[i])];
    kit.bead(color,r*x,0,r*z,.012,.014,.012);
    kit.bead('#fff8cf',(r+.010)*x,.005,(r+.010)*z,.0035);
    const u=a+Math.PI/12;
    kit.bead('#d69a3d',r*Math.sin(u),0,r*Math.cos(u),.005);
  }
  kit.mesh(group);return group;
}
function discard(g){
  g?.removeFromParent();
  g?.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});
}
const css=`
dialog.w-beads{box-sizing:border-box;width:min(550px,94vw);max-width:94vw;max-height:92dvh;margin:auto;padding:0;overflow:auto;border:0;border-radius:20px;background:var(--world-surface);color:var(--world-ink);box-shadow:var(--world-edge);font:600 17px/1.25 var(--f-body);text-align:center;pointer-events:auto;overscroll-behavior:contain}
.w-beads::backdrop{background:#0f1f34ad}
.w-beads .world-heading{position:sticky;top:0;z-index:2;padding:8px 12px 8px 18px;justify-content:space-between}
.w-beads h2{margin:0;font:700 24px/1.1 var(--f-display)}
.w-beads main{display:grid;gap:10px;padding:14px}
.w-beads button,.w-beads select{box-sizing:border-box;min-height:44px;min-width:44px;border:1px solid var(--world-line);border-radius:14px;font:inherit;color:var(--world-ink);background:#fffcf5;cursor:pointer;touch-action:manipulation;padding:6px 9px}
.w-beads button:focus-visible,.w-beads select:focus-visible{outline:3px solid #147b74;outline-offset:2px}
.w-beads button:hover:enabled,.w-beads button[aria-pressed=true]{background:var(--world-active);box-shadow:var(--world-focus)}
.w-beads button:disabled{opacity:.48;cursor:default}
.w-beads .x{border-radius:50%;padding:8px;display:grid;place-items:center}
.w-beads .strand{position:relative;margin:auto;width:228px;height:228px}
.w-beads .strand:before{content:'';position:absolute;inset:20px;border:5px double #bf9659;border-radius:50%}
.w-beads .strand button{position:absolute;width:44px;height:44px;transform:translate(-50%,-50%);padding:2px;border-radius:50%;display:grid;place-items:center}
.w-beads .strand button[aria-pressed=true]{outline:3px solid #146e6c}
.w-beads .center{position:absolute;inset:52px;display:grid;place-content:center;gap:3px;font:700 19px/1.15 var(--f-display)}
.w-beads .gem{display:inline-grid;place-items:center;width:34px;height:34px;border-radius:50%;color:#20304a;font:700 17px system-ui;background:radial-gradient(circle at 32% 22%,#fff8 0 6%,transparent 15%),var(--stone);box-shadow:inset 0 -4px #22272a26,inset 0 0 0 1px #00132929}
.w-beads .hc-row{display:flex;align-items:center;gap:6px;justify-content:center;flex-wrap:wrap}
.w-beads .palette{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:3px}
.w-beads .palette button{display:grid;place-items:center;gap:3px;font-size:14px;padding:4px 0}
.w-beads .wear{flex:1;background:var(--world-night);color:#fff9eb}
.w-beads .wear:hover:enabled{color:var(--world-ink)}
.w-beads .guide{display:flex;flex-wrap:wrap;justify-content:center;gap:4px}
.w-beads .guide .gem{width:22px;height:22px;font-size:13px}
.w-beads .guide .gem.next{outline:2px solid #146e6c;outline-offset:1px}
.w-beads .saved{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:5px;margin-top:8px}
.w-beads .swatch{display:flex;overflow:hidden;border-radius:10px;border:1px solid #12253733;height:15px}
.w-beads .swatch i{flex:1}
.w-beads select{max-width:100%;flex:1}
.w-beads summary{cursor:pointer;line-height:44px}
.w-beads .note{min-height:1.25em;color:#23615f}
@media(max-width:375px){.w-beads main{padding:10px 6px}.w-beads .palette button{font-size:12px;overflow-wrap:anywhere}.w-beads .hc-row{gap:4px}.w-beads .guide{gap:2px}}
@media(max-height:510px) and (min-width:635px){
 dialog.w-beads{width:720px}.w-beads main{grid-template-columns:230px 1fr;gap:7px 14px;padding:9px}
 .w-beads .strand{grid-column:1;grid-row:1/6}.w-beads main>:not(.strand){grid-column:2}
}
`;
function add(host,tag,cls='',txt=''){
  const node=document.createElement(tag);node.className=cls;node.textContent=txt;host.append(node);return node;
}
function button(host,label,fn,cls=''){
  const b=add(host,'button',cls,label);b.type='button';b.onclick=fn;return b;
}
function gem(host,id){
  const bead=beads[id],el=add(host,'span','gem',bead?.[1]||'');
  el.style.setProperty('--stone',bead?.[0]||'#e4dac5');
  el.setAttribute('aria-hidden','true');return el;
}
function draft(){return {strand:empty,next:0,recipe:0,history:[]}}

export function handcraft(root,origin,ground,frame){
  let owner,book,work,model,modelCode='',dialog,unsubscribe;
  const up=new T.Vector3(0,1,0),direction=new T.Vector3();
  function detach(){discard(model);model=null;modelCode=''}
  function close(){
    if(!dialog)return;
    const d=dialog;dialog=null;
    unsubscribe?.();unsubscribe=null;
    if(d.open)d.close();
    d.remove();
    if(G.mode==='menu'&&G.menu==='handcraft')setMode('play');
  }
  function clear(){close();detach()}
  function load(){
    const key=locationKey()+'.handcraft.v1';
    if(owner!==key){clear();owner=key;book=read(key);work=draft()}
  }
  function save(){
    if(owner!==locationKey()+'.handcraft.v1')return false;
    try{localStorage.setItem(owner,JSON.stringify(book));return true}catch{return false}
  }
  function update(x,z,inside){
    load();
    if(dialog&&(G.mode!=='menu'||G.menu!=='handcraft'))close();
    if(modelCode!==book.worn)detach();
    if(!book.worn)return;
    const hum=G.player?.hum,slots=hum?.skin?.attach;
    const hand=slots?.handL||hum?.handL,fore=slots?.foreL||hum?.foreL;
    if(!hand||!fore){model?.removeFromParent();return}
    if(!model){model=bracelet(book.worn);modelCode=book.worn}
    if(model.parent!==hand)hand.add(model);
    // Fit the ring along the current forearm, even while the wrist turns.
    fore.getWorldPosition(direction);hand.worldToLocal(direction).normalize();
    if(direction.lengthSq()>.5){
      model.position.copy(direction).multiplyScalar(.032);
      model.quaternion.setFromUnitVectors(up,direction);
    }
  }
  function start(){
    load();
    if(dialog||G.mode!=='play'||G.sys.mapTravelLocked||typeof document==='undefined')return false;
    installMenuStyle();
    const d=document.createElement('dialog');d.className='w-beads';
    add(d,'style','',css);
    const title=text('studio','Bracelet studio','Taller de pulseras');
    d.setAttribute('aria-label',title);
    const head=add(d,'header');brandHeader(head);add(head,'h2','',title);
    const x=button(head,'',close,'x');x.innerHTML=worldClose;x.setAttribute('aria-label',t('common.close',locale.startsWith('es')?'Cerrar':'Close'));
    const body=add(d,'main'),bar=add(body,'div','hc-row');
    const mode=add(bar,'select');mode.setAttribute('aria-label',text('project','Project','Proyecto'));
    recipes.forEach(([name],i)=>mode.add(new Option(name,i)));
    mode.selectedIndex=work.recipe;
    const wins=add(bar,'span');
    const guide=add(body,'div','guide');
    const circle=add(body,'div','strand'),center=add(circle,'div','center');
    const marker=add(center,'strong'),hint=add(center,'div');
    const cells=Array.from({length:12},(_,i)=>{
      const slot=button(circle,'',()=>{work.next=i;render()});
      const a=Math.PI*i/6;
      slot.style.left=(114+92*Math.sin(a))+'px';slot.style.top=(114-92*Math.cos(a))+'px';
      return slot;
    });
    const palette=add(body,'div','palette');
    beads.forEach(([,,name],index)=>{
      const b=button(palette,'',()=>place(index));gem(b,index);add(b,'span','',name);
    });
    const actions=add(body,'div','hc-row');
    const undo=button(actions,text('undo','Undo','Deshacer'),()=>{
      const last=work.history.pop();if(last){Object.assign(work,last);render()}
    });
    button(actions,text('restart','New','Nueva'),()=>{remember();work.strand=empty;work.next=0;render()});
    const wear=button(actions,text('wear','Save & wear','Guardar y usar'),()=>{
      if(!valid(work.strand)||owner!==locationKey()+'.handcraft.v1')return;
      book.rows=[work.strand,...book.rows.filter(s=>s!==work.strand)].slice(0,6);
      book.worn=work.strand;
      const stored=save();close();update();
      emit('toast',{kind:'info',text:stored?text('equipped','Bracelet equipped','Pulsera puesta'):text('temporary','Wearing for this session only','Solo se usará en esta sesión')});
    },'wear');
    const note=add(body,'div','note');note.setAttribute('role','status');
    const collection=add(body,'details');
    add(collection,'summary','',text('box','My last six bracelets','Mis últimas seis pulseras'));
    const saved=add(collection,'div','saved');
    book.rows.forEach((s,i)=>{
      const b=button(saved,'',()=>{remember();work.strand=s;work.next=0;work.recipe=0;collection.open=false;render();mode.focus()});
      const strip=add(b,'div','swatch');
      for(const v of s)add(strip,'i').style.background=beads[v][0];
      add(b,'small','',text('edit','Edit {n}','Editar {n}',{n:i+1}));
      b.setAttribute('aria-label',b.textContent+' · '+Array.from(s,k=>beads[k][2]).join(', '));
    });
    if(book.worn)button(collection,text('remove','Take off','Quitar'),()=>{
      book.worn='';const stored=save();detach();close();
      if(!stored)emit('toast',{kind:'warn',text:text('noSave','Storage unavailable','Sin almacenamiento')});
    });
    if(!book.rows.length)add(collection,'p','',text('empty','Make your first bracelet above.','Crea tu primera pulsera arriba.'));
    function remember(){
      const {strand,next,recipe}=work;
      work.history.push({strand,next,recipe});
      if(work.history.length>48)work.history.shift();
    }
    mode.onchange=()=>{remember();work.recipe=mode.selectedIndex;work.next=0;work.strand=empty;render()};
    function place(index){
      remember();
      const {strand,next}=work;
      work.strand=strand.slice(0,next)+index+strand.slice(next+1);
      const target=recipes[work.recipe][1];
      const missing=work.strand.indexOf('-',next+1);
      const wrong=target?Array.from(target).findIndex((v,i)=>v!==work.strand[i]):-1;
      work.next=missing>=0?missing:work.strand.includes('-')?work.strand.indexOf('-'):wrong>=0?wrong:(next+1)%12;
      if(target&&target===work.strand&&!(book.stars&(1<<work.recipe))){
        book.stars|=1<<work.recipe;save();
      }
      render();
    }
    function render(){
      mode.selectedIndex=work.recipe;
      const {strand,next,recipe}=work,target=recipes[recipe][1],done=valid(strand);
      const matches=Array.from(strand).filter((v,i)=>target?v===target[i]:v!=='-').length;
      guide.replaceChildren();
      if(target){
        for(const [i,k] of Array.from(target).entries()){
          const g=gem(guide,k);g.classList.toggle('next',i===next);
        }
        guide.setAttribute('aria-label',Array.from(target,k=>beads[k][2]).join(', '));
      }else guide.textContent=text('intro','Pick beads below. Tap any bead on the ring to change it.','Elige cuentas abajo. Toca el aro para cambiar una.');
      marker.textContent=matches+' / 12';
      hint.textContent=target?matches===12?'★':beads[target[next]][2]:text('own','Your design','Tu diseño');
      wins.textContent='★ '+recipes.filter((_,i)=>book.stars&(1<<i)).length+' / 3';
      for(const [i,b] of cells.entries()){
        b.replaceChildren();gem(b,strand[i]);b.setAttribute('aria-pressed',String(i===next));
        b.setAttribute('aria-label',String(i+1)+' · '+(beads[strand[i]]?.[2]||text('blank','Empty','Vacía')));
      }
      wear.disabled=!done;undo.disabled=!work.history.length;
      note.textContent=target?(matches===12?text('solved','Pattern complete!','¡Patrón completo!'):
        text('next','Bead {n} · {color}', 'Cuenta {n} · {color}',{n:next+1,color:beads[target[next]][2]})):
        done?text('ready','Ready to wear','Lista para usar'):text('progress','{n} of 12 beads','{n} de 12 cuentas',{n:matches});
    }
    render();
    d.onkeydown=e=>{
      e.stopPropagation();
      if(e.ctrlKey||e.metaKey||e.altKey||e.target===mode)return;
      if(/^[1-6]$/.test(e.key)&&!e.repeat){e.preventDefault();place(+e.key-1)}
    };
    d.onkeyup=e=>e.stopPropagation();
    d.oncancel=e=>{e.preventDefault();close()};
    d.onclose=()=>{if(dialog===d)close()};
    G.sys.input?.exitPointerLock?.();
    document.body.append(d);
    try{d.showModal()}catch{d.remove();return false}
    dialog=d;G.menu='handcraft';setMode('menu');
    unsubscribe=on('mode:changed',e=>{if(e.mode!=='menu')close()});
    return true;
  }
  return {update,clear,start,get active(){return !!dialog?.open}};
}
