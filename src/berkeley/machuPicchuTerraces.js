import {ridge,ridgeRoute} from './machuPicchuRidge.js';

// Agricultural terraces, local east/south metres from the overlook.
// OpenStreetMap contributors, ODbL https://www.openstreetmap.org/copyright
// Ways 1460877340–43, 1460878066–68, 844863597–604, 844863581–594 and 844863605.
// Each run starts uphill. The first back edge is inferred from the path.
// The front of one tread is the next tread's back edge.
const flights=[
  [
    [[44.8,-66.2],[63,-56.5],[74,-51.5],[81,-46.6]],
    [[47.22,-70.36],[65.75,-61.73],[76.34,-57.03],[83.09,-51.03],[83.8,-50.1]],
    [[48.9,-74.26],[56.14,-72.1],[76.78,-63.34],[88.17,-57.35]],
    [[52.25,-78.64],[64.78,-74.15],[79.85,-67.88],[92.76,-61.46]],
    [[54.67,-83.5],[66.94,-79.28],[83.37,-72.69],[98.59,-64.48]],
    [[57.11,-87.91],[78.18,-80.45],[95.58,-72.84],[103.52,-68.41]],
    [[60.73,-93.31],[77.32,-87.85],[95.2,-79.92],[109.36,-72.68]],
    [[63.16,-98.55],[77.75,-93.59],[97.41,-85.43],[115.95,-76.08]],
  ],
  [
    [[120.37,-114.97],[144.42,-97.38]],
    [[122.33,-117.44],[146.89,-100.14]],
    [[124.37,-120.06],[149.01,-102.39]],
    [[126.55,-122.75],[151.77,-105.23]],
    [[129.16,-125.8],[154.17,-108.21]],
    [[130.55,-127.69],[155.54,-109.81]],
    [[132.29,-129.94],[157.44,-111.84]],
    [[134.77,-132.85],[160.19,-115.26]],
    [[136.87,-135.61],[162.71,-118.24]],
  ],
  [
    [[52.22,-143.9],[121.06,-118.5]],
    [[57.21,-147.9],[104.89,-129.51],[122.8,-120.75]],
    [[60.33,-150.29],[106.05,-132.12],[125.1,-123.73]],
    [[63.14,-152.76],[106.34,-135.75],[127.47,-126.96]],
    [[65.48,-154.83],[107.36,-138.45],[129.06,-129.11]],
    [[67.66,-156.75],[130.61,-131.22]],
    [[70.85,-159.55],[132.75,-134.11]],
    [[73.88,-162.23],[135.11,-137.33]],
    [[76.24,-164.31],[136.83,-139.64]],
    [[78.25,-166.07],[138.19,-141.51]],
    [[80.97,-168.47],[139.95,-143.88]],
    [[83.52,-170.71],[141.74,-146.32]],
    [[86.25,-173.11],[143.36,-148.51]],
    [[89.08,-175.61],[145.27,-151.1]],
    [[92.0,-178.18],[147.27,-153.83]],
    [[95.04,-180.86],[149.42,-156.74]],
  ],
];

