// EFTO-4254 · © OpenStreetMap contributors, ODbL (durantBuildings).
// Esri aerial 19/202475–6/84094 and March 2025 Street View ctMHXOUhEXqu-_sV9im5MQ.
// Two visible floors override the detached building's one-level tag.
// Heights, hidden elevations, rear wing and porch depths are inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const sites=[
  [431330588,[14422,19269,14574,20490,14637,20630,14768,20664,15084,20601,15080,20567,15276,20528,15272,20496,15456,20459,15287,19097]],
  [431330555,[13643,17666,11852,17985,12190,21031,13561,20787,13411,19435,12813,19542,12740,18890,13759,18708]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,coords] of sites){
    const points=[]
    for(let k=0;k<coords.length;k+=2)
      points.push(frame.position(37.867+coords[k]/1e7,-122.259+coords[k+1]/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==points.length)continue
      const ring=points.map(([a,b])=>{
        let nearest, distance=.65
        for(const point of h.rim[0]){
          const d=Math.hypot(point[0]-a,point[1]-b)
          if(d<distance){nearest=point;distance=d}
        }
        return nearest
      })
      if(!ring.includes(undefined)&&new Set(ring).size===points.length)matches.push({cell,h,ring})
    }
    if(matches.length!==1)continue
    const [{cell,h,ring}]=matches
    if(preserved(h)||h.authored||h.draw||h.model||h.campusArt||h.plan||h.reconstruction||
      h.claimed||h.reserved||h.hidden||h.owner||h.part||h.edited||h.profile||h.protected||
      h.mappedEntry||h.anchor||h.fittings?.length||h.lift||h.styleInfo?.spec||h.tiered||
      h.planOnly||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.doors?.length||h.entry||h.arrivalDoor||h.levels>2||
      (h.detailTier!=null&&h.detailTier!==4)||(h.coverageTier!=null&&h.coverageTier!==4))continue
    const wood=way===431330588,id='southside/bowditch-north/'+way
    const wall=wood?6.65:7.15,height=wall+(wood?2.34:1.8)
    const edges=ring.map(([x,z],k)=>{
      const [u,v]=ring[(k+1)%ring.length],L=Math.hypot(u-x,v-z)
      const c=(u-x)/L,s=(v-z)/L,door=k===(wood?7:2)
      // Keep both porch axes fixed across projections and quantized stock rings.
      const count=door?(wood?1:3):Math.max(1,Math.round(L/(wood?3.35:4.4)))
      return {x,z,c,s,L,k,count,width:L/count,entry:door?Math.floor(count/2):-1}
    })
    const recess=wood?.98:1.48,half=wood?.68:1.04
    function blockedAt(x,z){
      return edges.some(e=>{
        const a=x-e.x,b=z-e.z,t=a*e.c+b*e.s,d=b*e.c-a*e.s
        if(t<0||t>e.L)return false
        const r=Math.abs(t-(e.entry+.5)*e.width)
        if(e.entry>=0&&r<half)return false
        return Math.abs(d)<.14||(e.entry>=0&&r<half+.16&&d>=-recess&&d<.08)
      })
    }
    function draw(b,{box,tri,quad,T}){
      const base=b.base,trim=wood?'#323637':'#eee2ca',roof=wood?'#69483c':'#555457'
      const deck=b.rim[0].map(([x,z])=>new T.Vector2(x,z))
      const vertex=k=>[deck[k].x,base+wall,deck[k].y]
      for(const [a,c,d] of T.ShapeUtils.triangulateShape(deck,[])){
        tri(vertex(a),vertex(d),vertex(c),roof)
        tri(vertex(a),vertex(c),vertex(d),'#c0ae97')
      }
      for(const {x,z,c,s,L,k,count,width:w,entry} of edges){
        const yaw=-Math.atan2(s,c)
        const at=(t,d,y)=>[x+c*t-s*d,base+y,z+s*t+c*d]
        const block=(t,d,y,W,D,H,col)=>box(...at(t,d,y),W,H,D,yaw,col)
        // Street-side planting only. Keep the path and shared drive free.
        if(entry>=0){
          const center=(entry+.5)*w,reach=wood?4.2:5.35
          block(center,reach/2,.018,wood?1.56:2.42,reach,.036,'#b9ada0')
          function foliage(t,d,y,r,h,tone){
            const point=(i,v,q)=>at(t+r*q*Math.cos(i*Math.PI/4),d+r*q*Math.sin(i*Math.PI/4),y+v*h)
            for(let i=0;i<8;i++){
              const a=point(i,.43,1),b=point(i+1,.43,1)
              const u=point(i,.82,.7),v=point(i+1,.82,.7)
              const col=i%3?tone:'#597340'
              tri(a,b,at(t,d,y),tone)
              quad(a,u,v,b,col)
              tri(u,at(t,d,y+h),v,col)
            }
          }
          if(wood){
            block(-2.05,1.86,.045,3.76,3.48,.09,'#895940')
            for(let i=0;i<6;i++)foliage(-.59-i*.56,1.43+.23*(i%2),.08,.42,.54+i%3*.16,'#5c6937')
            for(let i=0;i<5;i++)block(1.75+i*.22,.64,1.01,.085,.12,2.02,'#43312b')
            block(2.19,.64,1.74,1.02,.1,.13,'#493727')
          }else{
            for(const side of [-1,1]){
              const span=L/2-1.24
              block(center+side*(1.24+span/2),reach/2,.025,span,reach,.05,'#748648')
              block(center+side*(1.24+span/2),1.07,.065,span,1.84,.08,'#67513b')
              for(let m=0;m<7;m++)foliage(center+side*(1.98+m*.69),1.52,.08,.71,1.2+.14*(m%3),'#36542f')
              for(let m=0;m<3;m++)block(center+side*1.21,1.2+m*1.66,.43,.052,.052,.86,'#413d37')
              block(center+side*1.21,2.86,.88,.06,3.42,.06,'#413d37')
            }
            const t=L-1.34
            block(t,2.57,1.99,.21,.2,3.98,'#645447')
            for(let m=0;m<5;m++){
              const angle=m*1.257
              foliage(t+.97*Math.cos(angle),2.57+.87*Math.sin(angle),3.15+.52*(m%3),1.17,2.19,'#67814b')
            }
          }
        }
        block(L/2,.08,wall,L+.08,.39,.19,trim)
        if(wood)block(L/2,.12,3.49,L+.09,.45,.16,roof)
        for(let n=0;n<count;n++)for(let f=0;f<2;f++){
          const t=(n+.5)*w,y=f*wall/2,H=wall/2
          const paint=wood?(f?'#cb8961':'#884b38'):'#c8b5a1'
          const door=!f&&n===entry
          const W=door?half*2:w<.94?0:Math.min(w*.72,wood?2.28:2.56)
          const sill=door?0:f?.68:1.02,top=door?2.58:wood?2.55:2.84
          if(!W){block(t,-.09,y+H/2,w,.18,H,paint);continue}
          const side=(w-W)/2
          for(const dir of [-1,1])block(t+dir*(w-side)/2,-.09,y+H/2,side,.18,H,paint)
          block(t,-.09,y+(H+top)/2,W,.18,H-top,paint)
          if(door){
            for(const dir of [-1,1]){
              block(t+dir*(half+.07),-recess/2,top/2,.14,recess,top,paint)
              block(t+dir*(half-.05),-recess,top/2,.09,.12,top,trim)
              block(t+dir*(half+.24),.67,1.36,.19,.22,2.72,paint)
            }
            block(t,.03,2.71,W+.91,2*recess,.24,paint)
            block(t,.06,2.88,W+1.06,2*recess+.13,.1,roof)
            block(t,-recess,2.39,W,.12,.31,trim)
            continue
          }
          block(t,-.09,y+sill/2,W,.18,sill,paint)
          const mid=y+(sill+top)/2
          block(t,-.105,mid,W,.045,top-sill,'#45575c')
          for(const v of [sill,top,top-.45])block(t,.005,y+v,W+.12,.14,.075,trim)
          const panes=Math.ceil(W/.88)
          for(let m=0;m<=panes;m++)block(t-W/2+m*W/panes,0,mid,.058,.105,top-sill,trim)
          if(wood){
            for(let m=0;m<6;m++)block(t,.012,y+.11+m*.15,w,.036,.028,f?'#ad704c':'#60382c')
            for(let m=0;m<panes*2;m++)block(t-W/2+(m+.5)*W/(panes*2),.02,y+top-.22,.029,.08,.43,trim)
          }
        }
      }
      // Hipped house and east hall, flat western wing and lower connecting roof.
      const hip=(edge,depth,rise,color)=>{
        const {x,z,c,s,L}=edges[edge]
        const p=(t,d,h)=>[x+c*t+s*d,base+wall+h,z+s*t-c*d]
        const a=p(-.22,-.22,0),b=p(L+.22,-.22,0),g=p(L+.22,depth,0),d=p(-.22,depth,0)
        const inset=Math.min(depth*.44,L*.42)
        const u=p(inset,depth/2,rise),v=p(L-inset,depth/2,rise)
        quad(a,b,v,u,color);quad(d,u,v,g,color);tri(a,u,d,color);tri(b,g,v,color)
        quad(u,v,b,a,color);quad(g,v,u,d,color);tri(d,u,a,color);tri(v,g,b,color)
      }
      if(wood)hip(9,10.9,2.34,roof)
      else{
        hip(2,11.65,1.8,roof)
        const {x,z,c,s,L}=edges[0]
        box(x+c*L/2+s*4.58,base+wall+.05,z+s*L/2-c*4.58,L,.12,9.16,-Math.atan2(s,c),'#b9b5aa')
        const e=edges[5]
        box(e.x+e.c*e.L/2+e.s*3.1,base+wall+.09,e.z+e.s*e.L/2-e.c*3.1,e.L,.2,6.2,-Math.atan2(e.s,e.c),'#80938b')
      }
    }
    const shell=replaceDefault(cell,h,{id,height,draw,blockedAt})
    Object.assign(shell,{levels:2,shape:'flat',pitched:false,roofHeight:0})
  }
}
