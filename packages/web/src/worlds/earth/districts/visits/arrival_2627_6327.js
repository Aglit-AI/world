// © OpenStreetMap contributors, ODbL. OpenFreeMap 20261227, z14/2627/6327.
// Telegraph east walk, Channing north walk, crossing 2421883767 and
// public footway 410615368. No ground replacement or private parcel mounts.
import {preserved} from '../handmade.js'
const prefix='telegraph-channing-east/'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const unit=frame.span/4096
  const point=([u,v])=>[(i-frame.ox)*frame.span+u*unit,(j-frame.oz)*frame.span+v*unit]
  const houses=[]
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.id?.startsWith?.(prefix)))return
    houses.push(...cell.houses)
  }
  function mount(id,x,z,draw){
    const k=Math.floor(x/128)+','+Math.floor(z/128)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    data.cells.get(k).sites.push({kind:'monument',id:prefix+id,x,z,draw})
  }
  function walk(id,a,b,width,mode='walk'){
    const [x,z]=point(a),[u,v]=point(b)
    const length=Math.hypot(u-x,v-z),c=(u-x)/length,s=(v-z)/length
    const n=Math.ceil(length/1.56),step=length/n
    mount(id,(x+u)/2,(z+v)/2,(_,ground,{quad})=>{
      function corner(t,d,h){
        const X=x+c*t-s*d,Z=z+s*t+c*d
        return [X,ground(X,Z)+h,Z]
      }
      function slab(l,r,m,p,h,color){
        quad(corner(l,m,h),corner(l,p,h),corner(r,p,h),corner(r,m,h),color)
      }
      const d=width/2
      for(let k=0;k<n;k++){
        const t=k*step
        if(mode==='cross'){
          slab(t+.18*step,t+.58*step,-d,d,.065,'#e9e6d7')
          continue
        }
        slab(t,t+step,-d,d,.04,k%3?'#c5bcae':'#c9c1b6')
        slab(t,t+.022,-d,d,.049,'#928b80')
        if(mode==='walk'){
          slab(t,t+step,d-.22,d,.052,'#ded5c3')
          slab(t,t+step,d-.32,d-.22,.052,'#98674d')
        }
        if(mode==='landing'&&(k===0||k===n-1))
          slab(t,t+.55,-d+.12,d-.12,.058,'#dba843')
      }
    })
  }
  walk('durant',[3527.6,1678.7],[3557,1857],2.75)
  walk('corner',[3557,1857],[3563,1859],2.7,'landing')
  walk('shops',[3563,1859],[3746,1829.7],2.64)
  walk('bowditch',[3746,1829.7],[3949,1797.2],2.64)
  walk('court',[3807,1820],[3804.6,1808],2.15,'spur')
  walk('signal',[3557,1857],[3562,1887],3,'cross')
  walk('south',[3562,1887],[3809,1845.8],2.3,'spur')
  walk('commons',[3809,1845.8],[3814,1869.4],2.35,'landing')
  walk('threshold',[3814,1869.4],[3807,1872.05],2,'spur')
  walk('bowditch-crossing',[3949,1797.2],[3981,1792],2.8,'cross')
  walk('east',[3981,1792],[4050,1781],2.25)
  // Feed the existing clearance, planting and trunk collision pass.
  for(const p of [[3581,1860],[3630,1852],[3717,1838],[3844,1818],[3915,1807]]){
    const [x,z]=point(p),cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
    if(cell&&!cell.trees.some(([u,v])=>Math.hypot(u-x,v-z)<4))cell.trees.push([x,z,'street'])
  }
  // Two short back-and-forth walks away from the curbs and crosswalks.
  // Retire rigs before the streaming disposer traverses shared meshes.
  function student(id,a,b,top){
    const [x,z]=point(a),[u,v]=point(b),distance=Math.hypot(u-x,v-z)
    mount(id,x,z,(_,ground,{parent})=>{
      let retired=false,frameId,person
      function retire(){
        retired=true
        parent.removeEventListener('removed',retire)
        if(frameId!==undefined)cancelAnimationFrame(frameId)
        if(person){person.root.removeFromParent();person.releaseAppearance()}
      }
      parent.addEventListener('removed',retire)
      import('../../../../characters/player.js').then(({buildHumanoid})=>{
        if(retired)return
        person=buildHumanoid({height:1.7,hair:{style:'short',color:'#352d28'},
          outfit:{style:'jacket',top,trim:'#f4c34c',bottom:'#364153',boots:'#342c2a'},
          extras:['backpack']},{npc:true})
        person.setWeaponVisible(false)
        person.setAnim('walk')
        let last=performance.now(),phase=0
        function advance(now){
          if(retired)return
          const dt=Math.min(.07,Math.max(0,(now-last)/1000))
          last=now
          phase=(phase+dt*1.24/distance)%2
          const t=1-Math.abs(1-phase),X=x+t*(u-x),Z=z+t*(v-z)
          person.root.position.set(X,ground(X,Z)+.045,Z)
          person.root.rotation.y=Math.atan2(u-x,v-z)+(phase>=1?Math.PI:0)
          person.update(dt,.44)
          frameId=requestAnimationFrame(advance)
        }
        advance(last)
        parent.add(person.root)
      }).catch(error=>{retire();console.warn('Channing walk',error)})
    })
  }
  student('southbound',[3531,1699],[3536,1730],'#2a476b')
  student('eastbound',[3859,1811.6],[3901,1804.9],'#813d38')
  // Only add joinery to an exact streamed wall. The host retains all
  // building collision, entrance motion, roof heights and map identity.
  function shop(id,a,b,tint,bays){
    const [x,z]=point(a),[u,v]=point(b)
    const L=Math.hypot(u-x,v-z),c=(u-x)/L,s=(v-z)/L,yaw=-Math.atan2(s,c)
    const matches=h=>!preserved(h)&&!h.authored&&!h.model&&!h.campusArt&&!h.draw&&
      !h.claimed&&!h.owner&&!h.reserved&&!h.plan&&!h.hidden&&!h.part&&!h.doors?.length&&
      !h.mappedEntry&&!h.styleInfo?.spec&&!h.fittings?.length&&h.height>=4&&
      h.rim?.[0]?.some(([X,Z],k,r)=>{
        const [U,V]=r[(k+1)%r.length]
        return Math.hypot(X-x,Z-z)<.02&&Math.hypot(U-u,V-v)<.02
      })
    const found=houses.filter(matches)
    if(found.length!==1)return
    const h=found[0]
    mount(id,(x+u)/2,(z+v)/2,(_,ground,{box})=>{
      if(!matches(h))return
      const y=ground(h.x,h.z),bay=(L-.6)/bays
      function piece(t,r,out,w,dy,d,color){
        box(x+c*t+s*out,y+r,z+s*t-c*out,w,dy,d,yaw,color)
      }
      piece(L/2,h.height-.1,.09,L,.21,.27,'#e2cfac')
      for(let k=0;k<bays;k++){
        const t=.3+bay*(k+.5),entry=k===Math.floor(bays/2)
        const bronze='#354345'
        for(const side of [-1,1]){
          piece(t+side*(bay/2-.08),1.63,.16,.14,3.26,.32,'#bda288')
          piece(t+side*bay*.235,entry?1.34:1.58,.048,bay*.46,entry?2.54:2.04,.064,k%2?'#486271':'#526f76')
        }
        piece(t,1.38,.1,.055,2.58,.12,bronze)
        if(entry)piece(t+.14,1.05,.175,.035,.54,.055,'#d7ad63')
        else piece(t,.31,.13,bay-.15,.55,.26,bronze)
        piece(t,2.72,.16,bay,.19,.35,bronze)
        piece(t,3.1,.43,bay,.15,.9,tint)
        piece(t,2.98,.85,bay,.19,.07,k%2?tint:'#eee0bf')
      }
    })
  }
  shop('37061276',[3543,1742],[3533,1685],'#aa4735',7)
  shop('37061291',[3549,1769],[3543,1742],'#276664',4)
  shop('431330565',[3696,1821],[3663,1826],'#524b65',4)
}