// A single repeat for each surface, in metres. Offset the joints and vary
// both the stone outlines and their grain without one mesh per stone.
function finish(T,stone){
  const c=document.createElement('canvas');
  c.width=512;c.height=256;
  const g=c.getContext('2d');
  let seed=81973;
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  g.fillStyle=stone?'#514d40':'#8a994e';g.fillRect(0,0,512,256);
  if(stone){
    let y=0;
    for(const h of [30,38,31,27,34,33,29,34]){
      for(let x=0;x<512;){
        let w=28+Math.floor(rnd()*58);
        if(x+w>488)w=512-x;
        const light=40+Math.floor(25*rnd());
        g.fillStyle='hsl('+(33+25*rnd())+' 10% '+light+'%)';
        g.strokeStyle='rgba(39,34,21,.45)';
        g.beginPath();g.moveTo(x+1,y+3+rnd()*5);
        g.lineTo(x+6,y+1);g.lineTo(x+w-4,y+rnd()*3);
        g.lineTo(x+w-1,y+5);g.lineTo(x+w-1,y+h-6);
        g.lineTo(x+w-7,y+h-1);g.lineTo(x+4,y+h-2);
        g.lineTo(x+1,y+h-5);g.closePath();g.fill();g.stroke();
        x+=w;
      }
      y+=h;
    }
  }
  // Weathering follows the bedding of the granite. A periodic displacement
  // bends the joints together, without gaps between neighbouring stones.
  if(stone){
    const src=g.getImageData(0,0,512,256).data,dst=g.createImageData(512,256);
    const tau=2*Math.PI;
    for(let j=0;j<256;j++)for(let i=0;i<512;i++){
      const u=i*tau/512,v=j*tau/256;
      const x=(i+Math.round(3*Math.sin(v*5+u*3)+1.6*Math.sin(v*13-u*8)))&511;
      const y=(j+Math.round(4*Math.cos(u*6+v*2)+2*Math.sin(u*15-v*3)+rnd()))&255;
      const k=(j*512+i)*4,from=(y*512+x)*4;
      for(let n=0;n<4;n++)dst.data[k+n]=src[from+n];
    }
    g.putImageData(dst,0,0);
  }
  for(let i=0;i<7000;i++){
    g.fillStyle=rnd()<.5?'rgba(53,62,25,.17)':'rgba(235,225,163,.14)';
    g.fillRect(rnd()*512,rnd()*256,1+rnd()*3,1+rnd()*5);
  }
  const pixels=g.getImageData(0,0,512,256);
  for(let i=0;i<pixels.data.length;i+=4){
    const n=(rnd()-.5)*42;
    for(let j=0;j<3;j++)pixels.data[i+j]+=n;
  }
  g.putImageData(pixels,0,0);
  const map=new T.CanvasTexture(c);
  map.colorSpace=T.SRGBColorSpace;map.wrapS=map.wrapT=T.RepeatWrapping;
  return new T.MeshStandardMaterial({map,roughness:.96,side:T.DoubleSide,vertexColors:true});
}

function path(points){
  const distances=[0];
  for(let i=1;i<points.length;i++){
    const [x,z]=points[i], [a,b]=points[i-1];
    distances.push(distances[i-1]+Math.hypot(x-a,z-b));
  }
  const length=distances[distances.length-1];
  return {length,breaks:distances.map(d=>d/length),at(t){
    let k=1;
    while(k<points.length-1&&distances[k]<length*t)k++;
    const s=(length*t-distances[k-1])/(distances[k]-distances[k-1]);
    const [x,z]=points[k-1],[a,b]=points[k];
    return [x+(a-x)*s,z+(b-z)*s];
  }};
}

