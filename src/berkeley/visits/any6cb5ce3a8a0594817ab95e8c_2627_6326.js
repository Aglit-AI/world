// 2709 Hilgard. OSM 826209146, Google aerial and Jan 2018 Hilgard Street View.
// Rear and sides, heights, terrace depth and plant sizes inferred.
// 1616 La Vereda: aerial and hedge from Google Maps, garden elevation from
// Zillow image search. Hidden bays, sunken court and parapet heights inferred.
// Tile matching and branching adapted from the Arch Street visit.
import {installed,replaceDefault} from '../outline.js'
const sites=[
 [826209145,[[3940,3002],[3941,3009],[3943,3009],[3945,3021],[3943,3021],[3945,3037],[3948,3036],[3950,3049],[3933,3051],[3932,3039],[3934,3039],[3932,3023],[3929,3024],[3927,3011],[3929,3011],[3928,3004]]],
 [826209146,[[3909,3017],[3912,3036],[3896,3039],[3893,3020]]]]
export function apply(data,frame,key,i,j){
 if(i!==2627||j!==6326)return
 sites.forEach(([id,ring])=>{
  const target=ring.map(([x,z])=>[(i-frame.ox+x/4096)*frame.span,(j-frame.oz+z/4096)*frame.span])
  const hits=[]
  for(const cell of data.cells.values())for(const h of cell.houses){
   const r=h.rim?.[0]
   if(h.rim?.length!==1||r.length!==ring.length)continue
   const p=target.map(([x,z])=>r.find(([u,v])=>Math.hypot(x-u,z-v)<.85))
   if(!p.includes(undefined)&&new Set(p).size===r.length)hits.push({cell,h,p})
  }
  if(hits.length!==1)return
  const [{cell,h,p}]=hits
  if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||h.draw||
     h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||h.mappedPost||
     h.entryId||h.entry||h.interior||h.interiorMap||h.rooms?.length||h.doors?.length||
     h.residence||h.front?.entrance!=null||h.heritage||h.reconstruction||
     (h.detailTier??4)!==4||(h.coverageTier??4)!==4)return
  const edges=p.map(([x,z],n)=>{
   const [u,v]=p[(n+1)%p.length],w=Math.hypot(u-x,v-z),a=(u-x)/w,b=(v-z)/w
   return {w,yaw:Math.atan2(-b,a),at:(s,d)=>[x+s*a-d*b,z+s*b+d*a],
    local:(u,v)=>[(u-x)*a+(v-z)*b,(v-z)*a-(u-x)*b]}
  })


  const garden=id===826209145,front=garden?4:1
  const F=edges[front],W=F.w,L=edges[0].w,H=garden?6.92:8.85,door=W*(garden?.49:.31)
  const trees=garden?[-4,11]:[-.95],reach=garden?5.6:3.5
  function blockedAt(x,z){
   const [u,v]=F.local(x,z)
   if(trees.some(t=>Math.hypot(u-t,v+reach)<.24))return true
   if(!garden&&Math.abs(v+.55)<.1&&u>W+1.4&&u<W+4.5)return true
   return edges.some((edge,n)=>{
    const [a,b]=edge.local(x,z)
    return a>-.09&&a<edge.w+.09&&Math.abs(b)<.16&&(n!==front||Math.abs(a-door)>.79)
   })
  }
  function draw(build,{box,tri,ground,glassSheet}){
   const Y=build.base,wall='#ded6c4',trim='#33434b'
   function slab(e,s,y,d,w,h,l,c){
    const [x,z]=e.at(s,-d)
    box(x,Y+y,z,w,h,l,e.yaw,c)
   }
   const block=(...args)=>slab(F,...args)
   const point=(s,y,d)=>{const [x,z]=F.at(s,-d);return [x,Y+y,z]}
   const grade=(s,d)=>ground(...F.at(s,-d))-Y
   edges.forEach((e,n)=>{
    const w=e.w,base=Math.min(-.25,...[0,w].map(t=>ground(...e.at(t,0))-Y-.22))
    const panel=(a,b,l,h)=>slab(e,(a+b)/2,(l+h)/2,0,b-a,h-l,.2,wall)

    const cuts=[]
    if(n===front){
     cuts.push([door-.86,door+.86,base,2.29])
     for(const side of [-1,1]){
      block(door+.845*side,1.14,-.1,.07,2.28,.44,trim)
      const leaf=door+.8*side
      block(leaf,.68,-.69,.05,1.36,.83,trim)
      block(leaf,2.105,-.69,.05,.27,.83,trim)
      for(const d of [-.31,-1.07])block(leaf,1.665,d,.05,.61,.07,trim)
      glassSheet(point(leaf,1.36,-1.035),point(leaf,1.36,-.345),.61)
     }
    }
    const bar=(x,y,a,b,c,d=.13)=>slab(e,x,y,d,a,b,.08,c)
    bar(w/2,H-.8,w+.22,.13,'#bcb39e',.21)
    bar(w/2,H,w+.14,.08,'#efe6ce')
    bar(w/2,2.6,w,.055,'#eae0cf')
    function pane(x,y,a,b,blind=false){
     const left=x-a/2,right=x+a/2,sill=y-b/2,head=y+b/2
     cuts.push([left,right,sill,head])
     const foot=u=>{const [px,pz]=e.at(u,.025);return [px,Y+sill+.06,pz]}
     glassSheet(foot(left+.06),foot(right-.06),b-.12)
     for(const u of [left+.03,right-.03])bar(u,y,.06,b,trim,.015)
     for(const v of [sill+.03,head-.03])bar(x,v,a,.06,trim,.015)
     if(a>.65)bar(x,y,.042,b-.12,trim,.015)
     bar(x,sill,a+.08,.07,'#c1b6a0',.11)
     if(blind)for(let j=1;j<19;j++)bar(x,sill+b*j/19,a-.12,.052,'#b6b6a9',-.145)
    }
    if(garden){
     if(w<2){panel(0,w,base,H);return}
     const bays=Math.floor(w/1.7),span=w/bays
     for(let k=0;k<bays;k++){
      const x=span*(k+.5),width=Math.min(1.54,span-.23)
      pane(x,4.7,width,2.17)
      if(n!==front||Math.abs(x-door)>1.66)pane(x,1.36,width,1.86)
      bar(x,5.87,width+.19,.1,'#f7f4e6',.2)
     }
    }else if(n===1){
     pane(.71*w,1.15,1.65,2.22)
     for(let j=1;j<6;j++)bar(.71*w,.1+j*.35,1.53,.035,trim,.015)
     for(const x of [.29,.71]){
      pane(x*w,4.04,1.69,1.46,true)
      pane(x*w,6.86,1.21,1.42)
     }
     for(const x of [.46,.54])pane(x*w,7.16,.54,.8)
    }else for(const x of [.24,.73])for(const y of [1.6,4.06,6.86])pane(x*w,y,1.18,1.39)
    // Fill only the solid spans between openings in each horizontal band.
    const levels=[...new Set([base,H,...cuts.flatMap(c=>c.slice(2))])].sort((a,b)=>a-b)
    for(let k=1;k<levels.length;k++){
     const lo=levels[k-1],hi=levels[k]
     let cursor=0
     for(const [a,b] of cuts.filter(c=>c[2]<hi&&c[3]>lo).sort((a,b)=>a[0]-b[0])){
      if(a>cursor)panel(cursor,a,lo,hi)
      cursor=Math.max(cursor,b)
     }
     if(cursor<w)panel(cursor,w,lo,hi)
    }
   })
   // Keep the stepped wings hollow and align floor edges to the surveyed rim.
   const spans=garden?[[15,0,1,14],[13,2,3,12],[11,4,5,10],[9,6,7,8]]:[[0,1,2,3]]
   for(const [a,b,c,d] of spans){
    for(const y of garden?[0,3.02,H-.48]:[0,2.83,5.56,H-.72]){
     const v=i=>[p[i][0],Y+y,p[i][1]]
     tri(v(a),v(c),v(b),'#bca78e',true)
     tri(v(a),v(d),v(c),'#bca78e',true)
    }
   }
   if(garden){
    // Pair the opposite edges of each wing and the recessed central bay.
    for(const [a,b,c,d] of spans){
     const roof=k=>[p[k][0],Y+H-.42,p[k][1]]
     tri(roof(a),roof(c),roof(b),'#f4f2ec',true)
     tri(roof(a),roof(d),roof(c),'#f4f2ec',true)
    }
    block(W/2,H-.31,-2.8,1.5,.23,1.1,'#bcbebc')
    block(W/2,H-.16,-2.8,1.32,.07,.95,'#93a6ad')
    block(W/2,3.03,.42,W,.19,.95,'#f7f2dd')
   }else{
   block(W/2,H-.61,-L/2,W,.18,L,'#e4d8be')
   for(const x of [W*.25,W*.5,W*.75])block(x,H-.05,-2,.045,1,.045,trim)
   block(W/2,H+.43,-2,W*.5,.047,.047,trim)
   for(let j=0;j<16;j++)block(W+1.45+j*.19,grade(W+1.45+j*.19,.55)+.81,.55,.09,1.64,.1,'#79624e')
   for(const y of [.45,1.55])block(W+2.9,grade(W+2.9,.55)+y,.55,3,.09,.14,'#736054')
   for(let j=0;j<4;j++)block(W+1.25-j*.32,grade(W+1.25-j*.32,1)+.065*(3-j),1,.34,.15*(4-j),1.18,'#afa492')
   }
   function spray(s,y,d,r,seed){
    for(let k=0;k<13;k++){
     const a=k*2.4+seed,u=r*Math.cos(a),v=r*Math.sin(a),h=y+r*(k/13-.38)
     const tip=point(s+u,h,d+v),base=point(s,y-.42*r,d)
     const c=['#495e33','#758343','#606e37','#93964d'][(seed+k)%4]
     for(const side of [-1,1])tri(base,point(s+u*.45+v*.47*side,h+r*.44,d+v*.45-u*.47*side),tip,c)
    }
   }
   

   if(garden){
    for(let j=0;j<35;j++){
     const u=-6+j*.57
     for(let k=0;k<10;k++){
      const d=1.35+k*.78
      const pt=(x,z)=>point(x,grade(x,z)+.035,z)
      const c=Math.abs(u-door)<.87||d<2.2?'#c7b69f':'#77954f'
      tri(pt(u,d),pt(u+.57,d),pt(u+.57,d+.78),c,true)
      tri(pt(u,d),pt(u+.57,d+.78),pt(u,d+.78),c,true)
     }
     if(Math.abs(u-door)>1.17){
      const d=7.9+.24*Math.cos(j),g=grade(u,d)
      for(let k=0;k<4;k++)spray(u,g+.38+k*.72,d,.88+.13*Math.sin(j),j+k)
      spray(u,g+.18,d+.76,.48,j)
     }
     if(u>0&&u<W)spray(u,3.16+.21*Math.sin(j),.93,.56,j)
    }
   }else{
   for(let j=0;j<16;j++){
    const d=.22+j*.4
    const pt=(u,v)=>point(u,grade(u,v)+.03,v)
    for(const [a,b,c] of [[-.9,.99,'#607d42'],[.99,W-.7,'#948779'],[W-.7,W+1.5,'#78864e']]){
     tri(pt(a,d),pt(b,d),pt(b,d+.4),c,true)
     tri(pt(a,d),pt(b,d+.4),pt(a,d+.4),c,true)
    }
    spray(.22,grade(.22,d)+.39,d,.63,j)
    if(j<5)spray(.22,grade(.22,d)+1.07,d,.82,j)
   }
   for(const x of [door-1.08,door+1.15]){
    block(x,grade(x,.45)+.24,.45,.43,.48,.43,'#a48266')
    spray(x,grade(x,.45)+.55,.45,.32,2)
   }
   }
   for(const tree of trees){
   const g=grade(tree,reach),P=(x,y,z)=>point(tree+x,g+y,reach+z)
   function limb(a,b,r,t){
    const ring=(p,k,w)=>[p[0]+w*Math.cos(k*Math.PI/3),p[1],p[2]+w*Math.sin(k*Math.PI/3)]
    for(let k=0;k<6;k++){
     const u=ring(a,k,r),v=ring(a,k+1,r),w=ring(b,k+1,t),q=ring(b,k,t)
     tri(u,v,w,'#62523f');tri(u,w,q,'#62523f')
    }
   }
   const R=.16
   limb(P(0,-.19,0),P(0,.48,0),R*1.8,R)
   limb(P(0,.48,0),P(.12,3.7,0),R,R*.47)
   for(let k=0;k<9;k++){
    const u=Math.cos(k*2.4),v=Math.sin(k*2.4),y=2+k*.2
    const mid=P(u*.85,y+1,v*.7),end=P(u*1.57,y+2.25,v*1.26)
    limb(P(.08,y,0),mid,R*.55,.053);limb(mid,end,.053,.021)
    for(let m=0;m<4;m++){
     const x=u*1.95+v*(m-1.5)*.43,z=v*1.45-u*(m-1.5)*.43,h=y+2.63+.31*m
     limb(end,P(x,h,z),.022,.006)
     if(m%2===0)spray(tree+x,g+h,reach+z,0.42+.09*(k%4),m+k)
    }
   }
  }

  }
  replaceDefault(cell,h,{id:'hilgard-'+id,height:H,draw,blockedAt})
 })
}

