// Juche Tower. Original static architectural/sculptural study in metres.
// OSM 31647011, 1229704042–1229704078, 594906052–76, 594906119.
// References: Koryo Tours, The Tower of the Juche Idea; Commons photographs
// Mannen av börd (2007), Nicor (2012), Mario Micklisch (2015), jennybento (2017).
export const anchor=[921.2,1618.5];
const yaw=Math.atan2(-.974,-.225),C=Math.cos(yaw),S=Math.sin(yaw);
function world(x,z){return [anchor[0]+C*x+S*z,anchor[1]+C*z-S*x]}
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1];
  return Math.abs(C*dx-S*dz)<26&&Math.abs(S*dx+C*dz)<26;
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[],V=T.Vector3,pi=Math.PI;
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;root.name='Juche Tower';
  const p=[],normals=[],colors=[],idx=[],tone=new T.Color();
  function solid(x,z,w,d,a,b){blocks.push([...world(x,z),w,d,yaw,a,b])}
  function plan(x,z,w,d){rings.push([[-1,-1],[1,-1],[1,1],[-1,1]].map(([i,j])=>world(x+i*w/2,z+j*d/2)))}
  function batch(label,material){
    const g=new T.BufferGeometry();
    for(const [key,array] of [['position',p],['normal',normals],['color',colors]]){
      g.setAttribute(key,new T.Float32BufferAttribute(array,3));array.length=0;
    }
    g.setIndex(idx.slice());idx.length=0;
    const mesh=new T.Mesh(g,material);mesh.name=label;
    mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  }
  function add(g,col,gain=1){
    const k=p.length/3,P=g.attributes.position,N=g.attributes.normal;
    tone.set(col).multiplyScalar(gain);
    for(let i=0;i<P.count;i++){
      p.push(P.getX(i),P.getY(i),P.getZ(i));normals.push(N.getX(i),N.getY(i),N.getZ(i));
      colors.push(tone.r,tone.g,tone.b);
    }
    if(g.index)for(const i of g.index.array)idx.push(k+i);
    else for(let i=0;i<P.count;i++)idx.push(k+i);
    g.dispose();
  }
  function box(x,y,z,w,h,d,col,rz=0,ry=0,gain=1){
    add(new T.BoxGeometry(w,h,d).rotateZ(rz).rotateY(ry).translate(x,y,z),col,gain);
  }
  function face(A,B,D,E,col,gain=1){
    const k=p.length/3,N=new V(...B).sub(new V(...A)).cross(new V(...D).sub(new V(...A))).normalize();
    tone.set(col).multiplyScalar(gain);
    for(const point of [A,B,D,E]){
      p.push(...point);normals.push(N.x,N.y,N.z);colors.push(tone.r,tone.g,tone.b);
    }
    idx.push(k,k+1,k+2,k,k+2,k+3);
  }
  function beam(a,b,r,col,R=r,n=8){
    const A=new V(...a),B=new V(...b),mid=A.clone().lerp(B,.5);
    const g=new T.CylinderGeometry(R,r,A.distanceTo(B)+.005,n);
    g.applyQuaternion(new T.Quaternion().setFromUnitVectors(new V(0,1,0),B.sub(A).normalize()));
    add(g.translate(mid.x,mid.y,mid.z),col);
  }
  function ell(x,y,z,a,b,d,col,rz=0,ry=0,n=coarse?10:14){
    add(new T.SphereGeometry(1,n,Math.max(5,n/2)).scale(a,b,d).rotateZ(rz).rotateY(ry).translate(x,y,z),col);
  }
  function profile(rows,col,n=16){
    const pos=[],ix=[];
    for(const [x,y,z,w,d,fold=0] of rows){
      for(let k=0;k<n;k++){
        const a=k*2*pi/n,f=1+fold*Math.cos(6*a+y*.48);
        pos.push(x+w*f*Math.sin(a),y,z+d*f*Math.cos(a));
      }
    }
    for(let j=0;j<rows.length-1;j++)for(let i=0;i<n;i++){
      const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,b,b+n,a,b+n,a+n);
    }
    for(let i=1,k=n*(rows.length-1);i<n-1;i++)ix.push(0,i+1,i,k,k+i,k+i+1);
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));
    g.setIndex(ix);g.computeVertexNormals();add(g,col);
  }
  const sides=[-1,1],tile=0xd4c7b4,ash=0xb8aa99,cream=0xe0d9ca,cap=0xefe2ce;
  const dark=0x72685b,gold=0xd4a144;
  // Low paved square, granite risers and stepped cube surrounding the 8 m doorway.
  const deck=1.07;
  box(0,.32,0,49.8,1.5,49.8,ash);solid(0,0,49.8,49.8,-Infinity,deck);plan(0,0,49.8,49.8);
  for(const s of sides)for(let i=0;i<7;i++){
    const z=s*(25.16+.52*i),y=deck-(i+1)*.14,w=49.8+1.04*(i+1);
    box(0,y/2-.08,z,w,y+.16,.52,tile);
    box(z,y/2-.08,0,.52,y+.16,w-1.04,tile);
    solid(0,z,w,.52,-Infinity,y);solid(z,0,.52,w-1.04,-Infinity,y);
  }
  for(let j=-12;j<=12;j++){
    box(j*2,deck+.004,0,.019,.008,49.7,stoneLine());
    box(0,deck+.004,j*2,49.7,.008,.019,stoneLine());
  }
  function stoneLine(){return 0x968977}
  for(let i=0;i<7;i++){
    const width=31-i*.82,y=deck+.15*i;
    box(0,y+.075,0,width,.15,width,cream);
    solid(0,0,width,width,deck,y+.15);
  }
  const baseY=2.12;
  box(0,5.99,0,23.1,7.74,23.1,tile);
  solid(0,0,23.1,23.1,baseY,10.93);
  // River face and inland face. The dedication tablets remain free of
  // invented lettering. The inland doorway is recessed in a broad portal.
  for(const s of sides){
    box(0,6.02,11.591*s,13.45,6.93,.18,ash);
    box(0,6.023,11.71*s,12.73,6.38,.118,s>0?cream:dark);
    if(s<0){
      for(const i of sides){
        box(i*1.91,5.323,-11.811,3.76,6.36,.15,0x514133);
        box(i*1.91,5.323,-11.913,3.34,5.93,.089,0x68523d);
        box(i*.23,4.74,-12,.12,1.42,.11,gold);
      }
    }
    for(const k of sides){
      box(k*9.42,5.984,11.506*s,4.7,7.73,.74,cream);
      box(11.59*s,6.02,k*9.42,.41,7.73,4.32,cream);
      for(let i=0;i<13;i++)box(k*9.42,2.51+i*.572,11.892*s,4.69,.019,.042,ash);
    }
    for(let i=0;i<12;i++)box(11.567*s,2.74+i*.59,0,.04,.017,14,ash);
  }
  for(const [y,w,h,col] of [[9.87,23.83,.3,ash],[10.21,24.39,.38,cream],[10.52,23.46,.24,ash],[10.82,21.82,.36,cap]]){
    box(0,y,0,w,h,w,col);
  }
  // OSM profiles have a stepped cruciform core with smaller intermediate
  // corner bays. Repeat the visible cross courses over the measured taper.
  const profileAt=y=>{
    const a=(y-11)/135;
    const w=9.56-5.41*a,b=.547*w,m=.761*w;
    return [[-b,w],[b,w],[b,m],[m,m],[m,b],[w,b],[w,-b],[m,-b],[m,-m],[b,-m],[b,-w],[-b,-w],[-b,-m],[-m,-m],[-m,-b],[-w,-b],[-w,b],[-m,b],[-m,m],[-b,m]];
  };
  const courses=70;
  for(let j=0;j<courses;j++){
    const a=11+135*j/courses,b=11+135*(j+1)/courses;
    const bottom=profileAt(a),top=profileAt(b),width=2*bottom[0][1];
    solid(0,0,width,width,a,b);
    for(let k=0;k<bottom.length;k++){
      const next=(k+1)%bottom.length,wide=k%5===0;
      const at=(ring,i,y,t)=>[ring[i][0]*(1-t)+ring[next][0]*t,y,ring[i][1]*(1-t)+ring[next][1]*t];
      const n=wide?6:1;
      for(let i=0;i<n;i++){
        const u=i/n,v=(i+1)/n;
        face(at(bottom,k,a,u),at(bottom,k,a,v),at(top,k,b,v),at(top,k,b,u),wide?cream:tile,
          .967+.042*Math.sin(37*j+73*i+13*k));
      }
      if(wide){
        const band=(i,y,gain)=>[bottom[i][0]*gain,y,bottom[i][1]*gain];
        face(band(k,a,1.005),band(next,a,1.005),band(next,a+.052,1.005),band(k,a+.052,1.005),ash);
      }
    }
  }
  // Verified two-syllable title, 주체. Stroke relief follows the taper.
  for(const side of sides){
    const at=([x,y])=>[x*.77*side,y,side*(profileAt(y)[0][1]+.09)];
    for(const poly of [[[-2.78,140.48],[-.44,140.48]],[[-1.65,140.41],[-2.74,139.31]],[[-1.66,140.41],[-.49,139.31]],
      [[-2.92,138.87],[-.32,138.87]],[[-1.64,138.88],[-1.64,137.5]],[[.62,140.67],[1.25,140.67]],
      [[.18,140.18],[1.64,140.18]],[[.96,140.16],[.96,139.3],[.14,138.11]],[[.96,139.3],[1.68,138.14]],
      [[1.44,139.48],[2.02,139.48]],[[2.02,140.75],[2.02,137.46]],[[2.75,140.75],[2.75,137.38]]]){
      for(let i=1;i<poly.length;i++)beam(at(poly[i-1]),at(poly[i]),.13,gold);
    }
  }
  for(const [y,w,d,col] of [[146.12,10.79,.26,ash],[146.44,11.24,.38,cap],[146.84,11.63,.42,tile],[147.36,11.87,.62,ash],
    [147.79,12.32,.24,cream],[148.03,12.61,.24,stoneLine()],[148.27,12.86,.24,cream]]){
    box(0,y,0,w,d,w,col);solid(0,0,w,w,y-d/2,y+d/2);
  }
  for(const side of sides){
    box(0,149.72,6.19*side,12.53,.14,.21,dark);
    box(6.19*side,149.72,0,.21,.14,12.53,dark);
    for(let j=-14;j<=14;j++){
      box(j*.431,149.054,side*6.19,.053,1.39,.076,dark);
      box(side*6.19,149.054,j*.431,.076,1.39,.053,dark);
    }
    solid(0,side*6.19,12.59,.19,148.39,149.84);
    solid(side*6.19,0,.19,12.59,148.39,149.84);
  }
  beam([0,148.37,0],[0,150,0],3.31,ash,3.3,32);
  solid(0,0,6.57,6.57,148.37,Infinity);
  batch('Granite and terrace',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));

  // Torch cup widens from a gilded collar into a ribbed metal bowl.
  for(const [y,r,R,d,col] of [[150,3.38,3.45,.47,0x95632f],[150.47,3.45,3.21,1.17,gold],[151.64,3.23,4.06,1.19,0xc68c41],
    [152.83,4.11,5.01,3.46,0xdc9f4b],[156.29,5.01,5.32,.34,0xae602e],[156.63,5.32,5.37,.43,0xf4d781]]){
    beam([0,y,0],[0,y+d,0],r,col,R,48);
  }
  for(let i=0;i<40;i++){
    const a=i*2*pi/40,q=(r,y)=>[Math.sin(a)*r,y,Math.cos(a)*r];
    beam(q(3.21,151.67),q(4.14,152.87),.071,0xffdc8c);
    beam(q(4.14,152.87),q(5.08,156.28),.071,0xf4c66e);
  }
  batch('Torch bowl',new T.MeshPhongMaterial({vertexColors:true,specular:0x81633d,shininess:34}));
  profile([[0,156.99,0,4.74,4.74,.035],[0,158.91,0,4.47,4.47,.082],[.31,161.25,0,3.8,3.72,.11],
    [-.21,164.18,0,2.46,2.55,.12],[.41,167.21,.25,1.58,1.51,.12],[-.02,170,.12,.014,.013]],0xd6261b,32);
  for(let i=0;i<14;i++){
    const a=i*2*pi/14,tip=162.53+2.29*Math.sin(i*7.72);
    const q=(r,h,w,t)=>[Math.sin(a+t)*r,h,Math.cos(a+t)*r,w,w*.86];
    profile([q(3.69,156.98,.82,0),q(4.13,158.76,1.09,.1),q(4.37,160.17,.71,.28),q(4.31,tip,.015,.17)],i%2?0xcd1e14:0xf44321,10);
  }
  batch('Faceted torch flame',new T.MeshPhongMaterial({vertexColors:true,emissive:0x8b150b,specular:0xd76935,shininess:18}));

  // Memorial portraits are static castings, not actors. The hand endpoints
  // coincide with the three crossing implements, including the brush in front.
  const bronze=0x554738,warm=0x655342,light=0x826d54,deep=0x302821;
  const granite=0xd3cbc0,tan=0xc0b4a7,taupe=0xb7a997,rock=0x988c7d;
  function figure(x,y,z,h,type,arms,stance,stone=false){
    const small=stone,woman=type==='skirt'||type==='blouse',scale=h/10;
    const body=small?granite:bronze,lift=small?cream:warm,edge=small?tan:light,depth=small?rock:deep;
    const at=(u,v,w)=>[x+u*scale,y+v*scale,z+w*scale];
    const ball=(c,u,v,w,A,B,D,l=0)=>ell(...at(u,v,w),A*scale,B*scale,D*scale,c,l,0,small?8:14);
    const form=(rows,col)=>profile(rows.map(([a,b,c,w,d,f])=>[...at(a,b,c),w*scale,d*scale,f]),col,small?9:22);
    const link=(a,b,w,d,col=body)=>beam(at(...a),at(...b),w*scale,col,d*scale,small?7:12);
    for(const k of sides){
      const foot=k*.82+stance*.16,depth=k*stance;
      ball(body,foot,.18,depth+.25,.414,.19,.844);
      ball(lift,foot,.326,depth,.39,.34,.555);
      if(type==='skirt'){
        link([foot,.42,depth],[k*.54,3.3,k*.34],.193,.342,lift);
      }else{
        form([[foot,.41,depth,.414,.481,.098],[foot,.579,depth,.476,.53,.06],
          [foot,.896,depth,.386,.48],[k*.687,2.31,depth*.602+.12,.404,.46,.072],
          [k*.644,2.49,depth*.58+.18,.481,.558,.061],[k*.507,4.41,depth*.25,.622,.677,.091],
          [k*.49,5.03,0,.554,.631]],body);
        if(!small)link([foot,.618,depth+.484],[k*.68,2.49,depth*.55+.724],.034,.046,lift);
      }
    }
    if(type==='skirt'){
      form([[0,.897,-.238,1.886,1.177,.09],[0,1.82,-.183,1.711,1.055,.09],
        [0,4.22,-.052,1.286,.889,.065],[0,5.79,0,.966,.736,.041]],lift);
      for(const k of sides)link([k*.55,5.56,.562],[k*1.15,.974,.699],.038,.086,edge);
    }
    if(type==='coat'){
      form([[0,3.01,-.192,1.495,.96,.079],[0,4.63,-.11,1.263,.86,.052],
        [0,6.58,-.063,1.11,.827],[0,7.89,0,1.29,.62]],body);
    }
    form([[0,4.683,0,1.13,.765,.042],[0,5.31,.014,1.03,.747,.077],
      [.061,5.6,.039,woman?.841:.949,.672,.025],[.068,6.07,.023,1.054,.753,.062],
      [.077,7.12,.022,1.208,.744],[.057,7.807,-.043,1.229,.664],
      [.047,8.28,-.012,.694,.494],[.052,8.381,.036,.409,.347]],lift);
    form([[0,5.319,.036,1.081,.747],[0,5.54,.023,1.058,.731]],depth);
    ball(edge,0,5.426,.764,.174,.108,.062);
    for(const k of sides){
      link([k*.43,8.281,.343],[k*.686,7.796,.577],.133,.116,edge);
      link([k*.686,7.796,.577],[.03,6.356,.823],.116,.031,body);
      if(!small){
        link([k*.75,6.92,.64],[k*.76,5.82,.541],.024,.044,body);
        link([k*.874,5.854,.524],[k*.345,5.971,.711],.059,.04,edge);
      }
      const [elbow,hand]=arms[k<0?0:1],shoulder=[k*1.003,7.706,0];
      ball(lift,...shoulder,.536,.611,.545);
      link(shoulder,elbow,.513,.399,lift);
      ball(lift,...elbow,.406,.414,.411);
      const cuff=elbow.map((v,i)=>v+(hand[i]-v)*(type==='work'?.253:.844));
      link(elbow,cuff,.419,.342,lift);
      link(cuff,hand,.319,.203,body);
      ball(lift,...hand,.286,.339,.273);
      if(!small){
        for(let j=-1;j<3;j++)ball(edge,hand[0]+j*.097,hand[1]-.065,hand[2]+.154,.073,.178,.104);
        ball(edge,hand[0]-k*.248,hand[1]+.083,hand[2]+.108,.126,.189,.11);
        ball(edge,...cuff,.358,.108,.33);
      }
    }
    ball(body,.034,8.402,.013,.369,.541,.353);
    form([[.099,8.626,.232,.303,.342],[.086,8.838,.191,.514,.516],[.073,9.198,.11,.557,.622],
      [.061,9.612,.015,.55,.572],[.028,9.799,-.012,.387,.472],[0,9.872,0,.197,.245]],lift);
    ball(depth,-.033,9.672,-.167,.615,.335,.592,.075);
    if(woman)ball(body,-.142,9.26,-.631,.39,.392,.314,-.24);
    if(type==='cap'){
      ball(body,.01,9.71,.048,.683,.252,.689,.107);
      ball(lift,.055,9.57,.5,.489,.066,.522);
    }
    if(!small)for(let j=-4;j<=4;j++){
      ball(body,j*.113,9.763-.126*(j/4)**2,.063,.111,.213,.523-.049*Math.abs(j),.126);
    }
    for(const k of sides){
      ball(body,.04+k*.551,9.167,.05,.104,.19,.115);
      link([.076+k*.062,9.413,.688],[.072+k*.415,9.42,.557],.057,.04,body);
      ball(depth,.073+k*.219,9.302,.69,.097,.024,.047);
      ball(lift,.069+k*.286,9.115,.537,.147,.118,.124);
      if(!small)link([.083,8.872,.764],[.084+k*.193,8.888,.681],.022,.014,depth);
    }
    ball(edge,.081,9.164,.732,.093,.164,.117);
  }
  const Z=48;
  plan(0,Z,20.84,12.95);
  for(let j=0;j<6;j++){
    const w=22.32-j*.594,d=14.52-j*.604,H=.231+j*.152;
    box(0,H-.083,Z,w,.166,d,cream);
    solid(0,Z,w,d,-Infinity,H);
  }
  box(0,1.211,Z,18.67,.463,10.91,ash);
  box(0,2.828,Z,18.14,2.776,10.012,0x875948);
  box(0,4.301,Z,18.56,.195,10.41,0xa07358);
  solid(0,Z,18.67,10.91,.97,Infinity);
  for(let i=-5;i<=5;i++){
    box(i*1.592,2.823,Z+5.009,.021,2.716,.012,0x603d32);
    box(i*1.592,2.823,Z-5.009,.021,2.716,.012,0x603d32);
  }
  for(const k of sides)for(let i=1;i<=4;i++)box(0,1.435+.55*i,Z+k*5.018,18.11,.016,.021,0x614236);
  batch('Group plinth',new T.MeshLambertMaterial({vertexColors:true}));
  profile([[0,4.394,Z,9.068,4.823,.009],[0,4.866,Z,8.679,4.679,.03],[0,5.073,Z,7.469,4.021,.044]],deep,30);
  const H=5.066;
  figure(-5.01,H,Z-.673,15.965,'skirt',[
    [[-1.614,6.184,.014],[-1.536,4.638,.316]],[[1.626,9.317,.353],[2.081,11.042,.61]]],.652);
  figure(.031,H,Z+.813,16.655,'coat',[
    [[-.982,9.47,.17],[-.186,11.16,.717]],[[1.288,6.136,.283],[1.021,4.425,.718]]],-.521);
  figure(5.19,H,Z-.691,16.577,'work',[
    [[-1.619,9.355,.2],[-2.319,10.701,.553]],[[1.452,6.066,.081],[1.486,4.58,.696]]],.623);
  // A gathered sheaf, flyaway jacket tails and the three traditional tools.
  for(let i=-5;i<=5;i++){
    const x=-7.46+i*.092;
    beam([x+.323,10.42,Z+.173],[x-.31,14.926,Z+.083],.047,warm);
    ell(x-.471+i*.108,15.017+.506*Math.sin(i*7),Z+.112,.131,.821,.11,light,.15-i*.033);
  }
  for(const k of sides){
    profile([[k*1.776,11.31,Z-2.63,.48,.218],[k*1.36,12.71,Z-1.294,.693,.331],
      [k*1.07,15.151,Z-.432,.482,.273]],warm,9);
  }
  beam([-.333,22.182,Z+2.109],[.018,26.985,Z+2.109],.157,light,.277,14);
  profile([[.012,26.83,Z+2.109,.251,.239],[.014,27.65,Z+2.109,.511,.442],
    [.016,28.591,Z+2.109,.475,.404],[.099,29.353,Z+2.109,.213,.181],[.224,30,Z+2.109,.013,.012]],warm,16);
  beam([1.928,22.137,Z+.276],[-2.776,27.386,Z+.276],.174,warm,.206,14);
  box(-2.789,27.386,Z+.276,3.455,.901,.847,bronze,.712);
  box(-4.087,26.26,Z+.276,.441,1.066,1.028,warm,.712);
  beam([-2.082,22.134,Z+.52],[2.447,26.643,Z+.52],.193,warm,.136,14);
  for(let j=0;j<20;j++){
    const q=(k,r)=>[2.349+Math.cos(-1.49+k*.215)*r,28.11+Math.sin(-1.49+k*.215)*r,Z+.512];
    face(q(j,1.632),q(j+1,1.632),q(j+1,1.011+.029*j),q(j,1.011+.029*j),warm);
    beam(q(j,1.622),q(j+1,1.622),.071,light);
  }
  batch('Three bronze figures',new T.MeshPhongMaterial({vertexColors:true,specular:0x735639,shininess:17,side:T.DoubleSide}));

  // Six individual stone ensembles. Centre lines taken from the mapped art,
  // not mirrored about a common offset. The reliefs and poses are studies.
  const ensembles=[
    [-156,-34.4,'longevity',['coat','skirt','coat','blouse','coat','cap','skirt']],
    [-123.1,-34.4,'fortress',['work','cap','coat','cap','cap','blouse','work']],
    [-89.3,-34.1,'industry',['cap','work','cap','work','blouse','cap','work']],
    [89.3,-33.5,'harvest',['skirt','work','blouse','skirt','cap','work','skirt']],
    [122.2,-33.5,'learning',['coat','cap','skirt','coat','blouse','coat','blouse']],
    [154.9,-33.9,'art',['work','skirt','blouse','skirt','coat','blouse','skirt']]
  ];
  for(const [x,z,theme,types] of ensembles){
    plan(x,z,21.84,6.62);
    for(let i=0;i<3;i++){
      const w=23.46-i*.5,d=7.68-i*.5,h=.236+i*.158;
      box(x,h-.086,z,w,.172,d,cream);solid(x,z,w,d,-Infinity,h);
    }
    box(x,1.031,z,21.84,.982,6.39,ash);
    box(x,1.622,z,21.96,.216,6.62,granite);
    solid(x,z,21.84,6.62,.54,Infinity);
    for(let j=-6;j<=6;j++)box(x+j*1.626,1.028,z+3.197,.018,.939,.016,rock);
    const ground=1.731;
    const peak=theme==='fortress'?1:theme==='industry'?2:theme==='art'?3:0;
    for(let j=-9;j<=9;j++){
      const y=ground+3.05-.234*Math.abs(j);
      ell(x+j*1.04,y,z-1.56,1.422,y-ground+.15,1.13,j%3?tan:taupe,j*.041,0,8);
    }
    for(let j=0;j<7;j++){
      const n=j-3,t=types[j],u=x+n*2.735,v=z+1.286-.386*Math.abs(n)+.12*Math.sin(j*13);
      const raised=j===3&&theme!=='learning'||(j===5&&peak>0);
      const d=j%2?-1:1;
      const high=8.2-.61*Math.abs(n)+.46*Math.sin(j*13+peak)-(raised?.72:0);
      const arms=[
        [[-1.83,6.54,.44],[-1.34,5.56,1.31]],
        [[1.74,6.59,.61],[1.21,5.86,1.28]]
      ];
      if(raised)arms[d>0?1:0]=[[d*1.93,9.51,.31],[d*2.7,10.91,.87]];
      else if(j===1||j===6)arms[0]=[[-1.84,7.36,.371],[-2.227,8.69,.572]];
      else if(j===2)arms[1]=[[1.44,7.03,.64],[1.32,8.41,1.05]];
      figure(u,ground,v,high,t,arms,d*.578,true);
      const pt=(a,b,c)=>[u+a*high/10,ground+b*high/10,v+c*high/10];
      if(theme==='learning'||(theme==='industry'&&j===4)){
        for(const k of sides){
          box(...pt(k*.581,6.12,1.41),.982,1.18,.14,cream,k*.088,k*.253);
          box(...pt(k*.581,6.11,1.32),1.008,1.238,.099,rock,k*.088,k*.253);
        }
      }
      if(theme==='harvest'&&j%2===0){
        for(let i=-4;i<=4;i++){
          beam(pt(-.94,3.84,1.127),pt(.782+i*.24,7.024,1.467),.038,tan);
          ell(...pt(.883+i*.268,7.18+.326*Math.cos(i*4),1.468),.127,.504,.119,cream,-.34-i*.071,0,7);
        }
      }
      if(theme==='industry'&&j===3){
        const rim=new T.TorusGeometry(1.34,.185,7,22);
        const hub=pt(0,2.62,2.06);
        add(rim.translate(...hub),tan);
        for(let i=0;i<12;i++){
          const a=2*pi*i/12;
          box(hub[0]+Math.sin(a)*1.515,hub[1]+Math.cos(a)*1.515,hub[2],.324,.34,.332,granite,-a);
          if(i%2===0)beam(hub,[hub[0]+Math.sin(a)*1.29,hub[1]+Math.cos(a)*1.29,hub[2]],.094,cream);
        }
      }
      if(theme==='fortress'&&j%2){
        beam(pt(1.63,1.98,.51),pt(.973,9.63,1.247),.12,taupe);
        beam(pt(1.63,1.98,.51),pt(1.26,5.91,.921),.214,tan);
      }
      if(theme==='longevity'&&j===4){
        figure(u-1,ground,v+1.12,high*.571,'coat',[
          [[-1.826,6,.28],[-1.3,5,.77]],[[1.466,9.26,.16],[1.89,10.857,.38]]],.18,true);
      }
      if(theme==='art'&&j===4){
        beam(pt(-1.61,5,1.916),pt(0,5,1.916),.945,cream,.53,12);
        beam(pt(0,5,1.916),pt(1.61,5,1.916),.53,cream,.945,12);
        for(const k of sides)beam(pt(1.54*k,5,1.916),pt(1.69*k,5,1.916),1,tan,1,14);
      }
      if(theme==='art'&&raised){
        for(let i=0;i<12;i++){
          const a=-.98+i*.18;
          beam(pt(2.71*d,10.906,.844),pt(2.71*d+2.22*Math.sin(a),10.906+2.22*Math.cos(a),.844),.084,granite,.267,6);
        }
      }
    }
  }
  batch('Granite groups',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}));
  return {root,blocks,rings};
}
