// Spruce west side, north of Virginia. OSM 440425823 and 440425824.
// Street View April 2011 + Esri aerial. North frontage obscured: infer its
// siding, window rhythm and porch. Rear bays, heights and planting inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [way,u,v,north] of [[440425823,2228,3414,false],[440425824,2223,3389,true]]){
    const X=(i-frame.ox+u/4096)*frame.span,Z=(j-frame.oz+v/4096)*frame.span
    const a=.085,c=Math.cos(a),s=Math.sin(a)
    // d points east toward the sidewalk, t south.
    const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
    const world=(d,t)=>[X+d*c+t*s,Z-d*s+t*c]
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length<4)continue
      const ring=h.rim[0].map(([x,z])=>local(x,z))
      const ds=ring.map(p=>p[0]),ts=ring.map(p=>p[1])
      const l=Math.min(...ds),r=Math.max(...ds),b=Math.min(...ts),e=Math.max(...ts)
      if(Math.abs(l+r)<4&&Math.abs(b+e)<4&&r-l>11&&r-l<20&&e-b>7&&e-b<13)
        matches.push({cell,h,ring,l,r,b,e})
    }
    if(matches.length!==1)continue
    const [{cell,h,ring,l,r,b,e}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
      h.doors?.length||h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const H=north?6.45:8.25
    const edges=ring.map(([d,t],k)=>{
      const [x,z]=ring[(k+1)%ring.length],w=Math.hypot(x-d,z-t)
      return {d,t,w,p:(x-d)/w,q:(z-t)/w}
    }).filter(o=>o.w>.02)
    const face=edges.filter(o=>Math.abs(o.q)>.92&&o.w>4&&o.d>r-1.8)
      .sort((a,b)=>b.w-a.w)[0]
    if(!face)continue
    const mid=face.t+face.q*face.w/2,gate=mid+(north?1.25:0)
    const door=(gate-face.t)/face.q
    if(door<.86||door>face.w-.86)continue
    const fence=r+3.85
    function blockedAt(x,z){
      const [d,t]=local(x,z)
      if(!north&&Math.abs(d-fence)<.14&&t>b&&t<e-.75&&Math.abs(t-gate)>.88)return true
      return edges.some(o=>{
        const u=(d-o.d)*o.p+(t-o.t)*o.q
        return u>-.09&&u<o.w+.09&&Math.abs((d-o.d)*o.q-(t-o.t)*o.p)<.15&&
          (o!==face||Math.abs(u-door)>.77)
      })
    }
    function draw(build,{box,tri,ground}){
      const Y=build.base,wall=north?'#86918d':'#bf9874',trim='#eee3ce',glass='#48585e'
      const roof=north?'#636969':'#49464a',wood='#795b46'
      const grade=(d,t)=>ground(...world(d,t))-Y
      function block(d,t,y,D,W,height,color){
        const [x,z]=world(d,t)
        box(x,Y+y,z,D,height,W,a,color)
      }
      const pt=(d,t,y)=>{const [x,z]=world(d,t);return [x,Y+y,z]}
      for(const o of edges){
        const {d,t,w,p,q}=o
        function slab(u,y,width,height,color,depth=.2,out=0){
          const [x,z]=world(d+p*u+q*out,t+q*u-p*out)
          if(width>0&&height>0)box(x,Y+y,z,width,height,depth,a-Math.atan2(q,p),color)
        }
        const low=Math.min(-.15,grade(d,t)-.22,grade(d+w*p,t+w*q)-.22)
        if(o===face){
          slab((door-.81)/2,(H+low)/2,door-.81,H-low,wall)
          slab((w+door+.81)/2,(H+low)/2,w-door-.81,H-low,wall)
          slab(door,(H+2.22)/2,1.64,H-2.22,wall)
          for(const side of [-1,1])slab(door+side*.81,1.1,.12,2.24,trim,.4)
          slab(door,2.25,1.86,.14,trim,.44)
          slab(door-.7,1.1,.08,2.2,'#733f32',1.38,-.66*Math.sign(q))
        }else slab(w/2,(H+low)/2,w+.08,H-low,wall)
        slab(w/2,H-.14,w+.14,.22,trim,.36)
        function windowBay(u,y,width,height,count,out){
          slab(u,y,width+.16,height+.17,trim,.09,out*.125)
          slab(u,y,width,height,glass,.06,out*.19)
          for(let m=1;m<count;m++)slab(u-width/2+width*m/count,y,.05,height,trim,.07,out*.232)
          slab(u,y+height*.26,width,.045,trim,.07,out*.23)
          slab(u,y-height/2-.08,width+.3,.095,trim,.23,out*.17)
        }
        if(o===face){
          const out=Math.sign(q)
          if(!north){
            windowBay(w/2,3.82,w*.60,1.62,5,out)
            slab(w/2,5.63,w+.1,.22,wall,.52,out*.19)
          }else windowBay(w/2-q*1.22,1.68,1.85,1.42,3,out)
          for(const side of [-1,1])windowBay(w*(.5+side*.204),H-1.54,1.22,1.45,2,out)
        }else if(w>2.5){
          const out=Math.sign(q*(d+p*w/2)-p*(t+q*w/2))||1
          const count=Math.max(1,Math.floor(w/3.55))
          for(let m=0;m<count;m++)for(const y of [north?1.65:3.8,H-1.55])
            windowBay(w*(m+.5)/count,y,1.1,1.38,2,out)
        }
      }
      const D=r-l,W=e-b,C=(r+l)/2,T=(b+e)/2
      block(C,T,H,D+.62,W+.64,.19,roof)
      const corners=[[l-.39,b-.4],[r+.39,b-.4],[r+.39,e+.4],[l-.39,e+.4]].map(([d,t])=>pt(d,t,H+.09))
      const ridge=(north?.65:1.85)+H,L=pt(l+W*.46,T,ridge),R=pt(r-W*.46,T,ridge)
      const [A,B,F,G]=corners
      for(const f of [[A,L,B],[B,L,R],[B,R,F],[F,R,G],[G,R,L],[G,L,A]])tri(...f,roof,true)
      for(const t of [b,e])for(let d=l+.45;d<r;d+=1.02)block(d,t,H-.28,.095,.77,.16,wood)
      const path=gate
      for(let k=0;k<8;k++){
        const d=r+.32+k*.64,y=grade(d,path)
        block(d,path,y-.024,.65,1.62,.094,'#b6afa1')
      }
      if(!north){
        for(let t=b;t<e-.75;t+=.175)if(Math.abs(t-gate)>.88)
          block(fence,t,grade(fence,t)+.78,.09,.17,1.6,wood)
        for(let k=0;k<9;k++){
          const d=r+2.8-k*.31,t=e-.64,y=grade(d,t)
          block(d,t,y+.085*(k+1),.32,1.23,.17*(k+1),'#aaa59e')
          block(d,t-.67,y+.085*(k+1)+.38,.32,.16,.17*(k+1)+.76,wall)
        }
      }
      for(const side of [-1,1]){
        const t=side<0?b+1:e-1.95
        if(Math.abs(t-path)<1.4)continue
        const d=r+2.06,y=grade(d,t)
        block(d,t,y-.035,2.85,1.64,.13,north?'#7c884a':'#74543c')
        for(let k=0;k<7;k++){
          const x=d+.83*Math.cos(k*2.4),z=t+.42*Math.sin(k*2.4)
          block(x,z,grade(x,z)+.2,.57,.52,.39+.11*(k%3),['#495e39','#758346','#5f743e'][k%3])
        }
      }
    }
    replaceDefault(cell,h,{id:'spruce'+way,height:H,draw,blockedAt})
  }
}
