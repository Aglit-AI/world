// Cour Napoléon, Richelieu south elevation. OSM contributors via OFM
// 20261220_080001_pt 8298/5636. Outer hidden feature 32622970, existing
// east gallery 5380220 and two raised glass courts from 5370010.
// https://musee.louvre.fr/decouvrir/le-palais/lumiere-sur-la-sculpture
// Commons: South facade of the Richelieu Wing, Louvre 27 February 2016
// and Paris - Palais du Louvre, Pavillon Richelieu - 7 June 2016.
// Elevations estimated from bay pitch. No interior admission or map pin.
import {handmade} from '../handmade.js'
const yaw=-.361,c=Math.cos(yaw),s=Math.sin(yaw)
const lime='#dfccab',chalk='#f1dfc1',shade='#ad967b',slate='#414959',zinc='#838894'
export function apply(data,frame,key,i,j){
  if(i!==8298||j!==5636)return
  const [ox,oz]=frame.position(48.861027,2.335859)
  const world=(a,b)=>[ox+a*c+b*s,oz-a*s+b*c]
  const local=(x,z)=>[(x-ox)*c-(z-oz)*s,(x-ox)*s+(z-oz)*c]
  const all=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(Math.hypot(h.x-ox,h.z-oz)>155||h.rim.length!==1)continue
    all.push({h,r:h.rim[0].map(p=>local(...p))})
  }
  function match(height,marks){
    const hits=all.filter(({h,r})=>Math.abs(h.height-height)<.6&&
      marks.every(([u,v])=>r.some(([a,b])=>Math.hypot(a-u,b-v)<1.35)))
    if(hits.length!==1)return
    const h=hits[0].h
    if(!h.authored&&!h.protected&&!h.campusArt&&!h.lift&&!h.part&&!h.tiered&&!h.model&&!h.edited&&!h.entry&&!h.outlets?.length)return h
  }
  const marly=match(38,[[-67.4,-82.1],[-67.5,-123.6],[-11,-81.9],[-11,-118.5]])
  const puget=match(38,[[12.2,-81.4],[67.1,-80.7],[67.7,-109.1],[13.2,-116.7]])
  const east=match(10,[[12.2,-81.4],[64.6,-80.6],[64.6,-60.5],[11.9,-61.2]])
  if(!marly||!puget||!east)return
  // No overlays on a newly restored wing or an independent building.
  if(all.some(({h,r})=>h!==east&&h!==puget&&h!==marly&&r.some(([a,b])=>
    a> -66&&a<65&&b> -80&&b< -58)))return
  const [ax,az]=world(0,-61)
  const anchor={x:ax,z:az}
  function shell(h,id,height,art){
    Object.assign(h,handmade,{anchor,height,pitched:false,shape:'flat',colour:lime,
      tile:slate,unknown:false,fittings:[],campusArt:{id:'richelieu-'+id,wall(){},...art}})
  }
  function add(x,d,w,t,height,lift,id,art){
    const [X,Z]=world(x,d),k=key(X,Z)
    if(!data.cells.has(k))data.cells.set(k,{houses:[],roads:[],rails:[],trees:[],sites:[]})
    const h={x:X,z:Z,size:w*t,lift,rim:[[[x-w/2,d-t/2],[x+w/2,d-t/2],
      [x+w/2,d+t/2],[x-w/2,d+t/2]].map(p=>world(...p))]}
    shell(h,id,height,art)
    data.cells.get(k).houses.push(h)
  }
  // Match the returned tile's two court rings. Their 38 m extrusion is
  // a common building part height, not a surveyed glass roof ridge.
  for(const [h,id] of [[marly,'marly'],[puget,'puget']]){
    // Inset shallow glazed lantern on each irregular court deck. Separate
    // the daylight roof from the high pavilion datum. Fit is approximate.
    const mid=id==='marly'?-39:39,front=-83,depth=id==='marly'?34:25
    shell(h,id,22,{roof(b,cap,{quad,tri}){
      const [x,z]=world(mid,front-depth/2)
      const p=(a,d,y)=>{const [X,Z]=world(mid+a,front-d);return [X,cap+y,Z]}
      for(const k of [-1,1]){
        const v=depth/2
        const at=(a,t)=>p(a,v+k*v*(1-t),.07+3.3*t)
        for(let j=0;j<24;j++){
          const l=j*2-24,r=l+2
          for(const [u,w,col] of [[l,l+.095,zinc],[l+.095,r,j%3?'#78929c':'#829da5']]){
            const A=at(u,0),B=at(w,0),C=at(w,1),D=at(u,1)
            if(k===-1)quad(A,B,C,D,col)
            else quad(B,A,D,C,col)
          }
        }
        const a=p(k*24,0,.07),m=p(k*24,v,3.37),c=p(k*24,depth,.07)
        if(k===1)tri(a,c,m,'#687d85')
        else tri(c,a,m,'#687d85')
      }
      return {x,z,w:24,d:depth/2,yaw,top:cap+3.37,
        height(X,Z){return cap+.07+3.3*Math.max(0,1-Math.abs(local(X,Z)[1]-front+depth/2)*2/depth)}}
    }})
    h.tile='#778894'
  }
  function wing(mid,front,w,pavilion=false){
    const n=pavilion?3:9,pitch=w/n,eave=pavilion?28:22
    const back=-81,depth=front-back
    return {
      roof(b,cap,{quad,box}){
        const rise=pavilion?10:5
        const point=(a,y,d)=>{const [x,z]=world(mid+a,front-d);return [x,cap+y,z]}
        const level=(u,y)=>[point(-w/2+u,y,u),point(w/2-u,y,u),
          point(w/2-u,y,depth-u),point(-w/2+u,y,depth-u)]
        let last=level(0,0)
        for(const [u,y] of pavilion?[[1.2,4.7],[3.4,8],[6,10]]:[[4,5]]){
          const next=level(u,y)
          for(let k=0;k<4;k++){
            const j=(k+1)%4
            quad(last[k],last[j],next[j],next[k],k===0?slate:'#505766')
          }
          last=next
        }
        quad(...last,slate)
        const [x,z]=world(mid,front-depth/2)
        return {x,z,w:w/2,d:depth/2,yaw,top:cap+rise,height(X,Z){
          const [a,d]=local(X,Z)
          const u=Math.max(0,Math.min(w/2-Math.abs(a-mid),front-d,d-back))
          return cap+(pavilion?Math.min(10,u*4.7/1.2,4.7+(u-1.2)*1.5,8+(u-3.4)*2/2.6):Math.min(5,u*1.25))
        }}
      },
      drawElevation(b,{i,top,box,quad,tri,T,parent}){
        if(i)return true
        const origin=top-eave
        const point=(a,y,d=0)=>{const [x,z]=world(a,front+d);return [x,origin+y,z]}
        function piece(a,y,d,w,h,t,color,role){
          box(...point(a,y,d),w,h,t,yaw,color,role)
        }
        const left=mid-w/2,right=mid+w/2
        // Replace the whole elevation, keeping side/rear closures. Divide
        // the stone by the actual pane extents, including recessed reveals.
        const windows=[]
        const low=pavilion?9.45:-6
        function field(a,b,y,h,d,color){
          if(b<=a||h<=y)return
          quad(point(a,y,d),point(b,y,d),point(b,h,d),point(a,h,d),color)
        }
        for(const k of [-1,1]){
          const x=mid+k*w/2
          const f=pavilion?0:-1.23
          const a=point(x,low,f),b=point(x,low,-depth)
          const m=point(x,eave,-depth),n=point(x,eave,f)
          if(!pavilion){
            const A=point(x,9.45,.11),B=point(x,9.45,f),C=point(x,eave,.11)
            if(k===1)quad(A,B,n,C,lime)
            else quad(B,A,C,n,lime)
          }
          if(k===1)quad(a,b,m,n,lime)
          else quad(b,a,n,m,lime)
        }
        quad(point(right,low,-depth),point(left,low,-depth),point(left,eave,-depth),point(right,eave,-depth),shade)
        // Floor soffits can be seen through the arcade. Keep the central
        // underpass clear all the way to the existing passage behind.
        for(const y of [9.45,17.25,...(pavilion?[22]:[])]){
          const d=y===9.45&&!pavilion?-1.23:0
          quad(point(left,y,d),point(left,y,-depth),point(right,y,-depth),point(right,y,d),shade)
        }
        function course(x,y,w,h,d,lo,hi,n){
          const a=x-pitch/2,b=x+pitch/2
          const light=['#e3d2b5','#dac8a9','#e9d9ba','#d6c3a4'][n%4]
          field(a,b,lo,y,d,light)
          field(a,x-w/2,y,y+h,d,lime)
          field(x+w/2,b,y,y+h,d,light)
          field(a,b,y+h,hi,d,lime)
          for(const k of [-1,1]){
            const u=x+k*w/2
            const A=point(u,y,d),B=point(u,y,d-.32),C=point(u,y+h,d-.32),D=point(u,y+h,d)
            if(k===-1)quad(A,B,C,D,shade)
            else quad(B,A,D,C,shade)
          }
          pane(x,y,w,h,d-.18)
        }
        function pane(x,y,w,h,d){
          const a=point(x-w/2,y,d),b=point(x+w/2,y,d)
          const c=point(x+w/2,y+h,d),e=point(x-w/2,y+h,d)
          windows.push(...a,...b,...c,...a,...c,...e)
          piece(x,y+h/2,d+.06,.092,h,.09,'#493932','windowFrame')
          for(const q of [.56,.8])piece(x,y+h*q,d+.06,w,.083,.09,'#493932','windowFrame')
          for(const k of [-1,1])piece(x+k*w/2,y+h/2,d+.12,.16,h+.24,.24,chalk)
          piece(x,y-.1,d+.13,w+.6,.22,.39,shade)
        }
        for(const [y,h,t,col] of [[9.6,.48,.83,shade],[10,.38,1.08,chalk],[10.34,.2,.8,lime],
          [17,.31,.66,chalk],[21.42,.56,.78,shade],[21.83,.34,1.03,chalk]]){
          piece(mid,y,0,w,h,t,col)
        }
        function arch(x,r,spring,d){
          const at=(k,u,v)=>point(x+u*Math.cos(k*Math.PI/12),spring+u*Math.sin(k*Math.PI/12),v)
          for(let k=0;k<12;k++){
            const a=at(k,r,d),b=at(k+1,r,d)
            quad(a,at(k,r+.29,d),at(k+1,r+.29,d),b,k%2?chalk:lime)
            quad(a,b,at(k+1,r,d-.68),at(k,r,d-.68),shade)
            quad(at(k,r+.29,d-.08),point(x+(r+.29)*Math.cos(k*Math.PI/12),9.54,d-.08),
              point(x+(r+.29)*Math.cos((k+1)*Math.PI/12),9.54,d-.08),at(k+1,r+.29,d-.08),lime)
          }
          piece(x,spring+r+.12,d,.5,.56,.37,chalk)
        }
        for(let j=0;j<n;j++){
          const x=left+(j+.5)*pitch
          const r=pavilion?2.35:1.94
          if(!pavilion||j===1)arch(x,r,6.43,.48)
          else{
            // Rectangular flanking passages with a recessed oculus.
            piece(x,6.91,-.03,4.72,5.08,.89,lime)
            piece(x,4.49,.41,5.03,.39,.58,chalk)
            for(let q=0;q<16;q++){
              const ring=(u,v)=>point(x+Math.cos(u*Math.PI/8)*v,7+Math.sin(u*Math.PI/8)*v,.45)
              tri(point(x,7,.45),ring(q,.83),ring(q+1,.83),'#3f3733')
              quad(ring(q,.83),ring(q,1.04),ring(q+1,1.04),ring(q+1,.83),chalk)
            }
          }
          if(!pavilion){
            piece(x,.78,-.04,pitch,1.56,.42,lime)
            piece(x,1.94,.06,pitch,.19,.37,chalk)
            for(let q=-4;q<=4;q++)piece(x+q*.38,1.66,.07,.13,.5,.18,shade)
            course(x,2.05,2.38,5.37,-1.23,-6,9.45,j)
          }
          course(x,11,2.29,4.22,.11,9.45,17.25,j)
          course(x,17.85,1.57,2.65,.11,17.25,22,j+2)
          const ped=(a,y)=>point(x+a,y,.58)
          tri(ped(-1.74,15.42),ped(1.74,15.42),ped(0,16.43),chalk)
          piece(x,15.38,.42,3.65,.24,.53,shade)
          if(pavilion){
            course(x,22.42,2.4,4.49,.12,22,28,j)
          }else if(j%2===0){
            piece(x,23.38,-2.48,1.75,2.8,2.12,shade)
            piece(x,24.86,-2.48,2.04,.31,2.43,chalk)
          }
        }
        for(let j=0;j<=n;j++){
          const x=left+j*pitch
          const width=pitch-(pavilion?4.7:3.88)
          piece(x,4.45,-.38,width,9.28,1.68,lime)
          for(const y of [2.14,3.19,4.24,5.29,6.34,7.39,8.44])
            field(x-width/2,x+width/2,y,y+.053,.475,shade)
          for(const k of pavilion?[-.57,.57]:[0]){
            piece(x+k,5,.66,.61,7.15,.67,chalk)
            for(const [y,t] of [[1.31,.48],[8.41,.36],[8.75,.31]])
              piece(x+k,y,.64,.96,t,.9,shade)
          }
          if(j>0&&j<n){
            piece(x,11.03,.75,1,.15,.95,chalk)
            piece(x,13.03,.68,.95,.35,.57,lime)
            piece(x,10.66,.68,1.25,.61,1.14,shade)
            piece(x,12.15,.72,.73,2.44,.64,chalk)
            piece(x,13.55,.69,.43,.54,.44,lime)
          }
        }
        for(const y of [10.62,15.97,16.32,17.45,20.94]){
          field(left,right,y,y+.044,.13,shade)
        }
        if(pavilion){
          for(const k of [-1,1]){
            piece(mid+k*8.66,30,-4,1.37,7.6,1.44,lime)
            piece(mid+k*8.66,34,-4,1.81,.56,1.77,chalk)
          }
          piece(mid,37.85,-depth/2,w-11.8,.37,depth-11.8,zinc)
          tri(point(left,27.91,.64),point(right,27.91,.64),point(mid,31.77,.64),lime)
          piece(mid,27.85,.31,w+.86,.65,1.27,chalk)
        }
        const geometry=new T.BufferGeometry()
        geometry.setAttribute('position',new T.Float32BufferAttribute(windows,3))
        const mat=new T.MeshBasicMaterial({color:'#66828c',transparent:true,opacity:.6,
          depthWrite:false,side:T.DoubleSide})
        const glass=new T.Mesh(geometry,mat)
        glass.userData.glass=true
        parent.add(glass)
        const release=()=>{parent.removeEventListener('removed',release);geometry.dispose();mat.dispose()}
        parent.addEventListener('removed',release)
        return true
      }
    }
  }
  shell(east,'east',22,wing(38.25,-60.55,52.5))
  add(-38,-71.5,53,19,22,0,'west',wing(-38,-62,53))
  add(.5,-70,23,22,28,9.45,'pavilion',wing(.5,-59,23,true))
  for(const j of [0,1,2,3])add(-11+j*23/3,-60.13,2.94,3.4,9.45,0,'pier-'+j,{})
}
