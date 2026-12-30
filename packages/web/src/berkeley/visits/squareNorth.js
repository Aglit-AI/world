// North side of Kim Il Sung Square, Pyongyang. East/south metres
// relative to Mansu Hill. OpenFreeMap z14/13915/6260, roof heights
// in metres above the public approach. Jan Engelhardt, 16 July 2019,
// and Laika ac, January 2014. Fenestration, roof trim and colours
// estimated. No crests or inscriptions inferred from distant views.
export const anchor=[-39,1261];
const foreign=[[[-130.38,1176.88],[-124.82,1152.76],[-121.57,1153.68],[-118.32,1139.3],[-77.5,1148.58],[-78.89,1155.54],[-70.08,1157.39],[-82.14,1211.2],[-78.43,1212.13],[-82.61,1230.22],[-86.78,1229.29],[-99.77,1286.81],[-111.37,1284.5],[-112.76,1291.45],[-155.43,1281.25],[-147.08,1245.53],[-149.87,1245.07],[-134.1,1175.95]],[[-114.61,1180.12],[-91.88,1185.69],[-86.32,1161.57],[-109.05,1156.47]],[[-130.85,1249.24],[-135.49,1268.72],[-112.76,1273.83],[-108.12,1254.81]],[[-115.54,1240.43],[-116.93,1240.89],[-117.4,1243.21],[-106.26,1245.53],[-94.2,1194.5],[-97.91,1193.58],[-104.87,1225.58],[-109.05,1233.93]],[[-122.5,1205.17],[-120.64,1205.64],[-115.08,1200.53],[-112.76,1190.33],[-118.79,1188.94]],[[-128.53,1230.22],[-130.85,1239.96],[-122.03,1242.28],[-121.11,1239.96],[-123.89,1236.72],[-125.75,1230.69]]];
const components=[
  [5,[[[-86.78,1229.29],[-82.14,1211.2],[-78.43,1212.13],[-82.61,1230.22]]]], // 316470110
  [10,[[[-116.93,1179.66],[-91.88,1185.69],[-94.2,1194.5],[-118.79,1188.94]]]], // 5942983130
  [15,[[[-109.05,1156.47],[-121.57,1153.68],[-118.32,1139.3],[-77.5,1148.58],[-80.75,1162.96]]]], // 1043028010
  [15,[[[-151.72,1265.01],[-147.08,1245.53],[-130.85,1249.24],[-135.49,1268.72]]]], // 1043028010
  [17,[[[-112.76,1190.33],[-97.91,1193.58],[-103.02,1216.77],[-103.94,1207.96],[-107.19,1199.61],[-112.29,1198.68],[-115.08,1200.53]]]], // 5942983180
  [19,[[[-120.64,1205.64],[-116.93,1201.93],[-112.29,1198.68],[-107.19,1199.61],[-103.94,1207.96],[-103.02,1212.6],[-103.94,1221.41],[-106.73,1229.76],[-112.29,1237.18],[-116.93,1240.89],[-121.11,1239.96],[-123.89,1236.72],[-125.75,1230.69],[-128.53,1230.22],[-122.5,1205.17]]]], // 1079740570
  [19,[[[-130.38,1176.88],[-124.82,1152.76],[-109.05,1156.47],[-114.61,1180.12]]]], // 1079740570
  [19,[[[-122.03,1242.28],[-121.11,1239.96],[-116.93,1240.89],[-117.4,1243.21]]]], // 1079740570
  [20,[[[-149.87,1245.07],[-134.1,1175.95],[-116.93,1179.66],[-132.7,1248.78]]]], // 2033643280
  [20,[[[-108.12,1254.81],[-86.32,1161.57],[-80.75,1162.96],[-78.89,1155.54],[-70.08,1157.39],[-99.77,1286.81],[-111.37,1284.5],[-109.05,1274.75],[-112.76,1273.83]]]], // 2033643280
  [22,[[[-132.7,1248.78],[-130.85,1239.96],[-106.26,1245.53],[-108.12,1254.81]]]], // 1079748200
  [23,[[[-109.05,1274.75],[-112.76,1291.45],[-155.43,1281.25],[-151.72,1265.01]]]], // 5942983272
  [25,[[[32.43,1299.8],[-32.04,1284.03],[-12.56,1203.78],[51.92,1219.55]],[[12.02,1273.83],[11.56,1276.15],[19.91,1278.47],[31.51,1231.15],[-0.5,1223.26],[-12.1,1270.58],[-2.36,1272.9],[-2.36,1270.58],[0.43,1266.87],[5.07,1265.94],[8.78,1268.72],[9.71,1273.36]]]], // 26372890
];
const government=components[components.length-1][1];
function contains(x,z,ring){
  let inside=false;
  for(let i=0,j=ring.length-1;i<ring.length;j=i++){
    const [a,b]=ring[j],[u,v]=ring[i];
    if((z>b)!==(z>v)&&x<a+(u-a)*(z-b)/(v-b))inside=!inside;
  }
  return inside;
}
export function covers(x,z){
  if(x< -156||x>53||z<1138||z>1301)return false;
  // A courtyard shell may be keyed by the centre of its open court.
  return contains(x,z,foreign[0])||contains(x,z,government[0]);
}
export function build(T,coarse){
  const root=new T.Group(),rings=[foreign[0],government[0]],blocks=[];
  root.name='Kim Il Sung Square · north side';
  const vertices=[],indices=[],rgb=[],tint=new T.Color();
  const limestone=0xe7dfcb,light=0xf2ebd9,plaster=0xe2cc99,plinth=0xa99d8e;
  const panels=[0x465457,0x53676e,0x6c7c7d,0x515b59,0x445155,0x516467];
  function vertex(x,y,z,colour){
    tint.setHex(colour);rgb.push(tint.r,tint.g,tint.b);
    vertices.push(x,y,z);return vertices.length/3-1;
  }
  function quad(a,b,c,d,col){
    const i=vertices.length/3;
    for(const p of [a,b,c,d])vertex(p[0],p[1],p[2],col);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function wall(x,z,X,Z){
    const w=Math.hypot(x-X,z-Z),c=(X-x)/w,s=(z-Z)/w;
    const a=Math.atan2(s,c);
    const point=(u,y,v)=>[x+c*u+s*v,y,z-s*u+c*v];
    const contact=(u,v,W,D,l,h)=>{
      const [e,,n]=point(u,0,v);blocks.push([e,n,W,D,a,l,h]);
    };
    function box(u,y,v,W,H,D,col,solid=false){
      const p=(i,j,k)=>point(u+i*W*.5,y+j*H*.5,v+k*D*.5);
      const A=p(-1,-1,1),B=p(1,-1,1),C=p(1,1,1),L=p(-1,1,1);
      const E=p(-1,-1,-1),F=p(1,-1,-1),G=p(1,1,-1),K=p(-1,1,-1);
      quad(A,B,C,L,col);quad(E,A,L,K,col);quad(B,F,G,C,col);
      quad(L,C,G,K,col);quad(E,F,B,A,col);quad(F,E,K,G,col);
      if(solid)contact(u,v,W,D,y-H/2,y+H/2);
    }
    function panel(u,y,v,W,H,col){
      quad(point(u-W/2,y-H/2,v),point(u+W/2,y-H/2,v),
        point(u+W/2,y+H/2,v),point(u-W/2,y+H/2,v),col);
    }
    return {point,box,panel,contact,w};
  }
  // Use the mapped roof rings directly, including the interior courtyard.
  for(const [h,part] of components){
    const east=part===government,body=east?plaster:limestone;
    const edges=part.map(loop=>loop.map(([x,z])=>new T.Vector2(x,z)));
    const triangles=T.ShapeUtils.triangulateShape(edges[0],edges.slice(1));
    const offset=vertices.length/3;
    for(const q of edges)for(const p of q)vertex(p.x,h,p.y,east?0xb4aaa0:0x9b9d94);
    for(const [a,b,c] of triangles)indices.push(offset+a,offset+c,offset+b);
    for(let r=0;r<part.length;r++){
      const ring=part[r];
      // Outer perimeter follows clockwise order in the floor plan, so
      // local forward always points out through the window reveals.
      const loop=T.ShapeUtils.isClockWise(edges[r])===(r===0)?ring:ring.slice().reverse();
      for(let j=0;j<loop.length;j++){
        const [x,z]=loop[j],[u,v]=loop[(j+1)%loop.length];
        const {point,box,panel,contact,w}=wall(x,z,u,v);
        const front=!r&&u-x>40&&z>1260;
        const floors=h<7?1:h<12?2:h<18?4:5;
        const pitch=(h-2.1)/floors;
        const count=front?(east?19:13):Math.max(1,Math.round(w/(r?3.55:3.34)));
        const bay=w/count;
        panel(w/2,(h-8)/2,0,w,h+8,body);
        // Keep both the outside and the inward-facing court contacts.
        contact(w/2,-.39,w+.05,.78,-9,h);
        if(w<1.1)continue;
        box(w/2,.44,.045,w,.95,.13,plinth);
        box(w/2,h-.19,.05,w+.23,.54,.59,light);
        box(w/2,h-.67,.07,w+.14,.17,.34,plinth);
        box(w/2,h-.95,.033,w,.27,.21,light);
        if(w<2.1)continue;
        for(let k=0;k<count;k++){
          const q=(k+.5)*bay;
          const centre=front&&Math.abs(q-w/2)<(east?9:6.3);
          for(let f=0;f<floors;f++){
            const Y=1.05+(f+.47)*pitch;
            const W=Math.min(bay*.54,1.72),H=pitch*(east?.65:.63);
            if(centre&&f===0)continue;
            const frame=front?.195:.1;
            panel(q,Y,.032,W+.32,H+.26,light);
            panel(q,Y,.046,W+.1,H+.09,plinth);
            panel(q,Y,.058,W,H,panels[(k*7+f*3+j)%6]);
            panel(q,Y,.071,.067,H,light);
            panel(q,Y+H*.237,.074,W,.06,light);
            if(!coarse||front)box(q,Y-H*.5-.079,frame*.5,W+.37,.147,frame,light);
            if(front&&f===1)box(q,Y+H*.5+.19,.17,W+.5,.27,.35,light);
          }
          if(k&&front&&!centre)box(k*bay,1.2+(h-2.5)/2,.094,.42,h-2.5,.2,light);
        }
        if(w>12&&h>11){
          box(w/2,1+pitch,.12,w,.22,.3,light);
          box(w/2,h-1.37,.096,w,.13,.23,light);
          if(front)for(let l=.65;l<w;l+=.73)box(l,h-.91,.22,.22,.29,.29,light);
        }
        if(!front)continue;
        const m=w/2,colCount=east?8:6,span=east?23.7:17.2;
        const top=h-2.93,base=1.01;
        // Recessed entrance bays, projecting cornice, pilasters and stepped
        // parapet as seen from the square. The doors remain shut.
        for(let i=0;i<6;i++){
          const y=(i+1)*base/6;
          box(m,y-.09,1.52+(5-i)*.37,span+2.34,.18,.382,limestone,true);
        }
        box(m,base*.5,.69,span+2.34,base,1.38,limestone,true);
        for(let k=-1;k<=1;k++){
          const q=m+k*bay;
          box(q,2.55,.15,2.38,3.14,.32,plinth);
          panel(q,2.56,.322,2.09,2.87,0x453932);
          panel(q,3.55,.33,2,.66,0x596469);
          box(q,2.36,.36,.07,2.58,.06,0xa38c62);
        }
        for(let j=0;j<colCount;j++){
          const q=m+span*(j/(colCount-1)-.5);
          box(q,base+.31,.61,1.23,.62,1.21,limestone,true);
          box(q,(top+base)/2,.68,.84,top-base,.91,light,true);
          box(q,top-.41,.69,1.08,.46,1.14,limestone);
          box(q,top-.1,.69,1.36,.26,1.28,light);
          if(!coarse)for(let k=-1;k<=1;k++)panel(q+k*.215,(base+top)/2,1.14,.038,top-base-1.76,0xd2c6af);
        }
        box(m,top+.61,.72,span+2.8,1.28,1.69,limestone,true);
        box(m,top+1.31,.84,span+3.4,.26,1.92,light,true);
        box(m,h-.36,.48,span+2.65,1.71,1.38,body,true);
        box(m,h+.51,.48,span+3.25,.23,1.73,light);
        for(let k=0;k<3;k++){
          box(m,h+.97+.56*k,-.58,(span+1.2)-4.62*k,.61,2.77,limestone,true);
          box(m,h+1.27+.56*k,-.58,(span+1.7)-4.62*k,.13,3.02,light);
        }
        for(const k of [-1,1]){
          const q=m+k*(w/2-4.2);
          box(q,h+.52,-1.1,8.25,1.09,2.28,body,true);
          box(q,h+1.1,-1.1,8.59,.2,2.66,light);
        }
      }
    }
  }
  // Resolve the roofs into narrow strips in the square's own axes.
  // Even/odd spans omit the court entirely and keep every wing at its
  // mapped height rather than closing the lot with one large roof.
  const yaw=-.23,c=Math.cos(yaw),s=Math.sin(yaw);
  for(const [h,part] of components){
    const local=part.map(r=>r.map(([e,n])=>[c*e-s*n,s*e+c*n]));
    const vals=local[0].map(p=>p[1]),lo=Math.min(...vals),hi=Math.max(...vals);
    const rows=Math.ceil((hi-lo)/1.46),step=(hi-lo)/rows;
    for(let i=0;i<rows;i++){
      const z=lo+(i+.5)*step,hits=[];
      for(const ring of local)for(let j=0;j<ring.length;j++){
        const [x,v]=ring[j],[u,b]=ring[(j+1)%ring.length];
        if((v>z)!==(b>z))hits.push(x+(z-v)*(u-x)/(b-v));
      }
      hits.sort((a,b)=>a-b);
      for(let j=1;j<hits.length;j+=2){
        const x=(hits[j-1]+hits[j])/2;
        blocks.push([c*x+s*z,-s*x+c*z,hits[j]-hits[j-1],step+.009,yaw,h-.62,h]);
      }
    }
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(rgb,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  const m=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  m.castShadow=!coarse;m.receiveShadow=true;root.add(m);
  return {root,blocks,rings};
}
