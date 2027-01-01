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
    function draw(b,{box,tri,quad,ground}){
      const base=b.base,H=b.eave-base,plinth=blue?1.72:1.1,trim='#f1e7d2'
      const p=(a,t,y)=>[c*(a+u)+s*(v+t),base+y,c*(t+v)-s*(a+u)]
      function part(a,t,y,l,w,d,color){
        const [x,Y,z]=p(a,t,y)
        box(x,Y,z,l,d,w,yaw,color)
      }
      const brick=blue?'#a36250':'#82766c'
      function shell(a,l,w,h){
        part(a+l/2,w/2,plinth/2-.48,l,w,plinth+.96,brick)
        part(a+l/2,w/2,(plinth+h)/2,l,w,h-plinth,paint)
        part(a+l/2,w/2,h-.13,l+.38,w+.39,.27,trim)
      }
      shell(.8,end-.8,W,H)
      if(blue){
        shell(end,L-end,tail,H-3)
        part((end+L)/2,tail/2,H-3,L-end+.28,tail+.28,.23,roof)
      }
      part(.4,W/2,plinth/2-.48,.8,W,plinth+.96,brick)
      for(const [lo,hi] of [[0,door-.7],[door+.7,W]])
        part(.4,(lo+hi)/2,(H+plinth)/2,.8,hi-lo,H-plinth,paint)
      part(.4,door,(H+plinth+2.35)/2,.8,1.4,H-plinth-2.35,paint)
      part(.776,door,plinth+1.16,.055,1.38,2.32,blue?'#90203a':'#50382f')
      for(const t of [door-.73,door+.73])part(-.08,t,plinth+1.2,.21,.15,2.4,trim)
      part(-.5,door,plinth+2.49,1.65,2.24,.2,trim)
      for(let y=plinth+.2;y<H-.3;y+=.235){
        part(end/2,-.012,y,end,.028,.025,trim)
        part(end/2,W+.012,y,end,.028,.025,trim)
        if(y>plinth+2.4)part(-.016,W/2,y,.034,W,.027,trim)
      }
      function sash(a,t,y,side=0){
        const pane=(off,w,h,col,Y=y)=>part(a+(side?0:off),t+(side?off:0),Y,side?w:.075,side?.075:w,h,col)
        pane(0,1.46,1.95,trim)
        pane(.055,1.19,1.68,'#394e61')
        pane(.11,1.23,.075,trim,y+.16)
        pane(.115,.055,1.7,trim)
        pane(.114,1.53,.12,trim,y-.94)
      }
      const levels=blue?[plinth+1.5,plinth+4.62]:[plinth+1.48]
      for(const y of levels){
        for(const t of [1.43,W-1.92]){
          const bay=blue&&t>4&&y<4
          if(bay)part(-.36,t,y-.12,.75,2.56,2.92,paint)
          sash(bay?-.84:-.13,t,y)
          if(t<tail-.7&&(!blue||y<4))sash(L+.04,t,y)
        }
        for(let a=2.3;a<end-1;a+=3.38){
          sash(a,-.15,y,1)
          sash(a,W+.05,y,1)
        }
      }
      const A=p(-.34,-.33,H),B=p(L>end?end+.33:L+.33,-.33,H),
            C=p(end+.33,W+.33,H),D=p(-.34,W+.33,H)
      const hip=north?0:3.8,rise=north?5.05:blue?1.82:2.45
      const R=p(hip,W/2,H+rise),S=p(end-hip,W/2,H+rise)
      quad(A,R,S,B,roof)
      quad(D,C,S,R,roof)
      tri(A,D,R,north?paint:roof)
      tri(B,S,C,north?paint:roof)
      if(north){
        sash(-.22,W/2,H+1.42)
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
