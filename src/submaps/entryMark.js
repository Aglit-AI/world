// Seven screen pixels along the threshold, independent of zoom and DPR.
export function entryMark(ctx,x,z,angle,ppm=1){
  ctx.save();
  ctx.translate(x,z);
  ctx.rotate(angle);
  ctx.scale(1/ppm,1/ppm);
  ctx.fillStyle='#382c19';
  ctx.fillRect(-4.5,-2.5,9,5);
  ctx.fillStyle='#ffda35';
  ctx.fillRect(-3.5,-1.5,7,3);
  ctx.restore();
}
