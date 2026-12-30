// Hibiya High School, Tokyo. Geometry © OpenStreetMap contributors.
// Festival guide R6 and R7 pp 05–06, school facilities gallery. See private receipt.
import {handmade,preserved} from '../handmade.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
import {bindVisitSlab} from '../terrain.js'
const a=-.052,c=Math.cos(a),s=Math.sin(a),H=3.9,PI=Math.PI
const plaster='#ede7d9',oak='#c5925f',iron='#45545a',white='#fffaea',green='#305653'
const source='https://www.metro.ed.jp/hibiya-h/school_life/facility.html'
const inside=(r,x,z)=>r.reduce((hit,[u,v],i)=>{
  const [m,n]=r[(i+1)%r.length]
  return (v>z)!==(n>z)&&x<u+(z-v)*(m-u)/(n-v)?!hit:hit
},false)
export function apply(data,frame,key,i,j){
  if(i!==14551||j!==6451)return
  const [ox,oz]=frame.position(35.676,139.74)
  const world=(x,z)=>[ox+c*x+s*z,oz-s*x+c*z]
  const local=(X,Z)=>[c*(X-ox)-s*(Z-oz),s*(X-ox)+c*(Z-oz)]
  const sets=[new Map(),new Map()]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1||h.rim[0].length<12)continue
    const r=h.rim[0].map(p=>local(...p))
    ;[[[-69.7,-41.7],[-69.8,40.9],[13.6,47.2],[19.9,18.2],[-43,12.7],[-10,21.2]],
      [[-50.9,-44.2],[31,-47.4],[31,-14.9],[-13.7,-10.1],[-18,-15.2]]].forEach((marks,n)=>{
      if(marks.every(([x,z])=>r.some(([u,v])=>Math.hypot(u-x,v-z)<1.45)))sets[n].set(h,r)
    })
  }
  if(sets.some(set=>set.size!==1))return
  const pair=sets.map(set=>[...set][0])
  if(pair[0][0]===pair[1][0]||pair.some(([h])=>preserved(h)||h.model||h.campusArt||h.part||
    h.protected||h.lift||h.tiered||h.reviewedShell||h.outlets?.length||!Number.isFinite(h.height)))return
  const batch=pair.map(([h,r],n)=>build(r,!!n,world,local))
  if(batch.some(b=>!b))return
  pair.forEach(([h],n)=>Object.assign(h,handmade,batch[n]))
}
function build(r,gym,world,local){
  const id=gym?'w145495521':'w145495481',name=gym?'日比谷高校 体育棟':'東京都立日比谷高等学校'
  const count=4,height=gym?H*3+9.8:H*4,edges=new Set(r.map((_,i)=>i))
  const plans=Array.from({length:count},(_,k)=>({id:String(k+1),floorLabel:String(k+1)+'F',
    building:id,y:k*H,revision:1,source,estimated:true,trainingEligible:false,
    mapOrigin:'generated-collision',rooms:[],doors:[],doorIds:[],features:[],footprints:[],
    windows:[],glazingLines:[],furniture:[],obstacles:[]}))
  let active=null
  const datums=new WeakMap()
  const boxes=[],hits=[],chairs=[],glass=[],lamps=[],steps=[]
  const level=y=>Math.max(0,Math.min(count-1,Math.floor((y+.45)/H)))
  function part(x,z,w,d,y,h,color,solid=false,t=0){
    const p={x,z,w,d,y,h,t,color}
    if(color==='glass')glass.push(p)
    else if(color)boxes.push(p)
    if(solid){
      hits.push(p)
      const C=Math.cos(t),S=Math.sin(t)
      for(const f of plans)if(y<f.y+1.83&&y+h>f.y+.05){
        f.obstacles.push([x,y,z,w,h,d,t])
        f.footprints.push({kind:'partition',points:[[-1,-1],[1,-1],[1,1],[-1,1]].map(
          ([u,v])=>[x+(u*w*C+v*d*S)/2,z+(v*d*C-u*w*S)/2])})
      }
    }
    return p
  }
  function room(k,label,x,z,w,d,kind='room'){
    const f=plans[k]
    f.rooms.push({id:id+'-'+k+'-'+f.rooms.length,name:label,x,z,w,d,kind,source,estimated:true,trainingEligible:false})
    if(kind!=='hall')lamps.push([x+w/2,f.y+(gym&&k===3?8.6:3.57),z+d/2,k])
  }
  function mark(k,x,z,w,d,key){
    const f=plans[k]
    f.doors.push([x,z,w,d]);f.doorIds.push(key??null)
  }
  // Partition with a clear opening and a recessed, parked timber slider.
  function wall(k,vertical,fixed,u,v,gap){
    const Y=k*H,high=gym&&k===3?9.6:H-.2
    const run=(l,b,y,h,col,hit=true,shift=0,th=.14)=>{
      if(b-l>.01)part(vertical?fixed+shift:(l+b)/2,vertical?(l+b)/2:fixed,
        vertical?th:b-l,vertical?b-l:th,Y+y,h,col,hit)
    }
    if(gap==null)return run(u,v,0,high,plaster)
    run(u,gap-.9,0,high,plaster);run(gap+.9,v,0,high,plaster)
    run(gap-.9,gap+.9,2.38,high-2.38,plaster)
    for(const m of [gap-.94,gap+.94])run(m-.04,m+.04,0,2.4,oak,false,0,.21)
    run(gap-.98,gap+.98,2.34,.08,oak,false,0,.21)
    const b=gap+2.72<=v?gap+.91:gap-2.71
    run(b,b+1.8,0,2.31,oak,true,-.11,.06)
    run(b+.1,b+1.7,1.24,.88,'#9cb5b4',false,-.15,.03)
    mark(k,vertical?fixed:gap,vertical?gap:fixed,vertical?0:1.8,vertical?1.8:0)
  }
  function chair(x,z,y,turn=0){
    const dz=Math.cos(turn)
    part(x,z,.54,.49,y+.406,.066,'#475c68',true)
    part(x,z+dz*.22,.54,.065,y+.49,.35,'#475c68',true)
    for(const side of [-1,1])part(x+side*.21,z,.042,.39,y,.41,iron)
    chairs.push([x,z,y,turn])
  }
  function desk(x,z,y,w=1.22){
    part(x,z,w,.59,y+.69,.07,oak,true)
    for(const sign of [-1,1])part(x+sign*(w/2-.09),z,.06,.5,y,.69,iron)
    part(x-.16,z,.31,.23,y+.76,.025,white)
  }
  function teach(x,z,y,lab=false){
    part(x+4,z+.14,5,.11,y+1,1.36,green,true)
    part(x+4,z+.21,5.1,.13,y+.95,.05,oak)
    for(let j=0;j<4;j++)part(x+2.4+j*.13,z+.24,.08,.05,y+1,.025,white)
    desk(x+2,z+1.35,y,1.65)
    for(const u of [1.3,3.15,5.25,7.1])for(const v of [3,4.8,6.6]){
      desk(x+u,z+v,y,lab?1.56:1.06);chair(x+u,z+v+.65,y)
      if(lab)part(x+u+.37,z+v,.12,.12,y+.76,.28,'#74aca7')
    }
  }
  function wash(k,x,z){
    const y=k*H
    room(k,'お手洗い',x,z,6,6)
    for(const u of [1.05,3.12]){
      part(x+u,z+.84,.58,.84,y,.43,white,true)
      part(x+u,z+.45,.59,.25,y+.43,.57,white,true)
      part(x+u+1,z+1.15,.08,2.3,y,2.05,'#a4b9af',true)
      part(x+u,z+.85,.4,.46,y+.43,.03,'#798e91')
    }
    part(x+2,z+5.5,3.64,.68,y,.81,white,true)
    for(const u of [1,2.45]){
      part(x+u,z+5.5,.65,.42,y+.81,.03,'#8eb5ba')
      part(x+u,z+5.8,.06,.12,y+.84,.24,iron)
      part(x+u,z+5.88,1.16,.06,y+1.15,.82,'#b2ccd2')
    }
  }
  const L0=gym?-28:-51.6,Z0=gym?-27:-6
  const stair=(x,z)=>x>=L0&&x<=L0+2.5&&z>=Z0&&z<Z0+8
  const step=z=>Math.max(1,Math.min(24,Math.floor((z-Z0)*3)+1))*H/24
  if(!gym){
    const west=[
      ['地学室','物理室','生物室','化学室','実験準備室','理科ホール'],
      ['進路室','自習室','31R','32R','21R','22R'],
      ['33R','34R','35R','23R','24R','25R'],
      ['36R','37R','38R','26R','27R','28R']]
    const south=[['事務室','校長室','会議室','職員室','印刷室'],
      ['如蘭会室','社会科ホール','教員室','保健室','相談室'],
      ['13R','14R','15R','書道室','準備室'],['16R','17R','18R','12R','美術室']]
    for(let k=0;k<4;k++){
      const y=k*H,f=plans[k]
      for(let n=0;n<6;n++){
        const z=-41+10*n,label=west[k][n]
        room(k,label,-69.5,z,10.5,10)
        wall(k,true,-59,n?z:-43,z+10,z+2.3)
        wall(k,false,z+10,-69.7,-59)
        if(!k&&n===5){
          for(let j=0;j<3;j++)part(-68+j*1.03,z+5,1,8,y,.24*(3-j),oak,true)
          part(-64,z+9.82,8,.1,y+1.6,1.6,iron,true)
          for(let j=0;j<16;j++)for(let l=0;l<3;l++)
            part(-67.67+.49*j,z+9.75,.43,.035,y+1.68+.49*l,.4,['#adb09d','#838c80','#98a29c'][(j+l)%3])
          desk(-62,z+5,y,3.4)
        }else teach(-69,z+.25,y,!k)
      }
      room(k,['理科資料室','学習ホール','図書館','音楽室'][k],-69.5,19,17,19.4)
      wall(k,true,-52.5,19,38.5,33.5)
      if(k===2){
        for(const x of [-67.6,-64.5,-61.4,-58.3]){
          part(x,25,.56,8,y,2.02,oak,true)
          for(let j=0;j<5;j++){
            part(x,25,.68,8,y+.08+j*.38,.045,'#efd29e')
            for(let n=0;n<17;n++)part(x,21.3+.46*n,.6,.425,y+.125+j*.38,.26+.025*(n%3),
              ['#a35940','#ddd1a8','#729895','#557390','#d4ae55','#8d6550'][(j*7+n)%6])
          }
        }
        for(const x of [-67,-63,-59])for(const z of [32,35.5]){
          desk(x,z,y,2.4);chair(x-.65,z+.7,y);chair(x+.65,z+.7,y)
        }
      }else{
        teach(-68,20,y)
        if(k===3){
          part(-65,35,4,1.4,y,1.2,'#302e30',true)
          part(-65,34.15,3.7,.38,y+.77,.06,white,true)
          for(let j=0;j<25;j++)part(-66.7+j*.14,34.22,.056,.22,y+.83,.03,iron)
          chair(-65,33.3,y,PI)
        }else for(let j=0;j<4;j++)desk(-67+j*3.3,35,y,2.7)
      }
      // The south range follows the rising line of the street.
      for(let n=0;n<5;n++){
        const x=-34+n*9.45,z=29.1+n*1.64
        room(k,south[k][n],x,z,9.45,9.45)
        wall(k,false,z,x,x+9.45,x+7.95)
        wall(k,true,x,n?z-1.64:z,z+9.85)
        if(n===4)wall(k,true,x+9.45,z,z+9.42)
        if(k>=2&&n<3)teach(x+.2,z+.35,y)
        else if(k===1&&n===3){
          for(const u of [2,5]){
            part(x+u,z+5,1.64,3.5,y,.56,white,true)
            part(x+u,z+6,1.26,.65,y+.56,.14,'#b8d3c5')
          }
          desk(x+2,z+2,y);chair(x+2,z+2.7,y)
        }else{
          for(const v of [2.6,6.3])for(const u of [2.2,5.6]){
            desk(x+u,z+v,y,2.3);chair(x+u,z+v+.73,y)
            part(x+u,z+v-.15,.84,.09,y+.76,.51,iron)
          }
          part(x+4,z+8.8,7,.52,y,1.36,'#b6b4a7',true)
        }
      }
      wall(k,true,-54,5,11,8)
      for(const v of [5,11])wall(k,false,v,-54,-42.8)
      wash(k,-53.9,5.04)
      if(k>0){
        room(k,['','教材室','11R','練習室'][k],-56,-41,3.5,14)
        // East rooms open onto the north end of the central corridor.
        wall(k,true,-56,-42,-27,-31)
        wall(k,false,-27,-56,-52.4)
        desk(-54.2,-36,y);chair(-54.2,-35.3,y)
      }
      for(const z of [-16,-5,15])for(let i=0;i<6;i++){
        const x=-58.6
        part(x,z+i*.48,.43,.47,y,1.44,'#a6b2ac',true)
        for(const dy of [.64,1.36])part(x+.22,z+i*.48,.03,.23,y+dy,.045,iron)
      }
      room(k,k?'中央廊下':'玄関ホール',-59,-41,6.5,60,'hall')
      room(k,'南廊下',-52.5,26.6,65,3,'hall')
      room(k,'階段ホール',-52,-7,8.4,11.6,'hall')
      for(const z of [-35,-23,-11,1,13,23,34])lamps.push([-57.4,y+3.55,z,k])
      for(const x of [-47,-38,-30,-21,-12,-3,6])lamps.push([x,y+3.55,28+.16*(x+34),k])
      f.features.push({kind:'stairs',id:id+'-stairs-'+k,name:'中央階段',x:-51.6,z:-6,w:2.5,d:8})
      if(k<3)for(let n=0;n<24;n++){
        const z=-6+(n+.5)/3,Y=y+(n+1)*H/24
        steps.push(part(-50.35,z,2.5,1/3,Y-.21,.21,n%2?'#c6baaa':'#d6c9b7'))
        part(-50.35,z-.15,2.49,.033,Y,.008,iron)
        for(const x of [-51.57,-49.13]){
          part(x,z,.075,.35,Y+.92,.08,oak)
          if(n%3===0)part(x,z,.05,.05,Y,.95,iron)
        }
      }
      for(const x of [-51.65,-49.05])part(x,-2,.1,8,y,k===3?1.1:H,'#b7b9ad',true)
      if(k===3)part(-50.35,-6,2.5,.1,y,1.1,iron,true)
    }
  }else{
    room(0,'購買コーナー',-18,-41.5,48.8,26.2)
    room(3,'体育館',-18,-41.5,44,26.2)
    for(let k=0;k<4;k++){
      const y=k*H,f=plans[k]
      if(k){
        room(k,'階段ホール',-30,-29,11,13,'hall')
        room(k,['','部室','準備室','放送室'][k],-50,-43,19,14)
        room(k,'お手洗い・洗面',-50,-28,12,11)
        wall(k,true,-18.5,-43,-15,-22)
        wall(k,false,-29,-50.8,-31,-34)
        wall(k,true,-31,-43,-29)
        wall(k,true,-38,-29,-15.6,-20)
        wash(k,-49,-28)
        for(let n=0;n<4;n++){
          desk(-47+n*4,-38,y,2.6);chair(-47+n*4,-37.25,y)
          part(-47+n*4,-42,3.8,.75,y,2.1,'#a2b7ac',true)
        }
      }
      f.features.push({kind:'stairs',id:id+'-stairs-'+k,name:'体育棟階段'})
      if(k<3){
        for(let n=0;n<24;n++){
          const z=Z0+(n+.5)/3,Y=y+(n+1)*H/24
          steps.push(part(L0+1.25,z,2.5,1/3,Y-.21,.21,n%2?'#c6baaa':'#d6c9b7'))
          for(const x of [L0+.06,L0+2.44]){
            part(x,z,.07,.34,Y+.92,.08,oak)
            if(n%3===0)part(x,z,.05,.05,Y,.95,iron)
          }
        }
        for(const x of [-13,-5,3,11,19,27])for(const z of [-37,-28,-19])
          lamps.push([x,y+3.54,z,k])
      }
      for(const x of [L0-.05,L0+2.55])part(x,Z0+4,.1,8,y,k===3?1.1:H,plaster,true)
      if(k===3)part(L0+1.25,Z0,2.5,.1,y,1.1,iron,true)
      if(k===1||k===2){
        room(k,k===1?'練習場':'多目的室',-18,-41,48,26)
        for(const x of [-12,-3,6,15,24]){
          part(x,-30,6.8,13,y+.015,.04,k===1?'#789883':'#9da6b2')
          for(const z of [-35,-25])part(x,z,6.8,.08,y+.056,.012,white)
          for(const dx of [-2,0,2])chair(x+dx,-39,y,PI)
          part(x,-16,6,.6,y,1.4,oak,true)
        }
      }
    }
    for(const x of [-9,0,9,18]){
      for(const z of [-34,-28,-22]){
        part(x,z,4.6,1.22,0,.88,oak,true)
        for(let j=0;j<7;j++)part(x-1.8+j*.6,z,.53,.84,.88,.24,['#b68060','#d1bc83','#6d8d89'][j%3])
      }
      desk(x,-18,0,3);chair(x,-17.3,0)
    }
    const Y=3*H
    for(const side of [-1,1]){
      const x=3+side*17.65
      part(x,-28,.095,1.82,Y+2.9,1.07,white)
      part(x,-28,.16,1.94,Y+3.95,.07,iron)
      for(const dz of [-.76,.76])part(x,-28+dz,.07,.07,Y+3.96,5.04,iron)
      for(let i=0;i<16;i++){
        const t=i*PI/8
        part(x-side*.34+.24*Math.cos(t),-28+.24*Math.sin(t),.1,.033,Y+3.05,.045,'#bd5b32',false,PI/2-t)
      }
    }
    room(3,'舞台',26,-40,4,24)
    room(0,'器具庫',-50,-43.6,14,14.6)
    room(0,'トレーニング室',-36,-43.6,17.5,14.6)
    room(0,'更衣室',-50,-29,12,13.5)
    room(0,'玄関',-37,-28,18,12,'hall')
    wall(0,true,-18.5,-43,-15,-22)
    wall(0,false,-29,-50.8,-36,-40);wall(0,false,-29,-36,-18.5,-24)
    wall(0,true,-36,-44,-29);wall(0,true,-38,-29,-15.6,-20)
    wall(0,true,-36,-28,-22,-25)
    for(const v of [-28,-22])wall(0,false,v,-36,-30)
    wall(0,true,-30,-28,-22)
    wash(0,-36,-28)
    for(let j=0;j<6;j++){
      part(-49+j*1.85,-40,1.35,3,0,1.5,'#507579',true)
      part(-34+j*2.45,-36,1.3,3,0,.51,iron,true)
      part(-50,-27+j*1.75,.72,1.7,0,2,oak,true)
      chair(-44+j%3*1.6,-26+Math.floor(j/3)*4,0)
    }
    for(const x of [-16,3,22])part(x,-28,.085,21,Y+.008,.012,white)
    for(const z of [-38.5,-17.5])part(3,z,38,.085,Y+.008,.012,white)
    for(let n=0;n<48;n++){
      const t=n*PI/24
      part(3+2*Math.cos(t),-28+2*Math.sin(t),.27,.07,Y+.009,.01,white,false,PI/2-t)
    }
    part(28.5,-28,4.8,22,Y,.75,oak)
    for(let j=0;j<5;j++)steps.push(part(24.45+j*.37,-28,.37,3,Y,.15*(j+1),oak))
    for(let j=0;j<48;j++)part(30,-39+j*.46,.32,.47,Y+.75,7.2,j%2?'#652f38':'#8d4140',true)
    for(const x of [-16,-9,-2,5,12,19,26]){
      part(x,-28,.28,26,Y+9,.64,oak)
      for(const z of [-37,-31,-25,-19])lamps.push([x,Y+8.6,z,3])
    }
  }
  for(const [x,z,w,d] of gym?[[-39,-36,12,8]]:[[-60,-30,9,13],[-60,28,10,8],[4,28,8,8]]){
    part(x,z,w,d,height,1.78,'#c8c3b4',true)
    part(x,z,w+.34,d+.34,height+1.78,.18,'#afa99c')
    for(let j=0;j<6;j++)part(x,z+d/2+.025,w*.65,.055,height+.38+j*.17,.085,iron)
  }
  let door,portal
  const entryId=id+'-court'
  for(let i=0;i<r.length;i++){
    const [x,z]=r[i],[u,v]=r[(i+1)%r.length],len=Math.hypot(u-x,v-z)
    if(len<.01)continue
    const t=-Math.atan2(v-z,u-x),C=Math.cos(t),S=Math.sin(t)
    const point=(b,d=0)=>[x+C*b+S*d,z-S*b+C*d]
    const strip=(l,b,y,h,w,color,hit=false,d=0)=>part(...point((l+b)/2,d),b-l,w,y,h,color,hit,t)
    const main=gym?len>26&&Math.abs((z+v)/2+15)<1&&x+u<-50:
      len>16&&Math.abs(u-x)<2&&Math.abs((x+u)/2+43)<1.25
    strip(0,len,-3,3,.26,'#87837a')
    strip(0,len,height,.68,.24,plaster,true)
    strip(0,len,height+.68,.08,.33,iron)
    const bays=(start,end,y,h,f)=>{
      const size=end-start
      if(size<2.2){strip(start,end,y,h,.24,plaster,true);return}
      const low=h>6?5.3:.88,high=h>6?8.1:3.02
      strip(start,end,y,low,.25,'#d5cebc',true)
      strip(start,end,y+high,h-high,.25,plaster,true)
      strip(start,end,y+low-.08,.08,.42,white)
      strip(start,end,y+h-.22,.22,.42,'#c7c0b2')
      strip(start,end,y+low,high-low,.052,'glass',true)
      const n=Math.max(1,Math.round(size/1.47))
      for(let j=0;j<=n;j++){
        const k=start+j*size/n,w=j%4===0?.17:.055
        strip(k-w/2,k+w/2,y+low,high-low,.15,j%4===0?white:iron)
      }
      strip(start,end,y+high-.53,.05,.115,iron)
      f.glazingLines.push([point(start),point(end)])
    }
    for(let k=0;k<count;k++){
      const h=gym&&k===3?9.8:H
      if(!main||k){bays(0,len,k*H,h,plans[k]);continue}
      if(door)return
      const b=(gym?(-25-x)/C:(z-2.25)/S)
      if(b<3.5||len-b<3.5)return
      const [px,pz]=point(b),[X,Z]=world(px,pz)
      const sign=gym?Math.sign(C):Math.sign(S)
      door={id:entryId,x:X,z:Z,normal:a+t+(sign===1?0:PI),primary:true,length:2.8}
      portal={px,pz,C,S,sign,t,point:(l,d)=>point(b+l,d*sign)}
      mark(0,px,pz,2.8*C,-2.8*S,entryId)
      plans[0].features.push({id:entryId,kind:'exit',publicEntry:true,outdoors:true,name:'中庭',x:px,z:pz,to:[]})
      bays(0,b-1.4,0,h,plans[0]);bays(b+1.4,len,0,h,plans[0])
      strip(b-1.4,b+1.4,2.56,h-2.56,.26,plaster,true)
      strip(b-4,b+4,3.1,.29,3.2,'#bfb6a4',false,1.56*sign)
      for(const dir of [-1,1]){
        const m=b+dir*1.48
        strip(m-.08,m+.08,0,2.56,.22,iron,true)
        const j=b+dir*3.55
        strip(j-.14,j+.14,-.4,3.5,.28,plaster,true,2.7*sign)
      }
    }
  }
  if(!door)return
  const {C,S,sign,t,px,pz,point}=portal
  function relative(x,z){return [(x-px)*C-(z-pz)*S,sign*((x-px)*S+(z-pz)*C)]}
  for(const f of plans){
    const k=+f.id-1
    const feature=f.features.find(v=>v.kind==='stairs')
    if(feature)Object.assign(feature,{x:L0+1.25,z:k===3?Z0+8.4:Z0-.4,connectionId:id+'-core',
      to:[k-1,k+1].filter(j=>j>=0&&j<count).map(j=>String(j+1))})
    for(const v of f.features)v.to??=[]
    f.rooms.push({id:id+'-outline-'+k,name:gym?'体育棟':'校舎',kind:'hall',
      x:Math.min(...r.map(v=>v[0])),z:Math.min(...r.map(v=>v[1])),w:92,d:92,
      visitRings:k?[r,[[L0,Z0],[L0+2.5,Z0],[L0+2.5,Z0+8],[L0,Z0+8]]]:[r],estimated:true,trainingEligible:false})
  }
  // Horizontal trapezoids follow every setback. Carve out the same well on
  // all three elevated plates. Break strips at each vertex and landing.
  const cuts=[...new Set([...r.map(v=>v[1]),Z0,Z0+8])].sort((a,b)=>a-b)
  const plates=[]
  for(let i=1;i<cuts.length;i++){
    const l=cuts[i-1],b=cuts[i],mid=(l+b)/2
    const spans=[]
    r.forEach(([x,z],j)=>{
      const [u,v]=r[(j+1)%r.length]
      if((z>mid)!==(v>mid))spans.push(q=>x+(q-z)*(u-x)/(v-z))
    })
    spans.sort((p,q)=>p(mid)-q(mid))
    for(let j=0;j<spans.length;j+=2){
      const L=spans[j],R=spans[j+1]
      if(!R)return
      for(let k=0;k<=count;k++){
        const ranges=k>0&&k<count&&mid>Z0&&mid<Z0+8&&L(mid)<L0&&R(mid)>L0+2.5?
          [[L,()=>L0],[()=>L0+2.5,R]]:[[L,R]]
        for(const [left,right] of ranges)plates.push({k,l,b,left,right})
      }
    }
  }
  const art={id,name,plans,door,entryId,streetEdges:edges,approach:7,pitch:-.14,
    wall(){},splitContact(){return true},tickEntry(){active?.tick()},
    components:[{id:id+'-glazing',glass:true,lightSource:false},...lamps.map(([x,y,z,k],n)=>({
      id:id+'-lamp-'+n,lightSource:true,glass:false,light:{kind:'lamp',position:[x,y,z],
        floorId:String(k+1),color:'#fff1cf',control:'always',groupId:id}}))],
    blockedAt(X,Z){
      if(!active)return false
      const {feet,leaves}=active
      const [x,z]=local(X,Z),y=feet(),[u,v]=relative(x,z)
      if(y<2.55&&Math.abs(v-.24)<.065&&leaves.some(q=>Math.abs(u-q.u)<.7))return true
      return hits.some(p=>{
        if(y>=p.y+p.h-.025||y+1.76<=p.y)return false
        const dx=x-p.x,dz=z-p.z,C=Math.cos(p.t),S=Math.sin(p.t)
        return Math.abs(C*dx-S*dz)<p.w/2&&Math.abs(S*dx+C*dz)<p.d/2
      })
    },
    walkAt(X,Z){
      if(!active)return
      const {base,feet,grade}=active
      const [x,z]=local(X,Z),[u,v]=relative(x,z),y=feet()
      if(Math.abs(u)<2.85&&v>=0&&v<=5)return grade(u,v)
      if(!inside(r,x,z))return
      if(stair(x,z)){
        const dy=step(z)
        return base+dy+H*Math.max(0,Math.min(2,Math.round((y-dy)/H)))
      }
      if(gym&&y>11&&Math.abs(z+28)<1.5&&x>=24.265&&x<26.1)return base+3*H+.15*Math.min(5,1+Math.floor((x-24.265)/.37))
      if(gym&&y>11&&x>=26.1&&x<=30.9&&Math.abs(z+28)<11)return base+3*H+.75
      if(y<height-.5)return base+H*level(y)
    },
    mapAt(X,Z,h){
      if(!active)return
      const {base,ground}=active
      const [x,z]=local(X,Z),y=ground(door.x,door.z)+h-base
      if(y<-.65||y>=height||!inside(r,x,z))return
      const f=plans[level(y)],room=f.rooms.find(q=>x>=q.x&&x<=q.x+q.w&&z>=q.z&&z<=q.z+q.d)
      return {name,building:id,plans,id:f.id,x,z,room:stair(x,z)?'中央階段':room?.name||name,
        planAngle:-a,outline:true,obstacles:f.obstacles}
    },
    interior(host,kit){
      const {offset,store,solid,T,parent,tri,box}=kit
      const origin=offset,ground=kit.ground,base=ground(door.x,door.z)+.055
      const leaves=[]
      datums.set(parent,base)
      const feet=()=>origin&&G.player?.pos?G.player.pos.y-origin.y-base:0
      const pos=()=>{const p=G.player?.pos;return origin&&p?local(p.x-origin.x,p.z-origin.z):null}
      let retry
      function tick(){
        const p=pos()
        if(!p)return
        retry?.()
        const [u,v]=relative(...p),near=feet()>-1.9&&feet()<2.62
        const open=near&&Math.abs(u)<3.2&&Math.abs(v)<3.8
        for(const q of leaves){
          const next=Math.min(1,Math.max(0,q.slide+(open?1:-1)*Math.min(.08,G.time?.dt||.016)*2.7))
          const m=q.dir*(.7+1.44*next)
          if(near&&Math.abs(v-.24)<.52&&Math.abs(u-(q.u+m)/2)<1.16+Math.abs(m-q.u)/2)continue
          q.slide=next;q.move(m)
        }
      }
      function grade(u,v){
        const [X,Z]=world(...point(u,v))
        return base+(ground(X,Z)+.04-base)*Math.min(1,Math.max(0,v/5))
      }
      const candidate={base,ground,feet,grade,leaves,tick}
      const place=(x,y,z)=>{const [X,Z]=world(x,z);return [X,base+y,Z]}
      function contact(p,kind='smooth',extra={}){
        if(!store||!origin)return
        const [X,Z]=world(p.x,p.z),Y=origin.y+base+p.y
        return store.add(solid(origin.x+X,origin.z+Z,p.w/2,p.d/2,a+p.t,Y,Y+p.h,kind,{noGrip:true,...extra}))
      }
      for(const p of hits)contact(p)
      if(gym)contact({x:28.5,z:-28,w:4.8,d:22,y:3*H,h:.75,t:0},'floor')
      for(const p of steps)contact(p,'floor',{stair:true})
      // Fit disjoint rectangles inside the real ground plate. Intersect
      // both ends of each linear span so neither a bend nor the open court
      // can be bridged. Reserve ten frames for school, five for sports.
      const rows=new Map(),masks=[]
      for(const {k,l,b,left,right} of plates){
        if(k)continue
        const n=Math.ceil((b-l)/1.5)
        for(let j=0;j<n;j++){
          const lo=l+(b-l)*j/n,hi=l+(b-l)*(j+1)/n
          if(!rows.has(lo))rows.set(lo,{lo,hi,runs:[]})
          const u=Math.max(left(lo),left(hi)),v=Math.min(right(lo),right(hi))
          if(v>u)rows.get(lo).runs.push([u,v])
        }
      }
      const bands=[...rows.values()]
      for(let m=0;m<(gym?10:20);m++){
        let best,area=0
        function extend(i,j,x,X){
          const z=bands[i].lo,Z=bands[j].hi,size=(X-x)*(Z-z)
          if(size>area){best={i,j,x,X,z,Z};area=size}
          const next=bands[j+1]
          if(!next||next.lo>Z+1e-7)return
          for(const [u,v] of next.runs){
            const l=Math.max(x,u),r=Math.min(X,v)
            if(r-l>.02)extend(i,j+1,l,r)
          }
        }
        bands.forEach(({runs},i)=>{for(const [x,X] of runs)extend(i,i,x,X)})
        if(!best)break
        const {i,j,x,X,z,Z}=best
        masks.push([x,X,-Z,-z])
        for(let q=i;q<=j;q++)bands[q].runs=bands[q].runs.flatMap(([u,v])=>
          v<=x||u>=X?[[u,v]]:[[u,x],[X,v]].filter(([l,r])=>r-l>.02))
      }
      // Fine joints in the teaching rooms and timber court.
      if(!gym)for(let k=0;k<4;k++)for(let j=0;j<19;j++)
        box(...place(-69.1+.52*j,k*H+.002,-10.8),.011,.004,59.6,a,k?'#b8946f':'#b7ad9d')
      if(gym)for(let j=0;j<72;j++)
        box(...place(3,3*H+.002,-40+j*.33),41,.004,.012,a,'#c8955b')
      for(const {k,l,b,left,right} of plates){
        const y=k===count?height:k*H
        const A=place(left(l),y,l),B=place(left(b),y,b),D=place(right(l),y,l),E=place(right(b),y,b)
        const tint=k===count?'#8c9899':gym?'#dfb57b':k===0?'#d2c9b5':'#dcb989'
        tri(A,B,E,tint);tri(A,E,D,tint)
        const under=([x,Y,z])=>[x,Y-.2,z]
        tri(under(A),under(E),under(B),white);tri(under(A),under(D),under(E),white)
        const n=Math.max(1,Math.ceil(Math.max(Math.abs(left(l)-left(b)),Math.abs(right(l)-right(b)))/.46))
        for(let j=0;j<n;j++){
          const z=l+(j+.5)*(b-l)/n,u=left(z),v=right(z),d=(b-l)/n
          if(v-u<.025)continue
          if(k<count)contact({x:(u+v)/2,z,w:v-u,d,y:y-.2,h:.2,t:0},'floor')
        }
      }
      for(let k=1;k<4;k++)for(const x of [L0,L0+2.5])
        box(...place(x,k*H-.1,Z0+4),.04,.2,8,a,plaster)
      const releases=[]
      const cube=new T.BoxGeometry()
      const glazing=new T.MeshStandardMaterial({color:0x98c3cf,roughness:.18,transparent:true,opacity:.26,depthWrite:false})
      const light=new T.MeshBasicMaterial({color:0xfff3d2})
      function batch(rows,mat){
        const m=new T.InstancedMesh(cube,mat,rows.length)
        rows.forEach(({x,z,w,d,y,h,t},i)=>{
          const M=new T.Matrix4().makeRotationY(a+t)
          M.scale(new T.Vector3(w,h,d));M.setPosition(...place(x,y+h/2,z));m.setMatrixAt(i,M)
        })
        m.userData.glass=mat===glazing;m.userData.lightSource=mat===light
        parent.add(m);return m
      }
      const panes=batch(glass,glazing)
      const lights=batch(lamps.map(([x,y,z])=>({x,z,y,t:0,w:1.55,d:.34,h:.06})),light)
      const metal=new T.MeshStandardMaterial({color:0x485a60})
      const pending=new Set([-1,1])
      retry=()=>{for(const dir of pending){
        const p=pos(),[u,v]=p?relative(...p):[99,99]
        const safe=m=>Math.abs(v-.24)>.54||Math.abs(u-m)>1.18||feet()>2.65||feet()<-1.9
        const choices=[1,0,.5]
        const slide=choices.find(f=>safe(dir*(.7+1.44*f)))
        if(slide==null)continue
        const start=dir*(.7+slide*1.44)
        pending.delete(dir)
        const group=new T.Group()
        group.rotation.y=a+t
        const panel=(x,y,w,h,d,mat)=>{
          const m=new T.Mesh(cube,mat)
          m.position.set(x,y,0);m.scale.set(w,h,d);m.userData.glass=mat===glazing;group.add(m)
        }
        panel(0,1.27,1.32,2.44,.04,glazing)
        for(const j of [-.675,.675])panel(j,1.27,.05,2.54,.09,metal)
        for(const j of [.055,1.03,2.485])panel(0,j,1.3,.11,.09,metal)
        const [x,z]=point(start,.24)
        const hit=contact({x,z,w:1.4,d:.1,y:0,h:2.54,t},'smooth',{sweepRadius:3.2})
        const q={slide,dir,move(m){
          this.u=m
          const [u,v]=point(m,.24),[X,Y,Z]=place(u,0,v)
          group.position.set(X,Y,Z)
          if(hit){hit.x=origin.x+X;hit.z=origin.z+Z}
        }}
        q.move(start);parent.add(group);leaves.push(q)
      }
      if(!pending.size)retry=null
      }
      // Detached rebuilds never redirect the live slider, grade or seat callbacks.
      function accept(){
        parent.removeEventListener('added',accept)
        for(let i=0;i<masks.length;i+=2){
          const [l,r,b,h]=masks[i],x=(l+r)/2,z=-(b+h)/2
          const pair=masks.slice(i,i+2).map(([u,v,p,q])=>[u-x,v-x,p+z,q+z])
          releases.push(bindVisitSlab(ground,parent,[...world(x,z),c,s],pair))
        }
        retry()
        for(const [x,z,y,turn] of chairs){
          const M=new T.Matrix4().makeRotationY(a+turn)
          M.scale(new T.Vector3(.54/2.78,.44/.52,1));M.setPosition(...place(x,y,z))
          if(origin)addBench(parent,M,origin,{get inside(){
            const p=pos()
            return active===candidate&&!!p&&Math.abs(feet()-y)<.6&&Math.abs(p[0]-x)<1.4&&Math.abs(p[1]-z)<1.55
          }})
        }
        active=candidate
      }
      parent.addEventListener('removed',function dispose(){
        parent.removeEventListener('removed',dispose)
        parent.removeEventListener('added',accept)
        datums.delete(parent)
        if(active===candidate)active=null
        retry=null
        for(const release of releases.splice(0))release?.()
        panes.dispose?.();lights.dispose?.();cube.dispose();metal.dispose();glazing.dispose();light.dispose()
      })
      const pavement=(u,v)=>{
        const [X,Z]=world(...point(u,v))
        return [X,grade(u,v),Z]
      }
      for(let i=-5;i<5;i++)for(let j=0;j<10;j++){
        const u=i*.57,v=j*.5
        const A=pavement(u,v),B=pavement(u+.57,v),D=pavement(u,v+.5),E=pavement(u+.57,v+.5)
        const tone=Math.abs(u+.28)<.6?'#c7ad6b':(i+j)%2?'#c1bdb2':'#cecabe'
        if(sign>0){tri(A,D,E,tone);tri(A,E,B,tone)}else{tri(A,E,D,tone);tri(A,B,E,tone)}
      }
      contact({x:point(0,2.5)[0],z:point(0,2.5)[1],y:-.23,w:5.7,d:5,h:.23,t},'floor',{
        sampleTop:(X,Z)=>origin.y+grade(...relative(...local(X-origin.x,Z-origin.z)))})
      if(!gym){
        // Paved drive from the inside of the south gate to the two aprons.
        const path=[[66,52],[64.9,32.7],[62.9,10.7],[58.5,6.3],[52.7,6.1],
          [23.3,5.2],[4.7,-5.3],[-9.1,-5.9],[-24,-4]]
        const [O,P]=world(0,0)
        const ribbon=(A,B)=>{
          const dx=B[0]-A[0],dz=B[1]-A[1],len=Math.hypot(dx,dz),n=Math.ceil(len/1.08)
          function sample(i,w){
            const X=O+A[0]+dx*i/n-w*dz/len,Z=P+A[1]+dz*i/n+w*dx/len
            return [X,ground(X,Z)+.032,Z]
          }
          for(let j=0;j<n;j++)for(const w of [-1.8,-.9,0,.9]){
            const U=sample(j,w),V=sample(j,w+.898),W=sample(j+1,w+.898),Q=sample(j+1,w)
            const shade=(w<-.91||w>.89)?'#aca79b':j%2?'#ccc7ba':'#d3cfc3'
            tri(U,V,W,shade);tri(U,W,Q,shade)
          }
        }
        path.slice(1).forEach((p,i)=>ribbon(path[i],p))
      }
      // Each final path ends on its own apron grid, including the outer
      // terrain samples. Follow the actual portal even if its rim moves.
      {
        const [O,P]=world(0,0),ax=O-24,az=P-(gym?5.55:4)
        const [bx,bz]=world(...point(0,5))
        const dx=bx-ax,dz=bz-az,len=Math.hypot(dx,dz)
        const n=Math.max(1,Math.ceil(len/1.08))
        const join=(i,j)=>{
          const t=i/n,w=j*.57
          const [u,v]=world(...point(sign*w,5))
          const X=(ax-w*dz/len)*(1-t)+u*t,Z=(az+w*dx/len)*(1-t)+v*t
          return [X,ground(X,Z)+.032+.008*t,Z]
        }
        for(let i=0;i<n;i++)for(let j=-3;j<3;j++){
          const U=join(i,j),V=join(i,j+1),W=join(i+1,j+1),Q=join(i+1,j)
          const shade=j===-3||j===2?'#aca79b':i%2?'#ccc7ba':'#d3cfc3'
          tri(U,V,W,shade);tri(U,W,Q,shade)
        }
      }
      if(!gym){
        const tree=(x,z,size)=>{
          const [X,Z]=world(x,z),Y=ground(X,Z)
          const treePart=(dx,dz,y,w,h,d,tint,turn=0)=>box(X+dx,Y+y+h/2,Z+dz,w,h,d,turn,tint)
          treePart(0,0,-.24,.38,4.8,.42,'#635443')
          contact({x,z,w:.46,d:.46,y:Y-base,h:4,t:0})
          for(let i=0;i<12;i++){
            const t=i*2.4,R=size*(i%4)/5
            const U=X+R*Math.cos(t),V=Z+R*Math.sin(t),h=Y+4+(i%3)*.88
            const leaf=j=>[U+size*.58*Math.cos(t+j*PI/3),h+.16*Math.sin(j*3),V+size*.55*Math.sin(t+j*PI/3)]
            for(let j=0;j<6;j++){
              tri(leaf(j),[U,h+1.68,V],leaf(j+1),['#637947','#799151','#587442','#899b5d'][(i+j)%4])
              tri(leaf(j),leaf(j+1),[U,h-1.2,V],j%2?'#47643b':'#597240')
            }
          }
        }
        for(const [x,z] of [[-33,8],[-21,10],[-8,6],[11,9],[35,-5],[46,2],[58,19],[59,34],[60,46]])tree(x,z,3.8)
        for(const [x,z] of [[-33,8],[-21,10]]){
          const [X,Z]=world(x,z),Y=ground(X,Z)
          for(let n=0;n<20;n++){
            const t=n*PI/10,U=X+2.3*Math.cos(t),V=Z+2.3*Math.sin(t)
            box(U,Y+.17,V,.74,.36,.24,PI/2-t,'#948575')
            box(U,Y+.38,V,.75,.07,.3,PI/2-t,'#d5c6ac')
            box(X+1.87*Math.cos(t),Y+.29,Z+1.87*Math.sin(t),.6,.56,.58,PI/2-t,'#628044')
            box(X+1.88*Math.cos(t),Y+.6,Z+1.88*Math.sin(t),.32,.09,.29,t,n%3?'#d9a543':'#b96358')
            const [u,v]=local(U,V)
            contact({x:u,z:v,w:.74,d:.5,y:Y-base,h:.43,t:PI/2-t-a})
          }
        }
        // Stone-banded brick gate at the drive. Keep the full central lane open.
        for(const x of [65,72.6]){
          const z=48,[X,Z]=world(x,z),Y=ground(X,Z)
          for(let n=0;n<13;n++){
            const w=n<4?1.19:n===12?1.26:.99
            box(X,Y+.12+n*.24,Z,w,.24,w,a,n<4?'#817f77':n%3?'#b38668':'#d4c9b7')
          }
          contact({x,z,w:1.19,d:1.19,y:Y-base,h:3.12,t:0})
          for(let n=0;n<15;n++)box(...place(x,Y-base+1.14,z-1-n*.18),.052,2.28,.055,a,iron)
          for(const h of [.26,2.12])box(...place(x,Y-base+h,z-2.23),.08,.09,2.75,a,iron)
        }
      }
      parent.addEventListener('added',accept)
      if(parent.parent)accept()
    },
    drawElevation(host,{i,box,signs,parent}){
      if(i!==0)return true
      const y=datums.get(parent)??active?.base??host.base+.055
      if(!host.doors.some(q=>q.id===entryId))host.doors.push({...door,y})
      for(const p of boxes){
        const [X,Z]=world(p.x,p.z)
        box(X,y+p.y+p.h/2,Z,p.w,p.h,p.d,a+p.t,p.color)
      }
      const [X,Z]=world(...point(0,3.2))
      signs.push({name,engraved:true,theme:{tint:iron},plaque:y+3.25,projection:.03,letterHeight:.22,
        front:{a:X,c:Z,nx:Math.sin(door.normal),nz:Math.cos(door.normal),l:7.5}})
      return true
    },
    roof(host,cap,kit){
      const top=(datums.get(kit?.parent)??active?.base??host.base+.055)+height
      return {clipped:true,height:()=>top,contactBounds:{underside:top-.2,top}}
    }
  }
  return {name,anchor:door,campusArt:art,shape:'flat',levels:4,height,unknown:false,colour:plaster,pitched:false}
}
