import * as T from 'three'
import {sculpture} from './artGeometry.js'

// Cour Napoléon. The long axis follows OSM way 568455193. Positive u
// points WNW. Dimensions of MR 1758 constrain the cast, not its pedestal.
// https://sculptures-jardins.chateauversailles.fr/notice/notice.php?id=80
// https://www.eutouring.com/statues_in_paris_m13_DSC03771_lrg.jpg
// https://commons.wikimedia.org/wiki/File:Louis_XIV_Le_Bernin_Louvre_120409_02.jpg
export function courroyale({id,x,z},ground,{parent},store,offset){
  if(id!=='courroyale-568455193')return
  const {base,frame,grade,contact,block,oval,beam,tube,grid,vertices,rgb,indices}=sculpture(x,z,ground,store,offset)
  frame(0,0,2.794)
  const sides=[-1,1],sand='#c0ad91',trim='#d6c6aa',seam='#897962'
  const lead='#7e828a',silver='#969da7',deep='#565965',black='#373945'
  const lo=Math.min(0,...sides.flatMap(k=>sides.map(j=>grade(k*1.57,j*1.15))))-.08
  const layer=(a,b,w,d,color)=>block(0,(a+b)/2,0,w,b-a,d,color)
  layer(lo,.36,3.14,2.30,sand)
  layer(.36,.77,2.77,1.96,'#aa9983')
  layer(.77,.86,2.88,2.07,seam)
  layer(.86,.93,2.81,2,trim)
  layer(.93,1,2.72,1.91,sand)
  layer(1,3.05,2.59,1.78,sand)
  for(const k of sides){
    for(const j of sides){
      block(1.06*j,2.04,k*.902,.044,1.51,.036,trim)
      block(k*1.307,2.04,.66*j,.036,1.51,.044,trim)
      block(0,2.04+.777*j,k*.902,2.16,.044,.036,j>0?trim:seam)
      block(k*1.307,2.04+.777*j,0,.036,.044,1.36,j>0?trim:seam)
    }
  }
  layer(3.05,3.12,2.69,1.88,seam)
  layer(3.12,3.23,2.86,2.05,sand)
  layer(3.23,3.34,3.07,2.26,trim)
  layer(3.34,3.4,2.82,2.02,'#776e54')
  layer(3.4,3.59,2.72,1.91,'#62604c')
  layer(3.59,3.68,2.61,1.78,deep)
  contact(0,0,3.14,2.30,.36,0,lo)
  contact(0,0,2.81,2,1,0,.36)
  contact(0,0,2.65,1.84,3.12,0,1)
  contact(0,0,3.07,2.26,3.68,0,3.12)
  contact(0,0,2.59,1.49,6.52,0,3.68)
  contact(-.36,0,.85,.78,7.47,0,6.52)
  const start=vertices.length
  // Cast relative to the top course. Tapered scrolls for the flames,
  // flying mantle, flowing tail and mane, all drawn from local curves.
  const curl=(points,r,col)=>{
    const curve=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    const steps=12,F=curve.computeFrenetFrames(steps,false)
    grid(steps,7,(u,v)=>{
      const i=Math.round(u*steps),a=v*Math.PI*2,t=r*(1-.96*u*u)
      return curve.getPointAt(u).addScaledVector(F.normals[i],Math.cos(a)*t)
        .addScaledVector(F.binormals[i],Math.sin(a)*t).toArray()
    },col)
  }
  oval(-.09,.1,0,1.31,.13,.68,deep,0,0,24)
  oval(-.15,.5,0,.47,.56,.35,deep)
  for(let i=-4;i<=4;i++){
    const a=i*.146,h=1.02+.15*Math.cos(i*3)
    curl([[a,.14,.23],[a+.13,.39,.31],[a-.08,.69,.26],[a+.09,h,0]],.105,i%2?lead:deep)
    curl([[a,.13,-.21],[a-.1,.45,-.32],[a+.12,.67,-.31],[a,h,0]],.102,lead)
  }
  for(let j=0;j<6;j++){
    const a=.46+j*.123
    curl([[a-.12,.12,0],[a,.29,.09],[a+.08,.42+.067*j,0],[a+.04,.51+.083*j,-.05]],.119,j%2?lead:deep)
  }
  // Horse, gathered haunches and a lifted shoulder.
  oval(-.28,1.34,0,1.04,.57,.48,lead,.18,0,24)
  oval(-1.04,1.38,0,.55,.5,.44,lead,.14)
  oval(.45,1.61,0,.51,.58,.48,lead)
  oval(.53,2.12,0,.39,.79,.343,lead,.12)
  oval(.66,2.69,0,.42,.37,.308,lead,-.45)
  oval(.89,2.48,.046,.485,.213,.218,silver,-.82)
  oval(1.151,2.196,.058,.178,.16,.204,lead,-.6)
  for(const k of sides){
    const a=k*.286,j=k*.105
    oval(-1.006,1.18,a,.369,.49,.24,lead,-.38)
    beam([-.89,1.19,a],[-1.28+j,.59,a],.224,lead,.117)
    oval(-1.28+j,.59,a,.143,.156,.112,lead)
    beam([-1.28+j,.59,a],[-.89+j,.269,a],.095,lead,.069)
    oval(-.818+j,.238,a,.176,.109,.125,deep,-.2)
    const knee=[1.135-j,1.715+j,a],ankle=[1.622-j,1.306+j,a]
    oval(.61,1.48,a,.32,.385,.222,lead,.27)
    beam([.548,1.212,a],knee,.207,lead,.118)
    oval(...knee,.138,.151,.128,silver)
    beam(knee,ankle,.104,lead,.067)
    oval(...ankle,.096,.095,.088,lead)
    beam(ankle,[1.718-j,1.132+j,a],.075,deep,.113)
    oval(1.713-j,1.15+j,a,.114,.091,.113,deep,-.8)
    oval(.787,2.724,k*.282,.054,.045,.029,black)
    oval(1.187,2.234,.058+k*.159,.054,.03,.03,black,.55)
    beam([.554,2.93,k*.169],[.48,3.176,k*.26],.084,lead,.012)
    for(let i=0;i<6;i++){
      const h=2.96-.153*i
      curl([[.44,h,.14*k],[.214,h-.135,.31*k],[.503,h-.25,.35*k],[.59,h-.148,.307*k]],.082,i%2?deep:silver)
    }
    tube([[1.08,2.12,.215*k],[.622,2.02,.39*k],[.18,2.208,.344*k],[-.07,2.444,.27*k]],.017,deep)
  }
  for(let i=0;i<7;i++){
    const a=(i-3)*.061
    curl([[-1.397,1.56,a],[-1.79,1.36,a],[-1.74,.98,a],[-1.92,.79,a],[-1.646,.682,a],[-1.52,.899,a]],.091,i%2?deep:lead)
  }
  // Rider turning across the axis. Extended right arm and raised reins.
  oval(-.346,1.966,0,.386,.295,.335,deep)
  oval(-.452,2.461,0,.286,.536,.376,lead,.153)
  for(const k of sides){
    oval(-.488,2.702,k*.322,.201,.196,.171,silver)
    beam([-.339,2,k*.215],[.092,1.807,k*.527],.202,lead,.143)
    oval(.092,1.807,k*.527,.15,.145,.131,lead)
    beam([.092,1.807,k*.527],[.29,1.151,k*.553],.124,lead,.062)
    oval(.399,1.143,k*.553,.207,.074,.091,silver,.08)
    for(let i=0;i<4;i++){
      const h=2.24-i*.109
      curl([[-.102,h,.275*k],[-.414,h-.166,.462*k],[-.741,h+.045,.567*k],[-1.103,h-.215,.369*k]],.116,i%2?deep:lead)
    }
  }
  for(const [a,b,c] of [[[-.55,2.7,.35],[-.944,2.334,.452],[-1.379,2.055,.498]],
     [[-.484,2.727,-.332],[-.29,2.339,-.453],[-.07,2.47,-.28]]]){
    beam(a,b,.111,lead,.082);oval(...b,.089,.092,.091,lead)
    beam(b,c,.09,silver,.05);oval(...c,.087,.079,.075,lead)
  }
  grid(16,9,(u,v)=>[-.414-.91*u,2.62-.62*v-.417*u+.101*Math.sin(8*u+v*9),-.22-.25*v-.161*Math.sin(u*4)],deep)
  beam([-.48,2.754,0],[-.586,3.081,.051],.157,lead)
  oval(-.589,3.129,.065,.194,.263,.204,silver,.2)
  oval(-.544,3.107,.264,.033,.063,.056,lead)
  for(const k of sides){
    oval(-.551+.076*k,3.163,.251,.038,.014,.012,deep)
    for(let i=0;i<5;i++)oval(-.588+.201*k,3.279-i*.082,.014+.072*Math.sin(i*2),.073,.093,.093,i%2?lead:deep)
  }
  oval(-.592,3.341,.031,.253,.116,.238,lead)
  for(let j=-2;j<=2;j++)curl([[-.59,3.394,.045*j],[-.56,3.648,.051*j],[-.75,3.734,.053*j],[-.804,3.592,.064*j]],.055,j%2?lead:silver)
  for(let i=start;i<vertices.length;i+=3)vertices[i+1]+=3.68
  // Seeded mineral grain on stone and streaked grey metal. No photo assets.
  const uv=[],pixels=new Uint8Array(128*128*4)
  let seed=528
  for(let i=0;i<pixels.length;i+=4){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0
    const a=i/4%128,b=Math.floor(i/512),v=224+22*(seed/4294967296)+6*Math.sin((a*8+b)*Math.PI/64)
    pixels.set([v,v,v,255],i)
  }
  for(let i=0;i<vertices.length;i+=3){
    const [a,b,c]=vertices.slice(i,i+3)
    uv.push(a*1.7+c*.86,b*(i<start?1.34:.65)+c*.31)
  }
  const map=new T.DataTexture(pixels,128,128)
  map.wrapS=map.wrapT=T.RepeatWrapping
  map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
  const geo=new T.BufferGeometry()
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3))
  geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  geo.setIndex(indices);geo.computeVertexNormals()
  const material=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide})
  const mesh=new T.Mesh(geo,material)
  mesh.position.set(x,base,z);mesh.name=id;mesh.castShadow=mesh.receiveShadow=true
  parent.add(mesh)
  geo.addEventListener('dispose',()=>{map.dispose();material.dispose()})
}
