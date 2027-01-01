// Pier-2, Dayong (22.62022, 120.28151). Tier 3 inference from C4"s
// warm masonry and steel. Overture Maps Foundation Buildings, z14.
// Omit C4 and Pugao. Only finish otherwise unpainted, unique shells.
const outlines = [
  [[582,2857],[637,2885],[621,2916],[566,2888]],
  [[519,2827],[579,2856],[564,2887],[503,2858]],
  [[653,2739],[630,2785],[599,2770],[622,2724]],
  [[691,2756],[667,2804],[637,2788],[660,2741]],
  [[643,2912],[635,2910],[639,2899],[647,2902]],
  [[615,2720],[593,2768],[562,2753],[584,2706]],
  [[642,2921],[636,2925],[630,2915],[636,2911]],
  [[508,2808],[486,2854],[475,2849],[489,2819],[441,2795],[438,2802],[426,2796],[429,2789],[393,2771],[386,2786],[404,2794],[397,2809],[372,2797],[371,2799],[355,2791],[377,2744]],
  [[543,2735],[520,2783],[462,2755],[486,2707]]
]
const finishes = [
  ["#b39f89","#455151"], ["#a99e90","#505958"],
  ["#b5aa97","#546060"], ["#ada596","#475252"],
  ["#a59f93","#394546"], ["#beb39f","#5a6360"],
  ["#a59f93","#394546"], ["#b7ada0","#576262"],
  ["#b1a18c","#485655"]
]

export function apply(data,frame,key,i,j){
  if(i!==13666 || j!==7134 || !(frame.span>0))return
  const matches = outlines.map(()=>new Set())
  for(const cell of data.cells.values())for(const h of cell.houses){
    if(h.rim?.length!==1)continue
    const ring=h.rim[0]
    const index=outlines.findIndex(points=>points.length===ring.length &&
      points.every(([u,v])=>ring.some(([x,z])=>Math.hypot(
        (frame.ox-i+x/frame.span)*4096-u,
        (frame.oz-j+z/frame.span)*4096-v
      )<.2)))
    if(index>=0)matches[index].add(h)
  }
  matches.forEach((group,k)=>{
    if(group.size!==1)return
    const [h]=group
    if(h.protected || h.authored || h.campusArt || h.model || h.profile ||
       h.part || h.lift || h.residence || h.tiered || h.entryId || h.draw ||
       h.edited || h.measured || h.detailTier<=2 || h.coverageTier<=2 ||
       h.steps || h.reviewedShell || h.colonnade || h.glass || h.styleInfo || h.material || h.metadata?.["building:material"] ||
       h.colour || h.nearCoat || h.streetscape?.wallTone || h.tile || h.nearTile ||
       h.roofEvidence || h.roofPhoto || h.roofWarm || h.metadata?.roofMaterial ||
       h.streetscape?.roofTone)return
    const [colour,tile]=finishes[k]
    Object.assign(h,{colour,tile})
  })
}
