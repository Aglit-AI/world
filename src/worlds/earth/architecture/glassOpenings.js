// Subtract rectangular openings once, while building the static wall.
// The remaining strips keep the original roof slope and material.
export function strips(left,right,low,high,holes,draw){
  if(!holes.length)return draw(left,right,low,high);
  const edges=[left,right];
  for(const p of holes){
    if(p.r<=left||p.l>=right||p.lo>=high||p.hi<=low)continue;
    if(p.l>left)edges.push(p.l);
    if(p.r<right)edges.push(p.r);
  }
  edges.sort((a,b)=>a-b);
  // Large window banks. Keep the existing edges, thresholds and vertical
  // iteration order. Narrow panes usually touch only one distinct strip.
  let columns;
  if(holes.length>=24&&edges.length>=18){
    const starts=[...new Set(edges)];
    if(starts.length>=10){
      const byX=new Map(starts.map((x,i)=>[x,i]));
      const slots=[];
      let budget=holes.length*5;
      for(const p of holes){
        if(p.r<=left||p.l>=right||p.lo>=high||p.hi<=low)continue;
        const l=byX.get(Math.max(left,p.l)),r=byX.get(Math.min(right,p.r));
        // Fall back for irregular records and very wide overlapping spans.
        if(!(r>l)||(budget-=r-l)<0){budget=-1;break}
        for(let j=l;j<r;j++)(slots[j]??=[]).push(p);
      }
      if(budget>=0)columns={byX,slots};
    }
  }
  const empty=columns&&[];
  for(let i=1;i<edges.length;i++){
    const a=edges[i-1],b=edges[i];
    if(b-a<.0001)continue;
    let y=low;
    const active=columns?(columns.slots[columns.byX.get(a)]||empty):holes;
    for(const p of active){
      if(p.r<=a||p.l>=b||p.hi<=y||p.lo>=high)continue;
      if(p.lo>y+.0001)draw(a,b,y,p.lo);
      y=Math.max(y,p.hi);
      if(y>=high)break;
    }
    if(high>y+.0001)draw(a,b,y,high);
  }
}

// Hand-built halls use solid volumes and applied trim in local coordinates.
// Cut only faces and backing panels supplied by the builder. The collision
// volumes stay intact. Emit glass into the shared district batch.
export function glazedBlocks(site,box,quad,glassSheet){
  const panes=[],walls=[],frames=[];
  function pane(x,y,z,w,h,d){
    const alongX=w>d,span=alongX?w:d;
    const center=alongX?x:z,plane=alongX?z:x,lo=y-h/2,hi=y+h/2;
    const l=center-span/2,r=center+span/2;
    const pt=t=>alongX?site(t,lo,z):site(x,lo,t);
    glassSheet(pt(l),pt(r),h);
    panes.push({alongX,plane,l,r,lo,hi});
  }
  function finish(){
    panes.sort((a,b)=>a.lo-b.lo);
    function cut(alongX,plane,tolerance,l,r,lo,hi,draw){
      const holes=panes.filter(p=>p.alongX===alongX&&Math.abs(p.plane-plane)<=tolerance&&
        p.r>l&&p.l<r&&p.lo<hi&&p.hi>lo);
      strips(l,r,lo,hi,holes,draw);
    }
    for(const [x,y,z,w,h,d,c] of frames){
      const alongX=w>d,mid=alongX?x:z,half=(alongX?w:d)/2;
      cut(alongX,alongX?z:x,.32,mid-half,mid+half,y-h/2,y+h/2,(a,b,lo,hi)=>{
        const t=(a+b)/2;
        box(alongX?t:x,(lo+hi)/2,alongX?z:t,alongX?b-a:w,hi-lo,alongX?d:b-a,c);
      });
    }
    for(const [l,r,a,b,lo,hi,c] of walls){
      quad(site(l,hi,a),site(l,hi,b),site(r,hi,b),site(r,hi,a),c);
      quad(site(l,lo,a),site(r,lo,a),site(r,lo,b),site(l,lo,b),c);
      function face(alongX,plane,left,right,reverse){
        const pt=(t,y)=>alongX?site(t,y,plane):site(plane,y,t);
        cut(alongX,plane,.32,left,right,lo,hi,(u,v,y,top)=>{
          if(reverse)[u,v]=[v,u];
          quad(pt(u,y),pt(v,y),pt(v,top),pt(u,top),c);
        });
      }
      face(true,a,l,r,true);face(true,b,l,r,false);
      face(false,l,a,b,false);face(false,r,a,b,true);
    }
  }
  function opening(l,r,lo,hi,plane){
    panes.push({alongX:true,l,r,lo,hi,plane});
  }
  return {opening,pane,finish,mass:(...args)=>walls.push(args),frame:(...args)=>frames.push(args)};
}

export function wallWithGlass(a,b,bottom,openings,draw){
  const dx=b[0]-a[0],dz=b[2]-a[2],len=Math.hypot(dx,dz);
  if(len<.001)return;
  const holes=[];
  for(const p of openings){
    const u=p.x-a[0],v=p.z-a[2];
    if(Math.abs(u*dz-v*dx)>len*.15||Math.abs(p.nx*dx+p.nz*dz)>len*.025)continue;
    const c=(u*dx+v*dz)/len;
    if(c+p.w/2<=0||c-p.w/2>=len)continue;
    holes.push({l:c-p.w/2,r:c+p.w/2,lo:p.lo,hi:p.hi});
  }
  holes.sort((p,q)=>p.lo-q.lo);
  const top=Math.max(a[1],b[1]);
  const pt=(d,y)=>[a[0]+dx*d/len,Math.min(y,a[1]+(b[1]-a[1])*d/len),a[2]+dz*d/len];
  strips(0,len,bottom,top,holes,(l,r,lo,hi)=>{
    const left=pt(l,hi),right=pt(r,hi);
    if(Math.max(left[1],right[1])>lo)draw(left,right,pt(r,lo),pt(l,lo));
  });
}
