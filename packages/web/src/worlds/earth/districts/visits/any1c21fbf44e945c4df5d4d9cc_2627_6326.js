// 2300 Vine, OSM 826280061. Google Maps aerial and March 2025 panorama
// from 2301 Vine. Heights, side/rear fenestration and planting depths inferred.
// 1525540696 is obscured under canopy. Retain its stock geometry.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const corners=[[37.8807503,-122.2646537],[37.8807738,-122.2644715],
    [37.8806945,-122.264455],[37.880671,-122.2646373]].map(q=>frame.position(...q))
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length!==4)continue
    const p=corners.map(([x,z])=>h.rim[0].find(([u,v])=>Math.hypot(x-u,z-v)<.88))
    if(p.every(Boolean)&&new Set(p).size===4)matches.push({cell,h,p})
  }
  if(matches.length!==1)return
  const [{cell,h,p}]=matches
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
     h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
     h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||
     h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
     h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const sides=p.map(([x,z],k)=>{
    const [u,v]=p[(k+1)%4],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {x,z,L,a,b,at:(s,d)=>[x+s*a+d*b,z+s*b-d*a]}
  })
  const entry=sides[0].L*.39
  function blockedAt(x,z){
    return sides.some(({x:u,z:v,L,a,b},k)=>{
      const s=(x-u)*a+(z-v)*b,d=(x-u)*b-(z-v)*a
      if(s<-.1||s>L+.1)return false
      if(k||Math.abs(s-entry)>1.35)return Math.abs(d)<.15
      return Math.abs(s-entry)>.59&&(Math.abs(d+.66)<.16||
        (d>-.72&&d<.42&&Math.abs(s-entry)>1.14))
    })
  }
  function draw(B,{box,tri,ground}){
    const top=B.eave-1.8,iron='#302e2b',brick='#74493d',glass='#586776'
    const point=(k,s,d,y)=>{const [x,z]=sides[k].at(s,d);return [x,y,z]}
    const depth=sides[1].L/2
    const west=point(0,depth,-depth,B.eave),east=point(0,sides[0].L-depth,-depth,B.eave)
    sides.forEach(({L,a,b,at},k)=>{
      const m=L/2,yaw=Math.atan2(-b,a)
      function put(s,d,y,w,r,t,c){
        const [x,z]=at(s,d)
        box(x,y+r/2,z,w,r,t,yaw,c)
      }
      const A=point(k,0,0,top),D=point(k,L,0,top)
      const peak=k===0||k===3?west:east
      const shade=['#454853','#383d48','#51545c','#393e44'][k]
      tri(A,D,peak,shade,true)
      if(k%2===0)tri(D,k?west:east,peak,shade,true)
      put(m,0,top-.16,L+.5,.18,.52,iron)
      const low=Math.min(B.base,ground(...at(0,0)),ground(...at(L,0)))-.32
      const split=top-3.42
      function wall(l,r,d,y){
        put((l+r)/2,d,low,r-l,y-low,.2,brick)
        for(let f=0;f<9;f++)put((l+r)/2,d+.105,y-.19-f*.19,r-l,.018,.02,'#987263')
      }
      if(k)wall(0,L,0,split)
      else{
        wall(0,entry-1.26,0,split)
        wall(entry+1.26,L,0,split)
        const landing=Math.min(split-2.38,ground(...at(entry,1.48))+.58)
        // The blue panel is open into the recess, leaving the passage clear.
        put(entry+.91,-.41,landing,.63,2.18,.09,'#8aafaa')
        for(const z of [.19,1.15])for(const t of [-1,1])
          put(entry+.91+t*.144,-.35,landing+z,.23,.79,.045,'#699493')
        put(entry+.65,-.29,landing+.94,.07,.08,.09,'#cea869')
        for(const t of [-1,1]){
          put(entry+t*1.24,-.16,low,.19,split-low,1.14,brick)
          put(entry+t*.92,-.66,low,.7,split-low,.16,iron)
          put(entry+t*.57,-.55,landing,.09,2.27,.14,'#839989')
          put(entry+t*1.24,.39,low,.4,landing+.67-low,.48,brick)
        }
        put(entry,-.66,landing+2.24,1.22,split-landing-2.24,.2,iron)
        put(entry,-.14,landing-.09,2.34,.1,1.1,'#916653')
        for(let r=0;r<4;r++){
          const d=.53+r*.29,g=ground(...at(entry,d)),y=landing+(g-landing)*r/4
          put(entry,d,Math.min(g,y)-.12,2.12,Math.max(y-g,0)+.12,.31,brick)
          put(entry,d,y,2.15,.035,.325,'#a2755e')
        }
      }
      put(m,0,split,L,top-split,.25,'#925a40')
      function shakes(l,r,d,start){
        const colors=['#985e42','#a46c50','#89513c','#ad7556','#90583f']
        for(let row=0;row<18;row++){
          const y=start+row*(top-.16-start)/18
          put((l+r)/2,d,y,r-l,(top-.16-start)/18-.012,.055,colors[(row*3+k)%5])
          for(let q=l+.32+(row%3)*.29;q<r-.18;q+=1.36)
            put(q,d+.03,y,.018,.15,.016,'#714936')
        }
      }
      shakes(0,L,.15,split)
      function sash(s,d,y,w,r,cols){
        put(s,d,y,w+.16,r+.16,.12,iron)
        put(s,d+.074,y+.08,w,r,.05,glass)
        for(let n=1;n<cols;n++)put(s-w/2+w*n/cols,d+.11,y+.08,.035,r,.035,iron)
        for(const f of [.54,.77])put(s,d+.11,y+.08+r*f,w,.04,.04,iron)
        put(s,d+.04,y-.04,w+.26,.085,.29,iron)
      }
      if(k){
        for(let q=1;q<= (k===2?4:2);q++){
          const s=q*L/(k===2?5:3)
          sash(s,.24,split+.7,1.34,1.42,3)
          sash(s,.16,split-1.85,1.25,1.25,3)
        }
        return
      }
      put(entry,.34,split-.77,4.25,top-split+.62,.62,'#925837')
      shakes(entry-2.12,entry+2.12,.67,split-.77)
      sash(entry,1.04,split-.04,1.17,1.58,2)
      for(const t of [-1,1])sash(entry+t*.73,.86,split,.32,1.48,2)
      for(let q=0;q<4;q++)put(entry,.88,split-.13-q*.08,1.83-q*.25,.08,.55-q*.08,iron)
      sash(L*.72,.25,split+1,1.34,1.38,4)
      sash(L*.87,.16,split-1.61,1.14,1.05,5)
      for(const s of [.85,L*.62]){
        put(s,-1.65,top,.72,1.9,.73,brick)
        put(s,-1.65,top+1.88,.87,.14,.89,iron)
      }
      for(let n=0;n<32;n++){
        const s=L*(n+.5)/32
        if(Math.abs(s-entry)<1.55)continue
        const g=ground(...at(s,1.15))
        put(s,1.15,g-.08,L/32+.02,.48+.06*Math.sin(n),.46,n%2?'#49592d':'#43562e')
        if(n%3||Math.abs(s-entry)<2.17)continue
        const y=ground(...at(s,.74)),h=s<4?2.3:s<10?2.94:1.55
        put(s,.74,y-.08,.105,h*.7,.09,'#574734')
        // Offset sprays on separate stems keep the brick visible between leaves.
        for(let t=0;t<39;t++){
          const u=t*2.4,r=.27+.53*Math.sin(t*1.83)**2
          const cx=s+r*Math.cos(u),cz=.84+.62*r*Math.sin(u)
          const cy=y+.36+(h-.36)*(t/39)*(1.15-.41*r)
          const leaf=(dx,dz,dy)=>point(0,cx+dx,cz+dz,cy+dy)
          const c=['#3d582b','#516931','#617e39','#344f31','#788d45'][t%5]
          const tip=leaf(.38*Math.cos(u),.29*Math.sin(u),.24)
          const l=leaf(-.25*Math.sin(u),.25*Math.cos(u),.08)
          const v=leaf(.25*Math.sin(u),-.25*Math.cos(u),.05)
          tri(point(0,s,.74,cy-.25),l,v,c,true)
          tri(l,tip,v,c,true)
        }
      }
    })
  }
  replaceDefault(cell,h,{id:'vine2300',height:8.9,draw,blockedAt})
}
