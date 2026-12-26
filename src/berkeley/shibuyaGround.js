// Source: Geospatial Information Authority of Japan (GSI), DEM5A.
// 地理院タイル（標高タイル（基盤地図情報数値標高モデル））を加工して作成
// https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29099/12905.txt
// Bilinear samples in metres at 20 m intervals around 35.65925,139.70060.
// Rows run north to south (-60 to +20 m), columns west to east (-40 to +40 m).
const heights=[
  15.37,15.35,15.48,15.60,15.78,
  15.23,15.13,15.21,15.24,15.21,
  15.10,15.26,15.20,14.98,14.58,
  15.32,15.39,15.16,15.21,15.08,
  15.44,15.58,15.31,15.37,15.33
];

// Pixel centres in Terrarium 14/14549/6452. The whole blend fits inside this tile.
const metresPerPixel=1987.358696/256;
export function shibuyaGround(col,row,terrain){
  const x=(col-237.45939556)*metresPerPixel,z=(row-227.48445867)*metresPerPixel;
  const r2=x*x+(z+20)**2;
  if(r2>=120*120)return terrain;
  const u=Math.max(0,Math.min(4,x/20+2)),v=Math.max(0,Math.min(4,z/20+3));
  const i=Math.min(3,Math.floor(u)),j=Math.min(3,Math.floor(v)),k=j*5+i;
  const a=u-i,b=v-j;
  const north=heights[k]*(1-a)+heights[k+1]*a;
  const south=heights[k+5]*(1-a)+heights[k+6]*a;
  // Match the original pin (33.52 m) rather than excavating an 18 m bowl.
  // Use the measured relief within 40 m, then taper to the surrounding DEM.
  const target=33.52-96+(north*(1-b)+south*b-heights[17]);
  const t=Math.max(0,(Math.sqrt(r2)-40)/80);
  return target+(terrain-target)*t*t*(3-2*t);
}
