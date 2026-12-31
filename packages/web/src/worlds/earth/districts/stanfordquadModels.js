// Andrew Brodhead, Stanford 2021, aerial 0040 and details 2790, 2839,
// 7281. https://alicjakwade.com/works/pars-pro-toto
// Use the same twelve fitted points for the street, Journal and inspection.
// Folds and inclusions are original procedural approximations of the stone.
import {round,box} from '../../../mechanics/climb/solids.js'
import {disks,whitePool,pepperColumns,fruitCourt} from './stanfordquadArt.js'
import * as T from 'three'
import {sculpture} from './artGeometry.js'
import {handmade} from './handmade.js'

// Main mass, second mineral, pale veins, dark seams, inclination, fold depth.
const rock=[
  ['#929c9d','#c9ccca','#eceae0','#515e68',.62,.38],
  ['#e2ac86','#edc7a6','#f9dfc3','#c18c70',-.34,.09],
  ['#849a9f','#aac0bd','#c5ceca','#687b81',.37,.12],
  ['#81928e','#b3b5a6','#e7ddd1','#59615e',1.17,.37],
  ['#854941','#91584d','#b3765a','#6f3830',-.63,.17],
  ['#627e71','#869989','#d8d1b9','#40594f',-.11,.54],
  ['#6b7778','#899493','#d9d6c9','#445258',1.03,.16],
  ['#b78a63','#dfb593','#f3dfbd','#ad835d',-.61,.11],
  ['#bf7862','#e6a877','#f0ca98','#895555',.91,.24],
  ['#f1ede4','#faf6ed','#fffaf1','#bfc0bc',.34,.08],
  ['#756055','#907668','#b09b8a','#5d514b',.78,.09],
  ['#b3ac98','#d2c9ae','#eee3ca','#827866',-.29,.25]
]

export function stanfordquad({id,x,z,outlineOnly=false},ground,kit,store,offset){
  const {tri,quad}=kit
  if(id==='stanford-rodin-jean-study')return aireStudy(id,x,z,ground,kit,store,offset)
  if(id==='stanford-rodin-pierre-head'||id==='stanford-rodin-jean-head')return gardenPortrait(id,x,z,ground,kit,store,offset,outlineOnly)
  if(id==='stanford-van-aken-tree')return fruitTree(x,z,ground,kit,store,offset,outlineOnly)
  if(id==='stanford-pepper-columns')return stanfordColumns(x,z,ground,kit,store,offset)
  if(id==='stanford-white-claw')return whiteMemorial(x,z,ground,kit,store,offset)
  if(id==='stanford-kass-oyyo')return oyYo(x,z,ground,tri,quad,store,offset)
  if(id==='stanford-calder-falcon')return falcon(x,z,ground,{tri,quad},store,offset)
  if(id!=='stanford-pars-pro-toto')return;
  for(const [k,[dx,dz,r]] of disks.entries()){
    const X=x+dx,Z=z+dz,base=ground(X,Z)
    // The gravel sockets are almost flush with the regular plaza pavers.
    const y=base+.078+r-.038
    const [main,cloud,white,dark,angle,warp]=rock[k]
    const C=Math.cos(angle),S=Math.sin(angle),N=r>.9?52:r>.55?36:24
    const bands=r>.9?38:r>.55?28:18
    // Sweep the carved stone along warped contours on the sphere itself.
    // The seams terminate exactly at a pole or meet the first meridian.
    function point(t,j){
      const a=2*Math.PI*(j%N)/N
      const latitude=(t-.5)*Math.PI
      const phi=latitude+warp*Math.cos(latitude)*(
        .56*Math.sin(3*a+1.4*latitude+k)+.26*Math.cos(7*a-2*latitude)+.1*Math.cos(12*a+k))
      const m=r*Math.cos(phi),u=m*Math.cos(a),v=r*Math.sin(phi)
      return [X+C*u-S*v,y+S*u+C*v,Z+m*Math.sin(a)]
    }
    const rim=(j,d,h)=>{
      const a=j*2*Math.PI/N,u=X+d*Math.cos(a),v=Z+d*Math.sin(a)
      return [u,ground(u,v)+h,v]
    }
    const socket=.41*r+.09
    for(let j=0;j<N;j++){
      tri([X,base+.088,Z],rim(j+1,socket,.089),rim(j,socket,.089),j%3?'#b09b78':'#c1a985')
      quad(rim(j,socket,.089),rim(j+1,socket,.089),rim(j+1,socket+.037,.091),rim(j,socket+.037,.091),'#9c8463')
    }
    // Split selected layers for narrow veins without a second overlapping skin.
    const row=t=>Array.from({length:N},(_,j)=>point(t,j))
    let low=row(0)
    for(let i=0;i<bands;i++){
      const split=i>0&&i<bands-1&&((i+2*k)%7===3||(k===0&&i%4===1))
      const mid=split?row((i+.22)/bands):null,high=row((i+1)/bands)
      for(let j=0;j<N;j++){
        const q=(j+1)%N
        const vein=Math.sin(7.4*i+k+2*Math.PI*j/N*3)+.34*Math.sin(1.84*i-2*Math.PI*j/N*5)
        const tone=vein>.46?cloud:main
        if(i===0)tri(low[j],high[j],high[q],tone)
        else if(i===bands-1)tri(low[j],high[j],low[q],tone)
        else{
          if(split)quad(low[j],mid[j],mid[q],low[q],k===9?dark:vein<-.82?dark:white)
          const from=mid||low
          quad(from[j],high[j],high[q],from[q],tone)
        }
      }
      low=high
    }
    if(store&&offset){
      const a=X+offset.x,b=Z+offset.z,h=y+offset.y
      store.add(round(a,b,r,base+offset.y-.02,h+r,'smooth',{
        sampleTop:(u,v)=>h+Math.sqrt(Math.max(0,r*r-(u-a)**2-(v-b)**2))
      }))
    }
  }
}

