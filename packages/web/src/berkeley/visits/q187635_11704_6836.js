// map-ref: q187635-minar
// Qutb Minar, Mehrauli. OSM contributors, way 369140381, OpenFreeMap
// 20261227_080001_pt. ASI World Heritage Qutb Minar, 72.5 m, Ø14.32–2.75.
// Playable architectural interpretation. Gallery heights and carving relief are visual estimates.
// https://www.asi.nic.in/pages/WorldHeritageQutbMinar
// https://commons.wikimedia.org/wiki/File:Qutub_Minar_Inscriptions_2022.jpg
// https://commons.wikimedia.org/wiki/File:Details_of_the_balcony,_Qutub_Minar.jpg
import {handmade} from '../handmade.js'

const red='#a45f49',buff='#dbad80',deep='#703925',shade='#4a2b24',cream='#eedac3'
const sandstone=['#ba7052','#b77959','#aa6249','#bc775b','#a85c45','#ce8865','#a4604e']
const marble=['#e2c8aa','#eed7bc','#f4e4cd','#ead0b1']
const turn=2*Math.PI, name='Qutb Minar'

const levels=[0,29,44.4,56.9,64.9,71.346]
const radii=[7.16,5.09,3.93,2.97,2.13,1.375]
const core=[2.1,1.45,1.03,.73,.46,.18],inner=[3.72,2.86,2.3,1.85,1.49,1.16]
const steps=[152,80,65,42,40],sweeps=[2.25,2,2,2,2]
const startAt=f=>f===0?Math.PI:1.5*Math.PI
const sides=[2,4,4,3,4]
const gallery=[0,6.13,4.97,4.01,3.17,1.88]
function access(X,Z){
  const id='q187635',entryId=id+'-north',door={id:entryId,x:X,z:Z-7.16,normal:Math.PI,length:1.46,primary:true}
  let floor
  const loop=r=>Array.from({length:48},(_,j)=>[r*Math.sin(j*turn/48),r*Math.cos(j*turn/48)])
  const plans=levels.map((y,f)=>{
    const r=f?gallery[f]:radii[f]
    const rooms=[{id:'shaft'+f,name:'Spiral stair',kind:'stairs',x:-inner[f],z:-inner[f],w:2*inner[f],d:2*inner[f],visitRings:[loop(inner[f]),loop(core[f]).reverse()]}]
    if(f)rooms.push({id:'gallery'+f,name:f===5?'Summit':'Gallery '+f,kind:'hall',x:-r,z:-r,w:2*r,d:2*r,visitRings:[loop(r),loop(f<5?radii[f]:inner[f]).reverse()]})
    if(f<5)rooms.push(f?{id:'west',name:'Gallery landing',kind:'hall',x:-radii[f],z:-.58,w:radii[f]-inner[f],d:1.16}:
      {id:'north',name:'North entrance',kind:'hall',x:-.73,z:-7.16,w:1.46,d:7.16-inner[0]})
    return {building:id,id:f?'L'+f:'G',floorLabel:f?'L'+f:'G',revision:3,estimated:true,trainingEligible:false,y,rooms,
      features:[],doors:f===5?[]:[f?[-radii[f],0,1.16,-Math.PI/2]:[0,-7.16,1.46,Math.PI]],
      windows:[],furniture:[],footprints:[{kind:'partition',points:loop(core[f])}]}
  })
  plans[0].features.push({id:entryId,x:0,z:-7.16,kind:'exit',name:'North entrance',to:[],publicEntry:true,outdoors:true})
  for(let f=0;f<5;f++){
    const a=plans[f],b=plans[f+1],r=(core[f]+inner[f])/2,t=(core[f+1]+inner[f+1])/2
    const link={id:'flight'+f,connectionId:id+'-'+f,kind:'stairs',name:'Spiral stair'}
    a.features.push({...link,x:f?-r:0,z:f?0:-r,to:[b.id]})
    b.features.push({...link,x:-t,z:0,to:[a.id]})
  }
  return {id,entryId,door,plans,approach:3,splitContact:()=>true,
    blockedAt(x,z){
      x-=X;z-=Z
      const r=Math.hypot(x,z)
      return r<core[0]||r>inner[0]&&r<6.9&&(z>0||Math.abs(x)>.74)
    },
    walkAt(x,z){
      if(floor!=null&&Math.abs(x-X)<.74&&z-Z>=-7.2&&z-Z<=-3.72)return floor
    },
    mapAt(x,z,y){
      if(floor==null||y<-.45||y>73.1)return
      x-=X;z-=Z
      const r=Math.hypot(x,z)
      let f=0
      while(f<5&&y>=levels[f+1]-.19)f++
      if(r>(f?gallery[f]:7.16)||!f&&r>3.78&&(z>0||Math.abs(x)>.83))return
      const room=r<=inner[f]+.05?'Spiral stair':!f?'North entrance':f===5?'Summit':r>=radii[f]?'Gallery '+f:'Gallery landing'
      return {name,plans,id:plans[f].id,room,x,z,planAngle:0,outline:true,obstacles:[]}
    },
    interior(h,{store,solid,ground,offset}){
      floor=ground(door.x,door.z)
      h.doors.push({...door,y:floor})
      if(!store||!offset)return
      const cx=offset.x+X,cz=offset.z+Z,H=floor+offset.y
      function piece(a,r,w,d,lo,hi,stair=false,opts={}){
        store.add(solid(cx+Math.sin(a)*r,cz+Math.cos(a)*r,w/2,d/2,a,H+lo,H+hi,stair?'roof':'smooth',{stair,noGrip:true,...opts}))
      }
      // Match the north jambs and the radial reveals narrowing toward the stair.
      for(const sign of [-1,1]){
        store.add(solid(cx+sign*.865,cz-7.06,.135,.235,0,H,H+3.16,'smooth',{noGrip:true}))
        store.add(solid(cx+sign*1.061,cz-7.03,.052,.27,0,H,H+3.24,'smooth',{noGrip:true}))
        const a=sign*sides[0]*turn/96,c=Math.cos(a),s=Math.sin(a)
        // Sample the drawn taper at each lift midpoint, as for the shell.
        for(let j=0;j<4;j++){
          const lift=2.95/4,u=(j+.5)*lift/levels[1]
          const ri=inner[0]+u*(inner[1]-inner[0]),ro=radii[0]+u*(radii[1]-radii[0]),r=(ri+ro)/2
          store.add(solid(cx+s*r+sign*c*.06,cz-c*r+sign*s*.06,.06,(ro-ri)/2,-a,H+j*lift,H+(j+1)*lift,'smooth',{noGrip:true}))
        }
      }
      for(let f=0;f<5;f++){
        const n=steps[f],y=levels[f],dy=(levels[f+1]-y)/n,da=turn*sweeps[f]/n
        const fit=(list,u)=>list[f]+(list[f+1]-list[f])*u
        for(let j=0;j<n;j++){
          const u=(j+.5)/n,a=startAt(f)+da*(j+.5),lo=fit(core,u),hi=fit(inner,u)
          piece(a,(lo+hi)/2,2*hi*Math.tan(da/2)+.015,hi-lo+.04,y+j*dy-.01,y+(j+1)*dy,true,{
            footprint:(x,z)=>Math.abs(Math.atan2(Math.sin(Math.atan2(x-cx,z-cz)-a),Math.cos(Math.atan2(x-cx,z-cz)-a)))<=da*.502})
        }
        // Follow the taper in short lifts, leaving a west opening at each gallery.
        const layers=Math.ceil((levels[f+1]-y)/1.8)
        for(let j=0;j<layers;j++){
          const u=(j+.5)/layers,lo=fit(levels,j/layers),hi=fit(levels,(j+1)/layers)
          const c=fit(core,u),s=fit(inner,u),r=fit(radii,u)*(f<3?.944:1)
          store.add({x:cx,z:cz,r:c,lo:H+lo,top:H+hi,kind:'smooth',noGrip:true})
          for(let k=0;k<24;k++){
            const a=(k+.5)*turn/24
            const cut=j<2&&Math.cos(a-startAt(f))>0&&Math.abs(Math.sin(a-startAt(f)))*s<.73
            if(!cut)piece(a,(s+r)/2,2*s*Math.tan(Math.PI/24),r-s,lo,hi)
          }
        }
        piece(startAt(f),(inner[f]+radii[f])/2,f?1.32:1.62,radii[f]-inner[f]+.14,y-.19,y,true)
        const radius=gallery[f+1],edge=f===4?inner[5]:radii[f+1]*.9
        for(let k=0;k<48;k++){
          const a=k*turn/48,t=levels[f+1]
          piece(a,(radius+edge)/2,2*radius*Math.tan(Math.PI/48),radius-edge,t-.19,t,true)
          piece(a,radius-.04,2*radius*Math.tan(Math.PI/48),.075,t,t+.95)
        }
      }
    },
    base:()=>floor
  }
}

