// Spruce, east side. OSM way outlines, Google aerial and March 2025 Street View.
// Heights, hidden elevations, garden species and grade transitions inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  const yaw=Math.atan(.161),a=Math.cos(yaw),b=Math.sin(yaw)
  for(const [id,lat,lon,W,L] of [
    ['826280097',37.8796071,-122.265686,7.96,13],
    ['826280103',37.8794966,-122.2656901,8.62,19.2]
  ]){
    const green=W<8,[X,Z]=frame.position(lat,lon)
    // s south from north lot edge, d east from western wall
    const pos=(s,d)=>[X+a*d+b*s,Z-b*d+a*s]
    const uv=([x,z])=>[b*(x-X)+a*(z-Z),a*(x-X)-b*(z-Z)]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const points=h.rim[0].map(uv),s=points.map(p=>p[0]),d=points.map(p=>p[1])
      if(Math.abs(Math.min(...s))<1.2&&Math.abs(Math.max(...s)-W)<1.2&&
         Math.abs(Math.min(...d)+(green?.8:0))<1.4&&Math.abs(Math.max(...d)-L-(green?0:3.1))<1.6)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
       h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const D=green?0:3.8,door=green?1.75:.88,split=green?3.5:1.74
    const H=green?8.75:7.6,step=green?.32:1.22
    const edges=[[0,D,split,D],[split,D,split,green?-.82:0],
      [split,green?-.82:0,green?6.7:W,green?-.82:0],
      ...(green?[[6.7,-.82,6.7,0],[6.7,0,W,0]]:[]),
      [W,0,W,L],...(green?[[W,L,0,L]]:[[W,L,6.1,L],[6.1,L,6.1,L+3.1],
      [6.1,L+3.1,1.8,L+3.1],[1.8,L+3.1,1.8,L],[1.8,L,0,L]]),[0,L,0,D]]
    const tree=green?[6.3,-2.7]:[6.9,-1.6]
    function blockedAt(x,z){
      const [s,d]=uv([x,z])
      if(Math.hypot(s-tree[0],d-tree[1])<.14)return true
      if(!green&&d<D&&d>D-2.5&&Math.abs(Math.abs(s-door)-.76)<.09)return true
      return edges.some(([u,v,m,n],k)=>{
        if(!k&&Math.abs(s-door)<.68)return false
        return s>=Math.min(u,m)-.11&&s<=Math.max(u,m)+.11&&d>=Math.min(v,n)-.11&&d<=Math.max(v,n)+.11
      })
    }
    function draw(B,{box,glassSheet,ground,T,parent}){
      const wall=green?'#879385':'#d7cabc',trim=green?'#ede4cd':'#685f58'
      const roof=green?'#94867e':'#e3e1dc',path=green?'#b1a79b':'#a25644'
      function block(s,d,y,w,l,t,c){
        if(w<=0||l<=0||t<=0)return
        const [x,z]=pos(s,d)
        box(x,B.base+y+t/2,z,l,t,w,yaw,c)
      }
      const grade=(s,d)=>ground(...pos(s,d))-B.base
      for(const [k,[u,v,m,n]] of edges.entries()){
        const side=u===m,len=Math.hypot(u-m,v-n)
        const panel=(q,y,w,t,c,depth=.18)=>block((u+m)/2+(side?0:q),(v+n)/2+(side?q:0),y,side?depth:w,side?w:depth,t,c)
        const top=green&&k===2?H+.9:H
        const corner=(q,y)=>{
          const [x,z]=pos((u+m)/2+(side?0:q),(v+n)/2+(side?q:0))
          return [x,B.base+y,z]
        }
        const bay=k===2, count=bay?(green?3:2):Math.floor(len/3.1)
        function band(bottom,head,sill){
          if(!count){panel(0,bottom,len,head-bottom,wall);return}
          const pitch=len/count,width=bay?(green?pitch-.19:2.34):1.05
          const h=1.86
          panel(0,bottom,len,sill-bottom,wall)
          panel(0,sill+h,len,head-sill-h,wall)
          for(let r=0;r<count;r++){
            const q=pitch*(r+.5)-len/2,margin=(pitch-width)/2
            for(const sign of [-1,1]){
              panel(q+sign*(width+margin)/2,sill,margin,h,wall)
              panel(q+sign*(width-.068)/2,sill,.068,h,trim,.215)
              panel(q,sill+h/2+sign*(h-.07)/2,width-.136,.07,trim,.215)
            }
            glassSheet(corner(q-width/2+.068,sill+.07),corner(q+width/2-.068,sill+.07),h-.14)
            if(bay&&!green){
              for(const sign of [-1,1])panel(q+sign*.37,sill+.07,.052,h-.14,trim,.08)
              // Partly lowered upper blinds seen from Spruce. Keep daylight between slats.
              if(bottom===mid)for(let j=0;j<12;j++){
                block((u+m)/2+q,.17,sill+1.71-j*.081,width-.16,.045,.023,'#bebbb0')
              }
            }else{
              panel(q,sill+.84,width-.136,.042,trim,.08)
              if(!bay)panel(q,sill+.07,.043,h-.14,trim,.08)
            }
            panel(q,sill-.05,width+.12,.08,trim,.31)
          }
        }
        const mid=step+3.19
        if(k)band(-1.5,mid,step+.94)
        else{
          for(const sign of [-1,1])panel(sign*(len+1.44)/4,-1.5,len/2-.72,mid+1.5,wall)
          for(let r=0;r<24;r++){
            const q=(r-11.5)*.06,y=step+2.18+(green?Math.sqrt(.72**2-q*q):0)
            panel(q,y,.061,mid-y,wall)
            if(green)panel(q,y,.061,.15,'#584c55',.24)
          }
          for(const sign of [-1,1]){
            block(door+sign*.72,D+.48,step,.11,.97,2.2,trim)
            block(door+sign*.5825,D+.99,step+.94,.335,.1,1.2,'#503730')
          }
          block(door,D+.99,step,1.5,.1,.94,'#503730')
          block(door,D+.99,step+2.14,1.5,.1,.31,'#503730')
          const paneEnd=sign=>{
            const [x,z]=pos(door+sign*.415,D+.99)
            return [x,B.base+step+.94,z]
          }
          glassSheet(paneEnd(-1),paneEnd(1),1.2)
          block(door,D+.47,step-.1,1.46,1.2,.1,path)
        }
        band(mid,top,step+4.13)
        panel(0,top-.12,len+.25,.17,trim,.36)
        panel(0,top,len+.32,.1,roof,.4)
      }
      for(const y of [step,step+3.19]){
        const floor=(s,d,w,l)=>block(s,d,y-.14,w,l,.14,'#92775e')
        floor(W/2,(D+L)/2,W,L-D)
        if(green)floor(5.1,-.41,3.2,.82)
        else{
          floor((W+split)/2,D/2,W-split,D)
          floor(3.95,L+1.55,4.3,3.1)
        }
      }
      block(W/2,(D+L)/2,H-.23,W,L-D,.22,roof)
      if(green){
        block(5.1,1.6,H-.24,3.2,4.9,.24,roof)
        for(const s of [3.5,6.7])block(s,1.6,H,.17,4.9,.9,wall)
        block(5.1,4,H,3.2,.16,.9,wall)
        block(5.1,1.6,H+.85,3.2,4.9,.12,roof)
        for(let r=0;r<8;r++)block(5.3,4.7+r*.97,H,3.8,.93,.09,'#32394c')
      }else{
        block((W+split)/2,D/2,H-.23,W-split,D,.22,roof)
        block(3.95,L+1.55,H-.23,4.3,3.1,.22,roof)
      }
      const N=green?2:8
      for(let r=0;r<N;r++){
        const d=D-.16-r*.31,y=step*(1-r/N)+grade(door,D-N*.31)*r/N
        block(door,d,y-1.6,1.44,.32,1.6,path)
        if(!green)for(const sign of [-1,1]){
          block(door+sign*.76,d,y-1.6,.15,.32,2.12,wall)
          block(door+sign*.76,d,y+.52,.17,.32,.07,trim)
        }
      }
      for(let d=-6;d<D-N*.31;d+=.3){
        block(door,d,grade(door,d)-.15,1.36,.305,.19,path)
        if(d<-.9)block((W+door+.8)/2,d,grade(W/2,d)-.16,W-door-.8,.31,.17,green?'#665043':'#697d41')
      }
      const [s,d]=tree,g=grade(s,d)
      // Batch the garden separately from the plaster and stepped masonry.
      const batches=new Map(),up=new T.Vector3(0,1,0)
      const point=(u,v,y)=>{
        const [x,z]=pos(u,v)
        return new T.Vector3(x,B.base+y,z)
      }
      function add(color,wood,p,rotation,scale){
        const key=(wood?'w':'l')+color
        if(!batches.has(key))batches.set(key,[])
        batches.get(key).push(new T.Matrix4().compose(p,rotation,scale))
      }
      function branch(A,C,r,color='#685344'){
        const axis=C.clone().sub(A),length=axis.length()
        if(length<.001)return
        add(color,true,A.clone().lerp(C,.5),new T.Quaternion().setFromUnitVectors(up,axis.normalize()),
          new T.Vector3(r,length,r))
      }
      function leaf(u,v,y,size,c){
        add(c,false,point(u,v,y),new T.Quaternion().setFromAxisAngle(up,u*7+v),
          new T.Vector3(size,.76*size,.85*size))
      }
      for(let r=0;r<(green?34:9);r++){
        const u=door+1.26+(r*1.74)%(W-door-1.8),v=-1.35-(r*.73)%4.1
        leaf(u,v,grade(u,v)+.28,.35+.17*Math.sin(r),['#536238','#344e36','#737546'][r%3])
      }
      const height=green?4.7:2.8
      const base=point(s,d,g-.1),fork=point(s+.09,d,g+height*.46)
      branch(base,fork,.142)
      branch(fork,point(s-.08,d+.04,g+height),.087)
      for(let r=0;r<5;r++){
        const u=s+.34*Math.cos(1.257*r),v=d+.34*Math.sin(1.257*r)
        branch(point(s,d,g+.19),point(u,v,grade(u,v)-.07),.088)
      }
      for(let r=0;r<12;r++){
        const t=r*2.4,radius=(12-r)*.099
        const u=s+Math.cos(t)*radius,v=d+Math.sin(t)*radius,y=g+height*(.66+r*.037)
        const joint=point((s+u)/2,(d+v)/2,y-.43)
        branch(fork.clone().lerp(point(s-.08,d+.04,g+height),r/13),joint,.046)
        for(let q=-1;q<=1;q++){
          const x=u+q*.29*Math.sin(t),z=v-q*.29*Math.cos(t),top=y+.13*q
          branch(joint,point(x,z,top),.021)
          leaf(x,z,top,.39+.09*Math.sin(t+q),['#475830','#687539','#859247'][(r+q+3)%3])
        }
      }
      if(!green){
        // Low iron handrail on the outer brick walk.
        const u=door+.66
        let previous
        for(const v of [-5.85,-4.75,-3.65]){
          const y=grade(u,v),top=point(u,v,y+.87)
          branch(point(u,v,y),top,.028,'#332f2e')
          if(previous)branch(previous,top,.034,'#332f2e')
          previous=top
        }
      }
      for(const [key,matrices] of batches){
        const geometry=key[0]==='w'?new T.CylinderGeometry(.57,1,1,7):new T.IcosahedronGeometry(1,1)
        const mesh=new T.InstancedMesh(geometry,new T.MeshLambertMaterial({color:key.slice(1)}),matrices.length)
        matrices.forEach((matrix,index)=>mesh.setMatrixAt(index,matrix))
        mesh.instanceMatrix.needsUpdate=true
        parent.add(mesh)
      }
    }
    replaceDefault(cell,h,{id,height:H+(green?1:.12),draw,blockedAt})
  }
}
