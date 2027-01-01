// Derby St. OSM contributors (ODbL), Google Street View Aug 2022 and aerial.
// Heights, side entry at 2309, rear windows and planting behind porch inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const scale=frame.span/4096
  for(const [id,left,top,right,bottom] of [[819915123,2978,3191,3002,3232],[819915690,3002,3188,3026,3231]]){
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const u=h.rim[0].map(([x])=>x/scale+(frame.ox-i)*4096)
      const v=h.rim[0].map(([,z])=>z/scale+(frame.oz-j)*4096)
      if(Math.max(Math.abs(Math.min(...u)-left),Math.abs(Math.max(...u)-right),
        Math.abs(Math.min(...v)-top),Math.abs(Math.max(...v)-bottom))<2.2)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.front?.entrance!=null||h.styleInfo?.spec||h.doors?.length||
      h.outlets?.length||h.physicsDoors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      'hidden lift tiered owner claimed reserved entry entryId arrivalDoor plan part planOnly model draw profile edited reviewedShell surveyHeight colonnade mappedPost mappedCanopy reconstruction residence anchor mappedEntry'.split(' ').some(k=>h[k]))continue
    const porch=id===819915690,yaw=.148,c=Math.cos(yaw),s=Math.sin(yaw)
    const xs=h.rim[0].map(([x,z])=>c*x-s*z),zs=h.rim[0].map(([x,z])=>s*x+c*z)
    const L=Math.min(...xs),F=Math.max(...zs),W=Math.max(...xs)-L,D=F-Math.min(...zs)
    if(W<7||W>10.3||D<15||D>21)continue
    const H=porch?3.65:3.45,peak=H+(porch?1.39:.88),cut=W*.48,door=2.1
    function blockedAt(x,z){
      const a=c*x-s*z-L,d=F-s*x-c*z
      if(a<-.13||a>W+.13||d<-.15||d>D+.15)return false
      if(Math.abs(d-D)<.15)return true
      if(!porch)return Math.abs(d)<.15||Math.abs(a)<.15||Math.abs(a-W)<.15&&Math.abs(d-3)>.73
      return Math.abs(a-W)<.15||Math.abs(a)<.15&&d>1.85||
        Math.abs(d)<.15&&a>cut||Math.abs(a-cut)<.15&&d<2||
        Math.abs(d-2)<.15&&a<cut&&Math.abs(a-door)>.73||
        d<.38&&(Math.abs(a-.36)<.31||Math.abs(a-cut+.36)<.31)
    }
    function draw(b,{box,tri,quad,ground}){
      const X=L*c+F*s,Z=F*c-L*s,Y=b.base??ground(X,Z)
      const p=(x,y,d)=>[X+x*c-d*s,Y+y,Z-x*s-d*c]
      const put=(x,y,d,w,h,l,color)=>box(...p(x,y,d),w,h,l,yaw,color)
      const wall=porch?'#915d4d':'#79858b',trim=porch?'#eddfc6':'#eeeeda',roof='#696869',pane='#455961'
      const front=(a,b,d)=>put((a+b)/2,(H-.45)/2,d,b-a,H+.45,.16,wall)
      const side=(x,a,b)=>put(x,(H-.45)/2,(a+b)/2,.16,H+.45,b-a,wall)
      front(0,W,D)
      side(0,porch?2:0,D)
      if(porch){
        side(W,0,D);side(cut,0,2)
        front(cut,W,0);front(0,door-.75,2);front(door+.75,cut,2)
        put(door,3.22,2,1.51,.86,.2,wall)
        put(cut/2,.39,1,cut,.78,2,'#88847c')
        for(const x of [.36,cut-.36]){
          put(x,1.14,.12,.59,2.28,.6,wall)
          put(x,2.27,.12,.74,.13,.74,'#573d34')
          put(x,2.87,.12,.36,1.1,.36,'#694238')
          put(x,3.36,.12,.66,.16,.6,trim)
        }
        for(let n=0;n<5;n++){
          const d=-.32*n-.16,[x,,z]=p(door,0,d),floor=ground(x,z)-Y
          const y=.78+Math.min(0,floor-.78)*(n+1)/6
          put(door,(floor+y)/2-.05,d,2.5,Math.max(.1,y-floor+.1),.33,'#bebbb0')
        }
        for(const x of [door-.78,door+.78])put(x,1.8,1.89,.1,2.1,.15,'#583528')
        put(door,2.87,1.89,1.7,.13,.16,'#583528')
      }else{
        front(0,W,0);side(W,0,2.25);side(W,3.75,D)
        put(W,2.95,3,.16,1,1.5,wall)
        put(W-.56,3.2,4,.56,2.48,.68,'#aeada4')
        put(W-.56,4.45,4,.68,.14,.8,trim)
      }
      function windowAt(x,d,w,dir){
        const bar=(u,y,a,h,t,col)=>dir?put(x+dir*t,y,d+u,.065,h,a,col):put(x+u,y,d-t,a,h,.065,col)
        bar(0,2.14,w,1.46,.105,pane)
        for(const y of [1.41,2.87])bar(0,y,w+.2,.12,.17,trim)
        bar(0,2.55,w,.055,.16,trim)
        for(const u of [-w/2,w/2,-w*.28,w*.28])bar(u,2.14,.082,1.5,.17,trim)
        for(let k=1;k<10;k++)bar(w*(k/10-.5),2.71,.024,.29,.16,trim)
      }
      if(!porch)windowAt(W*.2,0,2.14,0)
      windowAt(W*.7,0,porch?2.64:3.02,0)
      for(const d of [5.6,9,13])for(const dir of [-1,1])windowAt(dir<0?0:W,d,1.45,dir)
      const hip=porch?-.42:3.6
      for(const x of [-.39,W+.39]){
        quad(p(x,H,-.42),p(x,H,D+.4),p(W/2,peak,D-hip),p(W/2,peak,hip),roof,true)
        put(x,H-.07,D/2,.13,.19,D+.84,trim)
      }
      for(const d of [-.42,D+.4]){
        const r=d<0?hip:D-hip
        tri(p(-.39,H,d),p(W+.39,H,d),p(W/2,peak,r),porch?wall:roof,true)
        put(W/2,H-.07,d,W+.82,.2,.12,trim)
        if(porch)for(const x of [-.39,W+.39]){
          const z=d+(d<0?-.04:.04)
          quad(p(x,H,z),p(W/2,peak,z),p(W/2,peak-.16,z),p(x,H-.16,z),trim,true)
        }
      }
      if(porch)for(const x of [-.22,cut+.22]){
        quad(p(x,3.36,-.94),p(x,3.36,2),p(cut/2,4.13,2),p(cut/2,4.13,-.94),roof,true)
        quad(p(x,3.36,-.95),p(cut/2,4.13,-.95),p(cut/2,4,-.95),p(x,3.23,-.95),trim,true)
      }
      // Street-facing details from the August 2022 view.
      if(porch){
        tri(p(-.22,3.36,-.93),p(cut+.22,3.36,-.93),p(cut/2,4.13,-.93),'#744635',true)
        for(const x of [.36,cut-.36]){
          put(x,3.22,-.43,.14,.17,1.23,'#e6d5b8')
          for(const sign of [-1,1]){
            const a=x+sign*.12
            quad(p(a,2.85,-.19),p(a,3.21,-.75),p(a,3.21,-.57),p(a,2.99,-.19),trim,true)
          }
        }
        // Short walk from the bottom tread. Sample each corner on the slope.
        const paving=(x,d)=>{const [a,,z]=p(x,0,d);return [a,ground(a,z)+.023,z]}
        for(let n=0;n<4;n++){
          const d=-1.6-n*.69
          quad(paving(.94,d),paving(3.26,d),paving(3.26,d-.68),paving(.94,d-.68),'#b8afa0',true)
        }
        // Mixed flowering shrubs beside the steps, clear of the approach.
        for(const [x,d,r] of [[cut+.64,-1.05,.62],[W-.97,-2.54,.72],[W-2.18,-1.96,.48]]){
          const [a,,z]=p(x,0,d),y=ground(a,z)-Y
          for(let n=0;n<18;n++){
            const t=n*2.4,q=r*(.4+.16*(n%4)),u=x+q*Math.cos(t),v=d+q*Math.sin(t)
            const h=y+r*(.82+.15*(n%5))
            tri(p(x,y,d),p(u-.15,h-.12,v+.1),p(u+.14,h,v-.08),['#516031','#78813f','#7c8739'][n%3],true)
            if(n%3===1)put(u,h,v,.11,.09,.12,n%2?'#c05d60':'#e5aa98')
          }
        }
      }else{
        put(W*.69,.63,-.096,.8,.41,.055,'#3c4949')
        for(let n=-4;n<=4;n++)put(W*.69+n*.084,.63,-.14,.027,.42,.04,'#919794')
        for(const x of [W*.2,W*.7])put(x,1.34,-.16,x<W*.5?2.46:3.32,.085,.34,trim)
      }
      // Low ground cover, separated from the public sidewalk and shared driveway.
      for(let k=0;k<8;k++)for(let m=0;m<6;m++){
        if(porch&&k<4)continue
        const x=W*(k+.5)/8,d=-.43-m*.72,[a,,z]=p(x,0,d)
        put(x,ground(a,z)-Y-.035,d,W/8,.09,.72,porch?'#af9272':m?'#9d995f':'#785d45')
        if(m===0||porch&&(k+m)%3===0){
          const y=ground(a,z)-Y,r=porch?.49:.28
          for(let n=0;n<13;n++){
            const t=n*2.4,u=x+r*Math.cos(t),v=d+r*Math.sin(t)
            tri(p(x-.09,y,d),p(x+.09,y,d+.08),p(u,y+r*(1+n%4*.31),v),['#576634','#7d883f','#929b59'][n%3],true)
          }
        }
      }
    }
    replaceDefault(cell,h,{id:'derby/'+id,height:peak,draw,blockedAt})
  }
}
