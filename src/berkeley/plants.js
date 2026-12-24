// The caller supplies the species groups observed near this tile. Only
// mapped habitat and those groups affect the mix. No per-frame objects.
export function plant(x,z,n,size,habitat,flora,{ground,box,tri,quad,put,trunk}){
  const y=ground(x,z)-.085;
  if(y<=-96)return;
  const has=k=>flora?.has(k),yaw=n*19.42;
  const roll=(n*29.79)%1,accent=(n*91.21)%1;
  const grove=habitat==='wood'||habitat==='forest',low=habitat==='scrub',garden=habitat==='garden'||habitat==='orchard';
  const point=(a,r,h,w=0)=>[x+size*(Math.cos(a)*r-Math.sin(a)*w),y+h*size,z+size*(Math.sin(a)*r+Math.cos(a)*w)];
  function stem(u,v,h,width,tint){
    box(x+u*size,y+h*size/2,z+v*size,width*size,h*size,width*size,yaw,tint);
  }
  function shrub(scale){
    const bloom=(garden||has('shrub'))&&accent>.53;
    put(bloom?'bush_flowers':'bush',x,y,z,yaw,scale,scale*(low?.72:1),scale,accent>.5?'#86b74e':'#5a9d56');
  }
  // Drooping blades use two tones along a folded central vein.
  function crown(h,r,w,count){
    for(let i=0;i<count;i++){
      const a=yaw+i*2.4,reach=r*(.72+.28*Math.cos(i*1.7)),lift=r*(.32+i/count*.53);
      const base=point(a,0,h),mid=point(a,reach*.45,h+lift*.73),tip=point(a,reach,h+lift-r*.65);
      for(const side of [-1,1]){
        const hull=point(a,reach*.49,h+lift*.65,w*side);
        const tint=side>0?(i%2?'#83bc48':'#abd65a'):(i%2?'#3c9461':'#579f42');
        tri(base,mid,hull,tint);
        tri(mid,tip,hull,tint);
      }
    }
  }
  if(has('desert')&&(low||roll<.24)){
    crown(.12,1.06,.17,10);
    if(accent>.6){stem(0,0,1.7,.053,'#b18e50');stem(0,0,1.84,.025,'#fcac51')}
    return;
  }
  if(has('fern')&&roll<(low?.52:grove?.32:.12)){
    for(let i=0;i<6;i++){
      const a=yaw+i*2.4,h=.56+.24*Math.sin(i),u=point(a,0,0),v=point(a,.91,h);
      tri(u,point(a,.44,h*.44,.045),v,'#80b847');
      for(let j=0;j<4;j++){
        const d=.18+j*.18;
        for(const s of [-1,1])tri(point(a,d,h*d),point(a,d+.17,h*(d+.17)),point(a,d+.24,h*(d+.28),s*(.24-.18*d)),s>0?'#6ab44b':'#349454');
      }
    }
    return;
  }
  if(low||roll<(has('shrub')?.22:.09)){shrub(size*(low?1.3:.95));return}
  if(has('banana')&&accent<(garden?.64:.29)){
    trunk?.(x,y,z,.22*size,2.65*size,'Banana plant');
    stem(0,0,2.65,.29,'#7b9b42');stem(.1,.08,2.47,.17,'#b0bd5c');
    crown(2.5,2.5,.47,8);
    if(roll>.56)for(let i=0;i<4;i++){
      const a=yaw+i*.43;
      box(...point(a,.23,2.32-i*.055),.12*size,.32*size,.13*size,a,'#d6ce55');
    }
    shrub(size*.72);return;
  }
  if((has('palm')||has('fanPalm')||has('featherPalm'))&&roll>(grove?.76:.50)){
    const fan=has('fanPalm')?(!has('featherPalm')||n<.5):!has('featherPalm')&&accent>.63;
    const h=4.8+accent*3+(fan?1.6:0);
    trunk?.(x,y,z,.21*size,h*size,fan?'Fan palm':'Feather palm');
    // Flared roots, taper and a collar of old leaf bases. Keep the trunk
    // centered over its climb cylinder even where the crown leans outward.
    let ring;
    for(const [level,radius,tint] of [[0,.36],[.42,.22,'#856044'],[h*.46,.19,'#b38861'],[h*.48,.2,'#8c6345'],
      [h-.68,.16,'#c29a72'],[h-.31,.36,'#845333'],[h,.21,'#a88b40']]){
      const next=Array.from({length:7},(_,i)=>point(yaw+i*2*Math.PI/7,radius,level));
      if(ring)for(let i=0;i<7;i++){
        const j=(i+1)%7;
        quad(ring[i],next[i],next[j],ring[j],tint);
      }
      ring=next;
    }
    const base=point(yaw,0,h-.14);
    for(let i=0;i<7;i++)tri(ring[i],point(yaw,0,h+.12),ring[(i+1)%7],"#768337");
    // Old fronds drape below the crown, young ones stand almost upright.
    for(let i=0;i<12;i++){
      const a=yaw+i*2.4,t=i/11,reach=(fan?2.55:3.48)*(1-.6*t*t+.09*Math.sin(i*4+yaw));
      const lift=3.45*t-1.18;
      const dark=i<3?'#467144':i<8?'#298361':'#55953b';
      const light=i<3?'#84a748':i<8?'#78b946':'#b0d956';
      if(fan){
        const hub=point(a,reach*.51,h+lift*.54+.43);
        tri(base,point(a,.26,h-.08,.11),hub,'#a9b555');
        // Pleated fans with alternating ridge and valley tips.
        let prev;
        for(let k=-4;k<=4;k++){
          const f=k/4;
          const tip=point(a,reach*(1-.24*f*f),h+lift+.28-.46*f*f+(k%2?.19:0),f*.94);
          if(prev)tri(hub,prev,tip,k%2?dark:light);
          prev=tip;
        }
      }else{
        // Sweep paired, tapered leaflets down a continuous arched spine.
        let root=base;
        for(let k=1;k<=6;k++){
          const u=k/6,arch=h-.14+lift*u+3.6*u*(1-u);
          const end=point(a,reach*u,arch),width=.18+.47*Math.sin(Math.PI*(u-.065));
          for(const side of [-1,1]){
            const tip=point(a,reach*u+.21,arch-.42*width,side*width);
            tri(root,end,tip,side===1?light:dark);
          }
          root=end;
        }
      }
    }
    return;
  }
  if(has('bamboo')&&roll<.53){
    // Treat the tightly packed canes as one grip to avoid conflicting pushes.
    trunk?.(x,y,z,.43*size,5.05*size,'Bamboo');
    for(let i=0;i<3;i++){
      const a=yaw+2.1*i,h=3.65+1.4*i;
      const u=Math.cos(a)*.38,v=Math.sin(a)*.38;
      stem(u,v,h,.12,i===1?'#5c9c54':'#8db852');
      for(let j=1;j<=5;j++){
        const t=h*j/5,b=a+j*2.4;
        box(x+u*size,y+t*size,z+v*size,.15*size,.055*size,.15*size,yaw,'#bed582');
        if(j>=3)for(let k=-1;k<=1;k++)tri(point(a,.38,t),point(b,.85,t+.38,k*.27),point(b,1.42,t+.15,k*.74),k?'#449454':'#8dc956');
      }
    }
    return;
  }
  if(has('conifer')&&roll>(grove?.25:.61)){
    const key=accent<.33?'pine_a':accent<.68?'pine_b':'pine_c';
    const width=size*(.78+.3*n);
    put(key,x,y,z,yaw,width,size*(1+.26*accent),width,accent<.5?'#43846c':'#6eaa74');
    return;
  }
  const scale=size*(garden?.71:grove?1.16:1);
  const tint=garden&&accent<.13?'#f6b4bc':accent<.36?'#64af62':accent<.7?'#87bf49':'#a5ca59';
  const mature=grove&&roll>.81;
  const tree=mature?(n<.5?'tree_twisted_a':'tree_twisted_b'):n>.65?'tree_round_b':n<.33?'tree_round_c':'tree_round_a';
  const width=scale*(habitat==='street'?.76:.89+.21*accent);
  put(tree,x,y,z,yaw,width,scale,width*(.86+.21*roll),tint);
  if(roll>.68)shrub(size*.83);
}
