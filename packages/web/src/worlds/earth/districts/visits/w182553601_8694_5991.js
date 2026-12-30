// Piazza della Cisterna 20. OSM contributors w182553601. Stone arches,
// muted shutters and linen shade from square panoramas. Rooms inferred.
import {mount} from '../tuscanVisit.js'
import {G} from '../../../../core.js'
const s=.6338,c=-Math.sqrt(1-s*s)
const site={id:'w182553601',name:'Caffè Torre Guelfa',height:11.45,origin:[43.4678131,11.04293975,c,s],shift:[95.49,45.79],anchors:[[93.54,48.17],[93.11,47.74],[97.87,43.84],[97.01,40.8],[122.58,38.63],[123.88,49.47],[113.48,49.04],[113.91,54.67],[107.84,54.67],[105.24,47.74],[101.34,49.04],[106.11,58.14],[101.77,61.6],[103.07,62.47],[99.61,66.81],[95.71,68.97],[100.91,75.47],[103.07,74.17],[104.81,76.77],[103.51,78.51],[109.58,90.21],[93.97,91.94],[88.77,80.67],[81.84,81.97],[80.97,77.21],[82.27,77.21],[80.97,73.74],[88.34,71.57],[86.61,68.54],[81.84,69.84],[80.97,68.11],[78.8,68.97],[78.8,68.11],[85.31,65.51],[80.1,55.1],[86.17,51.2],[92.24,62.47],[99.61,58.57]],
 source:'https://torre-guelfa.eatbu.com/?lang=it'}
