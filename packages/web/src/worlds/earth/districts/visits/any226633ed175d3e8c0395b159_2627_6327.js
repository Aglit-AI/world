// OSM contributors (ODbL), Durant outlines. Esri World Imagery 37.86803,-122.26074.
// Rear court hidden from Durant and Bancroft in March 2025 Street View.
// Roof forms and planting from overhead. Heights, finishes, bays and doors inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,a,b,c,d] of [[431330569,9881,-19207,10094,-17537],[431330590,10118,-16590,10197,-15813]]){
    const pos=(u,v)=>frame.position(37.867+u/1e7,-122.259+v/1e7)
    const A=pos(a,b),B=pos(c,d),hits=[]
    const near=([x,z],[u,v])=>Math.hypot(u-x,v-z)<.75
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r)continue
      r.forEach((p,k)=>{
        const q=r[(k+1)%r.length]
        if(near(p,A)&&near(q,B))hits.push([cell,h,p,q])
        if(near(q,A)&&near(p,B))hits.push([cell,h,q,p])
      })
    }
    if(hits.length!==1)continue
    const [cell,h,p,q]=hits[0]
    if(installed(h)||h.rim.length!==1||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||
      h.doors?.length||h.outlets?.length||h.front?.entrance!=null||h.physicsDoors?.length||
      'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId hidden lift tiered entry arrivalDoor plan reconstruction claimed owner reserved'.split(' ').some(k=>h[k]))continue
    const garage=way===431330569,height=garage?3.15:3.65
    const rim=h.rim[0],walls=rim.map(([x,z],k)=>{
      const [u,v]=rim[(k+1)%rim.length],L=Math.hypot(u-x,v-z)
      const front=near([x,z],p)&&near([u,v],q)||near([x,z],q)&&near([u,v],p)
      return {x:front?p[0]:x,z:front?p[1]:z,L,front,
        C:front?(q[0]-p[0])/L:(u-x)/L,S:front?(q[1]-p[1])/L:(v-z)/L}
    })
    const face=walls.find(w=>w.front),L=face.L
    const door=garage?L*.875:L*.35,half=garage?1.36:.59
    const point=(t,n)=>[p[0]+face.C*t-face.S*n,p[1]+face.S*t+face.C*n]
    const trees=garage?[]:[point(-3,-3),point(L+.95,-5.9)]
    // Inferred single-level layouts, not surveyed plans. Measure inward from
    // the authored opening. Keep the exterior intact on irregular footprints.
    const local=rim.map(([x,z])=>[(x-p[0])*face.C+(z-p[1])*face.S,
      (z-p[1])*face.C-(x-p[0])*face.S])
    const side=Math.sign(local.reduce((sum,r)=>sum+r[1],0))
    const depth=Math.max(...local.map(r=>side*r[1]))
    const parts=[]
    const wall=(u,v,w,d,H=2.52,color='#e7decd')=>parts.push({u,v,w,d,H,color})
    if(L>(garage?12:6)&&depth>4.5&&local.every(([u,v])=>
      Math.min(Math.abs(u),Math.abs(L-u))<.45&&Math.min(Math.abs(v),Math.abs(side*v-depth))<.45)){
      if(garage){
        // OSM way 431330569 capacity=3. The fourth opening is inferred
        // service access. Leave the rear cross aisle clear of the workbench.
        for(let k=1;k<4;k++)wall(L*k/4,depth*.33,.14,depth*.66,2.58,'#b6b4aa')
        wall(L*.75+.48,depth*.43,.72,2.29,1.01,'#697678')
        wall(1.7,depth-.58,2.25,.46,.88,'#876346')
      }else{
        // Front living space, rear washroom and bedroom with separate doors.
        const split=L*.42,hall=depth*.49,entry=L*.69
        wall((split-1.55)/2,hall,split-1.55,.12)
        wall((split-.35+entry-.62)/2,hall,entry-.62-split+.35,.12)
        wall((entry+.62+L)/2,hall,L-entry-.62,.12)
        wall(split,(hall+depth)/2,.12,depth-hall)
        wall(.83,depth-.8,.54,.72,.44,'#f5f3ec')
        wall(split-.58,depth-.64,.66,.48,.85,'#c0d4cc')
        wall(L-1.25,depth-1.41,1.45,2.02,.51,'#789699')
        wall(L-.71,1.54,.68,1.82,.74,'#ae7653')
      }
    }
    function blockedAt(x,z){
      const u=(x-p[0])*face.C+(z-p[1])*face.S
      const v=side*((z-p[1])*face.C-(x-p[0])*face.S)
      if(parts.some(a=>Math.abs(u-a.u)<a.w/2+.06&&Math.abs(v-a.v)<a.d/2+.06))return true
      if(trees.some(([a,b])=>Math.hypot(x-a,z-b)<.23))return true
      return walls.some(w=>{
        const t=(x-w.x)*w.C+(z-w.z)*w.S
        return t>-.12&&t<w.L+.12&&Math.abs((z-w.z)*w.C-(x-w.x)*w.S)<.14&&
          (!w.front||Math.abs(t-door)>=half)
      })
    }
    function draw(b,{box,tri,ground}){
      const base=b.base??ground(b.x,b.z),top=b.eave??base+height
      const trim='#e5ddc8',paint=garage?'#c2b9a5':'#ab9880'
      const mid=rim.reduce(([x,z],[u,v])=>[x+u/rim.length,z+v/rim.length],[0,0])
      const roof=['#49484a','#585558','#424146','#545156']
      for(const [k,w] of walls.entries()){
        const {x,z,C,S,L:l,front}=w,yaw=-Math.atan2(S,C)
        const part=(t,n,y,width,H,D,col)=>box(x+C*t-S*n,y,z+S*t+C*n,width,H,D,yaw,col)
        const run=(a,b,lo,hi,col)=>part((a+b)/2,0,(lo+hi)/2,b-a+.012,hi-lo,.18,col)
        const [u,v]=rim[(k+1)%rim.length],[m,n]=rim[k]
        const cap=(y,Y,color)=>{
          const a=[m,y,n],c=[u,y,v],peak=[mid[0],Y,mid[1]]
          if((u-m)*(mid[1]-n)>(v-n)*(mid[0]-m))tri(c,a,peak,color)
          else tri(a,c,peak,color)
        }
        cap(top,garage?top:top+1.85,garage?'#e1e0db':roof[k%4])
        cap(base+.015,base+.015,'#998b78')
        part(l/2,0,top,l+.16,.21,garage?.27:.48,trim)
        if(!front){
          run(0,l,base-1,top,paint)
          if(!garage)for(let t=1.35;t<l-.8;t+=2.7){
            part(t,0,base+1.74,1.12,1.56,.215,trim)
            part(t,0,base+1.74,.94,1.34,.24,'#46565c')
            part(t,0,base+1.81,1,.06,.26,trim)
          }
          continue
        }
        const left=door-half,right=door+half,head=base+(garage?2.48:2.24)
        run(0,left,base-1,top,paint)
        run(right,l,base-1,top,paint)
        run(left,right,head,top,paint)
        for(const t of [left,right])part(t,-.13,(base+head)/2,.115,head-base,.46,trim)
        part(door,-.13,head,half*2+.15,.15,.5,trim)
        if(garage){
          for(let i=0;i<3;i++){
            const t=l*(i+.5)/4
            part(t,.105,base+1.14,2.99,2.64,.07,'#655e56')
            for(let j=0;j<9;j++)part(t,.15,base+.13+j*.27,2.78,.252,.05,'#acaea6')
            part(t,.19,base+2.54,3.09,.13,.23,trim)
          }
        }else{
          for(const t of [l*.13,l*.66,l*.83]){
            part(t,.1,base+1.79,1.06,1.58,.11,trim)
            part(t,.166,base+1.79,.89,1.39,.04,'#405359')
            part(t,.2,base+1.87,.94,.065,.06,trim)
            part(t,.18,base+.99,1.16,.1,.28,trim)
          }
          part(door,.4,head+.22,1.78,.12,1.04,'#514d47')
          for(let y=base+.24;y<top-.2;y+=.21)
            for(const [a,b] of [[0,left],[right,l]])part((a+b)/2,.096,y,b-a,.018,.024,'#887762')
        }
      }
      for(const {u,v,w,d,H,color} of parts){
        const [x,z]=point(u,side*v)
        box(x,base+H/2,z,w,H,d,-Math.atan2(face.S,face.C),color)
      }
      for(const [x,z] of trees){
        const y=ground(x,z)
        box(x,y+1.55,z,.31,3.5,.32,.2,'#675240')
        for(let j=0;j<7;j++){
          const a=j*2.4,X=x+Math.cos(a)*1.45,Z=z+Math.sin(a)*1.35
          const Y=y+3.55+(j%3)*.52
          for(let k=0;k<8;k++){
            const pt=t=>[X+1.74*Math.cos(t),Y,Z+1.64*Math.sin(t)]
            const A=pt(k*Math.PI/4),B=pt((k+1)*Math.PI/4)
            tri(B,A,[X,Y+1.65,Z],['#516539','#657942','#475e36'][j%3])
            tri(A,B,[x,Y-1.37,z],'#3e5130')
          }
        }
      }
      for(let j=0;j<7;j++){
        const [x,z]=point(garage?L+.55:L-.35,garage?.48+j*.64:1.35+j*.57)
        box(x,ground(x,z)+.44,z,.74,.97+.06*(j%3),.75,-Math.atan2(face.S,face.C),j%2?'#546536':'#596e3b')
      }
    }
    const host=replaceDefault(cell,h,{id:'durant-channing-'+way,height,draw,blockedAt})
    if(!parts.length)continue
    // Map space rotates with the frontage. Keep the sign of the inward
    // normal so that the HUD heading and the player's left/right agree.
    const art=host.campusArt,[dx,dz]=point(door,0)
    art.door={x:dx,z:dz,length:half*2,normal:Math.atan2(side*face.S,-side*face.C)}
    const rooms=[],doors=[[door,0,half*2,0]],glazingLines=[]
    const room=(name,x,v,w,d)=>rooms.push({name,x,z:side>0?v:-v-d,w,d})
    const features=[{kind:'exit',x:door,z:0,name:'Courtyard',outdoors:true,to:[]}]
    if(garage){
      for(let k=0;k<4;k++)room(k===3?'Service aisle':'Parking '+(k+1),k*L/4,0,L/4,depth*.66)
      room('Rear aisle',0,depth*.66,L,depth*.34)
    }else{
      const split=L*.42,hall=depth*.49
      room('Living area',0,0,L,hall)
      room('Bathroom',0,hall,split,depth-hall)
      room('Bedroom',split,hall,L-split,depth-hall)
      doors.push([split-.95,side*hall,1.2,0],[L*.69,side*hall,1.24,0])
      features.push({kind:'restroom',name:'Bathroom',x:split/2,z:side*(hall+.75),to:[]})
      for(const t of [L*.13,L*.66,L*.83])glazingLines.push([t-.445,0,t+.445,0])
      for(const [k,w] of walls.entries())if(!w.front){
        const [a,b]=local[k],[c,d]=local[(k+1)%local.length]
        for(let t=1.35;t<w.L-.8;t+=2.7){
          const ends=[t-.47,t+.47].flatMap(s=>[a+(c-a)*s/w.L,b+(d-b)*s/w.L])
          glazingLines.push(ends)
        }
      }
    }
    const footprints=parts.map(({u,v,w,d,H})=>({
      kind:H>1.8?'partition':'fixture',
      points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>[u+i*w/2,side*v+j*d/2])
    }))
    const id='1',name=garage?'Courtyard garage (inferred)':'Courtyard building (inferred)'
    const plans=[{id,y:0,building:art.id,revision:1,estimated:true,mapOrigin:'generated-collision',
      rooms,doors,features,footprints,glazingLines}]
    art.mapAt=(x,z,y)=>{
      if(!Number.isFinite(x+z+y)||y<-.8||y>=height)return
      const u=(x-p[0])*face.C+(z-p[1])*face.S
      const v=(z-p[1])*face.C-(x-p[0])*face.S
      const r=rooms.find(r=>u>=r.x&&u<=r.x+r.w&&v>=r.z&&v<=r.z+r.d)
      if(r&&!blockedAt(x,z))return {id,name,room:r.name,plans,x:u,z:v,y,planAngle:Math.atan2(face.S,face.C)}
    }
  }
}
