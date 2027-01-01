// Walnut St west side, OSM ways 309371000 and 309371008.
// Google aerial 37.877886,-122.26815 and March 2025 Street View looking west.
// Side/rear openings, roof rises, garden species and concealed thresholds inferred.
import { installed, replaceDefault } from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  // Exact building rings from 14/2627/6326. Allow a rotated first vertex.
  for(const [way,lat,lon,ring] of [
    [309371000,37.877826,-122.268153,[[1819,3403],[1791,3405],[1790,3385],[1818,3383]]],
    [309371008,37.87794,-122.268169,[[1787,3359],[1814,3357],[1815,3376],[1788,3377],[1788,3368],[1783,3369],[1783,3361],[1787,3361]]]
  ]){
    const expected=ring.map(([x,y])=>frame.position(
      Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,
      (i+x/4096)*360/16384-180))
    const [cx,cz]=frame.position(lat,lon), hits=[]
    // Walnut runs a little west of north. Project the live outline onto its axes.
    const a=Math.atan(.067), c=Math.cos(a), s=Math.sin(a)
    const local=(x,z)=>[-s*(x-cx)-c*(z-cz),c*(x-cx)-s*(z-cz)]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const p=h.rim?.[0]
      if(h.rim?.length===1&&p.length===ring.length&&
        expected.every(([x,z])=>p.some(([u,v])=>Math.hypot(u-x,v-z)<.32)))hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    const pts=expected.map(p=>local(...p))
    const u=pts.slice(0,4).map(p=>p[0]),v=pts.slice(0,4).map(p=>p[1])
    const l=Math.min(...u),r=Math.max(...u),f=Math.max(...v),back=Math.min(...v)
    const annex=back-Math.min(...pts.map(p=>p[1]))
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
      h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const gray=way===309371008,w=(r-l)/2,m=(r+l)/2,D=f-back,door=w*.52
    const at=(u,v)=>[cx-s*(u+m)+c*(v+f),cz-c*(u+m)-s*(v+f)]
    const height=gray?8.55:8.2, yard=gray?5.2:4.55
    function blockedAt(x,z){
      const [p,q]=local(x,z),u=p-m,v=q-f,t=Math.abs(u-door)
      if(Math.abs(u)<w+.13&&Math.abs(v)<.17&&t>.65)return true
      if(gray&&v<-D-.1&&v>-D-annex-.15&&u>-.2&&u<3.8)return true
      if(gray&&u>-door-1.5&&u<-door+1.5&&v>0&&v<.84)return true
      if(Math.abs(v+D)<.17&&Math.abs(u)<w+.1)return true
      if(Math.abs(Math.abs(u)-w)<.16&&v<0&&v>-D)return true
      if(t<.8&&Math.abs(v+.72)<.14||Math.abs(t-.73)<.1&&v<0&&v>-.72)return true
      if(Math.abs(t-1.46)<.13&&Math.abs(v-1.23)<.16)return true
      if(gray)return Math.hypot(u-w+.48,v-2.5)<.43||Math.abs(t-.81)<.09&&v>1.25&&v<3.25
      return Math.abs(v-yard)<.12&&u>-w+1.35&&u<w||Math.abs(u-w)<.12&&v>0&&v<yard
    }
    function draw(b,{box,tri,ground,T,parent}){
      const y=b.base, e=b.eave-1.75, floor=y+(gray?1.07:.42), H=e-floor
      const wall=gray?'#818b89':'#edd298',rim=gray?'#f3f0dc':'#985e43'
      const roof=gray?'#424751':'#827368',wood=gray?'#444744':'#94583d',glass='#455562'
      const put=(u,v,bottom,width,high,depth,color)=>{
        const [x,z]=at(u,v)
        if(width>0&&high>0&&depth>0)box(x,bottom+high/2,z,width,high,depth,Math.PI/2+a,color)
      }
      const grade=(u,v)=>ground(...at(u,v))
      const point=(u,v,h)=>{const [x,z]=at(u,v);return [x,h,z]}
      const low=Math.min(y,...[-w,w].flatMap(u=>[grade(u,0),grade(u,-D)]))-.32
      put(0,-D/2,low,2*w,floor-low,D,'#a49a87')
      put(0,-D,floor,2*w,H,.18,wall)
      if(gray){
        // Projecting rear service bay, with a shallow cap below the main hip.
        put(1.73,-D-annex/2,low,3.72,e-low-.37,annex,wall)
        put(1.73,-D-annex/2,e-.37,3.93,.15,annex+.25,roof)
        put(1.73,-D-annex-.06,floor+.82,1.42,1.27,.14,rim)
        put(1.73,-D-annex-.15,floor+.9,1.24,1.11,.05,glass)
        for(let k=0;k<6;k++){
          const top=floor+.78-(floor-grade(door,3.1))*k/7
          for(const side of [-1,1])put(door+side*.81,1.61+k*.27,top-.08,.075,.1,.3,wood)
        }
      }
      for(const side of [-1,1]){
        put(side*w,-D/2,floor,.18,H,D,wall)
        for(let n=0;n<3;n++)for(const level of [0,1]){
          const z=-D*(n+1)/4,h=floor+.8+level*H/2
          put(side*(w+.1),z,h,.13,1.43,1.19,rim)
          put(side*(w+.18),z,h+.09,.06,1.24,1,glass)
          put(side*(w+.22),z,h+.81,.06,.055,1,rim)
        }
        put(side*(w+.2),-D/2,e-.17,.43,.18,D+.76,rim)
        put((side*w+door+side*.72)/2,0,floor,w-side*door-.72,H,.2,wall)
        put(door+side*.72,-.36,floor,.13,2.35,.74,wood)
        put(door+side*1.46,1.23,grade(door+side*1.46,1.23)-.1,.15,floor+H/2-grade(door+side*1.46,1.23)+.1,.15,wood)
      }
      put(door,0,floor+2.33,1.45,H-2.33,.2,wall)
      put(door,-.72,floor,1.47,2.35,.14,wood)
      put(door,-.63,floor+.12,1.15,2.09,.08,'#704329')
      put(door,-.57,floor+1.16,.88,.84,.04,glass)
      put(door,.65,floor-.15,3.13,.15,1.52,'#b4ab96')
      put(door,.68,floor+H/2-.18,3.25,.18,1.62,rim)
      const steps=gray?7:3
      for(let n=0;n<steps;n++){
        const v=1.48+n*.27,g=grade(door,v)
        put(door,v,g-.1,1.56,(floor-g)*(1-n/steps)+.1,.29,'#b9ad98')
        if(gray)for(const k of [-.81,.81])put(door+k,v,g,.05,(floor-g)*(1-n/steps)+.78,.05,wood)
      }
      function sash(u,v,z,W){
        const out=v<0?-1:1
        put(u,v,z,W+.17,1.57,.18,rim)
        put(u,v+out*.11,z+.08,W,1.39,.05,glass)
        put(u,v+out*.16,z+.95,W,.055,.06,rim)
        put(u,v+out*.17,z-.03,W+.3,.09,.28,rim)
        for(let n=1;n<4;n++)put(u+W*(n/4-.5),v+out*.15,z+.08,.035,1.4,.055,rim)
      }
      if(gray)put(-door,.29,floor,2.98,2.62,.62,wall)
      for(const level of [0,1]){
        sash(-door,gray&&!level?.64:.14,floor+.61+level*H/2,gray?1.65:1.83)
        for(const u of (gray?[-door]:[-door,door]))sash(u,-D-.14,floor+.6+level*H/2,1.35)
      }
      sash(door,.14,floor+H/2+(gray?.6:.16),1.58)
      if(!gray){
        for(let n=0;n<=18;n++)put(door-1.46+n*2.92/18,1.27,floor+H/2,.055,1,.06,wood)
        put(door,1.27,floor+H/2+.96,3.1,.1,.1,wood)
        for(const k of [-1,1]){
          put(door+k*1.46,.69,floor+H/2+.96,.1,.1,1.35,wood)
          for(let n=0;n<8;n++)put(door+k*1.46,.11+n*.15,floor+H/2,.055,.97,.055,wood)
        }
      }
      for(const v of [.18,-D-.18])put(0,v,e-.16,2*w+.78,.17,.4,rim)
      const peak=b.eave,A=point(-w-.4,.4,e),B=point(w+.4,.4,e)
      const C=point(w+.4,-D-.4,e),E=point(-w-.4,-D-.4,e)
      const R=point(0,-w,peak),S=point(0,-D+w,peak)
      for(const face of [[A,B,R],[B,C,S],[B,S,R],[C,E,S],[E,A,R],[E,R,S]])tri(...face,roof,true)
      if(!gray){
        put(0,-1.48,e+.21,1.74,.89,1.88,wall)
        put(0,-.5,e+.39,1.34,.57,.09,glass)
        put(0,-1.4,e+1.08,2.08,.14,2.25,roof)
        for(let n=0;n<52;n++){
          const u=-w+1.35+n*(2*w-1.35)/51
          put(u,yard,grade(u,yard)-.05,.093,1.34,.075,'#faf6e8')
        }
        for(const z of [.26,.99])put(.675,yard,grade(.675,yard)+z,2*w-1.35,.075,.1,'#eeeade')
        for(let n=0;n<24;n++)put(w,n*yard/24,grade(w,n*yard/24)-.05,.12,1.4,yard/24,wood)
      }
      // Brick drive on the south side of 1614, between the two houses.
      if(gray)for(let n=0;n<24;n++){
        const v=yard-(n+.5)*.66
        put(-w-1.54,v,grade(-w-1.54,v)-.042,2.76,.11,.65,n%2?'#ab8671':'#a27b64')
      }
      for(let n=0;n<12;n++){
        const v=1.4+(yard-1.4)*(n+.5)/12,u=gray?door:door-(door+w-.72)*n/11
        put(u,v,grade(u,v)-.046,1.32,.088,(yard-1.4)/12+.04,'#b8a28a')
      }
      // Individual pointed leaves, with gaps between basal clumps.
      for(let n=0;n<19;n++){
        const u=-w+.44+(n%7)*.74,v=1.03+Math.floor(n/7)*1.26+.27*Math.sin(n)
        if(!gray&&Math.abs(u-(door-(door+w-.72)*(v-1.4)/(yard-1.4)))<.85)continue
        const g=grade(u,v),size=(gray?.45:.94)+.28*Math.sin(n*3.7)
        for(let k=0;k<15;k++){
          const t=k*2.4+n,X=Math.cos(t),Z=Math.sin(t),L=size*(.53+.21*(k%4))
          tri(point(u-Z*.09,v+X*.09,g-.04),point(u+Z*.09,v-X*.09,g-.04),
            point(u+X*L,v+Z*L,g+size*(1.57-.24*(k%4))),gray&&n===15?'#994739':['#455c32','#788843','#99a550'][k%3],true)
        }
      }
      if(!gray)return
      const u=w-.48,v=2.5,g=grade(u,v),bark=new T.MeshStandardMaterial({color:0x755039})
      const V=(x,z,h)=>new T.Vector3(...point(u+x,v+z,g+h))
      function branch(a,b,r,t){
        const d=b.clone().sub(a),mesh=new T.Mesh(new T.CylinderGeometry(t,r,d.length(),8),bark)
        mesh.position.copy(a).lerp(b,.5)
        mesh.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),d.normalize())
        parent.add(mesh)
      }
      branch(V(0,0,-.23),V(0,0,.78),.57,.34)
      branch(V(0,0,.78),V(.31,0,12),.34,.055)
      const sprays=new T.IcosahedronGeometry(1,0)
      const greens=[0x435e35,0x648040,0x789349].map(color=>new T.MeshStandardMaterial({color}))
      for(let n=0;n<27;n++){
        const t=n*2.4,h=3+n*.3,L=3.4-n*.079,X=Math.cos(t),Z=Math.sin(t)
        if(n<7)branch(V(0,0,.45),V(X*.95,Z*.95,-.12),.17,.04)
        const fork=V(.18+X*L*.65,Z*L*.65,h+.47)
        branch(V(.31*(h-.78)/11.22,0,h),fork,.115-n*.003,.047)
        for(const k of [-1,0,1]){
          const tip=V(.18+X*L-k*Z*.55,Z*L+k*X*.55,h+1+.26*k)
          branch(fork,tip,.05,.013)
          const leaf=new T.Mesh(sprays,greens[(n+k+1)%3])
          leaf.position.copy(tip);leaf.scale.set(1.09,.42+.1*k,.84);leaf.rotation.y=t+k
          parent.add(leaf)
        }
      }
    }
    replaceDefault(cell,h,{id:'walnut-'+way,height,draw,blockedAt})
  }
}
