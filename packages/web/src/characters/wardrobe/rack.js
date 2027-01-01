import {critters} from './critters.js';
import {t,locale} from '../../i18n.js';
import {SHAPES,EXTRAS,TINT} from './look.js';
import {PALETTE} from '../../buildings/creator/objects.js';
import {pieceArt,setArt} from './pieceArt.js';

const say=(en,es)=>locale.startsWith('es')?es:en;
const slots=['hat','coat','lower','boot','back','cape','face','hip','aura'];
const labels=say(['Hats','Tops','Bottoms','Boots','Back','Capes','Face','Belt','Effects'],['Gorros','Tops','Piernas','Botas','Espalda','Capas','Cara','Cinto','Efectos']);
const styles=k=>SHAPES[k]||EXTRAS[k];
const name=(k,v)=>critters.find(row=>row[1]===v)?.[say(2,3)]||(v?t('designer.'+k+'.'+v,styles(k)[v]):say('Original','Original'));
const tint=k=>TINT[k]||'bits';
const groups={coat:['coat','sleeve','collar','topWeave','main','trim','accent'],lower:['lower','legs','weave','hem','legwear'],boot:['boot','shoes'],cape:['cape','scarf']};
const partKeys=k=>groups[k]||[k,'bits'];
function change(now,k,values){
  const next={...now,...values};
  if(k==='cape'&&next.cape)delete next.back;
  if(k==='back'&&next.back)delete next.cape;
  return next;
}
export function takePiece(now,source,k){
  const patch={};
  for(const f of partKeys(k))patch[f]=source[f];
  return change(now,k,patch);
}
const el=(host,tag,cls,text='')=>{
  const node=document.createElement(tag);node.className=cls;node.textContent=text;host.append(node);return node;
};
function btn(host,cls,text,fn){
  const node=el(host,'button',cls,text);node.type='button';node.onclick=fn;return node;
}
const pressed=(b,v)=>b.setAttribute('aria-pressed',String(!!v));
export function rack(host,session,current,apply,open,save,flags={}){
  const strip=el(host,'div','set-strip');
  const selected=slots.includes(session.slot)?session.slot:null;
  const keys=slots.slice(0,4);
  if(selected&&!keys.includes(selected))keys.push(selected);
  const cells=keys.map(k=>{
    const b=btn(strip,'set-slot','',()=>open(k===selected?null:k));
    const art=el(b,'div','set-icon');el(b,'small','',labels[slots.indexOf(k)]);
    pressed(b,k===selected);
    return {b,k,art};
  });
  const more=btn(strip,'set-slot set-more',say('More','Más'),()=>open(selected&&slots.indexOf(selected)>=4?null:'back'));
  more.insertAdjacentHTML('afterbegin','<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M20 4L36 19L20 36L4 19Z" fill="#fce0a0" stroke="#84502a" stroke-width="2"/><path d="M12 19H28M20 11V27" stroke="#69471e" stroke-width="3" stroke-linecap="round"/></svg>');
  if(keys.length>4)more.remove();
  const bar=el(host,'div','set-line');
  btn(bar,'set-swap',selected?say('‹ All looks','‹ Estilos'):say('Shuffle pieces','Mezclar'),()=>open(selected?null:'shuffle'));
  btn(bar,'ws-go',say('Save set','Guardar conjunto'),save);
  let refresh=()=>{};
  if(selected){
    const k=selected;
    if(slots.indexOf(k)>=4){
      const moreSlots=el(host,'div','set-switch');
      for(const v of slots.slice(4))pressed(btn(moreSlots,'',labels[slots.indexOf(v)],()=>open(v)),v===k);
    }
    const label=el(host,'div','set-caption');
    const dye=tint(k),swatches=el(host,'div','set-swatches');
    const paints=Object.entries(PALETTE).map(([v,color])=>{
      const a=btn(swatches,'set-dye','',()=>apply({...current(),[dye]:v}));
      a.style.setProperty('--color',color);a.title=t('designer.color.'+v,v);
      a.setAttribute('aria-label',a.title);
      return [a,v];
    });
    const grid=el(host,'div','set-pieces');
    const prizes=k==='hat'?critters.filter(row=>flags[row[0]]||current().hat===row[1]).map(row=>row[1]):[];
    const pieces=['',...prizes,...Object.keys(styles(k))].map(v=>{
      const b=btn(grid,'set-choice','',()=>apply(change(current(),k,{[k]:v})));
      const art=el(b,'div','set-icon');el(b,'small','',name(k,v));
      return {b,art,v};
    });
    let prev=null;
    refresh=l=>{
      label.textContent=labels[slots.indexOf(k)]+'  ·  '+name(k,l[k]);
      const tag=[l[dye],l.trim,l.accent,l.topWeave,l.weave].join('.');
      for(const [a,v] of paints){pressed(a,v===l[dye]);a.disabled=dye==='bits'&&!Object.keys(EXTRAS).some(k=>l[k])}
      for(const {b,v,art} of pieces){
        pressed(b,v===(l[k]||''));
        if(prev!==tag)art.innerHTML=v?pieceArt(k,v,l):'<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M12 12L36 36M12 36L36 12" fill="none" stroke="#917650" stroke-linecap="round" stroke-width="3"/></svg>';
      }
      prev=tag;
    };
  }
  return ()=>{
    const l=current();
    for(const cell of cells){
      const {b,k,art}=cell;
      const v=l[k],tag=[v,l[tint(k)],l.trim,l.topWeave,l.weave].join('.');
      if(cell.last===tag)continue;
      cell.last=tag;
      b.title=labels[slots.indexOf(k)]+' · '+name(k,v);
      b.setAttribute('aria-label',b.title);
      art.innerHTML=pieceArt(k,v||Object.keys(styles(k))[0],l);
      art.style.opacity=v?'1':'.46';
    }
    refresh(l);
  };
}

