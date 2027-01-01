// Channing Way. OSM contributors, ODbL. Esri aerial and Google Street View March 2025.
// 43047365 reserved by EFTO-4274. Heights, rear and west wall detail inferred.
import {replaceDefault,installed} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const expected=[[-1638,3240],[-1312,5706],[-4394,6371],[-4721,3891]]
    .map(([a,b])=>frame.position(37.867+a/1e7,-122.259+b/1e7))
  const close=([x,z],[u,v])=>Math.hypot(x-u,z-v)<.85
  const found=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    const ring=h.rim?.[0]
    if(ring?.length===4&&expected.every(p=>ring.some(q=>close(p,q))))found.push({cell,h})
  }
  if(found.length!==1)return
  const [{cell,h}]=found
  if(installed(h)||h.hidden||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
    h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||
    h.lift||h.tiered||h.doors?.length||h.physicsDoors?.length||h.entry||h.claimed||
    h.reserved||h.reconstruction||h.arrivalDoor||h.front?.entrance!=null||
    (h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rim?.length!==1)return
  const p=expected.map(pt=>h.rim[0].find(q=>close(pt,q))),height=11.4
  const edges=p.map(([x,z],n)=>{
    const [u,v]=p[(n+1)%4],L=Math.hypot(u-x,v-z)
    return {x,z,L,c:(u-x)/L,s:(v-z)/L}
  })
  if(edges[0].c<.95||Math.abs(edges[0].L-22)>1)return
  const door=edges[0].L*5/6
  function blockedAt(X,Z){
    return edges.some(({x,z,c,s,L},n)=>{
      const t=(X-x)*c+(Z-z)*s
      return t>=-.12&&t<=L+.12&&Math.abs((Z-z)*c-(X-x)*s)<.18&&(n!==0||Math.abs(t-door)>1.12)
    })
  }
  function draw(b,{box,tri,ground}){
    const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
    const stone='#cfb497',pale='#e5d1b3',sand='#b8997b',metal='#676f69',glass='#384955'
    for(const [y,col] of [[H,'#aaa9a1'],[.015,'#887968']]){
      const v=p.map(([x,z])=>[x,base+y,z])
      tri(v[0],v[2],v[1],col);tri(v[0],v[3],v[2],col)
    }
    edges.forEach(({x,z,c,s,L},n)=>{
      const put=(t,y,d,w,h,depth,col)=>box(x+c*t+s*d,base+y,z+s*t-c*d,w,h,depth,-Math.atan2(s,c),col)
      const band=(y,h,d,col)=>put(L/2,y,0,L+.04,h,d,col)
      band(H+.15,.32,.27,pale)
      if(n){
        band((H-1)/2,H+1,.18,n===3?'#ae8466':'#ab7963')
        if(n===3)for(let q=0;q<8;q++){
          const t=(q+.5)*L/8
          put(t,5.5,.12,.42,11,.18,sand)
          put(t,8.65,.14,2.42,2.55,.12,'#88634d')
          put(t,8.65,.22,2.21,2.3,.08,glass)
          put(t,8.65,.29,.09,2.3,.09,metal)
          put(t,7.43,.24,2.52,.18,.36,pale)
        }
        return
      }
      const w=L/6
      band((H+3.4)/2,H-3.4,.28,stone)
      for(const [y,h,d,col] of [[6.1,.26,.55,pale],[6.48,.66,.35,sand],[6.93,.19,.6,pale],[10.3,.25,.52,sand],[10.64,.42,.6,stone],[11,.17,.86,pale],[11.25,.26,.68,stone]])band(y,h,d,col)
      for(let q=0;q<6;q++){
        const t=w*(q+.5)
        put(t,8.58,.16,w-.38,3,.14,sand)
        put(t,8.54,.25,w-.67,2.66,.08,q%2?glass:'#4a5963')
        for(const f of [-.41,-.15,.15,.41])put(t+w*f,8.56,.33,.11,2.8,.13,metal)
        put(t,9.35,.33,w-.62,.1,.12,metal)
        put(t,7.14,.33,w-.32,.18,.45,pale)
        for(let j=0;j<7;j++)put(t+(j-3)*w/7,10.83,.35,.22,.23,.14,sand)
      }
      for(let q=0;q<=6;q++){
        const t=q*w
        put(t,8.59,.26,.34,3.06,.4,pale)
        put(t,10.08,.32,.54,.22,.46,stone)
        if(q%2)continue
        put(t,2.58,.04,.64,7,.6,stone)
        put(t,3,.37,.51,5.56,.08,'#d7c3ae')
        for(let j=0;j<9;j++)put(t,.63+j*.58,.425,.28,.26,.045,'#bda598')
        put(t,5.8,.34,.84,.33,.51,pale)
        for(const sign of [-1,1])put(t+sign*.24,6.38,.34,.19,.95,.38,sand)
      }
      for(let q=0;q<3;q++){
        const t=(2*q+1)*w
        put(t,5,.15,2*w-.79,1.66,.12,glass)
        for(let j=-2;j<=2;j++)put(t+j*(2*w-.8)/6,5,.26,.09,1.7,.12,metal)
        put(t,3.79,.24,2*w-.6,.72,.44,stone)
        if(q<2){
          put(t,1.29,-.28,2*w-.6,4.35,.1,'#29343a')
          for(let j=-2;j<=2;j++)put(t+j*w*.29,1.68,-.14,.075,3.4,.13,metal)
          for(let j=1;j<12;j++)put(t,j*.285,-.06,2*w-.63,.024,.045,'#858782')
        }else for(const side of [-1,1]){
          put(t+side*(w+1.14)/2,1.25,0,w-1.14,4.35,.28,stone)
          put(t+side*1.19,1.69,-.48,.16,3.4,1.14,sand)
          put(t+side*1.31,1.7,.24,.27,3.4,.34,pale)
        }
      }
      // Paved frontage, no lawn or planted bed in the March panorama.
      put(L/2,-.085,1.04,L,.12,1.88,'#aaa69f')
      for(let q=0;q<6;q++)put(L*.74,H+.32,0-5-q*3.6,1.45,.63,1.6,'#858683')
    })
  }
  replaceDefault(cell,h,{id:'channing-37060734',height,draw,blockedAt})
}
