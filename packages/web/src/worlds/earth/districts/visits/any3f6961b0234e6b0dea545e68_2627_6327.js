// OSM ways 311794179/180. Existing Gester House (SF YIMBY, Aug 2024)
// and Redfin MLS 41145057. Heights, back windows and planting extents inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const [X,Z]=frame.position(37.867,-122.264),yaw=.15,c=Math.cos(yaw),s=Math.sin(yaw)
  const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
  for(const apt of [false,true]){
    const expected=apt?[9.4,29.9,21.8,32.3]:[17.9,31.7,-4.5,18.3],hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const r=h.rim[0].map(local),x=r.map(p=>p[0]),z=r.map(p=>p[1])
      const limits=[Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)]
      if(limits.every((v,k)=>Math.abs(v-expected[k])<1.45))hits.push({cell,h,r,limits})
    }
    if(hits.length!==1)continue
    const {cell,h,r,limits:[W,E,N,S]}=hits[0]
    if(installed(h)||h.doors?.length||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor'.split(' ').some(k=>h[k]))continue
    const edges=r.map(([x,z],k)=>{
      const [u,v]=r[(k+1)%r.length],w=Math.hypot(u-x,v-z)
      return {x:(x+u)/2,z:(z+v)/2,w,a:Math.atan2(v-z,u-x)}
    }).filter(e=>e.w>.05)
    const door=N+(apt?3.1:6.4),H=apt?11.7:7.7
    const front=edges.find(e=>e.x>E-2.5&&Math.abs(Math.sin(e.a))>.97&&Math.abs(e.z-door)<e.w/2-.88)
    if(!front)continue
    const gap=(door-front.z)/Math.sin(front.a)
    function blockedAt(x,z){
      const [u,v]=local([x,z])
      return edges.some(e=>{
        const dx=u-e.x,dz=v-e.z,t=dx*Math.cos(e.a)+dz*Math.sin(e.a)
        if(e===front&&Math.abs(t-gap)<.86)return false
        return Math.abs(t)<e.w/2+.1&&Math.abs(dz*Math.cos(e.a)-dx*Math.sin(e.a))<.14
      })
    }
    const building=replaceDefault(cell,h,{id:'ellsworth/'+(apt?311794180:311794179),height:H,draw,blockedAt})
    building.pitched=false
    function draw(b,{box,tri,quad,ground}){
      const base=b.base??ground(X,Z),P=(x,z,y)=>[X+c*x+s*z,base+y,Z+c*z-s*x]
      const B=(x,z,y,w,d,h,k)=>box(...P(x,z,y),w,h,d,yaw,k)
      const wall=apt?'#dadedf':'#e4dfce',trim='#f5f2e7',iron='#303944',roof='#858786',glass='#526877'
      for(const e of edges){
        const A=(t,y,w,h,d,k)=>box(...P(e.x+t*Math.cos(e.a),e.z+t*Math.sin(e.a),y),w,h,d,yaw-e.a,k)
        function panel(start,end){
          const w=end-start,m=(start+end)/2
          if(w<.01)return
          A(m,H/2,w+.04,H,.17,wall)
          A(m,.22,w,.44,.21,'#aaa9a2')
          A(m,H-.1,w+.1,.2,apt?.23:.48,trim)
          const count=Math.floor(w/(apt?2.55:2.75))
          for(let n=0;n<count;n++){
            const t=start+(n+.5)*w/count
            for(const y of apt?[3.95,7,10.05]:[2.27,5.98]){
              const width=apt?1.72:1.37,ht=apt?1.14:1.66
              A(t,y,width+.16,ht+.15,.205,trim)
              A(t,y,width,ht,.23,glass)
              A(t,y,.055,ht,.26,trim)
              if(!apt){
                for(const f of [-.25,.25])A(t+width*f,y,.035,ht,.26,trim)
                for(const f of [-.23,.13,.36])A(t,y+ht*f,width,.035,.26,trim)
              }
              A(t,y-ht/2-.05,width+.22,.1,.31,trim)
            }
          }
        }
        if(e!==front)panel(-e.w/2,e.w/2)
        else{
          panel(-e.w/2,gap-.91);panel(gap+.91,e.w/2)
          if(!apt)A(gap,(H+2.85)/2,1.84,H-2.85,.17,wall)
          else A(gap,H-.35,1.84,.7,.19,wall)
          for(const f of [-1,1])A(gap+f*.99,1.49,.18,2.98,.49,trim)
          if(!apt){
            A(gap,3.03,2.42,.23,.67,trim)
            A(gap,2.75,1.82,.19,.24,glass)
          }
        }
      }
      const F=front.x+(door-front.z)*Math.cos(front.a)/Math.sin(front.a)
      const surface=(x,z)=>{const [u,,v]=P(x,z,0);return ground(u,v)-base}
      const stairs=apt?13:5,top=apt?2.36:.78
      // Build each tread down to the surveyed surface. Keep the passage between the rails open.
      const run=apt?.26:.32,end=F+stairs*run
      const rise=(top-surface(end,door))/stairs
      for(let k=0;k<stairs;k++){
        const x=F+(k+.5)*run,y=top-k*rise,g=Math.min(surface(x,door),y-.05)
        B(x,door,(y+g)/2,run+.01,2.08,y-g,apt?'#a6a6a2':'#a75d47')
        for(const side of [-1,1]){
          B(x,door+side,y+.43,.04,.04,.86,iron)
          B(x,door+side,y+.87,run+.02,.06,.06,iron)
        }
      }
      const walk=(x,z)=>P(x,z,surface(x,z)+.035)
      for(let x=end;x<end+1.95;x+=.5)
        quad(walk(x,door-1),walk(x,door+1),walk(x+.5,door+1),walk(x+.5,door-1),'#c5bdb0',true)
      if(apt){
        // Recess beyond the return landing, clear of the ground-floor passage.
        B(E-3.91,N+3,7.07,.14,2.86,9.2,'#414954')
        for(const side of [-1,1])B(E-2,N+3+side*1.29,7.07,3.8,.12,9.2,'#59616a')
        // Two return flights between galleries, with a half landing behind the stair screen.
        for(const level of [2.36,5.42]){
          B(E-3.25,N+3,level+1.53,1.06,2.14,.13,iron)
          for(const side of [-1,1])for(let k=0;k<9;k++){
            const x=E-.15-.29*k,z=N+3+side*.52
            const y=level+(side<0?k+1:17-k)*.17
            B(x,z,y,.3,.98,.09,iron)
            B(x,z+side*.45,y+.46,.035,.035,.92,iron)
            B(x,z+side*.45,y+.92,.31,.06,.06,iron)
          }
        }
        B((W+E)/2,(N+S)/2,H,(E-W)+.12,S-N+.12,.18,'#b7babc')
        B(E-.6,N+.94,6.3,2.6,1.88,12.6,'#738397')
        for(let y=.2;y<12.6;y+=.22)B(E+.72,N+.94,y,.05,1.89,.028,'#536371')
        B(E+.13,S-3,1.15,.07,5.5,2.3,'#272d35')
        for(let k=0;k<9;k++)B(E+.18,S-3,.2+.23*k,.035,5.45,.016,iron)
        for(const y of [2.36,5.42,8.48]){
          B((E+W)/2,N-.56,y,E-W,1.17,.17,'#9fa8ad')
          B((E+W)/2,N-1.1,y+1,E-W,.07,.07,iron)
          for(let x=W;x<E;x+=.29)B(x,N-1.1,y+.52,.035,.035,.99,iron)
          B(E+.49,N+3,y,1.14,2.3,.15,iron)
          B(E+1,N+3,y+1,.06,2.3,.07,iron)
          for(let z=N+1.9;z<N+4.15;z+=.19)B(E+1,z,y+.49,.03,.03,.98,iron)
        }
      }else{
        const l=W-.38,r=E+.38,n=N-.42,s=S+.42,m=(l+r)/2
        const a=P(l,n,H),b=P(r,n,H),d=P(l,s,H),f=P(r,s,H),p=P(m,n+6,H+1.85),q=P(m,s-6,H+1.85)
        tri(a,b,p,roof,true);tri(d,q,f,roof,true)
        quad(a,p,q,d,roof,true);quad(b,f,q,p,roof,true)
        B(F-.73,door,.72,1.46,1.8,.12,'#a75d47')
        for(const side of [-1,1]){
          B(F-.48,door+side*.88,1.73,.96,.08,1.9,'#853f39')
          B(F-.48,door+side*.83,2.13,.64,.025,.68,glass)
        }
        B(F,door,3.32,.42,.56,.48,trim)
        B(F,door,5.97,.21,1.95,1.25,glass)
        for(const z of [door-.4,door+.4])B(F,z,5.97,.24,.05,1.25,trim)
      }
      const beds=apt?[[E+2,N+.93,1.55]]:[[E+1.9,N+2.2,3.7],[E+2.15,door+6.8,10.6]]
      for(const [x,z,len] of beds){
        const g=surface(x,z)
        B(x,z,g+.015,2.8,len,.045,'#849553')
        for(let t=-len/2+.35;t<len/2;t+=.69){
          const y=surface(x,z+t)
          const u=x-.55+.09*Math.sin(7*t),v=z+t,h=.76+.15*Math.cos(5*t)
          const leaf=(i,r,a)=>P(u+r*Math.cos(i),v+.86*r*Math.sin(i),y+a)
          for(let k=0;k<7;k++){
            const a=k*2*Math.PI/7,b=(k+1)*2*Math.PI/7
            const l=leaf(a,.59,h*.53),r=leaf(b,.59,h*.53)
            quad(leaf(a,.34,-.07),leaf(b,.34,-.07),r,l,'#415b34',true)
            tri(l,r,P(u+.09,v,y+h),['#648041','#758e48','#536f38'][k%3],true)
          }
          if(!apt&&Math.cos(4*t)>.1){
            B(u+.35,v,y+h*.8,.11,.13,.1,'#c87972')
            B(u+.27,v+.15,y+h*.85,.09,.09,.08,'#e3a585')
          }
        }
      }
    }
  }
}
