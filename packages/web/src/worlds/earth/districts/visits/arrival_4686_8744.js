// Paseo de los Héroes Navales. OSM way 610099806, between the
// Rodríguez and Gárezon viewpoints in limaArt. T3 course dimensions
// inferred from the promenade paving in Wikimedia Commons, Lima_013.jpg.
const id="paseo-navales-central-walk"

export function apply(data,frame,key,i,j){
  if(i!==4686||j!==8744)return
  // Web Mercator tile coordinates of the Rodríguez viewing position.
  const x=(4686.0105090844445-frame.ox)*frame.span
  const z=(8744.887351640335-frame.oz)*frame.span
  const cell=data.cells.get(key(x,z))
  if(!cell||cell.sites.some(s=>s.id===id))return

  // The next sightline south is 0.27 m east over 2.77 m.
  // Stay within the pedestrian strip. No new walk surface or contacts.
  cell.sites.push({id,x,z,kind:"monument",coverageTier:3,draw(site,ground,{quad}){
    const c=1/Math.hypot(1,.098),s=.098*c
    const base=ground.pavingBase??ground
    function point(along,across){
      const X=x+s*along+c*across,Z=z+c*along-s*across
      return [X,base(X,Z)+.096,Z]
    }
    function course(left,right,length,offset,color){
      for(let start=-9-offset;start<9;start+=length){
        const a=Math.max(-9,start)+.008,b=Math.min(9,start+length)-.008
        if(b<=a)continue
        quad(point(a,left),point(b,left),point(b,right),point(a,right),color)
      }
    }
    for(const side of [-1,1]){
      const edge=side*.98
      course(edge-.105,edge+.105,.9,0,"#a49a90")
      const line=side*.84
      course(line-.023,line+.023,.9,0,"#756e66")
    }
    for(let col=0;col<4;col++){
      const left=-.8+col*.4
      course(left+.007,left+.393,.6,(col%2)*.3,col%3?"#ccc2b6":"#d4cbbf")
    }
  }})
}