// Le Faucon. The Stanford Law School tree survey fixes the three feet and
// orientation. Curves, seams, and bolt pitch fitted visually to opposite
// views in Public Art Archive 9bf7c3d9 and the 2014 Williams courtyard view.
// Steel sheets sweep through the body in different planes. Do not fill
// the negative spaces under the body or between the two raised tips.
function falcon(x,z,ground,{tri,quad},store,offset){
  const y=ground(x,z)+.038,c=.966,s=.258
  const pt=(u,h,v)=>[x+c*u-s*v,y+h,z+s*u+c*v]
  const charcoal='#212631',rim='#121722'
  function mix(a,b,t){return a.map((v,k)=>v+(b[k]-v)*t)}
  function bezier([a,b,c,d],t){
    const p=mix(a,b,t),q=mix(b,c,t),r=mix(c,d,t)
    return mix(mix(p,q,t),mix(q,r,t),t)
  }
  function sheet(left,right,normal,tone){
    const edge=(curve,t,side)=>{
      const p=bezier(curve,t)
      return pt(...p.map((v,k)=>v+side*.016*normal[k]))
    }
    for(let j=0;j<32;j++){
      const t=j/32,u=(j+1)/32
      for(const sign of [-1,1]){
        const a=edge(left,t,sign),b=edge(right,t,sign),d=edge(left,u,sign),e=edge(right,u,sign)
        if(sign>0)quad(a,b,e,d,tone)
        else quad(b,a,d,e,charcoal)
      }
      for(const curve of [left,right]){
        const a=edge(curve,t,-1),b=edge(curve,t,1),d=edge(curve,u,-1),e=edge(curve,u,1)
        if(curve===left)quad(a,b,e,d,rim)
        else quad(b,a,d,e,rim)
      }
    }
  }
  function bolt(p,axis){
    for(const sign of [-1,1]){
      const ring=[]
      for(let k=0;k<8;k++){
        const a=Math.PI*k/4,d=.027*Math.cos(a),h=.027*Math.sin(a)
        ring.push(pt(p[0]+(axis===0?.022*sign:d),p[1]+h,p[2]+(axis===2?.022*sign:d)))
      }
      const cap=pt(p[0]+(axis===0?.047*sign:0),p[1],p[2]+(axis===2?.047*sign:0))
      for(let k=0;k<8;k++){
        const a=ring[k],b=ring[(k+1)%8]
        tri(cap,a,b,'#353c46');tri(cap,b,a,'#151923')
      }
    }
  }
  // Two upright rolled fins. Their feet diverge and the high edges flare.
  for(const side of [-1,1]){
    const foot=[-1.58,0,side*1.35],tip=[-2.06,3.66,side*1.88]
    const outside=[foot,[-1.49,.38,side*.61],[-.12,1.89,side*1.16],tip]
    const inside=[[-1.42,0,side*1.35],[.84,1.06,side*.18],[-.22,3.06,side*.04],[-1.97,3.66,side*1.8]]
    sheet(outside,inside,[0,0,side],'#262c36')
    for(let j=0;j<10;j++){
      const t=.16+.035*j
      bolt(mix(bezier(outside,t),bezier(inside,t),.46),2)
    }
    // Folded projecting keel: the ridge is shared, with a curved lip
    // rising beyond the third contact patch.
    const ridge=[[-.53,1.83,0],[.67,.97,.23],[1.36,.04,.89],[1.68,.004,1.08]]
    const flange=[[-1,.94,side*.86],[.54,.9,.49+side*.63],[1.12,.08,.89+side*.47],[1.68,.004,1.08+side*.18]]
    sheet(ridge,flange,[0,1,0],side>0?'#333b45':'#191e28')
    const nose=[[1.68,.004,1.08],[2,.01,1.21],[2.73,.33,1.47],[3.37,.59,1.72]]
    const lip=[[1.68,.004,1.08+side*.18],[2.07,.02,1.21+side*.46],[2.9,.3,1.52+side*.24],[3.37,.59,1.72+side*.018]]
    sheet(nose,lip,[0,1,0],charcoal)
    for(let j=0;j<12;j++){
      const t=.11+.061*j
      bolt(mix(bezier(ridge,t),bezier(flange,t),.14),2)
    }
  }
  sheet([[-1.03,.94,-.87],[-1.11,1.23,-.74],[-.91,1.6,-.58],[-.52,1.83,0]],
    [[-1.03,.94,.87],[-1.11,1.23,.74],[-.91,1.6,.58],[-.52,1.83,0]],[1,0,0],charcoal)
  if(!store||!offset)return
  // A flush field of small, offset dark granite setts. Keep the apron
  // outside the Journal sculpture and projected sculpture outline.
  for(let j=0;j<24;j++)for(let i=0;i<25;i++){
    const u=-4.05+.324*i+(j%2?.162:0),v=-3.12+.26*j
    const slab=(a,b)=>{
      const [X,,Z]=pt(a,0,b)
      return [X,ground(X,Z)+.019,Z]
    }
    quad(slab(u,v),slab(u,v+.249),slab(u+.314,v+.249),slab(u+.314,v),
      ['#76777a','#696c71','#808184','#616368','#6f7274'][(i*17+j*7+i*j)%5])
  }
  function touch(a,b,r){
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2])/r)
    for(let i=0;i<=n;i++){
      const [u,h,v]=mix(a,b,i/n),[X,Y,Z]=pt(u,h,v)
      store.add(round(X+offset.x,Z+offset.z,r,Y+offset.y-.15,Y+offset.y+.24,'smooth',{noGrip:true}))
    }
  }
  for(const side of [-1,1]){
    touch([-1.56,.04,side*1.35],[-.83,1.1,side*.65],.16)
    touch([-.83,1.1,side*.65],[-.48,1.83,0],.2)
    touch([-.48,1.83,0],[-.72,2.54,side*.83],.2)
    touch([-.72,2.54,side*.83],[-2,3.59,side*1.83],.17)
    touch([-1,.99,side*.76],[1.67,.09,1.08+side*.16],.19)
  }
  touch([-.53,1.78,0],[1.67,.09,1.08],.21)
  touch([1.67,.09,1.08],[3.32,.59,1.71],.16)
}

// Deborah Kass, OY/YO. Cantor 20191220-cantor-oyyo-6567web, looking
// across the slab toward the steps. Catalogue dimensions for the letters.
// The opening, fork, isolators and plinth are fitted to the installation.
function oyYo(x,z,ground,tri,quad,store,offset){
  const yaw=Math.PI/2-.259,c=Math.cos(yaw),s=Math.sin(yaw),base=ground(x,z)
  const pt=(a,h,d)=>[x+a*c+d*s,base+h,z-a*s+d*c]
  const contact=(a,w,depth,low,top)=>{
    if(!store||!offset)return
    const [X,,Z]=pt(a,0,0)
    store.add(box(X+offset.x,Z+offset.z,w/2,depth/2,yaw,base+offset.y+low,base+offset.y+top,'smooth',{noGrip:true}))
  }
  // Vertices wind counterclockwise in the Lomita view. Return the rear
  // face reversed so the letters read OY when leaving the galleries.
  const d=.6604,h=.259,R=1.2192,r=.513,ox=1.25095
  const face=(ring,side)=>ring.map(([a,b])=>pt(a,h+b,side*d))
  function paint(ring){
    quad(...face(ring,1),'#ffda04')
    quad(...face(ring,-1).reverse(),'#ffda04')
  }
  function edge(a,b,tone){
    const [p,q]=face([a,b],1),[u,v]=face([a,b],-1)
    quad(p,u,v,q,tone)
  }
  const loop=(i,radius)=>{
    const t=i*Math.PI/40
    return [ox+radius*Math.cos(t),R+radius*Math.sin(t)]
  }
  for(let i=0;i<80;i++){
    const a=loop(i,R),b=loop(i+1,R),u=loop(i,r),v=loop(i+1,r)
    paint([a,b,v,u])
    edge(a,b,i<40?'#ffcf09':'#eba20b')
    edge(v,u,i<40?'#d68a04':'#ffc211')
  }
  // Follow the round outside edge in slices, including the void.
  for(let j=0;j<24;j++){
    const y0=2*R*j/24,y1=2*R*(j+1)/24
    const half=Math.sqrt(R*R-((y0+y1)/2-R)**2)
    const gap=Math.sqrt(Math.max(0,r*r-Math.max(Math.abs(y0-R),Math.abs(y1-R))**2))
    if(!gap)contact(ox,half*2,2*d,h+y0,h+y1)
    else for(const k of [-1,1])contact(ox+k*(half+gap)/2,half-gap,2*d,h+y0,h+y1)
  }
  const A=[-1.661,0],B=[-.895,0],C=[-.895,1.086],D=[-.035,2*R],
    E=[-.868,2*R],F=[-1.278,1.65],G=[-1.686,2*R],H=[-2.47015,2*R],I=[-1.661,1.086]
  paint([A,B,C,I])
  tri(...face([I,C,F],1),'#ffda04')
  tri(...face([F,C,I],-1),'#ffda04')
  paint([C,D,E,F])
  paint([I,F,G,H])
  const outline=[A,B,C,D,E,F,G,H,I,A]
  for(let i=0;i<9;i++)edge(outline[i],outline[i+1],['#be7e07','#df9603','#efa603','#ffdf18','#d69502','#ffc806','#ffe229','#ffc006','#efae07'][i])
  contact(-1.278,.766,2*d,h,h+1.086)
  // Sample each arm at slice mid-height. The two outer slopes differ.
  const step=(D[1]-C[1])/12
  for(let i=0;i<12;i++){
    const y=C[1]+i*step,mid=y+step/2
    const at=(p,q)=>p[0]+(q[0]-p[0])*Math.max(0,(mid-p[1])/(q[1]-p[1]))
    const arm=(left,right)=>contact((left+right)/2,right-left,2*d,h+y,h+y+step)
    arm(at(I,H),at(F,G))
    arm(at(F,E),at(C,D))
  }
  for(const a of [-1.278,ox])for(const b of [-.45,.45]){
    const foot=(i,y)=>pt(a+.132*Math.cos(i*Math.PI/8),y,b+.132*Math.sin(i*Math.PI/8))
    for(let i=0;i<16;i++)quad(foot(i,.202),foot(i,h),foot(i+1,h),foot(i+1,.202),'#272522')
  }
  const corners=[[-2.69,-.907],[-2.69,.907],[2.69,.907],[2.69,-.907]]
  const rim=(i,y)=>pt(corners[i%4][0],y,corners[i%4][1])
  quad(...corners.map((_,i)=>rim(i,.202)),'#dfd6be')
  for(let i=0;i<4;i++)quad(rim(i,.202),rim(i,-.16),rim(i+1,-.16),rim(i+1,.202),'#c0b7a4')
  contact(0,5.38,1.814,-.16,.202)
}

