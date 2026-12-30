import {mount} from '../tuscanVisit.js'

// Estimated ground-floor plan. Footprint © OpenStreetMap contributors.
const site={
  id:'q3995190',name:'Torre Grossa',source:'https://www.openstreetmap.org/way/182529612',
  origin:[43.4678131,11.04293975,-.99547,-.09507],height:54,shift:[-1.375,20.43],
  anchors:[[2.53,26.5],[-6.58,25.63],[-5.28,14.36],[3.83,15.23]]
}
export function apply(data,frame,key,i,j){
  if(i===8694&&j===5991)mount(data,frame,site,layout,buildModel)
}
function layout({room,block,slab,entry}){
  entry(0,5.65,4.1)
  entry(0,-5.65,4.1,true)
  room('Passaggio',0,0,4.1,11.3)
  for(const s of [-1,1])block(s*3.325,0,2.55,11.3)
}

export function buildModel(T,scene){
const {sin,cos,PI,sqrt}=Math
const a={"stone": ["#948875", "#ac9e86", "#807666", "#bbae96"], "trim": "#a49780", "mortar": "#b2a792", "course": 0.29, "block": 0.7, "portalWidth": 4.1, "spring": 3.5, "parapetBase": 47, "parapetHeight": 2, "bellWidth": 6.8, "bellDepth": 5, "windows": [[0, 9.3, 0.19, 1.05], [0, 13.2, 1.24, 1.92], [0, 19.8, 1.2, 1.91], [0, 24.2, 1.16, 1.81], [0, 28.4, 0.17, 0.95], [0, 35.7, 0.17, 0.91], [0, 42.1, 1.02, 1.49]], "holes": [[-3.85, 45.5], [-2.22, 45.5], [-1.12, 45.5], [0.72, 45.5], [2.48, 45.5], [3.91, 45.5]], "corbels": 10}
let seed=91;const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296),stone=()=>a.stone[Math.floor(rnd()*4)]
const mats=[],colors=[],o=new T.Object3D()
function box(color,x,y,z,w,h,d,rz=0,ry=0){
 o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(0,ry,rz,'YXZ');o.updateMatrix();mats.push(...o.matrix.elements);colors.push(...new T.Color(color).toArray())
}
const W=9.2,D=11.3,R=a.portalWidth/2,H=a.spring,L=a.parapetBase
box(a.mortar,0,-2.5,0,W,5,D)
for(let x of [-1,1])box('#796a56',x*(W/2+R)/2,H/2,0,W/2-R,H,D)
box(a.mortar,0,(L+H+R)/2,0,W,L-H-R,D)
for(let i=0;i<64;i++){
 let y=H+(i+.5)*R/64,r=sqrt(Math.max(0,R**2-(y-H)**2))
 for(let s of [-1,1])box('#74624e',s*(W/2+r)/2,y,0,W/2-r,R/64+.002,D)
}
for(let side of [-1,1]){
 for(let j=0;j<L/a.course;j++){
  let y=(j+.5)*a.course
  for(let x=-W/2;x<W/2;){
   let end=Math.min(W/2,x+a.block*(.58+.85*rnd())),gap=y<H?R:y<H+R?sqrt(R**2-(y-H)**2):0
   for(let [u,v] of [[x,Math.min(end,-gap)],[Math.max(x,gap),end]])if(v-u>.04)box(stone(),(u+v)/2,y,side*(D/2+.026),v-u-.012,a.course-.012,.072+rnd()*.03)
   x=end
  }
  for(let z=-D/2;z<D/2;){let e=Math.min(D/2,z+a.block*(.7+.72*rnd()));box(stone(),side*(W/2+.018),y,(e+z)/2,.07,a.course-.012,e-z-.012);z=e}
 }
 for(let z of [-5.76,-3.2,0,3.2,5.76]){
  for(let k=0;k<25;k++){let u=PI*(k+.5)/25,color=Math.abs(z)>5?stone():'#8b7966';if(side===-1)box(color,2.17*cos(u),H+2.17*sin(u),z,.35,.281,.31,u)}
  box(a.trim,side*2.17,H/2,z,.35,H,.29)
 }
 for(let [x,y,w,h] of a.windows){
  box('#362f2a',x,y,side*5.752,w,h,.075)
  if(w>.5){
   for(let i=0;i<11;i++){let v=PI*(i+.5)/11;box('#615544',x+w*.51*cos(v),y+h/2+w*.51*sin(v),side*5.77,.18,.19,.17,v)}
   for(let j=0;j<10;j++){let t=(j+.5)/10;box('#362f2a',x,y+h/2+t*w*.5,side*5.747,w*sqrt(1-t*t),w/20,.08)}
   box('#c3b493',x,y-h/2,side*5.79,w+.32,.14,.29)
  }
  box('#423930',side*4.68,y,.73,.12,h*.67,.28)
 }
 for(let [x,y] of a.holes)box('#3f392e',x,y,side*5.75,.22,.21,.11)
 for(let k=0;k<a.corbels;k++)for(let j=0;j<5;j++){
  let u=(k+.5)/a.corbels-.5
  box(stone(),u*W,L-1.12+j*.23,side*(D/2+.09+j*.065),.33,.24,.32+.13*j)
  box(stone(),side*(W/2+.09+j*.065),L-1.12+j*.23,u*D,.32+.13*j,.24,.33)
 }
 box(a.trim,0,48,side*6.26,W+1.55,a.parapetHeight,.36);box(a.trim,side*5.18,48,0,.36,a.parapetHeight,D+1.58)
 for(let i=0;i<8;i++)box(stone(),0,47.16+i*.245,side*6.46,W+1.55,.222,.1)
 for(let s of [-1,1])box(stone(),s*(a.bellWidth/2-.64),50,side*2,1.28,5.25,1)
 box('#63503e',side*1.17,51.57,0,3,.58,a.bellDepth,side*-.58)
 box('#7e553e',side*1.8,52.72,0,3.76,.19,a.bellDepth+.4,-side*.1)
}
box(a.trim,0,47,0,W+1.55,.3,D+1.6)
box('#544131',0,51.55,0,.15,1.85,.15)
for(let j=0;j<10;j++){box('#514d37',0,49.48+j*.15,0,1.8-.1*j,.17,1.8-.1*j);box(stone(),3.17,52.05+j*.19,1.9,.78-.07*j,.21,.78-.07*j)}
const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),mats.length/16)
mesh.instanceMatrix.array.set(mats);mesh.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3);scene.add(mesh)
}
