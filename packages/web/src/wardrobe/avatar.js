// A personal visual layer. The chosen hero still drives movement, IK,
// network identity, equipment, and saves in both worlds.
import * as T from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { VRMLoaderPlugin, VRMUtils } from '@pixiv/three-vrm';

function readModel(source, signal) {
  return new Promise((resolve,reject)=>{
    const task=new Worker(new URL('./avatar-download.js',import.meta.url));
    const done=(buffer,error)=>{
      clearTimeout(timer);
      signal.removeEventListener('abort',abort);
      task.terminate();
      if(error)reject(new Error(error));else resolve(buffer);
    };
    const abort=()=>done(null,'Avatar loading cancelled.');
    const timer=setTimeout(()=>done(null,'Avatar download timed out. Try a local file.'),30000);
    task.onmessage=({data})=>done(data.buffer,data.error);
    task.onerror=()=>done(null,'Could not open this avatar. Try a local VRM file.');
    signal.addEventListener('abort',abort,{once:true});
    if(signal.aborted)abort();else task.postMessage(source);
  });
}

export async function importAvatar(source,signal){
  const buffer=await readModel(source,signal);
  const manager=new T.LoadingManager();
  // The only URLs a self-contained GLB needs are object URLs generated
  // by the local decoder for its embedded texture buffers.
  manager.setURLModifier(url=>{
    if(!url.startsWith('blob:'))throw Error('External VRM resources are not supported.');
    return url;
  });
  const loader=new GLTFLoader(manager);
  loader.register(parser=>new VRMLoaderPlugin(parser));
  let model;
  try {
    model=await loader.parseAsync(buffer,'');
    const avatar=model.userData.vrm;
    if(!avatar?.humanoid)throw Error();
    VRMUtils.rotateVRM0(avatar);
    const root=new T.Group(),tilt=new T.Group(),body=avatar.scene;
    root.visible=false;
    root.add(tilt);tilt.add(body);
    let meshes=0;
    body.traverse(o=>{
      if(!o.isMesh)return;
      meshes++;o.frustumCulled=false;o.castShadow=true;
    });
    const bounds=new T.Box3().setFromObject(body,true);
    const height=bounds.max.y-bounds.min.y;
    const hips=avatar.humanoid.getNormalizedBoneNode('hips'),rest=hips.position.clone();
    if(!meshes||!(height>.01&&height<100)||!(rest.y>0&&rest.y<height*2))throw Error();
    const isZero=avatar.meta.metaVersion==='0';
    let last,sign,ratio,pairs,props;
    const position=new T.Vector3(),base=new T.Vector3();
    function bind(sk){
      pairs=[];
      const src=sk.vrm.humanoid;
      for(const name of Object.keys(src.humanBones)){
        const a=src.getNormalizedBoneNode(name),b=avatar.humanoid.getNormalizedBoneNode(name);
        if(a&&b)pairs.push([a.quaternion,b.quaternion]);
      }
      if(pairs.length<12)throw Error();
      sign=sk.v0===isZero?1:-1;
      ratio=rest.y/sk.hipH;
      base.copy(sk.rest[0]);
      if(sk.v0){base.x*=-1;base.z*=-1}
      const scale=sk.h.height/height;
      body.scale.setScalar(scale);
      body.position.y=-bounds.min.y*scale;
      // Preserve hand props and the glider mounted on the driving figure.
      const keep=new Set([...Object.values(sk.mounts),sk.h.kite,sk.attach.lantern]);
      props=[];
      function collect(node){
        if(keep.has(node))return;
        if(node.isMesh)props.push(node);
        for(const child of node.children)collect(child);
      }
      collect(sk.group);
      last=sk;
    }
    function draw(player,dt,veiled,creature){
      const sk=player.hum?.skin,model=player.model;
      const reset=!root.visible||sk!==last||root.position.distanceToSquared(model?.position||position)>6.25;
      root.visible=false;
      if(!model?.visible||!sk)return;
      if(last!==sk)bind(sk);
      root.position.copy(model.position);root.quaternion.copy(model.quaternion);root.scale.copy(model.scale);
      tilt.position.copy(sk.group.position);tilt.quaternion.copy(sk.group.quaternion);tilt.scale.copy(sk.group.scale);
      for(const [a,b] of pairs)b.set(sign*a.x,a.y,sign*a.z,a.w);
      position.subVectors(sk.nodes[0].position,base).multiplyScalar(ratio);
      hips.position.set(rest.x+position.x*sign,rest.y+position.y,rest.z+position.z*sign);
      const face=avatar.expressionManager;
      if(face)for(const k in sk.face)if(face.getExpression(k))face.setValue(k,sk.face[k]);
      if(reset){root.updateMatrixWorld(true);avatar.springBoneManager?.reset()}
      avatar.update(Math.min(dt,1/30));
      root.visible=true;
      if(creature)veiled.push(creature);
      if(!veiled.includes(model))veiled.push(...props);
    }
    // Save the verified bytes once. A signed URL can expire, and it
    // must not become a tracking request every time this browser starts.
    const localFile=typeof source==='string'?new File([buffer],new URL(source).hostname+'.vrm',{type:'model/gltf-binary'}):source;
    return {root,draw,localFile,dispose(){root.removeFromParent();VRMUtils.deepDispose(body)}};
  } catch {
    if(model?.scene)VRMUtils.deepDispose(model.scene);
    throw Error('Choose a self-contained VRM with a valid humanoid skeleton.');
  }
}
