// Hawthorne Terrace. OSM contributors, Google aerial and March 2025 Street View.
// Heights, hidden entries, rear fenestration, roof joins and garden grade inferred.
import {installed,replaceDefault} from '../outline.js'

const homes=[
  [1541, // way 827135503
    [[2900,2783],[2901,2794],[2941,2790],[2940,2778],[2927,2780],[2927,2771],[2940,2770],[2940,2760],[2912,2763],[2913,2770],[2906,2770],[2906,2780],[2914,2779],[2914,2781]]],
  [1561, // way 827135509
    [[2893,2857],[2895,2871],[2913,2868],[2915,2878],[2929,2875],[2926,2861],[2942,2859],[2939,2840],[2924,2842],[2923,2841],[2909,2843],[2911,2854]]]
]
export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [number,ring] of homes){
    const world=([x,y])=>frame.position(Math.atan(Math.sinh(Math.PI*(1-2*(j+y/4096)/16384)))*180/Math.PI,(i+x/4096)*360/16384-180)
    const points=ring.map(world), hits=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      const r=h.rim?.[0]
      if(h.rim?.length!==1||r.length!==points.length)continue
      const p=points.map(([x,z])=>r.filter(([u,v])=>Math.hypot(x-u,z-v)<.82).sort(([a,b],[c,d])=>Math.hypot(x-a,z-b)-Math.hypot(x-c,z-d))[0])
      if(p.every(Boolean)&&new Set(p).size===r.length&&p.every((v,k)=>{
        const d=Math.abs(r.indexOf(v)-r.indexOf(p[(k+1)%p.length]))
        return d===1||d===r.length-1
      }))hits.push({cell,h,p})
    }
    if(hits.length!==1)continue
    const [{cell,h,p}]=hits
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
      h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
      h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||h.reconstruction||
      h.front?.entrance!=null||h.residence||h.heritage||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const timber=number===1561,door=10
    const edges=p.map(([x,z],k)=>{
      const [u,v]=p[(k+1)%p.length],L=Math.hypot(u-x,v-z),a=(u-x)/L,b=(v-z)/L
      return {x,z,L,a,b,at:(s,d)=>[x+a*s-b*d,z+b*s+a*d]}
    })
    function blockedAt(x,z){
      return edges.some(({x:u,z:v,L,a,b},k)=>{
        const s=(x-u)*a+(z-v)*b,d=(z-v)*a-(x-u)*b
        return s>-.12&&s<L+.12&&Math.abs(d)<.19&&(k!==door||Math.abs(s-L/2)>.59)
      })
    }
    function draw(B,{box,tri,ground,glassSheet}){
      const wall=timber?'#865c43':'#c8c6ae',trim=timber?'#984c39':'#904f38'
      const roof=timber?'#494f59':'#a76048',dark=timber?'#363b45':'#874a36'
      const base=B.base,top=B.eave-1.45,iron='#343739',stone='#706c66'
      const face=(a,b,c,d,color)=>{tri(a,b,c,color,true);tri(a,c,d,color,true)}
      // Close the irregular plan with a triangulated soffit before adding cross roofs.
      const cross=([x,z],[u,v],[q,r])=>(u-x)*(r-z)-(v-z)*(q-x)
      const polygon=p.slice(),up=([x,z],y)=>[x,y,z]
      while(polygon.length>=3){
        const n=polygon.length,k=polygon.findIndex((b,i)=>{
          const a=polygon[(i+n-1)%n],c=polygon[(i+1)%n]
          return cross(a,b,c)<0&&!polygon.some(q=>q!==a&&q!==b&&q!==c&&
            cross(a,b,q)<=0&&cross(b,c,q)<=0&&cross(c,a,q)<=0)
        })
        if(k<0)break
        for(const y of [top,base+3.08,base])tri(...[(k+n-1)%n,k,(k+1)%n].map(i=>up(polygon[i],y)),y===top?roof:stone,true)
        polygon.splice(k,1)
      }
      // Each wing is defined by two eave pairs in tile space.
      function wing(a,b,c,d,rise,hip=0){
        const [A,B,C,D]=[a,b,c,d].map(q=>up(world(q),top+.025))
        const peak=(l,r,u,v)=>l.map((x,k)=>(x+r[k])*(1-hip)/2+(u[k]+v[k])*hip/2+(k===1?rise:0))
        const m=peak(A,B,C,D),n=peak(C,D,A,B)
        face(A,m,n,C,roof);face(B,m,n,D,dark)
        tri(A,B,m,hip?roof:wall,true);tri(C,D,n,hip?dark:wall,true)
        const mix=(q,r,t)=>q.map((x,k)=>x+(r[k]-x)*t+(k===1?.018:0))
        for(const [q,r] of [[A,C],[B,D]])for(let i=0;i<10;i++){
          const t=i/10
          face(mix(q,m,t),mix(r,n,t),mix(r,n,t+.013),mix(q,m,t+.013),timber?'#424754':'#bc7856')
        }
      }
      if(timber){
        wing([2892,2856],[2894,2872],[2917,2853],[2919,2869],1.18)
        wing([2908,2842],[2923,2840],[2930,2876],[2915,2879],1.42)
        wing([2916,2842],[2919,2863],[2940,2839],[2943,2860],1.45,.28)
      }else{
        wing([2899,2782],[2900,2795],[2940,2777],[2942,2791],1.18)
        wing([2905,2769],[2905,2781],[2925,2767],[2926,2779],1.02)
        wing([2911,2762],[2913,2775],[2940,2759],[2941,2771],1.1)
        wing([2916,2762],[2926,2761],[2930,2788],[2920,2789],1.45)
      }
      edges.forEach(({L,a,b,at},k)=>{
        function put(s,d,y,w,h,t,color){
          const [x,z]=at(s,d)
          if(w>0&&h>0)box(x,y+h/2,z,w,h,t,Math.atan2(-b,a),color)
        }
        const m=L/2,low=Math.min(base-.25,ground(...at(0,0))-.3,ground(...at(L,0))-.3)
        put(m,0,low,L+.04,base-low,.29,stone)
        // Wall, siding and interior faces all stop at the same rough openings.
        function strip(left,right,bottom,head){
          if(right<=left||head<=bottom)return
          const s=(left+right)/2,w=right-left
          put(s,0,bottom,w,head-bottom,.24,wall)
          if(timber)for(let y=base+.2;y<top;y+=.24){
            const lo=Math.max(y,bottom),hi=Math.min(y+.025,head)
            if(hi>lo)put(s,.13,lo,w,hi-lo,.026,'#624734')
          }
        }
        const count=k===0?1:Math.floor(L/2.85)
        for(let f=0;f<2;f++){
          const bottom=f?base+3.08:base,ceiling=f?top:base+3.08
          const cuts=[]
          if(k===door&&!f)cuts.push({left:m-.68,right:m+.68,sill:base,head:base+2.36,entry:true})
          for(let i=0;i<count;i++){
            const s=L*(i+.5)/count
            if(k===door&&!f&&Math.abs(s-m)<1.6)continue
            const w=k===0?2.36:1.32,sill=base+(f?3.57:.82)
            const head=sill+(k===0&&f?2.53:1.54)
            cuts.push({left:s-w/2,right:s+w/2,sill,head})
          }
          let cursor=0
          for(const {left,right,sill,head,entry} of cuts.sort((a,b)=>a.left-b.left)){
            strip(cursor,left,bottom,ceiling)
            strip(left,right,bottom,sill)
            strip(left,right,head,ceiling)
            cursor=right
            if(entry)continue
            const s=(left+right)/2,w=right-left,h=head-sill,rail=.085
            for(const x of [left+rail/2,right-rail/2])put(x,.014,sill,rail,h,.23,trim)
            for(const y of [sill,head-rail])put(s,.014,y,w-2*rail,rail,.23,trim)
            glassSheet(up(at(left+rail,-.042),sill+rail),up(at(right-rail,-.042),sill+rail),h-2*rail)
            put(s,.105,sill-.09,w+.27,.1,.32,timber?'#543c2c':'#ad9981')
            if(k||!timber){
              for(const shift of k?[0]:[-.38,.38])put(s+shift,.006,sill+rail,.056,h-2*rail,.09,trim)
              put(s,.006,sill+h*.72,w-2*rail,.065,.09,trim)
            }
            if(!timber&&!k&&f){
              // The 1541 street photo shows a shallow peaked wood surround.
              const pt=(x,y)=>up(at(s+x,.15),head+y)
              for(const side of [-1,1])face(pt(side*w/2,0),pt(0,.35),pt(0,.44),pt(side*w/2,.09),trim)
            }
          }
          strip(cursor,L,bottom,ceiling)
        }
        if(k===door){
          for(const side of [-1,1])put(m+side*.68,-.1,base,.12,2.4,.52,trim)
          put(m,.26,base+2.35,1.85,.13,.95,dark)
          put(m,0,base-.1,1.4,.1,1.12,stone)
        }
        put(m,.08,top-.17,L+.18,.21,.46,dark)
        if(k)return
        const entry=edges[door].at(edges[door].L/2,0)
        const u=(entry[0]-p[0][0])*a+(entry[1]-p[0][1])*b
        const start=(entry[1]-p[0][1])*a-(entry[0]-p[0][0])*b
        const end=timber?7.1:10.1,foot=ground(...at(u,end))
        const steps=Math.ceil((end-start)/.37)
        for(let i=0;i<steps;i++){
          const t=i/steps,d=start+(end-start)*(i+.5)/steps,y=base+(foot-base)*t
          const bottom=Math.min(y-.18,ground(...at(u,d))-.15)
          put(u,d,bottom,1.54,y-bottom,(end-start)/steps+.01,timber?'#985f4c':'#877b70')
          for(const side of [-.76,.76]){
            put(u+side,d,y,.045,.94,.045,iron)
            put(u+side,d,y+.92,.06,.06,(end-start)/steps+.04,iron)
          }
        }
        function crown(s,d,y,r,color){
          const v=(j,h,w)=>up(at(s+Math.cos(j*Math.PI/4)*w*r,d+Math.sin(j*Math.PI/4)*w*r),y+h*r)
          for(let j=0;j<8;j++){
            tri(v(j,0,1),v(j+1,0,1),v(0,-.72,0),'#344926',true)
            face(v(j,0,1),v(j+1,0,1),v(j+1,.61,.72),v(j,.61,.72),color)
            tri(v(j,.61,.72),v(j+1,.61,.72),v(0,.96,0),'#647844',true)
          }
        }
        for(let i=0;i<18;i++){
          const s=u-2.75+i*.69
          if(Math.abs(s-u)<1.04)continue
          const y=ground(...at(s,end))
          put(s,end,y-.32,.7,timber?1.1:1.68,.42,i%2?stone:'#787876')
          for(let j=0;j<3;j++){
            const d=end-.84-j*1.28+.18*Math.sin(i),r=timber&&j===0?1:.56+.23*Math.sin(i+j)**2
            crown(s,d,ground(...at(s,d))+r*.67,r,i%3?'#485f32':'#566932')
          }
        }
        if(timber){
          for(const side of [-1,1])put(u+side,end,foot-.25,.43,2.67,.48,stone)
          // Gate swung inward along the north rail, clear of the walking line.
          for(let i=0;i<9;i++)put(u-.88,end-i*.18,foot,.045,2.08+.23*Math.sin(i*Math.PI/8),.045,iron)
          for(const h of [.16,1.86,2.06])put(u-.88,end-.72,foot+h,.065,.065,1.5,iron)
        }
        const s=u-2.35,d=end-3.2,y=ground(...at(s,d))
        const bark='#594637'
        // Tapered limbs between two cross sections in the yard's local frame.
        function limb(from,to,r,t){
          const [x,h,z]=from,[X,H,Z]=to
          const len=Math.hypot(X-x,Z-z)||1,dx=(Z-z)/len,dz=(x-X)/len
          const section=([a,b,c],w)=>[
            up(at(a+dx*w,c+dz*w),b),up(at(a,c),b+w),
            up(at(a-dx*w,c-dz*w),b),up(at(a,c),b-w)]
          const start=section(from,r),finish=section(to,t)
          for(let j=0;j<4;j++)face(start[j],start[(j+1)%4],finish[(j+1)%4],finish[j],bark)
        }
        put(s,d,y-.32,.38,timber?7.92:5.75,.39,bark)
        for(let i=0;i<6;i++){
          const dx=Math.cos(i*2),dz=Math.sin(i*2)
          const h=y+3.6+i*(timber?.81:.4)
          limb([s,y+.23,d],[s+dx*.72,ground(...at(s+dx*.72,d+dz*.72))-.06,d+dz*.72],.15,.05)
          limb([s,h-.76,d],[s+dx*1.06,h,d+dz],.13,.055)
          crown(s+dx*1.06,d+dz,h,timber?1.65-i*.15:1.94,i%2?'#344d32':'#425c39')
        }
      })
    }
    replaceDefault(cell,h,{id:'hawthorne'+number,height:8.15,draw,blockedAt})
  }
}
