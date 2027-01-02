import assert from 'node:assert/strict';
import {register} from 'node:module';
const root=new URL('../../../',import.meta.url);
const three=new URL('assets/vendor/three/build/three.module.js',root).href;
register('data:text/javascript,'+encodeURIComponent('export const resolve=(s,c,n)=>s==="three"?{url:'+JSON.stringify(three)+',shortCircuit:true}:n(s,c);'));
let clock=1000;
Object.defineProperty(globalThis,'performance',{value:{now:()=>clock},configurable:true});
globalThis.localStorage={getItem:key=>key==='lumenreach.gfx'?'5':null,setItem(){}};
globalThis.matchMedia=q=>({matches:q.includes('coarse')});
globalThis.window={addEventListener(){}};
globalThis.document={hasFocus:()=>true,hidden:false,addEventListener(){}};
const {G}=await import(new URL('src/core.js',root)),Q=await import(new URL('src/rendering/quality/index.js',root));
G.mode='play';G.settings.quality='high';G.settings.fps='auto';G.three.camera={position:{x:0,z:0}};
let gpu=null,config;
Q.attach({renderer:{shadowMap:{},properties:{get:()=>({})}},scene:{children:[]},look:{},tune:s=>config=s,gpuMs:()=>gpu});
function check(target){
 const rate=Q.frames(60);
 console.log(rate,G.sys.quality.info.step,config.ratio,config.scale);
 assert.equal(rate,target);
}
function run(n,ms){for(let i=0;i<n;i++){clock+=ms;Q.frames(60);Q.before(ms/1000)}}
assert(Q.handheld);check(60);assert.equal(config.scale,1);assert.equal(config.ratio,1.5);
run(480,16.67);check(60);
run(135,33.34);check(30);
run(800,33.34);check(30);
// A responsive display follows the new target as soon as Auto retries.
for(let i=0;i<900;i++)run(1,1000/Q.frames(60));
check(60);
G.settings.fps=30;check(30);
