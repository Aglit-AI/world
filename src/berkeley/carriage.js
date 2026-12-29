import * as T from 'three';

// One static mesh per car, with separate body and glass groups. Local +X is forward.
// A canted cab, recessed doorways and rounded eaves keep its silhouette
// readable even when the train is several blocks away.
export function carriage(cab,heavy=false){
  const positions=[],colors=[],swatches=new Map();
  function tint(hex){
    if(!swatches.has(hex))swatches.set(hex,new T.Color(hex));
    return swatches.get(hex);
  }
  function face(a,b,c,d,t,bottom=t){
    positions.push(...a,...b,...c,...a,...c,...d);
    const high=tint(t),low=tint(bottom);
    for(const q of [high,high,low,high,low,low])colors.push(q.r,q.g,q.b);
  }
  function block(x,y,z,w,h,d,color){
    const a=x-w/2,b=x+w/2,c=y+h/2,e=y-h/2,f=z-d/2,g=z+d/2;
    for(const k of [f,g])face([a,c,k],[b,c,k],[b,e,k],[a,e,k],color);
    for(const k of [a,b])face([k,c,f],[k,c,g],[k,e,g],[k,e,f],color);
    for(const k of [c,e])face([a,k,f],[b,k,f],[b,k,g],[a,k,g],color);
  }
  const windows=[];
  function pane(a,b,c,d){windows.push([a,b,c,d])}
  if(heavy)commuter(cab,face,block,pane);
  else tram(cab,face,block,pane);
  const solid=positions.length/3;
  for(const row of windows)face(...row,'#99cbe1','#395b77');
  const geo=new T.BufferGeometry();
  geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));
  geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  geo.addGroup(0,solid,0);geo.addGroup(solid,positions.length/3-solid,1);
  geo.computeVertexNormals();
  return geo;
}

