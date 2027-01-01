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
    function draw(B,{box,tri,ground,T}){
      const top=B.eave-(k?1.25:.35),white='#eee9dc',glass='#455966',tile='#99533c'
      const verts=rim.map(([x,z])=>new T.Vector2(x,z))
      for(const face of T.ShapeUtils.triangulateShape(verts,[])){
        const pts=face.map(t=>[rim[t][0],top,rim[t][1]])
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
        if(n===door){
          for(const side of [-1,1])put(mid+side*(mid+.78)/2,0,low,mid-.78,top-low,.2,white)
          put(mid,0,sill+2.24,1.56,top-sill-2.24,.2,white)
          for(const side of [-1,1])put(mid+side*.77,-.21,sill,.09,2.24,.57,'#72503b')
          put(mid,-.18,sill+2.16,1.56,.09,.5,'#72503b')
        }else if(n===front&&!k){
          const spring=top-1.16,r=.58
          put(mid,0,low,l,spring-low,.2,white)
          for(let q=0;q<3;q++){
            const c=mid+(q-1)*1.44
            put(c,-.28,spring,1.18,1.16,.06,glass)
            put(c,-.19,spring,.05,.59,.08,white)
            for(let t=0;t<20;t++){
              const dx=r*((t+.5)/10-1),rise=Math.sqrt(r*r-dx*dx)
              put(c+dx,0,spring+rise,r/10+.002,top-spring-rise,.54,white)
            }
            if(q<2)put(c+.72,0,spring,.28,1.16,.54,white)
          }
          for(const side of [-1,1])put(mid+side*(mid+2.02)/2,0,spring,mid-2.02,1.16,.54,white)
        }else put(mid,0,low,l+.04,top-low,.2,white)
        put(mid,0,top-.1,l+.15,k?.12:.43,.32,k?'#693c2e':white)
        if(n===front){
          const w=k?5.2:5.6
          put(mid,.13,sill,w,2.23,.1,'#dadbd6')
          for(let q=0;q<4;q++){
            const s=mid+(q-1.5)*w/4
            for(let row=0;row<4;row++)put(s,.2,sill+.1+row*.53,w/4-.12,.39,.05,row===3&&k?glass:'#eeeee7')
          }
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
        const count=n===front?3:Math.floor(l/2.75)
        if(l<2.6||n===front)return
        for(let t=0;t<count;t++){
          const s=l*(t+.5)/count
          if(n===door&&Math.abs(s-mid)<1.6)continue
          const y=top-2.17
          put(s,.12,y,1.33,1.55,.08,'#fcf7eb')
          put(s,.18,y+.09,1.16,1.35,.06,glass)
          put(s,.225,y+.09,.05,1.35,.04,white)
          put(s,.225,y+.78,1.17,.05,.04,white)
          put(s,.2,y-.04,1.48,.1,.32,'#c4b69b')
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
