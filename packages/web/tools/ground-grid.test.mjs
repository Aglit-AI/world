import assert from 'node:assert/strict';
import test from 'node:test';
import * as T from '../assets/vendor/three/build/three.module.js';
import {groundGrid} from '../src/worlds/earth/districts/groundGrid.js';

for(const [name,args,opts] of [
  ['survey',[850,800,340,320],{}],
  ['terrain',[3200,3200,320,320],{uv:false}],
  ['mobile terrain',[3200,3200,320,320],{uv:false,packed:true}]
]){
  test(name+' preserves ground topology and vertex layout',()=>{
    const old=new T.PlaneGeometry(...args).rotateX(-Math.PI/2);
    if(opts.uv===false)old.deleteAttribute('uv');
    if(opts.packed)old.setAttribute('normal',new T.BufferAttribute(new Int16Array(old.attributes.position.count*3),3,true));
    const grid=groundGrid(T,...args,opts);
    assert.deepEqual(grid.parameters,old.parameters);
    assert.deepEqual(grid.index.array,old.index.array);
    assert.deepEqual(Object.keys(grid.attributes),Object.keys(old.attributes));
    for(const [key,attr] of Object.entries(grid.attributes)){
      const ref=old.attributes[key];
      assert.equal(attr.normalized,ref.normalized);
      assert.equal(attr.array.constructor,ref.array.constructor);
      assert.equal(attr.array.length,ref.array.length);
      // Rotating a vertical plane introduces a tiny cos(pi/2) residue.
      assert.ok(attr.array.every((v,i)=>Math.abs(v-ref.array[i])<1e-12));
    }
  });
}
