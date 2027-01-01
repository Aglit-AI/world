// Private, portable toy board. No world edits, collisions, player text or network state.
import * as T from 'three';
import {brandHeader,installMenuStyle,worldClose} from '../../../ui/worldMenu.js';
import {G,emit,on,setMode} from '../../../core.js';
import {locale} from '../../../i18n.js';
import {locationKey} from './atlas.js';

const tr=(en,es)=>locale.startsWith('es')?es:en;
const colors=[0xff7854,0xffbd32,0x81ce72,0x21c3bb,0x4297ff,0x8954db,0xff80bc,0xfff2d4];
const names=[tr('Coral','Coral'),tr('Honey','Miel'),tr('Leaf','Hoja'),tr('Lagoon','Laguna'),
  tr('Sky','Cielo'),tr('Plum','Ciruela'),tr('Rose','Rosa'),tr('Cream','Crema')];
const slots=[tr('Studio','Estudio'),tr('Beacon','Faro'),tr('Garden','Jardín')];
const N=7,M=3,step=.51,rise=.34,depth=7;
const offset=i=>(i-M)*step;
const toast=text=>emit('toast',{kind:'info',text});
const fresh=()=>{
  const models=slots.map(()=>Array(N*N).fill(''));
  // Two editable starting points. Rear is +Z in the board's local frame.
  for(let z=1;z<6;z++)for(let x=1;x<6;x++){
    const i=z*N+x,d=Math.abs(x-3)+Math.abs(z-3);
    models[1][i]=d===0?'7070710':d===1?'7070':d===2?'77':'4';
    models[2][i]=d===0?'1':d===1?'266':d===2?'62':'';
  }
  return {slot:0,dye:0,models};
};
function read(key){
  let raw;
  try{raw=JSON.parse(localStorage.getItem(key))}catch{}
  if(!raw||!Number.isInteger(raw.slot)||!slots[raw.slot]||
     !Number.isInteger(raw.dye)||!colors[raw.dye]||
     !Array.isArray(raw.models)||raw.models.length!==slots.length||
     !raw.models.every(m=>Array.isArray(m)&&m.length===N*N&&m.every(s=>typeof s==='string'&&/^[0-7]{0,7}$/.test(s))))return fresh();
  return raw;
}

// Each layer shares one instanced draw. Rebuild only when the board changes.
function board(root,x,y,z,yaw,scale){
  const group=new T.Group(),matrix=new T.Matrix4(),paint=new T.Color();
  group.scale.setScalar(scale);group.name='Pocket blocks';group.position.set(x,y,z);group.rotation.y=yaw;
  const cube=new T.BoxGeometry(1,1,1),peg=new T.CylinderGeometry(.107,.107,.053,12);
  function batch(shape,count){
    const b=new T.InstancedMesh(shape,new T.MeshToonMaterial(),count);
    b.frustumCulled=false;b.count=0;group.add(b);return b;
  }
  function put(b,color,u,h,v,w=1,l=1,d=1){
    matrix.makeScale(w,l,d);matrix.setPosition(u,h,v);
    b.setMatrixAt(b.count,matrix);b.setColorAt(b.count++,paint.set(color));
  }
  function commit(b){
    b.instanceMatrix.needsUpdate=true;
    if(b.instanceColor)b.instanceColor.needsUpdate=true;
  }
  const base=batch(cube,N*N+2),blocks=batch(cube,N*N*depth),studs=batch(peg,N*N*depth);
  put(base,0x193f52,0,-.12,0,N*step+.16,.19,N*step+.16);
  put(base,0xffbe44,0,-.052,0,N*step+.18,.036,N*step+.18);
  for(let i=0;i<N*N;i++)put(base,i%2?0x4e8290:0x3d697b,
    offset(i%N),-.019,offset(Math.floor(i/N)),step-.019,.038,step-.019);
  commit(base);
  const ghost=new T.Mesh(cube,new T.MeshBasicMaterial({transparent:true,opacity:.39,depthWrite:false}));
  ghost.scale.set(step-.025,rise-.015,step-.025);group.add(ghost);
  const wire=new T.LineSegments(new T.EdgesGeometry(cube),new T.LineBasicMaterial({color:0xfff8dc}));
  wire.scale.set(step+.007,rise+.008,step+.007);group.add(wire);
  root.add(group);
  return {
    draw(model){
      blocks.count=studs.count=0;
      for(let i=0;i<N*N;i++){
        const u=offset(i%N),v=offset(Math.floor(i/N)),stack=model[i];
        for(let h=0;h<stack.length;h++)
          put(blocks,colors[stack[h]],u,(h+.5)*rise,v,step-.018,rise-.009,step-.018);
        if(stack.length)put(studs,colors[stack.at(-1)],u,stack.length*rise+.018,v);
      }
      commit(blocks);commit(studs);
    },
    aim(cell,h,dye,remove){
      wire.visible=cell>=0;ghost.visible=cell>=0&&!remove&&h<depth;
      if(cell<0)return;
      wire.position.set(offset(cell%N),(remove||h===depth?Math.max(0,h-1)+.5:h+.5)*rise,offset(Math.floor(cell/N)));
      wire.material.color.set(remove||h===depth?0xff5364:0xfff8dc);
      ghost.position.copy(wire.position);
      ghost.material.color.set(colors[dye]);
      ghost.material.opacity=.39+.11*Math.sin(G.time.playSec*5);
    },
    dispose(){
      group.removeFromParent();
      for(const b of [base,blocks,studs])b.dispose();
      for(const obj of group.children)obj.material.dispose();
      wire.geometry.dispose();cube.dispose();peg.dispose();
    }
  };
}

