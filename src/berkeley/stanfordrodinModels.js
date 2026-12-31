import * as T from 'three'
import {sculpture,reliefFinish} from './artGeometry.js'
import {handmade} from './handmade.js'

// Cantor 1985.86, Recasting Rodin plate 1, and the garden oblique
// https://media-cdn.tripadvisor.com/media/photo-s/1a/19/2a/68/rodin-sculpture-garden.jpg
// Original compressed relief study. The bronze is a solid sculpture.
export function stanfordrodin({id,x,z,work},ground,{parent},store,offset){
  if(id!=='stanfordrodin-5758204515')return;
  const {base,frame,grade,vertices,rgb,indices,block,grid,oval,beam,tube,contact}=sculpture(x,z,ground,store,offset)
  const iron='#373731',light='#62594a',dark='#262926',green='#424940',rim='#746756'
  const sides=[-1,1]
  frame(0,0,-.259)
  if(store){
    block(0,3.16,-.54,6.36,7.36,.49,'#d5c39f')
    contact(0,-.54,6.36,.49,6.84)
    for(let j=0;j<9;j++){
      block(0,.44+j*.765,-.293,6.36,.012,.013,'#ab987c')
      for(const a of [-2.18,0,2.18])block(a+(j%2?.3:0),.06+j*.765,-.293,.01,.75,.014,'#b39f81')
    }
    block(2.21,1.29,-.274,.24,.42,.074,iron)
    for(let j=0;j<8;j++)block(2.21,1.45-.043*j,-.235,j%3?.169:.13,.012,.004,rim)
  }
  block(0,-.19,.08,4.22,.58,1.19,'#ad9d85')
  contact(0,.08,4.22,1.19,.1)
  block(0,2.78,-.186,3.54,5.36,.21,dark)
  contact(0,.04,3.92,.69,5.6)
  // The two recessed leaves and ridged rails share a central seam.
  for(const side of sides){
    const p=side*1.6
    block(p,2.45,.012,.53,4.68,.47,iron)
    for(const [h,w,d] of [[.27,.813,.84],[.49,.78,.82],[.55,.72,.75],[.63,.68,.69],[.75,.6,.59],
        [4.5,.62,.61],[4.58,.71,.7],[4.65,.77,.76],[4.72,.67,.65]]){
      block(p,h,.125,w,h===.27?.34:.083,d,h===.27?iron:light)
    }
    for(const [a,w,t] of [[1.14,.12,.18],[1.23,.048,.24],[1.29,.07,.22],[1.81,.055,.28]])
      block(side*a,2.69,t,w,4.3,.09,light)
    for(const h of [.19,.53,.61,.86,.94])block(side*.57,h,.013,1.09,.052,.205,light)
    grid(27,47,(u,v)=>{
      const t=u*15+2*Math.sin(22*v),w=v*35+2*Math.sin(14*u)
      return [side*(.025+1.106*u),.97+2.86*v,
        .012+.038*Math.sin(t)*Math.cos(w)+.027*Math.cos(3*t+w)+.009*Math.sin(t*7-w)]
    },iron)
  }
  block(0,2.05,.087,.045,3.85,.099,light)
  for(const h of [3.92,5.15,5.32,5.49,5.57])
    block(0,h,.046,h<5.2?2.54:3.5,.091,h<5.2?.58:.42,h===5.49?dark:light)
  for(let n=-17;n<=17;n++)oval(n*.07,5.072,.27,.037,.048,.066,n%2?light:iron,0,0,6)

  // Each limb tapers through a muscle belly at an independent elbow or
  // knee. Roll, azimuth and compression put the same cast in relief or
  // in the round. Positions are relative to the pelvis.
  function figure(a,h,b,k,roll,angle,pose,tone,flat=1){
    const c=Math.cos(roll),s=Math.sin(roll),u=Math.cos(angle),v=Math.sin(angle)
    function pt([x,y,z]){
      const X=x*u+z*v
      return [a+k*(X*c-y*s),h+k*(X*s+y*c),b+k*(z*u-x*v)*flat]
    }
    const mass=(q,r,t,d,ink=tone)=>oval(...pt(q),k*r,k*t,k*d*flat,ink,roll,0,7)
    function limb(p,q,r,t){
      const A=pt(p),B=pt(q),m=A.map((x,i)=>x*.57+B[i]*.43)
      beam(A,m,k*r,tone,k*r*1.11,6)
      beam(m,B,k*r*1.11,tone,k*t,6)
    }
    const think=pose===0,bow=pose===1
    const neck=think?[-.08,.36,.29]:bow?[.21,.418,.15]:[.05,.5,.05]
    const head=think?[-.08,.46,.34]:bow?[.32,.425,.19]:[.08,.602,.087]
    mass([0,0,0],.148,.129,.118)
    limb([0,.02,0],neck,.092,.059)
    mass(neck.map(t=>t*.67),.163,.147,.126)
    mass(head,.087,.102,.096)
    mass([head[0],head[1]+.046,head[2]-.01],.092,.073,.1,dark)
    mass([head[0],head[1]-.029,head[2]+.089],.024,.033,.032,light)
    for(const side of sides){
      const hip=[side*.074,0,0]
      const knee=think?[side*.16,-.092,.295]:bow?[side*.09+.055,-.346,.086]:[side*.16,-.27,.11*side]
      const foot=think?[side*.15,-.398,.188]:bow?[side*.087,-.67,-.034]:[side*.26,-.56,-.103]
      limb(hip,knee,.085,.056)
      limb(knee,foot,.061,.032)
      limb(foot,[foot[0],foot[1]-.018,foot[2]+.11],.04,.026)
      const shoulder=[neck[0]+side*.148,neck[1]-.06,neck[2]-.05]
      const elbow=think?[side*.135,.07,.32]:bow?[side*.205+.164,.088,.095]:[side*.31,.28,.08]
      const hand=think?(side<0?[-.076,.38,.407]:[-.084,-.046,.345]):
        bow?(side>0?[.462,-.139,.23]:[-.058,-.088,.058]):[side*.41,side>0?.49:.045,.106]
      mass(shoulder,.062,.07,.058)
      limb(shoulder,elbow,.05,.035)
      limb(elbow,hand,.042,.022)
      mass(hand,.03,.041,.034)
    }
  }
  // Three rotations of one bowed study on the lintel.
  for(let i=-1;i<=1;i++){
    const angle=[.56,1.98,3.62][i+1]
    const a=i*.321
    block(a,5.64,.08,.298,.1,.295,iron)
    figure(a,6.10,.119,.589,0,angle,1,light)
  }
  block(0,4.104,.116,.29,.296,.34,iron)
  figure(0,4.32,.175,.818,.098,-.38,0,light)
  for(const side of sides){
    for(let j=0;j<4;j++)figure(side*(.34+j*.218),4.42,.092,.636,side*(.17*j-.31),j*.49,2,j%2?iron:green,.5)
    for(let j=0;j<8;j++){
      const h=.987+j*.463
      figure(side*1.59,h,.285,.388,side*Math.sin(j*2.5)*1.04,side*.32,2,j%2?green:light,.41)
    }
    for(let i=0;i<12;i++){
      const h=1.18+i*.222
      const a=side*(.569+.24*Math.sin(i*1.91+side))
      figure(a,h,.101,.404+.076*Math.cos(i),side*(.7+i*1.13),.1*i,2,i%3?green:light,.45)
    }
    for(let i=0;i<4;i++)
      tube([[-1,.99,.14],[-.7,1.22,.22],[-.31,1.2,.24],[-.12,1.48,.16]]
        .map(([a,h,b])=>[side*a,h+i*.066+(side===1?.96:0),b]),.027,i%2?green:light)
    // Low planted returns beyond the flanking statues. Leave the aisle open.
    if(store)for(let i=0;i<7;i++){
      const a=side*(3.36+i*.335),b=-.53-i*.047,y=grade(a,b)
      oval(a,y+.24,b,.37,.38+.055*Math.cos(i),.42,i%2?'#49583a':'#576644',0,0,8)
    }
  }
  const geometry=new T.BufferGeometry()
  geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geometry.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()
  const mat=reliefFinish(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x696455,shininess:38}))
  const mesh=new T.Mesh(geometry,mat)
  mesh.name=work.name
  Object.assign(mesh.userData,handmade,{glass:false,lightSource:false})
  mesh.position.set(x,base,z)
  mesh.castShadow=mesh.receiveShadow=true
  geometry.addEventListener('dispose',()=>mat.dispose())
  parent.add(mesh)
}
