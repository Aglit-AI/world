// Taipei First Girls High School · 臺北市立第一女子高級中學
// © OpenStreetMap contributors r17885278, OpenFreeMap 20261227.
// 114 學年度第一學期教室平面圖, 2025-06-23. See private revision record.
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {handmade,preserved} from '../handmade.js'
const source='https://www.fg.tp.edu.tw/wp-content/uploads/doc/business/114學年第一學期教室平面圖-0623修訂.pdf'
const turn=-.0982,C=Math.cos(turn),S=Math.sin(turn),PI=Math.PI
const stone='#dccfb2',milk='#f3efde',pine='#17534b',ink='#344443',oak='#bb8953',brass='#e3b85a'
const hosts=[
 [67,'光復樓',[[17.6,-3.6],[95,9.4],[27.6,9.6],[20.1,54.9],[9.2,54.8],[6.7,6.7]],3],
 [68,'中正樓',[[89.2,-16.1],[153.4,-15.3],[153,-2.8],[99.7,-3]],4],
 [69,'至善樓',[[153.4,-15.9],[201.7,-15.7],[201.6,54.9],[123.4,55],[186.7,41.7],[186.7,-2.9]],6],
 [70,'活動中心',[[-8.1,77.8],[33.7,77.4],[34.2,137.2],[-7.6,137.5]],1],
 [71,'明德樓',[[42.2,125],[88.3,123.7],[88.9,135.1],[42.1,135.3]],3],
 [72,'學珠樓',[[84.1,31.2],[120.5,30.8],[120.7,66.7],[84.3,67]],6],
 [0,'小綠屋',[[29.8,-17.8],[46.1,-17.8],[46.3,-9.7],[29.5,-9.7]],1]]
