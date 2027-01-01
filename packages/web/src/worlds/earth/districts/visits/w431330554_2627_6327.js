// © OpenStreetMap contributors (ODbL), durantBuildings. South elevations.
// Esri World Imagery 37.86791,-122.26015 and Google Street View
// WFvYe5ZpISPGAKh5ncAH8w March 2025. Heights, recess depths, rear slopes inferred.
import {replaceDefault} from '../outline.js'
import {preserved} from '../handmade.js'

const fronts=[
  [431330554,8370,-11302,8528,-10169,19.65],
  [431330560,8014,-12542,8168,-11465,11.5]
]
const free=h=>!preserved(h)&&!h.authored&&!h.model&&!h.campusArt&&!h.draw&&
  !h.claimed&&!h.owner&&!h.reserved&&!h.hidden&&!h.part&&!h.plan&&!h.edited&&
  !h.planOnly&&!h.colonnade&&!h.mappedCanopy&&!h.mappedPost&&!h.reconstruction&&!h.profile&&!h.surveyHeight&&!h.tiered&&!h.lift&&!h.roofHeight&&!h.shape&&
  !h.entryId&&!h.reviewedShell&&!h.residence&&h.unknown&&!h.levels&&h.rim?.length===1&&
  !h.entry&&!h.arrivalDoor&&!h.doors?.length&&[undefined,4].includes(h.detailTier)&&
  [undefined,4].includes(h.coverageTier)

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const cells=[...data.cells.values()]
  const hosts=[...new Set(cells.flatMap(c=>c.houses))]
  const pos=(a,b)=>frame.position(37.867+a/1e7,-122.259+b/1e7)
  for(const [way,a,b,c,d,depth] of fronts){
    const id='durant/north/'+way
    if(cells.some(cell=>cell.sites?.some(s=>s.id===id)))continue
    const [x,z]=pos(a,b),[u,v]=pos(c,d)
    const near=([p,q],X,Z)=>Math.hypot(p-X,q-Z)<1.1
    const matches=hosts.filter(h=>h.rim?.[0]?.some((p,k,r)=>{
      const q=r[(k+1)%r.length]
      return near(p,x,z)&&near(q,u,v)||near(q,x,z)&&near(p,u,v)
    }))
    if(matches.length!==1||!free(matches[0]))continue
    const h=matches[0],east=way===431330554
    const W=Math.hypot(u-x,v-z),C=(u-x)/W,S=(v-z)/W,H=east?7.45:7.72
    const cell=cells.find(t=>t.houses.includes(h))
    const door=east?W-1.23:1.68
    const local=([p,q])=>[(p-x)*C+(q-z)*S,(q-z)*C-(p-x)*S]
    const ring=h.rim[0].map(local)
    function blockedAt(px,pz){
      const [t,o]=local([px,pz])
      if(Math.abs(t-door)<.83&&o> -1.24)return false
      if(o>0&&o<1.4&&Math.abs(t-(east?W*.26:W*.70))<1.96)return true
      let inside=false
      for(let k=0;k<ring.length;k++){
        const [a,b]=ring[k],[c,d]=ring[(k+1)%ring.length]
        if((b>o)!==(d>o)&&t<a+(o-b)*(c-a)/(d-b))inside=!inside
      }
      return inside
    }
    function draw(b,{box,quad}){
      const Y=b.base,H=b.eave-Y
      const pt=(t,o,y)=>[x+C*t-S*o,Y+y,z+S*t+C*o]
      const trim=east?'#f3efe3':'#ddd9ce',wall=east?'#d8d5c9':'#a8a59e'
      const roof=east?'#454448':'#736459',ink='#474440'
      function slab(t,o,y,w,l,r,color,rot=0){
        box(...pt(t,o,y),w,r,l,-Math.atan2(S,C)+rot,color)
      }
      function hip(left,right,front,back,y,rise,color){
        const mid=(left+right)/2,k=Math.min((right-left)*.46,(front-back)/2)
        const A=pt(left,front,y),B=pt(right,front,y),D=pt(left,back,y),E=pt(right,back,y)
        const F=pt(mid,front-k,y+rise),G=pt(mid,back+k,y+rise)
        quad(A,B,F,F,color)
        quad(B,E,G,F,color)
        quad(E,D,G,G,color)
        quad(D,A,F,G,color)
        slab(mid,front,y,right-left,.18,.19,trim)
      }
      hip(-.23,W+.23,.38,-depth,H,east?1.78:2.36,roof)
      if(!east)hip(.95,W-.97,-10.6,-18.5,H,1.85,'#827769')
      const bay=east?W*.26:W*.70
      // Raised porch. The door plane is behind both columns and the bay.
      // Close the other elevations on the measured polygon including the western dogleg.
      const edges=b.rim[0].map(local)
      for(let k=0;k<edges.length;k++){
        const [p,q]=edges[k],[a,d]=edges[(k+1)%edges.length]
        if(Math.abs(q)<1.1&&Math.abs(d)<1.1)continue
        const len=Math.hypot(a-p,d-q),rot=-Math.atan2(d-q,a-p)
        slab((a+p)/2,(q+d)/2,H/2-.32,len,.19,H+.64,wall,rot)
        slab((a+p)/2,(q+d)/2,H-.08,len+.1,.32,.2,trim,rot)
        // Rear and side fenestration inferred from floor spacing.
        for(let j=1;j<=Math.floor(len/3);j++){
          const f=j/(Math.floor(len/3)+1),t=p+(a-p)*f,o=q+(d-q)*f
          for(const y of [2.42,5.75]){
            slab(t,o,y,1.23,.26,1.95,trim,rot)
            slab(t,o,y,1.04,.29,1.72,ink,rot)
            slab(t,o,y,.94,.32,1.56,'#536067',rot)
            slab(t,o,y,1.05,.35,.065,trim,rot)
          }
        }
      }
      for(const [l,r] of [[0,door-.86],[door+.86,W]]){
        slab((l+r)/2,.105,H/2-.32,r-l,.24,H+.64,wall)
        for(let n=1;n<34;n++)slab((l+r)/2,.24,n*.218,r-l,.045,.028,'#928f87')
      }
      slab(door,.105,(H+3.67)/2,1.72,.24,H-3.67,wall)
      for(const sign of [-1,1])slab(door+sign*.86,-.56,1.83,.12,1.55,3.67,wall)
      function sash(t,o,y,w,r,rot=0){
        slab(t,o,y,w+.22,.16,r+.23,trim,rot)
        slab(t,o+.094,y,w,.084,r,ink,rot)
        slab(t,o+.15,y,w-.12,.054,r-.13,'#485157',rot)
        slab(t,o+.19,y+.12,w,.054,.064,trim,rot)
        slab(t,o+.21,y-r/2-.06,w+.24,.22,.09,trim,rot)
      }
      const rise=east?.76:1.08
      slab(door,-1.44,rise+1.27,2,.14,2.62,ink)
      slab(door,-1.35,rise+1.18,1.1,.09,2.32,'#756c5d')
      slab(door,-1.28,rise+1.64,.77,.07,.92,'#384046')
      slab(door,.21,rise/2,2.56,3.28,rise,wall)
      for(let k=0;k<6;k++)slab(door,2+k*.26,rise*(6-k)/12,2.3,.27,rise*(6-k)/6,east?'#ab735f':'#394d73')
      for(const side of [-1,1]){
        slab(door+side*1.13,1.7,2.44,.19,.23,3.24,trim)
        slab(door+side*1.13,1.7,3.85,.34,.36,.24,trim)
      }
      slab(door,1,4,2.98,2.22,.24,trim)
      // Turned porch capitals and stepped rail, outside the walking gap.
      for(const side of [-1,1]){
        const t=door+side*1.13
        slab(t,1.7,rise+.16,.34,.36,.32,trim)
        slab(t,1.7,3.68,.3,.32,.09,trim)
        for(let k=0;k<6;k++){
          const y=rise*(6-k)/6
          slab(t,2+k*.26,y+.37,.046,.046,.77,ink)
          slab(t,2+k*.26,y+.76,.065,.29,.067,ink)
        }
      }
      const top=east?7.07:4.12
      slab(bay,.7,top/2,2.48,1.23,top,wall)
      for(const sign of [-1,1]){
        slab(bay+sign*1.59,.76,top/2,1.37,.2,top,wall,sign*.89)
        sash(bay+sign*1.59,.89,2.44,.79,1.75,sign*.89)
        if(east)sash(bay+sign*1.59,.89,5.75,.79,1.64,sign*.89)
      }
      sash(bay,1.43,2.45,1.95,1.84)
      for(const y of [1.24,3.78,top])slab(bay,1.33,y,2.65,.33,.14,trim)
      if(east){
        sash(bay,1.43,5.75,1.88,1.62)
        hip(bay-2,bay+2,1.56,-1.8,top,.84,roof)
        // Projecting cornice, bay eyebrow and paired sash meeting rails.
        slab(W/2,.72,H-.10,W+.48,1.1,.16,trim)
        slab(W/2,1.23,H+.01,W+.61,.26,.12,roof)
        slab(bay,1.67,7.08,2.77,.26,.15,trim)
        for(const side of [-1,1]){
          const l=pt(bay+side*1.53,1.81,7.13),r=pt(bay,1.81,7.56)
          quad(l,r,pt(bay,1.81,7.46),pt(bay+side*1.53,1.81,7.03),trim)
        }
        for(const y of [2.45,5.75]){
          slab(bay-.59,1.64,y,.075,.065,1.83,trim)
          slab(bay+.99,1.6,y,.1,.14,1.97,trim)
        }
        for(let k=0;k<9;k++)slab(bay,1.36,3.53+k*.123,2.46,.07,.026,'#b6b2a5')
        for(const t of [5.85,6.96])for(const y of [2.45,5.75])sash(t,.36,y,.93,1.64)
        slab(W/2,-.56,H+.76,2.26,1.75,1.65,wall)
        for(const t of [W/2-.48,W/2+.48])sash(t,.37,H+.8,.72,1.18)
        slab(W/2,-.52,H+1.66,2.68,2.28,.18,roof)
      }else{
        slab(bay,.71,5.82,4.44,1.13,3.48,wall)
        for(const t of [bay-.49,bay+.49])sash(t,1.33,5.84,.78,2.04)
        sash(1.94,.36,5.84,.8,2.14)
        slab(W/2,1.41,4.26,W,.25,.69,trim)
        for(let k=0;k<39;k++)slab((k+.5)*W/39,1.56,4.26,.06,.08,.54,wall)
        hip(-.12,3.94,.78,-3.32,H,3.77,'#655446')
        const L=pt(bay-2.6,1.54,H),R=pt(bay+2.6,1.54,H),T=pt(bay,1.54,H+1.66)
        const P=pt(bay,-3,H+1.66)
        quad(L,R,T,T,wall)
        // Pierced gable trim, narrow shingle courses and central king post.
        for(const sign of [-1,1]){
          const p=bay+sign*2.64
          quad(pt(p,1.6,H),pt(bay,1.6,H+1.7),pt(bay,1.6,H+1.55),pt(p,1.6,H-.15),trim)
          const t=bay+sign*1.94
          quad(pt(t,1.64,3.91),pt(t-sign*.54,1.64,3.91),pt(t,1.64,3.29),pt(t,1.64,3.29),trim)
        }
        slab(bay,1.61,H+.92,.09,.09,1.39,trim)
        slab(bay,1.61,H+.72,2.82,.09,.1,trim)
        for(let k=0;k<7;k++)slab(bay,1.56,H+.06+k*.2,4.74-k*.59,.03,.031,'#726c65')
        for(let k=0;k<14;k++)slab(bay,1.3,4.64+k*.205,4.39,.05,.035,'#827f77')
        for(const y of [1.18,3.65,4.57,7.44])slab(bay,1.49,y,4.28,.22,.1,trim)
        slab(bay,1.64,3.66,2.08,.1,.32,trim)
        for(let k=0;k<8;k++)slab(bay-.88+k*.25,1.71,3.66,.135,.06,.17,ink)
        slab(bay,1.65,2.44,1.86,.046,.86,'#979589')
        // Small projecting dormer on the steep west turret.
        slab(1.92,.59,H+.54,1.12,1.05,1.18,wall)
        sash(1.92,1.16,H+.54,.52,.89)
        hip(1.19,2.65,1.41,-.16,H+1.12,.72,'#655446')
        slab(1.92,.86,H-.11,4.12,.44,.17,trim)
        for(const t of [.35,1.32,2.57,3.55])slab(t,.45,H-.32,.13,.45,.42,ink)
        quad(L,T,P,pt(bay-2.6,-3,H),roof)
        quad(T,R,pt(bay+2.6,-3,H),P,roof)
      }
    }
    const replacement=replaceDefault(cell,h,{id,height:H,draw,blockedAt})
    replacement.levels=2
    replacement.pitched=false
  }
}
