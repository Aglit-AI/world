import {box as solid} from '../../../mechanics/climb/solids.js'

// Sequence, Fisher Terrace. SFMOMA FC.795 and MoMA 2007, p.3. Original
// study of the two interleaving spirals. Esri World Imagery z20, column
// 168439 row 406552: terrace turns, lawn edge and NW–SE axis. Local metres.
// https://museum.stanford.edu/exhibitions/richard-serra-sequence
// https://www.davidzwirner.com/artworks/richard-serra-sequence-bd45d
// https://ennead.com/work/anderson/ AND1230-1 looking across the court.
const theta=.823,cos=Math.cos(theta),sin=Math.sin(theta)
const station='stanford-serra-sequence'
const terrace=[[-9.4,-12.1],[5.2,-9.16],[9.94,-3.9],[12.48,-3.13],
  [9.18,12.51],[-13.14,7.62],[-12.03,3.34]]
const H=3.886,half=.0254
// Horizontal centerlines at mid-height and lateral throw of the lip.
// Preserve two alternatives at each end and the shared winding route.
const anchors=[
  [-6.92,-4.56,-.37],[-8.87,-3.16,-.15],[-9.55,-.76,.31],
  [-9.2,2.2,.3],[-7.45,4.54,-.04],[-4.92,5.62,-.46],
  [-2.42,5.08,-.36],[-.59,3.26,.05],[1.02,.73,.47],
  [2.58,-1.65,.43],[4.38,-3.05,-.05],[6.21,-3.08,-.3],
  [7.42,-1.7,-.31],[7.55,.21,.08],[6.83,1.83,.39],
  [5.45,2.62,.4],[3.92,2.42,.14]
]
function section(t){
  const n=anchors.length-1,i=Math.min(n-1,Math.floor(t)),u=t-i
  return anchors[i].map((b,k)=>{
    const a=anchors[Math.max(0,i-1)][k],c=anchors[i+1][k],d=anchors[Math.min(n,i+2)][k]
    return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
  })
}
function frame(t){
  const [a,b,lean]=section(t),[p,q]=section(Math.max(0,t-.01)),[u,v]=section(Math.min(16,t+.01))
  const l=Math.hypot(u-p,v-q)
  return {a,b,lean,dx:(q-v)/l,dz:(u-p)/l}
}

export function paloalto({id,x,z},ground,{quad,tri},store,offset){
  if(id==='stanford-wall-albers')return albersWall(x,z,ground,quad,store,offset)
  if(id!==station)return
  // Keep paving and landscape out of the artwork miniature and silhouette.
  if(store&&offset){
    const at=([u,v])=>[x+u,ground(x+u,z+v)+.092,z+v]
    const mix=([a,b],[c,d],t)=>[a+(c-a)*t,b+(d-b)*t]
    for(let i=0;i<terrace.length;i++){
      const a=terrace[i],b=terrace[(i+1)%terrace.length],n=Math.ceil(Math.hypot(a[0]-b[0],a[1]-b[1])/1.4)
      for(let j=0;j<n;j++){
        const l=mix(a,b,j/n),r=mix(a,b,(j+1)/n)
        for(let k=1;k<=9;k++){
          const p=t=>at(mix([0,0],t,k/9)),q=t=>at(mix([0,0],t,(k-1)/9))
          const tone=['#b8ac9e','#b6aa9b','#b7ab9d'][(j+k)%3]
          if(k===1)tri(q(l),p(r),p(l),tone)
          else quad(q(l),q(r),p(r),p(l),tone)
        }
      }
    }
  }
  const steel=['#955436','#985839','#85452f','#8f4b31','#925233','#89442c']
  const count=96
  for(const sign of [1,-1]){
    function sample(i){
      const {a,b,lean,dx,dz}=frame(i*16/count)
      return (u,edge=0)=>{
        const travel=lean*(2*u-1)+edge
        const p=(a+dx*travel)*sign,q=(b+dz*travel)*sign
        const X=x+p*cos-q*sin,Z=z+p*sin+q*cos
        const y=ground(X,Z)
        return [X,y+(store && offset ? .09 : 0)+H*u,Z]
      }
    }
    let left=sample(0)
    for(let i=0;i<count;i++){
      const right=sample(i+1),plate=Math.floor(i/16),color=steel[plate]
      for(const e of [-half,half]){
        const face=(a,b,c,d,tint)=>e<0?quad(a,d,c,b,tint):quad(d,a,b,c,tint)
        face(left(0,e),right(0,e),right(.055,e),left(.055,e),'#703921')
        face(left(.055,e),right(.055,e),right(.88,e),left(.88,e),color)
        face(left(.88,e),right(.88,e),right(1,e),left(1,e),plate%2?'#a85b36':'#a4603c')
      }
      quad(left(1,-half),left(1,half),right(1,half),right(1,-half),'#bf7950')
      quad(left(0,half),left(0,-half),right(0,-half),right(0,half),'#522e22')
      if(!i||i===count-1){
        // Match the side seams on both leaning ends and wind each cap outward.
        const end=i?right:left,e=i?half:-half
        for(const [lo,hi] of [[0,.055],[.055,.88],[.88,1]])
          quad(end(lo,-e),end(hi,-e),end(hi,e),end(lo,e),'#66301e')
      }
      if(store&&offset){
        // Approximate the lean with four height bands, leaving both edges
        // of the route open. Never use the discovery radius as a solid.
        for(let j=0;j<4;j++){
          const t=(j+.5)/4,[a,y,b]=left(t),[c,h,d]=right(t)
          const lo=offset.y+Math.min(y,h)-H/8,hi=offset.y+Math.max(y,h)+H/8
          store.add(solid(offset.x+(a+c)/2,offset.z+(b+d)/2,Math.hypot(c-a,d-b)/2+.008,
            half+.027,-Math.atan2(d-b,c-a),lo-.012,hi,'smooth',{noGrip:true}))
        }
      }
      left=right
    }
  }
}
paloalto.pavingOutline=id=>id===station?terrace:null

