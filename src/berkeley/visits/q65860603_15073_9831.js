// Sydney Writers Walk, east shore only. OSM contributors, Cahill Walk w5026309,
// circular memorials n11530588654–55,657–664 and n11568877249,251,253–257,261.
// https://www.monumentaustralia.org/themes/culture/community/display/94161-sydney-writers-walk-/
// https://sydneyoutdoors.com/wp-content/uploads/2024/04/judith-wright-sydney-writers-walk-circular-quay-1024x683.jpeg
// Estimated relief, diameters and stone colours. Names only, no invented quotations.
import {handmade,preserved} from '../handmade.js'

const plaques=[
[-33.8580038,151.2141551,"Xavier Herbert"],
[-33.8582271,151.2140881,"Umberto Eco"],
[-33.858405,151.2139774,"May Gibbs"],
[-33.8585233,151.2138603,"David Malouf"],
[-33.8585976,151.2137275,"C.E.W. Bean"],
[-33.8586814,151.2135518,"Mary Gilmore"],
[-33.8587712,151.2132648,"Morris West"],
[-33.8588645,151.2130365,"Robert Louis Stevenson"],
[-33.859009,151.213082,"D.H. Lawrence"],
[-33.8590633,151.2129797,"Charles Darwin"],
[-33.8592537,151.2129202,"C.J. Dennis"],
[-33.8594292,151.2128948,"Nevil Shute"],
[-33.8596553,151.2128423,"Miles Franklin"],
[-33.8598113,151.2128047,"Oodgeroo Noonuccal"],
[-33.8599064,151.2127979,"Christopher Brennan"],
[-33.8599991,151.2127845,"Writers Walk"],
[-33.8601031,151.2127702,"Banjo Paterson"],
[-33.8602953,151.2127518,"David Williamson"]
]
const stones=['#bcb4a6','#cdc5b7','#c3bdb3','#b7afa7','#d0c9ba']
const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
const type=['25775','65656','34443','65556','74647','74644','34553','55755','72227','11152','55655','44447','57755','57775','25552','65644','25573','65655','34216','72222','55557','55552','55775','55255','55222','71247']
function bronze({x,z,name},ground,{tri,quad}){
  const base=ground.pavingBase??ground
  const point=(a,b,h)=>[x+a,base(x+a,z+b)+.096+h,z+b]
  const radial=(r,t,h)=>point(r*Math.cos(t),r*Math.sin(t),h)
  for(let i=0;i<32;i++){
    const a=i*Math.PI/16,b=(i+1)*Math.PI/16
    const band=(r,s,h,color,g=0)=>quad(radial(r,a+g,h),radial(r,b-g,h),radial(s,b-g,h),radial(s,a+g,h),color)
    band(.368,.575,0,'#786d64')
    band(.377,.569,.003,stones[i%5],.005)
    band(.345,.369,.004,'#544735')
    band(.331,.345,.008,'#baa16a')
    band(.292,.331,.005,'#766443')
    band(.285,.292,.008,'#c7ab72')
    tri(point(0,0,.005),radial(.285,b,.005),radial(.285,a,.005),'#635b42')
  }
  const words=name.toUpperCase().replaceAll('.','').split(' ')
  words.forEach((word,line)=>{
    const s=Math.min(.014,.48/(4*word.length))
    for(let i=0;i<word.length;i++){
      const glyph=type[alphabet.indexOf(word[i])]
      for(let j=0;j<5;j++)for(let k=0;k<3;k++)if(glyph[j]&(4>>k)){
        const a=(4*i+k-2*word.length+.5)*s,b=(line-(words.length-1)/2)*.102+(j-2.5)*s
        quad(point(a,b,.01),point(a,b+s,.01),point(a+s,b+s,.01),point(a+s,b,.01),'#ddc086')
      }
    }
  })
}
function covers({paths},[x,z]){
  let hit=false
  for(const path of paths)for(let i=0,j=path.length-1;i<path.length;j=i++){
    const [a,b]=path[i],[u,v]=path[j]
    if((b>z)!==(v>z)&&x<a+(u-a)*(z-b)/(v-b))hit=!hit
  }
  return hit
}
export function apply(data,frame,key,i,j){
  if(i!==15073||j!==9831)return
  const points=plaques.map(([lat,lon])=>frame.position(lat,lon))
  const plazas=new Set()
  for(const cell of data.cells.values())for(const {plaza} of cell.sites)
    if(plaza&&!preserved(plaza)&&!plaza.finish&&plaza.surface!=='unpaved')plazas.add(plaza)
  // Identify both halves by separated surveyed discs, never by feature order.
  for(const plaza of plazas){
    if(![[2,6],[9,16]].some(pair=>pair.every(n=>covers(plaza,points[n]))))continue
    const [X,Z]=frame.position(-33.859,151.214)
    const axis=[[15,-113],[11,-93],[8,-84],[-3,-63],[-15,-50],[-29,-40],[-53,-35],[-62,-32],[-80,-22],[-90,-13],[-96.5,-2],[-102.5,27],[-105,48],[-110.4,74],[-119.3,174]]
    // Use the existing road canvas and DEM. Clip to land-side pedestrian
    // polygons as well as the native streaming rect, including courtyard holes.
    plaza.finish=ctx=>{
      ctx.beginPath()
      for(const ring of plaza.paths){
        ctx.moveTo(...ring[0])
        for(let k=1;k<ring.length;k++)ctx.lineTo(...ring[k])
        ctx.closePath()
      }
      ctx.clip('evenodd')
      ctx.translate(X,Z)
      ctx.beginPath()
      for(const [a,b] of axis)ctx.lineTo(a,b)
      ctx.lineJoin='round'
      ctx.lineCap='butt'
      for(const [width,tone] of [[8.2,'#998478'],[7.6,'#bc9984'],[7.1,'#af8975']]){
        ctx.strokeStyle=tone
        ctx.lineWidth=width
        ctx.stroke()
      }
    }
    points.forEach(([x,z],n)=>{
      if(!covers(plaza,[x,z]))return
      const cell=data.cells.get(Math.floor(x/128)+','+Math.floor(z/128))
      const id=n===9?'q65860603':'q65860603-'+n
      if(!cell||cell.sites.some(s=>s.id===id||s.type==='plaque'&&Math.hypot(s.x-x,s.z-z)<.8))return
      const name=plaques[n][2]
      cell.sites.push({...handmade,kind:'monument',type:'plaque',id,x,z,name,draw:bronze})
      ;(cell.outdoorAreas??=[]).push((a,b,feet,ground)=>Math.hypot(a-x,b-z)<2.6&&Math.abs(feet-ground)<1.4?
        n===15?'Sydney Writers Walk':'Sydney Writers Walk · '+name:null)
    })
  }
}
