import {addBench} from '../../benches.js'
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
  const existing=[...data.cells.values()].flatMap(c=>c.houses)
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
  if(!clear(X,Z,L,W))return
  const reserved=[]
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
        base=host.base;offset=kit.offset;ground=kit.ground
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
      id:String(n+1),building:uid,revision:2,y:n*level,floorLabel:'F'+(n+1),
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
    room(1,'Computer lab',-half,0,16,12)
    room(1,'Upper gallery',-10.5,0,21,12,'hall')
    room(1,'Upstairs IRC classroom',10.5,0,16,12)
    for(const s of [-1,1])wall(1,s*10.5,0,s*10.5,12,7.6)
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
        if(reading||n===1&&x>10.5){
          part(a,z-1.145,.57,.042,y+.72,y+.94,wood)
          for(const t of [-1,1])part(a+t*.235,z-1.145,.04,.04,y+.47,y+.86,steel)
        }
        for(const t of [-1,1])part(a+t*.23,z-.92,.052,.41,y,y+.44,steel)
        contacts.push([a,z-.92,.64,.48,y,y+.52,0])
        seats.push([a,z-.92,y])
        plans[n].furniture.push([a,z-.92,.64,.48])
      }
    }
    for(const z of [-8.8,-5.4,-2.1]){
      // Keep the original seat anchors, including the continuous aisle at x=-6.5.
      desk(0,-12,z,7.9,z!==-8.8,z===-8.8)
      desk(0,-1,z,7.9,true)
    }
    for(const z of [3.1,6.4,9.7])desk(1,-19,z,9.5,true)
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
    const art={id:uid,name:title,plans,door,entryId:door.id,wall(){},splitContact:()=>true,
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
      drawElevation(h,{i,T,box,tri,parent,base}){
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
  const planted=[]
  for(const [u,v,h] of canopy.concat(beds,[[38,8,1],[39,8,1],[40,8,1],[38,-8,1],[39,-8,1]])){
    const x=X+u,z=Z+v
    if(!clear(x,z,.5,.5)||surveyed.some(([a,b])=>Math.hypot(x-a,z-b)<(h>2?3:.8)))continue
    if(reserved.some(([a,b,l,w])=>{
      if(irc&&a===X+dx&&b===Z+dz&&h<2){
        // Use the actual bowed north edge, not the envelope around it.
        return Math.abs(u-dx)<half&&v-dz>=-13+1.8*((u-dx)/half)**2-.45&&v-dz<=back
      }
      return Math.abs(x-a)<l&&Math.abs(z-b)<w
    }))continue
    planted.push([x,z])
    at(x,z).trees.push([x,z,'mapped',{kind:h>2?(v>17&&u<24?'coastOak':'tree_round_a'):'shrub',height:h}])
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
        for(const t of [-1,1])solid(e,y+1.8,t*(depth+gap)/2,.21,3.6,depth-gap,sand)
        if(!n){
          const label=s>0?'East entrance':'West entrance'
          entries.push({id:uid+(s>0?'-east':'-west'),x:X+e,z:Z,normal:s*Math.PI/2,length:2*gap,primary:s>0})
          doors.push([e,0,0,2*gap])
          feature(label,e,0,'exit')
          features[features.length-1].id=entries[entries.length-1].id
          solid(e,y+3,0,.21,1.2,2*gap,sand)
          for(const t of [-1,1])part(e+s*.13,1.2,t*1.8,.055,2.4,1.15,red)
        }else solid(e,y+1.8,0,.21,3.6,2*gap,glass)
        for(const b of [-10.8,-3.6,3.6,10.8])solid(s*(l-1.26),y+1.8,b,.55,3.6,.46,chalk)
        if(n){
          solid(s*(l-.8),y+.5,0,.16,1,22,stone)
          for(const t of [-1,1]){
            const d=w-11,b=t*(11+d/2)
            part(s*(l-.8),y+1.04,b,.08,.07,d,chalk)
            for(let m=0;m<20;m++)part(s*(l-.8),y+.52,b+(m-9.5)*d/20,.05,1.04,.04,stone)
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
      plans.push({building:uid,id:String(n+1),floorLabel:'F'+(n+1),revision:3,estimated:true,trainingEligible:false,y,rooms,doors,features,furniture,windows:[],glazingLines:plansWindows,footprints:[]})
    }
    solid(0,3*H-.14,0,2*l,.28,2*w,stone)
    // Flat membrane with seams, edge coping and raised equipment curbs.
    for(const s of [-1,1]){
      part(s*(l-.16),3*H+.12,0,.24,.24,2*w,chalk)
      if(main||s<0)part(0,3*H+.12,s*(w-.16),2*l-.6,.24,.24,chalk)
    }
    for(let k=-10;k<=10;k++)part(k*3.2,3*H+.012,0,.022,.023,2*w-.6,'#bdbbb2')
    if(!main){
      for(let n=1;n<=3;n++)solid(-3.5,n*H-.14,w+1.5,2*l-21,.28,3,stone)
    }
    for(const [a,b,width,d,h] of main?[[-11,5,10,9,1.6],[16,1,5,4,.85],[24,-4,3,3,1]]:[[10,0,6,5,1.3],[-13,1,7,4,1]]){
      part(a,3*H+h/2,b,width,h,d,shadow)
      for(let m=-2;m<=2;m++)part(a,3*H+h+.03,b+m*d/6,width-.18,.06,.13,steel)
    }
    if(main){
  for(const s of [-1,1]){
    for(const b of [-7.2,0,7.2]){
      part(s*35.21,7.27,b,.34,7.15,5.88,chalk)
      part(s*35.4,4.55,b,.06,1.63,5.84,'#e8e5dc')
    }
    // Exposed ribs under the projecting slab.
    for(let a=-14;a<=14;a++)part(s*34.3,3.5,a,2.97,.18,.09,stone)
    for(let a=0;a<3;a++)part(s*(33+a),3.5,0,.09,.18,30,stone)
  }
  for(const b of [-2.1,2.1]){
    solid(L+6,4.4,b,.1,9.4,.1,steel)
    part(L+6,9.14,b,.17,.17,.17,'#b89957')
  }

      // Shallow cast bands and radial motif in the east spandrels.
      for(const t of [-1,1]){
        for(let m=0;m<12;m++){
          const angle=m*Math.PI/6
          for(let k=1;k<=6;k++)part(35.46,4.55+k*.11*Math.sin(angle),t*7.2+k*.14*Math.cos(angle),.06,.12,.15,stone)
        }
        for(const h of [3.87,5.22])part(35.46,h,t*7.2,.06,.066,5.72,stone)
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
    return {id:uid,name:title,door,plans,entryId:door.id,
      wall(){},splitContact:()=>true,
      blockedAt(x,z){return contacts.some(([a,b,w,d,lo,hi])=>lo<2&&hi>.28&&hi-lo>.2&&Math.abs(x-a)<w&&Math.abs(z-b)<d)},
      walkAt(px,pz){
        if(base==null)return
        const x=px-X,z=pz-Z
        if(Math.abs(x)<=l&&Math.abs(z)<=w)return base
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
        ground=kit.ground;origin=kit.offset
        for(const e of entries)host.doors.push({...e,y:base})
        if(!kit.store)return
        const o=kit.offset,y=o.y+base
        bridge((x,z,w,d,lo,hi)=>kit.store.add(kit.solid(o.x+x,o.z+z,w/2,d/2,0,y+lo,y+hi,'wall')))
        for(const [x,z,w,d,lo,hi] of contacts)
          kit.store.add(kit.solid(o.x+x,o.z+z,w,d,0,y+lo,y+hi,'wall'))
      },
      drawElevation(h,{i,T,box,tri,parent,base:datum}){
        if(i)return true
        for(const [x,y,z,w,height,d,t,color] of boxes)box(x,datum+y,z,w,height,d,t,color)
        bridge((x,z,w,d,lo,hi,c)=>box(x,datum+(lo+hi)/2,z,w,hi-lo,d,0,c))
        if(origin)for(const [x,y,z,width,s] of seats){
          const matrix=new T.Matrix4().makeRotationY(s>0?0:Math.PI)
          matrix.scale(new T.Vector3(width/2.78,1,1))
          matrix.setPosition(X+x,datum+y,Z+z)
          addBench(parent,matrix,origin)
        }
        const material=new T.MeshPhongMaterial({color:0x82a6af,transparent:true,opacity:.32,depthWrite:false})
        const windows=new T.InstancedMesh(new T.BoxGeometry(1,1,.05),material,panes.length)
        panes.forEach(([x,y,z,w,h],m)=>windows.setMatrixAt(m,new T.Matrix4().makeScale(w,h,1).setPosition(X+x,datum+y,Z+z)))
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
          for(const s of [-1,1])if(!main||!irc||s>0)path(s*l,0,s*(l+5),0,3.2,stone,.022)
          if(main){
            for(const s of [-1,1])path(l,s*7.7,50,s*7.7,11.9,'#839454',.014)
            path(l+5,0,48,0,3.2,stone,.036)
            path(48,0,53.6,7.9,3.2,stone,.036)
            path(48,0,52,-19,2.8,stone,.031)
            path(52,-19,53.6,-44,2.8,stone,.031)
            path(20,16,20,48,4,stone,.027)
            path(2,16,20,34,2.4,stone,.032)
            path(20,18,2,36,2.4,stone,.035)
            path(-3,16,-3,36,3.6,stone,.032)
            path(-25,33,6,33,3.5,'#b57b65',.038)
          }
        }
        if(!main)return true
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
      sign.position.set(X+35.445,datum+4.55,Z)
      sign.rotation.y=Math.PI/2
      sign.userData.lightSource=false
      sign.addEventListener('dispose',()=>{map.dispose();sign.material.dispose();sign.geometry.dispose()})
      parent.add(sign)
      return true
    }}
}


}