// White Memorial Fountain. The 2013 bookstore view is the front of this
// frame. Compare the Old Union reverse (2023) and 2004 Panoramio close-up.
// The five large folds, curls and spurs are individual visual estimates.
function whiteMemorial(x,z,ground,{parent,addBench},store,offset){
  const g=sculpture(x,z,ground,store,offset)
  const {face,frame,grade,point,contact,post,base,vertices,indices,rgb}=g
  const {sin,cos,PI,hypot}=Math,turn=-PI/2-.259,half=PI/2
  frame(0,0,turn)
  const q=(x,z,j)=>[[x,z],[-z,x],[-x,-z],[z,-x]][j]
  const {span,corner}=whitePool
  const gradeRing=[]
  for(let j=0;j<4;j++)for(let i=0;i<=6;i++)gradeRing.push(grade(...q(span,(span-corner)*(i/3-1),j)))
  const floor=Math.max(...gradeRing)+.021,water=floor+.14,cap=floor+.253,low=Math.min(...gradeRing)-.18
  const at=(p,h)=>[p[0],h,p[1]]
  const radial=(x,z,r,a)=>[x+r*cos(a),z+r*sin(a)]
  // A straight edge returns into an inward quarter-circle at each corner.
  // Build a continuous wading floor, with low tiled risers and coping.
  function bay(p,n,j){
    for(let i=0;i<n;i++){
      const band=(a,h,b,k,color)=>{
        const u=p(i/n,a),v=p((i+1)/n,a),r=p((i+1)/n,b),s=p(i/n,b)
        face([at(u,h),at(v,h),at(r,k),at(s,k)],color)
      }
      face([[0,floor,0],at(p(i/n,0),floor),at(p((i+1)/n,0),floor)],i%3?'#548893':'#578c96')
      band(0,floor,0,cap-.08,['#207587','#428a98','#3d879b','#5a99a5'][(i*7+j)%4])
      band(0,cap-.08,-.02,cap-.013,'#dbcba7')
      band(-.02,cap-.013,-.045,cap,'#f1e4ca')
      band(-.045,cap,-.42,cap,i%8?'#d8c6a8':'#ccbaa1')
      band(-.42,cap,-.46,cap-.04,'#eee2c7')
      band(-.46,cap-.04,-.46,low,'#b29e83')
      if(i%2===0){
        const a=p(i/n,-.23),b=p((i+2)/n,-.23)
        contact((a[0]+b[0])/2,(a[1]+b[1])/2,hypot(b[0]-a[0],b[1]-a[1])+.01,.46,cap,-Math.atan2(b[1]-a[1],b[0]-a[0]),low,'smooth')
      }
    }
  }
  const reach=span-corner
  for(let j=0;j<4;j++){
    bay((t,d)=>q(span-d,(2*t-1)*(reach-d),j),48,j)
    bay((t,d)=>q(...radial(span-d,span-d,corner,1.5*PI-half*t),j),32,j)
  }
  // Support across the narrow arms and the curved transitions.
  for(let i=0;i<32;i++){
    const a=(i+.5)*2*span/32-span,w=span-Math.abs(a)
    const b=w>=corner?span:span-Math.sqrt(corner*corner-w*w)
    contact(a,0,span/16,2*b,floor,0,low,'smooth')
  }
  const alloy=['#21433c','#2f574c','#396559','#3a5847','#457668','#344d44','#476e5a','#264c45']
  const nozzles=[]
  function fold(list,seed,slices=24){
    const path=new T.CatmullRomCurve3(list.map(([x,h,z])=>new T.Vector3(x,water+h,z)))
    const axes=path.computeFrenetFrames(slices,false)
    const bands=[]
    for(let i=0;i<=slices;i++){
      const t=i/slices,m=t*(list.length-1),k=Math.min(list.length-2,Math.floor(m))
      const mix=j=>list[k][j]+(list[k+1][j]-list[k][j])*(m-k)
      const r=mix(3),spin=mix(4),p=path.getPointAt(t),axis=axes.normals[i],v=axes.binormals[i]
      const ring=[]
      for(const [a,b] of [[1,0],[.61,.39],[0,.57],[-.59,.32],[-1,0],[-.3,-.42],[.49,-.45]]){
        ring.push(p.clone().addScaledVector(axis,r*(a*cos(spin)-b*sin(spin)))
          .addScaledVector(v,r*(a*sin(spin)+b*cos(spin))).toArray())
      }
      if(i){
        const prev=bands[i-1]
        for(let j=0;j<7;j++){
          const l=(j+1)%7
          face([prev[j],prev[l],ring[l],ring[j]],alloy[(seed+3*j+Math.floor(i/4))%8])
        }
      }
      if(i%2===0&&r>.045)post(p.x,p.z,Math.max(.065,r*.7),p.y+r,p.y-r,'smooth')
      bands.push(ring)
    }
    face(bands[0].slice().reverse(),alloy[1])
    face(bands[slices],alloy[2])
    return path
  }
  g.disk(0,0,floor,.26,.78,'#283e38',.7)
  post(0,0,.68,water+.67,floor)
  const ribs=[
    [[0,-.08,0,.62,.3],[-.66,.56,.1,.48,1],[-1.06,1.46,.3,.26,1.65],[-.72,2.45,.25,.185,2.4],[-.61,3.62,-.12,.093,3],[-.74,4.21,-.28,.013,4]],
    [[-.89,1.32,.19,.25,0],[-.6,2.27,.06,.26,.85],[.04,2.87,-.14,.18,1.3],[.36,3.65,-.3,.126,2],[.12,4.25,-.14,.073,2.9],[-.21,4.51,.05,.041,3.6],[-.27,4.8768,.03,.006,4.2]],
    [[.1,-.1,0,.56,.5],[.78,.68,-.43,.39,1.21],[1.28,1.42,-.47,.23,2],[1.5,2.29,-.19,.35,2.72],[1,2.73,.02,.268,3.4],[.53,2.82,-.03,.023,4]],
    [[.27,.15,.22,.4,1],[.56,.77,.51,.27,1.65],[.82,1.51,.62,.18,2.07],[1.42,1.82,.53,.118,2.94],[1.75,2.58,.23,.015,3.65]],
    [[-.15,.15,-.24,.51,0],[-.44,1.01,-.81,.32,.6],[-.2,1.93,-1.08,.22,1.05],[.14,2.53,-.71,.09,2.3],[.33,3.32,-.58,.012,3.05]],
    [[.13,.12,.09,.36,.2],[-.71,.47,.44,.29,.9],[-1.48,.42,.79,.17,1.4],[-2.13,.64,.76,.012,2.4]],
    [[-.08,.06,.25,.4,.4],[.26,.73,1,.25,1.4],[.69,1.14,1.14,.2,1.64],[.96,1.5,1.02,.02,2]],
    [[.19,.12,-.2,.39,1],[.97,.5,-.43,.29,1.4],[1.38,.72,-.68,.12,2],[1.57,1.25,-.57,.014,3.1]]
  ]
  for(const [j,rib] of ribs.entries()){
    const curve=fold(rib,j)
    for(let i=0;i<8;i++){
      const t=.19+i*.105,p=curve.getPointAt(t)
      const u=cos(2.4*i+j*3),v=sin(2.4*i+j*3),r=(1.05-t)*.29+.058
      const tip=[p.x+u*r*1.82,p.y+r*1.6,p.z+v*r*1.82]
      if(i%2===0)fold([[p.x,p.y-water,p.z,r*.71,.2],[tip[0],tip[1]-water-r,tip[2],r*.32,1.7],
        [tip[0]+u*.07,tip[1]-water,tip[2]+v*.07,.008,2.1]],i+j,7)
      nozzles.push(i%2===0?tip:p.toArray())
    }
  }
  nozzles.push([-.83,water+1.16,.66])
  if(store){
    // Curved concrete seats open toward the water. Preserve the four
    // radial approaches and follow the grade around the outside edge.
    for(let j=0;j<4;j++){
      const [a,b]=q(span-.35,span-.35,j),r=corner-.12
      const seat=grade(a,b)+.465
      const loc=(angle,dist,h)=>at(radial(a,b,dist,angle),h)
      for(let i=0;i<36;i++){
        const ang=half*j-.69,step=(1.38+half)/36
        const l=ang+i*step,u=l+step,m=(l+u)/2
        const arc=(r0,y0,r1,y1,color)=>face([loc(l,r0,y0),loc(u,r0,y0),loc(u,r1,y1),loc(l,r1,y1)],color)
        const high=seat+.53
        arc(r-.41,low,r-.41,seat-.13,'#aaa08c')
        arc(r-.41,seat-.13,r-.51,seat-.1,'#c4b7a1')
        arc(r-.51,seat-.1,r-.51,seat,'#d9cebb')
        arc(r-.51,seat,r+.1,seat,i%9?'#dfd5bf':'#ccbea9')
        arc(r+.1,seat,r+.16,high,'#c1b6a0')
        arc(r+.16,high,r+.46,high,'#e6d9bf')
        arc(r+.46,high,r+.46,low,'#b7ad9c')
        for(const [dist,w,h] of [[r-.21,.61,seat],[r+.29,.34,high]]){
          const [xx,zz]=radial(a,b,dist,m)
          contact(xx,zz,(dist+w/2)*step+.004,w,h,half-m,low,'smooth')
        }
        if(i===0||i===35){
          const end=i?u:l
          face([loc(end,r-.51,low),loc(end,r+.46,low),loc(end,r+.46,high),loc(end,r-.51,high)],'#cabfa9')
          const [xx,zz]=radial(a,b,r,m)
          contact(xx,zz,r*step,.94,high,half-m,low,'smooth')
          arc(r-.51,seat,r-.51,high,'#c9baa1')
          arc(r-.51,high,r+.17,high,'#e2d7bf')
        }
        if(i%6===2&&addBench){
          const [xx,zz]=radial(a,b,r-.21,m)
          const [X,,Z]=point(xx,0,zz)
          addBench(parent,new T.Matrix4().makeRotationY(turn+half-m+PI)
            .scale(new T.Vector3((r-.21)*step*6/2.78,.465/.52,1))
            .setPosition(x+X,base+seat-.465,z+Z),offset)
        }
      }
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices);geometry.computeVertexNormals()
  const material=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.56})
  const body=new T.Mesh(geometry,material)
  body.position.set(x,base,z)
  body.name='White Memorial Fountain'
  body.castShadow=body.receiveShadow=true
  Object.assign(body.userData,handmade,{glass:false,lightSource:false})
  parent.add(body)
  geometry.addEventListener('dispose',()=>material.dispose())
  // A single transparent pass for the pool and spray. Parameterize each
  // jet by flight time under gravity. Stagger the bright droplets along it.
  const pos=[],uv=[],idx=[],spray=[]
  // Project the physical trajectory before widening the jet. A fixed
  // horizontal strip disappears when viewed edge on from the coping.
  function vertex(a,h,b,u,v,tx=0,ty=0,tz=0,width=0){
    pos.push(...point(a,h,b));uv.push(u,v)
    spray.push(tx,ty,tz,width)
  }
  for(let j=0;j<4;j++){
    const start=pos.length/3
    vertex(0,water,0,0,0)
    for(let i=0;i<=32;i++){
      const [a,b]=q(...radial(span,span,corner,1.5*PI-half*i/32),j)
      vertex(a,water,b,a,b)
      if(i)idx.push(start,start+i,start+i+1)
    }
    const [c,d]=q(-reach,span,j)
    vertex(c,water,d,c,d)
    idx.push(start,start+33,start+34)
  }
  for(const [i,[a,h,b]] of nozzles.entries()){
    const rise=.24+.9*(.5+.5*sin(29*i)),speed=Math.sqrt(19.62*rise)
    const end=(speed+Math.sqrt(speed*speed+19.62*(h-water)))/9.81
    const angle=i*2.39996,dx=1.45*cos(angle)-.49*a,dz=1.45*sin(angle)-.49*b
    const [tx,,tz]=point(dx,0,dz)
    for(let j=0;j<=22;j++){
      const t=end*j/22,r=.009+.019*j/22,k=pos.length/3
      for(const sign of [-1,1])vertex(a+dx*t,h+speed*t-4.905*t*t,b+dz*t,t,20+i,tx,speed-9.81*t,tz,sign*r)
      if(j)idx.push(k-2,k-1,k,k,k-1,k+1)
    }
    // The gravity intersection also drives the broken white crown and
    // travelling rings. Local UVs in the negative band select this pass.
    const u=a+dx*end,v=b+dz*end
    const size=.19+.012*(9.81*end-speed)
    if(hypot(u,v)<.72+size)continue
    const k=pos.length/3
    for(const [du,dv] of [[-1,-1],[-1,1],[1,1],[1,-1]])
      vertex(u+du*size,water+.009,v+dv*size,du,-20+dv,i+.5)
    idx.push(k,k+1,k+2,k,k+2,k+3)
  }
  const sheet=new T.BufferGeometry()
  sheet.setAttribute('position',new T.Float32BufferAttribute(pos,3))
  sheet.setAttribute('uv',new T.Float32BufferAttribute(uv,2));sheet.setIndex(idx)
  sheet.setAttribute('spray',new T.Float32BufferAttribute(spray,4))
  const clock={value:0}
  const liquid=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,
    uniforms:{flow:clock},
    vertexShader:`attribute vec4 spray;
      varying vec2 stream;
      varying float seed;
      void main(){
        stream=uv;
        seed=spray.x;
        vec4 p=modelViewMatrix*vec4(position,1.);
        if(uv.y>10.){
          vec3 tangent=mat3(modelViewMatrix)*spray.xyz;
          vec3 normal=cross(tangent,p.xyz);
          p.xyz+=spray.w*normal*inversesqrt(max(dot(normal,normal),.000001));
        }
        gl_Position=projectionMatrix*p;
      }`,
    fragmentShader:`varying vec2 stream;
      varying float seed;
      uniform float flow;
      void main(){
        if(stream.y< -10.){
          vec2 q=stream+vec2(0.,20.);
          float d=length(q);
          if(d>=1.)discard;
          float phase=flow*2.6+seed*1.79;
          float chop=sin(16.*q.x+phase)*cos(19.*q.y-phase);
          float crest=cos(24.*d-3.*phase+.46*chop);
          float wake=smoothstep(.72,1.,crest)*(1.-smoothstep(.27,1.,d));
          float froth=(1.-smoothstep(.045,.34,d+.05*chop))*(.68+.29*chop);
          gl_FragColor=vec4(.77,.94,.98,froth+.28*wake);
        }else if(stream.y>10.){
          float drops=.5+.5*sin((stream.x-flow)*91.+stream.y*3.);
          gl_FragColor=vec4(.76,.91,1.,.13+.63*drops*drops);
        }else{
          float d=length(stream);
          float wave=sin(26.*d-4.*flow+sin(9.*stream.x+flow)+cos(12.*stream.y-flow));
          float glint=smoothstep(.92,1.,wave)*(.5+.5*sin(17.*stream.y-3.*flow));
          gl_FragColor=vec4(mix(vec3(.029,.30,.36),vec3(.77,.93,.96),glint*.62),.49);
        }
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`})
  const pool=new T.Mesh(sheet,liquid)
  pool.onBeforeRender=()=>{clock.value=performance.now()*.001}
  Object.assign(pool.userData,handmade,{glass:false,lightSource:false})
  body.add(pool);sheet.addEventListener('dispose',()=>liquid.dispose())
}

