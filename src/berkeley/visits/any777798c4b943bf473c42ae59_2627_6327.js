// Blake Street. OpenStreetMap contributors (ODbL), Google aerial and
// March 2025 Street View Rk34I6165J2849BrUFZUJw. Trees obscure entrances.
// Heights, sash spacing, side and rear finishes and porch dimensions inferred.
import {installed,replaceDefault} from '../outline.js'
import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'

const homes=[
  [819914651,[[37.8633726,-122.264073],[37.8633809,-122.2640012],[37.8632553,-122.2639777],[37.863247,-122.2640495]]],
  [819914859,[[37.8633844,-122.2639637],[37.8633995,-122.2638532],[37.8632721,-122.2638252],[37.863257,-122.2639357]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  homes.forEach(([id,coords],east)=>{
    const expected=coords.map(p=>frame.position(...p)), found=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||r.length<4||r.length>5)continue
      const corners=expected.map(([x,z])=>r.find(([a,b])=>Math.hypot(a-x,b-z)<.8))
      if(corners.every(Boolean)&&new Set(corners).size===4)found.push({cell,h,corners})
    }
    if(found.length!==1)return
    const [{cell,h,corners}]=found
    if(installed(h)||h.rim.length!==1||[h.detailTier,h.coverageTier].some(v=>v!=null&&v!==4)||
      ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited','reviewedShell',
       'surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','mappedEntry',
       'claimed','reserved','reconstruction','booked','residence','anchor'].some(k=>h[k]))return
    const walls=corners.map(([x,z],k)=>{
      const [a,b]=corners[(k+1)%4],l=Math.hypot(a-x,b-z)
      return {x,z,l,c:(a-x)/l,s:(b-z)/l}
    })
    const {x,z,c,s,l:w}=walls[0],d=walls[1].l,door=w*(east?.76:.27)
    function blockedAt(X,Z){
      return walls.some((m,k)=>{
        const u=(X-m.x)*m.c+(Z-m.z)*m.s,v=(X-m.x)*m.s-(Z-m.z)*m.c
        if(u<-.1||u>m.l+.1)return false
        if(k)return Math.abs(v)<.14
        const a=Math.abs(u-door)
        return (a>.78&&Math.abs(v)<.14)||(Math.abs(a-.78)<.09&&v>-.84&&v<2.1)
      })
    }
    function draw(b,kit){
      const {ground,tri,quad,glassSheet}=kit,top=b.eave,cream='#efe5cc',dark='#51463f'
      const siding=east?'#9caa91':'#d9d7ca',trim=east?'#414b42':'#667887'
      const {p,band}=surface(x,z,c,s,kit)
      const grade=(u,v)=>ground(x+c*u+s*v,z+s*u-c*v)
      const landing=grade(door,1)+.52
      // Follow the surveyed perimeter, including its slight skew.
      for(const y of [landing,b.base+3.1,top-.17]){
        const face=corners.map(([X,Z])=>[X,y,Z])
        quad(...face,'#92795e')
        quad(...face.reverse(),'#e6ded0')
      }
      walls.forEach(({x,z,l,c,s},k)=>{
        const {band:B,p:point}=surface(x,z,c,s,kit)
        const low=Math.min(b.base,ground(x,z),ground(x+c*l,z+s*l))-.45
        const count=k%2?5:east?4:3
        function wall(a,end,bottom,head){
          if(end<=a||head<=bottom)return
          const u=(a+end)/2,width=end-a
          B(u,(bottom+head)/2,0,width,head-bottom,.17,siding)
          for(let t=b.base+.25;t<head-.012;t+=.24)
            if(t>bottom+.012)B(u,t,.087,width,.022,.032,east?'#84957d':'#c2c2b9')
        }
        for(let row=0;row<2;row++){
          const bottom=row?b.base+3.1:low,head=row?top:b.base+3.1
          const y=b.base+1.8+row*2.86,sill=y-.74,lintel=y+.74
          const cuts=[]
          if(!row&&!k)cuts.push({a:door-.78,end:door+.78,entry:true})
          for(let q=0;q<count;q++){
            const u=(q+.5)*l/count
            if(!k&&!row&&Math.abs(u-door)<1.42)continue
            cuts.push({a:u-.535,end:u+.535,u})
          }
          let cursor=0
          for(const {a,end,u,entry} of cuts.sort((m,n)=>m.a-n.a)){
            wall(cursor,a,bottom,head)
            cursor=end
            if(entry){
              wall(a,end,landing+2.38,head)
              for(const side of [-1,1])B(door+side*.78,landing+1.19,-.4,.1,2.38,.85,trim)
              B(door,landing-.08,-.36,1.56,.16,.92,dark)
              continue
            }
            wall(a,end,bottom,sill)
            wall(a,end,lintel,head)
            glassSheet(point(a,sill,-.026),point(end,sill,-.026),lintel-sill)
            for(const side of [-1,1]){
              B(u+side*.575,y,.07,.08,1.64,.18,trim)
              B(u,y+side*.78,.07,1.07,.08,.18,trim)
            }
            B(u,y+.13,.005,1.07,.045,.045,cream)
            B(u,y,.005,.035,1.48,.045,cream)
            B(u,y-.82,.18,1.37,.095,.27,cream)
          }
          wall(cursor,l,bottom,head)
        }
        B(l/2,top-.1,.08,l+.18,.2,.22,cream)
        B(l/2,b.base+3.1,.1,l,.12,.08,trim)
        B(0,(top+low)/2,.08,.14,top-low,.14,cream)
      })
      // Hipped roof with ventilated projecting eaves.
      const e=.32,hue=east?'#786e67':'#a6acb1'
      const [A,B,C,D]=corners.map(([X,Z],i)=>[X+(i===0||i===3?-c:c)*e+(i<2?s:-s)*e,top,Z+(i===0||i===3?-s:s)*e+(i<2?-c:c)*e])
      const R=p(w/2,top+w*.22,-w*.48),S=p(w/2,top+w*.22,-d+w*.48)
      tri(A,R,B,hue);quad(B,R,S,C,east?'#918477':'#bdc3c6')
      tri(C,S,D,hue);quad(D,S,R,A,east?'#625e59':'#89959e')
      band(w/2,top-.04,-d/2,w+.5,.13,d+.5,cream)
      band(w/2,top+w*.22,-d/2,.15,.11,d-w*.96,dark)
      band(door,landing+2.45,.59,2.18,.18,1.88,trim)
      band(door,landing-.09,.54,1.8,.18,1.1,dark)
      for(const side of [-1,1]){
        const u=door+side*.78
        band(u,landing+1.19,1,.13,2.38,.13,cream)
        band(u,landing+1,.52,.085,.09,1.08,trim)
        for(let n=0;n<5;n++)band(u,landing+.5,.1+n*.18,.04,1,.04,cream)
      }
      for(let n=0;n<4;n++){
        const v=1.24+n*.31,y=landing-.13*(n+1),bottom=Math.min(grade(door,v)-.18,y-.12)
        band(door,(bottom+y)/2,v,1.66,y-bottom,.32,'#b9b4a9')
        for(const side of [-1,1])band(door+side*.78,y+.45,v,.065,.9,.065,trim)
      }
      for(let n=0;n<6;n++){
        const v=2.62+n*.5
        band(door,grade(door,v)-.025,v,1.42,.085,.485,'#c2bbaa')
      }
      for(const u of [1.1,w-1.1]){
        if(Math.abs(u-door)<1.6)continue
        const y=grade(u,2)
        band(u,y,2,1.65,.12,2.9,'#647347')
        for(let n=0;n<7;n++){
          const a=u+.31*Math.sin(n*2),v=.96+n*.36,f=grade(a,v)
          band(a,f+.28,v,.74,.55,.69,n%2?'#47623b':'#526e43')
          band(a,f+.59,v,.52,.22,.47,'#718448')
          band(a+.11,f+.71,v,.14,.12,.16,'#c47141')
        }
      }
    }
    replaceDefault(cell,h,{id:'berkeley-'+id,height:east?6.35:6.1,draw,blockedAt})
    const tx=x+c*w*.5+s*3.65,tz=z+s*w*.5-c*3.65
    if(![...data.cells.values()].some(v=>v.trees?.some(t=>Math.hypot(tx-t[0],tz-t[1])<4)))
      cell.trees=[...(cell.trees||[]),[tx,tz,'street']]
  })
}
