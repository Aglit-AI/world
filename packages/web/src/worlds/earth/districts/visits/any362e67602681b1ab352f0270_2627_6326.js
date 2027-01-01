// Spruce west frontage. OSM 826280258 and 826280293, Google aerial and
// March 2025 Street View looking west from 37.88028,-122.26598.
// Rear openings, side vestibules, pitch, planting species and grades inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const cedar of [false,true]){
    const id=cedar?'826280293':'826280258'
    const [X,Z]=cedar?frame.position(37.8803558,-122.26607375):frame.position(37.88021195,-122.26605085)
    const yaw=.156,c=Math.cos(yaw),s=Math.sin(yaw)
    // u north, v west from the middle of each street wall
    const at=(u,v)=>[X-s*u-c*v,Z-c*u+s*v]
    const local=([x,z])=>[(X-x)*s+(Z-z)*c,(X-x)*c-(Z-z)*s]
    const hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1)continue
      const p=h.rim[0].map(local),us=p.map(a=>a[0]),vs=p.map(a=>a[1])
      if(Math.abs(Math.min(...vs))<1.15&&Math.abs(Math.max(...vs)-(cedar?17:19.9))<1.6&&
         Math.abs(Math.max(...us)-(cedar?4.33:4.87))<1.1&&
         Math.abs(Math.min(...us)+(cedar?6.48:4.87))<1.15)hits.push({cell,h})
    }
    if(hits.length!==1)continue
    const [{cell,h}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||
       h.doors?.length||h.reconstruction||h.front?.entrance!=null||h.residence||h.heritage||
       (h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const r=cedar?4.33:4.87,L=cedar?16.9:19.9,H=cedar?6.5:7.05,height=H+(cedar?2.4:1.68)
    const entry=cedar?3.8:2.3,tree=cedar?2.9:-2.1
    function blockedAt(x,z){
      const [u,v]=local([x,z])
      if(Math.hypot(u-tree,v+5.1)<.17)return true
      if(v>=entry-2.6&&v<=entry-1&&Math.abs(Math.abs(u+r+1.03)-.94)<.07)return true
      if(Math.abs(u+r+1.74)<.09&&Math.abs(Math.abs(v-entry)-1)<.09)return true
      if(v<-.12||v>L+.12||u>r+.12)return false
      const left=cedar&&v>7.9?-6.48:-r
      if(u<left-.12)return false
      if(Math.abs(v-entry)<.72&&u<left+1.15)return false
      return v<.12||v>L-.12||u>r-.12||u<left+.12||
        (cedar&&u< -r&&v<8.14)
    }
    function draw(b,{box,tri,ground}){
      const wall=cedar?'#965f45':'#edeade',trim=cedar?'#465143':'#fff9e9'
      const roof=cedar?'#654b42':'#555861',glass='#43535a'
      const slab=(u,v,y,w,d,t,color)=>{
        if(w<=0||d<=0||t<=0)return
        const [x,z]=at(u,v)
        box(x,b.base+y+t/2,z,d,t,w,yaw,color)
      }
      const grade=(u,v)=>ground(...at(u,v))-b.base
      const point=(u,v,y)=>{const [x,z]=at(u,v);return [x,b.base+y,z]}
      const face=(a,b,c)=>tri(a,b,c,roof,true)
      const e=r+.48,A=point(-e,-.5,H),B=point(e,-.5,H)
      const C=point(e,L+.5,H),D=point(-e,L+.5,H)
      const F=point(0,cedar?-.5:4,height),G=point(0,cedar?L+.5:L-4,height)
      face(A,F,G);face(A,G,D);face(B,C,G);face(B,G,F)
      if(cedar){
        for(const v of [0,L])tri(point(-r,v,H),point(r,v,H),point(0,v,height),wall,true)
        slab(-6.48,12.45,-1,.2,9,H+1,wall)
        for(const v of [8,L])slab(-5.4,v,-1,2.16,.2,H+1,wall)
        slab(-5.4,12.45,.43,2.16,9,.11,'#a48667')
        for(const v of [9.6,12.5,15.3])for(const y of [1.28,4.57]){
          slab(-6.48,v,y,.27,1.52,1.64,trim)
          slab(-6.48,v,y+.1,.3,1.32,1.44,glass)
        }
        slab(-5.4,12.45,H,2.8,9.7,.16,roof)
      }else{face(A,B,F);face(C,D,G)}
      for(const v of [0,L]){
        slab(0,v,-1.4,2*r,.2,H+1.4,wall)
        slab(0,v,0,2*r,.26,.48,'#988d80')
        for(let k=1;k<34;k++)slab(0,v,.43+k*.19,2*r,.224,.024,
          cedar?['#744931','#b98160','#815039'][k%3]:'#d2cfc4')
        for(const y of [.54,3.64,H-.16])slab(0,v,y,2*r+.38,.47,.16,trim)
        for(const top of [false,true]){
          const y=top?4.58:1.34
          for(const u of cedar?[-3,-1.8,1.8,3]:[-2.85,2.39]){
            const w=cedar?.92:!top&&u>0?2.65:1.43
            slab(u,v,y,w+.22,.29,1.65,trim)
            slab(u,v,y+.1,w,.32,1.45,glass)
            slab(u,v,y+1.1,w,.35,.055,trim)
            slab(u,v,y-.09,w+.43,.53,.1,trim)
            if(w>2)for(const x of [-1,1])slab(u+x,v,y,.06,.36,1.6,trim)
          }
        }
      }
      if(cedar)slab(0,-.13,H+.35,1.28,.12,.65,glass)
      else for(let u=-4.7;u<5;u+=.67)slab(u,-.23,H-.36,.085,.54,.27,trim)
      for(const u of [-r,r]){
        const stop=cedar&&u<0?8:L
        if(u>0)slab(u,L/2,-1.4,.2,L,H+1.4,wall)
        else{
          for(const [a,z] of [[0,entry-.75],[entry+.75,stop]])slab(u,(a+z)/2,-1.4,.2,z-a,H+1.4,wall)
          slab(u,entry,2.85,.2,1.5,H-2.85,wall)
          slab(u+1.12,entry,.54,.12,1.54,2.32,'#503728')
          for(const d of [-.75,.75])slab(u+.55,entry+d,.54,1.1,.1,2.32,trim)
        }
        for(let v=1.45;v<stop-.6;v+=3.32)for(const y of [1.28,4.57]){
          if(u<0&&y<2&&Math.abs(v-entry)<1.5)continue
          slab(u,v,y,.27,1.52,1.64,trim);slab(u,v,y+.1,.3,1.32,1.44,glass)
        }
      }
      slab(0,L/2,.43,2*r,L,.11,'#a48667')
      slab(-r-.85,entry,2.91,2.34,2.7,.17,roof)
      for(const v of [entry-1,entry+1])slab(-r-1.74,v,.52,.14,.14,2.4,trim)
      const path=-r-1.03
      slab(path,entry,.36,2.1,2,.18,'#967867')
      const low=grade(path,entry-2.5)
      for(let k=0;k<5;k++){
        const y=low+(.54-low)*(k+1)/5
        slab(path,entry-2.44+k*.32,y-.17,1.94,.33,.17,'#ad9784')
        for(const side of [-.94,.94])slab(path+side,entry-2.44+k*.32,y,.07,.07,.83,trim)
      }
      // Sloped handrails meet the post tops on both sides of the flight.
      for(const side of [-.94,.94]){
        const u=path+side
        const rail=(a,t)=>point(u+a,entry-2.44+1.28*t,low+(.54-low)*(.2+.8*t)+.83)
        for(const a of [-.045,.045]){
          const A=rail(a,0),B=rail(a,1),C=rail(-a,1)
          tri(A,B,C,trim,true)
          const down=([x,y,z])=>[x,y-.085,z]
          tri(A,B,down(B),trim,true);tri(A,down(B),down(A),trim,true)
        }
      }
      for(let v=-5;v<entry-2.55;v+=.4)slab(path,v,grade(path,v)-.04,1.9,.42,.07,cedar?'#bbb4a7':'#a46553')
      for(let k=0;k<15;k++){
        const u=-r+.47+k*(2*r-.94)/14,v=-1.2-.49*Math.sin(4*k)
        slab(u,v,grade(u,v)-.09,.71,1.42,.12,'#836648')
        for(let n=0;n<3;n++)slab(u+.16*n,v-.13*n,grade(u,v),.37,.42,.18+.13*((k+n)%4),
          ['#63763d','#859252','#45592e'][n])
      }
      const y=grade(tree,-5.1)
      // March leaf-off: tapered wood, staggered forks and a flared root collar.
      function limb(u,v,h,angle,reach,rise,radius,depth){
        const du=Math.cos(angle)*reach,dv=Math.sin(angle)*reach
        const sides=depth>2?7:4
        function ring(i,t){
          const a=2*Math.PI*i/sides,w=radius*(1-.42*t)
          return point(u+du*t+w*Math.cos(a),v+dv*t+w*Math.sin(a),h+rise*t)
        }
        for(let i=0;i<sides;i++){
          const a=ring(i,0),b=ring(i+1,0),c=ring(i+1,1),d=ring(i,1)
          const bark=i%3?'#66503d':'#80634b'
          tri(a,b,c,bark,true);tri(a,c,d,bark,true)
        }
        if(!depth)return
        for(const side of [-1,1]){
          const t=side<0?.78:1
          limb(u+du*t,v+dv*t,h+rise*t,angle+side*(.68+depth*.24),
            reach*.61+rise*.42,rise*(side<0?.58:.75),radius*.61,depth-1)
        }
      }
      limb(tree,-5.1,y-.06,0,.035,.29,.23,0)
      limb(tree+.035,-5.1,y+.21,.28,.18,cedar?1.04:1.62,.138,4)
    }
    replaceDefault(cell,h,{id,height,draw,blockedAt})
  }
}
