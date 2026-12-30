import * as T from 'three';
import {G} from '../core.js';
import {batch} from '../worlds/earth/regions/us/berkeley/campusWildlife.js';
import {wildlifeModel,wildlifeMotion} from '../worlds/earth/ecology/wildlifeModels.js';
import {nativeSpecies} from './nativeSpecies.js';

const types=new Map();
export function nativeType(id){
  const def=nativeSpecies.get(id);
  if(!def)return;
  if(!types.has(id))types.set(id,{id,name:def.taxon,size:def.kind==='butterfly' ? .28 : def.kind==='bird' ? .49 : .62,def});
  return types.get(id);
}

export function nativePets(root){
  const models=new Map(),pose=new T.Object3D();
  // Pet locomotion, health and commands stay in wildlife/pets. Reuse the
  // wild animal's model, palette and joint shader in one draw per species.
  function follower(k){
    return {k,root:new T.Object3D(),native:true,baby:false,ph:Math.random()*6.28};
  }
  function drawPet(a){
    const {id,name,def}=a.k;
    let m=models.get(id);
    if(!m){
      m={draw:batch(root,name,()=>wildlifeModel(def),192,
        def.kind==='squirrel'?undefined:wildlifeMotion)};
      models.set(id,m);
    }
    m.shown=true;
    const t=G.time.playSec+a.ph,run=a.moving?1:0,bird=def.kind==='bird',rabbit=def.kind==='rabbit';
    const beat=run*Math.sin(t*(bird?12:rabbit?7.6:20)),hop=Math.abs(beat);
    pose.position.copy(a.root.position);
    pose.rotation.copy(a.root.rotation);pose.scale.setScalar(def.size);
    if(def.kind==='butterfly'){
      pose.position.y+=.84+.14*Math.sin(3*t);
      pose.rotation.z=.23*Math.sin(t*2);
      m.draw.show(pose,.47+.86*Math.sin(t*32),0,0,0);
    }else{
      pose.position.y+=def.size*(.009+hop*(rabbit?.17:.07));
      m.draw.show(pose,.25*Math.sin(t*2.1),bird||rabbit?hop:beat,
        (1-run)*Math.max(0,Math.sin(t*2.6)),rabbit?.16*Math.sin(t*3.7)-.19*run:run);
    }
  }
  function flushPets(){
    for(const [id,m] of models){
      if(m.shown){m.draw.flush();m.shown=false}
      else{m.draw.dispose();models.delete(id)}
    }
  }
  return {follower,drawPet,flushPets};
}
