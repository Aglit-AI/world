// Five-metre map mask. Keep one byte per sample and discard the canvas.
const categories={
  urban:'residential commercial industrial retail railway parking airport school university hospital college pedestrian construction',
  field:'farmland farm orchard vineyard farmyard',
  grass:'grass grassland park garden recreation_ground pitch meadow village_green',
  woods:'wood forest',
  scrub:'scrub heath grassland_dry',
  sand:'sand beach dune desert',
  stone:'rock bare_rock scree shingle quarry stone gravel',
  snow:'ice glacier snow',
  water:'water wetland river lake reservoir ocean'
};
const kinds=new Map();
for(const [kind,keys] of Object.entries(categories))for(const k of keys.split(' '))kinds.set(k,kind);
const ids=['','urban','field','grass','woods','scrub','sand','stone','snow','water','rust'];
export function coverBuilder(x0,z0,span){
  const layers=ids.map(()=>[]);
  function add(layer,tags,paths){
    const kind=layer==='water'?'water':layer==='park'?'grass':
      ['landuse','landcover'].includes(layer)?kinds.get(tags.subclass)||kinds.get(tags.class):null;
    if(kind)layers[ids.indexOf(kind)].push(paths);
  }
  function finish(names){
    const size=Math.ceil(span/5),canvas=document.createElement('canvas');
    canvas.width=canvas.height=size;
    const ctx=canvas.getContext('2d');
    ctx.scale(size/span,size/span);ctx.translate(-x0,-z0);
    const red=names.some(([name])=>/red (rock|cliff|mesa|canyon|sandstone)|roche rouge|roca roja|赤岩|丹霞/i.test(name));
    for(let i=1;i<layers.length;i++){
      ctx.fillStyle='rgb('+i*20+',0,0)';
      for(const paths of layers[i]){
        ctx.beginPath();
        for(const ring of paths){
          ctx.moveTo(...ring[0]);
          for(let j=1;j<ring.length;j++)ctx.lineTo(...ring[j]);
          ctx.closePath();
        }
        ctx.fill('evenodd');
      }
    }
    const raw=ctx.getImageData(0,0,size,size).data,grid=new Uint8Array(size*size);
    for(let k=0;k<grid.length;k++){
      const i=Math.round(raw[k*4]/20);
      if(raw[k*4+3]>125&&Math.abs(i*20-raw[k*4])<=2)grid[k]=i===7&&red?10:i;
    }
    canvas.width=canvas.height=1;
    return {grid,size,red};
  }
  return {add,finish};
}
export function coverAt(mask,u,v){
  const {grid,size}=mask;
  return ids[grid[Math.floor(u*size)+Math.floor(v*size)*size]];
}
export const tones={
  urban:[.345,.323,.324],field:[.51,.44,.19],grass:[.22,.48,.115],woods:[.12,.29,.11],
  scrub:[.35,.39,.15],sand:[.73,.55,.31],stone:[.32,.31,.335],rust:[.55,.20,.105],
  snow:[.8,.86,.92],water:[.075,.39,.59]
};
export function outcrop(x,z,y,red,seed,tri){
  const colors=red?['#863f37','#b95d41','#d48355','#f1aa6e']:['#555566','#726c76','#928895','#b1a5a4'];
  const r=.5+seed*1.45,h=r*(.52+seed*.43);
  function point(i,level){
    const a=i*Math.PI/3+seed*9,s=r*(1-level*.28)*(.9+.15*Math.sin(3*a+seed));
    return [x+s*Math.cos(a),y+(level?h*(.8+.17*Math.sin(a)):-r*.64),z+s*Math.sin(a)*.76];
  }
  for(let i=0;i<6;i++){
    const a=point(i,0),b=point(i+1,0),c=point(i,1),d=point(i+1,1);
    tri(a,b,c,colors[i%2]);tri(b,d,c,colors[1+i%2]);
    tri(c,d,[x,y+h,z],colors[2+i%2]);
  }
}
