// UC Davis, OSM contributors via OpenFreeMap 20261227, 14/2650/6288.
// Outer ring bounds (lat, lon, east and south spans in metres). T3 inferred
// finishes only. No building polygon at the tower pin. Leave EPS and RMI alone.
import {available,facade} from './mosqueMasonry.js'

const sites=[
  // Crocker Lane approaches and engineering
  [38.534800,-121.752599,43,33,1],
  [38.534244,-121.752674,36,22,1],
  [38.535318,-121.752967,127,53,0],
  [38.535886,-121.752704,79,37,0],
  [38.535633,-121.750781,51,64,0],
  [38.535202,-121.750542,49,32,0],
  [38.536434,-121.752639,77,41,0],
  [38.536115,-121.753527,48,89,0],
  [38.535813,-121.754045,23,40,1],
  [38.535635,-121.754391,32,25,1],
  [38.536165,-121.754380,52,30,1],
  [38.537114,-121.753744,38,21,1],
  [38.537154,-121.753224,170,119,0],
  [38.536558,-121.751347,70,72,0],
  // Silo and north campus
  [38.538673,-121.753044,61,56,2],
  [38.538194,-121.752878,75,41,2],
  [38.538685,-121.753981,78,57,0],
  [38.538582,-121.750504,63,42,0],
  [38.538740,-121.751505,28,36,0],
  [38.541012,-121.753758,79,68,0],
  [38.540831,-121.754581,70,38,0],
  [38.540540,-121.751837,83,88,0],
  [38.541536,-121.755692,40,57,1],
  [38.542164,-121.752323,32,53,2],
  [38.543242,-121.754176,122,65,0],
  // Stadium approaches, veterinary campus and winery
  [38.537470,-121.762459,49,40,3],
  [38.536554,-121.762231,24,128,3],
  [38.536579,-121.763307,26,131,3],
  [38.535865,-121.766016,47,26,1],
  [38.533593,-121.765729,37,30,0],
  [38.533981,-121.764798,80,81,0],
  [38.532660,-121.765364,66,99,0],
  [38.532937,-121.764693,62,33,0],
  [38.531084,-121.765906,22,45,1],
  [38.531424,-121.750995,49,40,2]
]

const finishes=[
  ['#d7c4a3','#aea99c','#705444','#f2e6cc'],
  ['#c7c4b6','#87908d','#536668','#deded1'],
  ['#ab6248','#854b37','#633d31','#efd5a9'],
  ['#bfb8a9','#879096','#233f57','#d2aa54']
]

function relief(type){
  const [,,shadow,cap]=finishes[type]
  return (house,kit)=>{
    const {l,wall,base}=kit,h=wall-base
    if(l<1.2||h<3.6)return
    const {band}=facade(kit)
    band(l/2,h-.12,l,.18,cap,.08,.24)
    band(l/2,h-.31,l,.13,shadow,.055,.15)
    if(l<4)return
    const bays=Math.min(18,Math.max(1,Math.round(l/[4.5,3,2.7,6][type])))
    const span=l/bays
    for(let i=0;i<bays;i++){
      const a=(i+.5)*span
      if(type===0){
        band(a,h-.49,span-.24,.12,cap,.2,.48)
        band(a-span*.31,h-.63,.12,.2,shadow,.15,.32)
        band(a+span*.31,h-.63,.12,.2,shadow,.15,.32)
      }else if(type===1){
        for(let j=0;j<3;j++)band(a,h-.45-j*.105,span*.58,.055,shadow,.07,.17)
      }else if(type===2){
        band(a,h-.57,.18,.44,shadow,.12,.28)
        band(a,h-.46,.32,.15,cap,.16,.36)
      }else{
        band(a,h-.56,span-.06,.34,shadow,.08,.21)
        band(a,h-.76,span-.06,.07,cap,.1,.26)
      }
    }
  }
}

export function apply(data,frame,key,i,j){
  if(i!==2650||j!==6288)return
  const targets=sites.map(([lat,lon,w,d,type])=>[...frame.position(lat,lon),w,d,type])
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.campus||b.interior||b.openings||b.door||b.glass||b.fittings||
       b.lift>0||b.mappedPost||b.mappedCanopy||b.rim?.length!==1||b.size<100)continue
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity
    for(const [x,z] of b.rim[0]){
      left=Math.min(left,x)
      right=Math.max(right,x)
      top=Math.min(top,z)
      bottom=Math.max(bottom,z)
    }
    const site=targets.find(([x,z,w,d])=>Math.hypot((left+right)/2-x,(top+bottom)/2-z)<2&&
      Math.abs(right-left-w)<2&&Math.abs(bottom-top-d)<2)
    if(!site)continue
    const type=site[4],[colour,tile]=finishes[type]
    Object.assign(b,{colour:b.colour||colour,tile:b.tile||tile,
      authored:true,protected:true,campusArt:{wall:relief(type)}})
  }
}
