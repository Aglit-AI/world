import {shortValue,shortDistance} from '../../distance.js';

// North-up chart. Rasterize the same depth surface used for swimming once per visit.
// The only animated part of the chart is the diver's position and heading.
export function chart(world,depth){
  const size=256;
  const base=document.createElement('canvas');
  base.width=base.height=size;
  const ink=base.getContext('2d'),pixels=ink.createImageData(size,size);
  const min=Math.max(0,Math.min(...depth)),max=Math.max(...depth),span=Math.max(1,max-min);
  const interval=span>800?100:span>100?50:5;
  const row=new Int16Array(size);
  for(let j=0;j<size;j++){
    let left=-1;
    for(let i=0;i<size;i++){
      const d=world.sounding(8*i/size-4,8*j/size-4),band=Math.floor(d/interval);
      const line=(i>0&&band!==left)||(j>0&&band!==row[i]);
      left=row[i]=band;
      const f=(d-min)/span,k=4*(j*size+i),glint=line?44:0;
      pixels.data[k]=6+85*(1-f)**4+glint;
      pixels.data[k+1]=35+181*(1-f)**1.5+glint;
      pixels.data[k+2]=78+128*(1-f)+glint;
      if(d<world.minDepth){pixels.data[k]=168;pixels.data[k+1]=158;pixels.data[k+2]=123}
      pixels.data[k+3]=255;
    }
  }
  ink.putImageData(pixels,0,0);
  const trail=[];
  return (ctx,S,depth,floor,yaw)=>{
    const [x,z]=world.point;
    ctx.save();
    ctx.translate(S/2,S/2);ctx.rotate(yaw+Math.PI);
    const scale=S*.21;
    ctx.drawImage(base,-scale*(4+x),-scale*(4+z),8*scale,8*scale);
    // Bounded breadcrumb trail on the existing map. Keep the last kilometre
    // visible without polling, new controls or persistent player tracking.
    const last=trail.at(-1);
    if(!last||Math.hypot(x-last[0],z-last[1])>.022){
      trail.push([x,z]);
      if(trail.length>112)trail.shift();
    }
    ctx.beginPath();
    for(const [u,v] of trail)ctx.lineTo((u-x)*scale,(v-z)*scale);
    ctx.strokeStyle='#112c41';ctx.lineWidth=3;ctx.stroke();
    ctx.strokeStyle='#ffdf95';ctx.lineWidth=1.5;ctx.stroke();
    ctx.restore();
    ctx.save();ctx.font='bold 12px system-ui';ctx.textAlign='center';
    ctx.fillStyle='#062532de';ctx.fillRect(S*.18,S*.65,S*.64,19);
    ctx.fillStyle='white';ctx.fillText(shortValue(depth)+' / ~'+shortDistance(floor),S*.5,S*.65+14,S*.62);
    ctx.restore();
  };
}
