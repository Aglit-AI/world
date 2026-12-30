// PLATEAU b3dm tiles group surfaces by material. Merge them by _BATCHID
// before normalizing the floor, otherwise the roof sinks into the house.
function tileWorker(url) {
  importScripts(url);
  const ready=self.DracoDecoderModule();
  const text=new TextDecoder();
  const degrees=180/Math.PI;
  // WGS84 geocentric coordinates -> geodetic latitude, longitude, altitude.
  function geodetic(x,y,z){
    const r=Math.hypot(x,y),theta=Math.atan2(z*6378137,r*6356752.314245);
    const lat=Math.atan2(z+42841.311513*Math.sin(theta)**3,r-42697.672707*Math.cos(theta)**3);
    const h=r/Math.cos(lat)-6378137/Math.sqrt(1-.00669437999014*Math.sin(lat)**2);
    return [lat*degrees,Math.atan2(y,x)*degrees,h];
  }
  function decode(buffer,D){
    const view=new DataView(buffer),int=i=>view.getUint32(i,true);
    const json=(i,len)=>JSON.parse(text.decode(new Uint8Array(buffer,i,len)).replace(/\0+$/,''));
    if(int(0)!==0x6d643362||int(4)!==1||int(8)>view.byteLength)throw Error('Invalid b3dm');
    const feature=json(28,int(12)),batchStart=28+int(12)+int(16);
    const attrs=int(20)?json(batchStart,int(20)):{};
    const binary=batchStart+int(20),glb=binary+int(24);
    if(int(glb)!==0x46546c67||int(glb+4)!==2)throw Error('Expected GLB 2');
    const doc=json(glb+20,int(glb+12)),bin=glb+28+int(glb+12);
    const [cx,cy,cz]=feature.RTC_CENTER||doc.extensions?.CESIUM_RTC?.center||[];
    if(!Number.isFinite(cx+cy+cz)||doc.nodes.some(n=>n.matrix||n.rotation||n.translation||n.scale))throw Error('Unsupported local frame');
    function levels(i){
      const field=attrs['bldg:storeysAboveGround'];
      if(Array.isArray(field))return Number(field[i])||null;
      const method=({BYTE:'getInt8',UNSIGNED_BYTE:'getUint8',SHORT:'getInt16',UNSIGNED_SHORT:'getUint16',INT:'getInt32',UNSIGNED_INT:'getUint32',FLOAT:'getFloat32',DOUBLE:'getFloat64'})[field?.componentType];
      if(!method)return null;
      const stride=Number(method.match(/\d+/)[0])/8;
      return view[method](binary+field.byteOffset+i*stride,true)||null;
    }
    const img=doc.images?.length===1&&doc.images[0];
    const image=img&&doc.bufferViews[img.bufferView];
    const atlas=image&&/^image\/(webp|png|jpeg)$/.test(img.mimeType)?
      new Blob([new Uint8Array(buffer,bin+(image.byteOffset||0),image.byteLength)],{type:img.mimeType}):null;
    const buildings=new Map(),decoder=new D.Decoder();
    let available=300000;
    try{
      for(const m of doc.meshes)for(const p of m.primitives){
        const compressed=p.extensions?.KHR_draco_mesh_compression;
        if(!compressed||p.mode!==undefined&&p.mode!==4)continue;
        const part=doc.bufferViews[compressed.bufferView],a=compressed.attributes;
        if(a._BATCHID===undefined||a.POSITION===undefined)continue;
        const bytes=new Int8Array(buffer,bin+(part.byteOffset||0),part.byteLength);
        const uv=new D.DracoFloat32Array(),mesh=new D.Mesh(),points=new D.DracoFloat32Array(),ids=new D.DracoFloat32Array(),face=new D.DracoInt32Array();
        try{
          const status=decoder.DecodeArrayToMesh(bytes,bytes.length,mesh);
          if(!status.ok()||mesh.num_points()>500000||(available-=mesh.num_faces())<0)throw Error('Invalid or oversized mesh');
          for(const [key,array] of [[a.POSITION,points],[a._BATCHID,ids]]){
            const attr=decoder.GetAttributeByUniqueId(mesh,key);
            if(!attr.ptr||!decoder.GetAttributeFloatForAllPoints(mesh,attr,array))throw Error('Missing tile attributes');
          }
          if(points.size()!==mesh.num_points()*3||ids.size()!==mesh.num_points())throw Error('Unexpected vertex layout');
          const tex=doc.materials?.[p.material]?.pbrMetallicRoughness?.baseColorTexture;
          const coords=atlas&&tex&&a.TEXCOORD_0!==undefined&&decoder.GetAttributeFloatForAllPoints(mesh,decoder.GetAttributeByUniqueId(mesh,a.TEXCOORD_0),uv)&&uv.size()===ids.size()*2;
          const vertices=new Array(ids.size());
          for(let i=0;i<mesh.num_faces();i++){
            if(!decoder.GetFaceFromMesh(mesh,i,face))continue;
            const id=ids.GetValue(face.GetValue(0));
            if(!(id>=0&&id<feature.BATCH_LENGTH))continue;
            if(!buildings.has(id))buildings.set(id,{id:attrs.gml_id?.[id],name:attrs['gml:name']?.[id]||'',levels:levels(id),triangles:[],uv:[]});
            const {triangles:t,uv:map}=buildings.get(id);
            for(let j=0;j<3;j++){
              const k=face.GetValue(j),v=3*k;
              // glTF Y-up becomes Z-up in the tile frame.
              const pt=vertices[k]??=geodetic(cx+points.GetValue(v),cy-points.GetValue(v+2),cz+points.GetValue(v+1));
              t.push(...pt);
              if(coords)map.push(uv.GetValue(2*k),uv.GetValue(2*k+1));
              else map.push(-1,-1);
            }
          }
        }finally{D.destroy(uv);D.destroy(face);D.destroy(ids);D.destroy(points);D.destroy(mesh)}
      }
    }finally{D.destroy(decoder)}
    const results=[];
    for(const b of buildings.values()){
      const t=b.triangles;
      let lo=Infinity,hi=-Infinity;
      for(let i=2;i<t.length;i+=3){lo=Math.min(lo,t[i]);hi=Math.max(hi,t[i])}
      if(!(hi-lo>1&&hi-lo<1000))continue;
      for(let i=2;i<t.length;i+=3)t[i]-=lo;
      b.uv=new Float32Array(b.uv);b.height=hi-lo;b.triangles=new Float64Array(t);results.push(b);
    }
    return {results,atlas};
  }
  self.onmessage=async({data:{id,buffer}})=>{
    try{
      const {results:buildings,atlas}=decode(buffer,await ready);
      const transfers=buildings.flatMap(b=>[b.triangles.buffer,b.uv.buffer]);
      let bitmap;
      if(atlas&&buildings.length)try{
        bitmap=await createImageBitmap(atlas,{resizeWidth:1024,resizeQuality:'medium'});
        if(bitmap.width>1536||bitmap.height>1536){bitmap.close();bitmap=null}
        else transfers.push(bitmap);
      }catch{} // The geometry remains usable without WebP or worker image decoding.
      self.postMessage({id,buildings,bitmap},transfers);
    }catch(error){self.postMessage({id,error:String(error)})}
  };
}

