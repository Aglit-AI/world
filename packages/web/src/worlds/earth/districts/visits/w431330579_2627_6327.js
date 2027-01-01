// OSM contributors (ODbL), durantBuildings. Esri World Imagery 37.86831,-122.260565.
// Google Street View March 2025, 2430 and 2436 Bancroft. Heights, reveals,
// service equipment, grade, side glazing and rear step estimated from photos.
import {replaceDefault,installed} from '../outline.js'

const fronts=[
  [431330579,14393,-16385,14765,-13473,12.65],
  [431330568,14141,-18357,14339,-16765,8.55]
]
function eligible(h){
  return !installed(h)&&h.unknown&&!h.levels&&!h.hidden&&!h.lift&&!h.tiered&&
    !h.owner&&!h.reserved&&!h.claimed&&!h.entry&&!h.entryId&&!h.arrivalDoor&&
    !h.doors?.length&&!h.plan&&!h.part&&!h.planOnly&&!h.model&&!h.draw&&
    !h.profile&&!h.edited&&!h.reviewedShell&&!h.surveyHeight&&!h.colonnade&&
    !h.mappedCanopy&&!h.mappedPost&&!h.reconstruction&&!h.roofHeight&&
    (!h.shape||h.shape==='flat')&&h.rim?.length===1&&
    [h.coverageTier,h.detailTier].every(t=>t==null||t===4)
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,height] of fronts){
    const [x,z]=point(a,b),[u,v]=point(c,d)
    const L=Math.hypot(u-x,v-z),C=(u-x)/L,S=(v-z)/L
    const found=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.id!=null&&String(h.id)!==String(way))continue
      const edge=h.rim?.[0]?.findIndex(([p,q],k,r)=>{
        const [m,n]=r[(k+1)%r.length]
        return Math.hypot(p-x,q-z)<.65&&Math.hypot(m-u,n-v)<.65
      })
      if(edge>=0)found.push({h,cell,edge})
    }
    if(found.length!==1||!eligible(found[0].h))continue
    const {h,cell,edge}=found[0],ring=h.rim[0],east=way===431330579
    const recesses=east?[[.20,.28],[.46,.54],[.70,.78]]:[[.46,.56],[.72,.83]]
    function blockedAt(X,Z){
      const t=((X-x)*C+(Z-z)*S)/L,r=(Z-z)*C-(X-x)*S
      if(r<.87&&recesses.some(([l,m])=>t>l&&t<m))return false
      let hit=false
      for(let k=0,j=ring.length-1;k<ring.length;j=k++){
        const [a,b]=ring[k],[c,d]=ring[j]
        if((b>Z)!==(d>Z)&&X<a+(c-a)*(Z-b)/(d-b))hit=!hit
      }
      return hit
    }
    const host=replaceDefault(cell,h,{id:'bancroft-west/'+way,height,blockedAt,draw})
    host.pitched=false
    host.levels=east?3:2
    function draw(b, {box,tri,quad,ground,T}){
      const ring=b.rim[0],Y=b.base??ground(x,z)
      const H=(b.eave??(Y+height))-Y,angle=-Math.atan2(S,C)
      const coat=east?'#ded6ca':'#e5bf86',trim=east?'#665853':'#f3dfba'
      const dark='#302d31',glass='#394957',cap=east?'#bfb6a9':'#f2eee4'
      function part(t,r,y,w,depth,height,color,role){
        box(x+C*t-S*r,Y+y,z+S*t+C*r,w,height,depth,angle,color,role)
      }
      const pt=(t,r,y)=>[x+C*t-S*r,Y+y,z+S*t+C*r]
      // March 2025: paved frontage, one clipped shrub at the meter strip.
      // Estimate slab joints and bed depth. Leave the existing public walk intact.
      function paving(t,r,w,d,h,color){
        const X=x+C*t-S*r,Z=z+S*t+C*r
        box(X,ground(X,Z)+h-.055,Z,w,.11,d,angle,color)
      }
      const slabs=Math.round(L/1.28)
      for(let n=0;n<slabs;n++)
        paving((n+.5)*L/slabs,-.39,L/slabs-.014,.78,.045,n%3?'#99958f':'#a39e95')
      if(east){
        // Short iron return along the alley, leaving its middle open.
        for(const t of [-.95,0])part(t,.62,.78,.065,.065,1.56,dark)
        for(const y of [.16,1.46])part(-.475,.62,y,.95,.045,.055,dark)
        for(let i=1;i<8;i++)part(-.95+i*.119,.62,.81,.022,.025,1.3,trim)
        const t=L*.637,r=-3.05
        paving(t,r,1.21,.86,.072,'#756654')
        paving(t,r,1.11,.76,.081,'#493c30')
        const base=ground(x+C*t-S*r,z+S*t+C*r)-Y+.08
        const shades=['#425827','#607632','#384c21','#52682c','#70823c']
        for(let k=0;k<64;k++){
          const a=k*2.39996,f=Math.sqrt((k+.5)/64)
          const u=t+.52*f*Math.cos(a),v=r+.37*f*Math.sin(a)
          const y=base+.32+.58*Math.sqrt(1-f*f)+.044*Math.sin(13*k)
          const tip=pt(u,v,y),foot=pt(t+(u-t)*.79,r+(v-r)*.79,base)
          for(let j=0;j<5;j++){
            const leaf=q=>pt(u+.112*Math.cos(q),v+.098*Math.sin(q),y-.16)
            const p=leaf(a+j*1.25664),q=leaf(a+(j+1)*1.25664)
            quad(tip,p,foot,q,shades[(k+j)%5],true)
          }
        }
      }
      // Follow the surveyed returns around the rear annex. The taller
      // office volume stops short of the lower white service roof.
      const low=east?4.05:H-.18
      for(let k=0;k<ring.length;k++){
        if(k===edge)continue
        const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length]
        const bottom=Math.min(ground(a,b),ground(c,d),Y)-.28
        box((a+c)/2,(Y+low+bottom)/2,(b+d)/2,Math.hypot(c-a,d-b),Y+low-bottom,.14,-Math.atan2(d-b,c-a),coat)
      }
      const contour=ring.map(([a,b])=>new T.Vector2(a,b))
      const roof=ring.map(([a,b])=>[a,Y+low,b])
      for(const [a,b,c] of T.ShapeUtils.triangulateShape(contour,[]))tri(roof[c],roof[b],roof[a],east?'#d8d4cc':cap,true)
      if(east){
        part(L/2,15.55,(H+low)/2-.1,L-.12,31.1,H-low-.2,coat)
        part(L/2,15.55,H-.18,L,31.1,.14,cap)
        for(const t of [.07,L-.07])part(t,15.55,H-.04,.14,31.1,.27,trim)
        part(L/2,31,H-.04,L,.19,.27,trim)
        for(const t of [.27,.84]){
          part(t*L,35.6,low+.18,3.45,3.57,.36,'#998e84')
          part(t*L,35.6,low+.41,3.17,3.28,.15,'#c7bfb1')
        }
        for(const y of [6.04,9.46])for(const r of [2,5,8]){
          part(.02,r,y,.15,2.94,1.58,glass,'pane')
          for(let i=-1;i<=1;i++)part(-.08,r+i*.95,y,.065,.075,1.62,dark)
        }
        for(let k=0;k<4;k++)part(3.7,14+k*1.34,H+.35,1.2,1.17,.9,'#77746e')
      }
      for(const [t,r] of east?[[.32,15],[.32,22],[.69,8],[.69,22]]:[[.55,9],[.55,25]]){
        part(t*L,r,H+.025,1.55,2.8,.32,'#e8e5dc')
        part(t*L,r,H+.20,1.21,2.44,.06,'#687179')
      }
      function panes(start,end,r,bottom,top,n,color=glass){
        const w=(end-start)/n,y=(bottom+top)/2
        part((start+end)/2,r,y,end-start,.085,top-bottom,color,'pane')
        for(let k=0;k<=n;k++)part(start+w*k,r-.065,y,.065,.09,top-bottom,dark)
        for(const y of [top,bottom])part((start+end)/2,r-.065,y,end-start,.09,.085,dark)
      }
      const sill=east?3.42:4.03
      // No backing wall across the recessed shop doors.
      let left=0
      for(const [l,m] of [...recesses,[1,1]]){
        const width=(l-left)*L,mid=(left+l)*L/2
        const boarded=!east&&left===0
        part(mid,.07,.06,width,.2,.52,boarded?'#916244':trim)
        panes(left*L,l*L,.075,.31,2.88,Math.ceil(width/1.32),boarded?'#b0926f':'#344248')
        panes(left*L,l*L,.065,2.88,sill,Math.ceil(width/(east?1.32:.41)),'#474846')
        if(boarded)part(mid,-.025,2.62,width,.05,.45,'#aa7046')
        if(m===1)break
        const w=(m-l)*L,t=(m+l)*L/2
        for(const side of [l,m])part(side*L,.49,sill/2,.12,.98,sill,trim)
        part(t,.46,.015,w,.98,.05,'#847b71')
        part(t,.46,2.91,w,.98,.12,dark)
        panes(l*L,m*L,.95,.04,2.86,2,'#252e34')
        panes(l*L,m*L,.06,2.95,sill,2)
        part(t+.14,.855,1.11,.045,.06,.54,'#c5ad83')
        left=m
      }
      if(east){
        const divisions=[0,.185,.315,.445,.545,.66,.805,1]
        for(const f of divisions){
          const w=(f===0||f===1) ? .38 : .53
          part(f*L,-.12,(H+sill)/2,w,.34,H-sill,trim)
          if(f!==.445&&f!==.545)part(f*L,-.13,1.61,w+.08,.56,3.62,'#534e4e')
        }
        for(const y of [6.04,9.46])for(let k=0;k<7;k++){
          const l=divisions[k]*L+.23,r=divisions[k+1]*L-.23
          panes(l,r,-.085,y-.83,y+.83,4,k%2?'#354556':'#41526a')
        }
        part(L/2,-.115,3.78,L,.32,.77,coat)
        part(L/2,-.12,H-.67,L,.34,1.34,trim)
        for(const start of [0,.805*L])for(const y of [.25,5.19,8.61]){
          const h=y<1?3.12:1.68
          for(const sign of [-1,1]){
            const t=start+.095*L,end=t+sign*(h<2 ? .95 : 1.85)
            quad(pt(t+.14,-.23,y+h),pt(end+.14,-.23,y),pt(end-.14,-.23,y),pt(t-.14,-.23,y+h),'#bdbcb1')
          }
        }
      }else{
        part(L/2,.10,(H+sill)/2,L,.26,H-sill,coat)
        for(const f of [0,.46,.56,1])part(f*L,-.05,1.94,.32,.26,4.4,coat)
        for(const f of [.23,.78]){
          const t=f*L,w=L*.325
          panes(t-w/2,t+w/2,-.13,5.32,7.15,3,'#827e76')
          for(const y of [5.25,6.79,7.22])part(t,-.21,y,w+.34,.19,.13,trim)
          for(const a of [-.5,-.33,.33,.5])part(t+w*a,-.21,6.22,.12,.18,2,trim)
          part(t,-.16,4.59,w+.38,.20,.67,trim)
          part(t,-.29,4.59,w+.22,.09,.52,'#393234')
          part(t,-.17,7.68,w*.75,.19,.22,trim)
        }
        for(let k=0;k<36;k++)part(k*L/35,-.08,3.46,.042,.1,1.15,trim)
        part(L/2,-.09,2.88,L,.15,.09,trim)
        // The two transoms have clipped corners and a stepped stucco surround.
        for(const t of [.04,.42,.59,.96]){
          const side=t===.04||t===.59?1:-1
          for(let i=0;i<6;i++){
            const w=.09+.32*(1-Math.cos((i+1)*Math.PI/12))
            part(t*L+side*w/2,-.145,3.49+i*.097,w,.14,.1,trim)
          }
        }
        part(.51*L,-.15,4.59,.8,.22,.62,trim)
        part(.51*L,-.28,4.59,.56,.08,.39,'#745b49')
        part(.51*L,-.09,6.87,.53,.19,1.08,'#755e48')
        for(let i=-2;i<=2;i++)part(.51*L+i*.115,-.21,6.87,.035,.08,1.08,trim)
        for(let i=-3;i<=3;i++)part(.51*L,-.21,6.87+i*.14,.53,.08,.034,trim)
        part(L/2,-.12,5.08,L,.26,.13,trim)
        part(L/2,-.17,8.05,L,.42,.21,trim)
        for(let row=0;row<3;row++)part(L/2,-.46+row*.18,8.21+row*.13,L+.12,.25,.16,['#714434','#844d37','#683b31'][row])
        for(let k=0;k<12;k++)part((k+.5)*L/12,-.145,7.92,.15,.25,.34,trim)
      }
    }
  }
}
