// © OpenStreetMap contributors w815455437, w841745682. Ancient west gate and present visitor entrance.
// UChicago Encyclopaedia Romana, Gate of Athena Archegetis. Profiles observed, dimensions and office rooms inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
const sites=[{"id":"w815455437","name":"Gate of Athena Archegetis","height":10.33,"c":-0.257,"s":0.9664114030784198,"shift":[-4.58,-2.14],"anchors":[[1.91,3.7],[-1.86,2.76],[-2.33,4.17],[-6.09,3.23],[-3.27,-7.6],[0.97,-6.19],[0.03,-3.36],[4.73,-1.95],[4.26,-1.01],[-2.8,-3.36],[-3.27,-0.07],[3.79,0.88],[2.85,4.17]],"rooms":[[-5.46,-1.71,10.92,1.71,"Doric portico"],[-5.46,-4.17,3.58,2.46,"North anta"],[1.88,-4.17,3.58,2.46,"South anta"],[-1.88,-8.76,3.76,7.05,"Market passage"]],"source":"https://penelope.uchicago.edu/encyclopaedia_romana/greece/architecture/gate.html"},{"id":"w841745682","name":"Roman Agora Ticket Office","height":3.86,"c":0.9595560383305777,"s":0.281517689148172,"shift":[2.145,-20.545],"anchors":[[6.15,-19.37],[-1.86,-21.72],[0.5,-29.25],[8.5,-26.9]],"rooms":[[-4.1,-2.15,8.2,2.15,"Visitor hall"],[-4.1,-4.78,4.1,2.63,"Ticket counter"],[0,-4.78,4.1,2.63,"Site orientation"],[-4.1,-7.76,4.1,2.98,"Staff office"],[0,-7.76,4.1,2.98,"Supply room"]],"source":"https://www.odap.gr/wp-content/uploads/demo_products/012_Romaiki_Agora_Athens_ENG.pdf"}]
const {sin,cos,PI}=Math,sides=[-1,1]
const blocks=[[],[]]
for(const x of [-4.84,-1.92,1.92,4.84])blocks[0].push([x,-.64,1.05,1.05,6.26])
for(const q of sides){
  blocks[0].push([q*4.97,-2.54,.91,3.21,6.24],[q*1.95,-4.81,.53,6.71,1.09])
  blocks[1].push([q*4,-3.88,.2,7.76,3.44],[q*2.67,-.1,2.86,.2,3.44],
    [q*3.43,-4.78,1.34,.14,3.44],[q*.59,-4.78,1.18,.14,3.44],[q*2.87,-3.05,1.78,.64,1.03],
    [q*2,-7.17,2.87,.61,.92])
}
blocks[1].push([0,-7.66,8.2,.2,3.44],[0,-6.28,.14,3,3.44])
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  // Two tiny tile polygons sit within the surveyed front colonnade. Its drums
  // above and collision below are already fitted by the parent gate.
  for(const [j,anchors] of [
    [[-4.21,-5.71],[-3.27,-4.77],[-4.21,-4.3],[-4.68,-4.77]],
    [[-4.68,-2.89],[-4.21,-2.42],[-4.68,-1.95],[-5.62,-2.42]]
  ].entries()){
    const id='w815455437-inset-'+j,hosts=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===4)hosts.add(h)
    mount({cells:new Map([[0,{houses:hosts}]])},frame,{...sites[0],id,anchors,origin:[37.9745144,23.7255761,sites[0].c,sites[0].s]},({entry})=>entry(0,0,2.73),()=>{})
    for(const h of hosts)if(h.campusArt?.id===id){
      h.campusArt.interior=()=>{}
      h.campusArt.mapAt=()=>undefined
      h.campusArt.walkAt=()=>undefined
    }
  }
  for(const [k,spec] of sites.entries()){
    const {c,s,shift:[dx,dz],anchors,rooms}=spec,site={...spec,origin:[37.9745144,23.7255761,c,s]}
    const hosts=new Set()
    for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===anchors.length)hosts.add(h)
    const env={}
    mount({cells:new Map([[0,{houses:hosts}]])},frame,site,({entry,room,block})=>{
      entry(0,0,k?2.48:2.73)
      if(!k){entry(0,-8.76,2.88,true);for(const q of sides)entry(q*3.34,0,1.72)}
      for(const [x,z,w,d,n] of rooms)room(n,x+w/2,z+d/2,w,d)
      for(const b of blocks[k])block(...b)
    },(T,root)=>draw(T,root,k,env))
    for(const h of hosts){
      const a=h.campusArt
      if(a?.id!==spec.id||a.romanEntry)continue
      a.romanEntry=true
      const [x,z]=frame.position(...site.origin.slice(0,2)),{interior,drawElevation}=a
      let ground
      a.interior=(host,kit)=>{ground=kit.ground;env.at=(u,v)=>ground(x+u,z+v)-ground(x+dx,z+dz);interior(host,kit)}
      a.drawElevation=(host,kit)=>{
        if(kit.i===0){
          const release=bindVisitSlab(ground,kit.parent,[x+dx,z+dz,c,-s],k?[[-4.1,4.1,0,7.76]]:[[-5.46,5.46,0,4.17],[-1.88,1.88,4.17,8.76]])
          kit.parent.addEventListener('removed',function end(){release?.();this.removeEventListener('removed',end)})
        }
        return drawElevation(host,kit)
      }
    }
  }
}
function draw(T,root,k,env){
  const p=new T.Object3D(),parts=[],cream=0xf2dfbb,stone=0xc6b093,wood=0x67462f,ink=0x393537,gold=0xb28247,blue=0x365960
  let seed=177
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  const marble=()=>[0xd4c6ab,0xe3d6c2,0xbeb4a1,0xd6c3a1,0xf1e5cc][Math.floor(rnd()*5)]
  for(const [x,z,w,d] of sites[k].rooms){
    box(x+w/2,-.147,z+d/2,w,.27,d,stone)
    const m=Math.ceil(d/(k?.54:.82))
    for(let j=0;j<m;j++){
      const n=Math.ceil(w/(k?.54:1.14))+(k?0:j%2)
      for(let i=0;i<n;i++)box(x+w*(i+.5)/n,-.027,z+(j+.5)*d/m,w/n-.009,.062,d/m-.01,k?(j%3?0xbbad99:stone):marble())
    }
  }
  if(!k){
    // Fit separate worn paving stones to the ground en route to the visitor entrance.
    const {c,s,shift:[X,Z]}=sites[0]
    function path(u,v,a,b){
      const n=Math.ceil(Math.hypot(a-u,b-v)/.62)
      for(let j=0;j<n;j++)for(let i=-1;i<=1;i++){
        const t=(j+.5)/n,angle=Math.atan2(b-v,a-u)
        const x=u+t*(a-u)-i*.49*sin(angle),z=v+t*(b-v)+i*.49*cos(angle)
        box(c*(x-X)+s*(z-Z),env.at(x,z)-.0295,c*(z-Z)-s*(x-X),.572,.083,.462,marble(),0,Math.atan2(s,c)-angle+.06*rnd())
      }
    }
    path(1.78,-19.16,-6.84,-13.14)
    path(-6.84,-13.14,-8.35,-3.19)
    path(-8.35,-3.19,-4.94,-2.22)
    for(const [x,z] of [[-10.44,-8.6],[-1.26,-15.18]]){
      const u=c*(x-X)+s*(z-Z),v=c*(z-Z)-s*(x-X),y=env.at(x,z)
      box(u,y+1.37,v,.32,2.97,.28,wood,.12)
      for(let j=0;j<55;j++)box(u+rnd()*2.72-1.36,y+2.28+rnd()*1.68,v+rnd()*2.42-1.21,.79,.78,.68,j%2?0x7b884d:0x586337,rnd(),j)
    }
    // Tapered fluting in stacked drums. Recessed channels between the arrises.
    function ring(x,y,r,h,col,flute=false){
      for(let i=0;i<20;i++){
        const a=i*PI/10
        for(const q of flute?sides:[0]){
          const b=a+q*.074
          box(x+r*cos(b),y,-.64+r*sin(b),.061,h,r*(flute?.173:.329),col,0,-b+q*.21)
        }
      }
    }
    for(const x of [-4.84,-1.92,1.92,4.84]){
      for(let j=0;j<8;j++)ring(x,.356+j*.706,.545-j*.012,.703,marble(),true)
      for(let j=0;j<8;j++)ring(x,5.662+j*.047,.452+.027*j,.053,j<3?stone:cream)
      box(x,6.146,-.64,1.46,.264,1.46,marble())
      for(let i=0;i<29;i++){
        const a=rnd()*PI*2,r=.55-i*.002
        box(x+r*cos(a),rnd()*3,-.64+r*sin(a),.043,.05+rnd()*.146,.04,stone,.32)
      }
    }
    for(const q of sides){
      for(let j=0;j<10;j++)for(let i=0;i<3;i++)
        box(q*4.96,.316+j*.626,-1.7-i*.97,.94,.621,.966,marble())
      for(let j=0;j<3;j++)for(let i=0;i<7;i++)
        box(q*1.95,.17+j*.346,-1.95-i*.965,.54,.342,.95,marble())
      box(q*4.93,6.42,-2.54,1.23,.38,3.38,stone)
      box(q*4.93,7.09,-2.54,1.11,.96,3.38,cream)
      box(q*4.93,7.65,-2.54,1.39,.18,3.38,marble())
    }
    for(let j=0;j<2;j++)for(let i=0;i<6;i++)
      box(-4.8+1.92*i,6.58+j*.64,-.64,1.912,.627,1.31,marble())
    for(let i=-6;i<=6;i++){
      const x=i*.88
      box(x,7.34,.036,.33,.49,.12,stone)
      for(const q of sides)box(x+q*.072,7.34,.102,.026,.46,.019,0x928777)
      for(let j=-2;j<=2;j++)box(x+j*.064,7.045,.094,.042,.086,.046,cream)
    }
    for(const y of [6.94,7.65,7.84])box(0,y,-.64,11.96,.144,1.79,cream)
    for(let j=0;j<4;j++){
      const n=13-j*3
      for(let i=0;i<n;i++)box((i-(n-1)/2)*.807,8.108+j*.386,-.64,.794,.376,1.26,marble())
    }
    for(const q of sides)for(let i=0;i<8;i++)
      box(q*(.39+i*.755),9.68-i*.251,-.64,.802,.228,1.81,marble(),-q*.321)
    box(0,9.99,-.64,.91,.46,1.35,stone)
    for(const q of sides)for(let i=0;i<35;i++)
      box(q*(3.55+rnd()*1.4),.07+rnd()*.12,-4.45-rnd()*3.75,.238,.23,.17,i%3?0x868147:stone,rnd(),i)
  }else{
    const glass=new T.MeshStandardMaterial({color:0x91bbc2,roughness:.16,transparent:true,opacity:.27,depthWrite:false,side:T.DoubleSide})
    for(const [x,z,w,d,h] of blocks[1]){
      if(z!==-.1){box(x,h/2,z,w,h,d,h>2?0xd6c6ac:wood);continue}
      // Retain full fixed-pane contacts, cutting the visual wall only.
      const center=Math.sign(x)*2.73
      box(x,.52,z,w,1.04,d,0xd6c6ac)
      box(x,3.06,z,w,.76,d,0xd6c6ac)
      for(const [a,b] of [[x-w/2,center-1.05],[center+1.05,x+w/2]])
        box((a+b)/2,1.86,z,b-a,1.64,d,0xd6c6ac)
      for(let j=0;j<4;j++){
        const pane=new T.Mesh(new T.PlaneGeometry(.525,1.64),glass)
        pane.name='w841745682-'+(x<0?'left':'right')+'-'+j
        pane.position.set(center+(j-1.5)*.525,1.86,-.04)
        root.add(pane)
      }
    }
    box(0,3.41,-3.63,8.7,.21,8.64,cream)
    box(0,3.62,-3.63,8.91,.24,8.79,0x6e7268)
    box(0,2.97,-.1,2.51,.89,.2,cream)
    box(0,3.01,.044,3.13,.58,.106,blue)
    for(const q of sides){
      const x=q*2.73
      for(let j=-2;j<=2;j++)box(x+.525*j,1.88,-.015,.04,1.72,.246,cream)
      for(const y of [1.04,2.68])box(x,y,.08,2.26,.076,.17,stone)
      box(x,1.11,-3.05,1.94,.12,.71,cream)
      box(x,1.42,-3.14,.61,.46,.1,ink)
      for(let j=0;j<8;j++)box(x+.62,1.19+j*.022,-2.9,.28,.019,.36,j%2?blue:cream)
      for(let j=0;j<9;j++)box(q*2.01+j*.121,1.09,-7.19,.11,.32,.37,j%3?blue:gold)
      box(q*2.23,.28,.61,.54,.57,.55,stone)
      for(let j=0;j<32;j++)box(q*2.23+rnd()*.46-.23,.71+rnd()*.54,.61+rnd()*.49-.245,.088,.49,.153,j%3?0x617235:0x78844c,rnd()-.52,j)
    }
    if(typeof document!=='undefined'){
      const cv=document.createElement('canvas');cv.width=768;cv.height=128
      const ctx=cv.getContext('2d');ctx.fillStyle='#365960';ctx.fillRect(0,0,768,128)
      ctx.fillStyle='#fff6da';ctx.font='bold 61px sans-serif';ctx.textAlign='center';ctx.fillText('ΕΙΣΙΤΗΡΙΑ   /   TICKETS',384,87,726)
      const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
      const panel=new T.Mesh(new T.PlaneGeometry(3,.5),new T.MeshBasicMaterial({map}))
      panel.position.set(0,3.01,.104);root.add(panel)
    }
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
