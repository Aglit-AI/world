// Intiwatana ridge. Local metres from OSM node 874540036, x across
// the ridge, z towards the Sacred Plaza. OpenStreetMap contributors,
// ways 1408122246, 1460877293–7302, 1460878298–8303 and 942151345–6.
// Opposing stair cuts bound each strip. Heights and returns inferred.
export const summit=[-77.4,-286.32],angle=-.574;
const c=Math.cos(angle),s=Math.sin(angle);
export function ridgePoint(x,z){
  return [summit[0]+c*x-s*z,summit[1]+s*x+c*z];
}
// Each station starts at the southern stair, sweeps west and north,
// then returns along the east face. The first and sixth pairs are
// walking centerlines. Keep the winding consistent along the turns.
const rows=[
 [[5.4,8.2],[-4.5,5],[-4.4,1],[-4.2,-8.5],[-.9,-11],[5.9,-11.6],[8.1,-11.9],[8.6,-5],[9,-1],[8.7,4.4],[8.1,10.4]],
 [[4.8,12.5],[-7.5,8.9],[-5.7,5],[-5.8,-8.2],[-4,-13],[3.1,-14.3],[10.3,-13],[10.8,-5],[11,-1],[10.7,7.3],[10.5,11.6]],
 [[4.35,16.1],[-9.6,12.6],[-7.2,5.3],[-7.4,-7.3],[-6,-15],[.3,-17],[13.6,-16],[13.1,-7],[12.9,-2.2],[12.6,8],[12.4,12.6]],
 [[5.25,21],[-11.8,18.5],[-9.2,5.7],[-8.6,-5.9],[-8,-17],[-1.3,-20.5],[15.9,-18.2],[15.4,-8],[15,-1],[14.9,6.2],[14.5,14.2]],
 [[6.1,25],[-14.6,19.5],[-10.7,5.5],[-10.4,-6.2],[-10,-19],[-.6,-24.5],[18.6,-26.2],[18,-10.8],[17.6,-2],[17.3,4.1],[16.7,15.5]],
 [[6.7,29],[-16.6,23.9],[-13,6],[-12,-7],[-12.5,-21],[.3,-29.3],[21.1,-26.3],[20.6,-12.3],[20,-2],[19.5,6.1],[18.7,17.7]],
 [[7.4,35],[-20.4,26.8],[-16,6],[-15,-8],[-14,-23],[1.4,-33.8],[23.6,-27.5],[23.2,-12],[22.3,-2],[22,7],[21.1,20]]
];
const approach=[[3.3,56.5],[1.2,50.4],[.1,41.4],[7.8,39.8]];
const descent=[[7,-38],[10.6,-38.4],[15.5,-38],[20,-34.7],[23,-30.5]];
export const ridgeRoute=[...approach,...rows.map(r=>r[0]).reverse(),[5.6,5.8],[6.6,-5.6],
  ...rows.map(r=>r[5]),...descent].map(p=>ridgePoint(...p));

function side(row,east){
  const a=row[0],b=row[5],sign=east?1:-1;
  return [[a[0]+sign*.86,a[1]],...(east?row.slice(6).reverse():row.slice(1,5)),[b[0]+sign*.86,b[1]]];
}
export const crest=[...side(rows[0],false),...side(rows[0],true).reverse()];

export function ridge(ground,triangle,stone,stairs){
  const datum=ground(...summit)+6.2;
  const blend=(a,b,t)=>a.map((v,k)=>v+(b[k]-v)*t);
  const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
  const world=p=>ridgePoint(...p);
  const base=p=>ground(...world(p));
  const level=(p,i)=>datum+(base(p)-datum)*i/6;
  const vertex=(p,y,f=1)=>{
    const [x,z]=world(p);
    return [x,y+.035,z,x/4,z/2,f];
  };
  const quad=(a,b,c,d,k)=>{triangle(a,b,c,k);triangle(c,b,d,k)};
  // Offset both sides of each landing by the same amount on adjoining
  // strips so every tread connects to the grass without a crack.
  for(let i=0;i<6;i++)for(const east of [false,true]){
    const inner=side(rows[i],east),outer=side(rows[i+1],east);
    for(let j=1;j<inner.length;j++){
      const count=Math.ceil(Math.max(dist(inner[j-1],inner[j]),dist(outer[j-1],outer[j]))/.85);
      let prior;
      for(let k=0;k<=count;k++){
        const a=blend(inner[j-1],inner[j],k/count),b=blend(outer[j-1],outer[j],k/count);
        const top=level(a,i),toe=level(b,i+1);
        const width=dist(a,b),t=Math.min(.36,.17/Math.max(width,.01));
        const front=blend(a,b,t);
        const section=[a,front].map((p,m)=>{
          const [x,z]=world(p);
          return [x,(m?Math.max(base(p),toe):top)+.035,z,dist(inner[j-1],a)/4,(m?0:(top-toe)/2),m ? .68 : 1];
        });
        const slices=i===5?12:5;
        for(let k=0;k<=slices;k++){
          const p=blend(front,b,k/slices);
          section.push(vertex(p,Math.max(base(p)+(i===5 ? .042 : 0),toe),.91+.055*Math.sin(p[0]+p[1])));
        }
        if(prior)for(let m=0;m<section.length-1;m++)if(m!==1)
          quad(prior[m],prior[m+1],section[m],section[m+1],m?0:1);
        prior=section;
      }
    }
  }
  // The irregular summit perimeter includes a gap for each stair.
  const ring=crest;
  const center=vertex([1.75,-1],datum);
  for(let i=0;i<ring.length;i++)triangle(center,vertex(ring[i],datum),vertex(ring[(i+1)%ring.length],datum),0);

  for(const j of [0,5])for(let i=0;i<6;i++){
    const a=rows[i][j],b=rows[i+1][j];
    const top=level(a,i),end=level(b,i+1);
    const n=Math.max(1,Math.ceil((top-end)/.166));
    const step=(top-end)/n;
    const at=(t,h)=>[-.86,.86].map((dx,k)=>{
      const [x,z]=blend(a,b,t);
      const p=vertex([x+dx,z],Math.max(base([x+dx,z]),h)+.009);
      p[3]=k*.43+(i%2)*.3;
      return p;
    });
    for(let m=0;m<n;m++){
      const h=top-step*m,t=m/n;
      const start=at(t,h),nose=at(t+.12/n,h-step),foot=at((m+1)/n,h-step);
      for(const k of [0,1]){
        start[k][4]=.98;start[k][5]=1.06;
        nose[k][4]=.87;nose[k][5]=.66;
        foot[k][4]=.76;
        const sideUV=(p,y,shade)=>[p[0],y,p[2],(p[0]+p[2])/5,y/2,shade];
        const low=p=>sideUV(p,ground(p[0],p[2])-.11,.64);
        for(const [u,v] of [[start[k],nose[k]],[nose[k],foot[k]]])
          stone.push(sideUV(u,u[1],.96),sideUV(v,v[1],.96),low(u),low(u),sideUV(v,v[1],.96),low(v));
      }
      quad(start[0],start[1],nose[0],nose[1],1);
      quad(nose[0],nose[1],foot[0],foot[1],1);
    }
  }
  stairs(ground,triangle,stone,[...approach,rows[6][0]].map(world),[0,2,3,4]);
  stairs(ground,triangle,stone,[rows[6][5],...descent].map(world),[0,5]);
}
