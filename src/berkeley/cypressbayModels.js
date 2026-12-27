import * as T from 'three';
import {carvedStone,reliefFinish} from './carvedStone.js';

// Metres. Local +Z is the inscribed face. Faces, folds and leaf relief use
// vertex colours in the same indexed mesh as the body and terrain footing.
const {PI,cos,sin,abs,min,max}=Math, tau=2*PI, sides=[-1,1];
// Drawn horizontal sections [x, y, z, semi-width, semi-depth].
function skin(g,c,rows,n=10,shape){
  g.grid(n,rows.length-1,(u,v)=>{
    const i=Math.round(v*(rows.length-1)),[x,y,z,w,d]=rows[i],a=tau*u;
    return shape?shape(a,x,y,z,w,d,i):[x+w*sin(a),y,z+d*cos(a)];
  },c);
}
function seam(g,c,p,r=.012,n=5){
  for(let i=1;i<p.length;i++)g.beam(p[i-1],p[i],p[i-1][3]??r,c,p[i][3]??r,n);
}
// Continuous rings across elbows and knees avoid a stack of joint meshes.
function limb(g,c,p,n=9){
  const sections=[];
  let axis=[1,0,0];
  for(let i=0;i<p.length;i++){
    const a=p[max(i-1,0)],b=p[min(i+1,p.length-1)];
    const tangent=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
    let across=new T.Vector3(...axis);
    if(abs(across.dot(tangent))>.985)across.set(0,0,1);
    across.addScaledVector(tangent,-across.dot(tangent)).normalize();
    const front=new T.Vector3().crossVectors(across,tangent);
    axis=across.toArray();
    sections.push([p[i],axis,front.toArray()]);
  }
  g.grid(n,p.length-1,(u,v)=>{
    const [[x,y,z,r,s=r],w,d]=sections[Math.round(v*(p.length-1))],a=tau*u;
    const h=r*sin(a),k=s*cos(a);
    return [x+h*w[0]+k*d[0],y+h*w[1]+k*d[1],z+h*w[2]+k*d[2]];
  },c);
}
// A shaped four-sided granite or marble shaft. Matching section rings keep
// its inscription plane flat, even where the base flares out.
function shaft(g,rows){
  let ring;
  for(const [y,w,d,c] of rows){
    const top=[[-w,y,d],[w,y,d],[w,y,-d],[-w,y,-d]];
    if(ring)for(let i=0;i<4;i++){
      const j=(i+1)%4;
      g.face([ring[i],ring[j],top[j],top[i]],c);
    }
    ring=top;
  }
  g.face(ring,rows[rows.length-1][3]);
}

