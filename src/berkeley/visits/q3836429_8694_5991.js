// Piazza del Duomo, San Gimignano. OSM contributors w182503886.
// Commons San_gimignano_piazza_duomo_loggia_01, _02 and piazza_duomo_01.
// Two round arches on the square, third on the east return. Rib vaults,
// eaves and painted lunette interpreted from photographs, dimensions fitted.
import {mount} from '../tuscanVisit.js'
const site={
  id:'q3836429',name:'Loggia del Comune',source:'https://www.openstreetmap.org/way/182503886',
  origin:[43.4678131,11.04293975,-.996382,-.08499],height:10.94,shift:[30.76,21.88],
  // Use the four corners. The shared rear-edge point disappears at tile precision.
  anchors:[[24.008,17.264],[37.597,18.423],[38.471,26.113],[23.198,25.794]]
}
export function apply(data,frame,key,i,j){
  if(i!==8694||j!==5991)return
  mount(data,frame,site,layout,buildModel)
  for(const cell of data.cells.values())for(const h of cell.houses){
    const art=h.campusArt
    if(art?.id!==site.id)continue
    const plan=art.plans[0]
    plan.doors[2]=[-6.85,0,0,5.9]
    const interior=art.interior
    art.interior=(host,kit)=>{
      const n=host.doors.length
      interior(host,kit)
      host.doors[n+2].normal=host.doors[n].normal-Math.PI/2
    }
    return
  }
}
function layout({entry,room,block}){
  entry(-3.23,4,5.23)
  entry(3.23,4,5.23)
  entry(-6.85,0,5.9)
  room('Arcata orientale',-3.425,0,6.85,8)
  room('Campata della Madonna',3.425,0,6.85,8)
  block(0,-3.63,13.7,.74)
  block(6.38,0,.94,8)
  block(-6.32,3.44,1.06,1.12)
  block(0,3.44,1.15,1.12)
  block(5.67,-.15,.42,4.17,.48)
  block(2.34,-3.04,4.51,.41,.48)
}
export function buildModel(T,root){
  const {PI,sin,cos,sqrt,abs}=Math
  let seed=3836429
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const ash=['#ad9679','#b29b80','#b9a487','#c1b092','#b59c79','#b69e82','#c6b597']
  const pale=['#d5c39f','#cdb89a','#c6ad8c','#d1bd9d']
  const pick=(a=ash)=>a[Math.floor(rand()*a.length)]
  const matrix=[],colors=[],o=new T.Object3D()
  function box(x,y,z,w,h,d,t,rz=0,rx=0){
    o.position.set(x,y,z);o.scale.set(w,h,d);o.rotation.set(rx,0,rz)
    o.updateMatrix();matrix.push(...o.matrix.elements);colors.push(...new T.Color(t).toArray())
  }
  const points=[],tints=[]
  function quad(a,b,c,d,t){
    const col=new T.Color(t)
    for(const p of [a,b,c,a,c,d]){points.push(...p);tints.push(col.r,col.g,col.b)}
  }
  const mortar='#8b795f',spring=5.31
  box(0,-1.17,0,13.7,2.28,8,'#796b58')
  // Warm flagstones with staggered joints, piers and benches.
  for(let j=0;j<16;j++)for(let x=-6.85;x<6.847;){
    const l=Math.min(6.85-x,x===-6.85&&j%2?.44:.95)
    box(x+l/2,-.04,j*.5-3.75,l-.007,.085,.493,pick(['#a28269','#aa8970','#ab8b73','#a68a72']))
    x+=l
  }
  box(0,5,-3.63,13.7,10,.74,mortar)
  box(6.38,5,0,.94,10,8,mortar)
  for(let j=0;j<29;j++){
    const y=.171+j*.345
    for(let x=-6.85;x<6.84;){
      const l=Math.min(6.85-x,.41+rand()*.75)
      box(x+l/2,y,-3.251,l-.009,.332,.048+rand()*.032,pick());x+=l
    }
    for(let z=-3.24;z<3.99;){
      const l=Math.min(4-z,.44+rand()*.61)
      box(5.903,y,z+l/2,.058,.333,l-.011,pick());z+=l
    }
  }
  for(const x of [-6.32,0,6.36]){
    for(let j=0;j<15;j++)box(x,.173+j*.347,3.44,x===0?1.15:1.04,.346,1.118,pick())
    for(const [y,w,h] of [[.14,1.27,.28],[4.97,1.24,.115],[5.08,1.37,.117],[5.22,1.46,.17]])
      box(x,y,3.44,w,h,w,pick(pale))
  }
  for(const [x,z,w,d] of [[5.67,-.15,.42,4.17],[2.34,-3.04,4.51,.41]]){
    box(x,.205,z,w*.79,.41,d*.89,mortar)
    box(x,.437,z,w,.086,d,pick(pale))
  }
  // Radial voussoirs, intrados, thin archivolt and filled spandrels.
  function arch(x,z,r,side){
    const pt=(a,R,f,top=false)=>[x+(side?-f:R*cos(a)),top?9.56:spring+R*sin(a),z+(side?R*cos(a):f)]
    for(let j=0;j<36;j++){
      const a=j*PI/36,b=(j+1)*PI/36
      quad(pt(a,r,-.57),pt(b,r,-.57),pt(b,r,.57),pt(a,r,.57),pick())
      for(const f of [-.57,.57]){
        quad(pt(a,r,f),pt(b,r,f),pt(b,r+.53,f),pt(a,r+.53,f),pick(pale))
        quad(pt(a,r+.53,f),pt(b,r+.53,f),pt(b,r+.53,f,true),pt(a,r+.53,f,true),pick())
        const s=f*1.05
        quad(pt(a,r+.55,s),pt(b,r+.55,s),pt(b,r+.634,s),pt(a,r+.634,s),pick(pale))
      }
    }
  }
  arch(-3.19,3.44,2.617,false);arch(3.19,3.44,2.617,false)
  arch(-6.32,-.118,3.045,true)
  // Two intersecting barrels per bay. Clay soffits meet along diagonal ribs.
  for(const x of [-3.16,3.16]){
    const pt=(i,j)=>[x+3.16*i,spring+3.12*sqrt(Math.max(0,1-Math.min(i*i,j*j))),.06+3.39*j]
    for(let i=-12;i<12;i++)for(let j=-12;j<12;j++){
      const u=i/12,v=j/12,s=1/12
      quad(pt(u,v),pt(u+s,v),pt(u+s,v+s),pt(u,v+s),pick(['#9a6240','#915c41','#9d684a','#9a6246']))
    }
    for(const a of [-1,1])for(const b of [-1,1])for(let j=0;j<22;j++){
      const p=t=>pt(a*sin(t*PI/44),b*sin(t*PI/44))
      const u=p(j),v=p(j+1)
      const edge=(q,k)=>[q[0]+k*.085,q[1]-.103,q[2]-a*b*k*.084]
      quad(edge(u,-1),edge(u,1),edge(v,1),edge(v,-1),'#6c4634')
    }
  }
  box(0,9.5,0,13.74,.28,8.03,mortar)
  for(let j=0;j<6;j++)for(let k=0;k<4;k++)
    box(-6.2+2.47*j,8.656+k*.211,4.042+k*.086,.32+k*.044,.221,.32+.19*k,'#604534')
  const mid=9*.488-4.21
  box(0,10.03-.116*mid,mid,14.92,.174,.557+18*.488*Math.hypot(1,.116),"#78442c",0,Math.atan(.116))
  for(let j=0;j<19;j++){
    const z=j*.488-4.21
    for(let i=0;i<51;i++)box(i*.289-7.23,10.14-.116*z,z,.127,.11,.535,pick(['#ad6241','#a55c39','#925135']),0,.115)
  }
  box(0,9.41,4.86,14.97,.19,.18,'#533a2c')
  // Fragmentary Marian lunette with the flanking saints, above a marble tablet.
  box(5.816,1.76,-.11,.096,1.69,1.88,'#d0bfa1')
  for(let j=0;j<11;j++)box(5.759,2.31-j*.109,-.11,.014,.019,1.18-.34*(j%3),'#88745d')
  const wall=5.828
  function paint(z,y,w,h,t,depth=0){
    for(let j=0;j<20;j++){
      const p=a=>[wall-depth,y+h*sin(a),z+w*cos(a)]
      quad([wall-depth,y,z],p(j*PI/10),p((j+1)*PI/10),[wall-depth,y,z],t)
    }
  }
  for(let j=0;j<44;j++){
    const p=a=>[wall+.01,3.05+2.21*sin(a),-.11+2.89*cos(a)]
    quad([wall+.01,3.05,-.11],p(j*PI/44),p((j+1)*PI/44),[wall+.01,3.05,-.11],'#c8ae8a')
  }
  for(const i of [-1,0,1]){
    const z=i*1.54-.11,h=i?3.99:4.53
    paint(z,h,.361,.371,'#b9914c',.013)
    paint(z,3.55,.55,i?.488:.74,i===0?'#546469':i<0?'#955941':'#977158',.022)
    paint(z,h,.276,.301,'#735039',.032)
    paint(z+.06,h-.052,.205,.253,'#c59a73',.043)
    paint(z+.09,h-.198,.075,.013,'#915844',.054)
    for(const s of [-1,1])paint(z+.07+.078*s,h-.039,.037,.017,'#5f4437',.057)
    paint(z-.186,3.43,.115,.273,'#c38e67',.052)
  }
  paint(.272,3.72,.258,.441,'#9f6044',.061)
  paint(.255,4.139,.219,.23,'#c19652',.07)
  paint(.251,4.12,.154,.178,'#dbb38b',.081)
  for(let j=0;j<158;j++){
    const a=rand()*PI,r=sqrt(rand())
    paint(-.11+2.84*r*cos(a),3.05+2.14*r*sin(a),.013+rand()*.041,.013+rand()*.033,'#c9b194',.091)
  }
  const boxes=new T.InstancedMesh(new T.BoxGeometry(),new T.MeshStandardMaterial(),matrix.length/16)
  boxes.instanceMatrix.array.set(matrix)
  boxes.instanceColor=new T.InstancedBufferAttribute(new Float32Array(colors),3)
  root.add(boxes)
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(points,3))
  g.setAttribute('color',new T.Float32BufferAttribute(tints,3))
  g.computeVertexNormals()
  root.add(new T.Mesh(g,new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.97})))
}
