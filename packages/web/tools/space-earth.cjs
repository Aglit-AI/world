// Build numeric heights from the same Terrarium elevation source as World.
// Run with pngjs available. The game only uses metre values, never tile pixels.
const {PNG}=require('pngjs');
const {execFileSync}=require('node:child_process');
const fs=require('node:fs');
const path=require('node:path');
const table=Buffer.alloc(720*360*2);
const tiles=[];
for(let i=0;i<16;i++){
  const url='https://s3.amazonaws.com/elevation-tiles-prod/terrarium/2/'+(i%4)+'/'+Math.floor(i/4)+'.png';
  const {data,width,height}=PNG.sync.read(execFileSync('curl',['-fsSL','--retry','2',url]));
  if(width!==256||height!==256)throw Error(url);
  tiles.push(data);
}
for(let i=0;i<360;i++){
  const lat=(89.75-i*.5)*Math.PI/180;
  const y=Math.max(0,Math.min(1023,Math.floor(512*(1-Math.asinh(Math.tan(lat))/Math.PI))));
  for(let j=0;j<720;j++){
    const x=Math.floor(((j+360)%720+.5)*1024/720);
    const tile=tiles[4*(y>>8)+(x>>8)],k=4*((y%256)*256+x%256);
    const metres=tile[k]*256+tile[k+1]-32768;
    table.writeInt16LE(metres,2*(720*i+j));
  }
}
fs.writeFileSync(path.resolve(__dirname,'../assets/space/Earth-relief.bin'),table);

