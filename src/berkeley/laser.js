function area(r){
  let a=0;
  for(let i=0,j=r.length-1;i<r.length;j=i++)a+=r[j][0]*r[i][1]-r[i][0]*r[j][1];
  return a/2;
}
function center(r){
  let x=0,z=0;
  for(const [u,v] of r){x+=u;z+=v}
  return [x/r.length,z/r.length];
}

// Split a closed contour at its diameter, then discard raster-scale kinks.
// Keep real folds and corners, including diagonal and non-orthogonal fronts.
function outline(r){
  let a=0,b=0,longest=0;
  for(let i=0;i<r.length;i++)for(let j=0;j<i;j++){
    const d=Math.hypot(r[i][0]-r[j][0],r[i][1]-r[j][1]);
    if(d>longest){a=j;b=i;longest=d}
  }
  const out=[];
  function simplify(i,j){
    const [x,z]=r[i%r.length],[u,v]=r[j%r.length],dx=u-x,dz=v-z;
    let error=1.85,split;
    for(let k=i+1;k<j;k++){
      const [s,t]=r[k%r.length],d=Math.abs(dx*(t-z)-dz*(s-x))/Math.hypot(dx,dz);
      if(d>error){error=d;split=k}
    }
    if(split){simplify(i,split);simplify(split,j)}
    else out.push([x,z]);
  }
  simplify(a,b);simplify(b,a+r.length);
  return out.length>=3&&Math.abs(area(out)/area(r)-1)<.09?out:r;
}

// Fit the same height field to every footprint. Work in the main wall's
// coordinate system so a diagonal building does not acquire a staircase.
function field(h,scan,inside){
  const ring=h.rim[0],{x,z}=h;
  let length=0,c=1,s=0;
  for(let i=0;i<ring.length;i++){
    const [a,b]=ring[i],[u,v]=ring[(i+1)%ring.length],l=Math.hypot(u-a,v-b);
    if(l>length){length=l;c=(u-a)/l;s=(v-b)/l}
  }
  const us=ring.map(([a,b])=>(a-x)*c+(b-z)*s),vs=ring.map(([a,b])=>(b-z)*c-(a-x)*s);
  const u=Math.min(...us),v=Math.min(...vs),w=Math.max(...us)-u,d=Math.max(...vs)-v;
  const cols=Math.ceil(w/scan.step),rows=Math.ceil(d/scan.step);
  if(cols*rows>16000||Math.min(cols,rows)<2)return;
  const at=(i,j)=>[x+(u+w*i/cols)*c-(v+d*j/rows)*s,z+(u+w*i/cols)*s+(v+d*j/rows)*c];
  const cells=new Float32Array(cols*rows).fill(-Infinity),floors=[],tops=[];
  let count=0;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const [a,b]=at(i+.5,j+.5);
    if(!inside(a,b,ring)||h.rim.some((r,n)=>n&&inside(a,b,r)))continue;
    count++;
    const col=Math.round((a-scan.cx-scan.x0)/scan.step);
    const row=Math.round((b-scan.cz-scan.z0)/scan.step);
    const y=scan.top[row]?.[col],g=scan.ground[row]?.[col];
    if(!Number.isFinite(y)||!Number.isFinite(g)){cells[j*cols+i]=NaN;continue}
    if(y-g<2.45||y-g>850)continue;
    cells[j*cols+i]=y;tops.push(y);floors.push(g);
  }
  if(tops.length<Math.max(6,count*.48))return;
  const median=values=>values.sort((a,b)=>a-b)[values.length>>1];
  const ground=median(floors);
  // Cluster horizontal roof planes. Ignore aerials, trees and small vents.
  const histogram=new Map();
  for(const y of tops){
    const k=Math.round(y);
    histogram.set(k,(histogram.get(k)||0)+1);
  }
  const peaks=[];
  for(const [k] of [...histogram].sort((a,b)=>b[1]-a[1])){
    if(peaks.some(y=>Math.abs(y-k)<3.4))continue;
    const plane=tops.filter(y=>Math.abs(y-k)<1.2);
    if(plane.length<Math.max(6,tops.length*.095))continue;
    peaks.push(median(plane));
    if(peaks.length===4)break;
  }
  peaks.sort((a,b)=>a-b);
  return {at,cells,cols,rows,ground,peaks,typical:median(tops)};
}

