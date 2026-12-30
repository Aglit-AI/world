import * as T from 'three';

// OpenStreetMap relation 14645705, north walk up to the tower apron.
// Lawns 1037277600–3. UC Berkeley News, "A splendid esplanade" (2014)
// documents the brickwork, white granite headers and diagonal stones.
export function esplanadeWalk(city,heightAt,lanes,surface,colors,W){
  const plaza=new Path2D(),walk=new Path2D();
  function ring(path,points){
    path.moveTo(...points[0]);
    for(const p of points.slice(1))path.lineTo(...p);
    path.closePath();
  }
  ring(plaza,[[-22.19,-65.42],[-32.34,-62.46],[-19.24,-17.54],[-9.15,-20.48],
    [-6.35,-10.9],[-14.73,-8.45],[-14.1,-6.3],[8.73,-13.27],[8.11,-15.4],
    [-.35,-12.92],[-1.77,-17.78],[2.5,-19.01],[1.29,-23.19],[11.42,-26.15],
    [10.49,-29.33],[5.51,-27.87],[.59,-44.76],[4.66,-45.95],[2.95,-51.8],
    [-.85,-50.68],[-6.48,-69.98],[-16.88,-66.94],[-17.7,-69.8],[-23.5,-68.1]]);
  walk.addPath(plaza);
  ring(walk,[[-21.4,-62.4],[-17,-48.2],[-18.3,-45.8],[-23.9,-44.2],[-28.6,-60.2]]);
  ring(walk,[[-16.2,-64],[-11.9,-49.6],[-9.6,-48.3],[-3.5,-50],[-8.3,-66.3]]);
  ring(walk,[[-7.4,-42.3],[-9,-40],[-4.5,-25],[3.1,-27.3],[-1.8,-44]]);
  ring(walk,[[-22,-37.9],[-17,-21.2],[-9.4,-23.5],[-14,-38.2],[-16.5,-39.6]]);
  const canvas=document.createElement('canvas');
  canvas.width=768;canvas.height=1024;
  const ctx=canvas.getContext('2d'),brick=colors.push('#a97460')-1;
  for(let z=-70;z<=-6;z+=.5)for(let x=-32.5;x<=11.5;x+=.5){
    if(!ctx.isPointInPath(plaza,x,z))continue;
    const k=(z+445)*2*W+(x+510)*2;
    const paved=ctx.isPointInPath(walk,x,z,'evenodd');
    surface[k]=paved?brick:0;
    lanes[k]=paved?1:-3;
  }
  // Small repeating herringbone field. A four-cell diagonal sequence
  // starts one horizontal and one vertical brick in every repeat.
  const tile=document.createElement('canvas');
  tile.width=tile.height=128;
  const t=tile.getContext('2d');
  t.fillStyle='#755247';t.fillRect(0,0,128,128);
  for(let j=-1;j<16;j++)for(let i=-1;i<16;i++){
    const phase=(i-j+16)%4;
    if(phase===1||phase===2)continue;
    t.fillStyle=['#ac705a','#a96b54','#b77e65','#aa735e','#b27860'][(i*7+j*j+10)%5];
    t.fillRect(i*8,j*8,phase?7:15,phase?15:7);
  }
  ctx.setTransform(16,0,0,16,560,1120);
  ctx.save();ctx.clip(walk,'evenodd');
  ctx.fillStyle=ctx.createPattern(tile,'repeat');
  ctx.save();ctx.rotate(Math.PI/4-.285);ctx.scale(.015,.015);
  ctx.fillRect(-9000,-9000,18000,18000);ctx.restore();
  ctx.strokeStyle='#814b3c';ctx.lineWidth=.48;ctx.stroke(walk);
  ctx.strokeStyle='#ddd6c8';ctx.lineWidth=.152;ctx.stroke(walk);
  ctx.beginPath();ctx.arc(-12.83,-43.88,5.43,0,Math.PI*2);
  ctx.strokeStyle='#874f40';ctx.lineWidth=.23;ctx.stroke();
  ctx.restore();
  const pads=new Path2D();
  for(let i=0;i<18;i++){
    const x=-5.8+i*.3,z=-29.1-i*.665;
    const p=new Path2D();p.rect(-.52,-.29,1.04,.58);
    pads.addPath(p,new DOMMatrix().translate(x,z).rotate(24));
  }
  ctx.fillStyle='#c8c2b7';ctx.fill(pads);
  const map=new T.CanvasTexture(canvas);
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  const g=new T.PlaneGeometry(50,65,20,26);
  g.rotateX(-Math.PI/2);g.translate(-10,0,-37.5);
  const {position,uv}=g.attributes;
  for(let i=0;i<position.count;i++){
    const x=position.getX(i),z=position.getZ(i);
    position.setY(i,heightAt(x,z)+.038);
    uv.setXY(i,(x+35)/48,1-(z+70)/64);
  }
  g.computeVertexNormals();
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({map,alphaTest:.45}));
  mesh.name='Campanile · brick and granite';mesh.receiveShadow=true;
  city.add(mesh);
  return {plaza,pads};
}
