// OSM ways 826209144 and 826209184, local metres east and south.
// https://www.redfin.com/CA/Berkeley/1606-La-Vereda-Rd-94709/home/681823
// 2016 listing, not surveyed plans. Four bedrooms upstairs per listing (county
// reports five). Partitions, stairs, fenestration, finishes and roofs inferred.
// No public access. The documented carport is not attributed to the second way.
import {installed,replaceDefault} from '../outline.js'

export const plans={
  '826209144':[
    {level:0,rooms:['Living','Dining','Kitchen','Family','Half bath','Hall'],stairs:[7,2,8.1,6.3]},
    {level:1,rooms:['Bedroom','Bedroom','Bedroom','Suite','Bath','Suite bath','Landing'],stairs:[7,2,8.1,6.3]}
  ],
  '826209184':[{level:0,rooms:['Unknown use'],stairs:null}]
}

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const id of Object.keys(plans)){
    const house=id==='826209144'
    const [X,Z]=house?frame.position(37.8796747,-122.2569007):frame.position(37.879549,-122.2567237)
    const yaw=Math.atan(house?.192:.148),c=Math.cos(yaw),s=Math.sin(yaw)
    const pos=(u,v)=>[X+c*u+s*v,Z-s*u+c*v]
    const local=(x,z)=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
    const ring=house?[[0,0],[8.8,0],[8.8,1.48],[15.1,1.48],[15.1,10.3],[7.9,10.3],[7.9,11.84],[3.1,11.84],[3.1,10.3],[0,10.3]]:
      [[0,0],[6.22,0],[6.22,6.3],[0,6.3]]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||Math.hypot(h.x-X,h.z-Z)>18)continue
      const p=h.rim[0].map(q=>local(...q))
      if(p.length<4)continue
      const bounds=k=>[Math.min(...p.map(q=>q[k])),Math.max(...p.map(q=>q[k]))]
      const [a,b]=bounds(0),[d,e]=bounds(1)
      if(Math.max(Math.abs(a),Math.abs(d),Math.abs(b-(house?15.1:6.22)),Math.abs(e-(house?11.84:6.3)))<1.25)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
       h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
       h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
       h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue

    const H=house?6.4:3.2
    function blockedAt(x,z){
      const [u,v]=local(x,z)
      return ring.some(([a,b],k)=>{
        const [d,e]=ring[(k+1)%ring.length]
        return u>=Math.min(a,d)-.12&&u<=Math.max(a,d)+.12&&v>=Math.min(b,e)-.12&&v<=Math.max(b,e)+.12
      })
    }
    function draw(B,{box,glassSheet,ground,tri}){
      const plaster=house?'#d9cab0':'#b9b198',wood='#644234',trim='#f5ebd6',slate='#524d49'
      const base=Math.max(...ring.map(q=>ground(...pos(...q))))+.16
      function block(u,v,y,w,d,t,color){
        const [x,z]=pos(u,v)
        if(w>0&&d>0&&t>0)box(x,base+y+t/2,z,w,t,d,yaw,color)
      }
      function point(u,v,y){const [x,z]=pos(u,v);return [x,base+y,z]}
      function slab(a,b,d,e,y,color,t=.14){
        block((a+d)/2,(b+e)/2,y,d-a,e-b,t,color)
      }
      for(const y of [-.14,H]){
        const color=y<0?'#916442':slate
        if(house){
          slab(0,0,8.8,1.48,y,color)
          slab(0,1.48,15.1,10.3,y,color)
          slab(3.1,10.3,7.9,11.84,y,color)
        }else slab(0,0,6.22,6.3,y,color)
      }
      ring.forEach(([a,b],k)=>{
        const [d,e]=ring[(k+1)%ring.length],side=a===d,L=Math.hypot(d-a,e-b)
        const at=q=>[a+(d-a)*q/L,b+(e-b)*q/L]
        const panel=(q,y,w,t,color,depth=.18)=>block(...at(q),y,side?depth:w,side?w:depth,t,color)
        const count=Math.max(1,Math.floor(L/2.75)),pitch=L/count
        for(let n=0;n<count;n++){
          const q=(n+.5)*pitch
          const bottom=Math.min(...[q-pitch/2,q,q+pitch/2].map(r=>ground(...pos(...at(r)))))-base-.18
          panel(q,bottom,pitch,-bottom,'#82786c',.22)
          for(let level=0;level<plans[id].length;level++){
            const y=level*3.2
            if(L<2.6){panel(q,y,pitch,3.2,plaster);continue}
            const french=house&&k===9&&n===0&&level===0
            const door=level===0&&(house?k===3&&n===1:k===1&&n===0)
            const sill=door||french?.04:house?.85:1.28
            const width=door?1.04:french?2.1:1.5,half=width/2,gap=(pitch-width)/2
            panel(q,y,pitch,sill,plaster)
            panel(q,y+2.46,pitch,.74,plaster)
            for(const sign of [-1,1]){
              panel(q+sign*(half+gap/2),y+sill,gap,2.46-sill,plaster)
              panel(q+sign*half,y+sill,.095,2.46-sill,trim,.24)
            }
            if(door){
              panel(q,y+sill,width,2.46-sill,wood,.1)
              for(const z of [.23,1.21])panel(q,y+z,.76,.84,'#815a42',.15)
            }else{
              glassSheet(point(...at(q-half),y+sill),point(...at(q+half),y+sill),2.46-sill)
              panel(q,y+sill,.055,2.46-sill,wood,.12)
              panel(q,y+1.93,width,.05,wood,.12)
            }
            panel(q,y+sill-.04,width+.16,.08,trim,.31)
            panel(q,y+2.43,width+.16,.09,trim,.25)
          }
        }
        panel(L/2,H-.12,L+.24,.18,wood,.43)
        panel(L/2,H+.04,L+.26,.13,slate,.48)
      })
      // Private threshold. Keep the last tread on the lot, clear of the road.
      const face=house?15.1:6.22,entry=house?5.89:1.575
      const rise=base-ground(...pos(face+1.4,entry))
      const steps=Math.max(1,Math.min(7,Math.ceil(rise/.175)))
      for(let n=0;n<steps;n++){
        const u=face+.1+(n+.5)*.31,y=-rise*n/steps
        const low=Math.min(y-.14,ground(...pos(u,entry))-base-.12)
        block(u,entry,low,.32,1.62,y-low,'#918476')
        block(u,entry,y,.335,1.66,.035,'#c6b7a1')
        if(steps>2)for(const side of [-.76,.76]){
          block(u,entry+side,y,.045,.045,.87,wood)
          block(u,entry+side,y+.85,.34,.065,.07,wood)
        }
      }
      if(!house)return
      // Hip roof with a short ridge and lower roof over the garden bay.
      const A=point(-.2,-.2,H+.16),D=point(15.3,-.2,H+.16)
      const E=point(15.3,10.5,H+.16),F=point(-.2,10.5,H+.16)
      const P=point(4.7,5.15,H+2.35),Q=point(10.4,5.15,H+2.35)
      for(const [a,b,d] of [[A,P,Q],[A,Q,D],[D,Q,E],[E,Q,P],[E,P,F],[F,P,A]])tri(a,b,d,slate,true)
      slab(8.8,0,15.1,1.48,H,wood)
      // Open stairwell and landing. Main floor west living and dining,
      // north-east kitchen, south-east family room. Wet core by the stair.
      const floor='#a57750'
      slab(0,0,8.8,1.48,3.06,floor)
      slab(0,1.48,7,10.3,3.06,floor)
      slab(8.1,1.48,15.1,10.3,3.06,floor)
      slab(7,1.48,8.1,2,3.06,floor)
      slab(7,6.3,8.1,10.3,3.06,floor)
      slab(3.1,10.3,7.9,11.84,3.06,floor)
      for(let n=0;n<18;n++){
        const v=6.3-(n+.5)*4.3/18,y=(n+1)*3.2/18
        block(7.55,v,y-.16,1.1,.25,.16,wood)
        block(7.04,v,y,.055,.055,.89,wood)
        block(7.04,v,y+.86,.08,.28,.06,wood)
      }
      for(const level of [0,1]){
        const y=level*3.2
        const wall=(a,b,d,e)=>block((a+d)/2,(b+e)/2,y,Math.abs(d-a)||.11,Math.abs(e-b)||.11,3.05,'#eadcc7')
        // Cross hall with aligned door gaps.
        for(const z of [4.45,6.3]){
          wall(0,z,4.7,z);wall(5.72,z,7,z)
          wall(8.1,z,z===4.45?8.45:10,z);if(z===4.45)wall(9.4,z,10,z);wall(11.05,z,15.1,z)
        }
        wall(8.1,2,8.1,6.3)
        wall(9.75,1.48,9.75,4.45)
        wall(8.1,1.48,8.1,2)
        block(9.15,2.68,y,.6,.82,.46,trim)
        if(level){
          wall(6.25,0,6.25,3.2)
          wall(7.9,6.3,7.9,10.3)
          wall(8,8.1,10.5,8.1);wall(10.5,8.1,10.5,9.15)
          block(9,9.65,y,1.64,.74,.55,trim)
          for(const [u,v] of [[2,2],[12.5,3],[2.2,8.7],[12.7,8.65]]){
            block(u,v,y,1.7,2,.42,wood)
            block(u,v,y+.42,1.63,1.93,.18,'#aebbb3')
          }
        }else{
          block(3,2,y,2.1,1,.78,wood)
          block(13.8,2,y,2.1,.7,.91,'#a99883')
          block(2.8,8.7,y,2.4,.89,.54,'#698176')
          block(2.8,9.07,y+.54,2.4,.17,.47,'#587067')
        }
      }
    }
    replaceDefault(cell,h,{id,height:H+(house?2.35:.17),draw,blockedAt})
  }
}
