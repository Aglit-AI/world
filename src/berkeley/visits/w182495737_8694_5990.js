// San Jacopo al Tempio, OSM w182495737. Monastero di San Girolamo, virtual tour 4, plates 1–9.
// Travertine base, ten-lobed rose, four south lights. Service partitions inferred.
import {mount} from '../tuscanVisit.js'
const c=.19,s=Math.sqrt(1-c*c)
const site={id:'w182495737',name:'San Jacopo al Tempio',origin:[43.4678131,11.04293975,c,s],
 shift:[220.28,-305.51],height:10.37,anchors:[[235.26,-311.99],[236.56,-305.05],[220.96,-302.02],[219.23,-311.12],[227.89,-312.85],[228.33,-310.25]],
 source:'https://www.monasterosangirolamo.it/inc/visite/4/index.html'}
const areas=[[-3.54,-3,7.08,3],[-3.54,-10,7.08,7],[-3.54,-13.5,7.08,3.5],[-3.54,-15.9,7.08,2.4],[-5.7,-5,2.16,5],[-5.7,-8.8,2.16,3.8]]
const names=["Portale dei Templari","Navata","Presbiterio","Coro","Guardaroba","Sagrestia"]
const walls=[[-2.23,-.19,2.62,.38],[2.23,-.19,2.62,.38],[3.38,-7.95,.32,15.9],
 [0,-15.74,7.08,.32],[-3.4,-3.23,.28,6.46],[-3.4,-11.93,.28,7.94],
 [-4.57,-.2,2.16,.4],[-5.57,-4.4,.26,8.8],[-4.57,-8.68,2.16,.24]]
