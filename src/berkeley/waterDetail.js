import * as T from 'three';

// One repeating 64 KiB swatch shared by streams and large bodies of water.
// Bake the warped currents, crossed waves, light ribbons and bed stones once.
// Hardware mipmaps merge their highlights before they become subpixel.
let swatch;
// A hot pool import owns a separate, versioned swatch. Never release the
// initial module's texture, shared by the running streams and open water.
export function releaseWaterDetail(){
  swatch?.dispose();
  swatch=undefined;
}
export function waterDetail(){
  if(swatch)return swatch;
  const n=128,bytes=new Uint8Array(n*n*4),tau=Math.PI*2;
  let seed=495;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
  const centers=Array.from({length:64},()=>[.12+noise()*.76,.12+noise()*.76,noise()]);
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
    const a=x*tau/n,b=y*tau/n,k=(x+y*n)*4;
    const p=3*a+b+1.04*Math.sin(a-2*b)+.61*Math.sin(3*b+2*a);
    const q=6*a-2*b+1.2*Math.cos(2*a+b)+.33*Math.sin(5*b);
    bytes[k]=128+81*Math.sin(p)+45*Math.sin(q);
    bytes[k+1]=128+79*Math.cos(q+.5*Math.sin(p))+41*Math.sin(8*a+3*b+Math.sin(p));
    const u=x/16+.11*Math.cos(b*3),v=y/16+.09*Math.sin(4*a);
    let first=10,next=10,tint=0;
    for(let i=Math.floor(u)-1;i<=Math.floor(u)+1;i++)for(let j=Math.floor(v)-1;j<=Math.floor(v)+1;j++){
      const c=centers[(i&7)+8*(j&7)],d=(u-i-c[0])**2+(v-j-c[1])**2;
      if(d<first){next=first;first=d;tint=c[2]}else if(d<next)next=d;
    }
    const edge=next-first;
    bytes[k+2]=255*Math.max(0,1-edge*8);
    bytes[k+3]=edge<.06?49:edge<.13?176:90+88*tint-37*first;
  }
  swatch=new T.DataTexture(bytes,n,n);
  swatch.wrapS=swatch.wrapT=T.RepeatWrapping;
  swatch.generateMipmaps=true;swatch.minFilter=T.LinearMipmapLinearFilter;
  swatch.magFilter=T.LinearFilter;swatch.needsUpdate=true;
  return swatch;
}
