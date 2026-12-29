// Agora, Hephaisteion south garden and perimeter walk. OSM way IDs below.
// © OpenStreetMap contributors, https://www.openstreetmap.org/copyright
// Approximate bed centres registered from D. Burr Thompson, fig. 2:
// https://www.ascsa.edu.gr/uploads/media/hesperia/146648.pdf#page=4
// Replanting species, inner pomegranate and outer myrtle:
// https://www.ascsa.edu.gr/index.php/archives/history-of-the-american-school-1939-1980-chapter-viii
// Historical planting interpretation. Present crown sizes and individual survivors unknown.
import {pave} from '../pavement.js'
// Panathenaic Way and branches up to the west walk of the Stoa of Attalos.
// Trace indicates the perimeter of a mapped ruin, not surveyed surviving
// courses. Show a flush stone footing only, with the public route on top.
const trees=[[13094135103,-30.63,7.58],[7413140608,221.86,153.11],[7413140609,218.1,138.99],[11821450611,-45.03,-65.07],[13512443282,176.97,-65.59],[13512448043,149.61,-57.3],[13512457579,155.5,-62.74],[13512477932,153.88,-53.42],[7413153298,161.41,-5.29],[13513193697,164.07,-48.39],[13513208635,167.21,-49.27],[13513215513,161.03,-47.8],[13513453223,218.55,-2.17]]
const paths=[
  [923130172,'compacted',[[94.89,102.07],[78.23,102.51]]],
  [330351574,'fine_gravel',[[38.4,93.45],[46.09,95.89],[61.3,90.87],[59.3,103.69],[59.31,117.06],[62.38,130.16]]],
  [145662917,'fine_gravel',[[62.38,130.16],[74.15,130.29],[94.19,127.65],[116.41,129.13],[125.37,131.09],[141.35,128.67],[146.11,128.99],[150.3,129.52],[150.73,134.05],[157.45,139.11],[167.78,140.09],[180.28,141.12],[187.21,143.81],[194.73,146.16],[197.37,147.33],[204.05,154.13],[209.53,160.92]]],
  [144885937,'fine_gravel',[[150.3,129.52],[152.49,128.02],[152.7,122.94],[152.7,109.61],[152.43,103.98],[151.94,99.6]]],
  [27917396,'fine_gravel',[[232.0,74.92],[225.34,69.25],[224.14,60.12],[225.26,41.85],[223.56,22.44],[217.56,4.75],[202.85,3.44],[189.06,6.35],[185.88,8.34],[181.13,12.82],[174.93,19.2],[168.76,21.92],[162.87,26.77],[143.8,27.2],[130.95,28.44],[130.29,28.0],[118.85,28.75],[110.52,28.78],[103.54,28.62],[97.91,28.63],[94.04,27.91],[85.47,25.41],[78.79,23.21],[68.75,19.75],[57.5,15.24],[52.86,13.38]]],
  [32689378,'fine_gravel',[[209.53,160.92],[209.99,134.96],[226.52,124.37],[233.07,110.43],[232.54,92.5],[232.0,74.92],[230.07,-4.48]]],
  [64089633,'fine_gravel',[[78.79,23.21],[71.24,72.63],[62.33,82.72],[61.3,90.87]]],
  [64089635,'compacted',[[132.58,74.87],[130.95,28.44]]],
  [64089637,'compacted',[[142.73,-13.69],[137.85,13.1],[143.8,27.2]]],
  [64089638,'compacted',[[194.48,55.28],[187.06,60.25],[178.55,68.84],[169.45,74.05],[132.58,74.87],[133.03,89.97],[133.41,100.01]]],
  [64089639,'compacted',[[83.45,43.55],[94.57,42.98],[91.7,73.6],[118.75,75.44],[132.58,74.87]]],
  [64089640,'fine_gravel',[[174.93,19.2],[166.04,6.99],[156.77,-2.16],[149.67,-11.31],[142.73,-13.69],[125.24,-20.95],[110.06,-22.76],[102.62,-25.27],[94.07,-28.15],[92.19,-17.61],[85.47,25.41],[83.45,43.55],[79.72,72.76],[91.7,73.6]]],
  [132383006,'compacted',[[133.03,89.97],[130.18,81.69],[128.08,79.59],[124.51,77.53],[118.75,75.44]]],
  [145662918,'fine_gravel',[[91.29,85.13],[80.11,90.07],[67.01,86.57],[61.3,90.87]]],
  [145662920,'compacted',[[91.7,73.6],[91.29,85.13],[94.12,86.33],[94.89,102.07],[133.41,100.01],[151.94,99.6],[217.0,97.91],[232.54,92.5]]],
  [218660583,'fine_gravel',[[160.61,-41.03],[159.45,-36.02],[158.79,-33.22],[158.49,-30.09],[158.65,-28.09],[158.65,-26.82],[158.83,-24.16],[158.89,-22.3],[159.21,-20.94],[160.81,-17.89],[163.09,-14.82],[167.11,-7.32],[168.97,-0.12],[169.79,4.91],[174.93,19.2],[194.48,55.28],[217.0,97.91],[222.84,110.6],[226.52,124.37],[231.95,134.7]]],
  [802325312,'compacted',[[94.57,42.98],[93.52,38.69],[93.52,34.41],[95.22,31.83],[97.91,28.63]]],
  [923130173,'compacted',[[91.29,85.13],[79.72,72.76]]],
  [923130174,'compacted',[[71.24,72.63],[79.72,72.76]]],
  [923130175,'pebblestone',[[78.79,23.21],[76.0,16.7],[75.93,7.48],[83.09,-31.85],[94.07,-28.15]]],
  [923130176,'concrete',[[149.67,-11.31],[160.81,-17.89]]],
  [923130177,'concrete',[[185.88,8.34],[167.11,-7.32]]],
  [978677510,'ground',[[223.56,22.44],[199.09,20.71],[174.93,19.2]]],
  // Monument of the Eponymous Heroes
  [145662885,'trace',[[84.87,47.43],[82.67,70.0],[87.1,70.43],[89.29,47.87],[84.87,47.43]]],
  // Θόλος
  [145662892,'trace',[[44.32,72.37],[40.57,74.13],[37.95,77.33],[36.99,81.36],[37.87,85.42],[40.41,88.68],[44.12,90.51],[48.26,90.56],[52.01,88.8],[54.63,85.59],[55.59,81.56],[54.71,77.52],[52.17,74.25],[48.46,72.41],[44.32,72.37]]],
  // New Bouleuterion
  [145662894,'trace',[[46.72,39.62],[42.11,66.57],[25.39,63.71],[29.99,36.76],[46.72,39.62]]],
  // Temple of Apollo Patroos
  [145662897,'trace',[[55.33,-3.9],[52.59,11.28],[69.73,14.37],[72.47,-0.8],[55.33,-3.9]]],
  // Temple of Mars
  [145662898,'trace',[[99.3,-0.26],[99.2,16.33],[135.34,16.59],[135.46,-0.01],[99.3,-0.26]]],
  // South-west Temple
  [145662901,'trace',[[97.9,79.32],[98.36,90.35],[119.72,89.45],[119.26,78.42],[97.9,79.32]]],
  // Metroon
  [145662909,'trace',[[45.21,20.92],[42.74,35.39],[46.04,35.96],[45.68,38.04],[48.36,38.49],[46.82,47.5],[48.45,47.78],[46.0,62.07],[68.38,65.9],[75.21,26.06],[45.21,20.92]]],
  // Stoa of Zeus Eleftherios
  [145662912,'trace',[[55.65,-5.38],[72.56,-1.96],[74.81,-13.08],[69.33,-14.18],[73.74,-36.0],[78.09,-35.13],[80.39,-46.51],[64.6,-49.7],[61.96,-36.68],[45.82,-39.93],[42.48,-23.39],[58.63,-20.14],[55.65,-5.38]]],
  // Circular ruin west of Stoa of Attalos
  [584204435,'trace',[[217.33,9.2],[215.98,9.9],[214.87,11.31],[214.8,12.84],[215.52,14.14],[216.74,14.96],[218.28,15.02],[219.63,14.3],[220.28,13.14],[220.16,11.31],[219.57,9.95],[218.69,9.36],[217.33,9.2]]],
  [64089634,'pebblestone',[[16.85,22.15],[5.7,66.73]]],
  [132383004,'compacted',[[-16.29,65.3],[-16.16,59.39],[-19.57,58.4],[-21.96,56.65],[-25.68,53.46],[-29.43,50.53],[-32.9,45.34],[-34.54,40.71],[-38.02,34.98],[-38.93,31.82],[-41.62,26.67]]],
  [144885915,'unhewn_cobblestone',[[50.63,-10.86],[45.14,-9.86],[43.64,-4.36],[41.49,-3.81],[40.14,1.79],[22.84,-2.86]]],
  [144885916,'compacted',[[-41.62,26.67],[-45.4,22.94],[-48.21,20.68],[-50.36,14.54],[-50.85,5.84],[-50.81,-2.37],[-49.5,-7.53],[-47.45,-11.32],[-44.38,-16.88],[-38.89,-24.02],[-31.34,-35.54],[-28.2,-38.59],[-24.39,-42.49],[-21.27,-44.67],[-18.34,-45.82],[-11.78,-46.42],[-5.54,-45.8],[-0.62,-44.51],[5.13,-42.31],[8.15,-41.12],[13.79,-41.08],[18.47,-38.95],[22.98,-35.83],[29.37,-33.91],[33.29,-32.16],[35.43,-30.77],[38.21,-29.76],[41.74,-27.33],[45.77,-21.76],[48.53,-18.81],[49.98,-15.63],[50.63,-10.86]]],
  [250290303,'fine_gravel',[[-18.66,5.35],[-20.1,11.07]]],
  [250290305,'fine_gravel',[[22.84,-2.86],[21.29,-5.35],[-14.82,-12.76],[-18.66,5.35],[19.67,13.63]]],
  [792777787,'park',[[-16.89,7.19],[14.59,14.33],[13.52,18.52],[-6.82,13.53],[-13.15,11.21],[-16.89,9.34],[-16.89,7.19]]],
  [1410094357,'fine_gravel',[[22.84,-2.86],[19.67,13.63],[16.85,22.15],[-4.41,16.17],[-20.1,11.07],[-41.62,26.67]]],
  [1410094799,'unhewn_cobblestone',[[52.86,13.38],[51.22,10.36],[51.2,3.94],[52.24,-5.45],[50.63,-10.86]]],
]
export function apply(data,frame,key,i,j){
  if(i!==9271||j!==6321)return
  const [X,Z]=frame.position(37.975604,23.7214117),k=frame.span/1928.103431
  const cell=[...data.cells.values()].find(c=>c.houses.some(h=>h.rim?.[0]?.some(([x,z])=>Math.hypot(x-X-17.11*k,z-Z+4.46*k)<.5)))
  if(!cell||cell.sites.some(s=>s.id==='agoragarden'))return
  const cellAt=(x,z)=>data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
  // Keep existing mapped tree objects, including species where known.
  const trunks=[...data.cells.values()].flatMap(c=>c.trees.filter(t=>t[2]==='mapped'))
  for(const [,x,z] of trees){
    const u=X+x*k,v=Z+z*k,part=cellAt(u,v)
    if(!part||trunks.some(([a,b])=>Math.hypot(a-u,b-v)<1.2))continue
    part.trees.push([u,v,'mapped','tree_round_a'])
  }
  const grid=new Map(),groups=new Map([[cell,[]]])
  const index=(i,j)=>i+128*j
  function segment(x,z,c,s,l,surface){
    const row=[x,z,c,s,l,surface],a=x+c*l,b=z+s*l
    const part=cellAt(X+(x+a)*k/2,Z+(z+b)*k/2)??cell
    if(!groups.has(part))groups.set(part,[])
    groups.get(part).push(row)
    for(let i=Math.floor((Math.min(x,a)-2)/8);i<=Math.floor((Math.max(x,a)+2)/8);i++){
      for(let j=Math.floor((Math.min(z,b)-2)/8);j<=Math.floor((Math.max(z,b)+2)/8);j++){
        const id=index(i,j)
        if(!grid.has(id))grid.set(id,[])
        grid.get(id).push(row)
      }
    }
  }
  for(const [,surface,path] of paths){
    if(surface==='park')continue
    for(let n=1;n<path.length;n++){
      const [x,z]=path[n-1],[a,b]=path[n],l=Math.hypot(a-x,b-z)
      if(l<.01)continue
      const count=Math.ceil(l/12)
      for(let m=0;m<count;m++)
        segment(x+(a-x)*m/count,z+(b-z)*m/count,(a-x)/l,(b-z)/l,l/count,surface)
    }
  }
  const clear=(x,z,r)=>grid.get(index(Math.floor(x/8),Math.floor(z/8)))?.some(([a,b,c,s,l,kind])=>{
    const u=x-a,v=z-b,t=u*c+v*s
    return t>=-.1&&t<=l+.1&&Math.abs(u*s-v*c)<(kind==='trace' ? Math.max(.36,r-.78) : r)
  })
  // Cover the stylobate and all stair returns, west museum portico, and
  // planting strip. Keep real tree points while excluding synthetic canopy.
  const [sx,sz]=frame.position(37.97515955,23.72410615)
  const sc=Math.cos(.02415),ss=Math.sin(.02415)
  function stoneAt(x,z,pad){
    const u=(x-X)/k,v=(z-Z)/k
    if(u< -64||u>265||v< -57||v>185)return false
    const east=.98275*u+.18494*v,south=.98275*v-.18494*u
    if(Math.abs(east)<18.15+pad&&Math.abs(south)<9.3+pad)return true
    if(Math.abs(east)<22+pad&&Math.abs(south)<2+pad)return true
    const a=(x-sx)/k,b=(z-sz)/k,across=a*sc-b*ss
    if(across> -8.7-pad&&across<19.65+pad&&Math.abs(a*ss+b*sc)<56.8+pad)return true
    if(pad>1&&east> -21&&east<17&&south>8&&south<15.5)return true
    return clear(u,v,1.14+pad)
  }
  for(const part of groups.keys()){
    ;(part.artTreeChecks??=[]).push(([x,z,kind])=>kind==='mapped'||!stoneAt(x,z,1.4))
  }
  if(data.mask){
    const old=data.mask.paving
    data.mask.paving=(x,z,...args)=>stoneAt(x,z,.58)||old?.(x,z,...args)
  }
  let ordinal=0
  for(const [part,lines] of groups){
    if(!lines.length)continue
    const [u,v,c,s,l]=lines[0]
    const id=part===cell?'agoragarden':'agoragarden-'+(++ordinal)
    part.sites.push({id,kind:'monument',x:X+(u+c*l/2)*k,z:Z+(v+s*l/2)*k,draw(site,ground,{tri}){
      let seed=792777787
      const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
      for(const [x,z,c,s,l,material] of lines){
        const cobble=material==='unhewn_cobblestone'
        function stone(a,b,u,v,h,color){
          const point=(t,w)=>{
            const p=X+k*(x+t*c-w*s),q=Z+k*(z+t*s+w*c)
            return [p,ground(p,q)+h,q]
          }
          pave([point(a,u),point(a,v),point(b,v),point(b,u)],h,color,ground,tri)
        }
        if(material==='trace'){
          stone(0,l,-.34,.34,.028,'#9c886d')
          for(let side=-1;side<=1;side+=2){
            for(let a=0;a<l;){
              const b=Math.min(l,a+.48+.58*rand())
              if(b-a>.045)stone(a,b-.023,side<0?-.322:.012,side<0?-.012:.322,
                .037+rand()*.018,['#bfac90','#d7c5ad','#b9a68b','#d5ba93'][Math.floor(4*rand())])
              a=b
            }
          }
          continue
        }
        const tint=material==='concrete'?'#b8b1a4':material==='ground'?'#bd9974':cobble?'#99846c':material==='compacted'?'#c7af8b':'#ddc7a3'
        stone(0,l,-1.14,1.14,.099+rand()*.004,tint)
        if(cobble){
          for(let i=0;i<8;i++)for(let t=0;t<l;){
            const b=Math.min(l,t+.19+rand()*.28)
            if(b-t>.04)stone(t,b-.012,i*.28-1.12,i*.28-.854,.111+rand()*.003,['#c8b698','#ddc9aa','#bda88e','#c2ae99'][Math.floor(rand()*4)])
            t=b
          }
        }else for(let n=0;n<l*3;n++){
          const u=rand()*2.16-1.08,t=rand()*l
          stone(t,t+.04,u,u+.025,.106,'#b89978')
        }
      }
      if(part!==cell)return
      // Crushed limestone apron follows the same grade as the garden.
      // Keep the public approaches above the apron in the depth buffer.
      for(const side of [-1,1]){
        for(let j=0;j<2;j++){
          const rim=j?6.86:15.81,end=j?15.81:9.17
          const pt=(a,b)=>{
            const u=j?a:side*b,v=j?side*b:a
            const x=X+(.98275*u-.18494*v)*k,z=Z+(.18494*u+.98275*v)*k
            return [x,ground(x,z)+.041,z]
          }
          const poly=[pt(-end,rim),pt(-end,rim+2.31),pt(end,rim+2.31),pt(end,rim)]
          if(j?side===-1:side===1)poly.reverse()
          pave(poly,.041,'#ccae84',ground,tri)
        }
      }
      // Trace the surviving portions of B and C only, clear of the modern path.
      for(const [row,ys] of [[176,[155,178,207,242,258,276,305,335,362,389,416,535,561]],[145,[276,303,331,362,387,414,471,505,536,564]]]){
        const inner=row===176
        for(const y of ys){
          const u=(y-388)/11.5,v=(305-row)/11.5
          const x=.98275*u-.18494*v,z=.18494*u+.98275*v
          if(clear(x,z,1.68))continue
          const a=X+x*k,b=Z+z*k,h=ground(a,b)
          const height=inner?1.46+rand()*.4:.64+rand()*.24
          for(let j=0;j<24;j++){
            const t=j*2.4,d=.52*Math.sqrt(rand()),px=a+Math.sin(t)*d,pz=b+Math.cos(t)*d
            const top=h+height*(1-d*.78)*(.72+rand()*.4)
            const color=(inner?['#586d31','#728747','#829b44']:['#355b39','#516e3d','#67804c'])[j%3]
            const p=[px,top,pz],q=[a,h-.16,b]
            for(let m=0;m<4;m++){
              const f=r=>[px+.21*Math.sin(r),top-.29,pz+.21*Math.cos(r)]
              const left=f(m*Math.PI/2),right=f((m+1)*Math.PI/2)
              tri(p,left,right,color);tri(q,right,left,'#496134')
            }
            if(inner&&j%5===0)tri([px-.04,top-.09,pz],[px+.04,top-.09,pz],[px,top+.04,pz],'#c94428')
          }
        }
      }
    }})
  }
}
