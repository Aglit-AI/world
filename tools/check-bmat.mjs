import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {facadePacks} from '../src/berkeley/bmatIndex.js';
import {facadeLook,matchFacades,facadeHint,facadeShade,requestFacades} from '../src/berkeley/bmat.js';

const root=new URL('../src/berkeley/bmat/',import.meta.url);
const manifest=Object.entries(facadePacks);
assert(manifest.length>0);
const saved=globalThis.fetch;
let requests=0,records=0,controlled;
globalThis.fetch=async url=>{
  requests++;
  return new Response(await readFile(url));
};
try{
  for(const [key,hash] of manifest){
    const data=await readFile(new URL(hash+'.bin',root));
    assert.equal(createHash('sha256').update(data).digest('hex').slice(0,12),hash);
    assert.equal(data.readUInt32LE(0),260);
    assert.equal(data.readUInt32LE(256),data.length);
    for(let slot=0;slot<64;slot++){
      const start=data.readUInt32LE(slot*4),end=data.readUInt32LE(slot*4+4);
      assert(end>=start&&(end-start)%6===0);
      records+=(end-start)/6;
      if(!controlled&&end>=start+6&&(data[start+4]&15)){
        const i=(key>>11)*8+(slot>>3),j=(key&2047)*8+(slot&7);
        const a=await requestFacades(i,j);
        const b=await requestFacades(i,j);
        assert(a&&a.data===b.data&&a.slot===slot);
        assert.equal(requests,1);
        controlled=a;
      }
    }
  }
  assert(controlled);
  assert.equal(requestFacades(0,0),undefined);
  const h={height:10,size:100,rim:[[[95,95],[105,95],[105,105],[95,105]]]};
  function run(houses,count=1){
    const bytes=Buffer.alloc(260+6*count);
    bytes.writeUInt32LE(260,0);bytes.writeUInt32LE(bytes.length,4);
    for(let i=0;i<count;i++){
      const p=260+6*i;
      bytes.writeUInt32LE(100+4096*100+100*16777216,p);
      bytes[p+4]=33;bytes[p+5]=3;
    }
    matchFacades([{houses}],{data:new DataView(bytes.buffer,bytes.byteOffset,bytes.length),slot:0},0,0,4096);
  }
  const clone=()=>structuredClone(h);
  const ambiguous=clone(),first=clone(),second=clone();
  run([ambiguous],2);run([first,second]);
  for(const v of [ambiguous,first,second])assert(!facadeHint(v));
  const wrong=clone();wrong.size=300;run([wrong]);assert(!facadeHint(wrong));
  run([h]);assert.equal(facadeHint(h).finish,6);
  assert.equal(h.estimate,3);assert.equal(facadeHint(h).shape,'gabled');assert.equal(facadeLook(h,{},0).mode,'simple');assert.equal(facadeHint(h).levels,3);
  assert.equal(facadeShade(h,0),'#a35e49');
  assert(!facadeShade({...h,colour:'#aaa'},0));
  assert(!facadeShade({...h,metadata:{'building:material':'stone'}},0));
  assert(!facadeHint({...h,coverageTier:0}));
  assert(!facadeHint({...h,detailTier:1}));
  assert(!facadeShade({...h,authored:true},0));
  console.log('Verified',manifest.length,'packs and',records,'visual samples');
}finally{globalThis.fetch=saved}
