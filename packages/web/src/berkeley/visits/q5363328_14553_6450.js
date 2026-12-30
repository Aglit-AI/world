// Q5363328 • 秋葉原ラジオ会館 • OFM 20261220_080001_pt way 47127856
// https://akihabara-radiokaikan.co.jp/floor-guide/?f=1 (north down)
// https://wc.m47.jp/data-11838.html 2F, https://suberidome2.blog.fc2.com/blog-entry-940.html
// Open hours, event setup. Fit to directory, not a survey. Furniture, section,
// pace, portal travel and fixture dimensions estimated. Separate B1 not implied.
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'
import {installLifts} from '../libraryLifts.js'
import {G} from '../../core.js'
import {addBench} from '../../worlds/earth/benches.js'
const id='q5363328',name='秋葉原ラジオ会館 · Radio Kaikan'
export function apply(data,frame,key,i,j){
  if(i!==14553||j!==6450)return
  const marks=[[749,2924],[700,2923],[699,3024],[748,3025]].map(([x,z])=>
    [(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  let host
  for(const cell of data.cells.values())for(const h of cell.houses){
    const r=h.rim[0]
    if(r.length!==4)continue
    const ix=marks.map(([x,z])=>r.findIndex(([u,v])=>Math.hypot(u-x,v-z)<.26))
    if(ix.includes(-1))continue
    if(host||h.rim.length!==1||h.part||h.profile||h.lift||h.authored||h.campusArt||h.model||h.protected||h.edited||h.tiered)return
    const [a,b]=ix
    if(Math.abs(a-b)===2)return
    host=[h,r[a],r[b],(a+1)%4===b?a:b]
  }
  if(!host)return
  const [h,A,B,e]=host
  const W=Math.hypot(B[0]-A[0],B[1]-A[1])
  if(W<23||W>24.6)return
  const art=visit(A,B,e,W)
  Object.assign(h,handmade,{name,anchor:art.door,campusArt:art,levels:10,height:37,
    pitched:false,shape:'flat',unknown:false,colour:'#dadbd8'})
}
function visit([X,Z],[U,V],edge,W){
  // x north, z east. Both lift normals are +z. The street opening faces +x.
  const s=(X-U)/W,c=(Z-V)/W,yaw=Math.atan2(s,c)
  const world=(x,z)=>[X+c*x+s*z,Z-s*x+c*z]
  const local=(u,v)=>[c*(u-X)-s*(v-Z),s*(u-X)+c*(v-Z)]
  const [dx,dz]=world(0,-12)
  const door={id:id+'-north',x:dx,z:dz,length:2.6,width:2.6,normal:yaw+Math.PI/2,primary:true}
  const title=['The AkiBa','トモカ・アストップ','K-BOOKS','あみあみ','海洋堂・宇宙船','イエローサブマリン','アゾン・DOLK','ボークス','カードラボ','イベントスペース']
  const plans=title.map((v,i)=>({building:id,id:String(i+1),floorLabel:i+1+'F',y:i*3.68,
    revision:1,partial:true,estimated:true,trainingEligible:false,rooms:[],features:[],doors:[],
    source:'https://akihabara-radiokaikan.co.jp/floor-guide/?f='+(i+1),
    windows:[],footprints:[],furniture:[],glazingLines:[]}))
  const boxes=[],glass=[],lit=[],hits=[],obstacles=[],chairs=[]
  const snow='#eeeae1',steel='#929ca2',ink='#262934',gold='#ffce13',red='#bd2735'
  const add=(...q)=>boxes.push(q)
  function block(p,x,y,z,w,h,d,color,kind='smooth'){
    if(color)add(x,y+h/2,z,w,h,d,color)
    const row=[x,y,z,w,h,d]
    hits.push([...row,kind])
    if(kind==='roof')return
    obstacles.push(row)
    if(p)p.furniture.push([x,z,w,d])
  }
  const cars=[-11,-15.3],lz=-20.2,levels=plans.map(p=>p.id)
  const labels=Object.fromEntries(plans.map((p,i)=>[p.id,p.floorLabel+' · '+title[i]]))
  // The B1 sheet shows BOTH cars at the same west lobby as 1F.
  // Keep 1F first (initial car position) and the original ten indices.
  const basement=-3.68,lion='銀座ライオン · Ginza Lion'
  levels.push('B1')
  labels.B1='B1 · 銀座ライオン'
  const banks=cars.map((x,i)=>({id:id+'-ev'+i,xs:[x],z:lz,dir:1,name:'EV '+(i+1),levels,labels}))
  const sliders=[]
  function sliding(x,z,y,w,sign,height){
    const row=[x,y,z,.066,height,w]
    sliders.push({x,y,z,w,sign,height,row})
  }
  sliding(0,-12,0,1.3,-1,2.78);sliding(0,-12,0,1.3,1,2.78)
  sliding(-43.89,-15.4,3.68,1.18,-1,2.22)
  function room(p,label,a,b,l,r,kind='room'){
    p.rooms.push({id:p.id+'-'+p.rooms.length,name:label,x:a,z:l,w:b-a,d:r-l,kind})
  }
  // Open shop islands. Bounds are simplified from the individual sheets.
  const zones=[
    [['The AkiBa',-9,0,-9.7,0],['カードラボ',-9,0,-19.6,-14],['FamilyMart',-36,-12,-6.3,0],['OWNDAYS',-27,-19,-22,-15],['ホビーステーション',-39,-27,-22,-15]],
    [['ホビーステーション',-10,0,-18,0],['トモカ',-39,-10,-6,0],['買賊王',-19,-17,-20,-15],['ハビコロ玩具',-27,-19,-22,-15],['アストップ',-39,-27,-22,-15]],
    [['K-BOOKS MEN’S',-37,0,-3,0],['K-BOOKS 本館',-39,-17,-22,-15]],
    [['あみあみ',-39,-17,-22,-15]],
    [['らしんばん',-10,0,-7,0],['海洋堂',-9,0,-17,-7],['magi',-21,-11,-6,0],['若松通商',-26,-21,-6,0],['ドーリーテリア',-32,-26,-6,0],['らしんばん',-39,-32,-6,0],['宇宙船',-27,-17,-22,-15],['アキバのエックス',-39,-27,-22,-15]],
    [['ホビー',-10,0,-18,0],['ゲーム',-39,-17,-22,-15]],
    [['アゾン',-10,0,-17,0],['ジャングル',-30,-11,-6,0],['DOLK',-39,-30,-6,0],['トレカパーク',-39,-17,-22,-15]],
    [['ドールポイント',-11,0,-17,0],['ホビースクエア',-39,-17,-22,-15]],
    [['カードラボ',-11,0,-17,0],['BIG MAGIC',-32,-17,-22,-15],['フルコンプ',-39,-32,-20,-5]],
    [['イベントスペース',-38,-17,-22,-15]]
  ]
  const lane=n=>n%2?-10:-11.8
  for(const [n,p] of plans.entries()){
    const y=p.y
    const cut=cars.map(x=>[x-1.5,x+1.5,lz-2.55,lz])
    cut.push([-43.5,-40.5,-3.6,-1.05])
    if(n)cut.push([-29,-19,lane(n-1)-.9,lane(n-1)+.9])
    const grid=[...new Set([-48,0,...cut.flatMap(([a,b])=>[a,b])])].sort((a,b)=>a-b)
    function slab(a,b,l,r){
      if(r>l)block(null,(a+b)/2,y-.17,(l+r)/2,b-a,.17,r-l,n%2?'#e3e1d8':'#dad8cf','roof')
    }
    for(let j=1;j<grid.length;j++){
      const a=grid[j-1],b=grid[j],gap=cut.find(([m,k])=>m<=a&&k>=b)
      if(!gap)slab(a,b,-W+.56,-.14)
      else{slab(a,b,-W+.56,gap[2]);slab(a,b,gap[3],-.14)}
    }
    for(const b of banks){
      const x=b.xs[0]
      p.features.push({kind:'lift',id:b.id,connectionId:b.id,x,z:lz,liftDir:1,shaftClear:true,
        name:b.name,to:levels.filter(v=>v!==p.id)})
      p.doors.push([x,lz,1.56,0])
      room(p,b.name,x-1.5,x+1.5,lz-2.55,lz,'lift')
    }
    if(n<9){
      const z=lane(n),dir=n%2?1:-1,start=dir===1?-29:-19
      const conn=id+'-es'+n
      for(const [j,x] of [[n,start-dir*.8],[n+1,start+10.8*dir]])
        plans[j].features.push({id:conn+'-'+j,kind:'stairs',connectionId:conn,
          x,z,name:'エスカレーター '+(j===n?n+2:n+1)+'F',to:[String(j===n?n+2:n+1)]})
      for(let j=0;j<23;j++){
        const x=start+dir*(j+.5)*10/23,h=y+.16*(j+1)
        block(null,x,h-.2,z,10/23,.2,1.76,steel,'roof')
        add(x-dir*.19,h+.002,z,.04,.004,1.66,gold)
      }
      // Guard the underflight entry at the far end and the upper void.
      block(null,start+dir*9.93,y,z,.14,3.46,1.76,steel)
      block(null,start,y+3.68,z,.09,1.08,1.76,steel)
    }
    for(const z of [-12.7,-10.9,-9.1]){
      block(null,-24,y,z,10,3.68,.08,null)
      glass.push([-24,y+1.84,z,10,3.68,.08])
      
    }
    if(!n||n===plans.length-1){
      // Close only the lane opposite the terminal flight. At 10F the
      // incoming cut, upper landing and descending path all use lane(8).
      const flight=n===0?0:n-1
      const z=lane(flight+1)
      block(p,-24,y,z,10,1.07,1.69,steel)
    }
    if(n===9){
      block(p,-4.48,y,-11,8.92,3.5,21,snow)
      block(p,-25,y,-3.1,29.4,3.5,6,snow)
    }
    for(const [label,a,b,l,r] of zones[n]){
      room(p,label,a,b,l,r)
      if(n===9||n===8&&a===-11)continue
      const x=(a+b)/2,z=(l+r)/2,w=Math.min(4.5,(b-a)*.56)
      if(n===0&&label==='カードラボ'){
        // Station entrance right-hand side. Not the 9F play floor.
        // https://www.c-labo.jp/shop/kaitoricenter/ and /access/
        // Owner's 1F sheet and IMG_0296-2: two open fronts, red posted
        // returns, cabinet run, freestanding packs. Fit and stock inferred.
        const shop=p.rooms[p.rooms.length-1]
        shop.name='カードラボ 買取センター'
        shop.labelAt=[-6.81,-17.43]
        shop.estimated=true
        const ruby='#b52324',trim='#f3ead9',wine='#77191c'
        const gateX=-3.44,gateZ=-17.43
        function pier(u,v,W,D,color){
          block(null,u,0,v,W,3.51,D,color)
          p.footprints.push({kind:'partition',points:[[u-W/2,v-D/2],[u+W/2,v-D/2],
            [u+W/2,v+D/2],[u-W/2,v+D/2]]})
        }
        // Clear spans [-5,-1.88] and [-18.78,-16.08]. Slim reveals
        // finish on the solid side of each opening. No third exterior door.
        pier(-1.06,r,1.64,.16,ruby)
        pier(-6.92,r,3.84,.16,ruby)
        pier(a+.08,-15,.16,2.16,ruby)
        pier(a+.08,-19.15,.16,.74,ruby)
        pier(-4.62,l,8.76,.16,trim)
        block(null,gateX,2.48,r,3.12,1.03,.16,ruby)
        block(null,a+.08,2.48,gateZ,.16,1.03,2.70,ruby)
        p.doors.push([gateX,r,3.12,0],[a+.08,gateZ,0,2.7])
        for(const k of [-1,1]){
          add(gateX+k*1.60,1.24,r+.092,.08,2.48,.024,trim)
          add(a-.012,1.24,gateZ+k*1.39,.024,2.48,.08,trim)
        }
        for(const u of [-7.94,-7.17,-6.4,-5.63,-1.3]){
          add(u,1.48,r+.092,.69,2.54,.024,wine)
          for(let j=0;j<5;j++){
            const h=.67+j*.452
            add(u,h,r+.111,.56,.399,.014,trim)
            add(u,h+.142,r+.12,.52,.071,.008,ruby)
            for(let m=0;m<4;m++)add(u,h+.044-m*.061,r+.121,.46,.018,.01,m%2?steel:ink)
          }
        }
        for(let j=0;j<5;j++){
          add(a-.012,.65+j*.45,-15,.024,.399,1.5,trim)
          add(a-.029,.78+j*.45,-15,.012,.08,1.42,wine)
        }
        // Thin timber finish over the existing 1F slab. Flush entries.
        const wood=['#d6af7c','#dcb986','#d8b383','#e2c194']
        for(let j=0;j<26;j++)
          add(-4.54,.0025,-19.41+j*.209,8.58,.005,.207,wood[(j*7)%4])
        for(const u of [-7.66,-5.6,-3.44,-1.24]){
          add(u,3.39,z,.073,.064,4.6,trim)
          for(let j=0;j<5;j++)lit.push([u,3.31,-18.8+j,.18,.09,.18])
        }
        // Cards behind glass on the west wall, with a matching obstacle.
        const palette=['#d66c29','#4473a1','#a59165','#685a93','#578578']
        for(let j=0;j<3;j++){
          const u=-6.72+j*1.48
          block(p,u,0,-19.19,1.45,2.18,.64,null)
          add(u,.16,-19.19,1.45,.32,.64,ruby)
          add(u,1.25,-19.48,1.45,1.86,.058,ink)
          for(let i=0;i<=6;i++){
            const h=.34+i*.3
            add(u,h,-19.19,1.45,.036,.602,steel)
            if(i<6)for(let m=0;m<7;m++){
              const t=u+(m-3)*.195
              add(t,h+.14,-19.16,.177,.239,.027,palette[(m+j+i)%5])
              add(t,h+.059,-19.142,.15,.04,.009,trim)
            }
          }
          for(const k of [-1,1])add(u+.705*k,1.24,-19.19,.04,1.84,.61,steel)
          glass.push([u,1.24,-18.882,1.36,1.76,.02])
          lit.push([u,2.104,-18.928,1.34,.023,.037])
        }
        // Standalone sleeve and pack rack. Viewing points on the customer side.
        block(p,-5.59,0,-15.67,1.12,1.62,.67,null)
        add(-5.59,.81,-15.65,1.12,1.62,.63,ink)
        for(let i=0;i<5;i++)for(let j=0;j<5;j++)
          add(-5.59+(i-2)*.2,.25+j*.28,-15.985,.175,.232,.04,palette[(i+2*j)%5])
        block(p,-1.78,0,-17.93,.85,1.044,2.47,null)
        add(-1.78,.49,-17.93,.82,.98,2.44,wine)
        add(-1.78,1.012,-17.93,.85,.064,2.47,trim)
        block(null,-1.671,1.044,-18.48,.118,.406,.53,null)
        add(-1.66,1.247,-18.48,.095,.406,.53,ink)
        add(-1.718,1.25,-18.48,.023,.32,.45,'#4b7189')
        p.features.push({id:id+'-buyback',kind:'service',name:'買取カウンター',
          x:-3.44,z:-17.43,to:[],estimated:true})
        continue
      }
      if(n===0&&label==='The AkiBa'){
        // Stepped souvenir island, open above. Keep both end aisles.
        // Fitted to the prior shelf width, package placement inferred.
        const colors=['#ffda49','#fff2d8','#b03235','#48322e','#502e64']
        block(p,x,y,z,w,.54,.96,null)
        add(x,.24,z,w-.14,.48,.84,'#963738')
        add(x,.51,z,w,.06,.96,'#f6cf9b')
        for(let i=0;i<12;i++)for(const side of [-1,1]){
          const u=x+(i-5.5)*.37,v=z+side*.232
          const count=3+(i*3+(side===1?1:0))%5
          const color=colors[(i+(side===1?2:0))%5]
          block(null,u,.54,v,.355,count*.11+.003,.445,null)
          for(let j=0;j<count;j++){
            const h=.593+j*.11
            add(u,h,v,.355,.106,.445,color)
            add(u,h+.023,v+side*.224,.352,.014,.005,'#f9df9d')
          }
          add(u,.54+count*.11,v,.078,.006,.443,snow)
        }
        continue
      }
      block(p,x,y,z,w,1.52,.74,ink)
      for(let j=0;j<4;j++){
        add(x,y+.23+j*.395,z,w+.04,.04,.85,snow)
        for(let k=0;k<6;k++)add(x+(k-2.5)*w/6,y+.39+j*.395,z,w*.142,.28,.77,
          [red,'#3c759c','#f4be4e','#ede5db','#578675'][(n+j+k)%5])
      }
      for(const side of [-1,1])glass.push([x,y+.88,z+side*.44,w,1.4,.016])
    }
    if(n===3){
      // https://akihabara-radiokaikan.co.jp/floor-guide/?f=4
      // https://www.locationbox.metro.tokyo.lg.jp/catalog/5804/
      // Continuous 10 m+ sample display. Fitted run and abstract models,
      // no claim about today's merchandise or an exact fixture survey.
      const cx=-24,cz=-6.3,bays=9,pitch=1.2,span=bays*pitch,depth=.78,H=2.22
      p.revision=2
      block(p,cx,y,cz,span,H,depth,null)
      const frame='#e1e3df',base='#45484d',hues=['#df8b42','#3e91b0','#b7394b','#587d66','#735499']
      add(cx,y+.08,cz,span,.16,depth,base)
      add(cx,y+2.13,cz,span,.18,depth,frame)
      for(const side of [-1,1]){
        glass.push([cx,y+1.1,cz+side*.379,span-.046,1.88,.018])
        glass.push([cx+side*(span/2-.012),y+1.1,cz,.018,1.88,.686])
        for(let k=0;k<=bays;k++)
          add(cx-span/2+.021+k*(span-.042)/bays,y+1.1,cz+side*.344,.042,1.88,.05,frame)
      }
      for(let tier=0;tier<3;tier++){
        const h=y+.18+tier*.62
        add(cx,h,cz,span-.05,.04,.732,frame)
        lit.push([cx,h+.569,cz-.233,span-.11,.024,.048])
        for(let k=0;k<bays;k++){
          const x=cx+(k-4)*pitch
          // Two small originals per bay on individual plinths. Alternate
          // a spread-wing glider and a compact two-tone clockwork toy.
          for(const side of [-1,1]){
            const u=x+side*.286,color=hues[(k+tier*2+side+1)%hues.length]
            add(u,h+.049,cz,.358,.058,.31,base)
            add(u,h+.066,cz-.25,.153,.092,.017,snow)
            if((k+tier+(side===1?1:0))%2===0){
              add(u,h+.16,cz,.032,.164,.032,steel)
              add(u,h+.267,cz,.094,.087,.36,color)
              add(u,h+.275,cz,.466,.034,.125,color)
              add(u,h+.35,cz+.125,.035,.083,.081,frame)
            }else{
              add(u,h+.119,cz,.187,.082,.139,steel)
              add(u,h+.244,cz,.22,.168,.164,color)
              add(u,h+.395,cz,.19,.134,.155,frame)
              add(u,h+.408,cz-.087,.138,.039,.018,ink)
            }
          }
        }
      }
      // Approach on the escalator side of the glass, never inside the solid.
      p.features.push({id:id+'-4f-samples',kind:'service',name:'新作展示 · Figure previews',
        x:cx,z:cz-depth/2-1.15,to:[],estimated:true})
    }
    if(n===8)for(const x of [-3,-7.5])for(const z of [-4,-11]){
      block(p,x,y,z,3.4,.76,.86,snow)
      for(const side of [-1,1])for(const off of [-1,0,1]){
        const u=x+off,v=z+side*.96
        block(p,u,y,v,.54,.46,.52,ink)
        add(u,y+.67,v+side*.24,.54,.42,.05,steel)
        chairs.push([u,y,v,side>0?Math.PI:0])
      }
    }
    if(n%2){
      const label=n===1?'多機能トイレ · WC':n===5?'男性用 WC':'トイレ · WC'
      const z=n===1?-15.4:-11
      // Even floors only. The 2F operator sheet identifies the shared
      // accessible WC. Select the clear floor beyond the actual threshold.
      // https://akihabara-radiokaikan.co.jp/wp-ark/wp-content/uploads/2020/12/floorBig2F.jpg
      const rear=-48,entry=-44,center=(rear+entry)/2
      p.revision++
      room(p,label,rear,entry,z-2,z+2,'restroom')
      p.features.push({id:'wc'+n,kind:'restroom',name:label,x:center,z,to:[],
        accessible:n===1,estimated:true})
      p.doors.push([n===1?-43.89:entry,z,0,1.18])
      // Match the jambs as partitions rather than drawing them as furniture.
      const partitionWC=(x,v,w,d)=>{
        block(null,x,y,v,w,3.51,d,snow)
        p.footprints.push({kind:'partition',points:[
          [x-w/2,v-d/2],[x+w/2,v-d/2],[x+w/2,v+d/2],[x-w/2,v+d/2]]})
      }
      for(const side of [-1,1]){
        partitionWC(center,z+side*1.95,entry-rear,.1)
        partitionWC(entry,z+side*1.295,.12,1.41)
      }
      block(null,-44,y+2.28,z,.12,1.23,1.18,steel)
      block(p,-47.25,y,z+.8,.82,.44,.53,snow)
      add(-47.66,y+.69,z+.8,.21,.5,.5,snow)
      add(-47.33,y+.82,z+1.29,1.1,.052,.052,steel)
      block(p,-46.1,y,z-1.5,1,.83,.72,snow)
      add(-46.1,y+.84,z-1.5,.62,.025,.39,steel)
      add(-46.1,y+1.4,z-1.884,.85,.84,.018,'#aec9cb')
      if(n===1)block(p,-47.59,y,z-.74,.58,.79,.58,snow)
    }
    block(null,-47.91,y,-11.6,.18,3.51,22.9,snow)
    // Open the dead rear plugs for the service lift and stock rooms.
    serviceWall(p,-43.45,-18,8.7,.12)
    servicePortal(p,-39.1,-W+.56,-18,-20.55)
    storeRack(p,-47,-20.65)
    room(p,'倉庫',-47.8,-39.1,-W+.56,-18)
    lit.push([-44,y+3.4,-20.5,2,.08,.23])
    room(p,n===9?'10F ホール':p.floorLabel+' · '+title[n],-48,0,-W,0,'hall')
    for(const x of [-6,-15,-34,-42])for(const z of [-6,-14,-18])
      if(!(x===-42&&z===-18)&&!(n===0&&x===-6&&(z===-14||z===-18)))lit.push([x,y+3.46,z,3,.064,.19])
    if(n){
      glass.push([-.12,y+1.68,-W/2,.08,3.08,W-1])
      p.glazingLines.push([0,-W+.5,0,-.5])
      for(let j=0;j<8;j++)add(-.045,y+1.68,-.5-j*(W-1)/7,.12,3.1,.09,steel)
      add(-.07,y+3.45,-W/2,.24,.46,W,snow)
    }
  }
  // Append only after the above-grade flight and terminal-guard pass.
  // https://akihabara-radiokaikan.co.jp/wp-ark/wp-content/uploads/2020/12/floorBigB1F.jpg
  // https://www.ginzalion.jp/shop/brand/lion/shop14.html
  // Public dining excerpt. Estimated room section, open portal and layout.
  // The supplemental service layout below is inferred. No separate street stair.
  const lower={building:id,id:'B1',floorLabel:'B1F',y:basement,revision:1,
    partial:true,estimated:true,trainingEligible:false,rooms:[],features:[],doors:[],
    source:'https://akihabara-radiokaikan.co.jp/floor-guide/?f=B1',
    windows:[],footprints:[],furniture:[],glazingLines:[]}
  plans.push(lower)
  const west=-17.5,back=-20,frontX=-2,east=-1,la=-17.5,lb=-8.8
  const inLion=(x,z)=>x>=back&&x<=frontX&&z>=west&&z<=east
  const inLobby=(x,z)=>x>=la&&x<=lb&&z>=lz&&z<west
  const inLower=(x,z)=>inLion(x,z)||inLobby(x,z)||shaft(x,z)||x<=back&&inside(x,z)
  const below=h=>h<basement/2
  const walnut='#573129',oak='#a56739',wine='#883a33',tile='#d9cebf'
  const b=basement
  for(const bank of banks){
    const x=bank.xs[0]
    lower.features.push({kind:'lift',name:bank.name,id:bank.id,connectionId:bank.id,
      x,z:lz,liftDir:1,shaftClear:true,to:levels.filter(k=>k!==lower.id)})
    lower.doors.push([x,lz,1.56,0])
    room(lower,bank.name,x-1.5,x+1.5,lz-2.55,lz,'lift')
  }
  room(lower,'B1 · EV',la,lb,lz,west,'hall')
  room(lower,lion,back,frontX,west,east)
  block(null,(la+lb)/2,b-.17,(lz+west)/2,lb-la,.17,west-lz,tile,'roof')
  block(null,(back+frontX)/2,b-.17,(west+east)/2,frontX-back,.17,east-west,tile,'roof')
  function partition(x,z,w,d,color=walnut){
    block(null,x,b,z,w,3.51,d,color)
    lower.footprints.push({kind:'partition',points:[
      [x-w/2,z-d/2],[x+w/2,z-d/2],[x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  for(const x of [la,lb])partition(x,(west+lz)/2,.12,west-lz)
  for(const [a,c] of [[la,cars[1]-1.5],[cars[1]+1.5,cars[0]-1.5],[cars[0]+1.5,lb]])
    partition((a+c)/2,lz,c-a,.12,steel)
  partition(frontX,(west+east)/2,.14,east-west,'#ae7963')
  servicePortal(lower,back,west,east,-11.9)
  partition(-11,east,18,.14,'#bb9078')
  // One open dining threshold off the shared landing. Keep a clear
  // 3 m turning aisle from either car through the middle of the room.
  const mouth=(cars[0]+cars[1])/2
  for(const [a,c] of [[back,mouth-1.5],[mouth+1.5,frontX]])
    partition((a+c)/2,west,c-a,.16)
  block(null,mouth,b+2.68,west,3,.83,.16,walnut)
  lower.doors.push([mouth,west,3,0])
  // Walnut wall rails, raised panels and divided red seating.
  for(const x of [-2.11]){
    add(x,b+.48,-9.25,.08,.96,16.32,walnut)
    for(let i=0;i<13;i++)add(x+(x< -10?.046:-.046),b+.48,-16.7+i*1.24,.012,.74,1.09,'#76432d')
  }
  const tabletops=[],pendants=[]
  for(const x of [-16.75,-9.48,-5.1])for(const z of [-14.25,-9.36,-4.46]){
    const booth=x===-5.1
    block(lower,x,b,z,1.76,.766,.92,null)
    for(const k of [-1,1]){
      add(x+k*.58,b+.36,z,.09,.72,.12,ink)
      add(x+k*.58,b+.035,z,.45,.07,.58,ink)
      for(const u of [-.43,.43]){
        const a=x+u,v=z+k*.93
        block(lower,a,b,v,.54,.46,.52,null)
        add(a,b+.412,v,.54,.096,.52,wine)
        for(const dx of [-.21,.21])for(const dz of [-.19,.19])
          add(a+dx,b+.182,v+dz,.055,.364,.055,walnut)
        block(null,a,b+.46,v+k*.227,.54,.46,.066,booth&&k>0?wine:walnut)
        chairs.push([a,b,v,k>0?Math.PI:0])
      }
    }
    tabletops.push([x,b+.743,z])
    add(x,b+.784,z,.27,.036,.15,walnut)
    add(x,b+.924,z,.19,.244,.018,red)
    add(x,b+.932,z-.011,.14,.15,.004,snow)
    pendants.push([x,b+2.51,z])
    add(x,b+3.065,z,.028,.89,.028,ink)
  }
  // Quiet cream field with grout lines in the same basis as the slab.
  for(let j=1;j<30;j++)add(back+j*.6,b+.001,-9.25,.009,.002,16.32,'#bcae99')
  for(let j=1;j<28;j++)add(-11,b+.001,west+j*.6,17.84,.002,.009,'#bcae99')
  // Pair of mosaic strips framing the central aisle.
  for(const k of [-1,1])for(let j=0;j<40;j++)
    add(mouth+1.05*k,b+.003,-17.15+j*.4,.22,.006,.39,j%2?steel:'#b4a596')
  lit.push([mouth,b+3.44,-18.82,3,.06,.27])
  // Narrow front casings and the ATM/AED core shown on the current 1F guide.
  // Service side. Identity and level count from 2014 owner release, 2019
  // tenant guide and Park Estate 2025-10. All fit-out and stop extensions
  // are low-confidence game reconstructions, not measured tenant plans.
  const basis='https://akihabara-radiokaikan.co.jp/wp-ark/wp-content/uploads/2020/12/guidance_0801.pdf'
  function extra(code,y,source){
    const p={building:id,id:code,floorLabel:code,y,revision:1,estimated:true,confidence:'low',
      partial:true,trainingEligible:false,source,rooms:[],features:[],doors:[],windows:[],
      footprints:[],furniture:[],glazingLines:[]}
    plans.push(p)
    return p
  }
  const deep=extra('B2',-7.36,'https://parkestate.co.jp/'),roof=extra('P1',36.8,'https://kyodonewsprwire.jp/release/201405120490')
  const tower=extra('P2',40.48,roof.source)
  const inTower=(x,z)=>x>=-48&&x<=-27&&z>=-15&&z<=-.14
  function serviceWall(p,x,z,w,d,col='#b9b9af',h=3.51){
    block(null,x,p.y,z,w,h,d,col)
    p.footprints.push({kind:'partition',points:[[x-w/2,z-d/2],[x+w/2,z-d/2],
      [x+w/2,z+d/2],[x-w/2,z+d/2]]})
  }
  function servicePortal(p,x,l,r,z){
    for(const [a,e] of [[l,z-.7],[z+.7,r]])serviceWall(p,x,(a+e)/2,.14,e-a)
    block(null,x,p.y+2.27,z,.14,1.24,1.4,steel)
    sliding(x-.112,z,p.y,1.4,1,2.25)
    p.doors.push([x-.112,z,0,1.4])
  }
  function storeRack(p,x,z){
    block(p,x,p.y,z,.86,2.2,3.32,null)
    for(const a of [-1,1])for(const v of [-1,1])add(x+a*.395,p.y+1.1,z+v*1.624,.07,2.2,.07,ink)
    for(let j=0;j<4;j++){
      add(x,p.y+.13+j*.54,z,.86,.065,3.32,steel)
      for(const k of [-1,0,1])add(x,p.y+.363+j*.54,z+k,.7,.4,.94,(j+k)%2?'#b98a60':'#d5b181')
    }
  }
  const service={id:id+'-staff',name:'業務用 EV',xs:[-42],z:-3.6,dir:-1,
    levels:plans.map(p=>p.id),labels:{...labels,B1:'B1 · 管理室',B2:'B2 · 駐車場',P1:'P1 · 屋上',P2:'P2 · 機械室'}}
  banks.push(service)
  for(const p of plans){
    p.serviceFit={estimated:true,confidence:'low',source:basis}
    p.features.push({id:service.id,name:service.name,kind:'lift',x:-42,z:-3.6,liftDir:-1,
      connectionId:service.id,shaftClear:true,to:service.levels.filter(key=>key!==p.id),...p.serviceFit})
    p.doors.push([-42,-3.6,1.56,0])
    p.rooms.unshift({id:p.id+'-evs',kind:'lift',name:service.name,x:-43.5,z:-3.6,w:3,d:2.55})
    lit.push([-42,p.y+3.41,-5,2,.08,.24])
    for(const side of [-1,1])add(-42+side*.99,p.y+1.28,-3.696,.09,2.56,.04,steel)
  }
  // Each upper slab is split around BOTH the landing and flight. The
  // lower flight end has a guard across the drop on the receiving floor.
  const flights=[]
  function flight(a,u,z,dir){
    const start=dir===1?-38:-31,low=a.y,conn=id+'-stair-'+a.id
    flights.push({start,z,dir,low})
    for(const [p,t,x] of [[a,u,start-dir],[u,a,start+8*dir]])
      p.features.push({kind:'stairs',id:conn+'-'+p.id,connectionId:conn,x,z,to:[t.id],name:'階段 '+t.floorLabel})
    for(let j=0;j<23;j++){
      const x=start+dir*(j+.5)*7/23,h=low+.16*(j+1)
      block(null,x,h-.18,z,7/23,.18,1.78,steel,'roof')
      add(x-dir*.126,h+.003,z,.042,.006,1.68,gold)
      for(const side of [-1,1])add(x,h+.96,z+side*.83,7/23,.075,.07,ink)
    }
    for(const side of [-1,1]){
      const v=z+side*.9
      block(null,-34.5,low,v,7,4.76,.09,null)
      glass.push([-34.5,low+2.38,v,7,4.76,.07])
      add(-34.5,low+4.72,v,7,.08,.11,ink)
      for(let i=0;i<=5;i++)add(-38+i*1.4,low+2.38,v,.07,4.76,.08,steel)
      u.glazingLines.push([-38,v,-31,v])
    }
    block(null,start,u.y,z,.1,1.08,1.76,steel)
    block(null,start+dir*6.94,low,z,.12,3.48,1.76,steel)
  }
  flight(deep,lower,-7.8,-1)
  flight(plans[9],roof,-7.8,-1)
  flight(roof,tower,-10.2,1)
  const left=-W+.56
  for(const p of [deep,lower,roof,tower]){
    const l=p===tower?-15:left,r=-.14,end=p===lower?-20:p===tower?-27:0
    const f=flights.find(q=>Math.abs(q.low+3.68-p.y)<.01)
    function deck(a,c,v,w){
      block(null,(a+c)/2,p.y-.17,(v+w)/2,c-a,.17,w-v,p===roof?'#afa99b':'#a3a8a6','roof')
    }
    deck(-48,-43.5,l,r);deck(-43.5,-40.5,l,-3.6);deck(-43.5,-40.5,-1.05,r)
    if(f){
      deck(-40.5,-38,l,r);deck(-38,-31,l,f.z-.9);deck(-38,-31,f.z+.9,r);deck(-31,end,l,r)
    }else deck(-40.5,end,l,r)
    const h=p===roof?1.18:3.51
    for(const v of [l+.07,r-.07])serviceWall(p,(-48+end)/2,v,end+48,.14,steel,h)
    serviceWall(p,-47.93,(l+r)/2,.14,r-l,steel,h)
    if(p!==lower)serviceWall(p,end-.07,(l+r)/2,.14,r-l,steel,h)
  }
  for(const [a,c] of [[left,west],[east,-.14]])serviceWall(lower,back,(a+c)/2,.14,c-a)
  // Seal the B2 ceiling under B1 perimeter voids and beneath the two
  // terminating guest cabs. The live guest plates need their own recess.
  for(const [a,c,l,r] of [[back,0,east,-.14],[frontX,0,west,east],
    [back,la,left,west],[lb,0,left,west],[la,lb,left,lz-2.55],
    [la,cars[1]-1.5,lz-2.55,lz],[cars[1]+1.5,cars[0]-1.5,lz-2.55,lz],
    [cars[0]+1.5,lb,lz-2.55,lz]]){
    if(c>a&&r>l)block(null,(a+c)/2,b-.17,(l+r)/2,c-a,.17,r-l,steel,'roof')
  }
  for(const x of cars)block(null,x,b-.41,lz-1.275,3,.16,2.55,ink,'roof')
  // Preserve the south wall wainscot either side of the new pocket.
  for(const [a,c] of [[west+.08,-12.63],[-11.17,east-.08]]){
    add(-19.89,b+.48,(a+c)/2,.08,.96,c-a,walnut)
    const n=Math.ceil((c-a)/1.24)
    for(let i=0;i<n;i++)add(-19.844,b+.48,a+(i+.5)*(c-a)/n,.012,.74,(c-a)/n-.12,'#76432d')
  }
  lower.rooms.find(r=>r.name===lion).labelAt=[mouth,-11.9]
  // Enclose a section of the existing dining furniture with divided glass.
  room(lower,'個室',-7.34,-2,-6.88,-1)
  lower.rooms.at(-1).labelAt=[-6.59,-4.46]
  lower.rooms.unshift(lower.rooms.pop())
  servicePortal(lower,-7.34,-6.88,-1,-4.46)
  block(null,-4.67,b,-6.88,5.34,3.51,.1,null)
  add(-4.67,b+.48,-6.88,5.34,.96,.12,walnut)
  glass.push([-4.67,b+2.23,-6.88,5.34,2.54,.05])
  lower.glazingLines.push([-7.34,-6.88,-2,-6.88])
  for(let i=0;i<=6;i++)add(-7.34+i*.89,b+2.23,-6.88,.055,2.54,.11,walnut)
  // Rear staff work space. No tenant attribution for the unlabelled bays.
  serviceWall(lower,-24.5,-10,9,.14)
  servicePortal(lower,-29,-10,-.14,-5.4)
  room(lower,'作業室',-29,-20,-10,-.14)
  for(const x of [-27,-24,-21.7]){
    block(lower,x,b,-1.16,2.1,.9,1.06,steel)
    add(x,b+.94,-1.16,2.13,.08,1.1,snow)
    for(const k of [-1,1])add(x+k*.5,b+.52,-1.712,.32,.055,.04,ink)
    lit.push([x,b+3.39,-5,1.8,.08,.23])
  }
  storeRack(lower,-21,-7.34)
  for(const v of [-17.4,-11.5])serviceWall(lower,-34.5,v,9,.12)
  serviceWall(lower,-39,-14.45,.12,5.9)
  servicePortal(lower,-30,-17.4,-11.5,-14.5)
  room(lower,'管理室',-39,-30,-17.4,-11.5)
  lower.rooms.at(-1).labelAt=[-32,-14.5]
  block(lower,-34,b,-15.6,1.76,.766,.92,null)
  for(const x of [-34.67,-33.33])add(x,b+.36,-15.6,.1,.72,.82,walnut)
  tabletops.push([-34,b+.744,-15.6])
  block(lower,-34,b,-14.55,.54,.46,.52,wine)
  chairs.push([-34,b,-14.55,Math.PI])
  add(-34,b+1.04,-15.78,.66,.48,.075,ink)
  storeRack(lower,-38,-14.45)
  lit.push([-34,b+3.41,-14,2,.08,.24])
  room(lower,'業務通路',-48,-20,left,-.14,'hall')
  lower.rooms.at(-1).labelAt=[-41,-10.5]
  // Park Estate: two conventional stalls per basement. Model the
  // mechanical transfer fronts only. No simulated vehicles or car travel.
  for(const p of [lower,deep]){
    room(p,'駐車場',-47.8,-20,left,-17.5)
    p.rooms.unshift(p.rooms.pop())
    for(const x of [-45,-42]){
      add(x,p.y+.006,-20.2,2.72,.012,.09,snow)
      for(const side of [-1,1])add(x+side*1.36,p.y+.006,-20.02,.08,.012,5,snow)
      block(p,x,p.y,-22.02,1.64,.14,.23,'#dcb032')
    }
    lit.push([-43,p.y+3.4,-19,3,.08,.25])
    for(const x of [-36,-29,-23]){
      lit.push([x,p.y+3.4,-19,2.8,.08,.25])
      add(x,p.y+3.12,-21.3,6,.3,.48,steel)
    }
  }
  room(deep,'機械式駐車場',-20,0,left,-.14)
  deep.rooms.at(-1).labelAt=[-18,-12]
  room(deep,'搬入通路',-48,-20,-17.5,-.14,'hall')
  deep.rooms.at(-1).labelAt=[-25,-9]
  for(const z of [-19,-13,-7]){
    block(deep,-8,deep.y,z,15.6,3.48,5.82,ink)
    for(let j=0;j<12;j++)add(-15.83,deep.y+.14+j*.252,z,.08,.226,5.45,steel)
    for(const side of [-1,1]){
      add(-15.87,deep.y+1.7,z+side*2.8,.16,3.4,.13,gold)
      add(-18.8,deep.y+.006,z+side*2.6,5.8,.012,.11,snow)
    }
    lit.push([-20,deep.y+3.4,z,3,.08,.25])
    if(z!==-19)lit.push([-28.8,deep.y+3.4,z,3,.08,.25])
  }
  for(const x of [-37,-31,-25])block(deep,x,deep.y,-12,.6,3.51,.6,steel)
  serviceWall(roof,-37.5,-15,21,.14)
  serviceWall(roof,-47.79,-7.57,.13,14.84)
  serviceWall(roof,-37.5,-.35,20.7,.13)
  servicePortal(roof,-27,-15,-.14,-8)
  room(roof,'階段室',-48,-27,-15,-.14)
  roof.rooms.at(-1).labelAt=[-35,-5]
  room(roof,'屋上',-48,0,left,-.14,'hall')
  room(tower,'機械室',-48,-27,-15,-.14)
  tower.rooms.at(-1).labelAt=[-35,-5]
  add(-37.5,44.095,-7.57,21,.21,14.86,steel)
  for(const p of [roof,tower]){
    for(const x of [-37,-32,-29])lit.push([x,p.y+3.4,-5,2,.08,.24])
    for(let j=0;j<5;j++){
      const x=-38+j*1.94
      block(p,x,p.y,-1.65,1.8,2.26,1.46,'#62747b')
      for(let k=0;k<8;k++)add(x,p.y+1.44+k*.075,-2.39,1.54,.034,.046,steel)
      lit.push([x+.6,p.y+1,-2.393,.08,.08,.03])
    }
  }
  for(const z of [-11,-6,-2])block(tower,-46,tower.y,z,1.53,2.48,2.45,steel)
  // Expansion joints and contrasting service aisles, clear of slab voids.
  for(let i=1;i<22;i++)add(-13,roof.y+.005,-i,25,.01,.016,'#807d78')
  for(let i=1;i<25;i++)add(-i,roof.y+.007,-11.5,.016,.01,22,'#807d78')
  for(let i=1;i<13;i++)add(-24.5,b+.005,-.4-i*.72,8.8,.01,.012,'#68716e')
  for(let i=1;i<12;i++)add(-29+i*.75,b+.006,-5,.012,.012,9.48,'#68716e')
  const lo=plans[0]
  // 1F, station-side gift store just inside the north sliders.
  // https://akihabara-radiokaikan.co.jp/floor-guide/?f=1 (north down)
  // https://signalrosso.com/akiba-giftshop-entry 2018: open red portal,
  // central endcap and stacked confectionery. Fitted, not a measured fit-out.
  lo.revision=4
  const gift=lo.rooms.find(r=>r.name==='The AkiBa')
  // 1F directory and Signal Rosso R0195018-1. The geometric
  // room centre is the display itself. Navigate to its customer face.
  gift.labelAt=[-4.5,-6.24]
  const x0=gift.x,x1=gift.x+gift.w-.19,front=gift.z
  const mid=(x0+x1)/2,opening=5.96,stand=2.04
  const coral='#cf3544',pink='#ff8997',cream='#ffefcd',plum='#742b49'
  const gap=(opening-stand)/2
  // Each walkable gap has its own map segment. Neither goes outdoors.
  for(const side of [-1,1]){
    const outer=mid+side*opening/2,end=mid+side*stand/2
    const edgeX=side<0?x0:x1
    const w=Math.abs(edgeX-outer),a=(edgeX+outer)/2
    block(null,a,0,front,w,3.51,.16,coral)
    lo.footprints.push({kind:'partition',points:[[a-w/2,front-.08],
      [a+w/2,front-.08],[a+w/2,front+.08],[a-w/2,front+.08]]})
    add(outer+side*.041,1.235,front-.093,.082,2.47,.026,pink)
    lo.doors.push([(outer+end)/2,front,gap,0])
  }
  block(null,mid,2.47,front,opening,1.04,.16,coral)
  add(mid,2.51,front-.093,opening,.08,.026,pink)
  // Clear north glazing faces the street. Keep the rear cross-aisle open.
  const stock=['#eac138','#c85946','#e69a54','#496997','#854965','#6e493e']
  const rackZ=front+.58
  block(lo,mid,0,rackZ,stand,1.67,1,null)
  add(mid,.825,rackZ,stand,1.65,.12,plum)
  for(let j=0;j<4;j++){
    const h=.13+j*.38
    add(mid,h,rackZ,stand,.052,1,plum)
    for(let k=0;k<6;k++){
      const x=mid+(k-2.5)*.33
      add(x,h+.166,rackZ-.24,.307,.28,.355,stock[(j+k)%6])
      add(x,h+.156,rackZ-.42,.19,.085,.005,cream)
      add(x,h+.167,rackZ+.25,.28,.282,.36,stock[(j*2+5-k)%6])
    }
  }
  add(mid,1.615,rackZ,stand,.11,1,plum)
  // Hall photograph R0197245-2. Suspended shirts face the hall on
  // the street end of the endcap. No graphics copied from merchandise.
  const railX=mid+.68,railZ=rackZ-.615
  block(lo,railX,0,railZ,.65,1.67,.23,null)
  add(railX,1.61,railZ,.63,.038,.23,steel)
  for(const k of [-1,0,1]){
    const z=railZ-.063*k,color=k===1?ink:k===0?snow:'#893637'
    add(railX,1.52,z,.024,.17,.024,steel)
    add(railX,1.405,z,.52,.026,.025,steel)
    add(railX,1.04,z,.414,.71,.038,color)
    for(const side of [-1,1])add(railX+side*.262,1.294,z,.11,.202,.038,color)
    add(railX,1.36,z-.022,.114,.046,.01,'#b79a66')
  }
  // Two staggered box displays at the window. Keep the previous central
  // shelf and allow a circuit from either end of the open counter.
  for(const [x,z,count] of [[-2.25,-2.22,4],[-6.55,-2.22,5]]){
    block(lo,x,0,z,1.56,.64+count*.102,.86,null)
    add(x,.32,z,1.56,.64,.86,cream)
    for(let k=0;k<4;k++)for(let j=0;j<count-k%3;j++){
      const u=x+(k-1.5)*.382,h=.689+j*.102
      add(u,h,z,.367,.098,.76,stock[(count+k)%6])
      add(u,h,z-.382,.075,.085,.004,cream)
    }
  }
  lo.features.push({id:id+'-gift',kind:'service',name:'箱菓子 · Boxed sweets',
    x:-4.4,z:-2.22,to:[],estimated:true})
  lo.features.push({id:id+'-souvenir',kind:'service',name:'Tシャツ · T-shirts',
    x:railX,z:-10.89,to:[],estimated:true})
  // Warm ceiling inset and track lights above the two customer aisles.
  add(mid,3.235,-4.95,8.68,.1,9.31,coral)
  add(mid,3.16,-4.95,7.83,.05,8.53,cream)
  for(const side of [-1,1]){
    const x=mid+side*(stand+gap)/2
    add(x,3.105,-4.95,.055,.06,8.21,ink)
    for(let j=0;j<6;j++)lit.push([x,3.042,-8.55+j*1.44,.145,.066,.145])
  }
  block(lo,-21.5,0,-8.22,1.32,1.85,.67,steel)
  add(-21.5,1.32,-7.87,.88,.49,.04,ink)
  add(-21.5,.94,-7.72,1.2,.1,.42,snow)
  add(-21.5,1.68,-7.868,.46,.11,.045,red)
  lo.features.push({kind:'service',id:id+'-atm',name:'ATM',x:-21.5,z:-6.68,to:[]})
  // Rails follow the tread flights. The returns close the exposed top ends.
  for(let n=0;n<9;n++){
    const dir=n%2?1:-1,z=lane(n)
    for(let j=0;j<23;j++)for(const side of [-1,1])
      add(-24+dir*(j-11)*10/23,n*3.68+(j+1)*.16+.97,z+side*.81,10/23,.08,.084,ink)
  }
  // No guessed access through the top-level service zone.
  block(plans[9],-37.6,9*3.68,-13,5,3.5,2,snow)
  // Directory landmarks. A single tenant occupies both sides of 4F.
  plans[3].rooms=plans[3].rooms.filter(r=>r.name!=='あみあみ')
  
  lo.features.push({id:door.id,kind:'exit',publicEntry:true,outdoors:true,name:'正面入口',x:0,z:-12,to:[]})
  lo.doors.push([0,-12,0,2.6]);lo.doorIds=lo.doors.map((_,i)=>i===lo.doors.length-1?door.id:null)
  for(const [l,r] of [[-W,-13.3],[-10.7,0]]){
    block(null,-.14,0,(l+r)/2,.1,2.8,r-l,null)
    glass.push([-.14,1.4,(l+r)/2,.1,2.8,r-l])
    lo.glazingLines.push([0,l,0,r])
    for(let z=l;z<r;z+=1.82)add(-.14,1.4,z,.13,2.8,.065,steel)
  }
  block(null,-.12,2.8,-W/2,.18,34.2,W,null)
  for(let n=1;n<10;n++)add(-.1,n*3.68+.07,-W/2,.2,.14,W,steel)
  add(0,3.22,-W/2,.42,.84,W,snow)
  add(.51,4.99,-8.35,1.45,2.7,16.7,gold)
  for(let i=0;i<82;i++)add(1.26,4.99,-.14-i*.202,.055,2.68,.052,'#df9a0c')
  add(.51,4.99,-19.85,1.45,2.7,6.3,ink)
  // Freestanding directory beside the circulation core, clear of lift mouths.
  block(lo,-16.7,0,-8.2,.26,2.35,1.62,ink)
  lo.features.push({id:id+'-guide',kind:'service',name:'フロアガイド',x:-15.6,z:-8.2,to:[]})
  function batch(root,T,rows,mat){
    const m=new T.InstancedMesh(new T.BoxGeometry(),mat,rows.length),a=new T.Matrix4()
    rows.forEach(([x,y,z,w,h,d,col],i)=>{
      m.setMatrixAt(i,a.makeScale(w,h,d).setPosition(x,y,z))
      if(col!=null)m.setColorAt(i,new T.Color(col))
    })
    root.add(m);return m
  }
  let floor,ground,state
  function reviewObstacles(){
    const clear=obstacles.slice()
    for(const l of sliders){
      if(!l.hit||!l.group?.parent)continue
      const q=l.row.slice()
      q[2]=l.z+l.sign*(l.w*(l.x?1:1.5)+.045)
      clear[clear.indexOf(l.row)]=q
    }
    return clear
  }
  const inside=(x,z)=>x<=0&&x>=-48&&z<-.14&&z> -W+.56
  const nearest=y=>Math.min(9,Math.max(0,Math.round(y/3.68)))
  const staticCount=obstacles.length
  function releaseLeaves(){
    // The departing parent owns disposal of its meshes and collision store.
    // Only retain the last travel on the shared visit across tile replacement.
    obstacles.length=staticCount
    for(const l of sliders)l.hit=l.group=null
  }
  function tick(){
    const b=state,q=G.player?.pos
    if(!b||!q)return
    const [x,z]=local(q.x-b.off.x,q.z-b.off.z),y=q.y-b.Y
    const near=x> -19&&x< -7&&z< -16&&z> -24||x> -46&&x< -38&&z> -8&&z<0
    if(near||b.tail>0){
      b.lift.tick(x,z,y,near)
      b.tail=near?30:b.tail-Math.min(.06,G.time.dt||0)
      for(const car of b.cabs){
        const t=b.Y+b.lift.surface(car.x,car.mid??(lz-1.2))
        car.floor.lo=t-.17;car.floor.top=t
        car.cap.lo=t+2.585;car.cap.top=t+2.715
      }
    }
    if(!Number.isFinite(x+y+z))return
    const radius=Math.max(.4,G.player.shape?.r||0)+.02
    const dt=Math.max(0,Math.min(.06,G.time.dt||0))
    for(const leaf of sliders){
      const {x:a,z:v,y:f,w,sign,row}=leaf
      const u=(z-v)*sign,d=Math.abs(x-a),ok=y>f-2.6&&y<f+leaf.height+.02
      const open=ok&&d<2.35&&Math.abs(u)<(a?1.05:2.18)
      const closed=a?0:w/2,max=closed+w+.045,t=leaf.travel
      const goal=open?max:closed
      if(leaf.hit&&t===goal)continue
      // Circle against the swept frame, local +u always toward the pocket.
      // Clearance includes the .066 m jamb depth and both end stiles.
      const across=Math.max(0,d-.033)
      const clear=(lo,hi)=>!ok||across>=radius||
        Math.hypot(across,Math.max(0,lo-u-w/2,u-hi-w/2))>=radius
      if(!leaf.hit){
        // A saved position or either end may be legal. If neither end
        // fits, every point between them is within the exclusion interval.
        let at=t
        if(!(at>=closed&&at<=max&&clear(at,at))){
          at=goal
          if(!clear(at,at))at=open?closed:max
          if(!clear(at,at))continue
        }
        b.attach(leaf,v+at*sign)
        leaf.travel=at
        continue
      }
      const separating=open?u<=t-w/2:u>=t+w/2
      if(!separating&&!clear(Math.min(t,goal),Math.max(t,goal)))continue
      const next=open?Math.min(max,t+4*dt):Math.max(closed,t-1.55*dt)
      if(next===t)continue
      leaf.travel=next
      const center=row[2]=v+next*sign,[m,n]=world(a,center)
      leaf.group.position.set(a,f,center)
      leaf.hit.x=m+b.off.x;leaf.hit.z=n+b.off.z
    }
  }
  function shaft(x,z){return Math.abs(x+42)<1.44&&z> -3.6&&z< -1.05||z<lz&&z>lz-2.55&&cars.some(a=>Math.abs(a-x)<1.44)}
  function height(x,z,feet){
    if(state&&shaft(x,z)&&(x< -40||feet>basement-1&&feet<35))return state.lift.surface(x,z,undefined,feet)
    for(const f of flights)if(Math.abs(z-f.z)<.9&&x>=-38&&x<=-31&&feet>=f.low-.32&&feet<=f.low+4)
      return f.low+.16*Math.max(1,Math.min(23,Math.ceil((x-f.start)*f.dir*23/7)))
    if(feet< -5.52)return deep.y
    if(feet>34.96)return feet>38.64?tower.y:roof.y
    if(below(feet))return inLower(x,z)&&feet>=basement-.6?basement:undefined
    const i=nearest(feet)
    if(x>=-29&&x<=-19){
      for(const n of [i-1,i])if(n>=0&&n<9&&Math.abs(z-lane(n))<.9){
        const v=(n%2?x+29:-19-x)/10
        return n*3.68+Math.min(23,Math.max(1,Math.ceil(v*23)))*.16
      }
    }
    return i*3.68
  }
  const ramp=(x,z)=>floor+x/1.7*(ground(...world(1.7,z))+.035-floor)
  return {id,name,plans,door,entryId:door.id,edgeHall:true,approach:4,pitch:-.17,
    wall(){},roof(b,cap){
      // district.js retains one whole-footprint contact even for a custom
      // roof. Put its underside at the highest cap, never across the stair.
      // Actual deck panels below already own their individual contacts.
      const datum=floor??cap-37+.085
      return {clipped:true,contactBounds:{underside:datum+43.99,top:datum+44.2},
        height(u,v){return datum+(inTower(...local(u,v))?44.2:36.8)}}
    },tickEntry(){tick()},
    splitContact(i){return i===edge},
    components:[{id:id+'-glass',glass:true,lightSource:false},...plans.map(p=>({
      id:'lamp'+p.id,glass:false,lightSource:true,light:{kind:'lamp',floorId:p.id,
        position:p===lower?[world(mouth,-10)[0],basement+2.91,world(mouth,-10)[1]]:p===deep?
          [world(-20,-13)[0],p.y+3.4,world(-20,-13)[1]]:p===tower||p===roof?
          [world(-42,-5)[0],p.y+3.41,world(-42,-5)[1]]:[world(-15,-14)[0],p.y+3.46,world(-15,-14)[1]],color:'#fffce7',control:'always',groupId:id}}))],
    walkAt(u,v){
      if(!state)return
      const [x,z]=local(u,v)
      if(x>0&&x<=1.7&&Math.abs(z+12)<=2)return ramp(x,z)
      if(!inside(x,z))return
      const y=height(x,z,(G.player?.pos.y??state.Y)-state.Y)
      if(y!=null)return floor+y
    },
    blockedAt(u,v){
      const [x,z]=local(u,v)
      if(x>0||x< -49||z< -W||z>0)return false
      if(state){
        const feet=(G.player?.pos.y??state.Y)-state.Y
        if(feet< -5.52)return !inside(x,z)
        if(below(feet))return !inLower(x,z)
        if(feet>38.64)return !inTower(x,z)
      }
      return !inside(x,z)||x>-.23&&(Math.abs(z+12)>1.3||sliders.slice(0,2).some(l=>l.hit&&Math.abs(l.row[2]-z)<.65))
    },
    mapAt(u,v,y){
      if(!state)return
      const [x,z]=local(u,v),h=y+ground(dx,dz)-floor
      if(!inside(x,z)||h<deep.y-.42||h>tower.y+3.5)return
      const ride=state.lift.ridingFrom(x,z)
      if(!ride&&(h<-.42&&h>=-5.52&&(!below(h)||!inLower(x,z))||h>38.64&&!inTower(x,z)))return
      const p=ride??(h< -5.52?deep:below(h)?lower:h>38.64?tower:h>34.96?roof:plans[nearest(h)])
      const r=p.rooms.find(t=>x>=t.x&&x<=t.x+t.w&&z>=t.z&&z<=t.z+t.d)
      return {building:id,name,id:p.id,room:r?.name??name,plans,x,z,planAngle:-yaw,
        liftStops:state.lift.stops,reviewObstacles,obstacles,outline:true,estimated:true,partial:true,trainingEligible:false}
    },
    interior(b,{ground:g,offset,store,parent,solid,T,tri}){
      ground=g;floor=g(dx,dz)+.085
      if(!b.doors.some(d=>d.id===door.id))b.doors.push({...door,y:floor})
      bindVisitSlab(g,parent,[X,Z,c,s],[[-48,0,.14,W-.56]])
      const Y=floor+(offset?.y??0)
      function hit(x,y,z,w,h,d,kind='smooth',extra={}){
        const [a,b]=world(x,z)
        const q=solid(a+offset.x,b+offset.z,w/2,d/2,yaw,Y+y,Y+y+h,kind,{noGrip:true,...extra})
        store.add(q);return q
      }
      for(let j=0;j<8;j++){
        const z=-14+j*.5
        const pt=(x,v)=>{const [a,b]=world(x,v);return [a,ramp(x,v),b]}
        const A=pt(0,z),B=pt(0,z+.5),C=pt(1.7,z+.5),D=pt(1.7,z)
        tri(A,B,C,steel);tri(A,C,D,steel)
        if(store)hit(.85,Math.min(A[1],C[1],D[1])-floor-.2,z+.25,1.7,
          Math.max(A[1],C[1],D[1])-Math.min(A[1],C[1],D[1])+.2,.5,'roof',{
          sampleTop:(u,v)=>offset.y+ramp(...local(u-offset.x,v-offset.z))})
      }
      if(!store)return
      const root=new T.Group()
      root.position.set(X,floor,Z);root.rotation.y=yaw;parent.add(root)
      for(const row of hits)hit(...row)
      const fixed=[]
      const lift=installLifts({root,T,base:Y,plans,liftBanks:banks,zone(){},
        brass:0xc1c5c7,iron:0x414143,oak:0x9b9d9f,stone:0xeeeae1,
        wall(x,y,z,w,h,d,col){fixed.push([x,y+h/2,z,w,h,d,col]);hit(x,y,z,w,h,d)},
        box(...a){fixed.push(a)}})
      lift.bind((x,z)=>hit(x,x< -40?deep.y-.2:basement-.2,z,1.56,x< -40?52:37-basement,.085))
      const cabs=cars.map(x=>({x,floor:hit(x,-.17,lz-1.275,2.78,.17,2.55,'roof'),
        cap:hit(x,2.585,lz-1.275,2.78,.13,2.5,'roof')}))
      cabs.push({x:-42,mid:-2.325,floor:hit(-42,-.17,-2.325,2.78,.17,2.55,'roof'),
        cap:hit(-42,2.585,-2.325,2.78,.13,2.5,'roof')})
      batch(root,T,fixed,new T.MeshStandardMaterial())
      const panes=new T.MeshStandardMaterial({color:0xb3d8dc,opacity:.22,transparent:true,depthWrite:false})
      function attach(l,center){
        const {w,height:h,x,y}=l
        const a=new T.Group()
        a.position.set(x,y,center)
        const parts=[]
        for(const side of [-1,1]){
          parts.push([0,h/2,side*(w/2-.024),.066,h,.048,steel])
          parts.push([0,h/2+side*(h/2-.04),0,.066,.08,w-.096,steel])
        }
        if(x)parts.push([0,h/2,0,.05,h-.16,w-.096,snow])
        else{
          batch(a,T,[[0,h/2,0,.027,h-.16,w-.096]],panes)
          parts.push([0,1.15,0,.034,.055,w-.096,gold])
        }
        batch(a,T,parts,new T.MeshStandardMaterial())
        l.hit=hit(x,y,center,.066,h,w,'smooth',{sweepRadius:3.1})
        l.group=a
        l.row[2]=center
        obstacles.push(l.row)
        root.add(a)
      }
      for(const [x,y,z,turn] of chairs){
        const [u,v]=world(x,z),m=new T.Matrix4().makeRotationY(yaw+turn)
        m.scale(new T.Vector3(.54/2.78,.46/.52,1)).setPosition(u,floor+y,v)
        addBench(parent,m,offset,{get inside(){
          const p=G.player?.pos
          return !!p&&Math.abs(p.y-Y-y)<1&&Math.hypot(p.x-offset.x-u,p.z-offset.z-v)<1.28
        }})
      }
      releaseLeaves()
      const session=state={off:offset,Y,lift,cabs,attach,tail:0}
      tick()
      parent.addEventListener('removed',function release(){
        parent.removeEventListener('removed',release)
        lift.dispose();if(state===session){releaseLeaves();state=null}
      })
    },
    drawElevation(b,{i,parent,T,base}){
      if(i!==edge)return false
      const root=new T.Group()
      root.position.set(X,floor??base+.08,Z);root.rotation.y=yaw;parent.add(root)
      if(!b.doors.some(d=>d.id===door.id))b.doors.push({...door,y:floor??base+.08})
      batch(root,T,boxes,new T.MeshStandardMaterial({roughness:.74}))
      batch(root,T,lit,new T.MeshBasicMaterial({color:0xfffce7}))
      batch(root,T,glass,new T.MeshStandardMaterial({color:0x9cbec8,transparent:true,
        opacity:.29,depthWrite:false,side:T.DoubleSide}))
      function panel(x,y,z,w,h,width,height,paint,angle=Math.PI/2){
        const el=document.createElement('canvas');el.width=width;el.height=height
        const g=el.getContext('2d');paint(g)
        const map=new T.CanvasTexture(el);map.colorSpace=T.SRGBColorSpace
        const obj=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map,transparent:true}))
        obj.rotation.y=angle;obj.position.set(x,y,z);root.add(obj)
        return map
      }
      // One procedural timber texture with full box UVs and one globe batch.
      const grain=document.createElement('canvas')
      grain.width=256;grain.height=128
      const paint=grain.getContext('2d')
      paint.fillStyle=oak;paint.fillRect(0,0,256,128)
      for(let j=0;j<128;j+=2){
        paint.strokeStyle=j%4?'#7f43285c':'#f9bb7459'
        paint.beginPath();paint.moveTo(0,j)
        paint.bezierCurveTo(74,j+Math.sin(j)*5,164,j-3,256,j)
        paint.stroke()
      }
      for(const u of [32,64,96]){paint.fillStyle=walnut;paint.fillRect(0,u,256,1)}
      const grainMap=new T.CanvasTexture(grain);grainMap.colorSpace=T.SRGBColorSpace
      const tops=batch(root,T,tabletops.map(q=>[...q,1.76,.046,.92]),
        new T.MeshStandardMaterial({map:grainMap,roughness:.52}))
      const bulbs=new T.InstancedMesh(new T.SphereGeometry(.155,12,8),
        new T.MeshBasicMaterial({color:0xffedca}),pendants.length)
      pendants.forEach(([x,y,z],j)=>bulbs.setMatrixAt(j,new T.Matrix4().makeTranslation(x,y,z)))
      root.add(bulbs)
      const lamp=new T.PointLight(0xffdfaf,74,17,1.7)
      lamp.position.set(mouth,basement+2.91,-10);root.add(lamp)
      function buyback(g){
        g.fillStyle='#cc1c19';g.fillRect(0,0,896,192)
        g.fillStyle='#fff5da';g.font='bold 100px sans-serif'
        g.fillText('C-Labo',30,130,338)
        g.font='bold 91px sans-serif';g.fillText('買取センター',396,130,466)
      }
      const maps=[grainMap,
        panel(-3.44,2.91,-13.904,3.08,.66,896,192,buyback,0),
        panel(-9.016,2.91,-17.43,2.68,.63,896,192,buyback,-Math.PI/2),
        panel(mouth,basement+3.08,west-.09,2.4,.57,768,170,g=>{
          g.fillStyle='#ffe1a5';g.font='bold 125px sans-serif';g.fillText('銀座ライオン',19,128,728)
        },Math.PI),
        panel(mid,2.963,front-.092,3.42,.51,1024,152,g=>{
          g.fillStyle='#ffbd55';g.font='bold 62px sans-serif'
          g.fillText('GIFT SHOP',20,102,364)
          g.font='bold 139px sans-serif';g.fillText('The AkiBa',406,124,600)
        },Math.PI),
        panel(1.31,4.99,-8.35,16.4,2.5,2048,320,g=>{
          g.fillStyle='#0061aa';g.font='900 134px sans-serif'
          g.fillText('世界の',15,205);g.fillText('秋葉原',1620,205)
          g.fillStyle=red;g.font='900 222px sans-serif';g.fillText('ラジオ会館',430,240,1150)
        }),
        panel(.22,3.2,-8.2,12,.7,1536,96,g=>{
          g.fillStyle='#df6918';g.font='bold 86px sans-serif';g.fillText('The AkiBa',45,79)
          g.fillStyle=red;g.font='bold 49px sans-serif';g.fillText('AKIHABARA RADIOKAIKAN',840,66)
        }),
        panel(-16.55,1.23,-8.2,1.53,2.11,768,1150,g=>{
          g.fillStyle=gold;g.fillRect(0,0,768,100);g.fillStyle=ink
          g.font='bold 57px sans-serif';g.fillText('フロアガイド',42,70)
          for(let i=0;i<11;i++){
            g.fillStyle=i%2?'#41434a':ink;g.fillRect(0,100+i*95,768,95)
            g.fillStyle=snow;g.font='bold 48px sans-serif';g.fillText(labels[i===10?'B1':String(10-i)],35,164+i*95,705)
          }
        })]
      const covers=G.sys.rainCovers??=new Map()
      covers.set(root,[{x:-24,z:-W/2,w:48,t:W,bottom:basement-.2,top:37}])
      parent.addEventListener('removed',function end(){
        parent.removeEventListener('removed',end);covers.delete(root);for(const m of maps)m.dispose()
        for(const obj of [tops,bulbs]){obj.geometry.dispose();obj.material.dispose();obj.dispose?.()}
        lamp.dispose?.()
      })
      return true
    }}
}
