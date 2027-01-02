// Scenic Avenue. OSM contributors, Google aerial and April 2011 Street View.
// Heights, concealed north entry, rear bays and planting depths inferred.
import {installed,replaceDefault} from "../outline.js"

const sites=[
  [826242989,37.878855,-122.263167,10,15,5.9],
  [826242996,37.878718,-122.263175,15,9,6.65],
  [826242986,37.878554,-122.263137,12,21,8.25]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  sites.forEach(([id,lat,lon,width,length,height],kind)=>{
    const [cx,cz]=frame.position(lat,lon),matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length<3)continue
      const p=h.rim[0],xs=p.map(v=>v[0]),zs=p.map(v=>v[1])
      const x=Math.min(...xs),z=Math.min(...zs),w=Math.max(...xs)-x,l=Math.max(...zs)-z
      if(Math.hypot(x+w/2-cx,z+l/2-cz)<2.1&&Math.abs(w-width)<4&&Math.abs(l-length)<4)
        matches.push({cell,h,p,x:x+w/2,z:z+l/2})
    }
    if(matches.length!==1)return
    const [{cell,h,p,x:mx,z:mz}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
      h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
      h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
      h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
      (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const north=kind===0,flat=kind===1,south=kind===2
    const edges=p.map(([x,z],k)=>{
      const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z)
      if(L<.01)return
      const sign=(x-mx)*(v-z)-(z-mz)*(u-x)>0?1:-1
      const a=sign*(u-x)/L,b=sign*(v-z)/L,X=(x+u)/2,Z=(z+v)/2
      return {L,a,b,X,Z,at:(s,d)=>[X+a*s+b*d,Z+b*s-a*d]}
    }).filter(Boolean)
    // Local s runs south on the street face. d runs out toward Scenic.
    const street=edges.filter(e=>e.b>.84&&e.L>3.1)
    const front=street.sort((a,b)=>south?b.Z-a.Z:b.L-a.L)[0]
    if(!front)return
    const door=Math.min(front.L/2-.85,flat?1.7:north?2.6:.6)
    function blockedAt(x,z){
      return edges.some(e=>{
        const s=(x-e.X)*e.a+(z-e.Z)*e.b,d=(x-e.X)*e.b-(z-e.Z)*e.a
        return Math.abs(s)<e.L/2+.08&&Math.abs(d)<.16&&(e!==front||Math.abs(s-door)>.59)
      })
    }
    function draw(B,{box,tri,ground}){
      const base=B.base,top=B.eave-(flat?.32:1.72),wall=["#a8a38a","#d4c5aa","#dfd2b9"][kind]
      const trim=["#514b41","#638388","#703e32"][kind],cream="#e6d9be",iron="#383c39"
      const ridge=[mx,B.eave,mz],sill=base+(north?1.1:south?.72:.16)
      for(const e of edges){
        const {L,a,b,at}=e,m=L/2,entry=e===front,face=street.includes(e)
        function put(s,d,y,w,r,t,c){
          if(w<=0||r<=0)return
          const [x,z]=at(s,d)
          box(x,y+r/2,z,w,r,t,Math.atan2(-b,a),c)
        }
        const point=(s,d,y)=>{const [x,z]=at(s,d);return [x,y,z]}
        const low=Math.min(base,ground(...at(-m,0)),ground(...at(m,0)))-.36
        const slab=(l,r,y,t)=>put((l+r)/2,0,y,r-l,t-y,.19,wall)
        if(entry){
          slab(-m,door-.64,low,top)
          slab(door+.64,m,low,top)
          slab(door-.64,door+.64,low,sill)
          slab(door-.64,door+.64,sill+2.27,top)
        }else slab(-m,m,low,top)
        const roof=flat?"#aaa7a1":north?"#aa7855":"#784e43"
        tri(point(m,0,top),point(-m,0,top),ridge,roof,true)
        tri(point(-m,0,base),point(m,0,base),[mx,base,mz],"#90765f",true)
        put(0,0,top-.16,L+.24,.17,.45,flat?wall:"#493c34")
        if(flat||face){
          const count=Math.ceil(L/.21)
          for(let n=0;n<count;n++)put(-m+(n+.5)*L/count,.08,top,L/count+.01,.13,.5,n%3?"#a95433":"#874427")
        }
        const bays=Math.max(1,Math.round(L/3.4))
        function windowAt(s,y,w,r){
          put(s,.11,y,w,r,.09,trim)
          put(s,.17,y+.08,w-.16,r-.16,.035,"#52666b")
          for(let k=1;k<3;k++)put(s+w*(k/3-.5),.2,y,.046,r,.04,cream)
          put(s,.2,y+r*.63,w,.05,.04,trim)
          put(s,.14,y-.08,w+.15,.09,.25,cream)
        }
        if(L>1.75)for(let level=0;level<(north?1:2);level++){
          const y=sill+.64+level*2.92
          if(flat&&entry){
            for(const delta of [-1,0,1])windowAt(-1.06+delta*1.04,y,.98,1.78)
            if(level)for(let k=0;k<8;k++)put(door+(k%3-1)*.2,.11,y+.28*Math.floor(k/3),.08,.13,.04,iron)
          }else for(let n=0;n<bays;n++){
            const s=-m+(n+.5)*L/bays,w=Math.min(L/bays*.54,north?2.35:1.56)
            if(entry&&!level&&Math.abs(s-door)<w/2+.78)continue
            const stack=entry?m-1.1:m*.38
            if(south&&face&&L>5&&Math.abs(s-stack)<w/2+.65){
              const shifted=stack-1.37
              if(shifted>-m+.65&&(!entry||Math.abs(shifted-door)>1.42))
                windowAt(shifted,y,1.04,1.38)
              continue
            }
            windowAt(s,y,w,1.38)
          }
        }
        if(south&&face&&L>5){
          const s=entry?m-1.1:m*.38
          put(s,.29,low,1.05,top-low+1.35,.72,"#8e4936")
          for(let row=0;row<(top-low+1.25)/.13;row++){
            put(s,.656,low+row*.13,1.04,.014,.018,"#b57b60")
            for(let col=0;col<3;col++)put(s-.43+col*.31+(row%2)*.15,.657,low+row*.13,.012,.13,.017,"#ac705a")
          }
          for(let k=0;k<3;k++)put(s,.29,top+1.02+k*.12,1.21,.07,.82,"#673e32")
        }
        if(!entry)continue
        const path=north?2.35:flat?3.3:2.85
        for(const side of [-1,1]){
          put(door+side*.68,0,sill,.15,2.39,.55,cream)
          put(door+side*.55,-.27,sill,.13,2.25,.08,"#543b29")
        }
        put(door,0,sill+2.28,1.68,.19,.66,cream)
        put(door,-.29,sill+1.91,1.12,.32,.07,"#493429")
        if(flat){
          for(let k=0;k<12;k++){
            const t=Math.PI*k/12,u=Math.PI*(k+1)/12
            const arch=(v,r)=>point(door+r*Math.cos(v),.18,sill+1.81+r*.68*Math.sin(v))
            tri(arch(t,.56),arch(u,.56),arch(t,.69),cream,true)
            tri(arch(t,.69),arch(u,.56),arch(u,.69),cream,true)
          }
          put(-1.06,.42,sill+3.41,3.6,.16,.91,cream)
          put(-1.06,.85,sill+4.32,3.5,.055,.07,iron)
          for(let k=0;k<=24;k++)put(-2.78+k*.143,.85,sill+3.56,.027,.79,.035,iron)
        }
        if(south){
          for(const side of [-1,1]){
            tri(point(door+side*1.13,0,sill+2.5),point(door+side*1.13,1.33,sill+2.5),point(door,.4,sill+3.2),roof,true)
            put(door+side*.93,1.08,sill,.09,2.53,.09,iron)
          }
          tri(point(door-1.13,1.33,sill+2.5),point(door+1.13,1.33,sill+2.5),point(door,.4,sill+3.2),roof,true)
        }
        const steps=north?6:flat?2:5
        for(let k=0;k<10;k++){
          const d=path*(k+.5)/10,g=ground(...at(door,d)),y=k<steps?sill+(g-sill)*k/steps:g+.025
          put(door,d,Math.min(g,y)-.14,1.44,y-Math.min(g,y)+.14,path/10+.01,flat?"#bc927b":"#ada699")
          if(k<steps&&!flat)for(const side of [-1,1]){
            put(door+side*.75,d,y,.04,.86,.04,iron)
            put(door+side*.75,d,y+.84,.055,.055,path/10+.04,iron)
          }
        }
        // Overlapping rounded crowns, with the clipped taller pair at 1632.
        function foliage(x,y,z,r,h,seed,tone){
          const bands=[[.03,.42],[.32,.94],[.67,.89],[.91,.56],[1,.07]]
          const vertex=(i,j)=>{
            const [v,w]=bands[i],t=j*Math.PI/4+seed+i*.14
            const radius=r*w*(1+.1*Math.sin(3*t+seed))
            return [x+radius*Math.cos(t),y+h*v,z+radius*Math.sin(t)]
          }
          for(let i=0;i<4;i++)for(let j=0;j<8;j++){
            const c=tone[Math.min(3,Math.floor((i+(j+seed)%3)*.67))]
            const A=vertex(i,j),D=vertex(i+1,j+1)
            tri(A,vertex(i,j+1),D,c,true)
            tri(A,D,vertex(i+1,j),c,true)
          }
        }
        const deep=["#304527","#415c30","#526d39","#718345"]
        const lime=["#475c22","#617831","#7e9237","#9daa4a"]
        for(const f of street){
          const count=Math.floor(f.L/.83)
          for(let k=0;k<count;k++){
            const s=f.L*((k+.5)/count-.5)
            if(f===front&&Math.abs(s-door)<1.13)continue
            const [x,z]=f.at(s,1.04),g=ground(x,z),r=.38+.08*Math.sin(k*2),h=.5+.32*(k%3)
            box(x,g,z,.86,.09,1.56,Math.atan2(-f.b,f.a),"#735341")
            foliage(x,g,z,r*1.14,north?h*1.3:h*.68,k,deep)
            const [u,v]=f.at(s+.17,1.58)
            foliage(u,ground(u,v),v,.28,.32+.13*(k%2),k+2,k%3?deep:lime)
          }
        }
        if(flat)for(const side of [-1,1])for(let k=0;k<5;k++){
          const s=door+side*1.21,d=.55+k*.56
          const [x,z]=at(s,d),y=ground(x,z)
          put(s,d,y,.76,.68,.6,"#536a2a")
          foliage(x,y+.38,z,.46,.53,k,lime)
        }
        if(flat){
          for(const s of [-m+.58,-.56,m-.46]){
            const [x,z]=at(s,1.54)
            foliage(x,ground(x,z),z,.66,2.02,2,s>1?deep:lime)
          }
          for(const side of [-1,1]){
            put(door+side*.8,.17,sill,.14,2.62,.21,wall)
            put(door+side*.8,.19,sill+2.44,.35,.14,.36,cream)
            put(door+side*.8,.2,sill+2.6,.15,.39,.15,cream)
          }
          put(door,.17,sill+2.56,2.04,.1,.33,cream)
          put(-1.06,.22,sill+3.2,3.6,.14,.44,cream)
        }
        if(north||south){
          // Inferred branching under the evergreen at 1622 and pruned shrub at 1640.
          const S=north?-m+.95:-m+1.5,D=north?2.28:1.62
          const [x,z]=at(S,D),g=ground(x,z),scale=north?1:.43
          function limb(a,b,r,t){
            const ring=(p,w,k)=>[x+scale*(p[0]+w*Math.cos(k)),g+p[1]*scale,z+scale*(p[2]+w*Math.sin(k))]
            for(let j=0;j<6;j++){
              const u=j*Math.PI/3,v=u+Math.PI/3
              const A=ring(a,r,u),B=ring(b,t,v)
              tri(A,ring(a,r,v),B,"#624838",true)
              tri(A,B,ring(b,t,u),"#503a31",true)
            }
          }
          limb([0,-.18,0],[0,.46,0],.42,.24)
          limb([0,.46,0],[0,3.9,.25],.24,.11)
          for(let j=0;j<9;j++){
            const t=j*2.4,r=1.32+.48*Math.cos(j*3),y=1.08+j*.31
            const end=[r*.63*Math.cos(t),y+1.38,r*Math.sin(t)]
            limb([0,y,(y-.46)*.07],end,.14,.047)
            for(let k=-1;k<=1;k++){
              const tip=[end[0]+k*.43,end[1]+.64,end[2]+.42*Math.cos(t+k)]
              limb(end,tip,.052,.013)
              foliage(x+tip[0]*scale,g+(tip[1]-.54)*scale,z+tip[2]*scale,scale*(1+.18*k),scale*(1.36+.25*k),j+k+1,deep)
            }
          }
        }
      }
    }
    replaceDefault(cell,h,{id:"scenic"+id,height,draw,blockedAt})
  })
}
