import {rack,rewardSet,prizeShelf} from './rack.js';
import {setArt} from './pieceArt.js';
import {questSets} from './questSets.js';
import {account} from '../../account.js';
import {locale,t} from '../../i18n.js';
import {PALETTE} from '../../buildings/creator/objects.js';
import {SHAPES,EXTRAS,features,cleanLook,lookKey} from './look.js';
import {starters,palettes,trophies,unlocks,pattern,outfitCode,decodeOutfit,compose,remix,includedLayers} from './studioCatalog.js';
const es=locale.startsWith('es'),say=(a,b)=>es?b:a,title=r=>es?r.es:r.en;
const owner=()=> 'world.location.v1.'+(account.state==='in'&&account.who?'account.'+account.who:'guest');
const all=['cut','color','extras'];
const names=[say('Wear','Vestir'),say('My sets','Mis conjuntos'),say('Quests','Misiones'),say('Share','Compartir')];
const part=[say('Clothes','Ropa'),say('Colors','Colores'),say('Extras','Extras')];
const read=k=>localStorage.getItem(k);
function style(){
  if(document.getElementById('world-look-shelf'))return;
  const css=document.createElement('style');css.id='world-look-shelf';
  css.textContent=`
  /* Keep Dev controls off the thumb controls when the studio docks below the model. */
  @media (aspect-ratio <= 11/10),(height > 600px) and (width < 850px){
    body:has(.make-look.editing) :is(#dev-version,#world-preview-controls){
      bottom:auto!important;left:auto!important;right:max(8px,env(safe-area-inset-right))!important;
      top:max(8px,env(safe-area-inset-top))!important;max-width:calc(50vw - 20px)!important;
      overflow:hidden;text-overflow:ellipsis;white-space:nowrap;
    }
    body:has(.make-look.editing) #world-preview-controls{
      top:calc(max(8px,env(safe-area-inset-top)) + 23px)!important;
      flex-wrap:wrap;justify-content:flex-end;white-space:normal;
    }
  }
  .L-title .make-look .look-studio .look-fields .ws{container-type:inline-size;display:grid;gap:9px;min-width:0;font:500 14px/1.35 var(--f-body);color:var(--world-ink);padding-bottom:10px;border-bottom:1px solid #ecd8ae42}
  .L-title .ws .ws-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}
  .L-title .ws .ws-row{display:flex;gap:4px;flex-wrap:wrap}
  .L-title .ws .ws-row>*{flex:1;min-width:0}
  .L-title .make-look .look-studio .look-fields .ws button{color:var(--world-ink);min-height:44px;padding:5px 4px;font-size:15px;line-height:1.22;white-space:normal;display:flex;align-items:center;justify-content:center;gap:5px;overflow-wrap:anywhere}
  .L-title .make-look .look-studio .look-fields .ws .ws-card{justify-content:flex-start;text-align:left;padding:5px 7px;min-height:60px}
  .L-title .ws .ws-card svg{flex:0 0 40px;width:40px;height:46px}
  .L-title .make-look .look-studio .look-fields .ws button[aria-pressed=true],.L-title .make-look .look-studio .look-fields .ws button.ws-go{background:#ffdfa3;color:#142a40;font-weight:700;box-shadow:inset 0 0 0 1px #aa7b3d}
  .L-title .make-look .look-studio .look-fields .ws button:focus-visible{outline:2px solid #14696b;outline-offset:-3px}
  .L-title .ws .ws-pane{display:grid;gap:8px;min-width:0}
  .L-title .ws .ws-note{color:#42556a;margin:0;font-size:14px}
  .L-title .ws .ws-alert{color:#09645b;font-weight:600}
  .L-title .ws .ws-alert:empty{display:none}
  .L-title .ws .ws-code{width:100%;min-width:0;box-sizing:border-box;border:1px solid #d6e4fa56;border-radius:9px;background:#08192b;color:white;font:16px monospace;padding:10px}
  .L-title .ws .ws-paint{display:grid;gap:6px;grid-template-columns:repeat(5,minmax(0,1fr))}
  .L-title .ws .ws-paint button{min-height:42px;box-shadow:inset 0 0 0 2px #ffffff33}
  .L-title .ws .ws-paint button[aria-pressed=true]{outline:2px solid #14696b;outline-offset:1px}
  .L-title .ws .ws-save{display:flex;gap:5px}
  .L-title .ws .ws-save button{flex:1}
  .L-title .ws .ws-save select{flex:1;min-width:0}
  .L-title .ws .ws-trophy{display:grid;gap:4px;align-content:start}
  .L-title .ws .ws-trophy small{font:500 13px/1.3 var(--f-body);color:#405774}
  .L-title .ws button:disabled{opacity:.8}
  .L-title .make-look .look-studio .ws .ws-pane button.ws-go{background:#175d60;color:#fffaf0;box-shadow:none}
  .L-title .ws .ws-brief{border:1px solid #d6c397;border-radius:12px;padding:8px 10px;background:#fffaf0;color:var(--world-ink)}
  .L-title .ws .ws-brief summary{cursor:pointer;font-weight:700;min-height:44px;display:flex;align-items:center;gap:6px}
  .L-title .ws .ws-brief summary:before{content:'+'}
  .L-title .ws .ws-brief[open] summary:before{content:'−'}
  .L-title .ws .ws-brief select{box-sizing:border-box;width:100%}
  .L-title .ws .ws-tips{display:grid;gap:5px;margin:5px 0}
  .L-title .ws .ws-tips>div{display:flex;gap:4px;align-items:center;flex-wrap:wrap}
  .L-title .ws .ws-tips span{width:100%;font-weight:600}
  .L-title .ws .ws-tips button{flex:1;min-width:0}
  .L-title .ws>.ws-row{display:grid;grid-template-columns:repeat(4,minmax(0,1fr))}
  @container (max-width:340px){.L-title .ws>.ws-row{grid-template-columns:repeat(2,minmax(0,1fr))}}
  .L-title .ws .ws-brief p{margin:7px 0}
  .L-title .ws .ws-brief button{width:100%}
  @media(max-width:460px){.L-title .make-look .look-studio .look-fields .ws button{font-size:14px}.L-title .ws .ws-card svg{width:32px;flex-basis:32px}}
  .ws :is(.set-strip,.set-switch){display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:4px}
  .ws .set-line{display:flex;align-items:center;gap:6px}
  .ws .set-line>*{flex:1;min-width:0}
  .ws .set-pieces{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;align-items:stretch}
  .L-title .ws .set-icon{height:44px;width:100%;display:grid;place-items:center}
  .L-title .ws .set-icon svg,.L-title .ws .set-more svg{width:42px;height:42px;max-width:100%}
  .L-title .make-look .look-studio .look-fields .ws :is(button.set-choice,button.set-slot){flex-direction:column;gap:2px;padding:6px 3px;border-radius:12px;font-size:14px;min-width:0}
  .L-title .make-look .look-studio .look-fields .ws .set-slot{background:linear-gradient(155deg,#fdf8e9,#e4ecdf)}
  .L-title .make-look .look-studio .look-fields .ws button.set-slot[aria-pressed=true]{background:#d4eee8;box-shadow:inset 0 0 0 2px #237170}
  .L-title .make-look .look-studio .look-fields .ws .set-switch button{padding:4px 1px;font-size:13px}
  .ws .set-choice small,.ws .set-slot small{font-size:13px;line-height:1.15}
  .ws .set-caption{font-weight:700;color:#255555}
  .ws .set-swatches{display:flex;gap:3px;overflow-x:auto;touch-action:pan-x;padding:2px 1px 5px}
  .L-title .make-look .look-studio .look-fields .ws button.set-dye{flex:0 0 42px;background:var(--color);border-radius:11px}
  .L-title .make-look .look-studio .look-fields .ws button.set-dye[aria-pressed=true]{box-shadow:inset 0 0 0 3px #fffaf0,0 0 0 2px #21545a}
  .ws .set-reward{border-radius:15px;border:1px solid #e3d4b3;background:#fffdf6;padding:5px 8px}
  .ws .set-reward summary{display:flex;cursor:pointer;gap:9px;align-items:center;min-height:68px;list-style:none}
  .ws .set-reward summary::-webkit-details-marker{display:none}
  .ws .set-reward .set-desc{display:grid;flex:1;min-width:0;gap:4px}
  .ws .set-reward summary small{color:#485c67;line-height:1.25;font-size:14px}
  .ws .set-reward summary b{color:#925825}
  .ws .set-reward .ws-go{width:100%;margin:5px 0}
  .ws .set-art{flex:none;width:60px;height:66px}
  .ws .set-art svg{width:100%;height:100%}
  .ws .ws-switch{display:flex;overflow-x:auto;gap:6px;min-width:0;max-width:100%;padding:2px;scroll-snap-type:x proximity}
  .ws .ws-switch .ws-card{display:flex;align-items:center;gap:5px;scroll-snap-align:start;flex:0 0 44%;min-width:115px}
  .ws .ws-switch .ws-card span{overflow:hidden;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
  .ws .set-name{box-sizing:border-box;width:100%;border-radius:10px;background:#fffdf6;color:#183c53;font-size:16px;padding:10px;border:1px solid #c8ba95}
  .ws .ws-card svg{width:48px;height:56px;flex:none}
  .ws .ws-card{overflow-wrap:anywhere}
  .ws .set-reward .set-pieces{padding-block:5px}
  .ws .ws-row button{min-width:0}
  .look-fields .set-advanced{display:grid;gap:6px}
  .look-fields .set-advanced summary{padding:12px 4px;cursor:pointer;color:#245354;font-weight:700}
  .look-fields .set-advanced[open]>*{margin-bottom:8px}
  @container (max-width:290px){.ws .set-pieces{grid-template-columns:repeat(2,minmax(0,1fr))}.L-title .ws .set-slot small{font-size:11px}}
  `;
  document.head.append(css);
}
function add(parent,tag,cls='',text=''){
  const el=document.createElement(tag);if(cls)el.className=cls;
  el.textContent=text;parent.append(el);return el;
}
function button(host,label,fn,cls=''){
  const b=add(host,'button',cls,label);b.type='button';b.onclick=fn;return b;
}
function icon(b,l){b.insertAdjacentHTML('afterbegin',setArt(l))}
export function shelf(fields,hero,current,apply,earned,session){
  style();
  const root=add(fields,'section','ws'),nav=add(root,'div','ws-row'),pane=add(root,'div','ws-pane'),msg=add(root,'div','ws-alert');
  root.setAttribute('aria-label',say('Outfit studio','Estudio de ropa'));
  msg.setAttribute('role','status');
  const currentOwner=session.closetOwner||owner;
  const prompts=[
        [say('Moon garden','Jardín lunar'),[
          [say('Wear wings','Usa alas'),l=>l.back==='wings'],
          [say('Add stars or fireflies','Añade estrellas o luciérnagas'),l=>['stars','fireflies'].includes(l.aura)],
          [say('Choose a dark top','Elige un tono oscuro'),l=>['ink','night','indigo'].includes(l.main)]]],
        [say('Snow festival','Festival de nieve'),[
          [say('Snow boots','Botas de nieve'),l=>l.boot==='snow'],
          [say('A patterned top','Una prenda estampada'),l=>!!l.topWeave],
          [say('Beanie or headphones','Gorro o auriculares'),l=>['beanie','phones'].includes(l.hat)]]],
        [say('Picnic portrait','Retrato de pícnic'),[
          [say('Choose a skirt','Elige una falda'),l=>['aline','tiers','pleats'].includes(l.lower)],
          [say('Try stripes or plaid','Prueba rayas o cuadros'),l=>[l.topWeave,l.weave].some(x=>['stripe','check'].includes(x))],
          [say('Add a flower or ribbon','Usa una flor o un lazo'),l=>['blossom','ribbon'].includes(l.hat)]]],
        [say('Northstar night patrol','Patrulla de Northstar'),[
          [say('Pack for the climb','Prepara la mochila'),l=>l.back==='pack'],
          [say('Bring a bell or pouch','Lleva una campana o bolsa'),l=>['bell','pouch'].includes(l.hip)],
          [say('Light the trail with frost or embers','Ilumina la ruta con hielo o brasas'),l=>['frost','embers'].includes(l.aura)]]],
        [say('Glade team photo','Foto del equipo del Glade'),[
          [say('Lace up your shoes','Ata los cordones'),l=>l.boot==='laced'],
          [say('Wear joggers or cargo pants','Usa pantalones deportivos o cargo'),l=>['joggers','cargo'].includes(l.lower)],
          [say('Pick ears or headphones','Elige orejas o auriculares'),l=>['ears','phones'].includes(l.hat)]]]
      ];

  const user=currentOwner(),key=user+'.closet.v1';
  const notices=text=>{msg.textContent=text};
  const slots=()=>{
    try{
      const rows=JSON.parse(read(key)||'[]');
      return Array.from({length:12},(_,i)=>rows?.[i]?cleanLook(hero,rows[i]):null);
    }catch{return Array(12).fill(null)}
  };
  const active=()=>{if(user===currentOwner())return true;notices(say('Reopen after signing in.','Vuelve a abrir tras iniciar sesión.'));return false};
  const slot=n=>say('Set ','Conjunto ')+(n+1);
  const label=n=>{try{return read(key+'.name.'+n)?.slice(0,26)||slot(n)}catch{return slot(n)}};
  function recall(l){
    if(!active())return false;
    if(session.onlyClothes&&(l.design||current().design)){
      notices(say('One-piece designs need Full look.','Los diseños de una pieza requieren Estilo completo.'));return false;
    }
    notices('');
    if(session.onlyClothes)wear(l);else apply(l,true);
    return true;
  }
  const matches=(now,l)=>session.onlyClothes?!l.design&&!now.design&&pattern(l)===pattern(now):lookKey(l)===lookKey(now);
  function wear(l,groups=all){
    const now=current(),{hair,cut,eyes,fringe}=now;
    if(now.design&&groups.length<all.length){
      notices(say('Choose a starter outfit before changing individual layers.','Elige un conjunto inicial antes de cambiar capas.'));
      return;
    }
    apply({...compose(now,l,groups),...features(now),hair,cut,eyes,fringe});
  }
  let refresh=()=>{};
  const changePiece=l=>{
    if(!active())return;
    if(current().design){notices(say('Choose a starter look to change individual pieces.','Elige un estilo inicial para cambiar prendas.'));return}
    notices('');apply(l);
  };
  const tabs=names.map((name,i)=>button(nav,name,()=>{session.slot=null;show(i)}));
  function show(i){
    fields.scrollTop=0;session.page=i;refresh=()=>{};pane.replaceChildren();notices('');
    tabs.forEach((el,n)=>el.setAttribute('aria-pressed',String(i===n)));
    if(i===0){
      const syncRack=rack(pane,session,current,changePiece,k=>{
        if(k==='shuffle'){
          const pick=()=>starters[Math.floor(Math.random()*starters.length)].look;
          let l=current();for(const g of all)l=compose(l,pick(),[g]);
          wear(l);return;
        }
        session.slot=k;show(0);
      },()=>{session.focusSave=true;show(1)},unlocks(user,earned,read));
      if(session.slot){refresh=syncRack;refresh();return}
      const saved=slots(),quick=[];
      if(saved.some(Boolean)){
        const caption=session.onlyClothes?say('Quick switch · Clothes only','Cambio rápido · Solo ropa'):say('Quick switch · Full look','Cambio rápido · Estilo completo');
        const wrap=add(pane,'div');
        add(wrap,'strong','',caption);
        const strip=add(wrap,'div','ws-switch');
        strip.setAttribute('role','group');strip.setAttribute('aria-label',caption);
        saved.forEach((l,n)=>{
          if(!l)return;
          const b=button(strip,'',()=>recall(l),'ws-card');
          icon(b,l);add(b,'span','',label(n));b.title=label(n);quick.push([b,l]);
        });
      }
      const brief=add(pane,'details','ws-brief');
      const summary=add(brief,'summary');
      const list=add(brief,'select');list.setAttribute('aria-label',say('Design challenge','Reto de diseño'));
      prompts.forEach(([label],n)=>list.add(new Option(label,n)));
      list.selectedIndex=session.brief||0;brief.open=!!session.open;
      brief.ontoggle=()=>{if(brief.isConnected)session.open=brief.open};
      const progress=add(brief,'p','ws-note');
      const restore=button(brief,say('Wear badge outfit','Vestir el conjunto de la insignia'),()=>{
        if(!active())return;
        let raw;try{raw=read(key+'.brief.'+list.selectedIndex)}catch{}
        const saved=decodeOutfit(raw);
        if(saved)wear(saved.look);
      },'ws-go');
      const hints=add(brief,'div','ws-tips');
      const choices=[
        [['back','wings'],['aura','stars','fireflies'],['main','night','indigo']],
        [['boot','snow'],['topWeave','diamond','dot'],['hat','beanie','phones']],
        [['lower','pleats','tiers'],['topWeave','stripe','check'],['hat','blossom','ribbon']],
        [['back','pack'],['hip','bell','pouch'],['aura','frost','embers']],
        [['boot','laced'],['lower','joggers','cargo'],['hat','ears','phones']]
      ];
      let visible=-1,checks=[],options=[];
      function suggestions(){
        visible=list.selectedIndex;checks=[];options=[];hints.replaceChildren();
        for(const [k,...values] of choices[visible]){
          const row=add(hints,'div');
          checks.push(add(row,'span'));
          for(const v of values){
            const label=SHAPES[k]?.[v]||EXTRAS[k]?.[v]||v[0].toUpperCase()+v.slice(1);
            const field=k==='main'?'color':k==='topWeave'?'weave':k;
            const chip=button(row,t('designer.'+field+'.'+v,label),()=>{
              if(!active())return;
              const now=current();
              if(now.design){notices(say('Choose a starter outfit first.','Elige un conjunto inicial.'));return}
              const next={...now,[k]:v};
              if(k==='back')delete next.cape;
              apply(next);
            });
            options.push([chip,k,v]);
          }
        }
      }
      const pin=button(brief,say('Collect badge','Guardar insignia'),()=>{
        if(!active())return;
        const id=key+'.brief.'+list.selectedIndex;
        if(!prompts[list.selectedIndex][1].every(([,test])=>test(current())))return;
        try{localStorage.setItem(id,pattern(current())||'1')}catch{notices(say('Storage unavailable.','No hay almacenamiento.'));return}
        notices(say('Badge saved · ','Insignia guardada · ')+prompts[list.selectedIndex][0]);refresh();
      },'ws-go');
      list.onchange=()=>{notices('');session.brief=list.selectedIndex;refresh()};
      function challenge(l){
        const [name,rules]=prompts[list.selectedIndex];
        let earned;try{earned=read(key+'.brief.'+list.selectedIndex)}catch{}
        const done=rules.filter(([,test])=>test(l)).length;
        summary.textContent=earned?'★ '+name+say(' · Collected',' · Conseguida'):say('Challenge · ','Reto · ')+name+'  '+done+'/3';
        progress.textContent=say('Current outfit · ','Conjunto actual · ')+done+'/3';
        restore.hidden=!earned||earned==='1'||pattern(l)===earned;
        restore.style.display=restore.hidden?'none':'flex';
        if(visible!==list.selectedIndex)suggestions();
        rules.forEach(([text,test],i)=>checks[i].textContent=(test(l)?'✓ ':'○ ')+text);
        for(const [chip,k,v] of options)chip.setAttribute('aria-pressed',String(l[k]===v));
        pin.hidden=!!earned||done<3;pin.style.display=pin.hidden?'none':'flex';
      }
      const tiles=add(pane,'div','ws-grid');
      const cards=starters.map(r=>{
        const b=button(tiles,title(r),()=>wear(r.look),'ws-card');icon(b,r.look);return b;
      });
      const paints=add(pane,'div','ws-paint');
      const chips=palettes.map(r=>{
        const b=button(paints,'',()=>wear(r.look,['color']));
        b.title=title(r);b.setAttribute('aria-label',title(r));
        const {main,trim,legs}=r.look;
        b.style.background='linear-gradient(115deg,'+PALETTE[main]+' 48%,'+PALETTE[trim]+' 48% 70%,'+PALETTE[legs]+' 70%)';
        return b;
      });
      add(pane,'p','ws-note',say('Choose what to remix. Keep the rest.','Elige qué mezclar. Conserva el resto.'));
      const row=add(pane,'div','ws-row');
      const buttons=all.map((k,n)=>button(row,part[n],()=>{session.mix[k]=!session.mix[k];refresh()}));
      const mix=button(pane,say('Remix selected','Mezclar selección'),()=>{
        const pick=items=>items[Math.floor(Math.random()*items.length)].look;
        let candidate=current();
        for(let attempt=0;attempt<8&&pattern(candidate)===pattern(current());attempt++){
          candidate=current();
          for(const k of all)if(session.mix[k])candidate=compose(candidate,pick(k==='color'?palettes:starters),[k]);
        }
        wear(candidate,all.filter(k=>session.mix[k]));
      },'ws-go');
      refresh=()=>{
        const look=current();syncRack();challenge(look);
        for(const [b,l] of quick)b.setAttribute('aria-pressed',String(matches(look,l)));
        buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(session.mix[all[n]])));
        mix.disabled=!all.some(k=>session.mix[k]);
        cards.forEach((b,n)=>b.setAttribute('aria-pressed',String(pattern(look)===pattern(starters[n].look))));
        chips.forEach((b,n)=>b.setAttribute('aria-pressed',String(['main','trim','legs'].every(k=>look[k]===palettes[n].look[k]))));
      };
    }else if(i===1){
      const rows=slots(),line=add(pane,'div','ws-save'),select=add(line,'select');
      select.setAttribute('aria-label',say('Outfit slot','Espacio de ropa'));
      rows.forEach((l,n)=>select.add(new Option(label(n)+(l?' ✓':''),n)));
      select.selectedIndex=Math.max(0,rows.indexOf(null));
      const name=add(pane,'input','set-name');
      pane.insertBefore(name,line);
      name.type='text';name.maxLength=26;name.autocomplete='off';name.placeholder=say('Set name · private','Nombre privado del conjunto');
      name.setAttribute('aria-label',name.placeholder);
      if(session.focusSave){session.focusSave=false;name.focus({preventScroll:true})}
      const save=button(line,'',()=>{
        if(!active())return;
        const n=select.selectedIndex,data=slots();
        if(data[n]&&save.dataset.confirm!==String(n)){
          save.dataset.confirm=String(n);save.textContent=say('Replace?','¿Reemplazar?');return;
        }
        data[n]=cleanLook(hero,current());
        try{localStorage.setItem(key,JSON.stringify(data))}catch{notices(say('Storage unavailable.','No hay almacenamiento.'));return}
        try{localStorage.setItem(key+'.name.'+n,name.value.trim()||slot(n))}catch{}
        show(1);notices(label(n)+say(' saved here.',' guardado aquí.'));
      },'ws-go');
      function resetSave(){delete save.dataset.confirm;save.textContent=say('Save set','Guardar')}
      select.onchange=()=>{resetSave();name.value=rows[select.selectedIndex]?label(select.selectedIndex):''};
      name.oninput=resetSave;select.onchange();
      add(pane,'p','ws-note',say('Save up to 12 sets here. Tap a set to equip it. Names stay on this browser.','Guarda hasta 12 conjuntos. Toca uno para usarlo. Los nombres se quedan en este navegador.'));
      const modes=add(pane,'div','ws-row');
      const full=button(modes,say('Full look','Estilo completo'),()=>{session.onlyClothes=false;refresh()});
      const clothes=button(modes,say('Clothes only','Solo ropa'),()=>{session.onlyClothes=true;refresh()});
      const grid=add(pane,'div','ws-grid'),cards=[];
      rows.forEach((l,n)=>{
        if(!l)return;
        const b=button(grid,label(n),()=>{if(!recall(l))return;
          select.value=String(n);select.onchange();},'ws-card');
        icon(b,l);cards.push([b,l]);
      });
      refresh=()=>{
        full.setAttribute('aria-pressed',String(!session.onlyClothes));
        clothes.setAttribute('aria-pressed',String(!!session.onlyClothes));
        const now=current();
        for(const [b,l] of cards){
          const same=matches(now,l);
          b.setAttribute('aria-pressed',String(same));
        }
      };
    }else if(i===2){
      const flags=unlocks(user,earned,read);
      const badges=add(pane,'div','ws-grid');
      prompts.forEach(([label],i)=>{
        let raw;try{raw=read(key+'.brief.'+i)}catch{}
        if(!raw)return;
        const saved=decodeOutfit(raw);
        if(saved){
          const b=button(badges,'★ '+label,()=>{if(active())wear(saved.look)},'ws-card');
          icon(b,saved.look);
        }else if(raw==='1')add(badges,'strong','ws-alert','★ '+label);
      });
      if(!badges.childElementCount)badges.remove();
      const rewards=[...trophies,...questSets].sort((a,b)=>Number(!!flags[b.id])-Number(!!flags[a.id]));
      refresh=prizeShelf(pane,flags,rewards,current,changePiece);
      const count=rewards.filter(r=>flags[r.id]).length;
      add(pane,'strong','set-caption',say('Quest sets','Conjuntos de misiones')+' · '+count+' / '+rewards.length);
      add(pane,'p','ws-note',say('Open a set to see every piece. Earn it to wear the full look or mix individual pieces.','Abre un conjunto para ver las prendas. Gánalo para vestirlo o combinar sus piezas.'));
      for(const r of rewards)rewardSet(pane,r,!!flags[r.id],current,wear,changePiece);
    }else{
      const text=(key,en)=>t('outfitCode.'+key,en);
      add(pane,'p','ws-note',text('privacy','Codes contain catalog clothing only. Your name, body and location stay out. Nothing is posted.'));
      const modes=add(pane,'div','ws-row');
      const local=button(modes,say('Private remix','Mezcla privada'),()=>switchMode('private'));
      const into=button(modes,text('receive','Try a code'),()=>switchMode('import'));
      const out=button(modes,text('make','Make a code'),()=>switchMode('export'));
      const box=add(pane,'div','ws-pane');
      button(pane,text('clear','Clear and close'),()=>show(0));
      function switchMode(mode){
        const send=mode==='export',privateMix=mode==='private';
        notices('');box.replaceChildren();refresh=()=>{};
        local.setAttribute('aria-pressed',String(privateMix));
        out.setAttribute('aria-pressed',String(send));into.setAttribute('aria-pressed',String(mode==='import'));
        const hint=add(box,'p','ws-note',privateMix?say('Choose a look on this device. Mix just the parts you like.','Elige un conjunto del dispositivo y combina las partes que quieras.'):send?text('include','Choose what to include.'):text('paste','Paste a code to see what it contains.'));
        const field=add(box,privateMix?'select':'input','ws-code');
        field.autocomplete='off';
        if(privateMix){
          field.setAttribute('aria-label',say('Remix from','Mezclar desde'));
          field.add(new Option(say('Choose a look','Elige un conjunto'),''));
          const option=(name,look)=>{
            const code=outfitCode(look,all);
            if(code)field.add(new Option(name,code));
          };
          slots().forEach((l,n)=>{if(l&&!l.design)option(label(n),l)});
          prompts.forEach(([name],i)=>{
            let raw;try{raw=read(key+'.brief.'+i)}catch{}
            const saved=decodeOutfit(raw);
            if(saved)option('★ '+name,saved.look);
          });
          starters.forEach(r=>option(title(r),r.look));
        }else{
          field.maxLength=400;field.spellcheck=false;field.readOnly=send;
          field.autocapitalize='off';field.setAttribute('aria-label',text('label','Outfit code'));
          add(box,'p','ws-note',say('Only trade codes with people you know. Ask a trusted adult if you’re unsure.','Intercambia códigos solo con personas que conoces. Si tienes dudas, pregunta a un adulto de confianza.'));
        }
        const selected=new Set(send?all:[]);
        const choices=add(box,'div','ws-row');
        let imported=null,last='';
        const chips=all.map((k,i)=>button(choices,part[i],()=>{
          if(selected.has(k))selected.delete(k);else selected.add(k);
          fieldReset();refresh();
        }));
        const preview=add(box,'div','ws-row');
        const action=button(box,send?text('reveal','Show my code'):text('try','Try selected layers'),()=>{
          if(!active())return;
          if(send){
            const code=outfitCode(current(),[...selected]);
            if(!code)return;
            if(field.value){fieldReset();field.focus();return}
            field.value=code;field.select();
            action.textContent=say('Hide code','Ocultar código');
            notices(text('copy','Copy only if you want to share. Send it only to someone you trust.'));
          }else{
            const decoded=decodeOutfit(field.value.trim());
            if(!decoded||!selected.size||[...selected].some(k=>!decoded.groups.includes(k)))return;
            const plan=remix(current(),decoded.look,[...selected],unlocks(user,earned,read));
            if(plan.groups.length)wear(plan.look,plan.groups);
          }
        },'ws-go');
        function fieldReset(){
          if(send){field.value='';action.textContent=text('reveal','Show my code')}
          notices('');
        }
        field[privateMix?'onchange':'oninput']=()=>{
          if(send)return;
          imported=decodeOutfit(field.value.trim());
          selected.clear();imported?.groups.forEach(k=>selected.add(k));
          notices(field.value&&!imported?text('invalid','Check the outfit code.'):'');
          refresh();
        };
        refresh=()=>{
          const now=current(),groups=[...selected];
          const code=send?outfitCode(now,groups):'';
          if(send&&last!==code){fieldReset();last=code}
          const available=send?(now.design?[]:includedLayers(now)):imported?.groups||[];
          chips.forEach((b,i)=>{
            b.disabled=!available.includes(all[i]);
            b.setAttribute('aria-pressed',String(!b.disabled&&selected.has(all[i])));
          });
          preview.replaceChildren();
          action.disabled=send?!code:!imported||!groups.length;
          if(send)hint.textContent=code?text('include','Choose what to include.'):text('empty','Choose layers with catalog items.');
          const plan=!send&&imported?remix(now,imported.look,groups,unlocks(user,earned,read)):null;
          if(plan?.prize){
            const [id,hat,en,spanish]=plan.prize;
            const reward=[...trophies,...questSets].find(r=>r.id===id);
            const clue=add(preview,'div','ws-note',say(en+' stays locked. ',spanish+' sigue bloqueado. ')+say(reward.task,reward.tarea));
            clue.setAttribute('role','status');
            icon(clue,{hat});
            action.disabled=!plan.groups.length;
          }
          if(!action.disabled){
            const l=send?decodeOutfit(code).look:compose(now,plan.look,plan.groups);
            const swatch=add(preview,'div','ws-card',send?text('outgoing','Included in this code'):text('incoming','Remix preview'));
            swatch.style.cssText='display:flex;align-items:center;gap:10px';
            icon(swatch,l);
          }
        };
        refresh();
      }
      switchMode('private');
    }
    refresh();
  }
  show(session.page);
  return ()=>refresh();
}
