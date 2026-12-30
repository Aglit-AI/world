// OSM contributors w145662915. Camp, Hesperia 2008 pp.657–660.
// Surviving rubble core and inscribed modern marker from Commons 2011,
// 2022. Identification disputed. Only the exposed area within the path.
// Room divisions and individual stone locations are inferred.
import {excavate} from './agoraExcavation.js'
const site={
  id:'q3082673',name:'Strategeion',center:[37.97464975,23.721476],
  bearing:.734,height:1.48,outline:[[-8.76,-8.54],[8.76,-8.54],[8.76,8.54],[-7.14,8.54]],
  rooms:[['Quarry edge',-8.76,-8.54,3.2,17.08],['North rooms',-5.56,-8.54,14.32,5.46],
    ['Central passage',-5.56,-3.08,14.32,4.2],['West chamber',-5.56,1.12,6.92,7.42],
    ['East chamber',1.36,1.12,7.4,7.42]],
  entries:[[0,-8.54,2.24,Math.PI],[8.76,-.86,2.47,Math.PI/2]],
  palette:['#a88f75','#d2b894','#b3a38b','#948675','#c0ab8d','#d1c0a3']
}
function build({block,rand,rubble,course,pick}){
  // A continuous ground-following surface. Worn soil fades into the cut slope.
  // Use the same grade as the foot contacts. No raised disks on steep terrain.
  const earth=['#c0a685','#bca484','#bfa681','#bea584','#bba281']
  for(let k=0;k<20;k++){
    const z=-8.113+k*.854,left=-8.76+1.62*(z+8.54)/17.08
    for(let j=0;j<18;j++){
      const w=(8.76-left)/18
      block(left+(j+.5)*w,z,w,.854,.069,0,0,'#bca282',-1,0,false)
    }
  }
  for(let k=0;k<194;k++){
    const x=-6+rand()*12.97,z=(rand()+rand()-1)*7.54
    const w=.27+rand()*.94,l=.11+rand()*.45,h=.072+rand()*.006
    block(x,z,w,l,h,0,rand()*3,pick(earth),-1,0,false)
  }
  // Quarry ledge beneath the hill. Broken slope toward the east.
  for(let i=0;i<19;i++){
    const z=-7.48+i*.81
    block(-7.26+.091*z,z,1.07+rand()*.44,.74+rand()*.74,.53+rand()*.92,-.17,rand()*.39,pick(),0,.25)
  }
  // Exposed coarse aggregate core with embedded pale inclusions.
  for(let j=0;j<4;j++){
    for(let i=0;i<10;i++){
      const x=-5.09+i*.429+(j%2)*.128
      block(x,1.78,.49,1.21,.35,j*.268-.081,rand()*.08,pick(),0,.163)
      for(let k=0;k<5;k++){
        const r=.054+rand()*.147
        block(x+rand()*.34-.17,1.174+rand()*.083,r,.26,.076+rand()*.139,
          j*.257+rand()*.17,rand()*.52,pick(),0,.19,false)
      }
    }
  }
  course(-5.11,2.28,-5.11,6.98,.75,2,.29,site.palette,.45)
  course(-4.91,6.92,.57,6.92,.62)
  course(1.44,3.88,1.44,7.21,.7,2,.26,site.palette,.61)
  course(3.56,1.64,7.47,1.64,.68,2,.242,site.palette,.48)
  course(7.15,1.98,7.15,5.76,.65)
  course(-5.24,-3.62,-2.26,-3.62,.74)
  course(2.31,-3.62,6.89,-3.62,.66)
  course(6.73,-3.91,6.73,-7.13,.61,2,.234,site.palette,.54)
  // Short channels from the eastern rooms toward the Great Drain.
  for(const z of [-5.48,5.02])for(let i=0;i<6;i++){
    const x=3.11+i*.577
    block(x,z,.58,.323,.121,-.056,0,'#78674e')
    for(const s of [-1,1])block(x,z+s*.229,.56,.133,.216,-.043,.016,pick())
  }
  rubble(-5.27,1.36,2.14,3.72,69)
  rubble(-3.39,1.36,3.89,.66,52)
  rubble(5.48,6.98,4.73,1.04,48)
  block(-2.94,1.53,1.41,.47,.29,.954,0,'#e7dcca',0,.037)
}
export function apply(data,frame,key,i,j){
  excavate(data,frame,i,j,site,build)
  if(i!==9271||j!==6321)return
  const [x,z]=frame.position(...site.center)
  const h=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))?.houses.find(h=>h.campusArt?.id===site.id)
  if(!h)return
  const art=h.campusArt,draw=art.drawElevation,interior=art.interior
  let ground
  art.interior=(house,kit)=>{ground=kit.ground;interior(house,kit)}
  art.drawElevation=(house,kit)=>{
    const {parent,T}=kit,n=parent.children.length,ok=draw(house,kit)
    if(parent.children.length===n||typeof document==='undefined')return ok
    const rock=parent.children[n],canvas=document.createElement('canvas')
    canvas.width=640;canvas.height=128
    const ctx=canvas.getContext('2d')
    ctx.fillStyle='#e1d8ca';ctx.fillRect(0,0,640,128)
    ctx.font='bold 42px serif';ctx.fillStyle='#743f35';ctx.textAlign='center'
    ctx.fillText('Σ Τ Ρ Α Τ Η Γ Ε Ι Ο Ν   ( ; )',320,54)
    ctx.fillText('S T R A T E G E I O N   ( ? )',320,106)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const text=new T.Mesh(new T.PlaneGeometry(1.29,.253),new T.MeshStandardMaterial({map,roughness:.95}))
    const a=site.bearing
    text.position.set(-2.94,ground(x-2.94*Math.cos(a)-1.53*Math.sin(a),z-2.94*Math.sin(a)+1.53*Math.cos(a))+1.09,1.282)
    text.rotation.y=Math.PI
    rock.add(text)
    parent.addEventListener('removed',function dispose(){
      parent.removeEventListener('removed',dispose)
      map.dispose();text.geometry.dispose();text.material.dispose()
    })
    return ok
  }
}
