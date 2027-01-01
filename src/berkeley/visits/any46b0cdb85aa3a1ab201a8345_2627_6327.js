// Blake at Ellsworth. Corners © OpenStreetMap contributors (ODbL).
// Esri imagery 19/84085/202484, Zillow 2239 Blake and Apartments.com 2526
// Ellsworth. Eave heights, back windows and porch dimensions inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  const houses=[...new Set(cells.flatMap(c=>c.houses))]
  for(const [way,a,b,c,d,e,f] of [
    [819915151,39072,-32595,39219,-31447,37221,-32213],
    [819915692,39096,-30841,39200,-29896,37261,-30516]
  ]){
    const pos=(p,q)=>frame.position(37.86+p/1e7,-122.26+q/1e7)
    const [x,z]=pos(a,b),[u,v]=pos(c,d),[l,r]=pos(e,f)
    const W=Math.hypot(u-x,v-z),D=Math.hypot(l-x,r-z)
    const C=(u-x)/W,S=(v-z)/W,angle=-Math.atan2(S,C)
    const local=([p,q])=>[(p-x)*C+(q-z)*S,(q-z)*C-(p-x)*S]
    const matched=houses.filter(h=>h.rim?.length===1&&
      [[0,0],[W,0],[0,D],[W,D]].every(([m,n])=>h.rim[0].some(p=>{
        const [s,t]=local(p)
        return Math.hypot(m-s,n-t)<.8
      })))
    if(matched.length!==1)continue
    const h=matched[0],cell=cells.find(c=>c.houses.includes(h))
    if(preserved(h)||h.doors?.length||h.id!=null&&String(h.id)!==String(way)||
      [h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
      'authored model campusArt draw claimed owner reserved hidden part plan edited planOnly colonnade mappedCanopy mappedPost reconstruction profile surveyHeight tiered lift roofHeight shape entryId reviewedShell residence entry arrivalDoor'.split(' ').some(k=>h[k]))continue
    const east=way===819915692,height=east?6.6:6.05,id='blake-ellsworth/'+way
    // Front coordinates run left to right when viewed from the sidewalk.
    const A=east?D:W,B=east?W:D,door=east?A*.49:3.2
    const plan=(s,t)=>east?[W-t,D-s]:[s,D-t]
    const porch=east?1.05:1.65
    const depth=east?1.16:2.5
    function blockedAt(px,pz){
      const [m,n]=local([px,pz]),s=east?D-n:m,t=east?W-m:D-n
      if(t<0&&s>=0&&s<=A){
        const gap=Math.abs(s-door)
        if(!east&&Math.abs(t+depth)<.11&&gap>1.16)return true
        if(!east&&t>-.8&&Math.abs(s-7.25)<1.75)return true
        if(east&&t>-.85&&(Math.abs(s-3.05)<.47||Math.abs(gap-1.83)<.26))return true
        if(t>-depth&&Math.abs(gap-1.02)<.08)return true
      }
      if(s<-.14||s>A+.14||t<-.14||t>B+.14)return false
      if(Math.abs(s-door)<.67&&t<porch+.2)return false
      return Math.min(s,A-s,t,B-t)<.14||
        (t<porch&&Math.abs(Math.abs(s-door)-1.15)<.13)
    }
    function draw(b,{box,quad,ground}){
      const tri=(a,b,c,color)=>quad(a,b,c,c,color)
      const Y=b.base,H=b.eave-Y
      const pt=(m,n,y)=>[x+C*m-S*n,Y+y,z+S*m+C*n]
      const front=(s,t,y)=>pt(...plan(s,t),y)
      const yaw=angle+(east?Math.PI/2:0)
      const slab=(s,t,y,w,d,h,col)=>box(...front(s,t,y),w,h,d,yaw,col)
      const trim=east?'#d3c2a5':'#eeeae2',wall=east?'#ede9dc':'#566575'
      const roof=east?'#74716b':'#454955',glass='#354654',dark='#393431'
      const sill=east ? .42:1.42
      const top=sill+2.45
      // Separate wall panels leave the entrance open through the shell.
      slab(A/2,B,H/2-.35,A,.16,H+.7,wall)
      for(const s of [0,A])slab(s,B/2,H/2-.35,.16,B,H+.7,wall)
      for(const [p,q] of [[0,door-1.15],[door+1.15,A]]){
        // The second Blake arch opens onto the shared raised porch.
        if(!east&&p===0){
          slab(q/2,porch,top/2,q,.16,top,wall)
          slab(q/2,0,(H+top)/2,q,.16,H-top,wall)
          slab(q/2,porch/2,sill/2,q,porch,sill,trim)
          for(let s=.29;s<q;s+=.16)slab(s,.04,sill+.41,.045,.06,.82,dark)
          slab(q/2,.04,sill+.83,q,.09,.08,dark)
        }else slab((p+q)/2,0,H/2-.35,q-p,.16,H+.7,wall)
        for(let y=!east&&p===0?top:.18;y<H;y+=.23)slab((p+q)/2,-.088,y,q-p,.024,.022,east?'#dad6c9':'#4d5b6b')
      }
      slab(door,0,(H+top)/2,2.3,.16,H-top,wall)
      for(const side of [-1,1]){
        slab(door+side*1.15,porch/2,top/2,.16,porch,top,trim)
        slab(door+side*.91,porch,top/2,.46,.16,top,east?'#803e2b':'#413733')
        slab(door+side*.92,porch-.1,sill+1.62,.3,.04,.75,glass)
      }
      slab(door,porch/2,sill-.1,2.3,porch,.2,trim)
      const steps=east?3:8
      for(let k=0;k<steps;k++){
        const y=sill*(steps-k)/steps,t=-.16-.3*k
        slab(door,t,y/2-.15,2.13,.31,y+.3,'#a39d91')
        for(const side of [-1,1]){
          slab(door+side*1.02,t,y+.4,.045,.045,.8,dark)
          slab(door+side*1.02,t,y+.8,.07,.33,.075,dark)
        }
      }
      if(east){
        slab(door,-.38,top+.22,4.15,.95,.5,trim)
        for(const side of [-1,1])slab(door+side*1.83,-.38,top/2,.42,.84,top,trim)
        slab(3.05,-.26,4.35,.84,.65,8.7,trim)
        slab(3.05,-.26,8.72,1,.76,.18,dark)
      }else{
        for(const center of [1.16,door]){
          const radius=center===door?1.12:.86
          for(let k=0;k<16;k++){
            const edge=(a,rad)=>front(center+rad*Math.cos(a),-.17,top-1+rad*Math.sin(a))
            const a=k*Math.PI/16,b=(k+1)*Math.PI/16
            quad(edge(a,radius),edge(b,radius),edge(b,radius+.14),edge(a,radius+.14),trim)
          }
        }
        for(const s of [.26,2.08,4.34])slab(s,-.15,(top-1+sill)/2,.18,.25,top-1-sill,trim)
        slab(7.25,-.38,2.5,3.45,.78,3.85,wall)
        for(const y of [.62,1.48,4.42])slab(7.25,-.43,y,3.73,.93,.16,trim)
      }
      function windowAt(s,t,y,w,h,side=0){
        const panel=(ds,depth,dy,width,height,col)=>{
          if(side)slab(s+side*depth,t+ds,y+dy,.055,width,height,col)
          else slab(s+ds,t+(t===B?depth:-depth),y+dy,width,.055,height,col)
        }
        panel(0,.12,0,w+.2,h+.2,trim)
        panel(0,.16,0,w,h,glass)
        panel(0,.2,.14,w,.055,trim)
        panel(0,.2,-h/2-.1,w+.31,.105,trim)
      }
      for(const y of east?[1.66,4.7]:[.73,2.96]){
        for(const s of east?[1.4,5.3,7.1,13.2,15,18.9]:[5.99,7.23,8.47])
          windowAt(s,east?0:-.75,y,east?1.12:.96,!east&&y<1 ? .57:1.64)
        for(let s=1.6;s<A-1;s+=3.25)windowAt(s,B,y,1.07,east?1.52:y<1 ? .54:1.6)
        for(const side of [-1,1])for(let t=1.42;t<B-1;t+=east?2.54:3.47)
          windowAt(side<0?0:A,t,y,1.16,!east&&y<1 ? .52:1.54,side)
      }
      // Long roof ridge parallels Ellsworth. A cross gable crowns the east porch.
      const rise=east?2.7:3.13
      for(const m of [-.36,W+.36]){
        quad(pt(m,-.4,H),pt(m,D+.4,H),pt(W/2,D+.4,H+rise),pt(W/2,-.4,H+rise),roof)
        box(...pt(m,D/2,H),.18,.22,D+.8,angle,trim)
      }
      for(const n of [0,D]){
        tri(pt(0,n,H),pt(W,n,H),pt(W/2,n,H+rise),wall)
        box(...pt(W/2,n,H),W+.65,.19,.4,angle,trim)
      }
      if(east){
        for(const k of [-1,1])quad(front(door+k*3,-.45,H),front(door+k*3,4,H),
          front(door,4,H+2.65),front(door,-.45,H+2.65),roof)
        tri(front(door-3,-.22,H),front(door+3,-.22,H),front(door,-.22,H+2.65),wall)
      }
      for(const k of [-1,1])windowAt((east?door:A/2)+k*.52,east?-.22:0,H+1.01,.74,1.04)
      for(const [p,q] of [[0,door-1.16],[door+1.16,A]]){

        const [px,,pz]=front((p+q)/2,-depth/2,0)
        const grade=typeof ground==='function'?ground(px,pz):Y
        slab((p+q)/2,-depth/2,Number.isFinite(grade)?grade-Y-.04:-.04,q-p,depth,.1,'#788052')
        if(!east)for(const y of [.2,1.01])slab((p+q)/2,-depth,y,q-p,.05,.055,dark)
        if(!east)for(let s=p;s<q;s+=.16)slab(s,-depth,.56,.033,.04,1.13,dark)
      }
    }
    const built=replaceDefault(cell,h,{id,height,draw,blockedAt})
    built.levels=2
    built.pitched=false
    // Small deciduous trees in the front strips. Positions inferred from
    // listing photos. Keep surveyed planting and use the district renderer.
    const [m,n]=plan(east?6.3:5.1,east?-.78:-1.87)
    const X=x+C*m-S*n,Z=z+S*m+C*n
    const target=data.cells.get(Math.floor(X/128)+','+Math.floor(Z/128))??cell
    if(target.trees&&!cells.some(c=>c.trees?.some(([a,b])=>Math.hypot(a-X,b-Z)<3)))
      target.trees=[...target.trees,[X,Z,'mapped',{kind:'tree_round_a',height:east?4.6:3.8,evergreen:false}]]
  }
}
