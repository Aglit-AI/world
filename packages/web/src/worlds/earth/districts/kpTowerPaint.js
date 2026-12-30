import * as T from 'three';

// Estimated panel apartment elevation, for otherwise unpainted DPRK blocks.
// Match towerPaint's eight-bay, eight-storey repeat. Glazed openings remain
// cut out for the shared glass sheet. The recesses here are painted depth.
export function kpTowerPaint(){
  const canvas=document.createElement('canvas');
  canvas.width=canvas.height=512;
  const ctx=canvas.getContext('2d');
  const rect=(x,y,w,h,paint)=>{ctx.fillStyle=paint;ctx.fillRect(x,y,w,h)};
  const ivory='#f1ecdc',sash='#deded2',reveal='#666f70',shade='#566264';
  const shadow='rgba(36,47,48,.22)',light='rgba(255,252,234,.48)';
  function panes(x,y,w,h,offset,rail){
    rect(x-2,y-2,w+4,h+4,reveal);
    rect(x-1,y-1,w+2,h+2,sash);
    ctx.clearRect(x,y,w,h);
    // Partially drawn curtains and roller shades break long sightlines
    // across unoccupied upper storeys. Retain genuine clear glazing.
    const room=(x*73+y*17+Math.floor(y/64)*3)%13;
    const drape=['#aaa695','#afb9b1','#839596','#b7abaa','#99a8ac'][room%5];
    const fold=room%4===0?.72:room%3===1?.42:.19;
    const side=room%2===1?x:x+w-Math.floor(w*fold);
    rect(side,y,Math.floor(w*fold),h,drape);
    for(let k=1;k<w*fold;k+=4)rect(side+k,y,1,h,'rgba(27,38,42,.25)');
    rect(x,y,w,Math.floor(h*(room%5===0?.68:.16)),'#657478');
    rect(x+offset-1,y,3,h,shade);
    rect(x+offset-1,y,2,h,sash);
    rect(x,y+rail,w,2,shade);
    rect(x,y+rail,w,1,ivory);
    rect(x,y,w,2,shadow);
    rect(x,y,1,h,shadow);
  }
  for(let i=0;i<8;i++)for(let j=0;j<8;j++){
    const x=i*64,y=j*64,balcony=i%4===1;
    const paint=i<4?'#b1bfb2':'#ddbdab';
    // Keep vertical strips aligned across the repeat, with continuous
    // slab edges. The bottom slab is also the head of the storey below.
    rect(x,y,64,64,ivory);
    rect(x,y,64,2,shadow);
    rect(x,y+2,64,2,'rgba(36,47,48,.10)');
    if(balcony){
      rect(x+2,y,60,62,paint);
      rect(x+5,y+3,54,54,shade);
      rect(x+7,y+5,50,46,'#8b9891');
      rect(x+10,y+8,44,42,'#a2a79b');
      panes(x+15,y+12,34,35,j%3===1?19:14,8);
      rect(x+6,y+3,52,4,shadow);
      rect(x+6,y+7,52,4,shadow);
      rect(x+6,y+7,4,36,shadow);
      // Metal guard rail above a weather-capped solid panel.
      for(let k=9;k<=55;k+=5)rect(x+k,y+35,1,9,sash);
      rect(x+4,y+34,56,2,shade);
      rect(x+4,y+34,56,1,ivory);
      rect(x+4,y+43,56,16,paint);
      rect(x+4,y+42,56,2,ivory);
      rect(x+4,y+44,56,2,shadow);
      rect(x+4,y+46,2,13,light);
      rect(x+58,y+46,2,13,shadow);
      rect(x+4,y+58,56,2,shadow);
      rect(x+1,y+60,62,3,ivory);
    }else{
      const bay=i%4===3;
      rect(x+4,y+3,56,55,bay?paint:'#e3ddcf');
      rect(x+4,y+3,56,2,shadow);
      rect(x+4,y+5,1,53,light);
      const w=bay?28:36,l=x+(64-w)/2;
      rect(l-5,y+9,w+10,37,'#b1afa5');
      rect(l-5,y+9,w+10,3,shadow);
      rect(l-5,y+12,3,34,shadow);
      rect(l+w+2,y+12,3,34,light);
      panes(l,y+15,w,28,i%2?10:23,7);
      rect(l-6,y+45,w+12,3,ivory);
      rect(l-6,y+48,w+12,2,shadow);
      rect(l-4,y+50,w+8,2,'rgba(36,47,48,.10)');
      rect(x+4,y+57,56,1,shadow);
    }
    rect(x,y+62,64,1,light);
    rect(x,y+63,64,1,'#a8aba1');
  }
  const map=new T.CanvasTexture(canvas);
  map.wrapS=map.wrapT=T.RepeatWrapping;
  map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
  return new T.MeshToonMaterial({map,side:T.DoubleSide,alphaTest:.5});
}
