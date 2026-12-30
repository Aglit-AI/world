// Canberra Centre · City Walk. OSM way 46081156, © OpenStreetMap contributors.
// Bidgee, 2009-01-09 https://commons.wikimedia.org/wiki/File:Canberra_Centre.jpg
// The footway from [780,3864] meets the corridor at vertex 28. Keep the
// underlying retail shell, tenants, roof and interactions independently live.
import * as T from 'three'
import {handmade,preserved} from '../handmade.js'
import {glazing} from '../monumentGlazing.js'
import {pave} from '../pavement.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'

const id='canberracentre'
const outline=[[1030,3504],[1206,3419],[1274,3561],[1256,3571],[1259,3578],[1202,3605],[1207,3615],[1206,3622],[1200,3630],[1127,3665],[1158,3727],[1228,3693],[1237,3693],[1245,3696],[1250,3705],[1307,3679],[1310,3686],[1321,3681],[1324,3688],[1331,3686],[1395,3821],[1125,3947],[1054,3795],[1001,3820],[1043,3908],[978,3939],[1008,4005],[910,4052],[814,3849],[721,3661],[843,3600],[884,3582],[957,3735],[1012,3709],[944,3555],[968,3545],[964,3535]]
export function apply(data,frame,key,i,j){
  if(i!==14979||j!==9909)return
  const s=frame.span/4096,X=(i-frame.ox)*frame.span,Z=(j-frame.oz)*frame.span
  const matches=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim?.[0]
    if(h.rim?.length!==1||r?.length!==outline.length)continue
    if(outline.every(([u,v],k)=>Math.hypot(r[k][0]-X-u*s,r[k][1]-Z-v*s)<.025))matches.add(h)
  }
  if(matches.size!==1)return
  const [h]=matches
  if(preserved(h)||h.authored||h.campusArt||h.model||h.reviewedShell||h.edited||h.part||
     h.tiered||h.lift||h.hidden||h.profile||h.heritage||h.residence||h.height!==11)return
  const [x,z]=h.rim[0][28]
  const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
  if(!cell||cell.sites.some(o=>o.id===id))return
  // Use a site attachment. Replacing the campusArt slot would suppress
  // mapped shop fitting on the other 36 edges of this retail complex.
  cell.sites.push({...handmade,id,kind:'monument',x,z,draw:cityWalk})
}

function cityWalk({x,z},ground,{box,tri,quad,parent},store,offset){
  const len=Math.hypot(189,391),c=189/len,s=391/len,yaw=-Math.atan2(s,c)
  const y=ground(x,z)
  if(!Number.isFinite(y))return
  const p=(a,h,d)=>[x+a*c-d*s,y+h,z+a*s+d*c]
  const dark='#39363d',silver='#c5d1ce',edge='#edf0de',iron='#36474a'
  const part=(a,h,d,w,b,t,color)=>box(...p(a,h,d),w,b,t,yaw,color)
  const pane=glazing(parent)
  // Projected steel and glass porch. The frame spans 12.4 m to keep the
  // reference silhouette below the existing 11 m render height.
  for(const side of [-1,1]){
    const a=side*5.83
    const [u,,v]=p(a,0,1.86)
    const bottom=ground(u,v)-y-.14
    part(a,(bottom+7.23)/2,1.86,.74,7.23-bottom,.66,dark)
    if(store&&offset)store.add(solid(u+offset.x,v+offset.z,.37,.33,yaw,
      y+offset.y+bottom,y+offset.y+7.23,'wall'))
    part(a,7.2325,1.09,.74,.675,1.58,dark)
    part(side*5.37,5.66,1.77,.09,2.71,.11,silver)
    // Pale folded rake and a darker inner reveal, returning to the shell.
    for(const [lo,hi,d,color] of [[0,.18,2.23,edge],[-.09,0,2.21,iron]]){
      const pts=[p(0,10.72+lo,d),p(side*6.2,7.39+lo,d),p(side*6.2,7.39+hi,d),p(0,10.72+hi,d)]
      if(side<0)pts.reverse()
      quad(...pts,color)
    }
    const roof=[p(0,10.9,2.23),p(side*6.2,7.57,2.23),p(side*6.2,7.57,.19),p(0,10.9,.19)]
    if(side<0)roof.reverse()
    quad(...roof,silver)
    quad(...roof.reverse(),iron)
  }
  part(0,7.1,1.86,12.4,.76,.66,dark)
  part(0,3.84,1.82,10.92,1.1,.24,silver)
  part(0,3.24,1.24,10.92,.13,2.06,iron)
  for(const a of [-4,-2,0,2,4])part(a,3.15,1.67,1.23,.045,.085,edge)
  // Independent transparent upper lights and clerestory. No pane or
  // contact across the pedestrian opening. Spacing is an artistic fit.
  const crest=a=>10.63-Math.abs(a)*3.33/6.2
  // End above the posts before the rake crosses the sill.
  const bay=k=>Math.abs(k)===6?Math.sign(k)*5.83:k*1.01
  for(let k=-6;k<=6;k++){
    const a=bay(k),t=crest(a)
    part(a,(7.46+t)/2,2.04,.065,t-7.46,.095,iron)
    if(k<6){
      const b=bay(k+1)
      pane.pane(p(a,7.46,2),p(b,7.46,2),p(b,crest(b),2),p(a,t,2))
    }
    if(Math.abs(k)<=5)part(a,5.55,1.86,.065,2.34,.12,iron)
  }
  pane.pane(p(-5.45,4.39,1.81),p(5.45,4.39,1.81),p(5.45,6.72,1.81),p(-5.45,6.72,1.81))
  pane.finish()
  const canvas=document.createElement('canvas')
  canvas.width=1024
  canvas.height=128
  const ink=canvas.getContext('2d')
  if(ink){
    ink.font='600 98px sans-serif'
    ink.textAlign='center'
    ink.textBaseline='middle'
    ink.fillStyle='#23363a'
    ink.fillText('Canberra Centre',512,66,990)
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const geometry=new T.PlaneGeometry(7.9,.99)
    const material=new T.MeshLambertMaterial({map,alphaTest:.35})
    const letters=new T.Mesh(geometry,material)
    letters.position.set(...p(0,3.84,1.96))
    letters.rotation.y=yaw
    parent.add(letters)
    parent.addEventListener('dispose',()=>{geometry.dispose();material.dispose();map.dispose()})
  }
  // Two flush brick borders follow the footway. End before the mapped
  // fountain plaza. Keep the existing walk surface and grade between them.
  for(const side of [-1,1])for(let k=0;k<22;k++){
    const a=side*2.24,d=.38+k*.57
    const at=(u,v)=>{
      const [x,,z]=p(u-.046*v,0,v)
      return [x,ground(x,z)+.055,z]
    }
    pave([at(a-.25,d),at(a+.25,d),at(a+.25,d+.55),at(a-.25,d+.55)].reverse(),
      .055,k%2?'#a57561':'#b5846d',ground,tri)
  }
}