// Four separate shells. Each level gives the relative long and short
// radii of a plate section, then its drift along the column's long axis.
function stanfordColumns(x,z,ground,{quad,tri},store,offset){
  const profiles=[
    [[0,.43,.72,0],[.18,.53,.79,.02],[.81,.92,.97,.07],[1,1,1,.1]],
    [[0,.47,.69,0],[.38,.67,.9,-.06],[.86,.98,.99,-.13],[1,1,1,-.16]],
    [[0,1.21,1.27,0],[.4,1.04,1.16,0],[.84,.94,1,.04],[1,1,1,.04]],
    [[0,.58,.68,0],[.62,.82,.88,.12],[.9,1,.99,.13],[1,1,1,.1]]
  ]
  for(const [i,[dx,dz,rx,rz,a]] of pepperColumns.entries()){
    const X=x+dx,Z=z+dz,Y=ground(X,Z),C=Math.cos(a),S=Math.sin(a)
    const ring=(t,r,s,o)=>{
      const pts=[]
      for(let j=0;j<24;j++){
        const angle=j*Math.PI/12
        const u=rx*(o+r*Math.cos(angle)),v=rz*s*Math.sin(angle)*(1+.16*Math.cos(angle+i))
        pts.push([X+u*C-v*S,Y+t*12.192,Z+u*S+v*C])
      }
      return pts
    }
    const sections=profiles[i]
    let prev=ring(-.04,...sections[0].slice(1))
    for(let k=1;k<sections.length;k++){
      const lo=sections[k-1],hi=sections[k]
      for(let m=1;m<=6;m++){
        const next=ring(...lo.map((v,n)=>v+(hi[n]-v)*m/6))
        for(let j=0;j<24;j++){
          const q=(j+1)%24
          const tone=['#93462c','#a65132','#98482a','#a55332','#a34e2d','#984728'][(j*7+i*3+Math.floor(m/5)+k)%6]
          quad(prev[j],next[j],next[q],prev[q],tone)
        }
        prev=next
      }
    }
    for(let j=0;j<24;j++)tri([X,Y+12.192,Z],prev[(j+1)%24],prev[j],'#b6633b')
    if(store&&offset){
      const [,r,s]=sections[0]
      store.add(box(X+offset.x,Z+offset.z,rx*r,rz*s,-a,Y+offset.y-.35,Y+offset.y+12.192,'smooth',{noGrip:true}))
    }
  }
}

