import {credit} from './artCredits.js'

// Shared with the floor owner and Journal. The map route ends outside the
// main door. The measured works stay on their own indoor level.
const id='stanford-07-110'
export const andersonApproach=[37.43364665,-122.17042526]
export const andersonFocus=[37.43367725,-122.17053871]
export const andersonAngle=Math.atan2(32.25,10.91)
const s=Math.sin(andersonAngle),c=Math.cos(andersonAngle)
// Selected permanent collection, verified against the museum's on-view
// index on 2026-12-29. F2 placements approximate the installation sequence
// in Ennead's published plan, not a claim about today's individual bays.
// https://anderson.stanford.edu/work_gallery_location/on-view/
// https://anderson.stanford.edu/exhibitions/spotlights/
// Catalog measurements in inches. Interpretive studies use only local
// geometry and original materials. No museum photographs are loaded.
export const andersonHang=[
  ['031','Homage to the Square: Diffused','Josef Albers',1969,'Oil on Masonite','homage-to-the-square-diffused-by-josef-albers',
    -5.1,12.8,48,48,'South gallery',
    'Look for the shortest gap between the yellow squares. Josef Albers set each one a little lower than the last, leaving much more space above than below. On the back of this panel he recorded the brands and colors of all four yellows.'],
  ['092','#13','John McLaughlin',1962,'Oil on cotton canvas','13-by-john-mclaughlin',
    -5.1,21,60,48,'South gallery',
    'Follow the canvas all the way to the edges. John McLaughlin slipped a narrow strip of white against the black half and a matching strip of black against the white. Step back and see which side seems closer.'],
  ['043','Abstract Painting, 1966','Ad Reinhardt',1966,'Oil on canvas','abstract-painting-1966-by-ad-reinhardt',
    -5.1,29.65,60.25,60.25,'South gallery',
    'Give the dark surface a moment. A cross slowly emerges from nine nearly black squares. Ad Reinhardt kept the brushwork so quiet that the small shifts in color become the main event.'],
  ['048','Black Ripe','Ellsworth Kelly',1955,'Oil on canvas','black-ripe-by-ellsworth-kelly',
    10,29.65,59.375,63.1875,'North gallery',
    'Count the turns along that black silhouette. Ellsworth Kelly softened the corners of a five-sided form until it seems to swell against the canvas. The thin spaces left around it give the white its own shape.'],
  ['090','Glass Cube','Larry Bell',1984,'Metal film on glass and chrome-plated brass','glass-cube-by-larry-bell',
    -5.1,16.8,36,36,'South gallery',
    'Walk around the cube and watch a gallery wall fade behind a reflection. Larry Bell used a fine metal coating to change how much light passes through the glass. Its clear base lets you compare the two surfaces.',36],
  ['093','Step Wedge','Mark Lere',1988,'Bronze','step-wedge-by-mark-lere',
    -5.1,25.2,22.5,32.75,'South gallery',
    'Four steps interrupt the curve of this bronze. Mark Lere tilted the whole form toward its highest step, yet the sculpture balances on a remarkably small patch at the other end.',6.25],
  ['099','Pair of Steel Chairs','Scott Burton','1987–1989','Stainless steel','pair-of-steel-chairs-by-scott-burton',
    10,25.2,21.75,32.75,'North gallery',
    'Look under the seats to see straight through the steel. Scott Burton joined two hollow forms to make each chair, hiding the little fasteners inside the joint where the sloping seat meets the back.',31.5]
].map(([number,title,artist,year,material,slug,x,d,width,height,room,fact,depth])=>{
  const source='https://anderson.stanford.edu/collection/'+slug+'/'
  const type=depth?'sculpture':'painting',role=depth?'sculptor':'painter'
  const key='anderson-2014-1-'+number
  const w=width*.0254,h=height*.0254,t=depth?depth*.0254:.055
  const z=-d+(depth?0:.115),y=depth?0:1.53-h/2
  const distance=depth?2.35:2.85
  const work={view:andersonApproach,center:andersonFocus,pitch:-.08,id:key,name:title,title,artist,year,type,material,source,
    accession:'2014.1.'+number,buildingId:id,floorId:'2',place:'Anderson Collection · '+room+' · F2',
    credits:[credit(artist.toLowerCase().replaceAll(' ','-'),role,source)],
    hint:'Look in the '+room+' on the second floor of the Anderson Collection.',fact,
    tags:['Anderson Collection','Stanford University',room,artist],
    fixedPortraitEye:true,pose:[[s*distance,depth?1.29:1.53,c*distance],[0,depth?(number==='090'?.68:.48):1.53,0],48]}
  return {key,number,w,h,t,x,y,z,work}
})

export const andersonWorks=Object.fromEntries(andersonHang.map(({key,work})=>[key,work]))