// Walk exposed cell edges around connected upper storeys. Fill small
// gaps in coverage only when the surrounding points agree on a plane.
function contours({cells,cols,rows,at},cut){
  const mask=new Uint8Array(cells.length),edges=new Map(),stride=cols+1;
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=j*cols+i;
    if(cells[k]===-Infinity)continue;
    let above=0,valid=0;
    for(let b=Math.max(0,j-1);b<=Math.min(rows-1,j+1);b++)
      for(let a=Math.max(0,i-1);a<=Math.min(cols-1,i+1);a++){
        const y=cells[b*cols+a];
        if(Number.isFinite(y)){valid++;if(y>=cut)above++}
      }
    if(above>=2&&above*2>=valid+(cells[k]>=cut?0:1))mask[k]=1;
  }
  function add(a,b){
    if(!edges.has(a))edges.set(a,[]);
    edges.get(a).push(b);
  }
  for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){
    const k=j*cols+i,m=j*stride+i;
    if(!mask[k])continue;
    if(!mask[k-cols])add(m,m+1);
    if(i===cols-1||!mask[k+1])add(m+1,m+stride+1);
    if(!mask[k+cols])add(m+stride+1,m+stride);
    if(!i||!mask[k-1])add(m+stride,m);
  }
  const rings=[];
  while(edges.size){
    const first=edges.keys().next().value,ring=[];
    let m=first;
    do{
      const list=edges.get(m);
      if(!list)break;
      ring.push(at(m%stride,Math.floor(m/stride)));
      const next=list.pop();
      if(!list.length)edges.delete(m);
      m=next;
    }while(m!==first);
    if(m===first&&ring.length>=4&&ring.length<640)rings.push(outline(ring));
  }
  return rings;
}

export function tiers(h,scan,inside){
  if(!scan||h.model||h.inferred||h.lift||h.size<32||h.rim[0].length>320)return [h];
  if(Math.abs(h.x-scan.cx)>-scan.x0||Math.abs(h.z-scan.cz)>-scan.z0)return [h];
  const data=field(h,scan,inside);
  if(!data)return [h];
  const {ground,peaks,typical}=data;
  const rise=Math.max(3,typical-ground);
  // A map may postdate the flight. Keep explicit heights when the two disagree.
  if((h.measured||!h.unknown)&&Math.abs(h.height-rise)>Math.max(5,h.height*.36)&&
     !peaks.some(y=>Math.abs(y-ground-h.height)<3))return [h];
  const flat=peaks.length&&(!h.shape||h.shape==='flat')&&h.size>215;
  const single={...h,surveyHeight:true,height:h.measured?h.height:rise,estimate:null,
    shape:flat?'flat':h.shape,pitched:!flat&&rise<16};
  if(!flat||peaks.length<2||h.size<420||peaks[0]-ground<2.7)return [single];
  const wings=[];
  for(let i=1;i<peaks.length;i++){
    const rings=contours(data,(peaks[i]+peaks[i-1])/2);
    for(const ring of rings){
      const size=area(ring);
      if(size<Math.max(55,h.size*.045)||size>h.size*.94)continue;
      const [x,z]=center(ring);
      const holes=rings.filter(r=>area(r)<-22&&inside(...r[0],ring));
      const previous=wings.find(w=>Math.abs(w.size-size)<size*.16&&Math.hypot(x-w.x,z-w.z)<Math.sqrt(size)*.2);
      if(previous){previous.top=peaks[i];continue}
      wings.push({x,z,size,rim:[ring,...holes],top:peaks[i]});
    }
  }
  if(!wings.length)return [single];
  const height=peaks[0]-ground;
  const result=[{...single,height,stepped:true,levels:Math.max(1,Math.round(height/3.25))}];
  for(const {x,z,rim,top,size} of wings){
    const dy=top-peaks[0];
    result.push({x,z,rim,size,stepped:true,anchor:h,lift:height,height:height+dy,
      levels:Math.max(1,Math.round(dy/3.25)),shape:'flat',pitched:false,seed:h.seed,
      colour:h.colour,glass:h.glass,tile:h.tile,metadata:h.metadata});
  }
  return result;
}