let worker,idle,serial=0;
const jobs=new Map();
function stop(){
  worker?.terminate();worker=null;
  for(const job of jobs.values()){clearTimeout(job.timeout);job.reject(Error('Tile decoder unavailable'))}
  jobs.clear();
}
function start(){
  const path=new URL('../../../../assets/vendor/draco/draco_decoder.js',import.meta.url);
  const url=URL.createObjectURL(new Blob(['(',tileWorker.toString(),')(',JSON.stringify(path.href),')'],{type:'text/javascript'}));
  try{worker=new Worker(url)}finally{URL.revokeObjectURL(url)}
  worker.onerror=stop;
  worker.onmessage=({data:{id,buildings,bitmap,error}})=>{
    const job=jobs.get(id);if(!job)return;
    jobs.delete(id);clearTimeout(job.timeout);
    if(error)job.reject(Error(error));else{
      if(bitmap)for(const b of buildings)b.bitmap=bitmap;
      job.resolve(buildings);
    }
    if(!jobs.size)idle=setTimeout(stop,25000);
  };
}

// The worker consumes the input buffer. Project only after decoding so the
// streamed viewer and full game share the same Mercator origin and scale.
export async function decodeBuildings(buffer,frame){
  clearTimeout(idle);
  if(!worker)start();
  const id=++serial;
  const rows=await new Promise((resolve,reject)=>{
    jobs.set(id,{resolve,reject,timeout:setTimeout(stop,20000)});
    worker.postMessage({id,buffer},[buffer]);
  });
  for(const b of rows){
    const t=b.triangles;
    let left=Infinity,right=-Infinity,near=Infinity,far=-Infinity;
    for(let i=0;i<t.length;i+=3){
      const [x,z]=frame.position(t[i],t[i+1]);
      t[i]=x;t[i+1]=t[i+2];t[i+2]=z;
      left=Math.min(left,x);right=Math.max(right,x);
      near=Math.min(near,z);far=Math.max(far,z);
    }
    b.area=(right-left)*(far-near);b.x=(left+right)/2;b.z=(near+far)/2;
  }
  return rows;
}
