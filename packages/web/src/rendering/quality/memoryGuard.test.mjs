import assert from 'node:assert/strict';
import test from 'node:test';
import {register} from 'node:module';
import * as T from '../../../assets/vendor/three/build/three.module.js';
import {memorySample,guardActive} from './memoryGuard.js';
const three=new URL('../../../assets/vendor/three/build/three.module.js',import.meta.url).href;
register('data:text/javascript,'+encodeURIComponent('export const resolve=(s,c,n)=>s==="three"?{url:'+JSON.stringify(three)+',shortCircuit:true}:n(s,c);'));
const MiB=1048576;

test('shared views and cloned textures count once',()=>{
  const sample=memorySample(),array=new Float32Array(512);
  sample.attribute({array});sample.attribute({data:{array:array.subarray(1)}});
  const texture=new T.Texture({width:512,height:512});
  sample.texture(texture);sample.texture(texture.clone());
  assert.equal(sample.bytes,array.byteLength+MiB*4/3);
  assert.equal(guardActive(180*MiB,false),false);
  assert.equal(guardActive(180*MiB,false,true),true);
  assert.equal(guardActive(180*MiB,true),true);
  assert.equal(guardActive(165*MiB,true),false);
});

test('flight guard releases hidden assets while preserving visible and shared resources',async()=>{
  let now=0;
  globalThis.document={addEventListener(){}};
  globalThis.window={addEventListener(){}};
  globalThis.localStorage={getItem(){return null}};
  Object.defineProperty(globalThis,'performance',{value:{now:()=>now},configurable:true});
  const {G}=await import('../../core.js'),release=await import('./release.js');
  G.three.camera=new T.PerspectiveCamera();
  G.player.ride={space:true};G.player.grounded=false;
  const scene=new T.Scene(),resident=new Set();
  const renderer={properties:{get:t=>({__webglInit:resident.has(t)})}};
  const add=(w,h,visible)=>{
    const map=new T.Texture({width:w,height:h});
    map.generateMipmaps=false;map.needsUpdate=true;resident.add(map);
    map.addEventListener('dispose',()=>resident.delete(map));
    const mesh=new T.Mesh(new T.BoxGeometry(),new T.MeshBasicMaterial({map}));
    mesh.position.x=150;mesh.visible=visible;scene.add(mesh);return mesh;
  };
  const live=add(8192,5120,true),hidden=add(512,512,false);
  const shared=live.clone();shared.visible=false;scene.add(shared);scene.updateMatrixWorld();
  release.init({renderer,scene,handheld:true,small:false});
  release.sweep();assert.equal(release.stats.memoryGuard,true);
  now=2900;release.sweep();assert.equal(resident.size,2);
  now=3100;release.sweep();
  assert.ok(resident.has(live.material.map));assert.ok(!resident.has(hidden.material.map));
  assert.equal(live.material.map.image.width,8192);
  scene.clear();live.material.map.dispose();now=6500;release.sweep();
  assert.equal(release.stats.memoryGuard,false);
});
