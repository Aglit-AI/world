// Hearst south side. OSM contributors, ODbL, z14 fractional coordinates.
// Street and aerial views anchor front bays and roof forms. Rear openings,
// entry recesses, heights and garden dimensions are inferred.
import {installed,replaceDefault} from '../outline.js'
const homes=[
 [227634065,.38291,.07208,9.45,13.1,2,'#e1d9ca'],
 [227634059,.389,.072115,9.25,21.1,3,'#94b2c5'],
 [227634067,.396,.071155,11.8,23.2,2,'#d5bd92']
]
const a=.15,c=Math.cos(a),s=Math.sin(a)
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 for(const [id,u,v,w,d,n,paint] of homes){
  const x=(i+u-frame.ox)*frame.span,z=(j+v-frame.oz)*frame.span
  const U=(X,Z)=>c*(X-x)-s*(Z-z),V=(X,Z)=>s*(X-x)+c*(Z-z)
  const matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1)continue
   const ring=h.rim[0]
   if([-1,1].every(k=>[-1,1].every(l=>ring.some(p=>
    Math.hypot(U(...p)-k*w/2,V(...p)-l*d/2)<1.45))))matches.push([cell,h])
  }
  if(matches.length!==1)continue
  const [cell,h]=matches[0]
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||
     h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||
     h.mappedCanopy||h.mappedPost||h.entryId||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4))continue
  const west=id===227634065,blue=n===3,H=n*3.05,F=-d/2,W=w/2
  function blockedAt(X,Z){
   const t=Math.abs(U(X,Z)),r=V(X,Z)
   if(west&&t>=1.1&&t<=4.55&&r>=F-2.08&&r<=F-.62)return true
   return t<=W&&r<=-F&&r>=F+(t<.79?.95:0)
  }
  function draw(b,{box,tri,ground}){
   const base=b.base,trim='#f1ecdd',glass='#405663',metal='#55565a'
   function pos(t,y,r){return [x+c*t+s*r,base+y,z-s*t+c*r]}
   function block(t,y,r,l,m,p,col,role){box(...pos(t,y,r),l,m,p,a,col,role)}
   block(0,H/2-.55,.5,w,H+1.1,d-1,paint)
   for(const k of [-1,1])block(k*(W+.8)/2,H/2-.55,F+.5,W-.8,H+1.1,1,paint)
   block(0,(H+2.4)/2,F+.5,1.6,H-2.4,1,paint)
   block(0,1.12,F+.97,1.22,2.24,.08,'#624536')
   block(0,1.52,F+.92,.91,1.07,.04,glass)
   block(0,.03,F+.37,1.6,.08,1.24,'#b6afa4')
   for(const k of [-1,1]){
    block(k*.76,1.2,F-.03,.09,2.4,.12,trim)
    if(blue){
     block(k*2.62,1.22,F-.05,3.42,2.44,.12,metal)
     block(k*2.62,1.16,F-.13,3.18,2.32,.06,'#879ca8')
     for(let q=1;q<6;q++)block(k*2.62,q*.39,F-.17,3.18,.025,.04,'#627888')
    }
   }
   block(0,2.46,F-.21,1.95,.14,.6,trim)
   function pane(t,y,r,l,k){
    block(t,y,r,l+.16,1.51,.14,trim)
    block(t,y,r+k*.085,l,1.36,.05,glass,'pane')
    block(t,y,r+k*.13,.055,1.37,.045,trim)
    block(t,y-.76,r+k*.08,l+.26,.09,.25,trim)
   }
   for(let f=0;f<n;f++){
    const y=1.66+3.05*f
    for(const k of [-1,1]){
     if(f||!blue)pane(k*W*.56,y,F,blue?1.65:2.24,-1)
     pane(k*W*.49,y,-F,1.52,1)
     for(let r=F+2;r<-F-1;r+=4){
      block(k*W,y,r,.14,1.48,1.47,trim)
      block(k*(W+.09),y,r,.06,1.32,1.31,glass,'pane')
      block(k*(W+.13),y,r,.04,1.32,.05,trim)
     }
    }
    if(blue&&f)pane(0,y,F,.74,-1)
   }
   block(0,H,F+d/2,w+.42,.2,d+.42,trim)
   if(west){
    const ridge=r=>pos(0,H+1.14,r),edge=(k,r)=>pos(k*(W+.3),H+.1,r)
    for(const k of [-1,1]){
     const front=k*(F-.28),rear=-front
     const p=edge(k,front),q=edge(k,rear)
     tri(ridge(front),ridge(rear),q,'#bc9678',true)
     tri(ridge(front),q,p,'#bc9678',true)
     tri(edge(k,front),edge(-k,front),ridge(front),paint)
     block(k*(W+.29),H+.04,0,.11,.16,d+.56,trim)
    }
    block(0,H+1.14,0,.18,.09,d+.56,'#a57d65')
   }else{
    block(0,H+.11,0,w,.08,d,'#aaa9a4')
    for(const k of [-1,1]){
     block(k*W,H+.23,0,.18,.39,d,paint)
     block(0,H+.23,k*F,w,.39,.18,paint)
    }
    for(let l=0;l<3;l++)block(-1+l,H+.31,2+l,.4,.4,.43,metal)
   }
   if(west){
    for(const k of [-1,1]){
     for(let m=0;m<7;m++){
      const t=k*(1.36+m*.49),r=F-1.35
      const [X,,Z]=pos(t,0,r),y=ground(X,Z)-base
      block(t,y+.15,r,.51,.34,1.45,'#876953')
      block(t,y+.55,r,.63,.63+(m%3)*.14,.87,m%2?'#557341':'#486539')
      block(t,y+.91,r+.08,.43,.32,.57,'#789154')
     }
    }
   }
  }
  replaceDefault(cell,h,{id:'hearst-'+id,height:H+(west?1.2:.45),draw,blockedAt})
 }
}