// The same terrain triangles carry the draw and foot samples. Tie ends
// into the slope before the adjacent stairs. Never bridge separate flights.
// OSM ways 629542954 and 844863624, through Puerta de la Ciudad.
// Interpolate the transition into a level threshold under the lintels.
const gateLine=[[-8.64,-91.87],[-7.99,-96.47],[-7.91,-99.3],[-7.91,-101.06],[-7.96,-106.5]];
// Checkpoint to the saddle. OpenStreetMap contributors, ways 42871036
// (first descent) and 363415289. The first slabs turn clear of the booth.
const returnLane=[[-89.9262,-455.9386],[-89.0888,-456.9329],[-86.4956,-457.9781]];
const boothFront=[[-89.0047,-452.2206],[-90.1707,-450.8363]];
const huayna=[[-87.5552,-453.9415],[-86.1444,-455.6165],[-86.4956,-457.9781],[-95.06,-467.76],[-106.18,-494.62],[-105.46,-498.25],[-99.8,-507.41],[-107.06,-531.24],[-119.86,-540.12],[-127.85,-545.5],[-132.27,-554.05],[-133.46,-561.85],[-126.42,-574.93],[-100.81,-609.13],[-101.2,-627.72],[-100.08,-648.42],[-100.67,-668.33]];
const huchuy=[[-106.18,-494.62],[-110.84,-502.9],[-119.42,-509.3],[-126.68,-516.27],[-134.82,-518.74],[-140.93,-519.33],[-147.18,-522.53],[-151.25,-526.89],[-154.59,-533.28],[-156.63,-536.34],[-157.06,-542.15],[-159.39,-544.91],[-164.48,-543.61],[-168.12,-538.81],[-169.71,-534.6],[-169.28,-530.38],[-170.15,-527.62],[-169.71,-521.95],[-170.0,-517.73],[-171.32,-513.66],[-173.64,-510.03],[-176.69,-510.03],[-179.46,-508.71],[-182.79,-505.81],[-186.96,-508.36],[-188.76,-511.19],[-189.05,-515.55],[-188.32,-517.3],[-188.6,-519.77]];
// OpenStreetMap contributors. Continuation of 42871036, followed by
// 629542957 uphill, 629542955 at the top and 629542956 back down.
const climb=[[-100.67,-668.33],[-92.23,-666.73],[-90.19,-675.89],[-93.65,-681.38],[-91.94,-697.04],[-90.19,-711.58],[-93.68,-723.79],[-98.92,-733.67],[-109.97,-744.14],[-109.59,-755.29],[-114.04,-764.79],[-112.87,-779.9],[-105.61,-792.41],[-106.55,-808.39],[-108.51,-818.28],[-110.69,-829.68],[-113.31,-835.36],[-120.14,-837.98],[-124.65,-855.71],[-131.05,-861.97],[-137.29,-870.1],[-141.07,-882.46],[-140.24,-891.15],[-142.23,-895.97],[-135.59,-895.8],[-133.95,-900.63],[-121.01,-884.79],[-117.52,-888.85],[-113.6,-890.31],[-126.4,-906.29],[-129.01,-913.82],[-125.44,-912.08],[-124.21,-918.55],[-117.81,-915.89],[-116.14,-918.33],[-115.85,-922.47],[-113.16,-924.76],[-113.26,-933.94],[-118.83,-940.9],[-118.69,-944.71],[-122.11,-948.27],[-113.38,-949.87],[-116.05,-953.48]];
const ascent=[[-116.05,-953.48],[-121.63,-967.44],[-120.7,-975.81],[-127.21,-989.77],[-115.34,-999.22],[-113.09,-1005.99],[-108.44,-1009.55],[-99.28,-1021.1],[-91.21,-1018.34]];
const traverse=[[-91.21,-1018.34],[-92.74,-1016.08],[-92.67,-1008.09]];
const descent=[[-92.67,-1008.09],[-95.29,-1003.58],[-89.98,-991.52],[-86.7,-984.18],[-82.55,-982.32],[-74.07,-988.35],[-70.13,-984.25],[-70.28,-974.7],[-77.9,-951.62],[-77.54,-944.75],[-84.23,-944.45],[-88.89,-950.27],[-97.03,-949.69],[-109.53,-956.27],[-116.05,-953.48]];
const mountainWays=[climb,ascent,traverse,descent];
// OpenStreetMap contributors, 1525542816 from the summit and
// 49867218 around the western flank to the junction on 42871036.
// These meet at the archaeological precinct, short of the cave itself.
const northSpur=[
  [-91.21,-1018.34],[-89.21,-1019.67],[-79.29,-1018.89],[-71.44,-1028.18],[-74.78,-1041.84],[-68.93,-1053.06],
  [-63.3,-1056.07],[-64.93,-1070.76],[-62.11,-1080.78],[-58.36,-1094.77],[-50.22,-1109.89],[-33.36,-1125.29],
  [-32.49,-1135.76],[-38.01,-1147.1],[-49.34,-1133.14],[-62.5,-1129.26],[-80.17,-1140.41],[-96.88,-1141.5],
  [-101.34,-1158.19],[-97.45,-1171.61],[-87.15,-1194.49],[-81.95,-1207.23],[-83.14,-1217.81],[-92.09,-1243.33],
  [-94.12,-1259.91],[-98.49,-1281.71],[-113.16,-1295.28],[-110.69,-1305.55],[-116.51,-1318.05],[-127.85,-1318.05],
  [-140.93,-1322.41],[-148.49,-1328.52],[-144.42,-1333.16],[-147.33,-1342.76],[-149.58,-1362.18],[-158.96,-1377.07],
  [-167.1,-1390.73],[-173.79,-1402.08],[-189.48,-1411.66],[-197.34,-1424.17],[-207.51,-1435.22],[-190.64,-1436.66],
  [-181.05,-1444.23],[-174.08,-1463.71],[-175.81,-1476.21],[-165.35,-1489.0],[-165.42,-1495.2],[-164.5,-1504.06],
  [-165.08,-1512.57]
];
// Round the acute reversal at vertex 50 around an inferred 84 cm radius.
const westTrail=[
  [-165.08,-1512.57],[-173.66,-1518.54],[-177.77,-1519.25],[-194.72,-1513.71],[-204.31,-1501.5],[-210.12,-1480.58],
  [-216.81,-1477.08],[-229.89,-1470.1],[-247.05,-1453.24],[-247.05,-1447.14],[-254.02,-1428.46],[-266.1,-1416.97],
  [-273.51,-1408.69],[-277.87,-1398.07],[-283.68,-1393.13],[-293.13,-1380.05],[-315.08,-1360.42],[-320.02,-1351.41],
  [-330.34,-1342.26],[-334.99,-1328.01],[-338.19,-1316.09],[-352.58,-1316.96],[-363.63,-1312.3],[-373.37,-1302.42],
  [-369.16,-1294.43],[-369.88,-1285.57],[-379.33,-1270.29],[-382.24,-1245.87],[-378.02,-1242.97],[-378.02,-1228.43],
  [-377.21,-1213.8],[-378.9,-1196.01],[-375.12,-1180.61],[-364.94,-1169.26],[-360.15,-1153.28],[-350.11,-1141.94],
  [-335.72,-1123.91],[-335.72,-1116.93],[-331.58,-1088.79],[-334.26,-1082.05],[-332.09,-1070.13],[-327.0,-1062.86],
  [-317.55,-1045.7],[-309.99,-1042.51],[-302.87,-1044.84],[-298.94,-1041.05],[-295.74,-1033.49],[-291.09,-1028.26],
  [-277.57,-1017.65],[-262.02,-1022.88],[-248.76,-1019.203],[-248.548,-1019.11],[-248.368,-1018.964],[-248.236,-1018.773],
  [-248.16,-1018.554],[-248.148,-1018.322],[-248.199,-1018.096],[-248.31,-1017.893],[-248.473,-1017.727],[-248.675,-1017.613],
  [-248.9,-1017.558],[-261.73,-1016.25],[-250.96,-1003.98],[-250.25,-980.14],[-243.85,-955.57],[-241.96,-950.34],
  [-241.96,-945.69],[-242.4,-939.3],[-237.74,-932.03],[-231.93,-931.31],[-226.12,-932.32],[-216.08,-925.63],
  [-219.43,-922.87],[-225.1,-924.18],[-223.5,-920.54],[-217.69,-917.93],[-220.01,-914.88],[-213.04,-912.55],
  [-202.86,-910.66],[-202.71,-883.18],[-189.04,-879.84],[-179.89,-875.91],[-176.54,-869.08],[-168.4,-862.83],
  [-159.39,-862.69],[-150.15,-858.49],[-136.57,-838.67],[-125.38,-834.05],[-110.69,-829.68]
];
// Estimated approach inside OSM 363418345 between the mapped
// trail junction and the platform below cave entrance 3675805305.
const cavePath=[
  [-165.08,-1512.57],[-163.1,-1521.5],[-161.8,-1530.7],[-157.7,-1541.4],
  [-153.2,-1550.8],[-152.9,-1559.7],[-152.1795,-1568.0186],[-148.8683,-1573.164],
  [-144.9105,-1577.6835],[-140.9297,-1580.7889],[-138.6325,-1580.8615]
];
export function terraces(T,world,X,Z,base,cavern=false){
  const trails=cavern?[...mountainWays,northSpur,westTrail,cavePath]:mountainWays;
  const bins=new Map(),batches=[[],[]];
  const key=(x,z)=>Math.floor(x/4)+256*Math.floor(z/4);
  function triangle(a,b,c,face){
    const dx=b[0]-a[0],dz=b[2]-a[2],ex=c[0]-a[0],ez=c[2]-a[2];
    const det=dx*ez-dz*ex;
    if(Math.abs(det)<1e-7)return;
    const tri=[a,b,c,dx,dz,ex,ez,1/det];
    const xs=[a[0],b[0],c[0]],zs=[a[2],b[2],c[2]];
    for(let x=Math.floor(Math.min(...xs)/4);x<=Math.floor(Math.max(...xs)/4);x++)
      for(let z=Math.floor(Math.min(...zs)/4);z<=Math.floor(Math.max(...zs)/4);z++){
        const id=x+256*z;
        if(!bins.has(id))bins.set(id,[]);
        bins.get(id).push(tri);
      }
    batches[face].push(a,...(det<0?[b,c]:[c,b]));
  }
  const ground=(x,z)=>base(X+x,Z+z);
  for(const flight of flights){
    const edges=flight.map(path);
    const n=Math.ceil(Math.max(...edges.map(e=>e.length))/1.1);
    const stations=[...new Set([...edges.flatMap(e=>e.breaks),...Array.from({length:n+1},(_,i)=>i/n)])].sort((a,b)=>a-b);
    for(let row=1;row<edges.length;row++){
      const back=edges[row-1],front=edges[row];
      let previous;
      for(const t of stations){
        const [a,b]=back.at(t),[x,z]=front.at(t);
        const width=Math.hypot(x-a,z-b);
        const toe=ground(x,z),rear=ground(a,b);
        const fade=Math.min(1,Math.min(t,1-t)*front.length/2.4);
        const rise=Math.min(3.1,Math.max(.12,rear-toe-.045))*fade;
        const inset=Math.min(.22*width,.09+.12*rise);
        const strip=[];
        for(const s of [0,.33,.66,1]){
          const u=s*(1-inset/width),px=a+u*(x-a),pz=b+u*(z-b);
          const y=rear+(toe+rise-rear)*s;
          strip.push([px,Math.max(ground(px,pz),y)+.035,pz,px/4,pz/2,.93+.065*Math.sin(t*25+row)]);
        }
        const [lx,ly,lz]=strip[3],v=front.length*t/4+row*.37;
        strip.push([lx,ly,lz,v,(ly-toe)/2,1],[x,toe+.035,z,v,0,.74]);
        if(previous)for(const k of [0,1,2,4]){
          const face=k===4?1:0;
          triangle(previous[k],strip[k],strip[k+1],face);
          triangle(previous[k],strip[k+1],previous[k+1],face);
        }
        previous=strip;
      }
    }
  }
  stoneStairs(ground,triangle,batches[1],stairLine,[0,8,9]);
  ridge(ground,triangle,batches[1],stoneStairs);
  // Stitch both ends of the right-hand passage to the sill datum.
  const sillY=ground(-90.158,-453.2574)+.032;
  function landing(line){
    return (x,z)=>{
      const dx=x-line[0][0],dz=z-line[0][1],y=ground(x,z);
      const along=Math.abs(-.64421769*dx+.76484219*dz);
      return Math.hypot(dx,dz)>3 ? y : Math.max(y,sillY+Math.min(1,along/1.9)*(y-sillY));
    };
  }
  stoneStairs(landing(boothFront),triangle,batches[1],boothFront,[0,1],ground);
  stoneStairs(landing(returnLane),triangle,batches[1],returnLane,[0,2],ground);
  stoneStairs(landing(huayna),triangle,batches[1],huayna,[0,2,4,huayna.length-1],ground);
  stoneStairs(ground,triangle,batches[1],huchuy,[0,huchuy.length-1]);
  for(const line of trails){
    const joins=line===climb?[0,15,line.length-1]:[0,line.length-1];
    stoneStairs(ground,triangle,batches[1],line,joins);
  }
  const sill=ground(-7.91,-100.18)+.25;
  const approach=(x,z)=>{
    const y=ground(x,z),d=Math.abs(z+100.18);
    const t=Math.min(1,Math.max(0,(d-.88)/2.7));
    return Math.max(y,sill+(y-sill)*t);
  };
  stoneStairs(approach,triangle,batches[1],gateLine,[0,4],ground);
  // Casa del Guardián. The eastern wall stands on a tall retaining
  // face. Taper the west landing into the stair bend, leaving the
  // continuous flight unobstructed. Local x points along the ridgepole.
  const C=Math.cos(1.104),S=Math.sin(1.104);
  const xy=(x,z)=>[34.43+C*x-S*z,-42.58+S*x+C*z];
  const level=ground(28.11,-36.89)+.21;
  const pad=[[-4.03,-2.26],[4.03,-2.26],[4.03,4.8],[2.55,7.53],[1.9,7.02],[-4.03,3.08]];
  const point=([x,z])=>{
    const [u,v]=xy(x,z);
    const fade=Math.min(1,Math.max(0,(z-5.85)/1.16));
    return [u,level+fade*(ground(u,v)+.09-level),v,u/4,v/2,.92];
  };
  const center=point([0,2.5]);
  for(let i=0;i<pad.length;i++){
    const a=point(pad[i]),b=point(pad[(i+1)%pad.length]);
    triangle(a,b,center,0);
    const n=Math.ceil(Math.hypot(a[0]-b[0],a[2]-b[2]));
    let prev;
    for(let j=0;j<=n;j++){
      const t=j/n,x=a[0]+(b[0]-a[0])*t,z=a[2]+(b[2]-a[2])*t;
      const h=a[1]+(b[1]-a[1])*t,y=ground(x,z)-.35;
      const p=[x,h,z,j/4,0,.95],q=[x,y,z,j/4,(h-y)/2,.72];
      if(prev)batches[1].push(prev[0],p,q,prev[0],q,prev[1]);
      prev=[p,q];
    }
  }
  // Roca Funeraria, OSM node 13198843223. The DEM misses the small
  // grassy bench. Blend to both existing lanes without moving their edges.
  const fx=27.55,fz=-29.04,bench=ground(fx+.45,fz+1.47)+.05;
  const green=(x,z,y)=>[x,y,z,x/4,z/2,.96];
  const hub=green(fx,fz,bench);
  function bank(j){
    const a=j*Math.PI/20,c=Math.cos(a),s=Math.sin(a);
    const rows=[];
    for(let k=0;k<=5;k++){
      const t=k/5,run=2.28+(3.78-2.28)*t;
      const along=c*(run+3.35*t),cross=s*run;
      const x=fx+.707107*(along+cross),z=fz+.707107*(cross-along);
      const y=ground(x,z),f=t*(.84+.16*t);
      rows.push(green(x,z,bench+(y-.085-bench)*f));
    }
    return rows;
  }
  let last=bank(0);
  for(let j=1;j<=40;j++){
    const row=bank(j);
    triangle(hub,last[0],row[0],0);
    for(let k=1;k<row.length;k++){
      triangle(last[k-1],row[k-1],row[k],0);
      triangle(last[k-1],row[k],last[k],0);
    }
    last=row;
  }
  const group=new T.Group();
  group.name='machu-picchu-terraces';
  group.position.set(X,0,Z);
  for(const [index,batch] of batches.entries()){
    const pos=[],uv=[],color=[];
    for(const [x,y,z,u,v,f,m=0] of batch){
      pos.push(x,y,z);uv.push(u,v);color.push(f*(1-1.55*m),f*(1-.58*m),f*(1-2.43*m));
    }
    const geo=new T.BufferGeometry();
    geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));
    geo.setAttribute('color',new T.Float32BufferAttribute(color,3));
    geo.computeVertexNormals();
    const mesh=new T.Mesh(geo,finish(T,index===1));
    mesh.receiveShadow=true;mesh.castShadow=index===1;
    group.add(mesh);
  }
  world.add(group);
  return {X,Z,cutPath(ctx,left,top,right,bottom){
    const upper=right>=X-17&&left<=X+65&&bottom>=Z-104&&top<=Z+6;
    const hill=right>=X-100&&left<=X-40&&bottom>=Z-330&&top<=Z-237;
    const gate=right>=X-11&&left<=X-6&&bottom>=Z-108&&top<=Z-90;
    const north=right>=X-386&&left<=X-29&&bottom>=Z-1590&&top<=Z-449;
    if(!upper&&!hill&&!gate&&!north)return;
    ctx.save();
    ctx.globalCompositeOperation='destination-out';
    ctx.lineWidth=3.2;ctx.lineJoin='round';ctx.lineCap='butt';
    ctx.beginPath();
    for(const line of [upper&&stairLine,hill&&ridgeRoute,gate&&gateLine,north&&boothFront,north&&returnLane,north&&huayna,north&&huchuy,...(north?trails:[])])if(line){
      ctx.moveTo(line[0][0]+X,line[0][1]+Z);
      for(const [x,z] of line.slice(1))ctx.lineTo(x+X,z+Z);
    }
    ctx.stroke();
    ctx.restore();
  },height(u,v,y){
    const x=u-X,z=v-Z;
    if(x< -386||x>164||z< -1590||z>6)return y;
    const list=bins.get(key(x,z));
    if(list)for(const [a,b,c,dx,dz,ex,ez,inv] of list){
      const px=x-a[0],pz=z-a[2];
      const s=(px*ez-pz*ex)*inv,t=(dx*pz-dz*px)*inv;
      if(s>=-1e-7&&t>=-1e-7&&s+t<=1.0000001)
        return Math.max(y,a[1]+s*(b[1]-a[1])+t*(c[1]-a[1]));
    }
    return y;
  },dispose(){
    world.remove(group);
    for(const mesh of group.children){
      mesh.geometry.dispose();mesh.material.map.dispose();mesh.material.dispose();
    }
  }};
}