// Stanford Daily, June 2023. Behen's February 2022 winter view exposes
// the vase form, trunk flare, square frame, tie bands and flagging tape.
// Seasonal appearance is illustrative, not an inventory of grafts or yield.
function fruitTree(x,z,ground,{parent,addBench},store,offset,outlineOnly){
  const g=sculpture(x,z,ground,store,offset)
  const {face,beam,block,grade,contact,base,vertices,rgb,indices}=g
  const {PI,sin,cos}=Math
  const date=new Date(),month=outlineOnly?6:date.getUTCMonth()+date.getUTCDate()/31
  const parts=[]
  let first=0
  function part(label){
    parts.push({id:'stanford-van-aken-tree/'+label,start:first,count:indices.length-first,glass:false,lightSource:false})
    first=indices.length
  }
  function polar(p,a,r,h){return [p[0]+r*cos(a),p[1]+h,p[2]+r*sin(a)]}
  function mix(p,q,t){return p.map((v,k)=>v+(q[k]-v)*t)}
  function surface(a,r,cx,cz,h){
    const u=cx+r*cos(a),v=cz+r*sin(a)
    return [u,grade(u,v)+h,v]
  }
  if(!outlineOnly&&(store||addBench)){
    const {x:cx,z:cz,r}=fruitCourt
    // The hard walk is shared with the existing mapped path. The
    // gravel and mulch are thin, grade-following and have no step.
    for(let j=0;j<72;j++){
      const a=j*PI/36,b=(j+1)*PI/36
      for(let k=0;k<8;k++){
        const i=k*r/8,o=(k+1)*r/8
        face([surface(a,i,cx,cz,.034),surface(b,i,cx,cz,.034),
          surface(b,o,cx,cz,.034),surface(a,o,cx,cz,.034)],['#cbbca5','#cbbba6','#cdbfa9'][(j*5+k)%3])
      }
      for(const [inner,outer,tone] of [[r,r+.085,'#ada18d'],[r+.085,r+1.12,'#d8d1c6']]){
        face([surface(a,inner,cx,cz,.035),surface(b,inner,cx,cz,.035),
          surface(b,outer,cx,cz,.035),surface(a,outer,cx,cz,.035)],tone)
      }
      const edge=t=>surface(t,.99+.08*sin(7*t)+.04*sin(13*t),0,0,.058)
      face([[0,.059,0],edge(b),edge(a)],j%3?'#644a37':'#604835')
    }
    for(let i=0;i<700;i++){
      const p=surface(i*2.4,r*Math.sqrt((i+.5)/700),cx,cz,.042)
      const soil=Math.hypot(p[0],p[2])<1.03
      if(soil)p[1]+=.023
      face([p,polar(p,i,.052,.004),polar(p,i-1.4,.029,.006)],soil?'#997356':i%2?'#ad9d83':'#e3d4c1')
    }
    part('court')
  }
  // Four narrow stakes and the lap joints on the upper rails.
  g.frame(0,0,-.259)
  for(const k of [-1,1]){
    for(const j of [-1,1]){
      const u=.297*k,v=.297*j,h=grade(u,v)-.095
      block(u,(h+.91)/2,v,.052,.91-h,.052,'#a68360')
      block(u,.889,v,.064,.112,.064,'#604a36')
      beam([u,.87,v],[u+.047*k,.87,v],.012,'#999591',.012,6)
    }
    block(0,.884,.333*k,.728,.117,.052,'#59483a')
    block(.332*k,.884,0,.053,.118,.617,'#675242')
    beam([.289*k,.89,.28*k],[0,.953,0],.015,'#393639',.018,6)
  }
  contact(0,0,.73,.73,1.04,0,-.12,'smooth')
  g.frame()
  part('brace')
  const root=[0,-.06,0],fork=[-.044,.98,.012],bend=[.026,.54,-.014]
  beam(root,bend,.096,'#554336',.067,12)
  beam(bend,fork,.067,'#5d4736',.078,12)
  for(let i=0;i<7;i++)beam([0,.22,0],polar(root,2.4*i,.25,.09),.04,'#544233',.012,6)
  part('Santa Rosa')
  // Common and narrow leaves alternate along shoots. Stagger opening
  // and ripening by branch, including bare wood during dormancy.
  const grafts=new Map([
    ['Prunus salicina',[.051,1.9,6.5,'#65364e','#f8efe6']],
    ['Prunus persica',[.027,2.27,7.1,'#da714d','#e98fa5']],
    ['Prunus armeniaca',[.057,1.62,5.75,'#ef9c43','#ffd8d5']],
    ['Prunus avium',[.041,2.58,5.15,'#ae3546','#f8f2ea']],
    ['Prunus dulcis',[.024,1.19,8.1,'#9a924d','#f7c5d1']]
  ])
  const forms=[...grafts.values()]
  function leaf(p,a,width,tone){
    const end=polar(p,a,.176,-.043),mid=polar(p,a,.088,.018)
    const left=polar(mid,a+1.571,width,-.017),right=polar(mid,a-1.571,width,-.017)
    face([p,left,end,mid],tone)
    face([p,mid,end,right],tone)
  }
  function bloom(p,a,tone){
    for(let k=0;k<5;k++){
      const t=a+k*2*PI/5,mid=polar(p,t,.024,.006)
      face([p,polar(mid,t+1.57,.016,.004),polar(p,t,.043,.017),polar(mid,t-1.57,.016,.004)],tone)
    }
    face([polar(p,a,.009,.014),polar(p,a+2,.009,.014),polar(p,a+4,.009,.014)],'#dea035')
  }
  for(let i=0;i<8;i++){
    const a=i*2.39996,baseBranch=mix(bend,fork,.78+.21*cos(7*i))
    const knee=polar(baseBranch,a,.41+.14*sin(i),.43+.19*cos(i))
    const head=polar(knee,a-.12,.49+.17*cos(4*i),.64+.24*sin(i))
    beam(baseBranch,knee,.045,'#574334',.032,8)
    beam(knee,head,.032,'#694c3b',.019,7)
    for(let j=0;j<5;j++){
      const n=5*i+j,t=a+.71*(j-2),p=mix(knee,head,.19+.2*j)
      const bud=polar(p,t,.29+.15*sin(n),.3+.13*cos(6*n))
      const tip=polar(bud,t+.12,.27+.08*sin(9*n),.54+.34*sin(11*n))
      beam(p,bud,.018,'#684734',.012,6)
      beam(bud,tip,.012,'#785536',.004,5)
      beam(mix(p,bud,.86),mix(bud,tip,.04),.0165,'#362f33',.0155,7)
      if(n%5===3){
        const q=polar(bud,t,.031,-.176)
        face([polar(bud,t,.018,0),polar(bud,t+PI,.018,0),polar(q,t+PI,.014,0),polar(q,t,.014,0)],'#d64d89')
      }
      const [width,open,ripe,skin,petal]=forms[(n*3+i)%5]
      for(let k=0;k<4;k++){
        const u=t+2.4*k,join=mix(bud,tip,.11+.219*k)
        const shoot=polar(join,u,.28+.09*sin(n+k),.21+.13*sin(n-k))
        beam(join,shoot,.006,'#775439',.0023,4)
        if(outlineOnly)continue
        const age=month-open-.16*sin(n+k)
        for(let m=0;m<9;m++){
          const q=mix(join,shoot,(m+.5)/9),angle=u+(m%2?1.16:-1.16)
          if(age>-.32&&age<.66&&m%2===0)bloom(q,angle,petal)
          if(age>.17&&month<10.68+.35*sin(n))
            leaf(q,angle,width,month>9.57?(m%3?'#bd8736':'#dcb342'):
              ['#51662a','#708637','#405c27','#608139'][(m+n+k)%4])
        }
        if(!outlineOnly&&k===1&&month>=ripe-.83&&month<ripe+.5){
          const q=mix(join,shoot,.68),r=width===.041 ? .026 : .047
          const h=polar(q,u,.013,-.093)
          beam(q,h,.003,'#5d4d25',.002,4)
          g.oval(...h,r,r*1.09,r,month<ripe-.3?'#8f9b43':skin,0,0,8)
        }
      }
    }
    part('limb-'+i)
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.87})
  const mesh=new T.Mesh(geo,mat)
  mesh.position.set(x,base,z)
  mesh.castShadow=mesh.receiveShadow=true
  Object.assign(mesh.userData,handmade,{components:parts,glass:false,lightSource:false})
  mesh.name='Tree of 40 Fruit'
  parent.add(mesh)
  geo.addEventListener('dispose',()=>mat.dispose())
}