export function blockPlay(root,origin,ground,frame,{roads,blocked}={}){
  let art=null,data=null,key='',posts=[],histories,tools=false,remove=false,warning=false;
  let cx,cz,c,s,ox,oz,span,cell=-1,scale=1,reach=1.3,desk=null,off=null,interior=false;
  const owner=()=>locationKey()+'.pocketBlocks.v1';
  const playable=()=>{
    const p=G.player;
    return p?.grounded&&p.state==='ground'&&!p.ride&&!p.deck&&!p.seat&&!p.climb?.on&&!p.action&&!p.shape&&
      !G.sys.real?.arrivalPending&&!G.sys.real?.ski?.riding&&!G.env?.indoors;
  };
  function save(){
    if(key!==owner())return;
    try{localStorage.setItem(key,JSON.stringify(data))}
    catch{if(!warning)toast(tr('Storage unavailable. This board lasts until you pack it.','Sin almacenamiento. El tablero dura hasta que lo guardes.'));warning=true}
  }
  function clear(){
    closeDesk();
    for(const p of posts){
      p.enabled=false;
      const i=G.interactables.indexOf(p);if(i>=0)G.interactables.splice(i,1);
      if(G.focus===p)G.focus=null;
      if(G.pendingChoice?.item===p)G.pendingChoice=null;
    }
    posts=[];art?.dispose();art=null;data=null;histories=null;cell=-1;tools=remove=warning=false;
  }
  function preview(){
    const stack=data.models[data.slot][cell];
    art.aim(cell,stack?.length||0,data.dye,remove);
  }
  function labels(){
    const h=histories[data.slot];
    const place=cell<0?tr('Aim at board','Apunta al tablero'):remove?tr('Remove','Quitar'):tr('Stack','Apilar');
    const head=tools?tr('Back','Volver'):place;
    const label=tools||remove||cell<0?slots[data.slot]:names[data.dye];
    posts[0].prompt=head;posts[0].label=label;
    posts[1].prompt=tools?(remove?tr('Build mode','Modo de construir'):tr('Erase mode','Modo de borrar')):tr('Next color','Otro color');
    posts[1].label=tools?'':names[(data.dye+1)%colors.length];
    posts[2].prompt=tools?tr('Redo','Rehacer'):tr('Undo','Deshacer');
    posts[2].label=String((tools?h.next:h.prev).length);
    posts[3].prompt=tools?tr('Next model','Otro modelo'):tr('Tools','Herramientas');
    posts[3].label=tools?slots[(data.slot+1)%slots.length]:slots[data.slot];
    posts[4].prompt=tr('Pack up','Recoger');posts[4].label='';
    posts[4].enabled=tools&&posts[0].enabled;
    preview();
  }
  function use(i){
    if(!art||!posts[i]?.enabled||G.mode!=='play'||G.uiHold||!playable()||key!==owner())return false;
    const model=data.models[data.slot],h=histories[data.slot];
    if(i===4){clear();return true}
    if(i===0&&!tools){
      if(cell<0){toast(tr('Walk closer and turn toward the board.','Acércate y gira hacia el tablero.'));return true}
      const before=model[cell],after=remove?before.slice(0,-1):before+data.dye;
      if(after.length>depth||after===before){
        toast(remove?tr('That tile is empty.','La casilla está vacía.'):tr('Seven blocks high. Try another tile.','Siete bloques de altura. Prueba otra casilla.'));return true;
      }
      h.prev.push({cell,before,after});if(h.prev.length>160)h.prev.shift();
      h.next.length=0;model[cell]=after;
    }else if(i===1&&!tools){
      data.dye=(data.dye+1)%colors.length;remove=false;
    }else if(i===2){
      const action=(tools?h.next:h.prev).pop();
      if(!action){toast(tr('No more moves.','No hay más movimientos.'));return true}
      model[action.cell]=tools?action.after:action.before;
      (tools?h.prev:h.next).push(action);
    }else if(i===3&&tools){
      data.slot=(data.slot+1)%slots.length;tools=remove=false;
    }else if(i===1&&tools){remove=!remove;tools=false}
    else {tools=!tools;labels();return true}
    save();art.draw(data.models[data.slot]);labels();return true;
  }
  function update(x,z,inside){
    interior=!!inside;
    if(desk){if(key!==owner()||G.mode!=='menu'||G.menu!=='pocketBlocks')clear();return}
    if(!art)return;
    const dx=x-cx,dz=z-cz;
    if(inside||dx*dx+dz*dz>64||frame.ox!==ox||frame.oz!==oz||frame.span!==span||key!==owner()){
      clear();return;
    }
    const p=G.player,enabled=!!playable();
    const ax=dx+Math.sin(G.cam.yaw)*reach,az=dz+Math.cos(G.cam.yaw)*reach;
    const u=Math.round((ax*c-az*s)/(step*scale))+M,v=Math.round((ax*s+az*c)/(step*scale))+M;
    const next=enabled&&u>=0&&u<N&&v>=0&&v<N?v*N+u:-1;
    const refresh=cell!==next||posts[0].enabled!==enabled;cell=next;
    for(let i=0;i<posts.length;i++){
      const item=posts[i];item.x=p.pos.x;item.z=p.pos.z;item.y=p.pos.y;
      item.enabled=enabled&&(i!==4||tools);
      if(!G.interactables.includes(item))G.interactables.push(item);
    }
    if(refresh)labels();else preview();
  }
  // A personal tabletop always works, including on a crowded station platform.
  // Only the optional life-size exhibit samples or occupies the actual district.
  function closeDesk(){
    if(!desk)return;
    const d=desk;desk=null;
    off?.();off=null;
    if(d.open)d.close();
    d.remove();
    if(G.mode==='menu'&&G.menu==='pocketBlocks')setMode('play');
  }
  function start(){
    if(art||desk){clear();return true}
    if(G.mode!=='play'||G.sys.mapTravelLocked)return false;
    key=owner();data=read(key);histories=slots.map(()=>({prev:[],next:[]}));
    installMenuStyle();
    const d=document.createElement('dialog');d.className='toy-desk';
    function add(host,tag,name='',text=''){
      const el=document.createElement(tag);el.className=name;el.textContent=text;host.append(el);return el;
    }
    function button(host,label,run){
      const b=add(host,'button','',label);b.type='button';
      b.onclick=()=>{if(key!==owner()){clear();return}run()};return b;
    }
    add(d,'style','',`
dialog.toy-desk{width:min(755px,96vw);max-width:96vw;max-height:94dvh;margin:auto;padding:0;border:0;overflow:auto;pointer-events:auto;overscroll-behavior:contain;border-radius:18px;background:var(--world-surface);color:var(--world-ink);box-shadow:var(--world-edge);font:600 16px/1.25 var(--f-body)}
.toy-desk::backdrop{background:#0b1b31a6}
.toy-desk header,.toy-desk .line{display:flex;align-items:center;gap:6px}
.toy-desk header{background:var(--world-night);padding:8px 15px;color:white}
.toy-desk h2{font:700 21px var(--f-display);margin:0 auto 0 4px}
.toy-desk button{min-width:0;min-height:40px;color:inherit;font:inherit;cursor:pointer;touch-action:manipulation;background:#fffdf8;border:1px solid var(--world-line);border-radius:10px;padding:4px 5px}
.toy-desk button:hover,.toy-desk button[aria-pressed=true]{box-shadow:inset 0 0 0 2px #116f73;background:var(--world-active)}
.toy-desk button:focus-visible{outline:3px solid #ce6333}
.toy-desk button:disabled{opacity:.5}
.toy-desk header button{border-radius:50%;color:var(--world-ink);width:40px;display:grid;place-items:center}
.toy-desk header button svg{width:22px;height:22px}
.toy-desk main{display:grid;grid-template-columns:1fr 1fr;gap:15px;padding:14px;align-items:center}
.toy-desk section{min-width:0;display:grid;gap:9px}
.toy-desk .line>*{flex:1}
.toy-desk canvas{display:block;width:100%;border-radius:16px;background:radial-gradient(ellipse at 45% 75%,#416583,#142944)}
.toy-desk .field{display:grid;grid-template-columns:repeat(7,1fr);gap:3px}
.toy-desk .field button{aspect-ratio:1;min-height:0;background:#e7e5d9;border-radius:7px;padding:0;box-shadow:inset 0 -3px #0002;font-size:18px;color:#102035}
.toy-desk .field button:hover{outline:2px solid #20717d}
.toy-desk .inks button{border-radius:50%;aspect-ratio:1;min-height:0;padding:0;font-size:19px;color:#102035}
.toy-desk .inks button[aria-pressed=true]{outline:2px solid #15586a;outline-offset:1px}
.toy-desk .place{background:var(--world-night);color:white}
.toy-desk .place:hover{color:var(--world-ink)}
.toy-desk .status{min-height:38px;color:#20595d}
@media(max-width:610px){dialog.toy-desk{width:min(400px,96vw)}.toy-desk main{grid-template-columns:1fr;gap:7px;padding:10px}.toy-desk canvas{height:18dvh;object-fit:contain}.toy-desk section{gap:6px}.toy-desk .status{min-height:0}}
@media(max-height:500px) and (min-width:611px){.toy-desk main{padding:7px;grid-template-columns:1fr 44%}.toy-desk canvas{height:45dvh;object-fit:contain}.toy-desk .field{width:min(100%,55dvh);margin:auto}.toy-desk section{gap:4px}.toy-desk .status{min-height:0}}
`);
    const head=add(d,'header'),title=tr('Pocket blocks','Bloques de bolsillo');
    d.setAttribute('aria-label',title);brandHeader(head);add(head,'h2','',title);
    const exit=button(head,'',clear);exit.innerHTML=worldClose;exit.setAttribute('aria-label',tr('Close','Cerrar'));
    const main=add(d,'main'),left=add(main,'section'),right=add(main,'section');
    const row=add(left,'div','line'),choices=slots.map((name,i)=>button(row,name,()=>{data.slot=i;save();render()}));
    const picture=add(left,'canvas');picture.width=640;picture.height=490;
    const note=add(left,'div','status');note.setAttribute('role','status');
    const inks=add(right,'div','line inks'),paints=names.map((name,i)=>{
      const b=button(inks,'',()=>{data.dye=i;remove=false;save();render()});
      b.style.background='#'+colors[i].toString(16);b.title=name;b.setAttribute('aria-label',name);return b;
    });
    const grid=add(right,'div','field');
    const tiles=Array.from({length:N*N},(_,i)=>{
      const index=(N-1-Math.floor(i/N))*N+i%N;
      return button(grid,'',()=>{
        const stack=data.models[data.slot][index],next=remove?stack.slice(0,-1):stack+data.dye;
        if(next.length>depth||next===stack){
          note.textContent=remove?tr('Empty tile','Casilla vacía'):tr('Seven high! Try another tile.','¡Siete de altura! Prueba otra casilla.');return;
        }
        const h=histories[data.slot];h.prev.push({cell:index,before:stack,after:next});
        if(h.prev.length>160)h.prev.shift();h.next.length=0;data.models[data.slot][index]=next;
        save();render();
      });
    });
    const toolsRow=add(right,'div','line');
    const eraser=button(toolsRow,tr('Erase','Borrar'),()=>{remove=!remove;render()});
    function history(redo){
      const h=histories[data.slot],act=(redo?h.next:h.prev).pop();if(!act)return;
      data.models[data.slot][act.cell]=redo?act.after:act.before;(redo?h.prev:h.next).push(act);save();render();
    }
    const undo=button(toolsRow,tr('Undo','Deshacer'),()=>history(false));
    const redo=button(toolsRow,tr('Redo','Rehacer'),()=>history(true));
    const deploy=button(right,tr('Show outside','Mostrar afuera'),()=>{
      if(interior||!place()){
        note.textContent=tr('No clear spot nearby. Keep building here or try open ground.','No hay espacio. Sigue aquí o prueba en terreno libre.');return;
      }
      closeDesk();update(G.player.pos.x-origin.x,G.player.pos.z-origin.z,false);
    });deploy.className='place';
    function render(){
      const model=data.models[data.slot],h=histories[data.slot];
      note.textContent=warning?tr('Storage unavailable. Session only.','Sin almacenamiento. Solo esta sesión.'):
        remove?tr('Tap a stack to remove its top block.','Toca una torre para quitar un bloque.'):
        names[data.dye]+' · '+tr('Tap any tile to stack. Auto-saved here.','Toca una casilla para apilar. Se guarda aquí.');
      eraser.setAttribute('aria-pressed',String(remove));undo.disabled=!h.prev.length;redo.disabled=!h.next.length;
      choices.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===data.slot)));
      paints.forEach((b,i)=>{b.textContent=i===data.dye&&!remove?'✓':'';b.setAttribute('aria-pressed',String(i===data.dye&&!remove))});
      tiles.forEach((b,i)=>{
        const str=model[(N-1-Math.floor(i/N))*N+i%N];
        b.style.background=str?'#'+colors[str.at(-1)].toString(16):'';
        b.style.color=str.at(-1)==='5'?'#fff':'';
        b.textContent=str?String(str.length):'+';
        b.setAttribute('aria-label',String.fromCharCode(65+i%N)+(1+Math.floor(i/N))+' · '+str.length+(str?' '+names[str.at(-1)]:''));
      });
      const pen=picture.getContext('2d');if(!pen)return;
      pen.clearRect(0,0,640,490);
      function brick(x,y,h,color){
        pen.fillStyle=color;
        pen.beginPath();pen.moveTo(x-20,y);pen.lineTo(x,y-10);pen.lineTo(x+20,y);pen.lineTo(x+20,y+h);
        pen.lineTo(x,y+h+10);pen.lineTo(x-20,y+h);pen.closePath();pen.fill();
        for(const side of [-1,1]){
          pen.fillStyle=side===1?'#0c193253':'#0c193228';
          pen.beginPath();pen.moveTo(x,y+10);pen.lineTo(x+side*20,y);pen.lineTo(x+side*20,y+h);pen.lineTo(x,y+10+h);pen.closePath();pen.fill();
        }
      }
      for(let a=0;a<N;a++)for(let b=0;b<N;b++){
        const col=model[(N-1-a)*N+b],x=320+(b-a)*42,y=194+(a+b)*21;
        brick(x,y,14,(a+b)%2?'#54889b':'#6f9eb1');
        for(let j=0;j<col.length;j++)brick(x,y-23*(j+1),22,'#'+colors[col[j]].toString(16));
      }
    }
    render();
    d.oncancel=e=>{e.preventDefault();clear()};d.onclose=()=>{if(desk===d)clear()};
    d.onkeydown=e=>e.stopPropagation();d.onkeyup=e=>e.stopPropagation();
    G.sys.input?.exitPointerLock?.();document.body.append(d);
    try{d.showModal()}catch{d.remove();clear();return false}
    desk=d;G.menu='pocketBlocks';setMode('menu');
    off=on('mode:changed',e=>{if(e.mode!=='menu')clear()});
    return true;
  }
  function place(){
    if(!playable())return false;
    const p=G.player.pos,x=p.x-origin.x,z=p.z-origin.z,yaw=G.cam.yaw;
    c=Math.cos(yaw);s=Math.sin(yaw);
    for(const size of [1,.58,.31]){
      scale=size;reach=.64+.66*size;
      cx=x+s*(reach+2*step*size);cz=z+c*(reach+2*step*size);
      let high=-Infinity,low=Infinity;
      // Check edges as well as the center. Never move the avatar to fit a board.
      for(let i=0;i<81;i++){
        const u=(i%9-4)*.47*size,v=(Math.floor(i/9)-4)*.47*size;
        const a=cx+u*c+v*s,b=cz+v*c-u*s,h=ground(a,b);
        if(!Number.isFinite(h)||blocked?.(a,b)||roads?.surface?.(a,b)==='water'||Math.abs(h+origin.y-p.y)>1.15){
          high=Infinity;break;
        }
        high=Math.max(high,h);low=Math.min(low,h);
      }
      if(!Number.isFinite(high)||high-low>.88*size)continue;
      ({ox,oz,span}=frame);
      art=board(root,cx,high+.16*size,cz,yaw,size);
      art.draw(data.models[data.slot]);
      break;
    }
    if(!art)return false;
    posts=Array.from({length:5},(_,i)=>({id:'pocket_blocks_'+i,kind:'sport',auto:false,radius:0,
      enabled:false,prompt:'',label:'',use:()=>use(i)}));
    toast(tr('Move and turn to aim. Stack blocks or try a model in Tools.','Muévete y gira para apuntar. Apila bloques o prueba un modelo en Herramientas.'));
    return true;
  }
  return {start,update,clear,get active(){return !!art||!!desk}};
}
