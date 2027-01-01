// EFTO-4258. L1 only. Local metres east and north from the first OSM vertex.
// https://www.gordoncommercial.com/wp-content/uploads/cc_resize/2519DurantAve_SpaceD_FloorplanWeb-scaled-800x0.jpg
// Leasing plan rotated with Durant at the bottom. Suite limits adjusted to
// existing doors. Fixtures, staff zones and all Bancroft uses are inferred.
const plaster='#f0dfbe',wood='#864832',tile='#27766c',brass='#d5a454'
function level(bank){
  const parts=[],labels=[],rooms=[]
  function box(x,n,w,d,y,height,color,solid=false){
    parts.push({x,n,w,d,y,height,color,solid})
  }
  function wall(x,n,w,d){
    box(x,n,w,d,0,3.18,plaster,true)
    box(x,n,w+.025,d+.025,0,.19,tile)
    box(x,n,w+.025,d+.025,2.89,.1,wood)
  }
  const across=(a,b,n)=>wall((a+b)/2,n,b-a,.13)
  const along=(x,a,b)=>wall(x,(a+b)/2,.13,b-a)
  function label(name,x,n,face=1){
    labels.push({name,x,n,face})
    box(x,n,2.55,.07,1.81,.44,tile)
  }
  function desk(x,n,w){
    box(x,n,w,.78,0,.94,wood,true)
    box(x,n,w+.08,.85,.94,.08,brass)
    box(x,n,w-.2,.8,.26,.42,tile)
  }
  function table(x,n){
    box(x,n,.23,.23,0,.72,wood,true)
    box(x,n,1.18,.75,.72,.08,'#bb7543',true)
    for(const s of [-1,1]){
      box(x,n+s*.68,.45,.42,0,.45,wood,true)
      box(x,n+s*.68,.46,.43,.45,.07,'#bf5037')
    }
  }
  function wc(x,n){
    box(x,n,.52,.69,0,.44,'#faf8ed',true)
    box(x,n+.23,.53,.2,.44,.4,'#e3eded')
    box(x+.74,n,.56,.42,.74,.12,'#d5e6e2',true)
  }
  if(bank){
    // Front door opens at x~17. Route through central aisle to rear corridor.
    for(const x of [5,11,24,30])for(const n of [-9,-16,-23]){
      desk(x,n,4.6)
      for(let j=0;j<4;j++)box(x-1.5+j,n,.78,.53,1.02,.25,j%2?tile:wood)
    }
    for(const [a,b] of [[.25,15],[20,36.45]])across(a,b,-27)
    for(const [a,b] of [[.25,6],[8,17],[19,28],[30,36.45]])across(a,b,-31)
    along(12,-39.1,-31);along(24,-39.1,-31)
    label('L1 · Retail (inferred)',10,-26.88)
    label('Aisle · Exit north (inferred)',12,-27.13,-1)
    for(const [x,name] of [[4,'Staff'],[15,'Stock'],[26,'WC']]){
      label(name+' (inferred)',x,-30.88)
      rooms.push([name,x,-34])
    }
    desk(6,-37,6);desk(18,-37,7);wc(29,-37)
    rooms.push(['Sales',17,-12],['Hall',17,-29])
  }else{
    // West wing, rear pair and east wing. Breaks in the partitions connect
    // tenants whose historic doors differ from the current courtyard shell.
    for(const n of [8.65,14.4,20.1,25.1])across(.24,11,n)
    across(.24,8,28.5) // Keep the rear court doorway clear at x=12.
    along(13.1,28.5,32);along(13.1,34,39.72)
    across(15.24,26.55,28.5)
    for(const n of [9.6,16.6,22.7])across(15.25,26.55,n)
    across(20,26.55,4.7);across(15.3,18.3,4.7)
    for(const [name,x,n] of [
      ['Trattoria',5,4.3],['Boba',5,11.5],['Gyro',5,17.2],
      ['Suite D',5,22.6],['Service',5,26.7],['Thai Basil',6,34],
      ['Korean BBQ',20,34],['Cafe',22,2.5],['Donuts',22,7.2],
      ['Dining',22,13],['Sushi',22,19.5],['Punjabi',19,26.6]]){
      rooms.push([name,x,n])
      desk(x,n+1,3.4)
      label(name+' · est.',x,n+1)
      if(n>3&&name!=='Service'&&name!=='Punjabi')table(x-1.1,n-1.1)
    }
    // East hallway and two restrooms. Service access from the rear wing.
    along(23.6,22.7,23.1);along(23.6,24.95,25.65);along(23.6,27.65,28.5)
    across(23.6,26.55,25.36)
    wc(25,24.5);wc(25,27.4)
    label('WC · Hall (est.)',21.9,28.37,-1)
    rooms.push(['WC 1',24.5,24],['WC 2',24.5,26.6],['Hall',22,24])
    for(const n of [11.9,14.8,17.7,20.6,23.5]){
      box(13.13,n,.65,2.42,.72,.09,wood,true)
      box(13.13,n,.23,2,0,.72,tile,true)
    }
    label('L1 · Court exit south',17,28.63)
  }
  return {parts,labels,rooms}
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const id of [37061262,41746152]){
    const found=[]
    for(const cell of data.cells.values())for(const h of cell.houses)
      if(h.campusArt?.id==='southside/durant-court/'+id)found.push([cell,h])
    if(found.length!==1)continue
    const [cell,h]=found[0],bank=id===41746152
    if(h.interiorLevel||h.plan||h.levels!==1||!h.reconstruction)continue
    const [x,z]=frame.position(37.867+(bank?17119:10299)/1e7,-122.259+(bank?4735:8127)/1e7)
    const [x1,z1]=frame.position(37.867+(bank?17653:10461)/1e7,-122.259+(bank?8852:9381)/1e7)
    const len=Math.hypot(x1-x,z1-z),c=(x1-x)/len,s=(z-z1)/len
    const at=(u,n)=>[x+c*u-s*n,z-s*u-c*n]
    const {parts,labels,rooms}=level(bank),solid=parts.filter(p=>p.solid)
    const blockedAt=(a,b)=>{
      if(h.campusArt.blockedAt(a,b))return true
      const u=(a-x)*c-(b-z)*s,n=-(a-x)*s-(b-z)*c
      return solid.some(p=>Math.abs(u-p.x)<=p.w/2&&Math.abs(n-p.n)<=p.d/2)
    }
    function reconstruction(b,kit){
      h.reconstruction(b,kit)
      for(const p of parts){
        const [a,d]=at(p.x,p.n)
        kit.box(a,b.base+p.y+p.height/2,d,p.w,p.height,p.d,-Math.atan2(s,c),p.color)
      }
      if(kit.signs)for(const l of labels){
        const [a,d]=at(l.x,l.n)
        kit.signs.push({name:l.name,engraved:true,theme:{tint:tile},plaque:b.base+2.03,
          projection:.05,letterHeight:.115,front:{a,c:d,nx:-s*l.face,nz:-c*l.face,l:2.5}})
      }
    }
    const interiorLevel={level:1,inferred:true,rooms:rooms.map(([name,u,n])=>({name,position:at(u,n)}))}
    cell.houses=cell.houses.with(cell.houses.indexOf(h),{...h,interiorLevel,reconstruction,
      campusArt:{...h.campusArt,blockedAt}})
  }
}
