// Esplanade Park (1.290497, 103.853478). Tier 3 inferred finishes only.
// Overture rings in 4096-unit tile coordinates. Exclude named monuments.
const finishes=[
  ['#dbd3be','#526864'], // paired park structures
  ['#e6decd','#8d5544'], // inland approach
  ['#c9c5b8','#647079']  // promenade
]
const rings=[
  [0,2013,1113,2016,1104,2020,1106,2017,1115],
  [0,2016,1131,2018,1118,2023,1119,2021,1132],
  [0,2074,1025,2067,1023,2068,1018,2075,1021],
  [0,2076,1021,2069,1018,2072,1010,2079,1013],
  [1,1904,1228,1870,1211,1878,1195,1912,1212],
  [1,1843,1222,1811,1205,1831,1168,1863,1186],
  [2,2099,1237,2110,1242,2105,1255,2093,1251],
  [2,1981,1310,1973,1307,1984,1281,1992,1285],
  [0,2096,871,2089,867,2098,851,2104,855],
  [2,2210,981,2212,972,2216,973,2214,982],
  [0,2089,854,2070,845,2074,838,2093,848],
  [2,2191,895,2219,907,2213,922,2184,910],
  [1,1995,825,1991,823,1995,815,1999,817],
  [2,1989,1346,1954,1337,1956,1327,1992,1336]
]

export function apply(data,frame,key,i,j){
  if(i!==12918 || j!==8133 || !(frame.span>0))return
  const matches=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1 || h.rim[0].length!==4)continue
    const uv=h.rim[0].map(([x,z])=>[
      (frame.ox-i+x/frame.span)*4096,(frame.oz-j+z/frame.span)*4096
    ])
    const row=rings.find(points=>{
      for(let k=1;k<9;k+=2){
        if(!uv.some(([u,v])=>Math.hypot(u-points[k],v-points[k+1])<.2))return false
      }
      return true
    })
    if(row && matches.get(row)!==h)matches.set(row,matches.has(row)?null:h)
  }
  for(const [[kind],h] of matches){
    if(!h || h.protected || h.authored || h.campusArt || h.model || h.profile ||
       h.part || h.lift || h.residence || h.tiered || h.entryId || h.draw ||
       h.edited || h.measured || h.detailTier<=2 || h.coverageTier<=2 ||
       h.glass || h.styleInfo || h.material || h.metadata?.['building:material'] ||
       h.colour || h.nearCoat || h.streetscape?.wallTone || h.tile || h.nearTile ||
       h.roofEvidence || h.roofPhoto || h.roofWarm || h.metadata?.roofMaterial ||
       h.streetscape?.roofTone)continue
    const [colour,tile]=finishes[kind]
    Object.assign(h,{colour,tile})
  }
}
