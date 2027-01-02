// Le Roy Avenue. OSM contributors, Google aerial and March 2025 street imagery.
// Heights, rear openings, concealed 1554 entry and planting depths are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  house(827135743,37.8801331,-122.2597035,[[0,9.13],[0,0],[7.69,0],[7.71,9.15],[8.53,9.16],[8.55,15.09],[-3.52,15.11],[-3.53,9.13]])
  house(827135744,37.8801797,-122.2598589,[[0,7.23],[0,0],[5.28,0],[5.26,18.22],[1.48,18.21],[1.49,13.58],[-3.04,13.58],[-3.05,17.94],[-6.83,17.94],[-6.82,7.22]])
  function house(id,lat,lon,plan){
    const white=id===827135744, [X,Z]=frame.position(lat,lon)
    const c=Math.cos(.165),s=Math.sin(.165)
    const at=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
    const target=plan.map(q=>at(...q)), hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const r=h.rim[0]
      if(r.length!==plan.length||!target.every(([x,z])=>r.some(([a,b])=>Math.hypot(x-a,z-b)<.94)))continue
      hits.push({h,cell})
    }
    if(hits.length!==1)return
    const [{h,cell}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||h.edited||
       h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||h.entryId||h.entry||
       h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||h.front?.entrance!=null||
       h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
    const sides=plan.map(([u,v],k)=>{
      const [x,z]=plan[(k+1)%plan.length],L=Math.hypot(x-u,z-v),a=(x-u)/L,b=(z-v)/L
      return {u,v,L,a,b,point:(t,d)=>[u+a*t+b*d,v+b*t-a*d]}
    })
    const entry=white?9:7,door=white?4.45:1.96
    function blockedAt(x,z){
      const U=c*(x-X)-s*(z-Z),V=s*(x-X)+c*(z-Z)
      if(!white&&Math.abs(V+2)<.14&&U>-3.5&&U<6.8&&Math.abs(U+1.57)>.74)return true
      return sides.some(({u,v,a,b,L},k)=>{
        const t=(U-u)*a+(V-v)*b
        return t>-.12&&t<L+.12&&Math.abs((U-u)*b-(V-v)*a)<.15&&(k!==entry||Math.abs(t-door)>.59)
      })
    }
    function draw(B,{box,tri,ground,glassSheet}){
      const base=B.base,wall=white?'#e1dfd4':'#d0a267',trim=white?'#faf4e7':'#714733'
      const roof=white?'#444144':'#644a3d',wood='#855e43'
      const floor=(u,v)=>ground(...at(u,v))
      function put(u,v,y,w,h,d,color,angle=0){
        const [x,z]=at(u,v)
        if(h>0&&w>0)box(x,y+h/2,z,w,h,d,.165+angle,color)
      }
      function pt(u,v,y){const [x,z]=at(u,v);return [x,y,z]}
      function face(a,b,c,d,color){
        tri(a,b,c,color,true)
        if(d)tri(a,c,d,color,true)
      }
      // Shared dimensions for jambs, reveals and the recessed sheet.
      function panel(add,point,l,r,low,high,windows){
        const fill=(a,b,y,h)=>add((a+b)/2,0,y,b-a,h-y,.2,wall)
        const cuts=[l,r,...windows.flatMap(([t,y,w])=>[t-w/2,t+w/2])].sort((a,b)=>a-b)
        for(let i=1;i<cuts.length;i++){
          const a=cuts[i-1],b=cuts[i]
          let last=low
          for(const [t,y,w,H] of windows){
            if(Math.abs((a+b)/2-t)>=w/2)continue
            fill(a,b,last,y)
            last=y+H
          }
          fill(a,b,last,high)
        }
        for(const [t,y,w,H] of windows){
          const edge=d=>pt(...point(t+d,-.03),y+.06)
          glassSheet(edge(.06-w/2),edge(w/2-.06),H-.12)
          for(const sign of [-1,1]){
            add(t+sign*(w/2-.03),.02,y,.06,H,.24,trim)
            add(t,.02,y+(sign>0?H-.06:0),w,.06,.24,trim)
          }
          add(t,0,y,.035,H,.06,trim)
          add(t,0,y+H*.54,w,.036,.06,trim)
          add(t,.07,y-.05,w+.15,.08,.32,trim)
        }
      }
      // Thin decks follow the stepped wings, leaving the rooms empty.
      const decks=white?[[0,5.26,0,7.22],[-6.82,5.26,7.22,13.58],[-6.82,-3.04,13.58,17.94],[1.49,5.26,13.58,18.21]]:
        [[0,7.7,0,9.14],[-3.52,8.54,9.14,15.1]]
      for(const [l,r,z,f] of decks)for(const level of [0,white?3.34:3.05])
        put((l+r)/2,(z+f)/2,base+level-.13,r-l,.13,f-z,'#ae9477')
      sides.forEach(({L,a,b,point},k)=>{
        const add=(t,d,y,w,H,D,col)=>put(...point(t,d),y,w,H,D,col,Math.atan2(-b,a))
        const bottom=Math.min(base,floor(...point(0,0)),floor(...point(L,0)))-.45
        const top=base+(white?3.42:6.05)
        const gap=k===entry?door:0
        const windows=[],bays=Math.floor(L/2.35)
        if(!(white&&k===1))for(let n=0;n<bays;n++){
          const t=L*(n+.5)/bays
          if(gap&&Math.abs(t-gap)<=1.47)continue
          windows.push([t,base+.85,1.32,1.49])
        }
        if(!white)for(let n=0;n<bays;n++){
          const t=L*(n+.5)/bays
          if(!gap||Math.abs(t-gap)>1.47)windows.push([t,base+3.82,1.4,1.37])
        }
        if(gap){
          panel(add,point,0,gap-.65,bottom,top,windows.filter(q=>q[0]<gap))
          panel(add,point,gap+.65,L,bottom,top,windows.filter(q=>q[0]>gap))
          add(gap,0,base+2.27,1.3,top-base-2.27,.19,wall)
          for(const sign of [-1,1]){
            add(gap+sign*.63,0,base,.1,2.28,.48,trim)
            add(gap+sign*.56,-.27,base,.1,2.23,.12,wood)
          }
          add(gap,0,base+2.24,1.49,.13,.48,trim)
          const rise=base-floor(...point(gap,.6))
          const count=Math.max(1,Math.ceil(rise/.16))
          for(let n=0;n<count;n++)add(gap,.17+n*.29,base-.12-n*rise/count,1.55,.12,.31,'#a49a89')
        }else panel(add,point,0,L,bottom,top,windows)
        add(L/2,.07,top-.2,L+.2,.2,.32,trim)
        if(white&&k===1){
          add(L/2,.14,base,4.42,2.35,.1,'#d2d0c7')
          for(let n=-2;n<=2;n++)add(L/2+n*.94,.22,base,.055,2.34,.06,trim)
          for(let n=0;n<4;n++)add(L/2,.23,base+n*.56,4.44,.055,.05,trim)
          return
        }
      })
      function gable(x,r,z,f,y,peak,cross=false){
        const m=(x+r)/2
        const P=(u,v,h)=>cross?pt(v,u,h):pt(u,v,h)
        for(const e of [x-.21,r+.21]){
          const spans=cross&&e<x?[[z-.25,-5.82],[-4.24,-2.58],[-1,f+.25]]:[[z-.25,f+.25]]
          for(const [a,b] of spans)face(P(e,a,y),P(e,b,y),P(m,b,peak),P(m,a,peak),roof)
        }
        for(const v of [z,f]){
          if(white&&z===0&&v===0){
            const h=base+5.49,d=(r-x)*.5*(peak-h)/(peak-y)
            face(P(x,v,y),P(m-d,v,h),P(m-.685,v,h),P(m-.685,v,y),wall)
            face(P(r,v,y),P(m+d,v,h),P(m+.685,v,h),P(m+.685,v,y),wall)
            face(P(m-d,v,h),P(m+d,v,h),P(m,v,peak),null,wall)
          }else if(!(white&&z===7.08&&v===f))face(P(x,v,y),P(r,v,y),P(m,v,peak),null,wall)
        }
      }
      if(white){
        gable(7.22,13.58,-6.82,5.27,base+3.42,B.eave,true)
        gable(0,5.28,0,10.4,base+3.42,B.eave-.3)
        for(const x of [-6.82,1.48])gable(x,x+3.78,12.1,x<0?17.94:18.22,base+3.42,base+5.63)
        const front=(t,d,y,w,H,D,col)=>put(t,-d,y,w,H,D,col)
        panel(front,(t,d)=>[t,-d],1.955,3.325,base+3.42,base+5.49,[[2.64,base+3.88,1.37,1.5]])
        for(const x of [-5.03,-1.79]){
          const start=base+3.42
          for(const sign of [-1,1]){
            const u=x+.79*sign
            face(pt(u,7.08,start),pt(u,7.08,base+5.54),pt(u,9.13,base+5.54),null,wall)
            face(pt(u,9.13,base+5.54),pt(u,10.4,B.eave),pt(u,10.4,base+5.54),null,roof)
            face(pt(u,9.13,base+5.54),pt(x,9.13,base+5.54),pt(x,10.4,B.eave),pt(u,10.4,B.eave),roof)
          }
          gable(x-.8,x+.8,7.08,10.4,base+5.54,base+6.14)
          panel((t,d,...args)=>put(t,7.08-d,...args),(t,d)=>[t,7.08-d],x-.79,x+.79,start,base+5.54,[[x,base+4.09,1.08,1.27]])
        }
        put(-3.4,6.5,base+2.81,6.95,.22,1.72,trim)
        for(const x of [-6.6,-3.45,-.18])put(x,5.8,base,.17,2.83,.17,trim)
      }else{
        // Low hipped rear roof and a forward wing with broad boxed eaves.
        const y=base+6.05
        gable(0,7.7,0,10.15,y,B.eave-.29)
        const l=pt(-.6,12.1,B.eave),r=pt(5.62,12.1,B.eave)
        for(const z of [8.9,15.37])face(pt(-3.78,z,y),pt(8.8,z,y),r,l,roof)
        for(const x of [-3.78,8.8])face(pt(x,8.9,y),pt(x,15.37,y),x<0?l:r,null,roof)
        for(let n=0;n<44;n++){
          const x=-3.42+n*.23
          if(Math.abs(x+1.57)>.74)put(x,-2,floor(x,-2),.217,1.49,.1,wood)
        }
        for(const x of [-3.47,-2.32,-.82,1.8,4.2,6.7])put(x,-2,floor(x,-2),.15,1.82,.17,trim)
      }
      const path=white?-2.4:-1.57
      for(let n=0;n<(white?20:23);n++){
        const v=(white?5.55:8.88)-n*.5
        put(path,v,floor(path,v)-.06,1.16,.087,.51,'#a26a53')
        if(white)for(const x of [-4.78,-.91])put(x,v,floor(x,v)-.08,x<-3?3.46:1.77,.1,.52,'#789148')
        if(white&&v<0)put(2.6,v,floor(2.6,v)-.055,4.68,.08,.51,'#ab7962')
      }
      for(let n=0;n<9;n++){
        const x=white?5.75:-3.36,v=n*.77
        put(x,v,floor(x,v)-.08,.83,1.04+.16*Math.cos(n),.88,n%2?'#526632':'#63773c')
      }
      // Faceted tapered branches. The two street trees were leafless in March.
      function tree(x,z,H,leaf){
        const y=floor(x,z)-.14
        function limb(u,v,h,U,V,Y,r){
          const p=(a,b,k,t,R)=>pt(a+R*Math.cos(t),b+R*Math.sin(t),k)
          for(let n=0;n<5;n++){
            const t=n*2*Math.PI/5,q=(n+1)*2*Math.PI/5
            face(p(u,v,h,t,r),p(u,v,h,q,r),p(U,V,Y,q,r*.48),p(U,V,Y,t,r*.48),'#64574a')
          }
        }
        limb(x,z,y,x+.13,z,y+H*.52,.28)
        for(let n=0;n<10;n++){
          const t=n*2.4,a=Math.cos(t),b=Math.sin(t),u=x+a*1.74,v=z+b*1.74,h=y+H*(.58+.026*n)
          limb(x+.1,z,y+H*(.31+.021*n),u,v,h,.104)
          for(const d of [-.51,.51]){
            const U=u+a+d*b,V=v+b-d*a
            limb(u,v,h,U,V,h+H*.2,.047)
            if(leaf){
              const crown=pt(U,V,h+1.9),low=pt(U,V,h-.6)
              for(let j=0;j<6;j++){
                const edge=k=>pt(U+1.61*Math.cos(k*Math.PI/3),V+1.45*Math.sin(k*Math.PI/3),h+.55)
                face(crown,edge(j),low,edge(j+1),n%2?'#465b32':'#566e3b')
              }
            }
          }
        }
      }
      tree(white?-5.84:-2.94,white?.52:-2.47,10,false)
      if(!white)tree(-3.13,4.6,8,true)
    }
    replaceDefault(cell,h,{id:'leroy-'+id,height:white?7.21:7.7,draw,blockedAt})
  }
}
