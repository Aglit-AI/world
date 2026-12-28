// Native garments share the body measurements and skeleton. Rebuild only
// on a pattern, face or material change. Posing never allocates geometry.
import { cutHuman, humanDetail, fitRig } from '../anime/human.js';
import { lookKey } from './look.js';
const worn = new WeakMap();
export function wearLook(sk, look, options={}) {
  if (!sk?.humanMesh) return false;
  const key=lookKey(look), last=worn.get(sk), level=humanDetail();
  if (last?.key===key&&last.level===level) return true;
  const pattern=key.replace(/(?:stature|posture|headSize|shoulders):\d+;/g,'');
  if (pattern!==last?.pattern||last.level!==level) {
    const next=cutHuman(sk.model,look||{},!!(options.small||sk.set.small));
    const before=sk.humanMesh.geometry;
    sk.humanMesh.geometry=next;
    sk.humanMesh.updateMorphTargets();
    fitRig(sk.humanMesh,sk);
    before.dispose();
  }
  sk.stature=(look?.stature||100)/100;
  sk.build=(look?.build||100)/100;
  sk.chestSize=(look?.chest||100)/100;
  sk.slouch=((look?.posture||100)-100)*Math.PI/180;
  sk.shoulderWidth=(look?.shoulders||100)/100;
  // Below the old minimum, ease toward child proportions. Keep Head size
  // as an independent adjustment and preserve every existing silhouette.
  const shortness=Math.max(0,(.9-sk.stature)/.3);
  sk.headSize=(look?.headSize||100)/100*(1+.2*shortness);
  worn.set(sk,{key,pattern,level});
  return true;
}
export function unwear(sk) { worn.delete(sk); }
export const wornKey=sk=>worn.get(sk)?.key||'';
