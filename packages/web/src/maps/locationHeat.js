// Two views of the same coarse evidence. Only the overview has species counts.
// A species map visualizes density of mapped areas, never population or exact GPS.
import {t} from '../i18n.js';

const ramp=[[28,105,199],[11,177,177],[247,134,59],[209,34,75]];
export function heatKey(node,overview=false){
  const bar=document.createElement('i');
  bar.style.background='linear-gradient(90deg,'+ramp.map(c=>'rgb('+c.join(',')+')').join(',')+')';
  node.classList.add('heat-key');
  node.replaceChildren(overview?t('heat.fewer','Fewer species'):t('heat.sparse','Sparse'),bar,
    overview?t('heat.more','More species'):t('heat.dense','Dense'));
  node.title=overview?t('heat.richness','Recorded species by area'):t('heat.density','Density of mapped areas');
  node.setAttribute('aria-label',node.title);
}

// Rasterize smooth kernels once in a bounded buffer. Overlap adds coverage,
// not a second spawn candidate. Hit-testing always uses the original data.
function surface(canvas,w,h,fill,wrap=false){
  canvas.width=w;canvas.height=h;
  const field=new Float32Array(w*h);
  let peak=0;
  function mark(x,y,rx,ry,weight=1){
    const left=Math.max(0,Math.ceil(x-rx)),right=Math.min(w-1,Math.floor(x+rx));
    const top=Math.max(0,Math.ceil(y-ry)),end=Math.min(h-1,Math.floor(y+ry));
    if(left>right||top>end)return;
    const ix=1/(rx*rx),iy=1/(ry*ry);
    for(let j=top;j<=end;j++){
      const v=1-(j-y)**2*iy;
      for(let i=left;i<=right;i++){
        const a=v-(i-x)**2*ix;
        if(a>0)peak=Math.max(peak,field[j*w+i]+=weight*a*a);
      }
    }
  }
  fill((x,y,rx,ry,n)=>{
    mark(x,y,rx,ry,n);
    if(wrap&&x<rx)mark(x+w,y,rx,ry,n);
    if(wrap&&x+rx>w)mark(x-w,y,rx,ry,n);
  });
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(w,h);
  const scale=3/Math.log1p(Math.max(1,peak));
  for(let i=0;i<field.length;i++){
    if(!field[i])continue;
    const level=Math.min(3,scale*Math.log1p(field[i])),a=Math.min(2,Math.floor(level));
    const f=level-a,p=4*i;
    for(let c=0;c<3;c++)pixels.data[p+c]=ramp[a][c]*(1-f)+ramp[a+1][c]*f;
    pixels.data[p+3]=Math.min(226,Math.sqrt(field[i])*315);
  }
  ctx.putImageData(pixels,0,0);
}
export function worldHeat(counts,columns,spots,overview,zoom){
  const image=document.createElement('canvas'),unit=4;
  const radius=zoom>4?3.5:7;
  surface(image,360*unit,180*unit,mark=>{
    if(counts){
      const step=unit*360/columns;
      counts.forEach((n,i)=>{
        if(n)mark((i%columns+.5)*step,(columns/2-.5-Math.floor(i/columns))*step,
          Math.max(radius,step),Math.max(radius,step),Math.log1p(n));
      });
    }
    for(const p of spots){
      const r=p.circle?Math.max(radius,unit*(p.radius||p.place?.radius||0)/111.2):Math.max(radius,unit*(p.step||1));
      mark((p.lon+180)*unit,(90-p.lat)*unit,r,r,overview?Math.log1p(p.count):1);
    }
  },true);
  return image;
}

const northing=lat=>(1-Math.asinh(Math.tan(lat*Math.PI/180))/Math.PI)/2;
export function localHeat(layer,places){
  const canvas=document.createElement('canvas');
  canvas.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:.8';
  layer.append(canvas);
  const points=places.map(p=>{
    const span=p.birdCell!=null?180/256:p.bits?.5:p.radius/111.2;
    const rx=p.bits||p.birdCell!=null?span:span/Math.cos(p.lat*Math.PI/180);
    return [(p.lon+180)/360,northing(p.lat),rx/360,(northing(p.lat-span)-northing(p.lat+span))/2];
  });
  let previous;
  return (width,ox,oy,w,h)=>{
    const key=[width,ox,oy,w,h].join('/');
    if(key===previous)return;
    previous=key;
    const scale=Math.min(.5,640/Math.max(w,h)),cx=(ox+w/2)/width;
    surface(canvas,Math.ceil(w*scale),Math.ceil(h*scale),mark=>{
      for(const [u,v,rx,ry] of points){
        const x=(u+Math.round(cx-u))*width-ox,y=v*width-oy;
        mark(x*scale,y*scale,Math.max(8,width*rx)*scale,Math.max(8,width*ry)*scale);
      }
    });
  };
}
