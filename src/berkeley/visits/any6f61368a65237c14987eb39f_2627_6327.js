// Dwight Way, south frontage. Footprints © OpenStreetMap contributors (ODbL).
// March 2025 street view and overhead imagery. Rear openings, siding behind
// hedges, side entries and the valley transition are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const east of [false,true]){
    const id=east?819915514:819914945
    const [X,Z]=east?frame.position(37.865181,-122.257070):frame.position(37.86515755,-122.2572149)
    const matches=new Map()
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||h.rim.length!==1)continue
      for(let n=0;n<r.length;n++){
        let a=r[n],b=r[(n+1)%r.length]
        if(a[0]>b[0])[a,b]=[b,a]
        if(Math.abs((a[0]+b[0])/2-X)>1.4||Math.abs((a[1]+b[1])/2-Z)>1.4||
           Math.abs(b[0]-a[0]-(east?10.9:10.1))>1.2||Math.abs(b[1]-a[1]+1.45)>.8)continue
        const w=Math.hypot(b[0]-a[0],b[1]-a[1]),c=(b[0]-a[0])/w,s=(b[1]-a[1])/w
        const uv=(x,z)=>[(x-a[0])*c+(z-a[1])*s,(z-a[1])*c-(x-a[0])*s]
        const pts=r.map(p=>uv(...p)),d=Math.max(...pts.map(p=>p[1]))
        if(Math.abs(d-29.5)<1.4&&pts.every(([u,v])=>u>-.95&&u<w+.95&&v>-.2))
          matches.set(h,{cell,a,w,d,c,s,uv})
      }
    }
    if(matches.size!==1)continue
    const [[h,{cell,a,w,d,c,s,uv}]]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.plan||h.model||
       h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
       h.mappedCanopy||h.mappedPost||h.entryId||h.claimed||h.owner||h.reserved||h.hold||
       h.doors?.length||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const at=(u,v)=>[a[0]+c*u-s*v,a[1]+s*u+c*v]
    const side=east?0:w,sign=east?1:-1,door=side+sign*1.45
    const H=7.55,peak=10.5,yaw=-Math.atan2(s,c)
    function blockedAt(x,z){
      const [u,v]=uv(x,z)
      if(u<-.13||u>w+.13)return false
      if(Math.abs(v+4.55)<.09)return true
      if(Math.abs(v)<.13)return Math.abs(u-door)>.73
      if(v<0||v>d+.13)return false
      return u<.13||u>w-.13||v>d-.13||(v<1.1&&Math.abs(Math.abs(u-door)-.8)<.09)
    }
    function draw(b,{box,quad,tri,ground}){
      const base=b.base,cream='#e3dbc2',wood=east?'#695954':'#514743',dark='#392f2b'
      function part(u,y,v,l,t,k,color,role){
        const [x,z]=at(u,v)
        box(x,base+y,z,l,t,k,yaw,color,role)
      }
      function p(u,y,v){const [x,z]=at(u,v);return [x,base+y,z]}
      const grade=(u,v)=>ground(...at(u,v))-base
      // Raised lower storey, central passage and open entry alcove.
      for(const [lo,hi] of [[0,door-.8],[door+.8,w]])
        part((lo+hi)/2,1.55,.11,hi-lo,4.7,.22,'#c1ab88')
      for(const m of [-1,1])part(door+m*.8,1.88,.57,.22,4.05,1.14,wood)
      part(door,3.26,.1,1.6,1.28,.2,'#c1ab88')
      part(door,2.66,.53,2.05,.21,1.65,cream)
      for(const u of [.11,w-.11]){
        part(u,1.55,d/2,.22,4.7,d,'#b6a080')
        part(u,5.72,d/2,.22,3.66,d,wood)
        for(let n=0;n<8;n++)for(const y of [2.35,5.8]){
          const v=2.1+n*(d-4.2)/7,edge=u===.11?-.04:w+.04
          part(edge,y,v,.12,1.68,1.46,cream,'windowFrame')
          part(edge+(edge<0?-.07:.07),y,v,.05,1.48,1.25,'#445766','pane')
          part(edge+(edge<0?-.11:.11),y+.16,v,.05,.065,1.28,cream)
        }
      }
      part(w/2,1.55,d-.11,w,4.7,.22,'#b6a080')
      for(const v of [0,d]){
        const out=v===0?-1:1
        part(w/2,5.72,v,w,3.66,.22,wood)
        for(let n=0;n<16;n++)part(w/2,4+n*.22,v+out*.125,w,.037,.05,n%2?'#483f39':'#5e5049')
        part(w/2,3.93,v,w+.25,.18,.45,dark)
        for(const u of [w*.25,w*.75]){
          for(const y of [2.25,5.82]){
            if(v===0&&y<3&&Math.abs(u-door)<2)continue
            const count=y>3?3:2
            for(let n=0;n<count;n++){
              const x=u+(n-(count-1)/2)*.99
              part(x,y,v+out*.2,1,1.99,.13,cream,'windowFrame')
              part(x,y,v+out*.28,.84,1.8,.045,n%2?'#455260':'#354653','pane')
              part(x,y+.33,v+out*.31,.87,.076,.055,cream)
            }
            part(u,y-1.02,v+out*.24,count+.25,.11,.35,cream)
          }
        }
      }
      // Long ridge behind two short cross valleys on the eastern frontage.
      const roof='#666666',start=east?3.6:-.37
      for(const m of [-1,1]){
        const x=w/2+m*(w/2+.38)
        const face=[p(x,H,start),p(w/2,peak,start),p(w/2,peak,d+.4),p(x,H,d+.4)]
        quad(...(m<0?face.reverse():face),roof)
        part(x,H,d/2,.17,.21,d+.8,cream)
      }
      part(w/2,peak,(start+d+.4)/2,.2,.14,d+.4-start,'#575453')
      tri(p(0,H,d),p(w,H,d),p(w/2,peak,d),wood)
      const count=east?2:1
      for(let n=0;n<count;n++){
        const l=n*w/count,r=(n+1)*w/count,mid=(l+r)/2
        tri(p(l,H,0),p(mid,peak,0),p(r,H,0),east?wood:cream)
        for(let k=1;k<=6;k++)part(mid,H+.37*k,-.025,(r-l)*(1-.37*k/(peak-H)),.044,.055,east?dark:'#baa98c')
        for(const u of [l,r]){
          const A=p(u,H,-.38),B=p(mid,peak,-.38)
          const trim=[A,p(u,H-.2,-.38),p(mid,peak-.2,-.38),B]
          quad(...(u===l?trim.reverse():trim),cream)
          if(east){
            const face=[A,B,p(w/2,peak,start),p(u===0?-.38:u===w?w+.38:w/2,u===w/2?peak:H,start)]
            if(u===w/2)tri(...(u===l?face.slice(0,3).reverse():face.slice(0,3)),roof)
            else quad(...(u===l?face.reverse():face),roof)
          }
        }
      }
      // Fence returns stop at the shared walk. Leave the gate passable.
      for(let k=0;k<=Math.floor(w/.21);k++){
        const u=k*.21,y=grade(u,-4.55)
        part(u,y+.78,-4.55,.035,1.56,.04,'#363435')
      }
      for(const y of [.2,1.39])part(w/2,grade(w/2,-4.55)+y,-4.55,w,.06,.07,'#363435')
      for(let k=0;k<6;k++){
        const v=-4.1+k*.68
        // Turn toward the open center gate instead of ending at the fence.
        const u=k<3?side-sign*.55:door
        part(u,grade(u,v)+.025,v,1.55,.065,.7,'#aaa191')
        if(k===3)part(side+sign*.15,grade(side,v)+.025,v,2.7,.06,.72,'#aaa191')
      }
      if(!east){
        for(let k=0;k<7;k++){
          const v=-1.25+k*.31
          part(w+1.16,grade(w+1.16,v)+.08*(k+1),v,1.96,.16*(k+1),.32,'#8a7967')
          for(const u of [w+.22,w+2.1]){
            part(u,grade(u,v)+.16*k+.54,v,.055,1.08,.055,dark)
            part(u,grade(u,v)+.16*k+1.06,v,.085,.1,.34,dark)
          }
        }
      }
      // Staggered hedge tufts over narrow planting beds.
      const len=w-2.65,center=side+sign*(2.65+len/2)
      part(center,grade(center,-3.2)+.04,-3.2,len,.1,2.2,east?'#544636':'#747646')
      for(let k=0;k<15;k++){
        const u=side+sign*(2.85+(len-.4)*k/14),v=-3.2+.42*Math.sin(5*k)
        const y=grade(u,v),top=(east?2.85:2.08)+.32*Math.sin(k*1.8)
        part(u,y+.68,v,.09,1.4,.09,'#64513f')
        for(let m=0;m<7;m++){
          const t=m*2*Math.PI/7,f=q=>p(u+.76*Math.cos(q),y+top*.55,v+.73*Math.sin(q))
          const A=f(t),B=f(t+2*Math.PI/7)
          tri(A,p(u+.13,y+top,v),B,['#596430','#455832','#69773b'][(k+m)%3])
          tri(B,p(u,y+.18,v),A,'#39482c')
        }
      }
    }
    replaceDefault(cell,h,{id:'dwight/'+id,height:peak,draw,blockedAt})
  }
}