// The commuter measures 25.60 x 3.00 x 4.84 m from the rail head.
// Low vestibules and the sunken saloon sit between the two bogies.
// Split the wall into spandrels and posts at build time. No opaque face
// spans an opening, including on the opposite wall viewed from a seat.
function band(panel,pane,side,start,end,top,base,z,paint,centres,width,high,low){
  panel(start,end,top,high,z,paint);
  panel(start,end,low,base,z,paint);
  let last=start;
  for(const x of centres){
    const half=(typeof width==='function'?width(x):width)*.5;
    const a=x-half,b=x+half;
    panel(last,a,high,low,z,paint);
    pane([a,high,z*side],[b,high,z*side],[b,low,z*side],[a,low,z*side]);
    last=b;
  }
  panel(last,end,high,low,z,paint);
}
function commuter(cab,face,block,pane){
  const navy='#18304e',ink='#111f35',gold='#efb84f',cream='#fff6da',pearl='#cee1e2';
  const coral='#ed5b50',ruby='#ae3743',steel='#798e9c',slate='#465770',dark='#253347';
  const back=-12.58,end=cab?10.48:12.58;
  const shoulder=[[1.47,4.24],[1.43,4.43],[1.3,4.57],[1.07,4.68],[0,4.72]];
  for(const side of [-1,1]){
    const p=(x,y,z)=>[x,y,z*side];
    function panel(a,b,top,low,z,color,shade=color){
      face(p(a,top,z),p(b,top,z),p(b,low,z),p(a,low,z),color,shade);
    }
    function ribbon(a,b,c,d,z,width,color){
      face(p(a,b,z),p(c,d,z),p(c,d-width,z),p(a,b-width,z),color);
    }
    for(let i=1;i<shoulder.length;i++){
      const [z,y]=shoulder[i-1],[v,h]=shoulder[i];
      face(p(back,h,v),p(end,h,v),p(end,y,z),p(back,y,z),[null,gold,cream,pearl,'#98a9b0'][i]);
    }
    // The doorway is a break in the shell with its own reveals, threshold
    // and two sunken leaves. Each clear opening is 1.30 m by 2.15 m.
    panel(-7.22,7.22,2.94,2.73,1.47,cream);
    panel(-5.8,5.8,2.73,2.39,1.47,cream);
    panel(-5.8,5.8,1.15,.58,1.47,cream);
    for(const x of [-6.45,6.45]){
      const l=x-.65,r=x+.65;
      for(const t of [l,r]){
        face(p(t,2.73,1.47),p(t,2.73,1.39),p(t,.58,1.39),p(t,.58,1.47),dark);
        panel(t-.045,t+.045,2.77,.57,1.482,navy);
      }
      face(p(l,2.73,1.47),p(r,2.73,1.47),p(r,2.73,1.39),p(l,2.73,1.39),ink);
      band(panel,pane,side,l,r,2.73,.58,1.414,coral,[x-.323,x+.323],.418,2.41,1.36);
      panel(x-.018,x+.018,2.73,.58,1.43,ruby);
      for(const a of [x-.323,x+.323]){
        panel(a-.235,a+.235,1.17,1.13,1.43,cream);
      }
      panel(l-.07,r+.07,2.82,2.71,1.488,navy);
      panel(x-.23,x+.23,2.79,2.745,1.499,'#ffd97a');
      face(p(l,.58,1.39),p(r,.58,1.39),p(r,.58,1.5),p(l,.58,1.5),steel);
      panel(l,r,.58,.515,1.5,gold);
    }
    const row=[-4,-3,-2,-1,0,1,2,3,4].map(i=>i*1.61);
    band(panel,pane,side,-7.22,7.22,4.24,2.94,1.478,navy,row,1.354,4.075,3.145);
    band(panel,pane,side,-5.8,5.8,2.39,1.15,1.478,navy,row.slice(1,-1),1.354,2.235,1.325);
    panel(-5.8,5.8,1.15,1.08,1.482,gold);
    panel(-7.33,7.33,.57,.4,1.395,navy);
    panel(-5.8,5.8,.78,.575,1.481,navy);
    for(const sign of [-1,1]){
      const ax=sign<0?back:end;
      panel(7.10*sign,ax,2.17,.94,1.47,cream,pearl);
      panel(7.10*sign,8.01*sign,2.94,2.17,1.47,cream);
      panel(7.22*sign,ax,4.24,3.47,1.47,cream);
      panel(7.22*sign,8.01*sign,3.47,2.94,1.47,cream);
      panel(7.10*sign,7.33*sign,.94,.58,1.47,cream);
      panel(7.10*sign,ax,1.23,.94,1.482,navy);
      panel(7.10*sign,ax,1.29,1.23,1.486,gold);
      // The intermediate deck rises over the wheels at either end.
      const k=7.22*sign,m=8.01*sign;
      face(p(k,4.24,1.478),p(m,3.47,1.478),p(m,2.17,1.478),p(k,2.94,1.478),navy,ink);
      ribbon(k,2.94,m,2.17,1.482,.07,gold);
      const bays=sign<0?[-10.46,-8.84]:cab?[8.84]:[8.84,10.46];
      band(panel,pane,side,Math.min(m,ax),Math.max(m,ax),3.47,2.17,1.478,navy,bays,1.32,3.30,2.34);
      panel(m,ax,2.17,2.1,1.482,gold);
      const vent=sign<0||!cab?11.8*sign:9.965;
      for(let j=0;j<5;j++)panel(vent-.35,vent+.35,3.99-j*.073,3.95-j*.073,1.482,slate);
      panel(7.33*sign,ax,4.24,4.15,1.484,coral);
    }
  }
  block(0,.49,0,14.66,.18,2.78,slate);
  // Flexible end diaphragms and inset linking passage.
  for(const sign of cab?[-1]:[-1,1]){
    block(sign*12.55,2.61,0,.12,3.36,2.93,navy);
    block(sign*12.55,4.44,0,.12,.33,2.5,steel);
    block(sign*12.695,2.45,0,.21,2.88,1.82,dark);
    block(sign*12.754,2.4,0,.09,2.44,1.36,ink);
    block(sign*12.6,.8,0,.38,.25,.69,slate);
  }
  // Flush rooftop cooling packs, with a 12 cm crown above the body.
  for(const x of [-8.97,8.97]){
    block(x,4.742,0,2.53,.172,1.68,steel);
    for(let j=-4;j<=4;j++){
      const u=x+.238*j;
      face([u-.065,4.84,-.7],[u+.065,4.84,-.7],[u+.065,4.84,.7],[u-.065,4.84,.7],slate);
    }
  }
  for(const x of [-9.4,9.4]){
    block(x,.95,0,4.14,.21,2.59,dark);
    block(x,.605,0,2.92,.41,1.32,ink);
    for(const side of [-1,1]){
      block(x,.64,.951*side,3.09,.23,.18,slate);
      block(x,.55,1.06*side,1.43,.31,.13,dark);
      block(x,.79,.95*side,1.28,.1,.17,steel);
      for(const u of [x-1.14,x+1.14]){
        const wheel=(a,r,z)=>[u+r*Math.sin(a),.425+r*Math.cos(a),z*side];
        for(let j=0;j<12;j++){
          const a=j*Math.PI/6,b=(j+1)*Math.PI/6;
          face(wheel(a,.425,.65),wheel(b,.425,.65),wheel(b,.425,.801),wheel(a,.425,.801),slate);
          face(wheel(a,.425,.801),wheel(b,.425,.801),wheel(b,.33,.801),wheel(a,.33,.801),steel);
          if(j%2===0)face(wheel(a,.33,.801),wheel(b,.33,.801),wheel(b+Math.PI/6,.33,.801),wheel(0,0,.801),dark);
        }
        block(u,.43,.94*side,.34,.3,.33,slate);
        block(u,.43,1.118*side,.18,.15,.05,steel);
      }
    }
  }
  if(cab)drivingEnd(face,block,pane);
}

