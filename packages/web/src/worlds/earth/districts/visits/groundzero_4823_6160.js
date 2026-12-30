// Reflecting Absence, outdoor memorial plaza. Dimensions in metres.
// https://www.911memorial.org/visit/memorial/about-memorial
// Pool centres and bearing estimated from Esri World Imagery, north up.
import * as T from 'three'
import {t} from '../../../../i18n.js'
import {box as solid} from '../../../../mechanics/climb/solids.js'
import {handmade} from '../handmade.js'
import {bindVisitSlab} from '../terrain.js'

const yaw=-.51, c=Math.cos(yaw), s=Math.sin(yaw)
const edge=27.6, well=5.9, drop=9.144, depth=drop+6.096
const pools=[
  ['north',40.712145,-74.013185,'9/11 Memorial · North Pool'],
  ['south',40.711045,-74.013090,'9/11 Memorial · South Pool']
]

// Fulton Street approach via the west side of the North Pool.
// Pool-local metres, clipped at the existing south apron. No new grade.
const inner=edge+.82, outer=inner+10*.3048
const fultonWalk=[
  [-outer,-4*1.524,inner,outer],
  [-outer,-inner,-inner,inner],
  [-outer,-16,-outer,-inner],
  [-19.048,-16,-44.88,-outer]
]
function inWalk(u,v){
  return fultonWalk.some(([l,r,n,f])=>u>=l&&u<=r&&v>=n&&v<=f)
}

export function apply(data,frame,key,i,j){
  if(i!==4823||j!==6160)return
  for(const [side,lat,lon,label] of pools){
    const id='ny-ground-zero-'+side, name=t('atlas.'+side+'Pool',label)
    const [x,z]=frame.position(lat,lon), k=key(x,z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    const cell=data.cells.get(k)
    if(cell.sites.some(p=>p.id===id))continue
    cell.sites.push({...handmade,kind:'monument',type:'reflecting-absence',id,x,z,name,draw})
    // Name markers belong on the walk, never in the void.
    const d=side==='north'?34:-34
    data.names.push([name,x+s*d,z+c*d,true])
    for(const part of data.cells.values()){
      part.trees=part.trees.filter(([u,v,kind])=>{
        const a=u-x,b=v-z
        if(side==='north'&&kind!=='mapped'&&inWalk(a*c-b*s,a*s+b*c))return false
        return Math.max(Math.abs(a*c-b*s),Math.abs(a*s+b*c))>edge+4
      })
    }
  }
}

// Two inward-facing pedestrian approaches. Keep the native walking grade.
// PWP module sizes. Limits, bond, joint width and tones are estimates.
// https://www.pwpla.com/national-911-memorial/landscape-design/
function approach(x,z,side,ground,quad){
  // Rotate both axes together to retain upward winding on the south walk.
  const point=(u,v)=>{
    const px=x+side*(c*u+s*v), pz=z+side*(c*v-s*u)
    return [px,ground(px,pz)+.018,pz]
  }
  const stone=['#bbb9b2','#b4b3ad','#c4c2ba','#bdbcb6','#b8b8b3']
  const half=4*1.524, joint=.003
  let near=edge+.82
  function course(row,length,width,tones,leftEdge=-half,rightEdge=half){
    const far=near+width
    let left=leftEdge+joint
    let a=point(left,near+joint), b=point(left,far-joint)
    for(let col=0;left<rightEdge-joint-.001;col++){
      const end=Math.min(rightEdge,left-joint+(row%2&&col===0?length/2:length))
      const right=end-joint
      const d=point(right,near+joint), e=point(right,far-joint)
      quad(a,b,e,d,tones[(row*13+col*7+row*col)%tones.length])
      left=end+joint
      if(left>=rightEdge-joint-.001)break
      a=point(left,near+joint)
      b=point(left,far-joint)
    }
    near=far
  }
  for(let row=0;row<20;row++)course(row,1.524,.3048,stone)
  for(let row=0;row<2;row++)course(row,.381,.0762,['#949490','#999995','#8d8e8c'])
  if(side===1){
    for(const [left,right,start,end] of fultonWalk){
      near=start
      for(let row=0;near<end-2*joint;row++){
        course(row,1.524,Math.min(.3048,end-near),stone,left,right)
      }
    }
  }
}

function draw({x,z,id},ground,{box,parent,quad},store,offset){
  approach(x,z,id==='ny-ground-zero-north'?1:-1,ground,quad)
  const base=ground(x,z)
  bindVisitSlab(ground,parent,[x,z,c,s],[[-edge,edge,-edge,edge]])
  const dark='#182529', granite='#343b3d'
  box(x,base-depth-.1,z,well*2+.1,.2,well*2+.1,yaw,'#070f12')
  // A single animated material for all eight inward-facing cascades.
  const water=new T.ShaderMaterial({
    side:T.DoubleSide,uniforms:{seconds:{value:0}},
    vertexShader:`varying vec2 st;
      void main(){st=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
    fragmentShader:`uniform float seconds;
      varying vec2 st;
      void main(){
        float stream=st.x*180.;
        float h=st.y+seconds*.73;
        float line=sin(stream*6.283+sin(h*9.+stream)*.42);
        float froth=1.-smoothstep(.0,.105,st.y);
        float spray=.5+.5*sin(47.*h+stream+sin(stream*4.));
        float f=.31+.14*line+.14*spray+.4*froth;
        gl_FragColor=vec4(mix(vec3(.023,.067,.076),vec3(.52,.71,.72),f),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  })
  const sheet=new T.PlaneGeometry()
  for(let n=0;n<4;n++){
    const angle=yaw+n*Math.PI/2, a=Math.cos(angle), b=Math.sin(angle)
    const point=(u,v)=>[x+a*u+b*v,z-b*u+a*v]
    function block(u,v,y,w,h,d,color){
      const [px,pz]=point(u,v)
      box(px,base+y,pz,w,h,d,angle,color)
    }
    // Each strip stops at the central opening. End strips own the corners.
    const span=n%2?2*well:2*edge
    block(0,(edge+well)/2,-drop-.1,span,.2,edge-well,'#24454b')
    for(const [r,top,bottom] of [[edge,0,-drop],[well,-drop,-depth]]){
      const [px,pz]=point(0,r-.03)
      const mesh=new T.Mesh(sheet,water)
      mesh.name=id+(r===edge?'-fall-':'-void-')+n
      mesh.scale.set(2*r,top-bottom,1)
      mesh.rotation.y=angle
      mesh.position.set(px,base+(top+bottom)/2,pz)
      mesh.onBeforeRender=()=>{water.uniforms.seconds.value=performance.now()*.001}
      parent.add(mesh)
      block(0,r-.28,bottom+.012,2*r-.1,.025,.48,r===edge?'#8eaca9':dark)
    }
    const width=2*edge+1.6
    block(0,edge+.4,.03,n%2?2*(edge+.4-.83/2):width,.34,.83,granite)
    block(0,edge+.4,.49,n%2?2*(edge+.4-.52/2):width,.68,.52,dark)
    const panels=19, step=(width-.8)/panels
    for(let j=0;j<panels;j++){
      const u=(j+.5-panels/2)*step
      block(u,edge+.4,.876,step-.012,.098,.78,j%3?'#54473b':'#5b4c3f')
      block(u,edge+.78,.885,step-.012,.076,.038,'#967655')
    }
    const [px,pz]=point(0,edge+.4)
    if(store)store.add(solid(px+offset.x,pz+offset.z,width/2,.41,angle,
      base+(offset.y||0)-1,base+(offset.y||0)+.93,'wall'))
  }
}