const levels=[["PT",0,[[-3,-5.9,6.05,5.9,"Caffè Torre Guelfa"],[-8.22,-5.9,5.22,5.91,"Sala del pozzo"],[-11.55,-5.9,3.33,3.91,"Cucina"],[-15.92,-11.88,9.45,5.98,"Scala nord"],[-20.18,-13.91,4.26,5.94,"Lavaggio"],[-23.11,-14.87,2.93,4.67,"Dispensa"],[-20.89,-17.26,4.05,3.35,"Cantina"],[-15.92,-13.91,4.02,2.03,"Servizi"],[-11.9,-14.79,6.82,2.91,"Spogliatoio"],[-1.45,-11.94,5.32,6.04,"Galleria"],[-0.34,-16.07,5.26,4.13,"Mostra delle ceramiche"],[4.92,-17.42,8.68,4.92,"Andito"],[13.6,-18.18,7.74,5.68,"Ingresso interno"],[12.99,-12.5,7.16,5.1,"Studio"],[12.35,-7.4,6.01,5.4,"Portineria"],[11.63,-2,6.02,3.71,"Ingresso privato"],[20.15,-10.9,3.35,1.89,"Archivio"],[21.34,-20.82,5.54,4.23,"Officina"],[26.88,-20.82,4.4,5.21,"Magazzino"],[14.78,-23.73,6.56,5.55,"Disimpegno"],[21.34,-23.73,5.54,2.91,"Guardaroba"],[14.78,-28.22,12.1,4.49,"Scala sud"],[14.78,-34.36,6.55,6.14,"Sala riunioni"],[21.33,-34.36,7.28,6.14,"Ufficio"],[16.13,-38.04,8.89,3.68,"Stanza del custode"],[16.98,-40.61,3.94,2.57,"Bagno"]]],["1",3.65,[[-3,-5.9,6.05,5.9,"Salotto"],[-8.22,-5.9,5.22,5.91,"Sala da pranzo"],[-11.55,-5.9,3.33,3.91,"Cucina"],[-15.92,-11.88,9.45,5.98,"Scala nord"],[-20.18,-13.91,4.26,5.94,"Stanza da lavoro"],[-23.11,-14.87,2.93,4.67,"Guardaroba"],[-20.89,-17.26,4.05,3.35,"Bagno"],[-15.92,-13.91,4.02,2.03,"Bagno nord"],[-11.9,-14.79,6.82,2.91,"Camera doppia"],[-1.45,-11.94,5.32,6.04,"Corridoio"],[-0.34,-16.07,5.26,4.13,"Atelier"],[4.92,-17.42,8.68,4.92,"Passaggio"],[13.6,-18.18,7.74,5.68,"Sala comune"],[12.99,-12.5,7.16,5.1,"Camera"],[12.35,-7.4,6.01,5.4,"Soggiorno"],[11.63,-2,6.02,3.71,"Studio"],[20.15,-10.9,3.35,1.89,"Bagno"],[21.34,-20.82,5.54,4.23,"Laboratorio"],[26.88,-20.82,4.4,5.21,"Ripostiglio"],[14.78,-23.73,6.56,5.55,"Ingresso sud"],[21.34,-23.73,5.54,2.91,"Lavanderia"],[14.78,-28.22,12.1,4.49,"Scala sud"],[14.78,-34.36,6.55,6.14,"Cucina sud"],[21.33,-34.36,7.28,6.14,"Studio sud"],[16.13,-38.04,8.89,3.68,"Camera privata"],[16.98,-40.61,3.94,2.57,"Bagno privato"]]],["2",7.3,[[-3,-5.9,6.05,5.9,"Studio"],[-8.22,-5.9,5.22,5.91,"Camera"],[-11.55,-5.9,3.33,3.91,"Bagno privato"],[-15.92,-11.88,9.45,5.98,"Scala nord"],[-20.18,-13.91,4.26,5.94,"Cucina"],[-23.11,-14.87,2.93,4.67,"Ripostiglio"],[-20.89,-17.26,4.05,3.35,"Studio nord"],[-15.92,-13.91,4.02,2.03,"Lavanderia"],[-11.9,-14.79,6.82,2.91,"Camera nord"],[-1.45,-11.94,5.32,6.04,"Galleria"],[-0.34,-16.07,5.26,4.13,"Sala delle ceramiche"],[4.92,-17.42,8.68,4.92,"Passaggio"],[13.6,-18.18,7.74,5.68,"Sala lettura"],[12.99,-12.5,7.16,5.1,"Cucina privata"],[12.35,-7.4,6.01,5.4,"Soggiorno"],[11.63,-2,6.02,3.71,"Camera matrimoniale"],[20.15,-10.9,3.35,1.89,"Guardaroba"],[21.34,-20.82,5.54,4.23,"Atelier"],[26.88,-20.82,4.4,5.21,"Stanza degli ospiti"],[14.78,-23.73,6.56,5.55,"Salone sud"],[21.34,-23.73,5.54,2.91,"Bagno"],[14.78,-28.22,12.1,4.49,"Scala sud"],[14.78,-34.36,6.55,6.14,"Camera sud"],[21.33,-34.36,7.28,6.14,"Biblioteca"],[16.13,-38.04,8.89,3.68,"Sala di musica"],[16.98,-40.61,3.94,2.57,"Servizi"]]]]
const flights=[[0,1,-14.31,-9.35,6.22],[1,2,-14.31,-9.35,6.22],[0,1,17.09,-26.1,7.61],[1,2,17.09,-26.1,7.61]]
const outline=site.anchors.map(([x,z])=>[c*(x-95.49)+s*(z-45.79),c*(z-45.79)-s*(x-95.49)])
const walls=[]
function partition(x,a,b,gap,vertical=true){
  for(const [l,h] of [[a,gap-.92],[gap+.92,b]])if(h>l)walls.push(vertical?[x,(l+h)/2,.18,h-l]:[(l+h)/2,x,h-l,.18])
}
partition(-3,-6.2,0,-3.44)
partition(-8.22,-5.9,0,-3)
partition(-5.9,-11.6,-6.2,-9.44,false)
partition(-15.92,-13.9,-6.3,-10.57)
partition(-20.18,-14,-9.54,-11.58)
partition(-13.91,-20.89,-16.84,-18.64,false)
partition(-11.88,-15.92,-11.9,-13.87,false)
partition(-11.88,-11.9,-6.39,-8.47,false)
partition(-11.94,-1.37,4.79,1.61,false)
partition(4.92,-16.07,-12.48,-14.26)
partition(13.6,-17.42,-12.5,-14.7)
partition(-12.5,13,20.15,16,false)
partition(-7.4,12.46,19.13,14.77,false)
partition(20.15,-11,-8.91,-9.96)
partition(21.34,-20.82,-15.95,-17.12)
partition(26.88,-21.36,-14.63,-18.33)
partition(-18.18,14.78,21.34,18.12,false)
partition(-20.82,21.34,27.12,23.24,false)
partition(-23.73,14.78,26.88,18.28,false)
partition(-28.22,14.78,21.33,16.34,false)
partition(-28.22,21.33,27.87,25.13,false)
partition(21.33,-34.36,-28.22,-31.49)
partition(-34.36,15.5,27.78,20.31,false)
partition(-38.04,16.13,22.9,19.12,false)
const doors=[[0,0],[14.22,2.14]]
const shell=[]
outline.forEach(([x,z],i)=>{
  const [u,v]=outline[(i+1)%outline.length],n=Math.ceil(Math.hypot(u-x,v-z)/.55)
  for(let j=0;j<n;j++){
    const a=x+(u-x)*(j+.5)/n,b=z+(v-z)*(j+.5)/n
    if(doors.every(([p,q])=>Math.hypot(a-p,b-q)>1.47))shell.push([a,b,.57,.51])
  }
})
const furniture=[[1.96,-3.62,1.09,3.21],[-5.65,-1.36,1.75,1.3],[-5.69,-4.8,1.75,1.3],
 [-10.48,-4.37,1.27,.83],[-18.91,-9.52,1.34,1.97],[-22.11,-13.26,1.22,.94],[-19.54,-16.31,1.19,.95],
 [-6.53,-13.61,1.32,1.29],[2.85,-9.16,1.12,3.69],[.74,-15.44,1.32,.71],[9.08,-16.34,2.91,.67],
 [19.53,-16.67,1.22,1.67],[18.47,-9.28,1.88,1.46],[17.19,-3.12,1.41,2.16],[12.52,.37,.92,1.36],
 [24.81,-18.27,1.59,1.64],[29.16,-19.02,2.76,1.21],[16.21,-21.38,1.64,2.17],[25.31,-22.47,1.33,1.18],
 [18.54,-32.96,2.74,1.24],[26.27,-32.03,1.92,2.19],[22.44,-36.21,2.01,2.21],[17.8,-39.65,1.06,.83]]
