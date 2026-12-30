// Surveyed main span only. Scantlings, paint and bracing are artistic estimates.
// The source points never enter the generated geometry.
export function bridgeStudy(T,coarse=false,plan=null){
 const f=plan;
 if(f.route!=='suspension')throw Error('No supported bridge fit');
 const y=(c,x)=>c[0]*x*x+c[1]*x+c[2],road=x=>y(f.deck,x),arc=x=>y(f.cable,x);
 const half=f.span/2,w=f.width;
 const scene=new T.Group();
 const v=(...p)=>new T.Vector3(...p),ink=new T.Color(),axis=v(1,0,0),pose=new T.Quaternion();
 const mid=v(),ray=v(),scale=v(),matrix=new T.Matrix4();
 const step=f.hangerStep,n=step?Math.round(f.span/step):Math.ceil(f.span/w);
 // One slab plus 4 or 7 beams per side per bay, cables, hangers and two towers.
 const bays=n*((coarse?9:15)+f.rail.length);
 const hangers=step?f.rail.length*Math.ceil(n/(coarse?2:1)):0;
 const towers=2*(1+2*(6*3+1)+3*(1+f.bars.length));
 const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.88,side:T.DoubleSide}),bays+hangers+towers);
 mesh.count=0;
 const paint='#cb4327',lit='#f27948',dark='#82301f',asphalt='#4a555c',iron='#ac3621';
 function beam(a,b,dy,dz,col){
  const length=ray.subVectors(b,a).length();
  if(length<.001)return;
  mid.lerpVectors(a,b,.5);pose.setFromUnitVectors(axis,ray.normalize());
  mesh.setMatrixAt(mesh.count,matrix.compose(mid,pose,scale.set(length,dy,dz)));
  mesh.setColorAt(mesh.count,ink.set(col));
  mesh.count++;
 }
 function block(x,y,z,a,b,d,c){beam(v(x-a/2,y,z),v(x+a/2,y,z),b,d,c)}
 const low=f.measuredWater??0;
 const pitch=f.span/n;
 for(let i=0;i<n;i++){
  const a=-half+i*pitch,b=a+pitch;
  const deck=(s,h=0,z=0)=>v(s,road(s)+h,z);
  beam(deck(a,-.8),deck(b,-.8),1.55,w,asphalt);
  for(const s of [-1,1]){
   const z=s*w*.47;
   for(const h of (s>0&&f.mountEast?[-1.2,-8.2]:[-1.2,-8.2,.7]))beam(deck(a,h,z),deck(b,h,z),h>0?.64:1.1,.86,h>0?lit:paint);
   if(!coarse)beam(deck(a,-1.2,z),deck(b,-8.2,z),.66,.7,dark);
   if(!coarse)beam(deck(a,-8.2,z),deck(b,-1.2,z),.66,.7,paint);
   if(!coarse)beam(deck(a,-8.2,z),deck(a,.8,z),.8,.83,iron);
   beam(deck(a,.05,s*w*.37),deck(b,.05,s*w*.37),.08,.24,'#f1d7a2');
  }
  for(const z of f.rail){
   beam(v(a,arc(a),z),v(b,arc(b),z),1.7,1.7,paint);
   if(step&&(!coarse||!(i%2))){
    const h=(i-Math.floor(n/2))*step+f.hangerPhase;
    if(Math.abs(h)<half-3)beam(v(h,road(h),z),v(h,arc(h),z),.64,.64,iron);
   }
  }
 }
 for(let i=0;i<2;i++){
  const x=(i*2-1)*half,cap=f.top[i],center=(f.rail[0]+f.rail[1])*.5;
  block(x,low+6,center,w*.84,12,w*1.75,'#786f66');
  for(const s of [-1,1]){
   const foot=center+w*.62*s,top=f.rail[s<0?0:1];
   const at=a=>v(x,low+12+(cap-low-12)*a,foot+(top-foot)*a);
   for(let j=0;j<6;j++){
    const t=j/6,thick=w*(.27-t*.113),a=at(t),b=at((j+1)/6);
    beam(a,b,thick*1.25,thick,paint);
    for(const q of [-1,1])beam(a.clone().add(v(q*thick*.62,0,0)),b.clone().add(v(q*thick*.62,0,0)),.58,thick*.77,lit);
   }
   block(x,cap-.6,top,6,1.2,6,lit)
  }
  for(const h of [road(x)-6,...f.bars]){
   const extent=Math.abs(f.rail[1]-f.rail[0])+w*.26*(1-h/cap);
   block(x,h,center,w*.21,w*.18,extent,iron);
   for(const d of [-1,1])block(x,h+d*w*.09,center,w*.24,.68,extent,paint);
  }
 }
 mesh.computeBoundingSphere();
 mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh);scene.name='Fitted suspension bridge · central span';
 return scene;
}
