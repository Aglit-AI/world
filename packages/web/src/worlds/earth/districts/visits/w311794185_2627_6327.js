// OSM ways 311794185/6. Redfin 2222 Durant frontage and Esri aerial.
// Unseen elevations, heights and rear dwelling openings inferred.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6327)return
 const [X,Z]=frame.position(37.8668,-122.2648),yaw=.155,c=Math.cos(yaw),s=Math.sin(yaw)
 const local=([x,z])=>[(x-X)*c-(z-Z)*s,(z-Z)*c+(x-X)*s]
 for(const rear of [false,true]){
  const limits=rear?[-18.3,-2.85,10.7,18.55]:[1.7,14.7,-10.65,7.1],matches=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   if(h.rim?.length!==1||!h.rim[0].length)continue
   const ring=h.rim[0].map(local),x=ring.map(p=>p[0]),z=ring.map(p=>p[1])
   if([Math.min(...x),Math.max(...x),Math.min(...z),Math.max(...z)].every((v,k)=>Math.abs(v-limits[k])<1.3))matches.push({cell,h,ring})
  }
  if(matches.length!==1)continue
  const {cell,h,ring}=matches[0]
  if(installed(h)||h.doors?.length||[h.coverageTier,h.detailTier].some(t=>t!=null&&t!==4)||
   'part planOnly model profile draw edited reviewedShell surveyHeight colonnade mappedCanopy mappedPost entryId entry hidden lift tiered reconstruction plan owner claimed reserved arrivalDoor'.split(' ').some(k=>h[k]))continue
  const height=rear?5.95:7.55,door=rear?-7:7.55
  const spans=ring.map(([x,z],n)=>{
   const [u,v]=ring[(n+1)%ring.length],w=Math.hypot(u-x,v-z)
   return {x:(x+u)/2,z:(z+v)/2,w,a:Math.atan2(v-z,u-x)}
  }).filter(t=>t.w>.05)
  const front=spans.filter(t=>Math.abs(t.x-door)<t.w/2-.67&&Math.abs(Math.sin(t.a))<.2).sort((a,b)=>a.z-b.z)[0]
  if(!front||front.z>limits[2]+2)continue
  function blockedAt(x,z){
   const [u,v]=local([x,z])
   return spans.some(t=>{
    const dx=u-t.x,dz=v-t.z
    if(t===front&&Math.abs(u-door)<.78)return false
    return Math.abs(dx*Math.cos(t.a)+dz*Math.sin(t.a))<=t.w/2+.09&&Math.abs(dz*Math.cos(t.a)-dx*Math.sin(t.a))<.15
   })
  }
  const shell=replaceDefault(cell,h,{id:'durant/'+(rear?311794186:311794185),height,draw,blockedAt})
  shell.pitched=false
  function draw(b,{box,tri,quad,ground}){
   const Y=b.base??ground(X,Z),P=(x,z,y)=>[X+c*x+s*z,Y+y,Z+c*z-s*x]
   const cream='#ece8d9',blue='#708998',dark='#354c55',glass='#455462',roof='#878383',wall=rear?'#d6cab4':blue
   const B=(x,z,y,w,d,h,k)=>box(...P(x,z,y),w,h,d,yaw,k)
   for(const t of spans){
    const A=(u,y,w,h,d,k)=>box(...P(t.x+u*Math.cos(t.a),t.z+u*Math.sin(t.a),y),w,h,d,yaw-t.a,k)
    const bay=!rear&&t.z<-10&&t.x<6
    function panel(m,w){
     if(w<=0)return
     A(m,height/2,w,height,.15,wall)
     A(m,.28,w,.56,.21,dark)
     A(m,height/2,w,.17,.24,cream)
     if(!rear)for(let y=.75;y<height;y+=.22)A(m,y,w,.025,.17,'#607987')
     const count=bay?3:Math.floor(w/(rear?2.8:1.85))
     for(let k=0;k<count;k++)for(let level=0;level<2;level++){
      const u=m+w*((k+.5)/count-.5),y=height*(.28+.49*level),W=bay?1.07:1.24,H=rear?1.34:2.04
      A(u,y,W,H,.24,cream);A(u,y,W-.19,H-.2,.27,glass)
      A(u,y+.14,W,.075,.3,cream);A(u,y-H/2,W+.16,.11,.36,cream)
      if(bay){
       A(u,y-1.37,W+.12,.54,.22,cream)
       A(u,y-1.37,W-.16,.31,.24,dark)
       for(const side of [-1,1])A(u+side*.61,y,.115,2.45,.29,cream)
      }
     }
    }
    if(t===front){
     const u=(door-t.x)/Math.cos(t.a)
     panel((u-.82-t.w/2)/2,t.w/2+u-.82);panel((u+.82+t.w/2)/2,t.w/2-u-.82)
     A(u,(height+2.6)/2,1.65,height-2.6,.17,wall)
     A(u,height*.76,1.16,1.95,.25,cream);A(u,height*.76,.98,1.75,.28,glass)
     for(const side of [-1,1]){
      B(door+side*.87,t.z+.48,1.3,.14,1,2.6,dark)
      B(door+side*.92,t.z-.48,1.43,.16,.16,2.86,cream)
     }
     B(door,t.z,2.85,2.4,1.5,.18,cream)
    }else panel(0,t.w)
    A(0,height-.12,t.w,.24,.36,cream)
    A(-t.w/2,height/2,.14,height,.22,cream)
    const p=P(t.x,t.z,height)
    box(...p,t.w,.15,.46,yaw-t.a,roof)
   }
   if(rear){
    B(-10.5,14.25,height-.1,15.45,7.2,.2,'#b6b2ad')
    for(const x of [-15,-6])B(x,18,height-.1,6,1.1,.2,'#aca8a4')
    B(-11,14,height+.22,1.4,1,.45,'#87837e')
    return
   }
   const H=height
   B(7.65,-2.75,H,12.25,14.2,.22,roof)
   B(8,-.95,H,14,5.35,.2,roof)
   B(7.55,5.67,H,6.8,3,.2,roof)
   function gable(x,z,w,end,r){
    const L=P(x-w/2,z,H),R=P(x+w/2,z,H),M=P(x,z,H+r)
    tri(L,R,M,blue,true)
    for(const sign of [-1,1]){
     const edge=x+sign*w/2
     quad(M,P(edge,z,H),P(edge,end,H),P(x,end,H+r),roof,true)
     quad(M,P(edge,z,H),P(edge,z,H-.15),P(x,z,H+r-.15),cream,true)
    }
    tri(P(x-w/2,end,H),P(x,end,H+r),P(x+w/2,end,H),blue,true)
   }
   gable(7.55,-9.7,12.4,4.35,3.1)
   gable(3.95,-11,4.95,-4,1.94)
   B(7.55,-9.82,H+.91,1.48,.18,1.77,cream);B(7.55,-9.93,H+.91,1.25,.12,1.54,glass)
   for(const x of [3.95,11.5])B(x,-10.29,H,4.6,1.45,.2,roof)
   const bed=(x,z,w,d,k)=>{const [a,,b]=P(x,z,0);box(a,ground(a,b)+.115,b,w,.17,d,yaw,k)}
   for(let n=0;n<20;n++)bed(door,-10-n*.43,1.66,.424,'#ae715e')
   for(const x of [4.65,10.5]){
    bed(x,-13.7,4,5.1,'#644c37')
    for(let n=0;n<22;n++){
     const u=x+1.42*Math.sin(n*8),v=-11.65-n*.19,[a,,b]=P(u,v,0),y=ground(a,b)-Y
     const r=.48+.19*Math.cos(n),h=.64+.6*(n%4)/3
     const tint=['#576b33','#83973f','#384e30','#677743'][n%4]
     function tuft(dx,dz,base,R,H,color){
      for(let j=0;j<7;j++){
       const point=(k,rise,radius)=>P(u+dx+R*radius*Math.cos(k*2*Math.PI/7+n),v+dz+R*radius*Math.sin(k*2*Math.PI/7+n),y+base+rise*H)
       const l=point(j,.54,1),m=point(j+1,.54,1),a=point(j,.88,.64),b=point(j+1,.88,.64)
       quad(point(j,0,.66),point(j+1,0,.66),m,l,color,true)
       quad(l,m,b,a,color,true)
       tri(a,b,point(j,1,0),color,true)
      }
     }
     tuft(0,0,0,r*.77,h*.81,tint)
     for(let k=0;k<5;k++){
      const a=2.4*k+n,L=r*.61
      tuft(L*Math.sin(a),L*Math.cos(a),h*(.24+.07*k),r*.38,h*(.29+.11*Math.cos(a)),[tint,'#788743','#475c2e'][k%3])
     }
     if(n%3===0)tuft(.12,.09,h*.53,r*.73,h*.76,n%2?'#a39349':'#674453')
     if(n===10||n===12||n===14)tuft(x<7?.36:-.36,0,.25,.52,1.79,'#445c2c')
     if(x>7&&n===17){
      B(u,v,y+.94,.09,.095,1.88,'#645034')
      for(let k=0;k<14;k++){
       const a=2.4*k,L=.91-.039*k,dx=L*Math.cos(a),dz=L*Math.sin(a),low=.65+k*.082
       for(let j=0;j<4;j++){
        const edge=(j,t)=>P(u+dx*t+(.039-.025*t)*Math.cos(j*1.571),v+dz*t+(.039-.025*t)*Math.sin(j*1.571),y+low+.84*t)
        quad(edge(j,0),edge(j+1,0),edge(j+1,1),edge(j,1),'#675442',true)
       }
       for(let j=0;j<10;j++){
        const b=a+2.4*j,l=.12+.19*Math.sin(j*4),f=.64+.038*j
        tuft(dx*f+l*Math.cos(b),dz*f+l*Math.sin(b),low+.83*f+.16*Math.sin(b),.115+.04*Math.cos(j),.26+.12*Math.sin(a+j),['#d5ad38','#ccb042','#948c34','#b59b28','#d2b853'][(k+j)%5])
       }
      }
     }
    }
   }
  }
 }
}