export function apply(data,frame,key,i,j){
  if(i!==11704||j!==6836)return
  const [ox,oz]=frame.position(28.524417,77.1854462)
  const scale=frame.span/2149.1
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(b.protected||b.campusArt||b.authored||b.profile||b.model||b.lift||b.part||b.residence||b.tiered)continue
    if(b.rim?.length!==1||![[7.33,-.48],[-6.31,-2.58],[2.61,6.86],[-2.64,-6.78]]
      .every(([u,v])=>b.rim[0].some(([x,z])=>Math.hypot(x-ox-u*scale,z-oz-v*scale)<.84)))continue
    const X=ox+.46*scale,Z=oz+.03*scale
    const route=access(X,Z)
    const campusArt={...route,wall(){},drawElevation(){return true},
      components:['shaft','galleries','parapets','threshold'].map(k=>({id:'q187635-'+k,glass:false,lightSource:false})),
      outdoorTitleAt(x,z,feet){
        const r=Math.hypot(x-X,z-Z)
        if(r>7&&r<11&&Math.abs(feet-b.base)<2.5)return name
      },
      roof(h,top,kit){
        h.faces.length=0
        minar(X,route.base()??h.base,Z,kit)
        return {clipped:true,height:(x,z)=>Math.hypot(x-X,z-Z)<.18?(route.base()??h.base)+71.346:-1e6}
      }}
    Object.assign(b,handmade,{campusArt,anchor:route.door,name,height:72.5,levels:5,shape:'flat',pitched:false,
      unknown:false,fittings:null,colour:red,tile:buff})
    return
  }
}

