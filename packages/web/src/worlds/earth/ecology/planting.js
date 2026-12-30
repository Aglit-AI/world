import {mappedName} from './plantIdentity.js';
import {mappedPalm} from '../../../berkeley/palms.js';

// Append to the existing [bbox] attribute request. Limit points separately
// so a long hedge cannot crowd out individually surveyed trees.
export const plantingQuery='node[natural~"^(tree|shrub|bush)$"];out body 192;'+
  '(way[barrier=hedge];way[natural=tree_row];);out geom 32;';

export function mappedTreeKind(t){
  const taxon=[t.genus,t.species,t['species:en'],t.taxon].join(' ');
  return mappedPalm(t)||(/\bQuercus agrifolia\b|coast live oak/i.test(taxon)?'coastOak':
    /\bSequoia sempervirens\b|coast redwood/i.test(taxon)?'redwood':
    /\bPinus\b|\bpine\b/i.test(taxon)?'pine_b':
    t.leaf_type==='needleleaved'||/\b(Picea|Abies|Pseudotsuga|Cedrus|Cupressus|spruce|fir|cedar|cypress)\b/i.test(taxon)?'needleleaf':'tree_round_a');
}

// district.js passes the fourth field to both clearance and drawing.
// Keep plain species strings for unmeasured points and vector tiles.
export function specimen(kind,t,hedge=false){
  const m=String(t.height??'').trim().match(/^(\d+(?:[.,]\d+)?)\s*(m|ft|feet|'|′)?$/i);
  const h=m&&Number(m[1].replace(',','.'))*(m[2]&&!/^m$/i.test(m[2])?.3048:1);
  const height=h>=.2&&h<=(kind==='shrub'?12:120)?h:undefined;
  const label=mappedName(t);
  // Missing cycle is unknown, distinct from a surveyed deciduous canopy.
  const evergreen=t.leaf_cycle==='deciduous'?false:t.leaf_cycle==='evergreen'?true:
    typeof t.evergreen==='boolean'?t.evergreen:t.type==='evergreen'?true:t.type==='deciduous'?false:undefined;
  return hedge||height||label||evergreen!=null?{kind,height,hedge,label,evergreen}:kind;
}
const species=value=>value?.kind??value;

// Called once per successful response. Keep only renderer rows, with stable
// array identity for unchanged blocks as overlapping windows arrive.
export function plantingIndex(){
  let cells=new Map();
  function replace(elements,frame,x,z,reach=285){
    const next=new Map(),ways=[];
    let count=0,samples=0;
    function add(u,v,plant){
      if(!Number.isFinite(u+v)||Math.abs(u-x)>reach||Math.abs(v-z)>reach)return;
      const k=Math.floor(u/128)+','+Math.floor(v/128);
      let rows=next.get(k);
      if(!rows)next.set(k,rows=[]);
      // Keep the first 40 positions. Let a crowded cell admit up to 16
      // more of the underrepresented type within the same district budget.
      const shrub=species(plant)==='shrub';
      if(rows.length>=56)return;
      let peers=0;
      for(const [a,b,,other] of rows){
        if((a-u)**2+(b-v)**2<(shrub?1:4))return;
        if((species(other)==='shrub')===shrub)peers++;
      }
      if(rows.length>=40&&peers>=16)return;
      rows.push([u,v,'mapped',plant]);
      count++;
    }
    const valid=p=>Number.isFinite(p?.lat)&&Number.isFinite(p.lon);
    for(const row of elements){
      const t=row?.tags;
      if(!t||t.building||t.indoor==='yes'||t.roof||t.location==='roof'||t.location==='rooftop'||
         t.location==='underground'||t.bridge==='yes'||t.layer&&+t.layer!==0||t.level&&+t.level!==0)continue;
      if(row.type==='node'&&valid(row)&&count<192){
        if(t.natural==='tree'||t.natural==='shrub'||t.natural==='bush')
          add(...frame.position(row.lat,row.lon),specimen(t.natural==='tree'?mappedTreeKind(t):'shrub',t));
      }else if(row.type==='way'&&ways.length<32&&row.geometry?.length<=512&&
          (t.barrier==='hedge'||t.natural==='tree_row')&&t.area!=='yes')ways.push(row);
    }
    // Carry spacing across bends. Break at missing coordinates instead of
    // drawing through gaps. A row alone cannot identify individual palms.
    // Resolve tree rows before dense hedges spend the sampling budget.
    ways.sort((a,b)=>Number(a.tags.barrier==='hedge')-Number(b.tags.barrier==='hedge'));
    for(const {tags,geometry} of ways){
      const hedge=tags.barrier==='hedge',step=hedge?1.5:8;
      const kind=hedge?'shrub':mappedPalm(tags)?'tree_round_a':mappedTreeKind(tags);
      const plant=specimen(kind,tags,hedge);
      const points=[];
      let length=0;
      function flush(){
        // Centre a whole number of shrubs on each continuous run so both
        // endpoints get coverage, even for hedges shorter than one stride.
        if(!length)return;
        const slots=hedge&&length<2?1:hedge?Math.ceil(length/step):Math.floor(length/step+.5);
        if(!slots)return;
        const spacing=hedge?length/slots:step;
        let d=(length-(slots-1)*spacing)/2;
        for(let i=1;i<points.length&&count<288&&samples<768;i++){
          const [a,b]=points[i-1],[u,v,len]=points[i];
          for(;d<len&&count<288&&samples<768;d+=spacing){
            const px=a+(u-a)*d/len,pz=b+(v-b)*d/len;
            if(Math.abs(px-x)>reach||Math.abs(pz-z)>reach)continue;
            samples++;
            add(px,pz,plant);
          }
          d-=len;
        }
      }
      for(const p of geometry){
        if(count>=288||samples>=768)break;
        const point=valid(p)&&frame.position(p.lat,p.lon);
        const prev=points.at(-1);
        const len=point&&prev?Math.hypot(point[0]-prev[0],point[1]-prev[1]):0;
        if(!point||!Number.isFinite(len)||len>2*reach){
          flush();points.length=0;length=0;
        }
        if(point&&Number.isFinite(point[0]+point[1])){
          const distance=points.length?len:0;
          points.push([point[0],point[1],distance]);
          length+=distance;
        }
      }
      flush();
    }
    for(const [k,rows] of next){
      const old=cells.get(k);
      if(old?.length===rows.length&&rows.every(([u,v,,plant],i)=>{
        const [a,b,,prior]=old[i];
        return a===u&&b===v&&species(prior)===species(plant)&&prior?.height===plant?.height&&prior?.hedge===plant?.hedge&&prior?.label===plant?.label&&prior?.evergreen===plant?.evergreen;
      }))next.set(k,old);
    }
    cells=next;
  }
  return {replace,get:k=>cells.get(k),reset:()=>cells.clear()};
}

// Merge into the base candidates before streets.js runs accepted() on all
// positions. A more specific vector species survives a generic survey point.
export function mergePlanting(base,rows){
  if(!rows)return base;
  const out=base.slice();
  for(const row of rows){
    const [x,z,,plant]=row,kind=species(plant);
    const i=out.findIndex(([a,b,h,k])=>h==='mapped'&&(species(k)==='shrub')===(kind==='shrub')&&
      (a-x)**2+(b-z)**2<1);
    if(i<0)out.push(row);
    else{
      if(out[i][3]?.spread)continue;
      // A guessed street crown cannot supply dimensions or phenology to a known tree.
      if(plant?.drawTree&&(out[i][3]?.label||species(out[i][3])!=='tree_round_a'||
        out[i][3]?.evergreen!=null||out[i][3]?.leaf_cycle||out[i][3]?.type||out[i][3]?.height))continue;
      const prior=species(out[i][3]);
      const keep=prior&&(kind==='tree_round_a'||kind==='needleleaf'&&prior==='pine_b'||
        kind==='palm'&&prior!=='tree_round_a'||!['tree_round_a','needleleaf','palm'].includes(prior));
      const prev=out[i][3];
      // An unnamed change of silhouette alone cannot carry the previous
      // tree's leaf cycle. Matching named species may change models.
      const compatible=plant.label&&prev?.label?plant.label===prev.label:kind===prior;
      const evergreen=plant.evergreen??(compatible?prev?.evergreen:undefined);
      if(!keep){
        out[i]=evergreen===plant.evergreen?row:
          [x,z,'mapped',{...(typeof plant==='object'?plant:{}),kind,evergreen}];
      }else if(plant.height||plant.hedge||plant.label||plant.evergreen!=null)
        out[i]=[x,z,'mapped',{...plant,kind:prior,label:plant.label||prev?.label,evergreen}];
    }
  }
  return out;
}
