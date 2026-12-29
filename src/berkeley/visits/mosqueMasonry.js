// Metric relief on the existing oriented shell. Exterior rings run clockwise
// in east/south coordinates, courtyard rings in the opposite direction.
export function facade({x,z,u,v,l,base,box,tri}){
  const c=(u-x)/l,s=(v-z)/l,yaw=-Math.atan2(s,c)
  const point=(a,h,out)=>[x+c*a+s*out,base+h,z+s*a-c*out]
  function band(a,h,w,d,color,out=.09,depth=.12){
    box(...point(a,h,out),w,d,depth,yaw,color)
  }
  function arch(a,h,r,rise,color,out){
    band(a,h+rise/2,2*r,rise,color,out,.055)
    const center=point(a,h+rise,out+.028)
    let prev=point(a+r,h+rise,out+.028)
    for(let j=1;j<=12;j++){
      const t=j*Math.PI/12
      const next=point(a+r*Math.cos(t),h+rise+r*(Math.sin(t)**1.35),out+.028)
      tri(center,next,prev,color)
      prev=next
    }
  }
  function diamond(a,h,w,d,color,out){
    tri(point(a-w,h,out),point(a,h+d,out),point(a+w,h,out),color)
    tri(point(a-w,h,out),point(a+w,h,out),point(a,h-d,out),color)
  }
  return {band,arch,diamond}
}

// Turn a section around a vertical axis. Heights are relative to the
// bearing surface. Each row owns the finish up to the following course.
export function turn(tri,x,y,z,rows,n=16,phase=0){
  const ring=(r,h)=>Array.from({length:n},(_,i)=>{
    const a=phase+2*Math.PI*i/n
    return [x+r*Math.cos(a),y+h,z+r*Math.sin(a)]
  })
  let last
  for(let j=0;j<rows.length;j++){
    const [h,r]=rows[j],next=ring(r,h)
    if(last)for(let i=0;i<n;i++){
      const k=(i+1)%n,color=rows[j-1][2]
      tri(last[i],next[i],last[k],color)
      if(r)tri(last[k],next[i],next[k],color)
    }
    last=next
  }
}

export function available(h){
  return !(h.authored||h.campusArt||h.protected||h.model||h.profile||h.residence||h.edited||h.reviewedShell)
}

export function finish(h,colour,tile,wall,roof){
  Object.assign(h,{authored:true,protected:true,unknown:false,pitched:false,shape:'flat',
    colour,tile,glass:null,fittings:null,campusArt:{wall,roof}})
}
