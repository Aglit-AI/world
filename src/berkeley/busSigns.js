import * as T from 'three';

// Match the mapped boarding point before the pole is moved onto the sidewalk.
// Never treat a stop ID as a line, or combine neighbouring bays at a terminal.
function routes(post,stops){
  if(post.routes?.length)return post.routes;
  let nearest,distance=8;
  for(const s of stops){
    if(s.mode!=='bus'||!s.line)continue;
    const d=Math.hypot(s.x-post.stopX,s.z-post.stopZ);
    if(d<distance){nearest=s;distance=d}
  }
  if(!nearest)return [];
  const lines=new Set();
  for(const s of stops){
    if(s.mode!=='bus'||!s.line)continue;
    if(s.x===nearest.x&&s.z===nearest.z&&s.name===nearest.name)lines.add(s.line);
    else if(Math.hypot(s.x-post.stopX,s.z-post.stopZ)<distance+1)return [];
  }
  return [...lines];
}

// One 512px atlas for twelve nearby signs. Back faces get their own readable UVs.
export function busSigns(scene,blocks,ground){
  let mesh,context,signature='',after=0,near=[],last;
  function reset(){
    if(mesh){
      mesh.removeFromParent();
      mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();
      mesh=context=null;
    }
    near=[];last=null;signature='';after=0;
  }
  function update(x,z,stops,now,generation){
    if(now<after)return near;
    after=now+550;
    if(!last||last.generation!==generation||last.stops!==stops||Math.hypot(last.x-x,last.z-z)>=2){
      near=[];
      for(const block of blocks.values())for(const p of block.busPosts){
        const d=(p.x-x)**2+(p.z-z)**2;
        if(d<65**2)near.push({p,d,lines:routes(p,stops)});
      }
      // Custom flags already display their lines. Retain them in nearby stop queries.
      const signs=near.filter(s=>s.lines.length&&!s.p.hasRouteFlag).sort((a,b)=>a.d-b.d).slice(0,12)
        .sort((a,b)=>a.p.x-b.p.x||a.p.z-b.p.z);
      last={generation,stops,x,z,signs};
    }
    // Terrain can settle after a pole streams in, even for a stationary viewer.
    const {signs}=last;
    if(!signs.length){if(mesh)mesh.visible=false;signature='';return near}
    for(const sign of signs)sign.y=ground(sign.p.x,sign.p.z);
    const key=JSON.stringify(signs.map(({p,lines,y})=>[p.x,p.z,p.ux,p.uz,lines,Math.round(y*100)]));
    if(key===signature)return near;
    if(!mesh){
      const canvas=document.createElement('canvas');
      canvas.width=canvas.height=512;
      context=canvas.getContext('2d');
      if(!context)return near;
      const map=new T.CanvasTexture(canvas);
      map.colorSpace=T.SRGBColorSpace;
      const geometry=new T.BufferGeometry();
      geometry.setAttribute('position',new T.BufferAttribute(new Float32Array(12*12*3),3));
      geometry.setAttribute('uv',new T.BufferAttribute(new Float32Array(12*12*2),2));
      mesh=new T.Mesh(geometry,new T.MeshBasicMaterial({map,toneMapped:false}));
      mesh.frustumCulled=false;
      scene.add(mesh);
    }
    signature=key;
    const {position,uv}=mesh.geometry.attributes;
    const ctx=context;
    let i=0;
    for(const [index,{p,lines,y}] of signs.entries()){
      const {x,z,ux,uz}=p;
      if(!Number.isFinite(y))continue;
      const a=index%4*128,b=Math.floor(index/4)*160;
      ctx.fillStyle='#2358a3';ctx.fillRect(a,b,128,160);
      ctx.fillStyle='#fcf6e3';ctx.fillRect(a+5,b+5,118,150);
      const rows=lines.length>4?[...lines.slice(0,3),'+'+(lines.length-3)]:lines;
      ctx.fillStyle='#12366c';ctx.textAlign='center';ctx.textBaseline='middle';
      ctx.font='bold '+Math.min(104,130/rows.length)+'px sans-serif';
      rows.forEach((line,j)=>ctx.fillText(line,a+64,b+80+(j+.5-rows.length/2)*144/rows.length,106));
      for(const side of [1,-1])for(const corner of [0,1,3,0,3,2]){
        const right=corner&1,up=corner>>1,u=(right-.5)*.6*side,v=.078*side;
        position.setXYZ(i,x-u*uz-ux*v,y+1.12+up*.76,z+u*ux-uz*v);
        uv.setXY(i++,(a+1+right*126)/512,1-(b+1+(1-up)*158)/512);
      }
    }
    position.needsUpdate=uv.needsUpdate=mesh.material.map.needsUpdate=true;
    mesh.geometry.setDrawRange(0,i);mesh.visible=i>0;
    return near;
  }
  return {reset,update};
}
