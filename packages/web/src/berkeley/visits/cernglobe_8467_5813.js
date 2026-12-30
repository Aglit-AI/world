// map-ref: cernglobe, Meyrin. OpenFreeMap 20261227 © OpenStreetMap contributors.
// Groupe H, vertical section axes 09–18 and renovation report.
// https://www.groupe-h.com/uploads/1459407510-mHiSlRYJvHKrJZSBkkutsGDJlKwducISz0si3xRQ.pdf
// Envelope measured in report. Portal bearing, inner radius, rise, ramp paths,
// Globe 0 poster reception and Globe 1 theatre layout inferred.
// https://visit.cern/your-event/globe-0/ and https://visit.cern/your-event/globe-1/
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'

const id='cern-globe',name='CERN · Globe de la science et de l’innovation'
const {sin,cos,PI,abs,hypot}=Math, tau=2*PI, bay=tau/18, rise=6
export function apply(data,frame,key,i,j){
  if(i!==8467||j!==5813)return
  const [ox,oz]=frame.position(46.2339824,6.0557302)
  const [ax,az]=frame.position(46.2337691,6.0556018)
  const yaw=Math.atan2(ax-ox,az-oz),c=cos(yaw),s=sin(yaw)
  const world=(x,z)=>[ox+c*x+s*z,oz+c*z-s*x]
  const local=(X,Z)=>[c*(X-ox)-s*(Z-oz),s*(X-ox)+c*(Z-oz)]
  const matches=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length<10||hypot(h.x-ox,h.z-oz)>2)continue
    let twice=0
    const ring=h.rim[0].map(p=>local(...p))
    if(!ring.every(([x,z],n)=>{
      const [a,b]=ring[(n+1)%ring.length]
      twice+=x*b-z*a
      return abs(hypot(x,z)-20.55)<1.35
    })||abs(abs(twice)/2-1326)>70)continue
    matches.add(h)
  }
  if(matches.size!==1)return
  const [h]=matches
  if(preserved(h)||h.authored||h.edited||h.model||h.profile||h.tiered||h.part||
    h.steps||h.lift||h.campusArt||h.reviewedShell||h.colonnade||h.residence)return
  // © swisstopo SWISSIMAGE /3857/20, top-left pixels. Trunk pits in
  // 541925/372060 (west) and 541926/372061 (south). Do not replace live
  // plant records or spread the inferred crown sizes onto the tree inventory.
  // Keep the foreground footway, central gap and south threshold unplanted.
  const stems=[]
  for(const cell of data.cells.values())for(const [x,z] of cell.trees){
    if(hypot(x-ox,z-oz)<50)stems.push([x,z])
  }
  function plantStrip(left,top,rows){
    for(const [px,py,height] of rows){
      const x=ox+(px-left)*.103267,z=oz+(py-top)*.103267
      if(stems.some(([u,v])=>hypot(u-x,v-z)<3.3))continue
      // Use the native mapped-tree clearance and shared renderer. Height
      // inferred from shadow class, not a botanical or laser survey.
      const k=key(x,z)
      if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
      data.cells.get(k).trees.push([x,z,'mapped',{
        kind:'tree_round_a',height,evergreen:false
      }])
      stems.push([x,z])
    }
  }
  plantStrip(407.72,22.08,[
    [145,179,6.7],[100,169,7.4],[95,120,6.8],[90,64,7.5],
    [80,14,6.4],[63,207,7.1],[47,103,6.2],[45,48,6.9]
  ])
  plantStrip(151.72,-233.92,[
    [134,94,6.6],[97,130,7.3],[181,104,6.5],[216,74,6.9],[144,148,7]
  ])
  // SWISSIMAGE south verge and second line. Respect live trees and
  // the same 3.3 m exclusion as the other Globe planting strips.
  plantStrip(151.72,-233.92,[
    [65,168,6.5],[105,186,6.8],[151,204,6.6],[196,222,7],[240,240,6.7],
    [222,125,6.9],[185,166,7.2],[228,180,6.8]
  ])
  plantStrip(-104.28,-233.92,[
    [14,140,6.7],[25,200,6.9],[72,217,7],[51,69,6.6],[96,91,6.8],[102,137,6.6]
  ])
  // SWISSIMAGE 3857/20/541925/372061. West hedge beside the approach,
  // stopping short of the radial path. Use the tree system and route checks.
  const existing=[]
  for(const c of data.cells.values())for(const row of c.trees)
    if(hypot(row[0]-ox,row[1]-oz)<58)existing.push(row)
  for(let n=0;n<=9;n++){
    const x=ox+(14+9.2*n-407.72)*.103267
    const z=oz+(55+3.35*n+233.92)*.103267
    if(existing.some(([u,v])=>hypot(x-u,z-v)<1.22))continue
    const k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    data.cells.get(k).trees.push([x,z,'mapped',{
      kind:'shrub',hedge:true,height:.91+.04*(n%3)
    }])
  }
  // Southeast grove beyond the previously fitted line. SWISSIMAGE 541927.
  plantStrip(-104.28,-233.92,[[87,14,6.8],[133,33,6.7],[144,196,7.1]])
  const art=globe(world,local,yaw)
  Object.assign(h,handmade,{name,campusArt:art,anchor:art.door,height:27,
    levels:2,shape:'flat',unknown:false,pitched:false,colour:'#a8673f',tile:'#79432b'})
}