// Intersect each scan line with the same concave outline used for the shell.
function crossings(z){
  const cuts=[]
  outline.forEach(([x,t],i)=>{
    const [u,v]=outline[(i+1)%outline.length]
    if((t>z)!==(v>z))cuts.push(x+(z-t)*(u-x)/(v-t))
  })
  return cuts.sort((a,b)=>a-b)
}
function grade(x,z,g){
  return x>10?g.delta*Math.max(0,Math.min(1,(z+9.5)/10.8)):0
}
function layout({room,entry,block}){
  for(const [x,z] of doors)entry(x,z,2.16)
  for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
  for(const f of [...walls,...shell])block(...f)


  for(const f of furniture)block(...f,1)
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  const houses=new Set()
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===38)houses.add(h)
  const g={delta:0}
  mount({cells:new Map([[0,{houses}]])},frame,site,layout,(T,root)=>draw(T,root,g))
  for(const h of houses)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=3
    adapt(h.campusArt,frame,g)
  }
}
function adapt(art,frame,g){
  const [a,b]=frame.position(...site.origin.slice(0,2)),X=a+95.49,Z=b+45.79
  const local=(u,v)=>[c*(u-X)+s*(v-Z),c*(v-Z)-s*(u-X)]
  const base=art.interior,blocked=art.blockedAt,plans=art.plans,pt=plans[0]

  for(const [id,y,rs] of levels.slice(1))plans.push({...pt,id,y,floorLabel:id,features:[],doors:[],
    rooms:rs.map(([x,z,w,d,name],k)=>({id:site.id+'-'+id+'-'+k,name,x,z,w,d,kind:'hall'}))})
  for(const [lo,hi,x,z,len] of flights)for(const k of [lo,hi])plans[k].features.push({id:site.id+'-'+x+'-'+z+'-'+lo+'-'+k,
    name:'Scala',kind:'stairs',x:k===lo?x:x+len,z,to:[plans[k===lo?hi:lo].id]})
  let floor,oy
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    const dy=grade(x,z,g)
    if(!(crossings(z).filter(q=>q<x).length%2)&&!doors.some(([a,b])=>Math.abs(x-a)<1.1&&Math.abs(z-b)<.24))return
    y-=dy
    for(const [lo,hi,l,t,len] of flights)if(x>=l&&x<=l+len&&Math.abs(t-z)<1.05){
      const h=levels[lo][1]+(levels[hi][1]-levels[lo][1])*(x-l)/len
      if(Math.abs(y-h)<1.1)return [x<l+len/2?lo:hi,h,'Scala']
    }
    for(const [k,[id,h,rs]] of levels.entries())if(Math.abs(h-y)<1.15){
      const r=rs.find(([l,t,w,d])=>x>=l-.001&&x<=l+w+.001&&z>=t-.001&&z<=t+d+.001)
      return [k,h+dy,r?.[4]??'Passaggio']
    }
  }
  art.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  art.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(r)return {id:plans[r[0]].id,name:site.name,room:r[2],x,z,plans,outline:true,planAngle:Math.atan2(s,c),obstacles:[]}
  }
  art.blockedAt=(u,v)=>{
    const [x,z]=local(u,v)
    if(feet()>2&&doors.some(([a,b])=>Math.abs(x-a)<1.48&&Math.abs(z-b)<.4))return true
    return blocked(u,v)
  }
  art.interior=(h,kit)=>{
    base(h,{...kit,store:null})
    floor=kit.ground(art.door.x,art.door.z)+.05
    const house=h.doors.find(d=>Math.abs(local(d.x,d.z)[0]-14.22)<.1)
    if(house){
      house.y=kit.ground(house.x,house.z)+.05
      g.delta=house.y-floor
    }
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,y,t,kind='roof',extra={}){
      store.add(solid(offset.x+X+c*x-s*z,offset.z+Z+s*x+c*z,w/2,d/2,-Math.atan2(s,c),
        oy+floor+y-t,oy+floor+y,kind,{noGrip:true,...extra}))
    }
    for(const f of [...walls,...shell])hit(...f,11.4,14,'smooth')

    for(const [x,z] of doors)hit(x,z,2.4,.26,11.4+grade(x,z,g),11.4-2.74,'smooth')
    for(const [k,[id,y,rs]] of levels.entries()){
      for(const f of furniture)if(rs.some(([l,t,w,d])=>f[0]>=l&&f[0]<=l+w&&f[1]>=t&&f[1]<=t+d))hit(...f,y+1+grade(f[0],f[1],g),1,'smooth')
      slabs(k,(x,z,w,d)=>{
        hit(x,z,w,d,y+grade(x,z,g),.24,'roof',x>10&&z> -9.5?{stair:true,sampleTop:(u,v)=>oy+floor+y+grade(...local(u-offset.x,v-offset.z),g)}:{})
      })
    }
    for(const [lo,hi,x,z,len] of flights){
      const y=levels[lo][1],h=levels[hi][1]-levels[lo][1]
      for(let j=0;j<32;j++)hit(x+len*(j+.5)/32,z,len/32,2.1,y+h*(j+1)/32,.32,'smooth',
        {stair:true,sampleTop:(u,v)=>oy+floor+y+h*(local(u-offset.x,v-offset.z)[0]-x)/len})
    }
  }
}
function slabs(k,add){
  for(let i=0;i<143;i++){
    const z=-43.39+(i+.5)*.325,cuts=crossings(z)
    for(let j=0;j<cuts.length;j+=2){
      const l=cuts[j],r=cuts[j+1]
      const gap=flights.find(([lo,hi,x,t])=>hi===k&&Math.abs(t-z)<1.09&&x>=l&&x<r)
      for(const [a,b] of gap?[[l,gap[2]],[gap[2]+gap[4],r]]:[[l,r]])if(b>a+.01)add((a+b)/2,z,b-a,.325)
    }
  }
}
function draw(T,root,g){


  let seed=601
  const parts=[],p=new T.Object3D()
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  const pick=a=>a[Math.floor(rnd()*a.length)]
  const tile=[0x955338,0x9f5e42,0xaf704f,0x965337],cream=0xdcc29c,stone=0xc3ae92,wood=0x613924
  function box(x,y,z,w,h,d,tint,roll=0,yaw=0,pitch=0){
    p.position.set(x,y+grade(x,z,g),z);p.rotation.set(pitch,yaw,roll,'YXZ')
    p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),tint])
  }
  function arch(x,y,z,r,t,angle=0){
    for(let j=0;j<23;j++){
      const a=Math.PI*(j+.5)/23,u=(r+t/2)*Math.cos(a)
      box(x+u*Math.cos(angle),y+(r+t/2)*Math.sin(a),z-u*Math.sin(angle),t,(r+t/2)*.141,.371,cream,a,angle)
    }
  }
  const glass=new T.MeshBasicMaterial({color:0x9dc0cf,transparent:true,opacity:.16,depthWrite:false,side:T.DoubleSide,forceSinglePass:true})
  const ivory=0xf7ecd8,oxblood=0x66232c
  function chair(x,z,q,color){
    box(x,.455,z,.386,.061,.41,color)
    for(const d of [-.17,.17]){
      box(x+q*.177,.46,z+d,.035,.92,.033,color)
      box(x-q*.177,.225,z+d,.035,.449,.033,color)
    }
    for(let i=0;i<3;i++)box(x+q*.177,.68+i*.097,z,.039,.068,.36,color)
  }
  const lime=[0xa28b71,0xc2ad8b,0x8f7961,0xac9c82,0x938373]
  outline.forEach(([x,z],i)=>{
    const [u,v]=outline[(i+1)%outline.length],L=Math.hypot(u-x,v-z),yaw=-Math.atan2(v-z,u-x)
    const at=(a,b)=>[x+(u-x)*a/L+(v-z)*b/L,z+(v-z)*a/L-(u-x)*b/L]
    function span(a,b,y,h,t,col,off=0){
      const [p,q]=at((a+b)/2,off)
      box(p,y,q,b-a+.005,h,t,col,0,yaw)
    }
    for(let j=0;j<L;j+=.5)span(j,Math.min(j+.5,L),-2.99,6,.47,stone)
    const edges=(i===1||i===34)?[0,L]:Array.from({length:Math.ceil(L/4.2)+1},(_,j)=>L*j/Math.ceil(L/4.2))
    span(0,L,11.04,.85,.42,stone)
    span(0,L,11.25,.17,.88,wood)
    for(let j=0;j<L;j+=.28)span(j,j+.26,11.37,.133,.91,pick(tile))
    for(let j=1;j<edges.length;j++){
      const l=edges[j-1],r=edges[j],t=(l+r)/2
      for(let k=0;k<3;k++){
        const gate=!k&&(i===1||i===34),y=k*3.65
        const opening=gate?2.16:r-l>2.51?.91:0
        const low=gate?0:1.07,high=gate?2.74:2.58
        function masonry(a,b){
          if(b-a<.01)return
          span(a,b,y+1.825,3.65,.37,0x786952)
          for(let row=0;row<12;row++){
            for(let p=a;p<b;){
              const end=Math.min(b,p+.39+rnd()*.53)
              span(p,end-.013,y+(row+.5)*3.65/12,.29,.09,pick(lime),.211+rnd()*.029)
              p=end
            }
          }
        }
        if(!opening){masonry(l,r);continue}
        const left=t-opening/2,right=t+opening/2
        masonry(l,left);masonry(right,r)
        span(left,right,y+(high+3.65)/2,3.65-high,.38,stone)
        const [a,b]=at(t,.28)
        for(let h=0;h<17;h++){
          const angle=(h+.5)*Math.PI/17
          const [p,q]=at(t+(opening/2+.105)*Math.cos(angle),.28)
          box(p,y+high+opening*.32*Math.sin(angle),q,.2,.105+opening*.06,.21,pick(lime),angle,yaw)
        }
        for(const edge of [left,right])span(edge-.08,edge+.08,y+(high+low)/2,high-low,.51,stone)
        if(gate)continue
        span(left,right,y+low/2,low,.4,stone)
        span(left-.1,right+.1,y+low,.12,.65,cream)
        for(let v=-2;v<=2;v++)span(t+v*.175-.016,t+v*.175+.016,y+1.83,1.5,.06,0x44382d,.2)
        const win=new T.Mesh(new T.BoxGeometry(opening,high-low,.026),glass)
        win.position.set(a,y+(high+low)/2+grade(a,b,g),b);win.rotation.y=yaw;win.userData.glass=true;root.add(win)
      }
    }
  })
  const roof=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,-z)))
  const cap=new T.Mesh(new T.ShapeGeometry(roof),new T.MeshStandardMaterial({color:0x975336,side:T.DoubleSide}))
  cap.rotation.x=-Math.PI/2;cap.position.y=11.29;root.add(cap)
  for(const [x,z,w,d] of walls)box(x,5.47,z,w,10.94,d,cream)
  for(const [k,[id,y,rs]] of levels.entries()){
    slabs(k,(x,z,w,d)=>{
      box(x,y-.145,z,w,.28,d,0xbda181)
      const n=Math.ceil(w/.94),m=Math.ceil(d/.62)
      for(let j=0;j<n;j++)for(let l=0;l<m;l++)box(x-w/2+(j+.5)*w/n,y-.027,z-d/2+(l+.5)*d/m,w/n-.01,.054,d/m-.01,pick(k?tile:[0x927457,0x866d52,0xa2815e,0x9b8065]))
      if(!flights.some(f=>Math.abs(z-f[3])<1.21))for(let u=Math.ceil((x-w/2+.07)/1.58)*1.58;u<x+w/2-.07;u+=1.58)box(u,y+3.33,z,.17,.22,d+.003,wood)
    })
    for(const [j,[x,z,w,d]] of furniture.entries()){
      if(!k&&j===0){
        box(x,.53,z,w,1.06,d,wood)
        box(x,1.13,z,w+.09,.14,d+.13,ivory)
        box(x,1.44,z-.89,.68,.51,1.01,0x5d605b)
        for(let t=0;t<6;t++){
          box(x-.21,1.27,z+.25+t*.184,.12,.15,.12,ivory)
          box(x+.88,1.58,z-.7+t*.284,.15,.62,.14,pick([0x564333,0x504837,0x436048]))
        }
        for(let i=0;i<10;i++)box(x-.56,.53,z-1.42+i*.31,.037,.92,.27,0x88583b)
        continue
      }
      if(!k&&(j===1||j===2)){
        box(x,.4,z,.19,.8,.19,wood)
        box(x,.79,z,1.09,.077,1.07,ivory)
        for(const q of [-1,1]){
          chair(x+q*.78,z,q,wood)
          box(x+.32*q,.89,z,.17,.12,.16,ivory)
        }
        continue
      }
      box(x,y+.42,z,w,.84,d,wood)
      box(x,y+.88,z,w+.058,.093,d+.052,cream)
      if(k&&[5,7,13,20,21].includes(j)){
        box(x,y+1,z,w,.21,d,0x884c32)
        box(x,y+1.17,z-d*.31,w*.72,.13,d*.25,ivory)
      }else for(let t=0;t<5;t++)box(x+(t-2)*w*.15,y+1.05,z,.104,.25,.18,pick(tile))
    }
  }
  // Original ceramic roundels echo the octagonal rim of the nearby well.
  for(let i=0;i<5;i++){
    const z=-10.84+.82*i
    for(let t=0;t<8;t++){
      const a=t*Math.PI/4
      box(3.48,1.91+.22*Math.sin(a),z+.22*Math.cos(a),.09,.17,.129,t%2?0xb58034:0x34616b,0,0,-a)
    }
  }
  for(let j=0;j<22;j++){
    const x=-2.52+j*.24
    box(x,2.99,.86,.241,.059,1.33,j%2?ivory:0xddc593,0,0,.21)
    box(x,2.76,1.51,.24,.19,.043,j%2?ivory:0xddc593)
  }
  if(typeof document!=='undefined'){
    const cv=document.createElement('canvas');cv.width=904;cv.height=136
    const ctx=cv.getContext('2d');ctx.fillStyle='#432d21';ctx.fillRect(0,0,904,136)
    ctx.fillStyle='#f1dda7';ctx.font='bold 64px serif';ctx.textAlign='center';ctx.fillText('CAFFÈ TORRE GUELFA',452,91,865)
    const tex=new T.CanvasTexture(cv);tex.colorSpace=T.SRGBColorSpace
    const sign=new T.Mesh(new T.PlaneGeometry(3.52,.492),new T.MeshBasicMaterial({map:tex}))
    sign.position.set(0,3.48,.31);root.add(sign)
  }
  for(const [lo,hi,x,z,len] of flights){
    const y=levels[lo][1],h=levels[hi][1]-y
    for(let j=0;j<32;j++){
      box(x+len*(j+.5)/32,y+h*(j+1)/32-.095,z,len/32,.19,2.09,stone)
      if(!(j%4))box(x+len*(j+.5)/32,y+h*(j+1)/32+.45,z-.98,.08,.91,.08,wood)
    }
    box(x+len/2,y+h/2+.94,z-.98,Math.hypot(len,h),.093,.086,wood,Math.atan2(h,len))
  }
  for(const [x,z] of doors)for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)box(x+j*.36,-.06,z+i*.27,.355,.11,.265,pick([0x988578,0x9c8c78,0xa38f76]))
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.94}),parts.length)
  parts.forEach(([m,color],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(color))})
  root.add(mesh)
}
