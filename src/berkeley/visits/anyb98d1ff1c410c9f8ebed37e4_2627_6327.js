import {surface} from '../../worlds/earth/regions/us/berkeley/campusMasonry.js'
// OSM contributors (ODbL), Esri World Imagery, Hillegass Terrace and Regent
// listing photos. 2538 Zillow identification provisional. Heights, courtyard
// dimensions, planting, side openings and rear finishes inferred.
import {installed,replaceDefault} from '../outline.js'

const rings=[[[37.8639697,-122.256541],[37.8638597,-122.2565321],[37.8638486,-122.2567511],[37.8639586,-122.25676]],[[37.8643946,-122.256558],[37.8639921,-122.2565245],[37.8639688,-122.2569739],[37.8640479,-122.2569805],[37.864052,-122.256901],[37.86419,-122.2569125],[37.8641851,-122.257007],[37.8643705,-122.2570224]],[[37.8639816,-122.2575778],[37.8640483,-122.2575842],[37.8640777,-122.2570936],[37.8639538,-122.2570817],[37.8639488,-122.2571648],[37.864006,-122.2571703]]]
const ids=[819914743,819915459,819915640]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6327)return
  rings.forEach((points,index)=>{
    const expected=points.map(p=>frame.position(...p)), matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(!r||r.length<points.length||r.length>points.length+2)continue
      if(expected.every(([x,z])=>r.some(([a,b])=>Math.hypot(a-x,b-z)<.94)))matches.push({cell,h})
    }
    if(matches.length!==1)return
    const [{cell,h}]=matches
    if(installed(h)||[h.detailTier,h.coverageTier].some(t=>t!=null&&t!==4)||
       ['hidden','lift','tiered','part','planOnly','model','profile','draw','edited',
        'reviewedShell','surveyHeight','colonnade','mappedCanopy','mappedPost','entryId',
        'entry','mappedEntry','claimed','reserved','reconstruction','booked','residence','anchor'].some(k=>h[k]))return
    const terrace=index===1, regent=index===2
    const height=[9.75,15.1,9.65][index]
    const ring=h.rim[0], nearest=([x,z])=>ring.reduce((a,b)=>
      Math.hypot(x-a[0],z-a[1])<Math.hypot(x-b[0],z-b[1])?a:b)
    const outer=expected.map(nearest)
    if(new Set(outer).size!==outer.length)return
    const [[X,Z],[A,B]]=outer,W=Math.hypot(A-X,B-Z),U=(A-X)/W,V=(B-Z)/W
    const point=(u,d)=>[X+U*u-V*d,Z+V*u+U*d]
    const court=terrace?[[12,9],[12,29],[33,29],[33,9]].map(p=>point(...p)):[]
    const walls=[]
    for(const loop of [outer,court])loop.forEach(([x,z],k)=>{
      const [a,b]=loop[(k+1)%loop.length],l=Math.hypot(a-x,b-z)
      const front=loop===outer&&!k
      const door=front&&!regent?l/2:regent&&loop===outer&&k===1?2.1:terrace&&loop===court&&k===3?l/2:null
      walls.push({x,z,l,c:(a-x)/l,s:(b-z)/l,front,door})
    })
    function blockedAt(x,z){
      return walls.some(w=>{
        const u=(x-w.x)*w.c+(z-w.z)*w.s,d=(x-w.x)*w.s-(z-w.z)*w.c
        if(u<-.12||u>w.l+.12)return false
        if(w.door===null)return Math.abs(d)<.16
        const a=Math.abs(u-w.door)
        return a>1.04&&Math.abs(d)<.16||Math.abs(a-1.1)<.1&&d>-.82&&d<0
      })
    }
    function draw(b,kit){
      const {ground}=kit,top=b.eave
      const plaster=['#cfc4b6','#e8e2d5','#ede4ca'][index]
      const trim=['#806d5b','#58443a','#416f7a'][index]
      const roof=surface(X,Z,U,V,kit)
      // Rectangular wings leave the open light court uncovered.
      const slabs=terrace?[[0,W,0,9],[0,12,9,29],[33,W,9,29],[0,W,29,32.6],
        [0,20.6,32.6,41],[36,W,32.6,39.6]]:regent?[[0,W,0,36],[-6.4,W,36,43.3]]:[[0,W,0,19.3]]
      for(const [a,c,d,e] of slabs)
        roof.band((a+c)/2,top-.1,-(d+e)/2,c-a,.2,e-d,terrace?'#cbc9bf':regent?'#bfb9a9':'#77766f')
      for(const w of walls){
        const {x,z,c,s,l,front,door}=w,{p,band}=surface(x,z,c,s,kit)
        const grade=(a,d=0)=>ground(x+c*a+s*d,z+s*a-c*d)
        const base=Math.min(b.base,grade(0),grade(l))-.45
        const level=terrace?4:3,step=(top-b.base-.1)/(level+(terrace?1:0))
        const brick='#a95e48',metal='#39383a'
        function panel(a,end,low,high,tint){
          if(end>a&&high>low)band((a+end)/2,(low+high)/2,-.09,end-a,high-low,.2,tint)
        }
        const split=terrace?b.base+step:top
        if(terrace)panel(0,l,split,top,plaster)
        if(door===null)panel(0,l,base,split,terrace?brick:plaster)
        else{
          const y=grade(door),t=terrace?brick:plaster
          panel(0,door-1.1,base,split,t)
          panel(door+1.1,l,base,split,t)
          panel(door-1.1,door+1.1,y+2.45,split,t)
          for(const side of [-1,1]){
            band(door+side*1.1,y+1.22,-.38,.12,2.5,.88,trim)
            band(door+side*1.2,y+1.25,.04,.09,2.52,.13,metal)
          }
          band(door,y+2.52,.18,2.8,.16,.74,trim)
          if(!index){
            for(let n=0;n<12;n++){
              const a=door-1.1+n*2.2/12
              const arc=u=>y+2.05+.4*Math.sqrt(Math.max(0,1-((u-door)/1.1)**2))
              const e=a+2.2/12
              kit.quad(p(a,arc(a),.025),p(a,y+2.47,.025),p(e,y+2.47,.025),p(e,arc(e),.025),trim)
            }
          }
          if(front){
            for(let n=0;n<6;n++){
              const d=.25+n*.5
              band(door,grade(door,d)+.012,d,2.25,.055,.495,'#bcb6a8')
            }
            for(const side of [-1,1]){
              const u=door+side*1.06
              for(const d of [.3,1.2,2.1])band(u,grade(u,d)+.45,d,.055,.9,.055,metal)
              band(u,grade(u,1.2)+.9,1.2,.065,.07,1.9,metal)
            }
          }
        }
        band(l/2,top+.14,-.09,l,.32,.22,plaster)
        band(l/2,top+.32,-.09,l+.06,.065,.32,regent?plaster:trim)
        if(regent&&front){
          for(const u of [.23,l*.34,l-.23])band(u,top+.47,0,.44,.42,.25,plaster)
          for(let k=0;k<3;k++){
            const u=l*(k+.5)/3,y=grade(u)
            band(u,y+1.19,.05,l/3-.04,2.4,.1,trim)
            band(u,y+1.12,.12,l/3-.24,2.18,.06,'#d4cebb')
          }
        }
        const bays=front?(terrace?11:regent?2:4):Math.max(1,Math.round(l/3.6))
        for(let f=terrace||regent&&front?1:0;f<(terrace?5:3);f++){
          const y=b.base+step*(f+.51)
          if(terrace)band(l/2,b.base+f*step,.04,l,.14,.14,trim)
          for(let k=0;k<bays;k++){
            const u=l*(k+.5)/bays
            if(l/bays<1.8||door!==null&&!f&&Math.abs(u-door)<2.05)continue
            const bay=front&&!index&&(k===0||k===3)&&f>0
            const width=bay?2.54:front&&regent&&k===0?2.86:Math.min(1.55,l/bays*.65)
            const d=bay?.43:.08
            if(bay)band(u,y,.2,width+.23,2.09,.46,plaster)
            band(u,y,d,width+.18,1.76,.12,regent?trim:'#f3ecdc')
            band(u,y,d+.07,width,1.54,.045,(k+f)%3?'#526773':'#788989')
            band(u,y+.21,d+.11,width,.055,.045,'#ddd7ca')
            band(u,y-.86,d+.06,width+.26,.095,.22,trim)
            for(const q of width>2?[.24,.76]:[.5])band(u+width*(q-.5),y,d+.11,.055,1.54,.05,plaster)
            if(terrace&&front&&[1,5,9].includes(k)){
              const floor=y-step*.5
              band(u,floor,.66,3.74,.15,1.38,'#b1a498')
              band(u,floor+1.04,1.3,3.74,.1,.11,trim)
              for(let m=-9;m<=9;m++)band(u+m*.2,floor+.52,1.3,.07,1,.07,trim)
              for(const q of [-1,1])band(u+q*1.84,floor+.56,.69,.08,1,1.28,trim)
            }
          }
        }
        if(front){
          for(const u of regent?[-.68,l+.66]:terrace?[3,10,l/2-3,l/2+3,l-10,l-3]:[1,l-1]){
            const g=grade(u,1)
            band(u,g+.01,1,2.35,.075,1.55,'#708447')
            for(let n=-2;n<=2;n++){
              const a=u+n*.37,d=.91+.14*Math.cos(n*4),h=.64+.18*Math.cos(n+u)
              band(a,grade(a,d)+h*.5,d,.49,h,.78,n%2?'#496039':'#587745')
            }
          }
        }
      }
    }
    replaceDefault(cell,h,{id:'berkeley-'+ids[index],height,draw,blockedAt})
    // Inferred from street photos and canopy edges. Let district.drawBlock
    // draw the same plants as the rest of the street at each distance.
    const planting=terrace?[[6,-2.8],[33,-2.8]]:regent?[[W+.75,-2.3]]:[[W-.65,-2.6]]
    if(Array.isArray(cell.trees))for(const [u,d] of planting){
      const [x,z]=point(u,d)
      let occupied=false
      for(const part of data.cells.values()){
        if(part.trees?.some(t=>Math.hypot(x-t[0],z-t[1])<4)){occupied=true;break}
      }
      if(!occupied)cell.trees=[...cell.trees,[x,z,'street']]
    }
  })
}