function minar(X,Y,Z,{tri,quad,box}){
  const pt=(a,y,r)=>[X+r*Math.sin(a),Y+y,Z+r*Math.cos(a)]
  const block=(a,y,r,w,h,d,col)=>box(...pt(a,y,r),w,h,d,a,col)
  const course=(n,y,t,r,s,col)=>{
    for(let k=0;k<n;k++){
      const a=k*turn/n,b=(k+1)*turn/n
      quad(pt(a,y,r),pt(b,y,r),pt(b,t,s),pt(a,t,s),col)
    }
  }
  const ring=(y,r,d,h,c,n=48)=>{
    course(n,y,y,r-d,r,deep)
    course(n,y,y+h,r,r,c)
    course(n,y+h,y+h,r,r-d,buff)
  }
  // Alternate round and sharp arrises, then round, then angular.
  // The upper two drums switch to smooth ashlar and marble.
  // Sahapedia, The Qutb Complex and the Arcuate System, figs 2a–3d.
  // ASI inventory sd94qa0001a, p.3. The Architecture of Ancient Delhi,
  // first gallery, p.87. Interior radii, brace intervals, landing
  // heights, turns and uppermost opening angle are estimates.
  const belts=[[2.3,4.3,9.5,17.5,23.7],[32,36.8,40.6],[47.3,52.5],[61.4],[67.3]]
  for(let f=0;f<5;f++){
    const y0=levels[f],y1=levels[f+1],r0=radii[f],r1=radii[f+1]
    const radius=y=>r0+(r1-r0)*(y-y0)/(y1-y0)
    const n=f<3?96:48
    function flute(k){
      if(f>2)return 1
      const round=f===1||f===0&&Math.floor(k/4)%2===0
      return 1-(round?[.098,.024,0,.024]:[.098,.049,0,.049])[k%4]
    }
    const point=(k,y,extra=0)=>pt(turn*k/n,y,radius(y)*flute(k)+extra)
    // A single radial section generates both surfaces of each cut.
    // The north doorway opens onto the stair. The upper openings serve the galleries.
    const fit=(arr,y)=>arr[f]+(arr[f+1]-arr[f])*(y-y0)/(y1-y0)
    const stepCount=steps[f],rise=(y1-y0)/stepCount
    const start=startAt(f)
    const angle=u=>start+u*turn*sweeps[f]
    const tread=(u,y,out)=>pt(angle(u),y,fit(out?inner:core,y))
    const stone=['#81736c','#98867e','#796960','#91817a']
    // Quartzite wedges, exposed soffits, risers and radial braces.
    for(let j=0;j<stepCount;j++){
      const u=j/stepCount,v=(j+1)/stepCount,y=y0+rise*(j+1)
      const a=tread(u,y,false),b=tread(u,y,true),c=tread(v,y,true),d=tread(v,y,false)
      const bottom=p=>[p[0],p[1]-rise,p[2]]
      quad(a,b,c,d,stone[j%4])
      quad(bottom(a),bottom(d),bottom(c),bottom(b),'#78645a')
      quad(bottom(a),bottom(b),b,a,'#665149')
      quad(bottom(d),bottom(c),[c[0],c[1]-2*rise,c[2]],[d[0],d[1]-2*rise,d[2]],'#5f4a43')
    }
    for(let i=0,nBrace=[11,6,5,3,2][f];i<nBrace;i++){
      const u=(i+.5)/nBrace*(1-2.8/(y1-y0)),y=y0+u*(y1-y0)+2.76
      if(y>=y1)continue
      const c=fit(core,y),r=fit(inner,y)
      block(angle(u),y,(c+r)/2,.4,.4,r-c+.06,'#876650')
    }
    const center=n*(f===0?.5:.75),side=sides[f]
    const head=y0+(f===0?2.95:2.64)
    const gap=(k,y)=>k>=center-side&&k<center+side&&y<head
    const edge=(k,y)=>pt(turn*k/n,y,fit(inner,y))
    for(let j=0,rows=Math.ceil((y1-y0)/.54);j<rows;j++){
      const y=y0+j*(y1-y0)/rows,t=y0+(j+1)*(y1-y0)/rows
      course(24,y,t,fit(core,y),fit(core,t),sandstone[(j+f)%7])
      for(let k=0;k<n;k++){
        const u=gap(k,y)?head:y
        if(u<t)quad(edge(k+1,u),edge(k,u),edge(k,t),edge(k+1,t),sandstone[(j+k*2)%7])
      }
    }
    // Stepped reveals framing each passage through the thick outer shell.
    const left=center-side,right=center+side
    for(let k=left;k<right;k++){
      quad(edge(k,y0),point(k,y0),point(k+1,y0),edge(k+1,y0),stone[2])
      quad(edge(k,head),edge(k+1,head),point(k+1,head),point(k,head),shade)
    }
    for(let k of [left,right]){
      const a=edge(k,y0),b=point(k,y0),c=point(k,head),d=edge(k,head)
      if(k===left)quad(a,d,c,b,red)
      else quad(a,b,c,d,red)
    }
    for(let j=0;j<4;j++){
      const r=fit(inner,head)+.12+j*.145
      block(start,head-.085-j*.084,r,2*r*Math.sin(side*turn/n)+.06,.18,.15,stone[j])
    }
    function skin(lo,hi,u,v,palette,j){
      for(let k=0;k<n;k++){
        const m=Math.floor((k+(j%2))/2)
        const c=typeof palette==='string'?palette:palette[(m*13+j*19+(m*j)%11)%palette.length]
        const y=gap(k,lo)?head:lo
        if(y<hi)quad(point(k,y,u),point(k+1,y,u),point(k+1,hi,v),point(k,hi,v),c)
      }
    }
    const cuts=[y0,...belts[f].flatMap(y=>[y-.49,y+.49]),y1]
    for(let l=0;l<cuts.length-1;l++){
      const A=cuts[l],B=cuts[l+1]
      if(!(l%2)){
        const rows=Math.ceil((B-A)/(f<2?.49:.39))
        for(let j=0;j<rows;j++){
          const y=A+(B-A)*j/rows,t=A+(B-A)*(j+1)/rows
          const pale=f===3||f===4&&(y<66.5||y>69.6)
          skin(y,t,0,0,pale?marble:sandstone,j)
        }
        continue
      }
      // Raised fillets, deeply shadowed frieze, chisel-cut lozenges.
      // Abstract relief, no speculative lettering.
      const pale=f>=3
      const profile=[[0,0],[.065,.14],[.14,.14],[.2,.044],[.77,.044],[.85,.135],[.92,.135],[.98,0]]
      for(let j=1;j<profile.length;j++){
        const [y,u]=profile[j-1],[t,v]=profile[j]
        skin(A+y,A+t,u,v,[deep,pale?cream:buff,red,deep,red,pale?cream:buff,red][j-1])
      }
      for(let k=0;k<n;k++){
        if(gap(k,A))continue
        const a=point(k,A+.44,.064),b=point(k+1,A+.44,.064)
        const mid=(h,e)=>pt(turn*(k+.5)/n,A+h,radius(A+h)*(flute(k)+flute(k+1))/2+e)
        const low=mid(.225,.073),high=mid(.728,.073),crest=mid(.46,.148)
        tri(a,low,crest,red);tri(low,b,crest,shade)
        tri(b,high,crest,buff);tri(high,a,crest,pale?cream:'#cf8f6e')
      }
    }
    const top=y1-.086,outer=gallery[f+1]-.05
    const bays=[48,48,36,30,24][f],step=turn/bays
    // Honeycomb gallery soffits advance in successively wider cells.
    const depth=f<3?2.19:1.04
    course(bays,top-depth,top-.28,radius(top-depth)*.88,outer-.12,shade)
    for(let k=0;k<bays;k++){
      const a=k*step
      for(let row=0;row<3;row++){
        const u=a+(row%2)*step/2,y=top-.23-(2-row)*depth*.27
        const R=outer-.08-(2-row)*(f<3?.235:.109)
        const A=pt(u-step*.5,y,R),B=pt(u+step*.5,y,R)
        const C=pt(u,y-depth*.53,R-.18),D=pt(u,y-.1,R+.076)
        tri(A,C,D,k%2?red:'#95503d');tri(C,B,D,deep);tri(B,A,D,buff)
      }
      const w=2*outer*Math.tan(step/2)
      if(f<4){
        block(a,top+.465,outer-.105,w*.98,.77,.17,k%2?red:'#b56b4b')
        block(a,top+.47,outer-.012,w*.68,.46,.022,deep)
        block(a,top+.46,outer+.002,w*.48,.33,.019,'#c17c58')
        block(a+step*.5,top+.527,outer-.058,.119,1.04,.206,buff)
      }else block(a,top+.61,outer-.058,.042,1.22,.042,shade)
    }
    ring(top-.28,outer+.034,outer-r1+.4,.16,red,bays)
    ring(top-.12,outer+.08,outer-r1+.5,.206,buff,bays)
    ring(top+(f===4?1.17:.845),outer+.018,.18,f===4?.07:.094,f===4?shade:red,bays)
  }
  course(48,71.346,71.346,1.375,1.16,deep)
  course(24,71.346,71.346,.18,0,red)
  // North entrance, British Library Photo 1007/16(3994).
  const a=Math.PI
  for(let j=0;j<18;j++){
    const q=t=>[X+Math.cos(t)*.74,Y+2.14+Math.sin(t)*.82,Z-7.23]
    const u=j*Math.PI/18,v=(j+1)*Math.PI/18
    quad(q(v),q(u),[q(u)[0],Y+3.01,Z-7.23],[q(v)[0],Y+3.01,Z-7.23],j%2?red:deep)
    quad(q(u),q(v),[q(v)[0],q(v)[1],Z-6.5],[q(u)[0],q(u)[1],Z-6.5],shade)
  }
  for(const s of [-1,1]){
    box(X+s*.865,Y+1.58,Z-7.06,.27,3.16,.47,0,red)
    box(X+s*1.061,Y+1.62,Z-7.03,.104,3.24,.54,0,buff)
  }
  block(a,3.12,7.1,2.23,.275,.48,buff)
  block(a,3.36,7.09,2.47,.203,.67,red)
}
