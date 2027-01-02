// EFTO-4253. OSM contributors, durantBuildings.js (ODbL). Esri World Imagery,
// Weitz StandardBerkeley_Ext_016 and hubbancroft.com/gallery (DJI_0471).
// Court depths, hidden elevations, sill heights and Hub height are estimates.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const metal='#362f30', glass='#51727d', ledge='#efe1c3', brick='#bd9581'
const stock=h=>!preserved(h)&&!h.authored&&!h.draw&&!h.model&&!h.campusArt&&
  !h.profile&&!h.part&&!h.plan&&!h.planOnly&&!h.lift&&!h.tiered&&!h.edited&&
  !h.hidden&&!h.reserved&&!h.claimed&&!h.owner&&!h.anchor&&!h.entryId&&!h.entry&&
  !h.doors?.length&&!h.arrivalDoor&&!h.mappedEntry&&!h.fittings?.length&&
  !h.reviewedShell&&!h.surveyHeight&&!h.colonnade&&!h.mappedPost&&!h.mappedCanopy&&
  !h.styleInfo?.spec&&[h.detailTier,h.coverageTier].every(t=>t==null||t===4)

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const way of [431330069,1278116898]){
    const found=[],hub=way===1278116898
    // OpenFreeMap 14/2627/6327 merges ways by height and omits their IDs.
    // Require a complete ring match, including the Standard's courtyard.
    const grid=hub?[[3818,1414],[3884,1404],[3897,1487],[3831,1497]]:
      [[3682,1475],[3730,1468],[3724,1433],[3736,1431],[3736,1428],[3763,1423],
       [3769,1463],[3781,1461],[3775,1421],[3818,1414],[3831,1497],[3689,1520]]
    const tile=grid.map(([u,v])=>[(i-frame.ox+u/4096)*frame.span,(j-frame.oz+v/4096)*frame.span])
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const r=h.rim[0]
      const mapped=r.length===grid.length&&tile.every(([u,v])=>
        r.some(([a,b])=>Math.hypot(u-a,v-b)<.12))
      if(mapped||String(h.id)===String(way)&&r.length===(hub?6:20))found.push([cell,h,mapped])
    }
    if(found.length!==1)continue
    const [cell,h,mapped]=found[0]
    if(!stock(h))continue
    const H=hub?27.6:29.26
    const point=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
    const origin=hub?point(18641,16486):point(17524,8988)
    const end=hub?point(19077,20021):point(18641,16486)
    if(!mapped&&![origin,end].every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<.5)))continue
    const [x,z]=origin,W=Math.hypot(end[0]-x,end[1]-z)
    const c=(end[0]-x)/W,s=(end[1]-z)/W,D=hub?39.4:38
    const p=(a,b)=>[x+c*a-s*b,z+s*a+c*b]
    // Clockwise exterior. The podium follows the survey. Cut back upper
    // floors around the Bancroft light court and the Bowditch entry terrace.
    const upper=hub?[[0,0],[W,0],[W,17],[W-6,17],[W-6,23],[W,23],[W,D],[0,D]]:
      [[0,19],[24,19],[24,2],[30,2],[30,0],[41,0],[41,18],[W-19,18],[W-19,0],[W,0],[W,D],[0,D]]
    const crown=hub?[[2,2],[W-3,2],[W-3,16],[W-8,16],[W-8,D-3],[2,D-3]]:upper
    const edges=ring=>ring.map(([a,b],k)=>{
      const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-a,v-b)
      return {a,b,L,C:(u-a)/L,S:(v-b)/L,k}
    })
    const ground=edges(h.rim[0])
    for(const e of ground){
      const {a,b,C,S,L}=e
      const east=C*s*-1+S*c,front=C*c+S*s
      e.shop=front>.9||(hub&&east>.9)
      if(hub&&east>.9&&L>30)e.door=20
      if(!hub&&front>.9){
        const t=((W-19+41)/2-(a-x)*c-(b-z)*s)/front
        if(t>0&&t<L&&L>4.6)e.door=Math.max(2.3,Math.min(L-2.3,t))
      }
    }
    if(ground.filter(e=>e.door>2&&e.door<e.L-2).length!==1)continue
    function blockedAt(X,Z){
      return ground.some(({a,b,C,S,L,door})=>{
        const t=(X-a)*C+(Z-b)*S,d=(X-a)*S-(Z-b)*C
        if(t<-.09||t>L+.09)return false
        const r=Math.abs(t-door)
        if(r<2)return d>=-1.6&&d<.1&&(r>1.85||d< -1.37&&r>1.13)
        return Math.abs(d)<.16
      })
    }
    function draw(b,{box,tri,T}){
      const base=b.base,step=(H-4.6)/7
      function slab(r,y,col){
        const poly=r.map(([u,v])=>new T.Vector2(u,v))
        const at=n=>[poly[n].x,base+y,poly[n].y]
        for(const [a,b,c] of T.ShapeUtils.triangulateShape(poly,[])){
          tri(at(a),at(c),at(b),col)
          tri(at(a),at(b),at(c),col)
        }
      }
      function facade({a,b,C,S,L}){
        return (t,d,y,w,depth,height,color)=>{
          if(w>0)box(a+C*t+S*d,base+y,b+S*t-C*d,w,height,depth,-Math.atan2(S,C),color)
        }
      }
      slab(h.rim[0],4.6,'#99928b')
      for(const e of ground){
        const B=facade(e),{L,door,shop}=e,stone=hub?'#e2d4bf':'#695956'
        const parts=door?[[0,door-2],[door+2,L]]:[[0,L]]
        for(const [lo,hi] of parts){
          const n=shop?Math.max(1,Math.round((hi-lo)/4)):1,w=(hi-lo)/n
          for(let q=0;q<n;q++){
            const m=lo+(q+.5)*w
            B(m,-.14,2.3,w,.26,4.6,stone)
            if(!shop||w<1.4)continue
            B(m,.02,2,w-.5,.1,3.5,metal)
            B(m,.09,2,w-.72,.06,3.27,glass)
            B(m,.14,2,.08,.09,3.37,metal)
            B(m,.14,3,w-.56,.09,.1,metal)
            if(hub){
              // Deep stone piers frame the darker storefront and transom.
              B(lo+q*w+.12,.18,2.26,.24,.44,4.52,'#d5c5ab')
              B(m,.17,.24,w-.38,.34,.28,'#574e48')
              B(m,.14,4.23,w,.38,.48,'#897765')
            }
          }
        }
        if(door){
          for(const sign of [-1,1]){
            B(door+sign*1.93,-.75,1.9,.14,1.5,3.8,stone)
            B(door+sign*1.56,-1.45,1.9,.88,.12,3.8,glass)
          }
          B(door,-.75,4.2,4,1.5,.8,stone)
          B(door,-1.45,3.4,2.25,.14,.8,glass)
          B(door,.88,3.72,5,2,.18,metal)
          if(hub){
            B(door,.92,3.88,5.2,2.16,.26,'#39383a')
            for(const side of [-1,1]){
              B(door+side*2.12,.15,1.83,.28,.44,3.66,'#4d4137')
              B(door+side*1.19,-1.36,1.5,.09,.1,3,metal)
              for(let j=0;j<7;j++)
                B(door+side*1.83,-.11-j*.19,1.8,.09,.11,3.6,'#a36945')
              B(door+side*1.58,-1.35,2.42,.84,.09,.08,metal)
              B(door+side*1.53,.72,3.59,.16,1.2,.06,'#ffdda1')
            }
          }
        }
      }
      // The gallery shows a paved frontage, with plantings above the
      // Hub entry and inside the Standard court. Street trees across
      // Bancroft belong to campus. Keep all beds off the sidewalk.
      const terrace=(u,v,y,width,depth,height,color)=>{
        const [X,Z]=p(u,v)
        box(X,base+y,Z,width,height,depth,-Math.atan2(s,c),color)
      }
      const bed=(u,v,count,alongZ)=>{
        const put=(t,y,w,d,r,color)=>terrace(u+(alongZ?0:t),v+(alongZ?t:0),
          y,alongZ?d:w,alongZ?w:d,r,color)
        put(0,4.85,count*.58+.22,.85,.5,'#86786a')
        put(0,5.11,count*.58,.72,.05,'#503c2b')
        for(let n=0;n<count;n++){
          const t=(n-(count-1)/2)*.58
          put(t,5.28,.62,.62,.36,n%3?'#4a6337':'#536d41')
          put(t+.04,5.51,.46,.48,.14+.08*(n%3),'#778951')
          for(let leaf=0;leaf<3;leaf++){
            const h=.17+.095*((n*7+leaf)%4)
            put(t+(leaf-1)*.16,5.56+h/2,.15,.25,h,leaf===1?'#48623b':'#698446')
          }
        }
      }
      if(hub){
        bed(W-1.1,20,8,true)
        terrace(W-2.8,20,4.63,2.3,5.8,.05,'#ae9781')
        for(let k=0;k<=8;k++)terrace(W-.22,17+k*.75,5.15,.055,.055,1.1,metal)
        terrace(W-.22,20,5.7,.065,6,.065,metal)
      }else{
        const center=(41+W-19)/2
        terrace(center,10,4.64,2.15,15,.08,'#bdab96')
        for(const side of [-1,1])bed(center+side*1.92,15.4,6,true)
      }
      function tier(points,first,last){
        const ring=points.map(v=>p(...v)),top=4.6+last*step
        slab(ring,top,'#e4dfd4')
        for(const e of edges(ring)){
          const B=facade(e),{L,k}=e
          const recess=hub?k===3:k===6
          const n=Math.max(1,Math.round(L/(hub?3.25:3.85))),w=L/n
          const wall=hub?(recess||first===6||k===2||k===4?'#813f33':'#bda789'):'#e5bd97'
          const low=4.6+first*step
          B(L/2,-.14,(low+top)/2,L,.28,top-low,wall)
          B(L/2,0,top+.07,L+.28,hub?.85:.55,.26,hub?metal:ledge)
          const shoulder=4.6+4*step
          if(!hub){
            // Weitz: two dark podium floors, three apricot storeys
            // and a pale upper pair plus the cornice storey.
            B(L/2,.02,4.6+step/2,L,.1,step,'#685854')
            B(L/2,.08,4.6+step,L,.52,.24,'#897165')
            B(L/2,.02,shoulder+1.5*step,L,.1,3*step,'#efdbc6')
            B(L/2,.1,shoulder,L,.5,.24,ledge)
          }
          for(let q=0;q<n;q++){
            const m=(q+.5)*w,outer=q===0||q===n-1
            if(w<1.35)continue
            const arch=!hub&&outer&&n>=3
            const proj=hub&&first===0&&!recess&&q%3!==1
            const d=proj?.53:arch?.26:hub?.04:.1
            if(arch)B(m,d/2,low+step/2,w-.12,d,step,'#685854')
            const start=arch?low+step:low
            if(proj||arch)B(m,d/2,(start+top)/2,w-.12,d,top-start,proj?(k===1||k===5?'#e2d3bb':brick):'#ba8462')
            for(let f=first;f<last;f++){
              const tall=arch&&f>0,high=tall&&(f===3||f===6)
              const width=w*(tall?.7:hub?(recess?.44:.52):.46)
              const y=4.6+f*step
              const bottom=y+(tall?.08:.64),height=tall?step-(high?width/2+.28:.14):step-.99
              if(!hub&&!tall&&f>0&&f<4&&k===8){
                B(m,d+.29,bottom-.07,width+.36,.66,.14,ledge)
                B(m,d+.56,bottom+.86,width+.24,.05,.06,metal)
                for(let rail=-3;rail<=3;rail++)
                  B(m+rail*width/6,d+.56,bottom+.42,.035,.04,.84,metal)
              }
              B(m,d+.035,bottom+height/2,width+.14,.11,height+.12,metal)
              B(m,d+.1,bottom+height/2,width,.06,height,tall?'#739896':glass)
              if(!tall){
                B(m,d+.17,bottom-.065,width+.22,.32,.13,hub?metal:'#b18d6a')
                if(hub&&proj){
                  for(const side of [-1,1])
                    B(m+side*(width/2+.15),d+.06,bottom+height/2,.14,.18,height+.16,'#c2ac8f')
                }
              }
              B(m,d+.15,bottom+height/2,.075,.07,height,metal)
              B(m,d+.15,bottom+height*.7,width,.07,.075,metal)
              if(high){
                const arc=(angle,r)=>[e.a+e.C*(m+r*Math.cos(angle))+e.S*(d+.11),
                  base+bottom+height+r*Math.sin(angle),e.b+e.S*(m+r*Math.cos(angle))-e.C*(d+.11)]
                for(let l=0;l<12;l++){
                  const A=arc(l*Math.PI/12,width/2),F=arc((l+1)*Math.PI/12,width/2)
                  tri(arc(0,0),F,A,glass)
                }
              }
            }
          }
        }
      }
      tier(upper,0,hub?6:7)
      if(hub){
        tier(crown,6,7)
        for(let i=0;i<12;i++){
          const [u,v]=p(5,5+i*2.58)
          box(u,base+H+.23,v,3.7,.23,2.48,-Math.atan2(s,c),'#34434a')
        }
      }
    }
    const shell=replaceDefault(cell,h,{id:'southside/bancroft/'+way,height:H,draw,blockedAt})
    Object.assign(shell,{levels:8,shape:'flat',pitched:false,roofHeight:0})
  }
}
