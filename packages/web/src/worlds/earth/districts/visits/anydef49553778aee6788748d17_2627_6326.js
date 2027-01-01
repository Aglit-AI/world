// OSM contributors. Euclid (January 2018) and Hilgard (March 2025) Street View.
// Inferred heights, rear fenestration, grade transitions and garden spacing.
import {installed,replaceDefault} from '../outline.js'
const plans=[
 [826243101,[[3086,3046],[3100,3044],[3101,3049],[3105,3048],[3113,3101],[3095,3104],[3090,3068],[3087,3069],[3084,3051],[3063,3054],[3061,3040],[3084,3036]]],
 [826243105,[[3085,3167],[3085,3170],[3095,3168],[3097,3186],[3071,3190],[3068,3172],[3079,3171],[3079,3168]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,ring] of plans){
    const target=ring.map(([x,z])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+z/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length!==1||!r)continue
      const near=([x,z],poly)=>poly.some(([u,v],k)=>{
        const [a,b]=poly[(k+1)%poly.length],t=Math.max(0,Math.min(1,((x-u)*(a-u)+(z-v)*(b-v))/((a-u)**2+(b-v)**2||1)))
        return Math.hypot(x-u-t*(a-u),z-v-t*(b-v))<.86
      })
      if(target.every(p=>near(p,r))&&r.every(p=>near(p,target)))hits.push([cell,h])
    }
    if(hits.length!==1)continue
    const [[cell,h]]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    build(cell,h,id,target)
  }
}
function build(cell,h,id,p){
  const cedar=id===826243101
  const edges=p.map(([x,z],k)=>{
    const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
    return {L,yaw:Math.atan2(-b,a),at:(s,d)=>[x+a*s+b*d,z+b*s-a*d],
      local:(X,Z)=>[(X-x)*a+(Z-z)*b,(X-x)*b-(Z-z)*a]}
  })
  const front=edges[3],mid=front.L*(cedar?.19:.5)
  function blockedAt(x,z){
    const [s,d]=front.local(x,z)
    if(cedar&&s>0&&s<front.L&&Math.abs(d-2.45)<.12&&Math.abs(s-mid)>1)return true
    return edges.some(({L,local},k)=>{
      const [u,v]=local(x,z)
      return u>-.09&&u<L+.09&&Math.abs(v)<.15&&(k!==3||Math.abs(u-mid)>.71)
    })
  }
  function draw(B,{box,tri,ground}){
    const base=B.base,top=B.eave-1.65,cut=front.L*.52
    const wood=cedar?'#49332a':'#425451',wall=cedar?'#e2c5a1':'#b5b7a9'
    const trim=cedar?'#654939':'#f4efdf',roof=cedar?'#a65538':'#474c48'
    function block(edge,s,d,y,w,h,t,c){
      const [x,z]=edge.at(s,d)
      box(x,y+h/2,z,w,h,t,edge.yaw,c)
    }
    edges.forEach((e,k)=>{
      const {L,at}=e,put=(...args)=>block(e,...args)
      const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.35
      const join=front.at(cut,-8.7)
      const backCut=Math.max(0,Math.min(L,e.local(...join)[0]))
      const spans=cedar&&k===3?[[0,cut,top],[cut,L,top-2.65]]:
        cedar&&k===5?[[0,backCut,top-2.65],[backCut,L,top]]:
        [[0,L,cedar&&k===4?top-2.65:top]]
      if(cedar&&k===3){
        const [x,z]=at(cut,-4.36)
        box(x,top-1.325,z,.18,2.65,8.72,e.yaw,wood)
      }
      for(const [l,r,y] of spans){
        if(k===3&&l===0){
          const a=mid-.78,b=mid+.78
          put(a/2,0,low,a,y-low,.18,wall)
          put((b+r)/2,0,low,r-b,y-low,.18,wall)
          put(mid,0,base+2.46,1.56,y-base-2.46,.18,wall)
          for(const sign of [-1,1]){
            put(mid+sign*.78,-.22,base,.1,2.46,.65,trim)
            put(mid+sign*1.02,.11,base+.27,.35,1.98,.1,'#415056')
          }
        }else put((l+r)/2,0,low,r-l,y-low,.18,wall)
        put((l+r)/2,.06,y-.17,r-l,.19,.37,wood)
        if(cedar&&y===top)put((l+r)/2,.105,y-2.62,r-l,2.39,.08,wood)
        if(!cedar)for(let h=base+.1;h<y-.2;h+=.19){
          if(k===3&&h<base+2.46){
            const length=L/2-.78
            for(const s of [length/2,L-length/2])put(s,.094,h,length,.018,.025,'#919789')
          }else put(L/2,.094,h,L,.018,.025,'#919789')
        }
        if(r-l<1.65)continue
        const count=!cedar&&k===3?3:Math.max(1,Math.floor((r-l)/2.95))
        for(let j=0;j<count;j++)for(let floor=0;floor<(y===top?2:1);floor++){
          const center=l+(j+.5)*(r-l)/count
          if(k===3&&!floor&&Math.abs(center-mid)<1.7)continue
          const n=!cedar&&k===3?(floor?2:3):1
          for(let i=0;i<n;i++){
            const s=center+(i-(n-1)/2)*1.04,h=floor?y-2.1:base+1.03
            put(s,.16,h,1.03,1.48,.08,trim)
            put(s,.21,h+.08,.89,1.32,.04,'#384950')
            put(s,.24,h+1,.9,.045,.04,trim)
            put(s,.24,h+.08,.04,1.32,.04,trim)
            put(s,.19,h-.05,1.12,.08,.3,trim)
            if(!cedar&&floor&&k===3)put(s+(i?1:-1)*.73,.15,h,.38,1.48,.08,wood)
          }
        }
      }
    })
    function hip(edge,start,end,width,y,rise){
      const point=(s,d,h)=>{const [x,z]=edge.at(s,d);return [x,h,z]}
      const a=point(start,.34,y),b=point(end,.34,y),c=point(end,-width,y),d=point(start,-width,y)
      const inset=Math.min(width*.36,(end-start)*.32)
      const u=point(start+inset,-width/2,y+rise),v=point(end-inset,-width/2,y+rise)
      for(const face of [[a,b,v],[a,v,u],[b,c,v],[c,d,u],[c,u,v],[d,a,u]])tri(...face,roof,true)
      block(edge,(start+end)/2,-width/2,y+rise-.04,end-start-2*inset,.12,.16,roof)
    }
    if(cedar){
      hip(front,-2.25,cut,9.55,top,1.65)
      hip(front,cut-.5,front.L+.42,8.95,top-2.65,1.36)
      hip(edges[10],-.35,edges[10].L+.4,6.98,top,1.42)
      for(const s of [2,front.L-1.5]){
        const h=s<cut?top:top-2.65
        block(front,s,-4,h,.85,2.15,.8,wall)
        block(front,s,-4,h+2.15,1,.17,.95,wood)
      }
    }else{
      hip(front,-.38,front.L+.4,9,top,1.65)
      hip(edges[7],-.2,edges[7].L+.2,2,top,.48)
      hip(front,-.18,front.L+.18,1.1,base+3.15,.68)
    }
    const put=(...args)=>block(front,...args)
    for(const side of [-1,1])put(mid+side*1.38,1.17,base,.17,2.92,.18,trim)
    for(let i=-12;i<=12;i++){
      const dx=i*.13,h=base+2.84+(cedar?.47*(1-Math.abs(dx)/1.6):.4*Math.cos(dx*1.7))
      put(mid+dx,.78,h,.15,.15,1.84,roof)
      put(mid+dx,1.66,base+2.42,.14,h-base-2.4,.14,trim)
    }
    for(let i=0;i<10;i++){
      const d=.25+i*.5,g=ground(...front.at(mid,d))
      put(mid,d,g-.08,1.9,.12+Math.max(0,base-g)*Math.max(0,1-i/5),.51,'#b8a990')
    }
    // Inferred planting depths. Leave both entries and the Hilgard drive clear.
    const shrubs=cedar?[[1.45,1.62,1.18,2.25],[2.88,1.5,.77,1.95],
      [mid+2.35,1.66,.71,2.45],[mid+6.6,1.52,.88,2.13],
      [front.L-3.4,1.49,1.09,2.42],[front.L-1.42,1.5,1.2,2.58]]:
      [[2.97,1.64,.86,1.96],[front.L-1.18,2.8,1.04,.92],[front.L-2.6,3.18,.81,.68]]
    for(const [s,d,r,height] of shrubs){
      const g=ground(...front.at(s,d))
      put(s,d,g-.06,.08,height*.73,.08,'#655039')
      const v=(u,w,h)=>{const [x,z]=front.at(s+u,d+w);return [x,g+h,z]}
      for(let i=0;i<36;i++){
        const a=i*2.4,t=(i+.5)/36,radius=r*Math.sqrt(1-t*t)*(.65+.31*Math.sin(7*i+s)**2)
        const u=Math.cos(a)*radius,w=Math.sin(a)*radius*.64,h=height*(.21+.74*t)
        const tip=v(u,w,h),root=v(.29*u,.29*w,h*.62)
        const side=v(u*.72-.13*Math.sin(a),w*.72+.13*Math.cos(a),h-.12)
        tri(root,side,tip,'#51472e',true)
        for(let j=0;j<4;j++){
          const angle=a+j*1.59
          tri(tip,side,v(u+.22*Math.cos(angle),w+.21*Math.sin(angle),h+.09+.08*Math.cos(i+j)),
            ['#425f31','#607e3a','#789344','#4d7038'][(i+j)%4],true)
        }
      }
    }
    if(!cedar){
      for(let row=0;row<6;row++)for(let col=0;col<5;col++){
        const s=mid+1.39+col*.66,d=.46+row*.54
        put(s,d,ground(...front.at(s,d))-.045,.64,.075,.52,(row+col)%3?'#958e7d':'#a39c8b')
      }
      for(const side of [-1,1]){
        const s=mid+side*1.07
        for(let i=0;i<3;i++)put(s,.25+i*.49,base-.08-i*.13,.21,.33,.49,'#9e8161')
        put(s,.35,base+.22,.19,.65,.19,trim)
      }
    }
    for(let s=.12;s<front.L;s+=.21){
      if(Math.abs(s-mid)<1.1)continue
      if(cedar)put(s,2.45,ground(...front.at(s,2.45))-.08,.2,1.66,.12,wood)
      if(!cedar&&s<2.8)continue
      const d=cedar?2.89:3.9,g=ground(...front.at(s,d))
      put(s,d,g-.05,.23,.11,.69,'#79613e')
      for(let i=0;i<7;i++){
        const vertex=(u,v,h)=>{const [x,z]=front.at(s+u,d+v);return [x,g+h,z]}
        tri(vertex(-.075,0,.04),vertex(.075,.03,.06),vertex(.32*Math.cos(i*2.4),.32*Math.sin(i*2.4),.3+.32*Math.sin(i+s)**2),['#587034','#819644','#657837'][i%3],true)
      }
    }
  }
  replaceDefault(cell,h,{id:'northside-'+id,height:cedar?8.35:8.05,draw,blockedAt})
}