function globe(world,local,yaw){
  const entryId=id+'-south', sill=15.21, clear=4, [dx,dz]=world(0,sill)
  const panels=[
    ['1973','Gargamelle','ν + N → ν + X'],
    ['1983','UA1 · UA2','p + p̄ → W + X'],
    ['1983','UA1 · UA2','Z → e⁺ + e⁻'],
    ['2012','ATLAS · CMS','H → γ + γ'],
    ['2012','ATLAS · CMS','H → ZZ* → 4ℓ'],
    ['1983','UA1 · UA2','Z → μ⁺ + μ⁻'],
    ['1983','UA1 · UA2','W⁺ → e⁺ + νₑ'],
    ['1973','Gargamelle','ν + e⁻ → ν + e⁻']
  ]
  const leafCentre=()=>clear/4+slide*(clear/2+.04)
  const door={id:entryId,x:dx,z:dz,normal:yaw,length:clear,primary:true}
  const wood='#854729',edge='#543324',oak='#bd8150',iron='#36424b',floor='#65696a'
  const polar=(r,t)=>[r*sin(t),r*cos(t)]
  const parts=[],hits=[],chairs=[],ramps=[]
  let base,origin,ground,slide=0,leaves=[]
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
  function box(x,z,y,w,h,d,color,t=0,kind=''){
    const p={x,z,y,w,h,d,color,t,kind}
    parts.push(p)
    if(kind)hits.push(p)
  }
  const plans=['Globe 0','Globe 1'].map((title,n)=>({
    building:id,id:'F'+(n+1),floorLabel:String(n),y:n*rise,revision:2,estimated:true,
    rooms:[{id:'hall'+n,name:title,x:-9.8,z:-9.8,w:19.6,d:19.6,kind:'hall'}],
    features:[],doors:[],windows:[],footprints:[],furniture:[]
  }))
  plans[0].features.push({id:entryId,name,kind:'exit',x:0,z:sill,outdoors:true,publicEntry:true,to:[]})
  plans[0].doors.push([0,sill,clear,0])
  // Two staggered shells. The inner drum has a permanent southern cut at
  // grade and two opposed upper cuts at the shared ramp landing bearings.
  for(let n=0;n<72;n++){
    const t=(n-36+.5)*tau/72, w=30*Math.tan(PI/72)+.012
    const [x,z]=polar(15,t)
    const low=abs(t)<tau/72*2,high=abs(abs(t)-8*bay)<tau/72
    box(x,z,low?3.3:0,w,low?2.7:6,.24,n%2?'#29292e':'#24232a',t,'wall')
    box(x,z,high?9.3:6,w,high?1.7:5,.24,n%2?oak:wood,t,'wall')
    if(abs(t)>bay/2)box(...polar(19.94,t),-.45,1.76,.85,.32,edge,t,'wall')
  }
  // Floor chords fit the drum. Slab edges do not extend across the ramp runs.
  for(let n=-30;n<30;n++){
    const x=(n+.5)*.5, d=2*Math.sqrt(225-x*x)
    box(x,0,-.28,.501,.28,d,floor,0,'deck')
    box(x,0,rise-.23,.501,.23,d,n%2?'#ae784a':'#af794b',0,'deck')
  }
  for(let n=-5;n<5;n++){
    const x=(n+.5)*.5
    box(x,17.5,-.19,.5,.19,5.25,'#998e7e',0,'deck')
  }
  for(const side of [-1,1]){
    // Jamb stops behind the pocket. Clear width and marker share the slide plane.
    box(side*2.34,14.86,0,.68,3.3,.42,iron,0,'wall')
    box(side*2.045,sill,0,.09,3.3,.18,iron,0,'wall')
    box(side*2.04,17.28,0,.08,.035,3.92,'#c49e61')
    const end=side*8*bay
    for(const [n,t] of [[0,side*bay*.5],[1,end]]){
      const [x,z]=polar(17.6,t)
      plans[n].features.push({id:'ramp'+side,name:'Rampe',kind:'stairs',x,z,to:[plans[1-n].id]})
    }
    plans[1].doors.push([...polar(15,end),2.56,end])
    for(let j=0;j<100;j++){
      const t=side*(.35+7.87*(j+.5)/100)*bay
      const y=rise*Math.max(0,Math.min(1,(j-6)/85))
      const width=19.7*7.87*bay/100+.012
      const landing=j<7||j>=91
      box(...polar(landing?17.2:17.55,t),y-.15,width,.15,landing?4.8:3.2,j%3===0?'#c39160':'#ce9e6d',t,'step')
      const [u,v]=polar(landing?17.2:17.55,t)
      ramps.push({x:u,z:v,y,t,w:width,d:landing?4.86:3.22})
      for(const r of [15.96,19.14]){
        if(r<16&&landing)continue
        if(r>19&&!landing){
          // Outer poster lining follows the same station heights as the deck.
          box(...polar(19.3,t),y,width,2.94,.12,oak,t,'wall')
          if(j%9!==0){
            box(...polar(19.215,t),y+.69,width,1.56,.035,'#3d2a2d',t)
            box(...polar(19.185,t),y+.76,width,.055,.04,'#d89152',t)
            box(...polar(19.185,t),y+2.12,width,.065,.04,'#e0af64',t)
            box(...polar(19.182,t),y+1.05,width,.25+.58*sin((j%9)*PI/9),.04,
                j%2?'#366579':'#405263',t)
          }else{
            box(...polar(19.07,t),y,.16,2.94,.4,wood,t,'wall')
            box(...polar(18.84,t),y+.15,.06,2.58,.05,'#70dad5',t)
            box(...polar(17.6,t),y+2.87,.15,.19,3.35,wood,t)
            box(...polar(18.48,t),y+2.56,.15,.18,.24,iron,t)
          }
        }
        box(...polar(r,t),y+.98,width,.075,.08,oak,t)
        if(j%2===0)box(...polar(r,t),y,.12,1,.12,wood,t)
        hits.push({x:r*sin(t),z:r*cos(t),y,w:width,h:1.06,d:.09,t,kind:'rail'})
      }
    }
  }
  // Globe 0. Keep the axis from the threshold to the central island clear.
  for(let n=0;n<8;n++){
    const t=(n+.5)*tau/8
    box(...polar(10.5,t),0,.43,5.77,.43,'#27252b',t,'wall')
    const [x,z]=polar(6.7,t)
    box(x,z,0,.53,.05,.53,iron,t)
    box(x,z,.05,.08,1.04,.08,'#919393',t)
    box(x,z,1.09,.86,.055,.86,'#b39476',t)
    hits.push({x,z,y:0,w:.86,h:1.145,d:.86,t,kind:'table'})
    // Wire grids for posters along the outside of the cocktail tables.
    const [u,v]=polar(12.6,t)
    for(let j=-6;j<=6;j++)box(u+j*.18*cos(t),v-j*.18*sin(t),0,.022,2.24,.022,iron,t)
    for(let j=0;j<13;j++)box(u,v,.15+j*.17,2.18,.018,.022,'#79757a',t)
    // Posters sit on the inner face of the same wire screens.
    const [a,b]=polar(12.53,t)
    box(a,b,.44,1.38,1.68,.045,'#181e28',t)
    for(const dy of [.42,2.12])box(a,b,dy,1.44,.035,.062,'#ad8663',t)
    hits.push({x:u,z:v,y:0,w:2.18,h:2.24,d:.22,t,kind:'display'})
  }
  for(let n=0;n<48;n++){
    const t=tau*n/48
    for(const y of [4.62,4.9])box(...polar(5.1,t),y,.68,.06,.06,iron,t)
    if(n%2===0)box(...polar(5.1,t),4.62,.05,1.15,.05,iron,t)
    if(n%3===0){
      box(...polar(5.1,t),4.32,.23,.29,.21,'#191721',t)
      box(...polar(5.1,t),4.30,.18,.025,.17,'#ffedc3',t)
    }
  }
  for(const x of [-3.45,3.45]){
    box(x,0,.87,2.96,.09,1.35,'#daceb9')
    for(const k of [-1,1])box(x+k*1.34,0,0,.08,.87,1.1,iron)
    hits.push({x,z:0,y:0,w:2.96,h:.96,d:1.35,t:0,kind:'table'})
  }
  // Globe 1. Clear both rear ramp approaches, with a centre aisle.
  box(0,-10.1,rise,9.6,4,.23,edge,0,'wall')
  box(0,-9.95,rise+.45,9,3,.06,'#ede9df')
  box(3.4,-8.25,rise,.85,1.08,.58,wood,0,'display')
  box(3.4,-8.25,rise+1.08,1,.08,.74,oak)
  for(const x of [-6.1,-2.4,2.4,6.1])for(let z=-5;z<=5;z+=2){
    for(let n=-2;n<=2;n++){
      const a=x+n*.55
      box(a,z,rise+.41,.51,.11,.49,'#353139')
      box(a,z+.22,rise+.52,.51,.46,.07,'#473941')
      for(const k of [-1,1])box(a+k*.19,z,rise,.036,.41,.38,iron)
    }
    hits.push({x,z,y:rise,w:2.72,h:.98,d:.52,t:0,kind:'seat'})
    chairs.push([x,z])
  }
  for(let n=0;n<18;n++){
    const t=(n+.5)*bay
    box(...polar(14.78,t),rise,.31,5,.23,wood,t,'wall')
    box(...polar(14.53,t),rise+.12,.36,.18,.29,iron,t)
    box(...polar(14.53,t),rise+.30,.27,.018,.22,'#ffdda7',t)
  }
  const obstacles=plans.map(plan=>hits.filter(p=>!['deck','step'].includes(p.kind)&&
    p.y<plan.y+2&&p.y+p.h>plan.y).map(p=>{
    const {x,z,y,w,h,d,t}=p
    const points=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([a,b])=>[
      x+(a*w*cos(t)+b*d*sin(t))/2,z+(b*d*cos(t)-a*w*sin(t))/2])
    plan.footprints.push({kind:p.kind==='wall'?'partition':'furniture',points})
    return [x,y,z,w,h,d,t]
  }))
  const within=(x,z,p)=>abs((x-p.x)*cos(p.t)-(z-p.z)*sin(p.t))<p.w/2&&
    abs((x-p.x)*sin(p.t)+(z-p.z)*cos(p.t))<p.d/2
  function surface(x,z,y){
    const r=hypot(x,z)
    if(r<15.15||abs(x)<clear/2&&z>=14.7&&z<=sill)return abs(y-rise)<1.45?rise:abs(y)<1.45?0:undefined
    if(abs(x)<2.5&&z>=14.8&&z<20.15&&abs(y)<1.45)return 0
    if(r>19.7)return
    for(const p of ramps){
      if(abs(y-p.y)<=1.1&&within(x,z,p))return p.y
    }
  }
  // Original schematic diagrams for a temporary poster session.
  // One atlas and one draw for all eight prints. No photographs or event data.
  function posters(k){
    const T=k.T,canvas=document.createElement('canvas')
    canvas.width=1536;canvas.height=960
    const ctx=canvas.getContext('2d')
    if(!ctx)return
    const positions=[],uv=[],ix=[]
    panels.forEach(([year,title,reaction],n)=>{
      const col=n%4,row=n>>2,t=(n+.5)*tau/8
      const ink=year==='1973'?'#94e4cd':year==='1983'?'#fab575':'#89cbff'
      ctx.save();ctx.translate(384*col,480*row)
      ctx.fillStyle='#101d30';ctx.fillRect(0,0,384,480)
      ctx.fillStyle=ink;ctx.fillRect(24,26,336,5)
      ctx.font='bold 48px sans-serif';ctx.fillText(year,24,86)
      ctx.font='bold 24px sans-serif';ctx.fillStyle='#fff';ctx.fillText(title,24,121)
      ctx.save();ctx.translate(192,263)
      for(let j=1;j<=5;j++){
        ctx.strokeStyle='#35516a';ctx.lineWidth=2;ctx.beginPath()
        ctx.arc(0,0,23*j,0,tau);ctx.stroke()
      }
      const rays=[5,3,2,2,4,2,1,1][n]
      for(let j=0;j<rays;j++){
        const a=j*tau/rays+.43*n
        ctx.save();ctx.rotate(a);ctx.beginPath();ctx.moveTo(0,0)
        const bend=n===3?0:j%2?38:-38
        ctx.quadraticCurveTo(58,bend,119,0)
        ctx.lineWidth=4;ctx.strokeStyle=j%2?'#faf5dc':ink;ctx.stroke()
        ctx.fillStyle=ink;ctx.fillRect(115,-4,8,8);ctx.restore()
      }
      ctx.restore();ctx.fillStyle='#ffffff';ctx.font='28px sans-serif'
      ctx.fillText(reaction,24,442,335);ctx.restore()
      const [x,z]=polar(12.49,t),i=positions.length/3
      for(const [a,b] of [[0,0],[1,0],[1,1],[0,1]]){
        const w=(.5-a)*1.3
        positions.push(x+w*cos(t),.47+b*1.6,z-w*sin(t))
        uv.push((col+.005+.99*a)/4,1-(row+.995-.99*b)/2)
      }
      ix.push(i,i+1,i+2,i,i+2,i+3)
    })
    const map=new T.CanvasTexture(canvas)
    map.colorSpace=T.SRGBColorSpace
    const g=new T.BufferGeometry()
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
    g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
    g.setIndex(ix);g.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({map,roughness:.91})
    const obj=new T.Mesh(g,mat)
    obj.position.set(...place(0,0,0));obj.rotation.y=yaw
    obj.receiveShadow=true;k.parent.add(obj)
    g.addEventListener('dispose',()=>{map.dispose();mat.dispose()})
  }
  // 40 m chord and 27 m crown. Ten courses of screens per radial bay.
  // Batched faces share one vertex colour material and local frame.
  // South apron. Groupe H elevation photo, and SWISSIMAGE 541926/372060.
  // The flared ends leave the axial approach at street grade.
  const apronSteps=[],apronStops=[]
  function shell(k){
    const T=k.T, pos=[],rgb=[],indices=[],color=new T.Color()
    function quad(points,tint){
      const i=pos.length/3
      color.set(tint)
      for(const p of points){pos.push(...p);rgb.push(color.r,color.g,color.b)}
      indices.push(i,i+1,i+2,i,i+2,i+3)
    }
    const R=(400+27*27)/54,cy=27-R
    const radius=y=>Math.sqrt(Math.max(0,R*R-(y-cy)**2))
    const pt=(r,t,y)=>[r*sin(t),y,r*cos(t)]
    function panel(a,b,y,h,r,s,tint){
      quad([pt(r,a,y),pt(r,b,y),pt(s,b,h),pt(s,a,h)],tint)
    }
    // Arrival arcade. Groupe H, Globe of Science and Innovation, right
    // elevation photograph. Inferred girder section and concealed returns.
    // https://www.groupe-h.com/uploads/1475847213-WabBPvtPyQwJUnIGSF2Gl7guY5HeyMITm3uPFR6c.pdf
    // All timber is outboard of the existing ramp liner or above the sill.
    // Leave every opening, foot contact and the actual ramp run untouched.
    for(let n=-4;n<=4;n++){
      const t=(n-.5)*bay
      const lower=a=>3.52-.43*Math.min(1,abs(a)/1.5)
      for(let j=0;j<6;j++){
        const a=t+bay*j/6,b=a+bay/6,ya=lower(a),yb=lower(b)
        const A=radius(ya)-.21,B=radius(yb)-.21
        const plate=(y,z,r,s,h,k,u,v,tint)=>quad([
          pt(r,a,y),pt(s,b,z),pt(v,b,k),pt(u,a,h)],tint)
        plate(ya,yb,A,B,4.09,4.09,radius(4.09)-.21,radius(4.09)-.21,
          j%3===0?'#96512b':'#a95f33')
        plate(ya,yb,A,B,ya,yb,19.56,19.56,'#613320')
        plate(ya,yb,19.56,19.56,4.09,4.09,19.56,19.56,'#74391e')
        plate(ya+.11,yb+.11,A+.028,B+.028,ya+.15,yb+.15,A+.028,B+.028,'#c87c44')
      }
      // Wide laminated arch bases, tapering to the existing ribs.
      for(const side of [-1,1]){
        // t is the left edge. Match the existing rib axes, never the bay centre.
        const a=t+(side+1)*bay/2
        if(side===1&&n<4)continue
        for(let j=0;j<6;j++){
          const y=.07+j*.68,h=y+.68,u=.019-.0016*j,v=u-.0016
          const r=radius(y)+.12,s=radius(h)+.12
          quad([pt(r,a-u,y),pt(r,a+u,y),pt(s,a+v,h),pt(s,a-v,h)],j?'#a25a32':'#78452d')
          for(const k of [-1,1])quad([pt(r,a+k*u,y),pt(s,a+k*v,h),
            pt(s-.57,a+k*v,h),pt(r-.57,a+k*u,y)],k<0?edge:wood)
        }
      }
      // Opposed metal tension rods only across the blind perimeter bays.
      if(abs(n)===3){
        for(const d of [0,1]){
          const a=t+bay*(d ? .93 : .07),b=t+bay*(d ? .07 : .93)
          for(let j=0;j<8;j++){
            const p=a+(b-a)*j/8,q=a+(b-a)*(j+1)/8
            const y=.46+j*.33,h=y+.33
            quad([pt(19.79,p,y),pt(19.79,q,h),pt(19.79,q,h+.073),pt(19.79,p,y+.073)],'#747579')
          }
        }
      }
    }
    // Groupe H, Chantiers & rénovation 2/2016 pp. 40–41. Independently
    // pitched sun screens between exposed arches. Depth and patina inferred.
    // https://www.groupe-h.com/uploads/1459407510-mHiSlRYJvHKrJZSBkkutsGDJlKwducISz0si3xRQ.pdf
    const tones=['#955938','#a06842','#935534','#a76c43','#995e3b']
    for(let n=0;n<18;n++){
      const a=(n-.5)*bay,b=a+bay
      // Open skirt and clear south bay. No change to the structural feet,
      // threshold, walk surface, paired sliding leaves or upper ramp cuts.
      for(let j=0;j<52;j++){
        const y=.4+j*.33
        if(y<(n<=4||n>=14?4.0:2.05))continue
        const lip=radius(y)+.17,back=radius(y+.17)-.13
        const lo=a+.006,hi=b-.006,depth=.067
        const tint=tones[(n+Math.floor(j/4))%5]
        for(let u=0;u<3;u++){
          const v=lo+(hi-lo)*u/3,w=lo+(hi-lo)*(u+1)/3
          // Projecting drip edge with shaded return, open between blades.
          panel(v,w,y,y+depth,lip,lip,oak)
          panel(v,w,y+depth,y+.17+depth,lip,back,tint)
          panel(v,w,y,y+.17,lip,back,edge)
          if(u!==1){
            const t=u===0?v:w
            quad([pt(lip,t,y),pt(back,t,y+.17),pt(back,t,y+.17+depth),
              pt(lip,t,y+depth)],wood)
          }
          if(j%8===0)panel(v,w,y+.07,y+.18,back-.03,back-.03,edge)
        }
      }
      // Galvanised shoes at each of the eighteen spring points. All trim
      // stays on the rib, outside the south opening and ramp handrails.
      for(const side of [-1,1]){
        const t=a+side*.0093
        quad([pt(19.57,t,.02),pt(20.1,t,.02),pt(radius(.69)+.1,t,.69),
          pt(radius(.69)-.43,t,.69)],'#535458')
      }
      panel(a-.0093,a+.0093,.02,.69,20.1,radius(.69)+.1,'#747474')
      for(const h of [.16,.46])panel(a-.004,a+.004,h,h+.045,
        radius(h)+.115,radius(h+.045)+.115,'#b1a897')
      // Concentric overhanging upper boards. The hips meet the same
      // eighteen ribs as the lower screens. Plate 1, Chantiers p.40.
      const start=Math.asin((17.56-cy)/R),end=Math.acos(3.25/R)
      for(let j=0;j<18;j++){
        const u=start+(end-start)*j/18,v=start+(end-start)*(j+1)/18
        const y=cy+R*sin(u),h=cy+R*sin(v)
        const outer=R*cos(u)+.19,inner=R*cos(v)-.09
        for(let m=0;m<3;m++){
          const a0=a+bay*m/3,b0=a+bay*(m+1)/3
          panel(a0,b0,y-.09,y,outer,outer,edge)
          panel(a0,b0,y,h-.115,outer,inner,j%3===1?'#ba794b':'#b17247')
          panel(a0,b0,y-.09,h-.205,outer,inner,wood)
        }
      }
      for(let j=0;j<48;j++){
        const y=j*26.78/48,h=(j+1)*26.78/48
        const r=radius(y),s=radius(h)
        for(const side of [-1,1]){
          const t=a+side*.009
          quad([pt(r+.09,t,y),pt(s+.09,t,h),pt(s-.43,t,h),pt(r-.43,t,y)],wood)
        }
        panel(a-.009,a+.009,y,h,r+.09,s+.09,oak)
      }
      for(let j=0;j<32;j++){
        const limit=Math.acos(2.14/15)
        const t=j*limit/32,u=(j+1)*limit/32
        const y=11+11.3*sin(t),h=11+11.3*sin(u)
        panel(a,b,y,h,15*cos(t),15*cos(u),n%2?'#744329':'#804c30')
        panel(a-.016,a+.016,y-.12,h-.12,14.9*cos(t),14.9*cos(u),oak)
      }
      // The inner hall stops at the lower ring. A pair of diagonals
      // bridges each bay between the lower and upper oculus hoops.
      const mid=(a+b)/2
      panel(a,b,22.19,22.46,2.16,2.18,wood)
      panel(a,b,26.48,26.76,2.94,3.04,wood)
      for(const foot of [a,b]){
        quad([pt(2.14,foot-.026,22.36),pt(2.14,foot+.026,22.36),
          pt(2.96,mid+.02,26.61),pt(2.96,mid-.02,26.61)],oak)
      }
      for(let m=0;m<3;m++){
        const u=a+bay*m/3,v=a+bay*(m+1)/3
        panel(u,v,26.56,26.78,3.37,3.37,edge)
        panel(u,v,26.78,26.8,3.37,2.95,oak)
        panel(u,v,26.8,26.98,2.95,.34,m===1?'#c3caca':'#d5d8d4')
        panel(u,v,26.98,27,.34,.001,'#a6aeb0')
      }
      panel(a-.009,a+.009,26.81,26.995,2.95,.34,'#777c7d')
    }
    // Carry the portal sill out to the same grade sampled by walkAt.
    for(let j=0;j<8;j++){
      const point=(x,z)=>{
        const [X,Z]=world(x,z)
        return [x,(ground(X,Z)-base)*(z-20)/4,z]
      }
      const a=20+j*.5,b=a+.5
      quad([point(-2.5,a),point(-2.5,b),point(2.5,b),point(2.5,a)],'#998e7e')
    }
    // © swisstopo SWISSIMAGE, EPSG:3857 z20, 541925–27 / 372060–61.
    // Ground paint only. Share the existing shell batch and the real grade.
    // Leave the full rectangular 5 x 4 m door transition in place above.
    const paving=(x,z,lift=.029)=>{
      const [X,Z]=world(x,z)
      return [x,ground(X,Z)-base+lift,z]
    }
    const stone=['#8c8c85','#8e8e84','#8c887f','#8d8d86','#878681','#91928a']
    const arc=(t,r)=>paving(r*sin(t),r*cos(t))
    const sweep=(a,b,r,R,ink)=>quad([arc(a,r),arc(a,R),arc(b,R),arc(b,r)],ink)
    const inner=20.18,outer=30.05
    // Only the photographed south-facing approach. Stop at the two tangents.
    // A full-width notch follows the sill rather than spanning it with a disc.
    function flank(t0,t1,count){
      for(let m=0;m<count;m++){
        const a=t0+(t1-t0)*m/count,b=t0+(t1-t0)*(m+1)/count
        const cut=t=>Math.min(24/Math.max(.01,cos(t)),2.5/Math.max(.001,abs(sin(t))))
        const first=t=>Math.max(inner,cut(t))
        for(let j=0;j<7;j++){
          const rad=(t,i)=>first(t)+(outer-.36-first(t))*i/7
          quad([arc(a,rad(a,j)),arc(a,rad(a,j+1)),arc(b,rad(b,j+1)),arc(b,rad(b,j))],
            stone[(m*7+Math.floor(j/3))%stone.length])
        }
        if(count===29){if(!m)rim.push(arc(a,outer));rim.push(arc(b,outer))}
        sweep(a,b,outer-.36,outer-.29,'#706f68')
        sweep(a,b,outer-.29,outer,m%2?'#aba99d':'#a4a197')
      }
    }
    const mouth=Math.atan2(2.5,24),sideCut=Math.asin(2.5/inner)
    const rim=[]
    flank(-PI/2-yaw,-sideCut,29)
    flank(-sideCut,-mouth,2)
    flank(-mouth,mouth,6)
    flank(mouth,sideCut,2)
    flank(sideCut,PI/2-yaw,46)
    // SWISSIMAGE z20. Follow the narrow southwest path and the pedestrian
    // strip north of the yellow tram crossing. East/south metres, not facade axes.
    const C=cos(yaw),S=sin(yaw)
    const street=(e,d,h)=>paving(e*C-d*S,e*S+d*C,h)
    const granite=['#9a9e8a','#979a89','#999d8a','#979b88']
    // Join each side to the circular edge independently. No overlapping pad.
    const ex=-29.55,ez=35.10,ve=.376,vz=-Math.sqrt(1-.376**2)
    const corner=(w,t)=>{
      const e=ex-vz*w,z=ez+ve*w,p=e*ve+z*vz
      const len=(-p-Math.sqrt(Math.max(0,p*p-e*e-z*z+outer*outer)))/(ve*ve+vz*vz)
      return street(e+t*len*ve,z+t*len*vz,.032)
    }
    const across=([x,,z])=>-vz*(x*C+z*S-ex)+ve*(z*C-x*S-ez)
    const rimSamples=rim.map(p=>[across(p),p])
    const mix=(p,q,t)=>p.map((v,k)=>v+(q[k]-v)*t)
    const join=w=>{
      const i=rimSamples.findIndex(([u])=>u>=w)
      const [a,p]=rimSamples[i-1],[b,q]=rimSamples[i]
      return mix(p,q,(w-a)/(b-a))
    }
    const widths=[-1,-.86,-.81,.81,.86,1]
    for(let j=0;j<16;j++){
      const a=j/16,b=(j+1)/16
      for(let i=0;i<5;i++){
        const l=widths[i],r=widths[i+1]
        const cuts=j===15?[l,...rimSamples.map(([u])=>u).filter(u=>l<u&&u<r),r]:[l,r]
        const point=w=>mix(corner(l,a),corner(r,a),(w-l)/(r-l))
        for(let k=1;k<cuts.length;k++){
          const u=cuts[k-1],v=cuts[k]
          quad(j===15?[point(u),join(u),join(v),point(v)]:[corner(l,a),corner(l,b),corner(r,b),corner(r,a)],
          i===2?granite[j%4]:i%2?'#787c6e':'#aaa996')}
      }
    }
    // West return faces the Popular arrival. Cap at the pavement edge,
    // keeping the crossing and the tram alignment owned by the street.
    const walk=(w,d)=>street(ex-vz*w-ve*d,ez+ve*w-vz*d,.032)
    for(let j=-9;j<3;j++){
      const layers=[0,.16,1.57,1.65]
      for(let i=0;i<3;i++){
        const a=layers[i],b=layers[i+1]
        quad([walk(j,a),walk(j,b),walk(j+1,b),walk(j+1,a)],
          i===0?'#abb09e':i===2?'#81898b':j%2?'#9ba4a9':'#9da6aa')
      }
    }
    // SWISSIMAGE turf and pale aggregate strips on both sides of the path.
    // Stop short of the circular stonework and the tram platform. Project
    // each vertex separately so no surface bridges the actual ground.
    const west=['#6d7452','#717555','#6a7351','#676f51']
    const east=['#627151','#6b7654','#637251','#687551','#647755']
    for(const side of [-1,1]){
      const colors=side<0?west:east
      const columns=side<0?7:9
      function turf(w,f){
        const x=ex-vz*w,z=ez+ve*w,b=x*ve+z*vz
        const gap=b*b-x*x-z*z+(outer+.08)**2
        const depth=Math.min(21,gap>0?-b-Math.sqrt(gap):21)
        const setback=side<0?2.18:1.14
        const run=setback+f*(depth-setback)
        return street(x+run*ve,z+run*vz,.021)
      }
      for(let j=0;j<14;j++){
        const f=j/14,g=(j+1)/14
        for(let i=0;i<columns;i++){
          const width=n=>side*(n===0?1.04:1.15+(n-1)*.98)
          const l=width(i),r=width(i+1)
          const ink=i?colors[(Math.floor(i/3)+Math.floor((j+i*.45)/5))%colors.length]:'#a09e88'
          quad([turf(l,f),turf(l,g),turf(r,g),turf(r,f)],ink)
        }
      }
    }
    // © swisstopo SWISSIMAGE 20/541925–26/372061. Pedestrian edge
    // toward the south grove. Narrow at the platform, then flare inland
    // to the visible sidewalk width. Never extend onto the tracks.
    const vergeOffset=w=>Math.min(1.12,Math.max(0,w-3)*.14)
    {
      const pavingEast=['#97a1a5','#93a0a4','#9a9f99','#9aa4a9']
      const pathEdge=(w,f)=>walk(w,vergeOffset(w)+f*(1.65-.78*Math.min(1,Math.max(0,Math.min(w-3,16-w)/2))))
      for(let w=3;w<38;w++){
        for(const [a,b,tint] of [[0,.09,'#abb09e'],[.09,1,pavingEast[Math.floor((w-3)/5)%4]]]){
          quad([pathEdge(w,a),pathEdge(w,b),pathEdge(w+1,b),pathEdge(w+1,a)],tint)
        }
      }
    }
    // Continue the lawn from the previous 8.99 m edge. Terminate each
    // longitudinal strip on the apron or at the surveyed image boundary.
    {
      const grass=['#6b7552','#7a8260','#767759','#647755','#676f50']
      for(let i=3;i<9;i++){
        const p=w=>walk(w,vergeOffset(w))
        quad([walk(i,0),p(i),p(i+1),walk(i+1,0)],'#6b7552')
      }
      const meadow=(w,f)=>{
        const e=ex-vz*w,z=ez+ve*w,b=e*ve+z*vz
        const t=Math.min(21,-b-Math.sqrt(Math.max(0,b*b-e*e-z*z+(outer+.08)**2)))
        const run=t*f-vergeOffset(w)*(1-f)
        return street(e+ve*run,z+vz*run,.021)
      }
      for(let i=0;i<29;i++){
        const l=i?9+i:8.99,r=10+i
        for(let j=0;j<16;j++){
          const a=j/16,b=(j+1)/16
          quad([meadow(l,a),meadow(l,b),meadow(r,b),meadow(r,a)],
            grass[(Math.floor((i+j*.31)/6)+Math.floor(j/6))%5])
        }
      }
      // Irregular exposed ground in the southeast stand. Upper-left
      // pixel origin in 541926/372061, carrying across into tile 541927.
      const pixel=(u,v,h)=>street((u-151.72)*.103267,(v+233.92)*.103267,h)
      const outline=[[155,147],[176,122],[206,109],[246,118],[272,105],
        [307,115],[338,147],[325,182],[330,215],[290,217],[252,192],[211,191],[185,177]]
      for(let i=0;i<outline.length;i++){
        const fill=(n,f)=>{
          const [u,v]=outline[n%outline.length]
          return pixel(249+(u-249)*f,156+(v-156)*f,.039)
        }
        for(let j=0;j<5;j++){
          const a=j/5,b=(j+1)/5
          quad([fill(i,a),fill(i,b),fill(i+1,b),fill(i+1,a)],
            ['#a7947d','#a68f7a','#9a876f','#9b8a78','#ae9d87'][Math.floor(i/3)])
        }
      }
    }
    // Pale planting basins visible through the grass and bare soil.
    // Flat colour only, independent of seasonal crown rendering.
    {
      for(const [u,v,r,ink] of [
        [65,168,13,'#c7ad8f'],[105,186,10,'#baa479'],[151,204,12,'#a89683'],
        [196,222,11,'#a49483'],[240,240,11,'#a08c7c'],[97,130,11,'#a08c7c'],
        [134,94,12,'#9e8c7a'],[144,148,10,'#958372'],[216,74,12,'#9e8c7a'],
        [181,104,11,'#a89683'],[222,125,10,'#c7ad8f'],[307,69,10,'#958372'],
        [352,91,11,'#ac9379'],[358,137,11,'#d1ba8d']
      ]){
        const rim=t=>street((u-151.72+r*cos(t))*.103267,(v+233.92+r*sin(t))*.103267,.052)
        const center=street((u-151.72)*.103267,(v+233.92)*.103267,.052)
        for(let n=0;n<12;n+=2)
          quad([center,rim(n*PI/6),rim((n+1)*PI/6),rim((n+2)*PI/6)],ink)
      }
    }
    // Approximate tread run from the photographed outer pale stair band.
    // Use one record per facet for mesh, contacts and walking height.
    apronSteps.length=apronStops.length=0
    function frontage(x,z,y,w,h,d,t,kind){
      const p={x,z,y,w,h,d,t}
      ;(kind==='step'?apronSteps:apronStops).push(p)
      if(!k.store)return
      const [X,Z]=world(x,z),bottom=base+origin.y+y
      k.store.add(k.solid(origin.x+X,origin.z+Z,w/2,d/2,yaw+t,bottom,bottom+h,
        'smooth',{noGrip:true,stair:kind==='step'}))
    }
    for(const side of [-1,1]){
      for(let j=0;j<20;j++){
        const a=side*(.17+j*.047),b=a+side*.047,t=(a+b)/2
        const [cx,cz]=polar(21.24,t),[gx,gz]=world(cx,cz)
        const datum=ground(gx,gz)-base
        for(let q=0;q<4;q++){
          const r=20.24+q*.50,R=r+.50
          const y=datum+.035+(4-q)*.135
          const [x,z]=polar((r+R)/2,t)
          const w=2*R*Math.tan(.0235)
          const face=(l,u,v,w,color)=>quad([pt(l,a,u),pt(l,b,u),pt(v,b,w),pt(v,a,w)],color)
          face(r,y,R,y,(j+q)%2?'#bf906b':'#c79b75')
          face(R,y,R,y-.04,'#e1bf96')
          face(R,y-.04,R,y-(q===3?.39:.15),'#8e5937')
          if(q===0)face(r,y,r,datum-.21,edge)
          const sideFace=(end,lo)=>quad([pt(r,end,y),pt(R,end,y),
            pt(R,end,lo),pt(r,end,lo)],wood)
          if(j===0)sideFace(a,datum-.21)
          if(j===19)sideFace(b,datum-.21)
          else{
            const [nx,nz]=world(...polar(21.24,t+side*.047))
            const next=ground(nx,nz)-base
            if(abs(next-datum)>.0001)sideFace(b,y+next-datum)
          }
          frontage(x,z,datum-.21,w,y-datum+.21,.51,t,'step')
        }
        // Pale curved approach screens in the two bays flanking the entrance.
        // Do not repeat obsolete exhibition signage. The dark chevrons refer
        // to the same open bay in both directions.
        if(j<7){
          const y=datum+.575,r=20.43,[x,z]=polar(r,t)
          const strip=(lo,hi,front,tint)=>panel(a,b,y+lo,y+hi,front,front,tint)
          strip(.15,1.25,r+.05,j%2?'#d5d7d6':'#d1d3d3')
          strip(.15,1.25,r-.05,'#abb1b4')
          strip(.11,.15,r+.05,iron)
          strip(1.25,1.31,r+.05,iron)
          for(const h of [.11,1.31])quad([pt(r-.05,a,y+h),pt(r+.05,a,y+h),
            pt(r+.05,b,y+h),pt(r-.05,b,y+h)],iron)
          for(const end of [a,b]){
            quad([pt(r-.05,end,y+.11),pt(r+.05,end,y+.11),
              pt(r+.05,end,y+1.31),pt(r-.05,end,y+1.31)],iron)
            if(end===a||j===6)panel(end-.0013,end+.0013,y,y+1.31,r+.057,r+.057,iron)
          }
          if(j===1||j===4){
            const ink='#273f59'
            for(const sign of [-1,1])quad([
              pt(r+.062,t-side*.011,y+.70),
              pt(r+.062,t-side*.003,y+.70),
              pt(r+.062,t+side*.011,y+.70+.25*sign),
              pt(r+.062,t+side*.003,y+.70+.25*sign)],ink)
          }
          frontage(x,z,y,.973,1.31,.13,t,'screen')
        }
      }
    }
    // The tall freestanding information blade at the west end of the
    // stair. Position inferred from the Groupe H approach photograph.
    // Remain beyond the treads and well to the side of the ramp mouth.
    {
      const t=-.60,[x,z]=polar(23.62,t),[X,Z]=world(x,z)
      const y=ground(X,Z)-base,angle=-.22,c=cos(angle),s=sin(angle)
      const p=(u,h,v)=>[x+u*c+v*s,y+h,z-u*s+v*c]
      function slab(w,lo,hi,back,front,ink,edge){
        const l=-w/2,r=w/2
        quad([p(l,lo,front),p(r,lo,front),p(r,hi,front),p(l,hi,front)],ink)
        quad([p(r,lo,back),p(l,lo,back),p(l,hi,back),p(r,hi,back)],edge)
        for(const u of [l,r])quad([p(u,lo,back),p(u,lo,front),p(u,hi,front),p(u,hi,back)],edge)
        for(const h of [lo,hi])quad([p(l,h,back),p(r,h,back),p(r,h,front),p(l,h,front)],edge)
      }
      slab(1.16,-.18,.15,-.28,.28,'#797971','#585855')
      slab(1.04,.15,3.58,-.11,.11,'#747f87','#43484b')
      slab(.88,2.57,3.46,.111,.122,'#398675','#2d574e')
      const map=document.createElement('canvas')
      map.width=256;map.height=768
      const ctx=map.getContext('2d')
      if(ctx){
        ctx.fillStyle='#f5faf6';ctx.textAlign='center'
        ctx.font='bold 68px sans-serif';ctx.fillText('i',128,117)
        ctx.strokeStyle='#f5faf6';ctx.lineWidth=6
        ctx.beginPath();ctx.arc(128,96,68,0,tau);ctx.stroke()
        ctx.font='bold 48px sans-serif';ctx.fillText('CERN',128,299)
        ctx.font='32px sans-serif'
        for(const n of [0,1]){
          const h=398+n*80
          ctx.fillText('Globe '+n,92,h)
          ctx.beginPath();ctx.moveTo(174,h-11);ctx.lineTo(218,h-11)
          ctx.moveTo(200,h-28);ctx.lineTo(218,h-11);ctx.lineTo(200,h+6);ctx.stroke()
        }
        const tex=new T.CanvasTexture(map)
        tex.colorSpace=T.SRGBColorSpace
        const g=new T.PlaneGeometry(.94,3.02)
        const m=new T.MeshStandardMaterial({map:tex,transparent:true,depthWrite:false,roughness:.83})
        const face=new T.Mesh(g,m)
        face.rotation.y=yaw+angle;face.position.set(...place(...p(0,2,.129)))
        g.addEventListener('dispose',()=>{m.dispose();tex.dispose()})
        k.parent.add(face)
      }
      frontage(x,z,y-.18,1.16,3.76,.56,angle,'sign')
    }
    // Lamella ceiling over the entrance and both initial ramp landings.
    // The outer eave joins the existing girder, the inner edge returns over
    // the sliding tracks. The door and its pocket are clear up to 3.30 m.
    for(let j=-12;j<12;j++){
      const a=j*.026,b=a+.026,t=(a+b)/2
      const shade=['#a46a3d','#a4683b','#945a30','#b67942'][Math.abs(j)%4]
      const board=(r,R,y,tint)=>quad([pt(r,a,y),pt(R,a,y),pt(R,b,y),pt(r,b,y)],tint)
      board(15.05,19.62,3.59,shade)
      board(15.05,19.62,3.78,wood)
      panel(a,b,3.59,3.78,15.05,15.05,edge)
      for(const r of [15.47,17.54,19.42]){
        board(r,r+.14,3.42,edge)
        panel(a,b,3.42,3.59,r,r,wood)
        panel(a,b,3.42,3.59,r+.14,r+.14,oak)
      }
      if(j%3===0||j===11){
        const u=j===11?b-.005:a
        for(const k of [u,u+.005])quad([pt(15.18,k,3.46),pt(19.58,k,3.46),
          pt(19.58,k,3.59),pt(15.18,k,3.59)],edge)
        quad([pt(15.18,u,3.46),pt(19.58,u,3.46),pt(19.58,u+.005,3.46),
          pt(15.18,u+.005,3.46)],oak)
      }
      if(j===-12||j===11){
        const u=j<0?a:b
        quad([pt(15.05,u,3.59),pt(19.62,u,3.59),pt(19.62,u,3.78),pt(15.05,u,3.78)],edge)
      }
      if(k.store){
        const [X,Z]=world(...polar(17.335,t))
        k.store.add(k.solid(origin.x+X,origin.z+Z,.256,2.285,yaw+t,
          origin.y+base+3.42,origin.y+base+3.78,'smooth',{noGrip:true}))
      }
    }
    // © swisstopo SWISSIMAGE z20 541927/372061, also north tile y<0.
    // Southeast fork from the ring to the sculpture. No raised walk deck.
    {
      const tile=(u,v,lift)=>street((104.28+u)*.103267,(233.92+v)*.103267,lift)
      const band=(rows,n,h,tones)=>{
        for(let j=1;j<rows.length;j++){
          const a=rows[j-1],b=rows[j]
          const p=(t,i)=>tile(a[i]+(b[i]-a[i])*t,a[i+1]+(b[i+1]-a[i+1])*t,h)
          for(let m=0;m<n;m++){
            const l=m/n,r=(m+1)/n
            quad([p(l,0),p(r,0),p(r,2),p(l,2)],tones[(j-1)%tones.length])
          }
        }
      }
      // Each pair spans the visible path. The fork meets the arc at
      // r=30.05 and skirts the two southern tree basins.
      const pale=['#c5c1b2','#cbc9bd','#d5cfc0']
      band([[78,-7,96,-23],[111,5,121,-16],[149,20,157,-2],
        [183,33,191,11],[218,46,226,24],[252,59,260,37]],5,.049,pale)
      const bend=[]
      for(let i=0;i<=20;i++){
        const a=.04+i*.035
        bend.push([310*cos(a)-104.28,310*sin(a)-233.92,
          328*cos(a)-104.28,328*sin(a)-233.92])
      }
      bend.push([146,-7,166,1])
      band(bend,2,.046,pale)
      // Planted crescent between apron and curved outer walk.
      const seam=bend.slice(0,-1).map(([x,z])=>[
        (x+104.28)*.94-104.28,(z+233.92)*.94-233.92,x,z])
      band(seam,2,.024,['#647251','#60614c','#72775d'])
      // The eastern walk follows the long facade back to the gravel
      // clearing. Stop at the extent of the surveyed patch.
      band([[238,53,258,61],[223,91,243,99],[205,135,225,143],
        [189,177,209,185],[174,215,194,223],[160,250,180,258]],6,.059,pale)
      const lawn=['#647251','#60614c','#676f50','#72775d']
      for(let i=0;i<9;i++){
        const strip=[]
        for(let j=0;j<=12;j++){
          const t=j/12
          const edge=w=>[80+w*17.4-t*24, -5+w*7.1+t*113]
          strip.push([...edge(i),...edge(i+1)])
        }
        band(strip,1,.017,lawn)
      }
      // Elliptical court flattened against the sidewalk. Subdivide to
      // follow grade around the footings, including the walk-in neck.
      const gravel=['#d2c5b1','#dfd2bc','#e1d4be','#c8b9a3','#d1c4b0']
      const rim=[[137,128],[140,106],[151,84],[166,72],[182,70],
        [202,72],[222,80],[225,86],[215,112],[205,139],
        [198,157],[180,164],[164,165],[147,159],[139,147]]
      for(let i=0;i<rim.length;i++){
        const section=[]
        for(let j=0;j<=7;j++){
          const edge=([x,z])=>[182+(x-182)*j/7,121+(z-121)*j/7]
          section.push([...edge(rim[i]),...edge(rim[(i+1)%rim.length])])
        }
        band(section,1,.045,gravel.slice(i%3))
      }
      // Small planting circles in the lawn alongside the two forks.
      for(const [u,v,r,ink] of [[87,14,12,'#d1ba8d'],[133,33,12,'#ae9579'],[144,196,15,'#bea082']]){
        const edge=t=>tile(u+r*cos(t),v+r*sin(t),.057)
        for(let j=0;j<16;j+=2)quad([tile(u,v,.057),edge(j*PI/8),
          edge((j+1)*PI/8),edge((j+2)*PI/8)],ink)
      }
    }
    // Gayle Hermick, Wandering the Immeasurable. CERN inauguration
    // photograph DSC_0945 and SWISSIMAGE 541927/372061. Estimated sweep.
    {
      const steelRibbon=new T.CatmullRomCurve3([
        [-1.03,-.38,1.05],[-1.42,1.55,1.1],[-2.26,5.8,1.18],
        [-2.14,8.63,1.15],[-.98,10.34,.95],[.65,10.72,.74],
        [2.18,9.42,.72],[2.64,7.51,.83],[1.98,5.31,.88],
        [.17,4.56,.21],[-1.42,4.51,-.86],[-2.36,5.37,-1.36],
        [-2.48,6.98,-1.47],[-1.29,8.01,-1.5],[.54,8.14,-1.47],
        [1.89,7.58,-1.34],[2.02,5.9,-1.32],[1.11,3.46,-1.1],
        [.72,1.33,-.93],[.94,-.38,-.86]
      ].map(p=>new T.Vector3(...p)))
      const e=290.28*.103267,d=363.92*.103267,datum=street(e,d,0)[1]
      const angle=yaw+.5,U=cos(angle),V=sin(angle)
      const [cx,,cz]=street(e,d,0)
      const xyz=(p,scale)=>[cx+U*p.x+V*p.z,datum+p.y*scale,cz-V*p.x+U*p.z]
      const rows=[],count=144
      let top=0
      for(let i=0;i<=count;i++){
        const f=i/count,p=steelRibbon.getPointAt(f),t=steelRibbon.getTangentAt(f)
        const normal=new T.Vector3(t.y,-t.x,0).normalize()
        const side=normal.clone().cross(t).normalize()
        const twist=.73*sin(f*PI*4)+.24*sin(f*PI*8)
        side.applyAxisAngle(t,twist)
        normal.applyAxisAngle(t,twist)
        const corner=(w,r)=>p.clone().addScaledVector(side,w*.86).addScaledVector(normal,r*.115)
        const row=[corner(-1,1),corner(1,1),corner(1,-1),corner(-1,-1)]
        for(const v of row)top=Math.max(top,v.y)
        rows.push(row)
      }
      const scale=11/top
      // Fit the centreline to CERN's 37 m developed length while retaining
      // the crest and both distinct returns. Keep the plate width intact.
      const axis=rows.map(r=>r[0].clone().lerp(r[2],.5))
      let lo=.65,hi=1.15
      for(let j=0;j<13;j++){
        const q=(lo+hi)/2
        let length=0
        for(let i=1;i<axis.length;i++){
          const a=axis[i-1],b=axis[i]
          length+=hypot((a.x-b.x)*q,(a.y-b.y)*scale,a.z-b.z)
        }
        if(length<37)lo=q
        else hi=q
      }
      for(let i=0;i<rows.length;i++)for(const p of rows[i]){
        p.x+=axis[i].x*((lo+hi)/2-1)
        if(p.y<1.8){
          const [x,,z]=xyz(p,scale),[X,Z]=world(x,z)
          const weight=1-Math.max(0,p.y)/1.8
          p.y+=(ground(X,Z)-base-datum)*weight/scale
        }
      }
      const verts=[],uv=[],tri=[]
      for(let j=0;j<4;j++){
        const start=verts.length/3
        for(let i=0;i<=count;i++){
          for(let m=0;m<2;m++){
            verts.push(...xyz(rows[i][(j+m)%4],scale))
            uv.push(j%2 ? .005 : (j===0 ? .475 : .975)-.45*m,i/count)
          }
          if(i){
            const a=start+2*i
            tri.push(a-2,a,a-1,a,a+1,a-1)
          }
        }
      }
      // Use the swept cross section for contact instead of closing the
      // entire court. Store each low slice in the Globe's local frame.
      for(let i=0;i<count;i++){
        const pts=[...rows[i],...rows[i+1]].map(p=>xyz(p,scale))
        const bottom=Math.min(...pts.map(p=>p[1])),high=Math.max(...pts.map(p=>p[1]))
        if(bottom>datum+3.2)continue
        const t=Math.atan2(pts[0][2]-pts[1][2],pts[1][0]-pts[0][0])
        const a=cos(t),b=sin(t)
        const span=values=>{
          const l=Math.min(...values),h=Math.max(...values)
          return [(l+h)/2,h-l]
        }
        const [u,w]=span(pts.map(([x,,z])=>a*x-b*z))
        const [v,depth]=span(pts.map(([x,,z])=>b*x+a*z))
        frontage(a*u+b*v,a*v-b*u,bottom,w,high-bottom,depth,t,'art')
      }
      const g=new T.BufferGeometry()
      g.setAttribute('position',new T.Float32BufferAttribute(verts,3))
      g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
      g.setIndex(tri);g.computeVertexNormals()
      const steel=new T.MeshStandardMaterial({color:'#b9c1c8',roughness:.29,
        metalness:.38,side:T.DoubleSide})
      // Original abbreviated etching study, not a facsimile. Reserve
      // separate atlas columns for discovery text and mathematical symbols.
      const sheet=document.createElement('canvas')
      sheet.width=512;sheet.height=2048
      const ink=sheet.getContext('2d')
      if(ink){
        ink.fillStyle='#f4f5f4';ink.fillRect(0,0,512,2048)
        ink.fillStyle='#ded6c0';ink.fillRect(256,0,256,2048)
        ink.textAlign='center'
        for(let j=0;j<396;j++){
          const y=2032-j*5.1
          ink.fillStyle=j%4?'#879099':'#68727c'
          for(let n=0;n<9;n++)ink.fillRect(23+n*23,y,7+(j*7+n*3)%14,1.2)
        }
        ink.fillStyle='#323c45';ink.font='16px serif'
        ink.fillText('ARCHIMEDES',128,1598)
        ink.fillText('A. EINSTEIN   ·   1905',128,498)
        ink.font='italic 29px serif'
        ink.fillText('a² + b² = c²',384,1690)
        ink.fillText('E = mc²',384,498)
        ink.strokeStyle='#777469';ink.lineWidth=1.2
        for(let j=0;j<16;j++){
          const y=76+123*j
          if(abs(y-498)<56||abs(y-1690)<56)continue
          ink.beginPath()
          for(let n=0;n<8;n++){
            const x=290+n*26,h=y+24*sin(n*3.5+j*4)
            ink.lineTo(x,h);ink.fillRect(x-2,h-2,4,4)
          }
          ink.stroke()
        }
        steel.map=new T.CanvasTexture(sheet)
        steel.map.colorSpace=T.SRGBColorSpace
      }
      const work=new T.Mesh(g,steel)
      work.position.set(...place(0,0,0));work.rotation.y=yaw
      work.name='Wandering the Immeasurable · Gayle Hermick'
      work.castShadow=work.receiveShadow=true
      g.addEventListener('dispose',()=>{steel.map?.dispose();steel.dispose()})
      k.parent.add(work)
    }
    const geo=new T.BufferGeometry()
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3))
    geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
    geo.setIndex(indices);geo.computeVertexNormals()
    const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.87})
    const mesh=new T.Mesh(geo,mat)
    mesh.position.set(...place(0,0,0));mesh.rotation.y=yaw
    mesh.castShadow=mesh.receiveShadow=true
    geo.addEventListener('dispose',()=>mat.dispose())
    k.parent.add(mesh)
    leaves=[-1,1].map(side=>{
      const group=new T.Group()
      const pane=new T.MeshStandardMaterial({color:'#86b7ca',transparent:true,opacity:.36,depthWrite:false})
      const trim=new T.MeshStandardMaterial({color:iron})
      function piece(x,y,w,h,m){
        const g=new T.BoxGeometry(w,h,.08),part=new T.Mesh(g,m)
        part.position.set(x,y,0);group.add(part)
        if(y===1.625&&x===0)g.addEventListener('dispose',()=>{pane.dispose();trim.dispose()})
      }
      piece(0,1.625,1.94,3.19,pane)
      for(const q of [-1,1])piece(.97*q,1.625,.06,3.25,trim)
      for(const y of [.06,1.06,3.19])piece(0,y,2,.1,trim)
      group.rotation.y=yaw;k.parent.add(group)
      return ()=>group.position.set(...place(side*leafCentre(),0,sill))
    })
    leaves.forEach(f=>f())
  }
  function place(x,y,z){const [X,Z]=world(x,z);return [X,base+y,Z]}
  return {id,name,plans,door,entryId,approach:9,pitch:-.18,
    wall(){},splitContact(){return true},
    tickEntry(){
      const p=G.player?.pos
      if(!origin||!p)return
      const [x,z]=local(p.x-origin.x,p.z-origin.z)
      // On stream-in, do not close a panel through a player already on the sill.
      if(abs(z-sill)<.55&&abs(x)<clear/2&&abs(feet())<2&&slide<1){
        slide=1;leaves.forEach(f=>f());return
      }
      const open=abs(x)<4.6&&abs(z-sill)<3.8&&abs(feet())<2
      const next=Math.min(1,Math.max(0,slide+(open?1:-1)*Math.min(.06,G.time.dt||0)*2.4))
      if(next!==slide){slide=next;leaves.forEach(f=>f())}
    },
    blockedAt(X,Z){
      const [x,z]=local(X,Z),y=feet()
      if(hypot(x,z)>56)return false
      if(abs(x)>3&&apronStops.some(p=>p.y<y+1.7&&p.y+p.h>y+.24&&within(x,z,p)))return true
      if(y<3.25&&y> -1.7&&abs(z-sill)<.12&&abs(abs(x)-leafCentre())<=clear/4+.015)return true
      return hits.some(p=>p.kind!=='deck'&&p.kind!=='step'&&p.y<y+1.7&&p.y+p.h>y+.24&&within(x,z,p))
    },
    walkAt(X,Z){
      if(!origin)return
      const [x,z]=local(X,Z),y=feet()
      if(z>=20&&z<=24&&abs(x)<2.5&&abs(y)<1.5)return base+(ground(X,Z)-base)*(z-20)/4
      if(abs(x)>3&&hypot(x,z)<22.35){
        for(const p of apronSteps)if(within(x,z,p)&&abs(y-p.y-p.h)<1.2)return base+p.y+p.h
      }
      const h=surface(x,z,y)
      if(h!=null)return base+h
    },
    mapAt(X,Z,height){
      if(!origin)return
      const [x,z]=local(X,Z),h=surface(x,z,height+ground(dx,dz)-base)
      if(h==null||z>sill&&abs(x)<clear/2)return
      const n=h>=rise/2?1:0,plan=plans[n]
      return {id:plan.id,name,plans,x,z,planAngle:-yaw,outline:true,
        room:hypot(x,z)>15?'Rampe':plan.rooms[0].name,obstacles:obstacles[n]}
    },
    interior(b,k){
      ground=k.ground;origin=k.offset;base=ground(dx,dz)+.035
      shell(k);posters(k)
      if(!k.store)return
      for(const p of hits){
        const [X,Z]=world(p.x,p.z),y=base+origin.y+p.y
        k.store.add(k.solid(origin.x+X,origin.z+Z,p.w/2,p.d/2,yaw+p.t,y,y+p.h,
          'smooth',{noGrip:true,stair:p.kind==='step'}))
      }
      for(const [x,z] of chairs){
        const m=new k.T.Matrix4().makeRotationY(yaw+PI).setPosition(...place(x,rise,z))
        addBench(k.parent,m,origin,{get inside(){return abs(feet()-rise)<.25}})
      }
    },
    roof(b,cap,{box}){
      const y=base??b.base
      for(const p of parts){
        const [X,Z]=world(p.x,p.z)
        box(X,y+p.y+p.h/2,Z,p.w,p.h,p.d,yaw+p.t,p.color)
      }
      return {clipped:true,height(X,Z){
        const r=hypot(...local(X,Z)),R=1129/54
        return y+27-R+Math.sqrt(Math.max(0,R*R-r*r))
      },contactBounds:{underside:y+22.3,top:y+27}}
    },
    drawElevation(b,{i}){
      if(i===0&&!b.doors.some(d=>d.id===entryId))b.doors.push({...door,y:base??b.base})
      return true
    }}
}
