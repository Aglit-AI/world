// ESA WorldCover 2021 v200, https://doi.org/10.5281/zenodo.7254221
// © ESA WorldCover project 2021 / Contains modified Copernicus Sentinel
// data (2021) processed by ESA WorldCover consortium. CC BY 4.0
// https://creativecommons.org/licenses/by/4.0/
// Clipped to Natural Earth 1:10m PRK. Nearest samples of the 4x overview,
// 32 cells per z14 tile (~55–60 m). Water, wetlands and missing data
// stay blank: only vector shores can establish physical water.
// One compressed block holds 16x16 tiles, two cover.js IDs per byte.
// Native 10 m WorldCover map, nearest sample at 128 cells per z14
// tile (~14–15 m). One module covers 2x2 blocks of 16x16 tiles.
// Decompress only the requested tile. Legacy 32-cell blocks remain
// available if a detailed module is unavailable during an update.
const detailedBlocks=new Set([385905,385906,386929,386930,386931,387951,387952,387953,387954,387955,388974,388975,388976,388977,388978,388979,389992,389993,389996,389997,389998,389999,390000,390001,391016,391017,391018,391020,391021,391022,391023,391024,391025,392039,392040,392041,392042,392043,392044,392045,392046,392047,392048,392049,393062,393063,393064,393065,393066,393067,393068,393069,393070,393071,393072,393073,394084,394085,394086,394087,394088,394089,394090,394091,394092,394093,394094,394095,394096,394097,395107,395108,395109,395110,395111,395112,395113,395114,395115,395116,395117,395118,395119,396130,396131,396132,396133,396134,396135,396136,396137,396138,396139,396140,396141,396142,397153,397154,397155,397156,397157,397158,397159,397160,397161,397162,397163,397164,397165,398177,398178,398179,398180,398181,398182,398183,398184,398185,398186,398187,399202,399203,399204,399205,399206,399207,399208,399209,399210,400228,400229,400230,400231,400232,400233,400234,400235,401251,401252,401253,401254,401255,401256,401257,401258,401259,401260,402275,402276,402277,402278,402279,402280,402281,402282,402283,402284,402285,403298,403299,403300,403301,403302,403303,403304,403305,403306,403307,403308,404322,404323,404324,404325,404326,404327,404328,404329,405347,405348,405349,405350,405351,405352,406372]);
const blocks=new Map();
async function decode(row,col){
  const encoded=(await import('./koreaCover/row'+row+'.js')).default[col];
  if(!encoded)return null;
  return inflate(encoded,512*256);
}
async function inflate(encoded,length){
  const bytes=Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
  const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
  const data=new Uint8Array(await new Response(stream).arrayBuffer());
  return data.length===length?data:null;
}
// Only fetch the higher resolution layer near visitor routes. A failed
// download or unsupported stream leaves the normal country layer intact.
const visitorTiles=new Set([99661507, 99661508, 99661509, 99677891, 99677892, 99677893, 99677894, 99694276, 99694277, 99694278, 99710660, 99710661, 99710662, 99841743, 99841744, 99841745, 99858127, 99858128, 99858129, 99874511, 99874512, 99874513, 101611120, 101611121, 101611122, 101627504, 101627505, 101627506, 101643888, 101643889, 101643890, 102381209, 102381210, 102381211, 102397593, 102397594, 102397595, 102413977, 102413978, 102413979, 102413989, 102413990, 102413993, 102430373, 102430374, 102430375, 102430376, 102430377, 102430378, 102446757, 102446758, 102446759, 102512286, 102512287, 102512288, 102528603, 102528604, 102528605, 102528670, 102528671, 102528672, 102544980, 102544981, 102544982, 102544985, 102544986, 102544987, 102544988, 102544989, 102545054, 102545055, 102545056, 102561364, 102561365, 102561366, 102561369, 102561370, 102561371, 102561372, 102561373, 102577748, 102577749, 102577750, 102577753, 102577754, 102577755, 102577756, 102594137, 102594138, 102594139, 102594140, 102889160, 102889161, 102889162, 102905541, 102905542, 102905543, 102905544, 102905545, 102905546, 102921925, 102921926, 102921927, 102921928, 102921929, 102921930, 102938307, 102938308, 102938309, 102938310, 102938311, 102938312, 102954691, 102954692, 102954693, 102971075, 102971076, 102971077, 102987459, 102987460, 102987461, 103495295, 103495296, 103495297, 103511679, 103511680, 103511681, 103528063, 103528064, 103528065, 103544442, 103544443, 103544444, 103544445, 103544446, 103544447, 103544448, 103544449, 103560826, 103560827, 103560828, 103560829, 103560830, 103560831, 103560832, 103560833, 103577210, 103577211, 103577212, 103577213, 103577214, 103577215, 103577216, 103577217, 103593598, 103593599, 103593600, 103593601]);
export async function koreaLand(i,j){
  const id=j*16384+i;
  const block=(j>>4)*1024+(i>>4);
  if(detailedBlocks.has(block)){
    try{
      const area=(j>>5)*512+(i>>5);
      const source=await import('./koreaCover/area'+area+'.js');
      const encoded=source.default[block][(j&15)*16+(i&15)];
      if(!encoded)return null;
      const detailed=await unpack(encoded);
      if(detailed)return detailed;
    }catch{/* Try the earlier regional data. */}
  }
  if(visitorTiles.has(id)){
    try{
      const source=await import('../../../../berkeley/koreaCover/visitorAreas.js');
      const detailed=await unpack(source.default[id]);
      if(detailed)return detailed;
    }catch{/* Retain the coarser regional coverage. */}
  }
  const row=j>>4,col=i>>4,key=row*1024+col;
  let pending=blocks.get(key);
  if(!pending){
    pending=decode(row,col).catch(e=>{blocks.delete(key);throw e});
    blocks.set(key,pending);
    if(blocks.size>8)blocks.delete(blocks.keys().next().value);
  }
  const bytes=await pending;
  if(!bytes)return null;
  const base=(j&15)*32*256+(i&15)*16;
  const tile=new Uint8Array(1024);
  let used=0;
  for(let y=0;y<32;y++)for(let x=0;x<32;x+=2){
    const value=bytes[base+y*256+(x>>1)];
    tile[y*32+x]=value>>4;
    tile[y*32+x+1]=value&15;
    used|=value;
  }
  return used?paint(tile,32):null;
}
async function unpack(encoded){
  const packed=await inflate(encoded,8192);
  if(!packed)return null;
  const tile=new Uint8Array(16384);
  for(let k=0;k<packed.length;k++){
    tile[2*k]=packed[k]>>4;
    tile[2*k+1]=packed[k]&15;
  }
  return paint(tile,128);
}
function paint(tile,n){
  // Never overwrite a mapped surface or the hardscape around houses.
  return ({grid,size},pixels,side)=>{
    for(let y=0;y<size;y++){
      const offset=Math.floor((y+.5)*n/size)*n;
      for(let x=0;x<size;x++){
        const k=y*size+x;
        if(grid[k])continue;
        const kind=tile[offset+Math.floor((x+.5)*n/size)];
        if(!kind)continue;
        if(pixels&&pixels[4*(Math.floor((y+.5)*side/size)*side+Math.floor((x+.5)*side/size))+3])continue;
        grid[k]=kind;
      }
    }
  };
}
