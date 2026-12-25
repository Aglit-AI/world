// Read the subset of Mapbox vector tiles used by the OpenMapTiles schema.
const utf8=new TextDecoder();
function varint(r){
  let n=0;
  for(let s=0;s<=63&&r.i<r.buf.length;s+=7){
    const b=r.buf[r.i++];n+=(b&127)*2**s;
    if(b<128)return n;
  }
  throw Error('Invalid tile integer');
}
function fields(buf,fn){
  const r={buf,i:0};
  while(r.i<buf.length){
    const tag=varint(r),wire=tag&7;
    if(!wire){fn(tag>>>3,varint(r));continue}
    const length=wire===2?varint(r):wire===1?8:wire===5?4:-1;
    if(length<0||r.i+length>buf.length)throw Error('Invalid tile field');
    fn(tag>>>3,buf.subarray(r.i,r.i+length));r.i+=length;
  }
}
const signed=n=>(n>>>1)^-(n&1);
function value(buf){
  let v;
  fields(buf,(k,d)=>{
    if(k===1)v=utf8.decode(d);
    else if(k===2||k===3){
      const view=new DataView(d.buffer,d.byteOffset,d.byteLength);
      v=k===2?view.getFloat32(0,true):view.getFloat64(0,true);
    }else v=k===6?signed(d):d;
  });
  return v;
}
function geometry(buf,x,z,scale){
  const r={buf,i:0},paths=[];
  let a=0,b=0;
  while(r.i<buf.length){
    const cmd=varint(r),op=cmd&7;
    if(op===7)continue;
    if(op!==1&&op!==2)throw Error('Unknown tile geometry');
    for(let n=cmd>>>3;n>0;n--){
      if(op===1)paths.push([]);
      a+=signed(varint(r));b+=signed(varint(r));
      paths.at(-1).push([x+a*scale,z+b*scale]);
    }
  }
  return paths;
}
export function decodeTile(bytes,x,z,span,emit){
  for(const batch of tileBatches(bytes,x,z,span,emit))batch();
}

// Keep the synchronous survey reader and the street streamer on exactly
// the same decoder. A large building layer can contain thousands of rings.
export function* tileBatches(bytes,x,z,span,emit){
  const layers=[];
  fields(new Uint8Array(bytes),(key,layer)=>{if(key===3)layers.push(layer)});
  for(const layer of layers){
    const features=[],keys=[],values=[];
    let name,extent=4096;
    fields(layer,(id,d)=>{
      if(id===1)name=utf8.decode(d);
      if(id===2)features.push(d);
      if(id===3)keys.push(utf8.decode(d));
      if(id===4)values.push(d);
      if(id===5)extent=d;
    });
    if(!['building','transportation','transportation_name','poi','place','water','landcover','park','landuse','water_name','waterway','mountain_peak','aerodrome_label'].includes(name))continue;
    const attrs=values.map(value);
    for(let start=0;start<features.length;start+=96)yield ()=>{
      const end=Math.min(start+96,features.length);
      for(let i=start;i<end;i++){
        const f=features[i];
        const tags=Object.create(null);let type,geo;
        fields(f,(k,d)=>{
          if(k===2){
            const r={buf:d,i:0};
            while(r.i<d.length)tags[keys[varint(r)]]=attrs[varint(r)];
          }else if(k===3)type=d;else if(k===4)geo=d;
        });
        if(geo)emit(name,type,tags,geometry(geo,x,z,span/extent));
      }
    };
  }
}
