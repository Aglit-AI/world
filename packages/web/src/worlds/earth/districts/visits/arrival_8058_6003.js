// Bilbao, OpenFreeMap 20261227 / OSM contributors, z14/8058/6003.
// T3 only. Panel seams, gallery glazing and Ensanche bay rhythms inferred.
// Keep the decoded rings, setbacks, roof geometry and all contacts.
import {available, facade} from './mosqueMasonry.js'

const ashlar='#dfcfb5', bronze='#514942', slate='#455968'
function gallery(b,k){
  const {l,wall,base}=k, h=wall-base
  if(l<.65||h<1)return
  const {band}=facade(k)
  const metal=b.colour!==ashlar
  band(l/2,h-.12,l,.2,metal?'#eee6d4':bronze,.06,.14)
  if(metal){
    // Short facets share a horizontal joint at the same elevation.
    for(let y=2.4;y<h-.4;y+=2.4)band(l/2,y,l,.045,'#818687',.035,.05)
    const n=Math.min(16,Math.ceil(l/2.8))
    for(let i=1;i<n;i++)band(l*i/n,h/2,.065,h,'#e2dfce',.05,.08)
  }
  if(l<4||h<3.6||b.lift>0)return
  const width=l*.78
  band(l/2,1.86,width,2.7,slate,.05,.08)
  band(l/2,3.3,width+.3,.18,bronze,.15,.32)
  const count=Math.min(20,Math.ceil(width/2.1))
  for(let i=0;i<=count;i++)band(l*.11+width*i/count,1.86,.095,2.7,ashlar,.12,.1)
}

function ensanche(b,k){
  const {l,base,wall}=k,h=wall-base
  if(l<1||h<2)return
  const {band}=facade(k)
  band(l/2,h-.22,l,.27,'#f3dfbd',.1,.24)
  if(l<3.2||h<4)return
  const bays=Math.min(12,Math.max(1,Math.round(l/3.8)))
  const pitch=l/bays, w=Math.min(1.65,pitch*.54)
  const levels=Math.min(10,Math.max(1,Math.round((h-.55)/3.25)))
  const rise=(h-.55)/levels
  if(levels>1)band(l/2,rise,l,.24,bronze,.09,.21)
  for(let j=0;j<levels;j++){
    const y=(j+.51)*rise, tall=rise*.61
    for(let i=0;i<bays;i++){
      const a=(i+.5)*pitch, mirador=j>0&&bays>=3&&(i===0||i===bays-1)
      const width=mirador||!j?pitch*.76:w
      const out=mirador ? .2 : .06
      band(a,y,width,tall,mirador?'#567077':slate,out,2*out)
      band(a,y-tall/2,width+.18,.13,ashlar,out+.06,2*out+.12)
      if(mirador){
        band(a,y,.09,tall,ashlar,.42,.08)
        band(a,y+tall/2,width+.18,.15,bronze,.24,.5)
      }
    }
  }
}

const plaster=['#c98f71','#e1bc88','#c8b7a5','#b87860','#edd7b4']
export function apply(data,frame,key,i,j){
  if(i!==8058||j!==6003)return
  const [gx,gz]=frame.position(43.2677954,-2.9337369)
  const [fx,fz]=frame.position(43.2655149,-2.9385316)
  const stops=[[gx,gz],[fx,fz],...[
    [43.26906,-2.9330554],[43.2679311,-2.9362428],[43.2689221,-2.9371116],
    [43.2692339,-2.9363577],[43.2691907,-2.9389913],[43.2642489,-2.9343771],
    [43.2625197,-2.9248662],[43.263815,-2.9333773],[43.2636387,-2.9282953],
    [43.2697448,-2.9428071],[43.2626169,-2.9305095],[43.2675733,-2.9344315],
    [43.2677897,-2.9441155],[43.2693078,-2.9334786],[43.2680258,-2.9425659],
    [43.2693368,-2.9346063],[43.2675764,-2.9299142]
  ].map(([a,b])=>frame.position(a,b))]
  for(const cell of data.cells.values())for(const b of cell.houses){
    if(!available(b)||b.campus||b.interior||b.openings||b.glass||b.fittings||
       b.mappedPost||b.mappedCanopy||!b.rim?.length||b.size<30||b.height<3)continue
    const {x,z}=b
    if(!stops.some(([a,c])=>Math.hypot(x-a,z-c)<240))continue
    const dx=x-gx,dz=z-gz
    const titanium=dx>-112&&dx<53&&dz>-165&&dz<8&&b.height>=10
    const fine=Math.hypot(x-fx,z-fz)<85&&b.size>3500
    if(b.lift>0&&!titanium)continue
    const colour=titanium?(b.height>=25?'#d2cbbb':'#b6b8b3'):
      fine?ashlar:plaster[Math.floor(b.size)%plaster.length]
    Object.assign(b,{authored:true,protected:true,unknown:false,
      colour:fine?ashlar:b.colour||colour,tile:b.tile||(titanium?'#a9afae':fine?'#867b70':'#985e48'),
      campusArt:{wall:titanium||fine?gallery:ensanche}})
  }
}