// West circle, 2005 Koalie profile and Amis30porBoston 2016 approach.
// Rings are height, transverse radius, rear depth, front depth in metres.
function gardenPortrait(id,x,z,ground,{parent,addBench},store,offset,outlineOnly){
  const pierre=id==='stanford-rodin-pierre-head'
  const g=sculpture(x,z,ground,store,offset)
  const {frame,block,contact,face,tube,oval,base,vertices,rgb,indices}=g
  const {sin,cos,PI}=Math, angle=-.259
  const parts=[]
  let first=0
  function part(label){
    parts.push({id:id+'/'+label,start:first,count:indices.length-first,glass:false,lightSource:false})
    first=indices.length
  }
  frame(0,0,angle)
  block(0,-.07,0,1,.44,1,'#c3ae8a')
  block(0,.867,0,.86,1.434,.86,'#decda9')
  block(0,1.585,0,.77,.01,.77,'#aa9775')
  for(const sign of [-1,1]){
    block(.407*sign,1.597,0,.046,.028,.86,'#ebdcb8')
    block(0,1.597,.407*sign,.77,.028,.046,'#e5d4af')
    for(let j=0;j<6;j++){
      const a=.31*sin(j*43+sign),h=.28+.201*j
      tube([[a,h-.12,.431],[a+.03,h-.064,.431],[a-.012,h,.431],[a+.06,h+.087,.431]],.002,'#cbb795',false,4,4)
    }
  }
  block(-.212,1.473,.438,.206,.085,.016,'#493f33')
  for(let j=0;j<3;j++)block(-.22,1.492-j*.019,.447,[.154,.122,.066][j],.004,.003,'#c4ad89')
  contact(0,0,1,1,.15)
  contact(0,0,.86,.86,1.61,0,.15)
  g.post(0,0,.28,2.43,1.61)
  part('plinth')
  frame(0,0,angle+(pierre? .65:-.69))
  const metal='#343733',shine='#606055',deep='#171c1e',patina='#414f4b'
  const rings=pierre?[
    [0,.192,-.22,.17],[.064,.159,-.18,.14],[.185,.123,-.17,.103],
    [.232,.15,-.192,.107],[.251,.133,-.178,.103],[.328,.142,-.18,.107],
    [.356,.147,-.186,.212],[.39,.156,-.192,.259],[.454,.18,-.207,.243],
    [.535,.191,-.22,.219],[.6,.197,-.224,.229],[.666,.207,-.211,.182],
    [.701,.201,-.189,.217],[.764,.165,-.137,.186],[.803,.115,-.087,.137],[.834,.012,.014,.047]
  ]:[
    [0,.216,-.211,.194],[.104,.173,-.192,.159],[.203,.166,-.201,.134],
    [.229,.183,-.213,.198],[.275,.194,-.22,.264],[.347,.221,-.223,.266],
    [.42,.224,-.251,.248],[.501,.219,-.261,.211],[.567,.235,-.26,.236],
    [.619,.229,-.241,.187],[.67,.223,-.234,.235],[.74,.193,-.204,.197],
    [.782,.156,-.163,.147],[.811,.101,-.112,.098],[.826,.008,-.01,.01]
  ]
  let prev
  rings.forEach(([y,w,rear,front],j)=>{
    const row=Array.from({length:32},(_,k)=>{
      const t=PI*k/16,r=.008*sin(33*k+7*j)+.004*cos(4*k+j)
      return [(w+r)*sin(t)+(pierre?-.043:.015)*y,1.59+y+(j? .008*sin(k*3+j):0),
        (front+rear)/2+((front-rear)/2+r)*cos(t)]
    })
    if(prev)row.forEach((p,k)=>{
      const n=(k+1)%32
      face([prev[k],prev[n],row[n],p],[metal,'#383e3b','#353b38',patina,'#303431'][(j+7*k)%5])
    })
    if(j===rings.length-1||!j)face(row,metal)
    prev=row
  })
  part('neck-and-skull')
  const mid=pierre?-.027:.009,eye=pierre? .661:.62
  const curve=(ps,r,ink)=>tube(ps.map(([a,h,b])=>[mid+a,1.59+h,b]),r,ink,false,6,8)
  const mass=(a,h,b,w,l,d,color,lean=0,pitch=0)=>oval(mid+a,1.59+h,b,w,l,d,color,lean,pitch,10)
  for(const s of [-1,1]){
    const u=pierre? .19:.225
    mass(s*u,eye-.075,-.016,.046,.086,.062,metal,s*.14)
    mass(s*(u+.035),eye-.064,-.009,.014,.052,.036,deep)
    curve([[s*(u+.039),eye-.109,.015],[s*(u+.044),eye-.034,.029],[s*(u+.029),eye,-.019],[s*(u+.029),eye-.075,-.058]],.014,shine)
    curve([[s*.148,eye-.18,-.044],[s*.104,.248,.057],[s*.069,.05,.132]],.018,patina)
    const h=eye+s*(pierre? .008:.003)
    mass(s*.116,h-.086,.157,.083,.054,.054,patina,s*.43)
    mass(s*.088,h,.185,.066,.034,.026,deep)
    curve([[s*.032,h-.004,.214],[s*.083,h+.006,.211],[s*.141,h+.002,.177]],.012,metal)
    curve([[s*.045,h-.016,.215],[s*.085,h-.021,.204],[s*.144,h-.006,.173]],.007,shine)
    curve([[s*.016,h+.031,.224],[s*.089,h+.055,.218],[s*.174,h+.028,.134]],pierre? .027:.038,metal)
    curve([[s*.049,h-.128,.238],[s*.085,h-.165,.219],[s*.101,h-.22,.206]],.009,patina)
    mass(s*.039,h-.123,.248,.033,.026,.038,metal)
    mass(s*.032,h-.137,.272,.015,.01,.013,deep)
    for(let k=0;k<(pierre?11:7);k++){
      const a=.85+k*.219,ht=(pierre? .723:.685)+.023*sin(7*k)
      mass(s*u*.91*sin(a),ht,u*cos(a),.049,.057,.061,k%3?metal:patina,s*sin(k))
    }
  }
  mass(0,eye-.058,.229,.038,.101,.052,metal,0,-.43)
  mass(-.002,eye-.108,.283,.042,.039,.042,shine)
  const lip=pierre? .493:.396
  mass(0,lip,.249,.082,pierre? .027:.012,.02,deep)
  curve([[-.085,lip-.007,.219],[-.031,lip+.02,.268],[0,lip+.017,.271],[.028,lip+.022,.268],[.088,lip-.008,.22]],.015,metal)
  curve([[-.072,lip-.011,.231],[.004,lip-(pierre? .032:.01),.264],[.077,lip-.012,.229]],.016,patina)
  mass(0,lip-.092,.228,pierre? .086:.115,.053,pierre? .051:.073,metal)
  part('portrait')
  if(!outlineOnly&&(store||addBench)){
    frame(pierre?29.4:24.7,pierre?-27.5:-28.9,angle)
    gardenBorders(g,pierre)
    part(pierre?'lavandula-intermedia-provence':'cupressus-sempervirens')
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.72})
  const mesh=new T.Mesh(geo,mat)
  mesh.position.set(x,base,z)
  mesh.castShadow=mesh.receiveShadow=true
  Object.assign(mesh.userData,handmade,{components:parts,glass:false,lightSource:false})
  mesh.name=id
  parent.add(mesh)
  geo.addEventListener('dispose',()=>mat.dispose())
}