// The bronze half-globe and the outer hour ring share the same inclined plane.
function navigators(g){
  const {disk:D,oval:O,beam:L}=g;
  const stone=0xbdb7a8,cut=0x938a76,patina=0x50635a,rim=0x829483,
    dark=0x333e37,aged=0x616850,edge=0xa9986a,brass=0xbb9154;
  const y0=min(-.074,g.grade(-.4,0)-.06,g.grade(.4,0)-.06,g.grade(0,-.4)-.06,g.grade(0,.4)-.06);
  g.post(0,0,.4064,1.2192);
  g.post(0,0,.305,2.1336,1.2192);
  // Concave fluting runs out beneath an uncut band of lettering.
  const rows=[[y0,0],[.052,0],[.096,.029],[.901,.029],[.95,.02],[.969,0]];
  g.grid(72,5,(u,v)=>{
    const [y,t]=rows[Math.round(5*v)],a=tau*u,r=.4064-t*abs(sin(9*a));
    return [r*sin(a),y,r*cos(a)];
  },stone);
  D(0,0,.969,.232,.4064,stone,.4064,54);
  D(0,0,1.201,.0182,.4064,stone,.397,54);
  for(let i=0;i<4;i++)for(let j=-3;j<=3;j++){
    const a=j*.21,r=.4069;
    if(i===3&&abs(j)>1)continue;
    g.block(r*sin(a),1.155-i*.045,r*cos(a),.072-.007*((j+i+4)%3),.011,.004,cut,a);
  }
  // The underside of the bronze overlaps the top of the granite.
  D(0,0,1.2192,.029,.302,dark,.291,26);
  D(0,0,1.248,.022,.286,aged,.259,26);
  for(const s of sides)for(const k of sides){
    const t=s*(k>0?.247:.226);
    L([.119*s,1.354,.108*k],[t,1.298,.171*k],.061,aged,.043,7);
    O(t,1.278,.176*k,.052,.035,.061,patina,0,0,7);
    for(let j=-1;j<=1;j++)L([t+.018*j,1.279,.205*k],[t+.028*j,1.253,.249*k],.009,edge,.003,4);
  }
  O(0,1.347,-.018,.226,.094,.232,dark,0,0,12);
  O(0,1.37,-.022,.245,.041,.247,aged,0,0,14);
  g.grid(24,6,(u,v)=>{
    const a=tau*u,r=cos(v*1.57)*(1-.037*cos(8*a)),h=.151*sin(v*1.57);
    return [.234*r*sin(a),1.38+h,-.025+.236*r*cos(a)];
  },patina);
  for(let i=0;i<8;i++){
    const a=tau*i/8;
    seam(g,aged,[0,.51,1.01].map(t=>[.226*cos(t)*sin(a),1.38+.151*sin(t),-.025+.228*cos(t)*cos(a)]),.006,4);
  }
  L([0,1.32,.132],[0,1.394,.266],.068,aged,.055,9);
  O(0,1.417,.278,.066,.057,.077,aged,0,.15,10);
  O(0,1.411,.331,.051,.037,.041,brass,0,0,8);
  for(const s of sides){
    O(.05*s,1.439,.305,.015,.013,.014,dark,0,0,6);
    L([.046*s,1.397,.329],[0,1.397,.372],.004,dark,.003,4);
  }
  // Dial, incised Roman hours, bronze gnomon and medallion.
  const R=.3048,a=.24,c=cos(a),s=sin(a),Y=2.1336-R;
  const dial=(u,v,h=0)=>[u,Y+v*c+h*s,.024-v*s+h*c];
  g.grid(32,10,(u,v)=>{
    const r=R*cos(v*PI/2);
    return dial(r*sin(tau*u),r*cos(tau*u),-R*sin(v*PI/2));
  },patina);
  L(dial(0,0,-.008),dial(0,0,.018),R,dark,R,40);
  L(dial(0,0,.018),dial(0,0,.024),.291,rim,.291,40);
  L(dial(0,0,.024),dial(0,0,.027),.281,patina,.281,40);
  L(dial(0,0,.027),dial(0,0,.032),.196,dark,.196,32);
  L(dial(0,0,.032),dial(0,0,.035),.189,aged,.189,32);
  const numeral={I:[[-.001,.001]],V:[[-.008,0],[.008,0]],X:[[-.007,.007],[.007,-.007]]};
  const hours=['VI','VII','VIII','IX','X','XI','XII','I','II','III','IV','V','VI'];
  for(let i=0;i<hours.length;i++){
    const a=(i-6)*PI/12,s=sin(a),c=cos(a);
    const at=(x,y)=>dial(y*s+x*c,-y*c+x*s,.0285);
    const mark=(x0,x1,b,t,w)=>g.face([at(x0-w,b),at(x0+w,b),at(x1+w,t),at(x1-w,t)],edge);
    mark(0,0,.188,.21,.0027);
    const word=hours[i];
    for(let j=0;j<word.length;j++){
      const t=.018*(j-(word.length-1)*.5);
      for(const [p,q] of numeral[word[j]])mark(t+p,t+q,.218,.264,.0027);
    }
  }
  for(let i=-1;i<=1;i++){
    const at=(u,v,w)=>dial(u+.112*i,v+.209-.031*abs(i),w);
    L(at(0,0,.025),at(0,0,.04),.052,dark,.052,15);
    L(at(0,0,.04),at(0,0,.043),.046,rim,.046,15);
    g.face([at(-.022,-.029,.044),at(.018,-.029,.044),at(.009,-.009,.044),at(.023,.013,.044),at(0,.032,.044),at(-.015,.02,.044)],aged);
  }
  for(const j of sides)g.face([dial(.01*j,.112,.033),dial(.01*j,-.086,.036),dial(.003*j,-.05,.293)],dark);
  L(dial(0,.113,.034),dial(0,-.05,.295),.012,edge,.006,6);
  L(dial(0,-.086,.036),dial(0,-.05,.294),.01,dark,.005,5);
  // Raised coastlines on the reverse. Strips keep the map tight to the globe.
  function land(rows){
    g.grid(7,rows.length-1,(u,v)=>{
      const [y,l,h]=rows[Math.round(v*(rows.length-1))],x=l+(h-l)*u;
      return dial(x,y,-Math.sqrt(.314*.314-x*x-y*y));
    },rim);
  }
  land([[.246,-.035,.101],[.217,-.147,.155],[.184,-.162,.205],[.147,-.197,.179],
    [.125,-.134,.183],[.083,-.074,.163],[.061,-.039,.139],[.034,-.011,.109],
    [.012,-.046,.092],[-.026,-.061,-.022]]);
  land([[-.019,-.082,-.019],[-.051,-.123,-.012],[-.083,-.187,-.008],[-.129,-.174,-.038],
    [-.172,-.135,-.047],[-.223,-.086,-.037],[-.273,-.078,-.056]]);
}

