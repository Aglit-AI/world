// Taipei 101, 14/13724/7014. SRTM drops below sea level beside LOVE
// and climbs >20 m in a block. City photographs 097110536_p118 and
// _p075 show a continuous paved plaza. https://publicart.taipei/Works_detail.aspx?id=352
// Street datum estimated from Ho et al. (2025), GEDTM30 v1.1, block
// 82956, EGM2008, modified. https://doi.org/10.5281/zenodo.15689805
// https://creativecommons.org/licenses/by/4.0/
// Decimetres, 19x19-pixel medians at x=128,140,152 and y=124:12:196.
// Ignore the tower returns west of x=128 when extending the street grade.
const grade=[
  115,107,124,
  159,114,109,
  110,86,89,
  107,95,94,
  111,102,104,
  138,128,126,
  147,141,137
];
function smooth(t){
  t=Math.min(1,Math.max(0,t));
  return t*t*(3-2*t);
}
export function applyTaipeiGround(raw){
  for(let y=109;y<205;y++)for(let x=97;x<181;x++){
    const u=Math.max(0,Math.min(2,(x-128)/12)),v=Math.max(0,Math.min(6,(y-124)/12));
    const i=Math.min(1,Math.floor(u)),j=Math.min(5,Math.floor(v));
    const k=i+3*j,a=u-i,b=v-j;
    const north=grade[k]*(1-a)+grade[k+1]*a;
    const south=grade[k+3]*(1-a)+grade[k+4]*a;
    const local=.1*(north*(1-b)+south*b);
    // LOVE, the mapped southern arrival and adjoining forecourt share
    // a datum. The pit includes negative returns on this inland block.
    const plaza=smooth((Math.hypot(x-138,y-163)-4)/12);
    const target=10.4+(local-10.4)*plaza;
    const edge=Math.min(x-96,181-x,y-108,205-y);
    const index=y*256+x;
    raw[index]+=(target-96-raw[index])*smooth(edge/28);
  }
}