export function rewardSet(host,r,owned,current,wear,apply){
  const label=locale.startsWith('es')?r.es:r.en;
  const panel=el(host,'details','set-reward');
  const head=el(panel,'summary','');
  el(head,'div','set-art').innerHTML=setArt(r.look);
  const desc=el(head,'div','set-desc');el(desc,'strong','',label);
  el(desc,'small','',owned?say('★ Collected','★ Conseguido'):(locale.startsWith('es')?r.tarea:r.task));
  const keys=slots.filter(k=>r.look[k]);
  el(head,'b','',String(keys.length)+' ›');
  let ready=false;
  panel.ontoggle=()=>{
    if(!panel.open||ready)return;ready=true;
    if(owned)btn(panel,'ws-go',say('Wear full set','Usar conjunto'),()=>wear(r.look));
    const grid=el(panel,'div','set-pieces');
    for(const k of keys){
      const b=btn(grid,'set-choice','',()=>apply(takePiece(current(),r.look,k)));
      b.disabled=!owned;
      el(b,'div','set-icon').innerHTML=pieceArt(k,r.look[k],r.look);
      el(b,'small','',name(k,r.look[k]));
    }
  };
}

export function prizeShelf(host,flags,rewards,current,apply){
  const fold=el(host,'details','set-prizes');
  const items=critters.filter(row=>flags[row[0]]);
  el(fold,'summary','set-caption','★ '+say('Animal hats','Gorros de animales')+' · '+items.length+' / '+critters.length+' ▾');
  const clue=el(fold,'p','ws-note',say('Tap a hat for its clue. Collected hats go straight on.','Toca un gorro para ver una pista o ponerte el que ya ganaste.'));
  clue.setAttribute('aria-live','polite');
  const grid=el(fold,'div','set-pieces');
  const buttons=[];
  for(const row of [...items,...critters.filter(r=>!flags[r[0]])]){
    const [id,v,en,es]=row,r=rewards.find(x=>x.id===id);
    if(!r)continue;
    const label=say(en,es);
    const b=btn(grid,'set-choice','',()=>{
      if(flags[id])apply({...current(),hat:v});
      clue.textContent=label+' · '+say(r.task,r.tarea);
      clue.scrollIntoView({block:'nearest'});
    });
    el(b,'div','set-icon').innerHTML=pieceArt('hat',v,current());
    el(b,'small','',(flags[id]?'★ ':'')+label);
    buttons.push([b,v]);
  }
  const sync=()=>{for(const [b,v] of buttons)pressed(b,current().hat===v)};
  sync();return sync;
}
