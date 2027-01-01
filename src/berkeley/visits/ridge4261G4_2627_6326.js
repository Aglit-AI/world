// Google Maps aerial and March 2025 Ridge / Le Roy street views.
// Inferred heights, garden depths, side and rear bays, entry positions and vegetation.
import {installed,replaceDefault} from '../outline.js'
const rings=[
 [[3536,3713],[3541,3745],[3522,3748],[3517,3716]],
 [[3567,3704],[3568,3719],[3569,3718],[3570,3732],[3571,3732],[3572,3738],[3571,3738],[3572,3740],[3569,3741],[3569,3742],[3564,3743],[3563,3742],[3555,3744],[3555,3743],[3551,3742],[3550,3726],[3549,3726],[3544,3709],[3545,3707]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,k)=>{
 const p=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180))
 const matches=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
 const r=h.rim?.[0]
 if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<.3)))matches.push({cell,h})
 }
 if(matches.length!==1)return
 const [{cell,h}]=matches
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 const id='ridge4261G4-'+k,height=k?9.8:6.35
 const edges=p.map(([x,z],n)=>{
 const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
 const door=n===(k?11:1)?L*(k?.5:.75):null
 return {x,z,a,b,L,door,at:(s,d)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 function blockedAt(x,z){return edges.some(({x:u,z:v,a,b,L,door})=>{
 const s=(x-u)*a+(z-v)*b
 return s>-.06&&s<L+.06&&Math.abs((x-u)*b-(z-v)*a)<.14&&(door===null||Math.abs(s-door)>.79)
 })}
 function draw(B,{box,tri,T,ground}){
 const base=B.base,top=B.eave,wall=k?'#d7d8cd':'#994d39',trim=k?'#fcfaf0':'#603c32'
 for(const face of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))
 tri(...face.reverse().map(i=>[p[i][0],top,p[i][1]]),k?'#d5d0c5':'#736c65',true)
 for(const {a,b,L,door,at} of edges){
 const yaw=Math.atan2(-b,a)
 function put(s,d,y,w,H,t,c){const [x,z]=at(s,d);box(x,y+H/2,z,w,H,t,yaw,c)}
 const low=Math.min(base,ground(...at(0,0)),ground(...at(L,0)))-.23
 if(door===null)put(L/2,0,low,L+.05,top-low,.16,wall)
 else{
 for(const side of [-1,1]){
 const len=(side<0?door:L-door)-.8
 put(door+side*(.8+len/2),0,low,len,top-low,.16,wall)
 put(door+side*.84,-.35,low,.11,base+2.52-low,.92,trim)
 }
 put(door,0,base+2.5,1.62,top-base-2.5,.18,wall)
 put(door,.24,base+2.48,2,.13,.82,trim)
 }
 put(L/2,0,top-.15,L+.16,.21,.43,trim)
 if(k)put(L/2,-.04,top-2.92,L+.08,2.83,.23,'#45474a')
 for(let y=base+.25;y<top-(k?3:0);y+=k?.26:.18)put(L/2,.085,y,L,.019,.021,k?'#b7bdb5':'#7b4135')
 const count=Math.floor(L/2.15)
 for(let f=0;f<(k?3:2);f++)for(let q=0;q<count;q++){
 const s=L*(q+.5)/count,w=Math.min(1.86,L/count-.48),y=base+.86+f*(k?3.21:3.07)
 if(door!==null&&(!f&&Math.abs(s-door)<1.7||!k&&Math.abs(s-L*.48)<1.45))continue
 const d=f===2?.44:.14
 if(f===2)put(s,.15,y-.4,w+.38,2.35,.55,wall)
 put(s,d,y,w,1.52,.12,trim)
 put(s,d+.073,y+.09,w-.17,1.32,.04,(f+q)%3?'#536973':'#94a4a4')
 put(s,d+.11,y,.064,1.5,.06,trim)
 put(s,d+.08,y-.06,w+.18,.09,.28,trim)
 if(k)put(s,d+.11,y+.78,w,.05,.06,trim)
 }
 if(door===null)continue
 if(!k){
 put(L*.48,.31,low,1.57,top-low+.62,.75,'#aa624a')
 for(let y=base;y<top+.59;y+=.13)put(L*.48,.69,y,1.57,.014,.02,'#cd9376')
 put(L*.48,.31,top+.6,1.68,.12,.83,'#694538')
 }
 for(let m=0;m<15;m++){
 const s=L*(m+.5)/15
 if(Math.abs(s-door)<1.14)continue
 const y=ground(...at(s,2))
 put(s,2,y,.052,1.39,.052,'#393734')
 put(s,2,y+1.19,L/15,.045,.06,'#393734')
 put(s,1.55,y,.65,.46+.23*Math.sin(m)**2,.72,m%2?'#43603a':'#577440')
 }
 for(let m=0;m<6;m++)put(door,.35+m*.58,ground(...at(door,.35+m*.58)),1.6,.034,.58,'#bbb5aa')
 // Ridge has a broad conifer west of the gate. Keep the corner walk clear.
 for(const s of (k?[L*.96]:[L*.12,L*.94])){
 const evergreen=!k&&s>L/2
 const [x,z]=at(s,2.75),y=ground(x,z),H=k?6.1:evergreen?10:5
 function limb(A,B,r,R){
 const point=(P,t,j)=>[P[0]+t*Math.cos(j*1.0472),P[1],P[2]+t*Math.sin(j*1.0472)]
 for(let j=0;j<6;j++){
 const u=point(A,r,j),v=point(A,r,j+1),w=point(B,R,j),q=point(B,R,j+1)
 const bark=j%3?'#634e40':'#80634b'
 tri(u,v,w,bark,true);tri(v,q,w,bark,true)
 }}
 const radius=evergreen?.32:.14
 limb([x,y-.12,z],[x,y+.42,z],radius*1.48,radius)
 limb([x,y+.42,z],[x,y+H*.94,z],radius,.032)
 for(let m=0;m<23;m++){
 const a=m*2.4,t=m/23,r=(evergreen?2.1*(1-t*.88):1.7*Math.sin(.56+2.35*t))*(.87+.12*Math.sin(m*9))
 const Y=y+H*(.37+t*.57),X=x+r*Math.cos(a),Z=z+r*Math.sin(a)
 const end=[X,Y+(evergreen?-.18:.54),Z]
 limb([x,Y-.38,z],end,.067,.016)
 for(let j=0;j<8;j++){
 const b=a+j*2.4,d=.37+.31*Math.sin(j*7+m)**2
 const mid=[X+d*Math.cos(b),end[1]+.36*Math.sin(j*5),Z+d*Math.sin(b)]
 const c=(evergreen?['#244737','#355537','#506538']:['#415d34','#57783f','#728d49'])[(m+j)%3]
 const tip=[mid[0]+.34*Math.cos(b),mid[1]-.28,mid[2]+.34*Math.sin(b)]
 for(const side of [-1,1])tri(end,[mid[0]-.33*side*Math.sin(b),mid[1]+.24,mid[2]+.33*side*Math.cos(b)],tip,c,true)
 }
 }
 }
 }
 }
 replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