// The windscreen slopes back into the cab. Each station gives height,
// front position, half-width, and the colour of the stripe immediately below.
function drivingEnd(face,block,pane){
  const ink='#13253d',navy='#1e3859',red='#e85449',gold='#ffc453',cream='#fff4d9';
  const levels=[
    [4.72,10.95,0,'#91a7b2'],[4.68,11.19,.66,'#ccdbdc'],[4.57,11.38,.86,cream],
    [4.43,11.52,.95,gold],[4.24,11.68,1,navy],[3.76,11.85,1.03,ink],
    [2.17,12.41,1.05,navy],[2.08,12.45,1.05,gold],[1.81,12.66,1.04,cream],
    [1.21,12.8,.98,red],[.94,12.76,.94,navy],[.53,12.54,.88,ink],
  ];
  const width=[0,1.07,1.3,1.43,1.47,1.47,1.47,1.47,1.47,1.47,1.47,1.29];
  for(let i=0;i<levels.length-1;i++){
    const [y,x,z,color]=levels[i],[h,u,v]=levels[i+1];
    if(i===5)pane([x,y,-z],[x,y,z],[u,h,v],[u,h,-v]);
    else face([x,y,-z],[x,y,z],[u,h,v],[u,h,-v],color);
    for(const s of [-1,1]){
      const outer=j=>[j<=4?10.48:levels[j][1]-.79,levels[j][0],s*width[j]];
      if(i===5)pane([10.48,y,s*width[i]],outer(i),outer(i+1),[10.48,h,s*width[i+1]]);
      else if(i>=4)face([10.48,y,s*width[i]],outer(i),outer(i+1),[10.48,h,s*width[i+1]],i===4?cream:color);
      if(i<4)face([10.48,y,s*width[i]],[x,y,z*s],[u,h,v*s],[10.48,h,s*width[i+1]],color);
      else face(outer(i),[x,y,z*s],[u,h,v*s],outer(i+1),color);
    }
  }
  // Sun visor, amber destination display and swept wipers.
  const wind=(y,z,k=.02)=>[11.85+(3.76-y)*.3522+k,y,z];
  face(wind(3.69,-.95,.04),wind(3.69,.95,.04),wind(3.57,.95,.04),wind(3.57,-.95,.04),navy);
  face(wind(4.1,-.68),wind(4.1,.68),wind(3.83,.68),wind(3.83,-.68),ink);
  for(let i=-4;i<=4;i++){
    const z=i*.135;
    face(wind(4.01,z-.048,.04),wind(4.01,z+.048,.04),wind(3.93,z+.048,.04),wind(3.93,z-.048,.04),gold);
  }
  for(const s of [-1,1]){
    block(10.50,2.965,1.47*s,.065,1.59,.041,ink);
    face(wind(2.3,s*.78,.05),wind(2.33,s*.8,.05),wind(2.64,s*.08,.05),wind(2.61,s*.06,.05),ink);
    block(12.714,1.67,.715*s,.128,.272,.54,ink);
    block(12.776,1.68,.66*s,.048,.147,.304,'#fff9d4');
    block(12.784,1.68,.9*s,.032,.147,.081,gold);
  }
  block(12.69,.791,0,.178,.395,1.25,ink);
  block(12.734,.77,0,.13,.23,.56,'#47576a');
}

