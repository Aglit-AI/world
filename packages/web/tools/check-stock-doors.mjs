// Exercise the generated street mesh with the same Three.js version as World.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
const hooks=registerHooks({resolve(id,ctx,next){return next(id==='three'?three:id,ctx)}});
const {streetfront}=await import('../src/worlds/earth/streets/streetfront.js');
hooks.deregister();
function door(l,h,levels,extra={},ground=()=>0){
const b={height:h,size:120,seed:123,entryEdge:0,edgeIndex:0,outerEdge:true,inferEntry:true,doors:[],front:{i:0,nearPath:true},streetscape:{},...extra};
streetfront(b,{x:0,z:0,u:l,v:0,l,sign:1,wall:h,base:0,levels,ground,yaw:0,box(){},glazedBay(){},coat:'#cccccc',sheet:{v:[],uv:[],c:[]},signs:[],localPaint:{name:'Seoul',facade:'plain',trim:'#554433'}});return b.doors}

for(const [l,h,k] of [[4,6,2],[5,6,2],[6,5.4,2],[12,8,3],[15,9,3],[8,5,2],[12,5.1,2]]){
  const doors=door(l,h,k);
  assert.equal(doors.length,1);
  assert(doors[0].inferredEntry&&doors[0].length>=1);
}
assert.equal(door(8,4.9,2).length,0);
assert.equal(door(12,9,3,{},(x,z)=>x>5&&x<7&&z<0?.4:0)[0].x,2);
for(const flags of [{shared:new Map([[0,4]])},{outerEdge:false},{inferEntry:false},{authored:true},{model:true},{entryEdge:1}])assert.equal(door(12,9,3,flags).length,0)
assert.equal(door(12,9,3,{},(x,z)=>z).length,0)
assert.equal(door(12,9,3,{front:{i:0,entrance:3}})[0].x,3)
