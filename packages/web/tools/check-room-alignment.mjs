// Run with node tools/check-room-alignment.mjs from the World checkout.
import assert from 'node:assert/strict';
import {registerHooks} from 'node:module';
const three=new URL('../assets/vendor/three/build/three.module.js',import.meta.url).href;
const hooks=registerHooks({resolve(id,ctx,next){return next(id==='three'?three:id,ctx)}});
const T=await import('three');
const {stockEntry}=await import('../src/worlds/earth/districts/stockRoom.js');
const {roomFinish}=await import('../src/worlds/earth/districts/roomFinish.js');
const {frontWindows,roomPitch}=await import('../src/buildings/architecture/roomAlignment.js');
const {streetfront}=await import('../src/worlds/earth/streets/streetfront.js');
const {glazing}=await import('../src/worlds/earth/districts/glazing.js');
hooks.deregister();
for(const kind of ['gallery','mixed']){
 const m=roomFinish(new T.MeshLambertMaterial({vertexColors:true}),kind),shader={...T.ShaderLib.lambert};
 if(kind==='gallery')glazing(new T.Group(),'if(p.x<0.)discard;').apply(m);
 shader.uniforms={};
 m.onBeforeCompile(shader);
 if(kind==='gallery')assert(shader.fragmentShader.includes('glazingPoint'));
 assert(shader.vertexShader.includes('finishMask=')&&!shader.vertexShader.includes('undefined'));
 assert(shader.fragmentShader.includes('texture2D(map,vMapUv)'));
 assert.equal(m.map.image.data.length,256*256*4);
}
for(const normal of [0,1.29,-2.25,Math.PI])for(const use of ['school','office','hotel','shop']){
 const door={x:2,z:3,stockSill:8,normal,stock:{eave:11.82,levels:1,use,seed:14}};
 const nx=Math.sin(normal),nz=Math.cos(normal),pt=(x,z)=>[2-nz*x-nx*z,3+nx*x-nz*z];
 const windows=[-4,4].map(x=>({x:pt(x,0)[0],z:pt(x,0)[1],nx,nz,lo:8.8,hi:10.5,w:2}));
 door.frontWindows=frontWindows(door,[...windows,{...windows[0],nx:-nx,nz:-nz},{...windows[1],x:pt(4,6)[0],z:pt(4,6)[1]}]);
 assert.equal(door.frontWindows.length,2);
 const host={rim:[[pt(-8,0),pt(8,0),pt(8,14),pt(-8,14)]]};
 const plan=stockEntry(host,door,[0,0],()=>8);
 assert(plan);
 const r=await plan.create({x:0,y:0,z:0},8,plan.site,plan.yaw);
 r.group.updateMatrixWorld(true);
 for(const x of [-4,4]){
 const from=new T.Vector3(...[pt(x,1)[0],9.5,pt(x,1)[1]]),dir=new T.Vector3(nx,0,nz);
 const ray=new T.Raycaster(from,dir,0,1.1);
 assert(!ray.intersectObject(r.group,true).length);
 const out={};r.solids.resolve(...pt(x,.1),.3,8.46,out);
 assert(out.hit);
 }
 r.dispose();
}
console.log('16 rotated rooms, 32 pane rays and window collisions passed');
for(const slope of [-.095,0,.095])for(const levels of [1,2,4,8]){
 const b={seed:32,front:{i:0,entrance:10},height:levels*3.4,size:360,eave:levels*3.4+1,entryEdge:0,edgeIndex:0,outerEdge:true,doors:[],drawnLevels:levels,metadata:{use:'office'}};
 const panes=[];
 streetfront(b,{x:0,z:0,u:20,v:0,l:20,sign:1,wall:b.eave,base:1,levels,box(){},ground:(x,z)=>1+slope*(x-10),yaw:Math.PI,glazedBay(x,y,z,nx,nz,w,h){panes.push([x,y,h])},sheet:{v:[],uv:[],c:[]},coat:0xffddaa,signs:[]});
 assert(b.doors.length&&panes.length);
 const pitch=roomPitch(1,b.eave,levels);
 for(const [x,y,h] of panes){
 const floor=1+Math.floor((y-1)/pitch)*pitch;
 assert(y-h/2>=floor&&y+h/2<=floor+pitch-.15,[x,y,h,floor,pitch].join());
 }
}
console.log('12 sloped and flat street frontage tests passed')
