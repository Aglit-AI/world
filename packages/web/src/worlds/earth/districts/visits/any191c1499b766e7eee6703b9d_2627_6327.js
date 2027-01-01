// OSM contributors (ODbL), Google aerial and July 2024 Addison/Kala Bagai panoramas.
// Heights, rear finishes, door depths and roof equipment inferred. No unconfirmed tenants.
import {installed,replaceDefault} from '../outline.js'
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  const A=[6260,3480],B=[5342,3308],C=[5028,5988],D=[5955,6082]
  for(const studio of [false,true]){
    const expected=(studio?[B,[3947,3048],[3636,5527],[3802,5864],C]:[A,B,C,D])
      .map(([a,b])=>frame.position(37.871+a/1e7,-122.267-b/1e7))
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const ring=h.rim?.[0]
      if(!ring||ring.length<expected.length||ring.length>expected.length+2)continue
      if(expected.every(([a,b])=>ring.some(([x,z])=>Math.hypot(x-a,z-b)<.93)))matches.push({cell,h})
    }
    if(matches.length!==1)continue
    const [{cell,h}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.entry||h.claimed||h.reserved||h.reconstruction||
      h.arrivalDoor||h.front?.entrance!=null||h.doors?.length||h.physicsDoors?.length||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4||h.rim.length!==1)continue
    const ring=h.rim[0],height=studio?16:8.4
    const p=expected.map(([a,b])=>ring.find(([x,z])=>Math.hypot(x-a,z-b)<.93))
    const edges=p.map(([x,z],n)=>{
      const [u,v]=p[(n+1)%p.length],L=Math.hypot(u-x,v-z)
      const west=n===p.length-2,face=west||studio&&(n===1||n===2)
      const count=!studio?2:west?4:n===1?5:1
      return {x,z,L,c:(u-x)/L,s:(v-z)/L,west,face,count}
    })
    if(edges.some(e=>e.L<1.4))continue
    const door=(e,k)=>e.face&&(studio?k%2===0:k===0)
    function blockedAt(X,Z){
      return edges.some(e=>{
        const {x,z,c,s,L,count}=e,t=(X-x)*c+(Z-z)*s,d=(X-x)*s-(Z-z)*c
        if(e.west){
          if(studio&&Math.hypot(t-L*.49,d-3.1)<.48)return true
          if(!studio&&(Math.hypot(t-L*.69,d-4.35)<.27||
            Math.abs(t-L*.45)<.83&&Math.abs(d-2.68)<.27))return true
        }
        if(t<-.12||t>L+.12||Math.abs(d)>.17)return false
        const k=Math.floor(t*count/L)
        return !door(e,k)||Math.abs(t-(k+.5)*L/count)>.95
      })
    }
    function draw(b,{box,tri,ground}){
      const base=b.base??ground(b.x,b.z),H=(b.eave??base+height)-base
      const ivory='#eee4d1',trim='#fff6de',iron='#574940',glass='#344758',brick='#995c49'
      for(const y of [0,H]){
        const v=p.map(([x,z])=>[x,base+y,z])
        for(let k=2;k<v.length;k++)tri(v[0],v[k],v[k-1],y?'#b8afa1':'#988778')
      }
      edges.forEach(e=>{
        const {x,z,c,s,L,count,west,face}=e,yaw=-Math.atan2(s,c)
        const put=(t,y,d,w,a,r,col,angle=0)=>box(x+c*t+s*d,base+y,z+s*t-c*d,w,a,r,yaw+angle,col)
        const band=(y,a,d,r,col)=>put(L/2,y,d,L+.04,a,r,col)
        band(H+.19,.4,0,.25,ivory)
        if(!face){band((H-1)/2,H+1,0,.22,studio?brick:'#ccc7be');return}
        const W=L/count,F=studio?5:5.6
        const point=(t,y,d)=>[x+c*t+s*d,base+y,z+s*t-c*d]
        const level=(t,d)=>{
          const [u,,v]=point(t,0,d)
          return (ground?.(u,v)??base)-base
        }
        // Recess floors meet the actual paving on each side of the opening.
        for(let k=0;k<count;k++)if(door(e,k)){
          const t=(k+.5)*W,r=.415*W
          const sill=(q,d)=>point(q,d<0?.026:level(q,d)+.025,d)
          const a=sill(t-r,-.91),b=sill(t+r,-.91),c1=sill(t+r,.65),d=sill(t-r,.65)
          tri(a,b,c1,'#bcafa0');tri(a,c1,d,'#bcafa0')
        }
        if(west){
          // Dimensions inferred from the sidewalk photos. Keep clear of the portals.
          const t=studio?L*.49:L*.45,d=studio?3.1:2.68,y=level(t,d)
          if(studio){
            for(let q=0;q<12;q++){
              const a=q*Math.PI/6,C=Math.cos(a),S=Math.sin(a)
              for(let j=0;j<3;j++){
                const r=.37+j*.045
                put(t+C*r,y+.13+j*.25,d+S*r,.55*r,.26,.075,'#b7b7af',a+Math.PI/2)
              }
              const blade=(r,h,w)=>point(t+C*r-S*w,y+h,d+S*r+C*w)
              const l=blade(.18,.97,-.08),m=blade(.18,.97,.08)
              const tip=blade(.51+.13*Math.cos(5*a),1.48+.38*Math.sin(3*a),0)
              for(const [u,v] of [[l,m],[m,l]]){
                tri(blade(0,.67,0),u,v,'#535730')
                tri(u,tip,v,q%2?'#889448':'#775941')
              }
            }
            put(t,y+.66,d,.72,.1,.72,'#594438')
          }else{
            for(const u of [-.67,.67]){
              put(t+u,y+.22,d,.065,.48,.46,iron)
              put(t+u,y+.65,d+.23,.065,.55,.065,iron)
            }
            for(let q=0;q<5;q++){
              put(t,y+.46,d-.2+q*.1,1.64,.045,.075,'#374445')
              put(t,y+.56+q*.085,d+.23,1.64,.06,.045,'#374445')
            }
            const T=L*.69,D=4.35,g=level(T,D)
            const pt=(a,h,r)=>point(T+Math.cos(a)*r,g+h,D+Math.sin(a)*r)
            // Tapered trunk, root flares, ascending forks and overlapping foliage.
            const limb=(a,b,r,R)=>{
              const v=(p,k,w)=>[p[0]+w*Math.cos(k),p[1],p[2]+w*Math.sin(k)]
              for(let j=0;j<8;j++){
                const k=j*Math.PI/4,n=k+Math.PI/4,col=j%2?'#73634e':'#675540'
                tri(v(a,k,r),v(b,k,R),v(b,n,R),col)
                tri(v(a,k,r),v(b,n,R),v(a,n,r),col)
              }
            }
            const crown=(o,r,shade)=>{
              const v=(j,k)=>{
                const a=j*Math.PI/5,b=k*Math.PI/4,w=r*Math.sin(b)*(1+.085*Math.cos(3*a+k))
                return [o[0]+w*Math.cos(a),o[1]-1.13*r*Math.cos(b),o[2]+w*Math.sin(a)]
              }
              for(let j=0;j<10;j++)for(let k=0;k<4;k++){
                const col=k<2?'#416032':shade
                if(k)tri(v(j,k),v(j,k+1),v(j+1,k),col)
                if(k<3)tri(v(j+1,k),v(j,k+1),v(j+1,k+1),col)
              }
            }
            limb(pt(0,-.23,0),pt(0,.45,0),.44,.24)
            limb(pt(0,.45,0),pt(0,3.4,0),.24,.18)
            limb(pt(0,3.4,0),pt(.4,7,.34),.18,.065)
            for(let q=0;q<7;q++){
              const a=q*2.4,h=3.05+q*.41
              const fork=pt(a,h+1.15,1.05)
              limb(pt(a,0,.56),pt(0,.36,0),.07,.16)
              limb(pt(.4,h,Math.max(0,h-3.4)*.094),fork,.125,.074)
              for(const side of [-1,1]){
                const end=pt(a+side*.36,h+2.32,2.22)
                limb(fork,end,.075,.023)
                crown(end,1.49+side*.11,q%2?'#729345':'#5d8437')
              }
            }
            crown(pt(.4,7.75,.34),2.37,'#80a24b')
          }
        }
        band((H+F)/2,H-F,0,.25,ivory)
        band(-.4,.8,0,.25,iron)
        band(H,.23,.18,.65,trim)
        band(H-.22,.15,.15,.47,iron)
        if(studio){
          band(F,.28,.15,.65,iron)
          band(F+.22,.16,.22,.67,trim)
          for(let m=0;m<8;m++)band(H+.15+m*.19,.22,-.16-m*.15,.24,m%2?'#aa5942':'#be7356')
          if(L>8)for(let t=3;t<L;t+=7){
            put(t,H+.85,-.55,2.1,1.6,1.3,ivory)
            put(t,H+1,-.04,1.75,1,.32,glass)
            put(t,H+1.68,-.53,2.45,.15,1.7,iron)
          }
        }
        for(let k=0;k<count;k++){
          const t=(k+.5)*W,R=W*.415,Y=F-R-.28,open=door(e,k)
          for(const side of [-1,1]){
            put(t+side*(W/2+R)/2,F/2,0,W/2-R,F,.42,studio?'#b7a48d':ivory)
            put(t+side*R,Y/2,-.39,.14,Y,.98,iron)
            put(t+side*R,Y,.1,.32,.19,.44,trim)
          }
          if(open){
            for(const side of [-1,1])put(t+side*(R+.96)/2,1.22,-.78,R-.96,2.44,.12,glass)
            put(t,1.23,-.78,.09,2.46,.12,iron)
          }else put(t,1.22,-.76,R*2,2.44,.14,glass)
          put(t,(2.44+F)/2,-.8,2*R,F-2.44,.15,glass)
          put(t,2.46,-.65,2*R,.12,.21,iron)
          for(let m=0;m<32;m++){
            const u=(m+.5)/16-1,hole=Y+R*Math.sqrt(1-u*u)
            put(t+u*R,(F+hole)/2,0,R/16+.006,F-hole,.36,ivory)
            put(t+u*R,hole,.17,R/16+.025,.16+.22*Math.abs(u)**8,.25,studio?iron:trim)
          }
          if(!studio&&k===1){
            put(t,1.38,-.23,W-.3,2.76,.48,'#cbc9bd')
            for(const q of [-.79,.79]){
              put(t+q,1.39,.08,1.4,2.26,.22,'#ae3432')
              put(t+q,1.48,.22,1.06,1.23,.12,glass)
              put(t+q,2.28,.22,1.26,.35,.12,trim)
            }
          }
          if(!studio?k===1:west&&k===count-1||L<5){
            for(let m=0;m<6;m++)put(t,3.66-m*.13,.14+m*.16,W-.33,.18,.22,studio?'#a43735':'#305588')
          }
          if(!studio)continue
          for(let f=0;f<3;f++){
            const y=F+1.93+f*3.58
            const bow=L<5||k%2===1
            if(!bow){
              put(t,y,.14,1.23,2.22,.16,trim)
              put(t,y,.24,1,2,.1,glass)
              put(t,y+.3,.31,1,.08,.1,trim)
              put(t,y-1.1,.24,1.37,.15,.33,iron)
              continue
            }
            for(let q=-3;q<=3;q++){
              const a=q*.31,u=t+Math.sin(a)*1.68,d=Math.cos(a)*1.68-.81
              put(u,y,d,.56,3.59,.23,ivory,-a)
              put(u,y,d+.14,.47,2.24,.12,glass,-a)
              for(const dy of [-1.42,-1.19,.48,1.2,1.58])put(u,y+dy,d+.23,.57,.1,.16,trim,-a)
            }
          }
        }
        if(studio&&west){
          for(let f=0;f<3;f++){
            const y=F+.45+f*3.58,t=L*.61
            put(t,y,.98,4.3,.11,1.55,'#958b79')
            for(let q=0;q<=18;q++)put(t-2.1+q*.233,y+.51,1.72,.04,1,.04,trim)
            put(t,y+1,1.72,4.32,.055,.06,trim)
            for(let q=0;q<16;q++)put(t-1.55+q*.2,y+.21*q,1,.23,.063,.76,'#958b79')
          }
        }
      })
      box(b.x,base+H+.43,b.z,studio?4:1.9,.86,2.4,.14,'#8c8880')
    }
    replaceDefault(cell,h,{id:studio?'kala-35089969':'kala-35089968',height,draw,blockedAt})
  }
}
