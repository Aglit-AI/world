// Banpo Shopping Town, north pavement of Sinbanpo-ro. Google Maps aerial
// https://www.google.com/maps/@37.5060148,127.0038235,310m/data=!3m1!1e3
// May 2018, heading 340. Rear fenestration and dimensions estimated.
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.50598,127.00348&heading=340
// https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=37.50634,127.00489&heading=340
import {installed,replaceDefault} from '../outline.js'

const sites=[
  [3,'d4479ad2-ffdd-4a5c-bf09-0c82a5e5d17d',18],
  [4,'1d6ae2d2-7f88-444a-b3fe-b550dffe91a5',14]
]
function shell(h,n,count){
  const ring=h.rim[0]
  const edges=ring.map(([x,z],i)=>{
    const [a,b]=ring[(i+1)%4],w=Math.hypot(a-x,b-z)
    return {x,z,w,c:(a-x)/w,s:(b-z)/w,mid:(z+b)/2}
  })
  const facades=edges.filter(e=>e.w>35)
  if(facades.length!==2)return
  const front=facades.reduce((a,b)=>a.mid>b.mid?a:b)
  if(front.w<40||front.w>72||front.c>-.8)return
  const door=front.w*(n===3?.5:.46),height=19.8
  const stone=n===3?'#c6bdb3':'#b8ac97',metal='#514e49'
  function blockedAt(x,z){
    for(const e of edges){
      const u=(x-e.x)*e.c+(z-e.z)*e.s,d=(z-e.z)*e.c-(x-e.x)*e.s
      if(d<0)return false
      if(e===front&&Math.abs(u-door)<1.45&&d<1.8)return false
    }
    return true
  }
  function draw(b,{box,tri,glassSheet,signs,ground=()=>b.base}){
    const top=b.eave-b.base
    // Double-sided slabs separate the empty levels without filling the shell.
    for(const y of [0,4.76,7.88,11.4,14.92,top]){
      const slab=b.rim[0].map(([x,z])=>[x,b.base+y,z])
      const under=slab.map(([x,y,z])=>[x,y-.16,z])
      for(let j=1;j<3;j++){
        tri(slab[0],slab[j+1],slab[j],y===top?'#76958a':'#afa696')
        tri(under[0],under[j],under[j+1],'#dbd4c4')
      }
    }
    for(const e of edges){
      const {x,z,w,c,s}=e,yaw=-Math.atan2(s,c)
      const piece=(a,y,l,t,col,out=0,d=.12)=>{
        box(x+c*a+s*out,b.base+y,z+s*a-c*out,l,t,d,yaw,col)
      }
      const main=e===front,long=w>35,k=long?count:5,p=w/k
      // Carry the plinth down to the sloping pavement at each bay.
      for(let k=0;k<Math.ceil(w/2);k++){
        const l=w/Math.ceil(w/2),a=(k+.5)*l
        const rise=Math.max(.2,b.base-ground(x+c*a,z+s*a)+.6)
        piece(a,-rise/2,l+.02,rise+.04,'#766e69',-.14,.27)
      }
      if(main){
        const level=ground(x+c*door+s*.25,z+s*door-c*.25)
        const rise=b.base-level
        if(rise>.08){
          const steps=Math.min(10,Math.ceil(rise/.16))
          for(let r=0;r<steps;r++){
            const h=rise*(steps-r)/steps
            piece(door,h/2-rise,3.3,h,'#77746d',.16+r*.32,.33)
          }
        }
      }
      function pane(left,right,low,high,depth=-.17){
        const point=a=>[x+c*a+s*depth,b.base+low,z+s*a-c*depth]
        glassSheet(point(left),point(right),high-low)
        for(const a of [left,right])piece(a,(low+high)/2,.068,high-low,metal,depth,.095)
        for(const y of [low,high])piece((left+right)/2,y,right-left,.065,metal,depth,.105)
      }
      function wall(a,l,lo,hi){
        if(hi>lo)piece(a,(hi+lo)/2,l,hi-lo,stone,-.16,.32)
      }
      piece(w/2,top+.26,w+.12,.52,stone,0,.26)
      if(main){
        for(const side of [-1,1]){
          const l=(side<0?door:w-door)-1.55
          const start=side<0?0:door+1.55,bays=Math.round(l/p)
          for(let j=0;j<bays;j++){
            const lo=start+l*j/bays,hi=start+l*(j+1)/bays
            pane(lo,hi,.52,3.55)
            piece((lo+hi)/2,2.03,.055,3.03,metal,-.13,.09)
            piece((lo+hi)/2,2.92,hi-lo,.065,metal,-.13,.09)
          }
          piece(door+side*1.55,1.78,.18,3.56,metal,-.92,1.84)
          piece(door+side*(1.55+l/2),.26,l,.52,n===3?'#844c41':metal,.06)
        }
        pane(door-1.47,door+1.47,.03,3.5,-1.8)
        piece(door,1.76,.08,3.5,metal,-1.8,.12)
        piece(door,2.7,2.98,.1,metal,-1.8,.12)
        piece(door,3.52,3.35,.2,'#ddd5c1',-.45,3)
        piece(door,4,3.45,.84,'#e7e0ce',.48,.65)
        signs?.push({name:'반포쇼핑타운 '+n+'동',engraved:true,light:true,
          theme:{tint:'#353c41'},plaque:b.base+4,projection:.84,letterHeight:.31,
          front:{a:x+c*door,c:z+s*door,nx:s,nz:-c,l:3.32}})
      }else piece(w/2,1.78,w,3.56,metal,-.15,.3)
      for(let i=0;i<k;i++){
        const a=(i+.5)*p
        const sill=main&&Math.abs(i*p-door)<1.8?4.5:top*.21
        piece(i*p,(top+sill)/2,.26,top-sill,stone,.11,.32)
        if(!main||Math.abs(i*p-door)>1.55)piece(i*p,1.77,.17,3.54,stone,.09,.25)
        let bottom=3.55
        for(let floor=0;floor<4;floor++){
          const y=6.45+floor*3.52,l=p*(floor===0?.88:n===3?.68:.49)
          const half=floor===0?.42:.73,lo=y-half,hi=y+half
          wall(a,p,bottom,lo)
          for(const side of [-1,1])wall(a+side*(p+l)/4,(p-l)/2,lo,hi)
          pane(a-l/2,a+l/2,lo,hi)
          piece(a,y,.065,hi-lo,metal,-.13,.1)
          piece(a,lo-.055,l+.12,.11,stone,.03,.26)
          bottom=hi
        }
        wall(a,p,bottom,top)
        if(!main)continue
        for(const y of [3.91,5.04,8.35,11.8]){
          if(y<4.5&&Math.abs(a-door)<3)continue
          const col=['#355163','#763737','#384139','#695b50'][(i+Math.floor(y))%4]
          piece(a,y,p-.13,.58,col,.32,.31)
          for(let j=-2;j<=2;j++)piece(a+j*p*.145,y,p*.096,.19,j===-2?'#d69247':'#e2d9c5',.49,.05)
        }
      }
      if(main){
        for(const a of [w*.18,w*.82]){
          const grade=t=>ground(x+c*t+s*4,z+s*t-c*4)-b.base
          const rail=Math.max(grade(a-1.65),grade(a+1.65),grade(a))+.92
          for(const side of [-1,1]){
            const t=a+side*1.65,base=grade(t)-.12
            piece(t,(base+rail)/2,.07,rail-base,metal,4)
          }
          for(const y of [rail-.46,rail])piece(a,y,3.36,.06,metal,4,.06)
        }
      }
    }
  }
  return {id:'banpo-shopping-'+n,height,draw,blockedAt}
}
export function apply(data,frame,key,i,j){
  if(i!==13972||j!==6348)return
  for(const [n,,count] of sites){
    // The primary vector layer batches unnamed stock rings. Require all
    // four surveyed corners independent of the ring's starting vertex.
    const points=n===3?[[327,818],[340,853],[209,904],[196,869]]:
      [[585,721],[598,757],[505,792],[491,755]]
    const ring=points.map(([a,b])=>[(i-frame.ox+a/4096)*frame.span,
      (j-frame.oz+b/4096)*frame.span])
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.[0]?.length!==4)continue
      if(ring.every(([a,b])=>h.rim[0].some(([x,z])=>Math.hypot(x-a,z-b)<.08)))
        matches.push({cell,h})
    }
    if(matches.length!==1)continue
    const [{cell,h}]=matches
    if(installed(h)||h.rim?.length!==1||h.rim[0].length!==4||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4||
      h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||
      h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
      h.hidden||h.lift||h.tiered)continue
    const spec=shell(h,n,count)
    if(!spec)continue
    replaceDefault(cell,h,spec)
    const [[x,z],[u,v]]=ring.slice(1,3)
    const w=Math.hypot(u-x,v-z),c=(u-x)/w,s=(v-z)/w
    const pits=n===3?[.12,.35,.62,.88]:[.12,.38,.72,.93]
    if(data.mask){
      const prior=data.mask.paving
      data.mask.paving=(a,b)=>{
        const along=(a-x)*c+(b-z)*s,out=(a-x)*s-(b-z)*c
        const pit=Math.abs(out-6.6)<.95&&pits.some(f=>Math.abs(along-w*f)<.95)
        return (!pit&&along>=0&&along<=w&&out>=0&&out<=8.2)||!!prior?.(a,b)
      }
    }
    for(const fraction of pits){
      const a=x+c*w*fraction+s*6.6,b=z+s*w*fraction-c*6.6
      const k=Math.floor(a/128)+','+Math.floor(b/128)
      const plot=data.cells.get(k)
      if(!plot?.trees||plot.trees.some(([p,q])=>Math.hypot(p-a,q-b)<5))continue
      plot.trees.push([a,b,'street'])
    }
  }
}