export function apply(data,frame,key,i,j){
 if(i!==13722||j!==7014)return
 const [a,b]=frame.position(25.0385,121.513)
 const world=(x,z)=>[a+x*C+z*S,b-x*S+z*C]
 const local=(u,v)=>[(u-a)*C-(v-b)*S,(u-a)*S+(v-b)*C]
 const all=new Set()
 for(const cell of data.cells.values())for(const h of cell.houses)all.add(h)
 const batch=[]
 for(const [k,name,points,n] of hosts){
  const found=[...all].filter(h=>h.rim?.length===1&&points.every(([x,z])=>{
   const [u,v]=world(x,z)
   return h.rim[0].some(([r,t])=>Math.hypot(r-u,t-v)<1.15)
  }))
  if(found.length!==1)return
  const h=found[0]
  if(h.authored||h.protected||h.residence||preserved(h)||h.model||h.part||h.profile||h.campusArt||h.lift||h.tiered||h.reviewedShell||h.outlets?.length)return
  if(batch.some(([prior])=>prior===h))return
  const ring=h.rim[0].map(p=>local(...p))
  const area=Math.abs(ring.reduce((sum,[x,z],i)=>{
   const [u,v]=ring[(i+1)%ring.length]
   return sum+x*v-z*u
  },0))/2
  const expected=({67:1929,68:791,69:2285,70:2498,71:504,72:1305,0:134})[k]
  if(!Number.isFinite(area)||Math.abs(area-expected)>expected*.055)return
  const art=build(k,name,h,world,local)
  batch.push([h,{...handmade,name,anchor:art.door,campusArt:art,levels:n,height:k===70?10:n*4+.42,
   unknown:false,shape:'flat',pitched:false,colour:k===67?stone:milk,tile:pine}])
 }
 for(const [h,props] of batch)Object.assign(h,props)
}
function build(k,name,host,world,local){
 const id=k?'w2529940'+k:'w255981307'
 const plans=[],pieces=[],panes=[],hits=[],gates=[],seats=[],zones=[],stairs=[],lights=[]
 let f,base,ground,origin,stamp=0
 const edges=new Set(host.rim[0].map((_,i)=>i))
 const rect=(x,z,w,d)=>[[x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]
 function level(n){
  const label=n<0?'B'+(-n):String(n+1)
  f=plans.find(p=>p.id===label)
  if(!f){
   f={id:label,building:id,floorLabel:label,y:n*4,revision:1,estimated:true,trainingEligible:false,
    source,mapOrigin:'generated-collision',rooms:[],doors:[],features:[],footprints:[],windows:[],glazingLines:[],furniture:[],obstacles:[],links:[]}
   plans.push(f)
  }
 }
 function piece(x,z,w,d,y,h,color,contact=false){
  const p=[x,y,z,w,h,d]
  if(color==='glass')panes.push(p)
  else if(color)pieces.push([...p,color])
  if(contact){
   hits.push([...p,contact])
   if(contact===true){
    f.obstacles.push(p)
    f.footprints.push({kind:'partition',points:rect(x,z,w,d)})
   }
  }
 }
 // A wing's longitudinal axis points east, north or south.
 function wing(X,Z,L,D,dir,first,rows,options={}){
  const pos=(x,z)=>dir===2?[X-x,Z-z]:dir?[X+dir*z,Z-dir*x]:[X+x,Z+z]
  const span=(w,d)=>Math.abs(dir)===1?[d,w]:[w,d]
  const box=(x,z,w,d,y,h,c,t)=>piece(...pos(x,z),...span(w,d),f.y+y,h,c,t)
  const room=(title,l,r,b,t)=>{
   const [x,z]=pos((l+r)/2,(b+t)/2),[w,d]=span(r-l,t-b)
   f.rooms.push({id:id+'-'+f.id+'-'+f.rooms.length,name:title,x:x-w/2,z:z-d/2,w,d,
    visitRings:[rect(x,z,w,d)],estimated:true,trainingEligible:false,source})
  }
  const tall=options.gym?9.6:4,hall=D-3.1,wall=k===67?stone:milk
  function threshold(x,z,width,vertical,external=false,side=1,motion=false){
   const [a,b]=pos(x,z),verticalWorld=!!vertical!==(Math.abs(dir)===1)
   const normal=dir*PI/2+(vertical?PI/2:0)+(side<0?PI:0)
   const axis=verticalWorld?[0,width]:[width,0]
   f.doors.push([a,b,...axis])
   const key=id+'-'+f.id+'-'+f.doors.length
   if(external){
    const [u,v]=world(a,b)
    const door={id:key,x:u,z:v,normal:turn+normal,length:width,width,primary:!gates.some(g=>g.door),name}
    f.features.push({kind:'exit',id:key,x:a,z:b,publicEntry:true,outdoors:true,name,to:[]})
    gates.push({door,a,b,normal})
   }
   if(motion)for(const sign of [-1,1])gates.push({
    a:a+.194*Math.sin(normal),b:b+.194*Math.cos(normal),vertical:verticalWorld,sign,w:width/2,y:f.y,t:0})
   for(const s of [-1,1]){
    const q=s*(width/2+.045)
    box(x+(vertical?0:q),z+(vertical?q:0),vertical?.26:.09,vertical?.09:.26,0,2.7,pine,true)
   }
   box(x,z,vertical?.2:width+.18,vertical?width+.18:.2,2.7,tall-2.88,wall,true)
  }
  function facade(l,r,z,outer=true){
   const count=Math.max(1,Math.round((r-l)/3.25)),w=(r-l)/count
   for(let j=0;j<count;j++){
    const x=l+(j+.5)*w
    if(w<1.5||f.y<0){box(x,z,w,.21,0,tall-.18,wall,true);continue}
    const sill=outer?.96:.84,head=options.gym?6.7:3.12
    box(x,z,w,.23,0,sill,wall)
    box(x,z,w,.24,head,tall-.18-head,wall)
    box(x,z,w,.18,0,tall-.18,null,true)
    for(const s of [-1,1])box(x+s*(w/2-.14),z,.28,.23,sill,head-sill,wall)
    box(x,z,w-.56,.027,sill,head-sill,'glass')
    box(x,z,w-.55,.11,head-.56,.065,ink)
    box(x,z,.066,.12,sill,head-sill,ink)
    box(x,z,w-.45,.39,sill-.085,.085,milk)
    if(k===67){
     for(let n=0;n<5;n++)box(x,z,w-.012,.245,.14+n*.16,.012,'#ac9f88')
     for(const sign of [-1,1])box(x+sign*(w/2-.07),z,.125,.31,0,tall-.29,'#d0bfa0')
    }
    box(x,z,w,.35,tall-.28,.1,k===67?'#ac957c':pine)
    const half=(w-.56)/2
    f.glazingLines.push([...pos(x-half,z),...pos(x+half,z)])
   }
  }
  function fit(label,l,r){
   const mid=(l+r)/2,w=r-l
   const item=(x,z,a,b,h,c)=>{
    box(x,z,a,b,0,h,c,true)
    f.furniture.push([...pos(x,z),...span(a,b)])
   }
   const bench=(x,z,angle=0)=>{
    const [a,b]=pos(x,z)
    seats.push([a,f.y,b,dir*PI/2+angle])
    f.furniture.push([a,b,...span(1.8,.55)])
    box(x,z,1.8,.55,.39,.07,oak)
    for(const side of [-1,1])box(x+side*.68,z,.09,.47,0,.39,pine)
    box(x,z,1.8,.55,0,.46,null,true)
   }
   function desk(x,z,a){
    box(x,z,a,.68,.71,.07,oak)
    for(const d of [-1,1])box(x+d*(a/2-.13),z,.075,.55,0,.71,ink)
    box(x,z,a,.68,0,.78,null,true)
    f.furniture.push([...pos(x,z),...span(a,.68)])
   }
   if(hall>16&&!/體育館|圖書館|劇場|教室|會議中心|書庫|自習/.test(label)){
    for(let z=7;z<hall-3;z+=5){
     if(label.includes('廁所')){
      for(const s of [-1,1]){
       const x=mid+s*(w/2-1.1)
       box(x,z-1.1,2,.09,0,2.1,'#94b9af',true)
       item(x,z,.69,.58,.43,milk)
       box(x+.38*s,z,.19,.66,.43,.46,milk)
      }
     }else if(/展示|校史/.test(label)){
      item(mid-1.65,z,.84,2,.91,oak)
      box(mid-1.65,z,.86,2.02,.91,.53,'glass')
      box(mid-1.65,z,.57,1.21,.92,.11,pine)
      bench(mid+1.6,z)
     }else{
      desk(mid,z,Math.min(3.8,w-2));bench(mid,z-1)
     }
    }
   }
   if(label.includes('廁所')){
    for(let x=l+1.1;x<r-.7;x+=1.8){
     box(x-.84,1.28,.08,2.3,0,2.12,'#8fbcb2',true)
     item(x,.92,.52,.79,.44,milk);box(x,.55,.56,.22,.44,.42,milk)
     box(x,.98,.32,.43,.445,.02,'#639299')
    }
    item(l+.54,hall-1.76,.82,1.7,.84,milk)
    box(l+.1,hall-1.76,.05,1.57,1.04,.98,'#9cc4ce')
    for(const s of [-1,1])box(l+.56,hall-1.76+s*.41,.42,.48,.84,.025,'#679597')
    return
   }
   if(label.includes('停車')){
    for(let x=l+1;x<r;x+=2.7)box(x,3,.07,5,0,.012,milk)
    return
   }
   if(label.includes('泳池')){
    for(let i=0;i<6;i++)box(mid,1+(hall-2)*(i+.5)/6,w-2,(hall-2)/6-.09,0,.04,i%2?'#448ea4':'#58a8b4')
    return
   }
   if(label.includes('體育館')){
    for(let i=0;i<26;i++)box(mid,4+(i+.5)*1.12,17,1.115,0,.018,i%2?'#d9a968':'#daaf77')
    for(const s of [-1,1]){
     box(mid+s*7.5,18,.08,28,.018,.012,milk)
     box(mid,18+s*14,15,.08,.018,.012,milk)
     box(mid,18+s*13.3,1.84,.12,2.92,1.1,milk)
     box(mid,18+s*13.3,.11,.1,4.02,5.34,ink)
     for(let i=0;i<16;i++)box(mid+.24*Math.cos(i*PI/8),18+s*12.94+.24*Math.sin(i*PI/8),.09,.09,3.05,.04,'#be4d25')
     for(let i=0;i<5;i++)bench(mid+9.6*s,5+i*5)
    }
    box(mid,18,15,.08,.018,.012,milk)
    return
   }
   const library=/圖書館|書庫|自習/.test(label)
   if(library){
    for(let x=l+1.6;x<mid-1;x+=2.45)for(let z=3;z<hall-3;z+=5.6){
     item(x,z,.52,3.4,1.85,oak)
     for(let i=0;i<5;i++)for(let j=0;j<7;j++)
      box(x,z-1.41+j*.47,.56,.43,.1+i*.35,.24,[pine,'#995448',ink,'#d7bf8e'][(i*3+j)%4])
    }
    for(let z=3;z<hall-3;z+=4.5){desk(mid+1.52,z,2.8);bench(mid+1.52,z-1)}
   }else if(/劇場|演講廳|音樂廳|會議中心/.test(label)){
    box(mid,1.42,w-1.1,2.5,0,.18,oak,'stair')
    box(mid,.21,w-1.2,.12,.64,2.85,'#f2e8cf')
    for(const s of [-1,1])for(let j=0;j<4;j++)
     box(mid+s*(w/2-.34-j*.14),.32,.15,.18,0,3.65,j%2?'#872d36':'#762735')
    for(let z=4.7;z<hall-1.4;z+=2.15)for(const s of [-1,1])bench(mid+s*w*.24,z,PI)
   }else if(/教室|一[\u4e00-\u9fff]$|二[\u4e00-\u9fff]$|三[\u4e00-\u9fff]$|演講|劇場/.test(label)){
    box(mid,.17,Math.min(w-1,4.7),.12,1,1.44,pine)
    box(mid,.27,Math.min(w-1,4.7),.15,.94,.06,oak)
    for(let z=2.4;z<hall-1.5;z+=2.35)for(const s of [-1,1]){
     const x=mid+s*w*.24
     desk(x,z,Math.min(2.2,w*.35))
     bench(x,z+.89,PI)
    }
   }else{
    desk(mid,Math.min(hall*.48,3),Math.min(w-2,3.6))
    bench(mid,Math.min(hall*.48,3)-1.1)
    item(r-.57,1.7,.73,2.6,1.65,pine)
    if(/健康/.test(label))item(l+1,2,1.15,2.35,.63,milk)
   }
   for(let z=2;z<hall;z+=5){
    box(mid,z,1.7,.28,tall-.28,.085,'#fff8dc')
    if(z===2)lights.push([...pos(mid,z),f.y+tall-.35,f.id])
   }
  }
  const last=first+rows.length-1
  rows.forEach((row,index)=>{
   const n=first+index
   level(n)
   const a=2,b=8.4,c=1,d=3.2,core=options.small?0:10
   const cut=index>0
   const slab=(l,r,p,q)=>box((l+r)/2,(p+q)/2,r-l,q-p,-.18,.18,
    options.gym?'#b98750':n<0?'#939998':'#ded8c6','deck')
   if(cut){slab(0,a,0,D);slab(b,L,0,D);slab(a,b,0,c);slab(a,b,d,D)}
   else slab(0,L,0,D)
   const [cx,cz]=pos(L/2,D/2),[w,h]=span(L,D)
   zones.push({x:cx,z:cz,w,d:h,f})
   if(index<rows.length-1){
    stairs.push({pos,dir,X,Z,y:f.y})
    for(let i=0;i<20;i++){
     const x=a+(i+.5)*.32,y=(i+1)*.2
     box(x,2.1,.32,2.2,y-.2,.2,i%2?'#b8b2a1':'#c9c3ae','stair')
     for(const s of [c,d]){
      box(x,s,.33,.075,y+.9,.08,pine)
      if(i%2===0)box(x,s,.05,.05,y,.91,ink)
     }
    }
    f.features.push({id:id+'up'+stairs.length,kind:'stairs',x:pos(a,2)[0],z:pos(a,2)[1],
      name:'樓梯',to:[n===-1?'1':n<0?'B'+(-n-1):String(n+2)]})
   }
   if(cut){
    for(const s of [c,d])box(5.2,s,6.4,.085,0,1.02,ink,true)
    f.features.push({id:id+'down'+zones.length,kind:'stairs',x:pos(b,2)[0],z:pos(b,2)[1],
     name:'樓梯',to:[n<=0?'B'+(1-n):String(n)]})
   }
   if(core){
    room(rows.length>1?'樓梯廳':'門廳',0,core,0,hall)
    if(rows.length>1)for(const s of [c,d])box(5.2,s,6.4,.08,0,3.82,null,'rail')
    if(hall>12)for(let z=7;z<hall-2;z+=5){
     box(1.5,z,.47,.47,0,tall-.18,wall,true)
     box(8.6,z,.47,.47,0,tall-.18,wall,true)
    }
   }
   const end=options.arch?L-9.5:L
   room('走廊',0,L,hall,D)
   if(options.arch)room('玄關',end,L,0,hall)
   const labels=row.split(' '),step=(end-core)/labels.length
   labels.forEach((label,i)=>{
    const l=options.gym?[10,32,36.75][i]:core+i*step
    const unit=options.gym?(i===0?22:4.75):step,r=l+unit,x=l+unit/2
    room(label,l,r,0,hall)
    if(l>0)box(l,hall/2,.14,hall,0,tall-.18,milk,true)
    for(const s of [-1,1]){
     const width=unit/2-1.09
     box(x+s*(1.09+width/2),hall,width,.16,0,tall-.18,'#e5dbc4',true)
    }
    threshold(x,hall,2,false, false,1,unit>=4.7)
    fit(label,l,r)
   })
   if(options.arch)box(end,hall/2,.16,hall,0,3.82,milk,true)
   function endWall(x,opening,width,ext=false){
    let left=0
    if(opening!=null){
     left=opening+width/2+.09
     const right=opening-width/2-.09
     if(right>0)box(x,right/2,.22,right,0,tall-.18,wall,true)
     threshold(x,opening,width,true,ext,x?1:-1,ext)
    }
    if(left<D)box(x,(left+D)/2,.22,D-left,0,tall-.18,wall,true)
   }
   endWall(0,options.join&&n<5?D-1.55:null,2.35)
   if(options.east&&n<5)endWall(L,D-1.55,2.35)
   else if(options.arch&&n===0)endWall(L,5,3.1,true)
   else endWall(L,null,0)
   function longWall(z,doorX,ext){
    if(doorX==null){facade(0,L,z);return}
    facade(0,doorX-1.39,z)
    threshold(doorX,z,2.6,false,ext,z?1:-1,ext)
    facade(doorX+1.39,L,z)
   }
   longWall(0,options.gym&&n===0?5:null,n===0)
   if(options.arch){
    facade(0,n===0?3.61:L-9.5,D)
    if(n===0){
     threshold(5,D,2.6,false,true,1,true)
     facade(6.39,L-9.5,D)
    }
   }else if(options.bridge){
    // East wing owns the open passage at this junction.
    const q=options.bridge,entry=dir===2?44:5
    const intervals=[[q,1.23]]
    if(n===0)intervals.push([entry,1.39])
    intervals.sort((a,b)=>a[0]-b[0])
    let l=0
    for(const [x,r] of intervals){
     facade(l,x-r,D)
     if(x===entry)threshold(x,D,2.6,false,true,1,true)
     // No duplicate marker on the receiving slab.
     l=x+r
    }
    facade(l,L,D)
   }else if(options.east){
    longWall(D,n===0?5:null,n===0)
   }else longWall(D,n===0&&!options.gym?(options.small?4.1:5):null,n===0)
   if(n===last){
    box(L/2,D/2,L,D,tall-.18,.18,'#948d7f','deck')
    for(const s of [0,D]){
     box(L/2,s,L,.25,tall,.42,wall,'rail')
     box(L/2,s,L+.2,.38,tall+.42,.075,pine)
    }
    for(const x of [0,L])box(x,D/2,.25,D-.25,tall,.42,wall,'rail')
    for(let i=0;i<Math.floor(L/6);i++)box(3+i*6,D/2,.075,D-.3,tall,.035,'#b4af9d')
   }
  })
 }
 if(k===67){
  wing(7.6,55,55,12.4,1,0,[
   '廁所 秘書室 校長室 第一會議室 會計室 人事室',
   '廁所 校史室 一誠 一溫 一良 檔案室',
   '廁所 檔案室 一勤 一恭 一讓 檔案室'],{arch:true})
  wing(20,-3.8,79.4,13.3,0,0,[
   '教務處 學務處 校安中心 總務處 健康中心 第二會議室 廁所',
   '一仁 一儉 一禮 一樂 一射 一御 一書 廁所',
   '一愛 一信 一義 一和 一平 一公 一數 廁所'],{join:true})
 }
 if(k===68)wing(89.3,-15.6,63.8,11.6,0,-1,[
  '愛樂教室 集思教室 演藝教室 全民國防教室 廁所',
  '甲101 二忠 甲103 二孝 二仁 二愛 廁所','二信 二義 二和 二平 二公 二誠 廁所',
  '二勤 二毅 二良 二善 二恭 二儉 廁所','二讓 二禮 二樂 二射 二御 二書 廁所'])
 if(k===69){
  wing(153.3,-15.6,47,12.5,0,-2,['停車場 機房','停車場 值班室','教師會 教師辦公室 資源教室 國學中心 廁所',
   '高一生物教室 準備室 高二生物教室 生物研討 廁所','高一化學教室 準備室 高二化學教室 數學教室 廁所',
   '高二物理教室 準備室 高一物理教室 化學研討 廁所','烹飪教室 準備室 烹飪教室 廁所'],{bridge:35.15})
  wing(200.3,-3.1,45.1,13.4,-1,-2,['停車場 機房','停車場 倉庫','理化教室 公民教室 輔導室 歷史教室',
   '理化教室 自然教室 教師室 歷史教室','家政教室 物資室 研討室 辦公室',
   '物理教室 準備室 理化教室 自習室','地科教室 準備室 美術教室 自習室','天文教室 星象教室 儀器室 廁所'],{east:true,join:true})
  wing(200.5,55,77,13,2,-2,['機房 水箱 游泳池 過濾室','訓練室 合作社 小熱食部 交誼廳 演講廳 廁所',
   '省101教室 省102教室 省103教室 省104教室 教師辦公室 數學研討 廁所',
   '省201教室 三忠 三孝 三仁 三愛 設備組 廁所','三義 三和 三平 三公 三誠 三勤 地理教室 廁所',
   '三毅 三溫 三恭 三儉 三讓 國文教室 廁所','三禮 三樂 三射 三御 三書 三數 美術教室 廁所'],{bridge:12.05})
 }
 if(k===70)wing(-7.8,77.7,41.5,59.6,0,0,['體育館 大熱食部 廁所'],{gym:true})
 if(k===71)wing(88.3,135.2,46,10.4,2,-1,['國樂教室 器材室','生科教室 FabLab 廁所','明204教室 明203教室 明202教室 明201教室 廁所','音樂廳 音樂教室 音樂教室 廁所'])
 if(k===72)wing(84.2,31,36.3,35.7,0,-2,[
  '密集書庫 劇場','自習室 廁所','多用途展示廳 校史室 廁所','圖書館 研討室 廁所','圖書館 研討室 廁所',
  '教師辦公室 研討室 廁所','資訊中心 電腦教室 廁所','國際會議中心 控制室 廁所'])
 if(!k)wing(29.7,-17.8,16.5,8,0,0,['小綠屋 家長會'],{small:true})
 const exits=gates.filter(g=>g.door),door=exits[0].door
 const moving=gates.filter(g=>!g.door)
 const cells=new Map()
 const cell=(x,z)=>Math.floor(x/8)+256*Math.floor(z/8)
 for(const hit of hits){
  const [x,,z,w,,d,t]=hit
  if(t==='deck'||t==='stair')continue
  for(let i=Math.floor((x-w/2)/8);i<=Math.floor((x+w/2)/8);i++)
   for(let j=Math.floor((z-d/2)/8);j<=Math.floor((z+d/2)/8);j++){
    const key=i+j*256
    if(!cells.has(key))cells.set(key,[])
    cells.get(key).push(hit)
   }
 }
 const zone=(x,z,y)=>zones.find(p=>Math.abs(x-p.x)<=p.w/2+.01&&Math.abs(z-p.z)<=p.d/2+.01&&
   y>=p.f.y-.34&&y<p.f.y+(k===70?9.26:3.66))
 const height=()=>G.player?.pos&&origin?G.player.pos.y-origin.y-base:0
 function flight(x,z,y){
  for(const st of stairs){
   const [u,v]=st.pos(2,2.1),angle=st.dir*PI/2
   const r=(x-u)*Math.cos(angle)-(z-v)*Math.sin(angle)
   const t=(x-u)*Math.sin(angle)+(z-v)*Math.cos(angle)
   if(r<0||r>=6.4||Math.abs(t)>1.1)continue
   const h=st.y+.2*(1+Math.floor(r/.32))
   if(Math.abs(h-y)<.65)return h
  }
 }
 const pose=g=>{
  const q=g.sign*g.w*(.5+g.t)
  return g.vertical?[g.a,g.b+q,.085,g.w]:[g.a+q,g.b,g.w,.085]
 }
 function tickEntry(){
  const pos=G.player?.pos
  if(!pos||!origin||base==null)return
  const now=performance.now(),dt=Math.min(.12,(now-stamp)/1000)
  if(dt<.004)return
  stamp=now
  const [x,z]=local(pos.x-origin.x,pos.z-origin.z),y=height()
  for(const g of moving){
   const open=Math.abs(g.y-y)<1.8&&Math.hypot(x-g.a,z-g.b)<3.15
   const t=Math.max(0,Math.min(1,g.t+(open?3.6:-1.6)*dt))
   if(t===g.t)continue
   g.t=t
   const [u,v]=pose(g),[a,b]=world(u,v)
   if(g.mesh)g.mesh.position.set(u,g.y,v)
   if(g.hit)Object.assign(g.hit,{x:a+origin.x,z:b+origin.z})
  }
 }
 const bed=(x,z)=>ground(...world(x,z))
 function apron(x,z){
  for(const g of exits){
   const a=x-g.a,b=z-g.b,c=Math.cos(g.normal),s=Math.sin(g.normal)
   const r=a*s+b*c
   if(r>=-.01&&r<=g.run&&Math.abs(a*c-b*s)<=2.25){
    const t=Math.max(0,Math.min(1,(r-.35)/(g.run-.35)))
    return base+(bed(x,z)+.055-base)*t
   }
  }
 }
 function interior(h,ctx){
  const {parent,T,offset,store,box,tri}=ctx
  origin=offset;ground=ctx.ground
  const [ox,oz]=world(0,0)
  const plates=zones.filter(p=>!p.f.y)
  // Each terrain frame holds at most two bands. Give sibling pairs distinct origins.
  const releases=[]
  function bindPlates(){
   for(let i=0;i<plates.length;i+=2){
    const {x,z}=plates[i]
    const bands=plates.slice(i,i+2).map(p=>{
     const l=p.x-x-p.w/2,r=p.x-x+p.w/2,a=p.z-z-p.d/2,b=p.z-z+p.d/2
     return [l,r,-b,-a]
    })
    const release=bindVisitSlab(ground,parent,[...world(x,z),C,S],bands)
    if(typeof release==='function')releases.push(release)
   }
  }
  base=Math.max(...exits.map(g=>bed(g.a,g.b)))+.085
  const root=new T.Group()
  root.position.set(ox,base,oz);root.rotation.y=turn;parent.add(root)
  const geo=new T.BoxGeometry()
  const glass=new T.MeshStandardMaterial({color:0x90babc,transparent:true,opacity:.19,depthWrite:false,roughness:.14})
  const metal=new T.MeshStandardMaterial({color:0x20564d})
  const gold=new T.MeshStandardMaterial({color:0xd9ad5f})
  const resources=[glass,metal,gold]
  const mesh=(parent,x,y,z,w,h,d,mat)=>{
   const m=new T.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(w,h,d);parent.add(m);return m
  }
  const contact=(x,y,z,w,ht,d,t,angle=0,extra={})=>{
   if(!store||!offset)return
   const [u,v]=world(x,z),lo=offset.y+base+y
   const p=ctx.solid(u+offset.x,v+offset.z,w/2,d/2,turn+angle,lo,lo+ht,'smooth',
    {noGrip:true,stair:t==='stair',...extra})
   const live=store.add(p)
   return live&&Number.isFinite(live.x)?live:p
  }
  const put=(x,y,z,w,ht,d,color,angle=0)=>{
   const [u,v]=world(x,z)
   box(u,base+y+ht/2,v,w,ht,d,turn+angle,color)
  }
  for(const p of pieces)put(...p)
  for(const p of hits)contact(...p)
  const windows=new T.InstancedMesh(geo,glass,panes.length)
  panes.forEach(([x,y,z,w,h,d],i)=>windows.setMatrixAt(i,new T.Matrix4().makeScale(w,h,d).setPosition(x,y+h/2,z)))
  root.add(windows)
  for(const g of moving){
   const [a,b,w,d]=pose(g)
   const leaf=g.mesh=new T.Group()
   leaf.position.set(a,g.y,b);leaf.rotation.y=g.vertical?-PI/2:0;root.add(leaf)
   mesh(leaf,0,1.35,0,g.w-.065,2.62,.03,glass)
   for(const sign of [-1,1]){
    mesh(leaf,sign*(g.w/2-.028),1.35,0,.055,2.7,.085,metal)
    mesh(leaf,0,1.35+sign*1.31,0,g.w-.11,.078,.08,metal)
   }
   mesh(leaf,0,.41,0,g.w-.11,.65,.066,metal)
   mesh(leaf,-g.sign*(g.w/2-.13),1.2,0,.036,.42,.13,gold)
   g.hit=contact(a,g.y,b,w,2.7,d,true,0,{sweepRadius:2*g.w+.25})
  }
  for(const g of exits){
   g.run=k===68?5:k===71?3:k===69&&g.b>52?1.95:4
   const c=Math.cos(g.normal),s=Math.sin(g.normal)
   const point=(r,t)=>{
    const x=g.a+c*r+s*t,z=g.b-s*r+c*t,[u,v]=world(x,z)
    return [u,apron(x,z)??bed(x,z)+.055,v]
   }
   for(let i=0;i<8;i++)for(let j=-3;j<3;j++){
    const a=i*g.run/8,b=(i+1)*g.run/8,x=.75*j
    const p=point(x,a),q=point(x,b),r=point(x+.75,b),t=point(x+.75,a)
    const color=j===-3||j===2?pine:i%2?'#c4bbab':'#cec7b9'
    tri(p,q,r,color);tri(p,r,t,color)
   }
   if(offset)contact(g.a+s*g.run/2,-1,g.b+c*g.run/2,4.5,1,g.run,'deck',g.normal,{
    sampleTop:(u,v)=>{
     const [x,z]=local(u-offset.x,v-offset.z)
     return offset.y+(apron(x,z)??bed(x,z)+.055)
    }})
  }
  const queue=[]
  if(offset)for(const [x,y,z,rotation] of seats){
   const [u,v]=world(x,z),matrix=new T.Matrix4().makeRotationY(turn+rotation)
   matrix.scale(new T.Vector3(1.8/2.78,.46/.52,1)).setPosition(u,base+y,v)
   queue.push([parent,matrix,offset,{get inside(){
    const p=G.player?.pos
    if(!p||Math.abs(p.y-offset.y-base-y)>.74)return false
    const [a,b]=local(p.x-offset.x,p.z-offset.z),c=Math.cos(rotation),s=Math.sin(rotation)
    const r=(a-x)*c-(b-z)*s,t=(a-x)*s+(b-z)*c
    return Math.abs(r)<1.12&&t>-.36&&t<1.45
   }}])
  }
  const rain=G.sys.rainCovers??=new Map()
  const covers=plates.map(p=>({x:p.x,z:p.z,w:p.w,t:p.d,bottom:-.18,
   top:Math.max(...zones.filter(q=>q.x===p.x&&q.z===p.z).map(q=>q.f.y))+(k===70?9.6:4)}))
  let active=false
  function attach(){
   if(active)return
   active=true;bindPlates();rain.set(root,covers)
   for(const args of queue)addBench(...args)
  }
  function detach(){
   active=false;rain.delete(root)
   while(releases.length)releases.pop()()
  }
  parent.addEventListener('added',attach)
  parent.addEventListener('removed',detach)
  if(parent.parent)attach()
  function sign(text,x,y,z,w,h,angle){
   const canvas=document.createElement('canvas');canvas.width=1024;canvas.height=160
   const c=canvas.getContext('2d')
   if(!c)return
   c.fillStyle='#153e37';c.fillRect(0,0,1024,160);c.fillStyle='#efca78'
   c.textAlign='center';c.textBaseline='middle';c.font='bold 104px serif'
   c.fillText(text,512,84,966)
   const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace
   const mat=new T.MeshBasicMaterial({map}),plane=new T.PlaneGeometry(w,h)
   resources.push(map,mat,plane)
   const m=new T.Mesh(plane,mat)
   m.position.set(x,y,z);m.rotation.y=angle;root.add(m)
  }
  if(k===67){
   function path(x,z,u,v,width){
    const len=Math.hypot(u-x,v-z),n=Math.ceil(len/1.35)
    const point=(i,j)=>{
     const a=x+(u-x)*i/n+(z-v)*j/len,b=z+(v-z)*i/n+(u-x)*j/len
     const [p,q]=world(a,b)
     return [p,ground(p,q)+.039,q]
    }
    for(let i=0;i<n;i++)for(let j=0;j<4;j++){
     const l=(j-2)*width/4,r=l+width/4
     const a=point(i,l),b=point(i,r),c=point(i+1,r),d=point(i+1,l)
     const col=j===0||j===3?'#9c8574':i%2?'#cebfab':'#d3c4b1'
     tri(a,b,c,col);tri(a,c,d,col)
    }
   }
   path(-1.5,-13.6,12.6,-4,4.4)
   path(13,-6,33.8,-6,3)
   path(5,-9,3.8,66,3.4)
   path(3.8,66,-2.8,73.7,3.5)
   path(4,66,28,62,3)
   path(25,60,25,16,3.4)
   path(25,16,79,16,3.5)
   path(25,50,24,50,3)
   path(79,16,82.7,75,2.45)
   path(82.7,75,89.2,70.7,3.2)
   path(82.7,75,83.3,121.8,2.35)
   path(79,23,110,23,3)
   path(110,23,110,1,3)
   path(110,23,156.5,23,3)
   path(156.5,23,158.3,.9,3.4)
   path(156.5,23,156.5,38,3)
   path(156.5,2,182.9,1.9,3)
   // Oval court with alternating running lanes, sampled on the shared grade.
   const ring=[]
   for(const side of [1,-1])for(let i=0;i<=36;i++){
    const t=PI*i/36
    ring.push(r=>[60+side*r*Math.cos(t),(side===1?102:51)+side*r*Math.sin(t)])
   }
   const point=([x,z])=>{const [u,v]=world(x,z);return [u,ground(u,v)+.061,v]}
   function patch(a,b,c,d,color){
    tri(point(a),point(d),point(c),color);tri(point(a),point(c),point(b),color)
   }
   for(let i=0;i<ring.length;i++){
    const a=ring[i],b=ring[(i+1)%ring.length]
    for(let j=0;j<4;j++){
     const r=16+j*1.2
     patch(a(r),b(r),b(r+1.14),a(r+1.14),j%2?'#a85840':'#b26047')
     patch(a(r+1.14),b(r+1.14),b(r+1.2),a(r+1.2),milk)
    }
    if(i!==36&&i!==73)tri(point(a(0)),point(b(16)),point(a(16)),'#7b9958')
   }
   for(let i=0;i<16;i++){
    const x=44+i*2
    patch([x,51],[x+2,51],[x+2,102],[x,102],i%2?'#789955':'#7e9c5c')
   }
   // Street gate, diagonally across the north-west corner.
   const angle=-2.44
   for(const side of [-1,1]){
    const x=-1.5+side*3.45*Math.cos(angle),z=-13.6-side*3.45*Math.sin(angle)
    const y=bed(x,z)-base
    put(x,y,z,.91,4.66-y,1.25,'#294641',angle)
    contact(x,y,z,.91,4.66-y,1.25,true,angle)
    for(let j=1;j<8;j++)put(x,j*.56,z,.94,.025,1.28,'#667669',angle)
    for(let i=0;i<5;i++)put(x+side*i*.08*Math.sin(angle),.08,z+side*i*.08*Math.cos(angle),.07,2.44,.07,pine,angle)
   }
   put(-1.5,4.66,-13.6,9.2,.35,2.3,milk,angle)
   put(-1.5,3.61,-13.6,6.02,1.05,.78,ink,angle)
   sign('臺北市立第一女子高級中學',-1.5+.41*Math.sin(angle),4.14,-13.6+.41*Math.cos(angle),5.94,1,angle)
   for(const s of [-1,1]){
    put(12.6+s*2.17,0,-1.2,1.05,4.36,2.45,stone)
    contact(12.6+s*2.17,0,-1.2,1.05,4.36,2.45,true)
    for(let i=0;i<28;i++)put(12.6+s*2.17,.1+i*.15,-2.44,1.055,.014,.04,'#ab997d')
   }
   for(let i=0;i<42;i++){
    const dx=(i-20.5)*.078,y=1.9+Math.sqrt(Math.max(0,2.69-dx*dx))
    put(12.6+dx,y,-2.23,.078,4.36-y,.38,stone)
    put(12.6+dx,y-.055,-2.46,.078,.115,.13,milk)
   }
   put(12.6,4.36,-1.32,5.75,.19,2.82,milk)
   sign('光 復 樓',12.6,3.96,-2.45,2.98,.63,PI)
   for(const [x,z,r] of [[.3,-3.5,4.3],[21,-10,4.6],[1,19,4.5],[2,39,4.7],[30,26,3.8],[73,22,4.1]]){
    const y=bed(x,z)-base
    put(x,y,z,.62,5.2,.62,'#625442');contact(x,y,z,.62,5.2,.62,true)
    const crown=new T.IcosahedronGeometry(1,1)
    resources.push(crown)
    for(let j=0;j<7;j++){
     const mat=new T.MeshStandardMaterial({color:[0x42623a,0x567843,0x67894a][j%3],flatShading:true})
     resources.push(mat)
     const m=new T.Mesh(crown,mat)
     m.scale.set(r*.72,r*.55,r*.68)
     m.position.set(x+r*.53*Math.cos(j*2.4),y+5.6+j*.38,z+r*.53*Math.sin(j*2.4))
     root.add(m)
    }
   }
  }
  for(const g of exits){
   const live=h.doors.find(d=>d.id===g.door.id)
   if(live)live.y=base
   else h.doors.push({...g.door,y:base})
   if(k!==67)sign(name,g.a+.19*Math.sin(g.normal),3.22,g.b+.19*Math.cos(g.normal),2.4,.48,g.normal)
  }
  const lamp=new T.PointLight(0xffefd0,14,8,2)
  lamp.position.set(exits[0].a,2.95,exits[0].b);root.add(lamp)
  geo.addEventListener('dispose',()=>{
   parent.removeEventListener('added',attach);parent.removeEventListener('removed',detach)
   detach()
   for(const m of resources)m.dispose()
   windows.dispose()
  })
 }
 return {id,door,entryId:door.id,plans,approach:5,pitch:-.09,fixtures:true,streetEdges:edges,splitContact:()=>true,
  wall(){},drawElevation(h,{i}){
   if(i===0)for(const g of exits){
    const live=h.doors.find(d=>d.id===g.door.id)
    if(!live)h.doors.push({...g.door,y:base??h.base})
   }
   return true
  },tickEntry,interior,
  roof(h,cap){return {clipped:true,height:(u,v)=>{
   const [x,z]=local(u,v)
   let top
   for(const p of zones)if(Math.abs(x-p.x)<=p.w/2&&Math.abs(z-p.z)<=p.d/2)
    top=Math.max(top??-Infinity,(base??h.base)+p.f.y+(k===70?9.6:4))
   return top??cap
  }}},
  components:lights.map(([x,z,y,floorId],i)=>({id:id+'-tube-'+i,glass:false,lightSource:true,
   light:{position:[x,y,z],kind:'lamp',control:'always',groupId:id,floorId,color:'#fff6d9'}})),
  walkAt(u,v){
   if(base==null)return
   tickEntry()
   const [x,z]=local(u,v),y=height(),h=flight(x,z,y)
   if(h!=null)return base+h
   const p=zone(x,z,y)
   if(p)return base+p.f.y
   return apron(x,z)
  },
  blockedAt(u,v){
   if(base==null)return false
   tickEntry()
   const [x,z]=local(u,v),y=height()
   const inside=(a,b,w,d)=>Math.abs(x-a)<w/2&&Math.abs(z-b)<d/2
   return moving.some(g=>y<g.y+2.7&&y+1.6>g.y&&inside(...pose(g)))||
    (cells.get(cell(x,z))??[]).some(([a,lo,b,w,h,d])=>lo+h>y+.14&&lo<y+1.65&&inside(a,b,w,d))
  },
  mapAt(u,v,h){
   if(base==null)return
   const [x,z]=local(u,v),y=h+ground(door.x,door.z)-base
   const stair=flight(x,z,y),p=zone(x,z,stair==null?y:Math.round(stair/4)*4)
   if(!p)return
   const floor=p.f,room=floor.rooms.find(r=>x>=r.x&&x<=r.x+r.w&&z>=r.z&&z<=r.z+r.d)
   return {name,plans,id:floor.id,x,z,room:stair!=null?'樓梯':room?.name??name,planAngle:-turn,
    obstacles:floor.obstacles,outline:true}
  }
 }
}
