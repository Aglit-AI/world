// OSM contributors, 826608228 and 826608236. March 2025 street views.
// Heights, hidden side doors, garden boundaries and rear fenestration inferred.
import {installed,replaceDefault} from '../outline.js'

const sites=[
  [[-2,-8],[-2.1,-9],[-1.3,-9],[-1.6,-12],[-2.4,-11.9],[-2.5,-13.2],[5.6,-14],[6,-9.4],[8.1,-9.6],[8.7,-3.8],[6.7,-3.6],[7.2,1.7],[3.5,2.1],[3.7,4.7],[-.5,5.1],[-1.1,-.6],[-9.5,.3],[-10.3,-7.2]],
  [[22.5,1.1],[21.6,-8.8],[31.2,-9.7],[31.7,-3.9],[41,-4.8],[41.6,1.5],[37.5,1.9],[37.8,4.5],[21.4,6],[21,1.2]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  sites.forEach((outline,k)=>{
    const ref=outline.map(([x,z])=>frame.position(37.88-z/111200,-122.263+x/87800))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(h.rim?.length!==1||!ring?.length)continue
      const near=([x,z],line)=>line.some(([u,v])=>Math.hypot(x-u,z-v)<1.05)
      if(ref.every(p=>near(p,ring))&&ring.every(p=>near(p,ref)))hits.push({cell,h})
    }
    if(hits.length!==1)return
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
      h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.front?.entrance!=null||
      h.reconstruction||h.heritage||h.residence||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const rim=h.rim[0],front=k?4:16,door=k?7:5
    const edges=ref.map(([x,z],n)=>{
      const [u,v]=ref[(n+1)%ref.length],l=Math.hypot(u-x,v-z),a=(u-x)/l,b=(v-z)/l
      return {x,z,l,a,b,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
    })
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,a,b,l},n)=>{
        const s=(x-u)*a+(z-v)*b
        return s>-.12&&s<l+.12&&Math.abs((x-u)*b-(z-v)*a)<.19&&(n!==door||Math.abs(s-l/2)>.72)
      })
    }
    function draw(B,{box,tri,ground,T,glassSheet}){
      const top=B.eave-(k?1.25:.35),white='#eee9dc',tile='#99533c'
      const verts=rim.map(([x,z])=>new T.Vector2(x,z))
      for(const face of T.ShapeUtils.triangulateShape(verts,[])){
        const pts=face.map(t=>[rim[t][0],top,rim[t][1]])
        if(!h.interior&&!h.interiorMap)tri(...pts.map(([x,y,z])=>[x,B.base,z]),'#ac9176',true)
        tri(...pts,k?'#704435':'#c6c4bc',true)
      }
      edges.forEach(({at,l,a,b},n)=>{
        const mid=l/2,yaw=Math.atan2(-b,a)
        function put(s,d,y,w,r,t,c){
          const [x,z]=at(s,d)
          box(x,y+r/2,z,w,r,t,yaw,c)
        }
        const grade=(s,d=0)=>ground(...at(s,d))
        const low=Math.min(B.base,grade(0),grade(l))-.32
        const sill=Math.min(top-2.45,grade(mid))
        const panel=(left,right,y0,y1,depth=.2)=>{
          if(right>left&&y1>y0)put((left+right)/2,0,y0,right-left,y1-y0,depth,white)
        }
        function pane(left,right,y0,y1){
          const point=s=>{const [x,z]=at(s,-.035);return [x,y0,z]}
          glassSheet(point(left),point(right),y1-y0)
        }
        if(n===front){
          const w=k?5.2:5.6,head=sill+2.23
          panel(-.02,mid-w/2,low,head)
          panel(mid+w/2,l+.02,low,head)
          panel(mid-w/2,mid+w/2,low,sill)
          // Closed sectional leaf. Only Hawthorne has a visible glazed row.
          const light=sill+1.69
          panel(mid-w/2,mid+w/2,sill,k?light:head,.11)
          if(k)panel(mid-w/2,mid+w/2,light+.39,head,.11)
          for(let q=0;q<4;q++){
            const s=mid+(q-1.5)*w/4
            for(let row=0;row<(k?3:4);row++)put(s,.064,sill+.1+row*.53,w/4-.12,.39,.025,'#eeeee7')
            if(k){
              const span=w/8-.06
              pane(s-span,s+span,light,light+.39)
              for(const side of [-1,1])put(s+side*(span+.03),0,light,.06,.39,.11,white)
            }
          }
          if(k)panel(-.02,l+.02,head,top)
          else{
            // Three recessed arches above the tiled canopy on Scenic.
            const bottom=top-2.03,spring=bottom+.82,r=.58
            panel(-.02,l+.02,head,bottom)
            let left=-.02
            for(let q=0;q<3;q++){
              const c=mid+(q-1)*1.44
              panel(left,c-r,bottom,top,.36)
              pane(c-r,c+r,bottom,spring+r)
              put(c,.015,bottom,.045,.82,.065,white)
              put(c,.015,spring-.03,2*r,.045,.065,white)
              for(let t=0;t<24;t++){
                const dx=r*((t+.5)/12-1)
                panel(c-r+t*r/12,c-r+(t+1)*r/12,spring+Math.sqrt(r*r-dx*dx),top,.36)
              }
              left=c+r
            }
            panel(left,l+.02,bottom,top,.36)
          }
        }else{
          const count=Math.floor(l/2.75),bays=[]
          if(n===door)bays.push({s:mid,r:.78,entry:true})
          for(let t=0;t<count;t++){
            const s=l*(t+.5)/count
            if(n!==door||Math.abs(s-mid)>1.6)bays.push({s,r:.64})
          }
          let left=-.02
          for(const {s,r,entry} of bays.sort((u,v)=>u.s-v.s)){
            panel(left,s-r,low,top)
            left=s+r
            if(entry){
              panel(s-r,s+r,sill+2.24,top)
              for(const side of [-1,1])put(s+side*.77,-.21,sill,.09,2.24,.57,'#72503b')
              put(s,-.18,sill+2.16,1.56,.09,.5,'#72503b')
              continue
            }
            const y=top-2.17
            panel(s-r,s+r,low,y)
            panel(s-r,s+r,y+1.5,top)
            for(const side of [-1,1])put(s+side*.61,0,y,.06,1.5,.18,white)
            for(const h of [0,1.43])put(s,0,y+h,1.16,.07,.18,white)
            pane(s-.58,s+.58,y+.07,y+1.43)
            put(s,.015,y+.07,.045,1.36,.07,white)
            put(s,.015,y+.75,1.16,.045,.07,white)
            put(s,.05,y-.075,1.45,.075,.35,'#c4b69b')
          }
          panel(left,l+.02,low,top)
        }
        put(mid,0,top-.1,l+.15,k?.12:.43,.32,k?'#693c2e':white)
        if(n===front){
          const w=k?5.2:5.6
          for(let t=0;t<(k?5:38);t++){
            const d=t+.5,s=mid-(k?0:Math.min(6,Math.max(0,t-3)*.35))
            put(s,d,grade(s,d)+.018,t<4?w:3,.045,1.03,'#b8b4a8')
          }
          for(let t=0;t<(k?6:31);t++){
            const d=t+.7,s=k?7.1:mid+5
            if(!k)for(let g=0;g<10;g++)put(s+g-4.5,d,grade(s+g-4.5,d)+.01,1.01,.035,1.02,'#949b58')
            if(k||[4,10,21,29].includes(t))for(let q=0;q<3;q++){
              const u=s+Math.cos(q*2)*.37,v=d+Math.sin(q*2)*.32
              put(u,v,grade(u,v),.76,.63+.23*Math.cos(t+q),.79,['#566b36','#718343','#405934'][q])
            }
          }
          if(!k)for(let t=0;t<23;t++)put(mid+(t-11)*.27,.53,sill+2.42,.26,.18,1.25,t%2?tile:'#b97852')
        }
      })
      if(k){
        // Cross gables in metres along the two wings.
        const {at}=edges[4]
        function gable(s0,s1,d0,d1,rise){
          const point=(s,d,r)=>{const [x,z]=at(s,d);return [x,top+r,z]}
          const m=(s0+s1)/2
          for(const d of [d0,d1])tri(point(s0,d,0),point(s1,d,0),point(m,d,rise),white,true)
          for(const s of [s0,s1]){
            const a=point(s,d0,0),b=point(s,d1,0),c=point(m,d1,rise),e=point(m,d0,rise)
            tri(a,b,c,tile,true);tri(a,c,e,tile,true)
          }
        }
        gable(-.23,6.6,.3,-10,1.25)
        gable(-5.9,9.35,-9.3,-19.4,1.2)
      }
    }
    replaceDefault(cell,h,{id:k?'hawthorne1560':'scenic1555',height:k?4.65:7.1,draw,blockedAt})
  })
}