function tram(cab,face,block,pane){
  const ink='#283548',milk='#f7efe0',paint='#c64142',steel='#9ca6ac',trim='#715359';
  // Continuous shell with a raked windshield and rounded shoulder panels.
  const nose=cab?6.23:6.64;
  for(const side of [-1,1]){
    const point=(x,y,z)=>[x,y,z*side];
    const panel=(a,b,top,base,d,color,tint)=>face(point(a,top,d),point(b,top,d),point(b,base,d),point(a,base,d),color,tint);
    const hull=[[-6.65,3.47,1.21],[nose,3.47,1.21],[nose+.01,3.25,1.39],[-6.65,3.25,1.39]];
    face(...hull.map(q=>point(...q)),milk);
    panel(-6.65,nose,3.25,2.95,1.39,milk);
    panel(-6.65,nose,1.79,.73,1.39,milk);
    panel(-6.65,nose,3.23,3.10,1.40,paint);
    band(panel,pane,side,-6.65,nose,2.95,1.79,1.40,ink,
      [-5.79,-4.76,-4.10,-3.03,-1.50,0,1.50,3.03,4.10,4.76,5.65],x=>Math.abs(x)>4&&Math.abs(x)<5?.46:1.10,2.82,1.92);
    panel(-6.65,nose,1.61,1.07,1.40,paint);
    panel(-6.65,nose,1.07,.99,1.40,'#f1b852');
    panel(-6.65,nose,.86,.62,1.40,steel);
    for(const x of [-5.79,-3.03,-1.50,0,1.50,3.03,5.65]){
      panel(x-.58,x+.58,2.58,2.53,1.43,ink);
    }
    for(const x of [-4.43,4.43]){
      panel(x-.73,x+.73,3.02,2.82,1.43,steel);
      panel(x-.73,x+.73,1.92,.70,1.43,steel);
      panel(x-.035,x+.035,2.98,.76,1.44,ink);
      panel(x-.66,x+.66,.81,.74,1.46,'#ffbf59');
    }
  }
  face([-6.65,3.47,-1.21],[nose,3.47,-1.21],[nose,3.47,1.21],[-6.65,3.47,1.21],steel);
  block(-6.65,1.93,0,.1,2.61,2.78,ink);
  block(-6.86,1.89,0,.36,2.51,1.86,trim);
  block(0,.57,0,12.66,.31,2.36,ink);
  for(const x of [-4.6,4.6]){
    block(x,.28,0,2.12,.49,1.88,ink);
    for(const k of [-1,1])block(x,.28,k*.97,1.6,.2,.13,steel);
    block(x*.51,3.56,0,2.68,.25,1.57,'#8999a0');
    for(let j=-2;j<=2;j++)block(x*.51+j*.39,3.7,0,.13,.045,1.3,ink);
  }
  if(cab){
    function front(t,b,w,c,d=c,offset=0){
      const x=y=>6.64-(y-.73)*.158+offset;
      face([x(t),t,-w],[x(t),t,w],[x(b),b,w],[x(b),b,-w],c,d);
    }
    front(3.47,2.84,1.4,paint);
    front(1.86,.71,1.4,paint);
    const wind=(y,z)=>[6.64-(y-.73)*.158,y,z];
    pane(wind(2.84,-1.13),wind(2.84,1.13),wind(1.86,1.13),wind(1.86,-1.13));
    for(const s of [-1,1]){
      face(wind(2.84,s*1.13),wind(2.84,s*1.4),wind(1.86,s*1.4),wind(1.86,s*1.13),ink);
      face([nose,3.25,s*1.39],wind(3.25,s*1.39),wind(.73,s*1.39),[nose,.73,s*1.39],milk);
    }
    front(2.84,1.86,.044,ink,ink,.06);
    front(3.06,2.97,.53,'#ffd574','#ffd574',.04);
    front(1.54,1.31,1.37,milk,milk,.04);
    for(const side of [-1,1])block(6.6,1.06,.93*side,.18,.23,.39,'#ffe6a0');
    block(6.62,.59,0,.21,.3,2.54,ink);
  }else block(6.64,1.94,0,.1,2.64,2.76,ink);
}
