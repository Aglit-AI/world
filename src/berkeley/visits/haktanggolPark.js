// Haktanggol Fountain Park (학당골분수공원), OSM way 979562927.
// Basin 369385343, OpenFreeMap 14/13914–13915/6260. This is distinct
// from the sculptural fountain garden south of here. Local X east, Z south.
export const anchor=[-316.79,633.06];
// Garden outlines relative to basin centre, decimetres. Ordered by OSM way.
// The mapped corners retain the oblique axes through the radial courts.
const lawns=[
  [[-437,-207],[-441,-277],[-418,-309],[-381,-342],[-330,-346],[-321,-309],[-362,-258],[-390,-198]], // 369388020
  [[-131,-420],[-163,-462],[-131,-504],[-89,-523],[-52,-523],[-19,-509],[4,-490],[-10,-444],[-75,-439]], // 369388021
  [[-19,493],[4,452],[129,424],[157,466],[134,498],[111,517],[64,526],[-1,507]], // 369388022
  [[352,-45],[329,-133],[301,-189],[259,-240],[194,-295],[222,-337],[296,-277],[343,-216],[375,-156],[403,-54]], // 369388023
  [[-353,53],[-339,118],[-311,178],[-270,234],[-195,299],[-223,345],[-256,326],[-311,271],[-358,206],[-390,136],[-409,57]], // 369388024
  [[-274,39],[-237,34],[-205,118],[-182,155],[-131,196],[-154,229],[-209,182],[-242,141],[-265,90]], // 369388025
  [[273,-22],[231,-22],[217,-87],[199,-124],[171,-161],[129,-193],[148,-230],[203,-184],[231,-147],[254,-100]], // 369388026
  [[41,354],[134,331],[190,303],[236,266],[292,206],[333,238],[273,308],[217,350],[157,382],[87,405],[46,410]], // 369388027
  [[-38,-272],[-33,-235],[-126,-198],[-158,-175],[-195,-138],[-228,-156],[-186,-202],[-149,-235],[-107,-253]], // 369388028
  [[-293,-198],[-339,-230],[-274,-305],[-219,-346],[-158,-379],[-52,-407],[-47,-351],[-140,-328],[-191,-300],[-242,-263]], // 369388029
  [[36,275],[32,234],[87,220],[125,201],[157,178],[190,136],[227,155],[185,206],[148,234],[106,257]], // 369388030
  [[-251,-110],[-219,-91],[-233,-31],[-274,-35]], // 369388031
  [[199,-397],[203,-444],[241,-448],[278,-444],[315,-416],[338,-388],[343,-342],[310,-314]], // 369388032
  [[97,-253],[83,-216],[13,-235],[18,-272]], // 369388033
  [[250,108],[217,94],[231,25],[273,25]], // 369388034
  [[-423,141],[-460,173],[-502,141],[-516,94],[-511,39],[-488,-8],[-441,16],[-437,80]], // 369388035
  [[440,-8],[435,-63],[417,-138],[449,-165],[496,-119],[500,-35],[482,6]], // 369388036
  [[-298,336],[-214,391],[-214,442],[-251,447],[-302,433],[-339,410],[-353,373],[-353,336]], // 369388037
  [[-103,257],[-89,220],[-15,238],[-15,275]], // 369388038
  [[329,359],[310,317],[380,210],[426,215],[435,271],[417,322],[366,350]], // 369388039
];
const tau=2*Math.PI;
const radial=(a,r,h)=>[r*Math.sin(a),h,r*Math.cos(a)];
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.name='Haktanggol Fountain Park';
  root.position.set(anchor[0],0,anchor[1]);
  let pos=[],colors=[],idx=[],seed=718649;
  const tmp=new T.Color(),rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function vertex(p,tint,light=1){
    tmp.setHex(tint).multiplyScalar(light);
    colors.push(tmp.r,tmp.g,tmp.b);pos.push(...p);return pos.length/3-1;
  }
  function face(a,b,c,d,tint,light=1){
    const k=vertex(a,tint,light);
    vertex(b,tint,light);vertex(c,tint,light);vertex(d,tint,light);
    idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  function batch(material){
    const geometry=new T.BufferGeometry();
    geometry.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
    geometry.setIndex(idx);geometry.computeVertexNormals();
    const m=new T.Mesh(geometry,material);
    m.receiveShadow=true;root.add(m);pos=[];colors=[];idx=[];
  }
  // Basin's measured polygon area is 903 m². Its 16 survey vertices
  // straddle the tile seam and average 17.15 m from the centre.
  function ring(r,h,R,H,n,col,seam=0){
    for(let j=0;j<n;j++){
      const a=j*tau/n,b=(j+1)*tau/n-seam;
      face(radial(a,r,h),radial(b,r,h),radial(b,R,H),radial(a,R,H),col,.96+.08*rand());
    }
  }
  // Estimated shallow stone coping and shoulder outside the mapped water.
  ring(17.97,-.27,17.97,.13,120,0xaa9d8c);
  ring(17.97,.13,17.72,.13,120,0xbab2a3);
  ring(17.72,.13,17.68,.38,120,0x927f6e);
  ring(17.68,.38,17.78,.41,120,0xd8d0bf);
  ring(17.78,.41,17.78,.55,120,0xcac2b1);
  ring(17.78,.55,17.12,.55,120,0x897d6e);
  ring(17.78,.554,17.12,.554,120,0xe3dbc8,.0011);
  ring(17.12,.55,17.12,.14,120,0x8e917e);
  // Flush perimeter stones terminate before the existing circular footway.
  for(let i=0;i<3;i++)ring(18.59+i*.61,.048,18+i*.61,.048,120,0xc5bcae,.0008);
  // Tangent contacts leave a basin floor below the lip and no square corners.
  for(let i=0;i<48;i++){
    const a=tau*i/48,[x,,z]=radial(a,17.45,0);
    blocks.push([anchor[0]+x,anchor[1]+z,2.34,.71,a,-.8,.554]);
  }
  // Pale court interrupted by the surveyed planting islands. Four ochre
  // junctions and the narrow inlaid spokes are visible from overhead.
  ring(55.65,.071,19.83,.071,192,0xcac9c1);
  ring(55.65,.071,55.65,-.19,192,0xaaa79d);
  ring(31.97,.073,31.76,.073,160,0xb1a99b);
  ring(32.62,.073,32.46,.073,160,0xbab2a6);
  function roundel(x,z,r,colour){
    const n=coarse?40:72;
    function p(a,r,h){return [x+r*Math.sin(a),h,z+r*Math.cos(a)]}
    for(let i=0;i<n;i++){
      const a=tau*i/n,b=tau*(i+1)/n;
      const k=vertex(p(0,0,.126),colour);
      vertex(p(a,r,.126),colour);
      vertex(p(b,r,.126),colour);
      idx.push(k,k+1,k+2);
      face(p(a,r,.134),p(b,r,.134),p(b,r-.19,.134),p(a,r-.19,.134),0xd9c6a2);
      face(p(a,r,.134),p(a,r,.074),p(b,r,.074),p(b,r,.134),0x998874);
    }
  }
  // Four smaller dark circular features have uncertain height and purpose.
  // Register only the visible pads without speculative structural details.
  // OSM 369385940, 952, 948, 944, 942, 951, 950, 955 (shared prefix 369385).
  const courts=[
    [8.8,-42.6,6.48],[41.6,11,6.47],[-10.7,43.3,6.24],[-43.5,-9.9,6.5],
    [43.5,-27.7,2.64],[26.8,45.5,2.31],[-28.5,-44.6,2.99],[-45.4,28.5,2.61]
  ];
  for(const [x,z,r] of courts){
    roundel(x,z,r,r>5?0xc7a170:0x686457);
    if(r<5||x< -30)continue;
    const a=Math.atan2(x,z);
    function tile(d,w){
      const p=(u,v)=>[(d+u)*Math.sin(a)+v*Math.cos(a),.087,(d+u)*Math.cos(a)-v*Math.sin(a)];
      face(p(w,w),p(-w,w),p(-w,-w),p(w,-w),0xb69a7b);
    }
    for(let j=0;j<6;j++)tile(20.96+j*2.84,.68);
    for(let j=0;j<2;j++)tile(52+j*2.24,.62);
  }
  // The concentric gardens use the surveyed outlines rather than copying
  // one petal around the centre. The species are unidentified.
  for(const bed of lawns){
    const contour=bed.map(([x,z])=>new T.Vector2(x/10,z/10));
    const triangles=T.ShapeUtils.triangulateShape(contour,[]);
    const grass=[0x719346,0x7e9e53,0x77964c,0x86a156][Math.floor(rand()*4)];
    for(const [a,b,c] of triangles){
      const k=pos.length/3,grade=.96+.07*rand();
      for(const p of [contour[a],contour[c],contour[b]])vertex([p.x,.094,p.y],grass,grade);
      idx.push(k,k+1,k+2);
    }
    // Use a thin coping on the surveyed line, bevelled toward the lawn.
    const poly=contour.map(({x,y})=>[x,y]);
    if(T.ShapeUtils.isClockWise(contour))poly.reverse();
    const edge=poly.map(([x,z],j)=>{
      const [l,m]=poly[(j+poly.length-1)%poly.length],[r,s]=poly[(j+1)%poly.length];
      const d=Math.hypot(r-l,s-m);
      return [x-.155*(s-m)/d,z+.155*(r-l)/d];
    });
    for(let j=0;j<poly.length;j++){
      const k=(j+1)%poly.length,[x,z]=poly[j],[u,v]=poly[k],[X,Z]=edge[j],[U,V]=edge[k];
      face([x,-.1,z],[x,.145,z],[u,.145,v],[u,-.1,v],0x958d7e);
      face([x,.145,z],[X,.131,Z],[U,.131,V],[u,.145,v],0xd3cbb7);
      face([X,.131,Z],[X,.073,Z],[U,.073,V],[U,.131,V],0x9b927d);
    }
  }
  batch(new T.MeshLambertMaterial({vertexColors:true}));
  // Inactive ornamental water. Ripples vary in two directions and fade
  // close to the coping. No speculative sculptures or spray patterns.
  const N=coarse?80:140,M=coarse?36:72;
  const centre=vertex([0,.29,0],0x457f80);
  for(let i=1;i<=M;i++){
    const r=17.16*i/M;
    for(let j=0;j<N;j++){
      const [x,,z]=radial(j*tau/N,r,0);
      const wave=.47*Math.sin(3.4*x+2.57*z+.48*Math.sin(z))+
        .35*Math.cos(2.15*z-2.16*x)+.18*Math.sin(5.42*z+.49*x);
      const h=.29+.024*wave*Math.min(1,i/3,(M-i)/3);
      const k=vertex([x,h,z],r>16.6?0x376a6b:r>16?0x508989:0x478284,
        1+wave*.074+.026*Math.cos(z*.84-x*.66));
      const next=j===N-1?k-N+1:k+1;
      if(i===1)idx.push(centre,k,next);
      else idx.push(k,next,next-N,k,next-N,k-N);
    }
  }
  batch(new T.MeshPhongMaterial({vertexColors:true,specular:0xb2d4db,shininess:54}));
  return {root,blocks,rings};
}
