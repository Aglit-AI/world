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
  c.width=512;c.height=64*signs.length;
  const ctx=c.getContext('2d'),v=[],uv=[];
  if(!ctx){c.width=c.height=0;return}
  ctx.font='bold 39px system-ui, sans-serif';ctx.textAlign='center';ctx.textBaseline='middle';
  signs.forEach((b,i)=>{
    const {a,c:z,nx,nz,l}=b.front,y=ground(a,z);
    if(b.engraved){
      // Carved stone lettering shares the existing block atlas and draw call.
      const half=l/2,high=b.letterHeight/2,out=b.projection;
      const p=(u,t)=>[a+nz*u+nx*out,b.plaque+t,z-nx*u+nz*out];
      const left=p(-half,-high),right=p(half,-high),top=p(half,high),corner=p(-half,high);
      v.push(...left,...right,...top,...left,...top,...corner);
      const t=1-(64*i+1)/c.height,d=t-62/c.height;
      uv.push(0,d,1,d,1,t,0,d,1,t,0,t);
      ctx.fillStyle=b.theme.tint;ctx.fillRect(0,i*64,512,64);
      if(b.paint){
        ctx.save();
        ctx.translate(0,i*64);
        b.paint(ctx);
        ctx.restore();
        return;
      }
      ctx.font='38px Georgia, serif';
      ctx.fillStyle='#fff6de';ctx.fillText(b.name,257,i*64+35,482);
      ctx.fillStyle=b.light?'#fff2cf':'#66513e';ctx.fillText(b.name,256,i*64+33,482);
      return;
    }
    const w=Math.min(l-.8,b.plaque!=null?12:5.6)*.5,h=b.plaque!=null?b.plaque-y:b.plate?2.88:Math.min(3.45,b.eave-y-.56);
    if(h<2.45)return;
    const type=b.theme?.type,serif=['coffee','books','tea','bakery','florist'].includes(type);
    ctx.font=serif?'bold 40px Georgia, serif':'600 38px system-ui, sans-serif';
    ctx.fillStyle=b.theme?.tint||'#31273c';
    ctx.fillRect(0,i*64,512,64);ctx.strokeStyle='#dfac66';ctx.lineWidth=3;ctx.strokeRect(5,i*64+5,502,54);
    const shade=ctx.createLinearGradient(0,i*64,0,i*64+64);
    shade.addColorStop(0,'rgba(255,220,136,.17)');shade.addColorStop(.54,'rgba(0,0,0,0)');
    shade.addColorStop(1,'rgba(30,17,33,.32)');ctx.fillStyle=shade;ctx.fillRect(0,i*64,512,64);
    for(const x of [18,494]){
      ctx.beginPath();ctx.arc(x,i*64+32,3.6,0,Math.PI*2);ctx.fillStyle='#efd599';ctx.fill();
    }
    ctx.fillStyle='#482733';ctx.fillText(b.name,256,i*64+34,449);
    ctx.fillStyle=b.plaque!=null?'#be8329':'#fff1bd';ctx.fillText(b.name,256,i*64+32,449);
    const p=(u,t)=>[a+nz*u+nx*.9,y+h+t*(b.plaque!=null?2.4:1),z-nx*u+nz*.9];
    const a0=p(-w,-.16),a1=p(w,-.16),a2=p(w,.48),a3=p(-w,.48);
    v.push(...a0,...a1,...a2,...a0,...a2,...a3);
    const t=1-(64*i+1)/c.height,d=t-62/c.height;
    uv.push(0,d,1,d,1,t,0,d,1,t,0,t);
  });
  if(!v.length){c.width=c.height=0;return}
  const geo=new T.BufferGeometry(),map=new T.CanvasTexture(c);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
  const material=new T.MeshBasicMaterial({map});
  // This sheet belongs only to this block. Temporary GPU cooling must
  // never erase its backing, but a retired block can release it at once.
  geo.userData.blockOwned=true;
  geo.addEventListener('dispose',()=>{material.dispose();map.dispose();c.width=c.height=0});
  parent.add(new T.Mesh(geo,material));
}
