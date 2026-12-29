// Ground and sanctuary plans in local metres. Diagrams face the same way as the
// building model. Each trip remains on its surveyed outdoor approach.
import {t} from '../i18n.js'

export const neighbors={
  'athens-hephaisteion':['agora-stoa','Stoa of Attalos',[37.975347,23.723702],[37.97519,23.724105],-.09],
  'delhi-qutb-minar':['delhi-alai','Alai Darwaza',[28.5240135,77.1857103],[28.5242243,77.185685],-.26],
  'chichen-itza-castillo':['itza-warriors','Temple of the Warriors',[20.683327,-88.567698],[20.683138675,-88.567112675],-.13]
}
export function monumentPlan(item,near,back){
  const key=item.areaId==='delhi-quwwat'?'delhi-alai':item.areaId==='itza-tables'?'itza-warriors':item.areaId
  const panel=document.createElement('section')
  const heading=document.createElement('strong')
  heading.textContent=t('map.floor','{name} · Floor map',{name:item.name.split(' · ').at(-1)})
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
  svg.style.cssText='display:block;width:100%;max-height:clamp(110px,21vh,200px);margin:6px auto'
  svg.setAttribute('role','img')
  const ink='#29494c',paper='#fdf6e7',floor='#ead5ad',room='#89c9bf',accent='#a64d2f'
  function shape(tag,attrs,fill=ink){
    const el=document.createElementNS(svg.namespaceURI,tag)
    for(const [k,v] of Object.entries({...attrs,fill}))el.setAttribute(k,v)
    svg.append(el)
    return el
  }
  const rect=(x,y,width,height,color)=>shape('rect',{x,y,width,height},color)
  const dot=(cx,cy,r,color)=>shape('circle',{cx,cy,r},color)
  const view=(w,h)=>svg.setAttribute('viewBox',[-w/2,-h/2,w,h].join(' '))
  const levels={
    'agora-stoa':[t('landmark.ground','Ground floor'),t('landmark.upper','Upper floor'),t('landmark.basement','Basement')],
    'chichen-itza-castillo':[t('landmark.summit','Summit shrine'),t('landmark.older','Earlier temple')],
    'itza-warriors':[t('landmark.summit','Summit shrine'),t('landmark.older','Earlier temple'),t('landmark.tables','Great Tables'),t('landmark.buried','Great Tables · Inner chamber')],
    'delhi-qutb-minar':[t('landmark.ground','Ground floor'),...['I','II','III','IV'].map(n=>t('landmark.balcony','Gallery {n}',{n})),t('landmark.roof','Roof')],
    'delhi-alai':['Alai Darwaza','Quwwat-ul-Islam']
  }[key]
  const selector=document.createElement('select')
  selector.style.cssText='width:100%;min-height:36px;margin-top:5px;font:inherit;color:inherit;background:#fff9ed;border:1px solid #bfaa88;border-radius:6px'
  selector.setAttribute('aria-label',heading.textContent)
  for(const l of levels||[])selector.add(new Option(l))
  selector.onchange=()=>draw(selector.selectedIndex)
  function draw(level){
  svg.replaceChildren()
  let caption
  if(key==='san-gimignano-torre'){
    view(13,14)
    rect(-4.6,-5.65,9.2,11.3)
    rect(-2.05,-5.65,4.1,11.3,room)
    caption=t('landmark.passage','North and south arches open onto the passage.')
  }else if(key==='san-gimignano-collegiata'){
    view(62,34)
    rect(-27,-9,43,18)
    rect(-27,-14,12,28)
    rect(-30,-5,6,8)
    rect(-29.4,-4.5,5.4,7,paper)
    rect(-26,-8.35,41.4,16.7,paper)
    rect(-26,-13.35,10,26.7,paper)
    rect(-26,-3.6,5.9,7.2,floor)
    rect(15,-5.79,1.3,1.54,room)
    rect(-16,-.87,30,1.74,room)
    for(const a of [-1,1]){
      for(let i=0;i<8;i++)dot(15.27-i*4.95,3.51*a,.62)
      for(let i=0;i<14;i++)rect(6.6-i*1.33,1.98*a-1.1,.52,2.2,floor)
    }
    for(let i=0;i<18;i++)rect(16+i*.48,-10,.36,20,floor)
    caption=t('landmark.nave','The left portal opens into the nave. Side chapels flank the sanctuary.')
  }else if(key==='monteriggioni-assunta'){
    view(24,13)
    rect(-10,-4,5,8)
    rect(-5,-5,15,10)
    rect(-9.52,-3.45,5,6.9,floor)
    rect(-4.5,-4.5,14,9,paper)
    rect(-5,-.925,15,1.85,room)
    for(const a of [-1,1])for(let i=0;i<6;i++)rect(6.8-i*1.5,2.2*a-1.25,.5,2.5,ink)
    caption=t('landmark.aisle','The central aisle leads to five steps up to the sanctuary.')
  }else if(key==='athens-hephaisteion'){
    view(34,16)
    rect(-16.35,-7.4,32.7,14.8,floor)
    rect(-15.86,-6.85,31.72,13.7,paper)
    for(const a of [-1,1]){
      for(let i=-6;i<=6;i++)dot(i*2.512,a*6.245,.476)
      for(let i=-1.5;i<=1.5;i++)dot(a*15.072,i*2.498,.476)
      for(const x of [-12.329,10.05])dot(x,1.249*a,.46)
      rect(-12.329,3.425*a-.31,22.379,.62)
      for(const [x,w] of [[-8.599,.761],[4.307,.808]])rect(x,a>0?1.12:-3.115,w,1.995)
    }
    rect(-7.838,-3.115,12.145,6.23,room)
    caption=t('landmark.cella','Central chamber in teal, between the two porches. The outer colonnade has 34 columns.')
  }else if(key==='agora-stoa'&&level===2){
    view(116,25)
    rect(-53,-9.4,106,18.16)
    rect(-52.5,-8.9,105,17.16,floor)
    rect(-53,-3.6,106,.34)
    rect(0,-9,.31,5.6)
    for(let k=-9;k<=9;k++)for(const a of [-1,1])rect(k*5.1-1.62,a*4.6-1.78,3.24,3.56,ink)
    caption=t('landmark.storage','Collection storage, sorting room and supply stores below the gallery.')
  }else if(key==='agora-stoa'){
    view(116,25)
    rect(-56.4,-9.7,112.8,19.4,ink)
    rect(-55.4,-9,110.8,6,floor)
    rect(-53.2,-2.9,106.4,12.6,room)
    rect(-53.2,-9.4,106.4,6.1)
    for(let i=-10;i<=10;i++)rect(5.06*i-2.39,-9,4.78,5.3,i< -3?paper:i>3?floor:room)
    if(!level)rect(-25.25,-9,50.5,5.3,paper)
    rect(-1.2,-3.8,2.4,1,room)
    for(let i=-22;i<=22;i++)dot(i*2.44,8.58,.48)
    for(let i=-10;i<=10;i++)dot(i*4.88,2.56,.48)
    for(let i=0;i<16;i++)rect(-55.65,-1.8+i*.52,2.12,.37,paper)
    caption=level?t('landmark.offices','Sculpture arcade. Offices, workrooms and archives run from left to right behind it.'):t('landmark.rear','The exhibition gallery lies between service stores and staff workrooms. Two aisles face west.')
  }else if(key==='chichen-itza-castillo'&&level){
    view(14,10)
    rect(-6.2,-3.45,12.4,6.9)
    rect(-5.3,-2.55,10.6,2.36,room)
    rect(-5.3,.71,10.6,1.84,floor)
    rect(-.75,-5,1.5,2.46,room)
    rect(-.64,-.2,1.28,.92,floor)
    rect(-.69,-1.7,1.38,.66,ink)
    rect(-.54,1.36,1.08,.54,accent)
    caption=t('landmark.jaguar','Chacmool Chamber to the north and Jaguar Throne Chamber to the south.')
  }else if(key==='chichen-itza-castillo'){
    // Holmes, Archaeological Studies Among the Ancient Cities of Mexico, figs 36–37.
    view(12,10)
    rect(-4.91,-4.55,9.82,9.1)
    rect(-4.28,-3.91,8.56,1.27,room)
    rect(-1.92,-4.55,3.84,.64,room)
    rect(-.53,-2.64,1.06,.74,room)
    rect(-2.48,-1.9,4.96,3.85,room)
    shape('path',{d:'M-4.28 -1.9H-3.14V2.58H3.14V-1.9H4.28V3.94H-4.28Z'},floor)
    for(const a of [-1,1]){
      dot(.74*a,-4.23,.26)
      rect(a*1.04-.24,-.24,.48,.48)
      rect(a>0?4.28:-4.91,-1.1,.63,.71,floor)
    }
    rect(-.34,3.94,.68,.61,floor)
    caption=t('landmark.shrine','Summit shrine. The north vestibule leads to the sanctuary. The U-shaped gallery has separate entrances.')
  }else if(key==='itza-warriors'&&level===1){
    view(14,14)
    rect(-6,-6,12,12)
    for(const a of [-1,1]){
      rect(a<0?-5.3:.35,-5.3,4.95,10.6,a<0?floor:room)
      for(const x of [1.6,4.1])for(const y of [-2.8,2.8])dot(x*a,y,.38)
    }
    rect(-.35,-1.16,.7,2.32,room)
    rect(-7,-1.12,1.71,2.24,floor)
    caption=t('landmark.chac','The earlier temple has two vaulted rooms, each with four columns.')
  }else if(key==='itza-warriors'&&level>=2){
    view(27,26)
    rect(-9.6,-11.9,19.2,23.8,floor)
    if(level===2){
      rect(-5.3,-7.6,10.6,15.2,ink)
      for(let i=0;i<7;i++)rect(-13+i*.47,-2,.4,4,ink)
    }else{
      rect(-4.6,-5.8,9.2,11.6)
      rect(-3.9,-5.1,7.8,10.2,room)
      rect(-11.05,-1.12,7.16,2.24,room)
    }
    caption=t('landmark.mesas','Temple of the Great Tables. A vaulted room lies beneath the upper platform.')
  }else if(key==='itza-warriors'){
    view(29,23)
    rect(-9,-10.5,21,21)
    rect(-8,-9.5,8.9,19,floor)
    rect(1.9,-9.5,9.1,19,room)
    rect(.9,-1.6,1,3.2,room)
    rect(-9,-4.2,1,8.4,floor)
    for(let i=0;i<6;i++)rect(-14+i*.83,-4,.72,8,floor)
    for(const a of [-1,1]){
      dot(-8.5,a*1.4,.42)
      for(let j=-2.5;j<=2.5;j++)dot(-3.55+a*2,j*3,.45)
      for(let j=-1.5;j<=1.5;j++)dot(6.45+a*2,j*4,.45)
    }
    caption=t('landmark.warriors','Upper temple. The western stair leads past two serpent columns into the outer hall. The inner chamber is in teal.')
  }else if(key==='delhi-alai'&&level){
    view(55,55)
    rect(-20,-24,42,48,ink)
    rect(-20,-18.6,37.9,37.2,paper)
    for(let i=-7;i<=7;i++){
      for(const a of [-1,1])dot(2.48*i,a*20.5,.56,floor)
      dot(20,2.47*i,.56,floor)
    }
    dot(-9.8,-1.3,.86,accent)
    caption=t('landmark.court','Cloisters wrap around the courtyard. The Iron Pillar stands west of the center.')
  }else if(key==='delhi-alai'){
    view(20,20)
    rect(-8.61,-8.61,17.22,17.22)
    rect(-5.3,-5.3,10.6,10.6,room)
    rect(-2.25,-8.61,4.5,17.22,room)
    rect(-8.61,-2.25,17.22,4.5,room)
    caption=t('landmark.gate','Four vaulted passages meet beneath the dome. The south steps are at the bottom.')
  }else if(level===5){
    view(4,4)
    dot(0,0,1.375)
    dot(0,0,1.19,floor)
    dot(0,0,1.02,room)
    dot(0,0,.25)
    caption=t('landmark.top','The stair emerges inside the parapet.')
  }else if(level){
    const r=[7.16,5.09,3.93,2.97,2.13][level]
    const inside=[3.72,2.86,2.3,1.85,1.44][level]
    view(3.4*r,3.4*r)
    dot(0,0,r*1.31,floor)
    dot(0,0,r)
    dot(0,0,inside,room)
    for(let i=0;i<24;i++)shape('path',{d:'M0 0H'+inside,transform:'rotate('+15*i+')',stroke:ink,'stroke-width':r*.008},'none')
    dot(0,0,[2.1,1.45,1.03,.73,.46][level])
    if(level<4)rect(-r,-.32,r-inside+.08,.64,room)
    caption=t('landmark.core','A circular balcony surrounds the stair tower.')
  }else{
    view(18,16)
    dot(0,0,7.16)
    rect(-.68,-7.16,1.36,4,floor)
    dot(0,0,3.72,room)
    for(let i=0;i<24;i++)shape('path',{d:'M0 0V-3.72',transform:'rotate('+15*i+')',stroke:ink,'stroke-width':.048},'none')
    dot(0,0,2.1)
    dot(0,-6.55,.36,accent)
    caption=t('landmark.minar','Base section. The north door leads to a spiral stair around a solid core. The tower has 379 steps.')
  }
  svg.setAttribute('aria-label',caption)
  description.textContent=caption
  }
  const description=document.createElement('p')
  description.style.cssText='margin:4px 0;line-height:1.35;font-size:14px'
  selector.selectedIndex=item.areaId==='delhi-quwwat'?1:item.areaId==='itza-tables'?2:0
  draw(Math.max(0,selector.selectedIndex))
  const button=document.createElement('button')
  button.type='button';button.className='atlas-option'
  button.textContent=t('map.popular','Popular')
  button.onclick=back
  panel.append(heading)
  if(levels)panel.append(selector)
  panel.append(svg,near,description,button)
  return panel
}
