// Cedar Street. OSM ways, Google satellite and March 2025 Street View.
// Rear windows, roof pitch, planted species and stair rises inferred.
import {seasonMonth} from '../calendar.js'
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const east of [false,true]){
    const id=east?'826608243':'826608242'
    const [X,Z]=frame.position(...(east?[37.8793480,-122.2628155]:[37.8793182,-122.262994]))
    const yaw=east?.051:.073,c=Math.cos(yaw),s=Math.sin(yaw)
    const at=(u,d)=>[X+c*u-s*d,Z-s*u-c*d]
    const local=([x,z])=>[(x-X)*c-(z-Z)*s,(X-x)*s+(Z-z)*c]
    const left=east?-5.8:-5.3,right=east?5.6:5.3,L=east?22.9:22.4
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const ring=h.rim[0].map(local),xs=ring.map(p=>p[0]),ds=ring.map(p=>p[1])
      if(Math.abs(Math.min(...xs)-left)<1.25&&Math.abs(Math.max(...xs)-right)<1.25&&
         Math.abs(Math.min(...ds))<1.2&&Math.abs(Math.max(...ds)-L)<1.45)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
       h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const bay=east?-2.9:0,front=east?2:1.55,H=east?6.15:5.9
    const doors=east?[1.02]:[-4.65,4.65]
    const tree=east?4.8:-5.84
    function blockedAt(x,z){
      const [u,d]=local([x,z])
      if(Math.hypot(u-tree,d+5.3)<.21)return true
      if(u<left-.1||u>right+.1||d>L+.1)return false
      if(Math.abs(u-left)<.11||Math.abs(u-right)<.11)return d>=front-.1
      if(d>L-.12)return true
      const a=Math.abs(u-bay)
      if(a<2.86)return east?d>=5.4||a>2.68&&d>=0:d>=-.1
      if(a<3.05&&d>=0&&d<front)return true
      return d>=front+.9||d>=front-.1&&!doors.some(v=>Math.abs(u-v)<.54)
    }
    function draw(B,{box,tri,ground,T,parent}){
      const wall=east?'#e4cbb4':'#f5e7c9',trim='#824538',roof=east?'#45474d':'#865f50'
      const base=B.base,grade=(x,z)=>ground(...at(x,z))-base
      const batches=new Map()
      function instance(kind,color,p,q,scale){
        const key=kind+color
        if(!batches.has(key))batches.set(key,{kind,color,matrices:[]})
        batches.get(key).matrices.push(new T.Matrix4().compose(p,q,scale))
      }
      function rod(a,b,r,color,kind='wood'){
        const p=new T.Vector3(...a),q=new T.Vector3(...b),dir=q.clone().sub(p)
        const size=new T.Vector3(r,dir.length(),r)
        instance(kind,color,p.lerp(q,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize()),size)
      }
      function block(x,z,y,w,t,h,color){
        const [a,b]=at(x,z)
        box(a,base+y+h/2,b,w,h,t,yaw,color)
      }
      function point(x,d,y){const [a,b]=at(x,d);return [a,base+y,b]}
      const face=(a,b,c,color)=>tri(a,b,c,color,true)
      function pane(x,d,y,w,h,n,arch=false){
        const rise=arch?.32:0
        block(x,d,y,w,.12,h,trim)
        block(x,d-.07,y+.09,w-.16,.05,h-.17,'#43535b')
        for(let k=1;k<n;k++)block(x-w/2+k*w/n,d-.12,y,.064,.06,h,trim)
        block(x,d-.09,y-.08,w+.18,.23,.09,trim)
        if(!arch)return
        for(let k=0;k<12;k++){
          const arc=(i,r)=>point(x+w*(i/12-.5),d-.105,y+h+r+rise*Math.sin(i*Math.PI/12))
          face(point(x,d-.105,y+h-.01),arc(k,0),arc(k+1,0),'#43535b')
          face(arc(k,0),arc(k,.08),arc(k+1,.08),trim)
          face(arc(k,0),arc(k+1,0),arc(k+1,.08),trim)
        }
      }
      // Return walls and rear elevation
      for(const x of [left,right]){
        block(x,(L+front)/2,-2,.18,L-front,H+2,wall)
        for(const d of [4.6,7,11,14.2,18,20.5]){
          block(x+Math.sign(x)*.11,d,3,.09,1.34,1.76,trim)
          block(x+Math.sign(x)*.17,d,3.09,.05,1.19,1.58,'#506069')
        }
      }
      block(0,L,-2,right-left+.2,.2,H+2,wall)
      for(const x of [-3.7,-1.3,1.3,3.7])block(x,L+.12,3,1.4,.09,1.65,'#535e62')
      for(const x of [bay-2.9,bay+2.9])block(x,front/2,-2,.2,front+.2,H+2,wall)
      block(bay,0,2.32,5.84,.23,H-2.32,wall)
      pane(bay,-.15,3.07,east?3.48:3.64,1.72,3,true)
      if(east){
        block(bay,5.5,-2,5.8,.2,4.4,'#443b37')
        block(bay,2.7,2.28,5.7,5.5,.12,'#776455')
      }else{
        block(0,0,-1,.24,.3,3.4,wall)
        for(const x of [-1.44,1.44]){
          block(x,.12,-1,2.64,.14,3.33,'#dbd3bd')
          for(let k=0;k<5;k++)block(x,.03,.36*k,2.57,.04,.025,'#bba98e')
          for(const u of [-.65,0,.65])block(x+u,0,1.82,.46,.06,.24,'#514942')
        }
      }
      for(const [a,b] of [[left,bay-2.9],[bay+2.9,right]]){
        if(b-a<.15)continue
        let start=a
        for(const x of doors.filter(x=>x>a&&x<b)){
          if(x-.55>start)block((start+x-.55)/2,front,-2,x-.55-start,.2,H+2,wall)
          block(x,front,-2,1.1,.2,4.32,wall)
          block(x,front,4.58,1.1,.2,H-4.58,wall)
          for(const side of [-1,1])block(x+side*.55,front+.45,2.32,.09,1,2.3,wall)
          block(x,front+.95,2.32,1.1,.12,2.26,'#604132')
          for(let k=0;k<12;k++){
            const v=(k+.5)/6-1
            block(x+v*.55,front,4.24+.34*Math.sqrt(1-v*v),.094,.21,.36-.34*Math.sqrt(1-v*v),wall)
          }
          start=x+.55
          const bottom=grade(x,front-4.4)
          for(let k=0;k<14;k++){
            const d=front-4.3+k*.32,y=bottom+(2.32-bottom)*(k+1)/14
            block(x,d,bottom-.3,1.26,.33,y-bottom+.3,'#ae6150')
            for(const side of [-1,1]){
              block(x+side*.6,d,y,.045,.05,.83,'#503d36')
              if(k===0)rod(point(x+side*.6,d,y+.83),
                point(x+side*.6,d+13*.32,3.15),.033,'#503d36','rail')
            }
          }
        }
        if(b>start)block((start+b)/2,front,-2,b-start,.2,H+2,wall)
      }
      if(east)pane(3.61,front-.15,3.12,3.25,1.89,4)
      else for(const x of [-3.52,3.52])pane(x,front-.15,3,1.04,1.76,2,true)
      // Long hip and transverse projecting roof
      const A=point(left-.32,front-.3,H),C=point(right+.32,front-.3,H)
      const D=point(right+.32,L+.31,H),E=point(left-.32,L+.31,H)
      const F=point(0,5,H+2),G=point(0,L-4,H+2)
      for(const f of [[A,C,F],[C,D,F],[D,G,F],[D,E,G],[E,A,G],[A,F,G]])face(...f,roof)
      const l=point(bay-3.14,-.26,H),r=point(bay+3.14,-.26,H)
      const peak=point(bay,-.26,H+1.6),end=point(bay,5,H+1.6)
      face(l,r,peak,wall)
      for(const [v,q] of [[l,-1],[r,1]]){
        face(v,peak,end,roof)
        face(v,end,point(bay+q*3.14,5,H),roof)
      }
      block(bay,-.29,H+.41,.24,.1,.53,trim)
      for(const [a,b] of [[left,bay-2.9],[bay+2.9,right]])if(b>a)block((a+b)/2,front-.3,H-.13,b-a,.21,.15,trim)
      if(east)block(-1.6,7,H,.83,.66,2.5,'#965845')
      // Low evergreen clusters and winter branch structure
      for(let k=0;k<12;k++){
        const d=-.25-k*.5
        block(bay,d,grade(bay,d)-.1,5.5,.51,.13,'#a9a296')
      }
      const ell=(x,d,y,w,h,t,color)=>{
        instance('leaf',color,new T.Vector3(...point(x,d,y)),new T.Quaternion(),new T.Vector3(w,h,t))
      }
      for(let k=0;k<15;k++){
        const x=(east?2.12:3.03)+(k%5)*(east?.65:.2),d=-.5-Math.floor(k/5)*.75
        ell(x,d,grade(x,d)+.22,.38,.29+.13*Math.sin(k),.39,['#516339','#78834a','#405832'][k%3])
      }
      const root=grade(tree,-5.3)
      function limb(a,b,r){
        rod(a,b,r,'#786655')
      }
      const stem=y=>point(tree+.05*y,-5.3,root+y)
      limb(stem(-.2),stem(.5),.32);limb(stem(.5),stem(5),.19)
      for(let k=0;k<8;k++){
        const angle=k*2.4,y=2.2+k*.38
        const tip=(r,a,h)=>point(tree+r*Math.cos(a),-5.3+r*Math.sin(a),root+y+h)
        const fork=tip(1.5,angle,1.8)
        limb(stem(y),fork,.095)
        for(const sign of [-1,1]){
          const b=tip(2.6,angle+sign*.34,3.2)
          limb(fork,b,.052)
          if(seasonMonth>=4&&seasonMonth<=11){
            const colors=seasonMonth>=10?['#956138','#bb8441','#c3a451']:['#385334','#58783e','#78944a']
            for(let n=0;n<11;n++){
              const a=angle+sign*.34+.27*Math.sin(n*2.4),r=1.7+n*.16
              ell(tree+r*Math.cos(a),-5.3+r*Math.sin(a),root+y+3.17+.74*Math.cos(n*1.7),
                .67,.42+.13*Math.sin(n),.71,colors[(n+k)%3])
            }
          }
          for(const j of [-1,0,1])limb(b,tip(3.3,angle+sign*.34+j*.17,4.1+j*.27),.021)
        }
      }
      for(const {kind,color,matrices} of batches.values()){
        const geo=kind==='leaf'?new T.IcosahedronGeometry(1,0):new T.CylinderGeometry(kind==='rail'?1:.58,1,1,7)
        const mesh=new T.InstancedMesh(geo,new T.MeshLambertMaterial({color}),matrices.length)
        matrices.forEach((m,i)=>mesh.setMatrixAt(i,m))
        mesh.instanceMatrix.needsUpdate=true
        parent.add(mesh)
      }
    }
    replaceDefault(cell,h,{id,height:H+2,draw,blockedAt})
  }
}