// A step forward, the left heel still lifted. Reverse of the greatcoat
// billows to the sitter's left. The small rolls at both knees matter here.
function chaplain(g){
  const {block:B,beam:L,oval:O}=g;
  const pale=0xc5c4b8,band=0xb3b5aa,c=0x565e57,l=0x747e70,d=0x363e39,brass=0x936e39;
  let low=-.08;
  for(const s of sides)for(const t of sides)low=min(low,g.grade(s*1.41,t*1.435)-.07);
  shaft(g,[[low,1.4097,1.4351],[.116,1.4097,1.4351,band],[.1524,1.37,1.395,pale],
    [.1524,.8763,.9017,pale],[.414,.8763,.9017,band],[.62,.743,.768,pale],
    [.716,.701,.726,pale],[1.898,.627,.652,pale],[1.9304,.604,.629,pale]]);
  g.contact(0,0,2.8194,2.8702,.1524);
  g.contact(0,0,1.7526,1.8034,1.9304);
  g.contact(0,0,.746,.624,3.984,0,1.9304);
  g.post(0,0,.143,4.4704,3.984);
  for(const [y,w]of [[1.471,.414],[1.374,.871],[1.241,.568],[1.166,.501],[1.081,.284]]){
    const z=.652+(1.898-y)*.0626;
    for(let i=-1;i<=1;i++)B(i*w*.348,y,z+.004,.299*w,.022,.009,brass,0,0,-.062);
  }
  B(0,1.973,.012,1.299,.085,.923,d);
  B(.022,2.023,.012,1.182,.021,.853,c);
  // Book spines and staggered leather covers just behind the boots.
  for(let i=0;i<3;i++){
    const h=2.054+i*.077,a=.19-.187*i;
    B(-.397,h,-.22,.401,.063,.287,l,a);
    B(-.397,h+.035,-.22,.425,.019,.298,d,a);
  }
  for(const s of sides){
    const x=.187*s,z=s===-1?.209:-.199,k=s===1?.057:0;
    B(x,2.049+k,z+.061,.193,.046,.382,d,.12*s,0,k*4.2);
    O(x,2.115+k,z+.078,.107,.088,.192,c,0,k*3.9,9);
    O(x,2.19+k,z-.022,.094,.159,.117,d,0,0,8);
    skin(g,c,[[x,2.184+k,z,.081,.088],[x,2.299+k,z-.016,.104,.091],
      [x,2.433,z*.87,.106,.102],[x,2.534,z*.78,.124,.132]],9);
    // Stitch line, turnup and soft pleat over the knee.
    const cuff=2.513+k;
    skin(g,l,[[x,cuff-.04,z*.78,.114,.113],[x,cuff-.032,z*.78,.151,.143],
      [x,cuff+.049,z*.78,.149,.151],[x,cuff+.056,z*.78,.121,.127]],10);
    skin(g,c,[[x,cuff+.02,z*.78,.133,.125],[x,cuff+.074,z*.78,.146,.143],
      [x,cuff+.109,z*.79,.125,.132],[x,cuff+.139,z*.77,.157,.142],
      [x,2.791,z*.67,.154,.166],[s*.149,2.988,z*.34,.177,.177],
      [s*.129,3.244,.002,.168,.188]],10);
    L([x-.084,2.738,z*.68+.125],[x+.088,2.698,z*.68+.131],.016,l,.009,5);
    L([x,2.688,z*.68+.16],[x*.84,2.994,z*.34+.167],.013,d,.006,5);
  }
  // Wind-blown cloak, a rippled edge with a deep outward fold.
  const drape=(u,v)=>{
    const a=PI*(.12+.75*u),k=1-v;
    return [.437*(-cos(a))+.255*k*k*u,3.977-.082*cos(2*a)-k*(1.06-.161*u+.085*sin(7*a)),
      -.119-.145*sin(a)-k*(.236*sin(a)+.148*u)+(.034+.068*k)*cos(9*a)];
  };
  g.grid(32,7,drape,c);
  for(const t of [.12,.41,.71,.958])seam(g,l,[0,.2,.6,1].map(v=>drape(t,v)),.012,5);
  // Closed high-collared field tunic, pocket welts, piping and buttons.
  skin(g,c,[[0,3.003,0,0,0],[0,3.007,0,.341,.217],[0,3.065,.006,.349,.224],
    [0,3.334,.006,.275,.194],[0,3.439,.003,.267,.198],[0,3.599,.021,.297,.212],
    [0,3.788,.019,.349,.231],[0,3.914,.009,.356,.19],[0,4.004,.003,.194,.149],
    [0,4.011,0,0,0]],14);
  seam(g,d,[[0,3.03,.23],[0,3.421,.199],[0,3.788,.252],[0,4,.149]],.017);
  for(const s of sides){
    B(s*.156,3.699,.211,.138,.14,.024,c,.34*s);
    B(s*.156,3.765,.216,.158,.037,.035,l,.34*s);
    L([s*.06,3.018,.224],[s*.128,3.389,.173],.024,c,.011,5);
  }
  for(const [y,z] of [[3.22,.216],[3.419,.21],[3.6,.237],[3.788,.254],[3.92,.195]])O(0,y,z,.022,.022,.014,l,0,0,6);
  g.disk(0,.003,3.974,.109,.14,d,.126,12);
  B(0,4.046,.125,.054,.04,.012,l);
  limb(g,c,[[-.251,3.825,0,.142],[-.346,3.827,.012,.144],[-.434,3.711,.06,.12],
    [-.499,3.524,.155,.122],[-.545,3.482,.221,.119],[-.569,3.568,.298,.103],
    [-.59,3.683,.36,.083]],10);
  limb(g,c,[[.264,3.824,.001,.123],[.358,3.816,.001,.138],[.408,3.687,.009,.112],
    [.426,3.437,.011,.096],[.427,3.373,.063,.116],[.418,3.142,.117,.088],
    [.402,3.089,.122,.093]],9);
  O(.405,3.013,.137,.085,.108,.086,c,.06,0,8);
  L([.367,3.046,.303],[.477,2.946,-.011],.034,l,.041,7);
  // Bamboo staff with the flag wrapping below the knot.
  L([-.546,2.23,-.092],[-.593,3.704,.394],.026,d,.026,7);
  L([-.593,3.687,.39],[-.612,3.993,.373],.027,d,.021,7);
  O(-.592,3.705,.392,.092,.089,.079,c,-.15,0,8);
  for(let i=-1;i<=1;i++)L([-.632,3.705+i*.037,.444],[-.552,3.695+i*.037,.45],.019,l,.018,5);
  skin(g,l,[[-.546,2.421,-.029,.015,.023],[-.559,2.597,.036,.051,.038],
    [-.561,2.75,.077,.048,.046],[-.555,2.959,.142,.087,.051],
    [-.567,3.202,.23,.059,.062],[-.587,3.451,.309,.079,.061],
    [-.591,3.635,.371,.042,.046]],8,(a,x,y,z,w,h,i)=>[x+w*sin(a),y+.04*cos(a),z+h*cos(a)+.016*sin(3*a+i)]);
  // Slightly lifted face, tight hairline and clean jaw.
  skin(g,c,[[0,4.067,.073,.041,.068],[0,4.098,.075,.089,.099],
    [0,4.186,.042,.131,.152],[0,4.242,.024,.142,.165],[0,4.277,.01,.137,.157],
    [0,4.336,.001,.137,.169],[0,4.401,-.01,.114,.131],[0,4.448,-.024,.042,.056]],12);
  g.grid(16,6,(u,v)=>{
    const a=u*tau,q=.16+.59*cos(a)+.039*cos(3*a);
    const t=q+v*(PI/2-q);
    return [.153*cos(t)*sin(a),4.273+.1974*sin(t),.183*cos(t)*cos(a)-.013];
  },d);
  for(const s of sides){
    L([.015*s,4.287,.17],[s*.103,4.28,.131],.017,c,.009,6);
    L([.03*s,4.259,.174],[s*.084,4.259,.153],.009,d,.005,5);
    O(s*.143,4.218,.018,.027,.043,.029,c,0,0,7);
  }
  L([0,4.291,.169],[0,4.204,.225],.012,l,.026,6);
  L([-.047,4.15,.194],[.047,4.15,.194],.007,d,.007,5);
}

