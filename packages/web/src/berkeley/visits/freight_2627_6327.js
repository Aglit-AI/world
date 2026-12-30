// map-ref: freight-43155311-addison
// Q142 v10 owns the entire frontage and its .59 entrance anchor. OSM way
// 43155311, 2020 Addison St, south side despite streetPilot's "north" comment.
// https://wonglogan.com/the-freight-salvage-music-preservation-center
// https://www.livedesignonline.com/excellence-awards/freight-salvage
// 2009 conversion, 20 ft retained shop depth, trusses and reclaimed timber.
// Venue's published photo descriptions (PDF images unavailable here):
// https://thefreight.org/app/uploads/2023/03/FINAL-Impact-Report-2019-2021.pdf#page=5
// https://thefreight.org/app/uploads/2026/09/Freight_ImpactReport25_FINAL.pdf#page=3
// https://thefreight.org/about/rentals/
// https://thefreight.org/resources/
// https://olli.berkeley.edu/sites/default/files/files/docs/freight_seatingchart_hearingloop.pdf
// Published seating plan covers the hall only. Adjacent lobby and bar documented,
// counter offsets, seating, operable glass, graphic panels, heights and grade
// inferred. House section and service partitions fitted to the mapped envelope.
import {handmade} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
import {LANTERN} from '../../characters/look/palette.js'
const id='freight-43155311',name='Freight & Salvage'
const source='https://thefreight.org/about/rentals/'
const W=9,D=6.096,H=4.1,A=4
const oak='#a96037',fir='#c78951',coal='#352f2b',brick='#944731',cream='#ffe6ba'
function inside(x,z,ring){
  let yes=false
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<(u-a)*(z-b)/(v-b)+a)yes=!yes
  }
  return yes
}
// 2030–2040 Addison · retain the two independently registered elevations.
// https://seagateprop.com/property/2030-40-addison/
function addisonFronts(data){
  function finish(way,levels,span,ratio,detail,adapt){
    let host
    for(const cell of data.cells.values())for(const b of cell.houses){
      if(b.campusArt?.site?.way!==way)continue
      if(host&&host!==b)return
      host=b
    }
    if(!host||host.hidden||host.part||host.model||host.authored||host.protected||!host.anchor)return
    const art=host.campusArt,site=art.site
    if(art.interior||art.drawElevation||art.addisonReturn||site.levels!==levels||
       site.door!==ratio||typeof site.paint!=='function')return
    const face=art.faces?.get(host.entryEdge)
    if(face?.face!==0||Math.abs(Math.hypot(face.a[0]-face.c[0],face.a[1]-face.c[1])-span)>.7)return
    // Never mutate the pilot's shared catalogue or its entry callback.
    art.site={...site,paint(ctx){
      if(adapt&&adapt(ctx,site))return
      site.paint(ctx)
      if(detail&&ctx.face===0&&Number.isFinite(ctx.door)&&ctx.H>4.65)detail(ctx)
    }}
    art.addisonReturn=true
  }
  // Berkeley Rep School of Theatre. Same Q122 building, entry and datum.
  // https://berkeleyplaques.org/plaque/golden-sheaf-bakery-annex/
  // https://old.berkeleyheritage.com/berkeley_landmarks/golden_sheaf.html
  function bakery(ctx,original){
    const {block,p,quad,tri,l,H,door}=ctx
    if(ctx.face!==0||!Number.isFinite(door)||!p||!quad||!tri||
       Math.abs(H-10.8)>.55||original.colour!=='#a55539')return false
    const clay='#a34e35',burnt='#773c2e',terra='#c37750',sun='#dda579'
    const metal='#342e2b',pane='#38474a',left=.59,bay=(l-2*left)/3
    const spring=H-2.77,sill=4.83,r=bay*.165
    // Retain Q122 field, door trim and cap. Replace the four generic
    // display bays and loft bands with the three documented pairs.
    original.paint({...ctx,block(x,y,d,w,h,t,col){
      if(w<l-.01&&t===.09){
        if(y>4.05&&y<H-1)return
        if(y<3&&!(d===.19&&w===.12))return
      }
      block(x,y,d,w,h,t,col)
    }})
    for(let j=0;j<3;j++){
      const center=left+(j+.5)*bay
      block(center,sill-.13,.19,bay-.55,.26,.25,burnt)
      block(center,sill-.046,.28,bay-.46,.092,.29,terra)
      for(const k of [-1,1]){
        const x=center+k*bay*.201
        const arc=(i,radius,d)=>p(x-radius*Math.cos(i*Math.PI/12),spring+radius*Math.sin(i*Math.PI/12),d)
        block(x,(sill+spring)/2,.107,2*r,spring-sill,.092,pane)
        for(let n=0;n<12;n++){
          tri(arc(n,r,.153),arc(n+1,r,.153),p(x,spring,.153),pane)
          quad(arc(n,r,.225),arc(n,r+.125,.225),arc(n+1,r+.125,.225),arc(n+1,r,.225),n%2?clay:terra)
          quad(arc(n,r,.153),arc(n,r,.225),arc(n+1,r,.225),arc(n+1,r,.153),burnt)
          quad(arc(n,r+.125,.225),arc(n,r+.125,.055),arc(n+1,r+.125,.055),arc(n+1,r+.125,.225),clay)
        }
        for(const side of [-1,1])
          block(x+side*(r+.0625),(sill+spring)/2,.14,.125,spring-sill,.17,clay)
        for(const t of [0,.48,1])block(x,sill+(spring-sill)*t,.184,2*r,.061,.058,metal)
      }
    }
    for(let j=0;j<4;j++){
      const x=left+j*bay,top=H-.94
      block(x,top/2,.205,.48,top,.286,clay)
      block(x,.315,.255,.636,.63,.341,burnt)
      block(x,.69,.268,.695,.12,.374,terra)
      for(const [a,w,h] of [[.45,.54,.16],[.28,.62,.18],[.115,.728,.15]])
        block(x,top-a,.24,w,h,.39,terra)
      block(x,top,.258,.746,.081,.42,sun)
    }
    // NRHP 78000644 section 7. Three ten-foot portals. The school
    // door is off center within the middle opening. Never move its axis.
    for(let j=0;j<3;j++){
      const x=left+(j+.5)*bay,half=j===1?Math.max(1.524,door-x+1.076):1.524
      for(const k of [-1,1]){
        block(x+k*(half+.09),1.58,.153,.18,3.16,.19,clay)
        block(x+k*(half+.042),1.58,.232,.084,3.16,.126,burnt)
      }
      const panel=(a,b)=>{
        if(b-a<.08)return
        const u=(a+b)/2,w=b-a
        block(u,1.552,.113,w,3.104,.099,metal)
        block(u,1.405,.171,w-.073,2.268,.04,pane)
        block(u,2.834,.171,w-.073,.418,.04,'#45545a')
        for(const h of [.247,2.58,3.082])block(u,h,.203,w,.062,.061,metal)
        if(w>2)for(const k of [-1,1])block(u+k*w/6,1.673,.21,.052,2.846,.063,metal)
      }
      if(j===1){
        panel(x-half,door-1.076)
        panel(door+1.076,x+half)
      }else panel(x-half,x+half)
      block(x,3.343,.175,bay-.48,.434,.219,burnt)
      for(let m=-5;m<=5;m++){
        const w=(bay-.52)/11
        block(x+m*w,3.343,.288,w-.009,.391,.067,clay)
      }
      block(x,3.351,.339,.27,.555,.118,terra)
      block(x,3.582,.365,.364,.112,.132,sun)
    }
    // Baked-clay entablature and standing wheat above the center bay.
    const mid=l/2
    block(mid,H-.892,.31,l-.18,.126,.34,burnt)
    block(mid,H-.799,.343,l-.076,.079,.371,terra)
    block(mid,H-.071,.204,l-.016,.148,.325,terra)
    block(mid,H+.056,.158,bay+.52,.136,.496,burnt)
    block(mid,H+.175,.187,bay+.287,.117,.431,terra)
    block(mid,H+.394,.175,1.28,.336,.42,clay)
    block(mid,H+.637,.175,.96,.161,.417,terra)
    for(let j=-3;j<=3;j++){
      const x=mid+j*.087,h=.158-Math.abs(j)*.024
      block(x,H+.308,.409,.03,.254,.049,sun)
      block(x,H+.434+h/2,.422,.068,h,.061,sun)
    }
    block(mid,H+.301,.449,.628,.062,.044,burnt)
    for(const k of [-1,1])for(let j=0;j<5;j++){
      const h=.243-j*.038
      block(mid+k*(.739+.198*j),H+.231+h/2,.192,.198,h,.332,clay)
    }
    return true
  }
  finish(655106600,2,13.90,.54,undefined,bakery)
  function sash({block,H,l,site},metal,stone){
    const pitch=(H-4.65)/(site.levels-1),step=l/5
    const w=(step-.28)*.74,h=pitch*.62
    for(let i=0;i<site.levels-1;i++)for(let j=0;j<5;j++){
      const x=(j+.5)*step,y=4.05+pitch*(i+.5)
      // The pilot pane face is .185. Give its outer frame a return
      // without covering the pane or redrawing the existing center stile.
      for(const k of [-1,1])
        block(x+k*(w/2+.029),y,.195,.058,h+.032,.14,metal)
      block(x,y+h/2+.045,.205,w,.09,.148,metal)
      block(x,y-h/2+.014,.221,w,.04,.112,metal)
      block(x,y-h/2-.131,.235,w+.215,.046,.216,stone)
    }
  }
  finish(43155312,7,15.96,.49,ctx=>{
    const {block,H,l,door}=ctx
    sash(ctx,'#3e494e','#bfb7ac')
    // Shadow joint, metal cap and turned corners follow the actual run.
    block(l/2,H-.278,.245,l-.04,.031,.134,'#5b514d')
    block(l/2,H+.046,.037,l-.012,.092,.584,'#cec6b8')
    for(const k of [-1,1]){
      block(l/2+k*(l/2-.061),H-.162,.303,.122,.324,.052,'#d8cfc0')
      block(door+k*.989,1.505,.288,.079,2.90,.101,'#536269')
    }
    // Colliers, 2030 Addison, street photograph p1.
    const ink='#233e56'
    block(door,3.355,.346,2.59,.51,.238,ink)
    block(door,3.617,.36,2.67,.036,.27,'#a7a29c')
    const digits=[['111','001','111','100','111'],['111','101','101','101','111'],
      ['111','001','111','001','111']]
    // Along the south curb increasing span runs screen-left from Addison.
    ;[0,1,2,1].forEach((n,i)=>digits[n].forEach((row,j)=>{
      for(const run of row.matchAll(/1+/g))
        block(door-(i-1.5)*.313-(run.index+run[0].length/2-1.5)*.067,
          3.355+(2-j)*.067,.474,run[0].length*.067,.067,.022,'#ede9dc')
    }))
  })
  finish(43155313,3,14.54,.32,ctx=>{
    const {block,H,l,door}=ctx
    sash(ctx,'#394c54','#b9b4aa')
    // Q111's existing 3.34 x .90 canopy has a 3.31 soffit and .92 nose.
    // Fold the edge back to the jamb line, leaving the pilot door untouched.
    block(door,3.44,.948,3.38,.206,.056,'#354750')
    block(door,3.584,.544,3.426,.032,.918,'#b6b7b1')
    block(door,3.334,.984,3.37,.024,.038,'#ac8661')
    for(const k of [-1,1]){
      block(door+1.681*k,3.44,.469,.022,.222,.898,'#38484c')
      block(door+1.393*k,3.286,.555,.091,.048,.704,'#364550')
      block(door+.704*k,3.292,.668,.273,.187,.036,'#242f34')
      block(door+.704*k,3.267,.668,.196,.117,.014,LANTERN)
    }
    // Deepen the low parapet, keeping the projecting original panel.
    block(l/2,H+.051,.045,l-.012,.102,.566,'#c7c6bf')
    for(const [a,b] of [[0,door-1.67],[door+1.67,l]]){
      if(b-a<.2)continue
      block((a+b)/2,H-.357,.251,b-a-.012,.086,.14,'#65544b')
      block((a+b)/2,H-.522,.193,b-a-.012,.088,.224,'#b3aca1')
    }
    for(const k of [-1,1])
      block(door+k*1.636,H-.47,.463,.059,.527,.046,'#b5aca1')
    block(door,H-.182,.307,3.383,.036,.392,'#d2cec4')
  })
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  addisonFronts(data)
  const matches=[]
  for(const cell of data.cells.values())for(const b of cell.houses)
    if(b.campusArt?.site?.way===43155311)matches.push({cell,b})
  if(matches.length!==1)return
  const [{cell,b}]=matches
  const art=b.campusArt,{site,faces,streetEdges}=art
  if(b.part||b.hidden||b.model||b.authored||b.protected||b.profile||art.interior||art.drawElevation||!b.anchor)return
  const front=[...faces].find(([,p])=>p?.face===0)?.[0],span=faces.get(front)
  if(!span||span.face!==0||b.segments?.[front]>1)return
  const {a,c:end}=span,l=Math.hypot(end[0]-a[0],end[1]-a[1]),at=site.door*l
  if(l<29||l>33)return
  // Local +X west. Positive Z faces Addison. Never use the longest edge
  // recomputed by district.js after the original streetPilot fit.
  const c=(a[0]-end[0])/l,s=(end[1]-a[1])/l,angle=Math.atan2(s,c)
  const {x:X,z:Z}=b.anchor
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  const rings=b.rim.map(r=>r.map(p=>local(...p)))
  const holes=rings.slice(1)
  const within=(x,z)=>inside(x,z,rings[0])&&!holes.some(r=>inside(x,z,r))
  for(const x of [-W,0,W])for(const z of [-.35,-D])if(!within(x,z))return
  const door={...b.anchor,id:id+'-addison',primary:true,normal:angle,length:1.7,thresholdDepth:A}
  const room={id:'lobby',name:'Lobby',kind:'hall',x:-W,z:-D,w:2*W,d:D}
  const features=[{kind:'exit',publicEntry:true,outdoors:true,name:'Addison Street',x:0,z:0,to:[]},
    {kind:'service',name:'Café / bar',x:-5,z:-3.6,to:[]},
    {kind:'service',name:'Box office',x:4.8,z:-3.6,to:[]}]
  const fixed=[],footprints=[],parts=[],blocks=[]
  // Read Q142's own split displays in facade coordinates. Only a full
  // light backed by this lobby can see through to the opposite side.
  const lights=[]
  site.paint({l,H:site.height,door:at,face:0,site,block(x,h,d,w,height){
    if(d===.15&&h===1.66&&height===2.38&&Math.abs(at-x)+w/2<W-.12)
      lights.push({a:x-w/2,b:x+w/2,x:at-x,w,h,height})
  }})
  lights.sort((a,b)=>a.a-b.a)
  const glazingLines=lights.map(p=>[p.x-p.w/2,0,p.x+p.w/2,0])
  const plans=[{id:'1',building:id,floorLabel:'1',y:0,estimated:true,partial:true,revision:9,source,
    rooms:[room],features,doors:[[0,0,1.7,0]],glazingLines,footprints,obstacles:fixed,furniture:[]}]
  function add(x,z,y,w,t,h,color,hit=false){
    const p={x,z,y,w,t,h,color}
    parts.push(p)
    if(hit)contactBox(x,z,y,w,t,h)
  }
  function contactBox(x,z,y,w,t,h){
    blocks.push({x,z,y,w,t,h})
    if(y-h/2>2.6||y+h/2<=.01)return
    const left=Math.max(-W,x-w/2),right=Math.min(W,x+w/2),near=Math.min(0,z+t/2),far=Math.max(-D,z-t/2)
    if(left>=right||near<=far)return
    fixed.push([(left+right)/2,y-h/2,(near+far)/2,right-left,h,near-far])
    footprints.push({kind:h>2?'partition':'furniture',points:[[left,far],[right,far],[right,near],[left,near]]})
  }
  // https://olli.berkeley.edu/sites/default/files/files/docs/freight_seatingchart_hearingloop.pdf
  // https://wonglogan.com/the-freight-salvage-music-preservation-center
  // Common section fitted to OSM 43155311. Keep the foyer and its active
  // track. The west service link uses a separate pair on its own rail.
  const linkX=15.875,linkD=27.45,railD=linkD+.16
  const L=-11.94,R=17.85,B=40.64,M=11.3,U=4.3,ceiling=9.55
  const upper={...plans[0],id:'2',floorLabel:'2',y:U,rooms:[],doors:[],features:[],
    footprints:[],glazingLines:[],obstacles:[],furniture:[]}
  const groundPlan=plans[0],glassPanels=[],upholstery=[],chairs=[],supports=[],upperLights=[]
  groundPlan.doors[0].outdoors=true
  features[0].id=door.id
  const fits=[L,R].every(x=>[.36,D,24,B].every(d=>within(x,-d)))
  const flight=(x,d)=>fits&&x>=15.25&&x<=R&&d>=3.3&&d<=11.7
  const stepY=d=>U*Math.max(0,Math.min(25,1+Math.floor((d-3.3)/.336)))/25
  // The hearing-loop diagram shows a short side stair at the rear
  // of the platform. Its registration to the east wing is fitted.
  const wingD=30,halfGap=.96,wingSteps=[
    [-6.27,-5.81,.17],[-5.81,-5.35,.34]]
  const keyX=-.48,keyD=31.53,benchX=keyX-.57
  // Shared leading edges avoid rounding the 26.4 m seam down a tread.
  const apronSteps=[[26,26.4,.17],[26.4,26.8,.34],[26.8,32.6,.51]]
  const stageY=(x,d)=>{
    if(Math.abs(x)<=5.35&&d>=26&&d<32.6)
      for(const [start,end,h] of apronSteps)if(d>=start&&d<end)return h
    if(Math.abs(d-wingD)<=halfGap)
      for(const [a,b,h] of wingSteps)if(x>=a&&x<b)return h
    return 0
  }
  const levelAt=(x,d,y)=>flight(x,d)?stepY(d):y>U/2?U:fits?stageY(x,d):0
  const findRoom=(f,x,z)=>f.rooms.find(r=>x>=r.x-.00001&&x<=r.x+r.w+.00001&&z>=r.z-.00001&&z<=r.z+r.d+.00001)
  function space(f,key,name,a,b,u,v){
    f.rooms.push({id:key,name,kind:'hall',x:a,z:-v,w:b-a,d:v-u})
  }
  function solidPart(f,x,d,y,w,t,h,color){
    if(color==='glazing')glassPanels.push([x,-d,y,w,t,h])
    else if(color)add(x,-d,y,w,t,h,color)
    blocks.push({x,z:-d,y,w,t,h,level:f.id})
    const bottom=Math.max(f.y,y-h/2)
    if(bottom>=f.y+2.45)return
    const row=[x,bottom,-d,w,h,t]
    fixed.push(row)
    if(f===upper)upper.obstacles.push(row)
    f.footprints.push({kind:h>2?'partition':'furniture',
      points:[[x-w/2,-d-t/2],[x+w/2,-d-t/2],[x+w/2,-d+t/2],[x-w/2,-d+t/2]]})
  }
  function deck(a,b,u,v,y,h,col){
    const x=(a+b)/2,d=(u+v)/2
    add(x,-d,y-h/2,b-a,v-u,h,col)
    supports.push({x,z:-d,y:y-h/2,w:b-a,t:v-u,h})
  }
  const dark='#2e2929',wallColor='#ae8053',brass='#cea962',ivory='#ede4d3'
  function partition(f,side,line,a,b,gaps=[],top=f===upper?ceiling:U-.2,col=wallColor){
    const piece=(l,r,base,finish)=>{
      if(r-l<.001||finish<=base)return
      solidPart(f,side?line:(l+r)/2,side?(l+r)/2:line,(base+finish)/2,
        side?.15:r-l,side?r-l:.15,finish-base,col)
    }
    for(const m of gaps){
      piece(a,m-.93,f.y,top)
      piece(m-.93,m+.93,f.y+2.63,top)
      for(const k of signs)add(side?line:m+k*.9,side?-m-k*.9:-line,f.y+1.315,
        side?.21:f===groundPlan&&line===linkD?.10:.06,side?.06:.21,2.63,coal)
      f.doors.push([side?line:m,side?-m:-line,side?0:1.8,side?1.8:0])
      a=m+.93
    }
    piece(a,b,f.y,top)
  }
  function placeSeat(f,x,d,y,dir,tone,usable=true,aisle=0){
    upholstery.push([x,d,y,dir])
    add(x,-d,y+.43,.498,.458,.115,tone)
    add(x,-d+dir*.20,y+.684,.50,.086,.446,tone)
    for(const k of signs){
      add(x+.221*k,-d,y+.20,.043,.34,.40,iron)
      add(x+.245*k,-d,y+.553,.027,.033,.32,iron)
      add(x+.245*k,-d,y+.695,.047,.41,.043,oak)
    }
    solidPart(f,x,d,y+.46,.55,.51,.92)
    if(usable||aisle)chairs.push([x,d,y,dir,f,aisle])
  }
  function light(f,x,d,h){
    const cap=f===upper||d>D&&x<M&&d<32.6?ceiling:U-.2
    add(x,-d,(cap+h)/2,.045,.045,cap-h,coal)
    add(x,-d,h,.59,.59,.12,brass)
    add(x,-d,h-.084,.51,.51,.05,LANTERN)
    ;(f===upper?upperLights:lamps).push([x,h-.14,-d])
  }
  add(0,-D/2,-.15,W*2,D,.3,'#b4987a',true)
  add(0,-D/2,H+.1,W*2,D,.2,oak,true)
  add(0,-D,H/2,W*2,.18,H,brick,true)
  const signs=[-1,1]
  for(const k of signs){
    if(fits)partition(groundPlan,true,k*W,0,D,[2.93],H,brick)
    else add(k*W,-D/2,H/2,.18,D,H,brick,true)
    const edge=k<0?l-at:at
    // Non-grippable wall contact includes the fixed glass plane.
    add(k*(edge+.85)/2,0,H/2,edge-.85,.35,H,coal,true)
    add(k*.894,.13,1.35,.088,.31,2.7,site.trim)
  }
  add(0,0,(H+2.7)/2,1.7,.26,H-2.7,coal,true)
  add(0,.16,2.76,1.88,.32,.12,site.trim)
  for(let n=0;n<36;n++)add(-8.75+n*.5,-D/2,.002,.012,D,.004,'#876349')
  for(const x of [-8,-4,0,4,8]){
    add(x,-D/2,3.94,.22,D,.32,coal)
    add(x,-D/2,3.82,.26,D,.11,fir)
  }
  const lamps=[]
  for(const z of [-1.65,-4.47]){
    add(0,z,3.67,18,.19,.21,oak)
    for(const x of [-6,-2,2,6]){
      add(x,z,3.34,.025,.025,.59,coal)
      add(x,z,3,.44,.44,.22,'#994728')
      add(x,z,2.88,.39,.39,.045,LANTERN)
      lamps.push([x,2.81,z])
    }
  }
  // The upper bottle row reaches 2.215 m. Keep the entire cafe panel clear.
  const cafeY=2.72
  for(const [x,w] of [[-5.12,6.26],[4.86,4.66]]){
    add(x,-5.31,.52,w,1.38,1.04,oak,true)
    add(x,-5.31,1.08,w+.12,1.51,.085,coal,true)
    for(let n=.12;n<w;n+=.18)add(x-w/2+n,-4.59,.54,.09,.07,.96,fir)
    add(x,-5.05,1.32,.07,.11,.4,coal)
    add(x,-5.05,1.54,.51,.09,.32,coal)
    add(x,-5.97,x<0?cafeY:2.28,w,.09,.73,coal)
  }
  for(const y of [1.45,1.89]){
    add(-6.86,-5.82,y,2.74,.32,.055,fir)
    for(let n=0;n<12;n++){
      const x=-8.05+n*.21,col=['#486553','#984c29','#c79847'][n%3]
      add(x,-5.76,y+.14,.108,.11,.22,col)
      add(x,-5.76,y+.28,.055,.06,.09,col)
      add(x,-5.696,y+.15,.108,.014,.085,cream)
    }
  }
  for(const x of [-3.9,-3.56,-3.22]){
    add(x,-4.96,1.34,.05,.06,.44,'#b6aba3')
    add(x,-4.86,1.53,.06,.24,.074,'#b6aba3')
  }
  const seats=[[-6.82,-.77],[6.82,-.77]]
  for(const [x,z] of seats){
    add(x,z,.225,2.66,.66,.45,oak,true)
    add(x,z,.464,2.7,.68,.05,fir)
    for(let n=-5;n<=5;n++)add(x+.23*n,z,.493,.014,.62,.009,coal)
  }
  for(const k of signs)for(const z of fits?[-1.11,-4.82]:[-2,-3.8]){
    add(k*8.85,z,1.78,.14,1.36,1.92,coal)
    add(k*8.76,z,1.78,.045,1.24,1.8,cream)
    for(let n=-5;n<=5;n++)add(k*8.726,z+.1*n,1.78,.03,.074,.84+.61*Math.cos(n*1.4+z),n%2?brick:oak)
  }
  // Owner: https://thefreight.org/the-nancy-owens-legacy-stage/
  // Temporary flat-floor lobby set, not a surveyed stage or a new room.
  // Movable chair palette after Wong Logan images 08 and 13. Keep the
  // existing floor, both queues, window benches and center aisle intact.
  const listening=[],iron='#322b29',colors=['#b74332','#d69a37','#974536']
  const seatZ=-1.15
  for(const k of signs)for(let i=0;i<3;i++){
    const x=k*(1.66+i*.64),tone=colors[k===1?i:2-i]
    listening.push([x,seatZ,Math.PI])
    for(const t of signs){
      for(const u of signs)add(x+t*.214,seatZ+u*.185,.202,.031,.033,.404,iron)
      add(x+t*.222,seatZ+.205,.632,.032,.036,.472,iron)
      add(x+t*.213,seatZ,.367,.044,.435,.046,iron)
    }
    add(x,seatZ,.429,.498,.451,.113,tone)
    contactBox(x,seatZ,.445,.5,.48,.89)
    add(x,seatZ+.196,.675,.48,.089,.413,tone)
    add(x,seatZ+.202,.875,.455,.09,.027,iron)
    for(const t of signs)add(x+t*.216,seatZ+.147,.676,.009,.007,.34,cream)
  }
  // One loose seat faces back into the room. No rise, wall or staff
  // passage inferred between the established service counters.
  const artistX=.1,artistZ=-5.38
  listening.push([artistX,artistZ,0])
  add(artistX,artistZ,.428,.5,.45,.114,colors[1])
  contactBox(artistX,artistZ,.447,.5,.48,.894)
  for(const t of signs)for(const k of signs)
    add(artistX+t*.205,artistZ+k*.176,.19,.037,.039,.38,iron)
  add(artistX,artistZ-.202,.68,.47,.075,.428,colors[1])
  for(const k of signs){
    const x=artistX+k*.94
    add(x,-5.29,.035,.33,.34,.07,iron)
    add(x,-5.29,.63,.028,.028,1.19,iron)
    contactBox(x,-5.29,.635,.34,.34,1.27)
    add(x,-5.29,1.2,.047,.047,.09,coal)
    add(x-.084*k,-5.29,1.24,.19,.046,.049,iron)
    add(x-.196*k,-5.29,1.24,.083,.066,.066,'#a29c91')
    add(x,-4.47,3.43,.064,.064,.39,iron)
    add(x,-4.47,3.21,.185,.185,.16,coal)
    add(x,-4.47,3.112,.15,.15,.036,LANTERN)
    lamps.push([x,3.05,-4.47])
  }
  features.push({id:'nancy-owens',kind:'service',name:'Nancy Owens Legacy Stage',
    x:artistX,z:-4.24,to:[]})
  if(fits){
    plans.push(upper)
    const g=groundPlan,u=upper
    space(g,'east','House entrance',L,-W,0,D)
    space(g,'west','West foyer',W,R,0,D)
    space(g,'house','Listening room',L,M,D,26)
    space(g,'platform','Stage',-5.35,5.35,26,32.6)
    space(g,'wing-e','East wing',L,-5.35,26,32.6)
    space(g,'wing-w','West wing',5.35,M,26,32.6)
    space(g,'service','Side corridor',M,13.9,D,32.6)
    space(g,'flight','Education stair',13.9,R,D,12)
    space(g,'back','Backstage',L,R,32.6,35.2)
    space(u,'gallery','Classroom gallery',L,M,3.96,D)
    space(u,'landing','Stair landing',M,R,0,14)
    space(u,'overlook','House overlook',M,13.9,14,32.6)
    space(u,'staff','Staff corridor',L,R,32.6,35.2)
    for(const f of plans)f.features.push({kind:'stairs',name:'Education stair',id:'education-flight',
      connectionId:'education-flight',to:[f===g?'2':'1'],x:16.48,z:f===g?-3.46:-11.54})
    deck(L,-W,0,D,0,.3,'#927762')
    deck(W,R,0,D,0,.3,'#927762')
    deck(L,R,D,B,0,.3,'#916d4d')
    deck(L,-W,0,D,U,.2,oak)
    deck(W,15.25,0,D,U,.2,oak)
    deck(M,15.25,D,11.7,U,.2,oak)
    deck(15.25,R,0,3.3,U,.2,oak)
    deck(M,R,11.7,32.6,U,.2,oak)
    deck(L,R,32.6,B,U,.2,oak)
    add((L+R)/2,-B/2,ceiling+.11,R-L,B,.22,dark)
    for(const f of plans){
      for(const x of [L,R])partition(f,true,x,0,B,[],f===g?U:ceiling,brick)
      partition(f,false,B,L,R,[],f===g?U:ceiling,brick)
    }
    partition(u,false,0,L,R,[],ceiling,brick)
    // Return through either foyer without crossing the stage. Same sill,
    // plan opening and trim limits. Jamb intrados are .87 from center.
    const entries=[[L,-W,-10.44],[W,M,10.14]]
    for(const [left,right,x] of entries){
      partition(g,false,D,left,right,[x])
      for(const k of signs){
        // Contact return to the actual reveal instead of the wider block cut.
        solidPart(g,x+k*.90,D,1.315,.06,.21,2.63)
        add(x,-D+k*.126,2.585,1.74,.044,.071,fir)
        add(x,-D+k*.127,2.536,1.62,.033,.019,LANTERN)
        add(x,-D+k*.18,.005,1.73,.049,.01,brass)
        for(const hand of signs){
          const jamb=x+hand*.997
          for(let n=0;n<3;n++)add(jamb+hand*.049*n,-D+k*.096,1.29,
            .037,.037+.009*n,2.56,n===1?oak:fir)
          add(jamb,-D+k*.14,.287,.097,.044,.155,iron)
          add(jamb,-D+k*.166,.309,.066,.012,.071,LANTERN)
        }
      }
      for(let j=0;j<8;j++)add(x,-D+.119-j*.034,.004,1.73,.018,.008,
        j%2?iron:'#554742')
    }
    // Hard seating facing the doors across the east waiting area.
    // Keep the line x=-10.44 clear from the lobby turn to the house.
    for(const x of [-11.39,-10.76,-10.13,-9.50])
      placeSeat(g,x,.76,0,1,colors[x<-10.5?1:0])
    for(let j=0;j<14;j++){
      const d=1.52+j*.284
      add(L+.124,-d,1.69,.072+(j%3)*.019,.241,3.22,[oak,fir,wallColor][j%3])
    }
    partition(g,true,13.9,D,12,[8.4])
    partition(u,false,D,L,M)
    partition(u,true,M,0,3.96)
    partition(g,true,M,D,32.6,[10.4,24.1,30])
    partition(g,false,32.6,L,M,[-8.42,8.4])
    partition(u,false,32.6,L,M)
    partition(g,true,15.25,3.3,11.7,[],U)
    partition(g,false,12,13.9,R)

    for(let i=0;i<25;i++){
      const a=3.3+.336*i,y=stepY(a+.168)
      deck(15.25,R,a,a+.336,y,y,'#785239')
      add(16.55,-a-.024,y+.005,2.41,.047,.01,brass)
      add(17.65,-a-.168,y+.92,.077,.34,.066,iron)
      if(i%2===0)add(17.71,-a-.168,y+.91,.16,.046,.052,iron)
    }
    for(const [x,d,w,t] of [[15.25,7.5,.10,8.4],[16.55,3.3,2.6,.1]]){
      solidPart(u,x,d,U+.53,w,t,1.06,'glazing')
      add(x,-d,U+1.08,w,t,.07,iron)
    }
    // Interior gallery overlooks the tall listening room.
    for(let i=0;i<8;i++){
      const d=D+(i+.5)*(32.6-D)/8,t=(32.6-D)/8
      solidPart(u,M,d,U+.48,.16,t,.96,oak)
      solidPart(u,M,d,U+1.86,.046,t,1.8,'glazing')
      add(M,-d,U+2.76+(ceiling-U-2.76)/2,.16,t,ceiling-U-2.76,coal)
      add(M,-d+t/2,U+1.86,.14,.09,1.8,iron)
    }
    u.glazingLines.push([M,-D,M,-32.6])
    // Keep the roll-through path between the two corridor openings free.
    function westWork(production,d){
      const bench=production?32.18:22.72,dir=production?1:-1
      const X=production?linkX:16.37,w=production?3.18:2.24
      solidPart(g,X,bench,.405,w,.64,.81)
      add(X,-bench,.775,w,.64,.07,fir)
      add(X,-bench+dir*.32,.767,w,.012,.052,oak)
      for(const k of signs){
        add(X+k*(w/2-.12),-bench,.37,.14,.54,.74,iron)
        add(X+k*(w/2-.12),-bench,.06,.23,.62,.12,coal)
      }
      add(X,-bench-dir*.21,.51,w-.24,.075,.19,oak)
      light(g,linkX,d,3.12)
      if(production){
        // Twin near-field workstations. Leave the door-to-door axis open.
        solidPart(g,17.69,d,1.44,.16,3.46,2.88,dark)
        for(let i=-8;i<=8;i++)
          add(17.63,-d+i*.195,1.51,.056,.091,2.49,i%3?oak:fir)
        for(const k of signs){
          const x=X+k*.805
          placeSeat(g,x,30.60,0,1,colors[k<0?0:1])
          add(x,-32.38,1,.083,.085,.38,iron)
          add(x,-32.38,1.32,.95,.09,.54,coal)
          add(x,-32.33,1.32,.88,.012,.47,'#273b43')
          add(x,-32.065,.844,1.01,.36,.068,dark)
          for(let i=0;i<8;i++){
            const u=x+(i-3.5)*.114
            add(u,-32.06,.882,.019,.244,.009,iron)
            add(u,-32.06+.042*((i*3)%5-2),.90,.069,.038,.028,i%4?ivory:brick)
            const h=.05+.039*((i*5+3)%8)
            add(u,-32.32,1.12+h/2,.059,.009,h,i%3?'#75ba9a':brass)
          }
        }
      }else{
        placeSeat(g,X,24.51,0,-1,colors[2])
        add(X,-22.8,.824,1.37,.41,.028,'#335656')
        for(let i=0;i<5;i++){
          add(15.94+i*.21,-22.83,.869,.044,.23,.062,iron)
          add(15.94+i*.21,-22.72,.869,.055,.056,.07,i%2?brass:brick)
        }
        // Stand rack, road cases and recessed metal pulls.
        solidPart(g,17.36,25.91,1.12,.72,2.50,2.24)
        for(const k of signs)for(const j of signs)
          add(17.36+k*.333,-25.91+j*1.22,1.12,.054,.06,2.24,iron)
        for(const h of [.09,2.21])add(17.36,-25.91,h,.72,2.50,.06,oak)
        for(let i=0;i<6;i++){
          const u=17.15+i%2*.26,v=24.82+i*.163,h=1.42+.14*(i%4)
          add(u,-v,.12+h/2,.041,.041,h,iron)
          add(u,-v,.33,.138,.105,.42,coal)
          add(u,-v,h+.1,.225,.052,.051,brass)
        }
        for(let i=0;i<3;i++){
          const h=.443+i*.646
          add(17.36,-26.43,h,.60,1.19,.634,i===1?'#454853':coal)
          for(const k of signs)add(17.36,-26.43,h+k*.29,.64,1.21,.046,iron)
          add(17.05,-26.43,h,.021,.32,.145,dark)
          add(17.03,-26.43,h,.025,.217,.029,brass)
        }
      }
    }
    function furnish(f,x,d,kind){
      const y=f.y
      if(kind==='wc'){
        f.features.push({id:'wc-'+f.id+'-'+d,kind:'restroom',name:'Restroom',x:x-.42,z:-d,to:[]})
        solidPart(f,x+.9,d+.61,y+.205,.69,.84,.41,ivory)
        add(x+.9,-d-.94,y+.67,.64,.21,.54,cream)
        add(x+.9,-d-.51,y+.415,.42,.41,.018,'#796e62')
        solidPart(f,x+.92,d-.78,y+.437,.72,.76,.874,ivory)
        add(x+.92,-d+.78,y+.88,.46,.52,.025,'#81939b')
        add(x+1.2,-d+.78,y+.99,.06,.065,.24,iron)
      }else if(kind==='green'||kind==='dressing'){
        // Keep the doorway axis clear beyond the return. The previous
        // desk was 1.21 m past the sill, directly across both approaches.
        const green=kind==='green'
        solidPart(f,x,40.12,.423,4.48,.72,.846,green?oak:wallColor)
        add(x,-40.12,.876,4.53,.761,.06,green?iron:fir)
        for(const k of signs){
          const work=x+k*1.18
          placeSeat(f,work,38.03,0,1,green?colors[1]:colors[0])
          for(let n=-1;n<=1;n++)add(work+n*.66,-39.742,.47,.57,.024,.67,fir)
          if(green){
            add(work,-40.14,.91,.59,.36,.024,k<0?dark:ivory)
            if(k<0){
              add(work,-40.34,1.05,.046,.05,.28,iron)
              add(work,-40.26,1.18,.046,.20,.052,iron)
            }else{
              add(work,-40.31,1.064,.51,.29,.3,coal)
              add(work,-40.15,1.064,.41,.026,.205,iron)
            }
          }else{
            add(work,-40.514,1.55,1.71,.057,1.06,'#96a6a2')
            for(let n=-2;n<=2;n++)
              add(work+n*.38,-40.44,2.174,.101,.099,.105,LANTERN)
          }
        }
        if(green){
          solidPart(f,x-2.22,36.96,.76,.699,1.74,1.52,coal)
          for(let n=-1;n<=1;n++)add(x-1.866,-36.96+n*.52,.97,.047,.41,.69,oak)
        }else{
          solidPart(f,x+2.35,36.89,.94,.66,1.81,1.88)
          add(x+2.35,-36.89,1.87,.67,1.81,.066,iron)
          for(let n=-3;n<=3;n++)add(x+2.35,-36.89+n*.22,1.08,.57,.169,1.49,colors[(n+3)%3])
        }
      }else if(kind==='store'){
        solidPart(f,x+.94,d,y+1,.6,2.36,2,coal)
        for(let j=0;j<4;j++){
          add(x+.89,-d,y+.12+j*.46,.81,2.39,.058,fir)
          for(const k of signs)add(x+.76,-d+k*.54,y+.33+j*.46,.5,.88,.35,k<0?brick:wallColor)
        }
      }else{
        const office=kind==='office'
        solidPart(f,x,d-1.13,y+.39,1.8,.64,.78,oak)
        add(x,-d+1.13,y+.802,1.87,.69,.044,fir)
        if(office){
          add(x,-d+1.23,y+.94,.09,.12,.3,iron)
          add(x,-d+1.25,y+1.19,.75,.07,.4,dark)
        }else add(x,-d+1.13,y+.92,.61,.31,.17,coal)
        placeSeat(f,x-.46,d+.53,y,-1,colors[1])
        if(!office)placeSeat(f,x+.46,d+.53,y,-1,colors[0])
      }
      light(f,x,d,f.y+3.12)
    }
    for(let i=0;i<6;i++){
      const w=(M-L)/6,a=L+i*w
      space(u,'class-'+i,'Classroom '+(i+1),a,a+w,0,3.96)
      if(i)partition(u,true,a,0,3.96)
      partition(u,false,3.96,a,a+w,[a+w/2])
      furnish(u,a+w/2,1.98,'class')
      add(a+.15,-1.8,U+1.44,.12,1.56,.84,i%2?brick:coal)
    }
    for(const f of plans){
      const start=f===g?12:14,pitch=(32.6-start)/4
      const list=f===g?['Restroom','Restroom','Equipment','Production']:['Meeting room','Office','Office','Restroom']
      for(let i=0;i<4;i++){
        const a=start+i*pitch,d=a+pitch/2
        space(f,'side-'+i,list[i],13.9,R,a,a+pitch)
        partition(f,true,13.9,a,a+pitch,[d])
        if(f===g&&i===3){
          partition(g,false,linkD,13.9,R,[linkX])
          // Match trim intrados with real jamb contacts and the closed pair.
          g.doors[g.doors.length-1]=[linkX,-linkD,1.70,0]
          for(const k of signs)
            solidPart(g,linkX+k*.90,linkD,1.315,.10,.21,2.63)
          add(linkX,-linkD,.003,1.70,.21,.006,brass)
          add(linkX,-railD,2.655,3.64,.15,.13,iron)
          add(linkX,-railD-.079,2.655,3.52,.01,.028,brass)
        }else if(i||f===u)partition(f,false,a,13.9,R)
        if(f===g&&i>=2)westWork(i===3,d)
        else furnish(f,15.88,d,list[i]==='Restroom'?'wc':list[i]==='Equipment'?'store':'office')
      }
      partition(f,false,32.6,13.9,R)
      const names=f===g?['Wardrobe','Green room','Dressing room','Instrument store','Loading store']:
        ['Archive','Staff office','Administration','Staff room','Building services']
      for(let i=0;i<5;i++){
        const w=(R-L)/5,a=L+i*w,x=a+w/2
        space(f,'rear-'+i,names[i],a,a+w,35.2,B)
        partition(f,false,35.2,a,a+w,[x])
        if(i)partition(f,true,a,35.2,B)
        furnish(f,x,37.86,i===0||i===4||i===3&&f===g?'store':i===1&&f===g?'green':i===2&&f===g?'dressing':'office')
      }
      for(const x of [-8,1,10,16])light(f,x,33.85,f.y+3.17)
      for(const d of [8,13.7,19,24,29])light(f,12.55,d,f.y+3.3)
    }
    // Exposed timber braces and narrow acoustic strips beneath the gallery.
    for(let i=0;i<26;i++){
      const x=L+.5+i*.84
      add(x,-D-.14,6.86,.65,.09,4.94,i%3?oak:fir)
    }
    for(let i=0;i<5;i++){
      const x=-8.4+i*4.1
      add(x,-5.86,U+1.55,.19,.24,3.1,oak)
    }
    light(g,-10.42,3,3.2)
    light(g,12.5,2.6,3.2)
    light(u,13.9,2,7.6)
    light(u,16.48,12.69,7.6)
    for(let i=0;i<4;i++)light(u,-9+i*5.9,5,U+3.15)
    // Bamboo stage with its three shallow front rises. Keep the wings
    // https://thefreight.org/sound-specs/ · portable stands and clip lights
    function scoreDesk(x,d,h){
      solidPart(g,x,d,h+.655,.51,.38,1.31)
      add(x,-d,h+.026,.42,.35,.052,iron)
      add(x,-d,h+.55,.031,.031,1.02,iron)
      add(x,-d,h+.71,.057,.057,.09,brass)
      add(x,-d,h+1.074,.504,.037,.32,coal)
      add(x,-d-.051,h+.924,.51,.112,.024,iron)
      for(const k of signs)add(x+k*.112,-d-.024,h+1.064,.216,.01,.252,ivory)
      add(x,-d,h+1.253,.018,.022,.10,iron)
      add(x,-d-.034,h+1.30,.24,.103,.036,coal)
      add(x,-d-.066,h+1.276,.197,.033,.012,LANTERN)
    }
    // West wing setup. Leave the transverse run between both jambs clear.
    for(const k of signs){
      const x=9.65+k*.58
      placeSeat(g,x,28.58,0,-1,colors[k<0?1:0])
      scoreDesk(x,26.96,0)
    }
    light(g,9.65,27.82,3.58)
    // Wheeled splitter rack against the outside of the stage return.
    solidPart(g,5.84,28.18,.566,.79,1.04,1.132)
    for(const k of signs)for(const j of signs)
      add(5.84+k*.30,-28.18+j*.42,.07,.083,.118,.14,iron)
    add(5.82,-28.18,.63,.708,1,.98,coal)
    for(const k of signs)add(5.82,-28.18,.63+k*.476,.74,1.04,.033,iron)
    for(let i=0;i<3;i++){
      const h=.948-i*.184
      add(6.185,-28.18,h,.026,.902,.152,dark)
      for(let j=0;j<8;j++){
        const z=-28.18+(j-3.5)*.107
        add(6.207,z,h,.023,.068,.068,j%2?brass:iron)
        add(6.222,z,h,.011,.044,.044,coal)
      }
    }
    add(6.18,-28.18,.35,.036,.885,.26,iron)
    add(6.21,-28.18,.35,.051,.32,.054,coal)
    // Keep the approach on the existing apron. Guard the exposed side
    // of the second rise without adding a second set of stage stairs.
    // Both exposed ends of the .34 rise need returns. Keep the lateral
    // passage at d30 separate from these short apron guards.
    for(const k of signs){
      solidPart(g,k*5.35,26.4,.745,.093,.8,1.49)
      for(const d of [26.05,26.45,26.75])
        add(k*5.35,-d,.73,.088,.076,1.46,iron)
      for(const h of [.29,.85,1.46])
        add(k*5.35,-26.4,h,.093,.8,.06,h>1?fir:iron)
    }
    features.push({id:'west-apron',kind:'service',name:'Stage steps',x:4.63,z:-26.4,to:[]})
    // open around the side rails and reach backstage at both ends.
    for(const [a,end,y] of apronSteps){
      deck(-5.35,5.35,a,end,y,y,'#ad7143')
      add(0,-a-.025,y+.003,10.6,.05,.006,brass)
      for(const k of signs){
        add(k*5.296,-a-.20,y+.32,.018,.163,.064,brass)
        add(k*5.284,-a-.20,y+.32,.01,.119,.031,LANTERN)
        if(end<32.6)add(k*5.35,-a-.20,(y+.32)/2,.078,.054,y+.32,iron)
      }
    }
    for(let n=0;n<47;n++)add(-5.23+n*.227,-29.71,.513,.012,5.61,.006,oak)
    for(const k of signs){
      if(k>0)solidPart(g,5.35,29.7,.78,.093,5.8,1.56,dark)
      else{
        for(const [u,v] of [[26.8,wingD-halfGap],[wingD+halfGap,32.6]])
          solidPart(g,-5.35,(u+v)/2,.78,.093,v-u,1.56,dark)
        for(const [a,b,h] of wingSteps){
          deck(a,b,wingD-halfGap,wingD+halfGap,h,h,'#966034')
          add(a+.024,-wingD,h+.003,.048,1.84,.006,brass)
        }
        add(-5.326,-wingD,.518,.048,1.84,.006,brass)
        g.doors.push([-5.35,-wingD,0,2*halfGap])
        features.push({id:'wing-steps',kind:'service',name:'East wing steps',x:-5.81,z:-wingD,to:[]})
        for(const hand of signs){
          const d=wingD+hand*(halfGap+.044)
          const start=wingSteps[0][0],end=wingSteps[1][1],mid=(start+end)/2
          solidPart(g,mid,d,.659,end-start,.088,1.318)
          for(const x of [start+.045,wingSteps[0][1],end-.045])
            add(x,-d,.64,.054,.054,1.28,iron)
          add(mid,-d,1.286,end-start,.083,.064,fir)
          add(mid,-d,.696,end-start,.057,.045,iron)
          for(const [a,b,h] of wingSteps){
            add(a+.045,-d,h+.102,.068,.081,.128,brass)
            add(a+.045,-d+hand*.042,h+.102,.052,.005,.078,LANTERN)
          }
        }
        light(g,-8.42,30,3.61)
      }
      // Gathered masking legs behind the clear crossover. The structural
      // return begins at |x| 5.3035. Keep the cloth on the deck side.
      const clothX=k*5.01,clothD=31.54
      solidPart(g,clothX,clothD,4.165,.56,.38,7.25)
      add(clothX,-clothD-.145,4.165,.56,.09,7.25,'#141727')
      for(let j=0;j<8;j++){
        const x=clothX+k*(j-3.5)*.07,t=[.29,.17,.24,.13][j%4]
        add(x,-clothD-.10+t/2,4.165,.07,t,7.25,j%2?'#212238':'#303454')
        add(x,-clothD-.102+t,.587,.069,.009,.041,'#171725')
        add(x,-clothD-.14,7.842,.029,.036,.104,iron)
      }
      add(clothX,-clothD-.14,7.94,.70,.089,.104,iron)
      for(const hand of signs)add(clothX+hand*.24,-clothD-.14,8.77,.038,.038,1.56,iron)
      solidPart(g,k*3.6,27.62,.72,.76,.45,.42,coal)
    }
    // Leave the path from the lower landing to the rear door at x -8.42
    // free. Stand approaches face the open wing, away from the rear wall.
    for(const k of signs)placeSeat(g,-10.52+k*.485,31.81,0,-1,colors[k<0?1:0])
    light(g,-10.52,31.1,3.43)
    for(let j=0;j<72;j++)add(-4.53+j*.128,-32.43,4.45,.109,.09+.014*(j%4),7.9,j%3?fir:oak)
    for(let j=0;j<3;j++){
      const x=(j-1)*2.22
      solidPart(g,x,28.61,1.21,.28,.28,1.4)
      add(x,-28.61,.54,.28,.28,.06,iron)
      add(x,-28.61,1.24,.026,.026,1.4,iron)
      add(x,-28.61,1.95,.065,.21,.067,coal)
    }
    // The portable backline riser is equipment, independent of the apron.
    // https://thefreight.org/sound-specs/
    const riserX=3.44,riserD=31.56,riserW=6*.3048,riserT=4*.3048
    const riserTop=.51+.3048
    solidPart(g,riserX,riserD,.51+.1524,riserW,riserT,.3048,coal)
    add(riserX,-riserD+riserT/2,.764,riserW,.015,.027,iron)
    for(const k of signs){
      const x=riserX+k*.44
      add(x,-riserD+riserT/2+.011,.647,.18,.024,.066,dark)
      add(x,-riserD+riserT/2+.029,.647,.134,.013,.016,brass)
      // Road cases occupy the rear of the deck behind the two combos.
      solidPart(g,x,31.88,riserTop+.253,.815,.523,.506,dark)
      for(const h of [.021,.486])add(x,-31.88,riserTop+h,.83,.54,.036,iron)
      add(x,-31.88,riserTop+.518,.21,.064,.024,coal)
      const face=31.274-.19
      solidPart(g,x,31.274,riserTop+.285,.784,.38,.57,coal)
      add(x,-face+.008,riserTop+.248,.73,.016,.431,'#817768')
      for(let j=0;j<14;j++)
        add(x,-face+.019,riserTop+.052+j*.03,.715,.009,.007,'#bbb6a6')
      add(x,-face+.009,riserTop+.51,.71,.018,.067,iron)
      for(let j=0;j<7;j++)add(x-.279+j*.071,-face+.024,riserTop+.51,.028,.019,.03,ivory)
      add(x+.28,-face+.023,riserTop+.51,.027,.017,.026,LANTERN)
      add(x,-31.274,riserTop+.586,.206,.042,.032,iron)
    }

    // Closed seven-foot grand. Local +X runs from the player to the tail.
    const pianoBlack='#1b191c'
    const piano=(a,b,h,w,t,v,col)=>add(keyX+a,-keyD-b,.51+h,w,t,v,col)
    solidPart(g,keyX+.17,keyD,1.185,.34,1.55,.214,pianoBlack)
    // The straight bass side is on the player's left (positive d).
    const contour=[[.34,.775],[.78,.775],[1.03,.681],[1.30,.438],
      [1.54,.287],[1.86,.231],[2.01,.165],[2.09,.057],[2.12,-.14]]
    for(let i=1;i<contour.length;i++){
      const [a]=contour[i-1],[b,edge]=contour[i],x=(a+b)/2
      const back=i<7?.775:i===7?.68:.56,t=back+edge,v=(back-edge)/2
      solidPart(g,keyX+x,keyD+v,1.286,b-a,t,.412,pianoBlack)
      piano(x,v,1.007,b-a,t,.043,'#302b31')
      piano(x,-edge,.945,b-a,.007,.009,brass)
    }
    for(const [a,b] of [[.24,-.65],[.24,.65],[1.89,.425]]){
      piano(a,b,.326,.106,.106,.51,pianoBlack)
      piano(a,b,.053,.102,.102,.106,brass)
      piano(a,b,.569,.146,.146,.064,pianoBlack)
    }
    piano(.27,0,.324,.057,.155,.51,pianoBlack)
    for(const k of [-1,0,1])piano(.193,k*.053,.083,.15,.029,.022,brass)
    for(const k of signs)piano(.155,k*.697,.824,.31,.154,.084,pianoBlack)
    const pitch=1.234/52
    for(let j=0;j<52;j++){
      const b=(25.5-j)*pitch
      piano(.117,b,.797,.222,pitch-.0016,.032,ivory)
      if(j<51&&[0,2,3,5,6].includes(j%7))
        piano(.157,b-pitch/2,.825,.141,.013,.025,coal)
    }
    piano(.272,0,.846,.084,1.24,.087,pianoBlack)
    piano(.227,0,.853,.006,.194,.016,brass)
    solidPart(g,benchX,keyD,.754,.425,.78,.488)
    add(benchX,-keyD,.946,.425,.78,.104,'#462b25')
    for(const k of signs)for(const j of signs)
      add(benchX+k*.168,-keyD+j*.333,.702,.052,.052,.384,pianoBlack)
    features.push({id:'stage-grand',kind:'service',name:'Grand piano',x:keyX+.45,z:-keyD,to:[]})
    // Two playing positions keep the microphone bases and d30 clear.
    for(const k of signs){
      placeSeat(g,k*1.11,29.10,.51,-1,colors[0])
      scoreDesk(k*1.92,27.68,.51)
      const x=k*3.6
      for(let j=0;j<6;j++)
        add(x,-27.85,.58+j*.054,.67,.012,.023,iron)
      for(const side of signs)add(x+side*.346,-27.851,.72,.028,.016,.368,dark)
    }
    // Fan banks step out from the center aisles. The clear cross aisles
    // are part of the listening room, not extra floor levels.
    // Movable paired ranks. Keep both ends of every two-row module
    // on the original pitch, leaving one full-width passage per pair.
    const rankDepth=i=>23.5-i*1.16-(i%2?.34:0)
    const enterable=i=>!i||i%2===1
    for(let i=0;i<9;i++){
      const n=[10,10,11,12,13,15,16,18,18][i],d=rankDepth(i)
      for(let j=0;j<n;j++){
        if(i===8&&j>=4&&j<14)continue
        placeSeat(g,(j-(n-1)/2)*.575,d,0,1,colors[(i+j)%3],enterable(i))
      }
    }
    for(let j=0;j<4;j++)for(let i=0;i<[18,18,17,16][j];i++)
      placeSeat(g,(i-([18,18,17,16][j]-1)/2)*.575,7.09+j*1.09,0,1,colors[(i+2*j)%3],j===3)
    // The loop chart identifies the opening between two four-seat
    // groups. Keep the sound desk in that opening and its approach clear.
    const consoleD=14.17
    solidPart(g,0,consoleD,.53,4.52,.81,1.06,coal)
    add(0,-consoleD,1.072,4.51,.8,.024,iron)
    for(const k of signs){
      add(k*2.205,-consoleD,1.09,.09,.82,.07,fir)
      add(k*1.63,-consoleD-.18,1.27,.093,.085,.38,coal)
      add(k*1.63,-consoleD-.18,1.48,.68,.094,.44,coal)
      add(k*1.63,-consoleD-.124,1.48,.61,.025,.36,'#294343')
      for(let n=0;n<7;n++)add(k*1.63-.24+n*.08,-consoleD-.108,1.39+.013*n,
        .034,.009,.05+.026*n,n===6?brass:'#81ae93')
    }
    for(let j=0;j<24;j++){
      const x=(j-11.5)*.103
      add(x,-consoleD+.09,1.094,.025,.31,.021,coal)
      add(x,-consoleD+.05+.09*Math.cos(j),1.12,.074,.057,.035,cream)
      for(let n=0;n<3;n++)add(x,-consoleD-.085-n*.086,1.118,.045,.048,.067,[brick,brass,iron][n])
    }
    features.push({id:'house-mix',kind:'service',name:'Sound desk',x:0,z:-13.04,to:[]})
    for(const i of [1,3,5,7]){
      const aisle=rankDepth(i)+.75
      for(const k of signs){
        const x=k*(4.78+.315*i+2.36)
        add(x,-aisle,.004,.36,.052,.008,brass)
        add(x,-aisle,.01,.08,.036,.006,LANTERN)
      }
    }
    for(const k of signs){
      for(let i=0;i<9;i++){
        const d=rankDepth(i),a=4.78+.315*i
        for(let j=0;j<5;j++){
          // The first tightly paired rank has no front standing space.
          // Expose only the two chairs with an adjacent open side aisle.
          const aisle=i===2?(j===0?-k:j===4?k:0):0
          placeSeat(g,k*(a+j*.59),d,0,1,colors[(i+j)%3],enterable(i),aisle)
        }
      }
      if(k<0)for(let j=0;j<64;j++)add(k<0?L+.14:M-.14,-D-.21-j*.404,6.95,.094,.35,4.49,j%3?oak:fir)
    }
    for(const d of [9,15,21,28]){
      add(-.32,-d,9.17,M-L,.23,.4,coal)
      for(const x of [-7,0,7]){
        add(x,-d,7.96,.052,.052,2.41,iron)
        for(let i=0;i<12;i++){
          const a=i*Math.PI/6
          add(x+Math.cos(a)*.68,-d+Math.sin(a)*.68,6.75,.14,.14,.36,LANTERN)
          add(x+Math.cos(a)*.68,-d+Math.sin(a)*.68,6.55,.31,.31,.085,iron)
        }
        for(const k of signs)add(x,-d,6.73,k<0?1.43:.06,k<0?.06:1.43,.075,iron)
        lamps.push([x,6.38,-d])
      }
    }
  }
  // blockedAt is planar. Project only solids in the same body-height
  // band on either floor. Keep full lintels in the 3D contact store.
  const overlapsBody=(p,base)=>p.y+p.h/2>base+.01&&p.y-p.h/2<base+2.6
  const contacts=blocks.filter(p=>p.level!=='2'&&overlapsBody(p,0))
  const high=blocks.filter(p=>p.level==='2'&&overlapsBody(p,U))
  const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-floor:0
  const here=(x,z,y)=>fits&&y>U/2&&findRoom(upper,x,z)?upper:groundPlan
  const leaves=signs.map(k=>({k,x:k*.425,z:.36,y:1.35,w:.85,t:.075,h:2.7,row:[k*.425,0,.36,.85,2.7,.075]}))
  if(fits)for(const k of signs){
    const x=linkX+k*.425
    leaves.push({k,cx:linkX,x,z:-railD,y:1.295,w:.85,t:.075,h:2.59,row:[x,0,-railD,.85,2.59,.075]})
  }
  const obstacles=fixed.slice()
  let terrain,origin,floor,last=0,mount
  const slide=(p,f)=>(p.cx??0)+p.k*(.425+.94*f)
  function detach(){
    mount=null
    obstacles.length=fixed.length
    for(const p of leaves){
      p.node?.removeFromParent()
      p.node=p.hit=null
    }
  }
  function pose(p,f){
    p.f=f
    p.x=p.row[0]=slide(p,f)
    if(p.node)p.node.position.x=p.x
    if(p.hit){
      const [a,b]=world(p.x,p.z)
      p.hit.x=origin.x+a
      p.hit.z=origin.z+b
    }
  }
  // Use the same padded circle against the leaf at rest and its swept
  // footprint. A replacement store never inherits an unvalidated solid.
  function gap(p,a,b,x,z){
    const u=Math.max(0,Math.min(a,b)-x-p.w/2,x-Math.max(a,b)-p.w/2)
    return Math.hypot(u,Math.max(0,Math.abs(z-p.z)-p.t/2))
  }
  function attach(p,x,z,radius){
    if(!mount?.make||!mount.contact)return false
    // Prefer the last rendered fraction on rebuild. On a new adapter
    // prefer the farther endpoint while the player occupies the track.
    const closed=slide(p,0),open=slide(p,1)
    const f=p.f??(gap(p,closed,closed,x,z)<radius?1:0)
    const u=slide(p,f)
    if(gap(p,u,u,x,z)<radius)return false
    pose(p,f)
    p.hit=mount.contact(p,{sweepRadius:2.15})
    if(!p.hit)return false
    p.node=mount.make(p)
    obstacles.push(p.row)
    return true
  }
  function update(){
    const pos=G.player?.pos,now=performance.now()
    if(!origin||!pos||now-last<4)return
    const [x,z]=local(pos.x-origin.x,pos.z-origin.z)
    const nearFloor=Math.abs(pos.y-origin.y-floor)<2.5
    const step=Number.isFinite(last)?Math.min(.1,(now-last)/1000)*3.8:0
    last=now
    const radius=Math.abs(pos.y-origin.y-floor)<2.75?Math.max(.4,G.player?.shape?.r||0)+.01:0
    for(const p of leaves){
      if(!p.hit){attach(p,x,z,radius);continue}
      const target=nearFloor&&Math.abs(x-(p.cx??0))<1.98&&Math.abs(z-p.z)<3.15?1:0
      if(p.f===target)continue
      const end=slide(p,target)
      // If already touching, allow travel only away from the body.
      const away=(end-p.x)*(p.x-x)>0
      if(!away&&gap(p,p.x,end,x,z)<radius)continue
      pose(p,p.f+Math.max(-step,Math.min(step,target-p.f)))
    }
  }
  const apron=(x,z)=>floor+(terrain(...world(x,z))+.072-floor)*z/A
  const lobby=(x,z)=>Math.abs(x)<=W&&z<=0&&z>=-D&&(z>=-.35||within(x,z))
  const lane=(x,z)=>Math.abs(x)<=1.28&&z>=0&&z<=A
  const path=[world(-1.28,0),world(1.28,0),world(1.28,A),world(-1.28,A)]
  const xs=path.map(p=>p[0]),zs=path.map(p=>p[1])
  cell.sites.push({kind:'plaza',plaza:{paths:[path],surface:'paved'},x0:Math.min(...xs),x1:Math.max(...xs),z0:Math.min(...zs),z1:Math.max(...zs)})
  const previous=data.mask.paving
  data.mask.paving=(x,z)=>lane(...local(x,z))||previous?.(x,z)||false
  Object.assign(art,{id,door,entryId:door.id,approach:A,tickEntry:update,roof(){return false},
    components:[{id:'addison-glass',glass:true,lightSource:false},...lamps.concat(upperLights).map((position,n)=>({
      id:'pendant-'+n,lightSource:true,glass:false,light:{kind:'lamp',position,floorId:n<lamps.length?'1':'2',groupId:id,color:'#ffddab',control:'always'}}))],
    splitContact:i=>streetEdges.has(i),
    blockedAt(a,b){
      const [x,z]=local(a,b)
      if(Math.abs(x)>58||Math.abs(z)>64)return false
      update()
      const hit=p=>Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.t/2
      const f=here(x,z,feet())
      if(flight(x,-z))return x>=R-.075||x<=15.325
      if((f===upper?high:contacts).some(hit)||f===groundPlan&&leaves.some(p=>p.hit&&hit(p)))return true
      return z<0&&!findRoom(f,x,z)&&within(x,z)
    },
    walkAt(a,b){
      if(floor==null)return
      const [x,z]=local(a,b)
      if(lane(x,z))return apron(x,z)
      const f=here(x,z,feet())
      if(findRoom(f,x,z)&&(z>=-.35||within(x,z)))return floor+levelAt(x,-z,f.y)
    },
    mapAt(a,b,y){
      if(floor==null)return
      const [x,z]=local(a,b)
      const h=y+terrain(X,Z)-floor,f=here(x,z,h),place=findRoom(f,x,z)
      if(!place||z>=-.05||Math.abs(h-levelAt(x,-z,f.y))>2.3)return
      return {name,building:id,plans,id:f.id,room:flight(x,-z)?'Education stair':place.name,x,z,planAngle:-angle,outline:true,obstacles,
        reviewObstacles:()=>leaves.every(p=>p.node&&p.hit)?fixed.concat(leaves.map(p=>[slide(p,1),0,p.z,p.w,p.h,p.t])):obstacles}
    },
    interior(b,{ground,store,offset,solid,parent}){
      terrain=ground
      origin=offset
      floor=ground(X,Z)+.18
      detach()
      last=-Infinity
      if(!store)return
      function contact(p,extra){
        const [a,v]=world(p.x,p.z),h=floor+offset.y+p.y
        return store.add(solid(a+offset.x,v+offset.z,p.w/2,p.t/2,angle,h-p.h/2,h+p.h/2,
          'smooth',{noGrip:true,...extra}))
      }
      for(const p of blocks)contact(p)
      for(const p of supports)contact(p)
      mount={parent,contact}
    },
    drawElevation(b,{i,box,quad,tri,base,top,parent,T}){
      if(!streetEdges.has(i))return false
      if(i!==front)return true
      const y=floor??base+.18
      b.doors.push({...door,y})
      const put=(x,z,h,w,t,height,col)=>{
        const [a,v]=world(x,z)
        box(a,y+h,v,w,height,t,angle,col)
      }
      // Call the original Q142 painter once. Split only the backing or trim
      // that would seal the threshold. Keep all nine bays and canopy lamps.
      function block(x,h,d,w,height,t,col){
        const lo=x-w/2,hi=x+w/2,bottom=h-height/2,upper=h+height/2
        function strip(a,b,start,end){
          if(b<=a||end<=start)return
          function span(left,right,low,high){
            if(right-left>1e-6&&high>low)
              put(at-(left+right)/2,d,(low+high)/2,right-left,t,high-low,col)
          }
          // Cut the interior lining, facade field, trim backing and opaque
          // display infill together. Keep exterior rails and mullions.
          if(d<=.15)for(const p of lights){
            if(p.b<=a||p.a>=b)continue
            const left=Math.max(a,p.a),right=Math.min(b,p.b)
            span(a,left,start,end)
            span(left,right,start,Math.min(end,p.h-p.height/2))
            span(left,right,Math.max(start,p.h+p.height/2),end)
            a=right
          }
          span(a,b,start,end)
        }
        if(hi<=at-.85||lo>=at+.85||bottom>=2.7)return strip(lo,hi,bottom,upper)
        strip(lo,at-.85,bottom,upper)
        strip(at+.85,hi,bottom,upper)
        strip(Math.max(lo,at-.85),Math.min(hi,at+.85),2.7,upper)
      }
      site.paint({block,l,H:top-y,door:at,face:0,site})
      // Addison: line the actual cut returns from the inside face to
      // the rear of the glass. Keep both sliding pockets free.
      function lineDisplay(p){
        const foot=p.h-p.height/2,head=p.h+p.height/2
        if(Math.abs(p.x)-p.w/2<1.86||p.w<.32)return
        const back=-.175,front=.149,depth=front-back,z=(front+back)/2
        for(const k of signs){
          const x=p.x+k*(p.w/2-.024)
          put(x,z,p.h,.048,depth,p.height,site.trim)
          put(x-k*.029,.121,p.h,.01,.046,p.height,brass)
        }
        put(p.x,z,head-.029,p.w-.096,depth,.058,site.trim)
        put(p.x,z,foot+.037,p.w-.096,depth,.074,oak)
        put(p.x,-.125,foot+.083,p.w-.096,.095,.018,fir)
        put(p.x,.131,foot+.083,p.w-.126,.036,.018,brass)
      }
      for(const p of lights)lineDisplay(p)
      for(const p of parts){
        if(p.z===0&&p.t===.35&&p.h===H)block(at-p.x,p.y,-.085,p.w,p.h,.18,p.color)
        else put(p.x,p.z,p.y,p.w,p.t,p.h,p.color)
      }
      if(terrain){
        const point=(x,z)=>{
          const [a,b]=world(x,z)
          return [a,apron(x,z)+.006,b]
        }
        for(let n=0;n<8;n++)for(let j=0;j<4;j++){
          const z=n*.5,x=-1.28+j*.64
          quad(point(x,z),point(x,z+.5),point(x+.64,z+.5),point(x+.64,z),n%2?'#bcb4a8':'#c2bbae')
        }
      }
      const root=new T.Group()
      root.position.set(X,y,Z)
      root.rotation.y=angle
      parent.add(root)
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,fits?[{x:(L+R)/2,z:-B/2,w:R-L,t:B,bottom:-.3,top:ceiling+.22}]:
        [{x:0,z:-D/2,w:2*W,t:D,bottom:-.3,top:H+.2}])
      const release=terrain&&bindVisitSlab(terrain,parent,[X,Z,c,s],fits?[[L,R,0,B]]:[[-W,W,0,D]])
      const geo=new T.BoxGeometry(),glass=new T.MeshPhongMaterial({color:0xb5d7de,opacity:.22,transparent:true,depthWrite:false})
      if(upholstery.length){
        // Shared weave over the exposed chair backs, one draw for both floors.
        const swatch=document.createElement('canvas')
        swatch.width=swatch.height=64
        const ctx=swatch.getContext('2d')
        for(let i=0;i<64;i++)for(let j=0;j<64;j++){
          ctx.fillStyle=(i+j)%2?'rgba(32,12,5,.19)':'rgba(255,234,178,.14)'
          ctx.fillRect(i,j,1,1)
        }
        const cloth=new T.CanvasTexture(swatch),pts=[],uv=[]
        for(const [x,d,h,dir] of upholstery)for(const [u,v] of [[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]){
          pts.push(x+(u-.5)*.482,h+.477+.414*v,-d+dir*.245)
          uv.push(u,v)
        }
        const geom=new T.BufferGeometry()
        geom.setAttribute('position',new T.Float32BufferAttribute(pts,3))
        geom.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
        const finish=new T.MeshBasicMaterial({map:cloth,transparent:true,depthWrite:false,side:T.DoubleSide})
        root.add(new T.Mesh(geom,finish))
        parent.addEventListener('removed',function releaseCloth(){
          parent.removeEventListener('removed',releaseCloth)
          geom.dispose()
          finish.dispose()
          cloth.dispose()
        })
      }
      for(const [x,z,h,w,t,height] of glassPanels){
        const panel=new T.Mesh(geo,glass)
        panel.position.set(x,h,z)
        panel.scale.set(w,height,t)
        panel.userData.glass=true
        root.add(panel)
      }
      const trim=new T.MeshLambertMaterial({color:site.doorPaint}),labels=[]
      for(const p of lights){
        const pane=new T.Mesh(geo,glass)
        pane.position.set(p.x,p.h,.1625)
        pane.scale.set(p.w,p.height,.025)
        pane.userData.glass=true
        root.add(pane)
      }
      const owner=mount?.parent===parent?mount:null
      function makeLeaf(p){
        const node=new T.Group()
        node.position.set(p.x,0,p.z)
        node.scale.y=p.h/2.7
        root.add(node)
        function pane(x,h,w,height,m){
          const obj=new T.Mesh(geo,m)
          obj.position.set(x,h,0)
          obj.scale.set(w,height,m===glass?.025:.075)
          if(m===glass){obj.onBeforeRender=update;obj.userData.glass=true}
          node.add(obj)
        }
        pane(0,1.35,.85,2.7,glass)
        for(const k of signs){
          pane(k*.395,1.35,.06,2.7,trim)
          pane(0,1.35+k*1.29,.85,.12,trim)
        }
        pane(0,1.08,.85,.07,trim)
        return node
      }
      if(owner){
        owner.make=makeLeaf
        last=-Infinity
        update()
      }
      function label(text,x,h,z,w,height){
        const canvas=document.createElement('canvas')
        canvas.width=1024
        canvas.height=128
        const ctx=canvas.getContext('2d')
        ctx.fillStyle=coal
        ctx.fillRect(0,0,1024,128)
        ctx.fillStyle=cream
        ctx.textAlign='center'
        ctx.font='bold 86px sans-serif'
        ctx.fillText(text,512,95,990)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const m=new T.Mesh(new T.PlaneGeometry(w,height),new T.MeshBasicMaterial({map}))
        m.position.set(x,h,z)
        root.add(m)
        labels.push(m)
      }
      label('CAFÉ   /   BAR',-5.12,cafeY,-5.91,4.2,.54)
      label('BOX OFFICE',4.86,2.28,-5.91,4,.54)
      // Q142's 2.18 m lintel projects to .325. Seat the panel on it
      // between the 2.82 m door head and the 3.36 m canopy underside.
      put(0,.35,3.09,4.5,.05,.5,coal)
      label('FREIGHT & SALVAGE',0,3.09,.39,4.46,.48)
      for(const n of [1,6,8]){
        const light=new T.PointLight(0xffdbab,22,10,2)
        light.position.set(...lamps[n])
        root.add(light)
      }
      if(fits)for(const pos of [[0,5.85,-10],[-5,5.86,-20],[5,5.86,-20],[0,6,-29],[12.72,7.4,-18]]){
        const spot=new T.PointLight(0xffdda9,39,12,2)
        spot.position.set(...pos)
        root.add(spot)
      }
      if(fits&&origin){
        const [a,v]=world(benchX,-keyD)
        const m=new T.Matrix4().makeRotationY(angle+Math.PI/2)
        m.scale(new T.Vector3(.78/2.78,.488/.52,1)).setPosition(a,y+.51,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-y-.51)>.72)return false
          const [u,w]=local(p.x-origin.x,p.z-origin.z)
          if(G.player?.seat?.bench&&Math.hypot(u-benchX,w+keyD)<.14)return true
          // Approach from the downstage end, away from the pedal lyre.
          return Math.abs(u-benchX)<.216&&w+keyD>.84&&w+keyD<1.17
        }})
      }
      if(origin)for(const [x,d,h,dir,f,aisle] of chairs){
        const [a,v]=world(x,-d)
        const m=new T.Matrix4().makeRotationY(angle+(dir>0?Math.PI:0))
        m.scale(new T.Vector3(.55/2.78,.488/.52,1)).setPosition(a,y+h,v)
        addBench(parent,m,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-y-h)>.72)return false
          const [u,w]=local(p.x-origin.x,p.z-origin.z)
          if(G.player?.seat?.bench&&Math.hypot(u-x,w+d)<.14)return true
          if(findRoom(f,u,w)!==findRoom(f,x,-d))return false
          const ahead=(-w-d)*dir
          const house=f===groundPlan&&findRoom(f,x,-d)?.id==='house'
          if(house){
            // Only the same gap can select the seat. Preserve the saved
            // approach for Stand, including at the diagonal bank ends.
            const margin=Math.max(.40,G.player?.shape?.r||0)+.017
            if(aisle){
              const side=(u-x)*aisle
              return Math.abs(ahead)<Math.min(.135,.82-.255-margin)&&side>.275+margin&&side<1.02
            }
            return Math.abs(u-x)<.284&&ahead>.255+margin&&
              ahead<(d>23||d<12?1.19:1.50-.255-margin)
          }
          return Math.abs(u-x)<.284&&ahead>.65&&ahead<1.19
        }})
      }
      if(origin)for(const [x,z,yaw] of listening){
        const [a,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(angle+yaw)
        matrix.scale(new T.Vector3(.52/2.78,.486/.52,1)).setPosition(a,y,v)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          if(!p||Math.abs(p.y-origin.y-y)>.74)return false
          const [u,w]=local(p.x-origin.x,p.z-origin.z)
          if(G.player?.seat?.bench&&Math.hypot(u-x,w-z)<.15)return true
          const front=yaw?z-w:w-z
          return lobby(u,w)&&Math.abs(u-x)<.30&&front>.63&&front<1.36
        }})
      }
      if(origin)for(const [x,z] of seats){
        const [a,v]=world(x,z)
        const matrix=new T.Matrix4().makeRotationY(angle+Math.PI)
        matrix.scale(new T.Vector3(.96,.49/.52,1)).setPosition(a,y,v)
        addBench(parent,matrix,origin,{get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-origin.y-y)<1.3&&lobby(...local(p.x-origin.x,p.z-origin.z))
        }})
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        if(owner&&mount===owner)detach()
        release?.()
        covers.delete(root)
        geo.dispose()
        glass.dispose()
        trim.dispose()
        for(const m of labels){
          m.material.map.dispose()
          m.material.dispose()
          m.geometry.dispose()
        }
      })
      return true
    }
  })
  Object.assign(b,handmade,{name})
}
