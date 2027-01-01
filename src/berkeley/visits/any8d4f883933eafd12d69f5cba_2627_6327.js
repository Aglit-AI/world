// Dana Street. OSM ways © contributors, ODbL. Google aerial and May 2025
// street imagery at 37.86094,-122.25992. Rear openings, heights, planting
// and the shaded southern porch are inferred. Retain existing street trees.
import {installed,replaceDefault} from '../outline.js'

const homes=[
  [819915026,-11.6,-5.5,12.5,6.3,'#a3573e','#494451'],
  [819915492,-6.6,7.6,18.6,8.2,'#91b5cc','#53596b'],
  [819915039,-4.7,24.1,17.3,5.1,'#9a998e','#976d55']
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const X=(2627.82976-frame.ox)*frame.span,Z=(6327.798659-frame.oz)*frame.span
  const entries=[]
  for(const cell of data.cells.values())for(const h of cell.houses)entries.push({cell,h})
  for(const [id,dx,dz,length,height,paint,roof] of homes){
    const hits=entries.filter(({h})=>h.rim?.length===1&&Math.hypot(h.x-X-dx,h.z-Z-dz)<2.2)
    if(hits.length!==1)continue
    const {cell,h}=hits[0]
    if(installed(h)||h.hidden||h.part||h.planOnly||h.claimed||h.owner||h.reserved||
       h.plan||h.entry||h.arrivalDoor||h.doors?.length||h.mappedEntry||h.styleInfo?.spec||
       h.fittings?.length||h.lift||h.tiered||h.model||h.profile||h.draw||h.edited||
       h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||![4,null,undefined].includes(h.detailTier)||![4,null,undefined].includes(h.coverageTier))continue
    const ring=h.rim[0],north=id===819915026,blue=id===819915492
    const yaw=blue?.139:.147,c=Math.cos(yaw),s=Math.sin(yaw)
    const U=(x,z)=>c*x-s*z,V=(x,z)=>s*x+c*z
    const us=ring.map(p=>U(...p)),vs=ring.map(p=>V(...p))
    const u=Math.min(...us),v=Math.min(...vs),L=Math.max(...us)-u,W=Math.max(...vs)-v
    if(Math.abs(L-length)>1.6||Math.abs(W-8.8)>1.3)continue
    const door=W*(blue?.39:.46),end=blue?L-5.1:L
    const tail=blue?W-2.2:W
    function blockedAt(x,z){
      const a=U(x,z)-u,b=V(x,z)-v
      if(a<0||a>L||b<0||b>W||(a>end&&b>tail))return false
      return a>.78||Math.abs(b-door)>.68
    }
    function draw(b,{box,tri,quad,ground,glassSheet}){
      const base=b.base,H=b.eave-base,plinth=blue?1.72:1.1,trim='#f1e7d2'
      const p=(a,t,y)=>[c*(a+u)+s*(v+t),base+y,c*(t+v)-s*(a+u)]
      function part(a,t,y,l,w,d,color){
        const [x,Y,z]=p(a,t,y)
        box(x,Y,z,l,d,w,yaw,color)
      }
      const brick=blue?'#a36250':'#82766c'
      // Inside and outside faces terminate at the same jambs.
      function wall(side,line,start,stop,low,high,openings){
        const point=(t,y)=>side?p(t,line,y):p(line,t,y)
        function slab(a,b,y,z,color=paint,d=.19){
          if(b-a<.001||z-y<.001)return
          const t=(a+b)/2
          part(side?t:line,side?line:t,(y+z)/2,side?b-a:d,side?d:b-a,z-y,color)
        }
        let cursor=start
        for(const [t,w,sill,head,skip] of openings){
          const l=t-w/2,r=t+w/2
          slab(cursor,l,low,high)
          slab(l,r,low,sill)
          slab(l,r,head,high)
          cursor=r
          if(skip)continue
          glassSheet(point(l,sill),point(r,sill),head-sill)
          for(const j of [l,r])slab(j-.065,j+.065,sill,head,trim,.26)
          for(const y of [sill,head])slab(l-.12,r+.12,y-.07,y+.07,trim,.32)
          slab(l,r,sill+.91,sill+.97,trim,.09)
          slab(t-.023,t+.023,sill,head,trim,.075)
        }
        slab(cursor,stop,low,high)
      }
      const floor=(a,l,w,y)=>part(a+l/2,w/2,y-.08,l,w,.16,'#b89c80')
      floor(0,end,W,plinth)
      floor(0,end,W,H)
      part(end/2,W/2,H-.08,end+.49,W+.49,.18,trim)
      for(const t of [.08,W-.08])part(end/2,t,(plinth-1)/2,end,.19,plinth+1,brick)
      for(const a of [.08,end-.08])part(a,W/2,(plinth-1)/2,.19,W,plinth+1,brick)
      const upper=plinth+3.07,bay=W-2.04
      const win=(t,y,w=1.28)=>[t,w,y+.66,y+2.39]
      for(const y of blue?[plinth,upper]:[plinth]){
        const top=blue&&y===plinth?upper:H
        const front=[win(1.32,y)]
        if(y===plinth)front.push([door,1.4,y,y+2.35,true])
        if(blue&&y===plinth){
          front.push([bay,2.6,y,y+2.84,true])
          wall(false,-.78,bay-1.3,bay+1.3,y,y+2.84,[win(bay,y,1.6)])
          for(const t of [bay-1.3,bay+1.3])wall(true,t,-.78,.09,y,y+2.84,[win(-.36,y,.53)])
          for(const h of [y,y+2.84])part(-.4,bay,h,.99,2.86,.16,trim)
        }else front.push(win(bay,y))
        wall(false,.08,0,W,y,top,front)
        const side=[]
        for(let a=2.1;a<end-1;a+=3.38)side.push(win(a,y))
        for(const t of [.08,W-.08])wall(true,t,0,end,y,top,side)
        if(blue&&y===plinth){
          floor(end,L-end,tail,y)
          floor(end,L-end,tail,upper)
          for(const t of [.08,tail-.08]){
            wall(true,t,end,L,y,upper,[win(end+2.6,y)])
            part((end+L)/2,t,(y-1)/2,L-end,.18,y+1,brick)
          }
          wall(false,end,tail,W,y,upper,[])
          wall(false,L-.08,0,tail,y,upper,[win(1.65,y),win(tail-1.6,y)])
          part(L-.08,tail/2,(y-1)/2,.18,tail,y+1,brick)
          part((end+L)/2,tail/2,upper,L-end+.24,tail+.24,.17,roof)
        }else wall(false,end-.08,0,W,y,top,[win(1.8,y),win(W-1.8,y)])
      }
      if(blue)floor(0,end,W,upper)
      for(const t of [door-.73,door+.73])part(.37,t,plinth+1.19,.88,.14,2.38,trim)
      part(.38,door,plinth+2.36,.88,1.5,.14,trim)
      part(.776,door,plinth+1.16,.055,1.38,2.32,blue?'#90203a':'#50382f')
      part(-.5,door,plinth+2.49,1.65,2.24,.2,trim)
      for(let y=plinth+.2;y<H-.3;y+=.235){
        const r=y-(blue&&y>=upper?upper:plinth)
        if(r>.59&&r<2.47)continue
        for(const t of [-.023,W+.023])part(end/2,t,y,end,.025,.024,trim)
        if(r>2.5&&(!blue||y>upper))part(-.025,W/2,y,.026,W,.026,trim)
      }
      const A=p(-.34,-.33,H),B=p(L>end?end+.33:L+.33,-.33,H),
            C=p(end+.33,W+.33,H),D=p(-.34,W+.33,H)
      const hip=north?0:3.8,rise=north?5.05:blue?1.82:2.45
      const R=p(hip,W/2,H+rise),S=p(end-hip,W/2,H+rise)
      quad(A,R,S,B,roof)
      quad(D,C,S,R,roof)
      if(!north)tri(A,D,R,roof)
      tri(B,S,C,north?paint:roof)
      if(north){
        const mid=W/2,q=(t,y)=>p(0,t,H+y)
        wall(false,0,mid-1.45,mid+1.45,H,H+3.16,[win(mid,H,1.06)])
        tri(A,q(mid-1.45,0),q(mid-1.45,3.16),paint)
        tri(D,q(mid+1.45,3.16),q(mid+1.45,0),paint)
        tri(q(mid-1.45,3.16),q(mid+1.45,3.16),R,paint)
        for(let k=0;k<24;k++)for(const sign of [-1,1])
          part(-.23,W/2+sign*(W/2+.28)*(1-k/24),H+rise*k/24,.26,.29,.3,trim)
      }
      const [gx,,gz]=p(-3.2,door,0),low=ground(gx,gz)-base
      const count=Math.max(3,Math.ceil((plinth-low)/.18)),run=count*.31
      for(let k=0;k<count;k++){
        const y=plinth-(plinth-low)*k/count,a=-.155-.31*k
        part(a,door,(y+low)/2-.13,.32,2.05,y-low+.26,brick)
        part(a,door,y,.34,2.09,.047,'#ccb69e')
        for(const t of [door-1,door+1]){
          part(a,t,y+.88,.34,.064,.078,'#554940')
          if(k%2===0)part(a,t,y+.43,.05,.05,.9,'#554940')
        }
      }
      // Short stepped flagstone approach and mixed low planting inside the lot.
      for(let a=run+.25;a<5.15;a+=.5){
        const [x,,z]=p(-a,door,0)
        part(-a,door,ground(x,z)-base-.045,.49,1.68,.14,'#baa992')
      }
      for(const t of [1.02,W-1.18])for(let k=0;k<7;k++){
        const a=-1.2-k*.54,[x,,z]=p(a,t,0),y=ground(x,z)-base
        part(a,t,y-.05,.57,1.74,.2,'#715340')
        for(let m=0;m<3;m++){
          const r=.24+.12*Math.cos(k*4+m)
          part(a,t+.48*(m-1),y+r,.48,.5,2*r,['#586739','#73884a','#485d36'][m])
        }
      }
    }
    replaceDefault(cell,h,{id:'dana-'+id,height,draw,blockedAt})
  }
}
