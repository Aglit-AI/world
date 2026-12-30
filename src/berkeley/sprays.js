// The source kit supplies trunks and UV cards. Change only the leaf silhouette.
// One raster per used spray and leaf phase. No species is attached to a collider.
import {seasonMonth} from './calendar.js';
const maps=new Map();
function sprayTexture(T,shape,bare){
  const key=shape+bare;
  if(maps.has(key))return maps.get(key);
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=192;
  const c=canvas.getContext('2d');
  function twig(x,y,a,l,w){
    c.strokeStyle=bare?'#765445':'#8e9166';c.lineWidth=w;
    c.beginPath();c.moveTo(x,y);c.lineTo(x+l*Math.sin(a),y-l*Math.cos(a));c.stroke();
  }
  function blade(x,y,a,l,w){
    c.save();c.translate(x,y);c.rotate(a);c.scale(w,l);
    c.beginPath();c.moveTo(0,0);
    const lobes=shape==='maple'?5:shape==='oak'?7:shape==='tooth'?19:0;
    if(lobes){
      for(let i=0;i<=40;i++){
        const t=Math.PI*i/20,f=1-(1-Math.cos(lobes*t))*(lobes===19?.045:.16);
        c.lineTo(Math.sin(t)*f,-.5-.5*Math.cos(t)*f);
      }
    }else{
      c.bezierCurveTo(-1.44,shape==='heart'?.28:-.22,-1.14,-.66,0,-1);
      c.bezierCurveTo(1.07,-.67,1.4,shape==='heart'?.28:-.19,0,0);
    }
    c.closePath();c.fillStyle='#f2f3eb';c.fill();c.restore();
  }
  for(const a of [-1.01,-.52,0,.52,1.01]){
    const x=96,y=169-36*Math.abs(a),l=136-55*Math.abs(a);
    twig(96,192,0,192-y,3);twig(x,y,a,l,2.6);
    const n=shape==='scale'?18:shape==='pinnate'?9:shape==='small'?7:4;
    for(let j=1;j<=n;j++)for(const side of [-1,1]){
      const t=j/(n+1),px=x+Math.sin(a)*l*t,py=y-Math.cos(a)*l*t;
      const b=a+side*(1.13-.65*t);
      twig(px,py,b,bare?20:8,1.6);
      if(bare)continue;
      if(shape==='palmate'){
        for(let k=-2;k<=2;k++)blade(px,py,b+k*.52,28-Math.abs(k)*3,5);
      }else{
        const len=shape==='blade'?46:n===4?34:n>10?17:22;
        blade(px,py,b,len,len*(shape==='blade'||shape==='scale'?.13:shape==='ash'||shape==='pinnate'?.22:.39));
      }
    }
  }
  const tex=new T.CanvasTexture(canvas);
  tex.flipY=false;tex.colorSpace=T.SRGBColorSpace;tex.wrapS=tex.wrapT=T.RepeatWrapping;
  maps.set(key,tex);return tex;
}
export function leafParts(parts,name,look,T,foliageMat){
  const code=name+'@'+look.spray+(look.evergreen?'E':'D');
  if(parts.has(code))return code;
  const pieces=parts.get(name).map(p=>({...p}));
  pieces[0].refresh=()=>{
    const bare=!look.evergreen&&(seasonMonth>=12||seasonMonth<=3);
    if(pieces.bare===bare)return;
    pieces.bare=bare;
    const map=sprayTexture(T,look.spray,bare);
    for(const p of pieces)if(p.leaves)
      p.material=foliageMat({map,canopyTint:name.startsWith('tree_'),detail:0,tip:'foliageTip'});
  };
  pieces[0].refresh();parts.set(code,pieces);return code;
}
