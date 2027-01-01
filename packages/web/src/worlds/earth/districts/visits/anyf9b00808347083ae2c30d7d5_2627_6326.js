// Hilgard Avenue, OSM 826243039/40, Google satellite and March 2025 Street View.
// Inferred heights, obscured west glazing, side/rear openings, plant species and stair rises.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const east of [false,true]){
    const id=east?'826243040':'826243039', yaw=east?.166:.153
    const c=Math.cos(yaw),s=Math.sin(yaw)
    const [a,b]=frame.position(...(east?[37.8790595,-122.259694]:[37.879033,-122.2598946]))
    const X=a-(east?-.7:-1.5)*c+(east?20.2:15.2)*s
    const Z=b+(east?-.7:-1.5)*s+(east?20.2:15.2)*c
    const local=([x,z])=>[(x-X)*c-(z-Z)*s,(X-x)*s+(Z-z)*c]
    const at=(u,d)=>[X+c*u-s*d,Z-s*u-c*d]
    const strips=east?[[0,7.6,0,2.5],[0,9.4,2.5,8.2],[-1.65,5.8,8.2,11.3],[-.65,9,11.3,16.8],[-.65,5.4,16.8,20.2]]:
      [[0,9.1,0,7.8],[-1.5,9.1,7.8,15.2]]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const p=h.rim[0].map(local),x=p.map(v=>v[0]),d=p.map(v=>v[1])
      if(Math.abs(Math.min(...x)+1.55)<1.05&&Math.abs(Math.max(...x)-(east?9.4:9.1))<1.05&&
        Math.abs(Math.min(...d))<.85&&Math.abs(Math.max(...d)-strips.at(-1)[3])<1)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
      h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const W=east?7.6:9.1,door=east?-.85:1.2,trees=east?[[-2.6,1.6,4.3],[8.3,13,8]]:[[4,-2,3.1],[7.4,-2.6,3.5],[7.9,17,7]]
    function blockedAt(x,z){
      const [u,d]=local([x,z])
      if(trees.some(([p,q])=>Math.hypot(u-p,d-q)<.14))return true
      if(!east&&Math.abs(u-3.47)<.08&&d>=-5&&d<-3.8)return true
      if(!east&&Math.abs(d+5)<.12&&u>=0&&u<W)return u<3.4||u>4.65
      if(east&&d>=0&&d<2.36&&u>=0&&u<=W)return Math.abs(u-Math.round(u*3/W)*W/3)<.115
      if(!east&&d>=0&&d<.65&&Math.abs(u-door)<.5)return false
      if(east&&d>3&&d<4.1&&u>=0&&u<.6)return false
      return strips.some(([l,r,f,k])=>u>=l&&u<=r&&d>=f&&d<=k)
    }
    function draw(B,{box,tri,ground,T,parent}){
      const wall=east?'#f4ebd9':'#b2c1a9',trim=east?'#883e32':'#466959',glass='#405456',cap='#e7e2d4'
      const base=B.base,grade=(u,d)=>ground(...at(u,d))-base
      const pt=(u,d,y)=>{const [x,z]=at(u,d);return [x,base+y,z]}
      function part(u,d,y,w,t,h,col){
        const [x,z]=at(u,d)
        if(h>0)box(x,base+y+h/2,z,w,h,t,yaw,col)
      }
      const floor=east?grade(4,0)+2.8:grade(4,0)+.44,H=floor+(east?2.87:3.03)
      function pane(u,d,y,w,side=false){
        const bar=(dx,dy,width,height,col,off=0)=>part(u+(side?off:dx),d+(side?dx:off),y+dy,side?.09:width,side?width:.09,height,col)
        bar(0,0,w,1.21,trim)
        for(const k of [-1,0,1])bar(k*(w-.12)/3,.09,(w-.24)/3,1.03,glass,side?.05:-.05)
        bar(0,1.2,w+.24,.11,trim,side?.09:-.09)
        bar(0,-.06,w+.1,.08,cap,side?.08:-.08)
      }
      for(const [l,r,f,k] of strips){
        const mid=(l+r)/2,D=(f+k)/2,w=r-l,t=k-f
        const low=Math.min(grade(l,f),grade(r,f),grade(l,k),grade(r,k))-.45
        const bottom=east&&!f?floor-.28:low
        if(!f&&!east){
          for(const [p,q] of [[l,door-.56],[door+.56,r]])part((p+q)/2,.35,bottom,q-p,.7,H-bottom,wall)
          part(door,.35,floor+2.18,1.12,.7,H-floor-2.18,wall)
          part(mid,D+.35,bottom,w,t-.7,H-bottom,wall)
          part(door,.64,floor,1.08,.09,2.18,trim)
          part(door,.58,floor+.88,.74,.06,1.06,glass)
        }else if(east&&f===2.5){
          part(mid+.32,D,bottom,w-.64,t,H-bottom,wall)
          for(const [p,q] of [[f,3],[4.1,k]])part(.32,(p+q)/2,bottom,.64,q-p,H-bottom,wall)
          part(.32,3.55,floor+2.18,.64,1.1,H-floor-2.18,wall)
          part(.61,3.55,floor,.08,1.1,2.18,trim)
        }else part(mid,D,bottom,w,t,H-bottom,wall)
        part(mid,D,H,w+.06,t+.06,.13,east?'#817e75':'#e3e1db')
        for(const x of [l,r])part(x,D,H,.15,t,.36,wall)
        for(const z of [f,k])part(mid,z,H,w,.15,.36,wall)
        if(t>3)for(let z=f+1.45;z<k-.8;z+=2.65)pane(r+.04,z,floor+.88,1.33,true)
      }
      for(const x of east?[1.85,5.75]:[3.55,6.98])pane(x,-.035,floor+.9,east?1.86:2.48)
      if(east){
        for(let n=0;n<=3;n++){
          const x=n*W/3,y=grade(x,0)-.26
          part(x,1.25,y,.23,2.5,floor-y,wall)
          if(n<3)part(x+W/6,2.43,y,W/3-.22,.15,floor-y-.29,'#736958')
        }
        for(const d of [0,.13])tri(pt(.35,d,H+.34),pt(2.28,d,H+1.37),pt(4.22,d,H+.34),wall,true)
        part(2.28,.04,H+1.19,.5,.35,.16,cap)
        for(const x of [1.95,2.61])part(x,-.04,H+.69,.11,.08,.11,trim)
      }else{
        const g=grade(1.7,-5),top=g+2.32
        for(const x of [.12,3.27,4.75])part(x,-4.96,g-.25,.24,.32,2.8,trim)
        part(1.71,-4.94,g,2.94,.14,2.13,'#dbdac9')
        for(let n=1;n<6;n++)part(1.7,-5.02,g+n*.34,2.92,.035,.026,'#999f8f')
        part(1.7,-4.95,top-.2,3.45,.48,.43,wall)
        for(let n=0;n<12;n++)part(4.9+n*.37,-5,top-.75,.105,.17,.52,wall)
        part(6.97,-5,top-.24,4.39,.26,.12,cap)
        part(6.97,-5,g-.32,4.39,.21,top-g-.4,wall)
        for(let n=0;n<9;n++)part(3.47,-4.95+n*.13,g,.13,.118,1.95,'#77523c')
      }
      const count=east?15:3,start=east?-1.85:-1.05,step=east?.319:.34
      const y0=grade(door,start),rise=(floor-y0)/count
      for(let n=0;n<count;n++){
        const d=start+n*step,y=y0+rise*(n+1)
        part(door,d,y-.17,1.29,step+.015,.17,east?'#935a48':cap)
        if(east)for(const x of [door-.59,door+.59]){
          part(x,d,y+.88,.08,.35,.095,trim)
          if(n%2===0)part(x,d,y,.055,.055,.91,trim)
        }
      }
      if(east)part(door,3.51,floor-.18,1.48,1.38,.18,trim)
      for(let n=0;n<12;n++){
        const u=east?-.85:4.05,d=(east?-3.2:-4.9)+n*(east?.11:.31)
        part(u,d,grade(u,d)-.055,1.25,east?.13:.32,.09,'#bdb7a7')
      }
      if(!east)for(let n=0;n<10;n++)part(1.2+n*.3,-1.33,grade(1.2+n*.3,-1.33)-.06,.32,.9,.1,cap)
      if(!T||!parent)return
      const batches=new Map()
      function add(col,p,q,scale,wood=false){
        if(!batches.has(col))batches.set(col,{wood,list:[]})
        batches.get(col).list.push(new T.Matrix4().compose(p,q,scale))
      }
      const v=(...p)=>new T.Vector3(...pt(...p))
      function limb(a,b,r){
        const dir=b.clone().sub(a)
        add('#685445',a.clone().lerp(b,.5),new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),dir.clone().normalize()),new T.Vector3(r,dir.length(),r),true)
      }
      const leaf=(x,d,y,r,n)=>add(['#576a37','#728147','#415839','#859555'][n%4],v(x,d,y),new T.Quaternion(),new T.Vector3(r,r*.82,r*.91))
      for(const [x,d,h] of trees){
        const y=grade(x,d),fork=v(x+.08,d,y+h*.4)
        limb(v(x,d,y-.18),fork,h*.038)
        for(let n=0;n<9;n++){
          const a=n*2.4,u=Math.cos(a),w=Math.sin(a),r=h*(.23-.014*n)
          if(n<4)limb(v(x,d,y+.3),v(x+.36*u,d+.36*w,y-.05),.083)
          const end=v(x+u*r,d+w*r,y+h*(.56+.039*n))
          const branch=v(x+.08,d,y+h*(.3+n*.047))
          if(n>2)limb(v(x+.08,d,y+h*(.3+(n-1)*.047)),branch,h*.02)
          limb(branch,end,h*.014)
          for(let k=-1;k<=1;k++){
            const p=x+u*r+w*k*h*.085,q=d+w*r-u*k*h*.085,t=y+h*(.62+.039*n+.025*k)
            limb(end,v(p,q,t),h*.005)
            leaf(p,q,t,h*.115,n+1+k)
          }
        }
      }
      for(let n=0;n<16;n++){
        const x=east?-1.98-.24*Math.sin(n):5.15+n*.24,d=east?-.6+n*.34:-4.37+.21*Math.sin(n)
        leaf(x,d,grade(x,d)+.36,.41+.1*Math.cos(n),n)
      }
      for(const [col,{list,wood}] of batches){
        const mesh=new T.InstancedMesh(wood?new T.CylinderGeometry(.54,1,1,6):new T.IcosahedronGeometry(1,1),new T.MeshLambertMaterial({color:col}),list.length)
        list.forEach((m,n)=>mesh.setMatrixAt(n,m))
        parent.add(mesh)
      }
    }
    replaceDefault(cell,h,{id,height:east?7.25:4.15,draw,blockedAt})
  }
}
