// User-supplied avatars and temporary renderer visibility work in every world.
import { G, on, emit } from '../core.js';
import { flushContacts } from '../mechanics/move/contacts.js';
import { bindLocalAvatar,localAvatar } from './wardrobe/local.js';

let localBody, bound, scene;
const veiled = [], kept = [];
function bindPlayer(){
  if(bound)return;
  bound=bindLocalAvatar(async(source,signal)=>{
    const next=source===null?null:await (await import('./wardrobe/avatar.js')).importAvatar(source,signal);
    if(signal.aborted){next?.dispose();return}
    if(next)scene.add(next.root);
    const old=localBody;localBody=next;
    old?.dispose();
    const file=next?.localFile;
    if(next)next.localFile=null;
    return {file};
  });
}
function personal(dt,title){
  if(!localBody)return;
  if(title||G.sys.shapes?.isOpen()){localBody.root.visible=false;return}
  try{localBody.draw(G.player,dt,veiled,G.sys.shapes?.avatar()?.root)}
  catch(err){
    const broken=localBody;localBody=null;
    console.warn('[World] Local avatar animation unavailable',err);
    localAvatar.error=true;
    localAvatar.message='Could not animate this avatar. Using your selected character.';
    localAvatar.dispatchEvent(new Event('change'));
    emit('toast',{text:localAvatar.message,kind:'warn'});
    broken.dispose();
  }
}

export function init(ctx) {
  scene = ctx.scene;
  on('game:start', bindPlayer);
  // the hero's own `visible` still says what the game means by it; they are only left out while a picture is drawn
  scene.onBeforeRender = () => { for (const o of veiled) { kept.push(o, o.visible); o.visible = false; } flushContacts(scene); };
  scene.onAfterRender = () => { while (kept.length) { const v = kept.pop(); kept.pop().visible = v; } };
}

export function update(dt) {
  veiled.length = 0;
  G.sys.shapes?.update(dt);
  personal(dt, G.mode === 'title' || G.mode === 'boot');
}

// A secondary scene can borrow the dressed body for a single render.
// Its owner remains responsible for avatar swaps and disposal.
export function playerAppearance(dt) {
  if(localBody && G.player.hum?.skin){
    localBody.draw(G.player,dt,[]);
    if(localBody.root.visible)return localBody.root;
  }
  return G.player.model;
}

export function veil(...objects) {
  veiled.push(...objects);
}
