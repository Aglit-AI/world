import * as T from 'three';

// Generic pictograms inferred from the trade, never logos or new names.
const cup='M13 24H42V34Q42 47 28 47T13 34ZM42 25C57 22 57 39 42 37M12 51H48M23 17L21 11M33 17L31 11';
const symbols={
  coffee:cup,tea:cup,
  icecream:'M20 32L32 53L44 32M18 31C9 21 21 16 24 19C21 8 41 8 40 19C52 16 54 31 45 31Z',
  grill:'M13 40H51L46 49H18ZM18 34Q11 29 18 23T18 12M32 34Q25 29 32 23T32 12M46 34Q39 29 46 23T46 12',
  fashion:'M25 14Q32 25 39 14L52 21L47 32L42 29V50H22V29L17 32L12 21Z',
  salon:'M25 44A7 7 0 1 1 11 44A7 7 0 1 1 25 44M53 44A7 7 0 1 1 39 44A7 7 0 1 1 53 44M23 39L49 13M41 39L15 13',
  jewelry:'M11 25L21 15H43L53 25L32 50ZM11 25H53M32 50L24 25L32 15L40 25Z',
  devices:'M21 12H43V52H21ZM29 45H35',
  books:'M32 21Q22 14 12 17V44Q22 41 32 48Q42 41 52 44V17Q42 14 32 21V48',
  bakery:'M14 33Q8 17 32 17T50 33V47H14ZM22 19L25 27M32 17L35 25',
  restaurant:'M19 13V50M12 13V25Q19 34 26 25V13M46 50V13Q35 17 35 33H46',
  goods:'M13 25H51L47 50H17ZM22 28Q22 6 32 12Q42 12 42 28',
  noodles:'M11 31H53Q48 50 32 50T11 31M23 30L41 11M33 30L52 15'
};
function fascia(ctx,b,i,icon){
  const {lettering,tint,frame}=b.theme;
  const light=lettering==='light',framed=lettering==='framed';
  const ink=light?frame:'#fff6df';
  ctx.save();
  ctx.translate(0,64*i);
  ctx.fillStyle=light?'#f7edd9':tint;
  ctx.fillRect(0,0,512,64);
  ctx.strokeStyle=ctx.fillStyle=ink;
  if(framed){ctx.lineWidth=2;ctx.strokeRect(5,5,502,54)}
  if(lettering==='band')ctx.fillRect(0,55,512,4);
  if(icon){
    ctx.lineJoin=ctx.lineCap='round';ctx.lineWidth=3.2;
    ctx.stroke(new Path2D(icon));
  }
  ctx.font=framed?'bold 39px Georgia, serif':light?'36px Georgia, serif':'700 38px system-ui, sans-serif';
  if(b.name)ctx.fillText(b.name,icon?283:256,32,icon?415:476);
  ctx.restore();
}

// One small sheet per block. Preserve names in their mapped script.
export function shopSigns(parent,houses,ground){
  if(houses.length>32){
    for(let i=0;i<houses.length;i+=32)shopSigns(parent,houses.slice(i,i+32),ground);
    return;
  }
  const signs=houses.filter(b=>(b.name||b.theme?.estimated&&b.style&&symbols[b.theme.stock]&&b.theme.stock!=='goods')&&b.front&&(b.theme||['hotel','bank','clinic'].includes(b.kind))).slice(0,32);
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
    const fitted=b.theme?.estimated&&b.plaque==null&&!b.plate&&!b.paint;
    const icon=fitted&&symbols[b.theme.service==='grill'?'grill':b.theme.stock];
    const span=fitted?b.name?Math.min(6,2.8+Array.from(b.name).length*.24):.62:5.6;
    const w=Math.min(l-.8,b.plaque!=null?12:span)*.5,h=b.plaque!=null?b.plaque-y:b.plate?2.88:Math.min(3.45,b.eave-y-.56);
    if(h<2.45||w<=0)return;
    if(fitted)fascia(ctx,b,i,icon);
    else{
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
    }
    const p=(u,t)=>[a+nz*u+nx*.9,y+h+t*(b.plaque!=null?2.4:1),z-nx*u+nz*.9];
    const a0=p(-w,-.16),a1=p(w,-.16),a2=p(w,.48),a3=p(-w,.48);
    v.push(...a0,...a1,...a2,...a0,...a2,...a3);
    const t=1-(64*i+1)/c.height,d=t-62/c.height;
    const right=b.name?1:.125;
    uv.push(0,d,right,d,right,t,0,d,right,t,0,t);
    // A compact double-sided projecting sign shares the atlas. Keep
    // it off tight sidewalks, covered bays and low or sloping returns.
    if(icon&&b.name&&b.theme.cover==='fascia'&&b.front.space>2.2&&l>4&&h>2.94){
      const u=Math.min(l/2-.28,3.52);
      const edge=(r,k)=>[a+nz*u+nx*r,y+h+k,z-nx*u+nz*r];
      const [x,,z0]=edge(1.48,0);
      if(y+h-.14-ground(x,z0)<2.55)return;
      for(const [lo,hi] of [[.88,1.48],[1.48,.88]]){
        const a=edge(lo,-.14),b=edge(hi,-.14),c=edge(hi,.46),e=edge(lo,.46);
        v.push(...a,...b,...c,...a,...c,...e);
        uv.push(0,d,.125,d,.125,t,0,d,.125,t,0,t);
      }
    }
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
