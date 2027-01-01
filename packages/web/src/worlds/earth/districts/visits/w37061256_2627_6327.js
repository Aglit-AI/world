import * as T from 'three'
// Southside. OSM contributors, ODbL. Endpoints from durantBuildings.
// March 2025 Telegraph Street View and aerial. Heights and setbacks estimated.
import {preserved} from '../handmade.js'
import {replaceDefault} from '../outline.js'
import {apply as mapInteriors} from './w37061257_2627_6327.js'
const outlines={
  29123466:[9355,735,9780,4089,10965,3844,12496,3536,12065,182],
  37061251:[11924,-5236,12367,-1925,9053,-1218,8576,-4823,10156,-5159,10380,-3471,10784,-3557,10560,-5248,11885,-5532],
  37061256:[15703,-6345,16180,-2739,13460,-2158,12980,-5768],
  37061257:[13460,-2158,12367,-1925,11924,-5236,11885,-5532,12500,-5666,12980,-5768],
  38896119:[12065,182,12496,3536,12789,5798,13629,5621,13608,5467,17119,4735,16408,-713],
}
const rows=[
  // south to north along Telegraph, west (+1) and east (-1)
  [37061256,13460,-2158,16180,-2739,1,[[.28,10],[.73,16]]],
  [37061257,12367,-1925,13460,-2158,1,[]],
  [37061251,9053,-1218,12367,-1925,1,[[.27,11],[.48,9],[.75,10]]],
  [38896119,12065,182,16408,-713,-1,[[.43,16],[.67,19],[.77,11]]],
  [29123466,9355,735,12065,182,-1,[[.35,14],[.65,13]]]
]
function free(h){
  return !preserved(h)&&!h.authored&&!h.model&&!h.campusArt&&!h.draw&&
    !h.claimed&&!h.owner&&!h.reserved&&!h.hidden&&!h.part&&!h.plan&&!h.edited
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  // Mount the plans on the unmodified stock first, independent of visit order.
  mapInteriors(data,frame,key,i,j)
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  const houses=new Set(),seen=new Set()
  for(const cell of data.cells.values()){
    for(const h of cell.houses)houses.add(h)
    for(const s of cell.sites)seen.add(s.id)
  }
  for(const [way,a,b,c,d,side,units] of rows){
    const id='southside/telegraph/'+way
    if(seen.has(id))continue
    const [x,z]=point(a,b),[u,v]=point(c,d)
    const near=([p,q],X,Z)=>Math.hypot(p-X,q-Z)<1.3
    const hosts=[...houses].filter(h=>free(h)&&h.rim?.[0]?.some((p,k,r)=>{
      const q=r[(k+1)%r.length]
      return near(p,x,z)&&near(q,u,v)||near(p,u,v)&&near(q,x,z)
    }))
    if(hosts.length!==1)continue
    const h=hosts[0],L=Math.hypot(u-x,v-z),C=(u-x)/L,S=(v-z)/L
    const owners=[...data.cells.values()].filter(c=>c.houses.includes(h))
    if(owners.length!==1||h.rim.length!==1||h.lift||h.tiered||h.planOnly||h.profile||
       h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.mountedFloor||h.reconstruction||h.anchor||h.doors?.length||
       ![null,undefined,4].includes(h.detailTier)||![null,undefined,4].includes(h.coverageTier))continue
    const wal=way===37061256,brick=way===37061251,chip=way===38896119,bank=way===29123466
    const H=wal?5.86:brick?14.8:chip?11.95:bank?6.45:5.9
    const door=L*(wal?.125:brick?.24:chip?1-.61:.5),gap=wal?.815:.95
    const ring=[],coords=outlines[way]
    for(let k=0;k<coords.length;k+=2)ring.push(point(coords[k],coords[k+1]))
    const front=wal?bancroft(...ring[1],...ring[0],true):chip?bancroft(...ring[5],...ring[6],false):null
    const edges=[]
    for(let k=0;k<ring.length;k++){
      if((wal&&k===0)||(chip&&k===5))continue
      const [p,q]=ring[k],[r,s]=ring[(k+1)%ring.length]
      if((p===x&&q===z&&r===u&&s===v)||(p===u&&q===v&&r===x&&s===z))continue
      const len=Math.hypot(r-p,s-q)
      edges.push({p,q,len,A:(r-p)/len,B:(s-q)/len})
    }
    function blockedAt(px,pz){
      const t=(px-x)*C+(pz-z)*S,o=((pz-z)*C-(px-x)*S)*side
      if(t>=0&&t<=L&&o>=-.18&&o<=(wal?1.58:.26)){
        if(bank||Math.abs(t-door)>gap&&!(chip&&t>L*.327+.37&&t<L*.453))return true
      }
      if(chip&&t>L*.327+.37&&t<L*.453&&Math.abs(t-door)>gap&&Math.abs(o+2.64)<.14)return true
      if(chip&&o<0&&o>=-2.65&&Math.abs(Math.abs(t-door)-1.3)<.08)return true
      return front?.blockedAt(px,pz)||edges.some(({p,q,len,A,B})=>{
        const t=(px-p)*A+(pz-q)*B
        return t>=0&&t<=len&&Math.abs((pz-q)*A-(px-p)*B)<.13
      })
    }
    function draw(b,api){
      const {box,quad,tri,parent,ground}=api
      const y=ground(x+C*door,z+S*door)
      const roof=y+H,stone=brick?'#995944':bank?'#faf4e9':'#e8e2d7'
      front?.draw(api,roof)
      const polygon=ring.map(([a,b])=>new T.Vector2(a,b))
      const vertex=(k,h)=>[ring[k][0],h,ring[k][1]]
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(polygon,[])){
        tri(vertex(a,roof),vertex(c,roof),vertex(b,roof),bank?'#e4ded5':brick?'#aca8a3':'#cfc8b9')
        tri(vertex(a,roof-.16),vertex(b,roof-.16),vertex(c,roof-.16),'#d7d1c8')
      }
      for(const {p,q,len,A,B} of edges){
        const floor=Math.min(y,ground(p,q),ground(p+len*A,q+len*B))-.45
        const X=p+A*len/2,Z=q+B*len/2,yaw=-Math.atan2(B,A)
        box(X,(floor+roof)/2,Z,len,roof-floor,.22,yaw,stone)
        box(X,roof+.1,Z,len,.24,.29,yaw,bank?'#964c37':'#dad5ca')
      }
      function piece(t,out,r,w,depth,height,color){
        box(x+C*t-S*side*out,y+r,z+S*t+C*side*out,w,height,depth,-Math.atan2(S,C),color)
      }
      const cream='#efe9db',iron='#392e32',sage='#387d65'
      piece(L/2,-.12,H+.11,L-.1,.38,.24,cream)
      for(const [f,inset] of units){
        const t=f*L
        piece(t,-inset,H+.13,2.55,1.95,.26,'#686562')
        piece(t,-inset,H+.62,2.3,1.74,.78,'#c2beb1')
        for(let k=-3;k<=3;k++)piece(t+k*.26,-inset,H+1.04,.13,1.33,.06,'#545960')
      }
      // March 2025 Street View. Heights and recess depths inferred from the door.
      const grade=t=>ground(x+C*t,z+S*t)-y
      const white='#faf8f2',navy='#24376c',dark='#29232a'
      function wall(l,r,b,a,color,out=1.52,d=.18){
        if(r>l&&a>b)piece((l+r)/2,out,(b+a)/2,r-l,d,a-b,color)
      }
      function letters(str,t,r,w,ht,col,script=false,out=1.69){
        if(typeof document==='undefined'||!parent)return
        const canvas=document.createElement('canvas')
        canvas.width=1024;canvas.height=192
        const ctx=canvas.getContext('2d')
        ctx.font=script?'italic bold 185px "Brush Script MT",serif':'bold 108px Georgia'
        ctx.textAlign='center';ctx.textBaseline='middle'
        ctx.fillStyle='#302528';ctx.fillText(str,514,103,996)
        ctx.fillStyle=col;ctx.fillText(str,510,96,996)
        const map=new T.CanvasTexture(canvas)
        map.colorSpace=T.SRGBColorSpace
        const mesh=new T.Mesh(new T.PlaneGeometry(w,ht),new T.MeshBasicMaterial({map,alphaTest:.32}))
        mesh.rotation.y=Math.atan2(-S*side,C*side)
        mesh.position.set(x+C*t-S*side*out,y+r,z+S*t+C*side*out)
        parent.add(mesh)
      }
      // A split display window leaves a walkable opening at the plan origin.
      function glass(l,r,top,frame,opening=false,out=0){
        const spans=opening?[[l,door-gap],[door+gap,r]]:[[l,r]]
        for(const [a,b] of spans){
          if(b<=a)continue
          const g=grade((a+b)/2)
          wall(a,b,g-.6,g+.48,frame,out,.26)
          wall(a,b,g+.48,top,'#415057',out,.075)
          wall(a,b,g+2.14,g+2.22,frame,out+.08,.12)
          const count=Math.ceil((b-a)/1.68)
          for(let k=0;k<=count;k++){
            const t=a+.04+(b-a-.08)*k/count
            wall(t-.04,t+.04,g-.12,top,frame,out+.08,.12)
          }
        }
        if(opening)wall(door-gap,door+gap,2.28,top,frame,out,.16)
      }
      if(way===37061256){
        const m=L/8,g=grade(m),R=1.34,s=g+2.68,cap=g+6.45,end=m+4.92
        const pt=(t,r,o)=>[x+C*t-S*o,y+r,z+S*t+C*o]
        function face(a,b,c,d,col){quad(a,b,c,d,col)}
        // Each spandrel extends to the coping. The soffit returns to the recessed glazing.
        for(let k=0;k<28;k++){
          const edge=(i,o,flat=false)=>pt(m-R*Math.cos(i*Math.PI/28),flat?cap:s+R*Math.sin(i*Math.PI/28),o)
          face(edge(k,1.61),edge(k+1,1.61),edge(k+1,1.61,true),edge(k,1.61,true),white)
          face(edge(k,1.61),edge(k,1.06),edge(k+1,1.06),edge(k+1,1.61),'#c9c0b3')
        }
        wall(m-R,m+R,g+2.35,s+R,dark,1.49,.09)
        wall(m-.03,m+.03,g+2.35,s+R,'#807875',1.55,.05)
        wall(m-R,m+R,s-.04,s+.04,iron,1.56,.08)
        for(const t of [m-.87,m+.87])wall(t-.055,t+.055,g,g+2.42,dark,1.02,.09)
        wall(m-.89,m+.89,g+2.21,g+2.42,dark,1.02,.09)
        for(const [l,r,e] of [[.5,m-R,m-R-.06],[m+R,end-.54,m+R+.06]]){
          wall(l,r,s,cap,white)
          wall(l,r,g-.36,g+.42,white)
          wall(e-.06,e+.06,g,s,iron,1.23,.65)
          wall(l,r,g+.42,s,'#88a4a5',1.11,.07)
          wall(l,r,g+1.65,g+1.71,iron,1.18,.09)
          wall((l+r)/2-.035,(l+r)/2+.035,g+.42,s,iron,1.18,.08)
        }
        for(const t of [0,end-.54])wall(t,t+.54,g-.3,cap-.12,navy,1.34,.44)
        wall(.48,end-.53,cap,cap+.13,white,.76,1.8)
        letters('Walgreens',m+2.03,g+4.85,4.55,1.05,'#ed3934',true)
        const len=6.25
        wall(0,end,H-.2,cap,white,.54,1.18)
        for(const t of [0,end-.15])wall(t,t+.15,g-.42,cap-.1,navy,.59,1.27)
        wall(end,end+len,g+3.45,H,white,.55,1.22)
        for(const t of [end,end+len-.4])wall(t,t+.4,g-.45,g+3.6,white,.54,1.18)
        glass(end+.4,end+len-.4,g+3.55,dark)
        wall(end+len,L,g+3.06,H,'#393638',0,.33)
        glass(end+len,L,g+3.08,'#654536')
        wall(L-4,L,g+2.62,g+3.42,dark,.46,1.12)
        for(let i=0;i<12;i++){
          const a=i*Math.PI/24
          piece(end+len/2,1.15+1.03*Math.sin(a),g+3.34+1.03*Math.cos(a),len,.19,.19,sage)
        }
        wall(end,end+len,g+3.04,g+3.48,'#236950',2.18,.12)
      }else if(way===37061257){
        const g=grade(L/2),top=g+5.88
        glass(0,L,g+2.6,dark,true)
        wall(0,L,g+3.18,top,'#abb1b5',.74,1.74)
        for(let i=0;i<4;i++){
          const t=i*L/4
          wall(t+.11,t+L/4-.11,g+3.35,top-.21,'#666b71',1.63,.07)
          wall(t+.16,t+L/4-.16,g+3.41,top-.27,'#aeb5bb',1.67,.07)
        }
        wall(0,L,g+2.58,g+3.19,dark,.75,1.78)
        letters('THE APOTHECARIUM',L/2,g+2.89,4,.49,white)
        for(const t of [.16,L-.16])wall(t-.15,t+.15,g-.35,g+2.6,dark,.75,1.78)
        wall(0,L,top,top+.15,cream,.73,1.91)
      }else if(bank){
        const w=L/6
        for(let i=0;i<6;i++){
          const t=i*w,g=grade(t+w/2)
          wall(t,t+w,g-.62,5.12,'#29272a',0,.16)
          for(let k=1;k<16;k++)wall(t+k*w/16-.014,t+k*w/16+.014,g,5,'#524b47',.1,.04)
          wall(t,t+.44,g-.44,5.4,white,.19,.51)
          for(const h of [g+.14,4.9,5.1])wall(t-.07,t+.51,h,h+.14,cream,.23,.59)
          if(i>=4){
            wall(t+.4,t+w,2.8,3.12,'#bbb9b2',.82,1.65)
            const p=t+w*.53
            wall(p-.68,p+.68,g,2.11,'#ab2535',.31,.53)
            wall(p-.57,p+.57,g,1.91,'#aaa59d',.6,.07)
            wall(p-.29,p+.29,1,1.47,dark,.65,.07)
          }
        }
        wall(L-.4,L,-.5,5.25,white,.2,.5)
        wall(0,L,5,H,white,0,.42)
        for(const h of [5.12,5.3,H-.22])wall(0,L,h,h+.13,cream,.24,.35)
        wall(0,L,H,H+.18,'#8f4834',-.69,1.74)
        for(let t=.11;t<L;t+=.24)piece(t,-.7,H+.19,.14,1.8,.11,'#ac6246')
      }else{
        const top=chip?5.15:4.16,count=chip?2:3,trim=chip?dark:'#454548'
        wall(0,L,top,H,stone,0,.32)
        wall(0,L,H-.34,H+.18,trim,.16,.79)
        wall(0,L,H-.48,H-.33,cream,.21,.49)
        const cols=chip?15:10,w=L/cols
        for(let j=0;j<count;j++)for(let i=0;i<cols;i++){
          const t=w*(i+.5),y=top+.52+j*(H-top-.46)/count
          wall(t-.76,t+.76,y,y+1.98,chip?cream:'#583a36',.2,.12)
          wall(t-.63,t+.63,y+.09,y+1.9,'#49545b',.28,.09)
          for(const h of [y,y+1.08,y+1.94])wall(t-.68,t+.68,h,h+.07,trim,.35,.09)
          wall(t-.85,t+.85,y-.09,y+.04,cream,.32,.39)
          wall(t-.87,t+.87,y+1.99,y+2.16,chip?trim:'#c39678',.32,.36)
        }
        const cuts=chip?[0,.16,.327,.453,.58,.72,.86,1]:[0,.16,.32,.48,.63,.81,1]
        const shops=chip?['','THE ALLEY','CHIPOTLE','ALLEY KITCHENS','SHENG KEE BAKERY','','']:
          ['','BLONDIE’S PIZZA','SPECTRA','','Wow Wow','Sharetea']
        for(let i=0;i<shops.length;i++){
          const l=L*cuts[i],r=L*cuts[i+1],entry=l<door&&r>door
          const color=brick&&i<3?'#8b3733':brick&&i===3?'#487329':trim
          const g=grade((l+r)/2),h=g+(chip?3.14:2.72)
          if(chip&&entry){
            glass(l+.37,r,h,color,true,-2.64)
            for(const t of [l+.33,r-.04]){
              piece(t,-1.3,(h+g)/2,.09,2.66,h-g,'#a19a97')
              piece(t,-1.3,g+.51,.13,2.66,1.02,iron)
            }
            piece((l+r)/2,-1.29,h,r-l,2.68,.14,'#615452')
          }else glass(l,r,h,color,entry)
          wall(l,r,h,top,trim,.05,.48)
          wall(l,l+.37,g-.5,top-.45,trim,.21,.55)
          wall(l-.04,l+.42,g-.44,g+.45,iron,.25,.63)
          if(chip){
            wall(l+.4,r,h+.47,h+1.1,'#505057',.32,.09)
            for(let k=1;k<11;k++){
              const t=l+(r-l)*k/11
              wall(t,t+.045,h+.47,h+1.1,dark,.39,.08)
            }
          }
          if(shops[i])letters(shops[i],(l+r+.35)/2,h+.23,Math.min(3.65,r-l-.65),.52,white,false,.36)
        }
        for(const h of [top-.74,top-.33,top-.08])wall(0,L,h,h+.13,trim,.33,.61)
        if(brick){
          const t=L*.69
          for(let j=0;j<3;j++){
            const base=4.55+j*3.4
            piece(t,.87,base,3.08,1.29,.11,iron)
            for(const y of [base+.16,base+.98])piece(t,1.48,y,3.1,.05,.06,iron)
            for(let k=-7;k<=7;k++)piece(t+k*.21,1.48,base+.51,.035,.04,.98,iron)
            for(const p of [t-.32,t+.32])piece(p,1.54,base+1.7,.05,.06,3.4,iron)
            for(let k=0;k<10;k++)piece(t,1.54,base+k*.34,.65,.06,.04,iron)
          }
        }
        if(chip){
          for(const t of [door-1.3,door+1.3]){
            piece(t,-1.3,.95,.08,2.7,.09,iron)
            for(let k=0;k<12;k++)piece(t,-.22*k,.47,.045,.045,.94,iron)
          }
          for(let k=0;k<5;k++)for(let j=0;j<6;j++)
            piece(L*.87-j*1.64,-4-k*1.87,H+.21,1.56,1.78,.13,'#455469')
        }
      }
    }
    const shell=replaceDefault(owners[0],h,{id,height:H,draw,blockedAt})
    Object.assign(shell,{rim:[ring],levels:brick?4:chip?3:1,shape:'flat',pitched:false,roofHeight:0})
  }
}
// City of Berkeley 2480 Bancroft ZAB staff report (2023-07-27), G011–12.
// Existing context, not the proposal. East to west on both returns. Bay widths,
// sill levels and thresholds estimated. Unconfirmed businesses left unnamed.
function bancroft(p,q,r,s,west){
  const L=Math.hypot(r-p,s-q),A=(r-p)/L,B=(s-q)/L,yaw=-Math.atan2(B,A)
  const bays=west?[
    [0,.35,'#262636','Nichi Ramen'],[.35,.55,'#da843b',''],[.55,1,'#eee9de','Walgreens']
  ]:[[0,.19],[.19,.36],[.36,.55],[.55,.73],[.73,1]]
  const shops=bays.map(([a,b,color='#443332',name])=>{
    const l=L*a,h=L*b,door=l+(h-l)*(name==='Walgreens'?.23:.54)
    return {l,h,color,name,door}
  })
  function blockedAt(x,z){
    const t=(x-p)*A+(z-q)*B,d=(z-q)*A-(x-p)*B
    return t>=0&&t<=L&&Math.abs(d)<.16&&!shops.some(o=>Math.abs(t-o.door)<.92)
  }
  function draw({box,quad,ground,glassSheet,signs},roof){
    const at=(t,y,d=0)=>[p+t*A-B*d,y,q+t*B+A*d]
    const grade=t=>ground(p+t*A,q+t*B)
    function bar(l,r,y,h,d,depth,color){
      if(r>l&&h>y)box(...at((l+r)/2,(y+h)/2,d),r-l,h-y,depth,yaw,color)
    }
    const frame='#3e3030',cream='#f1e7d2',sill='#c4ac92',dark='#282530'
    for(const {l,h,color,name,door} of shops){
      const y=grade(door),base=Math.min(y,grade(l),grade(h))-.65
      const head=y+(west?2.98:3.55),belt=west?roof:roof-6.8
      const pharmacy=name==='Walgreens'
      for(const [a,b] of [[l,door-.92],[door+.92,h]]){
        bar(a,b,base,y+.46,0,.26,color)
        const n=Math.ceil((b-a)/1.55),w=(b-a)/n
        for(let j=0;j<n;j++){
          const x=a+j*w
          glassSheet(at(x,y+.46),at(x+w,y+.46),head-y-.46)
          bar(x,x+.065,y+.46,head,.045,.11,frame)
        }
        bar(a,b,y+2.32,y+2.4,.045,.13,frame)
      }
      for(const t of [l+.14,h-.14])bar(t-.14,t+.14,base,belt,.03,.36,color)
      for(const t of [door-.98,door+.98])bar(t-.06,t+.06,base,head,.025,.24,frame)
      bar(door-1.04,door+1.04,y+2.36,y+2.48,0,.24,frame)
      glassSheet(at(door-.92,y+2.48),at(door+.92,y+2.48),head-y-2.48)
      if(pharmacy){
        // Arched transom and inset soffit on the historic drugstore.
        const R=1.58
        for(let i=0;i<20;i++){
          const x=k=>door-R*Math.cos(k*Math.PI/20),top=k=>head+R*Math.sin(k*Math.PI/20)
          const a=x(i),b=x(i+1),z=Math.min(top(i),top(i+1))
          bar(a,b,z,belt,0,.36,color)
          if(z>head)glassSheet(at(a,head),at(b,head),z-head)
          bar(a,b,z-.07,z,.02,.38,frame)
        }
        for(const [a,b] of [[l,door-R],[door+R,h]])bar(a,b,head,belt,0,.36,color)
        bar(door-.04,door+.04,head,head+R,0,.13,frame)
      }else bar(l,h,head,belt,0,.36,color)
      if(name){
        const t=pharmacy?door+(h-door)*.57:door,[a,,c]=at(t,0)
        signs.push({name,engraved:true,light:!pharmacy,theme:{tint:color},
          plaque:pharmacy?(head+belt)/2:head+.46,projection:.204,letterHeight:.84,
          front:{a,c,nx:-B,nz:A,l:5.9}})
      }else if(west){
        quad(at(l,head+.44,.16),at(l,head-.16,1.38),at(h,head-.16,1.38),at(h,head+.44,.16),'#283858')
        bar(l,h,head-.42,head-.16,1.36,.08,'#293855')
      }else{
        bar(l,h,belt-.55,belt-.45,.16,.4,'#97765a')
        bar(l,h,belt-.18,belt,.2,.55,frame)
      }
    }
    if(!west){
      // Cream stucco, paired sash windows and raised Mission parapets.
      const base=roof-6.8
      for(let row=0;row<2;row++){
        const y=base+3.4*row
        bar(0,L,y,y+.68,0,.28,cream)
        bar(0,L,y+2.66,y+3.4,0,.28,cream)
        const w=L/16
        for(let i=0;i<16;i++){
          const mid=w*(i+.5),r=i%3===1?.46:.71
          bar(i*w,mid-r,y+.68,y+2.66,0,.28,cream)
          bar(mid+r,(i+1)*w,y+.68,y+2.66,0,.28,cream)
          glassSheet(at(mid-r,y+.68),at(mid+r,y+.68),1.98)
          for(const t of [mid-r,mid+r])bar(t-.05,t+.05,y+.68,y+2.66,.03,.14,frame)
          bar(mid-r,mid+r,y+1.58,y+1.65,.05,.14,frame)
          for(const v of [.62,2.66])bar(mid-r-.16,mid+r+.16,y+v,y+v+.11,.1,.44,sill)
        }
      }
      bar(0,L,roof-.35,roof-.12,.21,.65,'#914d36')
      for(const start of [0,L-8]){
        for(let j=0;j<24;j++){
          const a=start+j/3,b=a+1/3,t=roof+.42+1.46*Math.sin(Math.PI*(j+.5)/24)**4
          bar(a,b,roof-.4,t,.16,.49,cream)
          bar(a,b,t,t+.11,.17,.58,frame)
        }
      }
    }
    bar(0,L,roof,roof+.18,0,.36,cream)
  }
  return {blockedAt,draw}
}