// Bare shoulders, sharply cut cheekbones and the long, downturned moustache
// on Mařatka's portrait. The bust, including its bronze foot, is 508 mm tall.
function masaryk(g){
  const {oval:O,beam:L,block:B}=g;
  const c=0x554d42,d=0x312f2c,l=0x7f715a,rim=0x9f8f73,m=0x595758,f=0x444447;
  let low=-.052;
  for(const i of sides)for(const j of sides)low=min(low,g.grade(i*.19,j*.133)-.03);
  shaft(g,[[low,.1905,.13335],[.127,.1905,.13335,f],[.157,.169,.112,m],
    [1.841,.156,.103,m],[1.8542,.149,.096,0x777371]]);
  g.contact(0,0,.381,.2667,1.8542);
  g.post(0,0,.135,2.3622,1.8542);
  for(const [y,w] of [[1.683,.242],[1.642,.197],[1.59,.138],[1.491,.231],
    [1.453,.049],[1.415,.208],[1.311,.242],[1.276,.189]]){
    for(const i of sides)B(i*w*.266,y,.1043+.00534*(1.841-y),w*.47,.008,.003,0xb5ac96);
  }
  B(0,1.8722,0,.244,.036,.17,d);
  B(0,1.894,0,.239,.008,.165,c);
  for(let i=0;i<11;i++)if(i!==3)B(-.088+.017*i,1.872,.0854,.011,.009,.0017,rim);
  // The collarbones extend to the angular edges of the cast.
  skin(g,c,[[0,1.893,0,.111,.079],[0,1.916,-.01,.1397,.086],[0,1.955,-.022,.132,.094],
    [0,1.99,-.033,.089,.083],[0,2.049,-.037,.062,.074],[0,2.11,-.031,.064,.071],
    [0,2.159,-.034,.072,.086]],14);
  for(const i of sides){
    seam(g,l,[[0,1.951,.068],[.053*i,1.967,.052],[.126*i,1.954,.012]],.005);
    L([.031*i,1.948,.059],[.065*i,2.131,-.015],.009,c,.014,6);
  }
  // The high dome of the forehead falls back further than the cheek plane.
  skin(g,c,[[0,2.071,.047,.022,.03],[0,2.1,.039,.05,.058],
    [0,2.13,.011,.067,.091],[0,2.163,.005,.079,.098],[0,2.198,.001,.089,.104],
    [0,2.219,-.007,.085,.097],[0,2.244,-.016,.087,.114],[0,2.278,-.02,.088,.109],
    [0,2.308,-.024,.081,.091],[0,2.337,-.029,.063,.072],[0,2.356,-.033,.032,.044],
    [0,2.3622,-.036,0,0]],16);
  // Receding temples and short swept hair, leaving the brow clear.
  for(const i of sides){
    g.grid(9,5,(u,v)=>{
      const a=(1.207+1.935*u)*i,low=2.152+.029*cos(a),high=2.278-.031*cos(a);
      const r=1-.161*abs(v-.49)*2+.017*cos(8*a+.85*v);
      return [r*.096*sin(a),low+(high-low)*v,-.019+r*.129*cos(a)];
    },d);
    for(let j=0;j<3;j++)seam(g,c,[[i*.087,2.262-.009*j,.017],[i*.086,2.276-.008*j,-.044],[i*.068,2.266-.01*j,-.081]],.0035,4);
    O(i*.092,2.181,-.012,.019,.042,.026,c,-.17*i,-.13,9);
    O(i*.103,2.188,.003,.007,.025,.01,d,-.17*i,0,7);
    // Distinct eye sockets, raised brows, long malar ridges.
    O(i*.039,2.218,.084,.026,.01,.007,d,.069*i,0,7);
    L([i*.017,2.212,.092],[i*.052,2.215,.081],.0043,l,.0044,5);
    seam(g,l,[[i*.005,2.233,.099,.008],[i*.035,2.24,.09,.012],[i*.072,2.232,.059,.004]],.006);
    g.face([[i*.021,2.195,.106],[i*.071,2.209,.065],[i*.076,2.177,.05],[i*.04,2.15,.089]],c);
    L([i*.024,2.175,.11],[i*.061,2.129,.076],.0055,d,.002,5);
  }
  L([0,2.237,.098],[0,2.17,.147],.009,l,.016,7);
  O(0,2.168,.13,.026,.013,.024,c,0,.27,9);
  O(0,2.113,.097,.044,.033,.021,d,0,0,8);
  // The moustache and two-pointed beard are swept sections, not decals.
  for(const i of sides){
    limb(g,d,[[0,2.15,.122,.012],[i*.023,2.144,.127,.018],[i*.044,2.127,.12,.014],
      [i*.056,2.103,.11,.009],[i*.054,2.073,.099,.002]],7);
    seam(g,l,[[i*.007,2.152,.134],[i*.031,2.138,.142],[i*.05,2.116,.128],
      [i*.056,2.083,.106]],.0025,4);
    skin(g,c,[[.016*i,2.042,.09,.002,.003],[.016*i,2.063,.094,.022,.019],
      [.019*i,2.09,.098,.026,.025],[.016*i,2.111,.101,.022,.022]],8);
    L([i*.03,2.109,.119],[i*.018,2.051,.102],.0029,l,.001,4);
  }
  L([-.022,2.121,.12],[.022,2.121,.12],.0035,l,.0035,5);
}

export function cypressbay({id,x,z,work},ground,{parent},store,offset){
  const draw=id==='cypressbay-6551999566'?navigators:
    id==='cypressbay-6550499869'?chaplain:id==='cypressbay-6463327128'?masaryk:null;
  if(!draw)return;
  const g=carvedStone(x,z,ground,store,offset);
  g.frame(0,0,work.yaw);
  draw(g);
  const geometry=new T.BufferGeometry();
  geometry.setAttribute('position',new T.Float32BufferAttribute(g.vertices,3));
  geometry.setAttribute('color',new T.Float32BufferAttribute(g.rgb,3));
  geometry.setIndex(g.indices);
  geometry.computeVertexNormals();
  const material=reliefFinish(new T.MeshStandardMaterial({
    vertexColors:true,side:T.DoubleSide,roughness:.68,metalness:.14
  }));
  const mesh=new T.Mesh(geometry,material);
  geometry.addEventListener('dispose',()=>material.dispose());
  mesh.name=work.name;
  mesh.position.set(x,g.base,z);
  mesh.castShadow=mesh.receiveShadow=true;
  parent.add(mesh);
}
