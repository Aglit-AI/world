// The same figures as the village pets. Run their paw placement in unscaled coordinates.
import { surface } from '../../../../mechanics/move/contacts.js';
import { makeFigure } from '../../settlements/strays/figure.js';

export function make(kind, choice, scene) {
  const fig = makeFigure(kind.stray), root = fig.root, cat = kind.stray !== 0, scale = kind.scale;
  const pose = {};
  const footing = {floor:(x,z,y)=>(surface(x*scale,z*scale,y*scale,true)??y*scale)/scale};
  let stride = 0;
  root.scale.multiplyScalar(scale);
  scene.add(root);
  return {
    root, tall: kind.tall,
    update(dt, st) {
      const a = st.act, swimming = st.state === 'swim', climbing = st.state === 'climb';
      const speed = climbing ? Math.max(1, st.climb) : swimming ? Math.max(1.4, st.speed) : st.speed;
      let y = st.y + (swimming ? 0.95 - kind.tall * 0.45 : climbing ? kind.tall * 0.3 : 0);
      let reach = 0;
      pose.v = speed / scale;
      pose.vy = st.vy / scale;
      pose.yaw = st.yaw;
      pose.k = a ? a.p : 0;
      pose.act = speed > 0.08 ? 'walk' : 'stand';
      if (st.state === 'dead') {
        pose.act = cat ? 'nap' : 'sleep';
        pose.v = 0;
      } else if (st.state === 'air' || st.state === 'glide' || st.state === 'plunge') {
        pose.act = 'air';
        pose.k = Math.max(0, Math.min(1, 0.5 - st.vy / 18));
      } else if (a) {
        const hit = Math.sin(a.u * Math.PI / 2) * (1 - a.v);
        switch (a.name) {
          case 'swipe':
            pose.act = cat ? 'swat' : 'bow';
            reach = 0.36 * hit;
            break;
          case 'pounce':
            pose.act = 'air';
            pose.vy = 3 * (1 - 2 * a.p);
            y += 0.42 * Math.sin(a.p * Math.PI);
            reach = 0.68 * hit;
            break;
          case 'spin':
            pose.yaw += Math.PI * 2 * a.p;
            pose.act = cat ? 'bat' : 'wag';
            break;
          case 'call':
            pose.act = cat ? 'arch' : 'bark';
            if (!cat) fig.mouth(0.1);
            break;
          case 'land': pose.act = 'land'; break;
        }
      } else if (st.state === 'ground' && speed > 0.2) {
        stride += dt * pose.v;
        if (stride >= 1.2) { stride %= 1.2; st.step(); }
      }
      pose.x = (st.x + Math.sin(st.yaw) * reach) / scale;
      pose.y = y / scale;
      pose.z = (st.z + Math.cos(st.yaw) * reach) / scale;
      fig.update(dt, pose, st.footing ? footing : undefined);
      root.position.multiplyScalar(scale);
    },
    dispose() { root.removeFromParent(); fig.dispose(); },
  };
}
