// OSM contributors, Le Roy Avenue. Google aerial and March 2025 panorama.
// Rear fenestration, roof valleys, grades, planting and depths inferred.
import {installed,replaceDefault} from "../outline.js"
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  house(826243031,[[301,9444],[194,9219],[212.1,7835],[254.7,7925],[248.8,8375],[313.2,8510]])
  house(826243032,[[190.8,7196],[181.1,7981],[172,7973],[167.1,8285],[147.5,8236],[142.5,8615],[87,8498],[91.9,8125],[78.3,8037],[72.6,7848],[78.4,7676],[30.6,7138],[64.4,6626],[110.4,7124],[151.5,7210],[157.4,7130]])
  function house(id,coords){
    const white=id===826243032,front=white?13:4,hits=[]
    const points=coords.map(([y,x])=>frame.position(37.879+y/1e6,-122.258-x/1e7))
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==points.length)continue
      const p=points.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.78))
      if(p.every(Boolean)&&new Set(p).size===p.length)hits.push({cell,h,p})
    }
    if(hits.length!==1)return
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
      h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
      h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
      h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const edges=p.map(([x,z],n)=>{
      const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      return {x,z,L,a,b,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
    })
    const entry=edges[front].L*(white?.35:.24)
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,L,a,b},n)=>{
        const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
        return s>-.09&&s<L+.09&&Math.abs(d)<.15&&(n!==front||Math.abs(s-entry)>.58)
      })
    }
    function draw(B,{box,tri,ground,T}){
      const base=B.base,top=B.eave-1.56,wall=white?"#eee9dc":"#bd8962",wood=white?"#494340":"#595534"
      const roof=white?"#a14d32":"#655b53",iron="#353533",glass="#364044"
      const vertex=([x,z],y)=>[x,y,z]
      const patch=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(c,d,a,color,true)}
      for(const face of T.ShapeUtils.triangulateShape(p.map(q=>new T.Vector2(...q)),[]))
        tri(...face.map(k=>vertex(p[k],top)),roof,true)
      // Pale polygon over the south bay, inferred parapet height from aerial.
      if(white){
        const [cx,cz]=p[9],deck=top+.055
        const corner=k=>[cx+2.24*Math.cos(k*Math.PI/4),cz-2.28+2.19*Math.sin(k*Math.PI/4)]
        for(let k=0;k<8;k++){
          const a=corner(k),b=corner(k+1)
          tri([cx,deck,cz-2.28],vertex(a,deck),vertex(b,deck),"#e9e3d9",true)
          const dx=b[0]-a[0],dz=b[1]-a[1]
          box((a[0]+b[0])/2,deck+.16,(a[1]+b[1])/2,Math.hypot(dx,dz)+.04,.33,.14,Math.atan2(-dz,dx),wall)
        }
      }
      // Long cross ridge behind the projecting street gables.
      const ridge=edges[0],width=white?4.5:7.9
      const roofPoint=(s,d,y)=>vertex(ridge.at(s,-d),y)
      const end=white?5.2:ridge.L
      for(const side of [0,width]){
        patch(roofPoint(0,side,top),roofPoint(end,side,top),
          roofPoint(end,width/2,top+1.29),roofPoint(white?2.1:0,width/2,top+1.29),roof)
      }
      for(const s of [0,end])tri(roofPoint(s,0,top),roofPoint(s,width,top),roofPoint(white&&s===0?2.1:s,width/2,top+1.29),white&&s===0?roof:wall,true)
      edges.forEach(({L,a,b,at},n)=>{
        const m=L/2,f=n===front,garage=!white&&n===2,gable=garage||(white&&f)
        const pt=(s,d,y)=>vertex(at(s,d),y)
        function put(s,d,y,w,r,t,c){
          if(w<=0||r<=0)return
          const [x,z]=at(s,d)
          box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
        }
        const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.55
        const sill=Math.max(base,ground(...at(entry,1.2)))+(white?1.38:.36),lintel=sill+2.06
        function panel(l,r,y,end){put((l+r)/2,0,y,r-l,end-y,.19,wall)}
        if(f){
          panel(0,entry-.6,low,top);panel(entry+.6,L,low,top)
          panel(entry-.6,entry+.6,low,sill)
          const arch=t=>[entry-.6*Math.cos(t),lintel+(white?.39:0)*Math.sin(t)]
          for(let k=0;k<12;k++){
            const [s,y]=arch(k*Math.PI/12),[u,v]=arch((k+1)*Math.PI/12)
            for(const d of [-.095,.095])patch(pt(s,d,y),pt(u,d,v),pt(u,d,top),pt(s,d,top),wall)
            patch(pt(s,-.095,y),pt(s,.095,y),pt(u,.095,v),pt(u,-.095,v),"#b79e83")
            patch(pt(s,-.23,y),pt(u,-.23,v),pt(u,-.23,lintel),pt(s,-.23,lintel),glass)
          }
          for(const side of [-1,1])put(entry+side*.61,-.09,sill,.07,2.09,.32,wood)
          put(entry,-.24,sill,1.2,2.07,.07,"#7a432a")
          for(const side of [-1,1])put(entry+side*.24,-.19,sill+.76,.36,1.12,.035,glass)
        }else panel(0,L,low,top)
        put(m,0,top-.1,L+.12,.14,.33,wood)
        if(gable){
          const depth=white?5:7.8
          tri(pt(0,0,top),pt(L,0,top),pt(m,0,B.eave),wall,true)
          for(const side of [0,L]){
            patch(pt(side,.22,top),pt(m,.22,B.eave),pt(m,-depth,B.eave),pt(side,-depth,top),roof)
            patch(pt(side,.24,top-.11),pt(m,.24,B.eave-.11),pt(m,.24,B.eave+.04),pt(side,.24,top+.04),white?wall:wood)
            if(garage)patch(pt(m,.07,top),pt(m,.07,top+.12),pt((m+side)/2,.07,top+.83),pt((m+side)/2,.07,top+.7),wood)
          }
          tri(pt(0,-depth,top),pt(L,-depth,top),pt(m,-depth,B.eave),wall,true)
        }
        if(white&&n===11){
          for(const side of [0,L])patch(pt(side,.18,top),pt(m,.18,top+1.03),pt(m,-6.8,top+1.03),pt(side,-6.8,top),roof)
          tri(pt(0,0,top),pt(L,0,top),pt(m,0,top+1.03),wall,true)
        }
        if(garage){
          const apron=Math.max(base,ground(...at(m,.25)))
          put(m,.12,apron,3,2.58,.11,wood)
          for(let k=0;k<4;k++)for(let l=0;l<4;l++)put(m+(k-1.5)*.7,.19,apron+.15+l*.59,.65,.52,.05,"#726944")
        }
        function window(s,y,w){
          put(s,.115,y,w,1.36,.08,wood);put(s,.17,y+.08,w-.14,1.21,.04,glass)
          for(let k=1;k<4;k++)put(s+w*(k/4-.5),.2,y,.038,1.3,.04,wood)
          put(s,.2,y+.88,w,.042,.05,wood);put(s,.15,y-.08,w+.17,.1,.26,white?wall:wood)
        }
        if(L>2.1){
          const count=Math.max(1,Math.floor(L/2.8))
          for(let k=0;k<count;k++){
            const s=f&&white?entry:L*(k+.5)/count
            if(!f||white||Math.abs(s-entry)>.92)window(s,top-1.92,garage?1.4:1.15)
            if(!garage&&(!f||Math.abs(s-entry)>1.45))window(s,Math.min(top-3.65,Math.max(base,ground(...at(s,.22)))+1.42),white&&n===12?2.45:1.38)
            if(f&&white)break
          }
        }
        if(garage)for(const side of [-1,1])put(m+side*.99,.15,top-1.92,.5,1.36,.11,wood)
        if(white&&n===12){
          for(let j=0;j<10;j++)for(let r=0;r<6;r++){
            const u=L*(j+.5)/10,d=.7+r*.64,g=ground(...at(u,d))
            put(u,d,g-.13,L/10+.02,.21,.65,"#664837")
            for(let t=0;t<9;t++){
              const angle=t*2.4+j,dx=.37*Math.sin(angle),dz=.37*Math.cos(angle)
              tri(pt(u-dz*.24,d+dx*.24,g+.07),pt(u+dz*.24,d-dx*.24,g+.07),pt(u+dx,d+dz,g+.28+.34*Math.sin(angle)**2),["#738f79","#52693f","#86974f"][t%3],true)
            }
          }
        }
        if(!f&&!garage)return
        const s=garage?m:entry,D=garage?4.2:white?3.08:4.5
        const landing=garage?Math.max(base,ground(...at(m,.25))):sill,street=ground(...at(s,D))+.04,steps=garage?12:Math.max(3,Math.ceil((sill-street)/.17))
        for(let k=0;k<steps;k++){
          const d=D*(k+.5)/steps,y=landing+(street-landing)*k/steps,g=ground(...at(s,d))
          put(s,d,Math.min(g,y)-.19,garage?3:1.44,Math.max(0,y-g)+.2,D/steps+.015,"#b6a99a")
          if(white)for(const side of [-1,1]){
            put(s+side*.71,d,y,.038,.87,.04,iron)
            const x=s+side*.71,h=(street-landing)/steps
            patch(pt(x,d-D/steps/2,y+.84-h/2),pt(x,d+D/steps/2,y+.84+h/2),pt(x,d+D/steps/2,y+.91+h/2),pt(x,d-D/steps/2,y+.91-h/2),iron)
          }
        }
        if(white){
          put(s,.44,top-2.12,1.9,.16,.92,wall)
          for(let k=-6;k<=6;k++)put(s+k*.14,.86,top-2,.035,.71,.04,iron)
          put(s,.86,top-1.32,1.84,.05,.06,iron)
        }
        if(garage)return
        // Layered shrubs on the uphill side of the front paths.
        for(let j=0;j<(white?3:6);j++){
          const u=L-.48-j*.51,d=white?1.12:2.05
          if(u<s+1.06)continue
          const g=ground(...at(u,d)),H=(white?1.45:1.78)+.22*Math.sin(2*j)
          put(u,d,g-.12,.085,H*.76,.085,"#614331")
          for(let tier=0;tier<3;tier++)for(let k=0;k<9;k++){
            const angle=k*Math.PI*2/9+tier,radius=.5-tier*.075
            const tip=t=>pt(u+radius*Math.cos(t),d+radius*Math.sin(t),g+H*(.28+tier*.21)+.09*Math.sin(t*4))
            tri(tip(angle),tip(angle+.7),pt(u+.08*Math.cos(j),d,g+H*(.63+tier*.21)),["#495f34","#617641","#394e2f","#70824a"][(k+j+tier)%4],true)
          }
        }
        for(let k=0;k<Math.floor(L*2);k++){
          const u=.25+.5*k
          if(Math.abs(u-s)<1.18)continue
          for(let r=0;r<(white?4:5);r++){
            const d=.65+r*.58,g=ground(...at(u,d)),H=white?.32+.15*Math.sin(k):.7+.4*Math.sin(k)
            put(u,d,g-.13,.53,.17,.62,"#674e3b")
            for(let l=0;l<11;l++){
              const t=l*2.4+k,x=.31*Math.cos(t),z=.31*Math.sin(t)
              tri(pt(u-z*.34,d+x*.34,g+.03),pt(u+z*.34,d-x*.34,g+.03),pt(u+x,d+z,g+H*(1+l/18)),["#627949","#456047",white?"#789385":"#894d45"][l%3],true)
            }
          }
        }
      })
    }
    replaceDefault(cell,h,{id:"leroy-"+id,height:white?9.12:7.94,draw,blockedAt})
  }
}
