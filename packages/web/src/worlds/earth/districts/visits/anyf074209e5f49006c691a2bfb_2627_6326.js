import {replaceDefault} from '../outline.js'

// OSM contributors. Virginia and Euclid street views and aerial.
// Side and rear bays, landing heights and planting depths are inferred.
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,court] of [[826209440,37.877596,-122.260946,true],[826209441,37.877405,-122.260919,false]]){
    const [x,z]=frame.position(lat,lon),hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(Math.hypot(h.x-x,h.z-z)>3||h.rim?.length!==1||h.direct&&String(h.id)!==String(id))continue
      const r=h.rim[0],span=k=>Math.max(...r.map(p=>p[k]))-Math.min(...r.map(p=>p[k]))
      if(Math.abs(span(0)-(court?30.5:23.2))<2&&Math.abs(span(1)-(court?21:15.9))<2&&(!court||r.length>=8))hits.push([cell,h])
    }
    if(hits.length!==1)continue
    const [cell,h]=hits[0]
    if(h.hidden||h.tiered||h.lift||h.campusArt||h.reconstruction||h.model||h.profile||h.draw||h.edited||h.entryId||h.part||h.planOnly||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
    const rim=h.rim[0],floors=court?2:3,height=floors*3.08+.48
    // A wall frame has its positive depth outside, even along the courtyard.
    const inside=(x,z)=>{
      let yes=false
      for(let k=0,l=rim.length-1;k<rim.length;l=k++){
        const [a,b]=rim[l],[c,d]=rim[k]
        if((b>z)!==(d>z)&&x<a+(c-a)*(z-b)/(d-b))yes=!yes
      }
      return yes
    }
    const edges=[]
    rim.forEach(([x,z],k)=>{
      const [a,b]=rim[(k+1)%rim.length],w=Math.hypot(a-x,b-z)
      if(w<.01)return
      let u=(a-x)/w,v=(b-z)/w
      const cx=(a+x)/2,cz=(b+z)/2
      if(inside(cx-v*.04,cz+u*.04)){u=-u;v=-v}
      edges.push({cx,cz,u,v,w})
    })
    const entry=edges.filter(e=>court?e.u<-.9&&e.w>3&&e.w<7:e.u<-.9&&e.w>15).sort((a,b)=>b.cz-a.cz)[0]
    if(!entry)continue
    const blockedAt=(x,z)=>edges.some(e=>{
      const dx=x-e.cx,dz=z-e.cz,t=dx*e.u+dz*e.v
      return Math.abs(dz*e.u-dx*e.v)<.16&&Math.abs(t)<e.w/2+.08&&!(e===entry&&Math.abs(t)<.82)
    })
    function draw(b,{box}){
      const wall=court?'#b5aea3':'#efeade',trim=court?'#514f46':'#858677',glass='#50636a'
      const base=b.base
      // Horizontal roof strips follow the surveyed recesses without spanning the court.
      const levels=[...new Set(rim.map(p=>p[1]))].sort((a,b)=>a-b)
      for(let k=1;k<levels.length;k++){
        const low=levels[k-1],n=Math.ceil((levels[k]-low)/.22),d=(levels[k]-low)/n
        for(let m=0;m<n;m++){
          const z=low+(m+.5)*d,xs=[]
          rim.forEach(([x,y],q)=>{
            const [a,c]=rim[(q+1)%rim.length]
            if((y>z)!==(c>z))xs.push(x+(a-x)*(z-y)/(c-y))
          })
          xs.sort((a,b)=>a-b)
          for(let l=1;l<xs.length;l+=2)box((xs[l]+xs[l-1])/2,base+height-.16,z,xs[l]-xs[l-1],.17,d+.003,0,court?'#cbc7bb':'#deded7')
        }
      }
      for(const e of edges){
        const {cx,cz,u,v,w}=e,half=w/2,angle=-Math.atan2(v,u)
        const put=(t,y,s,a,b,d,c)=>box(cx+u*t-v*s,base+y,cz+v*t+u*s,a,b,d,angle,c)
        const east=v<-.9,north=u<-.9
        const fire=!court&&east,front=court&&north&&w>7
        const solid=(t,a)=>put(t,height/2-.35,-.09,a,height+.7,.2,wall)
        if(e===entry){
          for(const s of [-1,1]){
            solid(s*(half+.86)/2,half-.86)
            put(s*.87,1.2,.04,.095,2.4,.14,trim)
            put(s*.84,1.17,-.37,.08,2.34,.7,wall)
          }
          put(0,(height+2.35)/2,-.09,1.72,height-2.35,.2,wall)
          put(0,2.42,.26,2.1,.13,.86,trim)
          put(0,.04,.04,1.76,.08,1.7,'#ada594')
        }else solid(0,w)
        put(0,height-.05,court?.28:0,w+.12,.14,court?.9:.28,trim)
        put(0,.19,.03,w,.32,.1,'#989489')
        if(w<2.5)continue
        const count=front?2:fire?4:Math.max(1,Math.round(w/3.45))
        for(let f=0;f<floors;f++){
          const y=1.75+3.08*f
          for(let k=0;k<count;k++){
            const t=front?(k?1:-1)*(half-1.14):fire?[-.434,-.188,.188,.434][k]*w:((k+.5)/count-.5)*w
            if(e===entry&&Math.abs(t)<1.7)continue
            const a=Math.min(1.57,w/count*.66)
            put(t,y,.035,a+.14,1.59,.09,trim)
            put(t,y,.092,a,1.45,.035,glass)
            put(t,y,.128,.045,1.48,.045,'#d6d3c6')
            put(t,y-.78,.14,a+.2,.075,.26,trim)
            if(fire&&Math.abs(t)>w*.3)put(t,y+.87,.35,a+.48,.11,.78,'#d8d4bb')
          }
        }
        if(front){
          put(0,3.3,.04,w,.07,.09,trim)
          put(0,.18,1.42,w,.26,2.55,'#728344')
          put(0,.28,2.7,w,.56,.18,'#bdb7a9')
          for(let k=0;k<10;k++){
            const t=(k/10-.45)*w,H=.65+Math.sin(Math.PI*k/10)*.89
            put(t,.32+H/2,1.06,w*.105,H,.95,k%2?'#415d33':'#364e2c')
            put(t,H+.37,1.06,w*.082,.19,.72,'#54703d')
          }
        }
        if(fire||court&&e===entry){
          const metal=court?'#423f39':'#bcb9ac'
          for(let f=1;f<floors;f++){
            const y=f*3.08+.14
            put(0,y,.67,3.55,.12,1.35,metal)
            put(0,y+1,1.32,3.55,.052,.06,metal)
            for(let t=-1.72;t<1.74;t+=.19)put(t,y+.5,1.32,.028,1,.028,metal)
            if(court||f>1)for(let k=0;k<17;k++){
              const t=court?1.14:1.45-k*.18,s=court?1.42+k*.264:1.87,Y=y-k*3.08/17
              put(t,Y,s,court?1.04:.21,.09,court?.28:.86,metal)
              for(const side of [-1,1])put(t+(court?side*.49:0),Y+.48,s+(court?0:side*.4),.04,1,.04,metal)
            }
          }
          if(fire){
            for(const t of [-.29,.29])put(t,8.12,.53,.046,4.55,.05,metal)
            for(let k=0;k<15;k++)put(0,6.2+k*.29,.53,.61,.035,.04,metal)
            for(let k=-2;k<=2;k++)put(k*2.58,.018,3.7,.085,.025,5.05,'#e1dfd0')
          }
        }
      }
    }
    replaceDefault(cell,h,{id:'berkeley-'+id,height,draw,blockedAt})
  }
}
