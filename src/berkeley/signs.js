import * as T from 'three';

// One small sheet per block. Preserve names in their mapped script.
export function shopSigns(parent,houses,ground){
  if(houses.length>32){
    for(let i=0;i<houses.length;i+=32)shopSigns(parent,houses.slice(i,i+32),ground);
    return;
  }
  const signs=houses.filter(b=>b.name&&b.front&&(b.theme||['hotel','bank','clinic'].includes(b.kind))).slice(0,32);
  if(!signs.length)return;
  const c=document.createElement('canvas');
  c.width=512;c.height=64*2**Math.ceil(Math.log2(signs.length));
  const ctx=c.getContext('2d'),v=[],uv=[];
  ctx.font='bold 39px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  signs.forEach((b,i)=>{
    const {a,c:z,nx,nz,l}=b.front,y=ground(a,z);
    const w=Math.min(l-.8,5.6)*.5,h=b.plate?2.88:Math.min(3.45,b.eave-y-.56);
    if(h<2.45)return;
    ctx.fillStyle=b.theme?.tint||'#31273c';
    ctx.fillRect(0,i*64,512,64);ctx.strokeStyle='#dfac66';ctx.lineWidth=3;ctx.strokeRect(5,i*64+5,502,54);
    ctx.fillStyle='#fff1bd';ctx.fillText(b.name,256,i*64+32,475);
    const p=(u,t)=>[a+nz*u+nx*.9,y+h+t,z-nx*u+nz*.9];
    const a0=p(-w,-.16),a1=p(w,-.16),a2=p(w,.48),a3=p(-w,.48);
    v.push(...a0,...a1,...a2,...a0,...a2,...a3);
    const t=1-(64*i+1)/c.height,d=t-62/c.height;
    uv.push(0,d,1,d,1,t,0,d,1,t,0,t);
  });
  if(!v.length)return;
  const geo=new T.BufferGeometry(),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const material=new T.MeshBasicMaterial({map});
  geo.addEventListener('dispose',()=>{material.dispose();map.dispose()});
  parent.add(new T.Mesh(geo,material));
}
