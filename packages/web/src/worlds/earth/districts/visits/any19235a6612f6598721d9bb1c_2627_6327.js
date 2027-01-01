// OSM 109194851/2, Google aerial, Haste Street March & July 2025.
// Rear openings, heights, roof pitches, plants and deck hardware inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const [ox,oz]=frame.position(37.866,-122.262),c=Math.cos(.161),s=Math.sin(.161)
 for(const garage of [true,false]){
  const x0=ox+(garage?-62.5:19.2),z0=oz+(garage?45.1:26.9)
  const X=(x,d)=>x0+c*x-s*d,Z=(x,d)=>z0-s*x-c*d
  const anchors=garage?[[0,0],[82,0],[82,37.4],[40,37.4],[40,80],[-25,80],[-25,38],[0,38]]:
    [[0,0],[37.3,0],[37.3,15.2],[28,15.2],[32,32],[5,32],[0,15.2]]
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(r?.length>=7&&Math.abs(r[0][0]-x0)<105&&anchors.every(([a,b])=>r.some(([x,z])=>Math.hypot(x-X(a,b),z-Z(a,b))<1.8)))hits.push({cell,h})
  }
  if(hits.length!==1)continue
  const [{cell,h}]=hits
  if(installed(h)||h.rim.length!==1||(h.detailTier??4)!==4||(h.coverageTier??4)!==4||
    h.front?.entrance!=null||h.doors?.length||h.physicsDoors?.length||
    'hidden lift tiered part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry claimed reserved reconstruction arrivalDoor'.split(' ').some(k=>h[k]))continue
  const height=garage?3.7:4.1
  const decks=[[0,82,0,37.7,5],[-25,40.3,37.7,80,4]],posts=[]
  if(garage)for(const [a,b,d,e,n] of decks)for(let k=0;k<=n*2;k++)for(let m=0;m<=4;m++)
    posts.push([a+.35+(b-a-.7)*k/(2*n),d+.48+(e-d-.96)*m/4])
  function blockedAt(a,b){
   const x=(a-x0)*c-(b-z0)*s,d=-(a-x0)*s-(b-z0)*c
   if(garage)return posts.some(([u,v])=>Math.hypot(x-u,d-v)<.33)||
    (x>79.6&&x<82&&d>-.2&&d<6)||(x>0&&x<65&&d<-.45&&d>-1.45)
   if(d<0)return x>=0&&x<=37.3&&Math.abs(x-18.5)>2.45&&d>=-4.7
   if(d<3&&Math.abs(x-18.5)<2.35)return false
   if(Math.abs(x-18.5)<1.07&&d<4.8)return false
   return d<15.2?x>=0&&x<=37.3:d<23.3?x>=9&&x<=28:d<32.3&&x>=5&&x<=32
  }
  function draw(b,{box,tri,ground}){
   const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
   const put=(x,d,y,w,r,h,col)=>box(X(x,d),base+y,Z(x,d),w,h,r,.161,col)
   const grade=(x,d)=>ground(X(x,d),Z(x,d))-base
   const stone='#acaaa0',metal='#626b6b',wood='#633f2b',glass='#45636b',red='#9a4530',roof='#535854'
   function plant(x,d,h,r,k){
    const y=grade(x,d)
    for(let j=0;j<5;j++){
     const a=2.4*j+k,u=x+.31*r*Math.cos(a),v=d+.25*r*Math.sin(a)
     const P=(dx,dy,dz)=>[X(u+dx,v+dz),base+y+dy,Z(u+dx,v+dz)]
     const top=P(0,h*(.82+.2*Math.cos(a)),0),bottom=P(0,-.08,0)
     const leaf=t=>P(.37*r*Math.cos(t),.46*h,.29*r*Math.sin(t))
     for(let l=0;l<6;l++){
      const A=leaf(l*Math.PI/3),B=leaf((l+1)*Math.PI/3)
      tri(A,B,top,["#455f3e","#677d43","#839150","#657d63"][(k+j+l%2)%4])
      tri(B,A,bottom,"#3c5638")
     }
    }
   }
   function pave(a,b,d,e,color){
    const P=(x,v)=>[X(x,v),base+grade(x,v)+.095,Z(x,v)]
    for(let x=a;x<b;x+=4)for(let z=d;z<e;z+=4){
     const u=Math.min(x+4,b),v=Math.min(z+4,e)
     tri(P(x,z),P(u,z),P(u,v),color)
     tri(P(x,z),P(u,v),P(x,v),color)
    }
   }
   if(garage){
    for(const [a,b,d,e] of decks)pave(a,b,d,e,"#656466")
    pave(0,65,-1.75,-.32,"#887353")
    for(const [x,d] of posts){
     const low=grade(x,d)-.28
     put(x,d,(low+H)/2,.52,.55,H-low,stone)
     put(x,d,H-.78,1.16,1.2,.36,'#888579')
    }
    for(const [a,end,d,e,n] of decks){
     const W=end-a,D=e-d,u=(a+end)/2,v=(d+e)/2
     put(u,v,H-.42,W,D,.82,'#9b978e')
     put(u,v,H,W-.1,D-.1,.06,'#408e76')
     for(let k=0;k<n;k++){
      const x=a+W*(k+.5)/n
      put(x,v,H+.04,11.1,24,.04,'#356899')
      for(const offset of [-5.48,-4.1,4.1,5.48,0])put(x+offset,v,H+.07,.085,offset?23.8:12.8,.02,'#e4eade')
      for(const z of [-11.9,-6.4,6.4,11.9])put(x,v+z,H+.07,Math.abs(z)>7?11:8.2,.085,.02,'#e4eade')
      put(x,v,H+.57,12,.055,.94,'#304548')
      put(x,v,H+1.05,12,.075,.07,'#deded3')
     }
     for(const side of [a,end]){
      for(let k=0;k<=12;k++)put(side,d+k*D/12,H+2,.09,.09,4.2,metal)
      for(let k=0;k<=8;k++)put(side,v,H+k*.5,.045,D,.045,metal)
     }
     for(const z of [d,e]){
      for(let k=0;k<=n*5;k++)put(a+W*k/(n*5),z,H+1.78,.085,.09,4.6,metal)
      for(let k=0;k<=14;k++)put(u,z,H+.12+k*.28,W,.045,.044,metal)
      for(let k=0;k<n*2;k++){
       const x=a+W*(k+.5)/(2*n)
       put(x,z,H+1.94,W/(2*n)-.14,.04,3.05,'#526777')
       for(let t=-2;t<=2;t++)put(x+t*.15,z,H-.42,.085,.93,.69,'#787770')
      }
     }
    }
    for(let k=0;k<16;k++){
     const d=k*.34,y=grade(80.8,0)+(H-grade(80.8,0))*(k+1)/16
     put(80.8,d,y-.1,1.8,.36,.2,stone)
     for(const x of [79.93,81.67]){
      put(x,d,y+.5,.05,.05,1,metal)
      put(x,d,y+1,.07,.36,.08,metal)
     }
    }
    for(let k=0;k<44;k++)plant(1+k*1.47,-1,.62+.17*Math.sin(k),1.54,k)
    return
   }
   const point=(x,d,y)=>[X(x,d),base+y,Z(x,d)]
   function hip(a,end,d,e){
    const mid=(d+e)/2,r=Math.min((e-d)*.45,(end-a)*.4)
    const p=point(a-.32,d-.32,H),q=point(end+.32,d-.32,H),t=point(end+.32,e+.32,H),u=point(a-.32,e+.32,H)
    const m=point(a+r,mid,H+r*.32),n=point(end-r,mid,H+r*.32)
    for(const [A,B,C] of [[p,q,n],[p,n,m],[q,t,n],[t,u,m],[u,p,m]])tri(A,B,C,roof)
    tri(t,m,n,roof)
   }
   for(const [a,end,d,e] of [[0,37.3,0,15.2],[9,28,15.2,23.3],[5,32,23.3,32.3]]){
    const W=end-a,D=e-d,x=(a+end)/2,v=(d+e)/2
    hip(a,end,d,e)
    put(x,v,H-.08,W,D,.15,wood)
    for(const side of [a,end]){
     put(side,v,H/2-.5,.22,D,H+1,'#cfbb95')
     for(let k=2;k<D;k+=3)put(side,d+k,2,.27,1.9,1.6,glass)
    }
    for(const z of [d,e]){
     if(!z)continue
     put(x,z,H/2-.5,W,.2,H+1,'#ccb895')
     for(let k=2;k<W;k+=3)put(a+k,z,2,2,.27,1.5,glass)
    }
   }
   for(const x of [8,29.3]){
    put(x,0,.08,16,.22,2.3,'#d1be97')
    put(x,0,2.2,16,.18,2,glass)
    put(x,0,3.6,16,.22,.94,'#cfba98')
    for(let j=-8;j<=8;j+=2)put(x+j,0,2,.12,.31,3.95,wood)
    put(x,-1.65,3.1,16,3.6,.14,'#dad9ce')
    for(let j=-7;j<=7;j++)put(x+j,-1.65,3.2,.035,3.55,.06,stone)
    for(let j=-7;j<=7;j+=2){
     const xx=x+j,f=grade(xx,-3.8)
     put(xx,-3.8,f+.26,2,.32,.6,stone)
     for(let k=0;k<9;k++)put(xx,-3.8,f+.62+k*.15,2,.13,.13,'#926443')
     put(xx-1,-3.8,f+1,.13,.21,2,wood)
     plant(xx,-4.25,1.45+.39*Math.cos(j),2.1,j+8)
    }
   }
   for(const x of [8,18.5,29]){
    put(x,3,H+.55,5.6,3,1.55,wood)
    put(x,1.46,H+.66,5.3,.12,1,glass)
    for(let j=-2;j<=2;j++)put(x+j,1.37,H+.66,.085,.11,1.1,red)
    put(x,3,H+1.4,6.15,4.1,.18,roof)
   }
   pave(16.1,20.9,-5.9,3,"#cebf9e")
   for(const x of [9,27]){
    const y=grade(x,-2.6)
    const p=(u,v,h)=>[X(x+u,v-2.6),base+y+h,Z(x+u,v-2.6)]
    function limb(a,b,r,t){
     for(let i=0;i<6;i++){
      const edge=(v,w,k)=>[v[0]+w*Math.cos(k*Math.PI/3),v[1],v[2]+w*Math.sin(k*Math.PI/3)]
      const A=edge(a,r,i),B=edge(a,r,i+1),C=edge(b,t,i),D=edge(b,t,i+1)
      tri(A,C,B,wood);tri(C,D,B,wood)
     }
    }
    limb(p(0,0,-.15),p(.08,0,.35),.32,.14)
    limb(p(.08,0,.35),p(-.13,.03,2.8),.14,.075)
    for(let k=0;k<9;k++){
     const a=k*2.4,u=Math.cos(a),v=.8*Math.sin(a),h=3.3+k*.26
     const fork=p(.74*u,.74*v,h)
     limb(p(-.13,.03,2.8),fork,.067,.032)
     for(const sign of [-1,1]){
      const U=u+sign*v*.43,V=v-sign*u*.43
      limb(fork,p(U,V,h+.69),.038,.009)
      if(x===9)for(let j=0;j<7;j++){
       const l=j*2*Math.PI/7,r=(j+1)*2*Math.PI/7
       const leaf=t=>p(U+.84*Math.cos(t),V+.68*Math.sin(t),h+.44)
       tri(leaf(l),leaf(r),p(U,V,h+1.24),k%2?"#719248":"#8ca450")
       tri(leaf(r),leaf(l),p(U,V,h-.22),"#4c7035")
      }
     }
    }
   }
   const floor=grade(18.5,-4)
   put(18.5,-.5,floor-.06,4.8,7.2,.13,'#d4caba')
   for(const side of [-1,1]){
    const x=18.5+side*2.43
    put(x,1.53,1.5,.2,3.2,4.9,wood)
    put(x,-3.6,floor+1.52,.23,.25,3.1,wood)
    put(x,-1,3.02,.17,7.2,.24,wood)
    put(18.5+side*1.77,3,1.42,1.4,.23,3.3,wood)
    put(18.5+side*1.08,3,1.3,.14,.27,2.7,red)
    put(18.5+side*.53,4.8,1.3,.98,.12,2.6,red)
    for(let k=0;k<3;k++)put(18.5+side*.53,4.71,.58+.77*k,.79,.055,.59,glass)
   }
   put(18.5,3,3.37,4.9,.28,1.48,wood)
   put(18.5,-1,3.35,6.4,7.4,.18,'#c4b787')
   for(let j=-3;j<=3;j++)put(18.5+j,-1,3.18,.11,7.4,.16,wood)
   put(18.5,-4.66,3.34,6.5,.17,.27,wood)
  }
  replaceDefault(cell,h,{id:garage?'ellsworth-109194852':'haste-109194851',height,draw,blockedAt})
 }
}
