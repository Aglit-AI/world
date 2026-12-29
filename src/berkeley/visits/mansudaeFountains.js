// Mansudae Fountain Park. OpenFreeMap 14/13914–13915/6260.
// Metres east/south from Mansu Hill. Christophе95, October 2018,
// Jan Engelhardt, July 2019. Static sculpture and masonry studies.
// The public footbridge is part of the existing mapped street network.
export const anchor=[-237.08,957.93];
export const pools=[
  [[-282.53,963.5],[-279.29,963.96],[-277.9,957.93],[-269.08,960.25],[-269.55,961.18],[-263.05,962.57],[-263.98,969.06],[-256.09,970.45],[-250.99,972.31],[-249.14,974.16],[-246.82,978.34],[-254.7,1009.42],[-254.7,1011.74],[-253.31,1014.06],[-250.06,1015.91],[-253.31,1027.97],[-263.98,1025.19],[-268.15,1026.58],[-297.38,1018.7],[-295.06,1008.49],[-296.45,1002.46],[-296.45,993.65],[-294.13,985.76],[-291.35,980.19],[-284.85,971.85]], // 178775905
  [[-272.79,907.37],[-268.15,889.28],[-266.3,890.2],[-264.91,884.64],[-261.66,880.46],[-258.41,879.07],[-250.06,879.53],[-249.14,877.22],[-230.58,882.32],[-233.83,896.23],[-238.47,895.31],[-238.47,893.45],[-249.6,890.2],[-255.63,892.99],[-259.34,912.01]], // 178775906
  [[-189.3,973.24],[-196.72,1002.0],[-210.17,998.29],[-212.95,994.11],[-217.59,991.33],[-222.23,991.33],[-226.87,993.65],[-242.18,989.01],[-236.15,968.13],[-240.79,967.21],[-241.71,962.57],[-244.03,958.86],[-248.67,956.54],[-253.77,956.07],[-256.56,957.47],[-277.43,952.83],[-267.23,914.33],[-251.46,918.96],[-248.67,918.96],[-244.5,915.25],[-240.79,900.87],[-230.58,902.73],[-229.65,899.02],[-212.49,902.73],[-206.0,905.98],[-200.43,911.08],[-194.4,918.96],[-192.08,928.24],[-190.69,937.05],[-198.57,970.92]], // 178775908
  [[-241.71,1016.84],[-185.12,1032.61],[-195.33,1069.26],[-251.92,1053.49]], // 178775909
  [[-189.76,1003.39],[-186.05,988.08],[-180.48,981.12],[-175.84,978.34],[-173.52,980.66],[-170.28,982.05],[-167.96,981.59],[-165.17,982.05],[-169.35,999.68],[-173.06,998.29],[-174.92,1006.64]], // 178775910
];
const tau=2*Math.PI,cs=Math.cos,sn=Math.sin;
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.name='Mansudae Fountain Park · 만수대분수공원';
  let positions=[],indices=[],colours=[],seed=75905;
  const stone=0xded8ca,granite=0x968b80,marble=0xe9e6dc,dark=0x3b4c47;
  const rgb=new T.Color(),rand=()=>((seed=seed*16807%2147483647)/2147483647);
  function vertex([x,y,z],c,light=1){
    positions.push(x,y,z);rgb.setHex(c).multiplyScalar(light);
    colours.push(rgb.r,rgb.g,rgb.b);return positions.length/3-1;
  }
  function quad(a,b,c,d,tint){
    const i=vertex(a,tint);vertex(b,tint);vertex(c,tint);vertex(d,tint);
    indices.push(i,i+1,i+2,i,i+2,i+3);
  }
  function batch(material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(positions,3));
    g.setAttribute('color',new T.Float32BufferAttribute(colours,3));
    g.setIndex(indices);g.computeVertexNormals();
    const mesh=new T.Mesh(g,material);mesh.receiveShadow=true;root.add(mesh);
    positions=[];indices=[];colours=[];
    return mesh;
  }
  function polygon(points,h,tint){
    const p=points.map(([x,z])=>new T.Vector2(x,z));
    const offset=positions.length/3;
    for(const [x,z] of points)vertex([x,h,z],tint);
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(p,[]))indices.push(offset+a,offset+c,offset+b);
  }
  // Individual stone blocks on the surveyed lines, with a bevelled lip
  // and low, segmented contacts. Leave both bridge ends unobstructed.
  for(const pool of pools){
    for(let i=0;i<pool.length;i++){
      const [x,z]=pool[i],[e,n]=pool[(i+1)%pool.length],dx=e-x,dz=n-z;
      const d=Math.hypot(dx,dz),N=Math.ceil(d/1.22);
      const p=(t,l,y)=>[x+t*dx+dz*l/d,y,z+t*dz-dx*l/d];
      const gate=(x,z)=>Math.hypot(x+253.77,z-915.25)<2.1||Math.hypot(x+265.37,z-958.39)<2.1;
      for(let j=0;j<N;j++){
        const a=j/N,b=(j+1)/N;
        const [u,,v]=p((a+b)/2,0,0);
        if(gate(u,v))continue;
        const h=.415;
        for(const l of [-1,1]){
          quad(p(a,.26*l,-.17),p(b,.26*l,-.17),p(b,.26*l,h),p(a,.26*l,h),granite);
          quad(p(a,.26*l,h),p(b,.26*l,h),p(b,.21*l,.475),p(a,.21*l,.475),stone);
        }
        quad(p(a,-.21,.475),p(b,-.21,.475),p(b,.21,.475),p(a,.21,.475),j%3?stone:0xc8c2b7);
        quad(p(a,-.21,.478),p(a+.011,-.21,.478),p(a+.011,.21,.478),p(a,.21,.478),granite);
      }
      const segments=Math.ceil(d/4);
      for(let j=0;j<segments;j++){
        const [u,,v]=p((j+.5)/segments,0,0);
        if(!gate(u,v))blocks.push([u,v,d/segments+.04,.52,Math.atan2(-dz,dx),-.15,.475]);
      }
    }
  }
  // The park's broad paving links the separate pools. Leave existing
  // streets, lawns and the north garden outside the paved apron.
  polygon([[-275,874],[-229,878],[-197,903],[-186,928],[-184,960],
    [-162,979],[-169,1010],[-181,1030],[-193,1072],[-256,1055],
    [-250,1032],[-301,1023],[-297,980],[-286,955]],.063,0xbbb7ad);
  batch(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  // Subdivide the mapped concave surface, retaining the real edge and
  // matching shared midpoints when subdividing the longest edge.
  for(const pool of pools){
    const grid=new Map();
    function water(x,z){
      const key=Math.round(x*100)*200000+Math.round(z*100);
      if(grid.has(key))return grid.get(key);
      const w=.56*sn(1.74*x+.96*z)+.28*cs(1.17*z-.36*x)+.16*sn(3*x);
      const k=vertex([x,.245+.029*w,z],0x537d79,1+w*.077);
      grid.set(key,k);return k;
    }
    function tri(a,b,c){
      const sq=(p,q)=>(p[0]-q[0])**2+(p[1]-q[1])**2;
      const d=sq(a,b),e=sq(b,c),f=sq(c,a);
      if(Math.max(d,e,f)<(coarse?19:5.4)){indices.push(water(...a),water(...c),water(...b));return}
      if(e>d&&e>=f)return tri(b,c,a);
      if(f>d&&f>e)return tri(c,a,b);
      const m=[(a[0]+b[0])*.5,(a[1]+b[1])*.5];
      tri(a,m,c);tri(m,b,c);
    }
    for(const [a,b,c] of T.ShapeUtils.triangulateShape(pool.map(([x,z])=>new T.Vector2(x,z)),[]))tri(pool[a],pool[b],pool[c]);
  }
  batch(new T.MeshPhongMaterial({vertexColors:true,specular:0xa8c6c9,shininess:52}));

  // Snow Falls. Overall count from Uri Tours, four radial groups on the
  // aerial plan. Poses, tier heights and individual placements estimated.
  const cx=-271.87,cz=996.43;
  function relief(rows,tint,n=coarse?8:12){
    const first=positions.length/3;
    for(const [x,y,z,w,d,flute=0] of rows){
      for(let j=0;j<n;j++){
        const a=j*tau/n,k=1+flute*cs(5*a+.6*y);
        const i=vertex([x+w*sn(a)*k,y,z+d*cs(a)*k],tint,.97+.036*cs(a*4));
        if(i>=first+n){
          const b=j===n-1?i-n+1:i+1;indices.push(i-n,b-n,b,i-n,b,i);
        }
      }
    }
    const last=positions.length/3-n;
    for(let j=1;j<n-1;j++)indices.push(first,first+j+1,first+j,last,last+j,last+j+1);
  }
  function run(a,b,r,s,tint,n=7){
    const start=positions.length/3;
    const d=new T.Vector3(...b).sub(new T.Vector3(...a)).normalize();
    const u=d.clone().cross(Math.abs(d.y)<.95?new T.Vector3(0,1,0):new T.Vector3(1,0,0)).normalize();
    const v=d.clone().cross(u);
    for(const [p,w] of [[a,r],[b,s]])for(let i=0;i<n;i++){
      const t=tau*i/n;
      vertex([p[0]+w*(u.x*cs(t)+v.x*sn(t)),p[1]+w*(u.y*cs(t)+v.y*sn(t)),p[2]+w*(u.z*cs(t)+v.z*sn(t))],tint);
    }
    for(let i=0;i<n;i++){
      const j=start+i,k=start+(i+1)%n;
      indices.push(j,k,k+n,k+n,j+n,j);
    }
  }
  function casting(x,z,h,s,a,arm,twist){
    const p=(u,y,v)=>[x+(u*cs(a)+v*sn(a))*s,h+y*s,z+(v*cs(a)-u*sn(a))*s];
    const form=(r,c=marble,n)=>relief(r.map(([u,y,v,w,d,f])=>[...p(u,y,v),w*s,d*s,f]),c,n);
    const drift=twist*.23;
    form([[drift,0,-.18,.98,.91,.09],[drift*.95,.28,-.14,.87,.87,.12],
      [drift*.84,.81,-.07,.69,.68,.1],[drift*.56,1.37,0,.49,.43,.08],
      [0,1.76,0,.36,.31,.04],[0,2.07,.03,.37,.28],
      [-drift*.37,2.41,.04,.45,.24],[-drift*.5,2.58,.06,.25,.2],[-drift*.5,2.71,.05,.12,.13]],marble,coarse?12:20);
    const q=-drift*.5;
    form([[q,2.65,.14,.103,.1],[q,2.73,.12,.17,.17],[q,2.91,.07,.21,.21],[q,3.04,.03,.19,.18],[q,3.13,.025,.1,.12]]);
    form([[q,2.83,-.115,.15,.11],[q,3.04,-.064,.222,.191],[q,3.16,-.048,.096,.126]],0xd5d3c9);
    for(const k of [-1,1]){
      const up=(arm===1||arm===k*2),lift=up?.74:.13*twist;
      const shoulder=p(k*.29+q,2.42,.05),elbow=p(k*.69+q,2.28+lift,.11);
      const wrist=p(k*(up?.84:1.21)+q,up?3.52:2.45+lift,.27);
      run(shoulder,elbow,.225*s,.161*s,marble);
      run(elbow,wrist,.173*s,.087*s,marble);
      run(wrist,p(k*(up?.89:1.36)+q,up?3.7:2.53+lift,.28),.087*s,.022*s,marble);
      // The loose ribbons curve below the raised sleeves.
      if(!coarse){
        let A=elbow,B=p(k*.82+q,2.25+lift,.1);
        for(let j=1;j<=7;j++){
          const t=j/7,u=q+k*(.69-.22*t+.14*sn(4*t)),y=2.28+lift-t*(1.4+lift);
          const C=p(u,y,.11-.29*t),D=p(u+k*.16*(1-.7*t),y-.1,.1-.18*t);
          quad(A,B,D,C,0xdadbd4);A=C;B=D;
        }
      }
    }
  }
  relief([[cx,.15,cz,7,7],[cx,.73,cz,6.8,6.8],[cx,.78,cz,7.18,7.18],
    [cx,1.12,cz,7.18,7.18],[cx,1.19,cz,5.61,5.61],[cx,1.58,cz,5.38,5.38],
    [cx,1.66,cz,3.6,3.6],[cx,3.14,cz,3.14,3.14],[cx,3.46,cz,2.75,2.75],
    [cx,5.33,cz,2.25,2.25],[cx,5.49,cz,2.46,2.46]],stone,48);
  blocks.push([cx,cz,11.7,11.7,0,-1,10.25]);
  for(let i=0;i<4;i++){
    const a=Math.PI/4+i*Math.PI/2,spin=i%2?1:-1;
    const at=(r,u)=>[cx+r*sn(a)+u*cs(a),cz+r*cs(a)-u*sn(a)];
    const [x,z]=at(8.8,0);
    relief([[x,.14,z,3.56,3.56],[x,.62,z,3.36,3.36],[x,.68,z,3.49,3.49],
      [x,.96,z,3.49,3.49],[x,1.12,z,3.17,3.17]],stone,24);
    blocks.push([x,z,6.45,6.45,a,-1,4.67]);
    casting(...at(1.28,0),5.45,1.22,a+.27,1,spin);
    casting(...at(3.35,.27),3.07,1.09,a-.48,2,spin);
    casting(...at(5.58,-.32),1.55,1.04,a+.65,-2,-spin);
    for(const [r,u,turn,arm] of [[7.76,1.12,1.12,2],[8.06,-1.32,-1.12,-2],[9.87,.19,.38,1],[10.55,-1.44,-.45,0]])
      casting(...at(r,u),1.11,.89,a+turn,arm,spin);
  }
  // Nested spray manifolds in the main court. The measured diameter
  // and seasonal operating schedule are unknown. Leave the jets at rest.
  for(const [x,z,r,n] of [[-224.8,938,19.1,64],[-224.8,938,12.6,48],[-224.8,938,6.6,32],[-218.5,1043,10,36]]){
    for(let i=0;i<n;i++){
      const a=i*tau/n,b=(i+1)*tau/n;
      const p=(t,h)=>[x+r*sn(t),h,z+r*cs(t)];
      run(p(a,.255),p(b,.255),.064,.064,dark,5);
      run(p(a,.25),p(a,.41),.071,.049,0x8f8b70,6);
    }
  }
  const sculpture=batch(new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x353333,shininess:24}));
  sculpture.castShadow=!coarse;
  return {root,blocks,rings};
}
