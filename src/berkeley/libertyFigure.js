// Liberty Enlightening the World. Metres, y up from the sandals, +z toward
// the harbour. Overall scale, arm, face and tablet from NPS. Drapery, pose,
// anatomy and patina are original stylized studies, not survey geometry.
// https://www.nps.gov/stli/learn/historyculture/statue-statistics.htm
// https://commons.wikimedia.org/wiki/File:Front_view_of_Statue_of_Liberty_(cropped).jpg
import * as T from 'three';

const tau=2*Math.PI,{sin,cos,exp}=Math;
const copper=0x72b69f,verdigris=0x87c5ac,pale=0xa3d5ba,deep=0x47877d,
  recess=0x2c625e,shadow=0x1f4448,lip=0x639989,gold=0xffb53f;
const lerp=(a,b,t)=>a+(b-a)*t;
const oval=(x,y,z,w,h,d)=>[x,y,z,w,h,d];

// One indexed sculpture, smooth within each panel and hard at hems,
// with a separate light response for the gilded flame.
export function libertyFigure(parent,x,y,z,yaw){
  const vertices=[],colors=[],indices=[],temp=new T.Color();
  const add=(p,col,shade)=>{
    const i=vertices.length/3;
    vertices.push(...p);
    temp.set(col);
    const k=shade*(1+.032*sin(p[0]*6+p[1]*.8)*cos(p[2]*6)+.022*cos(p[1]*6+p[2]));
    colors.push(temp.r*k,temp.g*k,temp.b*k);
    return i;
  };
  function sheet(nx,ny,wrap,paint,fn){
    const width=wrap?nx:nx+1,first=vertices.length/3;
    for(let r=0;r<=ny;r++)for(let j=0;j<width;j++){
      const [p,k=1]=fn(j/nx,r/ny);
      add(p,paint,k);
      if(!r||(!j&&!wrap))continue;
      const b=first+r*width+j,a=j?b-1:b+width-1;
      indices.push(a-width,b-width,b,a-width,b,a);
    }
  }
  // Rings are [height, horizontal shift, forward shift, half width, half depth].
  function loft(rows,paint=copper,n=24,deform){
    sheet(n,rows.length-1,true,paint,(u,v)=>{
      const [h,a,b,w,d]=rows[Math.round(v*(rows.length-1))],t=u*tau;
      const [dx,dy,dz,k]=deform?.(t,h,v)||[0,0,0,1];
      return [[a+w*sin(t)+dx,h+dy,b+d*cos(t)+dz],k];
    });
  }
  function egg([a,h,b,w,r,d],paint,n=12){
    sheet(n,8,true,paint,(u,v)=>{
      const t=u*tau,m=(v-.5)*Math.PI;
      return [[a+w*sin(t)*cos(m),h+r*sin(m),b+d*cos(t)*cos(m)]];
    });
  }
  // A tapering ridge following a sculptor's gesture line. Each control
  // point has its own radius, so raised seams end naturally in the folds.
  function stroke(path,paint,n=7){
    const curve=new T.CatmullRomCurve3(path.map(([a,b,c])=>new T.Vector3(a,b,c)));
    // Straight crown bars and torch rails need only their end rings.
    // Short decorative curves do not need Three's default 200 arc samples.
    const segments=path.length===2?1:3,steps=(path.length-1)*segments;
    curve.arcLengthDivisions=steps*2;
    const frames=curve.computeFrenetFrames(steps,false);
    const rings=Array.from({length:steps+1},(_,i)=>{
      const j=Math.min(path.length-2,Math.floor(i/segments));
      return [curve.getPointAt(i/steps),lerp(path[j][3],path[j+1][3],i/segments-j),frames.normals[i],frames.binormals[i]];
    });
    sheet(n,steps,true,paint,(u,v)=>{
      const [center,r,a,b]=rings[Math.round(v*steps)];
      return [center.clone().addScaledVector(a,r*cos(u*tau)).addScaledVector(b,r*sin(u*tau)).toArray()];
    });
  }
  // A rotated rectangular tablet and small raised characters on its face.
  function slab(center,axes,size,paint){
    const pt=(a,b,c)=>center.map((q,i)=>q+.5*(a*axes[0][i]*size[0]+b*axes[1][i]*size[1]+c*axes[2][i]*size[2]));
    for(let j=0;j<3;j++)for(const sign of [-1,1]){
      const p=(u,v)=>pt(...[0,1,2].map(i=>i===j?sign:i===(j+1)%3?sign*(2*u-1):2*v-1));
      sheet(1,1,false,paint,(u,v)=>[p(u,v)]);
    }
  }
  // Sandals, toes, and links of the broken chain at the trailing foot.
  for(const s of [-1,1]){
    const a=s*2.24,b=s<0?.15:1;
    egg(oval(a,.42,b,1.18,.51,2.64),deep);
    egg(oval(a,.83,b,1.01,.67,2.53),verdigris);
    for(let j=0;j<5;j++)egg(oval(a+s*(j-2)*.36,.74,b+2.43-.08*j,.21,.23,.47-.04*j),copper,8);
    for(const d of [1.13,1.52])stroke([[a-1,.54,b+d,.12],[a,1.47,b+d,.15],[a+1,.54,b+d,.12]],deep);
  }
  for(let i=0;i<6;i++){
    const a=-4.8+1.42*i;
    sheet(16,6,true,deep,(u,v)=>{
      const t=tau*u,r=.37+.125*cos(v*tau),h=.125*sin(v*tau);
      const b=-4.12+.37*sin(i);
      return [[a+(.98+.125*cos(v*tau))*sin(t),.5+(i%2?h:r*cos(t)),b+(i%2?r*cos(t):h)]];
    });
  }
  // Pleated tunic, weighted on the left leg. Vary the pleat period and
  // amplitude along its length rather than revolving a single cross-section.
  const body=[[0,0,0,5.84,4.04],[.35,0,0,5.7,3.92],[1.3,.21,0,5.3,3.74],[3.4,.32,0,5,3.57],
    [6,.45,.15,4.8,3.54],[9,.52,.05,4.7,3.61],[12,.35,.08,4.82,3.72],
    [15,.12,.14,4.74,3.67],[18,.19,.12,4.37,3.45],[20,.1,.03,4.28,3.25],
    [22,-.06,0,4.12,3.19],[24,-.3,.14,4.14,3.55],[25.3,-.48,0,4.36,3.11],
    [26.4,-.91,0,4.09,2.33],[27.5,-1.27,-.14,3.16,1.83],[28.45,-1.33,-.34,2.1,1.33],
    [28.85,-1.33,-.3,.1,.08]];
  loft(body,copper,112,(t,h)=>{
    const a=t+.065*sin(t*4+h*.23)+.16*cos(h*.15+t);
    const k=sin(17*a)+.39*sin(32*a+.23*h)+.36*sin(7*a-.3*h);
    const r=(h<11?.36:.19)*k;
    return [r*sin(t),h<1?.13*(1+cos(9*t)):.18*sin(t+h*.24),r*cos(t),.84+.17*k];
  });
  // Front mantle, swept diagonally from the left shoulder. A doubled
  // selvedge curls away from the tunic, with self-shadow under the edge.
  function mantle(u,v){
    const a=-1.64+3.37*u;
    const y0=2.3+7.7*u+1.54*sin(4*u)-1.1*exp(-((u-.61)**2)*160);
    const y1=19+7.9*u+1.23*sin(1.55*u)-.89*sin(u*5.6);
    const h=lerp(y0,y1,v),s=Math.pow(v,2.3);
    const t=lerp(a,.60+.33*(u-.5),s);
    const wave=cos(38*u+2*sin(7*u)-.8*v)+.36*cos(67*u+1.2*v);
    const depth=.34*wave*(1-.68*s)+.18*cos(18*u+v);
    return [[.31+(5.12-.62*v+depth)*sin(t)-.46*s,h-.48*v,
      (4.19-.52*v+depth)*cos(t)+.22-.58*s],.95+.14*wave-.23*exp(-u*24)];
  }
  sheet(84,24,false,verdigris,mantle);
  for(const [v,col] of [[0,deep],[.009,pale]]){
    sheet(84,1,false,col,(u,t)=>{const [a,h,b]=mantle(u,v)[0];return [[a,h+.13*t,b+.045]]});
  }
  // Broad bands draw the toga across the chest and around the hip.
  const folds=[
    [[-4.98,13.45,1.1,.02],[-4.8,15.8,1.94,.32],[-3.65,18.54,3.02,.48],[-1.1,21.8,4.1,.44],[1.11,24.5,3.66,.39],[2.41,26.9,1.87,.06]],
    [[-5.16,17.9,.56,.04],[-5.03,19.45,2.05,.41],[-3.4,21.65,3.22,.63],[-.11,24.22,3.78,.48],[2.47,27.02,1.73,.11]],
    [[-5.13,18.44,.64,.04],[-4.67,20.86,2.1,.22],[-2.4,23.01,3.79,.32],[.52,25.38,3.33,.25],[2.56,26.93,1.79,.02]],
    [[-4.48,8.24,1.25,.04],[-3.3,10.5,3.51,.22],[-.43,13.3,4.36,.35],[1.36,16.98,4.17,.24],[2.2,23.8,3.23,.03]]
  ];
  folds.forEach((row,i)=>stroke(row,i===1?copper:pale,10));
  // Local medians in 2 m horizontal slices of the USGS NJ 2014 survey.
  // The raised arm reaches out over the harbor as well as up.
  loft([[24.4,-4.42,0,.1,.1],[25,-4.33,0,1.8,1.79],[27.5,-4.22,.49,1.7,1.81],
    [30,-4.09,1.74,1.31,1.35],[32,-4.03,2.68,.99,1.09],[33.8,-4.15,3.52,1.16,1.14],
    [36.3,-4.37,4.81,.86,.87],[38.65,-4.72,6.06,.79,.89]],verdigris);
  loft([[22.3,-3.86,-.21,.66,.65],[24,-4.15,-.26,1.66,1.73],[26.4,-4.66,.1,1.9,2.06],
    [28.6,-4.53,.48,1.72,1.75],[29.15,-4.54,.53,1.31,1.47]],copper,44,(t,h)=>{
    const r=.16*cos(12*t+h*.7);
    return [r*sin(t),sin(t)*.84-cos(t)*.91,r*cos(t),.97+r];
  });
  for(let i=0;i<5;i++){
    const h=25+i*.82;
    stroke([[-5.64,h-.65,-1,.05],[-6.07,h-.93,.37,.24],[-5.15,h-1.65,1.81,.28],[-3.74,h-.48,2.1,.28],[-3.14,h+.53,.62,.09]],i%2?verdigris:pale,8);
  }
  // Tablet is held against the bent left arm. Its top pitches outward.
  loft([[15.9,5.26,-.06,.09,.12],[16.42,5.13,.14,1.09,1.51],[19.1,5.02,.42,1.78,2.24],
    [21.69,4.91,.45,1.97,2.24],[24.22,3.79,.1,1.65,2.04],[26.3,2.59,.05,1.37,1.62],[27.1,2.12,0,.23,.18]],
    copper,48,(t,h)=>[.21*cos(t*11+h*.4),-.6*cos(t),.19*sin(t*11+h*.4),.9+.13*cos(t*11+h*.4)]);
  stroke([[4.45,20.97,.3,1.03],[5.71,18.45,1,1.19],[7.22,20.18,1.88,.87],[7.82,21,2.24,.67]],verdigris,16);
  const ca=cos(.46),sa=sin(.46),cc=cos(.63),ss=sin(.63);
  const axes=[[ca*cc,-sa*cc,-ss],[sa,ca,0],[ca*ss,-sa*ss,cc]];
  const book=(a,b,c)=>axes[0].map((_,i)=>[5.49,20.71,2.42][i]+a*axes[0][i]+b*axes[1][i]+c*axes[2][i]);
  slab(book(0,0,0),axes,[4.14,7.2,.68],deep);
  slab(book(0,0,.35),axes,[3.93,6.95,.09],verdigris);
  // Roman numerals in shallow relief on the tablet.
  const glyph={J:'30031323',U:'00032320',L:'000323',Y:'001220 1213',I:'1013',V:'001320',M:'0300122023',D:'03001021221303',C:'20000323',X:'0023 2003'};
  for(const [line,h] of [['JULY IV',2.6],['MDCCLXXVI',1.9]]){
    [...line].forEach((ch,i)=>{
      for(const path of (glyph[ch]||'').split(' ')){
        const pts=[];
        for(let j=0;j<path.length;j+=2)pts.push([...book((i-line.length/2)*.385+.117*Number(path[j]),h-.134*Number(path[j+1]),.421),.035]);
        if(pts.length>1)stroke(pts,deep,5);
      }
    });
  }
  egg(oval(7.7,20.37,2.55,.78,1.04,.83),copper);
  for(let i=0;i<4;i++){
    const h=20.13+.395*i,a=7.83+.18*i;
    stroke([[a-.79,h-.1,1.55,.19],[a+.08,h,2,.236],[a+.12,h+.12,2.48,.235],[a-.37,h+.29,2.81,.14]],pale);
  }
  // Neck, cheeks and jaw. Slightly flattened forehead, a distinct chin,
  // recessed eyes, high brows and long, tapered bridge of the nose.
  loft([[25,-.3,0,1.75,1.7],[27.2,.04,0,1.32,1.46],[29.6,0,.12,1.14,1.38],[30,0,.2,1.35,1.5]],copper);
  egg(oval(.03,31.65,-.82,2.22,2.86,1.86),deep,24);
  loft([[29.25,0,1.43,.22,.37],[29.46,0,.94,.89,1.24],[29.72,0,.66,1.21,1.51],
    [30.18,0,.46,1.56,1.62],[30.81,0,.36,1.74,1.78],[31.31,0,.29,1.81,1.82],
    [31.68,0,.29,1.86,1.71],[32.06,0,.29,1.87,1.87],[32.77,0,.2,1.91,1.98],
    [33.42,0,.12,1.89,1.81],[34.22,0,.1,1.44,1.47],[34.71,0,0,.12,.19]],verdigris,36,
    (t,h)=>[0,0,.17*sin(t)**2*cos(t),1+.08*cos(t)-.23*exp(-((h-31.68)**2)*15)]);
  for(const side of [-1,1]){
    const s=side;
    egg(oval(s*1.82,31.2,.11,.32,.7,.41),copper);
    stroke([[s*.22,31.85,2.19,.12],[s*.76,32.04,2.11,.15],[s*1.27,32.03,1.83,.13],[s*1.59,31.84,1.48,.03]],pale);
    stroke([[s*.32,31.59,2.06,.045],[s*.81,31.7,1.98,.129],[s*1.28,31.65,1.64,.055]],shadow);
    stroke([[s*.29,31.54,2.05,.03],[s*.8,31.48,1.97,.06],[s*1.27,31.61,1.64,.025]],pale);
    egg(oval(s*.81,31.58,1.98,.21,.114,.07),copper);
    egg(oval(s*.24,30.92,2.14,.19,.124,.16),copper);
    // Waves of hair under the circlet, parted over the brow.
    for(let i=0;i<5;i++){
      const h=33.39+.17*i,d=.13*i;
      stroke([[0,h,2.1-d,.1],[s*.76,h-.21,2.26-d,.24],[s*1.58,h-.82,1.78-d,.32],
        [s*(2.02+.09*i),h-1.33,.97-d,.28],[s*(2.04+.04*i),30.9,.37-d,.25],
        [s*1.69,29.86,-.4,.14]],i%2?copper:deep,9);
    }
    stroke([[s*1.9,31.7,-.4,.35],[s*1.98,29.7,-.63,.41],[s*2.16,28.34,-.36,.27],[s*2.41,27.17,-.38,.09]],deep);
    stroke([[0,30.38,2.16,.066],[s*.22,30.4,2.17,.079],[s*.59,30.29,2.03,.026]],lip);
  }
  loft([[30.77,0,2.18,.24,.09],[30.94,0,2.28,.27,.29],[31.14,0,2.19,.194,.29],
    [31.92,0,2.03,.16,.21],[32.11,0,2,.26,.13]],pale,12);
  stroke([[-.57,30.28,2.05,.024],[0,30.29,2.2,.042],[.57,30.28,2.05,.024]],recess);
  egg(oval(0,30.18,2.15,.41,.089,.1),verdigris);
  // Crown curves up towards the front. Twenty-five dark lights sit
  // between slender mullions. The seven rays taper in two dimensions.
  const diadem=(t,h,r)=>[r*sin(t),h+.58*cos(t),-.19+r*cos(t)];
  function rim(h,r,k,d,col){
    sheet(64,1,true,col,(u,v)=>[diadem(tau*u,lerp(h,k,v),lerp(r,d,v))]);
  }
  rim(32.98,2.39,33.26,2.52,deep);
  rim(33.26,2.56,33.42,2.58,pale);
  rim(33.4,2.47,34.41,2.59,shadow);
  for(let i=-12;i<=13;i++){
    const t=(i-.5)*.159;
    stroke([[...diadem(t,33.32,2.49),.082],[...diadem(t,34.43,2.62),.098]],verdigris,6);
  }
  rim(34.37,2.64,34.53,2.72,pale);rim(34.53,2.72,34.74,2.61,copper);
  rim(34.74,2.61,35.04,1.88,verdigris);rim(35.04,1.88,35.12,.01,deep);
  for(let i=-3;i<=3;i++){
    const t=i*Math.PI/6,a=sin(t),b=cos(t);
    const base=[a*2.39,33.15+b*1.37,-.32],tip=[a*5.52,32.84+4.8*b,-.63];
    sheet(8,1,true,verdigris,(u,v)=>{
      const r=.385*(1-v)+.025;
      return [[lerp(base[0],tip[0],v)+r*b*cos(u*tau),lerp(base[1],tip[1],v)-r*a*cos(u*tau),
        lerp(base[2],tip[2],v)+r*.64*sin(u*tau)]];
    });
  }
  // Torch handle, flared bowl, fluting, balcony, rail and hand.
  const gripStart=vertices.length;
  const torch=(rows,col)=>loft(rows.map(([h,r])=>[h,-5.24,2.36,r,r]),col,32);
  torch([[37.1,.02],[37.23,.46],[37.6,.49],[37.73,.39],[41.32,.64],[42.1,1.33],
    [42.42,1.6],[42.62,1.7],[42.76,1.59],[42.78,.02]],deep);
  for(const [h,r] of [[37.55,.55],[40.97,.67],[41.28,.82],[42.31,1.69],[42.61,1.73],[43.44,1.66]])
    torch([[h-.07,r-.09],[h,r],[h+.085,r],[h+.13,r-.09]],verdigris);
  for(let i=0;i<18;i++){
    const a=i*tau/18;
    const dot=(r,h,k)=>[-5.24+r*sin(a),h,2.36+r*cos(a),k];
    stroke([dot(.71,41.36,.048),dot(.93,41.86,.122),dot(1.41,42.23,.056)],pale,6);
    stroke([dot(1.6,42.67,.05),dot(1.6,43.45,.05)],verdigris,5);
    if(i%2===0)egg(oval(...dot(1.6,43.58,.106),.13,.106),pale,7);
  }
  torch([[42.61,1.06],[43.26,.78],[43.59,.94],[43.81,.91],[43.9,.01]],copper);
  egg(oval(-5.11,39.41,2.04,.97,1.47,.9),verdigris);
  for(let i=0;i<4;i++){
    const h=38.52+.475*i;
    stroke([[-6.01,h,.2+2,.22],[-6.01,h+.06,2.72,.26],[-5.69,h+.09,3.11,.262],
      [-5.03,h+.07,3.14,.235],[-4.69,h-.02,2.93,.15]],i%2?pale:verdigris,9);
  }
  stroke([[-4.55,38.87,2.31,.34],[-4.33,39.81,2.54,.36],[-4.59,40.51,2.97,.31],[-5.27,40.63,3.14,.19]],pale,10);
  const gilding=indices.length;
  loft([[43.74,-5.22,2.36,.47,.48],[44.06,-5.24,2.38,.86,.84],[44.58,-5.23,2.33,.91,.77],
    [45.11,-5.04,2.3,.72,.61],[45.67,-4.65,2.28,.32,.35],[46.05,-4.63,2.3,.16,.19],[46.1,-4.77,2.3,.01,.01]],gold,28,
    (t,h,v)=>[.091*sin(6*t-4*v),.23*cos(5*t-3*v)*sin(Math.PI*v),.087*cos(6*t-4*v),.93+.26*sin(6*t-4*v)]);
  for(let i=0;i<5;i++){
    const a=tau*i/5;
    stroke([[-5.24+.6*sin(a),44,2.36+.6*cos(a),.19],[-5.24+.81*sin(a),44.62,2.36+.81*cos(a),.24],
      [-5.07+.91*sin(a),45.1,2.36+.79*cos(a),.13],[-5.2+.62*sin(a),45.54+.31*sin(a),2.36+.72*cos(a),.015]],0xffdc70,9);
  }
  // The torch gallery is centred over (-4.9, 6.55) in the same frame.
  // Move the whole assembly including fingers and the gilded flame.
  for(let i=gripStart;i<vertices.length;i+=3){
    vertices[i]+=.34;vertices[i+2]+=4.19;
  }
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.setIndex(indices);geo.computeVertexNormals();
  geo.addGroup(0,gilding,0);geo.addGroup(gilding,indices.length-gilding,1);
  // A little patina-coloured fill keeps the silhouette legible under the
  // night sky like the island's floodlights. Flame retains its own warmth.
  const mats=[new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0x29574b,shininess:21,emissive:0x081712}),
    new T.MeshPhongMaterial({vertexColors:true,side:T.DoubleSide,specular:0xffcd55,shininess:24,emissive:0xe88b17})];
  // Raking illumination on the island. Use the actual surface normals so
  // folds catch the light and recesses retain their own patina at night.
  mats[0].onBeforeCompile=shader=>{
    shader.fragmentShader=shader.fragmentShader.replace('#include <emissivemap_fragment>',`
      #include <emissivemap_fragment>
      vec3 lightDirWorld = normalize(vec3(0.94,-0.32,0.18));
      float lift = max(dot(normal,mat3(viewMatrix)*lightDirWorld),0.0);
      totalEmissiveRadiance += diffuseColor.rgb * vec3(1.1,1.0,0.84) * (0.09+0.52*lift);
    `);
  };
  const mesh=new T.Mesh(geo,mats);
  mesh.name='Liberty Enlightening the World';mesh.position.set(x,y,z);mesh.rotation.y=yaw;
  mesh.castShadow=mesh.receiveShadow=true;
  geo.addEventListener('dispose',()=>mats.forEach(m=>m.dispose()));
  parent.add(mesh);
}
