// Adrianou 50. © OpenStreetMap contributors w223578279 and n3793382442 / n6472139373.
// Oggi Andrianou storefront and 30s Magazine Monastiraki gelato photos. Private rooms and stair positions inferred.
import {mount} from '../tuscanVisit.js'
import {bindVisitSlab} from '../terrain.js'
import {G} from '../../../../core.js'
const s=-.249,c=-Math.sqrt(1-s*s)
const site={id:'w223578279',name:'DaVinci Gelato & Oggi',height:8.43,
 origin:[37.9757063,23.7250676,c,s],shift:[-2.66,-3.19],
 anchors:[[5.58,-1.07],[1.81,11.64],[-14.19,7.4],[-10.9,-5.31]],
 source:'https://www.lartecono.com/el/contact'}
const levels=[["G",0,[[-8.18,-8.94,2.04,8.94,"Gelateria stair"],[-6.14,-4.18,6.14,4.18,"DaVinci Gelato"],[-6.14,-8.94,6.14,4.76,"Cone counter"],[-8.18,-13.06,4.09,4.12,"Cold room"],[-4.09,-13.06,4.09,4.12,"Gelato kitchen"],[0,-4.18,6.14,4.18,"Oggi"],[0,-8.94,6.14,4.76,"Cosmetics aisles"],[6.14,-8.94,2.04,8.94,"Shop stair"],[0,-13.06,4.09,4.12,"Receiving"],[4.09,-13.06,4.09,4.12,"Stockroom"]]],["1",4.01,[[-8.18,-8.94,2.04,8.94,"East landing"],[-6.14,-4.18,6.14,4.18,"Sitting room"],[-6.14,-8.94,6.14,4.76,"Dining room"],[-8.18,-13.06,4.09,4.12,"Bedroom"],[-4.09,-13.06,4.09,4.12,"Kitchen"],[0,-4.18,6.14,4.18,"Balcony room"],[0,-8.94,6.14,4.76,"Office"],[6.14,-8.94,2.04,8.94,"West landing"],[0,-13.06,4.09,4.12,"Staff room"],[4.09,-13.06,4.09,4.12,"Washroom"]]]]
const {PI,abs,sin,cos}=Math,sides=[-1,1],steps=sides.map(q=>[q*7.09,0,-1.86,4.01,-7.13,1.74])
const decks=[[0,-6.53,16.36,13.06,0],[0,-.93,16.36,1.86,4.01],[0,-4.495,12.28,5.27,4.01],[0,-10.095,16.36,5.93,4.01]]
const walls=[],blue=0x38505a,white=0xf5ede2,plaster=0xf4deb9,coffee=0x513327,leaf=0x476d3f
function wall(x,z,w,d,b=0,h=8.08,t=plaster){walls.push([x,z,w,d,b,h,t])}
wall(0,-6.53,.22,13.06)
wall(0,-12.95,16.36,.22)
for(const [a,b] of [[-8.18,-5.24],[-2.94,1.29],[3.29,4.94],[6.94,8.18]])wall((a+b)/2,-.12,b-a,.24)
wall(0,-.12,16.36,.24,3.03,5.05)
for(const q of sides){
 wall(q*8.07,-6.53,.22,13.06)
 wall(q*6.14,-4.49,.13,5.27,0,5.06,coffee)
 wall(q*7.06,-7.18,1.94,.1,0,3.97,coffee)
 wall(q*4.09,-11,.15,4.12)
 for(const [a,b] of [[0,1.18],[2.95,5.24],[7,8.18]])wall(q*(a+b)/2,-8.94,b-a,.16)
 for(const y of [0,4.01])for(const x of [1.99,6.14])wall(q*x,-12.25,2.77,.83,y,.91,coffee)
 wall(q*1.04,-5.66,1.3,1.98,4.01,.79,coffee)
}
wall(-1.64,-4.7,1.31,6.17,0,.97,blue)
wall(-5.93,-4.39,.37,4.96,0,.57,coffee)
wall(.39,-4.49,.51,6.58,0,1.97,blue)
wall(4.12,-4.9,.78,4.65,0,1.37,blue)
wall(1.1,-1.22,.68,1.51,0,.97,coffee)
wall(-5.18,-2.69,.94,1.58,4.01,.51,coffee)
wall(5.18,-2.69,.94,1.58,4.01,.51,coffee)
function layout({entry,room}){
 entry(-4.09,0,2.3);entry(2.29,0,2);entry(5.94,0,2)
 for(const [x,z,w,d,n] of levels[0][2])room(n,x+w/2,z+d/2,w,d)
}
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const hosts=new Set(),env={}
  for(const cell of data.cells.values())for(const h of cell.houses)if(h.rim?.[0]?.length===4)hosts.add(h)
  mount({cells:new Map([[0,{houses:hosts}]])},frame,site,layout,(T,root)=>draw(T,root,env))
  for(const h of hosts)if(h.campusArt?.id===site.id&&h.campusArt.plans.length===1){
    h.levels=2
    adapt(h.campusArt,frame,env)
  }
}
function adapt(a,frame,g){
  const [ax,az]=frame.position(...site.origin.slice(0,2)),X=ax+site.shift[0],Z=az+site.shift[1]
  const local=(x,z)=>[c*(x-X)+s*(z-Z),c*(z-Z)-s*(x-X)]
  const world=(x,z)=>[X+c*x-s*z,Z+s*x+c*z]
  const base=a.interior,render=a.drawElevation,plans=a.plans
  for(const [id,y,rooms] of levels.slice(1))plans.push({...plans[0],id,y,floorLabel:id,doors:[],features:[],footprints:[],
    rooms:rooms.map(([x,z,w,d,name],j)=>({id:site.id+'-'+id+'-'+j,name,x,z,w,d,kind:'hall'}))})
  for(const [k,[x,y,z,h,b]] of steps.entries())for(const n of [0,1])plans[n].features.push({id:site.id+'-flight-'+k+'-'+n,name:'Stairs',kind:'stairs',x,z:n===0?z:b,to:[plans[n===0?1:0].id]})
  let floor,oy=0
  const feet=()=>(G.player?.pos?.y??floor+oy)-oy-floor
  function deck(x,z,y){
    for(const [k,[u,l,t,h,b,w]] of steps.entries())if(abs(u-x)<w/2&&z<=t&&z>=b){
      const r=(z-t)/(b-t),v=l+r*(h-l)
      if(abs(y-v)<1.13)return [r<.5?0:1,v]
    }
    for(const [u,t,w,d,h] of decks)if(abs(x-u)<=w/2&&abs(z-t)<=d/2&&abs(y-h)<1.19)return [h===0?0:h<5?1:2,h]
  }
  a.walkAt=(u,v)=>{
    if(floor==null)return
    const r=deck(...local(u,v),feet())
    if(r)return floor+r[1]
  }
  a.mapAt=(u,v,y)=>{
    const [x,z]=local(u,v),r=deck(x,z,y-.05)
    if(!r)return
    const p=plans[r[0]],room=p.rooms.find(o=>x>=o.x&&x<=o.x+o.w&&z>=o.z&&z<=o.z+o.d)
    return {name:site.name,id:p.id,plans,x,z,room:room?.name??'Stairs',planAngle:Math.atan2(s,c),obstacles:[]}
  }
  a.blockedAt=(u,v)=>{
    const [x,z]=local(u,v),y=feet()
    return walls.some(([l,t,w,d,b,h])=>abs(x-l)<w/2&&abs(z-t)<d/2&&b+h>y+.36&&b<y+1.74)
  }
  a.interior=(house,kit)=>{
    base(house,{...kit,store:null})
    floor=kit.ground(...world(-4.09,0))+.05;g.ground=kit.ground
    const {offset,store,solid}=kit
    oy=offset?.y??0
    if(!store||!offset)return
    function hit(x,z,w,d,b,h,extra={}){
      const [u,v]=world(x,z)
      store.add(solid(offset.x+u,offset.z+v,w/2,d/2,-Math.atan2(s,c),oy+floor+b,oy+floor+b+h,'smooth',{noGrip:true,...extra}))
    }
    for(const [x,z,w,d,y,h] of walls)hit(x,z,w,d,y,h)
    for(const [x,z,w,d,y] of decks)hit(x,z,w,d,y-.22,.22)
    for(const [x,y,z,h,t,w] of steps)for(let k=0;k<32;k++)
      hit(x,z+(t-z)*(k+.5)/32,w,(z-t)/32,y+(h-y)*(k+1)/32-.32,.32,{stair:true,
        sampleTop:(u,v)=>oy+floor+y+(h-y)*(local(u-offset.x,v-offset.z)[1]-z)/(t-z)})
  }
  a.drawElevation=(house,kit)=>{
    if(!kit.i){
      const release=bindVisitSlab(g.ground,kit.parent,[X,Z,c,-s],[[-8.18,8.18,0,13.06]])
      kit.parent.addEventListener('removed',function retire(){release?.();this.removeEventListener('removed',retire)})
    }
    return render(house,kit)
  }
}
function draw(T,root,g){
  const p=new T.Object3D(),parts=[],cream=0xf2dfbb,stone=0xc6b093,wood=0x67462f,terra=0x995338,ink=0x3c3030,gold=0xb28247
  let seed=900
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296
  function box(x,y,z,w,h,d,t,roll=0,yaw=0,pitch=0){
    p.position.set(x,y,z);p.rotation.set(pitch,yaw,roll,'YXZ');p.scale.set(w,h,d);p.updateMatrix()
    parts.push([p.matrix.clone(),t])
  }
  const red=0xa4432c,lemon=0xf0c54f,berry=0x9d325a,olive=0x6b8b37
  const palette=[red,lemon,blue,white,olive,berry,cream]
  function sign(x,y,z,w,h,word,bg,fg){
    if(typeof document==='undefined')return
    const cv=document.createElement('canvas');cv.width=768;cv.height=230
    const a=cv.getContext('2d');a.fillStyle=bg;a.fillRect(0,0,768,230)
    a.fillStyle=fg;a.textAlign='center';a.font=word==='oggi'?'158px sans-serif':'bold 104px serif';a.fillText(word,384,157,712)
    const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
    const mesh=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
    mesh.position.set(x,y,z);root.add(mesh)
  }
  for(const [x,z,w,d,b,h,col] of walls)box(x,b+h/2,z,w,h,d,col)
  for(const [x,z,w,d,b] of decks){
    box(x,b-.135,z,w,.25,d,stone)
    const n=Math.ceil(w/(b?.29:.48)),m=Math.ceil(d/(b?1.92:.87))
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){
      const u=x+w*((i+.5)/n-.5),v=z+d*((j+.5)/m-.5)
      box(u,b-.008,v,w/n-.008,.025,d/m-.009,b?(rnd()<.45?wood:0x805238):u>0?0xafa89d:[0xb08058,0x937257,0xad8f72][Math.floor(rnd()*3)])
    }
  }
  // Rusticated shop fronts, twin black fascia signs, iron balcony and stone corbels.
  box(0,8.14,-6.54,16.68,.217,13.48,cream)
  for(let j=0;j<77;j++)box(j*.214-8.13,8.317,-6.54,.201,.139,13.45,j%3?terra:0xb76946)
  for(const y of [.47,3.88,4.03,7.81,8.01]){
    if(y>.5)box(0,y,.06,16.49,.139,.32,white)
    for(const [u,v] of [[-8.18,-5.24],[-2.94,1.29],[3.29,4.94],[6.94,8.18]]){
      box((u+v)/2,.269,.04,v-u,.54,.126,stone)
      for(let k=0;k<6;k++)box((u+v)/2,.6+k*.523,.032,v-u,.028,.071,0xbca78b)
    }
  }
  for(let i=-39;i<=39;i++)box(i*.208,3.74,.11,.102,.139,.18,white)
  for(const x of [-6.61,-4.09,-1.57,1.57,4.09,6.61]){
    box(x,5.88,.072,1.41,2.82,.17,blue)
    for(const q of sides){
      box(x+q*.765,5.88,.112,.12,2.91,.179,white)
      box(x+q*.34,5.88,.179,.05,2.78,.075,white)
    }
    box(x,6.39,.169,1.49,.086,.078,white)
    box(x,7.36,.113,1.83,.177,.318,white)
    box(x,5.98,-.267,1.32,2.36,.14,blue)
  }
  for(const q of sides){
    const x=4.09*q
    box(x,4.23,.53,4.74,.18,1.17,stone)
    for(const n of [-1.86,-1.21,1.21,1.86])box(x+n,4.028,.48,.176,.264,1.16,stone,0,0,.24)
    for(const h of [4.34,5.34])box(x,h,1.094,4.72,.071,.081,white)
    for(let i=-10;i<=10;i++)for(const t of sides)box(x+i*.217,4.84,1.094,.031,1.06,.032,white,t*.366)
    for(const t of sides)for(let j=0;j<6;j++)box(x+2.32*t,4.84,.12+j*.192,.031,1.06,.043,white)
    for(let j=0;j<22;j++)box(q*7.09,(j+1)*4.01/22-.094,-1.86-(j+.5)*5.27/22,1.75,.195,.245,wood)
    for(const u of [1.99,6.14])for(const b of [0,4.01]){
      box(q*u,b+.94,-12.25,2.88,.089,.874,white)
      for(let i=0;i<6;i++)box(q*u-.93+i*.361,b+1.13,-12.34,.312,.309,.326,b?blue:stone)
    }
    box(q*5.19,4.69,-2.69,.93,.342,1.61,q<0?berry:blue)
    box(q*5.58,5,-2.69,.18,.76,1.62,cream)
    for(const v of [-1,1])box(q*5.1,4.94,-2.7+v*.49,.47,.29,.46,white,0,.36)
    box(q*1.04,4.84,-5.66,1.39,.069,2.02,cream)
    box(q*1.04,5,-5.66,.31,.28,.32,blue)
    for(let j=0;j<5;j++)box(q*1.04+.15*cos(j),5.33,-5.66+.16*sin(j),.1,.49,.09,leaf,.37*j)
    for(let i=0;i<8;i++)box(q*4.09+(i-3.5)*.48,-.086,.32,.472,.18,.613,stone)
  }
  for(const x of [-4.09,2.29,5.94]){
    const w=x<0?2.37:2.09
    box(x,3.387,.066,w,.697,.156,x<0?coffee:ink)
    sign(x,3.39,.151,w-.08,.658,x<0?'DaVinci':'oggi',x<0?'#513327':'#242935','#fff5df')
    for(const q of sides)box(x+q*(w/2-.02),1.54,.068,.108,3.08,.12,x<0?wood:blue)
  }
  // Bench, stock racks and rows of coloured packages behind the street windows.
  box(7.03,.45,.89,1.52,.116,.51,wood)
  for(const x of [6.44,7.61])box(x,.207,.89,.126,.42,.45,wood)
  for(const [x,z,rows,n] of [[.739,-4.51,5,22],[4.12,-4.9,4,16]]){
    for(let j=0;j<rows;j++){
      box(x,.33+j*.401,z,.78,.053,n*.271,white)
      for(let i=0;i<n;i++){
        const y=.49+j*.401,u=z+(i-n/2+.5)*.271
        box(x,y,u,.72,.224+.07*rnd(),.225,palette[(j+2*i)%7])
        box(x,y+.011,u,.734,.058,.19,cream)
      }
    }
  }
  for(let j=0;j<14;j++){
    const z=-3.02-j*.277
    box(4.12,1.97,z,.124,.183,.165,palette[j%7])
    box(4.12,2.096,z,.088,.069,.084,gold)
    box(4.12,2.155,z,.124,.052,.117,ink)
  }
  for(const z of [-3.09,-5.87]){
    box(6.03,1.73,z,.137,1.51,1.12,gold)
    box(5.95,1.73,z,.057,1.38,1,0x90afbb)
    for(const q of sides)for(let j=0;j<6;j++)box(5.92,1.16+.23*j,z+q*.512,.086,.078,.076,0xffedc6)
  }
  box(1.1,1.27,-1.16,.34,.407,.44,blue)
  // Wall clock, tiled serving wall and backlit chocolate bins.
  for(let j=0;j<11;j++)for(let i=0;i<23;i++)box(-.143,.183+j*.309,-.397-i*.363,.08,.298,.354,j%3?white:0xe4dac5)
  for(let i=0;i<24;i++){
    const a=i*PI/12
    box(-4.08+.63*sin(a),2.37+.63*cos(a),-8.792,.182,.12,.17,wood,-a)
    box(-4.08,2.37,-8.792,1.19,.105,.081,white,a)
    if(i%2===0)box(-4.08+.493*sin(a),2.37+.493*cos(a),-8.706,.033,.114,.052,ink,-a)
  }
  box(-4.08,2.165,-8.677,.043,.428,.055,ink);box(-3.947,2.48,-8.681,.046,.345,.052,ink,-.84)
  for(let j=0;j<4;j++)for(let i=0;i<8;i++){
    const z=-4.76-i*.389,y=1.21+j*.406
    box(-.357,y,z,.391,.061,.397,wood)
    box(-.36,y+.161,z,.24,.262,.234,j%2?coffee:cream)
    box(-.36,y+.299,z,.254,.04,.25,ink)
  }
  // Two rows of frozen flavours with spatulas, dipped cones and label clips.
  box(-1.64,.997,-4.7,1.4,.071,6.28,white)
  for(let i=0;i<11;i++)for(const q of sides){
    const z=-2.11-i*.514,x=-1.64+q*.32
    box(x,1.071,z,.597,.115,.479,stone)
    const col=[0xf1c883,0x947051,0xb5c170,0xbb5375,0x674237,0xffeec8][(i+q+1)%6]
    for(let j=-2;j<=2;j++)box(x,1.158+.038*rnd(),z+j*.078,.525,.122,.083,col,rnd()*.13)
    box(x,1.33,z,.035,.36,.064,white,.24)
    box(x-.206,1.32,z+.106,.04,.101,.182,ink)
  }
  for(const z of [-1.69,-4.7,-7.71])box(-2.19,1.33,z,.041,.654,.059,blue,.32)
  box(-2.07,1.643,-4.7,.08,.074,6.17,white)
  for(let i=0;i<8;i++){
    const z=-2.2-i*.321
    for(let j=0;j<7;j++)box(-1.24,1.48+j*.042,z,.062+j*.024,.043,.061+j*.024,j===6?coffee:gold,0,.41)
    for(let t=0;t<9;t++)box(-1.24+.101*cos(t),1.751,z+.099*sin(t),.032,.045,.029,i%2?lemon:cream,t)
  }
  for(const x of [-6.69,.42]){
    box(x,.32,.67,.53,.63,.55,coffee);box(x,1.01,.67,.091,1.67,.079,wood)
    for(let j=0;j<39;j++)box(x+.78*rnd()-.39,1.47+.9*rnd(),.69+.81*rnd()-.405,.258,.269,.236,j%2?leaf:olive,j,rnd())
  }
  const mesh=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial({roughness:.93}),parts.length)
  parts.forEach(([m,t],i)=>{mesh.setMatrixAt(i,m);mesh.setColorAt(i,new T.Color(t))})
  root.add(mesh)
}
