// Source: Geospatial Information Authority of Japan (GSI), DEM5A.
// 地理院タイル（標高タイル（基盤地図情報数値標高モデル））を加工して作成
// https://cyberjapandata.gsi.go.jp/xyz/dem5a/15/29099/12905.txt
// DEM5A retrieved 2026, survey epoch unknown. Medium confidence in relative
// grade only. Heights are estimates at 10 m intervals around 35.65925,139.70060,
// bilinear from GSI pixel centres (219.41879,199.46892), 1987.358696/512 m per pixel.
// OSM 2026 https://www.openstreetmap.org/way/754454449 (station diagonal,
// high confidence in alignment). No individual kerb or fixture heights inferred.
// Rows north to south (-60 to +20 m), columns west to east (-40 to +40 m).
const heights=[
  15.36,15.28,15.28,15.37,15.41,15.39,15.53,15.60,15.70,
  15.36,15.19,15.18,15.27,15.25,15.21,15.38,15.42,15.43,
  15.14,15.12,15.12,15.16,15.22,15.12,15.16,15.12,15.06,
  15.14,15.18,15.22,15.25,15.23,15.11,14.98,14.85,14.71,
  15.16,15.19,15.26,15.27,15.18,15.09,14.97,14.78,14.58,
  15.24,15.17,15.31,15.29,15.13,15.11,15.06,14.95,14.83,
  15.33,15.38,15.43,15.31,15.20,15.26,15.26,15.27,15.20,
  15.37,15.49,15.52,15.32,15.27,15.31,15.36,15.37,15.33,
  15.47,15.62,15.61,15.31,15.34,15.36,15.37,15.41,15.35
];

// Pixel centres in Terrarium 14/14549/6452. The whole blend fits inside this tile.
const metresPerPixel=1987.358696/256;
export function shibuyaGround(col,row,terrain){
  const x=(col-237.45939556)*metresPerPixel,z=(row-227.48445867)*metresPerPixel;
  const r2=x*x+(z+20)**2;
  if(r2>=120*120)return terrain;
  const u=Math.max(0,Math.min(8,x/10+4)),v=Math.max(0,Math.min(8,z/10+6));
  const i=Math.min(7,Math.floor(u)),j=Math.min(7,Math.floor(v)),k=j*9+i;
  const a=u-i,b=v-j;
  const north=heights[k]*(1-a)+heights[k+1]*a;
  const south=heights[k+9]*(1-a)+heights[k+10]*a;
  // Match the original pin (33.52 m) rather than excavating an 18 m bowl.
  // Use the measured relief within 40 m, then taper to the surrounding DEM.
  const target=33.52-96+(north*(1-b)+south*b-heights[6*9+4]);
  const t=Math.max(0,(Math.sqrt(r2)-40)/80);
  return target+(terrain-target)*t*t*(3-2*t);
}
