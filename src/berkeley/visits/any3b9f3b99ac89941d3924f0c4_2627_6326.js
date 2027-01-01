// OSM ways, Esri aerial and Hilgard Street View (March 2025).
// Le Roy is screened. Its openings, height and garden are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,W,D] of [
    ['826209156',37.8788214,-122.2586829,10.34,9.84],
    ['826209136',37.8786989,-122.2586289,9.52,11.16]
  ]){
    const front=id==='826209156', H=front?4.55:5.9
    const [X,Z]=frame.position(lat,lon), yaw=.18,c=Math.cos(yaw),s=Math.sin(yaw)
    const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
    const pos=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const p=h.rim[0].map(local),x=p.map(a=>a[0]),z=p.map(a=>a[1])
      if([Math.min(...x),Math.max(...x)-W,Math.min(...z),Math.max(...z)-D].every(a=>Math.abs(a)<.95))hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.part||h.lift||h.tiered||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
      h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
      h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const door=front?5.13:4.4, recess=front?2.25:.82
    const outline=[[0,0],[door-.94,0],[door-.94,recess],[door+.94,recess],[door+.94,0],[W,0],[W,D],
      ...(front?[[0,D]]:[[3.18,D],[3.18,4.9],[0,4.9]])]
    function blockedAt(x,z){
      const [u,v]=local([x,z])
      return outline.some(([a,b],n)=>{
        const [e,f]=outline[(n+1)%outline.length]
        if(b===recess&&f===recess&&Math.abs(u-door)<.73)return false
        return Math.hypot(u-Math.max(Math.min(a,e),Math.min(u,Math.max(a,e))),
          v-Math.max(Math.min(b,f),Math.min(v,Math.max(b,f))))<.12
      })
    }
    function draw(B,{box,tri,ground}){
      const cream=front?'#e3d8bf':'#cfaf91',iron='#283331',glass='#526765',tile='#985e45'
      const point=(u,v,y)=>{const [x,z]=pos(u,v);return [x,B.base+y,z]}
      const slab=(u,v,y,w,d,t,color)=>box(...point(u,v,y+t/2),w,t,d,yaw,color)
      const grade=(u,v)=>ground(...pos(u,v))-B.base
      const face=(a,b,d,color)=>tri(point(...a),point(...b),point(...d),color,true)
      const panel=(a,b,d,e,color)=>{face(a,b,d,color);face(a,d,e,color)}
      function wall(a,b,y,t){if(b>a)slab((a+b)/2,0,y,b-a,.18,t,cream)}
      function windowBay(u,r,top,arched){
        const y=1.67,k=top-(arched?r:0)
        wall(u-r,u+r,-1.6,y+1.6)
        slab(u,.02,y,2*r,.045,k-y,glass)
        for(const a of [-1,0,1])slab(u+a*r,-.045,y,.052,.08,k-y,iron)
        for(let l=y;l<=k;l+=.52)slab(u,-.04,l,2*r,.06,.036,iron)
        slab(u,-.07,y-.08,2*r+.16,.24,.08,iron)
        if(!arched){wall(u-r,u+r,k,H-k);slab(u,-.05,k,2*r,.09,.07,iron);return}
        for(let n=0;n<16;n++){
          const arc=(i,R,v)=>[u+R*Math.cos(i*Math.PI/16),v,k+R*Math.sin(i*Math.PI/16)]
          const a=arc(n,r,-.09),b=arc(n+1,r,-.09)
          panel(a,b,[b[0],-.09,H],[a[0],-.09,H],cream)
          panel(a,b,arc(n+1,r,.06),arc(n,r,.06),'#bfaf94')
          panel(arc(n,r,.06),arc(n+1,r,.06),[b[0],.06,H],[a[0],.06,H],cream)
          face([u,.02,k],arc(n,r,.02),arc(n+1,r,.02),glass)
          panel(arc(n,r,-.1),arc(n+1,r,-.1),arc(n+1,r-.055,-.1),arc(n,r-.055,-.1),iron)
        }
      }
      let edge=0
      for(const [u,r,t] of front?[[1.22,.42,3.45],[2.42,.66,3.87],[3.61,.42,3.45],[8.14,.82,3.68]]:[[1.85,.81,2.96],[7.25,1,2.96]]){
        if(edge<door&&u>door){wall(edge,door-.94,-1.6,H+1.6);edge=door+.94}
        wall(edge,u-r,-1.6,H+1.6);windowBay(u,r,t,front&&u<door);edge=u+r
      }
      wall(edge,W,-1.6,H+1.6)
      for(let n=0;n<outline.length;n++){
        const [a,b]=outline[n],[e,f]=outline[(n+1)%outline.length]
        if(b===f&&(b===0||b===recess))continue
        slab((a+e)/2,(b+f)/2,-1.6,Math.abs(a-e)||.17,Math.abs(b-f)||.17,H+1.6,cream)
      }
      const floor=front?1.06:.36
      slab(door,recess,floor+2.28,1.9,.2,H-floor-2.28,cream)
      slab(door,recess/2,-1.6,1.88,recess,floor+1.54,cream)
      slab(door,recess/2,floor-.06,1.88,recess,.06,tile)
      for(const side of [-1,1]){
        slab(door+side*.83,recess,-1,.22,.22,floor+3.28,cream)
        slab(door+side*.36,recess+.09,floor,.69,.055,2.25,'#43534a')
        slab(door+side*.36,recess+.05,floor+.95,.51,.04,1.1,glass)
      }
      const bottom=grade(door,-1.6),steps=Math.max(2,Math.ceil((floor-bottom)/.17))
      for(let n=0;n<steps;n++){
        const v=-.27*(n+.5),y=floor-(floor-bottom)*n/steps
        const foot=Math.min(y-.18,grade(door,v)-.24)
        slab(door,v,foot,1.76,.27,y-foot-.05,'#85503e')
        slab(door,v,y-.05,1.8,.29,.05,tile)
        for(const side of [-1,1]){
          slab(door+side*.84,v,y,.04,.04,.83,iron)
          const x=door+side*.84,dy=(floor-bottom)/steps
          for(const offset of [-.03,.03]){
            const a=x+offset
            panel([a,v+.135,y+.8+dy/2],[a,v-.135,y+.8-dy/2],
              [a,v-.135,y+.86-dy/2],[a,v+.135,y+.86+dy/2],iron)
          }
          panel([x-.03,v+.135,y+.86+dy/2],[x+.03,v+.135,y+.86+dy/2],
            [x+.03,v-.135,y+.86-dy/2],[x-.03,v-.135,y+.86-dy/2],iron)
        }
      }
      if(front){
        // Short paved approach and paired planting beds follow the sidewalk grade.
        for(let n=0;n<6;n++){
          const v=-steps*.27-.18-.36*n
          for(const side of [-1,1]){
            const x=door+side*.39
            slab(x,v,grade(x,v)-.094,.77,.352,.12,'#b4a394')
          }
        }
        for(const x of [2,8.3]){
          for(let n=0;n<8;n++){
            const u=x+(n-3.5)*.45
            slab(u,-2.91,grade(u,-2.91)-.12,.446,.14,.27,'#a3765b')
          }
        }
        slab(W/2,D/2,H-.29,W,D,.14,'#8c8980')
        for(const v of [0,D])slab(W/2,v,H,W+.1,.24,.08,cream)
        for(const u of [0,W])slab(u,D/2,H,.24,D,.08,cream)
      }else{
        function hip(a,b,v,d,rise){
          const A=[a,v,H],C=[b,v,H],E=[b,d,H],F=[a,d,H]
          const P=[(a+b)/2,v+1.8,H+rise],Q=[(a+b)/2,d-1.8,H+rise]
          face(A,C,P,'#996f54');face(F,E,Q,'#875f4e')
          panel(A,F,Q,P,'#886854');panel(C,E,Q,P,'#a47d5f')
        }
        hip(3.02,W+.15,-.16,D+.15,1.3);hip(-.15,3.2,-.15,5,.7)
        for(const u of [1.65,4.4,7.35]){
          slab(u,-.12,3.55,1.5,.1,1.58,iron)
          for(const q of [-.34,.34])slab(u+q,-.19,3.64,.61,.06,1.4,glass)
        }
      }
      for(const u of [0,W])for(const v of [2.4,4,...(u||front?[7.1,8.6]:[])]){
        slab(u,v,1.6,.22,1.1,1.64,iron)
        slab(u,v,1.68,.24,.97,1.47,glass)
      }
      // Layered strap foliage along the entry, clear of the stair.
      for(let k=0;k<(front?25:7);k++){
        const u=.3+(k*2.37)%(W-.6),v=front?-.55-(k%4)*.64:-.42
        if(Math.abs(u-door)<1.45)continue
        const y=grade(u,v)
        for(let n=0;n<13;n++){
          const a=n*2.4+k,dx=Math.cos(a),dz=Math.sin(a),t=.4+(n%5)*.15
          const l=[u+dx*.24-dz*.065,v+dz*.24+dx*.065,y+t*.72]
          const r=[u+dx*.24+dz*.065,v+dz*.24-dx*.065,y+t*.72]
          const green=['#506437','#829450','#68764a'][n%3]
          face([u,v,y-.04],l,r,green);face(l,r,[u+dx*.51,v+dz*.51,y+t],green)
        }
      }
    }
    replaceDefault(cell,h,{id,height:H+(front?.08:1.3),draw,blockedAt})
  }
}