// Patel 2026, CUse and Provence lavender. Street geometry only.
function gardenBorders({grade,post,beam,face},lavender){
  const {cos,sin,PI}=Math
  if(lavender){
    for(let i=0;i<39;i++){
      const x=-23.7+.085*sin(i*21),z=3.2+i*.52,y=grade(x,z)
      for(let j=0;j<19;j++){
        const a=2.4*j+i,r=.125+.18*sin(12*i+j)**2,h=.32+.19*cos(j*78+i)**2
        const spray=(t,d,k)=>[x+cos(t)*d,y+k,z+sin(t)*d]
        const tip=spray(a,r,h)
        face([spray(a-.64,.17,.03),spray(a+.62,.19,.03),tip],j%3?'#708275':'#94a08d')
        face([spray(a-.077,r,h-.08),spray(a+.073,r,h-.08),spray(a,r+.032,h+.056)],j%2?'#957ab2':'#766592')
      }
    }
    return
  }
  for(let i=0;i<11;i++){
    const x=-10.06+.06*cos(11*i),z=-.54+2.53*i,y=grade(x,z),h=9.6+1.18*sin(15*i)
    beam([x,y-.18,z],[x,y+h*.87,z],.185,'#69553d',.068,8)
    post(x,z,.21,h*.87)
    // Overlapping fans give each crown a broken edge and a narrow tip.
    const pos=(a,t,r)=>[x+r*sin(a)+.19*t*t*sin(i*7),y+.47+t*h,z+r*cos(a)+.11*t*cos(i)]
    for(let j=0;j<12;j++){
      const t=j/12,r=(.76+.081*cos(i*8))*Math.sqrt(1-t*t)*(j===0? .72:1)
      for(let k=0;k<14;k++){
        const a=k*PI/7+.13*j,b=a+PI/7,q=r*(1+.085*sin(k*7+i+j))
        const left=pos(a,t,q),right=pos(b,t,q),top=pos(a+.21,t+.085,q*(1-t*.22))
        face([left,right,pos(b,t+.1,q*.79),pos(a,t+.1,q*.79)],'#24372a')
        face([left,right,top],['#2f4736','#354e36','#263c2a'][(j+i+k)%3])
        face([left,pos(a+.12,t+.033,q*1.14),pos(a+.19,t+.133,q*.86)],k%3?'#375236':'#455d3e')
      }
    }
    beam(pos(0,.861,0),pos(0,1.065,0),.32,'#334a30',.016,8)
  }
}

