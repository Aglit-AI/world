// Cedar rear lots. OSM way outlines, Google aerial and March 2025 Cedar panorama.
// Inferred heights, siding, yard planting and openings behind the closed gates.
// The street houses and their established access are separate from these shells.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,u,v,rear] of [[826243013,2339.1,3208.6,false],[826243016,2367.3,3263,true]]){
    const X=(i-frame.ox+u/4096)*frame.span,Z=(j-frame.oz+v/4096)*frame.span
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const ring=h.rim[0]
      const xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
      const w=Math.max(...xs)-Math.min(...xs),d=Math.max(...zs)-Math.min(...zs)
      const x=Math.min(...xs)+w/2,z=Math.min(...zs)+d/2
      if(Math.hypot(x-X,z-Z)<1.4&&Math.abs(w-(rear?8:6.2))<1.6&&Math.abs(d-(rear?8.2:6.9))<1.6)hits.push({cell,h,x,z,w,d})
    }
    if(hits.length!==1)continue
    const [{cell,h,x,z,w,d}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.residence||
      h.front?.entrance!=null||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    const a=.076,c=Math.cos(a),s=Math.sin(a),W=(w-d*s)/2,D=(d-w*s)/2,H=rear?3.15:3.45
    const at=(p,q)=>[x+c*p-s*q,z+s*p+c*q]
    const cut=rear?2.76:0,step=rear?2.88:0,door=cut/2
    function blockedAt(mx,mz){
      const p=c*(mx-x)+s*(mz-z),q=c*(mz-z)-s*(mx-x)
      if(Math.abs(p)>W+.08||Math.abs(q)>D+.08)return false
      if(p< -W+cut-.08&&q< -D+step-.08)return false
      if(q< -D+.56&&Math.abs(p-door)<.52)return false
      return true
    }
    function draw(b,{box,ground}){
      const Y=b.base,paint=rear?'#d9d2bd':'#f1e8cf',trim='#faf6e9',metal='#484d52'
      function block(p,q,y,width,depth,height,color){
        const [mx,mz]=at(p,q)
        if(width>0&&depth>0&&height>0)box(mx,Y+y,mz,width,height,depth,-a,color)
      }
      function wing(l,r,f,t){
        const mid=(l+r)/2,n=(f+t)/2
        const low=Math.min(0,...[l,r].flatMap(p=>[f,t].map(q=>ground(...at(p,q))-Y)))-.16
        block(mid,n,low/2+.06,r-l,t-f,.12-low,'#938c82')
        block(mid,n,H-.06,r-l+.15,t-f+.15,.18,metal)
        block(mid,n,H+.045,r-l+.06,t-f+.06,.045,rear?'#999a94':'#a09e94')
      }
      wing(-W,W,-D+step,D)
      if(rear)wing(-W+cut,W,-D,-D+step)
      function wall(p,q,len,side,normal,entry=false){
        const put=(t,y,out,width,height,depth,color)=>side?
          block(p+normal*out,q+t,y,depth,width,height,color):
          block(p+t,q+normal*out,y,width,depth,height,color)
        if(entry){
          for(const dir of [-1,1]){
            put(dir*(len+1.16)/4,H/2,0,(len-1.16)/2,H,.15,paint)
            put(dir*.56,1.12,-.26,.09,2.24,.62,trim)
          }
          put(0,(H+2.24)/2,0,len,H-2.24,.16,paint)
          put(0,1.14,-.57,1.08,2.22,.1,'#526862')
          put(0,1.58,-.50,.77,.83,.05,'#68828a')
          put(.38,1,-.46,.07,.17,.08,'#b69b62')
          put(0,2.3,.1,1.48,.12,.42,trim)
          put(0,.07,0,1.36,.14,1.14,'#b4aca0')
          for(let k=0;k<4;k++){
            const [mx,mz]=at(p,q-.76-k*.39)
            block(p,q-.76-k*.39,ground(mx,mz)-Y+.018,1.14,.37,.045,'#b4aea3')
          }
        }else{
          put(0,H/2,0,len,H,.15,paint)
          const count=len>5?2:len>2.4?1:0
          for(let k=0;k<count;k++){
            const m=((k+.5)/count-.5)*len
            put(m,1.73,.09,1.47,1.26,.09,trim)
            put(m,1.73,.15,1.29,1.09,.04,'#566d76')
            put(m,1.73,.19,.055,1.1,.05,trim)
            put(m,1.81,.19,1.32,.055,.05,trim)
            put(m,1.08,.14,1.56,.1,.31,trim)
          }
        }
        put(0,H-.19,.08,len+.11,.17,.18,trim)
        for(const dir of [-1,1])put(dir*(len/2-.06),H/2,.08,.12,H,.09,trim)
      }
      wall(door,-D,2*W-cut,false,-1,true)
      wall(0,D,2*W,false,1)
      wall(W,0,2*D,true,1)
      wall(-W,step/2,2*D-step,true,-1)
      if(rear){
        wall(-W+cut/2,-D+step,cut,false,-1)
        wall(-W+cut,-D+step/2,step,true,-1)
      }
      for(const dir of [-1,1]){
        const p=dir*(W-.24)
        block(p,step/2,H+.1,.14,2*D-step,.16,metal)
      }
      for(const dir of [-1,1]){
        const p=door+dir*1.41,q=-D-.42
        const [mx,mz]=at(p,q),g=ground(mx,mz)-Y
        block(p,q,g+.04,1.25,.69,.09,'#715f4a')
        for(let k=0;k<7;k++)block(p+(k-3)*.155,q+.12*Math.cos(k*3),g+.22+.06*Math.sin(k),.33,.36,.35+.14*Math.cos(k),['#60763e','#425c36','#839153'][k%3])
      }
    }
    replaceDefault(cell,h,{id:'cedar-yard-'+id,height:H,draw,blockedAt})
  }
}
