// NOAA World Ocean Atlas 2023, annual normal 1991–2020. Do not
// extrapolate through a coastline or below the last available depth.
let key=-1,strip,retry=0;
export function oceanTemperature({lat,lon},depth){
  const y=Math.floor(lat+90),x=((Math.floor(lon+180)%360)+360)%360;
  const index=Math.floor(y/10);
  if(index<0||index>=18||!Number.isFinite(depth))return;
  if(key!==index){
    key=index;strip=null;
    if(performance.now()<retry){key=-1;return;}
    fetch(new URL('assets/woa23/'+index+'.bin',document.baseURI)).then(async r=>{
      if(!r.ok)throw Error('Temperature unavailable');
      const data=new DataView(await r.arrayBuffer());
      if(data.byteLength!==1+3602*data.getUint8(0))throw Error('Incomplete strip');
      if(key===index)strip=data;
    }).catch(()=>{if(key===index){key=-1;retry=performance.now()+60000;}});
  }
  if(!strip)return;
  const count=strip.getUint8(0),start=1+2*count+(y%10*360+x)*count;
  let last=0,value;
  for(let i=0;i<count;i++){
    const z=strip.getUint16(1+2*i,true),sample=strip.getInt8(start+i);
    if(depth===z)return sample===-128?undefined:sample/4;
    if(depth<z)return sample===-128||value==null?undefined:(value+(sample-value)*(depth-last)/(z-last))/4;
    value=sample===-128?undefined:sample;last=z;
  }
}