// Full-length study by the cypress walk. 2016 west-facing elevation:
// two fists, left shoulder higher, bowed shins and broad feet. The
// monumental head and the dressed Memorial Court figure are separate.
function aireStudy(id,x,z,ground,{parent},store,offset){
  const g=sculpture(x,z,ground,store,offset)
  const {block,oval,beam,tube,contact,frame,face,vertices,rgb,indices,base}=g
  const {PI,sin,cos,sign,abs}=Math,parts=[]
  let start=0
  function part(label){
    parts.push({id:id+'/'+label,start,count:indices.length-start,glass:false,lightSource:false})
    start=indices.length
  }
  const angle=-PI/2-.259
  frame(0,0,angle)
  block(0,-.054,0,1.04,.33,1.04,0xb9a685)
  block(0,.48,0,.959,.74,.959,0xdbc8a3)
  for(const s of [-1,1]){
    block(.449*s,.858,0,.062,.025,.959,0xe6d4b4)
    block(0,.858,.449*s,.836,.025,.062,0xe3d2b2)
  }
  block(-.263,.725,.489,.174,.081,.02,0x635440)
  for(let j=0;j<3;j++)block(-.278,.743-.018*j,.501,j===0? .127:.105,.005,.003,0xb39b75)
  contact(0,0,1.04,1.04,.11)
  contact(0,0,.959,.959,.874,0,.11)
  part('limestone')
  const dark=0x232a27,alloy=0x41453c,patina=0x505949,edge=0x716b55
  // Closed rings sampled from varying widths and depths. Slightly
  // broken facets preserve the rough transitions of the cast surface.
  function form(rows,ink,p=.88){
    let prev
    rows.forEach(([y,a,b,w,d],j)=>{
      const row=[]
      const f=v=>sign(v)*abs(v)**p
      for(let k=0;k<22;k++){
        const t=k*PI/11,r=1+.035*sin(38*k+83*j)+.013*cos(7*k-j)
        row.push([a+w*f(sin(t))*r,y+.002*sin(j+k*17),b+d*f(cos(t))*r])
      }
      if(prev)row.forEach((pt,k)=>{
        const n=(k+1)%22
        face([prev[k],prev[n],row[n],pt],(j*71+k)%13===0?patina:ink)
      })
      if(!j||j===rows.length-1)face(row,ink)
      prev=row
    })
  }
  form([[.844,0,0,.344,.264],[.915,0,.006,.326,.239],[.944,.006,0,.29,.205]],alloy,.21)
  contact(0,0,.689,.529,.95,0,.85)
  frame(0,0,angle+.037)
  for(const s of [-1,1]){
    const a=s*.213,k=s*.157
    form([[.932,a,.061,.067,.136],[.966,a,.047,.068,.133],[1.017,a,-.012,.058,.085],
      [1.078,a,-.036,.045,.056],[1.213,s*.201,-.044,.064,.084],[1.324,s*.191,-.034,.072,.085],
      [1.418,k,.008,.057,.074],[1.476,k,.019,.066,.07],[1.552,k,.014,.061,.084],
      [1.716,s*.134,-.001,.09,.116],[1.867,s*.089,-.033,.106,.127],[1.94,s*.09,-.033,.086,.083]],alloy)
    oval(k,1.462,.079,.049,.059,.023,patina,s*.14,.12,10)
    beam([k,1.413,.078],[a,1.077,.017],.014,patina,.007,7)
    for(let j=0;j<5;j++){
      const v=.016-j*.0015
      oval(a+s*(j*.026-.049),.951,.189-.008*j,v,.015,.039,alloy,0,-.075,8)
    }
    contact(s*.18,0,.19,.31,1.849,0,.935)
    part(s<0?'right-leg':'left-leg')
  }
  form([[1.796,0,-.024,.045,.075],[1.841,0,-.027,.167,.121],[1.949,-.002,-.015,.185,.127],
    [2.033,-.014,.006,.139,.108],[2.102,-.012,.002,.134,.109],[2.211,-.005,-.021,.152,.126],
    [2.315,-.009,-.023,.194,.137],[2.407,.001,-.017,.209,.136],[2.477,.012,-.031,.202,.111],
    [2.551,.021,-.032,.091,.086],[2.638,.024,-.023,.073,.079],[2.723,.025,-.034,.082,.075]],alloy)
  for(const s of [-1,1]){
    oval(.09*s,2.362+.017*s,.085,.105,.062,.055,alloy,.094*s,.11)
    oval(.089*s,1.91,-.117,.109,.105,.077,dark,s*.1)
    tube([[s*.03,2.455,.093],[s*.118,2.478+.016*s,.075],[s*.21,2.465+.025*s,.019]],.012,patina)
    beam([.017,2.492,.052],[.026+s*.063,2.686,.006],.022,patina,.011,7)
    for(let j=0;j<3;j++)oval(s*.054-.008,2.141+.061*j,.089,.051,.043,.022,alloy,s*.21,.13,9)
  }
  oval(-.008,2.044,.116,.013,.018,.009,dark)
  contact(0,0,.39,.39,2.52,0,1.799)
  part('torso')
  for(const s of [-1,1]){
    const a=.232*s,b=.263*s
    form([[1.794,b,.11,.035,.034],[1.902,b,.112,.046,.05],[1.992,b,.067,.044,.049],
      [2.09,b,.03,.061,.069],[2.145,.254*s,.002,.056,.061],[2.185,.247*s,-.018,.047,.058],
      [2.295,a,-.012,.055,.075],[2.363,a,-.008,.062,.07],[2.419,.214*s,-.017,.08,.088],
      [2.483+.017*s,.195*s,-.029,.067,.071],[2.509+.022*s,.157*s,-.026,.033,.036]],alloy)
    beam([b+.03*s,2.135,.05],[b+.006*s,1.89,.156],.012,patina,.009,6)
    oval(b,1.814,.147,.067,.066,.065,alloy,.13*s)
    for(let j=0;j<4;j++){
      const u=b+s*(j*.03-.045),h=1.771+.006*j
      tube([[u,h+.062,.193],[u,h+.025,.212],[u,h,.194],[u,h+.006,.154]],.017,patina,false,7,8)
    }
    beam([b-s*.053,1.858,.142],[b-s*.079,1.787,.189],.025,alloy,.017,8)
    contact(.251*s,.043,.16,.34,2.485,0,1.753)
    part(s<0?'right-fist-and-arm':'left-fist-and-arm')
  }
  form([[2.611,.022,.081,.051,.043],[2.632,.023,.043,.076,.102],[2.681,.022,.034,.091,.113],
    [2.744,.021,.019,.094,.118],[2.796,.018,.001,.096,.112],[2.841,.017,-.006,.092,.094],
    [2.887,.012,-.025,.066,.069],[2.903,.009,-.03,.016,.021]],alloy,.75)
  for(const s of [-1,1]){
    oval(.021+.096*s,2.733,-.005,.019,.043,.029,patina,.12*s)
    oval(.021+.042*s,2.773,.108,.03,.019,.012,dark)
    oval(.021+.041*s,2.796,.112,.043,.014,.018,edge,-.103*s)
    oval(.021+.053*s,2.736,.107,.036,.023,.021,patina,.38*s)
  }
  beam([.021,2.791,.111],[.022,2.715,.161],.013,patina,.022,8)
  oval(.023,2.659,.14,.049,.026,.019,alloy)
  for(let j=0;j<3;j++)tube([[-.019,2.677+j*.008,.137],[.021,2.681+j*.008,.155],[.058,2.674+j*.008,.141]],.005,j===1?dark:patina)
  contact(.019,.023,.229,.31,2.907,0,2.499)
  part('head')
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setIndex(indices);geo.computeVertexNormals()
  const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,roughness:.56,metalness:.36})
  const mesh=new T.Mesh(geo,mat)
  mesh.position.set(x,base,z)
  mesh.castShadow=mesh.receiveShadow=true
  Object.assign(mesh.userData,handmade,{components:parts,glass:false,lightSource:false})
  mesh.name=id
  parent.add(mesh)
  geo.addEventListener('dispose',()=>mat.dispose())
}
