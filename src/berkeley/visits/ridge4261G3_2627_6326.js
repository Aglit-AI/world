// Ridge Road, Esri aerial and March 2025 Google panorama f_2reL1-3MBt5EX-FcLL0g.
// Rear massing, openings, floor heights, plants and roof pitches inferred.
import {installed,replaceDefault} from '../outline.js'
const rings=[
[[3491,3708],[3492,3716],[3502,3714],[3502,3717],[3504,3716],[3506,3726],[3504,3726],[3507,3747],[3511,3746],[3511,3752],[3493,3755],[3492,3751],[3490,3751],[3488,3739],[3486,3739],[3482,3710]],
[[3509,3709],[3506,3691],[3535,3687],[3536,3693],[3532,3693],[3534,3705]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 rings.forEach((ring,k)=>{
 const p=ring.map(([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(6326+y/4096)/16384)))*180/Math.PI,(2627+x/4096)*360/16384-180))
 const hits=[]
 for(const cell of data.cells.values())for(const h of cell.houses){
 const r=h.rim?.[0]
 if(h.rim?.length===1&&r.length===p.length&&p.every(([x,z])=>r.some(([u,v])=>Math.hypot(x-u,z-v)<.32)))hits.push({cell,h})
 }
 if(hits.length!==1)return
 const [{cell,h}]=hits
 if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
 const height=k?5.9:7.05,id='ridge4261G3-'+k
 const edges=p.map(([x,z],n)=>{
 const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
 const front=n===(k?5:9),door=front?L*.73:null
 return {x,z,L,a,b,front,door,at:(s,d=0)=>[x+a*s+b*d,z+b*s-a*d]}
 })
 function blockedAt(x,z){return edges.some(({x:u,z:v,L,a,b,door})=>{
 const s=(x-u)*a+(z-v)*b
 return s>-.08&&s<L+.08&&Math.abs((x-u)*b-(z-v)*a)<.16&&(door===null||Math.abs(s-door)>.76)
 })}
 function draw(B,{box,tri,ground,T}){
 const base=B.base,top=B.eave,wall=k?'#99735c':'#ded4ba',trim='#f7f4e9',glass='#485961'
 for(const ix of T.ShapeUtils.triangulateShape(p.map(([x,z])=>new T.Vector2(x,z)),[]))tri(...ix.reverse().map(i=>[p[i][0],top,p[i][1]]),k?'#757979':'#a18465',true)
 for(const {at,a,b,L,front,door} of edges){
 const yaw=Math.atan2(-b,a)
 function put(s,d,y,w,h,t,c,r=0){if(w<=0||h<=0)return
 const [x,z]=at(s,d);box(x,y+h/2,z,w,h,t,yaw+r,c)}
 const low=Math.min(base,ground(...at(0)),ground(...at(L)))-.2
 if(front){
 put((door-.78)/2,0,low,door-.78,top-low,.18,wall)
 put((door+.78+L)/2,0,low,L-door-.78,top-low,.18,wall)
 put(door,0,base+2.55,1.58,top-base-2.55,.18,wall)
 for(const side of [-1,1])put(door+side*.8,-.31,base,.12,2.6,.74,trim)
 put(door,-.64,base+2.13,1.47,.37,.08,glass)
 }else put(L/2,0,low,L+.07,top-low,.18,wall)
 put(L/2,0,top-.16,L+.16,.2,.45,trim)
 const count=Math.max(1,Math.round(L/2.65))
 function windowBay(s,y,w,h,d){
 put(s,d,y,w+.13,h+.14,.1,trim)
 put(s,d+.06,y+.07,w,h,.04,glass)
 put(s,d+.1,y+h*.52,w,.05,.04,trim)
 put(s,d+.09,y,w+.22,.08,.18,trim)}
 if(L>1.9)for(let q=0;q<count;q++){
 const s=L*(q+.5)/count,w=Math.min(1.22,L/count*.5)
 if(!front||Math.abs(s-door)>1.5)windowBay(s,base+.78,w,1.54,.12)
 if(k||!front)windowBay(s,base+height/2+.66,w,1.42,.12)}
 if(!front)continue
 if(!k){
 for(const f of [.02,.34,.64,.98])put(L*f,1.26,base,.15,3.26,.15,trim)
 put(L/2,.68,base+3.12,L+.32,.24,1.65,trim)
 put(L/2,1.3,base+3.35,L,1.1,.14,wall)
 for(let n=0;n<10;n++)windowBay((n+.5)*L/10,base+4.46,L/10-.09,1.18,1.33)
 put(L/2,.69,base+5.86,L+.45,.19,1.78,trim)
 const pt=(s,d,h)=>{const [x,z]=at(s,d);return [x,top+h,z]}
 for(const side of [-1,1]){
 const s=L/2+side*(L/2+.32),r=pt(L/2,-.28,2.72),t=pt(L/2,-15,2.72)
 tri(pt(s,.22,0),pt(s,-18,0),r,'#a28261',true)
 tri(r,pt(s,-18,0),t,'#967659',true)
 if(side===1)tri(pt(0,0,0),pt(L,0,0),r,wall,true)
 }
 tri(pt(-.32,-18,0),pt(L+.32,-18,0),pt(L/2,-15,2.72),'#997959',true)
 windowBay(L/2,top+.27,.83,1.06,.12)
 }
 for(let q=0;q<13;q++){
 const s=.4+q*.36;if(s>L*.55)break
 const y=ground(...at(s,2))
 put(s,2,y,.4,.16,.92,'#6a533e')
 for(let m=0;m<5;m++)put(s+.14*Math.cos(m*2),2+.27*Math.sin(m*2),y+.12,.2,.34+.27*Math.sin(q+m)**2,.23,['#546934','#788539','#365636'][m%3],m)
 if(q%3===0)put(s,2,y+.69,.09,.18,.1,'#d46033')}
 // Palm behind the front gable and hedge along the outer fence. Positions inferred.
 if(!k){
 const [cx,cz]=at(-1.4,-11),g=ground(cx,cz)
 function stem(t,theta){
 const r=.2-.073*t+.12*Math.exp(-t*25)
 return [cx+.38*t*t+r*Math.cos(theta),g+t*10.2,cz+r*Math.sin(theta)]}
 for(let n=0;n<10;n++)for(let j=0;j<18;j++){
 const a=n*Math.PI/5,b=a+Math.PI/5,l=j/18,u=(j+1)/18,c=j%3?'#857464':'#968474'
 tri(stem(l,a),stem(l,b),stem(u,a),c,true)
 tri(stem(u,a),stem(l,b),stem(u,b),c,true)}
 for(let j=0;j<24;j++){
 const a=j*2.4,r=1.25+j*.065,h=2.4-j*.17
 function leaf(t,w=0){return [cx+.38+Math.cos(a)*r*t-Math.sin(a)*w,g+10.15+h*t+2.6*t*(1-t),cz+Math.sin(a)*r*t+Math.cos(a)*w]}
 for(let n=0;n<12;n++){
 const t=n/12,u=t+1/12,c=['#45633e','#587746','#74904d'][j%3]
 for(const side of [-1,1]){
 const tip=leaf(u+.045,side*(.06+.36*Math.sin(t*Math.PI)));tip[1]-=.29
 tri(leaf(t),leaf(u),tip,c,true)
 }
 }}
 for(let j=0;j<5;j++)put(door,1.5+j*.32,ground(...at(door,1.5+j*.32)),1.62,.05,.305,'#b0aba2')
 }else{
 for(let j=0;j<12;j++){
 const s=.24+j*.4,y=ground(...at(s,2.35))
 for(let m=0;m<3;m++)put(s+.1*Math.sin(m+j),2.27+.18*Math.cos(m+j),y,.36,.74+.46*Math.sin(j*.7+m)**2,.38,['#495b34','#5a713e','#607548'][m],m)
 }
 put(2.76,2.7,ground(...at(2.76,2.7))+.89,5.28,.09,.07,'#705c4b')
 }
 if(k)for(let n=0;n<17;n++)put(.2+n*.32,2.7,ground(...at(.2+n*.32,2.7)),.06,1.16,.07,'#705c4b')
 }
 }
 replaceDefault(cell,h,{id,height,draw,blockedAt})
 })
}
