// Personal paddock beside the shared barns. A display here never changes
// another player's pens and is only built while its owner is visiting.
import {G,heightAt} from '../../core.js';
import {FARM,nearFarm} from '../../worlds/dwamptopia/creatures/wildlife/pasture.js';
import {buildSlime} from '../../pets/model.js';
import { buildMount, mountLook } from './companion.js';

const grazing=new Map(),idle={speed:0,still:true};
export function pastureMounts(scene,ids,dt){
  if(!grazing.size&&!ids.length)return;
  const here=!G.sys.real&&nearFarm(G.player.pos);
  for(const [id,model] of grazing)if(!here||!ids.includes(id)||model.style!==G.world.outfits?.[id]){
    model.dispose();grazing.delete(id);
  }
  if(!here)return;
  for(let i=0;i<ids.length;i++){
    const id=ids[i],slime=id==='pet_slime';
    let model=grazing.get(id);
    if(!model){
      model=slime?buildSlime(G.sys.pet.getLook()):buildMount(mountLook({...G.world.mount,outfit:G.world.outfits?.[id]},id));
      model.style=G.world.outfits?.[id];grazing.set(id,model);scene.add(model.root);
    }
    const x=FARM.x-2.2+4*i,z=FARM.z+8;
    model.root.position.set(x,heightAt(x,z),z);
    model.root.rotation.y=Math.PI+.29*Math.sin(G.time.playSec*.63+i);
    if(slime)model.squash(1+.04*Math.sin(G.time.playSec*3));
    else model.tick(dt,idle);
  }
}
