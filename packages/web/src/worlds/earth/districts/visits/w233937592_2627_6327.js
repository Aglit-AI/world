// OSM contributors ODbL ways 233937592,233937593. Esri World Imagery,
// Street View March 2025 Ellsworth and Bancroft. Rear bays, heights and grade inferred.
import {replaceDefault,installed} from '../outline.js'
const cream='#f3dec1',tile='#85493c',wood='#69362a',glass='#364760',iron='#352f33',sand='#c9a673'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const [X,Z]=frame.position(37.8680184,-122.2635597)
 const [A,B]=frame.position(37.8680574,-122.2632585)
 const yaw=Math.atan2(Z-B,A-X),c=Math.cos(yaw),s=Math.sin(yaw)
 const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
 for(const [way,left,right,front,back,height] of [[233937592,-2,56.7,-5.1,30,15.6],[233937593,58.6,75.2,-2.3,19.7,10.9]]){
  const matches=[],church=way===233937592
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const ring=h.rim[0].map(local),xs=ring.map(p=>p[0]),zs=ring.map(p=>p[1])
   if(Math.max(Math.abs(Math.min(...xs)-left),Math.abs(Math.max(...xs)-right),Math.abs(Math.min(...zs)-front),Math.abs(Math.max(...zs)-back))<1.55)matches.push({h,cell,ring})
  }
  if(matches.length!==1)continue
  const {h,cell,ring}=matches[0]
  if(installed(h)||[h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
   ['part','planOnly','model','profile','draw','edited','reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId','entry','hidden','lift','tiered','reconstruction','plan','owner','claimed','reserved','arrivalDoor'].some(k=>h[k])||h.doors?.length)continue
  const homes=[62.5,71.3],doors=homes.flatMap(x=>[x-2.75,x+2.75])
  function blockedAt(a,b){
   const [x,z]=local([a,b])
   if(!church&& (Math.abs(x-66.9)<.48||z<-.75&&doors.some(d=>Math.abs(x-d)<.85)))return false
   if(church&&(x<.3&&(Math.abs(z-3.7)<1.25||Math.abs(z-20)<1.3)||z<2.7&&(Math.abs(x-1)<1.2||x>4&&x<27||x>35.2&&x<41)))return false
   let hit=false
   for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[i],[u,v]=ring[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
   }
   return hit
  }
  const shell=replaceDefault(cell,h,{id:'bancroft-ellsworth/'+way,height,draw,blockedAt})
  shell.pitched=false
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(X,Z),H=(b.eave??Y+height)-Y
   const P=(x,z,y)=>[X+x*c+z*s,Y+y,Z+z*c-x*s]
   const block=(x,z,y,w,d,h,k)=>box(...P(x,z,y),w,h,d,yaw,k)
   function hip(x,z,w,d,y,r,k){
    const a=P(x-w/2,z-d/2,y),b=P(x+w/2,z-d/2,y),e=P(x+w/2,z+d/2,y),f=P(x-w/2,z+d/2,y)
    const u=P(x-Math.max(0,w-d)/2,z-Math.max(0,d-w)/2,y+r),v=P(2*x-(x-Math.max(0,w-d)/2),z+Math.max(0,d-w)/2,y+r)
    if(d>w){tri(a,b,u,k,true);quad(b,e,v,u,k,true);tri(e,f,v,k,true);quad(f,a,u,v,k,true)}
    else{quad(a,b,v,u,k,true);tri(b,e,v,k,true);quad(e,f,u,v,k,true);tri(f,a,u,k,true)}
    block(x,z,y-.09,w,d,.18,wood)
   }
   function arch(x,z,y,r,k,side=false){
    const p=(t,h)=>P(x+(side?0:t),z+(side?t:0),h)
    for(let n=0;n<12;n++){
     const a=n*Math.PI/12,b=a+Math.PI/12
     quad(p(r*Math.cos(a),y+r*Math.sin(a)),p(r*Math.cos(b),y+r*Math.sin(b)),p(r*Math.cos(b),y+r+.04),p(r*Math.cos(a),y+r+.04),k,true)
    }
   }
   function windowBay(x,z,y,w,h,side=false,k=wood){
    const put=(t,v,l,m,d,color)=>block(x+(side?d:t),z+(side?t:d),y+v,side?.11:l,side?l:.11,m,color)
    put(0,0,w+.22,h+.23,0,k)
    put(0,0,w,h,.055,glass);put(0,0,w,h,-.055,glass)
    for(const sign of [-1,1])put(0,0,w,.07,sign*.09,k)
    put(0,-h/2-.1,w+.36,.13,0,k)
   }
   function steps(x,z,w){
    for(let i=0;i<7;i++)block(x,z-i*.32,.08*(7-i)-.12,w,.34,.16*(7-i)+.24,'#bda78a')
    for(const t of [-1,1])for(let i=0;i<5;i++)block(x+t*w/2,z-i*.45,1.32-i*.24,.045,.05,.85,iron)
   }
   function bed(x,z,w,d,k){
    const [a,,b]=P(x,z,0)
    block(x,z,ground(a,b)-Y-.025,w,d,.11,k)
   }
   function bush(x,z,r,k,lift=0){
    const [a,,b]=P(x,z,0),base=ground(a,b)-Y+lift
    for(let j=0;j<32;j++){
     const angle=j*2.39996+x,t=Math.sqrt((j+.5)/32),u=Math.cos(angle),v=Math.sin(angle)
     const h=base+r*(.14+.82*Math.sqrt(1-t*t)+.09*Math.sin(7*j))
     const p=(l,d,y)=>P(x+r*(u*(t*.82+l)-v*d),z+r*.78*(v*(t*.82+l)+u*d),h+r*y)
     quad(p(-.33,0,-.23),p(.04,-.19,.02),p(.25,0,.13),p(.04,.19,0),j%4?k:lift?'#828349':'#45552d',true)
     tri(p(-.25,0,-.32),p(.14,.09,0),p(.23,-.13,-.08),k,true)
    }
   }
   function tree(x,z){
    const [a,,b]=P(x,z,0),g=ground(a,b)-Y
    function limb(ax,az,ay,bx,bz,by,r,s){
     const pt=(i,x,z,h,w)=>P(x+Math.cos(i*Math.PI/3)*w,z+Math.sin(i*Math.PI/3)*w,g+h)
     for(let i=0;i<6;i++)quad(pt(i,ax,az,ay,r),pt(i+1,ax,az,ay,r),pt(i+1,bx,bz,by,s),pt(i,bx,bz,by,s),wood,true)
    }
    limb(x,z,0,x+.04,z,.32,.17,.085)
    limb(x+.04,z,.32,x-.09,z,3.68,.085,.025)
    for(let n=0;n<7;n++){
     const u=Math.sin(n*2.4),v=Math.cos(n*2.4),y=1.23+n*.29
     limb(x+.04-.13*(y-.32)/3.36,z,y,x+u*.59,z+v*.33,y+.88,.045,.02)
     for(const s of [-1,1])limb(x+u*.59,z+v*.33,y+.88,x+u*.92+s*v*.31,z+v*.49-s*u*.27,y+1.32,.02,.008)
     bush(x+u*.82,z+v*.45,.77,n%2?'#66703c':'#51582e',y+.88)
    }
   }
   if(!church){
    for(const x of homes){
     const top=H-2.9
     block(x,9.42,(top-1)/2,7.82,20.56,top+1,'#d5b781')
     block(x,-1.56,(top+4.3)/2,7.82,1.4,top-4.3,'#d5b781')
     block(x,-1.56,2.7,3.72,1.4,3.2,'#d5b781')
     for(const y of [1,4.3,4.55,top-.26])block(x,8.75,y,8.14,22.32,.17,sand)
     hip(x,8.7,8.85,23,top,2.9,'#57483d')
     for(const t of [-1,1]){
      const u=x+t*2.75
      block(u,-.89,2.48,1.43,.14,2.83,wood);windowBay(u,-1,2.66,.86,1.65)
      steps(u,-2.42,2.02)
      for(const s of [-1,1])block(u+s*.87,-2.17,2.69,.21,.26,3.15,wood)
      const a=x+t*1.84
      windowBay(a,-2.31,6.15,1.39,2)
      for(const s of [-1,1])windowBay(a+s*.98,-2.31,6.15,.25,1.92)
      block(a,-.53,top+.75,1.46,2.25,1.48,sand)
      hip(a,-.53,1.9,2.65,top+1.49,.69,'#58463a')
      windowBay(a,-1.69,top+.79,.88,.75)
      for(const y of [2.68,6.15]){
       windowBay(a,19.75,y,1.22,1.87)
       for(let n=0;n<5;n++)windowBay(x+t*3.95,1+n*4,y,1.15,1.82,true)
      }
     }
     windowBay(x,-2.32,2.71,2.25,1.94)
     for(let n=-2;n<=2;n++)bush(x+n*.52,-4.05,.64,'#622e38')
     bed(x,-3.72,2.95,2.3,'#55402e')
     tree(x,-3.68)
     for(const s of [-1,1])bed(x+s*2.75,-5.16,2.1,1.42,'#a69d8f')
    }
    return
   }
   // Nave, transept and parish hall
   block(20,12.9,4.65,40,20.2,11.3,cream)
   hip(20,12.9,41,21,11.3,3.2,tile)
   block(21,12.9,14.54,19,3.65,.24,glass)
   for(let n=0;n<=19;n++)block(11.5+n,12.9,14.7,.075,3.7,.09,cream)
   block(31.5,11.9,5.36,8.9,25.5,12.72,cream)
   hip(31.5,11.9,9.55,26.4,11.75,2.7,tile)
   block(48.85,12.24,4.1,15.7,26.1,10.2,cream)
   hip(48.85,12.24,16.4,26.9,9.2,2.45,tile)
   for(const [x,z,w,d] of [[53.3,27.55,6.8,4.7],[39.9,25.6,10.2,5.2]]){
    block(x,z,2.8,w,d,7.6,cream);hip(x,z,w+.45,d+.45,6.6,1.3,tile)
   }
   for(let n=0;n<7;n++)for(const y of [2.7,6.8])windowBay(56.75,1.5+n*3.55,y,1.25,2,true)
   for(let n=0;n<8;n++)windowBay(3+n*3.2,23.05,5,1.3,4.2)
   for(let n=0;n<4;n++)windowBay(43+n*3.85,-.9,4.9,1.55,3.7)
   for(let n=0;n<3;n++)windowBay(43+n*5.5,-.9,8.24,1.2,.65)
   for(const [x,z,w,num] of [[4,0,23,7],[35.95,-.8,5.05,2]]){
    const step=w/num
    block(x+w/2,z+1.5,5.54,w,3.6,.64,cream)
    hip(x+w/2,z+1.7,w+.4,4.7,5.95,1.5,tile)
    for(let i=0;i<=num;i++){
     block(x+i*step,z,2.52,.46,.6,5.26,cream)
     if(i===num)continue
     arch(x+(i+.5)*step,z-.28,3.84,(step-.46)/2,cream)
     if(num===7){
      for(let m=-1;m<=1;m++)windowBay(x+(i+.5)*step+m*.81,2.73,9.18,.44,1.76)
      for(let m=0;m<9;m++)block(x+(i+(m+.5)/9)*step,z-.3,1.32,.037,.04,1.3,iron)
      block(x+(i+.5)*step,z-.3,1.98,step,.06,.065,iron)
     }
    }
   }
   // Faceted stained glass projection
   const apse=[[27.8,-.8],[27.8,-3.1],[29.8,-5.1],[32.9,-5.1],[35.1,-3.1],[35.1,-.8]]
   for(let n=1;n<apse.length;n++){
    const [a,b]=apse[n-1],[u,v]=apse[n]
    const p=(t,y,o=0)=>P(a+(u-a)*t+(v-b)*o,b+(v-b)*t-(u-a)*o,y)
    const panel=(l,r,d,h,k,o)=>quad(p(l,d,o),p(r,d,o),p(r,h,o),p(l,h,o),k,true)
    panel(0,1,-.6,5.86,cream,0);panel(0,1,5.55,5.88,wood,.04)
    panel(.12,.88,1.5,5,wood,.01);panel(.17,.83,1.7,4.84,glass,.02)
    for(let j=1;j<5;j++)panel(.17+j*.13,.19+j*.13,1.7,4.84,sand,.024)
    tri(p(0,5.88),p(1,5.88),P(31.5,0,6.8),tile,true)
   }
   for(const [z,top] of [[3.7,H],[20,H-2.6]]){
    const north=z<10
    block(1.65,z+.49,4.52,4.55,4.92,11.04,cream)
    block(1.65,z-2.45,7.73,4.55,1.03,4.6,cream)
    for(const s of [-1,1]){
     block(-1.3,z+s*2.12,4.52,1.4,1.66,11.04,cream)
     block(1+s*2.07,z-2.6,4.52,1.76,.85,11.04,cream)
    }
    arch(-2.01,z,4.15,1.3,cream,true)
    block(-1.32,z,7.73,1.39,2.65,4.6,cream)
    block(-.71,z,2.68,.13,2.42,3.25,wood)
    if(north){
     block(1,z-2.03,2.66,2.32,.1,3.25,wood)
     for(const t of [-1,1])windowBay(1+t*.55,z-2.11,3.57,.67,.68)
     bed(1,-2.81,2.76,2.05,'#b3aa9c')
    }else block(1.65,z-2.5,2.22,4.55,1.02,6.44,cream)
    for(const t of [-1,1])windowBay(-.83,z+t*.55,3.55,.69,.7,true)
    for(let n=0;n<6;n++)block(-2.17-n*.31,z,.09*(6-n)-.14,.32,2.67,.18*(6-n)+.28,'#c9b399')
    if(north){arch(1,z-3.03,4.15,1.2,cream);steps(1,.39,2.65)}
    for(const y of [9.98,top-.2])block(.93,z,y,6.52,6.52,.28,wood)
    for(const side of [true,false])for(const t of [-1,1]){
     for(const j of [-1,0,1])block(.93+(side?t*2.61:j*2.6),z+(side?j*2.6:t*2.61),(top+10)/2,.74,.74,top-10,cream)
     for(const j of [-1,1])arch(.93+(side?t*2.9:j*1.3),z+(side?j*1.3:t*2.9),top-1.74,.94,cream,side)
    }
    block(.93,z,top-.52,5.9,5.9,.71,cream)
    for(let i=0;i<12;i++){
     const p=(n,a)=>P(.93+2.21*Math.cos(n*Math.PI/6)*Math.cos(a),z+2.21*Math.sin(n*Math.PI/6)*Math.cos(a),top+2.6*Math.sin(a))
     for(let j=0;j<5;j++)quad(p(i,j*.314),p(i+1,j*.314),p(i+1,(j+1)*.314),p(i,(j+1)*.314),'#b66e59',true)
    }
    block(.93,z,top+3.33,.13,.13,1.72,wood);block(.93,z,top+3.56,.13,1,.13,wood)
   }
   // West rose and north quatrefoil
   for(const west of [true,false]){
    const p=(a,r)=>west?P(-.09,11.74+r*Math.cos(a),8.75+r*Math.sin(a)):P(31.5+r*Math.cos(a),-.93,8.69+r*Math.sin(a))
    const R=west?2.2:1.05
    for(let i=0;i<32;i++){
     const a=i*Math.PI/16,b=a+Math.PI/16
     tri(p(a,0),p(a,R),p(b,R),i%2?'#486791':'#324d78',true)
     quad(p(a,R),p(b,R),p(b,R*1.12),p(a,R*1.12),wood,true)
     if(i%4===0)tri(p(a,R*1.12),p(a+.36,R*1.12),p(a+.18,R*1.51),sand,true)
    }
   }
   for(let n=0;n<5;n++)windowBay(-.1,9.65+n*1.04,4,.62,.89,true)
   for(let n=0;n<20;n++){
    const t=(n-9.5)/10,h=1.4+2.55*Math.exp(-8*t*t)
    block(.14,11.72+t*5.34,11.22+h/2,.47,.56,h,cream)
    block(.14,11.72+t*5.34,11.22+h,.58,.57,.14,wood)
   }
   for(let n=0;n<10;n++)bed(5.02+n*2.04,-1.33,2.04,2.23,'#594331')
   for(let n=0;n<5;n++)bed(26,-.55-n*.89,1.34,.88,'#aea396')
   for(let n=0;n<24;n++)bush(4+n*.85,-1.01-.42*Math.cos(n),.83+.31*Math.sin(n*3.7),['#47542b','#694132','#384823'][n%3])
   for(let n=0;n<7;n++)bush(-3.24,-.62+n*.39,.9+.3*Math.sin(n),'#566037')
  }
 }
}
