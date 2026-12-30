// The login designer edits the current player's look. No character switch,
// multiplayer state change or second WebGL context is needed for the mirror.
import { G, activeHeroId } from '../../core.js';
import { t } from '../../i18n.js';
import { HEROES } from '../../worlds/dwamptopia/content/data.js';
import { getSkin } from '../vrmhero.js';
import { designer } from './designer.js';
import { mirrorView } from './mirrorView.js';
import { keepLook, lookOf } from './state.js';

let room;
function create() {
  const host=document.createElement('section');
  host.className='L-title world-fitting';
  host.setAttribute('role','dialog');
  host.setAttribute('aria-modal','true');
  host.setAttribute('aria-label',t('menu.character', 'Character'));
  const card=document.createElement('div');
  card.className='title-card';
  host.append(card);
  const mirror=mirrorView(host,()=>{});
  let back;
  const studio=designer(card,()=>false,(id,look)=>{
    mirror.dress(getSkin(id)?.model || HEROES[id].model,look);
  },false,()=>back?.());
  return {host,studio,mirror,setBack(fn){back=fn;}};
}

export function openFittingRoom(parent,close) {
  const id=activeHeroId(), player=G.party.heroes[id];
  room ||= create();
  const {host,studio,mirror}=room;
  parent.replaceChildren(host);
  room.setBack(close);
  mirror.reset();
  studio.reset();
  studio.start(id,lookOf(id));
  studio.setVisible(true);
  studio.open();
  G.sys.fittingRoom={
    draw(renderer) {
      mirror.draw(studio,renderer,performance.now());
      return true;
    },
    leave(save) {
      G.sys.fittingRoom=null;
      room.setBack(null);
      studio.flush();
      if(save && studio.dirty && player===G.party?.heroes?.[id]) keepLook(id,studio.look);
      studio.setVisible(false);
      host.remove();
    }
  };
}
