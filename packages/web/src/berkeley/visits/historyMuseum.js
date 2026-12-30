// Korean Central History Museum on the north side of Kim Il Sung Square.
// OpenFreeMap 14/13915/6260, OSM 594289526, 104302801, 203364328,
// 594252179 and 290004392. Architectural study of the October 2018 facade
// (Christophe95, Wikimedia Commons: Korean Central History Museum in Pyongyang.jpg).
export const anchor=[138.7,1350.4];
const yaw=-.227,C=Math.cos(yaw),S=Math.sin(yaw);
function world(x,z){return [anchor[0]+C*x+S*z,anchor[1]+C*z-S*x]}
export function covers(e,n){
  const dx=e-anchor[0],dz=n-anchor[1],x=C*dx-S*dz,z=S*dx+C*dz;
  return Math.abs(x)<46.1 && z> -29.55 && (z<19.23 || (z<24.12&&x> -40.2&&x<41));
}
export function build(T,coarse){
  const root=new T.Group(),blocks=[],rings=[];
  root.name='Korean Central History Museum';
  root.position.set(anchor[0],0,anchor[1]);root.rotation.y=yaw;
  const pos=[],norm=[],colors=[],ix=[],tint=new T.Color();
  const clay=0xd3ad86,pale=0xe6c8a6,trim=0xecd7ba,stone=0xa89b8a,dark=0x816448;
  const reveal=0x5c4b40,glass=0x435258,panel=0x956c47,metal=0xb49c76;
  // Direct indexed batches keep the fluting and window grilles inexpensive.
  function face(a,b,c,d,n,col,gain){
    const i=pos.length/3;tint.set(col).multiplyScalar(gain);
    pos.push(...a,...b,...c,...d);ix.push(i,i+1,i+2,i+2,i+3,i);
    for(let k=0;k<4;k++){
      norm.push(...n);colors.push(tint.r,tint.g,tint.b);
    }
  }
  function box(x,y,z,w,h,d,col,gain=1){
    const l=x-w/2,r=x+w/2,b=y-h/2,t=y+h/2,f=z+d/2,a=z-d/2;
    face([l,b,f],[r,b,f],[r,t,f],[l,t,f],[0,0,1],col,gain);
    face([r,b,a],[l,b,a],[l,t,a],[r,t,a],[0,0,-1],col,gain);
    face([l,b,a],[l,b,f],[l,t,f],[l,t,a],[-1,0,0],col,gain);
    face([r,b,f],[r,b,a],[r,t,a],[r,t,f],[1,0,0],col,gain);
    face([l,t,f],[r,t,f],[r,t,a],[l,t,a],[0,1,0],col,gain);
    face([l,b,a],[r,b,a],[r,b,f],[l,b,f],[0,-1,0],col,gain);
  }
  function solid(x,z,w,d,lo,hi){blocks.push([...world(x,z),w,d,yaw,lo,hi])}
  const outline=[[-45.86,-29.42],[46.04,-29.23],[45.73,18.91],[41.01,19.05],[40.7,23.88],[-40.18,24],[-39.87,19.17],[-46.06,19.17]];
  rings.push(outline.map(p=>world(...p)));
  // Central exhibition block with three roof bays and taller back range.
  function mass(l,r,a,b,lo,hi,col){
    const x=(l+r)/2,z=(a+b)/2,w=r-l,d=b-a;
    box(x,(lo+hi)/2,z,w,hi-lo,d,col);
    solid(x,z,w,d,lo<0?-Infinity:lo,hi);
    box(x,hi-.38,z,w+.34,.46,d+.34,pale);
    box(x,hi-.67,z,w+.18,.124,d+.18,dark);
    box(x,hi-.083,z,w+.6,.166,d+.6,stone);
  }
  mass(-45.88,45.88,-19.59,19.05,-1.3,15,clay);
  mass(-45.88,45.88,-29.31,-19.59,-1.3,32,clay);
  mass(-31.87,32.44,.91,12.29,15,20,pale);
  mass(-31.87,-22.22,-19.59,.91,15,20,clay);
  mass(20.2,32.44,-19.59,.91,15,20,clay);
  for(const l of [-22.22,-8.08,6.06])mass(l,l+14.14,-19.59,.91,15,21,pale);
  for(const sign of [-1,1]){
    // The short side returns have regular square-headed openings.
    for(let i=0;i<9;i++){
      const z=-17.3+i*4.17;
      box(sign*45.96,7.39,z+.96,.25,13.53,.42,pale);
      for(const y of [3.24,7.31,11.4]){
        box(sign*45.936,y,z-.61,.168,2.96,1.93,reveal);
        box(sign*46.04,y,z-.61,.045,2.7,1.7,glass);
        box(sign*46.096,y,z-.61,.085,2.71,.056,metal);
        box(sign*46.096,y+.69,z-.61,.085,.062,1.73,metal);
        box(sign*46.096,y-1.49,z-.61,.46,.168,2.23,trim);
      }
    }
    box(sign*45.95,.563,-5.15,.34,1.17,48.4,stone);
  }
  for(const side of [-1,1]){
    const z=side===1?-19.54:-29.36;
    for(let i=-10;i<=10;i++){
      const x=i*4.24;
      for(let j=side===1?5:0;j<7;j++){
        const y=2.53+j*4.29;
        box(x,y,z,2.05,2.92,.146,dark);
        box(x,y,z+side*.097,1.78,2.61,.052,glass);
        box(x,y,z+side*.139,.058,2.61,.05,metal);
        box(x,y+.63,z+side*.139,1.78,.058,.05,metal);
        box(x,y-1.53,z+side*.139,2.34,.13,.336,trim);
      }
    }
  }
  // Six shallow risers occupy the built frontage up to the approach lane.
  const deck=.875;
  box(.34,deck/2-.18,21.46,80.93,deck+.36,4.82,stone);
  solid(.34,21.46,80.93,4.82,-Infinity,deck);
  for(let i=0;i<6;i++){
    const z=24.075+i*.41,H=deck-(i+1)*.139;
    box(.34,H/2-.18,z,80.92,H+.36,.41,stone,1+.039*(i%2));
    box(.34,H-.031,z+.175,80.92,.063,.083,pale);
    solid(.34,z,80.92,.41,-Infinity,H);
  }
  // Deep portico with full-height rectangular fluted piers and fretted capitals.
  const left=-39.02,pitch=78.72/17;
  for(let i=0;i<18;i++){
    const x=left+i*pitch;
    solid(x,22.89,1.72,1.67,deck,13.2);
    box(x,7.1,22.89,1.377,11.52,1.235,pale);
    for(const [y,w,h,col] of [[1.02,1.78,.29,stone],[1.29,1.64,.25,trim],[1.524,1.48,.21,clay],
      [11.91,1.48,.24,trim],[12.156,1.69,.24,clay],[12.369,1.81,.18,trim],
      [12.614,1.937,.338,pale],[12.882,2.096,.192,trim]]){
      box(x,y,22.89,w,h,w*.88,col);
    }
    for(let k=-3;k<=3;k++){
      box(x+k*.169,6.706,23.519,.073,10.06,.046,trim);
      box(x+k*.176,12.6,23.763,.087,.236,.092,dark);
    }
    for(let j=1;j<10;j++)box(x,1.66+j,22.894,1.389,.009,1.248,clay);
    if(i===17)continue;
    const u=x+pitch/2,door=Math.abs(i-8)<3;
    box(u,7.07,19.074,3.52,11.52,.129,dark);
    for(let k=0;k<3;k++){
      const y=3.182+3.556*k;
      box(u,y,19.172,3.194,3.46,.121,reveal);
      box(u,y,19.244,2.92,3.144,.052,k===0&&door?panel:glass);
      for(let j=-1;j<=1;j++)box(u+j*.743,y,19.287,.043,3.152,.06,metal);
      for(const t of [-.671,.717])box(u,y+t,19.289,2.96,.05,.063,metal);
      box(u,y+1.766,19.259,3.41,.136,.312,pale);
      if(!k&&door){
        for(const sign of [-1,1])box(u+sign*.132,2.165,19.351,.043,.616,.069,trim);
      }
    }
  }
  for(const [y,w,h,d,col] of [[13.066,81,.346,5.14,pale],[13.36,81.47,.242,5.38,trim],
    [13.555,81.48,.136,5.4,dark],[14.02,81.71,.812,5.57,clay],
    [14.551,82.187,.235,5.943,pale],[14.832,82.51,.333,6.17,trim]]){
    box(.34,y,21.39,w,h,d,col);
  }
  solid(.34,21.58,82.51,5.78,12.88,15);
  for(let i=0;i<147;i++)box(-40.03+i*.553,14.222,24.21,.243,.284,.22,pale);
  for(const sign of [-1,1]){
    const x=.34+sign*43.08;
    box(x,7.22,19.19,4.82,14.39,.33,pale);
    for(const y of [3.12,7.28,11.38]){
      box(x,y,19.397,2.69,2.82,.113,dark);
      box(x,y,19.461,2.349,2.566,.055,glass);
      for(const k of [-1,0,1])box(x+.61*k,y,19.514,.059,2.611,.076,metal);
      box(x,y+.484,19.514,2.392,.068,.077,metal);
      box(x,y-1.46,19.544,2.941,.17,.427,trim);
    }
  }

  // High square-facing ceramic field, after the 2011 and 2018 views.
  // Original painted interpretation. Leave unidentified lettering off the frame.
  const frameX=.33;
  box(frameX,23.46,12.619,38.47,16.66,.66,stone);
  box(frameX,23.46,12.981,38.11,16.34,.122,trim);
  solid(frameX,12.74,38.5,.82,15,31.8);
  for(const side of [-1,1]){
    const x=frameX+side*24.72;
    box(x,22.83,11.71,10.93,8.31,1.48,pale);
    box(x,22.83,12.47,10.27,7.65,.236,0xb87b48);
    box(x,22.83,12.606,10.024,7.41,.115,0x9a2424);
    for(let j=0;j<9;j++)box(x,19.432+j*.827,12.687,10.04,.041,.05,0x872326);
    box(x,27.015,11.73,11.41,.39,1.67,trim);
    solid(x,11.71,10.9,1.51,19,27.2);
    for(let j=0;j<3;j++){
      const post=frameX+side*(21+j*4);
      box(post,29.3,11.56,.093,4.8,.093,metal);
      // Small fixed rooftop pennants follow the same wind direction.
      for(let k=0;k<8;k++){
        const u=post+.141+k*.275;
        box(u,30.874+.088*Math.sin(k*.99),11.56+.082*Math.cos(k),.283,1.44,.091,0xb62929,1+.091*Math.sin(k*1.1));
      }
    }
  }
  if(typeof document!=='undefined'){
    const canvas=document.createElement('canvas');
    canvas.width=coarse?900:1800;canvas.height=coarse?384:768;
    const ctx=canvas.getContext('2d');
    if(ctx){
      ctx.scale(canvas.width/900,canvas.height/384);
      function fill(col,...points){
        ctx.fillStyle=col;ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.closePath();ctx.fill();
      }
      function spot(col,x,y,r){
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
      }
      function stroke(col,w,...points){
        ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();for(const [x,y] of points)ctx.lineTo(x,y);ctx.stroke();
      }
      const sky=ctx.createLinearGradient(0,0,0,333);
      sky.addColorStop(0,'#67bcd1');sky.addColorStop(.33,'#e6e1a8');
      sky.addColorStop(.6,'#ed9c53');sky.addColorStop(1,'#d2dfda');
      ctx.fillStyle=sky;ctx.fillRect(0,0,900,384);
      for(let i=0;i<26;i++){
        const a=i*.124,t=a+.055;
        fill('#fff7b654',[465,177],[465+600*Math.cos(a),177-600*Math.sin(a)],[465+600*Math.cos(t),177-600*Math.sin(t)]);
      }
      spot('#fbe6a3',465,157,67);spot('#fffbdf',465,157,55);
      for(let j=0;j<3;j++){
        const shade=['#7b9eae','#42677e','#263e51'][j];
        const ridge=i=>183+j*67+38*Math.sin(i*.047+j*3)+21*Math.cos(i*.17)+7*Math.cos(i*.73);
        for(let i=-20;i<=920;i+=9){
          const y=ridge(i);
          fill(shade,[i-13,y+19],[i,y],[i+70,y+80],[i+72,392],[i-35,392]);
          fill('#e0e3d7',[i,y],[i-28,y+56],[i+6,y+17],[i+39,y+49]);
        }
      }
      // Draped red ribbon across the lower edge, with layered gold piping.
      const ribbon=x=>326+14*Math.cos(x*.011)+8*Math.sin(x*.03);
      for(let i=0;i<900;i+=3){
        const y=ribbon(i);
        ctx.fillStyle='#ba3025';ctx.fillRect(i,y,3,100);ctx.fillStyle='#f1ba57';ctx.fillRect(i,y,3,4);
      }
      // Profile of the mural's anonymous bugler, wholly within the frame.
      const umber='#4e3c33',earth='#806647',khaki='#ab8e53',light='#e8b16d',red='#a52c22';
      fill(umber,[320,329],[331,192],[382,153],[402,137],[460,149],[501,190],[498,252],[468,291],[449,325]);
      fill(earth,[338,316],[346,199],[386,165],[425,172],[466,205],[444,324]);
      fill(khaki,[341,199],[385,161],[413,186],[389,274],[364,225]);
      fill('#a86b49',[393,168],[398,122],[417,108],[447,115],[438,160],[425,185]);
      fill(umber,[385,123],[378,102],[391,77],[431,69],[450,84],[446,109],[421,136],[395,139]);
      fill(light,[397,126],[407,102],[449,86],[454,102],[467,110],[460,115],[464,125],[457,140],[443,144],[430,139],[418,150]);
      fill('#b77042',[412,123],[445,113],[434,129],[453,141],[436,144],[419,134]);
      stroke(umber,3,[435,101],[447,98]);stroke(umber,2,[445,105],[451,103]);
      fill(umber,[376,103],[369,83],[388,65],[395,48],[428,47],[442,60],[470,70],[452,87]);
      fill(khaki,[376,89],[398,53],[424,52],[456,72]);spot(red,434,65,6);
      fill(umber,[384,160],[400,179],[434,190],[425,217],[393,190],[380,182]);
      fill('#b98d53',[384,169],[422,187],[412,202],[395,187]);
      fill(umber,[397,197],[427,195],[478,217],[529,142],[551,153],[511,254],[480,274],[407,240]);
      fill(khaki,[403,199],[467,221],[482,237],[489,245],[510,199],[534,154],[543,163],[506,244],[479,258],[413,226]);
      fill(light,[526,153],[522,128],[537,109],[553,111],[554,127],[543,159]);
      fill('#b5663f',[535,138],[548,113],[556,115],[549,150]);
      for(const [u,v] of [[0,0],[0,7]])stroke('#6d432b',3,[461,119+v],[589,91+v]);
      stroke('#f9ca69',5,[462,122],[596,94]);
      fill('#b07a32',[564,98],[605,76],[644,39],[663,121],[612,104],[561,105]);
      fill('#f8d776',[581,95],[624,74],[645,49],[655,91]);
      stroke('#714524',6,[644,39],[663,122]);
      stroke('#e9aa46',3,[639,40],[658,122]);
      fill(red,[565,117],[609,105],[610,150],[596,189],[564,201],[569,161]);
      stroke('#e6b358',4,[564,201],[594,190],[609,151]);
      stroke('#c8955b',12,[349,189],[386,258],[444,303]);
      stroke(umber,7,[333,291],[447,293]);stroke(umber,7,[335,299],[446,301]);
      for(let j=0;j<384;j+=3)for(let i=0;i<900;i+=3){
        ctx.fillStyle=Math.sin(i*21+j*5)>.3?'#fff4cc1c':'#14292913';ctx.fillRect(i,j,2.6,2.7);
      }
      const map=new T.CanvasTexture(canvas);map.colorSpace=T.SRGBColorSpace;map.anisotropy=4;
      const art=new T.Mesh(new T.PlaneGeometry(37.74,16.04),new T.MeshLambertMaterial({map}));
      art.position.set(frameX,23.46,13.064);root.add(art);
    }
  }

  const g=new T.BufferGeometry();
  for(const [key,values] of [['position',pos],['normal',norm],['color',colors]])g.setAttribute(key,new T.Float32BufferAttribute(values,3));
  g.setIndex(ix);
  const mesh=new T.Mesh(g,new T.MeshLambertMaterial({vertexColors:true}));
  mesh.castShadow=mesh.receiveShadow=true;root.add(mesh);
  return {root,blocks,rings};
}