// Stanford Wall. The two faces share one masonry core and one narrow solid.
// The Albers Foundation gives 2.75 x 16.5 m. The return depth is from the
// University of Maryland archive, figs. 64–65. The courses and offsets
// below are estimates from the photographs, with no embedded image.
// https://www.albersfoundation.org/art/highlights/stanford-wall
// https://api.drum.lib.umd.edu/server/api/core/bitstreams/952d44b2-2e25-44ab-92ba-b35efe461af5/content#page=100
const albersYaw=-Math.atan2(123,64)
function albersWall(x,z,ground,quad,store,offset){
  const c=Math.cos(albersYaw),s=Math.sin(albersYaw)
  const point=(u,h,v)=>[x+u*c+v*s,h,z-u*s+v*c]
  const grade=(u,v)=>ground(x+u*c+v*s,z-u*s+v*c)
  const samples=Array.from({length:11},(_,i)=>grade(-8.25+1.65*i,0))
  const base=Math.max(...samples)+.025,low=Math.min(...samples)-.07
  const p=(u,h,v)=>point(u,base+h,v)
  const face=(l,b,r,t,d,color)=>{
    if(d>0)quad(p(l,b,d),p(r,b,d),p(r,t,d),p(l,t,d),color)
    else quad(p(r,b,d),p(l,b,d),p(l,t,d),p(r,t,d),color)
  }
  const foot=low-base
  face(-8.25,foot,8.25,2.75,.144,'#c0b9a4')
  face(-8.25,foot,8.25,2.75,-.144,'#454744')
  for(const side of [-1,1]){
    const u=side*8.25,v=side*.153
    quad(p(u,foot,v),p(u,foot,-v),p(u,2.75,-v),p(u,2.75,v),'#b4b2a8')
  }
  quad(p(-8.25,2.75,.153),p(8.25,2.75,.153),p(8.25,2.75,-.153),p(-8.25,2.75,-.153),'#cfcac0')
  // Pale running bond. Joints are recessed, with narrow steel bars on
  // the bed joints. The visible phase changes from column to column.
  const course=2.75/38,brick=16.5/68
  const tints=['#ebe5d3','#f2edde','#e9e3cf','#efe8d6','#f4efdd']
  for(let j=0;j<38;j++){
    const bottom=j*course
    for(let i=0;i<68+(j%2);i++){
      const a=(i-(j%2)*.5)*brick-8.25
      face(Math.max(-8.25,a+.003),bottom+.003,Math.min(8.25,a+brick-.003),bottom+course-.003,.15,tints[(i*17+j*13+i*j)%5])
    }
  }
  // Measured by eye along the front elevation. Rows count from the cap.
  const bands=[
    [94,140,8,27,2],[109,171,12,28,3],[139,201,11,29,2],[170,201,13,27,3],
    [201,248,5,35,2],[217,280,3,35,5],[248,280,4,34,3],[295,358,3,27,2],
    [311,407,4,29,2],[407,439,3,20,2],
    [455,537,12,35,4],[471,537,11,35,4],[487,586,13,34,2],[537,587,14,34,4],[587,620,10,34,4],
    [654,721,10,32,2],[687,772,9,33,5],[721,772,13,32,3],
    [789,824,3,27,3],[806,875,4,34,3],[840,927,3,32,3],[909,961,8,35,3],[927,961,7,30,3],
    [979,1084,6,31,3],[996,1101,7,30,3],[1031,1137,5,32,3],[1066,1137,3,30,3],
    [1137,1208,11,36,4],[1137,1172,12,35,3],[1172,1262,14,36,5],[1208,1262,10,36,4],
    [1262,1298,5,30,2],[1280,1334,4,30,3],[1298,1334,3,29,3]
  ]
  const fromFront=u=>16.5*((u-55)/1327-.5)
  for(let row=1;row<38;row++){
    let end=0
    for(const [a,b,start,stop,step] of bands){
      if(row<start||row>stop||(row-start)%step)continue
      const l=fromFront(Math.max(end,a)),r=fromFront(b)
      if(r<=l)continue
      const y=2.75-row*course
      face(l,y-.01,r,y+.008,.161,'#383834')
      face(l,y+.008,r,y+.013,.162,'#938d80')
      quad(p(l,y+.008,.161),p(r,y+.008,.161),p(r,y+.008,.15),p(l,y+.008,.15),'#a09a90')
      end=b
    }
  }
  // The reverse is polished dark granite. Thin double lines turn back
  // into each other to suggest folded planes. Coordinates face the viewer.
  for(let i=0;i<12;i++){
    const left=i*1.375-8.25
    face(left+.003,0,left+1.372,2.75,-.151,['#282a27','#232725','#2e302b'][i%3])
  }
  const path=(pts,paired=false)=>{
    for(let i=1;i<pts.length;i++){
      const [a,b]=pts[i-1],[u,v]=pts[i],len=Math.hypot(u-a,v-b)
      const dx=(b-v)/len,dy=(u-a)/len
      // Paired runs already have their centerline in the main path.
      const k=paired ? .052 : 0
      const q=(r,y,w)=>p(-r-(k+w)*dx,y+(k+w)*dy,-.164)
      quad(q(a,b,-.011),q(u,v,-.011),q(u,v,.011),q(a,b,.011),'#d7d9d4')
    }
  }
  // Rectified from the oblique granite view. The far pair is inferred.
  for(const sign of [-1,1]){
    const line=(pts,pair=false)=>path(pts.map(([u,v])=>[u*sign,sign>0?v:2.75-v]),pair)
    line([[5.38,2.22],[6.7,2.59],[7.55,2.22],[6.23,1.82],[5.38,2.22],[5.38,1.27],[4.51,1.65],[5.38,1.94]])
    line([[5.38,1.27],[6.68,1.66],[7.54,1.27],[6.68,.99]])
    line([[6.68,1.66],[6.68,.67],[5.35,.27],[4.48,.66],[5.80,1.05],[6.68,.67]])
    for(const run of [[[5.38,2.22],[6.23,1.82]],[[5.38,1.27],[4.51,1.65]],[[6.68,1.66],[7.54,1.27]],[[6.68,1.66],[6.68,.67],[5.80,1.05]]])line(run,true)
    line([[.26,1.55],[1.55,1.97],[1.19,2.18],[2.46,2.58],[2.46,1.98],[3.25,2.21],[3.25,1.27],[1.96,.86],[2.32,.65],[1.04,.26],[1.04,.88],[.26,.64],[.26,1.55]])
    line([[2.46,1.98],[1.96,1.82],[1.96,.86]])
    line([[1.55,1.97],[1.55,1.03],[1.04,.88]])
    line([[1.55,1.38],[1.96,1.51]])
    line([[.26,1.55],[1.55,1.97],[1.19,2.18],[2.46,2.58]],true)
    line([[3.25,1.27],[1.96,.86],[2.32,.65]],true)
  }
  if(!store||!offset)return
  store.add(solid(x+offset.x,z+offset.z,8.25,.165,albersYaw,low+offset.y,base+2.75+offset.y,'smooth',{noGrip:true}))
  // Leaf litter along the two long edges, draped over the ground. Keep
  // it off both the map outline and the Journal miniature.
  for(const sign of [-1,1]){
    const leaf=(i,j)=>{
      const u=-8.25+i*.375,v=sign*(.146+j*(.33+.09*Math.sin(i*1.7)))
      return point(u,grade(u,v)+.042,v)
    }
    for(let i=0;i<44;i++)for(let j=0;j<2;j++){
      const a=sign>0?i:i+1,b=sign>0?i+1:i
      quad(leaf(a,j+1),leaf(b,j+1),leaf(b,j),leaf(a,j),['#82664a','#806246','#977953'][(i+j)%3])
    }
  }
}