// Rock stairs, OSM ways 23804429, 629542952, 844863659 (same origin).
// Their shared nodes are continuous bends. Width, stone divisions and
// rise are inferred. Keep the fork at the terrace head open on both sides.
const stairLine=[
  [-13.96,3.80],[-10.28,-6.29],[2.10,-18.65],[15.05,-23.96],
  [28.11,-36.89],[29.34,-47.50],[35.62,-53.19],[37.15,-61.04],
  [43.43,-67.18],[62.15,-101.89]
];
function stoneStairs(ground,triangle,stone,stairLine,joins,bed=ground){
  const wild=stairLine===northSpur||stairLine===westTrail||stairLine===cavePath;
  const upper=wild||mountainWays.includes(stairLine);
  const north=upper||stairLine===huayna||stairLine===huchuy||stairLine===boothFront||stairLine===returnLane;

  const spans=stairLine.slice(1).map(([x,z],i)=>{
    const [a,b]=stairLine[i],length=Math.hypot(x-a,z-b);
    return {length,nx:(b-z)/length,nz:(x-a)/length};
  });
  // Intersect the two offset edges at each bend to avoid triangular
  // holes or doubled treads at the turns.
  const sides=stairLine.map(([x,z],i)=>{
    const a=spans[i-1]??spans[i],b=spans[i]??a;
    // The mapped Huayna flight narrows to one metre beyond the fork.
    const half=upper||stairLine===huayna&&i>4 ? .5 : north ? .61 : .79;
    const k=half/(1+a.nx*b.nx+a.nz*b.nz);
    return [-1,0,1].map(s=>[x+s*k*(a.nx+b.nx),z+s*k*(a.nz+b.nz)]);
  });
  let slab=0;
  const quad=(a,b,c,d)=>{triangle(a,b,c,1);triangle(b,d,c,1)};
  for(let i=0;i<spans.length;i++){
    const length=spans[i].length;
    const sample=t=>{
      const row=sides[i].map(([x,z],j)=>{
        const [u,v]=sides[i+1][j];
        x+=(u-x)*t;z+=(v-z)*t;
        return [x,ground(x,z),z];
      });
      // Keep the tread level across its width. At the ends and fork,
      // taper to meet the grade of the incoming paths.
      const crest=Math.max(...row.map(p=>p[1]));
      const blend=Math.min(1,...joins.map(k=>Math.hypot(
        row[1][0]-stairLine[k][0],row[1][2]-stairLine[k][1])/(north?4.25:2.4)));
      for(const p of row)p[1]+=(crest-p[1])*blend;
      return row;
    };
    // Subdivide locally so a steep section gets short steps and the
    // flatter parts of the same flight retain long stone landings.
    const cuts=[0];
    const count=Math.ceil(length/1.1);
    for(let k=0;k<count;k++){
      const a=sample(k/count),b=sample((k+1)/count);
      const rise=Math.max(...a.map((p,j)=>Math.abs(p[1]-b[j][1])));
      const steps=Math.max(1,Math.ceil(rise/(upper ? .158 : north ? .143 : stairLine===gateLine ? .135 : .185)));
      if(upper||stairLine===huchuy){
        // A short terrain diagonal at a hairpin can be steeper than
        // the 1 m average. Bound both outside edges of each riser.
        const split=(from,to,left,right,depth)=>{
          const mid=(from+to)/2,center=sample(mid);
          const dy=Math.max(...left.map((p,j)=>Math.max(p[1],center[j][1],right[j][1])-Math.min(p[1],center[j][1],right[j][1])));
          if(dy>.167&&depth<5){
            split(from,mid,left,center,depth+1);
            split(mid,to,center,right,depth+1);
          }else cuts.push(to);
        };
        let prev=a;
        for(let n=1;n<=steps;n++){
          const lo=(k+(n-1)/steps)/count,hi=(k+n/steps)/count;
          const next=n===steps?b:sample(hi);
          split(lo,hi,prev,next,0);prev=next;
        }
        continue;
      }
      for(let n=1;n<=steps;n++)cuts.push((k+n/steps)/count);
    }
    let last;
    for(let k=1;k<cuts.length;k++){
      const a=cuts[k-1],b=cuts[k],start=sample(a),end=sample(b);
      const t=Math.min(.32,.035/((b-a)*length));
      // The small battered nose is a traversable face, not a vertical
      // discontinuity. Its upper and lower edges use the same contact mesh.
      const high=start[1][1]>=end[1][1];
      const mid=sample(high?b-t*(b-a):a+t*(b-a));
      // Align the mortar seam to the nose instead of projecting a
      // continuous wall pattern across both the riser and the tread.
      const offset=(++slab*.381966)%1;
      // Rough dark granite, with moss collecting along the outside
      // edges of the shaded flights. Preserve the continuous contact row.
      const moss=wild ? .11+.08*Math.sin(i*17+slab*.28) : 0;
      for(const section of [start,mid,end]){
        const footEdge=section===(high?end:start);
        const shade=section===mid?1.07:footEdge ? .56 : .82;
        const v=section===mid ? .88 : footEdge ? .79 : .98;
        const current=section.map(([x,y,z],j)=>{
          const h=section===mid?Math.max(start[j][1],end[j][1],y):y;
          // Feather the last gate slabs into the unpaved lane.
          const lift=north?
            .09*Math.min(1,...joins.map(k=>Math.hypot(x-stairLine[k][0],z-stairLine[k][1])/3.25)):stairLine===gateLine?
            .105*Math.min(1,Math.max(0,(z+106.5)/1.6),Math.max(0,(-91.87-z)/1.6)):.105;
          return [x,h+lift,z,offset+j*.1975,v,shade*(.96+.09*Math.cos(k*3.3+i)),moss*(j===1 ? .22 : 1)];
        });
        if(last&&section!==start){
          for(let j=0;j<2;j++)quad(last[j],last[j+1],current[j],current[j+1]);
          for(const j of [0,2]){
            const p=last[j],r=current[j];
            const foot=v=>[v[0],bed(v[0],v[2])-.13,v[2],(v[0]-v[2])/5,0,.67];
            const u=foot(p),v=foot(r);
            const cap=(s,base)=>[s[0],s[1],s[2],base[3],(s[1]-base[1])/2,.87];
            const l=cap(p,u),h=cap(r,v);
            stone.push(l,u,h,h,u,v);
          }
        }
        last=current;
      }
    }

  }
}
