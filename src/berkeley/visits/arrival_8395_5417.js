// Binnenwegplein, Rotterdam. OSM contributors via OpenFreeMap
// 20261227_080001_pt 14/8395/5417. T3 inferred stone bond and joints.
// Keep the mapped void at Rickey's work and the existing walking surface.
import {preserved} from '../handmade.js'

function paved(paths,x,z){
  let odd=false
  for(const ring of paths){
    let [a,b]=ring.at(-1)
    for(const [c,d] of ring){
      if((b>z)!==(d>z)&&x<a+(z-b)*(c-a)/(d-b))odd=!odd
      a=c;b=d
    }
  }
  return odd
}

// Intersect the segment's parameter intervals in both axes.
function crosses([x,z,u,v],a,b,c,d){
  if(Math.max(x,u)<a||Math.min(x,u)>c||Math.max(z,v)<b||Math.min(z,v)>d)return false
  if(x===u||z===v)return true
  const p=(a-x)/(u-x),q=(c-x)/(u-x),r=(b-z)/(v-z),s=(d-z)/(v-z)
  return Math.max(0,Math.min(p,q),Math.min(r,s))<=Math.min(1,Math.max(p,q),Math.max(r,s))
}

function draw({flags},ground,{quad}){
  const grade=ground.pavingBase??ground
  function point(x,z){return [x,grade(x,z)+.028,z]}
  for(const [a,b,c,d,tint] of flags)
    quad(point(a,b),point(a,d),point(c,d),point(c,b),tint)
}

export function apply(data,frame,key,i,j){
  if(i!==8395||j!==5417)return
  const [x,z]=frame.position(51.918309,4.47758)
  const type='binnenwegpleinStone'
  for(const cell of data.cells.values()){
    if(cell.sites.some(s=>s.type===type))continue
    for(const site of cell.sites){
      const {plaza,x0,z0,x1,z1}=site
      if(site.kind!=='plaza'||!plaza?.atGrade||plaza.surface==='unpaved'||
        site.authored||plaza.authored||preserved(site)||preserved(plaza)||
        x1<x-14.4||x0>x+14.4||z1<z-9||z0>z+9||!paved(plaza.paths,x,z))continue
      const flags=[]
      // Offset stretchers with narrow pairs of transverse header courses.
      // Reject stones touching a ring, including holes smaller than a slab.
      const edges=[]
      for(const ring of plaza.paths){
        let [a,b]=ring.at(-1)
        for(const [c,d] of ring){
          const l=Math.min(a,c),r=Math.max(a,c),t=Math.min(b,d),u=Math.max(b,d)
          if(l<x+15&&r>x-15&&t<z+10&&u>z-10)edges.push([a,b,c,d])
          a=c;b=d
        }
      }
      for(let row=-15;row<15;row++){
        const b=z+row*.6+.01,d=b+.58
        if(b>=z1||d<=z0)continue
        for(let col=-12;col<12;col++){
          const header=col===-5||col===4
          const start=x+col*1.2
          const split=header ? .6 : row%2 ? .36 : .84
          for(const [left,right] of [[0,split],[split,1.2]]){
            const a=start+left+.01,c=start+right-.01
            if(a>=x1||c<=x0||edges.some(edge=>crosses(edge,a,b,c,d))||
              !paved(plaza.paths,a,b))continue
            const tint=header?(left?'#777572':'#98958e'):
              (col+row+(left?1:0))%3?'#bcb6ac':'#afa99f'
            flags.push([Math.max(x0,a),Math.max(z0,b),Math.min(x1,c),Math.min(z1,d),tint])
          }
        }
      }
      if(flags.length){
        const [a,b]=flags[Math.floor(flags.length/2)]
        cell.sites.push({kind:'monument',type,x:a,z:b,coverageTier:3,flags,draw})
        break
      }
    }
  }
}
