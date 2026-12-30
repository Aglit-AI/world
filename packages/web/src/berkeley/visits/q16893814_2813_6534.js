import {addBench} from '../../worlds/earth/benches.js'
// La Cañada High School, Building A. Local metres east and south.
// DPR 523, Building A, September 2020, pp. 21–22. Approx. 235 by 100 feet.
import {handmade} from '../handmade.js'

const id='q16893814',name='La Cañada High School'
const L=35.814,W=15.24,H=3.86
const chalk='#f1efe7',stone='#d1cfc5',shadow='#99968c',sand='#c4b79d'
const steel='#828889',glass='#40555b',red='#9c3943'


// Coordinates relative to A roof centre, local x east, z south.
export function apply(data,frame,key,i,j){
  if(i!==2813||j!==6534)return
  const [east,Z]=frame.position(34.19307494,-118.17859590),X=east-L
  function at(x,z){
    const k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    return data.cells.get(k)
  }
  // OFM 14/2813/6534, extent 4096. The provider includes the union
  // in addition to the individual school buildings. Require every ring,
  // including voids, in provider order. No geographic deletion radius.
  const mapped=[...data.cells.values()].flatMap(c=>c.houses)
  const change=new Map()
  let existing=mapped
  if(Number.isFinite(frame.span)&&frame.span>0){
    const footprints=[
      [[2216,1183,2158,1183,2158,1177,2154,1177,2154,1125,2158,1125,2158,1119,2296,1120,2296,1126,2299,1126,2299,1178,2295,1178,2295,1184]], // A
      [[2224,1218,2254,1249,2219,1283,2185,1248,2220,1214]], // library
      [[2215,1218,2216,1210,2213,1207,2216,1203,2216,1195,2212,1191,2216,1188,2216,1183,2224,1183,2224,1188,2227,1191,2224,1195,2224,1203,2228,1206,2224,1210,2224,1218,2220,1214]], // library link
      [[2171,1105,2171,1120,2165,1119,2166,1102]], // north link W
      [[2200,1102,2207,1102,2207,1120,2200,1120]], // north link W centre
      [[2243,1102,2250,1102,2250,1120,2243,1120]], // north link E centre
      [[2278,1102,2284,1102,2284,1120,2279,1120]], // north link E
      [[2166,1102,2136,1103,2135,1089,2053,1089,2052,1059,2059,1059,2059,1054,2131,1055,2146,1053,2147,1067,2166,1066,2166,1071,2173,1071,2174,1087,2172,1087,2173,1105]], // retained west wing
      [[2200,1102,2197,1102,2197,1096,2190,1096,2190,1067,2198,1067,2198,1048,2190,1048,2190,1024,2216,1023,2216,1015,2214,1015,2214,1005,2224,1005,2224,1014,2225,1014,2225,1005,2245,1005,2245,1024,2261,1024,2261,1005,2344,1006,2344,1008,2346,1008,2346,1016,2343,1016,2343,1040,2345,1040,2345,1048,2328,1048,2328,1102],
      [2253,1067,2260,1067,2260,1048,2253,1048]], // retained north wing
      [[2344,1006,2344,1008,2346,1008,2346,1016,2343,1016,2343,1040,2345,1040,2345,1048,2328,1048,2328,1102,2284,1102,2284,1120,2296,1120,2296,1126,2299,1126,2299,1178,2295,1178,2295,1184,2224,1183,2224,1188,2227,1191,2224,1195,2224,1203,2228,1206,2224,1210,2224,1218,2254,1249,2219,1283,2185,1248,2215,1218,2216,1210,2213,1207,2216,1203,2216,1195,2212,1191,2216,1188,2216,1183,2158,1183,2158,1177,2154,1177,2154,1125,2158,1125,2158,1119,2165,1119,2166,1102,2136,1103,2135,1089,2053,1089,2052,1059,2059,1059,2059,1054,2131,1055,2146,1053,2147,1067,2166,1066,2166,1071,2173,1071,2171,1120,2200,1120,2200,1102,2197,1102,2197,1096,2190,1096,2190,1067,2198,1067,2198,1048,2190,1048,2190,1024,2216,1023,2216,1015,2214,1015,2214,1005,2224,1005,2224,1014,2225,1014,2225,1005,2245,1005,2245,1024,2261,1024,2261,1005],
      [2206,1119,2243,1119,2243,1102,2206,1102],
      [2249,1119,2278,1120,2278,1102,2249,1102],
      [2253,1067,2260,1067,2260,1048,2253,1048]], // combined outline with three voids
    ]
    const scale=4096/frame.span
    const matches=(h,rings)=>h.rim?.length===rings.length&&rings.every((coords,n)=>{
      const ring=h.rim[n]
      return ring.length*2===coords.length&&ring.every(([x,z],k)=>
        Math.abs((x-east)*scale+2297.00009984-coords[2*k])<.015&&
        Math.abs((z-Z)*scale+1149.00037434-coords[2*k+1])<.015)
    })
    const groups=footprints.map(rings=>mapped.filter(h=>matches(h,rings)))
    if(groups.some(g=>g.length)){
      if(!groups.every(g=>g.length===1))return
      const found=groups.map(g=>g[0])
      const [admin,library,passage,...rest]=found
      const links=rest.slice(0,4),outline=found[9]
      const guarded=h=>h.campusArt||h.authored||h.protected||h.detailTier!=null||
        h.coverageTier!=null||h.inferred||h.anchor||h.part||h.entrances?.length||
        h.doors?.length||h.entrance||h.interior||h.entryId||h.reviewedShell||
        h.lift!==0||h.tiered||h.mappedCanopy||h.mappedPost
      if([admin,library,passage,outline,...links].some(guarded))return
      for(const h of [admin,library,passage,outline])change.set(h,null)
      // Keep each independent north passage up to the new north wall.
      // Clip both crossing edges at the actual wall, not at the old tips.
      for(const h of links){
        const edge=Z-W-.001,old=h.rim[0],ring=[]
        for(let k=0;k<old.length;k++){
          const [x,z]=old[k],[a,b]=old[(k+1)%old.length]
          if(z<=edge)ring.push([x,z])
          if((z<=edge)!==(b<=edge))ring.push([x+(a-x)*(edge-z)/(b-z),edge])
        }
        if(ring.length!==4)return
        const size=ring.reduce((s,[x,z],k)=>{
          const [a,b]=ring[(k+1)%ring.length]
          return s+(x-X)*(b-Z)-(z-Z)*(a-X)
        },0)/2
        if(!(size>0&&size<h.size&&size>.83*h.size))return
        const x=ring.reduce((s,p)=>s+p[0]/4,0),z=ring.reduce((s,p)=>s+p[1]/4,0)
        change.set(h,{...h,x,z,size,rim:[ring]})
      }
      existing=mapped.filter(h=>!change.has(h)).concat(links.map(h=>change.get(h)))
    }
  }
  const clear=(x,z,l,w)=>!existing.some(h=>{
    if(Math.abs(h.x-x)<l&&Math.abs(h.z-z)<w)return true
    return h.rim?.some(r=>{
      let inside=false
      for(let a=0,b=r.length-1;a<r.length;b=a++){
        const [u,v]=r[a],[p,q]=r[b]
        if(Math.abs(u-x)<l&&Math.abs(v-z)<w)return true
        if((v>z)!==(q>z)&&x<u+(p-u)*(z-v)/(q-v))inside=!inside
        for(const s of [-1,1]){
          const t=(x+s*l-u)/(p-u),f=(z+s*w-v)/(q-v)
          if(t>0&&t<1&&Math.abs(v+t*(q-v)-z)<w||f>0&&f<1&&Math.abs(u+f*(p-u)-x)<l)return true
        }
      }
      return inside
    })
  })
  // Treat the mapped A and library as one transaction. Unmatched
  // geometry still passes through the unchanged collision predicate.
  if(!clear(X,Z,L,W)||change.size&&!clear(X-3,Z+47,20,19))return
  const reserved=[]
  let northBase,libraryBase
  function wing(x,z,l,w,tag){
    const a=X+x,b=Z+z
    if(tag==='B'&&!clear(a,b,l,w+3))return
    const rim=[[-l,-w],[l,-w],[l,w],[-l,w]]
    if(tag==='B')rim.splice(2,0,[l-14,w],[l-14,w+3],[-l+7,w+3],[-l+7,w])
    const art=building(a,b,l,w,tag)
    at(a,b).houses.push({...handmade,name:art.name,x:a,z:b,rim:[rim.map(([u,v])=>[u+a,v+b])],
      size:4*l*w,height:3*H,levels:3,shape:'flat',pitched:false,lift:0,unknown:false,
      colour:chalk,tile:stone,anchor:art.door,campusArt:art})
    reserved.push([a,b,l,w+(tag==='B'?3:0)])
  }
  const quad=clear(X-3,Z+47,20,19)
  const twin=clear(X+15,Z-45,37.6428,23.3172)
  wing(0,0,L,W,'A')
  wing(15,-45,37.6428,20.3172,'B')
  if(quad)reserved.push([X-3,Z+47,20,19])
  if(quad){
    const a=X-3,b=Z+47,r=Math.SQRT1_2,l=11.8872,rise=3.6576,uid=id+'-801',title='Library · 801'
    const world=(u,v)=>[a+(u+v)*r,b+(v-u)*r]
    const rim=[[-l,-l],[l,-l],[l,l],[-l,l]].map(p=>world(...p))
    const parts=[],blocks=[],seats=[],features=[],doors=[],entries=[],glazingLines=[],furniture=[]
    function piece(u,v,w,d,lo,hi,color,block=true){
      const [x,z]=world(u,v)
      parts.push([x,z,w,d,lo,hi,color])
      if(block)blocks.push([x,z,w,d,lo,hi])
    }
    piece(0,0,2*l+4,2*l+4,-.32,0,'#c6b598')
    for(const s of [-1,1]){
      for(const t of [-1,1])piece(s*8,t*8,.55,.55,-rise-.6,-.32,stone)
      const [x,z]=world(s*l,0)
      const key=uid+(s>0?'-ne':'-sw')
      entries.push({id:key,x,z,normal:s>0?3*Math.PI/4:-Math.PI/4,primary:s>0,length:2.8})
      features.push({id:key,name:s>0?'Quad entrance':'Southwest entrance',kind:'exit',x:s*l,z:0,to:[],outdoors:true,publicEntry:true})
      doors.push([s*l,0,0,2.8])
      for(const t of [-1,1]){
        if(s<0||t<0)piece(s*l,t*(l+1.4)/2,.22,l-1.4,0,4.1,'#a69272')
        else{
          piece(l,(l+1.4)/2,.22,l-1.4,0,1,stone)
          piece(l,(l+1.4)/2,.22,l-1.4,3.4,4.1,stone)
          const [gx,gz]=world(l,(l+1.4)/2)
          blocks.push([gx,gz,.12,l-1.4,1,3.4])
          glazingLines.push([l,1.4,l,l])
          for(let j=2;j<12;j+=2)piece(l,j,.16,.18,1,3.4,steel)
        }
      }
      piece(s*l,0,.22,2.8,2.5,4.1,stone)
      if(s<0)piece(0,s*l,2*l,.22,0,4.1,'#a69272')
      else{
      piece(0,s*l,2*l,.22,0,1,stone)
      piece(0,s*l,2*l,.22,3.4,4.1,stone)
      glazingLines.push([-l,s*l,l,s*l])
      const [gx,gz]=world(0,s*l)
      blocks.push([gx,gz,2*l,.12,1,3.4])
      for(let j=-4;j<=4;j++)piece(j*3,s*l,.14,.24,1,3.4,steel)
      }
      for(const u of [-8,-4,4,8]){
        piece(u,s*8.6,.82,5.1,0,1.94,'#80583e')
        for(let k=0;k<5;k++)piece(u,s*8.6,.93,5.16,.28+k*.35,.36+k*.35,'#c69d73',false)
        furniture.push([u,s*8.6,.82,5.1])
      }
      for(const u of [-7,0,7]){
        piece(u,s*3.85,3,.94,.68,.78,'#b08054')
        for(const t of [-1,1])piece(u+t*1.21,s*3.85,.12,.82,0,.68,steel)
        piece(u,s*2.9,2.78,.43,0,.52,'#986449')
        seats.push([...world(u,s*2.9),s])
        furniture.push([u,s*3.85,3,.94],[u,s*2.9,2.78,.43])
      }
    }
    // Stairs follow the northeast and southeast faces. Keep both flights
    // outside the deck and bring their landings back to the same gallery.
    const lower=[]
    for(const s of [-1,1]){
      const point=t=>s===1?[l+3.1,t]:[t,l+3.1]
      const size=(w,d)=>s===1?[w,d]:[d,w]
      for(let j=0;j<24;j++){
        const h=rise*((j+1)/24-1)
        piece(...point(6-(j+.5)/2),...size(2.2,.5),h-.17,h,stone)
        piece(...point(6-(j+.5)/2).map((v,k)=>v+(k===(s===1?0:1)?1.06:0)),.13,.13,h,h+.96,steel,false)
      }
      piece(...point(-7.15),...size(2.2,2.3),-.25,0,stone)
      for(const [dest,to,t] of [[lower,'2',6.2],[features,'1',-7.15]]){
        const [x,z]=point(t)
        dest.push({id:uid+'-stair'+s+to,name:s===1?'Northeast stairs':'Southeast stairs',x,z,kind:'stairs',to:[to]})
      }
      for(const k of [-1,1]){
        const outer=s*(l+1.91)
        const end=s===1&&k===-1
        const start=end?4.3:0,finish=(s!==k?11.9:13.7)
        if(!end){
          piece(outer,k*(start+finish)/2,.1,finish-start,0,.94,steel)
          piece(k*(start+finish)/2,outer,finish-start,.1,0,.94,steel)
        }else for(const [p,q] of [[0,5.9],[8.4,11.9]]){
          piece(outer,-(p+q)/2,.1,q-p,0,.94,steel)
          piece(-(p+q)/2,outer,q-p,.1,0,.94,steel)
        }
      }
    }
    for(let k=-5;k<=5;k++){
      piece(k*1.85,0,.14,20,3.88,4.06,chalk,false)
      piece(0,k*1.85,20,.14,3.88,4.06,chalk,false)
    }
    for(const s of [-1,1]){
      piece(0,s*6,3,.87,-rise+.7,-rise+.79,'#864f37')
      piece(0,s*6,.28,.28,-rise,-rise+.7,steel)
    }
    const plans=[{building:uid,id:'1',floorLabel:'F1',y:0,revision:3,estimated:true,trainingEligible:false,
      rooms:[{id:uid+'-quad',name:'Open patio',kind:'hall',x:-16,z:-16,w:32,d:32}],features:lower,doors:[],furniture:[],windows:[],footprints:[]},
      {building:uid,id:'2',floorLabel:'F2',y:rise,revision:3,estimated:true,trainingEligible:false,
      rooms:[{id:uid+'-reading',name:'Reading room',kind:'room',x:-l,z:-l,w:2*l,d:2*l}],
      features,doors,furniture,glazingLines,windows:[],footprints:[]}]
    let base,offset,ground
    const local=(x,z)=>[(x-a-z+b)*r,(x-a+z-b)*r]
    const door=entries.find(e=>e.primary)
    const art={id:uid,name:title,door,entryId:door.id,plans,wall(){},splitContact:()=>true,
      mapAt(x,z,y){
        const [u,v]=local(x,z)
        if(base==null||Math.max(Math.abs(u),Math.abs(v))>16.4)return
        const dy=y+ground(door.x,door.z)-base
        if(dy<-.8||dy>rise+4)return
        const upper=dy>rise-.35
        return {name:title,plans,id:upper?'2':'1',room:upper?'Reading room':'Open patio',x:u,z:v,planAngle:-Math.PI/4,outline:true,obstacles:[]}
      },
      walkAt(x,z){
        const [u,v]=local(x,z)
        if(base==null)return
        if(Math.max(Math.abs(u),Math.abs(v))<=l+2)return base
      },
      blockedAt(x,z){return blocks.some(([cx,cz,w,d,lo,hi])=>lo<2-rise&&hi>.1-rise&&hi-lo>.3&&Math.abs(x-cx-z+cz)*r<w/2&&Math.abs(x-cx+z-cz)*r<d/2)},
      interior(host,kit){
        base=host.base;libraryBase=base;offset=kit.offset;ground=kit.ground
        entries.forEach(e=>host.doors.push({...e,y:base+rise}))
        if(kit.store)for(const [x,z,w,d,lo,hi] of blocks)
          kit.store.add(kit.solid(offset.x+x,offset.z+z,w/2,d/2,Math.PI/4,offset.y+base+rise+lo,offset.y+base+rise+hi,'wall'))
      },
      drawElevation(h,{i,T,box,tri,parent,base:floor}){
        const y=floor+rise
        if(i)return true
        for(const [x,z,w,d,lo,hi,c] of parts)box(x,y+(hi+lo)/2,z,w,hi-lo,d,Math.PI/4,c)
        for(let k=0;k<4;k++){
          const vertex=([x,z],scale,h)=>[a+(x-a)*scale,y+h,b+(z-b)*scale]
          const p=rim[k],q=rim[(k+1)%4]
          const A=vertex(p,1.22,4.1),B=vertex(q,1.22,4.1),C=vertex(q,.18,4.36),D=vertex(p,.18,4.36)
          tri(A,D,B,chalk);tri(B,D,C,chalk)
          const top=vertex(p,.03,7.12),next=vertex(q,.03,7.12)
          tri(D,top,C,k%2?'#73a6b0':'#e0be7b');tri(C,top,next,chalk)
        }
        if(offset)for(const [x,z,s] of seats)addBench(parent,new T.Matrix4().makeRotationY(Math.PI/4+(s>0?0:Math.PI)).setPosition(x,y,z),offset)
        for(const s of [1,2]){
          const [x,z]=s===1?world(0,l):world(l,(l+1.4)/2)
          const pane=new T.Mesh(new T.BoxGeometry(s===1?2*l:l-1.4,2.4,.055),new T.MeshPhongMaterial({color:0x84abb2,transparent:true,opacity:.3,depthWrite:false}))
          pane.position.set(x,y+2.2,z);pane.rotation.y=s===1?Math.PI/4:-Math.PI/4;pane.userData.glass=true;pane.userData.lightSource=false
          pane.addEventListener('dispose',()=>{pane.geometry.dispose();pane.material.dispose()})
          parent.add(pane)
        }
        return true
      }}
    at(a,b).houses.push({...handmade,name:title,x:a,z:b,rim:[rim],size:4*l*l,height:rise+4.1,levels:2,shape:'flat',pitched:false,
      lift:0,unknown:false,colour:stone,tile:stone,anchor:art.door,campusArt:art})
  }

  // Building D. West of A, south of the 7/8 loop. Coordinates in metres.
  const dx=-71,dz=-8,half=26.5,back=12,level=4.08,top=8.16
  const irc=clear(X+dx,Z+dz,half+.25,13.4)
  const tx=X+dx+half
  let aDatum,dDatum
  function linkHeight(x,z,ground){
    const a=aDatum??ground(X,Z),d=dDatum??ground(X+dx,Z+dz)
    const t=Math.max(0,Math.min(1,(x-tx)/(X-L-tx)))
    return d+(a-d)*t
  }
  if(irc){
    const cx=X+dx,cz=Z+dz,uid=id+'-d',title='Information Resource Center'
    const block='#c1b49f',edge='#ded7c9',frameColor='#57787a',wood='#b98857'
    const north=x=>-13+1.8*(x/half)**2
    const curve=Array.from({length:21},(_,k)=>{const x=half*(k/10-1);return [x,north(x)]})
    const rim=[...curve,[half,back],[-half,back]]
    reserved.push([cx,cz,half,13])
    const boxes=[],contacts=[],windows=[],seats=[],entries=[],plans=[0,1].map(n=>({
      id:String(n+1),building:uid,revision:3,y:n*level,floorLabel:'F'+(n+1),
      estimated:true,trainingEligible:false,rooms:[],doors:[],doorIds:[],features:[],
      footprints:[],furniture:[],glazingLines:[],windows:[],obstacles:[]
    }))
    const part=(x,z,w,d,lo,hi,color,t=0)=>boxes.push([x,z,w,d,lo,hi,color,t])
    function solid(x,z,w,d,lo,hi,color,t=0){
      part(x,z,w,d,lo,hi,color,t)
      contacts.push([x,z,w,d,lo,hi,t])
    }
    function room(n,label,x,z,w,d,kind='room'){
      const p=plans[n]
      p.rooms.push({id:uid+'-'+n+'-'+p.rooms.length,name:label,x,z,w,d,kind})
    }
    function opening(n,x,z,w,d,label,normal,primary=false){
      const p=plans[n],key=uid+'-'+n+'-'+p.doors.length
      p.doors.push([x,z,w,d]);p.doorIds.push(key)
      if(normal==null)return
      entries.push({id:key,x:cx+x,z:cz+z,normal,length:w||d,primary})
      p.features.push({id:key,entryId:key,x,z,name:label,kind:'exit',publicEntry:true,outdoors:true,to:[]})
    }
    function wall(n,x0,z0,x1,z1,gap,width=2,label,normal,primary){
      const vertical=x0===x1,y=n*level
      const segment=(a,b,lo,hi,color)=>{
        if(b<=a)return
        if(vertical)solid(x0,(a+b)/2,.2,b-a,y+lo,y+hi,color)
        else solid((a+b)/2,z0,b-a,.2,y+lo,y+hi,color)
      }
      const a=vertical?z0:x0,b=vertical?z1:x1
      if(gap==null){segment(a,b,0,level,block);return}
      const u=gap-width/2,v=gap+width/2
      segment(a,u,0,level,block);segment(v,b,0,level,block)
      segment(u,v,2.54,level,edge)
      for(const t of [u-.05,v+.05])segment(t-.05,t+.05,0,2.54,frameColor)
      opening(n,vertical?x0:gap,vertical?gap:z0,vertical?0:width,vertical?width:0,label,normal,primary)
    }
    // A full-height reading room under the bowed northern clerestory.
    solid(0,.4,53,23.2,-.32,0,'#a4998b')
    solid(0,.4,53,23.2,top-.25,top,'#ccc9be')
    for(let j=0;j<20;j++){
      const [x,z]=curve[j],[u,v]=curve[j+1],a=(x+u)/2,b=(z+v)/2
      const width=Math.hypot(u-x,v-z),turn=-Math.atan2(v-z,u-x)
      solid(a,b,width+.012,.28,0,.58,edge,turn)
      part(a,b,width+.012,.27,level-.15,level+.13,edge,turn)
      part(a,b,width+.012,.3,top-.93,top+.24,block,turn)
      part(x,z,.088,.29,.58,top-.93,frameColor,turn)
      part(a,b,.055,.15,.58,top-.93,frameColor,turn)
      contacts.push([a,b,width,.11,.58,top-.93,turn])
      for(const [lo,hi] of [[.58,level-.15],[level+.13,top-.93]])
        windows.push([a,b,width,turn,lo,hi])
      plans[0].glazingLines.push([x,z,u,v])
      // Fascia and roof infill meet the straight rear field.
      const depth=-11.16-Math.min(z,v)
      for(const [lo,hi] of [[-.3,0],[top-.25,top]])
        solid(a,-11.16-depth/2,u-x,depth,lo,hi,lo<0?'#a4998b':'#ccc9be')
    }
    for(let n=0;n<2;n++){
      const y=n*level
      wall(n,-half,-11.2,-half,back)
      wall(n,half,0,half,back,n?null:8,2.8,'Building A entrance',Math.PI/2,true)
      wall(n,half,-11.2,half,0,n?null:-3.6,2.4,'Textbook entrance',Math.PI/2)
      wall(n,-half,back,half,back)
      for(const s of [-1,1])for(let m=1;m<=14;m++){
        const h=y+m*.265
        for(const [f,t] of !n&&s>0?[[-11.2,-4.8],[-2.4,6.6],[9.4,back]]:[[-11.2,back]])
          part(s*(half+.104),(f+t)/2,.014,t-f,h,h+.014,'#a99d89')
      }
      const sign=n?1:-1
      plans[n].features.push({id:uid+'-flight-'+n,name:'Gallery stairs',kind:'stairs',
        x:sign*5.35,z:3.1,to:[String(2-n)]})
      plans[n].footprints.push({kind:'step',points:[[-4.5,2],[4.5,2],[4.5,4.2],[-4.5,4.2]]})
    }
    // Over the south half only. The continuous cut follows the run.
    for(const [x,z,w,d] of [[0,1,53,2],[0,8.1,53,7.8],[-15.5,3.1,22,2.2],[15.5,3.1,22,2.2]])
      solid(x,z,w,d,level-.23,level,edge)
    for(let k=0;k<26;k++){
      const x=-4.5+(k+.5)*9/26,y=(k+1)*level/26
      solid(x,3.1,9/26,2.2,y-.15,y,stone)
      for(const z of [2.04,4.16]){
        part(x,z,9/26,.075,y+.9,y+.98,steel)
        if(k%2===0)part(x,z,.045,.045,y,y+.92,steel)
      }
    }
    // The sloping handrail used to be visual only. Use a waist-high contact
    // per tread, leaving the centre and both landing approaches open.
    for(let k=0;k<26;k++){
      const x=-4.5+(k+.5)*9/26,y=(k+1)*level/26
      for(const z of [2.04,4.16])contacts.push([x,z,9/26,.075,y,y+.98,0])
      part(x-4.5/26+.016,3.1,.031,2.03,y,y+.007,'#8e8575')
    }
    for(const z of [1.96,4.24])solid(0,z,9,.07,level,level+.96,steel)
    solid(0,.07,53,.12,level,level+1.06,frameColor)
    room(0,'Reading room',-half,-13,39.5,13)
    room(0,'Textbook room',13,-13,13.5,13)
    // Use the same twenty chords for both floor views and the glazing.
    const joint=curve.findIndex(([x])=>x>=13)
    const [x1,z1]=curve[joint-1],[x2,z2]=curve[joint]
    const seam=[13,z1+(z2-z1)*(13-x1)/(x2-x1)]
    plans[0].rooms[0].visitRings=[[...curve.slice(0,joint),seam,[13,0],[-half,0]]]
    plans[0].rooms[1].visitRings=[[seam,...curve.slice(joint),[half,0],[13,0]]]
    room(0,'Library desk',-half,0,13.5,6,'office')
    room(0,'Gallery stairs',-13,0,26,6,'hall')
    room(0,'Workroom',13,0,13.5,6,'office')
    room(0,'Entrance hall',-half,6,53,6,'hall')
    wall(0,13,north(13),13,6)
    wall(0,13,0,half,0,18)
    wall(0,13,6,half,6,21)
    wall(0,-13,0,-13,6,3)
    wall(0,-half,0,-13,0,-18)
    wall(0,-half,6,-13,6,-18)
    room(1,'Computer lab',-half,0,16,12,'classroom')
    room(1,'Upper gallery',-10.5,0,21,12,'hall')
    room(1,'Upstairs IRC classroom',10.5,0,16,12)
    // Keep the two existing clear openings, IDs and head heights. Return the
    // west jambs around the wall and leave the 2 m aisle completely clear.
    for(const s of [-1,1])wall(1,s*10.5,0,s*10.5,12,7.6)
    for(const z of [6.54,8.66])part(-10.5,z,.29,.105,level,level+2.54,frameColor)
    part(-10.5,7.6,.29,2.2,level+2.54,level+2.65,frameColor)
    // The threshold strip shares the floor datum.
    part(-10.52,7.6,.37,1.98,level+.002,level+.008,stone)
    function desk(n,x,z,width,computer=false,reading=false){
      const y=n*level
      part(x,z,width,.86,y+.71,y+.8,wood)
      for(const s of [-1,1])part(x+s*(width/2-.13),z,.09,.72,y,y+.71,steel)
      contacts.push([x,z,width,.86,y,y+.8,0])
      plans[n].furniture.push([x,z,width,.86])
      const count=Math.floor(width/1.55)
      for(let k=0;k<count;k++){
        const a=x+(k-(count-1)/2)*width/count
        if(computer){
          part(a,z+.16,.09,.1,y+.8,y+1.03,steel)
          part(a,z+.16,.68,.09,y+.98,y+1.39,'#343c3e')
          part(a,z-.18,.48,.16,y+.8,y+.825,'#3e4447')
        }
        if(reading){
          // A book and a separate pair of pages on the shared oak surface.
          part(a,z,.44,.31,y+.8,y+.824,k%2?'#49625a':'#884639')
          for(const side of [-1,1])part(a+side*.104,z,.198,.294,y+.824,y+.836,'#f3ead4')
        }
        part(a,z-.92,.64,.48,y+.44,y+.52,'#865632')
        if(reading||n===1){
          part(a,z-1.145,.57,.042,y+.72,y+.94,wood)
          for(const t of [-1,1])part(a+t*.235,z-1.145,.04,.04,y+.47,y+.86,steel)
        }
        for(const t of [-1,1])part(a+t*.23,z-.92,.052,.41,y,y+.44,steel)
        const lab=n===1&&x< -10.5
        if(lab){
          // Screens face the chairs. The non-emissive back and inset bezel
          // stay separate from the shared room lighting.
          part(a,z+.108,.609,.017,y+1.025,y+1.35,'#435968')
          part(a,z+.093,.51,.013,y+1.26,y+1.29,'#9db9bc')
          part(a+.37,z-.15,.087,.135,y+.8,y+.835,steel)
          part(a,z-.92,.59,.43,y+.52,y+.533,'#3d5761')
        }
        contacts.push([a,z-.92,.64,.48,y,y+.52,0])
        if(lab)contacts.push([a,z-1.145,.57,.042,y+.52,y+.94,0])
        seats.push([a,z-.92,y])
        plans[n].furniture.push([a,z-.92,.64,.48])
      }
    }
    for(const z of [-8.8,-5.4,-2.1]){
      // Keep the original seat anchors, including the continuous aisle at x=-6.5.
      desk(0,-12,z,7.9,z!==-8.8,z===-8.8)
      desk(0,-1,z,7.9,true)
    }
    // The six seats in each row keep their original addBench anchors.
    for(const z of [3.1,6.4,9.7])desk(1,-19,z,9.5,true)
    // Instructor table on the east end, out of the return aisle.
    desk(1,-12.46,10.84,2.12,true)
    // South teaching wall, leaving a continuous front cross aisle.
    part(-19,11.82,7.42,.13,level+.84,level+2.88,frameColor)
    part(-19,11.74,7.24,.06,level+.94,level+2.78,'#e2e8de')
    part(-19,11.65,7.31,.19,level+.89,level+.94,steel)
    for(const [i,tint] of [red,steel,glass].entries())
      part(-21.9+i*.21,11.62,.155,.038,level+.94,level+.98,tint)
    // Charging cabinet with recessed door faces and paired pulls.
    solid(-25.88,4.88,.87,5.4,level,level+1.07,wood)
    plans[1].furniture.push([-25.88,4.88,.87,5.4])
    part(-25.88,4.88,.93,5.46,level+1.07,level+1.11,edge)
    for(let k=0;k<6;k++){
      const z=2.64+.896*k
      part(-25.43,z,.047,.85,level+.11,level+.99,'#8a6950')
      part(-25.38,z+(k%2?-.31:.31),.04,.041,level+.56,level+.76,steel)
    }
    // Short carpet bands mark the gallery turn without spanning the stair void.
    for(let k=0;k<4;k++)part(-9.8+k*.38,7.6,.24,1.72,level+.002,level+.006,'#81918f')
    const fixtures=[],components=[]
    function panel(group,floor,x,z,y){
      const key=uid+'-'+group+'-'+fixtures.length
      const position=[x,y,z]
      const housing=key+'-housing'
      part(x,z,2.22,.63,y+.034,y+.125,edge)
      fixtures.push({position,id:key})
      components.push({id:housing,lightSource:false,glass:false},
        {id:key,glass:false,lightSource:true,light:{kind:'panel',position,
          floorId:String(floor),color:'#fff1d9',control:'dusk',groupId:uid+'-'+group}})
    }
    for(const x of [-22.1,-16.3,-12.55])for(const z of [2.8,6.1,9.4])
      panel('lab',2,x,z,top-.42)
    for(const x of [-8,0,6])panel('gallery',2,x,6.8,top-.42)
    for(const x of [-13,-6.5,0])for(const z of [-8.8,-3.5]){
      for(const side of [-.82,.82])part(x+side,z,.026,.026,5.93,top-.24,steel)
      panel('reading',1,x,z,5.82)
    }
    // Upper landing turns east through the existing passage at (10.5,7.6).
    // Open side aisles extend to the presentation wall beyond the front row.
    for(const z of [3.2,6.5,9.25])desk(1,19,z,7.8)
    const board='#eef0e5'
    part(19,11.83,7.3,.08,level+.91,level+2.76,frameColor)
    part(19,11.775,7.14,.04,level+1,level+2.67,board)
    part(19,11.69,7.2,.18,level+.91,level+.975,steel)
    for(let k=0;k<3;k++)part(16+k*.22,11.67,.17,.04,level+.975,level+1.01,[red,glass,steel][k])
    // Instructor station and a low supply cabinet. Contacts span the full support.
    for(const [x,z,w,d,h] of [[13.54,10.67,1.98,.76,.95],[25.83,4.6,.88,5.2,.86]]){
      solid(x,z,w,d,level,level+h,wood)
      part(x,z,w+.05,d+.05,level+h,level+h+.04,edge)
      plans[1].furniture.push([x,z,w,d])
    }
    for(let j=0;j<5;j++){
      part(25.38,2.56+j*1.02,.05,.97,level+.12,level+.78,'#986f4d')
      part(25.336,2.56+j*1.02,.05,.29,level+.58,level+.62,steel)
    }
    // Recess the printing station against the east reading-room partition.
    solid(12.41,-2.15,.87,1.85,0,.84,wood)
    part(12.41,-2.15,.72,1.04,.84,1.26,edge)
    part(12.03,-2.15,.07,.77,1.02,1.12,glass)
    part(12.41,-2.15,.76,1.08,1.26,1.32,steel)
    plans[0].furniture.push([12.41,-2.15,.87,1.85])
    plans[0].features.push({id:uid+'-printing',x:11.53,z:-2.15,name:'Printing',kind:'printer',to:[]})
    desk(0,-22,3.6,4.8);desk(0,16.3,3.7,3.5,true)
    for(const x of [-24,-21,7,10,15,20.5,23]){
      solid(x,-6.95,.78,5.2,0,1.74,wood)
      plans[0].furniture.push([x,-6.95,.78,5.2])
      for(let k=0;k<4;k++){
        part(x,-6.95,.88,5.2,k*.42,k*.42+.055,edge)
        for(let j=0;j<10;j++){
          const z=-9.29+j*.52,y=k*.42+.06
          const colors=['#765849','#426369','#bd8d49','#805052','#516b77']
          if(x>13){
            part(x,z,.81,.49,y,y+.29,colors[(j+3*k)%4])
            continue
          }
          // Stagger spine widths and heights, still inside the original stack contact.
          const split=.16+.05*((j+k)%4)
          part(x,z-.246+split/2,.77,split-.012,y,y+.24+.025*(j%4),colors[(j+k)%5])
          part(x,z+split/2,.765,.48-split,y,y+.31-.018*(k%3),colors[(j+k+2)%5])
        }
      }
    }
    // Concrete entry canopy with three projecting fins, rooftop equipment and seams.
    part(half+1.17,-3.6,2.75,3.4,2.88,3.19,edge)
    part(half+1.17,8,2.75,6.3,2.88,3.19,edge)
    for(const z of [5.6,8,10.4])part(half+.67,z,1.58,.12,3.2,4,stone)
    for(let k=-12;k<=12;k++)part(k*2,.4,.024,22.8,top,top+.015,'#b8b6ae')
    for(const x of [-21,-10,1,12,21]){
      part(x,5.2,3.3,2.1,top,top+.84,shadow)
      for(let k=-3;k<=3;k++)part(x+k*.38,5.2,.15,1.84,top+.84,top+.91,steel)
    }
    for(const s of [-1,1])part(s*half,.4,.28,23.3,top,top+.38,block)
    part(0,back,53,.25,top,top+.38,block)
    const door=entries.find(e=>e.primary)
    let ground,offset
    for(const p of plans){
      const y=p.y
      for(const [x,z,w,d,lo,hi,t] of contacts){
        if(t||hi<=y+.04||lo>=y+1.9||hi-lo<.19)continue
        p.obstacles.push([x,lo,z,w,hi-lo,d])
        if(hi-lo>2)p.footprints.push({kind:'partition',points:[
          [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
      }
    }
    const art={id:uid,name:title,plans,door,components,entryId:door.id,wall(){},splitContact:()=>true,
      blockedAt(px,pz){
        return contacts.some(([a,b,w,d,lo,hi,t])=>{
          if(lo>=2||hi<.1||hi-lo<.19)return false
          const x=px-cx-a,z=pz-cz-b,c=Math.cos(t),s=Math.sin(t)
          return Math.abs(c*x-s*z)<w/2&&Math.abs(s*x+c*z)<d/2
        })
      },
      walkAt(px,pz){
        if(dDatum==null)return
        const x=px-cx,z=pz-cz
        if(Math.abs(x)<=half&&z>=north(x)&&z<=back)return dDatum
        if(px>=tx&&px<=X-L&&Math.abs(pz-Z)<1.6)return linkHeight(px,pz,ground)
        if(px>=tx&&px<=tx+4.6&&Math.abs(z+3.6)<1.4)return linkHeight(px,pz,ground)
        if(px>=tx+1.8&&px<=tx+4.6&&z>=-3.6&&z<=8)return linkHeight(px,pz,ground)
      },
      mapAt(px,pz,relative){
        if(dDatum==null)return
        const x=px-cx,z=pz-cz,y=relative+ground(door.x,door.z)-dDatum
        if(z<north(x)||y<-.32||y>=top)return
        const p=plans[y>=level-.28?1:0]
        const room=p.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
        if(room)return {name:title,plans,id:p.id,room:room.name,x,z,planAngle:0,outline:true,obstacles:p.obstacles}
      },
      interior(host,kit){
        dDatum=host.base;ground=kit.ground;offset=kit.offset
        for(const entry of entries)host.doors.push({...entry,y:dDatum})
        if(!kit.store)return
        const y=offset.y+dDatum
        for(const [x,z,w,d,lo,hi,t] of contacts)
          kit.store.add(kit.solid(offset.x+cx+x,offset.z+cz+z,w/2,d/2,t,y+lo,y+hi,'wall'))
      },
      drawElevation(h,{i,T,box,tri,parent,base,night}){
        if(i)return true
        for(const [x,z,w,d,lo,hi,c,t] of boxes)box(cx+x,base+(hi+lo)/2,cz+z,w,hi-lo,d,t,c)
        if(offset)for(const [x,z,y] of seats){
          const m=new T.Matrix4().makeScale(.64/2.78,1,1).setPosition(cx+x,base+y,cz+z)
          addBench(parent,m,offset)
        }
        const mat=new T.MeshPhongMaterial({color:0x87b4be,opacity:.26,transparent:true,depthWrite:false,shininess:42})
        const glassWall=new T.InstancedMesh(new T.BoxGeometry(1,1,.05),mat,windows.length)
        windows.forEach(([x,z,w,t,lo,hi],k)=>{
          const m=new T.Matrix4().makeRotationY(t).scale(new T.Vector3(w,hi-lo,1))
          glassWall.setMatrixAt(k,m.setPosition(cx+x,base+(lo+hi)/2,cz+z))
        })
        glassWall.userData.glass=true
        glassWall.userData.lightSource=false
        glassWall.addEventListener('dispose',()=>{mat.dispose();glassWall.geometry.dispose()})
        parent.add(glassWall)
        // One batch, two short non-shadowing pools. Nothing attached to the
        // global scene or individual bulbs survives a block unload.
        const emitter=new T.MeshBasicMaterial({color:'#fff1d9'})
        const panels=new T.InstancedMesh(new T.BoxGeometry(2.09,.066,.51),emitter,fixtures.length)
        fixtures.forEach(({position:[x,y,z]},k)=>{
          panels.setMatrixAt(k,new T.Matrix4().makeTranslation(cx+x,base+y,cz+z))
        })
        panels.userData.lightSource=true
        panels.userData.componentIds=fixtures.map(f=>f.id)
        const pools=[[-16.3,top-.58,6.1,5.8],[-6.5,5.65,-3.5,6.6]].map(([x,y,z,r])=>{
          const light=new T.PointLight(0xfff1d9,0,r,2)
          light.position.set(cx+x,base+y,cz+z)
          parent.add(light)
          return light
        })
        const updateLights=()=>{
          const dusk=night?.value??0
          emitter.color.set('#fff1d9').multiplyScalar(.72+.95*dusk)
          for(const light of pools)light.intensity=3+24*dusk
        }
        panels.onBeforeRender=updateLights
        updateLights()
        panels.addEventListener('dispose',()=>{panels.geometry.dispose();emitter.dispose()})
        parent.add(panels)
        if(ground){
          function strip(length,vertex){
            for(let k=0;k<length;k++){
              const a=vertex(k/length,-1),b=vertex(k/length,1)
              const c=vertex((k+1)/length,-1),d=vertex((k+1)/length,1)
              const tint=k%2?'#cfc5b2':'#d3c9b7'
              tri(a,b,c,tint);tri(c,b,d,tint)
            }
          }
          strip(12,(t,s)=>{
            const x=tx+t*(X-L-tx),z=Z+s*1.6
            return [x,linkHeight(x,z,ground)+.014,z]
          })
          strip(6,(t,s)=>{
            const x=tx+t*4.6,z=cz-3.6+s*1.4
            return [x,linkHeight(x,z,ground)+.014,z]
          })
          strip(10,(t,s)=>{
            const x=tx+3.2-s*1.4,z=cz-2.2+t*8.6
            return [x,linkHeight(x,z,ground)+.014,z]
          })
        }
        return true
      }}
    at(cx,cz).houses.push({...handmade,name:title,x:cx,z:cz,rim:[rim.map(([x,z])=>[cx+x,cz+z])],
      size:53*24.4,height:top,levels:2,shape:'flat',pitched:false,lift:0,unknown:false,
      colour:block,tile:stone,anchor:door,campusArt:art})
  }
  const canopy=[[42,14,14],[46,-15,9],[-38,20,11],[-26,18,7],[4,20,5],
    [-23,49,11],[19,54,13],[34,43,7],[38,22,6]]
  // Window sightline to the 7/8 loop. One crown on the centre island.
  if(irc)canopy.push([-106.5,-31.2,6.5],[-42,14,8])
  const inScope=(x,z)=>irc&&x>=tx&&x<=X-L&&z-Z>=-13.1&&z-Z<=2.1||reserved.some(([a,b,l,w])=>Math.abs(x-a)<l+.6&&Math.abs(z-b)<w+.6)||
    x>X+L&&x<X+51&&Math.abs(z-Z)<16||x>X-31&&x<X+32&&z>Z+W&&z<Z+35
  const surveyed=[]
  for(const cell of data.cells.values()){
    cell.trees=cell.trees.filter(row=>{
      if(row[2]==='mapped'){surveyed.push(row);return true}
      return !inScope(row[0],row[1])
    })
  }
  const beds=[]
  if(irc){
    for(const start of [-21,-10,1,12])for(let k=0;k<7;k++){
      const x=start+1.29*k
      beds.push([dx+x,dz-14.12+1.8*(x/half)**2,.68+.09*(k%3)])
    }
  }
  // Two distinct bed heights on the administration lawn. The northern
  // planting turns back toward the courtyard, leaving the through path open.
  for(let k=0;k<8;k++){
    beds.push([37.29,5.54+k*.69,.97+.15*Math.sin(k*1.6)])
    beds.push([38.04,5.89+k*.58,.43+.08*Math.cos(k)])
  }
  for(let k=0;k<12;k++)beds.push([37.64,-5.93-k*.72,.45+.065*Math.cos(k*1.6)])
  for(let k=0;k<6;k++)beds.push([38.8+k*.94,-15.48,.82+.21*Math.cos(k)])
  const planted=[],border=[]
  for(const [u,v,h] of canopy.concat(beds)){
    const x=X+u,z=Z+v
    if(!clear(x,z,.5,.5)||surveyed.some(([a,b])=>Math.hypot(x-a,z-b)<(h>2?3:.8)))continue
    if(reserved.some(([a,b,l,w])=>{
      if(irc&&a===X+dx&&b===Z+dz&&h<2){
        // Use the actual bowed north edge, not the envelope around it.
        return Math.abs(u-dx)<half&&v-dz>=-13+1.8*((u-dx)/half)**2-.45&&v-dz<=back
      }
      return Math.abs(x-a)<l&&Math.abs(z-b)<w
    }))continue
    if(h<2&&u>36&&u<44&&(v>4||v< -5)){
      border.push([u,v,h])
      continue
    }
    planted.push([x,z])
    at(x,z).trees.push([x,z,'mapped',{kind:h>2?(v>17&&u<24?'coastOak':'tree_round_a'):'shrub',height:h}])
  }
  // Both new hosts have now been built. Keep unrelated house identities
  // and re-index trimmed passages if a centre changed 128 m cell.
  if(change.size){
    for(const cell of data.cells.values()){
      if(cell.houses.some(h=>change.has(h)))cell.houses=cell.houses.filter(h=>!change.has(h))
    }
    for(const h of change.values())if(h)at(h.x,h.z).houses.push(h)
  }
  const prior=data.treeFits
  data.treeFits=(x,z,...args)=>(!inScope(x,z)||planted.some(([u,v])=>Math.hypot(x-u,z-v)<.2)||
    surveyed.some(([a,b])=>a===x&&b===z)||Math.abs(Math.abs(z-Z)-8)<.1&&x-X>=38&&x-X<=40)&&prior(x,z,...args)
  function building(X,Z,l,w,tag){
    const main=tag==='A',uid=main?id:id+'-b',title=name+' · Building '+tag
    const span=l-3,depth=w-3,boxes=[],contacts=[],seats=[],panes=[],plans=[],entries=[]
    const part=(x,y,z,width,h,d,color,t=0)=>boxes.push([X+x,y,Z+z,width,h,d,t,color])
    function solid(x,y,z,width,h,d,color){
      part(x,y,z,width,h,d,color)
      contacts.push([X+x,Z+z,width/2,d/2,y-h/2,y+h/2])
    }
    const gap=1.2,run=8
    for(let n=0;n<3;n++){
      const y=n*H,rooms=[],plansWindows=[],doors=[],features=[],furniture=[]
      const room=(name,x,z,w,d,kind='classroom')=>rooms.push({name,x,z,w,d,kind,id:uid+'-'+n+'-'+rooms.length})
      const feature=(name,x,z,kind,to=[])=>features.push({id:uid+'-'+n+'-p'+features.length,name,x,z,kind,to,outdoors:kind==='exit',publicEntry:kind==='exit'})
      room('Hall',-span,-4.2,2*span,8.4,'hall')
      // Two non-overlapping straight flights and their slab openings.
      for(const s of [-1,1]){
        const cut=s===-1?n===1:n===2
        const mid=s*1.35
        if(cut){
          for(const side of [-1,1])solid(side*(l+run/2)/2,y-.12,mid,l-run/2,.24,2.1,stone)
        }else solid(0,y-.12,mid,2*l,.24,2.1,stone)
        if(!main&&n===1&&s>0){
          solid(0,y-.12,4.7,2*l,.24,4.6,stone)
          solid((-l-23)/2,y-.12,(w+7)/2,l-23,.24,w-7,stone)
          solid((l-3)/2,y-.12,(w+7)/2,l+3,.24,w-7,stone)
        }else solid(0,y-.12,s*(w+2.4)/2,2*l,.24,w-2.4,stone)
        if(n<2&&s===(n===0?-1:1)){
          for(const t of [-1,1])for(let k=0;k<24;k++){
            const level=(k+1)*H/24
            part(-s*((k+.5)*run/24-run/2),y+level+.88,mid+t*.99,run/24,.09,.09,steel)
          }
          for(let k=0;k<24;k++){
            const h=(k+1)*H/24
            solid(-s*((k+.5)*run/24-run/2),y+h-.09,mid,run/24,.18,2.1,stone)
          }
          feature('Stairs',s*4.3,mid,'stairs',[String(n+2)])
        }
        if(cut)feature('Stairs',-s*4.3,mid,'stairs',[String(n)])
        const bay=span/5
        for(let k=-5;k<=5;k++){
          const a=bay*k
          solid(a,y+(H-.24)/2,s*(w-.57),.43,H-.24,.48,chalk)
          if(n){
            const bridgeGap=main&&quad&&s===1&&n===1&&(k===-1||k===0)
            if(twin&&((main&&s===-1&&k===3)||(!main&&s===1&&k===1))){
              const crossing=main?21:6
              for(const t of [-1,1]){
                const start=a+t*bay/2,end=crossing+t*1.3
                solid((start+end)/2,y+.51,s*(w-.53),Math.abs(start-end),1.02,.15,steel)
              }
            }else if(bridgeGap){
              const dir=k===0?1:-1
              solid(a+dir*.68,y+.51,s*(w-.53),bay-1.4,1.02,.16,chalk)
            }else if(main)solid(a,y+.51,s*(w-.53),bay-.05,1.02,.16,chalk)
            else{
              solid(a,y+1,s*(w-.53),bay,.08,.09,steel)
              for(let m=-6;m<=6;m++)part(a+m*bay/13,y+.5,s*(w-.53),.044,.96,.048,steel)
            }
            part(a,y+H-.48,s*(w-.53),bay-.05,.45,.21,chalk)
          }
          if(n>0&&k===1){
            const x=a+bay/2
            for(const t of [-1,1])solid(x+t*(bay/2+1)/2,y+1.8,s*depth,bay/2-1,3.6,.16,sand)
            solid(x,y+3,s*depth,2,1.2,.16,stone)
            doors.push([x,s*depth,2,0])
            feature('Exterior walkway',x,s*depth,'passage')
          }else if(k<5){
            const cx=a+bay/2
            contacts.push([X+cx,Z+s*depth,bay/2,.08,y,y+3.6])
            if(main&&s>0&&cx>-14&&cx<5||!main&&s>0&&cx<0&&n<2)
              part(cx,y+1.8,s*depth,bay,3.6,.16,sand)
            else{
              panes.push([cx,y+1.91,s*depth,bay,2])
              plansWindows.push([cx-bay/2,s*depth,cx+bay/2,s*depth])
            }
          }
          part(a,y+1.8,s*(depth+.11),.12,3.6,.15,steel)
          if(k<5&&!(n>0&&k===1)){
            part(a+bay/2,y+.46,s*(depth+.13),bay,.92,.24,sand)
            part(a+bay/2,y+3.26,s*(depth+.13),bay,.68,.24,stone)
            for(let m=1;m<6;m++)part(a+bay*m/6,y+1.93,s*(depth+.11),.052,2,.12,steel)
          }
        }
        const layout=main?[
          [['113','112','111','Copy Room','Administration Offices'],['115','Boys Restroom','Girls Restroom','ROP','CCRC','Administration Reception']],
          [['213','212','211','228','223','223A','S2B'],['215','216','Boys Restroom','Girls Restroom','217','218','219','220']],
          [['313','312','311','323','322'],['315','Boys Restroom','Girls Restroom','317','319','320']]
        ]:[
          [['100','Stage workshop','FARC','107','106 · Band'],['Foyer','Auditorium','101','102','103']],
          [['208','Staff workroom','207','206','205'],['Balcony lobby','201','202','203','204']],
          [['200','308','307','306','305'],['West balcony','East balcony','301','302','303 · Tech','304']]
        ]
        const secondary=main?[
          [[],['114','','','','125 · Glee']],
          [[],['214','225','','','','224','221','222']],
          [[],[]]
        ]:[
          [[],['','','108','105 · Culinary Arts']],
          [[],['','209','209K']],
          [[],['','','310','309']]
        ]
        const side=s<0?0:1
        const labels=layout[n][side],sub=secondary[n][side]
        const edges=!main&&s>0?[
          [-span,-23,-3,6,17,span],[-span,-3,6,15,23,span],[-span,-18,-3,5,13,22,span]
        ][n]:labels.map((_,i)=>-span+2*span*i/labels.length).concat(span)
        function seat(a,b,width=1.32,tone='#915846'){
          part(a,y+.47,b,width,.1,.46,tone)
          contacts.push([X+a,Z+b,width/2,.23,y,y+.52])
          for(const t of [-1,1])part(a+t*width*.38,y+.21,b,.08,.42,.35,steel)
          seats.push([a,y,b,width,s])
          furniture.push([a,b,width,.46])
        }
        function furnish(label,a,width,start,end){
          const mid=(start+end)/2,d=end-start
          room(/^\d/.test(label)?'Room '+label:label,a-width/2,s<0?-end:start,width,d,
            label.includes('Restroom')?'restroom':label==='Auditorium'?'auditorium':'classroom')
          if(label.includes('Restroom')){
            feature(label,a,s*(start+.9),'restroom')
            for(const t of [-1,1]){
              const u=a+t*width*.25
              solid(u,y+.29,s*(end-.88),.61,.58,.74,chalk)
              part(u,y+.83,s*(end-.43),.63,.72,.24,chalk)
              solid(u,y+.77,s*(start+1.3),1.14,.25,.5,chalk)
              part(u,y+1.49,s*(start+.18),1,.8,.04,glass)
            }
            solid(a,y+1,s*(end-1.2),.1,2,2.2,stone)
            return
          }
          if(label==='Auditorium'){
            const stage=end-3
            solid(a,y+.24,stage+1.35,width-.6,.48,2.7,'#966041')
            for(let m=0;m<3;m++)solid(a,y+.08*(m+1),stage-.88+m*.32,3,.16*(m+1),.32,'#bd906e')
            part(a,y+3.36,end-.25,width-.6,5.72,.22,'#512834')
            for(const t of [-1,1])for(let m=0;m<7;m++)
              part(a+t*(width/2-.55-.28*m),y+3.2,stage+.35,.32,6.4,.32,m%2?red:'#702339')
            for(let row=0;row<4;row++)for(const dx of [-7,-3.8,3.8,7])
              seat(a+dx,start+1.22+row*1.47,2.7,'#923043')
            return
          }
          if(/balcony|Foyer|lobby/i.test(label)){
            for(const t of [-1,1])seat(a+t*width*.25,s*mid,2.7)
            return
          }
          const staff=/Office|Reception|CCRC|Copy|Staff|FARC/.test(label)
          const board=a-width/2+.15
          part(board,y+1.64,s*mid,.08,1.27,Math.min(d-1,3.25),staff?'#845838':'#e3ebdf')
          part(board+.06,y+.94,s*mid,.13,.07,Math.min(d-1,3.25),steel)
          for(const t of [-1,1]){
            const u=a+t*width*.245
            for(const row of d>6&&!staff?[mid-1.45,mid+1.45]:[mid]){
              part(u,y+.74,s*row,1.48,.1,.66,'#b98c62')
              contacts.push([X+u,Z+s*row,.74,.33,y,y+.79])
              furniture.push([u,s*row,1.48,.66])
              for(const v of [-.61,.61])part(u+v,y+.34,s*row,.06,.68,.46,steel)
              seat(u,s*(row-.79))
              if(staff||label.includes('Tech'))part(u,y+1.08,s*row,.69,.45,.09,glass)
            }
          }
          if(staff||label.includes('Band')){
            solid(a+width/2-.49,y+.95,s*(end-1.35),.7,1.9,2.2,'#786451')
          }
        }
        labels.forEach((label,k)=>{
          const left=edges[k],right=edges[k+1],width=right-left,a=(left+right)/2
          const opening=z=>{
            for(const t of [-1,1])solid(a+t*(width/2+.92)/2,y+1.8,s*z,width/2-.92,3.6,.16,sand)
            solid(a,y+3,s*z,1.84,1.2,.16,stone)
            doors.push([a,s*z,1.84,0])
          }
          opening(4.2)
          if(k)solid(left,y+1.8,s*(depth+4.2)/2,.14,3.6,depth-4.2,stone)
          const division=(depth+4.2)/2
          if(sub[k]){
            opening(division)
            furnish(sub[k],a,width,4.2,division)
          }
          if(!main&&s>0&&n===1&&!k){
            furnish(label,a,width,4.2,7)
            solid(-13,y+.53,6.94,20,1.06,.14,steel)
            for(const end of [-23,-3])solid(end,y+.53,(depth+7)/2,.12,1.06,depth-7,steel)
          }else furnish(label,a,width,sub[k]?division:4.2,depth)
        })
        const e=s*span
        const officeFace=main&&s===1&&n===0
        if(officeFace){
          // The administration frontage sits behind the east colonnade.
          // Keep the centre clear. Separate the glass cuts from the returns.
          function pier(a,b){
            solid(e,1.8,(a+b)/2,.21,3.6,b-a,sand)
            part(e+.12,.17,(a+b)/2,.045,.34,b-a,'#a2947c')
          }
          function lights(a,b,sill,head,count){
            const mid=(a+b)/2,width=b-a
            const jamb=Math.abs(mid)<2.18
            solid(e,sill/2,mid,.21,sill,width,sand)
            solid(e,(3.6+head)/2,mid,.21,3.6-head,width,sand)
            contacts.push([X+e,Z+mid,.088,width/2,sill,head])
            plansWindows.push([e,a,e,b])
            part(e+.04,sill,mid,.29,.092,jamb?width:width+.06,stone)
            part(e+.03,head,mid,.24,.11,jamb?width:width+.04,steel)
            for(let k=0;k<=count;k++){
              const z=a+k*width/count+(jamb&&(k===0&&a===gap||k===count&&b===-gap)?Math.sign(mid)*.039:0)
              part(e+.045,(head+sill)/2,z,.145,head-sill,.078,'#707878')
              if(k<count)panes.push([e,(head+sill)/2,jamb?mid+Math.sign(mid)*.0195:z+width/(2*count),jamb?width-.117:width/count-.055,head-sill,Math.PI/2])
            }
          }
          // The shaded run behind the courtyard fence returns along the
          // north room. Keep the existing partition at z=-4.2 in a pier.
          pier(-depth,-10.35)
          lights(-10.35,-4.74,.79,2.7,5)
          pier(-4.74,-2.18)
          for(let k=0;k<5;k++){
            const z=-10.35+(k+.5)*1.122
            part(e+.045,2.26,z,.125,.068,1.06,steel)
          }
          part(e+.19,2.82,-7.545,.48,.14,5.86,stone)
          part(e+.155,.39,-7.545,.12,.65,5.59,'#b2a68d')
          lights(-2.18,-gap,.39,2.39,1)
          lights(gap,2.18,.39,2.39,1)
          pier(2.18,4.86)
          lights(4.86,9.42,.66,2.62,4)
          pier(9.42,depth)
          // Broad kick panels beneath the two sidelights, with a clear hall
          // between the jambs through the original 2.4 metre opening.
          for(const t of [-1,1]){
            part(e+.115,.21,t*1.69,.035,.31,.84,red)
            part(e+.108,1.18,t*1.69,.04,.105,.95,steel)
            part(e+.12,1.83,t*1.69,.036,.63,.71,'#8e3d3d')
          }
          part(e+.04,2.42,0,.29,.085,2*gap,steel)
          part(e+.13,2.77,0,.095,.53,4.45,'#8f8879')
        }else for(const t of [-1,1])solid(e,y+1.8,t*(depth+gap)/2,.21,3.6,depth-gap,sand)
        if(!n){
          const label=s>0?'East entrance':'West entrance'
          entries.push({id:uid+(s>0?'-east':'-west'),x:X+e,z:Z,normal:s*Math.PI/2,length:2*gap,primary:s>0})
          doors.push([e,0,0,2*gap])
          feature(label,e,0,'exit')
          features[features.length-1].id=entries[entries.length-1].id
          solid(e,y+3,0,.21,1.2,2*gap,sand)
          if(!officeFace)for(const t of [-1,1])part(e+s*.13,1.2,t*1.8,.055,2.4,1.15,red)
        }else solid(e,y+1.8,0,.21,3.6,2*gap,glass)
        for(const b of [-10.8,-3.6,3.6,10.8])solid(s*(l-1.26),y+1.8,b,.55,3.6,.46,chalk)
        if(n){
          if(main&&s>0){
            // Split the backing guard at the cast piers. Keep a full guard
            // behind the screens and move the exposed cheeks into the slot.
            for(const b of [-7.2,0,7.2])solid(l-.8,y+.5,b,.16,1,7.2,stone)
            for(const t of [-1,1]){
              solid(l-.8,y+.5,t*10.9,.16,1,.2,stone)
              contacts.push([X+l-.8,Z+t*13.12,.055,2.12,y,y+1.08])
              for(const z of [2.96,4.24,10.16]){
                part(l-.41,y+.51,t*z,.88,1.02,.092,'#dbd8cf')
              }
            }
          }else solid(s*(l-.8),y+.5,0,.16,1,22,stone)
          for(const t of [-1,1]){
            const d=w-11,b=t*(11+d/2)
            part(s*(l-.8),y+1.04,b,.08,.07,d,chalk)
            if(!main||s<0)for(let m=0;m<20;m++)part(s*(l-.8),y+.52,b+(m-9.5)*d/20,.05,1.04,.04,stone)
          }
        }
      }
      solid(0,y-.12,0,2*l,.24,.6,stone)
      if(n){
        for(const sign of [-1,1])room('Exterior walkway',-span,sign>0?depth:-w,span*2,3,'hall')
        if(twin){
          feature(main?'Building B':'Building A',main?21:6,main?-w:w,'passage')
          doors.push([main?21:6,main?-w:w,2.6,0])
          if(main)room('Building B walkway',19.7,-21.6828,2.6,21.6828-w,'hall')
        }
        if(main&&n===1&&quad){
          room('Library walkway',-4.6,w,3,13.6,'hall')
          feature('Library · 801',-3.2,w,'passage')
          doors.push([-3.2,w,2.5,0])
        }
      }
      plans.push({building:uid,id:String(n+1),floorLabel:'F'+(n+1),revision:main&&!n?5:3,estimated:true,trainingEligible:false,y,rooms,doors,features,furniture,windows:[],glazingLines:plansWindows,footprints:[]})
    }
    solid(0,3*H-.14,0,2*l,.28,2*w,stone)
    // Flat membrane with seams, edge coping and raised equipment curbs.
    for(const s of [-1,1]){
      part(s*(l-.16),3*H+.12,0,.24,.24,2*w,chalk)
      if(main||s<0)part(0,3*H+.12,s*(w-.16),2*l-(main?.56:.6),.24,.24,chalk)
    }
    for(let k=-10;k<=10;k++)part(k*3.2,3*H+.012,0,.022,.023,2*w-.6,'#bdbbb2')
    if(!main){
      // B's stepped south frontage. Use the existing slab limits including
      // the recess at the east end. The A link lands at B-local x=6.
      const left=-l+7,right=l-14,face=w+3
      const bays=8,step=(right-left)/bays
      // The east end of the courtyard has deeper white punched bays.
      // Follow both slab edges, with one narrow bay turning the corner.
      function screenRun(start,end,z,count,turn=false){
        const pitch=(end-start)/count
        function cast(a,y,b,width,height,depth){
          if(turn)solid(z-b,y,a,depth,height,width,chalk)
          else solid(a,y,z+b,width,height,depth,chalk)
        }
        for(let n=1;n<3;n++){
          const y=n*H,mid=(start+end)/2
          cast(mid,y+.386,0,end-start,1.292,.22)
          cast(mid,y+H-.41,.045,end-start,.31,.31)
          for(let k=0;k<=count;k++){
            const a=start+k*pitch+(k===0?.115:k===count?-.115:0)
            cast(a,y+H/2+.22,.015,.23,H-1.61,.42)
          }
        }
      }
      screenRun(right-2*step,right,face+.055,4)
      screenRun(w+.14,face-.08,right+.12,1,true)
      screenRun(right,l,w+.025,4)
      for(let k=0;k<=bays;k++){
        const a=left+.24+(right-left-.48)*k/bays
        solid(a,1.5*H,face-.43,.47,3*H,.51,chalk)
      }
      for(let n=1;n<=3;n++){
        const y=n*H
        solid(-3.5,y-.14,w+1.5,2*l-21,.28,3,stone)
        part(-3.5,y-.28,face-.1,right-left,.56,.21,chalk)
        for(let k=0;k<bays;k++){
          const a=left+(k+.5)*step
          part(a,y-.34,w+1.46,.28,.27,2.9,stone)
        }
        if(n===3){
          part(-3.5,y+.13,face-.15,right-left+.13,.26,.32,chalk)
          continue
        }
        // Outer rail returns stop at the same two 2.6 m bridge openings.
        for(const [start,end] of twin?[[left,4.7],[7.3,right]]:[[left,right]]){
          const length=end-start,mid=(end+start)/2
          solid(mid,y+.99,face-.18,length,.086,.096,steel)
          part(mid,y+.11,face-.18,length,.07,.08,steel)
          const posts=Math.ceil(length/.31)
          for(let k=0;k<=posts;k++)
            part(start+k*length/posts,y+.54,face-.18,.039,.9,.04,steel)
        }
        for(const a of [left+.08,right-.08]){
          solid(a,y+.51,w+1.45,.16,1.02,2.9,chalk)
        }
      }
    }
    for(const [a,b,width,d,h] of main?[[-11,5,10,9,1.6],[16,1,5,4,.85],[24,-4,3,3,1]]:[[10,0,6,5,1.3],[-13,1,7,4,1]]){
      part(a,3*H+h/2,b,width,h,d,shadow)
      for(let m=-2;m<=2;m++)part(a,3*H+h+.03,b+m*d/6,width-.18,.06,.13,steel)
    }
    if(main){
  for(const s of [-1,1]){
    for(const b of [-7.2,0,7.2]){
      if(s<0){
        part(-35.21,7.27,b,.34,7.15,5.88,chalk)
        part(-35.4,4.55,b,.06,1.63,5.84,'#e8e5dc')
      }else{
        // Three projecting concrete screens. Leave the slot between each
        // pair open through both levels to the original circulation deck.
        part(l+.17,7.27,b,.34,7.15,5.88,chalk)
        part(l+.36,4.55,b,.06,1.63,5.84,'#e8e5dc')
        for(const side of [-1,1]){
          part(l-.38,7.27,b+side*2.855,.78,7.15,.17,'#deddd4')
        }
        part(l-.38,10.74,b,.78,.21,5.86,stone)
        part(l-.38,3.78,b,.78,.17,5.86,stone)
      }
    }
    if(s>0){
      // The gallery setbacks expose the entire soffit on the street side.
      // Continue the roof slab beyond the deep screens and form a perimeter beam.
      const roof=3*H
      part(l+.63,roof-.14,0,1.26,.28,2*w,chalk)
      part(l+1.16,roof-.28,0,.2,.56,2*w,chalk)
      for(const side of [-1,1])part(l-1.3,roof-.31,side*(w-.13),4.92,.46,.24,chalk)
      for(let k=-15;k<=15;k++){
        part(l-.97,roof-.418,k,4.06,.27,.115,stone)
      }
      for(let k=0;k<4;k++)part(l+.75-k,roof-.425,0,.115,.28,2*w,stone)
      // Return the four piers to the cap beam across the shadow slots.
      for(const z of [-10.8,-3.6,3.6,10.8]){
        solid(l-.545,roof/2-.26,z,.89,roof-.52,.43,chalk)
        for(const n of [1,2])part(l-.47,n*H-.21,z,1.15,.42,1.62,stone)
      }
    }
    // Exposed ribs under the projecting slab.
    for(let a=-14;a<=14;a++)part(s*34.3,3.5,a,2.97,.18,.09,stone)
    for(let a=0;a<3;a++)part(s*(33+a),3.5,0,.09,.18,30,stone)
  }
  for(const b of [-2.1,2.1]){
    solid(L+6,4.4,b,.1,9.4,.1,steel)
    part(L+6,9.14,b,.17,.17,.17,'#b89957')
  }


    }
    for(const [n,p] of plans.entries()){
      const bounds=contacts.filter(([a,b,w,d,lo,hi])=>lo<p.y+1.85&&hi>p.y+.04&&hi-lo>.2&&
        Math.abs(a-X)<=span+.2&&Math.abs(b-Z)<=depth+.2)
      p.obstacles=bounds.map(([a,b,w,d,lo,hi])=>[a-X,lo,b-Z,w*2,hi-lo,d*2])
      p.footprints=bounds.filter(q=>q[5]-q[4]>2).map(([a,b,w,d])=>({kind:'partition',
        points:[[-w,-d],[w,-d],[w,d],[-w,d]].map(([u,v])=>[a-X+u,b-Z+v])}))
      for(const sign of [-1,1])if(sign<0?n<=1:n>=1){
        const b=sign*1.35
        p.footprints.push({kind:'step',points:[[-4,b-1],[4,b-1],[4,b+1],[-4,b+1]]})
      }
    }
    if(main&&quad){
      for(const t of [-1,1])for(const b of [18.2,24.9])solid(-3+t*1.52,1.66,b,.33,3.98,.33,chalk)
    }
    // Grounded steel courtyard screen, set back from the existing centre walk.
    // One set of post intervals supplies both visible bays and contacts.
    const screen=main&&clear(X+37,Z-10,.6,4.42)
    const fenceX=36.95,firstPost=-5.67,bayLength=2.16
    // Stone marker beside the southern flagstaff. The paving and contact
    // use the same station, clear of the main ramp and both sockets.
    const mx=l+6,mz=3.56,marker=main&&clear(X+mx,Z+mz,1.35,1.04)
    function forecourt(emit){
      if(main&&ground&&border.some(([x])=>Math.abs(x-39.74)<.01)){
        const y=ground(X+39.74,Z-15.48)
        emit(39.74,-15.48,.55,.55,y-.05,y+1.87,null,true)
      }
      if(marker&&ground){
        const y=height(mx,mz)
        emit(mx,mz,.71,1.44,y-.13,y+1.14,null,true)
        emit(mx,mz,.83,1.56,y-.15,y+.14,'#68635b',false)
        emit(mx,mz,.66,1.39,y+.14,y+1.09,'#625d55',false)
        emit(mx,mz,.71,1.44,y+1.09,y+1.14,'#827969',false)
        emit(mx+.339,mz,.024,1.18,y+.24,y+.99,'#383631',false)
        for(const t of [-1,1])for(const h of [.29,.94])
          emit(mx+.356,mz+t*.53,.017,.026,y+h,y+h+.026,'#b19b6f',false)
      }
      if(!screen||!ground)return
      const foot=z=>ground(X+fenceX,Z+z)
      for(let k=0;k<=4;k++){
        const z=firstPost-k*bayLength,y=foot(z)
        emit(fenceX,z,.1,.1,y-.13,y+2.07,'#797d79',false)
        if(k===4)continue
        const middle=z-bayLength/2,b=foot(middle)
        emit(fenceX,middle,.085,bayLength,b-.1,b+2.01,null,true)
        for(const h of [.12,1.97])emit(fenceX,middle,.064,bayLength,b+h,b+h+.058,steel,false)
        for(let j=1;j<14;j++){
          const at=z-j*bayLength/14
          emit(fenceX,at,.03,.03,Math.min(foot(at)+.09,b+.12),b+1.98,'#898c87',false)
        }
      }
      const z=firstPost-1.03,y=foot(z)
      emit(fenceX+.066,z,.035,1.36,y+.81,y+1.86,stone,false)
      emit(fenceX+.088,z,.015,1.22,y+1.68,y+1.76,'#57727a',false)
    }
    let base,ground,origin
    function bridge(emit){
      if(!main||!ground)return
      if(twin)for(const level of [1,2]){
        const len=21.6828-W,delta=ground(X+15,Z-45)-base
        for(let i=0;i<24;i++){
          const fraction=(i+.5)/24,z=Z-W-len*fraction,y=H*level+delta*fraction
          emit(X+21,z,2.6,len/24,y-.22,y,stone)
          for(const sign of [-1,1]){
            emit(X+21+sign*1.24,z,.09,len/24,y+.94,y+1,steel)
            if(i%2===0)emit(X+21+sign*1.24,z,.06,.06,y,y+.95,steel)
          }
        }
      }
      if(!quad)return
      const end=28.96,step=(end-w)/36
      const target=ground(X-3,Z+47)+3.6576-base
      for(let k=0;k<36;k++){
        const u=(k+.5)/36,b=w+step*(k+.5),h=H+(target-H)*u
        emit(X-3,Z+b,3.1,step,h-.24,h,stone)
        for(const t of [-1,1]){
          emit(X-3+t*1.46,Z+b,.09,step,h+.94,h+1,steel)
          if(k%2===0)emit(X-3+t*1.46,Z+b,.06,.06,h,h+.95,steel)
        }
      }
    }
    const door=entries.find(e=>e.primary)
    const height=(x,z)=>{
      const outside=Math.max(0,Math.abs(x)-l,Math.abs(z)-w)
      return base+(ground(X+x,Z+z)-base)*Math.min(1,outside/5)
    }
    // Continuous edge grades shared by the paved surface and foot query.
    function surface(x,z){
      const g=ground(X+x,Z+z)
      if(z< -19&&twin){
        const eastGap=Math.max(0,x-52.6428)
        const southGap=Math.max(0,z+24.6828)
        const weight=Math.max(0,1-Math.max(eastGap,southGap)/5)
        return g+((northBase??ground(X+15,Z-45))-g)*weight
      }
      if(z>21&&quad){
        const outside=Math.max(0,(Math.abs(x+3)+Math.abs(z-47))*Math.SQRT1_2-13.8872)
        return g+((libraryBase??ground(X-3,Z+47))-g)*Math.max(0,1-outside/4)
      }
      if(z>=w&&z<=w+5&&Math.abs(x)<=l)return height(x,z)
      return g
    }
    return {id:uid,name:title,door,plans,entryId:door.id,
      wall(){},splitContact:()=>true,
      blockedAt(x,z){
        if(main&&Math.abs(x-X-39.74)<.275&&Math.abs(z-Z+15.48)<.275&&
           border.some(([u])=>Math.abs(u-39.74)<.01))return true
        if(marker&&Math.abs(x-X-mx)<.355&&Math.abs(z-Z-mz)<.72)return true
        if(screen&&Math.abs(x-X-fenceX)<.055&&z-Z<=firstPost&&z-Z>=firstPost-4*bayLength)return true
        return contacts.some(([a,b,w,d,lo,hi])=>lo<2&&hi>.28&&hi-lo>.2&&Math.abs(x-a)<w&&Math.abs(z-b)<d)},
      walkAt(px,pz){
        if(base==null)return
        const x=px-X,z=pz-Z
        if(Math.abs(x)<=l&&Math.abs(z)<=w)return base
        if(main&&((twin&&x>38.65&&x<58&&z>=-46.6&&z< -19&&
           (z>=-24.6828||x>=52.6428))||(quad&&x>=-25&&x<=l&&z>=w&&z<48&&
           Math.abs(x+3)+Math.abs(z-47)>19.64)))return surface(x,z)
        if(main&&irc&&x< -l&&px>=tx&&Math.abs(z)<1.6)return linkHeight(px,pz,ground)
        if(Math.abs(x)<=l+5&&Math.abs(z)<1.6)return height(x,z)
      },
      mapAt(px,pz,relative){
        if(base==null)return
        const x=px-X,z=pz-Z,y=relative+ground(door.x,door.z)-base
        const plan=plans[Math.floor((y+.28)/H)]
        const room=plan?.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
        if(room)return {name:title,plans,id:plan.id,room:room.name,x,z,planAngle:0,outline:true,obstacles:plan.obstacles}
      },
      interior(host,kit){
        base=host.base
        if(main)aDatum=base
        else northBase=base
        ground=kit.ground;origin=kit.offset
        for(const e of entries)host.doors.push({...e,y:base})
        if(!kit.store)return
        const o=kit.offset,y=o.y+base
        forecourt((x,z,w,d,lo,hi,c,contact)=>{
          if(contact)kit.store.add(kit.solid(o.x+X+x,o.z+Z+z,w/2,d/2,0,o.y+lo,o.y+hi,'wall'))
        })
        bridge((x,z,w,d,lo,hi)=>kit.store.add(kit.solid(o.x+x,o.z+z,w/2,d/2,0,y+lo,y+hi,'wall')))
        for(const [x,z,w,d,lo,hi] of contacts)
          kit.store.add(kit.solid(o.x+x,o.z+z,w,d,0,y+lo,y+hi,'wall'))
      },
      drawElevation(h,{i,T,box,tri,parent,base:datum}){
        if(i)return true
        for(const [x,y,z,w,height,d,t,color] of boxes)box(x,datum+y,z,w,height,d,t,color)
        forecourt((x,z,w,d,lo,hi,c,contact)=>{
          if(!contact)box(X+x,(lo+hi)/2,Z+z,w,hi-lo,d,0,c)
        })
        bridge((x,z,w,d,lo,hi,c)=>box(x,datum+(lo+hi)/2,z,w,hi-lo,d,0,c))
        if(origin)for(const [x,y,z,width,s] of seats){
          const matrix=new T.Matrix4().makeRotationY(s>0?0:Math.PI)
          matrix.scale(new T.Vector3(width/2.78,1,1))
          matrix.setPosition(X+x,datum+y,Z+z)
          addBench(parent,matrix,origin)
        }
        const material=new T.MeshPhongMaterial({color:0x82a6af,transparent:true,opacity:.32,depthWrite:false})
        const windows=new T.InstancedMesh(new T.BoxGeometry(1,1,.05),material,panes.length)
        panes.forEach(([x,y,z,w,h,yaw=0],m)=>{
          const matrix=new T.Matrix4().makeRotationY(yaw).scale(new T.Vector3(w,h,1))
          windows.setMatrixAt(m,matrix.setPosition(X+x,datum+y,Z+z))
        })
        windows.userData.glass=true
        windows.userData.lightSource=false
        windows.addEventListener('dispose',()=>{material.dispose();windows.geometry.dispose()})
        parent.add(windows)
        if(ground){
          const path=(a,b,c,d,width,color,lift)=>{
            const len=Math.hypot(c-a,d-b),u=(b-d)*width/(2*len),v=(c-a)*width/(2*len)
            const count=Math.ceil(len)
            const point=(k,s)=>{
              const x=a+(c-a)*k/count+s*u,z=b+(d-b)*k/count+s*v
              return [X+x,height(x,z)+lift,Z+z]
            }
            for(let k=0;k<count;k++){
              const p=point(k,-1),q=point(k,1),r=point(k+1,-1),t=point(k+1,1)
              tri(p,q,r,color);tri(r,q,t,color)
            }
          }
          for(const s of [-1,1])if(s<0&&(!main||!irc))path(s*l,0,s*(l+5),0,3.2,stone,.022)
          if(main){
            // One site mesh for the photographed beds. No survey IDs.
            if(border.length){
              const verts=[],tones=[],colours=new Map()
              function face(a,b,c,t){
                if(!colours.has(t))colours.set(t,new T.Color(t))
                const {r,g,b:blue}=colours.get(t)
                verts.push(...a,...b,...c)
                for(let k=0;k<3;k++)tones.push(r,g,blue)
              }
              function taper(a,b,r,s,c){
                const dx=b[0]-a[0],dz=b[2]-a[2],d=Math.hypot(dx,dz)||1
                const u=dz/d||(!dx?1:0),v=-dx/d
                const at=(p,w)=>[p[0]+u*w,p[1],p[2]+v*w]
                if(r)face(at(a,r),at(a,-r),at(b,s),c)
                if(s)face(at(a,-r),at(b,-s),at(b,s),c)
              }
              for(const [x,z,h] of border){
                const y=ground(X+x,Z+z)+.048
                const p=(a,b,c)=>[X+x+a,y+b,Z+z+c]
                const ray=(angle,rise,r)=>p(Math.cos(angle)*r,rise,Math.sin(angle)*r)
                const phase=3*x+7*z
                if(z>0&&x<37.8){
                  // Clipped waxleaf privet. Flatter top and close-packed
                  // opposite leaves on the terminal shoots.
                  const ring=(k,j)=>{
                    const a=k*Math.PI/4+.39
                    const f=v=>Math.sign(v)*Math.sqrt(Math.abs(v))
                    return p(.45*f(Math.cos(a))*[.69,1,.89][j],[-.04,h*.69,h*.96][j],.44*f(Math.sin(a)))
                  }
                  for(let k=0;k<8;k++){
                    for(let j=0;j<2;j++){
                      const c=j?'#46642c':'#304925'
                      face(ring(k,j),ring(k+1,j),ring(k,j+1),c)
                      face(ring(k+1,j),ring(k+1,j+1),ring(k,j+1),c)
                    }
                    face(ring(k,2),ring(k+1,2),p(0,h,0),'#557333')
                  }
                  for(let k=0;k<24;k++){
                    const a=phase+k*2.4,b=h*(.55+.43*Math.sin(k*5)**2)
                    const start=ray(a,b,.37),tip=ray(a,b+.105,.51)
                    taper(start,tip,.012,.005,'#486125')
                    for(const t of [-1,1]){
                      const mid=ray(a+t*.09,b+.075,.491),end=ray(a+t*.17,b+.113,.54)
                      taper(start,mid,0,.032,'#54712a')
                      taper(mid,end,.032,0,k%3?'#668539':'#78943f')
                    }
                  }
                }else if(z>0){
                  // Arching strap leaves emerge from basal fans.
                  for(let k=0;k<29;k++){
                    const a=phase+k*2.4,r=.27+.135*Math.sin(k*9),rise=h*(1.18-r)
                    const base=ray(a,-.055,.04),mid=ray(a,rise*.8,r*.4)
                    const bend=ray(a,rise,r*.76),tip=ray(a,rise*(1.24-r*1.52),r*1.16)
                    const c=['#677b2c','#809237','#586f22'][k%3]
                    taper(base,mid,.021,.036,c)
                    taper(mid,bend,.036,.026,c)
                    taper(bend,tip,.026,0,c)
                  }
                }
                else if(x<38){
                  // Lavender mounds and long, fine spikes along the fence.
                  for(let k=0;k<32;k++){
                    const a=phase+k*2.4,r=.11+.24*Math.abs(Math.sin(k*13))
                    const c=k%2?'#838c72':'#737f64',b=h*(1-r)
                    const m=ray(a,b*.65,r*.76),end=ray(a,b,r)
                    taper(ray(a,-.055,.043),m,.023,.046,c)
                    taper(m,end,.046,.002,c)
                    if(k%3===0){
                      const top=ray(a,b+.17,r+.041)
                      taper(m,top,.009,.004,'#929873')
                      taper(top,ray(a,b+.248,r+.054),.015,.008,k%2?'#94839f':'#807393')
                    }
                  }
                }else{
                  // Low Japanese mock orange with leaves whorled at shoot tips.
                  for(let k=0;k<26;k++){
                    const a=phase+k*2.4,r=.57*Math.sqrt((k+.5)/26),b=h*(1.02-r*.86)
                    const start=ray(a,-.06,r*.34),mid=ray(a,b*.73,r*.9),tip=ray(a,b,r)
                    taper(start,mid,.064,.137,'#374925')
                    taper(mid,tip,.137,.042,'#48612f')
                    for(let j=0;j<6;j++){
                      const t=a+j*1.047,leaf=rise=>[tip[0]+Math.cos(t)*rise,tip[1]+rise*.54,tip[2]+Math.sin(t)*rise]
                      const c=['#6c803a','#546f2e','#839544'][j%3]
                      taper(tip,leaf(.093),.008,.039,c)
                      taper(leaf(.093),leaf(.126),.039,.017,c)
                    }
                  }
                  // A small flowering multi-stem crown above the return.
                  if(Math.abs(x-39.74)<.01){
                    function limb(a,b,r,s){
                      const ring=(v,d,k)=>[v[0]+d*Math.cos(k*Math.PI/3),v[1],v[2]+d*Math.sin(k*Math.PI/3)]
                      for(let k=0;k<6;k++){
                        const c=k%2?'#a68b73':'#87705d'
                        face(ring(a,r,k),ring(a,r,k+1),ring(b,s,k),c)
                        face(ring(b,s,k),ring(b,s,k+1),ring(a,r,k+1),c)
                      }
                    }
                    for(let i=0;i<4;i++){
                      const a=i*1.571+.24,fork=ray(a,1.58+.17*i,.36)
                      limb(ray(a,-.09,.08),fork,.082,.046)
                      for(let j=0;j<5;j++){
                        const t=a+(j-2)*.39,r=.66+.245*j
                        const elbow=ray(t,2.42+.15*i,r*.7)
                        const end=ray(t,3.68+.38*Math.sin(i*3+j)-.41*r,r)
                        limb(fork,elbow,.037,.023)
                        limb(elbow,end,.023,.011)
                        for(let k=0;k<19;k++){
                          const ang=k*2.4+t,reach=.14+.39*Math.sin(k*7)**2
                          const shoot=v=>[end[0]+v*Math.cos(ang),end[1]+v*(.73+.45*Math.cos(k)),end[2]+v*Math.sin(ang)]
                          const tip=shoot(reach)
                          taper(end,shoot(reach*.64),.024,.112,'#3c5729')
                          taper(shoot(reach*.64),tip,.112,.013,'#647d39')
                          if(k%4===0){
                            taper(tip,shoot(reach+.096),.027,.068,'#a24564')
                            taper(shoot(reach+.096),shoot(reach+.22),.068,.008,'#ce6a82')
                          }
                        }
                      }
                    }
                  }
                }
              }
              const geo=new T.BufferGeometry()
              geo.setAttribute('position',new T.Float32BufferAttribute(verts,3))
              geo.setAttribute('color',new T.Float32BufferAttribute(tones,3))
              geo.computeVertexNormals()
              const mat=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true})
              const planting=new T.Mesh(geo,mat)
              planting.userData.glass=false
              planting.userData.lightSource=false
              planting.addEventListener('dispose',()=>{geo.dispose();mat.dispose()})
              parent.add(planting)
            }
            // East forecourt. Open up the apron under both mast bases and
            // follow the rounded lawn returns visible from Oak Grove Drive.
            const sections=[[l,5.1],[l+1.15,5.1],[l+2,4.3],[l+3,3.13],
              [l+4,2.73],[l+5,2.71],[l+6,2.71],[l+7,2.71],[l+8,2.35],
              [l+9,1.78],[45.55,1.62],[46,1.83],[46.55,2.12],[47,2.14],[47.55,1.88],[48,1.6]]
            function verge(x,z){
              // Match the existing centre ramp and fade back to the lawn.
              const blend=Math.min(1,Math.max(0,(Math.abs(z)-1.6)/2))
              return height(x,z)*(1-blend)+ground(X+x,Z+z)*blend
            }
            function strip(a,b,c,d,tint,lift){
              const point=([x,z])=>[X+x,verge(x,z)+lift,Z+z]
              const p=point(a),q=point(b),r=point(c),s=point(d)
              tri(p,q,r,tint);tri(r,q,s,tint)
            }
            for(let k=1;k<sections.length;k++){
              const [a,u]=sections[k-1],[b,v]=sections[k]
              for(const t of [-1,1]){
                const bands=[[[0,0],[1.57,1.57],k%2?'#d3c5af':'#d6c9b4'],
                  [[1.57,1.57],[1.6,1.6],'#a89980'],[[1.6,1.6],[u,v],'#cfc1ab'],
                  [[u,v],[u+.09,v+.09],'#b5ab98'],[[u+.09,v+.09],[7,7],'#84904f'],
                  [[7,7],[13.65,13.65],'#82904e']]
                for(const [[p,q],[r,s],color] of bands){
                  const near=t>0?[a,p]:[a,-r],far=t>0?[b,q]:[b,-s]
                  strip(near,t>0?[a,r]:[a,-p],far,t>0?[b,s]:[b,-q],color,.028)
                }
              }
              if(k%2===0)for(const side of [-1,1]){
                const left=side<0?-u:0,right=side<0?0:u
                strip([a,left],[a,right],[a+.024,left],[a+.024,right],'#9e927e',.037)
              }
            }
            if(marker){
              const edge=[[mx-1.38,2.74],[mx-.94,4.22],[mx-.69,4.59],
                [mx+.69,4.59],[mx+.94,4.22],[mx+1.38,2.74]]
              for(let j=1;j<edge.length;j++){
                const [a,b]=edge[j-1],[c,d]=edge[j]
                strip([a,2.61],[a,b],[c,2.61],[c,d],'#c5b8a4',.043)
                strip([a,b],[a,b+.07],[c,d],[c,d+.07],'#ab9e8c',.044)
              }
            }
            // Mulch and low concrete edges follow the outer side of the walk.
            for(const [x,z,d,width] of [[37.59,5.08,5.94,1.73],[37.68,-14.58,9.05,1.12]]){
              const count=Math.ceil(d/.64)
              for(let j=0;j<count;j++){
                const a=z+j*d/count,b=z+(j+1)*d/count,left=x-width/2,right=x+width/2
                strip([left,a],[left,b],[right,a],[right,b],'#6f5a43',.052)
                strip([right,a],[right,b],[right+.105,a],[right+.105,b],stone,.059)
              }
            }
            // Cast sockets, base collars and the exposed return line on each pole.
            for(const side of [-1,1]){
              const x=l+6,z=side*2.1,y=verge(x,z)
              box(X+x,y+.075,Z+z,.46,.15,.46,0,stone)
              box(X+x,y+.18,Z+z,.23,.09,.23,0,steel)
              box(X+x+.077,(datum+9+y+.6)/2,Z+z,.013,Math.max(.01,datum+9-y-.6),.013,0,'#cec8ba')
              box(X+x+.075,y+.63,Z+z,.09,.185,.035,0,steel)
            }
            // Oak Grove. Transverse stations on the west side of the
            // carriageway. Subdivide both axes so long strips follow grade.
            function ribbon(rows,colors,lifts){
              for(let n=1;n<rows.length;n++){
                const a=rows[n-1],b=rows[n]
                const rowsN=Math.ceil(Math.max(...a.map((v,j)=>Math.abs(b[j]-v)))/.72)
                for(let j=0;j<colors.length;j++){
                  const m=Math.max(1,Math.ceil(Math.max(a[j+2]-a[j+1],b[j+2]-b[j+1])/.82))
                  const point=(k,i)=>{
                    const t=k/rowsN,u=i/m
                    const mix=q=>a[q]+(b[q]-a[q])*t
                    const x=mix(j+1)*(1-u)+mix(j+2)*u,z=mix(0)
                    return [X+x,surface(x,z)+lifts[j],Z+z]
                  }
                  for(let k=0;k<rowsN;k++)for(let i=0;i<m;i++){
                    const p=point(k,i),q=point(k+1,i),r=point(k,i+1),s=point(k+1,i+1)
                    tri(p,q,r,colors[j]);tri(r,q,s,colors[j])
                  }
                }
              }
            }
            const vergeLine=[[-22.6,58.2],[-17,56.9],[-11,55.36],[-5,54.09],
              [-1.45,53.43],[1.42,53.02],[7.9,52.03],[12.85,51.64]]
            ribbon(vergeLine.map(([z,x])=>[z,x-1.52,x-.16,x]),
              ['#cbbfa8','#acaa9d'],[.039,.043])
            for(const [[a,u],[b,v]] of [[vergeLine[2],vergeLine[3]],[vergeLine[3],vergeLine[4]],
              [vergeLine[5],vergeLine[6]],[vergeLine[6],vergeLine[7]]]){
              ribbon([[a,48,u-1.64,u-1.52],[b,48,v-1.64,v-1.52]],
                ['#788348','#9f996c'],[.028,.032])
            }
            // Rounded throat of the flag apron opposite the sidewalk.
            ribbon([[-1.61,48,49.38,51.12,52.05],[-1.39,48,49.38,51.12,52.03],
              [1.39,48,49.38,51.12,51.62],[1.61,48,49.38,51.12,51.59]],
              ['#d4c7af','#d6cab2','#cec0a7'],[.047,.047,.047])
            // Continue toward the north return.
            if(twin){
              // North lawn. Inner promenade bends around the retained
              // planting and threads the gap west of the large tree.
              const arc=[[-22.6,52.16,58.2],[-21.4,50.54,57.92],[-19,47.6,57.36],
                [-17,45.74,56.9],[-15.48,44.76,56.51],[-14.5,44.25,56.26],
                [-11,42.26,55.36],[-8,40.64,54.73],[-5.2,39.62,54.13],
                [-3.4,39.4,53.79],[-2.54,39.45,53.63]]
              ribbon(arc.map(([z,x])=>[z,x-.98,x-.87,x+.87,x+.98]),
                ['#a49480','#dbceb7','#a89981'],[.061,.063,.061])
              ribbon(arc.slice(0,7).map(([z,x,e])=>[z,48,e-1.65,e-1.52]),
                ['#728043','#939058'],[.026,.031])
              // Setback paving in front of the recessed B bay, leaving
              // the projection at x=38.64 and the arcade doors clear.
              ribbon([[-24.68,38.7,50.6,53.72],[-23.8,38.7,50.8,53.86],
                [-22.6,38.7,51.1,54.1],[-21.64,38.7,50.62,52.08]],
                ['#c4b8a0','#cabfab'],[.04,.04])
              // Follow the B frontage to the existing east vestibule.
              const returnWalk=[[-46.6,52.643,56.4,59.03],[-44,52.643,56.26,58.85],[-43.4,52.643,56.25,58.8],
                [-42,53.7,56.2,58.63],[-39,54.06,56,58.27],
                [-35,53.98,55.72,57.7],[-31,53.8,55.33,56.87],
                [-27.2,53.54,54.94,56.32],[-24.68,52.48,54.37,55.68],
                [-22.6,51.18,53.67,55.07]]
              ribbon(returnWalk,['#d3c6ad','#baac93'],[.055,.051])
              ribbon([[-43.4,52.65,52.66],[-42,52.65,53.7],[-39,52.65,54.06],
                [-35,52.65,53.98],[-31,52.65,53.8],[-27.2,52.65,53.54],
                [-24.69,52.65,52.66]],['#716447'],[.029])
            }else{
              path(48,0,52,-19,2.8,stone,.031)
              path(52,-19,53.6,-44,2.8,stone,.031)
            }
            if(quad){
              // South lawn and library forecourt, fitted to the oblique
              // paths and walk junctions instead of crossing both diagonals.
              const concrete='#d3c7af',warm='#c9b99f'
              ribbon([[w,-5.4,23.4,l],[17.6,-5.4,23.4,32.9],
                [19.26,-5.4,23.4,29.8]],[concrete,warm],[.034,.034])
              ribbon([[19.26,-1.37,17.35],[30,-1.37,17.35],[34,1.82,17.35],
                [39.65,9.18,17.35],[43.8,15.5,17.35]],['#697944'],[.018])
              ribbon([[19.26,17.35,22.92,23.24],[32,17.35,22.92,23.24],
                [42,17.35,22.92,23.24],[47.85,17.35,22.92,23.24]],
                [concrete,'#a8997f'],[.037,.042])
              ribbon([[19.26,-5.05,-1.37],[30.8,-5.05,-1.37]],
                ['#bdb39f'],[.039])
              // Broad diagonal fan running beside the rotated library.
              ribbon([[30.8,-5.05,-1.37],[32,-3.84,.3],[35,-.8,4.29],
                [39,3.2,10.59],[43,7.2,17.36],[47.85,12.05,17.36]],
                [warm],[.044])
              // The junction is offset, with a short western branch
              // ending at the middle of the descending walk.
              ribbon([[19.26,.1,3.68],[25.55,5.92,9.72],[31.12,11.47,15.33]],
                [concrete],[.048])
              ribbon([[23.71,7.08,7.19],[25.76,4.93,9.57],[31.45,-1.36,3.43],
                [33.62,.52,.63]],[warm],[.053])
              ribbon([[26.95,17.21,17.36],[29.85,14.04,17.36],[38.18,5.22,9.57],
                [39.74,7.59,7.73]],[concrete],[.057])
              ribbon([[31.25,-25,-2],[34.75,-25,0]],['#b57b65'],[.038])
            }else{
              path(20,16,20,48,4,stone,.027)
              path(2,16,20,34,2.4,stone,.032)
              path(20,18,2,36,2.4,stone,.035)
              path(-3,16,-3,36,3.6,stone,.032)
              path(-25,33,6,33,3.5,'#b57b65',.038)
            }
          }
        }
        if(!main)return true
      // The two mast centres and bases belong to the original forecourt.
      // Cut a folded cloth grid from each hoist. The free edge hangs in light air.
      for(const us of [true,false]){
        const tex=document.createElement('canvas')
        tex.width=760;tex.height=400
        const g=tex.getContext('2d')
        g.fillStyle='#f8f6ef';g.fillRect(0,0,760,400)
        function star(x,y,r){
          g.beginPath()
          for(let k=0;k<10;k++){
            const angle=k*Math.PI/5-Math.PI/2,d=k%2?r*.382:r
            g.lineTo(x+Math.cos(angle)*d,y+Math.sin(angle)*d)
          }
          g.closePath();g.fill()
        }
        if(us){
          g.fillStyle='#b31942'
          for(let k=0;k<13;k+=2)g.fillRect(0,k*400/13,760,400/13+.3)
          g.fillStyle='#223660';g.fillRect(0,0,304,2800/13)
          g.fillStyle='#fff'
          for(let k=0;k<9;k++)for(let j=0;j<6-k%2;j++)
            star((j+.5+.5*(k%2))*304/6,(k+1)*280/13,12.3)
        }else{
          g.fillStyle='#b71234';star(88,68,38);g.fillRect(0,333,760,67)
          g.fillStyle='#526344';g.beginPath();g.ellipse(391,257,235,10,0,0,2*Math.PI);g.fill()
          g.fillStyle='#633b27'
          g.fill(new Path2D('M167 191 L184 177 195 156 211 146 Q204 128 223 139 L252 130 Q296 67 353 103 Q408 126 465 115 Q563 97 577 160 L575 207 599 246 544 247 523 207 489 245 441 247 461 229 476 191 Q395 212 349 193 L316 243 263 248 281 230 298 182 266 199 233 187 197 202 173 198 Z'))
          g.fillStyle='#34261d';g.font='bold 43px serif';g.textAlign='center'
          g.fillText('CALIFORNIA REPUBLIC',380,314,686)
        }
        const texture=new T.CanvasTexture(tex)
        texture.colorSpace=T.SRGBColorSpace
        const cloth=new T.PlaneGeometry(1,1,24,8)
        const vertices=cloth.attributes.position
        const mastZ=us?-2.1:2.1,drop=us?2.32:1.72
        for(let k=0;k<vertices.count;k++){
          const u=vertices.getX(k)+.5,v=.5-vertices.getY(k)
          const fold=Math.sin(10*v+3.3*u)*.13+Math.sin(16*v-2*u)*.048
          vertices.setXYZ(k,.065+u*(.45+.38*v)+fold*u,
            -.02-1.2*v-drop*u*(.67+.09*v)+.055*u*Math.sin(8*u+3*v),
            -u*(1.02-.72*v)+u*.14*Math.sin(u*6+4*v))
        }
        cloth.computeVertexNormals()
        const fabric=new T.MeshPhongMaterial({map:texture,side:T.DoubleSide,shininess:3})
        const flag=new T.Mesh(cloth,fabric)
        flag.position.set(X+l+6,datum+(us?9:8.47),Z+mastZ)
        flag.userData.glass=false
        flag.userData.lightSource=false
        flag.addEventListener('dispose',()=>{texture.dispose();fabric.dispose();cloth.dispose()})
        parent.add(flag)
      }
      // On the east face, screen-right points north (decreasing local z).
      // Shallow relief ribs and cut-through corner screens share one box batch.
      const ribs=[]
      function rib(x,z,y,u,v,width,projection,color){
        const length=Math.hypot(u-z,v-y)
        if(length<.001)return
        const m=new T.Matrix4().makeRotationX(-Math.atan2(v-y,u-z))
        m.scale(new T.Vector3(projection,width,length+.003))
        m.setPosition(X+x,datum+(y+v)/2,Z+(z+u)/2)
        ribs.push([m,color])
      }
      function line(side,points,width=.044){
        for(let k=1;k<points.length;k++){
          const [a,b]=points[k-1],[c,d]=points[k]
          rib(l+.414,side*7.2-a,4.55+b,side*7.2-c,4.55+d,width,.06,'#d2cfc1')
        }
      }
      function oval(side,x,y,rx,ry){
        line(side,Array.from({length:33},(_,i)=>{
          const a=i*Math.PI/16
          return [x+rx*Math.cos(a),y+ry*Math.sin(a)]
        }))
      }
      // South panel: low sun at the outer edge with tapered radiating channels.
      for(const r of [.2,.31,.43])oval(1,-2.09,-.04,r,r)
      for(let n=0;n<16;n++){
        const a=n*Math.PI/8,c=Math.cos(a),s=Math.sin(a)
        const end=Math.min(c>0?1.5:.74/Math.max(.01,-c),.68/Math.max(.01,Math.abs(s)))
        line(1,[[ -2.09+.44*c,-.04+.44*s],[-2.09+end*c,-.04+end*s]],.034)
      }
      line(1,[[-1.37,.66],[-.62,.12],[.08,.06],[.46,-.54],[1.1,-.57],[1.54,-.24],[2.32,-.29],[2.71,.53]])
      line(1,[[-.99,.68],[.22,.66],[.63,.27],[1.03,.17],[1.48,.62],[2.62,.64]])
      line(1,[[-1.29,-.64],[-.6,-.28],[-.05,-.3],[.18,-.66]])
      oval(1,1.98,.04,.33,.43)
      // North panel: large disc at far right with a stepped ribbon.
      oval(-1,1.9,.02,.83,.66)
      oval(-1,1.9,.02,.09,.09)
      oval(-1,.73,-.12,.085,.085)
      line(-1,[[-2.8,.53],[-2.1,.57],[-1.7,.21],[-1.14,.22],[-.79,.5],[.76,.5],[1.16,.67],[2.41,.67],[2.78,.46]])
      line(-1,[[-2.77,-.5],[-2.01,-.56],[-1.61,-.09],[-1.14,-.08],[-.78,-.31],[.18,-.34],[.44,-.06],[1.11,-.06]])
      line(-1,[[-2.74,.08],[-2.24,-.2],[-1.85,.56],[-1.19,.58],[-.89,.28],[.87,.28],[1.24,.4],[2.39,.4]])
      for(const t of [-1,1]){
        for(const h of [-.78,.78])line(t,[[-2.86,h],[2.86,h]],.029)
        for(const n of [1,2]){
          const y=n*H+.03,start=t*13.12-2.12,x=l-.8
          // Four framed, pierced panels across each exposed gallery end.
          // Two offset sets of diagonal flat bars cross an open centre.
          for(let j=0;j<=4;j++){
            const z=start+j*1.06
            rib(x,z,y-.12,z,y+1,.046,.088,chalk)
            if(j===4)continue
            const bar=(a,b,c,d,offset=0)=>rib(x+offset,z+a,y+b,z+c,y+d,.027,.034,chalk)
            for(const h of [.055,.84,.94])bar(0,h,1.06,h)
            for(const u of [.09,.97])bar(u,-.08,u,1)
            for(let k=1;k<=5;k++){
              const a=k/6
              bar(0,a,1.06*(1-a),1,.027)
              bar(1.06*(1-a),0,1.06,a,.027)
            }
            for(const a of [.25,.66]){
              bar(0,a,1.06*a,0,-.022)
              bar(1.06*a,1,1.06,a,-.022)
            }
            bar(.07,.93,.99,.07,-.022)
            bar(.14,.44,.52,.07)
            bar(.52,.07,.91,.44)
            bar(.91,.44,.52,.83)
            bar(.52,.83,.14,.44)
          }
          rib(x,start,y-.09,start+4.24,y-.09,.072,.09,chalk)
        }
      }
      const relief=new T.InstancedMesh(new T.BoxGeometry(1,1,1),new T.MeshPhongMaterial(),ribs.length)
      ribs.forEach(([m,tint],index)=>{
        relief.setMatrixAt(index,m)
        relief.setColorAt(index,new T.Color(tint))
      })
      relief.userData.glass=false
      relief.userData.lightSource=false
      relief.addEventListener('dispose',()=>{relief.geometry.dispose();relief.material.dispose()})
      parent.add(relief)
      const canvas=document.createElement('canvas')
      canvas.width=1536
      canvas.height=432
      const ctx=canvas.getContext('2d')
      ctx.font='bold 165px Georgia'
      ctx.textAlign='center'
      ctx.lineWidth=5
      for(const [label,y] of [['LA CAÑADA',184],['HIGH SCHOOL',360]]){
        ctx.strokeStyle=shadow
        ctx.strokeText(label,768,y,1400)
        ctx.fillStyle=chalk
        ctx.fillText(label,766,y-3,1400)
      }
      const map=new T.CanvasTexture(canvas)
      map.colorSpace=T.SRGBColorSpace
      const sign=new T.Mesh(new T.PlaneGeometry(5.78,1.6),new T.MeshBasicMaterial({map,transparent:true,depthWrite:false}))
      sign.position.set(X+l+.405,datum+4.55,Z)
      sign.rotation.y=Math.PI/2
      sign.userData.lightSource=false
      sign.addEventListener('dispose',()=>{map.dispose();sign.material.dispose();sign.geometry.dispose()})
      parent.add(sign)
      return true
    }}
}


}
