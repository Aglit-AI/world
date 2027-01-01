import assert from 'node:assert/strict'
for(const street of [902,906,910]){
 const names=[],stairs=[]
 for(let i=1;i<=(street===910?1:2);i++){
  const {rooms,features,doors,width,depth,totals,planOnly}= (await import('./d'+street+'L'+i+'.js')).default
  assert(planOnly)
  const eps=1e-6
  let area=0
  for(const [j,a] of rooms.entries()){
   names.push(a.name)
   assert(a.w>0&&a.d>0&&a.x>=-width/2-eps&&a.x+a.w<=width/2+eps&&a.z>=0&&a.z+a.d<=depth+eps)
   area+=a.w*a.d
   for(const b of rooms.slice(j+1))assert(Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)<eps||Math.min(a.z+a.d,b.z+b.d)-Math.max(a.z,b.z)<eps)
  }
  assert(Math.abs(area-width*depth)<eps)
  const seen=new Set([rooms[0]])
  for(const [x,z,w,d] of doors){
   const adjacent=rooms.filter(a=>x-w/2>=a.x-eps&&x+w/2<=a.x+a.w+eps&&z-d/2>=a.z-eps&&z+d/2<=a.z+a.d+eps)
   assert.equal(adjacent.length,z===0||x===width/2?1:2)
   assert(adjacent.some(a=>seen.has(a)))
   adjacent.forEach(a=>seen.add(a))
  }
  assert.equal(seen.size,rooms.length)
  for(const f of features){
   assert(f.tile.every(Number.isFinite))
   if(f.kind==='stairs')stairs.push(f.tile)
  }
  console.log(street,i,area.toFixed(2),'m2',rooms.length,'connected spaces')
  if(i===totals.stories){
   assert.equal(names.filter(n=>n==='Bedroom').length,totals.beds)
   assert.equal(names.filter(n=>n==='Bath').length,totals.baths)
   if(i===2)assert.deepEqual(stairs[0],stairs[1])
  }
 }
}
console.log('PASS inferred plan geometry only')
