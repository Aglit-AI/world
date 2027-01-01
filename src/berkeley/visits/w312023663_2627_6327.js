// OSM contributors (ODbL), OpenFreeMap 20261227 z14. Esri World Imagery,
// Google Street View March 2025 on Bancroft and Dana. Rear windows,
// eave heights, terrace access and planting sizes are estimates.
import {replaceDefault,installed} from '../outline.js'

const sites=[
  [312023663,14.1,4,[[2975,1554],[3035,1544],[3042,1582],[3005,1588],[3007,1603],[2984,1607]]],
  [312023664,4.25,1,[[3010,1591],[3041,1586],[3047,1626],[3045,1626],[3046,1633],[3028,1636],[3027,1629],[3025,1630],[3020,1602],[3012,1603]]],
  [312023665,8.55,2,[[2923,1572],[2968,1565],[2980,1641],[2935,1647]]]
]
function available(h){
  return !installed(h)&&!h.hidden&&!h.lift&&!h.tiered&&!h.owner&&!h.claimed&&!h.reserved&&
    !h.entryId&&!h.entry&&!h.arrivalDoor&&!h.doors?.length&&!h.plan&&!h.part&&!h.planOnly&&
    !h.model&&!h.draw&&!h.profile&&!h.edited&&!h.reviewedShell&&!h.surveyHeight&&
    !h.colonnade&&!h.mappedCanopy&&!h.mappedPost&&!h.reconstruction&&
    [h.detailTier,h.coverageTier].every(v=>v==null||v===4)
}
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  for(const [way,height,levels,points] of sites){
    const scale=frame.span/4096
    const rim=points.map(([x,z])=>[(i-frame.ox)*frame.span+x*scale,(j-frame.oz)*frame.span+z*scale])
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||h.rim[0].length!==rim.length)continue
      if(rim.every(([x,z])=>h.rim[0].some(([a,b])=>Math.hypot(a-x,b-z)<.04)))hits.push({cell,h})
    }
    if(hits.length!==1||!available(hits[0].h))continue
    const {cell,h}=hits[0],wes=levels===4,low=levels===1,hall=levels===2
    // The tile combines the main volume, lower terrace and recessed east wing.
    // Keep its original boundary for ownership. Use the photographed returns
    // for both the physical walls and their collision segments.
    if(wes){
      const [x,z]=rim[0],[u,v]=rim[1],L=Math.hypot(u-x,v-z)
      const corner=(t,r)=>[x+((u-x)*t-(v-z)*r)/L,z+((v-z)*t+(u-x)*r)/L]
      rim.splice(1,1,corner(19,0),corner(19,7.1),corner(L,7.1))
    }
    const front=low?1:0
    const sides=rim.map(([x,z],k)=>{
      const [u,v]=rim[(k+1)%rim.length],L=Math.hypot(u-x,v-z),C=(u-x)/L,S=(v-z)/L
      const door=wes?(k===2?L*.36:-10):k===front?L*(low?.105:.59):-10
      const pt=(t,r,y)=>[x+C*t-S*r,y,z+S*t+C*r]
      return {x,z,L,C,S,door,pt}
    })
    function blockedAt(X,Z){
      for(const {x,z,L,C,S,door} of sides){
        const t=(X-x)*C+(Z-z)*S,r=(Z-z)*C-(X-x)*S
        if(t>=0&&t<=L&&Math.abs(r)<.22&&Math.abs(t-door)>.99)return true
      }
      return false
    }
    const host=replaceDefault(cell,h,{id:'wesley-trinity/'+way,height,draw,blockedAt})
    host.levels=levels
    host.pitched=false
    function draw(b,{box,quad,tri,ground,T}){
      const Y=b.base??ground(b.x,b.z),H=(b.eave??Y+height)-Y
      const plaster=wes?'#ccb18b':low?'#dac39c':'#ded2c2',trim=wes?'#ebdbbc':'#efe4ce'
      const glass=wes?'#304459':'#485058',frame=wes?'#253745':'#bda784'
      const slate=wes?'#494852':low?'#786256':'#61534c'
      const top=rim.map(([x,z])=>[x,Y+H,z])
      for(const [a,c,d] of T.ShapeUtils.triangulateShape(top.map(([x,,z])=>new T.Vector2(x,z)),[]))
        tri(top[d],top[c],top[a],slate,true)
      for(const [k,{L,C,S,door,pt}] of sides.entries()){
        const street=k===front,entry=door>0
        function part(t,r,y,w,d,h,color){
          const [x,,z]=pt(t,r,0)
          box(x,Y+y,z,w,h,d,-Math.atan2(S,C),color)
        }
        function panel(l,u,y,h,color){
          if(u>l)part((l+u)/2,.1,y,u-l,.2,h,color)
        }
        const base=wes?'#a0917d':low?'#957b58':'#b3a597'
        const wall=(l,u)=>{
          panel(l,u,(H-.95)/2,H+.95,plaster)
          if(u>l)part((l+u)/2,-.02,.12,u-l,.14,1.32,base)
        }
        if(entry){
          wall(0,door-1.1);wall(door+1.1,L)
          panel(door-1.1,door+1.1,(H+2.82)/2,H-2.82,plaster)
          for(const s of [-1,1]){
            part(door+s*1.1,.51,1.32,.2,1.15,3.08,base)
            part(door+s*1.22,-.16,1.48,.23,.32,3.25,trim)
            part(door+s*.94,1,1.32,.08,.1,2.73,frame)
          }
          part(door,.52,2.86,2.28,1.18,.13,trim)
          part(door,.92,2.55,1.86,.1,.47,glass)
          part(door,-.21,3.12,2.96,.5,.19,trim)
          if(hall)for(let m=-6;m<=6;m++)
            part(door+m*.174,-.23,2.91-.46*(m/6)**2,.19,.23,.19,trim)
        }else wall(0,L)
        part(L/2,-.06,H-.03,L+.1,.36,.19,trim)
        function window(t,r,y,w,h,edge=frame){
          part(t,r,y,w+.15,.13,h+.19,edge)
          part(t,r-.075,y,w,.06,h,glass)
          part(t,r-.12,y,.057,.065,h,edge)
          part(t,r-.12,y+h*.22,w,.065,.064,edge)
          part(t,r-.1,y-h/2-.1,w+.27,.27,.105,trim)
        }
        if(low&&street){
          const start=L*.23,end=L*.89
          part((start+end)/2,-.09,1.47,end-start,.22,2.26,'#a88055')
          for(let row=0;row<6;row++)for(let m=0;m<23;m++){
            const t=start+(end-start)*(m+.5)/23,y=.55+row*.37
            const tone=['#ae885f','#c19567','#917152','#d2ab7c','#8f7261','#ba9066'][(m*7+row*5+m*row)%6]
            const p=(u,v)=>pt(t+u,-.214,Y+y+v)
            quad(p(-.25,-.16),p(.23,-.18),p(.26,.11),p(-.19,.17),tone,true)
          }
          for(let n=0;n<9;n++)window(start+(n+.5)*(end-start)/9,-.08,3.14,(end-start)/9-.16,.89)
          for(const t of [start-.15,end+.15])part(t,-.22,2,.34,.45,4,plaster)
        }else{
          const count=street?(wes?5:7):Math.max(1,Math.floor(L/(low?4.2:3.7)))
          for(let f=0;f<levels;f++)for(let n=0;n<count;n++){
            const t=(n+.5)*L/count
            if(L<2.7||(!f&&Math.abs(t-door)<2.1)||low&&L<5)continue

            const y=low?3.08:wes?2.05+f*3.37:2.12+f*3.89
            if(wes&&street&&f&&n===2)continue
            window(t,-.055,y,Math.min(L/count*.5,low?2.6:1.47),low?.78:f?1.65:2.04)
          }
        }
        if(wes&&street){
          const t=L*.5
          part(L*.5,-.18,3.89,L,.56,.24,trim)
          for(let n=0;n<=5;n++){
            part(n*L/5,-.14,2.02,.46,.25,2.55,trim)
            part(n*L/5,-.22,3.14,.55,.26,.38,'#d5c6aa')
          }
          for(let f=0;f<3;f++){
            const y=5.47+3.37*f
            part(t,-.46,y+0.23,3.15,1.01,3.36,'#788585')
            for(let m=-1;m<=1;m++)window(t+m,-.99,y,.88,1.83,'#ccbd9f')
            for(const s of [-1,1]){
              const [x,,z]=pt(t+s*1.59,-.52,0)
              box(x,Y+y,z,.08,1.83,.8,-Math.atan2(S,C),glass)
            }
            part(t,-.55,y-1.49,3.51,1.29,.18,trim)
          }
          part(t,-.55,13.92,3.51,1.29,.16,trim)
        }
        if(!street&&!entry)continue
        function yard(t,r,w,d,color){
          const [x,,z]=pt(t,r,0)
          box(x,ground(x,z)-.035,z,w,.115,d,-Math.atan2(S,C),color)
        }
        if(entry)yard(door,wes?-4.1:-1.02,2.08,wes?8.2:2.08,'#aca496')
        function shrub(t,r,size){
          const [x,,z]=pt(t,r,0),y=ground(x,z)
          for(let n=0;n<19;n++){
            const a=n*2.4,s=size*Math.sqrt(n/19),u=t+s*Math.cos(a),v=r+s*Math.sin(a)
            const p=pt(u,v,y+size*(.65+.26*Math.sin(n*3.3)))
            for(let m=0;m<4;m++){
              const leaf=k=>pt(u+size*.37*Math.cos(k*1.571),v+size*.37*Math.sin(k*1.571),y+size*.29)
              tri(p,leaf(m),leaf(m+1),['#526630','#76803b','#3d582d','#69753c'][(n+m)%4],true)
            }
          }
        }
        if(wes&&entry){
          for(const t of [.28,L-.28])part(t,-7,.83,.48,.52,1.83,base)
          for(let n=0;n<31;n++){
            const t=.5+n*(L-1)/30
            if(Math.abs(t-door)>1.15)part(t,-7,.76,.04,.05,1.55,'#39403e')
          }
          for(const [a,b] of [[.5,door-1.15],[door+1.15,L-.5]])
            for(const y of [.14,1.41])part((a+b)/2,-7,y,b-a,.07,.06,'#39403e')
          yard(L-2.4,-3.6,3.7,6.2,'#5e663b')
          for(let n=0;n<5;n++)shrub(L-1.3,-1.1-n*1.12,.88)
        }
        if(!wes)for(const [l,u] of [[.1,door-1.4],[door+1.4,L-.1]])if(u-l>1){
          yard((u+l)/2,-.89,u-l,1.76,hall?'#667139':'#796044')
          for(let t=l+.64;t<u-.4;t+=1.13)if(hall||t>L*.79)shrub(t,-.97,.58+.22*Math.cos(t))
        }
        // Bare March sidewalk trees. Keep planting strips outside the entrance.
        const trees=wes?(entry?[[L-2.5,-4.7,4.6]]:[[2,-3.2],[9.3,-3.2],[17.3,-3.2],[7.6,33.8,7.1]]):
          hall?[[4.6,-1.58],[18.2,-1.58]]:[[5.1,-2.35]]
        for(const [t,r,crown] of trees){
          yard(t,r,1.14,1.06,'#514334')
          const [x,,z]=pt(t,r,0),y=ground(x,z)
          function limb(a,b,w,v){
            const p=(o,k,d)=>pt(o[0]+d*Math.cos(k*Math.PI/3),o[1]+d*Math.sin(k*Math.PI/3),o[2])
            for(let m=0;m<6;m++)quad(p(a,m,w),p(b,m,v),p(b,m+1,v),p(a,m+1,w),'#625448',true)
          }
          const radius=crown?.38:.119
          const stem=h=>[t+.037*h,r+.014*h,y+h]
          limb(stem(0),stem(.37),radius*1.58,radius)
          let last=.37
          for(let n=0;n<8;n++){
            const h=1.68+n*.38,a=n*2.4+t
            limb(stem(last),stem(h),radius*(1-last*.178),radius*(1-h*.178))
            last=h
            const dx=Math.sin(a),dz=Math.cos(a),reach=crown?crown*.66:1.42
            const joint=[t+dx*reach*.46,r+dz*reach*.46,y+h+(crown?2:.64)]
            const end=[t+dx*reach,r+dz*reach,y+h+(crown?3.6:1.47)]
            limb(stem(h),joint,radius*.51,radius*.31)
            limb(joint,end,radius*.31,radius*.12)
            for(let m=-1;m<=1;m++){
              const tip=[end[0]+reach*.43*Math.sin(a+m),end[1]+reach*.43*Math.cos(a+m),end[2]+.72+.19*m]
              limb(end,tip,radius*.12,.007)
              if(!crown)continue
              for(let j=0;j<18;j++){
                const theta=j*2.4+a,d=Math.sqrt(j/18)*crown*.43
                const u=tip[0]+d*Math.cos(theta),v=tip[1]+d*Math.sin(theta)
                const top=tip[2]+crown*(.23-.3*j/18)+.49*Math.sin(j*7)
                const leaf=i=>pt(u+crown*.139*Math.cos(theta+i*1.571),v+crown*.139*Math.sin(theta+i*1.571),top-.5)
                for(let i=0;i<4;i++)quad(pt(u,v,top),leaf(i),pt(u,v,top-1.24),leaf(i+1),['#344732','#435539','#526640','#3a5037'][(j+i+n)%4],true)
              }
            }
          }
        }
      }
      const {pt,L}=sides[0],p=(t,r,y)=>pt(t,r,Y+H+y)
      function pitch(l,u,start,end,rise,hip){
        const a=p(l,start,0),b=p(u,start,0),c=p(u,end,0),d=p(l,end,0)
        const m=p((l+u)/2,start+hip,rise),n=p((l+u)/2,end-hip,rise)
        quad(a,d,n,m,slate,true);quad(m,n,c,b,low?'#907567':slate,true)
        tri(a,b,m,hip?slate:plaster,true);tri(c,d,n,hip?slate:plaster,true)
      }
      if(low){
        pitch(L-10.85,L+.22,0,18.9,2.62,0)
        pitch(L-9.72,L-.98,18.78,22.16,1.98,0)
      }else if(wes){
        pitch(0,18.9,0,17.97,2.8,6.3)
        pitch(19,19+sides[2].L,7.1,17.96,1.8,4)
        const t=L*.5
        tri(p(t-5,0,0),p(t+5,0,0),p(t,0,2),plaster,true)
        for(const s of [-1,1])quad(p(t+s*5,-.1,0),p(t,-.1,2),p(t,6,2),p(t+s*5,6,0),slate,true)
      }else{
        pitch(L-6,L,0,35.9,1.89,0)
        quad(p(0,0,0),p(L-5,0,0),p(L-5,3.6,2),p(2.8,3.6,2),slate,true)
        quad(p(2.8,3.6,2),p(L-5,3.6,2),p(L-5,7,0),p(0,7,0),slate,true)
        tri(p(0,0,0),p(0,7,0),p(2.8,3.6,2),slate,true)
      }
    }
  }
}