const fittings=[[0,-12.49,2.32,1.1,1.09],[-4.52,-1.14,1.45,.71,1.97],[0,-15,2.47,.62,1.36]]
function layout({room,entry,block}){
  entry(0,0,1.84)
  areas.forEach(([x,z,w,d],i)=>room(names[i],x+w/2,z+d/2,w,d))
  for(const w of [...walls,...fittings])block(...w)
  for(let j=0;j<5;j++)for(const d of [-1,1])block(d*1.83,-3.51-j*1.35,1.65,.47,.99)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5990)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)
    if(h.rim?.length===1&&h.rim[0].length===6)houses.add(h)
  let grade,terrain
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,grade,terrain))
  for(const h of houses){
    const art=h.campusArt
    if(art?.id!==site.id||art.aprons)continue
    art.aprons=true
    const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+site.shift[0],Z=b+site.shift[1]
    const at=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
    const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
    const walk=art.walkAt,interior=art.interior
    let floor
    art.walkAt=(u,v)=>{
      const y=grade?.(...local(u,v))
      return y==null?walk(u,v):floor+y
    }
    art.interior=(host,kit)=>{
      const {ground,solid,store,offset}=kit
      floor=ground(...at(0,0))+.26
      interior(host,{...kit,ground:()=>floor-.05})
      terrain=(x,z)=>ground(...at(x,z))-floor
      grade=(x,z)=>{
        if(z>=-.001&&z<=2.801&&Math.abs(x)<2.07)
          return (ground(...at(x,2.8))+.04-floor)*z/2.8
      }
      if(!offset||!store)return
      for(let j=0;j<14;j++)for(let k=-3;k<=3;k++){
        const x=k*.59,z=.1+j*.2
        const [u,v]=at(x,z),y=offset.y+floor+grade(x,z)
        store.add(solid(offset.x+u,offset.z+v,.295,.1,-Math.atan2(s,c),
          y-.27,y+.084,'smooth',{stair:true,noGrip:true,sampleTop:(m,n)=>{
            const h=grade(...local(m-offset.x,n-offset.z))
            return h==null?y:offset.y+floor+h
          }}))
      }
    }
  }
}
function draw(T,root,grade,terrain){

  let seed=957
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const brick=[0xb57854,0xb57c56,0xad7351,0xa7664a,0xc98966],lime=[0xb8aa98,0xbab1a5,0xa89c8e,0xc9baaa]
  const glass=new T.MeshBasicMaterial({color:0x769bad,side:T.DoubleSide,transparent:true,opacity:.25,depthWrite:false,forceSinglePass:true})
  function pane(id,x,y,z,g){
    const m=new T.Mesh(g,glass)
    m.position.set(x,y,z);m.name='jacopo-'+id;m.userData.glass=true;root.add(m)
  }
  for(let j=0;j<14;j++)for(let i=-3;i<=3;i++){
    const x=i*.59,z=.1+j*.2
    box(x,(grade?.(x,z)||0)-.12,z,.59,.24,.2,pick(tile))
  }
  for(let j=0;j<60;j++){
    const y=-1+j*.19
    for(let x=-3.54;x<3.54;){
      const w=Math.min(3.54-x,.27+rnd()*.34),u=x+w/2
      if(y<9.79-.31*Math.abs(u)){
        let gap=y<3.22?.92:0
        if(Math.abs(y-7.12)<.69)gap=Math.sqrt(.69**2-(y-7.12)**2)
        const b=y<4.93?lime:brick
        if(Math.abs(u)>gap){
          const l=u>0?Math.max(gap,x):x,r=u<0?Math.min(-gap,x+w):x+w
          box((l+r)/2,y,-.169,r-l+.004,.19,.36+rnd()*.046,pick(b))
        }
      }
      x+=w
    }
  }
  for(const d of [-1,1]){
    box(d*.99,1.56,.015,.16,3.12,.38,stone)
    box(d*.93,1.52,-.78,.145,3.04,1.28,wood)
    for(let i=0;i<5;i++)box(d*.844,1.49,-.28-i*.24,.045,2.72,.21,0x805032)
    box(d*1.81,9.34,-7.92,3.98,.24,16.52,pick(tile),-d*.305)
    for(let i=0;i<14;i++){
      const x=d*(.14+.265*i)
      box(x,9.997-Math.abs(x)*.315,-7.94,.13,.15,16.55,pick(tile))
      box(x,9.54-Math.abs(x)*.315,.081,.15,.22,.28,pick(lime))
    }
    for(let i=0;i<5;i++){
      const z=-3.51-i*1.35
      box(d*1.83,.5,z,1.65,.1,.46,wood)
      box(d*1.83,.74,z+.21,1.65,.56,.08,wood)
      for(const t of [-1,1])box(d*1.83+t*.65,.23,z,.1,.41,.39,wood)
    }
  }
  box(0,3.25,.02,2.36,.44,.51,stone)
  box(0,3.25,.29,.096,.32,.064,cream);box(0,3.25,.29,.28,.083,.064,cream)
  arch(0,3.51,.15,.84,.49)
  for(let j=-10;j<=10;j++){
    const h=Math.sqrt(.87**2-(.083*j)**2)
    box(j*.083,3.48+h/2,.118,.086,h,.17,0xe3d6c6)
  }
  function ring(x,y,z,r,t,n,palette){
    for(let j=0;j<n;j++){
      const a=j*Math.PI*2/n
      box(x+r*Math.cos(a),y+r*Math.sin(a),z,t,6.32*r/n,.16,pick(palette),a)
    }
  }
  pane('rose',0,7.12,-.1,new T.CircleGeometry(.76,48))
  for(const [i,r] of [.14,.61,.73,.96,1.18].entries())ring(0,7.12,.195-i*.022,r,[.085,.11,.12,.29,.1][i],i?48:12,i%2?lime:brick)
  for(let j=0;j<10;j++){
    const a=j*Math.PI/5
    box(.373*Math.cos(a),7.12+.373*Math.sin(a),.173,.49,.065,.12,cream,a)
    const b=a+Math.PI/10
    for(let n=-3;n<=3;n++){
      const m=b+n*.46
      box(.454*Math.cos(b)+.134*Math.cos(m),7.12+.454*Math.sin(b)+.134*Math.sin(m),.166,.046,.069,.096,stone,m)
    }
  }
  for(const [x,z,w,d] of walls.slice(4))box(x,3.83,z,w,9.92,d,stone)
  box(-4.56,7.45,-4.4,2.51,.23,9,pick(tile))
  for(let i=0;i<4;i++){
    const z=-1.99-i*3.975
    for(const d of [-1,1]){
      box(3.38,3.89,z+d*1.11,.32,9.83,1.76,pick(lime))
      box(3.39,5.7,z+d*.235,.41,2.07,.097,cream)
    }
    box(3.38,1.74,z,.32,5.86,.49,stone)
    box(3.38,7.74,z,.33,2.16,.49,pick(brick))
    pane('south-'+i,3.38,5.68,z,new T.BoxGeometry(.02,2.06,.46))
    for(let j=0;j<21;j++){
      const y=3.39+j*.257
      for(const d of [-1,1])box(3.56,y,z+d*1.145,.076,.253,1.69,pick(brick))
      if(y<4.6||y>6.8)box(3.56,y,z,.076,.255,.61,pick(brick))
    }
    arch(0,5.11,z,3.09,.32)
    for(const d of [-1,1])box(d*3.17,2.56,z,.34,5.12,.38,stone)
  }
  box(0,1.94,-15.74,7.08,5.87,.32,stone)
  for(const d of [-1,1])box(d*1.93,6.9,-15.74,3.22,4.16,.32,pick(brick))
  box(0,5.82,-15.73,.65,1.97,.32,pick(brick));box(0,8.48,-15.73,.65,2.1,.32,pick(brick))
  pane('east',0,7.12,-15.74,new T.CircleGeometry(.39,24))
  ring(0,7.12,-15.93,.43,.23,24,lime)
  for(let j=0;j<7;j++)box(0,8.83+j*.14,-15.74,7-j*.97,.15,.33,pick(brick))
  for(const d of [-1,1]){
    box(d*.52,10.39,-.56,.29,1.32,.36,pick(brick))
    box(d*.33,11.13,-.56,.92,.17,.66,wood,-d*.31)
  }
  arch(0,10.53,-.56,.38,.24)
  box(0,10.41,-.56,.31,.42,.29,0x61462b);box(0,10.21,-.56,.48,.1,.4,0x493a25)
  for(const [x,z,w,d,h] of fittings)box(x,h/2,z,w,h,d,x?wood:stone)
  for(const [l,t,w,d] of areas){
    const n=Math.ceil(w/.43),m=Math.ceil(d/.31)
    box(l+w/2,-.14,t+d/2,w,.231,d,stone)
    for(let i=0;i<n;i++)for(let j=0;j<m;j++)
      box(l+(i+.5)*w/n,-.038,t+(j+.5)*d/m,w/n-.011,.076,d/m-.011,pick(tile))
  }
  box(0,3.27,-15.54,4.5,4.97,.12,cream)
  for(const j of [-1,0,1]){
    const x=j*1.37
    box(x,3.21,-15.45,1.24,4.63,.086,0x495877)
    arch(x,4.71,-15.34,.55,.088)
    box(x,2.91,-15.36,1,2.5,.062,[0xa25640,0x395477,0x96653a][j+1])
    ring(x,4.34,-15.27,.371,.13,19,[0xd3ad55])
    box(x,4.3,-15.14,.39,.52,.08,0xd29467)
    for(let k=-2;k<=2;k++)box(x+k*.16,2.62,-15.26,.052,1.62,.03,0xd99853,k*.074)
  }
  box(.26,3.49,-15.18,.28,.57,.16,cream,.4)
  box(.31,3.85,-15.11,.25,.24,.16,0xd89561)
  for(const [x,z] of [[3.09,2.78],[4.68,-5.31],[4.58,-12.17]]){
    const y=terrain?.(x,z)??0
    box(x,y+.84,z,.23,2.68,.23,wood,.12)
    for(let k=0;k<3;k++)box(x+.27*Math.cos(k*2.1),y+1.85,z+.27*Math.sin(k*2.1),.116,1.24,.116,wood,.51,k*2.1)
    for(let i=0;i<96;i++){
      const a=i*2.4,r=rnd()*1.54
      box(x+Math.cos(a)*r,y+2.23+rnd()*1.78-r*.27,z+Math.sin(a)*r,.46,.41,.47,pick([0x62704b,0x647451,0x869368]),a)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
