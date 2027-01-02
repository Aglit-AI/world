// A working-set estimate for scheduling, never a claim about process RSS.
// Count shared CPU buffers once, and one base image plus mip levels per
// texture source. Browser, driver and framebuffer allocations are opaque.
const MiB=1024*1024;
export function memorySample(){
  const seen=new Set();
  let bytes=0;
  function attribute(a){
    const buffer=(a?.data||a)?.array?.buffer;
    if(buffer&&!seen.has(buffer)){seen.add(buffer);bytes+=buffer.byteLength}
  }
  function texture(x){
    const source=x.source||x.image;
    if(!source||!x.image||seen.has(source))return;
    seen.add(source);
    const image=x.image;
    const size=image.data?.byteLength??image.width*image.height*4;
    if(Number.isFinite(size))bytes+=size*(x.generateMipmaps?4/3:1);
  }
  return {attribute,texture,get bytes(){return bytes}};
}
export function guardActive(bytes,active,flight=false){
  // Leave a gap so walking across one streaming boundary cannot toggle
  // prefetch on every sweep. Neither threshold changes visible quality.
  // Reserve 32 MiB while Earth and orbit can overlap.
  const high=flight?160:192;
  return bytes>=(active?high-24:high)*MiB;
}
