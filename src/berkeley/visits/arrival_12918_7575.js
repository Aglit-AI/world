// Angkor Wat, 13.41249641 N 103.86289716 E. Overture 2026-12-16.
// Tier 3 inferred finishes. Paired libraries and west gate first, then
// smaller northern buildings. Coordinates are z14 tile units (extent 4096).
const outlines = [
  [0,3835,3754,3835,3745,3859,3745,3859,3731,3878,3731,3878,3744,3902,3744,3901,3765,3877,3765,3877,3779,3859,3778,3859,3764,3835,3764],
  [0,3834,3856,3858,3856,3858,3842,3877,3842,3877,3855,3901,3855,3900,3876,3876,3876,3876,3889,3858,3889,3858,3875,3834,3874],
  [0,3557,3599,3557,3612,3570,3612,3570,3624,3557,3624,3557,3744,3569,3744,3569,3756,3557,3756,3556,3798,3567,3798,3567,3801,3577,3801,3577,3811,3567,3811,3567,3814,3556,3814,3556,3855,3570,3855,3570,3867,3556,3867,3556,3982,3569,3982,3569,3993,3556,3993,3556,4006,3541,4006,3541,3993,3529,3993,3529,3982,3541,3982,3541,3930,3536,3930,3536,3922,3541,3922,3541,3867,3530,3867,3530,3855,3541,3855,3541,3814,3522,3814,3522,3810,3511,3810,3511,3801,3522,3801,3522,3798,3541,3798,3542,3756,3529,3756,3529,3744,3542,3744,3542,3687,3537,3687,3537,3678,3542,3678,3542,3624,3530,3624,3530,3612,3542,3612,3542,3599],
  [1,3975,3669,3975,3656,3981,3656,3981,3669],
  [2,3864,3680,3865,3703,3830,3703,3829,3680],
  [3,3881,3501,3892,3501,3892,3512,3882,3512],
  [1,3801,3652,3817,3652,3817,3694,3801,3694],
  [2,3851,3540,3852,3554,3830,3555,3829,3541],
  [3,3863,3555,3864,3591,3831,3592,3829,3556],
  [1,3714,3506,3732,3506,3732,3519,3714,3519],
  [2,3925,3536,3917,3536,3916,3513,3954,3512,3954,3522,3962,3521,3963,3557,3926,3558],
  [3,3881,3473,3899,3472,3899,3498,3882,3498],
  [2,4069,3560,4070,3589,4013,3591,4013,3562],
  [1,3865,3512,3878,3512,3878,3521,3865,3520]
]
const finishes = [
  ['#968775','#655f54'],
  ['#b39a79','#814e39'],
  ['#d0b894','#994f32'],
  ['#977458','#6f6056']
]

export function apply(data,frame,key,i,j){
  if(i!==12918 || j!==7575 || !(frame.span>0))return
  const seen=new Set(), matches=new Map()
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(seen.has(h) || h.rim?.length!==1)continue
    seen.add(h)
    const ring=h.rim[0]
    const uv=ring.map(([x,z])=>[
      (frame.ox-i+x/frame.span)*4096,
      (frame.oz-j+z/frame.span)*4096
    ])
    const row=outlines.find(points=>{
      if(points.length!==1+2*ring.length)return false
      for(let k=1;k<points.length;k+=2){
        if(!uv.some(([u,v])=>Math.hypot(u-points[k],v-points[k+1])<.2))return false
      }
      return true
    })
    if(row)matches.set(row,matches.has(row)?null:h)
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
    if(kind && h.rim[0].length===4 && !h.shape && !h.pitched && !h.roofHeight && h.height>4){
      const ring=h.rim[0]
      const width=Math.min(...ring.map(([x,z],k)=>{
        const [u,v]=ring[(k+1)%4]
        return Math.hypot(x-u,z-v)
      }))
      const roofHeight=Math.min(width*.18,1.8,h.height-3.2)
      Object.assign(h,{shape:'gabled',pitched:true,roofHeight})
    }
  }
}
