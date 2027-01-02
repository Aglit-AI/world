// OSM way centroids, Google aerial 37.87904,-122.26626 and March 2025
// Street View at 2209 Cedar and 1546 Spruce. Heights, hidden faces,
// planting species and the backs of recessed entries are inferred.
import {installed,replaceDefault} from '../outline.js'

export function apply(data,frame,key,i,j){
  if(i!==2627||j!==6326)return
  for(const [id,lat,lon,yaw,width,length] of [
    ['826280300',37.87895635,-122.2664074,.112,10,11.18],
    ['826280131',37.87911325,-122.26611685,1.72,5.72,6.39]
  ]){
    const shed=id==='826280131', [X,Z]=frame.position(lat,lon)
    const c=Math.cos(yaw),s=Math.sin(yaw)
    // u runs right as seen from the street, v runs toward the viewer.
    const local=([x,z])=>[(x-X)*c-(z-Z)*s,(x-X)*s+(z-Z)*c]
    const matches=[]
    for(const cell of data.cells.values())for(const h of cell.houses){
      if(h.rim?.length!==1||!h.rim[0].length)continue
      const p=h.rim[0].map(local),u=p.map(a=>a[0]),v=p.map(a=>a[1])
      const bounds=[Math.min(...u),Math.max(...u),Math.min(...v),Math.max(...v)]
      if(bounds.every((n,k)=>Math.abs(n-(k%2?1:-1)*(k<2?width:length)/2)<1.05))
        matches.push({cell,h,bounds})
    }
    if(matches.length!==1)continue
    const [{cell,h,bounds:[l,r,back,f]}]=matches
    if(installed(h)||h.hidden||h.lift||h.tiered||h.part||h.planOnly||h.model||h.profile||
       h.draw||h.edited||h.reviewedShell||h.surveyHeight||h.colonnade||h.mappedCanopy||
       h.mappedPost||h.entryId||h.entry||h.interior||h.rooms?.length||h.doors?.length||
       h.reconstruction||h.front?.entrance!=null||(h.detailTier??4)!==4||(h.coverageTier??4)!==4)continue
    const w=r-l,m=(r+l)/2,D=f-back,H=shed?2.55:7.15,rise=shed?1.9:2.58
    const door=shed?r-1.02:l+1.34,half=shed?.56:.96,depth=shed?.24:1.12
    const left=door-half,right=door+half
    function blockedAt(x,z){
      const [u,v]=local([x,z])
      if(Math.abs(u-l-.09)<.12&&v>=f&&v<f+(shed?5.49:4.83))return true
      if(!shed&&v>f&&v<f+2.1&&Math.abs(Math.abs(u-door)-half)<.1)return true
      if(v<back-.14||v>f+.14||u<l-.14||u>r+.14)return false
      if(v<back+.14||u<l+.14||u>r-.14)return true
      if(v<f-depth-.14)return false
      return Math.abs(u-door)<half+.12?Math.abs(u-door)>.49:v>f-.14
    }
    function draw(b,{box,tri,ground,glassSheet}){
      const wall=shed?'#e1d1b5':'#b3a594',trim=shed?'#583c32':'#f6f1e6'
      const roof=shed?'#595961':'#777677'
      const at=(u,y,v)=>[X+c*u+s*v,b.base+y,Z-s*u+c*v]
      const grade=(u,v)=>ground(X+c*u+s*v,Z-s*u+c*v)-b.base
      function block(u,y,v,a,h,d,col){
        if(a>0&&h>0&&d>0)box(...at(u,y+h/2,v),a,h,d,yaw,col)
      }
      const floor=shed?.08:1.03
      block(m,-1.5,(back+f-depth)/2,w,1.5+floor,D-depth,'#898479')
      // Cut the wall and its inner face from the same opening schedule.
      function facade(side,line,start,end,openings){
        function strip(a,b,y,top,d=.18,col=wall){
          const t=(a+b)/2
          if(side)block(line,y,t,d,top-y,b-a,col)
          else block(t,y,line,b-a,top-y,d,col)
        }
        const levels=[...new Set([-1.5,H,...openings.flatMap(([a,b,y,h])=>[y,h])])].sort((a,b)=>a-b)
        for(let i=1;i<levels.length;i++){
          const low=levels[i-1],high=levels[i]
          let cursor=start
          for(const [a,b,y,h] of openings){
            if(low<y||high>h)continue
            strip(cursor,a,low,high)
            cursor=b
          }
          strip(cursor,end,low,high)
        }
        for(const [a,b,y,h,count] of openings){
          if(!count)continue
          const p=t=>side?at(line,y,t):at(t,y,line)
          glassSheet(p(a),p(b),h-y)
          for(let i=0;i<=count;i++){
            const t=a+(b-a)*i/count
            strip(t-.047,t+.047,y,h,.225,trim)
          }
          strip(a,b,(y+h)/2-.026,(y+h)/2+.026,.21,trim)
          strip(a-.13,b+.13,y-.075,y+.025,.34,trim)
          strip(a-.05,b+.05,h-.025,h+.07,.23,trim)
        }
      }
      const entry=[left,right,-1.5,floor+2.14,0]
      const opening=(x,y,span,count)=>[x-span/2,x+span/2,y+.09,y+1.49,count]
      facade(false,f,l,r,shed?[entry]:[entry,opening(m+1.01,1.33,3.42,3),opening(m,4.83,5.64,5)])
      facade(false,back,l,r,shed?[]:[1.33,4.83].map(y=>opening(m,y,3.6,3)))
      for(const x of [l,r])facade(true,x,back,f,shed?[]:
        [.24,.52,.79].flatMap(k=>[1.33,4.83].map(y=>opening(back+k*D,y,1.17,1))))
      if(!shed)block(m,4.01,(back+f)/2,w-.18,.16,D-.18,'#afa596')
      block(m,H-.12,(back+f)/2,w-.18,.12,D-.18,'#d7ccbc')
      for(const [a,b] of [[l,left],[right,r]])block((a+b)/2,-1.5,f-depth/2,b-a,1.5+floor,depth,'#898479')
      for(const x of [left,right]){
        block(x,-1,f-depth/2,.14,floor+3.14,depth,wall)
        const edge=x===left?door-.52:door+.52
        block((x+edge)/2,floor,f-depth,half-.52,2.15,.13,wall)
        block(edge,floor,f-depth,.085,2.18,.2,trim)
      }
      block(door,floor+2.08,f-depth,1.12,.1,.19,trim)
      block(door,floor,f-depth/2,half*2,.055,depth,'#918b80')
      // Closed leaf set behind the walkable reveal.
      block(door,floor+.04,f-depth-.11,1,2.04,.075,shed?'#783631':'#345343')
      block(door+.36,floor+1,f-depth-.055,.08,.08,.09,'#c2a76b')
      const ridge=H+rise
      for(const z of [back,f]){
        tri(at(l,H,z),at(r,H,z),at(m,ridge,z),wall,true)
        block(m,ridge-1.26,z,.47,.54,.24,trim)
        for(let k=0;k<6;k++)block(m,ridge-1.22+k*.075,z,.39,.05,.27,'#534f48')
      }
      for(const x of [l-.46,r+.46]){
        const low=H-.46*rise*2/w
        const A=at(x,low,back-.36),B=at(x,low,f+.49)
        const C=at(m,ridge,f+.49),E=at(m,ridge,back-.36)
        tri(A,B,C,roof,true)
        tri(A,C,E,roof,true)
        block(x,low-.17,f-D/2,.14,.18,D+.85,trim)
        for(const z of [back-.36,f+.49]){
          const a=at(x,low,z),b0=at(m,ridge,z),p=at(m,ridge-.17,z),q=at(x,low-.17,z)
          tri(a,b0,p,trim,true)
          tri(a,p,q,trim,true)
        }
        for(let k=1;k<4;k++)block(x+(m-x)*k/4,low+(ridge-low)*k/4-.32,f+.22,.12,.23,.5,trim)
      }
      if(shed){
        block(m-.48,.06,f,2.4,1.99,.22,'#897962')
        for(let k=0;k<13;k++)block(m-1.58+k*.18,.1,f+.12,.16,1.87,.045,'#a29374')
        block(m-.48,2.05,f+.14,2.58,.1,.22,trim)
      }else{
        block(m,3.5,f+.11,w,.095,.19,'#75695d')
        for(let k=0;k<6;k++){
          const z=f+.17+.33*k,g=grade(door,z)
          block(door,g-.17,z,1.8,.17+(floor-g)*(6-k)/6,.34,'#aaa397')
          for(const x of [left,right])block(x,g-.2,z,.16,.87+(floor-g)*(6-k)/6,.34,wall)
        }
        for(let k=0;k<9;k++){
          const z=f+2.22+.44*k
          block(door,grade(door,z)-.065,z,1.46,.1,.45,'#b8b1a4')
        }
      }
      // Fence follows the left lot edge. Open strip to the right for access.
      const fence=l+.09
      for(let k=0;k<(shed?33:29);k++){
        const z=f+.12+k*.165,g=grade(fence,z)
        block(fence,g-.12,z,.084,1.68+.024*Math.sin(k),.156,
          ['#84644a','#957358','#785942'][k%3])
        if(k%8===0)block(fence,g-.1,z,.15,1.76,.15,'#59432e')
      }
      // A narrow paved apron leads to the Spruce service door.
      if(shed)for(let k=0;k<12;k++){
        const z=f+.25+k*.5
        block(door,grade(door,z)-.08,z,1.38,.135,.495,'#b8afa0')
      }
      function shrub(x,z,h,seed){
        const g=grade(x,z)
        for(let i=0;i<18;i++){
          const a=i*2.4+seed,t=(i+.5)/18,R=h*.61*Math.sqrt(1-t*t)
          const u=x+Math.cos(a)*R,v=z+Math.sin(a)*R,y=g+h*(.27+.7*t)
          const col=['#71873e','#89984d','#546831','#96a457'][(i+seed)%4]
          const tip=at(u,y,v),base=at(x,g+.03,z)
          const side=at(u-.13*Math.sin(a),y-.14,v+.13*Math.cos(a))
          tri(base,tip,side,col,true)
          tri(side,tip,at(x,g+h*.74,z),'#657a3c',true)
          tri(tip,side,at(u+.12*Math.cos(a),y+.06,v+.12*Math.sin(a)),col,true)
        }
      }
      if(shed){
        for(let k=0;k<6;k++)shrub(l+.49,f+.55+k*.63,.64+.15*Math.sin(k),k)
        shrub(r-.18,f+.72,.6,4)
      }else{
        for(let k=0;k<10;k++){
          const x=right+.45+k*.72,z=f+4.37+.12*Math.sin(k*4)
          block(x,grade(x,z)-.12,z,.73,.17,1.05,'#81694e')
          shrub(x,z,.43+.23*Math.sin(k*2)**2,k)
        }
        for(let k=0;k<7;k++)shrub(right+.55+k*.64,f+.84,.78+.29*Math.cos(k),k)
        for(let k=0;k<5;k++)shrub(l+.39,f+.66+k*.73,1.37-.16*k,k)
      }
    }
    replaceDefault(cell,h,{id,height:H+rise,draw,blockedAt})
  }
}
